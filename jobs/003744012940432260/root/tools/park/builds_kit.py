# (used by builds.py) WHAT THE PARK'S OWN BUILDINGS ARE MADE FROM: flat pieces, walls with holes in, windows, doors, any roof, railings, and the bits
# and bobs that stand about. Grown out of homes.py's. Everything's flat pieces: where each corner is, which of the park's pictures it wears
# (layers.json), a tint, and what it is (part: 5 glass, 6 metal, 7 glowing, 9 off the buildings' own sheet of signs: builds_sheet.py).
# A shape is made twice: near (S.far False) and far (S.far True: hardly any pieces, things in front of a wall well clear of it).
import os, json, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(os.environ.get('PARK_LAYERS') or os.path.join(HERE, 'layers.json'))); LAY = {t['n']: i for i, t in enumerate(T)}; M = {t['n']: t['m'] for t in T}
_s = os.path.join(HERE, 'builds_sheet.json'); SHEET = json.load(open(_s)) if os.path.exists(_s) else {}
OWN, GLASS, METAL, GLOW, BRIGHT, SIGN = 0, 5, 6, 7, 8, 9
def lin(h): f = lambda s: s / 12.92 if s <= .04045 else ((s + .055) / 1.055) ** 2.4; h = h.lstrip('#'); return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
WHITE = (1, 1, 1); BLACK = lin('1f2123'); ANTH = lin('33373b'); STEEL = lin('c4c8cb'); GREY = lin('8a8c8e'); BRICK = lin('9a5a44'); RENDER = lin('f2efe6'); SLATE = lin('5d626b'); STONE = lin('d6d1c5'); BOARD = lin('f3f2ed'); OAK = lin('2a2320'); LEAD = lin('6f7479'); GREEN = lin('3d6b34'); WARM = lin('ffd9a0'); TURQ = lin('7ac6cc'); GOLD = lin('d9a93a'); RED = lin('b3202a')
v3 = lambda *a: np.array(a, 'f8'); nrm = lambda a: a / (np.linalg.norm(a) + 1e-12); UP = v3(0, 1, 0); dim = lambda c, k: tuple(min(max(1, 4 if max(c) > 1 else 1), v * k) for v in c)

class Shape:
    def __init__(s, far): s.far = far; s.P, s.N, s.UV, s.C, s.L, s.K, s.I, s.F = [], [], [], [], [], [], [], []; s.panes = 0      # (F: which corners belong to one flat piece)
    def poly(s, pts, lay, uv, tint=WHITE, part=OWN, n=None, normals=None, noao=False, tints=None):
        pts = [np.asarray(p, 'f8') for p in pts]; g = nrm(np.cross(pts[1] - pts[0], pts[2] - pts[0])); q = n if n is not None else sum(normals) if normals else g
        if g @ np.asarray(q) < -.05: pts, uv = pts[::-1], list(uv)[::-1]; normals, tints = list(normals)[::-1] if normals else None, list(tints)[::-1] if tints else None      # (always wound to face the way it says it does)
        n = q if n is None and normals is None else n if n is not None else nrm(q); b = len(s.P); s.P += pts; s.N += list(normals) if normals else [n] * len(pts); s.UV += list(uv); s.C += list(tints) if tints else [tint] * len(pts); s.L += [LAY[lay]] * len(pts); s.K += [part] * len(pts); s.I += [(b, b + i, b + i + 1) for i in range(1, len(pts) - 1)]; s.F += [(b, len(pts), noao or part in (GLASS, GLOW))]
    def flat(s, pts, y, lay, tint=WHITE, turn=0.0, part=OWN):
        """a flat bit of ground: pts [(x, z)...] either way round"""
        y += .025 if s.far and 0 < y < .1 else 0; a = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:] + pts[:1])); pts = pts if a < 0 else pts[::-1]; m = M[lay]; c, d = math.cos(turn), math.sin(turn); s.poly([v3(x, y, z) for x, z in pts], lay, [((x * c - z * d) / m, -(x * d + z * c) / m) for x, z in pts], tint, part, UP)
    def tris(s): return len(s.I)

class Face:
    """a wall's own frame: u along it to the right as you look at it from outside, y up, d out of it"""
    def __init__(f, S, o, U): f.S = S; f.o = np.asarray(o, 'f8'); f.U = nrm(np.asarray(U, 'f8')); f.n = np.cross(f.U, UP); f.L = 0.0; f.holes = []; f.late = []
    def p(f, u, y, d=0.0): return f.o + f.U * u + UP * y + f.n * d
    def at(f, u, d=0.0): return Face(f.S, f.p(u, 0, d), f.U)
    def side(f, u, right=True, d=0.0): return Face(f.S, f.p(u, 0, d), -f.n if right else f.n)      # (the face round the corner: right = looking at its right-hand end; u runs from the front corner back for the right one, and up to the corner for the left)
    def quad(f, u0, u1, y0, y1, d, lay, tint=WHITE, part=OWN, vy=0.0, uv=None, n=None, d1=None, tints=None):
        m = M[lay]; d1 = d if d1 is None else d1; f.S.poly([f.p(u0, y0, d), f.p(u1, y0, d), f.p(u1, y1, d1), f.p(u0, y1, d1)], lay, uv or [(u0 / m, (y0 - vy) / m), (u1 / m, (y0 - vy) / m), (u1 / m, (y1 - vy) / m), (u0 / m, (y1 - vy) / m)], tint, part, n, tints=tints)
    def box(f, u0, u1, y0, y1, d0, d1, lay, tint=WHITE, part=OWN, faces='flrtb', vy=0.0, swap=False):
        m = M[lay]; P = f.p; q = f.S.poly; w = (lambda a, b: (b / m, a / m)) if swap else (lambda a, b: (a / m, b / m)); Y0, Y1 = y0 - vy, y1 - vy
        if 'f' in faces: q([P(u0, y0, d1), P(u1, y0, d1), P(u1, y1, d1), P(u0, y1, d1)], lay, [w(u0, Y0), w(u1, Y0), w(u1, Y1), w(u0, Y1)], tint, part)
        if 'k' in faces: q([P(u1, y0, d0), P(u0, y0, d0), P(u0, y1, d0), P(u1, y1, d0)], lay, [w(u1, Y0), w(u0, Y0), w(u0, Y1), w(u1, Y1)], tint, part)
        if 'r' in faces: q([P(u1, y0, d1), P(u1, y0, d0), P(u1, y1, d0), P(u1, y1, d1)], lay, [w(-d1, Y0), w(-d0, Y0), w(-d0, Y1), w(-d1, Y1)], tint, part)
        if 'l' in faces: q([P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0)], lay, [w(d0, Y0), w(d1, Y0), w(d1, Y1), w(d0, Y1)], tint, part)
        if 't' in faces: q([P(u0, y1, d1), P(u1, y1, d1), P(u1, y1, d0), P(u0, y1, d0)], lay, [w(u0, -d1), w(u1, -d1), w(u1, -d0), w(u0, -d0)], tint, part)
        if 'b' in faces: q([P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1)], lay, [w(u0, d0), w(u1, d0), w(u1, d1), w(u0, d1)], tint, part)
    def shape(f, pts, d, lay, tint=WHITE, part=OWN, vy=0.0): m = M[lay]; a = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:] + pts[:1])); pts = pts if a > 0 else pts[::-1]; f.S.poly([f.p(u, y, d) for u, y in pts], lay, [(u / m, (y - vy) / m) for u, y in pts], tint, part, f.n)
    def sign(f, u0, u1, y0, y1, d, name, tint=WHITE):
        a, b, c, e = SHEET.get(name, (0, 0, 1, 1)); f.S.poly([f.p(u0, y0, d), f.p(u1, y0, d), f.p(u1, y1, d), f.p(u0, y1, d)], 'plain', [(a, b), (c, b), (c, e), (a, e)], tint, SIGN, f.n)
    def beam(f, a, b, w, d0, d1, lay='plain', tint=OAK, cut=None):
        """a straight timber lying on the wall from a to b (u, y), w wide, its face and its long edges"""
        a, b = np.array(a, 'f8'), np.array(b, 'f8'); t = b - a; L = np.linalg.norm(t); t /= L; s = np.array([t[1], -t[0]]) * w / 2; q = [a + s, b + s, b - s, a - s]; m = M[lay]; P = lambda c, d: f.p(c[0], c[1], d); f.S.poly([P(q[0], d1), P(q[1], d1), P(q[2], d1), P(q[3], d1)], lay, [(0, 0), (0, L / m), (w / m, L / m), (w / m, 0)][::1], tint, OWN, f.n)
        if f.S.far: return
        for i, j in ((0, 1), (2, 3)): f.S.poly([P(q[i], d0), P(q[j], d0), P(q[j], d1), P(q[i], d1)], lay, [(0, 0), (L / m, 0), (L / m, .05), (0, .05)], dim(tint, .8))

