/**
 * Unit tests for the profile and target rules: presets, custom limits, progress against the target
 * and reading a profile from a backup. Run with node:test and type stripping.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { addMonths, cleanProfileText, customTargetError, daysBetween, hourLabel, parseProfile, presetTarget, seedFor, sessionLabel, targetProgress, type VocabProfile } from "./profile";

test("months are added on the calendar and clamped to the month's end", () => {
  assert.equal(addMonths("2026-12-01", 1), "2027-01-01");
  assert.equal(addMonths("2026-12-01", 3), "2027-03-01");
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
});

test("a preset target is the new words a day over the months", () => {
  const t = presetTarget("1m", "2026-12-01", 50);
  assert.equal(t.by, "2027-01-01");
  assert.equal(t.words, 31 * 50);
  assert.equal(t.setAt, "2026-12-01");
  assert.equal(presetTarget("6m", "2026-12-01", 50).words, daysBetween("2026-12-01", "2027-06-01") * 50);
});

test("custom targets stay inside the limits", () => {
  assert.equal(customTargetError(1000, "2027-03-01", "2026-12-01"), null);
  assert.equal(customTargetError(10, "2027-03-01", "2026-12-01"), "words");
  assert.equal(customTargetError(1000.5, "2027-03-01", "2026-12-01"), "words");
  assert.equal(customTargetError(1000, "2026-12-01", "2026-12-01"), "date");
  assert.equal(customTargetError(1000, "2029-12-01", "2026-12-01"), "date");
  assert.equal(customTargetError(1000, "not-a-date", "2026-12-01"), "date");
});

test("progress compares learned words with a steady pace", () => {
  const t = { preset: "custom" as const, words: 300, by: "2026-12-31", setAt: "2026-12-01" };
  const start = targetProgress(t, 0, "2026-12-01");
  assert.equal(start.status, "on-track");
  assert.equal(start.daysLeft, 30);
  assert.equal(start.perDay, 10);

  assert.equal(targetProgress(t, 150, "2026-12-16").status, "on-track");
  assert.equal(targetProgress(t, 60, "2026-12-16").status, "behind");
  assert.equal(targetProgress(t, 250, "2026-12-16").status, "ahead");
  assert.equal(targetProgress(t, 300, "2026-12-20").status, "done");
  assert.equal(targetProgress(t, 200, "2027-01-02").status, "ended");
  assert.equal(targetProgress(t, 400, "2026-12-20").ratio, 1);
});

test("profile text is trimmed and an empty name is refused", () => {
  assert.deepEqual(cleanProfileText("  Ripon   Hussain ", "  builds   web apps "), { name: "Ripon Hussain", about: "builds web apps" });
  assert.equal(cleanProfileText("   ", "x"), null);
  assert.equal(cleanProfileText("x".repeat(80), "")!.name.length, 40);
});

test("portrait seeds come from the name and change with the counter", () => {
  assert.equal(seedFor("Ripon Hussain"), "ripon-hussain");
  assert.equal(seedFor("Ripon", 2), "ripon-2");
  assert.equal(seedFor("  "), "fluvo");
});

test("a profile from a backup is checked field by field", () => {
  const good: VocabProfile = {
    name: "Ripon",
    avatarSeed: "ripon",
    about: "",
    startedAt: "2026-12-01",
    target: { preset: "3m", words: 4500, by: "2027-03-01", setAt: "2026-12-01" },
    morning: 8,
    evening: 18,
  };
  assert.deepEqual(parseProfile(good), good);
  assert.equal(parseProfile({ ...good, name: "" }), null);
  assert.equal(parseProfile({ ...good, morning: 25 }), null);
  assert.equal(parseProfile({ ...good, target: { ...good.target, words: 5 } }), null);
  assert.equal(parseProfile({ ...good, target: { ...good.target, preset: "2y" } }), null);
  assert.equal(parseProfile("ripon"), null);
});

test("clock labels are the same text on every engine", () => {
  assert.equal(hourLabel(18, "en"), "6 PM");
  assert.equal(hourLabel(0, "en"), "12 AM");
  assert.equal(hourLabel(12, "en"), "12 PM");
  assert.equal(sessionLabel(8, "en"), "8–9 AM");
  assert.equal(sessionLabel(11, "en"), "11 AM–12 PM");
  assert.equal(sessionLabel(23, "en"), "11 PM–12 AM");
  assert.equal(sessionLabel(8, "bn"), "সকাল ৮–৯টা");
  assert.equal(hourLabel(18, "bn"), "সন্ধ্যা ৬টা");
});
