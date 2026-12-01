/**
 * Unit tests for the pure question builder. The app has no test runner yet; these use node:test and
 * run with Node's type stripping, for example:
 *   node --experimental-strip-types --test src/features/vocab/drill/questions.test.ts
 * (with a resolver that maps "./questions" to the .ts file and "@/data/vocab/days.json" to the data).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { SentenceRef, VocabDay, WordRef } from "@/lib/vocab";
import { buildRound, findBlank, gradeTyped, matchSpeech, makeQuestion, ratingFor, seeded, wordItem, sentenceItem, kindsFor, type ChoiceQuestion, type ChipsQuestion, type Pool } from "./questions";

const days = JSON.parse(readFileSync(new URL("../../../data/vocab/days.json", import.meta.url), "utf8")) as VocabDay[];
const words: WordRef[] = days.flatMap((d, i) => d.words.map((w) => ({ ...w, dayId: d.id, dayNo: i + 1 })));
const sentences: SentenceRef[] = days.flatMap((d, i) => d.sentences.map((s) => ({ ...s, dayId: d.id, dayNo: i + 1 })));
const pool: Pool = { words, sentences };
const lower = (s: string) => s.toLowerCase();

test("every word has a blank in its example", () => {
  for (const w of words) assert.ok(findBlank(w), `${w.en}: ${w.example}`);
});

test("blank keeps case, endings and irregular forms", () => {
  const begin = words.find((w) => w.en === "begin");
  if (begin) assert.equal(findBlank(begin)?.match, "began");
  const fake = { en: "prioritize", example: "Prioritizing is hard.", forms: undefined };
  assert.equal(findBlank(fake)?.match, "Prioritizing");
  assert.equal(findBlank(fake)?.ending, "ing");
  assert.equal(findBlank({ en: "follow up", example: "She followed up on it.", forms: undefined })?.match, "followed up");
});

test("choice questions: four distinct options, answer exactly once, distractors from the same group", () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const w of words) {
      for (const kind of ["meaning", "blank", "listen"] as const) {
        const q = makeQuestion(wordItem(w), kind, pool, seeded(seed)) as ChoiceQuestion;
        assert.ok(q, `${w.en} ${kind}`);
        assert.equal(q.choices.length, 4);
        assert.equal(new Set(q.choices.map(lower)).size, 4, `duplicates in ${q.choices}`);
        const answer = kind === "meaning" ? w.bn : kind === "listen" ? w.en : q.answerText;
        assert.equal(q.choices.filter((c) => lower(c) === lower(answer)).length, 1);
        assert.equal(q.choices[q.answer], answer);
        if (kind === "meaning") {
          const groupOf = (bn: string) => words.find((x) => x.bn === bn)?.group;
          for (const c of q.choices) assert.equal(groupOf(c), w.group);
        }
      }
    }
  }
});

test("chips: build uses exactly the sentence's words, shuffled; translate adds two new words", () => {
  for (const s of sentences) {
    const b = makeQuestion(sentenceItem(s), "build", pool, seeded(3)) as ChipsQuestion;
    assert.deepEqual([...b.chips.map((c) => c.text)].sort(), [...b.target].sort());
    assert.notDeepEqual(b.chips.map((c) => c.text), b.target);
    const t = makeQuestion(sentenceItem(s), "translate", pool, seeded(3)) as ChipsQuestion;
    assert.equal(t.chips.length, t.target.length + 2);
    assert.equal(new Set(t.chips.map((c) => c.id)).size, t.chips.length);
  }
});

test("round: ten questions, no item twice in a row, kinds suit the items", () => {
  const items = words.slice(0, 50).map(wordItem);
  for (const kind of ["mix", "meaning", "blank", "type", "listen", "build", "translate", "speak"] as const) {
    const round = buildRound({ items, kind, pool, rng: seeded(7) });
    assert.equal(round.length, 10);
    assert.equal(new Set(round.map((q) => q.itemId)).size, 10);
    if (kind !== "mix") assert.ok(round.every((q) => q.kind === kind));
  }
  const mix = buildRound({ items, kind: "mix", pool, rng: seeded(9) });
  assert.ok(new Set(mix.map((q) => q.kind)).size >= 5);
  const few = buildRound({ items: items.slice(0, 3), kind: "mix", pool, rng: seeded(2) });
  assert.equal(few.length, 6);
  for (let i = 1; i < few.length; i++) assert.notEqual(few[i].itemId, few[i - 1].itemId);
  const sents = buildRound({ items: sentences.map(sentenceItem), kind: "meaning", pool, rng: seeded(1) });
  assert.ok(sents.every((q) => kindsFor(sentenceItem(sentences[0])).includes(q.kind)));
});

test("typing: case and spaces ignored, one typo is almost", () => {
  assert.equal(gradeTyped("  Clarify ", "clarify"), "correct");
  assert.equal(gradeTyped("followup", "follow up"), "correct");
  assert.equal(gradeTyped("clarfy", "clarify"), "almost");
  assert.equal(gradeTyped("calrify", "clarify"), "almost");
  assert.equal(gradeTyped("clrfy", "clarify"), "wrong");
  assert.equal(gradeTyped("lad", "led"), "wrong");
});

test("speech: forgiving word match", () => {
  const m = matchSpeech("i will get back to you by end of the day", "I'll get back to you by the end of the day.");
  assert.ok(m.pass);
  assert.equal(m.words[0].matched, true);
  assert.equal(matchSpeech("clarity", "clarify").pass, true);
  assert.equal(matchSpeech("hello", "deadline").pass, false);
});

test("ratings", () => {
  assert.equal(ratingFor("correct", false), 3);
  assert.equal(ratingFor("correct", true), 2);
  assert.equal(ratingFor("almost", false), 2);
  assert.equal(ratingFor("wrong", true), 1);
});
