// Draws any moment of the Fluvoc explainer: window.renderAt(t) sets every element for time t (seconds),
// so the frames are exact and the same on every run.
import { SCENES, DURATION, scrollAt } from "./timeline.mjs";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (l, start, dur) => clamp((l - start) / dur);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
/** A springy arrival: overshoots a little, settles by x = 1. */
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * Math.PI * 3.2) * (1 - x * 0.15));
const BN = "০১২৩৪৫৬৭৮৯";
const bn = (n) => String(n).replace(/\d/g, (d) => BN[d]);
// Small seeded random, so particles land in the same places on every render.
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const THEME = {
  hook: ["#0b7a55", "#05452f"],
  brand: ["#0a6646", "#043824"],
  words: ["#0b7a55", "#05452f"],
  cards: ["#1d5fb8", "#0e356e"],
  grammar: ["#5b3fc4", "#321f80"],
  practice: ["#a85e06", "#633500"],
  share: ["#0b6b69", "#043f3e"],
  cta: ["#0b7a55", "#05452f"],
};
// Where each scene's colour wipe grows from.
const IRIS = { brand: [540, 960], words: [540, 1900], cards: [1080, 960], grammar: [0, 960], practice: [540, 1100], share: [540, 1900], cta: [540, 960] };
const TR = 0.6;

/* ---------- Setup ---------- */

