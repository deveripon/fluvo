/*
 * What and why: every share card Fluvoc makes (Ripon, 2 Dec 2026: share profile, progress,
 * flashcards, phrases, idioms, irregular verbs and the rest as high-quality photo cards, richer
 * and sized for Facebook). Each card is drawn in the frame from frame.ts, in its own colour, with
 * one big Fluent 3D picture (or the learner's avatar) as in the app. Callers pass text already in
 * the learner's language and number style; this file only draws.
 */
import { appFonts, bar, cross, dot, fit, font, loadFonts, loadImage, newCanvas, pill, roundRect, struck, text, tick, wrap, type CardSize, type Fonts } from "./canvas";
import { box, chipRow, CX, drawAvatarHero, drawBadge, drawDisc, drawFooter, drawGround, drawHeader, drawHero, drawPanel, hairline, highlight, layoutFor, LEFT, PANEL_INK as P, RIGHT, spacer, stack, textRow, THEMES, WIDTH, type FrameText, type Layout, type Row, type Theme, type ThemeName } from "./frame";

export type { FrameText } from "./frame";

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
  streak: string;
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

export interface IdiomCard {
  kind: "idiom";
  frame: FrameText;
  tag: string;
  emoji: string;
  idiom: string;
  meaningLabel: string;
  meaning: string;
  example: string;
}

export interface PhraseCard {
  kind: "phrase";
  frame: FrameText;
  tag: string;
  emoji: string;
  phrase: string;
  meaning: string;
  useLabel: string;
  use: string;
}

export interface VerbCard {
  kind: "verb";
  frame: FrameText;
  tag: string;
  meaning: string;
  forms: { label: string; value: string }[];
  note: string;
}

export interface MistakeCard {
  kind: "mistake";
  frame: FrameText;
  tag: string;
  wrongLabel: string;
  wrong: string;
  rightLabel: string;
  right: string;
  why: string;
  whyBn: string;
}

export interface TenseCard {
  kind: "tense";
  frame: FrameText;
  tag: string;
  emoji: string;
  name: string;
  nameBn: string;
  use: string;
  forms: { label: string; value: string }[];
  example: string;
  exampleBn: string;
}

export interface ResultCard {
  kind: "result";
  frame: FrameText;
  tag: string;
  emoji: string;
  headline: string;
  pct: string;
  ratio: number;
  scoreLine: string;
  lines: string[];
}

export type ShareCard = ProfileCard | ProgressCard | WordCard | SentenceCard | DayCard | IdiomCard | PhraseCard | VerbCard | MistakeCard | TenseCard | ResultCard;

/** Each kind's colour, so a feed of cards tells words, idioms and mistakes apart at a glance. */
const THEME_OF: Record<ShareCard["kind"], ThemeName> = {
  profile: "brand",
  progress: "brand",
  word: "brand",
  day: "brand",
  result: "brand",
  sentence: "lagoon",
  phrase: "lagoon",
  idiom: "amber",
  verb: "violet",
  mistake: "coral",
  tense: "teal",
};

/** The picture each card shows; the profile shows the avatar instead. */
function heroOf(card: ShareCard): string | null {
  switch (card.kind) {
    case "profile":
      return null;
    case "progress":
      return "fire";
    case "verb":
      return "running-shoe";
    case "mistake":
      return "magnifying-glass-tilted-left";
    default:
      return card.emoji;
  }
}

/* ---------- Shared pieces ---------- */

/** Big numbers in soft tiles, three to a row. */
function tiles(ctx: CanvasRenderingContext2D, f: Fonts, stats: Stat[], tileH = 132): Row {
  const gap = 18;
  const w = (WIDTH - gap * 2) / 3;
  const rows = Math.ceil(stats.length / 3);
  return {
    h: rows * tileH + (rows - 1) * gap,
    draw: (top) => {
      stats.forEach((s, i) => {
        const x = LEFT + (i % 3) * (w + gap);
        const y = top + Math.floor(i / 3) * (tileH + gap);
        const [bg, ink] = s.tone === "brand" ? [P.goodSoft, P.good] : s.tone === "marigold" ? [P.goldSoft, P.gold] : [P.paper, P.ink];
        ctx.fillStyle = bg;
        roundRect(ctx, x, y, w, tileH, 30);
        ctx.fill();
        text(ctx, s.value, x + w / 2, y + tileH * 0.54, { font: fit(ctx, s.value, w - 28, 600, 62, 36, f.sans), color: ink, align: "center" });
        const label = wrap(ctx, s.label, w - 24, 1, font(500, 25, f.sans))[0] ?? "";
        text(ctx, label, x + w / 2, y + tileH * 0.82, { font: font(500, 25, f.sans), color: P.muted, align: "center" });
      });
    },
  };
}

