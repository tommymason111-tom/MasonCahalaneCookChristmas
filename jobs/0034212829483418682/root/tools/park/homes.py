# THE PARK'S HOMES, built by code: ten designs in the five sizes of Sandy Bay's map, each at three levels (near, mid, far).
#   python homes.py [id...]        (needs numpy and mathutils: the python with bpy)  -> assets/park/homes.tex, and the list of them in js/levels/park_homes.js
# x along the home, y up, z out of the front. Everything's flat pieces: where each corner is, which picture it wears (layers.json), a tint, and which
# of the home's own colours it takes (part). Then every corner's shaded by how much of the sky it can see (the near home stands in the way of all three).
import os, sys, json, math, gzip, struct, io, re, hashlib
import numpy as np
import bpy  # (brings mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, '../../assets/park')); JS = os.path.normpath(os.path.join(HERE, '../../js/levels/park_homes.js')); T = json.load(open(os.path.join(HERE, 'layers.json'))); LAY = {t['n']: i for i, t in enumerate(T)}; M = {t['n']: t['m'] for t in T}
FL, EAVE, TAN, OV, DEEP = .65, 3.07, math.tan(math.radians(22)), .35, 7.93; HZ = DEEP / 2; COS = math.cos(math.radians(22)); YE = EAVE - OV * TAN; SOF = 2.8      # (her floor, eaves and pitch; the roof's edge; the boarding under it)
SIZES = dict(blue=17.1, yellow=18.5, red=19.7, green=23.6, pink=27.6)
OWN, WALL, ROOF, TRIM, DOOR, GLASS, METAL, GLOW = range(8)
def lin(h): f = lambda s: s / 12.92 if s <= .04045 else ((s + .055) / 1.055) ** 2.4; h = h.lstrip('#'); return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
WHITE = (1, 1, 1); BLACK = lin('26282b'); STEEL = lin('c4c8cb'); GREY = lin('8a8c8e'); BOARD = lin('37322f')      # (BOARD: the near-black boards round a deck)
v3 = lambda *a: np.array(a, 'f8'); nrm = lambda a: a / (np.linalg.norm(a) + 1e-12); UP = v3(0, 1, 0)

BAD = []; import inspect
class Shape:
    def __init__(s, lod): s.lod = lod; s.P, s.N, s.UV, s.C, s.L, s.K, s.I, s.F = [], [], [], [], [], [], [], []      # (F: which corners belong to one flat piece: far away it's shaded all one)
    def poly(s, pts, lay, uv, tint=WHITE, part=OWN, n=None, normals=None, noao=False):
        pts = [np.asarray(p, 'f8') for p in pts]; g = nrm(np.cross(pts[1] - pts[0], pts[2] - pts[0])); n = g if n is None else n; b = len(s.P); BAD.append(repr((lay, tint, part, inspect.stack()[1].function))) if np.dot(g, n) < 0 and np.linalg.norm(g) > .5 else None; s.P += pts; s.N += list(normals) if normals else [n] * len(pts); s.UV += list(uv); s.C += [tint] * len(pts); s.L += [LAY[lay]] * len(pts); s.K += [part] * len(pts); s.I += [(b, b + i, b + i + 1) for i in range(1, len(pts) - 1)]; s.F += [(b, len(pts), noao)]
    def tris(s): return len(s.I)

class Face:
    """a wall's own frame: u along it to the right as you look at it from outside, y up, d out of it"""
    def __init__(f, S, o, U): f.S = S; f.o = np.asarray(o, 'f8'); f.U = np.asarray(U, 'f8'); f.n = np.cross(f.U, UP)
    def p(f, u, y, d): return f.o + f.U * u + UP * y + f.n * d
    def at(f, u, d=0.0): g = Face(f.S, f.p(u, 0, d), f.U); return g
    def turn(f, u, d, deg): c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); return Face(f.S, f.p(u, 0, d), f.U * c + f.n * s)      # (deg: swung so its right end comes forward)
    def quad(f, u0, u1, y0, y1, d, lay, tint=WHITE, part=OWN, vy=0.0, uv=None, n=None, d1=None):
        m = M[lay]; d1 = d if d1 is None else d1; f.S.poly([f.p(u0, y0, d), f.p(u1, y0, d), f.p(u1, y1, d1), f.p(u0, y1, d1)], lay, uv or [(u0 / m, (y0 - vy) / m), (u1 / m, (y0 - vy) / m), (u1 / m, (y1 - vy) / m), (u0 / m, (y1 - vy) / m)], tint, part, n)
    def box(f, u0, u1, y0, y1, d0, d1, lay, tint=WHITE, part=OWN, faces='flrtb', vy=0.0, swap=False):
        m = M[lay]; P = f.p; q = f.S.poly; w = (lambda a, b: (b / m, a / m)) if swap else (lambda a, b: (a / m, b / m)); Y0, Y1 = y0 - vy, y1 - vy
        if 'f' in faces: q([P(u0, y0, d1), P(u1, y0, d1), P(u1, y1, d1), P(u0, y1, d1)], lay, [w(u0, Y0), w(u1, Y0), w(u1, Y1), w(u0, Y1)], tint, part)
        if 'k' in faces: q([P(u1, y0, d0), P(u0, y0, d0), P(u0, y1, d0), P(u1, y1, d0)], lay, [w(u1, Y0), w(u0, Y0), w(u0, Y1), w(u1, Y1)], tint, part)
        if 'r' in faces: q([P(u1, y0, d1), P(u1, y0, d0), P(u1, y1, d0), P(u1, y1, d1)], lay, [w(-d1, Y0), w(-d0, Y0), w(-d0, Y1), w(-d1, Y1)], tint, part)
        if 'l' in faces: q([P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0)], lay, [w(d0, Y0), w(d1, Y0), w(d1, Y1), w(d0, Y1)], tint, part)
        if 't' in faces: q([P(u0, y1, d1), P(u1, y1, d1), P(u1, y1, d0), P(u0, y1, d0)], lay, [w(u0, -d1), w(u1, -d1), w(u1, -d0), w(u0, -d0)], tint, part)
        if 'b' in faces: q([P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1)], lay, [w(u0, d0), w(u1, d0), w(u1, d1), w(u0, d1)], tint, part)
    def tri(f, a, b, c, d, lay, tint=WHITE, part=OWN, vy=0.0): m = M[lay]; f.S.poly([f.p(*q, d) for q in (a, b, c)], lay, [(q[0] / m, (q[1] - vy) / m) for q in (a, b, c)], tint, part)

def bar(S, a, b, r, lay='plain', tint=BLACK, part=OWN, n=4, caps=False, spin=0.0):
    """a rail or pipe from a to b, n-sided (4: square), r half its thickness"""
    a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); w = nrm(b - a); s = nrm(np.cross(w, UP if abs(w[1]) < .9 else v3(1, 0, 0))); t = np.cross(s, w); L = np.linalg.norm(b - a); k = r / math.cos(math.pi / n) if n == 4 else r; A = [2 * math.pi * (i + .5) / n + spin for i in range(n)]; D = [s * math.cos(q) + t * math.sin(q) for q in A]; m = M[lay]
    for i in range(n):
        d0, d1 = D[i], D[(i + 1) % n]; u0, u1 = i * r * 2 / m, (i + 1) * r * 2 / m; S.poly([a + d1 * k, a + d0 * k, b + d0 * k, b + d1 * k], lay, [(u0, 0), (u1, 0), (u1, L / m), (u0, L / m)], tint, part, normals=None if n == 4 else [d1, d0, d0, d1], n=nrm(d0 + d1))
    if caps: S.poly([b + d * k for d in D[::-1]], lay, [(0, 0)] * n, tint, part, n=w)
def lathe(S, c, prof, lay, tint, part=OWN, n=10, half=None):
    A = [2 * math.pi * i / n for i in range(n + 1)] if half is None else [half[0] + (half[1] - half[0]) * i / n for i in range(n + 1)]; c = np.asarray(c, 'f8')
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        q = nrm(v3(y1 - y0, -(r1 - r0), 0)); nn = lambda a: v3(math.cos(a) * q[0], q[1], math.sin(a) * q[0])
        for a0, a1 in zip(A, A[1:]):
            e = lambda r, y, a: c + v3(math.cos(a) * r, y, math.sin(a) * r); P, N_ = [e(r0, y0, a1), e(r0, y0, a0), e(r1, y1, a0), e(r1, y1, a1)], [nn(a1), nn(a0), nn(a0), nn(a1)]
            if r1 < 1e-4: P, N_ = P[:3], N_[:3]
            elif r0 < 1e-4: P, N_ = P[1:], N_[1:]
            S.poly(P, lay, [(.5 + p[0] - c[0], .5 + p[2] - c[2]) for p in P], tint, part, normals=N_, n=N_[0])

