# HOW THE FAMILY'S CARS ARE MADE (their outsides: auto_bmw.py, auto_captur.py, auto_ecosport.py, auto_juke.py; the measurements they keep to: carspec.py).
# A car's body is ONE smooth solid: its sides (lines running along the car, each a smooth curve: sill, creases, shoulder, bottom of the glass, edge of the roof), its nose and
# tail (as seen from the side, and how they bow round to the corners) and its top (bonnet, screen, roof, boot), run together with a radius where they meet. Nothing's thinned out
# or guessed: the panels are cut out of that solid like pastry (Shapely), each laid with a tidy net of triangles whose slopes are the solid's own, so what's reflected in it runs clean.
# Lamps, grilles, vents, handles, trims, badges and wipers are shapes of their own, set in holes cut for them or stood on the skin.
#   the WALL    all round the car from the middle of the nose to the middle of the tail: (s, z), s = metres round it. at('f', x, z) / at('s', y, z) / at('b', x, z): that spot as you'd see it from the front, the side, the back
#   the TOP     from above: (x, y)
# Both sides wear the same bit of the picture (the plates, badges and writing have their own), so everything's drawn twice as sharp for the same size of picture.
# Axes: x right looking at its front, z up, the FRONT is -y; only x >= 0 is made: the rest is that in a mirror.  Needs: numpy scipy shapely pillow bpy (for its triangles), and a C compiler (ray.c)
import os, sys, math, json, ctypes, subprocess, hashlib, time
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, spline_filter, gaussian_filter, distance_transform_edt, zoom
import bpy      # (mathutils comes with it)
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
import shapely
from shapely.geometry import Polygon, LineString, MultiPolygon, Point, box as sbox
from shapely.ops import unary_union
from shapely import affinity
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work')
for d in ('out', 'view', 'lab'): os.makedirs(os.path.join(WORK, d), exist_ok=True)

# ------------------------------------------------------------------ the C bits
def _lib():
    c = os.path.join(HERE, 'ray.c'); so = os.path.join(WORK, 'ray_' + hashlib.sha1(open(c, 'rb').read()).hexdigest()[:8] + '.so')
    if not os.path.exists(so): subprocess.run(['cc', '-O3', '-march=native', '-fopenmp', '-shared', '-fPIC', c, '-o', so, '-lm'], check=True)
    L = ctypes.CDLL(so); L.grow.restype = ctypes.c_void_p; L.fell.argtypes = [ctypes.c_void_p]; return L
os.environ.setdefault('OMP_NUM_THREADS', os.environ.get('THREADS', '2')); LIB = _lib(); _p = lambda a: a.ctypes.data_as(ctypes.c_void_p); f4 = lambda a: np.ascontiguousarray(a, 'f4')
class Rays:
    def __init__(s, T): s.T = f4(T).reshape(-1, 9); s.h = ctypes.c_void_p(LIB.grow(_p(s.T), len(s.T)))
    def shoot(s, O, D, far=1e9): O, D = f4(O), f4(D); n = len(O); t = np.full(n, far, 'f4'); i = np.empty(n, 'i4'); uv = np.zeros((n, 2), 'f4'); LIB.shoot(s.h, n, _p(O), _p(D), _p(t), _p(i), _p(uv)); return t, i, uv
    def light(s, P, N, rays=64, far=1.2, foot=(0, 0), self=.12): P, N = f4(P), f4(N); o = np.empty(len(P), 'f4'); F = ctypes.c_float; LIB.light(s.h, len(P), _p(P), _p(N), rays, F(far), F(foot[0]), F(foot[1]), F(self), _p(o)); return o
    def __del__(s): LIB.fell(s.h)
def segs(G):
    """an outline (points, or Shapely's: its holes too) as its straight lines"""
    if isinstance(G, (list, tuple, np.ndarray)): P = np.asarray(G, 'f4'); return np.c_[P[:-1], P[1:]].astype('f4')
    if G.is_empty: return np.zeros((0, 4), 'f4')
    if hasattr(G, 'geoms'): return np.concatenate([segs(g) for g in G.geoms])
    if G.geom_type == 'Polygon': return np.concatenate([segs(np.array(r.coords)) for r in (G.exterior, *G.interiors)])
    return segs(np.array(G.coords))
def away(Q, G, most=9.): Q = f4(Q); L = np.ascontiguousarray(segs(G)); o = np.empty(len(Q), 'f4'); LIB.away(len(Q), _p(Q), len(L), _p(L), ctypes.c_float(most), _p(o)); return o
def within(Q, G): Q = f4(Q); L = np.ascontiguousarray(segs(G)); o = np.empty(len(Q), 'u1'); LIB.within(len(Q), _p(Q), len(L), _p(L), _p(o)); return o.astype(bool)
def deep(Q, G): d = away(Q, G); return np.where(within(Q, G), d, -d)      # (how far inside it: minus, outside)

# ------------------------------------------------------------------ smooth sums
def smax(a, b, k): k = np.maximum(k, 1e-6); h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * h * k / 6
def smin(a, b, k): return -smax(-a, -b, k)
def step(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def sm5(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * t * (t * (6 * t - 15) + 10)      # (softer still at both ends: for swellings in the bodywork, so they never show where they start)
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def ns(*P):
    """the smoothest curve through [(x, y), ...] (as a bent ruler lies), straight on past its ends. One number: that, everywhere"""
    P = P[0] if len(P) == 1 else P
    if np.isscalar(P): return lambda x: np.full(np.shape(x), float(P))
    P = np.array(P, float); P = P[np.argsort(P[:, 0])]
    if len(P) == 1: return ns(P[0, 1])
    f = CubicSpline(P[:, 0], P[:, 1], bc_type='natural') if len(P) > 2 else (lambda x, k=0: P[0, 1] + (x - P[0, 0]) * (P[1, 1] - P[0, 1]) / (P[1, 0] - P[0, 0])); a, b = P[0, 0], P[-1, 0]; s0, s1 = (float(f(a, 1)), float(f(b, 1))) if len(P) > 2 else ((P[1, 1] - P[0, 1]) / (P[1, 0] - P[0, 0]),) * 2
    return lambda x: np.where(x < a, P[0, 1] + (x - a) * s0, np.where(x > b, P[-1, 1] + (x - b) * s1, f(np.clip(x, a, b))))
def curve(P, n=8, close=False):
    """a smooth line through points, n steps between each"""
    P = np.array(P, float); Q = np.concatenate([P[-1:], P, P[:2]]) if close else np.concatenate([2 * P[:1] - P[1:2], P, 2 * P[-1:] - P[-2:-1]]); o = []
    for i in range(1, len(Q) - 2): a, b, c, d = Q[i - 1:i + 3]; t = (np.arange(n) / n)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o = np.concatenate(o); return o if close else np.concatenate([o, P[-1:]])
def rounded(P, r, n=4):
    """an outline with its corners rounded off (r: one radius or one each)"""
    P = [np.array(p, float) for p in P]; o = []; rr = r if hasattr(r, '__len__') else [r] * len(P)
    for i, p in enumerate(P):
        a, b = P[i - 1] - p, P[(i + 1) % len(P)] - p; la, lb = np.linalg.norm(a), np.linalg.norm(b); k = min(rr[i], la * .48, lb * .48)
        if k < 1e-5: o.append(p); continue
        for t in np.linspace(0, 1, n + 1): o.append((p + a / la * k) * (1 - t) ** 2 + 2 * p * t * (1 - t) + (p + b / lb * k) * t * t)
    return np.array(o)
def dense(P, d, close=False):
    """a line with points no further than d apart (its corners kept)"""
    P = np.asarray(P, float); P = np.concatenate([P, P[:1]]) if close else P; o = []
    for p, q in zip(P[:-1], P[1:]): n = max(1, int(math.ceil(np.linalg.norm(q - p) / d - 1e-6))); o += [p + (q - p) * i / n for i in range(n)]
    return np.array(o if close else o + [P[-1]])
def even(P, n, close=False):
    """n points evenly along a line"""
    P = np.asarray(P, float); P = np.concatenate([P, P[:1]]) if close else P; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, L[-1], n + (1 if close else 0))[:n]; return np.stack([np.interp(t, L, P[:, k]) for k in range(P.shape[1])], 1)
circle = lambda x, y, r, n=32, r2=None, a0=0: np.stack([x + r * np.cos(a0 + np.arange(n) / n * 2 * np.pi), y + (r2 or r) * np.sin(a0 + np.arange(n) / n * 2 * np.pi)], 1)
poly = lambda P: P if isinstance(P, (Polygon, MultiPolygon)) else Polygon(P).buffer(0)
def polys(g): return [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [q for h in getattr(g, 'geoms', []) for q in polys(h)]
def srgb(c): c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)])
lin = lambda c: np.where(np.asarray(c) < .04045, np.asarray(c) / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4)
enc = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
def turn(rx=0, ry=0, rz=0): a, b, c = (math.radians(q) for q in (rx, ry, rz)); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X

# ------------------------------------------------------------------ what things are made of: (colour, how shiny (1: paint with metal in it), metal, how much sharper its bit of the picture is)
STUFF = dict(black=('#0b0c0d', .92, 0, 1), satin=('#17181a', .42, 0, .8), rubber=('#101112', .12, 0, .6), plastic=('#1d1e20', .22, 0, .8), dark=('#050506', .1, 0, .45), chrome=('#dfe3e6', .97, 1, .8), satinchrome=('#b9bdc1', .72, 1, .8), alu=('#c3c7cb', .80, 1, .8), under=('#0d0d0e', .08, 0, .25), glassblack=('#060708', .98, 0, .7),
    white=('#f4f7fa', .85, 0, 1), red=('#a80f14', .92, 0, 1), redlit=('#ff2a1c', .8, 0, 1), amber=('#e8871c', .85, 0, 1), silver=('#a9adb1', .75, 1, .8), steel=('#83868a', .6, 1, .6), mirror=('#c9d6e2', .98, 1, .5))

# ------------------------------------------------------------------ the solid
U = .005; YG = np.arange(-2.75, 2.7501, U); ZG = np.arange(0, 1.8001, U); AG = np.arange(0, 1.1001, U)
class Map:
    """a smooth height map on two of those grids"""
    def __init__(s, h, u, v, blur=0):
        h = gaussian_filter(h, blur / U, mode='nearest') if blur else h; s.u0, s.v0 = u[0], v[0]; a, b = np.gradient(h, U); s.c = spline_filter(h, 3); s.n = gaussian_filter(1 / np.sqrt(1 + a * a + b * b), 2, mode='nearest')
    def __call__(s, u, v): return map_coordinates(s.c, [(u - s.u0) / U, (v - s.v0) / U], order=3, prefilter=False, mode='nearest')
    def nor(s, u, v): return map_coordinates(s.n, [(u - s.u0) / U, (v - s.v0) / U], order=1, prefilter=False, mode='nearest')
def lines(L):
    """the sides: lines along the car from the bottom up, each (its height, how far out it is, how sharp a crease it makes 0..1), every one a curve by length ([(y, value), ...] or a number) -> how far out, at (length, height)"""
    Y = YG[:, None]; Z = np.broadcast_to(ZG[None], (len(YG), len(ZG))); z = [ns(l[0])(Y) for l in L]; x = [ns(l[1])(Y) for l in L]; c = [np.clip(ns(l[2] if len(l) > 2 else 0)(Y), 0, 1) for l in L]; n = len(L); h = [np.maximum(z[i + 1] - z[i], .004) for i in range(n - 1)]; d = [(x[i + 1] - x[i]) / h[i] for i in range(n - 1)]
    m = [d[0]] + [(d[i - 1] * h[i] + d[i] * h[i - 1]) / (h[i - 1] + h[i]) for i in range(1, n - 1)] + [d[-1]]; m[0] = 1.5 * d[0] - .5 * m[1]; m[-1] = 1.5 * d[-1] - .5 * m[-2]; o = x[0] + (Z - z[0]) * m[0]
    for i in range(n - 1): t = np.clip((Z - z[i]) / h[i], 0, 1); a = m[i] + (d[i] - m[i]) * c[i]; b = m[i + 1] + (d[i] - m[i + 1]) * c[i + 1]; q = x[i] * (1 + 2 * t) * (1 - t) ** 2 + h[i] * a * t * (1 - t) ** 2 + x[i + 1] * t * t * (3 - 2 * t) + h[i] * b * t * t * (t - 1); o = np.where(Z >= z[i], q, o)
    return np.where(Z > z[-1], x[-1] + (Z - z[-1]) * m[-1], o)
