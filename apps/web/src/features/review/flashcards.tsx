"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useState } from "react";
import { useProgress } from "@/stores/progress-store";
import { isDue } from "@/lib/fsrs";
import { RotateCcw } from "lucide-react";
import type { ConceptCard } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Formula, MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { topicById } from "@/data/syllabus";
import { reviewCopy } from "./copy";

/** REV-05: concept cards as a flip-and-swipe deck. Right means "knew it", left means "again". */
export function Flashcards({ cards: all }: { cards: ConceptCard[] }) {
  const c = useCopy(reviewCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const reviewConcept = useProgress((s) => s.reviewConcept);
  // Due cards first, then ones never seen; cards scheduled for later wait their turn (REV-05).
  const [cards] = useState(() => {
    const seen = useProgress.getState().conceptCards;
    const now = Date.now();
    const due = all.filter((x) => seen[x.id] && isDue(seen[x.id], now));
    const fresh = all.filter((x) => !seen[x.id]);
    return [...due, ...fresh].slice(0, 20);
  });
  const [deck, setDeck] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [knew, setKnew] = useState(0);
  const [again, setAgain] = useState(0);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const tint = useTransform(x, [-140, 0, 140], ["rgba(229,72,77,.18)", "rgba(0,0,0,0)", "rgba(11,122,85,.18)"]);
  const card = deck[0];

  function decide(known: boolean) {
    haptic(known ? "success" : "tap");
    if (card) reviewConcept(card.id, known);
    if (known) setKnew((k) => k + 1);
    else setAgain((a) => a + 1);
    setFlipped(false);
    x.set(0);
    setDeck((d) => d.slice(1));
  }

  if (!card) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <Emoji3D name="party-popper" size={88} />
        <p className="mt-4 text-xl font-semibold">{c.cardsDone}</p>
        <p className="num mt-1 text-muted-foreground">{fill(c.cardsDoneBody, { k: fmt.num(knew), a: fmt.num(again) })}</p>
        <Button size="xl" variant="secondary" className="mt-6" onClick={() => { setDeck(cards); setKnew(0); setAgain(0); }}>
          <RotateCcw />
          {c.restart}
        </Button>
      </div>
    );
  }

  const topic = topicById.get(card.topicId);
  return (
    <div className="flex flex-col items-center">
      <p className="num mb-4 text-sm text-muted-foreground">
        {fmt.num(cards.length - deck.length + 1)} / {fmt.num(cards.length)}
      </p>
      <div className="relative h-[26rem] w-full max-w-sm [perspective:1200px]">
        {deck[1] && <div className="absolute inset-0 translate-y-3 scale-[0.95] rounded-3xl bg-card ring-1 ring-border" aria-hidden />}
        <AnimatePresence>
          <motion.div
            key={card.id}
            className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
            style={{ x, rotate }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.9}
            onDragEnd={(_, info: PanInfo) => {
              if (info.offset.x > 110) decide(true);
              else if (info.offset.x < -110) decide(false);
            }}
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            onClick={() => setFlipped((f) => !f)}
          >
            <motion.div className="relative size-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
              <motion.div className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-paper p-6 ring-1 ring-paper-line [backface-visibility:hidden]" style={{ backgroundColor: tint }}>
                <p className="text-[13px] text-muted-foreground">{bi(topic?.name)}</p>
                <p className="font-paper text-[1.6rem] leading-snug font-semibold">{bi(card.title)}</p>
                <p className="text-center text-[13px] text-muted-foreground">{c.flipHint}</p>
              </motion.div>
              <div className="absolute inset-0 flex flex-col overflow-y-auto rounded-3xl bg-card p-6 ring-1 ring-border [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <p className="mb-2 font-semibold">{bi(card.title)}</p>
                <MathText text={bi(card.body)} as="div" className="font-paper text-[16px] leading-relaxed" />
                {card.formula && <Formula tex={card.formula} className="mt-3 rounded-xl bg-surface-2 px-3 py-1" />}
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-6 grid w-full max-w-sm grid-cols-2 gap-3">
        <Button size="xl" variant="secondary" onClick={() => decide(false)}>
          {c.again}
        </Button>
        <Button size="xl" onClick={() => decide(true)}>
          {c.knew}
        </Button>
      </div>
    </div>
  );
}
