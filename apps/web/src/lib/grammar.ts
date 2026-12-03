import type { Bilingual } from "@plusmcq/contracts";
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

/**
 * The kinds of block a sentence pattern is made of. Each kind keeps one colour everywhere, so a
 * learner sees the same shape in the rule and in the sentence (Ripon, 3 Dec 2026: rules in Bangla,
 * like a grammar book, but easy).
 */
export type BlockKind = "subject" | "helper" | "not" | "verb" | "object" | "extra" | "key";

/** One block: its kind, its name in English and in Bangla, and the words that fill it in the example. */
export type Block = [kind: BlockKind, en: string, bn: string, words: string];

export type SentenceForm = "positive" | "negative" | "question";

/** The example sentence the blocks make, with its full stop or question mark. */
export const sentenceOf = (blocks: readonly Block[], form: SentenceForm) => blocks.map((b) => b[3]).join(" ") + (form === "question" ? "?" : ".");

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
  /** The name Bangladeshi grammar books use, such as Present indefinite. */
  book: string;
  /** Its definition in one Bangla line. */
  def: string;
  /** How to spot it from the Bangla verb ending, with examples. */
  spot: string;
  /** Its scene in Mitu's story: one day of a developer in Dhaka, told with the verb "write". */
  scene: TenseExample;
  /** The positive, negative and question patterns, block by block, filled with the scene. */
  forms: Record<SentenceForm, Block[]>;
  /** Easy everyday examples, shown before the work ones. */
  easy: TenseExample[];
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

export const TENSES: Tense[] = grammar.tenses as unknown as Tense[];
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

/**
 * The four kinds every time comes in, as grammar books name them: simple (সাধারণ), continuous
 * (ঘটমান), perfect (পুরাঘটিত) and perfect continuous (পুরাঘটিত ঘটমান). Each has a one-line
 * definition, its pattern as blocks, and Mitu's line in the past, now and the future (Ripon,
 * 3 Dec 2026: definitions of the four kinds, with examples).
 */
export interface Aspect {
  id: "simple" | "continuous" | "perfect" | "perfectContinuous";
  en: string;
  bn: string;
  def: Bilingual;
  rule: Block[];
  /** Mitu's line in the past, the present and the future, in the order of TENSE_GROUPS' time. */
  lines: { past: string; present: string; future: string };
}

export const ASPECTS: Aspect[] = [
  {
    id: "simple",
    en: "Simple (Indefinite)",
    bn: "সাধারণ",
    def: { bn: "শুধু জানায় কাজটা হয়, হয়েছিল বা হবে। কাজটা চলছে কি না বা শেষ হয়েছে কি না, তা বলে না।", en: "It just says the action happens, happened or will happen, not whether it is going on or finished." },
    rule: [
      ["helper", "(will)", "শুধু ভবিষ্যতে", ""],
      ["verb", "V1 / V2", "মূল রূপ, অতীতে V2", ""],
    ],
    lines: { past: "Mitu wrote.", present: "Mitu writes.", future: "Mitu will write." },
  },
  {
    id: "continuous",
    en: "Continuous",
    bn: "ঘটমান",
    def: { bn: "কাজটা সেই সময়ে চলছে: এখন চলছে, তখন চলছিল, বা পরে চলতে থাকবে।", en: "The action is going on at that moment: now, then, or at a time ahead." },
    rule: [
      ["helper", "am/is/are · was/were · will be", "be verb", ""],
      ["verb", "V1 + ing", "ক্রিয়া + ing", ""],
    ],
    lines: { past: "Mitu was writing.", present: "Mitu is writing.", future: "Mitu will be writing." },
  },
  {
    id: "perfect",
    en: "Perfect",
    bn: "পুরাঘটিত",
    def: { bn: "কাজটা কোনো একটা সময়ের আগেই শেষ: এখনের আগে, অতীতের কোনো সময়ের আগে, বা ভবিষ্যতের কোনো সময়ের আগে।", en: "The action is finished before a point in time: before now, before a past moment, or before a future one." },
    rule: [
      ["helper", "have/has · had · will have", "সাহায্যকারী ক্রিয়া", ""],
      ["verb", "V3", "ক্রিয়ার তৃতীয় রূপ", ""],
    ],
    lines: { past: "Mitu had written.", present: "Mitu has written.", future: "Mitu will have written." },
  },
  {
    id: "perfectContinuous",
    en: "Perfect continuous",
    bn: "পুরাঘটিত ঘটমান",
    def: { bn: "কাজটা কিছু সময় ধরে চলে আসছে, কোনো একটা সময় পর্যন্ত। সাথে প্রায়ই for (কতক্ষণ) বা since (কখন থেকে) থাকে।", en: "The action has been going on for a while up to a point in time, usually with for or since." },
    rule: [
      ["helper", "have/has · had · will have", "সাহায্যকারী ক্রিয়া", ""],
      ["helper", "been", "", ""],
      ["verb", "V1 + ing", "ক্রিয়া + ing", ""],
    ],
    lines: { past: "Mitu had been writing.", present: "Mitu has been writing.", future: "Mitu will have been writing." },
  },
];

/** The kind a tense belongs to: its row in each of TENSE_GROUPS. */
export function aspectOf(tenseId: string): Aspect | undefined {
  for (const g of TENSE_GROUPS) {
    const row = (g.ids as readonly string[]).indexOf(tenseId);
    if (row >= 0) return ASPECTS[row];
  }
  return undefined;
}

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
