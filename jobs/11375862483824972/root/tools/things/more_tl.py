# TEWKES ROAD, THE FRONT HALF INDOORS: the hall (coats, stool, mirror, mat), the lounge (sofas, cushions, radiators, sideboard's insides), the bedrooms (drawers,
# clothes on their rails, shoes, linen, lamps, curtains), the en-suite and the bathroom, and Grandad's office (his books, the filing cabinet, the curtains).
# Each is the same thing as the game drew before, made properly. (origin=ORG: made round the very point the level stands it at. x right, z up, front -y: the game's +z.)
import base
from base import *
ORG = (0, 0, 0); O = dict(origin=ORG)
rg = np.random.default_rng(7)


# ------------------------------------------------------------------ helpers
def step(x, a, b): t = np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def light(o, q):
    """q (a plain, light shape) is what the game gets of o"""
    base._drop(o); base._drop(q); LOW.pop(q.name, None); LOW[o.name] = q; return o
def _del(q, dirs, lim, where=None):
    b = bmesh.new(); b.from_mesh(q.data); b.normal_update(); D = [Vector(d).normalized() for d in dirs]; dead = [f for f in b.faces if any(f.normal.dot(d) > lim for d in D) and (where is None or where(f.calc_center_median()))]
    if dead and len(dead) < len(b.faces): bmesh.ops.delete(b, geom=dead, context='FACES')
    b.to_mesh(q.data); b.free(); q.data.update()
def unseen(o, *dirs, lim=0.85, where=None):
    """faces nobody can ever see (against the wall, on the floor) left out of the light one"""
    q = LOW.get(o.name); _del(o if q == 'same' or q is None else q, dirs, lim, where); return o
def thin(o, n, *dirs, lim=0.8, where=None, smooth=60):
    """o's light version made now: thinned to about n triangles, and those that face `dirs` taken out"""
    base._drop(o); q = base._dup(o, o.name + '_lo'); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(q.data); b.free(); have = base._tris(q.data)
    if have > n: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = n / have; d.use_collapse_triangulate = True; bpy.context.view_layer.update(); base._apply(q); shade(q, smooth)
    if dirs: _del(q, dirs, lim, where)
    LOW[o.name] = q; return o
BACK, DOWN, UP, LEFT, RIGHT, FRONT = (0, 1, 0), (0, 0, -1), (0, 0, 1), (-1, 0, 0), (1, 0, 0), (0, -1, 0)
def poly(x, z, pts_):
    """how far outside a flat shape (points x, z) each point is (inside: minus)"""
    P = np.asarray(pts_, 'f8'); d = np.full(np.shape(x), 1e9); ins = np.zeros(np.shape(x), bool)
    for (ax, az), (bx, bz) in zip(P, np.roll(P, -1, 0)):
        ex, ez = bx - ax, bz - az; h = np.clip(((x - ax) * ex + (z - az) * ez) / max(1e-12, ex * ex + ez * ez), 0, 1); d = np.minimum(d, np.hypot(x - ax - h * ex, z - az - h * ez)); c = ((az > z) != (bz > z)) & (x < (bx - ax) * (z - az) / ((bz - az) or 1e-12) + ax); ins ^= c
    return np.where(ins, -d, d)
def oval(x, y, w, d):
    """a flattened round: how far outside (across x, y)"""
    k0 = np.sqrt((x / w) ** 2 + (y / d) ** 2); k1 = np.sqrt((x / (w * w)) ** 2 + (y / (d * d)) ** 2); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def skin(fn, x, z, y0=-1.0, y1=1.0, n=400):
    """the front of an sdf at x, z: marched from y0 back"""
    Y = np.linspace(y0, y1, n); P = np.stack([np.full(n, x), Y, np.full(n, z)], 1); r = fn(P); d = np.min(np.stack(r), 0) if isinstance(r, (list, tuple)) else r; i = np.argmax(d < 0); return float(Y[i]) if d[i] < 0 else None

# ---- colours
def mixc(a, b, f): a, b = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in (a, b)]; return '#%02x%02x%02x' % tuple(int(max(0, min(255, p + (q - p) * f)) + 0.5) for p, q in zip(a, b))
dk = lambda c, f=0.2: mixc(c, '#000000', f)
lt = lambda c, f=0.2: mixc(c, '#ffffff', f)
def cloth(name, col, size=0.0016, deep=0.0005, gloss=0.05, vary=0.12, texel=1.0, big=0.05):
    """woven or felted: a fine nap, a soft cloudiness"""
    return mat(name, make=lambda n: (lambda a, b: dict(col=n.ramp(n.add(n.mul(a, 0.7), n.mul(b, 0.3)), [(0.28, dk(col, vary * 1.5)), (0.5, col), (0.75, lt(col, vary))]), gloss=gloss, bump=n.bump(a, deep)))(n.noise(size, 5, 0.7, distort=1.0), n.noise(big, 3)), texel=texel)
def wood(name, dark, light_, axis='X', gloss=0.35, size=0.012, texel=1.0, long=0.09):
    """grain along an axis"""
    s = {'X': (long, 1, 1), 'Y': (1, long, 1), 'Z': (1, 1, long)}[axis]
    return mat(name, make=lambda n: (lambda w, v: dict(col=n.mix(n.ramp(w, [(0.25, dark), (0.55, mixc(dark, light_, 0.6)), (0.8, light_)]), dk(dark, 0.35), n.mul(n.map(v, 0.60, 0.72), 0.45)), gloss=gloss, bump=n.bump(w, 0.0002)))(n.noise(size, 5, 0.6, at=n.scale(n.obj(), s), distort=0.6), n.noise(size * 0.35, 3, 0.7, at=n.scale(n.obj(), tuple(q * (0.35 if q < 1 else 1) for q in s)))), texel=texel)
def plain(name, col, gloss=0.4, texel=1.0, wear=0.06): return mat(name, make=lambda n: dict(col=n.ramp(n.noise(0.06, 3), [(0.3, dk(col, wear)), (0.7, lt(col, wear * 0.5))]), gloss=gloss), texel=texel)
def chrome(name='chrome', texel=0.7): return mat(name, '#cfd3d7', 0.85, metal=True, texel=texel)
def brass(name='brass', texel=0.7, col='#c9a24a'): return mat(name, make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, dk(col, 0.22)), (0.7, lt(col, 0.1))]), gloss=0.7, metal=True), texel=texel)
def label(name, w, h, body, gloss=0.25, texel=1.6, bump=None): return mat(name, make=lambda n: dict(col=n.img(svg(name, w, h, body))[0], gloss=gloss), texel=texel)

# ---- shapes
def rod(name, r0, r1, h, m, at=(0, 0, 0), rot=(0, 0, 0), seg=40, lo=8, bevel=0.001): return place(light(cyl(name, r0, r1, h, m, seg=seg, lo=None, bevel=bevel), cyl(name + '_l', r0, r1, h, m, seg=lo, lo=None)), at, rot)
def pot(name, prof, m, at=(0, 0, 0), rot=(0, 0, 0), seg=64, lo=14, plo=None, mats=None, squash=None, smooth=35):
    """turned, with a light one of its own that keeps only the points in plo (indexes; None: all)"""
    o = lathe(name, prof, m, seg, None, smooth, mats, True, squash); q = lathe(name + '_l', [prof[i] for i in plo] if plo else prof, m, lo, None, 60, None if plo else mats, True, squash); return place(light(o, q), at, rot)
def pad(name, size, m, at=(0, 0, 0), rot=(0, 0, 0), r=0.04, bulge=(0, 0, 0), n=26, k=(0.72,), fine=None, off=(), warpf=None, smooth=180):
    """a stuffed cushion: size (w, d, h), its edges rounded to r, each face swelling out by bulge (x, y, z). k: where the light one's lines run across each face (0..1 from the middle).
    fine(P): bumps out along the way it faces (the detailed one only). off: the light one's faces left out (directions). -> object, and f(c): a point of its skin (c on the cube -1..1)"""
    H = np.asarray(size, 'f8') / 2; B = np.asarray(bulge, 'f8')
    def f(c):
        c = np.asarray(c, 'f8'); e = c * H; lim = H - r; q = np.clip(e, -lim, lim); t = np.clip((np.abs(e) - lim) / r, 0, 1) * np.sign(c); w = np.tan(t * math.pi / 4); L = np.linalg.norm(w, axis=1, keepdims=True); mx = np.abs(w).max(1, keepdims=True); on = np.abs(c) > 1 - 1e-9
        v = np.where(L > 1e-9, w / np.maximum(L, 1e-9), 0) * r * np.where(mx > 1e-9, 1, 0); p = q + v; a = 1 - np.clip(np.abs(c), 0, 1) ** 2.6
        for i in range(3): j, l = (i + 1) % 3, (i + 2) % 3; p[:, i] += B[i] * c[:, i] * a[:, j] * a[:, l]
        return p
    def make(ks, nm, fi):
        V, F, idx = [], [], {}
        def vid(c): key = tuple(np.round(c, 5)); return idx.setdefault(key, (V.append(c), len(V) - 1)[1])
        for i in range(3):
            j, l = (i + 1) % 3, (i + 2) % 3
            for s in (-1, 1):
                if not fi and any(d[i] == s and not d[j] and not d[l] for d in off): continue
                for a in range(len(ks) - 1):
                    for b in range(len(ks) - 1):
                        q = []
                        for u, v in ((ks[a], ks[b]), (ks[a + 1], ks[b]), (ks[a + 1], ks[b + 1]), (ks[a], ks[b + 1])): c = [0, 0, 0]; c[i] = s; c[j] = u; c[l] = v; q.append(vid(c))
                        F.append(q if s > 0 else q[::-1])
        P = f(np.array(V, 'f8')); o = mesh(nm, warpf(P) if warpf else P, F, m, smooth); return o
    # the cube's lines gather where the edges are round
    def knots(n_): u = np.linspace(-1, 1, n_ + 1); return np.sign(u) * np.abs(u) ** 0.8
    o = make(knots(n), name, True)
    if fine: puff(o, lambda P, K: fine(P))
    LOW[o.name] = make([-1] + [-q for q in k[::-1]] + [q for q in k if q] + [1], name + '_lo', False); return place(o, at, rot), (lambda C: (lambda P: warpf(P) if warpf else P)(f(np.array(C, 'f8'))))
def T3(P, at=(0, 0, 0), rot=(0, 0, 0)): M = Matrix.LocRotScale(Vector(at), Euler([math.radians(a) for a in rot]), Vector((1, 1, 1))); return [tuple(M @ Vector(p)) for p in P]
def welt(name, f, s, m, r=0.004, at=(0, 0, 0), rot=(0, 0, 0), ax=2, n=28):
    """piping round a pad's edge: s = +1 or -1, the face across axis ax it goes round"""
    u = np.linspace(-1, 1, n, endpoint=False); L = [(a, -1) for a in u] + [(1, a) for a in u] + [(-a, 1) for a in u] + [(-1, -a) for a in u]; C = np.zeros((len(L), 3)); j, l = (ax + 1) % 3, (ax + 2) % 3; C[:, ax] = s; C[:, j] = [a for a, _ in L]; C[:, l] = [b for _, b in L]; return onto(tube(name, T3(f(C), at, rot), r, m, side=8, n=1, closed=True))
def sheet(name, fn, us, vs, m, hi=(60, 60), smooth=180, two=False):
    """a sheet of cloth: fn(U, V, fine) -> x, y, z; us, vs: where the light one's columns and rows are (lists of 0..1, or how many)"""
    def make(a, b, nm, fi):
        U, V = np.meshgrid(a, b); X, Y, Z = fn(U, V, fi); P = np.stack([np.broadcast_to(np.asarray(q, 'f8'), U.shape) for q in (X, Y, Z)], -1).reshape(-1, 3); F, UV = [], []; na = len(a)
        for j in range(len(b) - 1):
            for i in range(na - 1): F.append([j * na + i, j * na + i + 1, (j + 1) * na + i + 1, (j + 1) * na + i]); UV += [(a[i], b[j]), (a[i + 1], b[j]), (a[i + 1], b[j + 1]), (a[i], b[j + 1])]
        return mesh(nm, P, F, m, smooth, UV)
    L = lambda q: np.linspace(0, 1, q + 1) if isinstance(q, int) else np.asarray(q, 'f8'); o = make(np.linspace(0, 1, hi[0] + 1), np.linspace(0, 1, hi[1] + 1), name, True); LOW[o.name] = make(L(us), L(vs), name + '_lo', False); return o


# ================================================================== THE HALL
# ------------------------------------------------------------------ four coats on their hooks by the front door: Nan's navy wool, a waxed jacket, a duffle coat, a quilted one
RAILZ = 0.98; WALL = 0.10      # (the rail's middle, up from the lowest hem; the wall's face, behind)
def coat(i, cx, cy, L, mats, seed, side, w=1.0, extra=None, vee=0.20, quilt=False, hoodie=False, raised=(), lap=True):
    """hung by its loop. side: which way it's fallen (-1, 1). raised: [(shape, how far)] pockets and flaps standing off the front, in metres across and DOWN from the hook"""
    top = RAILZ - 0.055; c, inn, trim = mats
    W_ = lambda t: np.interp(t, [0, 0.03, 0.09, 0.18, 0.34, 0.55, 1.0], [0.045, 0.058, 0.088, 0.112, 0.118, 0.120, 0.128]) * w; D_ = lambda t: np.interp(t, [0, 0.03, 0.10, 0.25, 0.6, 1.0], [0.034, 0.042, 0.052, 0.054, 0.058, 0.064])
    edge = lambda t: side * (-0.012 + 0.02 * np.sin(t * 5 + seed)) + side * 0.030 * step(t, 0.25, L)
    V_ = [(-0.040, -0.05), (0.040, -0.05), (0.036, 0.02), (side * -0.010, vee), (-0.036, 0.02)]
    LP = [[(sg * 0.034, 0.012), (sg * 0.060, 0.030), (sg * 0.074, 0.085), (sg * 0.050, 0.098), (sg * 0.066, 0.112), (side * -0.010 + sg * 0.004, vee + 0.015), (sg * 0.030, 0.06)] for sg in (-1, 1)]
    def loc(P): return P[:, 0] - cx, P[:, 1] - cy, top - P[:, 2]
    def body(P, shrink=0.0, folds=True):
        x, y, t = loc(P); w_, d_ = W_(t) - shrink, D_(t) - shrink; d = oval(x, y, np.maximum(w_, 0.01), np.maximum(d_, 0.01)); a = np.arctan2(y / d_, x / w_)
        if folds: q = np.stack([np.cos(a) * 1.5, np.sin(a) * 1.5, t * 1.1 + 0 * a], 1); d = d + (noise(q, 0.42, seed, 2) * (0.006 + 0.022 * step(t, 0.1, L)) + noise(q * (2.3, 2.3, 1.6), 0.42, seed + 5, 2) * 0.004)
        hem = t - L - 0.006 * np.sin(x * 22 + seed); return np.maximum(np.maximum(d, hem) + 0.012 - np.sqrt(np.minimum(d + 0.012, 0) ** 2 * 0 + np.maximum(d + 0.012, 0) ** 2 * 0) - 0.012, -t - 0.02)
    def main(P):
        x, y, t = loc(P); d = body(P); fr = y < 0; e = edge(t); d = d - 0.0045 * fr * step((x - e) * side, 0.0015, -0.0015) * step(t, vee - 0.03, vee + 0.02)
        for pl, h in raised: d = d - h * fr * step(poly(x, t, pl), 0.002, -0.002)
        if quilt: u, v = (x + t) / 0.052, (x - t) / 0.052; d = d + 0.0042 * (1 - np.minimum(np.abs(np.sin(u * math.pi)), np.abs(np.sin(v * math.pi))) ** 0.45)
        for lp in (LP if lap else ()): d = d - 0.006 * fr * step(poly(x, t, lp), 0.002, -0.002)
        vv = np.maximum(poly(x, t, V_), y + 0.012); return S.cut(0.003, d, vv)
    def lining(P): x, y, t = loc(P); return np.maximum(np.maximum(body(P, 0.016, False), poly(x, t, V_) - 0.008), -(y + 0.030) * 0 - 1)
    # sleeves: straight down, a bend at the elbow, the cuffs
    ZS = 0.115
    def sleeve(sg):
        A = [(cx + sg * 0.082 * w, cy + 0.004, top - 0.075), (cx + sg * 0.118 * w, cy - 0.012, top - 0.19), (cx + sg * 0.124 * w, cy - 0.022, top - 0.36), (cx + sg * 0.116 * w, cy - 0.040, top - 0.50), (cx + sg * 0.108 * w, cy - 0.050, top - 0.60)]
        def f(P):
            x, y, t = loc(P); d = S.path(P * (1, 1, 1), A, [0.034, 0.038, 0.036, 0.034, 0.033]); q = np.stack([x * 0.6, y * 0.6, t], 1); d = d + noise(q, 0.045, seed + 11 + sg, 2) * 0.007 * step(t, 0.12, 0.2); d = np.maximum(d, t - 0.60); d = d - 0.003 * step(t, 0.545, 0.549)
            if quilt: u, v = (y + t) / 0.052, (y - t) / 0.052; d = d + 0.0036 * (1 - np.minimum(np.abs(np.sin(u * math.pi)), np.abs(np.sin(v * math.pi))) ** 0.45) * step(t, 0.545, 0.54)
            return d
        return f
    s1, s2 = sleeve(-1), sleeve(1)
    # the collar, folded down round the back of the neck
    def collar(P):
        x, y, t = loc(P); q = np.stack([x, y, -t * 0.42], 1); h = 0.034 if not hoodie else 0.0; return S.path(q, [(-0.056, -0.036, -0.030), (-0.064, -0.004, -0.010), (-0.046, 0.030, 0.0), (0, 0.040, 0.004), (0.046, 0.030, 0.0), (0.064, -0.004, -0.010), (0.056, -0.036, -0.030)], 0.0125) + noise(P, 0.03, seed + 3, 2) * 0.002
    def hood(P):
        x, y, t = loc(P); a = S.join(0.03, S.egg(P, (cx, cy + 0.02, top - 0.055), (0.092, 0.052, 0.075)), S.path(np.stack([x, y, -t], 1), [(-0.060, -0.040, -0.075), (-0.074, -0.006, -0.03), (-0.045, 0.03, 0.012), (0.045, 0.03, 0.012), (0.074, -0.006, -0.03), (0.060, -0.040, -0.075)], 0.017)); return S.cut(0.012, a + noise(P, 0.05, seed + 3, 2) * 0.008, S.egg(P, (cx, cy - 0.035, top - 0.02), (0.056, 0.05, 0.060)))
    cl = hood if hoodie else collar
    def fn(P): return [main(P), np.minimum(s1(P), s2(P)), cl(P), lining(P)]
    lo = (cx - 0.185, cy - 0.13, top - L - 0.03); hi = (cx + 0.185, min(cy + 0.12, WALL - 0.002), top + 0.045); o = sdf('coat%d' % i, fn, lo, hi, [c, c, trim, inn], 230, k=0.006); f1 = lambda P: np.minimum.reduce(fn(P))
    if extra: extra(cx, top, lambda x, t, up=0.0: (x + cx, skin(f1, x + cx, top - t, cy - 0.14, cy + 0.1) - up, top - t))
    # its loop over the hook, and Nan's name tape in the back of the neck
    onto(tube('loop%d' % i, [(cx - 0.022, cy + 0.008, top - 0.018), (cx - 0.008, cy - 0.004, top + 0.012), (cx + 0.008, cy - 0.004, top + 0.012), (cx + 0.022, cy + 0.008, top - 0.018)], 0.0022, trim, side=8))
    return o
def buttons(P, r, m, name, h=0.004):
    for j, (x, y, z) in enumerate(P): onto(place(lathe('%s%d' % (name, j), [(0, 0), (r, 0), (r, h * 0.7), (r * 0.86, h), (r * 0.7, h * 0.72), (0, h * 0.6)], m, 28, None), (x, y + 0.001, z), (90, 0, 0)))
@thing('tl-coats', tex=384, tris=2300, cage=0.012, ao=0.72, view=(-16, 6), **O)
def coats():
    q = lambda *P: list(P); X = [-0.27, -0.09, 0.09, 0.27]
    navy, brown, coal, wine = '#1a2a4a', '#6a3a1a', '#2f2f31', '#7a1a2a'
    w1 = cloth('navyw', navy, 0.0030, 0.0009, 0.04, 0.2); i1 = cloth('navyin', '#39507c', 0.002, 0.0002, 0.35); b1 = plain('navyb', '#0d1424', 0.55)
    wax = mat('wax', make=lambda n: (lambda a, b: dict(col=n.ramp(n.add(n.mul(a, 0.6), n.mul(b, 0.4)), [(0.3, dk(brown, 0.42)), (0.5, brown), (0.72, lt(brown, 0.22))]), gloss=n.map(a, 0.3, 0.7, 0.28, 0.42), bump=n.bump(b, 0.0008)))(n.noise(0.045, 5, 0.65), n.noise(0.010, 4, 0.7, distort=2.0)))
    cord = mat('cord', make=lambda n: (lambda s: dict(col=n.ramp(s, [(0.2, '#2e1a0e'), (0.8, '#5a3a20')]), gloss=0.05, bump=n.bump(s, 0.0014)))(n.wave(0.0042, 'X'))); tart = mat('tartan', make=lambda n: (lambda a, b: dict(col=n.mix(n.mix('#5a5a34', '#2c3a26', n.map(a, 0.55, 0.62)), '#a8402a', n.mul(n.map(b, 0.86, 0.9), 0.8)), gloss=0.05))(n.wave(0.030, 'Z'), n.wave(0.030, 'X')))
    duf = cloth('duffle', coal, 0.0032, 0.0010, 0.03, 0.28); i3 = mat('check', make=lambda n: (lambda a, b: dict(col=n.mix(n.mix('#8a2a2a', '#d8c8a8', n.mul(n.map(a, 0.6, 0.66), 0.7)), '#20242e', n.mul(n.map(b, 0.72, 0.78), 0.7)), gloss=0.05))(n.wave(0.022, 'Z'), n.wave(0.022, 'X')))
    qu = mat('quilty', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.3, dk(wine, 0.2)), (0.7, lt(wine, 0.08))]), gloss=0.30, bump=n.bump(a, 0.0008)))(n.noise(0.012, 4, 0.65))); cw = mat('cordw', make=lambda n: (lambda s: dict(col=n.ramp(s, [(0.2, '#2c1218'), (0.8, '#4e2028')]), gloss=0.05, bump=n.bump(s, 0.0014)))(n.wave(0.0042, 'X'))); i4 = cloth('winein', '#c9b48e', 0.002, 0.0002, 0.2)
    horn = wood('horn', '#8a5a2a', '#d8a860', 'X', 0.5, 0.006); gold = brass(); rope = cloth('rope', '#b89a6a', 0.0012, 0.0005)
    # Nan's navy wool coat: lapels, three big buttons, flap pockets
    def ex1(cx, top, at): buttons([at(-0.022, t, 0.0) for t in (0.245, 0.375, 0.505)], 0.0125, b1, 'nb', 0.0055)
    fl = lambda sg, t, w=0.035, h=0.032, s=0.006: [(sg * 0.058 - w, t), (sg * 0.058 + w, t + s * sg), (sg * 0.058 + w - 0.002, t + h + s * sg), (sg * 0.058 - w + 0.002, t + h)]
    coat(0, X[0], 0.026, 0.80, (w1, i1, w1), 3, 1, 1.0, ex1, 0.20, raised=[(fl(-1, 0.455), 0.004), (fl(1, 0.455), 0.004)])
    # the waxed jacket: a corduroy collar, a brass zip and studs, bellows pockets
    def ex2(cx, top, at):
        P = [at(-0.006 + 0.004 * math.sin(t * 9), t, 0.0005) for t in np.linspace(0.17, 0.70, 60)]; onto(tube('zip', P, 0.0030, gold, side=8, n=2)); buttons([at(sg * 0.056, t, 0.0) for sg in (-1, 1) for t in (0.512,)] + [at(0.016, t) for t in (0.22, 0.36, 0.50, 0.64)], 0.0062, gold, 'st', 0.004)
    bl = lambda sg: [(sg * 0.056 - 0.038, 0.485), (sg * 0.056 + 0.038, 0.485), (sg * 0.056 + 0.038, 0.605), (sg * 0.056 - 0.038, 0.605)]
    coat(1, X[1], 0.004, 0.72, (wax, tart, cord), 8, -1, 1.04, ex2, 0.15, raised=[(bl(-1), 0.007), (bl(1), 0.007), (fl(-1, 0.478, 0.042, 0.042, 0), 0.004), (fl(1, 0.478, 0.042, 0.042, 0), 0.004)], lap=False)
    # the duffle coat: a hood, horn toggles on their loops, patch pockets
    def ex3(cx, top, at):
        for j, t in enumerate((0.20, 0.32, 0.44)):
            a, b = at(-0.030, t, 0.004), at(0.022, t, 0.004); place(onto(ball('tog%d' % j, 0.0065, horn, (0, 0, 0), (3.0, 0.9, 0.9), sub=3)), at(-0.008, t, 0.007)); [onto(tube('lp%d%d' % (j, s), [at(s * 0.034 - 0.004, t - 0.007, 0.002), at(s * 0.014 - 0.006, t - 0.004, 0.005), at(s * 0.004 - 0.008, t, 0.006), at(s * 0.014 - 0.006, t + 0.004, 0.005), at(s * 0.034 - 0.004, t + 0.007, 0.002)], 0.0020, rope, side=8)) for s in (-1, 1)]
    pk = lambda sg: [(sg * 0.058 - 0.036, 0.50), (sg * 0.058 + 0.036, 0.50), (sg * 0.058 + 0.036, 0.63), (sg * 0.058 - 0.036, 0.63)]
    coat(2, X[2], -0.024, 0.92, (duf, i3, duf), 14, 1, 1.0, ex3, 0.16, hoodie=True, raised=[(pk(-1), 0.004), (pk(1), 0.004)], lap=False)
    # the quilted jacket: diamonds, a corduroy collar, poppers
    def ex4(cx, top, at): buttons([at(-0.016, t) for t in (0.17, 0.29, 0.41, 0.53, 0.65)], 0.0070, gold, 'pp', 0.004)
    coat(3, X[3], 0.018, 0.74, (qu, i4, cw), 21, -1, 1.02, ex4, 0.14, quilt=True, raised=[(fl(-1, 0.50, 0.034, 0.018, 0.02), 0.005), (fl(1, 0.50, 0.034, 0.018, 0.02), 0.005)], lap=False)
    for i in range(4): thin(bpy.data.objects['coat%d' % i], 500, BACK, lim=0.6, where=lambda c: c.y > 0.035)
    # the board and its four brass double hooks
    bd = wood('board', '#b9a98c', '#e0d4bc', 'X', 0.4); unseen(box('rail', (0.70, 0.020, 0.085), bd, (0, WALL - 0.010, RAILZ + 0.02), r=0.006, lo=1), BACK)
    for j, x in enumerate(X):
        unseen(box('plate%d' % j, (0.024, 0.005, 0.060), gold, (x, WALL - 0.022, RAILZ + 0.022), r=0.002, lo=0), BACK)
        y = (0.026, 0.004, -0.024, 0.018)[j]
        tube('hook%d' % j, [(x, WALL - 0.022, RAILZ + 0.004), (x, WALL - 0.040, RAILZ - 0.030), (x, y + 0.004, RAILZ - 0.048), (x, y - 0.014, RAILZ - 0.036), (x, y - 0.018, RAILZ - 0.018)], 0.0045, gold, side=12, lo=4, n=5, lon=1); ball('tip%d' % j, 0.008, gold, (x, y - 0.018, RAILZ - 0.012), sub=3, lo=1)
        tube('hat%d' % j, [(x, WALL - 0.022, RAILZ + 0.040), (x, WALL - 0.050, RAILZ + 0.048), (x, WALL - 0.075, RAILZ + 0.070)], 0.0045, gold, side=12, lo=4, n=5, lon=1); ball('hatb%d' % j, 0.009, gold, (x, WALL - 0.078, RAILZ + 0.075), sub=3, lo=1)

