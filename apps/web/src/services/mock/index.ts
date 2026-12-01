import type { Api, ChapterProgress, PracticeQuery, PracticeSet, QuestionSearch } from "../api/types";
import type { Batch, Bilingual, Guardian, Institution, MasteryLevel, Question, StemSet, Student, Teacher } from "@plusmcq/contracts";
import { currentSession } from "../session-registry";
import { NEW_STUDENT_ID, placedLevelOf, unpackPlacement, type AppSession, type SessionBatch } from "@/lib/session";
import { dateKey } from "@/lib/time";
import { seeded } from "@/lib/random";
import { SUBJECTS, subjectById, subjectBySlug, subjectsForStudent } from "@/data/subjects";
import { chapterById, chaptersOf, topicById, topicsOf } from "@/data/syllabus";
import { CONCEPTS, CHAPTER_SUMMARIES, conceptById } from "@/data/concepts";
import { QUESTIONS, STEM_SETS, questionById, stemSetById } from "@/data/questions";
import {
  BOOKMARKS,
  CONTINUE,
  LEADERBOARDS,
  LEAGUE,
  MASTERY,
  MISTAKES,
  REVIEW_DUE,
  STREAK,
  ACTIVITY,
  STRONG_TOPICS,
  WEAK_TOPICS,
  masteryByTopic,
} from "@/data/progress";
import { EXAM_HISTORY, FINAL_TESTS, LIVE_EXAMS, MODEL_TESTS, boardPaper, liveById, meritList } from "@/data/exams";
import { BADGES, GAME_MODES, SEASON_EVENTS } from "@/data/game";
import { COUPONS, ENTITLEMENTS, PAYMENTS, PLUS_PRICES, FAMILY_PRICE } from "@/data/billing";
import { DEVICES } from "@/data/account";
import { GUARDIAN, ME, SIBLING } from "@/data/people";
import { CHILD_SAFE } from "@/data/defaults";
import { ASSIGNMENTS, BATCHES, ORG, ORG_STUDENTS, PAPERS, SEAT_INVOICES, TEACHERS, batchById, paperById } from "@/data/institution";
import { ADMIN_USERS, AUDIT_LOG, CORRECTION_QUEUE, COVERAGE, GENERATOR_SAMPLE, IMPORT_ISSUES, IMPORT_JOBS, ITEM_STATS, LIVE_CONTROL, LIVE_FLAGS, MEDIA, RECON_ROWS, REVIEW_ITEMS, STAFF, SUPPORT_MACROS, SUPPORT_TICKETS, SYLLABUS_EDITIONS } from "@/data/studio";

const resolve = <T,>(value: T): Promise<T> => Promise.resolve(value);
const byIds = (ids: string[]) => ids.map((id) => questionById.get(id)).filter((q): q is Question => Boolean(q));

const LEVEL_ORDER: MasteryLevel[] = ["not-started", "attempted", "familiar", "proficient", "mastered"];

/* ------------------------------------------------------------------ */
/* Who is asking                                                       */
/* ------------------------------------------------------------------ */

interface Viewer {
  session: AppSession | null;
  student: Student;
  /** A new account: no seeded history anywhere. */
  fresh: boolean;
}

function studentOf(session: AppSession | null): Student {
  const st = session?.student;
  if (!st) return ME;
  const fresh = session.kind === "new";
  const base = !fresh && st.displayName === SIBLING.displayName ? SIBLING : ME;
  return {
    ...base,
    id: fresh ? NEW_STUDENT_ID : base.id,
    displayName: st.displayName,
    fullName: fresh ? st.displayName : base.fullName,
    avatarSeed: st.avatarSeed,
    classLevel: st.classLevel,
    group: st.classLevel >= 9 ? st.group : "general",
    version: st.version,
    goal: st.goal,
    examDate: st.examDate ?? base.examDate,
    schoolId: st.schoolId,
    districtId: st.districtId ?? base.districtId,
    joinedAt: fresh ? session.createdAt : base.joinedAt,
    phone: session.phone ?? (fresh ? undefined : base.phone),
    privacy: fresh ? CHILD_SAFE : base.privacy,
    guardianIds: fresh ? [] : base.guardianIds,
  };
}

