"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MIN_ANSWER_MS, XP_BY_DIFFICULTY, type Difficulty, type MasteryLevel, type Question, type ProblemReportReason, type QuestionTag } from "@plusmcq/contracts";
import { ACTIVITY, BOOKMARKS, DAILY_TARGET, MASTERY, MISTAKES, REVIEW_DUE, XP_THIS_WEEK, XP_TOTAL } from "@/data/progress";
import { questionById } from "@/data/questions";
import { ME } from "@/data/people";
import { review, isDue, type Card, type Rating } from "@/lib/fsrs";
import { addDays, dayKey, endOfDay, longestFrom, streakFrom, weekKey } from "@/lib/day";
import { persistStorage } from "./storage";

export interface AnswerRecord {
  choice: number | null;
  correct: boolean;
  ms: number;
  at: string;
  mode: string;
}

export interface AnswerOutcome {
  correct: boolean;
  xp: number;
  /** True when the answer was too fast to earn XP (XPL-02). */
  tooFast: boolean;
  firstTimeToday: boolean;
  /** The question left the mistake book: answered right twice since the last mistake (REV-01). */
  cleared?: boolean;
}

export type XpKind = "practice" | "daily" | "streak" | "live" | "exam" | "game" | "boss" | "battle" | "freeze" | "badge" | "referral";

export interface XpEntry {
  at: string;
  xp: number;
  kind: XpKind;
  /** Bonus entries carry a reason; plain practice is summed per day. */
  note?: string;
}

export interface Mistake {
  choice: number;
  timesWrong: number;
  at: string;
  resolved: boolean;
  /** Right answers since the last wrong one; two clear the mistake. */
  rightSince: number;
  subjectId: string;
  chapterId: string;
}

export interface TopicStat {
  answered: number;
  correct: number;
  ms: number;
  lastAt: string;
  subjectId: string;
  chapterId: string;
  tag: Record<QuestionTag, [number, number]>;
}

export interface Counters {
  answered: number;
  correct: number;
  minutes: number;
  sets: number;
  /** Sets finished inside their time range with 80%+ right (BDG-04). */
  speedSets: number;
  live: number;
  battlesWon: number;
}

/** A broken streak that can still be won back (STK-05). */
export interface RepairOffer {
  lost: number;
  until: string;
  done: number;
  missed: string[];
}

interface ProgressData {
  xp: number;
  xpWeek: number;
  weekOf: string;
  xpLog: XpEntry[];
  todayDate: string;
  todayDone: number;
  todayTarget: number;
  /** Days with a finished set or the target met (STK-03). */
  activeDays: string[];
  frozenDays: string[];
  pausedDays: string[];
  freezes: number;
  streak: number;
  longestStreak: number;
  longestRecord: number;
  lastRollover?: string;
  repair?: RepairOffer;
  attempts: Record<string, AnswerRecord[]>;
  mistakes: Record<string, Mistake>;
  cards: Record<string, Card>;
  conceptCards: Record<string, Card>;
  reviewExamDate?: string;
  bookmarks: Record<string, { savedAt: string; note?: string }>;
  reports: { questionId: string; reason: ProblemReportReason; note?: string; at: string; choice?: number | null }[];
  helpful: Record<string, "up" | "down">;
  dailyDone: string[];
  bestScores: Record<string, number>;
  bossBeaten: string[];
  topicStats: Record<string, TopicStat>;
  counters: Counters;
  /** Badges earned by an event rather than a counter, with the date (BDG-01). */
  earned: Record<string, string>;
  /** Questions, right answers and minutes per Dhaka day: the weekly coach note and reports read this. */
  days: Record<string, DayLog>;
  /** The longest run of right answers in a row (BDG-02). */
  bestRun: number;
  run: number;
  /** Simpler explanations fetched once and kept (AIX-02). */
  simpler: Record<string, string>;
}

export interface DayLog {
  answered: number;
  correct: number;
  minutes: number;
}