# ------------------------------------------------------------------ frames, radiators and fittings
def moulding(name, W, H, prof, m, y=0.0, lo=None, at=(0, 0, 0), smooth=30):
    """a picture-frame moulding round W x H (its outside), mitred: prof = [(how far in from the outside edge, how far it stands out), ...]; lo: the points the light one keeps"""
    def make(pr, nm):
        V, F, U = [], [], []; n = len(pr)
        for s, d in pr: V += [(-W / 2 + s, y - d, -H / 2 + s), (W / 2 - s, y - d, -H / 2 + s), (W / 2 - s, y - d, H / 2 - s), (-W / 2 + s, y - d, H / 2 - s)]
        for i in range(n - 1):
            for j in range(4): a, b = i * 4 + j, i * 4 + (j + 1) % 4; F.append((a, b, b + 4, a + 4)); U += [(0, i / n), (1, i / n), (1, (i + 1) / n), (0, (i + 1) / n)]
        return mesh(nm, V, F, m, smooth, U)
    o = make(prof, name); return place(light(o, make([prof[i] for i in lo], name + '_l')) if lo else same(o), at)
def ridged(name, w, h, m, z0, y, n, out=0.009):
    """a radiator's pressed front: n upright ridges, as the game gets them"""
    p = w / n; X = [(-w / 2, 0)]
    for i in range(n): a = -w / 2 + i * p; X += [(a + p * 0.13, 0), (a + p * 0.39, out), (a + p * 0.61, out), (a + p * 0.87, 0)]
    X.append((w / 2, 0)); V, F, U = [], [], []
    for x, d in X: V += [(x, y - d, z0), (x, y - d, z0 + h)]
    for i in range(len(X) - 1): a = i * 2; F.append((a, a + 2, a + 3, a + 1)); U += [(0, 0)] * 4
    return same(mesh(name, V, F, m, 75, U))
def radiator(w, h, n, z0=0.15):
    wh, wd, cr, bk = plain('enamel', '#f4f4f2', 0.55, wear=0.02), plain('enamel2', '#e6e6e3', 0.5, wear=0.02), chrome(texel=1.0), plain('slot', '#3c3c3c', 0.1)
    ridged('front', w - 0.004, h - 0.006, wh, z0, -0.086, n); [unseen(box('end%d' % s, (0.006, 0.062, h - 0.004), wd, (s * (w / 2 - 0.003), -0.064, z0 + h / 2 - 0.002), r=0.002, lo=0), BACK, DOWN) for s in (-1, 1)]
    unseen(box('back', (w - 0.01, 0.006, h - 0.02), wd, (0, -0.040, z0 + h / 2 - 0.01), r=0.0), BACK)
    unseen(box('top', (w, 0.068, 0.018), wd, (0, -0.066, z0 + h + 0.002), r=0.005, seg=3, lo=0), BACK, DOWN)
    k = max(2, round(w / 0.13)); [onto(box('sl%d%d' % (i, j), (w / k - 0.022, 0.009, 0.004), bk, (-w / 2 + (i + 0.5) * w / k, -0.066 + j * 0.017, z0 + h + 0.0105), r=0.0015)) for i in range(k) for j in (-1, 0, 1)]
    for s in (-1, 1):
        x = s * (w / 2 + 0.036); rod('pipe%d' % s, 0.0075, 0.0075, z0 - 0.02, wh, (x, -0.062, 0), seg=20, lo=5, bevel=0); rod('collar%d' % s, 0.018, 0.013, 0.010, wh, (x, -0.062, 0), seg=24, lo=7, bevel=0.002)
        rod('body%d' % s, 0.0125, 0.0125, 0.046, cr, (x, -0.062, z0 - 0.024), seg=6, lo=6, bevel=0.001); rod('tail%d' % s, 0.010, 0.010, 0.034, cr, (x - s * 0.002, -0.062, z0 + 0.012), (0, -90 * s, 0), seg=20, lo=5, bevel=0)
        if s < 0: rod('lock', 0.0135, 0.0115, 0.034, wh, (x, -0.062, z0 + 0.022), seg=24, lo=7, bevel=0.003); [onto(place(box('rb%d' % i, (0.002, 0.003, 0.026), wd, r=0.0005), (x + math.sin(i * TAU / 10) * 0.0125, -0.062 - math.cos(i * TAU / 10) * 0.0125, z0 + 0.038), (0, 0, i * 36))) for i in range(10)]
    # the thermostatic one: ribbed round its grip, the numbers under it
    x = w / 2 + 0.036; num = label('trv', 400, 80, '<rect width="400" height="80" fill="#f2f2ee"/>' + ''.join('<text x="%d" y="62" font-family="Liberation Sans" font-weight="bold" font-size="58" text-anchor="middle" fill="#333">%s</text>' % (150 + i * 33, c) for i, c in enumerate('*1234')), 0.45, 1.0); red = plain('red', '#d02a20', 0.4)
    pot('trv', [(0, 0), (0.015, 0), (0.017, 0.004), (0.017, 0.018), (0.0215, 0.022), (0.0225, 0.028), (0.0225, 0.060), (0.0205, 0.068), (0.014, 0.0715), (0, 0.072)], wh, (x, -0.062, z0 + 0.022), lo=10, plo=[1, 3, 4, 6, 7, 9]); onto(lathe('trvn', [(0.0172, 0.005), (0.0174, 0.006), (0.0174, 0.0165), (0.0172, 0.0175)], num, 40, None)); place(bpy.data.objects['trvn'], (x, -0.062, z0 + 0.022)); onto(box('trm', (0.003, 0.002, 0.007), red, (x, -0.0800, z0 + 0.047)))
    [onto(place(box('tr%d' % i, (0.0028, 0.0026, 0.032), wd, r=0.0008), (x + math.sin(i * TAU / 18 + 0.17) * 0.0225, -0.062 - math.cos(i * TAU / 18 + 0.17) * 0.0225, z0 + 0.066), (0, 0, math.degrees(i * TAU / 18 + 0.17)))) for i in range(18)]
RD = dict(cage=0.006, ao=0.6, view=(-24, 14), unwrap=75, **O)
@thing('tl-rad-long', tex=128, tris=700, **RD)
def rad_long(): radiator(1.54, 0.5, 26)
@thing('tl-rad-mid', tex=128, tris=600, **RD)
def rad_mid(): radiator(1.10, 0.5, 19)
@thing('tl-rad-short', tex=128, tris=460, **RD)
def rad_short(): radiator(0.55, 0.5, 10)

@thing('tl-stool', tex=192, tris=620, cage=0.012, view=(-28, 22), **O)
def stool():
    oak = wood('oak', '#4a2c14', '#7c5228', 'X', 0.4); f = cloth('linen', '#c8bca8', 0.0022, 0.0006, 0.05, 0.10); pip = cloth('pipe', '#a99c86', 0.0015, 0.0002); st = brass('stud')
    prof = [(0, 0), (0.013, 0), (0.0155, 0.004), (0.0150, 0.015), (0.0190, 0.055), (0.0235, 0.095), (0.0215, 0.112), (0.0170, 0.120), (0.0235, 0.128), (0.0260, 0.138), (0.0260, 0.175), (0, 0.175)]
    for sx in (-1, 1):
        for sy in (-1, 1): unseen(pot('leg%d%d' % (sx, sy), prof, oak, (sx * 0.285, sy * 0.165, 0), seg=32, lo=8, plo=[1, 4, 5, 7, 9, 10]), DOWN)
    same(unseen(box('rail', (0.655, 0.415, 0.055), oak, (0, 0, 0.198), r=0), DOWN)); onto(box('bead', (0.660, 0.420, 0.008), oak, (0, 0, 0.176), r=0.003))
    B = [(x, y) for x in (-0.205, 0, 0.205) for y in (-0.092, 0.092)]
    def tuft(P):
        d = np.zeros(len(P)); up = step(P[:, 2], 0.02, 0.06)
        for bx, by in B: r = np.hypot(P[:, 0] - bx, P[:, 1] - by); d -= 0.017 * np.exp(-(r / 0.030) ** 2)
        for i, a in enumerate(B):      # (the pleats run from button to button, and out to the edge)
            for b in [q for q in B[i + 1:] if math.hypot(q[0] - a[0], q[1] - a[1]) < 0.28] + [(a[0] * (1.6 if a[0] else 1), a[1] * 2.6)] + ([(a[0] * 1.8, a[1])] if a[0] else []):
                e = np.array(b) - np.array(a); h = np.clip(((P[:, 0] - a[0]) * e[0] + (P[:, 1] - a[1]) * e[1]) / (e @ e), 0, 1); r = np.hypot(P[:, 0] - a[0] - h * e[0], P[:, 1] - a[1] - h * e[1]); d -= 0.006 * np.exp(-(r / 0.007) ** 2)
        return d * up + noise(P, 0.06, 5, 2) * 0.0012
    s, fs = pad('seat', (0.682, 0.44, 0.245), f, (0, 0, 0.3475), r=0.05, bulge=(0.008, 0.008, 0.016), n=70, k=(0.0, 0.7), fine=tuft, off=[DOWN]); welt('welt', fs, 1, pip, 0.0045, (0, 0, 0.3475))
    for i, (x, y) in enumerate(B): onto(ball('btn%d' % i, 0.0115, f, (x, y, 0.4705), (1, 1, 0.55), sub=3))
    for i in range(24): x = -0.31 + i * 0.62 / 23; [onto(ball('sd%d%d' % (i, s_), 0.0055, st, (x, s_ * 0.2215, 0.238), (1, 0.5, 1), sub=2)) for s_ in (-1, 1)]

def leafcorner(name, W, H, m, y, sz=0.05):
    for sx in (-1, 1):
        for sz_ in (-1, 1):
            for k_, a in enumerate((20, 45, 70)): d = Vector((-sx * math.cos(math.radians(a)), 0, -sz_ * math.sin(math.radians(a)))); onto(place(ball('%s%d%d%d' % (name, sx, sz_, k_), sz * (0.5 if k_ == 1 else 0.42), m, scale=(1.0, 0.22, 0.34), sub=3), (sx * (W / 2 - sz * 0.35) + d.x * sz * 0.42, y, sz_ * (H / 2 - sz * 0.35) + d.z * sz * 0.42), (0, -math.degrees(math.atan2(d.z, d.x)), 0)))
@thing('tl-mirror-gilt', tex=128, tris=90, cage=0.008, view=(-20, 6), ao=0.7, **O)
def mirror_gilt():
    """the hall mirror's frame (its glass is the game's): 0.53 x 0.72, hung on the wall behind it"""
    g = mat('gilt', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.25, '#7a5a1e'), (0.55, '#c9a24a'), (0.8, '#ecd08a')]), gloss=0.55, metal=True, bump=n.bump(a, 0.0006)))(n.noise(0.008, 4, 0.65)))
    P = [(0, 0), (0, 0.016), (0.004, 0.022), (0.010, 0.023), (0.015, 0.018), (0.020, 0.0165), (0.030, 0.019), (0.038, 0.016), (0.042, 0.010), (0.046, 0.0095), (0.048, 0.004)]
    moulding('fr', 0.528, 0.72, P, g, lo=[0, 2, 4, 6, 8, 10])
    for sx in range(-1, 2, 2):
        for i in range(29): onto(ball('bv%d%d' % (sx, i), 0.0052, g, (sx * (0.264 - 0.043), -0.011, -0.31 + i * 0.62 / 28), (1, 0.8, 1), sub=2))
        for i in range(20): onto(ball('bh%d%d' % (sx, i), 0.0052, g, (-0.205 + i * 0.41 / 19, -0.011, sx * (0.36 - 0.043)), (1, 0.8, 1), sub=2))
    leafcorner('lf', 0.528, 0.72, g, -0.021, 0.055); [onto(place(ball('c%d%d' % (s, i), 0.018, g, scale=(1.5, 0.35, 0.5), sub=3), (i * 0.026, -0.021, s * 0.347), (0, i * 28 * s, 0))) for s in (-1, 1) for i in (-1, 0, 1)]

@thing('tl-hall-mat', tex=192, tris=60, cage=0.008, view=(0, 40), ao=0.5, **O)
def hall_mat():
    W, D = 0.99, 0.605; art = svg('wipe', 1980, 1210, '<rect width="1980" height="1210" fill="#5a4a32"/><rect x="70" y="70" width="1840" height="1070" rx="6" fill="none" stroke="#d8c8a0" stroke-width="16"/><rect x="110" y="110" width="1760" height="990" fill="none" stroke="#3e3220" stroke-width="12"/>'
        '<g font-family="Archivo Black" font-size="236" letter-spacing="16" fill="#d8c8a0" text-anchor="middle"><text x="990" y="560">WIPE YOUR</text><text x="990" y="880">FEET</text></g>')
    m = mat('coir', make=lambda n: (lambda c, a: dict(col=n.mix(c, n.mix(c, '#1c140a', 0.7), n.map(a, 0.55, 0.30)), gloss=0.03, bump=n.bump(a, 0.0022)))(n.img(art)[0], n.noise(0.0035, 4, 0.8)), texel=1.3); rub = plain('rubber', '#1c1a18', 0.25)
    unseen(box('pile', (W - 0.03, D - 0.03, 0.013), m, (0, 0, 0.0085), r=0.003, lo=0), DOWN); unseen(box('edge', (W, D, 0.006), rub, (0, 0, 0.003), r=0.002, lo=0), DOWN)

@thing('tl-front-set', tex=128, tris=560, cage=0.004, view=(-20, 8), **O)
def front_set():
    """the front door's furniture, through the door: letterbox, spyhole, and the lever and lock, both sides. (x: along the door from its middle to its opening edge; z: from 0.8 up, the letterbox)"""
    cr = chrome(texel=1.2); dkm = plain('dk', '#1a1a1c', 0.2)
    for s in (1, -1):      # s 1: the front
        t = 0.0215; R = lambda o: place(o, (0, 0, 0), (0, 0, 0)) if s > 0 else warp(place(o, (0, 0, 0), (0, 0, 180)), lambda P: P * (1, 1, 1)); X = 0.396 * s
        moulding_ = box('lbx%d' % s, (0.310, 0.008, 0.074), cr, (0, -t - 0.004, 0), r=0.003, lo=1); R(unseen(moulding_, BACK)); R(unseen(box('flap%d' % s, (0.272, 0.007, 0.048), cr, (0, -t - 0.0105, -0.001), r=0.003, lo=1), BACK)); R(onto(box('gap%d' % s, (0.276, 0.0012, 0.004), dkm, (0, -t - 0.0083, 0.0255)))); R(onto(tube('lip%d' % s, [(-0.11, -t - 0.0145, -0.018), (0.11, -t - 0.0145, -0.018)], 0.0022, cr, side=8)))
        R(unseen(box('plate%d' % s, (0.034, 0.008, 0.245), cr, (X, -t - 0.004, 0.235), r=0.0038, seg=4, lo=1), BACK)); R(rod('rose%d' % s, 0.014, 0.012, 0.022, cr, (X, -t - 0.006, 0.30), (90, 0, 0), seg=28, lo=8, bevel=0.002))
        R(tube('lever%d' % s, [(X, -t - 0.024, 0.300), (X, -t - 0.046, 0.300), (X - s * 0.022, -t - 0.052, 0.300), (X - s * 0.070, -t - 0.050, 0.302), (X - s * 0.118, -t - 0.046, 0.298)], [0.0085, 0.0088, 0.0092, 0.0084, 0.0070], cr, side=16, lo=6, n=6, lon=1))
        R(onto(rod('cylr%d' % s, 0.0085, 0.0085, 0.004, cr, (X, -t - 0.0065, 0.205), (90, 0, 0), bevel=0.001))); R(onto(box('cylb%d' % s, (0.010, 0.003, 0.020), cr, (X, -t - 0.0085, 0.194), r=0.0014))); R(onto(box('key%d' % s, (0.0016, 0.002, 0.008), dkm, (X, -t - 0.0108, 0.205)))); [R(onto(rod('sc%d%d' % (s, i), 0.004, 0.004, 0.002, cr, (X, -t - 0.0075, z), (90, 0, 0), bevel=0.0005))) for i, z in enumerate((0.125, 0.345))]
        R(rod('spy%d' % s, 0.011, 0.009, 0.006, cr, (0.155 * s, -t, 0.72), (90, 0, 0), seg=24, lo=8, bevel=0.002)); R(onto(ball('lens%d' % s, 0.0062, dkm, (0.155 * s, -t - 0.0045, 0.72), (1, 0.6, 1), sub=3)))

@thing('tl-lever', tex=96, tris=230, cage=0.004, view=(-24, 12), **O)
def lever():
    """a room door's lever on its plate, both sides of the door (0.042 thick): x = 0 the plate's middle, the lever running to -x; z = 0 its middle"""
    cr = mat('satin', make=lambda n: dict(col=n.ramp(n.noise(0.03, 3), [(0.3, '#b6babe'), (0.7, '#d6dadd')]), gloss=0.62, metal=True)); dkm = plain('dk', '#141416', 0.2)
    for s in (1, -1):
        t = 0.0212 * s
        unseen(box('pl%d' % s, (0.040, 0.007, 0.158), cr, (0, -t - 0.0035 * s, 0), r=0.003, seg=4, lo=1), (0, s, 0)); rod('ro%d' % s, 0.0125, 0.0105, 0.016, cr, (0, -t - 0.005 * s, 0.040), (90 * s, 0, 0), seg=28, lo=7, bevel=0.002)
        tube('lv%d' % s, [(0, -t - 0.018 * s, 0.040), (0, -t - 0.040 * s, 0.040), (-0.022, -t - 0.047 * s, 0.040), (-0.065, -t - 0.045 * s, 0.043), (-0.112, -t - 0.040 * s, 0.037)], [0.0080, 0.0084, 0.0088, 0.0078, 0.0060], cr, side=16, lo=6, n=6, lon=1)
        onto(rod('kh%d' % s, 0.0042, 0.0042, 0.002, dkm, (0, -t - 0.0062 * s, -0.028), (90 * s, 0, 0), bevel=0)); onto(box('kb%d' % s, (0.0035, 0.002, 0.011), dkm, (0, -t - 0.0072 * s, -0.036))); [onto(rod('s%d%d' % (s, i), 0.0038, 0.0038, 0.002, cr, (0, -t - 0.0065 * s, z), (90 * s, 0, 0), bevel=0.0006)) for i, z in enumerate((0.066, -0.066))]

@thing('tl-pendant', tex=128, tris=460, cage=0.006, view=(20, -14), ao=0.55, **O)
def pendant():
    """a ceiling light: rose, flex and a pleated cream shade (z = 0: the ceiling; the bulb, 0.4 down, is the game's own)"""
    w = plain('plastic', '#f6f4ee', 0.5, wear=0.02); fl = plain('flex', '#efece4', 0.4); sh = mat('shade', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.3, '#efe4cc'), (0.7, '#fdf6e6')]), gloss=0.06, bump=n.bump(a, 0.0003)))(n.noise(0.0015, 4, 0.7))); trim = cloth('trim', '#d9c08a', 0.001, 0.0004); ins = plain('ins', '#fff3d8', 0.05, wear=0.01); br = brass()
    unseen(pot('rose', [(0, 0), (0.050, 0), (0.050, -0.010), (0.046, -0.020), (0.030, -0.028), (0.012, -0.032), (0.009, -0.042), (0, -0.042)], w, seg=48, lo=10, plo=[1, 3, 5, 7]), UP); rod('flex', 0.0032, 0.0032, 0.24, fl, (0, 0, -0.28), seg=12, lo=3, bevel=0); pot('holder', [(0, -0.265), (0.009, -0.268), (0.017, -0.285), (0.0185, -0.292), (0.0185, -0.330), (0.022, -0.334), (0.022, -0.342), (0.017, -0.345), (0, -0.345)], w, seg=36, lo=6, plo=[2, 4, 6, 8])
    N_ = 60; z0, z1, r0, r1 = -0.475, -0.300, 0.150, 0.078; n = 16
    def body(U, V, fine, s=0.0): a = U * TAU; r = r0 + (r1 - r0) * V ** 0.92 - s; r = r + (0.0032 * np.cos(a * N_) if fine else 0); return np.sin(a) * r, -np.cos(a) * r, z0 + (z1 - z0) * V
    sheet('shade', body, n, 2, sh, (480, 24)); q = sheet('inner', lambda U, V, f: body(1 - U, V, f, 0.004), n, 1, ins, (120, 6))
    for z, r in ((z0, r0), (z1, r1)): torus('tr%d' % int(z * -1000), r - 0.0006, 0.0052, trim, (0, 0, z), seg=96, side=10, lo=(n, 3))
    for i in range(3): a = i * TAU / 3 + 0.4; tube('sp%d' % i, [(math.sin(a) * 0.020, -math.cos(a) * 0.020, -0.336), (math.sin(a) * 0.050, -math.cos(a) * 0.050, -0.326), (math.sin(a) * (r1 - 0.004), -math.cos(a) * (r1 - 0.004), z1 + 0.001)], 0.0016, br, side=8, lo=3, n=4, lon=1)

@thing('tl-loft-hatch', tex=96, tris=70, cage=0.006, view=(20, -40), ao=0.8, **O)
def loft_hatch():
    """z = 0 the ceiling: a white moulded surround, the ply hatch a touch inside it, its catch and two butt hinges"""
    w = plain('white', '#f6f6f2', 0.4, wear=0.02); p = plain('hatch', '#f4f2ea', 0.3, wear=0.04); br = brass(); dkm = plain('gap', '#4a4844', 0.1); W, D = 0.77, 0.66
    o = moulding('arch', W, D, [(0, 0), (0, 0.012), (0.006, 0.018), (0.030, 0.020), (0.036, 0.016), (0.044, 0.014), (0.050, 0.006)], w, lo=[0, 2, 3, 5, 6]); place(o, (0, 0, 0), (90, 0, 0)); o = same(box('ply', (W - 0.112, D - 0.112, 0.010), p, (0, 0, -0.0065))); _del(o, [UP, LEFT, RIGHT, FRONT, BACK], 0.9); same(unseen(box('dark', (W - 0.10, D - 0.10, 0.002), dkm, (0, 0, -0.002)), UP, LEFT, RIGHT, FRONT, BACK))
    pot('catch', [(0, 0), (0.020, 0), (0.020, -0.004), (0.016, -0.007), (0.009, -0.008), (0.007, -0.016), (0, -0.017)], br, (0.27, 0, -0.0115), seg=32, lo=8, plo=[1, 3, 5, 6]); torus('ring', 0.014, 0.0022, br, (0.27, 0.010, -0.026), (70, 0, 0), seg=32, side=8, lo=(8, 3)); [onto(box('hg%d%d' % (s, i), (0.030, 0.060, 0.004), br, (-0.322, s * 0.17, -0.013), r=0.001)) for s in (-1, 1) for i in (0,)]

# ================================================================== THE LOUNGE
# ------------------------------------------------------------------ the sofas: chunky, in a warm grey-brown weave, three loose cushions to sit on and three to lean on (2.42 across; the one under the window's a touch shorter)
@thing('tl-sofa', tex=384, tris=1400, cage=0.02, ao=0.8, view=(-26, 16), **O)
def sofa():
    c = '#8a8278'; f = mat('weave', make=lambda n: (lambda a, b, g: dict(col=n.ramp(n.add(n.mul(a, 0.75), n.mul(b, 0.25)), [(0.26, dk(c, 0.26)), (0.5, c), (0.74, lt(c, 0.20))]), gloss=0.05, bump=n.bump(a, 0.0014, n.bump(g, 0.003))))(n.noise(0.0045, 4, 0.75, distort=0.8), n.noise(0.07, 3), n.noise(0.12, 2)))
    pip = cloth('piping', dk(c, 0.16), 0.003, 0.0004); oak = wood('feet', '#3a2414', '#6a4628', 'Z', 0.4); und = plain('under', '#3a3632', 0.05)
    W, D = 2.42, 0.99; A = 0.22; inner = W - 2 * A; sw = inner / 3
    crease = lambda sd, a=0.004, sz=(0.30, 0.11, 0.30): (lambda P: noise(P / np.asarray(sz) * 0.2, 0.2, sd, 3) * a)
    for sx in (-1, 1):
        for sy in (-1, 1): unseen(pot('foot%d%d' % (sx, sy), [(0, 0), (0.019, 0), (0.021, 0.004), (0.030, 0.090), (0, 0.090)], oak, (sx * (W / 2 - 0.085), sy * (D / 2 - 0.085), 0), seg=24, lo=6, plo=[1, 3]), DOWN)
    # the front of the base, a seam along it, and the dust sheet under it
    o, fb = pad('base', (inner + 0.02, 0.60, 0.285), f, (0, -0.18, 0.2225), r=0.03, bulge=(0, 0.006, 0), n=30, k=(0.8,), fine=crease(3), off=[BACK, UP, DOWN, LEFT, RIGHT]); onto(tube('bs', [(-inner / 2, -0.4865, 0.105), (inner / 2, -0.4865, 0.105)], 0.0035, pip, side=8)); same(box('dust', (W - 0.10, D - 0.10, 0.004), und, (0, 0, 0.092)))
    # the back, and the arms with their rolled tops and piped fronts
    pad('back', (W - 0.05, 0.18, 0.82), f, (0, 0.40, 0.49), r=0.055, bulge=(0, 0, 0.006), n=34, k=(0.0, 0.8), fine=crease(5), off=[DOWN, BACK])
    for s in (-1, 1):
        flare = lambda P: P * (1, 1, 1) + np.stack([0.018 * step(P[:, 2], 0.08, 0.25) * np.sign(P[:, 0]) * step(np.abs(P[:, 0]), 0.02, 0.09), 0 * P[:, 0], 0 * P[:, 0]], 1)
        o, fa = pad('arm%d' % s, (A - 0.012, D, 0.585), f, (s * (W / 2 - A / 2), 0, 0.3725), r=0.068, bulge=(0.006, 0.004, 0.012), n=40, k=(0.0, 0.72), fine=crease(9 + s), off=[DOWN, BACK], warpf=flare)
        # (the piping round the front of the arm, a little in from its edge)
        w2 = (A - 0.012) / 2 - 0.030; P = [(-w2, -0.27), (-w2, 0.10), (-w2 - 0.012, 0.18), (-w2 + 0.004, 0.232), (0, 0.255), (w2 - 0.004, 0.232), (w2 + 0.012, 0.18), (w2, 0.10), (w2, -0.27)]; onto(tube('ap%d' % s, [(s * (W / 2 - A / 2) + x, -D / 2 - 0.0035, 0.3725 + z) for x, z in P], 0.0048, pip, side=8, n=6))
    for i in range(3):
        x = -inner / 2 + sw * (i + 0.5); at = (x, -0.196, 0.4335); dip = lambda P, i=i: noise(P / (0.32, 0.32, 0.2) * 0.2, 0.2, 31 + i, 3) * 0.004 - 0.010 * np.exp(-((P[:, 0] / 0.17) ** 2 + ((P[:, 1] + 0.02) / 0.16) ** 2)) * (P[:, 2] > 0)
        o, fs = pad('seat%d' % i, (sw - 0.004, 0.600, 0.155), f, at, r=0.042, bulge=(0, 0.010, 0.014), n=40, k=(0.0, 0.76), fine=dip, off=[DOWN, BACK]); welt('w1%d' % i, fs, 1, pip, 0.0046, at); welt('w2%d' % i, fs, -1, pip, 0.0046, at)
        at2, r2 = (x, 0.205, 0.640), (-7, 0, (i - 1) * 0.6); o, fc = pad('lean%d' % i, (sw - 0.008, 0.185, 0.50), f, at2, r2, r=0.066, bulge=(0, 0.040, 0.016), n=44, k=(0.0, 0.70), fine=lambda P, i=i: noise(P / (0.26, 0.1, 0.32) * 0.2, 0.2, 41 + i, 3) * 0.006 - 0.004 * np.abs(noise(P, 0.09, 51 + i, 1)) * step(np.abs(P[:, 0]), 0.12, 0.3), off=[DOWN, BACK]); welt('w3%d' % i, fc, -1, pip, 0.0046, at2, r2, ax=1)

