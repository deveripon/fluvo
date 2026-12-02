"""
What and why: the Fluvoc explainer's soundtrack, made from scratch so it is ours to use: an upbeat
120 BPM track in D major (D, A, Bm, G) whose bars line up with the video's cuts, and a sound effect
for every action on screen (wipes, pops, taps, the card flip, the correct-answer chime, the riser and
impact before "free", the bell). Writes soundtrack.wav (48 kHz stereo).
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
DUR = 44.0
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(SR * d)) / SR


def mf(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, hz, order=2):
    return sosfilt(butter(order, hz, "low", fs=SR, output="sos"), x)


def hp(x, hz, order=2):
    return sosfilt(butter(order, hz, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def saw(f, t, phase=0.0, top=9000.0):
    """A band-limited saw (harmonics up to `top` Hz), so pads and bass carry no aliasing hiss."""
    if np.isscalar(f) and f > 0:
        out = np.zeros_like(t)
        k_max = max(1, int(top // f))
        for k in range(1, k_max + 1):
            out += ((-1) ** (k + 1)) * np.sin(2 * np.pi * k * (f * t + phase)) / k
        return out * (2 / np.pi)
    return 2 * ((f * t + phase) % 1.0) - 1


def env(n, a, d, s=0.0, r=0.0, hold=None):
    """Attack, decay to sustain, then release over the last `r` seconds."""
    tt = np.arange(n) / SR
    e = np.where(tt < a, tt / max(a, 1e-6), s + (1 - s) * np.exp(-(tt - a) / max(d, 1e-6)))
    if r > 0:
        rel = int(r * SR)
        if rel < n:
            e[-rel:] *= np.linspace(1, 0, rel)
    return e


class Bus:
    def __init__(self):
        self.l = np.zeros(N)
        self.r = np.zeros(N)

    def add(self, sig, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= N:
            return
        if sig.ndim == 1:
            sl, sr_ = sig, sig
        else:
            sl, sr_ = sig[0], sig[1]
        n = min(len(sl), N - i)
        gl = gain * np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
        gr = gain * np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
        self.l[i : i + n] += sl[:n] * gl
        self.r[i : i + n] += sr_[:n] * gr

    def stereo(self):
        return np.vstack([self.l, self.r])


def reverb_ir(seconds=1.8, decay=2.6):
    n = int(seconds * SR)
    tt = np.arange(n) / SR
    irs = []
    for ch in range(2):
        noise = rng.standard_normal(n) * np.exp(-tt * decay)
        noise = lp(noise, 6000)
        noise[: int(0.012 * SR)] = 0
        irs.append(noise / np.sqrt(np.sum(noise**2)))
    return irs


IR = reverb_ir()


def verb(st, wet=0.25):
    out = np.zeros_like(st)
    for c in range(2):
        out[c] = st[c] + wet * fftconvolve(st[c], IR[c])[: st.shape[1]]
    return out


# ---------------------------------------------------------------- music

CHORDS = [  # one bar each, root (bass) and chord tones, D major: I V vi IV
    (50, [62, 66, 69, 74]),  # D
    (45, [61, 64, 69, 73]),  # A
    (47, [62, 66, 71, 74]),  # Bm
    (43, [62, 67, 71, 74]),  # G
]


def chord_at(t):
    return CHORDS[int(t // 2) % 4]


def kick():
    tt = t_(0.45)
    f = 45 + 95 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-tt * 7.5)
    click = hp(rng.standard_normal(len(tt)) * np.exp(-tt * 300), 3000) * 0.3
    return np.tanh((body + click) * 1.6) * 0.9


def clap():
    tt = t_(0.35)
    n = rng.standard_normal(len(tt))
    e = np.zeros(len(tt))
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR)
        e[i:] += np.exp(-(tt[i:] - off) * (90 if k < 2 else 14))
    return bp(n * e, 900, 5200) * 0.85


def hat(open_=False):
    tt = t_(0.25 if open_ else 0.06)
    return hp(rng.standard_normal(len(tt)), 7500) * np.exp(-tt * (14 if open_ else 70)) * 0.35


def pluck(f, d=0.5):
    tt = t_(d)
    s = np.zeros(len(tt))
    for k in range(1, 9):
        s += np.sin(2 * np.pi * f * k * tt) / k * np.exp(-tt * (5 + 2.4 * k))
    return s * env(len(tt), 0.003, 10, 1.0, 0.05) * 0.5


def pad_chord(notes, d):
    tt = t_(d)
    s = np.zeros(len(tt))
    for m in notes:
        for det in (-0.08, 0.0, 0.09):
            s += saw(mf(m) * 2 ** (det / 12), tt, rng.random())
    s = lp(s, 1600, 2) / (len(notes) * 3)
    return s * env(len(tt), 0.35, 10, 1.0, 0.5)


def bass_note(m, d):
    tt = t_(d)
    f = mf(m)
    s = 0.6 * saw(f, tt) + 0.8 * np.sin(2 * np.pi * f * tt)
    return lp(s, 420, 2) * env(len(tt), 0.004, 0.18, 0.55, 0.04)


drums, bass, keys, pad, lead = Bus(), Bus(), Bus(), Bus(), Bus()
K, C, H, HO = kick(), clap(), hat(), hat(True)

full = lambda t: (4 <= t < 34) or (36 <= t < 42)
kicks = []
for b in range(int(DUR / BEAT)):
    t = b * BEAT
    if full(t):
        drums.add(K, t, 1.0)
        kicks.append(t)
        if b % 2 == 1:
            drums.add(C, t, 0.55, 0.05)
        drums.add(H, t + 0.25, 0.5, 0.3)
        drums.add(H, t + 0.125, 0.18, -0.3)
        drums.add(H, t + 0.375, 0.18, 0.3)
        if b % 8 == 7:
            drums.add(HO, t + 0.25, 0.4, 0.2)
    elif t < 4:
        # The hook gets a lighter, half-time beat so the first seconds already move.
        if b % 2 == 0:
            drums.add(K, t, 0.75)
            kicks.append(t)
        if b % 4 == 3:
            drums.add(C, t, 0.4, 0.05)
        drums.add(H, t + 0.25, 0.32, 0.3)

# Bass: eighth notes on the root while the beat plays.
for e8 in range(int(DUR / 0.25)):
    t = e8 * 0.25
    if full(t):
        root, _ = chord_at(t)
        bass.add(bass_note(root + (12 if e8 % 4 == 3 else 0), 0.24), t, 0.55)

# Plucked arpeggio in sixteenths, softer in the intro and the break.
pattern = [0, 2, 1, 3, 2, 1, 3, 2]
for s16 in range(int(DUR / 0.125)):
    t = s16 * 0.125
    if t >= 42.0:
        break
    _, notes = chord_at(t)
    m = notes[pattern[s16 % 8]] + (12 if (s16 // 8) % 4 == 3 else 0)
    g = 0.16 if full(t) else 0.13
    keys.add(pluck(mf(m)), t, g, 0.35 if s16 % 2 else -0.35)

# Pad: one chord per bar, the whole way, and a final chord that rings out.
for bar in range(21):
    t = bar * 2.0
    _, notes = chord_at(t)
    pad.add(pad_chord([n - 12 for n in notes[:3]] + notes[:2], 2.4), t, 0.34)
pad.add(pad_chord([50, 57, 62, 66, 69, 74], 2.0), 42.0, 0.5)

# A short lead hook in the last section, to lift the call to action.
hook = [(0, 74), (0.5, 76), (1.0, 78), (1.5, 81), (2.0, 78), (2.75, 76), (3.0, 74), (3.5, 73)]
for rep in (36.0, 40.0):
    for off, m in hook:
        if rep + off < 42:
            lead.add(pluck(mf(m), 0.6) * 1.2, rep + off, 0.22, 0.1)

# Final hit at 42 s: kick, crash-like noise and the tonic.
drums.add(K, 42.0, 1.1)
tt = t_(2.0)
crash = hp(rng.standard_normal(len(tt)), 5000) * np.exp(-tt * 2.2) * 0.25
drums.add(crash, 42.0, 0.8)
bass.add(lp(np.sin(2 * np.pi * mf(38) * tt) * np.exp(-tt * 1.4), 300), 42.0, 0.7)

# Sidechain: everything melodic ducks under each kick, the "pumping" of pop music.
duck = np.ones(N)
tt = t_(0.3)
shape = 1 - 0.6 * np.exp(-tt / 0.09)
for k in kicks:
    i = int(k * SR)
    n = min(len(shape), N - i)
    duck[i : i + n] = np.minimum(duck[i : i + n], shape[:n])

music = drums.stereo() * 0.9 + (bass.stereo() * 1.0 + pad.stereo() * 0.9) * duck
music += verb((keys.stereo() + lead.stereo()) * duck, 0.35)
# Break before the call to action: a filter sweep and a riser.
music = verb(music, 0.12)

# ---------------------------------------------------------------- sound effects

fx = Bus()


def whoosh(d=0.55, lo=300, hi=4200, up=True):
    n = int(d * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    steps = 40
    for k in range(steps):
        a, b = k * n // steps, (k + 1) * n // steps
        f = lo * (hi / lo) ** ((k / steps) if up else 1 - k / steps)
        out[a:b] = bp(noise[max(0, a - 2000) : b], f * 0.6, min(f * 1.6, 20000))[-(b - a) :]
    e = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    sig = out * e
    pan = np.linspace(-0.6, 0.6, n)
    return np.vstack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)]) * 1.4


def pop(f0=700, f1=260, d=0.16):
    tt = t_(d)
    f = f1 + (f0 - f1) * np.exp(-tt * 40)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 26)
    click = hp(rng.standard_normal(len(tt)), 2000) * np.exp(-tt * 500) * 0.2
    return (s + click) * 0.8


def tick(f=2400):
    tt = t_(0.05)
    return (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 120) + hp(rng.standard_normal(len(tt)), 4000) * np.exp(-tt * 400) * 0.3) * 0.5


def tap():
    tt = t_(0.08)
    thump = np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 60)
    click = hp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 700)
    return (thump * 0.8 + click * 0.5) * 0.9


def bell(f, d=1.6, bright=1.0):
    tt = t_(d)
    s = np.zeros(len(tt))
    for ratio, amp, dec in [(1, 1, 2.2), (2.01, 0.5 * bright, 3.5), (2.76, 0.32 * bright, 4.5), (5.4, 0.16 * bright, 7), (8.93, 0.07 * bright, 10)]:
        s += amp * np.sin(2 * np.pi * f * ratio * tt) * np.exp(-tt * dec)
    return s * env(len(tt), 0.002, 10, 1.0, 0.1) * 0.35


def chime_up(notes=(84, 88, 91, 96), gap=0.06):
    out = np.zeros(int(SR * (gap * len(notes) + 1.2)))
    for i, m in enumerate(notes):
        b = bell(mf(m), 1.1, 0.6)
        j = int(i * gap * SR)
        out[j : j + len(b)] += b * (0.9 - i * 0.1)
    return out


def correct():
    out = np.zeros(int(SR * 1.6))
    for i, m in enumerate((76, 83)):
        b = bell(mf(m), 1.4, 0.8)
        j = int(i * 0.09 * SR)
        out[j : j + len(b)] += b
    return out * 1.2


def swish():
    return whoosh(0.28, 1500, 7000)


def riser(d=1.6):
    tt = t_(d)
    f = 200 * (14 ** (tt / d))
    tone = saw(1, np.cumsum(f) / SR) * 0.25
    noise = hp(rng.standard_normal(len(tt)), 1200) * 0.6
    e = (tt / d) ** 2.2
    return lp(tone + noise, 9000) * e * 0.9


def impact():
    tt = t_(1.6)
    boom = np.sin(2 * np.pi * np.cumsum(55 + 60 * np.exp(-tt * 12)) / SR) * np.exp(-tt * 2.4)
    hit = lp(rng.standard_normal(len(tt)), 3000) * np.exp(-tt * 9) * 0.6
    return np.tanh((boom * 1.3 + hit) * 1.4) * 0.9


def wobble():
    tt = t_(0.5)
    f = 330 + 60 * np.sin(2 * np.pi * 14 * tt)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6) * 0.35


# Wipes between scenes, peaking as the colour crosses the frame.
for t in (4, 8, 14, 20, 26, 32, 36):
    fx.add(whoosh(0.62), t - 0.18, 0.55)

# 1. Hook
fx.add(pop(520, 180, 0.22), 0.06, 0.9)
for t, f in ((0.26, 2000), (0.72, 2300), (1.17, 2600)):
    fx.add(tick(f), t, 0.6)
fx.add(pop(900, 400), 0.92, 0.5, 0.4)
fx.add(swish(), 1.7, 0.45)
fx.add(wobble(), 1.92, 0.7)

# 2. Brand
fx.add(pop(600, 150, 0.3), 4.15, 1.0)
fx.add(chime_up(), 4.45, 0.7)
for i in range(4):
    fx.add(pop(900 + i * 140, 420 + i * 60, 0.12), 4.56 + i * 0.12, 0.45, (-0.6, 0.6, -0.4, 0.4)[i])
for i in range(6):
    fx.add(tick(1800 + i * 220), 5.0 + i * 0.06, 0.45)
fx.add(pop(780, 330), 6.15, 0.7)

# 3. Words
fx.add(whoosh(0.5, 200, 2500), 8.15, 0.5)
for i in range(14):
    fx.add(tick(1500 + i * 110), 8.45 + i * 0.07, 0.45)
fx.add(bell(mf(86), 0.9, 0.5), 9.45, 0.55)
for t, pan in ((10.2, -0.5), (11.0, 0.5), (11.8, -0.5)):
    fx.add(pop(820, 360), t, 0.6, pan)

# 4. Flashcards
fx.add(whoosh(0.5, 300, 3500), 14.15, 0.5)
fx.add(swish(), 15.0, 0.4)
fx.add(tap(), 16.35, 0.9)
fx.add(whoosh(0.45, 900, 6000), 16.42, 0.6)
fx.add(pop(760, 320), 17.35, 0.6, 0.5)
fx.add(whoosh(1.3, 600, 3000), 17.6, 0.15)
for i, m in enumerate((79, 83, 86)):
    fx.add(bell(mf(m), 0.7, 0.4), 17.95 + i * 0.42, 0.5, 0.5)

# 5. Grammar
for i in range(3):
    fx.add(pop(700 + i * 120, 300 + i * 40), 20.2 + i * 0.28, 0.65)
fx.add(whoosh(0.5, 300, 3500), 20.25, 0.45)
for t, pan in ((22.4, -0.5), (23.2, 0.5), (24.0, -0.5)):
    fx.add(pop(820, 360), t, 0.6, pan)

# 6. Practice
fx.add(pop(600, 200, 0.25), 26.2, 0.8)
fx.add(swish(), 26.95, 0.4)
for i in range(4):
    fx.add(pop(1000 + i * 120, 500, 0.1), 27.1 + i * 0.14, 0.4, -0.45 + i * 0.3)
fx.add(tap(), 28.6, 0.9)
fx.add(tap(), 29.3, 0.9)
fx.add(correct(), 29.38, 1.0)
fx.add(pop(400, 120, 0.25), 29.42, 0.7)
fx.add(hp(rng.standard_normal(int(0.4 * SR)), 3000) * np.exp(-t_(0.4) * 12) * 0.4, 29.42, 0.8)
fx.add(pop(820, 360), 29.85, 0.6, 0.5)

# 7. Share
fx.add(pop(700, 280), 32.1, 0.7)
fx.add(tap(), 32.6, 0.9)
for i in range(3):
    fx.add(whoosh(0.4, 500, 5000), 32.68 + i * 0.12, 0.45, (-0.5, 0.5, 0)[i])
fx.add(swish(), 32.9, 0.35)

# 8. Call to action
fx.add(riser(1.7), 34.35, 0.75)
fx.add(pop(600, 180, 0.25), 36.1, 0.6)
fx.add(impact(), 36.5, 1.0)
fx.add(chime_up((86, 90, 93, 98)), 36.55, 0.6)
fx.add(swish(), 36.95, 0.4)
for i in range(3):
    fx.add(tick(2600 + i * 300), 37.6 + i * 0.35, 0.7)
fx.add(pop(780, 330), 38.75, 0.7)
fx.add(tap(), 39.7, 0.9)
for i in range(2):
    fx.add(bell(mf(84), 1.4, 1.0), 40.5 + i * 0.32, 0.6)
fx.add(chime_up((88, 91, 95, 100, 103), 0.07), 41.0, 0.55)

sfx = verb(fx.stereo(), 0.18)

# ---------------------------------------------------------------- mix and master

# Music sits under the effects, and dips a little more while something happens on screen.
mix = music * 0.42 + sfx * 0.9
fade_in = np.minimum(1, np.arange(N) / (0.25 * SR))
fade_out = np.clip((DUR - np.arange(N) / SR) / 1.2, 0, 1)
mix *= fade_in * fade_out
mix = hp(mix, 28)
rms = np.sqrt(np.mean(mix**2))
mix *= 10 ** (-15.5 / 20) / rms
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
peak = np.max(np.abs(mix))
mix *= min(1.0, 10 ** (-1 / 20) / peak)
import os
os.makedirs(os.path.join(os.environ.get("OUT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")), "explainer"), exist_ok=True)
wavfile.write(os.path.join(os.environ.get("OUT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out")), "explainer", "soundtrack.wav"), SR, (mix.T * 32767).astype(np.int16))
print("rms dBFS", round(20 * np.log10(np.sqrt(np.mean(mix**2))), 1), "peak dBFS", round(20 * np.log10(np.max(np.abs(mix))), 2))
