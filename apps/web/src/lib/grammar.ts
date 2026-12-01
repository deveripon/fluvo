import grammar from "@/data/vocab/grammar.json";

/**
 * Reference content that does not change day to day: the 12 tenses, the irregular verbs and
 * idioms. Pictures are 3D emoji names from public/3d (see CLAUDE.md).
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

export const TENSES: Tense[] = grammar.tenses as Tense[];
export const IRREGULAR_VERBS: IrregularVerb[] = grammar.irregularVerbs as IrregularVerb[];
export const IDIOMS: Idiom[] = grammar.idioms as Idiom[];

export const tenseById = (id: string) => TENSES.find((t) => t.id === id);

/** Tense groups as taught: present, past, future. */
export const TENSE_GROUPS = [
  { id: "present", en: "Present", bn: "বর্তমান", ids: TENSES.slice(0, 4).map((t) => t.id) },
  { id: "past", en: "Past", bn: "অতীত", ids: TENSES.slice(4, 8).map((t) => t.id) },
  { id: "future", en: "Future", bn: "ভবিষ্যৎ", ids: TENSES.slice(8, 12).map((t) => t.id) },
] as const;
