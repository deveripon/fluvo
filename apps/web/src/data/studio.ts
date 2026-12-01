import type { AdminUser, AuditEntry, CorrectionItem, CoverageCell, GeneratedDraft, ID, ImportIssue, ImportJob, IntegrityFlag, ItemStats, LiveControlStats, MediaAsset, QuestionTag, ReconRow, ReviewItem, StaffMember, SupportMacro, SupportTicket, SyllabusEdition } from "@plusmcq/contracts";
import { seeded } from "@/lib/random";
import { at, daysAgo, daysFromNow } from "@/lib/time";
import { QUESTIONS } from "./questions";
import { TOPICS } from "./syllabus";

/* ------------------------------------------------------------------ */
/* Content team                                                       */
/* ------------------------------------------------------------------ */

export const STAFF: StaffMember[] = [
  { id: "st-mahmud", name: "Mahmudul Hasan", avatarSeed: "Mahmudul-Hasan-staff", role: "content-lead", subjects: ["c910-physics", "hsc-physics"], approved: 1840, pending: 6 },
  { id: "st-tania", name: "Tania Sultana", avatarSeed: "Tania-Sultana-staff", role: "reviewer", subjects: ["c910-chemistry", "hsc-chemistry"], approved: 1212, pending: 14 },
  { id: "st-rumana", name: "Rumana Ferdous", avatarSeed: "Rumana-Ferdous-staff", role: "reviewer", subjects: ["c910-biology"], approved: 980, pending: 9 },
  { id: "st-sohel", name: "Sohel Rana", avatarSeed: "Sohel-Rana-staff", role: "author", subjects: ["c910-math", "c910-higher-math"], approved: 655, pending: 22 },
  { id: "st-nadia", name: "Nadia Islam", avatarSeed: "Nadia-Islam-staff", role: "author", subjects: ["c910-physics"], approved: 402, pending: 17 },
  { id: "st-joy", name: "Joy Barua", avatarSeed: "Joy-Barua-staff", role: "support", subjects: [], approved: 0, pending: 0 },
  { id: "st-admin", name: "Ripon Ahmed", avatarSeed: "Ripon-Ahmed-staff", role: "admin", subjects: [], approved: 0, pending: 0 },
];
export const staffById = new Map(STAFF.map((s) => [s.id, s]));
/** Bank totals for the dashboard (the seed bank in this prototype is a sample of these). */
export const BANK_TOTALS = { verified: 21_640, addedThisMonth: 1_840 };

/** The signed-in staff member in the studio demo. */
export const STAFF_ME = STAFF[0];

/* ------------------------------------------------------------------ */
/* Review queue (RVW-01…04)                                            */
/* ------------------------------------------------------------------ */

const reviewPool = QUESTIONS.filter((q) => !q.verified || q.source === "ai").concat(QUESTIONS.filter((q) => q.subjectId === "c910-chemistry").slice(0, 6));

export const REVIEW_ITEMS: ReviewItem[] = reviewPool.slice(0, 12).map((q, i) => {
  const stage: ReviewItem["stage"] = (["in-review", "in-review", "draft", "changes-requested", "in-review", "verified"] as const)[i % 6];
  return {
    id: `rv-${i + 1}`,
    questionId: q.id,
    stage,
    authorId: ["st-nadia", "st-sohel", "st-nadia", "st-sohel"][i % 4],
    reviewerId: stage === "draft" ? undefined : ["st-tania", "st-mahmud", "st-rumana"][i % 3],
    source: q.source === "ai" ? "ai" : i % 5 === 2 ? "import" : "manual",
    submittedAt: daysAgo(i % 4, `${10 + i}:15`),
    dueAt: i % 5 === 0 ? daysAgo(0, "08:00") : daysFromNow(1 + (i % 3), "18:00"),
    keyCheck: { agrees: i !== 3, model: "Opus", confidence: i === 3 ? 0.41 : 0.9 + (i % 3) * 0.03 },
    comments:
      stage === "changes-requested"
        ? [{ by: "st-tania", at: daysAgo(1, "16:40"), text: "বিকল্প (গ) ও (ঘ) প্রায় একই অর্থের। একটি বদলে দিন।" }]
        : [],
  };
});

