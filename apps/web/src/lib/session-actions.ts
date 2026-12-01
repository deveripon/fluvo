"use server";

import { cookies } from "next/headers";
import { parseSession, serializeSession, SESSION_COOKIE, type AppSession } from "./session";

const NINETY_DAYS = 60 * 60 * 24 * 90;

/** Saves who is signed in so server-rendered screens follow the account (ACC-03: 90-day sessions). */
export async function saveSession(session: AppSession) {
  const checked = parseSession(serializeSession(session));
  if (!checked) return;
  const store = await cookies();
  store.set(SESSION_COOKIE, serializeSession(checked), { path: "/", maxAge: NINETY_DAYS, sameSite: "lax" });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
