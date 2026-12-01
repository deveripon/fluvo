"use server";

import type { Question } from "@plusmcq/contracts";
import { QUESTIONS, questionById } from "@/data/questions";
import { conceptById } from "@/data/concepts";
import { fold, within1 } from "@/lib/bn-fold";

/**
 * AIX-02: a simpler version of an explanation, written once and cached. The prototype builds it
 * from the topic's concept card and the explanation's first sentence; with the backend the LLM
 * writes it, a teacher spot-checks a sample, and every student then gets the cached copy.
 */
export async function simplerExplanation(questionId: string): Promise<string | null> {
  const q = questionById.get(questionId);
  if (!q) return null;
  if (q.simpler) return q.simpler;
  const concept = q.conceptCardId ? conceptById.get(q.conceptCardId) : undefined;
  const bn = q.version === "bn";
  const first = q.explanation.split(/(?<=[।.!?])\s+/)[0];
  const option = q.options[q.answer].text;
  const idea = concept ? (bn ? concept.body.bn : concept.body.en).split(/(?<=[।.!?])\s+/)[0] : "";
  await new Promise((r) => setTimeout(r, 700));
  return bn ? `${idea ? `মূল কথা: ${idea} ` : ""}তাই উত্তর “${option}”। ${first}` : `${idea ? `The key idea: ${idea} ` : ""}That is why the answer is “${option}”. ${first}`;
}

/** Questions by id for screens built from what is saved on the phone (mistakes, bookmarks, review). */
export async function questionsByIds(ids: string[]): Promise<Question[]> {
  return ids.slice(0, 400).map((id) => questionById.get(id)).filter((q): q is Question => Boolean(q));
}

/* ---------------- Search (SRC-01) ---------------- */

export interface SearchFilters {
  text: string;
  subjectIds?: string[];
  board?: string;
  year?: number;
  version?: "bn" | "en";
}

export async function searchQuestions(f: SearchFilters): Promise<{ total: number; questions: Question[] }> {
  const words = fold(f.text).split(/[\s,।?!.]+/).filter(Boolean);
  if (!words.length && !f.board && !f.year) return { total: 0, questions: [] };
  const hits = QUESTIONS.filter((q) => {
    if (!q.verified) return false;
    if (f.version && q.version !== f.version) return false;
    if (f.subjectIds?.length && !f.subjectIds.includes(q.subjectId)) return false;
    if (f.board && q.board?.board !== f.board) return false;
    if (f.year && q.board?.year !== f.year) return false;
    if (!words.length) return true;
    const hay = fold([q.stem, ...(q.statements ?? []), ...q.options.map((o) => o.text), q.explanation].join(" "));
    const tokens = hay.split(/[\s,।?!.()“”"'$\\{}]+/);
    return words.every((w) => hay.includes(w) || (w.length >= 4 && tokens.some((t) => within1(w, t))));
  });
  return { total: hits.length, questions: hits.slice(0, 50) };
}
