/*
 * What and why: the shape of a grammar chapter. Ripon (3 Dec 2026) asked for every grammar topic
 * to be its own chapter in Learn, detailed and rule by rule in Bangla, told as Mitu's story, and
 * interactive. A chapter is its rules (each with a story line, explanation, finer points and
 * examples) and practice (build a sentence, or pick a word). Since 24 Dec 2026 a chapter reads as
 * one continuous scroll that ends in endless practice.
 */

import type { Bilingual } from "@plusmcq/contracts";
import type { Block, SentenceForm } from "@/lib/grammar";

/** An example under a rule: the sentence as blocks, its Bangla, and an optional label above it. */
export interface StepExample {
  blocks: Block[];
  form: SentenceForm | "none";
  lang?: "en" | "bn";
  bn?: string;
  label?: Bilingual;
}

/**
 * A quick sorting game inside a rule: one word or sentence at a time, tap where it belongs. A
 * miss shows the reason and the item comes back later, so the rule sticks (Ripon, 24 Dec 2026).
 */
export interface SortGame {
  title: Bilingual;
  /** The choices, shown as big buttons. */
  buckets: Bilingual[];
  /**
   * The word each choice puts into the gap, in the same order as the buckets: at "___" in the
   * item, or in front of it ("an" + "hour" reads "an hour"). "" puts nothing there.
   */
  join?: string[];
  /** Each word or sentence, the index of its bucket, and why it goes there. */
  items: { w: string; a: number; why: Bilingual }[];
}

/** One rule of a chapter. */
export interface ChapterStep {
  emoji: string;
  /** The line of Mitu's story that opens the step, in English with its Bangla. */
  scene?: { en: string; bn: string };
  title: Bilingual;
  text: Bilingual;
  /** The rule as named blocks, with no words in them. */
  rule?: Block[];
  examples?: StepExample[];
  /** A short two-column table, English then Bangla. */
  table?: [string, string][];
  tableNote?: Bilingual;
  /** The finer rules of the step, one short line each, shown as a numbered list. */
  points?: Bilingual[];
  /** A catchy line that makes the rule easy to remember. */
  trick?: Bilingual;
  game?: SortGame;
}

/** Build the sentence block by block. */
export interface BuildItem {
  kind: "build";
  blocks: Block[];
  form: SentenceForm;
  bn: string;
}

/** Fill the blank from a few words; the reason shows once it is right. A "—" option means nothing goes there. */
export interface ChooseItem {
  kind: "choose";
  before: string;
  after: string;
  options: string[];
  answer: string;
  bn: string;
  why: Bilingual;
}

export type PracticeItem = BuildItem | ChooseItem;

export interface Chapter {
  id: string;
  emoji: string;
  /** Tile colours on the Learn tab. */
  look: string;
  title: Bilingual;
  sub: Bilingual;
  /** The story's premise, shown when the chapter opens. */
  story: Bilingual;
  steps: ChapterStep[];
  practice: PracticeItem[];
  /** The line that celebrates finishing it. */
  done: Bilingual;
}
