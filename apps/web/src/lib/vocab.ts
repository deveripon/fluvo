import type { Bilingual } from "@plusmcq/contracts";
import days from "@/data/vocab/days.json";
import { pickVoice } from "@/lib/voice";

/**
 * The vocabulary bank. `src/data/vocab/days.json` gains one day of 50 words every morning;
 * earlier days are never edited or removed, so word ids stay stable and progress keeps working.
 */

export type WordGroup = "work" | "speaking" | "verbs" | "everyday";

export interface Word {
  /** Stable id: the day's date plus a two-digit index, for example "2026-12-01-07". */
  id: string;
  group: WordGroup;
  en: string;
  bn: string;
  example: string;
  /** Bangla translation of the example sentence. */
  exampleBn: string;
  /** Name of the 3D picture in public/3d (see CLAUDE.md: every image is 3D). */
  emoji: string;
  /** Irregular verbs only: "begin – began – begun". */
  forms?: string;
}

/** A full sentence to learn: useful at work, with its Bangla meaning and the grammar pattern. */
export interface Sentence {
  /** Stable id: the day's date plus "s" and a two-digit index, for example "2026-12-01-s03". */
  id: string;
  en: string;
  bn: string;
  /** The pattern it teaches, for example "Present perfect: have + past participle". */
  note: string;
  emoji: string;
}

export interface VocabDay {
  /** Dhaka date the day was published, YYYY-MM-DD. */
  id: string;
  words: Word[];
  sentences: Sentence[];
}

export interface SentenceRef extends Sentence {
  dayId: string;
  dayNo: number;
}

export interface WordRef extends Word {
  dayId: string;
  /** 1-based day number in the order days were published. */
  dayNo: number;
}

export const DAYS: VocabDay[] = days as VocabDay[];

export const WORDS: WordRef[] = DAYS.flatMap((d, i) => d.words.map((w) => ({ ...w, dayId: d.id, dayNo: i + 1 })));

export const SENTENCES: SentenceRef[] = DAYS.flatMap((d, i) => d.sentences.map((x) => ({ ...x, dayId: d.id, dayNo: i + 1 })));

const BY_ID = new Map(WORDS.map((w) => [w.id, w]));
const SENTENCE_BY_ID = new Map(SENTENCES.map((x) => [x.id, x]));
export const sentenceById = (id: string) => SENTENCE_BY_ID.get(id);
/** A study item is a word or a sentence; the id tells which. */
export const isSentenceId = (id: string) => /-s\d{2}$/.test(id);
export const sentencesOfDay = (id: string) => SENTENCES.filter((x) => x.dayId === id);

export const wordById = (id: string) => BY_ID.get(id);
export const dayById = (id: string) => DAYS.find((d) => d.id === id);
export const dayNo = (id: string) => DAYS.findIndex((d) => d.id === id) + 1;
export const latestDay = () => DAYS[DAYS.length - 1];
export const wordsOfDay = (id: string) => WORDS.filter((w) => w.dayId === id);

/** The order a day shows its words in: daily life first (Ripon, 10 Dec 2026). */
export const GROUPS: WordGroup[] = ["everyday", "speaking", "verbs", "work"];

export const GROUP_LABEL: Record<WordGroup, Bilingual> = {
  work: { bn: "কাজ ও মিটিং", en: "Work & meetings" },
  speaking: { bn: "কথা বলা", en: "Speaking" },
  verbs: { bn: "অনিয়মিত ক্রিয়া", en: "Irregular verbs" },
  everyday: { bn: "প্রতিদিনের জীবন", en: "Daily life" },
};

/** Fluent 3D emoji (public/3d) shown beside each group. */
export const GROUP_EMOJI: Record<WordGroup, string> = {
  work: "clipboard",
  speaking: "speech-balloon",
  verbs: "memo",
  everyday: "sun",
};

const DAY_DATE = {
  bn: new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
};
const BN_NUM = new Intl.NumberFormat("bn-BD");
const dayLabels = new Map<string, string>();

/**
 * Day label such as "Day 3 · 3 Dec". Each label is worked out once: a study feed shows it on every
 * card, and building date formatters per card cost about 90 ms on a mid-range phone (2 Dec 2026).
 */
export function dayLabel(id: string, locale: "bn" | "en" = "en") {
  const key = `${locale}|${id}`;
  const hit = dayLabels.get(key);
  if (hit) return hit;
  const date = DAY_DATE[locale].format(new Date(`${id}T00:00:00Z`));
  const label = locale === "bn" ? `দিন ${BN_NUM.format(dayNo(id))} · ${date}` : `Day ${dayNo(id)} · ${date}`;
  dayLabels.set(key, label);
  return label;
}

/** What the speech engine reads for a word: irregular verbs read all three forms. */
export const speakableWord = (w: Word) => (w.forms ? w.forms.replace(/\s*–\s*/g, ", ") : w.en);

/**
 * Reads English text aloud with the best English voice on the device, or the one chosen in
 * settings. Silent if the browser has no speech engine.
 */
export function speak(text: string, rate = 0.9, voiceURI?: string) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(voiceURI);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? "en-US";
    u.rate = rate;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    /* no voice available */
  }
}
