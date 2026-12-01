import type {
  Bilingual,
  ID,
  League,
  LeagueMember,
  MasteryLevel,
  QuestionTag,
  StreakState,
  TopicMastery,
} from "@plusmcq/contracts";
import { seeded } from "@/lib/random";
import { at, dateKey, daysAgo, daysFromNow, daysUntilWeekday } from "@/lib/time";
import { CHAPTERS, TOPICS } from "./syllabus";
import { ME, PEERS } from "./people";
import { QUESTIONS } from "./questions";

/* ------------------------------------------------------------------ */
/* Mastery: how far Nusrat has got in each topic of her subjects.      */
/* ------------------------------------------------------------------ */

/** Chapter strength 0–1 used to seed the topic levels (physics and maths are her strong subjects). */
const CHAPTER_STRENGTH: Record<string, number> = {
  "c910-physics": 0.82,
  "c910-math": 0.8,
  "c910-chemistry": 0.55,
  "c910-biology": 0.6,
  "c910-higher-math": 0.45,
  "c910-ict": 0.7,
  "c910-bgs": 0.5,
  "c910-bangla-2": 0.4,
  "c910-english-2": 0.65,
};

const LEVEL_BY_SCORE: [number, MasteryLevel][] = [
  [0.86, "mastered"],
  [0.7, "proficient"],
  [0.5, "familiar"],
  [0.01, "attempted"],
  [0, "not-started"],
];

function levelFor(score: number): MasteryLevel {
  return LEVEL_BY_SCORE.find(([min]) => score >= min)![1];
}

export const MASTERY: TopicMastery[] = (() => {
  const rng = seeded("nusrat-mastery");
  const out: TopicMastery[] = [];
  for (const chapter of CHAPTERS) {
    const strength = CHAPTER_STRENGTH[chapter.subjectId];
    if (strength === undefined) continue;
    // Earlier chapters have been taught already; later ones are still ahead in the school year.
    const taught = chapter.number <= 8 || rng.chance(0.25);
    for (const topic of TOPICS.filter((t) => t.chapterId === chapter.id)) {
      if (!taught && rng.chance(0.7)) {
        out.push({ topicId: topic.id, level: "not-started", answered: 0, correct: 0 });
        continue;
      }
      const decay = Math.max(0, (chapter.number - 1) * 0.035);
      const score = Math.min(0.98, Math.max(0.05, strength - decay + (rng.next() - 0.5) * 0.35));
      const answered = rng.int(8, 64);
      const correct = Math.round(answered * Math.min(0.97, 0.35 + score * 0.62));
      out.push({ topicId: topic.id, level: levelFor(score), answered, correct });
    }
  }
  return out;
})();

export const masteryByTopic = new Map(MASTERY.map((m) => [m.topicId, m]));

/** Topics where she slips most often, ranked by accuracy with enough answers to be meaningful (ANL-02). */
export const WEAK_TOPICS: ID[] = MASTERY.filter((m) => m.answered >= 12)
  .sort((a, b) => a.correct / a.answered - b.correct / b.answered)
  .slice(0, 8)
  .map((m) => m.topicId);

export const STRONG_TOPICS: ID[] = MASTERY.filter((m) => m.answered >= 12)
  .sort((a, b) => b.correct / b.answered - a.correct / a.answered)
  .slice(0, 6)
  .map((m) => m.topicId);

/** Where she stopped last (SYL-06). */
export const CONTINUE = {
  chapterId: "c910-physics-ch2",
  topicId: "c910-physics-ch2-t4",
  answered: 14,
  of: 30,
  at: daysAgo(0, "07:40"),
};

/* ------------------------------------------------------------------ */
/* XP, streak and daily target                                        */
/* ------------------------------------------------------------------ */

export const XP_TOTAL = 4860;
export const XP_THIS_WEEK = 1240;

export const DAILY_TARGET = { questions: 30, done: 18, minutes: 40, minutesDone: 26 };

export const STREAK: StreakState = (() => {
  const history: StreakState["history"] = [];
  for (let i = 41; i >= 0; i--) {
    const date = dateKey(-i);
    // 23-day current streak; one freeze used 9 days ago, two missed days before the streak started.
    const done = i < 23 || (i > 25 && i !== 31);
    history.push({ date, done: i === 9 ? false : done, frozen: i === 9 });
  }
  return {
    current: 23,
    longest: 31,
    lastActive: dateKey(0),
    freezes: 2,
    pausedDays: [],
    history,
  };
})();

