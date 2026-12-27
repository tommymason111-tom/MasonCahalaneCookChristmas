# The Clatterjacks' one picture, painted by sums: colour, bumps (normal), and glow/roughness/metal. 1024 square, in strips that run right across and join up at the ends (kit.mjs STRIP says which is where).
#   python3 tools/foe/paint.py            writes assets/hero/foe_col.webp, foe_nrm.webp, foe_orm.webp
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
N = 1024; D = 560; rng = np.random.default_rng(5); ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'assets/hero')
col = np.zeros((N, N, 3), np.float32); hgt = np.zeros((N, N), np.float32); rough = np.full((N, N), .5, np.float32); metal = np.ones((N, N), np.float32); glow = np.zeros((N, N), np.float32)
S = dict(dark=(0, 256), paint=(256, 448), hazard=(448, 544), steel=(544, 624), edge=(624, 656), pedge=(656, 688), hose=(688, 752), glow=(752, 880), junk=(880, 1024))
def noise(h, w, fx, fy, seed, octs=4, k=.5):      # (soft lumps: joins up left to right, and top to bottom)
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a = 1; t = 0
    for i in range(octs):
        nx, ny = max(1, fx << i), max(1, fy << i); g = r.random((ny, nx)).astype(np.float32); y = np.arange(h) / h * ny; x = np.arange(w) / w * nx; y0 = y.astype(int); x0 = x.astype(int); u = (x - x0); v = (y - y0); u = u * u * (3 - 2 * u); v = (v * v * (3 - 2 * v))[:, None]; a00 = g[y0 % ny][:, x0 % nx]; a01 = g[y0 % ny][:, (x0 + 1) % nx]; a10 = g[(y0 + 1) % ny][:, x0 % nx]; a11 = g[(y0 + 1) % ny][:, (x0 + 1) % nx]; o += a * ((a00 * (1 - u) + a01 * u) * (1 - v) + (a10 * (1 - u) + a11 * u) * v); t += a; a *= k
    return o / t
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, k): return a + (b - a) * (k[..., None] if np.ndim(a) > np.ndim(k) or np.ndim(b) > np.ndim(k) else k)
def draw(h, fn, ss=2):      # lines and shapes, soft-edged, joined up left to right
    im = Image.new('L', (N * ss, h * ss), 0); d = ImageDraw.Draw(im)
    class W:
        def line(_, p, w=1, f=255):
            for ox in (-N, 0, N): d.line([((x + ox) * ss, y * ss) for x, y in p], fill=f, width=max(1, round(w * ss)))
        def rect(_, x0, y0, x1, y1, f=255, w=0, r=0):
            for ox in (-N, 0, N): d.rounded_rectangle([(x0 + ox) * ss, y0 * ss, (x1 + ox) * ss, y1 * ss], r * ss, fill=None if w else f, outline=f if w else None, width=max(1, round(w * ss)) if w else 0)
        def dot(_, x, y, r, f=255, w=0):
            for ox in (-N, 0, N): d.ellipse([(x + ox - r) * ss, (y - r) * ss, (x + ox + r) * ss, (y + r) * ss], fill=None if w else f, outline=f if w else None, width=max(1, round(w * ss)) if w else 0)
        def poly(_, p, f=255):
            for ox in (-N, 0, N): d.polygon([((x + ox) * ss, y * ss) for x, y in p], fill=f)
        def text(_, x, y, s, size, f=255):
            for ft in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
                try: F = ImageFont.truetype(ft, int(size * ss)); break
                except Exception: F = ImageFont.load_default(int(size * ss))
            d.text((x * ss, y * ss), s, fill=f, font=F)
    fn(W()); return np.asarray(im.resize((N, h), Image.LANCZOS), np.float32) / 255