class Solid:
    """W: (length, height) -> half-width.  F, B: the nose's and the tail's place, by (out, height).  T: the top's height, by (out, length).  kf, kb, kt: the radius where they meet (kt by (out, length))"""
    def __init__(s, W, F, B, T, kf=.16, kb=.16, kt=lambda a, y: .1, floor=None):
        A, Z = np.meshgrid(AG, ZG, indexing='ij'); A2, Y2 = np.meshgrid(AG, YG, indexing='ij'); s.W = Map(W, YG, ZG, .004); s.F = Map(F(A, Z), AG, ZG, .004); s.B = Map(B(A, Z), AG, ZG, .004); s.T = Map(T(A2, Y2), AG, YG, .004); s.kf, s.kb, s.kt = kf, kb, kt
    def terms(s, a, y, z): return (a - s.W(y, z)) * s.W.nor(y, z), (s.F(a, z) - y) * s.F.nor(a, z), (y - s.B(a, z)) * s.B.nor(a, z), (z - s.T(a, y)) * s.T.nor(a, y)
    def side(s, a, y, z): w, f, b, _ = s.terms(a, y, z); return smax(smax(w, f, s.kf), b, s.kb)
    def __call__(s, a, y, z): a = np.abs(a); w, f, b, t = s.terms(a, y, z); return smax(smax(smax(w, f, s.kf), b, s.kb), t, s.kt(a, y))
    def slope(s, P, e=.0012): a, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; G = np.stack([s(a + e, y, z) - s(np.abs(a - e), y, z) * 1, s(a, y + e, z) - s(a, y - e, z), s(a, y, z + e) - s(a, y, z - e)], 1); G[a < 1e-5, 0] = 0; G[:, 0] *= np.where(P[:, 0] < 0, -1, 1); return nz(G)
    def cast(s, P, D, lo, hi, n=30):
        """from P along D (out: f gets bigger): where the skin is, between lo and hi"""
        lo = np.full(len(P), float(lo)); hi = np.full(len(P), float(hi))
        for _ in range(n): m = (lo + hi) / 2; Q = P + D * m[:, None]; i = s(Q[:, 0], Q[:, 1], Q[:, 2]) < 0; lo = np.where(i, m, lo); hi = np.where(i, hi, m)
        return P + D * ((lo + hi) / 2)[:, None]

# ------------------------------------------------------------------ a lot of shapes, all wearing one picture
class Kit:
    def __init__(s, id, tex): s.id, s.tex, s.isl, s.glass, s.stuff, s.thin = id, tex, [], [], dict(STUFF), 1.0; s.part = ''; s.moves = {}      # (part: what's being made just now, if it's something that opens or turns; moves: how each of those does)
    def add(s, V, Q, F, m, N=None, k=1., two=True, copies=None, paint=None, smooth=35, far=True, name='', page=0, part=None):
        """V: its points. Q: the same points laid flat, in metres (its place on the picture). F: triangles. two: and the same again on the other side of the car. copies: [(3 x 3 turn, where to), ...]: it, again and again, all wearing the one bit of picture. far: is it still there from a way off"""
        V = np.asarray(V, float); F = np.asarray(F, int).reshape(-1, 3); Q = np.asarray(Q, float)
        if N is None: V, Q, F, N = normals(V, Q, F, smooth)
        s.isl.append(dict(V=V, Q=Q, F=F, N=np.asarray(N, float), m=m, k=k * s.stuff[m][3], two=two, copies=copies or [(np.eye(3), np.zeros(3))], paint=paint or [], far=far, name=name, part=s.part if part is None else part)); return s.isl[-1]
    def pane(s, V, F, col, a, N=None, two=True, far=True, smooth=60, part=''):
        V = np.asarray(V, float); F = np.asarray(F, int).reshape(-1, 3)
        if N is None: V, _, F, N = normals(V, V[:, :2], F, smooth)
        s.glass.append(dict(V=V, N=np.asarray(N, float), F=F, c=np.r_[lin(srgb(col)), a], two=two, far=far, part=part))
    def many(s, L, m, **o):
        """a shape in several flat pieces (what the makers below give): their slopes worked out all together, so it's smooth across the joins"""
        n = 0; VV, FF, QQ, II = [], [], [], []
        for i, (V, Q, F) in enumerate(L): VV.append(V); QQ.append(Q); FF.append(np.asarray(F, int).reshape(-1, 3) + n); II.append(np.full(len(FF[-1]), i)); n += len(V)
        V, F, Q, I = np.concatenate(VV), np.concatenate(FF), np.concatenate(QQ), np.concatenate(II); sm = o.pop('smooth', 35); K = corner(V, F, sm); out = []
        for i in range(len(L)):
            f = F[I == i]
            if not len(f): continue
            c = f.ravel(); W = np.c_[V[c], K[I == i].reshape(-1, 3), Q[c]]; u, idx = np.unique(np.round(W, 6), axis=0, return_inverse=True); out.append(s.add(u[:, :3], u[:, 6:], idx.reshape(-1, 3), m[i] if isinstance(m, (list, tuple)) else m, N=u[:, 3:6], **o))
        return out