/** Days the board/Eid pause can cover (STK-06). */
export const PAUSE_WINDOWS: { id: string; label: Bilingual; from: string; to: string }[] = [
  { id: "annual-exam", label: { bn: "বার্ষিক পরীক্ষা", en: "Annual exam" }, from: dateKey(44), to: dateKey(54) },
  { id: "eid", label: { bn: "ঈদের ছুটি", en: "Eid holidays" }, from: dateKey(150), to: dateKey(154) },
];

/** Questions from the last 120 days, for the activity heatmap (ANL-04). */
export const ACTIVITY: { date: string; questions: number; minutes: number; xp: number }[] = (() => {
  const rng = seeded("nusrat-activity");
  const days = STREAK.history.reduce<Record<string, boolean>>((acc, d) => ({ ...acc, [d.date]: d.done }), {});
  const out = [];
  for (let i = 119; i >= 0; i--) {
    const date = dateKey(-i);
    const active = i === 0 ? true : date in days ? days[date] : rng.chance(0.72);
    const questions = i === 0 ? DAILY_TARGET.done : active ? rng.int(12, 72) : 0;
    out.push({ date, questions, minutes: Math.round(questions * (1.1 + rng.next() * 0.6)), xp: questions * rng.int(7, 11) });
  }
  return out;
})();

/** Hour-of-day histogram of practice (ANL-04). Most of her practice is after school and late evening. */
export const HOURLY = [0, 0, 0, 0, 0, 1, 6, 12, 4, 0, 0, 0, 0, 1, 2, 9, 14, 11, 7, 10, 18, 22, 15, 4];

/* ------------------------------------------------------------------ */
/* Mistakes, reviews, bookmarks                                        */
/* ------------------------------------------------------------------ */

export interface MistakeEntry {
  questionId: ID;
  choice: number;
  timesWrong: number;
  lastWrongAt: string;
  resolved: boolean;
}

export const MISTAKES: MistakeEntry[] = (() => {
  const rng = seeded("nusrat-mistakes");
  const pool = QUESTIONS.filter((q) => q.version === "bn" && q.subjectId.startsWith("c910")).filter(() => rng.chance(0.24));
  return pool.slice(0, 18).map((q, i) => ({
    questionId: q.id,
    choice: ((q.answer + 1 + rng.int(0, 2)) % 4) as number,
    timesWrong: rng.int(1, 3),
    lastWrongAt: daysAgo(Math.floor(i * 1.6), `${rng.int(16, 22)}:${rng.pick(["05", "20", "40", "55"])}`),
    resolved: i > 13,
  }));
})();

/** FSRS cards due today (REV-02). */
export const REVIEW_DUE: ID[] = MISTAKES.filter((m) => !m.resolved)
  .slice(0, 9)
  .map((m) => m.questionId)
  .concat(["phy-013", "chem-003", "bio-002"].filter((id) => QUESTIONS.some((q) => q.id === id)));

export const REVIEW_UPCOMING: { date: string; count: number }[] = [1, 2, 3, 4, 5, 6, 7].map((d, i) => ({
  date: dateKey(d),
  count: [7, 4, 9, 3, 6, 2, 5][i],
}));

export const BOOKMARKS: { questionId: ID; savedAt: string; note?: string }[] = [
  { questionId: "phy-003", savedAt: daysAgo(2), note: "ভার্নিয়ার ধ্রুবক = s/n। স্ক্রু গজে লঘিষ্ঠ গণন = পিচ/ঘর।" },
  { questionId: "phy-021", savedAt: daysAgo(3) },
  { questionId: "chem-021", savedAt: daysAgo(5), note: "২, ৮, ৭ মানে গ্রুপ ১৭: হ্যালোজেন।" },
  { questionId: "math-003", savedAt: daysAgo(8) },
  { questionId: "bio-001", savedAt: daysAgo(12), note: "মাইটোকন্ড্রিয়া = শক্তিঘর।" },
  { questionId: "phy-011", savedAt: daysAgo(14) },
].filter((b) => QUESTIONS.some((q) => q.id === b.questionId));

/* ------------------------------------------------------------------ */
/* Analytics                                                          */
/* ------------------------------------------------------------------ */

export const TYPE_ACCURACY: { tag: QuestionTag; accuracy: number; answered: number }[] = [
  { tag: "memory", accuracy: 0.86, answered: 612 },
  { tag: "conceptual", accuracy: 0.78, answered: 804 },
  { tag: "formula", accuracy: 0.64, answered: 455 },
  { tag: "tricky", accuracy: 0.52, answered: 228 },
];

