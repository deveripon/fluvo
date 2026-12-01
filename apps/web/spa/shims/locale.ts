import { useSyncExternalStore } from "react";
import type { Locale } from "@plusmcq/contracts";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { cookieStore, onCookieChange } from "./next-headers";

/** The interface language for the static build, read from the same "cookie" the server used. */
export function currentLocale(): Locale {
  const raw = cookieStore().get(LOCALE_COOKIE)?.value;
  return isLocale(raw) ? raw : defaultLocale;
}

export function useCurrentLocale() {
  return useSyncExternalStore(onCookieChange, currentLocale, currentLocale);
}
