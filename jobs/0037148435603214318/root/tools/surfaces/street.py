# TEWKES ROAD ITSELF: its tarmac, its kerbs, and the shingle in the round bed at the front
from lib import *
OLD = None
MADE = {}
def surface(f): MADE[f.__name__] = f; return f

# a bed of stones, each with corners of its own (how: how round they are, 2 an egg, 5 nearly square), the upper ones over the lower. Gives: how high the top one is (-1: none there), which it is, how far out on it
def stones(s, n, rad, seed, layers=6, deep=0.004, squash=(0.6, 1.0), how=2.6, dome=0.55, tip=0.30, wob=0.0008):
    q = s.points(n); n = len(q); r = np.random.default_rng(seed); w1 = s.noise(0.012, slope=1.3) * wob; w2 = np.roll(w1, 377, 0); d, i = s.near(q, layers, s.x + w1, s.y + w2); ang = r.uniform(0, 2 * np.pi, n); R = r.uniform(*rad, n).astype(F); el = r.uniform(*squash, n).astype(F); z = r.uniform(0, deep, n).astype(F); tx, ty = r.uniform(-tip, tip, n).astype(F), r.uniform(-tip, tip, n).astype(F); cut = r.uniform(0.80, 1.05, (n, 5)).astype(F); ca0 = r.uniform(0, 2 * np.pi, n)
    top = np.full((s.H, s.W), -1.0, F); who = np.zeros((s.H, s.W), int); far = np.ones((s.H, s.W), F); hw, hh_ = s.w / 2, s.h / 2
    for k in range(layers):
        j = i[..., k]; dx = np.mod(s.x + w1 - q[j, 0] + hw, s.w) - hw; dy = np.mod(s.y + w2 - q[j, 1] + hh_, s.h) - hh_; ca, sa = np.cos(ang[j]), np.sin(ang[j]); u, v = (dx * ca + dy * sa) / R[j], (-dx * sa + dy * ca) / (R[j] * el[j]); e = np.hypot(u, v)
        for m in range(5): a = ca0[j] + m * 2 * np.pi / 5; e = np.maximum(e, (u * np.cos(a) + v * np.sin(a)) / cut[j, m])      # (its flat sides)
        h = np.where(e < 1, z[j] + R[j] * dome * (np.maximum(0, 1 - e ** how)) ** 0.5 + (tx[j] * u + ty[j] * v) * R[j] * dome, -1); m = h > top; top = np.where(m, h, top); who = np.where(m, j, who); far = np.where(m, e, far)
    return top.astype(F), who, far.astype(F), n

@surface
def road():      # 8 to 14 mm stones rolled into black, their tops worn bare and grey, some sunk or gone; grit and dust in between
    s = Sheet(1.5, 1.5, 1024, seed=501); top, who, e, n = stones(s, 21000, (0.0042, 0.0074), 502, layers=4, deep=0.0030, squash=(0.65, 1.0), how=5, dome=0.30, tip=0.22, wob=0.0011); r = np.random.default_rng(503); pick = lambda a: a.astype(F)[who]
    kind = r.random(n); base = np.where((kind < 0.50)[:, None], rgb((88, 88, 89)), np.where((kind < 0.74)[:, None], rgb((80, 81, 84)), np.where((kind < 0.95)[:, None], rgb((97, 92, 86)), rgb((118, 115, 110))))).astype(F); tone = pick(r.normal(1, 0.10, n)); b, m, f, g = s.noise(0.5, slope=1.8), s.noise(0.06, slope=1.5), s.grain(0.0020), s.grain(0.0045); sunk = pick(r.random(n)) < 0.17 + 0.05 * m
    bare = np.where(top > -0.5, step(0.0012, 0.0036, top), 0) * ~sunk; edge = 1 - step(0.72, 1.0, e); wear = bare * (0.50 + 0.50 * edge) * (0.86 + 0.10 * b + 0.10 * m); bit = rgb((54, 54, 54)) * (1 + 0.16 * f + 0.14 * g)[..., None]; dust = step(0.2, 1.8, g + 0.5 * m) * (1 - bare) * 0.35; bit = lay(bit, rgb((92, 87, 78)), dust)
    c = lay(bit, base[who] * (tone * (1 + 0.09 * f))[..., None], sat(wear)); h = np.where(top > -0.5, np.where(sunk, top * 0.35, top), 0); h = s.blur(np.maximum(h, 0.0006 + 0.0003 * g), 0.0005) + f * 0.00006; return s.out(c, h, 0.05, k=0.85, mean=OLD('sb_tarmac'))      # (as light as the one before it)

