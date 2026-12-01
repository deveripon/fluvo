"use client";

import { saveFile } from "@/lib/save-file";

/**
 * Draws a result card on a canvas (RES-05) so it can be shared to Facebook or WhatsApp
 * as an image. Uses the page's fonts; nothing leaves the phone until the student shares.
 */
export async function makeResultCard(input: { name: string; title: string; score: string; detail: string; grade?: string; rank?: string; brand: string; dark?: boolean }): Promise<Blob | null> {
  const w = 1080;
  const h = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  await document.fonts?.ready;
  const font = getComputedStyle(document.body).fontFamily;
  const green = "#0b7a55";
  ctx.fillStyle = "#f4f7f3";
  ctx.fillRect(0, 0, w, h);
  // Answer sheet border
  ctx.strokeStyle = "#dae3dd";
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 60, w - 120, h - 120);
  // Mark
  ctx.fillStyle = green;
  ctx.beginPath();
  ctx.arc(150, 150, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f3fbf7";
  ctx.fillRect(140, 120, 20, 60);
  ctx.fillRect(120, 140, 60, 20);
  ctx.fillStyle = "#0e1c17";
  ctx.font = `600 44px ${font}`;
  ctx.fillText(input.brand, 220, 166);
  ctx.font = `500 40px ${font}`;
  ctx.fillStyle = "#56685f";
  wrap(ctx, input.title, 120, 300, w - 240, 54);
  ctx.fillStyle = "#0e1c17";
  ctx.font = `700 220px ${font}`;
  ctx.fillText(input.score, 110, 640);
  ctx.font = `500 44px ${font}`;
  ctx.fillStyle = "#56685f";
  ctx.fillText(input.detail, 120, 720);
  // Row of bubbles as decoration that means something: filled = grade band
  const bands = ["A+", "A", "A-", "B", "C"];
  bands.forEach((b, i) => {
    const x = 160 + i * 150;
    ctx.beginPath();
    ctx.arc(x, 880, 52, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#0e1c17";
    ctx.stroke();
    if (b === input.grade) {
      ctx.fillStyle = green;
      ctx.fill();
    }
    ctx.fillStyle = b === input.grade ? "#ffffff" : "#0e1c17";
    ctx.font = `700 40px ${font}`;
    const tw = ctx.measureText(b).width;
    ctx.fillText(b, x - tw / 2, 894);
  });
  if (input.rank) {
    ctx.fillStyle = green;
    ctx.font = `600 48px ${font}`;
    ctx.fillText(input.rank, 120, 1060);
  }
  ctx.fillStyle = "#0e1c17";
  ctx.font = `600 52px ${font}`;
  ctx.fillText(input.name, 120, 1180);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lh;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

export async function shareOrDownload(blob: Blob, fileName: string, text: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], fileName, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch (error) {
      // The viewer closed the share sheet; anything else (sharing blocked) falls back to saving.
      if ((error as DOMException)?.name === "AbortError") return "cancelled";
    }
  }
  return (await saveFile(blob, fileName)) === "saved" ? "downloaded" : "cancelled";
}
