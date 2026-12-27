# The squad's one picture, painted by sums: colour, bumps (normal), and glow/roughness/metal. 1024 square, in strips that run right across and join up at the ends (soft.mjs STRIP says which is where).
#   python3 tools/army/paint.py [folder]      writes assets/hero/army_foot_col.webp, _nrm.webp, _orm.webp
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFont
N = 1024; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'assets/hero')
S = dict(cloth=(0, 216), camo=(216, 432), web=(432, 576), hard=(576, 640), edge=(640, 688), rubber=(688, 752), metal=(752, 800), red=(800, 832), glass=(832, 864), sign=(864, 1024))
col = np.zeros((N, N, 3), np.float32); hgt = np.zeros((N, N), np.float32); rough = np.full((N, N), .8, np.float32); metal = np.zeros((N, N), np.float32); glow = np.zeros((N, N), np.float32)
def noise(h, w, fx, fy, seed, octs=4, k=.5):      # (soft lumps that join up left to right)
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a = 1; t = 0
    for i in range(octs):
        nx, ny = max(1, fx << i), max(1, fy << i); g = r.random((ny + 1, nx)).astype(np.float32); y = np.arange(h) / h * ny; x = np.arange(w) / w * nx; y0 = y.astype(int); x0 = x.astype(int); u = (x - x0); v = (y - y0); u = u * u * (3 - 2 * u); v = (v * v * (3 - 2 * v))[:, None]
        o += a * ((g[y0][:, x0 % nx] * (1 - u) + g[y0][:, (x0 + 1) % nx] * u) * (1 - v) + (g[y0 + 1][:, x0 % nx] * (1 - u) + g[y0 + 1][:, (x0 + 1) % nx] * u) * v); t += a; a *= k
    return o / t
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, k): k = np.asarray(k); return a + (b - a) * (k[..., None] if k.ndim == 2 else k)
def rgb(*c): return np.array(c, np.float32)
def lines(h, fn, ss=2):
    im = Image.new('L', (N * ss, h * ss), 0); d = ImageDraw.Draw(im); fn(d, ss); return np.asarray(im.resize((N, h), Image.LANCZOS), np.float32) / 255
def put(s, c, h, r, m=0, g=None):
    a, b = S[s]; col[a:b] = c; hgt[a:b] = h; rough[a:b] = r; metal[a:b] = m
    if g is not None: glow[a:b] = g
# ---- cloth: big soft folds across it, pulled lines, a fine weave with a thicker thread every so often, seams with stitches. The black and the green both
def folds(h, seed):
    x, y = np.meshgrid(np.arange(N) / N, np.arange(h) / h); o = np.zeros((h, N), np.float32)
    for i in range(3):
        w = noise(h, N, 4 + i * 2, 2, seed + i, 3) * 2.2; q = noise(h, N, 5 + i * 3, 3 + i * 2, seed + 10 + i, 2); f = np.sin((y * (2.6 + i * 1.7) + w + np.sin(x * 2 * np.pi * (1 + i)) * .35) * 2 * np.pi); o += (1 - np.abs(f)) ** 2.2 * step(.38, .66, q) * (1 - i * .22)
    return o
def weave(h):
    x, y = np.meshgrid(np.arange(N), np.arange(h)); rip = np.maximum(step(1.2, .3, np.abs(x % 12 - 6.)), step(1.2, .3, np.abs(y % 12 - 6.))); return .15 + rip * .7
def seams(h, ys, xs):
    def f(d, s):
        for y in ys:
            d.line([(0, y * s), (N * s, y * s)], fill=255, width=s)
            for x in range(0, N, 5): d.line([(x * s, (y + 5) * s), ((x + 2.6) * s, (y + 5) * s)], fill=170, width=s)
        for x in xs:
            d.line([(x * s, 0), (x * s, h * s)], fill=255, width=s)
            for y in range(0, h, 5): d.line([((x + 5) * s, y * s), ((x + 5) * s, (y + 2.6) * s)], fill=170, width=s)
    return lines(h, f)
