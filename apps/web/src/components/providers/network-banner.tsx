"use client";

import { AnimatePresence, motion } from "motion/react";
import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useOnline } from "@/hooks/use-online";

/** A quiet strip that tells the student answers are kept on the phone until the network returns (PRC-07). */
export function NetworkBanner() {
  const online = useOnline();
  const t = useTranslations("common");
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          role="status"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="fixed inset-x-0 top-0 z-[60] flex justify-center pt-safe"
          data-chrome
        >
          <div className="mt-2 flex items-center gap-2 rounded-full bg-graphite px-3.5 py-1.5 text-[13px] text-background shadow-lg">
            <WifiOff className="size-3.5" aria-hidden />
            {t("offline")}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
