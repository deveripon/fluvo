"use client";

import { useAccount } from "@/stores/account-store";

/** Practice links carry the textbook version the student picked (SYL-04). */
export function useVersionedHref() {
  const version = useAccount((s) => s.profile.version);
  return (href: string) => (version === "en" ? `${href}${href.includes("?") ? "&" : "?"}v=en` : href);
}
