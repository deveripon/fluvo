import type { Question } from "@plusmcq/contracts";
import { QUESTIONS, stemSetById } from "@/data/questions";
import { CONCEPTS } from "@/data/concepts";
import { words, within1 } from "./bn-fold";

/**
 * Matching free text to the verified bank (TUT-04, PHO-02). Words are weighted by how rare they are
 * in the bank, so "কত", "কোন", "what" count for little and "ত্বরণ", "acceleration" count for a lot.
 * With the backend this is an embedding search; the bar below which nothing is claimed stays.
 */

type Doc = { id: string; words: Set<string> };

/** Same word with a typo, or with a Bangla case ending (-এ, -ের, -টি, -ই) or English plural added. */
function near(a: string, b: string) {
  if (a.length >= 4 && within1(a, b)) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 3 && long.length - short.length <= 3 && long.startsWith(short);
}
const cache = new Map<string, { docs: Doc[]; idf: Map<string, number> }>();

function index(kind: "questions" | "concepts", version: "bn" | "en") {
  const key = `${kind}-${version}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const docs: Doc[] =
    kind === "questions"
      ? QUESTIONS.filter((q) => q.verified && q.version === version).map((q) => ({ id: q.id, words: new Set(words(`${q.stemSetId ? (stemSetById.get(q.stemSetId)?.passage ?? "") : ""} ${q.stem} ${(q.statements ?? []).join(" ")}`)) }))
      : CONCEPTS.map((c) => ({ id: c.id, words: new Set(words(`${c.title[version]} ${c.body[version]}`)) }));
  const df = new Map<string, number>();
  for (const d of docs) for (const w of d.words) df.set(w, (df.get(w) ?? 0) + 1);
  const idf = new Map([...df].map(([w, n]) => [w, Math.log(1 + docs.length / n)]));
  const built = { docs, idf };
  cache.set(key, built);
  return built;
}

function rank(text: string, kind: "questions" | "concepts", version: "bn" | "en") {
  const { docs, idf } = index(kind, version);
  const unseen = Math.log(1 + docs.length);
  const asked = [...new Set(words(text))];
  const weight = (w: string) => idf.get(w) ?? unseen * 0.5;
  const total = asked.reduce((n, w) => n + weight(w), 0);
  let best = { id: "", score: 0, hits: 0 };
  for (const d of docs) {
    let got = 0;
    let hits = 0;
    for (const w of asked) {
      if (d.words.has(w) || [...d.words].some((t) => near(w, t))) {
        got += weight(w);
        hits++;
      }
    }
    const score = total ? got / total : 0;
    if (score > best.score) best = { id: d.id, score, hits };
  }
  return best;
}

export function bestQuestion(text: string, version: "bn" | "en"): { id: string; score: number; hits: number } {
  return rank(text, "questions", version);
}
export function bestConcept(text: string, version: "bn" | "en"): { id: string; score: number; hits: number } {
  return rank(text, "concepts", version);
}
export const versionOf = (text: string): "bn" | "en" => (/[ঀ-৿]/.test(text) ? "bn" : "en");
export type { Question };