/** Wrong-key reports from students, grouped per question (RVW-02). */
export const CORRECTION_QUEUE: CorrectionItem[] = [
  { questionId: "chem-003", reason: "wrong-key", reports: 14, firstAt: daysAgo(2), sample: "উত্তর (খ) হওয়ার কথা, বইয়ের ৪৭ পৃষ্ঠায় আছে।" },
  { questionId: "phy-032", reason: "typo", reports: 3, firstAt: daysAgo(1), sample: "একক লেখায় বানান ভুল।" },
  { questionId: "bio-004", reason: "outside-syllabus", reports: 6, firstAt: daysAgo(4), sample: "২০২৬ সংক্ষিপ্ত সিলেবাসে এই অংশ নেই।" },
  { questionId: "math-006", reason: "figure", reports: 2, firstAt: daysAgo(0), sample: "চিত্রে কোণের নাম মেলেনি।" },
];

/* ------------------------------------------------------------------ */
/* Item statistics (QAL-01…04)                                         */
/* ------------------------------------------------------------------ */

export const ITEM_STATS: ItemStats[] = QUESTIONS.filter((q) => q.verified).map((q) => {
  const rng = seeded(`stats-${q.id}`);
  const base = q.difficulty === "easy" ? 0.82 : q.difficulty === "medium" ? 0.63 : 0.41;
  const pCorrect = Math.min(0.97, Math.max(0.12, base + (rng.next() - 0.5) * 0.25));
  const suspicious = q.id === "chem-003" || q.id === "phy-043";
  const shares = [0, 1, 2, 3].map((i) => (i === q.answer ? (suspicious ? 0.22 : pCorrect) : 0));
  const rest = 1 - shares[q.answer];
  const others = [0, 1, 2, 3].filter((i) => i !== q.answer);
  const weights = others.map(() => 0.2 + rng.next());
  if (suspicious) weights[0] *= 6;
  const wSum = weights.reduce((a, b) => a + b, 0);
  others.forEach((i, k) => (shares[i] = (rest * weights[k]) / wSum));
  return {
    questionId: q.id,
    answers: rng.int(800, 42_000),
    pCorrect: suspicious ? 0.22 : pCorrect,
    discrimination: suspicious ? -0.12 : Math.round((0.18 + rng.next() * 0.42) * 100) / 100,
    optionShare: shares.map((s) => Math.round(s * 1000) / 1000) as ItemStats["optionShare"],
    medianMs: rng.int(14_000, 62_000),
    authorDifficulty: q.difficulty,
    measuredRating: Math.round((q.rating ?? 1300) + (0.6 - pCorrect) * 600),
    reports: suspicious ? 14 : rng.chance(0.15) ? rng.int(1, 3) : 0,
    suspiciousKey: suspicious,
  };
});
export const statsByQuestion = new Map(ITEM_STATS.map((s) => [s.questionId, s]));

const TAGS: QuestionTag[] = ["conceptual", "formula", "memory", "tricky"];

export const COVERAGE: CoverageCell[] = TOPICS.filter((t) => t.chapterId.startsWith("c910-physics")).flatMap((t) => {
  const rng = seeded(`cov-${t.id}`);
  return TAGS.map((tag) => ({ topicId: t.id, tag, count: rng.chance(0.12) ? rng.int(0, 3) : rng.int(6, 48), target: 20 }));
});

/* ------------------------------------------------------------------ */
/* Imports, media, generator, audit                                    */
/* ------------------------------------------------------------------ */

