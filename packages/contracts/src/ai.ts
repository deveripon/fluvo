import type { ID, ISODateTime, Locale } from "./common";

export type TutorRole = "student" | "tutor" | "system";

export interface TutorMessage {
  id: ID;
  role: TutorRole;
  text: string;
  at: ISODateTime;
  /** Where the answer came from (TUT-04): question, explanation, concept card. */
  grounding?: { kind: "question" | "explanation" | "concept"; id: ID }[];
  /** Arithmetic checked by code before showing (TUT-06). */
  checked?: { expression: string; result: string }[];
  refused?: boolean;
  /** Nothing in our checked material matched, so the tutor said so instead of guessing (TUT-04). */
  unsure?: boolean;
  /** Sent to staff review: a refusal or a student who seemed upset (TUT-05). */
  flagged?: boolean;
  /** The student has tried twice in Socratic mode; the full solution may be offered (TUT-02). */
  offerSolution?: boolean;
}

export interface TutorThread {
  id: ID;
  questionId?: ID;
  locale: Locale;
  socratic: boolean;
  messages: TutorMessage[];
  usedToday: number;
  dailyLimit: number;
}

export interface PhotoDoubtResult {
  ocrText: string;
  matchedQuestionId?: ID;
  confidence: number;
  steps?: string[];
}

export interface CoachMessage {
  id: ID;
  weekOf: string;
  headline: string;
  body: string;
  actions: { label: string; href: string }[];
}
