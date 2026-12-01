"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { ActionBar, CheckButton, DrillScreen, QuestionCard, ToolButton, reactionOf, type KindProps } from "../drill-screen";
import { gradeTyped, type TypeQuestion as Q } from "../questions";
import { drillCopy } from "../copy";

/** The Bangla meaning and the picture; type the English word. A miss shows a letter hint and one more try. */
export function TypeQuestion(props: KindProps<Q>) {
  const { q, resolved, onResolve } = props;
  const c = useCopy(drillCopy);
  const [value, setValue] = useState("");
  const [hinted, setHinted] = useState(false);
  const [misses, setMisses] = useState(0);

  const check = () => {
    if (resolved || !value.trim()) return;
    const verdict = gradeTyped(value, q.target);
    if (verdict === "wrong" && misses === 0) {
      haptic("error");
      setMisses(1);
      setHinted(true);
      return;
    }
    onResolve({ outcome: verdict, assisted: hinted });
  };

  const { react, reaction } = reactionOf(resolved, misses);

  return (
    <DrillScreen
      {...props}
      actions={
        <ActionBar
          tools={
            <>
              <ToolButton onClick={() => setHinted(true)} disabled={hinted} label={c.hint} icon={<Lightbulb />} />
              <button type="button" onClick={() => onResolve({ outcome: "wrong", assisted: false })} className="h-12 rounded-xl px-2.5 text-[13px] font-medium text-muted-foreground hover:bg-muted">
                {c.dontKnow}
              </button>
            </>
          }
        >
          <CheckButton disabled={!value.trim()} onClick={check} />
        </ActionBar>
      }
    >
      <QuestionCard ask={c.askType} emoji={q.emoji} react={react} reaction={reaction}>
        <p className="mt-3 text-center text-[1.6rem] leading-snug font-semibold" lang="bn">
          {q.prompt}
        </p>
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <label className="sr-only" htmlFor={`type-${q.key}`}>
            {c.yourAnswer}
          </label>
          <Input
            id={`type-${q.key}`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            readOnly={Boolean(resolved)}
            placeholder={c.typePlaceholder}
            autoFocus
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            lang="en"
            className={cn(
              "h-14 rounded-xl bg-card text-center text-[1.3rem] font-semibold md:text-[1.3rem]",
              resolved?.outcome === "correct" && "bg-brand-soft text-brand-ink ring-1 ring-primary/50",
              resolved?.outcome === "almost" && "bg-marigold-soft text-marigold-ink",
              resolved?.outcome === "wrong" && "bg-coral-soft text-coral-ink line-through",
            )}
          />
        </form>
        {hinted && !resolved && (
          <div className="mt-3 rounded-xl bg-lagoon-soft px-3 py-2.5 text-center text-lagoon-ink" role="status">
            {misses > 0 && <p className="text-[13px] font-medium">{c.tryAgain}</p>}
            <p className="font-mono text-[1.15rem] tracking-wide">{fill(c.hintLine, { h: q.hint })}</p>
          </div>
        )}
      </QuestionCard>
    </DrillScreen>
  );
}