export const IMPORT_JOBS: ImportJob[] = [
  { id: "imp-31", kind: "word", fileName: "পদার্থ_অধ্যায়৫_বিজয়.docx", rows: 120, ok: 112, warnings: 6, errors: 2, status: "ready", createdAt: at(0, "09:02") },
  { id: "imp-30", kind: "excel", fileName: "chemistry_ch6_mcq.xlsx", rows: 240, ok: 240, warnings: 0, errors: 0, status: "imported", createdAt: daysAgo(1, "15:44") },
  { id: "imp-29", kind: "scan", fileName: "dhaka_board_2024_physics.pdf", rows: 25, ok: 21, warnings: 4, errors: 0, status: "ready", createdAt: daysAgo(2, "11:20") },
  { id: "imp-28", kind: "excel", fileName: "bio_ch2_old_format.xlsx", rows: 90, ok: 0, warnings: 0, errors: 90, status: "failed", createdAt: daysAgo(5, "10:05") },
];

/** Bijoy (SutonnyMJ) keystrokes and the Unicode they become (IMP-02). */
export const BIJOY_SAMPLE = { bijoy: "†Kvb ivwk‡K †gŠwjK ivwk ejv nq?", unicode: "কোন রাশিকে মৌলিক রাশি বলা হয়?" };

export const MEDIA: MediaAsset[] = [
  { id: "m-1", name: "ray-diagram-concave.svg", src: "/figures/concave-mirror.svg", kind: "figure", usedBy: 4, width: 640, height: 360, at: daysAgo(3) },
  { id: "m-2", name: "series-circuit.svg", src: "/figures/series-circuit.svg", kind: "figure", usedBy: 6, width: 640, height: 360, at: daysAgo(5) },
  { id: "m-3", name: "vt-graph.svg", src: "/figures/vt-graph.svg", kind: "figure", usedBy: 9, width: 640, height: 400, at: daysAgo(8) },
  { id: "m-4", name: "atom-model.svg", src: "/figures/atom-model.svg", kind: "figure", usedBy: 3, width: 520, height: 520, at: daysAgo(9) },
  { id: "m-5", name: "c910-physics.webp", src: "/covers/c910-physics.webp", kind: "cover", usedBy: 1, width: 520, height: 663, at: daysAgo(30) },
  { id: "m-6", name: "c910-chemistry.webp", src: "/covers/c910-chemistry.webp", kind: "cover", usedBy: 1, width: 520, height: 663, at: daysAgo(30) },
  { id: "m-7", name: "c910-biology.webp", src: "/covers/c910-biology.webp", kind: "cover", usedBy: 1, width: 520, height: 663, at: daysAgo(30) },
  { id: "m-8", name: "c910-math.webp", src: "/covers/c910-math.webp", kind: "cover", usedBy: 1, width: 520, height: 663, at: daysAgo(30) },
];

/** What the generator returns for a tagged seed (AIG-01…05). Always labelled AI and sent to review. */
export const GENERATOR_SAMPLE: { seedId: ID; drafts: Omit<GeneratedDraft, "id">[] } = {
  seedId: "phy-021",
  drafts: [
    {
      stem: "একটি গাড়ি $5\\ \\text{m s}^{-1}$ আদিবেগে চলা শুরু করে $2\\ \\text{m s}^{-2}$ সুষম ত্বরণে $6\\ \\text{s}$ চলল। শেষ বেগ কত?",
      options: ["$12\\ \\text{m s}^{-1}$", "$17\\ \\text{m s}^{-1}$", "$15\\ \\text{m s}^{-1}$", "$11\\ \\text{m s}^{-1}$"],
      answer: 1,
      explanation: "$v = u + at = 5 + 2 \\times 6 = 17\\ \\text{m s}^{-1}$।",
      keyCheck: { agrees: true, confidence: 0.98 },
      distractorWhy: ["$u$ বাদ দিয়ে শুধু $at$ যোগ", "সঠিক", "$a$ ও $t$ যোগ করা হয়েছে", "$u + a + t$ এর ভুল যোগ"],
    },
    {
      stem: "স্থির অবস্থান থেকে $3\\ \\text{m s}^{-2}$ ত্বরণে চলা একটি বস্তু $4\\ \\text{s}$ এ কত দূরত্ব অতিক্রম করবে?",
      options: ["$12\\ \\text{m}$", "$6\\ \\text{m}$", "$24\\ \\text{m}$", "$48\\ \\text{m}$"],
      answer: 2,
      explanation: "$s = ut + \\tfrac{1}{2}at^2 = 0 + \\tfrac{1}{2} \\times 3 \\times 16 = 24\\ \\text{m}$।",
      keyCheck: { agrees: true, confidence: 0.97 },
      distractorWhy: ["$at$ গুণফল, দূরত্ব নয়", "$\\tfrac{1}{2}at$ ভুল সূত্র", "সঠিক", "$\\tfrac{1}{2}$ বাদ পড়েছে"],
    },
    {
      stem: "একটি বস্তুর বেগ $20\\ \\text{m s}^{-1}$ থেকে $5\\ \\text{s}$ এ $0$ হলো। মন্দন কত?",
      options: ["$4\\ \\text{m s}^{-2}$", "$100\\ \\text{m s}^{-2}$", "$0.25\\ \\text{m s}^{-2}$", "$-4\\ \\text{m s}^{-2}$"],
      answer: 0,
      explanation: "ত্বরণ $a = \\dfrac{0 - 20}{5} = -4\\ \\text{m s}^{-2}$, তাই মন্দন $4\\ \\text{m s}^{-2}$।",
      keyCheck: { agrees: false, confidence: 0.55 },
      distractorWhy: ["সঠিক (মন্দনের মান)", "গুণ করা হয়েছে", "ভাগ উল্টো", "এটি ত্বরণ, মন্দন নয়: দুটি বিকল্প একই অর্থ বহন করে"],
    },
  ],
};

