/*
 * What and why: chapter 1, how an English sentence is built, in seven rules with Mitu, then three
 * sentences to build (Ripon, 3 Dec 2026: grammar-book rules in Bangla, told as a story).
 */

import { C, H, NOT, O, PLACE, S, TIME, V, WH } from "./blocks";
import type { Chapter, ChapterStep, PracticeItem } from "./types";

const steps: ChapterStep[] = [
  {
    emoji: "puzzle-piece",
    title: { bn: "প্রতিটি বাক্যে দুটি জিনিস লাগবেই", en: "Every sentence needs two things" },
    trick: { bn: "কে + কী করে। এই দুটো ছাড়া বাক্য হয় না: Mitu + works।", en: "Who + does what. No sentence without both: Mitu + works." },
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
    trick: { bn: "বাংলায় ক্রিয়া শেষে (মিতু চা খায়), ইংরেজিতে কর্তার ঠিক পরে (Mitu drinks tea)। মনে রাখো তিন অক্ষর: S V O।", en: "Bangla puts the verb last; English puts it right after the subject. Remember S V O: subject, verb, object." },
    text: { bn: "বাংলায় ক্রিয়া বসে একদম শেষে। ইংরেজিতে ক্রিয়া বসে কর্তার ঠিক পরে, তারপর কর্ম।", en: "In Bangla the verb comes last. In English it comes right after the subject, then the object." },
    rule: [S(), V(), O()],
    examples: [
      { label: { bn: "বাংলায়", en: "In Bangla" }, lang: "bn", form: "positive", blocks: [["subject", "কর্তা", "", "মিতু"], ["object", "কর্ম", "", "কোড"], ["verb", "ক্রিয়া", "", "লেখে"]] },
      { label: { bn: "ইংরেজিতে", en: "In English" }, form: "positive", blocks: [S("Mitu"), V("writes"), O("code")] },
    ],
  },
  {
    emoji: "round-pushpin",
    title: { bn: "কোথায়, তারপর কখন: একদম শেষে", en: "Where, then when: at the end" },
    trick: { bn: "শেষে আগে জায়গা, পরে সময়: আগে কোথায়, তারপর কখন। at the office every day।", en: "At the end, place first, then time: P before T. At the office every day." },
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
    trick: { bn: "I-এর সাথে am, he/she/it আর একজনের সাথে is, we/you/they আর অনেকের সাথে are।", en: "I goes with am; he, she, it and one person with is; we, you, they and many with are." },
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
    trick: { bn: "He, She, It: ক্রিয়ার গায়ে s বসাও, যেন সে একা বলে একটা সঙ্গী পায়: she works, he goes।", en: "He, she, it: the verb gets an s, a little friend because they are alone: she works, he goes." },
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
    trick: { bn: "not সবসময় helper-এর ঠিক পরে: is not, do not, does not। does এলে verb থেকে s চলে যায়।", en: "Not always sits right after the helper: is not, do not, does not. With does, the verb loses its s." },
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
    trick: { bn: "প্রশ্নে helper লাফ দিয়ে সামনে আসে: She is happy → Is she happy?", en: "In a question the helper jumps to the front: She is happy, then Is she happy?" },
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

const practice: PracticeItem[] = [
  { kind: "build", blocks: [S("Mitu"), V("drinks", "Verb + s"), O("tea"), TIME("every morning")], form: "positive", bn: "মিতু প্রতিদিন সকালে চা খায়।" },
  { kind: "build", blocks: [S("Mitu"), H("is", "am / is / are", "be verb"), NOT, C("tired")], form: "negative", bn: "মিতু ক্লান্ত নয়।" },
  { kind: "build", blocks: [WH("Where"), H("does"), S("Mitu"), V("work")], form: "question", bn: "মিতু কোথায় কাজ করে?" },
];

export const structure: Chapter = {
  id: "structure",
  emoji: "blue-book",
  look: "bg-lagoon-soft text-lagoon-ink",
  title: { bn: "বাক্যের গঠন", en: "Sentence structure" },
  sub: { bn: "৭টি সহজ নিয়মে Subject + Verb + Object", en: "Subject + Verb + Object in 7 easy rules" },
  story: { bn: "মিতু ঢাকার একজন ডেভেলপার। তার সাথে ৭টি নিয়মে দেখো ইংরেজি বাক্য কীভাবে বানায়।", en: "Mitu is a developer in Dhaka. Follow her through seven rules of how an English sentence is built." },
  steps,
  practice,
  done: { bn: "দারুণ! ইংরেজি বাক্যের গঠন তুমি জেনে গেছ।", en: "Well done! You know how an English sentence is built." },
};
