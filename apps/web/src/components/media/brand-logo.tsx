"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** A payment provider's real logo on a white tile (bKash, Nagad, Rocket, cards). */
export function BrandLogo({ src, name, className }: { src: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn("grid h-10 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-white px-1.5 ring-1 ring-black/5", className)}>
      {failed ? (
        <span className="text-[12px] font-bold text-[#0e1c17]">{name}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- tiny static logo with an error fallback
        <img src={src} alt={name} className="max-h-full max-w-full object-contain" onError={() => setFailed(true)} />
      )}
    </span>
  );
}
