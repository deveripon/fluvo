"use client";

import { DEFAULT_SESSIONS, type VocabProfile } from "@/lib/profile";
import { useVocab } from "@/stores/vocab-store";

/** Session hours that screens read before (or without) a profile: the defaults. */
export function useSessions(): { morning: number; evening: number } {
  const morning = useVocab((s) => s.profile?.morning ?? DEFAULT_SESSIONS.morning);
  const evening = useVocab((s) => s.profile?.evening ?? DEFAULT_SESSIONS.evening);
  return { morning, evening };
}

/** The profile, or null until the store has loaded and the setup is done. */
export const useProfile = (): VocabProfile | null => useVocab((s) => s.profile);
