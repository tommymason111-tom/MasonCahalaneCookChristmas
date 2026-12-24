# THE PARK'S SURFACES, painted by code: each one a seamless square tile (its colours, its bumps, its shine) for tools/park/pack.py
#   python tiles.py [name...]      (needs numpy scipy pillow)  -> work/<name>_c.png, work/<name>_n.png (2048 worked, 1024 kept)
# A maker gives back: colour (0..1, as you'd see it), height (metres), gloss (0..1). Row 0 is the top of the picture (up the wall).
import os, sys, json, zlib
import numpy as np
from PIL import Image
from scipy import ndimage as ND
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('PARK_WORK') or os.path.join(HERE, 'work'); T = json.load(open(os.path.join(HERE, 'layers.json'))); M = {t['n']: t['m'] for t in T}
S = 2048; OUT = 1024; yy, xx = np.mgrid[0:S, 0:S].astype('f4'); fx = np.minimum(np.arange(S), S - np.arange(S)).astype('f4'); FR = np.hypot(*np.meshgrid(fx, fx))
R = np.random.default_rng(1)
def seed(n): global R; R = np.random.default_rng(zlib.crc32(n.encode()))
def norm(a): a = a - a.mean(); return (a / (a.std() + 1e-9)).astype('f4')
def noise(lo, hi, beta=1.0, sx=1.0, sy=1.0):
    """seamless noise: from lo to hi waves across the tile, the finer ones weaker; sx, sy stretch it. mean 0, spread 1"""
    f = np.fft.rfft2(R.standard_normal((S, S)).astype('f4')); u = np.fft.rfftfreq(S, 1 / S) * sx; v = np.fft.fftfreq(S, 1 / S)[:, None] * sy; r = np.hypot(u, v); r[0, 0] = 1e9
    return norm(np.fft.irfft2(f * np.where((r >= lo) & (r <= hi), r ** -beta, 0), s=(S, S)))
blur = lambda a, s: ND.gaussian_filter(a, s, mode='wrap')
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a + 1e-12), 0, 1))
def col(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], 'f4')
def mix(a, b, t): t = np.asarray(t)[..., None] if np.shape(t) == (S, S) else t; return a * (1 - t) + b * t
def ramp(t, stops):
    t = np.clip(t, 0, 1); return np.stack([np.interp(t, [s[0] for s in stops], [col(s[1])[k] for s in stops]) for k in range(3)], -1).astype('f4')
def full(h): return np.broadcast_to(col(h), (S, S, 3)).astype('f4').copy()
def cells(n, k=2, jitter=None):
    p = R.random((n, 2)) * S if jitter is None else jitter; q = np.concatenate([p + [a * S, b * S] for a in (-1, 0, 1) for b in (-1, 0, 1)]); keep = np.all((q > -S * .15) & (q < S * 1.15), 1); ids = np.tile(np.arange(len(p)), 9)[keep]; t = cKDTree(q[keep]); d, i = t.query(np.stack([yy.ravel(), xx.ravel()], 1), k=k, workers=2)
    return d.reshape(S, S, k).astype('f4'), ids[i].reshape(S, S, k), p