export const AUDIT_LOG: AuditEntry[] = [
  { id: "au-1", at: at(0, "09:14"), actor: "Mahmudul Hasan", action: "question.verify", target: "phy-044 v3", ip: "103.48.18.22" },
  { id: "au-2", at: at(0, "08:58"), actor: "Joy Barua", action: "user.extend_plan", target: "stu-8841 (+7 days, refund ticket #2291)", ip: "103.48.18.40" },
  { id: "au-3", at: at(0, "08:31"), actor: "Ripon Ahmed", action: "live.publish_merit", target: "live-40", ip: "103.48.18.11" },
  { id: "au-4", at: daysAgo(1, "23:02"), actor: "system", action: "payment.reconcile", target: "bKash batch 2026-10-12 (3 mismatches)", ip: "—" },
  { id: "au-5", at: daysAgo(1, "18:40"), actor: "Tania Sultana", action: "question.retire", target: "chem-117 v2 (wrong key)", ip: "103.48.18.31" },
  { id: "au-6", at: daysAgo(1, "12:05"), actor: "Ripon Ahmed", action: "role.grant", target: "Nadia Islam → author", ip: "103.48.18.11" },
  { id: "au-7", at: daysAgo(2, "10:12"), actor: "Joy Barua", action: "user.view_pii", target: "gdn-1093 (support ticket #2280)", ip: "103.48.18.40" },
];

/* ------------------------------------------------------------------ */
/* Admin: users, payments, live control (ADM-01…05)                    */
/* ------------------------------------------------------------------ */

