import type { Board, Difficulty, QuestionTag, Version } from "@plusmcq/contracts";
import { arrange, bilingual, num, type Item } from "./build";

/**
 * Mathematics for classes 5–12, both versions. Every answer and distractor is computed here,
 * so a typo can never put a wrong key in front of a student. Distractors are the usual slips:
 * adding instead of multiplying, forgetting the order of operations, flipping a fraction.
 */

type Gen = (v: Version, n: (x: number | string) => string) => { stem: string; right: string; wrong: string[]; explanation: string; hint?: string; trap?: string };

function mq(id: string, topic: string, difficulty: Difficulty, tag: QuestionTag, slot: number, gen: Gen, board?: [Board, number]): Item {
  const build = (v: Version) => {
    const g = gen(v, (x) => num(x, v));
    const { options, answer } = arrange(g.right, g.wrong, slot);
    if (options.length !== 4) throw new Error(`${id}: needs three distinct distractors`);
    return { answer, text: { stem: g.stem, options: options as [string, string, string, string], explanation: g.explanation, hint: g.hint, trap: g.trap } };
  };
  const bn = build("bn");
  const en = build("en");
  return { id, topic, answer: bn.answer, difficulty, tag, bn: bn.text, en: en.text, board };
}

const L = (bn: string, en: string) => (v: Version) => (v === "bn" ? bn : en);
const frac = (a: number, b: number) => `$\\frac{${a}}{${b}}$`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

/* ---------------- Class 5 ---------------- */
const c5: Item[] = [
  mq("c5m-01", "c5-math-ch1-t1", "easy", "formula", 1, (v, n) => {
    const a = 345, b = 26, r = a * b;
    return { stem: L(`${n(a)} × ${n(b)} = কত?`, `${a} × ${b} = ?`)(v), right: n(r), wrong: [n(a * 20 + b), n(r - a), n(r + 100)],
      explanation: L(`${n(a)} × ${n(20)} = ${n(a * 20)} এবং ${n(a)} × ${n(6)} = ${n(a * 6)}; যোগফল ${n(r)}।`, `${a} × 20 = ${a * 20} and ${a} × 6 = ${a * 6}; together ${r}.`)(v) };
  }),
  mq("c5m-02", "c5-math-ch1-t1", "medium", "conceptual", 3, (v, n) => {
    const per = 125, boxes = 48, r = per * boxes;
    return { stem: L(`একটি বাক্সে ${n(per)}টি পেনসিল থাকে। ${n(boxes)}টি বাক্সে মোট কতটি পেনসিল?`, `A box holds ${per} pencils. How many pencils are in ${boxes} boxes?`)(v), right: n(r), wrong: [n(per + boxes), n(r / 2), n(r + per)],
      explanation: L(`মোট = ${n(per)} × ${n(boxes)} = ${n(r)}টি।`, `Total = ${per} × ${boxes} = ${r}.`)(v) };
  }),
  mq("c5m-03", "c5-math-ch2-t1", "easy", "formula", 2, (v, n) => {
    const a = 936, b = 18, r = a / b;
    return { stem: L(`${n(a)} ÷ ${n(b)} = কত?`, `${a} ÷ ${b} = ?`)(v), right: n(r), wrong: [n(r + 2), n(r - 4), n(a - b)],
      explanation: L(`${n(b)} × ${n(r)} = ${n(a)}, তাই ভাগফল ${n(r)}।`, `${b} × ${r} = ${a}, so the quotient is ${r}.`)(v) };
  }),
  mq("c5m-04", "c5-math-ch2-t1", "medium", "tricky", 0, (v, n) => {
    const total = 250, per = 12, q = Math.floor(total / per), rem = total % per;
    return { stem: L(`${n(total)}টি চকলেট ${n(per)} জনের মধ্যে সমান ভাগ করলে কয়টি অবশিষ্ট থাকবে?`, `${total} chocolates are shared equally among ${per} children. How many are left over?`)(v), right: n(rem), wrong: [n(q), n(per - rem), n(0)],
      explanation: L(`${n(per)} × ${n(q)} = ${n(per * q)}; ${n(total)} − ${n(per * q)} = ${n(rem)}টি অবশিষ্ট।`, `${per} × ${q} = ${per * q}; ${total} − ${per * q} = ${rem} left over.`)(v),
      trap: L("প্রশ্নটি ভাগফল নয়, ভাগশেষ জানতে চেয়েছে।", "The question asks for the remainder, not the quotient.")(v) };
  }),
  mq("c5m-05", "c5-math-ch3-t1", "medium", "tricky", 1, (v, n) => {
    const r = 20 - 4 * 3 + 6 / 2;
    return { stem: L(`${n(20)} − ${n(4)} × ${n(3)} + ${n(6)} ÷ ${n(2)} = কত?`, `20 − 4 × 3 + 6 ÷ 2 = ?`)(v), right: n(r), wrong: [n((20 - 4) * 3 + 3), n(20 - 12 + 6), n(5)],
      explanation: L(`আগে গুণ ও ভাগ: ${n(4)} × ${n(3)} = ${n(12)}, ${n(6)} ÷ ${n(2)} = ${n(3)}। তারপর ${n(20)} − ${n(12)} + ${n(3)} = ${n(r)}।`, `Multiply and divide first: 4 × 3 = 12, 6 ÷ 2 = 3. Then 20 − 12 + 3 = ${r}.`)(v),
      trap: L("বাম থেকে ডানে সোজা হিসাব করলে ভুল হয়; গুণ-ভাগ আগে।", "Working straight left to right gives a wrong answer; multiplication and division come first.")(v) };
  }),
  mq("c5m-06", "c5-math-ch4-t1", "easy", "formula", 3, (v, n) => {
    const a = 12, b = 18;
    return { stem: L(`${n(a)} ও ${n(b)} এর ল.সা.গু কত?`, `What is the LCM of ${a} and ${b}?`)(v), right: n(lcm(a, b)), wrong: [n(gcd(a, b)), n(a * b), n(54)],
      explanation: L(`${n(a)} = ২ × ২ × ৩, ${n(b)} = ২ × ৩ × ৩; ল.সা.গু = ২ × ২ × ৩ × ৩ = ${n(lcm(a, b))}।`, `12 = 2 × 2 × 3 and 18 = 2 × 3 × 3; LCM = 2 × 2 × 3 × 3 = ${lcm(a, b)}.`)(v) };
  }),
  mq("c5m-07", "c5-math-ch4-t1", "easy", "formula", 0, (v, n) => {
    const a = 24, b = 36;
    return { stem: L(`${n(a)} ও ${n(b)} এর গ.সা.গু কত?`, `What is the HCF of ${a} and ${b}?`)(v), right: n(gcd(a, b)), wrong: [n(6), n(lcm(a, b)), n(4)],
      explanation: L(`দুটি সংখ্যাকেই নিঃশেষে ভাগ করে এমন বৃহত্তম সংখ্যা ${n(gcd(a, b))}।`, `The largest number that divides both exactly is ${gcd(a, b)}.`)(v) };
  }),
  mq("c5m-08", "c5-math-ch5-t1", "medium", "formula", 2, (v) => ({
    stem: L(`${frac(1, 2)} + ${frac(1, 3)} = কত?`, `${frac(1, 2)} + ${frac(1, 3)} = ?`)(v), right: frac(5, 6), wrong: [frac(2, 5), frac(1, 6), frac(2, 6)],
    explanation: L(`হর সমান করি: ${frac(3, 6)} + ${frac(2, 6)} = ${frac(5, 6)}।`, `Use a common denominator: ${frac(3, 6)} + ${frac(2, 6)} = ${frac(5, 6)}.`)(v),
    trap: L("লবের সাথে লব আর হরের সাথে হর যোগ করে $\\frac{2}{5}$ লেখা সবচেয়ে সাধারণ ভুল।", "Adding tops and bottoms to get $\\frac{2}{5}$ is the most common slip.")(v),
  })),
  mq("c5m-09", "c5-math-ch6-t1", "easy", "formula", 1, (v, n) => ({
    stem: L(`${n("2.5")} + ${n("1.75")} = কত?`, `2.5 + 1.75 = ?`)(v), right: n("4.25"), wrong: [n("3.80"), n("4.3"), n("1.775")].map((x) => x),
    explanation: L(`দশমিক বিন্দু বরাবর সাজিয়ে যোগ করি: ${n("2.50")} + ${n("1.75")} = ${n("4.25")}।`, `Line up the decimal points: 2.50 + 1.75 = 4.25.`)(v),
  })),
  mq("c5m-10", "c5-math-ch7-t1", "easy", "formula", 3, (v, n) => ({
    stem: L(`${n(80)} এর ${n(25)}% কত?`, `What is 25% of 80?`)(v), right: n(20), wrong: [n(25), n(40), n(55)],
    explanation: L(`${n(80)} × ${frac(25, 100)} = ${n(20)}।`, `80 × ${frac(25, 100)} = 20.`)(v),
  })),
  mq("c5m-11", "c5-math-ch8-t1", "easy", "memory", 0, (v, n) => ({
    stem: L(`${n(3)} কিলোমিটার = কত মিটার?`, `3 kilometres = how many metres?`)(v), right: n(3000), wrong: [n(300), n(30), n(30000)],
    explanation: L(`১ কিলোমিটার = ১০০০ মিটার, তাই ${n(3)} কিলোমিটার = ${n(3000)} মিটার।`, `1 km = 1000 m, so 3 km = 3000 m.`)(v),
  })),
  mq("c5m-12", "c5-math-ch9-t1", "easy", "formula", 2, (v, n) => ({
    stem: L(`${n(2)} ঘণ্টা ${n(30)} মিনিট = কত মিনিট?`, `2 hours 30 minutes = how many minutes?`)(v), right: n(150), wrong: [n(230), n(120), n(90)],
    explanation: L(`${n(2)} × ${n(60)} + ${n(30)} = ${n(150)} মিনিট।`, `2 × 60 + 30 = 150 minutes.`)(v),
  })),
  mq("c5m-13", "c5-math-ch10-t1", "easy", "formula", 1, (v, n) => ({
    stem: L(`${n(4)}, ${n(6)}, ${n(8)} ও ${n(10)} এর গড় কত?`, `What is the average of 4, 6, 8 and 10?`)(v), right: n(7), wrong: [n(28), n(6), n(8)],
    explanation: L(`যোগফল ${n(28)}, সংখ্যা ${n(4)}টি; গড় = ${n(28)} ÷ ${n(4)} = ${n(7)}।`, `Sum 28, four numbers; average = 28 ÷ 4 = 7.`)(v),
  })),
  mq("c5m-14", "c5-math-ch11-t1", "easy", "memory", 3, (v, n) => ({
    stem: L("একটি ত্রিভুজের তিন কোণের সমষ্টি কত?", "What do the three angles of a triangle add up to?")(v), right: n("180°"), wrong: [n("90°"), n("360°"), n("270°")],
    explanation: L(`যেকোনো ত্রিভুজের তিন কোণের সমষ্টি ${n("180°")}; চতুর্ভুজের চার কোণের সমষ্টি ${n("360°")}।`, `Any triangle's angles add up to 180°; a quadrilateral's add up to 360°.`)(v),
  })),
];

