# THE FAMILY'S THREE CARS, THE OUTSIDES (carspec.py has the measurements; carsin.py makes the insides): captur, ecosport, juke and a road wheel for each.
# How: a car's body is one smooth solid, worked out from curves (half-width by length and height, the nose, the tail, the bonnet and roof across the car), with hollows
# and creases pressed into it; a fine skin goes over that. What's drawn ON it (shut lines, lamps, grilles, black plastic) is two unrolled pictures: the WALL (all round
# the car, s = how far round from the middle of the nose, by z) and the TOP (from above). The light one is thinned out from it, then has its windows and wheel
# wells cut clean through.
from base import *
from carspec import CARS
from scipy.interpolate import CubicSpline, PchipInterpolator, Akima1DInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates, spline_filter, distance_transform_edt
from scipy.optimize import brentq

# ------------------------------------------------------------------ smooth sums
def smax(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / np.maximum(k, 1e-9); return np.maximum(a, b) + h * h * h * k / 6
def smin(a, b, k): return -smax(-a, -b, k)
def step(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def crv(P, kind='pchip'):
    """a smooth curve through [(x, y), ...], carrying straight on at its ends"""
    P = np.array(P, float); P = P[np.argsort(P[:, 0])]; f = PchipInterpolator(P[:, 0], P[:, 1]) if kind == 'pchip' else Akima1DInterpolator(P[:, 0], P[:, 1], method='makima') if kind == 'aki' else CubicSpline(P[:, 0], P[:, 1], bc_type='natural'); a, b = P[0, 0], P[-1, 0]; s0 = (P[1, 1] - P[0, 1]) / (P[1, 0] - P[0, 0]); s1 = (P[-1, 1] - P[-2, 1]) / (P[-1, 0] - P[-2, 0])
    return lambda x: np.where(x < a, P[0, 1] + (x - a) * s0, np.where(x > b, P[-1, 1] + (x - b) * s1, f(np.clip(x, a, b))))

# the grids everything's kept on (5 mm)
U = 0.005; YG = np.arange(-2.4, 2.4001, U); ZG = np.arange(0.0, 1.8001, U); AG = np.arange(0.0, 1.1001, U)
# once round the car: s = 0 at the middle of the nose, along a rounded oblong (half-width SA, half-length SL, corners SR)
SA, SL, SR = 0.87, 2.05, 0.45; S1 = SA - SR; S2 = S1 + SR * math.pi / 2; S3 = S2 + 2 * (SL - SR); S4 = S3 + SR * math.pi / 2; SM = S4 + S1; SG = np.arange(0, SM + U, U)
def s_of(a, y):
    a, y = np.broadcast_arrays(np.asarray(a, float), np.asarray(y, float)); f = np.arctan2(np.maximum(a - S1, 0), np.maximum(-(y + SL - SR), 1e-9)); b = np.arctan2(np.maximum(y - SL + SR, 1e-9), np.maximum(a - S1, 0))
    return np.where(y < -(SL - SR), np.where(a < S1, a, S1 + SR * f), np.where(y > SL - SR, np.where(a < S1, SM - a, S3 + SR * b), S2 + y + SL - SR))

class T2:
    """a height map h(u, v) on two of those grids, and how steep it is (so the numbers stay near to metres)"""
    def __init__(s, h, ug, vg, blur=0, norm=True):
        if blur: h = gaussian_filter(h, blur / U, mode='nearest')
        s.h = h; s.u0, s.v0 = ug[0], vg[0]
        if norm: gu, gv = np.gradient(h, U); s.n = gaussian_filter(1 / np.sqrt(1 + gu ** 2 + gv ** 2), 3, mode='nearest')
        else: s.n = None
        s.c = spline_filter(h, 3); s.cn = s.n
    def __call__(s, u, v): return map_coordinates(s.c, [(np.asarray(u) - s.u0) / U, (np.asarray(v) - s.v0) / U], order=3, prefilter=False, mode='nearest')
    def nor(s, u, v): return map_coordinates(s.cn, [(np.asarray(u) - s.u0) / U, (np.asarray(v) - s.v0) / U], order=1, prefilter=False, mode='nearest')

def mask(pts, ug, vg, soft=0.0, k=4):
    """a filled outline [(u, v), ...] on a grid: 0..1, its edge softened over `soft` metres"""
    from PIL import Image, ImageDraw
    w, h = len(ug), len(vg); im = Image.new('L', (w * k, h * k), 0); ImageDraw.Draw(im).polygon([((p[0] - ug[0]) / U * k + k / 2, (p[1] - vg[0]) / U * k + k / 2) for p in pts], fill=255); a = np.asarray(im.resize((w, h), Image.BOX), float).T / 255
    return gaussian_filter(a, soft / U / 2.5) if soft else a
def ridge(pts, ug, vg, width, prof='gauss'):
    """how near a line [(u, v), ...] each point of a grid is: 1 on it, falling away over width"""
    A, B = np.meshgrid(ug, vg, indexing='ij'); d = np.full(A.shape, 9.0); P = np.array(pts, float)
    for p, q in zip(P[:-1], P[1:]): e = q - p; t = np.clip(((A - p[0]) * e[0] + (B - p[1]) * e[1]) / max(1e-12, e @ e), 0, 1); d = np.minimum(d, np.hypot(A - p[0] - t * e[0], B - p[1] - t * e[1]))
    return np.exp(-(d / width) ** 2) if prof == 'gauss' else np.clip(1 - d / width, 0, 1)


def straight(y): return np.asarray(y) + S2 + SL - SR      # (how far round, along the straight of the side)
class Body:
    """the solid: C = the car's own curves (see captur_shape), sp = carspec"""
    def __init__(s, sp, C):
        s.sp, s.C = sp, C; Y, Z = np.meshgrid(YG, ZG, indexing='ij'); A, Z2 = np.meshgrid(AG, ZG, indexing='ij'); A3, Y3 = np.meshgrid(AG, YG, indexing='ij')
        # the sides: half-widths at set heights, along the car
        zs = np.array(C['W']['z']); st = np.array(C['W']['y']); tab = np.array(C['W']['x'], float); al = np.stack([crv(np.c_[st, tab[:, j]], 'aki')(YG) for j in range(len(zs))], 1); W = np.stack([crv(np.c_[zs, r], 'aki')(ZG) for r in al], 0)
        W = gaussian_filter(W, (0.04 / U, 0.02 / U), mode='nearest')
        if 'side' in C: W = W + C['side'](Y, Z, s)
        s.W = T2(W, YG, ZG, 0.004)
        nb = crv(C['nose_bow']); s.F = T2(gaussian_filter(crv(C['nose'])(Z2), (0, 2)) + nb(A) * C.get('nose_bow_z', lambda z: 1.0)(Z2), AG, ZG, 0.004)
        tb = crv(C['tail_bow']); s.B = T2(gaussian_filter(crv(C['tail'])(Z2), (0, 2)) - tb(A), AG, ZG, 0.004)
        s.H = T2(C['bonnet'](A3, Y3), AG, YG, 0.01)
        bz, bw, rz, rw, tz = (crv(C[k]) for k in ('belt', 'belt_w', 'rail', 'rail_w', 'roof')); s.belt, s.belt_w, s.rail, s.rail_w, s.roof = bz, bw, rz, rw, tz
        q = C.get('rear', (1.35, 1.6)); on = step(YG, *q)[:, None]; wb = map_coordinates(W, [np.arange(len(YG)), bz(YG) / U], order=1)[:, None]; b0 = bw(YG)[:, None] * (1 - on) + wb * on      # (behind the back door the side goes straight on up into the pillar)
        t = (Z - bz(YG)[:, None]) / (rz(YG) - bz(YG))[:, None]; G = b0 + (rw(YG)[:, None] - b0) * t + C.get('barrel', 0.018) * 4 * np.clip(t, -0.5, 1.5) * (1 - np.clip(t, -0.5, 1.5)); below = Z < bz(YG)[:, None]; G = np.where(below, (b0 - 0.35 * (bz(YG)[:, None] - Z)) * (1 - on) + (W - 0.001) * on, G); s.G = T2(G, YG, ZG, 0.006)
        q = C.get('roof_pow', 2.4); s.R = T2(tz(YG)[None, :] - (tz(YG) - rz(YG))[None, :] * (AG[:, None] / rw(YG)[None, :]) ** q, AG, YG, 0.01)
        (y0, z0), (y1, z1) = sp['screen']; s.S = T2(y0 + (Z2 - z0) * (y1 - y0) / (z1 - z0) + C['screen_bow'] * A ** 2 + C.get('screen_belly', 0) * 4 * ((Z2 - z0) / (z1 - z0)) * (1 - (Z2 - z0) / (z1 - z0)), AG, ZG, 0.004)
        (y0, z0), (y1, z1) = sp['backglass']; K = y0 + (Z2 - z0) * (y1 - y0) / (z1 - z0) - C['back_bow'] * A ** 2 - C.get('back_belly', 0) * ((Z2 - (z0 + z1) / 2) / (z0 - z1)) ** 2
        if 'spoiler' in C: K = K + C['spoiler'](A, Z2)
        s.K = T2(K, AG, ZG, 0.004)
        s.D = s.E = None; s.floor = crv(C['floor']); import copy; s.bare = copy.copy(s); s.bare.bare = s.bare
        if 'press' in C: s.D = T2(C['press'](s, *np.meshgrid(SG, ZG, indexing='ij')), SG, ZG, 0.003, norm=False)
        if 'press_top' in C: s.E = T2(C['press_top'](s, A3, Y3), AG, YG, 0.004, norm=False)
    def mixed(s, w, f, b, h, g, r, ws, k, y, z, d, e):
        """the eight surfaces -> one solid (minus: inside)"""
        C = s.C; lo = smax(smax(smax(w, f, C.get('kf', 0.16)), b, C.get('kb', 0.16)), h, C['kh'](y)); lo = smax(lo, s.floor(y) - z, 0.03); up = smax(smax(smax(g, r, C.get('kr', 0.08)), ws, C.get('ks', 0.03)), k, C.get('kk', 0.05)); up = smax(up, s.belt(y) - 0.15 - z, 0.01)
        o = smin(lo, up, C.get('ku', 0.012) * step(y, s.C.get('rear', (1.35, 1.6))[0], s.C.get('rear', (1.35, 1.6))[0] - 0.15)); o = o if d is None else o + d * np.where(y < -.9, step(np.maximum(np.maximum(w, f), b) - h, -.045, .010), 1.0); return o if e is None else o + e * step(z, 0.7, 0.8)
    def terms(s, a, y, z):
        w = (a - s.W(y, z)) * s.W.nor(y, z); f = (s.F(a, z) - y) * s.F.nor(a, z); b = (y - s.B(a, z)) * s.B.nor(a, z); h = (z - s.H(a, y)) * s.H.nor(a, y)
        g = (a - s.G(y, z)) * s.G.nor(y, z); r = (z - s.R(a, y)) * s.R.nor(a, y); ws = (s.S(a, z) - y) * s.S.nor(a, z); k = (y - s.K(a, z)) * s.K.nor(a, z); return w, f, b, h, g, r, ws, k
    def f(s, a, y, z):
        a = np.abs(a); return s.mixed(*s.terms(a, y, z), y, z, None if s.D is None else s.D(s_of(a, y), z), None if s.E is None else s.E(a, y))
    def slab(s, ia, iy, iz):
        """f on one sheet of the grid (straight out of the tables: quick)"""
        a = AG[ia]; y = YG[iy][:, None]; z = ZG[iz][None, :]; yz = np.ix_(iy, iz); W, F, B, H, G, R, S, K = s.W, s.F, s.B, s.H, s.G, s.R, s.S, s.K
        T = (a - W.h[yz]) * W.n[yz], (F.h[ia, iz][None] - y) * F.n[ia, iz][None], (y - B.h[ia, iz][None]) * B.n[ia, iz][None], (z - H.h[ia, iy][:, None]) * H.n[ia, iy][:, None], (a - G.h[yz]) * G.n[yz], (z - R.h[ia, iy][:, None]) * R.n[ia, iy][:, None], (S.h[ia, iz][None] - y) * S.n[ia, iz][None], (y - K.h[ia, iz][None]) * K.n[ia, iz][None]; d = e = None
        if s.D is not None: q = s_of(a, YG[iy]) / U; i = np.clip(q.astype(int), 0, len(SG) - 2); t = (q - i)[:, None]; d = s.D.h[i][:, iz] * (1 - t) + s.D.h[i + 1][:, iz] * t
        if s.E is not None: e = s.E.h[ia, iy][:, None]
        return s.mixed(*T, y, z, d, e)
    def grad(s, P, e=0.0015):
        a, y, z = np.abs(P).T[0], P[:, 1], P[:, 2]; G = np.stack([s.f(a + e, y, z) - s.f(a - e, y, z), s.f(a, y + e, z) - s.f(a, y - e, z), s.f(a, y, z + e) - s.f(a, y, z - e)], 1) / (2 * e); return G
    def snap(s, P, n=2, mx=0.02):
        P = P.copy(); sg = np.where(P[:, 0] < 0, -1.0, 1.0)
        for _ in range(n): G = s.grad(P); d = s.f(P[:, 0], P[:, 1], P[:, 2]); m = np.clip(d / np.maximum((G ** 2).sum(1), 0.05), -mx, mx)[:, None] * G; P = P - m * np.c_[sg, np.ones(len(P)), np.ones(len(P))]
        return P
    def normal(s, P): G = s.grad(P); G[:, 0] *= np.where(P[:, 0] < 0, -1.0, 1.0); G[np.abs(P[:, 0]) < 1e-5, 0] = 0; return G / np.maximum(np.linalg.norm(G, axis=1), 1e-9)[:, None]
    # where a line looking straight at the car meets it
    def _hit(s, F, t0, t1, n=500):
        t = np.linspace(t0, t1, n); v = F(t); i = np.where((v[:-1] > 0) & (v[1:] <= 0))[0]
        if not len(i): return t[np.argmin(v)]
        return brentq(lambda q: float(F(np.array([q]))[0]), t[i[0]], t[i[0] + 1], xtol=1e-5)
    def at(s, q, z):
        """the place on the bare skin that's q round the car and z up"""
        b = s.bare
        if q < S1 + .30: lo, hi = 0.0, .87; g = lambda x: b.fr(x, z)[0] - q
        elif q > SM - S1 - .30: lo, hi = 0.0, .87; g = lambda x: b.bk(x, z)[0] - q
        else: g = None
        if g is not None:
            v0, v1 = g(lo), g(hi)
            if v0 * v1 < 0: x = brentq(g, lo, hi, xtol=1e-4); return b.front(x, z) if q < SM / 2 else b.back(x, z)
        h = lambda y: b.sd(y, z)[0] - q; y = brentq(h, -2.0, 2.0, xtol=1e-4); return b.side(y, z)
    # .. and how far round that is: (s, z) on the wall picture, from a place on the side (y, z), the nose or the tail (x, z)
    def sd(s, y, z): p = s.side(y, max(z, .30)); return float(s_of(p[0], y)), z
    def fr(s, x, z): return float(s_of(x, s.front(x, max(z, .30))[1])), z
    def bk(s, x, z): return float(s_of(x, s.back(x, max(z, .32))[1])), z
    def side(s, y, z): return np.array([s._hit(lambda t: s.f(t, np.full_like(t, y), np.full_like(t, z)), 1.05, 0.0), y, z])
    def front(s, x, z): return np.array([x, s._hit(lambda t: s.f(np.full_like(t, x), t, np.full_like(t, z)), -2.4, 0.5), z])
    def back(s, x, z): return np.array([x, s._hit(lambda t: s.f(np.full_like(t, x), t, np.full_like(t, z)), 2.4, -0.5), z])
    def top(s, x, y): return np.array([x, y, s._hit(lambda t: s.f(np.full_like(t, x), np.full_like(t, y), t), 1.75, 0.3)])
    def skin(s, h=0.010):
        """the fine skin over the x >= 0 half: points and faces"""
        from skimage.measure import marching_cubes
        k = round(h / U); ix = np.arange(0, int(0.96 / U), k); iy = np.arange(int(0.15 / U), len(YG) - int(0.15 / U), k); iz = np.arange(int(0.08 / U), int(1.70 / U), k); D = np.stack([s.slab(i, iy, iz) for i in ix]).astype('f4'); h = k * U
        V, F, _, _ = marching_cubes(D, 0.0, spacing=(h, h, h)); V = V + (0, YG[iy[0]], ZG[iz[0]]); m = V[:, 0] < 1e-6; V = V.astype('f8'); V = s.snap(V, 2); V[m, 0] = 0; V[:, 0] = np.maximum(V[:, 0], 0); return V, F
    def lift(s, P, ax, off=0.0, n=6):
        """points put on the solid by moving them along one axis only (0: x, 1: y, 2: z), then `off` metres out along its normal"""
        P = np.array(P, float); sg = np.where(P[:, 0] < 0, -1.0, 1.0)
        for _ in range(n): G = s.grad(P); g = G[:, ax] * (sg if ax == 0 else 1); g = np.where(np.abs(g) < 0.12, 0.12 * np.sign(g + 1e-9), g); P[:, ax] -= np.clip(s.f(P[:, 0], P[:, 1], P[:, 2]) / g, -0.08, 0.08)
        return P + s.normal(P) * off if off else P


# ------------------------------------------------------------------ what's drawn on it
PX = 700      # (dots to a metre)
class Draw:
    """a picture in metres, u across and v up: its colours, and beside it how high, how shiny and how metal each bit is"""
    def __init__(s, name, w, h, paint, gloss=0.92, defs='', px=PX): s.name, s.w, s.h, s.defs, s.px = name, w, h, defs, px; s.c = [f'<rect x="-1" y="-1" width="{w + 2}" height="{h + 2}" fill="{paint}"/>']; s.x = [f'<rect x="-1" y="-1" width="{w + 2}" height="{h + 2}" fill="{s.k(0.5, gloss, 0)}"/>']
    k = staticmethod(lambda h, g, m: 'rgb(%d,%d,%d)' % tuple(round(255 * q) for q in (h, g, m)))
    def path(s, P, close, smooth=False): P = curve(list(P) + ([P[0]] if close else []), 6) if smooth else P; return 'M' + 'L'.join('%.4f %.4f' % tuple(p[:2]) for p in P) + ('Z' if close else '')
    def poly(s, P, col, g=0.9, m=0, h=0.5, op=1, smooth=False, rim=None):
        """a filled outline. rim=(width, colour, height): a line round it"""
        q = s.path(P, True, smooth); r = f' stroke="{rim[1]}" stroke-width="{rim[0]}" stroke-linejoin="round"' if rim else ''; r2 = f' stroke="{s.k(rim[2], g, 0)}" stroke-width="{rim[0]}" stroke-linejoin="round"' if rim else ''
        s.c.append(f'<path d="{q}" fill="{col}" opacity="{op}"{r}/>'); s.x.append(f'<path d="{q}" fill="{s.k(h, g, m)}"{r2}/>'); return s
    def line(s, P, w, col, g=0.9, m=0, h=0.5, op=1, smooth=True, cap='round', close=False): q = s.path(P, close, smooth); s.c.append(f'<path d="{q}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round" opacity="{op}"/>'); s.x.append(f'<path d="{q}" fill="none" stroke="{s.k(h, g, m)}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'); return s
    def gap(s, P, w=0.0065, smooth=True, close=False, col='#050505'): s.line(P, w * 1.9, col, 0.9, 0, 0.42, 0.20, smooth, 'butt', close); return s.line(P, w, col, 0.15, 0, 0.05, 0.92, smooth, 'butt', close)      # (where two panels meet)
    def raw(s, c, x=None): s.c.append(c); s.x.append(x) if x else None; return s
    def done(s):
        f = lambda n, L: svg(n, round(s.w * s.px), round(s.h * s.px), f'<defs>{s.defs}</defs><g transform="scale({s.px} {-s.px}) translate(0 {-s.h})">' + ''.join(L) + '</g>'); return f(s.name + '_c', s.c), f(s.name + '_x', s.x)
def skinmat(name, D, texel=1.0, depth=0.007):
    """a material wearing a Draw (its pictures by the mesh's own u, v)"""
    c, x = D if isinstance(D, tuple) else D.done()
    def make(n):
        n.new('ShaderNodeTexImage'); q, _ = n.img(c); r, _ = n.img(x); r.node.image.colorspace_settings.name = 'Non-Color'; h, g, m = n.xyz(r); return dict(col=q, gloss=n.add(g, n.mul(m, 0.55 / 0.45)), bump=n.bump(h, depth))
    return mat(name, make=make, texel=texel)
def patch(P2, step_=0.09, inner=True):
    """an outline in the flat, filled with triangles about `step_` across: (points, faces, how many of the points are the outline)"""
    from mathutils.geometry import delaunay_2d_cdt
    P2 = np.array(P2, float); n = len(P2); add = []
    if inner:
        lo, hi = P2.min(0), P2.max(0); g = [np.linspace(lo[i], hi[i], max(2, int(round((hi[i] - lo[i]) / step_)) + 1))[1:-1] for i in (0, 1)]
        for a in g[0]:
            for b in g[1]:
                q = np.array([a, b]); e = np.roll(P2, -1, 0) - P2; t = np.clip(((q - P2) * e).sum(1) / np.maximum((e * e).sum(1), 1e-12), 0, 1); d = np.linalg.norm(q - P2 - e * t[:, None], axis=1).min()
                if inside(q[None], P2)[0] and d > step_ * 0.42: add.append(q)
    V = [Vector(p) for p in list(P2) + add]; o = delaunay_2d_cdt(V, [], [list(range(n))], 1, 1e-6); V2 = np.array([tuple(v) for v in o[0]]); F = [f for f in o[2] if inside(V2[list(f)].mean(0)[None], P2)[0]]
    key = {tuple(np.round(p, 5)): i for i, p in enumerate(V2)}; first = [key.get(tuple(np.round(p, 5))) for p in P2]
    if None not in first: rest = [i for i in range(len(V2)) if i not in set(first)]; o2 = first + rest; back = {v: i for i, v in enumerate(o2)}; V2 = V2[o2]; F = [[back[i] for i in f] for f in F]
    return V2, F, n
def inside(Q, P):
    x, y = Q[:, 0], Q[:, 1]; c = np.zeros(len(Q), bool); j = len(P) - 1
    for i in range(len(P)):
        a, b = P[i], P[j]; m = (a[1] > y) != (b[1] > y)
        if m.any(): c ^= m & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] if b[1] != a[1] else 1e-12) + a[0])
        j = i
    return c