# ------------------------------------------------------------------ the scatter cushions (each made round its own middle)
def pillow(name, w, h, t, m, relief=None, pip=None, n=5, seed=1):
    """two faces plumped up, meeting at a seam; its corners a little pointed. relief(u, v): bumps on the front, u, v -1..1"""
    K = lambda u, v: (1 - np.abs(u) ** 3.2) ** 0.55 * (1 - np.abs(v) ** 3.2) ** 0.55
    def side(s):
        def f(U, V, fine):
            u, v = (U * 2 - 1) * -s, V * 2 - 1; g = 1 - 0.055 * (1 - v * v) ** 1.0; g2 = 1 - 0.055 * (1 - u * u); d = K(u, v) * t / 2; P = np.stack([u.ravel(), v.ravel(), 0 * u.ravel()], 1)
            if fine: d = d + (noise(P, 0.55, seed + s, 3).reshape(u.shape) * 0.006 * K(u, v)); d = d + (relief(u, v) * np.minimum(1, K(u, v) * 1.6) if relief and s < 0 else 0)
            return u * w / 2 * g, s * d, v * h / 2 * g2
        return f
    L = [0, 0.07, 0.24, 0.5, 0.76, 0.93, 1]; a = sheet(name + 'f', side(-1), L, L, m, (150, 150)); b = sheet(name + 'b', side(1), [0, 0.2, 0.8, 1], [0, 0.2, 0.8, 1], m, (60, 60))
    if pip: E = lambda u, v: (u * w / 2 * (1 - 0.055 * (1 - v * v)), 0.0, v * h / 2 * (1 - 0.055 * (1 - u * u))); q = np.linspace(-1, 1, 14, endpoint=False); onto(tube(name + 'p', [E(a, -1) for a in q] + [E(1, a) for a in q] + [E(-a, 1) for a in q] + [E(-1, -a) for a in q], 0.0055, pip, side=8, n=2, closed=True))
CU = dict(tex=128, tris=120, cage=0.032, ao=0.6, view=(-18, 8), **O)
@thing('tl-cushion-red', **CU)
def cushion_red():      # (cable knit)
    m = cloth('rk', '#c62828', 0.004, 0.0010, 0.05, 0.14)
    def cable(u, v):
        x = u * 2.9; c = np.abs(x - np.round(x / 2) * 2); a = v * 10; p = (np.round(x / 2) % 2) * 1.2; strand = np.maximum(np.exp(-((c * np.sign(x - np.round(x / 2) * 2) - 0.32 * np.sin(a + p)) / 0.26) ** 2) * (0.7 + 0.3 * np.cos(a + p)), np.exp(-((c * np.sign(x - np.round(x / 2) * 2) + 0.32 * np.sin(a + p)) / 0.26) ** 2) * (0.7 - 0.3 * np.cos(a + p))); return 0.016 * strand * (c < 0.8) + 0.006 * np.exp(-((c - 0.95) / 0.07) ** 2)
    pillow('r', 0.43, 0.41, 0.15, m, cable, None, seed=3)
@thing('tl-cushion-cream', **CU)
def cushion_cream():      # (a chunky basket weave, big wooden buttons down it)
    m = cloth('ck', '#ece4d4', 0.004, 0.0010, 0.05, 0.10); b = wood('bt', '#6a4424', '#a87848', 'X', 0.4, 0.006)
    def weave(u, v): a, c = np.sin(u * 24), np.sin(v * 24); return 0.0080 * np.maximum(a * np.sign(np.sin(v * 12)) , c * -np.sign(np.sin(u * 12))) - 0.006 * np.exp(-((u) / 0.035) ** 2)
    pillow('c', 0.43, 0.41, 0.15, m, weave, None, seed=5)
    for i in range(3): onto(place(lathe('b%d' % i, [(0, 0), (0.019, 0), (0.019, 0.004), (0.016, 0.0065), (0, 0.005)], b, 32, None), (0.012, -0.0755 + 0.004 * abs(i - 1), (i - 1) * 0.105), (90, 0, 0)))
@thing('tl-cushion-green', **CU)
def cushion_green():      # (velvet, piped in gold, one button in the middle)
    c = '#2e5a3a'; m = mat('vel', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.32, dk(c, 0.35)), (0.52, c), (0.70, lt(c, 0.18))]), gloss=0.16, bump=n.bump(a, 0.001)))(n.noise(0.045, 4, 0.55, distort=2.2))); g = cloth('gp', '#c9a24a', 0.0015, 0.0004, 0.3)
    def pl(u, v): r = np.hypot(u, v); a = np.arctan2(v, u); return -0.030 * np.exp(-(r / 0.13) ** 2) - 0.007 * np.exp(-(r / 0.42) ** 2) * np.abs(np.cos(a * 5)) ** 3
    pillow('g', 0.43, 0.41, 0.16, m, pl, g, seed=7); onto(ball('bn', 0.014, g, (0, -0.056, 0), (1, 0.6, 1), sub=3))

# ------------------------------------------------------------------ Nan's little table by her end of the sofa (0.595 up; her chocolate's on it), and what's on the wall
@thing('tl-wine-table', tex=128, tris=640, cage=0.006, view=(-24, 22), **O)
def wine_table():
    m = wood('mahog', '#2c100a', '#6a3020', 'X', 0.55, 0.010); m2 = wood('mahogz', '#2c100a', '#5e2a1c', 'Z', 0.55, 0.010); br = brass()
    pot('top', [(0, 0.571), (0.180, 0.571), (0.196, 0.575), (0.2085, 0.583), (0.209, 0.590), (0.205, 0.5975), (0.199, 0.5985), (0.194, 0.595), (0.190, 0.5945), (0, 0.595)], m, seg=96, lo=22, plo=[0, 1, 3, 4, 5, 7, 9])
    prof = [(0, 0.140), (0.021, 0.140), (0.026, 0.152), (0.026, 0.178), (0.019, 0.186), (0.022, 0.196), (0.016, 0.206), (0.024, 0.250), (0.0275, 0.290), (0.024, 0.330), (0.014, 0.372), (0.0185, 0.384), (0.014, 0.396), (0.0125, 0.480), (0.016, 0.520), (0.021, 0.532), (0.016, 0.545), (0.036, 0.560), (0.040, 0.572), (0, 0.572)]
    pot('col', prof, m2, seg=48, lo=9, plo=[1, 3, 4, 8, 10, 13, 15, 16, 18]); box('blk', (0.13, 0.13, 0.014), m, (0, 0, 0.565), r=0.003, lo=0)
    for i in range(3):
        a = math.radians(i * 120 + 83); c, s = math.cos(a), math.sin(a); P = [(0.016, 0.166), (0.052, 0.170), (0.090, 0.140), (0.118, 0.080), (0.150, 0.028), (0.185, 0.012)]
        tube('leg%d' % i, [(c * r, s * r, z) for r, z in P], [0.0150, 0.0165, 0.0145, 0.0115, 0.0105, 0.0125], m2, side=16, lo=5, n=8, lon=1, flat=0.95); place(light(ball('pad%d' % i, 0.018, m2, scale=(1.35, 0.9, 0.55), sub=3), ball('pad%dl' % i, 0.018, m2, scale=(1.35, 0.9, 0.55), sub=1, lo=1)), (c * 0.192, s * 0.192, 0.010), (0, 0, math.degrees(a)))

@thing('tl-thermostat', tex=96, tris=60, cage=0.003, view=(-20, 8), **O)
def thermostat():
    w = plain('abs', '#f4f4f0', 0.4, wear=0.02); g = plain('grey', '#c9cac6', 0.4); red = plain('flame', '#d8482a', 0.4)
    lcd = label('lcd', 500, 300, '<rect width="500" height="300" fill="#6a8a6a"/><g fill="#1c261c" font-family="Liberation Sans"><text x="26" y="226" font-size="200" font-weight="bold" textLength="300">20.5</text><text x="345" y="150" font-size="84" font-weight="bold">°C</text><text x="28" y="54" font-size="42" font-weight="bold">ROOM</text><path d="M405 262c-30-8-36-40-16-62 4 14 14 12 12-8-2-14 6-24 16-30-2 20 26 34 22 66-2 20-18 34-34 34z"/></g>', 0.6, 1.6)
    unseen(box('back', (0.094, 0.004, 0.126), g, (0, -0.002, 0), r=0.001, lo=0), BACK); unseen(box('case', (0.088, 0.022, 0.120), w, (0, -0.013, 0), r=0.006, seg=5, lo=1), BACK)
    onto(box('bez', (0.062, 0.0015, 0.040), g, (0, -0.0243, 0.024), r=0.0006)); onto(box('lcd', (0.055, 0.0015, 0.033), lcd, (0, -0.0252, 0.024)))
    for i, x in enumerate((-0.020, 0.020)): onto(box('b%d' % i, (0.026, 0.003, 0.013), g, (x, -0.0245, -0.022), r=0.0012)); onto(place(slab('t%d' % i, [(-0.004, -0.0025), (0.004, -0.0025), (0, 0.0035)], 0.001, plain('dk', '#4a4a4a')), (x, -0.0264, -0.022), (0, 180 * (1 - i), 0)))
    onto(ball('led', 0.0018, red, (0.030, -0.0243, -0.040), sub=2))
@thing('tl-switch', tex=96, tris=40, cage=0.007, view=(-20, 8), ao=0.6, **O)
def light_switch():
    w = plain('white', '#f5f5f1', 0.5, wear=0.015); g = plain('gap', '#b8b8b2', 0.2); br = chrome()
    unseen(box('plate', (0.086, 0.009, 0.086), w, (0, -0.0045, 0), r=0.0035, seg=4, lo=1), BACK); onto(box('gap', (0.0275, 0.001, 0.0445), g, (0, -0.0090, 0))); warp(onto(box('rock', (0.024, 0.006, 0.041), w, (0, -0.0095, 0), r=0.001)), lambda P: np.stack([P[:, 0], P[:, 1] - 0.0022 * P[:, 2] / 0.02 * (P[:, 1] < -0.0095), P[:, 2]], 1))
    for s in (-1, 1): onto(rod('sc%d' % s, 0.0032, 0.0032, 0.001, br, (s * 0.030, -0.0085, 0), (90, 0, 0), bevel=0.0002)); onto(box('sl%d' % s, (0.005, 0.0008, 0.0008), g, (s * 0.030, -0.0097, 0)))
@thing('tl-settop', tex=128, tris=60, cage=0.003, view=(-24, 24), **O)
def settop():
    """the box under the telly: 0.396 x 0.242 x 0.05, its front at -y"""
    b = plain('blk', '#17171a', 0.55, wear=0.1); gl = plain('gloss', '#0c0c10', 0.85, wear=0); sl = plain('slot', '#050506', 0.05); s_ = plain('sil', '#7a7c80', 0.5)
    fr = label('front', 1000, 110, '<rect width="1000" height="110" fill="#0d0d11"/><g font-family="Montserrat" fill="#c9ccd2"><text x="40" y="72" font-size="46" font-weight="700" letter-spacing="4">FREEVIEW HD</text><text x="960" y="66" font-size="26" text-anchor="end" fill="#8a8c92">RECORDER</text></g><g fill="none" stroke="#8a8c92" stroke-width="5"><circle cx="560" cy="55" r="20"/><circle cx="630" cy="55" r="20"/></g><path d="M552 46v18l16-9z M623 46h14v18h-14z" fill="#8a8c92"/>', 0.8, 2.0)
    unseen(box('case', (0.396, 0.238, 0.044), b, (0, 0.002, 0.026), r=0.004, lo=0), BACK, DOWN); onto(box('fr', (0.372, 0.0025, 0.036), fr, (0, -0.1175, 0.026))); onto(box('strip', (0.396, 0.003, 0.0016), s_, (0, -0.1172, 0.0065)))
    for i in range(9): [onto(box('v%d%d' % (i, j), (0.052, 0.006, 0.0012), sl, (-0.10 + j * 0.066, -0.055 + i * 0.016, 0.0478), r=0.0005)) for j in range(4)]
    for s in (-1, 1): unseen(rod('ft%d' % s, 0.010, 0.010, 0.006, sl, (s * 0.16, -0.095, 0), seg=16, lo=6, bevel=0), UP, DOWN)

# ================================================================== THE BEDROOMS
def coarse(o, where, texel=0.4):
    """some of the light one's faces get a smaller share of the picture: where(centre, normal)"""
    q = LOW.get(o.name); q = o if q in (None, 'same') else q; m = bpy.data.materials.get('_c%g' % texel) or bpy.data.materials.new('_c%g' % texel); m['texel'] = float(texel); m.use_nodes = True
    if q is o: return o
    q.data.materials.append(m); i = len(q.data.materials) - 1
    for p in q.data.polygons:
        if where(p.center, p.normal): p.material_index = i
    return o
PAINT = '#f6f6f2'
def painted(name='paint', col=PAINT, texel=1.0): return mat(name, make=lambda n: (lambda a: dict(col=n.ramp(n.noise(0.05, 3), [(0.3, dk(col, 0.05)), (0.7, lt(col, 0.02))]), gloss=0.35, bump=n.bump(a, 0.00015)))(n.noise(0.02, 4, 0.6, at=n.scale(n.obj(), (0.15, 1, 1)))), texel=texel)
def drawerfront(w, h, knobs):
    """a painted front with a raised bead round it and turned brass knobs (its back at y = 0.012, its face at -0.008)"""
    p = painted(); br = brass(); unseen(box('leaf', (w, 0.020, h), p, (0, 0.002, 0), r=0.003, seg=3, lo=0), BACK)
    P = lambda i: [(-w / 2 + i, -h / 2 + i), (w / 2 - i, -h / 2 + i), (w / 2 - i, h / 2 - i), (-w / 2 + i, h / 2 - i)]; onto(tube('bead', [(x, -0.0085, z) for a, b in zip(P(0.022), P(0.022)[1:] + P(0.022)[:1]) for x, z in [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in (0.02, 0.5, 0.98)]], 0.0032, p, side=10, n=1, closed=True))
    for i, x in enumerate(knobs): pot('knob%d' % i, [(0, 0), (0.013, 0), (0.013, 0.003), (0.0065, 0.006), (0.0060, 0.014), (0.0125, 0.020), (0.0165, 0.027), (0.0150, 0.033), (0.008, 0.037), (0, 0.0375)], br, (x, -0.008, 0), (90, 0, 0), seg=36, lo=8, plo=[1, 3, 4, 6, 8, 9])
def carcass(w, d, h, n):
    """a painted chest: a top with a moulded edge, sides, a plinth, the rails between its n drawers. (Its drawers are the ones that slide.) Its back at +y"""
    p = painted(); ins = plain('inside', '#e9e2d2', 0.1)
    unseen(box('top', (w + 0.026, d + 0.024, 0.026), p, (0, -0.001, h + 0.012), r=0.007, seg=4, lo=1), BACK); [unseen(box('side%d' % s, (0.018, d, h - 0.06), p, (s * (w / 2 - 0.009), 0, 0.06 + (h - 0.06) / 2), r=0.002, lo=0), BACK, UP, DOWN) for s in (-1, 1)]
    same(box('bk', (w - 0.036, 0.004, h - 0.06), ins, (0, d / 2 - 0.004, 0.06 + (h - 0.06) / 2))); unseen(box('plinth', (w - 0.004, d - 0.012, 0.062), p, (0, 0.004, 0.031), r=0.004, lo=0), BACK, UP, DOWN); onto(tube('pb', [(-w / 2, -d / 2, 0.066), (w / 2, -d / 2, 0.066)], 0.004, p, side=8))
    dh = (h - 0.08) / n
    for i in range(n + 1): same(unseen(box('rl%d' % i, (w - 0.036, 0.030, 0.012), p, (0, -d / 2 + 0.017, min(h - 0.006, 0.07 + dh * i))), BACK))
@thing('tl-bedside', tex=96, tris=110, cage=0.006, view=(-28, 20), **O)
def bedside(): carcass(0.55, 0.462, 0.62, 3)
@thing('tl-bedside-front', tex=96, tris=110, cage=0.006, view=(-24, 14), **O)
def bedside_front(): drawerfront(0.505, 0.168, [0])
@thing('tl-chest', tex=128, tris=110, cage=0.006, view=(-28, 20), **O)
def chest(): carcass(1.375, 0.55, 0.90, 3)
@thing('tl-chest-front', tex=128, tris=200, cage=0.006, view=(-24, 14), **O)
def chest_front(): drawerfront(1.330, 0.262, [-0.36, 0.36])

# ---- folded things in the drawers: 0.42 across, 0.33 deep, about 0.08 high
def folded(name, w, d, h, m, at, layers=3, lo=None, trim=None, stripes=None):
    """a folded jumper or shirts in a pile: layers of soft edge"""
    for i in range(layers):
        t = h / layers; z = at[2] + t * (i + 0.5); o, f = pad('%s%d' % (name, i), (w * (1 - 0.02 * (i % 2)), d * (1 - 0.03 * ((i + 1) % 2)), t * 1.04), m[i % len(m)], (at[0] + 0.002 * (-1) ** i, at[1], z), (0, 0, (-1) ** i * 1.2), r=t * 0.49, n=22, bulge=(0, 0, 0.004 if i == layers - 1 else 0), k=(1 - t / d * 0.9,), fine=lambda P, i=i: noise(P / (0.09, 0.09, 0.03) * 0.05, 0.05, 11 + i, 2) * 0.0018); base._drop(o); LOW[o.name] = 'none'
    q = same(box(name + 'lo', (w, d, h), m[0], (at[0], at[1], at[2] + h / 2))); b = unseen(q, DOWN); LOW[name + '0'] = q; LOW.pop(q.name, None); return q
FD = dict(tex=128, tris=170, cage=0.014, ao=0.75, view=(-22, 40), **O)
def knit(name, col, s=0.0045): return mat(name, make=lambda n: (lambda a, b: dict(col=n.ramp(n.mul(n.add(a, b), 0.5), [(0.2, dk(col, 0.3)), (0.75, lt(col, 0.08))]), gloss=0.04, bump=n.bump(n.mul(a, b), 0.0016)))(n.wave(s, 'X'), n.wave(s * 0.8, 'DIAGONAL')))
def stripy(name, a_, b_, s, ax='X'): return mat(name, make=lambda n: dict(col=n.mix(a_, b_, n.map(n.wave(s, ax), 0.48, 0.52)), gloss=0.05, bump=n.bump(n.noise(0.0012, 3), 0.0003)))
def tshirt(name, w, d, h, m, at, rib):
    q = folded(name, w, d, h, m, at, 3)
    onto(tube(name + 'n', [(at[0] + math.cos(math.radians(a)) * 0.034, at[1] + d / 2 - 0.040 + math.sin(math.radians(a)) * 0.024, at[2] + h + 0.0005) for a in range(180, 361, 20)], 0.0032, rib, side=8)); return q
@thing('tl-fold-a', **FD)
def fold_a():
    """a navy jumper, a pile of T-shirts, folded jeans"""
    nv = knit('nk', '#2a3a5a'); w = cloth('wt', '#f4f0e6', 0.0014, 0.0003, 0.05, 0.05); r = cloth('rt', '#c62828', 0.0014, 0.0003); b = cloth('bt', '#6a8ab8', 0.0014, 0.0003); den = mat('denim', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.3, '#1c2c4a'), (0.7, '#4a6490')]), gloss=0.06, bump=n.bump(a, 0.0004)))(n.wave(0.0022, 'DIAGONAL', 3.0))); gold = brass(); st = cloth('stitch', '#c08a3a', 0.001, 0.0002)
    folded('ju', 0.135, 0.29, 0.066, [nv], (-0.142, 0, 0), 2); onto(box('rib', (0.128, 0.030, 0.004), cloth('ribn', '#1e2a44', 0.0014, 0.0004), (-0.142, -0.128, 0.067), r=0.0018)); tshirt('ts', 0.132, 0.27, 0.074, [r, b, w], (0, -0.006, 0), w); folded('je', 0.130, 0.28, 0.058, [den], (0.140, 0.004, 0), 2)
    onto(box('patch', (0.045, 0.030, 0.0015), wood('lea', '#7a4a20', '#a06a34', 'X', 0.2), (0.150, -0.110, 0.0605))); [onto(tube('sti%d' % i, [(0.080 + i * 0.006, 0.13, 0.0600), (0.080 + i * 0.006, -0.13, 0.0600)], 0.0007, st, side=6)) for i in (0, 1)]; onto(rod('riv', 0.0035, 0.0035, 0.0015, gold, (0.095, -0.120, 0.0600), bevel=0.0004))
@thing('tl-fold-b', **FD)
def fold_b():
    """four pairs of socks rolled into balls, striped pyjamas, hankies"""
    C = [cloth('s1', '#3a3a3a', 0.0014, 0.0004), stripy('s2', '#c62828', '#f4f0e6', 0.0045), cloth('s3', '#d8c8a8', 0.0014, 0.0004), stripy('s4', '#2a3a5a', '#8fb0d8', 0.0045)]
    for i in range(4):
        x, y = -0.142 + (i % 2) * 0.004, -0.108 + i * 0.072; o = light(ball('sk%d' % i, 0.036, C[i], scale=(1.75, 0.92, 0.88), sub=5), ball('skl%d' % i, 0.036, C[i], scale=(1.75, 0.92, 0.88), sub=1, lo=1)); warp(o, lambda P: np.stack([P[:, 0], P[:, 1], np.maximum(P[:, 2], -0.026)], 1)); puff(o, lambda P, K: -0.006 * np.exp(-((P[:, 0] - 0.035 + P[:, 1] * 0.3) / 0.005) ** 2) + noise(P, 0.02, 3 + i, 2) * 0.0015); place(o, (x, y, 0.026), (0, 0, (-1) ** i * 8))
    pj = stripy('pj', '#6a8ab8', '#eef2f8', 0.011); folded('pj', 0.140, 0.29, 0.064, [pj], (0.004, 0, 0), 2); [onto(rod('pb%d' % i, 0.005, 0.005, 0.0015, plain('pbt', '#f8f8f6', 0.5), (0.004, -0.09 + i * 0.055, 0.0655), bevel=0.0005)) for i in range(4)]; onto(box('pk', (0.045, 0.045, 0.002), pj, (0.042, 0.02, 0.0660), r=0.0008))
    h1 = cloth('hk', '#e8b8c8', 0.0014, 0.0003, 0.05, 0.05); h2 = cloth('hw', '#f8f6f0', 0.0014, 0.0003, 0.05, 0.03); folded('ha', 0.112, 0.130, 0.040, [h2, h1], (0.146, -0.078, 0), 4); folded('hb', 0.112, 0.130, 0.048, [h1, h2, C[2]], (0.146, 0.072, 0), 4); em = cloth('em', '#8a6a9a', 0.001, 0.0003); onto(place(text('J', 'J', 0.034, 0.0006, em), (0.172, -0.115, 0.0410), (-90, 0, 0)))

def lampshade(name, z0, z1, r0, r1, n, sh, ins, trim, pleats=0, hi=480):
    """a lampshade: outside, lining, a trim at top and bottom"""
    def body(U, V, fine, s=0.0): a = U * TAU; r = r0 + (r1 - r0) * V ** 0.96 - s; r = r + (0.0026 * np.cos(a * pleats) if fine and pleats else 0); return np.sin(a) * r, -np.cos(a) * r, z0 + (z1 - z0) * V
    sheet(name, body, n, 1, sh, (hi, 16)); sheet(name + 'i', lambda U, V, f: body(1 - U, V, f, 0.004), n, 1, ins, (120, 4))
    for i, (z, r) in enumerate(((z0, r0), (z1, r1))): torus('%str%d' % (name, i), r - 0.0004, 0.0040, trim, (0, 0, z), seg=96, side=10, lo=(n, 3))
@thing('tl-bedlamp', tex=128, tris=330, cage=0.006, ao=0.6, view=(20, 6), **O)
def bedlamp():
    ce = plain('ceram', '#e4dccb', 0.75, wear=0.05); cr = chrome(); sh = mat('linen', make=lambda n: (lambda a, b: dict(col=n.ramp(n.mul(n.add(a, b), 0.5), [(0.3, '#e6d9bc'), (0.7, '#f8f0dd')]), gloss=0.05, bump=n.bump(n.add(a, b), 0.0003)))(n.wave(0.0022, 'Z', 1.5), n.noise(0.002, 3))); ins = plain('ins', '#fff3d8', 0.05, wear=0.01); trim = cloth('tr', '#cbb98f', 0.001, 0.0003); w = plain('lh', '#f2f0ea', 0.5)
    unseen(pot('base', [(0, 0), (0.078, 0), (0.081, 0.004), (0.081, 0.012), (0.074, 0.019), (0.050, 0.027), (0.030, 0.036), (0.030, 0.042), (0.038, 0.055), (0.042, 0.075), (0.038, 0.096), (0.024, 0.112), (0.015, 0.120), (0.015, 0.126), (0, 0.126)], ce, seg=64, lo=12, plo=[1, 3, 4, 6, 8, 9, 10, 12, 13, 14]), DOWN)
    pot('stem', [(0.010, 0.124), (0.013, 0.128), (0.013, 0.134), (0.0068, 0.138), (0.0068, 0.232), (0.012, 0.238), (0.0145, 0.245), (0.0145, 0.285), (0, 0.285)], cr, seg=32, lo=7, plo=[0, 1, 3, 4, 6, 7, 8]); lampshade('sh', 0.240, 0.412, 0.130, 0.080, 16, sh, ins, trim)
    onto(tube('chain', [(0.013, -0.006, 0.25), (0.030, -0.014, 0.235), (0.032, -0.015, 0.20)], 0.001, cr, side=6))

