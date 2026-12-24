# SANDY BAY, THE FAR END: what's in the wardrobes and the built-in cupboards, the bedrooms' furniture and drawers, the bathroom's and the en-suite's fittings, the corridor's bits.
# No photos: each is the same thing as the game drew before, made properly. (origin=(0, 0, 0): made round the point the level stands it at. x right, z up, front -y: the game's +z.)
import base
from base import *
from base import _tube
from tables import wood, OAK, board, bar, loft, corner, pair, pad, piping, tone, cloth, unseen, planks
from rooms import step, net, cotton, light, rod
O = dict(ref='-', origin=(0, 0, 0))
OAKY = ('#cf9a4c', '#b98238', '#a06d2b', '#7a4f1c')                                      # (the bedsides' honey oak)

# ------------------------------------------------------------------ what's shared
def chrome(texel=1.0): return mat('chrome%d' % (texel * 10), make=lambda n: dict(col=n.mix('#c2c7cb', '#e4e8ea', n.noise(0.03, 2)), gloss=0.8, metal=True), texel=texel)
def tone(c, k):
    """a shade lighter or darker, as '#rrggbb' (three numbers would be taken for light, not for a colour on a screen, and come out washed out)"""
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(int(c.lstrip('#')[i:i + 2], 16) * k))) for i in (0, 2, 4))
def white(name='white', col='#f2f2ef', gloss=0.5, texel=1.0): return mat(name, make=lambda n: dict(col=n.mix(col, tone(col, 0.94), n.map(n.noise(0.08, 3), 0.4, 0.75)), gloss=gloss), texel=texel)
def black(name='blk', col='#1b1b1d', gloss=0.45, texel=1.0): return mat(name, make=lambda n: dict(col=n.mix(col, tone(col, 1.35), n.noise(0.02, 3)), gloss=gloss), texel=texel)
def leather(name, a, b, gloss=0.4, texel=1.0):
    """fine-grained leather, a little darker in its creases"""
    def make(n): v = n.voronoi(0.0032, 'DISTANCE_TO_EDGE'); big = n.noise(0.05, 4); return dict(col=n.mix(n.mix(a, b, n.map(big, 0.3, 0.7)), tone(a, 0.6), n.map(v, 0.0, 0.10, 0.5, 0)), gloss=n.map(big, 0.3, 0.7, gloss * 0.8, gloss), bump=n.bump(n.map(v, 0, 0.25), 0.0005))
    return mat(name, make=make, texel=texel)
def terry(name, col, texel=1.0, deep=0.0022, size=0.005):
    """towelling: little loops all over"""
    def make(n): v = n.voronoi(size); s = n.noise(size * 0.7, 3, 0.7); h = n.add(n.mul(n.map(v, 0.0, 0.8, 1, 0), 0.6), n.mul(s, 0.4)); return dict(col=n.mix(tone(col, 0.72), tone(col, 1.08), n.map(h, 0.25, 0.75)), gloss=0.03, bump=n.bump(h, deep))
    return mat(name, make=make, texel=texel)
def knit(name, col, pitch=0.007, texel=1.0, deep=0.0018, axis='x', gloss=0.04, dark=0.62):
    """stocking stitch: columns of little Vs running up it (axis: which way it's counted across)"""
    def make(n):
        x, y, z = n.xyz(); u = x if axis == 'x' else y; f = n.math('FRACT', n.mul(u, 1 / pitch)); t = n.math('ABSOLUTE', n.math('SUBTRACT', f, 0.5)); v = n.math('FRACT', n.add(n.mul(n.add(z, n.mul(y if axis == 'x' else x, 0.6)), 1 / (pitch * 0.85)), n.mul(t, 1.6))); h = n.mul(n.map(t, 0.0, 0.16), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)), 0.05, 0.42, 1, 0.25)); fz = n.noise(0.0025, 3); q = n.add(n.mul(h, 0.8), n.mul(fz, 0.2)); return dict(col=n.mix(tone(col, dark), tone(col, 1.1), n.map(q, 0.1, 0.85)), gloss=gloss, bump=n.bump(q, deep))
    return mat(name, make=make, texel=texel)
def weave(name, fn, gloss=0.08, texel=1.0, deep=0.0005):
    """a printed or woven cloth: fn(n, x, y, z) -> its colour"""
    return mat(name, texel=texel, make=lambda n: dict(col=fn(n, *n.xyz()), gloss=gloss, bump=n.bump(n.noise(0.0035, 3, 0.65), deep)))
def stripes(name, a, b, w, axis='z', k=0.5, **o):
    """b stripes on a, w apart (k of each stripe is b)"""
    return weave(name, lambda n, x, y, z: n.mix(a, b, n.map(n.math('FRACT', n.mul(dict(x=x, y=y, z=z)[axis], 1 / w)), k - 0.03, k + 0.03, 1, 0)), **o)
def ditsy(name, ground, cols, size=0.030, r=0.32, leaf=None, **o):
    """little flowers scattered over a plain ground"""
    def fn(n, x, y, z):
        d = n.voronoi(size); c = n.xyz(n.voronoi(size, out='Color')); pick = c[0]; col = n.ramp(pick, [(i / len(cols), q) for i, q in enumerate(cols)]); ang = n.noise(size * 0.22, 1); p = n.add(d, n.mul(n.math('SUBTRACT', ang, 0.5), 0.35)); base_ = ground
        if leaf: base_ = n.mix(ground, leaf, n.map(n.voronoi(size * 0.8, at=n.add(0, 0) if False else n.vec(n.add(x, 0.31), n.add(y, 0.17), n.add(z, 0.23))), 0.16, 0.20, 1, 0))
        q = n.mix(base_, col, n.map(p, r - 0.03, r + 0.03, 1, 0)); return n.mix(q, '#f7e6a0', n.map(p, 0.09, 0.12, 1, 0))
    return weave(name, fn, **o)
def label(name, pic, gloss=0.45, texel=2.0): return mat(name, make=lambda n: dict(col=n.img(pic)[0], gloss=gloss), texel=texel)
def folded(name, w, d, h, n, m, at=(0, 0, 0), rot=0, seed=1, lo=1, wob=0.0035, stitch=None):
    """something soft folded into n layers, w across, d front to back, h high, standing on `at`: the layers show round its edges"""
    t = h / n; g = random.Random(seed)
    for i in range(n):
        ww, dd = w - g.uniform(0, 0.010), d - g.uniform(0, 0.010); r = t * 0.5
        o = pad(f'{name}l{i}', ww, dd, [(r * (1 - math.sin(a)) + 0.0005, t / 2 - math.cos(a) * (t / 2 + 0.0006)) for a in np.linspace(0.12, math.pi - 0.12, 9)] + [(r + 0.03, t + 0.0016), (r + 0.06, t + 0.0018)], [(0, 0), (0, t)], 0.022, m, (6, 1), at=(g.uniform(-0.002, 0.002), g.uniform(-0.002, 0.002), i * t))
        warp(o, lambda P: P + np.stack([noise(P * (1, 1, 0) + (0, 0, i * 0.01), 0.11, seed + 7, 2) * wob, noise(P * (1, 1, 0), 0.10, seed + 9, 2) * wob, noise(P * (1, 1, 0.3), 0.09, seed + 11, 2) * wob * 0.8], 1)); onto(o); place(o, at, (0, 0, rot))
    if stitch: q = onto(tube(name + 'st', [(-w / 2 + 0.02, -d * 0.18, h + 0.0012), (0, -d * 0.18, h + 0.0016), (w / 2 - 0.02, -d * 0.18, h + 0.0012)], 0.0016, stitch, 8, 4)); place(q, at, (0, 0, rot))
    k = 0.007; c = box(name, (w - 2 * k, d - 2 * k, h - 2 * k), m, (0, 0, h / 2)); LOW.pop(c.name, None); q = box(name + '_lo', (w - 0.004, d - 0.004, h), m, (0, 0, h / 2), r=min(h * 0.24, 0.016), seg=1, lo=0) if lo else box(name + '_lo', (w - 0.004, d - 0.004, h), m, (0, 0, h / 2))
    z = LOW.pop(q.name, None)
    if z and not isinstance(z, str): bpy.data.objects.remove(z)
    return place(pair(c, q), at, (0, 0, rot))
def ring_edge(rx, ry, n, p=2.0): return [(math.copysign(abs(math.cos(a)) ** (2 / p), math.cos(a)) * rx, math.copysign(abs(math.sin(a)) ** (2 / p), math.sin(a)) * ry) for a in np.arange(n) / n * TAU]
def turned(name, prof, m, lp=None, n=10, seg=80, mats=None, lmats=None, **k):
    """lathe(), its light one turned from a plainer outline (lp)"""
    o = lathe(name, prof, m, seg, None, mats=mats, **k); l = lathe(name + '_lo', lp or prof, m, n, None, 60, mats=lmats, **{q: v for q, v in k.items() if q == 'squash'}); LOW.pop(l.name, None); LOW[o.name] = l; return o
def screw(name, at, r=0.0032, face='y', m=None):
    """a cross-head screw, flush"""
    o = cyl(name, r, r, 0.0012, m or chrome(), (0, 0, 0), (0, 0, 0), 20, None, 0.0004); s = box(name + 's', (r * 1.3, r * 0.3, 0.0005), mat('slot', '#26262a', 0.2), (0, 0, 0.0012)); s2 = box(name + 't', (r * 0.3, r * 1.3, 0.0005), mat('slot'), (0, 0, 0.0012))
    for q in (o, s, s2): place(q, at, dict(y=(90, 0, 0), z=(0, 0, 0), x=(0, 90, 0))[face]); onto(q)


# ------------------------------------------------------------------ THE RED BEDROOM'S WARDROBE: Nan's clothes on their hangers. x along the rail (its middle nought), z = 0 the rail; each one's as wide as the wardrobe's deep (y)
def less(lo, far, k=0.55):
    """the light one's faces that far(their middle) says are hardly seen get a smaller share of the picture"""
    m = lo.data.materials[0].copy(); m['texel'] = float(lo.data.materials[0].get('texel', 1)) * k; lo.data.materials.append(m); j = len(lo.data.materials) - 1
    for p in lo.data.polygons:
        if far(p.center): p.material_index = j
    return lo
def outwards(o):
    """a closed skin whose faces were made looking inwards (then it bakes dark, in patches): turned round"""
    b = bmesh.new(); b.from_mesh(o.data); v = b.calc_volume(signed=True); b.free()
    if v < 0: o.data.flip_normals()
    return o
def garment(i, x0, L, m, hw=0.185, ht=0.022, flare=1.0, sleeve=0.46, srx=0.016, sry=0.043, yaw=0.0, seed=1, hang='#c89c62', cuff=None, neck=None, collar=None, buttons=None, belt=None, fold=0.008, low=0.03, waist=1.0, drop=0.075, extra=None, sm_=None):
    P = lambda o: place(o, (x0, 0, 0), (0, 0, yaw)); T0 = -drop; ns = []
    top = lambda y: T0 - 0.062 * np.clip((np.abs(y) - 0.055) / (hw - 0.055), 0, 1.1) ** 1.15 - low * (1 - np.clip(np.abs(y) / 0.062, 0, 1) ** 2) * (np.abs(y) < 0.062)
    def shell(fine):
        def f(U, V):
            a = U * TAU; c, s = np.cos(a), np.sin(a); q = np.sign(c) * np.abs(c) ** 0.62; w = hw * (1 - (1 - waist) * np.exp(-((V - 0.62) / 0.16) ** 2)) * (1 + (flare - 1) * np.clip(1 - V / 0.7, 0, 1) ** 1.2); y = q * (w + (hw - w) * step(V, 0.8, 1.0)); zt = top(q * hw); zb = T0 - L + 0.012 * np.cos(q * 3); z = zb + (zt - zb) * V
            t = (ht * (0.62 + 0.38 * np.sin(np.clip(V * 1.25, 0, 1) * math.pi) ** 0.6) * (1 + (flare - 1) * 0.5 * np.clip(1 - V / 0.7, 0, 1))) * (1 - 0.72 * step(V, 0.88, 1.0)); x = np.sign(s) * np.abs(s) ** 0.8 * t
            N_ = lambda k, sz, sd: noise(np.stack([y.ravel(), (z * 0.18).ravel(), (0 * z + k).ravel()], 1), sz, seed + sd, 2).reshape(z.shape)
            x = x + fold * 1.6 * N_(0, 0.10, 1) * np.clip(1.15 - V, 0, 1) + (fold * 0.35 * N_(np.sign(s) * 3, 0.034, 2) * np.clip(1.1 - V, 0, 1) if fine else 0)
            shut = V < 0.006; return np.where(shut, x * 0.08, x), np.where(shut, y * 0.97, y), np.where(shut, z + 0.012, z)
        return f
    o = grid(f'g{i}', shell(True), 120, 150, m, None, 70, True); outwards(o); vv = [0, 0.012, 0.22, 0.44, 0.66, 0.82, 0.92, 1.0]
    U, V = np.meshgrid(np.linspace(0, 1, 13), vv); X, Y, Z = shell(False)(U, V); R = [[(X[j, k], Y[j, k], Z[j, k]) for k in range(12)] for j in range(len(vv))]; lo = loft(f'g{i}_lo', R, m, (False, False), 60); LOW[o.name] = less(lo, lambda c: c.y > -0.02); P(o)
    # the hanger: wood, its shoulders showing through the neck, a chrome hook over the rail
    hk = [(0, 0, -0.052 - drop + 0.075), (0, 0, -0.026)] + [(0, math.sin(a) * 0.0145 * -1, math.cos(a) * -0.0145) for a in np.radians([20, 60, 105, 150, 195, 240, 275])]; hk[0] = (0, 0, T0 - 0.004); P(tube(f'hk{i}', hk, 0.0017, chrome(0.5), 8, 3, 3, 1))
    hm = mat('hang' + hang, make=lambda n: dict(col=n.mix(hang, tone(hang, 0.78), n.noise(0.02, 3, at=n.scale(n.obj(), (1, 0.12, 1)))), gloss=0.55)); P(tube(f'hg{i}', [(0, y, T0 - 0.010 - 0.055 * (abs(y) / hw) ** 1.3) for y in (-hw * 0.72, -hw * 0.4, 0, hw * 0.4, hw * 0.72)], [0.0035, 0.0050, 0.0085, 0.0050, 0.0035], hm, 12, 4, 4, 1, flat=0.9))
    if sleeve:
        for s in (-1, 1):
            tip = (0, s * (hw - 0.020), T0 - 0.072); path = [tip, (0.002, s * (hw + 0.006), T0 - 0.115), (0.006, s * (hw + 0.013), T0 - 0.24 if sleeve > 0.3 else T0 - 0.15), (0.004 * s, s * (hw + 0.004), T0 - 0.06 - sleeve)]
            def tb(nm, k, sd, fine):
                C = curve([np.array(p) for p in path], k); n = len(C); Rr = []
                for j, p in enumerate(C):
                    v = j / (n - 1); a = np.arange(sd) / sd * TAU; w1 = sry * (0.55 + 0.45 * min(1, v * 5)) * (1 - 0.26 * v); w0 = srx * (0.5 + 0.5 * min(1, v * 5)); wr = (noise(np.stack([a * 0.02, a * 0 + v * sleeve, a * 0 + s], 1), 0.045, seed + 5, 2) * 0.0035 if fine else 0) * min(1, (1 - v) * 6); Rr.append([(p[0] + math.cos(q) * w0 + (wr[z] if fine else 0), p[1] + math.sin(q) * w1 * 0.62, p[2]) for z, q in enumerate(a)])
                return loft(nm, Rr, sm_ or m, (False, True), 60)
            q = tb(f's{i}{s}', 16, 28, True); LOW[q.name] = less(tb(f's{i}{s}_lo', 1, 6, False), lambda c: s > 0, 0.5); P(q)
            if cuff: P(onto(tube(f'cf{i}{s}', [(0.004 * s + math.cos(a) * srx * 1.04, s * (hw + 0.004) + math.sin(a) * sry * 0.74 * 0.62 * 1.05, T0 - 0.06 - sleeve + 0.026) for a in np.linspace(0, TAU, 17)[:-1]], 0.0022, cuff, 8, 3, 2, 1, True)))
    if neck:      # a bound or ribbed neck
        P(onto(tube(f'nk{i}', [((1 if b else -1) * 0.0075 * math.cos(y / 0.075 * 1.4), y, float(top(np.array(y))) + 0.002) for b, L_ in ((0, np.linspace(-0.066, 0.066, 12)), (1, np.linspace(0.066, -0.066, 12))) for y in L_], 0.0048, neck, 10, 4, 1, 1, True)))
    if collar:      # a shirt's collar: a turned-down band round the neck
        for s in (-1, 1):
            q = net(f'cl{i}{s}', lambda a, b, s=s: np.stack([s * (0.010 + 0.007 * np.sin(b / 0.05 * math.pi / 2) + 0.004 * np.cos(a / 0.075 * 1.4)), a * (1 + b * 1.2), T0 + 0.012 - 0.030 * (1 - np.abs(a) / 0.07) * (1 if s < 0 else 0.35) - b], 1), [-0.066, -0.03, 0, 0.03, 0.066], [0, 0.048], collar, 6, 70, front=(s, 0, 0)); P(q)
            if s < 0: ns.append(q)
    if buttons:
        c, nb, sz = buttons; bm = mat('btn' + c, c, 0.6)
        P(onto(tube(f'pl{i}', [(-ht * 1.02 - 0.001, 0.012, T0 - 0.04), (-ht * 1.12 - 0.001, 0.012, T0 - L * 0.5), (-ht * 0.75 - 0.001, 0.012, T0 - L + 0.01)], 0.0012, mat('seam', '#00000', 0.05) if False else m, 6, 3, 10, 1)))
        for j in range(nb): z = T0 - 0.05 - (L - 0.09) * j / max(1, nb - 1); P(onto(cyl(f'bt{i}{j}', sz, sz, 0.006, bm, (-ht * 1.05 + 0.002, 0, z), (0, -90, 0), 20, None, 0.001)))
    if belt: P(onto(tube(f'be{i}', [(math.cos(a) * ht * 1.16, math.sin(a) * hw * waist * 1.01, T0 - L * 0.42) for a in np.linspace(0, TAU, 25)[:-1]], 0.011, belt, 8, 3, 1, 1, True, flat=1.0)))
    if extra: extra(P, T0, hw, ht)

def trousers(i, x0, L, m, yaw=0.0, seed=1, hang='#2a2a2c'):
    """folded over the hanger's bar, their creases down the front"""
    P = lambda o: place(o, (x0, 0, 0), (0, 0, yaw)); T0 = -0.13
    P(tube(f'hk{i}', [(0, 0, -0.056), (0, 0, -0.026)] + [(0, -math.sin(a) * 0.0145, -math.cos(a) * 0.0145) for a in np.radians([20, 60, 105, 150, 195, 240, 275])], 0.0017, chrome(0.5), 8, 3, 3, 1)); hm = mat('hang' + hang, hang, 0.5)
    P(tube(f'hg{i}', [(0, -0.19, T0 + 0.006), (0, -0.185, T0 + 0.020), (0, -0.09, T0 + 0.055), (0, 0, T0 + 0.072), (0, 0.09, T0 + 0.055), (0, 0.185, T0 + 0.020), (0, 0.19, T0 + 0.006), (0, 0.17, T0), (0, 0, T0), (0, -0.17, T0)], 0.0058, hm, 10, 4, 3, 1, True))
    prof = [(-0.017, T0 - L), (-0.020, T0 - L * 0.6), (-0.017, T0 - 0.05), (-0.011, T0 - 0.004), (0, T0 + 0.0085), (0.011, T0 - 0.004), (0.017, T0 - 0.05), (0.021, T0 - L * 0.55), (0.018, T0 - L * 0.93)]
    def f(a, b): t = np.array(curve(prof, 1)); s = np.linspace(0, 1, len(t)); x, z = np.interp(b, s, t[:, 0]), np.interp(b, s, t[:, 1]); w = 0.125 + 0.03 * np.abs(b - 0.5) * 2; q = noise(np.stack([a, b * 0.25, 0 * a], 1), 0.05, seed, 2) * 0.004 * np.abs(b - 0.5) * 2; return np.stack([x + q, a * w, z], 1)
    P(net(f'g{i}', f, [-1, -0.45, 0.45, 1], np.linspace(0, 1, 9), m, 14, front=(0, 0, 1)))
    for s in (-1, 1): P(net(f'gs{i}{s}', lambda a, b, s=s: np.stack([a * np.interp(b, [0, 0.5, 0.94, 1], [0.017, 0.020, 0.016, 0.004]), 0 * a + s * (0.125 + 0.03 * (1 - b)), T0 - L * (1 - b) + 0.004 * b], 1), [-1, 1], [0, 0.5, 0.94, 1], m, 8, front=(0, s, 0)))
    P(net(f'gb{i}', lambda a, b: np.stack([b * 0.017, a * 0.153, 0 * a + T0 - L * 0.98], 1), [-1, 1], [-1, 1], m, 2, front=(0, 0, -1)))
    for s in (-1, 1): P(onto(tube(f'cr{i}{s}', [(-0.0165, s * 0.07, T0 - 0.03), (-0.0205, s * 0.075, T0 - L * 0.55), (-0.0175, s * 0.08, T0 - L + 0.004)], 0.0016, m, 6, 3)))

