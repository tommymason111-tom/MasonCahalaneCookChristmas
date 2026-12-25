# THE SHEET THE SEATS AND SOFT THINGS WEAR (soft.py cuts them to it): cloths, woods, paint, cord and seams, each a square of the real stuff that joins on to itself, a third of a
# millimetre to a dot. Whatever's made of it is as sharp from close to as the next thing, however big it is: a sofa has as many dots to the inch as a chair leg.
# Its colours are pale: what a thing's dyed or stained is in its corners (its 'a'), with the soft dark in its creases. All of it's painted here, from nothing.
#
#   python softsheet.py [names...]      -> work/out/<SHEET>_c.png, _n.png and work/<SHEET>.json (where each piece is and how big it is really)
import os, sys, json, math
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work'); SHEET, PAGE, TALL = 'softsheet', 2048, 2560
G = 12      # (how much of itself is carried on past each edge, so nothing of its neighbour shows however small it's drawn)
# name: (x, y, w, h on the page with its margins; metres across, metres up; how much bigger it's worked out)
AT = dict(
    weave=(0, 0, 512, 512, 0.156, 0.156), linen=(512, 0, 512, 512, 0.110, 0.110), plush=(1024, 0, 512, 512, 0.130, 0.130), knit=(1536, 0, 512, 512, 0.180, 0.180),
    oak=(0, 512, 512, 1024, 0.150, 0.620), walnut=(512, 512, 512, 1024, 0.150, 0.620), stone=(1024, 512, 512, 1024, 0.40, 0.80), paint=(1536, 512, 256, 1024, 0.078, 0.620),
    chip=(1792, 512, 64, 1024, 0.012, 0.310), cord=(1856, 512, 64, 1024, 0.018, 0.450), seam=(1920, 512, 128, 1024, 0.036, 0.310),
    black=(0, 1536, 256, 256, 0.10, 0.10), metal=(256, 1536, 256, 256, 0.10, 0.10), leather=(512, 1536, 512, 512, 0.16, 0.16), cane=(1024, 1536, 512, 512, 0.10, 0.10), pucker=(1536, 1536, 512, 256, 0.156, 0.0702), basket=(1536, 1792, 256, 256, 0.072, 0.072), fleece=(1792, 1792, 256, 256, 0.090, 0.090), under=(0, 1792, 256, 256, 0.10, 0.10), gloss=(256, 1792, 256, 256, 0.10, 0.10),
    rose=(0, 2048, 1024, 512, 1.40, 0.6832), ditsy=(1024, 2048, 512, 512, 0.50, 0.50), veneer=(1536, 2048, 256, 512, 0.164, 0.488), check=(1792, 2048, 256, 256, 0.25, 0.25), ticking=(1792, 2304, 256, 256, 0.12, 0.12))
# (Sandy Bay's: a sheet of its own, with what's in that house and nothing that isn't)
SAND = dict(
    weave=(0, 0, 512, 512, 0.156, 0.156), hide=(512, 0, 512, 512, 0.26, 0.26), plush=(1024, 0, 512, 512, 0.130, 0.130), linen=(1536, 0, 512, 512, 0.110, 0.110),
    oak=(0, 512, 512, 1024, 0.150, 0.620), rattan=(512, 512, 512, 512, 0.12, 0.12), ditsy=(1024, 512, 512, 512, 0.50, 0.50), paint=(1536, 512, 256, 1024, 0.078, 0.620), cord=(1792, 512, 64, 1024, 0.018, 0.450), seam=(1856, 512, 128, 1024, 0.036, 0.310),
    fur=(512, 1024, 512, 512, 0.20, 0.20), satin=(1024, 1024, 256, 256, 0.12, 0.12), ticking=(1280, 1024, 256, 256, 0.12, 0.12), waffle=(1024, 1280, 256, 256, 0.075, 0.075), gloss=(1280, 1280, 256, 256, 0.10, 0.10),
    woven=(0, 1536, 512, 512, 0.176, 0.176), gather=(512, 1536, 512, 256, 0.26, 0.11), pucker=(512, 1792, 512, 256, 0.156, 0.0702), black=(1024, 1536, 256, 256, 0.10, 0.10), metal=(1280, 1536, 256, 256, 0.10, 0.10), under=(1280, 1896, 256, 128, 0.10, 0.05), polka=(1024, 1792, 256, 256, 0.10, 0.10), cordu=(1984, 512, 64, 1024, 0.040, 0.640), teddy=(1280, 1792, 256, 104, 0.09, 0.0311), kilim=(1536, 1536, 512, 512, 0.40, 0.40))
