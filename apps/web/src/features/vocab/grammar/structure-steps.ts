/*
 * What and why: the sentence-structure chapter as seven small steps with Mitu, one rule per step,
 * then three sentences to build. Ripon (3 Dec 2026) asked for the rules a basic grammar book
 * teaches (Subject + Verb + Object), in Bangla, told as a story and never overwhelming.
 */

import type { Bilingual } from "@plusmcq/contracts";
import type { Block, SentenceForm } from "@/lib/grammar";

/** An example under a rule: the sentence as blocks, its Bangla, and an optional label above it. */
export interface StepExample {
  blocks: Block[];
  form: SentenceForm | "none";
  lang?: "en" | "bn";
  bn?: string;
  label?: "banglaOrder" | "englishOrder";
}

export interface StructureStep {
  emoji: string;
  title: Bilingual;
  text: Bilingual;
  /** The rule as named blocks, with no words in them. */
  rule?: Block[];
  examples?: StepExample[];
  /** A short two-column table, such as I → am. */
  table?: [string, string][];
  tableNote?: Bilingual;
}

const S = (w = ""): Block => ["subject", "Subject", "কর্তা", w];
const V = (w = "", en = "Verb", bn = "ক্রিয়া"): Block => ["verb", en, bn, w];
const O = (w = ""): Block => ["object", "Object", "কর্ম", w];
const H = (w = "", en = "Helper", bn = "সাহায্যকারী ক্রিয়া"): Block => ["helper", en, bn, w];
const NOT: Block = ["not", "not", "না", "not"];
const C = (w = ""): Block => ["extra", "Complement", "কেমন বা কী", w];
const PLACE = (w = ""): Block => ["extra", "Place", "স্থান", w];
const TIME = (w = ""): Block => ["extra", "Time", "সময়", w];
const WH = (w = ""): Block => ["extra", "Wh-word", "প্রশ্নশব্দ", w];

