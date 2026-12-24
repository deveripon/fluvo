/*
 * What and why: every grammar chapter, in the order Learn teaches them (Ripon, 3 Dec 2026: each
 * grammar topic its own chapter, detailed, story-led and interactive).
 */

import { articles } from "./articles";
import { comparison } from "./comparison";
import { conditionals } from "./conditionals";
import { modals } from "./modals";
import { narration } from "./narration";
import { partsOfSpeech } from "./parts-of-speech";
import { prepositions } from "./prepositions";
import { sentenceKinds } from "./sentence-kinds";
import { structure } from "./structure";
import { voice } from "./voice";
import type { Bilingual } from "@plusmcq/contracts";
import type { Chapter } from "./types";

export type { Chapter, ChapterStep, ChooseItem, BuildItem, PracticeItem, SortGame, StepExample } from "./types";

/** The grammar chapters, in teaching order. */
export const CHAPTERS: Chapter[] = [structure, partsOfSpeech, articles, modals, prepositions, sentenceKinds, voice, narration, comparison, conditionals];

export const chapterById = (id: string) => CHAPTERS.find((c) => c.id === id);

/** One stop on the Learn tab's path: a grammar chapter, or one of the reference screens. */
export interface PathEntry {
  href: string;
  emoji: string;
  look: string;
  title: Bilingual;
  sub: Bilingual;
  chapterId?: string;
}

const chapterEntry = (c: Chapter): PathEntry => ({ href: `/learn/grammar/${c.id}`, emoji: c.emoji, look: c.look, title: c.title, sub: c.sub, chapterId: c.id });

/** The Learn tab's chapters, numbered in this order: grammar first, then the reference screens. */
export const LEARN_PATH: PathEntry[] = [
  chapterEntry(structure),
  chapterEntry(partsOfSpeech),
  chapterEntry(articles),
  { href: "/learn/tenses", emoji: "hourglass-not-done", look: "bg-marigold-soft text-marigold-ink", title: { bn: "Tense: ১২টি কাল", en: "Tenses: all 12" }, sub: { bn: "মিতুর গল্পে, বাংলা নিয়মসহ", en: "In Mitu's story, with Bangla rules" } },
  chapterEntry(modals),
  chapterEntry(prepositions),
  chapterEntry(sentenceKinds),
  chapterEntry(voice),
  chapterEntry(narration),
  chapterEntry(comparison),
  chapterEntry(conditionals),
  { href: "/learn/sentences", emoji: "speech-balloon", look: "bg-lagoon-soft text-lagoon-ink", title: { bn: "বাক্য", en: "Sentences" }, sub: { bn: "প্রতিদিন ১০টি কাজের বাক্য", en: "Ten work sentences a day" } },
  { href: "/learn/verbs", emoji: "running-shoe", look: "bg-brand-soft text-brand-ink", title: { bn: "অনিয়মিত ক্রিয়া", en: "Irregular verbs" }, sub: { bn: "ক্রিয়ার তিন রূপ: V1, V2, V3", en: "A verb's three forms: V1, V2, V3" } },
  { href: "/learn/phrases", emoji: "handshake", look: "bg-coral-soft text-coral-ink", title: { bn: "কাজের বাক্যাংশ", en: "Work phrases" }, sub: { bn: "অফিসের নানা পরিস্থিতিতে বলার কথা", en: "What to say in situations at work" } },
  { href: "/learn/idioms", emoji: "light-bulb", look: "bg-rose-soft text-rose-ink", title: { bn: "বাগধারা", en: "Idioms" }, sub: { bn: "প্রচলিত ইংরেজি বাগধারা", en: "Everyday English idioms" } },
  { href: "/learn/mistakes", emoji: "magnifying-glass-tilted-left", look: "bg-muted text-foreground", title: { bn: "সাধারণ ভুল", en: "Common mistakes" }, sub: { bn: "বাংলাভাষীদের সাধারণ ভুল ও ঠিক রূপ", en: "Mistakes Bangla speakers make, and the fix" } },
];
