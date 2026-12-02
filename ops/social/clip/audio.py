"""
What and why: the soundtrack for one short clip (Ripon, 2 Dec 2026: subtle music, with typing and
chat sounds). A soft lo-fi bed at 90 BPM, typing clicks while someone types, a send "bloop" and a
receive "ding" when a message lands, plus pops, swishes and the closing bell, all placed from the
cues the clip itself wrote. Usage: python3 audio.py ID OUT_DIR   (reads OUT_DIR/ID.cues.json, writes OUT_DIR/ID.wav)
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

ID = sys.argv[1]
OUT = sys.argv[2]
clip = json.load(open(f"{OUT}/{ID}.cues.json"))
SR = 48000
DUR = clip["duration"]
N = int(SR * DUR)
# Seeded from the clip id, so the same clip always gets the same sound.
rng = np.random.default_rng(sum(ord(c) * 31**i for i, c in enumerate(ID)) % 2**32)


def t_(d):
    return np.arange(int(SR * d)) / SR


def mf(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def filt(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output="sos"), x)


def saw(f, t, top=7000.0):
    out = np.zeros_like(t)
    for k in range(1, max(1, int(top // f)) + 1):
        out += ((-1) ** (k + 1)) * np.sin(2 * np.pi * k * f * t) / k
    return out * (2 / np.pi)


class Bus:
    def __init__(self):
        self.x = np.zeros((2, N))

    def add(self, sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= N or at < 0:
            return
        s = np.vstack([sig, sig]) if sig.ndim == 1 else sig
        n = min(s.shape[1], N - i)
        self.x[0, i : i + n] += s[0, :n] * gain * np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
        self.x[1, i : i + n] += s[1, :n] * gain * np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)


def ir(seconds=1.4, decay=3.2):
    n = int(seconds * SR)
    tt = np.arange(n) / SR
    out = []
    for _ in range(2):
        z = filt(rng.standard_normal(n) * np.exp(-tt * decay), "low", 6000)
        z[: int(0.01 * SR)] = 0
        out.append(z / np.sqrt(np.sum(z**2)))
    return out


IR = ir()


def verb(x, wet):
    return np.vstack([x[c] + wet * fftconvolve(x[c], IR[c])[: x.shape[1]] for c in range(2)])


# ------------------------------------------------ the soft bed: 90 BPM, D major, gentle

BEAT = 60 / 90
CHORDS = [[62, 66, 69, 73], [59, 62, 66, 69], [55, 59, 62, 66], [57, 61, 64, 69]]  # Dmaj7 Bm7 Gmaj7 A
ROOTS = [50, 47, 43, 45]
bar = BEAT * 4
music, keys = Bus(), Bus()


def kick():
    tt = t_(0.35)
    f = 48 + 60 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 0.7


def rim():
    tt = t_(0.08)
    return filt(rng.standard_normal(len(tt)), "band", [1800, 5000]) * np.exp(-tt * 60) * 0.35


def hat():
    tt = t_(0.05)
    return filt(rng.standard_normal(len(tt)), "high", 8000) * np.exp(-tt * 80) * 0.18


def epiano(f, d):
    tt = t_(d)
    s = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 3) + 0.12 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt * 6)
    e = np.minimum(1, tt / 0.01) * np.exp(-tt * 1.4)
    return s * e * 0.22


def pad(notes, d):
    tt = t_(d)
    s = sum(saw(mf(m) * 2 ** (dt / 12), tt) for m in notes for dt in (-0.07, 0.07))
    s = filt(s, "low", 1100) / (len(notes) * 2)
    e = np.minimum(1, tt / 0.6) * np.minimum(1, (d - tt) / 0.6)
    return s * e


nbars = int(np.ceil(DUR / bar))
for b in range(nbars):
    t0 = b * bar
    ch = CHORDS[b % 4]
    music.add(pad([n - 12 for n in ch], bar + 0.7), t0, 0.22)
    music.add(filt(np.sin(2 * np.pi * mf(ROOTS[b % 4]) * t_(bar)) * np.exp(-t_(bar) * 0.8), "low", 300), t0, 0.32)
    for k, n in enumerate([ch[0], ch[2], ch[1], ch[3]]):
        keys.add(epiano(mf(n), 1.2), t0 + k * BEAT + (0.04 if k % 2 else 0), 0.55, -0.3 if k % 2 else 0.3)
    for beat in range(4):
        t = t0 + beat * BEAT
        if t >= DUR - 1.2:
            continue
        if beat in (0, 2):
            music.add(kick(), t, 0.55)
        if beat in (1, 3):
            music.add(rim(), t, 0.5, 0.1)
        music.add(hat(), t + BEAT / 2, 0.6, 0.3)

bed = verb(music.x + keys.x, 0.25)

# ------------------------------------------------ effects

fx = Bus()


def pop(f0=760, f1=320, d=0.14):
    tt = t_(d)
    f = f1 + (f0 - f1) * np.exp(-tt * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 28) * 0.7


def key():
    """One soft keyboard click: a short tick on top of a muffled thock."""
    tt = t_(0.045)
    thock = filt(rng.standard_normal(len(tt)), "band", [500, 2200]) * np.exp(-tt * 140)
    tick = filt(rng.standard_normal(len(tt)), "high", 4000) * np.exp(-tt * 600) * 0.5
    return (thock + tick) * 0.5


def send():
    tt = t_(0.22)
    f = 520 * (1.9 ** (tt / 0.12))
    s = np.sin(2 * np.pi * np.cumsum(np.minimum(f, 1100)) / SR) * np.exp(-tt * 18)
    return s * np.minimum(1, tt / 0.004) * 0.6


def bell(f, d=1.2, bright=0.6):
    tt = t_(d)
    s = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * k) for r, a, k in [(1, 1, 2.6), (2.01, 0.5 * bright, 4), (2.76, 0.3 * bright, 5), (5.4, 0.12 * bright, 8)])
    return s * np.minimum(1, tt / 0.002) * 0.3


def recv():
    out = np.zeros(int(SR * 1.0))
    for i, m in enumerate((81, 88)):
        b = bell(mf(m), 0.8, 0.3)
        j = int(i * 0.07 * SR)
        out[j : j + len(b)] += b * (1 - i * 0.3)
    return out


def whoosh(d=0.5, lo=300, hi=4000):
    n = int(d * SR)
    z = rng.standard_normal(n)
    o = np.zeros(n)
    for k in range(30):
        a, b = k * n // 30, (k + 1) * n // 30
        f = lo * (hi / lo) ** (k / 30)
        o[a:b] = filt(z[max(0, a - 2000) : b], "band", [f * 0.6, min(f * 1.6, 20000)])[-(b - a) :]
    return o * np.sin(np.linspace(0, np.pi, n)) ** 1.6 * 1.2


def sparkle():
    out = np.zeros(int(SR * 1.4))
    for i, m in enumerate((86, 90, 93, 98)):
        b = bell(mf(m), 1.0, 0.5)
        j = int(i * 0.06 * SR)
        out[j : j + len(b)] += b * (0.9 - i * 0.12)
    return out


def impact():
    tt = t_(1.2)
    boom = np.sin(2 * np.pi * np.cumsum(50 + 50 * np.exp(-tt * 12)) / SR) * np.exp(-tt * 3)
    return np.tanh((boom + filt(rng.standard_normal(len(tt)), "low", 2500) * np.exp(-tt * 10) * 0.4) * 1.3) * 0.6


def drop():
    tt = t_(0.35)
    f = 900 * np.exp(-tt * 9) + 180
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 0.5


def tick():
    """A countdown tick: a short wooden knock."""
    tt = t_(0.09)
    return (np.sin(2 * np.pi * 1250 * tt) * 0.7 + np.sin(2 * np.pi * 2480 * tt) * 0.25) * np.exp(-tt * 70) * 0.6


def correct():
    """The right answer: a bright rising pair of notes."""
    out = np.zeros(int(SR * 1.3))
    for i, m in enumerate((84, 91)):
        b = bell(mf(m), 1.1, 0.7)
        j = int(i * 0.11 * SR)
        out[j : j + len(b)] += b * (1.0 - i * 0.15)
    return out


def flip():
    """A card turning over: a quick paper swish with a soft snap at the end."""
    sw = whoosh(0.2, 900, 6000) * 0.6
    snap = np.zeros_like(sw)
    tt = t_(0.03)
    s = filt(rng.standard_normal(len(tt)), "band", [1500, 5000]) * np.exp(-tt * 200) * 0.5
    snap[-len(s):] += s
    return sw + snap


SFX = {
    "tick": lambda: (tick(), 0.5),
    "correct": lambda: (correct(), 0.75),
    "flip": lambda: (flip(), 0.45),
    "pop": lambda: (pop(), 0.6),
    "key": lambda: (key(), 0.55),
    "send": lambda: (send(), 0.7),
    "recv": lambda: (recv(), 0.8),
    "swish": lambda: (whoosh(0.28, 1500, 7000), 0.25),
    "whoosh": lambda: (whoosh(0.55), 0.45),
    "sparkle": lambda: (sparkle(), 0.6),
    "impact": lambda: (impact(), 0.7),
    "bell": lambda: (bell(mf(84), 1.4, 1.0), 0.65),
    "drop": lambda: (drop(), 0.7),
}
for c in clip["cues"]:
    sig, g = SFX[c["type"]]()
    pan = (rng.random() - 0.5) * 0.4 if c["type"] == "key" else 0.0
    fx.add(sig, c["t"], g * (0.85 + rng.random() * 0.3 if c["type"] == "key" else 1.0), pan)
# The bell rings twice, as in the explainer.
for c in clip["cues"]:
    if c["type"] == "bell":
        fx.add(bell(mf(84), 1.4, 1.0), c["t"] + 0.32, 0.55)

sfx = verb(fx.x, 0.15)
mix = bed * 0.38 + sfx * 0.95
t = np.arange(N) / SR
mix *= np.minimum(1, t / 0.2) * np.clip((DUR - t) / 1.0, 0, 1)
mix = filt(mix, "high", 30)
mix *= 10 ** (-17 / 20) / np.sqrt(np.mean(mix**2))
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix *= min(1.0, 10 ** (-1 / 20) / np.max(np.abs(mix)))
wavfile.write(f"{OUT}/{ID}.wav", SR, (mix.T * 32767).astype(np.int16))
print(ID, "rms", round(20 * np.log10(np.sqrt(np.mean(mix**2))), 1), "peak", round(20 * np.log10(np.max(np.abs(mix))), 2))
