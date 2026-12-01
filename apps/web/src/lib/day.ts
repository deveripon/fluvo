/**
 * Live calendar helpers in Asia/Dhaka. Unlike lib/time (anchored once for seed data), these follow
 * the clock, so streaks and daily targets roll over at midnight even if the app stays open.
 */
const OFFSET = 6 * 60 * 60 * 1000;
const DAY = 86_400_000;

export function dayKey(ms = Date.now()): string {
  return new Date(ms + OFFSET).toISOString().slice(0, 10);
}

export function addDays(key: string, n: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}

/** Epoch ms at the end of the Dhaka day for a key. */
export function endOfDay(key = dayKey()): number {
  return Date.parse(`${key}T00:00:00Z`) - OFFSET + DAY - 1;
}

/** The Bangladeshi school week starts on Saturday; leagues reset then (LGE-01). */
export function weekKey(ms = Date.now()): string {
  const key = dayKey(ms);
  const weekday = new Date(`${key}T00:00:00Z`).getUTCDay(); // 0 Sun … 6 Sat
  return addDays(key, -((weekday + 1) % 7));
}

/** Hour of day in Dhaka (0–23). */
export function dhakaHourNow(ms = Date.now()): number {
  return new Date(ms + OFFSET).getUTCHours();
}

/**
 * Current streak from active, frozen and paused days (STK-03, STK-04, STK-06). Today counts once
 * it is done; until then the streak runs to yesterday. Frozen and paused days bridge the gap
 * without adding to the count.
 */
export function streakFrom(active: Set<string>, bridged: Set<string>, today = dayKey()): number {
  let day = active.has(today) ? today : addDays(today, -1);
  let n = 0;
  for (let guard = 0; guard < 4000; guard++) {
    if (active.has(day)) n++;
    else if (!bridged.has(day)) break;
    day = addDays(day, -1);
  }
  return n;
}

export function longestFrom(active: Set<string>, bridged: Set<string>): number {
  const days = [...active].sort();
  let best = 0;
  for (const d of days) {
    if (active.has(addDays(d, 1))) continue; // only count from the end of each run
    best = Math.max(best, streakFrom(active, bridged, d));
  }
  return best;
}

/** Whether hh:mm in Dhaka falls inside a from–to window that may cross midnight. */
export function inQuietHours(from: string, to: string, hour: number, minute: number) {
  const t = hour * 60 + minute;
  const [fh, fm] = from.split(":").map(Number);
  const [th, tm] = to.split(":").map(Number);
  const a = fh * 60 + fm;
  const b = th * 60 + tm;
  return a > b ? t >= a || t < b : t >= a && t < b;
}
