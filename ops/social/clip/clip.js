// Short Fluvoc clips for the page: a two-person chat, a word of the day, a quiz or five flashcards,
// drawn frame by frame.
// window.renderAt(t) draws time t; window.clip has the length and the sound cues for the soundtrack.
const spec = (await fetch("clips.json").then((r) => r.json()))[new URLSearchParams(location.search).get("id")];
// Fonts first: the chat is laid out by measuring each message.
await Promise.all(["600 44px Anek Bangla", "500 31px Anek Bangla", "600 86px Anek Bangla", "600 54px Noto Serif Bengali"].map((f) => document.fonts.load(f).catch(() => {})));
await document.fonts.ready;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (l, s, d) => clamp((l - s) / d);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * Math.PI * 3.2) * (1 - x * 0.15));
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const bnNum = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const mark = (text, hl) => { const i = text.indexOf(hl); return i < 0 ? esc(text) : `${esc(text.slice(0, i))}<span class="hl">${esc(hl)}</span>${esc(text.slice(i + hl.length))}`; };
function split(node) {
  const words = node.textContent.trim().split(/\s+/);
  node.textContent = "";
  words.forEach((w, i) => { const o = el("span", "w"); const inner = el("span", "i", esc(w)); o.appendChild(inner); node.appendChild(o); if (i < words.length - 1) node.appendChild(document.createTextNode(" ")); });
  return $$(".i", node);
}
function reveal(words, l, start, gap = 0.07, dur = 0.5) {
  words.forEach((w, i) => { const k = easeOut(prog(l, start + i * gap, dur)); w.style.transform = `translateY(${(1 - k) * 115}%)`; w.style.opacity = String(clamp(k * 1.6)); });
}
function pop(node, l, start, { dx = 0, dy = 0, base = "" } = {}) {
  const p = prog(l, start, 0.7), s = spring(p);
  node.style.opacity = String(clamp(p * 4));
  node.style.transform = `${base} translate(${(1 - s) * dx}px, ${(1 - s) * dy}px) scale(${lerp(0.55, 1, s)})`;
}
const sweep = (node, l, start, dur = 0.45) => (node.style.backgroundSize = `${easeInOut(prog(l, start, dur)) * 100}% 100%`);

