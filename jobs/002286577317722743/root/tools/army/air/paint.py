# The army's one picture, painted by sums: colour, bumps (normal), and glow/roughness/metal, 2048 square. where.json (make.mjs writes it) says where everything is on it.   python3 tools/army/air/paint.py
#   Each side of a machine is painted flat, in metres, by the shapes' own measurements (shapes.mjs): its panels, rivets, windows, lettering, and the dirt it's picked up.
import numpy as np, json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(HERE + '/where.json')); N = W['SIZE']; OUT = sys.argv[1] if len(sys.argv) > 1 else HERE + '/../../../assets/hero'; SS = 3
col = np.full((N, N, 3), .1, np.float32); hgt = np.zeros((N, N), np.float32); rough = np.full((N, N), .6, np.float32); metal = np.zeros((N, N), np.float32); glow = np.zeros((N, N), np.float32)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'; FONT = FONT if os.path.exists(FONT) else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def noise(h, w, cell, seed, octs=4, k=.5, wrap=False):
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a = 1; t = 0
    for i in range(octs):
        c = max(1.5, cell / (1 << i)); nx, ny = max(1, round(w / c)), max(1, round(h / c)); g = r.random((ny + 1, nx + 1)).astype(np.float32)
        if wrap: g[:, -1] = g[:, 0]
        y = np.arange(h) / h * ny; x = np.arange(w) / w * nx; y0 = y.astype(int); x0 = x.astype(int); u = x - x0; v = y - y0; u = u * u * (3 - 2 * u); v = (v * v * (3 - 2 * v))[:, None]; o += a * ((g[y0][:, x0] * (1 - u) + g[y0][:, x0 + 1] * u) * (1 - v) + (g[y0 + 1][:, x0] * (1 - u) + g[y0 + 1][:, x0 + 1] * u) * v); t += a; a *= k
    return o / t
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def blur(a, r):
    if r <= 0: return a
    n = max(1, int(r * 2.6)); k = np.exp(-.5 * (np.arange(-n, n + 1) / r) ** 2).astype(np.float32); k /= k.sum(); a = a.astype(np.float32)
    for ax in (0, 1):
        q = np.pad(a, [(n, n) if i == ax else (0, 0) for i in (0, 1)], 'edge'); o = np.zeros_like(a)
        for i, w in enumerate(k): o += w * (q[i:i + a.shape[0]] if ax == 0 else q[:, i:i + a.shape[1]])
        a = o
    return a
C = lambda *c: np.array(c, np.float32)
WHITE, BLACK, METAL, RUST, DUST = C(.78, .77, .74), C(.018, .019, .021), C(.42, .42, .42), C(.16, .075, .035), C(.30, .27, .22)