interface ProgressState extends ProgressData {
  /** Kept for screens that only ask whether today's challenge is done. */
  dailyChallengeDoneOn?: string;
  recordAnswer: (q: Question, choice: number | null, ms: number, mode: string, multiplier?: number) => AnswerOutcome;
  finishSet: (set: { kind: string; total: number; correct: number; ms: number; difficulty?: Difficulty }) => { extended: boolean; streak: number; speed: boolean; repaired: boolean };
  awardBonus: (xp: number, kind?: XpKind, note?: string) => void;
  /** Marks an event badge as earned once and pays its XP; returns false if it was already earned. */
  earnBadge: (id: string, xp?: number, note?: string) => boolean;
  cacheSimpler: (questionId: string, text: string) => void;
  toggleBookmark: (questionId: string) => boolean;
  setNote: (questionId: string, note: string) => void;
  report: (questionId: string, reason: ProblemReportReason, note?: string, choice?: number | null) => void;
  vote: (questionId: string, value: "up" | "down") => void;
  resolveMistake: (questionId: string) => void;
  buyFreeze: () => boolean;
  rollover: () => void;
  setTarget: (n: number) => void;
  setPausedDays: (days: string[]) => void;
  reviewConcept: (conceptId: string, knew: boolean) => void;
  setReviewExamDate: (date: string | undefined) => void;
  recordBest: (mode: string, score: number) => boolean;
  beatBoss: (chapterId: string) => void;
  recordLive: () => void;
  recordBattle: (won: boolean) => void;
  completeDailyChallenge: (date: string) => void;
  resetFresh: () => void;
  resetDemo: () => void;
  /** A short, light history for a second demo profile on a shared phone. */
  resetLight: (days: number, xp: number) => void;
}

export const FREEZE_COST = 200;
export const MAX_FREEZES = 2;
export const DAILY_BONUS = 50;
/** Expected seconds per question by difficulty for Speed Master (BDG-04). */
export const SPEED_LIMIT_MS: Record<Difficulty, number> = { easy: 30_000, medium: 45_000, hard: 60_000 };

const emptyTags = (): Record<QuestionTag, [number, number]> => ({ conceptual: [0, 0], formula: [0, 0], memory: [0, 0], tricky: [0, 0] });

function freshData(): ProgressData {
  const today = dayKey();
  return {
    xp: 0,
    xpWeek: 0,
    weekOf: weekKey(),
    xpLog: [],
    todayDate: today,
    todayDone: 0,
    todayTarget: 20,
    activeDays: [],
    frozenDays: [],
    pausedDays: [],
    freezes: 0,
    streak: 0,
    longestStreak: 0,
    longestRecord: 0,
    lastRollover: today,
    attempts: {},
    mistakes: {},
    cards: {},
    conceptCards: {},
    bookmarks: {},
    reports: [],
    helpful: {},
    dailyDone: [],
    bestScores: {},
    bossBeaten: [],
    topicStats: {},
    counters: { answered: 0, correct: 0, minutes: 0, sets: 0, speedSets: 0, live: 0, battlesWon: 0 },
    earned: {},
    days: {},
    bestRun: 0,
    run: 0,
    simpler: {},
  };
}

