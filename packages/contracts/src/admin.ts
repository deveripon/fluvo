import type { Bilingual, ID, ISODateTime } from "./common";
import type { PaymentMethod } from "./commerce";

/** What support sees when looking someone up (ADM-01). */
export interface AdminUser {
  id: ID;
  name: string;
  seed: string;
  role: "student" | "guardian" | "teacher";
  phone: string;
  plan: "plus" | "free" | "institution" | null;
  classLevel: number | null;
  joined: ISODateTime;
  lastActive: ISODateTime;
  flags: ("refund-requested" | "live-outlier")[];
  activity: { at: ISODateTime; text: Bilingual }[];
}

/** A gateway settlement line beside our order (ADM-02). */
export interface ReconRow {
  trxId: string;
  method: PaymentMethod;
  gateway: number;
  /** What our order says; null when the gateway has a payment we never created an order for. */
  ours: number | null;
  status: "matched" | "missing-order" | "pending-callback" | "amount-mismatch";
  user: string;
  at: ISODateTime;
}

/** Live numbers for a running exam (ADM-04). */
export interface LiveControlStats {
  examId: ID;
  online: number;
  started: number;
  submitted: number;
  lateJoins: number;
  p95LatencyMs: number;
  errorRate: number;
  integrityFlags: number;
  secondDevice: number;
  timeline: { t: number; rps: number }[];
}

export interface IntegrityFlag {
  id: ID;
  user: string;
  seed: string;
  reason: Bilingual;
  severity: "high" | "medium" | "low";
}

/** A help-centre, WhatsApp or Messenger conversation (ADM-03). */
export interface SupportTicket {
  id: string;
  subject: Bilingual;
  user: string;
  status: "open" | "waiting" | "solved";
  at: ISODateTime;
  messages: { from: "user" | "agent" | "system"; text: Bilingual | string; at: ISODateTime }[];
}

export interface SupportMacro {
  id: ID;
  label: Bilingual;
  text: Bilingual;
}
