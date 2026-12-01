import { getCopy } from "@/i18n/get-copy";
import { siteCopy } from "@/features/site/copy";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { TabLink } from "@/components/shared/nav-link";

export default async function NotFound() {
  const c = await getCopy(siteCopy);
  return (
    <div className="grid min-h-dvh place-items-center">
      <EmptyState
        art="compass"
        title={c.notFound}
        body={c.notFoundBody}
        action={
          <Button asChild size="xl">
            <TabLink href="/today">{c.goHome}</TabLink>
          </Button>
        }
      />
    </div>
  );
}
