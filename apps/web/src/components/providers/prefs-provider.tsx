"use client";

import { createContext, useCallback, useContext, useMemo, useOptimistic, useTransition } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import type { Locale } from "@plusmcq/contracts";
import type { UiPrefs } from "@/i18n/config";
import { setLocale as setLocaleAction, updatePrefs } from "@/i18n/actions";
import { createFormatter, type Formatter } from "@/lib/format";

interface PrefsContextValue {
  prefs: UiPrefs;
  locale: Locale;
  fmt: Formatter;
  pending: boolean;
  setPrefs: (patch: Partial<UiPrefs>) => void;
  setLocale: (locale: Locale) => void;
}

const PrefsContext = createContext<PrefsContextValue | null>(null);

/** Applies a preference to <html> immediately so the change is felt before the server round trip. */
function applyToDocument(prefs: UiPrefs) {
  const root = document.documentElement;
  root.style.setProperty("--text-scale", String(prefs.textScale));
  root.dataset.dyslexia = String(prefs.dyslexia);
  root.dataset.reduceMotion = String(prefs.reduceMotion);
  root.dataset.dataSaver = String(prefs.dataSaver);
}

export function PrefsProvider({ initial, children }: { initial: UiPrefs; children: React.ReactNode }) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [prefs, setOptimistic] = useOptimistic(initial, (state: UiPrefs, patch: Partial<UiPrefs>) => ({ ...state, ...patch }));

  const setPrefs = useCallback(
    (patch: Partial<UiPrefs>) => {
      startTransition(async () => {
        setOptimistic(patch);
        applyToDocument({ ...prefs, ...patch });
        await updatePrefs(patch);
        router.refresh();
      });
    },
    [prefs, router, setOptimistic],
  );

  const setLocale = useCallback(
    (next: Locale) => {
      startTransition(async () => {
        await setLocaleAction(next);
        router.refresh();
      });
    },
    [router],
  );

  const fmt = useMemo(() => createFormatter(locale, prefs.digits), [locale, prefs.digits]);
  const value = useMemo(() => ({ prefs, locale, fmt, pending, setPrefs, setLocale }), [prefs, locale, fmt, pending, setPrefs, setLocale]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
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
