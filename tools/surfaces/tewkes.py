# TEWKES ROAD, INDOORS AND OUT: each laid out as the drawn one was (js/levels/tewkes_tex.js, kit.js, furniture.js)
from lib import *
from indoors import grain, edge, tiles, setin, stone
OLD = None
MADE = {}
def surface(f): MADE[f.__name__] = f; return f
NEUTRAL = rgb((206, 206, 206))      # (what's dyed in the game averages this)
pick = lambda seed, n, id, a=-1, b=1: np.random.default_rng(seed).uniform(a, b, n).astype(F)[id]
one = lambda s, c: np.broadcast_to(rgb(c) if not isinstance(c, np.ndarray) else c, (s.H, s.W, 3)).astype(F)

# ---------------------------------------------------------------- indoors
@surface
def slate():      # the kitchen floor: big riven slate-grey tiles, 0.6 m
    s = Sheet(1.2, 1.2, 1024, seed=201); id, X, Y, d = tiles(s, 0.6, 0.6, 2, 2, 0); t = stone(s, id, 4, 0.22, 202); r = np.random.default_rng(203); ox, oy = r.random(4).astype(F)[id] * 1.2, r.random(4).astype(F)[id] * 1.2
    # (riven: it splits in thin sheets, so its face is low steps with curling edges, all running one way)
    a = s.at(s.noise(0.36, 0.13, 2.8) + 0.10 * s.noise(0.05, 0.03, 1.8), s.x + s.y, s.y); a = s.shift(a, ox, oy); q = a * 1.45; f = q - np.floor(q); lev = np.floor(q) + step(0.86, 1.0, f); lip = np.exp(-((f - 0.93) / 0.045) ** 2)
    wv = s.noise(0.04, slope=1.4) * 0.0004; face, h = setin(s, d + wv, 0.0026, 0.0022, 0.0016); fine = s.grain(0.0022); mid = s.shift(s.at(s.noise(0.05, 0.022, 2.0), s.x + s.y, s.y), ox, oy)
    k = 1 + 0.09 * t['tone'] + 0.05 * t['big'] + 0.055 * mid + 0.045 * fine + 0.12 * (lev % 2 - 0.5) + 0.05 * np.sin(lev * 2.6 + id) + 0.22 * lip * step(-0.8, 1, mid); c = rgb((60, 62, 66)) * k[..., None] * (1 + 0.008 * t['big'][..., None] * np.array([1, 0.1, -1.0], F))
    c = lay(rgb((46, 48, 52)) * (1 + 0.08 * s.grain(0.002))[..., None], c, face); h = h + face * (s.blur(lev, 0.0010) * 0.00075 + mid * 0.00013 + fine * 0.000018 + (t['tx'] * X + t['ty'] * Y) * 0.002)
    return s.out(c, h, face * (0.46 + 0.05 * mid - 0.06 * fine) + 0.03, k=1.0, mean=OLD('tk_slate'))

@surface
def metrok():      # white metro tiles, slim ones: 125 x 31 mm, half-bond, flat glaze with a soft edge
    s = Sheet(0.5, 0.5, 512, seed=211); id, X, Y, d = tiles(s, 0.125, 0.03125, 4, 16); q = lambda k: pick(212 + k, 64, id); g = 0.0019; face = step(g, g + 0.0006, d); e = sat((d - g) / 0.0032)
    h = -0.0008 * (1 - face) - 0.0009 * (1 - np.sqrt(np.maximum(0, 1 - (1 - e) ** 2))) + face * ((q(0) * X * 0.5 + q(1) * Y) * 0.011 + s.noise(0.04, slope=2.0) * 0.00006) + (1 - face) * s.grain(0.0014) * 0.00004
    c = lay(rgb((196, 196, 191)) * (1 + 0.05 * s.grain(0.0014) + 0.05 * s.noise(0.03))[..., None], rgb((247, 247, 242)) * (1 + 0.014 * q(2) + 0.006 * s.noise(0.03) - 0.03 * (1 - e))[..., None], face); return s.out(c, h, face * 0.95 + 0.03, k=0.85, mean=OLD('tk_metro'))

@surface
def trav():      # the bathroom walls: honed travertine, 225 mm, its layers lying level
    s = Sheet(0.9, 0.9, 1024, seed=221); id, X, Y, d = tiles(s, 0.225, 0.225, 4, 4, 0); t = stone(s, id, 16, 0.3, 222); r = np.random.default_rng(223); ox, oy = r.random(16).astype(F)[id] * 0.9, r.random(16).astype(F)[id] * 0.9; g = lambda a: s.shift(a, ox, oy)
    w = s.noise(0.34, 0.16, 2.4) * 0.0065 + s.noise(0.06, 0.03, 1.8) * 0.0009; n1, n2 = s.noise(1.6, 0.034, 1.7), s.noise(0.9, 0.0095, 1.5); b1, b2 = g(s.at(n1, s.x, s.y + w)), g(s.at(n2, s.x, s.y + w)); fine = s.grain(0.0022)
    dark, pale = step(0.5, 2.2, b2 * 0.7 + b1 * 0.7), step(0.7, 2.3, -b2 * 0.7 - b1 * 0.6); pit = g(step(2.05, 2.7, s.grain(0.011, 0.0028, 1.3) + 0.5 * s.at(n2, s.x, s.y + w)))
    k = 1 + 0.06 * t['tone'] + 0.045 * b1 + 0.035 * b2 + 0.014 * fine; c = rgb((207, 195, 175)) * k[..., None]; c = lay(c, rgb((160, 137, 108)), dark * 0.62); c = lay(c, rgb((236, 228, 211)), pale * 0.6); c = lay(c, rgb((128, 108, 84)), pit * 0.62)
    face, h = setin(s, d + s.noise(0.02) * 0.0002, 0.0013, 0.0012, 0.0010); c = lay(rgb((158, 146, 127)) * (1 + 0.05 * s.grain(0.002))[..., None], c, face); h = h + face * (-pit * 0.0005 + b2 * 0.00002 + (t['tx'] * X + t['ty'] * Y) * 0.0035)
    return s.out(c, h, face * (0.6 - 0.35 * pit) + 0.04, k=0.9, mean=OLD('tk_trav'))

