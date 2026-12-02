"use client";

/*
 * What and why: the Share button and its sheet. A tap draws the card on the phone, shows it, and
 * offers Share (the phone's own share sheet, with the PNG attached) and Save image (Ripon, 2 Dec
 * 2026: share profile, progress, flashcards, phrases, idioms, verbs and the rest as an amazing,
 * high-quality photo card). A size choice makes the same card as a Facebook post (4:5) or a story
 * (9:16). Where the browser cannot share files, Share saves the picture instead and says so.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import type { ResolvedCopy } from "@/i18n/copy";
import { useCopy } from "@/i18n/use-copy";
import { dayKey } from "@/lib/day";
import type { Idiom, IrregularVerb, Mistake, Phrase, PhraseSet } from "@/lib/grammar";
import { haptic } from "@/lib/haptics";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { SentenceRef, WordRef } from "@/lib/vocab";
import { profileCopy } from "@/features/vocab/profile/copy";
import { dayCard, idiomCard, mistakeCard, phraseCard, profileCard, progressCard, resultCard, sentenceCard, tenseCard, verbCard, wordCard, type BuildCtx, type RoundResult } from "./build";
import { drawCard, type ShareCard } from "./cards";
import { SIZES, toPng, type CardSize } from "./canvas";
import { shareCopy } from "./copy";

export type ShareWhat =
  | { kind: "profile" }
  | { kind: "progress" }
  | { kind: "word"; word: WordRef }
  | { kind: "sentence"; sentence: SentenceRef }
  | { kind: "day"; dayId: string }
  | { kind: "idiom"; idiom: Idiom }
  | { kind: "phrase"; phrase: Phrase; set: PhraseSet }
  | { kind: "verb"; verb: IrregularVerb }
  | { kind: "mistake"; mistake: Mistake }
  | { kind: "tense"; tenseId: string }
  | { kind: "result"; result: RoundResult };

type Made = { blob: Blob; url: string; name: string; text: string; size: CardSize };
type C = ResolvedCopy<typeof shareCopy>;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

function cardFor(what: ShareWhat, b: BuildCtx): { card: ShareCard; name: string } {
  const date = dayKey();
  switch (what.kind) {
    case "profile":
      return { card: profileCard(b), name: `fluvoc-profile-${date}` };
    case "progress":
      return { card: progressCard(b), name: `fluvoc-progress-${date}` };
    case "word":
      return { card: wordCard(b, what.word), name: `fluvoc-word-${slug(what.word.en)}` };
    case "sentence":
      return { card: sentenceCard(b, what.sentence), name: `fluvoc-sentence-${slug(what.sentence.en)}` };
    case "day":
      return { card: dayCard(b, what.dayId), name: `fluvoc-day-${what.dayId}` };
    case "idiom":
      return { card: idiomCard(b, what.idiom), name: `fluvoc-idiom-${slug(what.idiom.en)}` };
    case "phrase":
      return { card: phraseCard(b, what.phrase, what.set), name: `fluvoc-phrase-${slug(what.phrase.en)}` };
    case "verb":
      return { card: verbCard(b, what.verb), name: `fluvoc-verb-${slug(what.verb.base)}` };
    case "mistake":
      return { card: mistakeCard(b, what.mistake), name: `fluvoc-mistake-${slug(what.mistake.right)}` };
    case "tense":
      return { card: tenseCard(b, what.tenseId), name: `fluvoc-tense-${what.tenseId}` };
    case "result":
      return { card: resultCard(b, what.result), name: `fluvoc-score-${date}` };
  }
}

const ARIA: Record<ShareWhat["kind"], keyof C> = {
  profile: "shareProfile",
  progress: "shareProgress",
  word: "shareWord",
  sentence: "shareSentence",
  day: "shareDay",
  idiom: "shareIdiom",
  phrase: "sharePhrase",
  verb: "shareVerb",
  mistake: "shareMistake",
  tense: "shareTense",
  result: "shareResult",
};

/**
 * A share control. `look` picks its shape: a round icon button, a quiet icon for dense rows, a
 * labelled button, or a small pill for card faces. It never lets a tap reach the card behind it
 * (the study feed flips cards on tap), including taps inside the sheet, which React passes up
 * through the portal.
 */
