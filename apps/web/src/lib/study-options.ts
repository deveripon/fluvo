import type { ClassLevel, ExamGoal, Group } from "@plusmcq/contracts";

/** The 4th-subject choices NCTB gives each group (SYL-05). Business Studies' choices are not in the bank yet. */
export function optionalChoices(cls: ClassLevel | null, group: Group): string[] {
  if (!cls || cls < 9) return [];
  const hsc = cls >= 11;
  if (group === "science") return hsc ? ["hsc-higher-math", "hsc-biology"] : ["c910-higher-math", "c910-biology"];
  if (group === "humanities") return hsc ? ["hsc-geography", "hsc-economics", "hsc-civics"] : ["c910-geography", "c910-economics"];
  return [];
}

/** The exam goals that make sense for a class (ONB-02). */
export const goalsFor = (cls: ClassLevel): ExamGoal[] => (cls === 5 ? ["scholarship-5", "term"] : cls === 8 ? ["scholarship-8", "term"] : cls >= 11 ? ["hsc", "term"] : cls >= 9 ? ["ssc", "term"] : ["term"]);
