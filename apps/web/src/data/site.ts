import type { Bilingual } from "@plusmcq/contracts";
import { at, daysAgo } from "@/lib/time";

export interface BlogPost {
  slug: string;
  title: Bilingual;
  excerpt: Bilingual;
  body: Bilingual[];
  category: "guide" | "routine" | "product";
  publishedAt: string;
  minutes: number;
  art: string;
}

export const POSTS: BlogPost[] = [
  {
    slug: "last-60-days-before-annual-exam",
    title: { bn: "বার্ষিক পরীক্ষার আগের ৬০ দিন: একটি বাস্তব রুটিন", en: "The last 60 days before the annual exam: a routine that works" },
    excerpt: { bn: "প্রতিদিন ৩০টি প্রশ্ন, সপ্তাহে একটি পূর্ণ মডেল টেস্ট, আর ভুলের খাতা রোজ ১০ মিনিট।", en: "Thirty questions a day, one full model test a week, and ten minutes on the mistake book every day." },
    body: [
      { bn: "শেষ দুই মাসে নতুন অধ্যায় শুরু করার চেয়ে আগের ভুলগুলো ঠিক করা বেশি নম্বর আনে। আমাদের হিসাবে যারা প্রতিদিন ভুলের খাতা খোলে, তাদের মডেল টেস্টের স্কোর চার সপ্তাহে গড়ে ৭% বাড়ে।", en: "In the final two months, fixing old mistakes earns more marks than starting new chapters. Students who open their mistake book daily raise their model test score by about 7% in four weeks." },
      { bn: "সপ্তাহের শুরুতে কঠিন অধ্যায়, শেষে সহজগুলো রাখো। শুক্রবার রাতের জাতীয় লাইভ টেস্টকে সাপ্তাহিক মহড়া হিসেবে ধরো।", en: "Put hard chapters early in the week and easier ones at the end. Treat the Friday night national live test as your weekly dress rehearsal." },
      { bn: "পরীক্ষার আগের সপ্তাহে ‘পরীক্ষার আগে রিভিশন’ চালু করো। এটি শুধু সেই প্রশ্নগুলো দেখাবে যেগুলো তুমি ভুলে যেতে বসেছ।", en: "In the week before the exam, switch on ‘Review before exam’. It shows only the questions you're about to forget." },
    ],
    category: "guide",
    publishedAt: daysAgo(4),
    minutes: 4,
    art: "spiral-calendar",
  },
  {
    slug: "multiple-completion-mcq-method",
    title: { bn: "বহুপদী সমাপ্তিসূচক MCQ: তিন ধাপের নিয়ম", en: "Multiple-completion MCQs: a three-step method" },
    excerpt: { bn: "i, ii, iii আলাদা করে সত্য-মিথ্যা যাচাই করো, তারপর বিকল্প মেলাও। আন্দাজে নয়।", en: "Mark i, ii and iii true or false one by one, then match the option. Never guess the combination." },
    body: [
      { bn: "প্রথমে প্রতিটি বিবৃতির পাশে মনে মনে ✓ বা ✗ দাও। একটি বিবৃতি নিশ্চিত মিথ্যা হলে যে বিকল্পগুলোতে সেটি আছে সব বাদ।", en: "First mark each statement ✓ or ✗. If one statement is surely false, every option containing it is out." },
      { bn: "বোর্ড প্রশ্নে ‘i, ii ও iii’ সঠিক উত্তর হওয়ার হার প্রায় ৩০%, তাই এটিকে অবহেলা কোরো না।", en: "‘i, ii and iii’ is the key in about 30% of board questions, so don't dismiss it." },
    ],
    category: "guide",
    publishedAt: daysAgo(11),
    minutes: 3,
    art: "bullseye",
  },
  {
    slug: "weekly-live-test-schedule",
    title: { bn: "সাপ্তাহিক জাতীয় লাইভ টেস্টের সময়সূচি", en: "Weekly national live test schedule" },
    excerpt: { bn: "প্রতি শুক্রবার রাত ৮টায়, ২৫ মিনিট, বিনামূল্যে। এ মাসের বিষয়গুলো দেখে নাও।", en: "Every Friday at 8 pm, 25 minutes, free. Here are this month's subjects." },
    body: [
      { bn: "প্রতিটি টেস্ট শুরুর ১৫ মিনিট আগে লবি খোলে। শুরু হওয়ার পর ১০ মিনিট পর্যন্ত যোগ দেওয়া যায়, তবে সময় বাড়ে না।", en: "The lobby opens 15 minutes before each test. You can join up to 10 minutes late, but the clock doesn't extend." },
      { bn: "ফলাফল ও জাতীয় মেধাতালিকা প্রকাশিত হয় পরের দিন সকাল ১০টায়, অস্বাভাবিক উত্তরপত্র যাচাইয়ের পর।", en: "Results and the national merit list are published at 10 am the next day, after unusual answer sheets are checked." },
    ],
    category: "routine",
    publishedAt: daysAgo(15),
    minutes: 2,
    art: "alarm-clock",
  },
  {
    slug: "offline-chapters",
    title: { bn: "নতুন: ইন্টারনেট ছাড়াই অনুশীলন", en: "New: practise without internet" },
    excerpt: { bn: "একটি অধ্যায় ডাউনলোড করো, বাসে বা লোডশেডিংয়েও অনুশীলন চলবে। উত্তর পরে সিঙ্ক হবে।", en: "Download a chapter and keep practising on the bus or during load-shedding. Answers sync later." },
    body: [
      { bn: "অধ্যায়ের পাতায় ডাউনলোড বোতাম চাপো। গড়ে একটি অধ্যায় ৪০০ KB এর মতো।", en: "Tap download on any chapter page. A chapter is about 400 KB." },
    ],
    category: "product",
    publishedAt: daysAgo(26),
    minutes: 1,
    art: "mobile-phone-with-arrow",
  },
];