def bar(S, a, b, r, lay='plain', tint=BLACK, part=OWN, n=4, caps=False, r1=None, spin=0.0):
    """a rail or pipe from a to b, n-sided (4: square), r half its thickness (r1: at b)"""
    a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); w = nrm(b - a); s = nrm(np.cross(w, UP if abs(w[1]) < .9 else v3(1, 0, 0))); t = np.cross(w, s); L = np.linalg.norm(b - a); q = 1 / math.cos(math.pi / n) if n <= 4 else 1; k, k1 = r * q, (r if r1 is None else r1) * q; A = [2 * math.pi * (i + .5) / n + spin for i in range(n)]; D = [s * math.cos(x) + t * math.sin(x) for x in A]; m = M[lay]
    for i in range(n): d0, d1 = D[i], D[(i + 1) % n]; u0, u1 = i * r * 2 / m, (i + 1) * r * 2 / m; S.poly([a + d0 * k, a + d1 * k, b + d1 * k1, b + d0 * k1], lay, [(u0, 0), (u1, 0), (u1, L / m), (u0, L / m)], tint, part, normals=None if n <= 4 else [d0, d1, d1, d0], n=nrm(np.cross(d1 - d0, b - a)))
    if caps: S.poly([b + d * k1 for d in D], lay, [(0, 0)] * n, tint, part, n=w)
def lathe(S, c, prof, lay, tint, part=OWN, n=10, half=None):
    A = [2 * math.pi * i / n for i in range(n + 1)] if half is None else [half[0] + (half[1] - half[0]) * i / n for i in range(n + 1)]; c = np.asarray(c, 'f8'); m = M[lay]
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        q = nrm(v3(y1 - y0, -(r1 - r0), 0)); nn = lambda a: v3(math.cos(a) * q[0], q[1], math.sin(a) * q[0])
        for a0, a1 in zip(A, A[1:]):
            e = lambda r, y, a: c + v3(math.cos(a) * r, y, math.sin(a) * r); P, N_ = [e(r0, y0, a1), e(r0, y0, a0), e(r1, y1, a0), e(r1, y1, a1)], [nn(a1), nn(a0), nn(a0), nn(a1)]; r = max(r0, r1); uv = [(-a1 * r / m, y0 / m), (-a0 * r / m, y0 / m), (-a0 * r / m, y1 / m), (-a1 * r / m, y1 / m)]
            if r1 < 1e-4: P, N_, uv = P[:3], N_[:3], uv[:3]
            elif r0 < 1e-4: P, N_, uv = P[1:], N_[1:], uv[1:]
            S.poly(P, lay, uv, tint, part, normals=N_, n=N_[0])
def cube(S, c, w, h, d, lay, tint=WHITE, part=OWN, ry=0.0, faces='flrkt', y0=None):
    """a box stood at c (x, z), its bottom at y0"""
    u = v3(math.cos(ry), 0, -math.sin(ry)); F = Face(S, v3(c[0], 0, c[1]), u); F.box(-w / 2, w / 2, y0 or 0, (y0 or 0) + h, -d / 2, d / 2, lay, tint, part, faces)
def ball(S, c, r, tint, part=OWN, lay='plain', squash=1.0, n=1):
    """a round thing: n 0: 8 sides, 1: 20"""
    if n == 0: V = [(1, 0, 0), (0, 0, 1), (-1, 0, 0), (0, 0, -1), (0, 1, 0), (0, -1, 0)]; I = [(1, 0, 4), (2, 1, 4), (3, 2, 4), (0, 3, 4), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)]
    else:
        g = (1 + 5 ** .5) / 2; V = [(-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1)]; I = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    V = [nrm(v3(*v)) for v in V]; m = M[lay]; c = np.asarray(c, 'f8')
    for _ in range(n - 1): Z = [nrm(V[a] + V[b]) for t in I for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))]; k = len(V); I = [q for i, t in enumerate(I) for q in ((t[0], k + 3 * i, k + 3 * i + 2), (k + 3 * i, t[1], k + 3 * i + 1), (k + 3 * i + 2, k + 3 * i + 1, t[2]), (k + 3 * i, k + 3 * i + 1, k + 3 * i + 2))]; V = V + Z
    for t in I: N_ = [V[i] for i in t]; S.poly([c + v * r * v3(1, squash, 1) for v in N_], lay, (lambda f, k: [((v[2] if k == 0 else v[0]) * r / m + r * 3, (v[2] if k == 1 else v[1]) * r / m + r * 5) for v in N_])(sum(N_), int(np.argmax(np.abs(sum(N_))))), tint, part, normals=N_, n=nrm(sum(N_)))