/** Nusrat's two months of history, so the demo student opens with a lived-in app. */
function demoData(): ProgressData {
  const today = dayKey();
  const active = Array.from({ length: 23 }, (_, i) => addDays(today, -(i + 1)));
  const older = [26, 27, 28, 29, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41].map((i) => addDays(today, -i));
  const now = Date.now();
  const mistakes: Record<string, Mistake> = {};
  const cards: Record<string, Card> = {};
  MISTAKES.forEach((m, i) => {
    const q = questionById.get(m.questionId);
    if (!q) return;
    mistakes[m.questionId] = { choice: m.choice, timesWrong: m.timesWrong, at: m.lastWrongAt, resolved: m.resolved, rightSince: m.resolved ? 2 : 0, subjectId: q.subjectId, chapterId: q.chapterId };
    const dueInDays = REVIEW_DUE.includes(m.questionId) ? 0 : 1 + (i % 7);
    cards[m.questionId] = { s: 2 + (i % 5), d: 5 + (i % 4), due: new Date(now + dueInDays * 86_400_000 - 3_600_000).toISOString(), reps: m.timesWrong + 1, lapses: m.timesWrong, last: m.lastWrongAt };
  });
  for (const id of REVIEW_DUE) {
    if (cards[id]) continue;
    const q = questionById.get(id);
    if (q) cards[id] = { s: 3, d: 5, due: new Date(now - 3_600_000).toISOString(), reps: 2, lapses: 1, last: new Date(now - 3 * 86_400_000).toISOString() };
  }
  const topicStats: Record<string, TopicStat> = {};
  for (const m of MASTERY) {
    if (!m.answered) continue;
    const anyQ = [...questionById.values()].find((q) => q.topicId === m.topicId);
    topicStats[m.topicId] = { answered: m.answered, correct: m.correct, ms: m.answered * 38_000, lastAt: new Date(now - 4 * 86_400_000).toISOString(), subjectId: anyQ?.subjectId ?? "", chapterId: anyQ?.chapterId ?? "", tag: emptyTags() };
  }
  const xpLog: XpEntry[] = ACTIVITY.filter((a) => a.xp > 0)
    .slice(-30)
    .map((a) => ({ at: `${a.date}T14:00:00.000Z`, xp: a.xp, kind: "practice" as const }));
  xpLog.push(
    { at: new Date(now - 6 * 86_400_000).toISOString(), xp: 100, kind: "live", note: "Weekly live test, physics" },
    { at: new Date(now - 4 * 86_400_000).toISOString(), xp: 150, kind: "streak", note: "20-day streak" },
    { at: new Date(now - 2 * 86_400_000).toISOString(), xp: 30, kind: "boss", note: "Chapter boss: Motion" },
  );
  const bookmarks = Object.fromEntries(BOOKMARKS.map((b) => [b.questionId, { savedAt: b.savedAt, note: b.note }]));
  return {
    ...freshData(),
    xp: XP_TOTAL,
    xpWeek: XP_THIS_WEEK,
    xpLog,
    todayDone: DAILY_TARGET.done,
    todayTarget: DAILY_TARGET.questions,
    activeDays: [...older, ...active].sort(),
    freezes: 2,
    streak: 23,
    longestStreak: 31,
    longestRecord: 31,
    mistakes,
    cards,
    bookmarks,
    bestScores: { survival: 23, speed: 17, rapid: 31, boss: 13 },
    bossBeaten: ["c910-physics-ch2"],
    topicStats,
    counters: { answered: 2099, correct: 1910, minutes: 2870, sets: 214, speedSets: 16, live: 3, battlesWon: 10 },
    earned: { "first-win": ME.joinedAt },
    days: Object.fromEntries(ACTIVITY.filter((a) => a.questions > 0).map((a, i) => [a.date, { answered: a.questions, correct: Math.round(a.questions * (0.78 + ((i * 7) % 13) / 100)), minutes: a.minutes }])),
    bestRun: 37,
  };
}

function withStreak<T extends Pick<ProgressData, "activeDays" | "frozenDays" | "pausedDays" | "longestRecord">>(s: T) {
  const active = new Set(s.activeDays);
  const bridged = new Set([...s.frozenDays, ...s.pausedDays]);
  const streak = streakFrom(active, bridged);
  const longestStreak = Math.max(s.longestRecord, longestFrom(active, bridged), streak);
  return { streak, longestStreak, longestRecord: longestStreak };
}