# ------------------------------------------------------------------ the car: its panels and its bits
class Auto(Kit):
    def __init__(s, id, sp, solid, oblong, tex=1024):
        """oblong: (half-width, half-length, corners) of the rounded box the WALL is measured round"""
        Kit.__init__(s, id, tex); s.sp, s.f = sp, solid; s.SA, s.SL, s.SR = oblong; s.S1 = s.SA - s.SR; s.S2 = s.S1 + s.SR * math.pi / 2; s.S3 = s.S2 + 2 * (s.SL - s.SR); s.S4 = s.S3 + s.SR * math.pi / 2; s.SM = s.S4 + s.S1
        s.press = []; s.press_top = []; s.ceil = None; s.turns = []; s.tree = None; s.guides = dict(wall=[], top=[]); s.deco = dict(wall=[], top=[]); s.cuts = []; s.todo = []; s.leaves = []; s.grime = (.42, .30)
        g = np.arange(0, s.SM + .005, .01); z = np.arange(.10, 1.75, .02); S_, Z_ = np.meshgrid(g, z, indexing='ij'); P = s.wall(np.stack([S_.ravel(), Z_.ravel()], 1), bare=True)[0].reshape(len(g), len(z), 3); s.G = (g, z, P)
    def ring(s, q):
        """round the oblong: the spot, and which way's out"""
        q = np.asarray(q, float); L = s.SL - s.SR; a = (q - s.S1) / s.SR; b = (q - s.S3) / s.SR; x = np.select([q < s.S1, q < s.S2, q < s.S3, q < s.S4], [q, s.S1 + s.SR * np.sin(a), s.SA + 0 * q, s.S1 + s.SR * np.cos(b)], s.SM - q); y = np.select([q < s.S1, q < s.S2, q < s.S3, q < s.S4], [-s.SL + 0 * q, -L - s.SR * np.cos(a), q - s.S2 - L, L + s.SR * np.sin(b)], s.SL)
        dx = np.select([q < s.S1, q < s.S2, q < s.S3, q < s.S4], [0 * q, np.sin(a), 1 + 0 * q, np.cos(b)], 0); dy = np.select([q < s.S1, q < s.S2, q < s.S3, q < s.S4], [-1 + 0 * q, -np.cos(a), 0 * q, np.sin(b)], 1); return x, y, dx, dy
    def wall(s, Q, off=0, bare=False, nor=True):
        """(s, z) on the wall -> the spot on the skin (off: that far out from it), and which way it faces there"""
        Q = np.asarray(Q, float).reshape(-1, 2); x, y, dx, dy = s.ring(Q[:, 0]); O = np.stack([x, y, Q[:, 1]], 1); D = np.stack([dx, dy, 0 * dx], 1); P = s.f.cast(O, D, -.75, .30)
        if bare: return P, None
        return s._press(P, Q, s.press, s.wall, off, nor)
    def top(s, Q, off=0, bare=False, nor=True):
        Q = np.asarray(Q, float).reshape(-1, 2); O = np.stack([Q[:, 0], Q[:, 1], 0 * Q[:, 0]], 1); D = np.tile([0., 0, 1], (len(Q), 1)); P = s.f.cast(O, D, .35, 1.75)
        if s.tree is not None: d, i = s.tree.query(Q, distance_upper_bound=2e-5); ok = np.isfinite(d); P[ok] = s.rim[i[ok]]      # (along the seam: the wall's very own spots, so there's never a crack)
        if bare: return P, None
        return s._press(P, Q, s.press_top, s.top, off, nor)
    def _press(s, P, Q, L, me, off, nor):
        N = s.f.slope(P)
        if L:      # (hollows and swellings pressed into the skin: the slope's worked out again from the pressed one)
            h = sum(f(Q) for f in L); R = P + N * h[:, None]
            if nor:
                e = .002; T = []
                for d in ((e, 0), (0, e)):
                    q = [me(Q + np.array(d) * k, bare=True)[0] for k in (1, -1)]; hh = [sum(f(Q + np.array(d) * k) for f in L) for k in (1, -1)]; nn = [s.f.slope(p) for p in q]; T.append((q[0] + nn[0] * hh[0][:, None]) - (q[1] + nn[1] * hh[1][:, None]))
                M = np.cross(T[0], T[1]); M = nz(np.where((M * N).sum(1, keepdims=True) < 0, -M, M)); M = np.where(np.linalg.norm(np.cross(T[0], T[1]), axis=1, keepdims=True) > 1e-9, M, N); M[Q[:, 0] < 1e-6, 0] = 0; N = nz(M)
            P = R
        return P + N * off, N
    def at(s, how, a, z=None):
        """a spot as you see it from the front ('f': x, z), the side ('s': y, z) or the back ('b': x, z) -> (s, z) on the wall. Lists of points too"""
        A = np.asarray(a, float); one = z is not None; A = np.array([[a, z]], float) if one else A.reshape(-1, 2); g, zz, P = s.G; k = np.clip((A[:, 1] - zz[0]) / .02, 0, len(zz) - 1.001); j = k.astype(int); t = k - j; o = np.empty(len(A)); half = len(g) // 2
        for i in range(len(A)):
            C = P[:, j[i]] * (1 - t[i]) + P[:, j[i] + 1] * t[i]
            if how == 's': r = slice(np.searchsorted(g, s.S1 + s.SR * .15), np.searchsorted(g, s.S4 - s.SR * .15)); o[i] = np.interp(A[i, 0], C[r, 1], g[r])
            elif how == 'f': r = slice(0, half); m = np.maximum.accumulate(C[r, 0]); o[i] = np.interp(A[i, 0], m + np.arange(half) * 1e-9, g[r])
            else: m = np.maximum.accumulate(C[half:, 0][::-1]); o[i] = np.interp(A[i, 0], m + np.arange(len(m)) * 1e-9, g[half:][::-1])
        q = np.stack([o, A[:, 1]], 1); return q[0] if one else q
    def on(s, *L): return np.concatenate([s.at(L[i], L[i + 1]) for i in range(0, len(L), 2)])      # (an outline made of runs, each seen from its own side: on('f', [...], 's', [...]))
    def seam(s, S_):
        """where the wall stops and the top starts, all along: the height, at each s"""
        x, y, dx, dy = s.ring(S_); O = np.stack([x, y, 0 * x], 1); D = np.stack([dx, dy, 0 * x], 1); lo, hi = np.full(len(S_), .55), np.full(len(S_), 1.72); f = s.f
        def gap(z):
            Q = np.stack([x, y, z], 1); a, b = np.full(len(z), -.75), np.full(len(z), .30)
            for _ in range(26): m = (a + b) / 2; q = Q + D * m[:, None]; i = f.side(np.abs(q[:, 0]), q[:, 1], q[:, 2]) < 0; a = np.where(i, m, a); b = np.where(i, b, m)
            q = Q + D * a[:, None]; return z - f.T(np.abs(q[:, 0]), q[:, 1])
        for _ in range(26): m = (lo + hi) / 2; i = gap(m) < 0; lo = np.where(i, m, lo); hi = np.where(i, hi, m)
        z = (lo + hi) / 2; z = np.minimum(z, s.ceil(S_)) if s.ceil else z; P = s.f.cast(np.stack([x, y, z], 1), D, -.75, .30); return z, P

    # -------------------------------------------------------------- the whole skin, before anything's cut out of it
    def skin(s, floor, step_=.07):
        """the wall's outline (floor: its bottom edge, height by s) and the top's, with the very same points along the seam between them"""
        g = np.arange(0, s.SM + .001, .004); g = np.append(g[g < s.SM - .002], s.SM); z, P = s.seam(g); L = np.r_[0, np.cumsum(np.maximum(np.linalg.norm(np.diff(P, axis=0), axis=1), np.hypot(np.diff(g), np.diff(z))))]; n = int(math.ceil(L[-1] / (step_ * s.thin))); k = np.linspace(0, L[-1], n + 1)
        a = np.stack([np.interp(k, L, g), np.interp(k, L, z)], 1); x, y, dx, dy = s.ring(a[:, 0]); p = s.f.cast(np.stack([x, y, a[:, 1]], 1), np.stack([dx, dy, 0 * x], 1), -.75, .30); b = p[:, :2].copy(); b[0, 0] = b[-1, 0] = 0; e = np.unique(np.r_[0, np.arange(.05, s.SM, .08), s.SM]); low = np.stack([e, ns(floor)(e) if not callable(floor) else floor(e)], 1)
        p[0, 0] = p[-1, 0] = 0; s.edge_, s.rim = a, p; s.tree = cKDTree(b); s.WALL = Polygon(np.concatenate([low, a[::-1]])).buffer(0); s.TOP = Polygon(b).buffer(0)
        for r in s.turns:      # (rows of points beside the seam, where the bodywork turns over the edge: (from s, to s, how far off))
            i = (a[:, 0] >= r[0]) & (a[:, 0] <= r[1]); q = LineString(a[i]); s.guides['wall'].append(a[i] - (0, r[2])); n_ = nz(np.gradient(b, axis=0)); m_ = np.stack([-n_[:, 1], n_[:, 0]], 1); c = b.copy(); c = c + m_ * r[2]; s.guides['top'].append(c[i & (c[:, 0] > .02)])
        return s.WALL, s.TOP

    # -------------------------------------------------------------- panels
    def sheet(s, G, m, how='wall', off=0, d=.12, rows=(), cols=(), edge=.05, lift=None, glass=None, paint=(), two=True, k=1., far=True, name='', deco=True, flip=False, side=0, guide=True):
        """a panel: the outline G (on the wall or the top), laid with triangles about d across (or one d for each piece it's cut in; cols, rows: lines of its net), wearing m. side: only on the left (1) or the right (-1) of the car. glass=(colour, how solid). lift: some other way of standing it up (points on the flat -> points, slopes)"""
        o = dict(m=m, how=how, off=off, d=d, rows=rows, cols=cols, edge=edge, lift=lift, glass=glass, paint=(list(s.deco[how]) if deco and not lift else []) + list(paint), two=two, k=k, far=far, name=name, flip=flip, side=side, guide=guide)
        if lift: return s._sheet(G, **o)
        s.todo.append((G, o))      # (laid at the end, when it's known what opens: a panel's cut in two along the edge of a door)
    def _sheet(s, G, m, how, off, d, rows, cols, edge, lift, glass, paint, two, k, far, name, flip, side, guide):
        up = lift or (lambda q: getattr(s, how)(q, off)); out = []; two = two and not side; C = [(np.diag([-1., 1, 1]), np.zeros(3))] if side < 0 else None; gd = s.guides[how] if guide and not lift else ()
        L = polys(poly(G))
        if how == 'wall' and s.cuts and not lift: e = [-1, *sorted(s.cuts), 99]; L = [q for g in L for a, b in zip(e[:-1], e[1:]) for q in polys(g.intersection(sbox(a, -1, b, 9)))]
        P_ = []
        for g in L:
            for lf in () if lift else s.leaves:
                if lf.get(how) is not None: P_ += [(q, lf['name']) for q in polys(g.intersection(lf[how]))]; g = g.difference(lf[how])
            P_ += [(q, s.part) for q in polys(g)]
        for g, part in P_:
            if g.area < 2e-6: continue
            Q, F = net(g, (d if np.isscalar(d) else d[int(np.searchsorted(sorted(s.cuts), g.centroid.x))]) * s.thin, cols, rows, edge * s.thin, gd); V, N = up(Q); a = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); bad = (a * N[F[:, 0]]).sum(1) < 0; F[bad] = F[bad][:, ::-1]
            if flip: F = F[:, ::-1]; N = -N
            if glass: s.pane(V, F, *glass, N=N, two=two, far=far, part=part)
            else: out.append(s.add(V, Q, F, m, N=N, k=k, two=two, copies=C, paint=paint, far=far, name=name, part=part)); (s.glass if glass else s.isl)[-1]['sheet'] = True
        return out
    def loop(s, G, how='wall', off=0, edge=.05):
        """an outline's edge, stood on the skin: [(points, slopes), ...]"""
        return [getattr(s, how)(dense(np.array(g.exterior.coords)[:-1], edge * s.thin, True), off) for g in polys(poly(G))]
    def lip(s, G, m, a, b, how='wall', edge=.05, k=.6, inn=0, way=None, two=True, far=True, smooth=35):
        """a band round an outline's edge, from a out of the skin to b out of it (minus: in): the thickness of a panel, the side of a hole. inn: drawn in by so much at the b end; way: straight along a direction instead"""
        for g in polys(poly(G)):
            Q = dense(np.array(g.exterior.coords)[:-1], edge * s.thin, True); P, N = getattr(s, how)(Q, 0); A = P + N * a; R = Q
            if inn: h = polys(g.buffer(-inn, join_style=2)); R = near(Q, h[0]) if h else Q; P2, N2 = getattr(s, how)(R, 0)
            else: P2, N2 = P, N
            B = P2 + (np.asarray(way)[None] * (a - b) if way is not None else N2 * b); L = loft([A, B], True); V, q, F = L[0]; F = F[~(np.abs(V[F][:, :, 0]) < .0125).all(1)]; s.many([(V, q, F)], m, two=two, k=k, far=far, smooth=smooth)      # (none down the middle of the car, where a hole goes on into its other half)
    def bead(s, L, m, prof, how='wall', close=False, two=True, k=.8, smooth=40, edge=.05, far=True, off=0, caps=True):
        """something run along a line on the skin (a trim, a seal, a rail): prof: its section, [(across, out), ...]"""
        L = dense(L, edge * s.thin, close); P, N = getattr(s, how)(L, off); T = np.roll(P, -1, 0) - np.roll(P, 1, 0)
        if not close: T[0] = P[1] - P[0]; T[-1] = P[-1] - P[-2]
        T = nz(T); X = nz(np.cross(T, N)); R = [P + X * a + N * b for a, b in prof]; return s.many(loft(R, close, across=True), m, two=two, k=k, smooth=smooth, far=far)
    # -------------------------------------------------------------- what opens
    def doors_(s, frame=.016, a=62):
        """the four doors: cut along their own shut lines (s.doors: the front door's front edge, the line between them, the back door's back edge) and round over the windows. frame: how far round the glass the door goes (nought: the glass alone goes with it, and the frame stays)"""
        y0 = s.S2 + s.SL - s.SR; L = [curve(q, 6) for q in s.doors]; D = s.DLO.buffer(frame) if frame else s.DLO; t = D.bounds[3] + .05; m = [np.array([(q[0][0], q[0][1])]) for q in L]; mid = np.concatenate([[(m[1][0, 0] + (s.lean if hasattr(s, 'lean') else -.055), t)], L[1]]); b = lambda i, j: min(L[i][-1][1], L[j][-1][1])
        for nm, i, j in (('doorF', 0, 1), ('doorR', 1, 2)):
            A, B = L[i], L[j]; low = Polygon(np.concatenate([A, B[::-1]])).buffer(0); side = Polygon(np.concatenate([[(m[1][0, 0] - 3, t)], mid, [(m[1][0, 0] - 3, mid[-1][1])]]) if i == 0 else np.concatenate([[(m[1][0, 0] + 3, t)], mid, [(m[1][0, 0] + 3, mid[-1][1])]])).buffer(0)
            G = low.union(D.intersection(side)).buffer(.004).buffer(-.004); G = max(polys(G), key=lambda g: g.area); G = Polygon(G.exterior).simplify(.0008)
            e = A[len(A) // 2]; P, N = s.wall([e]); belt = A[0][1]; s.leaves.append(dict(name=nm, wall=G, test=lambda P, G=G if frame else G.buffer(-.0035): (P[:, 0] > .60) & within(np.c_[P[:, 1] + y0, P[:, 2]], G)))
            s.moves[nm] = dict(at=(P[0, 0] - .030, P[0, 1] + .012, e[1]), ax=(0, 0, -1), to=a, two=True)
            for part, m_, deep_, inn in ((nm, 'paint', .085, .020), ('', 'paint', .125, -.004)):      # (the door's own edge; and the edge of the hole it leaves)
                Q = dense(np.array(G.exterior.coords)[:-1], .10, True); Pa, Na = s.wall(Q, -.003); k = np.where(Q[:, 1] > belt + .02, .022 if part else .034, deep_)[:, None]; R = near(Q, polys(G.buffer(-inn))[0]); Pb, Nb = s.wall(R); s.many(loft([Pa, Pb - Nb * k], True), m_, k=.45, far=False, smooth=40, part=part, name='' if part else 'stays')
    def turned_in(s, G, how, m, deep_, inn, part, name='', k=.4):
        """the edge of a lid, or of the hole under it, turned in: none down the middle of the car, nor along the seam where the wall and the top are the one panel"""
        for g in polys(G):
            Q = dense(np.array(g.exterior.coords)[:-1], .10, True); up = getattr(s, how); P, N = up(Q, -.003); slim = g.area / g.length < .012; T_ = nz(np.roll(Q, -1, 0) - np.roll(Q, 1, 0)); R = Q + np.stack([-T_[:, 1], T_[:, 0]], 1) * (0 if slim else inn) * (1 if g.exterior.is_ccw else -1); R[:, 0] = np.maximum(R[:, 0], 0); dp = deep_ * (.4 if slim else 1); Pb, Nb = up(R); W = Pb - Nb * dp; n = len(Q); j = (np.arange(n) + 1) % n; mid = (Q + Q[j]) / 2
            no = (P[:, 0] < .02) & (P[j, 0] < .02); no |= (mid[:, 1] > s.seam(mid[:, 0])[0] - .012) if how == 'wall' else np.array([s.TOP.exterior.distance(Point(q)) < .012 and q[0] > .02 for q in mid]); i = np.arange(n)[~no]; j = j[~no]
            if not len(i): continue
            u = np.r_[0, np.cumsum(np.linalg.norm(P[(np.arange(n) + 1) % n] - P, axis=1))]; V, Z, F = [], [], []
            for a, b in zip(i, j): c = len(V); V += [P[a], P[b], W[b], W[a]]; Z += [(u[a], 0), (u[a + 1], 0), (u[a + 1], deep_), (u[a], deep_)]; F += [(c, c + 1, c + 2), (c, c + 2, c + 3)]
            s.many([(np.array(V), np.array(Z), np.array(F))], m, k=k, far=False, smooth=40, part=part, name=name)
    def boot_(s, L, at, ax, to, top=None, back=1.5, over=None):
        """the boot: L: its edge as you see it from behind, from the middle of the bottom, out and up, to the middle of the top. top: the part of it that's on the roof's side of the seam (a liftback's window). over: (y, z) past which whatever's on the roof is the lid's too (its spoiler)"""
        E = s.SM + .01; L = np.array(L, float); B = Polygon(np.concatenate([[(-1, L[0][1])], L, [(-1, L[-1][1])]])).buffer(0); W = Polygon(np.concatenate([[(E, L[0][1])], s.at('b', dense(L[1:-1], .05)), [(E, L[-1][1])]])).buffer(0); W = unary_union([W, sbox(s.at('b', *L[-2])[0], L[-2][1] - .03, E, 9)]).intersection(s.WALL).buffer(.003).buffer(-.003); W = max(polys(W), key=lambda g: g.area); t = Polygon(top).buffer(0) if top is not None else None; T2 = t.buffer(-.004) if t is not None else None
        def test(P): q = np.c_[np.abs(P[:, 0]), P[:, 2]]; o = (P[:, 1] > back) & within(q, B) & (P[:, 0] > -2); o = o | ((P[:, 1] > over[0]) & (P[:, 2] > over[1])) if over else o; return o | (within(np.c_[np.abs(P[:, 0]), P[:, 1]], T2) & (P[:, 2] > s.f.T(np.abs(P[:, 0]), P[:, 1]) - .04)) if T2 is not None else o
        s.lid('boot', W, t, test, at, ax, to)
    def bonnet_(s, side, yc, front, at, to=48, lamps=()):
        """the bonnet: side: its edge on the top, from the screen forward; yc: how far back it goes, by x; front: its edge on the wall, from the middle out: [(s, z), ...]"""
        X = np.linspace(-.01, side[0][0] - .02, 8); t = Polygon(np.concatenate([np.c_[X, yc(X) - .050], side, [(side[-1][0], -3), (-.01, -3)]])).buffer(0); f = np.array(front, float); W = Polygon(np.concatenate([[(-.01, f[0][1])], f, [(f[-1][0], 1.4), (-.01, 1.4)]])).buffer(0)
        for g in lamps: W = W.difference(g.buffer(.003))
        W = max(polys(W.intersection(s.WALL)), key=lambda g: g.area, default=None); T2 = t.buffer(-.004); s.lid('bonnet', W, t, lambda P: within(np.c_[np.abs(P[:, 0]), P[:, 1]], T2) & (P[:, 2] > s.f.T(np.abs(P[:, 0]), P[:, 1]) - .02) & (P[:, 1] < -1), at, (-1, 0, 0), to)
    def lid(s, name, W, t, test, at, ax, to):
        s.leaves.append(dict(name=name, wall=unary_union([W, sbox(s.SM, W.bounds[1], s.SM + .2, W.bounds[3])]) if name == 'boot' else W, top=t, test=test)); s.moves[name] = dict(at=at, ax=ax, to=to, two=False)
        for how, G, C in (('wall', W, s.WALL), ('top', t, s.TOP)):
            if G is None: continue
            G = unary_union([q for q in polys(G.intersection(C)) if q.area / q.length > .012]); s.turned_in(G, how, 'paint', .024, .012, name); s.turned_in(G, how, 'paint', .045, -.002, '', 'stays')
    def put(s, sz, at, m, bev=.004, two=False, M=None, k=.5, **o): return s.many(boxy(sz, bev, M, at), m, two=two, k=k, far=False, smooth=30, name='stays', **o)
    def engine(s, yf, yb, hw=.66, cover=(.58, .42), badge='satinchrome', turbo=True):
        """what's under the bonnet: a dark pit, the engine under its cover, the battery, the bottles, the air box and its pipe, the tops of the springs. yf, yb: from the front to the bulkhead"""
        z = lambda y, x=0.: float(s.f.T(np.array([x]), np.array([y]))[0]); y = lambda t: yf + (yb - yf) * t; s.stuff.update(bay=('#17181a', .22, 0, .4), cover=('#141517', .55, 0, .8), bottle=('#d9dcd6', .5, 0, .6), coolant=('#c9d6c4', .6, 0, .6), blue=('#1f62c9', .7, 0, .5), gold=('#c39a2b', .8, 0, .5), leaf=('#1c6b34', .5, 0, .5), carpet=('#1a1b1d', .04, 0, .45), kraft=('#a37a4c', .15, 0, .6), cloth=('#7c2430', .08, 0, .6), cream=('#e2d9c4', .15, 0, .6)); zt = lambda t, x=0.: z(y(t), x) - .06
        A = np.array([(0, yf, zt(0)), (hw * .8, yf, zt(0, hw * .8)), (hw, y(.15), zt(.15, hw)), (hw, yb, zt(1, hw)), (0, yb, zt(1))]); B = A * (.93, 1, 0) + (0, 0, .50); s.many(loft([A, B], False), 'bay', k=.4, far=False, smooth=20, name='stays'); s.add(B, B[:, :2], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], 'bay', k=.3, far=False, name='stays')
        s.put((hw * 1.7, .075, .030), (0, y(.045), zt(.04) - .015), 'satin'); s.put((.10, .05, .02), (0, y(.05), zt(.04) + .004), 'steel'); s.put((hw * 1.86, .10, .05), (0, y(.95), zt(.95) - .045), 'satin')      # (the panel it catches on; the bulkhead's lip)
        c = np.array([0., y(.46), zt(.46) - .055]); s.put((*cover, .085), c, 'cover', .018, k=.9); [s.put((cover[0] * .80, .016, .012), c + (0, d, .044), 'satin', .003) for d in (-.13, -.06, .06, .13)]; s.put((.15, .034, .008), c + (0, 0, .046), badge, .002)
        s.put((.175, .245, .165), (-hw + .15, y(.72), zt(.72, hw) - .115), 'satin', .008); s.put((.17, .24, .02), (-hw + .15, y(.72), zt(.72, hw) - .026), 'cover', .004)      # (the battery, its two ends)
        for d, m in ((-.085, 'red'), (.085, 'steel')): s.many(lathe([(.012, .022), (.014, 0)], 8, None, (-hw + .15, y(.72) + d, zt(.72, hw) - .016)), m, two=False, k=.5, far=False, smooth=30, name='stays')
        s.put((.16, .20, .14), (hw - .14, y(.70), zt(.70, hw) - .10), 'coolant', .03); s.many(lathe([(.001, .030), (.026, .028), (.028, 0)], 12, None, (hw - .14, y(.70), zt(.70, hw) - .034)), 'satin', two=False, k=.5, far=False, smooth=40, name='stays')
        s.many(lathe([(.001, .026), (.026, .024), (.028, 0), (.028, -.10)], 12, None, (hw - .10, y(.22), zt(.22, hw) - .05)), ['blue'], two=False, k=.5, far=False, smooth=40, name='stays'); s.put((.30, .26, .13), (-hw + .24, y(.24), zt(.24, hw) - .10), 'satin', .02)      # (the washers' blue cap; the air box)
        if turbo: P = np.array([(-hw + .30, y(.30), zt(.3) - .06), (-.20, y(.20), zt(.2) - .055), (.06, y(.18), zt(.18) - .055), (.24, y(.26), zt(.26) - .065)]); s.many(tube(P, [.036] * 4, 8), 'rubber', two=False, k=.5, far=False, smooth=60, name='stays')
        s.many(lathe([(.012, .030), (.030, .026), (.062, .010), (.070, 0), (.070, -.05)], 14, None, (hw - .115, y(.52), zt(.52, hw) - .045)), 'satin', k=.5, far=False, smooth=35, name='stays')
    def load(s, yb, yr, hw, floor, sill, L):
        """the boot: its floor and the sides under the trim, the sill you lift things over, and what's in it: L = [(what, x, y, turned), ...]"""
        A = np.array([(0, yb, floor), (hw, yb, floor), (hw, yr, floor), (0, yr, floor)]); s.add(A, A[:, :2], [(0, 1, 2), (0, 2, 3)], 'carpet', k=.6, far=False, name='stays'); s.many(loft([A[1:3] + (0, 0, .30), A[1:3]], False), 'carpet', k=.4, far=False, name='stays'); s.many(loft([A[2:4] + (0, .02, sill - floor), A[2:4]], False), 'satin', k=.4, far=False, name='stays'); s.put((hw * 1.96, .07, .016), (0, yr + .045, sill), 'satin', .004)
        for w, x, y, a in L:
            M = turn(rz=a); at = np.array([x, y, floor]); p = lambda sz, d, m, b=.004: s.put(sz, at + M @ np.array(d, float), m, b, M=M, k=.6)
            if w in ('red', 'leaf', 'gold', 'blue', 'cream'): z = dict(red=(.30, .24, .16), leaf=(.22, .22, .22), gold=(.26, .18, .10), blue=(.20, .16, .13), cream=(.34, .26, .09))[w]; r = 'gold' if w != 'gold' else 'red'; p(z, (0, 0, z[2] / 2), w); p((.022, z[1] + .004, z[2] + .004), (0, 0, z[2] / 2), r, .001); p((z[0] + .004, .022, z[2] + .004), (0, 0, z[2] / 2), r, .001); [p((.075, .030, .026), (d, 0, z[2] + .012), r, .008) for d in (-.036, .036)]      # (a present, its ribbon and bow)
            elif w == 'box': p((.36, .28, .24), (0, 0, .12), 'kraft', .003); p((.36, .05, .002), (0, 0, .2415), 'cream', 0)
            elif w == 'rug': [p((.40, .30, .035), (0, 0, .018 + i * .036), m, .014) for i, m in enumerate(('cloth', 'cream', 'cloth'))]
            elif w == 'bag': s.many(loft([np.array([(-.17, -.09), (.17, -.09), (.17, .09), (-.17, .09)]) @ np.diag([k, k]) @ M[:2, :2].T @ np.array([[1, 0, 0], [0, 1, 0]]) + at + (0, 0, h) for k, h in ((.92, 0), (1, .16), (1.04, .27))][::-1], True), 'leaf', two=False, k=.6, far=False, smooth=20, name='stays'); p((.13, .10, .22), (-.07, 0, .14), 'cream', .01); p((.12, .09, .25), (.07, .01, .15), 'red', .01)
            elif w == 'tools': p((.42, .20, .15), (0, 0, .075), 'red', .012); p((.42, .20, .012), (0, 0, .154), 'satin', .003); p((.16, .025, .025), (0, 0, .180), 'satin', .006)
    def settle(s):
        """what's to open's known: everything's laid, and whatever's on a door goes with it"""
        for G, o in s.todo: s._sheet(G, **o)
        s.todo = []
        if not s.leaves: return
        for L in (s.isl, s.glass):
            for I in list(L):
                if I['part'] or I['m' if 'm' in I else 'part'] in ('under', 'brake') or I.get('name') == 'stays': continue
                if len(I.get('copies') or [1]) > 1: continue
                M = np.asarray((I.get('copies') or [(np.eye(3), 0)])[0][0]); c = I['V'][I['F']].mean(1) * ((-1, 1, 1) if np.linalg.det(M) < 0 else (1, 1, 1)); lab = np.full(len(c), -1)
                if I.get('sheet'): continue
                for j, lf in enumerate(s.leaves): t = lf['test'](c) & (lab < 0); lab[t] = j
                if (lab < 0).all(): continue
                if not I['two']: j = np.bincount(lab + 1).argmax() - 1; lab[:] = j      # (something in the middle of the car, a spoiler, a badge, goes all together)
                if (lab < 0).all(): continue
                for j in np.unique(lab):
                    if (lab == j).all(): I['part'] = s.leaves[j]['name']; break
                    J = dict(I); u, i = np.unique(I['F'][lab == j], return_inverse=True); J.update(V=I['V'][u], N=I['N'][u], F=i.reshape(-1, 3), part='' if j < 0 else s.leaves[j]['name']); 
                    if 'Q' in I: J['Q'] = I['Q'][u]
                    L.append(J)
                else: L[:] = [q for q in L if q is not I]
    def cut(s, *C): s.cuts += list(C)      # (where the wall's laid out in separate pieces on the picture: at these s)

