"use client";

import { ShareButton } from "@/features/vocab/share/share-button";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { ForwardLink } from "@/components/shared/nav-link";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { Button } from "@/components/ui/button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { GROUP_LABEL, dayLabel, speakableWord, type WordRef } from "@/lib/vocab";
import { learnCopy } from "./copy";
import { LevelBars } from "./level-bars";
import { ListenButton, useSpeak } from "./listen-button";
import { useLevelLabel, useWordLevel } from "./word-row";
import { useMarkLearned } from "./mark-learned";
import { useVocab } from "@/stores/vocab-store";

/**
 * One word up close: big picture, meaning, verb forms, the example in both languages, and ways to
 * study it or, once read here, to count it as learned.
 */
export function WordSheet({ word, open, onOpenChange }: { word?: WordRef; open: boolean; onOpenChange: (o: boolean) => void }) {
  return word ? <WordSheetBody word={word} open={open} onOpenChange={onOpenChange} /> : null;
}

function WordSheetBody({ word, open, onOpenChange }: { word: WordRef; open: boolean; onOpenChange: (o: boolean) => void }) {
  const c = useCopy(learnCopy);
  const bi = useBi();
  const { locale } = usePrefs();
  const fmt = useFormat();
  const say = useSpeak();
  const { level, hard } = useWordLevel(word.id);
  const levelLabel = useLevelLabel(level, hard);
  const spoken = speakableWord(word);
  const learned = useVocab((s) => Boolean(s.cards[word.id]));
  const markLearned = useMarkLearned();

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={<span className="num text-[13px] font-medium text-muted-foreground">{`${dayLabel(word.dayId, locale)} · ${bi(GROUP_LABEL[word.group])}`}</span>}
      description={<span className="sr-only">{word.en}</span>}
      footer={
        learned ? (
          <Button asChild size="xl" className="w-full">
            <ForwardLink href={`/study/word?id=${encodeURIComponent(word.id)}`}>{c.studyWord}</ForwardLink>
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button asChild size="xl" variant="outline">
              <ForwardLink href={`/study/word?id=${encodeURIComponent(word.id)}`}>{c.studyWord}</ForwardLink>
            </Button>
            <Button size="xl" onClick={() => markLearned(word.id, word.dayId)}>
              {c.markLearned}
            </Button>
          </div>
        )
      }
    >
      <div className="flex flex-col items-center pt-1 pb-2 text-center">
        <LiveEmoji name={word.emoji} size={104} label={fill(c.listen, { w: word.forms ?? word.en })} onPress={() => say(spoken)} priority />
        <p className="display-tight mt-3 text-[1.9rem] leading-tight font-semibold">{word.en}</p>
        <p className="mt-1 text-[17px] text-muted-foreground">{word.bn}</p>
        <div className="mt-3 flex items-center gap-2.5">
          <LevelBars level={level} hard={hard} label={levelLabel} />
          <span className={hard ? "text-[12.5px] font-medium text-coral" : "text-[12.5px] text-muted-foreground"}>{levelLabel}</span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <ListenButton text={spoken} label={c.listenWord}>
            {c.listenWord}
          </ListenButton>
          <ShareButton what={{ kind: "word", word }} look="pill" />
        </div>
      </div>

      {word.forms && (
        <div className="mt-2">
          <p className="mb-1.5 text-[13px] font-semibold text-muted-foreground">{c.forms}</p>
          <div className="grid grid-cols-3 gap-2">
            {word.forms.split(/\s*–\s*/).map((f, i) => (
              <div key={i} className="rounded-xl bg-muted px-2 py-2.5 text-center">
                <span className="num block text-[11px] text-muted-foreground">{fmt.num(i + 1)}</span>
                <span className="block truncate text-[15px] font-semibold">{f}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4">
        <p className="mb-1.5 text-[13px] font-semibold text-muted-foreground">{c.example}</p>
        <div className="flex items-start gap-2 rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
          <div className="min-w-0 flex-1">
            <p className="font-paper text-[16.5px] leading-relaxed">{word.example}</p>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">{word.exampleBn}</p>
          </div>
          <ListenButton text={word.example} label={c.listenExample} className="-mt-1 -mr-1" />
        </div>
      </div>
    </ResponsiveSheet>
  );
}
