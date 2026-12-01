"use server";

import type { Question, StemSet } from "@plusmcq/contracts";
import { questionById, stemSetById } from "@/data/questions";
import { bestQuestion, versionOf } from "@/lib/bank-match";

/**
 * PHO-02: the text read from a photo is matched against the verified bank before anything is
 * generated; only a confident match is shown as "found in our bank".
 */
export async function matchPhoto(text: string): Promise<{ question: Question; stemSet?: StemSet; score: number } | null> {
  const best = bestQuestion(text, versionOf(text));
  const q = questionById.get(best.id);
  if (!q || best.score < 0.6 || best.hits < 3) return null;
  return { question: q, stemSet: q.stemSetId ? stemSetById.get(q.stemSetId) : undefined, score: Math.min(0.99, best.score) };
}
