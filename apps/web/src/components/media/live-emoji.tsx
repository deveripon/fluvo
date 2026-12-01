"use client";

import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Emoji3D } from "./emoji-3d";

type Reaction = "pop" | "wiggle" | "nod";

const REACTIONS: Record<Reaction, { scale?: number[]; rotate?: number[]; y?: number[] }> = {
  pop: { scale: [1, 1.22, 0.94, 1] },
  wiggle: { rotate: [0, -10, 9, -5, 0] },
  nod: { y: [0, -6, 0] },
};

/**
 * A 3D picture that answers the person: springs when pressed, and plays a short reaction whenever
 * `react` changes (pass a counter or the id of the card just answered). Still under reduced motion.
 * Every picture in the app goes through this or Emoji3D (see CLAUDE.md).
 */
export function LiveEmoji({
  name,
  size = 56,
  label,
  react,
  reaction = "pop",
  onPress,
  className,
  priority,
}: {
  name: string;
  size?: number;
  label?: string;
  /** Change this value to play the reaction once. */
  react?: string | number;
  reaction?: Reaction;
  /** Makes the picture a button; it also reacts on press. */
  onPress?: () => void;
  className?: string;
  priority?: boolean;
}) {
  const reduce = useReducedMotion();
  const controls = useAnimationControls();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce || react === undefined) return;
    void controls.start({ ...REACTIONS[reaction], transition: { duration: 0.45, ease: "easeOut" } });
  }, [react, reaction, reduce, controls]);

  const img = <Emoji3D name={name} size={size} label={onPress ? undefined : label} priority={priority} />;
  const press = reduce ? undefined : { scale: 0.88, rotate: -4 };

  if (onPress) {
    return (
      <motion.button
        type="button"
        aria-label={label}
        onClick={() => {
          if (!reduce) void controls.start({ ...REACTIONS[reaction], transition: { duration: 0.45 } });
          onPress();
        }}
        animate={controls}
        whileTap={press}
        whileHover={reduce ? undefined : { scale: 1.06 }}
        className={cn("inline-grid shrink-0 place-items-center rounded-2xl outline-offset-4", className)}
      >
        {img}
      </motion.button>
    );
  }
  return (
    <motion.span animate={controls} whileTap={press} className={cn("inline-grid shrink-0 place-items-center", className)}>
      {img}
    </motion.span>
  );
}