SPREAD, CLOSE = (-1.2, 0.30), (-0.548, 0.137)
@thing('sc-robe', set='sandybay', tex=384, tris=3200, cage=0.017, view=(62, 6), **O)
def sc_robe():
    X = lambda i: SPREAD[0] + i * SPREAD[1]      # (made well apart, so the light gets between them, and hung close together afterwards: close_up below)
    rib = lambda c: knit('rib' + c, c, 0.005, axis='y')
    garment(0, X(0), 0.60, knit('red', '#b3142a', 0.011, axis='y'), yaw=4, seed=1, cuff=rib('#8f0f20'), neck=rib('#8f0f20'), buttons=('#d8b45a', 5, 0.0075), srx=0.019)                                   # a red cardigan, gold buttons
    garment(1, X(1), 0.84, ditsy('blouse', '#efe3d2', ['#c8506a', '#6d86b0', '#d98a4a'], 0.050, 0.30, '#8aa37a'), yaw=-3, seed=2, flare=1.12, collar=cotton('bcl', '#f3e9db', '#e8dccb'), fold=0.012, sleeve=0.40)  # a cream tunic with little flowers
    garment(2, X(2), 1.10, weave('denimdress', lambda n, x, y, z: n.mix(n.mix('#5a6a8a', '#475775', n.noise(0.004, 3, at=n.scale(n.obj(), (1, 1, 0.12)))), '#f2efe6', n.map(n.voronoi(0.034, rand=0.0), 0.17, 0.21, 1, 0))), hw=0.175, yaw=2, seed=3, flare=1.22, waist=0.86, sleeve=0.20, belt=leather('belt', '#5b3a22', '#744c2c'), fold=0.016)   # a blue spotted dress and its belt
    garment(3, X(3), 0.62, stripes('pink', '#c87a9a', '#f3dfe6', 0.034, 'z', 0.42), yaw=-5, seed=4, collar=cotton('pcl', '#f3dfe6', '#ead0da'), buttons=('#ffffff', 6, 0.005))                                              # a pink striped blouse
    trousers(4, X(4), 0.58, weave('trs', lambda n, x, y, z: n.mix('#26262b', '#34343b', n.noise(0.003, 3))), 3, 5)                                                                                               # her smart black trousers
    garment(5, X(5), 1.08, cloth('camel', '#c9a878', 1.0, 0.8, 1.15), yaw=-2, seed=6, ht=0.027, flare=1.08, srx=0.021, sry=0.05, collar=cloth('camel', ''), buttons=('#6a4a2a', 4, 0.011), fold=0.007)                          # a long camel coat-dress
    garment(6, X(6), 0.60, ditsy('spots', '#a5122a', ['#ffffff', '#f7efe8'], 0.034, 0.24), yaw=5, seed=7, neck=cotton('rn', '#8a0e20'), sleeve=0.30, fold=0.011, hang='#e9e4da')                                          # a red spotted top
    garment(7, X(7), 0.82, knit('cable', '#e8d8c8', 0.018, axis='y', deep=0.003), yaw=-4, seed=8, ht=0.030, srx=0.024, sry=0.052, cuff=rib('#dccab8'), neck=rib('#dccab8'), low=0.012, fold=0.005)                              # a chunky cream jumper dress
    garment(8, X(8), 1.10, ditsy('evening', '#3c4d6e', ['#c9d4ea', '#8fa3cf', '#e9eef8'], 0.060, 0.34, '#7d95ac'), hw=0.172, yaw=3, seed=9, flare=1.28, waist=0.84, sleeve=0.0, fold=0.018, neck=cotton('en', '#33425f'))            # her best blue dress

@thing('sc-jumpers', set='sandybay', tex=160, tris=420, cage=0.009, view=(28, 22), **O)
def sc_jumpers():
    z = 0
    for i, (m, w, d, h, rx, x, y) in enumerate(((knit('jb', '#d2bfab', 0.0125, deep=0.0030), 0.31, 0.27, 0.078, 2, -0.004, 0.0), (stripes('js', '#8f949a', '#e9e7e2', 0.03, 'x', 0.35), 0.30, 0.26, 0.066, -3, 0.006, 0.004), (knit('jm', '#bd98ab', 0.0120, deep=0.0028), 0.30, 0.265, 0.082, 1.5, -0.002, -0.004), (knit('jc', '#ece7de', 0.0165, deep=0.0040), 0.29, 0.25, 0.088, -2, 0.004, 0.006))):
        folded('j%d' % i, w, d, h, 3, m, (x, y, z), rx, seed=i + 3); z += h - 0.004
    # the top one's neck, ribbed, folded uppermost
    rb = knit('rib', '#e2dccf', 0.0042); o = tube('neck', [(math.cos(a) * 0.062 + 0.004, math.sin(a) * 0.026 - 0.082, z + 0.003 + 0.002 * math.sin(a * 2)) for a in np.linspace(0, TAU, 17)[:-1]], 0.0095, rb, 12, 4, 3, 1, True); lo = _tube('neck_lo', [Vector((math.cos(a) * 0.062 + 0.004, math.sin(a) * 0.026 - 0.082, z + 0.002)) for a in np.linspace(0, TAU, 11)[:-1]], [0.0085] * 10, rb, 4, True); LOW[o.name] = lo

@thing('sc-shoeboxes', set='sandybay', tex=192, tris=140, cage=0.004, view=(24, 20), **O)
def sc_shoeboxes():
    """three of them, stacked; their ends (0.22 wide) to the front"""
    F = '<rect width="600" height="380" fill="%s"/>'
    a = svg('sc_box1', 600, 380, F % '#e9e1d1' + '<rect x="60" y="70" width="480" height="240" rx="8" fill="#fbf8f0" stroke="#8a7a5c" stroke-width="5"/><text x="300" y="160" font-family="Playfair Display" font-weight="700" font-size="82" fill="#4a3a22" text-anchor="middle">Comfy Step</text><text x="300" y="262" font-family="Montserrat" font-weight="700" font-size="62" fill="#4a3a22" text-anchor="middle">LADIES 4</text>')
    b = svg('sc_box2', 600, 380, F % '#26262a' + '<text x="300" y="190" font-family="Anton" font-size="170" fill="#f4f4f2" text-anchor="middle" letter-spacing="8">STRIDE</text><text x="300" y="300" font-family="Montserrat" font-weight="600" font-size="80" fill="#d8b45a" text-anchor="middle">UK 4</text>')
    c = svg('sc_box3', 600, 380, F % '#c4142c' + '<rect x="80" y="80" width="440" height="220" fill="#fffaf0" transform="rotate(-2 300 190)"/><text x="300" y="168" font-family="Kaushan Script" font-weight="700" font-size="100" fill="#1a3a8a" text-anchor="middle" transform="rotate(-2 300 190)">Dancing</text><text x="300" y="268" font-family="Kaushan Script" font-weight="700" font-size="92" fill="#1a3a8a" text-anchor="middle" transform="rotate(-2 300 190)">shoes</text>')
    z = 0
    for i, (p, col, lid, yaw, x) in enumerate(((a, '#e8e0d0', '#d8d0c0', 1.5, 0.002), (b, '#2a2a2e', '#1a1a1e', -2.5, -0.004), (c, '#c8102e', '#a80a1e', 3, 0.004))):
        def card(n, col=col): return dict(col=n.mix(col, tone(col, 0.96), n.map(n.noise(0.15, 3), 0.35, 0.7)), gloss=0.35)
        k = mat('card%d' % i, make=card); l = mat('lid%d' % i, make=lambda n, lid=lid: dict(col=n.mix(lid, tone(lid, 0.96), n.map(n.noise(0.15, 3), 0.35, 0.7)), gloss=0.35))
        put = lambda o: place(o, (x, 0, z), (0, 0, yaw)); put(box('b%d' % i, (0.212, 0.312, 0.104), k, (0, 0, 0.052), r=0.0015, seg=2, lo=0)); put(box('l%d' % i, (0.221, 0.321, 0.040), l, (0, 0, 0.122), r=0.002, seg=2, lo=0))
        q = grid('f%d' % i, lambda U, V: ((U - 0.5) * 0.168, 0 * U - 0.1566, 0.0005 + V * 0.1005), 2, 2, label('lab%d' % i, p), None); put(onto(q)); put(onto(tube('e%d' % i, [(-0.1105, -0.1605, 0.1025), (0.1105, -0.1605, 0.1025)], 0.0009, k, 6, 3, 1, 1))); z += 0.1425
    for o in [o for o in bpy.data.objects if o.name in LOW and not isinstance(LOW[o.name], str)]: less(LOW[o.name], lambda c: c.y > -0.10, 0.45)

@thing('sc-hats', set='sandybay', tex=192, tris=1000, cage=0.007, view=(20, 24), **O)
def sc_hats():
    """on the shelf over the coats: a straw sunhat, a burgundy felt hat, a striped scarf folded up. x along the shelf (left: the front door's end), y into the cupboard"""
    def straw(n): x, y, z = n.xyz(); r = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); a = n.math('ARCTAN2', x, y); w = n.mul(n.math('SINE', n.mul(n.add(r, n.mul(z, 1.0)), 900)), n.math('SINE', n.mul(a, 90))); return dict(col=n.ramp(n.add(n.mul(w, 0.25), n.mul(n.noise(0.01, 3), 0.9)), [(0.2, '#a98f5c'), (0.5, '#d9c594'), (0.8, '#f0e3bd')]), gloss=0.12, bump=n.bump(n.map(w, -1, 1), 0.0012))
    def hat(nm, prof, m, band, wob, at, seed, rake=0):
        o = lathe(nm, curve(prof, 6), m, 96, None, 60); lo = lathe(nm + '_lo', [prof[k] for k in (0, 2, 4, 5, 7, 8, len(prof) - 1)], m, 18, None, 60); LOW.pop(lo.name, None); LOW[o.name] = lo
        def f(P): a = np.arctan2(P[:, 1], P[:, 0]); r = np.hypot(P[:, 0], P[:, 1]); k = np.clip((r - 0.075) / 0.06, 0, 1); return np.c_[P[:, 0] * 1.0, P[:, 1] * 1.12, P[:, 2] + k * wob * (np.sin(a * 2 + seed) + 0.5 * np.sin(a * 3 + seed * 2))]
        warp(o, f); place(o, at, (rake, 0, 0)); return o
    S1 = [(0.0, 0.004), (0.070, 0.004), (0.150, -0.002), (0.151, 0.0), (0.142, 0.004), (0.088, 0.010), (0.084, 0.020), (0.082, 0.050), (0.076, 0.084), (0.055, 0.103), (0.02, 0.108), (0.0, 0.108)]
    hat('sun', S1, mat('straw', make=straw), None, 0.007, (0.172, 0.02, 0.010), 1)
    rb = weave('ribbon', lambda n, x, y, z: n.mix('#22365e', '#1a2b4e', n.math('FRACT', n.mul(z, 350))), 0.3); q = lathe('band', [(0.0865, 0.012), (0.0868, 0.014), (0.0845, 0.040), (0.0838, 0.041)], rb, 96, None, 60); place(q, (0.172, 0.02, 0.010), scale=(1, 1.12, 1)); onto(q)
    for s in (-1, 1): place(onto(ball('bow%d' % s, 0.021, rb, scale=(1, 0.45, 0.62), sub=3)), (0.172 + s * 0.021, -0.078, 0.038), (0, s * 14, 0))
    onto(ball('knot', 0.009, rb, (0.172, -0.082, 0.038), (1, 0.8, 1), sub=3))
    S2 = [(0.0, 0.002), (0.080, 0.002), (0.112, -0.004), (0.1135, -0.001), (0.108, 0.006), (0.089, 0.020), (0.086, 0.040), (0.084, 0.070), (0.076, 0.102), (0.052, 0.122), (0.02, 0.128), (0.0, 0.128)]
    fm = mat('felt', make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.002, 4, 0.7), 0.7), n.mul(n.noise(0.03, 2), 0.3)), [(0.3, '#4e1c28'), (0.55, '#6f2b3c'), (0.75, '#8a3d50')]), gloss=0.06, bump=n.bump(n.noise(0.002, 4, 0.7), 0.0006)))
    hat('cloche', S2, fm, None, 0.006, (-0.060, 0.065, 0.016), 4); g = weave('gros', lambda n, x, y, z: n.mix('#2a1218', '#3a1a22', n.math('FRACT', n.mul(z, 350))), 0.25); q = lathe('band2', [(0.0905, 0.022), (0.0908, 0.024), (0.0880, 0.046), (0.0874, 0.047)], g, 96, None, 60); place(q, (-0.060, 0.065, 0.016), scale=(1, 1.12, 1)); onto(q)
    for k in range(9): a = k / 9 * TAU; onto(place(ball('pt%d' % k, 0.013, fm, scale=(1, 0.35, 0.6), sub=3), (-0.005 + math.cos(a) * 0.013, -0.023, 0.056 + math.sin(a) * 0.013), (0, -math.degrees(a), 32)))
    onto(ball('ptc', 0.007, mat('pearl', '#efe6d6', 0.7), (-0.005, -0.035, 0.056), sub=3))
    # the scarf, folded, its tassels hanging out at the front
    sc = weave('scarf', lambda n, x, y, z: n.mix(n.mix('#2c3b5e', '#22304f', n.noise(0.003, 3)), '#dfe3ea', n.map(n.math('FRACT', n.mul(x, 1 / 0.048)), 0.40, 0.44, 0, 1)), 0.05, 1.0, 0.0011); folded('sc', 0.15, 0.24, 0.058, 4, sc, (-0.243, 0.070, 0), 0, 9)
    for k in range(16): x = -0.310 + k * 0.009; onto(tube('t%d' % k, [(x, -0.049, 0.020), (x + 0.001, -0.059, 0.014), (x, -0.0615, 0.001)], [0.0022, 0.0026, 0.0014], mat('tas', '#cfd4de' if False else '#d5d9e2', 0.05), 6, 3, 3, 1))


# ------------------------------------------------------------------ THE CUPBOARD BY THE FRONT DOOR
@thing('sc-post', set='sandybay', tex=192, tris=200, cage=0.004, view=(18, 26), **O)
def sc_post():
    """on the front of the same shelf: a bundle of post in a red elastic band, two piles of leaflets"""
    env = svg('sc_env', 600, 440, '<rect width="600" height="440" fill="#f3eee2"/><path d="M0 0 L300 210 L600 0" fill="none" stroke="#ddd5c4" stroke-width="0"/><rect x="470" y="30" width="96" height="112" fill="#b3142a"/><circle cx="518" cy="84" r="34" fill="#e8b4ba"/><path d="M430 60 q40 -20 80 0 q40 20 70 0 M430 85 q40 -20 80 0 q40 20 70 0 M430 110 q40 -20 80 0 q40 20 70 0" fill="none" stroke="#33333a" stroke-width="5" opacity=".7"/><g fill="#26324f" font-family="Kaushan Script" font-size="46"><text x="120" y="230">Joan</text><text x="120" y="290">Sandy Bay</text><text x="120" y="350">Canvey Island</text></g>')
    y = [0.0]; g = random.Random(4)
    for i, col in enumerate(('#f4f0e6', '#c8102e', '#ece4d4', '#1e5a2a', '#f4f0e6', '#d9c79a', '#f4f0e6')):
        t = 0.0095; o = box('e%d' % i, (0.112, 0.150, t), mat('env' + col, col, 0.12), (g.uniform(-0.004, 0.004), g.uniform(-0.005, 0.005), y[0] + t / 2), (0, 0, g.uniform(-5, 5)), 0.003, 2, 0); place(o, (-0.03, -0.125, 0)); onto(o) if i not in (0, 3, 6) else None; y[0] += t
    q = grid('top', lambda U, V: (-0.03 + (0.5 - V) * 0.108, -0.125 + (U - 0.5) * 0.146, 0 * U + y[0] + 0.0006), 2, 2, label('env', env, 0.12, 1.6), None); onto(q)
    place(q, (0, 0, 0)); bd = mat('band', '#c8102e', 0.3); onto(tube('band', [(-0.088, -0.12, 0.002), (-0.0885, -0.122, y[0] * 0.5), (-0.086, -0.123, y[0] + 0.0012), (-0.03, -0.124, y[0] + 0.0014), (0.026, -0.125, y[0] + 0.0012), (0.0285, -0.124, y[0] * 0.5), (0.028, -0.122, 0.002)], 0.0022, bd, 8, 3, 6, 1))
    P = svg('sc_pizza', 400, 600, '<rect width="400" height="600" fill="#ffd84a"/><rect y="0" width="400" height="130" fill="#c8102e"/><text x="200" y="92" font-family="Anton" font-size="82" fill="#fff" text-anchor="middle">PIZZA</text><circle cx="200" cy="300" r="135" fill="#d98a3a"/><circle cx="200" cy="300" r="118" fill="#f2c14e"/><g fill="#a8221c"><circle cx="150" cy="260" r="22"/><circle cx="240" cy="240" r="22"/><circle cx="262" cy="330" r="22"/><circle cx="180" cy="360" r="22"/><circle cx="205" cy="295" r="20"/></g><text x="200" y="545" font-family="Anton" font-size="92" fill="#1a3a8a" text-anchor="middle">2 for £10</text>')
    Q = svg('sc_bingo', 400, 600, '<rect width="400" height="600" fill="#6dcfcf"/><text x="200" y="140" font-family="Fredoka" font-weight="700" font-size="104" fill="#ffffff" stroke="#c8508a" stroke-width="6" text-anchor="middle">BINGO</text>' + ''.join(f'<circle cx="{x}" cy="{y_}" r="58" fill="{c}"/><circle cx="{x}" cy="{y_}" r="36" fill="#fff"/><text x="{x}" y="{y_ + 16}" font-family="Anton" font-size="46" fill="#222" text-anchor="middle">{t}</text>' for x, y_, c, t in ((110, 250, '#c8102e', '88'), (285, 270, '#ffd84a', '22'), (200, 400, '#1e88e5', '11'))) + '<text x="200" y="550" font-family="Montserrat" font-weight="700" font-size="44" fill="#1a3a4a" text-anchor="middle">Tuesdays, 2 pm</text>')
    for j, (pic, x, hh, col, r) in enumerate(((P, -0.148, 0.060, '#f5efd8', 3), (Q, -0.250, 0.042, '#eef6f4', -4))):
        def paper(n, col=col): z = n.xyz()[2]; return dict(col=n.mix(col, '#a7a08c', n.mul(n.map(n.noise(0.0016, 2, at=n.scale(n.obj(), (0.02, 0.02, 1))), 0.45, 0.65), 0.7)), gloss=0.2)
        b = box('p%d' % j, (0.092, 0.140, hh), mat('ream%d' % j, make=paper), (0, 0, hh / 2), r=0.0006, seg=1, lo=0); place(b, (x, -0.115, 0), (0, 0, r)); t = grid('pt%d' % j, lambda U, V: ((U - 0.5) * 0.092, (V - 0.5) * 0.140, 0 * U + hh + 0.0007), 2, 2, label('leaf%d' % j, pic, 0.5, 1.6), None); place(t, (x, -0.115, 0), (0, 0, r)); onto(t); s = tube('st%d' % j, [(-0.0465, -0.008, 0.002), (-0.0468, -0.008, hh * 0.5), (-0.0465, -0.008, hh + 0.001), (0, -0.008, hh + 0.0014), (0.0465, -0.008, hh + 0.001), (0.0468, -0.008, hh * 0.5), (0.0465, -0.008, 0.002)], 0.0016, bd, 6, 3, 4, 1); place(s, (x, -0.115, 0), (0, 0, r)); onto(s)

def upper(P, tall=False):
    """a shoe's top half (its toe to -y), hollow"""
    P = np.stack([P[:, 0], P[:, 1], np.maximum(P[:, 2], 0.020)], 1)      # (its sides straight down to the sole)
    b = S.join(0.030, S.egg(P, (0, -0.062, 0.026), (0.0415, 0.060, 0.030)), S.egg(P, (0, -0.005, 0.034), (0.036, 0.070, 0.034)), S.egg(P, (0, 0.072, 0.040), (0.0335, 0.048, 0.044)))
    return b
def _up(o):
    if o.data.polygons[0].normal.z < 0: o.data.flip_normals()