export const ADMIN_USERS: AdminUser[] = [
  {
    id: "stu-nusrat",
    name: "Nusrat Jahan",
    seed: "Nusrat-Jahan-9",
    role: "student",
    phone: "01711-23 45 67",
    plan: "plus",
    classLevel: 9,
    joined: daysAgo(62),
    lastActive: at(0, "07:40"),
    flags: [],
    activity: [
      { at: at(0, "07:40"), text: { bn: "আজকের রিভিউ শেষ, ১২টি প্রশ্ন", en: "Finished today's review, 12 questions" } },
      { at: daysAgo(1, "21:00"), text: { bn: "লাইভ পরীক্ষা ৪০, জাতীয় মেধাক্রম ২,২১০", en: "Live test 40, national rank 2,210" } },
      { at: daysAgo(3, "19:12"), text: { bn: "পদার্থবিজ্ঞান অধ্যায় ২ বস খেলায় জয়", en: "Beat the physics chapter 2 boss" } },
    ],
  },
  { id: "gdn-shahana", name: "Shahana Begum", seed: "Shahana-Begum-guardian", role: "guardian", phone: "01819-87 65 43", plan: null, classLevel: null, joined: daysAgo(62), lastActive: daysAgo(1), flags: [], activity: [] },
  {
    id: "stu-8841",
    name: "Tahsin Ahmed",
    seed: "Tahsin-2",
    role: "student",
    phone: "01922-10 44 81",
    plan: "free",
    classLevel: 10,
    joined: daysAgo(210),
    lastActive: daysAgo(0),
    flags: ["refund-requested"],
    activity: [
      { at: daysAgo(0, "08:38"), text: { bn: "বিকাশে ৬৯৯ টাকা পেমেন্ট শুরু", en: "Started a ৳699 bKash payment" } },
      { at: daysAgo(0, "08:20"), text: { bn: "পদার্থবিজ্ঞান অধ্যায় ৩ অনুশীলন, ২০টি প্রশ্ন", en: "Physics chapter 3 practice, 20 questions" } },
      { at: daysAgo(1, "21:05"), text: { bn: "লাইভ পরীক্ষা ৪০, মেধাক্রম ৮১২", en: "Live test 40, rank 812" } },
    ],
  },
  { id: "stu-9120", name: "Rifat Hasan", seed: "Rifat-6", role: "student", phone: "01533-77 21 09", plan: "free", classLevel: 9, joined: daysAgo(14), lastActive: daysAgo(0), flags: ["live-outlier"], activity: [] },
  { id: "t-rahim", name: "Abdur Rahim", seed: "Abdur-Rahim-teacher", role: "teacher", phone: "01712-44 10 22", plan: "institution", classLevel: null, joined: daysAgo(130), lastActive: at(0, "09:12"), flags: [], activity: [] },
];

export const RECON_ROWS: ReconRow[] = [
  { trxId: "BK7Q2M9XZ1", method: "bkash", gateway: 699, ours: 699, status: "matched", user: "Shahana Begum", at: daysAgo(1, "21:14") },
  { trxId: "BK9P0L3MN7", method: "bkash", gateway: 699, ours: null, status: "missing-order", user: "01922-xx xx 81", at: daysAgo(0, "08:39") },
  { trxId: "NG2H6T8QW1", method: "nagad", gateway: 149, ours: 149, status: "matched", user: "Ayaan Rahman", at: daysAgo(1, "19:30") },
  { trxId: "RK5D9C2VA8", method: "rocket", gateway: 1199, ours: 1199, status: "pending-callback", user: "Mahir Islam", at: daysAgo(1, "18:55") },
  { trxId: "BK3J7W1RT5", method: "bkash", gateway: 149, ours: 699, status: "amount-mismatch", user: "Fariha Akter", at: daysAgo(1, "17:12") },
  { trxId: "CD8S2B4NX0", method: "card", gateway: 2199, ours: 2199, status: "matched", user: "Kamal Uddin", at: daysAgo(1, "16:02") },
];

export const LIVE_CONTROL: LiveControlStats = {
  examId: "live-41",
  online: 27_904,
  started: 26_311,
  submitted: 1_204,
  lateJoins: 412,
  p95LatencyMs: 182,
  errorRate: 0.0007,
  integrityFlags: 38,
  secondDevice: 11,
  timeline: Array.from({ length: 24 }, (_, i) => ({ t: i, rps: Math.round(800 + Math.sin(i / 3) * 400 + i * 160) })),
};

