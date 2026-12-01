import Image from "next/image";
import type { Subject } from "@plusmcq/contracts";
import { cn } from "@/lib/utils";
import { tone } from "@/lib/tone";

/**
 * The real NCTB textbook cover, dressed as a physical book: a spine shadow on the left
 * and page edges on the right. English-version students see the English edition.
 */
export function BookCover({ subject, version = "bn", alt, className, sizes = "120px", priority }: { subject: Pick<Subject, "cover" | "coverEn" | "tone" | "name">; version?: "bn" | "en"; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  const src = (version === "en" && subject.coverEn) || subject.cover;
  return (
    <span className={cn("relative block aspect-[52/68] shrink-0 overflow-hidden rounded-[4px_8px_8px_4px] bg-muted shadow-[0_1px_2px_rgba(0,0,0,.12),0_6px_14px_-6px_rgba(0,0,0,.25)]", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <span className={cn("absolute inset-0 grid place-items-center p-2 text-center text-[11px] font-semibold leading-tight", tone(subject.tone).soft, tone(subject.tone).ink)}>{alt}</span>
      )}
      {/* spine */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/25 via-black/5 to-transparent" aria-hidden />
      {/* page edge */}
      <span className="pointer-events-none absolute inset-y-[3%] right-0 w-[2.5%] bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,.55)_0_1px,rgba(0,0,0,.06)_1px_2px)]" aria-hidden />
    </span>
  );
}
