"use client";

import { useEffect, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { usePathname, useRouter } from "next/navigation";
import type { AppNotification } from "@/data/account";
import { useAccount } from "@/stores/account-store";
import { dueToday, useProgress } from "@/stores/progress-store";
import { useBi } from "@/i18n/use-copy";
import { dayKey, dhakaHourNow, inQuietHours } from "@/lib/day";
import { useMyControls } from "@/stores/parent-controls";
import { useNow } from "@/hooks/use-clock";

const SENT = "plusmcq-reminders-sent";
const sent = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SENT) ?? "[]");
  } catch {
    return [];
  }
};
const markSent = (id: string) => {
  try {
    localStorage.setItem(SENT, JSON.stringify([...sent(), id].slice(-200)));
  } catch {
    /* blocked storage: the reminder may repeat once */
  }
};


/**
 * NTF-01, NTF-02, LIV-02, REN-01: reminders raised on the phone, each once. They land in the
 * notification list, show as a toast, and as a system notification when the student allowed it.
 * With the backend the same rules run as scheduled pushes and SMS.
 */
/** Reminders belong in the app, not on the public site or the sign-in screens. */
const OUTSIDE_APP = /^\/(login|start|offline|ambassadors|blog|credits|help|partners|ssc|status)(\/|$)/;