# ---------------------------------------------------------------- walls, with holes for what's in them
def wall(F, u0, u1, y0, y1, holes, lay='lap', tint=WHITE, part=WALL, top=None, board=None):
    """a wall with holes [u0, u1, y0, y1] cut in it. near, lap boards are real: each stands out over the next one down. top(u): a gable's slope instead of a flat top"""
    S = F.S; vy = FL if lay in ('lap', 'timber', 'render') else 0.0; hs = [h for h in holes if h[1] > u0 and h[0] < u1] if S.lod == 0 else []; BRD = .2
    ys = {y0, y1} | {min(y1, max(y0, h[k])) for h in hs for k in (2, 3)}; boards = lay == 'lap' and S.lod == 0
    if boards: ys |= {FL + BRD * i for i in range(40) if y0 < FL + BRD * i < y1}
    elif S.lod == 0 and y0 >= FL: ys |= {y for y in (y0 + .3, y0 + .9, 2.2, 2.55) if y0 < y < y1}
    elif S.lod == 1 and y0 >= FL: ys |= {y for y in (y0 + .3, 2.45) if y0 < y < y1}
    ys = sorted(ys); ys = [y for i, y in enumerate(ys) if i == 0 or y - ys[i - 1] > 1e-4]
    for a, b in zip(ys, ys[1:]):
        m = (a + b) / 2; cut = sorted((max(u0, h[0]), min(u1, h[1])) for h in hs if h[2] < m < h[3]); s = u0; segs = []
        for c0, c1 in cut:
            if c0 > s + 1e-4: segs.append((s, c0))
            s = max(s, c1)
        if s < u1 - 1e-4: segs.append((s, u1))
        if S.lod == 0 and not boards: segs = [(c0 + (c1 - c0) * i / n, c0 + (c1 - c0) * (i + 1) / n) for c0, c1 in segs for n in (max(1, round((c1 - c0) / 1.5)),) for i in range(n)]      # (in smaller pieces: the shade by a step or under a roof stays where it is)
        for c0, c1 in segs:
            if boards:
                k = math.floor((m - FL) / BRD); f0, f1 = (a - FL) / BRD - k, (b - FL) / BRD - k; d0, d1 = .013 * (1 - f0), .013 * (1 - f1)
                if top is None: F.quad(c0, c1, a, b, d0, lay, tint, part, vy, d1=d1, n=F.n); 
                if top is None and f0 < .01: mm = M[lay]; S.poly([F.p(c0, a, 0), F.p(c1, a, 0), F.p(c1, a, d0), F.p(c0, a, d0)], lay, [(c0 / mm, .002), (c1 / mm, .002), (c1 / mm, .004), (c0 / mm, .004)], tuple(t * .55 for t in tint), part)
            else: F.quad(c0, c1, a, b, 0, lay, tint, part, vy)
def gable(F, u0, u1, y0, apex, lay, tint=WHITE, part=WALL, d=0.0, holes=()):
    """the three-cornered bit of wall under a roof's end: in boards when it's near; holes: panes cut out, by leaving out the middle [half width at the bottom, their top]"""
    S = F.S; c = (u0 + u1) / 2; vy = FL if lay in ('lap', 'timber', 'render') else 0.0; half = lambda y: (u1 - u0) / 2 * (apex - y) / (apex - y0); m = M[lay]; ys = [y0, apex]
    if S.lod == 0 and lay == 'lap': ys = sorted({y0, apex} | {FL + .2 * i for i in range(60) if y0 + .01 < FL + .2 * i < apex - .01})
    if S.lod == 0 and lay != 'lap': ys = [y0, y0 + .12, y0 + .4, y0 + .8, apex] if apex > y0 + 1 else ys
    if S.lod: holes = ()
    if holes: ys = sorted(set(ys) | {holes[1]} if holes[1] < apex else set(ys))
    for a, b in zip(ys, ys[1:]):
        ha, hb = half(a), half(b); k = math.floor(((a + b) / 2 - FL) / .2); f = lambda y: d + (.013 * (1 - ((y - FL) / .2 - k)) if S.lod == 0 and lay == 'lap' else 0)
        rows = [(c - ha, c + ha, c - hb, c + hb)]
        if holes:
            hh = lambda y: max(0.0, holes[0] * (holes[1] - y) / (holes[1] - y0))
            if hh(a) > 1e-3: rows = [(c - ha, c - hh(a), c - hb, c - hh(b)), (c + hh(a), c + ha, c + hh(b), c + hb)]
        for p0, p1, q0, q1 in rows:
            P = [F.p(p0, a, f(a)), F.p(p1, a, f(a))] + ([F.p(q1, b, f(b)), F.p(q0, b, f(b))] if q1 - q0 > 1e-3 else [F.p((q0 + q1) / 2, b, f(b))]); Q = [(p0, a), (p1, a)] + ([(q1, b), (q0, b)] if q1 - q0 > 1e-3 else [((q0 + q1) / 2, b)]); S.poly(P, lay, [(u / m, (y - vy) / m) for u, y in Q], tint, part, F.n)
            if S.lod == 0 and lay == 'lap' and a > y0 + .01: S.poly([F.p(p0, a, d), F.p(p1, a, d), F.p(p1, a, f(a)), F.p(p0, a, f(a))], lay, [(p0 / m, .002), (p1 / m, .002), (p1 / m, .004), (p0 / m, .004)], tuple(t * .55 for t in tint), part)

SERIAL = [0]
def flat(F, a, b, y0, y1, us, kind, part=TRIM, m=.055, t=.05, top=0.0, low=0.0, d=.016):
    """a window from over the road: its frame one white piece, its panes stood just off it (one picture across them all)"""
    n = SERIAL[0]; SERIAL[0] += 1; s = kind * 64 + n % 63; w, h = b - a, y1 - y0; tint = (min(1, w / 4), min(1, h / 4), s / 255); F.quad(a - .05, b + .05, y0 - .06, y1 + .05, d, 'upvc', WHITE, part); us = us if F.S.lod == 1 else [a, b]
    for i in range(len(us) - 1):
        l, r = us[i] + (t if i == 0 else m / 2), us[i + 1] - (t if i == len(us) - 2 else m / 2); lo, hi = y0 + t + low, y1 - t; F.S.poly([F.p(l, lo, d + .016), F.p(r, lo, d + .016), F.p(r, hi, d + .016), F.p(l, hi, d + .016)], 'plain', [((u - a) / w, (y - y0) / h) for u, y in ((l, lo), (r, lo), (r, hi), (l, hi))], tint, GLASS, noao=True)
    if top and F.S.lod == 1: F.quad(a, b, y1 - top - .03, y1 - top + .03, d + .028, 'upvc', WHITE, part)
def glass(F, u0, u1, y0, y1, d, kind=0, tris=None, no=None):
    """a sheet of window glass. kind 0: a window; 1: down to the floor; 2: obscure; 3: a front door's; 4: bare, nothing hung in it"""
    w, h = u1 - u0, y1 - y0; n = SERIAL[0] if no is None else no; SERIAL[0] += no is None; s = 255 if kind == 4 else kind * 64 + n % 63; tint = (min(1, w / 4), min(1, h / 4), s / 255)
    if tris: F.S.poly([F.p(u, y, d) for u, y in tris], 'plain', [((u - u0) / w, (y - y0) / h) for u, y in tris], tint, GLASS, noao=True)
    else: F.S.poly([F.p(u0, y0, d), F.p(u1, y0, d), F.p(u1, y1, d), F.p(u0, y1, d)], 'plain', [(0, 0), (1, 0), (1, 1), (0, 1)], tint, GLASS, noao=True)