@thing('tl-ottoman', tex=128, tris=420, cage=0.014, ao=0.75, view=(-26, 22), **O)
def ottoman():
    c1, c2 = '#6a6c72', '#7a7c82'; f = cloth('g1', c1, 0.003, 0.0007, 0.06, 0.16); g = cloth('g2', c2, 0.003, 0.0007, 0.06, 0.16); p = cloth('gp', dk(c1, 0.25), 0.0015, 0.0003); oak = wood('ft', '#2c2018', '#5a4430', 'Z', 0.4); st = chrome('stud')
    for sx in (-1, 1):
        for sy in (-1, 1): unseen(pot('ft%d%d' % (sx, sy), [(0, 0), (0.016, 0), (0.025, 0.050), (0, 0.050)], oak, (sx * 0.60, sy * 0.17, 0), seg=20, lo=6, plo=[1, 2]), DOWN)
    pl = lambda P: -0.0035 * np.exp(-((np.abs(P[:, 0] % 0.22 - 0.11) - 0.11) / 0.006) ** 2) * (np.abs(P[:, 2]) < 0.14) + noise(P, 0.09, 4, 2) * 0.0015
    o, fb = pad('box', (1.32, 0.44, 0.365), f, (0, 0, 0.2275), r=0.022, bulge=(0, 0.004, 0), n=60, k=(0.0, 0.92), fine=pl, off=[UP, DOWN])
    B = [(x, y) for x in np.linspace(-0.55, 0.55, 6) for y in (-0.105, 0.105)]
    def tuft(P):
        d = noise(P, 0.08, 6, 2) * 0.0012
        for bx, by in B: r = np.hypot(P[:, 0] - bx, P[:, 1] - by); d = d - 0.018 * np.exp(-(r / 0.026) ** 2)
        for y0 in (-0.105, 0.105): d = d - 0.005 * np.exp(-((P[:, 1] - y0) / 0.007) ** 2)
        for x0 in np.linspace(-0.55, 0.55, 6): d = d - 0.005 * np.exp(-((P[:, 0] - x0) / 0.007) ** 2)
        return d * step(P[:, 2], 0.0, 0.03)
    at = (0, 0, 0.423); o, fl = pad('lid', (1.342, 0.462, 0.090), g, at, r=0.038, bulge=(0, 0, 0.012), n=80, k=(0.0, 0.88), fine=tuft, off=[DOWN]); welt('w', fl, -1, p, 0.005, at); welt('w2', fl, 1, p, 0.005, at)
    for i, (x, y) in enumerate(B): onto(ball('b%d' % i, 0.011, g, (x, y, 0.4600), (1, 1, 0.5), sub=3))
    for i in range(45): onto(ball('st%d' % i, 0.0052, st, (-0.63 + i * 1.26 / 44, -0.2235, 0.070), (1, 0.5, 1), sub=2))

@thing('tl-rug', tex=128, tris=40, cage=0.006, ao=0.4, view=(0, 40), **O)
def rug():
    W, D = 2.86, 2.20; a, b = '#d8ccb4', '#c8b8a0'
    body = f'<rect width="1430" height="1100" fill="{b}"/>' + ''.join(f'<rect x="{i}" y="{i}" width="{1430 - 2 * i}" height="{1100 - 2 * i}" fill="none" stroke="{c}" stroke-width="{w}"/>' for i, c, w in ((46, '#8a7a64', 12), (72, '#efe6d2', 12), (128, '#8a7a64', 10))) + f'<rect x="140" y="140" width="1150" height="820" fill="{a}"/>' + ''.join(f'<path d="M{100 + i * 61.5} 82l20 18-20 18-20-18z M{100 + i * 61.5} 982l20 18-20 18-20-18z" fill="#8a5a4a"/>' for i in range(21)) + ''.join(f'<path d="M100 {162 + i * 60}l18 20-18 20-18-20z M1330 {162 + i * 60}l18 20-18 20-18-20z" fill="#8a5a4a"/>' for i in range(13)) + ''.join(f'<path d="M{x} {y - 60}l70 60-70 60-70-60z" fill="none" stroke="#b8a488" stroke-width="12"/>' for x in range(230, 1290, 162) for y in (250, 400, 550, 700, 850))
    m = mat('pile', make=lambda n: (lambda c, q: dict(col=n.mix(c, n.mix(c, '#3a3026', 0.6), n.map(q, 0.5, 0.25)), gloss=0.03, bump=n.bump(q, 0.003)))(n.img(svg('rug', 1430, 1100, body))[0], n.noise(0.010, 4, 0.8))); fr = mat('fringe', make=lambda n: (lambda s: dict(col=n.mix('#8a7c66', '#efe8d8', n.map(s, 0.3, 0.6)), gloss=0.03, bump=n.bump(s, 0.004)))(n.wave(0.024, 'Y')))
    unseen(box('pile', (W - 0.10, D, 0.012), m, (0, 0, 0.006), r=0.003, lo=0), DOWN); [unseen(box('fr%d' % s, (0.05, D - 0.02, 0.005), fr, (s * (W / 2 - 0.025), 0, 0.0028), r=0), DOWN) for s in (-1, 1)]

@thing('tl-mirror-silver', tex=96, tris=60, cage=0.006, view=(-20, 6), ao=0.7, **O)
def mirror_silver():
    """a silver-leaf frame, 0.726 x 0.76 (its glass is the game's)"""
    g = mat('silver', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.25, '#8a8a90'), (0.55, '#d0d0d6'), (0.8, '#f0f0f4')]), gloss=0.55, metal=True, bump=n.bump(a, 0.0005)))(n.noise(0.010, 4, 0.65))); moulding('fr', 0.726, 0.76, [(0, 0), (0, 0.018), (0.004, 0.023), (0.012, 0.022), (0.018, 0.016), (0.026, 0.013), (0.034, 0.012), (0.037, 0.005)], g, lo=[0, 2, 3, 5, 6, 7])
    for s in (-1, 1): [onto(ball('b%d%d' % (s, i), 0.004, g, (-0.32 + i * 0.64 / 39, -0.0145, s * (0.38 - 0.029)), sub=2)) for i in range(40)]; [onto(ball('c%d%d' % (s, i), 0.004, g, (s * (0.363 - 0.029), -0.0145, -0.34 + i * 0.68 / 41), sub=2)) for i in range(42)]

@thing('tl-pole', tex=96, tris=330, cage=0.005, view=(-24, -8), ao=0.6, **O)
def pole():
    """a chrome curtain pole, 2.4 long between its finials, two brackets, five rings gathered over each curtain"""
    cr = chrome(); L = 2.4; place(rod('pole', 0.0145, 0.0145, L, cr, (0, 0, -L / 2), seg=24, lo=7, bevel=0), (0, 0, 0), (0, 90, 0))
    for s in (-1, 1):
        pot('fin%d' % s, [(0, 0), (0.019, 0), (0.019, 0.006), (0.013, 0.012), (0.022, 0.022), (0.029, 0.036), (0.029, 0.046), (0.021, 0.060), (0, 0.066)], cr, (s * L / 2, 0, 0), (0, 90 * s, 0), seg=32, lo=8, plo=[1, 2, 3, 5, 6, 7, 8])
        x = s * (L / 2 - 0.05); place(tube('brk%d' % s, [(x, 0.012, 0), (x, 0.06, -0.004), (x, 0.118, -0.016)], 0.007, cr, side=12, lo=4, n=4, lon=1)); unseen(rod('plt%d' % s, 0.024, 0.020, 0.008, cr, (x, 0.126, -0.017), (90, 0, 0), seg=28, lo=8, bevel=0.002), BACK)
        for i in range(5): x2 = s * (L / 2 - 0.10 - i * 0.075); o = torus('ring%d%d' % (s, i), 0.0215, 0.0026, cr, (x2, 0, -0.0055), (0, 90 + (i % 2) * 6 - 3, 0), seg=40, side=10, lo=(8, 3))

@thing('tl-curtain-check', tex=192, tris=180, cage=0.02, view=(-24, 6), ao=0.7, **O)
def curtain_check():
    """one curtain, 0.40 across as it hangs, 1.95 long (z = 0: its top): a grey check on cream, pinched in five pleats at its heading"""
    W, H, n = 0.40, 1.95, 5; ln = '#6e7076'
    m = mat('check', make=lambda q: (lambda u, v, w: (lambda gx, hx, gy, hy, t: dict(col=q.mix(q.mix(q.mix(q.mix('#ecebe6', ln, q.mul(gx, 0.55)), ln, q.mul(gy, 0.55)), ln, q.mul(hx, 0.28)), ln, q.mul(hy, 0.28)), gloss=0.05, bump=q.bump(t, 0.0004)))(*[q.math('MULTIPLY', q.math('GREATER_THAN', q.math('FRACT', q.add(q.mul(a, k), o)), 1 - wd), 1) for a, k, o, wd in ((u, 3.2, 0.1, 0.19), (u, 3.2, 0.63, 0.05), (v, H / 0.25, 0.3, 0.19), (v, H / 0.25, 0.8, 0.05))], q.noise(0.0016, 4, 0.7)))(*q.xyz(q.uv())))
    def f(U, V, fine):
        z = -(1 - V) * H; d = 1 - V; pinch = step(d, 0.05, 0.02); A = (0.030 - 0.012 * np.exp(-((d - 0.055) / 0.03) ** 2)) * (0.75 + 0.25 * step(d, 0.05, 0.3)); a = U * n * TAU + 0.5 * np.sin(d * 5 + U * 7); y = A * np.cos(a); y = np.sign(y) * np.abs(y / A) ** 0.8 * A
        if fine: y = y + noise(np.stack([U.ravel() * 1.2, d.ravel() * 0.5, 0 * U.ravel()], 1), 0.09, 4, 2).reshape(U.shape) * 0.010 * step(d, 0.06, 0.2)
        x = (U - 0.5) * W * (1 - 0.05 * np.sin(d * 3.0)) + 0.010 * np.sin(a) * step(d, 0.0, 0.2); return x, y, z
    us = np.linspace(0, 1, n * 4 + 1); sheet('cur', f, us, [0, 0.05, 0.5, 0.93, 1], m, (260, 220)); c2 = cloth('hemst', '#c9c8c2', 0.001, 0.0002); g = lambda u, d: tuple(float(q[0, 0]) for q in f(np.array([[u]]), np.array([[1 - d]]), False))
    onto(tube('hem', [(x, y - 0.002, z) for x, y, z in [g(u, 0.955) for u in np.linspace(0, 1, 120)]], 0.0012, c2, side=6, n=1)); onto(tube('head', [(x, y - 0.002, z) for x, y, z in [g(u, 0.045) for u in np.linspace(0, 1, 120)]], 0.0012, c2, side=6, n=1))
    for i in range(n): x, y, z = g((i + 0.5) / n, 0.048); onto(ball('pin%d' % i, 0.011, m, (x, y - 0.006, z), (1.0, 0.8, 1.8), sub=3))

# ------------------------------------------------------------------ what's in the wardrobes: clothes on their hangers (0.6 m of rail each; z = 0: the rail), shoes in pairs, linen in piles
def garment(i, x, col, L, W=0.21, T=0.020, sleeve=None, neck=0.05, flare=0.25, seed=0, trousers=False, wire=True, cuff=None):
    """on a hanger, seen edge on: across is its thickness. sleeve: how long (None: none)"""
    zs = lambda y: -0.070 - (0.0 if trousers else 0.24) * np.abs(y) ** 1.25 * 1.2
    def loop(U, V, fine):
        a = U * TAU - math.pi / 2; cy, cx = np.sin(a), np.cos(a); w0 = W * (1 if not trousers else 0.86); z0 = -L; yn = np.sign(cy) * np.abs(cy) ** 0.75 * w0; zt = zs(yn); z = z0 + (zt - z0) * V; k = 1 - V; t = T * (0.35 + 0.65 * step(k, 0, 0.12)) * (1 + 0.35 * k); y = yn * ((0.80 + 0.20 * np.abs(2 * V - 1)) if not trousers else 1) * (1 + flare * 0.3 * k ** 2)
        P = np.stack([yn.ravel() * 3.2, z.ravel() * 0.35, np.sign(cx).ravel() + seed], 1); f = noise(P, 0.16, seed, 2).reshape(U.shape); t = t * (1 + 0.55 * f * step(k, 0.05, 0.4)) ; ox = 0.010 * np.sin(yn * 14 + seed) * k + (0.004 * noise(P * (3, 4, 1), 0.16, seed + 3, 2).reshape(U.shape) if fine else 0)
        return x + cx * t + ox * np.sign(1), y, z
    us = [0, 0.10, 0.40, 0.5, 0.60, 0.90, 1] if not trousers else [0, 0.10, 0.40, 0.5, 0.60, 0.90, 1]; o = sheet('g%d' % i, loop, us, [0, 0.92, 1], col, (90, 60)); coarse(o, lambda c, n: abs(n.x) > 0.7, 0.55)
    if sleeve:      # (the near sleeve hangs down in front; the far one's out of sight)
        for s in (-1,):
            y0 = s * (W - 0.006); P = [(x, y0 * 0.93, zs(W) + 0.012), (x + 0.003, y0 * 1.03, zs(W) - 0.06), (x + 0.005, y0 * 1.05, zs(W) - sleeve * 0.55), (x + 0.002, y0 * 1.02, zs(W) - sleeve)]; o = tube('s%d' % i, P, [0.030, 0.037, 0.032, 0.026], col, side=24, lo=4, n=16, lon=1); puff(o, lambda P, K: noise(P * (1, 1, 0.5), 0.030, seed + 5, 2) * 0.006)
            if cuff: onto(tube('c%d' % i, [(x + 0.002, y0 * 1.02, zs(W) - sleeve + 0.045), (x + 0.002, y0 * 1.02, zs(W) - sleeve - 0.001)], 0.0288, cuff, side=24, n=2))
    if wire:
        q = LOW; m = chrome('hook'); same(mesh('h%d' % i, [(x, -0.004, -0.075), (x, 0.004, -0.075), (x, 0.004, 0.004), (x, -0.004, 0.004)], [(0, 1, 2, 3)], m, 40, [(0, 0)] * 4)); same(mesh('hc%d' % i, [(x, -0.017, 0.0), (x, 0.004, 0.017), (x, 0.004, 0.012), (x, -0.012, 0.0)], [(0, 1, 2, 3)], m, 40, [(0, 0)] * 4))
def floral(name, bg, c1, c2, s=0.028): return mat(name, make=lambda n: (lambda v, w: dict(col=n.mix(n.mix(bg, c2, n.mul(n.map(w, 0.10, 0.07), 0.9)), c1, n.map(v, 0.36, 0.30)), gloss=0.10, bump=n.bump(n.noise(0.0015, 3), 0.0003)))(n.voronoi(s), n.voronoi(s * 0.8, at=n.vec(*[n.add(q, 0.31) for q in n.xyz()]))))
def tweed(name, a, b, s=0.004): return mat(name, make=lambda n: (lambda u, v: dict(col=n.mix(a, b, n.map(n.add(n.mul(u, 0.5), n.mul(v, 0.5)), 0.4, 0.62)), gloss=0.03, bump=n.bump(u, 0.0006)))(n.noise(s, 4, 0.8), n.wave(s * 2.2, 'DIAGONAL')))
HG = dict(tex=192, tris=430, cage=0.014, ao=0.8, view=(-24, 6), **O)
@thing('tl-hung-nan', **HG)
def hung_nan():
    """Nan's: a pink cardigan, a rose print dress, a cream blouse, a lilac jumper, a navy pleated skirt, a red coat, a blue spotted dress, a cream mac"""
    X = [-0.262 + i * 0.075 for i in range(8)]; w = cloth('cw', '#f4f0e6', 0.0014, 0.0003, 0.1, 0.05)
    garment(0, X[0], knit('pk', '#e8b8c8', 0.007), 0.66, 0.20, 0.019, 0.50, seed=1, cuff=cloth('pkc', '#d8a0b2', 0.002, 0.0006)); garment(1, X[1], floral('rose', '#f6ece6', '#c62838', '#3f7a48'), 1.02, 0.19, 0.017, 0.22, flare=0.5, seed=2); garment(2, X[2], w, 0.64, 0.195, 0.015, 0.52, seed=3)
    garment(3, X[3], cloth('lil', '#8a6a9a', 0.003, 0.0008), 0.62, 0.20, 0.020, 0.50, seed=4); garment(4, X[4], stripy('pleat', '#22304c', '#2f4166', 0.012, 'Y'), 0.72, 0.15, 0.019, None, flare=1.2, seed=5, trousers=True); garment(5, X[5], cloth('rc', '#c62828', 0.003, 0.0007, 0.04, 0.16), 0.98, 0.21, 0.024, 0.56, seed=6, cuff=cloth('rcc', '#a81e20', 0.003, 0.0007))
    garment(6, X[6], mat('spot', make=lambda n: dict(col=n.mix('#5a7ab0', '#f4f6fa', n.map(n.voronoi(0.024, rand=0.25), 0.26, 0.22)), gloss=0.08)), 1.00, 0.19, 0.017, 0.24, flare=0.5, seed=7); garment(7, X[7], cloth('mac', '#e0cfa8', 0.002, 0.0003, 0.16, 0.08), 0.94, 0.205, 0.022, 0.55, seed=8, cuff=cloth('macc', '#c8b48a', 0.002, 0.0004))
@thing('tl-hung-mix', **HG)
def hung_mix():
    """a navy suit, a checked shirt, grey trousers over the bar, a white shirt, a bottle-green jumper, a tweed jacket, a denim shirt, a dark overcoat"""
    X = [-0.262 + i * 0.075 for i in range(8)]; chk = mat('chk', make=lambda n: (lambda y, z: dict(col=n.mix(n.mix('#f2eee4', '#c62828', n.mul(n.map(y, 0.6, 0.66), 0.7)), '#2a3a5a', n.mul(n.map(z, 0.6, 0.66), 0.6)), gloss=0.05))(n.wave(0.030, 'Y'), n.wave(0.030, 'Z')))
    garment(0, X[0], cloth('suit', '#2a3a5a', 0.0016, 0.0003, 0.08, 0.10), 0.76, 0.215, 0.023, 0.56, seed=11); garment(1, X[1], chk, 0.70, 0.205, 0.016, 0.54, seed=12); garment(2, X[2], cloth('gt', '#5a5c62', 0.0016, 0.0003, 0.05, 0.1), 0.62, 0.17, 0.020, None, flare=0, seed=13, trousers=True); garment(3, X[3], cloth('ws', '#f4f2ec', 0.0014, 0.0002, 0.1, 0.04), 0.72, 0.205, 0.016, 0.55, seed=14, cuff=cloth('wsc', '#e2e0da', 0.0014, 0.0002))
    garment(4, X[4], knit('bg', '#2e5a36', 0.007), 0.62, 0.21, 0.021, 0.52, seed=15, cuff=cloth('bgc', '#244a2c', 0.002, 0.0006)); garment(5, X[5], tweed('tw', '#8a6a42', '#3a3426'), 0.74, 0.215, 0.024, 0.55, seed=16); garment(6, X[6], cloth('dn', '#6a8ab8', 0.0022, 0.0004, 0.05, 0.16), 0.70, 0.205, 0.017, 0.54, seed=17, cuff=cloth('dnc', '#54729e', 0.002, 0.0004)); garment(7, X[7], cloth('oc', '#3a3a3a', 0.003, 0.0007, 0.04, 0.2), 1.02, 0.22, 0.026, 0.58, seed=18)

def shoe_lo(name, x, side, L, W, wid, hgt, lift, top, heel, m, sole, lin):
    """what the game gets of a shoe: rings round it from the toe to the heel (sole's edge, side, shoulder, middle), the opening sunk where the foot goes in"""
    T = [0.0, 0.05, 0.17, top - 0.05, top + 0.02, 0.72, 0.93, 1.0]; V, F, I = [], [], []
    for t in T:
        w, h, z, y = float(wid(t)), float(hgt(t)), float(lift(t)), -L / 2 + t * L; inn = top < t < 0.97; c = 0.008 * math.sin(t * 3.0) - 0.004; e = 0.7 if t in (0.0, 1.0) else 1
        r = [(-w * 1.05, z - 0.003), (-w * 1.03, z + h * 0.35), (-w * 0.70, z + h * (0.97 if inn else 0.80)), (-w * 0.55, z + 0.014) if inn else (-w * 0.30, z + h * 0.97), (w * 0.55, z + 0.014) if inn else (w * 0.30, z + h * 0.97), (w * 0.70, z + h * (0.97 if inn else 0.80)), (w * 1.03, z + h * 0.35), (w * 1.05, z - 0.003)]
        V += [(x + side * (a + c), y, b) for a, b in r]
    n = 8
    for i in range(len(T) - 1):
        for j in range(n - 1): q = (i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j); F.append(q if side > 0 else q[::-1]); I.append(0)
    k = (len(T) - 1) * n; a, b = tuple(range(n))[::-1], tuple(range(k, k + n)); F += [a, b] if side > 0 else [a[::-1], b[::-1]]; I += [0, 0]
    if heel:
        yc, hh = -L / 2 + 0.88 * L, float(lift(0.88)); s = len(V); w = W * 0.22; V += [(x + a * w, yc + b * w, hh) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(x + a * w * 0.6, yc + 0.01 + b * w * 0.6, 0) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i in range(4): j = (i + 1) % 4; F.append((s + i, s + 4 + i, s + 4 + j, s + j)); I.append(0)
    q = mesh(name + '_lo', V, F, m, 60); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(q.data); b.free(); return q
def shoe(name, x, side, L, W, m, sole, heel=0.0, H=0.075, top=0.55, toe=0.026, shaft=0.0, lace=None, lining=None, ank=0.0, n=70, tris=54, trim=None):
    """one shoe pointing at you: L long, W wide. heel: how high its heel is; top: how far back the opening starts (0..1); shaft: how much higher it goes up the ankle"""
    lin = lining or plain('lining', '#d8c4a4', 0.1); lift = lambda t: heel * step(t, 0.30, 0.85)      # (t: 0 at the toe, 1 at the heel)
    wid = lambda t: W / 2 * np.interp(t, [0, 0.05, 0.14, 0.30, 0.50, 0.72, 0.88, 0.96, 1], [0.30, 0.60, 0.86, 1.0, 0.86, 0.72, 0.74, 0.60, 0.30]); hgt = lambda t: np.interp(t, [0, 0.08, 0.25, 0.42, 0.55, 0.75, 0.92, 1], [toe * 0.75, toe, toe * 1.45, H * 0.72, H * 0.86, H * 0.90, H, H * 0.94]) + shaft * step(t, 0.40, 0.58)
    def fn(P):
        X = (P[:, 0] - x) * side; t = (P[:, 1] + L / 2) / L; z = P[:, 2] - lift(t); bend = 0.008 * np.sin(t * 3.0) - 0.004; X = X - bend; w = wid(np.clip(t, 0, 1)); h = hgt(np.clip(t, 0, 1)); q = np.sqrt((X / np.maximum(w * (1 - 0.30 * np.clip(z / np.maximum(h, 1e-3), 0, 1) ** 2), 0.004)) ** 2.6 * 1 + 0 * z); e = np.maximum(np.maximum((np.abs(X) - w * (1 - 0.32 * np.clip(z / h, 0, 1) ** 2)), (np.abs(t - 0.5) - 0.5) * L), z - h); up = np.maximum(e, 0.006 - z); arch = (np.clip(np.abs(X) / np.maximum(w, 1e-3), 0, 1)) ** 2; up = np.maximum(up, z - h * (1 - 0.35 * arch * (t < top)))
        hole = np.maximum(np.maximum(np.abs(X) - w * 0.62, (top - t) * L), np.maximum((t - 0.955) * L, 0.012 - z)); up = S.cut(0.004, up, hole); line = np.maximum(np.maximum(np.abs(X) - w * 0.70, (top - 0.02 - t) * L), np.maximum(np.maximum((t - 0.97) * L, z - h * 0.55), 0.004 - z))
        so = np.maximum(np.maximum(np.abs(X) - w * 1.05, (np.abs(t - 0.5) - 0.505) * L), np.abs(z - 0.002) - 0.0055)
        out = [up, so, line]
        if heel: hl = np.maximum(np.maximum(np.abs(X) - W * (0.13 + 0.10 * P[:, 2] / heel), np.abs(t - 0.88 - 0.03 * (1 - P[:, 2] / heel)) * L - W * (0.13 + 0.12 * P[:, 2] / heel)), np.maximum(P[:, 2] - lift(t), -P[:, 2])); out[1] = np.minimum(so, hl)
        return out
    o = sdf(name, fn, (x - W * 0.75, -L / 2 - 0.02, -0.002), (x + W * 0.75, L / 2 + 0.02, H + shaft + heel + 0.012), [m, sole, lin], n, k=0.002); light(o, shoe_lo(name, x, side, L, W, wid, hgt, lift, top, heel, m, sole, lin))
    if lace:
        for i in range(4): t = 0.30 + i * 0.075; onto(tube('%sl%d' % (name, i), [(x - W * 0.20, -L / 2 + t * L, float(hgt(t)) - 0.004 + float(lift(t))), (x, -L / 2 + t * L - 0.003, float(hgt(t)) + 0.0025 + float(lift(t))), (x + W * 0.20, -L / 2 + t * L, float(hgt(t)) - 0.004 + float(lift(t)))], 0.0022, lace, side=8, n=4))
    if trim: trim(name, x, side, lambda t: float(hgt(t)) + float(lift(t)), lambda t: -L / 2 + t * L)
    return o
def leather(name, c, gloss=0.55, var=0.25): return mat(name, make=lambda n: (lambda a, b: dict(col=n.ramp(a, [(0.3, dk(c, var)), (0.7, lt(c, 0.08))]), gloss=n.map(a, 0.3, 0.7, gloss * 0.8, gloss), bump=n.bump(b, 0.0003)))(n.noise(0.03, 4, 0.6), n.voronoi(0.002, 'DISTANCE_TO_EDGE')))
SH = dict(tex=192, tris=480, cage=0.006, ao=0.75, view=(-14, 30), **O)
@thing('tl-shoes-nan', **SH)
def shoes_nan():
    """red courts with a bow, tan loafers with a gold bar, black suede ankle boots with a zip"""
    s1 = plain('sole', '#2a1c14', 0.2); rd = leather('red', '#b01c26', 0.75, 0.15); tan = leather('tan', '#a8713e'); bk = leather('blk', '#232325', 0.18, 0.2); go = brass()
    bow = lambda nm, x, sd, z, y: [onto(place(ball('%sb%d' % (nm, s), 0.012, rd, scale=(1.3, 0.8, 0.6), sub=3), (x + s * 0.012, y(0.20), z(0.20) + 0.002), (0, s * 14, 0))) for s in (-1, 1)] + [onto(ball(nm + 'k', 0.0055, rd, (x, y(0.20), z(0.20) + 0.005), sub=2))]
    bar = lambda nm, x, sd, z, y: [onto(tube(nm + 'br', [(x - 0.024, y(0.34), z(0.34) - 0.010), (x, y(0.34), z(0.34) + 0.002), (x + 0.024, y(0.34), z(0.34) - 0.010)], 0.0034, go, side=10, n=5)), onto(tube(nm + 'ap', [(x - 0.024, y(0.42), z(0.42) - 0.014), (x - 0.026, y(0.20), z(0.20) - 0.006), (x, y(0.10), z(0.10) - 0.001), (x + 0.026, y(0.20), z(0.20) - 0.006), (x + 0.024, y(0.42), z(0.42) - 0.014)], 0.0018, tan, side=8, n=8))]
    for sd in (-1, 1):
        shoe('a%d' % sd, -0.27 + sd * 0.046, sd, 0.235, 0.082, rd, s1, 0.050, 0.050, 0.36, 0.022, trim=bow); shoe('b%d' % sd, sd * 0.047, sd, 0.240, 0.086, tan, s1, 0.0, 0.058, 0.44, 0.030, trim=bar); shoe('c%d' % sd, 0.27 + sd * 0.049, sd, 0.240, 0.086, bk, s1, 0.028, 0.085, 0.52, 0.030, 0.055, lining=plain('fleece', '#c8b8a0', 0.05))
@thing('tl-shoes-mix', **SH)
def shoes_mix():
    """brown brogues, white trainers with a navy stripe, black Oxfords"""
    s1 = plain('sole', '#2a1c14', 0.2); br = leather('brown', '#6a3a1a', 0.6); wh = leather('white', '#eceae4', 0.3, 0.06); ru = plain('rubw', '#f2f0ea', 0.25); bk = leather('black', '#1c1c1e', 0.8, 0.1); lb = cloth('lb', '#3a2212', 0.001, 0.0002); lw = cloth('lw', '#f8f8f6', 0.001, 0.0002); lk = cloth('lk', '#0c0c0c', 0.001, 0.0002); nv = plain('nv', '#22386a', 0.3); dot = plain('dot', '#2a140a', 0.1)
    brog = lambda nm, x, sd, z, y: [onto(ball('%sd%d' % (nm, i), 0.0014, dot, (x + math.sin(a) * 0.028, y(0.16) - math.cos(a) * 0.020, z(0.14) - 0.004 - 0.010 * abs(math.sin(a)) ** 2), sub=2)) for i, a in enumerate(np.linspace(-1.3, 1.3, 13))]
    st = lambda nm, x, sd, z, y: [onto(tube('%sst%d%d' % (nm, i, s), [(x + s * 0.0405, y(0.50 + i * 0.07), 0.022), (x + s * 0.036, y(0.56 + i * 0.07), 0.052)], 0.0042, nv, side=8, n=4, flat=0.5)) for i in range(2) for s in (-1, 1)]
    for sd in (-1, 1):
        shoe('a%d' % sd, -0.27 + sd * 0.050, sd, 0.285, 0.096, br, s1, 0.0, 0.070, 0.50, 0.034, lace=lb, trim=brog); shoe('b%d' % sd, sd * 0.051, sd, 0.280, 0.098, wh, ru, 0.0, 0.080, 0.50, 0.036, lace=lw, lining=plain('towel', '#dcdad4', 0.05), trim=st); shoe('c%d' % sd, 0.27 + sd * 0.049, sd, 0.285, 0.094, bk, s1, 0.0, 0.068, 0.50, 0.032, lace=lk)

def pile(name, x, w, d, hs, mats, trims=()):
    """a pile of folded sheets and towels: each with its fold to the front"""
    z = 0
    for i, h in enumerate(hs):
        m = mats[i % len(mats)]; ww, dd = w * (1 - 0.02 * ((i * 7) % 3)), d * (1 - 0.02 * ((i * 5) % 3)); dx = 0.004 * math.sin(i * 2.4)
        o = box('%s%d' % (name, i), (ww, dd, h * 0.99), m, r=h * 0.46, seg=5, lo=0); warp(o, lambda P: P); base._drop(o); LOW[o.name] = 'none'; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.triangulate(b, faces=b.faces); bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > 0.05], cuts=9, use_grid_fill=True); b.to_mesh(o.data); b.free(); shade(o, 70)
        puff(o, lambda P, K: noise(P / (0.10, 0.10, 0.05) * 0.06, 0.06, i * 3 + 1, 2) * 0.0022 - 0.0016 * np.exp(-((P[:, 2] + 0.002 * np.sin(P[:, 0] * 30)) / 0.0012) ** 2) * (np.abs(P[:, 1]) > dd / 2 - h * 0.5)); place(o, (x + dx, 0, z + h / 2), (0, 0, math.sin(i * 1.7) * 1.2)); LOW[o.name] = 'none'
        z += h
    q = box(name + 'lo', (w, d, z - 0.004), mats[0], (x, 0, z / 2), r=0.010, seg=1, lo=1); lo = LOW.pop(q.name); base._drop(q); bpy.data.objects.remove(q); LOW[name + '0'] = lo; _del(lo, [DOWN, BACK], 0.6); return z
