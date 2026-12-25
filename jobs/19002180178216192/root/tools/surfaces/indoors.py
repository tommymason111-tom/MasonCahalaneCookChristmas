# SANDY BAY, INDOORS: the floors, tiles, panelling and doors of Nan's new house. Each one is laid out exactly as the drawn one was (js/levels/sandybay_tex.js)
from lib import *
OLD = None      # (run.py: what the drawn one was on average)
MADE = {}
def surface(f): MADE[f.__name__] = f; return f

# the colours of a piece of wood: from its rings (late), fine threads along the grain and its pores
def grain(s, w, L, A, id, pale, dark, deep, fibre=(0.3, 0.0011), pores=0.5, ringk=0.55, fine=0.12, tone=0.10, warm=0.0, plen=0.018, pw=0.0007):
    f1, f2 = s.grain(fibre[0], fibre[1], 1.2), s.grain(fibre[0] * 0.6, fibre[1] * 3.2, 1.2); sl = s.noise(0.6, 0.035, 2.0)
    g = w['g']; t = ringk * w['late'] + fine * 0.6 * g(f1) + fine * g(f2) + 0.10 * g(sl) + 0.18
    p = s.grain(plen, pw, 1.0); p = step(1.15, 2.3, g(p)) * (0.35 + 0.65 * (1 - w['f'])) * pores      # (pores: short dark flecks, most of them in the spring wood)
    t = sat(t); c = lay(lay(np.broadcast_to(pale, t.shape + (3,)), dark, t), deep, sat(p * 0.75 + w['knot'] * 0.92 + w['rim'] * 0.4))
    c = c * (1 + tone * w['tone'])[..., None] * (1 + warm * w['tone2'][..., None] * np.array([1, 0.1, -1.2], F)); h = -w['late'] * 0.00002 + g(f1) * 0.000006 - p * 0.00007 - w['knot'] * 0.00002
    return c.astype(F), h.astype(F), p
# the edges of a board: d = metres from its edge. A small rounded edge falling into a thin dark gap
def edge(d, bev=0.0018, gap=0.0006, deep=0.0011): q = sat((d - gap) / bev); return (-deep * (1 - np.sqrt(np.maximum(0, 1 - (1 - q) ** 2)))).astype(F), (1 - step(gap * 0.6, gap * 1.6, d)).astype(F), (1 - step(gap, gap + bev, d)).astype(F)

OFFS = np.array([0, 0.37, 0.71, 0.18, 0.55, 0.88, 0.29, 0.64, 0.06, 0.45, 0.8, 0.22], F)
@surface
def plank():      # light grey-beige oak boards, 0.2 x 1.2 m
    s = Sheet(2.4, 2.4, 1024, 2048, seed=11); r = np.floor(s.y / 0.2).astype(int); u = s.x + OFFS[r % 12] * 1.2; b = np.floor(u / 1.2).astype(int); id = (r * 2 + b % 2) % 24
    L, A = u - b * 1.2, s.y - r * 0.2 - 0.1; w = wood(s, L, A, id, 5, ring=0.0085, n=24, knots=0.5, deep=(0.006, 0.06), side=0.07)
    c, h, p = grain(s, w, L, A, id, rgb((214, 208, 198)), rgb((170, 160, 146)), rgb((112, 100, 86)), tone=0.12, warm=0.008, pores=0.5, ringk=0.62)
    e, gap, bv = edge(np.minimum(0.1 - np.abs(A), np.minimum(L, 1.2 - L))); c = c * (1 - 0.16 * bv - 0.42 * gap)[..., None]
    return s.out(c, h * 2.2 + e, 0.52 - 0.18 * p - 0.22 * w['late'] * 0.5 - 0.35 * gap, k=0.8, mean=OLD('sb_plank'))

