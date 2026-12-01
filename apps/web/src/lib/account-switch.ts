"use client";

import type { Student } from "@plusmcq/contracts";
import { GUARDIAN, ME, SIBLING } from "@/data/people";
import { demoAccount, useAccount, sessionFromAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { useSessions } from "@/stores/session-store";
import { clearSession, saveSession } from "./session-actions";
import type { AppSession, SessionRole } from "./session";

/** The phone numbers that open the seeded demo accounts. */
export const DEMO_NUMBERS: Record<string, SessionRole> = {
  "01711234567": "student",
  "01819876543": "guardian",
  "01712441022": "teacher",
  "01700000001": "staff",
};

/** Starts the seeded demo family on a surface (optionally as the younger sibling on a shared phone). */
export function demoSession(role: SessionRole, student: Student = ME): AppSession {
  return {
    v: 1,
    role,
    kind: "demo",
    createdAt: ME.joinedAt,
    student: {
      displayName: student.displayName,
      avatarSeed: student.avatarSeed,
      classLevel: student.classLevel,
      group: student.group,
      version: student.version,
      goal: student.goal,
      examDate: student.examDate,
      schoolId: student.schoolId,
      districtId: student.districtId,
      optionalSubjectId: student.classLevel >= 9 && student.group === "science" ? "c910-higher-math" : undefined,
    },
    guardianName: role === "guardian" ? GUARDIAN.name : undefined,
    childIds: role === "guardian" ? [ME.id, SIBLING.id] : undefined,
    consent: "given",
  };
}

/** Each profile on a shared family phone keeps its own history on the phone (ACC-05). */
const STASH = "plusmcq-profile-progress-";
function stash(key: string) {
  try {
    localStorage.setItem(STASH + key, JSON.stringify(useProgress.getState()));
  } catch {
    /* storage full or blocked: the profile starts over next time */
  }
}
function unstash(key: string): boolean {
  try {
    const raw = localStorage.getItem(STASH + key);
    if (!raw) return false;
    useProgress.setState(JSON.parse(raw));
    return true;
  } catch {
    return false;
  }
}

export async function switchToDemo(role: SessionRole, student?: Student) {
  const account = useAccount.getState();
  const nextStudent = student ?? ME;
  if (account.kind !== "demo") {
    useProgress.getState().resetDemo();
    useSessions.getState().clear();
  } else if (role === "student" && account.role === "student" && account.profile.displayName !== nextStudent.displayName) {
    stash(account.profile.displayName);
    useSessions.getState().clear();
    if (!unstash(nextStudent.displayName)) {
      if (nextStudent.id === ME.id) useProgress.getState().resetDemo();
      else useProgress.getState().resetLight(4, 420);
    }
  }
  const session = demoSession(role, student);
  account.adopt(session);
  // Only the demo student is enrolled at the coaching centre; her brother is not.
  if (role === "student") useAccount.setState({ enrolments: nextStudent.id === ME.id ? demoAccount("student").enrolments : [] });
  await saveSession(session);
}

/** A new sign-up starts with an empty history before its first answer is recorded. */
export function beginNewAccount() {
  useProgress.getState().resetFresh();
  useSessions.getState().clear();
}

export async function finishNewAccount(session: AppSession, extra?: Parameters<ReturnType<typeof useAccount.getState>["adopt"]>[1]) {
  useAccount.getState().adopt(session, extra);
  await saveSession(sessionFromAccount(useAccount.getState()));
}

export async function signOutHere() {
  useAccount.getState().signOut();
  await clearSession();
}

/** What a phone number the student is signing up with should be stored as, between sign-in and onboarding. */
const PENDING = "plusmcq-signup";
export function rememberSignup(value: { phone?: string; method: "phone" | "google" }) {
  try {
    sessionStorage.setItem(PENDING, JSON.stringify(value));
  } catch {
    /* private mode: the phone just isn't prefilled later */
  }
}
export function pendingSignup(): { phone?: string; method: "phone" | "google" } | null {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING) ?? "null");
  } catch {
    return null;
  }
}