@thing('sc-boots', set='sandybay', tex=176, tris=760, cage=0.007, view=(28, 26), **O)
def sc_boots():
    """on the cupboard's floor: Nan's brown loafers and her long black boots, side by side, toes to the front"""
    br = leather('tan', '#3a2618', '#50341f', 0.55); bk = leather('bk', '#17171a', '#232328', 0.6); sole = mat('sole', '#1c1512', 0.25); ins = mat('ins', '#b59a78', 0.1); D = {}
    ol = lambda k, h=1.0: [(math.copysign(abs(math.sin(a)) ** 0.85, math.sin(a)) * (0.0405 if math.cos(a) > -0.1 else 0.034) * k * (1 - 0.12 * math.exp(-((math.cos(a) + 0.15) / 0.3) ** 2)), -math.cos(a) * 0.123 * k) for a in np.arange(36) / 36 * TAU]
    def sole_(nm, x, y, r, heel):
        for hi in (1,):
            R = [[(px, py, z) for px, py in ol(k)] for z, k in ((0.0, 0.985), (0.002, 1.0), (0.011, 1.0), (0.013, 0.985))]; o = loft(nm, [[(p[0], p[1], p[2] + (heel * float(step(p[1], -0.02, 0.05)))) for p in q] for q in R], sole); lo = loft(nm + '_lo', [[(p[0], p[1], p[2] + heel * float(step(p[1], -0.02, 0.05))) for p in q[::4]] for q in (R[0], R[3])], sole); LOW[o.name] = lo
        E8 = [(0.0255 * math.copysign(abs(math.sin(a)) ** 0.8, math.sin(a)), 0.084 - 0.0235 * math.copysign(abs(math.cos(a)) ** 0.8, math.cos(a))) for a in np.radians(np.arange(8) * 45 + 22.5)]; h = same(loft(nm + 'h', [[(px, py, 0.0) for px, py in E8], [(px * 1.06, 0.084 + (py - 0.084) * 1.06, heel + 0.006) for px, py in E8]], sole, (True, False))); [place(q, (x, y, 0), (0, 0, r)) for q in (o, h)]
    for i, (x, r) in enumerate(((0.128, 3), (0.222, -4))):      # (the loafers)
        def fn(P): z = P - (0, 0, 0.012 + 0.0); b = upper(z); hole = S.join(0.02, S.egg(z, (0, 0.045, 0.080), (0.024, 0.062, 0.042)), S.egg(z, (0, 0.085, 0.088), (0.022, 0.030, 0.046))); return np.maximum(S.cut(0.004, b, hole), 0.012 - P[:, 2])
        o = sdf('lf%d' % i, fn, (-0.05, -0.13, 0.008), (0.05, 0.13, 0.09), br, 110, tris=170); place(o, (x, 0, 0.004), (0, 0, r)); sole_('ls%d' % i, x, 0, r, 0.010); q = same(mesh('li%d' % i, [(0.0235 * math.sin(a), 0.052 - 0.056 * math.cos(a), 0.034) for a in np.radians(np.arange(8) * 45 + 22.5)], [tuple(range(8))], ins)); _up(q); place(q, (x, 0, 0.004), (0, 0, r))
        def on(px, py, up): zs = np.linspace(0.100, 0.012, 177); v = fn(np.stack([0 * zs + px, 0 * zs + py, zs], 1)); k = np.where(v < 0)[0]; return (px, py, (zs[k[0]] if len(k) else 0.030) + up)
        for nm, xy, rad, m, up in (('st', [(q_ * 0.036, -0.058 + 0.006 * abs(q_)) for q_ in np.linspace(-1, 1, 9)], 0.0062, br, 0.0008), ('bar', [(-0.014, -0.0585), (0, -0.0585), (0.014, -0.0585)], 0.0026, mat('gold', '#d9b25a', 0.8, True), 0.0075), ('ap', [(-0.031, -0.030), (-0.031, -0.060), (-0.026, -0.082), (-0.014, -0.097), (0, -0.101), (0.014, -0.097), (0.026, -0.082), (0.031, -0.060), (0.031, -0.030)], 0.0018, br, 0.0002)): q = tube(nm + str(i), [on(px, py, up) for px, py in xy], rad, m, 10, 4, 6, 1, flat=0.6); place(q, (x, 0, 0.004), (0, 0, r)); onto(q)
    for i, (x, r) in enumerate(((-0.085, 5), (0.018, -3))):      # (the boots)
        sl = 0.010 if i else -0.006
        def fn(P): z = P - (0, 0, 0.014); c = np.stack([z[:, 0] - sl * np.clip((z[:, 2] - 0.1) / 0.25, 0, 1.2), z[:, 1], z[:, 2] + 0.004 * np.sin(z[:, 0] * 55 + i)], 1); w = noise(np.stack([c[:, 0] * 0.4, c[:, 1] * 0.4, c[:, 2]], 1), 0.035, 3 + i, 2) * 0.0035 * step(c[:, 2], 0.03, 0.08) * step(c[:, 2], 0.30, 0.2); b = S.join(0.030, upper(z), S.rod(c, (0, 0.062, 0.05), (0, 0.060, 0.13), 0.038, 0.043), S.rod(c, (0, 0.060, 0.13), (0, 0.058, 0.33), 0.043, 0.051)); b = np.maximum(b, z[:, 2] - 0.296) + w; return np.maximum(S.cut(0.002, b, S.rod(c, (0, 0.058, 0.20), (0, 0.058, 0.36), 0.036, 0.0465)), 0.012 - P[:, 2])
        o = sdf('bt%d' % i, fn, (-0.07, -0.13, 0.008), (0.07, 0.13, 0.32), bk, 130, tris=190); place(o, (x, 0, 0.004), (0, 0, r)); sole_('bs%d' % i, x, 0, r, 0.016)
        side = 1 if i else -1; zz = [(side * -1 * (0.041 + 0.0), 0.062, 0.07), (side * -1 * 0.0445, 0.060, 0.15), (side * -1 * 0.050 + sl * 0.5, 0.058, 0.24), (side * -1 * 0.0515 + sl, 0.058, 0.306)]; q = tube('zp%d' % i, zz, 0.0026, mat('zip', '#8a8c90', 0.7, True), 8, 4, 6, 1); place(q, (x, 0, 0.004), (0, 0, r)); onto(q)
        q = tube('an%d' % i, [(math.sin(a) * 0.0435, 0.058 - math.cos(a) * 0.047, 0.098 + 0.004 * math.cos(a)) for a in np.linspace(0, TAU, 17)[:-1]], 0.0055, bk, 10, 4, 2, 1, True, flat=1.5); b = torus('bk%d' % i, 0.010, 0.0018, mat('gold', '#d9b25a', 0.8, True), (side * 0.046, 0.052, 0.098), (0, 90, 0), 24, 8, None if False else (6, 3)); [place(k, (x, 0, 0.004), (0, 0, r)) for k in (q, b)]; onto(q, b)

@thing('sc-handbag', set='sandybay', tex=160, tris=420, cage=0.007, view=(28, 12), **O)
def sc_handbag():
    """Nan's red-brown leather bag on its hook: z = 0 the hook, the wall at y = 0"""
    L = leather('bag', '#7a2f22', '#9a4532', 0.55); ed = leather('edge', '#4e1c14', '#5e2418', 0.5); gd = mat('gold', '#d9b25a', 0.85, True); W, H, T = 0.30, 0.215, 0.066
    def up(o): return place(o, (0, -0.012 - T / 2, -0.205 - H / 2), (90, 0, 0))
    b = pad('body', W, H, [(0.016, -T / 2), (0.004, -T / 2 + 0.004), (0.0, -T / 2 + 0.014), (-0.002, 0), (0.0, T / 2 - 0.014), (0.004, T / 2 - 0.004), (0.016, T / 2), (0.06, T / 2 + 0.005)], [(0.010, -T / 2), (0.0, -T / 2 + 0.010), (0.0, T / 2 - 0.012), (0.012, T / 2 + 0.001)], 0.045, L, (8, 2)); tp = lambda P: np.c_[P[:, 0] * (1 - 0.13 * (P[:, 1] / H + 0.5)), P[:, 1], P[:, 2] * (1 - 0.34 * (P[:, 1] / H + 0.5))]; up(warp(b, tp))
    for i, z in enumerate((T / 2 - 0.002, -T / 2 + 0.002)): up(warp(piping('pp%d' % i, W - 0.003, H - 0.003, 0.044, z, ed, 0.0032), tp))
    # the flap over the front, stitched, its brass turn-lock
    fz = lambda x: -0.345 - 0.022 * math.cos(x / 0.118 * math.pi / 2)
    f = grid('flap', lambda U, V: ((U * 2 - 1) * (0.122 + 0.008 * V), -0.012 - T / 2 - (T / 2 - 0.006 + 0.010 * V + 0.004) * np.clip(np.sin(np.clip(V * 2.2, 0, 1) * math.pi / 2), 0, 1) + 0.010 * (1 - np.clip(V * 2.2, 0, 1)), -0.200 - V * (0.145 + 0.030 * np.sqrt(np.clip(1 - (U * 2 - 1) ** 2 * 0.98, 0, 1)))), 50, 50, L, (6, 4), 70); D = pts(f)
    E = lambda k, d: [((u * 2 - 1) * (0.130 - d), -0.012 - T / 2 - (T / 2 + 0.008) - k, -0.200 - 0.145 - 0.030 * math.sqrt(max(0, 1 - (u * 2 - 1) ** 2 * 0.98)) + d) for u in np.linspace(0, 1, 25)]
    onto(tube('fe', E(0.0, 0.0), 0.0030, ed, 8, 3, 2, 1)); onto(tube('fs', E(0.0006, 0.009), 0.0009, mat('thread', '#e0b890', 0.1), 6, 3, 2, 1)); pl = box('lk', (0.036, 0.005, 0.024), gd, (0, -0.088, -0.352), r=0.003, seg=3, lo=0); LOW[pl.name] = LOW[pl.name]; onto(cyl('lk2', 0.006, 0.006, 0.006, gd, (0, -0.0905, -0.352), (90, 0, 0), 24, None, 0.002)); onto(box('lk3', (0.004, 0.006, 0.016), gd, (0, -0.096, -0.352), r=0.0015, seg=2))
    # the strap up over the hook, on two rings
    for s in (-1, 1): torus('rg%d' % s, 0.011, 0.0022, gd, (s * 0.120, -0.012 - T / 2, -0.206), (90, 0, 0), 28, 8, (6, 3))
    st = [(-0.120, -0.045, -0.200), (-0.100, -0.045, -0.150), (-0.052, -0.044, -0.060), (-0.018, -0.044, -0.004), (0, -0.044, 0.006), (0.018, -0.044, -0.004), (0.052, -0.044, -0.060), (0.100, -0.045, -0.150), (0.120, -0.045, -0.200)]; q = ribbon('strap', st, 0.017, L, (0, 1, 0), 10, 1, 0.0032)
    for s in (-1, 1): onto(box('bc%d' % s, (0.012, 0.019, 0.003), gd, (s * 0.076, -0.0445, -0.105), (0, s * 60, 0), 0.001, 2))
    # the hook
    c = chrome(0.6); rod('pl', 0.016, 0.016, 0.006, c, (0, 0, -0.004), (90, 0, 0), 32, 8, 0.002); tube('hook', [(0, -0.004, -0.004), (0, -0.030, -0.010), (0, -0.050, -0.006), (0, -0.058, 0.010)], [0.0045, 0.0045, 0.0045, 0.005], c, 12, 5, 6, 1); onto(ball('hb', 0.0065, c, (0, -0.058, 0.012), sub=3))

@thing('sc-brolly', set='sandybay', tex=96, tris=330, cage=0.006, view=(20, 8), **O)
def sc_brolly():
    """a navy umbrella, furled: its ferrule on the floor"""
    nv = weave('nylon', lambda n, x, y, z: n.mix('#1e3a6a', '#16294c', n.map(n.noise(0.02, 3), 0.35, 0.7)), 0.35, 1.0, 0.0003); K = 8
    def rad(z): return np.interp(z, [0.075, 0.10, 0.20, 0.34, 0.47, 0.485, 0.60, 0.635], [0.008, 0.012, 0.0215, 0.0275, 0.026, 0.0245, 0.031, 0.034])
    def f(U, V): a = U * TAU; z = 0.075 + V * 0.56; r = rad(z); tw = a + z * 5.0; saw = (tw * K / TAU) % 1; r = r * (0.80 + 0.30 * saw ** 0.8) + 0.0006 * np.sin(z * 90 + a * 3); hem = 0.012 * np.abs(np.sin(tw * K / 2)) * (V > 0.985); return np.cos(a) * r, np.sin(a) * r, z + hem
    o = grid('canopy', f, 200, 90, nv, None, 50, True); q = _tube('can_lo', [Vector((0, 0, z)) for z in (0.075, 0.20, 0.34, 0.47, 0.60, 0.64)], [0.008, 0.0215, 0.028, 0.0262, 0.031, 0.035], nv, 9, caps=True); LOW[o.name] = q
    st = chrome(0.6); rod('fer', 0.0045, 0.0055, 0.078, st, (0, 0, 0), (0, 0, 0), 24, 6, 0.002); rod('shaft', 0.0048, 0.0048, 0.17, mat('shaft', '#1a1a1c', 0.6), (0, 0, 0.63), (0, 0, 0), 20, 6)
    for k in range(K): a = k / K * TAU + 0.3; onto(tube('tip%d' % k, [(math.cos(a) * 0.026, math.sin(a) * 0.026, 0.628), (math.cos(a) * 0.028, math.sin(a) * 0.028, 0.652)], 0.0016, st, 8, 3, 2, 1))
    onto(torus('strap', 0.0282, 0.0052, nv, (0, 0, 0.478), (0, 0, 0), 48, 10)); onto(cyl('pop', 0.005, 0.005, 0.003, st, (0, -0.032, 0.478), (90, 0, 0), 20, None, 0.001))
    wd = mat('crook', make=lambda n: dict(col=n.ramp(n.noise(0.012, 4, at=n.scale(n.obj(), (1, 1, 0.2))), [(0.3, '#2b1a10'), (0.7, '#5a3820')]), gloss=0.7)); h = [(0, 0, 0.778), (0, 0, 0.86), (0, -0.006, 0.888), (0, -0.030, 0.910), (0, -0.056, 0.900), (0, -0.066, 0.874), (0, -0.064, 0.852)]; tube('crook', h, 0.0092, wd, 20, 7, 8, 1); onto(torus('col', 0.0095, 0.0022, mat('gold', '#d9b25a', 0.85, True), (0, 0, 0.785), (0, 0, 0), 32, 8)); onto(torus('col2', 0.0098, 0.0018, mat('gold', ''), (0, -0.0645, 0.858), (0, 0, 0), 32, 8))


# ------------------------------------------------------------------ THE RED BEDROOM: the grey chest of drawers, its top drawer, what's on it
GREY = '#8d9093'
def paintwood(name, col, gloss=0.35, texel=1.0):
    """painted furniture: a faint grain under it, a little lighter where it's been wiped"""
    def make(n): x, y, z = n.xyz(); b = n.noise(0.005, 3, at=n.vec(n.mul(x, 0.06), y, z)); g = n.noise(0.12, 3); return dict(col=n.mix(tone(col, 1.05), tone(col, 0.92), n.map(n.add(n.mul(b, 0.4), n.mul(g, 0.6)), 0.36, 0.68)), gloss=gloss, bump=n.bump(b, 0.0003))
    return mat(name, make=make, texel=texel)
def front(nm, w, h, m, z, y, t=0.018, frame=0.036, dip=0.005):
    """a drawer's front: a flat frame round a panel set back a touch; its back at y"""
    o = slab(nm, corner(w, h, 0.002, 2), t, m, (0, y - t / 2, z), bevel=0.0018, seg=2, lo=0); q = box(nm + '_l', (w, t, h), m, (0, y - t / 2, z)); LOW.pop(q.name, None); base._drop(o); LOW[o.name] = q
    if frame:
        d = mat('shade', tone(GREY, 0.62), 0.2) if False else m
        for s in (-1, 1): onto(box(nm + 'v%d' % s, (frame, 0.005, h - 0.002), m, (s * (w / 2 - frame / 2), y - t - 0.0015, z), r=0.0012, seg=2)); onto(box(nm + 'h%d' % s, (w - 2 * frame, 0.005, frame), m, (0, y - t - 0.0015, z + s * (h / 2 - frame / 2)), r=0.0012, seg=2))
    return o
def bow(nm, x, y, z, w, m, r=0.0048, out=0.024, lo=5):
    """a D handle"""
    tube(nm, [(x - w / 2, y + 0.002, z), (x - w / 2, y - out * 0.75, z), (x - w / 2 + 0.010, y - out, z), (x, y - out * 1.04, z), (x + w / 2 - 0.010, y - out, z), (x + w / 2, y - out * 0.75, z), (x + w / 2, y + 0.002, z)], r, m, 14, lo, 5, 1)
    for s in (-1, 1): onto(cyl(nm + 'r%d' % s, r * 1.9, r * 1.6, 0.003, m, (x + s * w / 2, y + 0.0005, z), (90, 0, 0), 24, None, 0.0008))

@thing('sc-airer', set='sandybay', tex=64, tris=330, cage=0.004, view=(30, 26), **O)
def sc_airer():
    """a white wire airer hooked over a radiator: the wall at y = 0, z = 0 the radiator's top; 0.9 wide, six rails and one lower down at the front"""
    m = white('wire', '#f6f6f3', 0.55); W = 0.90; r = 0.0036
    for i in range(6): y = -0.112 - i * 0.043; tube('r%d' % i, [(-W / 2, y, 0.016 - i * 0.0035), (W / 2, y, 0.016 - i * 0.0035)], 0.0030, m, 10, 4, 1, 1, caps=False)
    tube('rl', [(-W / 2, -0.330, -0.170), (W / 2, -0.330, -0.170)], 0.0030, m, 10, 4, 1, 1, caps=False)
    for s in (-1, 1):
        x = s * W / 2; tube('sd%d' % s, [(x, -0.105, -0.175), (x, -0.324, -0.175), (x, -0.332, -0.165), (x, -0.332, -0.010), (x, -0.324, -0.003), (x, -0.110, 0.016), (x, -0.034, 0.016), (x, -0.024, 0.008), (x, -0.024, -0.055)], r, m, 10, 4, 3, 1); onto(ball('cp%d' % s, 0.0058, white('cap', '#e9e9e5', 0.4), (x, -0.024, -0.055), sub=2)); place(ball('ft%d' % s, 0.0075, white('cap', ''), (x, -0.105, -0.175), sub=3, lo=1))

@thing('sc-chest', set='sandybay', tex=160, tris=330, cage=0.007, view=(26, 18), **O)
def sc_chest():
    """0.8 wide, 0.42 deep, 0.805 to its top; the hole for the top drawer left open (that one slides)"""
    m = paintwood('grey', GREY); dk = mat('in', '#3c3e40', 0.1); W, D = 0.80, 0.42; Y = -D / 2
    board('top', (W + 0.02, D + 0.022, 0.026), m, (0, -0.001, 0.792), 0.005, 1); board('base', (W - 0.002, D - 0.05, 0.055), mat('plinth', tone(GREY, 0.72), 0.25), (0, 0.022, 0.0275), 0.001, 0)
    for s in (-1, 1): board('side%d' % s, (0.022, D, 0.725), m, (s * (W / 2 - 0.011), 0, 0.055 + 0.3625), 0.002, 0)
    board('low', (W - 0.04, D - 0.03, 0.475), m, (0, 0.012, 0.055 + 0.2375), 0.001, 0); board('back', (W - 0.04, 0.012, 0.26), dk, (0, D / 2 - 0.008, 0.655), 0.001, 0); board('rail', (W - 0.04, 0.02, 0.014), m, (0, Y + 0.012, 0.537), 0.001, 0)
    for i, z in enumerate((0.180, 0.420)): front('f%d' % i, W - 0.050, 0.226, m, z, Y + 0.006, 0.020); bow('b%d' % i, 0, Y - 0.018, z + 0.020, 0.150, chrome(0.8)); 
    for z in (0.300, 0.062): onto(box('gap%d' % (z * 1000), (W - 0.048, 0.006, 0.007), mat('gap', '#2a2b2d', 0.05), (0, Y + 0.001, z)))

def tray(w, d, h, m, x=0.0, y0=0.0, z0=0.0, t=0.012):
    """a drawer's box behind its front: floor, sides, back (y0: where it starts, going back; z0: its underside)"""
    board('tf', (w, d, t), m, (x, y0 + d / 2, z0 + t / 2), 0.0008, 0)
    for s in (-1, 1): board('ts%d' % s, (t, d, h), m, (x + s * (w / 2 - t / 2), y0 + d / 2, z0 + h / 2), 0.001, 0)
    board('tb', (w, t, h), m, (x, y0 + d - t / 2, z0 + h / 2), 0.001, 0)
def sockball(nm, at, m, r=0.032, rot=0, seed=1, long=1.45, cuff=None):
    """a pair of socks rolled into a ball, its ribbed cuff turned over the end"""
    o = ball(nm, r, m, (0, 0, 0), (long, 1, 0.86), sub=5, lo=1); base._drop(o); l = lathe(nm + '_lo', [(0, -r), (r * 0.60, -r * 0.82), (r * 0.98, -r * 0.30), (r * 0.98, r * 0.30), (r * 0.66, r * 0.80), (0, r)], m, 9, None, 180); LOW.pop(l.name, None); place(l, rot=(0, 90, 0)); place(l, scale=(long, 1, 0.88)); LOW[o.name] = l
    puff(o, lambda P, N: noise(P, 0.022, seed, 2) * 0.0022); c = cuff or m; E = [onto(torus(nm + 'c%d' % j, r * k, r * 0.15, c, (r * long * u, 0, 0.001), (0, 90, 0), 40, 10)) for j, (u, k) in enumerate(((0.30, 0.90), (0.48, 0.80), (0.64, 0.68)))]
    f = tube(nm + 'f', [(r * long * math.cos(t) * 0.9 - 0.004, -r * math.sin(t) * 0.93 * 0.8, r * 0.86 * math.sin(t) * 0.62) for t in np.linspace(1.7, 3.0, 6)], r * 0.07, m, 8, 3, 6, 1)
    for k in (o, *E, onto(f)): place(k, (at[0], at[1], at[2] + r * 0.86), (0, 0, rot))

