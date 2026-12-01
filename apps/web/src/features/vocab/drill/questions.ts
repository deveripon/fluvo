import type { SentenceRef, WordRef } from "@/lib/vocab";
import type { DrillKind } from "./kinds";

/**
 * Pure question building for the drill player: no React, no store, no browser. Randomness comes in
 * through `rng`, so a seeded generator makes every round reproducible in tests.
 */

export type Rng = () => number;
export type QuestionKind = Exclude<DrillKind, "mix">;

/** A small seeded generator (mulberry32). */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---------- Items ---------- */

export type DrillItem = { type: "word"; id: string; word: WordRef } | { type: "sentence"; id: string; sentence: SentenceRef };

export const wordItem = (word: WordRef): DrillItem => ({ type: "word", id: word.id, word });
export const sentenceItem = (sentence: SentenceRef): DrillItem => ({ type: "sentence", id: sentence.id, sentence });

export interface Pool {
  words: readonly WordRef[];
  sentences: readonly SentenceRef[];
}

/** What the explanation panel shows after any answer. */
export interface Explain {
  en: string;
  bn: string;
  forms?: string;
  example?: string;
  exampleBn?: string;
  note?: string;
  /** What Listen reads for the item itself. */
  say: string;
}

interface Base {
  key: string;
  itemId: string;
  emoji: string;
  explain: Explain;
  /** The right answer written out, for the "not quite" panel. */
  answerText: string;
}

export interface ChoiceQuestion extends Base {
  kind: "meaning" | "blank" | "listen";
  /** meaning: the word; listen: what is spoken; blank: the sentence around the gap. */
  prompt: string;
  before?: string;
  after?: string;
  say: string;
  choices: string[];
  answer: number;
}

export interface TypeQuestion extends Base {
  kind: "type";
  /** The Bangla meaning. */
  prompt: string;
  target: string;
  /** "c _ _ _ _ _ _" */
  hint: string;
}

export interface Chip {
  id: string;
  text: string;
}

export interface ChipsQuestion extends Base {
  kind: "build" | "translate";
  /** The Bangla sentence. */
  prompt: string;
  target: string[];
  chips: Chip[];
  say: string;
}

export interface SpeakQuestion extends Base {
  kind: "speak";
  target: string;
  bn: string;
  say: string;
}

export type Question = ChoiceQuestion | TypeQuestion | ChipsQuestion | SpeakQuestion;

/* ---------- Text helpers ---------- */

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const lower = (s: string) => s.toLocaleLowerCase("en");

/** Splits "begin – began – begun" into its forms. */
export function formsOf(word: Pick<WordRef, "en" | "forms">): string[] {
  if (!word.forms) return [word.en];
  return word.forms
    .split(/\s*[–—/]\s*|\s+-\s+/)
    .map((f) => f.trim())
    .filter(Boolean);
}

const VOWEL = /[aeiou]/;

/** Regular endings of one English word: walks, walked, walking, tries, tried, planned… */
export function variantsOf(w: string): string[] {
  const out = new Set<string>([w, `${w}s`, `${w}es`, `${w}ed`, `${w}d`, `${w}ing`]);
  if (w.endsWith("e") && !w.endsWith("ee")) out.add(`${w.slice(0, -1)}ing`);
  if (/[^aeiou]y$/.test(w)) {
    out.add(`${w.slice(0, -1)}ies`);
    out.add(`${w.slice(0, -1)}ied`);
  }
  const last = w.at(-1) ?? "";
  if (w.length >= 3 && /[bdgklmnprt]/.test(last) && VOWEL.test(w.at(-2) ?? "") && !VOWEL.test(w.at(-3) ?? "")) {
    out.add(`${w}${last}ed`);
    out.add(`${w}${last}ing`);
  }
  return [...out].sort((a, b) => b.length - a.length);
}

export type Ending = "" | "s" | "ed" | "ing";

