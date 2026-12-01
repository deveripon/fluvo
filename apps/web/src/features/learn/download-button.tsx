"use client";

import { CircleCheck, CloudDownload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/i18n/use-copy";
import { useAccount } from "@/stores/account-store";
import { useOfflineToggle } from "./use-offline-toggle";
import { learnCopy } from "./copy";

export function DownloadButton({ chapterId }: { chapterId: string }) {
  const c = useCopy(learnCopy);
  const saved = useAccount((s) => s.downloads.includes(chapterId));
  const toggle = useOfflineToggle();
  return (
    <Button
      variant={saved ? "soft" : "outline"}
      size="xl"
      onClick={() => void toggle(chapterId)}
      aria-pressed={saved}
    >
      {saved ? <CircleCheck /> : <CloudDownload />}
      {saved ? c.downloaded : c.download}
    </Button>
  );
}