def rounded(P, r, n=3):
    """an outline with its corners rounded off (r: one radius or one each)"""
    P = [np.array(p, float) for p in P]; o = []; rr = r if hasattr(r, '__len__') else [r] * len(P)
    for i, p in enumerate(P):
        a, b = P[i - 1] - p, P[(i + 1) % len(P)] - p; la, lb = np.linalg.norm(a), np.linalg.norm(b); k = min(rr[i], la * 0.45, lb * 0.45)
        if k < 1e-4: o.append(tuple(p)); continue
        for t in np.linspace(0, 1, n + 1): o.append(tuple((p + a / la * k) * (1 - t) ** 2 + 2 * p * t * (1 - t) + (p + b / lb * k) * t * t))
    return o
def resample(P, d):
    """an outline with points no further than d apart"""
    o = []; P = [np.array(p, float) for p in P]
    for p, q in zip(P, P[1:] + P[:1]): n = max(1, int(math.ceil(np.linalg.norm(q - p) / d))); o += [tuple(p + (q - p) * i / n) for i in range(n)]
    return o


# ------------------------------------------------------------------ the shell: a fine one to bake from and a light one with its holes cut
def tosolid(name, V, F): me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def cutter(name, V, F, n, N, out, inn):
    """a patch made into a solid: `out` metres in front of it to `inn` behind (N: which way's out)"""
    k = len(V); A, B_ = V + N * out, V - N * inn; G = [list(f) for f in F] + [[i + k for i in f][::-1] for f in F] + [[i, i + k, (i + 1) % n + k, (i + 1) % n] for i in range(n)]; o = tosolid(name, np.concatenate([A, B_]), G); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
SEAM = dict(captur=[(0, .8825), (.40, .8785), (.552, .8885), (.716, .9055), (1.0, .9285), (1.285, .9515), (1.33, .9515)], ecosport=[(0, .953), (.20, .957), (.39, .964), (.60, .985), (.85, 1.0), (1.139, 1.012), (1.30, 1.014)], juke=[(0, .914), (.39, .909), (.50, .934), (.70, .940), (1.046, .956), (1.34, .974)])
def onlamp(id, s, y, z):
    """is it on the front: below the bonnet's shut line? (the lamps and the grille run up over the edge there, and they're drawn on the wall's picture; the two pictures change over just above it, in plain paint)"""
    P = np.array(SEAM[id]); return (y < -.9) & (s < P[-1, 0]) & (z < np.interp(s, P[:, 0], P[:, 1]) + .016)
def shell(id, B, wall, top, holes, wells, tris, fine=0.010, regions=None):
    """holes: [(points on the skin (n x 3), faces, how many are its edge, way out)]; wells: {axle y: outline (y, z)}. Gives (the fine one, the light one)"""
    V, F = B.skin(fine); m = V[:, 0] < 1e-6; n = len(V); mir = np.where(m, np.arange(n), np.arange(n) + n); VV = np.concatenate([V, V * (-1, 1, 1)]); FF = np.concatenate([F, mir[F][:, ::-1]])
    # .. the fine one: cut away inside the holes (a little short of the edge, so the light one's edge always has something to look at)
    C = VV[FF].mean(1); gone = np.zeros(len(FF), bool)
    for ax, o2, zlim in B.gone: gone |= inside(C[:, ax], np.array(o2)) & zlim(C)
    FH = FF[~gone]; P = VV; a = np.abs(P[:, 0]); T = B.terms(a, P[:, 1], P[:, 2]); lo_, up_ = np.stack(T[:4]), np.stack(T[4:]); istop = np.where((up_.max(0) < lo_.max(0)) & (P[:, 2] > .9), np.isin(up_.argmax(0), (1, 2)), (lo_.argmax(0) == 3) & (P[:, 1] < -.7)) & ~onlamp(id, s_of(a, P[:, 1]), P[:, 1], P[:, 2])
    uw = np.stack([s_of(a, P[:, 1]) / SM, P[:, 2] / ZT], 1); ut = np.stack([a / AT, (P[:, 1] + YT) / (2 * YT)], 1)
    hi = tosolid(id + '_shell', VV, FH); cls = istop[FH].sum(1) >= 2; L = FH.ravel(); q = np.repeat(cls, 3)[:, None]; l = hi.data.uv_layers.new(name='src'); l.data.foreach_set('uv', np.where(q, ut[L], uw[L]).astype('f').ravel()); [hi.data.materials.append(x) for x in (wall, top)]; hi.data.polygons.foreach_set('material_index', cls.astype('i4')); K = B.normal(VV); hi.data.polygons.foreach_set('use_smooth', np.ones(len(FH), bool)); hi.data.normals_split_custom_set_from_vertices(K)
    # .. the light one: thinned out, put back on the true surface, then its holes cut
    lo = tosolid(id + '_shell_lo', VV, FF); b = bmesh.new(); b.from_mesh(lo.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); b.to_mesh(lo.data); b.free(); g = lo.vertex_groups.new(name='w'); P = pts(lo); w = B.C.get('weight', lambda P: np.ones(len(P)))(P); [g.add(np.where(np.round(w * 20) == k)[0].tolist(), float(k / 20), 'REPLACE') for k in np.unique(np.round(w * 20))]
    d = lo.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(lo.data.polygons); d.use_collapse_triangulate = True; d.vertex_group = 'w'; d.vertex_group_factor = 1.0; d.use_symmetry = True; d.symmetry_axis = 'X'; bpy.context.view_layer.update(); swap(lo); P = B.snap(pts(lo), 3, 0.01); setpts(lo, P); print('   thinned', len(lo.data.polygons), flush=True)
    cut = []
    for y, o2 in wells.items():
        for sx in (-1, 1): P2, F2, n2 = patch(o2, inner=False); cut.append((cutter('well', np.c_[np.full(len(P2), sx * 0.85), P2], F2, n2, np.tile([sx, 0, 0.], (len(P2), 1)), 0.35, 0.35), 'well'))
    for P3, F3, n3, N3 in holes: cut.append((cutter('hole', P3, F3, n3, N3, 0.05, 0.022), 'hole'))
    for c, kind in cut:
        d = lo.modifiers.new('b', 'BOOLEAN'); d.operation = 'DIFFERENCE'; d.object = c; d.solver = 'EXACT'; bpy.context.view_layer.update(); before = len(lo.data.polygons); swap(lo)
        if kind == 'hole' :      # (the far side of the cut: gone, so you can see in)
            b = bmesh.new(); b.from_mesh(lo.data); bmesh.ops.triangulate(b, faces=b.faces); Q = np.array([f.calc_center_median()[:] for f in b.faces]); v = B.f(Q[:, 0], Q[:, 1], Q[:, 2]); kill = [f for f, q, z in zip(b.faces, v, Q[:, 2]) if q < -0.0205 and z > 0.9]; bmesh.ops.delete(b, geom=kill, context='FACES'); b.to_mesh(lo.data); b.free()
        bpy.data.objects.remove(c)
    b = bmesh.new(); b.from_mesh(lo.data); bmesh.ops.triangulate(b, faces=b.faces); bmesh.ops.dissolve_degenerate(b, dist=0.0004, edges=b.edges); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(lo.data); b.free()
    # .. its normals the true ones (so it shines as smoothly as the fine one), and its materials (they only say how sharp each part's picture is)
    # .. (split where the kinds of place meet, so each gets its own share of the picture: the baker scales whole islands)
    P = pts(lo); me = lo.data; T_ = np.array([p.vertices[:] for p in me.polygons]); fn = np.array([p.normal[:] for p in me.polygons]); on = np.abs(B.f(P[:, 0], P[:, 1], P[:, 2])) < 0.004; reg = regions[1](P[T_].mean(1), fn, on[T_].all(1)).astype('i4')
    u_, i_ = np.unique(T_ * 16 + reg[:, None], return_inverse=True); P, T_ = P[u_ // 16], i_.reshape(-1, 3); me = bpy.data.meshes.new(id + '_shell_lo'); me.from_pydata(P.tolist(), [], T_.tolist()); me.update(); lo.data = me
    Kv = B.normal(P); on = on[u_ // 16]; k3 = Kv[T_]; same_ = on[T_] & ((k3 * fn[:, None]).sum(-1) > 0.55); k3 = np.where(same_[..., None], k3, fn[:, None]); me.polygons.foreach_set('use_smooth', np.ones(len(T_), bool)); me.normals_split_custom_set(k3.reshape(-1, 3).tolist())
    mats = [mat(f'{id}_t{i}', '#444444', 0.3, texel=t) for i, t in enumerate(regions[0])]; [me.materials.append(q) for q in mats]; me.polygons.foreach_set('material_index', reg); LOW[hi.name] = lo; print('   light shell', len(T_), flush=True); return hi, lo
def swap(o): me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
ZT, AT, YT = 1.60, 0.95, 2.30      # (how big the pictures are: the wall SM x ZT, the top AT x 2 YT)


# ------------------------------------------------------------------ the bits that are fixed to it (the same idea on all three, each with its own numbers)
CW = dict(N='M7 79V2L43 77V0', A='M5.5 79L20 6H30L44.5 79M11 57H39', K='M7 79V0M44 -1L10 45M19 34L44 80', R='M7 79V7H28Q43 7 43 22.5Q43 38 28 38H7M25 38L42 79', E='M44 7H7V72H44M7 39H38', J='M43 0V55Q43 72 25 72Q7 72 7 52', I='M25 79V0', M='M7 79V3L25 44L43 3V79', Y='M5 -1L25 42L45 -1M25 40V79')      # (the letters of a British number plate: 79 mm high, a 14 mm line)
def plate(id, name, B, y, z, back=False, tilt=0):
    """a number plate: white in front, yellow behind; UK on a blue band at its left"""
    wd = {'I': 22}; W = [wd.get(c, 50) for c in name]; tot = sum(W) + 11 * (len(W) - 1); x = 285 - tot / 2; g = ''
    for c, w in zip(name, W): g += f'<path transform="translate({x - (50 - w) / 2} 16)" d="{CW[c]}" fill="none" stroke="#0b0b0b" stroke-width="{13 if c in "MN" else 14}" stroke-linejoin="miter" stroke-miterlimit="3"/>'; x += w + 11
    f = svg(f'plate_{name}_{int(back)}', 1040, 222, f'<g transform="scale(2)"><rect width="520" height="111" fill="{"#f3c313" if back else "#f1f1ec"}"/><rect width="44" height="111" fill="#123a8c"/><text x="22" y="92" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="24" fill="#fff">UK</text><g transform="translate(22 38)"><rect x="-15" y="-10" width="30" height="20" fill="#1d2f7a"/><path d="M-15 -10L15 10M15 -10L-15 10" stroke="#fff" stroke-width="4.4"/><path d="M-15 -10L15 10M15 -10L-15 10" stroke="#c8102e" stroke-width="1.6"/><path d="M0 -10V10M-15 0H15" stroke="#fff" stroke-width="7"/><path d="M0 -10V10M-15 0H15" stroke="#c8102e" stroke-width="4"/></g>{g}<rect x="1.5" y="1.5" width="517" height="108" rx="5" fill="none" stroke="#222" stroke-width="2.2"/></g>')
    m = mat(f'plate{int(back)}', make=lambda n: dict(col=n.img(f)[0], gloss=.6), texel=2.6); r = 180 if back else 0; dy = 1 if back else -1; k = 0.006
    o = slab(f'plate{int(back)}', [(-.26, -.0555), (.26, -.0555), (.26, .0555), (-.26, .0555)], k * 2, m); place(o, rot=(tilt, 0, r)); place(o, (0, y + dy * .010, z)); h = box(f'holder{int(back)}', (.535, .016, .128), mat('holder', '#101112', .3, texel=.4), (0, y, z), (tilt * (-1 if back else 1), 0, 0)); return o
def mirrors(B, at, col, half=(.098, .078), depth=.125, skew=.02, foot=None, col2='#101112', gloss=.92, band=None):
    """the door mirrors: a smooth shell, its glass set into the back of it, a foot down to the door"""
    n = 40
    def shl(N, M, sx):
        V, F = [], []; A = np.arange(N) / N * TAU
        def ring(k, y): c, s_ = np.cos(A), np.sin(A); X = np.sign(c) * np.abs(c) ** .80 * half[0]; Z = np.sign(s_) * np.abs(s_) ** .86 * half[1]; Z = Z * (1 - .22 * X / half[0] * (Z > 0)) ; return np.stack([X * k + skew * (1 - k) * -1, np.full(N, y), Z * k + .10 * X * k], 1)
        R = [ring(.90, .016), ring(.93, 0.0), ring(1.0, 0.002)] + [ring(math.sqrt(max(0, 1 - t ** 2.3)), -depth * t) for t in np.linspace(.12, .985, M)]; V = np.concatenate(R + [[[-skew, -depth, 0]]]); L = len(R)
        for j in range(L - 1):
            for i in range(N): F.append([j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i])
        for i in range(N): F.append([(L - 1) * N + i, (L - 1) * N + (i + 1) % N, L * N])
        V = V * (sx, -1, 1) * (1, -1, 1); g = np.concatenate([ring(.905, .010), [[0, .010, 0]]]) * (sx, 1, 1); GF = [[i, (i + 1) % N, N] for i in range(N)]
        return V, [q[::-1] if sx > 0 else q for q in F], g, [q[::-1] if sx < 0 else q for q in GF]
    def paint(nn): x, y, z = nn.xyz(); q = nn.map(z, at[2] - half[1] * .22, at[2] - half[1] * .16); return dict(col=nn.mix(col2, col, q), gloss=nn.map(q, 0, 1, .35, gloss))
    m = mat('mirror shell', make=paint, texel=.8); gl = mat('mirror glass', '#c9d2d6', 1.0, True)
    for sx in (-1, 1):
        V, F, g, GF = shl(32, 9, sx); v2, f2, g2, gf2 = shl(14, 3, sx); T = np.array([sx * at[0], at[1], at[2]]); lo = mesh(f'mir{sx}_lo', v2 + T, f2, m, 60); mesh(f'mir{sx}', V + T, F, m, 60, lo=lo); lo = mesh(f'mirg{sx}_lo', g2 + T, gf2, gl); mesh(f'mirg{sx}', g + T, GF, gl, lo=lo)
        ft = foot or (.012, at[1] - .035, .055); p = B.side(ft[1], ft[2] if ft[2] > .5 else float(B.belt(ft[1])) - ft[2]); a = np.array([sx * (p[0] - .015), p[1], p[2]]); b = np.array([sx * (at[0] - half[0] * .55), at[1] - depth * .30, at[2] - half[1] * .55]); tube(f'mirf{sx}', [a, a * .55 + b * .45 + (0, 0, -.006), b], [.036, .030, .034], mat('mirror foot', col2, .35, texel=.6), 14, 6, 5, 2, flat=.62)
def handles(B, L, m, r=.0105, out=.020, cup=None):
    """door handles: a bar standing off the door. L: [(y0, y1, z), ...]"""
    for k, (y0, y1, z) in enumerate(L):
        for sx in (-1, 1):
            P = []
            for t, o in ((0, -.004), (.12, out * .8), (.5, out), (.88, out * .8), (1, -.004)): y = y0 + (y1 - y0) * t; p = B.bare.side(y, z); P.append((sx * (p[0] + o), y, z + .003 * math.sin(t * math.pi)))
            tube(f'handle{k}{sx}', P, [r * .9, r * 1.1, r * 1.15, r * 1.1, r * .9], m, 12, 5, 5, 1, flat=1.45, caps=False)
def rails(B, y0, y1, up, m, r=.013, inn=.035, z=None, n=7, foot=.12):
    for sx in (-1, 1):
        P = []
        for t in np.linspace(0, 1, n): y = y0 + (y1 - y0) * t; a = float(B.rail_w(y)) - inn; p = B.top(a, y); h = up * float(step(t, 0, foot) * step(t, 1, 1 - foot * 1.3)); P.append((sx * a, y, p[2] - .006 + h))
        tube(f'rail{sx}', P, r, m, 12, 5, 5, 1, flat=1.25)
def onscreen(B, x, z, off): p = B.bare.lift([[x, -.7, z]], 1, off); return p[0]
def wipers(B, W):
    """W: [(arm's foot (x, z), blade from (x, z), blade to (x, z)), ...] on the windscreen"""
    k = mat('wiper', '#0d0e0f', .3, texel=.4)
    for i, (a, b, c) in enumerate(W):
        A, Q, R = onscreen(B, *a, .020), onscreen(B, *b, .012), onscreen(B, *c, .012); M_ = (Q * .45 + R * .55) + (0, -.012, .012); tube(f'arm{i}', [A, (A + M_) / 2 + (0, -.008, .008), M_], [.011, .008, .006], k, 8, 4, 3, 1); tube(f'blade{i}', [Q, (Q + R) / 2 + (0, 0, .004), R], [.005, .008, .005], k, 6, 4, 3, 1, flat=1.6)
def edge_a(B, sheet, z):
    """how far out the windscreen (S) or back window (K) is where it meets the side, at height z"""
    a = .7
    for _ in range(60): y = float(sheet(np.array([a]), np.array([z]))[0]); a = .5 * a + .5 * float(B.G(np.array([y]), np.array([z]))[0])
    return a
def windows(B, side, ends, tint):
    """cuts and glass. side: [(outline (y, z), corner radius, glass)], ends: [('S' or 'K', bottom z, top z, in from the edge, corner radius, glass)]. Gives shell()'s holes; the glass is made here"""
    H = []; B.gone = []; rim = mat('window rubber', '#0b0b0c', .3, texel=.3)
    def one(nm, P2, ax, sx, g, st_):
        V, F, n = patch(P2, st_); P = np.insert(V, ax, sx * .75 if ax == 0 else -.7 if ax == 1 and sx < 0 else 1.8, axis=1); P = B.bare.lift(P, ax, 0, 9); N = B.bare.normal(P); H.append((P, F, n, N)); mesh('glass ' + nm, P - N * .005, [f if (np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) @ N[f[0]]) > 0 else f[::-1] for f in F], mat(g, glass=tint[g]), 180)
        q = P[:n]; k = N[:n]; e = (np.roll(q, -1, 0) - np.roll(q, 1, 0)); w = nrm(np.cross(e, k)); w *= np.sign((w * (q - q.mean(0))).sum(1))[:, None]; q = q - w * .0008; onto(mesh('rim ' + nm, np.concatenate([q + k * .001, q - k * .026]), [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)], rim, 40))
    for i, (o, r, g) in enumerate(side):
        P2 = resample(rounded(o, r, 2), .16); c = np.array(P2).mean(0); B.gone.append(((1, 2), [tuple(c + (np.array(p) - c) * (1 - .009 / max(.02, np.linalg.norm(np.array(p) - c)))) for p in P2], lambda C: np.abs(C[:, 0]) > .45))
        for sx in (-1, 1): one(f'side{i}{sx}', P2, 0, sx, g, .20)
    for w, z0, z1, inn, r, g in ends:
        sh = getattr(B, w); zs = np.linspace(z0, z1, 6); R = [(edge_a(B, sh, z) - (inn(z) if callable(inn) else inn), z) for z in zs]; o = R + [(-x, z) for x, z in R[::-1]]; P2 = resample(rounded(o, [r if i in (0, 5, 6, 11) else 0 for i in range(12)], 3), .17); c = np.array(P2).mean(0)
        B.gone.append(((0, 2), [tuple(c + (np.array(p) - c) * (1 - .009 / max(.02, np.linalg.norm(np.array(p) - c)))) for p in P2], (lambda C: (C[:, 1] < .3) & (C[:, 2] > 1.0)) if w == 'S' else (lambda C: (C[:, 1] > 1.2) & (C[:, 2] > 1.0)))); one('front' if w == 'S' else 'back', P2, 1, -1 if w == 'S' else 1, g, .20)
    return H
