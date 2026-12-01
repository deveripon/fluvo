/**
 * Hash-based location for the static build. Inside the app every URL is "#/path?query";
 * from outside, a shared link can only carry a plain token, so "#cms.review" opens /cms/review.
 */
export interface SpaLocation {
  pathname: string;
  search: string;
  /** Monotonic counter so a refresh re-runs the current route even when the URL is unchanged. */
  version: number;
  /** Transition types asked for by the link or router call that caused this navigation. */
  transitionTypes: string[];
}

type Listener = () => void;
const listeners = new Set<Listener>();
let pendingTypes: string[] = [];
let version = 0;

function parse(hash: string): Pick<SpaLocation, "pathname" | "search"> {
  let raw = hash.replace(/^#/, "");
  if (!raw) return { pathname: "/", search: "" };
  if (!raw.startsWith("/")) raw = "/" + raw.replace(/\./g, "/");
  const q = raw.indexOf("?");
  const pathname = (q === -1 ? raw : raw.slice(0, q)).replace(/\/+$/, "") || "/";
  return { pathname: safeDecode(pathname), search: q === -1 ? "" : raw.slice(q) };
}

function safeDecode(s: string) {
  try {
    return decodeURI(s);
  } catch {
    return s;
  }
}

let current: SpaLocation = { ...parse(typeof location === "undefined" ? "" : location.hash), version, transitionTypes: [] };

function emit() {
  current = { ...parse(location.hash), version: ++version, transitionTypes: pendingTypes };
  pendingTypes = [];
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") window.addEventListener("hashchange", emit);

export function getLocation() {
  return current;
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Turns an app href ("/today", "today?x=1", "#/today") into the hash form. */
export function toHash(href: string) {
  if (href.startsWith("#")) return href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
  const path = href.startsWith("/") ? href : `${current.pathname.replace(/\/[^/]*$/, "")}/${href}`;
  return "#" + path;
}

export function isAppHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

export function navigate(href: string, { replace = false, transitionTypes = [] as string[] } = {}) {
  const hash = toHash(href);
  if (!hash.startsWith("#")) {
    window.open(hash, "_blank", "noopener");
    return;
  }
  pendingTypes = transitionTypes;
  if (hash === location.hash) {
    emit();
    return;
  }
  if (replace) {
    history.replaceState(history.state, "", hash);
    emit();
  } else {
    location.hash = hash;
  }
}

export function refresh() {
  emit();
}
