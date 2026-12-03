/*
 * What and why: the Articles chapter (a, an, the) as Mitu's rainy-day shopping trip, one Bangla
 * rule per step, then six blanks to fill with a reason for each (Ripon, 3 Dec 2026).
 */

import { C, H, KEY, O, PLACE, S, TIME, V, X } from "./blocks";
import type { Chapter } from "./types";

const ART = (w: string) => KEY(w, "Article", "");

export const articles: Chapter = {
  id: "articles",
  emoji: "label",
  look: "bg-rose-soft text-rose-ink",
  title: { bn: "Article: a, an, the", en: "Articles: a, an, the" },
  sub: { bn: "কখন a, কখন an, কখন the", en: "When to use a, an and the" },
  story: { bn: "বৃষ্টির দিনে মিতু বাজারে যায়। তার কেনাকাটার গল্পে শেখো a, an আর the।", en: "On a rainy day Mitu goes shopping. Her trip teaches a, an and the." },
  steps: [
    {
      emoji: "label",
      scene: { en: "It is raining. Mitu needs an umbrella.", bn: "বৃষ্টি হচ্ছে। মিতুর একটা ছাতা দরকার।" },
      title: { bn: "Article কী?", en: "What is an article?" },
      text: { bn: "a, an আর the: এই তিনটি ছোট শব্দকে Article বলে। এরা Noun (নাম)-এর আগে বসে বলে দেয়: যেকোনো একটা, নাকি নির্দিষ্ট ঐটা।", en: "A, an and the are articles. They sit before a noun and say: any one, or that particular one." },
      rule: [KEY("", "a / an / the", "Article"), O("", "Noun", "নাম")],
      examples: [
        { blocks: [ART("an"), O("umbrella", "Noun", "নাম")], form: "none", bn: "একটা ছাতা (যেকোনো একটা)" },
        { blocks: [ART("the"), O("umbrella", "Noun", "নাম")], form: "none", bn: "ছাতাটা (ঐ নির্দিষ্টটা)" },
      ],
    },
    {
      emoji: "shopping-bags",
      scene: { en: "Mitu buys a raincoat and an umbrella.", bn: "মিতু একটা রেইনকোট আর একটা ছাতা কেনে।" },
      title: { bn: "a / an মানে \"একটি\", যেকোনো একটি", en: "A or an means \"one\", any one" },
      text: { bn: "প্রথমবার কোনো একটা জিনিসের কথা বললে, যেটা গোনা যায়, তার আগে a বা an বসে। বাংলায় আমরা বলি \"একটা\" বা \"একটি\"।", en: "When you first mention one thing you can count, put a or an before it. In Bangla we say একটা or একটি." },
      examples: [
        { blocks: [S("Mitu"), V("buys"), ART("a"), O("raincoat")], form: "positive", bn: "মিতু একটা রেইনকোট কেনে।" },
        { blocks: [S("She"), V("needs"), ART("an"), O("umbrella")], form: "positive", bn: "তার একটা ছাতা দরকার।" },
        { blocks: [S("I"), V("have"), ART("a"), O("laptop")], form: "positive", bn: "আমার একটা ল্যাপটপ আছে।" },
      ],
    },
    {
      emoji: "speaking-head",
      scene: { en: "The shopkeeper gives her an orange and a banana.", bn: "দোকানদার তাকে একটা কমলা আর একটা কলা দেয়।" },
      title: { bn: "a নাকি an? উচ্চারণ শোনো", en: "A or an? Listen to the sound" },
      text: { bn: "বানান নয়, শব্দের প্রথম উচ্চারণ দেখো। অ, আ, এ, ই, ও-এর মতো স্বরধ্বনিতে শুরু হলে an, অন্য সবখানে a।", en: "Look at the first sound, not the spelling. A vowel sound takes an; every other sound takes a." },
      table: [
        ["an orange", "অরেঞ্জ: স্বরধ্বনি"],
        ["an egg", "এগ: স্বরধ্বনি"],
        ["an hour", "আওয়ার: h উচ্চারণ হয় না"],
        ["an honest man", "অনেস্ট: h নীরব"],
        ["a banana", "ব: ব্যঞ্জনধ্বনি"],
        ["a university", "ইউ: y-এর মতো"],
        ["a one-taka coin", "ওয়ান: w-এর মতো"],
      ],
      tableNote: { bn: "hour আর honest-এ h নীরব, তাই an। university আর one শুরু হয় ইউ, ওয়া শব্দে, তাই a।", en: "Hour and honest start with a silent h, so an. University and one start with a y or w sound, so a." },
    },
    {
      emoji: "round-pushpin",
      scene: { en: "Mitu bought an umbrella. The umbrella is blue.", bn: "মিতু একটা ছাতা কিনল। ছাতাটা নীল।" },
      title: { bn: "the মানে \"ঐটা\", নির্দিষ্ট একটি", en: "The means \"that one\"" },
      text: { bn: "যেটার কথা আগে বলা হয়েছে, বা দুজনেই জানি কোনটা, তার আগে the। বাংলায় শব্দের শেষে \"-টা, -টি\" বললে ইংরেজিতে প্রায়ই the বসে।", en: "Use the when it was mentioned before, or both of you know which one. When Bangla adds -টা or -টি, English usually uses the." },
      examples: [
        { blocks: [ART("The"), S("umbrella"), H("is", "am / is / are", "be verb"), C("blue")], form: "positive", bn: "ছাতাটা নীল।" },
        { blocks: [X("Please"), V("close"), ART("the"), O("door")], form: "positive", bn: "দয়া করে দরজাটা বন্ধ করো।" },
        { blocks: [S("Mitu"), V("charges"), ART("the"), O("phone")], form: "positive", bn: "মিতু ফোনটা চার্জ দেয়।" },
      ],
    },
    {
      emoji: "sun",
      scene: { en: "The rain stops and the sun comes out over the Buriganga.", bn: "বৃষ্টি থামে, বুড়িগঙ্গার ওপর সূর্য ওঠে।" },
      title: { bn: "একটাই আছে? তাহলে the", en: "Only one of it? Use the" },
      text: { bn: "পৃথিবীতে যা একটাই, আর নদী, সাগর, পর্বতমালা ও ধর্মগ্রন্থের নামের আগে the বসে।", en: "Things there is only one of, and the names of rivers, seas, mountain ranges and holy books, take the." },
      table: [
        ["the sun · the moon", "সূর্য · চাঁদ"],
        ["the sky · the earth", "আকাশ · পৃথিবী"],
        ["the Padma · the Buriganga", "নদীর নাম"],
        ["the Bay of Bengal", "বঙ্গোপসাগর"],
        ["the Himalayas", "হিমালয় পর্বতমালা"],
        ["the Quran · the Gita", "ধর্মগ্রন্থ"],
      ],
    },
    {
      emoji: "hot-beverage",
      scene: { en: "Mitu goes home in Dhaka and drinks tea.", bn: "মিতু ঢাকায় বাসায় ফিরে চা খায়।" },
      title: { bn: "কখন কোনো article লাগে না", en: "When no article is needed" },
      text: { bn: "মানুষের নাম, শহর, দেশ, ভাষা, খাবারের বেলা, আর পানি, চা, ভাতের মতো যা গোনা যায় না, এদের আগে সাধারণত article বসে না।", en: "Names of people, cities, countries and languages, meals, and things you can't count like water, tea and rice usually take no article." },
      examples: [
        { blocks: [S("Mitu"), V("lives"), PLACE("in Dhaka")], form: "positive", bn: "মিতু ঢাকায় থাকে।" },
        { blocks: [S("She"), V("drinks"), O("tea"), TIME("after lunch")], form: "positive", bn: "সে দুপুরের খাবারের পর চা খায়।" },
        { blocks: [S("Mitu"), V("speaks"), O("English")], form: "positive", bn: "মিতু ইংরেজি বলে।" },
      ],
      table: [
        ["Mitu · Dhaka · Bangladesh", "নাম, শহর, দেশ"],
        ["English · Bangla", "ভাষা"],
        ["breakfast · lunch · dinner", "খাবারের বেলা"],
        ["water · tea · rice · milk", "যা গোনা যায় না"],
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "Mitu bought", after: "umbrella.", options: ["a", "an", "the", "—"], answer: "an", bn: "মিতু একটা ছাতা কিনল।", why: { bn: "umbrella শুরু হয় \"আ\" উচ্চারণে, তাই an।", en: "Umbrella starts with a vowel sound, so an." } },
    { kind: "choose", before: "", after: "sun is very hot today.", options: ["A", "An", "The", "—"], answer: "The", bn: "আজ সূর্যটা খুব গরম।", why: { bn: "সূর্য একটাই, তাই the।", en: "There is only one sun, so the." } },
    { kind: "choose", before: "She waited for", after: "hour.", options: ["a", "an", "the", "—"], answer: "an", bn: "সে এক ঘণ্টা অপেক্ষা করল।", why: { bn: "hour-এর h নীরব, উচ্চারণ \"আওয়ার\", তাই an।", en: "The h in hour is silent, so it starts with a vowel sound: an." } },
    { kind: "choose", before: "He is", after: "university student.", options: ["a", "an", "the", "—"], answer: "a", bn: "সে একজন বিশ্ববিদ্যালয়ের ছাত্র।", why: { bn: "university শুরু হয় \"ইউ\" (y) উচ্চারণে, তাই a।", en: "University starts with a y sound, so a." } },
    { kind: "choose", before: "I saw a cat.", after: "cat was black.", options: ["A", "An", "The", "—"], answer: "The", bn: "আমি একটা বিড়াল দেখলাম। বিড়ালটা কালো ছিল।", why: { bn: "বিড়ালটার কথা আগেই বলা হয়েছে, তাই এবার the।", en: "The cat was mentioned before, so now it is the." } },
    { kind: "choose", before: "Mitu lives in", after: "Dhaka.", options: ["a", "an", "the", "—"], answer: "—", bn: "মিতু ঢাকায় থাকে।", why: { bn: "শহরের নামের আগে কোনো article বসে না।", en: "A city's name takes no article." } },
  ],
  done: { bn: "দারুণ! a, an আর the তুমি জানো।", en: "Well done! You know a, an and the." },
};