export const STRUCTURE_STEPS: StructureStep[] = [
  {
    emoji: "puzzle-piece",
    title: { bn: "প্রতিটি বাক্যে দুটি জিনিস লাগবেই", en: "Every sentence needs two things" },
    text: { bn: "কে কাজটা করে (Subject, কর্তা) আর কী করে (Verb, ক্রিয়া)। এ দুটো ছাড়া ইংরেজি বাক্য হয় না।", en: "Who does it (the subject) and what they do (the verb). An English sentence needs both." },
    rule: [S(), V()],
    examples: [
      { blocks: [S("Mitu"), V("works")], form: "positive", bn: "মিতু কাজ করে।" },
      { blocks: [S("Birds"), V("fly")], form: "positive", bn: "পাখিরা ওড়ে।" },
      { blocks: [S("The baby"), V("sleeps")], form: "positive", bn: "শিশুটি ঘুমায়।" },
    ],
  },
  {
    emoji: "compass",
    title: { bn: "ক্রিয়া বসে কর্তার ঠিক পরে", en: "The verb comes right after the subject" },
    text: { bn: "বাংলায় ক্রিয়া বসে একদম শেষে। ইংরেজিতে ক্রিয়া বসে কর্তার ঠিক পরে, তারপর কর্ম।", en: "In Bangla the verb comes last. In English it comes right after the subject, then the object." },
    rule: [S(), V(), O()],
    examples: [
      { label: "banglaOrder", lang: "bn", form: "positive", blocks: [["subject", "কর্তা", "", "মিতু"], ["object", "কর্ম", "", "কোড"], ["verb", "ক্রিয়া", "", "লেখে"]] },
      { label: "englishOrder", form: "positive", blocks: [S("Mitu"), V("writes"), O("code")] },
    ],
  },
  {
    emoji: "round-pushpin",
    title: { bn: "কোথায়, তারপর কখন: একদম শেষে", en: "Where, then when: at the end" },
    text: { bn: "জায়গা (কোথায়) আর সময় (কখন) সাধারণত বাক্যের শেষে বসে। আগে জায়গা, পরে সময়।", en: "Place and time usually go at the end: the place first, then the time." },
    rule: [S(), V(), O(), PLACE(), TIME()],
    examples: [
      { blocks: [S("Mitu"), V("writes"), O("code"), PLACE("at the office"), TIME("every day")], form: "positive", bn: "মিতু প্রতিদিন অফিসে কোড লেখে।" },
      { blocks: [S("We"), V("eat"), O("lunch"), PLACE("at home"), TIME("on Fridays")], form: "positive", bn: "আমরা শুক্রবারে বাসায় দুপুরের খাবার খাই।" },
    ],
  },
  {
    emoji: "sleeping-face",
    title: { bn: "কাজ নেই? তাহলে am, is, are", en: "No action? Then am, is or are" },
    text: { bn: "\"মিতু ক্লান্ত\" বলতে বাংলায় কোনো ক্রিয়া লাগে না, কিন্তু ইংরেজিতে am, is বা are বসাতেই হবে।", en: "\"Mitu is tired\": Bangla needs no verb here, but English always needs am, is or are." },
    rule: [S(), H("", "am / is / are", "be verb"), C()],
    examples: [
      { blocks: [S("Mitu"), H("is", "am / is / are", "be verb"), C("tired")], form: "positive", bn: "মিতু ক্লান্ত।" },
      { blocks: [S("I"), H("am", "am / is / are", "be verb"), C("a developer")], form: "positive", bn: "আমি একজন ডেভেলপার।" },
      { blocks: [S("They"), H("are", "am / is / are", "be verb"), C("happy")], form: "positive", bn: "তারা খুশি।" },
    ],
    table: [
      ["I", "am"],
      ["He · She · It · Mitu", "is"],
      ["We · You · They", "are"],
    ],
    tableNote: { bn: "অতীতে am আর is হয় was, are হয় were।", en: "In the past, am and is become was, and are becomes were." },
  },
  {
    emoji: "writing-hand",
    title: { bn: "He, She, It হলে ক্রিয়ায় s", en: "He, she, it: add s to the verb" },
    text: { bn: "রোজকার কাজের কথায় কর্তা he, she, it বা একজনের নাম হলে ক্রিয়ার শেষে s বা es বসে।", en: "For everyday actions, add s or es to the verb after he, she, it or one person's name." },
    examples: [
      { blocks: [S("Mitu"), V("writes", "Verb + s"), O("code")], form: "positive", bn: "মিতু কোড লেখে।" },
      { blocks: [S("They"), V("write"), O("code")], form: "positive", bn: "তারা কোড লেখে।" },
      { blocks: [S("My father"), V("watches", "Verb + es"), O("the news")], form: "positive", bn: "আমার বাবা খবর দেখেন।" },
    ],
  },
  {
    emoji: "cross-mark",
    title: { bn: "না বলতে: সাহায্যকারী ক্রিয়ার পরে not", en: "To say no: not after the helper" },
    text: { bn: "am, is, are, have, has, will বা can-এর পরে not বসাও। এদের কোনোটা না থাকলে আগে do, does বা did আনো, তারপর not।", en: "Put not after am, is, are, have, has, will or can. If there is none, bring in do, does or did, then not." },
    rule: [S(), H(), NOT, V()],
    examples: [
      { blocks: [S("Mitu"), H("is"), NOT, C("tired")], form: "positive", bn: "মিতু ক্লান্ত নয়।" },
      { blocks: [S("Mitu"), H("does"), NOT, V("write"), O("tests")], form: "positive", bn: "মিতু টেস্ট লেখে না।" },
    ],
  },
  {
    emoji: "thinking-face",
    title: { bn: "প্রশ্ন করতে: সাহায্যকারী ক্রিয়া আগে", en: "To ask: the helper goes first" },
    text: { bn: "সাহায্যকারী ক্রিয়াকে কর্তার আগে নিয়ে এসো। কী, কোথায়, কখন জানতে চাইলে তারও আগে প্রশ্নশব্দ বসাও।", en: "Move the helper before the subject. To ask what, where or when, put the question word before it." },
    rule: [WH(), H(), S(), V()],
    examples: [
      { blocks: [H("Is"), S("Mitu"), C("tired")], form: "question", bn: "মিতু কি ক্লান্ত?" },
      { blocks: [WH("Where"), H("does"), S("Mitu"), V("work")], form: "question", bn: "মিতু কোথায় কাজ করে?" },
    ],
    table: [
      ["What", "কী"],
      ["Where", "কোথায়"],
      ["When", "কখন"],
      ["Why", "কেন"],
      ["Who", "কে"],
      ["How", "কীভাবে"],
    ],
  },
];

/** The last step: three sentences to build, one rule each from the steps before. */
export const STRUCTURE_PRACTICE: { blocks: Block[]; form: SentenceForm; bn: string }[] = [
  { blocks: [S("Mitu"), V("drinks", "Verb + s"), O("tea"), TIME("every morning")], form: "positive", bn: "মিতু প্রতিদিন সকালে চা খায়।" },
  { blocks: [S("Mitu"), H("is", "am / is / are", "be verb"), NOT, C("tired")], form: "negative", bn: "মিতু ক্লান্ত নয়।" },
  { blocks: [WH("Where"), H("does"), S("Mitu"), V("work")], form: "question", bn: "মিতু কোথায় কাজ করে?" },
];
