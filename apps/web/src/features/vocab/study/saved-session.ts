import type { Card, Rating } from "@/lib/fsrs";
import type { StudyMode } from "./modes";

/**
 * A study session saved on the phone, so closing the app and coming back opens the same feed at
 * the same card (Ripon, 2 Dec 2026). The grades themselves are already in the memory model; this
 * only keeps the feed: which cards, in which order, which were graded (with the card as it was
 * before, so a grade can still be changed) and the card in view. A session lasts for its Dhaka
 * day; the next day starts fresh.
 */

export interface SavedSession {
  v: 1;
  /** Dhaka date the session belongs to. */
  day: string;
  mode: StudyMode;
  dayId?: string;
  wordId?: string;
  items: { uid: string; id: string }[];
  /** `auto` marks a card counted as Good because it was flipped and left behind. */
  graded: Record<string, { rating: Rating; before?: Card; auto?: boolean }>;
  order: string[];
  copies: Record<string, string>;
  counter: number;
  active: string | null;
}

/** What Today needs to offer "Pick up where you left off". */
export interface LastSession {
  key: string;
  href: string;
  mode: StudyMode;
  day: string;
  done: number;
  left: number;
}

const PREFIX = "fluvo-study:";
const LAST = `${PREFIX}last`;

export const sessionKey = (mode: StudyMode, dayId?: string, wordId?: string) => `${PREFIX}${mode}:${dayId ?? ""}:${wordId ?? ""}`;

export function sessionHref(mode: StudyMode, dayId?: string, wordId?: string) {
  const q = new URLSearchParams();
  if (dayId) q.set("day", dayId);
  if (wordId) q.set("id", wordId);
  const s = q.toString();
  return `/study/${mode}${s ? `?${s}` : ""}`;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage full or blocked: the session simply is not resumable */
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The saved session for this key and day, or null when there is none, it is old or it is malformed. */
export function loadSession(key: string, today: string): SavedSession | null {
  const text = read(key);
  if (!text) return null;
  try {
    const s = JSON.parse(text) as unknown;
    if (!isObj(s) || s.v !== 1 || s.day !== today || !Array.isArray(s.items) || !isObj(s.graded) || !Array.isArray(s.order) || !isObj(s.copies) || typeof s.counter !== "number") return null;
    return s as unknown as SavedSession;
  } catch {
    return null;
  }
}

/** Saves the session and remembers it as the last one, for Today's resume card. */
export function saveSession(key: string, s: SavedSession) {
  write(key, JSON.stringify(s));
  const done = s.order.length;
  const left = s.items.filter((x) => !s.graded[x.uid]).length;
  const last: LastSession = { key, href: sessionHref(s.mode, s.dayId, s.wordId), mode: s.mode, day: s.day, done, left };
  write(LAST, JSON.stringify(last));
}

/** The raw last-session record, read as a string so components can compare snapshots cheaply. */
export const readLastRaw = () => read(LAST);

export function parseLast(raw: string | null, today: string): LastSession | null {
  if (!raw) return null;
  try {
    const l = JSON.parse(raw) as LastSession;
    return l && l.day === today && l.done > 0 && typeof l.href === "string" && l.href.startsWith("/study/") ? l : null;
  } catch {
    return null;
  }
}

/** Forgets every saved session (after Reset all progress). */
export function clearSessions() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFIX)) localStorage.removeItem(k);
    }
  } catch {
    /* nothing to clear */
  }
}