CRUMPLE = 1.0
SHEETS = dict(softsheet=(AT, 2048, 2560), sandsheet=(SAND, 2048, 2048))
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
    k = 2; h2, w2 = h * k, w * k; f = soft(h2, w2, 1.5, 0.8, 41) * 0.6 + soft(h2, w2, 0.8, 0.8, 42) * 0.5; way = cloud(h2, w2, 60, 43, 3); q = 1 if CRUMPLE == 1 else 0.35; H = f * 0.00006 + way * 0.00022 * q; n = normal(H, mx, my); t = 0.74 * np.exp(f * 0.10 + way * 0.13 * q); return np.repeat(t[..., None], 3, -1), n, np.full(H.shape, 0.05) + step(way, 0, 2) * 0.04, k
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
def oak(h, w, mx, my): return grain(h, w, mx, my, 71, ('#efd3a4', '#dfb97f', '#c99a5c', '#9c6c36'), 0.0036, 0.20, 0.62, 13, 0.170)
def walnut(h, w, mx, my): return grain(h, w, mx, my, 91, ('#a9805a', '#8f6643', '#775231', '#583822'), 0.0030, 0.135, 0.42, 9, 0.225, 0.045, 0.34)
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
    """travertine: cream beds of stone up the page, wandering and pinching out, their little holes filled and the lot polished"""
    k = 2; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2].astype('f4'); wx = soft(h2, w2, h2 / 7, w2 / 7, 141) * 26 + soft(h2, w2, h2 / 26, w2 / 16, 142) * 9 + soft(h2, w2, 26, 14, 143) * 3; wy = soft(h2, w2, 60, 60, 144) * 30; W_ = lambda a: map_coordinates(a, [(y + wy) % h2, (x + wx) % w2], order=1, mode='wrap')
    beds = W_(soft(h2, w2, h2 / 2.6, w2 / 26, 145)); fine = W_(soft(h2, w2, h2 / 5, w2 / 90, 146)); hair = W_(soft(h2, w2, h2 / 9, 1.5, 147)); cl = cloud(h2, w2, 90, 148, 6, 0.6); grit = cloud(h2, w2, 6, 149, 3); gate = step(soft(h2, w2, 130, 60, 150), -0.2, 1.0)
    q = 0.42 + beds * 0.12 + fine * 0.07 * gate + cl * 0.13 + grit * 0.018; P = [hexc(z) for z in ('#f7eedd', '#eee0c6', '#dfc9a4', '#c4a273', '#a98455')]; c = np.stack([np.interp(q, (0.12, 0.38, 0.60, 0.84, 1.08), [z[i] for z in P]) for i in range(3)], -1)
    line = step(hair, 1.5, 2.4) * gate; holes = step(W_(soft(h2, w2, 11, 3.2, 151)) + beds * 0.5 + soft(h2, w2, 2, 2, 152) * 0.12, 2.5, 2.8); rim = np.clip(blur(holes, 2.2) * 1.6 - holes, 0, 1); fill = hexc('#d9c6a4')
    c = c * (1 - line * 0.20)[..., None] * (1 - rim * 0.30)[..., None]; c = c * (1 - holes[..., None] * 0.55) + fill * holes[..., None] * 0.55 * np.exp(grit * 0.12)[..., None]; n = normal(-blur(holes, 0.8) * 0.00004 - line * 0.000012 + cl * 0.00002, mx, my); return c, n, np.clip(0.385 - holes * 0.12 - line * 0.05, 0, 1), k
def black(h, w, mx, my): k = 2; f = cloud(h * k, w * k, 3, 151, 2); n = normal(f * 0.00001, mx, my); return np.repeat((0.80 * np.exp(f * 0.05))[..., None], 3, -1), n, np.full(f.shape, 0.20), k
def metal(h, w, mx, my): k = 2; f = soft(h * k, w * k, 60, 0.7, 161); n = normal(f * 0.0000022, mx, my); return np.repeat((0.82 * np.exp(f * 0.03))[..., None], 3, -1), n, np.clip(0.55 + 0.34 + f * 0.012, 0.56, 1), k
def leather(h, w, mx, my):
    """bonded leather and leatherette: a pebbled grain"""
    k = 2; h2, w2 = h * k, w * k; a = np.abs(soft(h2, w2, 4.2, 4.2, 171)); b = np.abs(soft(h2, w2, 6.5, 6.5, 172)); H = np.minimum(step(a, 0, 0.55), step(b, 0, 0.5)); n = normal(blur(H, 1.0) * 0.00016, mx, my); w1 = cloud(h2, w2, 90, 173, 3); return np.repeat((0.78 * (0.72 + 0.28 * H) * np.exp(w1 * 0.05))[..., None], 3, -1), n, np.clip(0.17 + 0.05 * H + w1 * 0.01, 0, 0.4), k
