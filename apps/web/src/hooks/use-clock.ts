"use client";

import { useSyncExternalStore } from "react";
import { dayKey } from "@/lib/day";

/**
 * Shared wall clocks. Components read the time through these hooks instead of calling
 * Date.now() while rendering, so renders stay pure and every subscriber ticks together.
 */
function createClock(stepMs: number) {
  const listeners = new Set<() => void>();
  let timer: ReturnType<typeof setInterval> | undefined;
  const subscribe = (onTick: () => void) => {
    listeners.add(onTick);
    timer ??= setInterval(() => listeners.forEach((l) => l()), Math.min(stepMs, 1000));
    return () => {
      listeners.delete(onTick);
      if (!listeners.size && timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };
  };
  const read = () => Math.floor(Date.now() / stepMs) * stepMs;
  return { subscribe, read };
}

const seconds = createClock(1000);
const minutes = createClock(60_000);

/** Now, to the minute. Good for "overdue", "days left" and other coarse comparisons. */
export function useNow() {
  return useSyncExternalStore(minutes.subscribe, minutes.read, minutes.read);
}

/** Now, to the second, or null until the page has hydrated (a server-rendered countdown would be stale). */
export function useSecondClock(): number | null {
  return useSyncExternalStore(seconds.subscribe, seconds.read, () => null);
}

/**
 * Today's Dhaka date, or null on the server and while the page hydrates: a prebuilt page must not
 * bake in the day it was built on, or "new" and "skipped" would disagree with the phone's date.
 */
export function useDhakaDay(): string | null {
  return useSyncExternalStore(minutes.subscribe, () => dayKey(minutes.read()), () => null);
}
