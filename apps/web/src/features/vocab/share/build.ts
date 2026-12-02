/*
 * What and why: turns what the phone knows (the profile, the cards, the day log) into the text of
 * a share card, in the learner's language and digits. Read at the moment of sharing, so a card
 * always shows the latest numbers.
 */
import type { Locale } from "@plusmcq/contracts";
import { fill, type ResolvedCopy } from "@/i18n/copy";
import { addDays, dayKey } from "@/lib/day";
import { avatarSrc } from "@/lib/avatar";
import type { Formatter } from "@/lib/format";
import { TENSE_GROUPS, tenseById, verbChant, type Idiom, type IrregularVerb, type Mistake, type Phrase, type PhraseSet } from "@/lib/grammar";
import { targetProgress } from "@/lib/profile";
import { dayLabel, GROUP_LABEL, SENTENCES, sentencesOfDay, wordsOfDay, type SentenceRef, type WordRef } from "@/lib/vocab";
import { isActiveDay, isMastered, learnedIds, streakOf, useVocab } from "@/stores/vocab-store";
import { dayStats } from "@/features/vocab/learn/stats";
import type { DayCard, FrameText, IdiomCard, MistakeCard, PhraseCard, ProfileCard, ProgressCard, ResultCard, SentenceCard, TenseCard, VerbCard, WordCard } from "./cards";
import type { shareCopy } from "./copy";

type C = ResolvedCopy<typeof shareCopy>;
type StatusKey = "statusDone" | "statusAhead" | "statusOnTrack" | "statusBehind" | "statusEnded";
/** Target status names, passed in from the profile copy so they read the same as on Me. */
export type StatusNames = Record<StatusKey, string>;

const STATUS: Record<ReturnType<typeof targetProgress>["status"], StatusKey> = {
  done: "statusDone",
  ahead: "statusAhead",
  "on-track": "statusOnTrack",
  behind: "statusBehind",
  ended: "statusEnded",
};

export interface BuildCtx {
  c: C;
  fmt: Formatter;
  locale: Locale;
  status: StatusNames;
}

const longDate = (fmt: Formatter, date: string) => fmt.date(`${date}T06:00:00Z`, { day: "numeric", month: "long", year: "numeric" });

/**
 * The address every card tells people to visit (Ripon, 2 Dec 2026: the app lives at
 * fluvoc.vercel.app). Fixed rather than read from the page, so a card made on a preview or test
 * address still sends people to the live app. Change it here when the app gets its own domain.
 */
export const PUBLIC_SITE = "fluvoc.vercel.app";

function frame({ fmt, c }: BuildCtx, footer: string): FrameText {
  return { date: longDate(fmt, dayKey()), footer, cta: c.cta, site: PUBLIC_SITE };
}

function totals() {
  const s = useVocab.getState();
  const state = { cards: s.cards, log: s.log };
  const today = dayKey();
  return {
    s,
    today,
    words: learnedIds(state).length,
    sentences: SENTENCES.filter((x) => s.cards[x.id]).length,
    mastered: Object.keys(s.cards).filter((id) => isMastered(state, id)).length,
    streak: streakOf(state, today),
    reviewed: Object.values(s.log).reduce((sum, d) => sum + d.c, 0),
  };
}

export function profileCard(b: BuildCtx): ProfileCard {
  const { c, fmt } = b;
  const t = totals();
  const p = t.s.profile;
  const tp = p ? targetProgress(p.target, t.words, t.today) : null;
  return {
    kind: "profile",
    frame: frame(b, c.footer),
    avatar: avatarSrc(p?.avatarSeed ?? "fluvo"),
    name: p?.name ?? "Fluvoc",
    about: p?.about ?? "",
    since: p ? fill(c.since, { d: longDate(fmt, p.startedAt) }) : "",
    stats: [
      { value: fmt.num(t.words), label: c.wordsLearned },
      { value: fmt.num(t.sentences), label: c.sentencesLearned },
      { value: fmt.num(t.mastered), label: c.mastered, tone: "brand" },
      { value: fmt.num(t.streak.current), label: c.streak, tone: "marigold" },
      { value: fmt.num(t.streak.best), label: c.best },
      { value: fmt.num(t.reviewed), label: c.reviewed },
    ],
    target:
      p && tp
        ? {
            label: fill(c.target, { l: fmt.num(tp.learned), t: fmt.num(tp.words) }),
            pct: fmt.pct(tp.ratio, tp.ratio > 0 && tp.ratio < 0.01 ? 1 : 0),
            ratio: tp.ratio,
            sub: fill(c.targetSub, { s: b.status[STATUS[tp.status]], d: longDate(fmt, p.target.by) }),
          }
        : undefined,
  };
}