async function viewer(): Promise<Viewer> {
  const session = await currentSession();
  const student = studentOf(session);
  // Only the demo student carries the seeded history; her younger brother on the shared phone has his own, kept on the phone.
  return { session, student, fresh: session?.kind === "new" || student.id === SIBLING.id };
}

/** Subjects for a student, with the optional 4th subject last (SYL-05). */
function subjectsOf(student: Student, optional?: string) {
  const list = subjectsForStudent(student.classLevel, student.group);
  if (!optional) return list;
  return [...list.filter((s) => s.id !== optional), ...list.filter((s) => s.id === optional)];
}

/** Chapter levels a new account starts with: from the placement quiz, otherwise not started. */
function placedLevel(session: AppSession | null, chapterId: string): MasteryLevel {
  return placedLevelOf(session?.placement, chapterId);
}

/** Pulls in the shared passage for stem questions and keeps each set's questions together. */
function withStemSets(questions: Question[]): { questions: Question[]; stemSets: StemSet[] } {
  const out: Question[] = [];
  const seen = new Set<string>();
  const sets: StemSet[] = [];
  for (const q of questions) {
    if (seen.has(q.id)) continue;
    if (q.stemSetId) {
      const set = stemSetById.get(q.stemSetId);
      if (set) {
        sets.push(set);
        for (const id of set.questionIds) {
          const member = questionById.get(id);
          if (member && !seen.has(id)) {
            out.push(member);
            seen.add(id);
          }
        }
        continue;
      }
    }
    out.push(q);
    seen.add(q.id);
  }
  return { questions: out, stemSets: sets };
}

function pool(version: "bn" | "en") {
  return QUESTIONS.filter((q) => q.verified && q.version === version);
}

