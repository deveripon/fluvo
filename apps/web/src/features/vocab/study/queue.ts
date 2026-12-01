import { isSentenceId, latestDay, sentenceById, sentencesOfDay, wordById, WORDS, type SentenceRef, type WordRef } from "@/lib/vocab";
import { dueIds, hardIds, learnedIds, newIdsOfDay, newSentenceIdsOfDay, useVocab } from "@/stores/vocab-store";
import type { StudyMode } from "./modes";

/** One card in the session deck. `uid` keeps a card shown twice (after "Again") distinct. */
export type StudyItem = { uid: string; id: string } & ({ kind: "word"; word: WordRef } | { kind: "sentence"; sentence: SentenceRef });

/** New-word sessions pause for a short break after every chunk. */
export const CHUNK = 10;
/** A card answered "Again" comes back this many cards later. */
export const REQUEUE_GAP = 3;

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function toItem(id: string, n = 0): StudyItem | undefined {
  const uid = `${id}#${n}`;
  if (isSentenceId(id)) {
    const sentence = sentenceById(id);
    return sentence ? { uid, id, kind: "sentence", sentence } : undefined;
  }
  const word = wordById(id);
  return word ? { uid, id, kind: "word", word } : undefined;
}

/** The day a session is about: the one asked for, or the newest day for day-based modes. */
export function sessionDay(mode: StudyMode, dayId?: string): string | undefined {
  if (mode !== "new" && mode !== "day") return undefined;
  return dayId ?? latestDay()?.id;
}

/** Ids for a session, read from the hydrated store once. */
export function buildIds(mode: StudyMode, dayId?: string, wordId?: string): string[] {
  const s = useVocab.getState();
  const day = sessionDay(mode, dayId);
  switch (mode) {
    case "new":
      return day ? [...newIdsOfDay(s, day), ...newSentenceIdsOfDay(s, day)] : [];
    case "review":
      return shuffle(dueIds(s));
    case "hard":
      return hardIds(s);
    case "day":
      return day ? shuffle([...WORDS.filter((w) => w.dayId === day).map((w) => w.id), ...sentencesOfDay(day).map((x) => x.id)]) : [];
    case "quick":
      return shuffle(learnedIds(s)).slice(0, 10);
    case "verbs":
      return shuffle(WORDS.filter((w) => w.group === "verbs" || w.forms).map((w) => w.id));
    case "word":
      return wordId ? [wordId] : [];
  }
}

export function buildQueue(ids: string[]): StudyItem[] {
  return ids.map((id) => toItem(id)).filter((x): x is StudyItem => Boolean(x));
}
