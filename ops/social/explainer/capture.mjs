// Captures the real app screens the explainer shows, at the phone size it draws them.
// Usage: node ops/social/explainer/capture.mjs   (writes OUT/explainer/shots)
import fs from "node:fs";
import path from "node:path";
import { BASE, launch, OUT, REPO } from "../lib.mjs";
import { FPS, SCENES, scrollAt } from "./timeline.mjs";
const base = BASE;
const out = path.join(OUT, "explainer", "shots");
fs.mkdirSync(out, { recursive: true });
const days = JSON.parse(fs.readFileSync(path.join(REPO, "apps/web/src/data/vocab/days.json"), "utf8"));
const t = Date.now();
const ids = [...days[0].words.slice(0, 30).map((w) => w.id), ...days[1].words.slice(0, 12).map((w) => w.id), ...days[0].sentences.slice(0, 6).map((s) => s.id)];
const cards = Object.fromEntries(ids.map((id, i) => [id, { d: 5, s: i < 8 ? 25 : 2.4, reps: 2, lapses: 0, due: new Date(t + 86400e3).toISOString(), last: new Date(t).toISOString() }]));
const seed = { state: { cards, log: { "2026-11-26": { c: 30, n: 20, m: true }, "2026-11-27": { c: 41, n: 25, m: true }, "2026-11-28": { c: 22, n: 14, m: true }, "2026-11-29": { c: 35, n: 20, m: true }, "2026-11-30": { c: 46, n: 30, m: true }, "2026-12-01": { c: 52, n: 30, m: true, g: 6 }, "2026-12-02": { c: 38, n: 12, m: true, g: 4 } }, settings: { bnFirst: false, autoSpeak: false, rate: 0.9, dailyGoal: 50, voice: "" }, profile: { name: "Ripon", avatarSeed: "ripon", about: "Software Engineer", startedAt: "2026-11-26", target: { preset: "6m", words: 9100, by: "2027-06-02", setAt: "2026-11-26" }, morning: 8, evening: 18 }, records: { bestSession: 22, bestCombo: 9, grammarAnswered: 10, grammarCorrect: 8 }, lessons: { "2026-12-02": ["idiom"] } }, version: 3 };
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
await ctx.addCookies([{ name: "plusmcq-locale", value: "bn", url: base }]);
await ctx.addInitScript((s) => { if (!localStorage.getItem("fluvo-v1")) localStorage.setItem("fluvo-v1", JSON.stringify(s)); }, seed);
const p = await ctx.newPage();
const go = async (path) => { await p.goto(base + path, { waitUntil: "networkidle" }); await p.waitForTimeout(900); };
const shot = (name) => p.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 92 });
// A scroll sequence: a still every `step` pixels, so the video can glide between them smoothly.
const scrollSeq = async (name, sceneId) => {
  const sc = SCENES.find((x) => x.id === sceneId);
  const ys = [...new Set(Array.from({ length: Math.round((sc.end - sc.start) * FPS) + 1 }, (_, i) => scrollAt(sc, i / FPS)))];
  for (const [i, y] of ys.entries()) {
    await p.evaluate((v) => window.scrollTo(0, v), y);
    await p.waitForTimeout(i === 0 ? 400 : 90);
    await shot(`${name}-y${y}`);
  }
  return ys.length;
};
await go("/today");
const info = await p.evaluate(() => ({ html: document.documentElement.className, body: document.body.className, css: [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute("href")), anek: getComputedStyle(document.documentElement).getPropertyValue("--font-anek"), serif: getComputedStyle(document.documentElement).getPropertyValue("--font-paper-serif"), todayH: document.documentElement.scrollHeight }));
fs.writeFileSync(`${out}/info.json`, JSON.stringify(info, null, 1));
console.log("today stills", await scrollSeq("today", "words"));
await go("/study/day?day=2026-12-02");
await shot("study-front");
const art = p.locator("article").first();
const ab = await art.boundingBox();
fs.writeFileSync(`${out}/study.json`, JSON.stringify({ tap: { x: ab.x + ab.width / 2, y: ab.y + Math.min(ab.height, 700) / 2 } }));
await art.locator("div.cursor-pointer").first().tap({ position: { x: 60, y: 60 } });
await p.waitForTimeout(900);
await shot("study-back");
await go("/learn");
console.log("learn stills", await scrollSeq("learn", "grammar"));
await go("/learn/tenses");
await shot("tenses");
await go("/learn/idioms");
await shot("idioms");
await go("/practice");
await shot("practice");
await go("/drill/meaning?from=day&day=2026-12-01");
await shot("drill-q");
const byEn = new Map(days.flatMap((d) => d.words).map((w) => [w.en, w.bn]));
const radio = p.getByRole("radio");
const heading = (await p.locator("main").innerText()).split("\n").map((x) => x.trim()).find((x) => byEn.has(x));
const answer = byEn.get(heading);
let pick = 0;
for (let i = 0; i < (await radio.count()); i++) if ((await radio.nth(i).innerText()).includes(answer)) pick = i;
const box = await radio.nth(pick).boundingBox();
const check = p.getByRole("button", { name: /মিলিয়ে দেখো|Check/ });
fs.writeFileSync(`${out}/drill.json`, JSON.stringify({ word: heading, answer, pick: { x: box.x + box.width / 2, y: box.y + box.height / 2 }, check: await check.boundingBox() }));
await radio.nth(pick).tap(); await p.waitForTimeout(300); await shot("drill-picked");
await check.tap(); await p.waitForTimeout(900); await shot("drill-checked");
await go("/me");
await shot("me");
console.log(JSON.stringify(info, null, 1));
await b.close();
