/**
 * OBS-01, client side: errors and Web Vitals go to the NestJS API, which forwards them to
 * the monitoring stack (see ops/README). With the mock API nothing leaves the browser.
 */
type Event =
  | { kind: "error"; message: string; stack?: string; digest?: string; path: string }
  | { kind: "vital"; name: string; value: number; rating?: string; path: string }
  | { kind: "nav"; to: string; type: string };

const endpoint = process.env.NEXT_PUBLIC_API_MODE === "http" && process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}/v1/telemetry` : null;

/** OBS-01 asks for the device and the network with every report; these are what browsers expose. */
function device() {
  const nav = navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean }; deviceMemory?: number };
  return { net: nav.connection?.effectiveType, saveData: nav.connection?.saveData, memGb: nav.deviceMemory, ua: nav.userAgent, standalone: matchMedia("(display-mode: standalone)").matches };
}

export function report(event: Event) {
  try {
    if (!endpoint) {
      if (process.env.NODE_ENV === "development" && event.kind === "error") console.debug("[telemetry]", event);
      return;
    }
    const body = JSON.stringify({ ...event, ...device(), at: new Date().toISOString(), release: process.env.NEXT_PUBLIC_RELEASE ?? "dev" });
    if (!navigator.sendBeacon?.(endpoint, new Blob([body], { type: "application/json" }))) {
      void fetch(endpoint, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
    }
  } catch {
    // Monitoring must never break the app.
  }
}
