#!/usr/bin/env python3
"""THE ORCHESTRA for the superheroes' music (tools/hero_theme.py has the tune and who plays what). Every sound in it is worked out here from sums: no recordings,
nobody else's samples. Needs numpy only.

A section is so many players, each with their own tuning, vibrato, drift, moment of coming in and place on the stage. Each player reads a wave off a table that gets brighter
as they play harder (brass opens up as it's blown, strings bite as they're bowed). Then it's all put in a hall: early echoes off the walls and two seconds of tail, darker as it dies.
Loops are made in a ring: whatever rings on past the end comes round to the beginning, the hall's tail as well, so there's no join to hear.
"""
import numpy as np
SR = 44100
rng = np.random.default_rng(25)
TW = 2048
F = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def bump(f, c, w, g): return 1 + g * np.exp(-((np.log2(np.maximum(f, 1) / c)) / w) ** 2)

# ---- what each sounds like: how strong a harmonic k (at f Hz) is when it's played as hard as b (0 .. 1)
def trumpet(k, f, b): return k ** -(2.7 - 2.05 * b) * bump(f, 1300, 0.8, 1.6) * bump(f, 2600, 0.6, 0.8 * b) / (1 + (f / (2200 + 5200 * b)) ** 4)
def trombone(k, f, b): return k ** -(2.6 - 1.75 * b) * bump(f, 520, 0.8, 1.3) * bump(f, 1500, 0.8, 0.8 * b) / (1 + (f / (1300 + 4200 * b)) ** 4)
def horn(k, f, b): return k ** -(2.5 - 1.45 * b) * bump(f, 420, 0.8, 1.5) * bump(f, 1100, 0.7, 0.5 * b) / (1 + (f / (900 + 2600 * b)) ** 4)
def tuba(k, f, b): return k ** -(2.4 - 1.1 * b) * bump(f, 230, 0.9, 1.0) / (1 + (f / (600 + 1500 * b)) ** 4)
def violin(k, f, b): return k ** -(1.55 - 0.65 * b) * bump(f, 480, 0.35, 0.8) * bump(f, 1050, 0.45, 0.6) * bump(f, 2900, 0.6, 1.0) / (1 + (f / (4200 + 5200 * b)) ** 4)
def cello(k, f, b): return k ** -(1.5 - 0.6 * b) * bump(f, 220, 0.4, 0.7) * bump(f, 600, 0.5, 0.8) * bump(f, 1700, 0.6, 0.6) / (1 + (f / (2600 + 4200 * b)) ** 4)
def bass(k, f, b): return k ** -(1.5 - 0.5 * b) * bump(f, 110, 0.5, 0.8) * bump(f, 400, 0.6, 0.6) / (1 + (f / (1300 + 2300 * b)) ** 4)
def aah(k, f, b): return k ** -(1.45 - 0.3 * b) * (0.05 + np.exp(-((f - 740) / 190) ** 2) + 0.75 * np.exp(-((f - 1130) / 210) ** 2) + 0.32 * np.exp(-((f - 2750) / 380) ** 2) + 0.2 * np.exp(-((f - 3600) / 450) ** 2) + 0.55 * (f < 520))
def ooh(k, f, b): return k ** -(1.6 - 0.2 * b) * (0.02 + np.exp(-((f - 380) / 160) ** 2) + 0.35 * np.exp(-((f - 820) / 180) ** 2) + 0.06 * np.exp(-((f - 2600) / 400) ** 2) + 0.5 * (f < 330))
def clarinet(k, f, b): return np.where(k % 2 == 1, 1.0, 0.12 + 0.1 * b) * k ** -(1.7 - 0.6 * b) * bump(f, 1500, 0.8, 0.5) / (1 + (f / (2200 + 2500 * b)) ** 4)
def flute(k, f, b): return np.where(k == 1, 1.0, np.where(k == 2, 0.35 + 0.3 * b, np.where(k == 3, 0.12 + 0.12 * b, 0.05 * 2.0 ** -(k - 4.0))))
def string_pluck(k, f, b): return k ** -(2.6 - 1.7 * b) * bump(f, 500, 0.6, 0.6) * np.abs(np.sin(np.pi * k * 0.23)) / (1 + (f / (900 + 5200 * b)) ** 2)
def harp(k, f, b): return k ** -(3.0 - 1.5 * b) * np.abs(np.sin(np.pi * k * 0.38)) / (1 + (f / (1200 + 4500 * b)) ** 2)
def ebass(k, f, b): return k ** -(2.3 - 1.2 * b) * np.abs(np.sin(np.pi * k * 0.17)) * bump(f, 160, 0.7, 0.8) / (1 + (f / (500 + 3400 * b)) ** 2)
KINDS = dict(trumpet=trumpet, trombone=trombone, horn=horn, tuba=tuba, violin=violin, cello=cello, bass=bass, aah=aah, ooh=ooh, clarinet=clarinet, flute=flute, pizz=string_pluck, harp=harp, ebass=ebass)
PEAKY = {'trumpet', 'trombone', 'horn', 'tuba'}      # (a brass player's harmonics all line up: that's the ring in it)
NB, _tab = 12, {}
def table(kind, m):
    q = (kind, int(round(m)))
    if q in _tab: return _tab[q]
    f0 = F(q[1]); k = np.arange(1, max(2, min(TW // 2 - 2, int(15500 / f0))) + 1).astype(float); ph = np.random.default_rng(q[1] * 7 + len(kind)).uniform(0, 2 * np.pi, len(k)) * (0.25 if kind in PEAKY else 1.0)
    out = np.zeros((NB, TW + 1), np.float32)
    for i in range(NB):
        a = KINDS[kind](k, k * f0, i / (NB - 1)); sp = np.zeros(TW // 2 + 1, complex); sp[1:len(k) + 1] = a * np.exp(1j * (ph - np.pi / 2)); w = np.fft.irfft(sp) * TW / 2; w /= np.sqrt(np.mean(w ** 2)) * (1.9 - 0.9 * i / (NB - 1)); out[i, :TW] = w; out[i, TW] = w[0]      # (softer is quieter as well as rounder)
    _tab[q] = out; return out

def wander(n, hz, depth, r):      # a slow drift about nought: n long, so many wobbles a second
    m = max(4, int(n / SR * hz) + 4); return np.interp(np.arange(n) / SR * hz, np.arange(m), r.normal(0, depth, m))
def seg(n, pts):      # a line through (seconds, value)
    return np.interp(np.arange(n) / SR, [p[0] for p in pts], [p[1] for p in pts])
_long = rng.normal(0, 1, SR * 8)
def band(lo, hi, seed=0):      # eight seconds of hiss between two pitches
    q = ('n', lo, hi, seed)
    if q in _tab: return _tab[q]
    X = np.fft.rfft(np.roll(_long, seed * 7919)); f = np.fft.rfftfreq(len(_long), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); x = np.fft.irfft(X); _tab[q] = (x / x.std()).astype(np.float32); return _tab[q]

# how each is played: (attack, let go, how it opens up and settles, vibrato cents and speed, how many cents the players are apart, how raggedly they come in)
HOW = dict(trumpet=(0.035, 0.10, 0.28, 9, 5.3, 5, 0.008), trombone=(0.045, 0.12, 0.22, 5, 4.8, 6, 0.010), horn=(0.055, 0.16, 0.16, 6, 4.9, 6, 0.012), tuba=(0.05, 0.12, 0.15, 0, 5, 4, 0.006),
    violin=(0.07, 0.16, 0.05, 15, 5.7, 9, 0.016), cello=(0.07, 0.18, 0.06, 13, 5.3, 8, 0.015), bass=(0.07, 0.16, 0.05, 6, 4.8, 7, 0.014), aah=(0.16, 0.30, 0.04, 26, 5.4, 13, 0.035), ooh=(0.20, 0.34, 0.03, 22, 5.1, 12, 0.035), clarinet=(0.03, 0.08, 0.08, 3, 5, 3, 0.004), flute=(0.045, 0.10, 0.08, 14, 5.2, 4, 0.006))

_kept, UP = {}, dict(violin=2.7, cello=1.7)      # (off the string there's so little of each note: they dig in)
def note(kind, m, secs, v=0.8, n=4, short=False, slide=0.0, swell=0.0, trem=0.0, seed=0, wide=1.0, attack=None):
    """one note on a whole section. v how hard, n how many of them, short: off the string (or tongued), swell: how much it grows, slide: semitones it leans up from. Gives back (2, samples)"""
    q = (kind, round(m, 2), round(secs, 3), round(v, 2), n, short, slide, swell, trem, seed, wide, attack)
    if q in _kept: return _kept[q]
    A, R, blat, vc, vs, det, rag = HOW[kind]; A = attack or A; r = np.random.default_rng(abs(hash((kind, int(m * 10), int(secs * 1000), seed))) % 2 ** 32) if False else np.random.default_rng((int(m * 10) * 7919 + int(secs * 1000) * 31 + seed * 101 + len(kind) * 13 + ord(kind[0])) % 2 ** 32)
    if short: A *= 0.32; R = min(R, 0.09)
    tail = R * 4; N = int((secs + tail + 0.06) * SR); T = table(kind, m); out = np.zeros((2, N), np.float32); t = np.arange(N) / SR; f0 = F(m)
    for i in range(n):
        t0 = abs(r.normal(0, rag)) * (0.5 if short else 1); a = A * r.uniform(0.85, 1.2); u = np.maximum(0, t - t0)
        on = 1 - np.exp(-(u / a) ** 1.6 * 1.6); off = np.where(t > secs + t0 * 0.5, np.exp(-(t - secs - t0 * 0.5) / (R * 0.55)), 1.0)
        if short and kind in ('violin', 'cello', 'bass'): body = np.exp(-u / (0.09 + 0.05 * (kind != 'violin'))) * 0.9 + 0.1
        else: body = 1 + blat * np.exp(-((u - a * 1.6) / (0.06 + a)) ** 2) - blat * 0.35 * (1 - np.exp(-u / 0.25))
        if swell: body = body * (1 - swell + swell * np.clip(u / max(0.05, secs), 0, 1) ** 1.4)
        e = on * off * body * (1 + wander(N, 5, 0.035, r))
        if trem: e = e * (0.62 + 0.38 * np.abs(np.sin(np.pi * trem * (t + r.uniform(0, 1)) + wander(N, 6, 0.3, r))))
        br = np.clip((0.16 + 0.84 * v) * (0.45 + 0.55 * np.minimum(1.25, on * body)) * (0.4 + 0.6 * off) + (0 if short else wander(N, 4, 0.02, r)), 0, 1) * (NB - 1.001)
        vib = vc * r.uniform(0.75, 1.25) * np.clip((u - 0.16) / 0.45, 0, 1) if secs > 0.3 else 0.0
        c = r.normal(0, det) + wander(N, 1.6, 2.2, r) + vib * np.sin(2 * np.pi * vs * r.uniform(0.92, 1.08) * t + r.uniform(0, 6.28)) - (28 if kind in PEAKY else 10) * np.exp(-u / 0.035) - 100 * slide * np.exp(-u / 0.06)
        p = (np.cumsum(f0 * 2 ** (c / 1200)) / SR + r.uniform()) % 1.0 * TW; j = p.astype(np.int32); w = (p - j).astype(np.float32); b = br.astype(np.int32); g = (br - b).astype(np.float32)
        s = ((T[b, j] * (1 - w) + T[b, j + 1] * w) * (1 - g) + (T[b + 1, j] * (1 - w) + T[b + 1, j + 1] * w) * g) * e
        if kind in ('violin', 'cello', 'bass'):      # the bow
            h = band(1800, 7000) if kind == 'violin' else band(700, 3600); k = r.integers(0, len(h) - N) if N < len(h) else 0; s[:len(h) - k] += h[k:k + N] * e[:len(h) - k] * (0.035 + (0.09 if short else 0.05) * np.exp(-u[:len(h) - k] / 0.05))
        elif kind in ('flute', 'aah', 'ooh'):
            h = band(1500, 6000); k = r.integers(0, max(1, len(h) - N)); s[:len(h) - k] += h[k:k + N] * e[:len(h) - k] * (0.03 if kind != 'flute' else 0.045)
        elif kind in PEAKY:
            h = band(500, 3200); k = r.integers(0, max(1, len(h) - N)); s[:len(h) - k] += h[k:k + N] * (0.10 * np.exp(-(u / 0.035)) * (u > 0) * v)[:len(h) - k]
        th = (0.5 + (0.0 if n == 1 else wide * ((i + 0.5) / n - 0.5) * 0.55 + r.uniform(-0.03, 0.03))) * np.pi / 2; out[0] += s * np.cos(th); out[1] += s * np.sin(th)
    out *= 0.16 * (0.25 + 0.75 * v) / np.sqrt(n) * 1.41 * (UP.get(kind, 1.25) if short else 1) * (1.5 if kind == 'flute' else 1); out = out.astype(np.float32)
    if secs < 0.45 and len(_kept) < 1500: _kept[q] = out
    return out

def pluck(kind, m, v=0.7, long=None, seed=0):      # pizzicato, harp, the plucked bass: rings and goes dull
    q = ('p', kind, m, round(v, 2), long, seed)
    if q in _kept: return _kept[q]
    D = {'pizz': 0.16, 'harp': 0.75, 'ebass': 0.42}[kind] * 2 ** ((60 - m) / 26) if long is None else long; n = {'pizz': 5, 'harp': 1, 'ebass': 1}[kind]; N = int(min(3.2, D * 6 + 0.1) * SR); T = table(kind, m); t = np.arange(N) / SR; r = np.random.default_rng(int(m * 13 + seed * 7)); out = np.zeros((2, N), np.float32)
    for i in range(n):
        t0 = abs(r.normal(0, 0.006)) if n > 1 else 0; u = np.maximum(0, t - t0); e = (1 - np.exp(-u / 0.0018)) * np.exp(-u / D) * (t > t0); br = np.clip((0.25 + 0.75 * v) * np.exp(-u / (D * 0.55)), 0, 1) * (NB - 1.001)
        p = (F(m) * 2 ** (r.normal(0, 5 if n > 1 else 1) / 1200) * t + r.uniform() * (n > 1)) % 1.0 * TW; j = p.astype(np.int32); w = p - j; b = br.astype(np.int32); g = br - b
        s = ((T[b, j] * (1 - w) + T[b, j + 1] * w) * (1 - g) + (T[b + 1, j] * (1 - w) + T[b + 1, j + 1] * w) * g) * e; h = band(900, 4200); s += h[:N] * np.exp(-u / 0.006) * (t > t0) * 0.16 * v
        th = (0.5 + (0 if n == 1 else ((i + 0.5) / n - 0.5) * 0.4)) * np.pi / 2; out[0] += s * np.cos(th); out[1] += s * np.sin(th)
    out *= (0.24 if kind == 'harp' else 0.40) * (0.3 + 0.7 * v) / np.sqrt(n) * 1.41; _kept[q] = out.astype(np.float32); return _kept[q]

def struck(m, parts, v=0.7, tap=0.05, hard=6000):      # bells, celesta, glockenspiel: (times the note, how loud, how long)
    f0 = F(m); D = max(p[2] for p in parts); N = int(min(5, D * 5.5) * SR); t = np.arange(N) / SR; s = np.zeros(N)
    for i, (mul, a, d) in enumerate(parts):
        if f0 * mul < 16000: s += a * np.sin(2 * np.pi * f0 * mul * t + i) * np.exp(-t / d) * (0.5 + 0.5 * v if i > 1 else 1)
    s *= 1 - np.exp(-t / 0.0012); s += band(1500, hard)[:N] * np.exp(-t / 0.004) * tap * v; s = s * 0.2 * (0.3 + 0.7 * v); return np.stack([s, s]).astype(np.float32)
GLOCK = [(1, 1, 0.5), (2.756, 0.45, 0.28), (5.404, 0.22, 0.12), (8.93, 0.1, 0.05)]
CELESTA = [(1, 1, 0.55), (2.0, 0.28, 0.35), (4.02, 0.16, 0.12), (6.1, 0.07, 0.05)]
TUBULAR = [(0.5, 0.35, 1.5), (1, 1, 1.35), (1.193, 0.35, 0.7), (1.506, 0.42, 0.9), (2.0, 0.5, 0.75), (2.662, 0.3, 0.45), (3.01, 0.2, 0.4), (4.17, 0.16, 0.25), (5.43, 0.1, 0.16)]
MARIMBA = [(1, 1, 0.17), (3.93, 0.35, 0.05), (9.6, 0.12, 0.02)]

def timp(m, v=0.8, damp=1.0):
    f0 = F(m); N = int(2.6 * SR); t = np.arange(N) / SR; s = np.zeros(N); g = 1 + 0.012 * v * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f0 * g) / SR
    for mul, a, d in [(1, 1, 0.85), (1.504, 0.62, 0.55), (1.742, 0.22, 0.25), (2.0, 0.42, 0.42), (2.245, 0.16, 0.18), (2.494, 0.28, 0.3), (2.98, 0.16, 0.2), (0.55, 0.35, 0.09)]: s += a * np.sin(mul * ph + mul) * np.exp(-t / (d * damp))
    s += band(90, 700)[:N] * np.exp(-t / 0.028) * 0.7 * v + band(700, 3000)[:N] * np.exp(-t / 0.007) * 0.35 * v * v; s = s * (1 - np.exp(-t / 0.0015)) * 0.21 * (0.2 + 0.8 * v); return np.stack([s, s]).astype(np.float32)
def taiko(v=0.9, f=62, seed=0):
    N = int(1.5 * SR); t = np.arange(N) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t / 0.028))) / SR; s = np.sin(ph) * np.exp(-t / 0.30) + 0.42 * np.sin(1.59 * ph) * np.exp(-t / 0.13) + 0.25 * np.sin(2.3 * ph + 1) * np.exp(-t / 0.07)
    s += band(150, 1200, 1 + seed % 3)[seed * 997 % 9999:][:N] * np.exp(-t / 0.035) * 0.55 * v + band(1200, 5000, 2)[seed * 613 % 9999:][:N] * np.exp(-t / 0.009) * 0.35 * v; s = np.tanh(s * 1.25) * (1 - np.exp(-t / 0.001)) * 0.44 * (0.15 + 0.85 * v); return np.stack([s, s]).astype(np.float32)