/* ---------------- Class 6 ---------------- */
const c6: Item[] = [
  mq("c6m-01", "c6-math-ch1-t1", "easy", "formula", 2, (v, n) => ({
    stem: L(`${n(15)} ও ${n(20)} এর ল.সা.গু কত?`, `What is the LCM of 15 and 20?`)(v), right: n(lcm(15, 20)), wrong: [n(5), n(300), n(35)],
    explanation: L(`${n(15)} = ৩ × ৫, ${n(20)} = ২ × ২ × ৫; ল.সা.গু = ২ × ২ × ৩ × ৫ = ${n(60)}।`, `15 = 3 × 5, 20 = 2 × 2 × 5; LCM = 2 × 2 × 3 × 5 = 60.`)(v),
  })),
  mq("c6m-02", "c6-math-ch1-t2", "medium", "formula", 0, (v, n) => ({
    stem: L(`${frac(3, 4)} − ${frac(1, 6)} = কত?`, `${frac(3, 4)} − ${frac(1, 6)} = ?`)(v), right: frac(7, 12), wrong: [frac(2, 2), frac(1, 2), frac(2, 10)],
    explanation: L(`হর ${n(12)} করে: ${frac(9, 12)} − ${frac(2, 12)} = ${frac(7, 12)}।`, `With denominator 12: ${frac(9, 12)} − ${frac(2, 12)} = ${frac(7, 12)}.`)(v),
  })),
  mq("c6m-03", "c6-math-ch1-t2", "medium", "conceptual", 3, (v, n) => ({
    stem: L("নিচের কোন ভগ্নাংশটি সবচেয়ে বড়?", "Which fraction is the largest?")(v), right: frac(5, 6), wrong: [frac(3, 4), frac(2, 3), frac(7, 10)],
    explanation: L(`হর ${n(60)} ধরলে: ${frac(50, 60)}, ${frac(45, 60)}, ${frac(40, 60)}, ${frac(42, 60)}। তাই ${frac(5, 6)} বড়।`, `Over 60: ${frac(50, 60)}, ${frac(45, 60)}, ${frac(40, 60)}, ${frac(42, 60)}. So ${frac(5, 6)} is largest.`)(v),
  })),
  mq("c6m-04", "c6-math-ch2-t1", "easy", "formula", 1, (v, n) => ({
    stem: L(`একটি ক্লাসে ${n(40)} জন শিক্ষার্থীর মধ্যে ${n(30)} জন উপস্থিত। উপস্থিতির হার কত?`, `30 of 40 students are present. What percentage is present?`)(v), right: n("75%"), wrong: [n("30%"), n("70%"), n("80%")],
    explanation: L(`${frac(30, 40)} × ${n(100)} = ${n(75)}%।`, `${frac(30, 40)} × 100 = 75%.`)(v),
  })),
  mq("c6m-05", "c6-math-ch2-t1", "medium", "formula", 2, (v, n) => ({
    stem: L(`${n(3)} : ${n(5)} অনুপাতে ${n(64)} টাকা দুজনের মধ্যে ভাগ করলে বড় অংশ কত টাকা?`, `64 taka is shared in the ratio 3 : 5. How much is the larger share?`)(v), right: n(40), wrong: [n(24), n(32), n(48)],
    explanation: L(`মোট অংশ ${n(8)}; বড় অংশ = ${n(64)} × ${frac(5, 8)} = ${n(40)} টাকা।`, `8 parts in all; larger share = 64 × ${frac(5, 8)} = 40 taka.`)(v),
  })),
  mq("c6m-06", "c6-math-ch3-t1", "easy", "conceptual", 0, (v, n) => ({
    stem: L(`(${n(-5)}) + ${n(8)} = কত?`, `(−5) + 8 = ?`)(v), right: n(3), wrong: [n(-3), n(13), n(-13)],
    explanation: L(`সংখ্যারেখায় ${n(-5)} থেকে ডানে ${n(8)} ঘর গেলে ${n(3)} পাওয়া যায়।`, `On the number line, 8 steps right of −5 is 3.`)(v),
  })),
  mq("c6m-07", "c6-math-ch4-t1", "easy", "formula", 3, (v, n) => ({
    stem: L(`$a = 2$, $b = 3$ হলে $2a + 3b$ এর মান কত?`, `If $a = 2$ and $b = 3$, what is $2a + 3b$?`)(v), right: n(13), wrong: [n(10), n(12), n(25)],
    explanation: L(`$2 \\times 2 + 3 \\times 3 = 4 + 9 = 13$।`, `$2 \\times 2 + 3 \\times 3 = 4 + 9 = 13$.`)(v),
  })),
  mq("c6m-08", "c6-math-ch5-t1", "easy", "formula", 1, (v, n) => ({
    stem: L(`$x + 7 = 15$ হলে $x$ এর মান কত?`, `If $x + 7 = 15$, what is $x$?`)(v), right: n(8), wrong: [n(22), n(7), n(-8)],
    explanation: L(`উভয় পক্ষ থেকে ${n(7)} বিয়োগ করে $x = 8$।`, `Subtract 7 from both sides: $x = 8$.`)(v),
  })),
  mq("c6m-09", "c6-math-ch5-t1", "medium", "formula", 2, (v, n) => ({
    stem: L(`$3x - 4 = 11$ হলে $x$ এর মান কত?`, `If $3x - 4 = 11$, what is $x$?`)(v), right: n(5), wrong: [n(7), n(15), n(3)],
    explanation: L(`$3x = 15$, তাই $x = 5$।`, `$3x = 15$, so $x = 5$.`)(v),
  })),
  mq("c6m-10", "c6-math-ch6-t1", "easy", "memory", 0, (v, n) => ({
    stem: L(`${n("35°")} কোণের পূরক কোণ কত?`, `What is the complement of a 35° angle?`)(v), right: n("55°"), wrong: [n("145°"), n("65°"), n("325°")],
    explanation: L(`পূরক কোণের সমষ্টি ${n("90°")}; ${n(90)} − ${n(35)} = ${n("55°")}। ${n("180°")} সমষ্টি হলে সেটি সম্পূরক।`, `Complementary angles add to 90°: 90 − 35 = 55°. Angles adding to 180° are supplementary.`)(v),
    trap: L("পূরক (৯০°) আর সম্পূরক (১৮০°) গুলিয়ে ফেলো না।", "Don't mix up complementary (90°) and supplementary (180°).")(v),
  })),
  mq("c6m-11", "c6-math-ch8-t1", "easy", "formula", 3, (v, n) => ({
    stem: L(`${n(12)}, ${n(15)}, ${n(18)}, ${n(21)} ও ${n(24)} এর গড় কত?`, `What is the mean of 12, 15, 18, 21 and 24?`)(v), right: n(18), wrong: [n(90), n(15), n(21)],
    explanation: L(`যোগফল ${n(90)}, ${n(5)}টি সংখ্যা; গড় ${n(18)}।`, `Sum 90 over 5 numbers; mean 18.`)(v),
  })),
  mq("c6m-12", "c6-math-ch6-t1", "medium", "conceptual", 1, (v, n) => ({
    stem: L(`${n("110°")} কোণের সম্পূরক কোণ কত?`, `What is the supplement of a 110° angle?`)(v), right: n("70°"), wrong: [n("20°"), n("250°"), n("90°")],
    explanation: L(`${n(180)} − ${n(110)} = ${n("70°")}।`, `180 − 110 = 70°.`)(v),
  })),
];