def cane(h, w, mx, my):
    """wicker: round reeds (they run across) woven in front of one upright and behind the next, packed down close"""
    k = 2; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; NS, NR = 4, 24; g = rng(181); wv = soft(h2, w2, 30, 60, 182) * 0.06; u = (x + 0.5) / w2 * NS + soft(h2, 1, 60, 1, 183)[:, :1] * 0.03; v = (y + 0.5) / h2 * NR + wv; p = my / NR; r = p * 0.66; best = np.full((h2, w2), -9.0); who = np.zeros((h2, w2), int); off = np.zeros((h2, w2))
    fat = 1 + g.standard_normal(NR) * 0.05; tone = g.standard_normal(NR) * 0.10; lift = 0.0017
    for d in (-1, 0, 1):
        j = np.floor(v).astype(int) + d; f = (v - j - 0.5) * p; jj = j % NR; s = np.where(j % 2 == 0, 1.0, -1.0); q = np.cos(u * math.pi) * s; q = np.sign(q) * np.abs(q) ** 0.8; rr = r * fat[jj] * (1 + 0.10 * q); z = np.where(np.abs(f) < rr, np.sqrt(np.clip(1 - (f / rr) ** 2, 0, 1)) * rr * 0.80 + q * lift, -9); m = z > best; best = np.where(m, z, best); who = np.where(m, jj + 1, who); off = np.where(m, f / rr, off)
    X = (u - np.round(u)) / NS * mx; rs = 0.0026; zs = np.where(np.abs(X) < rs, np.sqrt(np.clip(1 - (X / rs) ** 2, 0, 1)) * rs * 0.75, -9); m = zs > best; best = np.where(m, zs, best); H = np.maximum(best, -0.0022); fib = soft(h2, w2, 0.9, 60, 184); fib2 = soft(h2, w2, 60, 0.9, 185); f = np.where(m, fib2, fib); T = np.where(m, -0.12, np.r_[0, tone][who]) + soft(h2, w2, 3, 70, 186) * 0.05
    n = normal(blur(H, 1.1) + f * 0.00002, mx, my); t = 0.80 * np.exp(T + f * 0.035); deep = np.clip(1 + (H - blur(H, 16)) * 260, 0.30, 1.08) * (0.55 + 0.45 * step(H, -0.0016, 0.0016)); red = np.clip(1.04 - deep, 0, 1); c = np.stack([t, t * (0.97 - red * 0.10), t * (0.90 - red * 0.22)], -1) * deep[..., None]; return c, n, np.where(m, 0.14, 0.24) * np.clip(deep, 0.3, 1), k
def under(h, w, mx, my): k = 2; H, T, _ = threads(h * k, w * k, 60, 60, 191, 0.8, 0.06, 0.3); n = normal(H * 0.0002, mx, my); return np.repeat((0.75 * np.exp(T * 0.05) * hollow(H * 0.0004, 5, 900))[..., None], 3, -1), n, np.full(H.shape, 0.02), k
def gloss(h, w, mx, my):
    """anything polished: a glazed pot, lacquer, hard plastic"""
    k = 1; f = cloud(h, w, 30, 201, 3); return np.repeat((0.86 * np.exp(f * 0.012))[..., None], 3, -1), normal(f * 0.0000018, mx, my), np.full(f.shape, 0.94 * 0.5), k
def veneer(h, w, mx, my):
    """light oak veneer under a sheet of glass"""
    k = 2; h2, w2 = h * k, w * k; a = soft(h2, w2, 170, 7, 211); b = soft(h2, w2, 60, 1.6, 212); c0 = soft(h2, w2, 24, 0.9, 213); big = soft(h2, w2, 260, 46, 214); q = 0.46 + a * 0.08 + b * 0.06 + big * 0.06; P = [hexc(z) for z in ('#e8dcc4', '#d8c3a0', '#c0a57c', '#9c7f58')]; c = np.stack([np.interp(q, (0.15, 0.45, 0.7, 1.0), [z[i] for z in P]) for i in range(3)], -1) * (1 - step(c0, 1.2, 2.4) * 0.22)[..., None]; f = cloud(h2, w2, 60, 215, 3); return c, normal(f * 0.0000016, mx, my), np.full(f.shape, 0.94 * 0.5), k

# ------------------------------------------------------------------ prints
def crumple(h, w, mx, my, seed, deep):
    """what ironed cotton looks like once it's been slept under: soft creases one way and another"""
    a = 1 - np.abs(np.clip(soft(h, w, 13, 46, seed), -1.4, 1.4)); b = 1 - np.abs(np.clip(soft(h, w, 40, 12, seed + 1), -1.4, 1.4)); return normal((np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2 * 0.8 + cloud(h, w, 9, seed + 2, 3) * 0.16) * deep, mx, my)
def picture(name, W, H, body, h, w):
    import base; return lin(np.asarray(Image.open(base.svg(name, W, H, body)).convert('RGB').resize((w, h), Image.LANCZOS)) / 255.0)
