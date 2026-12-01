"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False on the server and during hydration, true afterwards. */
export function useHydrated() {
  return useSyncExternalStore(never, () => true, () => false);
}

/**
 * A browser-only value (window size, a feature check) read without an effect. The server
 * and the hydrating client both see `fallback`; the real value follows straight after.
 * `read` must return a primitive or a stable reference.
 */
export function useClientValue<T>(read: () => T, fallback: T): T {
  return useSyncExternalStore(never, read, () => fallback);
}
