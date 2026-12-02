"use client";

import { ShareButton } from "@/features/vocab/share/share-button";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { LogoMark } from "@/components/brand/logo";
import { Meter, ProgressRing } from "@/components/shared/progress-ring";
import { ForwardLink } from "@/components/shared/nav-link";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { addDays, dayKey } from "@/lib/day";
import { dayById, dayLabel, speak, speakableWord, type WordRef } from "@/lib/vocab";
import { hourLabel, sessionLabel } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { useVocab } from "@/stores/vocab-store";
import { TALK_OPEN } from "@/features/vocab/talk/availability";
import { buildCoach } from "./coach";
import { todayCopy } from "./copy";
import type { TodayData } from "./use-today";

const FLAME_KEY = "plusvocab-flame";

/**
 * Plays the flame's pop once a Dhaka day, the first time Today is seen after the day's first card
 * was graded (or straight away if a card is graded while Today is open). Never on its own otherwise.
 */
function useFlamePop() {
  const [pop, setPop] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      if (!useVocab.persist.hasHydrated()) return;
      const today = dayKey();
      if ((useVocab.getState().log[today]?.c ?? 0) === 0) return;
      try {
        if (localStorage.getItem(FLAME_KEY) === today) return;
        localStorage.setItem(FLAME_KEY, today);
      } catch {
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => setPop((p) => p + 1), 350);
    };
    timer = setTimeout(check, 0);
    const offHydrate = useVocab.persist.onFinishHydration(check);
    const offChange = useVocab.subscribe(check);
    return () => {
      clearTimeout(timer);
      offHydrate();
      offChange();
    };
  }, []);
  return pop;
}

