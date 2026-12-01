import "server-only";
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import type { Locale } from "@plusmcq/contracts";
import { parsePrefs, PREFS_COOKIE, type UiPrefs } from "./config";

/** Reads interface preferences for the current request. */
export async function getPrefs(): Promise<{ locale: Locale; prefs: UiPrefs }> {
  const locale = (await getLocale()) as Locale;
  const store = await cookies();
  return { locale, prefs: parsePrefs(store.get(PREFS_COOKIE)?.value, locale) };
}
