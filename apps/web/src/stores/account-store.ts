"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ClassLevel, ExamGoal, Group, MasteryLevel, Payment, PlanId, PrivacySettings, Version } from "@plusmcq/contracts";
import { GUARDIAN, ME, SIBLING } from "@/data/people";
import { NOTIFICATION_PREFS, DOWNLOADS, type AppNotification } from "@/data/account";
import { SUBSCRIPTION } from "@/data/billing";
import { CHILD_SAFE } from "@/data/defaults";
import { packPlacement, unpackPlacement, type AccountKind, type AppSession, type GuardianContact, type SessionBatch, type SessionOrg, type SessionRole } from "@/lib/session";
import { persistStorage } from "./storage";

export type DemoRole = SessionRole;

export interface ProfileDraft {
  classLevel: ClassLevel;
  group: Group;
  version: Version;
  goal: ExamGoal;
  displayName: string;
  avatarSeed: string;
  examDate?: string;
  optionalSubjectId?: string;
  schoolId?: string;
  districtId?: string;
}

/** New accounts are private by default (PRV-02); the demo student has opted in to public boards. */
export const CHILD_SAFE_PRIVACY: PrivacySettings = CHILD_SAFE;

export interface Enrolment {
  orgId: string;
  orgName: string;
  batchId: string;
  batchName: string;
  joinedAt: string;
}

interface AccountState {
  signedIn: boolean;
  role: DemoRole;
  kind: AccountKind;
  createdAt: string;
  phone?: string;
  profile: ProfileDraft;
  guardianName?: string;
  childIds: string[];
  org?: SessionOrg;
  consent?: AppSession["consent"];
  guardianContact?: GuardianContact;
  placement: Record<string, MasteryLevel>;
  referredBy?: string;
  plan: PlanId;
  planExpiresAt: string;
  trialEndsAt?: string;
  privacy: PrivacySettings;
  notifications: typeof NOTIFICATION_PREFS;
  downloads: string[];
  revokedDevices: string[];
  sharedPhone: boolean;
  /** 4-digit PINs for profiles on a shared family phone (ACC-05), keyed by student id. */
  profilePins: Record<string, string>;
  sound: boolean;
  haptics: boolean;
  readNotifications: string[];
  battleRating: number;
  /** Battle rating per subject (BTL-05). */
  battleRatings: Record<string, number>;
  /** Approved extra time for exams, in percent (LNG-05). */
  extraTimePct: 0 | 25 | 50;
  /** Live exams the student registered for (LIV-02), with what the reminder needs. */
  registeredLive: string[];
  liveReminders: Record<string, { title: { bn: string; en: string }; startsAt: string }>;
  /** Reminders and alerts raised on this phone (NTF-01, NTF-02), newest first. */
  inbox: AppNotification[];
  /** Friends added by invite code (LGE-04). */
  friends: { code: string; name: string; seed: string; addedAt: string }[];
  /** Pending account deletion with a 14-day grace period (PRV-04). */
  deletionRequestedAt?: string;
  /** Refund requests by payment id (REN-03). */
  refunds: Record<string, string>;
  /** Payments made on this phone in the prototype, newest first (REN-02, REN-03). */
  payments: Payment[];
  /** Institution batches joined with a code; enrolled students get Plus (INS-03, INS-05). */
  enrolments: Enrolment[];
  /** Free hours a day for study, which the plan is built from (AIC-02). */
  studyHours: number;
  /** Plan chapters the student ticked off by hand. */
  planTicks: string[];

