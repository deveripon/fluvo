/*
 * What and why: makes a week's picture posts with the app's own share cards, each dated the day it
 * goes out (Ripon, 2 Dec 2026: two posts a day on the Fluvoc page). It opens the right screen in the
 * locally built app, taps Share as a learner would, and saves the 1080 x 1350 card in Bangla.
 *
 * Usage: node ops/social/cards.mjs weeks/2026-12-03/plan.json
 * Every plan entry with a `card` ({ kind, find }) is drawn; kind is idiom, word, mistake, verb,
 * phrase or tense, and find is the item's English text (the tense id for a tense).
 */
import fs from "node:fs";
import path from "node:path";
import { BASE, HERE, launch, OUT, readJson } from "./lib.mjs";

const planPath = process.argv[2];
if (!planPath) throw new Error("Pass a plan.json, for example weeks/2026-12-03/plan.json");
const plan = readJson(planPath);
const week = path.basename(path.dirname(path.resolve(HERE, planPath)));
const out = path.join(OUT, week);
fs.mkdirSync(out, { recursive: true });

// A fresh learner, so cards show no personal progress.
const seed = { state: { cards: {}, log: {}, settings: { bnFirst: false, autoSpeak: false, rate: 0.9, dailyGoal: 50, voice: "" }, profile: { name: "Fluvoc", avatarSeed: "fluvo", about: "", startedAt: "2026-12-01", target: { preset: "6m", words: 9100, by: "2027-06-02", setAt: "2026-12-01" }, morning: 8, evening: 18 }, records: { bestSession: 0, bestCombo: 0, grammarAnswered: 0, grammarCorrect: 0 }, lessons: {} }, version: 3 };

const b = await launch();
const results = [];
for (const post of plan.filter((x) => x.card)) {
  const { kind, find } = post.card;
  const [d, hm] = post.slot.split(" ");
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await ctx.addCookies([{ name: "plusmcq-locale", value: "bn", url: BASE }]);
  await ctx.addInitScript((s) => { if (!localStorage.getItem("fluvo-v1")) localStorage.setItem("fluvo-v1", JSON.stringify(s)); }, seed);
  // The card's date is the day it goes out.
  await ctx.clock.install({ time: new Date(`${d}T${hm}:00+06:00`) });
  const p = await ctx.newPage();
  const go = async (route) => { await p.goto(BASE + route, { waitUntil: "load" }); await p.clock.runFor(1500); await p.waitForTimeout(600); };
  const tapShare = (re) => p.getByRole("button", { name: re }).first().tap();
  try {
    if (kind === "idiom") {
      await go("/learn/idioms");
      await p.getByRole("searchbox").fill(find);
      await p.waitForTimeout(400);
      await tapShare(/বাগধারাটা শেয়ার/);
    } else if (kind === "word") {
      await go("/words");
      await p.getByRole("searchbox").fill(find);
      await p.waitForTimeout(500);
      await p.getByText(find, { exact: true }).first().tap();
      await p.waitForTimeout(600);
      await p.getByRole("dialog").getByRole("button", { name: /শব্দটা শেয়ার/ }).tap();
    } else if (kind === "mistake") {
      await go("/learn/mistakes");
      await p.getByText(find, { exact: true }).tap();
      await p.waitForTimeout(500);
      await tapShare(/ভুলটা শেয়ার/);
    } else if (kind === "verb") {
      await go("/learn/verbs");
      await p.getByRole("searchbox").fill(find);
      await p.waitForTimeout(400);
      await tapShare(new RegExp(`^${find} শেয়ার`));
    } else if (kind === "phrase") {
      await go("/learn/phrases");
      await p.locator("li", { hasText: find }).getByRole("button", { name: /বাক্যাংশটা শেয়ার/ }).tap();
    } else if (kind === "tense") {
      await go(`/learn/tenses/${find}`);
      await tapShare(/কালটা শেয়ার/);
    } else throw new Error(`Unknown card kind ${kind}`);
    await p.waitForFunction(() => [...document.querySelectorAll('[role="dialog"] img')].some((i) => i.complete && i.naturalHeight === 1350), null, { timeout: 15000 });
    const b64 = await p.locator('[role="dialog"] img[src^="blob:"]').last().evaluate(async (el) => {
      const buf = new Uint8Array(await (await (await fetch(el.src)).blob()).arrayBuffer());
      let s = "";
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(s);
    });
    const name = post.file ?? `${d}-${hm.replace(":", "")}-${kind}.png`;
    fs.writeFileSync(path.join(out, path.basename(name)), Buffer.from(b64, "base64"));
    results.push(`${post.slot} ${kind} ${find}: ok`);
  } catch (e) {
    results.push(`${post.slot} ${kind} ${find}: FAILED ${e.message.slice(0, 160)}`);
  }
  await ctx.close();
}
await b.close();
console.log(results.join("\n"));
console.log(`Saved in ${out}`);
