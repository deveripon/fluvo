import type { Bilingual, MasteryLevel } from "@plusmcq/contracts";
import { chaptersOf, chapterById, topicById } from "@/data/syllabus";
import { subjectById } from "@/data/subjects";
import { addDays } from "@/lib/day";
import type { DayLog, TopicStat } from "@/stores/progress-store";
import { masteryOf } from "@/stores/progress-store";

/**
 * The weekly coach note (AIC-01) and the revision plan (AIC-02, PLN-03), built on the phone from
 * the student's own numbers. With the backend these run as a nightly job and the LLM rewrites
 * the wording; the numbers and the choice of chapters stay exactly these.
 */

const BN = "০১২৩৪৫৬৭৮৯";
const bnNum = (n: number) => String(n).replace(/\d/g, (d) => BN[Number(d)]);
const pct = (r: number) => Math.round(r * 100);

function sumDays(days: Record<string, DayLog>, from: string, count: number) {
  let answered = 0;
  let correct = 0;
  let active = 0;
  for (let i = 0; i < count; i++) {
    const d = days[addDays(from, i)];
    if (d?.answered) {
      answered += d.answered;
      correct += d.correct;
      active += 1;
    }
  }
  return { answered, correct, active };
}

export interface CoachNote {
  headline: Bilingual;
  body: Bilingual;
  actions: { label: Bilingual; href: string }[];
}

export function buildCoach(input: { today: string; days: Record<string, DayLog>; topicStats: Record<string, TopicStat>; openMistakes: number; target: number }): CoachNote {
  const { today, days, topicStats, openMistakes, target } = input;
  const week = sumDays(days, addDays(today, -6), 7);
  const last = sumDays(days, addDays(today, -13), 7);
  const topics = Object.entries(topicStats).filter(([id, s]) => s.answered >= 3 && topicById.get(id));
  const byAcc = [...topics].sort((a, b) => a[1].correct / a[1].answered - b[1].correct / b[1].answered);
  const weak = byAcc[0];
  const strong = byAcc.length > 1 ? byAcc[byAcc.length - 1] : undefined;

  if (week.answered === 0 && topics.length === 0) {
    return {
      headline: { bn: `প্রথম সপ্তাহ: দিনে ${bnNum(target)}টি প্রশ্নে অভ্যাস তৈরি হয়।`, en: `First week: ${target} questions a day builds the habit.` },
      body: {
        bn: "আজকের চ্যালেঞ্জ দিয়ে শুরু করো, তারপর একটি অধ্যায়ের সেট। প্রতিটি ভুল উত্তর ভুলের খাতায় জমা হয় আর ভুলে যাওয়ার আগে রিভিশনে ফিরে আসে।",
        en: "Start with today's challenge, then one chapter set. Every wrong answer goes to your mistake book and comes back for review before you forget it.",
      },
      actions: [
        { label: { bn: "আজকের চ্যালেঞ্জ", en: "Today's challenge" }, href: "/practice/daily" },
        { label: { bn: "দ্রুত অনুশীলন", en: "Quick practice" }, href: "/practice/quick" },
      ],
    };
  }

  const acc = week.answered ? week.correct / week.answered : 0;
  const lastAcc = last.answered ? last.correct / last.answered : null;
  const delta = lastAcc === null ? null : pct(acc) - pct(lastAcc);
  const name = (id: string) => topicById.get(id)!.name;
  const headline: Bilingual =
    weak && strong
      ? { bn: `${name(strong[0]).bn}-এ তুমি এখন ${bnNum(pct(strong[1].correct / strong[1].answered))}%। এবার ${name(weak[0]).bn}।`, en: `You're at ${pct(strong[1].correct / strong[1].answered)}% on ${name(strong[0]).en}. ${name(weak[0]).en} is next.` }
      : { bn: `এ সপ্তাহে ${bnNum(week.answered)}টি প্রশ্ন, ${bnNum(pct(acc))}% সঠিক।`, en: `${week.answered} questions this week, ${pct(acc)}% right.` };

  const parts: Bilingual[] = [
    {
      bn: `এ সপ্তাহে ৭ দিনের ${bnNum(week.active)} দিন অনুশীলন, ${bnNum(week.answered)}টি প্রশ্ন, ${bnNum(pct(acc))}% সঠিক${delta === null ? "" : delta === 0 ? ", গত সপ্তাহের সমান" : delta > 0 ? `, গত সপ্তাহের চেয়ে ${bnNum(delta)}% বেশি` : `, গত সপ্তাহের চেয়ে ${bnNum(-delta)}% কম`}।`,
      en: `This week you practised on ${week.active} of 7 days: ${week.answered} questions, ${pct(acc)}% right${delta === null ? "" : delta === 0 ? ", the same as last week" : delta > 0 ? `, up ${delta}% on last week` : `, down ${-delta}% on last week`}.`,
    },
  ];
  if (weak) {
    const w = weak[1];
    parts.push({
      bn: `${name(weak[0]).bn}: ${bnNum(w.answered)}টি উত্তরে ${bnNum(pct(w.correct / w.answered))}%। এখানে ১৫টি প্রশ্নের একটি সেট সবচেয়ে বেশি কাজে দেবে।`,
      en: `${name(weak[0]).en}: ${pct(w.correct / w.answered)}% from ${w.answered} answers. A 15-question set there will help most.`,
    });
  }
  if (openMistakes > 0) parts.push({ bn: `ভুলের খাতায় ${bnNum(openMistakes)}টি প্রশ্ন অপেক্ষা করছে।`, en: `${openMistakes} questions are waiting in your mistake book.` });

  const weakChapter = weak ? topicById.get(weak[0])?.chapterId : undefined;
  return {
    headline,
    body: { bn: parts.map((p) => p.bn).join(" "), en: parts.map((p) => p.en).join(" ") },
    actions: [
      weakChapter ? { label: { bn: "১৫ প্রশ্নের সেট শুরু করো", en: "Start a 15-question set" }, href: `/practice/chapter/${weakChapter}` } : { label: { bn: "দ্রুত অনুশীলন", en: "Quick practice" }, href: "/practice/quick" },
      { label: { bn: "ভুলের খাতা", en: "Mistake book" }, href: "/review/mistakes" },
    ],
  };
}

