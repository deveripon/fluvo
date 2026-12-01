import type { Board, Difficulty, Question, QuestionTag, StemSet } from "@plusmcq/contracts";
import { MATH_QUESTIONS } from "./bank/math";
import { SCIENCE_QUESTIONS } from "./bank/science";
import { SOCIAL_QUESTIONS } from "./bank/social";
import { ICT_QUESTIONS } from "./bank/ict";
import { LANGUAGE_QUESTIONS } from "./bank/language";
import { englishTwins } from "./bank/twins";
import { FIGURE_QUESTIONS } from "./bank/figures";

/**
 * Seed question bank. Every item follows the MCQ Software Model fields:
 * options A–D, key, explanation, difficulty, source, verified flag and type tag.
 * Board and year labels mark where a board question style is modelled.
 */

type Seed = {
  id: string;
  topic: string;
  stem: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: Difficulty;
  tag: QuestionTag;
  statements?: string[];
  format?: Question["format"];
  stemSetId?: string;
  simpler?: string;
  hint?: string;
  trap?: string;
  notes?: Partial<Record<0 | 1 | 2 | 3, string>>;
  board?: [Board, number];
  school?: [string, number];
  version?: "bn" | "en";
  source?: "manual" | "ai";
  verified?: boolean;
  rating?: number;
};

const MC_BN: [string, string, string, string] = ["i ও ii", "i ও iii", "ii ও iii", "i, ii ও iii"];
const BASE_RATING: Record<Difficulty, number> = { easy: 1100, medium: 1350, hard: 1600 };

function q(s: Seed): Question {
  const parts = s.topic.split("-");
  const chapterId = parts.slice(0, -1).join("-");
  const subjectId = chapterId.replace(/-ch\d+$/, "");
  return {
    id: s.id,
    topicId: s.topic,
    chapterId,
    subjectId,
    version: s.version ?? "bn",
    format: s.format ?? (s.statements ? "multiple-completion" : s.stemSetId ? "stem" : "single"),
    stemSetId: s.stemSetId,
    stem: s.stem,
    statements: s.statements,
    options: s.options.map((text, i) => ({ text, note: s.notes?.[i as 0 | 1 | 2 | 3] })) as Question["options"],
    answer: s.answer,
    explanation: s.explanation,
    simpler: s.simpler,
    hint: s.hint,
    trap: s.trap,
    difficulty: s.difficulty,
    tag: s.tag,
    source: s.source ?? "manual",
    verified: s.verified ?? true,
    board: s.board ? { board: s.board[0], year: s.board[1] } : undefined,
    school: s.school ? { schoolId: s.school[0], year: s.school[1] } : undefined,
    conceptCardId: `cc-${s.topic}`,
    rating: s.rating ?? BASE_RATING[s.difficulty],
    versionNo: 1,
  };
}

const P = "c910-physics";
const C = "c910-chemistry";
const B = "c910-biology";
const M = "c910-math";
const H = "c910-higher-math";

export const STEM_SETS: StemSet[] = [
  {
    id: "ss-phy-motion-1",
    passage: "একটি বস্তু $10\\ \\text{m s}^{-1}$ আদিবেগে সরলরেখায় চলা শুরু করে এবং সুষম ত্বরণে $4\\ \\text{s}$ পর $30\\ \\text{m s}^{-1}$ বেগ প্রাপ্ত হয়।",
    questionIds: ["phy-021", "phy-022"],
  },
  {
    id: "ss-chem-atom-1",
    passage: "কোনো মৌলের একটি নিরপেক্ষ পরমাণুর ইলেকট্রন বিন্যাস $2, 8, 7$।",
    questionIds: ["chem-021", "chem-022"],
  },
];

