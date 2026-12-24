/*
 * What and why: the Parts of speech chapter (পদ প্রকরণ), told through a kitten that turns up at
 * Mitu's office: every word in her sentences has a job (Ripon, 3 Dec 2026).
 */

import { C, H, KEY, O, PLACE, S, V, X } from "./blocks";
import type { Chapter } from "./types";

const BE = (w: string) => H(w, "am / is / are", "be verb");

export const partsOfSpeech: Chapter = {
  id: "parts-of-speech",
  emoji: "puzzle-piece",
  look: "bg-marigold-soft text-marigold-ink",
  title: { bn: "পদ প্রকরণ: Parts of speech", en: "Parts of speech" },
  sub: { bn: "প্রতিটি শব্দের কাজ: নাম, কাজ, গুণ", en: "What each word does: names, actions, qualities" },
  story: { bn: "মিতুর অফিসে একটা বিড়ালছানা এসেছে, নাম মিষ্টি। মিতু তার কথা বলে, আর প্রতিটি শব্দ একেকটা কাজ করে।", en: "A kitten called Mishti turns up at Mitu's office. Mitu talks about her, and every word has a job." },
  steps: [
    {
      emoji: "puzzle-piece",
      scene: { en: "Wow! The small kitten quickly drinks milk from my cup.", bn: "বাহ! ছোট্ট বিড়ালছানাটা আমার কাপ থেকে তাড়াতাড়ি দুধ খায়।" },
      title: { bn: "প্রতিটি শব্দের একটা কাজ আছে", en: "Every word has a job" },
      trick: { bn: "শব্দ চেনো তার কাজ দেখে: নাম হলে Noun, কাজ হলে Verb, কেমন হলে Adjective, কীভাবে হলে Adverb।", en: "Know a word by its job: a name is a noun, an action is a verb, what kind is an adjective, how is an adverb." },
      text: { bn: "বাক্যের শব্দগুলোকে তাদের কাজ অনুযায়ী আট ভাগে ভাগ করা হয়। এদের বলে Parts of speech বা পদ।", en: "Words fall into eight kinds by the job they do. These are the parts of speech." },
      table: [
        ["Noun", "নাম: Mitu, kitten, Dhaka"],
        ["Pronoun", "নামের বদলে: I, she, it, they"],
        ["Verb", "কাজ বা অবস্থা: drink, run, is"],
        ["Adjective", "কেমন: small, white, happy"],
        ["Adverb", "কীভাবে, কখন: quickly, today"],
        ["Preposition", "সম্পর্ক: in, on, from"],
        ["Conjunction", "জোড়া দেয়: and, but, because"],
        ["Interjection", "আবেগ: Wow! Oh! Oops!"],
      ],
    },
    {
      emoji: "busts-in-silhouette",
      scene: { en: "Mitu found a kitten. She named it Mishti.", bn: "মিতু একটা বিড়ালছানা পেল। সে ওর নাম রাখল মিষ্টি।" },
      title: { bn: "Noun আর Pronoun", en: "Nouns and pronouns" },
      trick: { bn: "Pronoun হলো Noun-এর বদলি খেলোয়াড়: Mitu-কে বারবার না বলে she।", en: "A pronoun is a noun's substitute player: instead of Mitu again and again, she." },
      text: { bn: "Noun (বিশেষ্য) হলো কোনো কিছুর নাম: মানুষ, জায়গা, জিনিস, প্রাণী। বারবার নাম না বলে তার বদলে যে শব্দ বসাই, তা Pronoun (সর্বনাম)।", en: "A noun names a person, place, thing or animal. A pronoun stands in for a noun so you don't repeat it." },
      examples: [
        { blocks: [S("Mitu", "Noun", "বিশেষ্য"), V("found"), O("a kitten", "Noun", "বিশেষ্য")], form: "positive", bn: "মিতু একটা বিড়ালছানা পেল।" },
        { blocks: [S("She", "Pronoun", "সর্বনাম"), V("named"), O("it", "Pronoun", "সর্বনাম"), C("Mishti", "Noun", "বিশেষ্য")], form: "positive", bn: "সে ওর নাম রাখল মিষ্টি।" },
      ],
      table: [
        ["I · me", "আমি · আমাকে"],
        ["you", "তুমি · তোমাকে"],
        ["he · him", "সে (ছেলে) · তাকে"],
        ["she · her", "সে (মেয়ে) · তাকে"],
        ["it", "এটা (জিনিস, প্রাণী)"],
        ["we · us", "আমরা · আমাদের"],
        ["they · them", "তারা · তাদের"],
      ],
      tableNote: { bn: "কর্তা হলে I, he, she, they; কর্ম হলে me, him, her, them।", en: "As the subject: I, he, she, they. As the object: me, him, her, them." },
    },
    {
      emoji: "high-voltage",
      scene: { en: "Mishti runs, jumps and sleeps. Now she is hungry.", bn: "মিষ্টি দৌড়ায়, লাফায় আর ঘুমায়। এখন তার খিদে পেয়েছে।" },
      title: { bn: "Verb: কাজ বা অবস্থা", en: "Verbs: actions and states" },
      trick: { bn: "\"আমি ___ পারি\" বসিয়ে দেখো: I can run, I can write। বসে গেলে সেটা Verb।", en: "Try it after I can: I can run, I can write. If it fits, it is a verb." },
      text: { bn: "Verb (ক্রিয়া) বলে কে কী করে, বা কেমন আছে। Verb ছাড়া কোনো বাক্য হয় না।", en: "A verb says what someone does, or how they are. No sentence works without one." },
      examples: [
        { blocks: [S("Mishti"), V("runs", "Verb", "কাজ")], form: "positive", bn: "মিষ্টি দৌড়ায়।" },
        { blocks: [S("She"), V("sleeps", "Verb", "কাজ"), PLACE("on the sofa")], form: "positive", bn: "সে সোফায় ঘুমায়।" },
        { blocks: [S("Mishti"), BE("is"), C("hungry")], form: "positive", bn: "মিষ্টির খিদে পেয়েছে। (is = অবস্থা বোঝানো Verb)" },
      ],
    },
    {
      emoji: "sparkles",
      scene: { en: "Mishti is a small, white kitten. She eats slowly.", bn: "মিষ্টি একটা ছোট্ট সাদা বিড়ালছানা। সে আস্তে আস্তে খায়।" },
      title: { bn: "Adjective আর Adverb", en: "Adjectives and adverbs" },
      trick: { bn: "Adjective noun-কে সাজায় (a happy girl), Adverb verb-কে (she runs quickly)। -ly দেখলে বেশিরভাগ সময় Adverb।", en: "An adjective dresses a noun (a happy girl); an adverb dresses a verb (she runs quickly). See -ly? Usually an adverb." },
      game: {
        title: { bn: "শব্দটা কোন পদ?", en: "Which part of speech is it?" },
        buckets: [{ bn: "Noun · বিশেষ্য", en: "Noun" }, { bn: "Verb · ক্রিয়া", en: "Verb" }, { bn: "Adjective · বিশেষণ", en: "Adjective" }, { bn: "Adverb · ক্রিয়া-বিশেষণ", en: "Adverb" }],
        items: [
          { w: "Mitu", a: 0, why: { bn: "একজন মানুষের নাম, তাই Noun।", en: "A person's name, so a noun." } },
          { w: "happy", a: 2, why: { bn: "কেমন? খুশি। তাই Adjective।", en: "What kind? Happy. So an adjective." } },
          { w: "run", a: 1, why: { bn: "একটা কাজ: I can run। তাই Verb।", en: "An action: I can run. So a verb." } },
          { w: "quickly", a: 3, why: { bn: "কীভাবে? দ্রুত, আর শেষে -ly। তাই Adverb।", en: "How? Quickly, ending in -ly. So an adverb." } },
          { w: "office", a: 0, why: { bn: "একটা জায়গার নাম, তাই Noun।", en: "The name of a place, so a noun." } },
          { w: "beautiful", a: 2, why: { bn: "কেমন? সুন্দর। তাই Adjective।", en: "What kind? Beautiful. So an adjective." } },
          { w: "write", a: 1, why: { bn: "একটা কাজ: I can write। তাই Verb।", en: "An action: I can write. So a verb." } },
          { w: "slowly", a: 3, why: { bn: "কীভাবে? ধীরে, শেষে -ly। তাই Adverb।", en: "How? Slowly, ending in -ly. So an adverb." } },
          { w: "tea", a: 0, why: { bn: "একটা জিনিসের নাম, তাই Noun।", en: "The name of a thing, so a noun." } },
          { w: "always", a: 3, why: { bn: "কত ঘন ঘন? সবসময়। -ly নেই, তবুও Adverb।", en: "How often? Always. No -ly, but still an adverb." } },
          { w: "big", a: 2, why: { bn: "কেমন? বড়। তাই Adjective।", en: "What kind? Big. So an adjective." } },
          { w: "sleep", a: 1, why: { bn: "একটা কাজ: I can sleep। তাই Verb।", en: "An action: I can sleep. So a verb." } },
        ],
      },
      text: { bn: "Adjective (বিশেষণ) বলে Noun কেমন: small, white, happy। Adverb (ক্রিয়াবিশেষণ) বলে কাজটা কীভাবে, কখন বা কোথায় হয়: slowly, today, here। অনেক Adverb-এর শেষে -ly থাকে।", en: "An adjective says what a noun is like: small, white, happy. An adverb says how, when or where something happens: slowly, today, here. Many adverbs end in -ly." },
      examples: [
        { blocks: [S("Mishti"), BE("is"), X("small", "Adjective", "বিশেষণ")], form: "positive", bn: "মিষ্টি ছোট্ট।" },
        { blocks: [S("She"), V("eats"), X("slowly", "Adverb", "ক্রিয়াবিশেষণ")], form: "positive", bn: "সে আস্তে আস্তে খায়।" },
      ],
      table: [
        ["quick → quickly", "দ্রুত → দ্রুত"],
        ["slow → slowly", "ধীর → ধীরে"],
        ["happy → happily", "খুশি → খুশি মনে"],
        ["good → well", "ভালো → ভালোভাবে (ব্যতিক্রম)"],
      ],
      tableNote: { bn: "Adjective-এর শেষে -ly জুড়লে অনেক সময় Adverb হয়।", en: "Adding -ly to an adjective often makes an adverb." },
    },
    {
      emoji: "link",
      scene: { en: "Wow! Mishti is under the desk, and she is sleeping.", bn: "বাহ! মিষ্টি ডেস্কের নিচে, আর সে ঘুমাচ্ছে।" },
      title: { bn: "ছোট্ট তিন সাহায্যকারী: in, and, Wow!", en: "Three small helpers: in, and, Wow!" },
      trick: { bn: "in জায়গা দেখায়, and জোড়া লাগায়, Wow! মনের ভাব বলে।", en: "In shows place, and joins, Wow! shows a feeling." },
      text: { bn: "Preposition (পদান্বয়ী অব্যয়) Noun-এর আগে বসে সম্পর্ক দেখায়: under, in, from। Conjunction (সংযোজক অব্যয়) দুটি শব্দ বা বাক্য জোড়া দেয়: and, but, because। Interjection (আবেগসূচক অব্যয়) মনের ভাব প্রকাশ করে: Wow! Oh! Oops!", en: "A preposition shows a relation before a noun: under, in, from. A conjunction joins words or sentences: and, but, because. An interjection shows feeling: Wow! Oh! Oops!" },
      examples: [
        { blocks: [S("Mishti"), BE("is"), KEY("under", "Preposition", "পদান্বয়ী অব্যয়"), PLACE("the desk")], form: "positive", bn: "মিষ্টি ডেস্কের নিচে।" },
        { blocks: [S("Mitu"), V("works"), KEY("and", "Conjunction", "সংযোজক"), S("Mishti"), V("sleeps")], form: "positive", bn: "মিতু কাজ করে আর মিষ্টি ঘুমায়।" },
        { blocks: [KEY("Wow!", "Interjection", "আবেগ"), S("She"), BE("is"), C("so cute")], form: "positive", bn: "বাহ! সে কী মিষ্টি!" },
      ],
      table: [
        ["and", "এবং, আর"],
        ["but", "কিন্তু"],
        ["or", "অথবা"],
        ["because", "কারণ"],
        ["so", "তাই"],
      ],
    },
  ],
  practice: [
    { kind: "choose", before: "Mishti is a", after: "kitten.", options: ["small", "slowly", "run"], answer: "small", bn: "মিষ্টি একটা ছোট্ট বিড়ালছানা।", why: { bn: "kitten কেমন, তা বলছে, তাই Adjective: small।", en: "It says what the kitten is like, so an adjective: small." } },
    { kind: "choose", before: "She eats", after: ".", options: ["slow", "slowly", "slower"], answer: "slowly", bn: "সে আস্তে আস্তে খায়।", why: { bn: "কীভাবে খায় বলছে, তাই Adverb: slowly।", en: "It says how she eats, so an adverb: slowly." } },
    { kind: "choose", before: "Mitu found a kitten.", after: "named it Mishti.", options: ["She", "Her", "It"], answer: "She", bn: "মিতু একটা বিড়ালছানা পেল। সে ওর নাম রাখল মিষ্টি।", why: { bn: "Mitu-র বদলে, কর্তা হিসেবে Pronoun: She।", en: "It replaces Mitu as the subject, so the pronoun She." } },
    { kind: "choose", before: "Mishti", after: "on the sofa.", options: ["sleeps", "sleepy", "sleep"], answer: "sleeps", bn: "মিষ্টি সোফায় ঘুমায়।", why: { bn: "কাজ বোঝায় Verb; Mishti একজন, তাই s: sleeps।", en: "The action is a verb; Mishti is one, so add s: sleeps." } },
    { kind: "choose", before: "I like tea,", after: "Mitu likes coffee.", options: ["but", "because", "under"], answer: "but", bn: "আমি চা পছন্দ করি, কিন্তু মিতু কফি পছন্দ করে।", why: { bn: "দুটি উল্টো কথা জোড়া দিতে Conjunction: but।", en: "Joining two opposite ideas takes the conjunction but." } },
    { kind: "choose", before: "", after: "The kitten is so cute.", options: ["Wow!", "Under!", "Slowly!"], answer: "Wow!", bn: "বাহ! বিড়ালছানাটা কী মিষ্টি।", why: { bn: "মনের আবেগ প্রকাশে Interjection: Wow!", en: "A burst of feeling is an interjection: Wow!" } },
  ],
  done: { bn: "দারুণ! আটটি পদ তুমি চিনে গেছ।", en: "Well done! You know the eight parts of speech." },
};
