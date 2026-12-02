"use client";

import { ShareButton } from "@/features/vocab/share/share-button";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/shared/pill";
import { LiveEmoji } from "@/components/media/live-emoji";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { usePrefs } from "@/components/providers/prefs-provider";
import { haptic } from "@/lib/haptics";
import { dayLabel, GROUP_LABEL, speak, speakableWord } from "@/lib/vocab";
import { useVocab } from "@/stores/vocab-store";
import { cn } from "@/lib/utils";
import { studyCopy } from "./copy";
import type { StudyItem } from "./queue";

export type Face = "front" | "back";

/** What the speech engine reads for a card's answer side. */
export const speakableOf = (item: StudyItem) => (item.kind === "word" ? speakableWord(item.word) : item.sentence.en);

/** Mark for elements that must not reveal the card when tapped (see the feed card's tap handler). */
const NO_FLIP = { "data-no-flip": "" } as const;

function ListenPill({ text, label }: { text: string; label: string }) {
  const rate = useVocab((s) => s.settings.rate);
  return (
    <Button
      {...NO_FLIP}
      type="button"
      size="sm"
      variant="soft"
      className="rounded-full"
      onClick={() => {
        haptic("tap");
        speak(text, rate);
      }}
    >
      <Volume2 aria-hidden />
      {label}
    </Button>
  );
}

/** One side of a study card: a word or a sentence, question or answer. */
export function CardFace({ item, face, react, reaction }: { item: StudyItem; face: Face; react: number; reaction: "pop" | "wiggle" }) {
  const c = useCopy(studyCopy);
  const bi = useBi();
  const { locale } = usePrefs();
  const settings = useVocab((s) => s.settings);
  const emoji = item.kind === "word" ? item.word.emoji : item.sentence.emoji;
  const dayId = item.kind === "word" ? item.word.dayId : item.sentence.dayId;
  const meta = item.kind === "word" ? `${bi(GROUP_LABEL[item.word.group])} · ${dayLabel(dayId, locale)}` : `${c.sentence} · ${dayLabel(dayId, locale)}`;

  // Tapping the picture reads the English aloud. On the question side it only speaks when that
  // gives nothing away: an English word shown on the front.
  const canHear = face === "back" || (item.kind === "word" && !settings.bnFirst);
  const heard = item.kind === "word" ? item.word.en : item.sentence.en;
  const picture = (size: number) => (
    <span {...NO_FLIP} className="inline-grid">
      <LiveEmoji
        name={emoji}
        size={size}
        react={react}
        reaction={reaction}
        priority={face === "front"}
        label={canHear ? fill(c.hear, { w: heard }) : undefined}
        onPress={() => {
          haptic("tap");
          if (canHear) speak(speakableOf(item), settings.rate);
        }}
      />
    </span>
  );

  if (face === "front") {
    const word = item.kind === "word" ? item.word : undefined;
    const prompt = word ? (settings.bnFirst ? word.bn : word.en) : item.kind === "sentence" ? item.sentence.bn : "";
    const hint = word ? (word.forms ? c.hintVerb : settings.bnFirst ? c.hintWordBn : c.hintWord) : c.hintSentence;
    return (
      <div className="flex h-full min-h-[21rem] flex-col justify-between p-6">
        <p className="text-[13px] text-muted-foreground">{meta}</p>
        <div className="flex flex-col items-center text-center">
          {picture(112)}
          <p className={cn("mt-5 font-paper leading-snug font-semibold text-balance", word ? "text-[2rem]" : "text-[1.4rem]")} lang={word && !settings.bnFirst ? "en" : "bn"}>
            {prompt}
          </p>
        </div>
        <p className="text-center text-[13px] text-muted-foreground">{hint}</p>
      </div>
    );
  }

  if (item.kind === "sentence") {
    const x = item.sentence;
    return (
      <div className="flex h-full min-h-[21rem] flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[13px] text-muted-foreground">{meta}</p>
          {picture(56)}
        </div>
        <p className="mt-4 font-paper text-[1.45rem] leading-snug font-semibold" lang="en">
          {x.en}
        </p>
        <p className="mt-2 text-[15px] text-muted-foreground" lang="bn">
          {x.bn}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Pill tone="lagoon" className="h-auto min-h-6 py-0.5 whitespace-normal">
            {x.note}
          </Pill>
        </div>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <ListenPill text={x.en} label={c.listen} />
          <ShareButton what={{ kind: "sentence", sentence: x }} look="pill" />
        </div>
      </div>
    );
  }

  const w = item.word;
  return (
    <div className="flex h-full min-h-[21rem] flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] text-muted-foreground">{meta}</p>
          <p className="mt-2 font-paper text-[1.7rem] leading-tight font-semibold" lang="en">
            {w.en}
          </p>
        </div>
        {picture(56)}
      </div>
      <p className="mt-2 text-[1.2rem] font-semibold" lang="bn">
        {w.bn}
      </p>
      {w.forms && (
        <div className="mt-3 rounded-xl bg-surface-2 px-3 py-2">
          <p className="text-[12px] text-muted-foreground">{c.forms}</p>
          <p className="font-paper text-[1.1rem] font-semibold" lang="en">
            {w.forms}
          </p>
        </div>
      )}
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-[12px] text-muted-foreground">{c.example}</p>
        <p className="mt-1 font-paper text-[16px] leading-relaxed" lang="en">
          {w.example}
        </p>
        <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground" lang="bn">
          {w.exampleBn}
        </p>
      </div>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <ListenPill text={speakableWord(w)} label={c.listen} />
        <ListenPill text={w.example} label={c.listenExample} />
        <ShareButton what={{ kind: "word", word: w }} look="pill" />
      </div>
    </div>
  );
}