# ---------------------------------------------------------------- walls
def wall(F, u0, u1, y0, y1, holes, lay='render', tint=RENDER, rows=(), d=0.0):
    """a wall with holes [u0, u1, y0, y1] cut in it; rows: extra heights to cut it at (so it can be shaded down under the eaves and at its foot)"""
    S = F.S; hs = [] if S.far else [h for h in holes if h[1] > u0 and h[0] < u1 and h[3] > y0 and h[2] < y1]; ys = {y0, y1} | {min(y1, max(y0, h[k])) for h in hs for k in (2, 3)} | {y for y in rows if y0 + .05 < y < y1 - .05 and not S.far}; ys = sorted(ys); ys = [y for i, y in enumerate(ys) if i == 0 or y - ys[i - 1] > 1e-4]
    for a, b in zip(ys, ys[1:]):
        m = (a + b) / 2; s = u0; segs = []
        for c0, c1 in sorted((max(u0, h[0]), min(u1, h[1])) for h in hs if h[2] < m < h[3]):
            if c0 > s + 1e-4: segs.append((s, c0))
            s = max(s, c1)
        if s < u1 - 1e-4: segs.append((s, u1))
        for c0, c1 in segs: F.quad(c0, c1, a, b, d, lay, tint)
def pane(F, u0, u1, y0, y1, d, kind=0, pts=None, no=None):
    """window glass. kind 0: a window with something hung in it; 1: curtains drawn back, down to the floor; 2: obscure; 4: bare; 5: dark, the street in it"""
    S = F.S; w, h = u1 - u0, y1 - y0; n = S.panes if no is None else no; S.panes += no is None; s = 255 if kind == 4 else 254 if kind == 5 else kind * 64 + n % 63; tint = (min(1, w / 4), min(1, h / 4), s / 255); pts = pts or [(u0, y0), (u1, y0), (u1, y1), (u0, y1)]; F.S.poly([F.p(u, y, d) for u, y in pts], 'plain', [((u - u0) / w, (y - y0) / h) for u, y in pts], tint, GLASS)
def frame(F, us, ys, d0, d1, fw, tint, bars=.05, part=OWN, foot=None):
    """a frame round the outside (us[0]..us[-1], ys[0]..ys[-1]) with bars at the ones between; foot: how deep its bottom rail is"""
    a, b, y0, y1 = us[0], us[-1], ys[0], ys[-1]; E = lambda *q, **k: F.box(*q, d0, d1, 'upvc', tint, part, **k); ft = foot or fw; E(a, b, y1 - fw, y1, faces='fb'); E(a, b, y0, y0 + ft, faces='ft'); E(a, a + fw, y0 + ft, y1 - fw, faces='fr'); E(b - fw, b, y0 + ft, y1 - fw, faces='fl')
    for u in us[1:-1]: E(u - bars / 2, u + bars / 2, y0 + ft, y1 - fw, faces='flr')
    for y in ys[1:-1]: E(a + fw, b - fw, y - bars / 2, y + bars / 2, faces='ftb')
def split(a, b, parts): t = sum(parts); o = [a]; [o.append(o[-1] + (b - a) * p / t) for p in parts]; return o
def window(F, c, w, y0, y1, cols=(1,), rows=(1,), kind=0, tint=ANTH, opens=(), rev=.11, sill=STONE, wt=RENDER, wl='render', head=None, hole=True, no=None):
    """a window in the wall F, its middle at u = c. cols, rows: how its lights are shared out; opens: which columns open (a sash of their own); head: a course over it in this tint"""
    S = F.S; a, b = c - w / 2, c + w / 2; us, ys = split(a, b, cols), split(y0, y1, rows)
    if hole: F.holes.append((a, b, y0, y1))
    if S.far:
        F.quad(a, b, y0, y1, .04, 'plain', tint); fw = .07; pane(F, a + fw, b - fw, y0 + fw, y1 - fw, .075, kind, no=no); [F.quad(u - .045, u + .045, y0 + fw, y1 - fw, .11, 'plain', tint) for u in us[1:-1]]; return
    m = M[wl]; F.box(a, a, y0, y1, -rev, 0, wl, dim(wt, .92), faces='r'); F.box(b, b, y0, y1, -rev, 0, wl, dim(wt, .92), faces='l'); F.box(a, b, y1, y1, -rev, 0, wl, dim(wt, .8), faces='b')
    frame(F, us, ys, -rev, -rev + .06, .06, tint); pane(F, a, b, y0, y1, -rev + .014, kind, no=no)
    for i in opens:
        l, r = us[i] + (.06 if i == 0 else .025), us[i + 1] - (.06 if i == len(cols) - 1 else .025); lo, hi = ys[-2] + (.025 if len(rows) > 1 else .06), y1 - .06; s = .045; e0, e1 = -rev + .06, -rev + .078
        for q, f in (((l, r, hi - s, hi), 'fb'), ((l, r, lo, lo + s), 'ft'), ((l, l + s, lo + s, hi - s), 'fr'), ((r - s, r, lo + s, hi - s), 'fl')): F.box(*q, e0, e1, 'upvc', tint, faces=f)
        F.box((l + r) / 2 - .05, (l + r) / 2 + .05, lo + .012, lo + .03, e1, e1 + .02, 'plain', STEEL, METAL, faces='ftb')
    if sill: F.box(a - .06, b + .06, y0 - .07, y0, -rev, .07, 'render', sill, faces='flrtb')
    if head: F.box(a - .1, b + .1, y1, y1 + .16, 0, .025, 'render', head, faces='flrb')
def glassdoors(F, c, w, y1, leaves=2, side=0.0, top=0.0, y0=.03, tint=ANTH, rev=.12, kind=1, wreaths=True, hole=True, wt=RENDER, wl='render', bars=True, no=None):
    """glazed doors in a dark frame. side: a fixed light this wide each side; top: a light over them this deep"""
    S = F.S; a, b = c - w / 2, c + w / 2; yt = y1 - top
    if hole: F.holes.append((a, b, 0, y1))
    us = ([a, a + side] if side else [a]) + [a + side + (w - 2 * side) * i / leaves for i in range(1, leaves)] + ([b - side, b] if side else [b])
    if S.far:
        F.quad(a, b, 0, y1, .04, 'plain', tint); pane(F, a + .08, b - .08, .14, y1 - .08, .075, kind, no=no); [F.quad(u - .07, u + .07, .1, yt, .11, 'plain', tint) for u in us[1:-1]]; F.quad(a, b, yt - .05, yt + .05, .11, 'plain', tint) if top else None; return
    F.box(a, a, 0, y1, -rev, 0, wl, dim(wt, .92), faces='r'); F.box(b, b, 0, y1, -rev, 0, wl, dim(wt, .92), faces='l'); F.box(a, b, y1, y1, -rev, 0, wl, dim(wt, .8), faces='b'); F.box(a, b, 0, y0, -rev, .05, 'plain', GREY, METAL, faces='ft'); f0, f1 = -rev, -rev + .06; frame(F, [a, b], [y0, yt, y1] if top else [y0, y1], f0, f1, .06, tint, .07); pane(F, a, b, y0, y1, f0 + .014, kind, no=no)
    for i in range(len(us) - 1):
        l, r = us[i] + (.06 if i == 0 else 0), us[i + 1] - (.06 if i == len(us) - 2 else 0); fixed = side and i in (0, len(us) - 2); e1 = f1 + (0 if fixed else .022); g = .004; s = .05 if fixed else .09; E = lambda *q, **k: F.box(*q, f0 + .01, e1, 'upvc', tint, **k); lo, hi = y0 + .01, yt - (.035 if top else .06)
        E(l + g, r - g, hi - s, hi, faces='fb'); E(l + g, r - g, lo, lo + s * 2, faces='ft'); E(l + g, l + s, lo + 2 * s, hi - s, faces='frl'); E(r - s, r - g, lo + 2 * s, hi - s, faces='flr')
        if fixed: continue
        sg = 1 if ((i - (1 if side else 0)) % 2 == 0 and leaves > 1) else -1; h = (r - s * .5) if sg > 0 else (l + s * .5); bar(S, F.p(h, 1.0, e1 + .06), F.p(h, 1.55, e1 + .06), .016, 'plain', STEEL, METAL, 6, True); [bar(S, F.p(h, y, e1), F.p(h, y, e1 + .06), .01, 'plain', STEEL, METAL, 4) for y in (1.06, 1.49)]
        if bars: F.box(l + s, r - s, 1.02, 1.1, f0 + .02, e1 - .01, 'upvc', tint, faces='ftb')
        if wreaths: wreath(F, (l + r) / 2, 1.66, e1 + .005, min(.27, (r - l) / 2 - .13))
