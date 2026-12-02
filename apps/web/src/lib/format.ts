import type { DigitStyle, Locale } from "@plusmcq/contracts";

/**
 * One formatter for numbers, money, dates and durations.
 * Bangla digits use the "beng" numbering system; Latin digits keep South Asian grouping (1,00,000).
 */
export interface Formatter {
  locale: Locale;
  digits: DigitStyle;
  num: (n: number, opts?: Intl.NumberFormatOptions) => string;
  pct: (ratio: number, fractionDigits?: number) => string;
  taka: (amount: number) => string;
  compact: (n: number) => string;
  date: (d: Date | string | number, opts?: Intl.DateTimeFormatOptions) => string;
  time: (d: Date | string | number) => string;
  relative: (d: Date | string | number, now?: Date) => string;
  duration: (seconds: number) => string;
  clock: (seconds: number) => string;
  ordinal: (n: number) => string;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * Intl formatters are slow to build and screens format hundreds of numbers and dates, so each
 * formatter is built once per options and reused (Ripon, 2 Dec 2026: every navigation within
 * 100 ms; building them on every call was a large share of each screen's render time).
 */
function cached<T>(build: (opts: object | undefined) => T) {
  const cache = new Map<string, T>();
  return (opts?: object) => {
    const key = opts ? JSON.stringify(opts) : "";
    let f = cache.get(key);
    if (!f) {
      f = build(opts);
      cache.set(key, f);
    }
    return f;
  };
}

export function createFormatter(locale: Locale, digits: DigitStyle): Formatter {
  const tag = (locale === "bn" ? "bn-BD" : "en-IN") + (digits === "bn" ? "-u-nu-beng" : "-u-nu-latn");
  const nf = cached((opts) => new Intl.NumberFormat(tag, opts as Intl.NumberFormatOptions | undefined)) as (opts?: Intl.NumberFormatOptions) => Intl.NumberFormat;
  const df = cached((opts) => new Intl.DateTimeFormat(tag, { timeZone: "Asia/Dhaka", ...(opts as Intl.DateTimeFormatOptions) })) as (opts?: Intl.DateTimeFormatOptions) => Intl.DateTimeFormat;
  const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
  const fixDigits = (s: string) => (digits === "bn" ? toBnDigits(s) : s);

  const num = (n: number, opts?: Intl.NumberFormatOptions) => nf(opts).format(n);
  const pct = (ratio: number, fractionDigits = 0) =>
    nf({ style: "percent", maximumFractionDigits: fractionDigits, minimumFractionDigits: 0 }).format(ratio);
  const taka = (amount: number) => `৳${nf({ maximumFractionDigits: 0 }).format(amount)}`;
  const compact = (n: number) => {
    if (n < 1000) return num(n);
    if (locale === "bn") {
      if (n >= 1_00_000) return `${num(Math.round((n / 1_00_000) * 10) / 10)} লাখ`;
      return `${num(Math.round((n / 1000) * 10) / 10)} হাজার`;
    }
    if (n >= 1_00_000) return `${num(Math.round((n / 1_00_000) * 10) / 10)} lakh`;
    return `${num(Math.round((n / 1000) * 10) / 10)}k`;
  };
  const date = (d: Date | string | number, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
    df(opts).format(new Date(d));
  const time = (d: Date | string | number) => df({ hour: "numeric", minute: "2-digit" }).format(new Date(d));
  const relative = (d: Date | string | number, now = new Date()) => {
    const diff = (new Date(d).getTime() - now.getTime()) / 1000;
    const abs = Math.abs(diff);
    if (abs < 60) return rtf.format(Math.round(diff), "second");
    if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
    if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
    return date(d, { day: "numeric", month: "short", year: "numeric" });
  };
  const duration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const h = Math.floor(m / 60);
    if (locale === "bn") {
      if (h > 0) return `${num(h)} ঘণ্টা ${num(m % 60)} মিনিট`;
      if (m > 0) return `${num(m)} মিনিট`;
      return `${num(Math.max(0, Math.round(seconds)))} সেকেন্ড`;
    }
    if (h > 0) return `${num(h)} h ${num(m % 60)} min`;
    if (m > 0) return `${num(m)} min`;
    return `${num(Math.max(0, Math.round(seconds)))} s`;
  };
  const clock = (seconds: number) => {
    const s = Math.max(0, Math.floor(seconds));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return fixDigits(`${mm}:${ss}`);
  };
  const ordinal = (n: number) => {
    if (locale === "bn") return `${num(n)}তম`;
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return `${num(n)}${s[(v - 20) % 10] || s[v] || s[0]}`;
  };

  return { locale, digits, num, pct, taka, compact, date, time, relative, duration, clock, ordinal };
}

/** Option labels: ক খ গ ঘ on the Bangla version, A B C D on the English version. */
export function optionLabel(index: number, version: "bn" | "en"): string {
  return version === "bn" ? ["ক", "খ", "গ", "ঘ"][index] : ["A", "B", "C", "D"][index];
}

/** Statement numerals used by multiple-completion questions. */
export function romanLabel(index: number): string {
  return ["i", "ii", "iii", "iv"][index];
}
