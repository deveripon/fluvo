"use client";

import { startTransition, useEffect, useState } from "react";

/**
 * Renders its children just after the screen has painted, as low-priority work. Wrap the parts of
 * a screen below the first view: the top of the screen then appears at once on a tap, and the
 * rest fills in a frame later, before anyone can scroll to it (Ripon, 2 Dec 2026: every
 * navigation within 100 ms). `minHeight` keeps the page from jumping while it waits.
 */
export function Deferred({ children, minHeight = 0 }: { children: React.ReactNode; minHeight?: number | string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => startTransition(() => setShown(true)), 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, []);
  return shown ? <>{children}</> : <div aria-hidden style={{ minHeight }} />;
}
