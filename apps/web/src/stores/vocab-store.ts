"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { review, isDue, type Card, type Rating } from "@/lib/fsrs";
import { dayKey, dhakaHourNow, endOfDay, streakFrom, longestFrom } from "@/lib/day";
import { SENTENCES, WORDS, wordsOfDay } from "@/lib/vocab";
import { persistStorage } from "./storage";

/**
 * Everything the phone remembers about learning: one FSRS card per word or sentence seen (ids never
 * clash: sentences end in "-sNN"), a log of
 * cards reviewed per Dhaka day (for streaks and the morning and evening sessions), and settings.
 * A word with no card is new.
 */

export interface DayLog {
  /** Cards graded that day. */
  c: number;
  /** New words learned that day. */
  n: number;
  /** Practised in the morning slot (before noon) or the evening slot (from 4 PM). */
  m?: boolean;
  e?: boolean;
}

export interface VocabSettings {
  /** Show the Bangla meaning on the front and ask for the English word. */
  bnFirst: boolean;
  /** Read the word aloud when a card turns over. */
  autoSpeak: boolean;
  /** Speech rate, 0.7 to 1.1. */
  rate: number;
  /** Cards per day the Today ring counts towards. */
  dailyGoal: number;
}

interface VocabState {
  cards: Record<string, Card>;
  log: Record<string, DayLog>;
  settings: VocabSettings;
  grade: (wordId: string, rating: Rating) => void;
  setSetting: <K extends keyof VocabSettings>(key: K, value: VocabSettings[K]) => void;
  reset: () => void;
}

const DEFAULTS: VocabSettings = { bnFirst: false, autoSpeak: false, rate: 0.9, dailyGoal: 50 };

export const useVocab = create<VocabState>()(
  persist(
    (set) => ({
      cards: {},
      log: {},
      settings: DEFAULTS,
      grade: (wordId, rating) =>
        set((s) => {
          const prev = s.cards[wordId];
          const now = Date.now();
          const today = dayKey(now);
          const hour = dhakaHourNow(now);
          const L = { ...(s.log[today] ?? { c: 0, n: 0 }) };
          L.c += 1;
          if (!prev) L.n += 1;
          if (hour < 12) L.m = true;
          if (hour >= 16) L.e = true;
          return { cards: { ...s.cards, [wordId]: review(prev, rating, now) }, log: { ...s.log, [today]: L } };
        }),
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
      reset: () => set({ cards: {}, log: {} }),
    }),
    { name: "fluvo-v1", storage: persistStorage, skipHydration: true, version: 1 },
  ),
);

/* ---------- Selectors: pure functions of state, so screens stay simple ---------- */

type S = Pick<VocabState, "cards" | "log">;

export const isNewWord = (s: S, id: string) => !s.cards[id];
export const isDueWord = (s: S, id: string, today = dayKey()) => Boolean(s.cards[id] && isDue(s.cards[id], endOfDay(today)));
/** Missed at least once and still young: the "hard words" list. */
export const isHardWord = (s: S, id: string) => Boolean(s.cards[id] && s.cards[id].lapses > 0 && s.cards[id].s < 7);
/** Remembered for three weeks or more. */
export const isMastered = (s: S, id: string) => Boolean(s.cards[id] && s.cards[id].s >= 21);

/** Every word id, then every sentence id. */
const ALL_IDS = [...WORDS.map((w) => w.id), ...SENTENCES.map((x) => x.id)];

export const dueIds = (s: S, today = dayKey()) => ALL_IDS.filter((id) => isDueWord(s, id, today));
export const dueWordIds = (s: S, today = dayKey()) => WORDS.filter((w) => isDueWord(s, w.id, today)).map((w) => w.id);
export const newIdsOfDay = (s: S, dayId: string) => wordsOfDay(dayId).filter((w) => !s.cards[w.id]).map((w) => w.id);
export const newSentenceIdsOfDay = (s: S, dayId: string) => SENTENCES.filter((x) => x.dayId === dayId && !s.cards[x.id]).map((x) => x.id);
export const hardIds = (s: S) => ALL_IDS.filter((id) => isHardWord(s, id));
/** Words (not sentences) seen at least once. */
export const learnedIds = (s: S) => WORDS.filter((w) => s.cards[w.id]).map((w) => w.id);

/** Reviews falling due on each of the next n days; today's count includes anything overdue. */
export function dueForecast(s: S, n = 7, today = dayKey()): number[] {
  const out = Array.from({ length: n }, () => 0);
  const start = endOfDay(today);
  for (const id in s.cards) {
    const due = Date.parse(s.cards[id].due);
    const i = due <= start ? 0 : Math.ceil((due - start) / 86_400_000);
    if (i >= 0 && i < n) out[i] += 1;
  }
  return out;
}

export function streakOf(s: S, today = dayKey()) {
  const active = new Set(Object.keys(s.log).filter((k) => s.log[k].c > 0));
  return { current: streakFrom(active, new Set(), today), best: longestFrom(active, new Set()) };
}

/** Memory level 0–5 for the little bars beside a word (0 = new). */
export function levelOf(card: Card | undefined): number {
  if (!card) return 0;
  const s = card.s;
  return s < 1 ? 1 : s < 3 ? 2 : s < 7 ? 3 : s < 21 ? 4 : 5;
}

/** The interval a rating would give, for the labels under the grade buttons ("1d", "4d"). */
export function previewInterval(card: Card | undefined, rating: Rating, now = Date.now()): string {
  const next = review(card, rating, now);
  const days = Math.round((Date.parse(next.due) - now) / 86_400_000);
  return days < 1 ? "<1d" : days < 30 ? `${days}d` : `${Math.round(days / 30)}mo`;
}
