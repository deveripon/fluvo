"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useFormat } from "@/components/providers/prefs-provider";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { practiceCopy } from "@/features/practice/copy";

const KEY = "plusmcq-sitting";
/** A gap this long between answers ends a sitting. */
const GAP = 15 * 60_000;

type Sitting = { start: number; last: number; nudged: boolean };
function read(): Sitting | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
function write(s: Sitting) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* blocked storage: no nudge this time */
  }
}

/**
 * PRV-06: after a long sitting (45 minutes by default, set in Settings) a gentle break suggestion.
 * It is a toast, so it never stops a question, and it stays quiet in exams and live tests.
 */
export function BreakNudge() {
  const c = useCopy(practiceCopy);
  const fmt = useFormat();
  const after = useAccount((s) => s.notifications.healthyUse.breakAfterMinutes);
  const role = useAccount((s) => s.role);

  useEffect(() => {
    if (role !== "student" || after <= 0) return;
    return useProgress.subscribe((s, prev) => {
      if (s.counters.answered <= prev.counters.answered) return;
      const now = Date.now();
      const cur = read();
      const sitting = !cur || now - cur.last > GAP ? { start: now, last: now, nudged: false } : { ...cur, last: now };
      const minutes = Math.round((now - sitting.start) / 60_000);
      const inExam = /^\/(exam|live)\//.test(location.pathname);
      if (!sitting.nudged && !inExam && minutes >= after) {
        sitting.nudged = true;
        toast(c.breakTitle, { description: fill(c.breakBody, { n: fmt.num(minutes) }), duration: 12_000 });
      }
      write(sitting);
    });
  }, [after, role, c, fmt]);
  return null;
}