export const MONTHLY_REPORT = {
  month: { bn: "সেপ্টেম্বর", en: "September" },
  questions: 1240,
  accuracy: 0.74,
  accuracyChange: 0.06,
  minutes: 1520,
  xp: 3100,
  activeDays: 26,
  liveExams: 4,
  bestChapter: "c910-math-ch3",
  weakestChapter: "c910-chemistry-ch3",
  nationalRankChange: 412,
};

/* ------------------------------------------------------------------ */
/* League and leaderboards                                             */
/* ------------------------------------------------------------------ */

function members(seed: string, count: number, youRank: number, youXp: number, topXp: number): LeagueMember[] {
  const rng = seeded(seed);
  const names = rng.shuffle(PEERS);
  const list: LeagueMember[] = [];
  for (let rank = 1; rank <= count; rank++) {
    if (rank === youRank) {
      list.push({ studentId: ME.id, displayName: ME.displayName, avatarSeed: ME.avatarSeed, xp: youXp, rank, schoolId: ME.schoolId, isYou: true, trend: "up" });
      continue;
    }
    const peer = names[(rank - 1) % names.length];
    const xp = Math.max(40, Math.round(topXp * Math.pow(0.9, rank - 1) + rng.int(-30, 30)));
    list.push({
      studentId: `stu-${peer.seed}`,
      displayName: peer.name,
      avatarSeed: peer.seed,
      xp: rank < youRank ? Math.max(xp, youXp + (youRank - rank) * 15) : Math.min(xp, youXp - (rank - youRank) * 12),
      rank,
      schoolId: peer.school,
      trend: rng.pick(["up", "down", "same"] as const),
    });
  }
  return list;
}

export const LEAGUE: League = {
  id: "lg-gorai-0412",
  tier: "sapphire",
  weekEndsAt: at(daysUntilWeekday(5) || 7, "23:59"),
  promote: 7,
  relegate: 5,
  members: members("league", 30, 6, XP_THIS_WEEK, 2240),
};

export type BoardScope = "class" | "district" | "school" | "friends";

export const LEADERBOARDS: Record<BoardScope, { you: number; of: number; members: LeagueMember[] }> = {
  class: { you: 1284, of: 61_420, members: members("class", 20, 99, XP_THIS_WEEK, 6890) },
  district: { you: 342, of: 14_780, members: members("district", 20, 99, XP_THIS_WEEK, 5420) },
  school: { you: 9, of: 412, members: members("school", 20, 9, XP_THIS_WEEK, 3260) },
  friends: { you: 2, of: 6, members: members("friends", 6, 2, XP_THIS_WEEK, 1510) },
};

/** Last week's top three in her class nationally (LGE-06). */
export const WEEKLY_TOP3 = LEADERBOARDS.class.members.slice(0, 3);

/* ------------------------------------------------------------------ */
/* Battles, certificates, coach, plan                                  */
/* ------------------------------------------------------------------ */

export const BATTLE_STATS = {
  rating: 1342,
  peak: 1388,
  wins: 23,
  losses: 15,
  draws: 2,
  history: [
    { id: "bt-91", opponent: "Sadia", seed: "Sadia-11", subjectId: "c910-physics", you: 7, them: 5, at: daysAgo(0, "08:15"), delta: +14 },
    { id: "bt-90", opponent: "Fahim", seed: "Fahim-3", subjectId: "c910-chemistry", you: 4, them: 6, at: daysAgo(1, "21:30"), delta: -11 },
    { id: "bt-89", opponent: "Anika", seed: "Anika-8", subjectId: "c910-math", you: 8, them: 8, at: daysAgo(2, "19:05"), delta: 0 },
    { id: "bt-88", opponent: "Zarif", seed: "Zarif-1", subjectId: "c910-physics", you: 9, them: 3, at: daysAgo(4, "17:45"), delta: +18 },
  ],
};

export const CERTIFICATES: { id: string; title: Bilingual; detail: Bilingual; issuedAt: string; art: string }[] = [
  {
    id: "cert-live-38",
    title: { bn: "জাতীয় সাপ্তাহিক মডেল টেস্ট — সেরা ৫%", en: "Weekly national model test — top 5%" },
    detail: { bn: "পদার্থবিজ্ঞান, ৩৮তম সপ্তাহ · ৩৮,৪২০ জনের মধ্যে ১,২৮৪তম", en: "Physics, week 38 · 1,284th of 38,420" },
    issuedAt: daysAgo(18),
    art: "sports-medal",
  },
  {
    id: "cert-streak-30",
    title: { bn: "৩০ দিনের ধারাবাহিকতা", en: "30-day streak" },
    detail: { bn: "টানা ৩১ দিন অনুশীলন", en: "Practised 31 days in a row" },
    issuedAt: daysAgo(52),
    art: "fire",
  },
  {
    id: "cert-victory",
    title: { bn: "বিজয়ের মাস চ্যালেঞ্জ ২০২৫", en: "Victory Month challenge 2025" },
    detail: { bn: "ক্লাসের সাথে ১,৬০০ প্রশ্নের লক্ষ্য পূরণ", en: "Hit the 1,600-question class goal" },
    issuedAt: daysAgo(300),
    art: "trophy",
  },
];

