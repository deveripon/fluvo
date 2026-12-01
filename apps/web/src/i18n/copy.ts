import type { Bilingual, Locale } from "@plusmcq/contracts";

/**
 * Feature copy lives next to the feature as bilingual pairs, so both languages are
 * written and reviewed together. `useCopy` (client) and `getCopy` (server) resolve it.
 */
export type CopyDict = Record<string, Bilingual>;
export type ResolvedCopy<T extends CopyDict> = { readonly [K in keyof T]: string };

export function defineCopy<const T extends CopyDict>(copy: T): T {
  return copy;
}

export function resolveCopy<T extends CopyDict>(copy: T, locale: Locale): ResolvedCopy<T> {
  const out = {} as Record<keyof T, string>;
  for (const key in copy) out[key] = copy[key][locale];
  return out;
}

/** Picks one language from a bilingual value. */
export function pick(value: Bilingual | undefined, locale: Locale): string {
  return value ? value[locale] : "";
}

/** Fills {name} placeholders. Numbers should be formatted by the caller. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));
}

/** Chooses a plural form. Bangla has no grammatical plural for counted nouns, so `bn` takes one form. */
export function plural(locale: Locale, n: number, forms: { one: string; other: string; bn: string }): string {
  if (locale === "bn") return forms.bn;
  return n === 1 ? forms.one : forms.other;
}
