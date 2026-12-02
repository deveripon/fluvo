"use client";

import { ChevronRight } from "lucide-react";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { EmptyState } from "@/components/shared/empty-state";
import { usePrefs } from "@/components/providers/prefs-provider";
import { TargetCard } from "@/features/vocab/profile/target-card";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { sessionLabel } from "@/lib/profile";
import { latestDay } from "@/lib/vocab";
import { useVocab } from "@/stores/vocab-store";
import { todayCopy } from "./copy";
import { TodayLessons } from "./lesson-cards";
import { ResumeCard } from "./resume-card";
import { CoachCard, JumpIn, NewTodayCard, ReviewCard, StreakCard, WordOfDayCard } from "./today-cards";
import { useToday } from "./use-today";

/**
 * Today, cloned from PLUS-MCQ: the greeting by name, streak, target, the day's word, new words,
 * review, today's grammar lessons, drills and the coach. Nothing personal is fixed in the code;
 * the name, times and target come from the learner's profile.
 */
export function TodayView() {
  const c = useCopy(todayCopy);
  const { fmt, locale } = usePrefs();
  const d = useToday();
  const name = useVocab((s) => s.profile?.name);
  const greeting = d.hour < 5 ? c.night : d.hour < 12 ? c.morning : d.hour < 17 ? c.afternoon : d.hour < 23 ? c.evening : c.night;
  const day = latestDay();

  return (
    <div className="pb-6">
      <header className="pt-3 pb-5 sm:pt-6">
        <h1 className="display-tight text-[1.75rem] leading-tight font-semibold sm:text-[2rem]" suppressHydrationWarning>
          {name ? `${greeting}, ${name}` : greeting}
        </h1>
        <p className="num mt-1 text-[15px] text-muted-foreground" suppressHydrationWarning>
          {fill(c.subtitle, { w: fmt.num(day?.words.length ?? 0), s: fmt.num(day?.sentences.length ?? 0), m: sessionLabel(d.sessions.morning, locale), e: sessionLabel(d.sessions.evening, locale) })}
        </p>
      </header>

      <div className="space-y-3">
        <ResumeCard today={d.today} />
        <div className="rise-in" style={{ "--i": 0 } as React.CSSProperties}>
          <StreakCard d={d} />
        </div>
        <TargetCard className="rise-in rounded-3xl bg-card p-5 ring-1 ring-border" />
        <div className="rise-in" style={{ "--i": 1 } as React.CSSProperties}>
          {d.wordOfDay ? <WordOfDayCard key={d.wordOfDay.id} word={d.wordOfDay} /> : <EmptyState art="seedling" title={c.noDays} />}
        </div>
        {d.latest && (
          <div className="rise-in" style={{ "--i": 2 } as React.CSSProperties}>
            <NewTodayCard latest={d.latest} today={d.today} />
          </div>
        )}
        <ForwardLink href="/learn#days" className="pressable flex min-h-12 items-center gap-3 rounded-2xl px-4 text-[14.5px] font-medium text-muted-foreground ring-1 ring-border hover:bg-muted/50">
          <Emoji3D name="calendar" size={28} />
          <span className="min-w-0 flex-1 truncate">{c.earlierDays}</span>
          <ChevronRight className="size-4 shrink-0 opacity-60" aria-hidden />
        </ForwardLink>
        <div className="rise-in" style={{ "--i": 3 } as React.CSSProperties}>
          <ReviewCard d={d} />
        </div>
      </div>

      <TodayLessons today={d.today} />

      <Section title={c.jump}>
        <JumpIn day={d.latest?.id} />
      </Section>

      <CoachCard d={d} />
    </div>
  );
}
