"use client";

/*
 * What and why: the two tabs at the top of Learn, Vocabulary (your days) and Grammar (the
 * chapters). Ripon (24 Dec 2026) asked for the learning material and the vocabulary to sit in
 * their own tabs. Each tab is its own page (/learn and /learn/grammar), so the back button and a
 * shared link land on the right one, and both pages stay fully static.
 */

import { useRef } from "react";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { cn } from "@/lib/utils";
import { learnCopy } from "./copy";

export type LearnTab = "words" | "grammar";

/** Segmented tabs as links. A tap slides the thumb at once, before the other page has rendered. */
export function LearnTabs({ at, className }: { at: LearnTab; className?: string }) {
  const c = useCopy(learnCopy);
  const thumb = useRef<HTMLSpanElement>(null);
  const tabs = [
    { id: "words" as const, href: "/learn", label: c.tabWords, emoji: "books" },
    { id: "grammar" as const, href: "/learn/grammar", label: c.tabGrammar, emoji: "blue-book" },
  ];
  const i = tabs.findIndex((t) => t.id === at);
  return (
    <nav aria-label={c.tabsLabel} className={cn("relative flex rounded-2xl bg-muted p-1", className)} data-chrome>
      <span
        ref={thumb}
        aria-hidden
        className="pointer-events-none absolute inset-y-1 left-1 rounded-xl bg-background shadow-sm ring-1 ring-black/5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:bg-card"
        style={{ width: "calc((100% - 0.5rem) / 2)", transform: `translateX(${i * 100}%)` }}
      />
      {tabs.map((t, k) => (
        <ForwardLink
          key={t.id}
          href={t.href}
          aria-current={t.id === at ? "page" : undefined}
          onClick={() => {
            if (thumb.current) thumb.current.style.transform = `translateX(${k * 100}%)`;
          }}
          className={cn("relative flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl text-[15.5px] font-semibold transition-colors", t.id === at ? "text-foreground" : "text-muted-foreground")}
        >
          <Emoji3D name={t.emoji} size={22} />
          {t.label}
        </ForwardLink>
      ))}
    </nav>
  );
}
