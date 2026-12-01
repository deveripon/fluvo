"use client";

import { Volume2 } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { speak } from "@/lib/vocab";
import { useVocab } from "@/stores/vocab-store";
import { cn } from "@/lib/utils";

/** Reads English text aloud at the speech rate chosen in settings. `text` is what the voice says. */
export function ListenButton({ text, label, className, children }: { text: string; label: string; className?: string; children?: React.ReactNode }) {
  const rate = useVocab((s) => s.settings.rate);
  return (
    <button
      type="button"
      onClick={() => {
        haptic("tap");
        speak(text, rate);
      }}
      className={cn(
        "inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl text-lagoon transition-colors hover:bg-lagoon-soft active:bg-lagoon-soft focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
        children ? "px-3 text-sm font-medium" : "w-10",
        className,
      )}
      aria-label={children ? undefined : label}
    >
      <Volume2 className="size-5" aria-hidden />
      {children}
    </button>
  );
}

/** Speaks with the saved rate; for pictures that read their word when tapped. */
export function useSpeak() {
  const rate = useVocab((s) => s.settings.rate);
  return (text: string) => {
    haptic("tap");
    speak(text, rate);
  };
}