def window(F, c, w, y0, y1, lights=(1, 1), opens=(), top=0.0, kind=0, surround=True, bars=0, sill=True, part=TRIM):
    """a window in its hole (the hole's [c - w/2, c + w/2, y0, y1]). lights: how the width's shared out; opens: which of them are opening casements; top: a row of little top-hung lights this deep"""
    S = F.S; a, b = c - w / 2, c + w / 2; R_ = -.075; fw = .055; E = lambda *q, **k: F.box(*q, 'upvc', WHITE, part, **k)
    tot = sum(lights); us = [a]
    for l in lights: us.append(us[-1] + w * l / tot)
    if S.lod: flat(F, a, b, y0, y1, us, kind, part, .07, .055, top); return
    dk = tuple(.8 for _ in range(3))
    for q in ((a, a, 1), (b, b, -1)): F.box(q[0] if q[2] > 0 else q[0] - 0, q[0] if q[2] > 0 else q[0], y0, y1, R_, .012, 'upvc', WHITE, part, faces='r' if q[2] > 0 else 'l')      # (the reveal: the thickness of the wall round it)
    F.box(a, b, y1, y1, R_, .012, 'upvc', WHITE, part, faces='b'); F.box(a, b, y0, y0, R_, .012, 'upvc', WHITE, part, faces='t')
    f1, f0 = R_ + .05, R_; glass(F, a, b, y0, y1, R_ + .012, kind)
    E(a, b, y1 - fw, y1, f0, f1, faces='fb'); E(a, b, y0, y0 + fw, f0, f1, faces='ft'); E(a, a + fw, y0 + fw, y1 - fw, f0, f1, faces='fr'); E(b - fw, b, y0 + fw, y1 - fw, f0, f1, faces='fl')
    for u in us[1:-1]: E(u - .03, u + .03, y0 + fw, y1 - fw, f0, f1, faces='flr')
    yt = y1 - top
    if top: E(a + fw, b - fw, yt - .025, yt + .025, f0, f1, faces='ftb')
    for i in range(len(lights)):
        l, r = us[i] + (fw if i == 0 else .03), us[i + 1] - (fw if i == len(lights) - 1 else .03)
        for lo, hi, on in (((yt + .025, y1 - fw, i in opens), (y0 + fw, yt - .025, False)) if top else ((y0 + fw, y1 - fw, i in opens),)):
            if not on: continue
            s = .042; e1 = f1 + .016
            E(l, r, hi - s, hi, f1, e1, faces='fbt'); E(l, r, lo, lo + s, f1, e1, faces='ftb'); E(l, l + s, lo + s, hi - s, f1, e1, faces='frl'); E(r - s, r, lo + s, hi - s, f1, e1, faces='flr')
            F.box((l + r) / 2 - .05, (l + r) / 2 + .05, lo + .01, lo + .028, e1, e1 + .02, 'plain', STEEL, METAL, faces='ftb') if top else None
        for k in range(bars): v = y0 + fw + (y1 - y0 - 2 * fw) * (k + 1) / (bars + 1); E(l, r, v - .01, v + .01, f0, f1 - .012, faces='f')
        if bars: m = (l + r) / 2; E(m - .01, m + .01, y0 + fw, y1 - fw, f0, f1 - .011, faces='f')
    if sill: F.box(a - .06, b + .06, y0 - .035, y0 + .002, R_, .075, 'upvc', WHITE, part, faces='flrtb')
    if surround: t = .085; e = .03; [F.box(*q, 0, e, 'upvc', WHITE, part, faces=k) for q, k in (((a - t, a, y0 - .035, y1), 'flr'), ((b, b + t, y0 - .035, y1), 'flr'), ((a - t - .02, b + t + .02, y1, y1 + min(.1, max(.02, SOF - y1 - .005))), 'flrb'))]; F.box(a - t, b + t, y0 - .11, y0 - .035, 0, .024, 'upvc', WHITE, part, faces='flrb')
def french(F, c, w, y1=2.7, leaves=2, side=0.0, kind=1, surround=True):
    """glass doors down to the floor; side: a fixed light each side this wide"""
    S = F.S; a, b = c - w / 2, c + w / 2; R_ = -.07; y0 = FL + .03; E = lambda *q, **k: F.box(*q, 'upvc', WHITE, TRIM, **k)
    us = ([a, a + side] if side else [a]) + [a + side + (w - 2 * side) * i / leaves for i in range(1, leaves)] + ([b - side, b] if side else [b])
    if S.lod: flat(F, a, b, y0, y1, us, kind, TRIM, .17, .09, 0, .06); return
    F.box(a, a, y0, y1, R_, .012, 'upvc', WHITE, TRIM, faces='r'); F.box(b, b, y0, y1, R_, .012, 'upvc', WHITE, TRIM, faces='l'); F.box(a, b, y1, y1, R_, .012, 'upvc', WHITE, TRIM, faces='b'); f0, f1 = R_, R_ + .05; no = SERIAL[0]; SERIAL[0] += 1; glass(F, a, b, y0, y1, R_ + .012, kind, no=no); fw = .05
    E(a, b, y1 - fw, y1, f0, f1, faces='fb'); E(a, a + fw, y0, y1 - fw, f0, f1, faces='fr'); E(b - fw, b, y0, y1 - fw, f0, f1, faces='fl'); F.box(a - .02, b + .02, y0 - .04, y0 + .02, R_, .06, 'plain', GREY, METAL, faces='ftlr')
    for i in range(len(us) - 1):
        l, r = us[i] + (fw if i == 0 else 0), us[i + 1] - (fw if i == len(us) - 2 else 0); fixed = side and i in (0, len(us) - 2); s = .05 if fixed else .085; e1 = f1 + (0 if fixed else .018); lo, hi = y0 + .02, y1 - fw; g = .004
        E(l + g, r - g, hi - s, hi, f0, e1, faces='fb'); E(l + g, r - g, lo, lo + s * 1.9, f0, e1, faces='ft'); E(l + g, l + s, lo, hi, f0, e1, faces='frl'); E(r - s, r - g, lo, hi, f0, e1, faces='flr')
    for m in ([(us[k] , 1 if k % 2 else -1) for k in range(1, len(us) - 1)] if not side else [((us[1] + us[-2]) / 2, 1)]):
        for sg in (-1, 1): h = m[0] + sg * .05; F.box(h - .014, h + .014, FL + .93, FL + 1.13, f1 + .018, f1 + .028, 'plain', STEEL, METAL, faces='flrtb'); F.box(min(h, h + sg * .1), max(h, h + sg * .1), FL + 1.02, FL + 1.04, f1 + .045, f1 + .06, 'plain', STEEL, METAL, faces='ftblr')
    if surround: t = .085; e = .03; [F.box(*q, 0, e, 'upvc', WHITE, TRIM, faces=k) for q, k in (((a - t, a, FL, y1), 'flr'), ((b, b + t, FL, y1), 'flr'), ((a - t - .02, b + t + .02, y1, y1 + .095), 'flrb'))]
def door(F, c, w=1.0, side=0, style=0, y1=2.7):
    """the front door. side: -1 / 1 a glazed strip beside it (.42 wide); style: 0 two panels under two panes, 1 a long narrow pane and grooves, 2 a big oval-ish pane over a panel"""
    S = F.S; sw = .42 if side else 0; a, b = c - w / 2, c + w / 2; A, B_ = a - (sw if side < 0 else 0), b + (sw if side > 0 else 0); R_ = -.06; E = lambda *q, **k: F.box(*q, 'upvc', WHITE, TRIM, **k); y0 = FL + .02
    if S.lod == 2: F.quad(A - .07, B_ + .07, y0, y1 + .06, .014, 'upvc', WHITE, TRIM); F.quad(a, b, y0, y1 - .04, .03, 'plain', WHITE, DOOR); glass(F, *((c - .27, c + .27, y0 + 1.05, y1 - .22) if style != 1 else (c - .1, c + .1, y0 + .4, y1 - .22)), .046, 3); return
    if S.lod == 1:
        F.quad(A - .07, B_ + .07, y0 - .02, y1 + .06, .014, 'upvc', WHITE, TRIM); F.quad(a + .03, b - .03, y0, y1 - .04, .028, 'plain', WHITE, DOOR)
        if side: glass(F, *((A + .04, a - .02) if side < 0 else (b + .02, B_ - .04)), y0 + .05, y1 - .05, .028, 3)
        glass(F, *((c - .3, c + .3, y0 + 1.15, y1 - .22) if style != 1 else (c - .09, c + .09, y0 + .45, y1 - .22)), .042, 3); return
    F.box(A, A, y0, y1, R_, .012, 'upvc', WHITE, TRIM, faces='r'); F.box(B_, B_, y0, y1, R_, .012, 'upvc', WHITE, TRIM, faces='l'); F.box(A, B_, y1, y1, R_, .012, 'upvc', WHITE, TRIM, faces='b'); f0, f1 = R_, R_ + .04; fw = .05
    E(A, B_, y1 - fw, y1, f0, f1, faces='fb'); E(A, A + fw, y0, y1 - fw, f0, f1, faces='fr'); E(B_ - fw, B_, y0, y1 - fw, f0, f1, faces='fl'); F.box(A - .04, B_ + .04, y0 - .05, y0 + .02, R_, .07, 'plain', GREY, METAL, faces='ftlr')
    if side: u = a if side < 0 else b; E(u - .03, u + .03, y0, y1 - fw, f0, f1, faces='flr'); glass(F, *((A + fw, a - .03) if side < 0 else (b + .03, B_ - fw)), y0 + .02, y1 - fw, R_ + .01, 3)
    l, r = (a + (fw if side >= 0 else .03)), (b - (fw if side <= 0 else .03)); m = (l + r) / 2; lo, hi = y0 + .02, y1 - fw; D = f0 + .022; G = lambda *q, **k: F.box(*q, 'timber' if 0 else 'upvc', WHITE, DOOR, **k)
    panes = {0: [(m - .29, m - .03, lo + 1.12, hi - .16), (m + .03, m + .29, lo + 1.12, hi - .16)], 1: [(m - .075, m + .075, lo + .34, hi - .2)], 2: [(m - .24, m + .24, lo + .98, hi - .15)]}[style]; sunk = {0: [(m - .31, m - .03, lo + .2, lo + .86), (m + .03, m + .31, lo + .2, lo + .86)], 1: [], 2: [(m - .27, m + .27, lo + .2, lo + .74)]}[style]
    wall_ = [(p[0], p[1], p[2], p[3]) for p in panes]; ys = sorted({lo, hi} | {p[k] for p in wall_ for k in (2, 3)})
    for y_a, y_b in zip(ys, ys[1:]):
        s = l
        for p in [p for p in wall_ if p[2] < (y_a + y_b) / 2 < p[3]] + [(r, r)]: F.quad(s, p[0], y_a, y_b, D, 'upvc', WHITE, DOOR); s = p[1]
    for p in panes: glass(F, *p, D - .004, 3); t = .022; [G(*q, D, D + .014, faces=k) for q, k in (((p[0] - t, p[1] + t, p[3], p[3] + t), 'ftblr'), ((p[0] - t, p[1] + t, p[2] - t, p[2]), 'ftblr'), ((p[0] - t, p[0], p[2], p[3]), 'flr'), ((p[1], p[1] + t, p[2], p[3]), 'flr'))]
    for p in sunk:
        t = .028; dk = (.72,) * 3; F.S.poly([F.p(p[0] + t, p[2] + t, D + .012), F.p(p[1] - t, p[2] + t, D + .012), F.p(p[1] - t, p[3] - t, D + .012), F.p(p[0] + t, p[3] - t, D + .012)], 'upvc', [(0, 0), (.3, 0), (.3, .6), (0, .6)], WHITE, DOOR); o = [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])]; i_ = [(p[0] + t, p[2] + t), (p[1] - t, p[2] + t), (p[1] - t, p[3] - t), (p[0] + t, p[3] - t)]
        for k in range(4): q, w_ = o[k], o[(k + 1) % 4]; e, g = i_[(k + 1) % 4], i_[k]; F.S.poly([F.p(*q, D + .001), F.p(*w_, D + .001), F.p(*e, D + .012), F.p(*g, D + .012)], 'upvc', [(0, 0), (.3, 0), (.3, .03), (0, .03)], (.86,) * 3, DOOR)
    if style == 1: [F.box(l + .02, r - .02, lo + y - .006, lo + y + .006, D, D + .003, 'plain', (.35,) * 3, DOOR, faces='f') for y in (.3, .62, .94, 1.26, 1.58)]
    F.box(m - .14, m + .14, lo + .93, lo + .99, D, D + .012, 'plain', STEEL, METAL, faces='flrtb'); h = r - .07; F.box(h - .018, h + .018, lo + .86, lo + 1.12, D, D + .012, 'plain', STEEL, METAL, faces='flrtb'); F.box(h - .13, h + .01, lo + 1.02, lo + 1.043, D + .035, D + .052, 'plain', STEEL, METAL, faces='ftblr')
    t = .085; [F.box(*q, 0, .03, 'upvc', WHITE, TRIM, faces=k) for q, k in (((A - t, A, FL, y1), 'flr'), ((B_, B_ + t, FL, y1), 'flr'), ((A - t - .02, B_ + t + .02, y1, y1 + .095), 'flrb'))]