def soliddoor(F, c, w, y1, tint, leaves=1, y0=.03, louvre=0, look=0, rev=.09, fr=None, hole=True, wt=RENDER, wl='render', kick=True):
    """a flush door in a frame. louvre: how many slats at its bottom (0: none); look: a little pane this tall at the top"""
    S = F.S; a, b = c - w / 2, c + w / 2; fr = fr or tint
    if hole: F.holes.append((a, b, 0, y1))
    if S.far: F.quad(a, b, 0, y1, .04, 'plain', tint); return
    F.box(a, a, 0, y1, -rev, 0, wl, dim(wt, .92), faces='r'); F.box(b, b, 0, y1, -rev, 0, wl, dim(wt, .92), faces='l'); F.box(a, b, y1, y1, -rev, 0, wl, dim(wt, .8), faces='b'); F.box(a, b, 0, y0, -rev, .04, 'plain', GREY, faces='ft'); f0, f1 = -rev, -rev + .05
    F.box(a, b, y1 - .06, y1, f0, f1, 'upvc', fr, faces='fb'); F.box(a, a + .06, y0, y1 - .06, f0, f1, 'upvc', fr, faces='fr'); F.box(b - .06, b, y0, y1 - .06, f0, f1, 'upvc', fr, faces='fl'); W = (w - .12) / leaves; d = f0 + .025
    for i in range(leaves):
        l, r = a + .06 + W * i + .004, a + .06 + W * (i + 1) - .004; lo, hi = y0 + .012, y1 - .066; q = lambda ya, yb: F.quad(l, r, ya, yb, d, 'upvc', tint); top = hi
        if look: m = (l + r) / 2; g = min(.16, W / 2 - .14); p0, p1 = hi - .2 - look, hi - .2; q(p1, hi); F.quad(l, m - g, p0, p1, d, 'upvc', tint); F.quad(m + g, r, p0, p1, d, 'upvc', tint); pane(F, m - g, m + g, p0, p1, d - .006, 2); top = p0
        if louvre: ly = lo + .2; lh = louvre * .055; q(ly + lh, top); q(lo, ly); F.quad(l, l + .09, ly, ly + lh, d, 'upvc', tint); F.quad(r - .09, r, ly, ly + lh, d, 'upvc', tint); [F.quad(l + .09, r - .09, ly + k * .055, ly + (k + 1) * .055, d - .03, 'upvc', dim(tint, .75), d1=d + .008, n=nrm(F.n - UP * .55)) for k in range(louvre)]; [F.quad(l + .09, r - .09, ly + k * .055, ly + k * .055, d + .008, 'upvc', tint, d1=d - .03, n=UP) for k in range(0)]
        else: q(lo, top)
        if kick: F.box(l + .04, r - .04, lo + .02, lo + .17, d, d + .004, 'plain', STEEL, METAL, faces='f')
        sg = 1 if i % 2 == 0 and leaves > 1 else -1; h = r - .08 if sg > 0 or leaves == 1 else l + .08; F.box(h - .02, h + .02, .98, 1.16, d, d + .012, 'plain', STEEL, METAL, faces='flrt'); F.box(min(h, h - .11 * (1 if h > (l + r) / 2 else -1)), max(h, h - .11 * (1 if h > (l + r) / 2 else -1)), 1.06, 1.08, d + .035, d + .05, 'plain', STEEL, METAL, faces='ftb')
def shutter(F, c, w, y1, tint, wt=RENDER, wl='render', rev=.14, y0=0.0):
    """a roller shutter: its slats, side guides and the box it rolls up into"""
    S = F.S; a, b = c - w / 2, c + w / 2; F.holes.append((a, b, y0, y1))
    if S.far: F.quad(a, b, y0, y1, .04, 'lap', tint, uv=[(0, 0), (.02, 0), (.02, y1 / .9), (0, y1 / .9)]); return
    F.box(a, a, y0, y1, -rev, 0, wl, dim(wt, .92), faces='r'); F.box(b, b, y0, y1, -rev, 0, wl, dim(wt, .92), faces='l'); F.box(a, b, y1, y1, -rev, 0, wl, dim(wt, .8), faces='b'); z = y0 + .06; n = int((y1 - z) / .11); h = (y1 - z) / n; F.box(a, a + .07, y0, y1, -rev, -rev + .09, 'plain', dim(tint, .8), faces='fr'); F.box(b - .07, b, y0, y1, -rev, -rev + .09, 'plain', dim(tint, .8), faces='fl'); F.box(a, b, y0, z, -rev, -rev + .07, 'plain', dim(tint, .5), faces='ft')
    for i in range(n): y = z + h * i; F.quad(a + .07, b - .07, y, y + h * .75, -rev + .045, 'upvc', tint, d1=-rev + .06, n=nrm(F.n + UP * -.12)); F.quad(a + .07, b - .07, y + h * .75, y + h, -rev + .06, 'upvc', dim(tint, .8), d1=-rev + .045, n=nrm(F.n + UP * .8))
    F.box((a + b) / 2 - .07, (a + b) / 2 + .07, z + .03, z + .07, -rev + .06, -rev + .085, 'plain', STEEL, METAL, faces='ftlrb')