// Splits text into masked words, so each word can slide up into place.
function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  words.forEach((w, i) => {
    const o = document.createElement("span");
    o.className = "w";
    const inner = document.createElement("span");
    inner.className = "i";
    inner.textContent = w;
    o.appendChild(inner);
    el.appendChild(o);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
  return $$(".i", el);
}
const splits = {};
for (const sc of SCENES) {
  const root = $(`#s-${sc.id}`);
  splits[sc.id] = {};
  for (const el of $$("[data-split]", root)) splits[sc.id][el.dataset.split] = split(el);
}
// The wordmark, one letter at a time ("Flu" white, "voc" gold as in the app).
const wordEl = $("#brand-word");
const letters = "Fluvoc".split("").map((ch, i) => {
  const s = document.createElement("span");
  s.textContent = ch;
  s.style.display = "inline-block";
  if (i >= 3) s.className = "gold";
  wordEl.appendChild(s);
  return s;
});

const phones = Object.fromEntries($$("[data-phone]").map((p) => [p.dataset.phone, { el: p, canvas: $("canvas.screen", p), ctx: $("canvas.screen", p).getContext("2d"), wrap: $(".screen-wrap", p), finger: $(".finger", p), ripple: $(".ripple", p) }]));

const cache = new Map();
async function shot(name) {
  if (cache.has(name)) return cache.get(name);
  const img = new Image();
  img.src = `shots/${name}.jpg`;
  await img.decode();
  cache.set(name, img);
  if (cache.size > 24) cache.delete(cache.keys().next().value);
  return img;
}
async function paint(phone, name) {
  const img = await shot(name);
  phone.ctx.drawImage(img, 0, 0, 585, 1266);
}
const json = (u) => fetch(u).then((r) => r.json());
const drill = await json("shots/drill.json");
const study = await json("shots/study.json");
await Promise.all([...$$("img")].map((i) => i.decode().catch(() => {})));
await document.fonts.ready;
await Promise.all([document.fonts.load("600 96px Anek Bangla"), document.fonts.load("500 40px Anek Bangla"), document.fonts.load("600 40px Noto Serif Bengali")].map((p) => p.catch(() => {})));

/* ---------- Pieces ---------- */

/** Slides words up into place from `start`, `gap` seconds apart. */
function reveal(words, l, start, gap = 0.07, dur = 0.5) {
  words.forEach((w, i) => {
    const k = easeOut(prog(l, start + i * gap, dur));
    w.style.transform = `translateY(${(1 - k) * 115}%)`;
    w.style.opacity = String(clamp(k * 1.6));
  });
}
function fade(el, l, start, dur = 0.4, dy = 30) {
  const k = easeOut(prog(l, start, dur));
  el.style.opacity = String(k);
  el.style.transform = `translateY(${(1 - k) * dy}px)`;
}
/** The marker-pen sweep behind a highlighted phrase. */
function sweep(el, l, start, dur = 0.45) {
  el.style.backgroundSize = `${easeInOut(prog(l, start, dur)) * 100}% 100%`;
}
/** A chip or pill that pops in with a spring, from a side when `dx` is set. */
function pop(el, l, start, { dx = 0, dy = 0, base = "" } = {}) {
  const p = prog(l, start, 0.7);
  const s = spring(p);
  el.style.opacity = String(clamp(p * 4));
  el.style.transform = `${base} translate(${(1 - s) * dx}px, ${(1 - s) * dy}px) scale(${lerp(0.55, 1, s)})`;
}
/** A white dot that comes down onto the screen, presses, and leaves a ripple. */
function tap(ph, l, at, x, y, { fingerEl = ph?.finger, rippleEl = ph?.ripple } = {}) {
  const f = fingerEl, r = rippleEl;
  const inK = prog(l, at - 0.35, 0.3), outK = prog(l, at + 0.25, 0.3);
  const press = l > at - 0.05 && l < at + 0.15 ? 0.82 : 1;
  f.style.left = `${x}px`;
  f.style.top = `${y}px`;
  f.style.opacity = String(easeOut(inK) * (1 - outK));
  f.style.transform = `translate(${(1 - easeOut(inK)) * 40}px, ${(1 - easeOut(inK)) * 60}px) scale(${press})`;
  const rk = prog(l, at, 0.55);
  r.style.left = `${x}px`;
  r.style.top = `${y}px`;
  r.style.opacity = String(rk > 0 && rk < 1 ? 1 - rk : 0);
  r.style.transform = `scale(${lerp(0.2, 1.1, easeOut(rk))})`;
}
// Screen coordinates: the capture is 390 CSS px wide, drawn 500px wide.
const SX = 500 / 390;

/* ---------- Background and effects ---------- */

const bg = $("#bg").getContext("2d");
const fx = $("#fx").getContext("2d");

function sparkle(ctx, x, y, r, color) {
  const k = r * 0.22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + k, y - k, x + r, y);
  ctx.quadraticCurveTo(x + k, y + k, x, y + r);
  ctx.quadraticCurveTo(x - k, y + k, x - r, y);
  ctx.quadraticCurveTo(x - k, y - k, x, y - r);
  ctx.fill();
}
function ground(ctx, [base, deep], t) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = deep;
  ctx.beginPath(); ctx.arc(-80 + Math.sin(t * 0.4) * 40, 1450 + Math.cos(t * 0.3) * 60, 420, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1140 + Math.cos(t * 0.35) * 40, 260 + Math.sin(t * 0.45) * 50, 360, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  for (const [x, y, r, a] of [[540 + Math.sin(t * 0.5) * 120, 760 + Math.cos(t * 0.4) * 80, 620, 0.2], [200 + Math.cos(t * 0.3) * 80, 300, 380, 0.1], [880, 1500 + Math.sin(t * 0.6) * 90, 420, 0.1]]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1920);
  }
  // The logo's sound wave, drifting.
  for (const [y, amp, per, w, a, sp] of [[640, 34, 300, 22, 0.07, 1.1], [1260, 28, 260, 16, 0.06, -0.8], [1780, 30, 320, 18, 0.06, 0.7]]) {
    ctx.strokeStyle = `rgba(255,255,255,${a})`;
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let x = -40; x <= 1120; x += 8) {
      const yy = y + Math.sin(((x + t * 120 * sp) / per) * Math.PI * 2) * amp;
      x === -40 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Dot grids.
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  for (const [x0, y0] of [[70, 980 + Math.sin(t * 0.7) * 10], [860, 560 + Math.cos(t * 0.6) * 10]]) for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { ctx.beginPath(); ctx.arc(x0 + c * 30, y0 + r * 30, 4, 0, Math.PI * 2); ctx.fill(); }
  // Twinkling sparkles.
  for (let i = 0; i < 16; i++) {
    const x = 60 + rand(i) * 960, y = 120 + rand(i + 40) * 1700;
    const tw = 0.5 + 0.5 * Math.sin(t * (1.4 + rand(i + 9)) + i * 1.7);
    sparkle(ctx, x, y - (t * 12 * (0.5 + rand(i + 3))) % 60, 6 + 12 * tw * rand(i + 5), i % 3 === 0 ? `rgba(242,167,27,${0.5 + tw * 0.5})` : `rgba(255,255,255,${0.25 + tw * 0.55})`);
  }
}

