"use server";

import { cookies } from "next/headers";
import type { Locale } from "@plusmcq/contracts";
import { isLocale, LOCALE_COOKIE, parsePrefs, PREFS_COOKIE, type UiPrefs } from "./config";

const YEAR = 60 * 60 * 24 * 365;

export async function setLocale(locale: Locale) {
  if (!isLocale(locale)) return;
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  const prefs = parsePrefs(store.get(PREFS_COOKIE)?.value, locale);
  // Digits follow the interface language unless the student picked otherwise.
  if (!store.get(PREFS_COOKIE)) {
    store.set(PREFS_COOKIE, JSON.stringify({ ...prefs, digits: locale === "bn" ? "bn" : "latn" }), { path: "/", maxAge: YEAR, sameSite: "lax" });
  }
}

export async function updatePrefs(patch: Partial<UiPrefs>) {
  const store = await cookies();
  const locale = isLocale(store.get(LOCALE_COOKIE)?.value) ? (store.get(LOCALE_COOKIE)!.value as Locale) : "bn";
  const next = { ...parsePrefs(store.get(PREFS_COOKIE)?.value, locale), ...patch };
  store.set(PREFS_COOKIE, JSON.stringify(next), { path: "/", maxAge: YEAR, sameSite: "lax" });
  return next;
}
