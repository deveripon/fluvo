/*
 * What and why: the Prepositions chapter as a day at Mitu's office: where things are, when things
 * happen and which way she goes, one Bangla rule per step, then six blanks (Ripon, 3 Dec 2026).
 */

import { H, KEY, O, PLACE, S, V, X } from "./blocks";
import type { Chapter } from "./types";

const P = (w: string) => KEY(w, "Preposition", "");
const BE = (w: string) => H(w, "am / is / are", "be verb");

export const prepositions: Chapter = {
  id: "prepositions",
  emoji: "world-map",
  look: "bg-lagoon-soft text-lagoon-ink",
  title: { bn: "Preposition: in, on, at, to", en: "Prepositions: in, on, at, to" },
  sub: { bn: "কোথায়, কখন আর কোন দিকে", en: "Where, when and which way" },
  story: { bn: "মিতুর অফিসের একটি দিন: সে কোথায় যায়, কখন যায়, কী কোথায় রাখে। সেখানেই লুকিয়ে আছে prepositions।", en: "A day at Mitu's office: where she goes, when, and where things are. That is where prepositions live." },
  steps: [
    {
      emoji: "world-map",
      scene: { en: "Mitu lives in Dhaka. She comes from Mirpur to the office.", bn: "মিতু ঢাকায় থাকে। সে মিরপুর থেকে অফিসে আসে।" },
      title: { bn: "Preposition কী?", en: "What is a preposition?" },
      text: { bn: "বাংলায় আমরা শব্দের শেষে জুড়ি: ঢাকায়, অফিস থেকে, বন্ধুর সাথে। ইংরেজিতে এই ছোট শব্দগুলো বসে শব্দের আগে: in Dhaka, from the office। এদের বলে Preposition।", en: "Bangla adds these after a word: ঢাকায়, অফিস থেকে. English puts them before the word: in Dhaka, from the office. These are prepositions." },
      rule: [KEY("", "Preposition", "শব্দের আগে"), O("", "Noun", "নাম")],
      table: [
        ["in Dhaka", "ঢাকায়"],
        ["on the table", "টেবিলের ওপরে"],
        ["from the office", "অফিস থেকে"],
        ["with a friend", "বন্ধুর সাথে"],
        ["for my mother", "আমার মায়ের জন্য"],
      ],
      tableNote: { bn: "বাংলায় যা শব্দের পরে, ইংরেজিতে তা শব্দের আগে।", en: "What comes after the word in Bangla comes before it in English." },
    },
    {
      emoji: "office-building",
      scene: { en: "Mitu's phone is in her bag, her laptop is on the desk, and she is at the office.", bn: "মিতুর ফোন ব্যাগের ভেতরে, ল্যাপটপ ডেস্কের ওপরে, আর সে অফিসে।" },
      title: { bn: "জায়গা: in, on, at", en: "Place: in, on, at" },
      text: { bn: "in = কোনো কিছুর ভেতরে (in the bag, in Dhaka)। on = ওপরে, গায়ে লেগে (on the desk, on the wall)। at = নির্দিষ্ট একটা জায়গায় (at the office, at the bus stop)।", en: "In = inside (in the bag, in Dhaka). On = on top of or touching (on the desk, on the wall). At = at a point or place (at the office, at the bus stop)." },
      examples: [
        { blocks: [S("The phone"), BE("is"), P("in"), PLACE("the bag")], form: "positive", bn: "ফোনটা ব্যাগের ভেতরে।" },
        { blocks: [S("The laptop"), BE("is"), P("on"), PLACE("the desk")], form: "positive", bn: "ল্যাপটপটা ডেস্কের ওপরে।" },
        { blocks: [S("Mitu"), BE("is"), P("at"), PLACE("the office")], form: "positive", bn: "মিতু অফিসে আছে।" },
      ],
    },
    {
      emoji: "alarm-clock",
      scene: { en: "Mitu has a meeting at 10 am on Monday. Her holiday is in December.", bn: "সোমবার সকাল ১০টায় মিতুর মিটিং। তার ছুটি ডিসেম্বরে।" },
      title: { bn: "সময়: at, on, in", en: "Time: at, on, in" },
      text: { bn: "at = ঘড়ির নির্দিষ্ট সময়ে। on = দিন বা তারিখে। in = মাস, বছর, ঋতু আর সকাল-বিকেলে। মনে রাখো: ছোট সময়ে at, মাঝারিতে on, বড় সময়ে in।", en: "At for clock times, on for days and dates, in for months, years, seasons and parts of the day. Small: at, middle: on, big: in." },
      table: [
        ["at 10 am · at noon", "ঘড়ির সময়"],
        ["on Monday · on 16 December", "দিন, তারিখ"],
        ["in December · in 2026", "মাস, বছর"],
        ["in winter · in the morning", "ঋতু, দিনের অংশ"],
      ],
      tableNote: { bn: "ব্যতিক্রম: at night (রাতে), কিন্তু in the morning, in the evening।", en: "One exception: at night, but in the morning and in the evening." },
      examples: [{ blocks: [S("The meeting"), BE("is"), P("at"), X("10 am", "Time", "সময়"), P("on"), X("Monday", "Day", "দিন")], form: "positive", bn: "মিটিংটা সোমবার সকাল ১০টায়।" }],
    },
    {
      emoji: "footprints",
      scene: { en: "Mitu comes from Mirpur, goes to the office and walks into the meeting room.", bn: "মিতু মিরপুর থেকে আসে, অফিসে যায় আর মিটিং রুমে ঢোকে।" },
      title: { bn: "দিক: to, from, into", en: "Direction: to, from, into" },
      text: { bn: "to = কোথাও যাওয়া। from = কোথাও থেকে আসা। into = বাইরে থেকে ভেতরে ঢোকা।", en: "To = going to a place. From = coming from a place. Into = moving from outside to inside." },
      examples: [
        { blocks: [S("Mitu"), V("comes"), P("from"), PLACE("Mirpur")], form: "positive", bn: "মিতু মিরপুর থেকে আসে।" },
        { blocks: [S("She"), V("goes"), P("to"), PLACE("the office")], form: "positive", bn: "সে অফিসে যায়।" },
        { blocks: [S("She"), V("walks"), P("into"), PLACE("the meeting room")], form: "positive", bn: "সে মিটিং রুমে ঢোকে।" },
      ],
      tableNote: { bn: "home-এর আগে to বসে না: go home, come home।", en: "No to before home: go home, come home." },
      table: [
        ["go to school", "স্কুলে যাওয়া"],
        ["go home", "বাড়ি যাওয়া (to নয়)"],
      ],
    },
    {
      emoji: "eyes",
      scene: { en: "Mitu's bag is under the desk, next to her chair.", bn: "মিতুর ব্যাগ ডেস্কের নিচে, চেয়ারের পাশে।" },
      title: { bn: "অবস্থান: under, between, next to", en: "Position: under, between, next to" },
      text: { bn: "কোনো কিছু ঠিক কোথায় আছে, তা বলতে এই শব্দগুলো।", en: "These say exactly where something is." },
      table: [
        ["under", "নিচে"],
        ["above", "ওপরে (না ছুঁয়ে)"],
        ["between", "দুটির মাঝে"],
        ["next to", "পাশে"],
        ["behind", "পেছনে"],
        ["in front of", "সামনে"],
        ["near", "কাছে"],
      ],
      examples: [{ blocks: [S("The bag"), BE("is"), P("under"), PLACE("the desk")], form: "positive", bn: "ব্যাগটা ডেস্কের নিচে।" }],
    },
    {
      emoji: "link",
      scene: { en: "After work, Mitu goes by bus with a friend. They talk about the project.", bn: "কাজের পর মিতু এক বন্ধুর সাথে বাসে যায়। তারা প্রজেক্ট নিয়ে কথা বলে।" },
      title: { bn: "আরও কয়েকটি: with, for, by, about", en: "A few more: with, for, by, about" },
      text: { bn: "with = সাথে, বা কিছু দিয়ে। for = জন্য, বা কতক্ষণ ধরে। by = যানবাহনে, বা কোনো সময়ের মধ্যে। about = সম্পর্কে বা নিয়ে।", en: "With = together with, or using. For = for someone, or how long. By = by bus or car, or before a time. About = on the topic of." },
      examples: [
        { blocks: [S("Mitu"), V("goes"), P("by"), O("bus")], form: "positive", bn: "মিতু বাসে যায়।" },
        { blocks: [S("She"), V("talks"), P("about"), O("the project")], form: "positive", bn: "সে প্রজেক্ট নিয়ে কথা বলে।" },
        { blocks: [S("This tea"), BE("is"), P("for"), O("you")], form: "positive", bn: "এই চা তোমার জন্য।" },
        { blocks: [S("She"), V("writes"), P("with"), O("a pen")], form: "positive", bn: "সে কলম দিয়ে লেখে।" },
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "Mitu is waiting", after: "the bus stop.", options: ["in", "on", "at"], answer: "at", bn: "মিতু বাস স্টপে অপেক্ষা করছে।", why: { bn: "নির্দিষ্ট একটা জায়গা, তাই at।", en: "A particular point or place, so at." } },
    { kind: "choose", before: "The meeting is", after: "Monday.", options: ["at", "on", "in"], answer: "on", bn: "মিটিংটা সোমবারে।", why: { bn: "দিনের নামের আগে on।", en: "Days take on." } },
    { kind: "choose", before: "Mitu was born", after: "1998.", options: ["at", "on", "in"], answer: "in", bn: "মিতু ১৯৯৮ সালে জন্মেছে।", why: { bn: "বছরের আগে in।", en: "Years take in." } },
    { kind: "choose", before: "The keys are", after: "the bag.", options: ["in", "on", "at"], answer: "in", bn: "চাবিগুলো ব্যাগের ভেতরে।", why: { bn: "ব্যাগের ভেতরে, তাই in।", en: "Inside the bag, so in." } },
    { kind: "choose", before: "She goes", after: "the office by bus.", options: ["to", "at", "from"], answer: "to", bn: "সে বাসে করে অফিসে যায়।", why: { bn: "কোথাও যাওয়া বোঝাতে to।", en: "Going somewhere takes to." } },
    { kind: "choose", before: "Let's meet", after: "7 pm.", options: ["at", "on", "in"], answer: "at", bn: "চলো সন্ধ্যা ৭টায় দেখা করি।", why: { bn: "ঘড়ির সময়ের আগে at।", en: "Clock times take at." } },
  ],
  done: { bn: "দারুণ! এখন তুমি বলতে পারো কোথায়, কখন আর কোন দিকে।", en: "Well done! Now you can say where, when and which way." },
};
