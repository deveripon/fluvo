"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Crop, Upload } from "lucide-react";
import type { MediaAsset } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ChipRow, Segmented } from "@/components/shared/segmented";
import { Pill } from "@/components/shared/pill";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { studioCopy } from "./copy";
import { localId } from "@/lib/id";

type Media = MediaAsset;
type Kind = "all" | Media["kind"];
const RATIOS = { free: undefined, "16:9": 16 / 9, "4:3": 4 / 3, "1:1": 1 } as const;
type Ratio = keyof typeof RATIOS;

/** MED-01: figures and covers; uploads are cropped and saved as WebP. */
export function MediaView({ media: initial }: { media: Media[] }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const [media, setMedia] = useState(initial);
  const [kind, setKind] = useState<Kind>("all");
  const [crop, setCrop] = useState<Media | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const shown = media.filter((m) => kind === "all" || m.kind === kind);

  const onFile = (file: File) => {
    const src = URL.createObjectURL(file);
    const item: Media = { id: localId("m"), name: file.name, src, kind: "figure", usedBy: 0, width: 0, height: 0, at: new Date().toISOString() };
    setMedia((m) => [item, ...m]);
    setCrop(item);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ChipRow
          value={kind}
          onChange={setKind}
          className="min-w-0 flex-1"
          options={[
            { value: "all", label: c.all },
            { value: "figure", label: c.figures },
            { value: "cover", label: c.covers },
          ]}
        />
        <Button size="lg" className="h-11 rounded-xl" onClick={() => input.current?.click()}>
          <Upload />
          {c.uploadMedia}
        </Button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={c.uploadMedia}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((m) => (
          <li key={m.id} className="group overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <div className={cn("relative grid aspect-[4/3] place-items-center overflow-hidden", m.kind === "figure" ? "bg-paper" : "bg-muted")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.src} alt={m.name} className={cn("absolute inset-0 m-auto", m.kind === "cover" ? "h-[86%] w-auto rounded-sm shadow-md ring-1 ring-black/5" : "h-full w-full object-contain p-3")} loading="lazy" />
              <button type="button" onClick={() => setCrop(m)} className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-border transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100" aria-label={`${c.crop}: ${m.name}`}>
                <Crop className="size-4" />
              </button>
            </div>
            <div className="p-3">
              <p className="truncate text-[13.5px] font-medium">{m.name}</p>
              <p className="num mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-foreground" suppressHydrationWarning>
                {m.width ? `${fmt.num(m.width)}×${fmt.num(m.height)}` : "—"} · {fmt.relative(m.at)}
              </p>
              <Pill className="mt-2" tone={m.usedBy ? "brand" : "neutral"}>
                {fill(c.usedBy, { n: fmt.num(m.usedBy) })}
              </Pill>
            </div>
          </li>
        ))}
      </ul>

      <ResponsiveSheet open={crop !== null} onOpenChange={(o) => !o && setCrop(null)} title={c.crop} description={crop?.name} className="sm:max-w-xl">
        {crop && <Cropper key={crop.id} media={crop} onSave={() => { setCrop(null); toast.success(c.cropSaved); }} />}
      </ResponsiveSheet>
    </>
  );
}

/** Drag the image inside a fixed frame; the frame's ratio and the zoom are the crop. */
function Cropper({ media, onSave }: { media: Media; onSave: () => void }) {
  const c = useCopy(studioCopy);
  const frame = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState<Ratio>("16:9");
  const [zoom, setZoom] = useState(1);
  return (
    <div>
      <Segmented value={ratio} onChange={setRatio} options={(Object.keys(RATIOS) as Ratio[]).map((r) => ({ value: r, label: r === "free" ? c.free : r }))} size="sm" />
      <div className="mt-4 grid place-items-center rounded-2xl bg-graphite/90 p-4">
        <div ref={frame} className="relative w-full max-w-md overflow-hidden rounded-md bg-paper outline-2 outline-offset-0 outline-white/90" style={{ aspectRatio: RATIOS[ratio] ?? media.width / (media.height || 1) }}>
          <motion.img
            src={media.src}
            alt=""
            drag
            dragConstraints={frame}
            dragElastic={0.08}
            style={{ scale: zoom }}
            className="absolute inset-0 m-auto h-full w-full cursor-grab object-contain active:cursor-grabbing"
            draggable={false}
          />
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="border-[0.5px] border-white/35" />
            ))}
          </div>
        </div>
      </div>
      <label className="mt-4 flex items-center gap-3">
        <span className="text-sm font-medium">{c.zoom}</span>
        <Slider value={[zoom]} min={1} max={3} step={0.05} onValueChange={([z]) => setZoom(z)} className="flex-1" aria-label={c.zoom} />
      </label>
      <p className="mt-3 text-[12.5px] text-muted-foreground">{c.cropNote}</p>
      <Button size="xl" className="mt-4 w-full" onClick={onSave}>
        {c.saveCrop}
      </Button>
    </div>
  );
}