@surface
def herring():      # the hall: grey oak blocks, 0.6 x 0.1 m, herringbone, laid slantwise
    M = 12 * np.sqrt(2) * 0.1; s = Sheet(M, M, 1024, seed=12); n = 6; X, Y = (s.x + s.y) / np.sqrt(2) / 0.1, (s.x - s.y) / np.sqrt(2) / 0.1
    dd = np.floor(X) - np.floor(Y); m = np.floor((dd + n) / (2 * n)); xl, yl = X - n * m, Y + n * m; ty = (dd - 2 * n * m) < 0
    t = np.where(ty, np.floor(xl), np.floor(yl)); al = np.where(ty, (yl - t - 1) / n, (xl - t) / n); ac = np.where(ty, xl - t, yl - t); id = (np.mod(t, 12) + 12 * np.mod(m, 2) + 24 * ty).astype(int)
    L, A = al * 0.6, (ac - 0.5) * 0.1; w = wood(s, L, A, id, 9, ring=0.0062, n=48, knots=0.05, deep=(0.004, 0.05), side=0.06, klen=0.6, long=0.7)
    c, h, p = grain(s, w, L, A, id, rgb((150, 143, 133)), rgb((104, 97, 88)), rgb((52, 46, 41)), tone=0.30, warm=0.012, pores=0.7, ringk=0.62)
    e, gap, bv = edge(np.minimum(0.05 - np.abs(A), np.minimum(L, 0.6 - L)), 0.0022, 0.0007, 0.0013); c = c * (1 - 0.22 * bv - 0.5 * gap)[..., None]
    return s.out(c, h * 2.4 + e, 0.5 - 0.2 * p - 0.14 * w['late'] - 0.4 * gap, k=0.8, mean=OLD('sb_herring'))

@surface
def carpet():      # a twist pile, in no colour of its own (each room's carpet is dyed in js/surfaces.js): every tuft two yarns twisted together, cut off level, half a millimetre a dot so it stands being looked at from the floor
    s = Sheet(0.5, 0.5, 1024, seed=21); w1, w2, u1, u2 = s.grain(0.008), s.grain(0.008), s.grain(0.0009), s.grain(0.0009); q = s.points(16400); x, y = s.x + w1 * 0.0006 + u1 * 0.00022, s.y + w2 * 0.0006 + u2 * 0.00022; d, i = s.near(q, 3, x, y)
    def tuft(j):      # one tuft: how high it stands here, and its fibres (they fan out from the middle of each of its two yarns, winding round)
        i0 = i[..., j]; r_ = np.random.default_rng(22); R = lambda a=0, b=1: r_.uniform(a, b, len(q)).astype(F)[i0]; dx = np.mod(x - q[:, 0].astype(F)[i0] + 0.25, 0.5) - 0.25; dy = np.mod(y - q[:, 1].astype(F)[i0] + 0.25, 0.5) - 0.25; la, tall, turn = R(0, 6.283), R(), R(0, 3.1416)
        ax, ay = np.cos(turn), np.sin(turn); a, b = dx * ax + dy * ay, -dx * ay + dy * ax; a = np.abs(a) - 0.00085; r = np.hypot(a, b); th = np.arctan2(b, a) + r / 0.0024 * 1.5; hair = np.cos(5 * th + R(0, 6.283)) + np.cos(9 * th + R(0, 6.283)) + 0.8 * np.cos(14 * th + R(0, 6.283))      # (two yarns, side by side)
        rr = np.hypot(dx, dy); return (sat(1 - (r / 0.0030) ** 2) ** 0.75 * 0.0013 + sat(1 - (rr / 0.0034) ** 2) * 0.0012) * (0.65 + 0.6 * tall) + hair * 0.00007 * sat(r / 0.0008), hair * sat(r / 0.0007)
    H, K = zip(*(tuft(j) for j in range(3))); H, K = np.stack(H, -1), np.stack(K, -1); w = np.exp((H - H.max(-1, keepdims=True)) / 0.00016); w /= w.sum(-1, keepdims=True); h = (H * w).sum(-1); hair = (K * w).sum(-1); tone = (s.r.standard_normal(len(q)).astype(F)[i] * w).sum(-1)      # (where two meet, the taller one's on top and their fibres mix)
    f, g = s.grain(0.0022), s.grain(0.0007); h = h + f * 0.00010 + g * 0.00004; h = s.blur(h, 0.0002); lit = step(0.0002, 0.0024, h)
    v = (0.58 + 0.42 * lit) * (1 + 0.07 * tone + 0.035 * f + 0.045 * g + 0.05 * hair)
    c = v[..., None] * np.array([1, 1, 1], F) * (1 + 0.006 * np.roll(tone, 1)[..., None] * np.array([1, 0, -1.3], F)); return s.out(c, h, 0.02, k=0.42, cav=0.12, mean=rgb((206, 206, 206)))

