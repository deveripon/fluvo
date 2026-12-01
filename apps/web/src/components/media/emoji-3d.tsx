import Image from "next/image";
import { cn } from "@/lib/utils";
import type { EmojiName } from "./emoji-names";

/** A Fluent 3D emoji. Decorative by default; pass `label` when it carries meaning. */
export function Emoji3D({ name, size = 40, className, label, priority }: { name: EmojiName | (string & {}); size?: number; className?: string; label?: string; priority?: boolean }) {
  return (
    <Image
      src={`/3d/${name}.webp`}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      width={size}
      height={size}
      unoptimized
      priority={priority}
      draggable={false}
      className={cn("pointer-events-none shrink-0 select-none object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
export type { EmojiName };