# ------------------------------------------------------------------ what every car has
def svg(name, w, h, body):
    """a label, a badge, a plate: drawn from SVG by a browser (base.py's way), kept once it's drawn"""
    f = os.path.join(WORK, 'lab', f'{name}_{hashlib.sha1((body + str((w, h))).encode()).hexdigest()[:10]}.png')
    if not os.path.exists(f): css = os.path.join(WORK, 'fonts/fonts.css'); j = f + '.json'; json.dump([dict(out=f, w=w, h=h, svg=body, css=open(css).read() if os.path.exists(css) else '')], open(j, 'w')); env = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()); subprocess.run(['node', os.path.join(HERE, 'svg.cjs'), j], check=True, env=env); os.unlink(j)
    return f
CW = dict(N='M7 79V2L43 77V0', A='M5.5 79L20 6H30L44.5 79M11 57H39', K='M7 79V0M44 -1L10 45M19 34L44 80', R='M7 79V7H28Q43 7 43 22.5Q43 38 28 38H7M25 38L42 79', E='M44 7H7V72H44M7 39H38', J='M43 0V55Q43 72 25 72Q7 72 7 52', I='M25 79V0', M='M7 79V3L25 44L43 3V79', Y='M5 -1L25 42L45 -1M25 40V79', P='M7 79V7H28Q43 7 43 23Q43 39 28 39H7', U='M7 0V55Q7 72 25 72Q43 72 43 55V0', L='M7 0V72H43')      # (the letters of a British number plate: 79 mm high, a 14 mm line)
def plate(K, name, y, z, back=False, tilt=0, frame=.008):
    """a number plate in its holder: white in front, yellow behind; UK on a blue band at its left"""
    W = [{'I': 22}.get(c, 50) for c in name]; x = 285 - (sum(W) + 11 * (len(W) - 1)) / 2; g = ''
    for c, w in zip(name, W): g += f'<path transform="translate({x - (50 - w) / 2} 16)" d="{CW[c]}" fill="none" stroke="#0b0b0b" stroke-width="{13 if c in "MN" else 14}" stroke-linejoin="miter" stroke-miterlimit="3"/>'; x += w + 11
    f = svg(f'plate_{name}_{int(back)}', 1040, 222, f'<g transform="scale(2)"><rect width="520" height="111" fill="{"#f3c313" if back else "#f1f1ec"}"/><rect width="44" height="111" fill="#123a8c"/><text x="22" y="92" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="24" fill="#fff">UK</text><g transform="translate(22 38)"><rect x="-15" y="-10" width="30" height="20" fill="#1d2f7a"/><path d="M-15 -10L15 10M15 -10L-15 10" stroke="#fff" stroke-width="4.4"/><path d="M-15 -10L15 10M15 -10L-15 10" stroke="#c8102e" stroke-width="1.6"/><path d="M0 -10V10M-15 0H15" stroke="#fff" stroke-width="7"/><path d="M0 -10V10M-15 0H15" stroke="#c8102e" stroke-width="4"/></g>{g}<rect x="1.5" y="1.5" width="517" height="108" rx="5" fill="none" stroke="#222" stroke-width="2.2"/></g>')
    M = (BACK if back else FRONT) @ turn(rx=tilt); n = M[:, 2]; o = np.array([0., y, z]); w, h = .26, .0555
    K.many(slab([(-w - frame, -h - frame), (w + frame, -h - frame), (w + frame, h + frame), (-w - frame, h + frame)], .022, M, o - n * .004), 'satin', two=False, k=.6, far=False)
    V, Q, F = slab([(-w, -h), (w, -h), (w, h), (-w, h)], .01, M, o)[1]; K.add(V, Q, F, 'white', two=False, k=2.6, paint=[picture(f, 0, 0, 2 * w, 2 * h, g=.6, m=0)])
