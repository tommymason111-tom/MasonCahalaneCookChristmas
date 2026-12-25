# THE SHEET THE SEATS AND SOFT THINGS WEAR (soft.py cuts them to it): cloths, woods, paint, cord and seams, each a square of the real stuff that joins on to itself, a third of a
# millimetre to a dot. Whatever's made of it is as sharp from close to as the next thing, however big it is: a sofa has as many dots to the inch as a chair leg.
# Its colours are pale: what a thing's dyed or stained is in its corners (its 'a'), with the soft dark in its creases. All of it's painted here, from nothing.
#
#   python softsheet.py [names...]      -> work/out/<SHEET>_c.png, _n.png and work/<SHEET>.json (where each piece is and how big it is really)
import os, sys, json, math
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work'); SHEET, PAGE = 'softsheet', 2048
G = 12      # (how much of itself is carried on past each edge, so nothing of its neighbour shows however small it's drawn)
# name: (x, y, w, h on the page with its margins; metres across, metres up; how much bigger it's worked out)
AT = dict(
    weave=(0, 0, 512, 512, 0.156, 0.156), linen=(512, 0, 512, 512, 0.110, 0.110), plush=(1024, 0, 512, 512, 0.130, 0.130), knit=(1536, 0, 512, 512, 0.180, 0.180),
    oak=(0, 512, 512, 1024, 0.150, 0.620), walnut=(512, 512, 512, 1024, 0.150, 0.620), stone=(1024, 512, 512, 1024, 0.40, 0.80), paint=(1536, 512, 256, 1024, 0.078, 0.620),
    chip=(1792, 512, 64, 1024, 0.012, 0.310), cord=(1856, 512, 64, 1024, 0.018, 0.450), seam=(1920, 512, 128, 1024, 0.036, 0.310),
    black=(0, 1536, 256, 256, 0.10, 0.10), metal=(256, 1536, 256, 256, 0.10, 0.10), leather=(512, 1536, 512, 512, 0.16, 0.16), cane=(1024, 1536, 512, 512, 0.10, 0.10), pucker=(1536, 1536, 512, 256, 0.156, 0.0702), basket=(1536, 1792, 256, 256, 0.072, 0.072), fleece=(1792, 1792, 256, 256, 0.090, 0.090), under=(0, 1792, 256, 256, 0.10, 0.10), foam=(256, 1792, 256, 256, 0.12, 0.12))
rng = lambda s: np.random.default_rng(s)
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
gam = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
hexc = lambda s: lin(np.array([int(s.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]))
def soft(h, w, sy, sx, seed):
    """soft random that joins on to itself: lumps sy x sx dots, mean 0, spread 1"""
    fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None]; z = np.fft.rfft2(rng(seed).standard_normal((h, w))) * np.exp(-2 * (math.pi ** 2) * ((fy * sy) ** 2 + (fx * sx) ** 2) / 2.0); a = np.fft.irfft2(z, (h, w)); return (a - a.mean()) / (a.std() + 1e-9)
def cloud(h, w, s, seed, n=4, k=0.55, ax=1.0): return sum(soft(h, w, max(0.4, s / 2 ** i * ax), max(0.4, s / 2 ** i), seed + i * 13) * k ** i for i in range(n)) / sum(k ** i for i in range(n))
def step(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def blur(a, s, sx=None): return gaussian_filter(a, (s, s if sx is None else sx) + (0,) * (a.ndim - 2), mode='wrap')
def normal(H, mx, my):
    """a height in metres -> which way it faces (x, y: the game's way: down the page)"""
    h, w = H.shape; dx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * mx / w); dy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * my / h); l = np.sqrt(1 + dx * dx + dy * dy); return -dx / l, -dy / l
def hollow(H, s, k):
    """darker down in the gaps: s dots wide, k: how dark for each metre it's below what's round it"""
    return np.clip(1 + (H - blur(H, s)) * k, 0.25, 1.12)
