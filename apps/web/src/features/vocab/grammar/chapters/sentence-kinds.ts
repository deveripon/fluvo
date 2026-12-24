/*
 * What and why: the Kinds of sentences chapter (বাক্যের প্রকারভেদ) as Mitu's birthday, where
 * she and her friends use all five kinds (Ripon, 3 Dec 2026).
 */

import { C, H, KEY, NOT, O, PLACE, S, V, WH, X } from "./blocks";
import type { Chapter } from "./types";

const BE = (w: string) => H(w, "am / is / are", "be verb");
const kindWhy = (bn: string, en: string) => ({ bn, en });

export const sentenceKinds: Chapter = {
  id: "sentence-kinds",
  emoji: "megaphone",
  look: "bg-coral-soft text-coral-ink",
  title: { bn: "বাক্যের প্রকারভেদ", en: "Kinds of sentences" },
  sub: { bn: "বর্ণনা, প্রশ্ন, আদেশ, ইচ্ছা, বিস্ময়", en: "Telling, asking, ordering, wishing, exclaiming" },
  story: { bn: "আজ মিতুর জন্মদিন। সারাদিনে সে আর তার বন্ধুরা পাঁচ রকম বাক্য বলে।", en: "It is Mitu's birthday. Through the day, she and her friends use all five kinds of sentence." },
  steps: [
    {
      emoji: "memo",
      scene: { en: "Today is Mitu's birthday. She does not like loud music.", bn: "আজ মিতুর জন্মদিন। সে জোরে গান পছন্দ করে না।" },
      title: { bn: "Assertive: বর্ণনামূলক বাক্য", en: "Assertive: telling" },
      trick: { bn: "শুধু কিছু বলে দিচ্ছে, হ্যাঁ বা না, আর শেষে দাঁড়ি (.)।", en: "It just tells something, yes or no, and ends with a full stop." },
      text: { bn: "যে বাক্যে কোনো কিছু বর্ণনা করা হয়, তা Assertive। হ্যাঁ-বাচক (Affirmative) বা না-বাচক (Negative) দুই রকমই হয়। শেষে দাঁড়ি (.) বসে।", en: "A sentence that states something is assertive. It can be affirmative or negative, and ends with a full stop." },
      rule: [S(), V(), O()],
      examples: [
        { blocks: [S("Today"), BE("is"), C("Mitu's birthday")], form: "positive", bn: "আজ মিতুর জন্মদিন।" },
        { blocks: [S("She"), H("does"), NOT, V("like"), O("loud music")], form: "positive", bn: "সে জোরে গান পছন্দ করে না।" },
      ],
    },
    {
      emoji: "face-with-monocle",
      scene: { en: "\"Are you coming to the party? When is the cake ready?\"", bn: "\"তুমি কি পার্টিতে আসছ? কেক কখন তৈরি হবে?\"" },
      title: { bn: "Interrogative: প্রশ্নবোধক বাক্য", en: "Interrogative: asking" },
      trick: { bn: "উত্তর চাইছে? শুরুতে helper বা Wh-শব্দ, শেষে ?।", en: "Wants an answer? A helper or wh-word at the start and a question mark at the end." },
      text: { bn: "যে বাক্যে প্রশ্ন করা হয়। সাহায্যকারী ক্রিয়া বা Wh-শব্দ দিয়ে শুরু, শেষে প্রশ্নবোধক চিহ্ন (?)।", en: "A sentence that asks. It starts with a helper verb or a wh-word and ends with a question mark." },
      rule: [H(), S(), V()],
      examples: [
        { blocks: [BE("Are"), S("you"), V("coming", "V1 + ing", "ক্রিয়া + ing"), PLACE("to the party")], form: "question", bn: "তুমি কি পার্টিতে আসছ?" },
        { blocks: [WH("When"), BE("is"), S("the cake"), C("ready")], form: "question", bn: "কেক কখন তৈরি হবে?" },
      ],
    },
    {
      emoji: "megaphone",
      scene: { en: "\"Please bring the cake. Don't be late. Let's dance!\"", bn: "\"দয়া করে কেকটা নিয়ে এসো। দেরি কোরো না। চলো নাচি!\"" },
      title: { bn: "Imperative: আদেশ, অনুরোধ, উপদেশ", en: "Imperative: telling someone to do something" },
      trick: { bn: "verb দিয়েই শুরু, কর্তা লুকানো (তুমি): Sit down. Please help me.", en: "It starts with the verb; the subject (you) is hidden: Sit down. Please help me." },
      text: { bn: "যে বাক্যে আদেশ, অনুরোধ বা উপদেশ দেওয়া হয়। Subject (You) উহ্য থাকে, বাক্য শুরু হয় Verb দিয়ে। অনুরোধে Please, নিষেধে Don't, প্রস্তাবে Let's।", en: "A sentence that orders, asks or advises. The subject (you) is left out and it starts with the verb. Please for requests, Don't for no, Let's for suggestions." },
      rule: [X("", "(Please / Don't)", "অনুরোধ বা নিষেধ"), V("", "V1", "মূল রূপ"), O()],
      examples: [
        { blocks: [X("Please"), V("bring", "V1", "মূল রূপ"), O("the cake")], form: "positive", bn: "দয়া করে কেকটা নিয়ে এসো।" },
        { blocks: [KEY("Don't", "Don't", "নিষেধ"), V("be", "V1", "মূল রূপ"), C("late")], form: "positive", bn: "দেরি কোরো না।" },
        { blocks: [KEY("Let's", "Let's", "চলো আমরা"), V("dance!", "V1", "মূল রূপ")], form: "none", bn: "চলো নাচি!" },
      ],
    },
    {
      emoji: "glowing-star",
      scene: { en: "Her mother says, \"May you live long, Mitu!\"", bn: "মা বলেন, \"মিতু, তুমি দীর্ঘজীবী হও!\"" },
      title: { bn: "Optative: ইচ্ছা বা প্রার্থনা", en: "Optative: wishing" },
      trick: { bn: "শুভকামনা বা দোয়া: May দিয়ে শুরু, বা Long live…!", en: "Good wishes or prayers: it starts with May, or Long live…!" },
      text: { bn: "যে বাক্যে শুভকামনা, ইচ্ছা বা প্রার্থনা প্রকাশ পায়। গঠন: May + Subject + V1। শেষে বিস্ময়চিহ্ন (!)।", en: "A sentence that wishes or prays for something. Pattern: May + subject + base verb, ending with an exclamation mark." },
      rule: [KEY("", "May", "প্রার্থনা"), S(), V("", "V1", "মূল রূপ")],
      examples: [
        { blocks: [KEY("May", "May", "প্রার্থনা"), S("you"), V("live", "V1", "মূল রূপ"), X("long!")], form: "none", bn: "তুমি দীর্ঘজীবী হও!" },
        { blocks: [KEY("May", "May", "প্রার্থনা"), S("all your dreams"), V("come", "V1", "মূল রূপ"), X("true!")], form: "none", bn: "তোমার সব স্বপ্ন সত্যি হোক!" },
      ],
    },
    {
      emoji: "party-popper",
      scene: { en: "\"What a beautiful cake! How happy Mitu is!\"", bn: "\"কী সুন্দর কেক! মিতু কত খুশি!\"" },
      title: { bn: "Exclamatory: বিস্ময় বা আবেগ", en: "Exclamatory: strong feeling" },
      trick: { bn: "What a…! বা How…! দিয়ে শুরু আর শেষে !। মুখে বিস্ময়ের হাসি।", en: "It starts with What a…! or How…! and ends with !, said with a surprised smile." },
      text: { bn: "যে বাক্যে আনন্দ, দুঃখ বা বিস্ময়ের মতো আবেগ প্রকাশ পায়। What a + Noun, বা How + Adjective দিয়ে শুরু, শেষে বিস্ময়চিহ্ন (!)।", en: "A sentence of strong feeling: joy, sadness or surprise. It starts with What a + noun or How + adjective and ends with an exclamation mark." },
      rule: [KEY("", "What a / How", "কী, কত"), X("", "Adjective", "বিশেষণ"), O("", "Noun", "বিশেষ্য")],
      examples: [
        { blocks: [KEY("What a", "What a", "কী"), X("beautiful", "Adjective", "বিশেষণ"), O("cake!", "Noun", "বিশেষ্য")], form: "none", bn: "কী সুন্দর কেক!" },
        { blocks: [KEY("How", "How", "কত"), X("happy", "Adjective", "বিশেষণ"), S("Mitu"), BE("is!")], form: "none", bn: "মিতু কত খুশি!" },
      ],
    },
    {
      emoji: "clipboard",
      title: { bn: "এক নজরে পাঁচ রকম বাক্য", en: "All five at a glance" },
      trick: { bn: "শেষ চিহ্ন দেখো: . কিছু বলছে, ? কিছু জানতে চাইছে, ! আবেগ বা দোয়া। আর verb দিয়ে শুরু মানে আদেশ।", en: "Look at the ending: a full stop tells, a question mark asks, an exclamation mark feels or wishes. A sentence that starts with a verb is a command." },
      game: {
        title: { bn: "কোন রকম বাক্য?", en: "Which kind of sentence?" },
        buckets: [{ bn: "Assertive · বর্ণনা", en: "Assertive" }, { bn: "Interrogative · প্রশ্ন", en: "Interrogative" }, { bn: "Imperative · আদেশ", en: "Imperative" }, { bn: "Optative · ইচ্ছা", en: "Optative" }, { bn: "Exclamatory · বিস্ময়", en: "Exclamatory" }],
        items: [
          { w: "Mitu drinks tea every morning.", a: 0, why: { bn: "শুধু একটা কথা বলছে, শেষে দাঁড়ি।", en: "It just tells us something and ends with a full stop." } },
          { w: "Do you like coffee?", a: 1, why: { bn: "Do দিয়ে শুরু, শেষে ?, উত্তর চাইছে।", en: "It starts with Do, ends with a question mark and wants an answer." } },
          { w: "Please close the door.", a: 2, why: { bn: "verb (close) দিয়ে অনুরোধ, কর্তা লুকানো।", en: "A request built on the verb close, with the subject hidden." } },
          { w: "May you be happy!", a: 3, why: { bn: "May দিয়ে শুভকামনা।", en: "A good wish starting with May." } },
          { w: "What a beautiful day!", a: 4, why: { bn: "What a… দিয়ে বিস্ময়।", en: "Surprise, starting with What a." } },
          { w: "She doesn't eat meat.", a: 0, why: { bn: "না-বাচক হলেও শুধু বর্ণনা, তাই Assertive।", en: "It says no, but it still just tells, so assertive." } },
          { w: "Where do you live?", a: 1, why: { bn: "Wh-শব্দ দিয়ে প্রশ্ন।", en: "A question with a wh-word." } },
          { w: "Don't be late.", a: 2, why: { bn: "Don't দিয়ে আদেশ বা নিষেধ।", en: "A command with Don't." } },
          { w: "How lovely the garden is!", a: 4, why: { bn: "How… দিয়ে বিস্ময়।", en: "Surprise, starting with How." } },
          { w: "Long live Bangladesh!", a: 3, why: { bn: "Long live: দোয়া বা কামনা।", en: "Long live is a wish." } },
        ],
      },
      text: { bn: "বাক্যের কাজ আর শেষের চিহ্ন দেখেই চেনা যায় কোনটা কোন বাক্য।", en: "What a sentence does, and how it ends, tells you its kind." },
      table: [
        ["Assertive", "বর্ণনা · শেষে ( . )"],
        ["Interrogative", "প্রশ্ন · শেষে ( ? )"],
        ["Imperative", "আদেশ, অনুরোধ · শেষে ( . )"],
        ["Optative", "ইচ্ছা, প্রার্থনা · শেষে ( ! )"],
        ["Exclamatory", "আবেগ, বিস্ময় · শেষে ( ! )"],
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "\"Please sit down.\" is", after: ".", options: ["Assertive", "Imperative", "Optative"], answer: "Imperative", bn: "\"দয়া করে বসো।\" কোন ধরনের বাক্য?", why: kindWhy("অনুরোধ, আর বাক্য শুরু Verb দিয়ে, তাই Imperative।", "A request that starts with the verb is imperative.") },
    { kind: "choose", before: "\"Where do you live?\" is", after: ".", options: ["Interrogative", "Exclamatory", "Assertive"], answer: "Interrogative", bn: "\"তুমি কোথায় থাকো?\" কোন ধরনের বাক্য?", why: kindWhy("প্রশ্ন করা হচ্ছে, শেষে (?), তাই Interrogative।", "It asks, and ends with a question mark: interrogative.") },
    { kind: "choose", before: "\"May you be happy!\" is", after: ".", options: ["Optative", "Imperative", "Interrogative"], answer: "Optative", bn: "\"তুমি সুখী হও!\" কোন ধরনের বাক্য?", why: kindWhy("শুভকামনা, May দিয়ে শুরু, তাই Optative।", "A wish starting with May is optative.") },
    { kind: "choose", before: "\"Mitu works in Dhaka.\" is", after: ".", options: ["Assertive", "Optative", "Exclamatory"], answer: "Assertive", bn: "\"মিতু ঢাকায় কাজ করে।\" কোন ধরনের বাক্য?", why: kindWhy("শুধু একটা তথ্য বলা হচ্ছে, তাই Assertive।", "It simply states a fact: assertive.") },
    { kind: "choose", before: "", after: "a beautiful dress!", options: ["What", "How", "Which"], answer: "What", bn: "কী সুন্দর জামা!", why: kindWhy("Noun-এর আগে What a: What a beautiful dress!", "Before a noun it is What a: What a beautiful dress!") },
    { kind: "choose", before: "", after: "be late for the party.", options: ["Don't", "Not", "No"], answer: "Don't", bn: "পার্টিতে দেরি কোরো না।", why: kindWhy("নিষেধের Imperative শুরু হয় Don't দিয়ে।", "A negative imperative starts with Don't.") },
  ],
  done: { bn: "দারুণ! পাঁচ রকম বাক্যই তুমি চেনো।", en: "Well done! You know all five kinds of sentence." },
};
