# The Christmas dinner, the cake and the fruit. These are mostly soft, natural things, so they're PAINTED: a very fine skin (100,000 points or so), with its shape,
# colour and shine worked out in numpy for every point (coat()), and baked down on to a light model by finish() like everything else.
from base import *
from scipy.spatial import cKDTree


# ------------------------------------------------------------------ painting by the point
def C(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def ss(x, a, b): t = np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)      # 0 at a, 1 at b (a can be the bigger)
def mx(a, b, t): a = C(a) if isinstance(a, str) else a; b = C(b) if isinstance(b, str) else b; t = np.clip(np.asarray(t, 'f8'), 0, 1)[..., None]; return a * (1 - t) + b * t
def tint(x, stops): x = np.asarray(x, 'f8'); X = [s[0] for s in stops]; K = np.array([C(s[1]) for s in stops]); return np.stack([np.interp(x, X, K[:, i]) for i in range(3)], -1)
def n01(P, size, seed=0, oct=3): return np.clip(noise(P, size, int(seed), oct) * 0.9 + 0.5, 0, 1)
def lin(c): c = np.clip(c, 0, 1); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def painted(name='painted', grain=None, rough=0.6, texel=1.0):
    """the material that shows the paint; grain=(size, depth): a fine bump over it as well"""
    def mk(n):
        a = n.new('ShaderNodeAttribute', attribute_name='pcol'); g = n.new('ShaderNodeAttribute', attribute_name='pgl'); d = dict(col=a.outputs['Color'], gloss=g.outputs['Fac'])
        if grain: d['bump'] = n.bump(n.noise(grain[0], 4, rough), grain[1])
        return d
    return mat(name, make=mk, texel=texel)
def coat(o, col, gloss=0.3):
    me = o.data; n = len(me.vertices)
    if 'round' in o:      # (worked out for every point of the rings, before their ends were drawn in)
        k = o['round']; g = lambda x: np.r_[x[:1], x[k:-k], x[-1:]] if hasattr(x, '__len__') and not isinstance(x, str) and len(x) == n + 2 * k - 2 else x; col, gloss = g(col), g(gloss)
    col = np.broadcast_to(C(col) if isinstance(col, str) else col, (n, 3)); a = me.attributes.new('pcol', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[lin(col), np.ones(n)].astype('f4').ravel())
    g = me.attributes.new('pgl', 'FLOAT', 'POINT'); g.data.foreach_set('value', np.broadcast_to(np.asarray(gloss, 'f8'), (n,)).astype('f4').copy()); return o
def rings(name, P, m, tris=None, lo=None):
    """a closed skin from rings of points P (rows x round x 3), the first and last row drawn in to a point"""
    R, n = P.shape[:2]; V = np.concatenate([P[:1].mean(1), P[1:-1].reshape(-1, 3), P[-1:].mean(1)]); at = lambda r: 1 + (r - 1) * n; i = np.arange(n); j = (i + 1) % n; F = np.c_[np.zeros(n, int), at(1) + j, at(1) + i].tolist(); last = len(V) - 1
    for r in range(1, R - 2): F += np.c_[at(r) + i, at(r) + j, at(r + 1) + j, at(r + 1) + i].tolist()
    F += np.c_[at(R - 2) + i, at(R - 2) + j, np.full(n, last)].tolist(); G = P - P.mean((0, 1)); vol = (np.cross(np.roll(G, -1, 1) - G, np.roll(G, -1, 0) - G)[:-1] * G[:-1]).sum()
    if vol < 0: F = [f[::-1] for f in F]      # (always the right way out, so its normals can be used straight away)
    o = mesh(name, V, F, m, 180); o['round'] = n
    if tris: o['tris'] = tris
    if lo is not None: LOW[o.name] = lo
    return o
def orb(nu, nv, axis='x'):
    """directions all round, in rings about an axis: (rows x round x 3)"""
    t = np.linspace(0, math.pi, nv + 1)[:, None]; a = np.linspace(0, TAU, nu, endpoint=False)[None]; p = [np.cos(t) * np.ones_like(a), np.sin(t) * np.cos(a), np.sin(t) * np.sin(a)]; k = {'x': (0, 1, 2), 'y': (2, 0, 1), 'z': (1, 2, 0)}[axis]; return np.stack([p[i] for i in k], -1)
def seeds(P, gap, seed=0, keep=1.0):
    """points of P picked at random, about `gap` apart"""
    g = np.random.default_rng(seed); i = g.permutation(len(P)); q = np.floor(P[i] / gap + g.random(3)).astype(np.int64); _, f = np.unique(q, axis=0, return_index=True); i = i[np.sort(f)]; return P[i[g.random(len(i)) < keep]]
def near(P, Q, k=1): return cKDTree(Q).query(P, k=k)
def spots(P, gap, r, seed=0, keep=1.0, vary=0.5, soft=0.5):
    """round spots about gap apart, r across the middle (each one's a bit different): 1 in them, 0 outside"""
    Q = seeds(P, gap, seed, keep); g = np.random.default_rng(seed + 99); R = r * (1 - vary + 2 * vary * g.random(len(Q))); d, i = near(P, Q, 3); return (ss(d / R[i], 1, soft)).max(1)
def cells(P, gap, seed=0):
    """like crazy paving: (how far from the crack 0.., which one's number 0..1)"""
    Q = seeds(P, gap, seed); d, i = near(P, Q, 2); g = np.random.default_rng(seed + 7); return d[:, 1] - d[:, 0], g.random(len(Q))[i[:, 0]]
def rot(P, r, back=False): M = np.array(Euler([math.radians(a) for a in r]).to_matrix()); return P @ (M if back else M.T)
def bits(name, L, make_one, m):
    """lots of little things in one mesh: make_one(i) -> (verts, faces); L = [(point, normal)...]; each stood up along its normal"""
    V, F = [], []
    for i, (p, k) in enumerate(L):
        v, f = make_one(i); a = len(V); q = Euler([math.radians(z) for z in upto(k, random.random() * TAU)]).to_matrix(); V += [Vector(p) + q @ Vector(x) for x in v]; F += [[a + z for z in y] for y in f]
    return mesh(name, V, F, m, 30)
def needle(l, r, bend=0.15, side=5):
    """a rosemary needle, a scrap of herb: lying flat"""
    V, F = [], []; n = 5
    for i in range(n):
        t = i / (n - 1); w = r * (0.35 + 0.65 * math.sin(math.pi * min(1, 0.12 + t * 0.85)))
        for k in range(side): a = k / side * TAU; V.append(((t - 0.5) * l, math.cos(a) * w + bend * l * (t - 0.5) ** 2 * 2, math.sin(a) * w * 0.7 + r * 0.25))
    for i in range(n - 1):
        for k in range(side): F.append((i * side + k, i * side + (k + 1) % side, (i + 1) * side + (k + 1) % side, (i + 1) * side + k))
    return V, F + [tuple(range(side))[::-1], tuple((n - 1) * side + k for k in range(side))]
