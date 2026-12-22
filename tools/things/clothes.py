# COATS on their hangers, SHOES in pairs, FOLDED things. (z = 0 is where each one's lowest point is meant to be, x = y = 0 its middle: origin=(0, 0, 0) says so.)
from base import *
from base import _outward, _dup, _apply, _tris
from scipy.interpolate import PchipInterpolator as _P
O = dict(origin=(0, 0, 0))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def by(*P): P = sorted(P); return _P([p[0] for p in P], [p[1] for p in P], extrapolate=False) if len(P) > 1 else None
def at(f, x): return f(np.clip(x, f.x[0], f.x[-1]))
def noise2(a, b, seed=0, octaves=3): a, b = np.broadcast_arrays(np.asarray(a, 'f8'), np.asarray(b, 'f8')); return noise(np.stack([a.ravel(), b.ravel(), np.full(a.size, seed * 3.7 + 0.31)], 1), 1.0, seed, octaves).reshape(a.shape)
def weld(o, d=1e-5):
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str): b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=d); b.to_mesh(q.data); b.free(); q.data.update()
    return o
def sheet(name, fn, hi, lo, m, wrap=False, smooth=180, lu=None, lv=None, join=True):
    """like grid(), but fn(u, v, fine) knows which one it's for, and the light one's rows and columns can be anywhere (lu, lv: lists of 0..1). wrap: u joins up. lo None: only the detailed one"""
    def make(us, vs, nm, fine):
        a, b = len(us) - 1, len(vs) - 1; U, V = np.meshgrid(us, vs); X, Y, Z = fn(U, V, fine); P = np.stack([np.broadcast_to(np.asarray(q, 'f8'), U.shape) for q in (X, Y, Z)], -1).reshape(-1, 3); F, UV = [], []
        for j in range(b):
            for i in range(a): q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; F.append([y * (a + 1) + (x % a if wrap else x) for x, y in q]); UV += [(us[x], vs[y]) for x, y in q]
        return mesh(nm, P, F, m, smooth if fine else min(smooth, 58), UV)      # (the light one's sharp folds stay sharp: a normal pulled too far round bakes dark)
    o = make(np.linspace(0, 1, hi[0] + 1), np.linspace(0, 1, hi[1] + 1), name, True)
    if lo is None and lu is None: LOW[o.name] = 'none'
    else: LOW[o.name] = make(np.asarray(lu) if lu is not None else np.linspace(0, 1, lo[0] + 1), np.asarray(lv) if lv is not None else np.linspace(0, 1, lo[1] + 1), name + '_lo', False)
    return weld(o) if join else o
def smooth3(P, n):
    """rows of points (k x m x 3) made n times finer both ways, smoothly"""
    P = np.asarray(P, 'f8'); return P


# ------------------------------------------------------------------ cloth
def wool(name, dark, mid, light, fleck=0.0, size=0.0016, gloss=0.03, deep=0.0007, extra=None):
    """felted wool: short fibres every way, a soft cloudy nap; fleck: how much the pale and dark hairs show"""
    def make(n):
        a = n.noise(size, 5, 0.75, distort=1.2); big = n.noise(0.05, 3); hair = n.noise(size * 0.6, 3, 0.8, at=n.scale(n.obj(), (1, 1, 0.35)), distort=2.5); hair2 = n.noise(size * 0.6, 3, 0.8, at=n.scale(n.obj(), (0.35, 1, 1)), distort=2.5)
        c = n.ramp(n.add(n.mul(a, 0.88), n.mul(big, 0.12)), [(0.30, dark), (0.5, mid), (0.72, light)])
        if fleck: c = n.mix(c, n.mix(light, '#ffffff', 0.25), n.mul(n.map(hair, 0.56, 0.72), fleck)); c = n.mix(c, n.mix(dark, '#000000', 0.45), n.mul(n.map(hair2, 0.56, 0.72), fleck))
        d = dict(col=c, gloss=gloss, bump=n.bump(n.add(a, n.mul(hair, 0.6)), deep)); return extra(n, d) if extra else d
    return mat(name, make=make)


# ------------------------------------------------------------------ a coat: its body's two height maps, one in front (F) and one behind (B), over the shape you see from the front
class Coat:
    """zn: how high the shoulders start at the neck; zs: at their tips, xs from the middle; xn: half the neck. w, d, b: [(z, half width)], [(z, how far the front stands out)], [(z, the back)]
    top(x): the top edge of the front panel by the neck (a V, a curve), None: straight across. hem(x): the bottom edge"""
    def __init__(s, zn, zs, xs, xn, w, d, b, fold=lambda x, z, front, fine: 0 * x, top=None, hem=lambda x: 0 * x, hemb=None, r0=0.011, spread=0.17):
        s.zn, s.zs, s.xs, s.xn, s.w, s.d, s.b, s.fold, s.top, s.hem, s.hemb, s.r0, s.spread = zn, zs, xs, xn, by(*w), by(*d), by(*b), fold, top, hem, hemb or hem, r0, spread
    def shoulder(s, x): q = np.clip((np.abs(x) - s.xn) / (s.xs - s.xn), 0, 1.2); return s.zn - (s.zn - s.zs) * (0.62 * q + 0.38 * q ** 4)
    def off(s, x, z, front=True, fine=True):
        """how far the cloth stands out from the middle, at x, z"""
        x, z = np.broadcast_arrays(np.asarray(x, 'f8'), np.asarray(z, 'f8')); D = at(s.d if front else s.b, z); e = np.clip(1 - np.clip(np.abs(x) / np.maximum(s.width(z), 1e-3), 0, 1) ** 2.7, 0, 1) ** 0.5; t = np.clip(s.shoulder(x) - z, 0, 9); r = s.r0; k = r * np.sqrt(1 - (1 - np.clip(t / r, 0, 1)) ** 2) + (D - r) * sm(-0.02, s.spread, t); return np.maximum(k * e + s.fold(x, z, front, fine) * np.minimum(e * 1.4, 1) * sm(0, 0.03, t), 0)
    def width(s, z): return at(s.w, z)
    def y(s, x, z, front=True, fine=True): return -s.off(x, z, True, fine) if front else s.off(x, z, False, fine)
    def loop(s, U, V, fine, up=0.0, grow=0.0):
        """the body: u 0..1 all the way round (0 to 0.5: the front, left to right), v from the hem up"""
        fr = U <= 0.5; q = np.where(fr, U * 2, 2 - U * 2) * 2 - 1; q = q * 0.72 + 0.28 * np.sin(q * math.pi / 2); x0 = q * s.xs; zt = s.shoulder(x0)
        if s.top: zt = np.where(fr, np.minimum(zt, s.top(x0)), zt)
        zb = np.where(fr, s.hem(x0), s.hemb(x0)) - 0.003 * bool(fine); z = zb + (zt - zb) * V; x = q * (s.width(z) + (s.xs - s.width(zt)) * sm(0.75, 1, V)); y = np.where(fr, -s.off(x, z, True, fine) - grow, s.off(x, z, False, fine) + grow); return x, y, z + up
    def body(s, m, hi=(300, 260), lo=(44, 20), name='body'): return sheet(name, s.loop, hi, lo, m, wrap=True)
    def under(s, m, up=0.012, name='under'):
        """the dark inside, seen from below"""
        def f(U, V, fine): x, y, z = s.loop(U, 0 * V + 0.012, False); return x * V * 0.99, y * V * 0.98, z * V + (s.hem(0 * x)) * (1 - V) + up
        return sheet(name, f, (80, 6), (22, 1), m, wrap=True)
    def flat(s, name, m, edge, gap, thick, hi=(60, 60), lo=None, roll=0.12, front=True, bump=None):
        """something lying on it (a pocket, a placket, a belt): edge(u, v) -> x, z; thick, with its edges turned down"""
        def f(U, V, fine):
            x, z = edge(U, V); r = np.minimum(np.minimum(U, 1 - U), np.minimum(V, 1 - V)); h = gap * np.sqrt(np.clip(r / roll, 0, 1)) * 0 + (thick * np.sqrt(1 - (1 - np.clip(r / roll, 0, 1)) ** 2) + gap - 0.001 * (r <= 0)); h = h + (bump(U, V, x, z) if bump else 0); y = s.off(x, z, front, fine) + h; return x, -y if front else y, z
        o = sheet(name, f, hi, lo, m, join=False)
        if not front: LOW[o.name] = LOW[o.name]
        return o
    def out(s, P, gap):
        """points moved clear of the body, by gap"""
        P = np.array(P, 'f8'); x, y, z = P[..., 0], P[..., 1], P[..., 2]; inside = (np.abs(x) < s.width(z)) & (z < s.shoulder(x)); f = -(s.off(x, z, True, False) + gap); b = s.off(x, z, False, False) + gap; P[..., 1] = np.where(inside & (y <= 0), np.minimum(y, f), np.where(inside & (y > 0), np.maximum(y, b), y)); return P
def strip(name, rows, m, hi, lo, gap=None, body=None, fine=None, lv=None, lu=None):
    """a collar, a lapel, a hood: rows of points (each row the same number of them), smoothed both ways: u along each row, v from row to row. gap(u, v): how far it stays off the body"""
    R = np.asarray(rows, 'f8'); nr, nc = R.shape[:2]; tv = np.linspace(0, 1, nr); tu = np.linspace(0, 1, nc); fv = _P(tv, R, axis=0)
    def f(U, V, fn):
        v = V[:, 0]; u = U[0]; Q = fv(v); Q = _P(tu, Q, axis=1)(u); P = Q
        if body is not None: P = body.out(P, gap(U, V))
        if fine: P = P + fine(U, V, P, fn)
        return P[..., 0], P[..., 1], P[..., 2]
    return sheet(name, f, hi, lo, m, lv=lv, lu=lu)
def sleeve(name, side, path, rx, ry, m, fold=lambda a, v, fine: 0 * a, hi=(90, 240), lo=(12, 14), lv=None, lining=None, power=2.3, shut=0.02):
    """path: [(x, y, z)] from the cuff up to the shoulder (for the one at +x); rx, ry: [(v, radius)]; fold(angle, v): in or out. side: 1 or -1"""
    C = _P(np.linspace(0, 1, len(path)), np.asarray(path, 'f8'), axis=0); X, Y = by(*rx), by(*ry)
    def f(U, V, fine):
        a = U * TAU; c = C(V[:, 0])[:, None, :]; ca, sa = np.cos(a), np.sin(a); p = 2 / power; k = fold(np.where(ca >= 0, a, a), V, fine); ex, ey = np.sign(ca) * np.abs(ca) ** p, np.sign(sa) * np.abs(sa) ** p; d = C(np.clip(V[:, 0] + 0.01, 0, 1)) - C(np.clip(V[:, 0] - 0.01, 0, 1)); th = np.arctan2(d[:, 0], np.maximum(d[:, 2], 1e-5))[:, None]; q = ex * (at(X, V) + k); return (c[..., 0] + q * np.cos(th)) * side, c[..., 1] + ey * (at(Y, V) + k), c[..., 2] - q * np.sin(th) - 0.003 * bool(fine) * sm(0.02, 0, V)
    fn = f if side > 0 else (lambda U, V, fine: f(1.5 - U, V, fine)); o = sheet(name, fn, hi, lo, m, wrap=True, lv=lv)
    if lining:
        def cap(U, V, fine): x, y, z = fn(U, 0 * V, False); cx, cy, cz = x.mean(), y.mean(), z.mean(); return cx + (x - cx) * V * 0.985, cy + (y - cy) * V * 0.985, cz + (z - cz) * V + shut * (1 - V * 0.6)
        sheet(name + 'in', cap, (24, 4), (lo[0], 1), lining, wrap=True)
    return o
def arm(side, z0, zs, m, fold, lv, lining, r0=(0.037, 0.040), r1=(0.036, 0.040), r2=None, xb=0.201, xs=0.172, wide=0.041, hi=(100, 300), lo=12):
    """a sleeve hanging straight down from the shoulder tip (zs: how high that is) to z0. r0: the cuff's half width and depth, r1: half way up"""
    r2 = r2 or (wide, 0.042); L = zs - z0; P = [(xb, -0.013, z0), (xb + 0.001, -0.011, z0 + L * 0.24), (xb, -0.006, z0 + L * 0.48), (xb - 0.007, -0.001, zs - 0.200), (xb - 0.019, 0, zs - 0.088), (xb - 0.042, 0, zs - 0.036), (xb - 0.09, 0, zs - 0.017)]; k = np.r_[0, np.cumsum([math.dist(a, b) for a, b in zip(P, P[1:])])]; k = k / k[-1]; C = _P(k, np.asarray(P), axis=0); path = [tuple(C(t)) for t in np.linspace(0, 1, 25)]
    return sleeve('sl%d' % side, side, path, [(0, r0[0]), (0.3, r1[0]), (0.62, r2[0]), (0.82, wide), (0.92, wide * 0.93), (1, wide * 0.62)], [(0, r0[1]), (0.3, r1[1]), (0.62, r2[1]), (0.8, 0.037), (0.9, 0.024), (1, 0.010)], m, fold, hi=hi, lo=(lo, 1), lv=[0, 0.05] + list(np.linspace(0.13, 0.66, lv - 8)) + [0.74, 0.81, 0.87, 0.92, 0.96, 1] if isinstance(lv, int) else lv, lining=lining)
def hanger(H, top, C, wood='#d9b98c', y=0.0, half=0.105):
    """a wooden hanger just under the shoulders of the coat C, its middle top at z = top, and its hook up to z = H"""
    g = mat('hangerwood', make=lambda n: (lambda w: dict(col=n.ramp(w, [(0.25, n_mix(wood, '#000000', 0.16)), (0.6, wood), (0.9, n_mix(wood, '#ffffff', 0.18))]), gloss=0.42, bump=n.bump(w, 0.0002)))(n.noise(0.006, 4, at=n.scale(n.obj(), (0.12, 1, 1)))))
    st = mat('hook', '#c3c6c9', 0.75, True); sh = lambda x: float(C.shoulder(np.array([x]))[0]) - 0.010; under = lambda x: sh(x) if abs(x) >= C.xn else top - 0.003 + (sh(C.xn) - top + 0.003) * max(0, (abs(x) - 0.018) / (C.xn - 0.018)) ** 1.15
    T = [(x, under(x)) for x in np.linspace(-half, -0.03, 5)] + [(-0.012, top - 0.001), (0, top), (0.012, top - 0.001)] + [(x, under(x)) for x in np.linspace(0.03, half, 5)]; B = [(x * 0.985, (under(x) if abs(x) > 0.02 else top - 0.006) - 0.017 - 0.022 * math.cos(x / half * 1.45)) for x in np.linspace(half, -half, 9)]
    o = slab('hanger', T + B, 0.013, g, bevel=0.0038, seg=3, lo=0); place(o, (0, y, 0))
    r = 0.0195; cz = H - r - 0.0016; P = [(0, y, top - 0.012), (0, y, top + 0.01), (0, y, cz - r - 0.010), (0.004, y, cz - r - 0.001)] + [(math.sin(a) * r, y, cz - math.cos(a) * r) for a in np.radians([42, 80, 118, 155, 190, 225, 258])]
    h = tube('hook', P, 0.0016, st, 5, 4, 2, 1); same(h); return o
def n_mix(a, b, f): a, b = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in (a, b)]; return '#%02x%02x%02x' % tuple(int(p + (q - p) * f + 0.5) for p, q in zip(a, b))
def hang(seed, amp=0.006, flute=0.007, z0=0.0, z1=0.9, lam=0.055):
    """how a coat's cloth falls: soft folds running down, deeper towards the hem, and creases slanting in from the shoulder tips"""
    def f(x, z, front, fine):
        k = seed + (0 if front else 50); g = 1 - sm(z0, z1, z); sl = x + np.sign(x) * 0.0 + (z - z1) * 0.06 * np.sin(x * 9 + k); a = noise2(sl / lam, z / 0.42 + k, k, 2) * flute * (0.35 + 0.9 * g); q = np.abs(x) - 0.02; dg = noise2((q - (z - z1) * 0.38) / 0.04, (z + q) / 0.3, k + 7, 2) * amp * sm(0.45, 0.8, z / z1) * sm(1.12, 0.9, z / z1); o = a + dg
        if fine: o = o + noise2(x / 0.022, z / 0.09, k + 3, 3) * 0.0011
        return o
    return f