def disc(K, f, at, M, r, dome=.12, seg=20, k=3., rim='chrome', thick=.006, metal=None, squash=1., two=False, copies=None, rings=2):
    """a round badge: a picture on a shallow dome, with an edge to it"""
    a = np.arange(seg) / seg * 2 * np.pi; R = [np.stack([r * q * np.cos(a), r * squash * q * np.sin(a), 0 * a + thick + dome * r * (1 - q * q)], 1) for q in np.linspace(1, 0, rings + 1)[:-1]]; V = np.concatenate([*R, [[0, 0, thick + dome * r]]]); F = []
    for i in range(rings - 1): F += [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg) for j in range(seg)] + [(i * seg + j, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for j in range(seg)]
    F += [((rings - 1) * seg + j, (rings - 1) * seg + (j + 1) % seg, len(V) - 1) for j in range(seg)]; W = V @ M.T + np.asarray(at); K.add(W, V[:, :2], F, 'chrome', two=two, copies=copies, k=k, smooth=80, paint=[picture(f, 0, 0, 2 * r, 2 * r * squash, g=.95, metal=metal or (lambda c, a: 0))])
    K.many(loft([np.c_[R[0][:, :2], 0 * a - .004] @ M.T + at, R[0] @ M.T + at], True), rim, two=two, copies=copies, k=.4, far=False)
def wells(K, c, r, deep_=.32, zc=None, seg=15, low=.205):
    """the hollow over a wheel, dark: from its arch in, and the side of it in there, down to low. c: along the car; r: the arch's (or a function of the angle: the outline cut for it, by (s, z))"""
    zc = K.sp['wheel_r'] if zc is None else zc; a0 = -math.asin((zc - low) / r); a = np.linspace(a0, math.pi - a0, seg); P = np.stack([c + r * np.cos(a), zc + r * np.sin(a)], 1); A = K.wall(P + (K.S2 + K.SL - K.SR, 0), -.001)[0]; x1 = A[:, 0].min() - deep_; m = A.copy(); m[:, 0] -= .02; m[:, 1:] = np.c_[c, zc] + (P - (c, zc)) * 1.02; B = np.c_[0 * a + x1, P]; K.many(loft([A, m, B], False), 'under', k=1., smooth=50, far=False); W, F = fill2(P); K.add(np.c_[0 * W[:, 0] + x1, W], W, F, 'under', far=True)
def under(K, boxes):
    """its underneath: flat and dark"""
    for x0, x1, y0, y1, z0, z1 in boxes: K.add([(x0, y0, z0), (x1, y0, z0), (x1, y1, z1), (x0, y1, z1)], [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], [(0, 2, 1), (0, 3, 2)], 'under', k=.6)
def wiper(K, A, E, up=.0, r=.011, two=False, m='satin'):
    """a wiper lying on the glass: its arm from A (on the car) to the middle of its blade; the blade: from E[0] to E[1], each (x, y)"""
    g = lambda q, h=0: (lambda P, N: P + N * h)(*[z[0] for z in K.top([(abs(q[0]), q[1])])]) * (1 if q[0] >= 0 else -1, 1, 1); B = [np.array(E[0]) * (1 - t) + np.array(E[1]) * t for t in np.linspace(0, 1, 6)]; P = np.array([g(q, .012) for q in B]); K.many(tube(P, [.004, .008, .009, .009, .008, .004], 4, up=(0, -.5, 1), flat_=1.3), m, two=two, k=.7, far=False); mid = (np.array(E[0]) + np.array(E[1])) / 2; a = np.array(A)
    nm = f'wipe{sum(k.startswith("wipe") for k in K.moves)}'; [I.update(part=nm) for I in K.isl[-1:]]; q0 = len(K.isl); K.many(tube([g(a, up + .010), g(a + (mid - a) * .10, up + .026), g(a + (mid - a) * .55, .030), g(mid, .024)], [.015, .011, .009, .006], 5, up=(0, -.5, 1), flat_=.6), m, two=two, k=.7, far=False); [I.update(part=nm) for I in K.isl[q0:]]; t = math.radians(74); d = mid - a; v = np.array([d[0] * math.cos(t) + d[1] * math.sin(t), -d[0] * math.sin(t) + d[1] * math.cos(t)])      # (both lie the same way, so both go up the same way)
    P0, P1, P2 = g(a, .010), g(mid, .012), g(a + v, .012); n = nz(np.cross(P1 - P0, P2 - P0)); c = np.clip(nz(P1 - P0) @ nz(P2 - P0), -1, 1); K.moves[nm] = dict(at=P0, ax=n, to=math.degrees(math.acos(c)), two=False)
def mirror(K, at, half, deep_, body, foot, low=None, band=None, m2='black', swept=.30, seg=18, lift=0., taper=.18, square=.58, blunt=3.2):
    """a door mirror (the left one; and the same on the right): at = the middle of its glass (x, y, z), half = (half as wide, half as high), deep_ = how far it runs forward. low: what its bottom part's made of; band: the line of its indicator (what of, how high up it: -1..1, how thick)"""
    x0, y0, z0 = at; a = np.linspace(0, 2 * np.pi, seg, endpoint=False) + .001; cx, cz = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** square, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** square
    def ring(k, y, w=1.): X = cx * half[0] * k * w; Z = cz * half[1] * k * (1 - taper * cx * (cz > 0)); return np.stack([x0 + X - swept * (y0 - y) * .55 * (1 if True else 0), 0 * a + y - .22 * (X + half[0]) * -1 * .0 + (X / half[0]) * .018, z0 + Z + lift * (y0 - y) + .06 * X], 1)
    R = [ring(.90, y0 + .004), ring(.985, y0 + .006), ring(1.0, y0 - .006)] + [ring((1 - t ** blunt) ** .5, y0 - deep_ * t) for t in (.38, .65, .85, .96)]; tip = R[-1].mean(0) - (0, deep_ * .04, 0); L = loft(R, True); n = len(R[-1]); V = np.concatenate([R[-1], [tip]]); F = [(i, (i + 1) % n, n) for i in range(n)]; o = cz < -.45
    V0, Q0, F0 = L[0]; w = seg + 1; ang = (np.arange(w) % seg); lo = np.array([low is not None and cz[ang[f % w]].mean() < -.42 for f in F0]); parts = [(V0, Q0, F0[~lo])] + ([(V0, Q0, F0[lo])] if lo.any() else []) + [(V, V[:, [0, 2]], F)]; ms = [body] + ([low] if lo.any() else []) + [body]; K.many(parts, ms, smooth=60)
    q = ring(.90, y0 + .001); W, f = fill2(q[:, [0, 2]]); K.add(np.c_[W[:, 0], 0 * W[:, 0] + y0 - .004, W[:, 1]], W, f[:, ::-1], 'mirror', k=.6)
    if band:      # (its indicator: a thin line round the front of it)
        i = np.argsort(cx * 1.); z = band[1]; T = np.linspace(-.35, 1.0, 9); P = []
        for t_ in T: X = min(t_, .985); k = [np.interp(X, cx[(cz < 0)][np.argsort(cx[cz < 0])], r_[cz < 0][np.argsort(cx[cz < 0])][:, 1]) for r_ in R]; P.append(X)
        b = []
        for th in np.linspace(.10, 1.0, 9): y = y0 - deep_ * .92 * (1 - th ** 2.2); k = (1 - ((y0 - y) / deep_) ** blunt) ** .5; X = half[0] * k * (1 - abs(z) ** (1 / square)) ** square; b.append((x0 + X * 1.0 - swept * (y0 - y) * .55 + .0015, y + X / half[0] * .018 - .0015, z0 + half[1] * z * abs(z) ** 0 * k + .06 * X + lift * (y0 - y)))
        K.many(tube(b, band[2] / 2, 4, up=(0, 0, 1)), band[0], k=.7, smooth=30, far=False)
    f = np.array(foot, float); c = np.array([x0 - half[0] * .55, y0 - deep_ * .45, z0 - half[1] * .72]); K.many(loft([np.stack([f[0] + 0 * a, f[1] + np.cos(a) * f[3], f[2] + np.sin(a) * f[4]], 1)[::2], np.stack([(f[0] + c[0]) / 2 + 0 * a, (f[1] + c[1]) / 2 + np.cos(a) * f[3] * .75, (f[2] + c[2]) / 2 - .004 + np.sin(a) * f[4] * .8], 1)[::2], np.stack([c[0] + .02 + 0 * a, c[1] + np.cos(a) * f[3] * .7, c[2] + np.sin(a) * f[4] * .9], 1)[::2]], True), m2, k=.7, smooth=60)
def handle(K, c, w, h, bar, m='paint', cup='black', tilt=0., proud=.016, depth=.032):
    """a door handle: its cup let into the door (the hole cut for it is what this gives back), the bar across it. c = (s, z)"""
    a = np.arange(20) / 20 * 2 * np.pi; E = np.stack([np.cos(a) * w / 2, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .9 * h / 2], 1); r = turn(rz=tilt)[:2, :2]; O = E @ r.T + c; R = [K.wall(O, .0004)[0], K.wall((E * .94) @ r.T + c, -.006)[0], K.wall((E * .70) @ r.T + c, -depth)[0]]; L = loft(R, True); W, f = fill2((E * .70)); V = K.wall(W @ r.T + c, -depth)[0]; L.append((V, W, f)); K.many(L, cup, smooth=60, k=.8)
    b = bar / 2; X = np.array([-1.0, -.90, -.60, 0, .60, .90, 1.0]) * w / 2 * 1.03; H = np.array([.35, .72, 1, 1.08, 1, .72, .35]) * b; U_ = np.array([.0, .55, .95, 1, .95, .55, .0]) * proud; Z = h * .10; R = []
    for x, k, u in zip(X, H, U_): P, N = K.wall((np.array([[x, Z + k], [x, Z + k * .45], [x, Z - k * .45], [x, Z - k], [x, Z]]) @ r.T + c)); R.append([P[0] + N[0] * u * .55, P[1] + N[1] * (u + .003), P[2] + N[2] * (u + .003), P[3] + N[3] * u * .45, P[4] + N[4] * (u * .3 - .006)])
    K.many(loft(R, True), m, smooth=55, k=1.); return Polygon(O)
def glass_hole(K, G, how, col, a, off=-.006, d=.14, edge=.09, **o): return K.sheet(G, None, how, off=off, d=d, edge=edge, glass=(col, a), guide=False, **o)
def honey(G, w, h, wire='#3a3e43', back='#040405', t=.0060, g=.85, up=.004):
    """a honeycomb: cells w across and h high, their edges t thick"""
    G = poly(G)
    def go(o):
        i = near_(o, G, .01); q = o.Q[i]; u, v = q[:, 0] / w, q[:, 1] / h * 1.732; D = []
        for k, j in ((0, 0), (.5, .866)):
            for x in (-1, 0, 1): D.append(np.hypot(u - k - np.round(u - k) - x, v - j - 1.732 * np.round((v - j) / 1.732)))
        D = np.sort(np.array(D), 0); e = (D[1] - D[0]) * min(w, h * .577) * .55; inn = np.clip(.5 + deep(q, G) / o.px, 0, 1); f = min(1, t / o.px + .1); Part_(o, i).put(inn, back, .05, 0); Part_(o, i).put(np.clip(.5 + (t / 2 - e) / o.px, 0, 1) * inn * f, wire, g, 0, up)
    return go

def normals(V, Q, F, smooth):
    K = corner(V, F, smooth); c = F.ravel(); W = np.c_[V[c], K.reshape(-1, 3), Q[c]]; u, i = np.unique(np.round(W, 6), axis=0, return_inverse=True); w = Q.shape[1]; return u[:, :3], u[:, 6:6 + w], i.reshape(-1, 3), nz(u[:, 3:6])
def corner(V, F, smooth):
    """each corner's slope: smooth over the faces round it that are within so many degrees"""
    a = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n = nz(a); _, w = np.unique(np.round(V * 20000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel()[F]; o = np.argsort(w.ravel(), kind='stable'); c = math.cos(math.radians(smooth)); K = np.empty((len(F) * 3, 3)); W = w.ravel()[o]; e = np.flatnonzero(np.r_[True, W[1:] != W[:-1], True])
    E = [V[F[:, (i + 1) % 3]] - V[F[:, i]] for i in range(3)]; ang = np.stack([np.arccos(np.clip((nz(E[i]) * nz(-E[i - 1])).sum(1), -1, 1)) for i in range(3)], 1).ravel()
    for p, q in zip(e[:-1], e[1:]): i = o[p:q]; f = i // 3; M = n[f]; D = (M @ M.T) > c; K[i] = nz((D * ang[i][None]) @ M)
    return K.reshape(-1, 3, 3)
def near(Q, g): R = g.exterior; return np.array([(lambda p: (p.x, p.y))(R.interpolate(R.project(Point(q)))) for q in Q])
def net(g, d, cols=(), rows=(), edge=.05, guides=()):
    """an outline filled with a tidy net of triangles. guides: lines its edges have to follow (creases: so a highlight breaks clean along them)"""
    R = [dense(np.array(r.coords)[:-1], edge, True) for r in (g.exterior, *g.interiors)]; V = np.concatenate(R); E = []; n = 0
    for r in R: E += [(n + i, n + (i + 1) % len(r)) for i in range(len(r))]; n += len(r)
    x0, y0, x1, y1 = g.bounds; X = [np.linspace(x0, x1, max(2, round((x1 - x0) / d) + 1))[1:-1]] if not len(cols) else [np.array(cols, float)]; Y = [np.linspace(y0, y1, max(2, round((y1 - y0) / d) + 1))[1:-1]] if not len(rows) else [np.array(rows, float)]; X, Y = X[0], Y[0]
    A, B = np.meshgrid(X, Y); G = np.stack([A.ravel(), B.ravel()], 1)
    if len(G): dx = np.gradient(X) if len(X) > 1 else np.array([d]); dy = np.gradient(Y) if len(Y) > 1 else np.array([d]); H = np.minimum(*np.meshgrid(dx, dy)).ravel(); G = G[deep(G, g) > np.minimum(H * .38, d * .5)]
    K = []
    for l in guides:
        for h in getattr(LineString(l).intersection(g.buffer(-.012)), 'geoms', [LineString(l).intersection(g.buffer(-.012))]):
            if h.geom_type == 'LineString' and h.length > d * .4: q = even(np.array(h.coords), max(2, int(round(h.length / (d * .8))) + 1)); E += [(n + i, n + i + 1) for i in range(len(q) - 1)]; n += len(q); K.append(q)
    if K:
        if len(G): G = G[np.min([away(G, q) for q in K], axis=0) > d * .42]
        V = np.concatenate([V, *K])
    P = np.concatenate([V, G]) if len(G) else V; o = delaunay_2d_cdt([Vector(p) for p in P], E, [], 0, 1e-7); W = np.array([tuple(v) for v in o[0]]); F = np.array(o[2], int); c = W[F].mean(1); ok = shapely.contains_xy(g.buffer(1e-6), c[:, 0], c[:, 1]); a = W[F]; ar = np.abs((a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1])); return W, F[ok & (ar > 1e-10)]
def fill2(P):
    """a flat outline filled: triangles"""
    n = len(P); o = delaunay_2d_cdt([Vector(p) for p in P], [], [list(range(n))], 1, 1e-8); W = np.array([tuple(v) for v in o[0]]); F = []; 
    for f in o[2]: F += [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]
    F = np.array(F, int).reshape(-1, 3); a = W[F]; s = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1]); F[s < 0] = F[s < 0][:, ::-1]; return W, F
