"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useClientValue } from "@/hooks/use-hydrated";
import { pickVoice } from "@/lib/voice";

/* ---------- Speech recognition (Web Speech API, en-US) ---------- */

interface RecResult {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecEvent {
  resultIndex: number;
  results: ArrayLike<RecResult>;
}
interface Recognizer {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecCtor = new () => Recognizer;

function recognizerCtor(): RecCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export type MicError = "blocked" | "nothing" | null;

/**
 * Listens in English with live interim text. `start()` then `stop()` (hold to talk), or `start()`
 * and let the browser end it on silence (tap). While `keepAlive` is on, an early end on silence
 * restarts so a long hold is not cut off. The finished text goes to `onDone`.
 */
export function useRecognizer(onDone: (text: string) => void) {
  const supported = useClientValue(() => Boolean(recognizerCtor()), false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<MicError>(null);
  const rec = useRef<Recognizer | null>(null);
  const finalText = useRef("");
  const liveText = useRef("");
  const keepAlive = useRef(false);
  const cancelled = useRef(false);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => () => rec.current?.abort(), []);

  const start = useCallback((hold: boolean) => {
    const Ctor = recognizerCtor();
    if (!Ctor || rec.current) return;
    finalText.current = "";
    liveText.current = "";
    keepAlive.current = hold;
    cancelled.current = false;
    setInterim("");
    setError(null);
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText.current = `${finalText.current} ${res[0].transcript}`.trim();
        else live += res[0].transcript;
      }
      liveText.current = live.trim();
      setInterim(`${finalText.current} ${liveText.current}`.trim());
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        keepAlive.current = false;
        setError("blocked");
      }
    };
    r.onend = () => {
      if (keepAlive.current && !cancelled.current) {
        // Fold any interim words into the final text before listening on.
        if (liveText.current) finalText.current = `${finalText.current} ${liveText.current}`.trim();
        liveText.current = "";
        try {
          r.start();
          return;
        } catch {
          /* could not restart: finish below */
        }
      }
      rec.current = null;
      setListening(false);
      const text = `${finalText.current} ${liveText.current}`.trim();
      setInterim("");
      if (cancelled.current) return;
      if (text) done.current(text);
      else setError((prev) => prev ?? "nothing");
    };
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      rec.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    keepAlive.current = false;
    rec.current?.stop();
  }, []);

  /** Tap mode: stop restarting and let the browser end on the pause. */
  const letEnd = useCallback(() => {
    keepAlive.current = false;
  }, []);

  const cancel = useCallback(() => {
    keepAlive.current = false;
    cancelled.current = true;
    rec.current?.abort();
  }, []);

  return { supported, listening, interim, error, start, stop, letEnd, cancel, clearError: () => setError(null) };
}

/* ---------- Speech synthesis (en-US, the learner's rate) ---------- */

/** Reads replies aloud; `speakingId` says which message is being read so its bubble can show it. */
export function useSpeaker() {
  const supported = useClientValue(() => "speechSynthesis" in window, false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const stop = useCallback(() => {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* no engine */
    }
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id: string, text: string, rate: number, voiceURI?: string) => {
    if (!text.trim()) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(voiceURI);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? "en-US";
      u.rate = rate;
      u.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      u.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
      setSpeakingId(id);
      synth.speak(u);
    } catch {
      setSpeakingId(null);
    }
  }, []);

  useEffect(
    () => () => {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* no engine */
      }
    },
    [],
  );

  return { supported, speakingId, speak, stop };
}
