import type { Metadata } from "next";
import { getCopy } from "@/i18n/get-copy";
import { siteCopy } from "@/features/site/copy";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCopy(siteCopy)).offlineTitle };
}

/** Shown by the service worker when a page isn't cached and there's no connection. */
export default async function OfflinePage() {
  const c = await getCopy(siteCopy);
  return (
    <EmptyState
      art="cloud-with-lightning"
      title={c.offlineTitle}
      body={c.offlineBody}
      className="py-24"
      action={
        <div className="flex gap-2">
          <Button asChild size="xl">
            <a href="/me/downloads">{c.offlineCta}</a>
          </Button>
          <Button asChild size="xl" variant="secondary">
            <a href="/today">{c.retry}</a>
          </Button>
        </div>
      }
    />
  );
}