@surface
def plaster():      # painted walls: the stipple a roller leaves (bumps only; the blue is how high it stands): soft peaks, a few run together, and between them the paint's own skin
    s = Sheet(0.6, 0.6, 1024, seed=31); a, b, c, e, f = s.grain(0.0032), s.grain(0.0075), s.noise(0.09, slope=2.0), s.grain(0.0017), s.grain(0.0009)
    peak = step(-0.5, 1.7, a * 0.62 + b * 0.5 + e * 0.30); h = peak + 0.10 * c + 0.045 * e + 0.014 * f; h = s.blur(h, 0.00042)
    d = s.out(np.ones(h.shape + (3,), F), h * 0.00040, 0, k=1.0); v = s.small(h); d['n'][..., 2] = (sat((v - v.mean()) / 6 / v.std() + 0.5) * 255).astype(np.uint8); del d['c']; return d

@surface
def bfloor():      # light grey stone-effect sheet vinyl
    s = Sheet(1.5, 1.5, 1024, seed=41); a = s.noise(0.45, slope=2.2); wx, wy = s.noise(0.2) * 0.014, s.noise(0.2) * 0.014; b = s.at(s.noise(0.12, slope=1.5), s.x + wx, s.y + wy); v = np.exp(-np.abs(s.at(s.noise(0.3, slope=1.8), s.x + wx * 1.5, s.y + wy * 1.5)) / 0.035); f, g = s.grain(0.0028), s.grain(0.007)
    k = 1 + 0.024 * a + 0.022 * b + 0.026 * f + 0.022 * g - 0.02 * v * step(-0.5, 1.2, b); sp = step(2.0, 3.0, f); sw = step(2.1, 3.0, g); c = rgb('#c3c1bd') * (k - 0.16 * sp + 0.10 * sw)[..., None] * (1 + 0.005 * a[..., None] * np.array([1, 0.2, -1], F))
    return s.out(c, f * 0.00003 + g * 0.00004 + b * 0.00004 - 0.00012 * v, 0.42 + 0.05 * b - 0.15 * v, k=1.0, mean=OLD('sb_bfloor'))

def stone(s, id, n, sx=0.25, seed=0):      # a different bit of the same rock for each tile
    r = np.random.default_rng(seed); q = lambda a, b: r.uniform(a, b, n).astype(F)[id]; ox, oy, tone = q(0, s.w), q(0, s.h), q(-1, 1)
    wx, wy = s.noise(0.22) * 0.012, s.noise(0.22) * 0.012; g = lambda a: s.shift(a, ox, oy)
    return dict(big=g(s.noise(sx, slope=2.0)), mid=g(s.at(s.noise(0.07, slope=1.6), s.x + wx, s.y + wy)), vein=g(np.abs(s.at(s.noise(0.24, 0.13, slope=1.9), s.x + wx * 1.6, s.y + wy * 1.6))), fine=s.grain(0.0026), dots=g(s.grain(0.006)), tone=tone, tx=q(-1, 1), ty=q(-1, 1))
def tiles(s, tw, th, cols, rows, bond=0.5):      # -> which tile, metres from its middle, metres from its edge
    r = np.floor(s.y / th); u = s.x + (r % 2) * tw * bond; b = np.floor(u / tw); X, Y = u - (b + 0.5) * tw, s.y - (r + 0.5) * th; return (np.mod(r, rows) * cols + np.mod(b, cols)).astype(int), X, Y, np.minimum(tw / 2 - np.abs(X), th / 2 - np.abs(Y))