nrm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def wellcuts(B, r, n=22):
    """the wheel wells: outlines (y, z), and their insides for the fine one"""
    o = {}; m = mat('well', make=lambda n: dict(col=n.mix('#0b0b0c', '#17181a', n.noise(.05, 3)), gloss=.12, bump=n.bump(n.noise(.03, 3), .004)), texel=.25)
    for y, rr in zip(B.sp['axle'], r if hasattr(r, '__len__') else (r, r)):
        a = np.linspace(math.pi * 1.02, -math.pi * .02, n); c = B.sp['wheel_r']; P = [(y + math.cos(q) * -rr * -1, c + math.sin(q) * rr) for q in a]; P = [(y - rr, .06)] + P + [(y + rr, .06)]; o[y] = P
        for sx in (-1, 1):
            k = len(P); V = [(sx * (.98), p[0], p[1]) for p in P] + [(sx * .4995, p[0], p[1]) for p in P]; onto(mesh(f'well{y}{sx}', V, [[i, i + 1, i + 1 + k, i + k] for i in range(k - 1)] + [list(range(k, 2 * k))], m, 40))
        B.gone.append(((1, 2), [(y + (p[0] - y) * (1 - .007 / rr), c + (p[1] - c) * (1 - .007 / rr)) for p in P], lambda C: (np.abs(C[:, 0]) > .52) & (C[:, 2] < .85)))
    return o
def calipers(B, r, col='#2c2e30'):
    """the brake calipers (they don't turn, so they're the car's, not the wheel's): just behind the spokes"""
    m = mat('caliper', col, .45, texel=.6); tx = B.sp['track']; k = r / .16
    for y, back in zip(B.sp['axle'], (1, -1)):
        for sx in (-1, 1): o = box(f'caliper{y}{sx}', (.036, .062 * k, .135 * k), m, r=.012, seg=3, lo=0); place(o, rot=(back * -20, 0, 0)); place(o, (sx * (tx + .030), y + back * .128 * k * .95, B.sp['wheel_r'] + .046 * k))
def lens(B, P, m, name='lens', off=.0015, st_=.12):
    """clear plastic over a lamp: its outline as (s, z) on the wall; on both sides"""
    P3 = np.array([B.at(q, z) for q, z in P]); V, F, n = patch(P, st_); Q = np.array([B.at(q, z) for q, z in V]); N = B.bare.normal(Q); Q = Q + N * off
    for sx in (-1, 1): k = Q * (sx, 1, 1); K_ = N * (sx, 1, 1); mesh(f'{name}{sx}', k, [f if (np.cross(k[f[1]] - k[f[0]], k[f[2]] - k[f[0]]) @ K_[f[0]]) > 0 else f[::-1] for f in F], m, 180)
    return Q


# ------------------------------------------------------------------ the road wheels: about their own middles, outer face to -x, turning about x
def pol(L, a0=0.0): return [(math.cos(math.radians(a + a0)) * r, math.sin(math.radians(a + a0)) * r) for r, a in L]
def arcp(r, a0, a1, n=5): return [(r, a0 + (a1 - a0) * i / (n - 1)) for i in range(n)]
def flat(P, d): P = np.asarray(P, float); return np.c_[-np.broadcast_to(d, len(P)), -P[:, 0], P[:, 1]]      # (the wheel seen from outside, u right and v up, d out towards you -> its place)
def wheel(id, sp, R, wins, dish, art, crown=.010, side='#1a1b1c', rim=('#cfd3d6', .85, True), inner='#2b2d2f', cap=None, word='WINTER TOURING', size='215/60 R17', thick=.030, wall='#1b1b1c', lipw=.945):
    """R: how big round the alloy is. wins: the holes in it, outlines in (u, v), metres. dish(r): how far out its face is at r. art(d): draws the face (a Draw, its middle at (R, R))"""
    r, w = sp['wheel_r'], sp['wheel_w']; h = w / 2; T = lambda o: place(o, rot=(0, -90, 0))
    # the tyre: tread blocks round the outside, the maker's ring of letters on its wall
    tr = svg('tread3', 1024, 512, '<rect width="1024" height="512" fill="#000"/>' + ''.join(f'<path d="{p}" fill="#fff"/>' for i in range(8) for x in [i * 128] for p in (f'M{x + 8} 0H{x + 112}L{x + 122} 84H{x + 18}Z', f'M{x + 30} 112L{x + 140} 112L{x + 150} 236H{x + 40}Z', f'M{x + 40} 268H{x + 150}L{x + 140} 396H{x + 30}Z', f'M{x + 18} 424H{x + 122}L{x + 112} 512H{x + 8}Z')) + ''.join(f'<path d="M-20 112L10 112L20 236H-20ZM-20 268H20L10 396H-20Z" fill="#fff"/>' for _ in (0,)) + ''.join(f'<path d="M{x} 130l6 90M{x} 380l6 -96M{x} 10l5 64M{x} 500l5 -66" stroke="#555" stroke-width="5"/>' for x in range(20, 1024, 32)))
    lt = f'<g fill="none" stroke="#fff"><circle cx="512" cy="512" r="498" stroke-width="5" opacity=".6"/><circle cx="512" cy="512" r="{512 * (R + .012) / r}" stroke-width="7" opacity=".8"/><circle cx="512" cy="512" r="{512 * (R + .023) / r}" stroke-width="3" opacity=".5"/></g><path id="u" d="M{512 - 512 * .86} 512A{512 * .86} {512 * .86} 0 0 1 {512 + 512 * .86} 512" fill="none"/><path id="l" d="M{512 - 512 * .905} 512A{512 * .905} {512 * .905} 0 0 0 {512 + 512 * .905} 512" fill="none"/><g font-family="Montserrat" font-weight="800" font-size="52" letter-spacing="7" fill="#fff"><text><textPath href="#u" startOffset="50%" text-anchor="middle">{word}</textPath></text><text font-size="40"><textPath href="#l" startOffset="50%" text-anchor="middle">{size} 96H  ·  M+S</textPath></text></g>'
    sw = svg(f'sidewall_{id}', 1024, 1024, '<rect width="1024" height="1024" fill="#000"/>' + lt)
    def rub(n):
        x, y, z = n.xyz(); u, v, _ = n.xyz(n.uv()); q = n.math('SQRT', n.add(n.mul(y, y), n.mul(z, z))); tread = n.map(q, r - .012, r - .007); c1, _ = n.img(tr, n.vec(n.mul(u, 9.0), n.map(x, -h * .92, h * .92, 0, 1, False), 0), 'REPEAT'); c2, _ = n.img(sw, n.vec(n.add(n.mul(y, -.5 / r), .5), n.add(n.mul(z, .5 / r), .5), 0)); out = n.mul(n.math('LESS_THAN', x, 0), n.math('SUBTRACT', 1.0, tread)); rib = n.mul(n.wave(.011, 'X', at=n.vec(n.mul(u, TAU * r), 0, 0)), n.map(q, r - .040, r - .012)); base = n.mix(n.mix('#070707', '#242526', c1), n.mix(wall, '#343536', n.mul(c2, .75)), n.math('SUBTRACT', 1.0, tread))
        return dict(col=n.mix(base, '#2b2a28', n.mul(n.noise(.05, 4), .18)), gloss=n.add(.16, n.mul(c2, .1)), bump=n.bump(n.add(n.mul(c1, tread), n.add(n.mul(n.mul(c2, out), .35), n.mul(rib, n.mul(n.math('SUBTRACT', 1.0, tread), .10)))), .006))
    b0 = R + .004; prof = [(b0, h - .0165), (b0 + .006, h - .0075), (b0 + .022, h - .001), ((b0 + r) / 2, h), (r - .024, h - .006), (r - .010, h - .016), (r - .003, h - .034), (r, h - .06), (r, 0)]; P = prof + [(a, -b) for a, b in prof[-2::-1]]; ty = lathe('tyre', curve(P, 3), mat('rubber', make=rub, texel=.85), 144, None, smooth=60); lo = lathe('tyre_lo', [P[i] for i in (0, 2, 4, 6, 8, 10, 12, 14, 16)], None, 36, None, smooth=70); LOW.pop('tyre_lo', None); LOW['tyre'] = lo; T(ty)
    # the rim's lip and the well behind the spokes, its closed back, the brake disc
    f0 = h - .018; e = float(dish(R * .93)); lip = mat('rim lip', *rim, texel=1.0); q = lathe('lip', curve([(R + .003, f0 - .006), (R + .002, f0 - .001), (R - .003, f0), (R * (lipw + .017), f0 - .008), (R * lipw, e - .004)], 3), lip, 120, None, smooth=60); lo = lathe('lip_lo', [(R + .003, f0 - .006), (R - .0005, f0), (R * lipw, e - .004)], None, 36, None, smooth=70); LOW['lip'] = lo; LOW.pop('lip_lo', None); T(q)
    T(lathe('barrel', [(0, -.050), (R * .90, -.050), (R * .925, -.040), (R * lipw, e - .003)], mat('barrel', inner, .45, texel=.6), 96, 24, smooth=30)); st = mat('disc', make=lambda n: dict(col=n.mix('#8f9193', '#b4b6b8', n.wave(.0035, 'X', 3, rings=True, at=n.scale(n.obj(), (0, 1, 1)))), gloss=.62, metal=True), texel=.7); k = R * .66
    T(lathe('disc', [(.050, .004), (k - .002, .004), (k, .001), (k, -.012)], st, 80, 20, smooth=30)); T(lathe('bell', [(.048, .004), (.062, .004), (.060, .022), (0, .024)], mat('bell', '#3a3b3c', .4, texel=.5), 40, 12, smooth=30))
    # the alloy: its face a height map (crowned between its edges), the holes with real walls
    g = np.arange(-R, R + .001, .0016); Ug, Vg = np.meshgrid(g, g, indexing='ij'); M = np.zeros(Ug.shape, bool)
    for p in wins: M |= inside(np.stack([Ug.ravel(), Vg.ravel()], 1), np.array(p)).reshape(M.shape)
    dist = distance_transform_edt(~M) * .0016; rr = np.hypot(Ug, Vg); face = lambda D_, q: dish(q) - crown * np.clip(1 - D_ / .020, 0, 1) ** 2.2; Hh = face(dist, rr); keep = (rr < R * (lipw + .007)) & (dist > 0); idx = -np.ones(M.shape, int); idx[keep | True] = np.arange(M.size); a, b, c, d_ = idx[:-1, :-1].ravel(), idx[1:, :-1].ravel(), idx[1:, 1:].ravel(), idx[:-1, 1:].ravel(); m4 = (keep[:-1, :-1] & keep[1:, 1:] & keep[1:, :-1] & keep[:-1, 1:]).ravel(); F = np.stack([a, b, c, d_], 1)[m4]; V = flat(np.stack([Ug.ravel(), Vg.ravel()], 1), Hh.ravel()); used = np.unique(F); back = -np.ones(len(V), int); back[used] = np.arange(len(used)); uv = np.stack([Ug.ravel() / (2 * R) + .5, Vg.ravel() / (2 * R) + .5], 1)[F.ravel()]
    D_ = Draw('face_' + id, 2 * R, 2 * R, '#000', .9, px=1000 / (2 * R)); art(D_); fm = skinmat('face', D_, texel=1.25, depth=.003); sm = mat('spoke side', side, .5, texel=.45); hi = mesh('alloy', V[used], back[F], fm, 180, uv=uv); vl, fl = [], []
    from mathutils.geometry import delaunay_2d_cdt
    out = pol([(R * (lipw + .008), i * 12) for i in range(30)]); loops = [out] + [list(p) for p in wins]; pp, ee = [], []
    for L in loops: k0 = len(pp); pp += L; ee += [(k0 + i, k0 + (i + 1) % len(L)) for i in range(len(L))]
    for rr_ in (.0, R * .22, R * .42, R * .62):
        for i in range(1 if rr_ == 0 else 5 if rr_ < R * .3 else 10): p = (math.cos(i * TAU / (5 if rr_ < R * .3 else 10) + .3) * rr_, math.sin(i * TAU / (5 if rr_ < R * .3 else 10) + .3) * rr_); pp += [p] if all(not inside(np.array([p]), np.array(q) )[0] and np.min(np.linalg.norm(np.array(q) - p, axis=1)) > .012 for q in wins) else []
    o = delaunay_2d_cdt([Vector(p) for p in pp], ee, [], 0, 1e-6); v2 = np.array([tuple(q) for q in o[0]]); tri = [f for f in o[2] if inside(v2[list(f)].mean(0)[None], np.array(out))[0] and not any(inside(v2[list(f)].mean(0)[None], np.array(p))[0] for p in wins)]
    onW = np.array([min(np.min(np.linalg.norm(np.array(p) - q, axis=1)) for p in wins) < 1e-5 for q in v2]); zz = dish(np.hypot(v2[:, 0], v2[:, 1])) - np.where(onW, crown * .35, 0); lo = mesh('alloy_lo', flat(v2, zz), [f if np.linalg.det([v2[f[1]] - v2[f[0]], v2[f[2]] - v2[f[0]]]) > 0 else f[::-1] for f in tri], fm, 70); LOW['alloy'] = lo
    for L in wins:
        n = len(L); t = np.array(L); z = dish(np.hypot(t[:, 0], t[:, 1])); k0 = len(vl); vl += list(flat(t, z - crown * .5)) + list(flat(t * 1.0, z - thick)); fl += [[k0 + i, k0 + (i + 1) % n, k0 + (i + 1) % n + n, k0 + i + n] for i in range(n)]
    same(mesh('walls', vl, fl, sm, 40))
    if cap: cap(float(dish(0)))
    tidy(); return hi


