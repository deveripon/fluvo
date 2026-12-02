// The video's timeline, shared by the screen capture and the stage, so scroll positions match frame by frame.
// Cuts land on bar lines of the 120 BPM music (one bar = 2 s).
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const SCENES = [
  { id: "hook", start: 0, end: 4 },
  { id: "brand", start: 4, end: 8 },
  { id: "words", start: 8, end: 14, scroll: { from: 1.6, to: 5.4, px: 1150 } },
  { id: "cards", start: 14, end: 20 },
  { id: "grammar", start: 20, end: 26, scroll: { from: 1.4, to: 5.2, px: 820 } },
  { id: "practice", start: 26, end: 32 },
  { id: "share", start: 32, end: 36 },
  { id: "cta", start: 36, end: 44 },
];
export const DURATION = SCENES.at(-1).end;
export const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Scroll position in CSS pixels at a scene-local time. */
export function scrollAt(scene, local) {
  const s = scene.scroll;
  if (!s) return 0;
  const k = Math.min(1, Math.max(0, (local - s.from) / (s.to - s.from)));
  return Math.round(easeInOut(k) * s.px);
}