/** A ring that fills to `ratio`, with a value and a small caption inside. */
function ring(ctx: CanvasRenderingContext2D, f: Fonts, cx: number, cy: number, r: number, ratio: number, value: string, caption: string, color: string, track: string) {
  ctx.lineCap = "round";
  ctx.lineWidth = r * 0.24;
  ctx.strokeStyle = track;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  if (ratio > 0) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, ratio));
    ctx.stroke();
  }
  text(ctx, value, cx, cy + (caption ? 10 : 20), { font: fit(ctx, value, r * 1.4, 600, r * 0.56, 30, f.sans), color: P.ink, align: "center" });
  if (caption) text(ctx, caption, cx, cy + 48, { font: font(500, 26, f.sans), color: P.muted, align: "center" });
}

/** A quote in a tinted box with an accent bar: a label, the English line and its Bangla. */
function exampleBox(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, label: string, en: string, bn: string, enSize = 42): Row {
  const inner = WIDTH - 80;
  const enRows = wrap(ctx, `“${en}”`, inner, 3, font(400, enSize, f.serif));
  const bnRows = bn ? wrap(ctx, bn, inner, 2, font(400, 31, f.sans)) : [];
  const enLH = Math.round(enSize * 1.32);
  const h = 30 + (label ? 40 : 0) + enRows.length * enLH + (bnRows.length ? 10 + bnRows.length * 44 : 0) + 28;
  return {
    h,
    draw: (top) => {
      box(ctx, LEFT, top, WIDTH, h, P.paper, t.ground);
      let y = top + 30;
      const x = LEFT + 44;
      if (label) {
        text(ctx, label, x, y + 28, { font: font(600, 26, f.sans), color: t.ink });
        y += 40;
      }
      enRows.forEach((r, i) => text(ctx, r, x, y + enLH * 0.78 + i * enLH, { font: font(400, enSize, f.serif), color: P.ink }));
      y += enRows.length * enLH;
      if (bnRows.length) {
        y += 10;
        bnRows.forEach((r, i) => text(ctx, r, x, y + 44 * 0.78 + i * 44, { font: font(400, 31, f.sans), color: P.muted }));
      }
    },
  };
}

/** A centred headline with the marker-pen stroke behind it, fitted to the panel. */
function headline(ctx: CanvasRenderingContext2D, value: string, f: Fonts, family: string, size: number, min: number, maxLines = 1): Row {
  if (maxLines === 1) {
    const spec = fit(ctx, value, WIDTH, 600, size, min, family);
    const s = Number.parseInt(spec.split(" ")[1] ?? `${size}`, 10);
    const lh = Math.round(s * 1.14);
    return {
      h: lh,
      draw: (top) => {
        highlight(ctx, value, spec, CX, top + lh * 0.8, s);
        text(ctx, value, CX, top + lh * 0.8, { font: spec, color: P.ink, align: "center" });
      },
    };
  }
  let s = size;
  let rows = wrap(ctx, value, WIDTH, maxLines, font(600, s, family));
  while (s > min && (rows.length > maxLines || rows.some((r) => r.endsWith("…")))) {
    s -= 4;
    rows = wrap(ctx, value, WIDTH, maxLines, font(600, s, family));
  }
  const lh = Math.round(s * 1.16);
  const spec = font(600, s, family);
  return {
    h: rows.length * lh,
    draw: (top) =>
      rows.forEach((r, i) => {
        const y = top + lh * 0.8 + i * lh;
        highlight(ctx, r, spec, CX, y, s);
        text(ctx, r, CX, y, { font: spec, color: P.ink, align: "center" });
      }),
  };
}

/* ---------- The cards ---------- */

function word(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: WordCard): Row[] {
  const rows: Row[] = [chipRow(ctx, f, t, d.tag), headline(ctx, d.word, f, f.sans, 112, 56)];
  if (d.forms) rows.push(textRow(ctx, [d.forms], 52, CX, { font: fit(ctx, d.forms, WIDTH, 600, 40, 26, f.serif), color: P.muted, align: "center" }));
  rows.push(textRow(ctx, wrap(ctx, d.meaning, WIDTH, 2, font(600, 54, f.sans)), 68, CX, { font: font(600, 54, f.sans), color: t.ink, align: "center" }));
  rows.push(exampleBox(ctx, f, t, d.exampleLabel, d.example, d.exampleBn));
  return rows;
}

