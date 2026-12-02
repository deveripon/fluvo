"use client";

/*
 * What and why: a month calendar of the learning days, so a date can be picked and practised
 * (Ripon, 2 Dec 2026: "a calendar system to pick a date to practice of that day"). It lives behind
 * a calendar icon and opens in a sheet, never as a full-width block on the page (Ripon, same day).
 * Each date with words shows how much of it is learned and whether anything was practised on it;
 * picking one shows that day's numbers and its practice buttons.
 */

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { ForwardLink } from "@/components/shared/nav-link";
import { Meter } from "@/components/shared/progress-ring";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { useDhakaDay } from "@/hooks/use-clock";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { DAYS, dayById, dayLabel, sentencesOfDay } from "@/lib/vocab";
import { cn } from "@/lib/utils";
import { Pill } from "@/components/shared/pill";
import { isActiveDay, newIdsOfDay, newSentenceIdsOfDay, useVocab } from "@/stores/vocab-store";
import { learnCopy } from "./copy";
import { dayProgress, dayStats } from "./stats";
import { DayTrophyBadge } from "./day-trophy";

/** "YYYY-MM" of a "YYYY-MM-DD" date. */
const monthOf = (date: string) => date.slice(0, 7);

/** The month `n` months after `month` ("YYYY-MM"). */
function shiftMonth(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** The month's dates as a grid of weeks starting on Sunday; null fills the days outside it. */
function monthGrid(month: string): (string | null)[] {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: first }, () => null);
  for (let d = 1; d <= count; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

const FIRST_MONTH = DAYS.length ? monthOf(DAYS[0].id) : "";
const LAST_DAY = DAYS.length ? DAYS[DAYS.length - 1].id : "";

/** The month grid and the picked day's panel; shown inside the calendar sheet. */
export function DayCalendar({ className }: { className?: string }) {
  const c = useCopy(learnCopy);
  const fmt = useFormat();
  const { locale } = usePrefs();
  const today = useDhakaDay();
  const cards = useVocab((s) => s.cards);
  const log = useVocab((s) => s.log);
  const lessons = useVocab((s) => s.lessons);
  // The newest day is known from the data alone, so the first paint matches the server's.
  const [picked, setPicked] = useState(LAST_DAY);
  const [month, setMonth] = useState(monthOf(LAST_DAY));
  if (!DAYS.length) return null;

  const lastMonth = monthOf(today && today > LAST_DAY ? today : LAST_DAY);
  const weekdays = c.weekdaysShort.split(",");
  const day = dayById(picked) ? picked : LAST_DAY;
  const st = dayStats(day, cards);
  const state = { cards, log: {} };
  const fresh = newIdsOfDay(state, day).length + newSentenceIdsOfDay(state, day).length;
  const daySentences = sentencesOfDay(day);
  const sentencesLearned = daySentences.filter((x) => cards[x.id]).length;
  const dayDone = dayProgress(day, cards).complete;
  const q = `day=${encodeURIComponent(day)}`;
  const past = Boolean(today && day < today);

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="icon" aria-label={c.prevMonth} disabled={month <= FIRST_MONTH} onClick={() => setMonth((m) => shiftMonth(m, -1))}>
          <ChevronLeft className="size-5" aria-hidden />
        </Button>
        <p className="text-[15px] font-semibold" aria-live="polite" suppressHydrationWarning>
          {fmt.date(`${month}-15T06:00:00Z`, { month: "long", year: "numeric" })}
        </p>
        <Button variant="ghost" size="icon" aria-label={c.nextMonth} disabled={month >= lastMonth} onClick={() => setMonth((m) => shiftMonth(m, 1))}>
          <ChevronRight className="size-5" aria-hidden />
        </Button>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted-foreground" aria-hidden>
        {weekdays.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <ol className="mt-1 grid grid-cols-7 gap-1" aria-label={c.calendar}>
        {monthGrid(month).map((date, i) => {
          if (!date) return <li key={`x${i}`} aria-hidden />;
          const has = Boolean(dayById(date));
          const active = isActiveDay(log[date]);
          const isToday = date === today;
          const isPicked = has && date === day;
          const s = has ? dayStats(date, cards) : null;
          const complete = has && dayProgress(date, cards).complete;
          const share = s && s.total ? s.learned / s.total : 0;
          const n = fmt.num(Number(date.slice(-2)));
          return (
            <li key={date}>
              <button
                type="button"
                disabled={!has}
                aria-pressed={isPicked}
                aria-label={has ? `${fill(c.calendarDay, { d: dayLabel(date, locale), p: fmt.pct(share) })}${complete ? `, ${c.dayCompleteShort}` : ""}` : undefined}
                onClick={() => setPicked(date)}
                className={cn(
                  "pressable flex h-12 w-full flex-col items-center justify-center gap-1 rounded-xl text-[14px] font-medium transition-colors",
                  !has && "text-muted-foreground/40",
                  has && !isPicked && (active ? "bg-marigold-soft text-marigold-ink" : "hover:bg-muted"),
                  isPicked && "bg-primary text-primary-foreground",
                  isToday && !isPicked && "ring-2 ring-marigold",
                )}
              >
                <span className="num leading-none">{n}</span>
                {complete ? (
                  <DayTrophyBadge size={14} className="-my-0.5" />
                ) : (
                  has && <span className={cn("h-1 w-5 overflow-hidden rounded-full", isPicked ? "bg-primary-foreground/30" : "bg-muted-foreground/20")}>
                    <span className={cn("block h-full rounded-full", isPicked ? "bg-primary-foreground" : "bg-primary")} style={{ width: `${Math.round(share * 100)}%` }} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[4px] bg-marigold-soft ring-1 ring-marigold/40" aria-hidden />
          {c.legendPractised}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-4 rounded-full bg-primary" aria-hidden />
          {c.legendLearned}
        </span>
        <span className="flex items-center gap-1.5">
          <DayTrophyBadge size={14} />
          {c.dayCompleteShort}
        </span>
      </p>

      <div className="mt-4 border-t pt-4">
        <p className="num flex items-center gap-2 text-[15.5px] font-semibold">
          {dayLabel(day, locale)}
          {dayDone && <Pill tone="marigold">{c.dayCompleteShort}</Pill>}
        </p>
        <p className="num mt-0.5 text-[13px] text-muted-foreground">
          {past ? fill(c.dayCountsPast, { l: fmt.num(st.learned), s: fmt.num(st.fresh) }) : fill(c.dayCounts, { n: fmt.num(st.fresh), l: fmt.num(st.learned) })} · {fill(c.daySentencesLearned, { l: fmt.num(sentencesLearned), n: fmt.num(daySentences.length) })} · {fill(c.dayLessons, { n: fmt.num(lessons[day]?.length ?? 0) })}
        </p>
        <Meter value={st.total ? st.learned / st.total : 0} className="mt-2.5 h-1.5" label={fill(c.dayProgress, { p: fmt.pct(st.total ? st.learned / st.total : 0) })} />
        <div className="mt-3 grid grid-cols-2 gap-2">
          {fresh > 0 && (
            <Button asChild size="xl" className="col-span-2">
              <ForwardLink href={`/study/new?${q}`}>
                <span className="num">{fill(c.learnNew, { n: fmt.num(fresh) })}</span>
              </ForwardLink>
            </Button>
          )}
          <Button asChild size="xl" variant="outline">
            <ForwardLink href={`/study/day?${q}`}>{c.practiseAll}</ForwardLink>
          </Button>
          <Button asChild size="xl" variant="soft">
            <ForwardLink href={`/drill/mix?from=day&${q}`}>{c.quizDay}</ForwardLink>
          </Button>
          <Button asChild size="xl" variant="ghost" className="col-span-2">
            <ForwardLink href={`/learn/${day}`}>{c.openDay}</ForwardLink>
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * The calendar icon. A tap opens the calendar in a sheet (a bottom drawer on phones); following
 * any of its links closes the sheet first, so it never stays open over the next page.
 */
export function CalendarButton({ className }: { className?: string }) {
  const c = useCopy(learnCopy);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="icon-xl" className={cn("shrink-0 rounded-full", className)} aria-label={c.calendar} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <CalendarDays className="size-5" aria-hidden />
      </Button>
      <ResponsiveSheet open={open} onOpenChange={setOpen} title={c.calendar} description={c.calendarSub}>
        <div onClickCapture={(e) => (e.target as Element | null)?.closest?.("a") && setOpen(false)}>
          <DayCalendar />
        </div>
      </ResponsiveSheet>
    </>
  );
}