/** Which regular ending a surface form has compared with its base. */
export function endingOf(base: string, surface: string): Ending {
  const b = lower(base);
  const s = lower(surface);
  if (s === b) return "";
  if (s.endsWith("ing")) return "ing";
  if (s.endsWith("ed") || s.endsWith("d")) return "ed";
  if (s.endsWith("s")) return "s";
  return "";
}

/** Puts a regular ending on a word (only the first word of a phrase changes). */
export function inflect(phrase: string, ending: Ending): string {
  if (!ending) return phrase;
  const [w, ...rest] = phrase.split(" ");
  let out = w;
  if (ending === "s") out = /(s|x|z|ch|sh)$/.test(w) ? `${w}es` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : `${w}s`;
  if (ending === "ed") out = w.endsWith("e") ? `${w}d` : /[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ied` : `${w}ed`;
  if (ending === "ing") out = w.endsWith("e") && !w.endsWith("ee") ? `${w.slice(0, -1)}ing` : `${w}ing`;
  return [out, ...rest].join(" ");
}

const matchCase = (model: string, text: string) => (model[0] && model[0] === model[0].toUpperCase() && model[0] !== model[0].toLowerCase() ? text.charAt(0).toUpperCase() + text.slice(1) : text);

export interface Blank {
  before: string;
  match: string;
  after: string;
  /** Index into formsOf(word) when an irregular form matched exactly, otherwise -1. */
  formIndex: number;
  ending: Ending;
}

/** Finds the word inside its example sentence, allowing case, regular endings and irregular forms. */
export function findBlank(word: Pick<WordRef, "en" | "forms" | "example">): Blank | null {
  const forms = formsOf(word);
  const candidates = forms.map((f, i) => ({ f, i })).sort((a, b) => b.f.length - a.f.length);
  for (const { f, i } of candidates) {
    const [head, ...tail] = f.split(/\s+/);
    const rest = tail.map((t) => `\\s+${escape(t)}`).join("");
    const heads = variantsOf(lower(head)).map(escape).join("|");
    const re = new RegExp(`(?<![A-Za-z'])(?:${heads})${rest}(?![A-Za-z])`, "i");
    const m = re.exec(word.example);
    if (!m) continue;
    const match = m[0];
    const exact = lower(match) === lower(f);
    return {
      before: word.example.slice(0, m.index),
      match,
      after: word.example.slice(m.index + match.length),
      formIndex: word.forms && exact ? i : -1,
      ending: exact ? "" : endingOf(head, match.split(/\s+/)[0]),
    };
  }
  return null;
}

export type WordClass = "verb" | "adverb" | "adjective" | "other";

const VERB_BEFORE = /(?:\bto|\bwill|'ll|\bcan|\bcould|\bshould|\bmust|\bwould|\bmay|\bmight|\blet me|\blet's|\bplease|\bdid|\bdo|\bdon't|\bI|\bwe|\bthey|\byou)\s*$/i;

/** A rough word class from the word and how its example uses it; the data has no part of speech. */
export function wordClass(w: Pick<WordRef, "en" | "forms" | "example" | "group">): WordClass {
  if (w.forms || w.group === "verbs") return "verb";
  const en = lower(w.en);
  if (/ly$/.test(en) && !/(apply|reply|supply|rely)$/.test(en)) return "adverb";
  const b = findBlank(w);
  if (b && (b.ending === "ed" || b.ending === "ing" || VERB_BEFORE.test(b.before))) return "verb";
  if (/(ous|ble|ful|al|ive|ent|ant|ic|less|ar|ary|ish)$/.test(en)) return "adjective";
  return "other";
}

/** Splits a sentence into chips; punctuation stays on its word. */
export const tokenize = (text: string) => text.split(/\s+/).filter(Boolean);

/** Lower-case letters only, for comparing words loosely. */
export const bare = (w: string) => lower(w).replace(/[^a-z0-9]/g, "");

/** Optimal string alignment distance: insertions, deletions, substitutions and swaps of neighbours. */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/* ---------- Grading helpers ---------- */

export type TypedVerdict = "correct" | "almost" | "wrong";

/** Typed answer: case and spacing never matter; one small typo in a word of four letters or more is "almost". */
export function gradeTyped(input: string, target: string): TypedVerdict {
  const a = lower(input).replace(/\s+/g, "").replace(/[.!?]+$/, "");
  const b = lower(target).replace(/\s+/g, "");
  if (!a) return "wrong";
  if (a === b) return "correct";
  if (b.length >= 4 && editDistance(a, b) === 1) return "almost";
  return "wrong";
}

/** "c _ _ _ _ _ _": the first letter and one gap per remaining letter; spaces stay spaces. */
export function letterHint(target: string): string {
  return [...target].map((ch, i) => (i === 0 || ch === " " ? ch : "_")).join(" ");
}

export const sameOrder = (built: readonly string[], target: readonly string[]) => built.length === target.length && built.every((t, i) => t === target[i]);

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b/g, "can not"],
  [/\bwon't\b/g, "will not"],
  [/\blet's\b/g, "let us"],
  [/n't\b/g, " not"],
  [/'ll\b/g, " will"],
  [/'re\b/g, " are"],
  [/'ve\b/g, " have"],
  [/'m\b/g, " am"],
  [/'d\b/g, " would"],
];

/** Spoken-form words of a token: "I'll" gives ["i", "will"]. */
export function spokenParts(token: string): string[] {
  let t = lower(token).replace(/[’‘]/g, "'");
  for (const [re, to] of CONTRACTIONS) t = t.replace(re, to);
  return t.split(/\s+/).map(bare).filter(Boolean);
}

export interface SpeechMatch {
  words: { text: string; matched: boolean }[];
  matched: number;
  score: number;
  pass: boolean;
}

/**
 * Forgiving word-level match of a transcript against the target: order does not matter, each heard
 * word is used once, and a word of four letters or more may be off by one letter.
 */
export function matchSpeech(transcript: string, target: string): SpeechMatch {
  const heard = tokenize(transcript).flatMap(spokenParts);
  const used = heard.map(() => false);
  const take = (part: string) => {
    let i = heard.findIndex((h, k) => !used[k] && h === part);
    if (i < 0 && part.length >= 4) i = heard.findIndex((h, k) => !used[k] && editDistance(h, part) <= 1);
    if (i < 0) return false;
    used[i] = true;
    return true;
  };
  const words = tokenize(target).map((text) => {
    const parts = spokenParts(text);
    const matched = parts.length > 0 && parts.map(take).every(Boolean);
    return { text, matched };
  });
  const matched = words.filter((w) => w.matched).length;
  const score = words.length ? matched / words.length : 0;
  const pass = words.length <= 2 ? matched === words.length : score >= 0.75;
  return { words, matched, score, pass };
}

/** The best of several recognition alternatives. */
export function bestSpeechMatch(alternatives: readonly string[], target: string): { transcript: string; match: SpeechMatch } {
  let best = { transcript: alternatives[0] ?? "", match: matchSpeech(alternatives[0] ?? "", target) };
  for (const t of alternatives.slice(1)) {
    const m = matchSpeech(t, target);
    if (m.score > best.match.score) best = { transcript: t, match: m };
  }
  return best;
}

/* ---------- Distractors ---------- */

/**
 * Up to `n` other words, same group first, each giving a different `label` from the answer and from
 * each other (compared loosely), so no option is ever shown twice.
 */
export function pickDistractors(word: WordRef, pool: readonly WordRef[], n: number, rng: Rng, label: (w: WordRef) => string | null): string[] {
  const seen = new Set<string>();
  const own = label(word);
  if (own) seen.add(lower(own.trim()));
  const others = pool.filter((w) => w.id !== word.id && lower(w.en) !== lower(word.en));
  const ordered = [...shuffle(others.filter((w) => w.group === word.group), rng), ...shuffle(others.filter((w) => w.group !== word.group), rng)];
  const out: string[] = [];
  for (const w of ordered) {
    if (out.length >= n) break;
    const l = label(w);
    if (!l) continue;
    const k = lower(l.trim());
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(l);
  }
  return out;
}

/** Puts the answer among the distractors at a random place. */
export function withAnswer(answer: string, distractors: readonly string[], rng: Rng): { choices: string[]; answer: number } {
  const choices = shuffle([answer, ...distractors], rng);
  return { choices, answer: choices.indexOf(answer) };
}

/* ---------- One question ---------- */

function explainOf(item: DrillItem): Explain {
  if (item.type === "word") {
    const w = item.word;
    return { en: w.en, bn: w.bn, forms: w.forms, example: w.example, exampleBn: w.exampleBn, say: w.forms ? w.forms.replace(/\s*–\s*/g, ", ") : w.en };
  }
  const s = item.sentence;
  return { en: s.en, bn: s.bn, note: s.note, say: s.en };
}

const MIN_CHIPS = 3;
const MAX_CHIPS = 14;

/** The sentence a chips question is built from, with its Bangla. */
function chipSource(item: DrillItem): { en: string; bn: string } {
  return item.type === "word" ? { en: item.word.example, bn: item.word.exampleBn } : { en: item.sentence.en, bn: item.sentence.bn };
}

const chipsFit = (item: DrillItem) => {
  const n = tokenize(chipSource(item).en).length;
  return n >= MIN_CHIPS && n <= MAX_CHIPS;
};

/** The kinds that can be asked about an item. */
export function kindsFor(item: DrillItem): QuestionKind[] {
  const chips: QuestionKind[] = chipsFit(item) ? ["build", "translate"] : [];
  if (item.type === "sentence") return [...chips, "speak"];
  return ["meaning", ...(findBlank(item.word) ? (["blank"] as const) : []), "type", "listen", ...chips, "speak"];
}

function shuffledChips(tokens: string[], rng: Rng): string[] {
  if (tokens.length < 2) return tokens;
  for (let tries = 0; tries < 12; tries++) {
    const s = shuffle(tokens, rng);
    if (!sameOrder(s, tokens)) return s;
  }
  return [...tokens.slice(1), tokens[0]];
}

/** Two plain words from other sentences that are not in the target, for the translate chips. */
export function extraChips(target: readonly string[], pool: Pool, rng: Rng, n = 2): string[] {
  const taken = new Set(target.map(bare));
  const words = [...pool.words.map((w) => w.example), ...pool.sentences.map((s) => s.en)].flatMap(tokenize).map((t) => t.replace(/[^A-Za-z']/g, ""));
  const out: string[] = [];
  for (const w of shuffle(words, rng)) {
    if (out.length >= n) break;
    const k = bare(w);
    if (k.length < 3 || taken.has(k) || /^[A-Z]{2,}/.test(w)) continue;
    taken.add(k);
    out.push(lower(w));
  }
  return out;
}

/** Builds one question, or null when the item cannot be asked that way. */
export function makeQuestion(item: DrillItem, kind: QuestionKind, pool: Pool, rng: Rng, key = `${item.id}-${kind}`): Question | null {
  const explain = explainOf(item);
  const emoji = item.type === "word" ? item.word.emoji : item.sentence.emoji;
  const base = { key, itemId: item.id, emoji, explain };

  if (kind === "build" || kind === "translate") {
    if (!chipsFit(item)) return null;
    const src = chipSource(item);
    const target = tokenize(src.en);
    const texts = shuffledChips(kind === "translate" ? [...target, ...extraChips(target, pool, rng)] : target, rng);
    return { ...base, kind, prompt: src.bn, target, chips: texts.map((text, i) => ({ id: `c${i}`, text })), say: src.en, answerText: src.en };
  }

  if (kind === "speak") {
    const target = item.type === "word" ? item.word.en : item.sentence.en;
    return { ...base, kind, target, bn: item.type === "word" ? item.word.bn : item.sentence.bn, say: target, answerText: target };
  }

  if (item.type !== "word") return null;
  const w = item.word;
  const words = pool.words;

  if (kind === "type") return { ...base, kind, prompt: w.bn, target: w.en, hint: letterHint(w.en), answerText: w.en };

  if (kind === "meaning") {
    const d = pickDistractors(w, words, 3, rng, (x) => x.bn);
    if (d.length < 1) return null;
    return { ...base, kind, prompt: w.en, say: w.en, ...withAnswer(w.bn, d, rng), answerText: w.bn };
  }

  if (kind === "listen") {
    const d = pickDistractors(w, words, 3, rng, (x) => x.en);
    if (d.length < 1) return null;
    return { ...base, kind, prompt: w.en, say: w.en, ...withAnswer(w.en, d, rng), answerText: w.en };
  }

  // blank
  const b = findBlank(w);
  if (!b) return null;
  const surface = (x: WordRef) => {
    let text: string;
    if (b.formIndex >= 0) {
      const f = formsOf(x);
      text = x.forms && f[b.formIndex] ? f[b.formIndex] : inflect(x.en, b.formIndex === 0 ? "" : "ed");
    } else text = inflect(x.en, b.ending);
    return matchCase(b.match, text);
  };
  // Inflected gaps take verbs only ("approved", never "feasibled"); bare gaps prefer the same word class.
  const cls = wordClass(w);
  const label = (x: WordRef) => (x.id === w.id ? b.match : surface(x));
  const alike = words.filter((x) => wordClass(x) === cls);
  let d = pickDistractors(w, alike, 3, rng, label);
  if (d.length < 3 && !b.ending && b.formIndex < 1) {
    const more = pickDistractors(w, words.filter((x) => wordClass(x) !== cls), 3 - d.length, rng, (x) => (d.some((y) => lower(y) === lower(label(x))) ? null : label(x)));
    d = [...d, ...more];
  }
  if (d.length < 1) return null;
  return { ...base, kind, prompt: w.example, before: b.before, after: b.after, say: w.example, ...withAnswer(b.match, d, rng), answerText: b.match };
}

/* ---------- A round ---------- */

export const ROUND_SIZE = 10;

/**
 * Ten questions (fewer when there are few items; each item at most twice, never twice in a row).
 * A fixed kind keeps to items that suit it; "mix" spreads the kinds evenly.
 */
export function buildRound({ items, kind, pool, rng, size = ROUND_SIZE }: { items: readonly DrillItem[]; kind: DrillKind; pool: Pool; rng: Rng; size?: number }): Question[] {
  const unique = [...new Map(items.map((i) => [i.id, i])).values()];
  const suited = kind === "mix" ? unique : unique.filter((i) => kindsFor(i).includes(kind));
  const source = suited.length ? suited : unique;
  if (!source.length) return [];

  let order = shuffle(source, rng);
  if (order.length < size) {
    const again = shuffle(source, rng);
    if (again.length > 1 && again[0].id === order[order.length - 1].id) [again[0], again[1]] = [again[1], again[0]];
    order = [...order, ...again];
  }
  order = order.slice(0, size);

  const used = new Map<QuestionKind, number>();
  const lastKind = new Map<string, QuestionKind>();
  const out: Question[] = [];
  order.forEach((item, i) => {
    const options = kindsFor(item);
    const preferred = kind !== "mix" && options.includes(kind) ? [kind] : [];
    const ranked = shuffle(options, rng)
      .filter((k) => k !== lastKind.get(item.id) || options.length === 1)
      .sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0));
    for (const k of [...preferred, ...ranked, ...options]) {
      const q = makeQuestion(item, k, pool, rng, `${i}-${item.id}-${k}`);
      if (!q) continue;
      used.set(k, (used.get(k) ?? 0) + 1);
      lastKind.set(item.id, k);
      out.push(q);
      return;
    }
  });
  return out;
}

/* ---------- Ratings ---------- */

export type Outcome = "correct" | "almost" | "wrong";

/** Correct first try = 3 (good), with a hint or "almost" = 2 (hard), wrong = 1 (again). */
export function ratingFor(outcome: Outcome, assisted: boolean): 1 | 2 | 3 {
  if (outcome === "wrong") return 1;
  if (outcome === "almost" || assisted) return 2;
  return 3;
}