function sentence(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: SentenceCard): Row[] {
  const big = wrap(ctx, d.sentence, WIDTH - 40, 4, font(600, 62, f.serif));
  return [
    chipRow(ctx, f, t, d.tag),
    {
      h: big.length * 80,
      draw: (top) => {
        text(ctx, "“", LEFT - 6, top + 120, { font: font(600, 190, f.serif), color: t.soft });
        big.forEach((r, i) => text(ctx, r, CX, top + 62 + i * 80, { font: font(600, 62, f.serif), color: P.ink, align: "center" }));
      },
    },
    textRow(ctx, wrap(ctx, d.meaning, WIDTH, 3, font(400, 38, f.sans)), 54, CX, { font: font(400, 38, f.sans), color: P.muted, align: "center" }),
    notePill(ctx, f, t, d.note),
  ];
}

/** A one-line soft pill under a sentence, cut to the panel width. */
function notePill(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, value: string): Row {
  const spec = font(600, 28, f.sans);
  const v = wrap(ctx, value, WIDTH - 60, 1, spec)[0] ?? "";
  return { h: 54, draw: (top) => void pill(ctx, v, { x: CX, y: top }, { font: spec, color: t.ink, bg: t.soft, h: 54 }) };
}

function idiom(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: IdiomCard): Row[] {
  const inner = WIDTH - 80;
  const mean = wrap(ctx, d.meaning, inner, 2, font(600, 44, f.sans));
  const meanH = 30 + 40 + mean.length * 58 + 26;
  return [
    chipRow(ctx, f, t, d.tag),
    headline(ctx, d.idiom, f, f.sans, 88, 52, 2),
    {
      h: meanH,
      draw: (top) => {
        box(ctx, LEFT, top, WIDTH, meanH, t.soft);
        text(ctx, d.meaningLabel, CX, top + 58, { font: font(600, 26, f.sans), color: t.ink, align: "center" });
        mean.forEach((r, i) => text(ctx, r, CX, top + 70 + 58 * 0.78 + i * 58, { font: font(600, 44, f.sans), color: t.ink, align: "center" }));
      },
    },
    textRow(ctx, wrap(ctx, `“${d.example}”`, WIDTH, 3, font(400, 40, f.serif)), 54, CX, { font: font(400, 40, f.serif), color: P.ink, align: "center" }),
  ];
}

function phrase(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: PhraseCard): Row[] {
  const big = wrap(ctx, d.phrase, WIDTH - 40, 4, font(600, 58, f.serif));
  return [
    chipRow(ctx, f, t, d.tag),
    {
      h: big.length * 76,
      draw: (top) => {
        text(ctx, "“", LEFT - 6, top + 116, { font: font(600, 190, f.serif), color: t.soft });
        big.forEach((r, i) => text(ctx, r, CX, top + 58 + i * 76, { font: font(600, 58, f.serif), color: P.ink, align: "center" }));
      },
    },
    textRow(ctx, wrap(ctx, d.meaning, WIDTH, 3, font(400, 38, f.sans)), 54, CX, { font: font(400, 38, f.sans), color: P.muted, align: "center" }),
    exampleBoxPlain(ctx, f, t, d.useLabel, d.use),
  ];
}

/** A tinted box with a small label and one or two lines of plain text. */
function exampleBoxPlain(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, label: string, value: string): Row {
  const inner = WIDTH - 80;
  const rows = wrap(ctx, value, inner, 2, font(500, 32, f.sans));
  const h = 30 + 38 + rows.length * 44 + 26;
  return {
    h,
    draw: (top) => {
      box(ctx, LEFT, top, WIDTH, h, P.paper, t.ground);
      text(ctx, label, LEFT + 44, top + 58, { font: font(600, 26, f.sans), color: t.ink });
      rows.forEach((r, i) => text(ctx, r, LEFT + 44, top + 68 + 44 * 0.78 + i * 44, { font: font(500, 32, f.sans), color: P.ink }));
    },
  };
}

