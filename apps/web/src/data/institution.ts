import type { Assignment, Batch, ID, Institution, Paper, SeatInvoice, Teacher } from "@plusmcq/contracts";
import { seeded } from "@/lib/random";
import { at, daysAgo, daysFromNow, dateKey } from "@/lib/time";
import { QUESTIONS } from "./questions";

/** A fictional coaching centre used to demo the institution portal. */
export const ORG: Institution = {
  id: "org-pathshala",
  name: "Pathshala Academy",
  kind: "coaching",
  area: "Mirpur 10",
  district: "Dhaka",
  brandColor: "#1f6f8b",
  customDomain: "exam.pathshala-academy.com",
  verified: true,
  seats: 400,
  activeStudents: 318,
  pricePerStudent: 40,
};

export const TEACHERS: Teacher[] = [
  { id: "t-rahim", name: "Abdur Rahim", avatarSeed: "Abdur-Rahim-teacher", phone: "01712-44 10 22", role: "owner", subjects: ["c910-physics", "c910-higher-math"], batchIds: ["b-ssc28-a", "b-ssc28-b"], lastActive: at(0, "09:12") },
  { id: "t-farzana", name: "Farzana Akter", avatarSeed: "Farzana-Akter-teacher", phone: "01815-20 33 91", role: "admin", subjects: ["c910-chemistry"], batchIds: ["b-ssc28-a", "b-ssc27"], lastActive: daysAgo(0, "08:30") },
  { id: "t-kamal", name: "Kamal Hossain", avatarSeed: "Kamal-Hossain-teacher", phone: "01911-78 65 04", role: "teacher", subjects: ["c910-math"], batchIds: ["b-ssc28-b", "b-c8"], lastActive: daysAgo(1, "19:40") },
  { id: "t-shirin", name: "Shirin Sultana", avatarSeed: "Shirin-Sultana-teacher", phone: "01611-90 12 77", role: "teacher", subjects: ["c910-biology"], batchIds: ["b-ssc27"], lastActive: daysAgo(2, "16:05") },
  { id: "t-arif", name: "Ariful Islam", avatarSeed: "Ariful-Islam-teacher", phone: "01556-31 45 60", role: "teacher", subjects: ["c8-math", "c8-science"], batchIds: ["b-c8"], lastActive: daysAgo(4, "17:20") },
];
export const teacherById = new Map(TEACHERS.map((t) => [t.id, t]));

const FIRST = ["Ayaan", "Tahmid", "Nafis", "Sumaiya", "Raisa", "Mahir", "Adiba", "Fariha", "Rafsan", "Tanha", "Sakib", "Nuzhat", "Iftekhar", "Maliha", "Ridwan", "Shreya", "Naim", "Anan", "Jannat", "Rahat", "Tasfia", "Wasif", "Ruponti", "Sajid", "Mithila", "Arnob", "Nabila", "Tanvir", "Sabiha", "Mahdi", "Orin", "Fardin", "Ramisa", "Zahin", "Prova", "Shahriar", "Ayesha", "Eshan", "Muntaha", "Tawhid", "Sanjida", "Rafi"];
const LAST = ["Rahman", "Hossain", "Islam", "Ahmed", "Chowdhury", "Akter", "Khan", "Sarker", "Das", "Haque", "Karim", "Roy", "Uddin", "Begum"];

export type { OrgStudent } from "@/services/api/types";
import type { OrgStudent } from "@/services/api/types";

export const BATCHES: Batch[] = [
  { id: "b-ssc28-a", name: "SSC 2028 Science — A", classLevel: 9, subjectIds: ["c910-physics", "c910-chemistry", "c910-higher-math"], teacherIds: ["t-rahim", "t-farzana"], studentIds: [], schedule: "Sat · Mon · Wed, 4:00 pm", joinCode: "PSA-9A7K", startedOn: dateKey(-120) },
  { id: "b-ssc28-b", name: "SSC 2028 Science — B", classLevel: 9, subjectIds: ["c910-physics", "c910-math"], teacherIds: ["t-rahim", "t-kamal"], studentIds: [], schedule: "Sun · Tue · Thu, 5:30 pm", joinCode: "PSA-9B2M", startedOn: dateKey(-110) },
  { id: "b-ssc27", name: "SSC 2027 Final Care", classLevel: 10, subjectIds: ["c910-chemistry", "c910-biology"], teacherIds: ["t-farzana", "t-shirin"], studentIds: [], schedule: "Daily, 7:00 am", joinCode: "PSA-10FC", startedOn: dateKey(-200) },
  { id: "b-c8", name: "Class 8 Foundation", classLevel: 8, subjectIds: ["c8-math", "c8-science"], teacherIds: ["t-kamal", "t-arif"], studentIds: [], schedule: "Fri, 10:00 am", joinCode: "PSA-8F01", startedOn: dateKey(-60) },
];

