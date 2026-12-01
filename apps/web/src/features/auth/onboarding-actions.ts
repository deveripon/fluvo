"use server";

import type { ClassLevel, Group, MasteryLevel, Question, Version } from "@plusmcq/contracts";
import { QUESTIONS } from "@/data/questions";
import { chaptersOf } from "@/data/syllabus";
import { subjectsForStudent } from "@/data/subjects";

/**
 * Question sets for sign-up. They run on the server so the phone never downloads the bank;
 * with the NestJS backend these become GET /v1/onboarding/placement and /warmup.
 */

const live = (version: Version) => QUESTIONS.filter((q) => q.verified && q.version === version && !q.stemSetId);
const RANK = { medium: 0, easy: 1, hard: 2 } as const;

export interface PlacementSubject {
  id: string;
  available: number;
}

/** Subjects the student can be placed in, with how many questions each quiz will have. */
export async function placementSubjects(classLevel: ClassLevel, group: Group, version: Version, optionalSubjectId?: string): Promise<PlacementSubject[]> {
  const pool = live(version);
  const list = subjectsForStudent(classLevel, classLevel >= 9 ? group : "general");
  const ordered = optionalSubjectId ? [...list.filter((s) => s.id !== optionalSubjectId), ...list.filter((s) => s.id === optionalSubjectId)] : list;
  return ordered
    .map((s) => ({ id: s.id, available: Math.min(10, pool.filter((q) => q.subjectId === s.id).length) }))
    .filter((s) => s.available >= 3);
}

/** ONB-03: up to ten questions per subject, spread over its chapters in textbook order. */
export async function placementQuiz(subjectId: string, version: Version): Promise<Question[]> {
  const pool = live(version).filter((q) => q.subjectId === subjectId);
  const byChapter = chaptersOf(subjectId).map((ch) => pool.filter((q) => q.chapterId === ch.id).sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty]));
  const out: Question[] = [];
  for (let round = 0; out.length < 10 && byChapter.some((l) => l.length > round); round++) {
    for (const list of byChapter) if (list[round] && out.length < 10) out.push(list[round]);
  }
  return out;
}

/**
 * ONB-06: five easy questions from the student's own chapter. That is the first chapter the
 * placement found shaky, or the first chapter of their first subject; the rest of the subject
 * tops the set up when a chapter has fewer than five.
 */
export async function warmupSet(classLevel: ClassLevel, group: Group, version: Version, placement: Record<string, MasteryLevel>): Promise<{ chapterId: string; questions: Question[] }> {
  const pool = live(version);
  const subjects = subjectsForStudent(classLevel, classLevel >= 9 ? group : "general").filter((s) => pool.some((q) => q.subjectId === s.id));
  const shaky = Object.entries(placement).find(([, level]) => level === "attempted" || level === "familiar")?.[0];
  const chapterId =
    (shaky && pool.some((q) => q.chapterId === shaky) ? shaky : undefined) ??
    subjects.flatMap((s) => chaptersOf(s.id)).find((ch) => pool.some((q) => q.chapterId === ch.id))?.id ??
    "";
  const subjectId = pool.find((q) => q.chapterId === chapterId)?.subjectId;
  const EASY = { easy: 0, medium: 1, hard: 2 } as const;
  const easyFirst = (a: Question, b: Question) => EASY[a.difficulty] - EASY[b.difficulty];
  const inChapter = pool.filter((q) => q.chapterId === chapterId).sort(easyFirst);
  const rest = pool.filter((q) => q.subjectId === subjectId && q.chapterId !== chapterId).sort(easyFirst);
  return { chapterId, questions: [...inChapter, ...rest].slice(0, 5) };
}
