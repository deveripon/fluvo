"use client";

import { useMemo, useState } from "react";
import { Check, Lock } from "lucide-react";
import type { Bilingual, Chapter, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { BookCover } from "@/components/media/book-cover";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useProgress } from "@/stores/progress-store";
import { useAccount } from "@/stores/account-store";
import { useEntitlements } from "@/lib/entitlements";
import { addDays, dayKey } from "@/lib/day";
import { cn } from "@/lib/utils";
import { buildPlan, chapterLevels } from "@/features/today/insights";
import { planCopy } from "./copy";
import { ScoreChart } from "./score-chart";
import { useNow } from "@/hooks/use-clock";

const DONE = new Set(["proficient", "mastered"]);

/** PLN-01…04 and AIC-02: a plan built from the exam date, the student's weak chapters and free hours. */
export function PlanView({ targets, chapters, subjects, scores, targetScore, predictedGpa, goalGpa }: { targets: { id: string; label: Bilingual; date: string }[]; chapters: Chapter[]; subjects: Subject[]; scores: { label: string; score: number }[]; targetScore: number; predictedGpa: number | null; goalGpa: number }) {
  const now = useNow();
  const c = useCopy(planCopy);
  const bi = useBi();
  const { fmt, locale } = usePrefs();
  const target = useProgress((s) => s.todayTarget);
  const setTarget = useProgress((s) => s.setTarget);
  const topicStats = useProgress((s) => s.topicStats);
  const placement = useAccount((s) => s.placement);
  const hours = useAccount((s) => s.studyHours);
  const setHours = useAccount((s) => s.setStudyHours);
  const ticks = useAccount((s) => s.planTicks);
  const tick = useAccount((s) => s.togglePlanTick);
  const { isPlus } = useEntitlements();
  const [allWeeks, setAllWeeks] = useState(false);
  const days = (d: string) => Math.max(0, Math.round((Date.parse(d) - now) / 86_400_000));
  const exam = [...targets].sort((a, b) => a.date.localeCompare(b.date)).find((t) => Date.parse(t.date) > now);
  const today = dayKey(now);

  const levels = useMemo(() => chapterLevels(topicStats, placement), [topicStats, placement]);
  const plan = useMemo(() => buildPlan({ today, examDate: exam?.date, subjectIds: subjects.map((s) => s.id), levels, hoursPerDay: hours }), [today, exam?.date, subjects, levels, hours]);
  const laps = exam ? Math.max(1, Math.round(((days(exam.date) * target) / 600) * 10) / 10) : null;
  const weekday = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "long", timeZone: "Asia/Dhaka" });

  // This week, day by day: the week's chapters spread over Saturday to Thursday; Friday is the live test.
  const thisWeek = plan.weeks[0];
  const daily = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(thisWeek?.weekOf ?? today, i);
    const ch = i < 6 && thisWeek?.chapters.length ? thisWeek.chapters[i % thisWeek.chapters.length] : undefined;
    return { date, chapter: ch, live: i === 6 };
  });

  const chapterRow = (id: string, subjectId: string, level: string, locked: boolean) => {
    const ch = chapters.find((x) => x.id === id);
    const s = subjects.find((x) => x.id === subjectId);
    if (!ch || !s) return null;
    const done = DONE.has(levels[id] ?? level) || ticks.includes(id);
    return (
      <li key={id} className={cn("flex items-center gap-3", locked && "opacity-50 blur-[1.5px] select-none")} aria-hidden={locked || undefined}>
        <button type="button" aria-pressed={done} disabled={locked} onClick={() => tick(id)} className={cn("grid size-6 shrink-0 place-items-center rounded-full border-[1.5px]", done ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30")} aria-label={bi(ch.name)}>
          {done && <Check className="size-3.5" />}
        </button>
        <BookCover subject={s} alt="" className="w-7" sizes="28px" />
        <span className={cn("min-w-0 flex-1 text-[14.5px]", done && "text-muted-foreground line-through")}>
          <span className="block truncate">
            {fmt.num(ch.number)}. {bi(ch.name)}
          </span>
          <span className="block truncate text-[12px] text-muted-foreground">{bi(s.name)}</span>
        </span>
        {!done && !locked && (
          <ForwardLink href={`/practice/chapter/${id}`} className="text-[13px] font-medium text-primary">
            {c.practise}
          </ForwardLink>
        )}
      </li>
    );
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {targets.length === 0 ? (
          <ForwardLink href="/me/settings" className="col-span-2 rounded-3xl bg-card p-5 ring-1 ring-border">
            <p className="font-semibold">{c.noExam}</p>
            <p className="mt-1 text-[14px] text-muted-foreground">{c.noExamBody}</p>
          </ForwardLink>
        ) : (
          targets.map((t, i) => (
            <div key={t.id} className={cn("rounded-3xl p-5", i === 0 ? "bg-graphite text-background" : "bg-card ring-1 ring-border")}>
              <p className="text-[13px] opacity-70">{bi(t.label)}</p>
              <p className="num display-tight mt-1 text-[2.8rem] leading-none font-semibold" suppressHydrationWarning>
                {fmt.num(days(t.date))}
              </p>
              <p className="text-[13px] opacity-70">{c.countdown}</p>
            </div>
          ))
        )}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-[13px] text-muted-foreground">{c.hours}</p>
          <p className="num display-tight text-3xl font-semibold">{fill(c.hoursN, { n: fmt.num(hours, { maximumFractionDigits: 1 }) })}</p>
          <Slider className="mt-4" value={[hours]} min={0.5} max={6} step={0.5} onValueChange={([v]) => setHours(v)} aria-label={c.hours} />
          <p className="mt-3 text-[13px] text-muted-foreground">{fill(c.hoursSub, { n: fmt.num(plan.toCover), w: fmt.num(plan.weeks.length) })}</p>
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="text-[13px] text-muted-foreground">{c.dailyTarget}</p>
          <p className="num display-tight text-3xl font-semibold">{fill(c.perDay, { n: fmt.num(target) })}</p>
          <Slider className="mt-4" value={[target]} min={10} max={100} step={5} onValueChange={([v]) => setTarget(v)} aria-label={c.dailyTarget} />
          <p className="num mt-3 text-[13px] text-muted-foreground">
            {laps !== null && fill(c.dailyTargetSub, { n: fmt.num(laps) })}
            {plan.dailyTarget !== target && (
              <button type="button" className="ml-1 font-semibold text-primary" onClick={() => setTarget(plan.dailyTarget)}>
                {fill(c.suggested, { n: fmt.num(plan.dailyTarget) })}
              </button>
            )}
          </p>
        </div>
      </div>

      <Section title={c.dayByDay} description={c.dayByDaySub}>
        <ol className="divide-y rounded-2xl bg-card ring-1 ring-border">
          {daily.map((d) => {
            const isToday = d.date === today;
            const ch = d.chapter ? chapters.find((x) => x.id === d.chapter!.id) : undefined;
            const s = d.chapter ? subjects.find((x) => x.id === d.chapter!.subjectId) : undefined;
            return (
              <li key={d.date} className={cn("flex items-center gap-3 px-4 py-3", isToday && "bg-brand-soft/50")}>
                <span className={cn("w-24 shrink-0 text-[13.5px]", isToday ? "font-semibold text-primary" : "text-muted-foreground")}>{isToday ? c.today : weekday.format(new Date(`${d.date}T06:00:00Z`))}</span>
                <span className="min-w-0 flex-1 text-[14.5px]">
                  {d.live ? c.liveDay : ch && s ? (
                    <>
                      <span className="block truncate">{bi(ch.name)}</span>
                      <span className="block truncate text-[12px] text-muted-foreground">{fill(c.dayLine, { s: bi(s.name), n: fmt.num(target) })}</span>
                    </>
                  ) : (
                    c.mistakesDay
                  )}
                </span>
                {isToday && ch && (
                  <ForwardLink href={`/practice/chapter/${ch.id}`} className="text-[13px] font-medium text-primary">
                    {c.practise}
                  </ForwardLink>
                )}
              </li>
            );
          })}
        </ol>
      </Section>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        <Section title={c.schedule} description={c.scheduleSub}>
          <ol className="space-y-3">
            {plan.weeks.slice(0, allWeeks ? undefined : 4).map((w, wi) => {
              const locked = !isPlus && wi > 0;
              return (
                <li key={w.weekOf} className={cn("rounded-2xl p-4 ring-1", wi === 0 ? "bg-brand-soft/60 ring-primary/30" : "bg-card ring-border")}>
                  <p className="num mb-2 text-[13px] font-semibold text-muted-foreground" suppressHydrationWarning>
                    {wi === 0 ? c.thisWeek : fill(c.weekOf, { d: fmt.date(w.weekOf, { day: "numeric", month: "short" }) })}
                  </p>
                  {w.revision || w.chapters.length === 0 ? <p className="text-[15px]">{w.revision ? c.revision : c.caughtUp}</p> : <ul className="space-y-2">{w.chapters.map((ch) => chapterRow(ch.id, ch.subjectId, ch.level, locked))}</ul>}
                </li>
              );
            })}
          </ol>
          {plan.weeks.length > 4 && (
            <Button variant="outline" size="xl" className="mt-3 w-full" onClick={() => setAllWeeks((v) => !v)}>
              {allWeeks ? c.fewerWeeks : fill(c.allWeeks, { n: fmt.num(plan.weeks.length) })}
            </Button>
          )}
          {!isPlus && (
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-marigold-soft p-4 text-marigold-ink">
              <Lock className="size-5 shrink-0" aria-hidden />
              <p className="min-w-0 flex-1 text-[14px]">{c.plusPlan}</p>
              <Button asChild size="lg" variant="marigold" className="rounded-xl">
                <ForwardLink href="/plans">{c.getPlus}</ForwardLink>
              </Button>
            </div>
          )}
        </Section>

        <Section title={c.target} description={fill(c.targetSub, { t: fmt.num(targetScore) })}>
          {scores.length > 1 ? (
            <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <ScoreChart points={scores} target={targetScore} />
            </div>
          ) : (
            <ForwardLink href="/exam/new" className="block rounded-2xl bg-card p-4 text-[14.5px] text-muted-foreground ring-1 ring-border">
              {c.noScores}
            </ForwardLink>
          )}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <p className="text-[13px] text-muted-foreground">{c.predicted}</p>
              <p className="num display-tight text-3xl font-semibold text-primary">{predictedGpa === null ? "—" : fmt.num(predictedGpa, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <p className="text-[13px] text-muted-foreground">{c.goal}</p>
              <p className="num display-tight text-3xl font-semibold">{fmt.num(goalGpa, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
          {predictedGpa !== null && <p className="mt-2 text-[13px] text-muted-foreground">{c.onTrack}</p>}
        </Section>
      </div>
    </>
  );
}
