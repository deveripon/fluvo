/*
 * What and why: the frame every share card is drawn in (Ripon, 2 Dec 2026: much richer cards with
 * more visuals, at Facebook's sizes). A coloured ground with soft depth, the sound-wave pattern
 * from the logo and a few sparkles; the logo and date on top; one big 3D picture on a glowing
 * disc that breaks out over the white panel; and a footer that tells the viewer where to learn
 * for free. Each kind of card has its own colour, so a page of shared cards reads at a glance.
 */
import { CARD_W, dot, font, lines, logo, picture, pill, roundRect, sparkle, SIZES, text, wave, type CardSize, type Fonts, type TextStyle } from "./canvas";

/** One card colour: the ground, its darker shade, and the soft tint and ink used inside the panel. */
export interface Theme {
  ground: string;
  deep: string;
  soft: string;
  ink: string;
}

/**
 * Card colours, one per kind of content. Every ground keeps white text at 4.5:1 or more, and
 * every ink reaches 4.5:1 on its soft tint.
 */
export const THEMES = {
  brand: { ground: "#0b7a55", deep: "#05452f", soft: "#dcf1e7", ink: "#075a3f" },
  lagoon: { ground: "#1d5fb8", deep: "#0e356e", soft: "#e1edfd", ink: "#1a56a8" },
  amber: { ground: "#a85e06", deep: "#633500", soft: "#fdf0d3", ink: "#7f4f00" },
  violet: { ground: "#5b3fc4", deep: "#321f80", soft: "#eeeafd", ink: "#4a31a6" },
  coral: { ground: "#b8282e", deep: "#741317", soft: "#fce5e5", ink: "#a8262b" },
  teal: { ground: "#0b6b69", deep: "#043f3e", soft: "#ddf2f0", ink: "#0a5b59" },
} as const satisfies Record<string, Theme>;
export type ThemeName = keyof typeof THEMES;

/** Text colours inside the white panel, shared by every theme. */
export const PANEL_INK = {
  ink: "#0e1c17",
  muted: "#56685f",
  line: "#e3e8e5",
  paper: "#f4f7f3",
  good: "#075a3f",
  goodSoft: "#dcf1e7",
  bad: "#a8262b",
  badSoft: "#fce5e5",
  gold: "#8a5600",
  goldSoft: "#fdf0d3",
  marigold: "#f2a71b",
  highlight: "rgba(242, 167, 27, 0.34)",
} as const;

/** Text every card carries in its frame. */
export interface FrameText {
  date: string;
  footer: string;
  cta: string;
  site: string;
}

/** Where things sit on a card of a given size. */
export interface Layout {
  size: CardSize;
  w: number;
  h: number;
  /** Top of the logo row. */
  header: number;
  heroY: number;
  heroSize: number;
  discR: number;
  panel: { x: number; y: number; w: number; h: number; r: number };
  /** The box the panel's content is centred in. */
  top: number;
  bottom: number;
  footerY: number;
  pillY: number;
}

export const CX = CARD_W / 2;
export const LEFT = 48 + 60;
export const RIGHT = CARD_W - 48 - 60;
export const WIDTH = RIGHT - LEFT;

/**
 * The post keeps everything inside a 4:5 frame. The story moves the logo and footer clear of the
 * parts Facebook and Instagram cover with their own buttons (about the top and bottom 250px).
 */
export function layoutFor(size: CardSize): Layout {
  const { w, h } = SIZES[size];
  if (size === "story") {
    const heroY = 650;
    const heroSize = 330;
    const panelY = 764;
    const panelH = 826;
    return { size, w, h, header: 236, heroY, heroSize, discR: 222, panel: { x: 48, y: panelY, w: w - 96, h: panelH, r: 60 }, top: heroY + heroSize / 2 + 34, bottom: panelY + panelH - 52, footerY: 1650, pillY: 1674 };
  }
  const heroY = 352;
  const heroSize = 256;
  const panelY = 426;
  const panelH = 770;
  return { size, w, h, header: 50, heroY, heroSize, discR: 176, panel: { x: 48, y: panelY, w: w - 96, h: panelH, r: 56 }, top: heroY + heroSize / 2 + 30, bottom: panelY + panelH - 44, footerY: 1252, pillY: 1274 };
}