def flat(P):
    """points in space laid flat, on the plane that suits them best"""
    c = P.mean(0); u, w, v = np.linalg.svd(P - c); return np.stack([(P - c) @ v[0], (P - c) @ v[1]], 1), v
def loft(R, close=True, caps=(False, False), across=False, wrap=None):
    """rings of points joined into a skin (each ring the same count). close: each ring joins up with itself. caps: its ends filled. across: the rings run ALONG the thing (for bead) -> [(points, laid flat, triangles), ...]"""
    R = np.array(R, float); n, m, _ = R.shape; u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.concatenate([R, R[:, :1]], 1), axis=1), axis=2).mean(0))]; v = np.r_[0, np.cumsum(np.linalg.norm(np.diff(R, axis=0), axis=2).mean(1))]; w = m + 1 if close else m; V = np.concatenate([R, R[:, :1]], 1) if close else R; Q = np.stack(np.meshgrid(u[:w], v, indexing='xy'), -1); F = []
    i, j = np.meshgrid(np.arange(w - 1), np.arange(n - 1)); a = (j * w + i).ravel(); F = np.concatenate([np.stack([a, a + 1, a + w + 1], 1), np.stack([a, a + w + 1, a + w], 1)])
    if across: F = F[:, ::-1]
    O = [(V.reshape(-1, 3), Q.reshape(-1, 2), F)]
    for k, on in zip((0, -1), caps):
        if on: q, ax = flat(R[k]); W, f = fill2(q); P = R[k].mean(0) + W @ ax[:2]; c = (R[k] - R[1 if k == 0 else -2]).mean(0); t = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]).sum(0); O.append((P, W, f if t @ c > 0 else f[:, ::-1]))
    return O
def tube(P, r, sides=8, caps=(True, True), up=(0, 0, 1), flat_=1., close=False, n=0):
    """a pipe through points. r: one radius or one each; flat_: how thick beside how wide"""
    P = np.array(P, float); r = np.broadcast_to(np.asarray(r, float), len(P)); 
    if n: q = curve(np.c_[P, r], n, close); P, r = q[:, :3], q[:, 3]
    T = nz(np.gradient(P, axis=0)) if not close else nz(np.roll(P, -1, 0) - np.roll(P, 1, 0)); X = nz(np.cross(T, np.asarray(up, float)[None])); Y = np.cross(X, T); a = np.arange(sides) / sides * 2 * np.pi; R = P[:, None] + (X[:, None] * np.cos(a)[None, :, None] + Y[:, None] * np.sin(a)[None, :, None] * flat_) * r[:, None, None]
    if close: R = np.concatenate([R, R[:1]]); caps = (False, False)
    return loft(R[::-1], True, (caps[1], caps[0]))
def slab(O, d, M=None, at=(0, 0, 0), bevel=0, back=False, holes=()):
    """a flat shape: its outline O (x across, y up as you look at it), its face at nought and d deep behind. M: which way round (columns: its x, its y, out of its face)"""
    O = np.asarray(O, float); a = O[:, 0] @ np.roll(O[:, 1], -1) - np.roll(O[:, 0], -1) @ O[:, 1]; O = O[::-1] if a < 0 else O; R = []
    if bevel: g = Polygon(O).buffer(-bevel, join_style=2); I = near(O, polys(g)[0]); R = [np.c_[I, 0 * I[:, :1]], np.c_[O, 0 * O[:, :1] - bevel], np.c_[O, 0 * O[:, :1] - d]]
    else: R = [np.c_[O, 0 * O[:, :1]], np.c_[O, 0 * O[:, :1] - d]]
    L = loft(R[::-1], True); W, f = fill2(R[0][:, :2]); L.append((np.c_[W, 0 * W[:, :1]], W, f))
    if back: W, f = fill2(R[-1][:, :2]); L.append((np.c_[W, 0 * W[:, :1] - d], W * (-1, 1), f[:, ::-1]))
    M = np.eye(3) if M is None else np.asarray(M, float); return [(V @ M.T + np.asarray(at), Q, F) for V, Q, F in L]
def lathe(P, seg=24, M=None, at=(0, 0, 0), arc=(0, 360), squash=1.):
    """turned: P = [(radius, out along its z), ...]. (its first point is the front)"""
    full = arc[1] - arc[0] >= 360; a = np.radians(np.linspace(*arc, seg + 1)); a = a[:-1] if full else a; R = [np.stack([r * np.cos(a), r * np.sin(a) * squash, 0 * a + z], 1) for r, z in P]; M = np.eye(3) if M is None else np.asarray(M, float); return [(V @ M.T + np.asarray(at), Q, F) for V, Q, F in loft(R[::-1], full)]
def boxy(sz, bevel=.0, M=None, at=(0, 0, 0)):
    x, y, z = (q / 2 for q in sz); O = rounded([(-x, -y), (x, -y), (x, y), (-x, y)], bevel, 1) if bevel else np.array([(-x, -y), (x, -y), (x, y), (-x, y)]); M = np.eye(3) if M is None else np.asarray(M, float); return slab(O, 2 * z, M, np.asarray(at) + M[:, 2] * z, bevel, True)
def facing(n, up=(0, 0, 1)): z = nz(np.asarray(n, float)); x = nz(np.cross(np.asarray(up, float), z)); return np.stack([x, np.cross(z, x), z], 1)      # (for slab, lathe: stood with its face looking along n)
FRONT = np.array([[1., 0, 0], [0, 0, -1], [0, 1, 0]]); BACK = np.array([[-1., 0, 0], [0, 0, 1], [0, 1, 0]]); SIDE = np.array([[0., 0, 1], [1, 0, 0], [0, 1, 0]])      # (faces out of the front; out of the back; out of the side (x))

# ------------------------------------------------------------------ a wheel: tyre, rim, disc; its spokes are up to each car. Everything goes round n times, all wearing the one slice of the picture. (its outside faces -x)
class Wheel(Kit):
    MW = np.array([[0., 0, -1], [-1, 0, 0], [0, 1, 0]])      # (across, up, out of its face -> the car's axes)
    def __init__(s, id, R, w, rim, n=5, tex=512, dish='#0b0c0e', lipm='black', disc_=.165, seg=40, lip=.007, gd=.42):
        """R, w: the tyre's radius and width; rim: the radius the tyre sits on; dish: the colour of the well behind the spokes; lipm: what the rim's edge is made of"""
        Kit.__init__(s, id, tex); s.R, s.w, s.rim, s.n = R, w, rim, n; s.stuff.update(tyre=('#141516', .16, 0, .62), tread=('#111213', .10, 0, .55), dish=(dish, .55, 0, .5), rotor=('#8d8f92', .62, 1, .9), hat=('#2a2b2d', .3, 0, .5)); h = w / 2; T = R - rim; k = seg // n; s.k = k
        side = [(rim + .003, h - .012), (rim + T * .16, h - .003), (rim + T * .42, h), (rim + T * .72, h - .006), (R - .010, h - .022), (R - .003, h - .036)]; tr = [(R - .003, h - .036), (R, h * .55), (R, -h * .55), (R - .003, -h + .036)]; bk = [(R - .003, -h + .036), (rim, -h + .006)]
        s.turned(side, 'tyre', smooth=60, paint=[line([(-1, v), (9, v)], .0016, '#1e1f20', .3, 0, .0012) for v in (T * .20, T * .30, T * .70)] + [line([(-1, T * .97), (9, T * .97)], .004, '#0a0a0b', .08, 0, -.003)])
        L = 2 * math.pi * R / n; W_ = np.linalg.norm(np.diff(np.array(tr), axis=0), axis=1).sum(); q = int(round(L / .030)); s.turned(tr, 'tread', smooth=60, paint=[line([(-1, W_ * v), (9, W_ * v)], .009, '#050505', .02, 0, -.006) for v in (.20, .40, .60, .80)] + [line([(L * (i + e) / q, W_ * a), (L * (i + e) / q + .012, W_ * b)], .0032, '#060606', .02, 0, -.003) for i in range(-1, q + 1) for a, b, e in ((-.02, .18, 0), (.22, .38, .5), (.42, .58, 0), (.62, .78, .5), (.82, 1.02, 0))]); s.turned(bk, 'tyre', smooth=60, far=False, k=.4)
        s.turned([(rim + .005, h - .009), (rim + .003, h - .001), (rim - lip, h - .003), (rim - lip - .004, h - .012)], lipm, smooth=40, k=1.); s.turned([(rim - lip - .004, h - .012), (rim - .020, h - .045), (rim - .022, -h + .02)], 'dish', smooth=40); s.turned([(rim - .022, -h * gd), (.03, -h * gd)], 'dark', far=True)
        s.turned([(disc_ + .001, h * .02 - .012), (disc_, h * .02), (disc_ * .62, h * .02)], 'rotor', smooth=25, paint=[line([(a_, .012 + .3 * disc_ * f_), (a_, .0121 + .3 * disc_ * f_)], .0042, '#101112', .1, 0, -.001) for f_, o_ in ((.25, 0), (.60, .5), (.95, .25)) for a_ in (np.arange(6) + o_) * 2 * math.pi * disc_ / n / 6]); s.turned([(disc_ * .62, h * .02), (disc_ * .55, h * .02 + .014), (.02, h * .02 + .014)], 'hat', smooth=30, far=False)
        s.stuff['dark'] = ('#050506', .05, 0, .3)
    def round_(s, n=None, turn_=0, flip=False): n = n or s.n; F = np.diag([-1., 1, 1]) if flip else np.eye(3); return [(s.MW @ turn(rz=360 * i / n + turn_) @ F, np.zeros(3)) for i in range(n)]
    def bits(s, L, m, n=None, turn_=0, both=False, **o): return s.many(L, m, two=False, copies=s.round_(n, turn_) + (s.round_(n, turn_, True) if both else []), **o)
    def turned(s, P, m, smooth=40, seg=None, **o):
        """P: [(radius, how far out), ...] from the middle out or the front back, one slice of it"""
        g = 360 / s.n; L = lathe(P, seg or s.k, arc=(90 - g / 2, 90 + g / 2)); V, Q, F = L[0]; a = np.cross(V[F[0, 1]] - V[F[0, 0]], V[F[0, 2]] - V[F[0, 0]]); c = V[F].mean(1); nn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); return s.bits(L, m, smooth=smooth, **o)
    def blade(s, st, face, side, bev=.003, both=True, turn_=0, ks=.7, kf=1.1, n=None):
        """a spoke: st = [(how far from the middle, how far across, how wide, how far out its face is, how deep), ...]. both: and its mirror twin"""
        S_ = np.array(st, float); C = S_[:, [1, 0]]; T = nz(np.gradient(C, axis=0)); X = np.stack([T[:, 1], -T[:, 0]], 1); f = lambda a, z: np.c_[C + X * a[:, None], z]; w, o, d = S_[:, 2] / 2, S_[:, 3], S_[:, 4]; A, B, D, E = f(-w + bev, o), f(w - bev, o), f(w, o - bev), f(w * .86, o - d); A2, E2 = f(-w, o - bev), f(-w * .86, o - d)
        L = [loft([A, B], False, across=True)[0], loft([B, D, E], False, across=True)[0], loft([E2, A2, A], False, across=True)[0]]; nn = np.cross(L[0][0][L[0][2][:, 1]] - L[0][0][L[0][2][:, 0]], L[0][0][L[0][2][:, 2]] - L[0][0][L[0][2][:, 0]]).sum(0); L = [(V, Q, F if nn[2] > 0 else F[:, ::-1]) for V, Q, F in L]
        s.many(L[:1], face, two=False, copies=s.round_(n, turn_) + (s.round_(n, turn_, True) if both else []), smooth=30, k=kf); s.many(L[1:], side, two=False, copies=s.round_(n, turn_) + (s.round_(n, turn_, True) if both else []), smooth=30, k=ks)
    def nuts(s, r, z, n=None, m='steel', turn_=0, big=.0095, hole=None):
        a = np.arange(6) / 6 * 2 * np.pi; O = np.stack([big * np.cos(a), big * np.sin(a) + r], 1)
        if hole: s.bits(lathe([(hole * .8, z - .006), (hole, z + .0015)][::-1], 10, at=(0, r, 0)), 'dark', n, turn_, far=False, k=.6, smooth=60); s.bits([(lambda V: (V, V[:, :2], np.array([(0, i + 1, (i + 1) % 10 + 1) for i in range(10)])))(np.array([(0, r, z - .004)] + [(hole * .85 * math.cos(b), r + hole * .85 * math.sin(b), z - .004) for b in np.arange(10) / 10 * 2 * np.pi]))], 'dark', n, turn_, far=False, k=.6)
        s.bits(slab(O, .014, None, (0, 0, z + .006), bevel=.0015), m, n, turn_, far=False, k=.8, smooth=20)
    def cap(s, pic, r, z, rim_='chrome', metal=None, dome=.10): disc(s, pic, s.MW @ np.array([0, 0, z]), s.MW, r, two=False, rim=rim_, metal=metal, dome=dome, thick=.002, seg=18)

