/**
 * Demo data is anchored to the start of today in Dhaka, so server and client render
 * the same timestamps and the prototype always looks current.
 */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY = 86_400_000;

function startOfDhakaDay(now = Date.now()): number {
  const local = now + DHAKA_OFFSET_MS;
  return local - (local % DAY) - DHAKA_OFFSET_MS;
}

/** Midnight today, Asia/Dhaka, as epoch ms. */
export const TODAY = startOfDhakaDay();

/** ISO time `days` from today at a Dhaka wall-clock time ("20:00"). Negative days are in the past. */
export function at(days: number, hhmm = "09:00"): string {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(TODAY + days * DAY + (h * 60 + m) * 60_000).toISOString();
}

export const daysAgo = (n: number, hhmm?: string) => at(-n, hhmm);
export const daysFromNow = (n: number, hhmm?: string) => at(n, hhmm);

/** Calendar date (YYYY-MM-DD) in Dhaka, `days` from today. */
export function dateKey(days = 0): string {
  return new Date(TODAY + days * DAY + DHAKA_OFFSET_MS).toISOString().slice(0, 10);
}

/** Dhaka weekday for a day offset: 0 = Sunday … 5 = Friday, 6 = Saturday. */
export function weekdayOf(days = 0): number {
  return new Date(TODAY + days * DAY + DHAKA_OFFSET_MS).getUTCDay();
}

/** Days until the next given weekday (0 when today is that day). */
export function daysUntilWeekday(weekday: number): number {
  return (weekday - weekdayOf(0) + 7) % 7;
}

export const MINUTE = 60_000;
export const HOUR = 3_600_000;
export { DAY };
