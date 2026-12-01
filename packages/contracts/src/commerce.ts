import type { Bilingual, ID, ISODateTime } from "./common";

export type PlanId = "free" | "plus" | "family" | "institution";
export type PlanLength = 1 | 3 | 6 | 12 | 24;
export type PaymentMethod = "bkash" | "nagad" | "rocket" | "card" | "play";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface PlanPrice {
  plan: PlanId;
  months: PlanLength;
  /** Taka, VAT included. */
  price: number;
  label: Bilingual;
  popular?: boolean;
}

/** Every limit lives in one table and is enforced by the API (PLA-06). */
export interface Entitlements {
  plan: PlanId;
  dailyPracticeLimit: number | null;
  tutorMessagesPerDay: number;
  customSets: boolean;
  spacedReview: boolean;
  fullAnalytics: boolean;
  offlineChapters: number;
  expiresAt?: ISODateTime;
  trialEndsAt?: ISODateTime;
}

export interface Payment {
  id: ID;
  trxId: string;
  method: PaymentMethod;
  plan: PlanId;
  months: PlanLength;
  amount: number;
  vat: number;
  status: PaymentStatus;
  paidAt: ISODateTime;
  paidBy: "student" | "guardian" | "institution";
  coupon?: string;
}

export interface Coupon {
  code: string;
  percentOff: number;
  label: Bilingual;
  expiresAt: ISODateTime;
}

export interface Referral {
  code: string;
  invited: number;
  joined: number;
  daysEarned: number;
  cashEarned?: number;
}
