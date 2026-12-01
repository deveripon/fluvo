"use client";

/**
 * OFF-03: what "download a chapter" does on the phone. The service worker saves the chapter's
 * practice page (questions and explanations come inside it) and the scripts it runs on, so the set
 * opens offline. Answers are recorded on the phone as always and go up with the next sync.
 */

const SIZES = "plusmcq-offline-sizes";

export const offlineUrls = (chapterId: string) => [`/practice/chapter/${chapterId}`];

function readSizes(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SIZES) ?? "{}");
  } catch {
    return {};
  }
}

export function savedBytes(chapterIds: string[]): number {
  const sizes = readSizes();
  return chapterIds.reduce((n, id) => n + (sizes[id] ?? 420 * 1024), 0);
}

async function ask(message: object): Promise<{ ok: boolean; bytes?: number } | null> {
  if (!("serviceWorker" in navigator)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  const worker = reg?.active;
  if (!worker) return null;
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 30_000);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(e.data);
    };
    worker.postMessage(message, [channel.port2]);
  });
}

/** Saves a chapter for offline practice. Resolves "saved", or "later" when no service worker runs (dev builds, private windows). */
export async function saveChapterOffline(chapterId: string): Promise<"saved" | "later"> {
  const r = await ask({ type: "cache-pages", urls: offlineUrls(chapterId) });
  if (!r?.ok) return "later";
  try {
    localStorage.setItem(SIZES, JSON.stringify({ ...readSizes(), [chapterId]: r.bytes || 420 * 1024 }));
  } catch {
    /* sizes are only shown on the Downloads page */
  }
  return "saved";
}

export async function removeChapterOffline(chapterId: string) {
  await ask({ type: "drop-pages", urls: offlineUrls(chapterId) });
  try {
    const sizes = readSizes();
    delete sizes[chapterId];
    localStorage.setItem(SIZES, JSON.stringify(sizes));
  } catch {
    /* nothing to tidy */
  }
}