# ------------------------------------------------------------------ the Captur (Nan's)
CAP = {}      # (the outlines, once they're worked out)
def captur_spots(B):
    """where everything is on it, as (s, z): off the photo"""
    sd, fr, bk = B.sd, B.fr, B.bk; L = lambda f, P: [f(*p) for p in P]; o = dict(
        lamp=[(1.285, .945), (1.0, .922), (.716, .899), (.552, .882), (.402, .872), (.478, .794), (.607, .799), (.695, .803), (.778, .772), (.97, .790), (1.140, .811), (1.212, .880)],
        grille=[(-.1, .876), (.398, .871), (.474, .793), (-.1, .790)], tex=[(-.1, .789), (.478, .792), (.607, .797), (.695, .801), (.60, .752), (.436, .728), (.2, .716), (-.1, .713)],
        slot=[(-.1, .697), (.345, .692), (.541, .687), (.519, .637), (.347, .639), (-.1, .642)], bump_gap=[(0, .621), (.247, .618), (.537, .615), (.70, .628), (.79, .650)],
        drl1=[(.945, .739), (.838, .722), (.794, .664), (.907, .673)], drl2=[(.908, .667), (.794, .658), (.716, .640), (.848, .440), (.881, .438), (.798, .629), (.906, .643)], drl0=[(.900, .640), (.799, .625), (.881, .443), (.928, .435)],
        black=[(-.1, .577), (.269, .570), (.500, .556), (.626, .461), (.770, .362), (1.03, .365), (1.03, .0), (-.1, 0)], intake=[(-.1, .505), (.490, .492), (.556, .407), (.483, .327), (-.1, .334)], corner=[(.80, .345), (.985, .345), (1.0, .285), (.80, .300)],
        arch_f=L(sd, [(-.765, .15), (-.772, .40), (-.80, .59), (-.87, .69), (-.97, .755), (-1.12, .797), (-1.28, .800), (-1.44, .755), (-1.55, .665), (-1.62, .55), (-1.655, .42), (-1.69, .363), (-1.69, .15)]), arch_r=L(sd, [(.93, .15), (.945, .41), (1.0, .59), (1.07, .69), (1.154, .75), (1.27, .80), (1.38, .820), (1.50, .813), (1.62, .77), (1.72, .68), (1.785, .56), (1.82, .47), (1.83, .15)]),
        clad=[(-.77, .368), (-.584, .380), (-.317, .421), (.063, .495), (.391, .535), (.629, .520), (.80, .470), (.897, .434), (.95, .42)], edge=[(-.77, .366), (-.584, .372), (.304, .410), (.897, .430), (.95, .42)],
        up=[(1.05, .955), (.862, .945), (.268, .889), (-.271, .837), (-.832, .800), (-1.0, .79)], low=[(1.05, .945), (.92, .895), (.62, .795), (.264, .702), (-.216, .608), (-.568, .567), (-.9, .55)],
        door_f=[(-.845, 1.018), (-.815, .90), (-.803, .72), (-.795, .60), (-.770, .376), (-.768, .29)], door_m=[(.300, 1.035), (.272, .975), (.262, .804), (.264, .577), (.300, .43), (.325, .29)], door_r=[(1.02, 1.075), (1.15, 1.055), (1.262, 1.015), (1.272, .937), (1.235, .85), (1.21, .785)],
        tail=[sd(1.735, 1.012), bk(.80, 1.004), bk(.62, .990), bk(.40, .974), bk(.42, .902), bk(.62, .884), bk(.77, .868), sd(1.83, .866), sd(1.775, .935)], plate=[(SM + .1, .845), bk(.292, .845), bk(.325, .69), (SM + .1, .69)],
        rear_black=[sd(1.82, .47), bk(.78, .485), bk(.60, .50), (SM + .1, .50), (SM + .1, 0), sd(1.82, 0)], skid=[(SM + .1, .385), bk(.36, .385), bk(.44, .27), (SM + .1, .25)])
    return o
def captur_press(B, SS, ZZ):
    o = CAP.setdefault('o', captur_spots(B)); D = np.zeros(SS.shape); m = lambda k, soft=.01: mask(o[k] if isinstance(k, str) else k, SG, ZG, soft); y = SS - straight(0)
    D += .011 * m('lamp', .010) + .022 * m('grille', .010) + .022 * m('slot', .010) + .036 * m('intake', .016) + .014 * m('drl0', .008) - .002 * m('drl1', .004) - .003 * m('drl2', .004) + .016 * m('corner', .012) + .007 * m('tail', .006) * 0 + .018 * m('plate', .012)
    # the door scallop: rolls under a sharp line from the back handle to the front wheel, then comes out again below a long curve
    up, lo, cl = crv(o['up'])(y), crv(o['low'])(y), crv(o['clad'])(np.clip(y, -.77, .95)); w = np.maximum(up - lo, .012); dm = .155 * w * step(y, -.86, -.56) * step(y, 1.02, .90); t = np.where(ZZ > lo, np.clip((up - ZZ) / w, 0, 1), np.clip((ZZ - cl + .03) / np.maximum(lo - cl + .03, .02), 0, 1) ** .85); D += gaussian_filter(dm * t, (2.2, 1.3))
    # black plastic: standing proud round the arches and along the sill, with a hollow leaf above it
    leaf = [(q + straight(0), z) for q, z in o['clad']] + [(q + straight(0), z) for q, z in o['edge'][::-1]]; sill = [(q + straight(0), z) for q, z in o['edge']] + [(straight(.95), 0), (straight(-.77), 0)]
    D += .007 * m(leaf, .008) - .008 * np.maximum.reduce([m('arch_f', .006), m('arch_r', .006), m(sill, .006)]) - .006 * m([(-.1, .312), (.49, .312), (.76, .345), (1.03, .345), (1.03, 0), (-.1, 0)], .012) - .006 * m('rear_black', .01) - .008 * m('skid', .01)
    for yy, z in ((.115, .888), (1.02, .958)): D += .013 * np.exp(-(((y - yy) / .052) ** 2 + ((ZZ - z) / .036) ** 2) ** 1.5)
    # the tailgate's crease under the lamps
    D += -.006 * np.exp(-((ZZ - .855) / .018) ** 2) * step(SS, SM - .75, SM - .55); return D
def captur_press_top(B, A, Y):
    e = np.interp(Y, [-2.0, -1.7, -1.05], [.36, .43, .575]); f = step(Y, -.95, -1.10) * step(Y, -2.05, -1.90); return f * (.011 * step(A - e, -.005, .075) - .011 * step(A - .66, 0, .10)) + .010 * f * step(A, .34, .0) * 0
def captur_art(B):
    """what's drawn on it: (the wall, the top)"""
    o = CAP.setdefault('o', captur_spots(B)); K = '#868583'; BK = '#1d1e1f'; GB = '#0a0a0b'; sd, bk = B.sd, B.bk; st = lambda P: [(q + straight(0), z) for q, z in P]
    d = Draw('capw', SM, ZT, K, .93, defs=f'''<pattern id="gr" width="0.034" height="0.026" patternUnits="userSpaceOnUse"><rect width="0.034" height="0.026" fill="#040404"/><path d="M.004 .003L.017 .003L.021 .022L.008 .022Z" fill="#333435"/><path d="M.017 .003L.021 .022L.026 .022L.022 .003Z" fill="#77787a"/></pattern>
      <pattern id="grx" width="0.034" height="0.026" patternUnits="userSpaceOnUse"><rect width="0.034" height="0.026" fill="rgb(20,90,0)"/><path d="M.004 .003L.022 .003L.026 .022L.008 .022Z" fill="rgb(200,215,0)"/></pattern>
      <pattern id="tx" width="0.016" height="0.012" patternUnits="userSpaceOnUse"><rect width="0.016" height="0.012" fill="#737170"/><path d="M.008 .001L.014 .006L.008 .011L.002 .006Z" fill="#7f7d7b"/></pattern><pattern id="txx" width="0.016" height="0.012" patternUnits="userSpaceOnUse"><rect width="0.016" height="0.012" fill="rgb(100,205,0)"/><path d="M.008 .001L.014 .006L.008 .011L.002 .006Z" fill="rgb(160,220,0)"/></pattern>''')
    d.poly([(-1, -1), (SM + 1, -1), (SM + 1, .22), (-1, .22)], '#101011', .2)
    # the floating roof: black from under the windows up, round the back window's corner and away to the tail
    bl = lambda y: float(B.belt(y)) - .020; roof = [sd(-1.02, 1.0), sd(-.93, 1.008)] + [sd(y, bl(y)) for y in (-.8, -.5, 0, .4, .8, .93)] + [sd(1.0, 1.085), sd(1.10, 1.165), sd(1.20, 1.232), sd(1.28, 1.262), sd(1.45, 1.270), sd(1.60, 1.280), bk(.60, 1.300), (SM + .1, 1.305), (SM + .1, 1.7), (sd(-1.02, 1.0)[0], 1.7)]; d.poly(roof, GB, .93)
    d.poly([(SM + .1, 1.09 - .045), bk(.64, 1.05), bk(.665, 1.10), bk(.60, 1.32), (SM + .1, 1.34)], GB, .93)
    # shut lines
    for k in ('door_f', 'door_m', 'door_r'): d.gap(st(o[k]))
    d.gap(o['bump_gap']); d.gap([sd(-1.565, .812), sd(-1.56, .74), sd(-1.545, .672)]); d.gap([(0, .8825), (.40, .8785), (.552, .8885), (.716, .9055), (.86, .9170)], .006); d.gap([(.86, .9170), (1.0, .9270), (1.285, .9480)], .0025)
    d.gap([bk(.60, 1.33), bk(.672, 1.10), bk(.70, 1.02), bk(.60, .995)]); d.gap([bk(.60, .885), bk(.545, .80), bk(.50, .665), (SM, .660)]); d.gap([sd(1.835, .862), sd(1.80, .80), sd(1.745, .70)])
    # the nose
    P = o['lamp']; d.poly(o['tex'], 'url(#tx)', 0); d.x[-1] = d.x[-1].replace(d.k(.5, 0, 0), 'url(#txx)'); d.poly(o['grille'], 'url(#gr)', 0); d.x[-1] = d.x[-1].replace(d.k(.5, 0, 0), 'url(#grx)')
    d.poly(o['black'], BK, .30); d.poly([(-.1, .577), (.269, .570), (.500, .556), (.555, .515), (.48, .50), (-.1, .515)], '#0c0c0d', .85); d.poly(o['intake'], '#030303', .1)
    for z in (.352, .378, .404, .430, .456, .482): d.line([(-.1, z), (.30, z), (.52 - abs(z - .407) * .7, z - .002)], .0085, '#37393b', .6, 0, 1, smooth=False, cap='butt'); d.line([(-.1, z + .003), (.50 - abs(z - .407) * .7, z + .001)], .002, '#6c6e70', .6, 0, 1, smooth=False, cap='butt')
    d.poly([(-.1, .455), (.078, .455), (.088, .348), (-.1, .342)], '#0b0b0c', .8, h=.9); d.poly(o['corner'], '#030303', .1); d.line([(.81, .318), (.98, .312)], .006, '#2d2e30', .3, 0, 1)
    d.poly(o['slot'], '#040404', .2)
    for z in (.655, .676): d.line([(-.1, z + .003), (.345, z), (.525, z - .003)], .009, '#2f3031', .55, 0, 1, smooth=False, cap='butt'); d.line([(-.1, z + .006), (.345, z + .003), (.525, z)], .0022, '#7e7f80', .6, 0, 1, smooth=False, cap='butt')
    # its running lights: half a diamond each side
    d.poly(o['drl0'], '#070708', .85); d.line([(.905, .60), (.893, .46)], .010, '#3b3d40', .7); W = '#f7f9fc'; d.poly(o['drl1'], W, .7, rim=(.004, '#9aa0a6', .4)); d.poly(o['drl2'], W, .7, rim=(.004, '#9aa0a6', .4)); d.line([(.912, .6705), (.794, .661), (.722, .644)], .0022, '#6d7379', .5, smooth=False)
    # headlights: smoked, bright blocks along the top and a light bar beneath
    d.poly(P, '#17191b', .9, rim=(.006, '#050506', .1)); d.poly([(1.262, .930), (1.0, .908), (.716, .886), (.56, .870), (.43, .860), (.482, .806), (.60, .809), (.70, .815), (.785, .786), (.97, .803), (1.132, .824), (1.196, .884)], '#3c3f43', .85)
    d.poly([(1.245, .918), (1.155, .910), (1.120, .838), (1.183, .884)], '#d4d8db', .9, h=.8); d.poly([(1.183, .884), (1.120, .838), (1.095, .832), (1.12, .905), (1.155, .910)], '#8f9498', .9)
    for x0, x1, z0, z1 in ((1.075, .985, .905, .850), (.965, .885, .897, .846), (.865, .800, .888, .842), (.735, .655, .876, .836), (.635, .565, .868, .832)): d.poly(rounded([(x0, z0), (x1, z0 - .005), (x1 - .012, z1 - .003), (x0 - .010, z1)], .008), '#b9bec3', .95, h=.85, rim=(.004, '#e9edf0', .7)); d.poly(rounded([(x0 - .016, z0 - .008), (x1 + .010, z0 - .013), (x1 + .002, z1 + .013), (x0 - .024, z1 + .013)], .006), '#5b6066', .95, h=.4)
    d.line([(1.128, .8315), (.97, .8145), (.80, .799), (.715, .826), (.60, .820), (.492, .816)], .0085, '#eef2f5', .8, 0, .8, smooth=False); d.line([(1.10, .819), (.97, .806), (.80, .790)], .003, '#8b9196', .8, smooth=False)
    d.line([(.56, .815), (.445, .862)], .004, '#9aa0a5', .8, smooth=False)
    # parking sensor eyes, tow eye
    for q, z in ((.665, .545), (.30, .60)): d.line([(q, z), (q + .0001, z)], .021, '#6f6d6b', .8, 0, .3); d.line([(q, z), (q + .0001, z)], .015, '#83807e', .9, 0, .6)
    # black plastic: arches, sill, the hollow leaf over it
    for k in ('arch_f', 'arch_r'): d.poly(curve(o[k], 5), BK, .28)
    d.poly(st(o['clad']) + [(straight(.95), 0), (straight(-.77), 0)], BK, .28); d.poly(st(o['clad']) + st(o['edge'][::-1]), '#121314', .75); d.line(st(o['edge']), .004, '#3a3b3c', .4, 0, .8); d.gap([(straight(.300), .44), (straight(.325), .27)], .006)
    d.poly([(straight(-.80), .255), (straight(.96), .262), (straight(.96), 0), (straight(-.80), 0)], '#101011', .2); d.line([(straight(-.77), .262), (straight(.95), .268)], .004, '#060606', .1, 0, .1, smooth=False)
    # the little blade behind the front wheel arch
    d.poly(st([(-.905, .930), (-.965, .925), (-.985, .885), (-.945, .858), (-.900, .852)]), '#2a2c2e', .85, h=.8, rim=(.004, '#0a0a0a', .2)); d.poly(st([(-.910, .925), (-.960, .920), (-.972, .902), (-.908, .905)]), '#b9bdc0', .8, h=.9)
    # the tail
    R = o['tail']; d.poly(R, '#2a0405', .92, rim=(.006, '#050505', .1)); c0 = np.array(R).mean(0); g = lambda k, dz=0: [tuple(c0 + (np.array(p) - c0) * k) for p in R]; d.poly(g(.93), '#5c0a0c', .95); a = R; ln = lambda P, w, c: d.line(P, w, c, .9, 0, .75, smooth=False)
    ln([(a[3][0] - .02, .960), (a[2][0], .974), (a[1][0], .988), (a[0][0] + .030, .995), (a[8][0] + .035, .938), (a[7][0] + .02, .884), (a[6][0], .884), (a[5][0], .899), (a[4][0] - .02, .914)], .017, '#ff3b36'); ln([(a[3][0] - .02, .960), (a[2][0], .974), (a[1][0], .988), (a[0][0] + .030, .995), (a[8][0] + .035, .938), (a[7][0] + .02, .884), (a[6][0], .884), (a[5][0], .899), (a[4][0] - .02, .914)], .006, '#ffb3ae')
    d.line([(a[4][0] - .06, .938), (a[5][0], .932), (a[6][0], .930)], .012, '#e6e9ea', .9, 0, .6, smooth=False)
    d.poly(o['plate'], '#18191a', .4, rim=(.004, '#090909', .3)); d.line([bk(.22, .852), (SM + .1, .852)], .009, '#202122', .6, 0, .9, smooth=False)
    d.poly(o['rear_black'], BK, .28); d.poly(o['skid'], '#7f8284', .55, h=.6, rim=(.004, '#0c0c0c', .2)); d.line([bk(.30, .325), (SM + .1, .325)], .006, '#5d6062', .5, 0, .2, smooth=False)
    d.poly(rounded([bk(.72, .455), bk(.56, .468), bk(.56, .440), bk(.72, .427)], .008), '#8e1012', .9, h=.7, rim=(.003, '#2a0304', .4)); d.gap([sd(1.80, .56), bk(.79, .565), bk(.60, .57), (SM + .1, .57)], .005)
    for x in (.18, .55): q = bk(x, .60); d.line([q, (q[0] + .0001, q[1])], .020, '#6f6d6b', .8, 0, .3); d.line([q, (q[0] + .0001, q[1])], .015, '#83807e', .9, 0, .6)
    d.line([bk(.26, 1.398), (SM + .1, 1.400)], .013, '#a11318', .9, 0, .6, smooth=False)
    # .. and from above
    t = Draw('capt', AT, 2 * YT, K, .93); y = lambda P: [(p[0], p[1] + YT) for p in P]; t.poly(y([(-.1, -1.045), (.3, -1.030), (.5, -1.005), (.66, -.968), (.76, -.93), (.86, -.905), (1, -.90), (1, 2.4), (-.1, 2.4)]), GB, .93); t.poly(y([(-.1, -1.045), (.3, -1.030), (.5, -1.005), (.66, -.968), (.76, -.93), (.76, -.90), (.6, -.93), (.3, -.985), (-.1, -1.0)]), '#111213', .3)
    t.gap(y([(.655, -.93), (.690, -.98), (.735, -1.07), (.750, -1.22), (.747, -1.40), (.722, -1.60), (.690, -1.72)])); t.gap(y([(.585, -.10), (.622, .2), (.622, .9), (.585, 1.45), (.555, 1.70)]), .008); t.gap(y([(-.1, 1.735), (.3, 1.725), (.56, 1.69)]), .006)
    return d, t
