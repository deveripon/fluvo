import type { DigitStyle, Locale } from "@plusmcq/contracts";

export const locales: Locale[] = ["bn", "en"];
export const defaultLocale: Locale = "en";

export const LOCALE_COOKIE = "plusmcq-locale";
export const PREFS_COOKIE = "plusmcq-prefs";

/** Interface preferences that change server-rendered markup, so they live in a cookie (no flash on load). */
export interface UiPrefs {
  digits: DigitStyle;
  textScale: number;
  dyslexia: boolean;
  reduceMotion: boolean;
  dataSaver: boolean;
}

export const defaultPrefs = (locale: Locale): UiPrefs => ({
  digits: locale === "bn" ? "bn" : "latn",
  textScale: 1,
  dyslexia: false,
  reduceMotion: false,
  dataSaver: false,
});

export function isLocale(value: unknown): value is Locale {
  return value === "bn" || value === "en";
}

export function parsePrefs(raw: string | undefined, locale: Locale): UiPrefs {
  const base = defaultPrefs(locale);
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<UiPrefs>;
    return {
      digits: parsed.digits === "bn" || parsed.digits === "latn" ? parsed.digits : base.digits,
      textScale: typeof parsed.textScale === "number" && parsed.textScale >= 0.85 && parsed.textScale <= 1.3 ? parsed.textScale : 1,
      dyslexia: Boolean(parsed.dyslexia),
      reduceMotion: Boolean(parsed.reduceMotion),
      dataSaver: Boolean(parsed.dataSaver),
    };
  } catch {
    return base;
  }
}
