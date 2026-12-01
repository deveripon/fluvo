import type { Bilingual, Board, Exam, ExamResult, ID, LiveExam, MeritEntry } from "@plusmcq/contracts";
import { seeded } from "@/lib/random";
import { at, daysAgo, daysFromNow, daysUntilWeekday } from "@/lib/time";
import { DISTRICTS, ME, PEERS, SCHOOLS } from "./people";
import { QUESTIONS } from "./questions";

/* ------------------------------------------------------------------ */
/* Boards                                                             */
/* ------------------------------------------------------------------ */

export const BOARDS: { id: Board; name: Bilingual }[] = [
  { id: "dhaka", name: { bn: "ঢাকা", en: "Dhaka" } },
  { id: "rajshahi", name: { bn: "রাজশাহী", en: "Rajshahi" } },
  { id: "cumilla", name: { bn: "কুমিল্লা", en: "Cumilla" } },
  { id: "jashore", name: { bn: "যশোর", en: "Jashore" } },
  { id: "chattogram", name: { bn: "চট্টগ্রাম", en: "Chattogram" } },
  { id: "barishal", name: { bn: "বরিশাল", en: "Barishal" } },
  { id: "sylhet", name: { bn: "সিলেট", en: "Sylhet" } },
  { id: "dinajpur", name: { bn: "দিনাজপুর", en: "Dinajpur" } },
  { id: "mymensingh", name: { bn: "ময়মনসিংহ", en: "Mymensingh" } },
  { id: "madrasah", name: { bn: "মাদ্রাসা", en: "Madrasah" } },
];
export const boardById = new Map(BOARDS.map((b) => [b.id, b]));

export const BOARD_YEARS = [2025, 2024, 2023, 2022, 2020, 2019];

const physicsPool = QUESTIONS.filter((q) => q.subjectId === "c910-physics" && q.version === "bn" && q.verified);

/** A board paper is 25 questions for 25 minutes in SSC science subjects (ARC-03). */
export function boardPaper(board: Board, year: number, subjectId = "c910-physics"): Exam {
  const rng = seeded(`${board}-${year}-${subjectId}`);
  const all = QUESTIONS.filter((q) => q.subjectId === subjectId && q.version === "bn" && q.verified);
  // Questions that appeared on this board that year come first, then the rest of the subject in board style.
  const pool = [...rng.shuffle(all.filter((q) => q.board?.board === board && q.board.year === year)), ...rng.shuffle(all.filter((q) => !(q.board?.board === board && q.board.year === year)))];
  const ids = (pool.length ? pool : physicsPool).slice(0, 25).map((q) => q.id);
  const b = boardById.get(board)!;
  return {
    id: `bp-${board}-${year}-${subjectId}`,
    kind: "board-paper",
    title: { bn: `${b.name.bn} বোর্ড ${year}`, en: `${b.name.en} Board ${year}` },
    classLevel: 10,
    subjectIds: [subjectId],
    questionIds: ids,
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0,
    createdAt: daysAgo(400),
  };
}

/** How often each topic has appeared across boards in ten years (ARC-04). */
export const REPEAT_ANALYSIS: { topicId: ID; times: number; boards: number; lastYear: number }[] = [
  { topicId: "c910-physics-ch2-t4", times: 41, boards: 9, lastYear: 2025 },
  { topicId: "c910-physics-ch11-t2", times: 37, boards: 9, lastYear: 2025 },
  { topicId: "c910-physics-ch4-t2", times: 33, boards: 8, lastYear: 2024 },
  { topicId: "c910-physics-ch1-t3", times: 29, boards: 9, lastYear: 2025 },
  { topicId: "c910-physics-ch9-t3", times: 26, boards: 7, lastYear: 2024 },
  { topicId: "c910-physics-ch3-t1", times: 24, boards: 8, lastYear: 2023 },
  { topicId: "c910-physics-ch5-t2", times: 21, boards: 6, lastYear: 2025 },
  { topicId: "c910-physics-ch7-t1", times: 17, boards: 6, lastYear: 2022 },
];

