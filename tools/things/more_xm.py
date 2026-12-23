# THE CHRISTMAS TABLES, laid (both houses): the turkey on the island, the Asda bag, the places (plates, napkins, cutlery, paper hats, cards, glasses), the
# dishes down the middle, the puddings, what's in the ovens, the microwave and the fridges.      python more_xm.py [-q] xm-turkey xm-asda ...
# (natural things are painted by the point, as in dinner.py; always name the ones you want: importing dinner.py brings its own list with it)
from base import *
from dinner import *
import dinner

both, sandy, tewk = 'both', 'sandybay', 'tewkes'


# ------------------------------------------------------------------ the kit
def pic(name, w, h, body, gloss=0.6, texel=1.0, bumps=None):
    """a material that's a drawing (svg), stretched over the part's own uv"""
    f = svg(name, w, h, body); return mat(name, make=lambda n: dict(col=n.img(f)[0], gloss=gloss, bump=n.bump(*bumps(n)) if bumps else None), texel=texel)
def clear(name, prof, low, m, lo=16, seg=48):
    """a turned piece of clear glass (the light one's what is drawn)"""
    o = lathe(name, prof, m, seg, None, 60); LOW[o.name] = lathe(name + '_lo', low, m, lo, None, 60); LOW.pop(name + '_lo', None); return o
def turn(name, prof, m, seg=96, lo=24, low=None, squash=None, smooth=60, mats=None, lowmats=None):
    """turned, with its light one's outline given (low)"""
    o = lathe(name, prof, m, seg, None, smooth, mats, squash=squash); LOW[o.name] = lathe(name + '_lo', low or prof, m, lo, None, smooth, lowmats if low else mats, squash=squash); LOW.pop(name + '_lo', None); return o
def polar(name, K, m, nu=120, nv=60, lo=24, wob=None, at=(0, 0, 0), squash=(1, 1)):
    """a plate or dish: K = [(r, z), ...] from its middle out (and under). Its uv: u round it (0.5 at the front), v along K. wob(P): knocks its points about"""
    R, Z = [k[0] for k in K], [k[1] for k in K]; q = np.arange(len(K)) / (len(K) - 1.0)
    def fn(u, v):
        a = u * TAU - math.pi; r, z = np.interp(v, q, R), np.interp(v, q, Z); return np.sin(a) * r * squash[0], -np.cos(a) * r * squash[1], z
    o = grid(name, fn, nu, nv, m, lo=(lo, len(K) - 1), wrap=True, smooth=50); [q.data.flip_normals() for q in (o, LOW[o.name])]; return place(o, at)
def lump(name, at, half, seed, turn_, tris, paint, ncut=0, nu=84, nv=56, m=None, hard=18.0, axis='z'):
    """a lump of food: an egg with ncut flattish sides, painted by paint(P, D, edge, g) -> colour, gloss, height. edge: 0 in the middle of a side, more on the ridge between two"""
    g = np.random.default_rng(seed); D = orb(nu, nv, axis).reshape(-1, 3); H = np.array(half, 'f8'); R0 = [1 / np.linalg.norm(D / H, axis=1)]
    for _ in range(ncut): n = g.normal(size=3); n /= np.linalg.norm(n); d = np.linalg.norm(H * n) * g.uniform(0.62, 0.86); q = D @ n; R0.append(np.where(q > 1e-3, d / np.maximum(q, 1e-3), 1.0))
    K = np.stack(R0) ** -hard; r = K.sum(0) ** (-1 / hard); P = D * r[:, None]; edge = 1 - (K / K.sum(0)).max(0); col, gl, h = paint(P + seed * 0.37, D, edge, g); o = rings(name, (P + D * np.asarray(h).reshape(-1, 1)).reshape(nv + 1, nu, 3), m or painted(), tris=tris); coat(o, col, gl); return place(o, at, turn_)
def potato(P, D, edge, g):
    t = n01(P, 0.013, 1, 4) * 0.75 + n01(P, 0.0035, 2, 3) * 0.3; c = tint(t, [(0.05, '#b06a18'), (0.3, '#d08c2a'), (0.55, '#e5ad48'), (0.8, '#f0c973'), (1, '#f7e0a2')]); crisp = ss(edge + noise(P, 0.009, 3, 3) * 0.22, 0.16, 0.46); c = mx(c, tint(n01(P, 0.004, 5, 3), [(0.1, '#6d3309'), (0.5, '#94500f'), (0.9, '#bd7724')]), crisp * 0.85); c = mx(c, '#3c1c06', spots(P, 0.009, 0.0009, 4, 0.5) * 0.5); c = mx(c, '#3f5a22', spots(P, 0.008, 0.0007, 8, 0.45) * 0.8)
    return c, 0.42 + 0.2 * crisp, noise(P, 0.0050, 6, 3) * 0.0010 + noise(P, 0.0018, 7, 2) * 0.0004 + crisp * 0.0004
def sproutskin(P, D, edge, g):
    z, az = D[:, 2], np.arctan2(D[:, 1], D[:, 0]); n1 = noise(P, 0.009, 1, 3); top = np.full(len(P), -9.0); L = np.zeros(len(P)); E = np.full(len(P), 9.0); A = np.zeros(len(P))
    for i in range(7):      # (each leaf cups the last from below: its rim curves down away from its middle)
        a = i * 2.4 + g.uniform(-0.3, 0.3); da = np.abs((az - a + math.pi) % TAU - math.pi); w = 1.15 - 0.05 * i; rim = 0.98 - 0.13 * i - (da / w) ** 2 * (0.75 - 0.03 * i) + n1 * 0.06; e = rim - z; on = e > 0; L = np.where(on, i, L); E = np.where(on, np.minimum(e, 9), E); A = np.where(on, (az - a + math.pi) % TAU - math.pi, A)
    c = tint(n01(P, 0.012, 2, 3) * 0.7 + (L % 3) * 0.13, [(0.05, '#3f6b1c'), (0.4, '#5b8a2a'), (0.7, '#7da53c'), (1, '#a3c257')]); vein_ = ss(np.abs(np.sin(A * 3.2 + n1 * 0.5)), 0.13, 0.02) * ss(E, 0.02, 0.2); c = mx(c, '#c3d78a', vein_ * 0.6); c = mx(c, '#c9dc86', ss(E, 0.075, 0.0) * 0.7); c = mx(c, '#2f5413', ss(E, 0.0, 0.03) * 0 + ss(np.abs(E + 0.0), 0.02, 0.0) * 0.4); c = mx(c, '#dfe3b4', ss(z, -0.72, -0.95)); c = mx(c, '#e9e6c8', ss(z, -0.93, -0.97)); return c, 0.55, ss(E, 0.12, 0.0) * 0.0009 + vein_ * 0.0003 + n1 * 0.0006 - ss(z, -0.93, -0.97) * 0.001
def chestnut(P, D, edge, g): c = tint(n01(P, 0.007, 1, 3) * 0.8, [(0.1, '#7a4a1e'), (0.5, '#a87238'), (0.9, '#d2a262')]); return c, 0.35, noise(P, 0.004, 2, 3) * 0.0008
def berry(col='#b80f1c'): return lambda P, D, edge, g: (mx(np.tile(C(col), (len(P), 1)), '#6b0810', n01(P, 0.004, 1, 2) * 0.6), 0.75, noise(P, 0.004, 2, 2) * 0.0002)
def pig(name, at, L, r, seed, turn_, tris=72, nu=72, nv=110, m=None):
    """a pig in a blanket: a sausage, bacon wound round it"""
    t = np.linspace(0, math.pi, nv + 1)[:, None]; a = np.linspace(0, TAU, nu, endpoint=False)[None]; X = -np.cos(t) * L / 2; e = L * 0.30; rr = r * np.clip(1 - (np.maximum(np.abs(X) - e, 0) / (L / 2 - e)) ** 2.4, 0, 1) ** (1 / 2.4); P = np.stack([X * np.ones_like(a) + 0, np.cos(a) * rr, np.sin(a) * rr], -1).reshape(-1, 3); x, av = np.repeat(X.ravel(), nu), np.tile(a.ravel(), nv + 1); Cc = np.c_[np.cos(av), np.sin(av)] * r; Q = np.c_[x, Cc] + seed * 0.41
    s = x / L * 2.3 + av / TAU + noise(Q, 0.02, 1, 2) * 0.10; f = s - np.floor(s); in_ = ss(np.abs(x), L * 0.40, L * 0.37); b = ss(f, 0.0, 0.05) * ss(f, 0.80, 0.74) * in_; st = noise(np.c_[f * 0.030, Cc * 0.16 + x[:, None] * 0.05 + seed], 0.0045, 2, 3); lip = ss(np.abs(f - 0.03), 0.06, 0.0) * in_
    c = tint(n01(Q, 0.007, 3, 4), [(0.1, '#7c2f0e'), (0.45, '#a54d1a'), (0.75, '#bf6d2e'), (1, '#d29149')]); bc = tint(st * 0.85 + 0.45, [(0.0, '#5c140a'), (0.35, '#8f2a10'), (0.6, '#b34a1b'), (0.8, '#d98d4c'), (1, '#f0c48c')]); c = mx(c, bc, b); c = mx(c, '#3a1108', ss(noise(Q, 0.006, 4, 3) + ss(np.sin(av), 0.2, 1) * 0.3, 0.5, 0.8) * 0.65); c = mx(c, '#3a0f07', lip * 0.6); h = b * 0.0019 + b * st * 0.0005 + noise(Q, 0.005, 5, 3) * 0.0004; k = np.stack([np.zeros(len(x)), np.cos(av), np.sin(av)], -1); o = rings(name, (P + k * h[:, None]).reshape(nv + 1, nu, 3), m or painted(), tris=tris); coat(o, c, 0.62 + 0.2 * b); return place(o, at, turn_)