@thing('sc-chest-drawer', set='sandybay', tex=160, tris=560, cage=0.006, view=(24, 38), **O)
def sc_chest_drawer():
    """the top drawer: y = 0 its hole's face, z = 0 the drawer's own middle; Nan's vests, tights, hankies and scarves in it"""
    m = paintwood('grey', GREY); front('f', 0.750, 0.226, m, 0, 0.004, 0.020); bow('b', 0, -0.018, 0.020, 0.150, chrome(0.8)); wd = mat('birch', make=lambda n: dict(col=n.mix('#e6dcc6', '#d6c8ab', n.noise(0.02, 3, at=n.scale(n.obj(), (0.1, 1, 1)))), gloss=0.3), texel=0.6); tray(0.72, 0.36, 0.160, wd, 0, 0.004, -0.100); z = -0.087
    ln = svg('sc_liner', 256, 256, '<rect width="256" height="256" fill="#f1e6e8"/>' + ''.join(f'<g transform="translate({x} {y}) rotate({r})"><circle r="9" fill="#d58aa0"/><circle r="4" fill="#f6dfa0"/><path d="M8 8 q14 2 18 14 q-14 0 -18 -14" fill="#9db58c"/></g>' for x, y, r in ((50, 60, 10), (180, 40, 80), (110, 140, 200), (210, 180, 300), (40, 210, 140)))); q = grid('ln', lambda U, V: ((U - 0.5) * 0.69, 0.016 + V * 0.34, 0 * U + z + 0.0006), 2, 2, mat('liner', make=lambda n: dict(col=n.img(ln, n.scale(n.uv(), (5, 2.5, 1)), 'REPEAT')[0], gloss=0.2)), None); onto(q)
    folded('v1', 0.17, 0.125, 0.040, 3, cotton('vest', '#f4f1f2', '#e2dee2'), (-0.250, 0.085, z), 2, 1); folded('v2', 0.16, 0.125, 0.034, 3, ditsy('hank', '#e4b7c8', ['#ffffff', '#c06a8c'], 0.02, 0.28), (-0.250, 0.245, z), -3, 2)
    for i, (c, x, y, r) in enumerate((('#c87a9a', -0.095, 0.075, 80), ('#e8d8c8', -0.010, 0.080, 100), ('#8a8e92', -0.092, 0.180, 95), ('#2f2f34', -0.012, 0.190, 75), ('#b3142a', -0.092, 0.283, 90), ('#e8e4dc', -0.010, 0.290, 100))): sockball('s%d' % i, (x, y, z), knit('sk' + c, c, 0.0075, 1.7, 0.0030), 0.031, r, i + 3, 1.4, cotton('cu' + c, tone(c, 0.74), tone(c, 0.80), texel=1.7))
    folded('sc', 0.20, 0.13, 0.046, 4, ditsy('silk', '#b3142a', ['#f2d27a', '#f7efe8'], 0.026, 0.27, None, gloss=0.45), (0.205, 0.090, z), 4, 5); folded('sc2', 0.19, 0.13, 0.052, 3, knit('gr', '#8a8e92', 0.007), (0.208, 0.250, z), -3, 6)

@thing('sc-dresser', set='sandybay', tex=192, tris=520, cage=0.004, view=(15, 14), **O)
def sc_dresser():
    """what she keeps on top of it: body lotion, hairspray, her scent, dry shampoo; the round mirror on its stand (its glass is the game's own, set in at the same place). x along the chest"""
    blu = svg('sc_nivea', 700, 500, '<rect width="700" height="500" fill="#16458c"/><text x="350" y="205" font-family="Montserrat" font-weight="700" font-size="112" fill="#fff" text-anchor="middle">NIVEA</text><rect x="190" y="235" width="320" height="5" fill="#fff"/><text x="350" y="295" font-family="Montserrat" font-weight="500" font-size="42" fill="#fff" text-anchor="middle">rich body lotion</text><text x="350" y="352" font-family="Montserrat" font-size="30" fill="#cfe0ff" text-anchor="middle">48 h moisture · 250 ml</text><path d="M210 400 q140 60 280 -10" stroke="#7fb0f0" stroke-width="16" fill="none"/>')
    p = mat('nv', make=lambda n: dict(col=n.img(blu)[0], gloss=0.65), texel=1.5); lathe('lot', [(0.0, 0.0), (0.0215, 0.0), (0.0235, 0.003), (0.0235, 0.088), (0.021, 0.096), (0.011, 0.100), (0.0, 0.100)], p, 80, 12, squash=(1.18, 0.86)); wh = mat('cap', '#f4f4f2', 0.6)
    lathe('lotc', [(0.0, 0.0995), (0.0125, 0.0995), (0.0125, 0.108), (0.005, 0.110), (0.0045, 0.121), (0.0, 0.121)], wh, 48, 8); box('lotp', (0.013, 0.030, 0.008), wh, (0, -0.007, 0.124), r=0.0035, seg=4, lo=0)
    for q in [o for o in bpy.data.objects if o.name.startswith('lot')]: q.data.transform(Matrix.Translation((0.050, 0, 0)))
    el = svg('sc_elnett', 700, 800, '<rect width="700" height="800" fill="#f7f4ec"/><rect y="0" width="700" height="60" fill="#c9a44a"/><rect y="740" width="700" height="60" fill="#c9a44a"/><circle cx="350" cy="270" r="118" fill="#c9a44a"/><circle cx="350" cy="270" r="104" fill="#f7f4ec"/><path d="M322 330 q-40 -80 20 -128 q50 -22 60 30 q8 40 -18 50 q30 30 10 50z" fill="#c9a44a"/><text x="350" y="490" font-family="Playfair Display" font-weight="700" font-size="96" fill="#8a6a1c" text-anchor="middle">Elnett</text><text x="350" y="555" font-family="Montserrat" font-weight="600" font-size="42" fill="#5b4a20" text-anchor="middle">SATIN HAIRSPRAY</text><text x="350" y="620" font-family="Montserrat" font-size="34" fill="#5b4a20" text-anchor="middle">strong hold</text>')
    a = lathe('hs', [(0.0, 0.0), (0.0225, 0.0), (0.0240, 0.002), (0.0240, 0.128), (0.0205, 0.136), (0.0, 0.136)], mat('el', make=lambda n: dict(col=n.img(el)[0], gloss=0.6), texel=1.4), 80, 14); c = lathe('hsc', [(0.0, 0.134), (0.0212, 0.134), (0.0212, 0.158), (0.0185, 0.164), (0.0, 0.164)], mat('goldcap', '#d8b45a', 0.75, True), 64, 12); [place(q, (0.105, 0.010, 0)) for q in (a, c)]
    # her scent: a faceted pink bottle, a gold collar, a ball stopper
    g = mat('scent', make=lambda n: dict(col=n.mix('#c8508a', '#e58ab4', n.map(n.xyz()[2], 0.0, 0.06)), gloss=0.95)); o = loft('sb', [[(x, y, z) for x, y in corner(w, d, c_, 1)] for z, w, d, c_ in ((0.0, 0.040, 0.026, 0.005), (0.004, 0.044, 0.030, 0.006), (0.050, 0.044, 0.030, 0.006), (0.060, 0.026, 0.020, 0.005), (0.063, 0.014, 0.014, 0.004))], g, smooth=25); same(o); q = rod('sn', 0.0075, 0.0075, 0.012, mat('goldcap', ''), (0, 0, 0.062), seg=32, lo=8); b = ball('sp', 0.0135, mat('glassball', '#f3d3e2', 0.95), (0, 0, 0.0855), sub=4, lo=1); lb = box('sl', (0.024, 0.001, 0.016), mat('foil', '#e8cf8a', 0.7, True), (0, -0.0152, 0.028), r=0.0004, seg=1); onto(lb); t = text('st', 'Joie', 0.010, 0.0003, mat('ink', '#5a2038', 0.2), (0, -0.0160, 0.028), font=None); onto(t); [place(k, (0.156, -0.004, 0)) for k in (o, q, b, lb, t)]
    ds = svg('sc_dry', 700, 800, '<rect width="700" height="800" fill="#17171a"/><rect x="60" y="90" width="580" height="4" fill="#e85a9a"/><text x="350" y="260" font-family="Bebas Neue" font-size="190" fill="#fff" text-anchor="middle">BIG HAIR</text><text x="350" y="345" font-family="Montserrat" font-weight="700" font-size="58" fill="#e85a9a" text-anchor="middle">DRY SHAMPOO</text><path d="M120 480 q115 -90 230 0 t230 0" stroke="#e85a9a" stroke-width="18" fill="none"/><path d="M120 540 q115 -90 230 0 t230 0" stroke="#fff" stroke-width="10" fill="none"/><text x="350" y="690" font-family="Montserrat" font-size="44" fill="#fff" text-anchor="middle">200 ml</text>')
    a = lathe('dr', [(0.0, 0.0), (0.0205, 0.0), (0.0220, 0.002), (0.0220, 0.108), (0.0190, 0.116), (0.0, 0.116)], mat('dry', make=lambda n: dict(col=n.img(ds)[0], gloss=0.6), texel=1.4), 80, 12); c = lathe('drc', [(0.0, 0.115), (0.0195, 0.115), (0.0195, 0.136), (0.0165, 0.141), (0.0, 0.141)], mat('pinkcap', '#e85a9a', 0.6), 64, 10); [place(q, (0.202, 0.012, 0), (0, 0, 14)) for q in (a, c)]

@thing('sc-standmirror', set='sandybay', tex=96, tris=300, cage=0.004, view=(20, 12), **O)
def sc_standmirror():
    """the round mirror's frame and stand (its glass, 0.09 round, is the game's own at z = 0.26)"""
    c = chrome(); turned('foot', [(0.0, 0.0), (0.058, 0.0), (0.060, 0.002), (0.058, 0.006), (0.020, 0.010), (0.010, 0.016), (0.0068, 0.030), (0.0068, 0.060), (0.009, 0.066), (0.0068, 0.072), (0.0060, 0.150), (0.0, 0.150)], c, [(0.060, 0.0), (0.059, 0.005), (0.012, 0.014), (0.0068, 0.03), (0.0062, 0.150)], 10, 64); torus('rim', 0.0945, 0.0062, c, (0, 0, 0.26), (90, 0, 0), 96, 14, (22, 5)); place(turned('bk', [(0.0, 0.0), (0.091, 0.0), (0.092, 0.001), (0.092, 0.003), (0.0, 0.004)], c, [(0.092, 0.002), (0.0, 0.004)], 18, 64), (0, 0.010, 0.26), (-90, 0, 0))
    tube('yoke', [(-0.106, 0, 0.26), (-0.101, 0, 0.215), (-0.070, 0, 0.170), (0, 0, 0.148), (0.070, 0, 0.170), (0.101, 0, 0.215), (0.106, 0, 0.26)], 0.0042, c, 12, 4, 8, 2)
    for s in (-1, 1): ball('k%d' % s, 0.0075, c, (s * 0.107, 0, 0.26), sub=3, lo=0 or 1)


# ------------------------------------------------------------------ THE BEDSIDE UNITS (both bedrooms): honey oak, two drawers that slide
def knob_bar(nm, z, y=0.0, w=0.12): 
    m = black('bar', '#1b1c1e', 0.5); box(nm, (w, 0.010, 0.012), m, (0, y - 0.022, z), r=0.0025, seg=3, lo=0)
    for s in (-1, 1): onto(box(nm + 'p%d' % s, (0.010, 0.022, 0.009), m, (s * (w / 2 - 0.012), y - 0.010, z), r=0.001, seg=2))
@thing('sc-bedside', set='sandybay', tex=160, tris=260, cage=0.005, view=(28, 24), **O)
def sc_bedside():
    """0.45 x 0.40, 0.55 high, its two holes open at the front (y = -0.2)"""
    W, D = 0.45, 0.40; board('top', (W + 0.012, D + 0.012, 0.022), wood('x', 3, OAKY, 'z', 0.45), (0, -0.002, 0.539), 0.004, 1); board('bot', (W - 0.04, D - 0.02, 0.018), wood('x', 5, OAKY), (0, 0.004, 0.065), 0.001, 0); board('mid', (W - 0.04, D - 0.03, 0.014), wood('x', 6, OAKY), (0, 0.005, 0.302), 0.001, 0)
    for s in (-1, 1): board('sd%d' % s, (0.020, D, 0.474), wood('z', 8 + s, OAKY, 'x', 0.42), (s * (W / 2 - 0.010), 0, 0.292), 0.002, 0)
    board('bk', (W - 0.04, 0.010, 0.46), wood('z', 12, OAKY, 'y', k=0.7), (0, D / 2 - 0.008, 0.295), 0.001, 0); board('pl', (W - 0.02, D - 0.04, 0.056), black('pl', '#242426', 0.3), (0, 0.006, 0.028), 0.001, 0)
def bdrawer(z_=0.0):
    board('fr', (0.426, 0.020, 0.214), wood('x', 21, OAKY, 'y', 0.45), (0, 0.010, 0.107), 0.003, 1); knob_bar('hb', 0.121); tray(0.386, 0.325, 0.155, mat('ply', make=lambda n: dict(col=n.mix('#dfcba0', '#cdb486', n.noise(0.015, 3, at=n.scale(n.obj(), (1, 0.08, 1)))), gloss=0.3), texel=0.6), 0, 0.020, 0.008)
def book(nm, w, h, t, cover, spine, at, rot, back='#7a2a2a'):
    q = [box(nm + 'p', (w - 0.006, h - 0.006, t - 0.004), mat('pages', make=lambda n: dict(col=n.mix('#f2ead6', '#cfc3a4', n.map(n.noise(0.0012, 2, at=n.scale(n.obj(), (0.02, 0.02, 1))), 0.4, 0.65)), gloss=0.05)), (0.001, 0, t / 2)), box(nm + 'b', (w, h, 0.0022), mat(nm + 'bk', back, 0.4), (0, 0, 0.0011)), box(nm + 's', (0.0022, h, t), label(nm + 'sp', spine, 0.45, 1.3) if spine else mat(nm + 'bk', back, 0.4), (-w / 2 + 0.0011, 0, t / 2)), box(nm + 'c', (w, h, 0.0022), label(nm + 'cv', cover, 0.5, 1.8), (0, 0, t - 0.0011))]
    for o in q: place(o, at, (0, 0, rot))
def specs(at, rot, col='#3a2a22'):
    """a pair of reading glasses, folded"""
    m = mat('specs' + col, col, 0.7); L = []
    for s in (-1, 1): L.append(torus('lr%d' % s, 0.0225, 0.0019, m, (s * 0.0275, 0, 0.018), (90, 0, 0), 40, 8, (10, 3))); L.append(tube('tm%d' % s, [(s * 0.050, 0.001, 0.026), (s * 0.050, 0.008, 0.026), (s * 0.02, 0.011 + 0.003 * s, 0.022), (-s * 0.045, 0.012 + 0.003 * s, 0.012)], 0.0017, m, 8, 3, 5, 1))
    L.append(tube('br', [(-0.007, 0, 0.022), (0, -0.001, 0.026), (0.007, 0, 0.022)], 0.0018, m, 8, 3, 5, 1))
    for o in L: place(o, at, (0, 0, rot))
def case(at, rot, col, lid):
    m = leather('case' + col, col, lid, 0.5); q = [box('cs', (0.150, 0.056, 0.032), m, (0, 0, 0.016), r=0.013, seg=5, lo=1), tube('csl', [(-0.0755, 0, 0.019), (0, -0.0285, 0.019), (0.0755, 0, 0.019), (0, 0.0285, 0.019)], 0.0008, mat('sm', '#0c0c0d', 0.1), 6, 3, 2, 1, True)]; onto(q[1]); [place(o, at, (0, 0, rot)) for o in q]
@thing('sc-drawer-a', set='sandybay', tex=176, tris=420, cage=0.004, view=(20, 48), **O)
def sc_drawer_a():
    """a bedside's top drawer: y = 0 its front's face, z = 0 its bottom edge. A paperback, reading glasses and their case, a hankie pack"""
    bdrawer(); z = 0.021
    cv = svg('sc_rom', 400, 600, '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a2a3a"/><stop offset="1" stop-color="#e08a5a"/></linearGradient></defs><rect width="400" height="600" fill="url(#a)"/><circle cx="280" cy="330" r="60" fill="#ffe2a8"/><path d="M0 470 q100 -60 200 -10 t200 -20 V600 H0z" fill="#3a1a2a"/><path d="M0 520 q120 -40 400 10 V600 H0z" fill="#22101a"/><text x="200" y="110" font-family="Playfair Display" font-weight="700" font-size="58" fill="#fff" text-anchor="middle">The Promise</text><text x="200" y="175" font-family="Playfair Display" font-weight="700" font-size="58" fill="#fff" text-anchor="middle">by the Pier</text><text x="200" y="565" font-family="Montserrat" font-weight="600" font-size="34" fill="#ffd9b0" text-anchor="middle">ROSE HARTLEY</text>'); sp = None
    book('bk', 0.128, 0.190, 0.030, cv, sp, (-0.085, 0.165, z), -7, '#7a2a3a'); case((0.095, 0.120, z), 12, '#1d1e22', '#2c2e34'); specs((0.095, 0.215, z), -14)
    tp = box('tis', (0.110, 0.056, 0.024), mat('tissues', make=lambda n: dict(col=n.mix('#bcd8ec', '#eaf4fa', n.map(n.voronoi(0.014), 0.25, 0.32)), gloss=0.6)), (0, 0, 0.012), r=0.005, seg=3, lo=0); place(tp, (0.090, 0.285, z), (0, 0, 4)); o = box('tisl', (0.040, 0.030, 0.0008), mat('tl', '#f4f8fa', 0.5), (0, 0, 0.0245), r=0.0003, seg=1); place(o, (0.090, 0.285, z), (0, 0, 4)); onto(o)
@thing('sc-drawer-b', set='sandybay', tex=176, tris=420, cage=0.004, view=(20, 48), **O)
def sc_drawer_b():
    """the same for the spare room: a holiday guide, hand cream, a sleep mask, a puzzle book's pen"""
    bdrawer(); z = 0.021
    cv = svg('sc_guide', 400, 600, '<rect width="400" height="600" fill="#1f4f86"/><rect y="150" width="400" height="300" fill="#8fd0ea"/><circle cx="300" cy="220" r="40" fill="#ffd84a"/><path d="M0 380 q200 -60 400 0 V450 H0z" fill="#1b7fae"/><path d="M60 380 l60 -120 l60 120z" fill="#f4efe2"/><rect x="0" y="420" width="400" height="30" fill="#e8d3a0"/><text x="200" y="105" font-family="Archivo Black" font-size="76" fill="#fff" text-anchor="middle">IBIZA</text><text x="200" y="530" font-family="Montserrat" font-weight="600" font-size="38" fill="#fff" text-anchor="middle">pocket guide</text>')
    book('bk', 0.120, 0.180, 0.024, cv, None, (-0.095, 0.150, z), 6, '#1f4f86')
    tb = loft('tube', [[(x, y, zz) for x, y in ring_edge(rx, ry, 24, 2.0)] for zz, rx, ry in ((0.0, 0.012, 0.012), (0.004, 0.0165, 0.0165), (0.05, 0.0175, 0.012), (0.10, 0.0195, 0.004), (0.112, 0.020, 0.0012))], mat('cream', make=lambda n: dict(col=n.mix('#f6d5df', '#c8508a', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.xyz()[1], 0.0)), 0, 1)) if False else '#f3c9d6', gloss=0.55))); lo = loft('tube_lo', [[(x, y, zz) for x, y in ring_edge(rx, ry, 8, 2.0)] for zz, rx, ry in ((0.0, 0.0165, 0.0165), (0.05, 0.0175, 0.012), (0.112, 0.020, 0.0015))], mat('cream', '')); LOW[tb.name] = lo; cp = rod('tcap', 0.0155, 0.0155, 0.016, mat('tcap', '#ffffff', 0.6), (0, 0, -0.016), seg=40, lo=8); lab = svg('sc_hand', 300, 520, '<rect width="300" height="520" fill="#f3c9d6"/><text x="150" y="120" font-family="Dancing Script" font-weight="700" font-size="74" fill="#8a2a50" text-anchor="middle">Rose</text><text x="150" y="190" font-family="Montserrat" font-weight="600" font-size="34" fill="#8a2a50" text-anchor="middle">HAND CREAM</text><circle cx="150" cy="330" r="60" fill="#d9668c"/><circle cx="150" cy="330" r="36" fill="#e88aa8"/><circle cx="150" cy="330" r="16" fill="#c04a74"/>'); tl = grid('tlab', lambda U, V: ((U - 0.5) * 0.028, -0.0185 + V * 0.0165, 0.012 + (1 - V) * 0.090), 4, 4, label('hc', lab, 0.5, 2), None)
    onto(tl); [place(o, (0.055, 0.262, z + 0.0165), (0, 88, 160)) for o in (tb, cp)]; bpy.data.objects.remove(tl); LOW.pop('tlab', None)
    sm = weave('satin', lambda n, x, y, zz: n.mix('#c8508a', '#a83a72', n.noise(0.02, 3)), 0.55); me = pad('mask', 0.175, 0.070, [(0.006, 0), (0, 0.004), (0, 0.009), (0.005, 0.013), (0.014, 0.0145), (0.024, 0.0148)], [(0, 0.001), (0, 0.010), (0.009, 0.0145)], 0.032, sm, (7, 2)); warp(me, lambda P: np.c_[P[:, 0], P[:, 1] + 0.016 * np.exp(-(P[:, 0] / 0.020) ** 2) * (P[:, 1] < 0) * (-P[:, 1] / 0.035), P[:, 2]]); el = tube('ela', [(-0.086, 0.004, 0.006), (-0.070, 0.045, 0.004), (0, 0.062, 0.004), (0.070, 0.045, 0.004), (0.086, 0.004, 0.006)], 0.0035, mat('ela', '#2a2a2e', 0.1), 8, 3, 6, 1, flat=0.4); [place(o, (0.085, 0.120, z), (0, 0, 8)) for o in (me, el)]
    pn = tube('pen', [(-0.062, 0, 0.0045), (0.050, 0, 0.0045), (0.062, 0, 0.0045), (0.068, 0, 0.0045)], [0.0042, 0.0042, 0.0032, 0.0008], mat('biro', '#1f57b8', 0.6), 12, 4, 1, 1); place(pn, (0.10, 0.215, z), (0, 0, 24))
