import type { ID, ISODateTime, Locale } from "./common";
import type { Version } from "./syllabus";

/** Board formats (ADR-005): single answer, multiple completion (i, ii, iii), stem-based set. */
export type QuestionFormat = "single" | "multiple-completion" | "stem";
export type Difficulty = "easy" | "medium" | "hard";
/** The tag the MCQ Software Model marks "very important". */
export type QuestionTag = "conceptual" | "formula" | "memory" | "tricky";
export type QuestionSource = "manual" | "ai";
export type Board =
  | "dhaka" | "rajshahi" | "cumilla" | "jashore" | "chattogram"
  | "barishal" | "sylhet" | "dinajpur" | "mymensingh" | "madrasah" | "technical";

export interface QuestionOption {
  /** Plain text or text with inline $LaTeX$. */
  text: string;
  /** Why this option is wrong (AIX-03), written or AI-drafted and reviewed. */
  note?: string;
}

export interface Question {
  id: ID;
  topicId: ID;
  chapterId: ID;
  subjectId: ID;
  version: Version;
  format: QuestionFormat;
  /** Shared passage for stem-based sets (অভিন্ন তথ্যভিত্তিক). */
  stemSetId?: ID;
  stem: string;
  /** Statements i, ii, iii for multiple-completion questions. */
  statements?: string[];
  options: [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  simpler?: string;
  hint?: string;
  trap?: string;
  difficulty: Difficulty;
  tag: QuestionTag;
  source: QuestionSource;
  verified: boolean;
  board?: { board: Board; year: number };
  school?: { schoolId: ID; year: number };
  conceptCardId?: ID;
  figure?: string;
  /** Measured difficulty (QAL-03): Elo rating starting from the author's label. */
  rating?: number;
  versionNo: number;
}

export interface StemSet {
  id: ID;
  passage: string;
  figure?: string;
  questionIds: ID[];
}

export interface Attempt {
  id: ID;
  questionId: ID;
  versionNo: number;
  choice: number | null;
  correct: boolean;
  ms: number;
  mode: string;
  at: ISODateTime;
}

export type ProblemReportReason = "wrong-key" | "typo" | "figure" | "outside-syllabus" | "other";

export interface ProblemReport {
  id: ID;
  questionId: ID;
  reason: ProblemReportReason;
  note?: string;
  studentChoice: number | null;
  at: ISODateTime;
  status: "open" | "fixed" | "rejected";
}

export interface ExplainRequest {
  questionId: ID;
  choice: number | null;
  locale: Locale;
}