@surface
def travf():      # the bathroom floor: bigger, plainer travertine, 450 mm
    s = Sheet(0.9, 0.9, 1024, seed=231); id, X, Y, d = tiles(s, 0.45, 0.45, 2, 2, 0); t = stone(s, id, 4, 0.3, 232); r = np.random.default_rng(233); ox, oy = r.random(4).astype(F)[id] * 0.9, r.random(4).astype(F)[id] * 0.9; g = lambda a: s.shift(a, ox, oy); w = s.noise(0.3, 0.12, 2.0) * 0.016
    b1, b2 = g(s.at(s.noise(0.6, 0.07, 1.9), s.x, s.y + w)), g(s.at(s.noise(0.3, 0.014, 1.6), s.x, s.y + w)); fine = s.grain(0.0024); pit = g(step(2.1, 2.7, s.grain(0.013, 0.0032, 1.3) + 0.45 * b2)); fl = g(step(1.7, 2.6, s.grain(0.02, 0.006, 1.3)))
    c = rgb((214, 202, 183)) * (1 + 0.05 * t['tone'] + 0.03 * b1 + 0.02 * b2 + 0.018 * fine + 0.02 * t['mid'])[..., None]; c = lay(c, rgb((160, 138, 110)), sat(pit * 0.6 + fl * 0.16)); face, h = setin(s, d + s.noise(0.03) * 0.0003, 0.0026, 0.0018, 0.0013)
    c = lay(rgb((170, 156, 136)) * (1 + 0.05 * s.grain(0.002) + 0.04 * s.noise(0.06))[..., None], c, face); h = h + face * (-pit * 0.0005 + t['mid'] * 0.00003 + (t['tx'] * X + t['ty'] * Y) * 0.002); return s.out(c, h, face * (0.52 - 0.3 * pit) + 0.04, k=0.9, mean=OLD('tk_travFloor'))

def mosaic_(cols, seed, old):      # a strip of glass mosaic: little upright pieces
    s = Sheet(0.25, 0.25, 256, seed=241, over=4); id, X, Y, d = tiles(s, 0.25 / 16, 0.125, 16, 2, 0); C = np.array([rgb(c) for c in cols], F)[np.random.default_rng(seed).integers(0, len(cols), 32)][id]; face = step(0.0006, 0.0011, d); e = sat((d - 0.0007) / 0.0022); q = lambda k: pick(242 + k, 32, id)
    c = lay(one(s, (216, 212, 204)), C * (1 + 0.025 * s.noise(0.03) + 0.10 * Y / 0.0625 * 0.5 + 0.12 * (1 - e))[..., None], face); return s.out(c, -0.001 * (1 - face) - 0.0009 * (1 - np.sqrt(np.maximum(0, 1 - (1 - e) ** 2))) + face * (q(0) * X + q(1) * Y * 0.3) * 0.03, face * 0.95 + 0.03, k=0.8, mean=OLD(old))
@surface
def mosaic(): return mosaic_(['#8a7a64', '#b8a888', '#6a5a48', '#c8b898', '#9a8a70'], 5, 'tk_mosaic')
@surface
def mosaice(): d = mosaic_(['#8a8c90', '#c8cace', '#5a5c60', '#e0e2e6', '#a0a2a6'], 6, 'tk_mosaicE'); d['n_is'] = 'mosaic'; return d

@surface
def gloss():      # the en-suite walls: white gloss tiles, 250 mm, finely reeded upright
    s = Sheet(0.5, 0.5, 512, seed=251); id, X, Y, d = tiles(s, 0.25, 0.25, 2, 2, 0); t = [pick(252 + k, 4, id) for k in range(3)]; r = s.noise(0.0055, 0.6, 1.2); r2 = s.grain(0.004, 0.8, 1.0); face, h = setin(s, d, 0.0012, 0.0016, 0.0010)
    c = lay(rgb((200, 200, 198)) * (1 + 0.04 * s.grain(0.002))[..., None], rgb((247, 247, 245)) * (1 + 0.012 * t[0] + 0.013 * r + 0.012 * r2 + 0.014 * s.noise(0.02, 1.0, 1.8))[..., None], face); return s.out(c, h + face * (r * 0.00006 + r2 * 0.00005 + (t[1] * X + t[2] * Y) * 0.003), face * 0.93 + 0.03, k=0.9, mean=OLD('tk_glossTile'))

@surface
def check():      # small square ceramic tiles, laid light and dark by turns: the utility's, the en-suite's, the garden room's and the red step's (each its own colour)
    s = Sheet(0.6, 0.6, 1024, seed=261); id, X, Y, d = tiles(s, 0.15, 0.15, 4, 4, 0); ck = (np.floor(s.x / 0.15) + np.floor(s.y / 0.15)) % 2; q = lambda k: pick(262 + k, 16, id); t = stone(s, id, 16, 0.16, 263); f = s.grain(0.0019); sp = step(1.7, 2.8, s.shift(s.grain(0.0045), q(3), q(4))); sw = step(1.9, 2.9, s.shift(s.grain(0.006), q(5), q(6)))
    face, h = setin(s, d + s.noise(0.05) * 0.00012, 0.0017, 0.0017, 0.0012); c = rgb((210, 210, 210)) * (0.94 + 0.125 * ck + 0.02 * q(0) + 0.022 * t['big'] + 0.02 * t['mid'] + 0.02 * f - 0.17 * sp + 0.07 * sw)[..., None]; c = lay(rgb((140, 139, 137)) * (1 + 0.07 * s.grain(0.0018) + 0.05 * s.noise(0.04))[..., None], c, face)
    return s.out(c, h + face * (t['mid'] * 0.00005 + f * 0.00001 - sp * 0.00004 + (q(1) * X + q(2) * Y) * 0.006), face * (0.62 + 0.04 * t['mid'] - 0.12 * sp) + 0.03, k=0.9, mean=NEUTRAL)

@surface
def laminate():      # the hall's oak boards, 0.2 x 1.6 m
    s = Sheet(1.6, 1.6, 1024, seed=271); r = np.floor(s.y / 0.2).astype(int) % 8; off = ((r * 97) % 256) / 256 * 1.6; L = np.mod(s.x - off, 1.6); A = s.y - (np.floor(s.y / 0.2) + 0.5) * 0.2; w = wood(s, L, A, r, 272, ring=0.0095, n=8, knots=0.6, deep=(0.006, 0.05), side=0.07, klen=1.6)
    c, h, p = grain(s, w, L, A, r, rgb((206, 164, 116)), rgb((160, 114, 70)), rgb((92, 58, 34)), tone=0.24, warm=0.03, pores=0.6, ringk=0.62); e, gap, bv = edge(np.minimum(0.1 - np.abs(A), np.minimum(L, 1.6 - L))); c = c * (1 - 0.18 * bv - 0.45 * gap)[..., None]
    return s.out(c, h * 2.2 + e, 0.52 - 0.16 * p - 0.10 * w['late'] - 0.35 * gap, k=0.8, mean=OLD('tk_laminate'))

