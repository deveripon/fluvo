/*
 * What and why: which grammar chapters this learner has finished, so Learn can tick them. It
 * lives in this browser's storage like the learner's other progress on the phone; a chapter
 * counts as finished once its practice is done.
 */

import { useSyncExternalStore } from "react";

const KEY = "fluvoc-chapters-done";
const listeners = new Set<() => void>();
let cache: string | null | undefined;

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function snapshot(): string {
  if (cache === undefined) cache = read();
  return cache ?? "[]";
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** The ids of finished chapters. */
export function useChaptersDone(): string[] {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

/** Marks a chapter finished; repeating it changes nothing. */
export function markChapterDone(id: string) {
  const done: string[] = JSON.parse(snapshot());
  if (done.includes(id)) return;
  const next = JSON.stringify([...done, id]);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* kept for this visit only */
  }
  cache = next;
  listeners.forEach((fn) => fn());
}