def chip(r, seed):
    """a rough little lump: pepper, a crystal of salt, a crumb"""
    g = random.Random(seed); V = [(x * r * g.uniform(0.6, 1.2), y * r * g.uniform(0.6, 1.2), (z * 0.5 + 0.35) * r * g.uniform(0.7, 1.1)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; return V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
def picture(name, col, h=None):
    """a picture painted in numpy (rows down the page x across x 3), for a sheet of low triangles: gives its path(s)"""
    from PIL import Image
    f = os.path.join(WORK, 'lab', f'dn_{name}'); Image.fromarray((np.clip(col, 0, 1) * 255 + 0.5).astype('u1')).save(f + '.png')
    if h is not None: Image.fromarray((np.clip(h, 0, 1) * 255 + 0.5).astype('u1')).save(f + '_h.png')
    return f + '.png'
def sheetmat(name, path, gloss=0.4, depth=0.0005):
    """a sheet wearing one of those pictures (its _h: how high)"""
    def mk(n):
        i = n.img(path)[0]; h = n.new('ShaderNodeTexImage', extension='EXTEND', interpolation='Cubic'); h.image = bpy.data.images.load(path[:-4] + '_h.png', check_existing=True); h.image.colorspace_settings.name = 'Non-Color'; n.put(h.inputs[0], n.uv()); return dict(col=i, gloss=gloss, bump=n.bump(h.outputs[0], depth))
    return mat(name, make=mk)


# ------------------------------------------------------------------ the sprout
@thing('sprout', tex=256, tris=900, ref='sprout', view=(-4, 14), cage=0.0025)
def sprout():
    R = 0.0208; s = Vector((-0.915, -0.29, -0.28)).normalized(); up = Vector((0, 0, 1)); e1 = (up - s * up.dot(s)).normalized(); e2 = s.cross(e1); S3, E1, E2 = (np.array(q) for q in (s, e1, e2))
    nv, nu = 330, 620; t = (np.linspace(0, 1, nv + 1) ** 1.0 * math.pi)[:, None] * np.ones((1, nu)); a = np.linspace(0, TAU, nu, endpoint=False)[None] * np.ones((nv + 1, 1)); D = (np.cos(t)[..., None] * S3 + np.sin(t)[..., None] * (np.cos(a)[..., None] * E1 + np.sin(a)[..., None] * E2)).reshape(-1, 3); t, a = t.ravel(), a.ravel()
    # the leaves, from the inside out: which way its middle faces, how much of the ball it covers (degrees), and which way its rib runs away from the stalk (degrees round it: None, through its middle)
    leaves = [((0.7, 0.75, 0.15), 100, None), ((-0.25, 0.95, 0.35), 74, None), ((0.35, 0.62, -0.70), 80, None), ((-0.06, -0.34, 0.90), 93, None), ((0.66, -0.47, -0.60), 79, None), ((-0.42, 0.50, -0.76), 56, None)]
    r = np.full(len(D), R); col = np.tile(C('#6ca52f'), (len(D), 1)); shade = np.zeros(len(D)); vein = np.zeros(len(D)); halo = np.zeros(len(D)); wob = noise(D, 0.55, 3, 2) * 0.10 + noise(D, 0.2, 5, 2) * 0.035
    for i, (c, cover, ph) in enumerate(leaves):
        c = np.array(c) / np.linalg.norm(c); ang = np.arccos(np.clip(D @ c, -1, 1)); rho = math.radians(cover) + wob * (1 if i % 2 else -1); d = rho - ang      # how far inside its edge (radians)
        ph = math.atan2(c @ E2, c @ E1) if ph is None else math.radians(ph); da = (a - ph + math.pi) % TAU - math.pi; x, y = t * np.cos(da), t * np.sin(da); y = y + noise(D, 0.7, 20 + i, 2) * 0.12; ay = np.abs(y); v = np.zeros(len(D)); hl = v.copy(); g = random.Random(40 + i)
        wm = 0.095 - 0.026 * np.clip(x, 0, 2.8); v = np.maximum(v, np.exp(-(y / np.maximum(wm, 0.014)) ** 2) * ss(x, 3.0, 1.8) * (x > 0)); hl = np.exp(-(y / 0.20) ** 2) * (x > 0)
        for sg in (-1, 1):      # (side ribs, leaving the main one low down and sweeping up beside it)
            for k, (x0, ct) in enumerate(((0.08, 0.22), (0.42, 0.90), (1.02, 1.15), (1.75, 1.30))):
                x0 += g.uniform(-0.06, 0.06); ct += g.uniform(-0.12, 0.12); b = 0.30; f = x - (x0 + ay * ct + b * ay * ay); q = f / np.sqrt(1 + (ct + 2 * b * ay) ** 2); w = (0.056 - 0.020 * np.clip(ay, 0, 1.6)) * (1 - 0.07 * k); hl = np.maximum(hl, np.exp(-(q / 0.17) ** 2) * (y * sg > 0) * ss(ay, 1.8, 0.9)); v = np.maximum(v, np.exp(-(q / w) ** 2) * (y * sg > 0) * ss(ay, 1.7, 0.9) * (0.95 - 0.07 * k))
        net, _ = cells(D, 0.30, 60 + i); fine = ss(net, 0.030, 0.0) * 0.20 * ss(t, 0.5, 1.2) * (1 - v); v = np.maximum(v, fine)
        on = ss(d, 0.0, 0.020); edge = ss(d, 0.13, 0.0) * on; lift = 0.00020 + 0.00055 * n01(D, 0.45, 70 + i, 2)
        r = r + on * (0.00045 + edge * lift); shade = np.maximum(shade * (1 - on), ss(d, -0.055, 0.0) * (1 - on)); vein = vein * (1 - on) + v * on; halo = halo * (1 - on) + hl * on
        base = tint(t + noise(D, 0.45, 80 + i, 3) * 0.40, [(0.15, '#e2eb8c'), (0.55, '#bce04e'), (1.0, '#8fce36'), (1.6, '#6cb52c'), (2.5, '#4f9a28')]); base = mx(base, mx(base, '#d2ea78', 0.6), hl * 0.55); base = mx(base, '#d4e985', on * ss(d, 0.055, 0.010) * 0.45); col = mx(col, base, on)
    # crinkled where they're gathered in at the stalk, blistered a little between the veins
    pin = ss(t, 1.25, 0.25); fold = np.sin(a * 11 + noise(D, 0.4, 9, 2) * 5) * 0.5 + noise(D, 0.17, 11, 3) * 1.3; r = r + pin * fold * 0.00095 + vein * (0.00032 + 0.0003 * pin) + (1 - halo) * 0.00075 * ss(t, 0.3, 0.9) + noise(D, 0.30, 12, 3) * 0.00055 - ss(t, 0.42, 0.18) * 0.0022
    col = mx(col, '#dceda0', vein * (0.86 - 0.22 * ss(t, 0.9, 2.2))); col = mx(col, '#44781f', shade * 0.72); col = mx(col, '#6f9e33', pin * ss(fold, -0.2, -1.1) * 0.55); col = mx(col, col * 0.90, n01(D, 0.05, 14, 2))
    o = rings('ball', (D * r[:, None]).reshape(nv + 1, nu, 3), painted(grain=(0.0011, 0.00005))); coat(o, col, 0.72 - 0.15 * vein)
    k = cyl('stalk', 0.0040, 0.0046, 0.0050, mat('stalk', make=lambda n: dict(col=n.mix('#efe8c4', '#c9b27c', n.map(n.noise(0.0016, 3), 0.45, 0.75)), gloss=0.15, bump=n.bump(n.noise(0.0008, 2), 0.0003))), (0, 0, 0), lo=9, bevel=0.0009); place(k, tuple(s * (R - 0.0046)), upto(s))


# ------------------------------------------------------------------ fruit
def peel(o, gap, r, depth, seed=1):
    """tiny dimples all over it: gives where they are"""
    P = pts(o); d = spots(P, gap, r, seed, vary=0.3, soft=0.1); puff(o, lambda p, n: -d * depth); return d


@thing('satsuma', tex=192, tris=620, ref='satsuma', view=(0, 32), cage=0.0015)
def satsuma():
    D = orb(560, 330, 'z'); D = D.reshape(-1, 3); th = np.arctan2(D[:, 1], D[:, 0]); rad = np.hypot(D[:, 0], D[:, 1]); sq = 0.030 / (np.abs(rad) ** 2.35 + np.abs(D[:, 2] / 0.80) ** 2.35) ** (1 / 2.35); seg = np.cos(th * 9 + 0.6) * 0.5 + np.cos(th * 5 + 2) * 0.5
    P = D * sq[:, None] * (1 + noise(D, 0.9, 2, 2)[:, None] * 0.018); q = np.hypot(P[:, 0], P[:, 1]); topn = P[:, 2] > 0; P[:, 2] -= topn * (np.exp(-(q / 0.0062) ** 2) * 0.0017 + np.exp(-((q - 0.007) / 0.006) ** 2) * 0.0004 * seg) + (~topn) * -np.exp(-(q / 0.008) ** 2) * 0.0012
    o = rings('peel', P.reshape(331, 560, 3), painted()); P = pts(o); d = peel(o, 0.00115, 0.00052, 0.00019, 3); puff(o, lambda p, n: noise(p, 0.0032, 4, 3) * 0.00022); q = np.hypot(P[:, 0], P[:, 1])
    c = tint(n01(P, 0.016, 6, 3) + (P[:, 2] / 0.024) * 0.12, [(0.15, '#ee7002'), (0.5, '#f37d03'), (0.9, '#f78c08')]); c = mx(c, '#d95f04', d * 0.40); c = mx(c, '#f2a21c', np.exp(-(q / 0.0045) ** 2) * (P[:, 2] > 0) * 0.55); c = mx(c, '#c9861f', np.exp(-(q / 0.0022) ** 2) * (P[:, 2] < 0) * 0.8); coat(o, c, 0.56)
    z = float(P[(q < 0.002) & (P[:, 2] > 0), 2].mean()); st = []
    for i in range(10): rr = (0.0032 if i % 2 == 0 else 0.0016) * (1 + 0.12 * math.sin(i * 3)); st.append((math.cos(i / 10 * TAU + 0.2) * rr, math.sin(i / 10 * TAU + 0.2) * rr))
    g = mat('star', make=lambda n: dict(col=n.ramp(n.noise(0.0014, 3), [(0.3, '#5f7422'), (0.7, '#a3a83a')]), gloss=0.15)); k = slab('star', st, 0.0009, g, bevel=0.0003, lo=0); place(k, rot=(-90, 0, 0)); place(k, (0, 0, z + 0.0004)); onto(k)
    onto(ball('nub', 0.00125, mat('nub', make=lambda n: dict(col=n.ramp(n.noise(0.0006, 2), [(0.35, '#8b8466'), (0.7, '#d6d3b4')]), gloss=0.1)), (0, 0, z + 0.0008), (1, 1, 0.55), sub=3))


def apple(w, h, seed, paint, stalk):
    """turned from an apple's outline, then knocked about a bit"""
    pr = [(0.0, 0.115), (0.10, 0.085), (0.24, 0.032), (0.40, 0.002), (0.58, 0.022), (0.80, 0.155), (0.95, 0.35), (1.0, 0.56), (0.965, 0.74), (0.84, 0.895), (0.64, 0.985), (0.45, 0.99), (0.27, 0.935), (0.12, 0.845), (0.0, 0.80)]
    pr = np.array(curve(pr, 22)); L = np.r_[0, np.cumsum(np.hypot(np.diff(pr[:, 0]), np.diff(pr[:, 1]) * 1.7))]; q = np.linspace(0, L[-1], 300); r, z = np.interp(q, L, pr[:, 0]), np.interp(q, L, pr[:, 1]); nu = 480; a = np.linspace(0, TAU, nu, endpoint=False)[None]; r, z = r[:, None], z[:, None]
    lob = np.cos(a * 5 + seed) * (0.030 * ss(z, 0.55, 0.0) + 0.016 * ss(z, 0.7, 1.0)) + np.cos(a * 2 + seed * 2) * 0.012; k = r * (1 + lob * (r > 0.05)); P = np.stack([np.cos(a) * k * w / 2, np.sin(a) * k * w / 2, (z + np.cos(a + seed) * 0.035 * r * ss(z, 0.3, 1)) * h * np.ones_like(a)], -1)
    o = rings('apple', P, painted()); puff(o, lambda p, n: noise(p, 0.02, int(seed * 10), 2) * 0.0005); P = pts(o); q = np.hypot(P[:, 0], P[:, 1]); th = np.arctan2(P[:, 1], P[:, 0]); coat(o, *paint(P, q, th))
    m = mat('stalk', make=lambda n: dict(col=n.ramp(n.noise(0.003, 4), [(0.3, stalk[0]), (0.7, stalk[1])]), gloss=0.2, bump=n.bump(n.noise(0.0012, 3), 0.0003))); b = h * 0.79; tube('stalk', [(0, 0, b), (0.001, -0.0005, b + 0.009), (0.0035, -0.001, b + 0.018), (0.0075, -0.0015, b + 0.0255)], [0.0011, 0.0011, 0.0013, 0.0020], m, 12, 5)
    onto(ball('eye', 0.0032, mat('eye', make=lambda n: dict(col=n.ramp(n.noise(0.0012, 3), [(0.35, '#3c2a1a'), (0.7, '#7c6238')]), gloss=0.05, bump=n.bump(n.noise(0.001, 2), 0.001))), (0, 0, h * 0.11), (1, 1, 0.4), sub=3))


@thing('apple-red', tex=192, tris=700, ref='fruitbowl', view=(15, 24), cage=0.002)
def applered():
    def paint(P, q, th):
        z = P[:, 2] / 0.074; U = np.c_[np.cos(th), np.sin(th), z * 0.10] * 0.04; st = noise(U, 0.0020, 3, 3) * 0.85 + noise(U, 0.008, 5, 2) * 0.45; big = noise(P, 0.034, 8, 2)      # (streaks run from the stalk to the eye)
        c = tint(st * 0.9 + big * 0.45, [(-0.55, '#74131a'), (-0.1, '#9a1b21'), (0.2, '#b32a2b'), (0.45, '#c9523c'), (0.75, '#dc9a58')])
        cav = ss(q + st * 0.004, 0.0150, 0.0050) * (z > 0.5); c = mx(c, tint(q / 0.012 + st * 0.3, [(0, '#8f8a3c'), (0.4, '#b9b661'), (1, '#cdb765')]), cav * 0.92); low = ss(q + st * 0.004, 0.013, 0.004) * (z < 0.5); c = mx(c, '#c6b060', low * 0.8)
        dot = spots(P, 0.0050, 0.00042, 4, 0.7, 0.45, 0.2); return mx(c, '#e8b794', dot * 0.5), 0.62
    apple(0.080, 0.074, 1.3, paint, ('#4a3018', '#7a5a34'))


@thing('apple-green', tex=192, tris=700, ref='fruitbowl', view=(15, 24), cage=0.002)
def applegreen():
    def paint(P, q, th):
        z = P[:, 2] / 0.070; c = tint(n01(P, 0.03, 4, 3) * 0.8 + z * 0.2, [(0.2, '#a9c144'), (0.5, '#bed05c'), (0.85, '#d3dd7c')]); c = mx(c, '#8aa53a', ss(q, 0.011, 0.003) * (z > 0.5) * 0.7); c = mx(c, '#a98a4a', ss(q + noise(P, 0.004, 3, 3) * 0.004, 0.0065, 0.002) * (z > 0.5) * 0.6)
        dot = spots(P, 0.0040, 0.00050, 4, 0.8, 0.4, 0.3); return mx(c, '#eef0b8', dot * 0.65), 0.62
    apple(0.075, 0.070, 2.6, paint, ('#57401f', '#8a6c3c'))


@thing('banana', tex=192, tris=620, ref='fruitbowl', view=(10, 28), cage=0.002)
def banana():
    # the stalk at +x, the blunt end at -x, lying on its side with its ends curving away to the back
    nv, nu = 420, 240; s = np.linspace(0, 1, nv); L = 0.222; Rr = 0.132; w = np.interp(s, [0, 0.004, 0.012, 0.03, 0.055, 0.10, 0.17, 0.27, 0.45, 0.62, 0.74, 0.82, 0.875, 0.92, 0.97, 0.992, 1.0], [0, 0.0034, 0.0042, 0.0050, 0.0082, 0.0122, 0.0157, 0.0178, 0.0188, 0.0180, 0.0156, 0.0116, 0.0080, 0.0064, 0.0062, 0.0066, 0]); w = np.r_[0, np.convolve(np.pad(w, 6, 'edge'), np.ones(13) / 13, 'valid')[1:-1], 0]
    ang = (s - 0.5) * L / Rr; ang = ang + 0.10 * ss(s, 0.80, 1.0) * -1; cx, cy = np.sin(ang) * Rr, -np.cos(ang) * Rr + Rr; a = np.linspace(0, TAU, nu, endpoint=False); five = np.abs(((a / TAU * 5 + 0.25) % 1) * 2 - 1); face = 1 + 0.052 * (five ** 2 * 1.35 - 0.45)      # (five flat sides, soft corners)
    rr = w[:, None] * (1 + (face[None] - 1) * ss(s, 0.0, 0.12)[:, None]); out = np.stack([np.sin(ang), -np.cos(ang)], -1); P = np.stack([cx[:, None] + out[:, :1] * np.cos(a)[None] * rr, cy[:, None] + out[:, 1:] * np.cos(a)[None] * rr, np.sin(a)[None] * rr * 1.0], -1)
    o = rings('banana', P, painted()); sv = np.r_[0, np.repeat(s[1:-1], nu), 1]; av = np.r_[0, np.tile(a, nv - 2), 0]; f5 = np.r_[0, np.tile(five, nv - 2), 0]; puff(o, lambda p, n: noise(p, 0.018, 2, 2) * 0.0006 * ss(sv, 0.04, 0.15)); P = pts(o)
    c = tint(n01(P, 0.03, 5, 3), [(0.15, '#e9c552'), (0.5, '#f3d668'), (0.85, '#f7e08a')]); c = mx(c, '#c9ab3e', ss(f5, 0.93, 1.0) * 0.45 * ss(sv, 0.05, 0.2)); c = mx(c, '#c8bd58', ss(sv, 0.80, 0.93) * 0.65)
    many = ss(noise(P, 0.045, 12, 2) * 0.8 + 0.75 * np.exp(-((sv - 0.45) / 0.24) ** 2) * (0.6 + 0.4 * np.cos(av - 0.5)), 0.10, 0.85) * ss(sv, 0.05, 0.14) * ss(sv, 0.92, 0.84)      # freckles, thick in places
    fr = np.maximum(spots(P, 0.0026, 0.00066, 21, 0.75, 0.7, 0.5) * ss(many, 0.25, 0.7), spots(P, 0.0060, 0.0011, 22, 0.6, 0.7, 0.5) * ss(many, 0.05, 0.4)); br = ss(noise(P, 0.012, 31, 3) + 0.6 * spots(P, 0.030, 0.0085, 24, 0.75, 0.5, 0.0), 0.55, 0.85); c = mx(c, '#dcb95a', many * 0.35); c = mx(c, '#a87a3a', br * 0.65); c = mx(c, '#6b4322', fr * 0.88)
    c = mx(c, '#5a3d20', np.maximum(ss(sv + noise(P, 0.004, 6, 3) * 0.012, 0.965, 0.985), ss(sv + noise(P, 0.004, 7, 3) * 0.010, 0.040, 0.022))); c = mx(c, '#2b1d12', np.maximum(ss(sv, 0.990, 0.998), ss(sv, 0.016, 0.006)))
    ln = noise(np.c_[np.cos(av), np.sin(av), sv * 0.4] * 0.01, 0.0022, 9, 2); c = mx(c, '#b3954a', ss(ln, 0.2, 0.8) * ss(sv, 0.84, 0.95) * 0.5); coat(o, c, 0.36 - 0.2 * ss(sv, 0.95, 0.98))


@thing('bowl', tex=128, tris=1100, ref='fruitbowl', view=(15, 22), cage=0.003)
def bowl():
    P = [(0, 0.0030), (0.044, 0.0030), (0.0455, 0.0), (0.0505, 0.0), (0.0525, 0.0035)] + curve([(0.062, 0.0065), (0.088, 0.0190), (0.113, 0.0405), (0.131, 0.0640), (0.1392, 0.0782)], 2) + [(0.1400, 0.0797), (0.1390, 0.0800), (0.1374, 0.0785)] + curve([(0.1285, 0.0640), (0.110, 0.0420), (0.086, 0.0222), (0.060, 0.0112), (0.030, 0.0080), (0.0, 0.0075)], 2)
    lathe('bowl', P, mat('china', '#f3f3f0', 0.92), 128, 32, smooth=70)


# ------------------------------------------------------------------ the potato, the leg, the pig in a blanket, the sausage roll
@thing('roastie', tex=256, tris=900, ref='roastie', view=(8, 20), cage=0.0025)
def roastie():
    nu, nv = 620, 380; D = orb(nu, nv, 'x').reshape(-1, 3); x0 = D[:, 0] * 0.033; big = 1 + 0.10 * ss(D[:, 0], -1, 1); re = 1 / np.linalg.norm(D / (np.array([0.0348, 0.0225, 0.0225]) * np.c_[np.ones(len(D)), big, big]), axis=1)      # a potato...
    def cut(n, d): n = np.array(n) / np.linalg.norm(n); q = D @ n; return np.where(q > 1e-3, d / np.maximum(q, 1e-3), 1.0)
    r1, r2 = cut((0.05, -0.80, 0.60), 0.0052), cut((-0.12, 0.70, 0.71), 0.0062); K = np.stack([re, r1, r2]) ** -13.0; r = K.sum(0) ** (-1 / 13); W = K / K.sum(0); P = D * r[:, None]; P[:, 2] -= ss(P[:, 2], -0.019, 0.007) * np.maximum((4.8 + 2.5 * (P[:, 0] > 0.006)) * (P[:, 0] - 0.006) ** 2 - 0.0002, 0); skin, face, back = W      # ... cut twice, lengthways: it lies on its skin, one face to the front
    up = P @ np.array([0.0, 0.6, 0.8]); x = P[:, 0]; ns = noise(P, 0.008, 3, 3); mid = ((x - 0.0120) / 0.0175) ** 2 + ((up + 0.0080) / 0.0100) ** 2; fl = face * ss(mid + ns * 0.75 + noise(P, 0.0035, 18, 2) * 0.55, 1.20, 0.45); soft = face * ss(mid + ns * 0.4, 2.6, 0.7)      # the fluffy middle where it broke
    crack, num = cells(P + noise(P, 0.004, 5, 3)[:, None] * 0.0016, 0.0062, 5); ck2, n2 = cells(P + noise(P, 0.002, 6, 2)[:, None] * 0.0008, 0.0024, 6); pil = ss(crack, 0.0, 0.0034); h = fl * ((num - 0.45) * 0.0036 * ss(crack, 0.0, 0.0013) + pil * 0.0011 + ss(ck2, 0, 0.0012) * 0.0004 + noise(P, 0.0016, 17, 3) * 0.0005) - fl * 0.0013
    cr = (1 - fl) * (1 - skin * 0.6); blist = ss(noise(P, 0.0062, 11, 4), 0.10, 0.34) * (1 - fl) * (face + back); h = h + cr * (noise(P, 0.0032, 7, 4) * 0.00075 + blist * 0.0009) + skin * (noise(P, 0.0022, 8, 3) * 0.0003 + noise(P, 0.010, 9, 2) * 0.0006); rim = ss(np.minimum(skin, face + back), 0.12, 0.5); h = h + rim * noise(P, 0.0035, 10, 2) * 0.0009
    o = rings('spud', (P + D * h[:, None]).reshape(nv + 1, nu, 3), painted())
    g = tint(n01(P, 0.0075, 12, 4), [(0.1, '#cc7f1a'), (0.4, '#e29f2c'), (0.7, '#efbd48'), (1, '#f5d470')]); ridge = ss(np.minimum(face, back) * 2, 0.05, 0.75); left = ss(x + ns * 0.008, -0.010, -0.026); g = mx(g, '#f3d884', soft * 0.75); brown = ss(ridge * 0.95 + left * 0.70 + blist * 0.70 + back * 0.22 - soft * 0.25 + ns * 0.40 + noise(P, 0.0028, 19, 3) * 0.35, 0.18, 0.72) * (1 - fl); g = mx(g, '#cf7d1c', ss(ridge * 0.75 + left * 0.50 + blist * 0.70 + back * 0.22 + ns * 0.40, -0.05, 0.45) * (1 - fl) * 0.75); g = mx(g, tint(n01(P, 0.0025, 13, 4), [(0.1, '#5f2306'), (0.45, '#9a420b'), (0.9, '#c4680f')]), brown * 0.92)
    g = mx(g, tint(num * 0.6 + n2 * 0.4 + ss(crack, 0, 0.002) * 0.2, [(0.1, '#ecca6a'), (0.4, '#f3df96'), (0.9, '#faf0c2')]), fl * 0.95); g = mx(g, '#dfae44', fl * ss(crack, 0.0010, 0.0) * 0.35)
    sk = tint(n01(P, 0.005, 14, 4), [(0.1, '#7d4d1e'), (0.45, '#b07a36'), (0.8, '#cf9f58')]); g = mx(g, sk, ss(skin, 0.35, 0.7)); g = mx(g, '#7a3f12', rim * 0.45 * ss(ns, -0.4, 0.3))
    n3 = noise(P, 0.0034, 15, 3); char = np.clip(ss(np.linalg.norm(P - [0.0315, 0.002, 0.0030], axis=1) + ns * 0.006 + n3 * 0.0060, 0.0078, 0.0010) + ss(np.linalg.norm(P - [-0.0335, -0.002, -0.0035], axis=1) + ns * 0.006 + n3 * 0.0060, 0.0072, 0.0010) * 0.85 + ridge * ss(ns * 0.8 + n3 * 0.6 + (x > 0.01) * 0.12, 0.22, 0.42) * 0.85, 0, 1); burnt = ss(np.minimum(np.linalg.norm(P - [0.0315, 0.002, 0.0030], axis=1), np.linalg.norm(P - [-0.0335, -0.002, -0.0035], axis=1)) + n3 * 0.005, 0.0150, 0.0060); g = mx(g, '#6a2a0a', burnt * 0.8); g = mx(g, '#1d0f08', char * 0.93)
    pep = spots(P, 0.0036, 0.00042, 16, 0.5, 0.6, 0.6); g = mx(g, '#2a1b10', pep * 0.9); coat(o, g, 0.42 - fl * 0.12 - skin * 0.12 + brown * 0.12)
    zone = lambda q, k: k[2] > -0.15
    onto(bits('rosemary', scatter(o, 26, 5, zone), lambda i: needle(random.uniform(0.0045, 0.0095), 0.00062, random.uniform(-0.3, 0.3)), mat('rosemary', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#4e4419'), (0.6, '#85742f'), (0.8, '#5d3c17')]), gloss=0.2))))
    onto(bits('salt', scatter(o, 30, 9, zone), lambda i: chip(random.uniform(0.00035, 0.00070), i), mat('salt', '#f2dcc8', 0.6))); onto(bits('pepper', scatter(o, 40, 11, zone), lambda i: chip(random.uniform(0.0003, 0.00055), i), mat('pepper', '#21150d', 0.2)))


@thing('turkeyleg', tex=256, tris=1200, ref='turkeyleg', view=(12, 24), cage=0.003)
def turkeyleg():
    K = np.array(curve([(-8.5, 0.0, 1.5), (-8.42, 0.62, 1.5), (-8.05, 1.22, 1.5), (-7.3, 1.45, 1.52), (-6.5, 1.12, 1.55), (-5.4, 0.86, 1.6), (-4.2, 0.92, 1.72), (-3.1, 1.28, 1.95), (-1.9, 1.80, 2.25), (-0.4, 2.42, 2.62), (1.2, 3.05, 3.0), (3.2, 3.60, 3.25), (5.2, 3.74, 3.28), (6.8, 3.28, 3.15), (7.8, 2.38, 3.0), (8.35, 1.25, 2.9), (8.5, 0.0, 2.9)], 14)) / 100; L = np.r_[0, np.cumsum(np.hypot(np.diff(K[:, 0]), np.diff(K[:, 1])))]; nv, nu = 460, 420; q = np.linspace(0, L[-1], nv); X, Rr, Zc = (np.interp(q, L, K[:, i])[:, None] for i in range(3)); Rr[0] = Rr[-1] = 0
    a = np.linspace(0, TAU, nu, endpoint=False)[None]; kn = np.exp(-((X + 0.0755) / 0.0085) ** 2); two = kn * (0.26 * np.cos(2 * a + 0.5) + 0.07 * np.cos(3 * a)); meat = ss(X, -0.035, 0.01); k = Rr * (1 + two + meat * (0.05 * np.cos(a - 2.6) + 0.035 * np.cos(2 * a + 1)))
    y = np.cos(a) * k; z = np.sin(a) * k * (1 - 0.13 * meat); z = np.where(z < 0, z * (1 - 0.10 * meat), z); P = np.stack([X * np.ones_like(a), y - meat * 0.001, Zc + z], -1); o = rings('leg', P, painted()); x = np.repeat(X.ravel(), nu); av = np.tile(a.ravel(), nv); P0 = P.reshape(-1, 3); G = lambda v: np.r_[v[:1], v[nu:-nu], v[-1:]]; P0 = np.concatenate([P0[:1], P0[nu:-nu], P0[-1:]]); x, av = G(x), G(av)
    kn = np.exp(-((x + 0.0755) / 0.0085) ** 2); ns = noise(P0, 0.012, 3, 3); edge = x + ns * 0.006 + 0.004 * np.sin(av * 2 + 1); sk = ss(edge, -0.0325, -0.0300)      # where the skin starts
    U = np.c_[P0[:, 0] * 0.25, P0[:, 1:]]; tend = noise(U, 0.0035, 5, 3); end = ss(x + ns * 0.012 + 0.006 * np.cos(av - 5.6), 0.058, 0.066)      # sinews along the shank; the cut end
    wr = noise(np.c_[P0[:, 0] * 1.0, P0[:, 1] * 0.55, P0[:, 2] * 0.55], 0.0035, 7, 4); lump = noise(P0, 0.02, 8, 3); fold = np.sin(np.hypot(P0[:, 1] + 0.012, P0[:, 2] - 0.028) * 900 + ns * 5) * end
    h = sk * (0.0011 * ss(edge, -0.0325, -0.026) + wr * 0.00075 + lump * 0.0016) + (1 - sk) * (tend * 0.0011 + noise(P0, 0.006, 9, 3) * 0.0006) - ss(edge, -0.0335, -0.0322) * ss(edge, -0.0305, -0.0318) * 0.0010 + fold * 0.0009 + end * noise(P0, 0.007, 10, 2) * 0.0016; puff(o, lambda p, n: h)
    N3 = normals(o); topd = ss(N3[:, 2], -0.2, 0.95); m1 = n01(P0, 0.017, 11, 5); c = tint(m1 * 1.05 + n01(P0, 0.004, 12, 3) * 0.35 - topd * 0.30 - 0.06, [(0.05, '#5e1f06'), (0.25, '#93390b'), (0.45, '#b45412'), (0.65, '#c67829'), (0.9, '#d69c55')])
    c = mx(c, '#d6a878', ss(noise(P0, 0.022, 14, 3) - topd * 0.35 + ss(x, 0.0, 0.05) * 0.1, 0.18, 0.40) * 0.6)      # paler where the skin's thin
    c = mx(c, '#3a1407', ss(noise(P0, 0.014, 15, 5) + topd * 0.55, 0.55, 0.78) * 0.82); c = mx(c, '#8a4316', ss(wr, 0.2, 0.7) * 0.35)
    b = tint(n01(P0, 0.010, 16, 3) * 0.8 + tend * 0.25 + 0.08, [(0.05, '#5a2811'), (0.35, '#9a5228'), (0.6, '#c08050'), (0.95, '#e8c49a')]); b = mx(b, '#7a4322', kn * 0.45 + 0.35 * ss(tend, -0.2, -0.7)); b = mx(b, '#e2c39f', kn * ss(noise(P0, 0.007, 17, 2), 0.15, 0.5) * 0.7); c = mx(b, c, sk); c = mx(c, '#5b270e', ss(np.abs(edge + 0.0305), 0.0032, 0.0) * 0.75)
    fl = tint(n01(P0, 0.006, 18, 3), [(0.1, '#9a6348'), (0.5, '#c79778'), (0.9, '#dcb79a')]); c = mx(c, fl, end * 0.72 * ss(noise(P0, 0.011, 19, 2), -0.35, 0.2)); c = mx(c, '#7c4526', end * ss(fold, -0.2, -0.9) * 0.5)
    hb = ss(noise(P0, 0.016, 20, 3) + topd * 0.45, 0.05, 0.5) * sk; c = mx(c, '#2b2413', spots(P0, 0.0021, 0.00066, 21, 0.75, 0.7, 0.4) * hb * 0.92); c = mx(c, '#231a0f', spots(P0, 0.0052, 0.0010, 22, 0.5, 0.7, 0.4) * hb * 0.9); coat(o, c, 0.34 + 0.40 * sk - 0.2 * end)
    pick = lambda q, k: q[0] > -0.03 and k[2] > -0.2; onto(bits('herb', scatter(o, 60, 3, pick), lambda i: chip(random.uniform(0.0006, 0.0013), i), mat('herb', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.35, '#1f2411'), (0.6, '#3c4a1c'), (0.75, '#2a1c10')]), gloss=0.1)))); onto(bits('thyme', scatter(o, 22, 8, pick), lambda i: needle(random.uniform(0.003, 0.006), 0.0006, 0.4), mat('thyme', '#4b5a26', 0.15)))


@thing('pigblanket', tex=256, tris=850, ref='pigblanket', view=(0, 24), cage=0.0025)
def pigblanket():
    nv, nu = 520, 420; t = np.linspace(0, math.pi, nv)[:, None]; a = np.linspace(0, TAU, nu, endpoint=False)[None]; X = -np.cos(t) * 0.035; r = 0.0121 * np.clip(1 - (np.maximum(np.abs(X) - 0.0215, 0) / 0.0136) ** 2.3, 0, 1) ** (1 / 2.3); r[0] = r[-1] = 0; one = np.ones_like(a); P = np.stack([X * one, np.cos(a) * r, np.sin(a) * r], -1); o = rings('pig', P, painted()); G = lambda v: np.r_[v[:1], v[nu:-nu], v[-1:]]; x, av = G(np.repeat(X.ravel(), nu)), G(np.tile(a.ravel(), nv)); P0 = pts(o); Cc = np.c_[np.cos(av), np.sin(av)] * 0.013; Q = np.c_[x, Cc]
    w = lambda s, k: noise(np.c_[Cc, np.full(len(x), s)], 0.009, s, 2) * k; b1 = ss(x - w(3, 0.0016) , -0.0212, -0.0206) * ss(x, 0.0085, 0.0070); e2 = 0.0040 + 0.0016 * np.sin(av + 0.6) + w(5, 0.0014); b2 = ss(x, e2, e2 + 0.0006) * ss(x - w(7, 0.0016), 0.0214, 0.0208)      # two turns of bacon, the right-hand one over the left
    str1 = noise(np.c_[x + noise(Q, 0.012, 9, 2) * 0.0022, Cc * 0.13], 0.0034, 11, 3); wrk = noise(np.c_[x * 0.9, Cc * 0.75], 0.0036, 12, 3); blis = ss(noise(Q, 0.0028, 13, 2), 0.1, 0.6); any_ = np.maximum(b1, b2); lip = (ss(x, -0.0190, -0.0208) * b1 + ss(x, 0.0190, 0.0208) * b2 + ss(x, e2 + 0.0022, e2) * b2) * any_
    h = b1 * (0.0021 + 0.0004 * np.sin(x * 900)) + b2 * (0.0011 + 0.0016 * ss(x, 0.0070, 0.0085)) + any_ * (str1 * 0.0006 + wrk * 0.0006 + blis * 0.0003 + lip * (0.0005 + w(15, 0.0005))) + (1 - any_) * (noise(Q, 0.0045, 14, 3) * 0.0005 + noise(Q, 0.0014, 16, 2) * 0.00014); puff(o, lambda p, n: h)
    s = tint(n01(Q, 0.006, 17, 4), [(0.1, '#74290c'), (0.45, '#9c4517'), (0.75, '#b8642a'), (1, '#cc8445')]); s = mx(s, '#5f2409', ss(noise(Q, 0.006, 18, 3) + ss(np.abs(x), 0.029, 0.035) * 0.25, 0.25, 0.75) * 0.8); s = mx(s, '#4f1e0b', (ss(x, -0.0245, -0.0208) * (x < 0) + ss(x, 0.0245, 0.0208) * (x > 0)) * (1 - any_) * 0.55)
    left = tint(str1 * 0.85 + 0.5 + wrk * 0.2, [(0.05, '#7a240c'), (0.35, '#a43e10'), (0.6, '#bd5718'), (0.85, '#d27e32'), (1.05, '#e2a865')]); right = tint(str1 * 0.8 + 0.42 + wrk * 0.2, [(0.05, '#4d0f07'), (0.4, '#7c1c0c'), (0.65, '#982f12'), (0.9, '#b9561f'), (1.1, '#d98f48')])
    s = mx(s, '#3f1608', spots(Q, 0.0034, 0.0006, 27, 0.6, 0.7, 0.3) * 0.6); s = mx(s, '#dba564', spots(Q, 0.0040, 0.0007, 28, 0.5, 0.7, 0.2) * 0.35); c = mx(s, left, b1 * (1 - b2)); c = mx(c, right, b2); c = mx(c, '#dba05c', b2 * ss(np.abs(x - 0.0068 - 0.0012 * np.sin(av * 2)), 0.0026, 0.0004) * 0.5 * ss(wrk, -0.6, 0.1)); c = mx(c, '#3a0f07', lip ** 1.5 * 0.85 * ss(noise(Q, 0.006, 19, 2), -0.5, 0.2)); c = mx(c, '#2b0d07', ss(noise(Q, 0.0034, 20, 3) + 0.55 * noise(Q, 0.012, 26, 2) + 0.35 * ss(np.sin(av), 0.2, 1.0), 0.66, 0.84) * any_ * 0.8); c = mx(c, '#f0c384', blis * any_ * 0.16); coat(o, c, 0.60 + 0.22 * any_)


@thing('sausageroll', tex=256, tris=1100, ref='sausageroll', view=(-42, 26), cage=0.003)
def sausageroll():
    # rows of rings along it, each a rounded loaf; at the -x end they turn in: the pastry's layers, a gap, the sausagemeat
    end = [(-5.55, 1.0), (-5.85, 0.985), (-5.98, 0.95), (-6.0, 0.90), (-5.97, 0.80), (-5.90, 0.72), (-5.70, 0.675), (-5.35, 0.65), (-5.30, 0.62), (-5.55, 0.585), (-5.74, 0.52), (-5.80, 0.40), (-5.84, 0.2), (-5.85, 0.0)][::-1]; body = [(x, 1.0) for x in np.linspace(-5.4, 5.0, 20)]; shut = [(5.25, 0.985), (5.55, 0.945), (5.78, 0.87), (5.92, 0.76), (5.98, 0.60), (6.0, 0.35), (6.0, 0.0)]
    K = np.array(end + body + shut); L = np.r_[0, np.cumsum(np.hypot(np.diff(K[:, 0]), np.diff(K[:, 1]) * 2.2))]; nv, nu = 640, 400; q = np.linspace(0, L[-1], nv); X, sc = np.interp(q, L, K[:, 0])[:, None] / 100, np.interp(q, L, K[:, 1])[:, None]; sc[0] = sc[-1] = 0; inn = np.interp(q, [0, L[7], L[8], L[-1]], [0, 0, 1, 1]); lay = ((q > L[7]) & (q < L[13]))[:, None] * 1.0
    a = np.linspace(0, TAU, nu, endpoint=False)[None]; ca, sa = np.cos(a), np.sin(a); e = np.where(sa < 0, 2.7, 2.15); rr = (np.abs(ca / 0.0247) ** e + np.abs(sa / np.where(sa < 0, 0.0180, 0.0262)) ** e) ** (-1 / e); wob = 1 + 0.018 * np.sin(X * 130) * (sc > 0.98); k = np.where(sc < 0.66, sc * 1.0, sc); drop = -0.0030 * ss(sc, 0.80, 0.60) * (X < 0); P = np.stack([X * np.ones_like(a), ca * rr * k * wob, sa * rr * k + drop + 0.0180], -1)
    o = rings('roll', P, painted()); G = lambda v: np.r_[v[:1], v[nu:-nu], v[-1:]]; P0 = pts(o); x, y, z = P0.T; S = G(np.repeat(sc.ravel(), nu)); lay = G(np.repeat(lay.ravel(), nu)); meat = G(np.repeat((q < L[6]) * 1.0, nu)) if False else ss(S, 0.635, 0.60) * (x < -0.04); outside = 1 - lay * ss(S, 0.985, 0.93) - meat; outside = np.clip(outside, 0, 1)
    # seven slashes slanting over the top, the pastry puffed up between them and parted in its layers
    pitch = 0.0162; f = (x + y * 0.50 + (z - 0.045) * 0.42 + 0.004 * noise(P0, 0.03, 2, 2) + 0.003) / -pitch; fr = f - np.floor(f); num = np.floor(f); top = ss(z, 0.0170, 0.0270) * outside * ss(np.abs(x), 0.0600, 0.0520); g = np.random.default_rng(5).random(60)[(num.astype(int) + 30) % 60]
    wide = 0.05 + 0.27 * top * (0.7 + 0.5 * g); pf = ss(fr, 0.0, 0.04) * (0.45 + 0.55 * np.sin(np.clip(fr / 0.8, 0, 1) * math.pi) ** 0.6); into = np.clip((fr - (1 - wide)) / wide, 0, 1); gap = (into > 0) * top; gap = ss(into, 0.0, 0.12) * top; deep = ss(into, 0.80, 0.95) * top; long = np.c_[x * 0.16, y, z]; fine = noise(np.c_[x * 0.22, y, z], 0.0016, 4, 3); flake = noise(long, 0.0042, 5, 3)
    rad = np.hypot(y, z - 0.018); layers = np.sin(rad * 2900 + noise(P0, 0.01, 6, 2) * 3.5 + np.arctan2(z - 0.018, y) * 1.0); inlay = lay * ss(S, 0.99, 0.95) * ss(S, 0.62, 0.68)
    h = top * (pf * 0.0028 - 0.0006) - gap * (0.0006 + 0.0026 * into) - deep * 0.0009 + gap * np.sin(into * 15) * 0.00035 + outside * (flake * 0.0008 + fine * 0.00025 + noise(P0, 0.012, 7, 2) * 0.0009) + inlay * layers * 0.0010 + meat * (noise(P0, 0.0042, 8, 3) * 0.0016 + noise(P0, 0.0016, 9, 2) * 0.0005) - outside * ss(z, 0.0050, 0.0025) * ss(flake, 0.2, -0.5) * 0.0012; puff(o, lambda p, n: h)
    c = tint(n01(P0, 0.018, 10, 3) * 0.6 + flake * 0.25 + fine * 0.12 + 0.18, [(0.05, '#c17f2e'), (0.35, '#dc9f4a'), (0.65, '#ebbd74'), (1, '#f5dba6')]); hi = outside * ss(z + noise(P0, 0.014, 11, 2) * 0.009, 0.021, 0.043) * (0.35 + 0.65 * pf); br = np.clip(hi * (0.30 + 0.95 * n01(P0, 0.011, 12, 3)) + hi * (g - 0.5) * 0.35, 0, 1); c = mx(c, tint(br, [(0, '#e0a04a'), (0.4, '#c5701f'), (0.7, '#a34a0f'), (1, '#6f2608')]), ss(br, 0.08, 0.5) * 0.95)
    cutc = tint(0.5 + 0.5 * np.sin(into * 15 + noise(P0, 0.008, 13, 2) * 2.5), [(0, '#d09c4e'), (1, '#efd49c')]); c = mx(c, cutc, ss(gap, 0.1, 0.6) * 0.92); c = mx(c, '#8a5420', deep * 0.75); c = mx(c, tint(layers * 0.5 + 0.5, [(0, '#cf9f58'), (0.6, '#eed29a'), (1, '#f8e8c0')]), inlay); c = mx(c, '#b87430', outside * ss(z, 0.0065, 0.0015) * 0.45)
    mt = tint(n01(P0, 0.0040, 14, 4), [(0.1, '#5c3022'), (0.45, '#94604a'), (0.8, '#b98a70')]); mt = mx(mt, '#6e1f12', ss(z + noise(P0, 0.006, 15, 2) * 0.004, 0.0225, 0.030) * 0.75); c = mx(c, mt, meat); c = mx(c, '#3b1a10', ss(np.abs(S - 0.635), 0.022, 0.006) * (x < -0.04) * 0.75); coat(o, c, outside * 0.62 * (1 - np.clip(gap, 0, 1) * 0.7) + 0.12 + meat * 0.35)


# ------------------------------------------------------------------ the pudding
def vein(U, V, y0, slope, w): return np.exp(-((V - y0 - slope * U) / w) ** 2)
def holly(name, at, along, face, L, W, seed):
    """a holly leaf from `at` out along `along`, its shiny side to `face`: prickles down both edges, a bit of a trough, curling back at the tip"""
    n = 700; Y, X = np.mgrid[0:n, 0:n] / (n - 1.0); v, u = 1 - Y, X * 2 - 1; q = np.c_[(u * W).ravel(), (v * L).ravel(), np.full(n * n, seed * 0.1)]; big, fine = noise(q, 0.010, 3, 3).reshape(n, n), noise(q, 0.0022, 5, 2).reshape(n, n); au = np.abs(u); mid = np.exp(-(u / (0.075 - 0.045 * v)) ** 2); lat = np.zeros((n, n))
    for k, y0 in enumerate((0.03, 0.15, 0.29, 0.44, 0.59, 0.74)): lat = np.maximum(lat, vein(au ** 0.9, v, y0, 0.15, 0.0075) * ss(au, 1.05, 0.5))
    c = tint(big * 0.5 + 0.5 + fine * 0.1, [(0.1, '#26561a'), (0.5, '#386f22'), (0.9, '#4f8a2f')]); c = mx(c, '#86b06a', lat * 0.55); c = mx(c, '#c3d79a', mid * 0.95); c = mx(c, '#b7c68a', ss(au, 0.955, 0.99) * 0.75); pic = picture(name, c, np.clip(0.5 - mid * 0.35 - lat * 0.2 + big * 0.12 + ss(au, 0.93, 1) * 0.2, 0, 1)); m = sheetmat(name, pic, 0.68, 0.0011)
    rows = [(0.0, 0.05), (0.035, 0.10)]
    for v0, w in ((0.17, 0.80), (0.345, 1.0), (0.52, 0.98), (0.69, 0.78), (0.84, 0.52)): rows += [(v0 - 0.055, w * 0.62), (v0 - 0.008, w * 0.80), (v0 + 0.018, w), (v0 + 0.030, w * 0.66)]
    rows += [(0.93, 0.13), (1.0, 0.0)]; g = random.Random(seed); wob = [g.uniform(0.9, 1.1) for _ in rows]; al, fa = Vector(along).normalized(), Vector(face); fa = (fa - al * fa.dot(al)).normalized(); si = al.cross(fa); V, F, UV = [], [], []; A = (-1, -0.55, 0, 0.55, 1)
    for j, (v0, w) in enumerate(rows):
        for x in A: y = w * x * W * wob[j]; lift = abs(x) ** 1.4 * w * W * 0.30 + math.sin(v0 * 15 + seed + (2 if x > 0 else 0)) * abs(x) * W * 0.07 - 0.16 * L * v0 ** 2; V.append(Vector(at) + al * (v0 * L) + si * y + fa * lift)
    for j in range(len(rows) - 1):
        for i in range(4): a = j * 5 + i; F.append((a, a + 5, a + 6, a + 1)); UV += [((A[p % 5] + 1) / 2, rows[p // 5][0]) for p in (a, a + 5, a + 6, a + 1)]
    o = mesh(name, V, F, m, 180, UV)
    if sum((p.normal.dot(fa) for p in o.data.polygons)) < 0: o.data.flip_normals()
    return same(o)


@thing('pudding', tex=384, tris=1300, ref='pudding', view=(0, 8), cage=0.003)
def pudding():
    K = np.array(curve([(0.0, 0.0), (3.0, 0.0), (4.9, 0.02), (5.32, 0.35), (5.50, 1.0), (5.40, 1.9), (5.08, 3.1), (4.62, 4.4), (4.08, 5.5), (3.62, 6.25), (3.12, 6.68), (2.4, 6.86), (1.2, 6.92), (0.0, 6.92)], 16)) / 100; L = np.r_[0, np.cumsum(np.hypot(np.diff(K[:, 0]), np.diff(K[:, 1])))]; nv, nu = 420, 760
    def turned(q, nu): r, z = np.interp(q, L, K[:, 0])[:, None], np.interp(q, L, K[:, 1])[:, None]; a = np.linspace(0, TAU, nu, endpoint=False)[None]; r[-1] = 0; r[0] = 0; return np.stack([np.sin(a) * r, -np.cos(a) * r, z * np.ones_like(a)], -1)
    lo = rings('pud_lo', turned(L[[16 * k for k in (0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13)]], 28), painted()); o = rings('pud', turned(np.linspace(0.0, L[-1], nv), nu), painted(), lo=lo); P = pts(o); puff(o, lambda p, n: noise(p, 0.030, 2, 2) * 0.0016 * ss(p[:, 2], 0.0, 0.006)); P = pts(o); W = P + np.c_[noise(P, 0.006, 3, 2), noise(P, 0.006, 4, 2), noise(P, 0.006, 5, 2)] * 0.0022
    def fruit(gap, r0, seed, keep, vary=0.45):      # (a fruit's middle, its size, and what sort it is: 0..1)
        Q = seeds(W, gap, seed, keep); g = np.random.default_rng(seed + 3); R = r0 * (1 - vary + 2 * vary * g.random(len(Q))); K2 = g.random(len(Q)); st = g.normal(size=(len(Q), 3)); st /= np.linalg.norm(st, axis=1)[:, None]; d, i = near(W, Q, 3); best = np.full(len(W), 9.0); kind = np.zeros(len(W))
        for j in range(3): D = W - Q[i[:, j]]; t = (D * st[i[:, j]]).sum(1); e = np.sqrt(np.maximum((D ** 2).sum(1) - t * t * 0.55, 0)) / R[i[:, j]]; on = e < best; best = np.where(on, e, best); kind = np.where(on, K2[i[:, j]], kind)
        return best, kind
    e1, k1 = fruit(0.0130, 0.0040, 11, 0.42); e2, k2 = fruit(0.0062, 0.0015, 12, 0.42); e1 = e1 + noise(P, 0.0022, 21, 2) * 0.22; f1, f2 = ss(e1, 1.08, 0.80), ss(e2, 1.0, 0.75); dent = f1 * (k1 < 0.20); cur = f1 * (k1 >= 0.20); crumb = noise(P, 0.0034, 6, 4); fine = noise(P, 0.0012, 7, 3); pit = spots(P, 0.0040, 0.0008, 13, 0.6, 0.6, 0.3)
    h = (1 - f1) * (crumb * 0.0010 + fine * 0.0006 - pit * 0.0011) + cur * (0.0005 * np.clip(1 - e1 ** 2, 0, 1) + noise(P, 0.0026, 8, 2) * 0.00055) - dent * (0.0024 * np.clip(1.1 - e1 ** 2, 0, 1) + crumb * 0.0004) - ss(np.abs(e1 - 1.02), 0.12, 0.0) * 0.0006 + f2 * (k2 > 0.4) * 0.0004; puff(o, lambda p, n: h * ss(p[:, 2], 0.0005, 0.003))
    c = tint(n01(P, 0.010, 14, 4) * 0.7 + crumb * 0.35 + fine * 0.1 + 0.1, [(0.0, '#43210c'), (0.3, '#693811'), (0.55, '#885018'), (0.8, '#a66a25'), (1, '#bf8a3a')]); c = mx(c, '#472313', ss(noise(P, 0.018, 15, 3), 0.0, 0.6) * 0.55); c = mx(c, '#c08a38', spots(P, 0.0026, 0.00055, 19, 0.6, 0.7, 0.3) * 0.55); c = mx(c, '#35180b', pit * 0.75)
    c = mx(c, tint(n01(P, 0.003, 16, 3), [(0.1, '#170d0b'), (0.5, '#2a1815'), (0.95, '#4a3029')]), cur * (0.68 + 0.27 * n01(P, 0.006, 18, 2))); c = mx(c, '#241008', dent * 0.80); c = mx(c, tint(k2, [(0, '#c98a33'), (0.18, '#b06f25'), (0.22, '#2e1812'), (0.8, '#22120e'), (1, '#5b2a18')]), f2 * (1 - f1) * 0.70); coat(o, c, 0.42 + 0.08 * cur + 0.12 * ss(noise(P, 0.02, 17, 2), 0, 0.5))
    T = 0.0690; holly('holly1', (-0.0035, -0.002, T + 0.001), (-0.74, 0.02, 0.67), (0.05, -0.93, 0.36), 0.0580, 0.0185, 1); holly('holly2', (0.0035, 0.000, T + 0.001), (0.66, 0.05, 0.75), (-0.05, -0.95, 0.30), 0.0515, 0.0178, 2)
    red = mat('berry', make=lambda n: dict(col=n.ramp(n.noise(0.006, 2), [(0.3, '#c9130c'), (0.7, '#e8301a')]), gloss=0.72)); dk = mat('berryeye', '#2a100a', 0.2)
    for i, (x, y, zz, rr) in enumerate(((-0.0020, -0.0050, 0.0122, 0.0047), (-0.0062, -0.0120, 0.0046, 0.0047), (0.0062, -0.0115, 0.0044, 0.0048))): b = ball('berry%d' % i, rr, red, (x, y, T + zz), sub=5, lo=2); e = Vector((0.25 - i * 0.2, -0.9, 0.35)).normalized(); onto(ball('eye%d' % i, rr * 0.17, dk, Vector((x, y, T + zz)) + e * rr * 0.97, sub=2))
    for i, (x, y) in enumerate(((-0.0062, -0.0120), (0.0062, -0.0115), (-0.002, -0.005))): tube('st%d' % i, [(x, y + 0.002, T + 0.004), (x * 0.6, y * 0.4, T + 0.002), (0, 0.001, T - 0.001)], 0.0006, mat('twig', '#5a6b2c', 0.2), 8, 3, lon=1)


# ------------------------------------------------------------------ the slice of chocolate cake
def curl(name, L, r0, r1, turn, m, at, r, bow=0.0, start=0.0, nu=3, nv=10):
    """a shaving: a sheet L long rolled up from r0 to r1, `turn` degrees of it"""
    V, F, UV = [], [], []
    for j in range(nv + 1):
        t = j / nv; g = math.radians(start + turn * t); rr = r0 + (r1 - r0) * t
        for i in range(nu + 1): s = i / nu - 0.5; k = rr * (1 + 0.10 * math.sin(i * 2.1 + j * 0.9)); V.append((s * L * (1 - 0.18 * t * (i % 2)), math.cos(g) * k + bow * s * s * 4, math.sin(g) * k))
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; F.append((a, a + 1, a + nu + 2, a + nu + 1)); UV += [(p % (nu + 1) / nu, p // (nu + 1) / nv) for p in (a, a + 1, a + nu + 2, a + nu + 1)]
    return same(place(mesh(name, V, F, m, 180, UV), at, r))


@thing('cake', tex=384, tris=2300, ref='cake', view=(-16, 24), cage=0.0035)
def cake():
    H = 0.070; Tp = np.array([-0.055, -0.030]); A = 0.110; ang = math.radians(37); pl = 0.0062      # its sharp end to the left, one cut side to the front, the iced outside to the right
    O = [Tp + (0.0015, 0.0035), Tp + (0.0008, 0.0012), Tp + (0.0040, 0.0)]; O += [Tp + (x, 0) for x in np.linspace(0.01, A - 0.006, 24)]; O += [Tp + (A * math.cos(t), A * math.sin(t)) for t in np.linspace(0.022, ang - 0.022, 16)]; O += [Tp + (math.cos(ang) * d, math.sin(ang) * d) for d in np.linspace(A - 0.006, 0.006, 24)]; O = np.array(O + O[:1]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(O, axis=0).T))]; nu, nv = 760, 420; u = np.linspace(0, d[-1], nu, endpoint=False); O = np.stack([np.interp(u, d, O[:, i]) for i in (0, 1)], -1); cen = np.array([0.014, -0.004])
    row = np.array([(0, 0), (1, 0), (1, 0.001), (1, H - 0.004), (0.992, H - 0.0014), (0.97, H - 0.0002), (0.9, H), (0, H)]); dl = np.r_[0, np.cumsum(np.hypot(np.diff(row[:, 0]) * 0.04 * [0.15, 1, 1, 1, 1, 1, 1], np.diff(row[:, 1])))]; q = np.linspace(0, dl[-1], nv); s, z = np.interp(q, dl, row[:, 0])[:, None, None], np.interp(q, dl, row[:, 1])[:, None]; XY = cen + (O[None] - cen) * s; o = rings('slice', np.concatenate([XY, np.broadcast_to(z[..., None], (nv, nu, 1))], -1), painted(texel=1.25)); P = pts(o); x, y, zz = P.T; rad = np.hypot(x - Tp[0], y - Tp[1])
    ns, n2 = noise(P, 0.012, 3, 3), noise(P, 0.004, 4, 3); topz = 0.0565 + ns * 0.0016 + n2 * 0.0008; ice = np.maximum(ss(zz, topz - 0.0006, topz + 0.0006), ss(rad + ns * 0.0015 + n2 * 0.001, A - 0.0068, A - 0.0056)); mid = ss(np.abs(zz - 0.0300 - ns * 0.0014 - (x - 0.0) * 0.035), 0.0042 + n2 * 0.0009, 0.0032 + n2 * 0.0009); cream = np.maximum(ice, mid); sp = 1 - cream; flat = ss(zz, H - 0.0032, H - 0.0008)
    crumb = noise(P, 0.0026, 5, 4); pore = np.maximum(spots(P, 0.0019, 0.00075, 6, 0.8, 0.7, 0.2), spots(P, 0.0050, 0.0015, 7, 0.45, 0.6, 0.2) * 0.9); drag = noise(np.c_[x * 0.12, y * 0.12, zz], 0.0018, 8, 3); swirl = np.sin((y * 0.9 + x * 0.35 + noise(P, 0.03, 9, 2) * 0.012) * 330); hole = spots(P, 0.009, 0.0008, 10, 0.5, 0.6, 0.2)
    h = sp * (-0.0010 + crumb * 0.0017 - pore * 0.0017 + noise(P, 0.0065, 17, 2) * 0.0009) + cream * (1 - flat) * (drag * 0.0005 + ns * 0.0007 - hole * 0.0008) + flat * (swirl * 0.0006 + noise(P, 0.010, 11, 2) * 0.0009) + mid * (1 - ice) * noise(P, 0.0035, 12, 3) * 0.0008 + ice * (1 - flat) * ss(np.abs(zz - topz), 0.002, 0.0) * 0.0007; puff(o, lambda p, n: h * ss(zz, 0, 0.001))
    c = tint(n01(P, 0.0022, 13, 4) * 0.8 + crumb * 0.25, [(0.05, '#170705'), (0.4, '#2c110b'), (0.7, '#421c13'), (1, '#5f2f21')]); c = mx(c, '#120503', pore * 0.75); c = mx(c, '#1c0a07', ss(noise(P, 0.02, 14, 2), 0, 0.6) * 0.35); cr = tint(n01(P, 0.012, 15, 3) + drag * 0.25, [(0.1, '#4c2318'), (0.5, '#623225'), (0.95, '#7b4837')]); cr = mx(cr, '#2a0f09', hole * 0.7); c = mx(c, cr, cream); c = mx(c, tint(n01(P, 0.014, 16, 3) + swirl * 0.1, [(0.1, '#3a0f07'), (0.5, '#53180c'), (0.9, '#6e2714')]), flat * 0.95); coat(o, c, 0.08 + cream * 0.32 + flat * 0.22)
    def choc(n): u, v, _ = n.xyz(n.uv()); st = n.noise(0.03, 4, 0.7, at=n.vec(n.mul(u, 0.02), n.mul(v, 0.5), 0)); e = n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)); return dict(col=n.mix(n.ramp(st, [(0.25, '#45231a'), (0.5, '#64402f'), (0.75, '#805945')]), '#a07a62', n.mul(n.map(e, 0.44, 0.5), 0.6)), gloss=0.35, bump=n.bump(st, 0.0008))
    M = mat('choc', make=choc)
    curl('c1', 0.052, 0.0095, 0.0075, 250, M, (0.014, 0.012, H + 0.0070), (0, 4, 8), start=-60, nv=11); curl('c2', 0.011, 0.0135, 0.0105, 400, M, (0.0060, -0.0165, H + 0.0128), (0, -8, 76), start=-95, nu=2, nv=16); curl('c3', 0.050, 0.0140, 0.0120, 105, M, (0.016, -0.0095, H - 0.0095), (0, 0, 4), start=38, nv=5); curl('c4', 0.044, 0.0160, 0.0140, 95, M, (-0.0290, -0.0165, H - 0.0095), (0, 0, 38), start=42, nv=5); curl('c5', 0.040, 0.0170, 0.0190, 75, M, (-0.0130, -0.004, H - 0.0035), (0, -3, -12), start=62, nv=5); curl('c6', 0.030, 0.0060, 0.0048, 280, M, (0.0310, -0.002, H + 0.0042), (0, 0, -24), start=-70, nv=9)
    for q in [o] + [bpy.data.objects['c%d' % i] for i in range(1, 7)]: place(q, (-0.002, 0.002, pl))
    lathe('plate', [(0, 0.0015), (0.044, 0.0015), (0.0455, 0), (0.0500, 0), (0.0515, 0.0020), (0.0640, 0.0062), (0.0820, 0.0150), (0.0850, 0.0170), (0.0848, 0.0180), (0.0815, 0.0170), (0.0640, 0.0086), (0.0560, 0.0066), (0.0500, 0.0060), (0, 0.0060)], mat('china', '#f4f4f1', 0.9, texel=0.55), 128, 32, smooth=70)


# ------------------------------------------------------------------ the turkey on its platter
def chunk(name, at, half, cuts, paint, m, turn, tris, nu=150, nv=100, rough=0.0):
    """a cut-up fruit: an egg with flat cuts through it (each: (which way it faces, how far out)), painted by paint(P, how much each cut shows, how deep in from the skin 0..1)"""
    D = orb(nu, nv, 'z').reshape(-1, 3); R0 = [1 / np.linalg.norm(D / np.array(half), axis=1)]
    for n, d in cuts: n = np.array(n, 'f8') / np.linalg.norm(n); q = D @ n; R0.append(np.where(q > 1e-3, d / np.maximum(q, 1e-3), 1.0))
    K = np.stack(R0) ** -26.0; r = K.sum(0) ** (-1 / 26); P = D * r[:, None]; o = rings(name, P.reshape(nv + 1, nu, 3), m, tris=tris); W = (K / K.sum(0))[1:]; col, gl, h = paint(P, W, np.linalg.norm(P / np.array(half), axis=1)); coat(o, col, gl)
    if h is not None: k = o['round']; h = np.r_[h[:1], h[k:-k], h[-1:]]; puff(o, lambda p, n: h)
    return place(o, at, turn)


@thing('turkey', tex=512, tris=4400, ref='turkey', view=(4, 9), cage=0.005)
def turkey():
    pz = 0.012      # (what it stands on)
    def bird(P):
        q = P.copy(); q[:, 1] = -np.abs(q[:, 1]); mir = lambda D: D      # (both sides the same, near enough: knocked about after)
        body = S.egg(q, (-0.018, 0, 0.070 + pz), (0.104, 0.078, 0.070), (0, -4, 0)); breast = S.egg(q, (-0.024, -0.022, 0.088 + pz), (0.080, 0.050, 0.051), (0, 6, 8)); neck = S.egg(q, (-0.096, 0, 0.044 + pz), (0.026, 0.054, 0.043)); bird = S.join(0.024, body, breast, neck)
        bird = S.cut(0.012, bird, S.egg(q, (0.100, 0, 0.088 + pz), (0.052, 0.027, 0.040))); bird = S.join(0.0055, bird, thigh(q)); leg = S.join(0.008, S.rod(q, (0.108, -0.040, 0.050 + pz), (0.074, -0.028, 0.093 + pz), 0.024, 0.0155), S.path(P, [(0.066, -0.030, 0.092 + pz), (0.092, -0.022, 0.107 + pz), (0.110, -0.019, 0.112 + pz)], [0.0165, 0.0085, 0.0070]), S.path(P, [(0.060, 0.028, 0.098 + pz), (0.088, 0.017, 0.121 + pz), (0.105, 0.012, 0.133 + pz)], [0.0165, 0.0085, 0.0070])); bird = S.join(0.011, bird, leg)
        for e, u in (((0.112, -0.019, 0.112 + pz), (0.1, 1, -0.5)), ((0.107, 0.012, 0.1345 + pz), (0.1, 1, -0.3))): u = np.array(u) / np.linalg.norm(u) * 0.0055; bird = S.join(0.005, bird, S.ball(P, np.array(e) + u, 0.0080), S.ball(P, np.array(e) - u, 0.0076))
        arm, tip = wings(q); return np.maximum(S.join(0.0030, S.join(0.007, bird, arm), tip), (pz - 0.0015) - P[:, 2])
    thigh = lambda q: S.egg(q, (0.050, -0.050, 0.062 + pz), (0.074, 0.040, 0.055), (0, 24, 5))
    wings = lambda q: (S.path(q, [(-0.040, -0.066, 0.070 + pz), (-0.082, -0.066, 0.040 + pz), (-0.080, -0.071, 0.030 + pz), (-0.022, -0.091, 0.019 + pz)], [0.012, 0.0175, 0.0180, 0.0130]), S.join(0.006, S.egg(q, (-0.062, -0.0825, 0.066 + pz), (0.0165, 0.0085, 0.036), (6, 25, 8)), S.path(q, [(-0.050, -0.0845, 0.084 + pz), (-0.034, -0.0805, 0.117 + pz)], [0.0085, 0.0024])))
    o = sdf('bird', bird, (-0.135, -0.112, 0.004), (0.135, 0.112, 0.162), painted('skin', grain=(0.0022, 0.0004), texel=1.15), res=170, tris=1520); P = pts(o); n1 = noise(P, 0.022, 2, 3); puff(o, lambda p, n: noise(p, 0.040, 1, 2) * 0.0026 + n1 * 0.0010 + noise(p, 0.0060, 3, 3) * 0.0006); x, y, z = P.T; q = np.c_[x, -np.abs(y), z]; N3 = normals(o)
    shin = ss(x + n1 * 0.004, 0.0790, 0.0850) * ss(z, 0.106, 0.112) * ss(np.minimum(S.rod(P, (0.066, -0.030, 0.092 + pz), (0.114, -0.019, 0.113 + pz), 0.019, 0.017), S.rod(P, (0.060, 0.028, 0.098 + pz), (0.110, 0.012, 0.136 + pz), 0.019, 0.017)), 0.002, 0.0); wing = ss(np.minimum(*wings(q)), 0.0035, 0.0002)
    t = n01(P, 0.030, 4, 5) * 0.80 + n01(P, 0.0055, 5, 3) * 0.25 - ss(N3[:, 2], 0.2, 1.0) * 0.16 + ss(z, 0.075, 0.02) * 0.16; c = tint(t, [(0.1, '#7c2b06'), (0.32, '#a3470c'), (0.52, '#c06415'), (0.72, '#d37f26'), (0.95, '#e09c48')])
    c = mx(c, '#8f3a10', ss(noise(P, 0.026, 6, 3) + ss(N3[:, 2], 0.3, 1) * 0.35 - 0.10, 0.22, 0.62) * 0.55); c = mx(c, tint(n01(P, 0.010, 7, 3) + ss(z, 0.06, 0.12) * -0.25, [(0.1, '#74300c'), (0.5, '#a5571e'), (0.95, '#cb8a44')]), wing * 0.75); c = mx(c, '#54200a', wing * ss(np.abs(N3[:, 1]), 0.75, 0.35) * 0.55)
    th = thigh(q); on = ss(th, 0.004, 0.0) * (1 - wing) * (1 - shin); c = mx(c, '#dc9a4c', on * ss(noise(P, 0.028, 12, 3) + ss(z, 0.115, 0.05) * 0.4, -0.25, 0.4) * 0.45); c = mx(c, '#5a2107', ss(np.abs(th - 0.0030), 0.0050, 0.0) * ss(x, 0.075, 0.03) * 0.55); c = mx(c, '#5f2408', ss(np.abs(wings(q)[1] - 0.0015), 0.0022, 0.0) * 0.5)
    st = noise(np.c_[x * 0.4 + z * 0.3, y, z], 0.005, 8, 3); c = mx(c, tint(st * 0.6 + 0.5 - ss(x, 0.104, 0.112) * 0.15, [(0.1, '#4c1d0a'), (0.45, '#803a18'), (0.75, '#a8642f'), (1, '#cf9c66')]), shin * 0.9); c = mx(c, '#d9b080', ss(x + n1 * 0.003, 0.1035, 0.1085) * shin * 0.75); c = mx(c, '#6b2f0e', spots(P, 0.0065, 0.0009, 9, 0.5, 0.6, 0.4) * 0.55); c = mx(c, '#3f1807', ss(z, pz + 0.006, pz + 0.001) * 0.6); coat(o, c, 0.60 - shin * 0.2)
    # stuffing, at the leg end
    def stuff(name, at, half, seed, tris):
        D = orb(200, 120, 'z').reshape(-1, 3); P = D * np.array(half); e, num = cells(P + noise(P, 0.006, seed, 2)[:, None] * 0.003, 0.0115, seed); h = ss(e, 0, 0.004) * 0.0026 + (num - 0.5) * 0.0062 + noise(P, 0.0060, seed + 5, 3) * 0.0030 + noise(P, 0.0028, seed + 1, 3) * 0.0014; o = rings(name, (P + D * h[:, None]).reshape(121, 200, 3), painted(), tris=tris)
        c = tint(num * 0.6 + n01(P, 0.004, seed + 2, 3) * 0.5, [(0.1, '#8f5a22'), (0.35, '#bf8d47'), (0.7, '#dcbb7d'), (1, '#eedcae')]); c = mx(c, '#7a4a1c', ss(e, 0.0012, 0.0) * 0.55); c = mx(c, '#5f6e2c', spots(P, 0.007, 0.0012, seed + 3, 0.6, 0.6, 0.3) * 0.75); c = mx(c, '#6b3a18', spots(P, 0.008, 0.0016, seed + 4, 0.45, 0.6, 0.3) * 0.7); coat(o, c, 0.15); return place(o, at)
    stuff('stuff1', (0.066, 0.0, 0.128 + pz), (0.024, 0.021, 0.019), 11, 140); stuff('stuff2', (0.092, 0.0, 0.092 + pz), (0.030, 0.027, 0.022), 21, 150)
    # the platter
    lathe('platter', [(0, 0.0030), (0.098, 0.0030), (0.100, 0.0), (0.110, 0.0), (0.1130, 0.0040), (0.142, 0.0115), (0.165, 0.0235), (0.1795, 0.0316), (0.1800, 0.0332), (0.1780, 0.0338), (0.163, 0.0265), (0.146, 0.0170), (0.128, 0.0130), (0, 0.0120)], mat('china', '#f5f5f3', 0.92, texel=0.55), 160, 32, smooth=70, squash=(1, 0.13 / 0.18))
    # lemons and apples round it: (angle round the oval, 0 at the front), each looking outwards
    def on(a, k=1.0, up=0.0): a = math.radians(a); d = 0.133 * k; return (math.sin(a) * d, -math.cos(a) * d * 0.735, 0.0150 + (k - 0.93) * 0.05 + up)
    def lem(P, W, dep):
        n2 = noise(P, 0.0035, 3, 2); face = np.clip(W.sum(0), 0, 1); a = np.arctan2(P[:, 2] + 0.004, P[:, 0]) / math.pi * 5; mem = ss(np.abs(a - np.round(a)), 0.09, 0.02) * ss(dep, 0.05, 0.3); flesh = tint(n01(np.c_[P[:, 0], P[:, 1] * 0.5, P[:, 2]], 0.003, 4, 3), [(0.1, '#dcb832'), (0.5, '#efd75e'), (0.95, '#f8eb9a')]); flesh = mx(flesh, '#fbf3c4', mem * 0.8); flesh = mx(flesh, '#fbf5d8', ss(dep, 0.83, 0.88)); flesh = mx(flesh, '#f0c21a', ss(dep, 0.945, 0.965)); return mx(np.tile(C('#f0bf12'), (len(P), 1)), flesh, ss(face, 0.35, 0.65)), 0.55, face * n2 * 0.0005 - spots(P, 0.0016, 0.0006, 5, 1, 0.3, 0.1) * (1 - face) * 0.0002
    def app(P, W, dep):
        face = np.clip(W.sum(0), 0, 1); r = np.hypot(P[:, 0], P[:, 2] * 1.05); th = np.arctan2(P[:, 2], P[:, 0]); n2 = noise(P, 0.006, 6, 3); core = 0.0058 * (1 + 0.38 * np.cos(th * 5 + 0.5)); fl = tint(dep + n2 * 0.25, [(0.2, '#c98f4c'), (0.5, '#e2b877'), (0.78, '#e9c88c'), (0.95, '#a8622a')]); fl = mx(fl, '#7b451c', ss(np.abs(r - core * 1.15), 0.0011, 0.0002) * 0.8); fl = mx(fl, '#a86c34', ss(r, core * 1.0, core * 0.8) * 0.75)
        for sx, sz in ((-0.0024, 0.0018), (0.0024, 0.0016), (0.0004, -0.0028)): fl = mx(fl, '#2b1409', ss(((P[:, 0] - sx) / 0.0011) ** 2 + ((P[:, 2] - sz) / 0.0021) ** 2, 1.2, 0.7))
        skin = tint(n01(P, 0.012, 7, 3), [(0.1, '#8a4a1b'), (0.5, '#b8742f'), (0.95, '#d39b50')]); return mx(skin, fl, ss(face, 0.35, 0.65)), 0.42, n2 * 0.0004 - face * ss(r, core, core * 0.7) * 0.0012
    M = painted()
    for i, (a, k, sp) in enumerate(((-36, 1.0, -30), (-19, 1.02, 24), (152, 0.98, -20), (170, 1.0, 25))): p = on(a, k * 1.04, 0.0205); chunk('lemon%d' % i, p, (0.0205, 0.0165, 0.0165), [((sp * 0.004, -0.86, 0.50), 0.0030), ((0, 0.62, 0.78), 0.0050)], lem, M, (0, 0, a + (0 if abs(a) < 90 else 0) + sp * 0.3), 70)
    for i, (a, k, tilt) in enumerate(((20.5, 1.0, -8), (41, 1.04, 6), (-78, 1.0, 10), (74, 1.02, -5), (205, 1.0, 8), (-140, 1.02, -8))): chunk('apple%d' % i, on(a, k * 1.05, 0.0235), (0.0225, 0.0200, 0.0205), [((0, -0.97, 0.24), 0.0045)], app, M, (0, tilt, a), 82)
    # sage: soft grey-green leaves; thyme: sprigs of tiny ones
    n = 256; Y, X = np.mgrid[0:n, 0:n] / (n - 1.0); u, v = X * 2 - 1, 1 - Y; Q = np.c_[X.ravel() * 0.02, Y.ravel() * 0.05, np.zeros(n * n)]; bl, _ = cells(Q, 0.0026, 3); bl = ss(bl, 0, 0.0010).reshape(n, n); au = np.abs(u); lat = np.max([vein(au, v, y0, 0.16, 0.012) for y0 in np.linspace(0.02, 0.8, 8)], 0); md = np.exp(-(u / 0.07) ** 2); c = tint(noise(Q, 0.010, 4, 3).reshape(n, n) * 0.6 + 0.5, [(0.1, '#6b8653'), (0.5, '#89a36e'), (0.9, '#a9bf8e')]); c = mx(c, '#a9bb88', np.maximum(md, lat * 0.6) * 0.75); c = mx(c, '#4c6638', (1 - bl) * 0.35); SG = sheetmat('sage', picture('sage', c, np.clip(0.3 + bl * 0.4 - np.maximum(md, lat) * 0.3, 0, 1)), 0.25, 0.0009)
    def leaf(name, at, yaw, L, W, droop, m, roll=0.0, rows=5):
        V, F, UV = [], [], []
        for j in range(rows + 1):
            t = j / rows; w = W * (math.sin(math.pi * min(1, 0.10 + t * 0.88)) ** 0.7) * (0.75 + 0.25 * t) if j < rows else W * 0.12
            for i, x in enumerate((-1, 0, 1)): V.append((x * w, -t * L, math.sin(t * 2.6) * L * droop + abs(x) * w * 0.35))
        for j in range(rows):
            for i in range(2): a = j * 3 + i; F.append((a, a + 1, a + 4, a + 3)[::-1]); UV += [((p % 3) / 2, p // 3 / rows) for p in (a, a + 1, a + 4, a + 3)[::-1]]
        o = mesh(name, V, F, m, 180, UV)
        if o.data.polygons[0].normal.z < 0: o.data.flip_normals()
        return same(place(o, at, (0, roll, yaw)))
    for i, (a, k, yw, L, W, dr) in enumerate(((-4, 1.10, 74, 0.056, 0.0125, 0.10), (3, 0.98, -62, 0.050, 0.0130, 0.34), (9, 1.12, -84, 0.050, 0.0120, 0.12), (7, 0.92, 60, 0.046, 0.0125, 0.42), (-60, 1.10, -100, 0.052, 0.0120, 0.12), (-52, 1.04, -60, 0.046, 0.0115, 0.10), (56, 1.12, 100, 0.044, 0.0115, 0.14), (118, 1.08, 200, 0.050, 0.0120, 0.12), (128, 1.0, 140, 0.046, 0.0115, 0.25), (186, 1.08, 262, 0.054, 0.0125, 0.12), (190, 0.94, 120, 0.046, 0.0120, 0.35), (-112, 1.08, -200, 0.050, 0.0120, 0.12))): leaf('sage%d' % i, on(a, k, 0.0115 + 0.0020 * (i % 3)), yw, L, W, dr, SG)
    TH = mat('thyme', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#2f4a1c'), (0.5, '#4a6a2a'), (0.72, '#6f8b45')]), gloss=0.2)); ST = mat('thymestalk', '#5d5a2c', 0.2)
    def sprig(name, at, yaw, L, rise, seed):
        g = random.Random(seed); C0 = [Vector((math.sin(t * 2.2 + seed) * L * 0.07, -t * L, math.sin(t * 2.0) * rise)) for t in np.linspace(0, 1, 9)]; V, F = [], []
        for i in range(0, 8): a, b = C0[i], C0[i + 1]; k = len(V); w = 0.0007; V += [a + Vector((-w, 0, 0)), a + Vector((w, 0, 0)), b + Vector((w, 0, 0)), b + Vector((-w, 0, 0))]; F.append((k, k + 1, k + 2, k + 3))
        nl = 26
        for i in range(nl):
            t = 0.12 + 0.88 * i / (nl - 1); p = C0[min(7, int(t * 8))].lerp(C0[min(8, int(t * 8) + 1)], t * 8 % 1 if t < 1 else 1); s = 1 if i % 2 else -1; l = g.uniform(0.0048, 0.0078) * (1.1 - t * 0.35); d = Vector((s * g.uniform(0.6, 1), -g.uniform(0.1, 0.8), g.uniform(-0.1, 0.8))).normalized(); w = d.cross(Vector((0, 0, 1))).normalized() * l * 0.27; k = len(V); V += [p, p + d * l * 0.5 + w, p + d * l, p + d * l * 0.5 - w]; F.append((k, k + 1, k + 2, k + 3))
        o = mesh(name, V, F, TH, None)
        for f in o.data.polygons:
            if f.normal.z < 0: f.flip()
        o.data.update(); return same(place(o, at, (0, 0, yaw)))
    for i, (a, k, yw, L, r) in enumerate(((-12, 1.06, 60, 0.058, 0.014), (-10, 0.94, 50, 0.056, 0.030), (-8, 1.0, 85, 0.060, 0.022), (15, 1.02, -70, 0.056, 0.016), (-48, 1.12, -72, 0.058, 0.012), (52, 1.10, 74, 0.060, 0.012), (56, 1.04, 98, 0.058, 0.020), (64, 1.12, 112, 0.054, 0.010), (138, 1.02, 230, 0.060, 0.016), (178, 1.0, 262, 0.060, 0.020), (184, 1.06, 100, 0.056, 0.014), (-125, 1.04, -215, 0.060, 0.016), (-88, 1.10, -180, 0.050, 0.012))): sprig('thyme%d' % i, on(a, k, 0.011), yw, L, r, i)


if __name__ == '__main__': make()