@surface
def granite():      # the worktops: black, polished, with crystals that catch the light
    s = Sheet(0.6, 0.6, 1024, seed=281); q = s.points(46000); wob = s.grain(0.004) * 0.0006; d, i = s.near(q, 1 + 1, s.x + wob, s.y + np.roll(wob, 300, 0)); r = np.random.default_rng(282); v = r.random(len(q)).astype(F)[i[..., 0]]; big = s.noise(0.05, slope=1.6); m = v + 0.012 * big; pal = np.zeros(m.shape + (3,), F)
    for a, col in ((0, (17, 18, 20)), (0.40, (23, 24, 27)), (0.70, (30, 32, 36)), (0.90, (42, 45, 51)), (0.975, (72, 76, 84)), (0.993, (150, 156, 168))): pal[m >= a] = rgb(col)
    pal[m < 0] = rgb((15, 15, 17)); pal = pal * (1 + 0.12 * s.grain(0.0016))[..., None]; return s.out(pal, s.noise(0.1) * 0.00001, 0.92, k=1.0, mean=OLD('tk_granite'))

# ---------------------------------------------------------------- outdoors
@surface
def brick():      # red-brown stocks in pale mortar: 150 x 75 mm, eight courses to 0.6 m
    s = Sheet(0.6, 0.6, 1024, seed=301); id, X, Y, d0 = tiles(s, 0.15, 0.075, 4, 8); q = lambda k, a=-1, b=1: pick(302 + k, 32, id, a, b); J = 0.0060      # (half a joint)
    ex, ey = s.noise(0.02, slope=1.3), s.noise(0.02, slope=1.3); d = d0 + (0.00055 * ex + 0.00022 * s.grain(0.004)) + 0.0005 * q(0); ax, ay = 0.075 - np.abs(X), 0.0375 - np.abs(Y); rnd_ = np.hypot(np.minimum(ax - 0.0085, 0), np.minimum(ay - 0.0085, 0)); d = np.where((ax < 0.0085) & (ay < 0.0085), 0.0085 - rnd_ + 0.00055 * ex, d); face = step(J - 0.0006, J + 0.0010, d); e = sat((d - J) / 0.006)
    t = stone(s, id, 32, 0.12, 303); f, gr = s.grain(0.0017), s.grain(0.0045); cr = s.shift(np.abs(s.noise(0.06, 0.03, 1.5)), q(1) * 0.3, q(2) * 0.3); crack = np.exp(-cr / 0.03) * step(0.6, 1.8, t['mid']); pit = step(1.7, 2.7, gr); sand = step(1.5, 2.6, f)
    C = np.array([rgb(c) for c in ([150, 62, 42], [168, 78, 50], [128, 54, 40], [182, 104, 70])], F); r = np.random.default_rng(304).random(32); which = np.where(r < 0.4, 0, np.where(r < 0.7, 1, np.where(r < 0.88, 2, 3)))[id]
    burn = step(0.4, 2.0, t['big'] + 0.6 * t['mid']); c = C[which] * (1 + 0.07 * q(3) + 0.09 * t['big'] + 0.08 * t['mid'] + 0.07 * f - 0.34 * pit + 0.12 * sand - 0.35 * crack)[..., None]; c = lay(c, rgb((92, 48, 42)), burn * 0.30); c = lay(c, rgb((214, 176, 146)), step(0.9, 2.4, s.noise(0.05, 0.03, 1.4) - 0.5 * e) * 0.16)
    mo = rgb((216, 203, 180)) * (1 + 0.09 * f + 0.06 * gr + 0.07 * s.noise(0.08) - 0.20 * step(1.7, 2.7, s.grain(0.003)))[..., None]; c = lay(mo * (1 - 0.20 * np.exp(-((d - J + 0.0012) / 0.0013) ** 2))[..., None], c, face)
    h = lay(np.stack([-0.0040 + f * 0.00016 + gr * 0.00014 - 0.0010 * np.exp(-(d0 / 0.0022) ** 2)], -1), np.stack([-0.0016 * (1 - np.sqrt(np.maximum(0, 1 - (1 - e) ** 2))) + t['mid'] * 0.00030 + f * 0.00013 - pit * 0.0006 - crack * 0.0007 + (q(4) * X + q(5) * Y * 2) * 0.006 + q(6) * 0.0005], -1), face)[..., 0]
    return s.out(c, h, 0.05, k=0.85, mean=OLD('tk_brickTex'))

@surface
def render():      # white sand-and-cement render, floated: fine grit with the trowel's sweep in it
    s = Sheet(1.2, 1.2, 512, seed=311); f, g, b, w = s.grain(0.0045), s.grain(0.010), s.noise(0.35, slope=1.8), s.noise(0.09, 0.05, 1.5); return s.out(rgb((240, 239, 234)) * (1 + 0.018 * f + 0.016 * g + 0.018 * b - 0.05 * step(1.6, 2.6, -f))[..., None], f * 0.00028 + g * 0.00034 + w * 0.0004, 0.03, k=0.7, mean=OLD('tk_render'))

@surface
def rooft():      # interlocking roof tiles, nine courses to 2.6 m, frosted and a little mossy; in no colour of its own (four roofs' colours)
    M = 2.6; s = Sheet(M, M, 1024, seed=321); RH, TW = M / 9, M / 7; r = np.floor(s.y / RH); u = s.x - (r % 2) * TW / 2; b = np.floor(u / TW); X, Y = u - b * TW, s.y - r * RH; id = ((r % 9) * 7 + b % 7).astype(int); q = lambda k, a=-1, bb=1: pick(322 + k, 63, id, a, bb)      # (Y: 0 at a course's top edge, RH at its nose)
    d = np.minimum(X, TW - X); f, g, b1 = s.grain(0.007), s.grain(0.016), s.noise(0.5, slope=1.8); m2 = s.noise(0.09, slope=1.6); roll = np.exp(-((X / TW - 0.5) / 0.055) ** 2) + 0.9 * np.exp(-((X / TW - 0.985) / 0.05) ** 2) + 0.9 * np.exp(-((X / TW + 0.015) / 0.05) ** 2); dip = 0.5 - 0.5 * np.cos(4 * np.pi * X / TW)
    nose = RH - Y + 0.003 * m2 * 0.3; side = step(0.0015, 0.006, d); under = np.exp(-Y / 0.035); tail = step(0.0, 0.012, nose); worn = step(0.2, 1.8, m2 + 0.6 * b1)
    k = (1 + 0.075 * q(0) + 0.05 * b1 + 0.05 * m2 + 0.055 * f + 0.05 * g - 0.10 * worn) * (1 - 0.52 * under) * (1 - 0.30 * (1 - side)) * (0.72 + 0.28 * tail) * (1 + 0.09 * np.exp(-((nose - 0.014) / 0.010) ** 2)) * (1 - 0.05 * dip)
    c = rgb((150, 150, 150)) * k[..., None] * (1 + 0.03 * q(1)[..., None] * np.array([1, 0, -1], F)); moss = step(1.15, 2.4, s.noise(0.035, slope=1.3) + 0.8 * step(0.012, 0.0, d) + 0.6 * under - 0.3); c = lay(c, rgb((112, 128, 84)), moss * 0.55); lich = step(1.9, 2.6, s.grain(0.03) + 0.3 * f); c = lay(c, rgb((196, 194, 180)), lich * 0.35); fr = s.dots(int(M * M * 5200), 0.0055) * (0.75 + 0.25 * m2); c = lay(c, rgb((236, 242, 250)), sat(fr) * 0.48)
    h = 0.020 * (Y / RH) * 0.55 - 0.012 * (1 - tail) + 0.0085 * s.blur(roll, 0.004) - 0.005 * (1 - side) + 0.0004 * f + 0.0005 * g + moss * 0.0016 + (q(2) * (X / TW - 0.5)) * 0.004; return s.out(c, h, 0.04, k=0.75, mean=NEUTRAL * 0.62)