  signIn: (role: DemoRole) => void;
  signOut: () => void;
  setProfile: (patch: Partial<ProfileDraft>) => void;
  setPrivacy: (patch: Partial<PrivacySettings>) => void;
  setNotifications: (patch: Partial<typeof NOTIFICATION_PREFS>) => void;
  activatePlan: (plan: PlanId, months: number) => void;
  startTrial: (days: number) => void;
  toggleDownload: (chapterId: string) => void;
  revokeDevice: (id: string) => void;
  setSharedPhone: (on: boolean) => void;
  setProfilePin: (studentId: string, pin: string) => void;
  setSound: (on: boolean) => void;
  setHaptics: (on: boolean) => void;
  markRead: (ids: string[]) => void;
  adjustRating: (delta: number, subjectId?: string) => void;
  setExtraTime: (pct: 0 | 25 | 50) => void;
  toggleLive: (examId: string, info?: { title: { bn: string; en: string }; startsAt: string }) => void;
  pushInbox: (n: Omit<AppNotification, "read">) => void;
  addFriend: (friend: { code: string; name: string; seed: string }) => void;
  addOrgBatch: (batch: SessionBatch) => void;
  requestDeletion: () => void;
  cancelDeletion: () => void;
  requestRefund: (paymentId: string) => void;
  recordPayment: (payment: Payment) => void;
  linkChild: (studentId: string) => void;
  enrol: (e: Omit<Enrolment, "joinedAt">) => void;
  setStudyHours: (h: number) => void;
  togglePlanTick: (chapterId: string) => void;
  leaveBatch: (batchId: string) => void;
  setConsent: (consent: AppSession["consent"], contact?: GuardianContact) => void;
  setPlacement: (levels: Record<string, MasteryLevel>) => void;
  /** Loads a whole account (after sign-in or onboarding) into the store. */
  adopt: (session: AppSession, extra?: Partial<Pick<AccountState, "plan" | "planExpiresAt" | "trialEndsAt" | "privacy">>) => void;
}