def blur(a, r): return np.asarray(Image.fromarray((np.clip(np.tile(a, (1, 3)), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)[:, N:2 * N] / 255
def scratches(h, n, seed, lo=8, hi=70, tilt=.5):
    r = np.random.default_rng(seed)
    def f(W):
        for _ in range(n):
            x, y, l = r.random() * N, r.random() * h, r.uniform(lo, hi) * r.random(); a = r.normal(0, tilt) + (np.pi / 2 if r.random() < .25 else 0); W.line([(x, y), (x + np.cos(a) * l, y + np.sin(a) * l)], r.uniform(.5, 1.3), int(r.uniform(90, 255)))
    return draw(h, f)
def put(s, c, h, r, m, g=None):
    a, b = S[s]; col[a:b] = c; hgt[a:b] = h; rough[a:b] = r; metal[a:b] = m
    if g is not None: glow[a:b] = g

# ---- dark plate: gun-metal, panels, rivets, rub marks, oil
def plate(h, seed, base, boards, rivets):
    L = draw(h, boards); R = draw(h, rivets); n1 = noise(h, N, 8, 2, seed); n2 = noise(h, N, 64, 16, seed + 1); n3 = noise(h, N, 256, 64, seed + 2, 2); sc = scratches(h, 420, seed + 3); groove = L; hh = -groove * 1.0 + blur(R, 1.2) * 1.1 + n3 * .05 - sc * .10; near = blur(L, 3.2)
    rub = step(.60, .78, n2 * .65 + near * .55 + n1 * .18) * step(.02, .2, near); c = np.array(base, np.float32) * (.78 + .5 * n1 + .22 * (n3 - .5))[..., None]
    return L, R, n1, n2, n3, sc, hh, near, rub, c
def boards(W):
    W.line([(0, 84), (1024, 84)], 1.8); W.line([(0, 176), (1024, 176)], 1.8)
    for x in (0, 118, 262, 395, 540, 655, 812, 930): W.line([(x, 0), (x, 84)], 1.6)
    for x in (60, 210, 330, 470, 610, 742, 880): W.line([(x, 84), (x, 176)], 1.6)
    for x in (20, 160, 300, 452, 585, 700, 850, 975): W.line([(x, 176), (x, 256)], 1.6)
    for x, y, w, h in ((135, 20, 60, 34), (560, 18, 74, 40), (232, 104, 70, 46), (640, 110, 80, 36), (330, 196, 90, 34), (868, 198, 80, 40), (905, 104, 74, 44)): W.rect(x, y, x + w, y + h, 255, 1.5, 5)
    W.line([(395, 40), (470, 40), (500, 70), (540, 70)], 1.5); W.line([(742, 130), (800, 130), (820, 150), (880, 150)], 1.5); W.line([(20, 216), (90, 216), (110, 236), (160, 236)], 1.5)
    for x in range(420, 460, 7): W.line([(x, 106), (x + 10, 152)], 2.4)
    for x in range(770, 806, 7): W.line([(x, 22), (x, 62)], 2.6)
def rivets(W):
    for y0, y1, xs in ((0, 84, (0, 118, 262, 395, 540, 655, 812, 930, 1024)), (84, 176, (60, 210, 330, 470, 610, 742, 880, 1084)), (176, 256, (20, 160, 300, 452, 585, 700, 850, 975, 1044))):
        for a, b in zip(xs, xs[1:]):
            for x in (a + 8, b - 8):
                for y in (y0 + 8, y1 - 8): W.dot(x, y, 2.6)
            if b - a > 120:
                for y in (y0 + 8, y1 - 8): W.dot((a + b) / 2, y, 2.6)
L, R, n1, n2, n3, sc, hh, near, rub, c = plate(256, 11, (.115, .12, .13), boards, rivets); c = mix(c, np.array([.36, .36, .37], np.float32), np.clip(rub * .75 + sc * .55 + blur(R, .8) * .3, 0, 1)); oil = step(.58, .75, noise(256, N, 10, 3, 77)) * step(.35, .7, noise(256, N, 60, 6, 78)); rust = step(.62, .8, noise(256, N, 22, 6, 79) * .7 + near * .4); c = mix(c, np.array([.15, .065, .03], np.float32), rust * .65); c = c * (1 - .65 * L)[..., None] * (1 - .45 * oil)[..., None]
put('dark', c, hh, np.clip(.50 + .18 * (n2 - .5) - .16 * rub + .3 * rust - .27 * oil, .16, .95), np.clip(1 - .75 * rust - .3 * L, 0, 1))
# ---- old yellow digger paint, chipped to primer and bare metal along every edge, stencilled
def pboards(W):
    W.line([(0, 96), (1024, 96)], 1.8)
    for x in (0, 150, 318, 500, 640, 800, 930): W.line([(x, 0), (x, 96)], 1.6)
    for x in (70, 236, 410, 560, 726, 868): W.line([(x, 96), (x, 192)], 1.6)
    for x, y, w, h in ((172, 24, 80, 46), (660, 20, 90, 50), (430, 122, 90, 44), (90, 124, 70, 40)): W.rect(x, y, x + w, y + h, 255, 1.5, 6)
def privets(W):
    for y0, y1, xs in ((0, 96, (0, 150, 318, 500, 640, 800, 930, 1024)), (96, 192, (70, 236, 410, 560, 726, 868, 1094))):
        for a, b in zip(xs, xs[1:]):
            for x in (a + 9, b - 9):
                for y in (y0 + 9, y1 - 9): W.dot(x, y, 3)
def stencil(W):
# (no writing: half the parts are the other half turned round, and it'd be back to front on those. A roundel, bars, chevrons, a warning triangle: the same either way)
    W.dot(366, 46, 22, w=5); W.dot(366, 46, 8); [W.rect(806, y, 862, y + 6) for y in (32, 44, 56)]; [W.line([(590, y + 14), (618, y), (646, y + 14)], 6) for y in (118, 132, 146)]; W.dot(908, 144, 15, w=4); W.rect(905, 122, 911, 166); W.poly([(262, 162), (286, 120), (310, 162)]); W.poly([(276, 156), (286, 138), (296, 156)], 0); W.rect(436, 142, 476, 148)
L, R, n1, n2, n3, sc, hh, near, rub, c = plate(192, 31, (.62, .305, .016), pboards, privets); st = draw(192, stencil); c = mix(c, np.array([.05, .05, .05], np.float32), st * step(.38, .5, n2) * .85); fade = noise(192, N, 6, 2, 35); c = mix(c, np.array([.52, .33, .07], np.float32), fade * .3)
chip = step(.60, .635, n2 * .55 + noise(192, N, 128, 24, 36, 3) * .35 + near * .5 + sc * .18 - .03); prim = np.clip(blur(chip, 1.8) * 2.2, 0, 1) * (1 - chip); c = mix(c, np.array([.22, .075, .035], np.float32), prim * .8); bare = mix(np.array([.12, .115, .11], np.float32) * np.ones((192, N, 1), np.float32), np.array([.16, .06, .025], np.float32), step(.5, .7, noise(192, N, 40, 10, 37))); c = mix(c, bare, chip); grime = noise(192, N, 24, 2, 38); c = c * (1 - .5 * step(.5, .85, grime + near * .3))[..., None] * (1 - .6 * L)[..., None]
put('paint', c, hh - chip * .35, np.clip(.46 + .2 * (n2 - .5) + .14 * chip + .2 * grime * .5, .2, .95), np.clip(chip * .85, 0, 1))
# ---- black and yellow stripes
h = 96; x, y = np.meshgrid(np.arange(N), np.arange(h)); w = N / 16; sd = np.abs(((x + y) / w) % 1 - .5) * w; ye = step(w * .25 - .8, w * .25 + .8, sd); n1 = noise(h, N, 10, 2, 51); n2 = noise(h, N, 90, 10, 52); sc = scratches(h, 260, 53); c = mix(np.array([.022, .022, .024], np.float32) * np.ones((h, N, 1), np.float32), np.array([.66, .34, .015], np.float32), ye) * (.75 + .5 * n1)[..., None]; chip = step(.61, .65, n2 * .8 + sc * .2 + .06 * n1); c = mix(c, np.array([.19, .16, .14], np.float32), chip); lip = np.zeros((h, N), np.float32); lip[:3] = 1; lip[-3:] = 1
put('hazard', c * (1 - .5 * lip)[..., None], -chip * .4 - sc * .1 - lip, np.clip(.48 + .25 * n2 + .1 * chip, 0, 1), chip * .85)
# ---- bright turned steel, scored round, greasy
h = 80; ln = np.random.default_rng(61).random((h, 1)).astype(np.float32) * np.ones((1, N), np.float32); n1 = noise(h, N, 12, 2, 62); n2 = noise(h, N, 30, 60, 63); g = step(.52, .78, noise(h, N, 7, 3, 64)); c = np.array([.42, .41, .395], np.float32) * (.66 + .22 * ln + .3 * n1)[..., None]; c = mix(c, np.array([.10, .075, .045], np.float32), g * .72); put('steel', c, ln * .16 + n2 * .05, np.clip(.24 + .12 * ln + .16 * n1 + .1 * g, .1, 1), 1 - g * .35)
# ---- edges: the finish worn through to bright metal along the middle
for nm, base, m0, sd in (('edge', (.12, .122, .13), 1., 71), ('pedge', (.60, .30, .016), 0., 72)):
    h = 32; yy = np.abs((np.arange(h) + .5) / h * 2 - 1)[:, None]; n = noise(h, N, 70, 4, sd, 4, .6); long = noise(h, N, 14, 1, sd + 9, 3); wear = step(.0, .22, (.06 + .85 * n + .42 * long) - yy * 1.0 - .08); b = np.array(base, np.float32) * (.8 + .4 * n)[..., None]; bright = np.array([.37, .36, .345], np.float32) * (.75 + .4 * noise(h, N, 120, 8, sd + 5))[..., None]; c = mix(b, bright, wear * .92); put(nm, c, -wear * .25, .52 - .22 * wear, np.maximum(m0, wear))
# ---- rubber hose: ribs, a cloth weave, a worn printed line
h = 64; xx = np.arange(N); rib = (.5 + .5 * np.cos(xx / N * 2 * np.pi * 128))[None] * np.ones((h, 1)); n = noise(h, N, 30, 4, 81); c = np.array([.021, .021, .022], np.float32) * (.7 + .8 * n + .35 * rib)[..., None]; dust = step(.6, .85, noise(h, N, 16, 3, 82)) * (1 - rib) * .5; c = mix(c, np.array([.15, .12, .085], np.float32), dust); put('hose', c, rib * .9, .62 + .25 * n - .1 * rib, np.zeros((h, N), np.float32))
# ---- lights, one after another across: 0-512 slots with fire behind them, 512-640 the eye, 640-768 a jet's mouth, 768-1024 plain hot metal
h = 128; x, y = np.meshgrid(np.arange(N), np.arange(h)); c = np.zeros((h, N, 3), np.float32) + .02; hh = np.zeros((h, N), np.float32); g = np.zeros((h, N), np.float32); r = np.full((h, N), .5, np.float32); m = np.ones((h, N), np.float32); n = noise(h, N, 40, 6, 91); q = (y % 21.33) / 21.33; slot = step(.42, .5, q) * step(.98, .9, q); bar = 1 - slot; A = x < 512; c[A] = (np.array([.13, .125, .12], np.float32) * (.6 + .8 * n + .3 * bar)[..., None])[A]; hh[A] = (bar * 1.6)[A]; g[A] = (slot * (.35 + .65 * step(.42, .7, q)) * (.55 + .7 * n))[A]
dx, dy = x - 576, y - 64; rr = np.hypot(dx, dy) / 62; an = np.arctan2(dy, dx); E = (x >= 512) & (x < 640); lens = step(.60, .56, rr); iris = .5 + .5 * np.cos(an * 24); ringb = step(.03, .0, np.abs(rr - .62)); core = np.exp(-(rr / .16) ** 2); ge = core * 1.0 + lens * (.30 + .28 * iris * step(.12, .5, rr)) * step(.62, .2, rr) + .5 * step(.02, .0, np.abs(rr - .47)); c[E] = (mix(np.array([.05, .05, .055], np.float32) * np.ones((h, N, 1), np.float32), np.array([.4, .4, .4], np.float32), ringb))[E]; g[E] = np.clip(ge, 0, 1)[E]; hh[E] = (ringb * 1.5 - lens)[E]; r[E] = (.12 + .3 * (1 - lens))[E]
dx = x - 704; rr = np.hypot(dx, dy) / 62; an = np.arctan2(dy, dx); T = (x >= 640) & (x < 768); fins = step(-.1, .3, np.cos(an * 14 + rr * 5)); g[T] = np.clip(np.exp(-(rr / .34) ** 2) + .45 * fins * step(.95, .5, rr), 0, 1)[T]; c[T] = (np.array([.09, .085, .08], np.float32) * (1 + fins)[..., None])[T]; hh[T] = (fins * 1.5 * step(1, .7, rr))[T]
H = x >= 768; k = (x - 768) / 256; tone = np.stack([.20 + .16 * np.sin(k * 9), .15 + .07 * np.sin(k * 9 + 1.5), .17 + .15 * np.sin(k * 9 + 3.2)], -1).astype(np.float32) * (.55 + .7 * n)[..., None]; c[H] = np.clip(tone, .02, 1)[H]; r[H] = (.32 + .3 * n)[H]; O = (x >= 512) & (x < 528) & (y < 14); c[O] = (.010, .008, .006); r[O] = .07; m[O] = 0; g[O] = 0; hh[O] = 0; put('glow', c, hh, r, m, g)
# ---- the works: pipes, valves, plugs and wires in the dark
h = 144; r0 = np.random.default_rng(101); hh = np.zeros((h, N), np.float32); c = np.zeros((h, N, 3), np.float32) + .018; m = np.zeros((h, N), np.float32) + .4; ro = np.full((h, N), .7, np.float32); hues = [(.09, .09, .095), (.2, .19, .18), (.25, .11, .05), (.05, .05, .055), (.30, .03, .02), (.03, .07, .16), (.38, .22, .03)]
for i in range(120):
    v = r0.random() < .45; q = int(r0.random() * 7); w = r0.uniform(2.5, 8); L = [];
    if v: x0 = r0.random() * N; L = [(x0, -5), (x0, r0.uniform(20, 70)), (x0 + r0.uniform(-25, 25), r0.uniform(75, 100)), (x0 + r0.uniform(-25, 25), h + 5)]
    else: y0 = r0.random() * h; x0 = r0.random() * N; L = [(x0, y0), (x0 + r0.uniform(40, 200), y0), (x0 + r0.uniform(210, 300), y0 + r0.uniform(-30, 30))]
    k = draw(h, lambda W: W.line(L, w)); prof = np.sqrt(np.clip(blur(k, w * .35), 0, 1)); lift = .25 + i / 120 * 1.2; on = k > .4; hh = np.where(on, np.maximum(hh, lift + prof * .7), hh); c = np.where(on[..., None], np.array(hues[q], np.float32) * (.45 + .75 * prof)[..., None], c * (1 - .28 * blur(k, 5))[..., None]); m = np.where(on, 1. if q < 3 else 0., m); ro = np.where(on, .38 if q < 3 else .55, ro)
for i in range(46):
    x0, y0, s = r0.random() * N, r0.uniform(10, h - 10), r0.uniform(5, 13); q = int(r0.random() * 4); rd = r0.random() < .5; k = draw(h, lambda W: W.dot(x0, y0, s) if rd else W.rect(x0 - s, y0 - s * .7, x0 + s, y0 + s * .7, 255, 0, 2)); k2 = draw(h, lambda W: W.dot(x0, y0, s * .45)); on = k > .5; hh = np.where(on, 2.1 + .5 * k2, hh); c = np.where(on[..., None], np.array(hues[q], np.float32) * (1.1 - .5 * k2)[..., None], c * (1 - .4 * blur(k, 4))[..., None]); m = np.where(on, 1., m); ro = np.where(on, .4, ro)
c *= (.7 + .6 * noise(h, N, 30, 5, 111))[..., None]; put('junk', c, hh, ro, m)

# out it goes: the bumps as which way each dot faces
hs = hgt * 1.6; gx = (np.roll(hs, -1, 1) - np.roll(hs, 1, 1)) * .5; gy = np.zeros_like(hs)
for a, b in S.values(): gy[a:b] = np.gradient(hs[a:b], axis=0)
k = 1.15; nx, ny = -gx * k, gy * k; l = np.sqrt(nx * nx + ny * ny + 1); nrm = np.stack([nx / l, ny / l, 1 / l], -1)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-6), 1 / 2.4) - .055)
to = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); os.makedirs(OUT, exist_ok=True)
to(srgb(col)).save(OUT + '/foe_col.webp', quality=88, method=6); to(nrm * .5 + .5).save(OUT + '/foe_nrm.webp', quality=90, method=6); to(np.stack([glow, rough, metal], -1)).save(OUT + '/foe_orm.webp', quality=88, method=6)
for f in ('col', 'nrm', 'orm'): print(f, os.path.getsize(f'{OUT}/foe_{f}.webp') // 1024, 'KB')
