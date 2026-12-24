/*
 * What and why: the Degree of comparison chapter as Mitu and her friends Rina and Sami buying new
 * phones: big, bigger, biggest (Ripon, 3 Dec 2026).
 */

import { H, KEY, NOT, O, PLACE, S, X } from "./blocks";
import type { Chapter } from "./types";

const BE = (w: string) => H(w, "am / is / are", "be verb");
const ADJ = (w: string, en = "Adjective", bn = "বিশেষণ") => X(w, en, bn);

export const comparison: Chapter = {
  id: "comparison",
  emoji: "bar-chart",
  look: "bg-marigold-soft text-marigold-ink",
  title: { bn: "তুলনা: Degree of comparison", en: "Degrees of comparison" },
  sub: { bn: "big, bigger, biggest", en: "Big, bigger, biggest" },
  story: { bn: "মিতু আর তার দুই বন্ধু রিনা আর সামি নতুন ফোন কিনতে গেল। কারটা বড়, কারটা সবচেয়ে দামি?", en: "Mitu and her friends Rina and Sami go phone shopping. Whose phone is bigger, and whose is the most expensive?" },
  steps: [
    {
      emoji: "bar-chart",
      scene: { en: "Rina's phone is big. Sami's is bigger than Rina's. Mitu's is the biggest.", bn: "রিনার ফোন বড়। সামিরটা রিনারটার চেয়ে বড়। মিতুরটা সবচেয়ে বড়।" },
      title: { bn: "তুলনার তিন ধাপ", en: "Three degrees" },
      trick: { bn: "ভালো, আরও ভালো, সবচেয়ে ভালো: tall, taller, the tallest। সবচেয়ের আগে the লাগবেই।", en: "Good, better, best: tall, taller, the tallest. The top one always takes the." },
      text: { bn: "Positive: শুধু গুণটা (big)। Comparative: দুটির মধ্যে তুলনা, \"চেয়ে বেশি\" (bigger than)। Superlative: সবার মধ্যে সেরা, \"সবচেয়ে\" (the biggest)।", en: "Positive: just the quality (big). Comparative: two compared, \"more than\" (bigger than). Superlative: the top of all (the biggest)." },
      examples: [
        { blocks: [S("Rina's phone"), BE("is"), ADJ("big", "Positive", "সাধারণ")], form: "positive", bn: "রিনার ফোন বড়।" },
        { blocks: [S("Sami's phone"), BE("is"), ADJ("bigger", "Comparative", "চেয়ে বেশি"), KEY("than", "than", "চেয়ে"), O("Rina's")], form: "positive", bn: "সামির ফোন রিনারটার চেয়ে বড়।" },
        { blocks: [S("Mitu's phone"), BE("is"), KEY("the", "the", ""), ADJ("biggest", "Superlative", "সবচেয়ে")], form: "positive", bn: "মিতুর ফোন সবচেয়ে বড়।" },
      ],
    },
    {
      emoji: "straight-ruler",
      scene: { en: "Sami is taller than Rina. Mitu is the happiest of the three.", bn: "সামি রিনার চেয়ে লম্বা। তিনজনের মধ্যে মিতু সবচেয়ে খুশি।" },
      title: { bn: "ছোট শব্দে -er আর -est", en: "Short words: -er and -est" },
      trick: { bn: "এক মাত্রার ছোট শব্দে -er: big → bigger (শেষ অক্ষর দ্বিগুণ), happy → happier (y বদলে i)।", en: "Short one-beat words take -er: big, bigger (the last letter doubles), happy, happier (y turns to i)." },
      text: { bn: "এক সিলেবলের শব্দে, আর -y দিয়ে শেষ হওয়া দুই সিলেবলের শব্দে -er আর -est জোড়ো। শেষে -y থাকলে y বদলে i হয়।", en: "One-syllable words, and two-syllable words ending in -y, add -er and -est. A final -y becomes i." },
      table: [
        ["tall → taller → tallest", "সাধারণ নিয়ম"],
        ["big → bigger → biggest", "শেষ অক্ষর দুবার"],
        ["nice → nicer → nicest", "শেষে e থাকলে শুধু r, st"],
        ["happy → happier → happiest", "y বদলে i"],
        ["easy → easier → easiest", "y বদলে i"],
      ],
    },
    {
      emoji: "gem-stone",
      scene: { en: "Mitu's phone is more expensive than Rina's. It is the most expensive in the shop.", bn: "মিতুর ফোন রিনারটার চেয়ে বেশি দামি। দোকানের সবচেয়ে দামি।" },
      title: { bn: "বড় শব্দে more আর most", en: "Long words: more and most" },
      trick: { bn: "লম্বা শব্দ মুখে ভারী লাগে, তাই সামনে more: more beautiful, the most expensive।", en: "Long words feel heavy, so more goes in front: more beautiful, the most expensive." },
      game: {
        title: { bn: "-er নাকি more?", en: "-er or more?" },
        buckets: [{ bn: "-er", en: "-er" }, { bn: "more", en: "more" }],
        items: [
          { w: "tall", a: 0, why: { bn: "ছোট শব্দ: taller।", en: "A short word: taller." } },
          { w: "beautiful", a: 1, why: { bn: "লম্বা শব্দ: more beautiful।", en: "A long word: more beautiful." } },
          { w: "fast", a: 0, why: { bn: "ছোট শব্দ: faster।", en: "A short word: faster." } },
          { w: "expensive", a: 1, why: { bn: "লম্বা শব্দ: more expensive।", en: "A long word: more expensive." } },
          { w: "big", a: 0, why: { bn: "ছোট শব্দ, শেষ অক্ষর দ্বিগুণ: bigger।", en: "A short word, the last letter doubles: bigger." } },
          { w: "careful", a: 1, why: { bn: "লম্বা শব্দ: more careful।", en: "A long word: more careful." } },
          { w: "happy", a: 0, why: { bn: "y দিয়ে শেষ: happier।", en: "Ends in y: happier." } },
          { w: "interesting", a: 1, why: { bn: "লম্বা শব্দ: more interesting।", en: "A long word: more interesting." } },
          { w: "cheap", a: 0, why: { bn: "ছোট শব্দ: cheaper।", en: "A short word: cheaper." } },
          { w: "comfortable", a: 1, why: { bn: "লম্বা শব্দ: more comfortable।", en: "A long word: more comfortable." } },
          { w: "easy", a: 0, why: { bn: "y দিয়ে শেষ: easier।", en: "Ends in y: easier." } },
          { w: "famous", a: 1, why: { bn: "দুই মাত্রার শব্দ: more famous।", en: "A two-beat word: more famous." } },
        ],
      },
      text: { bn: "দুই বা তার বেশি সিলেবলের শব্দে শব্দটা বদলায় না; আগে more বা the most বসে।", en: "Longer words don't change; put more or the most before them." },
      examples: [
        { blocks: [S("Mitu's phone"), BE("is"), KEY("more", "more", "বেশি"), ADJ("expensive"), KEY("than", "than", "চেয়ে"), O("Rina's")], form: "positive", bn: "মিতুর ফোন রিনারটার চেয়ে বেশি দামি।" },
        { blocks: [S("It"), BE("is"), KEY("the most", "the most", "সবচেয়ে"), ADJ("expensive"), PLACE("in the shop")], form: "positive", bn: "এটা দোকানের সবচেয়ে দামি।" },
      ],
      table: [
        ["beautiful → more beautiful", "আরও সুন্দর"],
        ["important → the most important", "সবচেয়ে জরুরি"],
      ],
    },
    {
      emoji: "crown",
      scene: { en: "Mitu's camera is good, Sami's is better, and Rina's is the best.", bn: "মিতুর ক্যামেরা ভালো, সামিরটা আরও ভালো, আর রিনারটা সবচেয়ে ভালো।" },
      title: { bn: "নিয়ম মানে না যারা", en: "The irregular ones" },
      trick: { bn: "গানের মতো বলো: good-better-best, bad-worse-worst, many-more-most। এদের মুখস্থ করতেই হবে।", en: "Say them like a song: good-better-best, bad-worse-worst, many-more-most. These you simply learn by heart." },
      text: { bn: "কয়েকটি শব্দ নিজের মতো বদলায়। এগুলো ছড়ার মতো মুখস্থ করে ফেলো।", en: "A few words change their own way. Learn them like a rhyme." },
      table: [
        ["good → better → best", "ভালো"],
        ["bad → worse → worst", "খারাপ"],
        ["many / much → more → most", "বেশি"],
        ["little → less → least", "কম"],
        ["far → farther → farthest", "দূর"],
      ],
    },
    {
      emoji: "victory-hand",
      scene: { en: "Rina is as tall as Sami. This phone is not as cheap as that one.", bn: "রিনা সামির সমান লম্বা। এই ফোনটা ওটার মতো সস্তা নয়।" },
      title: { bn: "সমান সমান: as … as", en: "Equal: as … as" },
      trick: { bn: "দুই দিকে দুটো as, মাঝে আসল শব্দটা: as tall as। শব্দটা বদলায় না।", en: "Two as on each side, the word in the middle: as tall as. The word itself never changes." },
      text: { bn: "দুটো জিনিস সমান হলে as + মূল শব্দ + as। সমান না হলে not as … as।", en: "Two equal things: as + the plain word + as. Not equal: not as … as." },
      examples: [
        { blocks: [S("Rina"), BE("is"), KEY("as", "as", "সমান"), ADJ("tall"), KEY("as", "as", ""), O("Sami")], form: "positive", bn: "রিনা সামির সমান লম্বা।" },
        { blocks: [S("This phone"), BE("is"), NOT, KEY("as", "as", ""), ADJ("cheap"), KEY("as", "as", ""), O("that one")], form: "positive", bn: "এই ফোনটা ওটার মতো সস্তা নয়।" },
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "Sami is", after: "than Rina.", options: ["taller", "tallest", "more tall"], answer: "taller", bn: "সামি রিনার চেয়ে লম্বা।", why: { bn: "দুজনের তুলনা: -er + than।", en: "Two compared: -er + than." } },
    { kind: "choose", before: "Mitu is the", after: "in the team.", options: ["smartest", "smarter", "most smart"], answer: "smartest", bn: "দলে মিতুই সবচেয়ে বুদ্ধিমান।", why: { bn: "সবার মধ্যে সেরা: the + -est।", en: "The top of all: the + -est." } },
    { kind: "choose", before: "This phone is", after: "expensive than that one.", options: ["more", "most", "much"], answer: "more", bn: "এই ফোনটা ওটার চেয়ে বেশি দামি।", why: { bn: "expensive বড় শব্দ, তাই more।", en: "Expensive is a long word, so more." } },
    { kind: "choose", before: "Today is", after: "than yesterday.", options: ["better", "gooder", "best"], answer: "better", bn: "আজকের দিনটা গতকালের চেয়ে ভালো।", why: { bn: "good-এর comparative better, নিয়ম মানে না।", en: "Good is irregular: better." } },
    { kind: "choose", before: "Rina is as", after: "as Sami.", options: ["tall", "taller", "tallest"], answer: "tall", bn: "রিনা সামির সমান লম্বা।", why: { bn: "as … as-এর মাঝে মূল শব্দ।", en: "Between as … as goes the plain word." } },
    { kind: "choose", before: "It was the", after: "day of my life.", options: ["worst", "worse", "baddest"], answer: "worst", bn: "সেটা ছিল আমার জীবনের সবচেয়ে খারাপ দিন।", why: { bn: "bad → worse → worst; সবচেয়ে খারাপ: the worst।", en: "Bad, worse, worst: the worst." } },
  ],
  done: { bn: "দারুণ! এখন তুমি যেকোনো কিছুর তুলনা করতে পারো।", en: "Well done! You can now compare anything." },
};
