import { addDays } from "@/lib/day";

/**
 * The learner's profile and learning target, kept on the phone with the rest of the progress
 * (Ripon, 1 Dec 2026: profile on the phone first, account sync later). Pure helpers only, so the
 * setup screen, Me, Today and the backup check all agree on the same rules.
 */

export type TargetPreset = "1m" | "3m" | "6m" | "custom";

export interface LearningTarget {
  preset: TargetPreset;
  /** Words to have learned by the end date. */
  words: number;
  /** Dhaka date the target ends, YYYY-MM-DD. */
  by: string;
  /** Dhaka date the target was set, YYYY-MM-DD. */
  setAt: string;
}

export interface VocabProfile {
  /** What Fluvoc calls the person, as they typed it. */
  name: string;
  /** Seed of the Notionists portrait. */
  avatarSeed: string;
  /** Optional line about their work, so the Talk coach can ask about real things. */
  about: string;
  /** Dhaka date the profile was made, YYYY-MM-DD. */
  startedAt: string;
  target: LearningTarget;
  /** Hour the morning session starts (0–23); it lasts one hour. */
  morning: number;
  /** Hour the evening session starts (0–23); it lasts one hour. */
  evening: number;
}

export const PRESET_MONTHS: Record<Exclude<TargetPreset, "custom">, number> = { "1m": 1, "3m": 3, "6m": 6 };
export const PRESETS = ["1m", "3m", "6m"] as const;

export const LIMITS = {
  name: 40,
  about: 160,
  minWords: 50,
  maxWords: 20_000,
  /** A custom target ends at most this many days ahead. */
  maxDays: 730,
} as const;

/** Default session hours: the 8–9 AM and 6–7 PM slots the app started with. */
export const DEFAULT_SESSIONS = { morning: 8, evening: 18 } as const;

/** A date key a number of calendar months later, clamped to the last day of the month. */
export function addMonths(key: string, months: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}

/** Whole days from one date key to another (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** A preset target: as many words as `perDay` new words a day give over the months. */
export function presetTarget(preset: Exclude<TargetPreset, "custom">, today: string, perDay: number): LearningTarget {
  const by = addMonths(today, PRESET_MONTHS[preset]);
  return { preset, words: Math.max(LIMITS.minWords, daysBetween(today, by) * Math.max(1, perDay)), by, setAt: today };
}

/** Why a custom target is refused, or null when it is fine. */
export function customTargetError(words: number, by: string, today: string): "words" | "date" | null {
  if (!Number.isInteger(words) || words < LIMITS.minWords || words > LIMITS.maxWords) return "words";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(by) || Number.isNaN(Date.parse(`${by}T00:00:00Z`))) return "date";
  const days = daysBetween(today, by);
  if (days < 1 || days > LIMITS.maxDays) return "date";
  return null;
}

export interface TargetProgress {
  learned: number;
  words: number;
  /** 0–1 share of the target done. */
  ratio: number;
  /** Words still to learn. */
  left: number;
  /** Days until the end date, from today; 0 on the last day. */
  daysLeft: number;
  /** New words a day needed from now on to finish in time. */
  perDay: number;
  /** Words a steady pace would have reached by today. */
  expected: number;
  status: "done" | "ahead" | "on-track" | "behind" | "ended";
}

/**
 * Where the learner stands against the target. "On track" allows a day's worth of slack, so one
 * quiet morning does not flip the label.
 */
export function targetProgress(target: LearningTarget, learned: number, today: string): TargetProgress {
  const total = Math.max(1, daysBetween(target.setAt, target.by));
  const elapsed = Math.min(total, Math.max(0, daysBetween(target.setAt, today)));
  const daysLeft = Math.max(0, daysBetween(today, target.by));
  const left = Math.max(0, target.words - learned);
  const expected = Math.round((target.words * elapsed) / total);
  const slack = Math.ceil(target.words / total);
  const status: TargetProgress["status"] =
    left === 0 ? "done" : daysBetween(today, target.by) < 0 ? "ended" : learned >= expected + slack ? "ahead" : learned >= expected - slack ? "on-track" : "behind";
  return {
    learned,
    words: target.words,
    ratio: Math.min(1, learned / Math.max(1, target.words)),
    left,
    daysLeft,
    perDay: Math.ceil(left / Math.max(1, daysLeft + 1)),
    expected,
    status,
  };
}

