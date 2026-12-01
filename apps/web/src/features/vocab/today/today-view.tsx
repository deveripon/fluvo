"use client";

import { Section } from "@/components/shared/section";
import { EmptyState } from "@/components/shared/empty-state";
import { useCopy } from "@/i18n/use-copy";
import { todayCopy } from "./copy";
import { CoachCard, JumpIn, NewTodayCard, ReviewCard, StreakCard, WordOfDayCard } from "./today-cards";
import { useToday } from "./use-today";

/** Today, cloned from PLUS-MCQ: greeting, streak, the day's word, new words, review, drills and the coach. */
export function TodayView() {
  const c = useCopy(todayCopy);
  const d = useToday();
  const greeting = d.hour < 5 ? c.night : d.hour < 12 ? c.morning : d.hour < 17 ? c.afternoon : d.hour < 23 ? c.evening : c.night;

  return (
    <div className="pb-6">
      <header className="pt-3 pb-5 sm:pt-6">
        <h1 className="display-tight text-[1.75rem] leading-tight font-semibold sm:text-[2rem]" suppressHydrationWarning>
          {greeting}, {c.name}
        </h1>
        <p className="mt-1 text-[15px] text-muted-foreground">{c.subtitle}</p>
      </header>

      <div className="space-y-3">
        <StreakCard d={d} />
        {d.wordOfDay ? <WordOfDayCard key={d.wordOfDay.id} word={d.wordOfDay} /> : <EmptyState art="seedling" title={c.noDays} />}
        {d.latest && <NewTodayCard latest={d.latest} />}
        <ReviewCard d={d} />
      </div>

      <Section title={c.jump}>
        <JumpIn day={d.latest?.id} />
      </Section>

      <CoachCard d={d} />
    </div>
  );
}
