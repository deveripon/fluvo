/*
 * What and why: the five share cards (profile, progress, word, sentence, day), each drawn on a
 * 1080 × 1350 canvas inside one Fluvoc frame: brand green, the logo, the date, a white panel and a
 * one-line footer (Ripon, 2 Dec 2026: an amazing photo card, shared as a high-quality PNG). Every
 * picture is a Fluent 3D emoji or the learner's own avatar, as everywhere in the app. Callers pass
 * text already in the learner's language and number style; this file only draws.
 */
import { appFonts, bar, CARD_H, CARD_W, fit, font, INK, lines, loadFonts, loadImage, logo, newCanvas, picture, pill, roundRect, text, tick, wrap, type Fonts, type TextStyle } from "./canvas";

/** Text every card carries in its frame. */
export interface FrameText {
  date: string;
  footer: string;
  site: string;
}

export interface Stat {
  value: string;
  label: string;
  tone?: "brand" | "marigold";
}

export interface ProfileCard {
  kind: "profile";
  frame: FrameText;
  avatar: string;
  name: string;
  about: string;
  since: string;
  stats: Stat[];
  target?: { label: string; pct: string; ratio: number; sub: string };
}

export interface ProgressCard {
  kind: "progress";
  frame: FrameText;
  streakTitle: string;
  streakSub: string;
  week: { label: string; done: boolean; today: boolean; day: string }[];
  todayLabel: string;
  todayValue: string;
  todayGoal: string;
  todayRatio: number;
  todayLine: string;
  learnedLine: string;
  targetLine?: string;
  targetRatio?: number;
}

export interface WordCard {
  kind: "word";
  frame: FrameText;
  tag: string;
  emoji: string;
  word: string;
  forms?: string;
  meaning: string;
  exampleLabel: string;
  example: string;
  exampleBn: string;
}

export interface SentenceCard {
  kind: "sentence";
  frame: FrameText;
  tag: string;
  emoji: string;
  sentence: string;
  meaning: string;
  note: string;
}

export interface DayCard {
  kind: "day";
  frame: FrameText;
  tag: string;
  emoji: string;
  title: string;
  sub: string;
  stats: Stat[];
  pct: string;
  ratio: number;
  rows: { label: string; value: string }[];
}

export type ShareCard = ProfileCard | ProgressCard | WordCard | SentenceCard | DayCard;

/* ---------- Layout constants ---------- */

const PANEL = { x: 48, y: 168, w: 984, h: 1040, r: 56 };
const PAD = 64;
const LEFT = PANEL.x + PAD;
const RIGHT = PANEL.x + PANEL.w - PAD;
const WIDTH = RIGHT - LEFT;
const CX = CARD_W / 2;
const toneColor = (t?: Stat["tone"]) => (t === "brand" ? INK.brand : t === "marigold" ? INK.marigoldInk : INK.ink);