# ------------------------------------------------------------------ what's drawn on it: each one's given the dots of a bit of the picture (o.Q: where they are, in metres; o.px: how big a dot is) and changes them
class Dots:
    def __init__(s, Q, px, col, g, m): n = len(Q); s.Q, s.px = Q, px; s.c = np.tile(lin(srgb(col)), (n, 1)); s.g = np.full(n, float(g)); s.m = np.full(n, float(m)); s.h = np.zeros(n)
    def put(s, w, col=None, g=None, m=None, h=0.):
        w = np.clip(w, 0, 1)
        if col is not None: s.c += (lin(srgb(col)) - s.c) * w[:, None]
        if g is not None: s.g += (g - s.g) * w
        if m is not None: s.m = np.where(w > .5, m, s.m)
        s.h += h * w
def near_(o, G, pad): L = segs(G); a, b = L.reshape(-1, 2).min(0) - pad, L.reshape(-1, 2).max(0) + pad; return np.flatnonzero((o.Q[:, 0] > a[0]) & (o.Q[:, 0] < b[0]) & (o.Q[:, 1] > a[1]) & (o.Q[:, 1] < b[1]))
class Part_:      # (some of the dots)
    def __init__(s, o, i): s.o, s.i, s.Q, s.px = o, i, o.Q[i], o.px
    def put(s, w, col=None, g=None, m=None, h=0.):
        o, i = s.o, s.i; w = np.clip(w, 0, 1)
        if col is not None: o.c[i] += (lin(srgb(col)) - o.c[i]) * w[:, None]
        if g is not None: o.g[i] += (g - o.g[i]) * w
        if m is not None: o.m[i] = np.where(w > .5, m, o.m[i])
        o.h[i] += h * w
def fill(G, col=None, g=None, m=None, h=0., soft=0.):
    """an outline filled in (h: stood up or sunk by that much; soft: how gently its edge goes)"""
    G = poly(G)
    def go(o): i = near_(o, G, .02 + soft); q = Part_(o, i); (lambda d: q.put(.5 + d / max(o.px, soft), col, g, m, h))(deep(q.Q, G)) if len(i) else 0
    return go
def line(L, w, col=None, g=None, m=None, h=0., close=False, op=1.):
    """a line w wide"""
    L = np.array(L, float); L = np.concatenate([L, L[:1]]) if close else L
    def go(o): i = near_(o, L, .02 + w); q = Part_(o, i); q.put((.5 + (w / 2 - away(q.Q, L)) / o.px) * op * min(1., w / o.px + .15), col, g, m, h) if len(i) else 0
    return go
def gap(L, w=.0042, close=False, col='#020203', deep_=.004, lit=.22):
    """where two panels meet: a dark line, its edges rolled over so they catch the light (lit: and the lower or the back one of the two a shade paler, as an edge that faces the sky is)"""
    L = np.array(L, float); L = np.concatenate([L, L[:1]]) if close else L
    def go(o):
        i = near_(o, L, .03)
        if len(i): q = Part_(o, i); d = away(q.Q, L); q.put(np.exp(-(d / .009) ** 2) * .30, col); q.put((.5 + (w / 2 - d) / o.px) * min(1, w / o.px + .35), col, .1, 0); o.h[i] -= deep_ * np.exp(-(d / max(w * .62, o.px * .8)) ** 2); e = away(q.Q + (-.0012, .0030), L); k = np.clip((d - e) / .0022, 0, 1) * np.clip((d - w * .4) / o.px, 0, 1) * np.clip((w * .5 + .0055 - d) / o.px + .5, 0, 1); q.put(k * lit * np.clip(o.g[i] * 1.5 - .3, 0, 1), '#aab4c8')
    return go
def picture(f, x, y, w, h, g=None, m=None, metal=None, up=0., flip=False, spin=0.):
    """a picture (RGBA) laid on, its middle at (x, y). metal: a function of (rgb, a) -> how metal. flip: for the right-hand side of the car, which is the left one in a mirror"""
    from PIL import Image
    A = np.asarray(Image.open(f).convert('RGBA'), 'f4') / 255
    def go(o):
        q = o.Q - (x, y); a = math.radians(-spin); q = np.stack([q[:, 0] * math.cos(a) - q[:, 1] * math.sin(a), q[:, 0] * math.sin(a) + q[:, 1] * math.cos(a)], 1); u, v = q[:, 0] / (-w if flip else w) + .5, .5 - q[:, 1] / h; i = np.flatnonzero((u > 0) & (u < 1) & (v > 0) & (v < 1))
        if not len(i): return
        k = max(1, int(round(o.px / (w / A.shape[1])))); B = A
        if k > 1: B = np.stack([gaussian_filter(A[..., c] * (A[..., 3] if c < 3 else 1), k * .42, mode='nearest') for c in range(4)], -1); B[..., :3] /= np.maximum(B[..., 3:], 1e-4)
        c = np.stack([map_coordinates(B[..., j], [v[i] * A.shape[0] - .5, u[i] * A.shape[1] - .5], order=1, mode='nearest') for j in range(4)], 1); al = c[:, 3]; o.c[i] += (lin(c[:, :3]) - o.c[i]) * al[:, None]
        if g is not None: o.g[i] += (g - o.g[i]) * al
        if metal: o.m[i] = np.where(al > .5, metal(c[:, :3], al), o.m[i])
        elif m is not None: o.m[i] = np.where(al > .5, m, o.m[i])
        o.h[i] += up * al
    return go

# ------------------------------------------------------------------ all of it put together, its picture laid out and painted
def corners(K, mirror=True, glass=False, far=False):
    """every triangle of it, both sides: points, slopes, and where on the picture (or its colour)"""
    V, N, X, F = [], [], [], []; n = 0
    for I in (K.glass if glass else K.isl):
        if far and not I['far']: continue
        for M, t in I.get('copies', [(np.eye(3), np.zeros(3))]):
            for sg in ((1, -1) if I['two'] and mirror else (1,)):
                v, k = I['V'] @ np.asarray(M).T + np.asarray(t), I['N'] @ np.asarray(M).T; f = I['F']
                if np.linalg.det(np.asarray(M, float)) < 0: f = f[:, ::-1]
                if sg < 0: v, k, f = v * (-1, 1, 1), k * (-1, 1, 1), f[:, ::-1]
                V.append(v); N.append(k); X.append(np.tile(I['c'], (len(v), 1)) if glass else I.get('uv', I['Q'])); F.append(f + n); n += len(v)
    if not V: return np.zeros((0, 3)), np.zeros((0, 3)), np.zeros((0, 4 if glass else 2)), np.zeros((0, 3), int)
    return np.concatenate(V), np.concatenate(N), np.concatenate(X), np.concatenate(F)
def labels(K, glass=False):
    """which part each of those points belongs to: '' for what never moves, its name, or its name and a 2 for the right-hand twin"""
    o = []
    for I in (K.glass if glass else K.isl):
        for M, t in I.get('copies', [(np.eye(3), np.zeros(3))]):
            for sg in (1, -1) if I['two'] else (1,): q = I.get('part') or ''; o += [q + ('2' if q and K.moves.get(q, {}).get('two') and (sg < 0) != (np.linalg.det(np.asarray(M, float)) < 0) else '')] * len(I['V'])
    return np.array(o)
def same(L):
    """bits that are the very same shape (the slats of a grille, wheel nuts): they wear the one bit of picture"""
    seen = {}; o = []
    for I in L:
        q = I['Q'] - I['Q'].min(0); k = (I['m'], round(I['k'], 3), len(q), hashlib.sha1(np.round(q * 2000).astype('i4').tobytes() + I['F'].astype('i4').tobytes()).hexdigest()) if not I['paint'] and not I.get('alone') else id(I)
        if k in seen: I['as'] = seen[k]
        else: seen[k] = I; I['as'] = None; o.append(I)
    return o
def pack(K, L, margin=2.5, verbose=True):
    """every bit found its place on the picture, as big as they'll all go"""
    from scipy.fft import rfft2, irfft2, next_fast_len
    W = K.tex // 2; area = 0
    for I in L: Q = I['Q']; F = I['F']; I['q0'] = Q.min(0); I['sz'] = Q.max(0) - Q.min(0); a, b = Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]; I['ar'] = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).sum() / 2 * I['k'] ** 2; area += I['ar']
    L = sorted(L, key=lambda I: -max(I['sz'] * I['k']) * (I['ar'] ** .25)); g = math.sqrt(.86 * W * W / area); M_ = margin / 2; n = next_fast_len(W * 2)
    while True:
        occ = np.zeros((W, W), bool); ok = True; J = []; fo = None; fresh = True
        for I in L:
            best = None; k = g * I['k']
            for r in (0, 1):
                q = (I['Q'] - I['q0']) * k; q = q[:, ::-1] if r else q; w, h = int(math.ceil(q[:, 0].max() + 2 * M_)) + 1, int(math.ceil(q[:, 1].max() + 2 * M_)) + 1
                if w >= W or h >= W: continue
                id_ = np.full((h, w), -1, 'i4'); bc = np.zeros((h, w, 4), 'f4'); U_ = f4((q + M_)[I['F']].reshape(-1, 6)); LIB.lay(len(I['F']), _p(U_), w, h, ctypes.c_float(M_), _p(id_), _p(bc)); m = id_ >= 0
                if w * h < 700: m[:] = True
                if fresh: fo = rfft2(occ.astype('f4'), (n, n)); fresh = False
                c = irfft2(fo * rfft2(m[::-1, ::-1].astype('f4'), (n, n)), (n, n))[h - 1:W, w - 1:W]; y, x = np.where(c < .5)
                if len(y): t = np.lexsort((x, y + h * .25))[0]; s_ = (y[t] + h, x[t]); best = min(best, (s_, r, x[t], y[t], m), key=lambda z: z[0]) if best else (s_, r, x[t], y[t], m)
            if not best: ok = False; break
            _, r, x, y, m = best; occ[y:y + m.shape[0], x:x + m.shape[1]] |= m; fresh = True; J.append((I, r, x, y))
        if ok: break
        g *= .965
    for I, r, x, y in J: I['r'], I['o'], I['g'] = r, np.array([x + M_, y + M_]) * 2, g * 2 * I['k']
    if verbose: print(f'[{K.id}: {len(L)} pieces on its picture, {1000 / (2 * g):.2f} mm to a dot, {occ.mean() * 100:.0f}% of it used', flush=True)
    return 1 / (2 * g)
def uvs(I, Q, tex): J = I['as'] or I; q = (Q - (Q.min(0) if I['as'] else J['q0'])) * J['g']; q = q[:, ::-1] if J['r'] else q; return (q + J['o']) / tex      # (down the page)
def outward(K, n=8):
    """a piece that came out inside out (an outline drawn the other way round) is turned: if it's more easily seen from behind than from its face, that's its face"""
    P, I = [], []
    for j, i in enumerate(K.isl):
        for M, t in i['copies'] or [(np.eye(3), np.zeros(3))]:
            for f in (1, -1) if i['two'] else (1,): T = (i['V'] @ np.asarray(M).T + t)[i['F']] * (f, 1, 1); P.append(T if (np.linalg.det(M) > 0) == (f > 0) else T[:, ::-1]); I += [j] * len(T)
    P, I = np.concatenate(P), np.array(I); a = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); A = np.linalg.norm(a, axis=1); N = a / np.maximum(A, 1e-12)[:, None]; c = P.mean(1); R = Rays(P); g = np.random.default_rng(1); S_ = np.zeros((2, len(P)))
    for k in range(n):
        d = nz(g.normal(size=N.shape)); d = nz(d * np.sign((d * N).sum(1))[:, None] + N * .4)
        for q, s in enumerate((1, -1)): S_[q] += R.shoot(c + N * s * .0015, d * s, 9.)[1] < 0
    f, b = (np.bincount(I, S_[q] * A, len(K.isl)) for q in (0, 1)); t = [j for j in range(len(K.isl)) if b[j] > f[j] * 1.3 and b[j] > .02 * n * A[I == j].sum()]
    for j in t: K.isl[j]['F'] = K.isl[j]['F'][:, ::-1]; K.isl[j]['N'] = -K.isl[j]['N']
    print(f'[{K.id}: {len(t)} pieces turned the right way out', flush=True)