export const SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: "#2291",
    subject: { bn: "টাকা কেটেছে কিন্তু প্লাস চালু হয়নি", en: "Charged but Plus not active" },
    user: "Tahsin Ahmed",
    status: "open",
    at: daysAgo(0, "08:40"),
    messages: [
      { from: "user", text: { bn: "বিকাশে ৬৯৯ টাকা কেটেছে কিন্তু অ্যাপে এখনো ফ্রি দেখাচ্ছে। TrxID BK9P0L3MN7", en: "bKash charged ৳699 but the app still says Free. TrxID BK9P0L3MN7" }, at: daysAgo(0, "08:40") },
      { from: "system", text: { bn: "গেটওয়ে রিপোর্টে লেনদেনটি আছে, কিন্তু আমাদের অর্ডার নেই (পেমেন্ট মিলানো দেখুন)", en: "The gateway has this transaction but we have no order (see reconciliation)" }, at: daysAgo(0, "08:41") },
    ],
  },
  {
    id: "#2289",
    subject: { bn: "লাইভ পরীক্ষায় ফোন বন্ধ হয়ে গিয়েছিল", en: "Phone died during the live test" },
    user: "Raisa Karim",
    status: "waiting",
    at: daysAgo(0, "07:15"),
    messages: [
      { from: "user", text: { bn: "লাইভ পরীক্ষার মাঝে ফোনের চার্জ শেষ। আবার ঢুকে দেখি সময় চলে গেছে।", en: "My phone died mid live test. When I came back the time was over." }, at: daysAgo(0, "07:15") },
      { from: "agent", text: { bn: "আপনার উত্তরগুলো সার্ভারে সেভ ছিল, ১৮টি উত্তর জমা হয়েছে। ফলাফল মেধাতালিকায় আসবে।", en: "Your answers were saved on the server; 18 were submitted. Your result will be on the merit list." }, at: daysAgo(0, "07:32") },
    ],
  },
  {
    id: "#2280",
    subject: { bn: "অভিভাবকের নম্বর বদলাতে চাই", en: "Change guardian number" },
    user: "Shahana Begum",
    status: "solved",
    at: daysAgo(2, "10:12"),
    messages: [
      { from: "user", text: { bn: "মেয়ের অ্যাকাউন্টে আমার পুরোনো নম্বর আছে, নতুনটা দিতে চাই।", en: "My daughter's account has my old number; I want to add the new one." }, at: daysAgo(2, "10:12") },
      { from: "agent", text: { bn: "নতুন নম্বর যুক্ত করা হয়েছে। পুরোনো নম্বরে আর রিপোর্ট যাবে না।", en: "The new number is linked. Reports no longer go to the old one." }, at: daysAgo(2, "10:30") },
    ],
  },
];

export const SYLLABUS_EDITIONS: SyllabusEdition[] = [
  { id: "ed-2026", name: { bn: "২০২৬ সংস্করণ (পরিমার্জিত)", en: "2026 edition (revised)" }, validFrom: "2026-01-01", current: true, questions: 21_640, moved: 2_310, retired: 340 },
  { id: "ed-2025", name: { bn: "২০২৫ সংস্করণ", en: "2025 edition" }, validFrom: "2025-01-01", current: false, questions: 18_970 },
  { id: "short-2027", name: { bn: "এসএসসি ২০২৭ সংক্ষিপ্ত সিলেবাস", en: "SSC 2027 short syllabus" }, validFrom: "2026-07-01", current: true, short: true, questions: 15_120 },
];

