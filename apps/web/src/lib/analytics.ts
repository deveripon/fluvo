/**
 * What: counts how Fluvoc is used (pages opened, practice finished, cards shared, installs) in
 * PostHog, without the learner's name, profile or saved progress.
 * Why: Ripon needs to see how many people use the app and how many come back each day and week
 * (Ripon, 2 Dec 2026: PostHog, US region). The posthog-js library is 55 to 130 KB, which is more
 * than the rest of a lesson page, so this small client sends PostHog's batch format itself.
 *
 * Events wait in a queue in localStorage and go out in batches through the app's own /api/ingest
 * address (a rewrite in next.config.ts), so they survive going offline and ad blockers that block
 * PostHog's domain. The service worker leaves /api/ alone, so it never caches them. Nothing is sent
 * during development, from the local renders the page's posts are made with, or from automated
 * browsers, and a learner can turn counting off in Me, which also clears the queue.
 */

/**
 * The project key of Fluvoc's PostHog project. It is a public key: it can only send events, never
 * read them, and PostHog's own snippet puts it in every page, so it lives in the code.
 */
const PROJECT_KEY = "phc_txbg2EuDAKDki4tKoEQS3FunAhfFcQnvgAc8SMQQx4La";
/** Same-origin path that next.config.ts rewrites to https://us.i.posthog.com/batch/. */
const ENDPOINT = "/api/ingest/batch";
const LIB = "fluvoc-web";

const ID_KEY = "fluvoc-aid";
const SESSION_KEY = "fluvoc-asess";
const QUEUE_KEY = "fluvoc-aq";
const OFF_KEY = "fluvoc-analytics-off";
/** PostHog's own rule: a session ends after 30 minutes without an event. */
const SESSION_IDLE_MS = 30 * 60 * 1000;
/** A phone that stays offline for weeks keeps its newest events, not an ever-growing list. */
const QUEUE_MAX = 300;
const FLUSH_DELAY_MS = 3000;
const BATCH_MAX = 50;

/** The events this app sends. Keep the list short: each one is a question Ripon asks. */
export type AnalyticsEvent =
  | { event: "practice_done"; props: { kind: string; questions: number; right: number; seconds: number } }
  | { event: "share_card"; props: { kind: string; size: "post" | "story"; how: "share" | "save" } }
  | { event: "study_progress"; props: { mode: string; cards: number } }
  | { event: "app_installed"; props?: Record<string, never> };

interface Queued {
  /** A UUID v7 per event, so an event sent twice (a beacon racing a fetch) is stored once. */
  uuid: string;
  event: string;
  properties: Record<string, unknown>;
  timestamp: string;
}

/** True where this build can reach PostHog through the rewrite; the one-page build swaps in a stub. */
export const ANALYTICS_AVAILABLE = true;

const OFF_EVENT = "fluvoc-analytics";

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = store()?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    store()?.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage only loses counts, never the app.
  }
}

/** A random v4 id; older phones without crypto.randomUUID build it from getRandomValues. */
function uuid4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** PostHog needs session ids in UUID v7 form: the time in milliseconds first, then random bits. */
function uuid7(ms: number): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  const t = BigInt(ms);
  for (let i = 0; i < 6; i++) b[i] = Number((t >> BigInt(8 * (5 - i))) & BigInt(0xff));
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Whether counting runs here at all: a real visitor on a deployed build, not a test or a render. */
function canRun(): boolean {
  if (typeof window === "undefined" || process.env.NODE_ENV !== "production") return false;
  if (navigator.webdriver) return false;
  const host = location.hostname;
  return !(host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host.endsWith(".local") || host.endsWith(".localhost"));
}

/** Whether the learner turned counting off in Me. */
export function isAnalyticsOff(): boolean {
  return store()?.getItem(OFF_KEY) === "1";
}

/** Turns counting off (and drops anything still waiting to go out) or back on. */
export function setAnalyticsOff(off: boolean) {
  try {
    if (off) {
      store()?.setItem(OFF_KEY, "1");
      store()?.removeItem(QUEUE_KEY);
    } else store()?.removeItem(OFF_KEY);
  } catch {
    // Without storage the choice lasts until the page closes.
  }
  window.dispatchEvent(new Event(OFF_EVENT));
}