/** Streak, today's goal ring, the last seven days and the two daily sessions. */
export function StreakCard({ d }: { d: TodayData }) {
  const c = useCopy(todayCopy);
  const { fmt, locale } = usePrefs();
  const pop = useFlamePop();
  const ratio = Math.min(1, d.graded / d.goal);
  const weekday = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "narrow", timeZone: "Asia/Dhaka" });
  const long = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Dhaka" });
  const left = Math.max(0, d.goal - d.graded);
  const { morning, evening } = d.sessions;
  const sessions = [
    { key: "m", slot: fill(c.morningSlot, { t: sessionLabel(morning, locale) }), what: c.morningWhat, done: d.morningDone, now: d.hour === morning },
    { key: "e", slot: fill(c.eveningSlot, { t: sessionLabel(evening, locale) }), what: c.eveningWhat, done: d.eveningDone, now: d.hour === evening },
  ];

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-border" aria-label={c.streak}>
      <div className="flex items-center gap-4">
        <LiveEmoji name="fire" size={64} priority react={pop} reaction="pop" />
        <div className="min-w-0 flex-1">
          <p className="num display-tight text-[2.6rem] leading-none font-semibold text-marigold-ink">{fmt.num(d.streak.current)}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {c.streak} · {fill(c.best, { n: fmt.num(d.streak.best) })}
          </p>
        </div>
        <ProgressRing value={ratio} size={78} stroke={8} barClassName={ratio >= 1 ? "stroke-primary" : "stroke-marigold"}>
          <span className="text-center leading-none" role="img" aria-label={fill(c.goalLabel, { done: fmt.num(d.graded), goal: fmt.num(d.goal) })}>
            <span className="num block text-lg font-semibold">{fmt.num(d.graded)}</span>
            <span className="num block text-[11px] text-muted-foreground">/{fmt.num(d.goal)}</span>
          </span>
        </ProgressRing>
      </div>

      <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label={c.streak}>
        {d.week.map((day, i) => {
          const isToday = i === d.week.length - 1;
          const date = new Date(`${day.date}T06:00:00Z`);
          const label = isToday ? fill(c.dayToday, { d: long.format(date) }) : fill(day.done ? c.dayDone : c.dayMissed, { d: long.format(date) });
          return (
            <li key={day.date} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground" aria-hidden>
                {weekday.format(date)}
              </span>
              <DayDot
                href={dayById(day.date) ? `/learn/${day.date}` : undefined}
                className={cn(
                  "grid size-9 place-items-center rounded-full text-[13px] font-semibold",
                  day.done && !isToday && "bg-marigold text-[#3d2600]",
                  !day.done && !isToday && "bg-muted text-muted-foreground/50",
                  isToday && (ratio >= 1 || day.done ? "bg-primary text-primary-foreground" : "ring-2 ring-marigold ring-offset-2 ring-offset-card"),
                )}
                aria-label={label}
              >
                {day.done || (isToday && ratio >= 1) ? <Check className="size-4" strokeWidth={3} /> : isToday ? fmt.num(Number(day.date.slice(-2))) : "·"}
              </DayDot>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 border-t pt-3.5">
        <p className="text-[13.5px] font-medium text-foreground/80">{ratio >= 1 ? c.goalDone : left === 1 ? c.goalLeftOne : fill(c.goalLeft, { n: fmt.num(left) })}</p>
        <ul className="mt-2.5 grid grid-cols-2 gap-2" aria-label={c.sessions}>
          {sessions.map((s) => (
            <li
              key={s.key}
              className={cn(
                "flex items-center gap-2.5 rounded-2xl px-3 py-2.5 ring-1",
                s.done ? "bg-brand-soft text-brand-ink ring-transparent" : s.now ? "bg-marigold-soft text-marigold-ink ring-marigold/40" : "bg-card ring-border",
              )}
            >
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[13.5px] font-semibold">{s.what}</span>
                <span className="num block truncate text-[12px] opacity-80">{s.slot}</span>
              </span>
              {s.done ? (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-label={c.slotDone}>
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              ) : s.now ? (
                <span className="shrink-0 text-[12px] font-semibold">{c.slotNow}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The day's word: a big picture to tap and hear, the meaning hidden until asked for, and the example. */
export function WordOfDayCard({ word }: { word: WordRef }) {
  const c = useCopy(todayCopy);
  const rate = useVocab((s) => s.settings.rate);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  const [nod, setNod] = useState(0);

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-border" aria-label={c.wotd}>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted-foreground">{c.wotd}</p>
          <p lang="en" className="display-tight mt-1 text-[2rem] leading-tight font-semibold break-words">
            {word.en}
          </p>
          {word.forms && (
            <p lang="en" className="mt-0.5 text-[14px] text-muted-foreground">
              {word.forms}
            </p>
          )}
          <p className="mt-1 text-[12.5px] text-muted-foreground">{c.wotdHear}</p>
          <ShareButton what={{ kind: "word", word }} look="pill" className="mt-3" />
        </div>
        <LiveEmoji name={word.emoji} size={96} priority react={nod} reaction="nod" label={fill(c.wotdListen, { w: word.en })} onPress={() => speak(speakableWord(word), rate)} />
      </div>

      <div className="mt-4">
        <AnimatePresence initial={false} mode="wait">
          {shown ? (
            <motion.div key="bn" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-brand-soft px-4 py-3 text-brand-ink">
              <p className="text-[12px] opacity-80">{c.meaning}</p>
              <p lang="bn" className="text-[1.25rem] leading-snug font-semibold">
                {word.bn}
              </p>
            </motion.div>
          ) : (
            <motion.button
              key="hidden"
              type="button"
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              onClick={() => {
                setShown(true);
                setNod((n) => n + 1);
              }}
              aria-label={c.revealLabel}
              className="pressable flex w-full items-center justify-center rounded-2xl border-2 border-dashed border-border px-4 py-4 text-[15px] font-medium text-muted-foreground hover:bg-muted/50"
            >
              {c.reveal}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 rounded-2xl bg-paper px-4 py-3 ring-1 ring-paper-line">
        <p className="text-[12px] text-muted-foreground">{c.example}</p>
        <p lang="en" className="font-paper text-[16px] leading-relaxed">
          {word.example}
        </p>
        {shown && (
          <p lang="bn" className="mt-1 font-paper text-[14.5px] leading-relaxed text-foreground/75">
            {word.exampleBn}
          </p>
        )}
      </div>
    </section>
  );
}

/** A week-strip day: a link to that day's page when the day has words, otherwise a plain dot. */
function DayDot({ href, className, children, "aria-label": label }: { href?: string; className: string; children: React.ReactNode; "aria-label": string }) {
  if (!href) return <span className={className} aria-label={label}>{children}</span>;
  return (
    <ForwardLink href={href} className={cn(className, "pressable")} aria-label={label}>
      {children}
    </ForwardLink>
  );
}

/**
 * PLUS-MCQ's continue card, for the newest day: what is still new and one tap into it. It says
 * "New today" only when the newest day is today; otherwise it is the latest day.
 */
export function NewTodayCard({ latest, today }: { latest: NonNullable<TodayData["latest"]>; today: string }) {
  const c = useCopy(todayCopy);
  const { fmt, locale } = usePrefs();
  const all = latest.total + latest.sentences;
  const left = latest.left + latest.sentencesLeft;
  const done = all - left;
  return (
    <ForwardLink href={`/study/new?day=${latest.id}`} className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border hover:ring-foreground/20">
      <LiveEmoji name="open-book" size={56} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-muted-foreground" suppressHydrationWarning>
          {latest.id === today ? c.newToday : c.latestDay}
        </p>
        <p className="mt-0.5 truncate text-[1.05rem] font-semibold">{dayLabel(latest.id, locale)}</p>
        <p className="truncate text-sm text-muted-foreground">{left === 0 ? c.newDone : fill(c.newCounts, { w: fmt.num(latest.left), s: fmt.num(latest.sentencesLeft) })}</p>
        <div className="mt-2.5 flex items-center gap-3">
          <Meter value={all ? done / all : 0} className="h-1.5 flex-1" />
          <span className="num text-[12px] text-muted-foreground">
            {fmt.num(done)}/{fmt.num(all)}
          </span>
        </div>
      </div>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
        <ArrowRight className="size-5" />
      </span>
    </ForwardLink>
  );
}

/** The blue review card: cards due now, the next seven days as bars, and the start button. */
export function ReviewCard({ d }: { d: TodayData }) {
  const c = useCopy(todayCopy);
  const { fmt, locale } = usePrefs();
  const max = Math.max(1, ...d.forecast);
  const weekday = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "short", timeZone: "Asia/Dhaka" });
  return (
    <section className="rounded-3xl bg-lagoon-soft p-5 text-lagoon-ink" aria-label={c.review}>
      <div className="flex items-center gap-4">
        <LiveEmoji name="card-index-dividers" size={52} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{c.review}</p>
          <p className="num text-sm opacity-90">{d.due === 0 ? c.nothingDue : d.due === 1 ? c.reviewSubOne : fill(c.reviewSub, { n: fmt.num(d.due), m: fmt.num(d.dueMinutes) })}</p>
        </div>
      </div>

      <p className="mt-4 text-[12.5px] opacity-80">{c.week}</p>
      <ol className="mt-2 grid h-28 grid-cols-7 items-end gap-2">
        {d.forecast.map((n, i) => {
          const date = new Date(`${addDays(d.today, i)}T06:00:00Z`);
          const label = i === 0 ? c.todayShort : weekday.format(date);
          return (
            <li key={i} className="flex h-full flex-col items-center justify-end gap-1" aria-label={fill(c.forecastDay, { d: label, n: fmt.num(n) })}>
              <span className="num text-[11px] font-semibold" aria-hidden>
                {n > 0 ? fmt.num(n) : ""}
              </span>
              <span className={cn("block w-full rounded-md transition-[height] duration-700 ease-out", i === 0 ? "bg-lagoon" : "bg-lagoon/35")} style={{ height: `${n > 0 ? Math.max(8, (n / max) * 64) : 3}px` }} aria-hidden />
              <span className={cn("text-[11px]", i === 0 ? "font-semibold" : "opacity-80")} aria-hidden>
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      {d.due > 0 ? (
        <Button asChild size="xl" className="mt-4 w-full rounded-xl bg-lagoon text-white hover:bg-lagoon/90">
          <ForwardLink href="/study/review">{c.reviewCta}</ForwardLink>
        </Button>
      ) : (
        <p className="mt-4 text-[13.5px] opacity-90">{c.nothingDueHelp}</p>
      )}
    </section>
  );
}

const JUMP: { href: (day?: string) => string; art: string; title: keyof typeof todayCopy; sub: keyof typeof todayCopy }[] = [
  { href: () => "/drill/mix?from=learned", art: "high-voltage", title: "quiz", sub: "quizSub" },
  { href: (day) => `/drill/blank?from=day${day ? `&day=${day}` : ""}`, art: "puzzle-piece", title: "blank", sub: "blankSub" },
  { href: (day) => `/drill/speak?from=day${day ? `&day=${day}` : ""}`, art: "speaking-head", title: "speakIt", sub: "speakItSub" },
  { href: () => "/talk", art: "robot", title: "tutor", sub: TALK_OPEN ? "tutorSub" : "tutorSoon" },
];

/** Two-column tiles into the drills, one 3D picture each. */
export function JumpIn({ day }: { day?: string }) {
  const c = useCopy(todayCopy);
  return (
    <ul className="grid grid-cols-2 gap-2.5">
      {JUMP.map((q) => (
        <li key={q.title}>
          <ForwardLink href={q.href(day)} className="group pressable flex h-full items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border hover:ring-foreground/20">
            <LiveEmoji name={q.art} size={36} />
            <span className="min-w-0">
              <span className="block truncate text-[14.5px] font-semibold">{c[q.title]}</span>
              <span className="block truncate text-[12.5px] text-muted-foreground">{c[q.sub]}</span>
            </span>
          </ForwardLink>
        </li>
      ))}
    </ul>
  );
}

/** The coach note in the paper serif: new words in the morning, review and hard words in the evening. */
export function CoachCard({ d }: { d: TodayData }) {
  const c = useCopy(todayCopy);
  const { fmt, locale } = usePrefs();
  const note = buildCoach(d);
  const vars = {
    n: fmt.num(note.vars.n ?? 0),
    h: fmt.num(note.vars.h ?? 0),
    day: d.latest ? dayLabel(d.latest.id, locale) : "",
    t: hourLabel(note.vars.t === "morning" ? d.sessions.morning : d.sessions.evening, locale),
  };
  return (
    <section className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line" aria-label={c.coach}>
      <div className="mb-3 flex items-center gap-2.5">
        <LogoMark className="size-8" title="Fluvoc" />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{c.coach}</p>
          <p className="text-[12px] text-muted-foreground">{c.coachFrom}</p>
        </div>
      </div>
      <p className="font-paper text-[1.1rem] leading-snug font-semibold">{fill(c[note.title], vars)}</p>
      <p className="mt-2 font-paper text-[15px] leading-relaxed text-foreground/80">{fill(c[note.body], vars)}</p>
      {note.next && <p className="mt-2 font-paper text-[14px] text-muted-foreground">{fill(c[note.next], vars)}</p>}
      {note.actions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {note.actions.map((a, i) => (
            <Button key={a.href} asChild size="lg" variant={i === 0 ? "default" : "outline"} className="h-10 rounded-xl px-4">
              <ForwardLink href={a.href}>{c[a.label]}</ForwardLink>
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