@thing('sc-drawer-c', set='sandybay', tex=176, tris=560, cage=0.005, view=(20, 48), **O)
def sc_drawer_c():
    """a bedside's bottom drawer: socks, rolled in pairs"""
    bdrawer(); z = 0.021; K = [('#f1ece0', '#c8102e'), ('#4a4c52', None), ('#c8102e', '#ffffff'), ('#6a8ab0', '#f1ece0'), ('#2f3a5a', '#d8b45a'), ('#c79aae', None), ('#8a8f86', '#3c4038'), ('#e8d9b8', None)]
    for i, (a, b) in enumerate(K):
        x, y = -0.132 + (i % 4) * 0.088, 0.105 + (i // 4) * 0.130; m = stripes('ss%d' % i, a, b, 0.016, 'y', 0.4, deep=0.0009, texel=1.7) if b and i % 3 != 1 else knit('kn%d' % i, a, 0.0075, 1.7, 0.0030); sockball('s%d' % i, (x, y, z), m, 0.035, 90 + (-1) ** i * 9, i + 1, 1.4, cotton('kc%d' % i, b or tone(a, 0.74), None, texel=1.7))


# ------------------------------------------------------------------ BOTH BEDROOMS: the radiators, the little telly, the tie-backs, the switches and sockets, the doors' levers
@thing('sc-radiator', set='sandybay', tex=192, tris=330, cage=0.013, view=(30, 24), **O)
def sc_radiator(): rad(1.0, 0.17, 20)
@thing('sc-radiator-s', set='sandybay', tex=160, tris=330, cage=0.013, view=(30, 24), **O)
def sc_radiator_s(): rad(0.6, 0.13, 12)
def rad(W, Z0, P, H=0.50):
    """a double panel radiator, W x 0.5: the wall at y = 0, the floor at z = 0 (its underside at Z0); its thermostat on the right, its pipes to the floor"""
    w = white('enamel', '#f4f4f1', 0.6)
    def flute(x, z): t = np.abs(((x / W + 0.5) * P) % 1 - 0.5) * 2; e = np.minimum(z - 0.028, H - 0.028 - z); k = np.clip(e / 0.026, 0, 1); k = k * k * (3 - 2 * k); s = np.clip((0.68 - t) / 0.34, 0, 1); s = s * s * (3 - 2 * s); ed = np.clip((W / 2 - 0.022 - np.abs(x)) / 0.004, 0, 1); return s * k * ed
    f = grid('face', lambda U, V: ((U - 0.5) * (W - 0.004), -0.0950 - 0.0075 * flute((U - 0.5) * W, V * H), Z0 + 0.002 + V * (H - 0.004)), 480, 60, w, None, 60); onto(f)
    b = box('body', (W, 0.062, H), w, (0, -0.063, Z0 + H / 2), r=0.006, seg=4, lo=1); less(LOW[b.name], lambda c: c.y > -0.034 or c.z < Z0 + 0.003, 0.12); g = mat('dark', '#6d6e6c', 0.1)
    # the grille along the top, the panels at its ends
    ng = round(W * 46); [onto(box('gr%d' % i, (0.0115, 0.040, 0.002), g, (-W / 2 + 0.04 + i * (W - 0.08) / (ng - 1), -0.063, Z0 + H + 0.0002))) for i in range(ng)]
    for s in (-1, 1): onto(box('se%d' % s, (0.002, 0.054, H - 0.03), w, (s * (W / 2 + 0.0006), -0.063, Z0 + H / 2), r=0.0008, seg=2)); onto(*[box('sv%d%d' % (s, j), (0.0014, 0.034, 0.005), g, (s * (W / 2 + 0.0014), -0.063, Z0 + 0.10 + j * 0.03)) for j in range(11)])
    for s in (-1, 1): board('wb%d' % s, (0.030, 0.034, 0.34), w, (s * (W / 2 - 0.16), -0.016, Z0 + 0.25), 0.001, 0)
    # the valves: a thermostat head this side, a capped one the other
    c = chrome(0.8); wh = white('trv', '#f7f7f4', 0.55, 1.6)
    for s in (-1, 1):
        x = s * (W / 2 + 0.047); rod('u%d' % s, 0.0075, 0.0075, 0.012, c, (s * (W / 2 - 0.003), -0.063, Z0 + 0.045), (0, s * 90, 0), 24, 6); rod('v%d' % s, 0.0115, 0.0115, 0.036, c, (x - s * 0.036, -0.063, Z0 + 0.045), (0, s * 90, 0), 6, 6, 0.002); rod('el%d' % s, 0.0120, 0.0120, 0.045, c, (x, -0.063, Z0 + 0.012), (0, 0, 0), 24, 7, 0.002); rod('pp%d' % s, 0.0076, 0.0076, Z0 + 0.016, mat('copperw', '#e9e8e4', 0.5), (x, -0.063, 0), (0, 0, 0), 24, 6); onto(cyl('fl%d' % s, 0.020, 0.017, 0.005, wh, (x, -0.063, 0.0), (0, 0, 0), 32, None, 0.001))
    x = W / 2 + 0.047; h = lathe('trv', [(0.0, 0.0), (0.017, 0.0), (0.0185, 0.003), (0.0185, 0.014), (0.0205, 0.017), (0.0215, 0.024), (0.0215, 0.058), (0.0195, 0.066), (0.013, 0.071), (0.0, 0.072)], wh, 96, None); l = lathe('trv_lo', [(0.0, 0.0), (0.0185, 0.0), (0.0215, 0.022), (0.0215, 0.058), (0.013, 0.071), (0.0, 0.072)], wh, 10, None); LOW.pop(l.name, None); LOW[h.name] = l; puff(h, lambda P_, N_: -0.0011 * (np.cos(np.arctan2(P_[:, 1], P_[:, 0]) * 26) > 0.2) * (P_[:, 2] > 0.026) * (P_[:, 2] < 0.057)); place(h, (x, -0.063, Z0 + 0.055)); rod('lk', 0.0105, 0.0095, 0.026, wh, (-x, -0.063, Z0 + 0.055), (0, 0, 0), 32, 8, 0.002)
    for i, t in enumerate(('0', '1', '2', '3', '4', '5')): a = math.radians(-60 + i * 24); o = text('n%d' % i, t, 0.008, 0.0002, mat('ink', '#333333', 0.2), (0, 0, 0)); place(o, (x + math.sin(a) * 0.0189, -0.063 - math.cos(a) * 0.0189, Z0 + 0.0635), (0, 0, math.degrees(a))); onto(o)
    onto(box('pt', (0.0022, 0.0012, 0.006), mat('redp', '#c8102e', 0.4), (x, -0.0632 - 0.0215, Z0 + 0.0535)))

@thing('sc-tv', set='sandybay', tex=128, tris=330, cage=0.004, view=(34, -12), **O)
def sc_tv():
    """the little bedroom telly on its arm: the wall at y = 0, z = 0 its middle; 0.6 x 0.36, its screen 0.186 out"""
    bk = black('case', '#141517', 0.55); W, H, Y = 0.60, 0.36, -0.186; fr = black('bezel', '#0d0e10', 0.8)
    b = box('case', (W, 0.026, H), bk, (0, Y + 0.0145, 0), r=0.004, seg=3, lo=1); h = box('hump', (0.40, 0.024, 0.24), bk, (0, Y + 0.038, -0.03), r=0.008, seg=3, lo=1)
    s = grid('scr', lambda U, V: ((U - 0.5) * (W - 0.022), 0 * U + Y + 0.0004, -H / 2 + 0.022 + V * (H - 0.033)), 2, 2, mat('screen', make=lambda n: (lambda u, v, _: dict(col=n.mix('#0b0d11', '#161c25', n.map(n.add(n.mul(u, 0.7), n.mul(v, 0.9)), 0.55, 1.35)), gloss=0.62))(*n.xyz(n.uv()))), None); onto(s)
    for i, (w, h_, x, z) in enumerate(((W - 0.004, 0.010, 0, H / 2 - 0.006), (W - 0.004, 0.020, 0, -H / 2 + 0.011), (0.010, H - 0.004, -W / 2 + 0.006, 0), (0.010, H - 0.004, W / 2 - 0.006, 0))): onto(box('bz%d' % i, (w, 0.004, h_), fr, (x, Y - 0.0004, z), r=0.0012, seg=2))
    onto(text('logo', 'BUSH', 0.013, 0.0004, mat('silv', '#c9cdd0', 0.8, True), (0, Y - 0.0028, -H / 2 + 0.011))); onto(ball('led', 0.0022, mat('ledr', '#ff3a28', 0.8), (0.27, Y - 0.0026, -H / 2 + 0.011), sub=2))
    for i in range(16): onto(box('vt%d' % i, (0.018, 0.0012, 0.003), mat('vent', '#050506', 0.05), (-0.17 + i * 0.0227, Y + 0.0508, 0.065)))
    # the arm: a plate on the wall, two links, a plate on the set; its leads
    st = black('arm', '#1e1f22', 0.4); board('wp', (0.055, 0.008, 0.150), st, (0, -0.004, 0), 0.002, 1); board('tp', (0.110, 0.006, 0.110), st, (0, Y + 0.053, 0), 0.002, 0)
    rod('j0', 0.013, 0.013, 0.062, st, (0, -0.021, -0.031), seg=32, lo=8, bevel=0.002); rod('j1', 0.012, 0.012, 0.056, st, (0.085, -0.072, -0.028), seg=32, lo=8, bevel=0.002); rod('j2', 0.012, 0.012, 0.056, st, (0, -0.122, -0.028), seg=32, lo=8, bevel=0.002)
    for i, (p, q) in enumerate((((0, -0.021), (0.085, -0.072)), ((0.085, -0.072), (0, -0.122)))): L = math.dist(p, q); o = box('ln%d' % i, (L, 0.014, 0.032), st, r=0.003, seg=2, lo=0); place(o, ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0), (0, 0, math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))))
    cb = mat('cable', '#0c0c0d', 0.4); tube('c1', [(-0.10, Y + 0.046, -0.09), (-0.11, -0.10, -0.17), (-0.07, -0.05, -0.23), (-0.04, -0.006, -0.20), (-0.035, -0.004, -0.12)], 0.0034, cb, 8, 4, 8, 2); tube('c2', [(-0.06, Y + 0.046, -0.10), (-0.07, -0.09, -0.20), (-0.045, -0.04, -0.25), (-0.022, -0.006, -0.21), (-0.022, -0.004, -0.12)], 0.0028, mat('coax', '#e9e9e6', 0.4), 8, 4, 8, 2)

@thing('sc-tieback', set='sandybay', tex=128, tris=520, cage=0.006, view=(24, 12), **O)
def sc_tieback():
    """a rope tie-back: z = 0 its height, the curtain's middle at x = 0, y = 0 (the wall behind at y = 0.09); its tassel in front, its hook at the back"""
    def cord(name, a, b): return mat(name, make=lambda n: dict(col=n.mix(a, b, n.map(n.noise(0.0018, 4, 0.7), 0.35, 0.7)), gloss=0.12, bump=n.bump(n.noise(0.0012, 3), 0.0004)))
    A, B = '#8d8a80', '#c4bfb2'; c1, c2 = cord('c1', A, B), cord('c2', '#76736a', '#a9a498'); rx, ry, r = 0.083, 0.063, 0.0145
    path = lambda t: np.array([math.sin(t) * rx, -math.cos(t) * ry + 0.0, 0.026 * math.cos(t) * -0.6 + 0.004])      # (lower at the front, up to its hook at the back)
    n = 150
    for k in range(3):      # (three strands twisted)
        P = []
        for i in range(n):
            t = i / n * TAU; p = path(t); d = path(t + 0.01) - path(t - 0.01); d /= np.linalg.norm(d); u = np.cross(d, (0, 0, 1)); u /= np.linalg.norm(u); v = np.cross(d, u); a = t * 11 + k * TAU / 3; P.append(p + (u * math.cos(a) + v * math.sin(a)) * r * 0.50)
        onto(_mk('strand%d' % k, P, r * 0.56, (c1, c2, c1)[k], 12, True))
    core = _tube('core', [Vector(path(i / 60 * TAU)) for i in range(60)], [r * 0.55] * 60, c2, 8, True); lo = _tube('core_lo', [Vector(path(i / 16 * TAU)) for i in range(16)], [r * 1.02] * 16, c1, 6, True); LOW[core.name] = lo
    # the tassel, hanging from the front: a knot, a collar, a skirt of threads
    ty = -ry - 0.018; tz = -0.012; q = place(ball('knot', 0.021, c1, sub=4, lo=1), (0.012, ty, tz - 0.022), scale=(1, 0.95, 1.05)); LOW.pop(q.name); onto(q)
    prof = [(0.0, -0.002), (0.010, -0.002), (0.0195, -0.012), (0.0215, -0.024), (0.0185, -0.036), (0.0125, -0.044), (0.0130, -0.049), (0.0185, -0.060), (0.0225, -0.085), (0.0260, -0.125), (0.0275, -0.158), (0.0265, -0.163), (0.0, -0.160)]
    s = lathe('tas', curve(prof[::-1], 5), c1, 120, None, 60); l = lathe('tas_lo', prof[::-1][:1] + [(0.0275, -0.161), (0.0225, -0.085), (0.0130, -0.047), (0.0215, -0.024), (0.0, -0.002)], c1, 10, None, 60); LOW.pop(l.name, None); LOW[s.name] = l
    puff(s, lambda P_, N_: (0.0016 * np.abs(np.sin(np.arctan2(P_[:, 1], P_[:, 0]) * 19 + noise(P_ * (1, 1, 0.2), 0.02, 3, 1))) + 0.0010 * noise(P_, 0.004, 5, 2)) * np.clip((-0.050 - P_[:, 2]) / 0.01, 0, 1)); [place(z, (0.012, ty, tz)) for z in (s,)]
    for i in range(4): o = torus('w%d' % i, 0.0138, 0.0021, (c2, c1)[i % 2], (0.012, ty, tz - 0.041 - i * 0.0034), (0, 0, 0), 40, 8); onto(o)
    onto(tube('hang', [(0.002, -ry, 0.0), (0.008, ty + 0.004, -0.004), (0.012, ty, -0.012)], 0.0042, c1, 8, 4, 6, 1))
    # the hook on the wall and the cord's loop over it
    c = chrome(); rod('hp', 0.017, 0.017, 0.006, c, (0, 0.090, 0.030), (90, 0, 0), 32, 8, 0.002); tube('hk', [(0, 0.088, 0.030), (0, 0.068, 0.028), (0, 0.054, 0.032), (0, 0.051, 0.045)], 0.0042, c, 12, 5, 5, 1); onto(ball('hb', 0.0065, c, (0, 0.051, 0.047), sub=3))
def _mk(nm, P, r, m, side, closed): return _tube(nm, [Vector(p) for p in P], [r] * len(P), m, side, closed)

def rocker(nm, x, z, m, up=True, w=0.024, h=0.048):
    """a rocker switch, one end pressed in"""
    o = box(nm, (w, 0.006, h), m, (0, 0, 0), r=0.0016, seg=3, lo=0); place(o, (x, -0.0105, z), (3.4 if up else -3.4, 0, 0)); onto(o); onto(box(nm + 'g', (w + 0.0022, 0.0012, h + 0.0022), mat('gap', '#3a3a3a', 0.05), (x, -0.0080, z), r=0.0004, seg=1)); return o
@thing('sc-socket', set='sandybay', tex=96, tris=48, cage=0.0075, view=(18, 14), **O)
def sc_socket(): sock(white('pvc', '#f6f6f3', 0.6), white('pvc', '#f6f6f3', 0.6), white('capw', '#ebebe7', 0.5))
@thing('sc-socket-steel', set='sandybay', tex=96, tris=48, cage=0.0075, view=(18, 14), **O)
def sc_socket_steel(): st = brushed(); sock(st, black('ins', '#1b1b1d', 0.5), st)
def sock(w, w2, cap):
    """a white double socket, its switches off: the wall at y = 0, z = 0 its middle"""
    box('pl', (0.146, 0.0090, 0.086), w, (0, -0.0045, 0), r=0.0032, seg=4, lo=1); dk = mat('hole', '#101011', 0.05)
    for s in (-1, 1):
        x = s * 0.036; onto(box('dish%d' % s, (0.050, 0.0012, 0.044), w2, (x, -0.0094, -0.0125), r=0.0005, seg=2))
        for dx, dz, ww, hh in ((0, 0.0035, 0.0062, 0.0094), (-0.0112, -0.0185, 0.0076, 0.0052), (0.0112, -0.0185, 0.0076, 0.0052)): onto(box('h%d%d' % (s, dx * 1e4), (ww, 0.0016, hh), dk, (x + dx, -0.0097, dz), r=0.0004, seg=1))
        rocker('rk%d' % s, x + s * 0.0145, 0.0285, w2, False, 0.0145, 0.0185); onto(box('rr%d' % s, (0.0085, 0.0008, 0.0022), mat('redm', '#c8302a', 0.4), (x + s * 0.0145, -0.0138, 0.0338), (3, 0, 0)))
    for s in (-1, 1): screw('sc%d' % s, (s * 0.0605 * 0 + s * 0.0665, -0.0088, 0.0), 0.0032, 'y', cap)
@thing('sc-switch', set='sandybay', tex=64, tris=48, cage=0.0075, view=(18, 14), **O)
def sc_switch():
    w = white('pvc', '#f6f6f3', 0.6); box('pl', (0.086, 0.0090, 0.086), w, (0, -0.0045, 0), r=0.0032, seg=4, lo=1); rocker('rk', 0, 0, w, True)
    for s in (-1, 1): screw('sc%d' % s, (s * 0.0302, -0.0088, 0), 0.0032, 'y', white('capw', '#ebebe7', 0.5))
def brushed(): return mat('brushed', make=lambda k: (lambda x, y, z: dict(col=k.mix('#a4a6a7', '#c6c8c9', k.noise(0.0016, 3, at=k.vec(k.mul(x, 0.03), y, z))), gloss=0.42, metal=True))(*k.xyz()))
def steel_plate(n):
    st = brushed(); W = 0.086 if n < 3 else 0.146
    box('pl', (W, 0.0070, 0.086), st, (0, -0.0035, 0), r=0.0028, seg=4, lo=1); bk = black('rkb', '#1a1a1c', 0.55)
    for i in range(n): rocker('rk%d' % i, (i - (n - 1) / 2) * (0.029 if n > 1 else 0), 0, bk, i % 2 == 0, 0.021, 0.042)
    for s in (-1, 1): screw('sc%d' % s, (s * (W / 2 - 0.0085), -0.0068, 0), 0.0032, 'y', st)
    for q in bpy.data.objects:      # (a thinner plate: its rockers come forward less)
        if q.name.startswith(('rk',)): q.data.transform(Matrix.Translation((0, 0.0018, 0)))
@thing('sc-steel1', set='sandybay', tex=64, tris=48, cage=0.0075, view=(18, 14), **O)
def sc_steel1(): steel_plate(1)
@thing('sc-steel2', set='sandybay', tex=64, tris=48, cage=0.0075, view=(18, 14), **O)
def sc_steel2(): steel_plate(2)

@thing('sc-lever', set='sandybay', tex=96, tris=190, cage=0.004, view=(26, 16), **O)
def sc_lever():
    """an oak door's lever on its round rose, and the thumb-turn's rose under it: the door's face at y = 0, z = 0 the lever's height; it points to the left (-x)"""
    c = mat('satinc', make=lambda n: dict(col=n.mix('#b9bdc0', '#d6d9db', n.noise(0.004, 3, at=n.scale(n.obj(), (0.1, 1, 1)))), gloss=0.62, metal=True))
    def rose(nm, r, z, lo): o = cyl(nm, r, r, 0.009, c, (0, 0, z), (90, 0, 0), 64, None, 0.0024); q = lathe(nm + '_lo', [(r, 0), (r, 0.0068), (r - 0.0024, 0.009), (0, 0.009)], c, lo, None); LOW.pop(q.name, None); place(q, (0, 0, z), (90, 0, 0)); LOW[o.name] = q; onto(torus(nm + 'e', r - 0.0052, 0.0006, mat('groove', '#55585b', 0.3), (0, -0.0091, z), (90, 0, 0), 48, 6))
    rose('r1', 0.0265, 0, 14); tube('lv', [(0, -0.006, 0), (0, -0.034, 0), (-0.003, -0.048, 0), (-0.016, -0.0545, 0), (-0.060, -0.0555, 0), (-0.112, -0.0540, 0.0), (-0.126, -0.0500, 0), (-0.131, -0.0420, 0)], [0.0098, 0.0092, 0.0092, 0.0092, 0.0090, 0.0086, 0.0082, 0.0070], c, 20, 6, 6, 1); onto(torus('nk', 0.0108, 0.0022, c, (0, -0.0105, 0), (90, 0, 0), 40, 10))
    rose('r2', 0.0225, -0.12, 12); o = box('tt', (0.0085, 0.017, 0.030), c, (0, -0.0165, -0.12), r=0.0036, seg=4, lo=0); onto(cyl('ttb', 0.0085, 0.0075, 0.004, c, (0, -0.0085, -0.12), (90, 0, 0), 32, None, 0.001))
@thing('sc-hinge', set='sandybay', tex=64, tris=60, cage=0.003, view=(30, 12), **O)
def sc_hinge():
    """a butt hinge on the edge of a door 0.04 thick: its knuckle at x = 0, its leaf let into the edge (y = 0) back to x = -0.038; z = 0 its middle, 0.1 tall"""
    c = mat('satinc', '#c3c7ca', 0.62, True); o = turned('kn', [(0.0, 0.0), (0.0056, 0.0), (0.0066, 0.001), (0.0066, 0.099), (0.0056, 0.100), (0.0, 0.100)], c, [(0.0, 0.0), (0.0068, 0.0), (0.0068, 0.100), (0.0, 0.100)], 7, 40); place(o, (0, -0.0035, -0.050))
    for i in range(1, 5): onto(torus('k%d' % i, 0.0066, 0.0008, mat('groove', '#3d4042', 0.2), (0, -0.0035, -0.050 + i * 0.020), (0, 0, 0), 32, 6))
    board('lf', (0.035, 0.0020, 0.100), c, (-0.0205, -0.0002, 0), 0.0006, 0); [screw('s%d' % j, (-0.0215 + (j % 2) * 0.008, -0.0010, z), 0.0030, 'y', c) for j, z in enumerate((-0.034, 0, 0.034))]


