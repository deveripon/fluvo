import type { studyCopy } from "./copy";

/** Study session kinds. Kept out of the client player so server routes can read them. */
export const STUDY_MODES = ["new", "review", "hard", "day", "quick", "verbs", "word"] as const;
export type StudyMode = (typeof STUDY_MODES)[number];

/** The copy key of each mode's title, shared by the player and Today's resume card. */
export const TITLE: Record<StudyMode, keyof typeof studyCopy> = {
  new: "titleNew",
  review: "titleReview",
  hard: "titleHard",
  day: "titleDay",
  quick: "titleQuick",
  verbs: "titleVerbs",
  word: "titleWord",
};
