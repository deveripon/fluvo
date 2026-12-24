/*
 * What and why: the Conditionals chapter (if sentences) as Mitu planning a holiday in Cox's Bazar,
 * where everything depends on "if" (Ripon, 3 Dec 2026).
 */

import { H, KEY, O, PLACE, S, V, X } from "./blocks";
import type { Chapter } from "./types";

const IF = (w: string, en: string, bn: string) => KEY(w, en, bn);
const RES = (en: string, bn: string) => X("", en, bn);

export const conditionals: Chapter = {
  id: "conditionals",
  emoji: "rainbow",
  look: "bg-brand-soft text-brand-ink",
  title: { bn: "If দিয়ে বাক্য: Conditionals", en: "If sentences: conditionals" },
  sub: { bn: "যদি এটা হয়, তাহলে ওটা", en: "If this happens, then that" },
  story: { bn: "মিতু ছুটিতে কক্সবাজার যাওয়ার পরিকল্পনা করছে। কিন্তু সবকিছু নির্ভর করছে একটা ছোট্ট শব্দের ওপর: if।", en: "Mitu is planning a holiday in Cox's Bazar. But everything depends on one small word: if." },
  steps: [
    {
      emoji: "rainbow",
      scene: { en: "If it rains, Mitu will stay home.", bn: "যদি বৃষ্টি হয়, মিতু বাসায় থাকবে।" },
      title: { bn: "If বাক্যের দুই অংশ", en: "The two halves of an if sentence" },
      trick: { bn: "If-অংশ শর্ত, অন্য অংশ ফলাফল। If আগে এলে মাঝে কমা বসে।", en: "The if half is the condition, the other half is the result. When if comes first, put a comma between." },
      text: { bn: "If অংশে থাকে শর্ত (যদি…), অন্য অংশে ফলাফল (তাহলে…)। If অংশ আগে বা পরে দুই জায়গাতেই বসতে পারে; আগে বসলে মাঝে কমা দাও।", en: "The if half holds the condition, the other half the result. The if half can come first or second; when it comes first, add a comma." },
      rule: [IF("", "If + condition", "যদি…"), RES("Result", "তাহলে…")],
      examples: [
        { blocks: [IF("If it rains,", "If + condition", "শর্ত"), S("Mitu"), H("will"), V("stay", "V1", "মূল রূপ"), PLACE("home")], form: "positive", bn: "যদি বৃষ্টি হয়, মিতু বাসায় থাকবে।" },
        { blocks: [S("Mitu"), H("will"), V("stay", "V1", "মূল রূপ"), PLACE("home"), IF("if it rains", "if + condition", "শর্ত (পরে, কমা নেই)")], form: "positive", bn: "বৃষ্টি হলে মিতু বাসায় থাকবে।" },
      ],
    },
    {
      emoji: "test-tube",
      scene: { en: "If you heat ice, it melts. That is always true.", bn: "বরফ গরম করলে গলে যায়। এটা সবসময় সত্য।" },
      title: { bn: "Zero: সবসময় সত্য", en: "Zero conditional: always true" },
      trick: { bn: "বিজ্ঞানের সত্য: If + present, present। If you heat ice, it melts।", en: "A science fact: if + present, present. If you heat ice, it melts." },
      text: { bn: "যা সবসময় ঘটে, বা বৈজ্ঞানিক সত্য। দুই অংশেই Present simple।", en: "Things that always happen, or scientific facts. Both halves in the present simple." },
      rule: [IF("", "If + present simple", "যদি…"), RES("present simple", "…হয় (সবসময়)")],
      examples: [
        { blocks: [IF("If you heat ice,", "If + present", "শর্ত"), S("it"), V("melts", "present", "সবসময়")], form: "positive", bn: "বরফ গরম করলে গলে যায়।" },
        { blocks: [IF("If Mitu drinks coffee at night,", "If + present", "শর্ত"), S("she"), V("can't sleep", "present", "সবসময়")], form: "positive", bn: "রাতে কফি খেলে মিতুর ঘুম আসে না।" },
      ],
    },
    {
      emoji: "sun",
      scene: { en: "If the weather is good, Mitu will go to Cox's Bazar.", bn: "আবহাওয়া ভালো থাকলে মিতু কক্সবাজার যাবে।" },
      title: { bn: "First: সম্ভব ভবিষ্যৎ", en: "First conditional: a likely future" },
      trick: { bn: "সত্যিই হতে পারে: If + present, will + verb। If-অংশে কখনো will নয়।", en: "It could really happen: if + present, will + verb. Never will in the if half." },
      text: { bn: "যা ভবিষ্যতে ঘটতে পারে। If অংশে Present simple, অন্য অংশে will + V1। মনে রাখো: If অংশে will বসে না।", en: "What may well happen. The if half in the present simple, the other half will + base verb. No will in the if half." },
      rule: [IF("", "If + present simple", "যদি…"), RES("will + V1", "…হবে")],
      examples: [{ blocks: [IF("If the weather is good,", "If + present", "শর্ত"), S("Mitu"), H("will"), V("go", "V1", "মূল রূপ"), PLACE("to Cox's Bazar")], form: "positive", bn: "আবহাওয়া ভালো থাকলে মিতু কক্সবাজার যাবে।" }],
      table: [
        ["If it rains, …", "ঠিক ✓"],
        ["If it will rain, …", "ভুল ✗"],
      ],
    },
    {
      emoji: "thought-balloon",
      scene: { en: "If Mitu had more money, she would travel the world.", bn: "মিতুর যদি আরও টাকা থাকত, সে সারা পৃথিবী ঘুরত।" },
      title: { bn: "Second: কল্পনা, যা এখন সত্য নয়", en: "Second conditional: imagining" },
      trick: { bn: "স্বপ্ন দেখা: If + past, would + verb। I-এর সাথেও were: If I were a bird…", en: "Dreaming: if + past, would + verb. Even with I, use were: If I were a bird…" },
      text: { bn: "যা এখন সত্য নয়, বা হওয়ার সম্ভাবনা কম, তার কল্পনা। If অংশে Past simple, অন্য অংশে would + V1। be হলে সবার জন্য were: If I were you…", en: "Imagining what isn't true now, or is unlikely. The if half in the past simple, the other half would + base verb. With be, use were for everyone: If I were you…" },
      rule: [IF("", "If + past simple", "যদি…ত"), RES("would + V1", "…তাম")],
      examples: [
        { blocks: [IF("If Mitu had more money,", "If + past", "শর্ত"), S("she"), H("would"), V("travel", "V1", "মূল রূপ"), O("the world")], form: "positive", bn: "মিতুর যদি আরও টাকা থাকত, সে সারা পৃথিবী ঘুরত।" },
        { blocks: [IF("If I were you,", "If + were", "শর্ত"), S("I"), H("would"), V("rest", "V1", "মূল রূপ")], form: "positive", bn: "আমি তোমার জায়গায় হলে বিশ্রাম নিতাম।" },
      ],
    },
    {
      emoji: "hourglass-done",
      scene: { en: "If Mitu had booked early, she would have got a cheaper ticket.", bn: "মিতু আগে বুক করলে সস্তায় টিকিট পেত।" },
      title: { bn: "Third: অতীতের আফসোস", en: "Third conditional: the past that didn't happen" },
      trick: { bn: "আফসোস: If + had + V3, would have + V3। যা হয়নি, আর বদলানো যাবে না।", en: "Regret: if + had + the third form, would have + the third form. It didn't happen and can't change now." },
      text: { bn: "অতীতে যা হয়নি, হলে কী হতো। If অংশে had + V3, অন্য অংশে would have + V3।", en: "What would have happened if the past had been different. The if half had + V3, the other half would have + V3." },
      rule: [IF("", "If + had + V3", "যদি…তাম"), RES("would have + V3", "…হতো")],
      examples: [{ blocks: [IF("If Mitu had booked early,", "If + had + V3", "শর্ত"), S("she"), H("would have"), V("got", "V3", "তৃতীয় রূপ"), O("a cheaper ticket")], form: "positive", bn: "মিতু আগে বুক করলে সস্তায় টিকিট পেত।" }],
    },
    {
      emoji: "clipboard",
      title: { bn: "এক নজরে চার ধরন", en: "All four at a glance" },
      trick: { bn: "বিজ্ঞান (Zero), সম্ভব (First), স্বপ্ন (Second), আফসোস (Third)।", en: "Science (zero), likely (first), dream (second), regret (third)." },
      game: {
        title: { bn: "কোন ধরনের If বাক্য?", en: "Which kind of if sentence?" },
        buckets: [{ bn: "Zero · সবসময় সত্য", en: "Zero" }, { bn: "First · সম্ভব", en: "First" }, { bn: "Second · কল্পনা", en: "Second" }, { bn: "Third · আফসোস", en: "Third" }],
        items: [
          { w: "If you heat ice, it melts.", a: 0, why: { bn: "দুই অংশেই present, সবসময় সত্য।", en: "Present in both halves, always true." } },
          { w: "If it rains, I will stay home.", a: 1, why: { bn: "present + will, সত্যিই হতে পারে।", en: "Present + will, it could really happen." } },
          { w: "If I were rich, I would buy a car.", a: 2, why: { bn: "past (were) + would, কল্পনা।", en: "Past (were) + would, imagining." } },
          { w: "If I had studied, I would have passed.", a: 3, why: { bn: "had + V3, would have: অতীতের আফসোস।", en: "Had + the third form and would have: a past regret." } },
          { w: "If you mix red and blue, you get purple.", a: 0, why: { bn: "দুই অংশেই present, সবসময় সত্য।", en: "Present in both halves, always true." } },
          { w: "If she calls, I will tell her.", a: 1, why: { bn: "present + will, সম্ভব।", en: "Present + will, likely." } },
          { w: "If I had wings, I would fly.", a: 2, why: { bn: "past + would, কল্পনা।", en: "Past + would, imagining." } },
          { w: "If we had left early, we would have caught the bus.", a: 3, why: { bn: "had + V3, would have: আফসোস।", en: "Had + the third form and would have: regret." } },
        ],
      },
      text: { bn: "শর্তটা কতটা বাস্তব, সেটাই ঠিক করে কোনটা বসবে।", en: "How real the condition is decides which one to use." },
      table: [
        ["Zero: If + present, present", "সবসময় সত্য"],
        ["First: If + present, will + V1", "সম্ভব ভবিষ্যৎ"],
        ["Second: If + past, would + V1", "এখনকার কল্পনা"],
        ["Third: If + had V3, would have V3", "অতীতের আফসোস"],
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "If it rains, I", after: "at home.", options: ["will stay", "stayed", "would have stayed"], answer: "will stay", bn: "বৃষ্টি হলে আমি বাসায় থাকব।", why: { bn: "If + present হলে অন্য অংশে will + V1 (First)।", en: "If + present takes will + base verb (first conditional)." } },
    { kind: "choose", before: "If I", after: "rich, I would buy a car.", options: ["were", "am", "will be"], answer: "were", bn: "আমি ধনী হলে একটা গাড়ি কিনতাম।", why: { bn: "কল্পনায় be হয় were (Second)।", en: "When imagining, be becomes were (second conditional)." } },
    { kind: "choose", before: "If you heat water to 100°C, it", after: ".", options: ["boils", "would boil", "boiled"], answer: "boils", bn: "পানি ১০০°C-এ গরম করলে ফোটে।", why: { bn: "বৈজ্ঞানিক সত্য, Zero: দুই দিকেই present।", en: "A scientific fact: present on both sides (zero conditional)." } },
    { kind: "choose", before: "If she had studied, she", after: "passed.", options: ["would have", "will have", "would"], answer: "would have", bn: "সে পড়লে পাস করত।", why: { bn: "অতীতের আফসোস: would have + V3 (Third)।", en: "A past regret: would have + V3 (third conditional)." } },
    { kind: "choose", before: "If Mitu", after: "early, she will catch the bus.", options: ["leaves", "will leave", "left"], answer: "leaves", bn: "মিতু আগে বের হলে বাস ধরতে পারবে।", why: { bn: "If অংশে will বসে না, Present simple।", en: "No will in the if half: present simple." } },
    { kind: "choose", before: "I would help you if I", after: "time.", options: ["had", "have", "will have"], answer: "had", bn: "সময় থাকলে আমি তোমাকে সাহায্য করতাম।", why: { bn: "would-এর সাথে If অংশে Past simple (Second)।", en: "With would, the if half is past simple (second conditional)." } },
  ],
  done: { bn: "দারুণ! \"যদি\" দিয়ে এখন তুমি সব রকম কথা বলতে পারো।", en: "Well done! You can now say every kind of \"if\"." },
};
