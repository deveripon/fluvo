import type { ClassLevel, ExamGoal, Group, ID, MasteryLevel, Version } from "@plusmcq/contracts";

/**
 * Who is signed in on this phone, as the server needs to know it to render the right screens.
 * The prototype keeps it in one small cookie; with the NestJS backend this is the session the
 * API returns after OTP sign-in. Demo accounts keep their seeded history; new accounts start empty.
 */

export const SESSION_COOKIE = "plusmcq-session";

export type SessionRole = "student" | "guardian" | "teacher" | "staff";
export type AccountKind = "demo" | "new";

export interface SessionStudent {
  displayName: string;
  avatarSeed: string;
  classLevel: ClassLevel;
  group: Group;
  version: Version;
  goal: ExamGoal;
  examDate?: string;
  /** The 4th (optional) subject from class 9 (SYL-05). */
  optionalSubjectId?: ID;
  schoolId?: ID;
  districtId?: ID;
}

export interface SessionOrg {
  id: ID;
  name: string;
  kind: "coaching" | "school";
  area: string;
  districtId: ID;
  ownerName: string;
  /** Trade licence or EIIN number given at sign-up. */
  licence: string;
  /** Trade licence is checked by staff before the workspace can take payments (INS-01). */
  verification: "pending" | "verified";
  /** Batches a new workspace created (BAT-01), kept short so the cookie stays small. */
  batches?: SessionBatch[];
}

export interface SessionBatch {
  id: ID;
  name: string;
  cls: ClassLevel;
  subjects: ID[];
  schedule: string;
  code: string;
  start: string;
}

export interface AppSession {
  v: 1;
  role: SessionRole;
  kind: AccountKind;
  createdAt: string;
  phone?: string;
  student?: SessionStudent;
  guardianName?: string;
  /** Children a guardian has linked with their codes (PAR-01). */
  childIds?: ID[];
  org?: SessionOrg;
  /** Guardian consent for under-18 accounts (PRV-01). */
  consent?: "pending" | "given" | "adult";
  /** Who was asked for consent, and when they answered (PRV-01). */
  guardianContact?: GuardianContact;
  /**
   * Starting level per chapter from the placement quiz (ONB-03), packed as one digit per chapter
   * in textbook order for each subject (0 not started … 4 mastered) so the cookie stays small.
   */
  placement?: Record<ID, string>;
  referredBy?: string;
  /** Institution batches the student joined with a code (INS-03, BAT-02). */
  batches?: ID[];
}

export interface GuardianContact {
  phone: string;
  relation: "mother" | "father" | "other";
  requestedAt: string;
  givenAt?: string;
}

const LEVELS: MasteryLevel[] = ["not-started", "attempted", "familiar", "proficient", "mastered"];

/** Packs chapter levels into one digit string per subject. */
export function packPlacement(levels: Record<ID, MasteryLevel>): Record<ID, string> | undefined {
  const out: Record<ID, string> = {};
  for (const [chapterId, level] of Object.entries(levels)) {
    const m = /^(.*)-ch(\d+)$/.exec(chapterId);
    if (!m || level === "not-started") continue;
    const [, subjectId, n] = m;
    const digits = (out[subjectId] ?? "").padEnd(Number(n), "0").split("");
    digits[Number(n) - 1] = String(LEVELS.indexOf(level));
    out[subjectId] = digits.join("");
  }
  return Object.keys(out).length ? out : undefined;
}

export function unpackPlacement(packed: Record<ID, string> | undefined): Record<ID, MasteryLevel> {
  const out: Record<ID, MasteryLevel> = {};
  for (const [subjectId, digits] of Object.entries(packed ?? {})) {
    digits.split("").forEach((d, i) => {
      if (d !== "0") out[`${subjectId}-ch${i + 1}`] = LEVELS[Number(d)] ?? "not-started";
    });
  }
  return out;
}

/** The placement level of one chapter, read straight from the packed form. */
export function placedLevelOf(packed: Record<ID, string> | undefined, chapterId: ID): MasteryLevel {
  const m = /^(.*)-ch(\d+)$/.exec(chapterId);
  if (!m || !packed) return "not-started";
  return LEVELS[Number(packed[m[1]]?.[Number(m[2]) - 1] ?? 0)] ?? "not-started";
}

// base64url keeps Bangla names compact and cookie-safe on both server and browser.
function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const bin = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function parseSession(raw: string | undefined | null): AppSession | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(fromBase64Url(raw)) as AppSession;
    if (value?.v !== 1 || !value.role || !value.kind) return null;
    return value;
  } catch {
    return null;
  }
}

export const serializeSession = (s: AppSession) => toBase64Url(JSON.stringify(s));

/** Reads the session cookie in the browser (it is not httpOnly: it holds no secrets, only choices). */
export function readSessionCookie(): AppSession | null {
  if (typeof document === "undefined") return null;
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return hit ? parseSession(hit.slice(SESSION_COOKIE.length + 1)) : null;
}

/** A short, readable code a guardian types to link a child (shown on the child's profile). */
export function linkCodeFor(studentId: ID): string {
  let h = 7;
  for (const ch of studentId) h = (h * 31 + ch.charCodeAt(0)) % 1_000_000;
  return String(100000 + (h % 900000));
}

export const NEW_STUDENT_ID = "stu-you";
