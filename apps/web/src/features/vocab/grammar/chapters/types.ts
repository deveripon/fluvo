/*
 * What and why: the shape of a grammar chapter. Ripon (3 Dec 2026) asked for every grammar topic
 * to be its own chapter in Learn, detailed and rule by rule in Bangla, told as Mitu's story, and
 * interactive. A chapter is steps (one rule each) and practice (build a sentence, or pick a word).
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

/** One rule on one screen. */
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
