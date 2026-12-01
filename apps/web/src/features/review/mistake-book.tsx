"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Loader2, Timer } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { ChipRow } from "@/components/shared/segmented";
import { EmptyState } from "@/components/shared/empty-state";
import { MathText } from "@/components/shared/math-text";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { useProgress } from "@/stores/progress-store";
import { subjectById } from "@/data/subjects";
import { chapterById } from "@/data/syllabus";
import { cn } from "@/lib/utils";
import { QuestionView } from "@/features/question/question-view";
import { questionsByIds } from "@/features/question/actions";
import { reviewCopy } from "./copy";

/** REV-01, REV-04: every wrong answer, by subject and chapter, with a practice set or mini test per chapter. */
export function MistakeBook() {
  const c = useCopy(reviewCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const mistakes = useProgress((s) => s.mistakes);
  const resolve = useProgress((s) => s.resolveMistake);
  const [filter, setFilter] = useState<"open" | "fixed" | "all">("open");
  const [subject, setSubject] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Map<string, Question> | null>(null);
  const ids = useMemo(() => Object.keys(mistakes).sort().join(","), [mistakes]);

  // Only the questions in this student's book are fetched, not the bank.
  useEffect(() => {
    let live = true;
    void questionsByIds(ids ? ids.split(",") : []).then((qs) => {
      if (live) setQuestions(new Map(qs.map((q) => [q.id, q])));
    });
    return () => {
      live = false;
    };
  }, [ids]);

  const rows = Object.entries(mistakes)
    .map(([id, m]) => ({ id, m, q: questions?.get(id) }))
    .filter((r): r is { id: string; m: (typeof mistakes)[string]; q: Question } => Boolean(r.q))
    .filter((r) => (filter === "all" ? true : filter === "open" ? !r.m.resolved : r.m.resolved))
    .filter((r) => subject === "all" || r.q.subjectId === subject)
    .sort((a, b) => b.m.at.localeCompare(a.m.at));
  const subjects = Array.from(new Set(Object.values(mistakes).map((m) => m.subjectId).filter(Boolean)));
  const openCount = Object.values(mistakes).filter((m) => !m.resolved).length;

  // Grouped by subject, then chapter in textbook order.
  const groups = useMemo(() => {
    const map = new Map<string, typeof rows>();
    for (const r of rows) map.set(r.q.chapterId, [...(map.get(r.q.chapterId) ?? []), r]);
    return [...map.entries()].sort(([a], [b]) => {
      const ca = chapterById.get(a);
      const cb = chapterById.get(b);
      return (ca?.subjectId ?? "").localeCompare(cb?.subjectId ?? "") || (ca?.number ?? 0) - (cb?.number ?? 0);
    });
  }, [rows]);

  return (
    <div className="space-y-4">
      <ChipRow
        value={filter}
        onChange={setFilter}
        options={[
          { value: "open", label: `${c.filterOpen} · ${fmt.num(openCount)}` },
          { value: "fixed", label: c.filterFixed },
          { value: "all", label: c.filterAll },
        ]}
      />
      {subjects.length > 1 && <ChipRow value={subject} onChange={setSubject} options={[{ value: "all", label: c.filterAll }, ...subjects.map((s) => ({ value: s, label: bi(subjectById.get(s)?.name) }))]} />}

      {!questions ? (
        <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {c.loading}
        </p>
      ) : rows.length === 0 ? (
        <EmptyState art="party-popper" title={c.emptyMistakes} body={c.emptyMistakesBody} />
      ) : (
        <div className="space-y-6">
          {groups.map(([chapterId, list]) => {
            const ch = chapterById.get(chapterId);
            const open = list.filter((r) => !r.m.resolved).map((r) => r.id);
            const title = `${bi(subjectById.get(ch?.subjectId ?? "")?.name)} · ${bi(ch?.name)}`;
            return (
              <section key={chapterId}>
                <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12.5px] text-muted-foreground">{bi(subjectById.get(ch?.subjectId ?? "")?.name)}</p>
                    <h3 className="font-semibold">
                      {fmt.num(ch?.number ?? 0)}. {bi(ch?.name)} <span className="num text-[13px] font-normal text-muted-foreground">· {fill(c.byChapter, { n: fmt.num(list.length) })}</span>
                    </h3>
                  </div>
                  {open.length > 0 && (
                    <div className="flex gap-2">
                      <Button asChild size="lg" variant="outline" className="h-9 rounded-xl px-3">
                        <ForwardLink href={`/practice/mistakes?ids=${open.join(",")}&title=${encodeURIComponent(title)}`}>{c.practiseThese}</ForwardLink>
                      </Button>
                      {open.length >= 3 && (
                        <Button asChild size="lg" variant="outline" className="h-9 rounded-xl px-3">
                          <ForwardLink href={`/exam/custom?ids=${open.join(",")}&m=${Math.max(5, open.length)}&title=${encodeURIComponent(title)}`}>
                            <Timer />
                            {c.miniTest}
                          </ForwardLink>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
                <ul className="space-y-2.5">
                  <AnimatePresence initial={false}>
                    {list.map(({ id, m, q }) => {
                      const isOpen = openId === id;
                      return (
                        <motion.li key={id} layout exit={{ opacity: 0, x: -40 }} className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                          <button type="button" onClick={() => setOpenId(isOpen ? null : id)} className="flex w-full items-start gap-3 p-4 text-left" aria-expanded={isOpen}>
                            <span className="min-w-0 flex-1">
                              <span className="mb-1.5 flex flex-wrap items-center gap-1.5">
                                <Pill tone="coral">{fill(c.yourAnswer, { label: optionLabel(m.choice, q.version) })}</Pill>
                                <Pill tone="brand">{fill(c.correctAnswer, { label: optionLabel(q.answer, q.version) })}</Pill>
                                {m.timesWrong > 1 && <Pill tone="marigold">{fill(c.wrongTimes, { n: fmt.num(m.timesWrong) })}</Pill>}
                              </span>
                              <MathText text={q.stem} className={cn("block font-paper text-[16px] leading-relaxed", !isOpen && "line-clamp-2")} />
                              {!m.resolved && m.rightSince > 0 && <span className="num mt-1 block text-[12px] text-primary">{fill(c.needsTwo, { n: fmt.num(m.rightSince) })}</span>}
                            </span>
                            <ChevronDown className={cn("mt-1 size-5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                          </button>
                          {isOpen && (
                            <div className="border-t bg-paper p-4">
                              <QuestionView question={q} number={1} choice={m.choice} revealed showMeta={false} />
                              <MathText text={q.explanation} as="div" className="mt-4 font-paper text-[15px] leading-relaxed text-foreground/80" />
                              {!m.resolved && (
                                <Button variant="soft" size="xl" className="mt-4 w-full" onClick={() => resolve(id)}>
                                  {c.markFixed}
                                </Button>
                              )}
                            </div>
                          )}
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {openCount > 0 && (
        <div className="sticky bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+12px)] lg:bottom-6">
          <Button asChild size="xl" className="w-full shadow-lg">
            <ForwardLink href={`/practice/mistakes?ids=${Object.entries(mistakes).filter(([, m]) => !m.resolved).map(([id]) => id).slice(0, 50).join(",")}`}>{c.retryAll}</ForwardLink>
          </Button>
        </div>
      )}
    </div>
  );
}
