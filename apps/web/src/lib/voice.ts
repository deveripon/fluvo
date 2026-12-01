/**
 * Picks the English voice the phone reads with. Browsers list many voices and the first en-US one
 * is often the flat, robotic default, so this ranks them: the person's own choice first, then the
 * natural and neural voices (Google, Microsoft "Online (Natural)", Apple's enhanced ones), then
 * any American or British English voice (Ripon, 1 Dec 2026: the Talk voice sounded poor).
 */

/** Name fragments of voices that sound natural, best first. */
const GOOD = ["natural", "neural", "premium", "enhanced", "google us english", "google uk english female", "samantha", "aria", "jenny", "guy", "ava", "allison", "daniel", "serena", "google"];

const isEnglish = (v: SpeechSynthesisVoice) => /^en([-_]|$)/i.test(v.lang);

function score(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  const i = GOOD.findIndex((g) => name.includes(g));
  let s = i === -1 ? 0 : 100 - i * 4;
  const lang = v.lang.replace("_", "-").toLowerCase();
  if (lang === "en-us") s += 12;
  else if (lang === "en-gb") s += 10;
  else if (lang.startsWith("en-")) s += 4;
  // Voices that need the network (Google's) usually sound best, but local ones start faster.
  if (v.localService) s += 1;
  return s;
}

/** English voices the browser offers, best first. Empty until the browser has loaded them. */
export function englishVoices(): SpeechSynthesisVoice[] {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
    return window.speechSynthesis
      .getVoices()
      .filter(isEnglish)
      .sort((a, b) => score(b) - score(a));
  } catch {
    return [];
  }
}

/** The voice chosen in settings, kept in step with the store (see vocab-store). */
let preferred = "";
export function setPreferredVoice(voiceURI: string) {
  preferred = voiceURI;
}

/** The voice to use: the one asked for or saved, if still installed, otherwise the best English voice. */
export function pickVoice(voiceURI?: string): SpeechSynthesisVoice | undefined {
  const voices = englishVoices();
  const want = voiceURI || preferred;
  return (want ? voices.find((v) => v.voiceURI === want) : undefined) ?? voices[0];
}

/** Calls `cb` when the browser's voice list changes (Chrome loads it after the page). */
export function onVoicesChanged(cb: () => void): () => void {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
    const synth = window.speechSynthesis;
    synth.addEventListener("voiceschanged", cb);
    return () => synth.removeEventListener("voiceschanged", cb);
  } catch {
    return () => {};
  }
}