def captur_shape():
    sp = CARS['captur']; C = {}
    z =                      [0.15, 0.25, 0.35, 0.50, 0.65, 0.80, 0.92, 1.02, 1.12, 1.25]
    C['W'] = dict(z=z, y=    [-2.10, -1.80, -1.50, -1.262, -1.0, -0.6, 0.0, 0.6, 1.0, 1.377, 1.65, 1.90, 2.10], x=[
        [.74, .77, .78, .785, .785, .775, .745, .70, .65, .55],
        [.78, .82, .84, .852, .855, .842, .808, .755, .70, .60],
        [.81, .85, .87, .882, .886, .878, .848, .79, .73, .62],
        [.82, .855, .875, .886, .890, .886, .862, .805, .75, .64],
        [.81, .845, .867, .882, .888, .886, .870, .823, .77, .67],
        [.80, .832, .855, .872, .881, .884, .875, .848, .80, .72],
        [.79, .825, .850, .868, .878, .882, .878, .860, .83, .77],
        [.79, .825, .850, .870, .882, .888, .885, .868, .84, .78],
        [.80, .835, .860, .880, .891, .895, .890, .870, .84, .78],
        [.81, .845, .868, .886, .894, .896, .885, .862, .828, .77],
        [.79, .825, .850, .868, .876, .876, .860, .832, .795, .73],
        [.75, .785, .810, .828, .835, .832, .812, .785, .745, .68],
        [.70, .73, .75, .765, .770, .765, .745, .715, .675, .61]])
    C['nose'] = [(0.10, -2.00), (0.20, -2.065), (0.30, -2.095), (0.42, -2.108), (0.55, -2.112), (0.68, -2.100), (0.76, -2.085), (0.84, -2.060), (0.90, -2.025), (0.95, -1.96), (1.05, -1.75), (1.3, -1.2)]
    C['nose_bow'] = [(0, 0), (0.15, 0.004), (0.3, 0.017), (0.5, 0.060), (0.65, 0.128), (0.75, 0.205), (0.85, 0.34), (0.95, 0.56)]; C['kf'] = 0.26
    C['tail'] = [(0.10, 1.90), (0.22, 2.02), (0.32, 2.075), (0.42, 2.105), (0.54, 2.117), (0.62, 2.112), (0.68, 2.092), (0.76, 2.068), (0.86, 2.055), (0.96, 2.040), (1.03, 2.02), (1.10, 2.0), (1.3, 1.95)]
    C['tail_bow'] = [(0, 0), (0.15, 0.003), (0.3, 0.012), (0.5, 0.036), (0.65, 0.078), (0.75, 0.130), (0.85, 0.22), (0.95, 0.38)]
    bz = crv([(-2.2, 0.76), (-2.08, 0.850), (-2.02, 0.884), (-1.92, 0.918), (-1.7, 0.960), (-1.5, 0.986), (-1.25, 1.010), (-1.0, 1.030), (-0.8, 1.04), (0, 1.04), (2.2, 1.04)]); drop = crv([(0, 0), (0.2, 0.001), (0.4, 0.004), (0.55, 0.014), (0.65, 0.030), (0.75, 0.060), (0.85, 0.105), (1.0, 0.2)])
    C['belt'] = [(-1.2, 1.018), (-1.0, 1.02), (0.0, 1.03), (1.0, 1.07), (1.7, 1.14), (2.1, 1.18)]; C['belt_w'] = [(-1.2, 0.775), (-1.0, 0.80), (-0.5, 0.845), (0.0, 0.854), (0.5, 0.86), (0.9, 0.852), (1.3, 0.835), (1.8, 0.74), (2.1, 0.66)]
    bl = crv(C['belt']); C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - 0.5 * step(Y, -1.9, -1.0))) * (1 - t) + (bl(Y) + 0.003) * t) * (1 - r) + (1.066 - 0.02 * A) * r)(step(Y, -1.0, -0.8), step(Y, 1.45, 1.6))
    C['kh'] = lambda y: 0.10 - 0.075 * step(y, -1.0, -0.7) + 0.02 * step(y, 1.4, 1.6)
    C['rail'] = [(-0.6, 1.36), (-0.2, 1.45), (0.05, 1.482), (0.3, 1.495), (0.65, 1.495), (1.0, 1.48), (1.7, 1.39), (2.1, 1.33)]; C['rail_w'] = [(-0.6, 0.57), (-0.2, 0.60), (0.1, 0.63), (0.4, 0.645), (0.8, 0.64), (1.2, 0.625), (1.75, 0.57), (2.1, 0.525)]
    C['roof'] = [(-0.6, 1.40), (-0.27, 1.485), (-0.1, 1.517), (0.1, 1.54), (0.5, 1.552), (1.0, 1.53), (1.4, 1.483), (1.72, 1.43), (2.1, 1.355)]
    C['screen_bow'] = 0.17; C['screen_belly'] = -0.012; C['back_bow'] = 0.16; C['spoiler'] = lambda A, Z: 0.105 * step(Z, 1.372, 1.392)
    C['floor'] = [(-2.2, 0.215), (-1.7, 0.20), (-0.9, 0.205), (0.9, 0.215), (1.75, 0.24), (2.2, 0.30)]
    C['press'] = captur_press; C['press_top'] = captur_press_top; C['art'] = captur_art; C['windows'] = lambda B: captur_windows(B); C['well_r'] = .392; C['rear'] = (1.35, 1.6)
    C['weight'] = lambda P: np.where(P[:, 2] < .24, 1, 1 - .7 * np.maximum(step(P[:, 1], -1.2, -1.6), .6 * step(P[:, 1], 1.6, 1.85)))      # (more of its triangles in the face and the tail)
    return sp, C
SHAPES = dict(captur=captur_shape)
def side_glass(B, L, up=.024):
    """(y, None) in an outline: on the belt line"""
    return [(y, float(B.belt(y)) + up if z is None else z) for y, z in L]
def captur_windows(B):
    G = lambda *L: side_glass(B, L); return windows(B, [
        (G((.250, None), (.318, 1.452), (.10, 1.446), (-.06, 1.412), (-.20, 1.355), (-.33, 1.290), (-.425, 1.238), (-.560, 1.10), (-.60, None)), [.02, .02, .05, .05, .05, .05, .03, .02, .012], 'glass front'),
        (G((-.475, 1.210), (-.60, 1.145), (-.72, 1.076), (-.768, None), (-.640, None), (-.605, 1.10)), .012, 'glass front'),
        (G((.375, None), (.435, 1.452), (.60, 1.447), (.80, 1.425), (.935, 1.395), (.955, 1.35), (.905, 1.21), (.875, None)), .02, 'glass back'),
        (G((.945, 1.110), (.985, 1.26), (1.035, 1.372), (1.13, 1.343), (1.225, 1.297), (1.11, 1.215), (1.01, 1.128)), .012, 'glass back')],
        [('S', 1.058, 1.452, .052, .045, 'glass screen'), ('K', 1.100, 1.362, .085, .05, 'glass back')], {'glass screen': ('#26302e', .20), 'glass front': ('#1d2524', .30), 'glass back': ('#08090a', .74)})
def tidy():
    """every light mesh gets a material (its part's own: only how sharp its picture is counts); the bake can't do without"""
    for k, l in LOW.items():
        if isinstance(l, str): continue
        o = bpy.data.objects.get(k); M = [m for m in (o.data.materials if o else []) if m]; M = M[0] if M else mat('light', '#444444', .3); me = l.data
        if len(me.materials) == 0: me.materials.append(M)
        for i, m in enumerate(me.materials):
            if m is None: me.materials[i] = M
    for o in bpy.context.scene.collection.objects:
        if o.type == 'MESH' and (len(o.data.materials) == 0 or any(m is None for m in o.data.materials)): print('   NO MATERIAL', o.name)
def body(id, tris, build, pic=.45):
    """a car's body: its shell, then everything on it"""
    sp, C = SHAPES[id](); B = Body(sp, C); w, t = C['art'](B); wall, top = skinmat('wall', w), skinmat('top', t); H = C['windows'](B); wells = wellcuts(B, C['well_r'])
    def reg(Q, N, on): a = np.abs(Q[:, 0]); r = np.zeros(len(Q), int); r[(Q[:, 1] < -1.45) | (Q[:, 1] > 1.72)] = 1; r[(Q[:, 2] > 1.42) | ((N[:, 2] > .75) & (Q[:, 2] > 1.2))] = 2; r[(N[:, 2] > .6) & (Q[:, 1] < -.8) & (Q[:, 1] > -1.84)] = 4; r[~on | (N[:, 2] < -.75)] = 3; return r
    hi, lo = shell(id, B, wall, top, H, wells, tris, regions=([1.0, 1.9, .40, .15, .62], reg)); build(B, C); tidy(); return B
@thing('captur', tex=1024, tris=11000, ref='captur', origin=(0, 0, 0), cage=.018, view=(-37, 7), ao=.75, unwrap=66)
def captur(): body('captur', 6300, captur_bits)
def captur_bits(B, C):
    o = CAP['o']; paint = mat('paint', '#868583', .93, texel=.7); gb = mat('gloss black', '#0b0b0c', .93, texel=.5); bk_ = mat('black plastic', '#17181a', .3, texel=.5); ch = mat('chrome', '#d4d7d9', .95, True)
    lens(B, o['lamp'], mat('clear', glass=('#dfe7ea', .10)))
    plate('captur', 'NAN', B, B.front(0, .532)[1] - .004, .532); plate('captur', 'NAN', B, B.bare.back(0, .768)[1] - .010, .768, True)
    # the badge: two diamonds, one inside the other
    y = B.front(0, .79)[1]; dm = lambda k, h=.070, w=.050: [(0, h * k), (w * k, 0), (0, -h * k), (-w * k, 0)]
    for nm, yy, z, r in (('f', B.bare.front(0, .79)[1] - .008, .792, 0), ('b', B.bare.back(0, .955)[1] + .006, .958, 180)):
        b = slab('badge' + nm, dm(1.0), .022, mat('badge black', '#0b0b0c', .93, texel=2.6), bevel=.004, lo=0); place(b, rot=(-4, 0, r)); place(b, (0, yy, z)); s1 = -1 if r == 0 else 1
        for i, (k, w) in enumerate(((.93, .0040), (.60, .0036))): tt = tube(f'badge{nm}{i}', [(p[0], s1 * .0125, p[1]) for p in resample(dm(k), .02)], w, ch, 8, 4, 1, 1, closed=True); place(tt, rot=(4 * s1, 0, 0)); place(tt, (0, yy, z)); onto(tt)
    # C A P T U R across the back door
    for i, c in enumerate('CAPTUR'): x = (i - 2.5) * -.088; p = B.bare.back(x, .888); q = text(f'letter{i}', c, .050, .003, ch, (0, 0, 0), (90, 0, 180), os.path.join(WORK, 'fonts/Montserrat-600.ttf') if os.path.exists(os.path.join(WORK, 'fonts/Montserrat-600.ttf')) else None); place(q, (x, p[1] + .001, .888)); onto(q)
    mirrors(B, (.948, -.585, 1.078), '#0c0c0d', (.100, .074), .125, foot=(0, -.60, .985)); handles(B, [(.005, .225, .890), (.915, 1.13, .962)], paint); rails(B, -.10, 1.30, .042, gb)
    wipers(B, [((-.60, 1.045), (-.62, 1.075), (-.02, 1.070)), ((.02, 1.045), (.02, 1.075), (.50, 1.082))])
    # the back wiper, a shark's fin, the exhaust, the filler flap
    A = [B.bare.lift([[x, 1.9, z]], 1, .014)[0] for x, z in ((0, 1.085), (-.14, 1.125), (-.30, 1.150))]; tube('rear wiper', A, [.013, .009, .006], bk_, 8, 4, 3, 1)
    p = B.top(0, 1.42); f = tube('fin', [(0, 1.33, p[2] + .012), (0, 1.40, p[2] + .026), (0, 1.455, p[2] + .040), (0, 1.475, p[2] - .012)], [.004, .017, .013, .014], gb, 12, 6, 4, 1, flat=1.5)
    calipers(B, .155); cyl('exhaust', .028, .028, .16, mat('steel', '#8a8c8e', .6, True), (.46, 1.90, .235), (-90, 0, 0), 24, 8)
    F = [(1.43, 1.0), (1.66, .995), (1.645, .845), (1.415, .85)]; Q = [B.bare.side(y, z) * (-1, 1, 1) for y, z in resample(rounded(F, .02, 3), .03)]; onto(tube('flap', Q, .0028, mat('line', '#0a0a0a', .1), 6, 4, 1, 1, closed=True))

@thing('captur-wheel', tex=384, tris=1800, ref='captur', origin=(0, 0, 0), cage=.008, view=(-68, 6), ao=.8)
def captur_wheel():
    # black, five broad spokes, each with a bright machined blade sweeping in from the rim
    sp = CARS['captur']; R = .2365; f0 = sp['wheel_w'] / 2 - .018; dish = lambda r: f0 - .010 - .030 * step(np.asarray(r, float), .19, .06); W = []
    for k in range(5):
        a = 103 + 72 * k; L = [(R * q, w) for q, w in ((.925, 25.5), (.77, 41), (.60, 45), (.40, 50), (.285, 58), (.285, 74), (.42, 85), (.58, 89.5), (.685, 91), (.80, 81.5), (.925, 70.5))]; L += [(R * .925, w) for w in (61.5, 52.5, 43.5, 34.5)]; W.append(pol(L, a))
    def art(d):
        o = lambda P: [(p[0] + R, p[1] + R) for p in P]; d.poly(o(pol(arcp(R * 1.02, 0, 354, 60))), '#101112', .92)
        for k in range(5):
            a = 103 + 72 * k; d.poly(o(pol([(R * .30, 30), (R * .58, 24), (R * .70, 22), (R * .76, 38), (R * .58, 43), (R * .32, 50)], a)), '#17191a', .92, h=.5);
            d.poly(o(pol([(R * .99, 0)] + arcp(R * .99, 3, 24, 5) + [(R * .765, 39), (R * .70, 21.5), (R * .93, 1)], a)), '#cdd1d4', .82, 1, .75, rim=(.0022, '#0a0a0a', .2))
        for k in range(5): p = pol([(R * .165 * 1.35, 90 + 72 * k)])[0]; q = (p[0] + R, p[1] + R); d.line([q, (q[0] + 1e-5, q[1])], .021, '#060606', .5, 0, .0); d.line([q, (q[0] + 1e-5, q[1])], .015, '#4c4f52', .7, 1, .45)
        d.poly(o(pol(arcp(.030, 0, 350, 36))), '#0c0c0d', .92, h=.75, rim=(.0015, '#3b3d40', .4))
        for k in (1, .58): d.line([(R + x * k, R + z * k) for x, z in ((0, .021), (.0155, 0), (0, -.021), (-.0155, 0))], .0036, '#d4d7da', .9, 1, 1, smooth=False, close=True)
    wheel('captur', sp, R, W, dish, art, rim=('#c9cdd0', .85, True), side='#121314', inner='#161718', size='215/55 R18', lipw=.968)



# ------------------------------------------------------------------ the EcoSport (Karen's)
ECO = {}
def ecosport_shape():
    sp = CARS['ecosport']; C = {}
    z =                      [0.17, 0.27, 0.38, 0.52, 0.66, 0.80, 0.94, 1.05, 1.15, 1.28]
    C['W'] = dict(z=z, y=    [-2.0, -1.70, -1.40, -1.16, -0.90, -0.50, 0.0, 0.50, 1.0, 1.36, 1.62, 1.83, 2.0], x=[
        [.74, .77, .78, .785, .785, .78, .755, .71, .66, .55],
        [.785, .815, .835, .845, .848, .840, .812, .765, .71, .60],
        [.81, .84, .858, .870, .874, .868, .845, .795, .74, .63],
        [.82, .85, .865, .876, .880, .876, .858, .815, .76, .65],
        [.805, .838, .858, .872, .878, .876, .862, .825, .775, .68],
        [.79, .825, .848, .865, .872, .873, .868, .842, .805, .74],
        [.785, .82, .845, .862, .870, .873, .872, .855, .828, .775],
        [.785, .82, .845, .864, .873, .877, .877, .863, .838, .785],
        [.80, .835, .858, .875, .880, .881, .879, .866, .842, .79],
        [.81, .845, .865, .878, .882, .881, .876, .860, .835, .785],
        [.80, .835, .855, .868, .870, .868, .860, .842, .815, .765],
        [.77, .81, .83, .842, .842, .838, .828, .808, .780, .735],
        [.73, .77, .79, .80, .80, .795, .785, .765, .74, .70]])
    C['nose'] = [(0.10, -1.86), (0.20, -1.935), (0.30, -1.985), (0.40, -2.002), (0.52, -2.006), (0.65, -1.998), (0.76, -1.984), (0.86, -1.962), (0.93, -1.930), (0.98, -1.87), (1.05, -1.72), (1.3, -1.2)]
    C['nose_bow'] = [(0, 0), (0.15, 0.004), (0.3, 0.018), (0.5, 0.062), (0.65, 0.128), (0.75, 0.205), (0.85, 0.34), (0.95, 0.56)]; C['kf'] = 0.24
    C['tail'] = [(0.10, 1.76), (0.22, 1.88), (0.32, 1.95), (0.42, 1.985), (0.55, 2.004), (0.64, 1.998), (0.70, 1.975), (0.80, 1.960), (1.0, 1.958), (1.12, 1.952), (1.3, 1.90)]
    C['tail_bow'] = [(0, 0), (0.15, 0.002), (0.3, 0.008), (0.5, 0.026), (0.65, 0.056), (0.75, 0.098), (0.85, 0.18), (0.95, 0.33)]
    bz = crv([(-2.1, 0.80), (-1.97, 0.905), (-1.90, 0.945), (-1.80, 0.978), (-1.6, 1.018), (-1.4, 1.044), (-1.2, 1.062), (-0.98, 1.077), (-0.8, 1.08), (2.2, 1.08)]); drop = crv([(0, 0), (0.2, 0.001), (0.4, 0.005), (0.55, 0.016), (0.65, 0.032), (0.75, 0.062), (0.85, 0.105), (1.0, 0.2)])
    C['belt'] = [(-1.2, 1.035), (-1.0, 1.04), (0.0, 1.07), (1.0, 1.12), (1.75, 1.20), (2.1, 1.235)]; C['belt_w'] = [(-1.2, 0.74), (-1.0, 0.77), (-0.5, 0.82), (0.0, 0.834), (0.5, 0.84), (0.9, 0.836), (1.3, 0.825), (1.85, 0.77), (2.1, 0.735)]
    bl = crv(C['belt']); C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - 0.5 * step(Y, -1.8, -1.0))) * (1 - t) + (bl(Y) + 0.003) * t) * (1 - r) + (1.115 - 0.02 * A) * r)(step(Y, -0.98, -0.78), step(Y, 1.45, 1.6)); C['kh'] = lambda y: 0.10 - 0.075 * step(y, -1.0, -0.7) + 0.02 * step(y, 1.4, 1.6)
    C['rail'] = [(-0.6, 1.44), (-0.2, 1.52), (0.05, 1.553), (0.3, 1.565), (0.65, 1.566), (1.0, 1.555), (1.78, 1.48), (2.1, 1.44)]; C['rail_w'] = [(-0.6, 0.57), (-0.2, 0.60), (0.1, 0.626), (0.4, 0.64), (0.8, 0.64), (1.2, 0.63), (1.8, 0.60), (2.1, 0.575)]
    C['roof'] = [(-0.6, 1.475), (-0.30, 1.555), (-0.1, 1.587), (0.1, 1.61), (0.5, 1.622), (1.0, 1.61), (1.4, 1.578), (1.80, 1.53), (2.1, 1.485)]
    C['screen_bow'] = 0.17; C['screen_belly'] = -0.010; C['back_bow'] = 0.11; C['spoiler'] = lambda A, Z: 0.085 * step(Z, 1.468, 1.488); C['kk'] = .04
    C['floor'] = [(-2.2, 0.235), (-1.6, 0.21), (-0.8, 0.215), (0.9, 0.225), (1.7, 0.25), (2.2, 0.33)]; C['well_r'] = .372; C['rear'] = (1.35, 1.6)
    C['press'] = eco_press; C['press_top'] = eco_press_top; C['art'] = eco_art; C['windows'] = eco_windows; C['weight'] = lambda P: np.where(P[:, 2] < .25, 1, 1 - .7 * np.maximum(step(P[:, 1], -1.2, -1.6), .5 * step(P[:, 1], 1.6, 1.85)))
    return sp, C