# ---------------------------------------------------------------- roofs of any shape
TC = .3      # (a course of slates)
def clip(P, a, b, c):
    """what's left of the flat outline P [(x, z)] where a x + b z + c >= 0"""
    out = []; n = len(P)
    for i in range(n):
        p, q = P[i], P[(i + 1) % n]; f, g = a * p[0] + b * p[1] + c, a * q[0] + b * q[1] + c
        if f >= -1e-9: out.append(p)
        if (f > 1e-9 and g < -1e-9) or (f < -1e-9 and g > 1e-9): t = f / (f - g); out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    r = []
    for p in out:
        if not r or math.hypot(p[0] - r[-1][0], p[1] - r[-1][1]) > 1e-6: r.append(p)
    if len(r) > 1 and math.hypot(r[0][0] - r[-1][0], r[0][1] - r[-1][1]) < 1e-6: r.pop()
    return r if len(r) > 2 else []
area = lambda P: sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(P, P[1:] + P[:1])) / 2 if len(P) > 2 else 0.0
def ccw(P): return P if area(P) < 0 else P[::-1]      # (so its walls, taken in turn, each run to the right as you look at them from outside)
def grow(P, d):
    """the outline P (as ccw gives it) with each side moved out by d (one number, or one for each side)"""
    n = len(P); d = [d] * n if not hasattr(d, '__len__') else d; L = []
    for i in range(n): p, q = np.array(P[i]), np.array(P[(i + 1) % n]); t = nrm(q - p); o = np.array([-t[1], t[0]]); L.append((p + o * d[i], t))
    out = []
    for i in range(n): (p, t), (q, s) = L[i - 1], L[i]; k = np.linalg.solve(np.array([t, -s]).T, q - p); out.append(tuple(p + t * k[0]))
    return out
class Part:
    """one lump of a roof. P: its walls' outline; tans: each side's slope (None: a gable, its roof stops there; False: it runs in under another part); ov: how far it hangs over each side; y: how high its edge is"""
    def __init__(s, P, tans, y, ov=.4, wall=None):
        q = ccw(list(P)); tans = list(tans) if hasattr(tans, '__len__') else [tans] * len(P)
        if q != list(P): tans = tans[::-1][1:] + tans[::-1][:1]
        s.W = q; s.tans = tans; s.ov = [ov] * len(P) if not hasattr(ov, '__len__') else list(ov); s.P = grow(q, s.ov); s.y = y; s.planes = []; n = len(q)
        for i in range(n):
            if tans[i] is None or tans[i] is False: continue
            p, r = np.array(s.P[i]), np.array(s.P[(i + 1) % n]); t = nrm(r - p); o = np.array([-t[1], t[0]]); k = tans[i]; s.planes.append(dict(side=i, a=-o[0] * k, b=-o[1] * k, c=y + (o @ p) * k, t=k, o=p, e=t, out=o, len=np.linalg.norm(r - p)))
    def half(s): return [(-(q[1] - p[1]), q[0] - p[0], (q[1] - p[1]) * p[0] - (q[0] - p[0]) * p[1]) for p, q in zip(s.P, s.P[1:] + s.P[:1])]
    def h(s, x, z): return min(p['a'] * x + p['b'] * z + p['c'] for p in s.planes)
def _halves(P): return [((q[1] - p[1]), -(q[0] - p[0]), -((q[1] - p[1]) * p[0] - (q[0] - p[0]) * p[1])) for p, q in zip(P, P[1:] + P[:1])]
def roof(S, parts, lay='tiles', tint=SLATE, gut=ANTH, fas=BOARD, soff=None, ridges=True, gutters=True, drop=.22, thick=.028, ridge_tint=None):
    """parts of a roof run into one another: every slope just where it shows, ridge and hip tiles, lead in the valleys, verges, soffits, fascias, gutters"""
    out = []
    for i, A in enumerate(parts):
        for p in A.planes:
            R = list(A.P)
            for q in A.planes:
                if q is not p and R: R = clip(R, q['a'] - p['a'], q['b'] - p['b'], q['c'] - p['c'])
            if not R or abs(area(R)) < 1e-4: continue
            pcs = [R]
            for j, B in enumerate(parts):
                if j == i: continue
                e = -1e-4 if j < i else 1e-4; K = _halves(B.P) + [(q['a'] - p['a'], q['b'] - p['b'], q['c'] - p['c'] - e) for q in B.planes]; best = None
                for turn in range(len(K)):
                    ks = K[turn:] + K[:turn]; nw = []
                    for P in pcs:
                        rem = P; cut = []
                        for k in ks:
                            if not rem: break
                            o = clip(rem, -k[0], -k[1], -k[2]); (cut.append(o) if o and abs(area(o)) > 1e-3 else None); rem = clip(rem, *k)
                        nw += cut if rem and abs(area(rem)) > 1e-3 else [P]
                    if best is None or len(nw) < len(best): best = nw
                pcs = best
            out += [(i, p, P) for P in pcs]
    hs = lambda p, x: p['a'] * x[0] + p['b'] * x[1] + p['c']
    for i, p, P in out:
        A = parts[i]; cs = 1 / math.hypot(1, p['t']); e = v3(p['e'][0], 0, p['e'][1]); up = nrm(v3(-p['out'][0], p['t'], -p['out'][1])); o = v3(p['o'][0], A.y, p['o'][1]); q = [((np.array(c) - p['o']) @ p['e'], -((np.array(c) - p['o']) @ p['out']) / cs) for c in P]; q = q if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1])) > 0 else q[::-1]; n = len(A.P); s = p['side']; slope(S, o, e, up, q, lay, tint, thick, verge=(0 if A.tans[s - 1] is None else None, p['len'] if A.tans[(s + 1) % n] is None else None))
    lines = {}
    for i, p, P in out:
        for a, b in zip(P, P[1:] + P[:1]):
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if math.hypot(a[0] - b[0], a[1] - b[1]) < .03: continue
            for j, q, Q in out:
                if q is p or abs(hs(q, m) - hs(p, m)) > 1e-3 or id(q) < id(p) or abs(q['a'] - p['a']) + abs(q['b'] - p['b']) < 1e-6: continue
                if min(np.linalg.norm(np.array(m) - np.array(c) - ((np.array(m) - np.array(c)) @ (np.array(d) - np.array(c))) / max(1e-9, (np.array(d) - np.array(c)) @ (np.array(d) - np.array(c))) * (np.array(d) - np.array(c))) if -1e-3 < ((np.array(m) - np.array(c)) @ (np.array(d) - np.array(c))) / max(1e-9, (np.array(d) - np.array(c)) @ (np.array(d) - np.array(c))) < 1.001 else 9 for c, d in zip(Q, Q[1:] + Q[:1])) > .02: continue
                lines.setdefault((id(p), id(q)), [p, q, i == j, []])[3].append((a, b))
    norm = lambda p: nrm(v3(-p['a'], 1, -p['b'])); segs = []
    for p, q, same, L in lines.values():
        a = np.array(L[0][0]); t = nrm(np.array(L[0][1]) - a); iv = sorted(tuple(sorted(((np.array(c) - a) @ t, (np.array(d) - a) @ t))) for c, d in L); mg = [list(iv[0])]
        for lo, hi in iv[1:]:
            if lo <= mg[-1][1] + .02: mg[-1][1] = max(mg[-1][1], hi)
            else: mg.append([lo, hi])
        for lo, hi in mg: c, d = a + t * lo, a + t * hi; segs.append((v3(c[0], hs(p, c), c[1]), v3(d[0], hs(p, d), d[1]), norm(p), norm(q), same))
    for a, b, n1, n2, same in segs:
        if not ridges or S.far: continue
        if same: (ridge(S, a, b, n1, n2, ridge_tint or dim(tint, .8)) if a[1] <= b[1] + 1e-6 else ridge(S, b, a, n1, n2, ridge_tint or dim(tint, .8)))
        else: valley(S, a, b, n1, n2)
    # the edges: gutters along the bottoms, boards up the gables
    for i, A in enumerate(parts):
        n = len(A.P); inner = A.W
        for s in range(n):
            a, b = np.array(A.P[s]), np.array(A.P[(s + 1) % n]); L = np.linalg.norm(b - a); t = (b - a) / L; o = np.array([-t[1], t[0]])
            if A.tans[s] is False: continue
            if A.tans[s] is None: verge(S, A, s, fas, soff or fas, drop); continue
            iv = [(0.0, L)]      # (where another part of the roof isn't over it)
            for j, B in enumerate(parts):
                if j == i: continue
                lo, hi = 0.0, L; K = [(x, y, z + 1e-5) for x, y, z in _halves(B.P)]; tie = 1e-3 if j < i else -1e-3
                for x, y, z in K + [(q['a'], q['b'], q['c'] - A.y + tie) for q in B.planes]:
                    f, g = x * a[0] + y * a[1] + z, x * b[0] + y * b[1] + z
                    if f < 0 and g < 0: lo, hi = 1, 0; break
                    if f < 0: lo = max(lo, L * f / (f - g))
                    elif g < 0: hi = min(hi, L * f / (f - g))
                if hi - lo > .02: iv = [w for u0, u1 in iv for w in ((u0, min(u1, lo)), (max(u0, hi), u1)) if w[1] - w[0] > .02]
            c, d = np.array(inner[s]), np.array(inner[(s + 1) % n]); ka, kb = (c - a) @ t, (d - a) @ t
            for u0, u1 in iv: eaves(S, a + t * u0, a + t * u1, o, A.y, A.ov[s], (0 if A.tans[s - 1] is None else ka) if u0 < .01 else -A.ov[s], (0 if A.tans[(s + 1) % n] is None else kb - L) if u1 > L - .01 else A.ov[s], gut if gutters else None, fas, soff or fas, drop)
    return out
