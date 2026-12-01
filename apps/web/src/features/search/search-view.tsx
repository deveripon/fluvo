"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import type { Question, Subject } from "@plusmcq/contracts";
import { ChipRow } from "@/components/shared/segmented";
import { EmptyState } from "@/components/shared/empty-state";
import { MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { QuestionMeta } from "@/features/question/question-meta";
import { searchCopy } from "./copy";
import { QuestionSheet } from "./question-sheet";
import { searchQuestions } from "@/features/question/actions";
import { BOARDS } from "@/data/exams";

const POPULAR = ["ত্বরণ", "ভার্নিয়ার", "মোল", "রোধ", "কোষ", "acceleration"];

const YEARS = [2025, 2024, 2023, 2022, 2021, 2020, 2019];

/** SRC-01: search the bank in Bangla or English, forgiving common spelling slips, by subject, board and year. */
export function SearchView({ subjects, version }: { subjects: Subject[]; version: "bn" | "en" }) {
  const c = useCopy(searchCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("all");
  const [board, setBoard] = useState("all");
  const [year, setYear] = useState("all");
  const [open, setOpen] = useState<Question | undefined>();
  const query = useDeferredValue(text);
  const [found, setFound] = useState<{ key: string; total: number; questions: Question[] } | null>(null);
  const key = [query.trim(), subject, board, year].join("|");
  const active = query.trim() || board !== "all" || year !== "all";

  useEffect(() => {
    if (!active) return;
    let live = true;
    const id = setTimeout(() => {
      void searchQuestions({ text: query, subjectIds: subject === "all" ? subjects.map((s) => s.id) : [subject], board: board === "all" ? undefined : board, year: year === "all" ? undefined : Number(year), version }).then((r) => {
        if (live) setFound({ key, ...r });
      });
    }, 180);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [key, active, query, subject, board, year, subjects, version]);
  const results = found?.key === key ? found.questions : null;

  return (
    <>
      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 bg-background px-4 pt-1 pb-3 sm:-mx-6 sm:px-6 lg:top-16">
        <label className="flex h-12 items-center gap-2.5 rounded-2xl bg-card px-4 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary/50">
          <Search className="size-5 text-muted-foreground" aria-hidden />
          <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder} className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" type="search" enterKeyHint="search" aria-label={c.title} />
          {text && (
            <button type="button" onClick={() => setText("")} className="grid size-7 place-items-center rounded-full bg-muted" aria-label="clear">
              <X className="size-4" />
            </button>
          )}
        </label>
        <div className="mt-3 space-y-2">
          <ChipRow value={subject} onChange={setSubject} options={[{ value: "all", label: c.allSubjects }, ...subjects.map((s) => ({ value: s.id, label: bi(s.name) }))]} />
          <div className="flex gap-2">
            <select value={board} onChange={(e) => setBoard(e.target.value)} aria-label={c.board} className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-[14px]">
              <option value="all">{c.allBoards}</option>
              {BOARDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {bi(b.name)}
                </option>
              ))}
            </select>
            <select value={year} onChange={(e) => setYear(e.target.value)} aria-label={c.year} className="h-10 w-32 rounded-xl border border-input bg-card px-3 text-[14px]">
              <option value="all">{c.allYears}</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {fmt.num(y, { useGrouping: false })}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!active ? (
        <div className="pt-6">
          <p className="mb-2 text-sm font-semibold">{c.recent}</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map((p) => (
              <button key={p} type="button" onClick={() => setText(p)} className="rounded-full bg-muted px-3.5 py-2 text-sm hover:bg-accent">
                {p}
              </button>
            ))}
          </div>
          <EmptyState art="magnifying-glass-tilted-left" title={c.start} body={c.startBody} />
        </div>
      ) : results === null ? (
        <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {c.searching}
        </p>
      ) : results.length === 0 ? (
        <EmptyState art="thinking-face" title={c.none} body={c.noneBody} />
      ) : (
        <>
          <p className="num mb-2 text-sm text-muted-foreground" aria-live="polite">
            {fill(c.results, { n: fmt.num(found?.total ?? results.length) })}
          </p>
          <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
            {results.map((q) => (
              <li key={q.id}>
                <button type="button" onClick={() => setOpen(q)} className="w-full p-4 text-left hover:bg-muted/50">
                  <QuestionMeta question={q} />
                  <MathText text={q.stem} className="mt-2 line-clamp-2 font-paper text-[16px] leading-relaxed" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <QuestionSheet question={open} open={Boolean(open)} onOpenChange={(o) => !o && setOpen(undefined)} />
    </>
  );
}
