import type { Idiom, IrregularVerb, Mistake, Tense } from "@/lib/grammar";

/**
 * Pure question builders for the grammar games (no "use client": the unit tests and the route read
 * this file). Each game makes sets of questions from the reference content; a game never ends, the
 * player asks for another set before the last one runs out.
 */

export const GRAMMAR_GAMES = ["tense", "verbs", "idioms", "mistakes"] as const;
export type GrammarGame = (typeof GRAMMAR_GAMES)[number];
export const isGrammarGame = (v: unknown): v is GrammarGame => typeof v === "string" && (GRAMMAR_GAMES as readonly string[]).includes(v);

export type Rng = () => number;

export interface GrammarQuestion {
  key: string;
  game: GrammarGame;
  /** What the person is asked, as a copy key the player resolves. */
  ask: "askTense" | "askPast" | "askParticiple" | "askIdiom" | "askMistake";
  /** The sentence, verb or idiom the question is about. */
  prompt: string;
  promptLang: "en" | "bn";
  choices: string[];
  choicesLang: "en" | "bn";
  answer: number;
  /** One 3D picture for the card, from public/3d. */
  emoji: string;
  explain: {
    title: string;
    body: string;
    bodyBn?: string;
    /** English the listen button reads. */
    say: string;
    /** Where to read the lesson behind the answer. */
    href?: string;
  };
}

export interface GrammarContent {
  tenses: readonly Tense[];
  verbs: readonly IrregularVerb[];
  idioms: readonly Idiom[];
  mistakes: readonly Mistake[];
}

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const pick = <T>(list: readonly T[], rng: Rng): T => list[Math.floor(rng() * list.length)];

/** Puts the answer among the distractors at a random place; drops repeats. */
function arrange(answer: string, distractors: string[], rng: Rng, size: number) {
  const others = [...new Set(distractors.filter((d) => d && d.toLowerCase() !== answer.toLowerCase()))].slice(0, size - 1);
  const choices = shuffle([answer, ...others], rng);
  return { choices, answer: choices.indexOf(answer) };
}

/** The tense a sentence is in: the right name, one from the same time and two from elsewhere. */
function tenseQuestion(t: Tense, all: readonly Tense[], rng: Rng, key: string): GrammarQuestion {
  const ex = pick(t.examples, rng);
  const group = Math.floor(all.indexOf(t) / 4);
  const near = shuffle(all.filter((x, i) => x.id !== t.id && Math.floor(i / 4) === group), rng).slice(0, 1);
  const far = shuffle(all.filter((x) => x.id !== t.id && !near.includes(x)), rng);
  const { choices, answer } = arrange(t.name, [...near, ...far].map((x) => x.name), rng, 4);
  return {
    key,
    game: "tense",
    ask: "askTense",
    prompt: ex.en,
    promptLang: "en",
    choices,
    choicesLang: "en",
    answer,
    emoji: t.emoji,
    explain: { title: t.name, body: `${t.use}. ${t.positive}`, bodyBn: `${t.bn}: ${t.useBn}`, say: ex.en, href: `/learn/tenses/${t.id}` },
  };
}

/**
 * Verbs whose regular form is also right (learned, burned, dreamed), or right with another meaning
 * (lied, hanged, shined), so "learned" is never offered as the wrong answer.
 */
const ALSO_REGULAR = new Set(["burn", "dream", "learn", "light", "shine", "hang", "lie", "spell", "smell", "spill", "spoil", "lean", "leap", "kneel", "dwell"]);

/** A regular-looking but wrong past form, the mistake learners actually make ("begined"). */
export function regularised(base: string): string {
  const b = base.split("/")[0];
  if (b.endsWith("e")) return `${b}d`;
  if (/[^aeiou]y$/.test(b)) return `${b.slice(0, -1)}ied`;
  return `${b}ed`;
}