/** Subscribes to the on and off switch, for useSyncExternalStore. */
export function subscribeAnalyticsOff(onChange: () => void) {
  window.addEventListener(OFF_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(OFF_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function distinctId(): string {
  let id = store()?.getItem(ID_KEY);
  if (!id) {
    id = uuid4();
    try {
      store()?.setItem(ID_KEY, id);
    } catch {
      // Without storage every visit counts as a new person; that is the honest fallback.
    }
  }
  return id;
}

function sessionId(now: number): string {
  const s = read<{ id: string; last: number } | null>(SESSION_KEY, null);
  const id = s && now - s.last < SESSION_IDLE_MS ? s.id : uuid7(now);
  write(SESSION_KEY, { id, last: now });
  return id;
}

/** Facebook, Messenger and Instagram open links in their own browsers, where many visitors arrive. */
function inApp(ua: string): string | undefined {
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return "facebook";
  if (/Messenger/i.test(ua)) return "messenger";
  if (/Instagram/i.test(ua)) return "instagram";
  return undefined;
}

/** The few device facts PostHog's own library adds, worked out the same simple way. */
function device() {
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Mac OS X/i.test(ua) ? "Mac OS X" : /Linux/i.test(ua) ? "Linux" : "Other";
  const browser = /SamsungBrowser/i.test(ua) ? "Samsung Internet" : /Edg\//i.test(ua) ? "Microsoft Edge" : /OPR\//i.test(ua) ? "Opera" : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /CriOS|Chrome/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "Other";
  const phone = /Mobi|Android|iPhone|iPod/i.test(ua);
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return {
    $os: os,
    $browser: browser,
    $device_type: phone ? "Mobile" : /iPad|Tablet/i.test(ua) ? "Tablet" : "Desktop",
    $screen_width: screen.width,
    $screen_height: screen.height,
    $viewport_width: innerWidth,
    $viewport_height: innerHeight,
    in_app: inApp(ua),
    installed: standalone,
    locale: document.documentElement.lang || undefined,
  };
}

/** Campaign tags on the address, so posts that carry them can be compared; fbclid marks a Facebook click. */
function campaign(url: URL) {
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]) {
    const v = url.searchParams.get(k);
    if (v) out[k] = v;
  }
  return out;
}

function referrer() {
  const r = document.referrer;
  if (!r) return { $referrer: "$direct", $referring_domain: "$direct" };
  try {
    return { $referrer: r, $referring_domain: new URL(r).hostname };
  } catch {
    return { $referrer: r, $referring_domain: "$direct" };
  }
}

let timer: ReturnType<typeof setTimeout> | null = null;
let sending = false;

function enqueue(event: string, extra: Record<string, unknown>) {
  if (!canRun() || isAnalyticsOff()) return;
  try {
    const now = Date.now();
    const url = new URL(location.href);
    const item: Queued = {
      uuid: uuid7(now),
      event,
      timestamp: new Date(now).toISOString(),
      properties: {
        distinct_id: distinctId(),
        $session_id: sessionId(now),
        $current_url: url.href,
        $host: url.host,
        $pathname: url.pathname,
        ...referrer(),
        ...campaign(url),
        ...device(),
        $lib: LIB,
        $lib_version: process.env.NEXT_PUBLIC_RELEASE ?? "web",
        ...extra,
      },
    };
    const queue = read<Queued[]>(QUEUE_KEY, []);
    queue.push(item);
    write(QUEUE_KEY, queue.slice(-QUEUE_MAX));
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void flush(), FLUSH_DELAY_MS);
  } catch {
    // Counting must never break a lesson.
  }
}

function body(batch: Queued[]) {
  return JSON.stringify({ api_key: PROJECT_KEY, batch, sent_at: new Date().toISOString() });
}

/** Sends what is waiting. Events leave the queue only once PostHog has taken them. */
async function flush() {
  timer = null;
  if (sending || !canRun() || isAnalyticsOff() || !navigator.onLine) return;
  const batch = read<Queued[]>(QUEUE_KEY, []).slice(0, BATCH_MAX);
  if (!batch.length) return;
  sending = true;
  try {
    const res = await fetch(ENDPOINT, { method: "POST", body: body(batch), headers: { "Content-Type": "application/json" }, keepalive: true });
    if (res.ok) {
      const rest = read<Queued[]>(QUEUE_KEY, []).slice(batch.length);
      write(QUEUE_KEY, rest);
      if (rest.length) timer = setTimeout(() => void flush(), 500);
    }
  } catch {
    // Offline or blocked: the events wait for the next try.
  } finally {
    sending = false;
  }
}

/** When the page is hidden there may be no next tick, so a beacon carries what is left. */
function flushOnHide() {
  // A fetch already on its way uses keepalive, so it finishes even as the page goes away.
  if (sending || document.visibilityState !== "hidden" || !canRun() || isAnalyticsOff()) return;
  const batch = read<Queued[]>(QUEUE_KEY, []).slice(0, BATCH_MAX);
  if (!batch.length || !navigator.sendBeacon) return;
  if (navigator.sendBeacon(ENDPOINT, new Blob([body(batch)], { type: "application/json" }))) write(QUEUE_KEY, read<Queued[]>(QUEUE_KEY, []).slice(batch.length));
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => void flush());
  document.addEventListener("visibilitychange", flushOnHide);
  window.addEventListener("appinstalled", () => track({ event: "app_installed" }));
}

/** Counts one page view; the Analytics provider calls it on every route change. */
export function trackPageview() {
  enqueue("$pageview", {});
}

/** Counts one of the app's own events. */
export function track(e: AnalyticsEvent) {
  enqueue(e.event, e.props ?? {});
}