def snare(v=0.7, seed=0):
    N = int(0.45 * SR); t = np.arange(N) / SR; k = seed * 1523 % 200000; s = (np.sin(2 * np.pi * 192 * t) + 0.6 * np.sin(2 * np.pi * 318 * t)) * np.exp(-t / 0.045) * 0.55 + band(1400, 9000, 3)[k:k + N] * (0.65 * np.exp(-t / 0.075) + 0.25 * np.exp(-t / 0.02)) * (0.5 + 0.5 * v); s = s * (1 - np.exp(-t / 0.0008)) * 0.62 * (0.1 + 0.9 * v); return np.stack([s, s]).astype(np.float32)
def crash(v=0.8, long=1.5, seed=0):
    N = int(4.2 * SR); t = np.arange(N) / SR; o = []
    for c in range(2):
        k = (seed * 3511 + c * 20011) % 100000; s = band(2600, 15000, 4 + c)[k:k + N] * (0.8 * np.exp(-t / (long * 0.55)) + 0.5 * np.exp(-t / 0.05)) + band(500, 3800, 6 + c)[k:k + N] * np.exp(-t / long) * 0.32; r = np.random.default_rng(seed + c)
        for f in r.uniform(420, 5200, 26): s += np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t / (long * r.uniform(0.3, 0.9))) * 0.09
        o.append(s * (1 - np.exp(-t / 0.0015)) * 0.42 * (0.15 + 0.85 * v))
    return np.stack(o).astype(np.float32)
