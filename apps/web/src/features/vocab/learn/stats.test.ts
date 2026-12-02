/*
 * What and why: checks the status each word or sentence shows on its day page, because the day
 * history (Ripon, 2 Dec 2026) depends on "skipped" and "new" splitting exactly at the day's end.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Card } from "@/lib/fsrs";
import { dayItemIds, dayProgress, itemStatus, statusCounts } from "./stats";

const card = (s: number, lapses = 0): Card => ({ s, d: 5, reps: 1, lapses, due: "2026-12-05T00:00:00.000Z", last: "2026-12-02T00:00:00.000Z" });

test("an item never studied is new on its own day and skipped after it", () => {
  assert.equal(itemStatus(undefined, "2026-12-02", "2026-12-02"), "new");
  assert.equal(itemStatus(undefined, "2026-12-01", "2026-12-02"), "skipped");
});

test("a studied item is learned, hard after a recent miss, and mastered from three weeks", () => {
  assert.equal(itemStatus(card(2.4), "2026-12-01", "2026-12-02"), "learned");
  assert.equal(itemStatus(card(1.1, 1), "2026-12-01", "2026-12-02"), "hard");
  assert.equal(itemStatus(card(8, 1), "2026-12-01", "2026-12-02"), "learned");
  assert.equal(itemStatus(card(21), "2026-12-01", "2026-12-02"), "mastered");
});

test("status counts add up to the items given", () => {
  const counts = statusCounts(["a", "b", "c"], { a: card(3), b: card(1, 2) }, "2026-12-01", "2026-12-02");
  assert.deepEqual(counts, { learned: 1, hard: 1, mastered: 0, skipped: 1, new: 0 });
});

test("a skipped item learned on a later day shows as learned on its own day", () => {
  assert.equal(itemStatus(undefined, "2026-11-30", "2026-12-02"), "skipped");
  assert.equal(itemStatus(card(0.5), "2026-11-30", "2026-12-02"), "learned");
});

test("a day is complete only once every word and sentence of it is learned", () => {
  const ids = dayItemIds("2026-12-01");
  assert.ok(ids.length > 50, "the day has words and sentences");
  assert.deepEqual(dayProgress("2026-12-01", {}), { total: ids.length, learned: 0, complete: false });
  const allButOne = Object.fromEntries(ids.slice(1).map((id) => [id, card(1)]));
  assert.equal(dayProgress("2026-12-01", allButOne).complete, false);
  const all = { ...allButOne, [ids[0]]: card(1) };
  assert.deepEqual(dayProgress("2026-12-01", all), { total: ids.length, learned: ids.length, complete: true });
});
