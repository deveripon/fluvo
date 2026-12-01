import "server-only";
import type { Board, Exam, Question, StemSet } from "@plusmcq/contracts";
import { api } from "@/services";

type Search = Record<string, string | string[] | undefined>;

/**
 * SYL-04: a paper is set once, in Bangla; an English-version student sits the same paper in
 * English, question for question, wherever the English twin exists.
 */
export async function inVersion(questions: Question[], version: "bn" | "en"): Promise<Question[]> {
  if (version === "bn") return questions;
  const twins = new Map((await api.questions.byIds(questions.map((q) => `${q.id}-en`))).map((q) => [q.id.replace(/-en$/, ""), q]));
  return questions.map((q) => twins.get(q.id) ?? q);
}
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/**
 * Turns an exam id into a paper. Model, final and live exams come from the API;
 * board papers (bp-board-year-subject) and custom exams (?s=…&n=…) are assembled on request.
 */
export async function resolveExam(id: string, sp: Search = {}): Promise<{ exam: Exam; questions: Question[]; stemSets: StemSet[] } | null> {
  let exam: Exam | undefined;
  if (id === "custom" && one(sp.ids)) {
    // A mini test from a fixed list, such as one chapter's mistakes (REV-04).
    const questions = await api.questions.byIds(one(sp.ids)!.split(",").slice(0, 60));
    const title = one(sp.title);
    exam = {
      id: "custom",
      kind: "custom",
      title: title ? { bn: title, en: title } : { bn: "মিনি টেস্ট", en: "Mini test" },
      classLevel: 9,
      subjectIds: Array.from(new Set(questions.map((q) => q.subjectId))),
      questionIds: questions.map((q) => q.id),
      minutes: Number(one(sp.m)) || Math.max(5, questions.length),
      marksPerQuestion: 1,
      negativeMarking: 0,
      createdAt: new Date().toISOString(),
    };
    return { exam, questions, stemSets: [] };
  }
  if (id === "custom") {
    const n = Math.min(60, Math.max(5, Number(one(sp.n)) || 25));
    const set = await api.questions.practiceSet({
      mode: "custom",
      count: n,
      subjectIds: one(sp.s)?.split(","),
      chapterIds: one(sp.c)?.split(","),
      difficulty: one(sp.d)?.split(",") as ("easy" | "medium" | "hard")[] | undefined,
    });
    exam = {
      id: "custom",
      kind: "custom",
      title: { bn: "নিজের বানানো পরীক্ষা", en: "Your custom exam" },
      classLevel: 9,
      subjectIds: one(sp.s)?.split(",") ?? [],
      questionIds: set.questions.map((q) => q.id),
      minutes: Number(one(sp.m)) || n,
      marksPerQuestion: 1,
      negativeMarking: Number(one(sp.neg)) || 0,
      createdAt: new Date().toISOString(),
    };
    return { exam, questions: set.questions, stemSets: set.stemSets };
  }
  if (id.startsWith("bp-")) {
    const [, board, year, ...rest] = id.split("-");
    exam = await api.exams.boardPaper(board as Board, Number(year), rest.join("-"));
  } else {
    exam = await api.exams.exam(id);
  }
  if (!exam) return null;
  const questions = await api.questions.byIds(exam.questionIds);
  const stemSets = await api.questions.stemSets(Array.from(new Set(questions.map((q) => q.stemSetId).filter(Boolean))) as string[]);
  return { exam, questions, stemSets };
}
