import type { Bilingual, ID, ISODateTime } from "./common";
import type { ClassLevel } from "./syllabus";

export type ExamKind = "model" | "custom" | "final" | "live" | "board-paper" | "school-paper" | "scholarship" | "batch";
export type LiveStatus = "upcoming" | "lobby" | "running" | "scoring" | "published";

export interface ExamBlueprint {
  subjectIds: ID[];
  chapterIds: ID[];
  count: number;
  minutes: number;
  negativeMarking: number;
  difficultyMix: { easy: number; medium: number; hard: number };
}

export interface Exam {
  id: ID;
  kind: ExamKind;
  title: Bilingual;
  classLevel: ClassLevel;
  subjectIds: ID[];
  questionIds: ID[];
  minutes: number;
  marksPerQuestion: number;
  negativeMarking: number;
  createdAt: ISODateTime;
}

export interface LiveExam extends Exam {
  kind: "live" | "scholarship";
  startsAt: ISODateTime;
  lateJoinMinutes: number;
  registered: number;
  status: LiveStatus;
  free: boolean;
  sponsor?: string;
}

export interface ExamResult {
  examId: ID;
  score: number;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  timeTakenSec: number;
  percentile?: number;
  rank?: { national: number; district: number; school: number; of: number };
  predictedGrade?: "A+" | "A" | "A-" | "B" | "C" | "D" | "F";
  answers: { questionId: ID; choice: number | null; correct: boolean; ms: number }[];
  flaggedForReview?: boolean;
}

export interface MeritEntry {
  rank: number;
  displayName: string;
  avatarSeed: string;
  schoolId?: ID;
  districtId: ID;
  score: number;
  timeSec: number;
  isYou?: boolean;
}

export interface IntegrityEvent {
  at: ISODateTime;
  kind: "tab-hidden" | "tab-visible" | "second-device" | "copy" | "fullscreen-exit";
}