const BASE: Question[] = [
  // ======================= Physics · Chapter 1 =======================
  q({ id: "phy-001", topic: `${P}-ch1-t1`, stem: "নিচের কোনটি মৌলিক রাশি?", options: ["বল", "ত্বরণ", "তড়িৎ প্রবাহ", "কাজ"], answer: 2, difficulty: "easy", tag: "memory",
    explanation: "SI পদ্ধতিতে সাতটি মৌলিক রাশি: দৈর্ঘ্য, ভর, সময়, তাপমাত্রা, তড়িৎ প্রবাহ, দীপন তীব্রতা ও পদার্থের পরিমাণ। বল, ত্বরণ ও কাজ এগুলো থেকে গঠিত বলে এরা লব্ধ রাশি।",
    simpler: "যে রাশিকে অন্য কোনো রাশি দিয়ে লেখা যায় না সেটিই মৌলিক। তড়িৎ প্রবাহ এমন একটি রাশি; বাকি তিনটি দৈর্ঘ্য, ভর ও সময় দিয়ে তৈরি।",
    hint: "সাতটি মৌলিক রাশির তালিকাটি মনে করো।",
    notes: { 0: "বল = ভর × ত্বরণ, তাই এটি লব্ধ রাশি।", 1: "ত্বরণ = বেগ ÷ সময়, লব্ধ রাশি।", 3: "কাজ = বল × সরণ, লব্ধ রাশি।" },
    board: ["dhaka", 2024] }),
  q({ id: "phy-002", topic: `${P}-ch1-t2`, stem: "দীপন তীব্রতার SI একক কোনটি?", options: ["ক্যান্ডেলা", "মোল", "কেলভিন", "অ্যাম্পিয়ার"], answer: 0, difficulty: "easy", tag: "memory",
    explanation: "দীপন তীব্রতার একক ক্যান্ডেলা (cd)। মোল পদার্থের পরিমাণের, কেলভিন তাপমাত্রার এবং অ্যাম্পিয়ার তড়িৎ প্রবাহের একক।", board: ["rajshahi", 2023] }),
  q({ id: "phy-003", topic: `${P}-ch1-t3`, stem: "স্লাইড ক্যালিপার্সের প্রধান স্কেলের ক্ষুদ্রতম এক ঘরের মান $1\\ \\text{mm}$ এবং ভার্নিয়ার স্কেলের $10$ ঘর প্রধান স্কেলের $9$ ঘরের সমান হলে ভার্নিয়ার ধ্রুবক কত?",
    options: ["$0.01\\ \\text{mm}$", "$0.1\\ \\text{mm}$", "$0.9\\ \\text{mm}$", "$1\\ \\text{mm}$"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "ভার্নিয়ার ধ্রুবক $= \\dfrac{s}{n} = \\dfrac{1\\ \\text{mm}}{10} = 0.1\\ \\text{mm}$, যেখানে $s$ প্রধান স্কেলের ক্ষুদ্রতম ঘরের মান এবং $n$ ভার্নিয়ার স্কেলের ঘর সংখ্যা।",
    hint: "প্রধান স্কেলের এক ঘরকে ভার্নিয়ারের ঘর সংখ্যা দিয়ে ভাগ করো।", board: ["cumilla", 2023] }),
  q({ id: "phy-004", topic: `${P}-ch1-t1`, stem: "লব্ধ রাশির উদাহরণ—", statements: ["বেগ", "ঘনত্ব", "সময়"], options: MC_BN, answer: 0, difficulty: "medium", tag: "conceptual",
    explanation: "বেগ (সরণ ÷ সময়) ও ঘনত্ব (ভর ÷ আয়তন) অন্য রাশি থেকে তৈরি, তাই লব্ধ। সময় নিজেই একটি মৌলিক রাশি।",
    trap: "সময়কে অনেকে লব্ধ রাশি ভাবে কারণ বেগ ও ত্বরণে এটি থাকে; আসলে সময় সাতটি মৌলিক রাশির একটি।", board: ["jashore", 2022] }),

  // ======================= Physics · Chapter 2 (Motion) =======================
  q({ id: "phy-011", topic: `${P}-ch2-t4`, stem: "একটি গাড়ি স্থির অবস্থান থেকে $2\\ \\text{m s}^{-2}$ সুষম ত্বরণে চলতে শুরু করলে $5\\ \\text{s}$ পরে এর বেগ কত হবে?",
    options: ["$2.5\\ \\text{m s}^{-1}$", "$7\\ \\text{m s}^{-1}$", "$10\\ \\text{m s}^{-1}$", "$20\\ \\text{m s}^{-1}$"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "$v = u + at = 0 + 2 \\times 5 = 10\\ \\text{m s}^{-1}$। স্থির অবস্থান থেকে শুরু হওয়ায় আদিবেগ $u = 0$।",
    hint: "স্থির অবস্থান থেকে শুরু মানে আদিবেগ শূন্য।",
    notes: { 0: "$2.5$ এসেছে $5 \\div 2$ থেকে, কিন্তু বেগ বের করতে ত্বরণকে সময় দিয়ে গুণ করতে হয়।", 1: "$2 + 5 = 7$; ত্বরণ ও সময় যোগ করা যায় না।", 3: "$20$ পেতে হলে সময় $10\\ \\text{s}$ হতে হতো।" },
    board: ["dhaka", 2023] }),
  q({ id: "phy-012", topic: `${P}-ch2-t2`, stem: "সুষম বৃত্তাকার গতিতে চলমান বস্তুর কোনটি পরিবর্তিত হয়?", options: ["দ্রুতি", "বেগ", "ভর", "পর্যায়কাল"], answer: 1, difficulty: "medium", tag: "tricky",
    explanation: "সুষম বৃত্তাকার গতিতে দ্রুতির মান স্থির থাকে, কিন্তু প্রতি মুহূর্তে গতির দিক বদলায়। বেগ একটি ভেক্টর রাশি, তাই দিক বদলালে বেগও বদলায়।",
    trap: "‘সুষম’ শব্দ দেখে অনেকে ভাবে কিছুই বদলায় না; দ্রুতি স্থির থাকলেও দিক বদলানোয় বেগ পরিবর্তিত হয়।",
    simpler: "দৌড়ের মাঠে একই গতিতে গোল করে দৌড়ালেও তোমার মুখ সবসময় নতুন দিকে থাকে। দিক বদলায় বলে বেগ বদলায়।", board: ["chattogram", 2024] }),
  q({ id: "phy-013", topic: `${P}-ch2-t5`, stem: "স্থির অবস্থান থেকে মুক্তভাবে পড়ন্ত একটি বস্তু প্রথম $2\\ \\text{s}$ এ কত দূরত্ব অতিক্রম করবে? ($g = 9.8\\ \\text{m s}^{-2}$)",
    options: ["$9.8\\ \\text{m}$", "$19.6\\ \\text{m}$", "$39.2\\ \\text{m}$", "$4.9\\ \\text{m}$"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "$h = \\tfrac{1}{2}gt^2 = \\tfrac{1}{2} \\times 9.8 \\times 2^2 = 19.6\\ \\text{m}$।", hint: "$h = \\tfrac{1}{2}gt^2$ সূত্রটি ব্যবহার করো।", board: ["sylhet", 2023] }),
  q({ id: "phy-014", topic: `${P}-ch2-t3`, stem: "বেগ-সময় লেখচিত্রের ঢাল কী নির্দেশ করে?", options: ["সরণ", "দ্রুতি", "ত্বরণ", "অতিক্রান্ত দূরত্ব"], answer: 2, difficulty: "easy", tag: "conceptual",
    explanation: "ঢাল $= \\dfrac{\\Delta v}{\\Delta t}$, যা ত্বরণের সংজ্ঞা। বেগ-সময় লেখচিত্রের নিচের ক্ষেত্রফল অতিক্রান্ত দূরত্ব দেয়।",
    trap: "ঢাল আর ক্ষেত্রফল গুলিয়ে ফেলো না: ঢাল দেয় ত্বরণ, ক্ষেত্রফল দেয় দূরত্ব।", board: ["barishal", 2022] }),
  q({ id: "phy-015", topic: `${P}-ch2-t2`, stem: "একজন দৌড়বিদ $100\\ \\text{m}$ দৌড় $12.5\\ \\text{s}$ এ শেষ করলে তার গড় দ্রুতি কত?",
    options: ["$6\\ \\text{m s}^{-1}$", "$8\\ \\text{m s}^{-1}$", "$10\\ \\text{m s}^{-1}$", "$12.5\\ \\text{m s}^{-1}$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "গড় দ্রুতি $= \\dfrac{\\text{মোট দূরত্ব}}{\\text{মোট সময়}} = \\dfrac{100}{12.5} = 8\\ \\text{m s}^{-1}$।", school: ["viqarunnisa", 2024] }),
  q({ id: "phy-021", topic: `${P}-ch2-t3`, stemSetId: "ss-phy-motion-1", stem: "বস্তুটির ত্বরণ কত?", options: ["$2.5\\ \\text{m s}^{-2}$", "$5\\ \\text{m s}^{-2}$", "$7.5\\ \\text{m s}^{-2}$", "$10\\ \\text{m s}^{-2}$"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "$a = \\dfrac{v - u}{t} = \\dfrac{30 - 10}{4} = 5\\ \\text{m s}^{-2}$।", board: ["dinajpur", 2024] }),
  q({ id: "phy-022", topic: `${P}-ch2-t4`, stemSetId: "ss-phy-motion-1", stem: "$4\\ \\text{s}$ এ বস্তুটি কত দূরত্ব অতিক্রম করে?", options: ["$40\\ \\text{m}$", "$60\\ \\text{m}$", "$80\\ \\text{m}$", "$120\\ \\text{m}$"], answer: 2, difficulty: "medium", tag: "formula",
    explanation: "$s = ut + \\tfrac{1}{2}at^2 = 10 \\times 4 + \\tfrac{1}{2} \\times 5 \\times 4^2 = 40 + 40 = 80\\ \\text{m}$। বিকল্পভাবে $s = \\dfrac{u+v}{2}\\,t = 20 \\times 4 = 80\\ \\text{m}$।", board: ["dinajpur", 2024] }),

  // ======================= Physics · Chapter 3 (Force) =======================
  q({ id: "phy-031", topic: `${P}-ch3-t1`, stem: "নিউটনের গতির প্রথম সূত্র থেকে কোন ধারণা পাওয়া যায়?", options: ["বলের পরিমাপ", "জড়তা", "ভরবেগের সংরক্ষণ", "ক্রিয়া ও প্রতিক্রিয়া"], answer: 1, difficulty: "medium", tag: "conceptual",
    explanation: "প্রথম সূত্র বলে, বাইরে থেকে বল প্রয়োগ না করলে স্থির বস্তু স্থির থাকে এবং গতিশীল বস্তু সুষম বেগে চলতে থাকে। বস্তুর এই অবস্থা বজায় রাখার প্রবণতাই জড়তা। বলের পরিমাপ আসে দ্বিতীয় সূত্র থেকে।",
    notes: { 0: "বলের পরিমাপ ($F = ma$) দ্বিতীয় সূত্র থেকে আসে।", 3: "ক্রিয়া-প্রতিক্রিয়া তৃতীয় সূত্রের বিষয়।" }, board: ["dhaka", 2022] }),
  q({ id: "phy-032", topic: `${P}-ch3-t1`, stem: "$5\\ \\text{kg}$ ভরের একটি বস্তুর উপর $20\\ \\text{N}$ বল প্রয়োগ করলে এর ত্বরণ কত হবে?", options: ["$0.25\\ \\text{m s}^{-2}$", "$4\\ \\text{m s}^{-2}$", "$25\\ \\text{m s}^{-2}$", "$100\\ \\text{m s}^{-2}$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$a = \\dfrac{F}{m} = \\dfrac{20}{5} = 4\\ \\text{m s}^{-2}$।", notes: { 0: "$5 \\div 20$ করা হয়েছে; ভাগটি উল্টো।", 3: "$20 \\times 5$ করলে বল পাওয়া যায় না, ত্বরণও না।" }, board: ["mymensingh", 2024] }),
  q({ id: "phy-033", topic: `${P}-ch3-t2`, stem: "ভরবেগের একক কোনটি?", options: ["$\\text{kg m s}^{-1}$", "$\\text{kg m s}^{-2}$", "$\\text{N m}$", "$\\text{J s}^{-1}$"], answer: 0, difficulty: "easy", tag: "memory",
    explanation: "ভরবেগ $p = mv$, তাই একক $\\text{kg} \\times \\text{m s}^{-1} = \\text{kg m s}^{-1}$। $\\text{kg m s}^{-2}$ হলো বলের (নিউটন) একক।", board: ["rajshahi", 2024] }),
  q({ id: "phy-034", topic: `${P}-ch3-t3`, stem: "ঘর্ষণ—", statements: ["গতির বিপরীত দিকে ক্রিয়া করে", "পিচ্ছিলকারী পদার্থ ব্যবহার করে কমানো যায়", "সর্বদা অপকারী"], options: MC_BN, answer: 0, difficulty: "medium", tag: "tricky",
    explanation: "ঘর্ষণ সবসময় আপেক্ষিক গতির বিপরীতে কাজ করে এবং তেল বা গ্রিজ দিয়ে কমানো যায়। কিন্তু ঘর্ষণ ছাড়া আমরা হাঁটতে বা লিখতেও পারতাম না, তাই এটি সর্বদা অপকারী নয়।",
    trap: "‘সর্বদা’ শব্দটি থাকলে সতর্ক হও। ঘর্ষণের সুবিধাও আছে।", board: ["cumilla", 2024] }),
  q({ id: "phy-035", topic: `${P}-ch3-t1`, stem: "নিউটনের তৃতীয় সূত্র অনুযায়ী ক্রিয়া ও প্রতিক্রিয়া বল—", options: ["একই বস্তুর উপর ক্রিয়া করে", "সমান, বিপরীতমুখী এবং ভিন্ন বস্তুর উপর ক্রিয়া করে", "সমান ও একই দিকে ক্রিয়া করে", "অসমান ও বিপরীতমুখী"], answer: 1, difficulty: "medium", tag: "conceptual",
    explanation: "ক্রিয়া ও প্রতিক্রিয়া সবসময় সমান ও বিপরীতমুখী, কিন্তু এরা দুটি ভিন্ন বস্তুর উপর ক্রিয়া করে। তাই এরা একে অপরকে বাতিল করে না।",
    trap: "‘সমান ও বিপরীত’ হলেও এরা একই বস্তুতে কাজ করে না, তাই লব্ধি শূন্য হয় না।", board: ["jashore", 2023] }),

  // ======================= Physics · Chapter 4 (Work, power, energy) =======================
  q({ id: "phy-041", topic: `${P}-ch4-t1`, stem: "কাজের SI একক কোনটি?", options: ["জুল", "ওয়াট", "নিউটন", "প্যাসকেল"], answer: 0, difficulty: "easy", tag: "memory",
    explanation: "কাজের একক জুল ($\\text{J} = \\text{N m}$)। ওয়াট ক্ষমতার, নিউটন বলের এবং প্যাসকেল চাপের একক।", board: ["dhaka", 2021] }),
  q({ id: "phy-042", topic: `${P}-ch4-t2`, stem: "$2\\ \\text{kg}$ ভরের একটি বস্তুকে ভূমি থেকে $5\\ \\text{m}$ উচ্চতায় তুললে এর বিভব শক্তি কত হবে? ($g = 9.8\\ \\text{m s}^{-2}$)", options: ["$10\\ \\text{J}$", "$49\\ \\text{J}$", "$98\\ \\text{J}$", "$196\\ \\text{J}$"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "$E_p = mgh = 2 \\times 9.8 \\times 5 = 98\\ \\text{J}$।", board: ["barishal", 2024] }),
  q({ id: "phy-043", topic: `${P}-ch4-t3`, stem: "একটি মোটর $10\\ \\text{s}$ এ $2000\\ \\text{J}$ কাজ করলে এর ক্ষমতা কত?", options: ["$20\\ \\text{W}$", "$200\\ \\text{W}$", "$2000\\ \\text{W}$", "$20000\\ \\text{W}$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$P = \\dfrac{W}{t} = \\dfrac{2000}{10} = 200\\ \\text{W}$।", board: ["sylhet", 2024] }),
  q({ id: "phy-044", topic: `${P}-ch4-t2`, stem: "কোনো বস্তুর বেগ দ্বিগুণ করা হলে এর গতিশক্তি হবে—", options: ["দ্বিগুণ", "তিনগুণ", "চারগুণ", "অর্ধেক"], answer: 2, difficulty: "medium", tag: "tricky",
    explanation: "$E_k = \\tfrac{1}{2}mv^2$; গতিশক্তি বেগের বর্গের সমানুপাতিক। বেগ $2$ গুণ হলে গতিশক্তি $2^2 = 4$ গুণ হয়।",
    trap: "বেগ দ্বিগুণ মানে শক্তিও দ্বিগুণ নয়; বর্গের কারণে চারগুণ।", hint: "সূত্রে $v$ এর ঘাত কত?", board: ["chattogram", 2023] }),

  // ======================= Physics · Chapters 5–9 =======================
  q({ id: "phy-051", topic: `${P}-ch5-t2`, stem: "চাপের SI একক কোনটি?", options: ["$\\text{N}$", "$\\text{N m}^{-2}$", "$\\text{N m}$", "$\\text{kg m}^{-3}$"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "চাপ $= \\dfrac{\\text{বল}}{\\text{ক্ষেত্রফল}}$, তাই একক $\\text{N m}^{-2}$, যাকে প্যাসকেল (Pa) বলে।", board: ["rajshahi", 2022] }),
  q({ id: "phy-052", topic: `${P}-ch5-t1`, stem: "বিশুদ্ধ পানির ঘনত্ব কত?", options: ["$100\\ \\text{kg m}^{-3}$", "$1000\\ \\text{kg m}^{-3}$", "$10\\ \\text{kg m}^{-3}$", "$1\\ \\text{kg m}^{-3}$"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "$4^\\circ\\text{C}$ তাপমাত্রায় বিশুদ্ধ পানির ঘনত্ব $1000\\ \\text{kg m}^{-3}$, অর্থাৎ $1\\ \\text{g cm}^{-3}$।", trap: "$1$ সংখ্যাটি $\\text{g cm}^{-3}$ এককে সঠিক, $\\text{kg m}^{-3}$ এককে নয়।", board: ["dhaka", 2023] }),
  q({ id: "phy-053", topic: `${P}-ch5-t3`, stem: "তরলে নিমজ্জিত বস্তুর উপর প্লবতা নির্ভর করে—", statements: ["বস্তু কর্তৃক অপসারিত তরলের আয়তনের উপর", "তরলের ঘনত্বের উপর", "বস্তুর রঙের উপর"], options: MC_BN, answer: 0, difficulty: "medium", tag: "conceptual",
    explanation: "আর্কিমিডিসের নীতি অনুযায়ী প্লবতা = অপসারিত তরলের ওজন $= V\\rho g$। তাই এটি অপসারিত আয়তন ও তরলের ঘনত্বের উপর নির্ভর করে; রঙের উপর নয়।", board: ["mymensingh", 2023] }),
  q({ id: "phy-061", topic: `${P}-ch6-t1`, stem: "পানির ত্রৈধ বিন্দুর তাপমাত্রা কত?", options: ["$273\\ \\text{K}$", "$273.16\\ \\text{K}$", "$373\\ \\text{K}$", "$0\\ \\text{K}$"], answer: 1, difficulty: "medium", tag: "memory",
    explanation: "যে তাপমাত্রায় বিশুদ্ধ পানি, বরফ ও জলীয় বাষ্প একসাথে সাম্যাবস্থায় থাকে তা $273.16\\ \\text{K}$। এই মানকে ভিত্তি ধরে কেলভিন স্কেল সংজ্ঞায়িত হয়েছিল।",
    trap: "$273\\ \\text{K}$ হলো বরফের গলনাঙ্কের কাছাকাছি মান, ত্রৈধ বিন্দু নয়।", board: ["jashore", 2024] }),
  q({ id: "phy-071", topic: `${P}-ch7-t2`, stem: "কোন মাধ্যমে শব্দের বেগ সবচেয়ে বেশি?", options: ["বায়ু", "পানি", "ইস্পাত", "শূন্যস্থান"], answer: 2, difficulty: "easy", tag: "conceptual",
    explanation: "কঠিন মাধ্যমে কণাগুলো ঘনভাবে সংযুক্ত থাকায় শব্দ সবচেয়ে দ্রুত চলে। ইস্পাতে শব্দের বেগ প্রায় $5000\\ \\text{m s}^{-1}$, পানিতে প্রায় $1500$, বায়ুতে প্রায় $340\\ \\text{m s}^{-1}$। শূন্যস্থানে শব্দ চলতেই পারে না।",
    trap: "শূন্যস্থানে আলো চলে, শব্দ নয়। শব্দের জন্য মাধ্যম লাগে।", board: ["dinajpur", 2023] }),
  q({ id: "phy-072", topic: `${P}-ch7-t1`, stem: "একটি তরঙ্গের কম্পাঙ্ক $50\\ \\text{Hz}$ এবং তরঙ্গদৈর্ঘ্য $2\\ \\text{m}$ হলে তরঙ্গবেগ কত?", options: ["$25\\ \\text{m s}^{-1}$", "$52\\ \\text{m s}^{-1}$", "$100\\ \\text{m s}^{-1}$", "$200\\ \\text{m s}^{-1}$"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "$v = f\\lambda = 50 \\times 2 = 100\\ \\text{m s}^{-1}$।", board: ["cumilla", 2022] }),
  q({ id: "phy-073", topic: `${P}-ch7-t3`, stem: "মানুষের শ্রাব্যতার সীমা কত?", options: ["$2\\ \\text{Hz}$ থেকে $2000\\ \\text{Hz}$", "$20\\ \\text{Hz}$ থেকে $20000\\ \\text{Hz}$", "$200\\ \\text{Hz}$ থেকে $200000\\ \\text{Hz}$", "$20\\ \\text{Hz}$ থেকে $2000\\ \\text{Hz}$"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "মানুষ সাধারণত $20\\ \\text{Hz}$ থেকে $20,000\\ \\text{Hz}$ কম্পাঙ্কের শব্দ শুনতে পায়। এর কম কম্পাঙ্ককে শব্দেতর ও বেশিকে শব্দোত্তর শব্দ বলে।", board: ["dhaka", 2024] }),
  q({ id: "phy-081", topic: `${P}-ch8-t2`, stem: "সমতল দর্পণে গঠিত প্রতিবিম্ব—", options: ["বাস্তব ও উল্টো", "অবাস্তব ও সোজা", "বাস্তব ও সোজা", "অবাস্তব ও উল্টো"], answer: 1, difficulty: "easy", tag: "conceptual",
    explanation: "সমতল দর্পণের প্রতিবিম্ব অবাস্তব, সোজা, লক্ষ্যবস্তুর সমান আকারের এবং দর্পণের পেছনে বস্তুর সমান দূরত্বে গঠিত হয়। তবে ডান-বাম পার্শ্ব পরিবর্তন ঘটে।", board: ["rajshahi", 2021] }),
  q({ id: "phy-082", topic: `${P}-ch8-t3`, stem: "একটি অবতল দর্পণের বক্রতার ব্যাসার্ধ $20\\ \\text{cm}$ হলে এর ফোকাস দূরত্ব কত?", options: ["$5\\ \\text{cm}$", "$10\\ \\text{cm}$", "$20\\ \\text{cm}$", "$40\\ \\text{cm}$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$f = \\dfrac{r}{2} = \\dfrac{20}{2} = 10\\ \\text{cm}$।", board: ["barishal", 2023] }),
  q({ id: "phy-091", topic: `${P}-ch9-t2`, stem: "আলো ঘন মাধ্যম থেকে হালকা মাধ্যমে যাওয়ার সময় আপতন কোণ সংকট কোণের চেয়ে বড় হলে কী ঘটে?", options: ["প্রতিসরণ", "পূর্ণ অভ্যন্তরীণ প্রতিফলন", "বিচ্ছুরণ", "ব্যতিচার"], answer: 1, difficulty: "medium", tag: "conceptual",
    explanation: "আপতন কোণ সংকট কোণের বেশি হলে আলো আর হালকা মাধ্যমে প্রবেশ করে না, পুরোটাই ঘন মাধ্যমে ফিরে আসে। একে পূর্ণ অভ্যন্তরীণ প্রতিফলন বলে। অপটিক্যাল ফাইবার এই নীতিতে কাজ করে।", board: ["sylhet", 2022] }),
  q({ id: "phy-092", topic: `${P}-ch9-t3`, stem: "লেন্সের ক্ষমতার একক কোনটি?", options: ["মিটার", "ডায়াপ্টার", "ওয়াট", "জুল"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "লেন্সের ক্ষমতা $P = \\dfrac{1}{f}$ (মিটারে)। এর একক ডায়াপ্টার (D)। $1\\ \\text{m}$ ফোকাস দূরত্বের লেন্সের ক্ষমতা $1\\ \\text{D}$।", board: ["dinajpur", 2022] }),

  // ======================= Physics · Chapters 10–14 =======================
  q({ id: "phy-101", topic: `${P}-ch10-t1`, stem: "আধানের SI একক কোনটি?", options: ["অ্যাম্পিয়ার", "কুলম্ব", "ভোল্ট", "ওহম"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "আধানের একক কুলম্ব (C)। $1\\ \\text{C} = 1\\ \\text{A} \\times 1\\ \\text{s}$।", board: ["mymensingh", 2022] }),
  q({ id: "phy-111", topic: `${P}-ch11-t1`, stem: "একটি পরিবাহীর রোধ $10\\ \\Omega$ এবং এর দুই প্রান্তের বিভব পার্থক্য $5\\ \\text{V}$ হলে এর মধ্য দিয়ে কত প্রবাহ চলবে?", options: ["$0.5\\ \\text{A}$", "$2\\ \\text{A}$", "$15\\ \\text{A}$", "$50\\ \\text{A}$"], answer: 0, difficulty: "easy", tag: "formula",
    explanation: "ওহমের সূত্র: $I = \\dfrac{V}{R} = \\dfrac{5}{10} = 0.5\\ \\text{A}$।", notes: { 1: "$10 \\div 5$ করা হয়েছে; $V$ কে $R$ দিয়ে ভাগ করতে হবে।", 3: "$V \\times R$ দিয়ে প্রবাহ পাওয়া যায় না।" }, board: ["dhaka", 2024] }),
  q({ id: "phy-112", topic: `${P}-ch11-t2`, stem: "$6\\ \\Omega$ এর দুটি রোধ সমান্তরালে যুক্ত করলে তুল্য রোধ কত হবে?", options: ["$3\\ \\Omega$", "$6\\ \\Omega$", "$12\\ \\Omega$", "$36\\ \\Omega$"], answer: 0, difficulty: "medium", tag: "formula",
    explanation: "$\\dfrac{1}{R_p} = \\dfrac{1}{6} + \\dfrac{1}{6} = \\dfrac{2}{6}$, তাই $R_p = 3\\ \\Omega$। সমান্তরাল সংযোগে তুল্য রোধ সবচেয়ে ছোট রোধের চেয়েও কম হয়।",
    trap: "$12\\ \\Omega$ হলো শ্রেণি সংযোগের উত্তর।", board: ["rajshahi", 2024] }),
  q({ id: "phy-113", topic: `${P}-ch11-t3`, stem: "$1$ কিলোওয়াট-ঘণ্টা সমান কত জুল?", options: ["$3.6 \\times 10^{3}\\ \\text{J}$", "$3.6 \\times 10^{5}\\ \\text{J}$", "$3.6 \\times 10^{6}\\ \\text{J}$", "$3.6 \\times 10^{9}\\ \\text{J}$"], answer: 2, difficulty: "medium", tag: "tricky",
    explanation: "$1\\ \\text{kWh} = 1000\\ \\text{W} \\times 3600\\ \\text{s} = 3.6 \\times 10^{6}\\ \\text{J}$।", hint: "এক ঘণ্টায় কত সেকেন্ড?", board: ["chattogram", 2022] }),
  q({ id: "phy-121", topic: `${P}-ch12-t2`, stem: "ট্রান্সফরমার কোন ধরনের প্রবাহে কাজ করে?", options: ["সমপ্রবাহ", "পর্যাবৃত্ত প্রবাহ", "উভয় প্রবাহে", "কোনোটিতেই না"], answer: 1, difficulty: "medium", tag: "conceptual",
    explanation: "ট্রান্সফরমার তড়িৎচৌম্বক আবেশের নীতিতে কাজ করে, যার জন্য চৌম্বক ফ্লাক্সের পরিবর্তন লাগে। কেবল পর্যাবৃত্ত প্রবাহই (AC) পরিবর্তনশীল ফ্লাক্স তৈরি করে।",
    trap: "সমপ্রবাহে (DC) ফ্লাক্স বদলায় না, তাই ট্রান্সফরমার কাজ করে না।", board: ["cumilla", 2023] }),
  q({ id: "phy-131", topic: `${P}-ch13-t1`, stem: "তেজস্ক্রিয়তা আবিষ্কার করেন কে?", options: ["রাদারফোর্ড", "হেনরি বেকেরেল", "মেরি কুরি", "রন্টজেন"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "১৮৯৬ সালে ফরাসি বিজ্ঞানী হেনরি বেকেরেল ইউরেনিয়াম লবণ নিয়ে কাজ করার সময় তেজস্ক্রিয়তা আবিষ্কার করেন। রন্টজেন আবিষ্কার করেন এক্স-রে।", board: ["jashore", 2022] }),
  q({ id: "phy-132", topic: `${P}-ch13-t1`, stem: "কোন রশ্মি চৌম্বক ক্ষেত্র দ্বারা বিচ্যুত হয় না?", options: ["আলফা রশ্মি", "বিটা রশ্মি", "গামা রশ্মি", "ক্যাথোড রশ্মি"], answer: 2, difficulty: "medium", tag: "conceptual",
    explanation: "গামা রশ্মি আধানবিহীন তড়িৎচৌম্বক তরঙ্গ, তাই চৌম্বক বা তড়িৎ ক্ষেত্রে বাঁকে না। আলফা (ধনাত্মক), বিটা ও ক্যাথোড রশ্মি (ঋণাত্মক) আধানযুক্ত বলে বিচ্যুত হয়।", board: ["sylhet", 2024] }),

  // ======================= Chemistry =======================
  q({ id: "chem-001", topic: `${C}-ch3-t1`, stem: "কার্বনের পারমাণবিক সংখ্যা কত?", options: ["৪", "৬", "১২", "১৪"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "কার্বনের নিউক্লিয়াসে $6$টি প্রোটন থাকে, তাই এর পারমাণবিক সংখ্যা $6$। $12$ হলো এর ভর সংখ্যা (প্রোটন + নিউট্রন)।", trap: "পারমাণবিক সংখ্যা আর ভর সংখ্যা গুলিয়ে ফেলো না।", board: ["dhaka", 2024] }),
  q({ id: "chem-002", topic: `${C}-ch4-t2`, stem: "পর্যায় সারণির কোন গ্রুপের মৌলগুলোকে নিষ্ক্রিয় গ্যাস বলা হয়?", options: ["গ্রুপ ১", "গ্রুপ ২", "গ্রুপ ১৭", "গ্রুপ ১৮"], answer: 3, difficulty: "easy", tag: "memory",
    explanation: "গ্রুপ ১৮ এর মৌলগুলোর (He, Ne, Ar, Kr, Xe, Rn) সর্ববহিঃস্থ শক্তিস্তর পূর্ণ থাকে, তাই এরা সাধারণত বিক্রিয়া করে না। এদের নিষ্ক্রিয় গ্যাস বলে।", board: ["rajshahi", 2023] }),
  q({ id: "chem-003", topic: `${C}-ch5-t1`, stem: "NaCl যৌগে কোন ধরনের বন্ধন বিদ্যমান?", options: ["সমযোজী বন্ধন", "আয়নিক বন্ধন", "ধাতব বন্ধন", "হাইড্রোজেন বন্ধন"], answer: 1, difficulty: "easy", tag: "conceptual",
    explanation: "সোডিয়াম একটি ইলেকট্রন ত্যাগ করে $\\text{Na}^+$ এবং ক্লোরিন সেটি গ্রহণ করে $\\text{Cl}^-$ আয়নে পরিণত হয়। বিপরীত আধানের আয়নের আকর্ষণে আয়নিক বন্ধন গঠিত হয়।", board: ["cumilla", 2024] }),
  q({ id: "chem-004", topic: `${C}-ch6-t2`, stem: "১ মোল কার্বন ডাইঅক্সাইডের ভর কত?", options: ["২৮ g", "৩২ g", "৪৪ g", "৮৮ g"], answer: 2, difficulty: "medium", tag: "formula",
    explanation: "$\\text{CO}_2$ এর আণবিক ভর $= 12 + 2 \\times 16 = 44$। তাই ১ মোল $\\text{CO}_2$ এর ভর $44\\ \\text{g}$।", hint: "C = 12, O = 16; অক্সিজেন পরমাণু দুটি।",
    notes: { 0: "$28$ হলো CO বা N₂ এর মোলার ভর।", 1: "$32$ হলো O₂ এর মোলার ভর।" }, board: ["jashore", 2023] }),
  q({ id: "chem-005", topic: `${C}-ch6-t1`, stem: "অ্যাভোগেড্রো সংখ্যার মান কত?", options: ["$6.022 \\times 10^{22}$", "$6.022 \\times 10^{23}$", "$3.6 \\times 10^{23}$", "$1.6 \\times 10^{-19}$"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "১ মোল যেকোনো পদার্থে $6.022 \\times 10^{23}$টি কণা (পরমাণু, অণু বা আয়ন) থাকে। $1.6 \\times 10^{-19}$ হলো একটি ইলেকট্রনের আধান (কুলম্ব)।", board: ["chattogram", 2024] }),
  q({ id: "chem-006", topic: `${C}-ch9-t1`, stem: "কোনো দ্রবণের pH এর মান $3$ হলে দ্রবণটি—", options: ["ক্ষারীয়", "নিরপেক্ষ", "অম্লীয়", "লবণাক্ত"], answer: 2, difficulty: "easy", tag: "conceptual",
    explanation: "pH $7$ এর কম হলে দ্রবণ অম্লীয়, $7$ হলে নিরপেক্ষ এবং $7$ এর বেশি হলে ক্ষারীয়।", board: ["barishal", 2024] }),
  q({ id: "chem-007", topic: `${C}-ch3-t2`, stem: "ম্যাগনেসিয়ামের (Z = 12) ইলেকট্রন বিন্যাস কোনটি?", options: ["$1s^2\\,2s^2\\,2p^6\\,3s^2$", "$1s^2\\,2s^2\\,2p^6\\,3s^1$", "$1s^2\\,2s^2\\,2p^6$", "$1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^1$"], answer: 0, difficulty: "medium", tag: "memory",
    explanation: "$12$টি ইলেকট্রন শক্তিস্তর অনুযায়ী সাজালে $1s^2\\,2s^2\\,2p^6\\,3s^2$ হয়। দ্বিতীয়টি সোডিয়ামের (Z = 11) এবং চতুর্থটি অ্যালুমিনিয়ামের (Z = 13) বিন্যাস।", board: ["sylhet", 2023] }),
  q({ id: "chem-008", topic: `${C}-ch5-t2`, stem: "সমযোজী যৌগের বৈশিষ্ট্য—", statements: ["সাধারণত পানিতে অদ্রবণীয়", "গলনাঙ্ক ও স্ফুটনাঙ্ক তুলনামূলক কম", "গলিত অবস্থায় বিদ্যুৎ পরিবহন করে"], options: MC_BN, answer: 0, difficulty: "medium", tag: "conceptual",
    explanation: "সমযোজী যৌগে আয়ন থাকে না, তাই গলিত অবস্থায়ও এরা সাধারণত বিদ্যুৎ পরিবহন করে না। এদের আন্তঃআণবিক আকর্ষণ দুর্বল, তাই গলনাঙ্ক কম এবং অধিকাংশই পানিতে অদ্রবণীয়।",
    trap: "গলিত অবস্থায় বিদ্যুৎ পরিবহন আয়নিক যৌগের বৈশিষ্ট্য।", board: ["dinajpur", 2024] }),
  q({ id: "chem-009", topic: `${C}-ch10-t2`, stem: "লোহার মরিচার সংকেত কোনটি?", options: ["$\\text{Fe}_2\\text{O}_3 \\cdot n\\text{H}_2\\text{O}$", "$\\text{FeO}$", "$\\text{Fe}_3\\text{O}_4$", "$\\text{FeCO}_3$"], answer: 0, difficulty: "medium", tag: "memory",
    explanation: "আর্দ্র বাতাসে লোহা অক্সিজেন ও পানির সাথে বিক্রিয়া করে আর্দ্র ফেরিক অক্সাইড ($\\text{Fe}_2\\text{O}_3 \\cdot n\\text{H}_2\\text{O}$) তৈরি করে, যাকে মরিচা বলে।", board: ["mymensingh", 2024] }),
  q({ id: "chem-021", topic: `${C}-ch4-t1`, stemSetId: "ss-chem-atom-1", stem: "মৌলটি পর্যায় সারণির কোন গ্রুপে অবস্থিত?", options: ["গ্রুপ ৭", "গ্রুপ ১৫", "গ্রুপ ১৭", "গ্রুপ ১৮"], answer: 2, difficulty: "medium", tag: "conceptual",
    explanation: "সর্ববহিঃস্থ স্তরে $7$টি ইলেকট্রন থাকায় মৌলটি গ্রুপ ১৭ (হ্যালোজেন) এর সদস্য। তিনটি শক্তিস্তর থাকায় এটি তৃতীয় পর্যায়ে।", board: ["rajshahi", 2024] }),
  q({ id: "chem-022", topic: `${C}-ch3-t1`, stemSetId: "ss-chem-atom-1", stem: "মৌলটির পারমাণবিক সংখ্যা কত?", options: ["৭", "১০", "১৭", "৩৫"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "নিরপেক্ষ পরমাণুতে ইলেকট্রন সংখ্যা = প্রোটন সংখ্যা $= 2 + 8 + 7 = 17$। মৌলটি ক্লোরিন। $35$ হলো ক্লোরিনের সাধারণ ভর সংখ্যা।", board: ["rajshahi", 2024] }),

  // ======================= Biology =======================
  q({ id: "bio-001", topic: `${B}-ch2-t1`, stem: "কোষের ‘শক্তিঘর’ বলা হয় কোনটিকে?", options: ["রাইবোসোম", "মাইটোকন্ড্রিয়া", "গলগি বস্তু", "লাইসোসোম"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "মাইটোকন্ড্রিয়ায় শ্বসনের মাধ্যমে খাদ্য থেকে শক্তি (ATP) উৎপন্ন হয়, তাই একে কোষের শক্তিঘর বলে।", board: ["dhaka", 2024] }),
  q({ id: "bio-002", topic: `${B}-ch4-t1`, stem: "সালোকসংশ্লেষণ কোন অঙ্গাণুতে ঘটে?", options: ["মাইটোকন্ড্রিয়া", "ক্লোরোপ্লাস্ট", "নিউক্লিয়াস", "কোষপ্রাচীর"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "ক্লোরোপ্লাস্টে থাকা ক্লোরোফিল সূর্যালোক শোষণ করে কার্বন ডাইঅক্সাইড ও পানি থেকে শর্করা তৈরি করে।", board: ["cumilla", 2023] }),
  q({ id: "bio-003", topic: `${B}-ch12-t1`, stem: "মানুষের দেহকোষে ক্রোমোসোমের সংখ্যা কত?", options: ["২৩টি", "৪৬টি", "৪৪টি", "৪৮টি"], answer: 1, difficulty: "easy", tag: "tricky",
    explanation: "মানুষের প্রতিটি দেহকোষে $23$ জোড়া অর্থাৎ $46$টি ক্রোমোসোম থাকে। জননকোষে (শুক্রাণু ও ডিম্বাণু) থাকে $23$টি।",
    trap: "‘২৩’ দেখে তাড়াহুড়ো করো না; ২৩ হলো জোড়ার সংখ্যা বা জননকোষের ক্রোমোসোম।", board: ["jashore", 2024] }),
  q({ id: "bio-004", topic: `${B}-ch3-t2`, stem: "মিয়োসিস কোষ বিভাজনে একটি মাতৃকোষ থেকে কয়টি অপত্য কোষ সৃষ্টি হয়?", options: ["২টি", "৪টি", "৮টি", "১টি"], answer: 1, difficulty: "medium", tag: "conceptual",
    explanation: "মিয়োসিসে নিউক্লিয়াস পরপর দুবার বিভাজিত হয় কিন্তু ক্রোমোসোম একবার বিভাজিত হয়। ফলে চারটি অপত্য কোষ তৈরি হয়, যাদের প্রতিটিতে ক্রোমোসোম সংখ্যা মাতৃকোষের অর্ধেক।", trap: "মাইটোসিসে ২টি অপত্য কোষ হয়, মিয়োসিসে ৪টি।", board: ["chattogram", 2023] }),
  q({ id: "bio-005", topic: `${B}-ch6-t1`, stem: "রক্তের কোন উপাদান রক্ত জমাট বাঁধতে সাহায্য করে?", options: ["লোহিত রক্তকণিকা", "শ্বেত রক্তকণিকা", "অণুচক্রিকা", "প্লাজমা"], answer: 2, difficulty: "easy", tag: "memory",
    explanation: "অণুচক্রিকা (প্লেটলেট) ক্ষতস্থানে জমা হয়ে রক্ত জমাট বাঁধার প্রক্রিয়া শুরু করে।", board: ["sylhet", 2023] }),
  q({ id: "bio-006", topic: `${B}-ch5-t1`, stem: "ভিটামিন ‘সি’—", statements: ["পানিতে দ্রবণীয়", "এর অভাবে স্কার্ভি রোগ হয়", "চর্বিতে দ্রবণীয়"], options: MC_BN, answer: 0, difficulty: "easy", tag: "memory",
    explanation: "ভিটামিন সি পানিতে দ্রবণীয়; এর অভাবে স্কার্ভি হয় (দাঁতের মাড়ি থেকে রক্ত পড়া)। চর্বিতে দ্রবণীয় ভিটামিন হলো A, D, E ও K।", board: ["barishal", 2024] }),
  q({ id: "bio-007", topic: `${B}-ch5-t2`, stem: "মানবদেহের সবচেয়ে বড় গ্রন্থি কোনটি?", options: ["অগ্ন্যাশয়", "যকৃৎ", "পিটুইটারি", "থাইরয়েড"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "যকৃৎ মানবদেহের সবচেয়ে বড় গ্রন্থি। এটি পিত্তরস তৈরি করে যা চর্বি পরিপাকে সাহায্য করে।", board: ["dinajpur", 2023] }),
  q({ id: "bio-008", topic: `${B}-ch12-t1`, stem: "DNA এর পূর্ণরূপ কোনটি?", options: ["ডাইনিউক্লিক এসিড", "ডিঅক্সিরাইবোনিউক্লিক এসিড", "রাইবোনিউক্লিক এসিড", "ডিঅক্সিরাইবোজ অ্যামাইনো এসিড"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "DNA = Deoxyribonucleic acid (ডিঅক্সিরাইবোনিউক্লিক এসিড)। RNA হলো রাইবোনিউক্লিক এসিড।", board: ["mymensingh", 2023] }),

  // ======================= Mathematics =======================
  q({ id: "math-001", topic: `${M}-ch3-t1`, stem: "$x + \\dfrac{1}{x} = 3$ হলে $x^2 + \\dfrac{1}{x^2}$ এর মান কত?", options: ["৫", "৭", "৯", "১১"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "$\\left(x + \\dfrac{1}{x}\\right)^2 = x^2 + 2 + \\dfrac{1}{x^2}$। তাই $x^2 + \\dfrac{1}{x^2} = 3^2 - 2 = 7$।", hint: "উভয় পক্ষকে বর্গ করো।",
    notes: { 2: "$9$ পেতে হলে মাঝের $2$ বাদ দিতে ভুলে গেছ।", 3: "$9 + 2$ করা হয়েছে; $2$ বিয়োগ হবে।" }, board: ["dhaka", 2024] }),
  q({ id: "math-002", topic: `${M}-ch4-t2`, stem: "$\\log_{10} 1000$ এর মান কত?", options: ["২", "৩", "১০", "১০০"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$1000 = 10^3$, তাই $\\log_{10} 1000 = 3$।", board: ["rajshahi", 2024] }),
  q({ id: "math-003", topic: `${M}-ch2-t2`, stem: "$A = \\{1, 2, 3\\}$ হলে $P(A)$ এর উপাদান সংখ্যা কত?", options: ["৩", "৬", "৮", "৯"], answer: 2, difficulty: "medium", tag: "formula",
    explanation: "$n$ সংখ্যক উপাদানবিশিষ্ট সেটের শক্তি সেটে $2^n$টি উপাদান থাকে। $2^3 = 8$।", trap: "ফাঁকা সেট $\\varnothing$ ও $A$ নিজেও $P(A)$ এর উপাদান; এদের বাদ দিয়ো না।", board: ["cumilla", 2024] }),
  q({ id: "math-004", topic: `${M}-ch6-t1`, stem: "সমবাহু ত্রিভুজের প্রত্যেকটি কোণের মান কত?", options: ["$45^\\circ$", "$60^\\circ$", "$90^\\circ$", "$120^\\circ$"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "ত্রিভুজের তিন কোণের সমষ্টি $180^\\circ$ এবং সমবাহু ত্রিভুজের কোণগুলো সমান, তাই প্রত্যেকটি $180^\\circ \\div 3 = 60^\\circ$।", board: ["sylhet", 2022] }),
  q({ id: "math-005", topic: `${M}-ch9-t1`, stem: "$\\sin^2\\theta + \\cos^2\\theta$ এর মান কত?", options: ["০", "১", "২", "$\\tan\\theta$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "এটি একটি মৌলিক ত্রিকোণমিতিক অভেদ: যেকোনো $\\theta$ এর জন্য $\\sin^2\\theta + \\cos^2\\theta = 1$।", board: ["jashore", 2023] }),
  q({ id: "math-006", topic: `${M}-ch13-t1`, stem: "$5, 8, 11, \\ldots$ ধারাটির ১০ম পদ কত?", options: ["২৯", "৩২", "৩৫", "৫০"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "প্রথম পদ $a = 5$, সাধারণ অন্তর $d = 3$। $n$তম পদ $= a + (n-1)d = 5 + 9 \\times 3 = 32$।", notes: { 2: "$5 + 10 \\times 3$ করা হয়েছে; $(n-1)$ নিতে হবে।" }, board: ["chattogram", 2024] }),
  q({ id: "math-007", topic: `${M}-ch5-t1`, stem: "$3x - 5 = 10$ হলে $x$ এর মান কত?", options: ["৩", "৫", "১৫", "$\\dfrac{5}{3}$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$3x = 10 + 5 = 15$, তাই $x = 5$।", board: ["barishal", 2022] }),
  q({ id: "math-008", topic: `${M}-ch3-t1`, stem: "$a^2 - b^2 = (a + b)(a - b)$ সূত্রের সাহায্যে—", statements: ["$51 \\times 49 = 2499$", "$101^2 - 99^2 = 400$", "$20^2 - 10^2 = 100$"], options: MC_BN, answer: 0, difficulty: "medium", tag: "tricky",
    explanation: "$51 \\times 49 = (50+1)(50-1) = 2500 - 1 = 2499$ ✓; $101^2 - 99^2 = 200 \\times 2 = 400$ ✓; $20^2 - 10^2 = 30 \\times 10 = 300$, তাই iii ভুল।", board: ["dinajpur", 2024] }),
  q({ id: "math-009", topic: `${M}-ch8-t1`, stem: "একটি বৃত্তের ব্যাসার্ধ $7\\ \\text{cm}$ হলে এর পরিধি কত? ($\\pi = \\tfrac{22}{7}$)", options: ["$22\\ \\text{cm}$", "$44\\ \\text{cm}$", "$154\\ \\text{cm}$", "$49\\ \\text{cm}$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "পরিধি $= 2\\pi r = 2 \\times \\tfrac{22}{7} \\times 7 = 44\\ \\text{cm}$। $154\\ \\text{cm}^2$ হলো এর ক্ষেত্রফল।", trap: "পরিধি ($2\\pi r$) আর ক্ষেত্রফল ($\\pi r^2$) গুলিয়ে ফেলো না।", board: ["mymensingh", 2024] }),

  // ======================= Higher Mathematics =======================
  q({ id: "hmath-001", topic: `${H}-ch10-t1`, stem: "$(1 + x)^5$ এর বিস্তৃতিতে মোট কয়টি পদ থাকবে?", options: ["৪", "৫", "৬", "৭"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "$(a + b)^n$ এর বিস্তৃতিতে $(n + 1)$টি পদ থাকে। তাই $n = 5$ হলে $6$টি পদ।", board: ["dhaka", 2023] }),
  q({ id: "hmath-002", topic: `${H}-ch12-t1`, stem: "$\\vec{a} = 3\\hat{i} + 4\\hat{j}$ হলে $|\\vec{a}|$ এর মান কত?", options: ["১", "৫", "৭", "২৫"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$|\\vec{a}| = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$।", board: ["rajshahi", 2023] }),
  q({ id: "hmath-003", topic: `${H}-ch14-t1`, stem: "একটি নিরপেক্ষ ছক্কা নিক্ষেপ করলে জোড় সংখ্যা ওঠার সম্ভাবনা কত?", options: ["$\\tfrac{1}{6}$", "$\\tfrac{1}{3}$", "$\\tfrac{1}{2}$", "$\\tfrac{2}{3}$"], answer: 2, difficulty: "easy", tag: "conceptual",
    explanation: "জোড় সংখ্যা: $2, 4, 6$ অর্থাৎ $3$টি অনুকূল ফলাফল। মোট ফলাফল $6$টি। সম্ভাবনা $= \\tfrac{3}{6} = \\tfrac{1}{2}$।", board: ["cumilla", 2022] }),

  // ======================= ICT =======================
  q({ id: "ict-001", topic: "c910-ict-ch2-t1", stem: "নিচের কোনটি ইনপুট ডিভাইস?", options: ["মনিটর", "প্রিন্টার", "কি-বোর্ড", "স্পিকার"], answer: 2, difficulty: "easy", tag: "memory",
    explanation: "কি-বোর্ড দিয়ে কম্পিউটারে তথ্য প্রবেশ করানো হয়, তাই এটি ইনপুট ডিভাইস। মনিটর, প্রিন্টার ও স্পিকার আউটপুট ডিভাইস।", board: ["dhaka", 2024] }),
  q({ id: "ict-002", topic: "c910-ict-ch2-t1", stem: "১ কিলোবাইট সমান কত বাইট?", options: ["১০০০", "১০২৪", "১০৪৮", "৫১২"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "কম্পিউটারে মেমোরি $2$ এর ঘাতে গোনা হয়: $1\\ \\text{KB} = 2^{10} = 1024$ বাইট।", trap: "দশমিক পদ্ধতির ‘কিলো = ১০০০’ এখানে খাটে না।", board: ["jashore", 2024] }),
  q({ id: "ict-003", topic: "c910-ict-ch2-t2", stem: "কম্পিউটার ভাইরাস থেকে রক্ষা পেতে কোনটি ব্যবহার করা হয়?", options: ["অ্যান্টিভাইরাস সফটওয়্যার", "স্প্রেডশিট", "ওয়ার্ড প্রসেসর", "ওয়েব ব্রাউজার"], answer: 0, difficulty: "easy", tag: "conceptual",
    explanation: "অ্যান্টিভাইরাস সফটওয়্যার ক্ষতিকর প্রোগ্রাম খুঁজে বের করে সরিয়ে দেয় বা আলাদা করে রাখে।", board: ["sylhet", 2023] }),
  q({ id: "ict-004", topic: "c910-ict-ch3-t2", stem: "স্প্রেডশিটে =SUM(A1:A3) সূত্রটি কী করে?", options: ["A1 থেকে A3 ঘরের মানগুলোর যোগফল দেখায়", "A1 ও A3 ঘরের গুণফল দেখায়", "A1 থেকে A3 ঘরের গড় দেখায়", "A3 থেকে A1 বিয়োগ করে"], answer: 0, difficulty: "easy", tag: "conceptual",
    explanation: "SUM ফাংশন একটি রেঞ্জের সব সংখ্যা যোগ করে। A1:A3 মানে A1, A2 ও A3। গড়ের জন্য AVERAGE ফাংশন লাগে।", board: ["chattogram", 2023] }),

  // ======================= Bangla 2nd paper =======================
  q({ id: "ban-001", topic: "c910-bangla-2-ch2-t1", stem: "‘বিদ্যালয়’ শব্দের সঠিক সন্ধি বিচ্ছেদ কোনটি?", options: ["বিদ্য + আলয়", "বিদ্যা + আলয়", "বিদ্যা + লয়", "বিদ + আলয়"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "আ-কারের পর আ থাকলে উভয়ে মিলে আ হয় এবং তা আগের বর্ণে যুক্ত হয়: বিদ্যা + আলয় = বিদ্যালয়।", board: ["dhaka", 2024] }),
  q({ id: "ban-002", topic: "c910-bangla-2-ch3-t1", stem: "‘চাঁদমুখ’ কোন সমাস?", options: ["উপমান কর্মধারয়", "উপমিত কর্মধারয়", "রূপক কর্মধারয়", "মধ্যপদলোপী কর্মধারয়"], answer: 1, difficulty: "medium", tag: "tricky",
    explanation: "ব্যাসবাক্য: মুখ চাঁদের ন্যায়। এখানে উপমেয় (মুখ) ও উপমান (চাঁদ) এর সমাস হয়েছে কিন্তু সাধারণ ধর্ম (সুন্দর) উল্লেখ নেই। এটি উপমিত কর্মধারয়।",
    trap: "সাধারণ ধর্ম উল্লেখ থাকলে উপমান কর্মধারয় হতো (যেমন: তুষারশুভ্র)।", board: ["rajshahi", 2023] }),
  q({ id: "ban-003", topic: "c910-bangla-2-ch1-t1", stem: "বাংলা বর্ণমালায় স্বরবর্ণ কয়টি?", options: ["১০টি", "১১টি", "৩৯টি", "৫০টি"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "বাংলা বর্ণমালায় ১১টি স্বরবর্ণ ও ৩৯টি ব্যঞ্জনবর্ণ, মোট ৫০টি বর্ণ।", board: ["cumilla", 2023] }),

  // ======================= English 2nd paper (Bangla version students also read these in English) =======================
  q({ id: "eng-001", topic: "c910-english-2-ch3-t1", stem: "Choose the correct form: She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: 1, difficulty: "easy", tag: "conceptual", version: "en",
    explanation: "With a third-person singular subject (she) in the simple present tense, the verb takes -s/-es: she goes.", board: ["dhaka", 2024] }),
  q({ id: "eng-002", topic: "c910-english-2-ch5-t1", stem: "The synonym of ‘diligent’ is—", options: ["lazy", "hardworking", "careless", "slow"], answer: 1, difficulty: "easy", tag: "memory", version: "en",
    explanation: "Diligent means showing care and effort in work, so ‘hardworking’ is the closest meaning. ‘Lazy’ is its opposite.", board: ["rajshahi", 2024] }),
  q({ id: "eng-003", topic: "c910-english-2-ch4-t1", stem: "Which sentence is in the passive voice?", options: ["The boy kicked the ball.", "The ball was kicked by the boy.", "The boy is kicking the ball.", "The boy kicks the ball."], answer: 1, difficulty: "easy", tag: "conceptual", version: "en",
    explanation: "In the passive voice the object becomes the subject and the verb is ‘be’ + past participle: The ball was kicked by the boy.", board: ["cumilla", 2023] }),
  q({ id: "eng-004", topic: "c910-english-2-ch3-t2", stem: "He has been living here ___ 2015.", options: ["for", "since", "from", "by"], answer: 1, difficulty: "easy", tag: "tricky", version: "en",
    explanation: "Use ‘since’ with a point in time (2015) and ‘for’ with a length of time (ten years).", trap: "‘From’ needs an end point too: from 2015 to 2020.", board: ["chattogram", 2024] }),

  // ======================= BGS =======================
  q({ id: "bgs-001", topic: "c910-bgs-ch1-t1", stem: "বাংলাদেশের স্বাধীনতা দিবস কোন দিন?", options: ["২১ ফেব্রুয়ারি", "২৬ মার্চ", "১৬ ডিসেম্বর", "১৪ এপ্রিল"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "২৬ মার্চ বাংলাদেশের স্বাধীনতা দিবস। ১৬ ডিসেম্বর বিজয় দিবস এবং ২১ ফেব্রুয়ারি আন্তর্জাতিক মাতৃভাষা দিবস।", board: ["dhaka", 2023] }),
  q({ id: "bgs-002", topic: "c910-bgs-ch3-t1", stem: "জাতিসংঘের সদর দপ্তর কোথায় অবস্থিত?", options: ["জেনেভা", "নিউইয়র্ক", "প্যারিস", "লন্ডন"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "জাতিসংঘের সদর দপ্তর যুক্তরাষ্ট্রের নিউইয়র্ক শহরে অবস্থিত। জেনেভায় জাতিসংঘের ইউরোপীয় কার্যালয় রয়েছে।", board: ["jashore", 2023] }),
  q({ id: "bgs-003", topic: "c910-bgs-ch2-t1", stem: "বাংলাদেশের বৃহত্তম ম্যানগ্রোভ বন কোনটি?", options: ["সুন্দরবন", "লাউয়াছড়া", "ভাওয়ালের গড়", "মধুপুরের গড়"], answer: 0, difficulty: "easy", tag: "memory",
    explanation: "সুন্দরবন বিশ্বের বৃহত্তম ম্যানগ্রোভ বনগুলোর একটি এবং ইউনেস্কো বিশ্ব ঐতিহ্য। লাউয়াছড়া, ভাওয়াল ও মধুপুর ম্যানগ্রোভ নয়।", board: ["barishal", 2023] }),

  // ======================= English version (Physics, Chemistry) =======================
  q({ id: "en-phy-001", topic: `${P}-ch1-t1`, version: "en", stem: "Which of the following is a fundamental quantity?", options: ["Force", "Acceleration", "Electric current", "Work"], answer: 2, difficulty: "easy", tag: "memory",
    explanation: "The SI system has seven fundamental quantities: length, mass, time, temperature, electric current, luminous intensity and amount of substance. Force, acceleration and work are derived.", board: ["dhaka", 2024] }),
  q({ id: "en-phy-002", topic: `${P}-ch2-t4`, version: "en", stem: "A body starts from rest with a uniform acceleration of $2\\ \\text{m s}^{-2}$. What is its velocity after $5\\ \\text{s}$?", options: ["$2.5\\ \\text{m s}^{-1}$", "$7\\ \\text{m s}^{-1}$", "$10\\ \\text{m s}^{-1}$", "$20\\ \\text{m s}^{-1}$"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "$v = u + at = 0 + 2 \\times 5 = 10\\ \\text{m s}^{-1}$. Starting from rest means $u = 0$.", board: ["rajshahi", 2024] }),
  q({ id: "en-phy-003", topic: `${P}-ch4-t3`, version: "en", stem: "The SI unit of power is—", options: ["joule", "watt", "newton", "pascal"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "Power is work done per second, measured in watts ($1\\ \\text{W} = 1\\ \\text{J s}^{-1}$).", board: ["cumilla", 2024] }),
  q({ id: "en-phy-004", topic: `${P}-ch13-t1`, version: "en", stem: "Which radiation is not deflected by a magnetic field?", options: ["Alpha rays", "Beta rays", "Gamma rays", "Cathode rays"], answer: 2, difficulty: "medium", tag: "conceptual",
    explanation: "Gamma rays are electromagnetic waves with no charge, so magnetic and electric fields do not bend them.", board: ["sylhet", 2024] }),
  q({ id: "en-chem-001", topic: `${C}-ch6-t1`, version: "en", stem: "What is the value of Avogadro's number?", options: ["$6.022 \\times 10^{22}$", "$6.022 \\times 10^{23}$", "$3.6 \\times 10^{23}$", "$1.6 \\times 10^{-19}$"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "One mole of any substance contains $6.022 \\times 10^{23}$ particles.", board: ["dhaka", 2023] }),
  q({ id: "en-chem-002", topic: `${C}-ch5-t1`, version: "en", stem: "What type of bond is present in NaCl?", options: ["Covalent", "Ionic", "Metallic", "Hydrogen"], answer: 1, difficulty: "easy", tag: "conceptual",
    explanation: "Sodium gives one electron to chlorine, forming $\\text{Na}^+$ and $\\text{Cl}^-$ ions held together by an ionic bond.", board: ["jashore", 2024] }),

  // ======================= Classes 5–8 =======================
  q({ id: "c8-sci-001", topic: "c8-science-ch4-t1", stem: "যে প্রক্রিয়ায় সবুজ উদ্ভিদ সূর্যালোকের সাহায্যে খাদ্য তৈরি করে তাকে কী বলে?", options: ["শ্বসন", "সালোকসংশ্লেষণ", "প্রস্বেদন", "অভিস্রবণ"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "সবুজ উদ্ভিদ ক্লোরোফিলের সাহায্যে সূর্যালোক, পানি ও কার্বন ডাইঅক্সাইড থেকে শর্করা তৈরি করে। এই প্রক্রিয়াকে সালোকসংশ্লেষণ বলে।" }),
  q({ id: "c8-sci-002", topic: "c8-science-ch10-t1", stem: "লিটমাস কাগজ কোন দ্রবণে লাল হয়?", options: ["এসিড", "ক্ষার", "লবণ পানি", "চিনির দ্রবণ"], answer: 0, difficulty: "easy", tag: "conceptual",
    explanation: "নীল লিটমাস কাগজ এসিডে লাল হয় এবং লাল লিটমাস ক্ষারে নীল হয়।" }),
  q({ id: "c8-math-001", topic: "c8-math-ch3-t1", stem: "একটি আয়তক্ষেত্রের দৈর্ঘ্য $8\\ \\text{cm}$ ও প্রস্থ $5\\ \\text{cm}$ হলে এর ক্ষেত্রফল কত?", options: ["$13\\ \\text{cm}^2$", "$26\\ \\text{cm}^2$", "$40\\ \\text{cm}^2$", "$80\\ \\text{cm}^2$"], answer: 2, difficulty: "easy", tag: "formula",
    explanation: "আয়তক্ষেত্রের ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ $= 8 \\times 5 = 40\\ \\text{cm}^2$। $26$ হলো পরিসীমা।", trap: "পরিসীমা ($2(a+b)$) আর ক্ষেত্রফল ($ab$) আলাদা।" }),
  q({ id: "c8-math-002", topic: "c8-math-ch4-t1", stem: "$(a + b)^2$ এর বিস্তৃতি কোনটি?", options: ["$a^2 + b^2$", "$a^2 + 2ab + b^2$", "$a^2 - 2ab + b^2$", "$a^2 + ab + b^2$"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$(a + b)^2 = (a + b)(a + b) = a^2 + 2ab + b^2$।", trap: "$a^2 + b^2$ লিখলে মাঝের $2ab$ বাদ পড়ে যায়।" }),
  q({ id: "c6-math-001", topic: "c6-math-ch1-t1", stem: "১২ ও ১৮ এর গ.সা.গু কত?", options: ["৩", "৬", "৩৬", "২১৬"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "১২ এর গুণনীয়ক: ১, ২, ৩, ৪, ৬, ১২। ১৮ এর গুণনীয়ক: ১, ২, ৩, ৬, ৯, ১৮। সবচেয়ে বড় সাধারণ গুণনীয়ক ৬। ৩৬ হলো ল.সা.গু।" }),
  q({ id: "c6-sci-001", topic: "c6-science-ch2-t1", stem: "পদার্থের কয়টি অবস্থা আমরা সাধারণত দেখি?", options: ["২টি", "৩টি", "৪টি", "৫টি"], answer: 1, difficulty: "easy", tag: "memory",
    explanation: "দৈনন্দিন জীবনে আমরা পদার্থের তিনটি অবস্থা দেখি: কঠিন, তরল ও বায়বীয়।" }),
  q({ id: "c5-sci-001", topic: "c5-science-ch5-t1", stem: "স্বাভাবিক বায়ুচাপে বিশুদ্ধ পানি কত ডিগ্রি সেলসিয়াস তাপমাত্রায় ফোটে?", options: ["০°C", "৫০°C", "১০০°C", "২১২°C"], answer: 2, difficulty: "easy", tag: "memory",
    explanation: "স্বাভাবিক বায়ুচাপে বিশুদ্ধ পানির স্ফুটনাঙ্ক ১০০°C। ২১২ হলো ফারেনহাইট স্কেলে একই তাপমাত্রা।" }),
  q({ id: "c5-math-001", topic: "c5-math-ch2-t1", stem: "৪৮০ ÷ ১২ = ?", options: ["৩০", "৪০", "৪৮", "৩৬"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "১২ × ৪০ = ৪৮০, তাই ৪৮০ ÷ ১২ = ৪০।" }),
  q({ id: "c7-eng-001", topic: "c7-english-ch4-t1", version: "en", stem: "The plural of ‘child’ is—", options: ["childs", "childes", "children", "childrens"], answer: 2, difficulty: "easy", tag: "memory",
    explanation: "‘Child’ has an irregular plural: children." }),

  // ======================= HSC =======================
  q({ id: "hsc-phy-001", topic: "hsc-physics-ch6-t1", stem: "পৃথিবী পৃষ্ঠ থেকে মুক্তিবেগের মান প্রায় কত?", options: ["$7.9\\ \\text{km s}^{-1}$", "$11.2\\ \\text{km s}^{-1}$", "$3 \\times 10^{8}\\ \\text{m s}^{-1}$", "$9.8\\ \\text{km s}^{-1}$"], answer: 1, difficulty: "medium", tag: "memory",
    explanation: "পৃথিবী পৃষ্ঠ থেকে মুক্তিবেগ $v_e = \\sqrt{2gR} \\approx 11.2\\ \\text{km s}^{-1}$। $7.9\\ \\text{km s}^{-1}$ হলো ভূপৃষ্ঠের কাছে কক্ষপথ বেগ।" }),
  q({ id: "hsc-phy-002", topic: "hsc-physics-ch8-t1", stem: "সরল ছন্দিত গতিতে কণার ত্বরণ কোনটির সমানুপাতিক?", options: ["বেগ", "সরণ", "সময়", "বিস্তার"], answer: 1, difficulty: "medium", tag: "conceptual",
    explanation: "সরল ছন্দিত গতিতে $a = -\\omega^2 x$; ত্বরণ সরণের সমানুপাতিক এবং সর্বদা সাম্যাবস্থানের দিকে।" }),
  q({ id: "hsc-ict-001", topic: "hsc-ict-ch3-t1", stem: "বাইনারি সংখ্যা $1010_2$ এর দশমিক মান কত?", options: ["৮", "১০", "১২", "১৪"], answer: 1, difficulty: "easy", tag: "formula",
    explanation: "$1010_2 = 1 \\times 2^3 + 0 \\times 2^2 + 1 \\times 2^1 + 0 \\times 2^0 = 8 + 2 = 10$।" }),
  q({ id: "hsc-chem-001", topic: "hsc-chemistry-ch2-t1", stem: "প্রধান কোয়ান্টাম সংখ্যা $n = 2$ হলে সর্বোচ্চ কয়টি ইলেকট্রন থাকতে পারে?", options: ["২", "৪", "৮", "১৮"], answer: 2, difficulty: "medium", tag: "formula",
    explanation: "একটি শক্তিস্তরে সর্বোচ্চ $2n^2$টি ইলেকট্রন থাকে। $n = 2$ হলে $2 \\times 2^2 = 8$।" }),

  // ======================= AI drafts awaiting review (CMS) =======================
  q({ id: "draft-phy-001", topic: `${P}-ch2-t4`, stem: "একটি বস্তু $20\\ \\text{m s}^{-1}$ বেগে চলতে চলতে $4\\ \\text{m s}^{-2}$ মন্দনে থামলে থামার আগে কত দূরত্ব অতিক্রম করবে?", options: ["$25\\ \\text{m}$", "$50\\ \\text{m}$", "$80\\ \\text{m}$", "$100\\ \\text{m}$"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "$v^2 = u^2 - 2as \\Rightarrow 0 = 400 - 8s \\Rightarrow s = 50\\ \\text{m}$।", source: "ai", verified: false }),
  q({ id: "draft-chem-001", topic: `${C}-ch6-t2`, stem: "$18\\ \\text{g}$ পানিতে কতটি অণু আছে?", options: ["$6.022 \\times 10^{22}$", "$6.022 \\times 10^{23}$", "$1.2 \\times 10^{24}$", "$18 \\times 10^{23}$"], answer: 1, difficulty: "medium", tag: "formula",
    explanation: "পানির মোলার ভর $18\\ \\text{g mol}^{-1}$, তাই $18\\ \\text{g} = 1$ মোল $= 6.022 \\times 10^{23}$টি অণু।", source: "ai", verified: false }),

  // ======================= Bank: every class, both versions =======================
  ...MATH_QUESTIONS,
  ...SCIENCE_QUESTIONS,
  ...SOCIAL_QUESTIONS,
  ...ICT_QUESTIONS,
  ...LANGUAGE_QUESTIONS,
  ...FIGURE_QUESTIONS,
];

/** The bank, with the English version of each science question beside its Bangla original (SYL-04). */
export const QUESTIONS: Question[] = [...BASE, ...englishTwins(BASE)];

export const questionById = new Map(QUESTIONS.map((x) => [x.id, x]));
export const stemSetById = new Map(STEM_SETS.map((s) => [s.id, s]));

/** Only verified questions ever reach students (ADR-005). */
export const LIVE_QUESTIONS = QUESTIONS.filter((x) => x.verified);