def rose(h, w, mx, my):
    """Nan's rose bedding: big red roses and their leaves on white"""
    import random
    W, H = 2000, 976; g = random.Random(7); d = ['<radialGradient id="p%d" cx="0.5" cy="0.95" r="1.0"><stop offset="0" stop-color="%s"/><stop offset="0.45" stop-color="%s"/><stop offset="0.86" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient>' % (i, *c) for i, c in enumerate([('#4a0007', '#a00a16', '#d9202c', '#ee5a5c'), ('#430006', '#920813', '#cc1a27', '#e8484e'), ('#3a0005', '#800510', '#b81220', '#dd3a42'), ('#300004', '#6a030c', '#9c0b18', '#cc2a34')])]
    d.append('<linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6e3a"/><stop offset="1" stop-color="#173c1d"/></linearGradient><path id="pt" d="M0 0C-.62 -.12 -.92 -.72 -.52 -.98C-.34 -1.08 -.16 -1.02 0 -1.05C.18 -1.02 .36 -1.09 .54 -.97C.92 -.7 .6 -.12 0 0Z"/><path id="lv" d="M0 0C-.34 -.2 -.42 -.62 0 -1.1C.42 -.62 .34 -.2 0 0Z"/>'); out = ['<rect width="%d" height="%d" fill="#f8f4f2"/>' % (W, H), '<defs>%s</defs>' % ''.join(d)]
    def one(x, y, R, a):
        o = ['<g transform="translate(%.1f %.1f) rotate(%.0f) scale(%.1f)">' % (x, y, a, R)]
        for k in (15, 98, 170, 262, 318)[:3 + int(R) % 3]: o.append('<g transform="rotate(%d) translate(0 -.72) rotate(%d)"><use href="#lv" fill="url(#lf)" transform="scale(.86)"/><path d="M0 0L0 -.86M0 -.25L-.17 -.42M0 -.25L.17 -.42M0 -.45L-.2 -.62M0 -.45L.2 -.62M0 -.63L-.13 -.76M0 -.63L.13 -.76" stroke="#7fa374" stroke-width=".018" fill="none"/></g>' % (k, (k % 3 - 1) * 22))
        for i, (n, s, off) in enumerate([(5, 0.98, 0), (5, 0.80, 36), (5, 0.63, 10), (4, 0.47, 40)]):
            for j in range(n): t = off + j * 360 / n + (j * 7 % 5 - 2) * 3; o.append('<g transform="rotate(%.0f) scale(%.3f)"><use href="#pt" transform="scale(1.05)" fill="#2c0004" opacity=".45"/><use href="#pt" fill="url(#p%d)" stroke="#ff9a96" stroke-opacity=".38" stroke-width=".016"/></g>' % (t, s * (1 + (j * 3 % 4 - 1.5) * 0.03), i))
        o.append('<circle r=".27" fill="#6a030c"/><path d="M.22 .02A.22 .22 0 1 1 .02 -.22A.18 .18 0 1 1 -.14 .1A.13 .13 0 1 0 .1 -.06A.09 .09 0 1 0 -.03 .06" fill="none" stroke="#c8222e" stroke-width=".055" stroke-linecap="round"/><path d="M.24 .05A.24 .24 0 0 1 -.2 .14" fill="none" stroke="#2c0004" stroke-width=".04"/><circle r=".045" fill="#2c0004"/></g>'); return ''.join(o)
    def put(x, y, R, f): return [f(x + ox, y + oy) for ox in (-W, 0, W) for oy in (-H, 0, H) if -R < x + ox < W + R and -R < y + oy < H + R]
    for i in range(52): x, y, s, a = g.random() * W, g.random() * H, 24 + g.random() * 24, g.random() * 360; out += put(x, y, 70, lambda X, Y: '<g transform="translate(%.0f %.0f) rotate(%.0f) scale(%.0f %.0f)"><use href="#pt" fill="#8a8080" opacity=".28" transform="translate(.12 .12)"/><use href="#pt" fill="url(#p%d)"/></g>' % (X, Y, a, s, s * 1.15, i % 3))
    for i, (x, y, R) in enumerate([(300, 250, 205), (930, 170, 160), (1530, 330, 232), (700, 690, 244), (1230, 760, 178), (1850, 790, 170), (170, 760, 140)]): out += put(x, y, R * 1.8, lambda X, Y: one(X, Y, R, i * 67))
    k = 2; c = picture('rose2', W, H, ''.join(out), h * k, w * k) * 0.93; f = soft(h * k, w * k, 0.8, 0.8, 221); return c * np.exp(f * 0.02)[..., None], crumple(h * k, w * k, mx, my, 222, 0.0011), np.full(f.shape, 0.05), k
def ditsy(h, w, mx, my):
    """little pink and grey flowers all over white: Nan's bedding at Sandy Bay"""
    import rooms; k = 2; c = lin(np.asarray(Image.open(rooms.floral()).convert('RGB').resize((w * k, h * k), Image.LANCZOS)) / 255.0) * 0.95; f = soft(h * k, w * k, 0.8, 0.8, 231); return c * np.exp(f * 0.02)[..., None], crumple(h * k, w * k, mx, my, 232, 0.0005), np.full(f.shape, 0.05), k
