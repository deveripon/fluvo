import { dayById, latestDay, sentenceById, sentencesOfDay, wordById, wordsOfDay } from "@/lib/vocab";
import { dueIds, hardIds, learnedIds } from "@/stores/vocab-store";
import { sentenceItem, wordItem, type DrillItem } from "./questions";

export type DrillSource = "learned" | "day" | "due" | "hard" | "sentences";
const SOURCES: DrillSource[] = ["learned", "day", "due", "hard", "sentences"];

export const parseSource = (s?: string): DrillSource => (SOURCES.includes(s as DrillSource) ? (s as DrillSource) : "learned");

const toItem = (id: string): DrillItem | null => {
  const w = wordById(id);
  if (w) return wordItem(w);
  const s = sentenceById(id);
  return s ? sentenceItem(s) : null;
};

/** The items a round draws from, read from saved progress once it has loaded. */
export function itemsFor(source: DrillSource, dayId: string | undefined, state: Parameters<typeof learnedIds>[0]): DrillItem[] {
  const day = (dayId && dayById(dayId)?.id) || latestDay()?.id;
  const ids =
    source === "due"
      ? dueIds(state)
      : source === "hard"
        ? hardIds(state)
        : source === "sentences"
          ? sentencesOfDay(day ?? "").map((x) => x.id)
          : source === "day"
            ? wordsOfDay(day ?? "").map((w) => w.id)
            : learnedIds(state);
  const items = ids.map(toItem).filter((x): x is DrillItem => x !== null);
  if (source === "learned" && items.length === 0 && day) return wordsOfDay(day).map(wordItem);
  return items;
}