h = 216; fo = folds(h, 3); wv = weave(h); se = seams(h, (70,), (0, 512)); n1 = noise(h, N, 6, 2, 21); n2 = noise(h, N, 60, 14, 22); H = fo * 3.4 + wv * .16 + n2 * .35 - se * .9
c = rgb(.040, .044, .054) * (.72 + .5 * n1 + .25 * n2 + .20 * np.clip(fo, 0, 1) + .12 * wv)[..., None]; c = mix(c, rgb(.115, .115, .12), step(.55, 1.2, fo) * .25 + step(.66, .85, n2) * .18); c = c * (1 - .45 * se)[..., None]; put('cloth', c, H, .93 - .03 * np.clip(fo, 0, 1))
# (the soldiers': four colours of leaf and mud, our own splodges)
fo = folds(h, 41); a = noise(h, N, 12, 3, 31, 3, .55) + .16 * (noise(h, N, 70, 15, 32, 2) - .5); b = noise(h, N, 14, 3, 33, 3, .55) + .16 * (noise(h, N, 70, 15, 34, 2) - .5); e = noise(h, N, 17, 4, 35, 3, .55) + .18 * (noise(h, N, 80, 17, 36, 2) - .5)
c = np.ones((h, N, 3), np.float32) * rgb(.150, .160, .068); c = mix(c, rgb(.055, .080, .030), step(.505, .52, a)); c = mix(c, rgb(.098, .060, .030), step(.55, .565, b)); c = mix(c, rgb(.235, .215, .118), step(.60, .615, e)); c = mix(c, rgb(.022, .026, .018), step(.60, .612, noise(h, N, 22, 4, 37, 3, .5)))
c = c * (.80 + .22 * n1 + .16 * n2 + .22 * np.clip(fo, 0, 1) + .10 * wv)[..., None] * (1 - .45 * se)[..., None]; put('camo', c, fo * 3.4 + wv * .16 + n2 * .35 - se * .9, .93 - .03 * np.clip(fo, 0, 1))
# ---- webbing: coarse nylon, rows of tape sewn down every inch and a half
h = 144; x, y = np.meshgrid(np.arange(N), np.arange(h)); row = np.abs((y % 24) - 12.); tape = step(8.2, 6.6, row); loop = (x % 21); tack = step(2.2, 1., np.abs(loop - 10.5)) * tape; rib = .5 + .5 * np.sin(y * np.pi / 1.5); n1 = noise(h, N, 8, 2, 51); n2 = noise(h, N, 90, 14, 52); gr = .5 + .25 * np.sin(x * np.pi / 1.5) + .25 * np.cos(y * np.pi / 1.5)
c = rgb(.150, .150, .150) * (.70 + .34 * n1 + .30 * n2 + .16 * tape - .34 * tack)[..., None]; c = mix(c, rgb(.26, .24, .21), step(.62, .82, noise(h, N, 24, 5, 53)) * .34); put('web', c, tape * 1.5 - tack * 1.3 + rib * tape * .22 + gr * (1 - tape) * .3 + n2 * .3, .90 - .06 * tape)
# ---- hard shell: helmets, pads, the shield: a fine pebbled paint, rubbed and scuffed
def scratch(h, n, seed, lo, hi):
    r = np.random.default_rng(seed)
    def f(d, s):
        for _ in range(n):
            x, y, l, a = r.random() * N, r.random() * h, r.uniform(lo, hi), r.normal(0, .6); v = int(r.uniform(70, 230)); wd = max(1, round(r.uniform(.4, 1.2) * s))
            for o in (-N, 0, N): d.line([((x + o) * s, y * s), ((x + o + np.cos(a) * l) * s, (y + np.sin(a) * l) * s)], fill=v, width=wd)
    return lines(h, f)
h = 64; n1 = noise(h, N, 10, 1, 61); n2 = noise(h, N, 256, 16, 62, 2); sc = scratch(h, 150, 63, 4, 46); sm = step(.55, .8, noise(h, N, 26, 3, 64)); c = rgb(.150, .152, .150) * (.74 + .4 * n1 + .12 * n2)[..., None]; c = mix(c, rgb(.36, .35, .33), np.clip(sc * .5 + sm * .16, 0, 1)); put('hard', c, n2 * .5 - sc * .5, .50 + .22 * n2 + .10 * sm - .12 * sc)
# (its edges: rubbed paler)
h = 48; n = noise(h, N, 80, 3, 71); yy = np.abs((np.arange(h) + .5) / 24 % 1 * 2 - 1)[:, None]; w = step(0, .3, .05 + .7 * n - yy * .7); c = mix(np.ones((h, N, 3), np.float32) * rgb(.15, .15, .15), rgb(.42, .41, .39), w * .8); put('edge', c, -w * .3, .55 - .1 * w)
# ---- leather and rubber: boots and gloves, creased, dusty
h = 64; n1 = noise(h, N, 14, 2, 81); n2 = noise(h, N, 120, 9, 82, 3); cr = (1 - np.abs(noise(h, N, 30, 3, 83, 3) * 2 - 1)) ** 5; c = rgb(.140, .136, .130) * (.70 + .40 * n1 + .25 * n2 - .35 * cr)[..., None]; c = mix(c, rgb(.30, .26, .20), step(.55, .85, noise(h, N, 20, 3, 84)) * .32); put('rubber', c, n2 * .7 - cr * 1.6, .60 + .2 * n2 + .1 * cr)
# ---- gun metal
h = 48; n1 = noise(h, N, 16, 1, 91); n2 = noise(h, N, 200, 10, 92, 2); sc = scratch(h, 130, 93, 5, 50); c = rgb(.085, .087, .092) * (.75 + .5 * n1)[..., None]; c = mix(c, rgb(.42, .42, .42), np.clip(sc * .5 + step(.66, .82, n1) * .2, 0, 1)); put('metal', c, n2 * .2 - sc * .3, .40 + .18 * n2 - .08 * sc, .82)
# ---- where something's come off: dark red, wet, nothing in it
h = 32; n1 = noise(h, N, 40, 2, 101); n2 = noise(h, N, 140, 6, 102, 3); c = mix(np.ones((h, N, 3), np.float32) * rgb(.13, .004, .004), rgb(.24, .009, .007), n1 * .7 + n2 * .4); put('red', c, n1 * 1.2 + n2 * .7, .5 + .2 * n2, .85)
# ---- goggle glass and windows: near black, a cold sheen, a warm band low down
h = 32; x, y = np.meshgrid(np.arange(N) / N, np.arange(h) / h); n1 = noise(h, N, 6, 1, 111); c = mix(np.ones((h, N, 3), np.float32) * rgb(.018, .024, .032), rgb(.10, .052, .018), step(.35, 1., y) * .8); c = mix(c, rgb(.05, .09, .12), step(.45, 0, y) * .7); put('glass', c, np.zeros((h, N), np.float32), .07 + .05 * n1, .55)
# ---- the signs: the badge, the name, a small patch, the name for a back, a lamp
im = Image.new('RGB', (N * 2, 160 * 2), (26, 27, 30)); d = ImageDraw.Draw(im); ft = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(s):
    try: return ImageFont.truetype(ft, s)
    except Exception: return ImageFont.load_default(s)
