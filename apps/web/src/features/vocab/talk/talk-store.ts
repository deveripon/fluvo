"use client";

import { useSyncExternalStore } from "react";
import { dayKey } from "@/lib/day";
import { TALK_LIMITS, TALK_ROLES, type TalkRole } from "./roles";

/**
 * The Talk conversations, one per role, kept on the phone only (localStorage; a blocked storage
 * just means nothing is remembered). Each keeps its last 20 turns.
 */

export interface TalkMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

interface Saved {
  role: TalkRole;
  chats: Partial<Record<TalkRole, TalkMessage[]>>;
  /** Replies received per Dhaka day, for the counter. */
  used: { day: string; n: number };
  hint: boolean;
  voice: boolean;
}

const KEY = "fluvo-talk-v1";
const EMPTY: Saved = { role: "standup", chats: {}, used: { day: "", n: 0 }, hint: false, voice: true };

let cache: Saved | null = null;
const listeners = new Set<() => void>();

function read(): Saved {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    cache = raw && typeof raw === "object" ? { ...EMPTY, ...raw, role: TALK_ROLES.includes(raw.role as TalkRole) ? (raw.role as TalkRole) : EMPTY.role } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Saved) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked or full: keep it in memory for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useTalkStore(): Saved {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const talkActions = {
  setRole: (role: TalkRole) => write({ ...read(), role }),
  setHint: (hint: boolean) => write({ ...read(), hint }),
  setVoice: (voice: boolean) => write({ ...read(), voice }),
  setChat(role: TalkRole, messages: TalkMessage[]) {
    const s = read();
    write({ ...s, chats: { ...s.chats, [role]: messages.slice(-TALK_LIMITS.turns) } });
  },
  clear(role: TalkRole) {
    const s = read();
    const chats = { ...s.chats };
    delete chats[role];
    write({ ...s, chats });
  },
  countReply() {
    const s = read();
    const day = dayKey();
    write({ ...s, used: { day, n: s.used.day === day ? s.used.n + 1 : 1 } });
  },
};

export const usedToday = (s: Saved) => (s.used.day === dayKey() ? s.used.n : 0);
