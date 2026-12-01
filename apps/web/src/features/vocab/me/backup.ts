import type { Card } from "@/lib/fsrs";
import type { DayLog, VocabSettings } from "@/stores/vocab-store";

/** What a backup file holds: the whole vocab store minus its actions. */
export interface Backup {
  app: "fluvo";
  version: 1;
  exportedAt: string;
  cards: Record<string, Card>;
  log: Record<string, DayLog>;
  settings: VocabSettings;
}

export function makeBackup(state: { cards: Record<string, Card>; log: Record<string, DayLog>; settings: VocabSettings }, now = Date.now()): Backup {
  return { app: "fluvo", version: 1, exportedAt: new Date(now).toISOString(), cards: state.cards, log: state.log, settings: state.settings };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isTime = (v: unknown) => typeof v === "string" && !Number.isNaN(Date.parse(v));
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const ITEM_ID = /^\d{4}-\d{2}-\d{2}-(s)?\d{2}$/;

function isCard(v: unknown): v is Card {
  return isObj(v) && isNum(v.s) && v.s >= 0 && isNum(v.d) && isNum(v.reps) && isNum(v.lapses) && isTime(v.due) && isTime(v.last);
}

function isDayLog(v: unknown): v is DayLog {
  return isObj(v) && isNum(v.c) && v.c >= 0 && isNum(v.n) && v.n >= 0 && (v.m === undefined || typeof v.m === "boolean") && (v.e === undefined || typeof v.e === "boolean");
}

/**
 * Reads a backup file's JSON. Every card and day must have the right shape, or the whole file is
 * refused, so a wrong file can never half-overwrite progress. Settings are optional: any that are
 * missing or out of range keep the phone's current value.
 */
export function parseBackup(text: string, current: VocabSettings): Omit<Backup, "app" | "version" | "exportedAt"> | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObj(raw) || !isObj(raw.cards) || !isObj(raw.log)) return null;
  if (raw.app !== undefined && raw.app !== "fluvo" && raw.app !== "plus-vocab") return null;

  const cards: Record<string, Card> = {};
  for (const [id, card] of Object.entries(raw.cards)) {
    if (!ITEM_ID.test(id) || !isCard(card)) return null;
    cards[id] = { s: card.s, d: card.d, due: card.due, reps: card.reps, lapses: card.lapses, last: card.last };
  }
  const log: Record<string, DayLog> = {};
  for (const [day, entry] of Object.entries(raw.log)) {
    if (!DAY_KEY.test(day) || !isDayLog(entry)) return null;
    log[day] = { c: entry.c, n: entry.n, ...(entry.m ? { m: true } : {}), ...(entry.e ? { e: true } : {}) };
  }

  const s = isObj(raw.settings) ? raw.settings : {};
  const settings: VocabSettings = {
    bnFirst: typeof s.bnFirst === "boolean" ? s.bnFirst : current.bnFirst,
    autoSpeak: typeof s.autoSpeak === "boolean" ? s.autoSpeak : current.autoSpeak,
    rate: isNum(s.rate) && s.rate >= 0.7 && s.rate <= 1.1 ? s.rate : current.rate,
    dailyGoal: isNum(s.dailyGoal) && s.dailyGoal >= 1 && s.dailyGoal <= 500 ? Math.round(s.dailyGoal) : current.dailyGoal,
  };
  return { cards, log, settings };
}