function verb(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: VerbCard): Row[] {
  const gap = 34;
  const w = (WIDTH - gap * 2) / 3;
  const tileH = 236;
  return [
    chipRow(ctx, f, t, d.tag),
    textRow(ctx, wrap(ctx, d.meaning, WIDTH, 2, font(600, 70, f.sans)), 86, CX, { font: font(600, 70, f.sans), color: t.ink, align: "center" }),
    {
      h: tileH,
      draw: (top) => {
        d.forms.forEach((form, i) => {
          const x = LEFT + i * (w + gap);
          ctx.fillStyle = t.soft;
          roundRect(ctx, x, top, w, tileH, 34);
          ctx.fill();
          const label = wrap(ctx, form.label, w - 24, 1, font(600, 25, f.sans))[0] ?? "";
          text(ctx, label, x + w / 2, top + 56, { font: font(600, 25, f.sans), color: t.ink, align: "center" });
          text(ctx, form.value, x + w / 2, top + 156, { font: fit(ctx, form.value, w - 26, 600, 64, 28, f.serif), color: P.ink, align: "center" });
          if (i < d.forms.length - 1) {
            // A small arrow in the gap, reading base → past → participle.
            const ax = x + w + gap / 2;
            const ay = top + tileH / 2;
            ctx.strokeStyle = t.ground;
            ctx.lineWidth = 5;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(ax - 5, ay - 11);
            ctx.lineTo(ax + 6, ay);
            ctx.lineTo(ax - 5, ay + 11);
            ctx.stroke();
          }
        });
      },
    },
    notePill(ctx, f, t, d.note),
  ];
}

function mistake(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: MistakeCard): Row[] {
  const textX = LEFT + 40 + 56 + 26;
  const inner = RIGHT - 36 - textX;
  const half = (label: string, value: string, good: boolean): Row => {
    const size = good ? 42 : 40;
    const spec = font(good ? 600 : 400, size, f.serif);
    const rows = wrap(ctx, value, inner, 2, spec);
    const lh = Math.round(size * 1.3);
    const h = 26 + 34 + rows.length * lh + 24;
    return {
      h,
      draw: (top) => {
        box(ctx, LEFT, top, WIDTH, h, good ? P.goodSoft : P.badSoft);
        const cy = top + h / 2;
        dot(ctx, LEFT + 40 + 28, cy, 30, good ? P.good : P.bad);
        if (good) tick(ctx, LEFT + 68, cy, 30, "#ffffff");
        else cross(ctx, LEFT + 68, cy, 30, "#ffffff");
        text(ctx, label, textX, top + 50, { font: font(600, 25, f.sans), color: good ? P.good : P.bad });
        rows.forEach((r, i) => {
          const y = top + 60 + lh * 0.78 + i * lh;
          if (good) text(ctx, r, textX, y, { font: spec, color: P.ink });
          else struck(ctx, r, textX, y, size, { font: spec, color: "#5b3a3b", strike: P.bad });
        });
      },
    };
  };
  return [
    chipRow(ctx, f, t, d.tag),
    half(d.wrongLabel, d.wrong, false),
    half(d.rightLabel, d.right, true),
    textRow(ctx, wrap(ctx, d.why, WIDTH, 2, font(500, 31, f.sans)), 42, CX, { font: font(500, 31, f.sans), color: P.ink, align: "center" }),
    textRow(ctx, wrap(ctx, d.whyBn, WIDTH, 2, font(400, 29, f.sans)), 40, CX, { font: font(400, 29, f.sans), color: P.muted, align: "center" }),
  ];
}

function tense(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: TenseCard): Row[] {
  const labelW = 190;
  const rowH = 62;
  const formsH = 20 + d.forms.length * rowH + 20;
  return [
    chipRow(ctx, f, t, d.tag),
    headline(ctx, d.name, f, f.sans, 78, 44),
    textRow(ctx, [d.nameBn], 50, CX, { font: fit(ctx, d.nameBn, WIDTH, 600, 40, 28, f.sans), color: t.ink, align: "center" }),
    textRow(ctx, wrap(ctx, d.use, WIDTH, 2, font(400, 32, f.sans)), 44, CX, { font: font(400, 32, f.sans), color: P.muted, align: "center" }),
    {
      h: formsH,
      draw: (top) => {
        box(ctx, LEFT, top, WIDTH, formsH, P.paper);
        d.forms.forEach((form, i) => {
          const y = top + 20 + i * rowH;
          pill(ctx, wrap(ctx, form.label, labelW - 30, 1, font(600, 24, f.sans))[0] ?? "", { x: LEFT + 26, y: y + 9, align: "left" }, { font: font(600, 24, f.sans), color: t.ink, bg: t.soft, h: 44, padX: 16 });
          const x = LEFT + 26 + labelW;
          text(ctx, form.value, x, y + 42, { font: fit(ctx, form.value, RIGHT - 26 - x, 500, 32, 22, f.serif), color: P.ink });
          if (i > 0) hairline(ctx, LEFT + 26, y, RIGHT - 26, y);
        });
      },
    },
    exampleBox(ctx, f, t, "", d.example, d.exampleBn, 38),
  ];
}

