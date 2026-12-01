import type { BadgeDef, Bilingual, GameModeDef, LeagueTier, SeasonEvent } from "@plusmcq/contracts";

/** Badges from the MCQ Software Model (Part 3) plus streak tiers and chapter badges (BDG-07). */
export const BADGES: BadgeDef[] = [
  { id: "first-win", kind: "milestone", name: { bn: "প্রথম জয়", en: "First Win" }, rule: { bn: "সাইন আপের পর ৫ প্রশ্নের ওয়ার্ম-আপ শেষ করো", en: "Finish the 5-question warm-up after sign-up" }, art: "party-popper", target: 1 },
  { id: "first-step", kind: "milestone", name: { bn: "প্রথম পদক্ষেপ", en: "First Step" }, rule: { bn: "৫০টি প্রশ্নের উত্তর দাও", en: "Answer 50 questions" }, art: "seedling", target: 50 },
  { id: "sharp-mind", kind: "accuracy", name: { bn: "তীক্ষ্ণ মস্তিষ্ক", en: "Sharp Mind" }, rule: { bn: "২৫০টি সঠিক উত্তর দাও", en: "Get 250 answers right" }, art: "brain", target: 250 },
  { id: "warrior-7", kind: "streak", name: { bn: "৭ দিনের যোদ্ধা", en: "7 Day Warrior" }, rule: { bn: "টানা ৭ দিন অনুশীলন করো", en: "Practise 7 days in a row" }, art: "fire", target: 7, tiers: [7, 20, 50, 100] },
  { id: "speed-master", kind: "speed", name: { bn: "স্পিড মাস্টার", en: "Speed Master" }, rule: { bn: "স্পিড চ্যালেঞ্জে ২০টির মধ্যে ১৮টি সঠিক", en: "18 of 20 right in a speed challenge" }, art: "high-voltage", target: 18 },
  { id: "concept-king", kind: "accuracy", name: { bn: "কনসেপ্ট কিং", en: "Concept King" }, rule: { bn: "তোমার ক্লাসের প্রশ্নে ৯৫%+ সঠিক (কমপক্ষে ৩০০টি উত্তর)", en: "95%+ correct across your class (at least 300 answered)" }, art: "crown", target: 95 },
  { id: "q-1000", kind: "milestone", name: { bn: "১,০০০ প্রশ্ন", en: "1,000 Questions" }, rule: { bn: "মোট ১,০০০টি প্রশ্নের উত্তর দাও", en: "Answer 1,000 questions" }, art: "rocket", target: 1000 },
  { id: "q-10000", kind: "milestone", name: { bn: "১০,০০০ প্রশ্ন", en: "10,000 Questions" }, rule: { bn: "মোট ১০,০০০টি প্রশ্নের উত্তর দাও", en: "Answer 10,000 questions" }, art: "gem-stone", target: 10000 },
  { id: "chapter-motion", kind: "chapter", name: { bn: "গতির ওস্তাদ", en: "Master of Motion" }, rule: { bn: "পদার্থবিজ্ঞান: গতি অধ্যায়ের সব টপিকে ‘আয়ত্ত’ স্তর, বা চ্যাপ্টার বস জয়", en: "Master every topic in Physics: Motion, or beat its chapter boss" }, art: "stopwatch", target: 1 },
  { id: "chapter-force", kind: "chapter", name: { bn: "বলের বীর", en: "Force Hero" }, rule: { bn: "পদার্থবিজ্ঞান: বল অধ্যায়ের সব টপিকে ‘আয়ত্ত’ স্তর, বা চ্যাপ্টার বস জয়", en: "Master every topic in Physics: Force, or beat its chapter boss" }, art: "flexed-biceps", target: 1 },
  { id: "subject-chemistry", kind: "subject", name: { bn: "রসায়নপ্রেমী", en: "Chemistry Lover" }, rule: { bn: "রসায়নের প্রতিটি অধ্যায় আয়ত্ত করো", en: "Master every chemistry chapter" }, art: "test-tube", target: 5 },
  { id: "live-regular", kind: "event", name: { bn: "নিয়মিত পরীক্ষার্থী", en: "Regular Examinee" }, rule: { bn: "টানা ৪টি সাপ্তাহিক লাইভ পরীক্ষায় অংশ নাও", en: "Sit 4 weekly live exams in a row" }, art: "spiral-calendar", target: 4 },
  { id: "battle-10", kind: "event", name: { bn: "ব্যাটল চ্যাম্প", en: "Battle Champ" }, rule: { bn: "১০টি ব্যাটল জেতো", en: "Win 10 battles" }, art: "crossed-swords", target: 10 },
];
export const badgeById = new Map(BADGES.map((b) => [b.id, b]));

/** Cumulative XP needed to reach a level: 50 × (n − 1) × n. */
export function xpForLevel(level: number) {
  return 50 * (level - 1) * level;
}
export function levelFromXp(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const start = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, xpIntoLevel: xp - start, xpForLevel: next - start, title: levelTitle(level) };
}
export function levelTitle(level: number): Bilingual {
  if (level < 3) return { bn: "নবীন", en: "Newcomer" };
  if (level < 6) return { bn: "অনুশীলনকারী", en: "Practiser" };
  if (level < 10) return { bn: "অধ্যবসায়ী", en: "Persevering" };
  if (level < 15) return { bn: "পারদর্শী", en: "Skilled" };
  return { bn: "বোর্ড-প্রস্তুত", en: "Board-ready" };
}

