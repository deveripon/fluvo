"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BadgeCheck, Bot, Sparkles, TriangleAlert, X } from "lucide-react";
import type { GeneratedDraft, Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AnswerBubble } from "@/components/brand/answer-bubble";
import { MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { topicById } from "@/data/syllabus";
import { api } from "@/services";
import { QuestionView } from "@/features/question/question-view";
import { studioCopy } from "./copy";

/** AIG-01…05: similar questions from a verified seed, each with a key check, always sent to review. */
export function GeneratorView({ seeds, defaultSeed }: { seeds: Question[]; defaultSeed: string }) {
  const c = useCopy(studioCopy);
  const bi = useBi();
  const router = useRouter();
  const [seedId, setSeedId] = useState(defaultSeed);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [drafts, setDrafts] = useState<GeneratedDraft[]>([]);
  const seed = seeds.find((s) => s.id === seedId) ?? seeds[0];

  const generate = async () => {
    setState("loading");
    setDrafts([]);
    setDrafts(await api.studio.generate(seedId));
    setState("done");
  };

  const sendAll = () => {
    toast.success(fill(c.sentAll, { n: String(drafts.length) }));
    router.push("/cms/review");
  };

  return (
    <div className="lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-8">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 text-sm font-semibold">{c.seed}</p>
        <Select value={seedId} onValueChange={(v) => { setSeedId(v); setState("idle"); setDrafts([]); }}>
          <SelectTrigger className="h-11 w-full" aria-label={c.seed}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {seeds.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.id} · {bi(topicById.get(s.topicId)?.name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="mt-3 rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
          <QuestionView question={seed} number={1} choice={seed.answer} revealed disabled />
        </div>
        <Button size="xl" className="mt-4 w-full" onClick={generate} disabled={state === "loading"}>
          <Sparkles />
          {state === "loading" ? c.generating : c.generate}
        </Button>
        <p className="mt-2 text-[12.5px] text-muted-foreground">{c.genSub}</p>
      </aside>

      <div className="mt-8 lg:mt-0">
        {state === "idle" && (
          <div className="grid min-h-64 place-items-center rounded-3xl border-2 border-dashed p-8 text-center text-muted-foreground">
            <p className="max-w-xs text-[14.5px]">{c.genEmpty}</p>
          </div>
        )}
        {state === "loading" && (
          <ul className="space-y-4">
            {[0, 1, 2].map((i) => (
              <li key={i} className="rounded-2xl bg-card p-5 ring-1 ring-border">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-4 h-5 w-full" />
                <Skeleton className="mt-2 h-5 w-2/3" />
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[0, 1, 2, 3].map((k) => (
                    <Skeleton key={k} className="h-9" />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
        {state === "done" && (
          <>
            <ul className="space-y-4">
              <AnimatePresence initial>
                {drafts.map((d, i) => (
                  <motion.li key={d.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.12 } }} exit={{ opacity: 0, x: 40, height: 0 }}>
                    <DraftCard draft={d} version={seed.version} onDiscard={() => setDrafts((x) => x.filter((y) => y.id !== d.id))} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {drafts.length > 0 && (
              <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+1rem)] mt-5 flex justify-end">
                <Button size="xl" className="shadow-lg" onClick={sendAll}>
                  {fill(c.sendAllN, { n: String(drafts.length) })}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function DraftCard({ draft, version, onDiscard }: { draft: GeneratedDraft; version: "bn" | "en"; onDiscard: () => void }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const k = draft.keyCheck;
  return (
    <article className="rounded-2xl bg-card p-5 ring-1 ring-border">
      <div className="flex items-center gap-2">
        <Pill tone="rose">
          <Bot />
          {c.aiLabel}
        </Pill>
        <Pill tone={k.agrees ? "brand" : "coral"}>
          {k.agrees ? <BadgeCheck /> : <TriangleAlert />}
          {fill(k.agrees ? c.keyAgrees : c.keyDisagrees, { p: fmt.pct(k.confidence) })}
        </Pill>
        <Button variant="ghost" size="icon-sm" className="ml-auto" onClick={onDiscard} aria-label={c.discard}>
          <X />
        </Button>
      </div>
      <MathText text={draft.stem} className="mt-3 block font-paper text-[1.05rem] leading-relaxed" />
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {draft.options.map((o, i) => {
          const key = i === draft.answer;
          return (
            <li key={i} className={cn("rounded-xl px-3 py-2 ring-1", key ? "bg-brand-soft ring-primary/40" : "bg-surface-2 ring-border")}>
              <span className="flex items-center gap-2.5 font-paper">
                <AnswerBubble label={optionLabel(i, version)} state={key ? "correct" : "idle"} size="sm" />
                <MathText text={o} />
              </span>
              <span className={cn("mt-1 block pl-8 text-[12.5px]", key ? "text-brand-ink" : "text-muted-foreground")}>
                <MathText text={draft.distractorWhy[i]} />
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 rounded-xl bg-paper px-3 py-2 ring-1 ring-paper-line">
        <p className="text-[12px] text-muted-foreground">{c.explanation}</p>
        <MathText text={draft.explanation} className="block font-paper text-[14.5px]" />
      </div>
    </article>
  );
}