/* ---------------- Class 7 ---------------- */
const c7: Item[] = [
  mq("c7m-01", "c7-math-ch1-t1", "easy", "memory", 2, (v, n) => ({
    stem: L(`$\\sqrt{144}$ = কত?`, `$\\sqrt{144}$ = ?`)(v), right: n(12), wrong: [n(14), n(72), n(24)],
    explanation: L(`${n(12)} × ${n(12)} = ${n(144)}।`, `12 × 12 = 144.`)(v),
  })),
  mq("c7m-02", "c7-math-ch1-t1", "medium", "conceptual", 0, (v, n) => ({
    stem: L("নিচের কোনটি অমূলদ সংখ্যা?", "Which of these is irrational?")(v), right: "$\\sqrt{2}$", wrong: ["$\\sqrt{9}$", frac(3, 4), n("0.25")],
    explanation: L(`$\\sqrt{2}$ কে দুটি পূর্ণসংখ্যার ভাগফল হিসেবে লেখা যায় না। $\\sqrt{9} = 3$ মূলদ।`, `$\\sqrt{2}$ can't be written as a ratio of two integers. $\\sqrt{9} = 3$ is rational.`)(v),
  })),
  mq("c7m-03", "c7-math-ch2-t1", "medium", "formula", 3, (v, n) => ({
    stem: L(`একটি বই ${n(400)} টাকায় কিনে ${n(500)} টাকায় বিক্রি করলে শতকরা কত লাভ?`, `A book bought for 400 taka is sold for 500 taka. What is the profit percentage?`)(v), right: n("25%"), wrong: [n("20%"), n("100%"), n("50%")],
    explanation: L(`লাভ ${n(100)} টাকা; ক্রয়মূল্যের উপর শতকরা লাভ = ${frac(100, 400)} × ${n(100)} = ${n(25)}%।`, `Profit 100 taka; on cost price: ${frac(100, 400)} × 100 = 25%.`)(v),
    trap: L("লাভের হার সবসময় ক্রয়মূল্যের উপর হিসাব হয়, বিক্রয়মূল্যের উপর নয় (তাতে ২০% আসে)।", "Profit percent is on the cost price, not the selling price (that gives 20%).")(v),
  })),
  mq("c7m-04", "c7-math-ch3-t1", "easy", "memory", 1, (v, n) => ({
    stem: L(`${n("2.5")} কিলোগ্রাম = কত গ্রাম?`, `2.5 kg = how many grams?`)(v), right: n(2500), wrong: [n(250), n(25), n(25000)],
    explanation: L(`১ কেজি = ১০০০ গ্রাম; ${n("2.5")} × ${n(1000)} = ${n(2500)} গ্রাম।`, `1 kg = 1000 g; 2.5 × 1000 = 2500 g.`)(v),
  })),
  mq("c7m-05", "c7-math-ch4-t1", "easy", "formula", 2, (v) => ({
    stem: L("$a^3 \\times a^2$ = কত?", "$a^3 \\times a^2$ = ?")(v), right: "$a^5$", wrong: ["$a^6$", "$a$", "$2a^5$"],
    explanation: L("একই ভিত্তির ঘাত গুণ করলে সূচক যোগ হয়: $a^{3+2} = a^5$।", "Multiplying powers of the same base adds the indices: $a^{3+2} = a^5$.")(v),
    trap: L("সূচক গুণ করে $a^6$ লেখা ভুল; সেটি $(a^3)^2$ এর ক্ষেত্রে হয়।", "Multiplying the indices to get $a^6$ is wrong; that's $(a^3)^2$.")(v),
  })),
  mq("c7m-06", "c7-math-ch5-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`$a + b = 7$ এবং $ab = 12$ হলে $a^2 + b^2$ = কত?`, `If $a + b = 7$ and $ab = 12$, what is $a^2 + b^2$?`)(v), right: n(25), wrong: [n(49), n(37), n(73)],
    explanation: L("$a^2 + b^2 = (a+b)^2 - 2ab = 49 - 24 = 25$।", "$a^2 + b^2 = (a+b)^2 - 2ab = 49 - 24 = 25$.")(v),
  })),
  mq("c7m-07", "c7-math-ch7-t1", "easy", "formula", 3, (v, n) => ({
    stem: L(`$2x + 3 = 11$ হলে $x$ = কত?`, `If $2x + 3 = 11$, what is $x$?`)(v), right: n(4), wrong: [n(7), n(8), n(5)],
    explanation: L("$2x = 8$, তাই $x = 4$।", "$2x = 8$, so $x = 4$.")(v),
  })),
  mq("c7m-08", "c7-math-ch8-t1", "medium", "conceptual", 1, (v, n) => ({
    stem: L(`দুটি সমান্তরাল সরলরেখাকে একটি ছেদক ছেদ করলে একটি একান্তর কোণ ${n("65°")} হলে অপরটি কত?`, `A transversal cuts two parallel lines. If one alternate angle is 65°, what is the other?`)(v), right: n("65°"), wrong: [n("115°"), n("25°"), n("130°")],
    explanation: L("সমান্তরাল রেখার একান্তর কোণগুলো পরস্পর সমান।", "Alternate angles between parallel lines are equal.")(v),
  })),
  mq("c7m-09", "c7-math-ch9-t1", "easy", "formula", 2, (v, n) => ({
    stem: L(`একটি ত্রিভুজের দুটি কোণ ${n("50°")} ও ${n("60°")} হলে তৃতীয় কোণ কত?`, `Two angles of a triangle are 50° and 60°. What is the third?`)(v), right: n("70°"), wrong: [n("110°"), n("80°"), n("90°")],
    explanation: L(`${n(180)} − (${n(50)} + ${n(60)}) = ${n("70°")}।`, `180 − (50 + 60) = 70°.`)(v),
  })),
  mq("c7m-10", "c7-math-ch11-t1", "easy", "formula", 0, (v, n) => ({
    stem: L(`${n(5)} জন শিক্ষার্থীর নম্বর ${n(60)}, ${n(70)}, ${n(80)}, ${n(75)} ও ${n(65)}। গড় নম্বর কত?`, `Five students scored 60, 70, 80, 75 and 65. What is the mean?`)(v), right: n(70), wrong: [n(350), n(75), n(65)],
    explanation: L(`যোগফল ${n(350)}; গড় = ${n(350)} ÷ ${n(5)} = ${n(70)}।`, `Sum 350; mean = 350 ÷ 5 = 70.`)(v),
  })),
];