def zipper(C, name, z0, z1, x=lambda z: 0 * z, w=0.0042, teeth='#8d8f92', tape='#1a1a1c', gap=0.0006, thick=0.0016, metal=True):
    """a zip up the front: its teeth and tape"""
    m = mat(name + 'm', make=lambda n: (lambda u, v, q: (lambda on: dict(col=n.mix(tape, teeth, on), gloss=n.mix((0.1, 0.1, 0.1), (0.6, 0.6, 0.6), on), bump=n.bump(n.mul(on, n.map(n.wave(1 / ((z1 - z0) / 0.0045), 'Y', at=n.uv()), 0.2, 0.8)), 0.0012)))(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.24, 0.30, 1, 0)))(*n.xyz(n.uv())), texel=1.3)
    return C.flat(name, m, lambda U, V: (x(z0 + (z1 - z0) * V) + (U - 0.5) * 2 * w, z0 + (z1 - z0) * V), gap, thick, (16, 400), None, 0.2)
def button(C, name, x, z, r, m, thick=0.003):
    p = [(0, 0), (r, 0), (r, thick * 0.6), (r * 0.9, thick), (r * 0.72, thick * 0.95), (r * 0.62, thick * 0.65), (0, thick * 0.6)]; o = lathe(name, p, m, 32, None); y = float(C.y(np.array([x]), np.array([z]), True, True)[0]); place(o, (x, y + 0.0006, z), (90, 0, 0)); onto(o)
    for i in range(4): a = i * math.pi / 2 + 0.78; onto(place(cyl('%sh%d' % (name, i), r * 0.11, r * 0.11, 0.0006, mat('hole', '#0c0c0c', 0.1), lo=6), (x + math.cos(a) * r * 0.27, y - thick * 0.6 + 0.0006 - 0.0002, z + math.sin(a) * r * 0.27), (90, 0, 0)))
def seam(C, name, pts_, m, r=0.0006, gap=0.0002, front=True, step=0.006, dash=0.6):
    """a row of stitches along the points (x, z)"""
    P = np.array(curve([tuple(p) for p in pts_], 16)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(1, int(L[-1] / step)); V, F = [], []
    for i in range(n):
        a, b = i / n * L[-1], (i + dash) / n * L[-1]; q = np.array([[np.interp(t, L, P[:, 0]), np.interp(t, L, P[:, 1])] for t in (a, (a + b) / 2, b)]); d = q[2] - q[0]; d = d / max(1e-9, np.linalg.norm(d)); k = np.array([-d[1], d[0]]); y = C.off(q[:, 0], q[:, 1], front, True); j = len(V)
        for t, hh in ((0, 0.2), (1, 1), (2, 0.2)):
            for w, h2 in ((-1, 0), (0, 1), (1, 0)): c = q[t] + k * w * r; hy = y[t] + gap + r * 1.2 * h2 * hh; V.append((c[0], -hy if front else hy, c[1]))
        for t in (0, 1):
            for w in (0, 1): a4 = j + t * 3 + w; g = (a4, a4 + 3, a4 + 4, a4 + 1); F.append(g if (front == (np.cross(np.append(d, 0), np.append(k, 0))[2] < 0)) else g[::-1])
    return onto(mesh(name, V, F, m, 180))
def lined(C, name, m, z0, z1, wid=0.94, hi=(60, 60), lo=(8, 5), gap=0.003, u0=0, u1=1, more=0.004):
    """the inside of the back, seen through the neck (or under the front hem)"""
    def f(U, V, fine): q = (U * (u1 - u0) + u0) * 2 - 1; x = q * C.xs * wid; a = z0(x) if callable(z0) else z0; b = np.minimum(z1(x) if callable(z1) else z1, C.shoulder(x) - 0.002); z = a + (b - a) * V; x = q * np.minimum(C.width(z), C.xs) * wid; return x, C.off(x, z, False, fine) - gap - (0 if fine else more), z
    return sheet(name, f, hi, lo, m)
def tag(name, x, z, w, h, y, m):
    return onto(place(slab(name, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], 0.0006, m), (x, y, z)))


@thing('camel-coat', tex=512, tris=3000, cage=0.008, ao=0.65, view=(18, 8), **O)
def camel():
    H = 1.15; T = H - 0.085; Z = lambda d: T - d      # T: the top of the collar; everything's measured down from it, as in the photo
    c = wool('camel', '#b98a62', '#c89a72', '#d4aa83', 0.12); inn = wool('camelin', '#a67d57', '#b38a64', '#bd946e', 0.1)
    vx, vz = 0.012, 0.200
    def top(x): return np.where(x < vx, Z(0.03 + (vz - 0.03) * np.clip((x + 0.078) / (vx + 0.078), 0, 1)), Z(0.03 + (vz - 0.03) * np.clip((0.078 - x) / (0.078 - vx), 0, 1))) - 0.012
    fall = hang(3, 0.008, 0.014, 0.0, 0.95, 0.075)
    def fold(x, z, front, fine): e = np.interp(z, [Z(0.392), Z(0.2)], [0.118 , 0.012]) - 0.003 * np.sin(z * 9) * (z < Z(0.5)); return fall(x, z, front, fine) - (0.0045 * sm(e - 0.0015, e + 0.0015, x) if front and fine else 0)
    B = Coat(Z(0.032), Z(0.100), 0.176, 0.07, [(0, 0.192), (0.35, 0.180), (0.66, 0.166), (0.80, 0.166), (0.93, 0.176), (1.2, 0.18)], [(0, 0.043), (0.4, 0.042), (0.8, 0.043), (0.95, 0.040), (1.1, 0.036)], [(0, 0.041), (0.5, 0.040), (0.85, 0.042), (1.1, 0.040)], fold, top)
    B.body(c); B.under(inn); lined(B, 'neckin', inn, Z(0.24), Z(0.0), 0.6)
    tag('label', 0, Z(0.082), 0.036, 0.030, float(B.off(0.0, Z(0.082), False)) - 0.0042, mat('label', make=lambda n: dict(col=n.img(svg('camellab', 120, 100, '<rect width="120" height="100" fill="#efeadf"/><text x="60" y="58" text-anchor="middle" font-family="Great Vibes" font-size="44" fill="#6b5a45">Nan</text><rect x="30" y="74" width="60" height="4" fill="#a79a86"/>'))[0], gloss=0.1), texel=1.5))
    # the turned-down collar, in one go: from the crossing on the right, up the left lapel, round the back of the neck and down the right one, under the left
    def row(r, e, yr=-0.001, ye=-0.001, up=0.0, inn=0.012):
        (rx, rz), (ex, ez) = r, e; mx, mz = (rx * 0.5 + ex * 0.5), Z(rz * 0.5 + ez * 0.5) + up; return [(rx * 0.97, yr * 0.8, Z(rz + inn)), (rx, yr, Z(rz)), (mx, (yr + ye) / 2, mz), (ex, ye, Z(ez)), (ex * 0.985, ye, Z(ez) + 0.004)]
    rows = [row((0.118, 0.392), (0.112, 0.398)), row((0.092, 0.345), (0.058, 0.358)), row((0.058, 0.283), (-0.010, 0.303)), row((0.012, 0.200), (-0.080, 0.246)), row((-0.026, 0.115), (-0.138, 0.196)), row((-0.052, 0.050), (-0.158, 0.160), -0.02, -0.01), row((-0.070, 0.008), (-0.152, 0.106), -0.006, -0.004, 0.006), row((-0.068, 0.0), (-0.120, 0.076), 0.026, 0.024, 0.012), row((-0.040, 0.0), (-0.070, 0.098), 0.044, 0.040), row((0, 0.0), (0, 0.104), 0.047, 0.042), row((0.040, 0.0), (0.070, 0.098), 0.044, 0.040), row((0.068, 0.0), (0.120, 0.076), 0.026, 0.024, 0.012), row((0.070, 0.008), (0.152, 0.106), -0.006, -0.004, 0.006), row((0.054, 0.050), (0.158, 0.154), -0.02, -0.01), row((0.032, 0.125), (0.122, 0.196)), row((0.014, 0.185), (0.070, 0.238)), row((0.020, 0.235), (0.045, 0.262))]
    left = lambda V: sm(0.62, 0.5, V)
    strip('collar', rows[::-1], c, (60, 420), (5, 30), lambda U, V: 0.003 + (0.0075 + 0.004 * left(1 - V)) * np.interp(U, [0, 0.12, 0.25, 0.5, 0.78, 0.92, 1], [-1.2, 0.3, 1, 1.35, 0.85, 0.6, 0]), B, lu=[0, 0.19, 0.27, 0.5, 0.70, 0.76, 1])
    # sleeves, with their cuffs turned back
    zc = Z(0.755); cv = 0.2
    for sd in (1, -1):
        fo = lambda a, v, fine, sd=sd: noise2(np.cos(a) * 0.9 + v * 1.5, v * 5 + np.sin(a) * 1.2 + sd * 7, 21, 2) * 0.0065 * sm(0.2, 0.35, v) * sm(1, 0.85, v) + 0.0050 * sm(cv + 0.004, cv - 0.004, v) + 0.0012 * np.sin(np.clip(v / cv, 0, 1) * math.pi)
        arm(sd, zc, Z(0.10), c, fo, [0, cv * 0.5, cv - 0.004, cv + 0.006, 0.3, 0.38, 0.46, 0.54, 0.62, 0.70, 0.78, 0.86, 0.92, 0.96, 1], inn, r0=(0.0375, 0.041), r1=(0.036, 0.039))
    hanger(H, T - 0.022, B)


@thing('puffer', tex=512, tris=3000, cage=0.008, ao=0.65, view=(18, 8), **O)
def puffer():
    H = 0.72; T = H - 0.085; Z = lambda d: T - d
    def nylon(n):
        x, y, z = n.xyz(); w = n.noise(0.010, 4, 0.6, distort=1.5); s = n.noise(0.0010, 2); return dict(col=n.ramp(w, [(0.3, '#0c0c0e'), (0.7, '#18181b')]), gloss=n.map(w, 0.3, 0.7, 0.26, 0.38), bump=n.bump(n.add(w, n.mul(s, 0.08)), 0.0016))
    c = mat('nylon', make=nylon); inn = mat('nylonin', '#101012', 0.25)
    # the quilting: pairs of seams with a thin roll between them, arched up to the zip in front, level behind
    F_ = [(-0.03, 0.0), (0.030, 0.0), (0.160, 0.012), (0.180, 0.012), (0.252, 0.052), (0.272, 0.056), (0.352, 0.085), (0.374, 0.09), (0.598, 0.0), (0.66, 0.0)]; K_ = [(-0.03, 0.0), (0.03, 0.0), (0.150, 0.0), (0.170, 0.0), (0.262, 0.0), (0.282, 0.0), (0.374, 0.0), (0.394, 0.0), (0.495, 0), (0.515, 0), (0.598, 0.0), (0.66, 0.0)]
    F_ = F_[:-2] + [(0.468, 0.095), (0.488, 0.095)] + F_[-2:]
    def quilt(d, x, L, half=0.17):
        """d: how far down; -> how far it's puffed out, how close a seam is"""
        a = np.clip(np.abs(x) / half, 0, 1.1) ** 1.6; Z_ = [q + s * a for q, s in L]; h = np.zeros_like(d); near = np.full_like(d, 1.0)
        for p, q in zip(Z_, Z_[1:]): q = np.maximum(q, p + 0.002); t = np.clip((d - p) / (q - p), 0, 1); big = np.clip((q - p) / 0.09, 0.0, 1); h = np.where((d >= p) & (d < q), (0.003 + 0.013 * big ** 0.8) * (1 - np.abs(2 * t - 1) ** 2.4) ** 0.6, h); near = np.minimum(near, np.minimum(np.abs(d - p), np.abs(d - q)))
        return h, near
    def fold(x, z, front, fine):
        d = T - z; h, near = quilt(d, x, F_ if front else K_); w = noise2(x / 0.016, z / 0.045, 5 + front, 3)
        if front: h = h * (1 - 0.92 * np.exp(-(x / 0.006) ** 2)); lowr = sm(0.30, 0.31, d + 0.0 * x) * sm(0.60, 0.585, d); h = h * (1 - 0.6 * lowr * np.exp(-((np.abs(x) - 0.095 - (d - 0.45) * 0.1) / 0.004) ** 2) * (d < 0.52) * (d > 0.37)) if fine else h
        return h + (w * 0.0055 * np.exp(-near / 0.020) * (near > 0.0008) if fine else 0)
    B = Coat(Z(0.062), Z(0.098), 0.172, 0.068, [(0, 0.165), (0.1, 0.172), (0.45, 0.168), (0.56, 0.172), (0.7, 0.172)], [(0, 0.030), (0.06, 0.036), (0.4, 0.036), (0.65, 0.032)], [(0, 0.030), (0.06, 0.034), (0.4, 0.036), (0.65, 0.032)], fold, lambda x: np.where(np.abs(x) < 0.068, Z(0.062) - 0.02 * (1 - (x / 0.068) ** 2), 9), r0=0.016, spread=0.10)
    B.body(c, lo=(36, 21)); B.under(inn)
    # the funnel neck, open at the top in front
    def ring(a, top, out=1.0): s, k = math.sin(a), -math.cos(a); X = 0.075 * s; Y = 0.043 * k + 0.002; return [(X * 0.80, Y * 0.55, Z(0.085)), (X * 0.88, Y * 0.72, Z((top + 0.085) / 2)), (X * 0.97, Y * 0.92, Z(top + 0.004)), (X * 1.08, Y * 1.08, Z(top + 0.004)), (X * 1.17, Y * 1.26, Z((top * 0.45 + 0.085 * 0.55))), (X * 1.10, Y * 1.12, Z(0.085))]
    rows = [ring(a, t) for a, t in [(0.02, 0.058), (0.35, 0.044), (0.8, 0.016), (1.25, 0.004), (1.7, 0.0), (2.4, 0.0), (math.pi, 0.0)]]; rows += [[(-p[0], p[1], p[2]) for p in r] for r in rows[-2::-1]]
    strip('neck', rows, c, (60, 220), (6, 18), None, None, lu=[0, 0.33, 0.42, 0.58, 0.8, 1], fine=lambda U, V, P, fn: np.stack([0 * U, noise2(P[..., 0] / 0.018, P[..., 2] / 0.03, 9) * 0.002 * np.sin(U * math.pi), 0 * U], -1) if fn else 0 * P)
    seams = [0.115, 0.145, 0.300, 0.332, 0.490, 0.522, 0.690, 0.722, 0.90]; z0 = 0.012
    def fo(a, v, fine):
        E = [-0.0] + seams + [1.02]; h = 0 * v; near = np.ones_like(v)
        for p, q in zip(E, E[1:]): t = np.clip((v - p) / (q - p), 0, 1); big = min(1, (q - p) / 0.15); h = np.where((v >= p) & (v < q), (0.002 + 0.0070 * big ** 0.8) * (1 - np.abs(2 * t - 1) ** 2.2) ** 0.7, h); near = np.minimum(near, np.minimum(np.abs(v - p), np.abs(v - q)))
        return h + noise2(np.cos(a) * 0.9 + v * 7, v * 9 + np.sin(a), 33, 2) * 0.004 * sm(0, 0.1, v) + (noise2(np.cos(a) * 3.2, v * 12 + np.sin(a) * 3.2, 31, 3) * 0.006 * np.exp(-near / 0.03) if fine else 0) - 0.004 * sm(0.03, 0.0, v)
    lv = [0]; E = [0.0] + seams + [1.0]
    for p, q in zip(E, E[1:]): lv += [p + (q - p) * t for t in ((0.16, 0.5, 0.84, 1) if q - p > 0.12 else (1,))]
    for sd in (1, -1): arm(sd, z0, Z(0.098), c, fo, lv, inn, r0=(0.028, 0.031), r1=(0.038, 0.042), r2=(0.042, 0.044), xb=0.198, wide=0.0425)
    zipper(B, 'zip', 0.006, Z(0.078), w=0.0055, teeth='#2b2b2e', tape='#0d0d0e', gap=0.001, thick=0.0028)
    onto(box('pull', (0.005, 0.003, 0.022), mat('pull', '#3a3a3d', 0.6), (0, float(B.y(0.0, Z(0.09))) - 0.005, Z(0.088)), r=0.001))
    hanger(H, T - 0.020, B)


