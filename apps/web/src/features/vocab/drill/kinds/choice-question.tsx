"use client";

import { useCallback, useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { useCopy } from "@/i18n/use-copy";
import { cn } from "@/lib/utils";
import { ActionBar, BubbleChoices, CheckButton, DrillScreen, QuestionCard, ToolButton, reactionOf, useChoiceKeys, type KindProps } from "../drill-screen";
import type { ChoiceQuestion as Q } from "../questions";
import { drillCopy } from "../copy";

/** meaning (word → Bangla), blank (sentence gap → word) and listen (sound → word): pick one of four. */
export function ChoiceQuestion(props: KindProps<Q>) {
  const { q, resolved, onResolve } = props;
  const c = useCopy(drillCopy);
  const say = useSpeak();
  const [selected, setSelected] = useState<number | null>(null);
  const check = useCallback(() => {
    if (selected === null || resolved) return;
    onResolve({ outcome: selected === q.answer ? "correct" : "wrong", assisted: false });
  }, [selected, resolved, q.answer, onResolve]);
  useChoiceKeys(!resolved, q.choices.length, setSelected);

  // The listening question plays its word as soon as it appears.
  useEffect(() => {
    if (q.kind !== "listen") return;
    const t = setTimeout(() => say(q.say), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.key]);

  const { react, reaction } = reactionOf(resolved, 0);
  const revealed = Boolean(resolved);
  const filled = selected !== null ? q.choices[selected] : null;

  return (
    <DrillScreen
      {...props}
      onEnter={check}
      actions={
        <ActionBar tools={q.kind === "listen" ? <ToolButton onClick={() => say(q.say)} label={c.listenAgain} icon={<Volume2 />} /> : undefined}>
          <CheckButton disabled={selected === null} onClick={check} />
        </ActionBar>
      }
    >
      {q.kind === "meaning" && (
        <QuestionCard ask={c.askMeaning} emoji={q.emoji} react={react} reaction={reaction} onPicture={() => say(q.say)} label={c.listen}>
          <div className="mt-3 flex items-center justify-center gap-1">
            <p className="display-tight text-center text-[2rem] leading-tight font-semibold">{q.prompt}</p>
            <ListenButton text={q.say} label={c.listen} />
          </div>
          {q.explain.forms && <p className="text-center text-[13px] text-muted-foreground">{q.explain.forms}</p>}
          <BubbleChoices choices={q.choices} answer={q.answer} selected={selected} revealed={revealed} onSelect={setSelected} lang="bn" />
        </QuestionCard>
      )}

      {q.kind === "blank" && (
        <QuestionCard ask={c.askBlank} emoji={q.emoji} react={react} reaction={reaction}>
          <p className="mt-4 font-paper text-[1.25rem] leading-[1.9]">
            {q.before}
            <span
              className={cn(
                "mx-0.5 inline-block min-w-24 rounded-lg border-b-2 px-2 text-center font-sans font-semibold transition-colors",
                !filled && "border-foreground/40 text-transparent",
                filled && !revealed && "border-graphite bg-muted",
                revealed && (selected === q.answer ? "border-primary bg-brand-soft text-brand-ink" : "border-coral bg-coral-soft text-coral-ink line-through"),
              )}
            >
              {filled ?? "_____"}
            </span>
            {revealed && selected !== q.answer && <span className="mx-0.5 inline-block rounded-lg bg-brand-soft px-2 font-sans font-semibold text-brand-ink">{q.answerText}</span>}
            {q.after}
          </p>
          <BubbleChoices choices={q.choices} answer={q.answer} selected={selected} revealed={revealed} onSelect={setSelected} />
        </QuestionCard>
      )}

      {q.kind === "listen" && (
        <section className="rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-6">
          <p className="text-[13.5px] font-semibold text-muted-foreground">{c.askListen}</p>
          <div className="mt-4 flex flex-col items-center">
            <LiveEmoji name="loudspeaker" size={112} label={c.listen} onPress={() => say(q.say)} react={react} reaction={reaction} className="rounded-full bg-lagoon-soft p-5" priority />
            <span className="mt-2 text-[14px] font-medium text-lagoon">{c.listen}</span>
          </div>
          <BubbleChoices choices={q.choices} answer={q.answer} selected={selected} revealed={revealed} onSelect={setSelected} />
        </section>
      )}
    </DrillScreen>
  );
}