def check(h, w, mx, my):
    """a grey check woven on cream: one repeat of it"""
    k = 2; h2, w2 = h * k, w * k; nx = ny = 150; H, T, top = threads(h2, w2, nx, ny, 241, 0.94, 0.08, 0.4); y, x = np.mgrid[0:h2, 0:w2]; f = lambda q: ((np.abs(q - 0.30) < 0.095) * 0.62 + (np.abs(q - 0.80) < 0.025) * 0.34); s = np.where(top, f((x + 0.5) / w2), f((y + 0.5) / h2)); s = blur(s, 0.8); a, b = hexc('#eeece6'), hexc('#6e7076'); c = (a[None, None] * (1 - s[..., None]) + b[None, None] * s[..., None]) * np.exp(T * 0.05)[..., None]; p = mx / nx / 2; return c * hollow(H * p * 0.6, 4, 900)[..., None], normal(blur(H * p * 0.6, 0.7), mx, my), np.full(H.shape, 0.03), k
def polka(h, w, mx, my):
    """white dots printed on a pinky-red cotton tablecloth, 5 cm apart"""
    k = 4; h2, w2 = h * k, w * k; H, T, _ = threads(h2, w2, 104, 104, 401, 0.94, 0.07, 0.4); y, x = np.mgrid[0:h2, 0:w2]; X, Y = (x + 0.5) / w2 * 0.10, (y + 0.5) / h2 * 0.10; wob = soft(h2, w2, 9, 9, 402) * 0.00012
    r = np.floor(Y / 0.05); dx = (X - 0.0125 - r * 0.025 + 0.025) % 0.05 - 0.025; dy = Y % 0.05 - 0.025; s = np.clip((0.0072 + wob - np.hypot(dx, dy)) / 0.00022, 0, 1)[..., None]; c = hexc('#d8405e')[None, None] * (1 - s) + hexc('#fbf0f0')[None, None] * s; p = 0.10 / 104 / 2
    a, b = normal(blur(H * p * 0.6, 1.2), mx, my); u, v = crumple(h2, w2, mx, my, 403, 0.00022); return c * (np.exp(T * 0.035) * hollow(H * p * 0.6, 7, 800))[..., None], (a + u, b + v), np.full(H.shape, 0.05), k
def cordu(h, w, mx, my):
    """corduroy: soft round ribs running down, 5 of them across, the ground cloth in the grooves between"""
    k = 4; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; u = (x + 0.5) / w2 * 5 + soft(h2, w2, 60, 9, 411) * 0.025; f = np.abs(u % 1 * 2 - 1); rib = np.sqrt(np.clip(1 - (f / 0.90) ** 2.4, 0, 1)); fz = soft(h2, w2, 3.0, 0.9, 412) * 0.6 + soft(h2, w2, 1.0, 1.0, 413) * 0.4; way = cloud(h2, w2, 46, 414, 3)
    H = rib * 0.0017 + fz * 0.00009 * rib; g = rng(415).standard_normal(5)[np.floor(u).astype(int) % 5] * 0.02; return np.repeat((0.86 * (0.52 + 0.48 * rib ** 0.8) * np.exp(fz * 0.07 + way * 0.05 + g))[..., None], 3, -1), normal(blur(H, 1.4), mx, my), 0.04 + 0.03 * rib, k
def ticking(h, w, mx, my):
    """cotton: a fine plain weave, crumpled a little"""
    k = 2; h2, w2 = h * k, w * k; H, T, _ = threads(h2, w2, 160, 160, 251, 0.94, 0.07, 0.4); p = mx / 160 / 2; a, b = normal(blur(H * p * 0.6, 0.7), mx, my); u, v = crumple(h2, w2, mx, my, 252, 0.00040 * CRUMPLE); return np.repeat((0.95 * np.exp(T * 0.03) * hollow(H * p * 0.6, 4, 700))[..., None], 3, -1), (a + u, b + v), np.full(H.shape, 0.04), k

def ends(q, *A):
    """a piece that doesn't join on to itself down the page: its first and last q dots are like the ones next to them"""
    for a in A: a[:q] = a[q]; a[-q:] = a[-q - 1]