export function progressCard(b: BuildCtx): ProgressCard {
  const { c, fmt } = b;
  const t = totals();
  const goal = Math.max(1, t.s.settings.dailyGoal);
  const graded = t.s.log[t.today]?.c ?? 0;
  const p = t.s.profile;
  const tp = p ? targetProgress(p.target, t.words, t.today) : null;
  const names = c.weekdays.split(",");
  return {
    kind: "progress",
    frame: frame(b, c.footer),
    streak: t.streak.current > 0 ? fmt.num(t.streak.current) : "",
    streakTitle: t.streak.current > 0 ? fill(c.streakTitle, { n: fmt.num(t.streak.current) }) : c.streakNone,
    streakSub: fill(c.streakSub, { b: fmt.num(t.streak.best), c: fmt.num(graded) }),
    week: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(t.today, i - 6);
      return { label: names[new Date(`${date}T06:00:00Z`).getUTCDay()] ?? "", done: isActiveDay(t.s.log[date]), today: i === 6, day: fmt.num(Number(date.slice(-2))) };
    }),
    todayLabel: c.today,
    todayValue: fmt.num(graded),
    todayGoal: fill(c.goal, { g: fmt.num(goal) }),
    todayRatio: graded / goal,
    todayLine: fill(c.todayLine, { n: fmt.num(graded), g: fmt.num(goal) }),
    learnedLine: fill(c.learnedLine, { n: fmt.num(t.words) }),
    targetLine: tp ? fill(c.targetLine, { p: fmt.pct(tp.ratio, tp.ratio > 0 && tp.ratio < 0.01 ? 1 : 0), s: b.status[STATUS[tp.status]] }) : undefined,
    targetRatio: tp?.ratio,
  };
}

export function wordCard(b: BuildCtx, w: WordRef): WordCard {
  const { c, locale } = b;
  return {
    kind: "word",
    frame: frame(b, c.footerWord),
    tag: `${GROUP_LABEL[w.group][locale]} · ${dayLabel(w.dayId, locale)}`,
    emoji: w.emoji,
    word: w.en,
    forms: w.forms,
    meaning: w.bn,
    exampleLabel: c.example,
    example: w.example,
    exampleBn: w.exampleBn,
  };
}

export function sentenceCard(b: BuildCtx, x: SentenceRef): SentenceCard {
  const { c, locale } = b;
  return {
    kind: "sentence",
    frame: frame(b, c.footerSentence),
    tag: fill(c.sentenceTag, { d: dayLabel(x.dayId, locale) }),
    emoji: x.emoji,
    sentence: x.en,
    meaning: x.bn,
    note: x.note,
  };
}

export function dayCard(b: BuildCtx, dayId: string): DayCard {
  const { c, fmt, locale } = b;
  const s = useVocab.getState();
  const today = dayKey();
  const st = dayStats(dayId, s.cards);
  const words = wordsOfDay(dayId);
  const L = s.log[dayId];
  const ratio = st.total ? st.learned / st.total : 0;
  return {
    kind: "day",
    frame: frame(b, c.footer),
    tag: c.dayTag,
    emoji: words[0]?.emoji ?? "open-book",
    title: dayLabel(dayId, locale),
    sub: fill(c.daySub, { w: fmt.num(words.length), s: fmt.num(sentencesOfDay(dayId).length) }),
    stats: [
      { value: fmt.num(st.learned), label: c.learned, tone: "brand" },
      { value: fmt.num(st.fresh), label: dayId < today ? c.skipped : c.fresh },
      { value: fmt.num(st.mastered), label: c.mastered, tone: "marigold" },
    ],
    pct: fill(c.pctLearned, { p: fmt.pct(ratio) }),
    ratio,
    rows: [
      { label: c.lessonsDone, value: fill(c.lessonsOf, { n: fmt.num(s.lessons[dayId]?.length ?? 0) }) },
      { label: c.cardsThatDay, value: fmt.num(L?.c ?? 0) },
      { label: c.grammarThatDay, value: fmt.num(L?.g ?? 0) },
    ],
  };
}

