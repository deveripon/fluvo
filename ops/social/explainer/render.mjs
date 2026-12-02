// Renders the explainer from the stage page: PREVIEW=t1,t2 saves stills; otherwise one MP4 per scene.
// Usage: node ops/social/explainer/render.mjs   (after capture.mjs; writes OUT/explainer/scenes)
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { BASE, HERE, launch, OUT } from "../lib.mjs";
import { FPS, SCENES } from "./timeline.mjs";

const DIR = path.join(HERE, "explainer");
const ROOT = path.join(OUT, "explainer");
const origin = BASE;
const info = JSON.parse(fs.readFileSync(`${ROOT}/shots/info.json`, "utf8"));
const html = fs
  .readFileSync(`${DIR}/index.html`, "utf8")
  .replace("__FONTCLASSES__", info.html)
  .replace("__CSSLINKS__", info.css.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n"));
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json" };

const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1, serviceWorkers: "block" });
await ctx.route(`${origin}/__stage/**`, async (route) => {
  const rel = new URL(route.request().url()).pathname.replace("/__stage/", "");
  if (rel === "index.html") return route.fulfill({ body: html, contentType: "text/html; charset=utf-8" });
  // Screens come from the capture; share cards from the week's picture posts; code from this folder.
  const file = rel.startsWith("shots/") ? `${ROOT}/${rel}` : rel.startsWith("cards/") ? `${ROOT}/${rel}` : `${DIR}/${rel}`;
  if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "missing " + rel });
  return route.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] ?? "application/octet-stream" });
});
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await p.goto(`${origin}/__stage/index.html`);
await p.waitForFunction(() => window.stageReady === true, null, { timeout: 30000 });

const frame = async (t) => {
  await p.evaluate((x) => window.renderAt(x), t);
  return p.screenshot({ type: "jpeg", quality: 92 });
};

if (process.env.PREVIEW) {
  fs.mkdirSync(`${ROOT}/preview`, { recursive: true });
  for (const t of process.env.PREVIEW.split(",").map(Number)) fs.writeFileSync(`${ROOT}/preview/t${t.toFixed(2)}.jpg`, await frame(t));
} else {
  fs.mkdirSync(`${ROOT}/scenes`, { recursive: true });
  const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
  for (const sc of SCENES) {
    if (only && !only.includes(sc.id)) continue;
    const tmp = `${ROOT}/scenes/${sc.id}.part.mp4`;
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", "-r", String(FPS), "-movflags", "+faststart", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    const n = Math.round((sc.end - sc.start) * FPS);
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      const buf = await frame(sc.start + f / FPS);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    const code = await new Promise((r) => ff.on("close", r));
    if (code !== 0) throw new Error(`ffmpeg failed on ${sc.id}`);
    fs.renameSync(tmp, `${ROOT}/scenes/${sc.id}.mp4`);
    console.log(`${sc.id}: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
}
console.log(JSON.stringify({ errors }));
await b.close();