def ring(yc, zc, r, a0=-20, a1=200, n=19): return [(yc - math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))) * r, zc + math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1))) * r) for i in range(n)]
def arches(B, r, wide, soft=1.0):
    """black lips round the wheel arches, down to the ground: outlines on the wall"""
    o = []
    for y in B.sp['axle']: k = r + wide; P = [(y - k, .10)] + ring(y, B.sp['wheel_r'], k, 0, 180) + [(y + k, .10)]; o.append([B.sd(*p) for p in P])
    return o
def eco_spots(B):
    sd, bk = B.sd, B.bk; return dict(
        lamp=[(.385, .908), (.44, .948), (.60, .970), (.80, .984), (1.0, .994), (1.139, .998), (1.262, 1.000), (1.258, .978), (1.167, .936), (1.026, .899), (.781, .871), (.545, .840), (.45, .862)],
        slot=[(-.1, .934), (.20, .938), (.370, .944), (.384, .914), (.20, .904), (-.1, .900)], grille=[(-.1, .820), (.20, .813), (.330, .793), (.490, .735), (.552, .670), (.545, .609), (.432, .551), (.30, .520), (-.1, .512)],
        fog=[(.785, .712), (.911, .738), (.994, .714), (1.062, .613), (.817, .606), (.775, .650)], dark=[(-.1, .455), (.377, .450), (.485, .462), (.455, .424), (.29, .403), (-.1, .406)],
        lip=[(-.1, .403), (.30, .401), (.43, .412), (.495, .466), (.545, .480), (.668, .471), (.645, .425), (.712, .386), (.632, .330), (.40, .311), (-.1, .303)],
        plastic=[(-.1, .47), (.668, .474), (.93, .490), sd(-1.50, .487), sd(-1.50, 0), (-.1, 0)], arch=arches(B, .372, .036),
        up=[(-1.0, .905), (-.72, .912), (-.008, .962), (1.013, 1.045), (1.45, 1.075)], low=[(-1.0, .57), (-.679, .600), (-.107, .655), (.811, .735), (1.2, .76)], sill=.488,
        door_f=[(-.72, 1.045), (-.755, .95), (-.772, .805), (-.752, .666), (-.722, .45), (-.71, .27)], door_m=[(.352, 1.075), (.312, .98), (.300, .88), (.308, .65), (.330, .477), (.340, .27)], door_r=[(1.045, 1.125), (1.135, 1.085), (1.120, .985), (1.045, .875), (.975, .77)],
        tail=[sd(1.585, 1.128), bk(.80, 1.122), bk(.63, 1.100), bk(.592, 1.060), bk(.615, .985), bk(.77, .955), sd(1.80, .952), sd(1.70, 1.030)], back=[sd(1.735, .555), bk(.70, .575), (SM + .1, .585), (SM + .1, 0), sd(1.735, 0)], skid=[(SM + .1, .375), bk(.38, .375), bk(.46, .275), (SM + .1, .262)])
def eco_press(B, SS, ZZ):
    o = ECO.setdefault('o', eco_spots(B)); D = np.zeros(SS.shape); m = lambda k, soft=.01: mask(o[k] if isinstance(k, str) else k, SG, ZG, soft); y = SS - straight(0)
    D += .010 * m('lamp', .010) + .014 * m('slot', .008) + .034 * m('grille', .012) + .022 * m('fog', .014) + .034 * m('dark', .012) - .012 * m('lip', .010) - .006 * m('plastic', .010)
    # the grille stands in a raised six-sided frame
    D -= .007 * ridge(o['grille'], SG, ZG, .016)
    # the line through the door handles, a hollow under it, and the turn-out along the bottom of the doors
    up, lo = crv(o['up'])(y), crv(o['low'])(y); on = step(y, -.92, -.62) * step(y, 1.35, .95); t = np.where(ZZ > lo, np.clip((up - ZZ) / (up - lo), 0, 1) ** .55, np.clip((ZZ - o['sill'] + .01) / np.maximum(lo - o['sill'], .02), 0, 1) ** 1.2); D += gaussian_filter(.022 * on * t, (3, 1.6)) - .004 * on * np.exp(-np.maximum(ZZ - up, 0) / .05) * (ZZ > up)
    # the crease running on over the front wing to the headlight
    w = crv([(-1.55, .985), (-1.30, .955), (-1.0, .925), (-.72, .912)])(y); D += .007 * step(y, -1.6, -1.35) * step(y, -.62, -.8) * np.clip(1 - (w - ZZ) / .13, 0, 1) * (ZZ < w)
    sill = [(straight(-.80), o['sill']), (straight(.98), o['sill']), (straight(.98), 0), (straight(-.80), 0)]; D -= .007 * np.maximum.reduce([m(sill, .006)] + [m(a, .006) for a in o['arch']]) + .007 * m('back', .010) + .008 * m('skid', .01)
    for yy, z in ((.060, .968), (.865, 1.022)): D += .013 * np.exp(-(((y - yy) / .052) ** 2 + ((ZZ - z) / .036) ** 2) ** 1.5)
    return D
def eco_press_top(B, A, Y):
    e = np.interp(Y, [-1.9, -1.5, -1.0], [.40, .48, .60]); f = step(Y, -.93, -1.08) * step(Y, -1.95, -1.82); return f * (.010 * step(A - e, -.005, .06) - .010 * step(A - .68, 0, .08))
def eco_art(B):
    o = ECO.setdefault('o', eco_spots(B)); K = '#0f1013'; BK = '#1b1c1d'; GB = '#08080a'; sd, bk = B.sd, B.bk; st = lambda P: [(q + straight(0), z) for q, z in P]
    d = Draw('ecow', SM, ZT, K, .97, defs='''<pattern id="gr" width="0.030" height="0.018" patternUnits="userSpaceOnUse"><rect width="0.030" height="0.018" fill="#030303"/><path d="M0 .009L.0075 .001L.0225 .001L.030 .009L.0225 .017L.0075 .017Z" fill="none" stroke="#1d1f21" stroke-width=".0032"/></pattern><pattern id="grx" width="0.030" height="0.018" patternUnits="userSpaceOnUse"><rect width="0.030" height="0.018" fill="rgb(20,60,0)"/><path d="M0 .009L.0075 .001L.0225 .001L.030 .009L.0225 .017L.0075 .017Z" fill="none" stroke="rgb(210,170,0)" stroke-width=".0032"/></pattern>''')
    d.poly([(-1, -1), (SM + 1, -1), (SM + 1, .24), (-1, .24)], '#101011', .2); C1, CG = '#dfe2e4', .92
    # window surrounds: matt black strips
    d.poly([sd(-.84, 1.035)] + [sd(y, float(B.belt(y)) - .012) for y in (-.7, -.4, 0, .4, .8, 1.03)] + [sd(1.08, 1.22), sd(1.10, 1.36), sd(1.04, 1.50), sd(.6, 1.545), sd(.1, 1.535), sd(-.12, 1.49), sd(-.45, 1.31)], '#0b0b0c', .5); d.poly([sd(1.12, 1.335), sd(1.13, 1.46), sd(1.32, 1.45), sd(1.60, 1.40), sd(1.72, 1.35), sd(1.60, 1.33)], GB, .95)
    d.poly([(SM + .1, 1.085), bk(.66, 1.09), bk(.69, 1.14), bk(.62, 1.46), (SM + .1, 1.475)], GB, .95)
    for k in ('door_f', 'door_m', 'door_r'): d.gap(st(o[k]))
    d.gap([(0, .953), (.20, .957), (.39, .964), (.60, .985), (.85, 1.0), (1.139, 1.012), (1.30, 1.014)]); d.gap([sd(-1.50, .965), sd(-1.50, .86), sd(-1.485, .70)]); d.gap([(.40, .855), (.545, .826), (.70, .845)], .005)
    d.gap([bk(.560, 1.46), bk(.612, 1.32), bk(.655, 1.17), bk(.645, 1.115), bk(.575, 1.06), bk(.60, .97), bk(.592, .70), bk(.55, .635), (SM + .1, .628)]); d.gap([sd(1.80, .95), sd(1.78, .80), sd(1.72, .62)])
    # the slot over the grille, with its bright line
    d.poly(o['slot'], '#040405', .3); d.line([(-.1, .906), (.20, .910), (.376, .919)], .0085, C1, CG, 1, 1, smooth=False); d.line([(-.1, .929), (.20, .933), (.366, .939)], .004, '#6b6f73', .8, 1, .8, smooth=False)
    # the big six-sided grille
    g = o['grille']; d.poly(g, 'url(#gr)', 0); d.x[-1] = d.x[-1].replace(d.k(.5, 0, 0), 'url(#grx)')
    for z0, z1, x1 in ((.733, .735, .458), (.706, .705, .500), (.640, .639, .528), (.612, .610, .522), (.556, .560, .438)): d.line([(-.1, z0), (.25, z0), (x1, z1)], .0215, '#050506', .4, 0, .2, smooth=False, cap='butt'); d.line([(-.1, z0), (.25, z0), (x1, z1)], .0135, C1, CG, 1, 1, smooth=False, cap='butt')
    d.line(g[:-1] + [g[-1]], .015, C1, CG, 1, 1, smooth=False); d.line([(p[0] * 1.022 + .001, .666 + (p[1] - .666) * 1.05) for p in g], .004, '#050506', .3, 0, .1, smooth=False)
    # plastic round the bottom, the opening, the silver lip
    d.poly(o['plastic'], BK, .28); d.poly([(-.1, .505), (.43, .505), (.52, .474), (-.1, .468)], K, .97); d.poly(o['dark'], '#030304', .1)
    for z in (.418, .434): d.line([(-.1, z), (.45, z + .004)], .006, '#2b2d2f', .5, 0, 1, smooth=False)
    d.poly(o['lip'], '#b4b8ba', .60, h=.7, rim=(.003, '#1a1a1b', .2)); d.line([(-.1, .352), (.40, .357), (.60, .378), (.70, .386)], .004, '#8d9193', .5, 0, .35, smooth=False)
    # fog lamps in their dark corners
    d.poly(o['fog'], '#0a0a0b', .5, rim=(.005, '#2a2b2d', .8)); d.poly([(.89, .648), (.95, .672), (1.005, .660), (1.030, .640), (.95, .630)], '#b9bdc0', .85, 1, .8); c = (.853, .661); q = (c[0] + 1e-5, c[1])
    for w, col, m_, h in ((.082, '#17181a', 0, .9), (.070, '#c4c8cb', 1, .8), (.058, '#4a4e52', 1, .3), (.040, '#d9dde0', 1, .9), (.020, '#8b9094', 1, .4)): d.line([c, q], w, col, .9, m_, h)
    # headlights: swept back, a bright line along the bottom, two dark bowls
    P = o['lamp']; d.poly(P, '#1a1c1f', .95, rim=(.005, '#040405', .1)); c0 = np.array(P).mean(0); d.poly([tuple(c0 + (np.array(p) - c0) * (.93, .84)) for p in P], '#5d6266', .85, 1, .5)
    d.poly([(.55, .945), (.76, .962), (.82, .890), (.72, .872), (.58, .868)], '#23262a', .95, h=.2); d.poly([(.80, .966), (1.02, .978), (1.04, .918), (.90, .898), (.845, .893)], '#23262a', .95, h=.2); d.poly([(1.05, .980), (1.215, .987), (1.150, .945), (1.06, .922)], '#a9672c', .9, h=.7)
    for x, z, r in ((.672, .913, .066), (.930, .936, .060)):
        for w, col, m_, h in ((r, '#c9cdd1', 1, .7), (r * .8, '#7d8388', 1, .4), (r * .5, '#e4e8eb', 1, .9)): d.line([(x, z), (x + 1e-5, z)], w, col, .95, m_, h)
    d.line([(.405, .912), (.455, .874), (.548, .854), (.775, .883), (1.02, .910), (1.150, .944)], .012, '#cfe2f5', .85, 0, .9, smooth=False); d.line([(.47, .940), (.62, .958), (.80, .972), (1.0, .983), (1.13, .987)], .004, '#c4c8cc', .9, 1, .9, smooth=False)
    # black plastic: sill and arches
    d.poly([(straight(-.80), o['sill']), (straight(.98), o['sill']), (straight(.98), 0), (straight(-.80), 0)], BK, .28); d.line([(straight(-.79), o['sill'] - .012), (straight(.97), o['sill'] - .012)], .003, '#050505', .2, 0, .2, smooth=False)
    for a in o['arch']: d.poly(a, BK, .28)
    d.poly([(straight(-.74), .27), (straight(.94), .275), (straight(.94), 0), (straight(-.74), 0)], '#101011', .2); d.gap([(straight(.330), .48), (straight(.340), .28)], .005)
    # tail lamps, bumper
    R = o['tail']; d.poly(R, '#8d0b10', .95, rim=(.006, '#050505', .1)); c0 = np.array(R).mean(0); k = lambda f: [tuple(c0 + (np.array(p) - c0) * f) for p in R]; d.poly(k(.86), '#b3141a', .95, h=.6); a = R; mid = lambda i, j, t=.5: tuple(np.array(a[i]) * (1 - t) + np.array(a[j]) * t)
    d.poly([mid(1, 5, .42), mid(2, 4, .38), mid(2, 4, .72), mid(1, 5, .72)], '#e9e3dc', .95, h=.4); d.line([mid(0, 6, .25), mid(1, 5, .20), mid(2, 4, .16)], .007, '#ff5a50', .9, 0, .8, smooth=False); d.line([mid(0, 6, .8), mid(1, 5, .86), mid(2, 4, .86)], .007, '#ff5a50', .9, 0, .8, smooth=False)
    d.poly(o['back'], BK, .28); d.poly([(SM + .1, .515), bk(.30, .515), bk(.33, .365), (SM + .1, .365)], '#0c0c0d', .4, rim=(.004, '#050505', .2)); d.poly(o['skid'], '#a8acae', .55, h=.6, rim=(.004, '#0c0c0c', .2)); d.poly(rounded([bk(.70, .485), bk(.52, .492), bk(.52, .460), bk(.70, .453)], .008), '#9a1114', .9, h=.7, rim=(.003, '#2a0304', .4))
    d.line([bk(.20, 1.498), (SM + .1, 1.498)], .014, '#a11318', .9, 0, .6, smooth=False)
    t = Draw('ecot', AT, 2 * YT, K, .97); y = lambda P: [(p[0], p[1] + YT) for p in P]; t.poly(y([(-.1, -1.0), (.3, -.985), (.5, -.955), (.66, -.92), (.76, -.88), (.76, -.84), (.6, -.87), (.3, -.93), (-.1, -.95)]), '#131415', .3)
    t.poly(y([(-.1, -.96), (.3, -.945), (.5, -.915), (.62, -.885), (.70, -.86), (.655, -.62), (.590, -.30), (.545, -.21), (.3, -.255), (-.1, -.27)]), '#0a0a0b', .9)
    t.gap(y([(.70, -.89), (.742, -1.02), (.752, -1.22), (.735, -1.43), (.700, -1.58), (.66, -1.70)])); t.gap(y([(.525, -.14), (.558, .2), (.560, 1.0), (.535, 1.72)]), .008); t.gap(y([(-.1, 1.825), (.3, 1.815), (.58, 1.79)]), .006)
    for x in (.18, .22): t.gap(y([(x, .15), (x, 1.70)]), .004) if x < .2 else None
    for x in (.33,): t.line(y([(x, -1.075), (x + 1e-4, -1.075)]), .026, '#1c1d1f', .5, 0, 1)
    return d, t
