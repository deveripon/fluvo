"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ChevronDown, Share2, ShieldAlert } from "lucide-react";
import type { Exam, ExamResult, Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ChipRow } from "@/components/shared/segmented";
import { Meter } from "@/components/shared/progress-ring";
import { MathText } from "@/components/shared/math-text";
import { ForwardLink, BackLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { EmptyState } from "@/components/shared/empty-state";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSessions } from "@/stores/session-store";
import { useAccount } from "@/stores/account-store";
import { chapterById } from "@/data/syllabus";
import { QuestionView } from "@/features/question/question-view";
import { examCopy } from "./copy";
import { breakdownByChapter, scoreExam } from "./scoring";
import { makeResultCard, shareOrDownload } from "./share-card";

const GRADES = ["A+", "A", "A-", "B", "C", "D", "F"] as const;

/** Score report, predicted grade, chapter breakdown and answer review (RES-01, RES-03, RES-04, RES-05). */
export function ResultView({ exam, questions, mode, saved, rankSlot, retakeHref }: { exam: Exam; questions: Question[]; mode: "exam" | "live"; saved?: ExamResult; rankSlot?: (result: ExamResult, flagged: boolean) => React.ReactNode; retakeHref: string }) {
  const c = useCopy(examCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const name = useAccount((s) => s.profile.displayName);
  const session = useSessions((s) => s.sessions[`${mode}:${exam.id}`]);
  const [filter, setFilter] = useState<"all" | "wrong" | "skipped">("all");
  const [open, setOpen] = useState<string | null>(null);

  const result = useMemo(() => {
    if (session?.submittedAt) {
      const taken = Math.round((session.submittedAt - session.startedAt) / 1000);
      return scoreExam(exam, questions, session.answers, Math.min(taken, exam.minutes * 60 * 1.5));
    }
    return saved;
  }, [session, exam, questions, saved]);

  if (!result) {
    return (
      <EmptyState
        art="memo"
        title={c.notTaken}
        action={
          <Button asChild size="xl">
            <ForwardLink href={retakeHref}>{c.takeNow}</ForwardLink>
          </Button>
        }
      />
    );
  }

  const ratio = result.total ? result.score / result.total : 0;
  const deducted = result.wrong * exam.negativeMarking;
  const flaggedForReview = (session?.events.filter((e) => e.kind === "tab-hidden" || e.kind === "second-device").length ?? 0) >= 3;
  const byQ = new Map(result.answers.map((a) => [a.questionId, a]));
  const chapters = breakdownByChapter(questions, result);
  const visible = questions.filter((q) => {
    const a = byQ.get(q.id);
    if (filter === "wrong") return a && a.choice !== null && !a.correct;
    if (filter === "skipped") return !a || a.choice === null;
    return true;
  });

  async function share() {
    const blob = await makeResultCard({
      name,
      title: bi(exam.title),
      score: `${fmt.num(result!.score)}/${fmt.num(result!.total)}`,
      detail: `${c.correct} ${fmt.num(result!.correct)} · ${c.wrong} ${fmt.num(result!.wrong)} · ${c.skipped} ${fmt.num(result!.skipped)}`,
      grade: result!.predictedGrade,
      rank: result!.rank ? `#${fmt.num(result!.rank.national)}` : undefined,
      brand: "PLUS-MCQ",
    });
    if (!blob) return;
    const how = await shareOrDownload(blob, `plusmcq-${exam.id}.png`, bi(exam.title));
    if (how === "downloaded") toast.success(c.shared);
  }

  return (
    <div>
      <section className="pt-4 text-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15 }} className="inline-block">
          <Emoji3D name={ratio >= 0.8 ? "trophy" : ratio >= 0.6 ? "sports-medal" : "seedling"} size={88} priority />
        </motion.div>
        <p className="mt-2 text-sm text-muted-foreground">{bi(exam.title)}</p>
        <p className="num display-tight mt-2 text-[3.6rem] leading-none font-semibold">
          {fmt.num(result.score)}
          <span className="text-[1.6rem] text-muted-foreground">/{fmt.num(result.total)}</span>
        </p>
        {deducted > 0 && <p className="num mt-2 text-[13px] text-marigold-ink">{fill(c.deducted, { n: fmt.num(deducted) })}</p>}
      </section>

      <div className="mt-6 grid grid-cols-4 gap-3 rounded-2xl bg-card p-4 text-center ring-1 ring-border">
        <Stat value={fmt.num(result.correct)} label={c.correct} tone="text-primary" />
        <Stat value={fmt.num(result.wrong)} label={c.wrong} tone="text-coral" />
        <Stat value={fmt.num(result.skipped)} label={c.skipped} />
        <Stat value={fmt.clock(result.timeTakenSec)} label={c.timeTaken} />
      </div>

      {rankSlot?.(result, flaggedForReview)}

      {mode === "live" && flaggedForReview && (
        <div className="mt-3 flex gap-3 rounded-2xl bg-marigold-soft p-4 text-[14.5px] text-marigold-ink">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>{c.tabWarn}</p>
        </div>
      )}

      {result.predictedGrade && (
        <Section title={c.predicted} description={c.predictedNote}>
          <div className="flex justify-between gap-1.5 rounded-2xl bg-paper p-4 ring-1 ring-paper-line" role="img" aria-label={`${c.predicted}: ${result.predictedGrade}`}>
            {GRADES.map((g, i) => {
              const on = g === result.predictedGrade;
              return (
                <motion.span
                  key={g}
                  initial={on ? { scale: 0.6 } : false}
                  animate={on ? { scale: 1 } : undefined}
                  transition={{ delay: 0.3 + i * 0.03, type: "spring", stiffness: 400, damping: 14 }}
                  className={cn("grid size-11 place-items-center rounded-full border-[1.5px] text-[14px] font-bold sm:size-12", on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/25 text-foreground/45")}
                >
                  {g}
                </motion.span>
              );
            })}
          </div>
        </Section>
      )}

      <Section title={c.byChapter}>
        <ul className="space-y-3">
          {chapters.map((ch) => {
            const chapter = chapterById.get(ch.chapterId);
            const r = ch.correct / ch.total;
            return (
              <li key={ch.chapterId}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-[14.5px]">
                  <span className="truncate">
                    {chapter && `${fmt.num(chapter.number)}. ${bi(chapter.name)}`}
                  </span>
                  <span className="num shrink-0 text-muted-foreground">
                    {fmt.num(ch.correct)}/{fmt.num(ch.total)}
                  </span>
                </div>
                <Meter value={r} barClassName={r >= 0.7 ? "bg-primary" : r >= 0.4 ? "bg-marigold" : "bg-coral"} />
              </li>
            );
          })}
        </ul>
      </Section>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
        <Button size="xl" variant="secondary" onClick={share}>
          <Share2 />
          {c.share}
        </Button>
        {result.wrong > 0 ? (
          <Button asChild size="xl">
            <ForwardLink href="/practice/mistakes">{c.practiseWrong}</ForwardLink>
          </Button>
        ) : (
          <Button asChild size="xl">
            <BackLink href="/exams">{c.backToExams}</BackLink>
          </Button>
        )}
      </div>

      <Section title={c.review}>
        <ChipRow
          className="mb-3"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: c.filterAll },
            { value: "wrong", label: `${c.filterWrong} · ${fmt.num(result.wrong)}` },
            { value: "skipped", label: `${c.filterSkipped} · ${fmt.num(result.skipped)}` },
          ]}
        />
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {visible.map((q) => {
            const a = byQ.get(q.id);
            const n = questions.indexOf(q) + 1;
            const isOpen = open === q.id;
            const state = !a || a.choice === null ? "skip" : a.correct ? "ok" : "bad";
            return (
              <li key={q.id}>
                <button type="button" onClick={() => setOpen(isOpen ? null : q.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50" aria-expanded={isOpen}>
                  <span className={cn("num grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold", state === "ok" && "bg-brand-soft text-brand-ink", state === "bad" && "bg-coral-soft text-coral-ink", state === "skip" && "bg-muted text-muted-foreground")}>{fmt.num(n)}</span>
                  <MathText text={q.stem} className="line-clamp-1 min-w-0 flex-1 font-paper text-[15px]" />
                  <span className="num text-[13px] text-muted-foreground">
                    {a?.choice === null || !a ? "—" : optionLabel(a.choice, q.version)} / {optionLabel(q.answer, q.version)}
                  </span>
                  <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div className="border-t bg-paper px-4 py-4">
                    <QuestionView question={q} number={n} choice={a?.choice ?? null} revealed showMeta />
                    <MathText text={q.explanation} as="div" className="mt-3 font-paper text-[15px] leading-relaxed text-foreground/80" />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
