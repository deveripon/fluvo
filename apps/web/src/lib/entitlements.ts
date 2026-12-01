"use client";

import type { Entitlements, PlanId } from "@plusmcq/contracts";
import { ENTITLEMENTS } from "@/data/billing";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { useNow } from "@/hooks/use-clock";

/**
 * PLA-06: every limit is read from the one entitlements table. The NestJS API enforces the same
 * table on the server; screens only use this to explain what is locked and why.
 */
export type PlanSource = "plan" | "trial" | "institution" | "free";

export function resolvePlan(a: { plan: PlanId; planExpiresAt: string; trialEndsAt?: string; enrolments: { orgName: string }[] }, now: number): { plan: PlanId; source: PlanSource; until?: string; orgName?: string } {
  if (a.plan !== "free" && Date.parse(a.planExpiresAt) > now) return { plan: a.plan, source: a.trialEndsAt ? "trial" : "plan", until: a.planExpiresAt };
  // INS-05: a student enrolled in an institution has Plus for as long as they are enrolled.
  if (a.enrolments.length) return { plan: "institution", source: "institution", orgName: a.enrolments[0].orgName };
  return { plan: "free", source: "free" };
}

export function useEntitlements(): Entitlements & { source: PlanSource; isPlus: boolean; orgName?: string; until?: string; usedToday: number; leftToday: number | null } {
  const now = useNow();
  const plan = useAccount((s) => s.plan);
  const planExpiresAt = useAccount((s) => s.planExpiresAt);
  const trialEndsAt = useAccount((s) => s.trialEndsAt);
  const enrolments = useAccount((s) => s.enrolments);
  const usedToday = useProgress((s) => s.todayDone);
  const r = resolvePlan({ plan, planExpiresAt, trialEndsAt, enrolments }, now);
  const e = ENTITLEMENTS[r.plan];
  return {
    ...e,
    source: r.source,
    isPlus: r.plan !== "free",
    orgName: r.orgName,
    until: r.until,
    usedToday,
    leftToday: e.dailyPracticeLimit === null ? null : Math.max(0, e.dailyPracticeLimit - usedToday),
  };
}
