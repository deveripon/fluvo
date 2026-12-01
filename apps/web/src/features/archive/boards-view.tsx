"use client";

import { useState } from "react";
import type { Board, Subject } from "@plusmcq/contracts";
import { ChipRow } from "@/components/shared/segmented";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { topicById, chapterById } from "@/data/syllabus";
import { archiveCopy } from "./copy";

export interface RepeatRow {
  topicId: string;
  times: number;
  boards: number;
  lastYear: number;
}

/** ARC-01 and ARC-04: one subject at a time, its board-by-year papers and the topics that keep coming back. */
export function BoardsView({ boards, years, subjects, repeat, hsc }: { boards: { id: Board; name: { bn: string; en: string } }[]; years: number[]; subjects: Subject[]; repeat: Record<string, RepeatRow[]>; hsc: boolean }) {
  const c = useCopy(archiveCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [subject, setSubject] = useState(subjects[0]?.id ?? "");
  const rows = repeat[subject] ?? [];
  const max = Math.max(1, ...rows.map((r) => r.times));
  return (
    <>
      <ChipRow value={subject} onChange={setSubject} options={subjects.map((s) => ({ value: s.id, label: bi(s.name) }))} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <Section title={c.pickBoard} className="min-w-0" description={hsc ? c.hscNote : undefined}>
          <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
            <table className="w-full min-w-[520px] text-[14px]">
              <thead>
                <tr className="border-b text-left text-[12.5px] text-muted-foreground">
                  <th className="sticky left-0 bg-card px-4 py-2.5 font-medium" />
                  {years.map((y) => (
                    <th key={y} className="num px-2 py-2.5 text-center font-medium">
                      {fmt.num(y, { useGrouping: false })}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {boards.map((b) => (
                  <tr key={b.id} className="border-b last:border-0">
                    <th scope="row" className="sticky left-0 bg-card px-4 py-1.5 text-left font-medium whitespace-nowrap">
                      {bi(b.name)}
                    </th>
                    {years.map((y) => (
                      <td key={y} className="px-1.5 py-1.5 text-center">
                        <ForwardLink href={`/boards/${b.id}/${y}?s=${subject}`} className="num inline-grid h-9 w-full min-w-12 place-items-center rounded-lg bg-muted/60 text-[13px] font-medium hover:bg-brand-soft hover:text-brand-ink" aria-label={`${bi(b.name)} ${y}`}>
                          {fmt.num(25)}
                        </ForwardLink>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title={c.repeat} description={c.repeatSub}>
          {rows.length === 0 ? (
            <p className="rounded-2xl bg-card p-4 text-[14.5px] text-muted-foreground ring-1 ring-border">{c.noRepeat}</p>
          ) : (
            <ol className="space-y-3">
              {rows.map((r, i) => {
                const t = topicById.get(r.topicId);
                const ch = t ? chapterById.get(t.chapterId) : undefined;
                return (
                  <li key={r.topicId}>
                    <div className="flex items-baseline gap-2">
                      <span className="num w-5 shrink-0 text-sm text-muted-foreground">{fmt.num(i + 1)}</span>
                      <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium">{bi(t?.name)}</span>
                      <span className="num shrink-0 text-[13px] font-semibold text-primary">{fill(c.times, { n: fmt.num(r.times) })}</span>
                    </div>
                    <div className="mt-1 ml-7 flex items-center gap-2">
                      <span className="h-1.5 rounded-full bg-primary/70" style={{ width: `${(r.times / max) * 100}%` }} />
                    </div>
                    <p className="num mt-0.5 ml-7 text-[12px] text-muted-foreground">
                      {ch && `${bi(ch.name)} · `}
                      {fill(c.boardsCount, { n: fmt.num(r.boards), y: fmt.num(r.lastYear, { useGrouping: false }) })}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
          <Button asChild size="xl" variant="soft" className="mt-5 w-full">
            <ForwardLink href={`/practice/board/${subject}`}>{c.practiseBoard}</ForwardLink>
          </Button>
        </Section>
      </div>
    </>
  );
}
