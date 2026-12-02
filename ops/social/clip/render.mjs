/*
 * What and why: renders one short page clip (a two-person chat, a word of the day, a quiz or five
 * flashcards), then its soundtrack, and joins them (Ripon, 2 Dec 2026: reels with subtle music,
 * typing and chat sounds, and every reel with sound).
 * The clip is drawn by clip.js frame by frame, so every run gives the same video.
 *
 * Usage: node ops/social/clip/render.mjs <id> [<id> ...]   (ids are the keys of clips.json)
 *        PREVIEW=2,8 node ops/social/clip/render.mjs <id>    (stills only, to check a layout)
 * Needs ffmpeg, python3 with numpy and scipy, and the app running on BASE.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { appStyles, BASE, fillStage, HERE, launch, OUT, TYPES } from "../lib.mjs";

const DIR = path.join(HERE, "clip");
const ids = process.argv.slice(2);
if (!ids.length) throw new Error("Pass one or more clip ids from clips.json");
const out = path.join(OUT, "clips");
fs.mkdirSync(out, { recursive: true });

const b = await launch();
const html = fillStage(fs.readFileSync(path.join(DIR, "clip.html"), "utf8"), await appStyles(b));
const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, serviceWorkers: "block" });
// The stage is served under the app's own address, so it can use the app's fonts and 3D pictures.
await ctx.route(`${BASE}/__stage/**`, async (route) => {
  const rel = new URL(route.request().url()).pathname.replace("/__stage/", "");
  if (rel === "clip.html") return route.fulfill({ body: html, contentType: TYPES[".html"] });
  const file = path.join(DIR, rel);
  if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "missing" });
  return route.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] ?? "application/octet-stream" });
});

for (const id of ids) {
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${BASE}/__stage/clip.html?id=${id}`);
  await p.waitForFunction(() => window.stageReady === true, null, { timeout: 30000 });
  const clip = await p.evaluate(() => window.clip);
  const frame = async (t) => { await p.evaluate((x) => window.renderAt(x), t); return p.screenshot({ type: "jpeg", quality: 92 }); };
  if (process.env.PREVIEW) {
    for (const t of process.env.PREVIEW.split(",").map(Number)) fs.writeFileSync(path.join(out, `${id}-t${t}.jpg`), await frame(t));
    console.log(`${id}: stills saved`, errors);
    await p.close();
    continue;
  }
  fs.writeFileSync(path.join(out, `${id}.cues.json`), JSON.stringify(clip));
  const video = path.join(out, `${id}.video.mp4`);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", "30", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", `${video}.part.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const n = Math.round(clip.duration * 30);
  for (let f = 0; f < n; f++) {
    const buf = await frame(f / 30);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  if ((await new Promise((r) => ff.on("close", r))) !== 0) throw new Error(`ffmpeg failed on ${id}`);
  fs.renameSync(`${video}.part.mp4`, video);
  const audio = spawnSync("python3", [path.join(DIR, "audio.py"), id, out], { stdio: "inherit" });
  if (audio.status !== 0) throw new Error(`soundtrack failed on ${id}`);
  // CRF 20 keeps each clip under the 3.8 MB a browser upload allows.
  const final = path.join(out, `fluvoc-${id}.mp4`);
  const mux = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", video, "-i", path.join(out, `${id}.wav`), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", `${final}.part.mp4`], { stdio: "inherit" });
  if (mux.status !== 0) throw new Error(`joining failed on ${id}`);
  fs.renameSync(`${final}.part.mp4`, final);
  // A busy clip (the flashcards turning over) can pass the browser's 3.8 MB upload limit at CRF 20;
  // then the picture is encoded again in two passes at the bitrate that lands near 3.5 MB.
  if (fs.statSync(final).size > 3.7e6) {
    const kbps = Math.floor((3.5e6 * 8) / clip.duration / 1000) - 140;
    const log = path.join(out, `${id}.2pass`);
    const pass = (n, dest) => spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", final, "-c:v", "libx264", "-preset", "medium", "-b:v", `${kbps}k`, "-pass", String(n), "-passlogfile", log, ...(n === 1 ? ["-an", "-f", "null", "/dev/null"] : ["-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", dest])], { stdio: "inherit" });
    if (pass(1).status !== 0 || pass(2, `${final}.small.mp4`).status !== 0) throw new Error(`shrinking failed on ${id}`);
    fs.renameSync(`${final}.small.mp4`, final);
  }
  console.log(`${id}: ${n} frames, ${clip.duration.toFixed(1)}s, ${(fs.statSync(final).size / 1e6).toFixed(2)} MB -> ${final}`, errors);
  await p.close();
}
await b.close();