export const HELP_TOPICS: { id: string; title: Bilingual; art: string; articles: { q: Bilingual; a: Bilingual }[] }[] = [
  {
    id: "payment",
    title: { bn: "পেমেন্ট ও প্ল্যান", en: "Payments and plans" },
    art: "credit-card",
    articles: [
      { q: { bn: "টাকা কেটেছে কিন্তু প্লাস চালু হয়নি", en: "I was charged but Plus isn't active" }, a: { bn: "সাধারণত ২ মিনিটের মধ্যে চালু হয়। না হলে বিলিং পাতায় ট্রানজেকশন আইডি দিয়ে ‘যাচাই করো’ চাপো। আমরা গেটওয়ের সাথে মিলিয়ে দেখি এবং ১ ঘণ্টার মধ্যে চালু করে দিই।", en: "It usually activates within 2 minutes. If not, open Billing and tap ‘Check’ with your transaction ID. We match it against the gateway and activate within an hour." } },
      { q: { bn: "প্ল্যান কি নিজে থেকে নবায়ন হয়?", en: "Does my plan renew by itself?" }, a: { bn: "না। মেয়াদ শেষের ৭ দিন ও ১ দিন আগে আমরা মনে করিয়ে দিই। তুমি না চাইলে কোনো টাকা কাটা হয় না।", en: "No. We remind you 7 days and 1 day before it ends. Nothing is charged unless you pay." } },
      { q: { bn: "রিফান্ড কীভাবে পাব?", en: "How do I get a refund?" }, a: { bn: "কেনার ৭ দিনের মধ্যে বিলিং পাতা থেকে রিফান্ড চাইলে পুরো টাকা একই মাধ্যমে ফেরত যায়।", en: "Ask from the Billing page within 7 days of buying and the full amount goes back to the same account." } },
    ],
  },
  {
    id: "live",
    title: { bn: "লাইভ পরীক্ষা", en: "Live exams" },
    art: "alarm-clock",
    articles: [
      { q: { bn: "পরীক্ষার মাঝে নেট চলে গেলে কী হবে?", en: "What if my internet drops mid-exam?" }, a: { bn: "উত্তরগুলো ফোনে সেভ থাকে। নেট ফিরলে আবার খুলো, ঘড়ি চলতেই থাকবে কিন্তু উত্তর হারাবে না।", en: "Answers stay saved on your phone. Reopen when you're back online; the clock keeps running but nothing is lost." } },
      { q: { bn: "মেধাতালিকায় আমার নাম নেই কেন?", en: "Why am I not on the merit list?" }, a: { bn: "তুমি যদি প্রাইভেসি সেটিংসে ‘লিডারবোর্ডে দেখাও’ বন্ধ রাখো, তাহলে শুধু তুমি নিজের অবস্থান দেখতে পাবে।", en: "If ‘Show me on leaderboards’ is off in Privacy, only you can see your position." } },
    ],
  },
  {
    id: "account",
    title: { bn: "অ্যাকাউন্ট ও লগইন", en: "Account and sign-in" },
    art: "key",
    articles: [
      { q: { bn: "OTP আসছে না", en: "The OTP isn't arriving" }, a: { bn: "৬০ সেকেন্ড পর আবার চাও। পরপর ৩ বার না এলে ১৫ মিনিট অপেক্ষা করতে হবে, এটি অপব্যবহার ঠেকাতে।", en: "Ask again after 60 seconds. After 3 tries you'll need to wait 15 minutes, to stop abuse." } },
      { q: { bn: "একই ফোন দুই ভাইবোন ব্যবহার করি", en: "Two siblings share one phone" }, a: { bn: "লগইন পাতায় ‘শেয়ার করা ফোন’ চালু করো। প্রতিবার অ্যাপ খুললে কে পড়বে বেছে নেওয়া যাবে।", en: "Turn on ‘Shared phone’ on the sign-in page. Each time the app opens, pick who's studying." } },
    ],
  },
  {
    id: "parents",
    title: { bn: "অভিভাবকদের জন্য", en: "For parents" },
    art: "house",
    articles: [
      { q: { bn: "সন্তানের অগ্রগতি কীভাবে দেখব?", en: "How do I see my child's progress?" }, a: { bn: "সন্তানের অ্যাপে আপনার নম্বর দিন। প্রতি রবিবার SMS বা হোয়াটসঅ্যাপে সাপ্তাহিক রিপোর্ট পাবেন।", en: "Add your number in your child's app. You'll get a weekly report every Sunday by SMS or WhatsApp." } },
    ],
  },
];

