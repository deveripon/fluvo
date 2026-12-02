import type { Card } from "@/lib/fsrs";
import { sentencesOfDay, WORDS, wordsOfDay } from "@/lib/vocab";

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

/** Every word and sentence of a day, the unit a day is finished in. */
export const dayItemIds = (dayId: string) => [...wordsOfDay(dayId).map((w) => w.id), ...sentencesOfDay(dayId).map((x) => x.id)];

/**
 * How much of a day is learned, words and sentences together. A day is complete once every one
 * of them has been learned, whenever that happened (Ripon, 2 Dec 2026: a finished day earns a
 * trophy, so a learner wants to finish each day).
 */
export function dayProgress(dayId: string, cards: Record<string, Card>) {
  const ids = dayItemIds(dayId);
  const learned = ids.filter((id) => cards[id]).length;
  return { total: ids.length, learned, complete: ids.length > 0 && learned === ids.length };
}

/**
 * Where one word or sentence of a day stands, for the day page and its filters (Ripon, 2 Dec 2026:
 * every day stays with each item's status). Not studied yet is "new" on its own day and
 * "skipped" once that day is over.
 */
export type ItemStatus = "learned" | "hard" | "mastered" | "skipped" | "new";

/** Display order of the status filters. */
export const STATUS_ORDER: ItemStatus[] = ["learned", "hard", "mastered", "new", "skipped"];

/** Mirrors `isHardWord` in the vocab store: missed at least once and still young. */
const HARD_BELOW_DAYS = 7;

export function itemStatus(card: Card | undefined, dayId: string, today: string): ItemStatus {
  if (!card) return dayId < today ? "skipped" : "new";
  if (card.s >= MASTERED_DAYS) return "mastered";
  if (card.lapses > 0 && card.s < HARD_BELOW_DAYS) return "hard";
  return "learned";
}

/** How many of `ids` are in each status. */
export function statusCounts(ids: string[], cards: Record<string, Card>, dayId: string, today: string): Record<ItemStatus, number> {
  const out: Record<ItemStatus, number> = { learned: 0, hard: 0, mastered: 0, skipped: 0, new: 0 };
  for (const id of ids) out[itemStatus(cards[id], dayId, today)] += 1;
  return out;
}
