import type { Board, Difficulty, QuestionTag } from "@plusmcq/contracts";
import type { Item, Text } from "./build";

type Four = [string, string, string, string];
type Lang = [stem: string, options: Four, explanation: string];
type Extra = { trap?: [string, string?]; hint?: [string, string?]; board?: [Board, number]; school?: [string, number]; simpler?: [string, string?]; notes?: [Partial<Record<0 | 1 | 2 | 3, string>>, Partial<Record<0 | 1 | 2 | 3, string>>?]; statements?: [string[], string[]?] };

/** Compact authoring: one line per question, Bangla first, English second when the subject has it. */
export function b(id: string, topic: string, answer: 0 | 1 | 2 | 3, difficulty: Difficulty, tag: QuestionTag, bn: Lang, en?: Lang, x: Extra = {}): Item {
  const text = (l: Lang, i: 0 | 1): Text => ({
    stem: l[0],
    options: l[1],
    explanation: l[2],
    trap: x.trap?.[i],
    hint: x.hint?.[i],
    simpler: x.simpler?.[i],
    notes: x.notes?.[i],
    statements: x.statements?.[i],
  });
  return { id, topic, answer, difficulty, tag, bn: text(bn, 0), en: en ? text(en, 1) : undefined, board: x.board, school: x.school };
}
