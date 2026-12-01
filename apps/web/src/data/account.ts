import type { Bilingual, Device } from "@plusmcq/contracts";
import { daysAgo, at } from "@/lib/time";

/** Where the demo student is already signed in: three devices, the most an account can have (ACC-04). */
export const DEVICES: Device[] = [
  { id: "dev-1", label: "Redmi 12C", kind: "android", browser: "PLUS-MCQ app", lastActive: daysAgo(0, "07:15"), current: false, city: "Dhaka" },
  { id: "dev-2", label: "Family laptop", kind: "desktop", browser: "Edge 141 · Windows 11", lastActive: daysAgo(2, "21:40"), current: false, city: "Dhaka" },
  { id: "dev-3", label: "Ammu's phone", kind: "android", browser: "PLUS-MCQ app", lastActive: daysAgo(6, "19:10"), current: false, city: "Dhaka" },
];

export const MAX_DEVICES = 3;

export type NotificationKind = "streak" | "live" | "result" | "review" | "parent" | "billing" | "badge" | "battle";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: Bilingual;
  body: Bilingual;
  at: string;
  href: string;
  read: boolean;
  art: string;
}

export const NOTIFICATIONS: AppNotification[] = [
  { id: "n1", kind: "live", art: "alarm-clock", title: { bn: "লাইভ টেস্ট ৫ মিনিট পরে", en: "Live test in 5 minutes" }, body: { bn: "পদার্থবিজ্ঞান, ৪১তম সপ্তাহ। লবি খোলা আছে।", en: "Physics, week 41. The lobby is open." }, at: at(0, "07:55"), href: "/live/live-41", read: false },
  { id: "n2", kind: "review", art: "card-index-dividers", title: { bn: "আজ ১২টি প্রশ্ন রিভিশনের পালা", en: "12 questions due for review today" }, body: { bn: "৫ মিনিটেই শেষ হবে।", en: "About five minutes." }, at: at(0, "07:00"), href: "/review/today", read: false },
  { id: "n3", kind: "badge", art: "brain", title: { bn: "নতুন ব্যাজ: তীক্ষ্ণ মস্তিষ্ক", en: "New badge: Sharp Mind" }, body: { bn: "২৫০টি সঠিক উত্তর!", en: "250 right answers!" }, at: daysAgo(1, "20:41"), href: "/me/badges", read: true },
  { id: "n4", kind: "result", art: "bar-chart", title: { bn: "গণিত লাইভ টেস্টের মেধাতালিকা প্রকাশিত", en: "Maths live test merit list is out" }, body: { bn: "তুমি ২,২১০তম, ঢাকায় ৫৯০তম।", en: "You're 2,210th nationally, 590th in Dhaka." }, at: daysAgo(3, "22:30"), href: "/live/live-40/result", read: true },
  { id: "n5", kind: "battle", art: "crossed-swords", title: { bn: "সাদিয়া তোমাকে ব্যাটলে ডেকেছে", en: "Sadia challenged you to a battle" }, body: { bn: "পদার্থবিজ্ঞান: গতি", en: "Physics: Motion" }, at: daysAgo(4, "18:02"), href: "/battle", read: true },
  { id: "n6", kind: "billing", art: "receipt", title: { bn: "প্লাস প্ল্যানের মেয়াদ ১২০ দিন বাকি", en: "120 days left on Plus" }, body: { bn: "মেয়াদ শেষের ৭ দিন আগে আবার মনে করিয়ে দেব।", en: "We'll remind you again 7 days before it ends." }, at: daysAgo(9, "10:00"), href: "/me/billing", read: true },
];

/** Reminder defaults (NTF-01…05). Quiet hours follow the guardian-approved bedtime. */
export const NOTIFICATION_PREFS = {
  streakReminder: { on: true, time: "19:30" },
  targetReminder: { on: true, time: "21:00" },
  liveReminders: { on: true, minutesBefore: 30 },
  resultAlerts: true,
  battleInvites: true,
  reviewDue: true,
  quietHours: { on: true, from: "22:30", to: "06:30" },
  channels: { push: true, sms: false },
  healthyUse: { breakAfterMinutes: 45, dailyCapMinutes: 120 },
};

/** Downloaded chapters for offline practice (OFF-03). */
export const DOWNLOADS = [
  { chapterId: "c910-physics-ch2", questions: 186, sizeKb: 412, savedAt: daysAgo(3) },
  { chapterId: "c910-physics-ch3", questions: 142, sizeKb: 338, savedAt: daysAgo(3) },
  { chapterId: "c910-chemistry-ch3", questions: 164, sizeKb: 520, savedAt: daysAgo(9) },
];
