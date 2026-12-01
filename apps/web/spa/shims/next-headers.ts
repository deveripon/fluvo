/**
 * next/headers for the static build. Cookies the app sets on the server (language, display
 * preferences) are kept in this browser's local storage instead.
 */
const PREFIX = "plusmcq-cookie:";
const listeners = new Set<() => void>();

function read(name: string) {
  try {
    return localStorage.getItem(PREFIX + name) ?? undefined;
  } catch {
    return undefined;
  }
}

const store = {
  get(name: string) {
    const value = read(name);
    return value === undefined ? undefined : { name, value };
  },
  getAll() {
    const out: { name: string; value: string }[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(PREFIX)) out.push({ name: key.slice(PREFIX.length), value: localStorage.getItem(key) ?? "" });
      }
    } catch {}
    return out;
  },
  has(name: string) {
    return read(name) !== undefined;
  },
  set(name: string, value: string) {
    try {
      localStorage.setItem(PREFIX + name, value);
    } catch {}
    listeners.forEach((l) => l());
    return store;
  },
  delete(name: string) {
    try {
      localStorage.removeItem(PREFIX + name);
    } catch {}
    listeners.forEach((l) => l());
    return store;
  },
};

export type CookieStore = typeof store;

export async function cookies() {
  return store;
}

export function cookieStore() {
  return store;
}

export function onCookieChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function headers() {
  return new Headers({ "user-agent": navigator.userAgent, "accept-language": navigator.language });
}

export async function draftMode() {
  return { isEnabled: false, enable() {}, disable() {} };
}
