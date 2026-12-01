/** Shared primitives. Every DTO the NestJS API returns is built from these. */

export type ID = string;
/** ISO 8601 date-time string, always UTC on the wire. */
export type ISODateTime = string;
/** ISO 8601 calendar date (YYYY-MM-DD). */
export type ISODate = string;

export type Locale = "bn" | "en";
export type DigitStyle = "bn" | "latn";

/** Text that exists in both interface languages. */
export interface Bilingual {
  bn: string;
  en: string;
}

/** Amount in poisha (1 taka = 100 poisha) to avoid floating-point money. */
export interface Money {
  amount: number;
  currency: "BDT";
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
  total?: number;
}

/** RFC 9457 problem details, the error shape of every API response. */
export interface Problem {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}

export type Tone = "brand" | "marigold" | "coral" | "lagoon" | "rose" | "neutral";