/** Ten weekly league tiers, named after rivers: you travel downstream towards the Padma. */
export const LEAGUE_TIERS: { id: LeagueTier; name: Bilingual; color: string }[] = [
  { id: "bronze", name: { bn: "ধানসিঁড়ি", en: "Dhansiri" }, color: "#b9875a" },
  { id: "silver", name: { bn: "কপোতাক্ষ", en: "Kopotakkho" }, color: "#8a9aa6" },
  { id: "gold", name: { bn: "ইছামতী", en: "Ichamati" }, color: "#d9a520" },
  { id: "sapphire", name: { bn: "গড়াই", en: "Gorai" }, color: "#3a7bd5" },
  { id: "ruby", name: { bn: "তিস্তা", en: "Teesta" }, color: "#d9467c" },
  { id: "emerald", name: { bn: "সুরমা", en: "Surma" }, color: "#0b9a69" },
  { id: "amethyst", name: { bn: "কর্ণফুলী", en: "Karnaphuli" }, color: "#8d5bd6" },
  { id: "pearl", name: { bn: "যমুনা", en: "Jamuna" }, color: "#7aa9b8" },
  { id: "obsidian", name: { bn: "মেঘনা", en: "Meghna" }, color: "#3b4a54" },
  { id: "diamond", name: { bn: "পদ্মা", en: "Padma" }, color: "#2bb3c9" },
];

export const GAME_MODES: GameModeDef[] = [
  { id: "survival", name: { bn: "সারভাইভাল", en: "Survival" }, blurb: { bn: "৫টি জীবন। ভুল করলে একটি যায়। যতক্ষণ টিকে থাকো, প্রশ্ন আসতেই থাকবে।", en: "Five lives. Each wrong answer costs one. Questions keep coming while you last." }, art: "red-heart", lives: 5, xpMultiplier: 1.2 },
  { id: "speed", name: { bn: "স্পিড চ্যালেঞ্জ", en: "Speed challenge" }, blurb: { bn: "প্রতি প্রশ্নে ৮ সেকেন্ড। ২০টি প্রশ্ন। দ্রুত ভাবো, সঠিক ভাবো।", en: "8 seconds per question. 20 questions. Think fast, think right." }, art: "high-voltage", secondsPerQuestion: 8, questions: 20, xpMultiplier: 1.5 },
  { id: "boss", name: { bn: "চ্যাপ্টার বস", en: "Chapter boss" }, blurb: { bn: "একটি অধ্যায়ের ১৫টি কঠিন প্রশ্ন। ৮০% পেলে বস হারবে, অধ্যায় ‘মাস্টার্ড’ হবে।", en: "15 hard questions from one chapter. Score 80% to beat the boss and master the chapter." }, art: "dragon", questions: 15, xpMultiplier: 2 },
  { id: "rapid", name: { bn: "র‍্যাপিড ফায়ার", en: "Rapid fire" }, blurb: { bn: "৬০ সেকেন্ডে যত বেশি পারো। ভুলে সময় কাটা যায় না, শুধু স্কোর।", en: "As many as you can in 60 seconds. Wrong answers just don't score." }, art: "stopwatch", totalSeconds: 60, xpMultiplier: 1.2 },
];

export const SEASON_EVENTS: SeasonEvent[] = [
  {
    id: "victory-week",
    name: { bn: "বিজয়ের মাস চ্যালেঞ্জ", en: "Victory Month challenge" },
    blurb: { bn: "ডিসেম্বরে ১,৬০০টি প্রশ্ন একসাথে সমাধান করো, পুরো ক্লাস মিলে।", en: "Solve 1,600 questions together as a class this December." },
    art: "trophy",
    startsAt: "2026-12-01T00:00:00+06:00",
    endsAt: "2026-12-31T23:59:00+06:00",
    goal: 1600,
    progress: 1024,
    reward: { bn: "বিশেষ ব্যাজ ও সার্টিফিকেট", en: "A special badge and certificate" },
  },
  {
    id: "test-exam-sprint",
    name: { bn: "টেস্ট পরীক্ষা স্প্রিন্ট", en: "Test-exam sprint" },
    blurb: { bn: "টানা ২১ দিন প্রতিদিন ৩০ প্রশ্ন। টেস্ট পরীক্ষার আগে পুরো সিলেবাস একবার ঘুরে আসো।", en: "30 questions a day for 21 days. One full lap of the syllabus before the test exam." },
    art: "running-shoe",
    startsAt: "2026-10-20T00:00:00+06:00",
    endsAt: "2026-11-10T23:59:00+06:00",
    goal: 21,
    progress: 9,
    reward: { bn: "স্ট্রিক ফ্রিজ ×২ ও ব্যাজ", en: "2 streak freezes and a badge" },
  },
];

/** Monthly participation draw (EVT-02): rewards effort, not rank. No cash prizes for under-18s. */
export const PRIZE_DRAW = {
  month: { bn: "নভেম্বর", en: "November" },
  rule: { bn: "এ মাসের প্রতিটি সাপ্তাহিক লাইভ পরীক্ষায় অংশ নিলেই ড্রতে নাম উঠবে।", en: "Sit every weekly live exam this month and you're in the draw." },
  prizes: [
    { art: "books", name: { bn: "৫টি বোর্ড প্রশ্নব্যাংক বই", en: "5 board question-bank books" } },
    { art: "abacus", name: { bn: "সায়েন্টিফিক ক্যালকুলেটর", en: "Scientific calculator" } },
    { art: "ticket", name: { bn: "৩ মাসের প্লাস প্ল্যান", en: "3 months of Plus" } },
  ],
  entered: 3,
  needed: 4,
};

/** Preset reactions in battles. There is no free-text chat anywhere (PRV-05). */
export const BATTLE_REACTIONS = ["👏", "🔥", "😮", "🤝", "💪", "😅"];