function profile(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: ProfileCard): Row[] {
  const rows: Row[] = [textRow(ctx, [d.name], 92, CX, { font: fit(ctx, d.name, WIDTH, 600, 80, 46, f.sans), color: P.ink, align: "center" })];
  const about = wrap(ctx, d.about, WIDTH, 1, font(400, 34, f.sans))[0];
  if (about) rows.push(textRow(ctx, [about], 44, CX, { font: font(400, 34, f.sans), color: P.muted, align: "center" }));
  if (d.since) rows.push(chipRow(ctx, f, t, d.since));
  rows.push(tiles(ctx, f, d.stats, 126));
  if (d.target) {
    const tg = d.target;
    rows.push({
      h: 118,
      draw: (top) => {
        ctx.font = font(600, 32, f.sans);
        const pctW = ctx.measureText(tg.pct).width;
        text(ctx, tg.label, LEFT, top + 32, { font: fit(ctx, tg.label, WIDTH - pctW - 30, 600, 32, 24, f.sans), color: P.ink });
        text(ctx, tg.pct, RIGHT, top + 32, { font: font(600, 32, f.sans), color: t.ink, align: "right" });
        bar(ctx, LEFT, top + 52, WIDTH, 22, tg.ratio, t.soft, t.ground);
        text(ctx, tg.sub, LEFT, top + 112, { font: fit(ctx, tg.sub, WIDTH, 400, 28, 22, f.sans), color: P.muted });
      },
    });
  }
  return rows;
}

function progress(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: ProgressCard): Row[] {
  const slot = WIDTH / 7;
  const rows: Row[] = [
    headline(ctx, d.streakTitle, f, f.sans, 92, 52),
    textRow(ctx, [d.streakSub], 42, CX, { font: fit(ctx, d.streakSub, WIDTH, 500, 32, 24, f.sans), color: P.muted, align: "center" }),
    {
      h: 128,
      draw: (top) => {
        d.week.forEach((w, i) => {
          const cx = LEFT + slot * i + slot / 2;
          text(ctx, w.label, cx, top + 28, { font: font(500, 26, f.sans), color: w.today ? P.ink : P.muted, align: "center" });
          const cy = top + 84;
          const r = 40;
          if (w.done) {
            dot(ctx, cx, cy, r, w.today ? t.ground : P.marigold);
            tick(ctx, cx, cy, r, "#ffffff");
          } else if (w.today) {
            ctx.strokeStyle = P.marigold;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
            ctx.stroke();
            text(ctx, w.day, cx, cy + 11, { font: font(600, 30, f.sans), color: P.ink, align: "center" });
          } else dot(ctx, cx, cy, r, P.paper);
        });
      },
    },
    {
      h: 236,
      draw: (top) => {
        box(ctx, LEFT, top, WIDTH, 236, P.paper);
        const rx = LEFT + 130;
        const ry = top + 118;
        ring(ctx, f, rx, ry, 84, d.todayRatio, d.todayValue, d.todayGoal, t.ground, t.soft);
        const tx = rx + 84 + 56;
        const tw = RIGHT - 28 - tx;
        text(ctx, d.todayLabel, tx, top + 62, { font: font(600, 26, f.sans), color: t.ink });
        text(ctx, d.todayLine, tx, top + 112, { font: fit(ctx, d.todayLine, tw, 600, 44, 28, f.sans), color: P.ink });
        text(ctx, d.learnedLine, tx, top + 158, { font: fit(ctx, d.learnedLine, tw, 500, 32, 22, f.sans), color: P.ink });
        if (d.targetLine) {
          text(ctx, d.targetLine, tx, top + 196, { font: fit(ctx, d.targetLine, tw, 400, 26, 20, f.sans), color: P.muted });
          bar(ctx, tx, top + 208, tw, 12, d.targetRatio ?? 0, t.soft, t.ground);
        }
      },
    },
  ];
  return rows;
}

