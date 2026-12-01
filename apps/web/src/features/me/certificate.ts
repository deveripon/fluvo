"use client";

import { saveFile } from "@/lib/save-file";

/**
 * EVT-03: a certificate drawn on a canvas and saved as a PNG, so it works offline and needs no
 * server. The layout is an A4 landscape sheet at 150 dpi.
 */
export async function downloadCertificate(opts: { title: string; detail: string; name: string; issued: string; awardedTo: string; filename: string }) {
  const W = 1754;
  const H = 1240;
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = canvas.getContext("2d");
  if (!ctx) return "declined" as const;
  await document.fonts?.ready;
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const brand = css("--primary") || "#0f6b4f";
  const gold = css("--marigold") || "#e0a526";

  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, W, H);
  // Double rule border, the way school certificates are printed.
  ctx.strokeStyle = gold;
  ctx.lineWidth = 10;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  ctx.lineWidth = 3;
  ctx.strokeRect(84, 84, W - 168, H - 168);

  ctx.textAlign = "center";
  ctx.fillStyle = brand;
  ctx.font = `700 54px ${family}`;
  ctx.fillText("PLUS-MCQ", W / 2, 220);
  ctx.fillStyle = "#3b3b3b";
  ctx.font = `400 34px ${family}`;
  ctx.fillText(opts.awardedTo, W / 2, 360);
  ctx.fillStyle = "#151515";
  ctx.font = `700 92px ${family}`;
  ctx.fillText(opts.name, W / 2, 490);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 360, 530);
  ctx.lineTo(W / 2 + 360, 530);
  ctx.stroke();
  ctx.fillStyle = brand;
  ctx.font = `700 52px ${family}`;
  wrap(ctx, opts.title, W / 2, 640, W - 360, 66);
  ctx.fillStyle = "#3b3b3b";
  ctx.font = `400 36px ${family}`;
  wrap(ctx, opts.detail, W / 2, 800, W - 420, 50);
  ctx.font = `400 30px ${family}`;
  ctx.fillText(opts.issued, W / 2, H - 170);

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return "declined" as const;
  return saveFile(blob, opts.filename);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