def setin(s, d, g, bev, deep):      # a tile's face, its rounded edge, and the joint round it (g: half its width)
    face = step(g, g + 0.0007, d); q = sat((d - g) / bev); return face, (-deep * (1 - face) - 0.0007 * (1 - np.sqrt(np.maximum(0, 1 - (1 - q) ** 2)))).astype(F)

def stonetile(base, light, old, seed):
    s = Sheet(1.2, 1.2, 1024, seed=seed); id, X, Y, d = tiles(s, 0.6, 0.3, 2, 4); wv = s.noise(0.05) * 0.00025; t = stone(s, id, 8, 0.3, seed); face, h = setin(s, d + wv, 0.0021, 0.0016, 0.0013)
    v = np.exp(-t['vein'] / 0.05) * step(-0.6, 1.0, t['big']); k = 1 + 0.045 * t['tone'] + 0.055 * t['big'] + 0.036 * t['mid'] + 0.024 * t['fine'] - 0.035 * v * (1 if light else -1.6) - 0.10 * step(1.9, 2.8, t['dots']) + 0.05 * step(1.9, 2.8, -t['dots'])
    c = rgb(base) * k[..., None] * (1 + 0.005 * t['big'][..., None] * np.array([1, 0.1, -1.1], F)); gr = rgb((243, 240, 235) if light else (214, 214, 211)) * (1 + 0.05 * s.grain(0.002) + 0.04 * s.noise(0.05))[..., None]; c = lay(gr, c, face) * (1 - 0.10 * np.exp(-((d - 0.0027) / 0.0008) ** 2))[..., None]
    h = h + face * (t['tx'] * X + t['ty'] * Y) * 0.0035 + face * (t['mid'] * 0.00006 + t['fine'] * 0.00001 - v * 0.00005) + (1 - face) * s.grain(0.0018) * 0.00006
    return s.out(c, h, face * (0.62 + 0.05 * t['mid'] - 0.12 * v) + 0.05 * (1 - face), k=0.9, mean=OLD(old))
@surface
def tileL(): return stonetile((202, 198, 191), True, 'sb_tileL', 51)
@surface
def tileD(): d = stonetile((128, 129, 129), False, 'sb_tileD', 51); d['n_is'] = 'tileL'; return d

@surface
def marble():      # the en-suite: polished marble-effect tiles, 0.5 x 0.25 m, stacked
    s = Sheet(1.0, 1.0, 1024, seed=61); id, X, Y, d = tiles(s, 0.5, 0.25, 2, 4, 0); t = stone(s, id, 8, 0.25, 62); r = np.random.default_rng(63); ox, oy = r.random(8).astype(F)[id], r.random(8).astype(F)[id]
    a, b = s.noise(0.35, slope=2.0) * 0.09, s.noise(0.35, slope=2.0) * 0.09; a2, b2 = s.noise(0.05, slope=1.6) * 0.007, s.noise(0.05, slope=1.6) * 0.007
    sl = lambda q: s.shift(s.at(q, s.x + a + a2, s.y * 1.0 + b + b2), ox, oy); n1, n2, n3 = sl(s.noise(0.5, slope=2.4)), sl(s.noise(0.22, slope=2.2)), sl(s.noise(0.3, slope=1.5)); w = step(-0.4, 1.4, n3)
    v = np.exp(-np.abs(n1) / 0.035) * w * 0.55 + np.exp(-np.abs(n1 + 0.1) / 0.16) * w * 0.25 + np.exp(-np.abs(n2) / 0.02) * step(0.2, 1.4, -n3) * 0.28; cl = step(-1.5, 1.8, t['big'])
    c = lay(rgb('#ece2d1') * (0.975 + 0.05 * cl + 0.02 * t['tone'] + 0.012 * t['mid'])[..., None], rgb((158, 138, 112)), sat(v * 0.7)); face, h = setin(s, d, 0.0011, 0.0010, 0.0009)
    c = lay(rgb((176, 171, 161)) * (1 + 0.04 * s.grain(0.002))[..., None], c, face); h = h + face * (t['tx'] * X + t['ty'] * Y) * 0.0025 + face * t['mid'] * 0.00002
    return s.out(c, h, face * 0.88 + 0.05, k=0.9, mean=OLD('sb_marble'))

