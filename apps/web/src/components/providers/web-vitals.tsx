"use client";

import { useReportWebVitals } from "next/web-vitals";
import { report } from "@/lib/telemetry";

/** OBS-01 and OFF-01: LCP, INP and CLS from real phones, so slow pages show up by name. */
export function WebVitals() {
  useReportWebVitals((m) => report({ kind: "vital", name: m.name, value: m.value, rating: m.rating, path: location.pathname }));
  return null;
}