def text(box, t, s, f):
    F = font(s); b = d.textbbox((0, 0), t, font=F); w, hh = int(b[2] - b[0]), int(b[3] - b[1]); T = Image.new('L', (w + 8, hh + 8), 0); ImageDraw.Draw(T).text((4 - b[0], 4 - b[1]), t, fill=255, font=F); x0, y0, x1, y1 = [v * 2 for v in box]; T = T.resize((x1 - x0, y1 - y0), Image.LANCZOS); im.paste(f, (x0, y0), T)
two = lambda P: [(2 * x, 2 * y) for x, y in P]; W = (226, 226, 220)
d.polygon(two(((16, 12), (144, 12), (150, 84), (80, 152), (10, 84))), fill=W); d.polygon(two(((24, 20), (136, 20), (141, 81), (80, 141), (19, 81))), fill=(24, 30, 44))
d.polygon(two(((62, 30), (98, 30), (104, 44), (124, 96), (106, 90), (94, 102), (80, 92), (66, 102), (54, 90), (36, 96), (56, 44))), fill=W); d.line([(134, 62), (186, 62)], fill=(24, 30, 44), width=4); d.line([(150, 90), (142, 180)], fill=(24, 30, 44), width=3); d.line([(170, 90), (178, 180)], fill=(24, 30, 44), width=3); text((50, 108, 110, 122), 'C.A.P.E.', 60, W)
text((178, 22, 622, 138), 'C.A.P.E.', 200, W); d.rectangle([648 * 2, 8 * 2, 792 * 2, 48 * 2], fill=(30, 31, 34)); text((656, 15, 784, 41), 'C.A.P.E.', 90, W); d.rectangle([648 * 2, 56 * 2, 984 * 2, 152 * 2], fill=(22, 23, 26)); d.rectangle([652 * 2, 60 * 2, 980 * 2, 148 * 2], outline=W, width=5); text((668, 74, 964, 134), 'C.A.P.E.', 200, W)
a = np.asarray(im.resize((N, 160), Image.LANCZOS), np.float32) / 255; a = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4).astype(np.float32); n = noise(160, N, 80, 12, 121); wear = step(.60, .74, noise(160, N, 60, 10, 122)); lum = a.mean(-1); L = np.zeros((160, N), bool); L[6:28, 998:1020] = True; a = a * (.8 + .3 * n)[..., None]; a = mix(a, a * .35, wear * step(.2, .5, lum) * .7); a[L] = (.95, .97, 1.); put('sign', a, lum * .5 - wear * .2, .72 + .1 * n)
# out it goes: the bumps as which way each dot faces
gx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) * .5; gy = np.zeros_like(hgt)
for a_, b_ in S.values(): gy[a_:b_] = np.gradient(hgt[a_:b_], axis=0)
nx, ny = -gx * 1.5, gy * 1.5; l = np.sqrt(nx * nx + ny * ny + 1); nrm = np.stack([nx / l, ny / l, 1 / l], -1)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-6), 1 / 2.4) - .055)
to = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); os.makedirs(OUT, exist_ok=True); F = OUT + '/army_foot_'
to(srgb(col)).save(F + 'col.webp', quality=88, method=6); to(nrm * .5 + .5).save(F + 'nrm.webp', quality=88, method=6); to(np.stack([glow, rough, metal], -1)).save(F + 'orm.webp', quality=86, method=6)
for f in ('col', 'nrm', 'orm'): print(f, os.path.getsize(F + f + '.webp') // 1024, 'KB')