HL = [(0, 0.05), (0.10, 0.42), (0.17, 1.0), (0.27, 0.56), (0.42, 1.0), (0.53, 0.56), (0.68, 0.85), (0.79, 0.38), (1.0, 0.0)]
def leaf(name, at, along, face, L, W, m, bow=0.16, cup=0.30, rows=HL):
    """a light holly leaf (or, with other rows, any leaf): 32 triangles"""
    al, fa = Vector(along).normalized(), Vector(face); fa = (fa - al * fa.dot(al)).normalized(); si = al.cross(fa); V, F, UV = [], [], []
    for v0, w in rows:
        for x in (-1, 0, 1): V.append(Vector(at) + al * (v0 * L) + si * (w * x * W) + fa * (abs(x) * w * W * cup - bow * L * v0 ** 2))
    for j in range(len(rows) - 1):
        for i in range(2): a = j * 3 + i; F.append((a, a + 3, a + 4, a + 1)); UV += [((p % 3) / 2 * rows[p // 3][1] + 0.5 * (1 - rows[p // 3][1]), rows[p // 3][0]) for p in (a, a + 3, a + 4, a + 1)]
    return same(mesh(name, V, F, m, 180, UV))
def holm():
    n = 300; Y, X = np.mgrid[0:n, 0:n] / (n - 1.0); v, u = 1 - Y, X * 2 - 1; q = np.c_[X.ravel() * 0.04, Y.ravel() * 0.06, np.zeros(n * n)]; b = noise(q, 0.02, 3, 3).reshape(n, n); mid = np.exp(-(u / 0.07) ** 2); lat = np.max([vein(np.abs(u), v, y0, 0.2, 0.012) for y0 in (0.05, 0.2, 0.36, 0.52, 0.68)], 0); c = tint(b * 0.5 + 0.5, [(0.1, '#1d4d18'), (0.5, '#2c6420'), (0.9, '#43822b')]); c = mx(c, '#8cb46c', lat * 0.45); c = mx(c, '#cfdca0', mid * 0.85); return sheetmat('holm', picture('holm', c, np.clip(0.5 - mid * 0.35 - lat * 0.2, 0, 1)), 0.7, 0.0008)
def herb(name, at, yaw, L, rise, seed, m, nl=18, l0=0.013, wide=0.13, pitch=0.0):
    """a sprig of rosemary: a stalk, needles both sides"""
    g = random.Random(seed); C0 = [Vector((math.sin(t * 2.2 + seed) * L * 0.06, -t * L, math.sin(t * 2.0) * rise)) for t in np.linspace(0, 1, 5)]; V, F = [], []
    for i in range(4): a, b, k, w = C0[i], C0[i + 1], len(V), 0.0011; V += [a + Vector((-w, 0, 0)), a + Vector((w, 0, 0)), b + Vector((w, 0, 0)), b + Vector((-w, 0, 0))]; F.append((k, k + 1, k + 2, k + 3))
    for i in range(nl): t = 0.08 + 0.9 * i / (nl - 1); q = t * 4; p = C0[min(3, int(q))].lerp(C0[min(4, int(q) + 1)], q % 1); s = 1 if i % 2 else -1; l = l0 * g.uniform(0.75, 1.1) * (1.1 - t * 0.4); d = Vector((s * g.uniform(0.6, 1), -g.uniform(0.5, 1.0), g.uniform(-0.1, 0.9))).normalized(); w = d.cross(Vector((0, 0, 1))).normalized() * l * wide; k = len(V); V += [p, p + d * l * 0.5 + w, p + d * l, p + d * l * 0.5 - w]; F.append((k, k + 1, k + 2, k + 3))
    o = mesh(name, V, F, m, None); [f.flip() for f in o.data.polygons if f.normal.z < 0]; o.data.update(); return same(place(o, at, (pitch, 0, yaw)))
ROSE = lambda: mat('rosemary', make=lambda n: dict(col=n.ramp(n.noise(0.010, 3), [(0.3, '#2c4a22'), (0.5, '#476a34'), (0.72, '#7f9a5e')]), gloss=0.25))
STEEL = lambda: mat('steel', '#cfd2d6', 0.86, metal=True)
CHINA = lambda: mat('china', '#f5f5f2', 0.92)
def cutlery(kind, name, at, yaw=0.0, m=None):
    """a knife, fork or spoon lying flat, its business end away from you (+y); at: the middle of it"""
    m = m or STEEL(); H = [(0, 0.0055, 0), (0.05, 0.0092, 0), (0.25, 0.0062, 0.0015), (0.52, 0.0040, 0.0040), (0.60, 0.0036, 0.0042)]
    if kind == 'knife': K, L = [(0, 0.0060, 0), (0.05, 0.0086, 0), (0.42, 0.0062, 0.0004), (0.47, 0.0085, 0.0006), (0.80, 0.0098, 0.0006), (0.93, 0.0080, 0.0006), (1.0, 0.0010, 0.0006)], 0.225
    elif kind == 'spoon': K, L = H + [(0.66, 0.0050, 0.0025), (0.72, 0.0145, 0.0005), (0.84, 0.0195, 0.0), (0.95, 0.0130, 0.0020), (1.0, 0.0010, 0.0045)], 0.180
    else: K, L = H + [(0.64, 0.0050, 0.0036), (0.69, 0.0110, 0.0015), (0.755, 0.0122, 0.0006)], 0.200
    T, W, Z = [k[0] for k in K], [k[1] for k in K], [k[2] for k in K]; n = len(K) - 1; q = np.arange(n + 1) / n
    def fn(u, v):
        t, w, z = np.interp(v, q, T), np.interp(v, q, W), np.interp(v, q, Z); s = u * 2 - 1; bowl = -0.0050 * ss(t, 0.66, 0.80) * ss(t, 1.0, 0.92) * (1 - s * s) + 0.0050 * ss(t, 0.66, 0.80) if kind == 'spoon' else 0
        return s * w, (t - 0.5) * L, z + 0.0022 - 0.0014 * s * s * (0 if kind == 'knife' else 1) + bowl
    P = [grid(name, fn, 24, n * 14, m, lo=(2, n), smooth=60)]
    if kind == 'fork':
        for i in range(4): x0 = (i - 1.5) * 0.0065; P.append(grid(f'{name}t{i}', lambda u, v, x0=x0: ((x0 * (1 - 0.06 * v)) + (u * 2 - 1) * (0.0021 - 0.0011 * v ** 3), (0.750 - 0.5 + 0.25 * v) * L, 0.0026 + 0.0042 * v ** 1.6 - 0.0008 * (u * 2 - 1) ** 2), 8, 24, m, lo=(1, 2), smooth=60))
    for o in P: place(o, at, (0, 0, yaw))
    return P


# ------------------------------------------------------------------ the turkey on the island
def bird(k=1.0, at=(0, 0, 0), keep=('bird', 'stuff1', 'stuff2'), light=1.0):
    """dinner.py's bird, on its own, k times the size (it stands on its own z = 0.012 k), a shade more golden"""
    dinner.turkey(); D = bpy.data.objects
    for o in list(bpy.context.scene.collection.objects):
        if o.name in keep or o.name.endswith('_lo') and o.name[:-3] in keep: continue
        LOW.pop(o.name, None); D.remove(o)
    for nm in keep: place(D[nm], at, (0, 0, 0), k); D[nm]['tris'] = int(D[nm]['tris'] * light)
    a = D['bird'].data.attributes['pcol'].data; c = np.empty(len(a) * 4, 'f'); a.foreach_get('color', c); c = c.reshape(-1, 4); c[:, :3] = np.clip(c[:, :3] * (1.26, 1.36, 1.22), 0, 1); a.foreach_set('color', c.ravel()); return D['bird']
def orange(name, at, turn_, r=0.027, half=True, th=0.0065):
    seg = ''.join(f'<path d="M256 256 L{256 + 196 * math.cos(a + 0.05):.1f} {256 + 196 * math.sin(a + 0.05):.1f} A196 196 0 0 1 {256 + 196 * math.cos(a + 0.58):.1f} {256 + 196 * math.sin(a + 0.58):.1f} Z" fill="url(#g)" stroke="#ffd58c" stroke-width="5" stroke-linejoin="round"/>' for a in np.arange(10) * TAU / 10)
    m = pic('orangeslice', 512, 512, f'<defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="256" cy="256" r="200"><stop offset="0" stop-color="#ffc24a"/><stop offset="0.7" stop-color="#f58a12"/><stop offset="1" stop-color="#ee7a08"/></radialGradient></defs><rect width="512" height="512" fill="#e8720c"/><circle cx="256" cy="256" r="232" fill="#fbe3b0"/>{seg}<circle cx="256" cy="256" r="17" fill="#fbe3b0"/>', 0.6)
    n = 20 if not half else 11; A = np.linspace(0, TAU, n, endpoint=False) if not half else np.linspace(0, math.pi, n); return place(same(slab(name, [(math.cos(a) * r, math.sin(a) * r) for a in A], th, m)), at, turn_)


@thing('xm-turkey', set=sandy, tex=512, tris=3500, view=(16, 30), cage=0.005, ao=0.6)
def turkey_island():
    bird(1.20)
    sq = 0.765; turn('platter', [(0, 0.0040), (0.150, 0.0040), (0.152, 0.0), (0.164, 0.0), (0.168, 0.0040), (0.200, 0.0110), (0.223, 0.0205), (0.2385, 0.0272), (0.2392, 0.0290), (0.2375, 0.0300), (0.2330, 0.0288), (0.2300, 0.0275), (0.2100, 0.0195), (0.192, 0.0155), (0.170, 0.0140), (0, 0.0136)], [CHINA(), mat('gold', '#d8ac4a', 0.85, metal=True)], 160, 36, squash=(1, sq), mats=[0] * 8 + [0, 0, 1, 0, 0, 0, 0],
        low=[(0.155, 0.0), (0.168, 0.0030), (0.2385, 0.0272), (0.2375, 0.0300), (0.2310, 0.0280), (0.200, 0.0165), (0.165, 0.0140), (0, 0.0136)], lowmats=[0, 0, 0, 1, 0, 0, 0])
    def on(a, k=1.0, up=0.0): a = math.radians(a); return (math.sin(a) * 0.196 * k, -math.cos(a) * 0.150 * k, 0.0165 + 0.014 * max(0, k - 0.9) * 4 + up)
    M = painted('trim'); g = random.Random(4)
    # round the dish (the angle from the front): roast potatoes, sprouts, pigs in blankets, orange, rosemary, cranberries, chestnuts
    for i, (a, k, up) in enumerate(((-20, 0.99, 0.016), (-6, 1.05, 0.015), (32, 0.98, 0.016), (47, 1.03, 0.015), (112, 1.02, 0.015), (128, 0.96, 0.016), (170, 1.0, 0.015), (186, 1.03, 0.015), (238, 1.0, 0.016), (252, 0.98, 0.015), (-64, 1.03, 0.016))): lump('pot%d' % i, on(a, k, up), (0.026 + 0.004 * (i % 2), 0.021, 0.0185), 30 + i, (g.uniform(-25, 25), g.uniform(-20, 20), a + g.uniform(-50, 50)), 66, potato, 6, m=M)
    for i, (a, k, up) in enumerate(((11, 0.98, 0.013), (17, 1.07, 0.012), (22, 0.97, 0.013), (-48, 1.05, 0.012), (-40, 0.97, 0.014), (92, 1.04, 0.012), (99, 0.95, 0.013), (146, 1.04, 0.012), (153, 0.96, 0.013), (210, 1.04, 0.012), (218, 0.97, 0.013), (-95, 1.02, 0.013))): lump('spr%d' % i, on(a, k, up), (0.0165, 0.0165, 0.0170), 60 + i, (g.uniform(-60, 60), g.uniform(-60, 60), g.uniform(0, 360)), 48, sproutskin, nu=72, nv=48, m=M)
    for i, (a, k, yw) in enumerate(((-31, 1.05, 20), (61, 1.02, 62), (70, 1.05, 74), (202, 0.99, 15), (-83, 1.02, 85), (-74, 1.09, 100))): pig('pig%d' % i, on(a, k, 0.0135), 0.062, 0.0118, 90 + i, (g.uniform(0, 360), 0, yw), 74, m=M)
    for i, (a, k, yw, tl) in enumerate(((4, 1.13, 0, -52), (84, 1.09, 84, -50), (139, 1.09, 140, -54), (-56, 1.12, -56, -52), (226, 1.08, 226, -50))): orange('or%d' % i, on(a, k, 0.004), (tl, 0, yw))
    R = ROSE()
    for i, (a, k, yw, L, r) in enumerate(((-13, 1.10, 72, 0.075, 0.018), (27, 1.10, -60, 0.070, 0.016), (40, 1.10, 96, 0.070, 0.014), (78, 1.12, 160, 0.066, 0.014), (104, 1.12, 20, 0.066, 0.016), (160, 1.10, 110, 0.072, 0.016), (194, 1.12, -110, 0.070, 0.016), (245, 1.12, 30, 0.070, 0.016), (-88, 1.13, 172, 0.066, 0.014))): herb('rose%d' % i, on(a, k, 0.008), yw, L, r, i, R)
    red = mat('cranberry', make=lambda n: dict(col=n.ramp(n.noise(0.006, 2), [(0.3, '#8f0a14'), (0.7, '#cf1f22')]), gloss=0.8))
    for i, (a, k, up) in enumerate(((-1, 1.13, 0.012), (8, 1.12, 0.010), (52, 1.12, 0.010), (55, 1.10, 0.018), (88, 1.13, 0.012), (134, 1.12, 0.010), (178, 1.12, 0.010), (222, 1.12, 0.010), (-52, 1.14, 0.012), (-26, 1.13, 0.010), (-23, 1.12, 0.018))): ball('cran%d' % i, 0.0068, red, on(a, k, up), sub=4, lo=1)
    # the paper frills on its legs
    F = mat('frill', make=lambda n: dict(col=n.mix('#ffffff', '#d9dce0', n.map(n.wave(0.0022, 'X', at=n.uv()), 0.2, 0.9)), gloss=0.15))
    for i, (e, d) in enumerate((((0.1085, -0.0195, 0.1235), (0.40, 0.05, 0.11)), ((0.1035, 0.0120, 0.1445), (0.40, -0.10, 0.27)))):
        d = Vector(d).normalized(); q = 10; fr = lambda u, v: (np.cos(u * TAU) * (0.0112 + 0.0045 * v * v) * (1 + 0.05 * np.cos(u * TAU * 20)), np.sin(u * TAU) * (0.0112 + 0.0045 * v * v) * (1 + 0.05 * np.cos(u * TAU * 20)), v * (0.026 + 0.0045 * (1 - np.abs(((u * q) % 1) * 2 - 1)))); place(grid('frill%d' % i, fr, 160, 24, F, lo=(q * 2, 1), wrap=True), Vector(e) * 1.20 - d * 0.012, upto(d))


# ------------------------------------------------------------------ Lisa's Asda bag, on the worktop
@thing('xm-asda', set=sandy, tex=512, tris=1600, view=(24, 16), cage=0.006)
def asda():
    W2, D2, H = 0.143, 0.088, 0.335; per = 2 * (W2 + D2) * 2; fw = 2 * W2 / per      # (how much of the way round its front is)
    w, h = 1840, 1340 // 1; h = int(1840 * H / per); cx = 920; ty = h * 0.60
    face = lambda x: (f'<g transform="translate({x} 0)"><text x="0" y="{ty:.0f}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="215" letter-spacing="2" fill="#ffffff" textLength="455" lengthAdjust="spacingAndGlyphs">ASDA</text><text x="0" y="{ty + 78:.0f}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="58" fill="#ffffff">bag for life</text>'
        f'<g transform="translate(0 {ty - 285:.0f})" fill="none" stroke="#e8f6c8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="M-50 34 A60 60 0 0 1 -20 -52"/><path d="M-44 -54 L-16 -56 L-14 -28"/><path d="M26 -52 A60 60 0 0 1 58 22"/><path d="M78 4 L60 28 L36 14"/><path d="M36 50 A60 60 0 0 1 -36 50"/><path d="M-14 66 L-38 52 L-24 28"/></g></g>')
    m = pic('asdabag', w, h, f'<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74b72a"/><stop offset="1" stop-color="#5b9d1e"/></linearGradient></defs><rect width="{w}" height="{h}" fill="url(#b)"/><rect y="{h - 118}" width="{w}" height="118" fill="#3f7d17"/><rect y="{h - 124}" width="{w}" height="10" fill="#dff0b4"/><rect y="0" width="{w}" height="30" fill="#4f9019"/><path d="M0 30 H{w}" stroke="#a9d56a" stroke-width="4" stroke-dasharray="16 9"/>{face(cx)}{face(0)}{face(w)}'
        f'<g font-family="Fredoka" font-weight="500" font-size="40" fill="#e9f6cf" text-anchor="middle"><text x="{cx}" y="{h - 42}">Reuse me. Replace me for free.</text><text x="0" y="{h - 42}">Reuse me.</text><text x="{w}" y="{h - 42}">Reuse me.</text></g>', 0.42, 1.25, lambda n: (n.noise(0.012, 4), 0.0006))
    # its sides, once round: square corners at the bottom, softer and wavier at the top; the ends folded in down the middle; pushed about by the shopping
    c = np.array([(0, -D2), (W2, -D2), (W2, D2), (-W2, D2), (-W2, -D2), (0, -D2)]); sg = np.hypot(*np.diff(c, axis=0).T); L = np.r_[0, np.cumsum(sg)] / sg.sum()
    def bag(u, v, inn=0.0):
        # (u 0.5 at the front: start at the middle of the back, going round by the left)
        q = (u + 0.5) % 1.0; x, y = np.interp(q, L, c[:, 0]), np.interp(q, L, c[:, 1]); P = np.c_[x.ravel(), y.ravel(), (v * H).ravel()]; z = v * H; sh = x.shape
        n1 = noise(np.c_[P[:, :2], P[:, 2] * 0.7], 0.085, 3, 3).reshape(sh); n2 = noise(np.c_[P[:, 0] + P[:, 2] * 0.5, P[:, 1], P[:, 2] * 0.45 - P[:, 0] * 0.3], 0.030, 5, 2).reshape(sh); fr = np.abs(y) / D2; end = np.abs(x) / W2
        bulge = np.sin(np.clip(v, 0, 1) * math.pi) ** 0.8; fold = np.exp(-(y / 0.017) ** 2) * ss(end, 0.985, 1.0) * ss(v, 0.02, 0.55)      # the gusset's fold
        nx, ny = np.where(end > 0.999, np.sign(x), 0), np.where(fr > 0.999, np.sign(y), 0); crease = -np.abs(n2) ** 0.6 * 0.0030 + n1 * 0.0050; flat = ss(v, 0.0, 0.10)
        out = (0.0085 * bulge * (1 - (x / W2) ** 4) + crease * flat + 0.0085 * ss(v, 0.75, 1.0) * np.cos(x / W2 * 2.1)) * np.abs(ny); side = (0.004 * bulge + crease * 0.4 * flat - fold * 0.016) * np.abs(nx)
        # the corners' bottoms tucked round
        r = 0.003 * ss(v, 0.05, 0.0); return x + nx * (side - r) - inn * np.sign(x) * 0.0, y + ny * (out - r), z + 0.004 * n1 * ss(v, 0.8, 1.0) - 0.006 * ss(v, 0.9, 1.0) * np.cos(x / W2 * 2.4) * np.abs(ny)
    U = sorted(set([0.0, 1.0, 0.5] + [((l + 0.5) % 1.0) for l in L[1:-1]])); K = []      # (the light one: its rounds are at the corners, the folds, and between)
    for a, b in zip(U[:-1], U[1:]): K += list(np.linspace(a, b, 3 if b - a > 0.12 else 5)[:-1])
    K = np.array(K + [1.0]); idx = np.arange(len(K)) / (len(K) - 1); lo = grid('bag_lo', lambda u, v: bag(np.interp(u, idx, K), v), len(K) - 1, 7, m, wrap=True, smooth=50); o = grid('bag', bag, 460, 200, m, wrap=True, smooth=60); LOW[o.name] = lo
    base = mesh('base', [(-W2 + 0.01, -D2 + 0.01, 0.001), (W2 - 0.01, -D2 + 0.01, 0.001), (W2 - 0.01, D2 - 0.01, 0.001), (-W2 + 0.01, D2 - 0.01, 0.001)], [(0, 1, 2, 3)], mat('under', '#3f7d17', 0.3)); same(base)
    dark = mat('inside', make=lambda n: dict(col=n.ramp(n.noise(0.05, 3), [(0.3, '#2c5312'), (0.7, '#3c6d19')]), gloss=0.15)); same(place(mesh('fill', [(-W2 + 0.004, -D2 + 0.004, 0), (W2 - 0.004, -D2 + 0.004, 0), (W2 - 0.004, D2 - 0.004, 0), (-W2 + 0.004, D2 - 0.004, 0)], [(0, 1, 2, 3)], dark), (0, 0, H - 0.055)))
    # the handles: wide webbing, a patch where each end's sewn on; one stood up, one flopped over
    web = mat('webbing', make=lambda n: dict(col=n.mix('#2f6a12', '#478c1f', n.wave(0.0022, 'Y', at=n.scale(n.uv(), (0.3, 0.03, 0)))), gloss=0.2, bump=n.bump(n.wave(0.0022, 'Y', at=n.scale(n.uv(), (0.3, 0.03, 0))), 0.0004)))
    ribbon('handle1', [(-0.066, -0.0965, 0.255), (-0.066, -0.0970, 0.320), (-0.062, -0.098, 0.365), (-0.040, -0.106, 0.418), (0.0, -0.114, 0.434), (0.040, -0.106, 0.418), (0.062, -0.098, 0.365), (0.066, -0.0970, 0.320), (0.066, -0.0965, 0.255)], 0.026, web, up=[(1, 0, 0), (1, 0, 0), (1, 0, 0.18), (0.6, 0, 0.8), (0, 0.15, 1), (-0.6, 0, 0.8), (-1, 0, 0.18), (-1, 0, 0), (-1, 0, 0)], lon=2, thick=0.002)
    ribbon('handle2', [(-0.066, 0.0965, 0.255), (-0.066, 0.0970, 0.320), (-0.060, 0.094, 0.372), (-0.038, 0.082, 0.430), (0.0, 0.074, 0.452), (0.040, 0.082, 0.428), (0.062, 0.094, 0.372), (0.066, 0.0970, 0.320), (0.066, 0.0965, 0.255)], 0.026, web, up=[(1, 0, 0), (1, 0, 0), (1, 0, 0.18), (0.6, 0, 0.8), (0, 0.15, 1), (-0.6, 0, 0.8), (-1, 0, 0.18), (-1, 0, 0), (-1, 0, 0)], lon=2, thick=0.002)
    # the shopping: a box of crackers, a bottle of red, a stick of bread in its paper, celery, a box of mince pies, a net of satsumas
    cb = pic('crackerbox', 640, 674, '<rect width="640" height="674" fill="#b30f22"/><rect x="14" y="14" width="612" height="646" fill="none" stroke="#e8c35a" stroke-width="8"/><g transform="translate(320 330)"><rect x="-120" y="-34" width="240" height="68" rx="16" fill="#1f7a3e"/><path d="M-120 0 L-190 -44 L-168 0 L-190 44Z M120 0 L190 -44 L168 0 L190 44Z" fill="#e8c35a"/><path d="M-60 -34v68M60 -34v68" stroke="#e8c35a" stroke-width="12"/></g><text x="320" y="130" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="78" fill="#ffe9a8">CHRISTMAS</text><text x="320" y="214" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="72" fill="#ffe9a8">CRACKERS</text>', 0.6, 1.2)
    box('crackers', (0.150, 0.046, 0.158), cb, (-0.040, -0.044, 0.360), (5, 3, 4), 0.002, 2, 1); mp = pic('piebox', 512, 512, '<rect width="512" height="512" fill="#5a1d6e"/><rect x="0" y="0" width="512" height="120" fill="#7a2f92"/><text x="256" y="86" text-anchor="middle" font-family="Pacifico" font-size="74" fill="#ffe9a8">Mince Pies</text><g transform="translate(256 310)"><ellipse rx="168" ry="112" fill="#c98a3c"/><ellipse rx="140" ry="88" fill="#e3b166"/><path d="M0 -70 L20 -24 L72 -22 L32 10 L46 62 L0 34 L-46 62 L-32 10 L-72 -22 L-20 -24Z" fill="#f3d79c" stroke="#b87a30" stroke-width="6"/></g>', 0.55, 1.0)
    box('pies', (0.110, 0.052, 0.100), mp, (0.062, 0.042, 0.330), (-6, 4, -7), 0.002, 2, 1)
    G = mat('bottle', make=lambda n: dict(col=n.ramp(n.noise(0.05), [(0.3, '#12241a'), (0.7, '#1c3826')]), gloss=0.92)); FO = mat('foil', '#8f1626', 0.7); la = pic('winelabel', 640, 240, '<rect width="640" height="240" fill="#f3ead2"/><rect y="0" width="640" height="16" fill="#b08a3a"/><text x="320" y="110" text-anchor="middle" font-family="Cinzel" font-weight="700" font-size="60" fill="#5a1420">MERLOT</text>', 0.3)
    bt = turn('bottle', [(0, 0.095), (0.037, 0.095), (0.037, 0.180), (0.034, 0.200), (0.020, 0.222), (0.0148, 0.240), (0.0142, 0.292), (0.0160, 0.294), (0.0160, 0.302), (0.0142, 0.304), (0, 0.304)], [G, FO], 64, 14, low=[(0.037, 0.095), (0.037, 0.183), (0.018, 0.226), (0.0145, 0.242), (0.0145, 0.304), (0, 0.304)], mats=[0, 0, 0, 0, 0, 1, 1, 1, 1, 1], lowmats=[0, 0, 0, 1, 1]); place(bt, (0.076, -0.036, 0.185), (4, 9, 0)); w2 = turn('wlab', [(0.0374, 0.096), (0.0374, 0.158)], la, 64, 14); place(w2, (0.076, -0.036, 0.185), (4, 9, 0))
    def crust(P, D, edge, g):
        x = P[:, 0] - P[:, 0].mean(); s = (x + P[:, 1] * 0.5) / 0.052; f = s - np.floor(s); cut = ss(np.abs(f - 0.5), 0.13, 0.03) * ss(D[:, 2], 0.2, 0.6); c = tint(n01(P, 0.02, 1, 4), [(0.1, '#a8641e'), (0.5, '#c98a38'), (0.9, '#e2b266')]); c = mx(c, '#f3dfae', cut * 0.85); c = mx(c, '#8a4a14', ss(np.abs(np.abs(f - 0.5) - 0.15), 0.05, 0.0) * ss(D[:, 2], 0.2, 0.6) * 0.6); c = mx(c, '#f5ead0', n01(P, 0.004, 3, 3) * 0.25); return c, 0.2, noise(P, 0.008, 2, 3) * 0.0010 - cut * 0.0022
    lump('bread', (-0.088, 0.030, 0.420), (0.125, 0.0285, 0.0265), 5, (0, -80, 28), 130, crust, nu=80, nv=140, axis='x'); pap = mat('paper', make=lambda n: dict(col=n.mix('#e9dcc0', '#cdb78c', n.noise(0.01, 4)), gloss=0.12, bump=n.bump(n.noise(0.009, 4), 0.0012)))
    tb = grid('sleeve', lambda u, v: (np.cos(u * TAU) * (0.034 + 0.004 * v + 0.0015 * np.sin(u * 40)), np.sin(u * TAU) * (0.034 + 0.004 * v + 0.0015 * np.sin(u * 40)), v * 0.140 + 0.006 * np.sin(u * TAU * 5) * v), 90, 30, pap, lo=(10, 1), wrap=True); place(tb, (-0.096, 0.030, 0.275), (0, 10, 0))
    # celery: pale ribbed sticks, leafy tops
    CE = mat('celery', make=lambda n: dict(col=n.mix('#dfe8a8', '#8fb545', n.map(n.xyz()[2], 0.34, 0.46)), gloss=0.5, bump=n.bump(n.wave(0.003, 'X'), 0.0006))); LE = mat('celeryleaf', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#3f7a22'), (0.7, '#7fb03e')]), gloss=0.35)); g = random.Random(8)
    for i in range(5):
        a = i * 1.3; dx, dy = math.cos(a) * 0.014, math.sin(a) * 0.012; top = (0.008 + dx * 3.2, 0.050 + dy * 2.4, 0.440 + 0.018 * (i % 3)); tube('stick%d' % i, [(-0.012 + dx, 0.040 + dy, 0.278), (-0.008 + dx * 1.3, 0.042 + dy * 1.2, 0.36), top], [0.009, 0.0075, 0.004], CE, 12, 5, lon=1)
        for j in range(4): b = g.uniform(0, TAU); d = Vector((math.cos(b), math.sin(b), g.uniform(0.3, 1.1))); leaf('cl%d_%d' % (i, j), Vector(top) - Vector((0, 0, 0.012 * j)), d, (0, 0, 1) if abs(d.normalized().z) < 0.9 else (1, 0, 0), g.uniform(0.030, 0.044), 0.0135, LE, 0.35, 0.2, [(0, 0.10), (0.25, 0.9), (0.42, 0.55), (0.62, 1.0), (0.78, 0.45), (1, 0)])
    # a net of satsumas lolling on the front corner
    for i, (x, y, z) in enumerate(((0.010, -0.040, 0.318), (0.030, -0.046, 0.336), (0.020, -0.012, 0.335), (-0.010, -0.012, 0.322))):
        lump('sat%d' % i, (x, y, z), (0.029, 0.029, 0.025), 40 + i, (i * 40, i * 25, 0), 84, lambda P, D, edge, g: (mx(tint(n01(P, 0.02, 1, 3), [(0.1, '#e06a08'), (0.5, '#f0820f'), (0.9, '#f99a26')]), '#c9540a', spots(P, 0.0032, 0.0008, 2, 0.8) * 0.55), 0.55, noise(P, 0.02, 3, 2) * 0.0008 - spots(P, 0.0032, 0.0008, 2, 0.8) * 0.0004))


# ------------------------------------------------------------------ a place laid: Sandy Bay (a slate, a silver-edged plate, a linen napkin) and Tewkes Road (a woven mat, a holly plate, a red paper napkin)
PL = [(0, 0.0052), (0.60, 0.0050), (0.70, 0.0088), (0.955, 0.0148), (1.0, 0.0170), (0.998, 0.0150), (0.62, 0.0012)]
def plate(R, z, art, name='plate', lo=26): return polar(name, [(r * R, h) for r, h in PL], pic(name + 'art', 1600, 600, art, 0.92), lo=lo, at=(0, 0, z))
Vof = lambda r: (np.interp(r, [k[0] for k in PL[:5]], np.arange(5) / 6.0))      # (how far down the plate's drawing a radius is: 0 the middle, at the BOTTOM of the page)
def yy(r, h=600): return h * (1 - Vof(r))


@thing('xm-setting-sb', set=sandy, tex=256, tris=640, view=(0, 48), cage=0.0025, origin=(0, 0, 0))
def setting_sb():
    SL = mat('slate', make=lambda n: dict(col=n.ramp(n.noise(0.020, 6, 0.65), [(0.3, '#33383d'), (0.5, '#474d53'), (0.7, '#5b6268')]), gloss=0.28, bump=n.bump(n.noise(0.016, 6, 0.62), 0.0016)))
    ch = turn('charger', [(0, 0), (0.1225, 0), (0.1285, 0.0015), (0.1300, 0.0045), (0.1290, 0.0068), (0.1260, 0.0078), (0, 0.0080)], SL, 200, 26, low=[(0.128, 0.0), (0.1296, 0.0050), (0.1265, 0.0078), (0, 0.0080)]); warp(ch, lambda P: P * np.c_[1 + noise(P, 0.018, 2, 2) * 0.012, 1 + noise(P, 0.018, 2, 2) * 0.012, np.ones(len(P))])
    plate(0.110, 0.0076, f'<rect width="1600" height="600" fill="#fafaf8"/><rect width="1600" y="{yy(0.985):.0f}" height="{yy(0.955) - yy(0.985):.0f}" fill="#a9adb3"/><rect width="1600" y="{yy(0.725):.0f}" height="6" fill="#c3c6ca"/><rect y="0" width="1600" height="{yy(1.0):.0f}" fill="#f0f0ee"/>')
    # the napkin, folded to a square and set cornerwise, its hem stitched
    nk = pic('linen', 512, 512, '<rect width="512" height="512" fill="#f2ead6"/><rect x="26" y="26" width="460" height="460" fill="none" stroke="#c9b88e" stroke-width="6" stroke-dasharray="14 9"/><rect x="42" y="42" width="428" height="428" fill="none" stroke="#e2d6b8" stroke-width="5"/>', 0.15, 1.0, lambda n: (n.noise(0.0018, 3), 0.0003))
    for i, (s, z, r) in enumerate(((0.122, 0.0146, 45), (0.120, 0.0172, 47.5), (0.117, 0.0198, 44))): box('nap%d' % i, (s, s, 0.0026), nk, (0.001 * i, 0, z), (0, 0, r), 0.0012, 3, 1) if i == 2 else box('nap%d' % i, (s, s, 0.0026), nk, (0.001 * i, 0, z), (0, 0, r), 0.0012, 3, 1)
    cutlery('fork', 'fork', (-0.1440, 0.004, 0)); cutlery('knife', 'knife', (0.1460, 0.004, 0)); cutlery('spoon', 'spoon', (0.1720, -0.012, 0))


@thing('xm-setting-tw', set=tewk, tex=256, tris=560, view=(0, 48), cage=0.0025, origin=(0, 0, 0))
def setting_tw():
    W, D = 0.405, 0.262; ww, hh = 1240, 800
    m = mat('mat', make=lambda n: (lambda c, u: dict(col=n.mix(c, '#6b4f24', n.mul(n.map(n.mul(n.wave(0.0034, 'X'), n.wave(0.0034, 'Y')), 0.45, 0.05), 0.55)), gloss=0.12, bump=n.bump(n.mul(n.wave(0.0034, 'X'), n.wave(0.0034, 'Y')), 0.0010)))(n.img(svg('matart', ww, hh, f'<rect width="{ww}" height="{hh}" fill="#d9c394"/><rect x="34" y="34" width="{ww - 68}" height="{hh - 68}" fill="none" stroke="#a3202a" stroke-width="34"/><rect x="72" y="72" width="{ww - 144}" height="{hh - 144}" fill="none" stroke="#2f6b3a" stroke-width="13"/>'))[0], None))
    o = box('mat', (W, D, 0.0034), m, (0, 0, 0.0017), r=0.0012, seg=2, lo=1); warp(o, lambda P: P + np.c_[noise(P, 0.02, 1, 2) * 0.0008, noise(P, 0.02, 2, 2) * 0.0008, np.zeros(len(P))])
    # holly round the rim of the plate
    sp = lambda x: f'<g transform="translate({x} {(yy(0.94) + yy(0.76)) / 2:.0f})"><path d="M-8 6 C-22 -16 -30 -4 -38 -22 C-46 -6 -58 -12 -64 0 C-56 10 -46 6 -38 20 C-28 6 -20 16 -8 6Z" fill="#2f7a3a"/><path d="M8 6 C22 -16 30 -4 38 -22 C46 -6 58 -12 64 0 C56 10 46 6 38 20 C28 6 20 16 8 6Z" fill="#256a30"/><circle cx="-7" cy="-3" r="8" fill="#c8182a"/><circle cx="8" cy="-4" r="8" fill="#d8202e"/><circle cx="0" cy="10" r="8" fill="#b81424"/></g>'
    plate(0.120, 0.0034, f'<rect width="1600" height="600" fill="#fbfaf6"/><rect width="1600" y="{yy(0.985):.0f}" height="{yy(0.96) - yy(0.985):.0f}" fill="#c79b3c"/><rect width="1600" y="{yy(0.735):.0f}" height="7" fill="#c79b3c"/><rect y="0" width="1600" height="{yy(1.0):.0f}" fill="#efeee8"/>' + ''.join(sp(x) for x in range(100, 1600, 200)))
    sn = lambda x, y, s: f'<g transform="translate({x} {y}) scale({s})" stroke="#ffffff" stroke-width="5" stroke-linecap="round">' + ''.join(f'<g transform="rotate({a})"><path d="M0 0V-34M0 -20L-9 -29M0 -20L9 -29"/></g>' for a in range(0, 360, 60)) + '</g>'
    nk = pic('papernap', 512, 512, '<rect width="512" height="512" fill="#c4202c"/><rect x="16" y="16" width="480" height="480" fill="none" stroke="#e8c35a" stroke-width="7"/>' + ''.join(sn(70 + i * 125 + (j % 2) * 60, 70 + j * 125, 0.9 + (i + j) % 2 * 0.3) for i in range(4) for j in range(4)), 0.12, 1.1, lambda n: (n.voronoi(0.0021), 0.0004))
    for i, (s, z, r) in enumerate(((0.132, 0.0100, 45), (0.130, 0.0124, 42))): box('nap%d' % i, (s, s, 0.0024), nk, (0, 0, z), (0, 0, r), 0.0010, 3, 1)
    cutlery('fork', 'fork', (-0.1480, 0.004, 0.0032)); cutlery('knife', 'knife', (0.1440, 0.004, 0.0032)); cutlery('spoon', 'spoon', (0.1700, -0.010, 0.0032))


# ------------------------------------------------------------------ the paper hats: tissue paper, zigzag points, the creases it was folded up with; each a bit different
def hat(i, col, dark, light, sx, sy, lean, drop, seed):
    @thing('xm-crown-%d' % i, set=both, tex=128, tris=110, view=(18, 24), cage=0.003)
    def crown():
        N = 9; g = np.random.default_rng(seed); tip = g.uniform(-1, 1, N); hi = g.uniform(-0.004, 0.004, N)
        def fn(u, v):
            a = u * TAU; k = (u * N); i = np.floor(k).astype(int) % N; tri = 1 - np.abs((k % 1) * 2 - 1); top = 0.046 + (0.034 + hi[i]) * tri; z = v * top; P = np.c_[(np.cos(a) * 0.075).ravel(), (np.sin(a) * 0.075).ravel(), (z + seed).ravel()]; e = (a / (TAU / 8)) % 1 - 0.5; poly = np.cos(math.pi / 8) / np.cos(e * TAU / 8)
            r = 0.074 * (0.45 + 0.55 * poly) + noise(P, 0.035, seed, 2).reshape(u.shape) * 0.0045 * (0.35 + v) + noise(P, 0.011, seed + 1, 2).reshape(u.shape) * 0.0009 + tip[i] * 0.012 * tri * ss(v, 0.55, 1.0) - np.abs(((a / (TAU / 8)) + 0.5) % 1 - 0.5) * 0.0
            fall = drop * ss(np.cos(a - 0.7), 0.35, 1.0) * v ** 1.5; return np.cos(a) * r * sx + lean * z - fall * math.cos(0.7) * 0.055, np.sin(a) * r * sy - fall * math.sin(0.7) * 0.055, z * (1 - fall * 0.35)
        def tissue(n):
            u, v, _ = n.xyz(n.uv()); cr = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.add(n.mul(u, 8), 0.5)), 0.5)); fold = n.map(cr, 0.045, 0.0); fibre = n.noise(0.0035, 5, 0.65); big = n.noise(0.03, 3); hor = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.40)), 0.035, 0.0); c = n.mix(col, dark, n.map(big, 0.35, 0.75, 0, 0.75)); c = n.mix(c, light, n.mul(n.map(fibre, 0.45, 0.75), 0.45)); c = n.mix(c, light, n.mul(n.math('MAXIMUM', fold, n.mul(hor, 0.7)), 0.75)); c = n.mix(c, light, n.map(v, 0.93, 1.0, 0, 0.5)); return dict(col=c, gloss=0.10, bump=n.bump(n.add(n.mul(n.math('MAXIMUM', fold, hor), 0.6), n.mul(n.noise(0.008, 4), 0.6)), 0.0014))
        grid('hat', fn, 18 * 14, 36, mat('tissue', make=tissue), lo=(18, 3), wrap=True, smooth=40)
