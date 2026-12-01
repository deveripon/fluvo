"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, useTransition } from "react";
import { Camera, ImageUp, ScanLine, Search, SearchX } from "lucide-react";
import type { Question, StemSet } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MathText } from "@/components/shared/math-text";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PHOTO_DEMO } from "@/data/tutor";
import { QuestionView } from "@/features/question/question-view";
import { photoCopy } from "./copy";
import { matchPhoto } from "./actions";

type Step = "pick" | "reading" | "result";
type Match = { question: Question; stemSet?: StemSet; score: number } | null;

/**
 * PHO-01, PHO-02: photo → text → bank match first, tutor second. The text is always editable and
 * every edit can be searched again. The prototype reads the sample photo; for the student's own
 * photo the OCR service isn't connected, so they type or fix the text and the bank search is real.
 */
export function PhotoDoubt() {
  const c = useCopy(photoCopy);
  const { fmt } = usePrefs();
  const [step, setStep] = useState<Step>("pick");
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"ocr" | "search">("ocr");
  const [match, setMatch] = useState<Match | undefined>(undefined);
  const [searchedText, setSearchedText] = useState("");
  const [ownPhoto, setOwnPhoto] = useState(false);
  const [pending, start] = useTransition();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);

  function search(t: string) {
    setSearchedText(t);
    start(async () => setMatch(t.trim() ? await matchPhoto(t) : undefined));
  }

  function run(src: string, sample: boolean) {
    setImage(src);
    setOwnPhoto(!sample);
    setMatch(undefined);
    setStep("reading");
    setPhase("ocr");
    setTimeout(() => setPhase("search"), 1300);
    setTimeout(() => {
      const read = sample ? PHOTO_DEMO.ocrText : "";
      setText(read);
      setStep("result");
      if (read) search(read);
    }, sample ? 2400 : 1200);
  }
  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) run(URL.createObjectURL(f), false);
  }

  return (
    <div>
      <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      <input ref={gallery} type="file" accept="image/*" className="hidden" onChange={onFile} />
      <AnimatePresence mode="wait">
        {step === "pick" && (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid aspect-[4/3] place-items-center rounded-3xl border-2 border-dashed border-border bg-card text-center">
              <div className="px-6">
                <ScanLine className="mx-auto size-12 text-muted-foreground" aria-hidden />
                <p className="mt-3 text-[15px] text-muted-foreground">{c.tips}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button size="xl" onClick={() => camera.current?.click()}>
                <Camera />
                {c.take}
              </Button>
              <Button size="xl" variant="secondary" onClick={() => gallery.current?.click()}>
                <ImageUp />
                {c.upload}
              </Button>
            </div>
            <Button size="xl" variant="ghost" className="mt-2 w-full" onClick={() => run("/images/sample-question.svg", true)}>
              {c.sample}
            </Button>
            <p className="mt-2 text-center text-[12.5px] text-muted-foreground">{c.limit}</p>
          </motion.div>
        )}
        {step !== "pick" && image && (
          <motion.div key="work" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="relative overflow-hidden rounded-3xl bg-muted ring-1 ring-border">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the student's own photo */}
              <img src={image} alt="" className="max-h-72 w-full object-contain" />
              {step === "reading" && (
                <>
                  <motion.span className="absolute inset-x-0 h-0.5 bg-primary shadow-[0_0_16px_4px_var(--primary)]" initial={{ top: "0%" }} animate={{ top: ["0%", "100%", "0%"] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }} />
                  <span className="absolute inset-x-0 bottom-0 bg-background/90 px-4 py-2.5 text-center text-sm font-medium">{phase === "ocr" ? c.reading : c.searching}</span>
                </>
              )}
            </div>
            {step === "result" && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-semibold">{ownPhoto ? c.typeText : c.readText}</p>
                  <p className="text-[12.5px] text-muted-foreground">{ownPhoto ? c.typeHint : c.editHint}</p>
                  <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={c.typePlaceholder} className="mt-2 min-h-24 font-paper text-[15px]" />
                  <Button size="lg" variant={text !== searchedText ? "default" : "outline"} className="mt-2 h-10 rounded-xl" disabled={pending || text.trim().length < 8 || text === searchedText} onClick={() => search(text)}>
                    <Search />
                    {searchedText ? c.searchAgain : c.searchBank}
                  </Button>
                </div>
                {pending && <p className="text-sm text-muted-foreground">{c.searching}</p>}
                {!pending && match && (
                  <div className="rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-primary">{c.match}</span>
                      <Pill tone="brand">{fill(c.confidence, { p: fmt.pct(match.score) })}</Pill>
                    </div>
                    <QuestionView question={match.question} number={1} stemSet={match.stemSet} stemFirstNumber={1} choice={null} revealed />
                    <MathText text={match.question.explanation} as="div" className="mt-4 font-paper text-[15px] leading-relaxed text-foreground/85" />
                    <p className="mt-3 text-[12.5px] text-muted-foreground">{c.verifiedNote}</p>
                  </div>
                )}
                {!pending && match === null && (
                  <div className="flex gap-3 rounded-2xl bg-muted p-4">
                    <SearchX className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
                    <div>
                      <p className="font-semibold">{c.noMatch}</p>
                      <p className="text-[13.5px] text-muted-foreground">{c.noMatchBody}</p>
                    </div>
                  </div>
                )}
                <div className="grid gap-2 sm:grid-cols-3">
                  {match && (
                    <Button asChild size="xl">
                      <ForwardLink href={`/practice/similar/${match.question.id}`}>{c.practiseSimilar}</ForwardLink>
                    </Button>
                  )}
                  <Button asChild size="xl" variant={match ? "secondary" : "default"}>
                    <ForwardLink href={text.trim() ? `/tutor?q=${encodeURIComponent(text.trim().slice(0, 400))}` : "/tutor"}>{c.askTutor}</ForwardLink>
                  </Button>
                  <Button size="xl" variant="ghost" onClick={() => { setStep("pick"); setImage(null); setMatch(undefined); setText(""); setSearchedText(""); }}>
                    {c.another}
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