ROWS = dict(edge=.8, thick=.028)      # (how dark the edge of each row of tiles is, and how thick)
def slope(S, o, e, up, poly, lay, tint=WHITE, thick=.028, verge=(None, None)):
    thick = thick and ROWS['thick']
    n = nrm(np.cross(e, up)); m = M[lay]; warm = ROWS.get('warm'); tint = tuple(min(4, v * q) for v, q in zip(tint, warm)) if warm and n @ ROWS['sun'] < .2 else tint; P = lambda a, b, d=0.0: o + e * a + up * b + n * d; uv = lambda a, b: (a / m, b / m)
    if S.far or not thick: S.poly([P(a, b, .012) for a, b in poly], lay, [uv(a, b) for a, b in poly], dim(tint, .72), OWN, n); return      # (as dark as the near one's rows of tiles look from here)
    bs = [b for _, b in poly]; lo, hi = min(bs), max(bs); cuts = sorted({lo, hi} | set(bs) | {TC * k for k in range(120) if lo + .02 < TC * k < hi - .02}); cuts = [c for i, c in enumerate(cuts) if i == 0 or c - cuts[i - 1] > 1e-3]
    def span(b):
        xs = []
        for (a0, b0), (a1, b1) in zip(poly, poly[1:] + poly[:1]):
            if abs(b1 - b0) < 1e-9: xs += [a0, a1] if abs(b - b0) < 1e-6 else []
            elif min(b0, b1) - 1e-6 <= b <= max(b0, b1) + 1e-6: xs.append(a0 + (a1 - a0) * (b - b0) / (b1 - b0))
        return min(xs), max(xs)
    for b0, b1 in zip(cuts, cuts[1:]):
        k = math.floor((b0 + 1e-6) / TC); f = lambda b: thick * (1 - (b / TC - k)); l0, r0 = span(b0 + 1e-7); l1, r1 = span(b1 - 1e-7); d0, d1 = f(b0), max(0, f(b1)); pts = ([(l0, b0, d0), (r0, b0, d0)] if r0 - l0 > 1e-3 else [((l0 + r0) / 2, b0, d0)]) + ([(r1, b1, d1), (l1, b1, d1)] if r1 - l1 > 1e-3 else [((l1 + r1) / 2, b1, d1)])
        if len(pts) > 2: S.poly([P(*q) for q in pts], lay, [uv(q[0], q[1]) for q in pts], tint, OWN, n)
        if (b0 / TC - k < .02 or b0 == lo) and r0 - l0 > 1e-3: z = -.02 if b0 < .01 else 0.0; S.poly([P(l0, b0, z), P(r0, b0, z), P(r0, b0, d0), P(l0, b0, d0)], lay, [uv(l0, b0 + .006), uv(r0, b0 + .006), uv(r0, b0 + .016), uv(l0, b0 + .016)], dim(tint, ROWS['edge']), OWN, n if ROWS.get('flat') else None)      # (flat: lit as the slope is, so a low sun doesn't pick each row out in white)
        for on, x0, x1, sg in ((verge[0], l0, l1, -1), (verge[1], r0, r1, 1)):
            if on is not None and abs(x0 - on) < 2e-3 and abs(x1 - on) < 2e-3: q = [P(x0, b0, -.02), P(x0, b0, d0), P(x1, b1, d1), P(x1, b1, -.02)]; S.poly(q if sg > 0 else q[::-1], lay, [uv(0, 0)] * 4, dim(tint, .62))
def ridge(S, a, b, n1, n2, tint, r=.13, step=.6):
    a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); L = np.linalg.norm(b - a); w = (b - a) / L; top = nrm(n1 + n2); s1 = np.cross(n1, w); s1 = s1 if np.dot(s1, n2) < np.dot(-s1, n2) else -s1; s2 = np.cross(n2, w); s2 = s2 if np.dot(s2, n1) < np.dot(-s2, n1) else -s2; k = max(1, round(L / step))
    for i in range(k):
        p, q = a + w * L * i / k, a + w * L * (i + 1) / k; g, h = .075, .058
        for s, n in ((s1, n1), (s2, n2)):
            Q = [p + top * g, p + s * r + n * (g - .045), q + s * r + n * (h - .045), q + top * h]; Q = Q if np.dot(np.cross(Q[1] - Q[0], Q[2] - Q[0]), n) > 0 else Q[::-1]; S.poly(Q, 'plain', [(0, 0), (.1, 0), (.1, .4), (0, .4)], dim(tint, .62), OWN, nrm(n + top * .35))
            e = [p + top * g, p + s * r + n * (g - .045), p + s * r + n * -.01, p]; e = e if np.dot(np.cross(e[1] - e[0], e[2] - e[0]), -w) > 0 else e[::-1]; S.poly(e, 'plain', [(0, 0)] * 4, dim(tint, .4), OWN, -w)
