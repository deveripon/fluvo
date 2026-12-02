/*
 * What and why: the interface language and display settings, read and written on the phone.
 * They used to be read from cookies on the server, which made every page render per request:
 * each tap waited for a round trip to the server (Ripon, 2 Dec 2026: every navigation within
 * 100 ms, offline first). Pages are now built once and served as files; these settings apply on
 * the phone instead. The same cookies are kept, so settings chosen before this change carry over.
 */
import type { Locale } from "@plusmcq/contracts";
import { defaultLocale, defaultPrefs, isLocale, LOCALE_COOKIE, parsePrefs, PREFS_COOKIE, type UiPrefs } from "./config";

export interface PrefsSnapshot {
  locale: Locale;
  prefs: UiPrefs;
}

const YEAR = 60 * 60 * 24 * 365;

/** What a prebuilt page is rendered with, before the phone's own settings apply. */
const BUILT: PrefsSnapshot = { locale: defaultLocale, prefs: defaultPrefs(defaultLocale) };

let current: PrefsSnapshot | null = null;
const listeners = new Set<() => void>();

function readCookie(name: string): string | undefined {
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  if (!hit) return undefined;
  try {
    return decodeURIComponent(hit.slice(name.length + 1));
  } catch {
    return undefined;
  }
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${YEAR}; samesite=lax`;
}

function read(): PrefsSnapshot {
  if (!current) {
    const raw = readCookie(LOCALE_COOKIE);
    const locale = isLocale(raw) ? raw : defaultLocale;
    current = { locale, prefs: parsePrefs(readCookie(PREFS_COOKIE), locale) };
  }
  return current;
}

function publish(next: PrefsSnapshot) {
  current = next;
  listeners.forEach((l) => l());
}

/** A store for useSyncExternalStore: the built defaults on the server and while hydrating, then the phone's. */
export const clientPrefs = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: read,
  getBuilt: () => BUILT,
  setLocale(locale: Locale) {
    if (!isLocale(locale)) return;
    const had = readCookie(PREFS_COOKIE) !== undefined;
    writeCookie(LOCALE_COOKIE, locale);
    const now = read();
    // Digits follow the interface language until the learner picks digits themselves.
    const prefs = had ? now.prefs : { ...now.prefs, digits: locale === "bn" ? ("bn" as const) : ("latn" as const) };
    if (!had) writeCookie(PREFS_COOKIE, JSON.stringify(prefs));
    publish({ locale, prefs });
  },
  setPrefs(patch: Partial<UiPrefs>) {
    const now = read();
    const prefs = { ...now.prefs, ...patch };
    writeCookie(PREFS_COOKIE, JSON.stringify(prefs));
    publish({ ...now, prefs });
  },
};

/**
 * Runs in <head> before the first paint, so text size and the accessibility switches are right
 * from the first frame instead of jumping after the app starts. Keep it tiny and dependency-free.
 */
export const PREFS_HEAD_SCRIPT = `(function(){try{var d=document.documentElement,c=document.cookie.split("; "),g=function(n){for(var i=0;i<c.length;i++)if(c[i].indexOf(n+"=")===0)return decodeURIComponent(c[i].slice(n.length+1))},l=g(${JSON.stringify(LOCALE_COOKIE)});if(l==="bn"||l==="en")d.lang=l;var p=JSON.parse(g(${JSON.stringify(PREFS_COOKIE)})||"{}");if(typeof p.textScale==="number"&&p.textScale>=0.85&&p.textScale<=1.3)d.style.setProperty("--text-scale",String(p.textScale));d.dataset.dyslexia=String(!!p.dyslexia);d.dataset.reduceMotion=String(!!p.reduceMotion);d.dataset.dataSaver=String(!!p.dataSaver)}catch(e){}})();`;
