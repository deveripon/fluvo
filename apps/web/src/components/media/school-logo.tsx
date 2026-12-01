import Image from "next/image";
import type { School } from "@plusmcq/contracts";
import { cn } from "@/lib/utils";
import { Emoji3D } from "./emoji-3d";

/** A school's real crest from Wikipedia/Wikimedia Commons, on a white tile so it reads in dark mode too. */
export function SchoolLogo({ school, alt, size = 40, className }: { school: Pick<School, "logo" | "photo">; alt: string; size?: number; className?: string }) {
  const src = school.logo ?? school.photo;
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-black/5", className)} style={{ width: size, height: size }}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={`${size}px`} className={school.logo ? "object-contain p-[12%]" : "object-cover"} />
      ) : (
        <Emoji3D name="school" size={Math.round(size * 0.7)} />
      )}
    </span>
  );
}
