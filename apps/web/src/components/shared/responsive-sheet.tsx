"use client";

import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useIsTablet } from "@/hooks/use-media-query";

/**
 * A bottom sheet on phones (drag to dismiss, like a native app) and a dialog on desktop.
 *
 * Nothing mounts until the sheet first opens: a closed drawer still listens to scrolling and reads
 * the page's layout on mount, which made every tap on Today and Learn about 50 ms slower on a
 * mid-range phone (2 Dec 2026). Once opened it stays mounted, so it can animate closed.
 */
export function ResponsiveSheet({ open, onOpenChange, title, description, children, className, footer }: { open: boolean; onOpenChange: (open: boolean) => void; title: React.ReactNode; description?: React.ReactNode; children: React.ReactNode; className?: string; footer?: React.ReactNode }) {
  const desktop = useIsTablet();
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  if (!opened) return null;
  if (desktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className={cn("max-h-[85vh] overflow-y-auto sm:max-w-lg", className)}>
          <DialogHeader>
            <DialogTitle className="text-lg">{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{typeof title === "string" ? title : ""}</DialogDescription>}
          </DialogHeader>
          {children}
          {footer}
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className={cn("max-h-[92dvh]", className)}>
        <DrawerHeader className="pb-2 text-left">
          <DrawerTitle className="text-lg">{title}</DrawerTitle>
          {description ? <DrawerDescription>{description}</DrawerDescription> : <DrawerDescription className="sr-only">{typeof title === "string" ? title : ""}</DrawerDescription>}
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-4">{children}</div>
        {footer && <div className="border-t px-4 pt-3 pb-[calc(var(--safe-bottom)+12px)]">{footer}</div>}
      </DrawerContent>
    </Drawer>
  );
}