def valley(S, a, b, n1, n2, r=.09):
    w = nrm(b - a)
    for n, o in ((n1, n2), (n2, n1)):
        s = np.cross(n, w); s = s if s[1] > 0 else -s; Q = [a + n * .03, b + n * .03, b + s * r + n * .034, a + s * r + n * .034]; Q = Q if np.dot(np.cross(Q[1] - Q[0], Q[2] - Q[0]), n) > 0 else Q[::-1]; S.poly(Q, 'plain', [(0, 0)] * 4, LEAD, OWN, n)
def eaves(S, a, b, out, y, ov, ka, kb, gut, fas, soff, drop=.22):
    a, b, o = v3(a[0], 0, a[1]), v3(b[0], 0, b[1]), v3(out[0], 0, out[1]); F = Face(S, a, b - a); L = np.linalg.norm(b - a)
    if S.far: F.quad(0, L, y - drop, y + .02, 0, 'upvc', fas); F.S.poly([F.p(ka, y - drop + .03, -ov), F.p(L + kb, y - drop + .03, -ov), F.p(L, y - drop + .03, 0), F.p(0, y - drop + .03, 0)], 'upvc', [(0, 0), (L, 0), (L, .4), (0, .4)], dim(soff, .8), OWN, -UP); return
    F.box(0, L, y - drop, y + .005, -.025, 0, 'upvc', fas, faces='fb'); S.poly([F.p(ka, y - drop + .03, -ov), F.p(L + kb, y - drop + .03, -ov), F.p(L, y - drop + .03, -.02), F.p(0, y - drop + .03, -.02)], 'upvc', [(0, 0), (L, 0), (L, .4), (0, .4)], dim(soff, .92), OWN, -UP)
    if gut is None: return
    A = [math.pi + math.pi * i / 4 for i in range(5)]; r = .062; c = (y - .02, .07); pt = lambda u, t, k=1.0: F.p(u, c[0] + math.sin(t) * r * k, c[1] + math.cos(t) * r * k)
    for t0, t1 in zip(A, A[1:]): nn = lambda t: F.n * math.cos(t) + UP * math.sin(t); S.poly([pt(-.03, t0), pt(L + .03, t0), pt(L + .03, t1), pt(-.03, t1)][::-1], 'plain', [(0, 0)] * 4, gut, OWN, normals=[nn(t1), nn(t1), nn(t0), nn(t0)], n=nn((t0 + t1) / 2))
    F.quad(-.03, L + .03, c[0] - r * .55, c[0] - r * .5, c[1] - r * .8, 'plain', dim(gut, .3), d1=c[1] + r * .8, n=UP)
    for u, sg in ((-.03, -1), (L + .03, 1)): q = [pt(u, t) for t in A]; S.poly(q if sg < 0 else q[::-1], 'plain', [(0, 0)] * 5, gut, n=F.U * sg)
def profile(A, s, inset):
    """how high the roof A is along its gable s, inset in from its edge: [(u, y)...], u from the edge's left end"""
    n = len(A.P); a, b = np.array(A.P[s]), np.array(A.P[(s + 1) % n]); L = np.linalg.norm(b - a); t = (b - a) / L; o = np.array([-t[1], t[0]]); f = lambda u: A.h(*(a + t * u - o * inset)); us = {0.0, L}
    for p in A.planes:
        for q in A.planes:
            k = (p['a'] - q['a']) * t[0] + (p['b'] - q['b']) * t[1]; c = (p['a'] - q['a']) * (a - o * inset)[0] + (p['b'] - q['b']) * (a - o * inset)[1] + p['c'] - q['c']
            if abs(k) > 1e-9 and 0 < -c / k < L: us.add(-c / k)
    us = sorted(us); r = [(u, f(u)) for u in us]; r = [q for i, q in enumerate(r) if i in (0, len(r) - 1) or abs((q[1] - r[i - 1][1]) / (q[0] - r[i - 1][0]) - (r[i + 1][1] - q[1]) / (r[i + 1][0] - q[0])) > 1e-6]; return Face(None, v3(a[0], 0, a[1]), v3(t[0], 0, t[1])), r
def verge(S, A, s, fas, soff, drop):
    F, pr = profile(A, s, 0.0); F.S = S; ov = A.ov[s]; n = len(A.P)
    if not S.far:      # (the boxed ends of the eaves, behind the boards)
        for (u, y), (w, z), k in ((pr[0], pr[1], A.ov[s - 1]), (pr[-1], pr[-2], A.ov[(s + 1) % n])): g = 1 if w > u else -1; F.shape([(u, y - drop + .03), (u + g * k, y - drop + .03), (u + g * k, y - drop + (z - y) / abs(w - u) * k + .1)], -.036, 'upvc', fas)
    for (u0, y0), (u1, y1) in zip(pr, pr[1:]):
        y0, y1 = y0 + .015, y1 + .015; L = math.hypot(u1 - u0, y1 - y0); P = F.p; e = .03 if S.far else 0.0; S.poly([P(u0, y0 - drop, e), P(u1, y1 - drop, e), P(u1, y1, e), P(u0, y0, e)], 'upvc', [(0, 0), (L, 0), (L, .22), (0, .22)], fas, OWN, F.n)
        if S.far: S.poly([P(u0, y0 - .07, -ov), P(u1, y1 - .07, -ov), P(u1, y1 - .07, e), P(u0, y0 - .07, e)], 'upvc', [(0, 0), (L, 0), (L, .35), (0, .35)], dim(soff, .9)); S.poly([P(u1, y1 - drop, 0), P(u0, y0 - drop, 0), P(u0, y0, 0), P(u1, y1, 0)], 'upvc', [(0, 0), (L, 0), (L, .22), (0, .22)], dim(fas, .8), OWN, -F.n); continue
        S.poly([P(u0, y0 - drop, -.035), P(u1, y1 - drop, -.035), P(u1, y1 - drop, 0), P(u0, y0 - drop, 0)], 'upvc', [(0, 0), (L, 0), (L, .03), (0, .03)], dim(fas, .85)); S.poly([P(u0, y0 - .07, -ov), P(u1, y1 - .07, -ov), P(u1, y1 - .07, -.02), P(u0, y0 - .07, -.02)], 'upvc', [(0, 0), (L, 0), (L, .35), (0, .35)], dim(soff, .9))
