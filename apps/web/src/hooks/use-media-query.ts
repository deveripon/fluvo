"use client";

import { useSyncExternalStore } from "react";

/** Subscribes to a CSS media query. Returns false on the server and on the first client render. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Tablet and up: where sheets become dialogs. */
export const useIsTablet = () => useMediaQuery("(min-width: 768px)");
/** Desktop (the `lg` breakpoint): where master/detail layouts sit side by side. */
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)");
