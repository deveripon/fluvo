"use client";

import { AnimatePresence, motion } from "motion/react";
import { useFormat } from "@/components/providers/prefs-provider";
import { Emoji3D } from "@/components/media/emoji-3d";
import { TabLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { useVocab, streakOf } from "@/stores/vocab-store";
import { shellCopy } from "./copy";

/** Day streak in the top bar. Numbers roll when they change. */
export function StreakChip() {
  const streak = useVocab((s) => streakOf(s).current);
  const fmt = useFormat();
  const c = useCopy(shellCopy);
  return (
    <TabLink href="/today" className="flex h-9 items-center gap-2.5 rounded-full bg-muted/70 pr-3 pl-1.5 whitespace-nowrap text-sm font-semibold hover:bg-muted" aria-label={`${fmt.num(streak)} ${c.streakDays}`}>
      <span className="flex items-center gap-0.5">
        <Emoji3D name="fire" size={24} />
        <Roll value={fmt.num(streak)} />
      </span>
    </TabLink>
  );
}

function Roll({ value }: { value: string }) {
  return (
    <span className="num relative inline-flex overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