/** Test papers of well-known schools (ARC-02). Real schools, our own transcriptions. */
export const SCHOOL_PAPERS: { id: ID; schoolId: ID; exam: Bilingual; year: number; subjectId: ID; questions: number }[] = SCHOOLS.slice(0, 12).flatMap((s, i) => [
  { id: `sp-${s.id}-test`, schoolId: s.id, exam: { bn: "নির্বাচনী পরীক্ষা", en: "Test exam" }, year: 2025, subjectId: i % 2 ? "c910-chemistry" : "c910-physics", questions: 25 },
  { id: `sp-${s.id}-pre`, schoolId: s.id, exam: { bn: "প্রাক-নির্বাচনী", en: "Pre-test" }, year: 2025, subjectId: i % 3 ? "c910-math" : "c910-biology", questions: 30 },
]);

/* ------------------------------------------------------------------ */
/* Model tests                                                        */
/* ------------------------------------------------------------------ */

function pickIds(seed: string, subjectIds: string[], count: number) {
  const rng = seeded(seed);
  const pool = QUESTIONS.filter((q) => subjectIds.includes(q.subjectId) && q.version === "bn" && q.verified);
  return rng.shuffle(pool).slice(0, Math.min(count, pool.length)).map((q) => q.id);
}

export const MODEL_TESTS: (Exam & { taken: number; blurb: Bilingual })[] = [
  {
    id: "mt-physics-1",
    kind: "model",
    title: { bn: "পদার্থবিজ্ঞান মডেল টেস্ট ১", en: "Physics model test 1" },
    blurb: { bn: "অধ্যায় ১–৪ · বোর্ডের ধাঁচে", en: "Chapters 1–4 · board pattern" },
    classLevel: 9,
    subjectIds: ["c910-physics"],
    questionIds: pickIds("mt1", ["c910-physics"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0,
    createdAt: daysAgo(20),
    taken: 12_480,
  },
  {
    id: "mt-chemistry-1",
    kind: "model",
    title: { bn: "রসায়ন মডেল টেস্ট ১", en: "Chemistry model test 1" },
    blurb: { bn: "অধ্যায় ৩–৬ · মিশ্র কাঠিন্য", en: "Chapters 3–6 · mixed difficulty" },
    classLevel: 9,
    subjectIds: ["c910-chemistry"],
    questionIds: pickIds("mt2", ["c910-chemistry"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0,
    createdAt: daysAgo(16),
    taken: 9_210,
  },
  {
    id: "mt-math-1",
    kind: "model",
    title: { bn: "গণিত মডেল টেস্ট ১", en: "Mathematics model test 1" },
    blurb: { bn: "বীজগণিত ও জ্যামিতি", en: "Algebra and geometry" },
    classLevel: 9,
    subjectIds: ["c910-math"],
    questionIds: pickIds("mt3", ["c910-math"], 30),
    minutes: 30,
    marksPerQuestion: 1,
    negativeMarking: 0,
    createdAt: daysAgo(10),
    taken: 7_904,
  },
];

/** Full-syllabus final model tests for the run-up to the board exam (MTS-06). */
export const FINAL_TESTS: (Exam & { set: number })[] = [1, 2, 3, 4, 5, 6].map((set) => ({
  id: `final-sci-${set}`,
  kind: "final",
  set,
  title: { bn: `পূর্ণাঙ্গ সিলেবাস ফাইনাল মডেল টেস্ট — সেট ${set}`, en: `Full-syllabus final model test — set ${set}` },
  classLevel: 10,
  subjectIds: ["c910-physics", "c910-chemistry", "c910-biology"],
  questionIds: pickIds(`final-${set}`, ["c910-physics", "c910-chemistry", "c910-biology"], 25),
  minutes: 25,
  marksPerQuestion: 1,
  negativeMarking: 0,
  createdAt: daysAgo(30),
}));

/* ------------------------------------------------------------------ */
/* Live national exams                                                 */
/* ------------------------------------------------------------------ */

const nextFriday = daysUntilWeekday(5) || 7;

export const LIVE_EXAMS: LiveExam[] = [
  {
    id: "live-41",
    kind: "live",
    title: { bn: "জাতীয় সাপ্তাহিক মডেল টেস্ট — পদার্থবিজ্ঞান (৪১তম সপ্তাহ)", en: "Weekly national model test — Physics (week 41)" },
    classLevel: 9,
    subjectIds: ["c910-physics"],
    questionIds: pickIds("live-41", ["c910-physics"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    createdAt: daysAgo(3),
    startsAt: new Date(Date.now() + 4 * 60_000).toISOString(),
    lateJoinMinutes: 10,
    registered: 41_260,
    status: "lobby",
    free: true,
  },
  {
    id: "live-42",
    kind: "live",
    title: { bn: "জাতীয় সাপ্তাহিক মডেল টেস্ট — রসায়ন (৪২তম সপ্তাহ)", en: "Weekly national model test — Chemistry (week 42)" },
    classLevel: 9,
    subjectIds: ["c910-chemistry"],
    questionIds: pickIds("live-42", ["c910-chemistry"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    createdAt: daysAgo(1),
    startsAt: at(nextFriday, "20:00"),
    lateJoinMinutes: 10,
    registered: 18_930,
    status: "upcoming",
    free: true,
  },
  {
    id: "sch-8",
    kind: "scholarship",
    title: { bn: "অষ্টম শ্রেণি বৃত্তি মডেল টেস্ট — গণিত ও বিজ্ঞান", en: "Class 8 scholarship model test — Maths and Science" },
    classLevel: 8,
    subjectIds: ["c8-math", "c8-science"],
    questionIds: pickIds("sch-8", ["c8-math", "c8-science"], 20),
    minutes: 30,
    marksPerQuestion: 1,
    negativeMarking: 0,
    createdAt: daysAgo(6),
    startsAt: at(nextFriday + 1, "10:00"),
    lateJoinMinutes: 10,
    registered: 6_220,
    status: "upcoming",
    free: true,
  },
  {
    id: "sch-5",
    kind: "scholarship",
    title: { bn: "পঞ্চম শ্রেণি বৃত্তি মডেল টেস্ট — প্রাথমিক বিজ্ঞান", en: "Class 5 scholarship model test — Primary Science" },
    classLevel: 5,
    subjectIds: ["c5-science", "c5-math"],
    questionIds: pickIds("sch-5", ["c5-science", "c5-math"], 20),
    minutes: 30,
    marksPerQuestion: 1,
    negativeMarking: 0,
    createdAt: daysAgo(6),
    startsAt: at(nextFriday + 8, "10:00"),
    lateJoinMinutes: 10,
    registered: 3_870,
    status: "upcoming",
    free: true,
  },
  // LIV-01: every class has its own weekly test on Friday.
  ...([
    ["live-c5-43", 5, "c5-math", "পঞ্চম শ্রেণি সাপ্তাহিক মডেল টেস্ট — গণিত", "Class 5 weekly model test — Mathematics", "10:00", 9_840],
    ["live-c6-43", 6, "c6-science", "ষষ্ঠ শ্রেণি সাপ্তাহিক মডেল টেস্ট — বিজ্ঞান", "Class 6 weekly model test — Science", "10:30", 11_270],
    ["live-c7-43", 7, "c7-math", "সপ্তম শ্রেণি সাপ্তাহিক মডেল টেস্ট — গণিত", "Class 7 weekly model test — Mathematics", "11:00", 10_415],
    ["live-c8-43", 8, "c8-science", "অষ্টম শ্রেণি সাপ্তাহিক মডেল টেস্ট — বিজ্ঞান", "Class 8 weekly model test — Science", "11:30", 12_960],
    ["live-hsc-43", 11, "hsc-physics", "এইচএসসি সাপ্তাহিক মডেল টেস্ট — পদার্থবিজ্ঞান", "HSC weekly model test — Physics", "20:30", 22_310],
    ["live-hsc-42", 11, "hsc-ict", "এইচএসসি সাপ্তাহিক মডেল টেস্ট — আইসিটি", "HSC weekly model test — ICT", "20:30", 20_870],
  ] as const).map(([id, cls, subject, bn, en, time, registered], i): LiveExam => ({
    id,
    kind: "live",
    title: { bn, en },
    classLevel: cls,
    subjectIds: [subject],
    questionIds: pickIds(id, [subject], 20),
    minutes: 20,
    marksPerQuestion: 1,
    negativeMarking: cls >= 9 ? 0.25 : 0,
    createdAt: daysAgo(2),
    startsAt: at(id === "live-hsc-42" ? nextFriday - 7 : nextFriday, time),
    lateJoinMinutes: 10,
    registered,
    status: id === "live-hsc-42" ? "published" : "upcoming",
    free: true,
  })),
  {
    id: "live-40",
    kind: "live",
    title: { bn: "জাতীয় সাপ্তাহিক মডেল টেস্ট — গণিত (৪০তম সপ্তাহ)", en: "Weekly national model test — Mathematics (week 40)" },
    classLevel: 9,
    subjectIds: ["c910-math"],
    questionIds: pickIds("live-40", ["c910-math"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    createdAt: daysAgo(10),
    startsAt: at(nextFriday - 7, "20:00"),
    lateJoinMinutes: 10,
    registered: 39_115,
    status: "published",
    free: true,
  },
  {
    id: "live-39",
    kind: "live",
    title: { bn: "জাতীয় সাপ্তাহিক মডেল টেস্ট — জীববিজ্ঞান (৩৯তম সপ্তাহ)", en: "Weekly national model test — Biology (week 39)" },
    classLevel: 9,
    subjectIds: ["c910-biology"],
    questionIds: pickIds("live-39", ["c910-biology"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    createdAt: daysAgo(17),
    startsAt: at(nextFriday - 14, "20:00"),
    lateJoinMinutes: 10,
    registered: 36_402,
    status: "published",
    free: true,
  },
  {
    id: "live-38",
    kind: "live",
    title: { bn: "জাতীয় সাপ্তাহিক মডেল টেস্ট — পদার্থবিজ্ঞান (৩৮তম সপ্তাহ)", en: "Weekly national model test — Physics (week 38)" },
    classLevel: 9,
    subjectIds: ["c910-physics"],
    questionIds: pickIds("live-38", ["c910-physics"], 25),
    minutes: 25,
    marksPerQuestion: 1,
    negativeMarking: 0.25,
    createdAt: daysAgo(24),
    startsAt: at(nextFriday - 21, "20:00"),
    lateJoinMinutes: 10,
    registered: 38_420,
    status: "published",
    free: true,
  },
];
// The board gives one minute per MCQ; keep the clock honest when a seed paper is shorter.
for (const e of [...MODEL_TESTS, ...LIVE_EXAMS]) e.minutes = Math.min(e.minutes, e.questionIds.length);
export const liveById = new Map(LIVE_EXAMS.map((e) => [e.id, e]));

/** The routine for the coming weeks (LIV-02). */
/** LIV-02: a month of Friday tests for a class, taking its subjects in turn. */
export function routineFor(subjectIds: ID[], time = "20:00"): { date: string; subjectId: ID; kind: "live" }[] {
  return Array.from({ length: 5 }, (_, i) => ({ date: at(nextFriday + i * 7, time), subjectId: subjectIds[i % Math.max(1, subjectIds.length)], kind: "live" as const })).filter((r) => r.subjectId);
}

export const LIVE_ROUTINE: { date: string; subjectId: ID; kind: "live" | "scholarship" }[] = [
  { date: at(nextFriday, "20:00"), subjectId: "c910-chemistry", kind: "live" },
  { date: at(nextFriday + 7, "20:00"), subjectId: "c910-biology", kind: "live" },
  { date: at(nextFriday + 14, "20:00"), subjectId: "c910-higher-math", kind: "live" },
  { date: at(nextFriday + 21, "20:00"), subjectId: "c910-ict", kind: "live" },
  { date: at(nextFriday + 28, "20:00"), subjectId: "c910-physics", kind: "live" },
];

const EXTRA_NAMES = ["Mubin", "Afra", "Nabil", "Toma", "Shuvo", "Ritu", "Imran", "Jarin", "Sabbir", "Maisha", "Rakib", "Puja", "Arif", "Nowshin", "Tawsif", "Sneha", "Omi", "Faria", "Siam", "Lamia", "Asif", "Bushra"];

/** National merit list for a published live exam (RES-02, SEO-03). */
export function meritList(examId: ID, size = 50): { entries: MeritEntry[]; you?: MeritEntry; participants: number } {
  const exam = liveById.get(examId);
  const participants = exam ? Math.round(exam.registered * 0.93) : 30_000;
  const rng = seeded(`merit-${examId}`);
  const names = [...PEERS.map((p) => ({ name: p.name, seed: p.seed, school: p.school, district: p.district })), ...EXTRA_NAMES.map((n, i) => ({ name: n, seed: `${n}-${i}`, school: rng.pick(SCHOOLS).id, district: rng.pick(DISTRICTS).id }))];
  const shuffled = rng.shuffle(names);
  const entries: MeritEntry[] = Array.from({ length: size }, (_, i) => {
    const p = shuffled[i % shuffled.length];
    const score = Math.max(15, 25 - Math.floor(i / 6) * 0.25 - (i > 20 ? 0.25 : 0));
    return {
      rank: i + 1,
      displayName: p.name,
      avatarSeed: p.seed,
      schoolId: p.school,
      districtId: p.district,
      score,
      timeSec: 780 + i * 9 + rng.int(0, 30),
    };
  });
  const you: MeritEntry | undefined =
    examId === "live-38"
      ? { rank: 1284, displayName: ME.displayName, avatarSeed: ME.avatarSeed, schoolId: ME.schoolId, districtId: ME.districtId, score: 22.5, timeSec: 1104, isYou: true }
      : examId === "live-40"
        ? { rank: 2210, displayName: ME.displayName, avatarSeed: ME.avatarSeed, schoolId: ME.schoolId, districtId: ME.districtId, score: 21.75, timeSec: 1290, isYou: true }
        : undefined;
  return { entries, you, participants };
}

/* ------------------------------------------------------------------ */
/* Results Nusrat already has                                          */
/* ------------------------------------------------------------------ */

function resultFor(exam: Exam, correctRate: number, seed: string, extra: Partial<ExamResult> = {}): ExamResult {
  const rng = seeded(seed);
  const answers = exam.questionIds.map((id) => {
    const q = QUESTIONS.find((x) => x.id === id)!;
    const skipped = rng.chance(0.04);
    const correct = !skipped && rng.chance(correctRate);
    const choice = skipped ? null : correct ? q.answer : (((q.answer + rng.int(1, 3)) % 4) as number);
    return { questionId: id, choice, correct, ms: rng.int(18_000, 75_000) };
  });
  const correct = answers.filter((a) => a.correct).length;
  const skipped = answers.filter((a) => a.choice === null).length;
  const wrong = answers.length - correct - skipped;
  return {
    examId: exam.id,
    score: correct * exam.marksPerQuestion - wrong * exam.negativeMarking,
    total: answers.length * exam.marksPerQuestion,
    correct,
    wrong,
    skipped,
    timeTakenSec: Math.round(answers.reduce((s, a) => s + a.ms, 0) / 1000),
    answers,
    ...extra,
  };
}

export const EXAM_HISTORY: { exam: Exam; result: ExamResult; at: string }[] = [
  {
    exam: liveById.get("live-38")!,
    result: resultFor(liveById.get("live-38")!, 0.9, "r-38", { percentile: 0.967, rank: { national: 1284, district: 342, school: 9, of: 35_730 }, predictedGrade: "A+" }),
    at: liveById.get("live-38")!.startsAt,
  },
  {
    exam: liveById.get("live-40")!,
    result: resultFor(liveById.get("live-40")!, 0.86, "r-40", { percentile: 0.94, rank: { national: 2210, district: 590, school: 14, of: 36_377 }, predictedGrade: "A+" }),
    at: liveById.get("live-40")!.startsAt,
  },
  { exam: MODEL_TESTS[0], result: resultFor(MODEL_TESTS[0], 0.84, "r-mt1", { predictedGrade: "A+" }), at: daysAgo(6, "21:10") },
  { exam: MODEL_TESTS[1], result: resultFor(MODEL_TESTS[1], 0.68, "r-mt2", { predictedGrade: "A-" }), at: daysAgo(11, "20:30") },
];

export function resultForExam(examId: ID) {
  return EXAM_HISTORY.find((h) => h.exam.id === examId);
}

/** Predicted SSC grade from a percentage, using the board's MCQ+CQ scaling (RES-04). */
export function predictGrade(ratio: number): NonNullable<ExamResult["predictedGrade"]> {
  if (ratio >= 0.8) return "A+";
  if (ratio >= 0.7) return "A";
  if (ratio >= 0.6) return "A-";
  if (ratio >= 0.5) return "B";
  if (ratio >= 0.4) return "C";
  if (ratio >= 0.33) return "D";
  return "F";
}

export const LIVE_NOW_COUNT = 27_904;
export const UPCOMING_LIVE_AT = daysFromNow(nextFriday, "20:00");