hat(1, '#f5c928', '#dca414', '#ffe47a', 1.0, 0.97, 0.0, 0.0, 3); hat(2, '#cf1e2b', '#a01220', '#ee5a62', 1.05, 0.90, 0.10, 0.0, 5); hat(3, '#239a4d', '#13713a', '#5cc47e', 0.98, 1.0, 0.0, 0.55, 8); hat(4, '#2479d2', '#1559a6', '#67a9ec', 1.06, 0.92, -0.12, 0.0, 11); hat(5, '#ec66a2', '#cf4583', '#fba3ca', 0.96, 1.03, 0.0, 0.40, 14)


@thing('xm-card', set=sandy, tex=128, tris=150, view=(0, 12), cage=0.002, origin=(0, 0, 0))
def card():
    """what a name's written on (the game writes it): a card propped on the plate, a sprig of holly at its corner. The name's middle is at (0, 0, 0.035), leaning back half a radian"""
    al = -math.degrees(0.5); n = Vector((0, -math.cos(0.5), math.sin(0.5))); up = Vector((0, math.sin(0.5), math.cos(0.5))); c = Vector((0, 0, 0.035)) - n * 0.0022 - up * 0.004
    box('card', (0.176, 0.0018, 0.070), pic('cardart', 704, 280, '<rect width="704" height="280" fill="#fffdf6"/><rect x="9" y="9" width="686" height="262" fill="none" stroke="#d4af37" stroke-width="7"/>', 0.25), c, (al, 0, 0), 0.0006, 2, 1); H = holm(); p = c + up * 0.030 + Vector((0.082, 0, 0)) + n * 0.003
    for i, (dx, dz) in enumerate(((-0.95, 0.42), (0.30, 1.0), (0.55, -0.9))): leaf('hol%d' % i, p, Vector((dx, 0, 0)) + up * dz + n * 0.25, n, 0.030, 0.0095, H)
    r = mat('berry', '#c9141c', 0.75)
    for i, (dx, dz) in enumerate(((-0.004, 0.002), (0.004, 0.003), (0.001, -0.005))): ball('b%d' % i, 0.0042, r, p + Vector((dx, 0, 0)) + up * dz + n * 0.004, sub=3, lo=1)


