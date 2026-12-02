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
import { targetProgress } from "@/lib/profile";
import { dayLabel, GROUP_LABEL, SENTENCES, sentencesOfDay, wordsOfDay, type SentenceRef, type WordRef } from "@/lib/vocab";
import { isActiveDay, isMastered, learnedIds, streakOf, useVocab } from "@/stores/vocab-store";
import { dayStats } from "@/features/vocab/learn/stats";
import type { DayCard, FrameText, ProfileCard, ProgressCard, SentenceCard, WordCard } from "./cards";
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

function frame({ fmt }: BuildCtx, footer: string): FrameText {
  return { date: longDate(fmt, dayKey()), footer, site: typeof location === "undefined" ? "" : location.host };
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