const WEAK = ["c910-chemistry-ch3", "c910-physics-ch2", "c910-physics-ch4", "c910-math-ch3", "c910-biology-ch2", "c910-higher-math-ch10"];

export const ORG_STUDENTS: OrgStudent[] = (() => {
  const rng = seeded("org-students");
  return FIRST.map((first, i) => {
    const batch = BATCHES[i % 4 === 3 ? 3 : i % 3];
    const name = `${first} ${rng.pick(LAST)}`;
    const id = `os-${i + 1}`;
    batch.studentIds.push(id);
    const status: OrgStudent["status"] = i === 7 || i === 23 ? "invited" : i === 15 ? "inactive" : "active";
    return {
      id,
      name,
      seed: `${first}-${i}-org`,
      batchId: batch.id,
      phone: `017${rng.int(10, 99)}-${rng.int(10, 99)} ${rng.int(10, 99)} ${rng.int(10, 99)}`,
      guardianPhone: `018${rng.int(10, 99)}-${rng.int(10, 99)} ${rng.int(10, 99)} ${rng.int(10, 99)}`,
      accuracy: status === "invited" ? 0 : Math.round((0.48 + rng.next() * 0.45) * 100) / 100,
      answered: status === "invited" ? 0 : rng.int(120, 2400),
      streak: status === "active" ? rng.int(0, 40) : 0,
      lastActive: status === "invited" ? "" : daysAgo(rng.int(0, status === "inactive" ? 30 : 4), `${rng.int(15, 22)}:${rng.pick(["05", "25", "45"])}`),
      homeworkDone: rng.int(3, 8),
      homeworkTotal: 8,
      weakChapterId: rng.pick(WEAK),
      status,
    };
  });
})();
export const orgStudentById = new Map(ORG_STUDENTS.map((s) => [s.id, s]));
export const batchById = new Map(BATCHES.map((b) => [b.id, b]));

const phyIds = QUESTIONS.filter((q) => q.subjectId === "c910-physics" && q.version === "bn").map((q) => q.id);
const chemIds = QUESTIONS.filter((q) => q.subjectId === "c910-chemistry" && q.version === "bn").map((q) => q.id);

export const ASSIGNMENTS: Assignment[] = [
  { id: "as-1", batchId: "b-ssc28-a", title: "গতি — ১৫টি প্রশ্ন", questionIds: phyIds.slice(5, 20), dueAt: daysFromNow(1, "22:00"), submitted: 9, kind: "homework" },
  { id: "as-2", batchId: "b-ssc28-a", title: "পরমাণুর গঠন — বোর্ড প্রশ্ন", questionIds: chemIds.slice(0, 10), dueAt: daysAgo(2, "22:00"), submitted: 13, averageScore: 0.71, kind: "homework" },
  { id: "as-3", batchId: "b-ssc28-a", title: "সাপ্তাহিক পরীক্ষা: অধ্যায় ১–৩", questionIds: phyIds.slice(0, 25), dueAt: daysFromNow(4, "17:00"), submitted: 0, kind: "exam" },
  { id: "as-4", batchId: "b-ssc28-b", title: "বল ও ভরবেগ", questionIds: phyIds.slice(10, 22), dueAt: daysAgo(1, "22:00"), submitted: 12, averageScore: 0.66, kind: "homework" },
  { id: "as-5", batchId: "b-ssc27", title: "মোলের ধারণা", questionIds: chemIds.slice(2, 12), dueAt: daysFromNow(2, "22:00"), submitted: 4, kind: "homework" },
];

/** Questions the coaching wrote for its own batches (BAT-04); private to the institution. */
export const ORG_QUESTIONS = [
  { id: "oq-1", stem: "১০ kg ভরের একটি বস্তুর উপর ২০ N বল প্রয়োগ করলে ত্বরণ কত হবে?", answer: "২ m s⁻²", chapterId: "c910-physics-ch3", author: "t-rahim", usedIn: 2 },
  { id: "oq-2", stem: "কোনটি সমযোজী যৌগ?", answer: "CH₄", chapterId: "c910-chemistry-ch5", author: "t-farzana", usedIn: 1 },
  { id: "oq-3", stem: "x² − 5x + 6 = 0 সমীকরণের মূলদ্বয় কত?", answer: "২, ৩", chapterId: "c910-math-ch3", author: "t-kamal", usedIn: 3 },
];

