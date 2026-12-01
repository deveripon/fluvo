import { report } from "@/lib/telemetry";

// OBS-01: catch what no error boundary sees (event handlers, timers, promises).
try {
  window.addEventListener("error", (e) => report({ kind: "error", message: e.message, stack: e.error?.stack, path: location.pathname }));
  window.addEventListener("unhandledrejection", (e) => report({ kind: "error", message: String(e.reason?.message ?? e.reason), stack: e.reason?.stack, path: location.pathname }));
  performance.mark("plusmcq-init");
} catch {
  // Never block start-up on monitoring.
}

export function onRouterTransitionStart(url: string, navigationType: "push" | "replace" | "traverse") {
  performance.mark(`nav:${url}`);
  report({ kind: "nav", to: url, type: navigationType });
}