// Bursts drawn on the effects layer: confetti and sparkles, each moving on a fixed path.
const BURSTS = [
  { t: 4.5, x: 540, y: 740, kind: "sparkles", n: 16 },
  { t: 29.45, x: 540, y: 760, kind: "confetti", n: 90 },
  { t: 36.55, x: 540, y: 640, kind: "sparkles", n: 18 },
  { t: 41.0, x: 540, y: -40, kind: "rain", n: 120 },
];
const COLORS = ["#f2a71b", "#ffffff", "#7fe0b8", "#5d9cf0", "#f2676b", "#ffd27a"];
function drawFx(t) {
  fx.clearRect(0, 0, 1080, 1920);
  for (const [bi, b] of BURSTS.entries()) {
    const age = t - b.t;
    if (age < 0 || age > 3.2) continue;
    for (let i = 0; i < b.n; i++) {
      const s = bi * 1000 + i;
      if (b.kind === "sparkles") {
        const ang = (i / b.n) * Math.PI * 2 + rand(s) * 0.4;
        const sp = 380 + rand(s + 1) * 420;
        const k = easeOut(clamp(age / 1.1));
        const x = b.x + Math.cos(ang) * sp * k, y = b.y + Math.sin(ang) * sp * k;
        const a = 1 - clamp((age - 0.4) / 0.8);
        if (a > 0) sparkle(fx, x, y, (10 + rand(s + 2) * 18) * (1 - k * 0.5), i % 2 ? `rgba(255,210,122,${a})` : `rgba(255,255,255,${a})`);
      } else {
        const rain = b.kind === "rain";
        const vx = rain ? (rand(s) - 0.5) * 220 : (rand(s) - 0.5) * 1500;
        const vy = rain ? 200 + rand(s + 1) * 260 : -900 - rand(s + 1) * 900;
        const x0 = rain ? rand(s + 7) * 1080 : b.x + (rand(s + 7) - 0.5) * 200;
        const g = rain ? 420 : 2300;
        const x = x0 + vx * age + Math.sin(age * 5 + i) * 30;
        const y = b.y + (rain ? -rand(s + 8) * 600 : 0) + vy * age + 0.5 * g * age * age;
        const a = rain ? clamp((3.2 - age) / 0.8) : clamp((2.6 - age) / 0.6);
        if (y > 1980 || a <= 0) continue;
        fx.save();
        fx.globalAlpha = a;
        fx.translate(x, y);
        fx.rotate(age * (4 + rand(s + 3) * 8) + i);
        fx.scale(1, Math.cos(age * (6 + rand(s + 4) * 6)));
        fx.fillStyle = COLORS[i % COLORS.length];
        if (i % 3 === 0) { fx.beginPath(); fx.arc(0, 0, 9, 0, Math.PI * 2); fx.fill(); } else fx.fillRect(-10, -5, 20, 10);
        fx.restore();
      }
    }
  }
}

/* ---------- Phone motion ---------- */

function placePhone(ph, l, { from = "bottom", start = 0.15 } = {}) {
  const p = prog(l, start, 0.95);
  const e = back(p);
  const k = easeOut(p);
  const float = Math.sin(l * 1.6) * 8;
  let tr;
  if (from === "bottom") tr = `translateY(${(1 - e) * 900 + float}px) rotateX(${(1 - k) * 28}deg)`;
  else if (from === "right") tr = `translate(${(1 - e) * 760}px, ${float}px) rotateY(${(1 - k) * -38}deg)`;
  else if (from === "left") tr = `translate(${(1 - e) * -760}px, ${float}px) rotateY(${(1 - k) * 38}deg)`;
  else tr = `translateY(${float}px) scale(${lerp(0.55, 1, spring(prog(l, start, 0.8)))})`;
  ph.el.style.opacity = String(clamp(p * 3));
  ph.el.style.transform = `${tr} scale(${1 + l * 0.006})`;
}

/* ---------- Scenes ---------- */