function day(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: DayCard): Row[] {
  return [
    chipRow(ctx, f, t, d.tag),
    headline(ctx, d.title, f, f.sans, 84, 48),
    textRow(ctx, [d.sub], 40, CX, { font: font(500, 30, f.sans), color: P.muted, align: "center" }),
    tiles(ctx, f, d.stats),
    {
      h: 40,
      draw: (top) => {
        ctx.font = font(600, 32, f.sans);
        const pctW = ctx.measureText(d.pct).width;
        bar(ctx, LEFT, top + 9, WIDTH - pctW - 30, 22, d.ratio, t.soft, t.ground);
        text(ctx, d.pct, RIGHT, top + 32, { font: font(600, 32, f.sans), color: t.ink, align: "right" });
      },
    },
    {
      h: d.rows.length * 54,
      draw: (top) =>
        d.rows.forEach((row, i) => {
          const y = top + 38 + i * 54;
          text(ctx, row.label, LEFT, y, { font: font(500, 31, f.sans), color: P.muted });
          text(ctx, row.value, RIGHT, y, { font: font(600, 31, f.sans), color: P.ink, align: "right" });
        }),
    },
  ];
}

function result(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, d: ResultCard): Row[] {
  return [
    chipRow(ctx, f, t, d.tag),
    headline(ctx, d.headline, f, f.sans, 64, 40, 2),
    spacer(6),
    {
      h: 272,
      draw: (top) => {
        box(ctx, LEFT, top, WIDTH, 272, P.paper);
        const rx = LEFT + 150;
        const ry = top + 136;
        ring(ctx, f, rx, ry, 100, d.ratio, d.pct, "", d.ratio >= 0.5 ? t.ground : P.bad, t.soft);
        const tx = rx + 100 + 60;
        const tw = RIGHT - 30 - tx;
        text(ctx, d.scoreLine, tx, top + 100, { font: fit(ctx, d.scoreLine, tw, 600, 50, 30, f.sans), color: P.ink });
        d.lines.forEach((l, i) => text(ctx, l, tx, top + 160 + i * 48, { font: fit(ctx, l, tw, 500, 32, 22, f.sans), color: P.muted }));
      },
    },
  ];
}

function rowsFor(ctx: CanvasRenderingContext2D, f: Fonts, t: Theme, card: ShareCard): Row[] {
  switch (card.kind) {
    case "profile":
      return profile(ctx, f, t, card);
    case "progress":
      return progress(ctx, f, t, card);
    case "word":
      return word(ctx, f, t, card);
    case "sentence":
      return sentence(ctx, f, t, card);
    case "day":
      return day(ctx, f, t, card);
    case "idiom":
      return idiom(ctx, f, t, card);
    case "phrase":
      return phrase(ctx, f, t, card);
    case "verb":
      return verb(ctx, f, t, card);
    case "mistake":
      return mistake(ctx, f, t, card);
    case "tense":
      return tense(ctx, f, t, card);
    case "result":
      return result(ctx, f, t, card);
  }
}

async function heroImage(card: ShareCard) {
  if (card.kind === "profile") return loadImage(card.avatar);
  const name = heroOf(card);
  return name ? loadImage(`/3d/${name}.webp`) : null;
}

/** Draws a card at `size` and returns its canvas. Fonts are awaited first, so text never falls back. */
export async function drawCard(card: ShareCard, size: CardSize = "post"): Promise<HTMLCanvasElement> {
  const f = appFonts();
  const [img] = await Promise.all([heroImage(card), loadFonts(f)]);
  const { canvas, ctx } = newCanvas(size);
  const L: Layout = layoutFor(size);
  const t = THEMES[THEME_OF[card.kind]];
  drawGround(ctx, L, t);
  drawHeader(ctx, L, f, card.frame.date);
  drawDisc(ctx, L);
  drawPanel(ctx, L, t);
  stack(L, rowsFor(ctx, f, t, card), L.size === "story" ? 40 : 26);
  if (card.kind === "profile") drawAvatarHero(ctx, L, img, t);
  else drawHero(ctx, L, img);
  if (card.kind === "progress" && card.streak) drawBadge(ctx, L, f, card.streak);
  drawFooter(ctx, L, f, t, card.frame);
  return canvas;
}