/** The past or the past participle of an irregular verb, with believable wrong forms. */
function verbQuestion(v: IrregularVerb, all: readonly IrregularVerb[], rng: Rng, key: string): GrammarQuestion {
  const askPast = rng() < 0.5 || v.past === v.participle;
  const right = askPast ? v.past : v.participle;
  const other = askPast ? v.participle : v.past;
  const fill = shuffle(all.filter((x) => x.base !== v.base), rng).map((x) => (askPast ? x.past : x.participle));
  const wrongRegular = ALSO_REGULAR.has(v.base) ? "" : regularised(v.base);
  // Never offer a form that is also right: "got" is both the past and a participle of "get", and
  // a verb may have a regular form too. Other verbs' forms fill the rest.
  const real = new Set([...v.past.split("/"), ...v.participle.split("/")]);
  const rightParts = new Set(right.split("/"));
  const sharesRight = (d: string) => d.split("/").some((x) => rightParts.has(x));
  const foreign = (d: string) => !d.split("/").some((x) => real.has(x));
  const { choices, answer } = arrange(right, [!wrongRegular || real.has(wrongRegular) ? "" : wrongRegular, sharesRight(other) ? "" : other, ...fill.filter(foreign)], rng, 4);
  return {
    key,
    game: "verbs",
    ask: askPast ? "askPast" : "askParticiple",
    prompt: v.base,
    promptLang: "en",
    choices,
    choicesLang: "en",
    answer,
    emoji: "running-shoe",
    explain: { title: `${v.base} – ${v.past} – ${v.participle}`, body: v.bn, say: `${v.base}, ${v.past}, ${v.participle}`, href: "/learn/verbs" },
  };
}

function idiomQuestion(x: Idiom, all: readonly Idiom[], rng: Rng, key: string): GrammarQuestion {
  const { choices, answer } = arrange(x.bn, shuffle(all.filter((y) => y.id !== x.id), rng).map((y) => y.bn), rng, 4);
  return {
    key,
    game: "idioms",
    ask: "askIdiom",
    prompt: x.en,
    promptLang: "en",
    choices,
    choicesLang: "bn",
    answer,
    emoji: x.emoji,
    explain: { title: x.en, body: x.example, bodyBn: x.bn, say: `${x.en}. ${x.example}`, href: "/learn/idioms" },
  };
}

function mistakeQuestion(m: Mistake, rng: Rng, key: string): GrammarQuestion {
  const choices = shuffle([m.wrong, m.right], rng);
  return {
    key,
    game: "mistakes",
    ask: "askMistake",
    prompt: "",
    promptLang: "en",
    choices,
    choicesLang: "en",
    answer: choices.indexOf(m.right),
    emoji: "magnifying-glass-tilted-left",
    explain: { title: m.right, body: m.why, bodyBn: m.whyBn, say: m.right, href: "/learn/mistakes" },
  };
}

/**
 * One set of questions for a game. `set` numbers the sets of one session so keys stay unique, and
 * the items are drawn without repeats inside a set (with repeats only when the list is shorter).
 */
export function makeGrammarSet(game: GrammarGame, content: GrammarContent, rng: Rng, set = 0, size = 10): GrammarQuestion[] {
  const list: readonly unknown[] = game === "tense" ? content.tenses : game === "verbs" ? content.verbs : game === "idioms" ? content.idioms : content.mistakes;
  if (!list.length) return [];
  let order = shuffle(list, rng);
  while (order.length < size) order = [...order, ...shuffle(list, rng)];
  return order.slice(0, size).map((item, i) => {
    const key = `${game}-${set}-${i}`;
    if (game === "tense") return tenseQuestion(item as Tense, content.tenses, rng, key);
    if (game === "verbs") return verbQuestion(item as IrregularVerb, content.verbs, rng, key);
    if (game === "idioms") return idiomQuestion(item as Idiom, content.idioms, rng, key);
    return mistakeQuestion(item as Mistake, rng, key);
  });
}