function practiceSet(query: PracticeQuery, me: Student = ME, weakTopicIds: string[] = WEAK_TOPICS): PracticeSet {
  const version = query.version ?? me.version;
  const count = query.count ?? 10;
  const rng = seeded(`${query.mode}-${query.id ?? ""}-${count}`);
  let picked: Question[] = [];
  let title: Bilingual = { bn: "অনুশীলন", en: "Practice" };
  let backHref = "/today";

  switch (query.mode) {
    case "chapter": {
      const chapter = query.id ? chapterById.get(query.id) : undefined;
      const inChapter = pool(version).filter((q) => q.chapterId === query.id);
      const sameSubject = pool(version).filter((q) => chapter && q.subjectId === chapter.subjectId && q.chapterId !== query.id);
      picked = [...inChapter, ...rng.shuffle(sameSubject)].slice(0, Math.max(count, inChapter.length));
      if (chapter) {
        const subject = subjectById.get(chapter.subjectId);
        title = { bn: `${chapter.name.bn}`, en: `${chapter.name.en}` };
        backHref = `/learn/${subject?.slug}/${chapter.id}`;
      }
      break;
    }
    case "topic": {
      const topic = query.id ? topicById.get(query.id) : undefined;
      const inTopic = pool(version).filter((q) => q.topicId === query.id);
      const inChapter = pool(version).filter((q) => topic && q.chapterId === topic.chapterId && q.topicId !== query.id);
      picked = [...inTopic, ...inChapter].slice(0, count);
      if (topic) title = topic.name;
      break;
    }
    case "quick": {
      const mine = new Set(subjectsForStudent(me.classLevel, me.group).map((s) => s.id));
      picked = rng.shuffle(pool(version).filter((q) => mine.has(q.subjectId) && q.format !== "stem")).slice(0, count);
      title = { bn: "দ্রুত অনুশীলন", en: "Quick practice" };
      break;
    }
    case "tag": {
      const mine = new Set(subjectsForStudent(me.classLevel, me.group).map((s) => s.id));
      picked = rng.shuffle(pool(version).filter((q) => q.tag === query.id && mine.has(q.subjectId))).slice(0, count);
      const names: Record<string, Bilingual> = {
        conceptual: { bn: "ধারণামূলক প্রশ্ন", en: "Conceptual questions" },
        formula: { bn: "সূত্রভিত্তিক প্রশ্ন", en: "Formula questions" },
        memory: { bn: "মুখস্থনির্ভর প্রশ্ন", en: "Memory questions" },
        tricky: { bn: "কৌশলী প্রশ্ন", en: "Tricky questions" },
      };
      title = names[query.id ?? ""] ?? title;
      backHref = "/learn";
      break;
    }
    case "board": {
      const subjectId = query.id && subjectById.has(query.id) ? query.id : undefined;
      const mine = new Set(subjectsForStudent(me.classLevel, me.group).map((s) => s.id));
      picked = rng
        .shuffle(pool(version).filter((q) => q.board && (subjectId ? q.subjectId === subjectId : mine.has(q.subjectId)) && (!query.board || q.board.board === query.board) && (!query.year || q.board.year === query.year)))
        .slice(0, count);
      // A board and year with few tagged questions practises that year's paper instead (PRC-05).
      if (query.board && query.year && picked.length < 5 && subjectId) picked = byIds(boardPaper(query.board, query.year, subjectId).questionIds);
      title = query.board && query.year ? { bn: `বোর্ড প্রশ্ন · ${query.year}`, en: `Board questions · ${query.year}` } : { bn: "বোর্ড প্রশ্ন অনুশীলন", en: "Board question practice" };
      backHref = query.board && query.year ? `/boards/${query.board}/${query.year}?s=${subjectId ?? ""}` : "/boards";
      break;
    }
    case "weak": {
      // The student's three weakest topics, then the rest of their chapters (PRC-06).
      const ids = query.topicIds?.length ? query.topicIds : weakTopicIds;
      const weakTopics = new Set(ids.slice(0, 3));
      const weakChapters = new Set(ids.slice(0, 3).map((t) => topicById.get(t)?.chapterId));
      const mine = new Set(subjectsForStudent(me.classLevel, me.group).map((s) => s.id));
      const inTopics = pool(version).filter((q) => weakTopics.has(q.topicId));
      const inChapters = pool(version).filter((q) => !weakTopics.has(q.topicId) && weakChapters.has(q.chapterId));
      const rest = pool(version).filter((q) => mine.has(q.subjectId) && !weakChapters.has(q.chapterId));
      picked = [...rng.shuffle(inTopics), ...rng.shuffle(inChapters), ...rng.shuffle(rest)].slice(0, query.count ?? 20);
      title = { bn: "দুর্বল টপিক", en: "Weak topics" };
      backHref = "/progress";
      break;
    }
    case "review": {
      picked = byIds(query.questionIds ?? REVIEW_DUE);
      title = { bn: "আজকের রিভিশন", en: "Today's review" };
      backHref = "/review";
      break;
    }
    case "mistakes": {
      picked = byIds(query.questionIds ?? MISTAKES.filter((m) => !m.resolved).map((m) => m.questionId));
      title = query.title ?? { bn: "ভুলগুলো আবার", en: "Retry mistakes" };
      backHref = "/review/mistakes";
      break;
    }
    case "set": {
      picked = byIds(query.questionIds ?? []);
      title = query.title ?? title;
      backHref = query.backHref ?? backHref;
      break;
    }
    case "daily": {
      // Ten mixed questions, the same for everyone in the class today (STK-01).
      const mine = new Set(subjectsForStudent(me.classLevel, me.group).map((s) => s.id));
      const daily = seeded(`daily-${dateKey()}-${me.classLevel}-${me.group}-${version}`);
      const candidates = pool(version).filter((q) => mine.has(q.subjectId) && q.format !== "stem");
      picked = daily.shuffle(candidates).slice(0, 10);
      title = { bn: "আজকের চ্যালেঞ্জ", en: "Daily challenge" };
      break;
    }
    case "warmup": {
      // Five questions from the student's own first chapter: a first win in two minutes (ONB-06).
      const first = query.id ? chapterById.get(query.id) : undefined;
      const inChapter = pool(version).filter((q) => q.chapterId === first?.id && q.format !== "stem");
      const easyFirst = [...inChapter].sort((a, b) => ["easy", "medium", "hard"].indexOf(a.difficulty) - ["easy", "medium", "hard"].indexOf(b.difficulty));
      const sameSubject = pool(version).filter((q) => first && q.subjectId === first.subjectId && q.chapterId !== first.id && q.difficulty !== "hard" && q.format !== "stem");
      picked = [...easyFirst, ...rng.shuffle(sameSubject)].slice(0, 5);
      title = { bn: "প্রথম পাঁচটি প্রশ্ন", en: "Your first five" };
      break;
    }
    case "similar": {
      const seed = query.id ? questionById.get(query.id) : undefined;
      picked = seed ? pool(version).filter((q) => q.id !== seed.id && (q.topicId === seed.topicId || q.chapterId === seed.chapterId)).slice(0, 3) : [];
      title = { bn: "মিলিয়ে দেখো", en: "Try a similar one" };
      break;
    }
    case "custom": {
      picked = rng
        .shuffle(
          pool(version).filter(
            (q) =>
              (!query.subjectIds?.length || query.subjectIds.includes(q.subjectId)) &&
              (!query.chapterIds?.length || query.chapterIds.includes(q.chapterId)) &&
              (!query.tags?.length || query.tags.includes(q.tag)) &&
              (!query.difficulty?.length || query.difficulty.includes(q.difficulty)) &&
              (!query.boardsOnly || Boolean(q.board)),
          ),
        )
        .slice(0, count);
      title = { bn: "নিজের মতো সেট", en: "Custom set" };
      backHref = "/practice/custom";
      break;
    }
  }
  const { questions, stemSets } = withStemSets(picked);
  return { title, questions, stemSets, mode: query.mode, backHref };
}