@thing('grey-jacket', tex=512, tris=3000, cage=0.008, ao=0.65, view=(18, 8), **O)
def greyjacket():
    H = 0.78; T = H - 0.085; Z = lambda d: T - d
    c = wool('grey', '#434341', '#5b5b59', '#737371', 0.55, 0.0022, deep=0.0009); inn = wool('greyin', '#3c3c3a', '#4c4c4a', '#5c5c5a', 0.4); st = mat('stitch', '#3f3f3e', 0.1)
    fall = hang(11, 0.010, 0.013, 0.0, 0.6, 0.065)
    def fold(x, z, front, fine): return fall(x, z, front, fine) + ((0.0022 * sm(-0.0195, -0.018, x) * sm(0.0205, 0.019, x) - 0.002 * sm(0.0170, 0.0185, x) * sm(0.0205, 0.019, x)) * 0 + 0.0028 * sm(0.019, 0.0175, x) * (x > -0.4) * sm(-0.35, -0.3, x) - 0.0014 * np.exp(-((x + 0.019) / 0.0011) ** 2) if front and fine else 0) - (0.0014 * np.exp(-((z - 0.032) / 0.0012) ** 2) if fine else 0)
    B = Coat(Z(0.030), Z(0.090), 0.174, 0.064, [(0, 0.170), (0.1, 0.172), (0.45, 0.164), (0.6, 0.172), (0.8, 0.175)], [(0, 0.040), (0.4, 0.042), (0.6, 0.040), (0.8, 0.036)], [(0, 0.040), (0.4, 0.040), (0.8, 0.038)], fold, lambda x: np.where(np.abs(x) < 0.064, Z(0.030) - 0.100 * (1 - np.clip(np.abs(x) / 0.064, 0, 1)) - 0.012, 9))
    B.body(c, lo=(44, 18)); B.under(inn); lined(B, 'neckin', inn, Z(0.17), Z(0.0), 0.55)
    tag('label', 0, Z(0.050), 0.044, 0.018, float(B.off(0.0, Z(0.050), False)) - 0.0042, mat('label', make=lambda n: dict(col=n.img(svg('greylab', 176, 72, '<rect width="176" height="72" fill="#f1f0ec"/><rect x="20" y="24" width="90" height="7" fill="#8d8d8a"/><rect x="20" y="40" width="58" height="6" fill="#a9a9a6"/>'))[0], gloss=0.1), texel=1.4))
    def row(r, e, yr=-0.001, ye=-0.001, up=0.0, inn=0.014):
        (rx, rz), (ex, ez) = r, e; return [(rx * 0.95, yr * 0.75, Z(rz + inn)), (rx, yr, Z(rz)), (rx * 0.5 + ex * 0.5, (yr + ye) / 2, Z(rz * 0.5 + ez * 0.5) + up), (ex, ye, Z(ez)), (ex * 0.985, ye, Z(ez) + 0.004)]
    half = [row((0.0045, 0.128), (0.050, 0.184), inn=0.004), row((0.013, 0.100), (0.0625, 0.146)), row((0.030, 0.055), (0.073, 0.104)), row((0.047, 0.014), (0.082, 0.064), -0.022, -0.012, 0.004), row((0.055, 0.002), (0.084, 0.050), 0.004, 0.004, 0.008), row((0.044, 0.0), (0.066, 0.054), 0.032, 0.036, 0.004), row((0.022, 0.0), (0.034, 0.060), 0.043, 0.042), row((0, 0), (0, 0.062), 0.046, 0.042)]
    rows = half + [[(-p[0], p[1], p[2]) for p in r] for r in half[-2::-1]]
    strip('collar', rows, c, (60, 360), (5, 22), lambda U, V: 0.003 + 0.0065 * np.interp(U, [0, 0.12, 0.25, 0.5, 0.78, 0.92, 1], [-1.2, 0.3, 1, 1.4, 0.95, 0.7, 0]), B, lu=[0, 0.19, 0.27, 0.5, 0.70, 0.76, 1])
    for sd in (1, -1):
        x0, x1 = sorted((sd * 0.034, sd * 0.152)); a, b = 0.058, 0.226
        B.flat('pocket%d' % sd, c, lambda U, V, x0=x0, x1=x1: (x0 + (x1 - x0) * U, a + (b - a) * V), 0.0008, 0.0030, (80, 110), None, 0.02, bump=lambda U, V, x, z: 0.0006 + noise2(x / 0.05, z / 0.05, 4) * 0.002 * np.sin(U * math.pi) * np.sin(V * math.pi) - 0.0016 * (np.exp(-((np.minimum(np.minimum(x - x0, x1 - x), z - a) - 0.0055) / 0.0011) ** 2) + np.exp(-((b - z - 0.021) / 0.0011) ** 2)))
    bt = mat('btn', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#2c2b2a'), (0.7, '#4a4846')]), gloss=0.55), texel=1.4)
    for i, d in enumerate((0.150, 0.270, 0.395, 0.520)): button(B, 'b%d' % i, 0.0, Z(d), 0.0088, bt)
    fo = lambda a, v, fine: noise2(np.cos(a) * 1.0 + v * 2.2, v * 6 + np.sin(a) * 1.3, 41, 2) * 0.0075 * sm(0.05, 0.2, v) * sm(1, 0.85, v) - (0.0014 * np.exp(-((v - 0.045) / 0.0024) ** 2) if fine else 0)
    for sd in (1, -1): arm(sd, 0.030, Z(0.092), c, (lambda a, v, fine, sd=sd: fo(a + (sd < 0) * 2.0, v, fine)), 16, inn, r0=(0.037, 0.040), r1=(0.037, 0.040), xb=0.202)
    hanger(H, T - 0.020, B)


@thing('navy-coat', tex=512, tris=3300, cage=0.008, ao=0.65, view=(18, 8), **O)
def navy():
    H = 0.92; T = H - 0.085; Z = lambda d: T - d
    c = wool('navy', '#1d2b40', '#273750', '#324560', 0.12); inn = wool('navyin', '#18253a', '#202f46', '#293a54', 0.08); pale = mat('pale', make=lambda n: dict(col=n.ramp(n.noise(0.003, 2), [(0.3, '#8d99a6'), (0.7, '#b9c2ca')]), gloss=0.1), texel=1.2)
    zb = Z(0.415); vx, vz = 0.0, 0.140; fall = hang(17, 0.005, 0.009, 0.05, 0.75, 0.07)
    def fold(x, z, front, fine):
        e = np.interp(z, [Z(0.60), zb, Z(0.36), Z(vz)], [0.045, 0.060, 0.062, 0.0]); sk = sm(zb - 0.01, zb - 0.20, z) + 0.7 * sm(zb + 0.01, zb + 0.10, z) * sm(zb + 0.3, zb + 0.1, z); g = np.exp(-((z - zb) / 0.06) ** 2)
        o = fall(x, z, front, fine) + noise2(x / 0.034, z / 0.5, 61 + front, 2) * 0.014 * sm(zb + 0.02, zb - 0.16, z) + noise2(x / 0.024, z / 0.22, 63 + front, 2) * 0.009 * g * (1 - 0.8 * np.exp(-((z - zb) / 0.018) ** 2))
        return o - (0.0042 * sm(e - 0.0015, e + 0.0015, x) if front and fine else 0)
    def top(x): return np.where(x < vx, Z(0.03 + (vz - 0.03) * np.clip((x + 0.07) / (vx + 0.07), 0, 1)), Z(0.03 + (vz - 0.03) * np.clip((0.07 - x) / (0.07 - vx), 0, 1))) - 0.012
    B = Coat(Z(0.030), Z(0.092), 0.174, 0.064, [(0, 0.178), (0.1, 0.182), (0.28, 0.168), (zb, 0.142), (0.52, 0.154), (0.65, 0.164), (0.76, 0.174), (0.9, 0.176)], [(0, 0.044), (0.2, 0.043), (zb, 0.032), (0.55, 0.040), (0.7, 0.041), (0.9, 0.036)], [(0, 0.043), (0.2, 0.042), (zb, 0.031), (0.55, 0.038), (0.9, 0.038)], fold, top, lambda x: 0.075 * np.clip(np.abs(x) / 0.176, 0, 1) ** 2.4 + 0.0035 * (x > 0.047), lambda x: 0.075 * np.clip(np.abs(x) / 0.176, 0, 1) ** 2.4 + 0.01)
    B.body(c, lo=(40, 18)); B.under(inn, 0.014); lined(B, 'neckin', inn, Z(0.19), Z(0.0), 0.6)
    def row(r, e, yr=-0.001, ye=-0.001, up=0.0, inn=0.012):
        (rx, rz), (ex, ez) = r, e; return [(rx * 0.97, yr * 0.8, Z(rz + inn)), (rx, yr, Z(rz)), (rx * 0.5 + ex * 0.5, (yr + ye) / 2, Z(rz * 0.5 + ez * 0.5) + up), (ex, ye, Z(ez)), (ex * 0.985, ye, Z(ez) + 0.004)]
    rows = [row((0.064, 0.392), (0.056, 0.398)), row((0.052, 0.330), (0.012, 0.356)), row((0.030, 0.250), (-0.062, 0.292)), row((0.0, 0.140), (-0.124, 0.208)), row((-0.026, 0.066), (-0.146, 0.134), -0.02, -0.01), row((-0.052, 0.012), (-0.150, 0.080), -0.008, -0.004, 0.008), row((-0.060, 0.0), (-0.112, 0.072), 0.022, 0.022, 0.010), row((-0.036, 0.0), (-0.066, 0.092), 0.042, 0.040), row((0, 0.0), (0, 0.098), 0.046, 0.042), row((0.036, 0.0), (0.066, 0.092), 0.042, 0.040), row((0.060, 0.0), (0.112, 0.072), 0.022, 0.022, 0.010), row((0.052, 0.012), (0.150, 0.080), -0.008, -0.004, 0.008), row((0.026, 0.066), (0.144, 0.138), -0.02, -0.01), row((0.004, 0.132), (0.105, 0.205)), row((0.014, 0.180), (0.058, 0.238)), row((0.028, 0.235), (0.040, 0.250))]
    left = lambda V: sm(0.62, 0.5, V); gp = lambda U, V: 0.003 + (0.007 + 0.004 * left(1 - V)) * np.interp(U, [0, 0.12, 0.25, 0.5, 0.78, 0.92, 1], [-1.2, 0.3, 1, 1.35, 0.85, 0.6, 0])
    def edged(n):
        u, v, _ = n.xyz(n.uv()); on = n.mul(n.map(u, 0.655, 0.665), n.map(u, 0.710, 0.720, 1, 0)); a = n.noise(0.0016, 5, 0.75, distort=1.2); return dict(col=n.mix(n.ramp(n.add(n.mul(a, 0.7), n.mul(n.noise(0.05, 3), 0.3)), [(0.32, '#1d2b40'), (0.5, '#273750'), (0.70, '#324560')]), '#aab4be', on), gloss=0.04, bump=n.bump(n.add(a, n.mul(on, 1.0)), 0.0007))
    strip('collar', rows[::-1], mat('navycollar', make=edged, texel=1.15), (80, 420), (6, 36), gp, B, lu=[0, 0.19, 0.27, 0.5, 0.70, 0.76, 1])
    # the pale line down its front edge
    B.flat('edge', pale, lambda U, V: (np.interp(Z(0.62) * 0 + 0.004 + (zb - 0.03) * V, [0, Z(0.60), zb], [0.045, 0.045, 0.060]) - 0.002 + (U - 0.5) * 0.0044, 0.004 + (zb - 0.03) * V), 0.0016, 0.0022, (8, 300), None, 0.3)
    # the belt: all round, its knot, and its two ends
    def belt(U, V, fine):
        x, y, z = B.loop(U, 0 * V + 0.5, False); w = 0.052; k = zb + 0.004 * np.sin(U * TAU * 2 + 1) + (V - 0.5) * w; fr = U <= 0.5; q = np.where(fr, U * 2, 2 - U * 2) * 2 - 1; q = q * 0.72 + 0.28 * np.sin(q * math.pi / 2); x = q * B.width(k) * 0.985; t = 0.0055 * (1 - np.abs(2 * V - 1) ** 6) + 0.0012; o = B.off(x, np.full_like(x, zb), True, False), B.off(x, np.full_like(x, zb), False, False); o = np.where(fr, o[0], o[1]) + 0.002; cr = noise2(U * 26, V * 1.8, 71, 2) * 0.002 * (1 if fine else 0.4); y = o + t + cr * np.sin(V * math.pi); return x * (1 + t / 0.17), np.where(fr, -y, y), k
    sheet('belt', belt, (260, 24), None, c, wrap=True, lu=np.linspace(0, 1, 25), lv=[0, 0.12, 0.5, 0.88, 1])
    kx = 0.058; ky = float(B.y(kx, zb, True, False))
    sdf('knot', lambda P: S.join(0.008, S.egg(P, (kx, ky - 0.012, zb), (0.021, 0.013, 0.029), (0, 14, 0)), S.egg(P, (kx - 0.018, ky - 0.008, zb + 0.004), (0.022, 0.010, 0.022), (0, -20, 0)), S.egg(P, (kx + 0.016, ky - 0.008, zb - 0.004), (0.018, 0.010, 0.020))) + noise(P * (1, 1, 0.4), 0.012, 5) * 0.003, (kx - 0.05, ky - 0.04, zb - 0.045), (kx + 0.05, ky + 0.012, zb + 0.045), c, 60, tris=90)
    def tail(name, x0, x1, z1, w0, w1, y0, sd):
        def f(U, V, fine): z = zb - 0.012 + (z1 - zb + 0.012) * (1 - V); w = w0 + (w1 - w0) * (1 - V) ** 0.7; q = (U - 0.5) * 2; x = x0 + (x1 - x0) * (1 - V) ** 1.1 + q * w / 2; k = 0.0035 * (1 - np.abs(q) ** 6) - 0.002; body = np.maximum(B.off(x, np.maximum(z, 0.05), True, False), 0); fo = np.sin(q * 2.6 + V * 4 + sd) * 0.0035 * V; y = -(body + y0 + k + fo + 0.007 * V ** 3); return x, y, z - 0.006 * q * (1 - V)
        def edge(U, V, fine): x, y, z = f(U, V, fine); return x, y, z
        o = sheet(name, edge, (24, 140), (4, 9), c, lu=[0, 0.1, 0.5, 0.9, 1]); return o
    tail('tail1', 0.066, 0.094, 0.030, 0.040, 0.054, 0.012, 0.4); tail('tail2', 0.050, 0.060, 0.185, 0.036, 0.050, 0.006, 2.0)
    fo = lambda a, v, fine: noise2(np.cos(a) * 1.0 + v * 2.0, v * 5 + np.sin(a) * 1.3, 51, 2) * 0.006 * sm(0.03, 0.2, v) * sm(1, 0.85, v)
    for sd in (1, -1): arm(sd, Z(0.695), Z(0.094), c, (lambda a, v, fine, sd=sd: fo(a + (sd < 0) * 2.0, v, fine)), 14, inn, r0=(0.040, 0.043), r1=(0.035, 0.039), xb=0.202)
    hanger(H, T - 0.022, B)


@thing('red-mac', tex=512, tris=3300, cage=0.008, ao=0.65, view=(18, 8), **O)
def redmac():
    H = 0.95
    def coated(n):
        w = n.noise(0.03, 4, 0.6, distort=0.8); s = n.noise(0.0012, 2); return dict(col=n.ramp(w, [(0.3, '#c01215'), (0.7, '#cb1a1a')]), gloss=n.map(w, 0.3, 0.7, 0.34, 0.46), bump=n.bump(n.add(n.mul(w, 0.4), n.mul(s, 0.05)), 0.0012))
    c = mat('coated', make=coated); pale = mat('lining', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4), [(0.3, '#c9c0b5'), (0.7, '#ddd6cc')]), gloss=0.15, bump=n.bump(n.noise(0.008, 4, distort=1), 0.0018)))
    fall = hang(23, 0.016, 0.013, 0.0, 0.75, 0.048)
    def fold(x, z, front, fine):
        o = fall(x, z, front, fine); q = np.abs(x); o = o + (noise2(q / 0.020 + (z - 0.76) * 6, z / 0.16, 81 + front, 2) * 0.009 * sm(0.50, 0.70, z) * sm(0.02, 0.05, q)); hem = 0.055 + 0.02 if front else 0.02
        if fine: o = o + noise2(x / 0.012, z / 0.02, 83 + front, 3) * 0.0018 * sm(0.13, 0.08, z) * (1 if front else 0.6); o = o - 0.0014 * np.exp(-((z - B.hem(x) * front - B.hemb(x) * (not front) - 0.020) / 0.0012) ** 2)
        if front: o = o * (1 - 0.75 * np.exp(-(x / 0.012) ** 2))
        return o
    B = Coat(0.782, 0.748, 0.176, 0.075, [(0, 0.178), (0.1, 0.180), (0.5, 0.168), (0.65, 0.168), (0.75, 0.176), (0.9, 0.176)], [(0, 0.042), (0.3, 0.042), (0.65, 0.043), (0.80, 0.038), (0.95, 0.034)], [(0, 0.043), (0.3, 0.040), (0.7, 0.042), (0.95, 0.042)], fold, lambda x: np.where(np.abs(x) < 0.075, 0.778, 9), lambda x: 0.080 - 0.030 * np.clip(np.abs(x) / 0.176, 0, 1) ** 2, lambda x: 0.050 * np.clip(np.abs(x) / 0.176, 0, 1) ** 2.2)
    B.body(c, lo=(40, 17)); lined(B, 'hemin', pale, lambda x: B.hemb(x) + 0.016, lambda x: B.hem(x) + 0.075, 0.97, (80, 20), (16, 2), 0.003); lined(B, 'hemred', c, lambda x: B.hemb(x) + 0.0005, lambda x: B.hemb(x) + 0.018, 0.985, (80, 4), (16, 1), 0.0022)
    # the hood, hanging open: red outside, pale inside, its rim turned out
    R = [((0.004, -0.043, 0.808), (0.012, -0.0475, 0.796), (0.020, -0.048, 0.776), (0.024, -0.030, 0.768)), ((0.046, -0.041, 0.803), (0.060, -0.0475, 0.790), (0.066, -0.044, 0.772), (0.066, -0.026, 0.764)), ((0.084, -0.039, 0.806), (0.122, -0.038, 0.783), (0.108, -0.020, 0.770), (0.080, 0.000, 0.764)), ((0.112, -0.034, 0.818), (0.170, -0.020, 0.796), (0.136, 0.018, 0.778), (0.084, 0.020, 0.768)), ((0.128, -0.026, 0.846), (0.164, -0.006, 0.838), (0.132, 0.034, 0.806), (0.080, 0.036, 0.770)), ((0.114, -0.018, 0.876), (0.138, 0.000, 0.882), (0.108, 0.041, 0.836), (0.066, 0.044, 0.772)), ((0.070, -0.012, 0.892), (0.082, 0.002, 0.906), (0.066, 0.045, 0.858), (0.036, 0.047, 0.774)), ((0, -0.010, 0.896), (0, 0.004, 0.912), (0, 0.047, 0.864), (0, 0.048, 0.774))]
    IN = [((0, 0.034, 0.776), (0.004, -0.020, 0.775), (0.004, -0.0385, 0.785), (0.004, -0.0415, 0.807))] + [((0.0, 0.034, 0.79), (r[0][0] * 0.62, 0.030 if i > 1 else -0.010, 0.80 + (r[0][2] - 0.80) * 0.55 if i > 1 else 0.778), (r[0][0] * 0.95 + (r[1][0] - r[0][0]) * 0.25, r[0][1] + 0.022 if i > 1 else r[0][1] + 0.003, r[0][2] + (0.004 if i > 1 else -0.020)), (r[0][0] * 0.985, r[0][1] + 0.0035, r[0][2] - 0.0012)) for i, r in list(enumerate(R))[1:]]
    mir = lambda L: L + [tuple((-p[0], p[1], p[2]) for p in r) for r in L[-2::-1]]
    wr = lambda U, V, P, fn: np.stack([0 * U, 0 * U, 0 * U], -1) + (noise(P.reshape(-1, 3), 0.045, 3, 3 if fn else 1).reshape(U.shape) * 0.006 * np.sin(np.clip(U, 0, 1) * math.pi))[..., None] * np.array([0.3, 0.5, 0.8])
    strip('hood', mir(R), c, (70, 260), (6, 22), None, None, fine=wr); strip('hoodin', mir(IN), pale, (60, 220), (4, 20), None, None, fine=lambda U, V, P, fn: wr(U, V, P, fn) * 0.9)
    zipper(B, 'zip', 0.082, 0.775, w=0.0062, teeth='#a08972', tape='#5a2a22', gap=0.0008, thick=0.002)
    m2 = mat('snap', '#c9ccd0', 0.8, True)
    zt = strip('zipneck', [[(-0.0062, -0.0485, z), (0, -0.0498, z), (0.0062, -0.0485, z)] for z in (0.772, 0.79, 0.806)][::1], bpy.data.materials['zipm'], (10, 30), None); LOW['zipneck'] = 'none'
    onto(box('pull', (0.007, 0.004, 0.034), mat('pull', '#d8d5cf', 0.7), (0, -0.053, 0.776), r=0.0015), cyl('slider', 0.006, 0.005, 0.004, m2, (0, -0.0495, 0.797), (90, 0, 0)))
    for sd in (1, -1): onto(place(cyl('snap%d' % sd, 0.0062, 0.0050, 0.003, m2, seg=32), (sd * 0.050, -0.0455, 0.792), (90, 0, 0)), cyl('snapc%d' % sd, 0.0030, 0.0030, 0.0008, mat('dark', '#3c3a38', 0.3), (sd * 0.050, -0.0485, 0.792), (90, 0, 0)))
    def fo(a, v, fine):
        k = 3.0 * sm(0.42, 0.5, v) * sm(0.66, 0.55, v) + 2.6 * sm(0.03, 0.08, v) * sm(0.30, 0.16, v) + 0.9; h = noise2(np.cos(a) * 1.1 + v * 3.0, v * 9 + np.sin(a) * 1.6 + np.cos(a) * 1.2, 91, 2) * 0.0042 * k * sm(1, 0.85, v); return np.clip(h, -0.012, 0.010) * sm(0.05, 0.08, v) + (0.003 * sm(0.052, 0.048, v) if fine else 0)
    for sd in (1, -1):
        arm(sd, 0.135, 0.750, c, (lambda a, v, fine, sd=sd: fo(a + (sd < 0) * 2.0, v, fine)), 17, pale, r0=(0.030, 0.033), r1=(0.036, 0.040), xb=0.204, wide=0.043)
        onto(place(cyl('csnap%d' % sd, 0.005, 0.004, 0.0025, m2, seg=24), (sd * 0.206, -0.051, 0.150), (90, 0, 0)))
    hanger(H, 0.893, B, '#e6ddcd')



