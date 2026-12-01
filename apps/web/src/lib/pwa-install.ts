"use client";

import { useSyncExternalStore } from "react";
import { PWA_EVENT } from "./pwa-capture";

/**
 * OFF-04: installing the web app from the marketing site. Chrome and Edge on Android (and desktop)
 * fire `beforeinstallprompt`, which we hold so our own button can open the install dialog. iPhone
 * Safari has no such event, so there the button shows the Share → Add to Home Screen steps. Apps
 * can't be installed from inside Facebook or Messenger, where many links are opened in Bangladesh,
 * so there the button asks to open the page in the browser first.
 *
 * The root layout has a tiny inline script that catches the event before React loads; this module
 * listens too, for builds without that script.
 */

export type InstallPlatform = "unknown" | "installed" | "in-app" | "ios" | "android" | "desktop";

interface DeferredPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type PwaWindow = Window & { __pwaPrompt?: DeferredPrompt | null; __pwaInstalled?: boolean };

const EVENT = PWA_EVENT;

if (typeof window !== "undefined") {
  const w = window as PwaWindow;
  window.addEventListener("beforeinstallprompt", (e) => {
    if (w.__pwaPrompt === e) return;
    e.preventDefault();
    w.__pwaPrompt = e as DeferredPrompt;
    window.dispatchEvent(new Event(EVENT));
  });
  window.addEventListener("appinstalled", () => {
    w.__pwaInstalled = true;
    w.__pwaPrompt = null;
    window.dispatchEvent(new Event(EVENT));
  });
}

function detect(): InstallPlatform {
  const w = window as PwaWindow;
  const ua = navigator.userAgent;
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone || w.__pwaInstalled) return "installed";
  if (/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|MicroMessenger|Line\/|Snapchat/i.test(ua)) return "in-app";
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

let snapshot: { platform: InstallPlatform; canPrompt: boolean } = { platform: "unknown", canPrompt: false };
const SERVER = snapshot;

function read() {
  const platform = detect();
  const canPrompt = Boolean((window as PwaWindow).__pwaPrompt);
  if (platform !== snapshot.platform || canPrompt !== snapshot.canPrompt) snapshot = { platform, canPrompt };
  return snapshot;
}

function subscribe(cb: () => void) {
  const mq = matchMedia("(display-mode: standalone)");
  window.addEventListener(EVENT, cb);
  mq.addEventListener("change", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    mq.removeEventListener("change", cb);
  };
}

/** Opens the browser's own install dialog when it offered one. */
export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const w = window as PwaWindow;
  const p = w.__pwaPrompt;
  if (!p) return "unavailable";
  // The prompt can be used once; the browser offers a new one later if the student says no.
  w.__pwaPrompt = null;
  window.dispatchEvent(new Event(EVENT));
  await p.prompt();
  const { outcome } = await p.userChoice;
  return outcome;
}

export function usePwaInstall() {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}