# ---------------------------------------------------------------- roofs
TC = .3      # (a course of tiles)
def slope(S, o, e, up, poly, lay='tiles', part=ROOF, tint=WHITE, thick=.028, v0=0.0, verge=(False, False)):
    """one side of a roof. o: the start of its eaves; e: along them, to the right as you look up at it; up: up the slope; poly: its outline in (along, up). near: every course of tiles stands out over the next one down"""
    n = nrm(np.cross(e, up)); m = M[lay]; P = lambda a, b, d=0.0: o + e * a + up * b + n * d; uv = lambda a, b: (a / m, (b + v0) / m)
    if S.lod: S.poly([P(a, b, .012) for a, b in poly], lay, [uv(a, b) for a, b in poly], tuple(t * .75 for t in tint), part, n); return      # (.75: what the shadows under the real courses come to)
    bs = [b for _, b in poly]; lo, hi = min(bs), max(bs); cuts = sorted({lo, hi} | {b for b in bs} | {TC * k - v0 for k in range(80) if lo + .02 < TC * k - v0 < hi - .02}); cuts = [c for i, c in enumerate(cuts) if i == 0 or c - cuts[i - 1] > 1e-3]
    def span(b):
        xs = []
        for (a0, b0), (a1, b1) in zip(poly, poly[1:] + poly[:1]):
            if abs(b1 - b0) < 1e-9: xs += [a0, a1] if abs(b - b0) < 1e-6 else []
            elif min(b0, b1) - 1e-6 <= b <= max(b0, b1) + 1e-6: xs.append(a0 + (a1 - a0) * (b - b0) / (b1 - b0))
        return min(xs), max(xs)
    for b0, b1 in zip(cuts, cuts[1:]):
        k = math.floor((b0 + 1e-6 + v0) / TC); f = lambda b: thick * (1 - ((b + v0) / TC - k)); l0, r0 = span(b0 + 1e-7); l1, r1 = span(b1 - 1e-7); d0, d1 = f(b0), max(0, f(b1)); pts = [(l0, b0, d0), (r0, b0, d0)] + ([(r1, b1, d1), (l1, b1, d1)] if r1 - l1 > 1e-3 else [((l1 + r1) / 2, b1, d1)]); S.poly([P(*q) for q in pts], lay, [uv(q[0], q[1]) for q in pts], tint, part, n)
        if (b0 + v0) / TC - k < .02 or b0 == lo: z = -.02 if b0 == lo else 0.0; S.poly([P(l0, b0, z), P(r0, b0, z), P(r0, b0, d0), P(l0, b0, d0)], lay, [uv(l0, b0 + .006), uv(r0, b0 + .006), uv(r0, b0 + .016), uv(l0, b0 + .016)], tuple(t * .8 for t in tint), part)
        for on, x0, x1, sg in ((verge[0], l0, l1, -1), (verge[1], r0, r1, 1)):
            if on: q = [P(x0, b0, -.02), P(x0, b0, d0), P(x1, b1, d1), P(x1, b1, -.02)]; S.poly(q if sg > 0 else q[::-1], lay, [uv(0, 0)] * 4, tuple(t * .62 for t in tint), part)
def ridge(S, a, b, n1, n2, part=ROOF, r=.13, step=.5, tint=(.86,) * 3):
    """ridge or hip tiles from a to b, lying over two slopes (their outward normals n1, n2)"""
    a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); L = np.linalg.norm(b - a); w = (b - a) / L; top = nrm(n1 + n2); s1 = np.cross(n1, w); s1 = s1 if np.dot(s1, n2) < np.dot(-s1, n2) else -s1; s2 = np.cross(n2, w); s2 = s2 if np.dot(s2, n1) < np.dot(-s2, n1) else -s2; k = 1 if S.lod else max(1, round(L / step))
    if S.lod == 2: return
    for i in range(k):
        p, q = a + w * L * i / k, a + w * L * (i + 1) / k; g, h = (.075, .058) if S.lod == 0 else (.066, .066)
        for s, n in ((s1, n1), (s2, n2)):
            Q = [p + top * g, p + s * r + n * (g - .045), q + s * r + n * (h - .045), q + top * h]; Q = Q if np.dot(np.cross(Q[1] - Q[0], Q[2] - Q[0]), n) > 0 else Q[::-1]; S.poly(Q, 'plain', [(0, 0), (.1, 0), (.1, .4), (0, .4)], tuple(t * .62 for t in tint), part, nrm(n + top * .35))
            if S.lod == 0: e = [p + top * g, p + s * r + n * (g - .045), p]; e = e if np.dot(np.cross(e[1] - e[0], e[2] - e[0]), -w) > 0 else e[::-1]; S.poly(e, 'plain', [(0, 0)] * 3, tuple(t * .4 for t in tint), part, -w)
def eaves(S, a, b, out, gut=BLACK, part=OWN, fas=TRIM, soffit=OV, ends=(1, 1)):
    """the boarding under a roof's edge, its fascia and its gutter: a to b along the edge, out: which way is outwards"""
    a, b, out = np.asarray(a, 'f8'), np.asarray(b, 'f8'), np.asarray(out, 'f8'); U = nrm(b - a); L = np.linalg.norm(b - a); F = Face(S, v3(a[0], 0, a[2]), U); assert np.dot(F.n, out) > .9; yt = a[1]
    if S.lod == 2: F.quad(0, L, SOF - .02, yt + .02, 0, 'upvc', WHITE, fas); return
    F.box(0, L, SOF - .03, yt + .005, -.025, 0, 'upvc', WHITE, fas, faces='fb'); S.poly([F.p(0, SOF, -soffit), F.p(L, SOF, -soffit), F.p(L, SOF, -.02), F.p(0, SOF, -.02)], 'upvc', [(0, 0), (L, 0), (L, .35), (0, .35)], (.92,) * 3, fas)
    if S.lod == 1: F.box(-.02, L + .02, yt - .09, yt - .005, 0, .1, 'plain', gut, part, faces='fb'); return
    A = [math.pi + math.pi * i / 4 for i in range(5)]; r = .058; c = (yt - .02, .066); pt = lambda u, t, k=1.0: F.p(u, c[0] + math.sin(t) * r * k, c[1] + math.cos(t) * r * k)
    for t0, t1 in zip(A, A[1:]): nn = lambda t: F.n * math.cos(t) + UP * math.sin(t); S.poly([pt(-.03, t0), pt(L + .03, t0), pt(L + .03, t1), pt(-.03, t1)], 'plain', [(0, 0)] * 4, gut, part, normals=[nn(t0), nn(t0), nn(t1), nn(t1)], n=nn((t0 + t1) / 2))
    F.quad(-.03, L + .03, c[0] - r * .55, c[0] - r * .5, c[1] + r * .8, 'plain', tuple(g * .3 for g in gut), part, d1=c[1] - r * .8, n=UP)
    for u, sg in ((-.03, -1), (L + .03, 1)): q = [pt(u, t) for t in A]; S.poly(q if sg < 0 else q[::-1], 'plain', [(0, 0)] * 5, gut, part, n=U * sg)