# ------------------------------------------------------------------ THE YELLOW BEDROOM
@thing('sc-oakchest', set='sandybay', tex=192, tris=300, cage=0.006, view=(26, 18), **O)
def sc_oakchest():
    """0.85 wide, 0.45 deep, 0.85 high: three oak drawers, black bar handles, a plinth"""
    P = ('#cfa062', '#b98a4e', '#9d7038', '#6f4a22'); W, D = 0.85, 0.45; Y = -D / 2
    planks('top', (W + 0.014, D + 0.012, 0.026), (0, -0.002, 0.837), 4, 'x', P, 3, 0.004, gloss=0.42)
    for s in (-1, 1): board('sd%d' % s, (0.024, D - 0.004, 0.824), wood('z', 9 + s, P, 'x', 0.4), (s * (W / 2 - 0.012), 0.001, 0.412), 0.002, 0)
    board('core', (W - 0.046, D - 0.03, 0.770), black('dk', '#2a1c0e', 0.1), (0, 0.010, 0.437), 0.001, 0); board('pl', (W - 0.046, 0.018, 0.050), wood('x', 14, P, 'y', k=0.8), (0, Y + 0.030, 0.026), 0.001, 0)
    for i in range(3): z = 0.052 + 0.128 + i * 0.2585; board('fr%d' % i, (W - 0.054, 0.020, 0.250), wood('x', 20 + i, P, 'y', 0.42), (0, Y + 0.008, z), 0.0028, 1); knob_bar('h%d' % i, z + 0.060, Y - 0.002, 0.170)

@thing('sc-ottoman', set='sandybay', tex=224, tris=620, cage=0.021, view=(28, 24), **O)
def sc_ottoman():
    """the buttoned ottoman at the foot of the bed: 1.32 x 0.47, 0.485 to its top, cream-gold weave, piped, on little dark feet"""
    m = cloth('weave', '#e3d09a', 1.0, 0.84, 1.10); top = cloth('weavet', '#ecdcab', 1.2, 0.86, 1.08); pp = cloth('pipe', '#c4ae74'); W, D = 1.32, 0.47
    b = pad('box', W - 0.02, D - 0.02, [(0.020, 0.055), (0.004, 0.062), (0.0, 0.080), (-0.003, 0.20), (-0.001, 0.36), (0.002, 0.392)], [(0.004, 0.057), (0.0, 0.080), (0.0, 0.392)], 0.030, m, (6, 1), (True, False)); warp(b, lambda P: P + np.stack([noise(P, 0.16, 3, 2) * 0.0018, noise(P, 0.14, 5, 2) * 0.0022, 0 * P[:, 0]], 1))
    # the lid: a padded slab, two rows of deep buttons
    B = [(-0.5 + i * 0.25 + (0.125 if r > 0 else 0) * (i < 4), r * 0.1) for i in range(5) for r in (-1, 1)]; B = [(x, y) for x, y in B if abs(x) < 0.63]
    def h(x, y):
        e = np.minimum(W / 2 - np.abs(x), D / 2 - np.abs(y)); z = 0.4835 - 0.022 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(e / 0.045, 0, 1)) ** 2, 0, 1)))
        for bx, by in B: r = np.hypot(x - bx, y - by); z = z - 0.0165 * np.exp(-(r / 0.024) ** 1.3)
        for i, (ax, ay) in enumerate(B):
            for bx, by in B[i + 1:]:
                L = math.hypot(bx - ax, by - ay)
                if L > 0.26: continue
                t = np.clip(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L / L, 0, 1); d = np.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); z = z - 0.0052 * np.exp(-(d / 0.007) ** 2)
        return z
    f = lambda a, b_: np.stack([a, b_, h(a, b_)], 1); la = sorted({-W / 2, -W / 2 + 0.018, W / 2 - 0.018, W / 2, *[x for x, _ in B]}); lb = [-D / 2, -D / 2 + 0.018, -0.1, 0, 0.1, D / 2 - 0.018, D / 2]; net('lid', f, la, lb, top, 14, 75)
    for i, (x, y) in enumerate(B): onto(ball('bt%d' % i, 0.0125, pp, (x, y, h(np.array([x]), np.array([y]))[0] + 0.004), (1, 1, 0.55), sub=3))
    q = pad('lids', W, D, [(0.004, 0.399), (0.0, 0.404), (-0.0015, 0.430), (0.0, 0.4645)], [(0.0, 0.399), (0.0, 0.4645)], 0.012, top, (6, 1), (True, False)); piping('p1', W + 0.001, D + 0.001, 0.014, 0.4645, pp, 0.0042); piping('p2', W - 0.002, D - 0.002, 0.014, 0.3985, pp, 0.0046); piping('p3', W - 0.018, D - 0.018, 0.030, 0.066, pp, 0.0036)
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))): rod('ft%d' % i, 0.018, 0.026, 0.058, mat('foot', '#3a2a1e', 0.5), (sx * 0.6, sy * 0.18, 0), seg=32, lo=8, bevel=0.003)
    for s in (-1, 1): o = ribbon('tab%d' % s, [(s * 0.02, -D / 2 - 0.001, 0.402), (s * 0.02, -D / 2 - 0.012, 0.390), (s * 0.02, -D / 2 - 0.002, 0.372)], 0.022, m, (1, 0, 0), 6, 1, 0.003); onto(o)

@thing('sc-curtain', set='sandybay', tex=224, tris=900, cage=0.014, view=(24, 4), **O)
def sc_curtain():
    """one yellow curtain of the pair, floor length, pinch-pleated on its rings: the wall at y = 0, the floor at z = 0, the pole at z = 2.27, y = -0.12; 0.5 wide"""
    TOP = 2.232; ln = weave('linen', lambda n, x, y, z: (lambda a, b: n.mix(n.mix('#e8d9a4', '#f3e8c2', n.map(n.add(n.mul(a, 0.5), n.mul(b, 0.5)), 0.35, 0.65)), '#e0cd92', n.map(z, 2.045, 2.052)))(n.noise(0.004, 3, at=n.scale(n.obj(), (1, 1, 0.08))), n.noise(0.004, 3, at=n.scale(n.obj(), (0.08, 0.08, 1)))), 0.08, 1.0, 0.0009); K = 6
    def f(U, V):
        z = 0.012 + V * (TOP - 0.012); v = np.clip((TOP - z) / TOP, 0, 1); ph = U * K * TAU; low = step(v, 0.04, 0.35); a = 0.030 + 0.016 * low; w = 0.21 + 0.040 * low; wander = 0.5 * np.sin(U * 9 + 1) * low
        s = np.sin(ph + wander); pinch = np.exp(-((v - 0.045) / 0.030) ** 2); y = -0.105 - a * s * (1 - 0.35 * pinch) - 0.010 * np.sin(ph * 2 + 0.6) * low; x = (U - 0.5) * 2 * w + 0.010 * np.cos(ph) * (0.4 + low)
        k = noise(np.stack([x.ravel(), y.ravel(), (z * 0.35).ravel()], 1), 0.06, 3, 2).reshape(z.shape) * 0.0045 * low; return x + k, y + k, z + 0.010 * np.maximum(0, s) * (V > 0.996)
    hi = grid('front', f, 420, 170, ln, None, 70); vv = [0, 0.34, 0.68, 0.915, 0.955, 1.0]; uu = np.linspace(0, 1, K * 6 + 1); U, V = np.meshgrid(uu, vv); X, Y, Z = f(U, V); na = len(uu); P = np.stack([X, Y, Z], -1).reshape(-1, 3); F = [(j * na + i, j * na + i + 1, (j + 1) * na + i + 1, (j + 1) * na + i) for j in range(len(vv) - 1) for i in range(na - 1)]; lo = mesh('front_lo', P, F, ln, 70, [(uu[i % na], vv[i // na]) for q in F for i in q]); LOW[hi.name] = lo
    for i in range(K):      # (each pleat pinched and stitched, a ring over it)
        u = (i + 0.25) / K; x, y, z = [float(q[0, 0]) for q in f(np.array([[u]]), np.array([[0.958]]))]; onto(ball('pn%d' % i, 0.013, ln, (x, y - 0.004, z), (1.3, 0.6, 0.45), sub=3)); torus('rg%d' % i, 0.0215, 0.0028, chrome(0.5), (x, -0.120, 2.262), (0, 90, 8), 40, 8, (8, 3)); onto(tube('hk%d' % i, [(x, -0.120, 2.241), (x, -0.118, 2.225), (x, y - 0.006, 2.205)], 0.0016, chrome(0.5), 6, 3, 4, 1))
    onto(tube('hm', [(float(f(np.array([[u]]), np.array([[0.038]]))[0][0, 0]), float(f(np.array([[u]]), np.array([[0.038]]))[1][0, 0]) - 0.001, 0.096) for u in np.linspace(0.005, 0.995, 120)], 0.0012, mat('st', '#cdb87c', 0.05), 5, 3, 1, 1))
@thing('sc-finial', set='sandybay', tex=96, tris=190, cage=0.004, view=(24, 14), **O)
def sc_finial():
    """a curtain pole's right-hand end: its finial, tip at x = 0, and the bracket that holds it 0.09 off the wall (y = 0). The pole itself (0.028 thick, at y = -0.09, z = 0) is the level's. (the other end: turned half round)"""
    c = chrome(); y = -0.09
    o = lathe('f', curve([(0.0, 0.0), (0.0175, 0.0), (0.0175, 0.012), (0.012, 0.018), (0.0125, 0.021), (0.0215, 0.031), (0.0275, 0.046), (0.0235, 0.063), (0.010, 0.073), (0.0, 0.074)], 5), c, 56, None); l = lathe('f_lo', [(0.0, 0.0), (0.0178, 0.001), (0.0178, 0.011), (0.0122, 0.019), (0.0272, 0.042), (0.0225, 0.065), (0.0, 0.074)], c, 10, None); LOW.pop(l.name, None); LOW[o.name] = l; place(o, (-0.074, y, 0), (0, 90, 0))
    onto(torus('g1', 0.0176, 0.0010, mat('groove', '#55585b', 0.3), (-0.0715, y, 0), (0, 90, 0), 48, 6))
    x = -0.135; turned('wp', [(0.0, 0.0), (0.0270, 0.0), (0.0270, 0.0045), (0.0235, 0.0075), (0.012, 0.009), (0.0, 0.009)], c, [(0.0270, 0.0), (0.0262, 0.006), (0.0, 0.009)], 12, 56); place(bpy.data.objects['wp'], (x, 0, 0), (90, 0, 0)); rod('ar', 0.0070, 0.0070, 0.075, c, (x, -0.004, 0), (90, 0, 0), 24, 6)
    torus('cp', 0.0172, 0.0036, c, (x, y, 0), (0, 90, 0), 40, 10, (10, 4)); onto(cyl('gs', 0.0042, 0.0042, 0.006, mat('groove', ''), (x, y - 0.0185, 0), (90, 0, 0), 20, None, 0.0008))
# the uPVC doors' handles, letterbox and hinges: the door's face at y = 0, the free edge to the right
def plate(m, dk):
    """a lever on its long backplate, its keyhole under it: z = 0 the lever's height"""
    box('bp', (0.034, 0.010, 0.222), m, (0, -0.005, -0.061), r=0.0045, seg=4, lo=1); onto(torus('rs', 0.0128, 0.0010, dk, (0, -0.0102, 0), (90, 0, 0), 40, 6))
    tube('lv', [(0, -0.008, 0), (0, -0.034, 0), (-0.004, -0.047, 0), (-0.018, -0.0535, 0), (-0.062, -0.0545, 0.001), (-0.108, -0.0530, 0.0005), (-0.122, -0.0480, 0)], [0.0100, 0.0095, 0.0098, 0.0098, 0.0092, 0.0086, 0.0066], m, 20, 6, 6, 1)
    c = chrome(); onto(cyl('ky', 0.0086, 0.0086, 0.0040, c, (0, -0.0095, -0.108), (90, 0, 0), 36, None, 0.0008)); onto(box('kb', (0.0094, 0.0036, 0.018), c, (0, -0.0095, -0.120), r=0.0040, seg=3)); onto(box('ks', (0.0026, 0.0014, 0.0100), mat('slot', '#0c0c0d', 0.05), (0, -0.0136, -0.110)))
    for z in (0.034, -0.156): screw('ps%d' % (z * 1e3), (0, -0.0100, z), 0.0036, 'y', m)
@thing('sc-plate', set='sandybay', tex=96, tris=170, cage=0.0065, view=(26, 14), **O)
def sc_plate(): plate(mat('satinc', '#c9cdd0', 0.68, True), mat('groove', '#55585b', 0.3))
@thing('sc-plate-w', set='sandybay', tex=96, tris=170, cage=0.0065, view=(26, 14), **O)
def sc_plate_w(): plate(white('pvc', '#f5f5f2', 0.6), mat('gr2', '#b9b9b4', 0.2))
@thing('sc-letterbox', set='sandybay', tex=96, tris=70, cage=0.004, view=(18, 14), **O)
def sc_letterbox():
    """a brushed steel letterbox, its flap shut: its middle at x = 0, z = 0"""
    st = brushed(); box('fr', (0.300, 0.009, 0.070), st, (0, -0.0045, 0), r=0.0042, seg=4, lo=1); onto(box('gp', (0.262, 0.0010, 0.043), mat('gap', '#26282a', 0.05), (0, -0.0092, 0), r=0.0004, seg=1))
    box('fl', (0.256, 0.0042, 0.038), st, (0, -0.0105, 0.0004), (2.2, 0, 0), r=0.0016, seg=3, lo=0); onto(rod('lp', 0.0022, 0.0022, 0.250, st, (-0.125, -0.0126, -0.0165), (0, 90, 0), 16, 4))
    for s in (-1, 1): screw('ls%d' % s, (s * 0.1405, -0.0090, 0), 0.0036, 'y', st)
@thing('sc-hinge-w', set='sandybay', tex=64, tris=70, cage=0.003, view=(26, 14), **O)
def sc_hinge_w():
    """a white uPVC door's hinge: its barrel at the edge (x = 0), its plate on the door's face; z = 0 its middle"""
    w = white('pvc', '#f3f3f0', 0.6); box('pt', (0.052, 0.012, 0.096), w, (0.034, -0.006, 0), r=0.004, seg=4, lo=1); o = turned('kn', [(0.0, 0.0), (0.0085, 0.0), (0.0105, 0.002), (0.0105, 0.110), (0.0085, 0.112), (0.0, 0.112)], w, [(0.0, 0.0), (0.0107, 0.0), (0.0107, 0.112), (0.0, 0.112)], 8, 48); place(o, (0, -0.0105, -0.056))
    for z in (-0.020, 0.018): onto(torus('hk%d' % (z * 1e3), 0.0105, 0.0009, mat('gap', '#3a3a3a', 0.05), (0, -0.0105, z), (0, 0, 0), 32, 6))
    for z in (-0.031, 0.031): screw('hs%d' % (z * 1e3), (0.041, -0.0120, z), 0.0040, 'y', white('capw', '#e6e6e2', 0.5))

@thing('sc-rug', set='sandybay', tex=224, tris=420, cage=0.004, view=(24, 46), **O)
def sc_rug():
    """HALF the yellow room's rug (the other half's this one turned round): 1.4 across, 2.4 deep, its middle edge at x = 0, its fringe at x = 1.4. Woven cream, a white border, a border of little diamonds, tassels"""
    D = 2.4; W = 1.4
    def rg(n):
        x, y, z = n.xyz(); ax = n.math('SUBTRACT', W, x); ay = n.math('SUBTRACT', D / 2, n.math('ABSOLUTE', y)); e = n.math('MINIMUM', ax, ay); rib = n.math('SINE', n.mul(y, TAU / 0.011)); tw = n.noise(0.02, 3); base_ = n.mix('#ecdfbd', '#f7efd8', n.map(n.add(n.mul(tw, 0.7), n.mul(n.map(rib, -1, 1), 0.3)), 0.35, 0.65)); band = lambda a, b: n.mul(n.map(e, a - 0.004, a + 0.004), n.map(e, b - 0.004, b + 0.004, 1, 0))
        dia = lambda s: n.add(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', x, s)), 0.5)), n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', y, s)), 0.5))); d1 = dia(0.10); d2 = dia(0.40)
        c = n.mix(base_, '#e2c987', n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', d2, 0.36)), 0.020, 0.035, 1, 0), n.map(e, 0.27, 0.28))); c = n.mix(c, '#d9b765', n.mul(n.map(d2, 0.10, 0.12, 1, 0), n.map(e, 0.27, 0.28))); c = n.mix(c, '#ffffff', band(0.05, 0.14)); c = n.mix(c, '#d9b765', n.mul(n.map(d1, 0.26, 0.30, 1, 0), band(0.05, 0.14))); c = n.mix(c, '#cfa94f', band(0.17, 0.185)); c = n.mix(c, '#cfa94f', band(0.205, 0.212)); return dict(col=c, gloss=0.04, bump=n.bump(n.add(n.mul(n.map(rib, -1, 1), 0.6), n.mul(n.noise(0.004, 3), 0.4)), 0.0016))
    m = mat('rug', make=rg); o = grid('top', lambda U, V: (U * W, (V - 0.5) * D, 0.0085 + 0 * U), 40, 60, m, (2, 2)); LOW[o.name].data.transform(Matrix.Identity(4))
    for s in (-1, 1): q = grid('ed%d' % s, lambda U, V, s=s: (U * W, 0 * U + s * D / 2, V * 0.0085), 2, 1, m, (1, 1)); _facing(q, (0, s, 0))
    q = grid('ede', lambda U, V: (0 * U + W, (U - 0.5) * D, V * 0.0085), 2, 1, m, (1, 1)); _facing(q, (1, 0, 0)); fr = mat('fringe', make=lambda n: dict(col=n.mix('#d8cba6', '#f6eed8', n.map(n.noise(0.004, 3, at=n.scale(n.obj(), (0.15, 1, 1))), 0.3, 0.7)), gloss=0.03, bump=n.bump(n.noise(0.003, 2, at=n.scale(n.obj(), (0.1, 1, 1))), 0.0012)), texel=0.35); g = random.Random(3); N_ = 48
    for i in range(N_):
        y = (i + 0.5) / N_ * D - D / 2; j, L = g.uniform(-0.010, 0.010), g.uniform(0.042, 0.054); P = [(W - 0.002, y, 0.006), (W + 0.012, y, 0.0075), (W + 0.028, y + j * 0.5, 0.005), (W + L, y + j, 0.0025)]; hi = tube('fr%d' % i, P, [0.0050, 0.0062, 0.0085, 0.0105], fr, 8, 3, 2, 1, flat=0.4); base._drop(hi); a = 0.0055; b = 0.0115; LOW[hi.name] = mesh('fr%d_lo' % i, [(W - 0.002, y - a, 0.0075), (W - 0.002, y + a, 0.0075), (W + L, y + j + b, 0.0045), (W + L, y + j - b, 0.0045)], [(0, 3, 2, 1)], fr, 60)
def _facing(o, k):
    """turned so its light one faces the way k points (and the detailed one)"""
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str) and Vector(q.data.polygons[0].normal).dot(Vector(k)) < 0: q.data.flip_normals()
    return o


