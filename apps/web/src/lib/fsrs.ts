/**
 * A compact FSRS-4.5 scheduler (REV-02). Each wrong or weak question becomes a card; every answer
 * updates its memory stability and difficulty, and the card comes back on the day the student is
 * about to forget it (90% target retention). Weights are FSRS-4.5's published defaults.
 */

export type Rating = 1 | 2 | 3 | 4; // again, hard, good, easy

export interface Card {
  /** Memory stability in days: the interval at which recall drops to 90%. */
  s: number;
  /** Difficulty, 1 (easy) to 10 (hard). */
  d: number;
  /** Next review, ISO time. */
  due: string;
  reps: number;
  lapses: number;
  last: string;
}

const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DAY = 86_400_000;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const initDifficulty = (g: Rating) => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);
const retrievability = (elapsedDays: number, s: number) => Math.pow(1 + elapsedDays / (9 * s), -1);

function nextDifficulty(d: number, g: Rating) {
  const next = d - W[6] * (g - 3);
  return clamp(W[7] * initDifficulty(4) + (1 - W[7]) * next, 1, 10);
}

function recallStability(d: number, s: number, r: number, g: Rating) {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  return s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy);
}

function forgetStability(d: number, s: number, r: number) {
  return Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
}

/**
 * Schedules a card after an answer. With an exam date (REV-03) the interval is capped so a weak
 * question is seen at least twice more before the exam.
 */
export function review(card: Card | undefined, g: Rating, now = Date.now(), examDate?: string): Card {
  let s: number;
  let d: number;
  let lapses = card?.lapses ?? 0;
  if (!card) {
    s = W[g - 1];
    d = initDifficulty(g);
  } else {
    const elapsed = Math.max(0, (now - Date.parse(card.last)) / DAY);
    const r = retrievability(elapsed, card.s);
    d = nextDifficulty(card.d, g);
    if (g === 1) {
      s = forgetStability(card.d, card.s, r);
      lapses += 1;
    } else {
      s = recallStability(card.d, card.s, r, g);
    }
  }
  let days = g === 1 ? 1 : Math.max(1, Math.round(s));
  if (examDate) {
    const left = Math.floor((Date.parse(examDate) - now) / DAY);
    if (left > 0) days = Math.max(1, Math.min(days, Math.floor(left / 3)));
  }
  return { s, d, due: new Date(now + days * DAY).toISOString(), reps: (card?.reps ?? 0) + 1, lapses, last: new Date(now).toISOString() };
}

/** Cards due by the end of the given day. */
export function isDue(card: Card, endOfDay: number) {
  return Date.parse(card.due) <= endOfDay;
}