def pipe(S, x, z, out, gut=BLACK, part=OWN, top=None):      # (a downpipe, swan-necked in under the eaves)
    r = .036; out = np.asarray(out, 'f8'); w = v3(x, 0, z) + out * .05; n = 6 if S.lod == 0 else 3
    if S.lod == 2: return
    bar(S, w + UP * .06, w + UP * (SOF - .3), r, 'plain', gut, part, n)
    if S.lod == 0: bar(S, w + UP * (SOF - .3), w + out * (OV - .02) + UP * SOF, r, 'plain', gut, part, n); bar(S, w + UP * .14, w + UP * .02 + out * .09, r, 'plain', gut, part, n); [bar(S, w + UP * (y - .03), w + UP * (y + .03), r * 1.35, 'plain', gut, part, n) for y in (.7, 1.6, SOF - .35)]
def verge(S, F, half, apex, u=0.0, ov=OV, drop=.2, fas=TRIM, d=None, finial=False, bottom=None):
    """the boards up a gable's two edges, and the boarding under its overhang. half: from the middle to the roof's edge, along the wall; apex: the top of the roof there"""
    d = ov if d is None else d; yb = bottom if bottom is not None else apex - half * TAN; k = (apex - yb) / half
    for sg in (-1, 1):
        a, b = (u + sg * half, yb), (u, apex); pts = lambda e, dd: [F.p(a[0], a[1] - e, dd), F.p(b[0], b[1] - e, dd)]; up0, up1 = pts(.0, d), pts(drop, d); q = [up1[0], up1[1], up0[1], up0[0]]; q = q if sg < 0 else q[::-1]; L = math.hypot(half, apex - yb); t = [(0, 0), (L, 0), (L, .2), (0, .2)]; S.poly(q, 'upvc', t if sg < 0 else t[::-1], WHITE, fas, F.n)
        if S.lod < 2:
            bk0, bk1 = pts(.0, d - .03), pts(drop, d - .03); q = [bk1[0], bk1[1], up1[1], up1[0]]; q = q if sg < 0 else q[::-1]; S.poly(q, 'upvc', [(0, 0), (L, 0), (L, .03), (0, .03)], (.85,) * 3, fas)
            in0, in1 = pts(.06, 0), pts(.06, d - .02); q = [in0[0], in0[1], in1[1], in1[0]]; q = q if sg < 0 else q[::-1]; S.poly(q, 'upvc', [(0, 0), (L, 0), (L, .35), (0, .35)], (.9,) * 3, fas)
    if finial and S.lod == 0: F.box(u - .05, u + .05, apex - .5, apex + .12, d - .01, d + .05, 'upvc', WHITE, fas, faces='flrtb')
def mainroof(S, L, hipL, hipR, lay='tiles', gut=BLACK, gpart=OWN, fas=TRIM):
    hx = L / 2; xa, xb = -hx - OV, hx + OV; zf = HZ + OV; hd = zf; yr = YE + hd * TAN; k = 1 / COS; sl = hd * k; ra, rb = (xa + hd if hipL else xa), (xb - hd if hipR else xb); W = xb - xa; up = lambda s: v3(0, TAN, -s) * COS
    slope(S, v3(xa, YE, zf), v3(1, 0, 0), up(1), [(0, 0), (W, 0), (rb - xa, sl), (ra - xa, sl)], lay, verge=(not hipL, not hipR)); slope(S, v3(xb, YE, -zf), v3(-1, 0, 0), up(-1), [(0, 0), (W, 0), (xb - ra, sl), (xb - rb, sl)], lay, verge=(not hipR, not hipL)); eaves(S, (xa, YE, zf), (xb, YE, zf), (0, 0, 1), gut, gpart, fas); eaves(S, (xb, YE, -zf), (xa, YE, -zf), (0, 0, -1), gut, gpart, fas); nf, nb = nrm(v3(0, 1, TAN)), nrm(v3(0, 1, -TAN)); ridge(S, (ra, yr, 0), (rb, yr, 0), nf, nb)
    for hip, x, s, r in ((hipL, xa, -1, ra), (hipR, xb, 1, rb)):
        if hip: slope(S, v3(x, YE, s * zf), v3(0, 0, -s), v3(-s, TAN, 0) * COS, [(0, 0), (2 * zf, 0), (zf, sl)], lay); eaves(S, (x, YE, s * zf), (x, YE, -s * zf), (s, 0, 0), gut, gpart, fas); nh = nrm(v3(s, 0, 0) * TAN + UP); ridge(S, (x, YE, zf), (r, yr, 0), nf, nh, step=.42); ridge(S, (x, YE, -zf), (r, yr, 0), nb, nh, step=.42)
        else: verge(S, Face(S, (s * hx, 0, 0), (0, 0, -s)), zf, yr + .015, fas=fas, bottom=YE + .015)
    return dict(yr=yr, ra=ra, rb=rb)
MAIN = lambda z: YE + (HZ + OV - abs(z)) * TAN      # (how high the main roof is at z)
def crossgable(S, x, w, out, pitch=30, lay='tiles', wlay='lap', wtint=WHITE, wpart=WALL, ov=.25, fas=TRIM, eave=None, glassy=False, vent=True, gpart=TRIM, y0=EAVE - .27, holes=None):
    """a gable to the front, its ridge running back into the main roof: x its middle, w how wide its wall, out how far it stands forward of the front wall"""
    t = math.tan(math.radians(pitch)); half = w / 2 + ov; e = eave or YE; apex = e + half * t; zf = HZ + out + ov; cs = math.cos(math.radians(pitch)); back = lambda y: HZ + OV - (y - YE) / TAN; F = Face(S, (x, 0, HZ + out), (1, 0, 0))
    for s in (-1, 1): o = v3(x + s * half, e, zf if s > 0 else back(e)); d = v3(0, 0, -s); run = zf - back(e); rb = zf - back(apex); sl = half / cs; poly = [(0, 0), (run, 0), (rb, sl), (0, sl)] if s > 0 else [(0, 0), (run, 0), (run, sl), (run - rb, sl)]; slope(S, o, d, v3(-s, t, 0) * cs, poly, lay, verge=(s > 0, s < 0))
    ridge(S, (x, apex, zf), (x, apex, back(apex) + .02), nrm(v3(t, 1, 0)), nrm(v3(-t, 1, 0))); verge(S, F, half, apex + .015, ov=ov, bottom=e + .015, fas=fas, finial=False); top = apex - ov * 0 - .02; wb = w / 2; ya = e + (half - wb) * t
    if out > .02:
        wall_y = y0
        gable(F, -wb - (wall_y - ya) * 0, wb, ya - .001, ya + wb * t, wlay, wtint, wpart, holes=holes or ())
    else: gable(F, -wb, wb, ya, ya + wb * t, wlay, wtint, wpart, d=.02, holes=holes or ())
    return dict(apex=apex, F=F, ya=ya, t=t, zf=zf, half=half, e=e)
def leanto(S, F, u0, u1, y0, y1, d1, lay='tiles', ends=True):      # (a little roof against the wall: over a bay)
    r = math.hypot(d1, y1 - y0); o = F.p(u0, y0, d1); up = (F.p(u0, y1, 0) - o) / r; slope(S, o, F.U, up, [(0, 0), (u1 - u0, 0), (u1 - u0, r), (0, r)], lay, thick=.02)

# ---------------------------------------------------------------- what stands round a home
def skirt(F, u0, u1, lay, tint, part=OWN, holes=(), vents=2, d=-.03):
    S = F.S; wall(F, u0, u1, 0, FL - .035, list(holes), lay, tint, part)
    if S.lod == 2: return
    F.box(u0, u1, FL - .04, FL + .012, d, .026, 'upvc', WHITE, TRIM, faces='ftb')
    if S.lod: return
    n = max(1, int((u1 - u0) / 4))
    for i in range(n):
        u = u0 + (u1 - u0) * (i + .5) / n
        if any(h[0] - .2 < u < h[1] + .2 for h in holes): continue
        F.box(u - .115, u + .115, .3, .45, 0, .012, 'plain', BLACK, OWN, faces='flrtb'); [F.quad(u - .1, u + .1, .312 + k * .026, .328 + k * .026, .013, 'plain', GREY, OWN, d1=.022, n=nrm(F.n + UP * .4)) for k in range(5)]
def corners(S, hx, hz, y0=FL, y1=SOF, part=TRIM):
    if S.lod == 2: return
    for sx in (-1, 1):
        for sz in (-1, 1):
            t = .1; F = Face(S, (sx * hx, 0, sz * hz), (sz, 0, 0)); u0, u1 = (-t, .022) if sx * sz > 0 else (-.022, t); F.box(u0, u1, y0, y1, 0, .024, 'upvc', WHITE, part, faces='flr'); G = Face(S, (sx * hx, 0, sz * hz), (0, 0, -sx)); u0, u1 = (-.0, t) if sx * sz > 0 else (-t, .0); G.box(u0, u1, y0, y1, 0, .022, 'upvc', WHITE, part, faces='flr')
