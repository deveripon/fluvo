#!/usr/bin/env node
/**
 * Adds one day of words to apps/web/src/data/vocab/days.json.
 *
 *   node scripts/add-day.mjs new-words.json [--date YYYY-MM-DD] [--dry-run]
 *
 * The input is { words: [50 × { group, en, bn, example, exampleBn, emoji, forms? }],
 *                sentences: [10 × { en, bn, note, emoji }] }. Every emoji must be a file in public/3d.
 * Earlier days are never touched. The script refuses the day if anything is off, so a bad
 * batch can never reach the app: wrong count or mix, a word already taught, empty fields,
 * a verb without its three forms, or a date that already exists.
 *
 * The mix leans to daily life: 25 everyday words, 10 for speaking, 10 irregular verbs and 5 for
 * work. Ripon (10 Dec 2026) asked for the most-used words of everyday life, not only office and
 * tech words; the first seven days were 15 work, 15 speaking, 10 verbs and 10 everyday.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DAYS_FILE = resolve(ROOT, "apps/web/src/data/vocab/days.json");
const EMOJI_DIR = resolve(ROOT, "apps/web/public/3d");
const GROUPS = { everyday: 25, speaking: 10, verbs: 10, work: 5 };

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const dateArg = args[args.indexOf("--date") + 1];
const dhakaToday = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
const date = args.includes("--date") ? dateArg : dhakaToday;

const fail = (msg) => {
  console.error(`add-day: ${msg}`);
  process.exit(1);
};

if (!input) fail("usage: node scripts/add-day.mjs new-words.json [--date YYYY-MM-DD] [--dry-run]");
if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) fail(`bad date "${date}"`);

const days = JSON.parse(readFileSync(DAYS_FILE, "utf8"));
const batch = JSON.parse(readFileSync(resolve(process.cwd(), input), "utf8"));
const words = batch.words;
const sentences = batch.sentences;
const hasEmoji = (name) => typeof name === "string" && /^[a-z0-9-]+$/.test(name) && existsSync(resolve(EMOJI_DIR, `${name}.webp`));

if (days.some((d) => d.id === date)) fail(`day ${date} already exists`);
if (days.length && date <= days[days.length - 1].id) fail(`date ${date} is not after the last day ${days[days.length - 1].id}`);
if (!Array.isArray(words) || words.length !== 50) fail(`expected 50 words, got ${Array.isArray(words) ? words.length : "no array"}`);

const key = (s) => s.toLowerCase().replace(/[^a-z ]/g, "").trim();
const taught = new Set(days.flatMap((d) => d.words.map((w) => key(w.en))));
const seen = new Set();
const counts = { everyday: 0, speaking: 0, verbs: 0, work: 0 };

words.forEach((w, i) => {
  const at = `word ${i + 1} (${w?.en ?? "?"})`;
  if (!(w.group in GROUPS)) fail(`${at}: unknown group "${w.group}"`);
  for (const f of ["en", "bn", "example", "exampleBn"]) if (typeof w[f] !== "string" || !w[f].trim()) fail(`${at}: missing ${f}`);
  if (!/[\u0980-\u09FF]/.test(w.bn) || !/[\u0980-\u09FF]/.test(w.exampleBn)) fail(`${at}: Bangla text has no Bangla script`);
  if (!hasEmoji(w.emoji)) fail(`${at}: emoji "${w.emoji}" is not a 3D image in public/3d`);
  if (w.group === "verbs" && !/^\S+ – \S+ – \S+$/.test(w.forms ?? "")) fail(`${at}: verbs need forms like "begin – began – begun"`);
  if (w.group !== "verbs" && w.forms) fail(`${at}: only verbs have forms`);
  if (taught.has(key(w.en))) fail(`${at}: already taught on an earlier day`);
  if (seen.has(key(w.en))) fail(`${at}: appears twice in this batch`);
  seen.add(key(w.en));
  counts[w.group] += 1;
});
for (const [g, n] of Object.entries(GROUPS)) if (counts[g] !== n) fail(`expected ${n} ${g} words, got ${counts[g]}`);

if (!Array.isArray(sentences) || sentences.length !== 10) fail(`expected 10 sentences, got ${Array.isArray(sentences) ? sentences.length : "none"}`);
const taughtSentences = new Set(days.flatMap((d) => (d.sentences ?? []).map((x) => key(x.en))));
sentences.forEach((x, i) => {
  const at = `sentence ${i + 1}`;
  for (const f of ["en", "bn", "note"]) if (typeof x[f] !== "string" || !x[f].trim()) fail(`${at}: missing ${f}`);
  if (!/[\u0980-\u09FF]/.test(x.bn)) fail(`${at}: Bangla meaning has no Bangla script`);
  if (!hasEmoji(x.emoji)) fail(`${at}: emoji "${x.emoji}" is not a 3D image in public/3d`);
  if (taughtSentences.has(key(x.en))) fail(`${at}: already taught on an earlier day`);
});

// Stable order (groups as listed above) and ids: date plus a two-digit index.
const ordered = Object.keys(GROUPS).flatMap((g) => words.filter((w) => w.group === g));
const day = {
  id: date,
  words: ordered.map((w, i) => ({ id: `${date}-${String(i + 1).padStart(2, "0")}`, group: w.group, en: w.en.trim(), bn: w.bn.trim(), example: w.example.trim(), exampleBn: w.exampleBn.trim(), emoji: w.emoji, ...(w.forms ? { forms: w.forms.trim() } : {}) })),
  sentences: sentences.map((x, i) => ({ id: `${date}-s${String(i + 1).padStart(2, "0")}`, en: x.en.trim(), bn: x.bn.trim(), note: x.note.trim(), emoji: x.emoji })),
};

if (dryRun) {
  console.log(`add-day: ${date} is valid (50 words, 10 sentences). Dry run, nothing written.`);
} else {
  writeFileSync(DAYS_FILE, JSON.stringify([...days, day], null, 1) + "\n");
  console.log(`add-day: added Day ${days.length + 1} (${date}), ${days.length + 1} days, ${(days.length + 1) * 50} words in total.`);
}