def hide(h, w, mx, my):
    """a leather sofa: soft, a fine pebbled grain, creased where it's been sat on year after year"""
    k = 2; h2, w2 = h * k, w * k; a = np.abs(soft(h2, w2, 2.6, 2.6, 301)); b = np.abs(soft(h2, w2, 4.0, 4.0, 302)); G_ = np.minimum(step(a, 0, 0.6), step(b, 0, 0.5)); line = lambda f, s: np.exp(-(np.abs(f) / s) ** 1.2); where = lambda sd: step(cloud(h2, w2, 90, sd, 2), -0.2, 1.3)
    cr = sum(line(soft(h2, w2, p, q, 310 + i * 3) + soft(h2, w2, 9, 9, 311 + i * 3) * 0.10, s) * where(312 + i * 3) * d for i, (p, q, s, d) in enumerate(((10, 120, 0.16, 0.55), (120, 10, 0.16, 0.40), (22, 90, 0.12, 0.8)))); cr = blur(cr, 2.2); body = cloud(h2, w2, 60, 330, 3)
    H = G_ * 0.000075 - np.clip(cr, 0, 1.4) * 0.00020 + body * 0.00020; n = normal(blur(H, 0.8), mx, my); t = 0.88 * (0.90 + 0.10 * G_) * np.exp(cloud(h2, w2, 130, 331, 3) * 0.022) * (1 - 0.05 * np.clip(cr, 0, 1.2)); red = np.clip(cr, 0, 1); return np.stack([t, t * (0.995 - red * 0.01), t * (0.985 - red * 0.03)], -1), n, np.clip(0.225 + 0.05 * G_ + body * 0.012 - 0.03 * red, 0, 0.44), k
def gather(h, w, mx, my):
    """the same leather where it's drawn up into a seam (at the top of it): soft folds running out from it"""
    k = 2; h2, w2 = h * k, w * k; Y = (np.mgrid[0:h2, 0:w2][0] + 0.5) / h2 * my; a = np.abs(soft(h2, w2, 2.6, 2.6, 341)); G_ = step(a, 0, 0.6); long_ = 0.5 + 0.5 * np.clip(soft(1, w2, 1, w2 / 22, 342), -1, 1); wob = soft(h2, w2, h2 / 4, w2 / 34, 343); f2 = soft(h2, w2, h2 / 2.4, w2 / 58, 344); fade = step(my - Y, 0.004, 0.045); F = (wob * 0.00190 * np.exp(-Y / (0.012 + 0.026 * long_)) + f2 * 0.00060 * np.exp(-Y / 0.010)) * fade
    H = F + G_ * 0.000075; n = normal(blur(H, 0.8), mx, my); d = np.clip(1 + (F - blur(F, 4, 46)) * 150, 0.72, 1.05); t = 0.88 * (0.90 + 0.10 * G_) * d * (1 - 0.16 * np.exp(-Y / 0.004)); red = np.clip(1 - d, 0, 1); n = [q.copy() for q in n]; ends(8, t, red, *n); return np.stack([t, t * (0.995 - red * 0.05), t * (0.985 - red * 0.14)], -1), n, np.clip(0.225 + 0.05 * G_ - red * 0.1, 0, 0.44), k
def rattan(h, w, mx, my):
    """garden furniture's: flat strips of it woven over and under in pairs, a line or two down each"""
    k = 2; h2, w2 = h * k, w * k; y, x = np.mgrid[0:h2, 0:w2]; NX, NY = 10, 20; u, v = (x + 0.5) / w2 * NX, (y + 0.5) / h2 * NY; i, j = np.floor(u).astype(int), np.floor(v).astype(int); fu, fv = u % 1 * 2 - 1, v % 1 * 2 - 1; g = rng(351); s = np.where((i + j) % 2 == 0, 1.0, -1.0); px_, py_ = mx / NX, my / NY; prof = lambda q, r: np.where(np.abs(q) < r, (1 - (np.abs(q) / r) ** 6), -3)
    ha = prof(fv, 0.86) * 0.0011 + s * 0.0010 * np.cos(fu * math.pi / 2); hb = prof(fu, 0.62) * 0.0011 - s * 0.0010 * np.cos(fv * math.pi / 2); top = ha >= hb; H = np.maximum(np.maximum(ha, hb), -0.0022); ln = np.where(top, np.cos(fv * math.pi * 3), np.cos(fu * math.pi * 3)) ** 8; H = H - ln * 0.00010; tone = np.where(top, g.standard_normal(NY)[j % NY], g.standard_normal(NX)[i % NX]) * 0.10; fib = np.where(top, soft(h2, w2, 0.9, 50, 352), soft(h2, w2, 50, 0.9, 353)); n = normal(blur(H, 1.2) + fib * 0.000012, mx, my); deep = np.clip(1 + (H - blur(H, 14)) * 330, 0.25, 1.06) * (0.4 + 0.6 * step(H, -0.0018, 0.0006)); return np.repeat((0.78 * np.exp(tone + fib * 0.03) * deep)[..., None], 3, -1), n, np.full(H.shape, 0.26), k
