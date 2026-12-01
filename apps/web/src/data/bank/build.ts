import type { Board, Difficulty, Question, QuestionTag, Version } from "@plusmcq/contracts";

/**
 * Authoring helpers for the question bank. An item carries its Bangla text and, where the subject
 * is taught in both versions, its English text; the builder turns each into a Question per version.
 */

export interface Text {
  stem: string;
  options: [string, string, string, string];
  explanation: string;
  statements?: string[];
  hint?: string;
  trap?: string;
  simpler?: string;
  notes?: Partial<Record<0 | 1 | 2 | 3, string>>;
}

export interface Item {
  id: string;
  topic: string;
  answer: 0 | 1 | 2 | 3;
  difficulty: Difficulty;
  tag: QuestionTag;
  bn: Text;
  en?: Text;
  board?: [Board, number];
  school?: [string, number];
  figure?: string;
}

const BASE_RATING: Record<Difficulty, number> = { easy: 1100, medium: 1350, hard: 1600 };

export function make(item: Item, version: Version, text: Text, id = item.id): Question {
  const parts = item.topic.split("-");
  const chapterId = parts.slice(0, -1).join("-");
  const subjectId = chapterId.replace(/-ch\d+$/, "");
  return {
    id,
    topicId: item.topic,
    chapterId,
    subjectId,
    version,
    format: text.statements ? "multiple-completion" : "single",
    stem: text.stem,
    statements: text.statements,
    options: text.options.map((t, i) => ({ text: t, note: text.notes?.[i as 0 | 1 | 2 | 3] })) as Question["options"],
    answer: item.answer,
    explanation: text.explanation,
    simpler: text.simpler,
    hint: text.hint,
    trap: text.trap,
    difficulty: item.difficulty,
    tag: item.tag,
    source: "manual",
    verified: true,
    board: item.board ? { board: item.board[0], year: item.board[1] } : undefined,
    school: item.school ? { schoolId: item.school[0], year: item.school[1] } : undefined,
    conceptCardId: `cc-${item.topic}`,
    figure: item.figure,
    rating: BASE_RATING[item.difficulty],
    versionNo: 1,
  };
}

/** Bangla-version question, plus an English-version twin when the item has English text. */
export function bilingual(items: Item[]): Question[] {
  return items.flatMap((it) => (it.en ? [make(it, "bn", it.bn), make(it, "en", it.en, `${it.id}-en`)] : [make(it, "bn", it.bn)]));
}

/** Language subjects (Bangla, English) read the same in both versions. */
export function shared(items: Item[]): Question[] {
  return items.flatMap((it) => [make(it, "bn", it.bn), make(it, "en", it.bn, `${it.id}-en`)]);
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/** Writes a number for the version: Bangla digits in the Bangla version. */
export function num(n: number | string, v: Version): string {
  const s = String(n);
  return v === "bn" ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : s;
}

/** Puts the right answer at a fixed slot among three distinct distractors. */
export function arrange<T>(right: T, wrong: T[], slot: number): { options: T[]; answer: 0 | 1 | 2 | 3 } {
  const distinct = wrong.filter((w, i) => w !== right && wrong.indexOf(w) === i).slice(0, 3);
  const options = [...distinct];
  options.splice(slot % 4, 0, right);
  return { options: options.slice(0, 4), answer: (slot % 4) as 0 | 1 | 2 | 3 };
}