const addMonths = (iso: string, months: number) => {
  const d = new Date(Math.max(Date.parse(iso), Date.now()));
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

const meProfile = (s = ME): ProfileDraft => ({
  classLevel: s.classLevel,
  group: s.group,
  version: s.version,
  goal: s.goal,
  displayName: s.displayName,
  avatarSeed: s.avatarSeed,
  examDate: s.examDate,
  schoolId: s.schoolId,
  districtId: s.districtId,
  optionalSubjectId: s.classLevel >= 9 && s.group === "science" ? "c910-higher-math" : undefined,
});

/** What a demo account looks like when it is first opened. */
export function demoAccount(role: DemoRole) {
  return {
    signedIn: true,
    role,
    kind: "demo" as AccountKind,
    createdAt: ME.joinedAt,
    phone: undefined,
    profile: meProfile(),
    guardianName: role === "guardian" ? GUARDIAN.name : undefined,
    childIds: [ME.id, SIBLING.id],
    org: undefined,
    consent: "given" as const,
    guardianContact: { phone: GUARDIAN.phone.replace(/\D/g, ""), relation: GUARDIAN.relation === "guardian" ? "other" : GUARDIAN.relation, requestedAt: GUARDIAN.consentAt, givenAt: GUARDIAN.consentAt } as GuardianContact | undefined,
    placement: {} as Record<string, MasteryLevel>,
    referredBy: undefined,
    plan: SUBSCRIPTION.plan,
    planExpiresAt: SUBSCRIPTION.expiresAt,
    trialEndsAt: undefined,
    privacy: ME.privacy,
    downloads: DOWNLOADS.map((d) => d.chapterId),
    battleRating: 1342,
    battleRatings: { "c910-physics": 1342, "c910-chemistry": 1288, "c910-math": 1365 },
    registeredLive: ["live-41"],
    friends: [],
    deletionRequestedAt: undefined,
    refunds: {},
    payments: [] as Payment[],
    enrolments: [{ orgId: "org-pathshala", orgName: "Pathshala Academy", batchId: "b-ssc28-a", batchName: "SSC 2028 Science — A", joinedAt: "2026-06-14T10:00:00.000Z" }] as Enrolment[],
  };
}

/** A brand-new account: nothing saved, child-safe privacy, no plan until the trial starts. */
export function freshAccount(role: DemoRole) {
  return {
    ...demoAccount(role),
    kind: "new" as AccountKind,
    createdAt: new Date().toISOString(),
    guardianName: undefined,
    childIds: [] as string[],
    consent: undefined,
    guardianContact: undefined,
    plan: "free" as PlanId,
    planExpiresAt: new Date().toISOString(),
    privacy: CHILD_SAFE_PRIVACY,
    downloads: [] as string[],
    battleRating: 1200,
    battleRatings: {} as Record<string, number>,
    registeredLive: [] as string[],
    enrolments: [] as Enrolment[],
  };
}

export const useAccount = create<AccountState>()(
  persist(
    (set) => ({
      ...demoAccount("student"),
      notifications: NOTIFICATION_PREFS,
      revokedDevices: [],
      sharedPhone: false,
      profilePins: {},
      studyHours: 2,
      planTicks: [],
      liveReminders: {},
      inbox: [],
      sound: true,
      haptics: true,
      readNotifications: [],
      extraTimePct: 0,

      signIn: (role) => set({ signedIn: true, role }),
      signOut: () => set({ signedIn: false }),
      setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      setPrivacy: (patch) => set((s) => ({ privacy: { ...s.privacy, ...patch } })),
      setNotifications: (patch) => set((s) => ({ notifications: { ...s.notifications, ...patch } })),
      // Time credit: a new purchase extends from the current expiry, never cuts it short (PAY-05).
      activatePlan: (plan, months) => set((s) => ({ plan, planExpiresAt: addMonths(s.planExpiresAt, months), trialEndsAt: undefined })),
      startTrial: (days) => {
        const end = new Date(Date.now() + days * 86_400_000).toISOString();
        set({ plan: "plus", trialEndsAt: end, planExpiresAt: end });
      },
      toggleDownload: (chapterId) =>
        set((s) => ({ downloads: s.downloads.includes(chapterId) ? s.downloads.filter((c) => c !== chapterId) : [...s.downloads, chapterId] })),
      revokeDevice: (id) => set((s) => ({ revokedDevices: [...s.revokedDevices, id] })),
      setSharedPhone: (on) => set({ sharedPhone: on }),
      setProfilePin: (studentId, pin) => set((s) => ({ profilePins: { ...s.profilePins, [studentId]: pin } })),
      setSound: (on) => set({ sound: on }),
      setHaptics: (on) => set({ haptics: on }),
      markRead: (ids) => set((s) => ({ readNotifications: Array.from(new Set([...s.readNotifications, ...ids])) })),
      adjustRating: (delta, subjectId) =>
        set((s) => ({
          battleRating: s.battleRating + delta,
          battleRatings: subjectId ? { ...s.battleRatings, [subjectId]: (s.battleRatings[subjectId] ?? 1200) + delta } : s.battleRatings,
        })),
      setExtraTime: (pct) => set({ extraTimePct: pct }),
      toggleLive: (examId, info) =>
        set((s) => {
          const on = s.registeredLive.includes(examId);
          const liveReminders = { ...s.liveReminders };
          if (on) delete liveReminders[examId];
          else if (info) liveReminders[examId] = info;
          return { registeredLive: on ? s.registeredLive.filter((x) => x !== examId) : [...s.registeredLive, examId], liveReminders };
        }),
      pushInbox: (n) => set((s) => (s.inbox.some((x) => x.id === n.id) ? s : { inbox: [{ ...n, read: false }, ...s.inbox].slice(0, 40) })),
      addOrgBatch: (batch) => set((s) => (s.org ? { org: { ...s.org, batches: [...(s.org.batches ?? []), batch].slice(-12) } } : s)),
      addFriend: (friend) => set((s) => (s.friends.some((f) => f.code === friend.code) ? s : { friends: [...s.friends, { ...friend, addedAt: new Date().toISOString() }] })),
      requestDeletion: () => set({ deletionRequestedAt: new Date().toISOString() }),
      cancelDeletion: () => set({ deletionRequestedAt: undefined }),
      // REN-03: a refund ends the Plus it paid for straight away.
      requestRefund: (paymentId) => set((s) => ({ refunds: { ...s.refunds, [paymentId]: new Date().toISOString() }, plan: "free", planExpiresAt: new Date().toISOString(), trialEndsAt: undefined })),
      recordPayment: (payment) => set((s) => ({ payments: [payment, ...s.payments] })),
      linkChild: (studentId) => set((s) => (s.childIds.includes(studentId) ? s : { childIds: [...s.childIds, studentId] })),
      setStudyHours: (h) => set({ studyHours: h }),
      togglePlanTick: (id) => set((s) => ({ planTicks: s.planTicks.includes(id) ? s.planTicks.filter((x) => x !== id) : [...s.planTicks, id] })),
      enrol: (e) => set((s) => (s.enrolments.some((x) => x.batchId === e.batchId) ? s : { enrolments: [...s.enrolments, { ...e, joinedAt: new Date().toISOString() }] })),
      leaveBatch: (batchId) => set((s) => ({ enrolments: s.enrolments.filter((x) => x.batchId !== batchId) })),
      setConsent: (consent, contact) => set((s) => ({ consent, guardianContact: contact ?? s.guardianContact })),
      setPlacement: (levels) => set((s) => ({ placement: { ...s.placement, ...levels } })),
      adopt: (session, extra) =>
        set((s) => {
          // Moving between the demo family's surfaces keeps their settings; a different account starts over.
          const same = s.kind === session.kind && (session.kind === "demo" || s.phone === session.phone);
          const base = same ? { profile: s.profile, childIds: s.childIds } : session.kind === "demo" ? demoAccount(session.role) : freshAccount(session.role);
          return {
            ...base,
            signedIn: true,
            role: session.role,
            kind: session.kind,
            createdAt: session.createdAt,
            phone: session.phone,
            profile: session.student ? { ...base.profile, ...session.student } : base.profile,
            guardianName: session.guardianName ?? (same ? s.guardianName : undefined),
            childIds: session.childIds ?? base.childIds,
            org: session.org ?? (same ? s.org : undefined),
            consent: session.consent,
            guardianContact: session.guardianContact ?? (same ? s.guardianContact : session.kind === "demo" ? demoAccount(session.role).guardianContact : undefined),
            placement: session.placement ? unpackPlacement(session.placement) : same ? s.placement : {},
            referredBy: session.referredBy,
            enrolments: same ? s.enrolments : session.kind === "demo" && session.role === "student" ? demoAccount("student").enrolments : [],
            ...(same ? {} : { readNotifications: [], profilePins: {}, sharedPhone: false, inbox: [], liveReminders: {}, planTicks: [], payments: [], refunds: {}, friends: [], deletionRequestedAt: undefined }),
            ...extra,
          };
        }),
    }),
    {
      name: "plusmcq-account-v1",
      storage: persistStorage,
      skipHydration: true,
      version: 3,
      migrate: (persisted) => {
        const p = persisted as Partial<AccountState>;
        return { ...demoAccount("student"), ...p, enrolments: p.enrolments ?? (p.kind === "new" ? [] : demoAccount("student").enrolments) } as unknown as AccountState;
      },
    },
  ),
);

/** The session the server should see for what this phone holds. */
export function sessionFromAccount(s: Pick<AccountState, "role" | "kind" | "createdAt" | "phone" | "profile" | "guardianName" | "childIds" | "org" | "consent" | "guardianContact" | "placement" | "referredBy" | "enrolments">): AppSession {
  return {
    v: 1,
    role: s.role,
    kind: s.kind,
    createdAt: s.createdAt,
    phone: s.phone,
    student: s.role === "student" || s.kind === "demo" ? { ...s.profile } : undefined,
    guardianName: s.guardianName,
    childIds: s.role === "guardian" ? s.childIds : undefined,
    org: s.org,
    consent: s.consent,
    guardianContact: s.guardianContact,
    placement: packPlacement(s.placement),
    batches: s.role === "student" && s.enrolments.length ? s.enrolments.map((e) => e.batchId) : undefined,
    referredBy: s.referredBy,
  };
}
