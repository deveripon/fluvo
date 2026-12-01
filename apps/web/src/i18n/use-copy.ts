"use client";

import { useMemo } from "react";
import type { Bilingual } from "@plusmcq/contracts";
import { usePrefs } from "@/components/providers/prefs-provider";
import { pick, resolveCopy, type CopyDict, type ResolvedCopy } from "./copy";

export function useCopy<T extends CopyDict>(copy: T): ResolvedCopy<T> {
  const { locale } = usePrefs();
  return useMemo(() => resolveCopy(copy, locale), [copy, locale]);
}

/** Returns a picker for bilingual data values (subject names, badge rules…). */
export function useBi(): (value: Bilingual | undefined) => string {
  const { locale } = usePrefs();
  return useMemo(() => (value: Bilingual | undefined) => pick(value, locale), [locale]);
}
