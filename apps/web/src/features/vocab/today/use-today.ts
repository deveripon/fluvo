"use client";

import { useMemo } from "react";
import { useNow } from "@/hooks/use-clock";
import { addDays, dayKey, dhakaHourNow } from "@/lib/day";
import { DAYS, latestDay, wordsOfDay, type WordRef } from "@/lib/vocab";
import { DEFAULT_SESSIONS } from "@/lib/profile";
import { dueForecast, dueIds, hardIds, isActiveDay, newIdsOfDay, newSentenceIdsOfDay, streakOf, useVocab } from "@/stores/vocab-store";

/** Seconds a review card takes on average, for the "about N min" estimate. */
const SECONDS_PER_CARD = 10;

export interface TodayData {
  now: number;
  today: string;
  hour: number;
  streak: { current: number; best: number };
  /** The last seven Dhaka days, oldest first; the last one is today. */
  week: { date: string; done: boolean }[];
  graded: number;
  goal: number;
  morningDone: boolean;
  eveningDone: boolean;
  /** The newest day: its words and sentences, and how many of each are still new. */
  latest?: { id: string; total: number; left: number; sentences: number; sentencesLeft: number };
  /** The first word of the newest day not learned yet (the first word once all are learned). */
  wordOfDay?: WordRef;
  due: number;
  dueMinutes: number;
  forecast: number[];
  hard: number;
  dayCount: number;
  /** The learner's session start hours (the defaults until the profile has loaded). */
  sessions: { morning: number; evening: number };
  /** The coach switches to the evening note from this hour: two hours before the evening session. */
  eveningFrom: number;
}

/**
 * Everything the Today screen shows, derived from the vocab store and the clock. Before the store
 * loads from the phone it holds empty cards and logs, so the first paint is a clean zero state.
 */
export function useToday(): TodayData {
  const now = useNow();
  const cards = useVocab((s) => s.cards);
  const log = useVocab((s) => s.log);
  const goal = useVocab((s) => s.settings.dailyGoal);
  const morning = useVocab((s) => s.profile?.morning ?? DEFAULT_SESSIONS.morning);
  const evening = useVocab((s) => s.profile?.evening ?? DEFAULT_SESSIONS.evening);

  return useMemo(() => {
    const state = { cards, log };
    const today = dayKey(now);
    const L = log[today];
    const latest = latestDay();
    const due = dueIds(state, today).length;
    const newWords = latest ? newIdsOfDay(state, latest.id) : [];
    const dayWords = latest ? wordsOfDay(latest.id) : [];
    return {
      now,
      today,
      hour: dhakaHourNow(now),
      streak: streakOf(state, today),
      week: Array.from({ length: 7 }, (_, i) => {
        const date = addDays(today, i - 6);
        return { date, done: isActiveDay(log[date]) };
      }),
      graded: L?.c ?? 0,
      goal: Math.max(1, goal),
      morningDone: Boolean(L?.m),
      eveningDone: Boolean(L?.e),
      latest: latest
        ? { id: latest.id, total: latest.words.length, left: newWords.length, sentences: latest.sentences.length, sentencesLeft: newSentenceIdsOfDay(state, latest.id).length }
        : undefined,
      wordOfDay: dayWords.find((w) => w.id === newWords[0]) ?? dayWords[0],
      due,
      dueMinutes: Math.max(1, Math.ceil((due * SECONDS_PER_CARD) / 60)),
      forecast: dueForecast(state, 7, today),
      hard: hardIds(state).length,
      dayCount: DAYS.length,
      sessions: { morning, evening },
      eveningFrom: Math.max(12, evening - 2),
    };
  }, [now, cards, log, goal, morning, evening]);
}