/** The coloured ground: depth, a glow behind the picture, the sound-wave pattern, dots and sparkles. */
export function drawGround(ctx: CanvasRenderingContext2D, L: Layout, t: Theme) {
  ctx.fillStyle = t.ground;
  ctx.fillRect(0, 0, L.w, L.h);

  ctx.save();
  ctx.globalAlpha = 0.55;
  dot(ctx, -90, L.h * 0.74, 360, t.deep);
  dot(ctx, L.w + 60, L.h * 0.16, 300, t.deep);
  ctx.restore();

  const glow = ctx.createRadialGradient(CX, L.heroY, 0, CX, L.heroY, L.discR * 2.3);
  glow.addColorStop(0, "rgba(255,255,255,0.26)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, L.w, L.panel.y + 40);

  wave(ctx, -40, L.w + 40, L.heroY - L.discR * 0.25, 30, 270, 20, "rgba(255,255,255,0.08)");
  wave(ctx, -40, L.w + 40, L.h - 40, 26, 230, 16, "rgba(255,255,255,0.07)");

  // Two small dot grids either side of the picture.
  for (const [x0, y0] of [
    [70, L.heroY + 10],
    [L.w - 70 - 5 * 30, L.heroY - L.discR * 0.95],
  ] as const) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) dot(ctx, x0 + c * 30, y0 + r * 30, 4, "rgba(255,255,255,0.2)");
  }

  const d = L.discR;
  sparkle(ctx, CX + d * 1.02, L.heroY - d * 0.72, 30, PANEL_INK.marigold);
  sparkle(ctx, CX - d * 1.12, L.heroY - d * 0.42, 18, "rgba(255,255,255,0.9)");
  sparkle(ctx, CX - d * 0.74, L.heroY - d * 1.06, 12, PANEL_INK.marigold);
  sparkle(ctx, CX + d * 1.28, L.heroY + d * 0.12, 11, "rgba(255,255,255,0.75)");
  dot(ctx, CX + d * 0.62, L.heroY - d * 1.12, 7, "rgba(255,255,255,0.7)");
  dot(ctx, CX - d * 1.34, L.heroY + d * 0.3, 8, PANEL_INK.marigold);
}

/** The logo and name on the left, the date in a soft pill on the right. */
export function drawHeader(ctx: CanvasRenderingContext2D, L: Layout, f: Fonts, date: string) {
  logo(ctx, 60, L.header, 74);
  text(ctx, "Fluvoc", 150, L.header + 56, { font: font(600, 54, f.sans), color: "#ffffff" });
  pill(ctx, date, { x: L.w - 60, y: L.header + 11, align: "right" }, { font: font(500, 28, f.sans), color: "#ffffff", bg: "rgba(255,255,255,0.16)", h: 52, padX: 24 });
}

/** The disc the picture sits on: a soft fill, a lighter core and a dotted orbit. */
export function drawDisc(ctx: CanvasRenderingContext2D, L: Layout) {
  dot(ctx, CX, L.heroY, L.discR, "rgba(255,255,255,0.13)");
  dot(ctx, CX, L.heroY, L.discR * 0.76, "rgba(255,255,255,0.16)");
  ctx.save();
  ctx.setLineDash([2, 22]);
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath();
  ctx.arc(CX, L.heroY, L.discR + 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The white panel, lifted off the ground by a shadow in the theme's dark shade. */
export function drawPanel(ctx: CanvasRenderingContext2D, L: Layout, t: Theme) {
  const p = L.panel;
  ctx.save();
  ctx.shadowColor = t.deep;
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, p.x, p.y, p.w, p.h, p.r);
  ctx.fill();
  ctx.restore();
}

/** The big picture, drawn last so it breaks out over the panel's top edge. */
export function drawHero(ctx: CanvasRenderingContext2D, L: Layout, img: HTMLImageElement | null, scale = 1) {
  if (!img) return;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 18;
  picture(ctx, img, CX, L.heroY, L.heroSize * scale);
  ctx.restore();
}

/** A round photo (the learner's avatar) as the picture, with a white ring. */
export function drawAvatarHero(ctx: CanvasRenderingContext2D, L: Layout, img: HTMLImageElement | null, t: Theme) {
  const r = L.heroSize * 0.5;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 18;
  dot(ctx, CX, L.heroY, r + 12, "#ffffff");
  ctx.restore();
  dot(ctx, CX, L.heroY, r, t.soft);
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, L.heroY, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, CX - r, L.heroY - r, r * 2, r * 2);
    ctx.restore();
  }
}

