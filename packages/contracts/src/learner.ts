import type { Bilingual, ID, ISODate, ISODateTime, Locale } from "./common";
import type { ClassLevel, ExamGoal, Group, MasteryLevel, Version } from "./syllabus";

export type Role = "student" | "guardian" | "teacher" | "institution-admin" | "content" | "reviewer" | "staff";

export interface School {
  id: ID;
  name: Bilingual;
  district: Bilingual;
  /** Real logo or photo from Wikipedia/Wikimedia Commons. */
  logo?: string;
  photo?: string;
  eiin?: string;
}

export interface District {
  id: ID;
  name: Bilingual;
  division: Bilingual;
}

export interface PrivacySettings {
  publicProfile: boolean;
  showOnLeaderboards: boolean;
  showSchool: boolean;
  friendRequests: "classmates" | "nobody";
}

export interface Student {
  id: ID;
  displayName: string;
  fullName: string;
  avatarSeed: string;
  phone?: string;
  classLevel: ClassLevel;
  group: Group;
  version: Version;
  goal: ExamGoal;
  examDate?: ISODate;
  schoolId?: ID;
  districtId: ID;
  guardianIds: ID[];
  joinedAt: ISODateTime;
  privacy: PrivacySettings;
  isMinor: boolean;
}

export interface Guardian {
  id: ID;
  name: string;
  avatarSeed: string;
  phone: string;
  relation: "mother" | "father" | "guardian";
  childIds: ID[];
  consentAt: ISODateTime;
  reportChannel: "sms" | "whatsapp" | "none";
  locale: Locale;
}

export interface Device {
  id: ID;
  label: string;
  kind: "android" | "ios" | "desktop";
  browser: string;
  lastActive: ISODateTime;
  current: boolean;
  city?: string;
}

export interface TopicMastery {
  topicId: ID;
  level: MasteryLevel;
  answered: number;
  correct: number;
}

/** FSRS card state per reviewed question (ts-fsrs v6 fields we keep). */
export interface ReviewCard {
  questionId: ID;
  due: ISODateTime;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
}

export interface StudyPlan {
  examDate: ISODate;
  dailyTarget: number;
  weeks: { weekOf: ISODate; chapterIds: ID[] }[];
  targetGpa?: number;
}
