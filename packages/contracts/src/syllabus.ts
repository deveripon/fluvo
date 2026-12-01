import type { Bilingual, ID } from "./common";

export type ClassLevel = 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type Group = "science" | "business" | "humanities" | "general";
/** Bangla-medium or English-version curriculum. */
export type Version = "bn" | "en";
export type ExamGoal = "term" | "ssc" | "hsc" | "scholarship-5" | "scholarship-8";

/** Khan-style mastery steps (ADR-009). */
export type MasteryLevel = "not-started" | "attempted" | "familiar" | "proficient" | "mastered";

export interface Edition {
  id: ID;
  name: Bilingual;
  validFrom: string;
  current: boolean;
}

export interface Subject {
  id: ID;
  slug: string;
  name: Bilingual;
  /** "Physics" for science, null when the subject is compulsory for every group. */
  groups: Group[] | "all";
  classes: ClassLevel[];
  paper?: 1 | 2;
  /** Real NCTB textbook cover, served from /covers. */
  cover?: string;
  coverEn?: string;
  /** MCQ marks in the SSC/HSC paper (25 with practicals, 30 without). */
  mcqMarks: number;
  tone: "brand" | "marigold" | "coral" | "lagoon" | "rose" | "neutral";
  icon: string;
}

export interface Chapter {
  id: ID;
  subjectId: ID;
  number: number;
  name: Bilingual;
  /** Recap written by the content team (SYL-07). */
  summary?: Bilingual;
  formulas?: string[];
}

export interface Topic {
  id: ID;
  chapterId: ID;
  name: Bilingual;
  conceptCardId?: ID;
}

export interface ConceptCard {
  id: ID;
  topicId: ID;
  title: Bilingual;
  body: Bilingual;
  formula?: string;
  /** Optional short video for the hardest concepts (WRL-05). */
  videoMinutes?: number;
}