/** Row-level validation report for an import that is ready (IMP-01…04). */
export const IMPORT_ISSUES: Record<ID, ImportIssue[]> = {
  "imp-31": [
    { row: 14, level: "error", text: { bn: "সঠিক উত্তরের কলাম খালি", en: "Answer column is empty" } },
    { row: 33, level: "warning", text: { bn: "সূত্র পুরোপুরি পড়া যায়নি, যাচাই করুন", en: "Formula only partly parsed, please check" }, latex: "E_k = \\tfrac{1}{2}mv^2" },
    { row: 41, level: "warning", text: { bn: "দুটি অপশন হুবহু একই", en: "Two options are identical" } },
    { row: 58, level: "warning", text: { bn: "অধ্যায় নম্বর সিলেবাসে নেই, ৫ ধরা হয়েছে", en: "Chapter number not in syllabus, assumed 5" } },
    { row: 77, level: "error", text: { bn: "অপশন (ঘ) নেই", en: "Option (d) missing" } },
    { row: 96, level: "warning", text: { bn: "বিজয় অক্ষর ‘©’ চেনা যায়নি", en: "Bijoy glyph '©' not recognised" } },
    { row: 103, level: "warning", text: { bn: "সম্ভাব্য ডুপ্লিকেট: phy-021", en: "Possible duplicate: phy-021" } },
    { row: 117, level: "warning", text: { bn: "ব্যাখ্যা নেই", en: "No explanation" } },
  ],
  "imp-29": [
    { row: 7, level: "warning", text: { bn: "চিত্রটি আলাদা করে কেটে নিতে হবে", en: "Figure needs to be cropped separately" } },
    { row: 12, level: "warning", text: { bn: "হাতে লেখা দাগ, অপশন (খ) অস্পষ্ট", en: "Handwritten mark, option (b) unclear" } },
    { row: 18, level: "warning", text: { bn: "সূত্র পুরোপুরি পড়া যায়নি", en: "Formula only partly parsed" }, latex: "R = \\dfrac{V}{I}" },
    { row: 23, level: "warning", text: { bn: "উত্তরপত্র নেই, উত্তর রিভিউয়ারকে দিতে হবে", en: "No answer key on the paper; the reviewer sets it" } },
  ],
  "imp-28": [
    { row: 1, level: "error", text: { bn: "পুরোনো টেমপ্লেট: ‘Topic’ কলাম নেই। নতুন টেমপ্লেট নামিয়ে নিন।", en: "Old template: no 'Topic' column. Download the new template." } },
  ],
};

/** Integrity flags raised during the running live exam (ADM-04). */
export const LIVE_FLAGS: IntegrityFlag[] = [
  { id: "fl-1", user: "Rifat Hasan", seed: "Rifat-6", reason: { bn: "২৫টি প্রশ্ন ৯১ সেকেন্ডে, সব সঠিক", en: "25 answers in 91 s, all correct" }, severity: "high" },
  { id: "fl-2", user: "Sadia Afrin", seed: "Sadia-11", reason: { bn: "দ্বিতীয় ডিভাইস থেকে যোগ দেওয়ার চেষ্টা", en: "Tried to join from a second device" }, severity: "medium" },
  { id: "fl-3", user: "Arnob Das", seed: "Arnob-3", reason: { bn: "৬ বার অ্যাপ থেকে বের হয়েছে", en: "Left the app 6 times" }, severity: "medium" },
  { id: "fl-4", user: "Mim Akter", seed: "Mim-8", reason: { bn: "একই নেটওয়ার্কের ৪ জনের উত্তর হুবহু এক", en: "Identical answers to 3 others on one network" }, severity: "high" },
  { id: "fl-5", user: "Tanvir Alam", seed: "Tanvir-5", reason: { bn: "শেষ ১০ সেকেন্ডে ১২টি উত্তর বদল", en: "Changed 12 answers in the last 10 s" }, severity: "low" },
];

/** Canned replies for the support desk. */
export const SUPPORT_MACROS: SupportMacro[] = [
  { id: "mac-pay", label: { bn: "পেমেন্ট ঠিক হয়েছে", en: "Payment fixed" }, text: { bn: "আপনার পেমেন্ট মিলিয়ে প্লাস চালু করা হয়েছে। অ্যাপটি একবার বন্ধ করে খুলুন। অসুবিধার জন্য দুঃখিত।", en: "We matched your payment and Plus is now active. Please close and reopen the app. Sorry for the trouble." } },
  { id: "mac-otp", label: { bn: "OTP আসছে না", en: "OTP not arriving" }, text: { bn: "OTP সীমা রিসেট করা হয়েছে। ২ মিনিট পরে আবার চেষ্টা করুন, নেটওয়ার্ক ভালো জায়গায় থাকুন।", en: "Your OTP limit is reset. Try again in 2 minutes with a good signal." } },
  { id: "mac-live", label: { bn: "লাইভ পরীক্ষার উত্তর", en: "Live exam answers" }, text: { bn: "পরীক্ষা চলাকালীন প্রতিটি উত্তর সাথে সাথে সার্ভারে সেভ হয়। ফোন বন্ধ হলেও দেওয়া উত্তর হারায় না।", en: "Every answer is saved to the server as you go. Answers you gave are kept even if the phone switches off." } },
];

