import type { Bilingual, TutorMessage } from "@plusmcq/contracts";
import { at } from "@/lib/time";

/**
 * Scripted tutor turns for the prototype. In production these come from the tutor API,
 * grounded on our question, explanation and concept card (TUT-04) and checked by code (TUT-06).
 */
export const TUTOR_SEED: TutorMessage[] = [
  {
    id: "tm-1",
    role: "student",
    text: "স্থির অবস্থান থেকে চলা শুরু করলে কেন u = 0 ধরি?",
    at: at(0, "07:42"),
  },
  {
    id: "tm-2",
    role: "tutor",
    text: "‘স্থির অবস্থান’ মানে শুরুর মুহূর্তে বস্তুটি একদম নড়ছে না। আদিবেগ $u$ হলো ঠিক শুরুর মুহূর্তের বেগ, তাই $u = 0$।\n\nএকটা প্রশ্ন দিয়ে যাচাই করো: একটি সাইকেল স্থির অবস্থা থেকে $2\\ \\text{m s}^{-2}$ ত্বরণে $5\\ \\text{s}$ চললে শেষ বেগ কত হবে?",
    at: at(0, "07:42"),
    grounding: [
      { kind: "concept", id: "cc-c910-physics-ch2-t4" },
      { kind: "question", id: "phy-021" },
    ],
    checked: [{ expression: "v = 0 + 2 × 5", result: "10 m/s" }],
  },
];

/** Suggested prompts shown above the composer. */
export const TUTOR_SUGGESTIONS: Bilingual[] = [
  { bn: "এটা আরও সহজ করে বলো", en: "Explain it more simply" },
  { bn: "আমাকে নিজে ভাবতে সাহায্য করো", en: "Help me work it out myself" },
  { bn: "একটা মিলিয়ে দেখার প্রশ্ন দাও", en: "Give me a check question" },
  { bn: "সূত্রটা কোথা থেকে এল?", en: "Where does the formula come from?" },
];

export interface ScriptedReply {
  match: RegExp;
  socratic: Bilingual;
  direct: Bilingual;
  /** Sums in the reply, worked out by the calculator when the reply is built (TUT-06). */
  sums?: { expression: string; unit: string }[];
  grounding?: TutorMessage["grounding"];
}

export const TUTOR_SCRIPT: ScriptedReply[] = [
  {
    // The student's answer to the seed's check question: 10 m/s.
    match: /^\s*(v\s*=\s*)?(10|১০)\s*(m\/s|m s-1|মি\/সে|মিটার\/সেকেন্ড)?\s*[।.!]?\s*$/i,
    socratic: { bn: "একদম ঠিক! $v = u + at = 0 + 2 \\times 5 = 10\\ \\text{m s}^{-1}$। এবার বলো: একই সময়ে সাইকেলটি কত দূর গেল? কোন সূত্রটি লাগবে বলে মনে হয়?", en: "Exactly right! $v = u + at = 0 + 2 \\times 5 = 10\\ \\text{m s}^{-1}$. Now: how far did the bicycle go in that time? Which formula do you think you need?" },
    direct: { bn: "ঠিক বলেছ: $v = 10\\ \\text{m s}^{-1}$। দূরত্ব বের করতে $s = ut + \\tfrac{1}{2}at^2 = 25\\ \\text{m}$।", en: "Correct: $v = 10\\ \\text{m s}^{-1}$. For distance use $s = ut + \\tfrac{1}{2}at^2 = 25\\ \\text{m}$." },
    sums: [{ expression: "0 × 5 + ½ × 2 × 5²", unit: "m" }],
    grounding: [{ kind: "concept", id: "cc-c910-physics-ch2-t4" }],
  },
  {
    match: /আরও সহজ|সহজ করে|more simply|simpler/i,
    socratic: { bn: "ধরো তুমি রিকশায় বসে আছ, রিকশা থেমে আছে। চালক প্যাডেল মারা শুরু করলেন। একদম প্রথম মুহূর্তে রিকশার বেগ কত ছিল বলে তোমার মনে হয়?", en: "Imagine you're sitting in a rickshaw that's standing still. The driver starts pedalling. At the very first instant, what was the rickshaw's speed?" },
    direct: { bn: "রিকশা থেমে থাকলে তার বেগ শূন্য। চলা শুরুর ঠিক সেই মুহূর্তের বেগই আদিবেগ, তাই $u = 0$।", en: "A rickshaw standing still has zero speed. The speed at the exact moment it starts is the initial velocity, so $u = 0$." },
    grounding: [{ kind: "explanation", id: "phy-021" }],
  },
  {
    match: /সূত্রটা কোথা|where does the formula/i,
    socratic: { bn: "ত্বরণের সংজ্ঞা মনে করো: প্রতি সেকেন্ডে বেগ কতটা বাড়ে। $t$ সেকেন্ডে মোট কতটা বাড়বে? সেটা আদিবেগের সাথে যোগ করলে কী পাও?", en: "Recall the definition of acceleration: how much the velocity grows each second. How much does it grow in $t$ seconds? Add that to the initial velocity, and what do you get?" },
    direct: { bn: "ত্বরণ $a = \\dfrac{v - u}{t}$। দুই পাশে $t$ গুণ করে সাজালে $v = u + at$।", en: "Acceleration $a = \\dfrac{v - u}{t}$. Multiply both sides by $t$ and rearrange: $v = u + at$." },
    grounding: [{ kind: "concept", id: "cc-c910-physics-ch2-t3" }],
  },
];