/* ---------------- Class 8 ---------------- */
const c8: Item[] = [
  mq("c8m-01", "c8-math-ch1-t1", "easy", "conceptual", 3, (v, n) => ({
    stem: L(`${n(2)}, ${n(5)}, ${n(8)}, ${n(11)}, … ধারার পরের পদ কত?`, `What comes next in 2, 5, 8, 11, …?`)(v), right: n(14), wrong: [n(13), n(15), n(16)],
    explanation: L(`প্রতিবার ${n(3)} করে বাড়ছে; ${n(11)} + ${n(3)} = ${n(14)}।`, `Each term adds 3; 11 + 3 = 14.`)(v),
  })),
  mq("c8m-02", "c8-math-ch1-t1", "medium", "formula", 1, (v, n) => ({
    stem: L(`${n(3)}, ${n(7)}, ${n(11)}, ${n(15)}, … ধারার $n$-তম পদ কোনটি?`, `What is the $n$th term of 3, 7, 11, 15, …?`)(v), right: "$4n - 1$", wrong: ["$4n + 3$", "$3n + 4$", "$n + 4$"],
    explanation: L("প্রথম পদ ৩, সাধারণ অন্তর ৪; $n$-তম পদ = $3 + (n-1)4 = 4n - 1$।", "First term 3, common difference 4; $n$th term = $3 + (n-1)4 = 4n - 1$.")(v),
  })),
  mq("c8m-03", "c8-math-ch2-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`বার্ষিক ${n(8)}% সরল মুনাফায় ${n(5000)} টাকার ${n(3)} বছরের মুনাফা কত?`, `What is the simple interest on 5000 taka at 8% a year for 3 years?`)(v), right: n(1200), wrong: [n(400), n(6200), n(1500)],
    explanation: L(`মুনাফা = ${n(5000)} × ${frac(8, 100)} × ${n(3)} = ${n(1200)} টাকা।`, `Interest = 5000 × ${frac(8, 100)} × 3 = 1200 taka.`)(v),
    trap: L(`${n(6200)} হলো মুনাফা-আসল; প্রশ্ন শুধু মুনাফা চেয়েছে।`, `6200 is principal plus interest; the question asks for interest only.`)(v),
  })),
  mq("c8m-04", "c8-math-ch3-t1", "easy", "formula", 2, (v, n) => ({
    stem: L(`একটি বর্গক্ষেত্রের পরিসীমা ${n(36)} সেমি হলে এর ক্ষেত্রফল কত বর্গ সেমি?`, `A square has a perimeter of 36 cm. What is its area in cm²?`)(v), right: n(81), wrong: [n(36), n(144), n(9)],
    explanation: L(`বাহু = ${n(36)} ÷ ${n(4)} = ${n(9)} সেমি; ক্ষেত্রফল = ${n(9)}² = ${n(81)} বর্গ সেমি।`, `Side = 36 ÷ 4 = 9 cm; area = 9² = 81 cm².`)(v),
  })),
  mq("c8m-05", "c8-math-ch4-t1", "easy", "formula", 1, (v) => ({
    stem: L("$(a - b)^2$ এর বিস্তৃতি কোনটি?", "Which is the expansion of $(a - b)^2$?")(v), right: "$a^2 - 2ab + b^2$", wrong: ["$a^2 - b^2$", "$a^2 + 2ab - b^2$", "$a^2 + b^2$"],
    explanation: L("$(a-b)^2 = (a-b)(a-b) = a^2 - 2ab + b^2$।", "$(a-b)^2 = (a-b)(a-b) = a^2 - 2ab + b^2$.")(v),
  })),
  mq("c8m-06", "c8-math-ch4-t1", "medium", "formula", 3, (v, n) => ({
    stem: L(`$101^2$ এর মান কত?`, `What is $101^2$?`)(v), right: n(10201), wrong: [n(10001), n(1021), n(10101)],
    explanation: L("$(100 + 1)^2 = 10000 + 200 + 1 = 10201$।", "$(100 + 1)^2 = 10000 + 200 + 1 = 10201$.")(v),
  })),
  mq("c8m-07", "c8-math-ch6-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`$x + y = 10$ এবং $x - y = 2$ হলে $x$ = কত?`, `If $x + y = 10$ and $x - y = 2$, what is $x$?`)(v), right: n(6), wrong: [n(4), n(8), n(12)],
    explanation: L("দুটি সমীকরণ যোগ করে $2x = 12$, তাই $x = 6$ (আর $y = 4$)।", "Adding the equations gives $2x = 12$, so $x = 6$ (and $y = 4$).")(v),
  })),
  mq("c8m-08", "c8-math-ch7-t1", "medium", "formula", 2, (v, n) => ({
    stem: L(`$A = \\{a, b, c\\}$ হলে $A$ এর উপসেট কয়টি?`, `If $A = \\{a, b, c\\}$, how many subsets does $A$ have?`)(v), right: n(8), wrong: [n(3), n(6), n(9)],
    explanation: L(`${n(3)}টি উপাদানের সেটের উপসেট $2^3 = 8$টি (ফাঁকা সেট ও $A$ নিজেসহ)।`, `A set of 3 elements has $2^3 = 8$ subsets, including the empty set and $A$ itself.`)(v),
  })),
  mq("c8m-09", "c8-math-ch8-t1", "easy", "memory", 1, (v, n) => ({
    stem: L("চতুর্ভুজের চার কোণের সমষ্টি কত?", "What do the four angles of a quadrilateral add up to?")(v), right: n("360°"), wrong: [n("180°"), n("270°"), n("540°")],
    explanation: L(`একটি কর্ণ চতুর্ভুজকে দুটি ত্রিভুজে ভাগ করে; ${n(2)} × ${n(180)} = ${n("360°")}।`, `A diagonal splits it into two triangles: 2 × 180 = 360°.`)(v),
  })),
  mq("c8m-10", "c8-math-ch9-t1", "easy", "formula", 3, (v, n) => ({
    stem: L(`একটি সমকোণী ত্রিভুজের সমকোণ সংলগ্ন বাহুদ্বয় ${n(6)} সেমি ও ${n(8)} সেমি হলে অতিভুজ কত?`, `The legs of a right triangle are 6 cm and 8 cm. How long is the hypotenuse?`)(v), right: n("10 cm").replace("cm", v === "bn" ? "সেমি" : "cm"), wrong: [n("14 cm"), n("12 cm"), n("48 cm")].map((x) => x.replace("cm", v === "bn" ? "সেমি" : "cm")),
    explanation: L("অতিভুজ $= \\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$ সেমি।", "Hypotenuse $= \\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$ cm.")(v),
  })),
  mq("c8m-11", "c8-math-ch10-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`${n(7)} সেমি ব্যাসার্ধের বৃত্তের পরিধি কত? ($\\pi = \\frac{22}{7}$)`, `What is the circumference of a circle of radius 7 cm? ($\\pi = \\frac{22}{7}$)`)(v), right: n(44), wrong: [n(22), n(154), n(88)],
    explanation: L("পরিধি $= 2\\pi r = 2 \\times \\frac{22}{7} \\times 7 = 44$ সেমি। $154$ হলো ক্ষেত্রফল।", "Circumference $= 2\\pi r = 2 \\times \\frac{22}{7} \\times 7 = 44$ cm. $154$ is the area.")(v),
  })),
  mq("c8m-12", "c8-math-ch5-t1", "medium", "formula", 2, (v) => ({
    stem: L("$\\frac{x^2 - 9}{x + 3}$ এর লঘিষ্ঠ রূপ কোনটি?", "What is $\\frac{x^2 - 9}{x + 3}$ in its simplest form?")(v), right: "$x - 3$", wrong: ["$x + 3$", "$x - 9$", "$x^2 - 3$"],
    explanation: L("$x^2 - 9 = (x+3)(x-3)$; লব-হর থেকে $(x+3)$ কেটে $x - 3$।", "$x^2 - 9 = (x+3)(x-3)$; cancelling $(x+3)$ leaves $x - 3$.")(v),
  })),
];

