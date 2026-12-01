/**
 * Unit tests for the grammar game builder. They use node:test and run with Node's type stripping
 * and a resolver for the "@/" paths, the same way as drill/questions.test.ts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { GrammarContent } from "./quiz";
import { GRAMMAR_GAMES, makeGrammarSet, regularised } from "./quiz";

const g = JSON.parse(readFileSync(new URL("../../../data/vocab/grammar.json", import.meta.url), "utf8"));
const mistakes = JSON.parse(readFileSync(new URL("../../../data/vocab/mistakes.json", import.meta.url), "utf8"));
const content: GrammarContent = { tenses: g.tenses, verbs: g.irregularVerbs, idioms: g.idioms, mistakes };

/** A fixed generator, so failures can be replayed. */
function rngFrom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("every game makes a full set with one right answer among unique choices", () => {
  for (const game of GRAMMAR_GAMES) {
    for (let seed = 1; seed <= 40; seed++) {
      const set = makeGrammarSet(game, content, rngFrom(seed), seed);
      assert.equal(set.length, 10, game);
      for (const q of set) {
        assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${game}: answer index`);
        assert.equal(new Set(q.choices.map((x) => x.toLowerCase())).size, q.choices.length, `${game}: repeated choice in ${q.choices.join(" | ")}`);
        assert.ok(q.choices.length >= (game === "mistakes" ? 2 : 4), `${game}: too few choices`);
      }
    }
  }
});

test("keys are unique across sets of one session", () => {
  const keys = new Set<string>();
  for (let set = 0; set < 5; set++) for (const q of makeGrammarSet("tense", content, rngFrom(set + 9), set)) keys.add(q.key);
  assert.equal(keys.size, 50);
});

test("a verb question never offers another right form as wrong", () => {
  const byBase = new Map(content.verbs.map((v) => [v.base, v]));
  for (let seed = 1; seed <= 200; seed++) {
    for (const q of makeGrammarSet("verbs", content, rngFrom(seed), seed)) {
      const v = byBase.get(q.prompt)!;
      const right = new Set((q.ask === "askPast" ? v.past : v.participle).split("/"));
      q.choices.forEach((choice, i) => {
        if (i === q.answer) return;
        assert.ok(!choice.split("/").some((x) => right.has(x)), `${v.base}: "${choice}" is also right`);
      });
    }
  }
});

test("the regular-looking wrong form follows English spelling", () => {
  assert.equal(regularised("begin"), "begined");
  assert.equal(regularised("write"), "writed");
  assert.equal(regularised("fly"), "flied");
  assert.equal(regularised("pay"), "payed");
});

test("the tense question's answer is the tense its example comes from", () => {
  for (const q of makeGrammarSet("tense", content, rngFrom(3))) {
    const t = content.tenses.find((x) => x.name === q.choices[q.answer])!;
    assert.ok(t.examples.some((e) => e.en === q.prompt), q.prompt);
  }
});

test("the mistake question offers the wrong and the right sentence", () => {
  for (const q of makeGrammarSet("mistakes", content, rngFrom(5))) {
    const m = content.mistakes.find((x) => x.right === q.choices[q.answer])!;
    assert.ok(m, q.choices.join(" | "));
    assert.ok(q.choices.includes(m.wrong));
  }
});