# ------------------------------------------------------------------ shoes: an upper that wraps from the sole up to the hole for your foot, and down inside. In millimetres till the end; the one with its outside to +x, then its mirror
from scipy.interpolate import CubicSpline
from mathutils.bvhtree import BVHTree
def lin(c): c = np.asarray(c, 'f8'); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def hx(c): return np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def coat(c, new, f): f = np.clip(np.asarray(f, 'f8'), 0, 1)[..., None]; return c * (1 - f) + np.asarray(hx(new) if isinstance(new, str) else new) * f
def paint(o, col, gloss):
    """a colour (as on a screen) and a shine for every point of the detailed one (for mat(make=painted))"""
    a = o.data.attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([lin(col), np.broadcast_to(np.asarray(gloss, 'f8'), (len(col),))[:, None]], 1).astype('f4').ravel())
def painted(bump=None):
    def make(n): a = n.new('ShaderNodeAttribute', attribute_name='Col'); return dict(col=a.outputs['Color'], gloss=a.outputs['Alpha'], bump=bump(n) if bump else None)
    return make
def line(a, b, P, half=None):
    """how far each (a, b) is from the line through the points P, and how far along it that is"""
    P = np.asarray(curve([tuple(p) for p in P], 8)); q = np.stack([np.ravel(a), np.ravel(b)], 1); D = np.full(len(q), 1e9); L = np.zeros(len(q)); at_ = 0.0
    for p, r in zip(P, P[1:]): d = r - p; l = math.hypot(*d); t = np.clip(((q - p) @ d) / max(1e-9, l * l), 0, 1); e = np.linalg.norm(q - p - t[:, None] * d, axis=1); k = e < D; D = np.where(k, e, D); L = np.where(k, at_ + t * l, L); at_ += l
    return D.reshape(np.shape(a)), L.reshape(np.shape(a))
MM = 0.001
TR = [  # a low trainer, 270 long: toe .. heel, round the outside; each: where it meets the sole, then up to the rim (five points)
    [(0, -128, 27), (0, -128.5, 40), (0, -108, 55), (0, -60, 71), (0, -4, 95)], [(17, -125, 27), (17, -125, 40), (15, -105, 55), (9, -57, 71), (6, -4, 95)], [(32, -114, 27), (32, -114, 41), (27, -96, 55), (16, -50, 71.5), (12, -4, 94.5)], [(42, -95, 27), (42.5, -94, 42), (36, -79, 56), (22, -40, 74), (17, -3, 94)], [(47, -68, 27), (48, -67, 43), (42, -56, 60), (28, -24, 79), (21, 1, 93)], [(47, -36, 27), (48, -35, 45), (43, -28, 65), (33, -8, 83), (26, 7, 91)], [(42, 0, 27), (43, 0, 47), (40, 6, 66), (35, 12, 81), (30, 19, 86)], [(37, 34, 27), (38, 35, 48), (37, 38, 62), (35, 40, 73), (31, 42, 77)], [(35, 66, 27), (36, 67, 49), (36, 69, 62), (34.5, 70, 73), (30, 70, 77)], [(34, 94, 27), (35, 96, 51), (34.5, 97, 66), (32, 97, 81), (27, 95, 87)], [(24, 118, 27), (25, 121, 52), (24, 119, 71), (21, 115, 90), (17, 109, 97)], [(0, 129, 27), (0, 132, 53), (0, 129, 73), (0, 125, 92), (0, 117.5, 100)]]
