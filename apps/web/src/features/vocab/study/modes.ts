/** Study session kinds. Kept out of the client player so server routes can read them. */
export const STUDY_MODES = ["new", "review", "hard", "day", "quick", "verbs", "word"] as const;
export type StudyMode = (typeof STUDY_MODES)[number];