def herringbone(s, U, N):      # blocks 2U x U laid in a 90-degree herringbone -> which block (0..N*N/2), along it, across it, metres from its edge
    X, Y = s.x / U, s.y / U; i, j = np.floor(X), np.floor(Y); m = np.mod(i - j, 4); hor = (m == 0) | (m == 1); x0 = np.where(hor, i - m, i); y0 = np.where(hor, j, j - (3 - m)); L = np.where(hor, X - x0, Y - y0) * U; A = np.where(hor, Y - y0, X - x0) * U; id = (np.mod(y0, N) * N + np.mod(x0, N)).astype(int); return id, L - U, A - U / 2, np.minimum(np.minimum(L, 2 * U - L), np.minimum(A, U - A)), hor
def blocks(s, id, X, Y, d, n, C, shares, seed, J=0.0022, cham=0.006, rough=1.0):      # concrete block paving: chamfered edges, coarse sandy faces, kiln-dried sand in the joints
    q = lambda k, a=-1, b=1: pick(seed + k, n, id, a, b); r = np.random.default_rng(seed + 50).random(n); c0 = np.array([rgb(c) for c in C], F)[np.searchsorted(np.cumsum(shares)[:-1], r)][id]; t = stone(s, id, n, 0.16, seed + 51); f, g = s.grain(0.0032), s.grain(0.0062)
    d = d + 0.0006 * s.noise(0.015, slope=1.3); face = step(J - 0.0006, J + 0.0008, d); e = sat((d - J) / cham); st, dk = step(1.5, 2.5, g), step(1.4, 2.4, -g)
    c = c0 * (1 + 0.07 * q(0) + 0.06 * t['big'] + 0.05 * t['mid'] + rough * (0.06 * f + 0.14 * st - 0.17 * dk) + 0.05 * (1 - e))[..., None]; jo = rgb((118, 100, 84)) * (0.80 + 0.10 * f + 0.10 * s.noise(0.06))[..., None]; moss = step(0.9, 2.2, s.noise(0.09, slope=1.3)); jo = lay(jo, rgb((74, 84, 48)), moss * 0.55); c = lay(jo, c, face)
    h = -0.0036 * (1 - face) - 0.0024 * (1 - e) + rough * face * (f * 0.00012 + g * 0.00016 - dk * 0.0004) + (q(1) * X + q(2) * Y) * 0.008 + q(3) * 0.0006 + (1 - face) * f * 0.0002; return c.astype(F), h.astype(F), face
@surface
def pave():      # the drive and the paths: red block paving, 200 x 100 mm, herringbone
    s = Sheet(1.6, 1.6, 1024, seed=331); id, X, Y, d, hor = herringbone(s, 0.1, 16); c, h, face = blocks(s, id, X, Y, d, 256, [(165, 87, 64), (183, 105, 78), (151, 94, 76)], (0.3, 0.4, 0.3), 332); return s.out(c, h, 0.04 * face, k=0.8, mean=OLD('tk_blockPave'))

@surface
def slab():      # by the barbecue: 600 mm concrete slabs with a riven face
    s = Sheet(1.2, 1.2, 1024, seed=341); id, X, Y, d = tiles(s, 0.6, 0.6, 2, 2, 0); t = stone(s, id, 4, 0.3, 342); f, g = s.grain(0.0035), s.grain(0.008); a = s.shift(s.noise(0.28, 0.16, 1.8) + 0.4 * s.noise(0.06, slope=1.6), pick(343, 4, id), pick(344, 4, id)); q = a * 2.0; fr = q - np.floor(q); lev = np.floor(q) + step(0.72, 1, fr)
    dd = d + s.noise(0.04, slope=1.5) * 0.0006; face = step(0.0034, 0.0052, dd); e = sat((dd - 0.0045) / 0.009); fro = step(1.5, 2.6, f + 0.4 * t['big'])
    c = rgb((169, 166, 160)) * (1 + 0.05 * t['tone'] + 0.05 * t['big'] + 0.04 * t['mid'] + 0.05 * f + 0.045 * g - 0.05 * (1 - e))[..., None]; c = lay(c, rgb((238, 243, 248)), fro * 0.30); c = lay(rgb((104, 100, 92)) * (1 + 0.10 * f + 0.10 * s.noise(0.05))[..., None], c, face)
    return s.out(c, -0.0038 * (1 - face) - 0.0022 * (1 - e) + face * (s.blur(lev, 0.003) * 0.0011 + f * 0.00016 + g * 0.0002) + (t['tx'] * X + t['ty'] * Y) * 0.003, 0.05, k=0.8, mean=OLD('tk_paving'))

@surface
def drive():      # the pavements and next door's drives: brushed concrete, a joint every 1.1 m, a few old oil spots
    s = Sheet(2.2, 2.2, 1024, seed=351); f, g, b, m = s.grain(0.0065), s.grain(0.016), s.noise(0.6, slope=1.9), s.noise(0.12, slope=1.6); br = s.grain(0.25, 0.0062, 1.1); y = np.abs(np.mod(s.y + 0.0, 1.1)); d = np.minimum(y, 1.1 - y) + 0.0012 * m; j = 1 - step(0.004, 0.0075, d); e = sat((d - 0.006) / 0.012); oil = np.zeros_like(f)
    for x, yy, r in ((0.55, 0.53, 0.16), (1.02, 0.26, 0.17), (1.55, 1.72, 0.2)): oil = np.maximum(oil, np.exp(-(((np.mod(s.x - x + 1.1, 2.2) - 1.1) ** 2 + (np.mod(s.y - yy + 1.1, 2.2) - 1.1) ** 2) / r ** 2) * (1.6 + 0.5 * m)))
    c = rgb((166, 163, 156)) * (1 + 0.045 * b + 0.035 * m + 0.045 * f + 0.04 * g + 0.025 * br - 0.16 * step(1.8, 2.7, g) + 0.08 * step(1.8, 2.7, -f))[..., None]; c = lay(c, rgb((58, 54, 48)), sat(oil) * 0.42); c = c * (1 - 0.55 * j)[..., None]
    return s.out(c, br * 0.00035 + f * 0.0003 + g * 0.0003 - 0.0045 * j - 0.002 * (1 - e), 0.05, k=0.7, mean=OLD('tk_drive'))