/* ---------------- Class 9–10 ---------------- */
const c910: Item[] = [
  mq("m910-01", "c910-math-ch1-t1", "easy", "conceptual", 1, (v) => ({
    stem: L("নিচের কোনটি মূলদ সংখ্যা?", "Which of these is rational?")(v), right: "$0.\\overline{3}$", wrong: ["$\\sqrt{3}$", "$\\pi$", "$\\sqrt{5}$"],
    explanation: L("$0.\\overline{3} = \\frac{1}{3}$, দুটি পূর্ণসংখ্যার ভাগফল, তাই মূলদ। বাকিগুলো অমূলদ।", "$0.\\overline{3} = \\frac{1}{3}$, a ratio of integers, so rational. The others are irrational.")(v),
  }), ["dhaka", 2023]),
  mq("m910-02", "c910-math-ch2-t2", "medium", "formula", 3, (v, n) => ({
    stem: L(`$A = \\{1, 2, 3, 4\\}$ হলে $P(A)$ এর উপাদান সংখ্যা কত?`, `If $A = \\{1, 2, 3, 4\\}$, how many elements does $P(A)$ have?`)(v), right: n(16), wrong: [n(4), n(8), n(15)],
    explanation: L("$n$ উপাদানের সেটের শক্তি সেটে $2^n$ উপাদান থাকে; $2^4 = 16$।", "The power set of an $n$-element set has $2^n$ elements; $2^4 = 16$.")(v),
  }), ["rajshahi", 2024]),
  mq("m910-03", "c910-math-ch3-t1", "easy", "formula", 0, (v) => ({
    stem: L("$a^2 - b^2$ এর উৎপাদক কোনটি?", "Which are the factors of $a^2 - b^2$?")(v), right: "$(a+b)(a-b)$", wrong: ["$(a-b)^2$", "$(a+b)^2$", "$(a-b)(b-a)$"],
    explanation: L("$(a+b)(a-b) = a^2 - ab + ab - b^2 = a^2 - b^2$।", "$(a+b)(a-b) = a^2 - ab + ab - b^2 = a^2 - b^2$.")(v),
  }), ["cumilla", 2023]),
  mq("m910-04", "c910-math-ch4-t2", "easy", "formula", 2, (v, n) => ({
    stem: L(`$\\log_2 32$ = কত?`, `$\\log_2 32$ = ?`)(v), right: n(5), wrong: [n(16), n(4), n(6)],
    explanation: L("$2^5 = 32$, তাই $\\log_2 32 = 5$।", "$2^5 = 32$, so $\\log_2 32 = 5$.")(v),
  }), ["jashore", 2024]),
  mq("m910-05", "c910-math-ch4-t1", "medium", "formula", 1, (v, n) => ({
    stem: L(`$\\frac{3^5 \\times 3^{-2}}{3^2}$ = কত?`, `$\\frac{3^5 \\times 3^{-2}}{3^2}$ = ?`)(v), right: n(3), wrong: [n(9), n(1), n(27)],
    explanation: L("$3^{5-2-2} = 3^1 = 3$।", "$3^{5-2-2} = 3^1 = 3$.")(v),
  })),
  mq("m910-06", "c910-math-ch9-t1", "easy", "memory", 3, (v) => ({
    stem: L("$\\sin 30^\\circ$ এর মান কত?", "What is $\\sin 30^\\circ$?")(v), right: "$\\frac{1}{2}$", wrong: ["$\\frac{\\sqrt{3}}{2}$", "$1$", "$\\frac{1}{\\sqrt{2}}$"],
    explanation: L("$\\sin 30^\\circ = \\frac{1}{2}$, $\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, $\\sin 45^\\circ = \\frac{1}{\\sqrt{2}}$।", "$\\sin 30^\\circ = \\frac{1}{2}$, $\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, $\\sin 45^\\circ = \\frac{1}{\\sqrt{2}}$.")(v),
  }), ["dhaka", 2024]),
  mq("m910-07", "c910-math-ch9-t1", "medium", "formula", 0, (v, n) => ({
    stem: L("$\\sin^2 \\theta + \\cos^2 \\theta$ = কত?", "$\\sin^2 \\theta + \\cos^2 \\theta$ = ?")(v), right: n(1), wrong: [n(0), n(2), "$\\tan^2 \\theta$"],
    explanation: L("এটি মৌলিক ত্রিকোণমিতিক অভেদ, যেকোনো $\\theta$ এর জন্য মান ১।", "This is the basic identity; it equals 1 for every $\\theta$.")(v),
  })),
  mq("m910-08", "c910-math-ch10-t1", "medium", "formula", 2, (v, n) => ({
    stem: L(`একটি গাছের গোড়া থেকে ${n(20)} মিটার দূরে দাঁড়িয়ে গাছের শীর্ষের উন্নতি কোণ ${n("45°")} হলে গাছের উচ্চতা কত?`, `From 20 m away from a tree's foot, the angle of elevation of its top is 45°. How tall is the tree?`)(v), right: v === "bn" ? `${n(20)} মিটার` : "20 m", wrong: v === "bn" ? [`${n(10)} মিটার`, `$20\\sqrt{2}$ মিটার`, `${n(40)} মিটার`] : ["10 m", "$20\\sqrt{2}$ m", "40 m"],
    explanation: L("$\\tan 45^\\circ = \\frac{h}{20} = 1$, তাই $h = 20$ মিটার।", "$\\tan 45^\\circ = \\frac{h}{20} = 1$, so $h = 20$ m.")(v),
  }), ["sylhet", 2023]),
  mq("m910-09", "c910-math-ch12-t1", "medium", "formula", 3, (v, n) => ({
    stem: L(`$2x + y = 7$ এবং $x - y = 2$ হলে $(x, y)$ = ?`, `If $2x + y = 7$ and $x - y = 2$, what is $(x, y)$?`)(v), right: `(${n(3)}, ${n(1)})`, wrong: [`(${n(1)}, ${n(3)})`, `(${n(2)}, ${n(3)})`, `(${n(3)}, ${n(-1)})`],
    explanation: L("যোগ করে $3x = 9$, $x = 3$; তাহলে $y = x - 2 = 1$।", "Adding gives $3x = 9$, $x = 3$; then $y = x - 2 = 1$.")(v),
  })),
  mq("m910-10", "c910-math-ch13-t1", "medium", "formula", 1, (v, n) => ({
    stem: L(`$1 + 2 + 3 + \\dots + 50$ = কত?`, `$1 + 2 + 3 + \\dots + 50$ = ?`)(v), right: n(1275), wrong: [n(2550), n(1250), n(1225)],
    explanation: L("$\\frac{n(n+1)}{2} = \\frac{50 \\times 51}{2} = 1275$।", "$\\frac{n(n+1)}{2} = \\frac{50 \\times 51}{2} = 1275$.")(v),
  }), ["barishal", 2024]),
  mq("m910-11", "c910-math-ch16-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`${n(3)} সেমি বাহুবিশিষ্ট একটি ঘনকের আয়তন কত ঘন সেমি?`, `What is the volume, in cm³, of a cube with 3 cm sides?`)(v), right: n(27), wrong: [n(9), n(54), n(18)],
    explanation: L("আয়তন $= a^3 = 3^3 = 27$ ঘন সেমি। $54$ হলো সমগ্রতলের ক্ষেত্রফল।", "Volume $= a^3 = 3^3 = 27$ cm³. $54$ is the surface area.")(v),
  })),
  mq("m910-12", "c910-math-ch17-t1", "easy", "formula", 2, (v, n) => ({
    stem: L(`${n(3)}, ${n(7)}, ${n(5)}, ${n(9)}, ${n(11)} সংখ্যাগুলোর মধ্যক কত?`, `What is the median of 3, 7, 5, 9, 11?`)(v), right: n(7), wrong: [n(5), n(9), n(35)],
    explanation: L(`ছোট থেকে বড় সাজালে ${n(3)}, ${n(5)}, ${n(7)}, ${n(9)}, ${n(11)}; মাঝের সংখ্যা ${n(7)}।`, `In order: 3, 5, 7, 9, 11; the middle value is 7.`)(v),
    trap: L("সাজানোর আগে মাঝের সংখ্যা (৫) নিলে ভুল হয়।", "Taking the middle value (5) before sorting is wrong.")(v),
  })),
  mq("m910-13", "c910-math-ch8-t1", "medium", "formula", 3, (v, n) => ({
    stem: L(`${n(14)} সেমি ব্যাসের বৃত্তের ক্ষেত্রফল কত? ($\\pi = \\frac{22}{7}$)`, `What is the area of a circle with diameter 14 cm? ($\\pi = \\frac{22}{7}$)`)(v), right: n(154), wrong: [n(616), n(44), n(88)],
    explanation: L("ব্যাসার্ধ ৭ সেমি; ক্ষেত্রফল $= \\pi r^2 = \\frac{22}{7} \\times 49 = 154$ বর্গ সেমি।", "Radius 7 cm; area $= \\pi r^2 = \\frac{22}{7} \\times 49 = 154$ cm².")(v),
    trap: L("ব্যাসকে ব্যাসার্ধ ধরলে ৬১৬ আসে।", "Using the diameter as the radius gives 616.")(v),
  })),
];