def lampwall(F, u, y=2.25):
    if F.S.lod: return
    F.box(u - .045, u + .045, y - .1, y + .1, 0, .03, 'plain', BLACK, OWN, faces='flrtb'); c = F.p(u, y - .13, .09); bar(F.S, c, c + UP * .22, .048, 'plain', BLACK, OWN, 6, True); bar(F.S, c + UP * .02, c + UP * .11, .05, 'plain', lin('ffe9c0'), GLOW, 6)
def meter(F, u, y=.95):
    if F.S.lod == 2: return
    F.box(u - .21, u + .21, y, y + .58, 0, .09, 'upvc', (.88,) * 3, OWN, faces='flrtb')
    if F.S.lod == 0: F.box(u - .185, u + .185, y + .03, y + .55, .09, .098, 'upvc', (.95,) * 3, OWN, faces='flrtb'); F.box(u + .13, u + .16, y + .27, y + .31, .098, .108, 'plain', BLACK, OWN, faces='flrtb')
def flue(F, u, y=2.35):
    if F.S.lod == 2: return
    c = F.p(u, y, 0); bar(F.S, c, c + F.n * .22, .05, 'plain', (.8,) * 3, OWN, 8 if F.S.lod == 0 else 4, True)
    if F.S.lod == 0: bar(F.S, c, c + F.n * .012, .085, 'plain', (.85,) * 3, OWN, 8, True); bar(F.S, c + F.n * .14, c + F.n * .17, .062, 'plain', BLACK, OWN, 8, True)
def plate(F, u, y=2.0, w=.24, h=.17):
    if F.S.lod < 2: F.box(u - w / 2, u + w / 2, y - h / 2, y + h / 2, 0, .018, 'plain', lin('33373b'), OWN, faces='flrtb')
def dish(S, p, out, up=.35):
    if S.lod == 2: return
    p, out = np.asarray(p, 'f8'), nrm(np.asarray(out, 'f8')); q = nrm(out + UP * up); s = nrm(np.cross(UP, q)); t = np.cross(q, s); c = p + out * .28 + UP * .12; n = 12 if S.lod == 0 else 6; R0 = .29; G = lin('5b5f63')
    for a0, a1 in zip(range(n), range(1, n + 1)):
        e = lambda a, r, d: c + (s * math.cos(a * 2 * math.pi / n) + t * math.sin(a * 2 * math.pi / n) * 1.12) * r + q * d
        for r0, r1, d0, d1 in (((0, .17, 0, .03), (.17, R0, .03, .085)) if S.lod == 0 else ((0, R0, 0, .085),)):
            Q = [e(a0, r0, d0), e(a0, r1, d1), e(a1, r1, d1), e(a1, r0, d0)]; Q = Q if r0 else Q[:3]; S.poly(Q[::-1] if np.dot(np.cross(Q[1] - Q[0], Q[2] - Q[0]), q) < 0 else Q, 'plain', [(0, 0)] * len(Q), G); Q = [v - q * .006 for v in Q]; S.poly(Q if np.dot(np.cross(Q[1] - Q[0], Q[2] - Q[0]), q) < 0 else Q[::-1], 'plain', [(0, 0)] * len(Q), G)
    if S.lod == 0: bar(S, p, c - q * .01, .018, 'plain', G, OWN, 6); bar(S, c - t * R0 * 1.05, c - t * .1 + q * .33, .009, 'plain', G, OWN, 4); f = c - t * .1 + q * .33; bar(S, f, f - q * .1, .028, 'plain', lin('d8d8d4'), OWN, 6, True)
def gas(S, x, z, out, cols=('c8622c', 'c8622c')):      # (two tall bottles of gas by the back wall)
    if S.lod == 2: return
    s = np.cross(UP, out)
    for i, h in enumerate(cols): c = v3(x, 0, z) + np.asarray(out) * .22 + s * (i - .5) * .44; lathe(S, c, [(.17, .02), (.185, .06), (.185, 1.12), (.14, 1.24), (.05, 1.29)] if S.lod == 0 else [(.185, 0), (.185, 1.15), (.05, 1.29)], 'upvc', lin(h), OWN, 12 if S.lod == 0 else 5); (lathe(S, c, [(.1, 1.24), (.1, 1.4)], 'plain', lin(h), OWN, 8), bar(S, c + UP * 1.28, c + UP * 1.36, .03, 'plain', STEEL, METAL, 6)) if S.lod == 0 else None
def velux(S, x, up, w=.6, h=.8, side=1):      # (a window in the roof: up = how far up the slope its middle is)
    if S.lod == 2: return
    o = v3(x, YE + up * COS * TAN, side * (HZ + OV - up * COS)); e = v3(side, 0, 0); u = v3(0, TAN, -side) * COS; n = np.cross(e, u); P = lambda a, b, d: o + e * a + u * b + n * d; w, h = w / 2, h / 2; d = .07
    Q = lambda pts, tint, part=OWN, lay='plain': S.poly(pts, lay, [(0, 0)] * len(pts), tint, part)
    for a, b, a1, b1 in ((-w, -h, w, -h), (w, -h, w, h), (w, h, -w, h), (-w, h, -w, -h)): Q([P(a, b, -.05), P(a1, b1, -.05), P(a1, b1, d), P(a, b, d)], BLACK)
    i = .055; Q([P(-w, -h, d), P(w, -h, d), P(w, h, d), P(-w, h, d)], BLACK); S.poly([P(-w + i, -h + i, d + .004), P(w - i, -h + i, d + .004), P(w - i, h - i, d + .004), P(-w + i, h - i, d + .004)], 'plain', [(0, 0), (1, 0), (1, 1), (0, 1)], (w / 2, h / 2, 1.0), GLASS, noao=True)
def solar(S, x0, nx, ny, up0=.9, side=1):
    w, h = 1.13, 1.0 if ny == 3 else 1.72; T_ = lin('0d1626')
    for i in range(nx):
        for j in range(ny):
            o = v3(x0 + side * i * (w + .02), YE + (up0 + j * (h + .02)) * COS * TAN, side * (HZ + OV - (up0 + j * (h + .02)) * COS)); e = v3(side, 0, 0); u = v3(0, TAN, -side) * COS; n = np.cross(e, u); P = lambda a, b, d: o + e * a + u * b + n * d; d = .11
            if S.lod == 0:
                for a, b, a1, b1 in ((0, 0, w, 0), (w, 0, w, h), (w, h, 0, h), (0, h, 0, 0)): S.poly([P(a, b, .06), P(a1, b1, .06), P(a1, b1, d), P(a, b, d)], 'plain', [(0, 0)] * 4, lin('1b1d20'))
                S.poly([P(0, 0, d), P(w, 0, d), P(w, h, d), P(0, h, d)], 'plain', [(0, 0)] * 4, lin('1b1d20')); k = .018
                for a in range(3):
                    for b in range(4): S.poly([P(k + (w - k) * a / 3, k + (h - k) * b / 4, d + .003), P((w - k) * (a + 1) / 3, k + (h - k) * b / 4, d + .003), P((w - k) * (a + 1) / 3, (h - k) * (b + 1) / 4, d + .003), P(k + (w - k) * a / 3, (h - k) * (b + 1) / 4, d + .003)], 'upvc', [(0, 0)] * 4, T_)
    if S.lod: W_, H_ = nx * (w + .02), ny * (h + .02); o = v3(x0, YE + up0 * COS * TAN, side * (HZ + OV - up0 * COS)); e = v3(side, 0, 0); u = v3(0, TAN, -side) * COS; n = np.cross(e, u); S.poly([o + e * a + u * b + n * .1 for a, b in ((0, 0), (W_, 0), (W_, H_), (0, H_))], 'upvc', [(0, 0)] * 4, tuple(t * 1.2 for t in T_))

