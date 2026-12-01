"use client";

import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";
import type { Student } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import type { ChildWeek } from "@/data/parent";
import { parentCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";

/** PAR-02 and PAR-04: one child's week in plain numbers. */
export function ChildSummary({ child, week, detailed }: { child: Student; week: ChildWeek; detailed?: boolean }) {
  const now = useNow();
  const c = useCopy(parentCopy);
  const bi = useBi();
  const { fmt, locale } = usePrefs();
  const wd = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "narrow" });
  const up = week.accuracyChange >= 0;
  const examDays = Math.max(0, Math.round((Date.parse(week.nextExam.date) - now) / 86_400_000));

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [fmt.duration(week.minutes * 60), c.minutes],
          [fmt.num(week.questions), c.questions],
          [fmt.pct(week.accuracy), c.accuracy],
          [fmt.num(week.streak), c.streak],
        ].map(([v, l], i) => (
          <div key={l} className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <Stat value={v} label={l} />
            {i === 2 && (
              <p className={cn("num mt-1.5 flex items-center gap-0.5 text-[12px] font-medium", up ? "text-primary" : "text-coral")}>
                {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {fill(c.change, { d: `${up ? "+" : "−"}${fmt.pct(Math.abs(week.accuracyChange))}` })}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
        <p className="mb-3 text-[13px] font-medium text-muted-foreground">{c.days}</p>
        <ol className="grid grid-cols-7 gap-2">
          {week.activeDays.map((on, i) => (
            <li key={i} className="flex flex-col items-center gap-1.5">
              <span className={cn("grid size-9 place-items-center rounded-full text-[13px] font-semibold", on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{on ? <Check className="size-4" strokeWidth={3} /> : "·"}</span>
              <span className="text-[11px] text-muted-foreground">{wd.format(new Date(Date.UTC(2026, 0, 3 + i)))}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-3 flex gap-3 rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
        <Emoji3D name="light-bulb" size={32} />
        <div>
          <p className="text-[13px] font-semibold text-muted-foreground">{c.note}</p>
          <p className="font-paper text-[15.5px] leading-relaxed">{bi(week.note)}</p>
        </div>
      </div>

      <Section title={c.subjects}>
        <ul className="space-y-3.5">
          {week.subjects.map((s) => (
            <li key={s.name.en}>
              <div className="mb-1 flex justify-between text-[14.5px]">
                <span>{bi(s.name)}</span>
                <span className="num font-semibold">{fmt.pct(s.accuracy)}</span>
              </div>
              <Meter value={s.accuracy} className="h-2" barClassName={s.accuracy >= 0.75 ? "bg-primary" : s.accuracy >= 0.65 ? "bg-marigold" : "bg-coral"} />
            </li>
          ))}
        </ul>
      </Section>

      {week.weak.length > 0 && (
        <Section title={c.weak}>
          <ul className="flex flex-wrap gap-2">
            {week.weak.map((w) => (
              <li key={w.en} className="rounded-full bg-coral-soft px-3 py-1.5 text-[14px] text-coral-ink">
                {bi(w)}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={c.live}>
        {week.live.length === 0 ? (
          <p className="text-muted-foreground">{c.noLive}</p>
        ) : (
          <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
            {week.live.map((l) => (
              <li key={l.title.en} className="flex items-center gap-3 px-4 py-3">
                <Emoji3D name="satellite-antenna" size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{bi(l.title)}</span>
                  <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {fmt.date(l.at, { day: "numeric", month: "short" })}
                    {l.rank && l.of && ` · ${fill(c.rank, { r: fmt.num(l.rank), of: fmt.num(l.of) })}`}
                  </span>
                </span>
                <span className="num font-semibold">
                  {fmt.num(l.score)}/{fmt.num(l.total)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-[13px] text-muted-foreground">{c.plan}</p>
          <p className="mt-0.5 font-semibold" suppressHydrationWarning>
            {week.plan.paidBy === "none" ? c.planFree : fill(c.planUntil, { name: week.plan.name, d: fmt.date(week.plan.until, { day: "numeric", month: "long" }) })}
          </p>
          {week.plan.paidBy === "none" && (
            <Button asChild size="lg" className="mt-3 rounded-xl">
              <ForwardLink href="/parent/pay">{c.upgrade}</ForwardLink>
            </Button>
          )}
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-[13px] text-muted-foreground">{bi({ bn: "সামনের পরীক্ষা", en: "Next exam" })}</p>
          <p className="num mt-0.5 font-semibold" suppressHydrationWarning>
            {fill(c.examIn, { label: bi(week.nextExam.label), n: fmt.num(examDays) })}
          </p>
        </div>
      </div>
      {!detailed && (
        <Button asChild size="xl" variant="secondary" className="mt-4 w-full">
          <ForwardLink href={`/parent/child/${child.id}`}>{c.details}</ForwardLink>
        </Button>
      )}
    </div>
  );
}
