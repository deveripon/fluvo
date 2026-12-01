"use server";

import { api } from "@/services";

/** INS-03: look up a batch by the join code the coaching centre gave the student. */
export async function findBatchByCode(code: string) {
  const clean = code.trim();
  if (clean.length < 4 || clean.length > 16) return undefined;
  return api.account.findBatch(clean);
}