GL = []      # (the see-through glass, kept to one side)
def fence(S, pts, kind, y=FL, tint=BLACK, h=1.0, part=OWN):
    """a deck's balustrade along pts [(x, z)...]. kind: glass (square posts up from the ground, a sheet of glass between each two), balusters (thin ones, by some steps), slats (square posts, a rail top and bottom, uprights between)"""
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        a, b = v3(x0, y, z0), v3(x1, y, z1); L = np.linalg.norm(b - a); w = (b - a) / L; F = Face(S, a, w); post = kind != 'balusters'; n = max(1, round(L / (1.55 if post else 1.35))); r = .046 if post else .024; lay = 'plain'; hp = h + (.09 if post else 0); dn = y - .01 if post else 0
        for i in range(n + 1):
            p = a + w * L * i / n; q = p - UP * dn; H_ = hp + dn
            if S.lod == 0:
                bar(S, q, q + UP * H_, r, lay, tint, part, 4, not post)
                if post: G = Face(S, p, w); G.box(-r - .008, r + .008, hp, hp + .022, -r - .008, r + .008, lay, tint, part, faces='fklrtb')
            else: (Face(S, q, w).quad(-r, r, 0, H_, r if S.lod == 1 else 0, lay, tint, part), Face(S, q, -w).quad(-r, r, 0, H_, r if S.lod == 1 else 0, lay, tint, part))
        if kind == 'glass':
            for i in range(n):
                u0, u1 = L * i / n + r + .004, L * (i + 1) / n - r - .004; GL.append([F.p(u0, .05, 0), F.p(u1, .05, 0), F.p(u1, h, 0), F.p(u0, h, 0)])
                if S.lod < 2: F.box(u0, u1, h - .008, h + .004, -.006, .006, 'plain', (.52, .66, .62), OWN, faces='fkt' if S.lod == 0 else 'fk')      # (the glass's own bright edge)
                else: F.quad(u0, u1, h - .03, h, 0, 'plain', (.4, .5, .48), OWN); Face(S, b, -w).quad(L - u1, L - u0, h - .03, h, 0, 'plain', (.4, .5, .48), OWN)
            continue
        if S.lod == 2: F.quad(0, L, h - .05, h + .01, 0, lay, tint, part); Face(S, b, -w).quad(0, L, h - .05, h + .01, 0, lay, tint, part); continue
        F.box(0, L, h - .035, h + .012, -.032, .032, lay, tint, part, faces='fktb' if S.lod == 0 else 'fkt'); F.box(0, L, .1, .14, -.015, .015, lay, tint, part, faces='fktb'); m = max(2, round(L / .12)); wd = .016 if post else .009
        for i in range(m): u = L * (i + .5) / m; (bar(S, F.p(u, .14, 0), F.p(u, h - .035, 0), wd, lay, tint, part, 4) if S.lod == 0 else F.quad(u - wd, u + wd, .14, h - .035, 0, lay, tint, part))
def deckbox(S, x0, x1, z0, z1, tint=GREY, sides='flr', y=FL - .02, side_lay='deck', side_tint=None, along='x', top='deck'):
    """a raised deck: its boards on top, boarded in round the sides (f front, k back, l left, r right)"""
    m = M[top]; st = side_tint or (BOARD if side_lay == 'deck' else tuple(t * .9 for t in tint)); F = Face(S, (0, 0, 0), (1, 0, 0)); uv = (lambda x, z: (x / m, -z / m)) if along == 'x' else (lambda x, z: (z / m, x / m)); nx, nz = (max(1, round((x1 - x0) / 1.1)), max(2, round((z1 - z0) / 1.1))) if S.lod == 0 else (1, 1); X, Z_ = np.linspace(x0, x1, nx + 1), np.linspace(z0, z1, nz + 1)
    for a0, a1 in zip(X, X[1:]):
        for b0, b1 in zip(Z_, Z_[1:]): S.poly([v3(a0, y, b1), v3(a1, y, b1), v3(a1, y, b0), v3(a0, y, b0)], top, [uv(a0, b1), uv(a1, b1), uv(a1, b0), uv(a0, b0)], tint)
    for s in sides:
        G, a, b = {'f': (Face(S, (0, 0, z1), (1, 0, 0)), x0, x1), 'k': (Face(S, (0, 0, z0), (-1, 0, 0)), -x1, -x0), 'r': (Face(S, (x1, 0, 0), (0, 0, -1)), -z1, -z0), 'l': (Face(S, (x0, 0, 0), (0, 0, 1)), z0, z1)}[s]; G.quad(a, b, 0, y - (.0 if S.lod == 2 else .1), -.02 if S.lod < 2 else 0, side_lay, st, OWN)
        if S.lod < 2: G.box(a, b, y - .11, y + .004, -.02, .022, 'plain', tuple(t * .7 for t in BOARD) if side_lay == 'deck' else tuple(t * .62 for t in tint), OWN, faces='ftb' + ('lr' if S.lod == 0 else ''))
def steps(S, x, z, w, out, n=4, tint=GREY, rail=BLACK, lay='kerb', both=True, y=FL, rpart=OWN, brick=None):
    """steps down from y at (x, z), w wide, going out (a unit vector); a handrail either side"""
    out = np.asarray(out, 'f8'); U = np.cross(UP, out); F = Face(S, v3(x, 0, z), U); g = .28; h = y / n; wood = lay == 'deck' and not brick; brick = ('deck', BOARD) if wood else brick
    if S.lod == 2: q = [F.p(-w / 2, y - h * .5, 0), F.p(-w / 2, 0, g * n), F.p(w / 2, 0, g * n), F.p(w / 2, y - h * .5, 0)]; S.poly(q, lay, [(0, 0), (0, .5), (.5, .5), (.5, 0)], tuple(t * .7 for t in tint)); return
    for i in range(n - 1): F.box(-w / 2, w / 2, 0 if S.lod else 0, y - h * (i + 1), g * i, g * (i + 1), *(brick or (lay, tint)), OWN, faces='flr' + ('' if S.lod == 0 else 't')) ; (F.box(-w / 2 - .012, w / 2 + .012, y - h * (i + 1) - .035, y - h * (i + 1) + .004, g * i, g * (i + 1) + .018, lay, tuple(min(1, t * 1.12) for t in tint), OWN, faces='flrtb') if S.lod == 0 else None)
    if wood:      # (square posts at the top and the bottom, a square rail down between them, three uprights)
        reach = g * (n - 1); r = .046
        for s in ((-1, 1) if both else (1,)):
            u = s * (w / 2 + .03); t, f = F.p(u, 0, .02), F.p(u, 0, reach - .02); T, B_ = y + .98, h * .75 + 1.0; [bar(S, q, q + UP * (H_ + .1), r, 'plain', rail, rpart, 4, True) for q, H_ in ((t, T), (f, B_))]; bar(S, t + UP * (T - .03), f + UP * (B_ - .03), .034, 'plain', rail, rpart, 4)
            if S.lod == 0: bar(S, t + UP * (y + .1), f + UP * (h * .75 + .14), .02, 'plain', rail, rpart, 4); [bar(S, t + (f - t) * k / 4 + UP * (y + .1 + (h * .75 + .04 - y) * k / 4), t + (f - t) * k / 4 + UP * (T - .03 + (B_ - T) * k / 4), .013, 'plain', rail, rpart, 4) for k in (1, 2, 3)]
        return
    reach = g * (n - 1)
    for s in ((-1, 1) if both else (1,)):
        u = s * (w / 2 - .03 + (.05 if S.lod == 0 else .05)); a, b = F.p(u, y + .92, .03), F.p(u, h * .6 + .92, reach - .04); r = .021; q = 6 if S.lod == 0 else 3; bar(S, F.p(u, y - h * 1.2, .03), a, r, 'plain', rail, rpart, q); bar(S, F.p(u, 0, reach - .04), b, r, 'plain', rail, rpart, q); bar(S, a, b + nrm(b - a) * .12, r * 1.15, 'plain', rail, rpart, q, True)
        if S.lod == 0: m = 4; [bar(S, F.p(u, max(.02, y - h * (1 + (n - 1.2) * (k / m)) + .02), .03 + (reach - .07) * k / m), a + (b - a) * k / m, .008, 'plain', rail, rpart, 4) for k in range(1, m)]; bar(S, F.p(u, y + .5, .03), F.p(u, h * .6 + .5, reach - .04), .011, 'plain', rail, rpart, 4)
def porch(S, x, w=1.9, out=1.3, pitch=30, posts=True, lay='tiles', wlay='lap', wpart=TRIM, y=FL, eave=2.86, fas=TRIM):
    """a little gabled roof over the front door on two posts, its ridge running back into the main roof"""
    t = math.tan(math.radians(pitch)); half = w / 2 + .14; apex = eave + half * t; zf = HZ + out; cs = math.cos(math.radians(pitch)); back = lambda yy: min(HZ + OV, HZ + OV - (yy - YE) / TAN) if yy > YE else HZ
    for s in (-1, 1): o = v3(x + s * half, eave, zf if s > 0 else back(eave)); run = zf - back(eave); rb = zf - back(apex); sl = half / cs; slope(S, o, v3(0, 0, -s), v3(-s, t, 0) * cs, [(0, 0), (run, 0), (rb, sl), (0, sl)] if s > 0 else [(0, 0), (run, 0), (run, sl), (run - rb, sl)], lay, thick=.022, verge=(s > 0, s < 0))
    ridge(S, (x, apex, zf), (x, apex, back(apex)), nrm(v3(t, 1, 0)), nrm(v3(-t, 1, 0)), r=.1); F = Face(S, (x, 0, zf), (1, 0, 0)); verge(S, F, half, apex + .012, ov=.12, d=0, drop=.15, bottom=eave + .012, fas=fas)
    if S.lod == 2: S.poly([F.p(-half, eave, -.02), F.p(half, eave, -.02), F.p(0, apex, -.02)], 'upvc', [(0, 0)] * 3, WHITE, fas)
    else:
        gable(F.at(0, -.1), -half + .06, half - .06, eave - .02, apex - .05, wlay, WHITE, wpart); F.box(-half + .02, half - .02, eave - .16, eave, -.13, -.03, 'upvc', WHITE, fas, faces='fbk'); S.poly([F.p(-half, eave - .02, -out), F.p(half, eave - .02, -out), F.p(half, eave - .02, -.05), F.p(-half, eave - .02, -.05)], 'upvc', [(0, 0), (2, 0), (2, 1), (0, 1)], (.9,) * 3, fas)
        for s in (-1, 1): G = Face(S, (x + s * half, 0, HZ + (out if s > 0 else 0)), (0, 0, -s)); G.box(0, out, eave - .14, eave - .0, -.05, 0, 'upvc', WHITE, fas, faces='fbk')
    if posts:
        for s in (-1, 1):
            c = v3(x + s * (w / 2 - .06), y, zf - .12)
            if S.lod == 2: continue
            bar(S, c, v3(c[0], eave - .1, c[2]), .05, 'upvc', WHITE, fas, 4)
            if S.lod == 0: bar(S, c, c + UP * .16, .068, 'upvc', WHITE, fas, 4, True); bar(S, v3(c[0], eave - .26, c[2]), v3(c[0], eave - .15, c[2]), .066, 'upvc', WHITE, fas, 4)
