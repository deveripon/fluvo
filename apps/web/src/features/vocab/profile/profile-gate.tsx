"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useVocab } from "@/stores/vocab-store";

/**
 * Sends someone without a profile to the first-run setup, once the phone's saved state has
 * loaded (before that the store is empty on every visit, so it cannot tell yet).
 */
export function ProfileGate() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const check = () => {
      if (!useVocab.persist.hasHydrated() || useVocab.getState().profile || pathname?.startsWith("/welcome")) return;
      router.replace(`/welcome?next=${encodeURIComponent(pathname || "/today")}`);
    };
    check();
    return useVocab.persist.onFinishHydration(check);
  }, [router, pathname]);
  return null;
}