class Reg:      # one of the pictures: painted in its own metres (a sheet) or from 0 to 1, top left to bottom right (a patch)
    def __init__(s, name, seed=1):
        s.name = name; s.seed = seed; q = W['SHEETS'].get(name) or W['PATCH'][name]; s.q = q; s.w, s.h = q['w'], q['h']; s.sheet = name in W['SHEETS']; s.k = W['DENS'] * q.get('k', 1) if s.sheet else 1; s.c = np.zeros((s.h, s.w, 3), np.float32); s.b = np.zeros((s.h, s.w), np.float32); s.r = np.full((s.h, s.w), .5, np.float32); s.m = np.zeros((s.h, s.w), np.float32); s.g = np.zeros((s.h, s.w), np.float32); s.wear = np.zeros((s.h, s.w), np.float32); s.dirt = np.zeros((s.h, s.w), np.float32)
        if s.sheet: s.V, s.Ud = np.meshgrid(q['V'][1] - (np.arange(s.h) + .5) / s.k, q['U'][0] + (np.arange(s.w) + .5) / s.k, indexing='ij')
    def px(s, p): q = s.q; return ((p[0] - q['U'][0]) * s.k, (q['V'][1] - p[1]) * s.k) if s.sheet else (p[0] * s.w, p[1] * s.h)
    def mask(s, fn):
        im = Image.new('L', (s.w * SS, s.h * SS), 0); d = ImageDraw.Draw(im); P = lambda L: [(x * SS, y * SS) for x, y in map(s.px, L)]
        class D:
            def line(_, L, w=1.2, f=255): d.line(P(L), fill=f, width=max(1, round(w * SS)), joint='curve')
            def poly(_, L, f=255): d.polygon(P(L), fill=f)
            def box(_, a, b, f=255, r=0, w=0): (x0, y0), (x1, y1) = P([a, b]); d.rounded_rectangle([min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)], r * SS, fill=None if w else f, outline=f if w else None, width=max(1, round(w * SS)) if w else 0)
            def dot(_, p, r, f=255, w=0): (x, y), = P([p]); r *= SS; d.ellipse([x - r, y - r, x + r, y + r], fill=None if w else f, outline=f if w else None, width=max(1, round(w * SS)) if w else 0)
            def text(_, p, t, size, f=255, a='mm', turn=0):      # (size in dots)
                F = ImageFont.truetype(FONT, max(6, int(size * SS))); (x, y), = P([p])
                if turn: b = F.getbbox(t); q = Image.new('L', (b[2] + 8, b[3] + 8), 0); ImageDraw.Draw(q).text((4, 4), t, fill=f, font=F); q = q.rotate(turn, expand=True); im.paste(f, (int(x - q.width / 2), int(y - q.height / 2)), q)
                else: d.text((x, y), t, fill=f, font=F, anchor=a)
        fn(D()); return np.asarray(im.resize((s.w, s.h), Image.LANCZOS), np.float32) / 255
    def paint(s, k, c, r=None, m=None): s.c = s.c + (c - s.c) * k[..., None]; s.r = s.r if r is None else s.r + (r - s.r) * k; s.m = s.m if m is None else s.m + (m - s.m) * k
    def base(s, c, r=.5, seed=3): s.c[:] = c; s.c *= (.86 + .28 * noise(s.h, s.w, 90, seed))[..., None]; s.r[:] = r + .16 * (noise(s.h, s.w, 40, seed + 1) - .5)
    # a seam between two panels: a groove, dark in the bottom, dirty round it, the paint knocked off here and there along it
    def seam(s, *Ls, w=1.3, rivets=0, off=5):
        k = s.mask(lambda d: [d.line(L, w) for L in Ls]); s.b -= k * 1.1; s.paint(k * .75, s.c * .22, .8, 0); s.wear += blur(k, 2.2) * 1.5; s.dirt += blur(k, 5) * .9
        if rivets:
            def f(d):
                for L in Ls:
                    P = [np.array(s.px(p)) for p in L]
                    for a, b in zip(P[:-1], P[1:]):
                        l = np.linalg.norm(b - a); t = (b - a) / max(l, 1e-6); n = np.array([-t[1], t[0]])
                        for i in range(1, int(l / rivets)):
                            for sd in (off, -off): q = a + t * i * rivets + n * sd; d.dot(s.back(q), 1.15)
            v = s.mask(f); s.b += blur(v, .5) * 1.1; s.wear += v * .35; s.dirt += blur(v, 2) * .35
    def back(s, q): return (q[0] / s.k + s.q['U'][0], s.q['V'][1] - q[1] / s.k) if s.sheet else (q[0] / s.w, q[1] / s.h)
    def panel(s, L, tone=1., up=.5, screws=0): k = s.mask(lambda d: d.poly(L)); s.c *= (1 + (tone - 1) * k)[..., None]; s.b += k * up; s.seam(L + [L[0]], w=1.1, rivets=screws, off=-3)
    # a window: a frame round it, black glass with the sky in it
    def glass(s, L, frame=3.2, c=C(.012, .017, .022)):
        k = s.mask(lambda d: d.poly(L)); f = np.clip(s.mask(lambda d: d.line(L + [L[0], L[1]], frame * 2)) , 0, 1); s.paint(np.maximum(k, f), BLACK * 1.4, .6, 0); s.b += f * 1.4; i = np.clip(k - f, 0, 1); hi = step(.35, .75, noise(s.h, s.w, 60, s.seed + 9, 2)); s.paint(i, c, .07, .0); s.c += (i * hi * .02)[..., None] * C(.6, .8, 1); s.b -= i * 1.2; s.keep = np.maximum(getattr(s, 'keep', 0 * k), i); s.dirt += f * .3
    def stripe(s, L, c, r=.45): s.paint(s.mask(lambda d: d.poly(L)), c, r, 0)
    def text(s, p, t, size, c=WHITE, a='mm', turn=0, k=1.): s.paint(s.mask(lambda d: d.text(p, t, size * s.k if s.sheet else size, a=a, turn=turn)) * k, c, .5, 0)
    def vent(s, a, b, n=5, up=True):
        k = s.mask(lambda d: d.box(a, b)); s.paint(k, BLACK, .8, 0); s.b -= k * 1.2
        L = [((a[0] + .01 * 0, a[1] + (b[1] - a[1]) * (i + .5) / n), (b[0], a[1] + (b[1] - a[1]) * (i + .5) / n)) for i in range(n)]; f = s.mask(lambda d: [d.line(q, max(1.2, abs(s.px(a)[1] - s.px(b)[1]) / n * .45)) for q in L]); s.paint(f, s.c.mean((0, 1)) + .05, .5, 0); s.b += f * 1.6; s.dirt += blur(k, 6) * .7
    def hatch(s, a, b): k = s.mask(lambda d: [d.box(a, b)]); i = np.arange(s.w)[None, :] + np.arange(s.h)[:, None]; on = (i // 9 % 2 == 0).astype(np.float32); s.paint(k, C(.62, .40, .03), .5, 0); s.paint(k * blur(on, .6), BLACK * 1.6, .55, 0)
    # weather: dirt in the corners and run down from the seams; paint chipped to metal; scratches. down: which way's down the picture (rows)
    def finish(s, dirt=1., chips=1., run=26, dust=0., top=0.):
        keep = 1 - getattr(s, 'keep', np.zeros((s.h, s.w), np.float32)); D = np.clip(s.dirt, 0, 2); st = np.zeros_like(D); q = D * (noise(s.h, s.w, 7, s.seed + 20, 2) > .52)
        if run:
            a = np.zeros(s.w, np.float32)
            for y in range(s.h): a = np.maximum(a * (1 - 1 / run), q[y]); st[y] = a
            st = blur(st, .8)
        n = noise(s.h, s.w, 26, s.seed + 21); k = np.clip((D * .34 + st * .4) * (.35 + n) * dirt, 0, .8) * keep; s.c = s.c + (s.c * .42 + C(.012, .010, .008) - s.c) * k[..., None]; s.r = np.clip(s.r + k * .25, 0, 1)
        fine = noise(s.h, s.w, 5, s.seed + 22, 3); wide = noise(s.h, s.w, 40, s.seed + 23, 3); c = step(.70, .76, fine * .62 + wide * .26 + np.clip(s.wear, 0, 1.6) * .16 * chips) * keep; r = np.random.default_rng(s.seed + 24)
        def scr(d):
            for _ in range(int(s.w * s.h / 5200)): x, y = r.random() * s.w, r.random() * s.h; a, l = r.normal(0, .5), r.uniform(4, 34); d.line([s.back((x, y)), s.back((x + np.cos(a) * l, y + np.sin(a) * l))], r.uniform(.4, .8), int(r.uniform(40, 170)))
        x = s.mask(scr) * keep * .55 * chips; s.paint(np.clip(blur(c, .9) * .7, 0, 1), s.c * .5, None, None); s.paint(c, METAL * .6 * (.75 + .4 * fine)[..., None], .4, 1.); s.b -= c * .35; s.paint(x, s.c * 1.35 + .02, None, None)
        if dust: k = np.clip(dust * (.25 + n), 0, .7) * keep; s.c = s.c + (DUST * .5 - s.c) * (k * (1 - s.g))[..., None]; s.r = np.clip(s.r + k * .3, 0, 1)
        s.c *= (.9 + .2 * noise(s.h, s.w, 3, s.seed + 25, 1))[..., None]; s.put()
    def put(s):
        x, y, w, h = s.q['x'], s.q['y'], s.w, s.h; p = 2
        for A, a in ((col, s.c), (hgt, s.b), (rough, np.clip(s.r, .04, 1)), (metal, np.clip(s.m, 0, 1)), (glow, np.clip(s.g, 0, 1))): e = np.pad(a, ((p, p), (p, p)) + ((0, 0),) * (a.ndim - 2), 'edge'); A[y - p:y + h + p, x - p:x + w + p] = e[: N - y + p, : N - x + p]

def shield(s, cx, cy, r, c=WHITE, edge=True):      # five-sided, a little cape flying on it. cx, cy, r: how far across the picture, how far down, and how much of its height
    A = s.h / s.w; P = lambda x, y: s.back(((cx + x * r * A) * s.w, (cy + y * r) * s.h)); K = lambda L: [P(*p) for p in L]; out = [(-.86, -.92), (.86, -.92), (.86, .12), (0, 1.06), (-.86, .12)]
    if edge: s.paint(s.mask(lambda d: d.poly(K([(x * 1.16, y * 1.13 + .02) for x, y in out]))), C(.5, .035, .02), .45, 0)
    k = s.mask(lambda d: d.poly(K(out))); s.paint(k, c, .42, 0); s.b += blur(k, .7) * .9
    cape = [(-.12, -.60), (.30, -.62), (.40, -.44), (.52, .02), (.44, .30), (.24, .12), (.10, .46), (-.10, .16), (-.34, .42), (-.52, .08), (-.36, -.06), (-.18, -.34)]; s.paint(s.mask(lambda d: (d.poly(K(cape)), d.dot(P(.10, -.66), r * s.h * .13))), C(.030, .036, .050), .45, 0); s.paint(s.mask(lambda d: d.line(K([(.02, -.44), (-.06, -.06), (-.26, .24)]), 1.6)), c, .45, 0)

# ================================================================ THE HELICOPTER: near enough black, a grey belly, one white band round its tail
HC, HB = C(.0185, .0215, .027), C(.042, .046, .052)
s = Reg('heliSide', 11); s.base(HC, .42); s.paint(step(-.42, -.62, s.V + .10 * np.sin(s.Ud * 1.3)), HB, .5)
s.stripe([(-3.42, 1.8), (-3.12, 1.8), (-3.3, -1), (-3.6, -1)], WHITE); s.stripe([(-3.06, 1.8), (-2.98, 1.8), (-3.16, -1), (-3.24, -1)], C(.5, .035, .02))
for z in (-4.4, -2.75, -2.3, -1.85): s.seam([(z, .9), (z, -.1)], rivets=11)
s.seam([(-4.7, .43), (-1.7, .43)], rivets=12); s.seam([(-1.62, .95), (-1.62, -.4)], [(-1.3, 1.02), (-1.3, -.85)], rivets=10); s.seam([(-1.75, .78), (1.2, .78)], rivets=12); s.seam([(-1.45, -.52), (2.0, -.52)], rivets=12); s.seam([(.4, .78), (.4, -.95)], rivets=11); s.seam([(1.22, -.2), (1.22, -.95)], [(1.22, -.2), (2.1, -.2)], rivets=10)
s.glass([(.53, -.02), (.53, .60), (.78, .66), (1.03, .52), (1.12, -.02)]); s.glass([(1.2, .02), (1.2, .46), (1.42, .28), (1.6, .02)], 2.6); s.panel([(.47, -.74), (.47, .72), (.8, .75), (1.14, .60), (1.2, -.05), (1.2, -.74)], 1.05, .2); s.glass([(1.02, -.30), (1.02, -.62), (1.36, -.62), (1.40, -.30)], 2.6)
s.panel([(.56, -.2), (.56, -.12), (.72, -.12), (.72, -.2)], .5, .8); s.panel([(-1.02, .52), (-1.02, .72), (-.82, .72), (-.82, .52)], 1.3, .3); s.vent((-1.56, .56), (-1.36, .70), 4); s.panel([(-2.7, .1), (-2.7, .36), (-2.38, .36), (-2.38, .1)], 1.25, .3); s.panel([(1.5, -.36), (1.5, -.48), (1.7, -.48), (1.7, -.36)], 1.4, .3); s.vent((.62, .86), (1.0, .93), 3); s.vent((-.9, 1.06), (-.3, 1.14), 4)
for y in (.5, .85, 1.2): s.seam([(-5.4, y + .1), (-4.4, y - .05)], rivets=9)
s.seam([(-5.12, 1.75), (-4.78, .45)], rivets=9); shield(s, *[(q[0] / s.w, q[1] / s.h) for q in [s.px((-5.0, 1.22))]][0], .075); s.stripe([(-2.72, .02), (-2.36, .02), (-2.36, .05), (-2.72, .05)], C(.5, .05, .02)); s.stripe([(-1.02, .47), (-.82, .47), (-.82, .49), (-1.02, .49)], C(.55, .42, .05)); s.dirt += step(-.2, -1.3, s.Ud) * step(.55, 1.0, s.V) * step(-3.2, -1.2, s.Ud) * 1.6; s.finish(1., 1., dust=.06)
s = Reg('heliTop', 12); s.base(HC * 1.05, .5)
for z in (-4.4, -2.75, -2.3, -1.85, -1.3, -.55, .4, 1.05): s.seam([(z, 0), (z, 1.1)], rivets=10)
s.seam([(-1.5, .28), (1.0, .28)], [(-1.5, .7), (1.0, .7)], rivets=11); s.stripe([(-3.58, 0), (-3.58, 1), (-3.26, 1), (-3.26, 0)], WHITE); s.stripe([(-3.2, 0), (-3.2, 1), (-3.12, 1), (-3.12, 0)], C(.5, .035, .02)); s.glass([(.62, .16), (.62, .62), (1.0, .56), (1.0, .16)], 2.2, C(.01, .03, .03)); s.glass([(1.14, .04), (1.14, .60), (1.45, .64), (2.3, .5), (2.3, .04)], 3.2); s.vent((-.5, .34), (-.1, .62), 7); s.vent((.0, .34), (.3, .62), 5); s.panel([(-1.2, .34), (-1.2, .6), (-.8, .6), (-.8, .34)], 1.2, .3); s.dirt += step(-.6, -1.3, s.Ud) * step(-4, -1.5, s.Ud) * step(.75, .3, s.V) * 1.5; s.finish(1., .9, run=0, dust=.12)
s = Reg('heliBot', 13); s.base(HB, .6)
for z in (-1.3, -.75, -.2, .35, .9, 1.45): s.seam([(z, 0), (z, 1)], rivets=8)
s.seam([(-1.9, .45), (2.2, .45)], rivets=9); s.panel([(-.6, .1), (-.6, .36), (-.3, .36), (-.3, .1)], 1.2, .3); s.vent((.45, .1), (.8, .34), 4); s.dirt += noise(s.h, s.w, 40, 7) * 1.2; s.finish(1.3, .8, run=0, dust=.1)
s = Reg('heliFront', 14); s.base(HC, .42); s.paint(step(-.46, -.6, s.V), HB, .5); s.glass([(.04, -.02), (.04, 1.12), (.62, 1.12), (.77, .6), (.80, .1), (.66, -.06)], 3.2); s.glass([(.12, -.40), (.12, -.74), (.42, -.72), (.52, -.40)], 2.8); s.seam([(0, -.16), (.9, -.16)], [(0, -.85), (.9, -.85)], [(.84, -.9), (.84, .9)], rivets=10); s.vent((0, -.28), (.12, -.2), 3); s.finish(1., 1.1)

# ================================================================ THE JETS: two greys in big splinters, dark at the nose
JA, JB, JN = C(.215, .235, .255), C(.120, .135, .155), C(.045, .048, .052)
def camo(s, sd, a=JA, b=JB, big=.9):
    s.base(a, .5, sd); r = np.random.default_rng(sd)
    def f(d):
        for i in range(int(3 + (s.q['U'][1] - s.q['U'][0]) * 1.2)):
            x, y = r.uniform(*s.q['U']), r.uniform(*s.q['V']); L = [(x + np.cos(t) * r.uniform(.3, 1) * big, y + np.sin(t) * r.uniform(.3, 1) * big * .6) for t in sorted(r.uniform(0, 6.28, 5))]; d.poly(L)
    s.paint(s.mask(f), b, .52)
s = Reg('jetSide', 21); camo(s, 21); s.paint(step(3.55, 3.6, s.Ud), JN, .55)
for z in (-2.6, -1.9, -1.1, -.5, .15, .8, 1.35, 2.3, 2.9, 3.56): s.seam([(z, .7), (z, -.6)], rivets=9)
s.seam([(-3.4, .16), (3.5, .06)], rivets=11); s.seam([(-1.1, -.3), (3.1, -.24)], rivets=11); s.panel([(2.36, -.14), (2.36, .02), (2.8, .02), (2.8, -.14)], 1.15, .2, 7); s.panel([(1.45, .1), (1.45, .24), (1.95, .24), (1.95, .1)], .85, .2, 7); s.panel([(-.4, -.02), (-.4, -.24), (0, -.24), (0, -.02)], 1.12, .2, 7); s.vent((-1.7, .2), (-1.25, .3), 4); s.vent((1.0, .14), (1.25, .26), 4); s.panel([(-2.4, -.2), (-2.4, .08), (-2.0, .08), (-2.0, -.2)], .9, .2, 7)
s.stripe([(1.02, .30), (1.3, .30), (1.16, .16)], C(.6, .05, .02)); s.stripe([(-1.06, .7), (-1.0, .7), (-1.0, -.6), (-1.06, -.6)], C(.55, .05, .02)); s.dirt += step(-1.6, -3.3, s.Ud) * 1.4; s.finish(1., .8, dust=0)
for nm, sd in (('jetTop', 22), ('jetBot', 23)):
    s = Reg(nm, sd); camo(s, sd, JA if nm == 'jetTop' else C(.27, .29, .31), JB if nm == 'jetTop' else C(.23, .25, .27)); s.paint(step(3.55, 3.6, s.Ud), JN, .55)
    for z in (-2.6, -1.9, -1.1, -.5, .15, .8, 1.35, 2.3, 2.9, 3.56): s.seam([(z, 0), (z, .9)], rivets=9)
    s.seam([(-3.4, .4), (3.2, .22)], rivets=11); s.seam([(-1.1, .68), (.8, .62)], rivets=11); s.vent((-1.0, .1), (-.6, .3), 5); s.vent((-2.3, .28), (-1.95, .52), 5); s.panel([(-.2, .08), (-.2, .3), (.4, .3), (.4, .08)], .88, .2, 7); s.panel([(2.5, .03), (2.5, .16), (2.8, .16), (2.8, .03)], 1.15, .2, 7); s.dirt += step(-1.6, -3.3, s.Ud) * 1.5; s.finish(1., .8, run=0)
s = Reg('jetFront', 24); camo(s, 24); s.paint(step(.2, .14, s.Ud), JN, .55); s.finish(1., .6)
s = Reg('jetWing', 25); camo(s, 25, big=1.1); s.seam([(-.98, 0), (-.98, 2.45)], [(-.62, 0), (-.74, 2.4)], rivets=10); s.seam([(1.42, 0), (-.5, 2.42)], w=1); s.seam([(.9, .1), (-.62, 2.36)], rivets=11)
for x in (.42, .9, 1.45, 2.0): s.seam([(1.2, x), (-1.3, x)], rivets=10)
s.stripe([(-1.36, .5), (-1.36, .54), (.2, .54), (.2, .5)], C(.5, .05, .02)); s.panel([(-.1, .55), (-.1, .8), (.3, .8), (.3, .55)], .88, .2, 6); s.panel([(-.55, 1.6), (-.55, 1.85), (-.25, 1.85), (-.25, 1.6)], 1.12, .2, 6); shield(s, *[(q[0] / s.w, q[1] / s.h) for q in [s.px((.12, 1.18))]][0], .11, C(.62, .62, .6)); s.wear += blur(s.mask(lambda d: d.line([(1.42, 0), (.78, .5), (.1, 1.5), (-.5, 2.42)], 5)), 2) * 1.2; s.finish(1., 1., run=0)
s = Reg('jetFin', 26); camo(s, 26, big=.7); s.seam([(-.55, 0), (-.82, 1.36)], rivets=9); s.seam([(.8, .35), (-1, .35)], [(.4, 1.02), (-1, 1.02)], rivets=9); s.stripe([(.6, 1.12), (-1.1, 1.12), (-1.1, 1.24), (.6, 1.24)], C(.5, .035, .02)); s.wear += blur(s.mask(lambda d: d.line([(.82, 0), (.36, .5), (-.36, 1.34)], 5)), 2) * 1.2; s.finish(1., 1., run=0)
s = Reg('jetStab', 27); camo(s, 27, big=.6); s.seam([(-.5, 0), (-.8, 1.25)], rivets=9); s.seam([(.5, .3), (-1, .3)], [(.2, .8), (-1.1, .8)], rivets=9); s.wear += blur(s.mask(lambda d: d.line([(.54, 0), (-.44, 1.22)], 5)), 2); s.finish(1., 1., run=0)

# ================================================================ THE TRUCK: dark blue-black armour, thick plates, muck up its sides
TC = C(.0165, .0215, .033)
s = Reg('truckSide', 31); s.base(TC, .46); s.panel([(-2.62, -.6), (-2.62, .1), (-1.75, .1), (-1.75, -.6)], 1.08, .4, 14); s.panel([(-1.55, -.6), (-1.55, .1), (.2, .1), (.2, -.6)], 1.08, .4, 14); s.seam([(-2.7, .15), (2.5, .15)], w=1.6); s.seam([(.42, 1.2), (.42, -.7)], [(1.46, .9), (1.46, -.7)], rivets=12); s.panel([(-1.3, -.52), (-1.3, -.12), (-.72, -.12), (-.72, -.52)], .8, .8, 9); s.vent((-.55, -.48), (.05, -.16), 6); s.panel([(-2.45, -.5), (-2.45, -.05), (-1.95, -.05), (-1.95, -.5)], 1.2, .5, 9)
s.seam([(-2.72, 1.05), (1.05, 1.05)], rivets=13); s.panel([(1.62, -.1), (1.62, .10), (2.3, .06), (2.3, -.1)], .9, .4, 10); s.vent((1.6, .16), (2.2, .24), 3); s.stripe([(-2.74, -.70), (-2.74, -.64), (2.5, -.52), (2.5, -.58)], C(.5, .42, .06), .5); s.dirt += step(-.1, -.7, s.V) * 1.5; s.finish(1.1, 1.2, dust=.0); 
s = Reg('truckTop', 32); s.base(TC * 1.1, .6)
for z in (-2.2, -1.55, -.9, -.2, .5): s.seam([(z, 0), (z, 1.08)], rivets=11)
s.seam([(-2.7, .82), (1.1, .82)], rivets=12); s.panel([(1.7, .06), (1.7, .36), (2.36, .32), (2.36, .06)], 1.05, .5, 9); s.vent((1.75, .42), (2.25, .66), 6); s.stripe([(1.62, .0), (2.55, .0), (2.55, .045), (1.62, .045)], WHITE); s.dirt += noise(s.h, s.w, 50, 5) * .9; s.finish(1., 1.1, run=0, dust=.16)
s = Reg('truckFront', 33); s.base(TC, .46); s.glass([(.05, .46), (.05, 1.08), (.76, 1.08), (.84, .46)], 4.2); s.seam([(0, .36), (1, .36)], [(.93, .3), (.93, 1.2)], rivets=11); s.dirt += step(.2, -.5, s.V); s.finish(1.1, 1.2, dust=.05)

# ================================================================ the small ones: from 0 to 1, top left to bottom right
def framed(s, c, r=.45, tone=1.): s.base(c, r); s.seam([(.03, .025), (.97, .025), (.97, .975), (.03, .975), (.03, .025)], rivets=11, off=-4)
s = Reg('heliDoor', 41); framed(s, HC * 1.15); s.glass([(.17, .07), (.83, .07), (.83, .30), (.17, .30)], 3.4); shield(s, .5, .55, .135); s.text((.5, .775), 'C.A.P.E.', 34); s.text((.5, .87), 'COSTUMED AND POWERED', 9.5, C(.6, .58, .5)); s.text((.5, .915), 'EMERGENCIES', 9.5, C(.6, .58, .5)); s.finish(1., 1.)
s = Reg('truckSign', 42); s.base(TC * .9, .42); s.stripe([(0, .06), (1, .06), (1, .12), (0, .12)], WHITE); s.stripe([(0, .88), (1, .88), (1, .94), (0, .94)], WHITE); shield(s, .13, .50, .30); s.text((.60, .43), 'C.A.P.E.', 62); s.text((.60, .76), 'COSTUMED AND POWERED EMERGENCIES', 12.5, C(.62, .6, .55)); s.finish(.9, 1.1)
s = Reg('jetBadge', 43); s.base(JA, .5); shield(s, .5, .40, .32); s.text((.5, .89), 'C.A.P.E.', 24, C(.7, .7, .68)); s.finish(.8, .7, run=0)
s = Reg('badge', 44); s.base(BLACK, .5); shield(s, .5, .4, .3); s.text((.5, .87), 'C.A.P.E.', 42); s.put()
s = Reg('cabin', 45); s.base(C(.020, .022, .024), .8); s.V2 = np.linspace(0, 1, s.h)[:, None] * np.ones((1, s.w), np.float32)
for x in np.linspace(.08, .92, 7): k = s.mask(lambda d: d.line([(x, .04), (x, .8)], 5)); s.paint(k, C(.06, .065, .07), .6); s.b += k * 2
for y in (.2, .42): k = s.mask(lambda d: d.line([(.04, y), (.96, y)], 4)); s.paint(k, C(.05, .055, .06), .6); s.b += k * 2
for x in (.12, .40, .68): k = s.mask(lambda d: (d.box((x, .42), (x + .22, .70), r=6), d.box((x - .01, .66), (x + .23, .76), r=5))); s.paint(k, C(.20, .055, .02), .8); s.b += blur(k, 2) * 2.4; q = s.mask(lambda d: (d.line([(x + .06, .43), (x + .09, .72)], 4), d.line([(x + .16, .43), (x + .13, .72)], 4))); s.paint(q, C(.03, .03, .03), .8)
k = s.mask(lambda d: d.box((.0, .82), (1, 1))); s.paint(k, C(.06, .062, .065), .5, .6); q = s.mask(lambda d: [d.line([(i / 14, .83), (i / 14 + .05, .99)], 1.6) for i in range(15)]); s.paint(q * k, C(.12, .12, .12), .4, .6); g = s.mask(lambda d: d.box((.36, .07), (.64, .10), r=3)); s.g += g; s.paint(g, C(1, .12, .05), .5); s.c += (blur(g, 26) * 1.6)[..., None] * C(.5, .03, .01); s.c *= (.45 + .75 * s.V2)[..., None]; s.put()
s = Reg('hold', 46); s.base(C(.022, .024, .027), .8); k = s.mask(lambda d: (d.box((.02, .55), (.24, .66), r=4), d.box((.76, .55), (.98, .66), r=4))); s.paint(k, C(.12, .035, .015), .75); s.b += blur(k, 2) * 2; k = s.mask(lambda d: (d.poly([(.24, .30), (.76, .30), (.76, .72), (.24, .72)]))); s.paint(k, C(.03, .033, .037), .8); q = s.mask(lambda d: (d.line([(0, 0), (.24, .3)], 2), d.line([(1, 0), (.76, .3)], 2), d.line([(0, 1), (.24, .72)], 2), d.line([(1, 1), (.76, .72)], 2), d.line([(.24, .3), (.76, .3), (.76, .72), (.24, .72), (.24, .3)], 2))); s.paint(q, C(.09, .095, .1), .5); s.b += q; g = s.mask(lambda d: d.box((.42, .1), (.58, .15), r=3)); s.g += g; s.paint(g, C(1, .85, .6), .5); s.c += (blur(g, 34) * 2)[..., None] * C(.24, .2, .14); k = s.mask(lambda d: (d.dot((.36, .5), 12), d.box((.58, .4), (.68, .62), r=3))); s.paint(k, C(.35, .05, .02), .5); s.put()
s = Reg('doorUp', 47); framed(s, TC * 1.1); s.glass([(.13, .14), (.87, .14), (.87, .62), (.13, .62)], 4.4); q = s.mask(lambda d: [d.line([(x, .14), (x, .62)], 2.4) for x in (.31, .5, .69)]); s.paint(q, C(.05, .055, .06), .5); s.b += q * 2.4; s.dirt += q * .4; k = s.mask(lambda d: d.box((.70, .74), (.90, .88), r=3)); s.paint(k, BLACK, .7); s.b -= k * 1.5; s.finish(1., 1.2)
s = Reg('doorLow', 48); framed(s, TC * 1.1); shield(s, .22, .47, .27); s.text((.68, .42), 'C.A.P.E.', 23); s.text((.68, .64), 'KEEP CLEAR', 10, C(.6, .5, .05)); s.dirt += np.linspace(0, 1.3, s.h)[:, None]; s.finish(1.1, 1.2, dust=.05)
s = Reg('backDoor', 49); framed(s, TC * 1.1); s.glass([(.24, .10), (.76, .10), (.76, .26), (.24, .26)], 4.2); s.panel([(.14, .34), (.86, .34), (.86, .54), (.14, .54)], .9, .5, 12); shield(s, .5, .44, .08, edge=False); s.hatch((.06, .86), (.94, .94)); s.text((.5, .64), 'STAND BACK', 21, C(.65, .5, .04)); s.vent((.2, .72), (.8, .80), 4); s.finish(1.1, 1.2, dust=.05)
s = Reg('grille', 50); s.base(BLACK, .7); q = s.mask(lambda d: [d.line([(x, .06), (x, .94)], 7) for x in np.linspace(.05, .95, 13)]); s.paint(q, C(.055, .06, .068), .45); s.b += blur(q, 1) * 4; q = s.mask(lambda d: d.line([(0, .5), (1, .5)], 6)); s.paint(q, C(.055, .06, .068), .45); s.b += q; shield(s, .5, .5, .34); s.finish(1.1, 1., dust=.08)
def lamp(n, c, seed, g=1., mid=True):
    s = Reg(n, seed); s.base(c * .55, .2); Y, X = np.mgrid[0:s.h, 0:s.w]; r = np.hypot(X / s.w - .5, Y / s.h - .5) * 2; s.g[:] = g * np.clip(1.15 - r * (.75 if mid else .3), .25, 1); s.c[:] = c; q = ((X % 8 < 1.5) | (Y % 8 < 1.5)).astype(np.float32); s.g *= 1 - .45 * q; s.b += q; e = step(.88, .97, r); 
    if mid: s.paint(e, BLACK, .5); s.g *= 1 - e
    s.put()
lamp('lamp', C(1, .95, .82), 51); lamp('blue', C(.05, .22, 1), 52, .9, False); lamp('amber', C(1, .42, .03), 53, .5, False); lamp('redlamp', C(1, .05, .03), 54, .6, False)
s = Reg('intake', 55); s.base(C(.012, .013, .015), .7); Y, X = np.mgrid[0:s.h, 0:s.w]; r = np.hypot((X / s.w - .5) * 1.0, (Y / s.h - .5) * 1.0) * 2; an = np.arctan2(Y / s.h - .5, X / s.w - .5); f = (np.sin(an * 18) > 0).astype(np.float32) * (r < .72) * (r > .2); s.paint(blur(f, .6), C(.10, .105, .11), .35, 1.); k = (r < .2).astype(np.float32); s.paint(k, C(.16, .16, .16), .3, 1.); s.c *= np.clip(1.25 - r * .8, .2, 1)[..., None]; s.put()
s = Reg('fan', 56); s.base(C(.02, .018, .016), .7); Y, X = np.mgrid[0:s.h, 0:s.w]; r = np.hypot(X / s.w - .5, Y / s.h - .5) * 2; an = np.arctan2(Y / s.h - .5, X / s.w - .5); f = .5 + .5 * np.sin(an * 22); s.c[:] = C(1, .36, .07) * np.clip(1.2 - r, .15, 1)[..., None]; s.g[:] = np.clip(1.15 - r * .95, .1, 1) * (.55 + .45 * f) * (r > .2); s.put()
for n, holes, sd in (('pod', 19, 57), ('podBack', 7, 58)):
    s = Reg(n, sd); s.base(C(.07, .075, .08), .5); L = [(0, 0)] + [(np.cos(i * 1.0472) * .27, np.sin(i * 1.0472) * .27) for i in range(6)] + ([(np.cos(i * .5236 + .26) * .36 * 1.02, np.sin(i * .5236 + .26) * .36 * 1.02) for i in range(12)] if holes > 7 else [])
    k = s.mask(lambda d: [d.dot((.5 + x, .5 + y), s.w * (.075 if holes > 7 else .1)) for x, y in L]); s.paint(k, BLACK * .5, .8); s.b -= k * 3
    if holes > 7: k = s.mask(lambda d: [d.dot((.5 + x, .5 + y), s.w * .052) for x, y in L]); s.paint(k, C(.55, .035, .02), .35); s.b += blur(k, 1.2) * 5; k = s.mask(lambda d: [d.dot((.5 + x - .012, .5 + y - .015), s.w * .014) for x, y in L]); s.paint(k, C(.8, .4, .35), .3)
    s.finish(.8, .8, run=0)
s = Reg('tank', 59); s.base(WHITE * .9, .4); s.text((.5, .36), 'FOAM', 44, C(.50, .035, .02)); s.text((.5, .78), 'WASHES OFF', 14, C(.05, .05, .06)); s.finish(1., 1.)
s = Reg('face', 60); s.base(C(.55, .54, .5), .4); k = s.mask(lambda d: d.poly([(.06, .14), (.94, .14), (.98, .55), (.72, .66), (.28, .66), (.02, .55)])); s.paint(k, C(.015, .02, .03), .06); s.b -= k; q = s.mask(lambda d: d.poly([(.14, .2), (.44, .2), (.30, .5), (.10, .48)])); s.c += (q * .05)[..., None] * C(.7, .85, 1); k = s.mask(lambda d: d.box((.2, .66), (.8, 1), r=8)); s.paint(k, C(.035, .036, .04), .6); s.b += k * 2; k = s.mask(lambda d: (d.dot((.5, .83), 12), d.dot((.5, .83), 7, 120))); s.paint(k, C(.10, .1, .1), .5); s.b += k * 2; k = s.mask(lambda d: d.line([(.04, .60), (.96, .60)], 3)); s.paint(k * .0, WHITE); s.put()
s = Reg('warn', 61); s.base(C(.05, .05, .05), .5); s.hatch((0, 0), (1, 1)); s.finish(1., 1.3)
s = Reg('grid', 62); s.base(C(.03, .031, .033), .6); Y, X = np.mgrid[0:s.h, 0:s.w]; a = ((X + Y) % 12 < 2.5) | ((X - Y) % 12 < 2.5); a = blur(a.astype(np.float32), .5); s.paint(a, C(.16, .16, .165), .4, 1.); s.b += a * 2.5; s.dirt += .5; s.finish(1., .8, run=0)
s = Reg('jetName', 64); s.base(JA, .5); s.stripe([(0, .0), (1, .0), (1, .09), (0, .09)], C(.5, .05, .02)); s.text((.5, .55), 'C.A.P.E.', 29, C(.030, .034, .042)); s.finish(.6, .6, run=0)
s = Reg('hub', 65); s.base(C(.035, .038, .044), .5); Y, X = np.mgrid[0:s.h, 0:s.w]; r = np.hypot(X / s.w - .5, Y / s.h - .5) * 2; an = np.arctan2(Y / s.h - .5, X / s.w - .5); k = blur(((np.abs(((an * 8 / 6.2832) % 1) - .5) < .26) & (r > .70) & (r < .88)).astype(np.float32), .8); s.paint(k, BLACK * .5, .9); s.b -= k * 4; k = blur(((r > .62) & (r < .655)).astype(np.float32), .6); s.paint(k * .8, s.c * .3, .8); s.b -= k * 2; s.b += blur((r < .40).astype(np.float32), 1.5) * 3; s.dirt += step(.45, 1, r) * 1.1; s.finish(1.2, 1.2, run=0, dust=.12)
s = Reg('noStep', 63); s.base(HC, .5); s.text((.5, .5), 'NO STEP', 16, C(.6, .58, .5)); s.put()

# ================================================================ the plain stuff, right across
def strip(n, c, r, m, b=None, seed=70, wear=0., rough_n=.2, cell=30, streak=0.):
    y0, y1 = W['STRIP'][n]; h = y1 - y0; k = noise(h, N, cell, seed, 4, wrap=True); f = noise(h, N, 6, seed + 1, 2, wrap=True); L = noise(1, N, 5, seed + 2, 3, wrap=True) if streak else 0; cc = c * (.78 + .34 * k + .12 * f + streak * (L - .5))[..., None]; rr = r + rough_n * (k - .5); mm = np.full((h, N), m, np.float32); bb = np.zeros((h, N), np.float32) if b is None else b
    if wear: q = step(.72, .76, f * .55 + k * .45 + wear); cc = cc + (METAL * .55 * (.8 + .4 * f)[..., None] - cc) * q[..., None]; rr = rr + (.36 - rr) * q; mm = mm + (1 - mm) * q; bb = bb - q * .3
    col[y0:y1] = cc; rough[y0:y1] = np.clip(rr, .05, 1); metal[y0:y1] = mm; hgt[y0:y1] = bb; glow[y0:y1] = 0
def seams(h, every, sd):      # (panel lines and rivets along the plain paint)
    b = np.zeros((h, N), np.float32); X = np.arange(N)
    for x in range(0, N, every): b[:, x:x + 2] -= .9
    for x in range(6, N, 16): b[4:6, x:x + 2] += .9; b[h - 6:h - 4, x:x + 2] += .9
    return b
h = lambda n: W['STRIP'][n][1] - W['STRIP'][n][0]
strip('black', C(.017, .0175, .019), .62, 0., seed=70, wear=-.02, cell=40); strip('paint', C(.024, .028, .036) , .46, 0., seed=74, wear=-.03, cell=60); strip('steel', C(.36, .355, .35), .36, 1., seed=78, streak=.5, cell=30); strip('edge', C(.20, .205, .215), .4, .75, seed=82, cell=14); strip('burnt', C(.115, .085, .07), .55, .8, seed=86, cell=24, streak=.3, rough_n=.4); strip('glass', C(.010, .015, .02), .06, 0., seed=90, rough_n=.02, cell=80); strip('white', C(.66, .655, .63), .4, 0., seed=94, wear=.0, cell=60)
hh = h('tyre'); b = np.zeros((hh, N), np.float32); Y, X = np.mgrid[0:hh, 0:N]; b += 1.6 * ((X % 16) < 9) * (Y > hh * .3); strip('tyre', C(.022, .022, .023), .88, 0., b, seed=98, cell=20)
hh = h('cloth'); Y, X = np.mgrid[0:hh, 0:N]; b = .35 * (np.sin(X * 1.57) * np.sin(Y * 1.57)); b = b + 1.6 * noise(hh, N, 26, 105, 2, wrap=True); strip('cloth', C(.62, .62, .61), .92, 0., b.astype(np.float32), seed=102, cell=50)

# ---- (the coloured plain paint: cans, stripes, noses. Its own colour comes from the shape, so here it's white where a shape says so: see `hue` in shapes.mjs) 
# out it goes: the bumps as which way each dot faces
hs = hgt * .8; gx = (np.roll(hs, -1, 1) - np.roll(hs, 1, 1)) * .5; gy = np.gradient(hs, axis=0); nx, ny = -gx * 1.1, gy * 1.1; l = np.sqrt(nx * nx + ny * ny + 1); nrm = np.stack([nx / l, ny / l, 1 / l], -1)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-6), 1 / 2.4) - .055)
to = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); os.makedirs(OUT, exist_ok=True); to(srgb(col * 1.27)).save(OUT + '/army_col.webp', quality=88, method=6); to(nrm * .5 + .5).save(OUT + '/army_nrm.webp', quality=88, method=6); to(np.stack([glow, rough, metal], -1)).save(OUT + '/army_orm.webp', quality=86, method=6)
for f in ('col', 'nrm', 'orm'): print(f, os.path.getsize(f'{OUT}/army_{f}.webp') // 1024, 'KB')