class Shoe:
    """T: the stations; med: how much narrower its inside is; inner(ring) goes on down inside. After make(): .o the upper; .P .N where its skin is (mm)"""
    def __init__(s, T, vr, deep, med=0.93, fl=30, inn=((0.90, 3), (0.80, 2), (0.76, -14))):
        A = np.array(T, 'f8'); rim = A[:, -1]; c = np.array([0, rim[:, 1].mean() * 0.4 + (rim[:, 1].min() + rim[:, 1].max()) * 0.3, 0]); R = []
        for k, dz in inn: q = (rim - c) * (k, k, 1) + c; q[:, 2] = rim[:, 2] + dz; R.append(q)
        for k, z in ((0.74, fl + deep), (0.5, fl), (0.02, fl)): q = (rim - c) * (k, k, 0) + c; q[:, 2] = z; R.append(q)
        A = np.concatenate([A, np.stack(R, 1)], 1); M = A[-2:0:-1] * (-med, 1, 1); s.A = np.concatenate([A, M, A[:1]]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.A[:, 0, :2], axis=0), axis=1))]; s.u = d / d[-1]; s.sp = CubicSpline(s.u, s.A, axis=0, bc_type='periodic'); s.vr = np.r_[vr, 1.02 * np.array([vr[-1]] * 6) + 0]; r = vr[-1]; s.vr = np.r_[vr, r + (1 - r) * np.array([0.10, 0.22, 0.42, 0.70, 0.88, 1.0])]; s.rim = r
    def at(s, u, v): Q = np.moveaxis(s.sp(np.asarray(u) % 1.0), 1, 0); return _P(s.vr, Q, axis=0)(v)
    def upper(s, m, detail, hi=(400, 220), lo=20, lv=None, name='upper'):
        """detail(x, y, z, u, v) -> how far each point's pushed out (mm), its colour, its shine"""
        f = lambda U, V, fine: tuple(np.moveaxis(s.at(U[0], V[:, 0]), -1, 0)); o = sheet(name, f, hi, None, m, wrap=True, lu=np.linspace(0, 1, lo + 1), lv=lv or s.vr, join=False); P, K = pts(o), normals(o); U, V = [q.ravel() for q in np.meshgrid(np.linspace(0, 1, hi[0] + 1), np.linspace(0, 1, hi[1] + 1))]
        ins = mat('shoeinside', '#808080', texel=0.45); me = LOW[name].data; me.materials.append(ins); lv_ = lv or list(s.vr); me.polygons.foreach_set('material_index', [1 if lv_[i // lo] > s.rim + 0.03 else 0 for i in range(len(me.polygons))])      # (inside gets a smaller share of the picture)
        h, c, g = detail(*P.T, U, V); P = P + K * np.asarray(h)[:, None]; setpts(o, P); paint(o, c, g); b = bmesh.new(); b.from_mesh(LOW[name].data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=0.02); b.to_mesh(LOW[name].data); b.free(); s.o = o; F = [p.vertices[:] for p in o.data.polygons]; s.bvh = BVHTree.FromPolygons([Vector(p) for p in P], F); return o
    def on(s, x, y, up=0.0, dirn=(0, 0, -1)):
        """the point on its skin straight below (x, y), lifted up mm along its normal; and that normal"""
        h = s.bvh.ray_cast(Vector((x, y, 0)) - Vector(dirn) * 200, Vector(dirn)); q, n = h[0], h[1]
        if q is None: return Vector((x, y, 60)), Vector((0, 0, 1))
        n = n if n.dot(Vector(dirn)) < 0 else -n; return q + n * up, n
    def lace(s, name, A, w, m, thick=1.6, up=1.6, arch=1.2, n=9):
        """a lace lying across it through the points (x, y)"""
        C = curve([tuple(a) for a in A], max(2, n // (len(A) - 1))); P, W = [], []
        for i, c in enumerate(C): t = i / (len(C) - 1); p, k = s.on(c[0], c[1], up + arch * math.sin(t * math.pi)); P.append(p); W.append(k)
        P2 = [p - k * 2.0 * abs(2 * i / (len(P) - 1) - 1) ** 10 for i, (p, k) in enumerate(zip(P, W))]
        for i in range(len(P)): d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); W[i] = tuple(W[i].cross(d).normalized())
        P = P2
        return onto(ribbon(name, [tuple(p) for p in P], w, m, W, 3, 1, thick))
    def sole(s, m, prof, lo=30, lv=None, cap='#8a8a86', hi=(260, 70), grow=0.0):
        """prof: [(v, how far out from the upper's edge, z)]"""
        o_ = by(*[(p[0], p[1]) for p in prof]); z_ = by(*[(p[0], p[2]) for p in prof])
        def edge(u): q = s.sp(u % 1.0)[:, 0, :2]; d = s.sp((u + 0.004) % 1.0)[:, 0, :2] - s.sp((u - 0.004) % 1.0)[:, 0, :2]; d = d / np.linalg.norm(d, axis=1)[:, None]; return q, np.stack([d[:, 1], -d[:, 0]], 1)
        def f(U, V, fine): q, k = edge(U[0]); w = at(o_, V[:, 0])[:, None, None]; p = q[None] + k[None] * w; return p[..., 0], p[..., 1], np.broadcast_to(at(z_, V[:, 0])[:, None], U.shape)
        o = sheet('sole', f, hi, None, m, wrap=True, lu=np.linspace(0, 1, lo + 1), lv=lv or [p[0] for p in prof])
        def c(U, V, fine): x, y, z = f(U, 0 * V, fine); k = V * 0.999 + 0.001; return x * k, y * k, z * 0 + prof[0][2]
        sheet('solecap', c, (40, 2), None, mat('soleunder', cap, 0.15, texel=0.4), wrap=True, lu=np.linspace(0, 1, lo + 1), lv=[0, 1]); return o
    def tongue(s, m, P, w, arch=5, hi=(40, 90), lo=(4, 6), corner=0.55, name='tongue', detail=None, lv=None):
        """P: [(y, z)] along its middle, from under the laces up and over its top and down behind"""
        C = _P(np.linspace(0, 1, len(P)), np.asarray(P, 'f8'), axis=0)
        def f(U, V, fine): q = U * 2 - 1; c = C(V[:, 0]); t = V; k = np.clip(np.abs(t - corner) / 0.30, 0, 1); ww = w * (0.60 + 0.40 * np.sqrt(1 - (1 - k) ** 2)) * (0.60 + 0.40 * sm(0.0, 0.34, t)); return q * ww, c[:, 0][:, None] + 0 * U, c[:, 1][:, None] - arch * q ** 2 - 3.0 * np.abs(q) ** 6 * (1 - k)
        o = sheet(name, f, hi, lo, m, join=False, lv=lv)
        if detail: q = pts(o); U, V = [a.ravel() for a in np.meshgrid(np.linspace(0, 1, hi[0] + 1), np.linspace(0, 1, hi[1] + 1))]; h, c, g = detail(*q.T, U, V); setpts(o, q + normals(o) * np.asarray(h)[:, None]); paint(o, c, g)
        return o
def pair(H, gap, yaw=4, spring=5.0, bend=5.0, y0=-60, floor=0.0, L=None):
    """everything made so far is one shoe in mm (its outside to +x): stood right (its toe up a little and turned in), to size (H high, L long, metres), and its mirror beside it"""
    lows = {q.name for q in LOW.values() if not isinstance(q, str)}; O_ = [o for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in lows]; low = min(pts(o)[:, 2].min() for o in O_); top = max(pts(o)[:, 2].max() for o in O_) - low; y = np.concatenate([pts(o)[:, 1] for o in O_]); kz = H / top; ky = L / (y.max() - y.min()) if L else kz; my = (y.max() + y.min()) / 2
    def f(P): t = np.clip((y0 - P[:, 1]) / 75, 0, 1.4); x = P[:, 0] - bend * t ** 2; z = P[:, 2] + spring * t ** 2 * np.clip(1.15 - P[:, 2] / 160, 0.2, 1); return np.stack([x * ky, (P[:, 1] - my) * ky, (z - low) * kz], 1)
    for o in list(O_):
        if o.get('words'): q = _dup2(o); LOW[q.name] = 'none'; O_.append(q)
    for o in O_: warp(o, f); place(o, (gap / 2, 0, 0), (0, 0, yaw))
    for o in O_:
        if o.get('words') and not o.name.endswith('_m'): continue
        l = LOW.get(o.name); q = _dup2(o); LOW[q.name] = l if l is None or isinstance(l, str) else _dup2(l)
        if LOW[q.name] is None: del LOW[q.name]
        if o.get('words'): bpy.data.objects.remove(o)
def _dup2(o): q = o.copy(); q.data = o.data.copy(); q.name = o.name + '_m'; bpy.context.scene.collection.objects.link(q); q.data.transform(Matrix.Scale(-1, 4, (1, 0, 0))); q.data.flip_normals(); q.data.update(); return q
def rowsof(P, dash=None):
    """how strongly a stitch shows at (how far off, how far along)"""
    return None
def stitch(d, l, w=0.65, on=3.0, off=2.0): return sm(w + 0.35, w - 0.25, d) * (sm(0, 0.5, l % (on + off)) * sm(on, on - 0.5, l % (on + off)))
LV = [0, 0.14, 0.30, 0.50, 0.72, 0.76, 0.86, 0.94, 1.0]; VR = [0, 0.14, 0.30, 0.50, 0.72]


@thing('white-trainers', tex=384, tris=2400, cage=0.006, view=(38, 26), **O)
def whitetrainers():
    S_ = Shoe(TR, VR, 14, inn=((0.93, 2.5), (0.84, 1.5), (0.80, -14))); W = '#eeeff1'; leather = mat('leather', make=painted(lambda n: n.bump(n.add(n.noise(1.6 * MM, 4), n.mul(n.noise(6 * MM, 2), 0.4)), 0.35 * MM)))
    leather = mat('leather')
    def det(x, y, z, u, v):
        X = np.abs(x); out = v < S_.rim; c = np.tile(hx(W), (len(x), 1)); g = np.full(len(x), 0.38); h = 0 * x; top = z > 50
        ey, _ = line(X, y, [(33, 14), (29, -8), (27, -34), (25, -58), (17, -73), (0, -77)]); inside = (X < np.interp(y, [-77, -73, -58, -34, -8, 14], [0, 17, 25, 27, 29, 33])) & (y > -77) & (y < 14) & (z > 56)
        mg, _ = line(y, z, [(-140, 52), (-104, 52), (-66, 55), (-30, 45), (0, 35), (22, 26)]); low = z < np.interp(y, [-140, -104, -66, -30, 0, 22], [52, 52, 55, 45, 35, 26]); q1, _ = line(y, z, [(-52, 50), (-20, 54), (20, 51), (60, 56), (100, 66), (132, 70)]); hl, _ = line(y, z, [(64, 26), (72, 44), (92, 62), (134, 66)]); heel = (y > 64) & (z < np.interp(y, [64, 72, 92, 134], [26, 44, 62, 66]))
        h = h + 0.9 * (inside & out) + 0.8 * (low & out) + 0.7 * (heel & out); gap = np.where((X < np.interp(y, [-66, -4], [10, 13])) & (y > -66) & (y < 0) & out, 1.0, 0); h = h - 2.2 * gap; tx, _ = line(X, y, [(11.5, 0), (11, -40), (9.5, -66), (0, -68)])
        for d in (ey * 1 + 99 * ~((z > 54) & (y < 20)), mg, q1 + 99 * inside + 99 * low, hl): e = np.exp(-(d / 1.0) ** 2) * out; h = h - 0.7 * e; c = coat(c, '#c3c6cb', e * 0.62)
        e = np.exp(-(tx / 1.1) ** 2) * out * (z > 54) * (y < 6); c = coat(c, '#c3c6cb', e * 0.7)
        px, py = (X + 3) % 6 - 3, (y + 3) % 6 - 3; dot = sm(1.25, 0.6, np.hypot(px, py)) * (X < 17) * (y > -108) * (y < -82) * out; c = coat(c, '#9ea2a8', dot); h = h - dot * 0.5
        for i in range(7): d = np.hypot(X - 18.5, y - (-62 + i * 8.9)); c = coat(c, '#54575c', sm(2.0, 1.1, d) * out * (z > 54))
        c = coat(c, '#e4e6e8', ~out); c = coat(c, '#77797d', sm(S_.rim + 0.14, S_.rim + 0.23, v)); g = np.where(out, g, 0.06); return h, c, g
    S_.upper(leather, det, lo=30, lv=LV)
    def rubber(n): u, v, _ = n.xyz(n.uv()); ln = n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.80)), 0.012, 0.03, 1, 0), 1.0); return dict(col=n.mix('#e9eaeb', '#bfc2c6', n.mul(ln, 0.7)), gloss=0.35, bump=n.bump(n.math('SUBTRACT', n.mul(n.noise(1.2 * MM, 3), 0.1), ln), 0.9 * MM))
    S_.sole(mat('rubber', make=rubber), [(0, -1, 0), (0.08, 3.2, 1.2), (0.5, 4.6, 14), (0.88, 4.2, 28), (0.96, 3.2, 29.6), (1, -1.5, 30)], lv=[0, 0.08, 0.5, 0.9, 1])
    lac = mat('lace', make=lambda n: dict(col='#f4f4f3', gloss=0.08, bump=n.bump(n.wave(1.3 * MM, 'DIAGONAL'), 0.35 * MM)))
    def ton(x, y, z, u, v): e = np.maximum(np.abs(u * 2 - 1), 0); c = np.tile(hx(W), (len(x), 1)); d = np.abs(e - 0.80); c = coat(c, '#c6c9cd', np.exp(-(d / 0.05) ** 2) * 0.6); return 1.8 * np.sqrt(np.clip(1 - e ** 4, 0, 1)), c, 0.25
    S_.tongue(leather, [(-14, 88), (-4, 97), (6, 107), (13, 113), (18, 113), (17, 104), (10, 90)], 23, detail=ton)
    for i in range(7):
        y = -62 + i * 8.9; S_.lace('l%d' % i, [(-19, y), (0, y + 3), (19, y + 6.5)], 5.2, lac, 1.7, 1.5)
        if i < 6: S_.lace('k%d' % i, [(19, y + 1), (0, y + 5), (-19, y + 9)], 5.0, lac, 1.5, 0.5, 0.8)
    pair(0.10, 0.104, 5, L=0.27)


@thing('jimmy-trainers', tex=384, tris=2400, cage=0.007, view=(-38, 20), **O)
def jimmytrainers():
    S_ = Shoe(TR, VR, 14, inn=((0.94, 2.5), (0.84, 1.5), (0.80, -14))); W = '#f1f1f0'; leather = mat('leather', make=painted(lambda n: n.bump(n.add(n.noise(1.4 * MM, 4), n.mul(n.noise(9 * MM, 2), 0.5)), 0.28 * MM))); NV = '#1b1e33'
    def det(x, y, z, u, v):
        X = np.abs(x); out = v < S_.rim; c = np.tile(hx(W), (len(x), 1)); g = np.full(len(x), 0.42); h = 0 * x
        ey, el = line(X, y, [(36, 12), (28.5, -12), (25.5, -40), (24, -60), (33, -74), (46, -86)]); q = np.interp(X, [0, 17, 24, 33, 46], [-70, -68, -62, -74, -86]); quarter = (y > q)
        fr, _ = line(X, y, [(0, -69), (14, -68), (24, -61)]); cl, _ = line(y, z, [(24, 78), (44, 64), (70, 63), (96, 72), (112, 78)]); h = h + 0.7 * (quarter & out); gap = (X < np.interp(y, [-66, -4], [9.5, 12.5])) & (y > -66) & (y < 0) & out & (z > 54); h = h - 2.2 * gap; tx, _ = line(X, y, [(12, 0), (11, -40), (9.5, -66), (0, -68)])
        for d, k in ((ey, 1), (fr, 1), (cl, 0.7)): e = np.exp(-(d / 0.9) ** 2) * out * k; h = h - 0.7 * e; c = coat(c, '#b9bab9', e * 0.7)
        e = np.exp(-(tx / 1.1) ** 2) * out * (z > 54) * (y < 6); c = coat(c, '#b5b6b6', e * 0.8)
        tab = sm(-0.8, 0.8, y - 97 - 12 * sm(84, 66, z) ** 1.5) * sm(-0.8, 0.8, z - 66 - 3 * sm(20, 0, X)) * sm(S_.rim + 0.05, S_.rim + 0.045, v); c = coat(c, NV, tab); h = h + 0.9 * tab; g = np.where(tab > 0.5, 0.3, g)
        for i in range(7): d = np.hypot(X - 18, y - (-60 + i * 8.9)); c = coat(c, '#8d8e8e', sm(1.9, 1.0, d) * out * (z > 54))
        inn = ~out * (1 - tab); c = coat(c, '#dedcd6', inn); c = coat(c, '#6f6e6b', sm(S_.rim + 0.14, S_.rim + 0.23, v)); g = np.where(out, g, 0.1); return h, c, g
    S_.upper(leather, det, lo=30, lv=LV)
    def rubber(n):
        u, v, _ = n.xyz(n.uv()); ln = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.83)), 0.012, 0.028, 1, 0); st = n.mul(ln, n.map(n.wave(1 / 150, 'X', at=n.uv()), 0.35, 0.65)); return dict(col=n.mix('#ecebe8', '#b4b3b0', n.mul(ln, 0.75)), gloss=0.3, bump=n.bump(n.math('SUBTRACT', n.mul(st, 0.8), ln), 1.0 * MM))
    S_.sole(mat('rubber', make=rubber), [(0, -1, 0), (0.07, 2.4, 1.0), (0.5, 3.6, 14), (0.88, 4.0, 27), (0.96, 3.2, 29), (1, -1.5, 29.6)], lv=[0, 0.07, 0.5, 0.9, 1])
    lac = mat('lace', make=lambda n: dict(col='#f5f5f3', gloss=0.08, bump=n.bump(n.wave(1.3 * MM, 'DIAGONAL'), 0.35 * MM)))
    nav = mat('navyt', make=painted(lambda n: n.bump(n.noise(1 * MM, 3), 0.3 * MM)), texel=1.6)
    def ton(x, y, z, u, v): e = np.abs(u * 2 - 1); c = np.tile(hx(NV), (len(x), 1)); d = np.abs(e - 0.82); return 2.2 * np.sqrt(np.clip(1 - e ** 4, 0, 1)) - 0.5 * np.exp(-(d / 0.04) ** 2), coat(c, '#3a3f5c', np.exp(-(d / 0.035) ** 2) * 0.6), 0.22
    t = S_.tongue(nav, [(-14, 88), (-3, 99), (7, 112), (14, 120), (20, 120), (19, 108), (11, 90)], 25, detail=ton, lv=[0, 0.2, 0.36, 0.5, 0.62, 0.8, 1])
    tx = text('word', 'ZESPÀ', 7.6, 0.25, mat('silver', '#d5d8e2', 0.3, texel=1.6)); T_ = BVHTree.FromPolygons([Vector(p) for p in pts(t)], [p.vertices[:] for p in t.data.polygons])
    b = [box('w2', (17, 0.5, 1.1), mat('silver'), (0, 0, -6.2))]; 
    for o in (tx, *b):
        P = pts(o); Q = []
        for p in P: y = 4.2 + p[2] * 0.62; h = T_.ray_cast(Vector((p[0], y, 200)), Vector((0, 0, -1))); q = h[0] or Vector((p[0], y, 110)); Q.append(tuple(q + Vector((0, -0.6, 0.6)) * (0.8 - p[1] * 0.5)))
        setpts(o, np.array(Q)); onto(o); o['words'] = 1
    for i in range(7): y = -60 + i * 8.9; S_.lace('l%d' % i, [(-18.5, y + 0.5), (0, y + 1.5), (18.5, y + 2.8)], 5.4, lac, 1.8, 1.6)
    for i in range(6): y = -60 + i * 8.9; S_.lace('k%d' % i, [(12, y + 2), (0, y + 6), (-12, y + 9)], 4.4, lac, 1.0, -0.6, 0.4)
    pair(0.12, 0.120, 4, L=0.32)


@thing('nan-shoes', tex=384, tris=2400, cage=0.006, view=(40, 30), **O)
def nanshoes():
    S_ = Shoe(TR, VR, 14, inn=((0.92, 2.5), (0.82, 1.5), (0.78, -14)))
    def bump(n): return n.bump(n.add(n.noise(0.9 * MM, 4, 0.7), n.mul(n.noise(5 * MM, 3), 0.4)), 0.4 * MM)
    suede = mat('suede', make=painted(bump))
    def det(x, y, z, u, v):
        X = np.abs(x); out = v < S_.rim; c = np.tile(hx('#1c1c1e'), (len(x), 1)); g = np.full(len(x), 0.05); h = 0 * x; WH = '#e9e9e6'
        weave = (np.sin(y * 2.4) * np.sin(z * 2.4 + X)) * 0.10; cy = np.interp(X, [0, 14, 26, 38, 48], [-71, -68, -60, -47, -34]); cap = y < cy; eys = (X < np.interp(y, [-66, -30, 0, 16], [24, 25, 28, 34])) & (y > cy) & (z > 50) & (y < 22); hl = np.interp(z, [26, 40, 60, 74, 100], [48, 66, 82, 92, 90]); heel = y > hl; fox = z < np.interp(y, [-40, 0, 48], [38, 40, 45]); sued = (cap | eys | heel | (fox & (y > cy)))
        c = np.where(sued[:, None], hx('#0d0d0e'), c); h = np.where(sued, 0.9, weave) * out
        # the wave down the side
        sp = [(-31, 39), (-22, 36.5), (-10, 44), (6, 57), (20, 63), (44, 60), (66, 58), (90, 62)]; d, l = line(y, z, sp); wd = np.interp(l, [0, 8, 20, 60, 100, 130], [2.2, 4.0, 4.6, 4.4, 3.6, 2.4]); st = sm(wd + 0.4, wd - 0.4, d) * out * ~heel * ~eys * ~cap; c = coat(c, '#eeeeec', st); h = h + 1.1 * st; g = np.where(st > 0.5, 0.35, g)
        # white stitching
        T1 = [(0, -74), (14, -71), (27, -63), (39, -50), (50, -36)]; T2 = [(0, -77.5), (15, -74.5), (29, -66), (42, -53), (53, -40)]; E1 = [(35, 16), (28, 0), (25, -30), (23.5, -58)]; dd = [(line(X, y, T1), cap), (line(X, y, T2), cap), (line(X, y, E1), z > 52), (line(X, y, [(13.5, -2), (12, -40), (10.5, -62)]), z > 52), (line(y, z, [(-34, 34.5), (0, 36), (46, 42)]), True), (line(y, z, [(-30, 37.5), (0, 39.2), (44, 45)]), True), (line(y, z, [(51, 26), (69, 40), (85, 60), (95, 73), (93, 100)]), True)]
        for (a, b), ok in dd: q = stitch(a, b) * out * ok; c = coat(c, WH, q * 0.95); h = h + q * 0.25
        gap = (X < np.interp(y, [-64, -4], [9, 12])) & (y > -64) & (y < 0) & out & (z > 54); h = h - 2.0 * gap
        rim = sm(S_.rim - 0.006, S_.rim + 0.02, v); c = coat(c, '#e6e5e0', rim); c = coat(c, '#b59f6d', sm(S_.rim + 0.13, S_.rim + 0.20, v)); g = np.where(out, g, 0.08); return h, c, g
    S_.upper(suede, det, lo=30, lv=LV)
    def rubber(n): u, v, _ = n.xyz(n.uv()); ln = n.mul(n.map(v, 0.775, 0.785), n.map(v, 0.865, 0.875, 1, 0)); return dict(col=n.mix('#eeeeec', '#0c0c0d', ln), gloss=0.3, bump=n.bump(ln, 0.3 * MM))
    S_.sole(mat('rubber', make=rubber, texel=1.7), [(0, -1, 0), (0.07, 3.0, 1.0), (0.5, 4.2, 14), (0.9, 4.0, 28.5), (0.97, 3.0, 30.4), (1, -1.5, 31)], lv=[0, 0.07, 0.5, 0.92, 1], cap='#c79b6a')
    lac = mat('lace', make=lambda n: dict(col='#f6f6f4', gloss=0.06, bump=n.bump(n.wave(1.2 * MM, 'DIAGONAL'), 0.4 * MM)))
    def ton(x, y, z, u, v): e = np.maximum(np.abs(u * 2 - 1), 0); c = np.tile(hx('#0f0f10'), (len(x), 1)); k = np.where((v < 0.62), 1, 0); a = np.abs(np.maximum(e, np.clip((v - 0.10) / 0.46, 0, 1) ** 5 * 0.98) - 0.84); l = v * 60 + e * 0; q = sm(0.05, 0.02, a) * k * (((v * 26 + (e < 0.6) * u * 12) % 1) < 0.6); return 1.8 * np.sqrt(np.clip(1 - e ** 4, 0, 1)), coat(c, '#e9e9e6', q * 0.9), 0.05
    S_.tongue(suede, [(-14, 88), (-4, 97), (6, 107), (13, 114), (18, 115), (17, 104), (10, 90)], 24, detail=ton)
    for i in range(5):
        y = -59 + i * 10.9; S_.lace('k%d' % i, [(20, y), (0, y + 5), (-20, y + 11)], 8.2, lac, 1.4, 0.7, 0.9)
    for i in range(5):
        y = -59 + i * 10.9; S_.lace('l%d' % i, [(-20, y), (0, y + 5), (20, y + 11)], 8.2, lac, 1.7, 2.1, 1.3)
    pair(0.09, 0.100, 5, L=0.24)


