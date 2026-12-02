"use client";

/**
 * What: counts a page view each time the route changes.
 * Why: page views per person are what PostHog's daily, weekly and returning-user counts are built
 * from (see lib/analytics.ts). It renders nothing.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPageview } from "@/lib/analytics";

export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    trackPageview();
  }, [pathname]);
  return null;
}