/* ---------------- Higher maths 9–10 ---------------- */
const hm910: Item[] = [
  mq("hm910-01", "c910-higher-math-ch5-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`$x^2 - 5x + 6 = 0$ সমীকরণের মূলদ্বয়ের যোগফল কত?`, `What is the sum of the roots of $x^2 - 5x + 6 = 0$?`)(v), right: n(5), wrong: [n(6), n(-5), n(1)],
    explanation: L("মূলদ্বয় ২ ও ৩; যোগফল $-\\frac{b}{a} = 5$।", "The roots are 2 and 3; their sum is $-\\frac{b}{a} = 5$.")(v),
  }), ["dhaka", 2024]),
  mq("hm910-02", "c910-higher-math-ch7-t1", "medium", "formula", 2, (v, n) => ({
    stem: L(`$1 + \\frac{1}{2} + \\frac{1}{4} + \\dots$ অসীম ধারার যোগফল কত?`, `What is the sum of $1 + \\frac{1}{2} + \\frac{1}{4} + \\dots$?`)(v), right: n(2), wrong: [n(1), "$\\frac{3}{2}$", "$\\infty$"],
    explanation: L("গুণোত্তর ধারা, $a = 1$, $r = \\frac{1}{2}$; যোগফল $\\frac{a}{1-r} = 2$।", "Geometric series with $a = 1$, $r = \\frac{1}{2}$; sum $\\frac{a}{1-r} = 2$.")(v),
  })),
  mq("hm910-03", "c910-higher-math-ch8-t1", "easy", "memory", 1, (v) => ({
    stem: L("$\\pi$ রেডিয়ান = কত ডিগ্রি?", "$\\pi$ radians = how many degrees?")(v), right: "$180^\\circ$", wrong: ["$90^\\circ$", "$360^\\circ$", "$57.3^\\circ$"],
    explanation: L("$\\pi^c = 180^\\circ$; ১ রেডিয়ান প্রায় $57.3^\\circ$।", "$\\pi^c = 180^\\circ$; one radian is about $57.3^\\circ$.")(v),
  })),
  mq("hm910-04", "c910-higher-math-ch10-t1", "medium", "formula", 3, (v, n) => ({
    stem: L(`$(1 + x)^5$ এর বিস্তৃতিতে $x^2$ এর সহগ কত?`, `What is the coefficient of $x^2$ in $(1 + x)^5$?`)(v), right: n(10), wrong: [n(5), n(20), n(25)],
    explanation: L("$\\binom{5}{2} = \\frac{5 \\times 4}{2} = 10$।", "$\\binom{5}{2} = \\frac{5 \\times 4}{2} = 10$.")(v),
  })),
  mq("hm910-05", "c910-higher-math-ch11-t1", "easy", "formula", 0, (v, n) => ({
    stem: L(`$(1, 2)$ ও $(4, 6)$ বিন্দুদ্বয়ের দূরত্ব কত?`, `What is the distance between $(1, 2)$ and $(4, 6)$?`)(v), right: n(5), wrong: [n(7), n(25), "$\\sqrt{7}$"],
    explanation: L("$\\sqrt{(4-1)^2 + (6-2)^2} = \\sqrt{9 + 16} = 5$।", "$\\sqrt{(4-1)^2 + (6-2)^2} = \\sqrt{9 + 16} = 5$.")(v),
  })),
  mq("hm910-06", "c910-higher-math-ch14-t1", "easy", "formula", 2, (v) => ({
    stem: L("একটি নিরপেক্ষ ছক্কা একবার নিক্ষেপ করলে জোড় সংখ্যা ওঠার সম্ভাবনা কত?", "A fair die is rolled once. What is the probability of an even number?")(v), right: "$\\frac{1}{2}$", wrong: ["$\\frac{1}{3}$", "$\\frac{1}{6}$", "$\\frac{2}{3}$"],
    explanation: L("জোড় সংখ্যা ২, ৪, ৬: তিনটি; সম্ভাবনা $\\frac{3}{6} = \\frac{1}{2}$।", "Even outcomes 2, 4, 6: three of six; probability $\\frac{3}{6} = \\frac{1}{2}$.")(v),
  })),
  mq("hm910-07", "c910-higher-math-ch12-t1", "easy", "formula", 1, (v, n) => ({
    stem: L(`$\\vec{a} = 3\\hat{i} + 4\\hat{j}$ হলে $|\\vec{a}|$ = কত?`, `If $\\vec{a} = 3\\hat{i} + 4\\hat{j}$, what is $|\\vec{a}|$?`)(v), right: n(5), wrong: [n(7), n(25), n(1)],
    explanation: L("$|\\vec{a}| = \\sqrt{3^2 + 4^2} = 5$।", "$|\\vec{a}| = \\sqrt{3^2 + 4^2} = 5$.")(v),
  })),
];