def swish(secs, v=0.6, seed=0, lo=1800):      # a cymbal rolled up to a crash (it stops dead: the crash is on the beat)
    N = int((secs + 0.15) * SR); t = np.arange(N) / SR; e = np.clip(t / secs, 0, 1) ** 2.6 * np.where(t > secs, np.exp(-(t - secs) / 0.03), 1) * (1 + 0.12 * np.sin(2 * np.pi * 13 * t)); return np.stack([np.resize(band(lo, 14000, 8 + c)[seed * 4099 % 99999:], N) * e * 0.34 * v for c in range(2)]).astype(np.float32)
def tick(kind, v=0.5, seed=0):
    N = int(0.3 * SR); t = np.arange(N) / SR; k = seed * 3307 % 200000
    if kind == 'shaker': s = band(5200, 14000, 11)[k:k + N] * (1 - np.exp(-t / 0.012)) * np.exp(-t / 0.028) * 1.5
    elif kind == 'tamb': s = band(6000, 15000, 12)[k:k + N] * np.exp(-t / 0.045) + sum(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.09) for f in (5230, 6890, 8120, 9770)) * 0.28
    elif kind == 'clap': s = band(900, 4200, 13)[k:k + N] * sum(np.exp(-np.maximum(0, t - q) / (0.010 if q < 0.02 else 0.055)) * (t >= q) for q in (0, 0.009, 0.019, 0.028)) * 0.55
    elif kind == 'snap': s = band(1700, 3600, 14)[k:k + N] * np.exp(-t / 0.011) * 1.5 + np.sin(2 * np.pi * 2250 * t) * np.exp(-t / 0.012) * 0.5
    elif kind == 'bongo': f = 300 if seed % 2 else 410; s = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.12 * np.exp(-t / 0.01))) / SR) * np.exp(-t / 0.06) * 1.3 + band(800, 4000)[k:k + N] * np.exp(-t / 0.005) * 0.5
    elif kind == 'wood': s = (np.sin(2 * np.pi * 1180 * t) + 0.6 * np.sin(2 * np.pi * 2710 * t)) * np.exp(-t / 0.022)
    elif kind == 'kick': s = np.sin(2 * np.pi * np.cumsum(50 * (1 + 2.6 * np.exp(-t / 0.018))) / SR) * np.exp(-t / 0.12) * 2.2 + band(1000, 5000)[k:k + N] * np.exp(-t / 0.004) * 0.3
    s = s * (0.2 if kind == 'kick' else 0.36) * v * (1 - np.exp(-t / 0.0006)); return np.stack([s, s]).astype(np.float32)

