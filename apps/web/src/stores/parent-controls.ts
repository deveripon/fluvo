"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PARENT_CONTROLS } from "@/data/parent";
import { ME, SIBLING } from "@/data/people";
import { persistStorage } from "./storage";
import { useAccount } from "./account-store";

/**
 * PAR-07: controls a parent sets for each child. The prototype keeps them on this phone, keyed by
 * child, so switching between the parent and the child demo accounts shows them taking effect;
 * with the backend they come down with the child's session and the child can't change them.
 */
export interface ParentControls {
  dailyLimitMinutes: number;
  bedtimeOn: boolean;
  bedtime: { from: string; to: string };
  battles: boolean;
  publicLeaderboards: boolean;
  aiTutor: boolean;
  photoDoubt: boolean;
}

export const DEFAULT_CONTROLS: ParentControls = {
  dailyLimitMinutes: PARENT_CONTROLS.dailyLimitMinutes,
  bedtimeOn: true,
  bedtime: PARENT_CONTROLS.bedtime,
  battles: PARENT_CONTROLS.battles,
  publicLeaderboards: PARENT_CONTROLS.publicLeaderboards,
  aiTutor: PARENT_CONTROLS.aiTutor,
  photoDoubt: PARENT_CONTROLS.photoDoubt,
};

interface ControlsState {
  byChild: Record<string, ParentControls>;
  setFor: (childId: string, patch: Partial<ParentControls>) => void;
}

export const useParentControls = create<ControlsState>()(
  persist(
    (set) => ({
      byChild: {},
      setFor: (childId, patch) => set((s) => ({ byChild: { ...s.byChild, [childId]: { ...(s.byChild[childId] ?? DEFAULT_CONTROLS), ...patch } } })),
    }),
    { name: "plusmcq-parent-controls", storage: persistStorage, skipHydration: true, version: 1 },
  ),
);

export const controlsFor = (byChild: Record<string, ParentControls>, childId: string) => byChild[childId] ?? DEFAULT_CONTROLS;

/** The demo family's children are the only accounts a parent can link in the prototype. */
export function useLinkedStudentId(): string | null {
  return useAccount((s) => (s.role !== "student" || s.kind !== "demo" ? null : s.profile.displayName === SIBLING.displayName ? SIBLING.id : ME.id));
}

/** The controls that apply to the signed-in student, or null when no parent is linked. */
export function useMyControls(): ParentControls | null {
  const id = useLinkedStudentId();
  const byChild = useParentControls((s) => s.byChild);
  return id ? controlsFor(byChild, id) : null;
}
