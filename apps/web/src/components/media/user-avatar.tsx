import { cn } from "@/lib/utils";
import { avatarSrc } from "@/lib/avatar";

const SIZES = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80, "2xl": 112 } as const;

/**
 * Every person in the product is a Notionists illustration, never initials on a colour block.
 * The SVG comes from /avatar/[seed] and is cached by the browser and the service worker.
 */
export function UserAvatar({ seed, name, size = "md", className, ring }: { seed: string; name: string; size?: keyof typeof SIZES; className?: string; ring?: boolean }) {
  const px = SIZES[size];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny same-origin SVG; next/image adds nothing here.
    <img
      src={avatarSrc(seed)}
      alt={name}
      width={px}
      height={px}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("shrink-0 select-none rounded-full bg-muted object-cover", ring && "ring-2 ring-background", className)}
      style={{ width: px, height: px }}
    />
  );
}

/** Overlapping avatars for "who's here" rows. */
export function AvatarStack({ people, max = 4, size = "sm", className }: { people: { seed: string; name: string }[]; max?: number; size?: keyof typeof SIZES; className?: string }) {
  return (
    <span className={cn("flex -space-x-2", className)}>
      {people.slice(0, max).map((p) => (
        <UserAvatar key={p.seed} seed={p.seed} name={p.name} size={size} ring />
      ))}
    </span>
  );
}
