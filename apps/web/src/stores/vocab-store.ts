"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { review, isDue, type Card, type Rating } from "@/lib/fsrs";
import { dayKey, dhakaHourNow, endOfDay, streakFrom, longestFrom } from "@/lib/day";
import { SENTENCES, WORDS, wordsOfDay } from "@/lib/vocab";
import type { VocabProfile } from "@/lib/profile";
import { setPreferredVoice } from "@/lib/voice";
import { persistStorage } from "./storage";

/**
 * Everything the phone remembers about learning: one FSRS card per word or sentence seen (ids never
 * clash: sentences end in "-sNN"), a log of
 * cards reviewed per Dhaka day (for streaks and the morning and evening sessions), settings, and
 * the learner's profile (null until the first-run setup is done). A word with no card is new.
 */

export interface DayLog {
  /** Cards graded that day. */
  c: number;
  /** New words learned that day. */
  n: number;
  /** Practised in the morning slot (before noon) or the evening slot (from 4 PM). */
  m?: boolean;
  e?: boolean;
  /** Grammar game answers given that day (Ripon, 2 Dec 2026: every kind of practice counts). */
  g?: number;
}

/** The four lessons each day hands out on Today: a tense, an idiom, a mistake and a verb. */
export const LESSON_KINDS = ["tense", "idiom", "mistake", "verb"] as const;
export type LessonKind = (typeof LESSON_KINDS)[number];

/** A day counts as practised when a card was graded or a grammar question answered. */
export const isActiveDay = (L: DayLog | undefined) => Boolean(L && (L.c > 0 || (L.g ?? 0) > 0));

export interface VocabSettings {
  /** Show the Bangla meaning on the front and ask for the English word. */
  bnFirst: boolean;
  /** Read the word aloud when a card turns over. */
  autoSpeak: boolean;
  /** Speech rate, 0.7 to 1.1. */
  rate: number;
  /** Cards per day the Today ring counts towards. */
  dailyGoal: number;
  /** voiceURI of the chosen English voice; empty means the best one the phone has. */
  voice: string;
}

/** Personal bests and grammar game totals, shown on Me and inside the endless sessions. */
export interface VocabRecords {
  /** Most cards graded in one study session. */
  bestSession: number;
  /** Longest run of right answers in a drill or grammar game. */
  bestCombo: number;
  /** Grammar game answers given, and how many were right. */
  grammarAnswered: number;
  grammarCorrect: number;
}

export const NO_RECORDS: VocabRecords = { bestSession: 0, bestCombo: 0, grammarAnswered: 0, grammarCorrect: 0 };

interface VocabState {
  cards: Record<string, Card>;
  log: Record<string, DayLog>;
  settings: VocabSettings;
  profile: VocabProfile | null;
  records: VocabRecords;
  /** Lessons done, by the Dhaka date they were handed out on (not the day they were done). */
  lessons: Record<string, LessonKind[]>;
  grade: (wordId: string, rating: Rating) => void;
  /**
   * Changes a grade given earlier in the same session: the card is rescheduled from the state it
   * had before that grade, and the day's counts stay as they are (it is still one card).
   */
  regrade: (wordId: string, before: Card | undefined, rating: Rating) => void;
  setSetting: <K extends keyof VocabSettings>(key: K, value: VocabSettings[K]) => void;
  setProfile: (profile: VocabProfile) => void;
  updateProfile: (patch: Partial<VocabProfile>) => void;
  /** Keeps the higher of the stored best and `cards` for the session record. */
  recordSession: (cards: number) => void;
  recordCombo: (combo: number) => void;
  recordGrammar: (correct: boolean) => void;
  /** Marks one of a day's lessons done: opened, revealed or listened to. */
  markLesson: (date: string, kind: LessonKind) => void;
  reset: () => void;
}

const DEFAULTS: VocabSettings = { bnFirst: false, autoSpeak: false, rate: 0.9, dailyGoal: 50, voice: "" };

export const useVocab = create<VocabState>()(
  persist(
    (set) => ({
      cards: {},
      log: {},
      settings: DEFAULTS,
      profile: null,
      records: NO_RECORDS,
      lessons: {},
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
      regrade: (wordId, before, rating) => set((s) => ({ cards: { ...s.cards, [wordId]: review(before, rating, Date.now()) } })),
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
      setProfile: (profile) => set({ profile }),
      updateProfile: (patch) => set((s) => (s.profile ? { profile: { ...s.profile, ...patch } } : {})),
      recordSession: (cards) => set((s) => (cards > s.records.bestSession ? { records: { ...s.records, bestSession: cards } } : {})),
      recordCombo: (combo) => set((s) => (combo > s.records.bestCombo ? { records: { ...s.records, bestCombo: combo } } : {})),
      recordGrammar: (correct) =>
        set((s) => {
          const today = dayKey();
          const L = { ...(s.log[today] ?? { c: 0, n: 0 }) };
          L.g = (L.g ?? 0) + 1;
          return {
            records: { ...s.records, grammarAnswered: s.records.grammarAnswered + 1, grammarCorrect: s.records.grammarCorrect + (correct ? 1 : 0) },
            log: { ...s.log, [today]: L },
          };
        }),
      markLesson: (date, kind) => set((s) => (s.lessons[date]?.includes(kind) ? {} : { lessons: { ...s.lessons, [date]: [...(s.lessons[date] ?? []), kind] } })),
      // Reset clears learning progress and records; the profile and settings stay.
      reset: () => set({ cards: {}, log: {}, records: NO_RECORDS, lessons: {} }),
    }),
    {
      name: "fluvo-v1",
      storage: persistStorage,
      skipHydration: true,
      version: 3,
      // Version 1 had no profile or records: the person gets the first-run setup once, and
      // progress is untouched. Version 2 had no lessons map.
      migrate: (persisted, version) => {
        let state = (persisted ?? {}) as Partial<VocabState>;
        if (version < 2) state = { ...state, profile: null, records: NO_RECORDS, settings: { ...DEFAULTS, ...state.settings } };
        if (version < 3) state = { ...state, lessons: {} };
        return state;
      },
    },
  ),
);

// Every "listen" button reads with the voice chosen in settings, without each caller passing it.
useVocab.subscribe((s) => setPreferredVoice(s.settings.voice ?? ""));

/** Whether the store has loaded from the phone yet (false during the first paint). */
export const vocabHydrated = () => useVocab.persist.hasHydrated();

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
  const active = new Set(Object.keys(s.log).filter((k) => isActiveDay(s.log[k])));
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
