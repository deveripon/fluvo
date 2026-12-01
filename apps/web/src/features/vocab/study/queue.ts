import { DAYS, isSentenceId, latestDay, sentenceById, sentencesOfDay, wordById, WORDS, SENTENCES, type SentenceRef, type WordRef } from "@/lib/vocab";
import { dueIds, hardIds, learnedIds, newIdsOfDay, newSentenceIdsOfDay, useVocab } from "@/stores/vocab-store";
import type { StudyMode } from "./modes";

/** One card in the session deck. `uid` keeps a card shown twice (after "Again") distinct. */
export type StudyItem = { uid: string; id: string } & ({ kind: "word"; word: WordRef } | { kind: "sentence"; sentence: SentenceRef });

/** New-word sessions mark a small milestone after every chunk (the session itself never ends). */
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

/** Cards shown this recently are not offered again by the endless queue. */
export const RECENT = 6;

/**
 * More cards once a session's own list runs out, so practice never ends (Ripon, 1 Dec 2026):
 * what is due first, then hard words, then new words from the newest day back, then every learned
 * card from weakest to strongest. `skip` holds ids already waiting in the feed or seen in the last
 * few cards. With a very small bank it repeats rather than stopping.
 */
export function endlessIds(skip: Iterable<string>, n = 10): string[] {
  const s = useVocab.getState();
  const blocked = new Set(skip);
  const out: string[] = [];
  const add = (ids: Iterable<string>) => {
    for (const id of ids) {
      if (out.length >= n) return;
      if (blocked.has(id)) continue;
      blocked.add(id);
      out.push(id);
    }
  };
  add(shuffle(dueIds(s)));
  add(hardIds(s));
  for (let i = DAYS.length - 1; i >= 0 && out.length < n; i--) add([...newIdsOfDay(s, DAYS[i].id), ...newSentenceIdsOfDay(s, DAYS[i].id)]);
  add(Object.keys(s.cards).sort((a, b) => s.cards[a].s - s.cards[b].s));
  if (!out.length) add(shuffle([...WORDS.map((w) => w.id), ...SENTENCES.map((x) => x.id)]).filter((id) => !blocked.has(id)));
  return out;
}
