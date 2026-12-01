"use client";

/** Short vibration patterns. Android Chrome supports them; iOS ignores them silently. */
const PATTERNS: Record<"tap" | "success" | "error" | "warn", number | number[]> = { tap: 8, success: [12, 40, 18], error: [30, 50, 30], warn: 20 };

export function haptic(kind: keyof typeof PATTERNS = "tap") {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  if (document.documentElement.dataset.haptics === "false") return;
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    /* not allowed before a user gesture */
  }
}
