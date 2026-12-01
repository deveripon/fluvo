"use client";

import { useEffect } from "react";
import { useAccount } from "@/stores/account-store";

/** Mirrors device-only settings onto <html> so CSS and helpers can read them. */
export function DocumentPrefs() {
  const haptics = useAccount((s) => s.haptics);
  useEffect(() => {
    document.documentElement.dataset.haptics = String(haptics);
  }, [haptics]);
  return null;
}