# ------------------------------------------------------------------ the glasses at a place: a wine glass and, by it, a tumbler of water (the middle of the wine glass's foot is where it's put)
def pair(nm, wine, edge, lit):
    @thing(nm, set=both, tex=64, tris=150, view=(0, 14), cage=0.002, origin=(0, 0, 0))
    def glasses():
        g = mat('glass', glass=('#f0f4f3', 0.16), gloss=0.97); g2 = mat('stem', glass=('#dfe5e4', 0.30), gloss=0.97); B = [(0.0048, 0.0850), (0.0190, 0.0925), (0.0310, 0.1080), (0.0352, 0.1260), (0.0345, 0.1480), (0.0300, 0.1850)]; bw = curve(B, 6)
        clear('bowl', bw + [(0.0296, 0.1856), (0.0292, 0.1850)], B + [(0.0292, 0.1850)], g, 18); clear('stem', [(0.0044, 0.006), (0.0036, 0.02), (0.0036, 0.078), (0.0048, 0.086)], [(0.0046, 0.005), (0.0036, 0.02), (0.0036, 0.078), (0.0048, 0.086)], g2, 8); clear('foot', [(0.0330, 0.0004), (0.0332, 0.0012), (0.018, 0.0028), (0.0046, 0.0062)], [(0.0330, 0.0004), (0.018, 0.0028), (0.0046, 0.0062)], g2, 18)
        A = np.array(bw); zt = 0.1290; ins = [(max(0.0005, r - 0.0012), z) for r, z in bw if 0.0875 < z < zt]; L = [(0, 0.0872), (0.0180, 0.0945), (0.0296, 0.1085), (float(np.interp(zt, A[:, 1], A[:, 0])) - 0.0012, zt), (0, zt)]
        w = mat('wine', make=lambda n: (lambda z: dict(col=n.mix(n.mix(wine, lit, n.map(z, 0.105, 0.088)), edge, n.map(z, zt - 0.0025, zt - 0.0004)), gloss=0.85))(n.xyz()[2])); turn('wine', [(0, 0.0872)] + ins + [(L[3][0], zt), (0, zt)], w, 64, 16, low=L)
        # the water
        c = (0.075, -0.055, 0); t1, t2 = (lambda z: np.interp(z, [0, 0.10], [0.0262, 0.0330])), 0.0100
        tw = clear('tumbler', [(0, 0.0008), (0.0250, 0.0), (0.0264, 0.002), (0.0330, 0.098), (0.0326, 0.0990), (0.0318, 0.098), (0.0252, 0.010), (0, 0.0090)], [(0.0258, 0.0), (0.0330, 0.0985), (0.0318, 0.098), (0.0252, 0.009), (0, 0.0090)], g, 16); wa = clear('water', [(0.0254, 0.0095), (0.0303, 0.072), (0, 0.072)], [(0.0254, 0.0095), (0.0303, 0.072), (0, 0.072)], mat('water', glass=('#cfe6ee', 0.26), gloss=0.97), 16); bs = clear('thick', [(0, 0.004), (0.0255, 0.004)], [(0, 0.004), (0.0255, 0.004)], g2, 12)
        for o in (tw, wa, bs): place(o, c)