UG = [[(0, -117, 26), (0, -121, 39), (0, -101, 60), (0, -42, 84), (0, 10, 108), (0, 6, 158)], [(17, -113, 26), (18, -117, 39), (16, -97, 60), (12, -39, 84), (12, 11, 108), (12, 7.5, 158)], [(31, -103, 26), (33, -106, 40), (29, -87, 61), (21, -32, 85), (22, 16, 109), (23, 12, 158)], [(42, -82, 26), (45, -84, 42), (40, -68, 64), (31, -17, 87), (33, 26, 110), (34, 22, 158)], [(47, -52, 26), (50, -53, 45), (46, -40, 69), (39, 5, 91), (41, 41, 112), (42, 38, 158)], [(46, -16, 26), (49, -16, 47), (46, -6, 72), (44, 30, 94), (45, 58, 113), (46, 57, 158)], [(42, 18, 26), (45, 20, 48), (44, 27, 74), (44, 52, 96), (45, 73, 114), (45, 75, 158)], [(39, 50, 26), (42, 53, 49), (42, 58, 75), (43, 74, 97), (42, 88, 115), (42, 91, 158)], [(37, 82, 26), (40, 86, 50), (40, 89, 76), (38, 95, 98), (36, 102, 115), (36, 104, 158)], [(23, 108, 26), (25, 113, 50), (25, 114, 76), (22, 114, 98), (20, 115, 115), (20, 116, 158)], [(0, 118, 26), (0, 124, 50), (0, 124, 76), (0, 121, 98), (0, 120, 115), (0, 121, 158)]]
@thing('uggs', tex=384, tris=2500, cage=0.008, view=(-55, 14), **O)
def uggs():
    S_ = Shoe(UG, [0, 0.10, 0.22, 0.38, 0.50, 0.70], 14, 0.95, inn=((0.92, 3), (0.82, 0), (0.78, -30)))
    suede = mat('suede', make=painted(lambda n: n.bump(n.add(n.noise(1.2 * MM, 5, 0.75), n.mul(n.noise(12 * MM, 3), 0.7)), 0.9 * MM)))
    def det(x, y, z, u, v):
        out = v < S_.rim; Q = np.stack([x, y, z], 1); n1 = noise(Q, 26, 2, 4); n2 = noise(Q, 5, 5, 3); c = hx('#bd7433') + (n1 * 0.11 + n2 * 0.05)[:, None] * np.array([1.0, 0.92, 0.75]); h = n1 * 1.6; g = np.full(len(x), 0.04)
        a, la = line(y, z, [(0, 111), (22, 108), (46, 99), (66, 88), (74, 82), (76, 74), (74, 52), (73, 28)]); b, lb = line(y, z, [(76, 82), (96, 86), (130, 87)]); w, _ = line(y, z, [(-130, 28.5), (130, 28.5)]); bk, _ = line(np.abs(x), z, [(0, 86), (0, 170)])
        for d, l in ((a, la), (b, lb)): r = np.sqrt(np.clip(1 - (d / 2.4) ** 2, 0, 1)) * out; h = h + r * 2.0 - 0.9 * np.exp(-((d - 3.2) / 1.0) ** 2) * out; c = coat(c, '#c98a4c', r * 0.5); c = coat(c, '#7d4718', np.exp(-((d - 3.0) / 1.0) ** 2) * out * 0.75); q = stitch(d, l, 0.8, 3.2, 1.8) * out; c = coat(c, '#e3b67e', q * 0.7)
        welt = sm(35.5, 34, z) * out; h = h + welt * 2.4 * np.sqrt(np.clip(1 - ((z - 29) / 6.8) ** 2, 0, 1)); c = coat(c, '#a9632b', welt * 0.8); q = stitch(np.abs(z - 31.5), np.cumsum(np.zeros(len(x))) + u * 620, 0.7, 3.0, 2.0) * out; c = coat(c, '#dfb27c', q * 0.8); c = coat(c, '#6c3c14', np.exp(-((z - 36.3) / 0.9) ** 2) * out * 0.7)
        tab = np.minimum(1, sm(9.5, 8.7, np.hypot((y - 84) * 0.9, z - 134))) * (np.abs(x) > 20) * out; h = h + tab * 1.6; e = np.exp(-((np.hypot((y - 84) * 0.9, z - 134) - 6.6) / 0.7) ** 2) * (np.abs(x) > 20) * out; c = coat(c, '#8a5220', e * 0.7)
        c = coat(c, '#f3e6cb', ~out); c = coat(c, '#8d7c60', sm(S_.rim + 0.12, S_.rim + 0.24, v)); return h, np.clip(c, 0, 1), g
    S_.upper(suede, det, lo=26, lv=[0, 0.05, 0.10, 0.22, 0.38, 0.50, 0.60, 0.70, 0.78, 0.92, 1.0], hi=(420, 300))
    def foam(n): u, v, _ = n.xyz(n.uv()); return dict(col=n.ramp(n.add(n.mul(n.noise(14 * MM, 4), 0.6), n.mul(v, 0.3)), [(0.3, '#dcc288'), (0.7, '#ecd9aa')]), gloss=0.12, bump=n.bump(n.noise(1.4 * MM, 4, 0.7), 0.5 * MM))
    so = S_.sole(mat('foam', make=foam), [(0, 0, 4), (0.05, 3.6, 4.8), (0.3, 5, 9), (0.86, 5, 24.5), (0.96, 4.2, 26.5), (1, -2, 27)], lv=[0, 0.05, 0.86, 0.96, 1], cap='#cdb27a')
    P = pts(so); P[:, 2] += np.where(P[:, 2] < 9, 3.0 * sm(0.35, 0.7, 0.5 + 0.5 * np.sin(P[:, 1] / 11.5 * TAU)) * sm(9, 5, P[:, 2]), 0); setpts(so, P)
    # the fleece round the top
    fl = mat('fleece', make=lambda n: (lambda a, b: dict(col=n.ramp(n.add(n.mul(a, 0.6), n.mul(b, 0.4)), [(0.28, '#e8d8b8'), (0.45, '#f6ecd6'), (0.62, '#fffbf2')]), gloss=0.03, bump=n.bump(n.add(a, b), 1.1 * MM)))(n.noise(3.2 * MM, 5, 0.75, distort=2.0), n.noise(9 * MM, 3)))
    ed = [tuple(p) for p in S_.at(np.linspace(0, 1, 23)[:-1], np.array([S_.rim]))[0] * (0.955, 1, 1) + (0, 0, 2.5)]
    t = tube('fleece', ed, 7.8, fl, 28, 6, 14, 1, closed=True); _outward(t); _outward(LOW['fleece']); puff(t, lambda P, N_: noise(P, 7, 4, 4) * 4.4 + np.abs(noise(P, 2.6, 8, 2)) * 2.0)
    LOW['fleece'].data.transform(Matrix.Identity(4)); q = LOW['fleece']; puff(q, lambda P, N_: 0.6 + noise(P, 14, 4, 1) * 2.5)
    # the ribbon round the back and its bow
    rb = mat('ribbon', make=lambda n: (lambda u, v, _: dict(col=n.mix(n.ramp(n.noise(9 * MM, 3), [(0.3, '#8f5418'), (0.7, '#b5722a')]), '#6f3f10', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)), 0.42, 0.46)), gloss=0.42, bump=n.bump(n.wave(0.03, 'Y', at=n.uv()), 0.25 * MM)))(*n.xyz(n.uv())))
    bk = [(38, 88, 134), (33, 109, 134), (17, 121, 134), (0, 124.5, 134), (-17, 121, 134), (-32, 109, 134), (-36, 88, 134)]; onto(ribbon('band', bk, 9, rb, (0, 0, 1), 6, 1, 0.8)); z = 135; y = 127
    for sd in (1, -1):
        ribbon('loop%d' % sd, [(0, y, z), (sd * 10, y + 5, z + 5), (sd * 22, y + 9, z + 8), (sd * 27, y + 5, z + 7), (sd * 20, y + 1, z + 4), (sd * 8, y + 1, z + 1), (0, y + 0.5, z)], 12, rb, [(0, 0.1, 1), (0, 0.2, 1), (0, 0.3, 1), (0, 0.2, 1), (0, 0, 1), (0, 0, 1), (0, 0, 1)], 6, 1, 0.8)
        ribbon('tail%d' % sd, [(0, y + 2, z), (sd * 8, y + 6, z - 9), (sd * 15, y + 9, z - 22), (sd * 21, y + 8, z - 36)], 12.5, rb, [(0.6, 0.0, sd * 0.5), (0.8, 0.1, sd * 0.45), (0.86, -0.1, sd * 0.42), (0.9, 0, sd * 0.45)], 8, 1, 0.8)
    ball('knotb', 5.5, rb, (0, y + 2.5, z), (1.05, 0.8, 1.15), sub=3, lo=1)
    pair(0.17, 0.112, 5, 5, 5, L=None)



# ------------------------------------------------------------------ folded things: a sheet folded along a path seen from the side (y, z), so many metres thick, so wide; its pattern follows the cloth round the folds
def arc(y, z, r, a0, a1, n=12): return [(y + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r, z + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r) for i in range(n + 1)]
def four(t, H, yf, yb, back=(0, 0, 0, 0), curl=0.004):
    """folded in half and in half again: four layers, both folds at the front. yf, yb: its front and back; back: how much shorter each layer is behind (top to bottom)"""
    g = (H - t) / 3; z = [H - t / 2 - g * i for i in range(4)]; R = (z[0] - z[3]) / 2; r = (z[1] - z[2]) / 2; yb -= t / 2; cy = yf + t / 2 + R; ci = yf + t * 1.5 + R * 0.25 + r; m = yf * 0.3 + yb * 0.7
    return [[(yb - back[0], z[0] - curl), (m, z[0])] + arc(cy, (z[0] + z[3]) / 2, R, 90, 270) + [(m, z[3]), (yb - back[3] - r, z[3])] + (arc(yb - back[3] - r, (z[2] + z[3]) / 2, (z[2] - z[3]) / 2, -90, 90, 8) if back[3] == back[2] else [(yb - back[3], z[3])]), [(yb - back[2] - r, z[2]), (m, z[2])] + arc(ci, (z[1] + z[2]) / 2, r, 270, 90, 8) + [(m, z[1]), (yb - back[1], z[1] - curl * 0.6)]]
def folded(name, paths, t, wide, m, detail=None, res=0.0014, tris=800, cut=None, wob=0.002, seed=1, r=None, edge=0.003):
    """wide(s, y, z): half its width there (s: how far along the cloth). cut(x, y, z): anything taken off it. detail(x, y, z, s, up) -> bumps (metres), colour, shine; up: how much it faces up"""
    from skimage.measure import marching_cubes
    A = np.concatenate([np.array(p) for p in paths]); h = res; lo, hi = A.min(0) - t * 0.9, A.max(0) + t * 0.9; ys = np.arange(lo[0], hi[0] + h, h); zs = np.arange(lo[1], hi[1] + h, h); Y, Z = np.meshgrid(ys, zs, indexing='ij'); D = np.full(Y.shape, 9.0); SS = np.zeros(Y.shape); s0 = 0
    def far(Y, Z):
        D = np.full(Y.shape, 9.0); SS = np.zeros(Y.shape); s0 = 0
        for p in paths:
            for a, b in zip(p, p[1:]):
                a, b = np.array(a), np.array(b); d = b - a; l = math.hypot(*d)
                if l < 1e-7: continue
                k = np.clip(((Y - a[0]) * d[0] + (Z - a[1]) * d[1]) / (l * l), 0, 1); e = np.hypot(Y - a[0] - k * d[0], Z - a[1] - k * d[1]); q = e < D - 1e-6; D = np.where(q, e, D); SS = np.where(q, s0 + k * l, SS); s0 += l
            s0 += 0.05
        return D, SS
    D, SS = far(Y, Z); W = max(np.max(wide(SS, Y, Z)), 0.05) + t; xs = np.arange(-W, W + h, h); X = xs[:, None, None]; r = r or t * 0.42
    wx = np.stack([wide(SS, Y, Z) + edge * noise2(SS / 0.09, 0 * SS + sd * 3, seed + sd, 2) for sd in (0, 1)]); hx_ = np.where(X < 0, wx[0][None], wx[1][None]); a = D[None] - t / 2 + r; b = np.abs(X) - hx_ + r; d = np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - r
    if cut: d = S.cut(0.003, d, cut(X, Y[None], Z[None]))
    V, F, _, _ = marching_cubes(d.astype('f4'), 0.0, spacing=(h, h, h)); V = V + (xs[0], ys[0], zs[0]); o = mesh(name, V, F, m, 180); _outward(o); q = _dup(o, name + '_lo'); P, K = pts(o), normals(o); _, ss = far(P[:, 1], P[:, 2]); H = hi[1] - t * 0.4
    if detail: hh, c, g = detail(P[:, 0], P[:, 1], P[:, 2], ss, K[:, 2], K); hh = np.broadcast_to(hh, (len(P),)); setpts(o, P + K * hh[:, None]); paint(o, c, g)
    lift = lambda P: np.c_[P[:, :2] + 0.0, P[:, 2] + np.clip(P[:, 2] / H, 0, 1.1) * noise(P * (1, 1, 0), 0.10, seed, 2) * wob * 2]
    b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(q.data); b.free(); md = q.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, tris / _tris(q.data)); bpy.context.view_layer.update(); _apply(q); shade(q, 180)
    for z in (o, q): setpts(z, lift(pts(z)))
    LOW[o.name] = q; o['top'] = float(H); s_ = lambda x, y: float(lift(np.array([[x, y, H]]))[0, 2] - H); return o, lift
