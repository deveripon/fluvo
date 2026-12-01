"use server";

import type { Bilingual, Question } from "@plusmcq/contracts";
import { questionById } from "@/data/questions";
import { CONCEPTS } from "@/data/concepts";
import { topicById } from "@/data/syllabus";
import { bestConcept, bestQuestion } from "@/lib/bank-match";

export interface Grounding {
  question?: Pick<Question, "id" | "stem" | "options" | "answer" | "explanation" | "hint" | "conceptCardId" | "version">;
  concept?: { id: string; title: Bilingual; body: Bilingual; formula?: string };
  topic?: Bilingual;
  score: number;
}

export async function groundTutor(text: string, version: "bn" | "en"): Promise<Grounding | null> {
  const qb = bestQuestion(text, version);
  const cb = bestConcept(text, version);
  const qOk = qb.score >= 0.6 && qb.hits >= 2;
  const cOk = cb.score >= 0.6 && cb.hits >= 2;
  if (!qOk && !cOk) return null;
  const q = qOk ? questionById.get(qb.id) : undefined;
  const card = q?.conceptCardId ? CONCEPTS.find((c) => c.id === q.conceptCardId) : cOk ? CONCEPTS.find((c) => c.id === cb.id) : undefined;
  return {
    question: q && { id: q.id, stem: q.stem, options: q.options, answer: q.answer, explanation: q.explanation, hint: q.hint, conceptCardId: q.conceptCardId, version: q.version },
    concept: card && { id: card.id, title: card.title, body: card.body, formula: card.formula },
    topic: card ? topicById.get(card.topicId)?.name : q ? topicById.get(q.topicId)?.name : undefined,
    score: Math.max(qb.score, cb.score),
  };
}