pair('xm-glasses-red', '#4d0813', '#a8324a', '#7d1424'); pair('xm-glasses-white', '#e6cf74', '#f6ecc0', '#d6b04a')



# ------------------------------------------------------------------ the dishes down the middle
def bowl(R, H, foot=0.6, name='bowl', rim='gold', lo=26, inside=0.35, squash=None):
    """a white serving bowl, a thin line round its rim; gives how high its inside bottom is"""
    P = [(0, 0.0025), (R * foot - 0.006, 0.0025), (R * foot - 0.003, 0.0), (R * foot + 0.002, 0.0), (R * foot + 0.004, 0.004), (R * 0.90, H * 0.55), (R * 0.985, H * 0.94), (R, H - 0.001), (R * 0.992, H), (R - 0.0045, H - 0.0010), (R * 0.90, H * 0.60), (R * 0.62, H * inside), (0, H * inside * 0.8)]
    turn(name, P, [CHINA(), mat('line', {'gold': '#c79b3c', 'silver': '#aab0b8', 'blue': '#2f5d9a', 'red': '#b8242e'}[rim], 0.9)], 140, lo, squash=squash, mats=[0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0], low=[(R * foot + 0.002, 0.0), (R * 0.90, H * 0.55), (R, H - 0.001), (R - 0.0045, H - 0.0010), (R * 0.80, H * 0.45), (0, H * inside * 0.8)], lowmats=[0, 0, 1, 0, 0]); return H * inside * 0.8
def pile(R, z, rows, up, seed, one, k=(1, 1)):
    """a pile of n things: rows = [(how many round, how far out 0..1, how high), ...]; one(i, at, angle, g)"""
    g = random.Random(seed); i = 0
    for n, r, h in rows:
        a0 = g.uniform(0, 360)
        for j in range(n): a = a0 + 360 * j / n + g.uniform(-7, 7); q = math.radians(a); one(i, (math.cos(q) * R * r * k[0], math.sin(q) * R * r * k[1], z + h * up + g.uniform(-0.05, 0.05) * up), a, g); i += 1


@thing('xm-roasties', set=sandy, tex=256, tris=1300, view=(12, 32), cage=0.004)
def roasties():
    z = bowl(0.150, 0.052, 0.62, rim='silver', lo=28); M = painted('spud'); pile(0.150, 0.030, [(9, 0.70, 0.6), (6, 0.40, 0.7), (1, 0, 0.75), (7, 0.53, 1.75), (3, 0.18, 1.95), (2, 0.16, 2.9)], 0.0215, 3, lambda i, at, a, g: lump('p%d' % i, at, (0.027 + 0.004 * (i % 3), 0.0215, 0.019), 200 + i, (g.uniform(-30, 30), g.uniform(-28, 28), a + g.uniform(-80, 80)), 44, potato, 6, m=M))
    R = ROSE(); herb('r1', (0.055, -0.020, 0.088), 60, 0.085, 0.012, 1, R, 16); herb('r2', (-0.040, 0.045, 0.086), 200, 0.080, 0.014, 2, R, 16); herb('r3', (-0.010, -0.075, 0.072), -30, 0.060, 0.010, 3, R, 12)


