import type { Bilingual, ClassLevel, ExamGoal, Group, Version } from "@plusmcq/contracts";

/** Shared display names for enums used across the app. */
export const GROUP_LABEL: Record<Group, Bilingual> = {
  science: { bn: "বিজ্ঞান", en: "Science" },
  business: { bn: "ব্যবসায় শিক্ষা", en: "Business Studies" },
  humanities: { bn: "মানবিক", en: "Humanities" },
  general: { bn: "সাধারণ", en: "General" },
};

export const VERSION_LABEL: Record<Version, Bilingual> = {
  bn: { bn: "বাংলা ভার্সন", en: "Bangla version" },
  en: { bn: "ইংলিশ ভার্সন", en: "English version" },
};

export const GOAL_LABEL: Record<ExamGoal, Bilingual> = {
  term: { bn: "স্কুলের পরীক্ষা", en: "School exams" },
  ssc: { bn: "এসএসসি", en: "SSC" },
  hsc: { bn: "এইচএসসি", en: "HSC" },
  "scholarship-5": { bn: "পঞ্চম শ্রেণি বৃত্তি", en: "Class 5 scholarship" },
  "scholarship-8": { bn: "অষ্টম শ্রেণি বৃত্তি", en: "Class 8 scholarship" },
};

const BN_CLASS: Record<ClassLevel, string> = { 5: "পঞ্চম", 6: "ষষ্ঠ", 7: "সপ্তম", 8: "অষ্টম", 9: "নবম", 10: "দশম", 11: "একাদশ", 12: "দ্বাদশ" };

export function classLabel(c: ClassLevel): Bilingual {
  return { bn: `${BN_CLASS[c]} শ্রেণি`, en: `Class ${c}` };
}

/** Dhaka hour for greetings, computed on the server. */
export function dhakaHour(now = new Date()) {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(now));
}