@surface
def gravel():      # rounded river stones, 8 to 20 mm, honey and grey and brown with a few white ones, two and three deep
    s = Sheet(0.6, 0.6, 512, seed=391, over=3); lo, w0, e0, n0 = stones(s, 2600, (0.0060, 0.0105), 611, layers=6, deep=0.003, wob=0.00025, how=2.3, dome=0.7, squash=(0.6, 0.95)); s.r = np.random.default_rng(77); hi, w1, e1, n1 = stones(s, 1500, (0.0065, 0.0118), 612, layers=6, deep=0.005, wob=0.00025, how=2.2, dome=0.72, squash=(0.55, 0.95), tip=0.35); r = np.random.default_rng(613); f, g = s.grain(0.0016), s.grain(0.006)
    P = np.array([rgb(v) for v in ((178, 160, 130), (160, 142, 114), (148, 140, 128), (124, 118, 110), (134, 108, 82), (196, 184, 160), (150, 118, 96), (214, 208, 196), (104, 98, 92))], F); W = [0.22, 0.18, 0.17, 0.11, 0.10, 0.09, 0.06, 0.03, 0.04]
    def face(who, e, n): k = r.choice(9, n, p=W); band = np.sin((s.x * np.cos(who) + s.y * np.sin(who)) * (500 + who % 7 * 90) + who) * (who % 5 == 0); return P[k][who] * (r.normal(1, 0.11, n).astype(F)[who] * (1 + 0.05 * f + 0.07 * g + 0.10 * band))[..., None] * (1 + 0.05 * r.standard_normal(n).astype(F)[who][..., None] * np.array([1, 0.1, -1.2], F))
    on1, on0 = hi > -0.5, lo > -0.5; h = np.where(on1, hi + 0.0050, np.where(on0, lo, 0)); up = s.blur(h, 0.006); shade = np.exp(np.clip((h - up) / 0.0040, -2.4, 0.5) * 0.42); c = np.where(on1[..., None], face(w1, e1, n1), np.where(on0[..., None], face(w0, e0, n0), rgb((98, 82, 64)))); rim = np.where(on1, e1, e0); c = c * (shade * (1 - 0.30 * step(0.70, 1.0, rim)))[..., None] * 0.92
    return s.out(c, s.blur(h, 0.0006), 0.06, k=0.5)

@surface
def kerb():      # one 0.9 m kerbstone laid out flat: its back edge and top at the top of the picture, down over its round edge to where it meets the road at the bottom. Rubbed concrete: fine grit showing, pits, a joint at its end, black where tyres catch it, dirt and green at its foot
    s = Sheet(0.9, 0.3, 512, 128, seed=701, over=4); X, D = s.x, 0.3 - s.y; b, m, k, f = s.noise(0.4, slope=1.8), s.noise(0.07, slope=1.5), s.noise(0.02, slope=1.2), s.grain(0.0030); q = s.points(9000); r = np.random.default_rng(702); d, i = s.near(q, 1); j = i[..., 0]; n = len(q); R = r.uniform(0.0006, 0.0034, n).astype(F)[j]; st = step(R, R * 0.6, d[..., 0]); tone = r.normal(1, 0.28, n).astype(F)[j]
    c = rgb((168, 163, 153)) * (1 + 0.05 * b + 0.07 * m + 0.05 * k + 0.05 * f)[..., None]; c = lay(c, rgb((150, 140, 126)) * tone[..., None], st * 0.75); pits = s.dots(420, 0.0050); c = lay(c, rgb((84, 80, 73)), sat(pits) * 0.8)
    face = step(0.150, 0.115, D); scuff = face * step(0.4, 1.9, s.noise(0.5, 0.012, slope=1.4) + 0.4 * m) * step(0.02, 0.06, D); c = lay(c, rgb((58, 57, 56)), scuff * 0.55); foot = np.maximum(np.exp(-np.maximum(D - 0.012, 0) / 0.030) * (0.85 + 0.25 * m), step(0.280, 0.284, D))      # (the last of it's never seen: it's dark so nothing pale comes round into its foot from far off)
    c = lay(c, rgb((62, 57, 45)), sat(foot)); c = lay(c, rgb((92, 98, 70)), sat(step(0.4, 2.0, m + 0.5 * b) * (np.exp(-D / 0.07) + 0.35 * step(0.25, 0.30, D))) * 0.5); c = c * (1 - 0.13 * step(-0.2, 1.8, b + 0.6 * m))[..., None]
    c = c * (1 - 0.24 * step(0.135, 0.095, D))[..., None]      # (its face sees half as much sky as its top)
    e = np.minimum(X, 0.9 - X) + (0.0014 * k + 0.0008 * f); chip = step(1.0, 2.0, s.noise(0.03, slope=1.2)) * 0.007; gap = step(0.0036 + chip, 0.0014 + chip * 0.8, e); c = lay(c, rgb((50, 46, 39)) * (1 + 0.2 * f)[..., None], gap); c = c * (1 - 0.22 * np.exp(-np.maximum(e, 0) / 0.010))[..., None]
    h = -gap * 0.0050 - step(0.012, 0.0, e) * 0.0012 - sat(pits) * 0.0014 + st * 0.00025 + f * 0.00012 + m * 0.0002; return s.out(c, h, 0.05, k=0.8)