def grain(size, deep, d2=None): return painted(lambda n: n.bump(n.add(n.noise(size, 5, 0.7), n.mul(n.noise(size * 5, 3), 0.5)), deep))
def oval(name, path, w, m, detail, z, hi=(300, 24), lo=(24, 3), thick=0.004, closed=True, arch=0.5):
    """a flat band along a loop (x, y) lying at height z(x, y), rounded across: a neck's ribbing. detail(x, y, z, along, across)"""
    C = CubicSpline(np.linspace(0, 1, len(path) + (1 if closed else 0)), np.array(list(path) + ([path[0]] if closed else [])), axis=0, bc_type='periodic' if closed else 'natural')
    def f(U, V, fine): p = C(U[0]); d = C(U[0], 1); d = d / np.linalg.norm(d, axis=1)[:, None]; k = np.stack([d[:, 1], -d[:, 0]], 1); q = (V - 0.5) * 2; x = p[:, 0] + k[:, 0] * q * w / 2; y = p[:, 1] + k[:, 1] * q * w / 2; return x, y, z(x, y) + thick * np.sqrt(np.clip(1 - np.abs(q) ** (2 / arch), 0, 1)) - 0.0012 * (np.abs(q) > 0.999)
    o = sheet(name, f, hi, lo, m, wrap=closed, join=False, lv=[0, 0.12, 0.5, 0.88, 1] if lo[1] == 4 else [0, 0.16, 0.84, 1])
    for q in (o, LOW[name]):
        if normals(q)[:, 2].mean() < 0: q.data.flip_normals(); q.data.update()
    P, K = pts(o), normals(o); U, V = [q.ravel() for q in np.meshgrid(np.linspace(0, 1, hi[0] + 1), np.linspace(0, 1, hi[1] + 1))]; h, c, g = detail(*P.T, U, V); setpts(o, P + K * np.asarray(h)[:, None]); paint(o, c, g); return o


@thing('towel', tex=256, tris=900, cage=0.008, view=(-35, 24), **O)
def towel():
    def det(x, y, z, s_, up, K):
        P = np.stack([x, y, z], 1); a = noise(P, 0.0042, 3, 3); b = noise(P, 0.03, 5, 2); hem = np.exp(-((np.abs(x) - 0.158) / 0.0016) ** 2); c = hx('#ededeb') + (a * 0.022 + b * 0.012)[:, None] - hem[:, None] * 0.06; return a * 0.0010 + b * 0.0012 - hem * 0.0012, np.clip(c, 0, 1), 0.03
    m = mat('terry', make=painted(lambda n: n.bump(n.add(n.voronoi(0.0026), n.noise(0.0014, 4, 0.7)), 0.0018))); folded('towel', four(0.0172, 0.069, -0.13, 0.13, (0, 0.003, 0.002, 0.002)), 0.0172, lambda s_, y, z: 0.1665 - 0.004 * (z > 0.02) * (z < 0.05), m, det, 0.0017, 880, wob=0.0022, seed=4, r=0.0075)


@thing('shirt', tex=256, tris=900, cage=0.006, view=(22, 34), **O)
def shirt():
    T = 0.0095; H = 0.037; ry = lambda y: np.where(y > 0.107, 0.022, 0.076)
    def wide(s_, y, z): top = z > H - T * 1.35; return np.where(top, 0.150 - 0.052 * sm(0.062, 0.126, y) ** 1.2 - 0.0, 0.1475 - 0.012 * sm(0.09, 0.125, y))
    def cut(X, Y, Z): return np.maximum(np.hypot(X / 0.063, (Y - 0.112) / 0.074) * 0.066 - 0.066, (H - T * 1.05) - Z)
    def det(x, y, z, s_, up, K):
        P = np.stack([x, y, z], 1); t = sm(0.4, 0.9, up); w = noise2((x * 0.8 + y * 0.5) / 0.055, (y * 0.8 - x * 0.45) / 0.12, 9, 2); b = noise(P, 0.0028, 4, 2); c = hx('#e6e8ea') + (w * 0.045 + b * 0.012)[:, None]; hemx = np.exp(-((np.abs(x) - 0.137) / 0.0012) ** 2) * (z < H - T * 1.1); c = c - hemx[:, None] * 0.05; zb = np.min([np.abs(z - (H - T / 2 - (H - T) / 3 * (i + 0.5))) for i in range(3)], 0); c = c - (0.30 * np.exp(-(zb / 0.0011) ** 2) * sm(0.40, 0.85, np.abs(K[:, 0]) + np.abs(K[:, 2]) * 0.8) * (np.abs(x) > 0.138))[:, None]; return w * 0.0065 * t + b * 0.0002, np.clip(c, 0, 1), 0.05
    m = mat('cotton', make=grain(0.0011, 0.0003)); o, lift = folded('shirt', four(T, H, -0.13, 0.126, (0.002, 0.010, 0.004, 0.004)), T, wide, m, det, 0.0014, 620, cut, wob=0.0016, seed=6)
    ell = [(math.sin(a) * 0.0715, 0.113 - math.cos(a) * (0.083 if math.cos(a) > 0 else 0.0125), 0) for a in np.linspace(0, TAU, 25)[:-1]]
    def z(x, y): b = sm(0.104, 0.122, y); return np.where(True, (H + 0.0005) * (1 - b) + (H + 0.0030) * b, 0)
    rib = mat('rib', make=grain(0.001, 0.0002))
    def rd(x, y, z, u, v): k = 0.5 + 0.5 * np.cos(u * TAU * 120); e = np.exp(-((v - 0.06) / 0.03) ** 2) + np.exp(-((v - 0.94) / 0.03) ** 2); c = np.tile(hx('#e9eaeb'), (len(x), 1)) - (0.075 * (1 - k) + 0.07 * e)[:, None]; return k * 0.0007 * np.sin(v * math.pi) ** 0.3, c, 0.05
    n_ = oval('neck', [p[:2] for p in ell], 0.0185, rib, rd, z, (720, 20), (28, 4), 0.0032)
    # the inside of the back, seen through the neck
    ins = mat('inside', make=painted()); q = sheet('inside', lambda U, V, fine: ((U - 0.5) * 0.136, 0.040 + V * 0.076, H - T * 1.0 + 0.0008 + 0.0085 * V ** 2.2), (60, 50), (4, 3), ins, join=False); P = pts(q); k = np.abs(P[:, 1] - 0.096 + 0.0 * P[:, 0]); paint(q, np.tile(hx('#e2e4e6'), (len(P), 1)) - (0.10 * np.exp(-((P[:, 1] - 0.101) / 0.0011) ** 2))[:, None], 0.04)
    for z_ in (n_, q): warp(z_, lift)


@thing('jumper', tex=256, tris=900, cage=0.009, view=(-32, 30), **O)
def jumper():
    T = 0.0185; H = 0.056
    def knit(x, s_):
        """height 0..1 of the pattern, and how much of a groove it is"""
        h = np.zeros_like(x); st = np.zeros_like(x)
        # broad plaits at three places, a narrow twist between, ladders of purl in the gaps
        for cx, A, w, p in ((-0.094, 0.0185, 0.0120, 0.088), (0.0, 0.0195, 0.0126, 0.092), (0.094, 0.0185, 0.0120, 0.088)):
            for i in range(3):
                ph = TAU * s_ / p + i * TAU / 3; xx = cx + A * np.sin(ph); ov = 0.5 + 0.5 * np.sin(2 * ph + 0.6); d = np.abs(x - xx) / w; q = np.sqrt(np.clip(1 - d ** 2, 0, 1)) * (0.62 + 0.38 * ov); lean = np.cos(ph) * A * TAU / p; v = 0.5 + 0.5 * np.cos(TAU * (s_ - np.abs(x - xx) * 0.75 - (x - xx) * lean * 0.6) / 0.0078); k = q > h; st = np.where(k, v, st); h = np.where(k, q, h)
        for cx in (-0.047, 0.047):
            for i in range(2): ph = TAU * s_ / 0.040 + i * math.pi; xx = cx + 0.0052 * np.sin(ph); d = np.abs(x - xx) / 0.0058; q = np.sqrt(np.clip(1 - d ** 2, 0, 1)) * (0.52 + 0.30 * np.cos(ph)); v = 0.5 + 0.5 * np.cos(TAU * (s_ - np.abs(x - xx) * 0.8) / 0.0062); k = q > h; st = np.where(k, v, st); h = np.where(k, q, h)
        lad = (0.5 + 0.5 * np.cos(TAU * s_ / 0.0072)) * (0.55 + 0.45 * np.cos(TAU * x / 0.0066)); k = h < 0.16; h = np.where(k, 0.06 + 0.20 * lad, h); st = np.where(k, lad, st); return h, st
    def det(x, y, z, s_, up, K):
        P = np.stack([x, y, z], 1); h, st = knit(x, s_); nk = np.hypot(x / 0.050, (y - 0.142) / 0.034) * 0.04 - 0.04; e = np.maximum(sm(0.1325, 0.1345, np.abs(x)), (1 - sm(0.006, 0.009, nk)) * (z > H - T * 1.4)); e = np.maximum(e, sm(0.118, 0.122, y)); g_ = (0.5 + 0.5 * np.cos(TAU * s_ / 0.0074)) * (0.55 + 0.45 * np.cos(TAU * (np.abs(x) - 0.134) / 0.0072 + math.pi * np.floor(s_ / 0.0074))); side = sm(0.5, 0.8, np.abs(K[:, 0])); h = h * (1 - e) + (0.30 + 0.45 * g_) * e; st = st * (1 - e) + g_ * e; f = noise(P, 0.0022, 3, 2)
        c = coat(np.tile(hx('#b69a78'), (len(x), 1)), '#d2bc9d', sm(0.0, 0.70, h * 0.45 + st * 0.40)); c = c + (f * 0.06)[:, None]; return h * 0.0068 + st * 0.0013 + f * 0.0005 - 0.0034, np.clip(c, 0, 1), 0.03
    g = H - T; z = [H - T / 2, H / 2 + 0.0, T / 2]; yb = 0.134; R = (z[0] - z[2]) / 2; cy = -0.135 + T / 2 + R; L = [[(yb - T / 2, z[0] - 0.003), (0.05, z[0])] + arc(cy, H / 2, R, 90, 270) + [(0.05, z[2]), (yb - T / 2 - 0.004, z[2])], [(cy + 0.004, z[1]), (yb - T / 2 - 0.012, z[1])]]
    def wide(s_, y, z): top = z > H - T * 1.3; return np.where(top, 0.157 - 0.030 * sm(0.085, 0.134, y), np.where(z > T * 1.02, 0.150, 0.155 - 0.02 * sm(0.09, 0.134, y)))
    cut = lambda X, Y, Z: np.maximum(np.hypot((X - 0.0) / 0.050, (Y - 0.142) / 0.034) * 0.04 - 0.04, H - T * 1.0 - Z)
    m = mat('knit', make=painted(lambda n: n.bump(n.noise(0.0011, 4, 0.7, distort=1.5), 0.0006))); o, lift = folded('jumper', L, T, wide, m, det, 0.0014, 800, cut, wob=0.0026, seed=8, r=0.0088)


