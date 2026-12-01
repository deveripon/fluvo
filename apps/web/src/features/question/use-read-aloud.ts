"use client";

import { useCallback, useEffect, useState } from "react";
import type { Question } from "@plusmcq/contracts";
import { optionLabel, romanLabel } from "@/lib/format";
import { useClientValue } from "@/hooks/use-hydrated";
import { speakable } from "@/lib/speakable";

/** Reads a question aloud with the phone's own voice (LNG-04). No audio is downloaded. */
export function useReadAloud() {
  const [speaking, setSpeaking] = useState(false);
  const supported = useClientValue(() => "speechSynthesis" in window, false);

  useEffect(() => () => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  const speak = useCallback(
    (q: Question) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const parts = [q.stem, ...(q.statements ?? []).map((s, i) => `${romanLabel(i)}. ${s}`), ...q.options.map((o, i) => `${optionLabel(i, q.version)}. ${o.text}`)];
      const u = new SpeechSynthesisUtterance(speakable(parts.join(q.version === "bn" ? "। " : ". "), q.version === "bn"));
      const lang = q.version === "bn" ? "bn" : "en";
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
      if (voice) u.voice = voice;
      u.lang = q.version === "bn" ? "bn-BD" : "en-US";
      u.rate = 0.92;
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(u);
    },
    [supported],
  );

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { speak, stop, speaking, supported };
}