@thing('xm-sprouts', set=both, tex=256, tris=1000, view=(12, 32), cage=0.003)
def sprouts():
    bowl(0.105, 0.056, 0.55, lo=26); M = painted('spr'); pile(0.105, 0.034, [(8, 0.72, 0.5), (4, 0.33, 0.5), (6, 0.50, 1.5), (1, 0, 1.6), (3, 0.24, 2.45)], 0.0175, 5, lambda i, at, a, g: lump('s%d' % i, at, (0.0178 + 0.001 * (i % 3), 0.0178, 0.0182), 300 + i, (g.uniform(0, 360), g.uniform(0, 360), g.uniform(0, 360)), 40, sproutskin, nu=72, nv=48, m=M))
    for i, (x, y, h) in enumerate(((0.050, -0.045, 0.066), (-0.060, -0.030, 0.064), (-0.018, 0.052, 0.068), (0.010, -0.070, 0.057))): lump('ch%d' % i, (x, y, h), (0.0125, 0.0105, 0.0080), 340 + i, (i * 30, i * 20, i * 70), 30, chestnut, 4, nu=60, nv=40)
    bc = mat('bacon', make=lambda n: dict(col=n.mix('#8f2a14', '#d9905a', n.map(n.wave(0.004, 'X', 2.0), 0.4, 0.7)), gloss=0.6)); g = random.Random(2)
    for i in range(9): a, r = g.uniform(0, TAU), g.uniform(0.02, 0.075); same(box('bc%d' % i, (0.013, 0.007, 0.002), bc, (math.cos(a) * r, math.sin(a) * r, 0.0905 - r * 0.42), (g.uniform(-40, 40), g.uniform(-40, 40), g.uniform(0, 180))))


@thing('xm-carrots', set=tewk, tex=192, tris=760, view=(12, 34), cage=0.003)
def carrots():
    bowl(0.082, 0.046, 0.58, lo=22); M = painted('car')
    def skin(P, D, edge, g):
        x = P[:, 0] - P[:, 0].mean(); rg = ss(noise(np.c_[x, np.zeros((len(P), 2))], 0.0028, 2, 2), 0.25, 0.55); c = tint(n01(P, 0.01, 1, 3), [(0.1, '#d95a08'), (0.5, '#ee7614'), (0.9, '#f99334')]); c = mx(c, '#b84a06', rg * 0.5); return mx(c, '#7a8a2c', ss(D[:, 0], 0.93, 0.99) * 0.8), 0.72, noise(P, 0.012, 3, 2) * 0.0007 - rg * 0.0003
    def one(i, at, a, g): o = lump('c%d' % i, (0, 0, 0), (0.036, 0.0085, 0.0085), 400 + i, (0, 0, 0), 42, skin, nu=48, nv=90, m=M, axis='x'); warp(o, lambda P: P * np.c_[np.ones(len(P)), 0.72 + 0.34 * ss(P[:, 0], -0.036, 0.024), 0.72 + 0.34 * ss(P[:, 0], -0.036, 0.024)]); place(o, at, (g.uniform(0, 360), g.uniform(-14, 14), a + g.uniform(55, 125)))
    pile(0.082, 0.026, [(6, 0.55, 0.7), (4, 0.38, 1.6), (4, 0.34, 2.45), (1, 0.05, 3.1)], 0.0125, 9, one); PA = mat('parsley', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#2f6a1e'), (0.7, '#6aa53a')]), gloss=0.3)); g = random.Random(7)
    for i in range(16): a, r = g.uniform(0, TAU), g.uniform(0.005, 0.055); leaf('pl%d' % i, (math.cos(a) * r, math.sin(a) * r, 0.0665 - r * 0.28), (math.cos(a * 3), math.sin(a * 3), 0.3), (0, 0, 1), 0.0095, 0.0040, PA, 0.2, 0.2, [(0, 0.3), (0.5, 1.0), (1, 0)])


@thing('xm-pigs', set=tewk, tex=256, tris=1150, view=(12, 34), cage=0.003)
def pigs():
    """a white oval dish of pigs in blankets, its long way front to back"""
    sq = 0.092 / 0.150; turn('dish', [(0, 0.0030), (0.118, 0.0030), (0.120, 0.0), (0.127, 0.0), (0.131, 0.0035), (0.1465, 0.0200), (0.1500, 0.0225), (0.1495, 0.0238), (0.1470, 0.0232), (0.1310, 0.0085), (0.124, 0.0068), (0, 0.0064)], [CHINA(), mat('line', '#b8242e', 0.9)], 150, 30, squash=(sq, 1), mats=[0] * 6 + [1, 1, 0, 0, 0], low=[(0.126, 0.0), (0.1500, 0.0225), (0.1488, 0.0238), (0.1310, 0.0080), (0, 0.0064)], lowmats=[0, 1, 0, 0]); M = painted('pig'); g = random.Random(6); i = 0
    for y in np.linspace(-0.092, 0.092, 7): w = 0.0355 if abs(y) < 0.075 else 0.0; pig('g%d' % i, (-w, y, 0.0185), 0.066, 0.0118, 500 + i, (g.uniform(0, 360), 0, g.uniform(-16, 16)), 58, m=M); i += 1; w and pig('g%d' % i, (w, y + 0.004, 0.0185), 0.066, 0.0118, 500 + i, (g.uniform(0, 360), 0, g.uniform(-16, 16)), 58, m=M); i += 1 if w else 0
    for x, y, r in ((-0.018, -0.045, 70), (0.014, -0.012, 12), (-0.012, 0.030, -24), (0.018, 0.058, 60)): pig('g%d' % i, (x, y, 0.0385), 0.066, 0.0118, 500 + i, (g.uniform(0, 360), 0, r), 58, m=M); i += 1
    R = ROSE(); herb('r1', (0.030, -0.095, 0.018), -40, 0.070, 0.010, 1, R, 14); herb('r2', (-0.030, 0.090, 0.020), 150, 0.065, 0.010, 2, R, 14)


@thing('xm-gravyboat', set=both, tex=192, tris=640, view=(28, 26), cage=0.003)
def gravyboat():
    """its spout to the right, the handle to the left; gravy in it, a saucer under it"""
    Z = 0.012
    def boat(P):
        x, y, z = P.T; lip = 0.066 + 0.016 * ss(x, 0.020, 0.075) + 0.006 * ss(x, -0.02, -0.06) + Z; body = S.join(0.022, S.egg(P, (-0.004, 0, 0.058 + Z), (0.064, 0.0375, 0.046)), S.egg(P, (0.052, 0, 0.078 + Z), (0.036, 0.0165, 0.020), (0, -24, 0))); inn = S.join(0.022, S.egg(P, (-0.004, 0, 0.060 + Z), (0.0605, 0.0342, 0.0440)), S.egg(P, (0.054, 0, 0.081 + Z), (0.036, 0.0135, 0.0185), (0, -24, 0)))
        cup = S.cut(0.0020, body, inn); cup = S.cut(0.0025, cup, lip - z); foot = np.maximum(np.maximum(np.hypot(x + 0.004, y * 1.25) - (0.0225 + 0.006 * ss(z, 0.010 + Z, Z)), z - 0.020 - Z), Z - 0.001 - z)
        h = S.path(P, [(-0.058, 0, 0.066 + Z), (-0.074, 0, 0.080 + Z), (-0.092, 0, 0.074 + Z), (-0.095, 0, 0.056 + Z), (-0.082, 0, 0.038 + Z), (-0.058, 0, 0.032 + Z)], [0.0044, 0.0040, 0.0038, 0.0038, 0.0038, 0.0042]); return S.join(0.006, S.join(0.004, cup, foot), np.maximum(h, -inn))
    o = sdf('boat', boat, (-0.105, -0.045, 0.008), (0.095, 0.045, 0.105), CHINA(), res=190, tris=430); gr = mat('gravy', make=lambda n: dict(col=n.ramp(n.noise(0.018, 3), [(0.3, '#5a2c10'), (0.7, '#7d431a')]), gloss=0.88)); polar('gravy', [(0, 0.0705 + Z), (1, 0.0705 + Z)], gr, 40, 4, 14, squash=(1, 1)); g = bpy.data.objects['gravy']; warp(g, lambda P: np.c_[P[:, 0] * 0.0640 + 0.002 + 0.010 * np.maximum(P[:, 0], 0) ** 3, P[:, 1] * 0.0335 * (1 - 0.30 * ss(P[:, 0], 0.2, 1.0)), P[:, 2]])
    turn('saucer', [(0, 0.0025), (0.048, 0.0025), (0.050, 0), (0.055, 0), (0.060, 0.0035), (0.086, 0.0105), (0.0885, 0.0125), (0.0875, 0.0133), (0.0855, 0.0125), (0.058, 0.0068), (0, 0.0062)], [CHINA(), mat('line', '#c79b3c', 0.9)], 120, 26, squash=(1, 0.70), mats=[0] * 5 + [0, 1, 1, 0, 0], low=[(0.054, 0.0), (0.0885, 0.0125), (0.0870, 0.0131), (0.058, 0.0068), (0, 0.0062)], lowmats=[0, 1, 0, 0])


@thing('xm-holly-candles', set=tewk, tex=256, tris=1300, view=(8, 18), cage=0.003, origin=(0, 0, 0))
def hollycandles():
    """a ring of holly and berries, a gold bow, three red candles alight in the middle. (The game's lamps are at 0.18, 0.21 and 0.24 up)"""
    H = holm(); g = random.Random(12); n = 0
    for k, (cnt, r, lift, L) in enumerate(((11, 0.098, 0.010, 0.066), (9, 0.076, 0.024, 0.056))):
        for i in range(cnt): a = TAU * i / cnt + k * 0.25 + g.uniform(-0.1, 0.1); t = a + (0.75 if i % 2 else 2.35) + g.uniform(-0.25, 0.25) - math.pi / 2; leaf('l%d' % n, (math.cos(a) * r, math.sin(a) * r, lift + g.uniform(0, 0.004)), (math.cos(t), math.sin(t), g.uniform(-0.05, 0.30)), (math.cos(a) * 0.35, math.sin(a) * 0.35, 1), L * g.uniform(0.88, 1.1), L * 0.30, H, 0.25); n += 1
    red = mat('berry', make=lambda n: dict(col=n.ramp(n.noise(0.006, 2), [(0.3, '#b80d14'), (0.7, '#e02a24')]), gloss=0.78)); n = 0
    for i in range(6):
        a = TAU * i / 6 + 0.3
        for dx, dy in ((0, 0), (0.010, 0.003), (0.003, 0.010)): ball('b%d' % n, 0.0060, red, (math.cos(a) * 0.088 + dx, math.sin(a) * 0.088 + dy, 0.030 + 0.003 * (n % 2)), sub=3, lo=1); n += 1
    turn('log', [(0, 0), (0.080, 0), (0.084, 0.006), (0.078, 0.014), (0, 0.016)], mat('moss', make=lambda n: dict(col=n.ramp(n.noise(0.008, 4), [(0.3, '#23401a'), (0.7, '#4c6b2a')]), gloss=0.1)), 60, 16, low=[(0.084, 0.0), (0.080, 0.013), (0, 0.016)])
    wx = mat('wax', make=lambda n: (lambda z: dict(col=n.mix(n.mix('#a80f1c', '#c21d26', n.noise(0.03, 3)), '#e8604a', n.map(z, 0.10, 0.23, 0, 0.6)), gloss=0.55))(n.xyz()[2])); fl = mat('flame', make=lambda n: (lambda v: dict(col=n.ramp(v, [(0.0, '#5a7ad0'), (0.12, '#ff9a1a'), (0.40, '#ffd84a'), (0.75, '#fff4b8'), (1.0, '#ffe06a')]), gloss=0.0))(n.xyz(n.uv())[1]))
    for i in range(3):
        a = i * 2.1; x, y, h = math.cos(a) * 0.045, -math.sin(a) * 0.045, 0.156 + i * 0.03; prof = [(0.0185, 0.004), (0.0180, h * 0.5), (0.0178, h - 0.004), (0.0165, h), (0.0120, h - 0.0010), (0.006, h - 0.0040), (0, h - 0.0045)]; o = turn('candle%d' % i, prof, wx, 72, 12, low=[(0.0184, 0.004), (0.0178, h - 0.002), (0.0150, h), (0, h - 0.0045)])
        def drip(p, k, i=i, h=h): b = np.arctan2(p[:, 1], p[:, 0]); d = sum(np.exp(-(((b - c + math.pi) % TAU - math.pi) / 0.16) ** 2) * ss(p[:, 2], h - l, h - l + 0.012) for c, l in ((0.5 + i, 0.05), (2.4 + i, 0.085), (4.4 + i, 0.035))); return d * 0.0022 * (np.abs(k[:, 2]) < 0.6)
        puff(o, drip); place(o, (x, y, 0)); tube('wick%d' % i, [(x, y, h - 0.005), (x + 0.0005, y, h + 0.004)], 0.0010, mat('wick', '#2a1a10', 0.1), 6, 3, lon=1); place(turn('flame%d' % i, [(0, 0), (0.0030, 0.003), (0.0048, 0.009), (0.0036, 0.017), (0.0012, 0.026), (0, 0.030)], fl, 24, 8, low=[(0, 0), (0.0048, 0.008), (0.0034, 0.018), (0, 0.030)]), (x, y, h + 0.001))
    # the bow at the front
    G = mat('goldrib', make=lambda n: dict(col=n.mix('#e0b84a', '#b8892a', n.wave(0.0016, 'Y', at=n.scale(n.uv(), (0.02, 0.02, 0)))), gloss=0.7)); q = (0, -0.092, 0.030)
    for i, s in enumerate((-1, 1)): ribbon('loop%d' % i, [Vector(q) + Vector(p) for p in ((0, 0, 0), (s * 0.018, -0.004, 0.014), (s * 0.036, -0.006, 0.010), (s * 0.034, -0.008, -0.004), (s * 0.014, -0.006, -0.004), (0, -0.002, 0))], 0.013, G, up=(0, 1, 0.5), lon=2); ribbon('tail%d' % i, [Vector(q) + Vector(p) for p in ((0, -0.002, 0), (s * 0.014, -0.012, -0.010), (s * 0.030, -0.030, -0.026))], 0.013, G, up=(0.6 * s, 0.6, 0.4), lon=2)
    ball('knot', 0.0062, G, Vector(q) + Vector((0, -0.004, 0.001)), (1.2, 0.8, 0.9), sub=3, lo=1)


@thing('xm-pudding', set=sandy, tex=256, tris=1700, view=(0, 16), cage=0.004)
def bigpudding():
    """the Christmas pudding on its plate: brandy sauce running down it, holly on top"""
    dinner.pudding(); D = bpy.data.objects; L = [o for o in bpy.context.scene.collection.objects if not o.name.endswith('_lo')]
    for o in L: place(o, (0, 0, 0.013), (0, 0, 0), 1.62) if not o.name.startswith(('holly', 'berry', 'eye', 'st')) else place(o, (0, 0, 0.0205), (0, 0, 0), 1.45)
    # the sauce: a skin over its top, runs of different lengths
    K = np.array(curve([(0.0, 6.92), (1.2, 6.92), (2.4, 6.86), (3.12, 6.68), (3.62, 6.25), (4.08, 5.5), (4.62, 4.4), (5.08, 3.1), (5.40, 1.9)], 12)) / 100 * 1.62; K[:, 1] += 0.013; s = np.r_[0, np.cumsum(np.hypot(*np.diff(K, axis=0).T))]; g = np.random.default_rng(4); n = 9; ca = np.arange(n) * TAU / n + g.uniform(-0.2, 0.2, n); ln = g.uniform(0.062, 0.122, n); ln[::3] += 0.014
    def sauce(u, v):
        a = u * TAU; run = 0.066 + 0.004 * np.sin(a * 5); wd = np.zeros_like(a)
        for c, l in zip(ca, ln): d = np.abs((a - c + math.pi) % TAU - math.pi); run = np.maximum(run, 0.060 + (l - 0.060) * np.exp(-(d / 0.20) ** 4))
        q = v * run; r, z = np.interp(q, s, K[:, 0]), np.interp(q, s, K[:, 1]); e = np.clip((1 - v) * run / 0.0045, 0, 1); t = 0.0042 * np.sqrt(1 - (1 - e) ** 2) + 0.0018 * np.exp(-((1 - v) * run / 0.008 - 1) ** 2) * ss(run, 0.070, 0.095) - 0.0012; nz = np.interp(q, s, np.gradient(K[:, 0], s)); nr = -np.interp(q, s, np.gradient(K[:, 1], s)); return np.cos(a) * (r + nr * t), np.sin(a) * (r + nr * t), z + nz * t
    sc = mat('sauce', make=lambda n: dict(col=n.mix('#fbf4de', '#efe2ba', n.noise(0.02, 3)), gloss=0.75)); o = grid('sauce', sauce, 360, 60, sc, lo=(36, 6), wrap=True); [q.data.flip_normals() for q in (o, LOW[o.name])]
    turn('plate', [(0, 0.0040), (0.080, 0.0040), (0.082, 0), (0.090, 0), (0.094, 0.0035), (0.126, 0.0125), (0.1290, 0.0150), (0.1280, 0.0160), (0.1250, 0.0150), (0.098, 0.0090), (0.088, 0.0076), (0, 0.0074)], [CHINA(), mat('line', '#c79b3c', 0.9)], 140, 32, mats=[0] * 6 + [1, 1, 0, 0, 0], low=[(0.090, 0.0), (0.1290, 0.0150), (0.1275, 0.0158), (0.095, 0.0082), (0, 0.0074)], lowmats=[0, 1, 0, 0])


# ------------------------------------------------------------------ Tewkes Road: the turkey in the oven, the pudding going round in the microwave
@thing('xm-turkey-tin', set=tewk, tex=256, tris=1500, view=(70, 26), cage=0.005)
def turkeytin():
    """in its roasting tin, half done, potatoes round it"""
    bird(0.92, (0, 0, -0.004), light=0.5); T_ = mat('tin', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5), [(0.3, '#3a3d42'), (0.6, '#5a5e64'), (0.75, '#2a1c12')]), gloss=0.6)); r = lambda s, k: [(math.copysign(abs(math.cos(a)) ** 0.28, math.cos(a)) * 0.178 * s, math.copysign(abs(math.sin(a)) ** 0.28, math.sin(a)) * 0.138 * s, k) for a in np.linspace(0, TAU, 24, endpoint=False)]
    Rg = [r(0.93, 0.0), r(0.97, 0.040), r(1.0, 0.0420), r(1.0, 0.0445), r(0.955, 0.0430), r(0.915, 0.0035)]; V = [p for q in Rg for p in q]; F = [(j * 24 + i, j * 24 + (i + 1) % 24, (j + 1) * 24 + (i + 1) % 24, (j + 1) * 24 + i) for j in range(5) for i in range(24)]; same(mesh('tin', V, F, T_, 45)); same(mesh('fat', r(0.92, 0.007), [tuple(range(24))], mat('fat', make=lambda n: dict(col=n.ramp(n.noise(0.03, 4), [(0.3, '#5c3110'), (0.7, '#a8742c')]), gloss=0.85)), None)); g = random.Random(3); M = painted('spud')
    for i, (x, y) in enumerate(((-0.140, -0.098), (-0.085, -0.112), (-0.025, -0.112), (0.050, -0.112), (0.108, -0.098), (0.142, -0.050), (0.146, 0.010), (0.138, 0.070), (0.095, 0.108), (0.030, 0.114), (-0.040, 0.112), (-0.100, 0.106), (-0.146, 0.062), (-0.150, -0.030))): lump('p%d' % i, (x, y, 0.024), (0.025, 0.0205, 0.0175), 600 + i, (g.uniform(-25, 25), g.uniform(-25, 25), g.uniform(0, 360)), 42, potato, 6, m=M)