def cavity(c, h, r, k): """the hollows a little darker, the tops a little lighter"""; d = (h - blur(h, r)); d = d / (np.abs(d).mean() * 3 + 1e-9); return c * (1 + k * np.clip(d, -1, 1))[..., None]
def level(c, r=S / 5, k=0.8): """big light and dark patches taken out, so a repeat doesn't show"""; b = np.stack([blur(c[..., i], r) for i in range(3)], -1); return np.clip(c * (1 + k * (c.mean((0, 1)) / np.maximum(b, 1e-3) - 1)), 0, 1)
def strokes(n, length, width, lean, cols, heights, curve=0.0, steps=26, pts=None):
    """blades and leaves laid over one another: n of them, each a tapering streak of its own colour, the higher over the lower"""
    a = R.random(n) * 2 * np.pi if lean is None else lean(n); L = length * R.uniform(.6, 1.3, n); p = R.random((n, 2)) * S if pts is None else pts; hs = heights(n); order = np.argsort(hs); t = np.linspace(0, 1, steps); H = np.zeros((S, S), 'f4'); C = np.zeros((S, S, 3), 'f4'); W = max(1, int(np.ceil(width))); off = np.linspace(-1, 1, max(2, W * 2))
    bend = R.normal(0, curve, n)
    for chunk in np.array_split(order, max(1, n // 6000)):
        aa = a[chunk][:, None] + bend[chunk][:, None] * t; dx = np.cos(aa) * L[chunk][:, None] / steps; dy = np.sin(aa) * L[chunk][:, None] / steps; X = p[chunk, 1][:, None] + np.cumsum(dx, 1); Y = p[chunk, 0][:, None] + np.cumsum(dy, 1); w = width * np.sin(np.pi * np.clip(t * .8 + .16, 0, 1)) ** .7
        PX = X[..., None] - np.sin(aa)[..., None] * off * w[None, :, None]; PY = Y[..., None] + np.cos(aa)[..., None] * off * w[None, :, None]; ix = np.round(PX).astype(int) % S; iy = np.round(PY).astype(int) % S; hh = (hs[chunk][:, None, None] * (.35 + .65 * t[None, :, None]) + .0 * off); vein = 1 - .16 * np.exp(-(off * 4) ** 2) + .1 * off; c = cols[chunk][:, None, None, :] * (.72 + .4 * t[None, :, None, None]) * vein[None, None, :, None]
        H[iy, ix] = np.broadcast_to(hh, ix.shape); C[iy, ix] = np.broadcast_to(c, ix.shape + (3,))
    return C, H
def bricks(w, h, off, gap, wob=0.0, rnd=6.0):
    """courses w by h dots with a mortar gap: how far inside its brick each dot is, which brick, where in it"""
    X = xx + (noise(3, 40, 1) * wob if wob else 0); Y = yy + (noise(3, 40, 1) * wob if wob else 0); r = np.floor(Y / h).astype(int); sh = (r * off * w) % (S + 1e-6); u = (X + sh) % S; c = np.floor(u / w).astype(int); lx = u - c * w; ly = Y - r * h
    dx = np.minimum(lx, w - lx) - gap / 2; dy = np.minimum(ly, h - ly) - gap / 2; q = np.maximum(rnd - dx, 0); s = np.maximum(rnd - dy, 0); d = np.where((dx > rnd) | (dy > rnd), np.minimum(dx, dy), rnd - np.hypot(q, s)); n = int(round(S / w)); return d.astype('f4'), (r % int(round(S / h))) * n + c % n, lx / w, ly / h
def each(ids, a, b): return R.uniform(a, b, ids.max() + 1).astype('f4')[ids]
def px(m, n): return m / M[n] * S      # (metres -> dots)

# ---------------------------------------------------------------- the ground (lawn, tarmac, paving, kerb and sand are first goes: tools/surf's are used where there are any)
def lawn():
    n = 150000; g = R.random((n, 1)); c = mix(col('4c7a2c'), col('86ab4e'), g) * R.uniform(.82, 1.14, (n, 1)); dead = R.random(n) < .05; c[dead] = col('b3a96c') * R.uniform(.8, 1.05, (dead.sum(), 1)); C, H = strokes(n, px(.034, 'lawn'), 1.5, None, c.astype('f4'), lambda n: R.random(n) * .02, .8, 24); b = H == 0; C[b] = col('3a4a22'); return level(cavity(C, H, 6, .25)), blur(H, .7) * .5, np.full((S, S), .1)
def rough():
    n = 90000; g = R.random((n, 1)); c = mix(col('5c7434'), col('9aa45a'), g) * R.uniform(.78, 1.14, (n, 1)); dead = R.random(n) < .22; c[dead] = col('b9a76d') * R.uniform(.75, 1.08, (dead.sum(), 1)); C, H = strokes(n, px(.13, 'rough'), 2.1, lambda n: R.normal(-1.2, .9, n), c.astype('f4'), lambda n: R.random(n) * .06, 1.1, 60); b = H == 0; C[b] = col('3c3f20'); return level(cavity(C, H, 9, .35)), blur(H, .8) * .4, np.full((S, S), .08)
def sand():
    h = noise(4, 60, 1.4) * .006 + noise(200, 1000, .3) * .0006; g = noise(300, 1024, 0); c = full('d3bd93') * (1 + .045 * g + .05 * noise(3, 50, 1.2))[..., None]; bits = sm(3.1, 3.5, noise(200, 700, .2)); c = mix(c, col('f1ead8'), bits * .7); return level(cavity(c, h, 20, .06)), h, np.full((S, S), .05)
def mud():
    h = noise(2, 200, 1.5) * .008; wet = sm(-.2, -1.4, h / .008); c = mix(full('6d5a42') * (1 + .1 * noise(4, 400, .8))[..., None], col('40352a'), wet * .75); d, i, _ = cells(5000); st = sm(px(.008, 'mud'), px(.004, 'mud'), d[..., 0]) * (each(i[..., 0], 0, 1) > .7); c = mix(c, col('93866f'), st * .8); return level(cavity(c, h, 12, .14)), blur(h + st * .003, .8), wet * .85
def gravel():
    d, i, p = cells(26000); e = d[..., 1] - d[..., 0]; r = sm(0, 9, e); h = (r * each(i[..., 0], .5, 1.2)) * .007; pal = np.array([col(c) for c in ('b7a88d', '9a8d78', 'cdbfa4', '8d857a', 'a98f6d', 'd9d0bf', '77706a')]); c = pal[R.integers(0, len(pal), i.max() + 1)][i[..., 0]] * each(i[..., 0], .8, 1.1)[..., None] * (.4 + .6 * sm(0, 6, e))[..., None]; c *= (1 + .06 * noise(200, 1024, 0))[..., None]; return level(np.clip(c, 0, 1)), blur(h, 1.2), np.full((S, S), .15)
def tarmac():
    d, i, p = cells(120000); e = d[..., 1] - d[..., 0]; t = each(i[..., 0], 0, 1); up = sm(0, 3.5, e) * (.4 + .6 * t); c = ramp(t, [(0, '35363a'), (.6, '4a4b4f'), (.9, '66666a'), (1, '8f8c86')]) * (.62 + .38 * sm(0, 3, e))[..., None]; c = mix(c, col('303135'), .35 + .12 * np.clip(noise(3, 40, 1), -1, 1)); return level(np.clip(c * 1.02, 0, 1)), blur(up, .8) * .0035, .2 + .18 * up
def paving():      # (herringbone: 200 x 100 concrete blocks, some orange, some buff, some grey-green, gritty, each a little out of true, moss in the joints. The tint it's laid with is the average one's colour)
    w = S / 24; wx = noise(6, 60, 1.0) * 1.5; wy = noise(6, 60, 1.0) * 1.5; ax, ay = (xx + wx) % S, (yy + wy) % S; X, Y = np.floor(ax / w).astype(int), np.floor(ay / w).astype(int); k = (X - Y) % 4; lx, ly = ax / w - X, ay / w - Y
    ox = np.where(k == 1, X - 1, X) % 24; oy = np.where(k == 2, Y - 1, Y) % 24; i = oy * 24 + ox + 576 * (k > 1); u = np.where(k == 1, lx + 1, lx); v = np.where(k == 2, ly + 1, ly)      # (which block, and where in it)
    gap, rnd = 4.5 + each(i, -1.2, 1.8) + noise(20, 120, .8) * .6, 9.0; W_, H_ = np.where(k < 2, 2, 1) * w, np.where(k < 2, 1, 2) * w; dx = np.minimum(u * w, W_ - u * w) - gap / 2; dy = np.minimum(v * w, H_ - v * w) - gap / 2; d = np.where((dx > rnd) | (dy > rnd), np.minimum(dx, dy), rnd - np.hypot(np.maximum(rnd - dx, 0), np.maximum(rnd - dy, 0))).astype('f4')
    pal = np.array([col(c) for c in ('a48f82', 'a08e84', 'a99589', '98928a', '8f8e86', 'a0968a', '969089', 'a29185', 'a7978a', '8c8b84', 'a38b7b', '9c9086')]); c = pal[R.integers(0, len(pal), 1152)][i] * each(i, .88, 1.09)[..., None]; c = mix(c, col('6f6a5c'), np.clip(noise(4, 40, .9) * .15 + .05, 0, .4))      # (each its own colour; bigger, dirtier patches over them)
    g1, g2, g3 = noise(90, 420, .15), noise(200, 1000, .05), noise(300, 1024, 0); c = c * (1 + .075 * g1 + .07 * g2)[..., None]; pit = sm(1.35, 2.3, g1); c = mix(c, c * .6, pit * .7); c = mix(c, col('e2dccf'), sm(1.75, 2.5, g2) * .62); c = mix(c, col('4a443b'), sm(1.95, 2.7, g3) * .55)      # (its grit: pits, pale stones and dark ones)
    chip = sm(1.2, 2.2, noise(30, 160, .5)); edge = sm(13, 1, d); c = c * (1 - .16 * edge)[..., None]; c = mix(c, c * 1.16, chip * edge * .8); moss = np.clip(noise(3, 30, 1.0) * .45 + .3, 0, 1); joint = mix(full('5b5246'), col('575a40'), .7 * moss * sm(-.8, 1.2, noise(60, 400, .4))) * (1 + .12 * g2)[..., None]; c = mix(c, joint, sm(2.4, -1.4, d) * .93)
    c = mix(c, col('6a6b52'), sm(8, 0, d) * moss * .22); h = sm(-2, 11, d) * .0042 + each(i, 0, .0011) - pit * .0007 - chip * edge * .0008 + g2 * .00034 + g1 * .0003; c = level(cavity(c, h, 7, .1)); return c * (col('968e85') / c.mean((0, 1))), h, .05 * sm(0, 6, d)
def slabs():
    w = S / 4; d, i, lx, ly = bricks(w, w, 0, 11, .4, 5); riv = noise(3, 60, 1.4); hh = sm(-2, 10, d) * .008 + riv * .0009 * sm(0, 14, d) + noise(200, 900, .3) * .0002; c = ramp(.5 + .16 * noise(4, 200, .9), [(0, '9c9384'), (.5, 'b9ae9b'), (1, 'd0c7b6')]) * each(i, .93, 1.06)[..., None] * (1 + .04 * noise(200, 1024, .1))[..., None]; c = mix(c, col('6f685b'), sm(2, -2, d) * .85); return level(cavity(c, hh, 9, .07)), hh, .1 * sm(0, 6, d)
def kerb():
    w = S / 2; d, i, lx, ly = bricks(w, S, 0, 9, .3, 5); d = np.minimum(lx * w, (1 - lx) * w) - 4.5; c = full('b3aea4') * (1 + .05 * noise(3, 100, 1) + .07 * noise(200, 1024, .1))[..., None] * each(i, .95, 1.05)[..., None]; pit = sm(2.2, 2.8, noise(150, 600, .3)); c = mix(c, col('79746b'), pit * .5); c = mix(c, col('6a665f'), sm(2, -2, d) * .8); h = sm(-2, 8, d) * .006 - pit * .0012 + noise(100, 900, .5) * .0004; return level(c), h, np.full((S, S), .05)
def paint():      # (what's painted on the road, on a piece of that same road, so it fades into it far off. 2.5 m square: along the bottom half metre a double yellow line, the kerb below it; above that a white 5 in an oval, its top to the right)
    a = np.asarray(Image.open(f'{WORK}/tarmac_c.png').convert('RGB').resize((S, S), Image.LANCZOS)).astype('f4') / 255; b = np.asarray(Image.open(f'{WORK}/tarmac_n.png').convert('RGB').resize((S, S), Image.LANCZOS)).astype('f4') / 255; lin = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055)
    g = a.mean(-1, keepdims=True); road = lin(a); road = road * next(t['mean'] for t in T if t['n'] == 'tarmac') / road.mean(); m = 2.5; u = xx / S * m; v = (S - yy) / S * m; soft = .004
    band = lambda c, w: sm(w / 2 + soft, w / 2 - soft, np.abs(v - c)); yellow = np.maximum(band(.13, .078), band(.31, .078)); ox, oy = (u - 1.25) / 1.12, (v - 1.5) / .8; q = np.hypot(ox, oy); ring = sm(1.0, .992, q) * sm(.868, .876, q)
    f = Image.new('L', (S, S)); from PIL import ImageDraw, ImageFont; D = ImageDraw.Draw(f); F = ImageFont.truetype('LiberationSans-Bold.ttf' if os.path.exists('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') else 'DejaVuSans-Bold.ttf', int(S * .3)); x0, y0, x1, y1 = D.textbbox((0, 0), '5', font=F); t = Image.new('L', (x1 - x0, y1 - y0)); ImageDraw.Draw(t).text((-x0, -y0), '5', font=F, fill=255)
    pw, ph = int(.62 / m * S), int(1.02 / m * S); t = t.resize((pw, ph), Image.LANCZOS).rotate(-90, expand=True); f.paste(t, (int(1.25 / m * S - t.width / 2), int(S - 1.5 / m * S - t.height / 2))); white = np.maximum(ring, np.asarray(f).astype('f4') / 255)
    worn = np.clip(1.02 - .5 * sm(.9, 2.6, noise(60, 700, .35)) - .16 * sm(.4, 2, noise(4, 40, 1)) - .35 * sm(.62, .2, g[..., 0] / g.mean() * .55), 0, 1); dirt = 1 - .1 * np.clip(noise(3, 60, 1), -1, 1.5); y_, w_ = lin(col('deb94e')), lin(col('d9d8d2')); k = (np.maximum(yellow, white) * worn)[..., None]; c = road * (1 - k) + np.where((white > yellow)[..., None], w_, y_) * dirt[..., None] * k
    return gam(np.clip(c, 0, 1)), (b, k[..., 0]), None
def hedge():
    n = 16000; g = R.random((n, 1)); c = mix(col('2f5a22'), col('6f9a3c'), g ** 1.6) * R.uniform(.75, 1.15, (n, 1)); C, H = strokes(n, px(.036, 'hedge'), px(.0075, 'hedge'), None, c.astype('f4'), lambda n: R.random(n) * .05, .35, 44); b = H == 0; C[b] = col('14200d'); sh = sm(.0, .045, blur(H, 2)); C = C * (.42 + .62 * sh)[..., None]; return level(np.clip(C, 0, 1), k=.6), blur(H, 1.0) * .5, .5 * sm(.012, .03, H)
def water():
    h = noise(4, 90, 1.6, 1, 1.6) * .026; c = mix(full('5d7a7e'), col('7f9a9a'), np.clip(.5 + .22 * noise(8, 90, 1.2, 1, 1.6), 0, 1)); return level(c), h, np.full((S, S), 1.0)

# ---------------------------------------------------------------- the homes
def grain(n, k=1.0): return noise(6, 900, .7, .04, 1.0) * k
def timber():
    w = S / 18; b = np.floor(xx / w).astype(int); lx = xx / w - b; id_ = b % 18; ph = R.random(18) * S; g = noise(6, 700, .75, .035, 1.0); G = g[(yy + ph[id_]).astype(int) % S, xx.astype(int)]
    c = ramp(.5 + .2 * G, [(0, '6b4c33'), (.5, '94714f'), (1, 'b6946d')]) * R.uniform(.85, 1.12, 18).astype('f4')[id_][..., None]; h = lx * .009 + G * .0004; e = sm(.0, .06, lx) * sm(1.0, .985, lx); sh = sm(0, .16, lx); return np.clip(c * (.35 + .65 * sh)[..., None] * (.75 + .25 * e)[..., None], 0, 1), h, np.full((S, S), .06)
def lap():      # (nine boards, 20 cm of each showing, the bottom edge of each standing out over the one below; the wood's grain pressed into it)
    n = 9; w = S / n; r = np.floor(yy / w).astype(int); ly = yy / w - r; g = noise(5, 700, .8, 1.0, .03); g2 = noise(2, 20, 1, 1, .2); h = ly * .011 + g * .00022; h = np.where(ly > .965, .011 * (1 - (ly - .965) / .035 * .75), h); c = np.ones((S, S, 3), 'f4') * .95 * (1 + .012 * g + .008 * g2 + R.uniform(-.012, .012, n).astype('f4')[r % n])[..., None]
    sh = .52 + .48 * sm(0, .075, ly); lip = 1 - .36 * sm(.96, .985, ly); c = c * (sh * lip)[..., None] * (1 + .03 * sm(.7, .95, ly))[..., None]; return np.clip(c, 0, 1), h, np.full((S, S), .22) * sm(0, .1, ly)
def render():
    a = noise(60, 500, .5); b = noise(20, 160, .6); lump = np.clip(a * .6 + b * .5, -1.2, 2.2); h = lump * .0011 + noise(300, 1024, .2) * .0002; c = np.ones((S, S, 3), 'f4') * .93 * (1 + .012 * noise(2, 14, 1) + .01 * noise(60, 700, .3))[..., None]; return np.clip(cavity(c, h, 5, .06), 0, 1), h, np.full((S, S), .05)
def brick():      # (8 long, 24 high: 225 x 75; pale so its tint gives it its colour)
    d, i, lx, ly = bricks(S / 8, S / 24, .5, 11, 1.2, 5); c = np.ones((S, S, 3), 'f4') * .66 * each(i, .72, 1.2)[..., None] * (1 + .07 * noise(6, 200, .7) + .06 * noise(200, 1024, .1))[..., None]; hot = each(i, -1, 1); c *= 1 + hot[..., None] * np.array([.05, 0, -.05], 'f4'); spot = sm(2.0, 2.7, noise(60, 400, .4)); c = mix(c, c * .6, spot * .6)
    mo = sm(1.5, -2.5, d); m = np.ones((S, S, 3), 'f4') * np.array([.87, .85, .81], 'f4') * (1 + .06 * noise(100, 1024, .2))[..., None]; c = mix(c, m, mo); h = sm(-3, 5, d) * .006 + each(i, -1, 1) * .0009 * (1 - mo) + noise(60, 900, .5) * .0004; return np.clip(cavity(c, h, 7, .1), 0, 1), h, np.full((S, S), .05)
def stone():      # (split stone, laid dry in thin courses of all lengths)
    rows = []; y = 0
    while y < 1 - 1e-6: k = min(R.choice([.028, .036, .044, .055]), 1 - y); k = 1 - y if 1 - y - k < .025 else k; rows.append((y, k)); y += k
    ID = np.zeros((S, S), int); D = np.zeros((S, S), 'f4'); n = 0; wob = noise(4, 60, 1) * 2.2
    for y0, k in rows:
        a, b = int(round(y0 * S)), int(round((y0 + k) * S)); xs = [0]
        while xs[-1] < 1: xs.append(xs[-1] + R.uniform(.05, .17))
        xs = np.array(xs[:-1]) if len(xs) > 2 and 1 - xs[-2] < .04 else np.array(xs); xs = xs[xs < .97]; X = (xx[a:b] + wob[a:b] + R.random() * S) % S; e = np.append(xs, 1) * S; j = np.clip(np.searchsorted(e, X, 'right') - 1, 0, len(xs) - 1); lx = np.minimum(X - e[j], e[j + 1] - X); ly = np.minimum(yy[a:b] - a + wob[a:b] * .4, b - yy[a:b] - wob[a:b] * .4); D[a:b] = np.minimum(lx, ly); ID[a:b] = n + j; n += len(xs)
    f = noise(10, 300, 1.0); tilt = each(ID, -1, 1) * noise(3, 12, .8); h = sm(-1, 7, D) * (.012 + .008 * each(ID, 0, 1)) + (f * .0022 + tilt * .002) * sm(0, 8, D); c = np.ones((S, S, 3), 'f4') * .74 * each(ID, .7, 1.18)[..., None] * (1 + .09 * f + .05 * noise(200, 1024, .1))[..., None]; warm = each(ID, -1, 1); c *= 1 + warm[..., None] * np.array([.045, .01, -.04], 'f4'); c *= (.3 + .7 * sm(-1, 6, D))[..., None]; return np.clip(cavity(c, h, 10, .16), 0, 1), h, np.full((S, S), .08)
def tiles():      # (flat interlocking tiles, eight across, eight courses of 30 cm, each course half a tile along; every tile grooved down its middle so it looks like two)
    w = S / 8; r = np.floor(yy / w).astype(int); ly = yy / w - r; u = (xx + (r % 2) * w * .5) % S; c0 = np.floor(u / w).astype(int); lx = u / w - c0; i = (r % 8) * 8 + c0; tone = each(i, .89, 1.08); g = noise(120, 1024, .1); c = np.ones((S, S, 3), 'f4') * .72 * tone[..., None] * (1 + .055 * g + .06 * noise(3, 60, 1))[..., None]; c *= 1 + each(i, -1, 1)[..., None] * np.array([.018, 0, -.018], 'f4')
    ex = np.minimum(lx, 1 - lx) * w; mid = np.abs(lx - .5) * w; joint = sm(5, 1.5, ex); groove = sm(4, 1, mid) * .75; lichen = sm(1.9, 2.6, noise(8, 160, .8)) * sm(.1, .5, noise(60, 400, .3)); c = mix(c, col('b9bb9f') * 1.0, lichen * .35); sh = .36 + .64 * sm(0, .075, ly); c = c * (sh * (1 - .62 * np.maximum(joint, groove)) * (1 - .35 * sm(.965, .99, ly)))[..., None]
    h = ly * .018 - .006 * np.maximum(joint, groove) + g * .00025 + noise(4, 40, 1) * .0007; h = np.where(ly > .975, h - (ly - .975) / .025 * .016, h); return np.clip(c, 0, 1), h, np.full((S, S), .16)
def pantile():      # (pressed roll tiles: eight rolls across, eight courses of 30 cm; gritty)
    w = S / 8; r = np.floor(yy / w).astype(int); ly = yy / w - r; lx = xx / w - np.floor(xx / w); c0 = np.floor(xx / w).astype(int); i = (r % 8) * 8 + c0 % 8; roll = np.where(lx < .42, np.sin(lx / .42 * np.pi) ** .8, 0) * .03 + np.where(lx >= .42, -(1 - ((lx - .71) / .29) ** 2) * .005, 0); g = noise(150, 1024, .1); h = roll + ly * .016 + g * .00035; h = np.where(ly > .975, h - (ly - .975) / .025 * .014, h); c = np.ones((S, S, 3), 'f4') * .74 * each(i, .92, 1.07)[..., None] * (1 + .07 * g + .05 * noise(3, 60, 1))[..., None]
    edge = sm(.05, 0, np.abs(lx - .44)) * .4 + sm(.05, 0, np.minimum(lx, 1 - lx)) * .3; sh = .38 + .62 * sm(0, .08, ly + (roll - .01) * 1.2); c = c * (sh * (1 - edge) * (1 - .3 * sm(.965, .99, ly)))[..., None]; return np.clip(c, 0, 1), h, np.full((S, S), .18)
def deck():      # (twelve boards of 15 cm, lying along; fine grooves; a dark gap between)
    n = 12; w = S / n; r = np.floor(yy / w).astype(int); ly = yy / w - r; e = np.minimum(ly, 1 - ly) * w; g = noise(5, 600, .8, 1, .03); gr = .5 + .5 * np.cos(ly * 2 * np.pi * 15); gap = sm(5.5, 2.5, e); h = sm(2, 9, e) * .006 + gr * .0011 + g * .00015; c = np.ones((S, S, 3), 'f4') * .8 * R.uniform(.9, 1.08, n).astype('f4')[r % n][..., None] * (1 + .035 * g - .1 * (1 - gr))[..., None]; c *= (1 - .88 * gap)[..., None]; j = np.zeros((S, S), 'f4')
    for k in range(n): x0 = R.random() * S; dd = np.abs((xx - x0 + S / 2) % S - S / 2); j = np.maximum(j, sm(3.5, 1.5, dd) * (r % n == k))
    c *= (1 - .8 * j)[..., None]; return np.clip(c, 0, 1), h - j * .004, .1 * (1 - gap)
def upvc():
    c = np.ones((S, S, 3), 'f4') * .95 * (1 + .007 * noise(2, 14, 1, .25, 1.0) - .012 * np.clip(noise(3, 200, .8, .12, 1.0), 0, 3))[..., None]; return np.clip(c, 0, 1), noise(3, 40, 1) * .00004, np.full((S, S), .62)
def plain(): return np.ones((S, S, 3), 'f4'), np.zeros((S, S), 'f4'), np.zeros((S, S))

def save(n, c, h, g):
    if isinstance(h, tuple):      # (laid over another's bumps: those, half filled in under the paint)
        b, k = h; b = b.copy(); b[..., :2] = .5 + (b[..., :2] - .5) * (1 - .5 * k)[..., None]; small = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).resize((OUT, OUT), Image.BOX); small(c).save(f'{WORK}/{n}_c.png'); small(b).save(f'{WORK}/{n}_n.png'); return
    d = M[n] / S; k = 1.0; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * d); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * d); nx, ny = -gx * k, gy * k; l = np.sqrt(nx * nx + ny * ny + 1); N = np.stack([nx / l, ny / l], -1); half = lambda a: (a[0::2, 0::2] + a[1::2, 0::2] + a[0::2, 1::2] + a[1::2, 1::2]) / 4
    lin = lambda s: np.where(s <= .04045, s / 12.92, ((np.maximum(s, 0) + .055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055)
    C = gam(half(lin(np.clip(c, 0, 1)))); N = half(N); g = half(np.asarray(g, 'f4')); os.makedirs(WORK, exist_ok=True)
    Image.fromarray((np.clip(C, 0, 1) * 255 + .5).astype('u1')).save(f'{WORK}/{n}_c.png'); Image.fromarray((np.clip(np.dstack([N[..., 0] * .5 + .5, N[..., 1] * .5 + .5, np.clip(g, 0, 1) * .45]), 0, 1) * 255 + .5).astype('u1')).save(f'{WORK}/{n}_n.png')
if __name__ == '__main__':
    for n in sys.argv[1:] or [t['n'] for t in T if not t.get('flat')]: seed(n); save(n, *globals()[n]()); print(n, flush=True)