/* ---------- Ground, sparkles and bursts (as in the explainer) ---------- */
const bg = $("#bg").getContext("2d");
const fx = $("#fx").getContext("2d");
function sparkle(ctx, x, y, r, color) {
  const k = r * 0.22;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + k, y - k, x + r, y); ctx.quadraticCurveTo(x + k, y + k, x, y + r);
  ctx.quadraticCurveTo(x - k, y + k, x - r, y); ctx.quadraticCurveTo(x - k, y - k, x, y - r);
  ctx.fill();
}
function ground([base, deep], t) {
  const ctx = bg;
  ctx.fillStyle = base; ctx.fillRect(0, 0, 1080, 1920);
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = deep;
  ctx.beginPath(); ctx.arc(-80 + Math.sin(t * 0.4) * 40, 1450 + Math.cos(t * 0.3) * 60, 420, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1140 + Math.cos(t * 0.35) * 40, 260 + Math.sin(t * 0.45) * 50, 360, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  for (const [x, y, r, a] of [[540 + Math.sin(t * 0.5) * 120, 760 + Math.cos(t * 0.4) * 80, 620, 0.18], [200 + Math.cos(t * 0.3) * 80, 300, 380, 0.1], [880, 1500 + Math.sin(t * 0.6) * 90, 420, 0.1]]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  }
  for (const [y, amp, per, w, a, sp] of [[430, 30, 300, 20, 0.07, 1.1], [1700, 28, 260, 16, 0.06, -0.8]]) {
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath();
    for (let x = -40; x <= 1120; x += 8) { const yy = y + Math.sin(((x + t * 120 * sp) / per) * Math.PI * 2) * amp; x === -40 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = 60 + rand(i) * 960, y = 120 + rand(i + 40) * 1700, tw = 0.5 + 0.5 * Math.sin(t * (1.4 + rand(i + 9)) + i * 1.7);
    sparkle(ctx, x, y - (t * 12 * (0.5 + rand(i + 3))) % 60, 6 + 12 * tw * rand(i + 5), i % 3 === 0 ? `rgba(242,167,27,${0.5 + tw * 0.5})` : `rgba(255,255,255,${0.25 + tw * 0.5})`);
  }
}
const BURSTS = [];
const COLORS = ["#f2a71b", "#ffffff", "#7fe0b8", "#5d9cf0", "#f2676b", "#ffd27a"];
function drawFx(t) {
  fx.clearRect(0, 0, 1080, 1920);
  for (const [bi, b] of BURSTS.entries()) {
    const age = t - b.t;
    if (age < 0 || age > 3) continue;
    for (let i = 0; i < b.n; i++) {
      const s = bi * 1000 + i;
      if (b.kind === "sparkles") {
        const ang = (i / b.n) * Math.PI * 2 + rand(s) * 0.4, sp = 300 + rand(s + 1) * 380, k = easeOut(clamp(age / 1.1));
        const a = 1 - clamp((age - 0.4) / 0.8);
        if (a > 0) sparkle(fx, b.x + Math.cos(ang) * sp * k, b.y + Math.sin(ang) * sp * k, (10 + rand(s + 2) * 16) * (1 - k * 0.5), i % 2 ? `rgba(255,210,122,${a})` : `rgba(255,255,255,${a})`);
      } else {
        const vx = (rand(s) - 0.5) * 1400, vy = -800 - rand(s + 1) * 800, x0 = b.x + (rand(s + 7) - 0.5) * 200;
        const x = x0 + vx * age, y = b.y + vy * age + 0.5 * 2300 * age * age, a = clamp((2.4 - age) / 0.6);
        if (y > 1980 || a <= 0) continue;
        fx.save(); fx.globalAlpha = a; fx.translate(x, y); fx.rotate(age * (4 + rand(s + 3) * 8) + i); fx.scale(1, Math.cos(age * (6 + rand(s + 4) * 6)));
        fx.fillStyle = COLORS[i % COLORS.length];
        if (i % 3 === 0) { fx.beginPath(); fx.arc(0, 0, 9, 0, Math.PI * 2); fx.fill(); } else fx.fillRect(-10, -5, 20, 10);
        fx.restore();
      }
    }
  }
}

/* ---------- Closing call, shared by both kinds ---------- */
const root = $("#root");
const LOGO = `<svg viewBox="0 0 32 32" width="150" height="150"><circle cx="16" cy="16" r="15" fill="#fff"/><path d="M10.5 8.5h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6.2l-4.3 3.6v-3.6h-.5a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z" fill="${spec.theme[0]}"/><path d="M11 14.5c1.25-2.2 2.5-2.2 3.75 0s2.5 2.2 3.75 0 2.5-2.2 3.75 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const out = el("div", "abs", "");
out.style.cssText = "inset:0;opacity:0";
out.innerHTML = `
  <div class="abs" id="o-logo" style="left:465px;top:430px">${LOGO}</div>
  <div class="abs cx title" id="o-l1" style="top:640px;font-size:76px">${esc(spec.outro ?? "প্রতিদিন নতুন শব্দ পেতে")}</div>
  <div class="abs cx title" id="o-l2" style="top:750px;font-size:96px">Fluvoc-এ <span class="gold">একদম ফ্রি</span></div>
  <div class="pill" id="o-url" style="top:930px">fluvoc.vercel.app</div>
  <img id="o-bell" src="/3d/bell.webp" width="140" height="140" class="abs" style="left:470px;top:1110px" />
  <div class="abs cx" id="o-follow" style="top:1270px;font-weight:600;font-size:50px">পেজটা ফলো করো</div>
  <div class="abs cx en" id="o-en" style="top:1345px">Follow for a new lesson every day</div>`;
root.appendChild(out);
const o1 = split($("#o-l1", out));
function outro(l) {
  out.style.opacity = String(clamp(l / 0.3));
  const s = spring(prog(l, 0.05, 0.8));
  $("#o-logo", out).style.transform = `scale(${s}) rotate(${(1 - s) * -25}deg)`;
  $("#o-logo", out).style.opacity = String(clamp(s * 3));
  reveal(o1, l, 0.35);
  const k = easeOut(prog(l, 0.75, 0.45));
  $("#o-l2", out).style.opacity = String(k);
  $("#o-l2", out).style.transform = `scale(${lerp(1.5, 1, k)})`;
  $("#o-l2", out).style.filter = `blur(${(1 - k) * 14}px)`;
  pop($("#o-url", out), l, 1.25, { base: "translateX(-50%)" });
  const b = spring(prog(l, 1.8, 0.7)), ring = l > 2.0 ? Math.sin((l - 2.0) * 16) * 22 * Math.exp(-(l - 2.0) * 1.6) : 0;
  const bell = $("#o-bell", out);
  bell.style.opacity = String(clamp(b * 3)); bell.style.transformOrigin = "50% 12%"; bell.style.transform = `scale(${b}) rotate(${ring}deg)`;
  pop($("#o-follow", out), l, 2.05, { dy: 30 });
  pop($("#o-en", out), l, 2.25, { dy: 20 });
}

/* ---------- The two kinds ---------- */
const cues = [];
let DURATION = 0, OUTRO = 0, drawMain;

if (spec.type === "chat") {
  const head = el("div", "abs", "");
  head.style.cssText = "inset:0";
  head.innerHTML = `<div class="abs cx" style="top:210px"><span class="chip" id="c-chip">${esc(spec.chip)}</span></div>
    <div class="abs cx title" id="c-title" style="top:292px">${esc(spec.title)}</div>
    <div class="abs cx en" id="c-en" style="top:410px">${esc(spec.en)}</div>`;
  const panel = el("div", "panel");
  const A = spec.people.a, B = spec.people.b;
  panel.innerHTML = `<div class="head"><img src="/3d/${A.img}.webp"/><div><div class="n">${esc(A.name)} <span style="font-weight:500;color:#56685f;font-size:28px">· ${esc(A.en)}</span></div><div class="s">online</div></div></div><div class="msgs"></div>`;
  head.appendChild(panel);
  root.appendChild(head);
  const msgs = $(".msgs", panel);
  const titleW = split($("#c-title", head));
  const rows = spec.lines.map((ln) => {
    const p = spec.people[ln.who];
    const row = el("div", `row ${ln.who}`);
    row.innerHTML = `<img class="av" src="/3d/${p.img}.webp"/><div class="col"><div class="typing"><i></i><i></i><i></i></div><div class="bub">${mark(ln.en, ln.hl)}</div><div class="bn">${esc(ln.bn)}</div></div>`;
    msgs.appendChild(row);
    return { row, typing: $(".typing", row), bub: $(".bub", row), bn: $(".bn", row), hl: $(".hl", row), av: $("img.av", row), who: ln.who };
  });
  // Measure each row with its finished message, then stack them.
  rows.forEach((r) => { r.typing.style.display = "none"; });
  let y = 0;
  for (const r of rows) { r.y = y; r.h = r.row.getBoundingClientRect().height; y += r.h + 34; }
  const VIEW = 1090 - 150 - 36;
  const T0 = 1.6, STEP = 3.3;
  rows.forEach((r, i) => { r.s = T0 + i * STEP; r.scroll = Math.max(0, r.y + r.h - VIEW); });
  OUTRO = T0 + rows.length * STEP + 0.6;
  DURATION = OUTRO + 4.4;
  // Sound cues: a few soft key clicks while someone types, then the message lands.
  cues.push({ t: 0.1, type: "pop" }, { t: 0.5, type: "whoosh" });
  rows.forEach((r, i) => {
    for (let k = 0; k < 7; k++) cues.push({ t: r.s + 0.06 + k * 0.115 + rand(i * 10 + k) * 0.04, type: "key" });
    cues.push({ t: r.s + 0.9, type: r.who === "b" ? "send" : "recv" });
    cues.push({ t: r.s + 1.55, type: "swish" });
  });
  cues.push({ t: OUTRO, type: "whoosh" }, { t: OUTRO + 0.1, type: "sparkle" }, { t: OUTRO + 0.75, type: "impact" }, { t: OUTRO + 1.3, type: "pop" }, { t: OUTRO + 2.0, type: "bell" });
  BURSTS.push({ t: OUTRO + 0.1, x: 540, y: 505, kind: "sparkles", n: 16 }, { t: OUTRO + 1.3, x: 540, y: 960, kind: "confetti", n: 70 });

  drawMain = (l) => {
    const leaving = prog(l, OUTRO - 0.1, 0.5);
    head.style.opacity = String(1 - leaving);
    head.style.transform = `translateY(${-easeInOut(leaving) * 120}px) scale(${1 - leaving * 0.08})`;
    pop($("#c-chip", head), l, 0.1, { dy: 20 });
    reveal(titleW, l, 0.25);
    pop($("#c-en", head), l, 0.8, { dy: 16 });
    const pk = back(prog(l, 0.45, 0.9));
    panel.style.transform = `translateY(${(1 - pk) * 1300}px)`;
    // Scroll the chat so the newest message stays in view.
    let sc = 0;
    for (const r of rows) sc = lerp(sc, r.scroll, easeInOut(prog(l, r.s, 0.45)));
    msgs.style.transform = `translateY(${-sc}px)`;
    rows.forEach((r) => {
      const shown = l >= r.s;
      r.row.style.top = `${r.y}px`;
      r.row.style.opacity = shown ? "1" : "0";
      const typing = l >= r.s && l < r.s + 0.9;
      r.typing.style.display = typing ? "inline-flex" : "none";
      r.av.style.transform = `scale(${spring(prog(l, r.s, 0.5))})`;
      $$("i", r.typing).forEach((d, k) => (d.style.transform = `translateY(${Math.max(0, Math.sin((l - r.s) * 11 - k * 0.9)) * -12}px)`));
      const bk = spring(prog(l, r.s + 0.9, 0.55));
      r.bub.style.display = l >= r.s + 0.9 ? "block" : "none";
      r.bub.style.transformOrigin = r.who === "b" ? "100% 100%" : "0% 100%";
      r.bub.style.transform = `scale(${lerp(0.4, 1, bk)})`;
      r.bub.style.opacity = String(clamp(prog(l, r.s + 0.9, 0.12)));
      const nk = easeOut(prog(l, r.s + 1.25, 0.4));
      r.bn.style.display = l >= r.s + 0.9 ? "block" : "none";
      r.bn.style.opacity = String(nk);
      r.bn.style.transform = `translateY(${(1 - nk) * 14}px)`;
      if (r.hl) sweep(r.hl, l, r.s + 1.55);
    });
  };
} else if (spec.type === "word") {
  const w = el("div", "abs", "");
  w.style.cssText = "inset:0";
  const letters = [...spec.word];
  w.innerHTML = `<div class="abs cx" style="top:200px"><span class="chip" id="w-chip">আজকের শব্দ · Word of the day</span></div>
    <img id="w-emoji" src="/3d/${spec.emoji}.webp" width="300" height="300" class="abs" style="left:390px;top:300px" />
    <div class="abs cx word" style="top:640px"><span class="hl" id="w-hl">${letters.map((c) => `<span class="lt">${esc(c)}</span>`).join("")}</span><span class="caret" id="w-caret"></span></div>
    <div class="abs cx" style="top:850px"><span class="mean" id="w-mean">${esc(spec.bn)}</span></div>
    <div class="ex" id="w-ex" style="top:1010px"><div class="l">উদাহরণ · Example</div><div class="q">“${mark(spec.example, spec.hl)}”</div><div class="b">${esc(spec.exampleBn)}</div></div>
    <div class="abs cx" id="w-ask" style="top:1440px"><span style="display:inline-flex;align-items:center;gap:18px;padding:18px 36px 18px 20px;border-radius:999px;background:#fff;color:#0e1c17;font-weight:600;font-size:42px;box-shadow:0 24px 50px rgba(0,0,0,0.25)"><img src="/3d/writing-hand.webp" width="72" height="72"/>এই শব্দ দিয়ে একটা বাক্য লেখো</span><div class="en" style="margin-top:18px">Write your own sentence in the comments</div></div>`;
  root.appendChild(w);
  const lts = $$(".lt", w);
  const TYPE = 1.0, PER = 0.1;
  const typedAt = TYPE + letters.length * PER;
  OUTRO = 8.8;
  DURATION = OUTRO + 4.2;
  cues.push({ t: 0.1, type: "pop" }, { t: 0.3, type: "drop" });
  letters.forEach((_, i) => cues.push({ t: TYPE + i * PER, type: "key" }));
  cues.push({ t: typedAt + 0.25, type: "swish" }, { t: typedAt + 0.6, type: "pop" }, { t: 3.9, type: "whoosh" }, { t: 4.6, type: "swish" }, { t: 6.9, type: "pop" });
  cues.push({ t: OUTRO, type: "whoosh" }, { t: OUTRO + 0.1, type: "sparkle" }, { t: OUTRO + 0.75, type: "impact" }, { t: OUTRO + 1.3, type: "pop" }, { t: OUTRO + 2.0, type: "bell" });
  BURSTS.push({ t: 0.45, x: 540, y: 450, kind: "sparkles", n: 14 }, { t: OUTRO + 0.1, x: 540, y: 505, kind: "sparkles", n: 16 }, { t: OUTRO + 1.3, x: 540, y: 960, kind: "confetti", n: 70 });
  drawMain = (l) => {
    const leaving = prog(l, OUTRO - 0.1, 0.5);
    w.style.opacity = String(1 - leaving);
    w.style.transform = `translateY(${-easeInOut(leaving) * 120}px) scale(${1 - leaving * 0.08})`;
    pop($("#w-chip", w), l, 0.1, { dy: 20 });
    const em = $("#w-emoji", w), s = spring(prog(l, 0.3, 0.8));
    em.style.opacity = String(clamp(s * 3));
    em.style.transform = `translateY(${(1 - s) * -300 + Math.sin(l * 2) * 10}px) rotate(${Math.sin(l * 1.3) * 5}deg) scale(${lerp(0.4, 1, s)})`;
    lts.forEach((c, i) => { const on = l >= TYPE + i * PER; c.style.opacity = on ? "1" : "0"; c.style.display = on ? "inline" : "none"; });
    const caret = $("#w-caret", w);
    caret.style.opacity = l < TYPE - 0.4 ? "0" : l < typedAt + 0.6 ? (Math.floor(l * 3) % 2 === 0 || l < typedAt ? "1" : "0") : "0";
    sweep($("#w-hl", w), l, typedAt + 0.25);
    pop($("#w-mean", w), l, typedAt + 0.6, { dy: 30 });
    const ex = $("#w-ex", w), ek = back(prog(l, 3.9, 0.8));
    ex.style.opacity = String(clamp(prog(l, 3.9, 0.2)));
    ex.style.transform = `translateY(${(1 - ek) * 700}px) rotate(${(1 - ek) * 4}deg)`;
    sweep($(".hl", ex), l, 4.6);
    $(".b", ex).style.opacity = String(easeOut(prog(l, 4.9, 0.4)));
    pop($("#w-ask", w), l, 6.9, { dy: 40 });
  };
} else if (spec.type === "quiz") {
  // A fill-in-the-blank question, three answers, a five-second countdown, then the answer and why.
  const LET = ["A", "B", "C"];
  const q = el("div", "abs", "");
  q.style.cssText = "inset:0";
  const [pre, post] = spec.q.split("___");
  q.innerHTML = `<div class="abs cx" style="top:200px"><span class="chip" id="q-chip">${esc(spec.chip)}</span></div>
    <div class="abs cx title" id="q-title" style="top:290px">${esc(spec.title)}</div>
    <div class="qcard" id="q-card"><div class="q">${esc(pre)}<span class="blank" id="q-blank">&nbsp;</span>${esc(post)}</div></div>
    ${spec.options.map((o, i) => `<div class="opt" id="q-o${i}" style="top:${900 + i * 160}px"><span class="k">${LET[i]}</span><span>${esc(o)}</span></div>`).join("")}
    <svg class="qring" id="q-ring" viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.25)" stroke-width="14"/><circle id="q-arc" cx="110" cy="110" r="96" fill="none" stroke="#ffd27a" stroke-width="14" stroke-linecap="round" transform="rotate(-90 110 110)" stroke-dasharray="603.2" stroke-dashoffset="0"/></svg>
    <div class="qring" id="q-num"><div class="n" id="q-n">৫</div></div>
    <div class="why" id="q-why"><b>ঠিক উত্তর: ${LET[spec.right]}) ${esc(spec.options[spec.right])}</b>${esc(spec.why)}</div>`;
  root.appendChild(q);
  const titleW = split($("#q-title", q));
  const opts = spec.options.map((_, i) => $(`#q-o${i}`, q));
  const blank = $("#q-blank", q);
  const C0 = 2.3, SEC = 1.0, REVEAL = C0 + 5 * SEC;
  OUTRO = REVEAL + 4.6;
  DURATION = OUTRO + 4.4;
  cues.push({ t: 0.1, type: "pop" }, { t: 0.5, type: "whoosh" });
  opts.forEach((_, i) => cues.push({ t: 1.25 + i * 0.18, type: "pop" }));
  for (let k = 0; k < 5; k++) cues.push({ t: C0 + k * SEC, type: "tick" });
  cues.push({ t: REVEAL, type: "correct" }, { t: REVEAL + 0.7, type: "swish" });
  cues.push({ t: OUTRO, type: "whoosh" }, { t: OUTRO + 0.1, type: "sparkle" }, { t: OUTRO + 0.75, type: "impact" }, { t: OUTRO + 1.3, type: "pop" }, { t: OUTRO + 2.0, type: "bell" });
  BURSTS.push({ t: REVEAL, x: 540, y: 966 + spec.right * 160, kind: "sparkles", n: 18 }, { t: OUTRO + 0.1, x: 540, y: 505, kind: "sparkles", n: 16 }, { t: OUTRO + 1.3, x: 540, y: 960, kind: "confetti", n: 70 });
  drawMain = (l) => {
    const leaving = prog(l, OUTRO - 0.1, 0.5);
    q.style.opacity = String(1 - leaving);
    q.style.transform = `translateY(${-easeInOut(leaving) * 120}px) scale(${1 - leaving * 0.08})`;
    pop($("#q-chip", q), l, 0.1, { dy: 20 });
    reveal(titleW, l, 0.25);
    const card = $("#q-card", q), ck = back(prog(l, 0.6, 0.8));
    card.style.opacity = String(clamp(prog(l, 0.6, 0.2)));
    card.style.transform = `translateY(${(1 - ck) * 600}px)`;
    const after = l >= REVEAL;
    opts.forEach((o, i) => {
      const s = spring(prog(l, 1.25 + i * 0.18, 0.7));
      const right = i === spec.right;
      o.classList.toggle("right", right && after);
      const dim = !right && after ? easeOut(prog(l, REVEAL, 0.3)) : 0;
      const grow = right && after ? lerp(1.1, 1, spring(prog(l, REVEAL, 0.6))) : 1;
      o.style.opacity = String(clamp(s * 3) * (1 - dim * 0.55));
      o.style.transform = `translateX(${(1 - s) * (i % 2 ? 900 : -900)}px) scale(${grow * (1 - dim * 0.05)})`;
    });
    // The countdown ring empties over five seconds; each second the number pulses.
    const ringA = clamp(prog(l, C0 - 0.4, 0.3)) * (1 - clamp(prog(l, REVEAL, 0.3)));
    $("#q-ring", q).style.opacity = String(ringA);
    $("#q-num", q).style.opacity = String(ringA);
    $("#q-arc", q).setAttribute("stroke-dashoffset", String(603.2 * prog(l, C0, 5 * SEC)));
    $("#q-n", q).textContent = bnNum(l < C0 ? 5 : Math.max(1, 5 - Math.floor((l - C0) / SEC)));
    const beat = l >= C0 ? (l - C0) % SEC : 1;
    $("#q-num", q).style.transform = `scale(${1 + 0.18 * Math.exp(-beat * 9)})`;
    blank.textContent = after ? spec.options[spec.right] : " ";
    blank.style.borderBottomColor = after ? "#1fbf75" : "#c9d3cd";
    blank.style.transform = after ? `scale(${lerp(1.25, 1, spring(prog(l, REVEAL, 0.6)))})` : "none";
    const why = $("#q-why", q), wk = back(prog(l, REVEAL + 0.7, 0.8));
    why.style.opacity = String(clamp(prog(l, REVEAL + 0.7, 0.2)));
    why.style.transform = `translateY(${(1 - wk) * 300}px)`;
  };
} else if (spec.type === "flash") {
  // Five flashcards: each slides in showing the word, turns over to the meaning, then slides away.
  const f = el("div", "abs", "");
  f.style.cssText = "inset:0";
  f.innerHTML = `<div class="abs cx" style="top:200px"><span class="chip" id="f-chip">${esc(spec.chip)}</span></div>
    <div class="abs cx title" id="f-title" style="top:290px;font-size:76px">${esc(spec.title)}</div>
    <div class="abs cx en" id="f-en" style="top:395px">${esc(spec.en)}</div>
    <div class="fstage">${spec.cards.map((c, i) => `<div class="fcard" id="f-c${i}"><div class="face"><img src="/3d/${c.emoji}.webp" width="300" height="300"/><div class="fw">${esc(c.en)}</div><div class="tap">মানেটা মনে আছে?</div></div><div class="face back"><div class="small">${esc(c.en)}</div><div class="fm">${esc(c.bn)}</div><div class="fe">“${mark(c.example, c.en)}”</div></div></div>`).join("")}</div>
    <div class="count" id="f-count"></div>`;
  root.appendChild(f);
  const titleW = split($("#f-title", f));
  const T0 = 1.5, STEP = 3.7;
  const cards = spec.cards.map((_, i) => ({ node: $(`#f-c${i}`, f), s: T0 + i * STEP }));
  OUTRO = T0 + cards.length * STEP + 0.2;
  DURATION = OUTRO + 4.4;
  cues.push({ t: 0.1, type: "pop" }, { t: 0.5, type: "whoosh" });
  cards.forEach((c) => cues.push({ t: c.s, type: "swish" }, { t: c.s + 1.45, type: "flip" }, { t: c.s + 1.95, type: "pop" }));
  cues.push({ t: OUTRO, type: "whoosh" }, { t: OUTRO + 0.1, type: "sparkle" }, { t: OUTRO + 0.75, type: "impact" }, { t: OUTRO + 1.3, type: "pop" }, { t: OUTRO + 2.0, type: "bell" });
  BURSTS.push({ t: OUTRO + 0.1, x: 540, y: 505, kind: "sparkles", n: 16 }, { t: OUTRO + 1.3, x: 540, y: 960, kind: "confetti", n: 70 });
  drawMain = (l) => {
    const leaving = prog(l, OUTRO - 0.1, 0.5);
    f.style.opacity = String(1 - leaving);
    f.style.transform = `translateY(${-easeInOut(leaving) * 120}px) scale(${1 - leaving * 0.08})`;
    pop($("#f-chip", f), l, 0.1, { dy: 20 });
    reveal(titleW, l, 0.25);
    pop($("#f-en", f), l, 0.8, { dy: 16 });
    cards.forEach((c, i) => {
      const last = i === cards.length - 1;
      const enter = easeOut(prog(l, c.s - 0.1, 0.55));
      const exit = last ? 0 : easeInOut(prog(l, c.s + STEP - 0.45, 0.45));
      c.node.style.display = l >= c.s - 0.15 && (last || l < c.s + STEP) ? "block" : "none";
      const turn = easeInOut(prog(l, c.s + 1.4, 0.55));
      c.node.style.transform = `translateX(${(1 - enter) * 1100 - exit * 1100}px) rotate(${(1 - enter) * 10 - exit * 10}deg) rotateY(${turn * 180}deg) scale(${1 - Math.sin(turn * Math.PI) * 0.06})`;
      const hl = $(".hl", c.node);
      if (hl) sweep(hl, l, c.s + 2.1);
    });
    const cur = Math.min(cards.length, Math.max(1, Math.floor((l - T0) / STEP) + 1));
    $("#f-count", f).textContent = `${bnNum(cur)}/${bnNum(cards.length)}`;
    pop($("#f-count", f), l, T0, { base: "translateX(-50%)" });
  };
} else throw new Error(`Unknown clip type ${spec.type}`);

window.renderAt = async (t) => {
  ground(spec.theme, t);
  drawMain(t);
  if (t >= OUTRO - 0.1) outro(t - OUTRO); else out.style.opacity = "0";
  drawFx(t);
};
await Promise.all([...$$("img")].map((i) => i.decode().catch(() => {})));
await document.fonts.ready;
window.clip = { duration: DURATION, cues };
window.stageReady = true;