const D = {
  async hook(l) {
    const S = splits.hook;
    reveal(S.l1, l, 0.25);
    reveal(S.l2, l, 0.7);
    reveal(S.l3, l, 1.15, 0.1, 0.55);
    sweep($("#hook-hl"), l, 1.7);
    reveal(S.en, l, 2.15, 0.04);
    const em = $("#hook-emoji");
    const s = spring(prog(l, 0.05, 0.75));
    const wig = l > 1.9 && l < 2.7 ? Math.sin((l - 1.9) * 28) * 9 * (1 - (l - 1.9) / 0.8) : 0;
    em.style.opacity = String(clamp(s * 3));
    em.style.transform = `translateY(${Math.sin(l * 2) * 10}px) rotate(${(1 - s) * -24 + wig}deg) scale(${s})`;
    const bub = $("#hook-bubble");
    pop(bub, l, 0.9, { dy: 30 });
    $$(".d", bub).forEach((d, i) => (d.style.transform = `translateY(${Math.max(0, Math.sin(l * 9 - i * 0.9)) * -16}px)`));
    // A slow push in before the wipe.
    $("#s-hook").style.transform = `scale(${1 + easeIn(prog(l, 3.2, 1.2)) * 0.08})`;
  },
  async brand(l) {
    const logo = $("#brand-logo");
    const s = spring(prog(l, 0.15, 0.9));
    logo.style.opacity = String(clamp(s * 3));
    logo.style.transform = `scale(${s}) rotate(${(1 - s) * -30}deg)`;
    $("#brand-wave").style.strokeDashoffset = String(1 - easeInOut(prog(l, 0.55, 0.6)));
    const glow = $("#brand-glow");
    glow.style.opacity = String(clamp(prog(l, 0.3, 0.6)) * (0.75 + 0.25 * Math.sin(l * 3)));
    glow.style.transform = `scale(${0.8 + 0.2 * Math.sin(l * 2)})`;
    $$(".orbit").forEach((o, i) => {
      const a = -Math.PI * 0.75 + i * (Math.PI / 2) + l * 0.35;
      const p = spring(prog(l, 0.55 + i * 0.12, 0.8));
      const r = lerp(120, 360, easeOut(prog(l, 0.55 + i * 0.12, 0.8)));
      o.style.left = `${540 + Math.cos(a) * r - 75}px`;
      o.style.top = `${740 + Math.sin(a) * r * 0.62 - 75 + Math.sin(l * 2 + i) * 10}px`;
      o.style.opacity = String(clamp(p * 3));
      o.style.transform = `scale(${p}) rotate(${Math.sin(l * 1.5 + i) * 8}deg)`;
    });
    letters.forEach((el, i) => {
      const k = back(prog(l, 1.0 + i * 0.06, 0.5));
      el.style.opacity = String(clamp(prog(l, 1.0 + i * 0.06, 0.25)));
      el.style.transform = `translateY(${(1 - k) * 90}px) rotate(${(1 - k) * 8}deg)`;
    });
    reveal(splits.brand.tag, l, 1.55);
    pop($("#brand-free"), l, 2.15);
    reveal(splits.brand.en, l, 2.45, 0.04);
    $("#s-brand").style.transform = `scale(${1 + easeIn(prog(l, 3.3, 1.1)) * 0.06})`;
  },
  async words(l) {
    const n = Math.round(easeOut(prog(l, 0.45, 1.0)) * 50);
    const c = $("#words-count");
    c.textContent = bn(n);
    c.style.display = "inline-block";
    c.style.transform = `scale(${1 + (n > 0 && n < 50 ? 0.08 : 0) + (l > 1.45 && l < 1.75 ? 0.12 * Math.sin(((l - 1.45) / 0.3) * Math.PI) : 0)})`;
    reveal(splits.words.l2, l, 0.95);
    reveal(splits.words.en, l, 1.35, 0.04);
    const ph = phones.words;
    placePhone(ph, l, { from: "bottom", start: 0.2 });
    await paint(ph, `today-y${scrollAt(SCENES[2], l)}`);
    pop($("#words-c1"), l, 2.2, { dx: -140 });
    pop($("#words-c2"), l, 3.0, { dx: 140 });
    pop($("#words-c3"), l, 3.8, { dx: -140 });
    for (const [id, i] of [["#words-c1", 0], ["#words-c2", 1], ["#words-c3", 2]]) if (l > 3 + i) $(id).style.transform += ` translateY(${Math.sin(l * 2 + i) * 6}px)`;
  },
  async cards(l) {
    const S = splits.cards;
    reveal(S.l1, l, 0.2);
    reveal(S.l2, l, 0.55, 0.08, 0.55);
    sweep($("#cards-hl"), l, 1.0);
    reveal(S.bn, l, 1.2, 0.05);
    reveal(S.en, l, 1.5, 0.04);
    const ph = phones.cards;
    placePhone(ph, l, { from: "right", start: 0.15 });
    // The card flips: the screen turns over and shows the meaning side.
    const f = prog(l, 2.45, 0.5);
    const flipped = f >= 0.5;
    await paint(ph, flipped ? "study-back" : "study-front");
    const ang = f < 0.5 ? easeIn(f * 2) * 90 : -90 + easeOut((f - 0.5) * 2) * 90;
    ph.canvas.style.transform = `rotateY(${ang}deg) scale(${1 - Math.sin(f * Math.PI) * 0.06})`;
    tap(ph, l, 2.35, study.tap.x * SX, study.tap.y * SX);
    const cv = $("#cards-curve");
    pop(cv, l, 3.35, { dx: 160 });
    $("#curve-path").style.strokeDashoffset = String(1 - easeInOut(prog(l, 3.6, 1.4)));
    $$(".rv", cv).forEach((d, i) => {
      const k = spring(prog(l, 3.95 + i * 0.42, 0.5));
      d.style.transformOrigin = "center";
      d.style.transformBox = "fill-box";
      d.style.transform = `scale(${k})`;
    });
  },
  async grammar(l) {
    $$("#s-grammar .pill").forEach((p, i) => pop(p, l, 0.2 + i * 0.28, { dy: 40 }));
    reveal(splits.grammar.bn, l, 1.15, 0.06);
    reveal(splits.grammar.en, l, 1.45, 0.04);
    const ph = phones.grammar;
    placePhone(ph, l, { from: "left", start: 0.25 });
    await paint(ph, `learn-y${scrollAt(SCENES[4], l)}`);
    pop($("#gr-c1"), l, 2.4, { dx: -140 });
    pop($("#gr-c2"), l, 3.2, { dx: 140 });
    pop($("#gr-c3"), l, 4.0, { dx: -140 });
  },
  async practice(l) {
    const S = splits.practice;
    reveal(S.l1, l, 0.2);
    reveal(S.l2, l, 0.5, 0.08, 0.55);
    sweep($("#pr-hl"), l, 0.95);
    $$("#s-practice .mini").forEach((m, i) => pop(m, l, 1.1 + i * 0.14, { dy: 24 }));
    reveal(S.en, l, 1.75, 0.04);
    const ph = phones.practice;
    placePhone(ph, l, { from: "pop", start: 0.2 });
    await paint(ph, l < 2.6 ? "drill-q" : l < 3.3 ? "drill-picked" : "drill-checked");
    const pick = { x: drill.pick.x * SX, y: drill.pick.y * SX };
    const check = { x: (drill.check.x + drill.check.width / 2) * SX, y: (drill.check.y + drill.check.height / 2) * SX };
    tap(ph, l, l < 3.0 ? 2.6 : 3.3, l < 3.0 ? pick.x : check.x, l < 3.0 ? pick.y : check.y);
    // A little bounce of the whole phone when the answer is right.
    if (l > 3.35 && l < 3.9) ph.el.style.transform += ` scale(${1 + Math.sin(((l - 3.35) / 0.55) * Math.PI) * 0.035})`;
    pop($("#pr-c1"), l, 3.85, { dx: 120 });
  },
  async share(l) {
    const S = splits.share;
    reveal(S.l1, l, 0.15);
    reveal(S.l2, l, 0.45, 0.08, 0.55);
    sweep($("#sh-hl"), l, 0.9);
    reveal(S.bn, l, 1.1, 0.05);
    reveal(S.en, l, 1.35, 0.04);
    const btn = $("#sh-btn");
    pop(btn, l, 0.1, { dy: 60 });
    const press = l > 0.55 && l < 0.75 ? 0.86 : 1;
    btn.style.transform += ` scale(${press})`;
    const r = $("#sh-ripple");
    const rk = prog(l, 0.6, 0.6);
    r.style.opacity = String(rk > 0 && rk < 1 ? 1 - rk : 0);
    r.style.transform = `scale(${lerp(0.3, 1.3, easeOut(rk))})`;
    // The cards burst out of the share button and fan into place.
    for (const [id, i, x, rot, y] of [["#sh-left", 1, -300, -10, 1020], ["#sh-right", 2, 300, 10, 1020], ["#sh-mid", 0, 0, 0, 960]]) {
      const el = $(id);
      const p = prog(l, 0.7 + i * 0.12, 0.85);
      const e = back(p);
      const bob = Math.sin(l * 1.8 + i) * 8;
      el.style.opacity = String(clamp(p * 4));
      el.style.top = "0px";
      el.style.transform = `translate(${x * e}px, ${lerp(1500, y, e) + bob}px) rotate(${rot * e + (1 - e) * (i === 1 ? -40 : i === 2 ? 40 : 0)}deg) scale(${lerp(0.2, i === 0 ? 1.06 : 0.94, e)})`;
    }
  },
  async cta(l) {
    const logo = $("#cta-logo");
    const s = spring(prog(l, 0.1, 0.8));
    logo.style.opacity = String(clamp(s * 3));
    logo.style.transform = `scale(${s})`;
    fade($("#cta-word"), l, 0.25, 0.5);
    const free = $("#cta-free");
    const k = easeOut(prog(l, 0.5, 0.45));
    free.style.opacity = String(k);
    free.style.transform = `scale(${lerp(1.9, 1, k)})`;
    free.style.filter = `blur(${(1 - k) * 18}px)`;
    sweep($("#cta-hl"), l, 0.95, 0.4);
    $$("#s-cta .check-row").forEach((row, i) => {
      fade(row, l, 1.45 + i * 0.35, 0.4, 24);
      $("path", row).style.strokeDashoffset = String(1 - easeOut(prog(l, 1.6 + i * 0.35, 0.3)));
    });
    const url = $("#cta-url");
    const up = spring(prog(l, 2.75, 0.8));
    const press = l > 3.62 && l < 3.82 ? 0.93 : 1;
    url.style.opacity = String(clamp(up * 3));
    url.style.transform = `translateX(-50%) scale(${up * press * (1 + (l > 4 ? Math.sin((l - 4) * 3.2) * 0.025 : 0))})`;
    tap({}, l, 3.7, 700, 1215, { fingerEl: $("#cta-finger"), rippleEl: $("#cta-ripple") });
    $("#cta-ripple").style.left = "540px";
    $("#cta-ripple").style.top = "1192px";
    const bell = $("#cta-bell");
    const b = spring(prog(l, 4.3, 0.7));
    const ring = l > 4.5 ? Math.sin((l - 4.5) * 16) * 22 * Math.exp(-(l - 4.5) * 1.6) : 0;
    bell.style.opacity = String(clamp(b * 3));
    bell.style.transform = `scale(${b}) rotate(${ring}deg)`;
    bell.style.transformOrigin = "50% 12%";
    reveal(splits.cta.bn, l, 4.55, 0.06);
    reveal(splits.cta.en, l, 4.9, 0.04);
  },
};

