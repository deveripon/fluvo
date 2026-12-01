import type { Exam, ExamResult, Question } from "@plusmcq/contracts";
import { predictGrade } from "@/data/exams";

export interface ChapterBreakdown {
  chapterId: string;
  total: number;
  correct: number;
}

/** Scores an answer sheet the way the board does: +marks for right, −negative for wrong, 0 for blank. */
export function scoreExam(exam: Exam, questions: Question[], answers: Record<string, { choice: number | null; ms: number }>, timeTakenSec: number): ExamResult {
  const rows = questions.map((q) => {
    const a = answers[q.id];
    const choice = a?.choice ?? null;
    return { questionId: q.id, choice, correct: choice === q.answer, ms: a?.ms ?? 0 };
  });
  const correct = rows.filter((r) => r.correct).length;
  const skipped = rows.filter((r) => r.choice === null).length;
  const wrong = rows.length - correct - skipped;
  const score = Math.max(0, correct * exam.marksPerQuestion - wrong * exam.negativeMarking);
  const total = rows.length * exam.marksPerQuestion;
  return { examId: exam.id, score, total, correct, wrong, skipped, timeTakenSec, answers: rows, predictedGrade: predictGrade(total ? score / total : 0) };
}

export function breakdownByChapter(questions: Question[], result: ExamResult): ChapterBreakdown[] {
  const map = new Map<string, ChapterBreakdown>();
  for (const q of questions) {
    const row = map.get(q.chapterId) ?? { chapterId: q.chapterId, total: 0, correct: 0 };
    row.total++;
    if (result.answers.find((a) => a.questionId === q.id)?.correct) row.correct++;
    map.set(q.chapterId, row);
  }
  return [...map.values()].sort((a, b) => a.correct / a.total - b.correct / b.total);
}
