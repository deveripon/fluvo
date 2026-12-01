/** Interactive drill kinds. Kept out of the client player so server routes can read them. */
export const DRILL_KINDS = ["mix", "meaning", "blank", "type", "listen", "build", "translate", "speak"] as const;
export type DrillKind = (typeof DRILL_KINDS)[number];
