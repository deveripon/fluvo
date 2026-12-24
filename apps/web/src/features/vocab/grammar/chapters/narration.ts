/*
 * What and why: the Narration chapter (Direct and Indirect speech) as Mitu passing on what her
 * boss said in a meeting (Ripon, 3 Dec 2026).
 */

import { C, H, KEY, O, S, TIME, V, X } from "./blocks";
import type { Chapter } from "./types";

const SAID = (w: string) => V(w, "Reporting verb", "বলল");
const QUOTE = (w: string) => X(w, "Exact words", "হুবহু কথা");
const THAT = KEY("that", "that", "যে");
const BE = (w: string) => H(w, "be verb", "এক ধাপ পেছনে");

export const narration: Chapter = {
  id: "narration",
  emoji: "thought-balloon",
  look: "bg-rose-soft text-rose-ink",
  title: { bn: "Narration: Direct ও Indirect", en: "Narration: direct and indirect speech" },
  sub: { bn: "কারো কথা হুবহু, নাকি নিজের ভাষায়", en: "Someone's exact words, or in your own words" },
  story: { bn: "মিটিংয়ে মিতুর বস কিছু কথা বললেন। সন্ধ্যায় মিতু সেই কথাগুলো তার বন্ধু রিনাকে জানায়।", en: "Mitu's boss says a few things in a meeting. In the evening Mitu tells her friend Rina what he said." },
  steps: [
    {
      emoji: "thought-balloon",
      scene: { en: "The boss said, \"I am happy.\" Later Mitu tells Rina: \"The boss said that he was happy.\"", bn: "বস বললেন, \"আমি খুশি।\" পরে মিতু রিনাকে বলে: \"বস বললেন যে তিনি খুশি।\"" },
      title: { bn: "Direct আর Indirect কী?", en: "What are direct and indirect speech?" },
      trick: { bn: "Direct = হুবহু কথা, উদ্ধৃতি চিহ্নসহ। Indirect = নিজের ভাষায় খবর দেওয়া, চিহ্ন ছাড়া।", en: "Direct is the exact words in quotation marks; indirect is passing the news on in your own words." },
      text: { bn: "Direct speech-এ কারো কথা হুবহু উদ্ধৃতিচিহ্নের (\"…\") মধ্যে থাকে। Indirect speech-এ আমরা সেই কথা নিজের ভাষায় বলি, উদ্ধৃতিচিহ্ন ছাড়া, সাধারণত that দিয়ে।", en: "Direct speech gives someone's exact words inside quotation marks. Indirect speech reports them in your own words, without quotation marks, usually with that." },
      examples: [
        { label: { bn: "Direct: হুবহু কথা", en: "Direct: the exact words" }, blocks: [S("The boss"), SAID("said,"), QUOTE("\"I am happy.\"")], form: "none", bn: "বস বললেন, \"আমি খুশি।\"" },
        { label: { bn: "Indirect: নিজের ভাষায়", en: "Indirect: in your own words" }, blocks: [S("The boss"), SAID("said"), THAT, S("he"), BE("was"), C("happy")], form: "positive", bn: "বস বললেন যে তিনি খুশি।" },
      ],
    },
    {
      emoji: "hourglass-done",
      scene: { en: "The boss said, \"We will launch on Monday.\" → He said that they would launch on Monday.", bn: "বস বললেন, \"আমরা সোমবার লঞ্চ করব।\" → তিনি বললেন যে তারা সোমবার লঞ্চ করবে।" },
      title: { bn: "নিয়ম ১: tense এক ধাপ পেছায়", en: "Rule 1: the tense steps back" },
      trick: { bn: "সিঁড়ি দিয়ে এক ধাপ নিচে নামো: is → was, do → did, will → would, can → could।", en: "Step one stair down: is to was, do to did, will to would, can to could." },
      text: { bn: "Reporting verb (said) অতীতে থাকলে উদ্ধৃতির ভেতরের tense এক ধাপ পেছনে যায়।", en: "When the reporting verb (said) is in the past, the tense inside the quote steps one back." },
      table: [
        ["am / is", "was"],
        ["are", "were"],
        ["do / does + V1", "V2 (did)"],
        ["V2 (did)", "had + V3"],
        ["have / has", "had"],
        ["will", "would"],
        ["can", "could"],
        ["may", "might"],
      ],
      tableNote: { bn: "চিরসত্য কথা হলে tense বদলায় না: He said that the sun rises in the east।", en: "Universal truths keep their tense: He said that the sun rises in the east." },
    },
    {
      emoji: "busts-in-silhouette",
      scene: { en: "Mitu said, \"I love my job.\" → Mitu said that she loved her job.", bn: "মিতু বলল, \"আমি আমার কাজ ভালোবাসি।\" → মিতু বলল যে সে তার কাজ ভালোবাসে।" },
      title: { bn: "নিয়ম ২: Pronoun বদলায়", en: "Rule 2: pronouns change" },
      trick: { bn: "কে বলছে আর কাকে বলছে, সেই অনুযায়ী I বদলে he বা she হয়।", en: "I changes to he or she to match who said it and who is telling it now." },
      text: { bn: "কে বলছে আর কার কথা বলছে, সেই অনুযায়ী I, my, you বদলে she, her, he হয়।", en: "I, my and you change to she, her, he and so on, to fit who is speaking and who is meant." },
      examples: [
        { label: { bn: "Direct", en: "Direct" }, blocks: [S("Mitu"), SAID("said,"), QUOTE("\"I love my job.\"")], form: "none", bn: "মিতু বলল, \"আমি আমার কাজ ভালোবাসি।\"" },
        { label: { bn: "Indirect", en: "Indirect" }, blocks: [S("Mitu"), SAID("said"), THAT, S("she", "I → she", "বদলাল"), V("loved", "V2", "এক ধাপ পেছনে"), O("her job", "my → her", "বদলাল")], form: "positive", bn: "মিতু বলল যে সে তার কাজ ভালোবাসে।" },
      ],
    },
    {
      emoji: "tear-off-calendar",
      scene: { en: "He said, \"I will call you tomorrow.\" → He said that he would call her the next day.", bn: "সে বলল, \"আমি তোমাকে কাল ফোন করব।\" → সে বলল যে সে পরদিন তাকে ফোন করবে।" },
      title: { bn: "নিয়ম ৩: সময় আর জায়গার শব্দ বদলায়", en: "Rule 3: time and place words change" },
      trick: { bn: "কাছের শব্দ দূরে যায়: now → then, today → that day, here → there, tomorrow → the next day।", en: "Near words move far: now to then, today to that day, here to there, tomorrow to the next day." },
      text: { bn: "কথাটা আগে বলা হয়েছিল, তাই now, today, here-এর মতো শব্দও বদলে যায়।", en: "The words were said earlier, so now, today, here and similar words change too." },
      table: [
        ["now", "then"],
        ["today", "that day"],
        ["tomorrow", "the next day"],
        ["yesterday", "the day before"],
        ["here", "there"],
        ["this", "that"],
        ["ago", "before"],
      ],
      examples: [{ blocks: [S("He"), SAID("said"), THAT, S("he"), H("would", "will → would", "এক ধাপ পেছনে"), V("call", "V1", "মূল রূপ"), O("her"), TIME("the next day")], form: "positive", bn: "সে বলল যে সে পরদিন তাকে ফোন করবে।" }],
    },
    {
      emoji: "face-with-monocle",
      scene: { en: "The boss asked, \"Are you ready?\" → The boss asked if I was ready.", bn: "বস জিজ্ঞেস করলেন, \"তুমি কি প্রস্তুত?\" → বস জিজ্ঞেস করলেন আমি প্রস্তুত কি না।" },
      title: { bn: "প্রশ্ন হলে: asked + if বা Wh-শব্দ", en: "Questions: asked, then if or the wh-word" },
      trick: { bn: "হ্যাঁ-না প্রশ্নে if, Wh প্রশ্নে সেই Wh-শব্দ। আর প্রশ্নবোধক চিহ্ন চলে যায়।", en: "Yes or no question: if. A wh-question keeps its wh-word. The question mark goes away." },
      text: { bn: "said বদলে asked হয়। হ্যাঁ/না প্রশ্নে if বা whether বসে, Wh-প্রশ্নে Wh-শব্দটাই থাকে। প্রশ্নবোধক চিহ্ন থাকে না, আর Subject বসে Verb-এর আগে।", en: "Said becomes asked. Yes/no questions take if or whether; wh-questions keep the wh-word. No question mark, and the subject comes before the verb." },
      examples: [
        { blocks: [S("The boss"), SAID("asked"), KEY("if", "if / whether", "কি না"), S("I"), BE("was"), C("ready")], form: "positive", bn: "বস জিজ্ঞেস করলেন আমি প্রস্তুত কি না।" },
        { blocks: [S("Rina"), SAID("asked"), KEY("where", "Wh-word", "প্রশ্নশব্দ"), S("I"), V("worked", "V2", "এক ধাপ পেছনে")], form: "positive", bn: "রিনা জিজ্ঞেস করল আমি কোথায় কাজ করি।" },
      ],
    },
    {
      emoji: "raising-hands",
      scene: { en: "The boss said, \"Sit down. Don't be late.\" → He told us to sit down and not to be late.", bn: "বস বললেন, \"বসো। দেরি কোরো না।\" → তিনি আমাদের বসতে আর দেরি না করতে বললেন।" },
      title: { bn: "আদেশ-অনুরোধ হলে: told / asked + to", en: "Commands and requests: told or asked + to" },
      trick: { bn: "আদেশে told + to, অনুরোধে asked + to, নিষেধে not to: He told me not to go।", en: "Orders: told + to. Requests: asked + to. Don't: not to. He told me not to go." },
      text: { bn: "আদেশে told, অনুরোধে asked বা requested। তারপর to + V1। নিষেধে not to + V1।", en: "Commands take told; requests take asked or requested. Then to + base verb. For don't: not to + base verb." },
      examples: [
        { blocks: [S("He"), SAID("told"), O("us"), KEY("to", "to", ""), V("sit down", "V1", "মূল রূপ")], form: "positive", bn: "তিনি আমাদের বসতে বললেন।" },
        { blocks: [S("He"), SAID("told"), O("us"), KEY("not to", "not to", "না করতে"), V("be", "V1", "মূল রূপ"), C("late")], form: "positive", bn: "তিনি আমাদের দেরি না করতে বললেন।" },
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "He said, \"I am tired.\" → He said that he", after: "tired.", options: ["was", "is", "were"], answer: "was", bn: "সে বলল যে সে ক্লান্ত।", why: { bn: "am এক ধাপ পেছালে was।", en: "Am steps back to was." } },
    { kind: "choose", before: "She said, \"I will come.\" → She said that she", after: "come.", options: ["would", "will", "can"], answer: "would", bn: "সে বলল যে সে আসবে।", why: { bn: "will এক ধাপ পেছালে would।", en: "Will steps back to would." } },
    { kind: "choose", before: "He asked, \"Are you busy?\" → He asked", after: "I was busy.", options: ["if", "that", "what"], answer: "if", bn: "সে জিজ্ঞেস করল আমি ব্যস্ত কি না।", why: { bn: "হ্যাঁ/না প্রশ্নে if।", en: "A yes/no question takes if." } },
    { kind: "choose", before: "Mitu said, \"I love my job.\" → Mitu said that she loved", after: "job.", options: ["her", "my", "his"], answer: "her", bn: "মিতু বলল যে সে তার কাজ ভালোবাসে।", why: { bn: "মিতুর কথা, তাই my → her।", en: "It is Mitu's job, so my becomes her." } },
    { kind: "choose", before: "He said, \"I'll call you tomorrow.\" → He said he would call her the", after: "day.", options: ["next", "last", "same"], answer: "next", bn: "সে বলল যে সে পরদিন তাকে ফোন করবে।", why: { bn: "tomorrow বদলে the next day।", en: "Tomorrow becomes the next day." } },
    { kind: "choose", before: "The boss told us", after: "late.", options: ["not to be", "don't be", "to not"], answer: "not to be", bn: "বস আমাদের দেরি না করতে বললেন।", why: { bn: "নিষেধ: not to + V1।", en: "A don't becomes not to + base verb." } },
  ],
  done: { bn: "দারুণ! এখন তুমি অন্যের কথা নিজের ভাষায় বলতে পারো।", en: "Well done! You can now report what others said." },
};
