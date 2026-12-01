import type { Bilingual, Coupon, Entitlements, Payment, PaymentMethod, PlanId, PlanPrice, Referral } from "@plusmcq/contracts";
import { daysAgo, daysFromNow } from "@/lib/time";

/** Prices from ADR-012, VAT included. */
export const PLUS_PRICES: PlanPrice[] = [
  { plan: "plus", months: 1, price: 149, label: { bn: "১ মাস", en: "1 month" } },
  { plan: "plus", months: 3, price: 399, label: { bn: "৩ মাস", en: "3 months" } },
  { plan: "plus", months: 6, price: 699, label: { bn: "৬ মাস", en: "6 months" }, popular: true },
  { plan: "plus", months: 12, price: 1199, label: { bn: "১২ মাস", en: "12 months" } },
  { plan: "plus", months: 24, price: 1999, label: { bn: "এসএসসি পাস (২৪ মাস)", en: "SSC pass (24 months)" } },
];

export const FAMILY_PRICE: PlanPrice = { plan: "family", months: 12, price: 2199, label: { bn: "১২ মাস, ৩ জন পর্যন্ত", en: "12 months, up to 3 children" } };
export const INSTITUTION_PRICE_PER_STUDENT = 40;
export const TRIAL_DAYS = 7;

/** One table of limits. The API enforces it; the app only reads it to explain what's locked (PLA-06). */
export const ENTITLEMENTS: Record<PlanId, Entitlements> = {
  free: { plan: "free", dailyPracticeLimit: 30, tutorMessagesPerDay: 3, customSets: false, spacedReview: false, fullAnalytics: false, offlineChapters: 1 },
  plus: { plan: "plus", dailyPracticeLimit: null, tutorMessagesPerDay: 40, customSets: true, spacedReview: true, fullAnalytics: true, offlineChapters: 20 },
  family: { plan: "family", dailyPracticeLimit: null, tutorMessagesPerDay: 40, customSets: true, spacedReview: true, fullAnalytics: true, offlineChapters: 20 },
  institution: { plan: "institution", dailyPracticeLimit: null, tutorMessagesPerDay: 30, customSets: true, spacedReview: true, fullAnalytics: true, offlineChapters: 20 },
};

export const PLAN_COMPARISON: { label: Bilingual; free: Bilingual | boolean; plus: Bilingual | boolean }[] = [
  { label: { bn: "প্রতিদিন অনুশীলন", en: "Daily practice" }, free: { bn: "৩০টি প্রশ্ন", en: "30 questions" }, plus: { bn: "সীমাহীন", en: "Unlimited" } },
  { label: { bn: "সাপ্তাহিক জাতীয় লাইভ টেস্ট", en: "Weekly national live test" }, free: true, plus: true },
  { label: { bn: "প্রতিটি প্রশ্নের ব্যাখ্যা", en: "Explanation for every question" }, free: true, plus: true },
  { label: { bn: "ভুলের খাতা", en: "Mistake book" }, free: true, plus: true },
  { label: { bn: "আজকের রিভিশন (স্পেসড রিপিটিশন)", en: "Today's review (spaced repetition)" }, free: false, plus: true },
  { label: { bn: "নিজের মতো প্রশ্নসেট ও মডেল টেস্ট", en: "Custom sets and model tests" }, free: false, plus: true },
  { label: { bn: "AI টিউটর", en: "AI tutor" }, free: { bn: "দিনে ৩টি প্রশ্ন", en: "3 questions a day" }, plus: { bn: "দিনে ৪০টি প্রশ্ন", en: "40 questions a day" } },
  { label: { bn: "পূর্ণ অগ্রগতি বিশ্লেষণ", en: "Full progress analytics" }, free: false, plus: true },
  { label: { bn: "অফলাইনে অধ্যায় ডাউনলোড", en: "Offline chapters" }, free: { bn: "১টি", en: "1" }, plus: { bn: "২০টি", en: "20" } },
  { label: { bn: "বিজ্ঞাপন", en: "Ads" }, free: { bn: "কখনোই নেই", en: "Never" }, plus: { bn: "কখনোই নেই", en: "Never" } },
];

export const PAYMENT_METHODS: { id: PaymentMethod; name: Bilingual; logo: string; hint: Bilingual }[] = [
  { id: "bkash", name: { bn: "বিকাশ", en: "bKash" }, logo: "/brands/bkash.webp", hint: { bn: "পিন দিয়ে অ্যাপে বা USSD-তে", en: "PIN in the app or USSD" } },
  { id: "nagad", name: { bn: "নগদ", en: "Nagad" }, logo: "/brands/nagad.webp", hint: { bn: "নগদ অ্যাপ বা *১৬৭#", en: "Nagad app or *167#" } },
  { id: "rocket", name: { bn: "রকেট", en: "Rocket" }, logo: "/brands/rocket.webp", hint: { bn: "ডাচ্-বাংলা ব্যাংক মোবাইল ব্যাংকিং", en: "Dutch-Bangla Bank mobile banking" } },
  { id: "card", name: { bn: "কার্ড", en: "Card" }, logo: "/brands/visa.webp", hint: { bn: "ভিসা, মাস্টারকার্ড", en: "Visa, Mastercard" } },
];

