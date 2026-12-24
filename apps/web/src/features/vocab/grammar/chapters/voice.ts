/*
 * What and why: the Voice chapter (Active and Passive) as a bug at Mitu's office that she fixes:
 * the same event told two ways (Ripon, 3 Dec 2026).
 */

import { H, O, PLACE, S, TIME, V, X } from "./blocks";
import type { Chapter } from "./types";

const BE = (w: string) => H(w, "be verb", "tense অনুযায়ী");
const V3 = (w: string) => V(w, "V3", "তৃতীয় রূপ");
const BY = (w: string) => X(w, "by + doer", "কার দ্বারা");

export const voice: Chapter = {
  id: "voice",
  emoji: "loudspeaker",
  look: "bg-lagoon-soft text-lagoon-ink",
  title: { bn: "Voice: Active ও Passive", en: "Voice: active and passive" },
  sub: { bn: "কে করল, নাকি কী করা হলো", en: "Who did it, or what was done" },
  story: { bn: "মিতুর অফিসে একটা বাগ ধরা পড়ল, আর মিতু সেটা ঠিক করল। একই ঘটনা দুইভাবে বলা যায়।", en: "A bug turns up at Mitu's office and she fixes it. The same event can be told two ways." },
  steps: [
    {
      emoji: "loudspeaker",
      scene: { en: "Mitu fixed the bug. The bug was fixed by Mitu.", bn: "মিতু বাগটা ঠিক করল। বাগটা মিতুর দ্বারা ঠিক করা হলো।" },
      title: { bn: "Active আর Passive কী?", en: "What are active and passive?" },
      trick: { bn: "Passive চেনার সূত্র: be verb + V3 (is written, was eaten)। দেখলেই বুঝবে কাজটা কারো ওপর হয়েছে।", en: "Spot the passive: a be verb plus the third form (is written, was eaten). Then the action was done to someone or something." },
      game: {
        title: { bn: "Active নাকি Passive?", en: "Active or passive?" },
        buckets: [{ bn: "Active · কর্তা কাজ করে", en: "Active" }, { bn: "Passive · কাজটা হয়", en: "Passive" }],
        items: [
          { w: "Mitu writes a letter.", a: 0, why: { bn: "কর্তা Mitu নিজে লিখছে, তাই Active।", en: "Mitu herself writes, so active." } },
          { w: "A letter is written by Mitu.", a: 1, why: { bn: "is + written (V3), তাই Passive।", en: "Is + written, the third form, so passive." } },
          { w: "The cake was eaten.", a: 1, why: { bn: "was + eaten (V3), তাই Passive।", en: "Was + eaten, the third form, so passive." } },
          { w: "Rahim opened the door.", a: 0, why: { bn: "কর্তা Rahim কাজটা করেছে, তাই Active।", en: "Rahim did it, so active." } },
          { w: "English is spoken here.", a: 1, why: { bn: "is + spoken (V3), তাই Passive।", en: "Is + spoken, the third form, so passive." } },
          { w: "They are building a bridge.", a: 0, why: { bn: "are + building (ing), V3 নয়, তাই Active।", en: "Are + building ends in ing, not the third form, so active." } },
          { w: "A bridge is being built.", a: 1, why: { bn: "being + built (V3), তাই Passive।", en: "Being + built, the third form, so passive." } },
          { w: "My phone was stolen.", a: 1, why: { bn: "was + stolen (V3), তাই Passive।", en: "Was + stolen, the third form, so passive." } },
          { w: "She cooks rice every day.", a: 0, why: { bn: "কর্তা She নিজে রান্না করে, তাই Active।", en: "She cooks it herself, so active." } },
          { w: "The work has been done.", a: 1, why: { bn: "been + done (V3), তাই Passive।", en: "Been + done, the third form, so passive." } },
        ],
      },
      text: { bn: "Active voice (কর্তৃবাচ্য)-এ কর্তা নিজে কাজটা করে। Passive voice (কর্মবাচ্য)-এ কর্মটা সামনে আসে, আর কাজটা তার ওপর করা হয়। কে করেছে তার চেয়ে কী হয়েছে বেশি জরুরি হলে Passive।", en: "In the active voice the subject does the action. In the passive voice the object comes first and the action is done to it. Use passive when what happened matters more than who did it." },
      examples: [
        { label: { bn: "Active: কর্তা আগে", en: "Active: the doer first" }, blocks: [S("Mitu"), V("fixed", "V2", "অতীত রূপ"), O("the bug")], form: "positive", bn: "মিতু বাগটা ঠিক করল।" },
        { label: { bn: "Passive: কর্ম আগে", en: "Passive: the thing first" }, blocks: [S("The bug", "Object → Subject", "কর্ম সামনে"), BE("was"), V3("fixed"), BY("by Mitu")], form: "positive", bn: "বাগটা মিতুর দ্বারা ঠিক করা হলো।" },
      ],
    },
    {
      emoji: "magic-wand",
      scene: { en: "Mitu writes the code. The code is written by Mitu.", bn: "মিতু কোড লেখে। কোড মিতুর দ্বারা লেখা হয়।" },
      title: { bn: "Active থেকে Passive: ৩ ধাপ", en: "Active to passive in 3 moves" },
      trick: { bn: "তিন ধাপ: Object সামনে আনো, be + V3 বসাও, Subject-কে by-এর পেছনে পাঠাও।", en: "Three moves: bring the object to the front, put in be + the third form, send the subject behind by." },
      text: { bn: "১. Object-কে সামনে এনে Subject বানাও।\n২. tense অনুযায়ী be verb বসাও, তারপর ক্রিয়ার V3।\n৩. পুরনো Subject-কে by-এর পরে বসাও, চাইলে বাদও দিতে পারো।", en: "1. Bring the object to the front as the subject.\n2. Add be in the right tense, then the V3.\n3. Put the old subject after by, or leave it out." },
      rule: [S("", "Object → Subject", "কর্ম সামনে"), H("", "be verb", "tense অনুযায়ী"), V("", "V3", "তৃতীয় রূপ"), X("", "by + doer", "কার দ্বারা")],
      examples: [
        { label: { bn: "Active", en: "Active" }, blocks: [S("Mitu"), V("writes"), O("the code")], form: "positive", bn: "মিতু কোড লেখে।" },
        { label: { bn: "Passive", en: "Passive" }, blocks: [S("The code", "Object → Subject", "কর্ম সামনে"), BE("is"), V3("written"), BY("by Mitu")], form: "positive", bn: "কোড মিতুর দ্বারা লেখা হয়।" },
      ],
    },
    {
      emoji: "hourglass-not-done",
      scene: { en: "The report is being written. The tests will be written tomorrow.", bn: "রিপোর্টটা লেখা হচ্ছে। টেস্টগুলো আগামীকাল লেখা হবে।" },
      title: { bn: "কোন tense-এ কোন be verb", en: "Which be verb for which tense" },
      trick: { bn: "be verb tense-এর জামা পরে (is, was, will be, has been), কিন্তু মূল verb সবসময় V3।", en: "The be verb wears the tense (is, was, will be, has been); the main verb is always the third form." },
      text: { bn: "Passive-এ tense একই থাকে, শুধু be verb বদলায়। আর মূল ক্রিয়া সবসময় V3।", en: "In the passive the tense stays the same; only the be verb changes. The main verb is always V3." },
      table: [
        ["Present simple", "am / is / are + V3"],
        ["Present continuous", "am / is / are being + V3"],
        ["Present perfect", "have / has been + V3"],
        ["Past simple", "was / were + V3"],
        ["Past continuous", "was / were being + V3"],
        ["Past perfect", "had been + V3"],
        ["Future simple", "will be + V3"],
        ["can, must, should…", "modal + be + V3"],
      ],
      examples: [
        { blocks: [S("The report"), BE("is being"), V3("written")], form: "positive", bn: "রিপোর্টটা লেখা হচ্ছে।" },
        { blocks: [S("The tests"), BE("will be"), V3("written"), TIME("tomorrow")], form: "positive", bn: "টেস্টগুলো আগামীকাল লেখা হবে।" },
      ],
    },
    {
      emoji: "busts-in-silhouette",
      scene: { en: "She helped me. I was helped by her.", bn: "সে আমাকে সাহায্য করল। আমাকে তার দ্বারা সাহায্য করা হলো।" },
      title: { bn: "Pronoun বদলে যায়", en: "Pronouns change form" },
      trick: { bn: "by-এর পরে সবসময় object রূপ: by me, by him, by her, by us, by them।", en: "After by, always the object form: by me, by him, by her, by us, by them." },
      text: { bn: "Object থেকে Subject হলে, আর Subject থেকে by-এর পরে গেলে pronoun-এর রূপ বদলায়।", en: "When a pronoun moves from object to subject, or from subject to after by, its form changes." },
      table: [
        ["I ↔ me", "আমি ↔ আমাকে"],
        ["we ↔ us", "আমরা ↔ আমাদের"],
        ["he ↔ him", "সে ↔ তাকে"],
        ["she ↔ her", "সে ↔ তাকে"],
        ["they ↔ them", "তারা ↔ তাদের"],
        ["you ↔ you · it ↔ it", "বদলায় না"],
      ],
      examples: [
        { label: { bn: "Active", en: "Active" }, blocks: [S("She"), V("helped", "V2", "অতীত রূপ"), O("me")], form: "positive", bn: "সে আমাকে সাহায্য করল।" },
        { label: { bn: "Passive", en: "Passive" }, blocks: [S("I", "Object → Subject", "কর্ম সামনে"), BE("was"), V3("helped"), BY("by her")], form: "positive", bn: "আমাকে তার দ্বারা সাহায্য করা হলো।" },
      ],
    },
    {
      emoji: "shield",
      scene: { en: "The office is cleaned every day. Nobody asks who cleans it.", bn: "অফিস প্রতিদিন পরিষ্কার করা হয়। কে করে, কেউ জিজ্ঞেস করে না।" },
      title: { bn: "কে করেছে জরুরি না হলে, by বাদ", en: "When the doer doesn't matter, drop by" },
      trick: { bn: "কে করেছে জানা নেই বা দরকার নেই? by অংশটা ফেলে দাও: My phone was stolen।", en: "Don't know or don't care who did it? Drop the by part: My phone was stolen." },
      text: { bn: "কে করেছে অজানা বা জরুরি নয় হলে by… বাদ দাও। খবর, নোটিশ আর অফিসের ইমেইলে এমন Passive খুব চলে।", en: "If the doer is unknown or unimportant, leave out by. News, notices and work emails use this passive a lot." },
      examples: [
        { blocks: [S("The office"), BE("is"), V3("cleaned"), TIME("every day")], form: "positive", bn: "অফিস প্রতিদিন পরিষ্কার করা হয়।" },
        { blocks: [S("My phone"), BE("was"), V3("stolen")], form: "positive", bn: "আমার ফোন চুরি হয়েছে।" },
        { blocks: [S("English"), BE("is"), V3("spoken"), PLACE("all over the world")], form: "positive", bn: "সারা পৃথিবীতে ইংরেজি বলা হয়।" },
      ],
    },
  ],
  practice: [
    { kind: "build", blocks: [S("The bug"), BE("was"), V3("fixed"), BY("by Mitu")], form: "positive", bn: "বাগটা মিতুর দ্বারা ঠিক করা হলো।" },
    { kind: "choose", before: "The letter", after: "written by Mitu yesterday.", options: ["was", "is", "were"], answer: "was", bn: "চিঠিটা গতকাল মিতুর দ্বারা লেখা হয়েছিল।", why: { bn: "yesterday মানে অতীত, আর letter একটি, তাই was + V3।", en: "Yesterday is past and letter is one, so was + V3." } },
    { kind: "choose", before: "Tea", after: "grown in Sylhet.", options: ["is", "are", "were"], answer: "is", bn: "সিলেটে চা চাষ হয়।", why: { bn: "সাধারণ সত্য, Present simple, তাই is + V3।", en: "A general fact in the present simple: is + V3." } },
    { kind: "choose", before: "The cake was made by", after: ".", options: ["her", "she", "hers"], answer: "her", bn: "কেকটা তার দ্বারা বানানো হয়েছিল।", why: { bn: "by-এর পরে Object রূপ: she → her।", en: "After by comes the object form: she becomes her." } },
    { kind: "choose", before: "The tests will be", after: "tomorrow.", options: ["written", "wrote", "write"], answer: "written", bn: "টেস্টগুলো আগামীকাল লেখা হবে।", why: { bn: "Passive-এ ক্রিয়া সবসময় V3: written।", en: "The passive always uses V3: written." } },
    { kind: "build", blocks: [S("English"), BE("is"), V3("spoken"), PLACE("here")], form: "positive", bn: "এখানে ইংরেজি বলা হয়।" },
  ],
  done: { bn: "দারুণ! এখন তুমি একই কথা Active আর Passive দুইভাবেই বলতে পারো।", en: "Well done! You can now say the same thing in the active and the passive." },
};