LI = dict(tex=128, tris=140, cage=0.014, ao=0.85, view=(-20, 16), **O)
@thing('tl-linen', **LI)
def linen():
    """sheets, pillowcases and a flowery set, tied with a ribbon; and a pile of blankets"""
    w = cloth('w', '#f8f4f0', 0.0014, 0.0002, 0.08, 0.04); l = cloth('l', '#e0cce4', 0.0014, 0.0002, 0.08, 0.05); b = cloth('b', '#cfdff0', 0.0014, 0.0002, 0.08, 0.05); fl = floral('fl', '#f4ece0', '#c8607a', '#7a9a6a', 0.022); c = cloth('c', '#f0dfc4', 0.0014, 0.0003, 0.08, 0.05); st = stripy('st', '#f6f6f4', '#7a9ac8', 0.010); wl = knit('wl', '#c8a8b0', 0.009); w2 = tweed('w2', '#d8d0c0', '#a89c88', 0.006)
    h = pile('a', -0.185, 0.335, 0.275, [0.040, 0.040, 0.034, 0.034, 0.030, 0.030], [w, fl, l, w, b, fl]); h2 = pile('b', 0.185, 0.335, 0.275, [0.054, 0.052, 0.034, 0.036, 0.030], [wl, w2, st, c, w])
    rb = cloth('rb', '#b04a6a', 0.001, 0.0002, 0.3); onto(box('rib', (0.016, 0.280, 0.002), rb, (-0.185, 0, h + 0.0005))); onto(box('ribf', (0.016, 0.002, h), rb, (-0.185, -0.1400, h / 2))); [onto(place(ball('bow%d' % s, 0.017, rb, scale=(1.4, 0.7, 0.35), sub=3), (-0.185 + s * 0.022, -0.06, h + 0.007), (0, s * -12, s * 14))) for s in (-1, 1)]
@thing('tl-towels', tex=128, tris=140, cage=0.014, ao=0.85, view=(-20, 16), **O)
def towels():
    """a pile of bath towels, 0.33 across, 0.24 deep, 0.21 high: cream, pink and blue, a woven band near their folds"""
    mk = lambda nm, c: mat(nm, make=lambda n: (lambda a, z: dict(col=n.ramp(a, [(0.3, dk(c, 0.22)), (0.7, lt(c, 0.06))]), gloss=0.03, bump=n.bump(a, 0.0022)))(n.noise(0.0042, 4, 0.85), None)); a, b, c = mk('ta', '#f4f0e8'), mk('tb', '#e8b8c8'), mk('tc', '#a8c8e0'); hs = [0.054, 0.052, 0.054, 0.050]; pile('t', 0, 0.33, 0.245, hs, [a, c, b, a]); z = 0
    for i, h in enumerate(hs): bd = cloth('bd%d' % i, ['#d8c8a8', '#7aa4c8', '#cc8aa2', '#d8c8a8'][i], 0.001, 0.0002, 0.2); onto(box('band%d' % i, (0.012, 0.2465, h * 0.86), bd, (0.110, 0.0, z + h / 2), r=0.004)); onto(box('band2%d' % i, (0.004, 0.2465, h * 0.86), bd, (0.094, 0.0, z + h / 2), r=0.0018)); z += h

# ================================================================== IN THE SIDEBOARD (its cupboards 0.46 across, 0.42 deep, 0.33 high; its drawers 0.45 x 0.35)
def willow(name, rim=True):
    """blue on white, a border round it: for plates turned on z"""
    return mat(name, make=lambda n: (lambda x, y, z: (lambda r, a, q: dict(col=n.mix(n.mix('#f6f6f2', '#2a4a9a', n.mul(n.mul(n.map(r, 0.70, 0.74), n.map(r, 0.97, 0.94)), n.add(0.45, n.mul(n.map(n.math('SINE', n.mul(a, 22)), -0.1, 0.3), 0.5)))), '#d4af37', n.map(r, 0.975, 0.985)), gloss=0.8))(n.math('DIVIDE', n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))), 0.13), n.math('ARCTAN2', y, x), z))(*n.xyz(n.obj())), texel=1.2)
def plateprof(r, h=0.018): return [(0, 0.003), (r * 0.52, 0.003), (r * 0.54, 0), (r * 0.60, 0), (r * 0.62, 0.004), (r * 0.97, h - 0.002), (r, h), (r * 0.985, h + 0.0015), (r * 0.66, 0.0075), (0, 0.0065)]
@thing('tl-sb-china', tex=192, tris=640, cage=0.004, ao=0.85, view=(-22, 22), **O)
def sb_china():
    """the best china: a pile of dinner plates, side plates and bowls on it, a stack of cups on their saucers, a gravy boat"""
    w = plain('china', '#f6f6f2', 0.8, wear=0.02); bl = plain('blue', '#2a4a9a', 0.7); go = brass('gilt'); sg = 26
    def ring(name, r, z, x, y, c, t=0.0016): return onto(torus(name, r, t, c, (x, y, z), seg=96, side=8))
    # (a pile is one light turned shape, its edges in steps; the plates themselves are baked on to it)
    def pileof(nm, x, y, r, n, gap, z0, h=0.018):
        for i in range(n): onto(place(lathe('%s%d' % (nm, i), plateprof(r, h), w, 96, None), (x, y, z0 + i * gap))); ring('%sb%d' % (nm, i), r * 0.988, z0 + i * gap + h - 0.0002, x, y, bl, 0.0014)
        top = z0 + (n - 1) * gap; ring(nm + 'g', r * 0.68, top + 0.0082, x, y, go, 0.0008); ring(nm + 'g2', r * 0.80, top + 0.0128, x, y, bl, 0.0030)
        P = [(r * 0.58, z0)] + [p for i in range(0, n, 2) for p in ((r * 0.99, z0 + i * gap + h * 0.98),)] + [(r, top + h + 0.0005), (r * 0.66, top + 0.0078), (0, top + 0.0068)]; o = lathe(nm + 'l', P, w, sg, None, 50); place(o, (x, y, 0)); LOW.pop(o.name, None); LOW[nm + '0'] = o; return top + h
    t = pileof('dp', -0.095, 0.045, 0.125, 8, 0.0105, 0.0); pileof('sp', -0.095, 0.045, 0.088, 6, 0.0095, t - 0.008, 0.014)
    for i in range(3):      # (cups in their saucers)
        x, y = [(0.125, 0.095), (0.150, -0.045), (0.060, -0.135)][i]; P = plateprof(0.072, 0.013); o = lathe('sc%d' % i, P, w, 64, None); q = lathe('scl%d' % i, [(0.042, 0), (0.072, 0.014), (0.046, 0.006), (0, 0.006)], w, 14, None, 60); place(light(o, q), (x, y, 0)); ring('scb%d' % i, 0.0712, 0.0130, x, y, bl, 0.0012)
        cp = curve([(0.022, 0.006), (0.024, 0.010), (0.036, 0.028), (0.042, 0.050), (0.044, 0.062)], 5); prof = [(0, 0.006)] + cp + [(r - 0.0022, z) for r, z in cp[::-1]] + [(0, 0.012)]; q = lathe('cpl%d' % i, [(0.022, 0.006), (0.036, 0.028), (0.044, 0.062), (0.041, 0.062), (0.032, 0.026), (0, 0.012)], w, 12, None, 60); o = light(lathe('cp%d' % i, prof, w, 64, None), q); place(o, (x, y, 0)); ring('cpb%d' % i, 0.0438, 0.0612, x, y, go, 0.0008); ring('cpc%d' % i, 0.0428, 0.0540, x, y, bl, 0.0022)
        a = 0.5 + i * 1.3; tube('hd%d' % i, [(x + math.cos(a) * r, y + math.sin(a) * r, z) for r, z in ((0.040, 0.050), (0.060, 0.052), (0.064, 0.036), (0.050, 0.024), (0.036, 0.026))], 0.0030, w, side=10, lo=4, n=6, lon=1)
    # the gravy boat at the back
    x, y = 0.030, 0.155
    def boat(P): X, Y, Z = P[:, 0] - x, P[:, 1] - y, P[:, 2]; k = np.clip(Z / 0.075, 0, 1); wx = 0.045 + 0.030 * k + 0.030 * k * (X > 0) * np.clip(X / 0.08, 0, 1); wy = (0.026 + 0.014 * k) * (1 - 0.55 * np.clip(X / 0.10, 0, 1) ** 1.5); o = oval(X, Y, wx, wy); o = np.maximum(np.maximum(o, 0.012 - Z), Z - 0.078 - 0.014 * np.clip(X / 0.08, -0.3, 1) ** 2); hol = np.maximum(oval(X, Y, wx - 0.005, wy - 0.005), 0.022 - Z); ft = np.maximum(oval(X, Y, 0.036, 0.022), np.abs(Z - 0.007) - 0.007); return np.minimum(S.cut(0.002, o, hol), ft)
    sdf('boat', boat, (x - 0.09, y - 0.05, -0.001), (x + 0.12, y + 0.05, 0.10), w, 90, tris=110); tube('bh', [(x - 0.066, y, 0.070), (x - 0.095, y, 0.078), (x - 0.098, y, 0.050), (x - 0.056, y, 0.030)], 0.0040, w, side=10, lo=4, n=6, lon=1)
@thing('tl-sb-tea', tex=192, tris=640, cage=0.004, ao=0.85, view=(-22, 20), **O)
def sb_tea():
    """the tea things: a flowery teapot, its milk jug and sugar bowl, a pile of pudding bowls, four mugs"""
    fl = floral('tfl', '#f8f2ec', '#d0486a', '#4a8a50', 0.030); w = plain('china', '#f4f0e6', 0.8, wear=0.02); go = brass('gilt'); C = [plain('m%d' % i, c, 0.75, wear=0.02) for i, c in enumerate(('#c62828', '#1e5aa8', '#ffd84a', '#f4f4f4'))]
    pot('tp', [(0, 0), (0.040, 0), (0.042, 0.006), (0.052, 0.014), (0.074, 0.040), (0.078, 0.062), (0.070, 0.088), (0.046, 0.108), (0.040, 0.112), (0, 0.112)], fl, (-0.105, -0.055, 0), seg=72, lo=16, plo=[1, 3, 4, 5, 6, 7]); pot('tl', [(0.044, 0.110), (0.044, 0.115), (0.034, 0.124), (0.012, 0.131), (0.006, 0.134), (0.0105, 0.142), (0.0085, 0.150), (0, 0.152)], fl, (-0.105, -0.055, 0), seg=48, lo=12, plo=[0, 1, 2, 4, 5, 7]); onto(torus('tg', 0.0435, 0.0014, go, (-0.105, -0.055, 0.1125), seg=64, side=8))
    tube('sp', [(-0.170, -0.075, 0.042), (-0.196, -0.085, 0.058), (-0.206, -0.088, 0.086), (-0.222, -0.093, 0.100)], [0.016, 0.0125, 0.0085, 0.0075], fl, side=20, lo=6, n=8, lon=1); tube('th', [(-0.036, -0.034, 0.084), (-0.002, -0.024, 0.092), (0.006, -0.021, 0.062), (-0.014, -0.027, 0.036), (-0.034, -0.034, 0.034)], 0.0062, fl, side=12, lo=5, n=6, lon=1)
    pot('jug', [(0, 0), (0.024, 0), (0.026, 0.005), (0.036, 0.028), (0.034, 0.052), (0.026, 0.068), (0.031, 0.082), (0.0285, 0.082), (0.023, 0.068), (0, 0.060)], fl, (0.060, -0.140, 0), seg=48, lo=11, plo=[1, 3, 4, 5, 6, 8, 9]); tube('jh', [(0.090, -0.140, 0.066), (0.110, -0.140, 0.064), (0.108, -0.140, 0.036), (0.094, -0.140, 0.026)], 0.0036, fl, side=10, lo=4, n=5, lon=1)
    pot('sug', [(0, 0), (0.026, 0), (0.028, 0.005), (0.042, 0.028), (0.042, 0.044), (0.036, 0.054), (0.038, 0.058), (0.012, 0.070), (0.008, 0.078), (0, 0.080)], fl, (0.165, -0.130, 0), seg=48, lo=11, plo=[1, 3, 4, 5, 6, 7, 9])
    for i in range(4): onto(place(lathe('bw%d' % i, [(0, 0.003), (0.034, 0), (0.038, 0.004), (0.066, 0.030), (0.077, 0.050), (0.0745, 0.0505), (0.062, 0.031), (0.032, 0.008), (0, 0.007)], w, 72, None), (0.125, 0.105, i * 0.016))); onto(torus('bg%d' % i, 0.0768, 0.0012, C[0], (0.125, 0.105, i * 0.016 + 0.0480), seg=80, side=8))
    o = lathe('bwl', [(0.036, 0), (0.066, 0.028), (0.078, 0.052), (0.078, 0.099), (0.062, 0.079), (0.032, 0.056), (0, 0.055)], w, 18, None, 50); place(o, (0.125, 0.105, 0)); LOW.pop(o.name, None); LOW['bw0'] = o
    for i, (x, y, z) in enumerate(((-0.165, 0.110, 0), (-0.060, 0.130, 0), (-0.160, 0.112, 0.094), (0.022, 0.030, 0))): pot('mg%d' % i, [(0, 0), (0.034, 0), (0.0365, 0.003), (0.0375, 0.090), (0.0365, 0.092), (0.0345, 0.090), (0.0335, 0.008), (0, 0.007)], C[i], (x, y, z), seg=48, lo=10, plo=[1, 3, 5, 6]); a = [-1.9, -1.2, -1.4, -0.9][i]; tube('mh%d' % i, [(x + math.cos(a) * r, y + math.sin(a) * r, z + h) for r, h in ((0.036, 0.074), (0.062, 0.074), (0.066, 0.046), (0.036, 0.020))], 0.0052, C[i], side=10, lo=4, n=6, lon=1)
@thing('tl-sb-cloths', tex=128, tris=150, cage=0.014, ao=0.85, view=(-20, 18), **O)
def sb_cloths():
    """the Christmas tablecloths, a pile of lace-edged napkins, table mats"""
    tar = mat('tar', make=lambda n: (lambda x, y, z: (lambda a, b, c, d: dict(col=n.mix(n.mix(n.mix('#b01c22', '#1e4a2a', n.mul(a, 0.62)), '#1e4a2a', n.mul(b, 0.62)), '#e8c85a', n.mul(n.math('MAXIMUM', c, d), 0.85)), gloss=0.06))(n.map(n.wave(0.050, 'X'), 0.62, 0.66), n.map(n.wave(0.050, 'Y'), 0.62, 0.66), n.map(n.wave(0.050, 'X'), 0.975, 0.99), n.map(n.wave(0.050, 'Y'), 0.975, 0.99)))(*n.xyz())); w = cloth('w', '#f8f4f0', 0.0014, 0.0002, 0.1, 0.04); g = cloth('g', '#2e6a3e', 0.0014, 0.0003, 0.08); r = cloth('r', '#c62828', 0.0014, 0.0003, 0.08); cr = cloth('cr', '#e8dcc0', 0.0014, 0.0003, 0.08)
    h = pile('a', -0.075, 0.290, 0.300, [0.050, 0.048, 0.036, 0.034], [w, tar, g, tar]); h2 = pile('b', 0.155, 0.150, 0.170, [0.018] * 6, [w, cr, r, w, cr, w]); go = brass()
    for i in range(14): onto(ball('sc%d' % i, 0.0075, w, (0.085 + i * 0.0108, -0.086, h2 - 0.004), (1, 0.6, 0.5), sub=2))
    onto(place(text('n', 'N', 0.05, 0.0006, cloth('em', '#b04a6a', 0.001, 0.0002)), (0.175, -0.03, h2 + 0.0004), (-90, 0, 0)))
def tin(name, x, y, z, r, h, lid, side, lidtop, m_rim, ry=0, lo=16, squash=None):
    pot(name + 's', [(r - 0.002, 0), (r, 0.002), (r, h * 0.70)], side, (x, y, z), (0, 0, ry), seg=80, lo=lo, plo=[0, 2]); pot(name + 'r', [(r + 0.0012, h * 0.70), (r + 0.0026, h * 0.71), (r + 0.0012, h * 0.73)], m_rim, (x, y, z), seg=80, lo=lo, plo=[0, 2]); onto(bpy.data.objects[name + 'r']); pot(name + 'l', [(r + 0.0012, h * 0.70), (r + 0.0012, h - 0.004), (r - 0.002, h), (r - 0.006, h), (r - 0.008, h - 0.0025)], lid, (x, y, z), seg=80, lo=lo, plo=[0, 1, 2, 4]); q = disc(name + 't', r - 0.008, lidtop, (x, y, z + h - 0.0025), ry, lo); return q
def disc(name, r, m, at, ry=0, lo=16):
    n = 64; V = [(math.sin(i / n * TAU) * r, -math.cos(i / n * TAU) * r, 0) for i in range(n)]; o = mesh(name, V, [list(range(n))], m, 40, [(0.5 + p[0] / r / 2, 0.5 + p[1] / r / 2) for p in V]); V2 = [(math.sin(i / lo * TAU) * r, -math.cos(i / lo * TAU) * r, 0) for i in range(lo)]; q = mesh(name + '_l', V2, [list(range(lo))], m, 40, [(0.5 + p[0] / r / 2, 0.5 + p[1] / r / 2) for p in V2]); return place(light(o, q), at, (0, 0, ry))
@thing('tl-sb-tins', tex=192, tris=420, cage=0.004, ao=0.85, view=(-20, 22), **O)
def sb_tins():
    """the biscuit tins: blue butter cookies, tartan shortbread, a red one with a snow scene, cream crackers (one of them's full of buttons and thread: it always is)"""
    B = '#1c3f8f'; go = brass('gold'); t1 = label('bct', 400, 400, f'<rect width="400" height="400" fill="{B}"/><circle cx="200" cy="200" r="186" fill="none" stroke="#e8c860" stroke-width="7"/><circle cx="200" cy="200" r="120" fill="#f4ecd8"/><g fill="#d09a50" stroke="#a06a28" stroke-width="5"><circle cx="165" cy="205" r="42"/><circle cx="235" cy="205" r="42"/><path d="M165 180v50M140 205h50M235 180v50M210 205h50"/></g><g font-family="Playfair Display" font-weight="900" fill="#fff" text-anchor="middle"><text x="200" y="66" font-size="44">BUTTER</text><text x="200" y="366" font-size="44">COOKIES</text></g>', 0.6)
    s1 = label('bcs', 1400, 160, f'<rect width="1400" height="160" fill="{B}"/><rect y="8" width="1400" height="8" fill="#e8c860"/><rect y="144" width="1400" height="8" fill="#e8c860"/>' + ''.join(f'<text x="{x}" y="105" font-family="Playfair Display" font-weight="900" font-size="66" fill="#fff" text-anchor="middle">BUTTER COOKIES</text>' for x in (230, 700, 1170)), 0.6)
    tb = '<rect width="400" height="400" fill="#b01c22"/>' + ''.join(f'<rect x="{i}" width="34" height="400" fill="#1e4a2a" opacity=".6"/><rect y="{i}" width="400" height="34" fill="#1e4a2a" opacity=".6"/><rect x="{i + 14}" width="5" height="400" fill="#e8c85a"/><rect y="{i + 14}" width="400" height="5" fill="#e8c85a"/>' for i in (20, 110, 200, 290, 370))
    t2 = label('sbt', 400, 400, tb + '<rect x="60" y="140" width="280" height="120" rx="10" fill="#f6eed8" stroke="#c9a24a" stroke-width="6"/><text x="200" y="196" font-family="Playfair Display" font-weight="900" font-size="42" text-anchor="middle" fill="#7a1418" textLength="250">SHORTBREAD</text><text x="200" y="238" font-family="Great Vibes" font-size="42" text-anchor="middle" fill="#7a1418">all butter</text>', 0.6); s2 = label('sbs', 400, 400, tb, 0.6)
    t3 = label('sn', 400, 400, '<rect width="400" height="400" fill="#c62828"/><circle cx="200" cy="200" r="150" fill="#8fc0e8"/><path d="M52 240a150 150 0 0 0 296 0q-80-40-150-10t-146 10z" fill="#fff"/><path d="M150 240l30-80 30 80z M170 210l10-60 30 60z" fill="#2a6a3a"/><rect x="225" y="190" width="70" height="55" fill="#a8583a"/><path d="M215 195l45-36 45 36z" fill="#fff"/><rect x="240" y="205" width="16" height="16" fill="#ffe08a"/><circle cx="200" cy="200" r="150" fill="none" stroke="#e8c860" stroke-width="8"/>' + ''.join(f'<circle cx="{(i * 73) % 240 + 80}" cy="{(i * 41) % 120 + 80}" r="5" fill="#fff"/>' for i in range(16)), 0.6); red = plain('redt', '#c62828', 0.6)
    s4 = label('cc', 700, 400, '<rect width="700" height="400" fill="#f4ecd8"/><rect y="0" width="700" height="60" fill="#c8641e"/><rect y="340" width="700" height="60" fill="#c8641e"/>' + ''.join(f'<text x="{x}" y="180" font-family="Oswald" font-weight="700" font-size="82" text-anchor="middle" fill="#8a3a10">CREAM</text><text x="{x}" y="275" font-family="Oswald" font-weight="700" font-size="82" text-anchor="middle" fill="#8a3a10">CRACKERS</text>' for x in (175, 525)), 0.5); cr = plain('crt', '#c8641e', 0.55); bl = plain('blt', B, 0.6)
    tin('a', -0.110, -0.035, 0, 0.102, 0.072, bl, s1, t1, go, 0, 18); tin('b', -0.102, -0.030, 0.072, 0.088, 0.060, red, red, t3, go, 8, 16)
    unseen(box('sb', (0.165, 0.165, 0.062), s2, (0.120, -0.060, 0.031), (0, 0, -8), r=0.004, lo=0), DOWN); unseen(box('sbl', (0.169, 0.169, 0.018), s2, (0.120, -0.060, 0.063), (0, 0, -8), r=0.004, lo=0), DOWN); onto(box('sbt', (0.150, 0.150, 0.001), t2, (0.120, -0.060, 0.0725), (0, 0, -8)))
    tin('d', 0.085, 0.115, 0, 0.052, 0.190, cr, s4, cr, go, 90, 12); pot('kn', [(0.004, 0.187), (0.004, 0.193), (0.010, 0.198), (0.008, 0.204), (0, 0.205)], cr, (0.085, 0.115, 0), lo=7, seg=24)
    tin('e', 0.180, 0.105, 0, 0.040, 0.110, bl, bl, bl, go, 0, 11)