# ------------------------------------------------------------------ THE BATHROOM
@thing('sc-vanity', set='sandybay', tex=224, tris=620, cage=0.006, view=(20, 12), **O)
def sc_vanity():
    """the white gloss unit under the basin, its doors off (they swing): the wall at y = 0, 0.6 wide, 0.45 deep, 0.82 high. In it: towels, a box of tissues; the bleach, the mouthwash, the bath salts; the basin's trap"""
    W, D, H = 0.60, 0.45, 0.82; g = white('gloss', '#f7f7f5', 0.8, 0.7); i_ = white('inside', '#efefec', 0.35, 0.8); B = lambda n_, s, p, m: board(n_, s, m, p, 0.001, 0)
    for s in (-1, 1): B('sd%d' % s, (0.016, D - 0.020, H - 0.060), (s * (W / 2 - 0.008), -(D - 0.020) / 2, 0.060 + (H - 0.060) / 2), g)
    B('bk', (W - 0.032, 0.010, H - 0.06), (0, -0.006, 0.060 + (H - 0.06) / 2), i_); B('fl', (W - 0.032, D - 0.022, 0.016), (0, -(D - 0.022) / 2, 0.068), i_); B('sh', (W - 0.032, D - 0.050, 0.014), (0, -(D - 0.050) / 2 - 0.004, 0.440), i_); B('pl', (W - 0.04, D - 0.060, 0.058), (0, -(D - 0.060) / 2, 0.029), white('kick', '#d8d8d6', 0.4, 0.5)); B('rl', (W - 0.032, 0.016, 0.030), (0, -D + 0.029, H - 0.016), g)
    for s in (-1, 1): [onto(cyl('hd%d%d' % (s, z * 100), 0.0165, 0.0165, 0.003, chrome(), (s * (W / 2 - 0.0165), -D + 0.075, z), (0, -s * 90, 0), 32, None, 0.001)) for z in (0.16, 0.72)]
    # the trap under the basin and its pipes, at the back
    p = white('pvcp', '#ececea', 0.55); tube('trap', [(0.0, -0.21, 0.815), (0.0, -0.21, 0.700), (0.0, -0.205, 0.672), (0.0, -0.180, 0.660), (0.0, -0.155, 0.672), (0.0, -0.148, 0.705), (0.0, -0.130, 0.722), (0.0, -0.010, 0.722)], 0.0165, p, 20, 7, 6, 1); [onto(cyl('nt%d' % i, 0.0215, 0.0215, 0.020, p, at, r, 24, None, 0.003)) for i, (at, r) in enumerate((((0, -0.21, 0.745), (0, 0, 0)), ((0, -0.21, 0.690), (0, 0, 0)), ((0, -0.105, 0.722), (90, 0, 0))))]
    for s, c in ((-1, '#2a63b8'), (1, '#c8302a')): tube('fx%d' % s, [(s * 0.028, -0.10, 0.815), (s * 0.05, -0.09, 0.66), (s * 0.075, -0.05, 0.56), (s * 0.075, -0.012, 0.52)], 0.0062, mat('braid', '#b9bdc1', 0.55, True), 12, 4, 6, 1); onto(cyl('tp%d' % s, 0.0075, 0.0075, 0.016, mat('tap' + c, c, 0.5), (s * 0.075, -0.012, 0.530), (90, 0, 0), 20, None, 0.001))
    # on the shelf (x = -: the window's side): three towels, a box of tissues
    z = 0.4475
    for i, (c, d_) in enumerate((('#efe9da', 2), ('#a8121e', -2), ('#2f6d73', 3))): folded('t%d' % i, 0.200, 0.155, 0.068, 3, terry('ty' + c, c, 1.0, 0.0020, 0.006), (-0.155 + i * 0.002, -0.205, z), d_, i + 2, 1, 0.003); z += 0.064
    tb = svg('sc_tissue', 700, 300, '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1558b0"/><stop offset="1" stop-color="#4aa3ea"/></linearGradient></defs><rect width="700" height="300" fill="url(#g)"/><path d="M0 230 q180 -90 360 -20 t340 -40 V300 H0z" fill="#ffffff" opacity=".28"/><text x="350" y="150" font-family="Lobster" font-size="170" fill="#fff" text-anchor="middle">Kleenex</text><text x="350" y="236" font-family="Montserrat" font-weight="700" font-size="58" fill="#fff" text-anchor="middle">balsam</text>'); q = box('tis', (0.215, 0.115, 0.062), label('tisl', tb, 0.45, 1.3), (0, 0, 0.031), r=0.001, seg=1, lo=0); o = onto(ball('ti', 0.024, mat('tw', '#fbfbf9', 0.05), (0, 0, 0.068), (1.3, 0.35, 0.8), sub=4)); s2 = onto(ball('tih', 0.040, mat('tdk', '#17324f', 0.1), (0, 0, 0.0615), (1.4, 0.42, 0.03), sub=3)); [place(k, (0.150, -0.235, 0.4475), (0, 0, -5)) for k in (q, o, s2)]
    # on its floor: bleach, mouthwash, bath salts
    z = 0.0765; bl = svg('sc_bleach', 700, 700, '<rect width="700" height="700" fill="#f6f6f4"/><rect x="130" y="110" width="440" height="430" rx="30" fill="#1b4fa8"/><text x="350" y="260" font-family="Archivo Black" font-size="86" fill="#fff" text-anchor="middle">Domestos</text><rect x="130" y="300" width="440" height="70" fill="#e0203a"/><text x="350" y="352" font-family="Montserrat" font-weight="700" font-size="48" fill="#fff" text-anchor="middle">THICK BLEACH</text><text x="350" y="450" font-family="Montserrat" font-weight="600" font-size="40" fill="#fff" text-anchor="middle">kills germs dead</text>')
    a = turned('bl', [(0.0, 0.0), (0.036, 0.0), (0.0385, 0.004), (0.0385, 0.105), (0.033, 0.130), (0.020, 0.150), (0.017, 0.160), (0.0, 0.160)], label('bll', bl, 0.55, 1.2), [(0.0385, 0.0), (0.0385, 0.108), (0.018, 0.153), (0.018, 0.16)], 12, squash=(1.0, 0.72)); c = lathe('blc', [(0.0, 0.159), (0.0195, 0.159), (0.0195, 0.186), (0.016, 0.200), (0.0, 0.200)], mat('bcap', '#c8102e', 0.55), 48, 8); [place(k, (0.105, -0.165, z), (0, 0, 8)) for k in (a, c)]
    mw = svg('sc_mouth', 700, 700, '<rect width="700" height="700" fill="#1f73c0"/><rect y="0" width="700" height="90" fill="#2f8ad8"/><rect x="60" y="170" width="580" height="330" fill="#0c3f80"/><text x="350" y="300" font-family="Montserrat" font-weight="700" font-size="100" fill="#fff" text-anchor="middle">LISTERINE</text><text x="350" y="380" font-family="Montserrat" font-weight="600" font-size="52" fill="#8fe0f0" text-anchor="middle">COOL MINT</text><text x="350" y="450" font-family="Montserrat" font-size="36" fill="#fff" text-anchor="middle">500 ml</text>')
    a = turned('mw', [(0.0, 0.0), (0.030, 0.0), (0.032, 0.003), (0.032, 0.096), (0.027, 0.112), (0.014, 0.122), (0.014, 0.128), (0.0, 0.128)], label('mwl', mw, 0.8, 1.2), [(0.032, 0.0), (0.032, 0.098), (0.014, 0.121), (0.014, 0.128)], 10, squash=(1.05, 0.72)); c = lathe('mwc', [(0.0, 0.127), (0.0165, 0.127), (0.0165, 0.156), (0.0145, 0.159), (0.0, 0.159)], black('mcap', '#17181b', 0.5), 48, 8); [place(k, (0.040, -0.255, z), (0, 0, -6)) for k in (a, c)]
    bs = svg('sc_salts', 700, 500, '<rect width="700" height="500" fill="#d98ab0"/><rect x="110" y="70" width="480" height="360" rx="180" fill="#fff6fa"/><text x="350" y="215" font-family="Great Vibes" font-size="130" fill="#a83a72" text-anchor="middle">Rose</text><text x="350" y="300" font-family="Montserrat" font-weight="600" font-size="48" fill="#a83a72" text-anchor="middle">BATH SALTS</text>'); a = lathe('bs', [(0.0, 0.0), (0.033, 0.0), (0.035, 0.003), (0.035, 0.088), (0.030, 0.094), (0.0, 0.094)], label('bsl', bs, 0.6, 1.1), 80, 12); c = lathe('bsc', [(0.0, 0.093), (0.0335, 0.093), (0.0335, 0.116), (0.031, 0.119), (0.0, 0.119)], mat('gcap', '#d8b45a', 0.75, True), 64, 12); [place(k, (-0.030, -0.180, z)) for k in (a, c)]
    # (and a spare loo roll or two, beside them)
    for i, (x, y) in enumerate(((-0.185, -0.17), (-0.185, -0.285))): o = turned('lr%d' % i, [(0.0, 0.0), (0.050, 0.0), (0.054, 0.003), (0.054, 0.097), (0.050, 0.100), (0.022, 0.100), (0.021, 0.097), (0.0, 0.080)], mat('tpaper', make=lambda n: dict(col=n.mix('#fbfbf9', '#eeeeea', n.map(n.voronoi(0.010), 0.1, 0.5)), gloss=0.03, bump=n.bump(n.map(n.voronoi(0.010), 0.0, 0.5), 0.0010))), [(0.054, 0.0), (0.054, 0.099), (0.0215, 0.100), (0.0, 0.082)], 11); place(o, (x, y, z))
@thing('sc-vanity-door', set='sandybay', tex=96, tris=120, cage=0.004, view=(24, 10), **O)
def sc_vanity_door():
    """one of its doors: hinged at x = 0, 0.296 wide, its back at y = 0, z from the floor; its long steel bar near its free edge"""
    g = white('gloss', '#f8f8f6', 0.85); board('d', (0.296, 0.020, 0.740), g, (0.148, -0.010, 0.440), 0.003, 1); st = mat('bst', make=lambda n: dict(col=n.mix('#b4b8bb', '#d6d9db', n.noise(0.003, 3, at=n.scale(n.obj(), (1, 1, 0.05)))), gloss=0.6, metal=True)); rod('br', 0.0065, 0.0065, 0.260, st, (0.258, -0.052, 0.470), seg=32, lo=6, bevel=0.0015)
    for z in (0.505, 0.695): rod('p%d' % (z * 1000), 0.0050, 0.0050, 0.036, st, (0.258, -0.018, z), (90, 0, 0), 20, 5)
    onto(box('eg', (0.003, 0.0012, 0.734), mat('gg', '#c9c9c6', 0.3), (0.2945, -0.0204, 0.440)))

@thing('sc-looroll', set='sandybay', tex=128, tris=260, cage=0.005, view=(26, 14), **O)
def sc_looroll():
    """the loo roll on its chrome holder: the wall at y = 0, z = 0 the arm's height; the roll across in front (its axis out from the wall)"""
    c = chrome(); box('pl', (0.052, 0.009, 0.052), c, (0, -0.0045, 0.010), r=0.003, seg=3, lo=1); tube('arm', [(0, -0.006, 0.010), (0, -0.018, 0.010), (0, -0.022, 0.0), (0, -0.030, -0.002), (0, -0.142, -0.002), (0, -0.148, 0.004), (0, -0.148, 0.012)], 0.0052, c, 14, 5, 5, 1)
    tp = mat('tpaper', make=lambda n: dict(col=n.mix('#fdfdfb', '#eeeeea', n.map(n.voronoi(0.011), 0.1, 0.5)), gloss=0.03, bump=n.bump(n.map(n.voronoi(0.011), 0.0, 0.5), 0.0012))); en = mat('tpend', make=lambda n: (lambda x, y, z: dict(col=n.mix('#f6f6f2', '#dededa', n.map(n.math('SINE', n.mul(n.math('SQRT', n.add(n.mul(x, x), n.mul(z, z))), 2600)), 0.0, 1.0)), gloss=0.02))(*n.xyz())); cd = mat('core', '#b89a72', 0.05); R = 0.056
    o = lathe('roll', [(0.0205, 0.0), (R - 0.001, 0.0), (R, 0.001), (R, 0.099), (R - 0.001, 0.100), (0.0205, 0.100), (0.0205, 0.0)], [tp, en, cd], 96, None, mats=[1, 0, 0, 0, 1, 2]); l = lathe('roll_lo', [(0.0205, 0.0), (R, 0.0), (R, 0.100), (0.0205, 0.100), (0.0205, 0.0)], [tp, en, cd], 18, None, mats=[1, 0, 1, 2]); LOW.pop(l.name, None); LOW[o.name] = l; place(o, (0, -0.034, -0.018), (90, 0, 0))
    # the end hanging down at the front side, folded to a point, its perforations
    f = lambda a, b: np.stack([-R - 0.0012 - 0.006 * np.clip(b, 0, 1) ** 2 + 0.002 * np.sin(b * 5 + a * 20), -0.084 + a * (1 - 0.0 * b), -0.018 - b * 0.105 + 0 * a], 1); net('tail', f, [-0.049, 0.049], [-0.02, 0.35, 0.75, 1.0], tp, 10, front=(-1, 0, 0)); q = net('tailb', lambda a, b: f(a, b) + (0.0012, 0, 0), [-0.049, 0.049], [-0.02, 0.35, 0.75, 1.0], tp, 10, front=(1, 0, 0)); onto(tube('pf', [(-R - 0.0012 - 0.006 * 0.36, -0.132, -0.018 - 0.063), (-R - 0.0012 - 0.006 * 0.36, -0.036, -0.018 - 0.063)], 0.0008, mat('pfm', '#d5d5d0', 0.02), 5, 3, 20, 1))
@thing('sc-towelring', set='sandybay', tex=64, tris=230, cage=0.003, view=(24, 12), **O)
def sc_towelring():
    """a chrome towel ring: the wall at y = 0, z = 0 its mount's middle"""
    c = chrome(); box('pl', (0.050, 0.010, 0.050), c, (0, -0.005, 0), r=0.0032, seg=4, lo=1); box('bl', (0.022, 0.024, 0.022), c, (0, -0.021, 0), r=0.003, seg=3, lo=0); torus('rg', 0.080, 0.0058, c, (0, -0.026, -0.078), (88, 0, 0), 96, 14, (24, 5)); onto(cyl('ey', 0.0095, 0.0095, 0.018, c, (-0.009, -0.026, 0.001), (0, 90, 0), 32, None, 0.002))

@thing('sc-ladder', set='sandybay', tex=192, tris=900, cage=0.006, view=(26, 8), **O)
def sc_ladder():
    """the bathroom's curved chrome ladder rail (0.5 x 1.2, its foot at 0.16) with a red towel over its top right end: the wall at y = 0, the floor at z = 0"""
    c = chrome(0.7); W, Y0, H = 0.5, 0.16, 1.2; off = lambda t: 0.05 + 0.035 * math.sin(t * math.pi)
    for s in (-1, 1): o = _tube('up%d' % s, [Vector((s * W / 2, -off(t), Y0 + H * t)) for t in np.linspace(0, 1, 60)], [0.0135] * 60, c, 24); LOW[o.name] = _tube('up%d_lo' % s, [Vector((s * W / 2, -off(t), Y0 + H * t)) for t in np.linspace(0, 1, 6)], [0.0138] * 6, c, 6); onto(ball('en%d' % s, 0.0135, c, (s * W / 2, -off(1), Y0 + H), (1, 1, 0.5), sub=3))
    z = Y0 + 0.04; gaps = (0.36, 0.7); i = 0
    while z < Y0 + H - 0.03:
        t = (z - Y0) / H; o = _tube('r%d' % i, [Vector((x, -off(t), z)) for x in (-W / 2 + 0.006, 0, W / 2 - 0.006)], [0.009] * 3, c, 16, caps=False); LOW[o.name] = _tube('r%d_lo' % i, [Vector((x, -off(t), z)) for x in (-W / 2 + 0.006, W / 2 - 0.006)], [0.0094] * 2, c, 4, caps=False); z += 0.07 if any(abs(t - g) < 0.02 for g in gaps) else 0.033; i += 1
    for s in (-1, 1):
        for zz in (Y0 + 0.12, Y0 + H - 0.12): rod('st%d%d' % (s, zz * 100), 0.012, 0.012, off((zz - Y0) / H) - 0.002, c, (s * W / 2, 0, zz), (90, 0, 0), 24, 5)
    # its valves and tails to the floor
    for s in (-1, 1): rod('tl%d' % s, 0.0075, 0.0075, Y0 - 0.02, c, (s * W / 2, -0.05, 0), seg=20, lo=5); rod('vn%d' % s, 0.0135, 0.0135, 0.040, c, (s * W / 2, -0.05, Y0 - 0.045), seg=6, lo=6); o = rod('vh%d' % s, 0.0175, 0.0190, 0.046 if s > 0 else 0.028, white('trv', '#f6f6f4', 0.55), (s * W / 2, -0.062, Y0 - 0.026), (90, 0, 0), 48, 10, 0.004)
    # the towel: folded lengthways over the top rung, both ends down, a woven band across it
    def tw(n): h = n.xyz()[2]; v = n.voronoi(0.006); s = n.noise(0.004, 3, 0.7); k = n.add(n.mul(n.map(v, 0, 0.8, 1, 0), 0.6), n.mul(s, 0.4)); b = n.add(n.mul(n.map(h, 0.945, 0.948), n.map(h, 0.985, 0.988, 1, 0)), n.mul(n.map(h, 0.930, 0.932), n.map(h, 0.936, 0.938, 1, 0))); return dict(col=n.mix(n.mix('#7d0c16', '#b81a2a', n.map(k, 0.25, 0.75)), '#8c0f1b', b), gloss=0.04, bump=n.bump(n.mul(k, n.math('SUBTRACT', 1, b)), 0.0022))
    m = mat('redt', make=tw); tx = W / 2 - 0.115; TOP = Y0 + H - 0.028; yt = -off(0.975)
    def prof(front): return [(yt - 0.026, TOP - 0.46), (yt - 0.027, TOP - 0.25), (yt - 0.0215, TOP - 0.05), (yt - 0.012, TOP + 0.010), (yt, TOP + 0.0165), (yt + 0.012, TOP + 0.008), (yt + 0.020, TOP - 0.05), (yt + 0.018, TOP - 0.17), (yt + 0.016, TOP - 0.29)]
    pr = prof(1); ss = np.linspace(0, 1, len(pr))
    def sh(th):
        def f(a, b): t = np.array(curve(pr, 6)); s = np.linspace(0, 1, len(t)); y, zz = np.interp(b, s, t[:, 0]), np.interp(b, s, t[:, 1]); P_ = np.stack([a, zz, 0 * a], 1); q = noise(P_, 0.09, 4, 2) * 0.004 * np.clip(np.abs(b - 0.5) * 3, 0, 1); sg = np.where(b < 0.5, -1, 1); return np.stack([a * (1 + 0.02 * np.sin(b * 9)) + tx, y + (q + sg * th), zz + th * np.exp(-((b - 0.5) / 0.09) ** 2)], 1)
        return f
    lb = [0, 0.18, 0.40, 0.5, 0.60, 0.8, 1]; net('tw', sh(0.006), [-0.105, 0.0, 0.105], lb, m, 24, front=(0, 0, 1)); net('twi', sh(-0.002), [-0.105, 0.105], lb, m, 16, front=(0, 0, -1))
    for s in (-1, 1):
        A, B2 = sh(0.006), sh(-0.002); bb = np.array(lb); hiP = lambda b: (A(np.full(len(b), s * 0.105), b), B2(np.full(len(b), s * 0.105), b)); p, q = hiP(bb); V = np.concatenate([p, q]); n = len(bb); F = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]; o = mesh('twe%d' % s, V, F, m, 60); _facing(o, (s, 0, 0)); same(o)
    for nm, b in (('ha', 0.0), ('hb', 1.0)): p = sh(0.006)(np.array([-0.105, 0.105]), np.full(2, b)); q = sh(-0.002)(np.array([-0.105, 0.105]), np.full(2, b)); o = mesh('tw' + nm, np.concatenate([p, q]), [(0, 1, 3, 2)], m, 60); _facing(o, (0, 0, -1)); same(o)

@thing('sc-bathmat', set='sandybay', tex=128, tris=420, cage=0.012, view=(28, 32), **O)
def sc_bathmat():
    """the red fluffy mat hung over the bath's edge: z = 0 the rim's top, y = 0 the bath's outside face (the room toward -y); 0.5 wide"""
    def fl(n): a = n.noise(0.006, 4, 0.7, distort=1.4); b = n.voronoi(0.009); h = n.add(n.mul(a, 0.55), n.mul(n.map(b, 0, 0.8, 1, 0), 0.45)); return dict(col=n.ramp(h, [(0.25, '#5e0810'), (0.5, '#a51422'), (0.75, '#d02a3a')]), gloss=0.03, bump=n.bump(h, 0.006))
    m = mat('fluff', make=fl); pr = curve([(0.300, 0.010), (0.296, 0.022), (0.27, 0.030), (0.15, 0.031), (0.03, 0.031), (-0.012, 0.027), (-0.032, 0.008), (-0.037, -0.03), (-0.038, -0.11), (-0.036, -0.195), (-0.026, -0.212), (-0.012, -0.206)], 1); t = np.array(pr); s = np.r_[0, np.cumsum(np.hypot(*np.diff(t, axis=0).T))]; s /= s[-1]
    T = np.array(curve(pr, 10)); S_ = np.r_[0, np.cumsum(np.hypot(*np.diff(T, axis=0).T))]; S_ /= S_[-1]
    def f(a, b): y, z = np.interp(b, S_, T[:, 0]), np.interp(b, S_, T[:, 1]); e = np.clip((0.25 - np.abs(a)) / 0.022, 0, 1); k = np.sqrt(np.clip(1 - (1 - e) ** 2, 0, 1)); cy, cz = np.interp(b, [0, 0.5, 0.62, 1], [0.28, 0.0, -0.006, -0.006]), np.interp(b, [0, 0.5, 0.62, 1], [0.003, 0.003, -0.02, -0.2]); P = np.stack([a, y, z], 1); q = noise(P, 0.020, 3, 3) * 0.0050 + noise(P, 0.10, 5, 2) * 0.004; flat = np.where(b < 0.55, 1, 0); return np.stack([a + noise(np.stack([b * 0.5, 0 * b, 0 * b], 1), 0.03, 2, 2) * 0.005, np.where(flat, y, cy + (y - cy) * (0.35 + 0.65 * k)) - (1 - flat) * q, np.where(flat, cz + (z - cz) * (0.15 + 0.85 * k), z) + flat * q], 1)
    net('mat', f, [-0.25, -0.236, -0.15, -0.05, 0.05, 0.15, 0.236, 0.25], list(S_[[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110]]), m, 14, 70, front=(0, -0.5, 1))