@surface
def metro():      # the kitchen: white bevelled metro tiles, 0.2 x 0.1 m, half-bond
    s = Sheet(0.4, 0.4, 512, seed=71); id, X, Y, d = tiles(s, 0.2, 0.1, 2, 4); r = np.random.default_rng(72); q = lambda: r.uniform(-1, 1, 8).astype(F)[id]; g = 0.0018; face = step(g, g + 0.0006, d); e = sat((d - g) / 0.0125); bev = np.minimum(e, 1); rim = np.exp(-((d - g - 0.0125) / 0.0009) ** 2)
    h = -0.0016 * (1 - face) + 0.0042 * s.blur(bev, 0.0006) + face * ((q() * X + q() * Y) * 0.006 + s.noise(0.05, slope=2.0) * 0.00007) + (1 - face) * s.grain(0.0016) * 0.00005
    c = lay(rgb((214, 211, 205)) * (1 + 0.05 * s.grain(0.0016) + 0.05 * s.noise(0.03))[..., None], rgb((246, 246, 243)) * (1 + 0.012 * q() + 0.006 * s.noise(0.04) - 0.02 * (1 - e) + 0.02 * rim)[..., None], face) * (1 - 0.09 * np.exp(-((d - g) / 0.0012) ** 2))[..., None]
    return s.out(c, h, face * 0.95 + 0.04, k=0.85, mean=OLD('sb_metro'))

@surface
def wave():      # the living room's silver-grey wallpaper: soft pleats, twelve to the metre, gently waving, a fine woven emboss and a pearly shine
    s = Sheet(1.0, 1.0, 512, seed=81); wv = s.x * 12 + np.sin(s.y * 4 * np.pi + 1.5 * np.sin(s.x * 2 * np.pi)) * 0.18; f = wv - np.floor(wv); a = 2 * np.pi * f; sh, hi = np.sin(a), np.maximum(0, np.sin(a - 0.6)) ** 6
    th = np.sin(s.y * 2 * np.pi * 330) * 0.5 + 0.5 * np.sin(s.x * 2 * np.pi * 250 + s.noise(0.02) * 0.6); n = s.grain(0.003); k = 0.86 + sh * 0.085 + hi * 0.17 + th * 0.012 + n * 0.018
    return s.out(rgb((196, 192, 184)) ** 1.0 * (k[..., None] ** 2.2), np.sin(a - 0.5) * 0.0011 + th * 0.00002 + n * 0.00003, 0.34 + 0.2 * hi + 0.04 * n, k=0.7, mean=OLD('sb_wave'))

@surface
def tng():      # the vaulted ceiling: white painted tongue and groove, ten boards to the metre
    s = Sheet(1.0, 1.0, 512, seed=91); r = np.floor(s.y / 0.1); Y = s.y - (r + 0.5) * 0.1; d = 0.05 - np.abs(Y); r1 = np.random.default_rng(92).uniform(-1, 1, 10).astype(F)[r.astype(int) % 10]; v = sat(1 - d / 0.0045); b = s.grain(0.25, 0.0016, 1.2); n = s.noise(0.2, 0.03)
    c = rgb('#fdf5f5') * (1 + 0.014 * r1 + 0.012 * b + 0.01 * n - 0.20 * v ** 1.6 - 0.2 * np.exp(-(d / 0.0011) ** 2))[..., None]; return s.out(c, -0.0028 * v + b * 0.000035, 0.34 * (1 - v), k=0.8, mean=OLD('sb_tng'))