def fur(h, w, mx, my):
    """a dog's bed: long soft pile in clumps, lying every way"""
    k = 2; h2, w2 = h * k, w * k; ang = cloud(h2, w2, 60, 361, 2) * 1.6; y, x = np.mgrid[0:h2, 0:w2].astype('f4'); a = soft(h2, w2, 1.1, 1.1, 362); s = a.copy()
    for q in range(1, 9): s += map_coordinates(a, [(y + np.sin(ang) * q * 2.6) % h2, (x + np.cos(ang) * q * 2.6) % w2], order=1, mode='grid-wrap') + map_coordinates(a, [(y - np.sin(ang) * q * 2.6) % h2, (x - np.cos(ang) * q * 2.6) % w2], order=1, mode='grid-wrap')
    s = (s - s.mean()) / s.std(); c = cloud(h2, w2, 22, 363, 3); H = c * 0.0022 + s * 0.00022; n = normal(blur(H, 0.8), mx, my); t = 0.74 * np.exp(c * 0.13 + s * 0.085) * hollow(c * 0.0022, 26, 120); return np.repeat(t[..., None], 3, -1), n, np.full(H.shape, 0.03), k
def satin(h, w, mx, my):
    """a satin runner: a fine twill with a sheen, crushed a little"""
    k = 2; h2, w2 = h * k, w * k; a = soft(h2, w2, 3.2, 26, 371); b = soft(h2, w2, 1.0, 12, 372); c = cloud(h2, w2, 26, 373, 2, ax=0.35); H = a * 0.000035 + b * 0.000012 + c * 0.00040; n = normal(H, mx, my); return np.repeat((0.78 * np.exp(a * 0.03 + b * 0.025 + c * 0.05))[..., None], 3, -1), n, np.clip(0.27 + a * 0.012 + c * 0.03, 0.1, 0.44), k
def woven(h, w, mx, my):
    """a flat-woven cotton rug: fat ribs across, thick soft yarn"""
    k = 2; h2, w2 = h * k, w * k; NY, NX = 32, 44; y, x = np.mgrid[0:h2, 0:w2]; u = (x + 0.5) / w2 * NX + soft(h2, w2, 30, 12, 381) * 0.08; v = (y + 0.5) / h2 * NY + soft(h2, w2, 7, 40, 382) * 0.07; i, j = np.floor(u).astype(int), np.floor(v).astype(int); fv = v % 1 * 2 - 1; s = np.where(j % 2 == 0, 1.0, -1.0); up = np.cos((u + (j % 2)) * math.pi); H = np.sqrt(np.clip(1 - (fv / 0.99) ** 2, 0, 1)) * 0.0019 + np.abs(up) ** 0.7 * 0.0011; tw = np.sin((fv * 0.8 + u * 1.6) * math.pi * 2); fz = soft(h2, w2, 0.9, 0.9, 383); H = blur(H + tw * 0.00016, 1.3) + fz * 0.00003; g = rng(384); tone = g.standard_normal(NY)[j % NY] * 0.035; n = normal(H, mx, my); t = 0.86 * np.exp(tone + fz * 0.05 + tw * 0.02 + cloud(h2, w2, 80, 385, 2) * 0.03); return np.stack([t, t * 0.993, t * 0.97], -1) * hollow(H, 9, 300)[..., None], n, np.full(H.shape, 0.02), k
def teddy(h, w, mx, my):
    """the label on the dog's bed"""
    k = 2; b = f'<rect width="500" height="173" fill="#f3ead6"/><rect x="12" y="12" width="476" height="149" rx="14" fill="none" stroke="#8a5a2c" stroke-width="6" stroke-dasharray="18 10"/><text x="210" y="120" font-size="110" font-family="Fredoka" font-weight="700" text-anchor="middle" fill="#5a3a1c">Teddy</text><g transform="translate(420 92)" fill="#5a3a1c"><ellipse rx="22" ry="18" cy="14"/><circle cx="-24" cy="-10" r="9"/><circle cx="-8" cy="-24" r="9"/><circle cx="10" cy="-24" r="9"/><circle cx="25" cy="-10" r="9"/></g>'; c = picture('teddy2', 500, 173, b, h * k, w * k) * 0.95; H, _, _ = threads(h * k, w * k, 110, 38, 391, 0.94, 0.05, 0.4); return c * hollow(H * 0.0002, 4, 700)[..., None], normal(H * 0.00016, mx, my), np.full(H.shape, 0.05), k
