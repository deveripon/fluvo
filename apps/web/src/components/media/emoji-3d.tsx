import { cn } from "@/lib/utils";
import type { EmojiName } from "./emoji-names";

/**
 * A Fluent 3D emoji. Decorative by default; pass `label` when it carries meaning. A plain <img>:
 * the files are small, already sized and never resized, and next/image's extra work per picture
 * slowed screens with dozens of them (Ripon, 2 Dec 2026: every navigation within 100 ms).
 */
export function Emoji3D({ name, size = 40, className, label, priority }: { name: EmojiName | (string & {}); size?: number; className?: string; label?: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      src={`/3d/${name}.webp`}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      width={size}
      height={size}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={cn("pointer-events-none shrink-0 select-none object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
export type { EmojiName };