/** A small round badge on the picture's lower right, for a number such as the streak. */
export function drawBadge(ctx: CanvasRenderingContext2D, L: Layout, f: Fonts, value: string) {
  const r = L.size === "story" ? 64 : 56;
  const x = CX + L.heroSize * 0.36;
  const y = L.heroY + L.heroSize * 0.3;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  dot(ctx, x, y, r, PANEL_INK.marigold);
  ctx.restore();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = font(600, 60, f.sans);
  let s = 60;
  while (s > 30 && ctx.measureText(value).width > r * 1.6) ctx.font = font(600, (s -= 4), f.sans);
  ctx.fillStyle = "#3d2600";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y + 3);
  ctx.textBaseline = "alphabetic";
}

/** The line under the panel and the white pill that says where to learn for free. */
export function drawFooter(ctx: CanvasRenderingContext2D, L: Layout, f: Fonts, t: Theme, fr: FrameText) {
  text(ctx, fr.footer, CX, L.footerY, { font: font(600, 34, f.sans), color: "#ffffff", align: "center" });
  const label = fr.site ? `${fr.cta} · ${fr.site}` : fr.cta;
  pill(ctx, label, { x: CX, y: L.pillY }, { font: font(600, 28, f.sans), color: t.ink, bg: "#ffffff", h: 54, padX: 30 });
}

/* ---------- Content rows, centred in the panel ---------- */

/** One row of the panel: its height, and how to draw it with its top at `y`. */
export type Row = { h: number; draw: (top: number) => void };

/**
 * Draws rows as one block centred in the panel's content box. When the content is tall, the gaps
 * shrink (down to 10px) before anything is cut, so long Bangla still fits.
 */
export function stack(L: Layout, rows: Row[], gap: number) {
  const room = L.bottom - L.top;
  const body = rows.reduce((sum, r) => sum + r.h, 0);
  const g = rows.length > 1 ? Math.max(10, Math.min(gap, (room - body) / (rows.length - 1))) : 0;
  const total = body + g * (rows.length - 1);
  let y = L.top + Math.max(0, (room - total) / 2);
  for (const r of rows) {
    r.draw(y);
    y += r.h + g;
  }
}

/** Wrapped text, `lineH` per line, each baseline at 78% of its line. */
export function textRow(ctx: CanvasRenderingContext2D, rows: string[], lineH: number, x: number, s: TextStyle): Row {
  return { h: rows.length * lineH, draw: (top) => void lines(ctx, rows, x, top + lineH * 0.78, lineH, s) };
}

/** The kind label at the top of the panel. */
export function chipRow(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, value: string): Row {
  return { h: 54, draw: (top) => void pill(ctx, value, { x: CX, y: top }, { font: font(600, 28, f.sans), color: t.ink, bg: t.soft, h: 54 }) };
}

/** A gap of fixed height, for a little more air between two groups. */
export const spacer = (h: number): Row => ({ h, draw: () => {} });

export function hairline(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.strokeStyle = PANEL_INK.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A tinted box behind other content, with an optional accent bar on its left edge. */
export function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, bar?: string) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 32);
  ctx.fill();
  if (bar) {
    ctx.save();
    roundRect(ctx, x, y, w, h, 32);
    ctx.clip();
    ctx.fillStyle = bar;
    ctx.fillRect(x, y, 10, h);
    ctx.restore();
  }
}

/** A marker-pen stroke under the lower half of a centred line of text, to make a word pop. */
export function highlight(ctx: CanvasRenderingContext2D, value: string, fontSpec: string, cx: number, baseline: number, size: number) {
  ctx.font = fontSpec;
  const w = ctx.measureText(value).width;
  ctx.fillStyle = PANEL_INK.highlight;
  roundRect(ctx, cx - w / 2 - 14, baseline - size * 0.36, w + 28, size * 0.42, 14);
  ctx.fill();
}