/** A portrait seed from the name, plus a counter for "Try another picture". */
export const seedFor = (name: string, n = 0) => `${name.trim().toLowerCase().replace(/\s+/g, "-") || "fluvo"}${n ? `-${n}` : ""}`;

/** Trims and limits what the person typed; returns null when the name is empty. */
export function cleanProfileText(name: string, about: string): { name: string; about: string } | null {
  const n = name.replace(/\s+/g, " ").trim().slice(0, LIMITS.name);
  if (!n) return null;
  return { name: n, about: about.replace(/\s+/g, " ").trim().slice(0, LIMITS.about) };
}

const isKey = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const isHour = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 23;

/** Reads a profile from untrusted JSON (a backup file). Anything malformed gives null. */
export function parseProfile(raw: unknown): VocabProfile | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;
  const text = cleanProfileText(typeof p.name === "string" ? p.name : "", typeof p.about === "string" ? p.about : "");
  if (!text || typeof p.avatarSeed !== "string" || !p.avatarSeed.trim() || !isKey(p.startedAt) || !isHour(p.morning) || !isHour(p.evening)) return null;
  const t = p.target as Record<string, unknown> | undefined;
  if (!t || typeof t !== "object") return null;
  const preset = t.preset;
  if (preset !== "1m" && preset !== "3m" && preset !== "6m" && preset !== "custom") return null;
  if (typeof t.words !== "number" || !Number.isInteger(t.words) || t.words < LIMITS.minWords || t.words > LIMITS.maxWords || !isKey(t.by) || !isKey(t.setAt)) return null;
  return {
    ...text,
    avatarSeed: p.avatarSeed.trim().slice(0, 80),
    startedAt: p.startedAt,
    target: { preset, words: t.words, by: t.by, setAt: t.setAt },
    morning: p.morning,
    evening: p.evening,
  };
}

/*
 * Clock labels are built by hand, not with Intl: Node's ICU puts thin and narrow no-break spaces
 * in "8 – 9 AM" where Chrome puts plain spaces, so the server and the phone rendered different
 * text and React's hydration failed (found 2 Dec 2026).
 */
const h12 = (h: number) => (h % 12 === 0 ? 12 : h % 12);
const meridiem = (h: number) => (h % 24 < 12 ? "AM" : "PM");
const bnDigits = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
/** The Bangla part of the day an hour falls in, as people say it: সকাল ৮টা, সন্ধ্যা ৬টা. */
const bnPart = (h: number) => (h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকেল" : h < 20 ? "সন্ধ্যা" : "রাত");

/** "6 PM" or "সন্ধ্যা ৬টা" for an hour (0–23). */
export function hourLabel(hour: number, locale: "bn" | "en"): string {
  return locale === "bn" ? `${bnPart(hour)} ${bnDigits(h12(hour))}টা` : `${h12(hour)} ${meridiem(hour)}`;
}

/** "8–9 AM", "11 AM–12 PM" or "সকাল ৮–৯টা" for a one-hour session starting at `hour`. */
export function sessionLabel(hour: number, locale: "bn" | "en"): string {
  const end = (hour + 1) % 24;
  if (locale === "bn") return `${bnPart(hour)} ${bnDigits(h12(hour))}–${bnDigits(h12(end))}টা`;
  return meridiem(hour) === meridiem(end) ? `${h12(hour)}–${h12(end)} ${meridiem(end)}` : `${h12(hour)} ${meridiem(hour)}–${h12(end)} ${meridiem(end)}`;
}

/** The last day of the target, for the setup's date picker floor and ceiling. */
export const dateBounds = (today: string) => ({ min: addDays(today, 1), max: addDays(today, LIMITS.maxDays) });