export const PAPERS: Paper[] = [
  { id: "pp-1", title: "সাপ্তাহিক পরীক্ষা — পদার্থবিজ্ঞান অধ্যায় ১–৩", batchId: "b-ssc28-a", classLevel: 9, subjectId: "c910-physics", questionIds: phyIds.slice(0, 25), sets: ["A", "B", "C"], minutes: 25, createdAt: daysAgo(1), status: "ready" },
  { id: "pp-2", title: "মাসিক মূল্যায়ন — রসায়ন", batchId: "b-ssc27", classLevel: 10, subjectId: "c910-chemistry", questionIds: chemIds.slice(0, 10), sets: ["A", "B"], minutes: 15, createdAt: daysAgo(8), status: "scanned" },
  { id: "pp-3", title: "মডেল টেস্ট — পদার্থবিজ্ঞান পূর্ণ সিলেবাস", classLevel: 10, subjectId: "c910-physics", questionIds: phyIds.slice(8, 33), sets: ["A"], minutes: 25, createdAt: daysAgo(3), status: "draft" },
];
export const paperById = new Map(PAPERS.map((p) => [p.id, p]));

export const SEAT_INVOICES: SeatInvoice[] = [
  { id: "inv-2610", month: "2026-10", activeStudents: 318, amount: 12_720, status: "due", issuedAt: daysAgo(12) },
  { id: "inv-2609", month: "2026-09", activeStudents: 301, amount: 12_040, status: "paid", issuedAt: daysAgo(42) },
  { id: "inv-2608", month: "2026-08", activeStudents: 286, amount: 11_440, status: "paid", issuedAt: daysAgo(73) },
  { id: "inv-2607", month: "2026-07", activeStudents: 244, amount: 9_760, status: "paid", issuedAt: daysAgo(104) },
];

/** Weak topics across a batch (IAN-01): share of students below 60% on the topic. */
export const BATCH_WEAK_TOPICS: Record<ID, { topicId: ID; below60: number; avg: number }[]> = {
  "b-ssc28-a": [
    { topicId: "c910-chemistry-ch3-t2", below60: 0.58, avg: 0.54 },
    { topicId: "c910-physics-ch2-t4", below60: 0.44, avg: 0.61 },
    { topicId: "c910-physics-ch4-t2", below60: 0.39, avg: 0.63 },
    { topicId: "c910-higher-math-ch10-t1", below60: 0.35, avg: 0.66 },
    { topicId: "c910-physics-ch1-t3", below60: 0.21, avg: 0.74 },
  ],
};

export const API_KEYS = [
  { id: "key-live", label: "Results to our website", prefix: "pk_live_8Fq2", createdAt: daysAgo(40), lastUsed: daysAgo(0, "06:00"), scopes: ["results:read", "students:read"] },
  { id: "key-test", label: "Staging", prefix: "pk_test_Z1c9", createdAt: daysAgo(55), lastUsed: daysAgo(21), scopes: ["results:read"] },
];

export const ORG_ACTIVITY = [
  { at: at(0, "08:50"), who: "Farzana Akter", what: { bn: "‘পরমাণুর গঠন’ হোমওয়ার্কের ফলাফল অভিভাবকদের পাঠিয়েছেন", en: "Sent ‘Atomic structure’ homework results to guardians" } },
  { at: daysAgo(1, "21:10"), who: "Abdur Rahim", what: { bn: "সাপ্তাহিক পরীক্ষার প্রশ্নপত্র (৩ সেট) তৈরি করেছেন", en: "Built the weekly test paper (3 sets)" } },
  { at: daysAgo(1, "17:32"), who: "Kamal Hossain", what: { bn: "৪টি নিজস্ব প্রশ্ন যোগ করেছেন", en: "Added 4 own questions" } },
  { at: daysAgo(2, "11:04"), who: "System", what: { bn: "১৭ জন নতুন শিক্ষার্থী যোগ দিয়েছে (জয়েন কোড)", en: "17 new students joined with the join code" } },
];