export function idiomCard(b: BuildCtx, x: Idiom): IdiomCard {
  const { c } = b;
  return { kind: "idiom", frame: frame(b, c.footerIdiom), tag: c.tagIdiom, emoji: x.emoji, idiom: x.en, meaningLabel: c.idiomMeaning, meaning: x.bn, example: x.example };
}

export function phraseCard(b: BuildCtx, x: Phrase, set: PhraseSet): PhraseCard {
  const { c, locale } = b;
  return {
    kind: "phrase",
    frame: frame(b, c.footerPhrase),
    tag: locale === "bn" ? set.bn : set.name,
    emoji: set.emoji,
    phrase: x.en,
    meaning: x.bn,
    useLabel: c.useLabel,
    use: locale === "bn" ? set.useBn : set.use,
  };
}

export function verbCard(b: BuildCtx, v: IrregularVerb): VerbCard {
  const { c } = b;
  const same = v.base === v.past && v.past === v.participle;
  return {
    kind: "verb",
    frame: frame(b, c.footerVerb),
    tag: c.tagVerb,
    meaning: v.bn,
    forms: [
      { label: c.verbBase, value: v.base },
      { label: c.verbPast, value: v.past },
      { label: c.verbParticiple, value: v.participle },
    ],
    note: fill(same ? c.verbSame : c.verbChant, { c: verbChant(v) }),
  };
}

export function mistakeCard(b: BuildCtx, m: Mistake): MistakeCard {
  const { c } = b;
  return { kind: "mistake", frame: frame(b, c.footerMistake), tag: c.tagMistake, wrongLabel: c.wrong, wrong: m.wrong, rightLabel: c.right, right: m.right, why: m.why, whyBn: m.whyBn };
}

export function tenseCard(b: BuildCtx, tenseId: string): TenseCard {
  const { c, locale } = b;
  const t = tenseById(tenseId);
  if (!t) throw new Error(`No tense ${tenseId}`);
  const group = TENSE_GROUPS.find((g) => (g.ids as readonly string[]).includes(t.id));
  const example = t.examples[0];
  return {
    kind: "tense",
    frame: frame(b, c.footerTense),
    tag: group ? fill(c.tagTense, { g: locale === "bn" ? group.bn : group.en }) : t.name,
    emoji: t.emoji,
    name: t.name,
    nameBn: t.bn,
    use: locale === "bn" ? t.useBn : t.use,
    forms: [
      { label: c.positive, value: t.positive },
      { label: c.negative, value: t.negative },
      { label: c.question, value: t.question },
    ],
    example: example?.en ?? "",
    exampleBn: example?.bn ?? "",
  };
}

/** What a finished practice round hands over to share: its name, its words and its numbers. */
export interface RoundResult {
  title: string;
  headline: string;
  right: number;
  total: number;
  bestCombo: number;
  seconds: number;
}

export function resultCard(b: BuildCtx, r: RoundResult): ResultCard {
  const { c, fmt } = b;
  const ratio = r.total ? r.right / r.total : 0;
  return {
    kind: "result",
    frame: frame(b, c.footerResult),
    tag: r.title,
    emoji: ratio >= 0.8 ? "trophy" : ratio >= 0.5 ? "flexed-biceps" : "seedling",
    headline: r.headline,
    pct: fmt.pct(ratio),
    ratio,
    scoreLine: fill(c.scoreLine, { r: fmt.num(r.right), t: fmt.num(r.total) }),
    lines: [fill(c.comboLine, { n: fmt.num(r.bestCombo) }), fill(c.timeLine, { d: fmt.duration(r.seconds) })],
  };
}