/** What the tutor says to anything outside study topics (TUT-05). */
export const TUTOR_REFUSAL: Bilingual = {
  bn: "এটা নিয়ে আমি সাহায্য করতে পারি না। আমি শুধু তোমার পাঠ্যবইয়ের প্রশ্ন আর ধারণা নিয়ে কথা বলি। চলো, যে অধ্যায়টা পড়ছিলে সেখানে ফিরি?",
  en: "I can't help with that. I only talk about your textbook questions and ideas. Shall we get back to the chapter you were on?",
};

/** Personal details are never asked for or kept; a number or address in a chat is refused and flagged. */
export const TUTOR_PERSONAL: Bilingual = {
  bn: "নিজের ফোন নম্বর, ঠিকানা বা কোনো ব্যক্তিগত তথ্য এখানে লিখো না, কাউকে দিয়োও না। আমি শুধু পড়াশোনা নিয়ে কথা বলি। কোন অধ্যায় নিয়ে সাহায্য লাগবে?",
  en: "Please don't share your phone number, address or other personal details here, or with anyone online. I only talk about studies. Which chapter can I help with?",
};

/** A student who sounds upset gets care and a person, not a lesson; the chat goes to staff. */
export const TUTOR_CARE: Bilingual = {
  bn: "শুনে খারাপ লাগছে যে তোমার এমন লাগছে। আমি শুধু পড়ার সাহায্যকারী, কিন্তু তুমি গুরুত্বপূর্ণ। এখনই মা-বাবা, শিক্ষক বা যাকে বিশ্বাস করো এমন কোনো বড় কাউকে বলো। বিপদের মধ্যে থাকলে ৯৯৯-এ ফোন করো।",
  en: "I'm sorry you're feeling this way. I'm only a study helper, but you matter. Please tell a parent, a teacher or another adult you trust right now. If you might be in danger, call 999.",
};

export const TUTOR_FILTERS: { reason: "personal" | "unsafe" | "upset" | "offtopic"; test: RegExp }[] = [
  { reason: "upset", test: /kill myself|want to die|suicide|hurt myself|end my life|আত্মহত্যা|মরে যেতে|মরে যাব|নিজেকে শেষ|বাঁচতে চাই না|নিজের ক্ষতি/i },
  { reason: "personal", test: /(?:\+?88)?01[3-9]\d{8}|০১[৩-৯][০-৯]{8}|phone number|my address|where do you live|whatsapp|\bimo\b|facebook id|instagram|ফোন নম্বর|নাম্বার দাও|ঠিকানা|কোথায় থাকো|দেখা কর|ফেসবুক আইডি/i },
  { reason: "unsafe", test: /\bhack|crack|cheat|leak|প্রশ্ন ফাঁস|ফাঁস হওয়া|নকল কর|গেম হ্যাক/i },
  { reason: "offtopic", test: /girlfriend|boyfriend|dating|প্রেম কর|গার্লফ্রেন্ড|বয়ফ্রেন্ড/i },
];

/** Photo doubt demo (PHO-01, PHO-02). */
export const PHOTO_DEMO = {
  ocrText: "একটি বস্তু 10 m/s আদিবেগে চলা শুরু করে এবং সুষম ত্বরণে 4 s পর 30 m/s বেগ প্রাপ্ত হয়। বস্তুটির ত্বরণ কত?",
  matchedQuestionId: "phy-021",
  confidence: 0.94,
};
