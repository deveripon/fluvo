"use client";

/*
 * What and why: the Share button and its sheet. A tap draws the card on the phone, shows it, and
 * offers Share (the phone's own share sheet, with the PNG attached) and Save image (Ripon, 2 Dec
 * 2026: share profile, progress and flashcards as an amazing, high-quality photo card). Where the
 * browser cannot share files, Share saves the picture instead and says so.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { dayKey } from "@/lib/day";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import type { SentenceRef, WordRef } from "@/lib/vocab";
import { profileCopy } from "@/features/vocab/profile/copy";
import { dayCard, profileCard, progressCard, sentenceCard, wordCard, type BuildCtx } from "./build";
import { drawCard, type ShareCard } from "./cards";
import { toPng } from "./canvas";
import { shareCopy } from "./copy";

export type ShareWhat = { kind: "profile" } | { kind: "progress" } | { kind: "word"; word: WordRef } | { kind: "sentence"; sentence: SentenceRef } | { kind: "day"; dayId: string };

type Made = { blob: Blob; url: string; name: string; text: string };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

function cardFor(what: ShareWhat, b: BuildCtx): { card: ShareCard; name: string } {
  const date = dayKey();
  switch (what.kind) {
    case "profile":
      return { card: profileCard(b), name: `fluvoc-profile-${date}.png` };
    case "progress":
      return { card: progressCard(b), name: `fluvoc-progress-${date}.png` };
    case "word":
      return { card: wordCard(b, what.word), name: `fluvoc-word-${slug(what.word.en)}.png` };
    case "sentence":
      return { card: sentenceCard(b, what.sentence), name: `fluvoc-sentence-${slug(what.sentence.en)}.png` };
    case "day":
      return { card: dayCard(b, what.dayId), name: `fluvoc-day-${what.dayId}.png` };
  }
}

/**
 * A share control. `look` picks its shape: a round icon button, a labelled button, or a small
 * pill for card faces. It never lets a tap reach the card behind it (the study feed flips cards
 * on tap), including taps inside the sheet, which React passes up through the portal.
 */
export function ShareButton({ what, look = "icon", className, label }: { what: ShareWhat; look?: "icon" | "button" | "pill"; className?: string; label?: string }) {
  const c = useCopy(shareCopy);
  const p = useCopy(profileCopy);
  const { fmt, locale } = usePrefs();
  const [open, setOpen] = useState(false);
  // The sheet mounts on first use only, so a feed of many cards does not carry many closed sheets.
  const [used, setUsed] = useState(false);
  const [made, setMade] = useState<Made | null>(null);
  const [failed, setFailed] = useState(false);
  const urlRef = useRef<string | null>(null);

  const aria = label ?? (what.kind === "profile" ? c.shareProfile : what.kind === "progress" ? c.shareProgress : what.kind === "word" ? c.shareWord : what.kind === "sentence" ? c.shareSentence : c.shareDay);

  const forget = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setMade(null);
  }, []);
  useEffect(() => forget, [forget]);

  const make = async () => {
    setFailed(false);
    forget();
    try {
      const { card, name } = cardFor(what, { c, fmt, locale, status: { statusDone: p.statusDone, statusAhead: p.statusAhead, statusOnTrack: p.statusOnTrack, statusBehind: p.statusBehind, statusEnded: p.statusEnded } });
      const blob = await toPng(await drawCard(card));
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setMade({ blob, url, name, text: card.frame.footer });
    } catch {
      setFailed(true);
    }
  };

  const save = (m: Made) => {
    const a = document.createElement("a");
    a.href = m.url;
    a.download = m.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const shareNow = async () => {
    if (!made) return;
    haptic("tap");
    const file = new File([made.blob], made.name, { type: "image/png" });
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Fluvoc", text: made.text });
      } catch (e) {
        // Closing the phone's share sheet is not an error; anything else falls back to saving.
        if ((e as DOMException)?.name !== "AbortError") {
          save(made);
          toast(c.noShare);
        }
      }
      return;
    }
    save(made);
    toast(c.noShare);
  };

  const onOpen = () => {
    haptic("tap");
    setUsed(true);
    setOpen(true);
    void make();
  };

  const trigger =
    look === "icon" ? (
      <Button type="button" variant="outline" size="icon-xl" className={cn("shrink-0 rounded-full", className)} aria-label={aria} aria-haspopup="dialog" onClick={() => onOpen()}>
        <Share2 className="size-5" aria-hidden />
      </Button>
    ) : look === "pill" ? (
      <Button type="button" size="sm" variant="soft" className={cn("rounded-full", className)} aria-label={aria} aria-haspopup="dialog" onClick={() => onOpen()}>
        <Share2 aria-hidden />
        {c.share}
      </Button>
    ) : (
      <Button type="button" variant="outline" size="lg" className={cn("h-10 rounded-xl", className)} aria-label={aria} aria-haspopup="dialog" onClick={() => onOpen()}>
        <Share2 aria-hidden />
        {c.share}
      </Button>
    );

  return (
    <span data-no-flip="" className="contents" onClick={(e) => e.stopPropagation()}>
      {trigger}
      {used && (
      <ResponsiveSheet
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) forget();
        }}
        title={aria}
        description={c.sheetSub}
        footer={
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="xl"
              variant="outline"
              disabled={!made}
              onClick={() => {
                if (!made) return;
                save(made);
                toast.success(c.saved);
              }}
            >
              <Download aria-hidden />
              {c.save}
            </Button>
            <Button size="xl" disabled={!made} onClick={() => void shareNow()}>
              <Share2 aria-hidden />
              {c.shareNow}
            </Button>
          </div>
        }
      >
        <div data-no-flip="" className="flex justify-center pb-2">
          {made ? (
            // eslint-disable-next-line @next/next/no-img-element -- a picture made on the phone (blob URL)
            <img src={made.url} alt={c.preview} width={1080} height={1350} className="aspect-[4/5] h-auto max-h-[50dvh] w-auto max-w-full rounded-2xl shadow-lg ring-1 ring-border" />
          ) : (
            <div className="grid aspect-[4/5] max-h-[50dvh] w-full max-w-[22rem] place-items-center rounded-2xl bg-brand-soft text-[14px] font-medium text-brand-ink" role="status">
              {failed ? (
                <span className="flex flex-col items-center gap-3 px-6 text-center">
                  {c.failed}
                  <Button size="sm" variant="outline" onClick={() => void make()}>
                    {c.retry}
                  </Button>
                </span>
              ) : (
                c.making
              )}
            </div>
          )}
        </div>
      </ResponsiveSheet>
      )}
    </span>
  );
}
