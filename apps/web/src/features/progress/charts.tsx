"use client";

import { useMemo } from "react";
import { usePrefs } from "@/components/providers/prefs-provider";
import { cn } from "@/lib/utils";

/** Labelled horizontal bars; value is 0–1. */
export function BarList({ items }: { items: { id: string; label: React.ReactNode; value: number; sub?: React.ReactNode }[] }) {
  const { fmt } = usePrefs();
  return (
    <ul className="space-y-3.5">
      {items.map((it) => (
        <li key={it.id}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-[14.5px]">{it.label}</span>
            <span className="num shrink-0 text-[13.5px] font-semibold">{fmt.pct(it.value)}</span>
          </div>
          <span className="block h-2.5 overflow-hidden rounded-full bg-muted">
            <span className={cn("block h-full rounded-full", it.value >= 0.75 ? "bg-primary" : it.value >= 0.55 ? "bg-marigold" : "bg-coral")} style={{ width: `${it.value * 100}%` }} />
          </span>
          {it.sub && <span className="mt-1 block text-[12px] text-muted-foreground">{it.sub}</span>}
        </li>
      ))}
    </ul>
  );
}

/** A 7-row calendar heatmap of questions per day (ANL-04). Weeks start on Saturday. */
export function Heatmap({ days, labels }: { days: { date: string; questions: number }[]; labels: { less: string; more: string } }) {
  const { fmt, locale } = usePrefs();
  const weeks = useMemo(() => {
    const out: ({ date: string; questions: number } | null)[][] = [];
    const first = new Date(`${days[0].date}T06:00:00Z`).getUTCDay();
    const pad = (first + 1) % 7; // Saturday = column start
    const cells = [...Array(pad).fill(null), ...days];
    for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
    return out;
  }, [days]);
  const max = Math.max(...days.map((d) => d.questions));
  const level = (q: number) => (q === 0 ? 0 : q < max * 0.25 ? 1 : q < max * 0.5 ? 2 : q < max * 0.75 ? 3 : 4);
  const fills = ["bg-muted", "bg-marigold/30", "bg-marigold/55", "bg-marigold/80", "bg-marigold"];
  const wd = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "narrow" });
  return (
    <div>
      <div className="flex gap-[3px] overflow-x-auto pb-1">
        <div className="mr-1 grid grid-rows-7 gap-[3px] text-[10px] text-muted-foreground">
          {[6, 0, 1, 2, 3, 4, 5].map((d) => (
            <span key={d} className="grid h-3.5 place-items-center">{d % 2 === 0 ? wd.format(new Date(Date.UTC(2026, 0, 3 + ((d + 1) % 7)))) : ""}</span>
          ))}
        </div>
        {weeks.map((w, i) => (
          <div key={i} className="grid grid-rows-7 gap-[3px]">
            {Array.from({ length: 7 }, (_, j) => {
              const d = w[j];
              return <span key={j} className={cn("size-3.5 rounded-[3px]", d ? fills[level(d.questions)] : "bg-transparent")} title={d ? `${d.date}: ${fmt.num(d.questions)}` : undefined} />;
            })}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
        {labels.less}
        {fills.map((f) => (
          <span key={f} className={cn("size-3 rounded-[3px]", f)} />
        ))}
        {labels.more}
      </div>
    </div>
  );
}

/** 24 bars for hour of day. */
export function HourHistogram({ hours }: { hours: number[] }) {
  const { fmt } = usePrefs();
  const max = Math.max(...hours);
  return (
    <div>
      <div className="flex h-24 items-end gap-[3px]">
        {hours.map((h, i) => (
          <span key={i} className={cn("flex-1 rounded-t-[3px]", h === max ? "bg-primary" : "bg-primary/35")} style={{ height: `${Math.max(3, (h / max) * 100)}%` }} />
        ))}
      </div>
      <div className="num mt-1 flex justify-between text-[11px] text-muted-foreground">
        {[0, 6, 12, 18, 23].map((h) => (
          <span key={h}>{fmt.num(h)}</span>
        ))}
      </div>
    </div>
  );
}