export function ReminderCenter() {
  const router = useRouter();
  const pathname = usePathname();
  const outside = pathname === "/" || OUTSIDE_APP.test(pathname);
  const bi = useBi();
  const now = useNow();
  const role = useAccount((s) => s.role);
  const prefs = useAccount((s) => s.notifications);
  const live = useAccount((s) => s.liveReminders);
  const plan = useAccount((s) => s.plan);
  const planExpiresAt = useAccount((s) => s.planExpiresAt);
  const trial = useAccount((s) => s.trialEndsAt);
  const push = useAccount((s) => s.pushInbox);
  const controls = useMyControls();
  const streak = useProgress((s) => s.streak);
  const activeDays = useProgress((s) => s.activeDays);
  const todayDone = useProgress((s) => s.todayDone);
  const target = useProgress((s) => s.todayTarget);
  const cards = useProgress((s) => s.cards);
  const pausedDays = useProgress((s) => s.pausedDays);
  const hydrated = useSyncExternalStore(
    (cb) => useAccount.persist.onFinishHydration(cb),
    () => useAccount.persist.hasHydrated(),
    () => false,
  );

  useEffect(() => {
    if (!hydrated || role !== "student" || outside) return;
    const today = dayKey(now);
    const hour = dhakaHourNow(now);
    const minute = new Date(now).getUTCMinutes();
    // PAR-07: a parent's bedtime silences reminders as the student's own quiet hours do.
    const quiet = (prefs.quietHours.on && inQuietHours(prefs.quietHours.from, prefs.quietHours.to, hour, minute)) || (!!controls?.bedtimeOn && inQuietHours(controls.bedtime.from, controls.bedtime.to, hour, minute));
    // PRV-06: no streak or target pressure late at night.
    const late = hour >= 22 || hour < 6;
    const done = new Set(sent());
    const raise = (n: Omit<AppNotification, "read" | "at">) => {
      if (done.has(n.id)) return;
      markSent(n.id);
      done.add(n.id);
      push({ ...n, at: new Date(now).toISOString() });
      if (quiet) return;
      toast(bi(n.title), { description: bi(n.body), action: { label: "→", onClick: () => router.push(n.href) } });
      try {
        if ("Notification" in window && Notification.permission === "granted") new Notification(bi(n.title), { body: bi(n.body), icon: "/icons/icon-192.png", tag: n.id });
      } catch {
        /* some browsers only allow notifications from a service worker */
      }
    };

    // LIV-02: thirty minutes before a registered live test.
    if (prefs.liveReminders.on) {
      for (const [id, r] of Object.entries(live)) {
        const left = Date.parse(r.startsAt) - now;
        if (left > 0 && left <= prefs.liveReminders.minutesBefore * 60_000)
          raise({ id: `live-${id}`, kind: "live", art: "alarm-clock", title: { bn: `লাইভ টেস্ট ${Math.round(left / 60_000)} মিনিট পরে`, en: `Live test in ${Math.round(left / 60_000)} minutes` }, body: r.title, href: `/live/${id}` });
        // NTF-02: the result alert two hours after the start.
        if (prefs.resultAlerts && now - Date.parse(r.startsAt) > 2 * 3_600_000 && now - Date.parse(r.startsAt) < 3 * 86_400_000)
          raise({ id: `result-${id}`, kind: "result", art: "bar-chart", title: { bn: "লাইভ টেস্টের মেধাতালিকা প্রকাশিত", en: "The live test merit list is out" }, body: r.title, href: `/live/${id}/result` });
      }
    }
    // NTF-01: the streak reminder in the evening, if nothing is done yet today.
    const [sh, sm] = prefs.streakReminder.time.split(":").map(Number);
    if (!late && prefs.streakReminder.on && streak > 0 && !activeDays.includes(today) && !pausedDays.includes(today) && hour * 60 + minute >= sh * 60 + sm)
      raise({ id: `streak-${today}`, kind: "streak", art: "fire", title: { bn: `${streak} দিনের ধারা আজ শেষ হতে পারে`, en: `Your ${streak}-day streak ends tonight` }, body: { bn: "একটি সেট শেষ করলেই ধারা থাকবে।", en: "Finish one set to keep it." }, href: "/practice/daily" });
    const [th, tm] = prefs.targetReminder.time.split(":").map(Number);
    if (!late && prefs.targetReminder.on && todayDone > 0 && todayDone < target && hour * 60 + minute >= th * 60 + tm)
      raise({ id: `target-${today}`, kind: "streak", art: "bullseye", title: { bn: `আজকের লক্ষ্যে আর ${target - todayDone}টি`, en: `${target - todayDone} to go for today's target` }, body: { bn: "শেষ করে ঘুমাতে যাও।", en: "Finish them before bed." }, href: "/practice/quick" });
    // Review due, once a morning.
    const due = dueToday(cards, now).length;
    if (prefs.reviewDue && due > 0 && hour >= 7)
      raise({ id: `review-${today}`, kind: "review", art: "card-index-dividers", title: { bn: `আজ ${due}টি প্রশ্ন রিভিশনের পালা`, en: `${due} questions due for review today` }, body: { bn: "ভুলে যাওয়ার আগেই একবার দেখে নাও।", en: "See them again before they slip." }, href: "/review/today" });
    // REN-01: seven days and one day before Plus or the trial ends.
    const left = (Date.parse(planExpiresAt) - now) / 86_400_000;
    if (plan !== "free" && left > 0) {
      const which = left <= 1 ? 1 : left <= 7 ? 7 : null;
      if (which)
        raise({ id: `renew-${which}-${planExpiresAt.slice(0, 10)}`, kind: "billing", art: "hourglass-not-done", title: trial ? { bn: `ফ্রি প্লাস শেষ হবে ${which === 1 ? "কাল" : "৭ দিনে"}`, en: `Your free Plus ends ${which === 1 ? "tomorrow" : "in 7 days"}` } : { bn: `প্লাস শেষ হবে ${which === 1 ? "কাল" : "৭ দিনে"}`, en: `Plus ends ${which === 1 ? "tomorrow" : "in 7 days"}` }, body: { bn: "নবায়ন করলে বাকি দিনগুলো যোগ হয়ে যাবে।", en: "Renew and the days left are added on." }, href: "/plans" });
    }
  }, [hydrated, role, outside, now, controls, prefs, live, plan, planExpiresAt, trial, push, streak, activeDays, todayDone, target, cards, pausedDays, bi, router]);
  return null;
}
