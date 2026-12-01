import type { Bilingual, ID, ISODateTime } from "./common";
import type { Difficulty, QuestionTag } from "./question";

export type ReviewStage = "draft" | "in-review" | "changes-requested" | "verified" | "retired";

export interface ReviewItem {
  id: ID;
  questionId: ID;
  stage: ReviewStage;
  authorId: ID;
  reviewerId?: ID;
  source: "manual" | "ai" | "import";
  submittedAt: ISODateTime;
  dueAt: ISODateTime;
  keyCheck?: { agrees: boolean; model: string; confidence: number };
  comments: { by: ID; at: ISODateTime; text: string }[];
}

export interface StaffMember {
  id: ID;
  name: string;
  avatarSeed: string;
  role: "content-lead" | "reviewer" | "author" | "support" | "admin";
  subjects: string[];
  approved: number;
  pending: number;
}

export interface ItemStats {
  questionId: ID;
  answers: number;
  pCorrect: number;
  discrimination: number;
  optionShare: [number, number, number, number];
  medianMs: number;
  authorDifficulty: Difficulty;
  measuredRating: number;
  reports: number;
  suspiciousKey: boolean;
}

export interface CoverageCell {
  topicId: ID;
  tag: QuestionTag;
  count: number;
  target: number;
}

export interface ImportJob {
  id: ID;
  kind: "excel" | "word" | "scan";
  fileName: string;
  rows: number;
  ok: number;
  warnings: number;
  errors: number;
  status: "validating" | "ready" | "imported" | "failed";
  createdAt: ISODateTime;
}

export interface AuditEntry {
  id: ID;
  at: ISODateTime;
  actor: string;
  action: string;
  target: string;
  ip: string;
}

/** Student and teacher reports, grouped per question (RVW-02). */
export interface CorrectionItem {
  questionId: ID;
  reason: "wrong-key" | "typo" | "outside-syllabus" | "figure";
  reports: number;
  firstAt: ISODateTime;
  sample: string;
}

/** An uploaded figure or cover, stored as WebP (MED-01). */
export interface MediaAsset {
  id: ID;
  name: string;
  src: string;
  kind: "figure" | "cover" | "photo";
  usedBy: number;
  width: number;
  height: number;
  at: ISODateTime;
}

/** A curriculum edition; the short syllabus is an overlay edition (VER-02, VER-03). */
export interface SyllabusEdition {
  id: ID;
  name: Bilingual;
  validFrom: string;
  current: boolean;
  short?: boolean;
  questions: number;
  moved?: number;
  retired?: number;
}

/** One row of an import's validation report (IMP-01…04). */
export interface ImportIssue {
  row: number;
  level: "warning" | "error";
  text: Bilingual;
  latex?: string;
}

/** A question drafted by the generator; always labelled AI and sent to review (AIG-01…05). */
export interface GeneratedDraft {
  id: ID;
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  keyCheck: { agrees: boolean; confidence: number };
  distractorWhy: [string, string, string, string];
}
