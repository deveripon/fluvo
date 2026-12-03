/*
 * What and why: finds out whether a newer release of Fluvoc is on the network. Pages open from the
 * phone first (public/sw.js), so a new day's words used to show only on the second open (Ripon,
 * 3 Dec 2026: "Day 3 content still not added"). The service worker does the fetching; this file is
 * the app's side of that conversation.
 */

/** The release the running app was built from, read from the tag every page carries. */
export function runningRelease(): string | null {
  return document.querySelector<HTMLMetaElement>('meta[name="fluvoc-release"]')?.content ?? null;
}

/**
 * What a check found: a newer release (the phone's saved pages already moved to it), the same
 * release, no connection, or no service worker to ask (a first visit, or the app store build).
 */
export type ReleaseCheck = "newer" | "same" | "offline" | "no-worker";

const ANSWER_WITHIN_MS = 10_000;

/**
 * Asks the service worker to fetch the page in view from the network and compare its release with
 * the running one. On a newer release the worker moves its saved pages to it before answering, so
 * a reload shows it at once. With `keepFresh` the network copy is saved even for the same release,
 * which is what the refresh button needs. An unanswered check counts as offline.
 */
export function checkRelease({ keepFresh = false }: { keepFresh?: boolean } = {}): Promise<ReleaseCheck> {
  const worker = typeof navigator !== "undefined" ? navigator.serviceWorker?.controller : null;
  if (!worker) return Promise.resolve("no-worker");
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => resolve("offline"), ANSWER_WITHIN_MS);
    channel.port1.onmessage = (event: MessageEvent<{ status?: ReleaseCheck }>) => {
      window.clearTimeout(timer);
      resolve(event.data?.status ?? "offline");
    };
    worker.postMessage({ type: "check-release", url: location.pathname + location.search, mine: runningRelease(), keepFresh }, [channel.port2]);
  });
}