def gablet(S, x, w=2.2, tint=WHITE, lay='tiles', fas=TRIM):
    """the little gable in the roof over the front door, its boarded face one with the panel the door's in"""
    crossgable(S, x, w, OV - .02, 30, lay, 'lap', tint, OWN, ov=.14, fas=fas)
def storebox(S, x, z, out, w=1.45, d=.74, h=1.12, tint=lin('bda98c')):
    """a big plastic box for the garden things: ribbed doors, a lid that slopes to the front"""
    if S.lod == 2: return
    o = v3(*out); U = np.cross(UP, o); F = Face(S, v3(x, 0, z), U); T = tuple(t * .8 for t in tint); F.box(-w / 2, w / 2, 0, h, 0, d, 'plain', tint, OWN, faces='flr')
    S.poly([F.p(-w / 2 - .03, h, d + .04), F.p(w / 2 + .03, h, d + .04), F.p(w / 2 + .03, h + .12, 0), F.p(-w / 2 - .03, h + .12, 0)], 'plain', [(0, 0)] * 4, tint, OWN)
    if S.lod == 0: F.box(-w / 2 - .03, w / 2 + .03, h - .05, h, 0, d + .04, 'plain', T, OWN, faces='flrb'); [F.box(u - .055, u + .055, .12, h - .16, d, d + .014, 'plain', T, OWN, faces='flrt') for u in (-w * .36, -w * .2, w * .2, w * .36)]; F.quad(-.008, .008, .04, h - .06, d + .004, 'plain', (.05,) * 3, OWN); F.box(-.09, .09, h * .6, h * .6 + .05, d, d + .03, 'plain', BLACK, OWN, faces='flrtb')
def canopy(F, u, w=1.7, out=.85, y=2.76, brackets=True):      # (a flat one, held up on two brackets)
    S = F.S; F.box(u - w / 2, u + w / 2, y, y + .13, 0, out, 'upvc', WHITE, TRIM, faces='flrtb')
    if S.lod == 0 : F.box(u - w / 2 - .02, u + w / 2 + .02, y + .13, y + .155, 0, out + .02, 'plain', GREY, OWN, faces='flrt')
    if S.lod == 0 and brackets: [bar(S, F.p(u + s * (w / 2 - .12), y - .5, .02), F.p(u + s * (w / 2 - .12), y, out * .7), .028, 'upvc', WHITE, TRIM, 4) or F.box(u + s * (w / 2 - .12) - .028, u + s * (w / 2 - .12) + .028, y - .56, y, 0, .05, 'upvc', WHITE, TRIM, faces='flrb') for s in (-1, 1)]
def bay(F, c, w, out=.5, splay=.45, y0=1.55, y1=2.7, wlay='lap', slay='brick', stint=WHITE, lights=(1, 1), top=.32, roof='tiles', tall=False, wtint=WHITE):
    """a bay window: a front and two splayed sides, standing out `out`; its own skirting and little roof (the eaves run over it if it's shallow)"""
    S = F.S; a, b = c - w / 2, c + w / 2; L = math.hypot(out, splay); deg = math.degrees(math.atan2(out, splay)); base = FL
    pieces = [(F.turn(a, 0, deg), L, (1,), ()), (F.at(a + splay, out), w - 2 * splay, lights, tuple(range(len(lights)))), (F.turn(b - splay, out, -deg), L, (1,), ())]
    for G, l, li, op in pieces:
        e = .06 if S.lod < 2 else .02; hole = [e, l - e, y0, y1]; wall(G, 0, l, base, SOF, [hole], wlay, wtint, WALL)
        if S.lod < 2: wall(G, 0, l, 0, FL - .035, [], slay, stint, OWN); G.box(0, l, FL - .04, FL + .012, -.02, .026, 'upvc', WHITE, TRIM, faces='ftb')
        else: G.quad(0, l, 0, FL, 0, slay, stint, OWN)
        window(G, l / 2, l - 2 * e, y0, y1, li, op, top, surround=False)
        if S.lod == 0: [G.box(u, u + (.05 if u < .02 else .05), FL, SOF, 0, .02, 'upvc', WHITE, TRIM, faces='flr') for u in (0.0, l - .05)]
    P = [F.p(a, SOF, 0), F.p(a + splay, SOF, out), F.p(b - splay, SOF, out), F.p(b, SOF, 0)]
    if out > OV - .06:      # (it comes out past the eaves: a little roof of its own)
        k = .13; e = [F.p(a - k * 1.1, SOF - .02, 0), F.p(a + splay - k * .55, SOF - .02, out + k), F.p(b - splay + k * .55, SOF - .02, out + k), F.p(b + k * 1.1, SOF - .02, 0)]; t = [F.p(a + splay * .9, SOF + .24, .12), F.p(b - splay * .9, SOF + .24, .12)]; m = M['tiles']
        S.poly([e[1], e[2], t[1], t[0]], 'tiles', [(0, 0), ((w - splay) / m, 0), ((w - splay) / m, .25), (0, .25)], WHITE, ROOF); S.poly([e[0], e[1], t[0]], 'tiles', [(0, 0), (.3, 0), (.2, .25)], WHITE, ROOF); S.poly([e[2], e[3], t[1]], 'tiles', [(0, 0), (.3, 0), (.1, .25)], WHITE, ROOF)
        for p, q in zip(e, e[1:]): d = nrm(q - p); G = Face(S, v3(p[0], 0, p[2]), d); l = np.linalg.norm(q - p); G.box(0, l, SOF - .12, SOF - .015, -.02, 0, 'upvc', WHITE, TRIM, faces='f' + ('b' if S.lod == 0 else ''))
        if S.lod < 2: S.poly([v - UP * .09 for v in (P[0], P[3], e[2], e[1])], 'upvc', [(0, 0), (1, 0), (1, .3), (0, .3)], (.85,) * 3, TRIM)
def cathedral(F, w=4.2, apex=4.2, lights=4, y1=2.7, fr=TRIM):
    """a gable end that's nearly all glass: tall doors and lights, and slanting panes above them up to the ridge"""
    S = F.S; a = w / 2; french(F, 0, w, y1, leaves=2, side=w / 4, surround=S.lod == 0); y0 = y1 + .16; top = y0 + (apex - y0); e = .012 if S.lod else -.04; sl = (top - y0) / a
    if S.lod == 2: glass(F, -a, a, y0, top, .02, 4, [(-a, y0), (a, y0), (0, top)]); return
    for s in (-1, 1):
        q = [(0, y0), (s * a, y0), (0, top)]; glass(F, min(0, s * a), max(0, s * a), y0, top, e, 4, q if s > 0 else [q[1], q[0], q[2]])
        L = math.hypot(a, top - y0); d = .05; A, B_ = (s * a, y0), (0, top)      # (the raking frame)
        for (d0, d1, t0) in ((e, .035, 0.0),): P = [F.p(A[0], A[1] + .09, d1), F.p(B_[0], B_[1] + .09, d1), F.p(B_[0], B_[1] - .05, d1), F.p(A[0], A[1] - .05, d1)]; S.poly(P if s > 0 else P[::-1], 'upvc', [(0, 0), (L, 0), (L, .14), (0, .14)], WHITE, fr, F.n); P = [F.p(A[0], A[1] - .05, d1), F.p(B_[0], B_[1] - .05, d1), F.p(B_[0], B_[1] - .05, d0), F.p(A[0], A[1] - .05, d0)]; S.poly(P if s > 0 else P[::-1], 'upvc', [(0, 0), (L, 0), (L, .1), (0, .1)], (.8,) * 3, fr); P = [F.p(A[0], A[1] + .09, 0), F.p(B_[0], B_[1] + .09, 0), F.p(B_[0], B_[1] + .09, d1), F.p(A[0], A[1] + .09, d1)]; S.poly(P if s > 0 else P[::-1], 'upvc', [(0, 0), (L, 0), (L, .1), (0, .1)], WHITE, fr)
    F.box(-a - .05, a + .05, y0 - .13, y0 + .01, e, .04, 'upvc', WHITE, fr, faces='ftb')
    for u in (0,) if lights < 4 else (-a / 2, 0, a / 2): h = top - abs(u) * sl - .02; F.box(u - .035, u + .035, y0, h, e, .034, 'upvc', WHITE, fr, faces='flr')

exec(open(os.path.join(HERE, 'designs.py')).read())