/** The weekly coach note (AIC-01). Written from her own numbers, never a generic pep talk. */
export const COACH = {
  weekOf: dateKey(-2),
  headline: {
    bn: "গতির সমীকরণে তুমি এখন ৮২%। এবার রসায়নের পরমাণুর গঠন।",
    en: "You're at 82% on equations of motion. Atomic structure in chemistry is next.",
  },
  body: {
    bn: "গত সপ্তাহে ২১০টি প্রশ্নে তোমার নির্ভুলতা ৬% বেড়েছে। ভুলগুলোর বেশিরভাগ ইলেকট্রন বিন্যাসে: ২, ৮, ৮, ২ ধাপে ভাঙতে গিয়ে ৪s আর ৩d গুলিয়ে যাচ্ছে। বৃহস্পতিবারের আগে ১৫টি প্রশ্নের একটি ছোট সেট করে নাও।",
    en: "Your accuracy rose 6% across 210 questions last week. Most slips were in electron configuration, where 4s and 3d get mixed up. Do one short 15-question set before Thursday.",
  },
  actions: [
    { label: { bn: "১৫ প্রশ্নের সেট শুরু করো", en: "Start the 15-question set" }, href: "/practice/chapter/c910-chemistry-ch3" },
    { label: { bn: "কনসেপ্ট কার্ড দেখো", en: "Read the concept card" }, href: "/learn/chemistry/c910-chemistry-ch3" },
  ],
};

export const EXAM_TARGETS = [
  { id: "annual", label: { bn: "বার্ষিক পরীক্ষা", en: "Annual exam" }, date: dateKey(44) },
  { id: "ssc", label: { bn: "এসএসসি ২০২৮", en: "SSC 2028" }, date: ME.examDate! },
];

/** AI-built revision plan (AIC-02, PLN-03): chapters per week until the annual exam. */
export const STUDY_PLAN = {
  examDate: dateKey(44),
  dailyTarget: 30,
  targetGpa: 5,
  predictedGpa: 4.67,
  weeks: [
    { weekOf: dateKey(-1), chapterIds: ["c910-physics-ch2", "c910-chemistry-ch3", "c910-math-ch3"], done: [true, false, true] },
    { weekOf: dateKey(6), chapterIds: ["c910-physics-ch3", "c910-chemistry-ch4", "c910-biology-ch2"], done: [false, false, false] },
    { weekOf: dateKey(13), chapterIds: ["c910-physics-ch4", "c910-chemistry-ch5", "c910-math-ch4"], done: [false, false, false] },
    { weekOf: dateKey(20), chapterIds: ["c910-physics-ch5", "c910-biology-ch3", "c910-higher-math-ch2"], done: [false, false, false] },
    { weekOf: dateKey(27), chapterIds: ["c910-chemistry-ch6", "c910-math-ch5", "c910-ict-ch2"], done: [false, false, false] },
    { weekOf: dateKey(34), chapterIds: ["c910-physics-ch6", "c910-biology-ch4", "c910-bgs-ch1"], done: [false, false, false] },
    { weekOf: dateKey(41), chapterIds: [], done: [] },
  ],
  scoreTrend: [
    { label: daysAgo(56), score: 62 },
    { label: daysAgo(49), score: 66 },
    { label: daysAgo(42), score: 64 },
    { label: daysAgo(35), score: 70 },
    { label: daysAgo(28), score: 73 },
    { label: daysAgo(21), score: 71 },
    { label: daysAgo(14), score: 76 },
    { label: daysAgo(7), score: 79 },
  ],
  targetScore: 85,
};

export const DAILY_CHALLENGE = {
  date: dateKey(0),
  questionIds: ["phy-012", "chem-004", "math-002", "bio-003", "phy-041"].filter((id) => QUESTIONS.some((q) => q.id === id)),
  bonusXp: 50,
  takenBy: 18_640,
  closesAt: daysFromNow(1, "00:00"),
};
