/*
 * What and why: checks the status each word or sentence shows on its day page, because the day
 * history (Ripon, 2 Dec 2026) depends on "skipped" and "new" splitting exactly at the day's end.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Card } from "@/lib/fsrs";
import { itemStatus, statusCounts } from "./stats";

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