@thing('xm-pudbasin', set=tewk, tex=128, tris=330, view=(10, 30), cage=0.002)
def pudbasin():
    """a white basin with the little pudding in it"""
    turn('basin', [(0, 0.002), (0.040, 0.002), (0.041, 0), (0.045, 0), (0.062, 0.050), (0.0635, 0.054), (0.0690, 0.0545), (0.0700, 0.0580), (0.0690, 0.0610), (0.0640, 0.0610), (0.0610, 0.0560), (0.0600, 0.050)], CHINA(), 120, 22, low=[(0.045, 0), (0.062, 0.052), (0.0695, 0.0545), (0.0690, 0.0610), (0.0635, 0.0610), (0.0600, 0.050)])
    D = orb(180, 120, 'z').reshape(-1, 3); D[:, 2] = np.maximum(D[:, 2], -0.2); P = D * (0.0605, 0.0605, 0.028); e = spots(P, 0.010, 0.0032, 3, 0.7, 0.4, 0.75); cr = noise(P, 0.0034, 6, 4); c = tint(n01(P, 0.010, 14, 4) * 0.7 + cr * 0.35, [(0.0, '#43210c'), (0.4, '#74400f'), (0.7, '#96601c'), (1, '#b98238')]); c = mx(c, '#22120e', e * 0.85); c = mx(c, '#c98a33', spots(P, 0.007, 0.0014, 5, 0.5) * 0.8); o = rings('pud', (P + D * (cr * 0.0010 + e * 0.0008)[:, None]).reshape(121, 180, 3), painted(), tris=130); coat(o, c, 0.5); place(o, (0, 0, 0.053))



# ------------------------------------------------------------------ what the family hold when they're pottering about (js/xmas/habits.js): Karen's duster and cushion, Paul's screwdriver and the radio he's mending, Nan's leaflets
@thing('xm-cloth', set=both, tex=128, tris=150, view=(20, 34), cage=0.004)
def cloth():
    m = mat('duster', make=lambda n: (lambda u, v: (lambda d, w: dict(col=n.mix(n.mix('#f3c21c', '#d99c0c', n.map(n.noise(0.012, 4), 0.35, 0.75)), '#c8202a', n.mul(d, n.map(w, 0.35, 0.6))), gloss=0.05, bump=n.bump(n.add(n.noise(0.0016, 3), n.mul(d, 0.8)), 0.0006)))(n.map(n.math('MINIMUM', n.math('MINIMUM', u, n.math('SUBTRACT', 1, u)), n.math('MINIMUM', v, n.math('SUBTRACT', 1, v))), 0.034, 0.024), n.math('SINE', n.mul(n.add(u, v), 260))))(*n.xyz(n.uv())[:2]))
    def fn(u, v):
        x, y = (u - 0.5) * 0.180, (v - 0.5) * 0.140; P = np.c_[x.ravel(), y.ravel(), np.zeros(x.size)]; q = noise(P, 0.055, 4, 2).reshape(x.shape); w = noise(P, 0.024, 7, 2).reshape(x.shape); e = np.maximum(np.abs(u - 0.5), np.abs(v - 0.5)) * 2; return x * (1 - 0.05 * q) + 0.006 * w, y * (1 + 0.05 * q) - 0.005 * w, 0.006 + 0.010 * np.abs(q) + 0.004 * w - 0.004 * ss(e, 0.8, 1.0)
    grid('cloth', fn, 120, 90, m, lo=(9, 8), smooth=70)