/** Brand ground with a few soft shapes, the logo and date on top, the white panel, the footer. */
function drawFrame(ctx: CanvasRenderingContext2D, f: Fonts, t: FrameText) {
  ctx.fillStyle = INK.brand;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  for (const [x, y, r] of [
    [960, 90, 250],
    [80, 1290, 190],
    [1040, 1150, 90],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = INK.marigold;
  for (const [x, y, r] of [
    [742, 70, 9],
    [1008, 300, 7],
    [34, 1180, 8],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  logo(ctx, 64, 52, 72);
  text(ctx, "Fluvoc", 152, 106, { font: font(600, 52, f.sans), color: INK.white });
  text(ctx, t.date, CARD_W - 64, 102, { font: font(500, 30, f.sans), color: "rgba(255,255,255,0.82)", align: "right" });

  ctx.save();
  ctx.shadowColor = "rgba(3,40,28,0.28)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = INK.white;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, PANEL.r);
  ctx.fill();
  ctx.restore();

  text(ctx, t.footer, CX, 1272, { font: font(600, 34, f.sans), color: INK.white, align: "center" });
  text(ctx, t.site, CX, 1318, { font: font(400, 26, f.sans), color: "rgba(255,255,255,0.72)", align: "center" });
}

function hairline(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.strokeStyle = INK.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A grid of numbers with labels, three to a row, split by hairlines. Returns the y below it. */
function statGrid(ctx: CanvasRenderingContext2D, f: Fonts, stats: Stat[], top: number, rowH = 150) {
  const colW = WIDTH / 3;
  const rows = Math.ceil(stats.length / 3);
  hairline(ctx, LEFT, top, RIGHT, top);
  for (let r = 0; r < rows; r++) {
    const y = top + r * rowH;
    for (let c = 0; c < 3; c++) {
      const s = stats[r * 3 + c];
      if (!s) continue;
      const cx = LEFT + colW * c + colW / 2;
      text(ctx, s.value, cx, y + 86, { font: fit(ctx, s.value, colW - 24, 600, 72, 40, f.sans), color: toneColor(s.tone), align: "center" });
      const label = wrap(ctx, s.label, colW - 24, 1, font(500, 27, f.sans))[0] ?? "";
      text(ctx, label, cx, y + 126, { font: font(500, 27, f.sans), color: INK.muted, align: "center" });
      if (c > 0) hairline(ctx, LEFT + colW * c, y + 28, LEFT + colW * c, y + rowH - 28);
    }
    hairline(ctx, LEFT, y + rowH, RIGHT, y + rowH);
  }
  return top + rows * rowH;
}

/* ---------- The cards ---------- */

async function drawProfile(ctx: CanvasRenderingContext2D, f: Fonts, d: ProfileCard) {
  const avatar = await loadImage(d.avatar);
  const cy = 336;
  const r = 120;
  ctx.fillStyle = INK.brandSoft;
  ctx.beginPath();
  ctx.arc(CX, cy, r, 0, Math.PI * 2);
  ctx.fill();
  if (avatar) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatar, CX - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }
  ctx.strokeStyle = INK.white;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(CX, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();

  text(ctx, d.name, CX, 540, { font: fit(ctx, d.name, WIDTH, 600, 84, 48, f.sans), color: INK.ink, align: "center" });
  const about = wrap(ctx, d.about, WIDTH, 1, font(400, 34, f.sans))[0];
  if (about) text(ctx, about, CX, 594, { font: font(400, 34, f.sans), color: INK.muted, align: "center" });
  text(ctx, d.since, CX, 640, { font: font(500, 28, f.sans), color: INK.muted, align: "center" });

  const below = statGrid(ctx, f, d.stats, 690);
  if (d.target) {
    const y = below + 64;
    text(ctx, d.target.label, LEFT, y, { font: fit(ctx, d.target.label, WIDTH - 140, 600, 32, 24, f.sans), color: INK.ink });
    text(ctx, d.target.pct, RIGHT, y, { font: font(600, 32, f.sans), color: INK.brand, align: "right" });
    bar(ctx, LEFT, y + 24, WIDTH, 22, d.target.ratio, INK.brandSoft, INK.brand);
    text(ctx, d.target.sub, LEFT, y + 92, { font: font(400, 28, f.sans), color: INK.muted });
  }
}

async function drawProgress(ctx: CanvasRenderingContext2D, f: Fonts, d: ProgressCard) {
  picture(ctx, await loadImage("/3d/fire.webp"), CX, 330, 230);
  text(ctx, d.streakTitle, CX, 540, { font: fit(ctx, d.streakTitle, WIDTH, 600, 92, 52, f.sans), color: INK.ink, align: "center" });
  text(ctx, d.streakSub, CX, 594, { font: font(500, 32, f.sans), color: INK.muted, align: "center" });

  const slot = WIDTH / 7;
  d.week.forEach((w, i) => {
    const cx = LEFT + slot * i + slot / 2;
    text(ctx, w.label, cx, 664, { font: font(500, 26, f.sans), color: INK.muted, align: "center" });
    const cy = 726;
    const r = 44;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (w.done) {
      ctx.fillStyle = w.today ? INK.brand : INK.marigold;
      ctx.fill();
      tick(ctx, cx, cy, r, INK.white);
    } else if (w.today) {
      ctx.strokeStyle = INK.marigold;
      ctx.lineWidth = 6;
      ctx.stroke();
      text(ctx, w.day, cx, cy + 12, { font: font(600, 32, f.sans), color: INK.ink, align: "center" });
    } else {
      ctx.fillStyle = INK.paper;
      ctx.fill();
    }
  });
  hairline(ctx, LEFT, 820, RIGHT, 820);

  // Today's cards as a ring, with the totals beside it.
  const rx = LEFT + 120;
  const ry = 990;
  const rr = 104;
  ctx.lineCap = "round";
  ctx.lineWidth = 26;
  ctx.strokeStyle = INK.brandSoft;
  ctx.beginPath();
  ctx.arc(rx, ry, rr, 0, Math.PI * 2);
  ctx.stroke();
  if (d.todayRatio > 0) {
    ctx.strokeStyle = INK.brand;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, d.todayRatio));
    ctx.stroke();
  }
  text(ctx, d.todayValue, rx, ry + 12, { font: fit(ctx, d.todayValue, 150, 600, 64, 36, f.sans), color: INK.ink, align: "center" });
  text(ctx, d.todayGoal, rx, ry + 52, { font: font(500, 26, f.sans), color: INK.muted, align: "center" });

  const tx = rx + rr + 64;
  const tw = RIGHT - tx;
  text(ctx, d.todayLabel, tx, 912, { font: font(500, 28, f.sans), color: INK.muted });
  text(ctx, d.todayLine, tx, 970, { font: fit(ctx, d.todayLine, tw, 600, 48, 30, f.sans), color: INK.ink });
  text(ctx, d.learnedLine, tx, 1028, { font: fit(ctx, d.learnedLine, tw, 500, 34, 24, f.sans), color: INK.ink });
  if (d.targetLine) {
    text(ctx, d.targetLine, tx, 1080, { font: fit(ctx, d.targetLine, tw, 400, 28, 22, f.sans), color: INK.muted });
    bar(ctx, tx, 1104, tw, 16, d.targetRatio ?? 0, INK.brandSoft, INK.brand);
  }
}

/** One row of a centred block: its height, and how to draw it with its top at `y`. */
type Row = { h: number; draw: (top: number) => void };

/** Draws rows as one block centred in the panel, `gap` apart. */
function centred(rows: Row[], gap: number) {
  const total = rows.reduce((sum, r) => sum + r.h, 0) + gap * (rows.length - 1);
  let y = PANEL.y + Math.max(48, (PANEL.h - total) / 2);
  for (const r of rows) {
    r.draw(y);
    y += r.h + gap;
  }
}

/** A row of wrapped text, `lineH` per line, each baseline at 78% of its line. */
function textRow(ctx: CanvasRenderingContext2D, rows: string[], lineH: number, x: number, s: TextStyle): Row {
  return { h: rows.length * lineH, draw: (top) => lines(ctx, rows, x, top + lineH * 0.78, lineH, s) };
}

function pillRow(ctx: CanvasRenderingContext2D, value: string, style: { font: string; color: string; bg: string }): Row {
  return { h: 56, draw: (top) => void pill(ctx, value, { x: CX, y: top }, style) };
}

async function drawWord(ctx: CanvasRenderingContext2D, f: Fonts, d: WordCard) {
  const img = await loadImage(`/3d/${d.emoji}.webp`);
  const wordFont = fit(ctx, d.word, WIDTH, 600, 112, 56, f.sans);
  const rows: Row[] = [
    pillRow(ctx, d.tag, { font: font(600, 28, f.sans), color: INK.brandInk, bg: INK.brandSoft }),
    { h: 250, draw: (top) => picture(ctx, img, CX, top + 125, 250) },
    textRow(ctx, [d.word], 120, CX, { font: wordFont, color: INK.ink, align: "center" }),
  ];
  if (d.forms) rows.push(textRow(ctx, [d.forms], 54, CX, { font: fit(ctx, d.forms, WIDTH, 600, 42, 28, f.serif), color: INK.muted, align: "center" }));
  rows.push(textRow(ctx, wrap(ctx, d.meaning, WIDTH, 2, font(600, 56, f.sans)), 72, CX, { font: font(600, 56, f.sans), color: INK.brandInk, align: "center" }));
  rows.push({ h: 2, draw: (top) => hairline(ctx, LEFT, top, RIGHT, top) });
  rows.push(textRow(ctx, [d.exampleLabel], 36, LEFT, { font: font(600, 26, f.sans), color: INK.muted }));
  rows.push(textRow(ctx, wrap(ctx, `“${d.example}”`, WIDTH, 3, font(400, 46, f.serif)), 60, LEFT, { font: font(400, 46, f.serif), color: INK.ink }));
  rows.push(textRow(ctx, wrap(ctx, d.exampleBn, WIDTH, 2, font(400, 34, f.sans)), 48, LEFT, { font: font(400, 34, f.sans), color: INK.muted }));
  centred(rows, 26);
}

async function drawSentence(ctx: CanvasRenderingContext2D, f: Fonts, d: SentenceCard) {
  const img = await loadImage(`/3d/${d.emoji}.webp`);
  const noteStyle = { font: font(600, 28, f.sans), color: INK.lagoonInk, bg: INK.lagoonSoft };
  centred(
    [
      pillRow(ctx, d.tag, noteStyle),
      { h: 230, draw: (top) => picture(ctx, img, CX, top + 115, 230) },
      textRow(ctx, wrap(ctx, d.sentence, WIDTH, 4, font(600, 64, f.serif)), 84, CX, { font: font(600, 64, f.serif), color: INK.ink, align: "center" }),
      textRow(ctx, wrap(ctx, d.meaning, WIDTH, 3, font(400, 40, f.sans)), 58, CX, { font: font(400, 40, f.sans), color: INK.muted, align: "center" }),
      pillRow(ctx, wrap(ctx, d.note, WIDTH - 60, 1, noteStyle.font)[0] ?? "", noteStyle),
    ],
    34,
  );
}

async function drawDay(ctx: CanvasRenderingContext2D, f: Fonts, d: DayCard) {
  pill(ctx, d.tag, { x: CX, y: 220 }, { font: font(600, 28, f.sans), color: INK.brandInk, bg: INK.brandSoft });
  picture(ctx, await loadImage(`/3d/${d.emoji}.webp`), CX, 410, 200);
  text(ctx, d.title, CX, 600, { font: fit(ctx, d.title, WIDTH, 600, 84, 48, f.sans), color: INK.ink, align: "center" });
  text(ctx, d.sub, CX, 654, { font: font(500, 30, f.sans), color: INK.muted, align: "center" });
  const below = statGrid(ctx, f, d.stats, 700, 160);
  let y = below + 66;
  ctx.font = font(600, 32, f.sans);
  const pctW = ctx.measureText(d.pct).width;
  text(ctx, d.pct, RIGHT, y, { font: font(600, 32, f.sans), color: INK.brand, align: "right" });
  bar(ctx, LEFT, y - 22, WIDTH - pctW - 32, 22, d.ratio, INK.brandSoft, INK.brand);
  y += 72;
  for (const row of d.rows) {
    text(ctx, row.label, LEFT, y, { font: font(500, 32, f.sans), color: INK.muted });
    text(ctx, row.value, RIGHT, y, { font: font(600, 32, f.sans), color: INK.ink, align: "right" });
    y += 58;
  }
}

/** Draws a card and returns its canvas. Fonts are awaited first, so text never falls back. */
export async function drawCard(card: ShareCard): Promise<HTMLCanvasElement> {
  const f = appFonts();
  await loadFonts(f);
  const { canvas, ctx } = newCanvas();
  drawFrame(ctx, f, card.frame);
  if (card.kind === "profile") await drawProfile(ctx, f, card);
  else if (card.kind === "progress") await drawProgress(ctx, f, card);
  else if (card.kind === "word") await drawWord(ctx, f, card);
  else if (card.kind === "sentence") await drawSentence(ctx, f, card);
  else await drawDay(ctx, f, card);
  return canvas;
}
