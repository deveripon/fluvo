"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Emoji3D } from "./emoji-3d";

type Reaction = "pop" | "wiggle" | "nod";

const REACTIONS: Record<Reaction, { scale?: number[]; rotate?: number[]; y?: number[] }> = {
  pop: { scale: [1, 1.22, 0.94, 1] },
  wiggle: { rotate: [0, -10, 9, -5, 0] },
  nod: { y: [0, -6, 0] },
};

const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 26 } as const;

/**
 * A 3D picture that answers the person: springs when pressed, and plays a short reaction whenever
 * `react` changes (pass a counter or the id of the card just answered). Still under reduced motion.
 * Every picture in the app goes through this or Emoji3D (see CLAUDE.md).
 *
 * The springs are run by motion on demand, on a plain element, rather than through a motion
 * component per picture: a day page shows dozens of pictures, and setting each up made every
 * navigation slow (Ripon, 2 Dec 2026: every navigation within 100 ms).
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
  const ref = useRef<HTMLButtonElement & HTMLSpanElement>(null);
  const first = useRef(true);

  const play = (r: Reaction) => {
    if (reduce || !ref.current) return;
    void animate(ref.current, REACTIONS[r], { duration: 0.45, ease: "easeOut" });
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (react === undefined || reduce || !ref.current) return;
    void animate(ref.current, REACTIONS[reaction], { duration: 0.45, ease: "easeOut" });
  }, [react, reaction, reduce]);

  const press = {
    onPointerDown: () => {
      if (!reduce && ref.current) void animate(ref.current, { scale: 0.88, rotate: -4 }, PRESS_SPRING);
    },
    onPointerUp: () => {
      if (!reduce && ref.current) void animate(ref.current, { scale: 1, rotate: 0 }, PRESS_SPRING);
    },
    onPointerLeave: () => {
      if (!reduce && ref.current) void animate(ref.current, { scale: 1, rotate: 0 }, PRESS_SPRING);
    },
    onPointerCancel: () => {
      if (!reduce && ref.current) void animate(ref.current, { scale: 1, rotate: 0 }, PRESS_SPRING);
    },
  };

  const img = <Emoji3D name={name} size={size} label={onPress ? undefined : label} priority={priority} />;

  if (onPress) {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        onClick={() => {
          play(reaction);
          onPress();
        }}
        {...press}
        className={cn("inline-grid shrink-0 place-items-center rounded-2xl outline-offset-4", className)}
      >
        {img}
      </button>
    );
  }
  return (
    <span ref={ref} {...press} className={cn("inline-grid shrink-0 place-items-center", className)}>
      {img}
    </span>
  );
}
