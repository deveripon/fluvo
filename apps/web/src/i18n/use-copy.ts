"use client";

import { useMemo } from "react";
import type { Bilingual, Locale } from "@plusmcq/contracts";
import { usePrefs } from "@/components/providers/prefs-provider";
import { pick, resolveCopy, type CopyDict, type ResolvedCopy } from "./copy";

/** Each dictionary is resolved once per language and shared by every component that uses it. */
const resolved = new WeakMap<CopyDict, Partial<Record<Locale, ResolvedCopy<CopyDict>>>>();

export function useCopy<T extends CopyDict>(copy: T): ResolvedCopy<T> {
  const { locale } = usePrefs();
  let byLocale = resolved.get(copy);
  if (!byLocale) {
    byLocale = {};
    resolved.set(copy, byLocale);
  }
  return (byLocale[locale] ??= resolveCopy(copy, locale)) as ResolvedCopy<T>;
}

/** Returns a picker for bilingual data values (subject names, badge rules…). */
export function useBi(): (value: Bilingual | undefined) => string {
  const { locale } = usePrefs();
  return useMemo(() => (value: Bilingual | undefined) => pick(value, locale), [locale]);
}
