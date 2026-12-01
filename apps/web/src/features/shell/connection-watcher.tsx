"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { defineCopy, fill } from "@/i18n/copy";
import { useCopy } from "@/i18n/use-copy";
import { useFormat } from "@/components/providers/prefs-provider";
import { useProgress } from "@/stores/progress-store";

const copy = defineCopy({
  offline: { bn: "নেট নেই। ডাউনলোড করা অধ্যায় অনুশীলন করা যাবে; উত্তর ফোনে জমা থাকবে।", en: "You're offline. Downloaded chapters still work, and answers are kept on this phone." },
  online: { bn: "আবার অনলাইন। অফলাইনের {n}টি উত্তর সিঙ্ক হয়েছে।", en: "Back online. {n} answers from offline are synced." },
  onlineNone: { bn: "আবার অনলাইন", en: "Back online" },
});

/** OFF-01, OFF-03: says when the phone goes offline and how many answers went up on return. */
export function ConnectionWatcher() {
  const c = useCopy(copy);
  const fmt = useFormat();
  useEffect(() => {
    let atOffline: number | null = navigator.onLine ? null : useProgress.getState().counters.answered;
    const off = () => {
      atOffline = useProgress.getState().counters.answered;
      toast(c.offline, { id: "net", duration: 8000 });
    };
    const on = () => {
      const n = atOffline === null ? 0 : useProgress.getState().counters.answered - atOffline;
      atOffline = null;
      toast.success(n > 0 ? fill(c.online, { n: fmt.num(n) }) : c.onlineNone, { id: "net" });
    };
    window.addEventListener("offline", off);
    window.addEventListener("online", on);
    return () => {
      window.removeEventListener("offline", off);
      window.removeEventListener("online", on);
    };
  }, [c, fmt]);
  return null;
}
