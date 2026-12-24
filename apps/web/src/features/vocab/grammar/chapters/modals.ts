/*
 * What and why: the Modals chapter (can, could, may, might, must, should, will, would) as Mitu
 * leading a new project: what she can, should and must do (Ripon, 3 Dec 2026).
 */

import { KEY, O, PLACE, S, TIME, V, X } from "./blocks";
import type { Chapter } from "./types";

const M = (w: string, en = "Modal") => KEY(w, en, "");
const V1 = (w: string) => V(w, "V1", "মূল রূপ");

export const modals: Chapter = {
  id: "modals",
  emoji: "key",
  look: "bg-brand-soft text-brand-ink",
  title: { bn: "Modal: can, must, should", en: "Modals: can, must, should" },
  sub: { bn: "পারা, অনুমতি, বাধ্যতা, উচিত", en: "Ability, permission, must, advice" },
  story: { bn: "মিতু নতুন একটা প্রজেক্টের দায়িত্ব পেল। সে কী পারে, কী করা উচিত, কী করতেই হবে: সবই সে modal দিয়ে বলে।", en: "Mitu leads a new project. What she can do, should do and must do: she says it all with modals." },
  steps: [
    {
      emoji: "key",
      scene: { en: "Mitu can code. She must finish by Friday.", bn: "মিতু কোড করতে পারে। শুক্রবারের মধ্যে তাকে শেষ করতেই হবে।" },
      title: { bn: "Modal কী?", en: "What is a modal?" },
      trick: { bn: "Modal-এর পরে verb খালি হাতে আসে: can swim, must go। can swims নয়, can to swim নয়।", en: "After a modal the verb comes bare: can swim, must go. Never can swims, never can to swim." },
      text: { bn: "can, could, may, might, must, should, will, would: এরা মূল ক্রিয়ার আগে বসে বাড়তি অর্থ দেয়। দুটো নিয়ম মনে রাখো: Modal-এর পরে ক্রিয়ার মূল রূপ (V1), আর he, she, it হলেও কোথাও s বসে না।", en: "Can, could, may, might, must, should, will and would sit before the main verb and add meaning. Two rules: after a modal comes the base verb (V1), and there is never an s, even after he, she or it." },
      rule: [S(), KEY("", "Modal", "can / must / should"), V("", "V1", "ক্রিয়ার মূল রূপ"), O()],
      examples: [{ blocks: [S("Mitu"), M("can"), V1("code")], form: "positive", bn: "মিতু কোড করতে পারে।" }],
      table: [
        ["She can code.", "ঠিক ✓"],
        ["She can codes.", "ভুল ✗ (s বসবে না)"],
        ["She can to code.", "ভুল ✗ (to বসবে না)"],
      ],
    },
    {
      emoji: "flexed-biceps",
      scene: { en: "Mitu can speak English. When she was ten, she could swim.", bn: "মিতু ইংরেজি বলতে পারে। দশ বছর বয়সে সে সাঁতার কাটতে পারত।" },
      title: { bn: "can, could: পারা", en: "Can and could: ability" },
      trick: { bn: "can = এখন পারি, could = আগে পারতাম, আর ভদ্রভাবে চাইতে: Could you help me?", en: "Can is I am able now, could is I was able before, and a polite ask: Could you help me?" },
      text: { bn: "can = এখন পারে। could = অতীতে পারত। না পারলে can't, couldn't।", en: "Can = able now. Could = able in the past. Not able: can't, couldn't." },
      examples: [
        { blocks: [S("Mitu"), M("can"), V1("speak"), O("English")], form: "positive", bn: "মিতু ইংরেজি বলতে পারে।" },
        { blocks: [S("She"), M("could"), V1("swim"), TIME("at ten")], form: "positive", bn: "দশ বছর বয়সে সে সাঁতার কাটতে পারত।" },
        { blocks: [S("I"), M("can't", "Modal + not"), V1("drive")], form: "positive", bn: "আমি গাড়ি চালাতে পারি না।" },
      ],
    },
    {
      emoji: "crystal-ball",
      scene: { en: "\"May I come in?\" asks Mitu. Outside, it might rain.", bn: "\"আসতে পারি?\" মিতু জিজ্ঞেস করে। বাইরে হয়তো বৃষ্টি হবে।" },
      title: { bn: "may, might: অনুমতি আর \"হয়তো\"", en: "May and might: permission and maybe" },
      trick: { bn: "May I…? দিয়ে ভদ্রভাবে অনুমতি চাও। might মানে \"হয়তো\", নিশ্চিত না।", en: "Ask politely with May I…? Might means maybe, not sure." },
      text: { bn: "অনুমতি চাইতে May I বা Can I (May বেশি ভদ্র)। \"হয়তো\" বোঝাতে may বা might।", en: "To ask permission: May I or Can I (may is more polite). For maybe: may or might." },
      examples: [
        { blocks: [M("May"), S("I"), V1("come"), X("in")], form: "question", bn: "আমি কি আসতে পারি?" },
        { blocks: [M("Can"), S("I"), V1("use"), O("your pen")], form: "question", bn: "তোমার কলমটা ব্যবহার করতে পারি?" },
        { blocks: [S("It"), M("might"), V1("rain"), TIME("today")], form: "positive", bn: "আজ হয়তো বৃষ্টি হবে।" },
      ],
    },
    {
      emoji: "stopwatch",
      scene: { en: "Mitu must send the report today. Nobody must miss the meeting.", bn: "মিতুকে আজই রিপোর্ট পাঠাতে হবে। কেউ মিটিং বাদ দিতে পারবে না।" },
      title: { bn: "must, have to: করতেই হবে", en: "Must and have to: no choice" },
      trick: { bn: "must = করতেই হবে, কোনো উপায় নেই। mustn't = একদম করা যাবে না।", en: "Must means no choice. Mustn't means you must not do it at all." },
      text: { bn: "must = অবশ্যই করতে হবে (নিয়ম বা নিজের তাগিদ)। have to / has to = বাইরের কারণে করতে হয়। mustn't = কোনোভাবেই করা যাবে না।", en: "Must = it has to happen (a rule, or your own sense of duty). Have to or has to = needed because of outside reasons. Mustn't = not allowed at all." },
      examples: [
        { blocks: [S("Mitu"), M("must"), V1("send"), O("the report"), TIME("today")], form: "positive", bn: "মিতুকে আজই রিপোর্ট পাঠাতে হবে।" },
        { blocks: [S("She"), M("has to"), V1("wake up"), TIME("early")], form: "positive", bn: "তাকে ভোরে উঠতে হয়।" },
        { blocks: [S("You"), M("mustn't", "Modal + not"), V1("smoke"), PLACE("here")], form: "positive", bn: "এখানে ধূমপান করা যাবে না।" },
      ],
    },
    {
      emoji: "light-bulb",
      scene: { en: "Mitu is tired. Her friend says, \"You should rest.\"", bn: "মিতু ক্লান্ত। বন্ধু বলে, \"তোমার বিশ্রাম নেওয়া উচিত।\"" },
      title: { bn: "should: উচিত, পরামর্শ", en: "Should: advice" },
      trick: { bn: "তিন ভাই মনে রাখো: can পারে, must করতেই হয়, should করা উচিত।", en: "Remember three brothers: can is able, must has no choice, should is good advice." },
      game: {
        title: { bn: "can, must নাকি should?", en: "Can, must or should?" },
        buckets: [{ bn: "can", en: "can" }, { bn: "must", en: "must" }, { bn: "should", en: "should" }],
        join: ["can", "must", "should"],
        items: [
          { w: "Mitu ___ speak English well.", a: 0, why: { bn: "সে পারে, এটা তার ক্ষমতা, তাই can।", en: "She is able to; it is her ability, so can." } },
          { w: "Drivers ___ stop at a red light. It's the law.", a: 1, why: { bn: "আইন, কোনো উপায় নেই, তাই must।", en: "It is the law, no choice, so must." } },
          { w: "You look tired. You ___ rest.", a: 2, why: { bn: "একটা পরামর্শ, তাই should।", en: "A piece of advice, so should." } },
          { w: "Birds ___ fly.", a: 0, why: { bn: "পাখির উড়তে পারার ক্ষমতা, তাই can।", en: "Birds are able to fly, so can." } },
          { w: "Students ___ wear an ID card in the exam hall.", a: 1, why: { bn: "পরীক্ষার নিয়ম, করতেই হবে, তাই must।", en: "An exam rule, no choice, so must." } },
          { w: "It's late. You ___ go to bed.", a: 2, why: { bn: "ভালোর জন্য পরামর্শ, তাই should।", en: "Advice for your own good, so should." } },
          { w: "I ___ swim, but not very fast.", a: 0, why: { bn: "সাঁতার কাটতে পারি, ক্ষমতা, তাই can।", en: "I am able to swim, so can." } },
          { w: "You ___ eat more vegetables.", a: 2, why: { bn: "স্বাস্থ্যের পরামর্শ, তাই should।", en: "Health advice, so should." } },
          { w: "Passengers ___ wear a seatbelt on a plane.", a: 1, why: { bn: "নিয়ম, করতেই হবে, তাই must।", en: "A rule, no choice, so must." } },
        ],
      },
      text: { bn: "কী করা উচিত বা ভালো, সেই পরামর্শ দিতে should। উচিত নয় বোঝাতে shouldn't।", en: "Should gives advice: what is right or good to do. Shouldn't: it isn't a good idea." },
      examples: [
        { blocks: [S("You"), M("should"), V1("rest")], form: "positive", bn: "তোমার বিশ্রাম নেওয়া উচিত।" },
        { blocks: [S("You"), M("should"), V1("drink"), O("more water")], form: "positive", bn: "তোমার আরও পানি খাওয়া উচিত।" },
        { blocks: [S("We"), M("shouldn't", "Modal + not"), V1("waste"), O("food")], form: "positive", bn: "আমাদের খাবার নষ্ট করা উচিত নয়।" },
      ],
    },
    {
      emoji: "waving-hand",
      scene: { en: "\"Would you like some tea? I will help you,\" says Mitu.", bn: "\"একটু চা খাবেন? আমি আপনাকে সাহায্য করব,\" মিতু বলে।" },
      title: { bn: "will, would: কথা দেওয়া আর ভদ্রতা", en: "Will and would: promises and politeness" },
      trick: { bn: "will = কথা দিলাম (I will call you), would = ভদ্রভাবে চাওয়া (Would you like tea?)।", en: "Will is a promise (I will call you); would is polite (Would you like tea?)." },
      text: { bn: "will = করব (সিদ্ধান্ত বা কথা দেওয়া)। would = ভদ্রভাবে প্রস্তাব বা অনুরোধ: Would you like…? Would you please…?", en: "Will = I'll do it (a decision or promise). Would = a polite offer or request: Would you like…? Would you please…?" },
      examples: [
        { blocks: [S("I"), M("will"), V1("help"), O("you")], form: "positive", bn: "আমি তোমাকে সাহায্য করব।" },
        { blocks: [M("Would"), S("you"), V1("like"), O("some tea")], form: "question", bn: "একটু চা খাবে?" },
        { blocks: [M("Would"), S("you"), X("please"), V1("close"), O("the door")], form: "question", bn: "দয়া করে দরজাটা বন্ধ করবে?" },
      ],
      table: [
        ["can · could", "পারা · অতীতে পারা"],
        ["may · might", "অনুমতি · হয়তো"],
        ["must · have to", "করতেই হবে"],
        ["should", "উচিত"],
        ["will · would", "করব · ভদ্র অনুরোধ"],
      ],
      tableNote: { bn: "এক নজরে সবগুলো modal।", en: "All the modals at a glance." },
    },
  ],
  practice: [
    { kind: "choose", before: "Mitu can", after: "English well.", options: ["speak", "speaks", "speaking"], answer: "speak", bn: "মিতু ভালো ইংরেজি বলতে পারে।", why: { bn: "Modal-এর পরে ক্রিয়ার মূল রূপ, s বসে না।", en: "After a modal comes the base verb, with no s." } },
    { kind: "choose", before: "You look tired. You", after: "rest.", options: ["should", "can't", "might"], answer: "should", bn: "তোমাকে ক্লান্ত লাগছে। তোমার বিশ্রাম নেওয়া উচিত।", why: { bn: "পরামর্শ দিতে should।", en: "Advice takes should." } },
    { kind: "choose", before: "", after: "I use your phone?", options: ["May", "Must", "Should"], answer: "May", bn: "আমি কি তোমার ফোনটা ব্যবহার করতে পারি?", why: { bn: "অনুমতি চাইতে May I।", en: "Asking permission: May I." } },
    { kind: "choose", before: "You", after: "smoke in the hospital.", options: ["mustn't", "can", "would"], answer: "mustn't", bn: "হাসপাতালে ধূমপান করা যাবে না।", why: { bn: "কঠিন নিষেধ বোঝাতে mustn't।", en: "A firm no takes mustn't." } },
    { kind: "choose", before: "When I was five, I", after: "swim.", options: ["could", "can", "must"], answer: "could", bn: "পাঁচ বছর বয়সে আমি সাঁতার কাটতে পারতাম।", why: { bn: "অতীতে পারা বোঝাতে could।", en: "Ability in the past takes could." } },
    { kind: "choose", before: "Take an umbrella. It", after: "rain.", options: ["might", "must", "would"], answer: "might", bn: "ছাতা নাও। হয়তো বৃষ্টি হবে।", why: { bn: "\"হয়তো\" বোঝাতে might।", en: "Maybe takes might." } },
  ],
  done: { bn: "দারুণ! modal দিয়ে এখন তুমি পারা, উচিত আর বাধ্যতা বলতে পারো।", en: "Well done! You can now say can, should and must." },
};