def shrink(a, k): return a.reshape(a.shape[0] // k, k, a.shape[1] // k, k, *a.shape[2:]).mean((1, 3))

# ------------------------------------------------------------------ cloths
def threads(h, w, nx, ny, seed, fat=0.92, slub=0.10, over=0.5, twist=3.2, basket=1):
    """a plain weave, nx threads across and ny up: how high it is (in half threads), and each dot's own thread's colour (-1..1)"""
    g = rng(seed); y, x = np.mgrid[0:h, 0:w]; wx = soft(h, w, h / 9, 4, seed + 1) * 0.10; wy = soft(h, w, 4, w / 9, seed + 2) * 0.10; u = (x + 0.5) / w * nx + wx; v = (y + 0.5) / h * ny + wy; i = np.floor(u).astype(int) % nx; j = np.floor(v).astype(int) % ny; fu, fv = u % 1 * 2 - 1, v % 1 * 2 - 1
    s = np.where(((i // basket) + (j // basket)) % 2 == 0, 1.0, -1.0); ta, tb = g.standard_normal(nx), g.standard_normal(ny); la = soft(h, nx, h / 16, 0.35, seed + 3)[:, :]; lb = soft(ny, w, 0.35, w / 16, seed + 4)
    a_slub = la[y, i] * slub + ta[i] * 0.05; b_slub = lb[j, x] * slub + tb[j] * 0.05; ra, rb = np.clip(fat + a_slub, 0.55, 1.0), np.clip(fat + b_slub, 0.55, 1.0)
    ca, cb = np.sqrt(np.clip(1 - (fu / ra) ** 2, 0, 1)), np.sqrt(np.clip(1 - (fv / rb) ** 2, 0, 1)); up = lambda q: np.cos(q * math.pi / 2)
    ha = ca * ra + s * over * up(fv if basket == 1 else ((v / basket) % 1 * 2 - 1)); hb = cb * rb - s * over * up(fu if basket == 1 else ((u / basket) % 1 * 2 - 1)); ha = np.where(ca <= 0, -1, ha); hb = np.where(cb <= 0, -1, hb); top = ha >= hb; H = np.maximum(np.maximum(ha, hb), -0.6)
    # (each thread's spun: its fibres run slantwise round it)
    fa = np.sin((fu * 1.1 + (y / h * ny) * twist * 0.5) * math.pi * 2 + la[y, i] * 2); fb = np.sin((fv * 1.1 + (x / w * nx) * twist * 0.5) * math.pi * 2 + lb[j, x] * 2); H = H + np.where(top, fa, fb) * 0.055
    return H, np.where(top, ta[i] * 0.6 + la[y, i] * 0.7, tb[j] * 0.6 + lb[j, x] * 0.7), top
def weave(h, w, mx, my):
    """the sofas' and the seat pads': a chunky, slubby plain weave, two threads to a dot of it lighter than the rest"""
    k = 2; H, T, top = threads(h * k, w * k, 92, 92, 11, 0.93, 0.13, 0.48); p = mx / 92 / 2; H = H * p * 0.62; fuzz = soft(h * k, w * k, 0.8, 0.8, 5); n = normal(blur(H, 0.7) + fuzz * 0.000012, mx, my); d = hollow(H, 5, 1500) * (0.90 + 0.10 * step(H / p, -0.3, 0.7)); t = 0.78 * np.exp(T * 0.115 + fuzz * 0.05 + cloud(h * k, w * k, 170, 8) * 0.03)
    c = np.stack([t * 1.012, t, t * 0.985], -1) * d[..., None]; return c, n, np.full(H.shape, 0.03), k
def pucker(h, w, mx, my):
    """the same weave next to a seam (at the top of it): drawn up into little gathers that run out into the cloth"""
    k = 2; h2, w2 = h * k, w * k; H, T, top = threads(h2, w2, 92, 41, 15, 0.93, 0.13, 0.48); p = mx / 92 / 2; H = H * p * 0.62; Y = (np.mgrid[0:h2, 0:w2][0] + 0.5) / h2 * my; a = soft(h2, w2, h2 / 3, w2 / 26, 16); b = soft(h2, w2, h2 / 3, w2 / 60, 17); long_ = 0.5 + 0.5 * np.clip(soft(1, w2, 1, w2 / 16, 18), -1, 1); G_ = (a * 0.00105 * np.exp(-Y / (0.008 + 0.012 * long_)) + b * 0.00034 * np.exp(-Y / 0.006)) * step(my - Y, 0.004, 0.04); fuzz = soft(h2, w2, 0.8, 0.8, 5)
    n = normal(blur(H, 0.7) + fuzz * 0.000012 + G_, mx, my); t = 0.78 * np.exp(T * 0.115 + fuzz * 0.05) * np.clip(1 + (G_ - blur(G_, 3, 34)) * 110, 0.75, 1.06) * (1 - 0.12 * np.exp(-Y / 0.003)); c = np.stack([t * 1.012, t, t * 0.985], -1) * (hollow(H, 5, 1500) * (0.90 + 0.10 * step(H / p, -0.3, 0.7)))[..., None]; return c, n, np.full(H.shape, 0.03), k
def basket(h, w, mx, my):
    """a chunky basket weave in thick soft yarn: four over, four under"""
    k = 2; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; N = 4; u, v = (x + 0.5) / w2 * N, (y + 0.5) / h2 * N; i, j = np.floor(u).astype(int), np.floor(v).astype(int); fu, fv = u % 1, v % 1; a = (i + j) % 2 == 0; f, g = np.where(a, fu, fv), np.where(a, fv, fu); M = 3; q = (f * M) % 1 * 2 - 1; wob = soft(h2, w2, 9, 9, 26) * 0.05; H = np.sqrt(np.clip(1 - ((q + wob) / 0.97) ** 2, 0, 1)) * 0.0020 + np.sin(np.clip(g, 0, 1) * math.pi) ** 0.6 * 0.0034; pl = np.sin((q * 0.55 + g * 5.5) * math.pi * 2); H = H + pl * 0.00022; fz = soft(h2, w2, 0.9, 0.9, 27); H = blur(H, 1.4) + fz * 0.00003; n = normal(H, mx, my); t = 0.84 * np.exp(fz * 0.05 + pl * 0.03); return np.stack([t, t * 0.995, t * 0.975], -1) * hollow(H, 14, 260)[..., None], n, np.full(H.shape, 0.03), k
def fleece(h, w, mx, my):
    """deep soft pile: rugs, a dog's bed, sheepskin"""
    k = 2; h2, w2 = h * k, w * k; f = cloud(h2, w2, 13, 28, 4, 0.62); g = soft(h2, w2, 3.0, 1.0, 29); H = f * 0.0009 + g * 0.00016; n = normal(blur(H, 0.8), mx, my); t = 0.80 * np.exp(f * 0.11 + g * 0.09); return np.stack([t, t * 0.992, t * 0.975], -1) * hollow(H, 10, 260)[..., None], n, np.full(H.shape, 0.02), k
def linen(h, w, mx, my):
    """fine cotton and linen: sheets, curtains, lampshades, tablecloths"""
    k = 2; H, T, top = threads(h * k, w * k, 150, 150, 31, 0.95, 0.10, 0.42, 2.0); p = mx / 150 / 2; H = H * p * 0.5; n = normal(blur(H, 0.8), mx, my); d = hollow(H, 4, 1500); t = 0.86 * np.exp(T * 0.060 + cloud(h * k, w * k, 140, 34) * 0.02); return np.stack([t, t, t * 0.992], -1) * d[..., None], n, np.full(H.shape, 0.035), k
def plush(h, w, mx, my):
    """velvet: short pile, brushed this way and that"""
    k = 2; h2, w2 = h * k, w * k; f = soft(h2, w2, 1.5, 0.8, 41) * 0.6 + soft(h2, w2, 0.8, 0.8, 42) * 0.5; way = cloud(h2, w2, 60, 43, 3); H = f * 0.00006 + way * 0.00022; n = normal(H, mx, my); t = 0.74 * np.exp(f * 0.10 + way * 0.13); return np.repeat(t[..., None], 3, -1), n, np.full(H.shape, 0.05) + step(way, 0, 2) * 0.04, k
def knit(h, w, mx, my):
    """a cable-knit cushion: plaits of thick wool between ribs of plain stitches"""
    k = 2; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; X, Y = (x + 0.5) / w2, (y + 0.5) / h2; reps = 3; q = X * reps % 1; H = np.full((h2, w2), -0.004); turns = 4; col = np.zeros((h2, w2))
    def rope(cx, r, ph, amp, z0):
        nonlocal H, col
        a = Y * turns * math.pi * 2 + ph; c = cx + np.sin(a) * amp; z = np.cos(a) * 0.0016 + z0; d = (q - c) / r; hh = np.where(np.abs(d) < 1, np.sqrt(np.clip(1 - d * d, 0, 1)) * r * mx / reps + z, -1); st = np.abs(((Y * 74 + np.abs(d) * 0.55) % 1) * 2 - 1); hh = hh - st ** 2 * 0.0009; col = np.where(hh > H, st, col); H = np.maximum(H, hh)
    rope(0.30, 0.115, 0, 0.105, 0.0); rope(0.30, 0.115, math.pi, 0.105, 0.0)
    for cx in (0.62, 0.76, 0.90):      # (plain stitches: little v's one above another)
        d = (q - cx) / 0.068; v = np.abs(((Y * 74 + np.abs(d) * 0.7) % 1) * 2 - 1); hh = np.where(np.abs(d) < 1, (0.0016 * np.sqrt(np.clip(1 - (np.abs(d) * 2 - 1) ** 2, 0, 1)) - v ** 2 * 0.0010), -0.004) - 0.0006; col = np.where(hh > H, v, col); H = np.maximum(H, hh)
    H = np.maximum(H, -0.0022); fz = soft(h2, w2, 0.9, 0.9, 53); H = blur(H, 1.2) + fz * 0.00003; n = normal(H, mx, my); d = hollow(H, 14, 210); t = 0.84 * np.exp(fz * 0.045 - col * 0.05); return np.stack([t, t * 0.995, t * 0.98], -1) * d[..., None], n, np.full(H.shape, 0.03), k

# ------------------------------------------------------------------ woods: the grain runs up the page
def grain(h, w, mx, my, seed, pal, ring, fig, pores, plen, gloss, flat=0.055, deep=0.50):
    k = 2; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; X = (x + 0.5) / w2 * mx; Y = (y + 0.5) / h2; per = lambda a, s: sum(rng(seed + s).uniform(-1, 1) * np.sin((Y * n + rng(seed + s + n).random()) * math.pi * 2) / n for n in range(1, 4)) * a
    wob = soft(h2, w2, h2 / 9, w2 / 7, seed + 5) * 0.0011 + soft(h2, w2, h2 / 40, w2 / 26, seed + 6) * 0.00035
    # (a board sawn off centre: rings round a heart that wanders, seen as arches up its middle and straight lines at its sides)
    x0 = mx * 0.5 + per(mx * 0.10, 1); d = flat * (0.55 + 0.50 * np.sin((Y + 0.1) * math.pi * 2)) + per(0.006, 9); dist = lambda xx: np.sqrt((xx - x0) ** 2 + d ** 2) + wob
    each = rng(seed + 77).uniform(0.35, 1.0, 97)      # (no two years alike)
    def rings(R): R = R + 0.35 * ring * np.sin(R / ring * 1.13) + 0.22 * ring * np.sin(R / ring * 0.37 + 1); q = (R / ring) % 1; return step(q, 0.15, 0.90) * (1 - step(q, 0.91, 1.0)) * each[np.floor(R / ring).astype(int) % 97], q
    # (it joins on to itself across as well: the last fifth fades into the first)
    a, qa = rings(dist(X)); b, _ = rings(dist(X - mx)); f = step(X / mx, 0.80, 1.0); late = a * (1 - f) + b * f
    yr = soft(h2, w2, h2 / 3, w2 / 22, seed + 21); fib = soft(h2, w2, 34, 0.9, seed + 7) * 0.6 + soft(h2, w2, 90, 1.8, seed + 8) * 0.5; big = soft(h2, w2, h2 / 5, w2 / 4, seed + 9)
    p = soft(h2, w2, plen, 0.75, seed + 10); early = 1 - late; pore = step(p, 2.05 - pores - early * 0.55, 2.75 - pores - early * 0.55) if pores else np.zeros_like(p)
    t = 0.40 + late * fig + fib * 0.055 + big * 0.055 + yr * 0.045; P = [hexc(c) for c in pal]; S = np.array([0.18, 0.42, 0.62, 0.95]); c = np.stack([np.interp(t, S, [q[i] for q in P]) for i in range(3)], -1); c = c * (1 - pore * deep)[..., None]
    ray = step(soft(h2, w2, 26, 2.2, seed + 12), 2.1, 2.7) * 0.10; c = c * (1 + ray)[..., None]; H = -pore * 0.00011 + fib * 0.000010 - late * 0.000012; n = normal(blur(H, 0.8), mx, my); return c, n, np.clip(gloss - pore * 0.16 + fib * 0.010, 0.02, 0.45), k
def oak(h, w, mx, my): return grain(h, w, mx, my, 71, ('#efd3a4', '#dfb97f', '#c99a5c', '#9c6c36'), 0.0036, 0.20, 0.62, 13, 0.150)
def walnut(h, w, mx, my): return grain(h, w, mx, my, 91, ('#a9805a', '#8f6643', '#775231', '#583822'), 0.0030, 0.135, 0.42, 9, 0.185, 0.045, 0.34)
def paint(h, w, mx, my):
    """eggshell brushed on over wood: the brush's strokes up it, a run here and there, thin over the grain"""
    k = 2; h2, w2 = h * k, w * k; b = soft(h2, w2, 110, 1.3, 101) * 0.55 + soft(h2, w2, 260, 3.2, 102) * 0.6 + soft(h2, w2, 60, 0.8, 103) * 0.35; big = cloud(h2, w2, 120, 104, 3, ax=2.5); pit = step(soft(h2, w2, 1.3, 1.1, 105), 3.3, 4.0); H = b * 0.000013 + big * 0.00004 - pit * 0.00006; n = normal(blur(H, 0.8), mx, my)
    t = 0.90 * np.exp(b * 0.012 + big * 0.013) * (1 - pit * 0.25); gr = step(big, 0.8, 2.4) * 0.05; c = np.stack([t, t * (1 - gr * 0.35), t * (1 - gr)], -1); return c, n, np.clip(0.155 + b * 0.008, 0, 0.4), k
def chip(h, w, mx, my):
    """a painted edge that's been knocked and rubbed for years: the paint worn thin along it, a chip gone now and again down to the wood"""
    k = 4; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; X = ((x + 0.5) / w2 - 0.5) * mx; c, n0, g, _ = paint(h * 2, w * 2, mx, my); e = soft(h2, w2, 26, 7, 111) * 0.55 + soft(h2, w2, 9, 5, 112) * 0.35 + soft(h2, w2, 4, 3, 113) * 0.22; lone = soft(h2, 1, 150, 1, 114)[:, :1]
    wide = 0.0004 + 0.00030 * np.abs(lone); bare = step(wide * (1 + e * 0.75) - np.abs(X), -0.00012, 0.00016) * step(lone + e * 0.25, 1.15, 1.75); thin = np.exp(-(X / 0.0016) ** 2) * 0.5 * (0.6 + 0.4 * np.clip(lone, -1, 1)); wood = hexc('#c4a57c') * np.exp(soft(h2, w2, 40, 1.5, 115) * 0.12)[..., None]
    c = c * (1 - thin * 0.10)[..., None] * np.array([1, 0.99, 0.965]) ** (thin[..., None] * 2); c = c * (1 - bare[..., None]) + wood * bare[..., None]; H = -bare * 0.00016; n = normal(blur(H, 1.3), mx, my); rim = np.clip(blur(bare, 2.2) - bare, 0, 1); c = c * (1 - rim * 0.45)[..., None]; return c, n, g * (1 - bare * 0.5), k

# ------------------------------------------------------------------ what's run along an edge: piping, a seam with its stitches
def cord(h, w, mx, my):
    """piping, laid out flat: cloth cut on the slant round a cord (across: from one side of it over the top to the other; its seam's at the edges)"""
    k = 4; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; p = 0.0017; nx, ny = round(mx / p), round(my / p); a, b = (x + 0.5) / w2 * nx, (y + 0.5) / h2 * ny; u, v = (a + b), (a - b); s = np.where((np.floor(u) + np.floor(v)) % 2 == 0, 1.0, -1.0); fu, fv = u % 1 * 2 - 1, v % 1 * 2 - 1; ha = np.sqrt(np.clip(1 - (fu / 0.95) ** 2, 0, 1)) + s * 0.45 * np.cos(fv * math.pi / 2); hb = np.sqrt(np.clip(1 - (fv / 0.95) ** 2, 0, 1)) - s * 0.45 * np.cos(fu * math.pi / 2); H = np.maximum(ha, hb) * p / 2 * 0.55; t = soft(h2, w2, 3, 3, 121); n = normal(blur(H, 1.2), mx, my); X = np.abs((x + 0.5) / w2 * 2 - 1); c = 0.78 * np.exp(t * 0.07) * hollow(H, 8, 1500) * (1 - 0.45 * step(X, 0.78, 1.0)); return np.repeat(c[..., None], 3, -1), n, np.full(H.shape, 0.03), k
def seam(h, w, mx, my):
    """two edges of the same cloth sewn together, pulled in along the join, a row of stitches each side of it"""
    k = 4; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; X = ((x + 0.5) / w2 - 0.5) * mx; nx, ny = round(mx / 0.0017), round(my / 0.0017); H0, T, _ = threads(h2, w2, nx, ny, 131, 0.93, 0.13, 0.48); p = 0.0017 / 2; H = H0 * p * 0.62; pull = soft(h2, w2, 40, 60, 132); groove = -0.0021 * np.exp(-(np.abs(X) / 0.0013) ** 1.5) - 0.0009 * np.exp(-(X / 0.006) ** 2) * (1 + 0.35 * pull); t = 0.78 * np.exp(T * 0.115); Y = (y + 0.5) / h2 * my; L = np.zeros((h2, w2))
    for sx in (-1, 1):
        d = X - sx * 0.0058; q = (Y / 0.0052 + (sx > 0) * 0.3) % 1; on = step(q, 0.10, 0.17) * (1 - step(q, 0.80, 0.87)); r = np.clip(1 - (d / 0.00042) ** 2, 0, 1); st = np.sqrt(r) * on; dip = np.exp(-(d / 0.0011) ** 2) * (0.0005 + 0.0004 * (1 - on)); H = H - dip * 0.8; H = np.where(st > 0.05, blur(H, 6) + st * 0.0005, H); L = np.maximum(L, st)
    H = H + groove; n = normal(blur(H, 1.2), mx, my); c = t * hollow(H, 9, 1000) * np.clip(1 + groove * 190, 0.25, 1); c = c * (1 - L) + L * 0.86; return np.repeat(c[..., None], 3, -1), n, np.full(H.shape, 0.03), k

# ------------------------------------------------------------------ the rest
def stone(h, w, mx, my):
    """travertine: cream beds of stone up the page, filled and polished"""
    k = 2; h2, w2 = h * k, w * k; a = soft(h2, w2, h2 / 3, w2 / 34, 141) * 0.5 + soft(h2, w2, h2 / 5, w2 / 11, 142) * 0.6 + soft(h2, w2, h2 / 12, w2 / 90, 143) * 0.35; cl = cloud(h2, w2, 60, 144, 5); v = step(np.abs(soft(h2, w2, h2 / 6, w2 / 16, 145) + cl * 0.35), 0.06, 0.0); pit = step(soft(h2, w2, 7, 2.6, 146) + a * 0.4, 2.7, 3.2); P = [hexc(q) for q in ('#f6ecd9', '#ecdcc0', '#dcc49c', '#bf9d6d')]; t = 0.45 + a * 0.14 + cl * 0.09; c = np.stack([np.interp(t, (0.15, 0.42, 0.68, 1.0), [q[i] for q in P]) for i in range(3)], -1); c = c * (1 - v * 0.10)[..., None] * (1 - pit * 0.30)[..., None]; n = normal(-blur(pit, 0.8) * 0.00006, mx, my); return c, n, np.clip(0.37 - pit * 0.2, 0, 1), k
def black(h, w, mx, my): k = 2; f = cloud(h * k, w * k, 3, 151, 2); n = normal(f * 0.00001, mx, my); return np.repeat((0.80 * np.exp(f * 0.05))[..., None], 3, -1), n, np.full(f.shape, 0.20), k
def metal(h, w, mx, my): k = 2; f = soft(h * k, w * k, 60, 0.7, 161); n = normal(f * 0.0000022, mx, my); return np.repeat((0.82 * np.exp(f * 0.03))[..., None], 3, -1), n, np.clip(0.55 + 0.34 + f * 0.012, 0.56, 1), k
def leather(h, w, mx, my):
    """bonded leather and leatherette: a pebbled grain"""
    k = 2; h2, w2 = h * k, w * k; a = np.abs(soft(h2, w2, 4.2, 4.2, 171)); b = np.abs(soft(h2, w2, 6.5, 6.5, 172)); H = np.minimum(step(a, 0, 0.55), step(b, 0, 0.5)); n = normal(blur(H, 1.0) * 0.00016, mx, my); w1 = cloud(h2, w2, 90, 173, 3); return np.repeat((0.78 * (0.72 + 0.28 * H) * np.exp(w1 * 0.05))[..., None], 3, -1), n, np.clip(0.17 + 0.05 * H + w1 * 0.01, 0, 0.4), k
def cane(h, w, mx, my):
    """wicker: flat cane over and under round uprights"""
    k = 2; h2, w2 = h * k, w * k; H, T, top = threads(h2, w2, 10, 26, 181, 0.98, 0.05, 0.62, 0.0); f = soft(h2, w2, 1.1, 30, 182); n = normal(blur(H, 1.2) * 0.0011, mx, my); t = 0.75 * np.exp(T * 0.13 + f * 0.05); P = np.stack([t, t * 0.96, t * 0.88], -1); return P * hollow(H * 0.0011, 12, 330)[..., None], n, np.full(H.shape, 0.16), k
def under(h, w, mx, my): k = 2; H, T, _ = threads(h * k, w * k, 60, 60, 191, 0.8, 0.06, 0.3); n = normal(H * 0.0002, mx, my); return np.repeat((0.75 * np.exp(T * 0.05) * hollow(H * 0.0004, 5, 900))[..., None], 3, -1), n, np.full(H.shape, 0.02), k
def foam(h, w, mx, my): k = 2; f = soft(h * k, w * k, 1.4, 1.4, 201); n = normal(f * 0.00003, mx, my); return np.repeat((0.8 * np.exp(f * 0.05))[..., None], 3, -1), n, np.full(f.shape, 0.03), k

def make(names=None):
    fc, fn, fj = os.path.join(WORK, 'out', SHEET + '_c.png'), os.path.join(WORK, 'out', SHEET + '_n.png'), os.path.join(WORK, SHEET + '.json'); had = os.path.exists(fc); C = np.array(Image.open(fc).convert('RGB')) if had else np.full((PAGE, PAGE, 3), 128, 'u1'); N = np.array(Image.open(fn).convert('RGB')) if had else np.full((PAGE, PAGE, 3), (128, 128, 20), 'u1'); J = json.load(open(fj)) if os.path.exists(fj) else {}
    for nm in names or AT:
        X, Y, W, H, mx, my = AT[nm]; w, h = W - 2 * G, H - 2 * G; c, (nx, ny), g, k = globals()[nm](h, w, mx, my); c = shrink(c, k); nx, ny = shrink(nx, k), shrink(ny, k); g = shrink(np.broadcast_to(g, (h * k, w * k)), k); c = gam(np.clip(c, 0, 1)); n = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, np.clip(g, 0, 1)], -1); pad = lambda a: np.pad(a, ((G, G), (G, G), (0, 0)), 'wrap'); C[Y:Y + H, X:X + W] = np.round(pad(c) * 255); N[Y:Y + H, X:X + W] = np.round(pad(n) * 255); J[nm] = dict(at=[(X + G) / PAGE, (Y + G) / PAGE, w / PAGE, h / PAGE], m=[mx, my], mean=[round(float(v), 4) for v in lin(c).mean((0, 1))]); print('[sheet]', nm, J[nm]['mean'], flush=True)
    Image.fromarray(C).save(fc); Image.fromarray(N).save(fn); json.dump(J, open(fj, 'w'))
if __name__ == '__main__': make(sys.argv[1:])