def eco_windows(B):
    G = lambda *L: side_glass(B, L, .024); return windows(B, [
        (G((.238, None), (.298, 1.520), (.03, 1.512), (-.12, 1.470), (-.245, 1.405), (-.335, 1.340), (-.395, 1.20), (-.42, None)), [.02, .03, .06, .06, .06, .02, .02, .015], 'glass front'),
        (G((-.395, 1.303), (-.55, 1.210), (-.68, 1.122), (-.735, None), (-.475, None), (-.445, 1.20)), [.012, .02, .02, .012, .012, .02], 'glass front'),
        (G((.362, None), (.418, 1.522), (.70, 1.523), (.915, 1.505), (.995, 1.45), (1.045, 1.33), (1.025, 1.22), (.985, None)), [.02, .02, .06, .07, .06, .05, .03, .02], 'glass back')],
        [('S', 1.110, 1.522, .055, .05, 'glass screen'), ('K', 1.150, 1.452, .080, .05, 'glass back')], {'glass screen': ('#26302e', .20), 'glass front': ('#1d2524', .32), 'glass back': ('#08090a', .72)})
SHAPES['ecosport'] = ecosport_shape
def oval(nm, w, h, at, rot):
    """the blue oval"""
    f = svg('blueoval', 512, 210, '<ellipse cx="256" cy="105" rx="256" ry="105" fill="#d9dcde"/><ellipse cx="256" cy="105" rx="243" ry="93" fill="#0b2f7c"/><ellipse cx="256" cy="105" rx="228" ry="80" fill="none" stroke="#e4e7ea" stroke-width="5"/><text x="250" y="142" text-anchor="middle" font-family="Kaushan Script" font-size="122" fill="#f3f5f6">Ford</text>'); m = mat('oval', make=lambda n: dict(col=n.img(f)[0], gloss=.92), texel=2.4); o = slab(nm, [(math.cos(i / 20 * TAU) * w / 2, math.sin(i / 20 * TAU) * h / 2) for i in range(20)], .010, m); place(o, rot=rot); return place(o, at)
@thing('ecosport', tex=1024, tris=11000, ref='ecosport', origin=(0, 0, 0), cage=.018, view=(35, 9), ao=.75, unwrap=66)
def ecosport(): body('ecosport', 6300, eco_bits)
def eco_bits(B, C):
    o = ECO['o']; paint = mat('paint', '#0f1013', .97, texel=.7); gb = mat('gloss black', '#0a0a0b', .95, texel=.5); bk_ = mat('black plastic', '#17181a', .3, texel=.5); ch = mat('chrome', '#d4d7d9', .95, True); sil = mat('silver', '#b9bdbf', .72, True, texel=.5)
    lens(B, o['lamp'], mat('clear', glass=('#dfe7ea', .08)))
    plate('ecosport', 'KAREN', B, B.front(0, .60)[1] - .034, .548); plate('ecosport', 'KAREN', B, B.bare.back(0, .445)[1] + .004, .440, True)
    oval('oval f', .150, .062, (0, B.bare.front(0, .917)[1] - .004, .917), (-16, 0, 0)); mirrors(B, (.930, -.505, 1.118), '#0f1013', (.100, .078), .120, foot=(0, -.53, .995)); handles(B, [(-.055, .165, .970), (.755, .975, 1.026)], paint); rails(B, .02, 1.50, .046, sil, .014)
    for sx in (-1, 1): p = np.array([sx * .985, -.628, 1.086]); q = box(f'blinker{sx}', (.10, .012, .012), sil, r=.004, lo=0); place(q, (p[0] - sx * .03, p[1] + .012, p[2]), (0, sx * 4, sx * 16)); onto(q)
    # the long aerial over the windscreen
    z = B.top(0, -.14)[2]; tube('aerial', [(0, -.14, z - .004), (0, -.128, z + .03), (0, -.05, z + .24), (0, .028, z + .44)], [.011, .006, .0032, .0028], bk_, 8, 4, 3, 1)
    wipers(B, [((.60, 1.092), (.64, 1.125), (.04, 1.112)), ((-.05, 1.090), (-.03, 1.115), (-.52, 1.128))])
    # the spare wheel in its hard cover on the back door
    zc, y0 = .850, float(B.bare.back(0, .85)[1]) - .02
    def cov(n): x, y, z = n.xyz(); q = n.math('SQRT', n.add(n.mul(x, x), n.math('POWER', n.math('SUBTRACT', z, zc), 2.0))); rg = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', q, .262)), 0, .006, 1, 0); r2 = n.map(q, .205, .215); return dict(col=n.mix('#0f1013', '#030303', rg), gloss=.95, bump=n.bump(n.add(n.mul(rg, -1.0), n.mul(r2, -.5)), .006))
    c = lathe('spare', curve([(.300, 0), (.335, .012), (.341, .05), (.341, .150), (.330, .190), (.302, .212), (.262, .220), (.215, .222), (.200, .228), (.10, .234), (0, .236)], 3), mat('spare cover', make=cov, texel=.75), 120, None, smooth=60); lo = lathe('spare_lo', [(.300, 0), (.341, .03), (.341, .155), (.326, .196), (.290, .216), (.205, .226), (0, .236)], None, 32, None, smooth=60); LOW['spare'] = lo; LOW.pop('spare_lo', None); place(c, rot=(-90, 0, 0)); place(c, (0, y0, zc))
    for i, q in enumerate('ECOSPORT'): w = text(f'letter{i}', q, .040, .003, ch, (0, 0, 0), (90, 0, 180)); place(w, ((i - 3.5) * -.036, y0 + .2325, zc + .125)); onto(w)
    oval('oval b', .110, .045, (.46, float(B.bare.back(.46, .72)[1]) + .002, .72), (0, 0, 180 - 5))
    calipers(B, .145); cyl('exhaust', .026, .026, .16, mat('steel', '#8a8c8e', .6, True), (.50, 1.80, .262), (-90, 0, 0), 24, 8)
@thing('ecosport-wheel', tex=384, tris=1800, ref='ecosport', origin=(0, 0, 0), cage=.008, view=(-68, 6), ao=.8)
def ecosport_wheel():
    # bright silver: six slim pairs of spokes, each pair closed at the rim by a little window
    sp = CARS['ecosport']; R = .2260; f0 = sp['wheel_w'] / 2 - .018; dish = lambda r: f0 - .006 - .020 * step(np.asarray(r, float), .15, .05); W = []
    for k in range(6):
        a = 90 + 60 * k; W.append(rounded(pol([(R * .93, -12), (R * .93, -4), (R * .93, 4), (R * .93, 12), (R * .80, 17), (R * .60, 14.5), (R * .40, 10), (R * .315, 0), (R * .40, -10), (R * .60, -14.5), (R * .80, -17)], a), R * .05, 1)); W.append(rounded(pol([(R * .93, 21.5), (R * .93, 30), (R * .93, 38.5), (R * .815, 32), (R * .77, 30), (R * .815, 28)], a), R * .02, 1))
    W = [resample(w, .05) for w in W]
    def art(d):
        o = lambda P: [(p[0] + R, p[1] + R) for p in P]; d.poly(o(pol(arcp(R * 1.02, 0, 354, 60))), '#c6cacd', .74, 1)
        for k in range(6): a = 90 + 60 * k; d.line(o(pol([(R * .32, 30), (R * .70, 30)], a)), .012, '#aeb2b5', .7, 1, .36, smooth=False)
        for k in range(5): p = pol([(R * .20, 90 + 72 * k)])[0]; q = (p[0] + R, p[1] + R); d.line([q, (q[0] + 1e-5, q[1])], .021, '#4b4e51', .5, 1, .0); d.line([q, (q[0] + 1e-5, q[1])], .014, '#a4a8ab', .7, 1, .5)
        d.poly(o(pol(arcp(.0285, 0, 350, 36))), '#c9cdd0', .9, 1, .8, rim=(.0015, '#55585b', .3)); d.raw(f'<g transform="translate({R} {R})"><ellipse rx=".0245" ry=".0145" fill="#0b2f7c" stroke="#e6e9ec" stroke-width=".0016"/><g transform="scale(1 -1)"><text y=".0052" text-anchor="middle" font-family="Kaushan Script" font-size=".0165" fill="#f3f5f6">Ford</text></g></g>', f'<ellipse cx="{R}" cy="{R}" rx=".0245" ry=".0145" fill="{d.k(.8, .92, 0)}"/>')
    wheel('ecosport', sp, R, W, dish, art, crown=.012, rim=('#cfd3d6', .82, True), side='#5a5d60', inner='#1d1f21', size='205/60 R16', wall='#1a1a1b')



# ------------------------------------------------------------------ the Juke (Jimmy's)
JUK = {}
def juke_shape():
    sp = CARS['juke']; C = {}
    z =                      [0.16, 0.26, 0.36, 0.50, 0.65, 0.80, 0.92, 1.04, 1.14, 1.27]
    C['W'] = dict(z=z, y=    [-2.10, -1.80, -1.50, -1.275, -1.0, -0.6, 0.0, 0.55, 1.0, 1.361, 1.62, 1.88, 2.08], x=[
        [.72, .75, .765, .775, .775, .762, .735, .69, .63, .53],
        [.78, .815, .835, .850, .853, .842, .810, .755, .69, .59],
        [.81, .85, .872, .886, .892, .884, .855, .790, .725, .62],
        [.815, .855, .876, .890, .897, .892, .868, .805, .745, .64],
        [.80, .838, .862, .878, .886, .884, .868, .820, .765, .665],
        [.785, .82, .842, .860, .872, .876, .870, .842, .800, .72],
        [.78, .815, .838, .855, .867, .873, .872, .853, .824, .765],
        [.78, .815, .840, .860, .873, .880, .879, .862, .836, .775],
        [.79, .828, .856, .878, .890, .894, .888, .864, .832, .77],
        [.805, .845, .870, .889, .898, .898, .884, .852, .815, .75],
        [.785, .825, .850, .868, .876, .874, .856, .820, .780, .715],
        [.74, .78, .805, .822, .828, .824, .804, .768, .728, .665],
        [.68, .72, .74, .755, .76, .755, .735, .70, .66, .60]])
    C['nose'] = [(0.10, -1.95), (0.20, -2.03), (0.30, -2.078), (0.42, -2.098), (0.55, -2.104), (0.68, -2.096), (0.80, -2.072), (0.88, -2.040), (0.93, -1.995), (0.975, -1.915), (1.05, -1.75), (1.3, -1.2)]
    C['nose_bow'] = [(0, 0), (0.15, 0.005), (0.3, 0.021), (0.5, 0.072), (0.65, 0.142), (0.75, 0.222), (0.85, 0.36), (0.95, 0.58)]; C['kf'] = 0.26
    C['tail'] = [(0.10, 1.86), (0.22, 1.975), (0.32, 2.045), (0.42, 2.086), (0.54, 2.103), (0.64, 2.096), (0.71, 2.070), (0.80, 2.038), (0.90, 2.026), (1.0, 2.020), (1.08, 2.005), (1.14, 1.985), (1.3, 1.93)]
    C['tail_bow'] = [(0, 0), (0.15, 0.003), (0.3, 0.013), (0.5, 0.042), (0.65, 0.090), (0.75, 0.150), (0.85, 0.25), (0.95, 0.43)]
    bz = crv([(-2.2, 0.76), (-2.07, 0.872), (-2.0, 0.918), (-1.90, 0.953), (-1.7, 0.993), (-1.5, 1.018), (-1.25, 1.038), (-1.0, 1.057), (-0.8, 1.06), (2.2, 1.06)]); drop = crv([(0, 0), (0.2, 0.002), (0.4, 0.007), (0.55, 0.020), (0.65, 0.038), (0.75, 0.068), (0.85, 0.112), (1.0, 0.2)])
    C['belt'] = [(-1.2, 1.022), (-1.0, 1.03), (0.0, 1.06), (0.8, 1.10), (1.2, 1.155), (1.5, 1.21), (2.1, 1.31)]; C['belt_w'] = [(-1.2, 0.76), (-1.0, 0.79), (-0.5, 0.835), (0.0, 0.846), (0.5, 0.85), (0.9, 0.834), (1.3, 0.80), (1.8, 0.70), (2.1, 0.62)]
    bl = crv(C['belt']); C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - 0.5 * step(Y, -1.8, -1.0))) * (1 - t) + (bl(Y) + 0.003) * t) * (1 - r) + (1.125 - 0.02 * A) * r)(step(Y, -1.0, -0.8), step(Y, 1.30, 1.45)); C['kh'] = lambda y: 0.10 - 0.075 * step(y, -1.0, -0.7) + 0.02 * step(y, 1.3, 1.5)
    C['rail'] = [(-0.6, 1.375), (-0.2, 1.47), (0.05, 1.497), (0.3, 1.505), (0.65, 1.498), (1.0, 1.475), (1.6, 1.38), (2.1, 1.285)]; C['rail_w'] = [(-0.6, 0.57), (-0.2, 0.60), (0.1, 0.628), (0.4, 0.64), (0.75, 0.628), (1.1, 0.60), (1.6, 0.54), (2.1, 0.47)]
    C['roof'] = [(-0.6, 1.415), (-0.24, 1.505), (-0.08, 1.532), (0.1, 1.55), (0.5, 1.565), (1.0, 1.53), (1.35, 1.488), (1.65, 1.445), (2.1, 1.375)]
    C['screen_bow'] = 0.18; C['screen_belly'] = -0.012; C['back_bow'] = 0.17; C['spoiler'] = lambda A, Z: 0.11 * step(Z, 1.392, 1.412)
    C['floor'] = [(-2.2, 0.235), (-1.7, 0.21), (-0.9, 0.212), (0.9, 0.225), (1.7, 0.25), (2.2, 0.32)]; C['well_r'] = .395; C['rear'] = (1.2, 1.45)
    C['press'] = juke_press; C['press_top'] = juke_press_top; C['art'] = juke_art; C['windows'] = juke_windows; C['weight'] = lambda P: np.where(P[:, 2] < .25, 1, 1 - .7 * np.maximum(step(P[:, 1], -1.2, -1.6), .5 * step(P[:, 1], 1.6, 1.85)))
    return sp, C
def juke_spots(B):
    sd, bk = B.sd, B.bk; ya, yb = B.sp['axle']; el = lambda s, z, a, b, n=22, r=0: [(s + math.cos(i / n * TAU) * a, z + math.sin(i / n * TAU) * b) for i in range(n)]
    return dict(lamp=el(.778, .746, .148, .088), drl=[(.455, .872), (.590, .908), (.80, .932), (1.046, .950), (1.325, .968), (1.20, .940), (.93, .902), (.657, .866), (.533, .846), (.470, .846)],
        mesh=[(-.1, .895), (.385, .888), (.355, .845), (.225, .672), (.185, .648), (-.1, .645)], vee=[(-.1, .905), (.40, .900), (.50, .925), (.60, .918), (.52, .845), (.330, .625), (.265, .583), (-.1, .580)],
        intake=[(-.1, .418), (.365, .418), (.500, .300), (-.1, .292)], vent=[(.650, .486), (.790, .470), (.885, .420), (.935, .335), (.905, .325), (.840, .372), (.745, .430)],
        lip=[(-.1, .300), (.20, .300), (.485, .308), (.352, .428), (.395, .436), (.565, .336), (.85, .320), (1.14, .305), (1.20, .305), (1.20, .15), (1.20, .0), (.80, 0), (.40, 0), (-.1, .0), (-.1, .15)],
        arch=[[B.sd(ya + y, z) for y, z in ((-.43, .10), (-.425, .42), (-.36, .60), (-.23, .755), (-.03, .828), (.18, .828), (.345, .75), (.455, .62), (.515, .48), (.53, .36), (.53, .10))], [B.sd(yb + y, z) for y, z in ((-.50, .10), (-.49, .364), (-.415, .62), (-.22, .795), (.05, .832), (.24, .77), (.36, .62), (.43, .45), (.44, .10))]],
        up=[(-1.0, .905), (-.68, .876), (-.20, .846), (.24, .842), (.60, .872), (.95, .945), (1.30, 1.030), (1.55, 1.075)], ledge=[(-.60, .47), (-.30, .515), (.55, .535), (.90, .50)], foot=[(-.60, .40), (-.40, .405), (.55, .465), (.90, .47)], sill=.378,
        door_f=[(-.70, 1.030), (-.712, .93), (-.718, .80), (-.700, .62), (-.665, .45), (-.64, .27)], door_m=[(.335, 1.065), (.300, .97), (.285, .865), (.300, .60), (.335, .40), (.345, .27)], door_r=[(1.03, 1.30), (1.10, 1.17), (1.130, 1.05), (1.105, .93), (1.05, .84)],
        tail=[sd(1.345, 1.100), sd(1.58, 1.128), bk(.74, 1.118), bk(.60, 1.100), bk(.44, 1.070), bk(.415, 1.045), bk(.50, 1.030), bk(.64, 1.036), bk(.665, .985), bk(.655, .915), bk(.70, .895), sd(1.83, .925), sd(1.66, 1.005), sd(1.44, 1.055)],
        back=[sd(1.79, .50), bk(.74, .57), bk(.60, .62), (SM + .1, .625), (SM + .1, 0), sd(1.79, 0)], skid=[(SM + .1, .385), bk(.36, .385), bk(.45, .285), (SM + .1, .272)], pl=[(SM + .1, .885), bk(.31, .885), bk(.335, .865), bk(.30, .725), (SM + .1, .72)])
def juke_press(B, SS, ZZ):
    o = JUK.setdefault('o', juke_spots(B)); D = np.zeros(SS.shape); m = lambda k, soft=.01: mask(o[k] if isinstance(k, str) else k, SG, ZG, soft); y = SS - straight(0)
    # round headlights in shallow bowls, the slim lights over them, the V round the grille, the openings
    e = lambda k: np.sqrt(((SS - .778) / (.148 * k)) ** 2 + ((ZZ - .746) / (.088 * k)) ** 2); D += .010 * m('lamp', .010) - .008 * np.exp(-((e(1) - 1.16) / .13) ** 2) + .008 * m('drl', .008)
    D += .030 * m('mesh', .010) - .012 * m('vee', .012) + .034 * m('intake', .012) + .024 * m('vent', .012) - .016 * m('lip', .012)
    # the sides: a crease rising to the tail lamps, a hollow under it, and the bright ledge along the bottom of the doors
    up, a, b = crv(o['up'])(y), crv(o['ledge'])(y), crv(o['foot'])(y); on = step(y, -.80, -.50) * step(y, 1.02, .62); t = np.where(ZZ > a, np.clip((up - ZZ) / (up - a), 0, 1) ** .62, np.clip((ZZ - b) / np.maximum(a - b, .02), 0, 1)); D += gaussian_filter(.030 * on * t, (3, 1.3))
    f = step(y, -1.10, -.72) * step(y, 1.62, 1.30); D += -.005 * f * np.exp(-np.maximum(ZZ - up, 0) / .045) * (ZZ > up) + .006 * step(y, .75, 1.1) * f * np.clip(1 - (up - ZZ) / .10, 0, 1) * (ZZ < up)
    sill = [(straight(-.80), o['sill']), (straight(.92), o['sill']), (straight(.92), 0), (straight(-.80), 0)]; D -= .012 * np.maximum.reduce([m(sill, .006)] + [m(q, .007) for q in o['arch']]) + .008 * m('back', .010) + .008 * m('skid', .010)
    D += .008 * m('tail', .008) * 0 - .006 * m('tail', .008) + .014 * m('pl', .014); D += .013 * np.exp(-(((y - .145) / .056) ** 2 + ((ZZ - .958) / .036) ** 2) ** 1.5)
    return D