# ------------------------------------------------------------------ THE EN-SUITE
@thing('sc-ensvanity', set='sandybay', tex=160, tris=260, cage=0.005, view=(24, 14), **O)
def sc_ensvanity():
    """the grey gloss unit hung under the basin (hollow, for the bowl), and the lit mirror over it (its glass is the game's own mirror, 0.54 x 0.70 at z = 1.5): the wall at y = 0, the floor at z = 0"""
    W, D = 0.60, 0.42; g = mat('greyg', make=lambda n: dict(col=n.mix('#83888c', '#777c80', n.map(n.noise(0.2, 2), 0.35, 0.65)), gloss=0.8)); B = lambda n_, s, p, m, lo=0: board(n_, s, m, p, 0.0015, lo)
    for s in (-1, 1): B('s%d' % s, (0.018, D - 0.020, 0.49), (s * (W / 2 - 0.009), -(D - 0.020) / 2, 0.545), g)
    B('bt', (W - 0.036, D - 0.022, 0.018), (0, -(D - 0.022) / 2, 0.309), g); B('rl', (W - 0.036, 0.018, 0.034), (0, -D + 0.030, 0.770), black('shade', '#4a4d50', 0.2)); 
    for i, z in enumerate((0.418, 0.656)): B('f%d' % i, (W - 0.003, 0.020, 0.230), (0, -D + 0.010, z), g, 1); o = tube('h%d' % i, [(-0.110, -D + 0.002, z + 0.070), (-0.110, -D - 0.022, z + 0.070), (-0.100, -D - 0.028, z + 0.070), (0.100, -D - 0.028, z + 0.070), (0.110, -D - 0.022, z + 0.070), (0.110, -D + 0.002, z + 0.070)], 0.0050, chrome(), 14, 5, 3, 1)
    # the mirror's frame: a slim chrome edge, a frosted band that lights, its touch button
    c = chrome(0.7); fw, fh = 0.58, 0.74; lt = mat('led', make=lambda n: dict(col='#fffdf2', gloss=0.4)); b = box('mb', (fw, 0.014, fh), c, (0, -0.007, 1.5), r=0.002, seg=2, lo=0)
    for i, (w, h, x, z) in enumerate(((fw - 0.006, 0.020, 0, fh / 2 - 0.013), (fw - 0.006, 0.020, 0, -fh / 2 + 0.013), (0.020, fh - 0.006, -fw / 2 + 0.013, 0), (0.020, fh - 0.006, fw / 2 - 0.013, 0))): onto(box('lb%d' % i, (w, 0.002, h), lt, (x, -0.0148, 1.5 + z), r=0.0006, seg=1))
    onto(grid('gl', lambda U, V: ((U - 0.5) * 0.54, 0 * U - 0.0146, 1.5 + (V - 0.5) * 0.70), 2, 2, mat('glass', '#c6d0d4', 0.95, True, texel=0.4), None))
@thing('sc-ensrail', set='sandybay', tex=160, tris=560, cage=0.006, view=(24, 6), **O)
def sc_ensrail():
    """the en-suite's towel rail (0.5 x 1.1, its foot at 0.45): a cream bath towel over the top, a little red one lower down. The wall at y = 0, the floor at z = 0"""
    c = chrome(0.7); W, Y0, H = 0.5, 0.45, 1.1
    for s in (-1, 1): bar('u%d' % s, 'z', [(Y0, s * W / 2, -0.065, 0.026, 0.026), (Y0 + H, s * W / 2, -0.065, 0.026, 0.026)], c, 0.004, 4, 0); [rod('w%d%d' % (s, z * 10), 0.0085, 0.0085, 0.052, c, (s * W / 2, 0, z), (90, 0, 0), 24, 5) for z in (Y0 + 0.1, Y0 + H - 0.1)]; [onto(cyl('wp%d%d' % (s, z * 10), 0.018, 0.018, 0.005, c, (s * W / 2, 0, z), (90, 0, 0), 32, None, 0.001)) for z in (Y0 + 0.1, Y0 + H - 0.1)]
    n = 9; Z = [Y0 + 0.05 + i * (H - 0.1) / (n - 1) for i in range(n)]
    for i, z in enumerate(Z): o = _tube('r%d' % i, [Vector((x, -0.065, z)) for x in (-W / 2 + 0.010, 0, W / 2 - 0.010)], [0.0095] * 3, c, 18, caps=False); LOW[o.name] = _tube('r%d_lo' % i, [Vector((x, -0.065, z)) for x in (-W / 2 + 0.010, W / 2 - 0.010)], [0.0098] * 2, c, 5, caps=False)
    def towel(nm, hw, top, front, back, a, b, band, seed, th=0.0065):
        def tw(n): h = n.xyz()[2]; v = n.voronoi(0.006); s = n.noise(0.004, 3, 0.7); k = n.add(n.mul(n.map(v, 0, 0.8, 1, 0), 0.6), n.mul(s, 0.4)); z0 = top - front; bd = n.mul(n.map(h, z0 + 0.052, z0 + 0.054), n.map(h, z0 + 0.092, z0 + 0.094, 1, 0)); return dict(col=n.mix(n.mix(a, b, n.map(k, 0.25, 0.75)), band, bd), gloss=0.04, bump=n.bump(n.mul(k, n.math('SUBTRACT', 1, bd)), 0.0020))
        m = mat(nm, make=tw); Y = -0.065; pr = [(Y - 0.0245, top - front), (Y - 0.0225, top - front * 0.5), (Y - 0.0175, top - 0.045), (Y - 0.011, top + 0.005), (Y, top + 0.0115), (Y + 0.011, top + 0.005), (Y + 0.0165, top - 0.045), (Y + 0.0175, top - back * 0.5), (Y + 0.017, top - back)]
        def f(t0):
            def g(u, b): t = np.array(curve(pr, 6)); s = np.linspace(0, 1, len(t)); y, zz = np.interp(b, s, t[:, 0]), np.interp(b, s, t[:, 1]); q = noise(np.stack([u, zz * 0.4, 0 * u + (b > 0.5)], 1), 0.07, seed, 2) * 0.0045 * np.clip(np.abs(b - 0.5) * 3, 0, 1); sg = np.where(b < 0.5, -1, 1); return np.stack([u * (1 + 0.015 * np.sin(b * 8 + seed)), np.minimum(y + q + sg * t0, -0.006), zz + t0 * np.exp(-((b - 0.5) / 0.09) ** 2)], 1)
            return g
        lb = [0, 0.2, 0.40, 0.5, 0.60, 1]; net(nm, f(th), [-hw, -hw / 3, hw / 3, hw], lb, m, 22, front=(0, 0, 1)); hiB = f(-0.002); net(nm + 'i', hiB, [-hw, hw], lb, m, 14, front=(0, 0, -1)); bb = np.array(lb)
        for s in (-1, 1): p, q = f(th)(np.full(len(bb), s * hw), bb), hiB(np.full(len(bb), s * hw), bb); k = len(bb); o = mesh(nm + 'e%d' % s, np.concatenate([p, q]), [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], m, 60); _facing(o, (s, 0, 0)); same(o)
        p, q = f(th)(np.array([-hw, hw]), np.zeros(2)), hiB(np.array([-hw, hw]), np.zeros(2)); o = mesh(nm + 'h', np.concatenate([p, q]), [(0, 1, 3, 2)], m, 60); _facing(o, (0, 0, -1)); same(o)
    towel('cream', 0.205, Z[8] + 0.004, 0.55, 0.48, '#cfc5b0', '#f8f2e4', '#e4d6b8', 3); towel('red', 0.165, Z[3] + 0.004, 0.31, 0.26, '#7d0c16', '#cc1c30', '#e9d9c0', 7)
@thing('sc-enstray', set='sandybay', tex=96, tris=120, cage=0.004, view=(24, 40), **O)
def sc_enstray():
    """the shower's tray: 1.03 (x) by 1.71 (y), its rim 0.04 high, a dished non-slip floor, a chrome waste; its glass's foot along the front"""
    W, D = 1.03, 1.71; s_ = mat('stone', make=lambda n: dict(col=n.mix('#f6f6f3', '#ebebe7', n.map(n.noise(0.3, 2), 0.35, 0.65)), gloss=0.55, bump=n.bump(n.mul(n.map(n.voronoi(0.020, rand=0.0), 0.25, 0.32, 1, 0), n.mul(n.map(n.math('ABSOLUTE', n.xyz()[0]), 0.40, 0.42, 1, 0), n.map(n.math('ABSOLUTE', n.xyz()[1]), 0.72, 0.74, 1, 0))), 0.0010))); f = lambda a, b: np.stack([a, b, 0.040 - 0.013 * step(np.minimum(W / 2 - np.abs(a), D / 2 - np.abs(b)), 0.035, 0.075) - 0.004 * np.exp(-(np.hypot(a, b) / 0.3) ** 2)], 1); net('tr', f, [-W / 2, -W / 2 + 0.035, -W / 2 + 0.075, 0, W / 2 - 0.075, W / 2 - 0.035, W / 2], [-D / 2, -D / 2 + 0.035, -D / 2 + 0.075, 0, D / 2 - 0.075, D / 2 - 0.035, D / 2], s_, 10); q = net('fr', lambda a, b: np.stack([a, 0 * a - D / 2, b], 1), [-W / 2, W / 2], [0, 0.040], s_, 2, front=(0, -1, 0))
    onto(cyl('ws', 0.057, 0.057, 0.004, chrome(), (0, 0, 0.0225), (0, 0, 0), 64, None, 0.0015)); [onto(cyl('wh%d' % i, 0.0045, 0.0045, 0.0012, mat('wd', '#222426', 0.1), (math.cos(i / 10 * TAU) * r, math.sin(i / 10 * TAU) * r, 0.0262), (0, 0, 0), 12, None)) for i in range(10) for r in (0.040,)]; onto(torus('wr', 0.024, 0.0016, mat('wd', ''), (0, 0, 0.0264), (0, 0, 0), 40, 6))
@thing('sc-ensglass', set='sandybay', tex=64, tris=200, cage=0.004, view=(24, 8), **O)
def sc_ensglass():
    """the walk-in shower's glass, 0.6 x 2.0: the wall's edge at x = 0, its chrome post at x = 0.6; a stay to the wall in front (1.71 on, toward -y) at its top"""
    c = chrome(); g = mat('pane', glass=('#d3e8ee', 0.16)); same(box('gl', (0.575, 0.008, 1.955), g, (0.3, 0, 1.0))); board('w0', (0.018, 0.026, 1.975), c, (0.009, 0, 1.0), 0.002, 0); board('w1', (0.024, 0.026, 1.975), c, (0.600, 0, 1.0), 0.002, 0); board('w2', (0.60, 0.022, 0.014), c, (0.30, 0, 0.019), 0.002, 0); board('w3', (0.60, 0.018, 0.012), c, (0.30, 0, 1.984), 0.002, 0); rod('stay', 0.0085, 0.0085, 1.700, c, (0.600, 0.0, 1.986), (90, 0, 0), 20, 6); rod('sp', 0.020, 0.020, 0.010, c, (0.600, -1.702, 1.986), (90, 0, 0), 32, 8)


# ------------------------------------------------------------------ THE CORRIDOR, THE AIRING CUPBOARD
@thing('sc-mat', set='sandybay', tex=160, tris=44, cage=0.009, view=(24, 44), **O)
def sc_mat():
    """the black ribbed mat inside the front door: 0.92 x 0.56"""
    W, D = 0.92, 0.56; r = mat('rub', make=lambda n: dict(col=n.mix('#141517', '#1f2022', n.noise(0.03, 3)), gloss=0.35)); box('b', (W, D, 0.011), r, (0, 0, 0.0055), r=0.0045, seg=3, lo=1)
    def pile(n): a = n.noise(0.003, 4, 0.75); g = n.noise(0.09, 4); return dict(col=n.mix(n.ramp(a, [(0.3, '#1c1d20'), (0.6, '#3a3c40'), (0.8, '#5a5c60')]), '#8a7a62', n.mul(n.map(g, 0.56, 0.75), 0.28)), gloss=0.03, bump=n.bump(a, 0.0014))
    p = mat('pile', make=pile); N_ = 15
    for i in range(N_): onto(box('r%d' % i, (W - 0.07, 0.0215, 0.006), p, (0, (i - (N_ - 1) / 2) * 0.0325, 0.0122), r=0.0022, seg=3))
@thing('sc-cylinder', set='sandybay', tex=160, tris=760, cage=0.007, view=(28, 12), **O)
def sc_cylinder():
    """the hot-water cylinder in its white jacket, 0.44 across, its middle at x = y = 0, the floor at z = 0; its copper pipes up the back, its thermostat strapped on, the immersion heater's cap and lead on top; the white expansion vessel (hung beside it, x = +0.31, up at 1.24)"""
    jk = mat('foam', make=lambda n: dict(col=n.mix('#f5f5f1', '#dfdfd9', n.map(n.noise(0.08, 4), 0.35, 0.7)), gloss=0.3, bump=n.bump(n.add(n.mul(n.noise(0.03, 3), 0.7), n.mul(n.noise(0.008, 2), 0.3)), 0.004))); P = [(0.0, 0.05), (0.205, 0.05), (0.218, 0.062), (0.220, 0.10), (0.220, 1.02), (0.214, 1.062), (0.190, 1.105), (0.140, 1.136), (0.07, 1.149), (0.0, 1.150)]
    o = lathe('cy', curve(P[1:4], 4) + curve(P[4:], 5), jk, 96, None, 60); l = lathe('cy_lo', [P[1], P[3], P[4], P[6], P[7], P[9]], jk, 20, None, 60); LOW.pop(l.name, None); LOW[o.name] = l; rod('bs', 0.200, 0.200, 0.055, mat('base', '#7c5a34', 0.2), (0, 0, 0), seg=64, lo=16)
    st = mat('strap', '#c9ccce', 0.5, True)
    for z in (0.30, 0.86): onto(torus('sp%d' % (z * 100), 0.2212, 0.0040, st, (0, 0, z), (0, 0, 0), 96, 6))
    cu = mat('copper', make=lambda n: dict(col=n.mix('#b8733a', '#d9945a', n.map(n.noise(0.05, 4), 0.35, 0.7)), gloss=0.62, metal=True)); br = mat('brass', '#c9a14a', 0.65, True)
    lines = (('a', [(0.0, 0.0, 1.145), (0.0, 0.0, 1.235), (0.010, 0.012, 1.252), (0.06, 0.07, 1.262), (0.077, 0.190, 1.292), (0.080, 0.238, 1.33), (0.080, 0.238, 2.15)], 3), ('b', [(-0.080, 0.238, 2.15), (-0.080, 0.238, 0.0)], 1), ('c', [(0.170, 0.190, 0.0), (0.170, 0.190, 0.60), (0.170, 0.190, 1.44)], 1))
    for nm, Q, lon in lines: tube('p' + nm, Q, 0.0110, cu, 16, 5, 6, 1); 
    for i, (x, y, z) in enumerate(((0.080, 0.238, 1.40), (-0.080, 0.238, 1.24), (0.170, 0.190, 1.30), (0.0, 0.0, 1.19))): onto(cyl('nt%d' % i, 0.0165, 0.0165, 0.026, br, (x, y, z), (0, 0, 0), 6, None, 0.002))
    # a stop valve with its red wheel; pipe clips; the thermostat; the immersion heater
    tube('vs', [(-0.080, 0.170, 0.75), (-0.080, 0.115, 0.75)], 0.0085, br, 16, 5, 3, 1) if False else None; v = rod('vb', 0.0165, 0.0165, 0.050, br, (0.170, 0.190, 1.18), seg=6, lo=6); rod('vs', 0.006, 0.006, 0.040, br, (0.170, 0.190, 1.205), (90, 0, 0), 16, 5); w = torus('vw', 0.022, 0.0052, mat('redw', '#c8202a', 0.5), (0.170, 0.148, 1.205), (90, 0, 0), 48, 10, (10, 4)); [onto(tube('sk%d' % i, [(0.170, 0.148, 1.205), (0.170 + math.cos(a) * 0.022, 0.148, 1.205 + math.sin(a) * 0.022)], 0.003, mat('redw', ''), 6, 3, 1, 1)) for i, a in enumerate((0.5, 2.6, 4.7))]
    th = white('stat', '#f8f8f6', 0.55, 1.4); a = 0.62; b = box('st', (0.062, 0.032, 0.095), th, (0, 0, 0), r=0.004, seg=3, lo=0); d = cyl('sd', 0.021, 0.019, 0.008, th, (0, -0.016, 0.012), (90, 0, 0), 48, None, 0.002); k = box('sp', (0.0025, 0.0015, 0.014), mat('redw', ''), (0, -0.0246, 0.020)); onto(d, k); L = [b, d, k]
    for i in range(9): q = box('tk%d' % i, (0.0012, 0.0008, 0.005), mat('ink', '#333', 0.2) if False else mat('inkk', '#333333', 0.2), (math.sin(-2.1 + i * 0.52) * 0.0265, -0.0163, 0.012 + math.cos(-2.1 + i * 0.52) * 0.0265), (0, math.degrees(-2.1 + i * 0.52), 0)); onto(q); L.append(q)
    for q in L: place(q, (math.sin(a) * 0.231, -math.cos(a) * 0.231, 0.42), (0, 0, math.degrees(a)))
    tube('sw', [(math.sin(a) * 0.236, -math.cos(a) * 0.236, 0.465), (math.sin(a + .25) * 0.232, -math.cos(a + .25) * 0.232, 0.60), (math.sin(a + .6) * 0.230, -math.cos(a + .6) * 0.230, 0.90), (math.sin(a + 1.0) * 0.180, -math.cos(a + 1.0) * 0.180, 1.135), (0.115, 0.0, 1.170)], 0.0045, mat('flex', '#f0f0ec', 0.4), 8, 4, 8, 2)
    im = black('imm', '#1d1e21', 0.45, 1.3); rod('ih', 0.040, 0.037, 0.042, im, (0.085, -0.030, 1.128), seg=48, lo=10, bevel=0.005); onto(text('it', 'IMMERSION', 0.010, 0.0004, mat('wht', '#f4f4f2', 0.3), (0.085, -0.030, 1.1705), (0, 0, 0))); onto(cyl('in', 0.009, 0.009, 0.005, br, (0.085, -0.012, 1.169), (0, 0, 0), 6, None, 0.001)); rod('eb', 0.0310, 0.0310, 0.015, br, (0.085, -0.030, 1.112), seg=6, lo=6)
    ev = white('vessel', '#f4f4f0', 0.6); e = lathe('ev', curve([(0.0, -0.13), (0.045, -0.126), (0.074, -0.102), (0.080, -0.07)], 5)[:-1] + [(0.080, -0.07), (0.080, 0.07)] + curve([(0.080, 0.07), (0.074, 0.102), (0.045, 0.126), (0.0, 0.13)], 5)[1:], ev, 80, None, 60); l = lathe('ev_lo', [(0.0, -0.13), (0.066, -0.112), (0.080, -0.07), (0.080, 0.07), (0.066, 0.112), (0.0, 0.13)], ev, 12, None, 60); LOW.pop(l.name, None); LOW[e.name] = l; place(e, (0.31, 0.06, 1.24)); onto(torus('es', 0.0805, 0.0022, ev, (0.31, 0.06, 1.24), (0, 0, 0), 64, 8)); q = tube('ep', [(0.31, 0.06, 1.115), (0.31, 0.06, 1.05), (0.300, 0.075, 1.028), (0.245, 0.130, 1.024), (0.172, 0.190, 1.024)], 0.0075, cu, 14, 5, 5, 1)
@thing('sc-linen-a', set='sandybay', tex=160, tris=220, cage=0.008, view=(26, 20), **O)
def sc_linen_a():
    """a pile from the airing cupboard: four folded towels, 0.34 deep (y), 0.30 wide"""
    z = 0
    for i, (c, w, d, h, r) in enumerate((('#2f6d73', 0.300, 0.330, 0.066, 1), ('#efe9da', 0.292, 0.325, 0.058, -2), ('#b3142a', 0.296, 0.320, 0.064, 2), ('#8e9297', 0.285, 0.315, 0.060, -1))): folded('t%d' % i, w, d, h, 3 if i % 2 else 2, terry('ty%d' % i, c, 1.0, 0.0024, 0.007), (0, 0, z), r, i + 11, 1, 0.004); z += h - 0.003
@thing('sc-linen-b', set='sandybay', tex=160, tris=220, cage=0.008, view=(26, 20), **O)
def sc_linen_b():
    """another: a tartan blanket, a flowered sheet, two pillowcases, ribbon round them"""
    tart = weave('tart', lambda n, x, y, z: (lambda a, b: n.mix(n.mix(n.mix('#b3142a', '#1e4a3a', n.mul(a, 0.85)), '#14301f', n.mul(a, b)), '#f0d890', n.math('MAXIMUM', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(n.add(x, z), 12)), 0.75)), 0.02, 0.03, 1, 0), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(n.add(y, z), 12)), 0.75)), 0.02, 0.03, 1, 0))))(n.map(n.math('FRACT', n.mul(n.add(x, z), 12)), 0.48, 0.52), n.map(n.math('FRACT', n.mul(n.add(y, z), 12)), 0.48, 0.52)), 0.03, 1.0, 0.0014)
    z = 0
    for i, (m, w, d, h, k, r) in enumerate(((tart, 0.300, 0.325, 0.080, 3, -1), (ditsy('sheet', '#f4f2ec', ['#c8708a', '#7a93c0', '#d9a050'], 0.030, 0.30, '#9db58c'), 0.285, 0.310, 0.050, 5, 2), (stripes('pcs', '#f1eee6', '#9cb4c8', 0.024, 'x', 0.35), 0.280, 0.300, 0.034, 4, -2), (cotton('pcw', '#fbfaf6', '#ece9e0'), 0.275, 0.300, 0.030, 4, 1))): folded('t%d' % i, w, d, h, k, m, (0, 0, z), r, i + 21, 1, 0.003); z += h - 0.002


def close_up():
    """the wardrobe's clothes, pushed together along their rail, and no deeper than the wardrobe is (a sleeve came through its sliding door)"""
    import json; p = os.path.join(base.WORK, 'out', 'sc-robe.npz'); D = dict(np.load(p)); v = D['v']; M = json.loads(str(D['meta']))
    if np.ptp(v[:, 0]) > 1.5: i = np.clip(np.round((v[:, 0] - SPREAD[0]) / SPREAD[1]), 0, 8); v[:, 0] += CLOSE[0] - SPREAD[0] + i * (CLOSE[1] - SPREAD[1])
    if np.ptp(v[:, 2]) > 0.37: v[:, 2] *= 0.352 / np.ptp(v[:, 2])
    M['size'] = [round(float(np.ptp(v[:, k])), 5) for k in range(3)]; D['meta'] = np.array(json.dumps(M)); np.savez_compressed(p, **D); print('sc-robe pushed together:', M['size'])
if __name__ == '__main__':
    make()
    if 'sc-robe' in sys.argv and '-q' not in sys.argv: close_up()
