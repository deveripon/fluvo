import type { Card } from "@/lib/fsrs";
import { WORDS, wordsOfDay } from "@/lib/vocab";

/** Counts behind a day card or the summary strip. A word with a card has been learned. */
export interface WordStats {
  total: number;
  learned: number;
  fresh: number;
  mastered: number;
}

/** Mirrors `isMastered` in the vocab store: remembered for three weeks or more. */
const MASTERED_DAYS = 21;

export function statsOf(words: { id: string }[], cards: Record<string, Card>): WordStats {
  let learned = 0;
  let mastered = 0;
  for (const w of words) {
    const card = cards[w.id];
    if (!card) continue;
    learned += 1;
    if (card.s >= MASTERED_DAYS) mastered += 1;
  }
  return { total: words.length, learned, fresh: words.length - learned, mastered };
}

export const dayStats = (dayId: string, cards: Record<string, Card>) => statsOf(wordsOfDay(dayId), cards);
export const allStats = (cards: Record<string, Card>) => statsOf(WORDS, cards);
