/*
 * What and why: the drawing kit behind Fluvoc's share cards (Ripon, 2 Dec 2026: share profile,
 * progress and flashcards as a high-quality PNG photo card). Cards are drawn on a canvas in the
 * browser, so they work offline, use the app's own fonts (Bangla shaped correctly by the
 * browser) and the same 3D pictures, and come out pixel-sharp at 1080 × 1350.
 */

/** Card size in pixels: 4:5 portrait, the size social apps show without cropping. */
export const CARD_W = 1080;
export const CARD_H = 1350;

/** Fluvoc's light palette, from globals.css. */
export const INK = {
  brand: "#0b7a55",
  brandInk: "#075a3f",
  brandDeep: "#06402d",
  brandSoft: "#dcf1e7",
  ink: "#0e1c17",
  muted: "#56685f",
  line: "#e3e8e5",
  paper: "#f4f7f3",
  white: "#ffffff",
  marigold: "#f2a71b",
  marigoldInk: "#8a5a00",
  marigoldSoft: "#fdf0d5",
  lagoonInk: "#1a56a8",
  lagoonSoft: "#e1edfd",
  coralInk: "#a8262b",
} as const;

export interface Fonts {
  sans: string;
  serif: string;
}

/** The app's font families as the page loaded them (next/font names them at build time). */
export function appFonts(): Fonts {
  const css = getComputedStyle(document.documentElement);
  const sans = css.getPropertyValue("--font-anek").trim() || "system-ui, sans-serif";
  const serif = css.getPropertyValue("--font-paper-serif").trim() || "Georgia, serif";
  return { sans, serif };
}

/** Waits for the weights and scripts a card uses, so the first card is never drawn in a fallback face. */
export async function loadFonts(f: Fonts) {
  const sample = "Aa1 অআ১";
  await Promise.allSettled([
    document.fonts.load(`600 80px ${f.sans}`, sample),
    document.fonts.load(`500 40px ${f.sans}`, sample),
    document.fonts.load(`400 40px ${f.sans}`, sample),
    document.fonts.load(`600 60px ${f.serif}`, sample),
    document.fonts.load(`400 40px ${f.serif}`, sample),
  ]);
}

/** Loads a same-origin picture (a 3D emoji, the avatar); resolves null when it cannot. */
export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function newCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available on this phone.");
  ctx.textBaseline = "alphabetic";
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

export const font = (weight: number, size: number, family: string) => `${weight} ${size}px ${family}`;

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export interface TextStyle {
  font: string;
  color: string;
  align?: CanvasTextAlign;
}

export function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, s: TextStyle) {
  ctx.font = s.font;
  ctx.fillStyle = s.color;
  ctx.textAlign = s.align ?? "left";
  ctx.fillText(value, x, y);
}

/**
 * The largest size (down to `min`) at which `value` fits in `maxW`, for names and words that can
 * be long. Returns the font string to draw with.
 */
export function fit(ctx: CanvasRenderingContext2D, value: string, maxW: number, weight: number, size: number, min: number, family: string) {
  let s = size;
  ctx.font = font(weight, s, family);
  while (s > min && ctx.measureText(value).width > maxW) {
    s -= 2;
    ctx.font = font(weight, s, family);
  }
  return font(weight, s, family);
}

/** Splits text into lines that fit `maxW`, at most `maxLines`, ending the last with "…" when cut. */
export function wrap(ctx: CanvasRenderingContext2D, value: string, maxW: number, maxLines: number, fontSpec: string): string[] {
  ctx.font = fontSpec;
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= maxW || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && ctx.measureText(`${last}…`).width > maxW) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

/** Draws wrapped lines from `y` (the first baseline) and returns the baseline after the last. */
export function lines(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, lineH: number, s: TextStyle) {
  rows.forEach((row, i) => text(ctx, row, x, y + i * lineH, s));
  return y + rows.length * lineH;
}

/** A rounded label, centred on `cx` (or starting at `x` when `align` is left). Returns its width. */
export function pill(ctx: CanvasRenderingContext2D, value: string, at: { x: number; y: number; align?: "center" | "left" }, s: { font: string; color: string; bg: string; padX?: number; h?: number }) {
  ctx.font = s.font;
  const padX = s.padX ?? 26;
  const h = s.h ?? 56;
  const w = ctx.measureText(value).width + padX * 2;
  const x = at.align === "left" ? at.x : at.x - w / 2;
  ctx.fillStyle = s.bg;
  roundRect(ctx, x, at.y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = s.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x + w / 2, at.y + h / 2 + 2);
  ctx.textBaseline = "alphabetic";
  return w;
}

/** A progress bar with a rounded fill. */
export function bar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ratio: number, track: string, fill: string) {
  ctx.fillStyle = track;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  const r = Math.max(0, Math.min(1, ratio));
  if (r > 0) {
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, Math.max(h, w * r), h, h / 2);
    ctx.fill();
  }
}

/** Fluvoc's mark (the speech bubble with a sound wave, as in the app), `size` pixels wide. */
export function logo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const k = size / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = INK.white;
  ctx.beginPath();
  ctx.arc(16, 16, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK.brand;
  ctx.fill(new Path2D("M10.5 8.5h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6.2l-4.3 3.6v-3.6h-.5a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z"));
  ctx.strokeStyle = INK.white;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M11 14.5c1.25-2.2 2.5-2.2 3.75 0s2.5 2.2 3.75 0 2.5-2.2 3.75 0"));
  ctx.restore();
}

/** A tick mark inside a circle of radius `r` centred on (cx, cy). */
export function tick(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.22;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.12, cy + r * 0.32);
  ctx.lineTo(cx + r * 0.45, cy - r * 0.3);
  ctx.stroke();
  ctx.restore();
}

/** Draws a picture centred on (cx, cy), `size` pixels square; nothing when it did not load. */
export function picture(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, cx: number, cy: number, size: number) {
  if (img) ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
}

/** The canvas as PNG bytes. */
export function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The card could not be saved as an image."))), "image/png"));
}
