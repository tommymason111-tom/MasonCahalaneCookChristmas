# The papers and the rug (all drawn here): python pics.py <folder>
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
out = sys.argv[1]; K = 3
def sheet(n, bg): return Image.new('RGB', (n * K, n * K), bg)
def done(im, name): im.resize((im.width // K, im.height // K), Image.LANCZOS).save(f'{out}/{name}.png')
def flake(d, x, y, r, c, w):
    for k in range(6):
        a = k * math.pi / 3; e = lambda q, da: (x + r * q * math.cos(a + da), y + r * q * math.sin(a + da)); d.line([(x, y), e(1, 0)], fill=c, width=w)
        for q, l in ((0.42, 0.24), (0.68, 0.22)):
            for s in (-1, 1): p = e(q, 0); d.line([p, (p[0] + r * l * math.cos(a + s * math.pi / 3), p[1] + r * l * math.sin(a + s * math.pi / 3))], fill=c, width=w)
def star(d, x, y, r, c, rot=0, n=5, q=0.42): d.polygon([(x + (r if i % 2 == 0 else r * q) * math.sin(rot + i * math.pi / n), y - (r if i % 2 == 0 else r * q) * math.cos(rot + i * math.pi / n)) for i in range(n * 2)], fill=c)
def wrapd(f, n, pts):
    for x, y in pts:
        for a in (-1, 0, 1):
            for b in (-1, 0, 1): f((x + a * n) * K, (y + b * n) * K)
n = 768
# red, with gold snowflakes, big and small. (_f: where the foil is)
def two(name, bg, fg, draw):
    for suf, b, c in (('', bg, fg), ('_f', '#000000', '#ffffff')): im = sheet(n, b); draw(ImageDraw.Draw(im), c); done(im, name + suf)
two('redflake', '#9c1420', '#d9ad55', lambda d, c: ([wrapd(lambda x, y: flake(d, x, y, 92 * K, c, 7 * K), n, [(192, 192), (576, 576)]), wrapd(lambda x, y: flake(d, x, y, 44 * K, c, 4 * K), n, [(576, 192), (192, 576)]), wrapd(lambda x, y: d.ellipse([x - 7 * K, y - 7 * K, x + 7 * K, y + 7 * K], fill=c), n, [(384, 0), (0, 384), (384, 384), (0, 0), (384, 192), (384, 576), (192, 384), (576, 384)])]))
rnd = random.Random(5)
two('navystar', '#16264d', '#dcb765', lambda d, c: (rnd.seed(5), [wrapd(lambda x, y, r=r, t=t: star(d, x, y, r * K, c, t), n, [(rnd.random() * n, rnd.random() * n)]) for r, t in [(rnd.choice([13, 18, 26, 40]), rnd.random() * 1.2) for _ in range(62)]]))
two('greendot', '#1d4a35', '#efe3c4', lambda d, c: [wrapd(lambda x, y: d.ellipse([x - 17 * K, y - 17 * K, x + 17 * K, y + 17 * K], fill=c), n, [((i + 0.5 * (j % 2)) * 128, j * 96) for i in range(6) for j in range(8)])])
# brown paper, white trees printed on it
im = sheet(n, '#b08a5c'); d = ImageDraw.Draw(im)
def tree(x, y, s=1.0):
    for i in range(3): w = (34 + i * 16) * K * s; t = y + (i * 34 - 60) * K * s; d.polygon([(x, t), (x - w, t + 52 * K * s), (x + w, t + 52 * K * s)], fill='#f4ecdc')
    d.rectangle([x - 6 * K * s, y + 60 * K * s, x + 6 * K * s, y + 80 * K * s], fill='#f4ecdc')
wrapd(lambda x, y: tree(x, y, 0.9), n, [(128, 128), (640, 128), (384, 384), (128, 640), (640, 640)]); wrapd(lambda x, y: tree(x, y, 0.55), n, [(384, 130), (128, 390), (640, 390), (384, 640)]); done(im, 'krafttree')
# tartan
a = np.zeros((n, n, 3)); a[:] = (0.52, 0.06, 0.08); S = [(0, 130, (0.05, 0.16, 0.10), 0.75), (40, 14, (0.9, 0.86, 0.7), 0.6), (190, 60, (0.04, 0.08, 0.2), 0.7), (214, 8, (0.88, 0.70, 0.25), 0.8), (300, 8, (0.9, 0.86, 0.7), 0.5)]
for ax in (0, 1):
    for rep in (0, 384):
        for s0, w, c, k in S:
            sl = [slice(None)] * 2; sl[ax] = slice(s0 + rep, min(n, s0 + rep + w)); a[tuple(sl)] = a[tuple(sl)] * (1 - k * 0.5) + np.array(c) * k * 0.5
y, x = np.mgrid[:n, :n]; a *= (0.93 + 0.07 * (((x + y) // 3) % 2))[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).save(f'{out}/tartan.png')
# the rug: 1.05 x 3.3 m, knitted-looking, a stitch at a time
gw, gh = 150, 470; g = np.zeros((gh, gw), int)
def put(cx, cy, rows, v=1):
    h = len(rows); w = len(rows[0])
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c != '.':
                X, Y = cx - w // 2 + i, cy - h // 2 + j
                if 0 <= X < gw and 0 <= Y < gh: g[Y, X] = v if c == '#' else 2
def big(cx, cy, R=21, v=1):
    for j in range(-R, R + 1):
        for i in range(-R, R + 1):
            x_, y_ = abs(i), abs(j); m, k = max(x_, y_), min(x_, y_); on = (k == 0 and m <= R) or (m == k and m <= R * 0.72) or (m > 5 and k <= 4 and (m - k) in (7, 8) and m < R * 0.62) or (k <= 5 and (m - k) in (13, 14)) or (m + k == 5) or (m == k + 1 and 5 < m < R * 0.6 and False) or (R * 0.40 < m < R * 0.62 and m - k in (3,) and k > 5)
            if on: g[cy + j, cx + i] = v
for q, v in ((3, 1), (4, 1), (8, 2), (9, 1), (10, 2)): g[q:gh - q, q] = g[q:gh - q, gw - 1 - q] = v; g[q, q:gw - q] = g[gh - 1 - q, q:gw - q] = v
for Y in range(16, gh - 16, 6):
    for X in (15, gw - 16): g[Y, X] = 1; g[Y + 1, X - 1:X + 2] = 1; g[Y + 2, X] = 1
for X in range(22, gw - 20, 6):
    for Y in (15, gh - 18): g[Y, X] = 1; g[Y + 1, X - 1:X + 2] = 1; g[Y + 2, X] = 1
dee = ["#.#...#.#..........", "#.##.##.#..........", ".#.###.#...........", "..#####............", "....##.............", "...####............", "..######...........", "....####...........", "....#####..........", ".....############..", ".....#############.", ".....##############", ".....############.#", ".....##.......##...", ".....##.......##...", ".....#.........#...", ".....#.........#...", "....##........##..."]
bands = [40, 108, 172, 235, 298, 362, 430]
for i, cy in enumerate(bands):
    if i % 2 == 0: big(gw // 2, cy, 21); put(33, cy, ["..#..", ".###.", "##2##", ".###.", "..#.."]); put(gw - 34, cy, ["..#..", ".###.", "##2##", ".###.", "..#.."]); [put(gw // 2 + s * 30, cy + t * 14, ["#.#", ".#.", "#.#"]) for s in (-1, 1) for t in (-1, 1)]
    else: put(gw // 2 - 26, cy, dee); put(gw // 2 + 26, cy, [r[::-1] for r in dee]); put(gw // 2, cy, ["..#..", ".###.", "..#..", ".###.", "#####", "..2.."])
for cy in [(bands[i] + bands[i + 1]) // 2 for i in range(6)]:
    for X in range(24, gw - 22): g[cy + (0 if (X // 3) % 2 else 1), X] = 1; g[cy - 5 + (1 if (X // 3) % 2 else 0), X] = 2
sw, sh = 12, 12; C = np.array([(0.21, 0.006, 0.014), (0.62, 0.54, 0.40), (0.42, 0.25, 0.07)]); W, H = gw * sw, gh * sh; yy, xx = np.mgrid[:H, :W]; u = (xx % sw) / sw; col = xx // sw; half = np.abs(u - 0.5) * 2
shift = (np.where(u < 0.5, u * 2, 2 - u * 2) * 0.55 * sh); Y2 = (yy + shift).astype(int); row = np.clip(Y2 // sh, 0, gh - 1); v = (Y2 % sh) / sh; idx = g[row, col]; hgt = np.sqrt(np.clip(np.sin(np.clip(np.where(u < 0.5, u, 1 - u) * 2, 0.02, 0.98) * math.pi), 0, 1)) * (0.55 + 0.45 * np.sin(v * math.pi)); r = np.random.default_rng(2); per = r.random((gh, gw))[row, col]; fib = r.random((H, W)) * 0.5 + 0.5 * np.sin((v * 5 + u * 3) * TAU) * 0.3 if False else r.random((H, W))
c = C[idx] * (0.80 + 0.30 * per)[..., None] * (0.35 + 0.65 * hgt)[..., None] * (0.90 + 0.2 * fib)[..., None]; g8 = lambda l: (np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055).clip(0, 1) * 255).astype('u1')
Image.fromarray(g8(c)).save(f'{out}/rug.png'); Image.fromarray((hgt * 255).astype('u1')).save(f'{out}/rug_h.png'); print('ok', W, H)
