/**
 * The Words list filters. No "use client": the /words page reads `?f=` on the server with
 * parseFilter, and the list itself uses the same list.
 */
export type Filter = "all" | "words" | "sentences" | "due" | "hard" | "new" | "learned" | "mastered";

export const FILTERS: Filter[] = ["all", "words", "sentences", "learned", "due", "hard", "new", "mastered"];

/** Reads `?f=` so other screens can open the list on one filter, such as Learned. */
export const parseFilter = (v?: string): Filter => (FILTERS.includes(v as Filter) ? (v as Filter) : "all");
