"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Award, Check, Flag, Plus, Search, Sparkles } from "lucide-react";
import type { Board, Chapter, ClassLevel, Question, QuestionTag, Subject } from "@plusmcq/contracts";
import { Input } from "@/components/ui/input";
import { useAccount } from "@/stores/account-store";
import { useReviewQueue } from "@/stores/review-queue";
import { BOARDS, BOARD_YEARS } from "@/data/exams";
import { TEACHERS } from "@/data/institution";
import { classLabel } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChipRow } from "@/components/shared/segmented";
import { MathText } from "@/components/shared/math-text";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QuestionMeta } from "@/features/question/question-meta";
import { questionCopy } from "@/features/question/copy";
import { orgCopy } from "./copy";

export interface BankFilters {
  cls: ClassLevel;
  subject?: string;
  chapter?: string;
  difficulty?: "easy" | "medium" | "hard";
  tag?: QuestionTag;
  board?: Board;
  year?: number;
  version: "bn" | "en";
  text?: string;
}

const KEYS: Record<keyof BankFilters, string> = { cls: "cls", subject: "s", chapter: "ch", difficulty: "d", tag: "t", board: "b", year: "y", version: "v", text: "q" };
const selectCls = "h-10 min-w-0 rounded-xl border border-input bg-card px-3 text-[14px]";

