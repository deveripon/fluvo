"use client";

import { AnimatePresence, motion } from "motion/react";
import { Emoji3D } from "@/components/media/emoji-3d";

/** The +XP pop after a correct answer (XPL-04): rises from the answer and fades. */
export function XpBurst({ amount, show, note }: { amount: string | null; show: boolean; note?: string }) {
  return (
    <AnimatePresence>
      {show && amount && (
        <motion.div
          key={amount}
          initial={{ opacity: 0, y: 12, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ type: "spring", stiffness: 500, damping: 24 }}
          className="pointer-events-none flex items-center gap-1.5 rounded-full bg-marigold-soft px-3 py-1 text-sm font-bold text-marigold-ink ring-1 ring-marigold/40"
          role="status"
        >
          <Emoji3D name="glowing-star" size={20} />
          <span className="num">{amount}</span>
          {note && <span className="font-medium">{note}</span>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
