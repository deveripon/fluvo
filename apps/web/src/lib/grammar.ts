import grammar from "@/data/vocab/grammar.json";
import phrases from "@/data/vocab/phrases.json";
import mistakes from "@/data/vocab/mistakes.json";

/**
 * Reference content that does not change day to day: the 12 tenses, the irregular verbs, idioms,
 * work phrases by situation and the common mistakes Bangla speakers make. Pictures are 3D emoji
 * names from public/3d (see CLAUDE.md).
 */

export interface TenseExample {
  en: string;
  bn: string;
}

export interface Tense {
  id: string;
  name: string;
  /** Bangla name of the tense. */
  bn: string;
  emoji: string;
  use: string;
  useBn: string;
  positive: string;
  negative: string;
  question: string;
  /** Signal words and phrases that usually go with it. */
  signals: string[];
  examples: TenseExample[];
  /** The common mistake to avoid. */
  tip: string;
}

export interface IrregularVerb {
  base: string;
  past: string;
  participle: string;
  bn: string;
}

export interface Idiom {
  id: string;
  en: string;
  bn: string;
  example: string;
  emoji: string;
}

export interface Phrase {
  en: string;
  bn: string;
}

/** A work situation with the phrases people use in it. */
export interface PhraseSet {
  id: string;
  name: string;
  bn: string;
  emoji: string;
  use: string;
  useBn: string;
  phrases: Phrase[];
}

/** A mistake Bangla speakers often make, the natural way to say it, and why. */
export interface Mistake {
  id: string;
  wrong: string;
  right: string;
  why: string;
  whyBn: string;
}

export const TENSES: Tense[] = grammar.tenses as Tense[];
export const IRREGULAR_VERBS: IrregularVerb[] = grammar.irregularVerbs as IrregularVerb[];
export const IDIOMS: Idiom[] = grammar.idioms as Idiom[];
export const PHRASE_SETS: PhraseSet[] = phrases as PhraseSet[];
export const MISTAKES: Mistake[] = mistakes as Mistake[];

export const tenseById = (id: string) => TENSES.find((t) => t.id === id);
export const phraseSetById = (id: string) => PHRASE_SETS.find((p) => p.id === id);

/** Tense groups as taught: present, past, future. */
export const TENSE_GROUPS = [
  { id: "present", en: "Present", bn: "বর্তমান", emoji: "sun", ids: TENSES.slice(0, 4).map((t) => t.id) },
  { id: "past", en: "Past", bn: "অতীত", emoji: "scroll", ids: TENSES.slice(4, 8).map((t) => t.id) },
  { id: "future", en: "Future", bn: "ভবিষ্যৎ", emoji: "rocket", ids: TENSES.slice(8, 12).map((t) => t.id) },
] as const;

/** The three forms read as one chant: "begin, began, begun". */
export const verbChant = (v: IrregularVerb) => `${v.base}, ${v.past}, ${v.participle}`;

/** Days since 1970 for a Dhaka date key, so a pick stays the same all day. */
const dayNumber = (today: string) => Math.floor(Date.parse(`${today}T00:00:00Z`) / 86_400_000);

/**
 * One item of a list for a given Dhaka day (YYYY-MM-DD). `salt` lets two lists of the same length
 * land on different items on the same day.
 */
export function ofTheDay<T>(list: readonly T[], today: string, salt = 0): T | undefined {
  if (!list.length) return undefined;
  const n = dayNumber(today);
  return list[(((n + salt) % list.length) + list.length) % list.length];
}

/** Today's lesson set shown on Today: a tense, an idiom, a mistake to fix and a verb to chant. */
export function lessonsOf(today: string) {
  return {
    tense: ofTheDay(TENSES, today),
    idiom: ofTheDay(IDIOMS, today, 7),
    mistake: ofTheDay(MISTAKES, today, 3),
    verb: ofTheDay(IRREGULAR_VERBS, today, 11),
  };
}