/** Merges plain practice XP into one entry per day so the history stays readable (XPL-05). */
function logXp(log: XpEntry[], entry: XpEntry): XpEntry[] {
  if (entry.xp === 0) return log;
  const last = log[log.length - 1];
  if (entry.kind === "practice" && last?.kind === "practice" && last.at.slice(0, 10) === entry.at.slice(0, 10)) {
    return [...log.slice(0, -1), { ...last, xp: last.xp + entry.xp, at: entry.at }];
  }
  return [...log, entry].slice(-200);
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...demoData(),

      recordAnswer: (q, choice, ms, mode, multiplier = 1) => {
        get().rollover();
        const correct = choice === q.answer;
        const tooFast = ms < MIN_ANSWER_MS;
        const previous = get().attempts[q.id] ?? [];
        const today = dayKey();
        // XP only for the first correct answer to a question each day (anti-farming, XPL-02).
        const answeredToday = previous.some((a) => a.correct && dayKey(Date.parse(a.at)) === today);
        const xp = correct && !tooFast && !answeredToday ? Math.round(XP_BY_DIFFICULTY[q.difficulty] * multiplier) : 0;
        const record: AnswerRecord = { choice, correct, ms, at: new Date().toISOString(), mode };
        let cleared = false;
        set((s) => {
          const mistakes = { ...s.mistakes };
          const cards = { ...s.cards };
          const m = mistakes[q.id];
          if (!correct && choice !== null) {
            mistakes[q.id] = { choice, timesWrong: (m?.timesWrong ?? 0) + 1, at: record.at, resolved: false, rightSince: 0, subjectId: q.subjectId, chapterId: q.chapterId };
            cards[q.id] = review(cards[q.id], 1, Date.now(), s.reviewExamDate);
          } else if (correct) {
            if (m && !m.resolved && mode !== "exam" && mode !== "live") {
              const rightSince = m.rightSince + 1;
              cleared = rightSince >= 2;
              mistakes[q.id] = { ...m, rightSince, resolved: cleared };
            }
            if (cards[q.id]) {
              const rating: Rating = ms < SPEED_LIMIT_MS[q.difficulty] / 3 ? 4 : 3;
              cards[q.id] = review(cards[q.id], rating, Date.now(), s.reviewExamDate);
            }
          }
          const ts = s.topicStats[q.topicId] ?? { answered: 0, correct: 0, ms: 0, lastAt: record.at, subjectId: q.subjectId, chapterId: q.chapterId, tag: emptyTags() };
          const tag = { ...ts.tag, [q.tag]: [ts.tag[q.tag][0] + 1, ts.tag[q.tag][1] + (correct ? 1 : 0)] as [number, number] };
          const todayDone = s.todayDone + 1;
          const day = s.days[today] ?? { answered: 0, correct: 0, minutes: 0 };
          const run = correct ? s.run + 1 : 0;
          const targetMet = todayDone >= s.todayTarget && !s.activeDays.includes(today);
          const activeDays = targetMet ? [...s.activeDays, today] : s.activeDays;
          return {
            attempts: { ...s.attempts, [q.id]: [...previous.slice(-4), record] },
            xp: s.xp + xp,
            xpWeek: s.xpWeek + xp,
            xpLog: logXp(s.xpLog, { at: record.at, xp, kind: "practice" }),
            todayDone,
            mistakes,
            cards,
            activeDays,
            ...(targetMet ? withStreak({ ...s, activeDays }) : {}),
            topicStats: { ...s.topicStats, [q.topicId]: { ...ts, answered: ts.answered + 1, correct: ts.correct + (correct ? 1 : 0), ms: ts.ms + ms, lastAt: record.at, tag } },
            counters: { ...s.counters, answered: s.counters.answered + 1, correct: s.counters.correct + (correct ? 1 : 0), minutes: s.counters.minutes + ms / 60_000 },
            days: { ...s.days, [today]: { answered: day.answered + 1, correct: day.correct + (correct ? 1 : 0), minutes: day.minutes + ms / 60_000 } },
            run,
            bestRun: Math.max(s.bestRun, run),
          };
        });
        return { correct, xp, tooFast, firstTimeToday: !answeredToday, cleared };
      },

      finishSet: ({ kind, total, correct, ms, difficulty = "medium" }) => {
        get().rollover();
        const s = get();
        const today = dayKey();
        const extended = !s.activeDays.includes(today);
        const activeDays = extended ? [...s.activeDays, today] : s.activeDays;
        const speed = total >= 5 && correct / total >= 0.8 && ms / total <= SPEED_LIMIT_MS[difficulty];
        let repaired = false;
        let frozenDays = s.frozenDays;
        let repair = s.repair;
        let dailyDone = s.dailyDone;
        let xpLog = s.xpLog;
        let bonus = 0;
        if (kind === "daily") {
          dailyDone = [...s.dailyDone, today];
          bonus += DAILY_BONUS;
          xpLog = logXp(xpLog, { at: new Date().toISOString(), xp: DAILY_BONUS, kind: "daily", note: "Daily challenge" });
          if (repair && Date.parse(repair.until) > Date.now()) {
            const done = repair.done + 1;
            if (done >= 2) {
              // Two daily challenges inside 24 hours win the streak back (STK-05).
              frozenDays = [...frozenDays, ...repair.missed];
              repair = undefined;
              repaired = true;
            } else repair = { ...repair, done };
          }
        }
        const next = withStreak({ ...s, activeDays, frozenDays });
        // Streak milestones pay a bonus once (XPL-05).
        const milestone = [7, 20, 50, 100].find((m) => next.streak === m && s.streak < m);
        if (milestone) {
          const mb = milestone * 5;
          bonus += mb;
          xpLog = logXp(xpLog, { at: new Date().toISOString(), xp: mb, kind: "streak", note: `${milestone}-day streak` });
        }
        set({
          activeDays,
          frozenDays,
          repair,
          dailyDone,
          dailyChallengeDoneOn: kind === "daily" ? today : s.dailyChallengeDoneOn,
          xp: s.xp + bonus,
          xpWeek: s.xpWeek + bonus,
          xpLog,
          ...next,
          counters: { ...s.counters, sets: s.counters.sets + 1, speedSets: s.counters.speedSets + (speed ? 1 : 0) },
        });
        return { extended, streak: next.streak, speed, repaired };
      },

      awardBonus: (xp, kind = "game", note) =>
        set((s) => ({ xp: s.xp + xp, xpWeek: s.xpWeek + xp, xpLog: logXp(s.xpLog, { at: new Date().toISOString(), xp, kind, note }) })),

      cacheSimpler: (questionId, text) => set((s) => ({ simpler: { ...s.simpler, [questionId]: text } })),
      earnBadge: (id, xp = 0, note) => {
        if (get().earned[id]) return false;
        const at = new Date().toISOString();
        set((s) => ({ earned: { ...s.earned, [id]: at } }));
        if (xp) get().awardBonus(xp, "badge", note);
        return true;
      },

      toggleBookmark: (questionId) => {
        const exists = Boolean(get().bookmarks[questionId]);
        set((s) => {
          const next = { ...s.bookmarks };
          if (exists) delete next[questionId];
          else next[questionId] = { savedAt: new Date().toISOString() };
          return { bookmarks: next };
        });
        return !exists;
      },
      setNote: (questionId, note) =>
        set((s) => ({ bookmarks: { ...s.bookmarks, [questionId]: { savedAt: s.bookmarks[questionId]?.savedAt ?? new Date().toISOString(), note: note.trim() || undefined } } })),
      report: (questionId, reason, note, choice) => set((s) => ({ reports: [...s.reports, { questionId, reason, note, choice, at: new Date().toISOString() }] })),
      vote: (questionId, value) => set((s) => ({ helpful: { ...s.helpful, [questionId]: value } })),
      resolveMistake: (questionId) =>
        set((s) => (s.mistakes[questionId] ? { mistakes: { ...s.mistakes, [questionId]: { ...s.mistakes[questionId], resolved: true, rightSince: 2 } } } : s)),

      // Freezes are bought with XP and held two at a time (STK-04).
      buyFreeze: () => {
        const s = get();
        if (s.freezes >= MAX_FREEZES || s.xp < FREEZE_COST) return false;
        set({ freezes: s.freezes + 1, xp: s.xp - FREEZE_COST, xpLog: logXp(s.xpLog, { at: new Date().toISOString(), xp: -FREEZE_COST, kind: "freeze", note: "Streak freeze" }) });
        return true;
      },

      /**
       * Runs once a day: resets today's count and the weekly XP, spends freezes on missed days and,
       * when the streak breaks, opens a 24-hour repair window (STK-04, STK-05).
       */
      rollover: () => {
        const s = get();
        const today = dayKey();
        const patch: Partial<ProgressData> = {};
        if (s.todayDate !== today) {
          patch.todayDate = today;
          patch.todayDone = 0;
        }
        const wk = weekKey();
        if (s.weekOf !== wk) {
          patch.weekOf = wk;
          patch.xpWeek = 0;
        }
        if (s.lastRollover !== today) {
          patch.lastRollover = today;
          const active = new Set(s.activeDays);
          const paused = new Set(s.pausedDays);
          const frozen = new Set(s.frozenDays);
          const lastActive = [...s.activeDays].sort().pop();
          if (lastActive) {
            const missed: string[] = [];
            for (let d = addDays(lastActive, 1); d < today; d = addDays(d, 1)) if (!active.has(d) && !paused.has(d) && !frozen.has(d)) missed.push(d);
            let freezes = s.freezes;
            const frozenNow: string[] = [];
            while (missed.length && freezes > 0) {
              frozenNow.push(missed.shift()!);
              freezes--;
            }
            if (frozenNow.length) {
              patch.freezes = freezes;
              patch.frozenDays = [...s.frozenDays, ...frozenNow];
            }
            if (missed.length) {
              const before = streakFrom(active, new Set([...s.frozenDays, ...frozenNow, ...s.pausedDays, ...missed]), addDays(today, -1));
              if (before > 0 && missed.length <= 2) patch.repair = { lost: before, until: new Date(Date.now() + 86_400_000).toISOString(), done: 0, missed };
            }
          }
          Object.assign(patch, withStreak({ ...s, ...patch }));
        }
        if (Object.keys(patch).length) set(patch);
      },

      setTarget: (n) => set({ todayTarget: n }),
      setPausedDays: (days) => set((s) => ({ pausedDays: days, ...withStreak({ ...s, pausedDays: days }) })),
      reviewConcept: (conceptId, knew) => set((s) => ({ conceptCards: { ...s.conceptCards, [conceptId]: review(s.conceptCards[conceptId], knew ? 3 : 1, Date.now(), s.reviewExamDate) } })),
      setReviewExamDate: (date) =>
        set((s) => {
          if (!date) return { reviewExamDate: undefined };
          // Pull every card in so it fits at least twice before the exam (REV-03).
          const left = Math.floor((Date.parse(date) - Date.now()) / 86_400_000);
          const cap = Date.now() + Math.max(1, Math.floor(left / 3)) * 86_400_000;
          const cards = Object.fromEntries(Object.entries(s.cards).map(([id, c]) => [id, Date.parse(c.due) > cap ? { ...c, due: new Date(cap).toISOString() } : c]));
          return { reviewExamDate: date, cards };
        }),
      recordBest: (mode, score) => {
        const prev = get().bestScores[mode] ?? 0;
        if (score <= prev) return false;
        set((s) => ({ bestScores: { ...s.bestScores, [mode]: score } }));
        return true;
      },
      beatBoss: (chapterId) => set((s) => (s.bossBeaten.includes(chapterId) ? s : { bossBeaten: [...s.bossBeaten, chapterId] })),
      recordLive: () => set((s) => ({ counters: { ...s.counters, live: s.counters.live + 1 } })),
      recordBattle: (won) => set((s) => (won ? { counters: { ...s.counters, battlesWon: s.counters.battlesWon + 1 } } : s)),
      completeDailyChallenge: (date) => set((s) => ({ dailyChallengeDoneOn: date, dailyDone: s.dailyDone.includes(date) ? s.dailyDone : [...s.dailyDone, date] })),
      resetFresh: () => set({ ...freshData(), dailyChallengeDoneOn: undefined, repair: undefined, reviewExamDate: undefined }),
      resetDemo: () => set({ ...demoData(), dailyChallengeDoneOn: undefined, repair: undefined, reviewExamDate: undefined }),
      resetLight: (days, xp) => {
        const today = dayKey();
        const activeDays = Array.from({ length: days }, (_, i) => addDays(today, -(i + 1))).sort();
        set({ ...freshData(), xp, xpWeek: Math.min(xp, 180), activeDays, streak: days, longestStreak: days, longestRecord: days, xpLog: [{ at: new Date(Date.now() - 86_400_000).toISOString(), xp: Math.min(xp, 60), kind: "practice" }], counters: { answered: Math.round(xp / 8), correct: Math.round(xp / 10), minutes: days * 18, sets: days * 2, speedSets: 0, live: 0, battlesWon: 0 }, earned: { "first-win": new Date(Date.now() - 30 * 86_400_000).toISOString() }, dailyChallengeDoneOn: undefined, repair: undefined, reviewExamDate: undefined });
      },
    }),
    {
      name: "plusmcq-progress-v1",
      storage: persistStorage,
      skipHydration: true,
      // Older saves lack the new engine fields; start them from the demo history.
      version: 4,
      migrate: (persisted, version) => (version < 2 ? demoData() : { ...(version < 4 ? { days: {}, bestRun: 0, run: 0 } : {}), ...(persisted as ProgressData), earned: (persisted as Partial<ProgressData>).earned ?? {}, simpler: (persisted as Partial<ProgressData>).simpler ?? {} }) as ProgressState,
    },
  ),
);

