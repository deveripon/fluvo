import type { Tone } from "@plusmcq/contracts";
import { LiveEmoji } from "@/components/media/live-emoji";
import { cn } from "@/lib/utils";
import { tone } from "@/lib/tone";

/** Each day gets its own cover colour, cycling, so neighbouring days are easy to tell apart. */
const COVERS: Tone[] = ["brand", "lagoon", "marigold", "coral", "rose"];

/**
 * A day's list dressed as a small book, like the PLUS-MCQ textbook covers: a spine shadow on the
 * left, page edges on the right, the day's first word as the 3D picture on the front and the day
 * number under it. The picture springs when the card is pressed.
 */
export function DayBook({ no, emoji, number, className, size = 64 }: { no: number; emoji: string; number: string; className?: string; size?: number }) {
  const t = tone(COVERS[(no - 1) % COVERS.length]);
  return (
    <span
      className={cn("relative flex aspect-[52/68] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[4px_8px_8px_4px] shadow-[0_1px_2px_rgba(0,0,0,.12),0_6px_14px_-6px_rgba(0,0,0,.25)]", t.solid, className)}
      style={{ width: size }}
      aria-hidden
    >
      <LiveEmoji name={emoji} size={Math.round(size * 0.56)} className="pl-1" />
      <span className="num display-tight mt-0.5 pl-1 text-[13px] leading-none font-semibold opacity-90">{number}</span>
      <span className="pointer-events-none absolute inset-y-0 left-0 w-[9%] bg-gradient-to-r from-black/30 via-black/5 to-transparent" />
      <span className="pointer-events-none absolute inset-y-[3%] right-0 w-[4%] bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,.6)_0_1px,rgba(0,0,0,.08)_1px_2px)]" />
    </span>
  );
}