/** TCH-01, TCH-02, TCH-03: browse the verified bank by class, chapter, difficulty, tag and board; build a paper; suggest fixes. */
export function BankView({ questions, total, filters: f, subjects, chapters, show }: { questions: Question[]; total: number; filters: BankFilters; subjects: Subject[]; chapters: Chapter[]; show: number }) {
  const c = useCopy(orgCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [text, setText] = useState(f.text ?? "");
  const [picked, setPicked] = useState<string[]>([]);
  const [flagFor, setFlagFor] = useState<Question | null>(null);
  const [note, setNote] = useState("");
  const org = useAccount((s) => s.org);
  const suggest = useReviewQueue((s) => s.suggestCorrection);
  const mine = useReviewQueue((s) => s.corrections);
  const teacher = org?.ownerName ?? TEACHERS[0].name;
  const credited = mine.filter((x) => x.teacher === teacher && x.status === "fixed").length;
  const open = mine.filter((x) => x.teacher === teacher && x.status === "open").length;
  const list = questions;

  /** Changing one filter clears the ones under it (class → subject → chapter). */
  function go(patch: Partial<BankFilters>, n?: number) {
    const next: BankFilters = { ...f, ...patch };
    if ("cls" in patch) Object.assign(next, { subject: undefined, chapter: undefined });
    if ("subject" in patch) next.chapter = undefined;
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v !== undefined && v !== "" && !(k === "version" && v === "bn")) sp.set(KEYS[k as keyof BankFilters], String(v));
    if (n) sp.set("n", String(n));
    start(() => router.replace(`${pathname}?${sp.toString()}`, { scroll: false }));
  }

  return (
    <>
      <div className="mb-4 flex items-center gap-4 rounded-2xl bg-lagoon-soft p-4 text-lagoon-ink">
        <Sparkles className="size-6 shrink-0" />
        <div className="flex-1">
          <p className="font-semibold">{c.autoBuild}</p>
          <p className="text-[13.5px] opacity-90">{c.autoBuildSub}</p>
        </div>
        <Button size="lg" className="h-10 rounded-xl bg-lagoon text-white hover:bg-lagoon/90" onClick={() => { toast.success(c.built); router.push("/org/papers/pp-1"); }}>
          {c.build}
        </Button>
      </div>
      <div className={cn("space-y-2.5 transition-opacity", pending && "opacity-60")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go({ text: text.trim() || undefined });
          }}
          className="flex gap-2"
        >
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={c.bankSearch} aria-label={c.bankSearch} className="h-10 flex-1" />
          <Button type="submit" size="lg" variant="outline" className="h-10 rounded-xl" aria-label={c.bankSearch}>
            <Search />
          </Button>
        </form>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <select value={f.cls} onChange={(e) => go({ cls: Number(e.target.value) as ClassLevel })} aria-label={c.filterClass} className={selectCls}>
            {([5, 6, 7, 8, 9, 10, 11, 12] as ClassLevel[]).map((n) => (
              <option key={n} value={n}>
                {bi(classLabel(n))}
              </option>
            ))}
          </select>
          <select value={f.subject ?? ""} onChange={(e) => go({ subject: e.target.value || undefined })} aria-label={c.filterSubject} className={selectCls}>
            <option value="">{c.allSubjects}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {bi(s.name)}
              </option>
            ))}
          </select>
          <select value={f.chapter ?? ""} onChange={(e) => go({ chapter: e.target.value || undefined })} aria-label={c.filterChapter} className={selectCls} disabled={!chapters.length}>
            <option value="">{chapters.length ? c.allChapters : c.pickSubjectFirst}</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {fmt.num(ch.number)}. {bi(ch.name)}
              </option>
            ))}
          </select>
          <select value={f.version} onChange={(e) => go({ version: e.target.value as "bn" | "en" })} aria-label={c.filterVersion} className={selectCls}>
            <option value="bn">বাংলা ভার্সন</option>
            <option value="en">English version</option>
          </select>
          <select value={f.board ?? ""} onChange={(e) => go({ board: (e.target.value || undefined) as Board | undefined })} aria-label={c.filterBoard} className={selectCls}>
            <option value="">{c.allBoards}</option>
            {BOARDS.map((b) => (
              <option key={b.id} value={b.id}>
                {bi(b.name)}
              </option>
            ))}
          </select>
          <select value={f.year ?? ""} onChange={(e) => go({ year: e.target.value ? Number(e.target.value) : undefined })} aria-label={c.filterYear} className={selectCls}>
            <option value="">{c.allYears}</option>
            {BOARD_YEARS.map((y) => (
              <option key={y} value={y}>
                {fmt.num(y, { useGrouping: false })}
              </option>
            ))}
          </select>
        </div>
        <ChipRow value={f.difficulty ?? "all"} onChange={(v) => go({ difficulty: v === "all" ? undefined : v })} options={[{ value: "all", label: c.filterDifficulty }, { value: "easy", label: qc.easy }, { value: "medium", label: qc.medium }, { value: "hard", label: qc.hard }]} />
        <ChipRow value={f.tag ?? "all"} onChange={(v) => go({ tag: v === "all" ? undefined : v })} options={[{ value: "all", label: c.filterTag }, ...(["conceptual", "formula", "memory", "tricky"] as const).map((t) => ({ value: t, label: qc[t] }))]} />
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="num text-[13.5px] text-muted-foreground">{fill(c.bankCount, { n: fmt.num(total) })}</p>
          {(open > 0 || credited > 0) && (
            <p className="flex items-center gap-1.5 text-[13px] text-lagoon-ink">
              <Award className="size-4" aria-hidden />
              {fill(c.credit, { open: fmt.num(open), fixed: fmt.num(credited) })}
            </p>
          )}
        </div>
      </div>
      {list.length === 0 && <p className="mt-6 rounded-2xl bg-muted/60 px-4 py-6 text-center text-[14.5px] text-muted-foreground">{c.bankEmpty}</p>}
      <ul className="mt-4 space-y-2.5 pb-24">
        {list.map((q) => {
          const on = picked.includes(q.id);
          return (
            <li key={q.id} className={cn("rounded-2xl bg-card p-4 ring-1", on ? "ring-2 ring-primary" : "ring-border")}>
              <QuestionMeta question={q} />
              <MathText text={q.stem} className="mt-2 block font-paper text-[15.5px] leading-relaxed" />
              <p className="mt-1.5 text-[13px] text-primary">
                ({optionLabel(q.answer, q.version)}) <MathText text={q.options[q.answer].text} />
              </p>
              <div className="mt-3 flex gap-2">
                <Button size="lg" variant={on ? "soft" : "outline"} className="h-9 rounded-xl" onClick={() => setPicked(on ? picked.filter((x) => x !== q.id) : [...picked, q.id])}>
                  {on ? <Check /> : <Plus />}
                  {on ? c.added : c.addToPaper}
                </Button>
                <Button size="lg" variant="ghost" className="h-9 rounded-xl text-muted-foreground" onClick={() => setFlagFor(q)}>
                  <Flag />
                  {c.flag}
                </Button>
              </div>
            </li>
          );
        })}
        {total > list.length && (
          <li>
            <Button variant="outline" size="xl" className="w-full" disabled={pending} onClick={() => go({}, show + 30)}>
              {fill(c.bankMore, { n: fmt.num(Math.min(30, total - list.length)) })}
            </Button>
          </li>
        )}
      </ul>
      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background px-4 py-3 pb-safe lg:left-64">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <span className="num font-medium">{fill(c.selected, { n: fmt.num(picked.length) })}</span>
            <Button size="xl" onClick={() => { toast.success(c.built); router.push("/org/papers/pp-3"); }}>
              {c.makePaper}
            </Button>
          </div>
        </div>
      )}
      <ResponsiveSheet
        open={Boolean(flagFor)}
        onOpenChange={(o) => !o && setFlagFor(null)}
        title={c.flagTitle}
        footer={
          <Button
            size="xl"
            className="w-full"
            disabled={note.trim().length < 5}
            onClick={() => {
              if (!flagFor) return;
              // TCH-03: a teacher's correction goes to the front of the staff queue, with credit.
              suggest({ questionId: flagFor.id, teacher, orgName: org?.name ?? "Pathshala Academy", note: note.trim() });
              setFlagFor(null);
              setNote("");
              toast.success(c.flagSent);
            }}
          >
            {c.flag}
          </Button>
        }
      >
        {flagFor && <MathText text={flagFor.stem} as="p" className="mb-3 font-paper text-[15px] text-muted-foreground" />}
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={c.flagPlaceholder} className="min-h-28" />
      </ResponsiveSheet>
    </>
  );
}
