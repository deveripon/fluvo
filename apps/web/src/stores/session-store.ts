"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IntegrityEvent } from "@plusmcq/contracts";
import { persistStorage } from "./storage";

export interface SessionAnswer {
  choice: number | null;
  ms: number;
  /** Shown after checking (practice) or kept hidden until submit (exam). */
  checked: boolean;
}

export interface Session {
  key: string;
  kind: "practice" | "exam" | "live" | "game";
  questionIds: string[];
  /** Option order per question for shuffled exams (INT-01); identity when not shuffled. */
  optionOrder?: Record<string, number[]>;
  index: number;
  answers: Record<string, SessionAnswer>;
  flagged: string[];
  startedAt: number;
  deadline?: number;
  submittedAt?: number;
  events: IntegrityEvent[];
  deviceId?: string;
  /** Where to reopen the set, its title and chapter, for "continue where you left off" (SYL-06). */
  href?: string;
  title?: { bn: string; en: string };
  chapterId?: string;
  lastAt?: number;
}

interface SessionState {
  sessions: Record<string, Session>;
  start: (s: Omit<Session, "answers" | "flagged" | "index" | "events" | "startedAt"> & { startedAt?: number }) => Session;
  get: (key: string) => Session | undefined;
  answer: (key: string, questionId: string, answer: SessionAnswer) => void;
  goTo: (key: string, index: number) => void;
  toggleFlag: (key: string, questionId: string) => void;
  log: (key: string, event: IntegrityEvent) => void;
  submit: (key: string) => void;
  discard: (key: string) => void;
  /** Forgets every set in progress (a different account signed in). */
  clear: () => void;
}

/** In-progress practice and exams survive reloads, crashes and lost connections (PRC-07). */
export const useSessions = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: {},
      start: (s) => {
        const existing = get().sessions[s.key];
        if (existing && !existing.submittedAt) return existing;
        const session: Session = { ...s, index: 0, answers: {}, flagged: [], events: [], startedAt: s.startedAt ?? Date.now() };
        set((st) => ({ sessions: { ...st.sessions, [s.key]: session } }));
        return session;
      },
      get: (key) => get().sessions[key],
      answer: (key, questionId, answer) =>
        set((st) => {
          const s = st.sessions[key];
          if (!s) return st;
          return { sessions: { ...st.sessions, [key]: { ...s, answers: { ...s.answers, [questionId]: answer }, lastAt: Date.now() } } };
        }),
      goTo: (key, index) =>
        set((st) => {
          const s = st.sessions[key];
          if (!s) return st;
          return { sessions: { ...st.sessions, [key]: { ...s, index } } };
        }),
      toggleFlag: (key, questionId) =>
        set((st) => {
          const s = st.sessions[key];
          if (!s) return st;
          const flagged = s.flagged.includes(questionId) ? s.flagged.filter((id) => id !== questionId) : [...s.flagged, questionId];
          return { sessions: { ...st.sessions, [key]: { ...s, flagged } } };
        }),
      log: (key, event) =>
        set((st) => {
          const s = st.sessions[key];
          if (!s) return st;
          return { sessions: { ...st.sessions, [key]: { ...s, events: [...s.events, event] } } };
        }),
      submit: (key) =>
        set((st) => {
          const s = st.sessions[key];
          if (!s) return st;
          return { sessions: { ...st.sessions, [key]: { ...s, submittedAt: Date.now() } } };
        }),
      discard: (key) =>
        set((st) => {
          const next = { ...st.sessions };
          delete next[key];
          return { sessions: next };
        }),
      clear: () => set({ sessions: {} }),
    }),
    { name: "plusmcq-sessions-v1", storage: persistStorage, skipHydration: true, version: 1 },
  ),
);
