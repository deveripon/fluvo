import type { Question } from "@plusmcq/contracts";
import { romanLabel } from "./format";

/**
 * AIX-03: a short note on the wrong option the student picked, where the content team hasn't
 * written one. It only says what can be worked out for sure from the question itself: which
 * statements were wrongly taken in or left out, or how a wrong number relates to the right one
 * (double, half, ten times, the opposite sign). Anything else falls back to the explanation's
 * first sentence. With the backend the LLM writes these once per option and a teacher checks them.
 */

const BN = "০১২৩৪৫৬৭৮৯";
const ascii = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

/** The statements an option like "i ও ii" or "i, ii and iii" picks. */
function picked(text: string): Set<string> | null {
  const found = text.match(/\b(iii|ii|iv|i)\b/g);
  return found ? new Set(found) : null;
}

/**
 * The value of an option that is a number with at most a unit, like "$7.5\ \text{m s}^{-2}$",
 * "$\frac{5}{6}$" or "২৫". Words around a number ("গ্রুপ ১৮", "১০টি") are left alone, since
 * "ten times" advice would be wrong there.
 */
function numberOf(text: string): number | null {
  const math = /^\s*\$[^$]+\$\s*$/.test(text);
  let t = ascii(text).replace(/\$/g, "").trim();
  const frac = t.match(/^\\[dt]?frac\{(-?\d+(?:\.\d+)?)\}\{(-?\d+(?:\.\d+)?)\}/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const m = t.match(/^-?\d+(?:\.\d+)?/);
  if (!m) return null;
  t = t.slice(m[0].length);
  if (!math && t.trim()) return null;
  // In maths mode, what follows may only be a unit: \ \text{m s}^{-2}, °C, % and the like.
  const rest = t.replace(/\\text\{[^}]*\}|\\[a-z]+|\^\{?-?\d+\}?|[\\{}\s°%]/gi, "");
  return rest.length === 0 ? Number(m[0]) : null;
}

const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export function wrongNoteFor(q: Question, choice: number): string | null {
  if (choice === q.answer) return null;
  const hand = q.options[choice]?.note;
  if (hand) return hand;
  const bn = q.version === "bn";
  const chosen = q.options[choice].text;
  const key = q.options[q.answer].text;

  // Multiple-completion: compare the statement sets.
  if (q.statements?.length) {
    const a = picked(chosen);
    const b = picked(key);
    if (a && b) {
      const extra = [...a].filter((x) => !b.has(x));
      const missing = [...b].filter((x) => !a.has(x));
      const parts: string[] = [];
      for (const x of extra) {
        const st = q.statements[["i", "ii", "iii", "iv"].indexOf(x)];
        parts.push(bn ? `${x} নম্বর বাক্যটি (“${st}”) সঠিক নয়।` : `Statement ${x} (“${st}”) is not correct.`);
      }
      for (const x of missing) {
        const st = q.statements[["i", "ii", "iii", "iv"].indexOf(x)];
        parts.push(bn ? `${x} নম্বর বাক্যটিও (“${st}”) সঠিক, সেটা বাদ পড়েছে।` : `Statement ${x} (“${st}”) is also correct, and it was left out.`);
      }
      if (parts.length) return parts.join(" ");
    }
  }

  // Numbers: say how the wrong value relates to the right one.
  const x = numberOf(chosen);
  const y = numberOf(key);
  if (x !== null && y !== null && y !== 0) {
    const r = x / y;
    const line = close(r, 2)
      ? bn ? "এটা সঠিক মানের দ্বিগুণ। কোথাও ½ বাদ পড়েছে বা ২ দিয়ে দুবার গুণ হয়েছে কি না দেখো।" : "That's double the right value. Check for a missing ½ or a factor of 2 used twice."
      : close(r, 0.5)
        ? bn ? "এটা সঠিক মানের অর্ধেক। কোথাও ২ দিয়ে ভাগ বেশি হয়েছে বা ½ অকারণে বসেছে কি না দেখো।" : "That's half the right value. Check for an extra divide by 2 or a ½ that doesn't belong."
        : close(r, 10) || close(r, 0.1) || close(r, 100) || close(r, 0.01) || close(r, 1000) || close(r, 0.001)
          ? bn ? "অঙ্কগুলো ঠিক আছে, কিন্তু দশের ঘাতে গোলমাল। এককের রূপান্তর (cm→m, g→kg, ms→s) আবার দেখো।" : "The digits are right but the power of ten is off. Check the unit conversion (cm→m, g→kg, ms→s)."
          : close(r, -1)
            ? bn ? "মান ঠিক, চিহ্ন উল্টো। দিক বা চিহ্নের নিয়মটা আবার দেখো।" : "Right size, wrong sign. Check the direction or the sign rule."
            : close(x * y, 1)
              ? bn ? "এটা সঠিক মানের উল্টো (১/মান)। সূত্রে কোনটা লবে আর কোনটা হরে বসবে, দেখো।" : "That's the reciprocal of the right value. Check which quantity goes on top in the formula."
              : null;
    if (line) return line;
  }

  const first = q.explanation.split(/(?<=[।.!?])\s+/)[0];
  return bn ? `সঠিক উত্তর “${key}”, “${chosen}” নয়। ${first}` : `The answer is “${key}”, not “${chosen}”. ${first}`;
}

export { romanLabel };