/* ---------- Frame ---------- */

const sceneAt = (t) => Math.max(0, SCENES.findLastIndex((s) => t >= s.start));
const wm = $("#wm");

window.renderAt = async function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-6);
  const i = sceneAt(t);
  const cur = SCENES[i];
  const inTr = i > 0 && t - cur.start < TR;
  const prev = inTr ? SCENES[i - 1] : null;
  const k = inTr ? easeInOut((t - cur.start) / TR) : 1;

  // Ground: the old colour, then the new one growing as a circle from its own point.
  ground(bg, THEME[(prev ?? cur).id], t);
  let r = 0;
  const [ox, oy] = IRIS[cur.id] ?? [540, 960];
  if (inTr) {
    r = k * Math.hypot(Math.max(ox, 1080 - ox), Math.max(oy, 1920 - oy)) * 1.05;
    bg.save();
    bg.beginPath();
    bg.arc(ox, oy, r, 0, Math.PI * 2);
    bg.clip();
    ground(bg, THEME[cur.id], t);
    bg.restore();
    bg.strokeStyle = "rgba(255,255,255,0.35)";
    bg.lineWidth = 14;
    bg.beginPath();
    bg.arc(ox, oy, r, 0, Math.PI * 2);
    bg.stroke();
  }

  for (const s of SCENES) $(`#s-${s.id}`).style.display = s === cur || s === prev ? "block" : "none";
  if (prev) {
    const el = $(`#s-${prev.id}`);
    await D[prev.id](t - prev.start);
    el.style.opacity = String(1 - k);
    el.style.filter = `blur(${k * 8}px)`;
    el.style.clipPath = "none";
  }
  const el = $(`#s-${cur.id}`);
  el.style.opacity = "1";
  el.style.filter = "none";
  el.style.clipPath = inTr ? `circle(${r}px at ${ox}px ${oy}px)` : "none";
  await D[cur.id](t - cur.start);

  // The small logo in the corner, between the brand reveal and the closing call.
  const w = clamp((t - 8.2) / 0.5) * (1 - clamp((t - 35.8) / 0.4));
  wm.style.opacity = String(w);
  drawFx(t);
};

window.stageReady = true;