@thing('cardigan', tex=256, tris=900, cage=0.007, view=(-22, 36), **O)
def cardigan():
    T = 0.0112; H = 0.045; OL = '#7d7357'
    def wide(s_, y, z): top = z > H - T * 1.35; return np.where(top, 0.159 - 0.050 * sm(0.062, 0.134, y) ** 1.3, 0.155 - 0.018 * sm(0.09, 0.134, y))
    vy = -0.030; cx = 0.012; yk = 0.128
    ex = lambda y: np.interp(y, [vy, 0.02, 0.07, 0.105, 0.13], [0.0, 0.026, 0.050, 0.062, 0.066])
    cut = lambda X, Y, Z: np.maximum(np.maximum(np.abs(X - cx * (1 - sm(vy, 0.1, Y))) - ex(Y), vy - Y), (H - T * 1.02) - Z)
    def waffle(x, s_): r_ = 0.5 + 0.5 * np.cos(TAU * x / 0.0056); q = 0.5 + 0.5 * np.cos(TAU * s_ / 0.0062); return r_ * (0.62 + 0.38 * q)
    def det(x, y, z, s_, up, K):
        P = np.stack([x, y, z], 1); h = waffle(x + 0.0 * y, s_); w = noise2(x / 0.06, y / 0.10, 7, 2) * sm(0.5, 0.9, up); f = noise(P, 0.003, 3, 2); c = coat(np.tile(hx('#544c37'), (len(x), 1)), '#8b8163', h * 0.85 + 0.1) + (f * 0.03 + w * 0.02)[:, None]; return h * 0.0016 + w * 0.004, np.clip(c, 0, 1), 0.04
    m = mat('knit', make=painted(lambda n: n.bump(n.noise(0.001, 4, 0.7), 0.0003))); o, lift = folded('cardigan', four(T, H, -0.14, 0.134, (0.0, 0.010, 0.004, 0.004)), T, wide, m, det, 0.0014, 480, cut, wob=0.0020, seed=12)
    # the inside of the back, and its label
    q = sheet('inside', lambda U, V, fine: ((U - 0.5) * 0.140, -0.034 + V * 0.166, H - T + 0.0006 + 0.008 * V ** 3), (150, 150), (4, 4), m, join=False); P = pts(q); r_ = 0.5 + 0.5 * np.cos(TAU * P[:, 0] / 0.0052); setpts(q, P + np.array([0, 0, 1]) * (r_ * 0.0012)[:, None]); paint(q, coat(np.tile(hx('#4c4532'), (len(P), 1)), '#786e53', r_), 0.04)
    lb = place(slab('label', [(-0.019, -0.008), (0.019, -0.008), (0.019, 0.008), (-0.019, 0.008)], 0.0008, mat('label', make=lambda n: dict(col=n.img(svg('cardlab', 190, 80, '<rect width="190" height="80" fill="#efe8d8"/><text x="95" y="50" text-anchor="middle" font-family="Libre Baskerville" font-size="27" letter-spacing="3" fill="#8a7a5e">KNITWEAR</text>'))[0], gloss=0.1), texel=1.6)), rot=(-72, 0, 4)); place(lb, (0.0, 0.098, H - T + 0.0085)); onto(lb)
    # the ribbed band: down one side of the V, round the neck, and on down the front with its buttons
    rib = mat('rib', make=painted(lambda n: n.bump(n.noise(0.001, 3), 0.0002)))
    def rd(sc):
        def f(x, y, z, u, v): k = 0.5 + 0.5 * np.cos(u * TAU * sc); e = np.exp(-(v / 0.05) ** 2) + np.exp(-((v - 1) / 0.05) ** 2); c = coat(np.tile(hx('#574f39'), (len(x), 1)), '#90866a', k * 0.85 + 0.1) - (0.10 * e)[:, None]; return k * 0.0011 * np.sin(np.clip(v, 0.02, 0.98) * math.pi) ** 0.3, np.clip(c, 0, 1), 0.04
        return f
    zt = lambda x, y: (H + 0.0006) + 0.0022 * sm(0.112, 0.132, y)
    B2 = [(cx + 0.004, -0.048), (cx + 0.020, -0.020), (0.048, 0.030), (0.069, 0.080), (0.071, 0.112), (0.052, 0.128), (0.0, 0.1315), (-0.052, 0.128), (-0.071, 0.112), (-0.069, 0.080), (-0.044, 0.030), (-0.014, -0.020), (cx - 0.004, -0.056)]
    r1 = oval('band', B2, 0.0235, rib, rd(78), zt, (620, 22), (26, 3), 0.0042, closed=False)
    fp = [(cx, y) for y in (-0.030, -0.055, -0.08, -0.105, -0.124)]
    def plk(U, V, fine):
        L_ = 0.112 * V; y0 = -0.030; R = (H - T) / 2 + T / 2; cy = -0.14 + R; flat_ = y0 - cy; a = np.clip((L_ - flat_) / R, 0, 9); y = np.where(L_ < flat_, y0 - L_, cy - np.sin(a) * R); z = np.where(L_ < flat_, H, H - R + np.cos(a) * R); q = (U - 0.5) * 2; t = 0.0012 + 0.0046 * np.sqrt(np.clip(1 - np.abs(q) ** 5, 0, 1)) - 0.001 * (np.abs(q) > 0.999); return cx + q * 0.0145, y - np.sin(a) * t, z + np.cos(a) * t
    pl = sheet('placket', lambda U, V, fine: plk(U, 1 - V, fine), (40, 260), (4, 8), rib, join=False, lu=[0, 0.12, 0.5, 0.88, 1]); P, K = pts(pl), normals(pl); U, V = [q_.ravel() for q_ in np.meshgrid(np.linspace(0, 1, 41), np.linspace(0, 1, 261))]; k = 0.5 + 0.5 * np.cos(V * TAU * 21); setpts(pl, P + K * (k * 0.0006 * np.sin(np.clip(U, 0.02, 0.98) * math.pi) ** 0.3)[:, None]); paint(pl, coat(np.tile(hx('#5d553e'), (len(P), 1)), '#8b8164', k * 0.6 + 0.3), 0.04)
    for z_ in (q, lb, r1, pl): warp(z_, lift)
    bt = mat('btn', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#6d6549'), (0.7, '#a69c7c')]), gloss=0.65), texel=1.6); hol = mat('hole', '#2c281c', 0.1)
    for i, y in enumerate((-0.048, -0.106)):
        zz = float(lift(np.array([[cx, y, H]]))[0, 2]) + 0.0048; bb = lathe('b%d' % i, [(0, 0), (0.0075, 0), (0.0078, 0.0016), (0.0070, 0.0028), (0.0056, 0.0025), (0.0046, 0.0017), (0, 0.0016)], bt, 40, 7); place(bb, (cx, y, zz), (0, 0, 20))
        for sd in (-1, 1): onto(place(cyl('h%d%d' % (i, sd), 0.0009, 0.0009, 0.0006, hol, lo=6), (cx + sd * 0.0017, y + sd * 0.0006, zz + 0.0014)))


@thing('jeans', tex=256, tris=900, cage=0.007, view=(18, 38), **O)
def jeans():
    T = 0.0104; H = 0.042; OR = '#c98a45'
    dn = mat('denim', make=painted(lambda n: n.bump(n.add(n.wave(0.0016, 'DIAGONAL', 0.6), n.noise(0.0012, 4, 0.7)), 0.0005)))
    def denim(x, y, z, a=1.0):
        P = np.stack([x, y, z], 1); st = noise(P * (1, 0.16, 1), 0.0016, 3, 2); bl = noise(P, 0.045, 5, 3); fi = noise(P, 0.002, 7, 2); return coat(np.tile(hx('#5583a8'), (len(x), 1)), '#86abc8', np.clip(0.5 + bl * 0.75 * a + st * 0.30 + fi * 0.18, 0, 1))
    def seams(c, h, L, dark='#3c668b'):
        for (d, l), on, two in L:
            for off in ((0.0014, -0.0040) if two else (0.0,)):
                q = stitch(np.abs(d - abs(off)) * 1000, l * 1000, 0.75, 3.4, 1.4) * on; c = coat(c, OR, q * 0.95); h = h + q * 0.0004
            e = np.exp(-((d - 0.0) / 0.0011) ** 2) * on; c = coat(c, dark, e * 0.6); h = h - 0.0006 * e; w = np.exp(-((d - 0.0065) / 0.003) ** 2) * on; c = coat(c, '#b4cde0', w * 0.30)
        return c, h
    mx = -0.040; bw = lambda y: np.interp(y, [-0.14, -0.05, 0.05, 0.14], [0.118, 0.117, 0.108, 0.096])
    # the folded leg with the seat on top: made about its own middle, then moved over
    def inpoly(x, y, P): r_ = np.zeros(len(x), bool); n = len(P); return np.logical_xor.reduce([((P[i][1] > y) != (P[i - 1][1] > y)) & (x < (P[i - 1][0] - P[i][0]) * (y - P[i][1]) / (P[i - 1][1] - P[i][1] + 1e-12) + P[i][0]) for i in range(n)])
    def sline(x, y, P):
        D = np.full(len(x), 9.0); L = np.zeros(len(x)); a_ = 0
        for p, r_ in zip(P, P[1:]): p, r_ = np.array(p), np.array(r_); d = r_ - p; l = math.hypot(*d); k = np.clip(((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (l * l), 0, 1); e = np.hypot(x - p[0] - k * d[0], y - p[1] - k * d[1]); q = e < D; D = np.where(q, e, D); L = np.where(q, a_ + k * l, L); a_ += l
        return D, L
    def det(x, y, z, s_, up, K):
        t = sm(0.35, 0.7, up) * (z > H - T * 0.95); c = denim(x, y, z); w = noise2((x + y * 0.4) / 0.045, y / 0.09, 4, 2); h = w * 0.0022 * t; wb = (y > 0.101) * t; h = h + 0.0016 * wb; yk = 0.086 - 0.10 * (x + 0.1)  * 0.12
        pk = [(-0.070, 0.063), (0.050, 0.052), (0.047, -0.046), (-0.010, -0.078), (-0.066, -0.042)]; ins = inpoly(x, y, pk); pd, pl_ = sline(x, y, pk + [pk[0]]); pd2, pl2 = pd, pl_; h = h + 0.0013 * ins * t; c = coat(c, '#9dbdd4', ins * t * 0.22 * sm(-0.09, 0.05, y))
        top = sline(x, y, [(-0.070, 0.0615), (0.050, 0.0505)]); wl = sline(x, y, [(-0.12, 0.101), (0.12, 0.101)]); yo = sline(x, y, [(-0.12, 0.0860), (0.12, 0.073)]); we = sline(x, y, [(-0.12, 0.1365), (0.12, 0.1365)]); iv = np.where(ins, pd, 9.0)
        c, h = seams(c, h, [((np.abs(iv), pl_), ins * t, True), (wl, t * (y > 0.0995), False), ((yo[0] * 1.0, yo[1]), t * (y < 0.099), True), ((we[0], we[1]), t, False), ((np.abs(x + 0.106 - 0.004 * 0), y + 1), t * 0, False)]); e = np.exp(-((iv * 0 + pd) / 0.0011) ** 2) * t; c = coat(c, '#345b7e', e * 0.7)
        side = sm(0.5, 0.8, np.abs(K[:, 0])); c = coat(c, '#46718f', side * 0.35); return h, c, 0.05
    o, lift = folded('leg', four(T, H, -0.14, 0.140, (0.0, 0.010, 0.004, 0.004)), T, lambda s_, y, z: bw(y) - 0.003 * (z < H - T), dn, det, 0.0013, 430, wob=0.0016, seed=21)
    # patch, belt loops
    lea = mat('leather', make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.004, 4), 0.5), n.mul(n.noise(0.02, 3), 0.5)), [(0.3, '#9a5e2c'), (0.7, '#c07f42')]), gloss=0.22, bump=n.bump(n.noise(0.0014, 4), 0.0003)), texel=1.2); ob = [o]
    p = box('patch', (0.056, 0.034, 0.0022), lea, (-0.010, 0.119, H + 0.0026), r=0.0008); onto(p); e = tube('patchst', [(-0.036, 0.104, 0), (0.016, 0.104, 0), (0.016, 0.134, 0), (-0.036, 0.134, 0)], 0.0005, mat('thread', '#d9a566', 0.1), 6, closed=True); place(e, (0, 0, H + 0.0038)); onto(e); ob += [p, e]
    for i, x in enumerate((-0.078, 0.052)): b = box('loop%d' % i, (0.0105, 0.046, 0.0034), dn, (x, 0.1165, H + 0.0030), r=0.0012, seg=6); subdivide_paint(b, denim, OR); onto(b); ob.append(b)
    for q in ob: warp(q, lift if q is not o else (lambda P: P)); place(q, (mx, 0, 0), (0, 0, 2))
    # the other leg, folded under it and showing at the right, its hem at the back
    H2 = 0.0330
    def det2(x, y, z, s_, up, K):
        t = sm(0.35, 0.7, up); c = denim(x, y, z); h = noise2(x / 0.04, y / 0.08, 14, 2) * 0.002 * t; sv = sline(x, y, [(0.043, -0.2), (0.043, 0.2)]); hm = sline(x, y, [(-0.1, 0.103), (0.1, 0.103)]); c, h = seams(c, h, [(sv, t, True), (hm, t, False)]); h = h + 0.0010 * (y > 0.1035) * t; return h, c, 0.05
    T2 = 0.0098; z2 = [H2 - T2 / 2, T2 * 0.5 + (H2 - T2) / 2, T2 / 2]; R = (z2[0] - z2[2]) / 2; cy = -0.118 + T2 / 2 + R
    o2, l2 = folded('leg2', [[(0.112, z2[0] - 0.001), (0.04, z2[0])] + arc(cy, H2 / 2, R, 90, 270) + [(0.04, z2[2]), (0.104, z2[2])], [(cy + 0.004, z2[1]), (0.106, z2[1])]], T2, lambda s_, y, z: 0.068 + 0 * y, dn, det2, 0.0014, 300, wob=0.0014, seed=25); place(o2, (0.078, -0.004, 0), (0, 0, -9))
def subdivide_paint(b, fn, thread):
    me = b.data; q = bmesh.new(); q.from_mesh(me); bmesh.ops.subdivide_edges(q, edges=q.edges[:], cuts=5, use_grid_fill=True); q.to_mesh(me); q.free(); P = pts(b); c = fn(*P.T); x = P[:, 0] - P[:, 0].mean(); c = coat(c, thread, sm(0.0007, 0.0003, np.abs(np.abs(x) - 0.0036)) * 0.8); paint(b, c, 0.05)


@thing('sherpa', tex=384, tris=1500, cage=0.008, ao=0.6, view=(18, 36), **O)
def sherpa():
    """a cream fleece jacket, zipped up and folded in half twice with its arms tucked behind: the collar lies flat at the back, the zip runs down the middle and over the front fold"""
    T = 0.0172; H = 0.070; YF, YB = -0.150, 0.150; R = (H - T) / 2; cy = YF + T / 2 + R; top = YB - T / 2 - cy; CR, TAN = '#f2e5cd', '#cfae8c'
    fl = mat('fleece', make=painted(lambda n: n.bump(n.add(n.noise(0.0030, 3, 0.6, distort=1.2), n.mul(n.noise(0.0012, 3), 0.5)), 0.0017)))
    def pile(P, k=1.0):
        """short even curls: how high, and the colour"""
        a = np.clip(noise(P, 0.0048, 3, 2), -1.2, 1.2); return a * 0.0017 * k, np.tile(hx(CR), (len(P), 1)) + (a * 0.048)[:, None] * np.array([0.9, 1.0, 1.15])
    def zipped(x, L, h, c, on):
        """the zip's tape and teeth, L along it, wherever `on`"""
        a = np.abs(x); tape = sm(0.0098, 0.0088, a) * on; teeth = sm(0.0029, 0.0022, a) * on; tk = 0.5 + 0.5 * np.cos(TAU * L / 0.0054 + math.pi * (x > 0)); edge = np.exp(-((a - 0.0142) / 0.0034) ** 2) * on
        h = h * (1 - tape) + edge * 0.0012 - tape * 0.0006 + teeth * (0.0006 + tk * 0.0011); c = coat(c, TAN, tape); c = coat(c, '#b08f6e', np.exp(-((a - 0.0092) / 0.0009) ** 2) * on * 0.6); c = coat(c, np.array(hx('#5c544c')) + tk[:, None] * 0.20, teeth); return h, c, 0.03 + 0.05 * tape + 0.28 * teeth
    def wide(s_, y, z): up = z > H - T * 1.35; return np.where(up, 0.168 - 0.044 * sm(0.055, 0.146, y) ** 1.25, 0.1645 - 0.016 * sm(0.09, 0.146, y))
    def det(x, y, z, s_, up, K):
        P = np.stack([x, y, z], 1); h, c = pile(P); out = (s_ < top + math.pi * R + 0.02) & ((K[:, 2] > 0.15) & (z > H - T * 1.2) | (y < cy) & (np.hypot(y - cy, z - H / 2) > R))
        w = noise2(x / 0.085, y / 0.085, 5, 2) * sm(0.4, 0.9, up); h = h + w * 0.0026
        # the hem: a tan edge just above the band that goes round the bottom fold
        L = s_ - (top - 0.006 + 0.0012 * np.sin(x * 40)); e = np.exp(-(L / 0.0026) ** 2) * out; g = (np.exp(-((L - 0.0052) / 0.0018) ** 2) + np.exp(-((L + 0.0052) / 0.0018) ** 2)) * out; h = h * (1 - e) + e * 0.0016 - g * 0.0010; c = coat(c, TAN, sm(0.35, 0.6, e)); c = c - (g * 0.07)[:, None]
        # a slanting pocket each side, piped in tan
        for sd in (-1, 1):
            d, l = line(x, y, [(sd * 0.094, -0.030), (sd * 0.101, -0.062), (sd * 0.108, -0.094)]); on = out & (z > H - T * 1.2); b = sm(0.0056, 0.0046, d) * on; r_ = np.exp(-((d - 0.0072) / 0.0018) ** 2) * on; h = h * (1 - b) + b * 0.0018 - r_ * 0.0010; c = coat(c, TAN, b); c = c - (r_ * 0.08)[:, None]; sl = sm(0.0013, 0.0006, np.abs((x - sd * 0.101) * 1.0 + (y + 0.062) * sd * 0.22 + sd * 0.0012)) * b; c = coat(c, '#8a6a4c', sl * 0.8); h = h - sl * 0.0010
        h, c, g_ = zipped(x, s_, h, c, out * sm(top + math.pi * R - 0.008, top + math.pi * R - 0.012, s_)); return h, np.clip(c, 0, 1), g_
    o, lift = folded('jacket', four(T, H, YF, YB, (0.004, 0.010, 0.003, 0.003)), T, wide, fl, det, 0.0015, 1040, None, wob=0.0026, seed=9, r=T * 0.49)
    # the collar: zipped to the top and lying flat, its front on its back, open only along the far edge
    hw = lambda y: 0.086 - 0.010 * sm(0.07, 0.15, y); y0 = lambda x: 0.066 + 0.020 * (x / 0.086) ** 2; hz = lambda x, y: 0.0050 + 0.0080 * sm(0.0, 0.034, y - y0(x)); zc = lambda x, y: H - 0.0005 + hz(x, y) * 0.62
    def rr(x, z, a, b, r): qx, qz = np.abs(x) - a + r, np.abs(z) - b + r; return np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) + np.minimum(np.maximum(qx, qz), 0) - r
    def slot(x, y, z): a = hw(y) - 0.016; return np.maximum(np.maximum(np.abs(z - zc(x, y)) - 0.0021 * np.sqrt(np.clip(1 - (x / a) ** 2, 0, 1)), (np.abs(x) - a) * 0.5), y0(x) + 0.044 - y)
    def neck(P):
        x, y, z = P.T; q = z - zc(x, y); b = hz(x, y); q2 = np.where(q < -0.003, np.minimum(q + 0.0085 * sm(0.105, 0.145, y), -0.003), q); d = rr(x, q2, hw(y), b, b * 0.94); far_ = 0.150 - 0.012 * sm(-0.002, 0.003, q) + 0.004 * (1 - (x / 0.08) ** 2) * (q < 0); d = S.cut(0.009, d, y - y0(x)); d = S.cut(0.009, d, far_ - y); return S.cut(0.003, d, slot(x, y, z))
    col = sdf('collar', neck, (-0.094, 0.055, 0.050), (0.094, 0.164, 0.098), fl, 134); _outward(col); q = _dup(col, 'collar_lo'); P, K = pts(col), normals(col); x, y, z = P.T; h, c = pile(P); inn = sm(0.0012, 0.0004, slot(x, y, z)); h = h * (1 - inn); c = coat(c, '#c4a586', inn)
    h, c, g = zipped(x, y, h, c, (z > zc(x, y) - 0.001) * (1 - inn) * (y < 0.139)); setpts(col, P + K * h[:, None]); paint(col, np.clip(c, 0, 1), g)
    b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(q.data); b.free(); md = q.modifiers.new('d', 'DECIMATE'); md.ratio = 380 / _tris(q.data); bpy.context.view_layer.update(); _apply(q); shade(q, 180); LOW[col.name] = q
    # its little metal puller
    st = mat('metal', '#827d78', 0.5, True, texel=1.6); zt = float(zc(0.0, 0.118) + hz(0.0, 0.118)); sl = box('slider', (0.0084, 0.0100, 0.0044), st, (0, 0.121, zt + 0.0014)); tb = box('tab', (0.0070, 0.0240, 0.0020), st, (0, 0.1055, zt + 0.0010), (5, 0, 0))
    for z_ in (col, sl, tb): warp(z_, lift)


if __name__ == '__main__': make()
