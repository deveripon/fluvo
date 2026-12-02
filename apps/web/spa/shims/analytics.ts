/**
 * Usage counting for the one-page build. That build has no server, so there is no /api/ingest
 * rewrite to send through, and nothing is counted; Me hides the switch because of the flag below.
 * The exports match src/lib/analytics.ts.
 */
import type { AnalyticsEvent } from "../../src/lib/analytics";

export const ANALYTICS_AVAILABLE = false;
export const isAnalyticsOff = () => true;
export const setAnalyticsOff = (off: boolean) => void off;
export const subscribeAnalyticsOff = (onChange: () => void) => {
  void onChange;
  return () => {};
};
export const trackPageview = () => {};
export const track = (e: AnalyticsEvent) => void e;