@surface
def oak():      # the oak doors' veneer: tall leaves of it 0.2 m wide, book-matched, crown-cut
    s = Sheet(1.0, 2.0, 1024, 1024, seed=101); b = np.floor(s.x / 0.2); X = s.x - (b + 0.5) * 0.2; X = np.where(b % 2 > 0, -X, X); id = np.array([0, 0, 1, 1, 2])[b.astype(int) % 5]
    w = wood(s, s.y, X, id, 103, ring=0.0105, n=3, knots=0, deep=(0.006, 0.02), side=0.02, wander=0.02, long=1.5); f = lambda q: q; s2 = s
    w['tone'] = np.random.default_rng(5).uniform(-1, 1, 5).astype(F)[b.astype(int) % 5]; g1, g2 = s.grain(0.0011, 0.35, 1.2), s.grain(0.0035, 0.3, 1.2); sl = s.noise(0.05, 0.8, 2.0); p = step(1.2, 2.3, s.grain(0.0008, 0.02, 1.0)) * (0.4 + 0.6 * (1 - w['f'])); ray = step(2.0, 2.8, s.grain(0.004, 0.0015, 1.4))
    t = sat(0.16 + 0.55 * w['late'] + 0.09 * g1 + 0.12 * g2 + 0.12 * sl); c = lay(lay(np.broadcast_to(rgb((226, 172, 100)), t.shape + (3,)), rgb((190, 128, 60)), t), rgb((120, 72, 30)), p * 0.42) * (1 + 0.06 * w['tone'] + 0.05 * ray)[..., None]; seam = np.exp(-((0.1 - np.abs(X)) / 0.0006) ** 2)
    return s.out(c * (1 - 0.12 * seam)[..., None], -w['late'] * 0.00003 + g1 * 0.000012 - p * 0.00008, 0.40 - 0.2 * p, k=1.0, mean=OLD('sb_oak'))

def blackwood(top):
    s = Sheet(1.0, 1.0, 512, seed=111); r = np.floor(s.y * 11); A = s.y - (r + 0.5) / 11; w = wood(s, s.x, A, r.astype(int), 113, ring=0.0075, n=11, knots=0, deep=(0.01, 0.05), side=0.05, long=1.0); a, b, m = s.grain(0.3, 0.0022, 1.2), s.grain(0.12, 0.0045, 1.2), s.noise(0.5, 0.05); fl = step(1.3, 2.4, s.grain(0.03, 0.0024, 1.2)); q = 0.45 if top else 1
    k = 1 + q * (0.30 * (w['late'] - 0.3) * -0.7 + 0.075 * a + 0.09 * b + 0.05 * m + 0.05 * w['tone'] + 0.24 * fl); return s.out(rgb((74, 74, 76) if top else (88, 87, 88)) * k[..., None], (a * 0.00003 + b * 0.00004 + fl * 0.00006 - w['late'] * 0.00006), 0.36 + 0.1 * fl + 0.03 * a, k=1.2, mean=OLD('sb_ktop' if top else 'sb_kwood'))
@surface
def kwood(): return blackwood(False)
@surface
def ktop(): d = blackwood(True); d['n_is'] = 'kwood'; return d

@surface
def rug():      # the striped rug: the same stripes, in woven loops
    v = 171
    def R():
        nonlocal v; v = v * 16807 % 2147483647; return v / 2147483647
    C = ['#9a9a98', '#5a5b5d', '#d8d2c4', '#b8b6b2', '#c9a03a', '#6e6f71', '#e2ddd0', '#8a8a88', '#4a4b4d', '#c4c0b6', '#d0a844', '#a8a8a6']; s = Sheet(2.0, 0.5, 1024, 256, seed=121); col = np.zeros((s.H, s.W, 3), F); x = 0; i = 0; wob = s.noise(0.02, 0.012) * 0.0006
    while x < 512: sw = 6 + R() * 26; m = (s.x + wob) >= x / 512 * 2; col[m] = rgb(C[i % 12]); x += sw; i += 1
    row = s.y / 0.5 * 64; lp = s.x / 2 * 400 + 0.5 * (np.floor(row) % 2); dx, dy = lp - np.floor(lp) - 0.5, row - np.floor(row) - 0.5; loop = np.sqrt(sat(1 - (dx * 2) ** 2 * 0.9 - (dy * 2) ** 2 * 0.9)); n = s.grain(0.005)
    return s.out(col * (0.72 + 0.34 * loop + 0.045 * n + 0.03 * s.noise(0.15))[..., None], loop * 0.0016 + n * 0.0002, 0.02, k=0.5, mean=OLD('sb_rugS'))