_LUMPS = np.random.RandomState(11).rand(48, 48, 48).astype('f4')
def lumps(P, *k): return sum(map_coordinates(_LUMPS, (P * np.array(k) * 2 ** i).T, order=1, mode='grid-wrap') * a for i, a in ((0, .5), (1, .3), (2, .2)))      # (lumps and bumps with no pattern to them, 0..1; k: how many to a metre, each way)
def weather(K, P, N, m, c):
    """what a winter's done to it, painted in: grey salty road dirt low along the sides and flung up behind the wheels, and a little frost on what faces the sky, thickest at the edges of the roof. K.grime: (how dirty, how frosty)"""
    d_, f_ = K.grime; z, y = P[:, 2], P[:, 1]; side = 1 - .75 * step(N[:, 2], .3, .8); ok = np.isin(m, [i for i, q in enumerate(K.stuff) if q in ('paint', 'clad', 'black', 'satin', 'skid', 'silver_', 'under', 'glassblack', 'sill')]); k = (1 - sm5(z, .20, .52)) * .8
    for a in K.sp['axle']: r = K.sp['wheel_r']; k = np.maximum(k, (1 - sm5(z, .30, .86)) * step(y, a + r * .6, a + r * 1.15) * (1 - sm5(y, a + r * 1.2, a + r * 1.2 + .62)))
    k = np.clip(k * side * (.35 + 1.15 * lumps(P, 5, 2.2, 9)), 0, 1) * d_ * ok; f = np.clip((lumps(P, 3, 3, 3) - .38) * 3, 0, 1) * (.55 + .9 * (lumps(P, 70, 70, 70) > .56)) * sm5(N[:, 2], .72, .96) * step(z, .80, .95) * (.45 + .55 * step(np.abs(P[:, 0]), .25, .62)) * f_ * ok
    for w, col in ((k, '#5f5a52'), (f, '#c4ced6')): c[:] = c * (1 - w[:, None]) + lin(srgb(col)) * w[:, None]
    return np.clip(k + .6 * f, 0, 1)
def bake(K, rays=48, ao=.85, extra=None, far=1.2, foot=(0, 0), quick=False):
    """the picture: colours (with the shade in its corners), bumps, and how shiny. extra: more triangles that only cast shade; foot: half its width and length, for the shade under it"""
    if hasattr(K, 'settle'): K.settle()
    outward(K); T = K.tex; L = same(K.isl); mm = pack(K, L); t0 = time.time()
    for I in K.isl: I['uv'] = uvs(I, I['Q'], T)
    V, N, X, F = corners(K); tri = V[F].reshape(-1, 9)
    if extra is not None: tri = np.concatenate([tri, np.asarray(extra).reshape(-1, 9)])
    R = Rays(tri); id_ = np.full((T, T), -1, 'i4'); bc = np.zeros((T, T, 4), 'f4'); OF = []; U_ = []
    for k, I in enumerate(L): U_.append((I['uv'] * T)[I['F']].reshape(-1, 6)); OF.append(np.stack([np.full(len(I['F']), k), np.arange(len(I['F']))], 1))
    OF = np.concatenate(OF); U_ = f4(np.concatenate(U_)); LIB.lay(len(U_), _p(U_), T, T, ctypes.c_float(2.6), _p(id_), _p(bc)); on = id_ >= 0; w = bc[on][:, :3]; w = np.maximum(w, 0); w /= w.sum(1, keepdims=True); t = id_[on]; o = OF[t]
    P3, N3, Q3 = (np.concatenate([I[k][I['F']] for I in L]) for k in 'VNQ'); P = (P3[t] * w[..., None]).sum(1); Nn = nz((N3[t] * w[..., None]).sum(1)); q = (Q3[t] * bc[on][:, :3, None]).sum(1)
    a = R.light(P, Nn, 10 if quick else rays, far, foot)
    n = len(P); c = np.empty((n, 3)); g = np.empty(n); me = np.empty(n); hh = np.zeros(n)
    for k, I in enumerate(L):
        i = np.flatnonzero(o[:, 0] == k)
        if not len(i): continue
        col, gl, met, _ = K.stuff[I['m']]; D = Dots(q[i], 1 / I['g'], col, gl, met); [f(D) for f in I['paint']]; c[i], g[i], me[i], hh[i] = D.c, D.g, D.m, D.h
    wet = weather(K, P, Nn, np.array([-1 if I.get('name') == 'stays' else list(K.stuff).index(I['m']) for I in L])[o[:, 0]], c) if getattr(K, 'grime', None) else np.zeros(n)      # (and it's duller there: the clear coat's shine goes gently)
    # bumps: from how high things were drawn, dot to dot in the same piece
    H = np.zeros((T, T)); H[on] = hh; who = np.full((T, T), -1); who[on] = o[:, 0]; G_ = np.ones((T, T)); G_[on] = np.array([I['g'] for I in L])[o[:, 0]]; nx = np.zeros((T, T)); ny = np.zeros((T, T))
    if np.abs(hh).max() > 0:
        for ax, D_ in ((1, nx), (0, ny)): a1, b1 = np.roll(H, -1, ax), np.roll(H, 1, ax); sa, sb = np.roll(who, -1, ax) == who, np.roll(who, 1, ax) == who; D_[:] = (np.where(sa, a1, H) - np.where(sb, b1, H)) / np.maximum(sa * 1. + sb, 1) * G_
    ln = np.sqrt(1 + nx ** 2 + ny ** 2); nx, ny = -nx / ln, -ny / ln
    # shade: smoothed a little within each piece, so there's no grain in it
    A = np.ones((T, T)); A[on] = np.clip(a, 0, 1); Z = np.zeros((T, T)); wt = np.zeros((T, T))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): r = np.roll(np.roll(A, dy, 0), dx, 1); sm = np.roll(np.roll(who, dy, 0), dx, 1) == who; k = (2 - abs(dy)) * (2 - abs(dx)); Z += np.where(sm, r, 0) * k; wt += sm * k
    A = Z / np.maximum(wt, 1); A = np.clip(A * 1.04, 0, 1); A = 1 - (1 - A) * ao; C = np.zeros((T, T, 3)); C[on] = c; C *= A[..., None]; B = np.zeros((T, T)); B[on] = np.where(me > .5, .55 + .45 * np.clip(g, 0, 1), np.where(g > .985, .476 - .026 * np.clip(wet / .35, 0, 1) - .34 * np.clip(wet - .35, 0, 1), .45 * np.clip(g, 0, 1) * (1 - .7 * wet))); m = ~on
    E = enc(C); NN = np.stack([nx * .5 + .5, ny * .5 + .5, B], -1)
    if m.any(): j = distance_transform_edt(m, return_distances=False, return_indices=True); E, NN = E[tuple(j)], NN[tuple(j)]
    K.c, K.n = (np.clip(E, 0, 1) * 255 + .5).astype('u1'), (np.clip(NN, 0, 1) * 255 + .5).astype('u1'); print(f'[{K.id}: painted, {n} dots, {time.time() - t0:.0f} s', flush=True); return mm
def save(K, size=None, set_='cars'):
    """out/<id>.npz and its pictures, for pack.py: y up, front to +z"""
    from PIL import Image
    def tight(V, N, X, F, L): W = np.concatenate([V[:, [0, 2, 1]] * (1, 1, -1), N[:, [0, 2, 1]] * (1, 1, -1), X], 1); q = np.round(W * ([20000] * 3 + [90] * 3 + [5000] * X.shape[1])).astype('i8'); q = np.c_[q, np.unique(L, return_inverse=True)[1].ravel()]; _, a, i = np.unique(q, axis=0, return_index=True, return_inverse=True); o = np.argsort(a); r = np.empty_like(o); r[o] = np.arange(len(o)); f = r[i.ravel()[F]]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]; return by(W[a[o]].astype('f4'), f.ravel().astype('u4'), L[a[o]])
    def by(V, I, L):      # (each part's corners all together, one run of them: js/xmas/car_parts.js turns that run and nothing else)
        o = np.argsort(L, kind='stable'); r = np.empty_like(o); r[o] = np.arange(len(o)); l = L[o]; return V[o], r[I].astype('u4'), {k: [int(np.argmax(l == k)), int((l == k).sum())] for k in np.unique(l) if k}
    D = {}; D['v'], D['i'], run = tight(*corners(K), labels(K)); g = corners(K, glass=True); grun = {}
    if len(g[0]): D['gv'], D['gi'], grun = tight(*g, labels(K, True))
    MV = {}
    for k, m in getattr(K, 'moves', {}).items():      # (where it turns, about what, how many degrees: in the game's axes)
        for q, e in ((k, 1), (k + '2', -1)) if m['two'] else ((k, 1),):
            if q in run or q in grun: a, x = np.array(m['at'], float) * (e, 1, 1), np.array(m['ax'], float) * (1, e, e); MV[q] = dict(at=[round(float(v), 4) for v in (a[0], a[2], -a[1])], ax=[round(float(v), 4) for v in (x[0], x[2], -x[1])], to=round(float(m['to']), 1), **({'r': run[q]} if q in run else {}), **({'g': grun[q]} if q in grun else {}))
    P = np.concatenate([D[k][:, :3] for k in ('v', 'gv') if k in D]); sz = P.max(0) - P.min(0); meta = dict(id=K.id, set=set_, tex=K.tex, size=[round(float(x), 5) for x in (size or sz)], tris=len(D['i']) // 3, glass=len(D.get('gi', [])) // 3, **({'moves': MV} if MV else {})); o = os.path.join(WORK, 'out', K.id); np.savez_compressed(o + '.npz', meta=json.dumps(meta), **D); Image.fromarray(K.c).save(o + '_c.png'); Image.fromarray(K.n).save(o + '_n.png'); print(f"[{K.id}: {meta['tris']} triangles and {meta['glass']} of glass, {len(D['v'])} points, {sz.round(3)}", flush=True); return meta
def mid(K, want, set_='cars'):
    """it again for further off, thinned to about so many triangles, wearing the same picture: out/<id>-far.npz. (corners in the same place are made one first, so nothing comes apart; slopes: the full one's, nearest spot facing that way)"""
    V, N, X, F = corners(K, far=True); u, inv = np.unique(np.round(V * 5000).astype(int), axis=0, return_inverse=True); T = inv.ravel()[F]; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0]); s = np.sort(T, 1); _, a = np.unique(s, axis=0, return_index=True); one = np.zeros(len(T), bool); one[a] = True; ok &= one
    M = bpy.data.meshes.new('t'); M.from_pydata((u / 5000).tolist(), [], T[ok].tolist()); M.uv_layers.new(name='u').data.foreach_set('uv', X[F[ok]].reshape(-1)); o = bpy.data.objects.new('t', M); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, want / ok.sum()); d.use_collapse_triangulate = True
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles(); n = len(m.loop_triangles); P = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', P); I = np.empty(n * 3, int); m.loop_triangles.foreach_get('vertices', I); L = np.empty(n * 3, int); m.loop_triangles.foreach_get('loops', L); U_ = np.empty(len(m.loops) * 2); m.uv_layers[0].data.foreach_get('uv', U_); bpy.data.objects.remove(o)
    p, x = P.reshape(-1, 3)[I], U_.reshape(-1, 2)[L]; q = p.reshape(-1, 3, 3); f = nz(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])); f = np.repeat(f, 3, 0); c = np.repeat(q.mean(1), 3, 0); dd, ii = cKDTree(V).query(p * .97 + c * .03, k=24); a = np.einsum('ijk,ik->ij', N[ii], f); e = np.where(a > .3, dd + (1 - a) * .03, 9); j = e.argmin(1); r = np.arange(len(p)); nn = np.where((e[r, j] < 9)[:, None], N[ii[r, j]], f)
    W = np.concatenate([p[:, [0, 2, 1]] * (1, 1, -1), nn[:, [0, 2, 1]] * (1, 1, -1), x], 1); _, a, i = np.unique(np.round(W * ([20000] * 3 + [40] * 3 + [5000] * 2)).astype('i8'), axis=0, return_index=True, return_inverse=True); v = W[a].astype('f4'); sz = v[:, :3].max(0) - v[:, :3].min(0); o = os.path.join(WORK, 'out', K.id + '-far.npz')
    np.savez_compressed(o, meta=json.dumps(dict(id=K.id + '-far', set=set_, pic=K.id, tex=K.tex, size=[round(float(q), 5) for q in sz], tris=len(p) // 3, glass=0)), v=v, i=i.ravel().astype('u4')); print(f'[{K.id}-far: {len(p) // 3} triangles, {len(v)} points', flush=True)
