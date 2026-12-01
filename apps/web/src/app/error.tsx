"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { TabLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { report } from "@/lib/telemetry";
import { siteCopy } from "@/features/site/copy";

/** Any page that throws lands here inside its own layout; progress is in local storage, so nothing is lost. */
export default function RouteError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const c = useCopy(siteCopy);
  useEffect(() => {
    report({ kind: "error", message: error.message, stack: error.stack, digest: error.digest, path: location.pathname });
  }, [error]);
  return (
    <div className="grid min-h-[70dvh] place-items-center px-4">
      <EmptyState
        art="hammer-and-wrench"
        title={c.errorTitle}
        body={
          <>
            {c.errorBody}
            {error.digest && <span className="mt-2 block font-mono text-[12px]">{fill(c.errorRef, { d: error.digest })}</span>}
          </>
        }
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="xl" onClick={() => retry()}>
              <RotateCw />
              {c.retry}
            </Button>
            <Button asChild size="xl" variant="secondary">
              <TabLink href="/today">{c.goHome}</TabLink>
            </Button>
          </div>
        }
      />
    </div>
  );
}
