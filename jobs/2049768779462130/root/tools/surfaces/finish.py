# WHAT COLOURED THINGS ARE MADE OF (js/finish.js): wood, brushed paint and woven cloth with no colour of their own. Red and green are their bumps, and
# the blue is how light each bit is beside the rest (0.5: no different), so one picture does for every wood, paint and cloth in the house
from lib import *
from indoors import grain
MADE = {}
def surface(f): MADE[f.__name__] = f; return f
def plain(s, h, tone, k=1.0, soft=2.2):      # (soft: how many spreads of the tone fill the whole range)
    d = s.out(np.ones(h.shape + (3,), F), h, 0, k=k); t = s.small(tone); d['n'][..., 2] = (sat((t - t.mean()) / t.std() / (2 * soft) + 0.5) * 255 + 0.5).astype(np.uint8); del d['c']; return d

@surface
def timber():      # furniture wood, its grain running across the picture: 2 m along, 0.5 m across, four boards glued edge to edge
    s = Sheet(2.0, 0.5, 1024, 1024, seed=401); r = np.floor(s.y / 0.125).astype(int) % 4; A = s.y - (np.floor(s.y / 0.125) + 0.5) * 0.125; L = np.mod(s.x + np.array([0, 0.9, 0.35, 1.4], F)[r], 2.0)
    w = wood(s, L, A, r, 402, ring=0.0068, n=4, knots=0.0, deep=(0.005, 0.04), side=0.05, klen=2.0, long=1.0); f1, f2 = s.grain(0.32, 0.0009, 1.2), s.grain(0.16, 0.0032, 1.2); sl = s.noise(0.5, 0.03, 2.0); p = step(1.1, 2.3, s.grain(0.020, 0.0006, 1.0)) * (0.35 + 0.65 * (1 - w['f']))
    # (the wrap at the board's ends is hidden in a slow swing of the tone, never a line)
    end = step(0.0, 0.10, np.minimum(L, 2.0 - L)); late = w['late'] * end + 0.33 * (1 - end); seam = np.exp(-((0.0625 - np.abs(A)) / 0.0005) ** 2)
    t = -(0.62 * (late - 0.33) + 0.085 * f1 + 0.10 * f2 + 0.10 * sl + 0.55 * p + 0.10 * seam) + 0.10 * np.array([0.6, -0.7, 0.2, -0.1], F)[r]
    return plain(s, -late * 0.00003 + f1 * 0.000010 - p * 0.00010 - seam * 0.00006, t, k=1.1)

@surface
def brushed():      # eggshell paint put on with a brush, its strokes running across the picture; metal, drawn or polished, wears it fainter
    s = Sheet(0.5, 0.5, 512, seed=411); a, b, c, d = s.grain(0.13, 0.0021, 1.1), s.grain(0.30, 0.0062, 1.1), s.grain(0.006), s.noise(0.12, slope=2.2)
    h = a * 0.0000085 + b * 0.000016 + c * 0.0000035 + d * 0.00004; return plain(s, s.blur(h, 0.0006), a * 0.5 + b * 0.7 + d * 0.6, k=1.6)

@surface
def woven():      # upholstery and curtains: a plain weave of slubby yarn, 2 mm a thread
    s = Sheet(0.25, 0.25, 512, seed=421); n = 128; p = 0.25 / n; u, v = s.x + s.noise(0.02) * 0.00018, s.y + s.noise(0.02) * 0.00018; i, j = np.floor(u / p).astype(int) % n, np.floor(v / p).astype(int) % n; X, Y = np.mod(u, p) / p - 0.5, np.mod(v, p) / p - 0.5
    r = np.random.default_rng(422); wa, we = r.normal(0, 1, n).astype(F), r.normal(0, 1, n).astype(F); over = (i + j) % 2 == 0
    hump = lambda a, b: np.sqrt(np.maximum(0, 1 - (a * 2.0) ** 2)) * (0.55 + 0.45 * np.cos(b * np.pi)); warp, weft = hump(X, Y), hump(Y, X); h = np.where(over, warp, weft); tw = np.where(over, wa[i], we[j]) ; slub = s.grain(0.0016, 0.02, 1.2) * over + s.grain(0.02, 0.0016, 1.2) * ~over
    return plain(s, h * 0.00040 + slub * 0.00002, h * 1.1 + 0.16 * tw + 0.20 * slub + 0.10 * s.noise(0.05), k=0.8, soft=2.0)