export function ShareButton({ what, look = "icon", className, label }: { what: ShareWhat; look?: "icon" | "quiet" | "button" | "pill"; className?: string; label?: string }) {
  const c = useCopy(shareCopy);
  const p = useCopy(profileCopy);
  const { fmt, locale } = usePrefs();
  const [open, setOpen] = useState(false);
  // The sheet mounts on first use only, so a list of many rows does not carry many closed sheets.
  const [used, setUsed] = useState(false);
  const [size, setSize] = useState<CardSize>("post");
  const [made, setMade] = useState<Made | null>(null);
  const [failed, setFailed] = useState(false);
  const urlRef = useRef<string | null>(null);
  // A newer request wins, so switching size quickly never shows the older picture.
  const runRef = useRef(0);

  const aria = label ?? (c[ARIA[what.kind]] as string);

  const forget = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setMade(null);
  }, []);
  useEffect(() => forget, [forget]);

  const make = async (at: CardSize) => {
    const run = ++runRef.current;
    setFailed(false);
    forget();
    try {
      const { card, name } = cardFor(what, { c, fmt, locale, status: { statusDone: p.statusDone, statusAhead: p.statusAhead, statusOnTrack: p.statusOnTrack, statusBehind: p.statusBehind, statusEnded: p.statusEnded } });
      const blob = await toPng(await drawCard(card, at));
      if (run !== runRef.current) return;
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setMade({ blob, url, name: `${name}${at === "story" ? "-story" : ""}.png`, text: card.frame.footer, size: at });
    } catch {
      if (run === runRef.current) setFailed(true);
    }
  };

  const save = (m: Made) => {
    track({ event: "share_card", props: { kind: what.kind, size: m.size, how: "save" } });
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
        track({ event: "share_card", props: { kind: what.kind, size: made.size, how: "share" } });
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
    void make(size);
  };

  const trigger =
    look === "icon" ? (
      <Button type="button" variant="outline" size="icon-xl" className={cn("shrink-0 rounded-full", className)} aria-label={aria} aria-haspopup="dialog" onClick={() => onOpen()}>
        <Share2 className="size-5" aria-hidden />
      </Button>
    ) : look === "quiet" ? (
      <button
        type="button"
        className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none active:bg-muted", className)}
        aria-label={aria}
        aria-haspopup="dialog"
        onClick={() => onOpen()}
      >
        <Share2 className="size-[18px]" aria-hidden />
      </button>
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

  const ratio = SIZES[size].w / SIZES[size].h;

  return (
    <span data-no-flip="" className="contents" onClick={(e) => e.stopPropagation()}>
      {trigger}
      {used && (
        <ResponsiveSheet
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) {
              runRef.current++;
              forget();
            }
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
          <div data-no-flip="" className="flex flex-col items-center gap-3 pb-2">
            <Segmented
              size="sm"
              ariaLabel={c.sizeLabel}
              className="w-full max-w-[20rem]"
              value={size}
              onChange={(s) => {
                if (s === size) return;
                setSize(s);
                void make(s);
              }}
              options={[
                { value: "post", label: c.sizePost },
                { value: "story", label: c.sizeStory },
              ]}
            />
            {made && made.size === size ? (
              // eslint-disable-next-line @next/next/no-img-element -- a picture made on the phone (blob URL)
              <img src={made.url} alt={c.preview} width={SIZES[size].w} height={SIZES[size].h} style={{ aspectRatio: ratio }} className="h-[min(50dvh,30rem)] w-auto max-w-full rounded-2xl shadow-lg ring-1 ring-border" />
            ) : (
              <div style={{ aspectRatio: ratio }} className="grid h-[min(50dvh,30rem)] max-w-full place-items-center rounded-2xl bg-brand-soft text-[14px] font-medium text-brand-ink" role="status">
                {failed ? (
                  <span className="flex flex-col items-center gap-3 px-6 text-center">
                    {c.failed}
                    <Button size="sm" variant="outline" onClick={() => void make(size)}>
                      {c.retry}
                    </Button>
                  </span>
                ) : (
                  <span className="px-4 text-center">{c.making}</span>
                )}
              </div>
            )}
          </div>
        </ResponsiveSheet>
      )}
    </span>
  );
}