@surface
def deck():      # dark brown grooved decking, 150 mm boards as laid (eight to 1.2 m), brass screws at the joists
    M = 1.2; s = Sheet(M, M, 1024, seed=361); BW = M / 8; r = np.floor(s.y / BW).astype(int) % 8; A = s.y - (np.floor(s.y / BW) + 0.5) * BW; off = np.array([-9, 70, -9, 210, -9, 350 % 256, -9, 490 % 256], F)[r] / 256 * M; has = off > 0; L = np.where(has, np.mod(s.x - off, M), s.x + 5); q = lambda k: pick(362 + k, 8, r)
    w = wood(s, np.where(has, L, s.x), A, r, 363, ring=0.010, n=8, knots=0.8, deep=(0.004, 0.05), side=0.05, klen=M, long=1.0); f1, f2, sl = s.grain(0.25, 0.0022, 1.2), s.grain(0.12, 0.006, 1.2), s.noise(0.4, 0.05); f = s.grain(0.003)
    P = 0.0205; gx = np.mod(A + P * 3, P) / P; gr = 0.5 + 0.5 * np.cos(2 * np.pi * gx); inside = step(0.0695, 0.066, np.abs(A)); groove = step(0.35, 0.8, gr) * inside; de = np.minimum(BW / 2 - np.abs(A), np.where(has, np.minimum(L, M - L), 9)); gap = 1 - step(0.0028, 0.0042, de); e = sat((de - 0.0036) / 0.004)
    k = 1 + 0.10 * q(0) + 0.055 * f1 + 0.05 * f2 + 0.05 * sl + 0.04 * f - 0.15 * w['late'] - 0.45 * w['knot'] + 0.12 * (1 - e) * (1 - gap); worn = step(0.2, 1.8, f2 + sl) * (1 - groove); c = rgb((102, 76, 60)) * k[..., None]; c = lay(c, rgb((146, 126, 108)), worn * 0.13); c = c * (1 - 0.30 * groove)[..., None]
    sx = np.mod(s.x, 0.4) - 0.2; sc = np.minimum(np.hypot(sx, np.abs(A) - 0.0513), 9); head = 1 - step(0.0034, 0.0042, sc); ring = np.exp(-((sc - 0.0046) / 0.001) ** 2); slot = head * step(0.0009, 0.0005, np.minimum(np.abs(sx), np.abs(np.abs(A) - 0.0513))); c = lay(c * (1 - 0.5 * ring)[..., None], rgb((140, 112, 62)), head * 0.85) * (1 - 0.6 * slot)[..., None]
    c = lay(c, rgb((26, 18, 13)), gap); h = -0.0032 * groove - 0.006 * gap - 0.002 * (1 - np.sqrt(np.maximum(0, 1 - (1 - e) ** 2))) + (f1 * 0.00012 + f2 * 0.00012 - w['late'] * 0.00025) * (1 - head) - 0.0012 * ring; return s.out(c, h, 0.10 * (1 - groove) + 0.3 * head, k=0.65, mean=OLD('tk_deck'))

# ---------------------------------------------------------------- grass: thousands of blades, each drawn over the ones before, seen from above
def blades(s, n, long, wide, lean, seed, clump=None):
    """-> which blade is on top at each dot (-1: the ground), how far up it (0 root, 1 tip), across it (-1..1), and how high it stands"""
    r = np.random.default_rng(seed); p = s.points(n, 1.0).astype(F); r.shuffle(p); n = len(p); a = r.uniform(0, 2 * np.pi, n) if clump is None else clump(p, r); L = r.uniform(long[0], long[1], n); W = r.uniform(wide[0], wide[1], n) / 2; Ln = L * r.uniform(lean[0], lean[1], n); bend = r.uniform(-0.6, 0.6, n)
    top = np.full((s.H, s.W), -1, np.int32); hi = np.full((s.H, s.W), -1.0, F); up = np.zeros((s.H, s.W), F); ac = np.zeros((s.H, s.W), F); mx, my = s.W / s.w, s.H / s.h; tall = r.uniform(0.55, 1, n).astype(F)
    K = max(6, int(np.ceil(long[1] * lean[1] * mx / 0.9))); A = max(1, int(np.ceil(wide[1] * mx / 1.0)))      # (every blade as a run of dots, all of them at once)
    for ti in range(K + 1):
        t = ti / K; x = p[:, 0] + np.cos(a + bend * t) * Ln * t; y = p[:, 1] + np.sin(a + bend * t) * Ln * t; z = (tall * (0.25 + 0.75 * np.sin(t * 1.9) / 0.9463)).astype(F); w = W * (1 - t ** 2.2 * 0.92) * np.where(t < 0.15, 0.6 + t * 2.7, 1)
        for ai in range(A + 1):
            u = (ai / A * 2 - 1); X = (np.floor((x - np.sin(a + bend * t) * w * u) * mx).astype(np.int64)) % s.W; Y = (np.floor((y + np.cos(a + bend * t) * w * u) * my).astype(np.int64)) % s.H; zz = z - abs(u) * 0.02; o = np.argsort(zz, kind='stable'); X, Y, Z, I = X[o], Y[o], zz[o], o; m = Z > hi[Y, X]; X, Y, Z, I = X[m], Y[m], Z[m], I[m]; hi[Y, X] = Z; ok = hi[Y, X] == Z; X, Y, I = X[ok], Y[ok], I[ok]; top[Y, X] = I; up[Y, X] = t; ac[Y, X] = u
    return dict(top=top, up=up, across=ac, high=np.maximum(hi, 0), n=n, ang=a.astype(F), r=r)
def grassy(s, B, cols, shares, soil, var=0.16, tip=0.32, big=0.10, dead=None):
    r = np.random.default_rng(7); n = B['n']; pal = np.array([rgb(c) for c in cols], F)[np.searchsorted(np.cumsum(shares)[:-1], r.random(n))] * (1 + var * r.standard_normal(n))[:, None].astype(F); on = B['top'] >= 0; c = np.where(on[..., None], pal[B['top']], rgb(soil)); hh = B['high']
    lit = 0.34 + 0.66 * step(0.05, 0.85, hh); c = c * (lit * (1 + tip * (B['up'] - 0.45)) * (1 - 0.16 * np.abs(B['across'])) * (1 + big * s.noise(0.22, slope=1.7)))[..., None]; return c.astype(F), (hh * 1.0).astype(F)
