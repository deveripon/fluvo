import type { Bilingual, ID } from "@plusmcq/contracts";
import { daysAgo, dateKey } from "@/lib/time";

export interface ChildWeek {
  childId: ID;
  minutes: number;
  questions: number;
  accuracy: number;
  accuracyChange: number;
  activeDays: boolean[];
  streak: number;
  subjects: { name: Bilingual; accuracy: number; questions: number }[];
  weak: Bilingual[];
  live: { title: Bilingual; at: string; score: number; total: number; rank?: number; of?: number }[];
  plan: { name: string; until: string; paidBy: "guardian" | "student" | "none" };
  nextExam: { label: Bilingual; date: string };
  note: Bilingual;
}

export const CHILD_WEEKS: Record<ID, ChildWeek> = {
  "stu-nusrat": {
    childId: "stu-nusrat",
    minutes: 312,
    questions: 210,
    accuracy: 0.78,
    accuracyChange: 0.06,
    activeDays: [true, true, true, false, true, true, true],
    streak: 23,
    subjects: [
      { name: { bn: "পদার্থবিজ্ঞান", en: "Physics" }, accuracy: 0.84, questions: 92 },
      { name: { bn: "গণিত", en: "Mathematics" }, accuracy: 0.81, questions: 54 },
      { name: { bn: "রসায়ন", en: "Chemistry" }, accuracy: 0.62, questions: 41 },
      { name: { bn: "জীববিজ্ঞান", en: "Biology" }, accuracy: 0.74, questions: 23 },
    ],
    weak: [
      { bn: "রসায়ন: ইলেকট্রন বিন্যাস", en: "Chemistry: electron configuration" },
      { bn: "পদার্থবিজ্ঞান: কাজ, ক্ষমতা ও শক্তি", en: "Physics: work, power and energy" },
    ],
    live: [
      { title: { bn: "গণিত লাইভ টেস্ট (৪০তম সপ্তাহ)", en: "Maths live test (week 40)" }, at: daysAgo(4), score: 6.75, total: 9, rank: 2210, of: 36377 },
      { title: { bn: "পদার্থবিজ্ঞান লাইভ টেস্ট (৩৮তম সপ্তাহ)", en: "Physics live test (week 38)" }, at: daysAgo(18), score: 22.5, total: 25, rank: 1284, of: 35730 },
    ],
    plan: { name: "Plus", until: daysAgo(-120), paidBy: "guardian" },
    nextExam: { label: { bn: "বার্ষিক পরীক্ষা", en: "Annual exam" }, date: dateKey(44) },
    note: { bn: "এ সপ্তাহে রসায়নে একটু বেশি সময় দিলে ভালো হয়। পদার্থবিজ্ঞানে চমৎকার করছে।", en: "A little more time on chemistry would help this week. Physics is going very well." },
  },
  "stu-rafid": {
    childId: "stu-rafid",
    minutes: 96,
    questions: 64,
    accuracy: 0.69,
    accuracyChange: -0.02,
    activeDays: [true, false, true, false, false, true, true],
    streak: 2,
    subjects: [
      { name: { bn: "গণিত", en: "Mathematics" }, accuracy: 0.72, questions: 30 },
      { name: { bn: "বিজ্ঞান", en: "Science" }, accuracy: 0.66, questions: 34 },
    ],
    weak: [{ bn: "গণিত: ভগ্নাংশ", en: "Maths: fractions" }],
    live: [],
    plan: { name: "Free", until: "", paidBy: "none" },
    nextExam: { label: { bn: "বার্ষিক পরীক্ষা", en: "Annual exam" }, date: dateKey(46) },
    note: { bn: "সপ্তাহে ৪ দিন অনুশীলন করেছে। প্রতিদিন ১৫ মিনিট হলে ধারা ধরে রাখা সহজ হবে।", en: "Practised 4 days this week. 15 minutes a day would make the streak easier to keep." },
  },
};

export const REPORT_HISTORY = [
  { weekOf: dateKey(-8), channel: "whatsapp" as const, delivered: true },
  { weekOf: dateKey(-15), channel: "whatsapp" as const, delivered: true },
  { weekOf: dateKey(-22), channel: "sms" as const, delivered: true },
  { weekOf: dateKey(-29), channel: "sms" as const, delivered: false },
];

export const PAY_REQUESTS = [{ from: "stu-rafid", plan: "plus", months: 3, amount: 399, at: daysAgo(1, "20:10") }];

export const PARENT_CONTROLS = {
  dailyLimitMinutes: 120,
  bedtime: { from: "22:30", to: "06:30" },
  battles: true,
  publicLeaderboards: true,
  aiTutor: true,
  photoDoubt: true,
  reportDay: "sunday",
};