/* ---------------- Higher maths 11–12 ---------------- */
const hmHsc: Item[] = [
  mq("hmh-01", "hsc-higher-math-ch1-t1", "easy", "formula", 3, (v, n) => ({
    stem: L(`$\\begin{vmatrix} 3 & 2 \\\\ 1 & 4 \\end{vmatrix}$ এর মান কত?`, `What is $\\begin{vmatrix} 3 & 2 \\\\ 1 & 4 \\end{vmatrix}$?`)(v), right: n(10), wrong: [n(14), n(2), n(-10)],
    explanation: L("$3 \\times 4 - 2 \\times 1 = 10$।", "$3 \\times 4 - 2 \\times 1 = 10$.")(v),
  })),
  mq("hmh-02", "hsc-higher-math-ch2-t1", "medium", "formula", 0, (v, n) => ({
    stem: L(`$\\vec{a} = 2\\hat{i} + 3\\hat{j}$ ও $\\vec{b} = 4\\hat{i} - \\hat{j}$ হলে $\\vec{a} \\cdot \\vec{b}$ = কত?`, `If $\\vec{a} = 2\\hat{i} + 3\\hat{j}$ and $\\vec{b} = 4\\hat{i} - \\hat{j}$, what is $\\vec{a} \\cdot \\vec{b}$?`)(v), right: n(5), wrong: [n(11), n(8), n(-3)],
    explanation: L("$2 \\times 4 + 3 \\times (-1) = 8 - 3 = 5$।", "$2 \\times 4 + 3 \\times (-1) = 8 - 3 = 5$.")(v),
  })),
  mq("hmh-03", "hsc-higher-math-ch3-t1", "easy", "formula", 2, (v, n) => ({
    stem: L(`$(1, 2)$ ও $(3, 8)$ বিন্দুগামী রেখার ঢাল কত?`, `What is the slope of the line through $(1, 2)$ and $(3, 8)$?`)(v), right: n(3), wrong: ["$\\frac{1}{3}$", n(5), n(6)],
    explanation: L("ঢাল $= \\frac{8 - 2}{3 - 1} = 3$।", "Slope $= \\frac{8 - 2}{3 - 1} = 3$.")(v),
  })),
  mq("hmh-04", "hsc-higher-math-ch4-t1", "medium", "formula", 1, (v, n) => ({
    stem: L(`$x^2 + y^2 - 4x + 6y - 3 = 0$ বৃত্তের ব্যাসার্ধ কত?`, `What is the radius of $x^2 + y^2 - 4x + 6y - 3 = 0$?`)(v), right: n(4), wrong: [n(3), n(16), "$\\sqrt{10}$"],
    explanation: L("কেন্দ্র $(2, -3)$; $r = \\sqrt{4 + 9 + 3} = 4$।", "Centre $(2, -3)$; $r = \\sqrt{4 + 9 + 3} = 4$.")(v),
  })),
  mq("hmh-05", "hsc-higher-math-ch5-t1", "medium", "formula", 3, (v, n) => ({
    stem: L(`$^5P_2$ = কত?`, `$^5P_2$ = ?`)(v), right: n(20), wrong: [n(10), n(25), n(60)],
    explanation: L("$^5P_2 = \\frac{5!}{3!} = 5 \\times 4 = 20$; $^5C_2 = 10$।", "$^5P_2 = \\frac{5!}{3!} = 5 \\times 4 = 20$; $^5C_2 = 10$.")(v),
  })),
  mq("hmh-06", "hsc-higher-math-ch7-t1", "easy", "formula", 0, (v) => ({
    stem: L("$\\frac{d}{dx}(x^3)$ = কত?", "$\\frac{d}{dx}(x^3)$ = ?")(v), right: "$3x^2$", wrong: ["$x^2$", "$3x^3$", "$\\frac{x^4}{4}$"],
    explanation: L("$\\frac{d}{dx}(x^n) = nx^{n-1}$, তাই $3x^2$।", "$\\frac{d}{dx}(x^n) = nx^{n-1}$, so $3x^2$.")(v),
  })),
  mq("hmh-07", "hsc-higher-math-ch8-t1", "easy", "formula", 2, (v) => ({
    stem: L("$\\int x^2\\, dx$ = কত?", "$\\int x^2\\, dx$ = ?")(v), right: "$\\frac{x^3}{3} + c$", wrong: ["$2x + c$", "$x^3 + c$", "$\\frac{x^2}{2} + c$"],
    explanation: L("$\\int x^n dx = \\frac{x^{n+1}}{n+1} + c$।", "$\\int x^n dx = \\frac{x^{n+1}}{n+1} + c$.")(v),
  })),
  mq("hmh-08", "hsc-higher-math-ch6-t1", "easy", "memory", 1, (v) => ({
    stem: L("$\\tan 60^\\circ$ এর মান কত?", "What is $\\tan 60^\\circ$?")(v), right: "$\\sqrt{3}$", wrong: ["$\\frac{1}{\\sqrt{3}}$", "$1$", "$\\frac{\\sqrt{3}}{2}$"],
    explanation: L("$\\tan 60^\\circ = \\frac{\\sin 60^\\circ}{\\cos 60^\\circ} = \\sqrt{3}$।", "$\\tan 60^\\circ = \\frac{\\sin 60^\\circ}{\\cos 60^\\circ} = \\sqrt{3}$.")(v),
  })),
];

export const MATH_QUESTIONS = bilingual([...c5, ...c6, ...c7, ...c8, ...c910, ...hm910, ...hmHsc]);