def juke_press_top(B, A, Y):
    e = np.interp(Y, [-2.0, -1.5, -1.0], [.43, .50, .60]); f = step(Y, -.95, -1.12) * step(Y, -2.02, -1.90); return f * (.013 * step(A - e, -.005, .07) - .012 * step(A - .67, 0, .08))
def juke_art(B):
    o = JUK.setdefault('o', juke_spots(B)); K = '#1c23a0'; BK = '#1b1c1d'; GB = '#08080a'; sd, bk = B.sd, B.bk; st = lambda P: [(q + straight(0), z) for q, z in P]; C1, CG = '#dfe2e4', .92; hexa = 'M0 .011L.0065 .001L.0195 .001L.026 .011L.0195 .021L.0065 .021Z'
    d = Draw('jukw', SM, ZT, K, .95, defs=f'''<pattern id="hc" width="0.039" height="0.022" patternUnits="userSpaceOnUse"><rect width="0.039" height="0.022" fill="#030303"/><path d="{hexa}M.026 .011H.039" fill="none" stroke="#3a3c3f" stroke-width=".0036"/></pattern><pattern id="hcx" width="0.039" height="0.022" patternUnits="userSpaceOnUse"><rect width="0.039" height="0.022" fill="rgb(10,50,0)"/><path d="{hexa}M.026 .011H.039" fill="none" stroke="rgb(210,190,0)" stroke-width=".0036"/></pattern>'''); dot = lambda x, z, L: [d.line([(x, z), (x + 1e-5, z)], w, c, .95, mt, h) for w, c, mt, h in L]
    d.poly([(-1, -1), (SM + 1, -1), (SM + 1, .24), (-1, .24)], '#101011', .2)
    # round the windows, and the black piece behind them where the back doors' handles hide
    d.poly([sd(-.84, 1.025)] + [sd(y, float(B.belt(y)) - .010) for y in (-.7, -.4, 0, .4, .8)] + [sd(1.03, 1.21), sd(1.085, 1.30), sd(1.04, 1.39), sd(.80, 1.445), sd(.4, 1.475), sd(.05, 1.470), sd(-.12, 1.43), sd(-.45, 1.255)], '#0b0b0c', .55); d.poly([sd(.965, 1.215), sd(1.075, 1.300), sd(1.035, 1.385), sd(.935, 1.405), sd(.985, 1.30)], '#141516', .5, h=.8); d.poly([sd(1.000, 1.285), sd(1.050, 1.310), sd(1.020, 1.365), sd(.975, 1.375)], '#030303', .2, h=0)
    d.poly([(SM + .1, 1.150), bk(.56, 1.155), bk(.60, 1.185), bk(.53, 1.385), (SM + .1, 1.400)], GB, .95)
    for k in ('door_f', 'door_m', 'door_r'): d.gap(st(o[k]))
    d.gap([(0, .914), (.39, .909), (.50, .934), (.70, .940)]); d.gap([sd(-1.385, .955), sd(-1.36, .90), sd(-1.345, .84)]); d.gap([(.30, .572), (.42, .600), (.56, .610)], .004)
    d.gap([bk(.53, 1.40), bk(.585, 1.25), bk(.615, 1.12), bk(.560, 1.02), bk(.60, .93), bk(.585, .74), bk(.53, .665), (SM + .1, .655)]); d.gap([sd(1.83, .92), sd(1.82, .75), sd(1.80, .52)])
    # the big V: dark satin, a bright line inside it, honeycomb in the middle
    d.poly(o['vee'], '#3b3e42', .80, 1, .5, rim=(.004, '#0a0a0b', .2)); d.poly([(-.1, .885), (.392, .880), (.405, .904), (-.1, .913)], '#08080a', .4, h=.2); d.line([(.560, .905), (.487, .838), (.310, .622), (.255, .594), (-.1, .590)], .006, '#9a9ea2', .85, 1, .8, smooth=False); g = o['mesh']; d.poly(g, 'url(#hc)', 0); d.x[-1] = d.x[-1].replace(d.k(.5, 0, 0), 'url(#hcx)'); d.line([(.402, .893), (.362, .840), (.232, .666), (.190, .641), (-.1, .637)], .014, C1, CG, 1, 1, smooth=False)
    # under it: the opening with its slats, the floating black lip, the side vents
    d.poly(o['intake'], '#040405', .2)
    for z in (.392, .366, .340, .316): d.line([(-.1, z), (.50 - (z - .30) * 1.12 - .02, z)], .010, '#2a2c2e', .4, 0, 1, smooth=False, cap='butt')
    d.poly([(-.1, .425), (.072, .425), (.072, .300), (-.1, .300)], '#0c0c0d', .5, h=.9); d.poly(o['lip'], BK, .30); d.line([(.352, .431), (.385, .433), (.560, .334), (.85, .317), (1.14, .303)], .004, '#4a4c4e', .4, 0, .9, smooth=False); d.line([(-.1, .262), (.55, .270), (1.10, .268)], .005, '#0a0a0a', .2, 0, .1, smooth=False); d.poly(o['vent'], '#060607', .3)
    for k in (.35, .65): d.line([(.70 + .0 * k, .468 - .012 * k), (.83, .43 - .02 * k), (.90 + .01 * k, .36 - .02 * k)], .005, '#2a2c2e', .4, 0, .9)
    # headlights: a dark round bowl, a bright three-armed star in it, a silver ring
    P = o['lamp']; d.poly(P, '#15171a', .95, rim=(.007, '#050506', .2)); e = lambda k, a0=0: (.778 + math.cos(math.radians(a0)) * .148 * k, .746 + math.sin(math.radians(a0)) * .088 * k); d.poly([e(.90, i * 15) for i in range(24)], '#7b8085', .9, 1, .5); d.poly([e(.80, i * 15) for i in range(24)], '#2a2d31', .95, h=.2)
    for a0 in (90, 210, 330): d.poly([e(.80, a0 - 17), e(.80, a0 + 17), e(.30, a0 + 40), e(.30, a0 - 40)], '#d3d7da', .92, 1, .9)
    d.poly([e(.38, i * 20) for i in range(18)], '#c4c9cd', .95, 1, .7); d.poly([e(.24, i * 20) for i in range(18)], '#3e4347', .95, 0, .3)
    # .. and the slim lights
    R = o['drl']; d.poly(R, '#1a1c1f', .95, rim=(.004, '#050506', .2)); d.poly([(.480, .866), (.60, .896), (.82, .921), (1.05, .940), (1.26, .958), (1.17, .941), (.92, .910), (.65, .876), (.535, .855)], '#eef3f8', .9, 0, .8); d.line([(.475, .853), (.535, .851), (.655, .871), (.92, .905)], .005, '#6d7276', .9, 1, .6, smooth=False)
    for x, z in ((.60, .520), (1.06, .52)): dot(x, z, ((.016, '#0b0d3c', 0, .3), (.011, '#1b229a', 0, .6)))
    # black sills and arches
    d.poly([(straight(-.80), o['sill']), (straight(.92), o['sill']), (straight(.92), 0), (straight(-.80), 0)], BK, .28); d.line([(straight(-.74), .318), (straight(.86), .325)], .005, '#0a0a0a', .2, 0, .2, smooth=False)
    for q in o['arch']: d.poly(q, BK, .28); d.line(q[1:-1], .003, '#060606', .2, 0, .2)
    d.gap([(straight(.335), .37), (straight(.345), .27)], .005)
    # behind: boomerang lamps, the plate's hollow, the black bumper
    R = o['tail']; d.poly(R, '#7d0a0f', .95, rim=(.006, '#050505', .1)); d.line([sd(1.42, 1.088), sd(1.60, 1.106), bk(.72, 1.094), bk(.60, 1.078), bk(.46, 1.052)], .016, '#e0262a', .95, 0, .8); d.line([sd(1.50, 1.062), sd(1.68, 1.035), bk(.745, .965), bk(.69, .915)], .014, '#e0262a', .95, 0, .8); d.poly([sd(1.72, 1.068), bk(.745, 1.060), bk(.67, 1.055), bk(.685, 1.005), bk(.735, 1.000)], '#efe7df', .95, h=.5, rim=(.003, '#3a0506', .4))
    d.poly(o['back'], BK, .28); d.poly([(SM + .1, .52), bk(.30, .52), bk(.36, .40), (SM + .1, .40)], '#0c0c0d', .4, rim=(.004, '#050505', .2)); d.poly(o['skid'], '#33363a', .5, h=.6, rim=(.004, '#0c0c0c', .2)); d.poly(rounded([bk(.71, .470), bk(.50, .480), bk(.50, .446), bk(.71, .436)], .008), '#9a1114', .9, h=.7, rim=(.003, '#2a0304', .4)); d.line([bk(.17, 1.412), (SM + .1, 1.412)], .014, '#a11318', .9, 0, .6, smooth=False)
    t = Draw('jukt', AT, 2 * YT, K, .95); y = lambda P: [(p[0], p[1] + YT) for p in P]; t.poly(y([(-.1, -1.02), (.3, -1.005), (.5, -.975), (.66, -.94), (.77, -.90), (.77, -.86), (.6, -.89), (.3, -.95), (-.1, -.97)]), '#131415', .3)
    t.poly(y([(-.1, -.98), (.3, -.965), (.5, -.935), (.63, -.90), (.71, -.87), (.655, -.60), (.590, -.25), (.545, -.15), (.3, -.195), (-.1, -.21)]), '#0a0a0b', .9)
    t.gap(y([(.72, -.90), (.765, -1.02), (.778, -1.20), (.765, -1.40), (.728, -1.58), (.66, -1.74)])); t.gap(y([(.525, -.08), (.555, .2), (.550, .8), (.505, 1.30), (.480, 1.56)]), .008); t.poly(y([(-.1, -2.3), (.41, -2.3), (.41, -1.996), (-.1, -2.000)]), '#0a0a0b', .4); t.gap(y([(-.1, 1.60), (.3, 1.59), (.54, 1.57)]), .006)
    for x in (.33,): t.line(y([(x, -1.095), (x + 1e-4, -1.095)]), .026, '#12154a', .5, 0, 1)
    return d, t
def juke_windows(B):
    G = lambda *L: side_glass(B, L, .024); return windows(B, [
        (G((.262, None), (.322, 1.458), (.05, 1.452), (-.10, 1.412), (-.235, 1.342), (-.330, 1.275), (-.400, 1.17), (-.425, None)), [.02, .03, .06, .06, .06, .02, .02, .015], 'glass front'),
        (G((-.400, 1.236), (-.55, 1.155), (-.665, 1.085), (-.715, None), (-.480, None), (-.450, 1.15)), [.012, .02, .02, .012, .012, .02], 'glass front'),
        (G((.388, None), (.442, 1.458), (.66, 1.447), (.84, 1.418), (.925, 1.370), (.955, 1.300), (.925, 1.225), (.80, None)), [.02, .02, .06, .07, .05, .04, .05, .04], 'glass back')],
        [('S', 1.090, 1.472, .055, .05, 'glass screen'), ('K', 1.185, 1.378, .085, .05, 'glass back')], {'glass screen': ('#26302e', .20), 'glass front': ('#1d2524', .32), 'glass back': ('#08090a', .72)})
SHAPES['juke'] = juke_shape
def ring_badge(nm, r, at, rot):
    """a ring with a bar across it, the name on the bar"""
    ch = mat('chrome', '#d4d7d9', .95, True); f = svg('nbar', 512, 96, '<rect width="512" height="96" fill="#d9dcde"/><rect x="8" y="8" width="496" height="80" fill="#c9cdd0"/><text x="256" y="72" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="68" letter-spacing="10" fill="#15171a">NISSAN</text>'); m = mat('nbar', make=lambda n: dict(col=n.img(f)[0], gloss=.8), texel=2.2)
    L = [tube(nm + str(i), [(math.cos(math.radians(a)) * r, 0, math.sin(math.radians(a)) * r) for a in np.linspace(a0, a1, 9)], [.0045] + [.0078] * 7 + [.0045], ch, 10, 6, 4, 1) for i, (a0, a1) in enumerate(((18, 162), (198, 342)))]; L.append(slab(nm + 'bar', [(-r * 1.06, -r * .20), (r * 1.06, -r * .20), (r * 1.06, r * .20), (-r * 1.06, r * .20)], .010, m))
    for q in L: place(q, rot=rot); place(q, at)
@thing('juke', tex=1024, tris=11000, ref='juke', origin=(0, 0, 0), cage=.018, view=(35, 9), ao=.75, unwrap=66)
def juke(): body('juke', 6300, juke_bits)
def juke_bits(B, C):
    o = JUK['o']; paint = mat('paint', '#1c23a0', .95, texel=.7); gb = mat('gloss black', '#0a0a0b', .93, texel=.5); bk_ = mat('black plastic', '#17181a', .3, texel=.5); ch = mat('chrome', '#d4d7d9', .95, True); gl = mat('clear', glass=('#dfe7ea', .08)); lens(B, o['lamp'], gl); lens(B, o['drl'], gl)
    plate('juke', 'JIMMY', B, B.bare.front(0, .497)[1] - .010, .497); plate('juke', 'JIMMY', B, B.back(0, .800)[1] + .004, .800, True); ring_badge('nf', .068, (0, B.bare.front(0, .790)[1] - .006, .790), (-8, 0, 0)); ring_badge('nb', .052, (0, B.bare.back(0, .985)[1] + .010, .985), (4, 0, 180))
    for i, q in enumerate('JUKE'): x = .50 - i * .058; w = text(f'letter{i}', q, .044, .003, ch, (0, 0, 0), (90, 0, 180)); place(w, (x, B.bare.back(x, .945)[1] + .001, .945)); onto(w)
    mirrors(B, (.945, -.545, 1.100), '#0c0c0d', (.100, .076), .125, foot=(0, -.565, .995)); handles(B, [(.030, .258, .960)], paint); wipers(B, [((.60, 1.072), (.64, 1.105), (.04, 1.092)), ((-.05, 1.070), (-.03, 1.095), (-.52, 1.108))])
    A = [B.bare.lift([[x, 1.9, z]], 1, .014)[0] for x, z in ((0, 1.160), (-.14, 1.185), (-.30, 1.205))]; tube('rear wiper', A, [.013, .009, .006], bk_, 8, 4, 3, 1)
    p = B.top(0, 1.36); tube('fin', [(0, 1.27, p[2] + .018), (0, 1.34, p[2] + .030), (0, 1.395, p[2] + .042), (0, 1.415, p[2] - .014)], [.004, .017, .013, .014], paint, 12, 6, 4, 1, flat=1.5)
    calipers(B, .150); cyl('exhaust', .030, .030, .16, mat('steel', '#8a8c8e', .6, True), (.48, 1.93, .262), (-90, 0, 0), 24, 8)
    Q = [B.bare.side(y, z) * (-1, 1, 1) for y, z in resample(rounded([(1.44, .985), (1.64, .985), (1.62, .85), (1.46, .85)], .02, 3), .03)]; onto(tube('flap', Q, .0028, mat('line', '#06072a', .1), 6, 4, 1, 1, closed=True))
@thing('juke-wheel', tex=384, tris=1800, ref='juke', origin=(0, 0, 0), cage=.008, view=(-68, 6), ao=.8)
def juke_wheel():
    # silver: five spokes, each splitting in two on its way to the rim
    sp = CARS['juke']; R = .2240; f0 = sp['wheel_w'] / 2 - .018; dish = lambda r: f0 - .008 - .026 * step(np.asarray(r, float), .17, .05); W = []
    for k in range(5):
        a = 90 + 72 * k; W.append(rounded(pol([(R * .935, -12.5), (R * .935, -6), (R * .935, 0), (R * .935, 6), (R * .935, 12.5), (R * .76, 7), (R * .60, 0), (R * .76, -7)], a), R * .015, 1)); W.append(rounded(pol([(R * .935, 24), (R * .935, 32), (R * .935, 40), (R * .935, 48), (R * .74, 52.5), (R * .55, 54.5), (R * .41, 49), (R * .355, 36), (R * .41, 23), (R * .55, 17.5), (R * .74, 19.5)], a), R * .04, 1))
    W = [resample(w, .05) for w in W]
    def art(d):
        o = lambda P: [(p[0] + R, p[1] + R) for p in P]; d.poly(o(pol(arcp(R * 1.02, 0, 354, 60))), '#c2c6c9', .78, 1)
        for k in range(5): a = 90 + 72 * k; d.line(o(pol([(R * .24, 0), (R * .54, 0)], a)), .013, '#a9adb0', .74, 1, .34, smooth=False)
        for k in range(5): p = pol([(R * .20, 126 + 72 * k)])[0]; q = (p[0] + R, p[1] + R); d.line([q, (q[0] + 1e-5, q[1])], .021, '#3b3e41', .5, 1, .0); d.line([q, (q[0] + 1e-5, q[1])], .014, '#9da1a4', .7, 1, .5)
        d.poly(o(pol(arcp(.0285, 0, 350, 36))), '#1a1b1d', .9, 0, .8, rim=(.0015, '#55585b', .3)); d.raw(f'<g transform="translate({R} {R})"><circle r=".0185" fill="none" stroke="#d9dcde" stroke-width=".003"/><rect x="-.0225" y="-.0042" width=".045" height=".0084" fill="#d9dcde"/></g>', f'<g transform="translate({R} {R})" ><circle r=".0185" fill="none" stroke="{d.k(1, .9, 1)}" stroke-width=".003"/><rect x="-.0225" y="-.0042" width=".045" height=".0084" fill="{d.k(1, .9, 1)}"/></g>')
    wheel('juke', sp, R, W, dish, art, crown=.012, rim=('#cbcfd2', .82, True), side='#54575a', inner='#1d1f21', size='215/60 R17', wall='#1a1a1b')


if __name__ == '__main__': make()
