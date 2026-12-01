"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { persistStorage } from "./storage";

/**
 * What this phone sends to staff that isn't a student's own progress: tutor chats the safety filter
 * flagged (TUT-05) and corrections teachers suggest from the bank (TCH-03). With the backend these
 * are API calls; in the prototype the studio on the same browser reads them from here, next to the
 * students' problem reports and explanation votes kept in the progress store (QST-07, WRL-06).
 */
export interface TutorFlag {
  id: string;
  at: string;
  text: string;
  reason: "personal" | "unsafe" | "upset" | "offtopic";
  status: "open" | "reviewed";
}
export interface TeacherCorrection {
  id: string;
  at: string;
  questionId: string;
  teacher: string;
  orgName: string;
  note: string;
  status: "open" | "fixed" | "rejected";
}

interface QueueState {
  tutorFlags: TutorFlag[];
  corrections: TeacherCorrection[];
  flagTutor: (f: Omit<TutorFlag, "id" | "at" | "status">) => void;
  suggestCorrection: (c: Omit<TeacherCorrection, "id" | "at" | "status">) => void;
  resolveFlag: (id: string) => void;
  resolveCorrection: (id: string, status: "fixed" | "rejected") => void;
}

const id = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const useReviewQueue = create<QueueState>()(
  persist(
    (set) => ({
      tutorFlags: [],
      corrections: [],
      flagTutor: (f) => set((s) => ({ tutorFlags: [{ ...f, id: id("tf"), at: new Date().toISOString(), status: "open" as const }, ...s.tutorFlags].slice(0, 200) })),
      suggestCorrection: (c) => set((s) => ({ corrections: [{ ...c, id: id("tc"), at: new Date().toISOString(), status: "open" as const }, ...s.corrections].slice(0, 200) })),
      resolveFlag: (fid) => set((s) => ({ tutorFlags: s.tutorFlags.map((f) => (f.id === fid ? { ...f, status: "reviewed" as const } : f)) })),
      resolveCorrection: (cid, status) => set((s) => ({ corrections: s.corrections.map((c) => (c.id === cid ? { ...c, status } : c)) })),
    }),
    { name: "plusmcq-review-queue", storage: persistStorage, skipHydration: true, version: 1 },
  ),
);