@thing('xm-screwdriver', set=both, tex=128, tris=200, view=(20, 8), cage=0.0015)
def screwdriver():
    """stood on the end of its handle, the blade up"""
    rd = mat('handle', make=lambda n: (lambda z: dict(col=n.mix('#c81e24', '#18191c', n.math('MAXIMUM', n.map(z, 0.0065, 0.0055), n.mul(n.map(z, 0.070, 0.071), n.map(z, 0.084, 0.083)))), gloss=0.72))(n.xyz()[2])); K = curve([(0.0088, 0.0), (0.0122, 0.002), (0.0136, 0.010), (0.0138, 0.030), (0.0132, 0.056), (0.0098, 0.072), (0.0092, 0.080), (0.0112, 0.086), (0.0098, 0.090)], 6); h = turn('grip', [(0, 0)] + K + [(0, 0.090)], rd, 96, 12, low=[(0, 0), (0.0122, 0.001), (0.0138, 0.012), (0.0134, 0.055), (0.0094, 0.074), (0.0110, 0.086), (0, 0.090)]); flute = lambda P: 1 - 0.075 * (0.5 + 0.5 * np.cos(np.arctan2(P[:, 1], P[:, 0]) * 6)) * ss(P[:, 2], 0.004, 0.014) * ss(P[:, 2], 0.066, 0.056); warp(h, lambda P: P * np.c_[flute(P), flute(P), np.ones(len(P))] if len(P) > 400 else P)
    st = STEEL(); turn('shaft', [(0.0032, 0.088), (0.0032, 0.188), (0.0030, 0.190)], st, 40, 8, low=[(0.0032, 0.088), (0.0032, 0.190)]); same(mesh('tip', [(-0.0032, -0.0028, 0.186), (0.0032, -0.0028, 0.186), (0.0032, 0.0028, 0.186), (-0.0032, 0.0028, 0.186), (-0.0040, -0.0005, 0.200), (0.0040, -0.0005, 0.200), (0.0040, 0.0005, 0.200), (-0.0040, 0.0005, 0.200)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], st, 30))


@thing('xm-gadget', set=both, tex=128, tris=170, view=(24, 14), cage=0.002)
def gadget():
    """Paul's little old radio: a speaker, a dial with a red needle, two knobs, its aerial folded along the top"""
    f = pic('radio', 720, 420, '<rect width="720" height="420" fill="#8b9498"/><rect x="22" y="22" width="676" height="376" rx="26" fill="#6e777c"/><rect x="44" y="48" width="372" height="324" rx="18" fill="#2c3033"/>' + ''.join(f'<circle cx="{70 + i * 32}" cy="{76 + j * 30}" r="9" fill="#0c0d0e"/>' for i in range(11) for j in range(10)) + '<rect x="442" y="56" width="232" height="112" rx="12" fill="#f2e6bd"/><path d="M456 96H660" stroke="#3a3226" stroke-width="5"/>' + ''.join(f'<path d="M{462 + i * 24} 96v{-22 if i % 2 == 0 else -13}" stroke="#3a3226" stroke-width="5"/>' for i in range(9)) + '<text x="558" y="146" text-anchor="middle" font-family="Oswald" font-size="38" fill="#3a3226">88 FM 108</text><path d="M584 60V166" stroke="#d8231c" stroke-width="9"/><text x="558" y="386" text-anchor="middle" font-family="Oswald" font-size="30" fill="#d8dcde">VOLUME   TUNE</text>', 0.45, 1.3)
    bd = mat('shell', '#7d878c', 0.45); o = box('body', (0.120, 0.044, 0.070), bd, (0, 0, 0.035), r=0.006, seg=4, lo=1); same(place(mesh('face', [(-0.0555, 0, -0.0305), (0.0555, 0, -0.0305), (0.0555, 0, 0.0305), (-0.0555, 0, 0.0305)], [(0, 1, 2, 3)], f, None, [(0, 0), (1, 0), (1, 1), (0, 1)]), (0, -0.0224, 0.035)))
    kn = mat('knob', '#1b1d1f', 0.5)
    for i, x in enumerate((0.0175, 0.0405)): cyl('knob%d' % i, 0.0072, 0.0064, 0.0060, kn, (x, -0.022, 0.0250), (90, 0, 0), 40, 10, 0.0008)
    tube('aerial', [(-0.050, 0.012, 0.0725), (0.050, 0.012, 0.0725)], 0.0017, STEEL(), 10, 5, n=2, lon=1); same(box('hinge', (0.008, 0.008, 0.006), kn, (0.052, 0.012, 0.0725))); [onto(cyl('sc%d' % i, 0.0022, 0.0022, 0.0008, STEEL(), (x, -0.0215, z), (90, 0, 0), 20, None)) for i, (x, z) in enumerate(((-0.054, 0.006), (0.054, 0.006), (-0.054, 0.064), (0.054, 0.064)))]


@thing('xm-leaflets', set=both, tex=192, tris=80, view=(16, 10), cage=0.002)
def leaflets():
    """a handful of what's come through the door: a takeaway menu on top, a bingo night, a plain brown envelope, some offers"""
    menu = '<rect width="420" height="592" fill="#fff0a6"/><rect width="420" height="138" fill="#d8291c"/><text x="210" y="76" text-anchor="middle" font-family="Lobster" font-size="74" fill="#fff">Pizza!</text><text x="210" y="118" text-anchor="middle" font-family="Oswald" font-size="30" fill="#ffe28a">CHRISTMAS SPECIALS</text><circle cx="210" cy="268" r="104" fill="#d99a3c"/><circle cx="210" cy="268" r="88" fill="#f2c24a"/>' + ''.join(f'<circle cx="{210 + 52 * math.cos(a):.0f}" cy="{268 + 52 * math.sin(a):.0f}" r="17" fill="#b8281c"/>' for a in np.arange(5) * TAU / 5) + '<circle cx="210" cy="268" r="17" fill="#b8281c"/>' + ''.join(f'<rect x="40" y="{396 + i * 30}" width="{230 - i % 3 * 34}" height="9" fill="#7a5a2a"/><rect x="322" y="{396 + i * 30}" width="58" height="9" fill="#c03020"/>' for i in range(4)) + '<rect y="520" width="420" height="72" fill="#d8291c"/><text x="210" y="570" text-anchor="middle" font-family="Oswald" font-size="42" fill="#fff">2 FOR 1 TUESDAYS</text>'
    A = [('l3', '<rect width="420" height="592" fill="#b98d56"/><rect x="60" y="250" width="240" height="120" fill="#e8dcc0"/>'), ('l2', '<rect width="420" height="592" fill="#2a4ea0"/><text x="210" y="90" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="80" fill="#ffd84a">BINGO</text>'), ('l1', '<rect width="420" height="592" fill="#2f8a4a"/><text x="210" y="80" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="60" fill="#fff">OFFERS</text>'), ('l0', menu)]
    for i, (nm, b) in enumerate(A): o = box(nm, (0.105, 0.0030, 0.148), pic('art' + nm, 420, 592, b, 0.35, 0.6 if i < 3 else 1.5), (0, 0, 0), r=0.0004, seg=1, lo=0); same(o); warp(o, lambda P, i=i: P + np.c_[np.zeros(len(P)), (P[:, 2] / 0.074) ** 2 * 0.002 * (i - 1), np.zeros(len(P))]); place(o, ((1.5 - i) * 0.0050, 0.0066 - i * 0.0044, 0.074), (0, (i - 3) * -4.5 + (2 if i == 1 else 0), 0))


@thing('xm-cushion', set=both, tex=128, tris=220, view=(30, 30), cage=0.005)
def cushion():
    """a teal cushion lying down, in a cable knit, a button in its middle"""
    def kn(n): u, v, _ = n.xyz(); w = n.math('SINE', n.add(n.mul(u, 460), n.mul(n.math('SINE', n.mul(v, 150)), 2.2))); r = n.math('SINE', n.mul(v, 620)); h = n.add(n.mul(n.map(w, -1, 1), 0.75), n.mul(n.map(r, -1, 1), 0.25)); return dict(col=n.mix(n.mix('#1f4f55', '#2f7178', h), '#4b939a', n.map(n.noise(0.004, 3), 0.55, 0.8, 0, 0.5)), gloss=0.05, bump=n.bump(h, 0.0022))
    def half(sg): return lambda u, v: (lambda x, y: ((x * (1 - 0.055 * (1 - y * y))) * 0.170, (y * (1 - 0.055 * (1 - x * x))) * 0.170, sg * (0.055 * (np.maximum(1 - np.abs(x) ** 2.6, 0) * np.maximum(1 - np.abs(y) ** 2.6, 0)) ** 0.42 - 0.012 * np.exp(-(x * x + y * y) / 0.02))))(u * 2 - 1, v * 2 - 1)
    m = mat('knit', make=kn)
    for nm, sg in (('top', 1), ('under', -1)): o = grid(nm, half(sg), 90, 90, m, lo=(9, 9) if sg > 0 else (6, 6), smooth=80); [q.data.flip_normals() for q in (o, LOW[o.name]) if sg < 0]; place(o, (0, 0, 0.055))
    ball('button', 0.0095, mat('button', '#c9a24a', 0.5), (0, 0, 0.0995), (1, 1, 0.45), sub=3, lo=1)



# ------------------------------------------------------------------ a second sort of cracker for the places (every other one): green and gold, its ends cut in a fringe
@thing('xm-cracker', set=both, tex=256, tris=560, view=(0, 40), cage=0.0022)
def cracker2():
    w, h = 1760, 960; fl = lambda x, y, r, a: f'<g transform="translate({x} {y}) rotate({a}) scale({r})" stroke="#f0d58c" stroke-width="7" stroke-linecap="round" fill="none">' + ''.join(f'<g transform="rotate({q})"><path d="M0 -8V-60M0 -28L-15 -43M0 -28L15 -43M0 -44L-10 -55M0 -44L10 -55"/></g>' for q in range(0, 360, 60)) + '<circle r="8" fill="#f0d58c"/></g>'
    body = ''.join(fl(110 + i * 220, (j * 320 + (160 if i % 2 else 0)) % 960 + d, 1.35 if (i + j) % 2 else 0.95, i * 17 + j * 9) for i in range(8) for j in range(3) for d in (0, 960, -960)); f = svg('cracker2', w, h, f'<rect width="{w}" height="{h}" fill="#0f6a3c"/>{body}<rect x="470" width="34" height="{h}" fill="#e3bd5e"/><rect x="{w - 504}" width="34" height="{h}" fill="#e3bd5e"/><rect x="0" width="26" height="{h}" fill="#e3bd5e"/><rect x="{w - 26}" width="26" height="{h}" fill="#e3bd5e"/>')
    def card(n):
        c = n.img(f, n.uv(), 'REPEAT')[0]; q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], c); g = n.voronoi(0.0018); return dict(col=n.mix(c, n.scale(c, 1.4), n.mul(n.map(g, 0.2, 0.6), 0.5)), gloss=n.math('ADD', 0.55, n.mul(n.map(q.outputs[0], 0.4, 0.6), 0.75)), bump=n.bump(g, 0.00016))
    R = 0.0190; X = np.array([-110, -62, -56, -51, -46, 0, 46, 51, 56, 62, 110]) / 1000; K = np.array([1.04, 0.99, 0.80, 0.46, 0.86, 1.0, 0.86, 0.46, 0.80, 0.99, 1.04]); kn = np.linspace(0, 1, 11)
    def fn(u, v):
        a = u * TAU; x = np.interp(v, kn, X); k = np.interp(v, kn, K); p = ss(k, 0.97, 0.5); r = R * k * (1 + p * 0.20 * (np.abs(np.sin(a * 7 + np.sign(x) * 0.4)) - 0.6)) + 0.0004 * np.sin(x * 160 + a * 2); return x, np.cos(a) * r, R * 1.03 + np.sin(a) * r
    o = grid('skin', fn, 168, 400, mat('card2', make=card), lo=(14, 10), wrap=True, smooth=60)
    for q in (o, LOW[o.name]): me = q.data; vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); uv = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['src'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); me.uv_layers['src'].data.foreach_set('uv', np.stack([(pts(q)[vi, 0] + 0.110) / 0.220, uv[:, 0]], 1).astype('f').ravel())
    IN = mat('inside', '#e9dfca', 0.1, texel=0.4); G = mat('goldthread', '#d9b04c', 0.6, metal=True)
    for sg in (-1, 1): turn('in%d' % sg, [(0, 0), (R * 0.90, 0), (R * 1.03, 0.028)], IN, 48, 14); place(bpy.data.objects['in%d' % sg], (sg * 0.0818, 0, R * 1.03), (0, 90 * sg, 0)); torus('tie%d' % sg, R * 0.50, 0.0013, G, (sg * 0.051, 0, R * 1.03), (0, 90, 0), 48, 10, lo=(10, 4))


if __name__ == '__main__': make()