DR = dict(tex=128, tris=240, cage=0.004, ao=0.85, view=(-20, 46), **O)
@thing('tl-dr-candles', **DR)
def dr_candles():
    """red, ivory and gold dinner candles laid in their open box, a pair of brass candlesticks, a box of matches"""
    C = [mat('wax%d' % i, make=lambda n, c=c: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, dk(c, 0.08)), (0.7, lt(c, 0.05))]), gloss=0.4)) for i, c in enumerate(('#c62828', '#f4f0e6', '#d4af37'))]; bx = plain('card', '#e2d6ba', 0.1); wk = plain('wick', '#efe9da', 0.05); br = brass()
    unseen(box('tray', (0.210, 0.270, 0.004), bx, (-0.095, 0, 0.002), r=0), DOWN); [same(box('ts%d' % s, (0.003, 0.270, 0.018), bx, (-0.095 + s * 0.104, 0, 0.009))) for s in (-1, 1)]; [same(box('te%d' % s, (0.210, 0.003, 0.018), bx, (-0.095, s * 0.134, 0.009))) for s in (-1, 1)]
    for i in range(6):
        x = -0.180 + i * 0.034; o = rod('cd%d' % i, 0.0118, 0.0095, 0.225, C[i % 3], (x, 0.118, 0.016), (90, 0, 0), seg=28, lo=6, bevel=0.003); onto(tube('wk%d' % i, [(x, -0.106, 0.016), (x + 0.002, -0.120, 0.018)], 0.0012, wk, side=6, n=2))
    for i in range(2): pot('cs%d' % i, [(0, 0), (0.036, 0), (0.036, 0.004), (0.016, 0.012), (0.008, 0.022), (0.013, 0.034), (0.008, 0.050), (0.0075, 0.080), (0.012, 0.090), (0.020, 0.098), (0.014, 0.108), (0, 0.108)], br, (0.075 + i * 0.085, 0.100 - i * 0.012, 0.036), (90, 0, 14 - i * 26), seg=40, lo=8, plo=[1, 2, 3, 5, 7, 9, 10, 11])
    mt = label('match', 400, 260, '<rect width="400" height="260" fill="#c62828"/><rect x="14" y="14" width="372" height="232" fill="none" stroke="#f6e8a8" stroke-width="8"/><text x="200" y="120" font-family="Oswald" font-weight="700" font-size="76" text-anchor="middle" fill="#f6e8a8">SAFETY</text><text x="200" y="205" font-family="Oswald" font-weight="700" font-size="76" text-anchor="middle" fill="#f6e8a8">MATCHES</text>', 0.2); unseen(box('mb', (0.056, 0.036, 0.015), mt, (0.110, -0.098, 0.0075), (0, 0, 12), r=0.001, lo=0), DOWN)
@thing('tl-dr-cards', **DR)
def dr_cards():
    """two packs of cards (one spread a little), the best napkins in their rings, a box of place cards"""
    def back(c): return f'<rect width="250" height="350" rx="16" fill="#fdfdfb"/><rect x="16" y="16" width="218" height="318" rx="8" fill="{c}"/>' + ''.join(f'<path d="M{20 + i * 30} 20l16 24-16 24-16-24z M{20 + i * 30} 68l16 24-16 24-16-24z M{20 + i * 30} 116l16 24-16 24-16-24z M{20 + i * 30} 164l16 24-16 24-16-24z M{20 + i * 30} 212l16 24-16 24-16-24z M{20 + i * 30} 260l16 24-16 24-16-24z" fill="none" stroke="#fff" stroke-width="4"/>' for i in range(8))
    rb, bb = label('rb', 250, 350, back('#c62828'), 0.45), label('bb', 250, 350, back('#1e3a8a'), 0.45); ed = plain('edge', '#f4f2ea', 0.2); fc = lambda nm, s, c, p: label(nm, 250, 350, f'<rect width="250" height="350" rx="16" fill="#fdfdfb"/><text x="22" y="66" font-family="Liberation Sans" font-weight="bold" font-size="60" fill="{c}">{s}</text><path transform="translate(125 185) scale(1.5)" d="{p}" fill="{c}"/>', 0.45)
    heart = 'M0 40C-50 0-40-40-15-36-4-34 0-24 0-18 0-24 4-34 15-36 40-40 50 0 0 40z'; ah, ks = fc('ah', 'A', '#c62828', heart), fc('ks', 'K', '#1a1a1a', 'M0-42C46-4 40 20 20 20 12 20 6 16 3 10L10 40H-10L-3 10C-6 16-12 20-20 20-40 20-46-4 0-42z')
    for i, (x, m, a) in enumerate(((-0.165, rb, 6), (-0.070, bb, -5))): unseen(box('pk%d' % i, (0.063, 0.089, 0.018), ed, (x, 0.055, 0.009), (0, 0, a), r=0.0006, lo=0), DOWN); onto(box('pt%d' % i, (0.061, 0.087, 0.0006), m, (x, 0.055, 0.0183), (0, 0, a)))
    for i, m in enumerate((bb, ks, ah)): unseen(box('sp%d' % i, (0.063, 0.089, 0.0008), m, (-0.150 + i * 0.030, -0.080 - i * 0.004, 0.002 + i * 0.0016), (0, 0, 16 - i * 17), r=0, lo=0), DOWN, LEFT, RIGHT, FRONT, BACK)
    w = cloth('nap', '#f4f0e6', 0.0014, 0.0003, 0.1, 0.05); sv = chrome('silver')
    for i in range(4): x, y, z = 0.060 + (i % 2) * 0.092, 0.080 - (i // 2) * 0.004, 0.018 + (i // 2) * 0.030; o = rod('np%d' % i, 0.0165, 0.0165, 0.125, w, (x + (i // 2) * 0.02, y + 0.0625, z), (90, 0, 0), seg=40, lo=7, bevel=0.003); puff(o, lambda P, K: noise(P * (1, 0.3, 1), 0.010, i, 2) * 0.0022); R = 0.0178; o2 = tube('nr%d' % i, [(x + (i // 2) * 0.02, y - 0.006, z), (x + (i // 2) * 0.02, y + 0.006, z)], R, sv, side=40, lo=7, n=1, lon=1, caps=False)
    pc = label('plc', 460, 300, '<rect width="460" height="300" fill="#2e5a3a"/><rect x="16" y="16" width="428" height="268" fill="none" stroke="#d4af37" stroke-width="7"/><text x="230" y="140" font-family="Great Vibes" font-size="92" text-anchor="middle" fill="#f4ecd4">Place</text><text x="230" y="228" font-family="Great Vibes" font-size="92" text-anchor="middle" fill="#f4ecd4">Cards</text>', 0.3); unseen(box('pc', (0.110, 0.075, 0.026), pc, (0.115, -0.085, 0.013), (0, 0, -7), r=0.0015, lo=0), DOWN)
@thing('tl-dr-games', **DR)
def dr_games():
    """the board games: a green compendium of games, a red box of dominoes with a few out, dice and counters"""
    g = label('gm', 460, 480, '<rect width="460" height="480" fill="#2a5a2a"/><rect x="18" y="18" width="424" height="444" fill="none" stroke="#f4f0e6" stroke-width="8"/><rect x="50" y="130" width="360" height="300" fill="#f4f0e6"/>' + ''.join(f'<rect x="{70 + (i % 8) * 40}" y="{150 + (i // 8) * 32}" width="40" height="32" fill="{"#1a1a1a" if (i + i // 8) % 2 else "#d8b070"}"/>' for i in range(64)) + '<text x="230" y="96" font-family="Archivo Black" font-size="62" text-anchor="middle" fill="#ffd84a" textLength="370">DRAUGHTS</text>', 0.35)
    r = label('dm', 260, 400, '<rect width="260" height="400" fill="#c62828"/><rect x="14" y="14" width="232" height="372" fill="none" stroke="#f6e8c8" stroke-width="6"/><g transform="translate(130 200) rotate(-90)"><text y="-24" font-family="Archivo Black" font-size="50" text-anchor="middle" fill="#fff" textLength="320">DOMINOES</text><rect x="-90" y="14" width="180" height="80" rx="10" fill="#141414"/><path d="M0 18v72" stroke="#fff" stroke-width="4"/><g fill="#fff"><circle cx="-68" cy="34" r="8"/><circle cx="-22" cy="34" r="8"/><circle cx="-45" cy="54" r="8"/><circle cx="-68" cy="74" r="8"/><circle cx="-22" cy="74" r="8"/><circle cx="30" cy="34" r="8"/><circle cx="60" cy="74" r="8"/></g></g>', 0.35); sd = plain('gsd', '#214a21', 0.3); rs = plain('rsd', '#a01e20', 0.3); bk = plain('dom', '#121214', 0.6); w = plain('pip', '#f8f8f4', 0.5); rd = plain('dice', '#f6f4ee', 0.6)
    unseen(box('bx', (0.225, 0.245, 0.044), sd, (-0.090, 0.010, 0.022), (0, 0, 2), r=0.0015, lo=0), DOWN); onto(box('bt', (0.223, 0.243, 0.0008), g, (-0.090, 0.010, 0.0443), (0, 0, 2))); unseen(box('rx', (0.115, 0.185, 0.034), rs, (0.115, 0.050, 0.017), (0, 0, -4), r=0.0015, lo=0), DOWN); onto(box('rt', (0.113, 0.183, 0.0008), r, (0.115, 0.050, 0.0343), (0, 0, -4)))
    for i, (x, y, a) in enumerate(((0.075, -0.085, 20), (0.130, -0.095, -35), (0.165, -0.075, 70))): unseen(box('d%d' % i, (0.022, 0.044, 0.008), bk, (x, y, 0.004), (0, 0, a), r=0.0012, lo=0), DOWN); [onto(place(ball('p%d%d' % (i, j), 0.0022, w, (px, py, 0.0080), (1, 1, 0.3), sub=2), (x, y, 0), (0, 0, a))) for j, (px, py) in enumerate(((-0.005, 0.014), (0.005, 0.006), (-0.005, -0.006), (0.005, -0.006), (-0.005, -0.015), (0.005, -0.015)))]
    for i, (x, y) in enumerate(((-0.030, -0.145), (0.010, -0.138))): unseen(box('dc%d' % i, (0.014, 0.014, 0.014), rd, (x, y, 0.007), (0, 0, 25 * i + 10), r=0.0018, lo=0), DOWN); [onto(ball('dp%d%d' % (i, j), 0.0014, bk, (x + dx, y + dy, 0.0140), (1, 1, 0.3), sub=2)) for j, (dx, dy) in enumerate(((-0.0035, -0.0035), (0.0035, 0.0035), (0, 0), (-0.0035, 0.0035), (0.0035, -0.0035)))]

# ================================================================== NAN'S ROOM: what's on her shelf and her sill, and her bingo bag
@thing('tl-cube-shelf', tex=128, tris=420, cage=0.005, view=(-26, 14), ao=0.75, **O)
def cube_shelf():
    """a white open cube on the wall (0.275 across, 0.30 high, 0.31 out from the wall, which is at y = 0.143 behind it; z = 0 its middle): a pink jewellery box with its lid up a crack, a candle in a glass, a little china trinket dish"""
    w = painted('cube', '#f8f8f5'); W, H, D, T = 0.275, 0.300, 0.300, 0.018; y0 = 0.143 - D / 2
    for s in (-1, 1): a = unseen(box('sd%d' % s, (T, D, H), w, (s * (W / 2 - T / 2), y0, 0), r=0.0008, lo=0), BACK); coarse(a, lambda c, n: abs(n.x) > 0.7, 0.45); b = unseen(box('tb%d' % s, (W - 2 * T, D, T), w, (0, y0, s * (H / 2 - T / 2)), r=0.0008, lo=0), BACK, LEFT, RIGHT); coarse(b, lambda c, n: abs(n.z) > 0.7, 0.45)
    same(unseen(box('bk', (W - 2 * T, 0.004, H - 2 * T), w, (0, 0.139, 0)), BACK, LEFT, RIGHT, UP, DOWN))
    z = -H / 2 + T; pk = plain('jew', '#e8b8c8', 0.35, wear=0.05); dp = plain('jew2', '#d8a0b4', 0.35); go = brass('gold'); vel = cloth('velv', '#8a2a4a', 0.002, 0.0004); pe = plain('pearl', '#f6f0e8', 0.85)
    x, y = -0.045, -0.045; rot = (0, 0, 8); unseen(box('jb', (0.100, 0.130, 0.055), pk, (x, y, z + 0.0275), rot, r=0.004, lo=0), DOWN); unseen(box('jl', (0.104, 0.134, 0.022), dp, (x, y, z + 0.068), rot, r=0.006, lo=1), DOWN); onto(box('jm', (0.1015, 0.1315, 0.003), go, (x, y, z + 0.0560), rot)); 
    for i, (dx, dz) in enumerate(((-0.03, 0.028), (0, 0.022), (0.03, 0.028))): onto(place(ball('jr%d' % i, 0.0062, dp, scale=(1, 0.35, 1), sub=3), (x + dx * 0.99, y - 0.0665 + dx * 0.14, z + dz), rot))
    pot('cl', [(0, 0), (0.007, 0), (0.007, 0.0035), (0, 0.005)], go, (x + 0.009, y - 0.066, z + 0.052), (90, 0, 8), seg=20, lo=6, plo=[1, 2, 3])
    x, y = 0.062, -0.052; wx = plain('wax', '#f8f0e0', 0.35, wear=0.04); lb = label('cand', 300, 130, '<rect width="300" height="130" fill="#fbf7ee"/><rect x="8" y="8" width="284" height="114" fill="none" stroke="#c9a24a" stroke-width="5"/><text x="150" y="62" font-family="Great Vibes" font-size="52" text-anchor="middle" fill="#8a5a6a">Vanilla</text><text x="150" y="102" font-family="Montserrat" font-size="22" text-anchor="middle" fill="#6a5a4a">&amp; ROSE</text>', 0.3)
    pot('cd', [(0, 0), (0.034, 0), (0.036, 0.003), (0.036, 0.078), (0.034, 0.080), (0.032, 0.076), (0.010, 0.0735), (0, 0.073)], wx, (x, y, z), seg=48, lo=12, plo=[1, 3, 4, 5, 7]); q = lathe('cdl', [(0.0362, 0.020), (0.0364, 0.021), (0.0364, 0.059), (0.0362, 0.060)], None, 60, None); q.data.materials.append(lb); warp(q, lambda P: P); onto(q); l = q.data.uv_layers['src']; [setattr(d, 'uv', ((d.uv[0] - 0.5) * 2.2 + 0.5, d.uv[1])) for d in l.data]; place(q, (x, y, z)); tube('wk', [(x, y, z + 0.073), (x + 0.001, y, z + 0.084)], 0.0012, plain('wick', '#2a2420', 0.05), side=6, lo=3, n=1, lon=1)
    x, y = 0.045, 0.055; pot('dish', [(0, 0), (0.020, 0), (0.022, 0.003), (0.040, 0.014), (0.0385, 0.0155), (0.020, 0.006), (0, 0.005)], plain('ch', '#f4f2ee', 0.8), (x, y, z), seg=40, lo=11, plo=[1, 3, 4, 6]); onto(torus('dg', 0.0393, 0.0012, go, (x, y, z + 0.0150), seg=60, side=8)); [onto(ball('pl%d' % i, 0.0045, pe, (x + math.cos(i * 0.7) * 0.016, y + math.sin(i * 0.7) * 0.014, z + 0.010), sub=2)) for i in range(9)]

def rose(name, at, tilt, r, red, green, seed):
    """a rose, half open: petals wound round one another"""
    parts = []
    for k, (rad, h, n, lean) in enumerate(((0.30, 0.95, 2, 0.05), (0.52, 0.92, 3, 0.18), (0.76, 0.82, 4, 0.42), (1.0, 0.62, 5, 0.85))):
        for i in range(n):
            a0 = i * TAU / n + k * 0.9 + seed; w = TAU / n * 0.66
            def f(U, V, fine, a0=a0, w=w, rad=rad, h=h, lean=lean): a = a0 + (U - 0.5) * 2 * w; e = np.abs(U - 0.5) * 2; v = V * (1 - 0.22 * e ** 3); q = rad * (0.32 + 0.68 * v ** 0.6) + lean * 0.28 * v ** 4; return np.cos(a) * q * r, np.sin(a) * q * r, (v * h * 1.5 - 0.55 - 0.10 * lean * v ** 5) * r
            parts.append(onto(sheet('%sp%d%d' % (name, k, i), f, 2, 1, red, (14, 12))))
    e = light(ball(name + 'core', r * 0.60, red, scale=(1, 1, 1), sub=3), lathe(name + 'core_l', [(r * 0.36, -r * 0.62), (r * 0.86, -r * 0.34), (r * 1.12, r * 0.18), (r * 0.80, r * 0.62), (r * 0.46, r * 0.88), (0, r * 0.66)], red, 9, None, 60))
    for i in range(5): a = i * TAU / 5 + seed; parts.append(onto(place(ball('%ss%d' % (name, i), r * 0.5, green, scale=(1.2, 0.35, 0.12), sub=2), (math.cos(a) * r * 0.5, math.sin(a) * r * 0.5, -r * 0.60), (0, 20, math.degrees(a)))))
    for o in parts + [e]: place(o, at, tilt)
@thing('tl-rose-vase', tex=192, tris=560, cage=0.012, view=(-14, 10), ao=0.7, **O)
def rose_vase():
    """three red roses and their leaves in a cream china vase"""
    cv = mat('cv', make=lambda n: dict(col=n.mix('#f4f0e6', '#d8ccb4', n.mul(n.map(n.voronoi(0.02, 'DISTANCE_TO_EDGE'), 0.03, 0.0), 0.4)), gloss=0.75)); go = brass('gilt'); red = mat('rr', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#a80c1a'), (0.7, '#e4203a')]), gloss=0.12)); gr = mat('lf', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#1e4a22'), (0.7, '#3f7a38')]), gloss=0.25)); st = plain('stem', '#3a6a34', 0.2)
    unseen(pot('v', [(0, 0), (0.030, 0), (0.032, 0.005), (0.026, 0.016), (0.040, 0.055), (0.047, 0.095), (0.042, 0.135), (0.027, 0.170), (0.026, 0.182), (0.036, 0.200), (0.033, 0.200), (0.023, 0.182), (0, 0.176)], cv, seg=64, lo=13, plo=[1, 3, 5, 6, 7, 8, 9, 10, 12]), DOWN); [onto(torus('g%d' % i, r, 0.0014, go, (0, 0, z), seg=64, side=8)) for i, (r, z) in enumerate(((0.0355, 0.1995), (0.0318, 0.0045), (0.0272, 0.176)))]
    R = [((-0.052, -0.012, 0.262), (0, -24, 0), 0.034), ((0.006, -0.022, 0.305), (10, 4, 0), 0.036), ((0.058, 0.004, 0.268), (0, 26, 0), 0.033)]
    for i, (p, t, r) in enumerate(R): tube('st%d' % i, [(p[0] * 0.15, p[1] * 0.2, 0.170), (p[0] * 0.6, p[1] * 0.7, 0.220), (p[0] * 0.93, p[1], p[2] - r * 0.6)], 0.0028, st, side=8, lo=3, n=5, lon=1); rose('r%d' % i, p, t, r, red, gr, i * 1.3)
    L = [(-0.030, -0.020, 0.205, 200, 25), (0.040, -0.020, 0.215, -20, 30), (-0.012, -0.034, 0.215, 262, 20), (0.022, 0.028, 0.222, 60, 40), (-0.030, 0.024, 0.225, 130, 45), (0.012, -0.030, 0.240, -70, 55)]
    for i, (x, y, z, a, e) in enumerate(L):
        def f(U, V, fine): u = U; w = 0.017 * np.sin(np.clip(u, 0, 1) * math.pi) ** 0.8 * (1 - 0.3 * u); q = (V - 0.5) * 2; return u * 0.062, q * w * (1 + (0.10 * np.sin(u * 60) if fine else 0)), -0.030 * u ** 2 + np.abs(q) * 0.006 + (-0.0015 * np.exp(-((np.abs(q) - (u * 6 % 1)) / 0.12) ** 2) if fine else 0)
        place(sheet('lf%d' % i, f, 3, 2, gr, (40, 16)), (x, y, z), (0, -e, a))

@thing('tl-bingo-bag', tex=192, tris=560, cage=0.008, view=(-16, 14), ao=0.75, **O)
def bingo_bag():
    """a blue canvas shopper, a cream patch on its front, two webbing handles, dabbers and a paper bag of mints poking out of the top. 0.34 across, 0.24 high (its body), 0.13 deep"""
    c = '#2a4a8a'; cv = mat('canvas', make=lambda n: (lambda a, b, q: dict(col=n.ramp(n.add(n.mul(n.mul(n.add(a, b), 0.5), 0.6), n.mul(q, 0.4)), [(0.3, dk(c, 0.25)), (0.7, lt(c, 0.12))]), gloss=0.05, bump=n.bump(n.add(a, b), 0.0004)))(n.wave(0.0030, 'X', 0.5), n.wave(0.0030, 'Z', 0.5), n.noise(0.04, 3))); web = cloth('web', '#f0e6d0', 0.0016, 0.0005); st = cloth('stit', '#f0e6d0', 0.001, 0.0002)
    pa = label('patch', 1120, 640, '<rect width="1120" height="640" rx="26" fill="#fffaf0"/><rect x="20" y="20" width="1080" height="600" rx="18" fill="none" stroke="#2a4a8a" stroke-width="7" stroke-dasharray="26 16"/><g font-family="Archivo Black" fill="#2a4a8a" text-anchor="middle"><text x="560" y="180" font-size="124" textLength="960" lengthAdjust="spacingAndGlyphs">NAN\'S BINGO BAG:</text><text x="560" y="330" font-size="106" textLength="980" lengthAdjust="spacingAndGlyphs">DABBERS ×6, MINTS,</text><text x="560" y="455" font-size="106" textLength="760" lengthAdjust="spacingAndGlyphs">A FIVER FOR</text><text x="560" y="575" font-size="106" textLength="700" lengthAdjust="spacingAndGlyphs">THE RAFFLE</text></g>', 0.12, 2.6)
    W, D, H = 0.34, 0.13, 0.24
    def bag(P):
        x, y, z = P.T; k = np.clip(z / H, 0, 1); w = W / 2 * (1 - 0.03 * k) ; d = D / 2 * (1 - 0.28 * k + 0.05 * np.sin(x * 16)) ; q = P.copy(); sag = 0.010 * np.sin(x * 11 + 0.7) * k; f = np.maximum(np.maximum(np.abs(x) - w, np.abs(y) - d), np.abs(z - (H + sag) / 2) - (H + sag) / 2); r = 0.016; e = np.stack([np.maximum(np.abs(x) - w + r, 0), np.maximum(np.abs(y) - d + r, 0)], 1); f = np.maximum(np.linalg.norm(e, axis=1) - r, np.maximum(-z, z - H - sag)); f = f + noise(P * (1, 1, 0.6), 0.055, 5, 3) * 0.010 * step(z, 0.01, 0.06) * (1 - 0.75 * (np.abs(x) < 0.135) * (np.abs(z - 0.115) < 0.08) * (y < 0)); return S.cut(0.003, f, np.maximum(np.maximum(np.abs(x) - w + 0.006, np.abs(y) - d + 0.006), 0.13 - z))
    o = sdf('bag', bag, (-0.19, -0.085, -0.002), (0.19, 0.085, H + 0.02), cv, 150, tris=330); thin(o, 300, DOWN, lim=0.9); py = lambda x, z: skin(bag, x, z, -0.12, 0.0)
    P, Q = [], [];  n = 24; V = [(x, (py(x, z) or -0.05) - 0.0012, z) for z in np.linspace(0.035, 0.195, n + 1) for x in np.linspace(-0.140, 0.140, n + 1)]; F, U = [], []
    for j in range(n):
        for i in range(n): F.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i)); U += [(i / n, j / n), ((i + 1) / n, j / n), ((i + 1) / n, (j + 1) / n), (i / n, (j + 1) / n)]
    onto(mesh('patch', V, F, pa, 180, U)); V2 = [V[0], V[n], V[-1], V[-n - 1]]; same(mesh('patchl', [(x, min(p[1] for p in V) - 0.0004, z) for x, y, z in V2], [(0, 1, 2, 3)], pa, 40, [(0, 0), (1, 0), (1, 1), (0, 1)]))
    onto(tube('hem', [(x, (py(x, 0.222) or -0.05) - 0.0006, 0.222) for x in np.linspace(-0.155, 0.155, 40)], 0.0009, st, side=6, n=1))
    for s in (-1, 1): y = s * 0.049; ribbon('hn%d' % s, [(-0.085, y * 1.10, 0.150), (-0.085, y, 0.245), (-0.070, y * 0.9 + s * 0.006, 0.325), (0, y * 0.6 + s * 0.030, 0.372), (0.070, y * 0.9 + s * 0.006, 0.325), (0.085, y, 0.245), (0.085, y * 1.10, 0.150)], 0.024, web, up=[(1, 0, 0.0), (1, 0, 0), (0.85, 0, 0.5), (0, 0, -1), (-0.85, 0, 0.5), (-1, 0, 0), (-1, 0, 0)][0:0] or [(1, 0, 0), (1, 0, 0), (0.8, 0, -0.6), (0, 0, -1), (-0.8, 0, -0.6), (-1, 0, 0), (-1, 0, 0)], n=8, lon=2, thick=0.003)
    for i, (x, col) in enumerate(((-0.115, '#e0218a'), (-0.070, '#1f9fd8'), (-0.028, '#3aa845'))):      # (the dabbers, their caps up)
        b = plain('db%d' % i, col, 0.5); a = (i - 1) * 7; o = pot('dab%d' % i, [(0.017, 0.10), (0.019, 0.185), (0.019, 0.200), (0.015, 0.206), (0.0145, 0.212), (0.0145, 0.244), (0.012, 0.248), (0, 0.249)], b, (x, 0.010 * (-1) ** i, 0.012), (0, a, 0), seg=36, lo=8, plo=[0, 2, 4, 5, 6, 7])
    mt = label('mint', 300, 300, '<rect width="300" height="300" fill="#f8f8f4"/>' + ''.join(f'<rect x="{i * 40}" width="18" height="300" fill="#2a9a5a"/>' for i in range(8)) + '<circle cx="150" cy="140" r="86" fill="#fff" stroke="#2a9a5a" stroke-width="8"/><text x="150" y="162" font-family="Archivo Black" font-size="58" text-anchor="middle" fill="#1e7a44">MINTS</text>', 0.2); place(box('mnt', (0.078, 0.030, 0.120), mt, r=0.004, lo=0, taper=(1.08, 0.5)), (0.075, 0.0, 0.215), (0, 9, 0))

# ================================================================== THE TWO BATHROOMS
@thing('tl-vanity', tex=96, tris=90, cage=0.004, view=(-24, 14), ao=0.7, **O)
def vanity():
    """a white gloss unit under the basin: 0.66 x 0.495 x 0.806 high, two soft-close drawers, chrome bar handles, a grey plinth"""
    g = plain('gl', '#fafaf8', 0.8, wear=0.015); gr = plain('pl', '#b8babc', 0.4); cr = chrome(); W, D, H = 0.660, 0.495, 0.806
    [same(unseen(box('s%d' % s, (0.018, D - 0.02, H - 0.08), g, (s * (W / 2 - 0.009), 0.01, 0.08 + (H - 0.08) / 2)), BACK, DOWN, UP)) for s in (-1, 1)]; same(unseen(box('pl', (W - 0.06, 0.02, 0.080), gr, (0, -D / 2 + 0.05, 0.040)), BACK, UP, DOWN)); same(unseen(box('in', (W - 0.036, 0.004, H - 0.09), plain('dk', '#77787a', 0.1), (0, -D / 2 + 0.024, 0.08 + (H - 0.09) / 2)), BACK))
    for i, (z, h) in enumerate(((0.258, 0.340), (0.612, 0.352))): unseen(box('f%d' % i, (W - 0.004, 0.019, h), g, (0, -D / 2 + 0.0095, z), r=0.0025, lo=0), BACK); tube('h%d' % i, [(-0.095, -D / 2 - 0.022, z + h / 2 - 0.050), (0.095, -D / 2 - 0.022, z + h / 2 - 0.050)], 0.0055, cr, side=12, lo=4, n=1, lon=1); [onto(rod('p%d%d' % (i, s), 0.004, 0.004, 0.020, cr, (s * 0.080, -D / 2, z + h / 2 - 0.050), (90, 0, 0))) for s in (-1, 1)]
