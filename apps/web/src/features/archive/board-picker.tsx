"use client";

import { useState } from "react";
import type { Board, Subject } from "@plusmcq/contracts";
import { ChipRow } from "@/components/shared/segmented";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi } from "@/i18n/use-copy";

/** ARC-01: board × year grid for the chosen subject. */
export function BoardPicker({ boards, years, subjects }: { boards: { id: Board; name: { bn: string; en: string } }[]; years: number[]; subjects: Subject[] }) {
  const bi = useBi();
  const { fmt } = usePrefs();
  const [subject, setSubject] = useState(subjects[0]?.id ?? "");
  return (
    <div>
      <ChipRow value={subject} onChange={setSubject} options={subjects.map((s) => ({ value: s.id, label: bi(s.name) }))} />
      <div className="mt-4 overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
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
    </div>
  );
}