def gablewall(S, A, s, y0, lay='render', tint=RENDER, holes=(), rows=()):
    """the bit of wall under a gable, from y0 up to the roof; -> its Face (u from the wall's left end), and its outline above y0"""
    F, pr = profile(A, s, A.ov[s]); n = len(A.P); a, b = np.array(A.P[s]), np.array(A.P[(s + 1) % n]); t = (b - a) / np.linalg.norm(b - a); c, d = np.array(A.W[s]), np.array(A.W[(s + 1) % n]); u0, u1 = (c - a) @ t, (d - a) @ t; f = lambda u: next(p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]) for p, q in zip(pr, pr[1:]) if p[0] - 1e-6 <= u <= q[0] + 1e-6) - .03
    top = [(u0, f(u0))] + [(u, y - .03) for u, y in pr if u0 + 1e-3 < u < u1 - 1e-3] + [(u1, f(u1))]; G = Face(S, v3(c[0], 0, c[1]), v3(t[0], 0, t[1])); G.L = u1 - u0; top = [(u - u0, y) for u, y in top]; pts = [(0, y0), (G.L, y0)] + top[::-1]
    G.shape(pts, 0, lay, tint); return G, top
def hang(S, A, i, c, up, w, h, tint=ANTH, glass=None):
    """a window flush in the slope i of the roof part A: c along it, up it"""
    p = A.planes[i]; e = v3(p['e'][0], 0, p['e'][1]); u = nrm(v3(-p['out'][0], p['t'], -p['out'][1])); o = v3(p['o'][0], A.y, p['o'][1]) + e * c + u * up; n = np.cross(e, u); w, h = w / 2, h / 2; P = lambda a, b, d: o + e * a + u * b + n * d; Q = lambda pts, t, part=OWN: S.poly(pts, 'plain', [(0, 0)] * len(pts), t, part); d = .06
    if S.far: Q([P(-w, -h, .05), P(w, -h, .05), P(w, h, .05), P(-w, h, .05)], glass or lin('7f93a8'), METAL); return
    for a, b, a1, b1 in ((-w, -h, w, -h), (w, -h, w, h), (w, h, -w, h), (-w, h, -w, -h)): Q([P(a, b, -.03), P(a1, b1, -.03), P(a1, b1, d), P(a, b, d)], tint)
    i = .06
    for a in ([(-w, -h), (w, -h), (w - i, -h + i), (-w + i, -h + i)], [(w, -h), (w, h), (w - i, h - i), (w - i, -h + i)], [(w, h), (-w, h), (-w + i, h - i), (w - i, h - i)], [(-w, h), (-w, -h), (-w + i, -h + i), (-w + i, h - i)]): Q([P(*k, d) for k in a], tint)
    Q([P(-w + i, -h + i, d - .012), P(w - i, -h + i, d - .012), P(w - i, h - i, d - .012), P(-w + i, h - i, d - .012)], glass or lin('6d8096'), METAL)
def pipe(F, u, y, ov, drop=.22, gut=ANTH, off=0.05, hopper=False):
    """a downpipe on the wall F at u from a gutter y high, swan-necked in under the eaves, a shoe at its foot"""
    S = F.S; r = .038
    if S.far: return
    P = F.p; yb = y - drop - .12; bar(S, P(u, .1, off), P(u, yb - .25, off), r, 'plain', gut, n=5); bar(S, P(u, yb - .25, off), P(u, y - .07, ov + .06), r, 'plain', gut, n=5); bar(S, P(u, .16, off), P(u, .05, off + .1), r, 'plain', gut, n=5, caps=True); [bar(S, P(u, k - .03, off), P(u, k + .03, off), r * 1.35, 'plain', gut, n=5) for k in (.9, yb - .3)]

# ---------------------------------------------------------------- a building: its outline, its walls, what's in them
class Build:
    def __init__(b, id, far, corners, origin, ry=0.0, base=('brick', BRICK, .5), lay='render', tint=RENDER, top=3.1):
        b.id, b.S, b.far, b.o, b.ry = id, Shape(far), far, origin, ry; c, s = math.cos(ry), math.sin(ry); b.loc = lambda x, z: ((x - origin[0]) * c - (z - origin[1]) * s, (x - origin[0]) * s + (z - origin[1]) * c); b.world = lambda x, z: (origin[0] + x * c + z * s, origin[1] - x * s + z * c)
        b.P = [tuple(p) for p in corners]; b.solids = []; b.F = []; b.base, b.lay, b.tint, b.top = base, lay, tint, top; b.tops = {}
        for p, q in zip(b.P, b.P[1:] + b.P[:1]): b.add(p, q)
    def add(b, p, q): F = Face(b.S, v3(p[0], 0, p[1]), v3(q[0] - p[0], 0, q[1] - p[1])); F.L = math.hypot(q[0] - p[0], q[1] - p[1]); b.F.append(F); return F
    def face(b, x, z): return max(range(len(b.F)), key=lambda i: b.F[i].n @ nrm(v3(x, 0, z)))      # (which wall looks most that way)
    def walls(b, only=None, cap=True):
        """the walls themselves, once their windows and doors are in: a plinth standing out a little, then the wall"""
        S = b.S; lay, t, h = b.base
        for i, F in enumerate(b.F):
            if only is not None and i not in only: continue
            top = b.tops.get(i, b.top); L = F.L
            if S.far: F.quad(0, L, 0, h, .0, lay, dim(t, .97)); F.quad(0, L, h, top, 0, b.lay, b.tint); continue
            wall(F, 0, L, h, top, F.holes, b.lay, b.tint, (h + .3, top - .45)); e = .03; ends = lambda u: any(k[0] <= u <= k[1] and k[2] < .1 for k in F.holes); s = -e
            for k in sorted([k for k in F.holes if k[2] < h - .02]) + [(L + e, L + e, 0, 0)]:
                if k[0] - s > .01: F.box(s, k[0], 0, h, 0, e, lay, t, faces='flr'); (F.S.poly([F.p(s, h, e), F.p(k[0], h, e), F.p(k[0], h + .03, 0), F.p(s, h + .03, 0)], lay, [(0, 0), ((k[0] - s) / 1.8, 0), ((k[0] - s) / 1.8, .06), (0, .06)], dim(t, 1.1)) if cap else F.box(s, k[0], h, h, 0, e, lay, t, faces='t'))
                s = max(s, k[1])
    def solid(b, x, z, w, d, y1, ry=0.0, top=None): X, Z = b.world(x, z); b.solids.append(dict(x=round(X, 3), z=round(Z, 3), w=round(w, 3), d=round(d, 3), ry=round(b.ry + ry, 4), y1=round(y1, 2), **({'top': top} if top else {})))      # (top: how high it really is, where that's less: for jumping it, js/jump.js)
    def block(b, F, u0, u1, d0, d1, y1): p = F.p((u0 + u1) / 2, 0, (d0 + d1) / 2); b.solid(p[0], p[2], u1 - u0, d1 - d0, y1, math.atan2(-F.U[2], F.U[0]))

exec(open(os.path.join(HERE, 'builds_bits.py')).read())