@thing('tl-shaving-mirror', tex=128, tris=260, cage=0.004, view=(-26, 8), ao=0.7, **O)
def shaving_mirror():
    """the magnifying mirror on its jointed arm: the wall's at y = 0.154 behind it, its face round x = z = 0"""
    cr = chrome(texel=1.0); gl = mat('glass', make=lambda n: dict(col=n.ramp(n.xyz()[2], [(0.0, '#aab8c0'), (1.0, '#e8f0f4')]), gloss=0.96, metal=True), texel=1.0); rod('plt', 0.036, 0.034, 0.010, cr, (0, 0.154, -0.030), (90, 0, 0), seg=40, lo=10, bevel=0.002); pot('kn', [(0, 0), (0.012, 0), (0.012, 0.018), (0.009, 0.022), (0, 0.022)], cr, (0, 0.146, -0.030), (90, 0, 0), seg=24, lo=7, plo=[1, 2, 4])
    tube('a1', [(0, 0.126, -0.030), (0.055, 0.075, -0.030)], 0.0055, cr, side=12, lo=5, n=1, lon=1); tube('a2', [(0.055, 0.075, -0.018), (0.000, 0.024, -0.018)], 0.0055, cr, side=12, lo=5, n=1, lon=1); rod('jt', 0.009, 0.009, 0.036, cr, (0.055, 0.075, -0.042), seg=20, lo=6, bevel=0.002)
    pot('rim', [(0, -0.012), (0.060, -0.012), (0.086, -0.008), (0.090, 0.000), (0.086, 0.008), (0.081, 0.009), (0.079, 0.006), (0, 0.004)], cr, (0, 0.004, 0), (90, 0, 0), seg=72, lo=20, plo=[0, 2, 3, 4, 6, 7]); onto(place(disc('gl', 0.079, gl, (0, 0, 0.0062), 0, 40), (0, 0.004, 0), (90, 0, 0)))
@thing('tl-mirror-light', tex=64, tris=70, cage=0.004, view=(-20, -12), ao=0.5, **O)
def mirror_light():
    """the strip light over the mirror: 0.66 long, 0.13 out from the wall (y = 0.066 behind)"""
    cr = chrome(); op = plain('opal', '#fdfcf6', 0.5, wear=0); unseen(box('base', (0.30, 0.018, 0.050), cr, (0, 0.057, 0.0), r=0.004, lo=0), BACK); same(box('arm', (0.050, 0.050, 0.010), cr, (0, 0.028, 0.006))); place(rod('tube', 0.019, 0.019, 0.60, op, (0, 0, -0.30), seg=32, lo=8, bevel=0.004), (0, -0.022, 0.0), (0, 90, 0))
    for s in (-1, 1): place(rod('cap%d' % s, 0.0215, 0.0215, 0.030, cr, seg=32, lo=8, bevel=0.003), (s * 0.315 - 0.015, -0.022, 0), (0, 90, 0))
def bottle(name, x, y, z, r, h, body, lab, cap, pump=True, sq=None, lo=10, ry=0):
    """a pump bottle"""
    pot(name + 'b', [(0, 0), (r * 0.92, 0), (r, r * 0.12), (r, h * 0.80), (r * 0.82, h * 0.90), (r * 0.45, h * 0.96), (r * 0.42, h), (0, h)], body, (x, y, z), seg=56, lo=lo, plo=[1, 2, 3, 4, 6, 7], squash=sq); q = lathe(name + 'l', [(r * 1.004, h * 0.16), (r * 1.010, h * 0.17), (r * 1.010, h * 0.70), (r * 1.004, h * 0.71)], lab, 80, None, 35, None, True, sq); onto(q); [setattr(d, 'uv', ((d.uv[0] - 0.5) * 2.6 + 0.5, d.uv[1])) for d in q.data.uv_layers['src'].data]; place(q, (x, y, z), (0, 0, ry))
    if pump: pot(name + 'c', [(r * 0.46, h - 0.004), (r * 0.46, h + 0.012), (r * 0.18, h + 0.014), (r * 0.18, h + 0.028), (0, h + 0.028)], cap, (x, y, z), seg=28, lo=7, plo=[0, 1, 2, 3]); tube(name + 'n', [(x, y + 0.006, z + h + 0.031), (x, y - 0.012, z + h + 0.031), (x, y - r * 1.25, z + h + 0.024)], [0.0055, 0.0055, 0.0035], cap, side=12, lo=4, n=4, lon=1)
    else: pot(name + 'c', [(r * 0.50, h - 0.004), (r * 0.52, h + 0.020), (r * 0.46, h + 0.024), (0, h + 0.024)], cap, (x, y, z), seg=36, lo=8)
def lab(name, bg, big, small, fg, w=360, h=420, extra='', f='Montserrat', s=64):
    L = big.split('|'); return label(name, w, h, f'<rect width="{w}" height="{h}" fill="{bg}"/>{extra}<g text-anchor="middle" fill="{fg}">' + ''.join(f'<text x="{w / 2}" y="{h * 0.36 + i * s * 1.02}" font-family="{f}" font-weight="900" font-size="{s}">{t}</text>' for i, t in enumerate(L)) + ''.join(f'<text x="{w / 2}" y="{h * 0.40 + len(L) * s * 1.02 + i * 32}" font-family="Montserrat" font-weight="600" font-size="27">{t}</text>' for i, t in enumerate(small.split('|'))) + '</g>', 0.4, 2.4)
@thing('tl-ens-soaps', tex=128, tris=330, cage=0.003, view=(0, 10), ao=0.7, **O)
def ens_soaps():
    """either side of the tap, 0.46 apart: a cream pump of hand wash; a clear blue one of hand gel (z = 0: the basin's top)"""
    w = plain('wp', '#f8f8f6', 0.6); bottle('a', -0.22, 0, 0, 0.030, 0.118, plain('cb', '#f4f0e6', 0.5), lab('hw', '#f8f4ea', 'Hand|Wash', 'ROSE &amp; HONEY', '#a8506a', f='Playfair Display', s=84), w); bottle('b', 0.242, 0, 0, 0.032, 0.122, plain('gb', '#cfe4f0', 0.75), lab('hg', '#e8f4fa', 'HAND|GEL', 'KILLS GERMS|NO RINSING', '#1e6aa8', s=80), w)
@thing('tl-shower-kit', tex=192, tris=950, cage=0.005, view=(-24, 6), ao=0.75, **O)
def shower_kit():
    """on the tiles at the end of the shower (they're at y = 0; z = 0 is a metre up): the square thermostatic valve and its two knobs, the riser rail with its handset, the hose, the soap dish"""
    cr = chrome(texel=1.0); wh = plain('w', '#f2f3f3', 0.5); dkm = plain('dk', '#2a2c2e', 0.3); bl, rd = plain('cold', '#2a6ad8', 0.5), plain('hot', '#d83a2a', 0.5); X = -0.33
    unseen(box('plate', (0.198, 0.010, 0.300), cr, (0, -0.005, 0.15), r=0.004, seg=4, lo=1), BACK)
    for i, z in enumerate((0.05, 0.25)):
        pot('kb%d' % i, [(0, 0), (0.030, 0), (0.030, 0.006), (0.036, 0.008), (0.036, 0.038), (0.033, 0.042), (0, 0.042)], cr, (0, -0.010, z), (90, 0, 0), seg=60, lo=14, plo=[1, 3, 4, 5, 6]); [onto(place(box('kr%d%d' % (i, j), (0.003, 0.030, 0.004), cr, r=0.001), (math.sin(j * TAU / 16) * 0.036, -0.034, z + math.cos(j * TAU / 16) * 0.036), (0, math.degrees(j * TAU / 16), 0))) for j in range(16)]; onto(box('kp%d' % i, (0.004, 0.0014, 0.020), dkm, (0, -0.0525, z + 0.018)))
        for s, m in ((-1, bl), (1, rd)): onto(ball('kd%d%d' % (i, s), 0.0042, m, (s * 0.058, -0.0105, z + 0.030), (1, 0.4, 1), sub=2))
    onto(place(text('tc', '38°', 0.018, 0.0004, dkm), (0.055, -0.0104, 0.245)))
    # the riser rail, its brackets, the slider and the handset
    rod('rail', 0.0105, 0.0105, 0.90, cr, (X, -0.045, 0.05), seg=24, lo=7, bevel=0.001)
    for i, z in enumerate((0.075, 0.925)): rod('br%d' % i, 0.017, 0.015, 0.048, cr, (X, 0, z), (90, 0, 0), seg=28, lo=8, bevel=0.002)
    unseen(box('sld', (0.036, 0.044, 0.050), wh, (X, -0.050, 0.700), r=0.008, seg=4, lo=1)); rod('sk', 0.012, 0.012, 0.018, cr, (X + 0.016, -0.050, 0.700), (0, 90, 0), seg=20, lo=6, bevel=0.002)
    hd = lambda o: place(o, (X, -0.082, 0.690), (28, 0, 0)); hd(pot('hdl', [(0, -0.105), (0.0095, -0.105), (0.0105, -0.095), (0.0125, 0), (0.0135, 0.060), (0.014, 0.075), (0, 0.075)], cr, seg=28, lo=8, plo=[1, 3, 5, 6])); f = lambda o: hd(place(o, (0, -0.012, 0.115), (104, 0, 0)))
    f(pot('head', [(0, -0.022), (0.018, -0.022), (0.040, -0.014), (0.053, -0.002), (0.054, 0.008), (0.051, 0.012), (0, 0.012)], cr, seg=64, lo=16, plo=[1, 2, 3, 4, 5, 6])); f(onto(disc('rose', 0.047, wh, (0, 0, 0.0125), 0, 30)))
    for i in range(37): r = [0, 0.014, 0.027, 0.040][(i > 0) + (i > 6) + (i > 18)]; k = [1, 6, 12, 18][(i > 0) + (i > 6) + (i > 18)]; a = (i - [0, 1, 7, 19][(i > 0) + (i > 6) + (i > 18)]) * TAU / k; f(onto(ball('nz%d' % i, 0.0020, dkm, (math.cos(a) * r, math.sin(a) * r, 0.0130), sub=1)))
    hs = mat('hose', make=lambda n: (lambda w: dict(col=n.ramp(w, [(0.2, '#8a9096'), (0.7, '#dfe3e6')]), gloss=0.7, metal=True, bump=n.bump(w, 0.0008)))(n.wave(0.0050, 'Z')), texel=0.8); tube('hose', [(X, -0.032, 0.600), (X + 0.015, -0.040, 0.520), (X + 0.060, -0.055, 0.300), (X + 0.120, -0.055, 0.080), (X + 0.200, -0.050, -0.010), (X + 0.275, -0.040, 0.000), (X + 0.300, -0.022, 0.040), (X + 0.300, -0.012, 0.062)], 0.0070, hs, side=16, lo=5, n=10, lon=2); rod('elb', 0.017, 0.015, 0.022, cr, (X + 0.300, 0, 0.070), (90, 0, 0), seg=24, lo=7, bevel=0.002)
    o = grid('dish', lambda U, V: (X + np.cos(U * TAU) * 0.062 * V, -0.062 + np.sin(U * TAU) * 0.040 * V, 0.180 + 0.016 * V ** 3), 48, 8, wh, lo=(12, 2), wrap=True); onto(box('soapd', (0.05, 0.03, 0.014), plain('sp', '#f0c8d8', 0.4), (X, -0.066, 0.190), r=0.006)); place(light(ball('sop', 0.020, plain('sp', '#f0c8d8', 0.4), scale=(1.5, 0.9, 0.5), sub=3), ball('sopl', 0.020, plain('sp', '#f0c8d8', 0.4), scale=(1.5, 0.9, 0.5), sub=1, lo=1)), (X + 0.004, -0.070, 0.193), (0, 0, 14))
@thing('tl-shower-tray', tex=96, tris=60, cage=0.006, view=(-20, 40), ao=0.5, **O)
def shower_tray():
    """1.55 x 0.81 x 0.03: white stone resin with a raised edge, a grippy floor and a square chrome waste"""
    W, D = 1.551, 0.814; st = mat('stone', make=lambda n: (lambda a: dict(col=n.ramp(n.noise(0.05, 3), [(0.3, '#dcdcd9'), (0.7, '#ececea')]), gloss=0.3, bump=n.bump(a, 0.0008)))(n.noise(0.008, 4, 0.7))); cr = chrome(); dkm = plain('dk', '#4a4c4e', 0.2)
    unseen(box('tray', (W, D, 0.022), st, (0, 0, 0.011), r=0.003, lo=0), DOWN); [unseen(box('ex%d' % s, (0.028, D, 0.032), st, (s * (W / 2 - 0.014), 0, 0.016), r=0.004, lo=0), DOWN) for s in (-1, 1)]; [unseen(box('ey%d' % s, (W - 0.056, 0.028, 0.032), st, (0, s * (D / 2 - 0.014), 0.016), r=0.004, lo=0), DOWN) for s in (-1, 1)]
    unseen(box('w', (0.120, 0.120, 0.006), cr, (0.45, 0.0, 0.0245), r=0.002, lo=0), DOWN); onto(box('wg', (0.108, 0.108, 0.0015), dkm, (0.45, 0, 0.0272))); onto(box('wt', (0.098, 0.098, 0.003), cr, (0.45, 0, 0.0278), r=0.001))
@thing('tl-niche', tex=192, tris=560, cage=0.004, view=(-24, 8), ao=0.8, **O)
def niche():
    """a tiled shelf box in the shower, 0.55 x 0.32, 0.11 out from the wall (y = 0.055 behind), its front open: two bottles, a razor-blue scrubby, a bar of soap"""
    W, H, D = 0.55, 0.32, 0.110; t = 0.022; y = 0
    tl = mat('tile', make=lambda n: (lambda x, y_, z: (lambda g: dict(col=n.mix(n.ramp(n.noise(0.09, 2), [(0.3, '#e0e0dd'), (0.7, '#efefec')]), '#b4b6b6', g), gloss=n.mix((0.7, 0.7, 0.7), (0.1, 0.1, 0.1), g), bump=n.bump(n.math('SUBTRACT', 1, g), 0.0012)))(n.math('MAXIMUM', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', n.add(x, 10.0), 0.110)), 0.5)), 0.478, 0.486), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', n.add(z, 10.02), 0.080)), 0.5)), 0.472, 0.482))))(*n.xyz())); cr = chrome('trim')
    for s in (-1, 1): same(unseen(box('sd%d' % s, (t, D, H), tl, (s * (W - t) / 2, y, 0)), BACK)); same(unseen(box('tb%d' % s, (W - 2 * t, D, t), tl, (0, y, s * (H - t) / 2)), BACK, LEFT, RIGHT))
    same(unseen(box('bk', (W - 2 * t, 0.004, H - 2 * t), tl, (0, 0.050, 0)), BACK, LEFT, RIGHT, UP, DOWN)); moulding('tr', W, H, [(0.0, 0.0015), (0.003, 0.003), (0.006, 0.0015)], cr, y=-D / 2, lo=[0, 1, 2])
    z = -H / 2 + t; w = plain('wp', '#f8f8f6', 0.6); bottle('a', -0.110, 0.004, z, 0.030, 0.165, plain('bb', '#2a6ab8', 0.6), lab('sh', '#1e4f94', 'FRESH|WAVE', 'SHAMPOO|400 ML', '#ffffff', s=74), w, pump=False, sq=(1.15, 0.85)); bottle('b', 0.012, 0.004, z, 0.028, 0.140, plain('pb', '#f0c8d8', 0.6), lab('co', '#f8dce8', 'Silk|&amp; Rose', 'CONDITIONER', '#a03a6a', f='Playfair Display', s=70), plain('pc', '#c86a90', 0.5), pump=True, sq=(1.15, 0.85))
    sp = plain('soap', '#f4ecd0', 0.4); place(light(ball('so', 0.026, sp, scale=(1.5, 0.95, 0.5), sub=3), ball('sol', 0.026, sp, scale=(1.5, 0.95, 0.5), sub=1, lo=1)), (0.110, -0.006, z + 0.013), (0, 0, -10)); sc = mat('scr', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.3, '#1e7a8a'), (0.7, '#7ad0d8')]), gloss=0.2, bump=n.bump(a, 0.006)))(n.voronoi(0.012))); o = ball('sf', 0.046, sc, (0.196, 0.0, z + 0.044), sub=5, lo=1); puff(o, lambda P, K: noise(P, 0.012, 3, 2) * 0.007)
def hungtowel(w, h, col, rail, y0=0.05, two=True, pile_=0.0040, band='#ffffff'):
    """a towel folded in three over a chrome rail (z = 0: the rail; the wall at y = +y0)"""
    cr = chrome(); m = mat('terry', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.28, dk(col, 0.22)), (0.7, lt(col, 0.06))]), gloss=0.03, bump=n.bump(a, 0.0024)))(n.noise(pile_, 4, 0.85))); b = cloth('band', band, 0.0010, 0.0003, 0.25, 0.06)
    place(rod('rail', 0.0085, 0.0085, rail, cr, (0, 0, -rail / 2), seg=24, lo=6, bevel=0.002), (0, 0, 0), (0, 90, 0)); [rod('br%d' % s, 0.019, 0.013, y0, cr, (s * (rail / 2 - 0.012), y0, 0), (90, 0, 0), seg=28, lo=7, bevel=0.002) for s in (-1, 1)]
    R = 0.018; hb = h * 0.86
    def f(U, V, fine):      # (up the front, over the rail, down behind)
        L = h + math.pi * R + hb; s = V * L; a = np.clip((s - h) / R, 0, math.pi); y = np.where(s < h, -R, np.where(s < h + math.pi * R, -R * np.cos(a), R)); z = np.where(s < h, s - h, np.where(s < h + math.pi * R, R * np.sin(a), -(s - h - math.pi * R))); u = U - 0.5; low = np.clip(-z / h, 0, 1); y = y - (y < 0) * (0.010 * np.sin(u * 9 + 1.1) * low + 0.006 * low); 
        if fine: q = np.stack([U.ravel() * w, 0 * U.ravel(), z.ravel() * 0.35], 1); y = y + (noise(q, 0.06, 4, 2).reshape(U.shape) * 0.007 * low - 0.0035 * (np.exp(-((u - 0.165) / 0.012) ** 2) + np.exp(-((u + 0.17) / 0.012) ** 2))) * np.where(y < 0, 1, 0.5)
        return u * w * (1 + 0.012 * np.sin(z * 14)), y, z
    T = 0.011; L_ = h + math.pi * R + hb; vs = [0, h * 0.5 / L_, h / L_, (h + math.pi * R * 0.5) / L_, (h + math.pi * R) / L_, 1]
    o = sheet('tw', f, 4, vs, m, (150, 240)); s_ = lambda d: (h - d) / L_
    e = lambda U, V, fine, sd: (lambda p, q: (p[0], p[1], p[2]))(f(U * 0 + sd, V, False), 0)
    for i, d in enumerate((h - 0.055, h - 0.075, h - 0.088)):
        v = s_(d) if d <= h else 0; P = []
        for u in np.linspace(0, 1, 60): x, y, z = f(np.array([[u]]), np.array([[(h - d) / L_]]), True); P.append((float(x[0, 0]), float(y[0, 0]) - 0.0012, float(z[0, 0])))
        onto(tube('bd%d' % i, P, [0.007, 0.0026, 0.0026][i], b, side=8, n=1, flat=0.3))
TW = dict(cage=0.010, view=(-22, 10), ao=0.7, **O)
@thing('tl-towel-pink', tex=128, tris=150, **TW)
def towel_pink(): hungtowel(0.330, 0.40, '#f0b8c8', 0.374, 0.045, band='#fbe8ee')
@thing('tl-towel-beige', tex=128, tris=150, **TW)
def towel_beige(): hungtowel(0.495, 0.50, '#e8d8c0', 0.560, 0.055, band='#c8a878')
@thing('tl-ceil-light', tex=64, tris=150, cage=0.004, view=(20, -24), ao=0.4, **O)
def ceil_light():
    """a flush bathroom light's chrome ring (z = 0 the ceiling): its opal dome is the game's own lit lamp, a slice of a ball 0.10 round where it meets the ring"""
    cr = chrome(); unseen(pot('ring', [(0.112, 0), (0.122, 0), (0.125, -0.004), (0.125, -0.018), (0.119, -0.027), (0.108, -0.029), (0.096, -0.027), (0.094, -0.018)], cr, seg=72, lo=20, plo=[1, 2, 3, 4, 5, 6, 7]), UP)
    for i in range(3): a = i * TAU / 3 + 0.4; onto(place(lathe('sc%d' % i, [(0, 0), (0.0045, 0), (0.0045, 0.002), (0, 0.003)], plain('screw', '#8a8e92', 0.5), 16, None), (math.cos(a) * 0.1255, math.sin(a) * 0.1255, -0.011), (0, 90, math.degrees(a))))
@thing('tl-loo-roll', tex=96, tris=190, cage=0.003, view=(-24, 14), ao=0.7, **O)
def loo_roll():
    """a chrome holder on the wall (y = 0.075 behind), a new roll on it, its end hanging down"""
    cr = chrome(); p = mat('tissue', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.3, '#ebe9e4'), (0.7, '#fbfaf7')]), gloss=0.03, bump=n.bump(a, 0.0008)))(n.voronoi(0.007))); cd = plain('tube', '#b89a72', 0.1); rod('pl', 0.024, 0.022, 0.008, cr, (-0.072, 0.075, 0.018), (90, 0, 0), seg=28, lo=8, bevel=0.002); tube('arm', [(-0.072, 0.070, 0.018), (-0.072, 0.012, 0.018), (-0.068, 0, 0.010), (-0.050, 0, 0.0), (0.066, 0, 0)], 0.0055, cr, side=12, lo=5, n=5, lon=1)
    place(lathe('roll', [(0.020, 0), (0.053, 0), (0.0545, 0.002), (0.0545, 0.098), (0.053, 0.100), (0.020, 0.100), (0.020, 0)], p, 64, 14), (-0.050, 0, -0.012), (0, 90, 0)); place(lathe('core', [(0.0198, 0.001), (0.0198, 0.099)], cd, 32, None), (-0.050, 0, -0.012), (0, 90, 0)); onto(bpy.data.objects['core'])
    sheet('end', lambda U, V, f: ((U - 0.5) * 0.098, -0.0552 - 0.004 * (1 - V) ** 2 + (0.0012 * np.sin(V * 40) if f else 0), -0.012 - 0.085 * (1 - V)), 1, 2, p, (20, 40))
@thing('tl-loo-brush', tex=64, tris=120, cage=0.003, view=(-24, 14), ao=0.7, **O)
def loo_brush():
    w = plain('pot', '#f4f4f2', 0.75, wear=0.02); cr = chrome(); unseen(pot('pot', [(0, 0), (0.042, 0), (0.046, 0.004), (0.050, 0.100), (0.047, 0.112), (0.030, 0.122), (0.014, 0.125), (0.014, 0.121)], w, seg=48, lo=12, plo=[1, 2, 3, 4, 6]), DOWN); rod('st', 0.0062, 0.0062, 0.235, cr, (0, 0, 0.122), seg=16, lo=5, bevel=0); pot('kn', [(0.0062, 0.350), (0.011, 0.358), (0.0125, 0.370), (0.009, 0.381), (0, 0.384)], cr, seg=24, lo=7, plo=[0, 2, 4])
@thing('tl-oak-door', tex=128, tris=130, cage=0.006, view=(-20, 8), ao=0.75, **O)
def oak_door():
    """the tall cabinet's doors: oak shaker, a chrome knob. Hinged on the left, nought the middle of its foot, half-way through it"""
    w, h, T = 0.444, 0.772, 0.020; v = wood('okv', '#b08a58', '#d8b888', 'Z', 0.3, 0.014); hz = wood('okh', '#b08a58', '#d8b888', 'X', 0.3, 0.014); p = wood('okp', '#a88250', '#cba878', 'Z', 0.3, 0.018); cr = chrome(); r = 0.066
    same(box('pan', (w - 2 * r + 0.004, 0.010, h - 2 * r + 0.004), p, (0, 0.002, h / 2))); [same(box('st%d' % s, (r, T, h), v, (s * (w - r) / 2, 0, h / 2))) for s in (-1, 1)]; [same(box('ra%d' % s, (w - 2 * r, T, r), hz, (0, 0, h / 2 + s * (h - r) / 2))) for s in (-1, 1)]
    pot('kn', [(0, 0), (0.014, 0), (0.014, 0.002), (0.0065, 0.005), (0.006, 0.014), (0.013, 0.021), (0.0165, 0.028), (0.0145, 0.036), (0, 0.040)], cr, (w / 2 - 0.036, -T / 2, 0.115), (90, 0, 0), seg=36, lo=9, plo=[1, 3, 4, 6, 7, 8])
@thing('tl-oak-cab', tex=128, tris=140, cage=0.006, view=(-24, 10), ao=0.8, **O)
def oak_cab():
    """its carcass, on the end of the bath: 0.495 across, 0.451 deep (back at +y), 1.72 high, shelves at 0.44, 0.86, 1.30"""
    W, D, H = 0.495, 0.451, 1.720; T = 0.018; o_ = wood('ok', '#b08a58', '#d8b888', 'Z', 0.3, 0.014, long=0.06); ox = wood('okx', '#b08a58', '#d8b888', 'X', 0.3, 0.014); i_ = wood('oi', '#d8c49c', '#eadabc', 'X', 0.15, 0.014)
    [same(unseen(box('s%d' % s, (T, D, H), o_, (s * (W - T) / 2, 0, H / 2)), BACK, DOWN)) for s in (-1, 1)]; same(unseen(box('bk', (W - 2 * T, 0.004, H), i_, (0, D / 2 - 0.004, H / 2)), BACK, LEFT, RIGHT, UP, DOWN)); same(box('top', (W + 0.012, D + 0.006, 0.022), ox, (0, 0, H - 0.011))); same(unseen(box('bot', (W - 2 * T, D, 0.018), ox, (0, 0, 0.009)), BACK, DOWN))
    for i, z in enumerate((0.44, 0.86, 1.30)): same(unseen(box('sh%d' % i, (W - 2 * T, D - 0.034, T), i_, (0, 0.012, z)), BACK, LEFT, RIGHT))
    same(box('mid', (W - 2 * T, 0.018, 0.090), ox, (0, -D / 2 + 0.012, 0.860)))