/** Purchases made inside the Android app go through Google Play Billing (APB-01); not offered on the web. */
export const PLAY_METHOD = { id: "play" as PaymentMethod, name: { bn: "গুগল প্লে", en: "Google Play" }, logo: "/brands/google-play.webp", hint: { bn: "অ্যান্ড্রয়েড অ্যাপে", en: "In the Android app" } };

/** Nusrat is on Plus, paid by her mother through a pay link (PAY-04). */
export const SUBSCRIPTION = {
  plan: "plus" as PlanId,
  months: 6,
  startedAt: daysAgo(62),
  expiresAt: daysFromNow(120),
  paidBy: "guardian" as const,
  autoRenew: false,
};

export const PAYMENTS: Payment[] = [
  { id: "pay-2041", trxId: "BK7Q2M9XZ1", method: "bkash", plan: "plus", months: 6, amount: 699, vat: 91, status: "paid", paidAt: daysAgo(62, "21:14"), paidBy: "guardian" },
  { id: "pay-1688", trxId: "NG4F81KD02", method: "nagad", plan: "plus", months: 1, amount: 149, vat: 19, status: "paid", paidAt: daysAgo(94, "19:02"), paidBy: "student", coupon: "WELCOME20" },
  { id: "pay-1520", trxId: "BK1A77PE04", method: "bkash", plan: "plus", months: 1, amount: 149, vat: 19, status: "refunded", paidAt: daysAgo(130, "10:40"), paidBy: "student" },
];

export const COUPONS: Coupon[] = [
  { code: "SSC28", percentOff: 20, label: { bn: "এসএসসি ২০২৮ ব্যাচের জন্য ২০% ছাড়", en: "20% off for the SSC 2028 batch" }, expiresAt: daysFromNow(30) },
  { code: "WELCOME20", percentOff: 20, label: { bn: "প্রথম কেনাকাটায় ২০% ছাড়", en: "20% off your first purchase" }, expiresAt: daysFromNow(365) },
  { code: "MIRPUR10", percentOff: 10, label: { bn: "পার্টনার কোচিং কোড", en: "Partner coaching code" }, expiresAt: daysFromNow(90) },
];

export const REFERRAL: Referral & { link: string; friends: { name: string; seed: string; status: "joined" | "paid" | "invited"; at: string }[] } = {
  code: "NUSRAT9",
  invited: 6,
  joined: 3,
  daysEarned: 21,
  link: "plusmcq.com/r/NUSRAT9",
  friends: [
    { name: "Labiba", seed: "Labiba-6", status: "paid", at: daysAgo(12) },
    { name: "Orpa", seed: "Orpa-4", status: "paid", at: daysAgo(20) },
    { name: "Tasnim", seed: "Tasnim-6", status: "joined", at: daysAgo(4) },
    { name: "Mehjabin", seed: "Mehjabin-3", status: "invited", at: daysAgo(2) },
  ],
};

/** Adults (teachers, guardians) earn cash instead of days (REF-03). */
export const ADULT_REFERRAL = { perPaidReferral: 50, payoutMethod: "bkash" as PaymentMethod, minimumPayout: 200 };

export const AMBASSADOR_PROGRAM = {
  perks: [
    { art: "graduation-cap", title: { bn: "সার্টিফিকেট ও সুপারিশপত্র", en: "Certificate and recommendation letter" }, body: { bn: "এক টার্ম সফলভাবে শেষ করলে।", en: "After one successful term." } },
    { art: "wrapped-gift", title: { bn: "প্রতি ১০ জনে ১ মাস প্লাস", en: "1 month of Plus per 10 sign-ups" }, body: { bn: "তোমার কোড দিয়ে যোগ দিলে।", en: "When classmates join with your code." } },
    { art: "megaphone", title: { bn: "স্কুলে লাইভ টেস্ট আয়োজন", en: "Host a live test at school" }, body: { bn: "আমরা প্রশ্ন ও ফলাফল দেব, তুমি আয়োজন করবে।", en: "We provide the paper and results; you run the room." } },
  ],
  leaderboard: [
    { name: "Ishrat", seed: "Ishrat-1", schoolId: "holy-cross", signups: 148 },
    { name: "Raihan", seed: "Raihan-5", schoolId: "rajshahi-collegiate", signups: 131 },
    { name: "Zarif", seed: "Zarif-1", schoolId: "ctg-collegiate", signups: 117 },
    { name: "Priyanka", seed: "Priyanka-9", schoolId: "khulna-zilla", signups: 96 },
  ],
};

export const PARTNER_PROGRAM = {
  commission: 0.15,
  studentDiscount: 0.1,
  partners: [
    { code: "MIRPUR10", name: "Pathshala Academy, Mirpur", students: 214, earned: 18_420 },
    { code: "UTTARA10", name: "Shapla Coaching, Uttara", students: 162, earned: 13_960 },
    { code: "SYLHET10", name: "Surma Science Care, Sylhet", students: 97, earned: 8_120 },
  ],
};
