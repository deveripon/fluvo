import type { Question } from "@plusmcq/contracts";
import { seeded } from "@/lib/random";

/** Options that only make sense in their printed place: "all of the above", "none", "both", "i and ii". */
const FIXED = /সবগুলো|সবকটি|সবকয়টি|উপরের সব|কোনোটিই নয়|কোনটিই নয়|উভয়|ওপরের সব|all of the above|none of the above|both|neither/i;

/**
 * QST-01: a per-student order for a question's options. Multiple-completion questions keep their
 * order (their options are combinations of i, ii, iii), and so do "all of the above" style options.
 */
export function optionOrderFor(q: Question, seed: string): number[] {
  const identity = [0, 1, 2, 3];
  if (q.format === "multiple-completion" || q.statements) return identity;
  const fixed = q.options.map((o, i) => (FIXED.test(o.text) ? i : -1)).filter((i) => i >= 0);
  const movable = identity.filter((i) => !fixed.includes(i));
  const shuffled = seeded(`${seed}:${q.id}`).shuffle(movable);
  let k = 0;
  return identity.map((i) => (fixed.includes(i) ? i : shuffled[k++]));
}