@thing('tl-toiletries-a', tex=192, tris=420, cage=0.003, view=(-18, 16), ao=0.8, **O)
def toiletries_a():
    """on a shelf 0.42 across: loo rolls, talc, a box of plasters, cotton wool"""
    p = plain('tis', '#f6f5f1', 0.05, wear=0.05); cd = plain('tube', '#a88860', 0.1); f = 0
    for i, (x, y, z) in enumerate(((-0.140, 0.050, 0), (-0.140, -0.065, 0), (-0.140, -0.008, 0.101))): place(light(lathe('r%d' % i, [(0, 0.09), (0.020, 0.09), (0.020, 0.100), (0.052, 0.100), (0.054, 0.097), (0.054, 0.003), (0.052, 0), (0, 0)][::-1], p, 56, None), lathe('rl%d' % i, [(0.054, 0), (0.054, 0.100), (0.020, 0.100), (0, 0.092)], p, 14, None, 50)), (x, y, z)); onto(place(lathe('rc%d' % i, [(0, 0.0905), (0.0195, 0.0905), (0.0195, 0.0995)], cd, 32, None), (x, y, z)))
    bottle('t', -0.030, -0.040, 0, 0.026, 0.150, plain('tc', '#f4f4f0', 0.4), lab('tl', '#f4f4f0', 'TALC', 'LILY OF|THE VALLEY', '#3a7a5a', extra='<circle cx="180" cy="70" r="34" fill="#a8d0b0"/><circle cx="150" cy="86" r="16" fill="#fff"/>', s=96), plain('tcap', '#3a7a5a', 0.4), pump=False, sq=(1.3, 0.8)); bottle('m', 0.040, 0.050, 0, 0.034, 0.170, plain('mw', '#3aa8a0', 0.75), lab('mwl', '#1e6a78', 'MINT|WASH', 'MOUTHWASH', '#ffffff', s=78), plain('mwc', '#f2f2ee', 0.4), pump=False, sq=(1.2, 0.8))
    pb = label('pla', 360, 240, '<rect width="360" height="240" fill="#f2f6fa"/><rect width="360" height="64" fill="#1e5aa8"/><text x="180" y="47" font-family="Montserrat" font-weight="900" font-size="42" text-anchor="middle" fill="#fff">PLASTERS</text><g transform="rotate(-18 180 150)"><rect x="70" y="118" width="220" height="64" rx="32" fill="#e8b890"/><rect x="140" y="118" width="80" height="64" fill="#f4d4b4"/></g>', 0.3); unseen(box('pb', (0.100, 0.045, 0.068), pb, (0.112, -0.070, 0.034), (0, 0, -8), r=0.001, lo=0), DOWN)
    cw = mat('cw', make=lambda n: (lambda a: dict(col=n.ramp(a, [(0.3, '#e4e4e4'), (0.7, '#fcfcfc')]), gloss=0.02, bump=n.bump(a, 0.006)))(n.voronoi(0.022))); o = pot('cw', [(0, 0), (0.044, 0), (0.048, 0.006), (0.048, 0.110), (0.042, 0.118), (0, 0.120)], cw, (0.150, 0.045, 0), seg=48, lo=11, plo=[1, 3, 4, 5]); pk = plain('cwr', '#e08aa8', 0.4); onto(torus('cwb', 0.046, 0.004, pk, (0.150, 0.045, 0.112), seg=48, side=8))
@thing('tl-toiletries-b', tex=192, tris=460, cage=0.003, view=(-18, 16), ao=0.8, **O)
def toiletries_b():
    """on a shelf 0.42 across: shampoo, bubble bath, body lotion, a tube of toothpaste in its box, sun cream, a spare soap"""
    w = plain('wc', '#f6f6f2', 0.4); k = plain('kc', '#2a2a2a', 0.4); bottle('a', -0.160, -0.030, 0, 0.028, 0.165, plain('a', '#f4f4f0', 0.5), lab('al', '#f8f8f4', 'Shine', 'SHAMPOO|EVERY DAY', '#7a5aa0', f='Lobster', s=96), k, False, (1.2, 0.8)); bottle('b', -0.082, 0.020, 0, 0.034, 0.185, plain('b', '#2a6ab8', 0.6), lab('bl', '#1e4f94', 'BUBBLE|BATH', 'SEA MINERALS', '#ffffff', extra=''.join(f'<circle cx="{(i * 67) % 320 + 20}" cy="{(i * 37) % 90 + 14}" r="{10 + i % 3 * 6}" fill="none" stroke="#9ac8f0" stroke-width="5"/>' for i in range(9)), s=74), w, False, (1.15, 0.85))
    bottle('c', 0.002, -0.030, 0, 0.028, 0.140, plain('c', '#f0c8d8', 0.55), lab('cl', '#f8e0ea', 'Body|Lotion', 'ROSE', '#a03a6a', f='Playfair Display', s=72), w, True, (1.15, 0.85)); bottle('d', 0.078, 0.025, 0, 0.030, 0.150, plain('d', '#ff8a1a', 0.55), lab('dl', '#ffb03a', 'SUN|50', 'FAMILY SUN CREAM', '#8a2a0a', extra='<circle cx="180" cy="52" r="36" fill="#fff2a8"/>', s=84), w, False, (1.2, 0.75))
    tp = label('tp', 560, 140, '<rect width="560" height="140" fill="#fff"/><path d="M0 0h560v50q-280 60-560 0z" fill="#d8202a"/><path d="M0 140h560v-30q-280 40-560 0z" fill="#1e5aa8"/><text x="280" y="100" font-family="Montserrat" font-weight="900" font-size="56" text-anchor="middle" fill="#1e3a7a">TOOTHPASTE</text>', 0.4); unseen(box('tp', (0.170, 0.038, 0.042), tp, (0.110, -0.085, 0.021), (0, 0, 7), r=0.0015, lo=0), DOWN); sp = lab('sol', '#2e7d32', 'PINE', 'SOAP', '#f4ecc8', 360, 220, s=88); unseen(box('so', (0.090, 0.056, 0.030), sp, (0.160, 0.035, 0.015), (0, 0, -12), r=0.004, lo=0), DOWN); unseen(box('so2', (0.090, 0.056, 0.030), sp, (0.158, 0.036, 0.0455), (0, 0, 4), r=0.004, lo=0), DOWN)
@thing('tl-bath-mirror', tex=128, tris=420, cage=0.004, view=(-20, 8), ao=0.7, **O)
def bath_mirror():
    """the bathroom mirror's slim chrome frame (0.55 x 0.64; its glass is the game's), and 0.32 below its middle a glass shelf on two chrome brackets with the toothbrush mug on it. The wall's at y = 0"""
    cr = chrome(); moulding('fr', 0.550, 0.640, [(0, 0), (0, 0.020), (0.003, 0.023), (0.013, 0.023), (0.018, 0.018), (0.020, 0.014)], cr, lo=[0, 1, 3, 5]); sg = plain('shelf', '#e2efec', 0.85, wear=0.02); eg = plain('edge', '#8ac4b4', 0.8); z = -0.320; unseen(box('sh', (0.484, 0.110, 0.008), sg, (0, -0.058, z), r=0.001, lo=0)); onto(box('se', (0.4845, 0.001, 0.006), eg, (0, -0.1131, z)))
    for s in (-1, 1): rod('bk%d' % s, 0.014, 0.012, 0.024, cr, (s * 0.19, 0, z - 0.004), (90, 0, 0), seg=24, lo=7, bevel=0.002)
    m = plain('mug', '#f4f4f0', 0.75, wear=0.02); bl = plain('mb', '#2a6ab8', 0.7); x, y = 0.150, -0.060; pot('mug', [(0, 0), (0.030, 0), (0.033, 0.003), (0.037, 0.090), (0.035, 0.092), (0.0335, 0.089), (0.030, 0.008), (0, 0.008)], m, (x, y, z + 0.004), seg=48, lo=11, plo=[1, 3, 5, 6]); [onto(torus('mr%d' % i, 0.0350 + i * 0.0006, 0.0016, bl, (x, y, z + 0.060 + i * 0.012), seg=48, side=8)) for i in range(2)]
    for i, (c, a, b) in enumerate((('#d8302a', 13, -5), ('#2a9a5a', -12, 4), ('#e8a020', 3, 13))):
        hc = plain('hc%d' % i, c, 0.5); br = mat('brs%d' % i, make=lambda n: (lambda w: dict(col=n.ramp(w, [(0.3, '#c8d8e8'), (0.7, '#ffffff')]), gloss=0.1, bump=n.bump(w, 0.001)))(n.wave(0.0035, 'Z'))); g = lambda o: place(o, (x, y, z + 0.014), (b, a, i * 50)); g(tube('tb%d' % i, [(0, 0, 0), (0, 0, 0.09), (0, 0.001, 0.135), (0, 0, 0.170)], [0.0050, 0.0055, 0.0032, 0.0042], hc, side=12, lo=4, n=4, lon=1)); g(same(box('bs%d' % i, (0.0095, 0.012, 0.026), br, (0, -0.0080, 0.158))))
    pt = label('pst', 500, 160, '<rect width="500" height="160" fill="#fff"/><path d="M0 0h500v52q-250 60-500 0z" fill="#d8202a"/><text x="250" y="120" font-family="Montserrat" font-weight="900" font-size="58" text-anchor="middle" fill="#1e3a7a">MINT FRESH</text>', 0.45); sheet('pst', lambda U, V, f: (-0.150 + U * 0.150, -0.062 - np.cos(V * math.pi) * 0.020 * 1 + 0 * U, z + 0.005 + np.sin(V * math.pi) * (0.026 * (1 - U) ** 0.6 * 0.5 + 0.004) * 1.4), 3, 4, pt, (40, 24)); rod('pcap', 0.0105, 0.0105, 0.022, plain('pc', '#f6f6f2', 0.5), (0.002, -0.062, z + 0.0135), (0, 90, 0), seg=24, lo=7, bevel=0.002)

# ================================================================== GRANDAD'S OFFICE (Robert Cook's: everything just as he left it)
@thing('tl-bookcase', tex=128, tris=170, cage=0.006, view=(-26, 10), ao=0.85, **O)
def bookcase():
    """1.10 across, 0.374 deep (its back at +y), 1.80 high: dark oak, a moulded top, five shelves on brass studs, a plinth"""
    W, D, H = 1.10, 0.374, 1.80; T = 0.022; v = wood('dv', '#5c3a20', '#8c6240', 'Z', 0.35, 0.014, long=0.06); x_ = wood('dx', '#5c3a20', '#8c6240', 'X', 0.35, 0.014, long=0.06); bk = wood('db', '#4e3018', '#6e4a2c', 'Z', 0.2, 0.02, long=0.06)
    [same(unseen(box('s%d' % s, (T, D, H - 0.02), v, (s * (W - T) / 2, 0, (H - 0.02) / 2)), BACK, DOWN, UP)) for s in (-1, 1)]; same(unseen(box('bk', (W - 2 * T, 0.006, H - 0.04), bk, (0, D / 2 - 0.004, H / 2)), BACK, LEFT, RIGHT, UP, DOWN))
    unseen(box('top', (W + 0.030, D + 0.016, 0.024), x_, (0, -0.007, H - 0.008), r=0.007, seg=4, lo=1), BACK); unseen(box('cor', (W + 0.012, D + 0.006, 0.020), x_, (0, -0.002, H - 0.030), r=0.006, seg=4, lo=0), BACK, UP)
    for i in range(5): same(unseen(box('sh%d' % i, (W - 2 * T, D - 0.022, 0.025), x_, (0, 0.005, 0.05 + i * 0.36)), BACK, LEFT, RIGHT)); [onto(ball('br%d%d%d' % (i, s, j), 0.004, brass(), (s * (W / 2 - T - 0.001), -0.12 + j * 0.24, 0.05 + i * 0.36 - 0.017), sub=2)) for s in (-1, 1) for j in (0, 1)]
    same(unseen(box('pl', (W - 2 * T, 0.018, 0.040), x_, (0, -D / 2 + 0.020, 0.020)), BACK, DOWN, LEFT, RIGHT))

def spine(name, w, h, c, title, author='', style=0, fg='#e8c860'):
    """a book's back: w x h metres, its title running down it (or across, for a fat one)"""
    W, H = max(60, int(w * 4000)), int(h * 4000); wide = w > 0.048; L = title.split('|'); o = f'<rect width="{W}" height="{H}" fill="{c}"/>'
    if style == 0: o += ''.join(f'<rect y="{y}" width="{W}" height="9" fill="{fg}"/>' for y in (50, 74, H - 90, H - 66))      # (gilt bands)
    elif style == 1: o += f'<rect y="{int(H * 0.12)}" width="{W}" height="{int(H * 0.52)}" fill="{fg}"/>'      # (a pale panel)
    elif style == 2: o += f'<rect width="{W}" height="{int(H * 0.16)}" fill="{fg}"/><rect y="{int(H * 0.88)}" width="{W}" height="{int(H * 0.12)}" fill="{fg}"/>'
    t = c if style == 1 else fg if style == 0 else '#ffffff'; f = ['Libre Baskerville', 'Oswald', 'Montserrat'][style]
    if wide: s = int(W * 0.23); o += ''.join(f'<text x="{W / 2}" y="{int(H * 0.27) + i * s * 1.1}" font-family="{f}" font-weight="700" font-size="{s}" text-anchor="middle" fill="{t}" textLength="{int(W * (0.86 if len(q) > 5 else 0.6))}" lengthAdjust="spacingAndGlyphs">{q}</text>' for i, q in enumerate(L)) + f'<text x="{W / 2}" y="{H - 110}" font-family="{f}" font-size="{int(W * 0.12)}" text-anchor="middle" fill="{fg if style != 1 else t}">{author}</text>'
    else: q = ' '.join(L); s = int(min(W * 0.62, H * 0.62 / max(6, len(q)) * 1.9)); o += f'<text transform="translate({W / 2 + s * 0.35} {int(H * (0.14 if style == 1 else 0.19))}) rotate(90)" font-family="{f}" font-weight="700" font-size="{s}" fill="{t}" textLength="{int(H * (0.48 if style == 1 else 0.60))}" lengthAdjust="spacingAndGlyphs">{q}</text>'
    return label(name, W, H, o, [0.45, 0.25, 0.5][style], 2.4)
def books(L, seed, across=1.040):
    """a row of them, backs to you (y = -0.121): (title, thick, high, colour, style, second colour[, author]); 'gap': leaning on the next; 'flat': a pile lying down"""
    g = np.random.default_rng(seed); pg = mat('pages', make=lambda n: (lambda w: dict(col=n.ramp(w, [(0.3, '#cdbd98'), (0.7, '#efe4c8')]), gloss=0.05, bump=n.bump(w, 0.0004)))(n.wave(0.0016, 'X')), texel=0.45); x = -across / 2; tot = sum(b[1] for b in L); sp = (across - tot) / len(L)
    for i, b in enumerate(L):
        t, w, h, c, st, fg = b[:6]; d = 0.150 + 0.06 * (h - 0.2) / 0.08 + g.uniform(-0.008, 0.008); y0 = -0.118 + g.uniform(0, 0.012); lean = 0; cx = x + w / 2 + sp / 2; x += w + sp; cv = plain('cv%d' % i, c, [0.35, 0.15, 0.45][st], 0.45, 0.1); sm = spine('b%d_%d' % (seed, i), w, h, c, t, b[6] if len(b) > 6 else '', st, fg)
        m = 5; V, F, U = [], [], []      # (its back, rounded)
        for a in range(m + 1):
            for z in (0, h): u = a / m; V.append((cx - w / 2 + u * w, y0 - 0.0065 * math.sin(u * math.pi) - 0.0005, z))
        for a in range(m): k = a * 2; F.append((k, k + 2, k + 3, k + 1)); U += [(a / m, 0), ((a + 1) / m, 0), ((a + 1) / m, 1), (a / m, 1)]
        same(mesh('sp%d' % i, V, F, sm, 70, U)); 
        for s in (-1, 1): same(mesh('bd%d%d' % (i, s), [(cx + s * w / 2, y0, 0), (cx + s * w / 2, y0 + d, 0), (cx + s * w / 2, y0 + d, h), (cx + s * w / 2, y0, h)], [(0, 1, 2, 3)[::s]], cv, None, [(0, 0)] * 4))
        same(mesh('pg%d' % i, [(cx - w / 2 + 0.002, y0, h - 0.005), (cx + w / 2 - 0.002, y0, h - 0.005), (cx + w / 2 - 0.002, y0 + d, h - 0.005), (cx - w / 2 + 0.002, y0 + d, h - 0.005)], [(0, 1, 2, 3)], pg, None, [(0, 0)] * 4))
BL_, RD_, GN, CR_, BN, BK = '#1e3a6a', '#8a1a1a', '#2a5a2a', '#e8d8b0', '#5a3a1a', '#1a1a1a'; GD = '#e8c860'
BO = dict(tris=280, cage=0.004, view=(-16, 14), ao=0.85, **O)
@thing('tl-books-a', tex=256, **BO)
def books_a():
    W = lambda y: ('WISDEN|CRICKETERS\'|ALMANACK|%d' % y, 0.066, 0.225, '#e8b820', 0, '#3a2410'); books([('ATLAS|OF|BRITAIN', 0.082, 0.302, BL_, 0, GD, 'MAPS'), ('ESSEX COAST WALKS', 0.030, 0.240, GN, 2, '#f0e6c8'), W(1966), W(1977), W(1981), ('DIY|MANUAL|1978', 0.092, 0.290, RD_, 1, '#f4e6c0'), ('KNOTS & SPLICES', 0.034, 0.222, BN, 0, GD), ('THE AA|BOOK|OF THE|ROAD', 0.088, 0.296, '#e8c020', 2, BK), ('MATCH OF THE DAY', 0.040, 0.262, BK, 2, '#d8302a'), ('SEA FISHING', 0.044, 0.250, BL_, 1, CR_), ('GARDEN|BIRDS', 0.058, 0.270, GN, 1, '#f4ecd0'), ('CANVEY ISLAND THEN AND NOW', 0.036, 0.255, CR_, 0, BN), ('ENGLISH|DICTIONARY', 0.078, 0.285, BK, 0, GD), ('CROSSWORDS', 0.036, 0.230, RD_, 2, '#f8f4e6'), ('BRITAIN BY RAIL', 0.042, 0.275, BL_, 2, '#d8b84a')], 3)
@thing('tl-books-b', tex=192, **BO)
def books_b():
    E = lambda n: ('ENCYCLO|PAEDIA|%s' % n, 0.064, 0.280, '#5a1a1c', 0, GD); books([E('I'), E('II'), E('III'), E('IV'), E('V'), E('VI'), ('ROSES', 0.044, 0.250, GN, 1, '#f4ecd0'), ('THE KITCHEN|GARDEN', 0.056, 0.262, GN, 2, '#f0e6c8'), ('JAZZ ON RECORD', 0.040, 0.240, BK, 0, GD), ('CHESS OPENINGS', 0.034, 0.222, CR_, 0, BN), ('GREAT|STEAM|ENGINES', 0.076, 0.298, BL_, 0, GD), ('SPITFIRE', 0.046, 0.285, BL_, 2, CR_), ('PUB QUIZ', 0.038, 0.226, RD_, 2, '#f8f4e6'), ('SHORT WAVE RADIO', 0.036, 0.236, BN, 1, CR_), ('THE GOOD|BEER|GUIDE', 0.058, 0.232, '#b8741a', 0, '#2a1a08'), ('HOME WINEMAKING', 0.036, 0.228, RD_, 1, CR_)], 5)
@thing('tl-books-c', tex=192, **BO)
def books_c():
    H = lambda c, t: (t, 0.050, 0.275, c, 1, '#f6f2e6'); books([H(BL_, 'FORD|ESCORT|MANUAL'), H(RD_, 'AUSTIN|METRO|MANUAL'), H(GN, 'VAUXHALL|ASTRA|MANUAL'), ('PAUL\'S SHED PLANS', 0.030, 0.225, CR_, 0, BN), ('PRACTICAL|WOOD|WORK', 0.074, 0.286, BN, 0, GD), ('PRACTICAL|HOME|WIRING', 0.066, 0.262, BK, 2, '#d8302a'), ('CONCRETE AND BRICK', 0.040, 0.248, RD_, 0, GD), ('GATES AND FENCES', 0.036, 0.262, GN, 0, GD), ('TREASURE|ISLAND', 0.052, 0.220, BL_, 0, GD), ('A CHRISTMAS CAROL', 0.034, 0.214, RD_, 0, GD), ('THE|THREE|MUSKETEERS', 0.062, 0.228, BN, 0, GD), ('KIDNAPPED', 0.040, 0.222, GN, 0, GD), ('TIDE TABLES 1984', 0.026, 0.218, CR_, 0, BL_), ('WORLD|CUP|1966', 0.070, 0.292, '#c8102e', 2, '#f8f4e6'), ('TIDE TABLES 1985', 0.026, 0.218, CR_, 0, BL_), ('NAN\'S RECIPES', 0.044, 0.240, '#d8a0b0', 1, '#fff6f0'), ('THE BIG|BOOK OF|JOKES', 0.066, 0.256, '#e8a020', 1, '#fff6e0')], 7)
@thing('tl-books-d', tex=192, **BO)
def books_d():
    A = lambda t, c, fg: (t, 0.072, 0.300, c, 0, fg); books([A('PHOTO|ALBUM|1958-65', RD_, GD), A('PHOTO|ALBUM|1966-75', BL_, GD), A('PHOTO|ALBUM|1976-89', GN, GD), A('PHOTO|ALBUM|GRAND|CHILDREN', BN, GD), ('SANDY BAY 1988', 0.036, 0.262, CR_, 0, BL_), ('STAMPS|A TO M', 0.060, 0.290, BK, 0, GD), ('STAMPS|N TO Z', 0.060, 0.290, BK, 0, GD), ('ROAD MAPS', 0.040, 0.270, GN, 2, '#f0e6c8'), ('MAPS OF|KENT AND|ESSEX', 0.064, 0.282, BL_, 1, CR_), ('TOPSOIL AND TURF', 0.036, 0.240, BN, 1, CR_), ('RECEIPTS|(KEEP)', 0.074, 0.296, CR_, 0, '#7a1a1a'), ('RECEIPTS|(OLDER)', 0.074, 0.296, CR_, 0, '#7a1a1a'), ('HOW TO RELAX', 0.038, 0.226, '#2a6a8a', 2, '#f4f0e6'), ('THE HOLY|BIBLE', 0.056, 0.222, BK, 0, GD)], 9)

@thing('tl-filing', tex=128, tris=330, cage=0.005, view=(-28, 16), ao=0.8, **O)
def filing():
    """a grey steel filing cabinet, 0.55 across, 0.506 deep (its front at -y), 1.00 high: three drawers, their handles, card holders and a lock"""
    W, D, H = 0.55, 0.506, 1.00; c = '#8f9195'; g = mat('steel', make=lambda n: (lambda a, b: dict(col=n.mix(n.ramp(a, [(0.3, dk(c, 0.07)), (0.7, lt(c, 0.05))]), '#6a5a4a', n.mul(n.map(b, 0.70, 0.78), 0.5)), gloss=0.38, bump=n.bump(b, 0.0002)))(n.noise(0.09, 3), n.noise(0.02, 5, 0.7))); g2 = plain('face', '#9ea0a4', 0.42); cr = chrome(); dkm = plain('dk', '#2a2b2d', 0.1)
    unseen(box('body', (W, D - 0.02, H), g, (0, 0.010, H / 2), r=0.004, lo=0), BACK, DOWN)
    for i, t in enumerate(('Q – Z', 'H – P', 'A – G')):
        z = 0.185 + i * 0.315; unseen(box('dr%d' % i, (W - 0.034, 0.020, 0.292), g2, (0, -D / 2 + 0.008, z), r=0.004, seg=4, lo=1), BACK); onto(box('gp%d' % i, (W - 0.024, 0.002, 0.302), dkm, (0, -D / 2 + 0.0185, z))); cd = label('c%d' % i, 300, 120, f'<rect width="300" height="120" fill="#f4ecd4"/><text x="150" y="82" font-family="Libre Baskerville" font-weight="700" font-size="58" text-anchor="middle" fill="#2a2a4a">{t}</text>', 0.1)
        tube('hd%d' % i, [(-0.075, -D / 2 - 0.002, z + 0.030), (-0.070, -D / 2 - 0.030, z + 0.030), (0.070, -D / 2 - 0.030, z + 0.030), (0.075, -D / 2 - 0.002, z + 0.030)], 0.0058, cr, side=12, lo=5, n=4, lon=1); unseen(box('ch%d' % i, (0.086, 0.006, 0.042), cr, (0, -D / 2 - 0.004, z + 0.090), r=0.002, lo=0), BACK); onto(box('cc%d' % i, (0.076, 0.0012, 0.032), cd, (0, -D / 2 - 0.0074, z + 0.090)))
    rod('lk', 0.010, 0.009, 0.007, cr, (0.215, -D / 2 - 0.001, 0.945), (90, 0, 0), seg=24, lo=8, bevel=0.0015); onto(box('ky', (0.0018, 0.002, 0.008), dkm, (0.215, -D / 2 - 0.0082, 0.945)))
@thing('tl-mirror-bevel', tex=96, tris=60, cage=0.006, view=(-20, 6), ao=0.6, **O)
def mirror_bevel():
    """the office mirror's bevelled mirror-glass frame: 1.32 x 0.88 outside, 0.11 wide"""
    g = mat('mg', make=lambda n: dict(col=n.ramp(n.noise(0.25, 2), [(0.3, '#b4c0c8'), (0.7, '#dfe8ee')]), gloss=0.92, metal=True)); br = chrome(); moulding('fr', 1.32, 0.88, [(0, 0), (0, 0.010), (0.014, 0.022), (0.094, 0.022), (0.108, 0.012), (0.110, 0.008)], g, lo=[0, 1, 2, 3, 4, 5], smooth=5)
    for sx in (-1, 1):
        for sz in (-1, 1): onto(place(lathe('st%d%d' % (sx, sz), [(0, 0), (0.010, 0), (0.008, 0.004), (0, 0.006)], br, 24, None), (sx * 0.606, -0.022, sz * 0.386), (90, 0, 0)))

@thing('tl-socket', tex=64, tris=40, cage=0.003, view=(-20, 10), ao=0.7, **O)
def socket():
    """a double 13-amp socket, 146 x 86: two rockers with their red marks, three slots each (the wall's at y = 0)"""
    w = plain('white', '#f5f5f1', 0.5, wear=0.015); dkm = plain('slot', '#1c1a18', 0.05, 2.5); rd = plain('red', '#d0281e', 0.3, 2.5); br = chrome(); unseen(box('plate', (0.146, 0.010, 0.086), w, (0, -0.005, 0), r=0.0035, seg=4, lo=1), BACK)
    for s in (-1, 1):
        x = s * 0.036; onto(box('e%d' % s, (0.0042, 0.0012, 0.0100), dkm, (x, -0.0100, 0.005))); [onto(box('n%d%d' % (s, t), (0.0072, 0.0012, 0.0045), dkm, (x + t * 0.0112, -0.0100, -0.018))) for t in (-1, 1)]
        onto(box('rg%d' % s, (0.0150, 0.0012, 0.0220), plain('gap', '#b0b0aa', 0.2), (x * 0.36, -0.0098, 0.026))); warp(onto(box('rk%d' % s, (0.0125, 0.006, 0.0195), w, (x * 0.36, -0.0095, 0.026), r=0.001)), lambda P: np.stack([P[:, 0], P[:, 1] - 0.0025 * (P[:, 2] - 0.026) / 0.010, P[:, 2]], 1)); onto(box('rm%d' % s, (0.0080, 0.0050, 0.0022), rd, (x * 0.36, -0.0115, 0.0330)))
    for s in (-1, 1): onto(rod('sc%d' % s, 0.0030, 0.0030, 0.001, br, (s * 0.060, -0.0095, 0.0), (90, 0, 0), bevel=0.0002))


if __name__ == '__main__': make()
