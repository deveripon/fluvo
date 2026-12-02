"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { NextIntlClientProvider } from "next-intl";
import type { Locale } from "@plusmcq/contracts";
import type { UiPrefs } from "@/i18n/config";
import { clientPrefs } from "@/i18n/client-prefs";
import { createFormatter, type Formatter } from "@/lib/format";
import en from "../../../messages/en.json";
import bn from "../../../messages/bn.json";

const MESSAGES = { en, bn } as const;

interface PrefsContextValue {
  prefs: UiPrefs;
  locale: Locale;
  fmt: Formatter;
  /** Always false now that settings change on the phone; kept for callers that disable while saving. */
  pending: boolean;
  setPrefs: (patch: Partial<UiPrefs>) => void;
  setLocale: (locale: Locale) => void;
}

const PrefsContext = createContext<PrefsContextValue | null>(null);

/** Mirrors the display settings onto <html>, where CSS reads them. */
function applyToDocument(locale: Locale, prefs: UiPrefs) {
  const root = document.documentElement;
  root.lang = locale;
  root.style.setProperty("--text-scale", String(prefs.textScale));
  root.dataset.dyslexia = String(prefs.dyslexia);
  root.dataset.reduceMotion = String(prefs.reduceMotion);
  root.dataset.dataSaver = String(prefs.dataSaver);
}

/**
 * Language, digits and display settings for every screen. Pages are prebuilt, so the first paint
 * uses the built defaults and the phone's own settings apply straight after; a change applies at
 * once with no request to the server (Ripon, 2 Dec 2026: offline first, every tap within 100 ms).
 */
export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const { locale, prefs } = useSyncExternalStore(clientPrefs.subscribe, clientPrefs.get, clientPrefs.getBuilt);
  useEffect(() => applyToDocument(locale, prefs), [locale, prefs]);
  const setPrefs = useCallback((patch: Partial<UiPrefs>) => clientPrefs.setPrefs(patch), []);
  const setLocale = useCallback((next: Locale) => clientPrefs.setLocale(next), []);
  const fmt = useMemo(() => createFormatter(locale, prefs.digits), [locale, prefs.digits]);
  const value = useMemo(() => ({ prefs, locale, fmt, pending: false, setPrefs, setLocale }), [prefs, locale, fmt, setPrefs, setLocale]);
  return (
    <PrefsContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]} timeZone="Asia/Dhaka">
        {children}
      </NextIntlClientProvider>
    </PrefsContext.Provider>
  );
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return ctx;
}

/** Number, money and date formatting that follows the interface language and digit setting. */
export function useFormat(): Formatter {
  return usePrefs().fmt;
}