def kilim(h, w, mx, my):
    """the yellow bedroom's rug: cream, gold diamonds woven into it, their edges stepping from thread to thread"""
    c, n, g, k = woven(h, w, mx, my); h2, w2 = h * k, w * k; NY, NX = 72, 98; y, x = np.mgrid[0:h2, 0:w2]; v = (y + 0.5) / h2 * NY; u = (x + 0.5) / w2 * NX; X = (np.floor(u / 2 + 0.5) * 2 / NX) % 1; Y = ((np.floor(v / 2) * 2 + 1) / NY) % 1; d = np.abs(X - 0.5) + np.abs(Y - 0.5); fv = v % 1 * 2 - 1; up = np.cos((u + (np.floor(v).astype(int) % 2)) * math.pi)
    H = np.sqrt(np.clip(1 - (fv / 0.99) ** 2, 0, 1)) * 0.0019 + np.abs(up) ** 0.7 * 0.0011; tw = np.sin((fv * 0.8 + u * 1.6) * math.pi * 2); fz = soft(h2, w2, 0.9, 0.9, 398); H = blur(H + tw * 0.00016, 1.2) + fz * 0.00003; g_ = rng(399); tone = g_.standard_normal(NY)[np.floor(v).astype(int) % NY] * 0.035; m1 = np.exp(-(np.maximum(0, np.abs(d - 0.36) - 0.022) / 0.004) ** 2)[..., None]; m2 = (d < 0.11)[..., None] * 1.0; base = hexc('#f6eed6') * (1 - m1) + hexc('#e2c987') * m1; base = base * (1 - m2) + hexc('#d9b765') * m2; e = np.exp(tone + fz * 0.05 + tw * 0.02 + cloud(h2, w2, 80, 397, 2) * 0.03) * 0.97
    return base * (e * hollow(H, 9, 300))[..., None], normal(H, mx, my), np.full(H.shape, 0.02), k
def waffle(h, w, mx, my):
    """a waffle-weave blanket: little square dips between raised threads"""
    k = 2; h2, w2 = h * k, w * k; N = 7; y, x = np.mgrid[0:h2, 0:w2]; u = (x + 0.5) / w2 * N + soft(h2, w2, 30, 30, 401) * 0.05; v = (y + 0.5) / h2 * N + soft(h2, w2, 30, 30, 402) * 0.05; a, b = np.abs(u % 1 - 0.5) * 2, np.abs(v % 1 - 0.5) * 2; H = np.maximum(a, b) ** 1.6 * 0.0026; T = np.sin(u * 7 * math.pi * 2) * 0.5 * (a > b) + np.sin(v * 7 * math.pi * 2) * 0.5 * (b >= a); fz = soft(h2, w2, 0.9, 0.9, 403); H = blur(H, 2) + T * 0.00012 + fz * 0.00004; n = normal(H, mx, my); t = 0.86 * np.exp(fz * 0.05 + T * 0.03); return np.stack([t, t * 0.992, t * 0.965], -1) * np.clip(hollow(H, 16, 200), 0.45, 1.1)[..., None], n, np.full(H.shape, 0.02), k

def make(names=None, SHEET='softsheet'):
    global CRUMPLE; AT, PAGE, TALL = SHEETS[SHEET]; CRUMPLE = 0.55 if SHEET == 'sandsheet' else 1.0      # (Sandy Bay's sheets have been ironed)
    fc, fn, fj = os.path.join(WORK, 'out', SHEET + '_c.png'), os.path.join(WORK, 'out', SHEET + '_n.png'), os.path.join(WORK, SHEET + '.json'); C, N = np.full((TALL, PAGE, 3), 128, 'u1'), np.full((TALL, PAGE, 3), (128, 128, 20), 'u1'); J = json.load(open(fj)) if os.path.exists(fj) else {}
    for f, A in ((fc, C), (fn, N)):
        if os.path.exists(f): o = np.array(Image.open(f).convert('RGB'))[:TALL]; A[:len(o)] = o
    for nm in names or AT:
        X, Y, W, H, mx, my = AT[nm]; w, h = W - 2 * G, H - 2 * G; c, (nx, ny), g, k = globals()[nm](h, w, mx, my); c = shrink(c, k); nx, ny = shrink(nx, k), shrink(ny, k); g = shrink(np.broadcast_to(g, (h * k, w * k)), k); c = gam(np.clip(c, 0, 1)); n = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, np.clip(g, 0, 1)], -1); pad = lambda a: np.pad(a, ((G, G), (G, G), (0, 0)), 'wrap') if nm not in ('gather',) else np.pad(np.pad(a, ((0, 0), (G, G), (0, 0)), 'wrap'), ((G, G), (0, 0), (0, 0)), 'edge'); C[Y:Y + H, X:X + W] = np.round(pad(c) * 255); N[Y:Y + H, X:X + W] = np.round(np.clip(pad(n), 0, 1) * 255); J[nm] = dict(m=[mx, my], mean=[round(float(v), 4) for v in lin(c).mean((0, 1))]); print('[sheet]', nm, J[nm]['mean'], flush=True)
    J = {nm: dict(q, at=[(AT[nm][0] + G) / PAGE, (AT[nm][1] + G) / TALL, (AT[nm][2] - 2 * G) / PAGE, (AT[nm][3] - 2 * G) / TALL]) for nm, q in J.items() if nm in AT}
    Image.fromarray(C).save(fc); Image.fromarray(N).save(fn); json.dump(J, open(fj, 'w'))
if __name__ == '__main__': a = sys.argv[1:]; sand = a[:1] == ['sandsheet']; make(a[1:] if sand else a, 'sandsheet' if sand else 'softsheet')      # (python softsheet.py sandsheet [names]: Sandy Bay's)