@surface
def astro():      # the artificial lawn: bright even green, short straight fibres over a curly tan thatch, two shades of stripe
    s = Sheet(1.2, 1.2, 1024, seed=371); B = blades(s, 150000, (0.012, 0.022), (0.0016, 0.0024), (0.35, 0.8), 372); th = s.grain(0.004); c, h = grassy(s, B, ['#6aa63c', '#549030', '#78b448', '#5c9a34', '#a89a52'], (0.34, 0.27, 0.17, 0.16, 0.06), '#4a5a26', var=0.10, big=0.05); c = c * (1 + 0.05 * np.where(np.mod(s.y, 0.6) < 0.3, -1, 1))[..., None]
    return s.out(c, h * 0.0062, 0.03, k=0.5, mean=OLD('tk_astro'))
def lawnblades(s): return blades(s, 105000, (0.022, 0.05), (0.0019, 0.0034), (0.45, 0.95), 382)
@surface
def grass():      # real grass, in winter: patchy, a few yellowed blades, moss, mud and the odd daisy
    s = Sheet(1.6, 1.6, 1024, seed=381); B = lawnblades(s); c, h = grassy(s, B, ['#567a3a', '#3a5a26', '#6e8e48', '#8a8a50', '#2e4a20'], (0.4, 0.27, 0.16, 0.08, 0.09), '#4a3e28'); pa, pb = s.noise(0.32, slope=1.5), s.noise(0.24, slope=1.5)
    c = c * (1 + step(0.6, 2.0, pa)[..., None] * np.array([0.34, 0.02, 0.0], F) - step(0.7, 2.2, pb)[..., None] * np.array([0.28, 0.16, 0.12], F)); q = s.points(34); d, i = s.near(q, 1 + 1); a = np.arctan2(s.y - q[i[..., 0], 1], s.x - q[i[..., 0], 0]); d = d[..., 0]; pet = (d < 0.0095 * (0.75 + 0.25 * np.cos(a * 13))) & (d < 0.02); c = np.where(pet[..., None], rgb((228, 228, 216)), c); c = np.where((d < 0.0032)[..., None], rgb((214, 178, 50)), c)
    return s.out(c, h * 0.011, 0.02, k=0.42, mean=OLD('tk_grass'))
@surface
def frost():      # the same grass with frost on it: the open ground all round
    s = Sheet(1.6, 1.6, 1024, seed=381); B = lawnblades(s); c, h = grassy(s, B, ['#4e6e3a', '#6a8a50', '#587a42', '#7a9a62'], (0.25, 0.25, 0.25, 0.25), '#46502e'); f = s.grain(0.0042); pa = s.noise(0.34, slope=1.8); w = step(0.05, 1.0, B['up'] * 0.85 + 0.40 * B['high'] + 0.16 * f + 0.08 * pa - 0.42); fl = s.dots(9000, 0.0085) * step(0.2, 0.5, B['high']); c = lay(c, rgb((232, 239, 247)), np.maximum(w * 0.50, sat(fl) * 0.62))
    d = s.out(c, h * 0.011, 0.02, k=0.42, mean=OLD('tk_frostGrass')); d['n_is'] = 'grass'; return d

@surface
def chips():      # white stone chippings
    s = Sheet(0.6, 0.6, 512, seed=391, over=3); q = s.points(3300); r = np.random.default_rng(392); n = len(q); wob = s.noise(0.012, slope=1.3) * 0.0010; ang = r.uniform(0, 2 * np.pi, n); top = np.full((s.H, s.W), -1.0, F); who = np.zeros((s.H, s.W), int); d, i = s.near(q, 5, s.x + wob, s.y + np.roll(wob, 500, 0)); z = r.uniform(0, 0.0055, n).astype(F); rad = r.uniform(0.0055, 0.0098, n).astype(F); el = r.uniform(0.62, 1.0, n).astype(F); hx, hy = r.uniform(-0.35, 0.35, n).astype(F), r.uniform(-0.35, 0.35, n).astype(F)
    for k in range(5):
        j = i[..., k]; dx = np.mod(s.x + wob - q[j, 0] + 0.3, 0.6) - 0.3; dy = np.mod(s.y + np.roll(wob, 500, 0) - q[j, 1] + 0.3, 0.6) - 0.3; ca, sa = np.cos(ang[j]), np.sin(ang[j]); u, v = (dx * ca + dy * sa) / rad[j], (-dx * sa + dy * ca) / (rad[j] * el[j]); e = np.maximum(np.abs(u) * 0.86 + np.abs(v) * 0.5, np.hypot(u, v) * 0.93); hh = np.where(e < 1, z[j] + rad[j] * 0.6 * np.sqrt(np.maximum(0, 1 - e ** 3)) + (hx[j] * u + hy[j] * v) * rad[j] * 0.6, -1); m = hh > top; top = np.where(m, hh, top); who = np.where(m, j, who)
    on = top > -0.5; tn = r.standard_normal(n).astype(F)[who]; warm = r.standard_normal(n).astype(F)[who]; h = np.where(on, top, 0); f = s.grain(0.002); dp = step(0, 0.0095, h); c = np.where(on[..., None], rgb((226, 226, 222)) * ((0.50 + 0.55 * dp) * (1 + 0.075 * tn + 0.03 * f))[..., None] * (1 + 0.012 * warm[..., None] * np.array([1, 0.2, -1.4], F)), rgb((120, 116, 108))); return s.out(c, s.blur(h, 0.0004), 0.05, k=0.55, mean=OLD('tk_chips'))

# ---------------------------------------------------------------- fences, sheds and cladding
def weathered(s, w, L, A, base, tone, f1, f2, sl, streak=0.0):      # sawn softwood left out in the rain: silvered between its rings, checks along the grain
    chk = step(1.5, 2.6, s.grain(0.16, 0.0024, 1.1)) if L is s.x else step(1.5, 2.6, s.grain(0.0024, 0.16, 1.1)); k = 1 + tone + 0.09 * f1 + 0.08 * f2 + 0.07 * sl - 0.20 * w['late'] - 0.5 * w['knot'] - 0.30 * chk; return (rgb(base) * k[..., None]).astype(F), (f1 * 0.00016 + f2 * 0.0002 - w['late'] * 0.0003 - chk * 0.0009 - w['knot'] * 0.0002).astype(F)