/* ---------------- Derived values ---------------- */

/** Questions due for review today (REV-02). */
export function dueToday(cards: Record<string, Card>, at = Date.now()): string[] {
  const end = endOfDay(dayKey(at));
  return Object.entries(cards)
    .filter(([, c]) => isDue(c, end))
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);
}

/** Review counts for the next days, for the week chart. */
export function upcoming(cards: Record<string, Card>, days = 7): { date: string; count: number }[] {
  const today = dayKey();
  return Array.from({ length: days }, (_, i) => {
    const key = addDays(today, i + 1);
    const start = endOfDay(addDays(key, -1));
    const end = endOfDay(key);
    return { date: key, count: Object.values(cards).filter((c) => Date.parse(c.due) > start && Date.parse(c.due) <= end).length };
  });
}

/** Five-step topic mastery from answers (SYL-03), the same steps Khan Academy uses. */
export function masteryOf(stat: Pick<TopicStat, "answered" | "correct"> | undefined, placed?: MasteryLevel): MasteryLevel {
  if (!stat || stat.answered === 0) return placed ?? "not-started";
  const acc = stat.correct / stat.answered;
  let level: MasteryLevel = "attempted";
  if (stat.answered >= 15 && acc >= 0.85) level = "mastered";
  else if (stat.answered >= 10 && acc >= 0.7) level = "proficient";
  else if (stat.answered >= 5 && acc >= 0.5) level = "familiar";
  const order: MasteryLevel[] = ["not-started", "attempted", "familiar", "proficient", "mastered"];
  return placed && order.indexOf(placed) > order.indexOf(level) ? placed : level;
}
