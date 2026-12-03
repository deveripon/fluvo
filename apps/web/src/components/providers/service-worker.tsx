"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { defineCopy } from "@/i18n/copy";
import { useCopy } from "@/i18n/use-copy";
import { checkRelease } from "@/lib/release";

const releaseCopy = defineCopy({
  newVersion: { bn: "Fluvoc-এর নতুন সংস্করণ এসেছে", en: "A new version of Fluvoc is ready" },
  show: { bn: "দেখাও", en: "Show it" },
});

/** Back in the app after this long away, it checks for a newer release again. */
const RESUME_CHECK_MS = 60_000;
/** A switch to a new release reloads at most once in this time, so a stale network copy cannot loop. */
const RELOAD_GAP_MS = 5 * 60_000;
const RELOADED_AT = "fluvoc-release-reloaded";

function reloadedRecently() {
  try {
    return Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) < RELOAD_GAP_MS;
  } catch {
    return false;
  }
}

function reloadForRelease() {
  try {
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
  } catch {
    /* the reload still happens */
  }
  window.location.reload();
}

/**
 * Registers the offline service worker in production builds only, so dev reloads stay predictable,
 * and moves the app to a newer release on the open it is found (Ripon, 3 Dec 2026). The check runs
 * when the app opens and when it comes back after a minute away. If the learner has not touched
 * the screen since, the app reloads into the new release at once; otherwise a toast offers it, so
 * nothing changes under a finger.
 */
export function ServiceWorker() {
  const c = useCopy(releaseCopy);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => undefined);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    let lastTouch = -1;
    let hiddenAt = 0;
    let alive = true;
    const touch = () => {
      lastTouch = performance.now();
    };
    const look = async (since: number) => {
      if ((await checkRelease()) !== "newer" || !alive) return;
      if (lastTouch < since && !reloadedRecently()) return reloadForRelease();
      toast(c.newVersion, { id: "fluvoc-release", duration: Infinity, action: { label: c.show, onClick: reloadForRelease } });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt && Date.now() - hiddenAt >= RESUME_CHECK_MS) void look(performance.now());
      hiddenAt = 0;
    };
    const touches = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    touches.forEach((t) => window.addEventListener(t, touch, { capture: true, passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    // A first visit has no worker in control yet; its pages are this release already.
    void navigator.serviceWorker.ready.then(() => {
      if (navigator.serviceWorker.controller) void look(0);
    });
    return () => {
      alive = false;
      touches.forEach((t) => window.removeEventListener(t, touch, { capture: true }));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [c.newVersion, c.show]);
  return null;
}
