"use client";

import { useMemo } from "react";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { addDays, weekKey } from "@/lib/day";
import { cn } from "@/lib/utils";
import type { DayLog } from "@/stores/vocab-store";
import { meCopy } from "./copy";

const WEEKS = 12;
const SHADES = ["bg-muted", "bg-primary/25", "bg-primary/50", "bg-primary/75", "bg-primary"];

/** 0 for a day off, then four steps up to the daily goal. */
function shadeOf(c: number, goal: number) {
  if (c <= 0) return 0;
  if (c >= goal) return 4;
  if (c >= (goal * 2) / 3) return 3;
  if (c >= goal / 3) return 2;
  return 1;
}

/** Twelve weeks of cards graded, one column per week starting on Saturday, today in the last one. */
export function ActivityHeatmap({ log, today, goal }: { log: Record<string, DayLog>; today: string; goal: number }) {
  const c = useCopy(meCopy);
  const { fmt, locale } = usePrefs();
  const weeks = useMemo(() => {
    const start = addDays(weekKey(Date.parse(`${today}T00:00:00Z`)), -(WEEKS - 1) * 7);
    return Array.from({ length: WEEKS }, (_, w) =>
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(start, w * 7 + i);
        return { date, future: date > today, count: (log[date]?.c ?? 0) + (log[date]?.g ?? 0) };
      }),
    );
  }, [log, today]);
  const practised = weeks.flat().filter((d) => d.count > 0).length;
  const month = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { month: "short", timeZone: "UTC" });

  return (
    <section className="rounded-2xl bg-card p-4 ring-1 ring-border" aria-label={c.activity}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="font-semibold">{c.activity}</p>
        <p className="num text-[13px] text-muted-foreground">{practised === 1 ? c.activitySubOne : fill(c.activitySub, { n: fmt.num(practised) })}</p>
      </div>
      <div className="grid grid-cols-12 gap-1">
        {weeks.map((week, w) => {
          const first = week[0].date;
          const showMonth = w === 0 || first.slice(5, 7) !== weeks[w - 1][0].date.slice(5, 7);
          return (
            <div key={first} className="flex min-w-0 flex-col gap-1">
              <span className="h-4 truncate text-[10.5px] text-muted-foreground" aria-hidden>
                {showMonth ? month.format(new Date(`${first}T00:00:00Z`)) : ""}
              </span>
              {week.map((d) => (
                <span
                  key={d.date}
                  role={d.future ? undefined : "img"}
                  aria-hidden={d.future || undefined}
                  aria-label={d.future ? undefined : fill(c.cell, { d: fmt.date(`${d.date}T06:00:00Z`, { day: "numeric", month: "short" }), n: fmt.num(d.count) })}
                  title={d.future ? undefined : fill(c.cell, { d: fmt.date(`${d.date}T06:00:00Z`, { day: "numeric", month: "short" }), n: fmt.num(d.count) })}
                  className={cn("aspect-square w-full rounded-[4px]", d.future ? "bg-transparent" : SHADES[shadeOf(d.count, goal)], d.date === today && "ring-2 ring-marigold ring-offset-1 ring-offset-card")}
                />
              ))}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11.5px] text-muted-foreground" aria-hidden>
        {c.less}
        {SHADES.map((s) => (
          <span key={s} className={cn("size-3 rounded-[3px]", s)} />
        ))}
        {c.more}
      </div>
    </section>
  );
}
