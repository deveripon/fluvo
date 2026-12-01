"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useClientValue } from "@/hooks/use-hydrated";

/** The parts of the Web Speech API used here; TypeScript's DOM types do not include it. */
interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionEvent {
  results: ArrayLike<ArrayLike<RecognitionAlternative>>;
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export type HearResult = { kind: "heard"; alternatives: string[] } | { kind: "nothing" } | { kind: "denied" } | { kind: "unavailable" };

/** One-shot English speech recognition: `hear()` listens once and resolves with what was said. */
export function useSpeechCheck() {
  const supported = useClientValue(() => Boolean(recognitionCtor()), false);
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognition | null>(null);

  useEffect(() => () => rec.current?.abort(), []);

  const hear = useCallback(
    () =>
      new Promise<HearResult>((resolve) => {
        const Ctor = recognitionCtor();
        if (!Ctor) return resolve({ kind: "unavailable" });
        let settled = false;
        const done = (r: HearResult) => {
          if (settled) return;
          settled = true;
          setListening(false);
          rec.current = null;
          resolve(r);
        };
        try {
          window.speechSynthesis?.cancel();
          const r = new Ctor();
          r.lang = "en-US";
          r.interimResults = false;
          r.continuous = false;
          r.maxAlternatives = 4;
          r.onresult = (e) => {
            const first = e.results[0];
            const alternatives = first ? Array.from({ length: first.length }, (_, i) => first[i].transcript) : [];
            done(alternatives.length ? { kind: "heard", alternatives } : { kind: "nothing" });
          };
          r.onerror = (e) => done(e.error === "not-allowed" || e.error === "service-not-allowed" ? { kind: "denied" } : e.error === "no-speech" || e.error === "aborted" ? { kind: "nothing" } : { kind: "unavailable" });
          r.onend = () => done({ kind: "nothing" });
          rec.current = r;
          setListening(true);
          r.start();
        } catch {
          done({ kind: "unavailable" });
        }
      }),
    [],
  );

  const stop = useCallback(() => rec.current?.abort(), []);
  return { supported, listening, hear, stop };
}