@surface
def lap():      # the waney-lap panels: thin slats 114 mm apart, wavy-edged, each lapped over the one below, a frame down each side and the middle
    M = 1.83; s = Sheet(M, M, 1024, seed=401); P = M / 16; wy = s.noise(0.45, 0.9, 1.7) * 0.0062 + s.noise(0.08, 0.9, 1.5) * 0.0016; r0 = np.floor(s.y / P); wr = s.at(wy, s.x, r0 * P + 0.4 * P); y1 = s.y - wr; r = np.floor((y1) / P); r = np.where(np.abs(r - r0) > 1, r0, r); Y = y1 - r * P; r = r.astype(int) % 16; Y = np.clip(Y, 0, P)      # (Y: 0 at a slat's top, under the one above; P at its wavy bottom edge)
    q = lambda k: pick(402 + k, 16, r); w = wood(s, s.x, Y - P / 2, r, 403, ring=0.008, n=16, knots=0.75, deep=(0.003, 0.04), side=0.05, klen=M, long=1.1); f1, f2, sl = s.grain(0.3, 0.0034, 1.2), s.grain(0.16, 0.009, 1.2), s.noise(0.5, 0.05); c, h = weathered(s, w, s.x, Y, (146, 141, 131), 0.09 * q(0), f1, f2, sl)
    sh = np.exp(-Y / 0.016); c = c * (1 - 0.72 * sh)[..., None] * (0.84 + 0.26 * Y / P)[..., None]; bark = step(0.8, 2.2, s.noise(0.16, 0.9, 1.3)) * step(P * 0.90, P * 0.97, Y); c = lay(c, rgb((78, 66, 54)), bark * 0.6); h = h + 0.010 * Y / P + 0.004 * step(0, 0.004, P - Y) * 0
    x = np.abs(np.mod(s.x + M / 2, M) - M / 2); xm = np.abs(s.x - M / 2); fr = np.minimum(x - 0.021 * 2, xm - 0.0215); bat = 1 - step(-0.001, 0.001, fr); f3, f4 = s.grain(0.0034, 0.3, 1.2), s.grain(0.010, 0.4, 1.2); cb = rgb((112, 104, 94)) * (1 + 0.09 * f3 + 0.09 * f4)[..., None]; e = sat(-fr / 0.004); cb = cb * (0.86 + 0.14 * e)[..., None]
    drop = np.exp(-np.maximum(fr, 0) / 0.010) * (1 - bat); c = c * (1 - 0.42 * drop)[..., None]; c = lay(c, cb, bat); h = np.where(bat > 0.5, 0.020 + f3 * 0.0002 - 0.004 * (1 - e) ** 2, h); nail = np.zeros_like(h)
    for cx in (0.0, M / 2, M): dn = np.hypot(np.abs(s.x - cx) - (0.018 if cx in (0.0, M) else 0.0), np.mod(s.y, P) - P * 0.62); nail = np.maximum(nail, 1 - step(0.0025, 0.0036, dn))
    h = s.blur(h, 0.0011); c = lay(c, rgb((92, 78, 66)), nail * 0.8); return s.out(c, h, 0.03, k=0.6, mean=OLD('tk_lapFence'))
def featheredge(base, old, seed, dark=False):
    M = 1.83; s = Sheet(M, M, 1024, seed=411); P = M / 16; r = np.floor(s.x / P).astype(int) % 16; X = s.x - np.floor(s.x / P) * P; q = lambda k: pick(412 + k, 16, r); w = wood(s, s.y, X - P / 2, r, 413, ring=0.008, n=16, knots=0.7, deep=(0.003, 0.04), side=0.05, klen=M, long=1.1); f1, f2, sl = s.grain(0.0034, 0.3, 1.2), s.grain(0.009, 0.16, 1.2), s.noise(0.05, 0.5)
    c, h = weathered(s, w, s.y, X, base, (0.05 if dark else 0.10) * q(0), f1, f2, sl); nx = P - X; c = c * (1 - 0.55 * np.exp(-X / 0.010))[..., None] * (1 - 0.25 * (1 - step(0.0, 0.003, nx)))[..., None] * (1 + 0.10 * np.exp(-((nx - 0.005) / 0.004) ** 2))[..., None]; h = h + 0.013 * X / P      # (each board's thick edge laps over the next one's thin edge)
    rail = np.zeros_like(h); e = np.zeros_like(h); cu = np.zeros_like(h)
    for y0 in (40 / 256 * M, 200 / 256 * M): yy = s.y - y0; m = step(-0.0008, 0.0008, yy) * step(-0.0008, 0.0008, 0.0858 - yy); rail = np.maximum(rail, m); e = np.maximum(e, m * sat(np.minimum(yy, 0.0858 - yy) / 0.004)); cu = np.maximum(cu, np.where(yy > 0.0858, np.exp(-(yy - 0.0858) / 0.012), 0))
    g1, g2 = s.grain(0.3, 0.0034, 1.2), s.grain(0.2, 0.010, 1.2); b = np.array(base, F) * (0.97 if not dark else 0.92) ; cr = rgb(tuple(b)) * (0.98 + 0.09 * g1 + 0.08 * g2)[..., None] * (0.85 + 0.15 * e)[..., None]; c = lay(c * (1 - 0.45 * cu)[..., None], cr, rail); h = np.where(rail > 0.5, 0.032 + g1 * 0.0002 - 0.004 * (1 - e) ** 2, h)
    return s.out(c, h, 0.05 if dark else 0.03, k=0.55, mean=OLD(old))
@surface
def board(): return featheredge((74, 67, 60), 'tk_closeBoard', 1)
@surface
def boardb(): d = featheredge((38, 39, 43), 'tk_blackFence', 1, True); d['n_is'] = 'board'; return d
@surface
def shed():      # the black shed: shiplap, eight boards to the metre
    s = Sheet(1.0, 1.0, 512, seed=421); P = 0.125; r = np.floor(s.y / P).astype(int) % 8; Y = s.y - np.floor(s.y / P) * P; q = lambda k: pick(422 + k, 8, r); w = wood(s, s.x, Y - P / 2, r, 423, ring=0.008, n=8, knots=0.8, deep=(0.003, 0.03), side=0.05, klen=1.0, long=1.0); f1, f2 = s.grain(0.3, 0.0034, 1.2), s.grain(0.15, 0.010, 1.2); cove = 1 - step(0.0, 0.024, Y); gap = 1 - step(0.0015, 0.004, np.minimum(Y, P - Y))
    k = 1 + 0.05 * q(0) + 0.10 * f1 + 0.10 * f2 - 0.22 * w['late'] - 0.4 * w['knot'] + 0.55 * cove * step(0.0, 0.010, Y); c = rgb((31, 32, 35)) * k[..., None] * (1 - 0.65 * gap)[..., None]; return s.out(c, -0.007 * cove ** 2 - 0.003 * gap + f1 * 0.00016 + f2 * 0.0002 - w['late'] * 0.0003, 0.14, k=0.6, mean=OLD('tk_blackShed'))
@surface
def felt():      # the shed roofs: mineral felt in strips
    s = Sheet(1.0, 1.0, 512, seed=431); f, g, b = s.grain(0.004), s.grain(0.0085), s.noise(0.2, slope=1.8); Y = np.mod(s.y, 0.5); lap_ = 1 - step(0.0, 0.004, Y); lp = np.exp(-Y / 0.02); c = rgb((40, 41, 45)) * (1 + 0.20 * f + 0.14 * g + 0.10 * b)[..., None]; c = lay(c, rgb((86, 88, 94)), step(1.5, 2.5, f) * 0.5) * (1 - 0.5 * lap_ - 0.25 * lp)[..., None]; return s.out(c, f * 0.0005 + g * 0.0004 + b * 0.0008 - 0.004 * lap_ + 0.003 * Y, 0.05, k=0.7, mean=OLD('tk_felt'))
