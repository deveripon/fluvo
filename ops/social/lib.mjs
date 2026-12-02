/*
 * What and why: shared paths and the browser for the Facebook page tools (Ripon, 2 Dec 2026: keep
 * the page posting every week). Everything runs against the app built locally (`next start` on
 * port 3100), so cards and reels are drawn by the app's own code with its fonts and 3D pictures.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

/** This folder (ops/social) and the repository root. */
export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, "../..");
/** Where finished files go; ignored by git. */
export const OUT = process.env.OUT ?? path.join(HERE, "out");
/** The locally running app. */
export const BASE = process.env.BASE ?? "http://127.0.0.1:3100";
const CHROME = process.env.CHROME ?? "/usr/bin/google-chrome";

// Playwright is a dev dependency of the web app, so it is resolved from there.
const { chromium } = createRequire(path.join(REPO, "apps/web/package.json"))("playwright");

export const launch = () => chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--force-color-profile=srgb"] });

/** Reads a JSON file relative to this folder. */
export const readJson = (rel) => JSON.parse(fs.readFileSync(path.isAbsolute(rel) ? rel : path.join(HERE, rel), "utf8"));

/**
 * The app's font classes and style sheets, read from the running app, so a stage page served
 * under the app's origin draws in Anek Bangla and Noto Serif Bengali exactly as the app does.
 */
export async function appStyles(browser) {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/welcome`, { waitUntil: "networkidle" });
  const info = await p.evaluate(() => ({ html: document.documentElement.className, css: [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute("href")) }));
  await ctx.close();
  return info;
}

/** Fills a stage page's placeholders with the app's font classes and style sheets. */
export const fillStage = (html, info) => html.replace("__FONTCLASSES__", info.html).replace("__CSSLINKS__", info.css.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n"));

export const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".html": "text/html; charset=utf-8" };
