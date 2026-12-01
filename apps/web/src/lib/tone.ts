import type { Tone } from "@plusmcq/contracts";

/** Class sets per palette tone. Kept as full strings so Tailwind sees every class. */
export const TONE: Record<Tone, { soft: string; ink: string; solid: string; ring: string; text: string; bar: string; hex: string }> = {
  brand: { soft: "bg-brand-soft", ink: "text-brand-ink", solid: "bg-primary text-primary-foreground", ring: "ring-primary/30", text: "text-primary", bar: "bg-primary", hex: "var(--primary)" },
  marigold: { soft: "bg-marigold-soft", ink: "text-marigold-ink", solid: "bg-marigold text-[#3d2600]", ring: "ring-marigold/40", text: "text-marigold-ink", bar: "bg-marigold", hex: "var(--marigold)" },
  coral: { soft: "bg-coral-soft", ink: "text-coral-ink", solid: "bg-coral text-white", ring: "ring-coral/30", text: "text-coral", bar: "bg-coral", hex: "var(--coral)" },
  lagoon: { soft: "bg-lagoon-soft", ink: "text-lagoon-ink", solid: "bg-lagoon text-white", ring: "ring-lagoon/30", text: "text-lagoon", bar: "bg-lagoon", hex: "var(--lagoon)" },
  rose: { soft: "bg-rose-soft", ink: "text-rose-ink", solid: "bg-rose text-white", ring: "ring-rose/30", text: "text-rose", bar: "bg-rose", hex: "var(--rose)" },
  neutral: { soft: "bg-muted", ink: "text-foreground", solid: "bg-graphite text-background", ring: "ring-border", text: "text-muted-foreground", bar: "bg-muted-foreground", hex: "var(--muted-foreground)" },
};

export function tone(t: Tone | undefined) {
  return TONE[t ?? "neutral"];
}