# ---- the stage, and the hall
def hall(secs=2.1):      # (what one clap would leave behind it: left and right)
    N = int(secs * 1.25 * SR); t = np.arange(N) / SR; r = np.random.default_rng(7); out = np.zeros((2, N))
    for c in range(2):
        for lo, hi, rt, g in [(60, 250, 1.12, 0.8), (250, 800, 1.05, 1.0), (800, 2200, 0.92, 0.85), (2200, 5000, 0.66, 0.6), (5000, 11000, 0.4, 0.34)]:
            X = np.fft.rfft(r.normal(0, 1, N)); f = np.fft.rfftfreq(N, 1 / SR); X *= np.sqrt(1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6)); x = np.fft.irfft(X, N); out[c] += x / x.std() * g * np.exp(-6.9 * t / (secs * rt))
        out[c] *= 1 - np.exp(-np.maximum(0, t - 0.018) / 0.03)
        for q in range(9): d = 0.011 + 0.0085 * q * r.uniform(0.8, 1.25); out[c][int(d * SR)] += 11 * 0.8 ** q * (1 if r.uniform() < 0.6 else -1)
    return out / np.sqrt((out ** 2).sum() / 2)
_hall = {}
class Stage:
    """a stretch of music. ring: it goes round and round (else it just ends)"""
    def __init__(self, secs, ring=True): self.L = int(round(secs * SR)); self.ring = ring; self.N = self.L; self.dry = np.zeros((2, self.N)); self.wet = np.zeros((2, self.N))
    def put(self, x, at, g=1.0, pan=0.0, far=0.4):      # far: how much of it's the hall
        i = int(round(at * SR)); l, r = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41; x = np.stack([x[0] * l, x[1] * r]) * g; n = x.shape[1]
        if self.ring:
            i %= self.N
            while n > 0: k = min(n, self.N - i); self.dry[:, i:i + k] += x[:, :k] * (1 - 0.45 * far); self.wet[:, i:i + k] += x[:, :k] * far; x = x[:, k:]; n -= k; i = 0
        else:
            if i < 0: x = x[:, -i:]; n += i; i = 0
            k = min(n, self.N - i)
            if k > 0: self.dry[:, i:i + k] += x[:, :k] * (1 - 0.45 * far); self.wet[:, i:i + k] += x[:, :k] * far
    def mix(self, room=0.75, secs=2.1):
        h = _hall.setdefault(secs, hall(secs)); M = self.N if self.ring else self.N + h.shape[1]; H = np.zeros((2, M))
        for i in range(0, h.shape[1], M): k = min(M, h.shape[1] - i); H[:, :k] += h[:, i:i + k]
        y = self.dry + room * np.stack([np.fft.irfft(np.fft.rfft(self.wet[c], M) * np.fft.rfft(H[c]), M)[:self.N] for c in range(2)])
        f = np.fft.rfftfreq(self.N, 1 / SR); E = (1 / (1 + (38 / np.maximum(f, 1)) ** 4)) * (1 - 0.25 / (1 + (np.maximum(f, 1) / 95) ** 4)) * (1 - 0.18 * np.exp(-((np.log2(np.maximum(f, 1) / 330)) / 0.8) ** 2)) * (1 + 1.1 / (1 + (2600 / np.maximum(f, 1)) ** 2)); return np.stack([np.fft.irfft(np.fft.rfft(y[c]) * E, self.N) for c in range(2)])
