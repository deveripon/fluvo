import type { Bilingual, ID, ISODate, ISODateTime } from "./common";
import type { Difficulty } from "./question";

/** XP table from the MCQ Software Model, Part 3 (ADR-010). */
export const XP_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 5, medium: 10, hard: 20 };
/** Answers faster than this earn nothing (anti-farming, XPL-02). */
export const MIN_ANSWER_MS = 2000;

export interface LevelInfo {
  level: number;
  xpIntoLevel: number;
  xpForLevel: number;
  title: Bilingual;
}

export type BadgeKind = "milestone" | "streak" | "accuracy" | "speed" | "chapter" | "subject" | "event";

export interface BadgeDef {
  id: ID;
  kind: BadgeKind;
  name: Bilingual;
  rule: Bilingual;
  /** Fluent 3D emoji used as the badge art. */
  art: string;
  target: number;
  tiers?: number[];
}

export interface BadgeProgress {
  badgeId: ID;
  value: number;
  earnedAt?: ISODateTime;
}

export interface StreakState {
  current: number;
  longest: number;
  lastActive: ISODate;
  freezes: number;
  /** Days marked as paused for board exams or Eid (STK-06). */
  pausedDays: ISODate[];
  repairableUntil?: ISODateTime;
  history: { date: ISODate; done: boolean; frozen?: boolean; paused?: boolean }[];
}

export type LeagueTier = "bronze" | "silver" | "gold" | "sapphire" | "ruby" | "emerald" | "amethyst" | "pearl" | "obsidian" | "diamond";

export interface LeagueMember {
  studentId: ID;
  displayName: string;
  avatarSeed: string;
  xp: number;
  rank: number;
  schoolId?: ID;
  isYou?: boolean;
  trend: "up" | "down" | "same";
}

export interface League {
  id: ID;
  tier: LeagueTier;
  weekEndsAt: ISODateTime;
  promote: number;
  relegate: number;
  members: LeagueMember[];
}

export type GameModeId = "survival" | "speed" | "boss" | "rapid" | "daily";

export interface GameModeDef {
  id: GameModeId;
  name: Bilingual;
  blurb: Bilingual;
  art: string;
  lives?: number;
  secondsPerQuestion?: number;
  totalSeconds?: number;
  questions?: number;
  xpMultiplier: number;
}

export type BattleStatus = "matching" | "ready" | "playing" | "finished";

export interface BattlePlayer {
  id: ID;
  displayName: string;
  avatarSeed: string;
  rating: number;
  isBot?: boolean;
  schoolId?: ID;
}

export interface Battle {
  id: ID;
  chapterId?: ID;
  subjectId: ID;
  status: BattleStatus;
  players: [BattlePlayer, BattlePlayer];
  questionIds: ID[];
  secondsPerQuestion: number;
  /** Preset reactions only; there is no free-text chat (BTL-06, PRV-05). */
  reactions: string[];
}

export interface SeasonEvent {
  id: ID;
  name: Bilingual;
  blurb: Bilingual;
  art: string;
  startsAt: ISODateTime;
  endsAt: ISODateTime;
  goal: number;
  progress: number;
  reward: Bilingual;
}
