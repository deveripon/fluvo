"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { ChevronRight, Eye, Search, X } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { grammarCopy } from "./copy";

/** Lower case, dashes as spaces, single spaces: what search compares. */
export const norm = (s: string) => s.toLowerCase().replace(/[–—-]/g, " ").replace(/\s+/g, " ").trim();

/** The sticky search field used on the reference lists. */
export function SearchField({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  const c = useCopy(grammarCopy);
  return (
    <label className="flex h-12 items-center gap-2.5 rounded-2xl bg-card px-4 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary/50">
      <Search className="size-5 text-muted-foreground" aria-hidden />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
        type="search"
        enterKeyHint="search"
        aria-label={label}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {value && (
        <button type="button" onClick={() => onChange("")} className="grid size-7 place-items-center rounded-full bg-muted" aria-label={c.clear}>
          <X className="size-4" />
        </button>
      )}
    </label>
  );
}

/**
 * A meaning hidden behind a tap so the person guesses first. It keeps its height when it flips,
 * so revealing never pushes the page around.
 */
export function RevealBn({ text, label, className, onShow }: { text: string; label?: string; className?: string; onShow?: () => void }) {
  const c = useCopy(grammarCopy);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        haptic("tap");
        if (!shown) onShow?.();
        setShown((v) => !v);
      }}
      aria-expanded={shown}
      className={cn("min-h-11 w-full rounded-xl px-3 py-2 text-left transition-colors", shown ? "bg-muted/60" : "bg-muted text-muted-foreground hover:bg-accent", className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {shown ? (
          <motion.span key="bn" lang="bn" initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="block text-[15px] leading-relaxed text-foreground">
            {text}
          </motion.span>
        ) : (
          <motion.span key="hint" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="flex items-center gap-2 text-[14px] font-medium">
            <Eye className="size-4" aria-hidden />
            {label ?? c.showBn}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/** A coloured tile into one part of the learning material, with its one 3D picture. */
export function MaterialTile({ href, emoji, title, sub, look, index = 0 }: { href: string; emoji: string; title: string; sub: string; look: string; index?: number }) {
  return (
    <ForwardLink href={href} className={cn("pressable rise-in flex h-full flex-col items-start rounded-3xl p-4 text-left", look)} style={{ "--i": index } as React.CSSProperties}>
      <LiveEmoji name={emoji} size={44} />
      <span className="mt-3 block text-[1.02rem] leading-tight font-semibold">{title}</span>
      <span className="num mt-1 block text-[12.5px] leading-snug opacity-90">{sub}</span>
    </ForwardLink>
  );
}

/**
 * The way into the sentence-structure chapter, shown above the sentences and the tenses, since
 * both read easier once Subject + Verb + Object is known (Ripon, 3 Dec 2026).
 */
export function StructureCard({ className }: { className?: string }) {
  const c = useCopy(grammarCopy);
  return (
    <ForwardLink href="/learn/grammar/structure" className={cn("pressable flex items-center gap-3 rounded-2xl bg-lagoon-soft p-3.5 text-lagoon-ink", className)}>
      <LiveEmoji name="blue-book" size={40} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{c.structureCard}</span>
        <span className="block text-[12.5px] opacity-85">{c.structureCardSub}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 opacity-70" aria-hidden />
    </ForwardLink>
  );
}

/** An entry into an endless grammar game, used at the foot of each reference screen. */
export function GameLink({ href, emoji, title, sub }: { href: string; emoji: string; title: string; sub: string }) {
  return (
    <ForwardLink href={href} className="pressable flex items-center gap-3 rounded-2xl bg-graphite p-3.5 text-background">
      <LiveEmoji name={emoji} size={40} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        <span className="block truncate text-[12.5px] opacity-80">{sub}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 opacity-70" aria-hidden />
    </ForwardLink>
  );
}