/* ---------------- Revision plan ---------------- */

export interface PlanChapter {
  id: string;
  subjectId: string;
  level: MasteryLevel;
}
export interface PlanWeek {
  weekOf: string;
  chapters: PlanChapter[];
  /** The last week before the exam is for model tests and the mistake book. */
  revision: boolean;
}
export interface StudyPlan {
  weeks: PlanWeek[];
  dailyTarget: number;
  daysLeft: number | null;
  /** Chapters still below Proficient when the plan was made. */
  toCover: number;
}

const ORDER: MasteryLevel[] = ["not-started", "attempted", "familiar", "proficient", "mastered"];

/** Chapter levels from topic answers, raised by the placement quiz where it placed higher (SYL-03, ONB-03). */
export function chapterLevels(topicStats: Record<string, TopicStat>, placement: Record<string, MasteryLevel>, bosses: string[] = []): Record<string, MasteryLevel> {
  const agg: Record<string, { answered: number; correct: number }> = {};
  for (const [topicId, s] of Object.entries(topicStats)) {
    const ch = s.chapterId || topicById.get(topicId)?.chapterId;
    if (!ch) continue;
    const a = (agg[ch] ??= { answered: 0, correct: 0 });
    a.answered += s.answered;
    a.correct += s.correct;
  }
  const out: Record<string, MasteryLevel> = { ...placement };
  for (const [ch, a] of Object.entries(agg)) out[ch] = masteryOf(a, placement[ch]);
  // A beaten chapter boss marks the chapter Mastered (GMD-03).
  for (const ch of bosses) out[ch] = "mastered";
  return out;
}

/**
 * AIC-02: chapters spread over the weeks left before the exam, weakest first, alternating
 * subjects so no week is all one book. Free hours set how many chapters a week and the daily target.
 */
export function buildPlan(input: { today: string; examDate?: string; subjectIds: string[]; levels: Record<string, MasteryLevel>; hoursPerDay: number }): StudyPlan {
  const { today, examDate, subjectIds, levels, hoursPerDay } = input;
  const daysLeft = examDate ? Math.max(0, Math.round((Date.parse(examDate) - Date.parse(`${today}T00:00:00+06:00`)) / 86_400_000)) : null;
  const weeksLeft = daysLeft === null ? 8 : Math.max(1, Math.min(16, Math.floor(daysLeft / 7)));
  const studyWeeks = weeksLeft > 2 ? weeksLeft - 1 : weeksLeft;

  // Weakest chapters first within each subject, then take subjects in turn.
  const queues = subjectIds.map((sid) =>
    chaptersOf(sid)
      .map((ch) => ({ id: ch.id, subjectId: sid, level: levels[ch.id] ?? "not-started", n: ch.number }))
      .filter((c) => ORDER.indexOf(c.level) < ORDER.indexOf("proficient"))
      .sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level) || a.n - b.n),
  );
  const ordered: PlanChapter[] = [];
  for (let round = 0; queues.some((q) => q.length > round); round++) for (const q of queues) if (q[round]) ordered.push({ id: q[round].id, subjectId: q[round].subjectId, level: q[round].level });

  const capacity = Math.max(1, Math.round((hoursPerDay * 7) / 2.5));
  const perWeek = Math.max(1, Math.min(capacity, Math.ceil(ordered.length / studyWeeks)));
  // Weeks start on Saturday, as the school week does.
  const dow = new Date(`${today}T06:00:00Z`).getUTCDay();
  const weekStart = addDays(today, -((dow + 1) % 7));
  const weeks: PlanWeek[] = [];
  for (let w = 0; w < weeksLeft; w++) {
    const revision = weeksLeft > 2 && w === weeksLeft - 1;
    weeks.push({ weekOf: addDays(weekStart, w * 7), chapters: revision ? [] : ordered.slice(w * perWeek, (w + 1) * perWeek), revision });
  }
  return { weeks, dailyTarget: Math.max(10, Math.min(80, Math.round((hoursPerDay * 20) / 5) * 5)), daysLeft, toCover: ordered.length };
}

export const chapterLabel = (id: string): { subject?: Bilingual; chapter?: Bilingual; number?: number } => {
  const ch = chapterById.get(id);
  return { subject: ch ? subjectById.get(ch.subjectId)?.name : undefined, chapter: ch?.name, number: ch?.number };
};

/** PRC-06: the three weakest topics practised this week, falling back to all time. */
export function weakestTopics(topicStats: Record<string, TopicStat>, today: string, n = 3): string[] {
  const since = Date.parse(`${addDays(today, -7)}T00:00:00+06:00`);
  const rank = (list: [string, TopicStat][]) => list.filter(([, s]) => s.answered >= 2).sort((a, b) => a[1].correct / a[1].answered - b[1].correct / b[1].answered).map(([id]) => id);
  const all = Object.entries(topicStats);
  const week = rank(all.filter(([, s]) => Date.parse(s.lastAt) >= since));
  return (week.length >= n ? week : [...week, ...rank(all).filter((id) => !week.includes(id))]).slice(0, n);
}

