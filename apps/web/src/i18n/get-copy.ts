import "server-only";
import { getLocale } from "next-intl/server";
import type { Bilingual, Locale } from "@plusmcq/contracts";
import { pick, resolveCopy, type CopyDict, type ResolvedCopy } from "./copy";

export async function getCopy<T extends CopyDict>(copy: T): Promise<ResolvedCopy<T>> {
  return resolveCopy(copy, (await getLocale()) as Locale);
}

export async function getBi(): Promise<(value: Bilingual | undefined) => string> {
  const locale = (await getLocale()) as Locale;
  return (value) => pick(value, locale);
}