function matches(q: Question, s: QuestionSearch) {
  if (s.subjectId && q.subjectId !== s.subjectId) return false;
  if (s.chapterId && q.chapterId !== s.chapterId) return false;
  if (s.tag && q.tag !== s.tag) return false;
  if (s.board && q.board?.board !== s.board) return false;
  if (s.difficulty && q.difficulty !== s.difficulty) return false;
  if (s.verified !== undefined && q.verified !== s.verified) return false;
  if (s.version && q.version !== s.version) return false;
  if (s.text) {
    const needle = s.text.toLowerCase().trim();
    const hay = [q.stem, ...(q.statements ?? []), ...q.options.map((o) => o.text), q.explanation].join(" ").toLowerCase();
    if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function chapterProgress(subjectId: string): ChapterProgress[] {
  return chaptersOf(subjectId).map((c) => {
    const topics = topicsOf(c.id);
    const ms = topics.map((t) => masteryByTopic.get(t.id)).filter(Boolean) as typeof MASTERY;
    const answered = ms.reduce((s, m) => s + m.answered, 0);
    const correct = ms.reduce((s, m) => s + m.correct, 0);
    const started = ms.filter((m) => m.level !== "not-started").length;
    const mastered = ms.filter((m) => m.level === "mastered").length;
    const minLevel = ms.length ? ms.reduce((lo, m) => (LEVEL_ORDER.indexOf(m.level) < LEVEL_ORDER.indexOf(lo) ? m.level : lo), "mastered" as MasteryLevel) : "not-started";
    const avg = ms.length ? LEVEL_ORDER[Math.round(ms.reduce((s, m) => s + LEVEL_ORDER.indexOf(m.level), 0) / ms.length)] : "not-started";
    return {
      chapterId: c.id,
      answered,
      correct,
      topicsTotal: topics.length,
      topicsStarted: started,
      topicsMastered: mastered,
      level: started === 0 ? "not-started" : mastered === topics.length ? "mastered" : minLevel === "not-started" ? "attempted" : avg,
    };
  });
}

/** Model tests and finals for the student's own class and subjects. */
function forClass(subjectIds: string[], student: Student) {
  const mine = new Set(subjectsForStudent(student.classLevel, student.group).map((s) => s.id));
  return subjectIds.some((id) => mine.has(id));
}

/** A batch a new workspace created, as the rest of the org screens expect it (BAT-01). */
function batchFromSession(b: SessionBatch): Batch {
  return { id: b.id, name: b.name, classLevel: b.cls, subjectIds: b.subjects, teacherIds: [], studentIds: [], schedule: b.schedule, joinCode: b.code, startedOn: b.start };
}

export const mockApi: Api = {
  catalog: {
    allSubjects: () => resolve(SUBJECTS),
    subjectsFor: async (classLevel, group) => {
      const v = await viewer();
      return subjectsOf({ ...v.student, classLevel, group }, v.session?.student?.optionalSubjectId);
    },
    subject: async (idOrSlug, classLevel) => subjectById.get(idOrSlug) ?? subjectBySlug(classLevel ?? (await viewer()).student.classLevel, idOrSlug),
    chapters: async (subjectId) => chaptersOf(subjectId),
    chapter: async (id) => chapterById.get(id),
    topics: async (chapterId) => topicsOf(chapterId),
    topic: async (id) => topicById.get(id),
    concept: async (id) => conceptById.get(id),
    concepts: async () => CONCEPTS,
    chapterSummary: async (chapterId) => CHAPTER_SUMMARIES[chapterId],
  },
  questions: {
    byIds: async (ids) => byIds(ids),
    get: async (id) => questionById.get(id),
    practiceSet: async (query) => {
      const v = await viewer();
      return practiceSet(query, v.student, v.fresh ? [] : WEAK_TOPICS);
    },
    search: async (query) => QUESTIONS.filter((q) => matches(q, query)),
    stemSets: async (ids) => STEM_SETS.filter((s) => ids.includes(s.id)),
    similar: async (id) => practiceSet({ mode: "similar", id }, (await viewer()).student).questions[0],
    count: async (query) => QUESTIONS.filter((q) => matches(q, query)).length,
  },
  progress: {
    mastery: async () => {
      const v = await viewer();
      if (!v.fresh) return MASTERY;
      return Object.entries(unpackPlacement(v.session?.placement)).flatMap(([chapterId, level]) => topicsOf(chapterId).map((t) => ({ topicId: t.id, level, answered: 0, correct: 0 })));
    },
    chapterProgress: async (subjectId) => {
      const v = await viewer();
      if (!v.fresh) return chapterProgress(subjectId);
      return chaptersOf(subjectId).map((c) => {
        const level = placedLevel(v.session, c.id);
        const total = topicsOf(c.id).length;
        return { chapterId: c.id, answered: 0, correct: 0, topicsTotal: total, topicsStarted: level === "not-started" ? 0 : total, topicsMastered: level === "mastered" ? total : 0, level };
      });
    },
    subjectProgress: async (subjectIds) => {
      const v = await viewer();
      return subjectIds.map((subjectId) => {
        const cps = v.fresh
          ? chaptersOf(subjectId).map((c) => ({ answered: 0, correct: 0, topicsTotal: topicsOf(c.id).length, topicsStarted: placedLevel(v.session, c.id) === "not-started" ? 0 : topicsOf(c.id).length }))
          : chapterProgress(subjectId);
        const topicsTotal = cps.reduce((s, c) => s + c.topicsTotal, 0);
        return {
          subjectId,
          answered: cps.reduce((s, c) => s + c.answered, 0),
          correct: cps.reduce((s, c) => s + c.correct, 0),
          coverage: topicsTotal ? cps.reduce((s, c) => s + c.topicsStarted, 0) / topicsTotal : 0,
        };
      });
    },
    continueWhere: async () => {
      const v = await viewer();
      if (!v.fresh) return CONTINUE;
      // A new student starts at the first chapter of their first subject that has questions.
      const subjects = subjectsOf(v.student, v.session?.student?.optionalSubjectId);
      for (const subject of subjects) {
        for (const chapter of chaptersOf(subject.id)) {
          const n = pool(v.student.version).filter((q) => q.chapterId === chapter.id).length;
          const topic = topicsOf(chapter.id)[0];
          if (n > 0 && topic) return { chapterId: chapter.id, topicId: topic.id, answered: 0, of: Math.min(10, n), at: v.session!.createdAt };
        }
      }
      return CONTINUE;
    },
    streak: async () => {
      const v = await viewer();
      if (!v.fresh) return STREAK;
      return { current: 0, longest: 0, lastActive: dateKey(0), freezes: 0, pausedDays: [], history: Array.from({ length: 14 }, (_, i) => ({ date: dateKey(i - 13), done: false })) };
    },
    activity: async () => ((await viewer()).fresh ? [] : ACTIVITY),
    mistakes: async () => ((await viewer()).fresh ? [] : MISTAKES.map((m) => ({ ...m, question: questionById.get(m.questionId)! })).filter((m) => m.question)),
    reviewDue: async () => ((await viewer()).fresh ? [] : byIds(REVIEW_DUE)),
    bookmarks: async () => ((await viewer()).fresh ? [] : BOOKMARKS.map((b) => ({ ...b, question: questionById.get(b.questionId)! }))),
    weakTopics: async () => ((await viewer()).fresh ? [] : WEAK_TOPICS.map((id) => topicById.get(id)!).filter(Boolean)),
    strongTopics: async () => ((await viewer()).fresh ? [] : STRONG_TOPICS.map((id) => topicById.get(id)!).filter(Boolean)),
    homework: async () => {
      const batches = (await viewer()).session?.batches ?? (await currentSession() ? [] : ["b-ssc28-a"]);
      return ASSIGNMENTS.filter((a) => batches.includes(a.batchId)).map((a) => ({ ...a, batchName: batchById.get(a.batchId)?.name ?? "", orgName: ORG.name }));
    },
  },
  exams: {
    modelTests: async () => {
      const v = await viewer();
      return MODEL_TESTS.filter((e) => forClass(e.subjectIds, v.student));
    },
    finalTests: async () => {
      const v = await viewer();
      return FINAL_TESTS.filter((e) => forClass(e.subjectIds, v.student));
    },
    exam: async (id) => [...MODEL_TESTS, ...FINAL_TESTS, ...LIVE_EXAMS].find((e) => e.id === id),
    liveExams: async () => {
      const v = await viewer();
      return LIVE_EXAMS.filter((e) => e.classLevel === v.student.classLevel || (v.student.classLevel === 10 && e.classLevel === 9) || (v.student.classLevel === 12 && e.classLevel === 11)).map(freshLobby);
    },
    live: async (id) => {
      const exam = liveById.get(id);
      return exam ? freshLobby(exam) : undefined;
    },
    merit: async (id) => {
      const v = await viewer();
      const list = meritList(id);
      return v.fresh ? { ...list, you: undefined } : list;
    },
    history: async () => ((await viewer()).fresh ? [] : EXAM_HISTORY),
    result: async (examId) => ((await viewer()).fresh ? undefined : EXAM_HISTORY.find((h) => h.exam.id === examId)),
    saveAnswers: async () => {},
    submit: async () => ({ accepted: true }),
    boardPaper: async (board, year, subjectId) => boardPaper(board, year, subjectId),
  },
  game: {
    badges: async () => {
      const v = await viewer();
      return BADGES.map((b) => {
        const value = v.fresh ? 0 : (BADGE_VALUES[b.id] ?? 0);
        return { ...b, value, earnedAt: !v.fresh && value >= b.target ? EARNED_AT[b.id] : undefined };
      });
    },
    league: async () => {
      const v = await viewer();
      if (!v.fresh) return LEAGUE;
      // A new student joins a Bronze league at the bottom with 0 XP this week.
      const others = LEAGUE.members.filter((m) => !m.isYou).slice(0, 29).map((m, i) => ({ ...m, rank: i + 1, xp: Math.round(m.xp * 0.35) }));
      return { ...LEAGUE, id: "lg-new", tier: "bronze" as const, members: [...others, { studentId: NEW_STUDENT_ID, displayName: v.student.displayName, avatarSeed: v.student.avatarSeed, xp: 0, rank: 30, isYou: true, trend: "same" as const }] };
    },
    leaderboard: async (scope) => {
      const v = await viewer();
      const board = LEADERBOARDS[scope];
      if (!v.fresh) return board;
      const you = { studentId: NEW_STUDENT_ID, displayName: v.student.displayName, avatarSeed: v.student.avatarSeed, xp: 0, rank: 1, isYou: true, trend: "same" as const };
      // A new student has no friends yet (LGE-04); they add them by code.
      if (scope === "friends") return { you: 1, of: 1, members: [you] };
      return { you: board.of + 1, of: board.of + 1, members: board.members.filter((m) => !m.isYou) };
    },
    modes: () => resolve(GAME_MODES),
    events: () => resolve(SEASON_EVENTS),
  },
  commerce: {
    prices: async () => [...PLUS_PRICES, FAMILY_PRICE],
    entitlements: async (plan) => ENTITLEMENTS[plan],
    payments: async () => ((await viewer()).fresh ? [] : PAYMENTS),
    validateCoupon: async (code) => COUPONS.find((c) => c.code.toLowerCase() === code.trim().toLowerCase()) ?? null,
  },
  account: {
    findBatch: async (code) => {
      const b = BATCHES.find((x) => x.joinCode.replace(/[^A-Z0-9]/gi, "").toUpperCase() === code.replace(/[^A-Z0-9]/gi, "").toUpperCase());
      return b ? { orgId: ORG.id, orgName: ORG.name, batchId: b.id, batchName: b.name, classLevel: b.classLevel } : undefined;
    },
    session: async () => {
      const v = await viewer();
      const st = v.session;
      return {
        role: st?.role ?? "student",
        kind: st?.kind ?? "demo",
        fresh: v.fresh,
        createdAt: st?.createdAt ?? ME.joinedAt,
        consent: st?.consent ?? "given",
        optionalSubjectId: st?.student?.optionalSubjectId ?? (v.student.classLevel >= 9 && v.student.group === "science" && !v.fresh ? "c910-higher-math" : undefined),
        placement: st?.placement ? unpackPlacement(st.placement) : undefined,
        guardianContact: st?.guardianContact,
        referredBy: st?.referredBy,
      };
    },
    me: async () => (await viewer()).student,
    guardian: async () => {
      const v = await viewer();
      if (!v.fresh || v.session?.role !== "guardian") return GUARDIAN;
      const g: Guardian = { ...GUARDIAN, id: "gdn-you", name: v.session.guardianName ?? GUARDIAN.name, avatarSeed: `${v.session.guardianName ?? "guardian"}-guardian`, phone: v.session.phone ?? "", childIds: v.session.childIds ?? [], consentAt: v.session.createdAt };
      return g;
    },
    children: async () => {
      const v = await viewer();
      if (v.session?.role === "guardian" && v.fresh) return [ME, SIBLING].filter((c) => v.session!.childIds?.includes(c.id));
      return [ME, SIBLING];
    },
    devices: async () => ((await viewer()).fresh ? [] : DEVICES),
  },
  org: {
    org: async () => {
      const o = (await viewer()).session?.org;
      if (!o) return ORG;
      const fresh: Institution = { ...ORG, id: o.id, name: o.name, kind: o.kind, area: o.area, district: o.districtId, verified: o.verification === "verified", seats: 0, activeStudents: 0, customDomain: undefined, brandColor: ORG.brandColor };
      return fresh;
    },
    teachers: async () => {
      const v = await viewer();
      const o = v.session?.org;
      if (!o) return TEACHERS;
      const owner: Teacher = { ...TEACHERS[0], id: "t-you", name: o.ownerName, avatarSeed: `${o.ownerName}-teacher`, phone: v.session?.phone ?? "", role: "owner", subjects: [], batchIds: [], lastActive: new Date().toISOString() };
      return [owner];
    },
    batches: async () => {
      const o = (await viewer()).session?.org;
      return o ? (o.batches ?? []).map(batchFromSession) : BATCHES;
    },
    batch: async (id) => {
      const o = (await viewer()).session?.org;
      const b = o ? o.batches?.find((x) => x.id === id) : undefined;
      return o ? (b ? batchFromSession(b) : undefined) : batchById.get(id);
    },
    assignments: async (batchId) => ((await viewer()).session?.org ? [] : batchId ? ASSIGNMENTS.filter((a) => a.batchId === batchId) : ASSIGNMENTS),
    papers: async () => ((await viewer()).session?.org ? [] : PAPERS),
    paper: async (id) => ((await viewer()).session?.org ? undefined : paperById.get(id)),
    invoices: async () => ((await viewer()).session?.org ? [] : SEAT_INVOICES),
    students: async () => ((await viewer()).session?.org ? [] : ORG_STUDENTS),
  },
  studio: {
    staff: () => resolve(STAFF),
    reviewQueue: () => resolve(REVIEW_ITEMS),
    corrections: () => resolve(CORRECTION_QUEUE),
    itemStats: () => resolve(ITEM_STATS),
    coverage: () => resolve(COVERAGE),
    imports: () => resolve(IMPORT_JOBS),
    importIssues: async (jobId) => IMPORT_ISSUES[jobId] ?? [],
    media: () => resolve(MEDIA),
    editions: () => resolve(SYLLABUS_EDITIONS),
    generate: async (seedId) => {
      await new Promise((r) => setTimeout(r, 1600));
      return GENERATOR_SAMPLE.drafts.map((d, i) => ({ ...d, id: `${seedId}-g${i + 1}` }));
    },
  },
  admin: {
    users: async (query = "") => {
      const needle = query.replace(/[\s-]/g, "").toLowerCase();
      return ADMIN_USERS.filter((u) => !needle || `${u.name}${u.id}${u.phone}`.replace(/[\s-]/g, "").toLowerCase().includes(needle));
    },
    reconciliation: () => resolve(RECON_ROWS),
    liveControl: async () => LIVE_CONTROL,
    liveFlags: async () => LIVE_FLAGS,
    tickets: () => resolve(SUPPORT_TICKETS),
    macros: () => resolve(SUPPORT_MACROS),
    audit: () => resolve(AUDIT_LOG),
  },
};

/** The demo lobby always opens four minutes before start, whenever the page is loaded. */
function freshLobby<T extends (typeof LIVE_EXAMS)[number]>(exam: T): T {
  if (exam.status !== "lobby") return exam;
  return { ...exam, startsAt: new Date(Date.now() + 4 * 60_000).toISOString() };
}

const BADGE_VALUES: Record<string, number> = {
  "first-step": 50,
  "sharp-mind": 250,
  "warrior-7": 23,
  "speed-master": 16,
  "concept-king": 91,
  "q-1000": 1000,
  "q-10000": 2099,
  "chapter-motion": 1,
  "chapter-force": 0,
  "subject-chemistry": 2,
  "live-regular": 3,
  "battle-10": 10,
};
const EARNED_AT: Record<string, string> = {
  "first-step": "2026-08-13T14:20:00Z",
  "sharp-mind": "2026-10-12T14:41:00Z",
  "warrior-7": "2026-09-27T13:02:00Z",
  "q-1000": "2026-09-19T15:10:00Z",
  "chapter-motion": "2026-10-04T12:30:00Z",
  "battle-10": "2026-10-08T13:45:00Z",
};