export const STATUS = {
  overall: "operational" as "operational" | "degraded" | "outage",
  components: [
    { id: "web", name: { bn: "ওয়েব অ্যাপ", en: "Web app" }, uptime: 0.9998 },
    { id: "api", name: { bn: "API", en: "API" }, uptime: 0.9996 },
    { id: "live", name: { bn: "লাইভ পরীক্ষা", en: "Live exams" }, uptime: 0.9999 },
    { id: "payments", name: { bn: "পেমেন্ট (বিকাশ, নগদ, রকেট)", en: "Payments (bKash, Nagad, Rocket)" }, uptime: 0.9971 },
    { id: "sms", name: { bn: "OTP ও SMS", en: "OTP and SMS" }, uptime: 0.9984 },
    { id: "ai", name: { bn: "AI টিউটর", en: "AI tutor" }, uptime: 0.9952 },
  ],
  incidents: [
    { at: daysAgo(6, "21:05"), title: { bn: "নগদ পেমেন্ট নিশ্চিতকরণে দেরি", en: "Delayed Nagad payment confirmations" }, minutes: 38, resolved: true },
    { at: daysAgo(19, "20:02"), title: { bn: "লাইভ টেস্ট শুরুতে ধীরগতি", en: "Slow start of the live test" }, minutes: 6, resolved: true },
  ],
  /** 90 days of daily status for the uptime strips. */
  days: Array.from({ length: 90 }, (_, i) => (i === 83 ? "degraded" : i === 70 ? "degraded" : "operational")) as ("operational" | "degraded" | "outage")[],
  checkedAt: at(0, "09:00"),
};

/** Public SEO page subjects (SEO-01): /ssc/:subject/:board-:year. */
export const SEO_SUBJECTS = ["physics", "chemistry", "biology", "math", "higher-math", "ict"];