@surface
def corr():      # corrugated metal (green, and white: each its own colour): sixteen ribs a metre, a line of capped screws
    s = Sheet(1.0, 1.0, 256, seed=441, over=4); a = 2 * np.pi * s.x * 16; b, m = s.noise(0.3, slope=1.6), s.noise(0.05, 0.4, 1.6); rib = np.cos(a); c = rgb((206, 206, 206)) * (1 + 0.10 * rib + 0.012 * b + 0.012 * m - 0.03 * step(1.6, 2.6, s.noise(0.02, 0.10, 1.2)))[..., None]; return s.out(c, 0.0048 * rib, 0.40 + 0.06 * m, k=0.75, mean=NEUTRAL)
@surface
def clad():      # white plastic cladding: eight upright boards to the metre, a V between each
    s = Sheet(1.0, 1.0, 512, seed=451); P = 0.125; X = np.mod(s.x, P); d = np.minimum(X, P - X); v = sat(1 - d / 0.0055); b, g = s.noise(0.3, slope=1.8), s.grain(0.002, 0.10, 1.1); r = np.floor(s.x / P).astype(int) % 8; c = rgb((238, 241, 242)) * (1 + 0.010 * b + 0.008 * g + 0.012 * pick(452, 8, r) - 0.30 * v ** 1.5 - 0.30 * np.exp(-(d / 0.0014) ** 2) - 0.03 * np.exp(-X / 0.03))[..., None]
    return s.out(c, -0.0036 * v + g * 0.00003, 0.55 * (1 - v), k=0.8, mean=OLD('tk_clad'))
@surface
def logs():      # the log store: cut ends stacked close, rings, bark and splits
    s = Sheet(0.5, 0.5, 512, seed=461); r = np.random.default_rng(462); q = []; R = []
    for rad, tries in ((0.052, 260), (0.042, 400), (0.032, 900), (0.022, 2500), (0.014, 5000)):
        for _ in range(tries):
            p = r.random(2) * 0.5
            if all(np.hypot(*(np.mod(p - o + 0.25, 0.5) - 0.25)) > rad + R[i] - 0.001 for i, o in enumerate(q)): q.append(p); R.append(rad * r.uniform(0.92, 1.0))
    q, R = np.array(q), np.array(R, F); wob = s.noise(0.06, slope=1.6) * 0.0022; best = np.full((s.H, s.W), 9.0, F); who = np.zeros((s.H, s.W), int); d, i = s.near(q, 6)
    for k in range(6): j = i[..., k]; e = d[..., k] / R[j]; m = e < best; best = np.where(m, e, best); who = np.where(m, j, who)
    dx = np.mod(s.x - q[who, 0] + 0.25, 0.5) - 0.25; dy = np.mod(s.y - q[who, 1] + 0.25, 0.5) - 0.25; n = len(q); rr = np.hypot(dx - r.uniform(-0.004, 0.004, n)[who], dy - r.uniform(-0.004, 0.004, n)[who]) + wob; e = rr / R[who]; an = np.arctan2(dy, dx); f = s.grain(0.002); ring = 0.5 + 0.5 * np.sin(rr / 0.0042 * 2 * np.pi + 2 * np.sin(rr * 300)); a0 = r.uniform(-np.pi, np.pi, n)[who]; sp = np.exp(-(np.abs(np.mod(an - a0 + np.pi, 2 * np.pi) - np.pi) * rr / 0.0011) ** 2) * step(0.1, 0.4, e) * (r.random(n)[who] < 0.7)
    bark = step(0.90, 0.94, e) * (1 - step(0.985, 1.03, e)); inn = 1 - step(0.90, 0.94, e); tone = r.uniform(-1, 1, n).astype(F)[who]; c = rgb((200, 154, 98)) * (1 + 0.13 * tone - 0.20 * ring - 0.16 * step(0.0, 0.35, 0.35 - e) + 0.05 * f)[..., None]; c = lay(c, rgb((60, 38, 22)), sp * 0.8); c = lay(np.broadcast_to(rgb((34, 22, 14)), c.shape), c, inn); c = lay(c, rgb((88, 60, 38)) * (1 + 0.3 * s.noise(0.006))[..., None], bark)
    h = np.where(e < 1.0, r.uniform(0, 0.012, n)[who], -0.012).astype(F); h = s.blur(h, 0.0008) - ring * 0.00025 - sp * 0.0016 + bark * s.noise(0.005) * 0.0006; return s.out(c, h, 0.03, k=0.45, mean=OLD('tk_logEnd'))
@surface
def pine():      # brown fence boards: twelve to the metre and a bit, knots, gaps you can see dark through
    s = Sheet(1.0, 1.0, 1024, seed=471); P = 21 / 256; b = np.minimum(np.floor(s.x / P), 12); X = s.x - b * P; b = b.astype(int); Wd = np.where(b == 12, 1 - 12 * P, P); w = wood(s, s.y, X - P / 2, b, 472, ring=0.0075, n=13, knots=0.75, deep=(0.003, 0.04), side=0.045, klen=1.0, long=1.0); f1, f2, sl = s.grain(0.0028, 0.3, 1.2), s.grain(0.008, 0.15, 1.2), s.noise(0.05, 0.5); C = np.array([rgb(c) for c in ('#8a5a32', '#7e5230', '#946238', '#80542e')], F)[b % 4]
    c, h = weathered(s, w, s.y, X, (134, 88, 50), 0, f1, f2, sl); c = c / rgb((134, 88, 50)) * C; d = np.minimum(X, Wd - X); g = 1 - step(0.0016, 0.0032, d); e = sat((d - 0.0028) / 0.003); c = c * (1 - 0.88 * g)[..., None] * (0.9 + 0.1 * e)[..., None]; return s.out(c, h - 0.006 * g - 0.0012 * (1 - e) ** 2, 0.04, k=0.6, mean=OLD('tk_fenceTex'))
@surface
def awning():      # the awning's grey canvas
    s = Sheet(1.0, 1.0, 256, seed=481, over=4); a, b = np.sin(s.x * 2 * np.pi * 110), np.sin(s.y * 2 * np.pi * 110); n = s.noise(0.3, slope=1.7); d = np.abs(s.y - 0.485); st = 1 - step(0.012, 0.016, d); c = rgb((196, 198, 196)) * (1 + 0.02 * a * b + 0.015 * n + 0.02 * s.grain(0.2, 0.004, 1.1) - 0.10 * st)[..., None]; return s.out(c, a * b * 0.00012 + st * 0.0006 + n * 0.0006, 0.05, k=0.7, mean=OLD('tk_awning'))
