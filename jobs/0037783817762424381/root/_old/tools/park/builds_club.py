# (read in by builds.py) THE CLUBHOUSE, ITS TERRACE AND THE POOL, as they are in the family's photos of them. Where everything stands was worked out
# from the photos (each one's camera fitted to it); the clubhouse's own shape is clubspec.py, shared with its inside.
# All of it's in the clubhouse's frame (x towards the pool, z towards the map's south), whichever building it belongs to: P(x, z) is a building's own.
import clubspec as cs
CLEAR = 10      # (glass you can see through, near: a shape of its own; from far off it's dark, like any window)
ZC, CO = cs.ZC, cs.ORIGIN; PO = (48.48, -.71)      # (the middle of the pool)
RAW = dict(paving='968e85', lawn='65873b', hedge='3b5c24', timber='886e55', tiles='ababab', brick='cecdcc', deck='c4c4c4', kerb='c3bdb2'); tone = lambda lay, h, k=1.0: tuple(min(4, a * k / b) for a, b in zip(lin(h), lin(RAW[lay])))      # (the tint that makes a surface this colour, on the whole)
more = lambda c, k: tuple(min(4, v * k) for v in c); WOOD, DOORW, PALEW = lin('716a66'), lin('7e5a4b'), lin('a39083'); SKYB = lin('3fb0e6'); SKYW = (.12, .5, .6); CREAMW = lin('f0dfc0'); SLT = tone('tiles', '6e6969'); CAPS = lin('d8c19c'); REDB = tone('brick', 'b87a5c'); PAVE = tone('paving', 'b49374'); MAT = lin('55bd62'); BENCHW, BENCHT = lin('b47844'), lin('8c7562'); WHT = lin('eceeed')
Ef = lambda S, x, zs: Face(S, v3(x, 0, zs), v3(0, 0, -1)); Wf = lambda S, x, zn: Face(S, v3(x, 0, zn), v3(0, 0, 1)); Sf = lambda S, z, xw: Face(S, v3(xw, 0, z), v3(1, 0, 0)); Nf = lambda S, z, xe: Face(S, v3(xe, 0, z), v3(-1, 0, 0))      # (faces that look east, west, south, north, and where each starts)
_bar = bar
def bar(S, a, b, r, lay='plain', *q, **k):      # (a stick of wood: its grain runs along it)
    n = len(S.UV); _bar(S, a, b, r, lay, *q, **k)
    if lay in ('lap', 'timber'): S.UV[n:] = [(v, u) for u, v in S.UV[n:]]
def beam(F, a, b, w, d0, d1, tint):
    a, b = np.array(a, 'f8'), np.array(b, 'f8'); t = b - a; L = np.linalg.norm(t); t /= L; s = np.array([t[1], -t[0]]) * w / 2; q = [a + s, b + s, b - s, a - s]; P = lambda c, d: F.p(c[0], c[1], d); m = M['lap']; F.S.poly([P(c, d1) for c in q], 'lap', [(0, .02), (L / m, .02), (L / m, .02 + w / m), (0, .02 + w / m)], tint, OWN, F.n)
    for i, j in ((0, 1), (2, 3)): F.S.poly([P(q[i], d0), P(q[j], d0), P(q[j], d1), P(q[i], d1)], 'lap', [(0, 0), (L / m, 0), (L / m, .03), (0, .03)], dim(tint, .75))
SUNB = nrm(v3(math.cos(cs.RY) * .56 + math.sin(cs.RY) * .8, .41, math.sin(cs.RY) * .56 - math.cos(cs.RY) * .8))      # (where the sun is, as the clubhouse stands: outsun.js's SUN)
UPRT = tuple(v * k for v, k in zip(WOOD, (1.85, 1.06, 1.04)))      # (the uprights between the doors: the same stain, but they're always in the eaves' shade, whose light is blue)
def post(F, u, w, y0, y1, d0, d1, tint=WOOD, faces='flr'):
    """a sawn post: one board wide, its grain up it"""
    F.at(u - w / 2).box(0, w, y0, y1, d0, d1, 'lap', tint, faces=faces, swap=True)
def clear(F, u0, u1, y0, y1, d, pts=None):
    S = F.S; pts = pts or [(u0, y0), (u1, y0), (u1, y1), (u0, y1)]; w, h = u1 - u0, y1 - y0; S.poly([F.p(u, y, d) for u, y in pts], 'plain', [((u - u0) / w, (y - y0) / h) for u, y in pts], (min(1, w / 4), min(1, h / 4), 254 / 255), GLASS if S.far else CLEAR, F.n, noao=True)
def pairdoors(F, c, w, y0, y1, note=(), rev=.05):
    """a pair of glazed doors shut in their frame. note: which leaves have a notice stuck inside the glass"""
    S = F.S; a, b = c - w / 2, c + w / 2; m = (a + b) / 2; st, br, tr = .1, .24, .1
    if S.far:
        F.quad(a, b, y0, y1, .02, 'plain', DOORW)
        for i, (l, r) in enumerate(((a, m), (m, b))): clear(F, l + st, r - st * .6, y0 + br, y1 - tr, .05); (F.quad((l + r) / 2 - .06, (l + r) / 2 + .16, 1.36, 1.68, .07, 'plain', (.93, .93, .9)) if i in note else None)
        return
    for l, r, k in ((a, m, 0), (m, b, 1)):
        s0, s1 = (st, .065) if k == 0 else (.065, st); E = lambda *q, **kw: F.box(*q, -rev - .04, -rev + .02, 'upvc', DOORW, **kw)
        E(l, r, y0, y0 + br, faces='ft'); E(l, r, y1 - tr, y1, faces='fb'); E(l, l + s0, y0 + br, y1 - tr, faces='fr'); E(r - s1, r, y0 + br, y1 - tr, faces='fl'); clear(F, l + s0, r - s1, y0 + br, y1 - tr, -rev - .012)
        if k in note: q = (l + r) / 2 + .05; card(F, q - .105, q + .105, 1.36, 1.66, -rev - .004, int(abs(c) * 10) + k)
    F.box(m - .004, m + .004, y0, y1, -rev, -rev + .022, 'plain', dim(DOORW, .3), faces='f'); [F.box(m - .012, m + .012, y, y + .1, -rev, -rev + .034, 'plain', STEEL, METAL, faces='flrtb') for y in (.35, 1.05, 1.85)]
    for q in (a, b): F.box(q, q, y0, y1, -rev, 0, 'upvc', dim(DOORW, .8), faces='r' if q == a else 'l')
    F.box(a, b, y1, y1, -rev, 0, 'upvc', dim(DOORW, .6), faces='b')
def lamp(b, x, y, z, k=1.0, lit=False, B_=lin('303236')):
    """a black lantern stood on a pier: six panes, a pointed lid, a finial"""
    S = b.S; c = v3(x, y, z)
    if S.far: bar(S, c, c + UP * .12 * k, .03 * k, 'plain', B_, n=3); bar(S, c + UP * .12 * k, c + UP * .34 * k, .06 * k, 'plain', B_, n=4, r1=.1 * k); bar(S, c + UP * .34 * k, c + UP * .56 * k, .13 * k, 'plain', B_, n=4, r1=.01); return
    lathe(S, c, [(r * k, y * k) for r, y in ((.114, 0), (.111, .015), (.074, .056), (.044, .11), (.03, .168), (.036, .182), (.056, .197))], 'plain', B_, n=6); bar(S, c + UP * .197 * k, c + UP * .372 * k, .05 * k, 'plain', lin('e9e2cf') if lit else lin('b3a793'), GLOW if lit else OWN, 6, r1=.083 * k)      # (a wide foot, drawn in to a thin neck)
    for i in range(6): t = i * math.pi / 3 + math.pi / 6; q = lambda r: v3(math.cos(t), 0, math.sin(t)) * r * k; bar(S, c + UP * .195 * k + q(.056), c + UP * .374 * k + q(.09), .006 * k, 'plain', B_, n=3)
    lathe(S, c, [(r * k, y * k) for r, y in ((.112, .37), (.116, .384), (.084, .408), (.05, .452), (.034, .492), (.016, .502), (.021, .52), (.011, .537), (0, .565))], 'plain', B_, n=6)
def card(F, u0, u1, y0, y1, d, kind=0):
    """a notice: white paper with lines of print too small to read, a small heading or a picture. kind 9: a gold plate, no smoking"""
    S = F.S; w, h = u1 - u0, y1 - y0; q = lambda a, b, c, e, col, k=.002, part=OWN if kind == 9 else GLOW: F.quad(u0 + w * a, u0 + w * b, y0 + h * c, y0 + h * e, d + k, 'plain', col, part)
    if kind == 9:
        q(0, 1, 0, 1, GOLD, 0, METAL); c = F.p((u0 + u1) / 2, y0 + h * .62, d); r = w * .34; ring = lambda R, k, col, n=14: S.poly([c + F.n * k + (F.U * math.cos(a) + UP * math.sin(a)) * R for a in np.arange(n) * 2 * math.pi / n], 'plain', [(0, 0)] * n, col, n=F.n, noao=True)
        ink = (.05, .04, .03); ring(r, .002, ink); ring(r * .86, .004, GOLD); F.quad((u0 + u1) / 2 + r * .1, (u0 + u1) / 2 + r * .2, y0 + h * .67, y0 + h * .78, d + .006, 'plain', ink); F.quad((u0 + u1) / 2 - r * .5, (u0 + u1) / 2 + r * .45, y0 + h * .6, y0 + h * .65, d + .006, 'plain', (.03, .03, .03)); F.beam(((u0 + u1) / 2 - r * .55, y0 + h * .62 + r * .55), ((u0 + u1) / 2 + r * .55, y0 + h * .62 - r * .55), r * .12, d, d + .008, 'plain', ink); [q(a, 1 - a, y, y + .05, ink) for a, y in ((.3, .27), (.14, .17), (.17, .07))]; return
    q(0, 1, 0, 1, (.66, .635, .59), 0); hd = (None, lin('7f9bc0'), None, lin('c0504a'))[kind % 4]; ink = (.3, .3, .3)
    if hd: q(.16, .84, .84, .92, hd)
    if kind % 3 == 1: q(.1, .9, .42, .74, lin('7ea2b8')); q(.3, .7, .46, .62, lin('d9c08a')); ys = (.32, .25, .18, .11)
    else: ys = (.72, .65, .58, .51, .41, .34, .27, .17)
    [q((.12, .16, .12, .3)[i % 4], (.88, .84, .88, .7)[i % 4], y, y + .017, ink) for i, y in enumerate(ys)]
def bpier(b, x, z, h=1.9, w=.45, light=True, ry=0.0, cap=CAPS, y0=0.0):
    """a red brick pier, a stone cap on it, a black lantern on that"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); r = w / 2; F.box(-r, r, y0, h, -r, r, 'brick', REDB, faces='flrk'); F.box(-r - .06, r + .06, h, h + .07, -r - .06, r + .06, 'render', cap, faces='flrkt' if S.far else 'flrktb'); (lamp(b, x, h + .07, z) if light else None); b.solid(x, z, w + .04, w + .04, h + .4, ry)
def lowwall(b, p, q, h=.45, w=.23, light=True, plain=False):
    """a low brick wall from p to q, bricks on edge along its top"""
    S = b.S; a, c = v3(p[0], 0, p[1]), v3(q[0], 0, q[1]); L = np.linalg.norm(c - a); F = Face(S, a, c - a); k = 1 if S.far else max(1, round(L / 2.6))
    for i in range(k): F.box(L * i / k, L * (i + 1) / k, 0, h - (0 if S.far else .1), -w / 2, w / 2, 'brick', REDB, faces='fkt' if S.far else 'fk')
    if not S.far:
        for i in range(k): F.at(L * i / k).box(0, L / k, h - .1, h, -w / 2 - .008, w / 2 + .008, 'brick', dim(REDB, .92), faces='fktb', swap=True, vy=.02)
    b.solid((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L, w, max(h, 1.6), math.atan2(-F.U[2], F.U[0]), top=h if plain else None)      # (plain: no railings on it, so you can jump it)
def arches(b, p, q, y0, h, rise=.26, gap=.125, mid=True, spikes=True):
    """black railings from p to q: two arched panels with a post between, spear points along the top. h: how high they are at the ends"""
    S = b.S; a, c = v3(p[0], 0, p[1]), v3(q[0], 0, q[1]); L = np.linalg.norm(c - a); F = Face(S, a, c - a); G = Face(S, c, a - c); n = 2 if mid and L > 2.6 else 1; B_ = BLACK; top = lambda u: h + rise * math.sin(math.pi * ((u * n / L) % 1 if 0 < u < L else 0))
    for j in range(n):
        s = 4 if S.far else 9
        for i in range(s):
            u0, u1 = L * (j + i / s) / n, L * (j + (i + 1) / s) / n; f = lambda u, e: h + rise * math.sin(math.pi * min(1, max(0, u * n / L - j))); t0, t1 = f(u0, 0), f(u1, 0); r = .024 if S.far else .018
            for K, sg in ((F, 1), (G, -1)): x0, x1, y_0, y_1 = (u0, u1, t0, t1) if sg > 0 else (L - u1, L - u0, t1, t0); S.poly([K.p(x0, y_0 - r, .012), K.p(x1, y_1 - r, .012), K.p(x1, y_1 + r, .012), K.p(x0, y_0 + r, .012)], 'plain', [(0, 0)] * 4, B_)
            if not S.far: S.poly([F.p(u0, t0 + r, .012), F.p(u1, t1 + r, .012), F.p(u1, t1 + r, -.012), F.p(u0, t0 + r, -.012)], 'plain', [(0, 0)] * 4, B_, n=UP)
    F.box(0, L, y0 + .06, y0 + .09, -.012, .012, 'plain', B_, faces='fk' if S.far else 'fkt'); [bar(S, F.p(L * i / n, y0, 0), F.p(L * i / n, h + .1, 0), .024, 'plain', B_, caps=not S.far) for i in range(1, n)]
    m = max(1, round(L / gap)); m = m // 3 if S.far else m; w = .016 if S.far else .008
    for i in range(m):
        u = L * (i + .5) / m
        if n > 1 and abs(u - L / 2) < .04: continue
        y1 = top(u) + (.1 if spikes else 0)
        for K, x in ((F, u), (G, L - u)):
            if S.far or not spikes: K.quad(x - w, x + w, y0, y1, .002, 'plain', B_)
            else: S.poly([K.p(x - w, y0, .002), K.p(x + w, y0, .002), K.p(x + w, y1 - .05, .002), K.p(x, y1 + .02, .002), K.p(x - w, y1 - .05, .002)], 'plain', [(0, 0)] * 5, B_)
def ground(S, poly, y, lay, tint, cell=3.0, hole=None):
    """a flat floor of any shape, in squares (so it can be shaded where things stand on it)"""
    from shapely.geometry import Polygon, box as B; from shapely.ops import triangulate; g = Polygon(poly); g = g.difference(hole) if hole is not None else g; x0, z0, x1, z1 = g.bounds; cell = 9 if S.far else cell; nx, nz = max(1, round((x1 - x0) / cell)), max(1, round((z1 - z0) / cell)); X, Z = np.linspace(x0, x1, nx + 1), np.linspace(z0, z1, nz + 1)
    for i in range(nx):
        for j in range(nz):
            q = g.intersection(B(X[i], Z[j], X[i + 1], Z[j + 1]))
            for k in (q.geoms if hasattr(q, 'geoms') else [q]):
                if k.is_empty or k.geom_type != 'Polygon' or k.area < .01: continue
                for t in ([k] if abs(k.convex_hull.area - k.area) < 1e-6 and not k.interiors else [t for t in triangulate(k) if k.buffer(1e-6).contains(t.centroid)]): S.flat([tuple(p) for p in t.exterior.coords[:-1]], y, lay, tint)
def picnic(b, x, z, ry=0.0, base=True, L=1.55):
    """a picnic bench: a slatted top, a seat each side, two splayed frames, and a parasol's base under it"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); h = L / 2; b.solid(x, z, L, 1.45, .8, ry)
    if S.far:
        F.box(-h, h, .7, .75, -.36, .36, 'plain', BENCHT, faces='flrktb'); [F.box(-h, h, .41, .45, s * .56 - .12, s * .56 + .12, 'plain', BENCHT, faces='fktb') for s in (-1, 1)]
        for u in (-h * .72, h * .72): [S.poly([F.p(u, 0, s * .46 - .05), F.p(u, 0, s * .46 + .05), F.p(u, .72, s * .25 + .05), F.p(u, .72, s * .25 - .05)], 'plain', [(0, 0)] * 4, BENCHW, n=F.U * e) for s in (-1, 1) for e in (-1, 1)]
        return
    for i in range(5): d = -.35 + i * .142; F.at(0, d).box(-h, h, .725, .762, 0, .135, 'lap', dim(BENCHT, .86 + .07 * (i * 7 % 5)), faces='flrktb', vy=-.03)
    for s in (-1, 1): [F.at(0, s * .57 - .13 + i * .134).box(-h, h, .425, .462, 0, .129, 'lap', dim(BENCHT, .95 + .08 * i), faces='flrktb', vy=-.03) for i in range(2)]
    for sg in (-1, 1):
        u = sg * h * .8; w = .03; T_ = BENCHW
        for s in (-1, 1): p, q = v3(*F.p(u + w * sg, 0, s * .47)), v3(*F.p(u + w * sg, .72, s * .2)); bar(S, p, q, .045, 'lap', T_, n=4)
        F.box(u - w, u + w, .64, .725, -.34, .34, 'lap', T_, faces='flrkb'); F.box(u - w * 2, u, .345, .425, -.68, .68, 'lap', T_, faces='flrkb'); bar(S, F.p(u, .4, 0), F.p(sg * .12, .7, 0), .035, 'lap', dim(T_, .92), n=4)
        for s in (-1, 1): bar(S, F.p(u + sg * .05, .39, s * .45), F.p(u + sg * .066, .39, s * .45), .014, 'plain', STEEL, METAL, 6, True); bar(S, F.p(u + sg * .05, .68, s * .24), F.p(u + sg * .066, .68, s * .24), .014, 'plain', STEEL, METAL, 6, True)
    if base: lathe(S, v3(x, 0, z), [(.27, 0), (.28, .02), (.28, .07), (.25, .09), (.05, .095), (.045, .17), (0, .172)], 'plain', lin('7b7268'), n=12)
def brolly(b, x, z, tint, h=2.45, base=True, seed=0):
    """a parasol, shut: its cloth furled round the pole and tied"""
    S = b.S; c = v3(x, 0, z); m = 5 if S.far else 8; PC = lin('5b6065'); k = 1.25 if S.far else 1; b.solid(x, z, .5, .5, h); bar(S, c + UP * .05, c + UP * (h + .08), .024 * k, 'plain', PC, n=3 if S.far else 6, caps=True)
    prof = [(.05, h - 1.32), (.15, h - 1.22), (.13, h - .95), (.075, h - .88), (.11, h - .7), (.085, h - .3), (.03, h + .02)]; prof = [(q * k, y) for q, y in (prof if not S.far else prof[::2])]
    lathe(S, c, prof, 'render', tint, n=m); lathe(S, c, [(prof[1][0], prof[1][1]), (0, prof[1][1] + .1)], 'render', dim(tint, .5), n=m) if not S.far else None
    if not S.far: [bar(S, c + v3(math.cos(a), 0, math.sin(a)) * .135 + UP * (h - 1.2), c + v3(math.cos(a), 0, math.sin(a)) * .06 + UP * (h - .1), .012, 'render', dim(tint, .72), n=3) for a in np.arange(8) * math.pi / 4 + seed]; lathe(S, c, [(.3, 0), (.3, .05), (.06, .09), (.035, .3)], 'plain', PC, n=10) if base else None
def parasol(b, x, z, tint, h=2.45, R=1.42, seed=0, base=False):
    """a parasol, open: eight panels sagging a little between their ribs, darker underneath"""
    S = b.S; c = v3(x, 0, z); PC = lin('8c9296'); m = 8; b.solid(x, z, .3, .3, h); A = [seed * .37 + i * math.pi / 4 for i in range(m + 1)]; e = lambda a, r, y: c + v3(math.cos(a) * r, y, math.sin(a) * r); ye = h - R * .4; bar(S, c + UP * .05, c + UP * (h + .06), .022, 'plain', PC, n=3 if S.far else 6, caps=True)
    for i, (a, a1) in enumerate(zip(A, A[1:])):
        am = (a + a1) / 2; n = nrm(v3(math.cos(am) * .4, 1, math.sin(am) * .4)); t = dim(tint, .95 + .05 * (i % 2)); tri = [e(a1, R, ye), e(a, R, ye), e(0, 0, h)]
        if S.far: S.poly(tri, 'plain', [(0, 0)] * 3, t, n=n); S.poly([p - UP * .03 for p in tri], 'plain', [(0, 0)] * 3, dim(tint, .4), n=-n); continue
        g = lambda q, r: e(q, r, h - (h - ye) * (r / R) ** 1.12 - (.03 * (r / R) if q == am else 0)); r1 = R * .5
        for (p, q) in ((a, am), (am, a1)):
            for s, k in ((1, 1.0), (-1, .45)): N = [nrm(v3(math.cos(w) * .4, 1, math.sin(w) * .4) + v3(-math.sin(w), 0, math.cos(w)) * (0 if w != am else .0)) * s for w in (q, p, p, q)]; o = -UP * .008 if s < 0 else 0 * UP; P4 = [g(q, R) + o, g(p, R) + o, g(p, r1) + o, g(q, r1) + o]; S.poly(P4, 'render', [(.4, 0), (0, 0), (.1, .45), (.3, .45)], dim(t, k), normals=N, n=N[0] * 1.0); S.poly([P4[3], P4[2], e(0, 0, h) + o], 'render', [(.3, .45), (.1, .45), (.2, .9)], dim(t, k), normals=[N[0], N[1], UP * s], n=n * s)
            v = [g(p, R), g(q, R)]; [S.poly([v[0] - UP * .13, v[1] - UP * .13, v[1], v[0]][::s], 'render', [(0, 0), (.3, 0), (.3, .1), (0, .1)][::s], dim(t, .92 if s > 0 else .5), n=v3(math.cos(am), 0, math.sin(am)) * s) for s in (1, -1)]      # (the bit that hangs down round the edge)
    if not S.far: [bar(S, e(a, .05, h - .42), e(a, R * .55, h - .3), .008, 'plain', PC, n=3) for a in A[:-1]]; lathe(S, c, [(.3, 0), (.3, .05), (.06, .09), (.035, .3)], 'plain', PC, n=10) if base else None
def cafe(b, x, z, ry=0.0, chairs=4):
    """a round glass-topped garden table, four grey sling chairs round it"""
    S = b.S; c = v3(x, 0, z); FR = lin('5a6067'); SL = lin('6a737a'); b.solid(x, z, 1.7, 1.7, .9, ry)
    if S.far: lathe(S, c, [(.52, .7), (.52, .73), (0, .731)], 'plain', SL, n=6)
    else: lathe(S, c, [(.5, .7), (.52, .71), (.52, .73), (.5, .735), (0, .736)], 'plain', lin('a9b4ba'), METAL, n=14); [bar(S, c + v3(math.cos(a), 0, math.sin(a)) * .42, c + v3(math.cos(a), 0, math.sin(a)) * .3 + UP * .7, .014, 'plain', FR, n=4) for a in (.4, 1.97, 3.54, 5.11)]
    for i in range(chairs):
        a = ry + 2 * math.pi * i / chairs + .78; F = Face(S, c + v3(math.sin(a), 0, math.cos(a)) * .92, v3(math.cos(a), 0, -math.sin(a)))
        if S.far: F.quad(-.25, .25, .42, .42, -.24, 'plain', SL, d1=.22, n=UP); F.quad(-.25, .25, .42, .9, .24, 'plain', SL, d1=.3); F.box(-.25, .25, .42, .9, .23, .23, 'plain', SL, faces='k'); continue
        F.quad(-.23, .23, .42, .43, -.24, 'render', SL, d1=.22, n=UP); F.quad(-.23, .23, .42, .43, -.24, 'render', dim(SL, .6), d1=.22, n=-UP); q = [F.p(-.23, .42, .22), F.p(.23, .42, .22), F.p(.23, .92, .32), F.p(-.23, .92, .32)]; S.poly(q, 'render', [(0, 0), (.3, 0), (.3, .3), (0, .3)], SL, n=F.n); S.poly(q[::-1], 'render', [(0, 0), (.3, 0), (.3, .3), (0, .3)], dim(SL, .85), n=-F.n)
        for s in (-1, 1): bar(S, F.p(s * .25, 0, -.26), F.p(s * .25, .64, -.22), .012, 'plain', FR, n=4); bar(S, F.p(s * .25, 0, .3), F.p(s * .25, .64, .2), .012, 'plain', FR, n=4); bar(S, F.p(s * .25, .64, -.24), F.p(s * .25, .64, .26), .015, 'plain', FR, n=4); bar(S, F.p(s * .24, .42, .22), F.p(s * .24, .94, .325), .012, 'plain', FR, n=4)
def sunbed(b, x, z, ry, up=.55, tint='93a097'):
    """a dark woven lounger with a grey-green cushion bleached by the sun, its back up a bit. Its foot points along +z turned by ry"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); W_, C_ = lin('6f7774'), lin(tint); P = F.p; b.solid(x, z, .7, 2.0, .75, ry); f0 = -.28; L = .78; a = up; tip = (.36 + math.sin(a) * L, f0 - math.cos(a) * L)
    F.box(-.34, .34, .2 if not S.far else .14, .34, f0 - .02, 1.0, 'deck' if not S.far else 'plain', W_, faces='flrt'); F.box(-.3, .3, .34, .43, f0, .97, 'render', C_, faces='flrt' if not S.far else 'flrt')
    for u0, u1, k0, k1, t in ((-.34, .34, -.03, .0, W_), (-.3, .3, 0, .085, C_)):
        n = (math.cos(a), math.sin(a)); g = lambda s, k: ((.36 if s == 0 else tip[0]) + n[0] * k, (f0 if s == 0 else tip[1]) + n[1] * k); q = lambda u, s, k: P(u, *g(s, k)); nn = nrm(UP * n[0] + F.n * n[1]); S.poly([q(u0, 0, k1), q(u1, 0, k1), q(u1, 1, k1), q(u0, 1, k1)], 'render', [(0, 0), (.4, 0), (.4, .5), (0, .5)], t, n=nn)
        S.poly([q(u1, 0, k0), q(u0, 0, k0), q(u0, 1, k0), q(u1, 1, k0)], 'render', [(0, 0), (.4, 0), (.4, .5), (0, .5)], t, n=-nn); S.poly([q(u0, 1, k0), q(u0, 1, k1), q(u1, 1, k1), q(u1, 1, k0)], 'render', [(0, 0)] * 4, t, n=nrm(UP * n[1] - F.n * n[0])); [S.poly([q(u, 0, k0), q(u, 1, k0), q(u, 1, k1), q(u, 0, k1)], 'render', [(0, 0)] * 4, t, n=F.U * s) for u, s in ((u0, -1), (u1, 1))]
    if S.far: return
    [F.box(sx * .3 - .03, sx * .3 + .03, 0, .2, sz - .03, sz + .03, 'plain', W_, faces='flrk') for sx in (-1, 1) for sz in (-.15, .85)]; [bar(S, P(sx * .3, .34, -.62), P(sx * .3, tip[0] - .12, tip[1] + .12), .012, 'plain', W_, n=4) for sx in (-1, 1)]; [bar(S, P(sx * .3, .3, f0), P(sx * .3, .3, -.95), .014, 'plain', W_, n=4) for sx in (-1, 1)]; [bar(S, P(sx * .3, 0, -.9), P(sx * .3, .3, -.9), .014, 'plain', W_, n=4) for sx in (-1, 1)]
def trough(b, x, z, L=1.7, ry=0.0, seed=0, h=.4):
    """an old stone trough full of pansies"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); F.box(-L / 2, L / 2, 0, h, -.21, .21, 'render', lin('ddd0b8'), faces='flrk'); b.solid(x, z, L, .42, .6, ry); rg = np.random.default_rng(seed)
    F.box(-L / 2, L / 2, h, h, -.21, .21, 'render', lin('ddd0b8'), faces='t'); F.box(-L / 2 + .06, L / 2 - .06, h + .005, h + .005, -.15, .15, 'gravel', (.3, .2, .13), faces='t')
    if S.far: F.box(-L / 2 + .06, L / 2 - .06, h, h + .12, -.14, .14, 'hedge', (.9, 1, .8), faces='flrkt'); return
    for i in range(round(L / .2)):
        u = -L / 2 + .14 + i * .2; q0 = F.p(u, h + .045, rg.uniform(-.03, .03)); bush(S, q0, .125, seed=seed + i, n=1, squash=.72, tint=(1.5, 1.75, .9)); cl = [lin(k) for k in ('f0bc18', '7a48b4', 'f4cf3a', '9466cc', 'eeb01c')]
        for j in range(10): a = j * 2.4 + i; e = .15 + 1.0 * ((j + .5) / 10) ** .6; o = v3(math.cos(a) * math.sin(e), math.cos(e), math.sin(a) * math.sin(e)); c = q0 + o * v3(.13, .1, .13) + UP * .006; o = nrm(o + UP * .4 + v3(*rg.uniform(-.25, .25, 3))); s = nrm(np.cross(o, v3(1, 0, .3))); t = np.cross(o, s); r = .024; S.poly([c + (s * math.cos(k * 1.256) + t * math.sin(k * 1.256)) * r for k in range(5)][::-1], 'plain', [(0, 0)] * 5, cl[(i + j // 3) % 5], n=o); S.poly([c + o * .004 + (s * math.cos(k * 2.09) + t * math.sin(k * 2.09)) * r * .38 for k in range(3)][::-1], 'plain', [(0, 0)] * 3, lin('3a2030'), n=o)
def grasspot(b, x, z, h=.5, pot=lin('5a5e63'), k=1.0, seed=0):
    """a tall square pot with a head of fine grass in it"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(1, 0, 0)); r = .16 * k; F.box(-r, r, 0, h, -r, r, 'plain', pot, faces='flrk'); b.solid(x, z, .36, .36, h + .3); rg = np.random.default_rng(seed); g = [lin('938a4e'), lin('b09a66'), lin('6d7a3e')]
    if S.far: ball(S, (x, h + .14 * k, z), .24 * k, g[0], n=0); return
    F.box(-r + .02, r - .02, h - .03, h - .03, -r + .02, r - .02, 'gravel', (.3, .2, .13), faces='t')
    for i in range(int(230 * k)): a = rg.uniform(0, 6.28); o = v3(math.cos(a), 0, math.sin(a)); L = rg.uniform(.2, .4) * k; e = rg.uniform(.1, 1.15) ** 1.2; s = np.cross(o, UP) * .0055; p0 = v3(x, h - .03, z) + o * rg.uniform(0, .08); p1 = p0 + o * L * e * .5 + UP * L * .8; p2 = p0 + o * L * e + UP * L * (1 - e * .35); c = g[i % 3]; [S.poly([p0 - s * d, p0 + s * d, p1 + s * d, p1 - s * d], 'plain', [(0, 0)] * 4, dim(c, .7), n=nrm(UP + o * d * .4)) or S.poly([p1 - s * d, p1 + s * d, p2], 'plain', [(0, 0)] * 3, c, n=nrm(UP + o * d * .4)) for d in (1, -1)]

# ================================================================ the clubhouse: hollow (its inside is js/levels/clubin.js's), its doors a shape of their own
from clubland import XB, XW, WX, HOUSE as CLUBP, TERRACE, MATTING, SLAB
RB = 7.35      # (the back of the tall wall the front roof leans on)
def strappy(S, c, k, seed):      # (a cabbage palm in a pot: long leaves arching out of the middle)
    rg = np.random.default_rng(seed)
    for i in range(46):
        a = i * 2.39996; e = .15 + 1.15 * (i / 46); o = v3(math.cos(a), 0, math.sin(a)); s = np.cross(o, UP) * .022; L = .62 * k * rg.uniform(.8, 1.15); d = nrm(o * math.sin(e) + UP * math.cos(e)); m = c + UP * .12 + d * L * .55; t = c + UP * .12 + d * L + o * .12 * e - UP * .1 * e; col = tone('hedge', '7f9a3c' if i % 3 else 'a9b24e', rg.uniform(.8, 1.2)); [S.poly(q[::g], 'hedge', [(0, 0)] * len(q), col, normals=[nrm(d + UP)] * len(q), n=nrm(np.cross(s, d)) * g, noao=True) for g in (1, -1) for q in ([c + UP * .1 - s, c + UP * .1 + s, m + s, m - s], [m - s, m + s, t])]
def sidelight(F, c, w, note=0):      # (a narrow pair of lights: a little one over a bigger one)
    S = F.S; a, b = c - w / 2, c + w / 2
    if S.far: F.quad(a, b, 1.0, 2.14, .02, 'plain', DOORW); clear(F, a + .07, b - .07, 1.08, 1.68, .05); clear(F, a + .07, b - .07, 1.8, 2.06, .05); return
    for y0, y1 in ((1.0, 1.72), (1.74, 2.14)):
        frame(F, [a, b], [y0, y1], -.05, .012, .07, DOORW); clear(F, a + .07, b - .07, y0 + .07, y1 - .07, -.03)
    F.quad(a, b, 1.68, 1.78, 0, 'plain', dim(WOOD, .4))
    if note == 1: F.quad(c - .11, c + .06, 1.09, 1.17, -.026, 'plain', lin('8fd21e')); F.quad(c + .13, c + .31, 1.08, 1.2, -.026, 'plain', lin('c8321e')); F.quad(c + .14, c + .31, 1.2, 1.32, -.026, 'plain', lin('d8a23a'))
    if note == 2: card(F, c - .26, c - .06, 1.24, 1.55, -.026, 2); F.quad(c + .16, c + .32, 1.08, 1.15, -.026, 'plain', lin('b03028'))
PW = 1.97      # (half the porch's width)
def clubhouse(far):
    b = Build('clubhouse', far, CLUBP, CO, RY, base=('render', SKYW, .3), lay='render', tint=SKYW, top=3.05); S = b.S; f = Ef(S, cs.FRONT, cs.SIDE[1]); U = lambda z: cs.SIDE[1] - z; L = cs.SIDE[1] - cs.SIDE[0]; E = cs.EAVE[1]; g0, g1 = U(ZC + PW), U(ZC - PW)
    # ---- the long front: posts, pairs of glazed doors between them, boards over
    for w in cs.WINDOWS: n = abs(w['z'] - ZC); south = w['z'] > ZC; pairdoors(f, U(w['z']), w['w'], .06, 2.12, note=(() if n > 8 else (1,) if south and n < 4 else (0,) if n < 7.5 else ()))
    edges = [0.0] + [U(z) for z in sorted(cs.POSTS, reverse=True)[1:]] + [L]; ws = sorted((U(w['z']) - w['w'] / 2, U(w['z']) + w['w'] / 2) for w in cs.WINDOWS); s = 0.0
    for a, c in ws + [(L, L)]:      # (between the frames)
        if a - s > .01 and not (s > g0 - .6 and a < g1 + .6 and a - s > 3): f.quad(s, a, 0, 2.12, -.02, 'plain', dim(WOOD, .62))
        elif a - s > 3: f.quad(s, g0, 0, 2.12, -.02, 'plain', dim(WOOD, .62)); f.quad(g1, a, 0, 2.12, -.02, 'plain', dim(WOOD, .62))
        s = c
    for a, c in ((0, g0), (g1, L)):
        f.box(a, c, 0, .06, -.05, .05, 'plain', dim(DOORW, .7), faces='ft'); f.quad(a, c, 2.12, E + .1, -.01, 'lap', WOOD, vy=2.12); f.box(a, c, 2.12, 2.17, 0, .035, 'lap', dim(DOORW, .95), faces='ftb') if not far else None; f.box(a, c, 2.2, 2.32, 0, .05, 'lap', WOOD, faces='ftb') if not far else None
    for z in cs.POSTS: post(f, U(z), .2, 0, E, -.03, .06, UPRT)
    for u in (.1, L - .1): post(f, u, .2, 0, E, -.03, .06)
    if not far:
        k = 1.0
        for i in range(int(L / .41) + 1):      # the rafters' ends, showing under the gutter
            u = .2 + i * .41
            if g0 - .1 < u < g1 + .1 or u > L: continue
            f.box(u - .025, u + .025, 2.36, 2.46, 0, .33, 'lap', dim(WOOD, .8), faces='lrb'); f.box(u - .025, u + .025, 2.36, 2.46, .33, .335, 'lap', PALEW, faces='f')
        for z in (ZC + 5.0, ZC - 6.95): f.box(U(z) - .13, U(z) + .13, 2.2, 2.47, .05, .06, 'plain', GOLD, faces='flrtb'); card(f, U(z) - .125, U(z) + .125, 2.205, 2.465, .064, 9)
        for z in (ZC + 6.1, ZC + 4.0, ZC - 4.0, ZC - 6.0, ZC - 8.1, ZC + 8.2):      # (the lamps' and baskets' brackets)
            u = U(z); bar(S, f.p(u, 2.2, .06), f.p(u, 2.46, .42), .011, 'plain', BLACK, n=4); bar(S, f.p(u, 2.42, .06), f.p(u, 2.46, .42), .009, 'plain', BLACK, n=4); ball(S, f.p(u, 2.5, .43), .035, STEEL, METAL, n=0); bar(S, f.p(u, 2.46, .42), f.p(u + .06, 2.2, .36), .006, 'plain', BLACK, n=3)
    # ---- the roof: one long slope up to the foot of the old tall wall, and the entrance's gable run back into it
    t = -(cs.RIDGE[1] - E) / (cs.RIDGE[0] - cs.EAVE[0]); X0, X1, zs, zn = cs.RIDGE[0], cs.FRONT, cs.SIDE[1], cs.SIDE[0]; DK = dim(WOOD, .55)
    main_ = Part([(X0, zs), (X1, zs), (X1, zn), (X0, zn)], [None, t, None, False], E, [.22, cs.EAVE[0] - X1, .22, 0]); HW, OV = PW, .17; tg = .92; yo = 4.47 - tg * (HW + OV); pg = Part([(X0 + .5, ZC + HW), (cs.GABLE, ZC + HW), (cs.GABLE, ZC - HW), (X0 + .5, ZC - HW)], [tg, None, tg, False], yo, [OV, .3, OV, 0])
    S.soft = ('tiles', 'brick'); ROWS.update(edge=.66, thick=.012, flat=True, warm=(5.4, 5.0, 3.9), sun=SUNB); roof(S, [main_, pg], tint=SLT, gut=lin('2e2a29'), fas=dim(WOOD, .75), soff=DK, drop=.13, ridge_tint=dim(SLT, .9)); ROWS.update(edge=.8, thick=.028, flat=False, warm=None)      # (its tiles lie flatter than the homes', a thin dark line at each row)
    # the gable's wall: a glazed triangle in three over the doors, boards, a light, a camera at its peak
    F = Ef(S, cs.GABLE, ZC + HW); W = 2 * HW; hy = lambda u: yo + tg * (min(u, W - u) + OV); GL = lin('b9b4ab'); gd = .02
    F.shape([(0, 2.14), (W, 2.14), (W, hy(0) - .06), (HW, hy(HW) - .06), (0, hy(0) - .06)], 0, 'lap', WOOD, vy=2.14)
    def tri(p): F.shape(p, gd if not far else .03, 'plain', GL)
    y0 = 2.8; top_ = 4.23; gl = [(HW - (top_ - y0) / tg, y0), (HW + (top_ - y0) / tg, y0), (HW, top_)]; tri(gl); (clear(F, gl[0][0], gl[1][0], y0, top_, gd + .02, gl) if not far else None)      # (three lights in one gable: one pane, the bars laid over it)
    if not far:
        for sg in (-1, 1): beam(F, (HW + sg * .02, y0 - .02), (HW + sg * .62, y0 + .87), .15, 0, .07, more(WOOD, 1.1)); beam(F, (HW + sg * 1.6, y0 - .04), (HW, y0 - .04 + 1.6 * tg), .11, 0, .06, dim(WOOD, .9))
        for sg in (-1, 1):      # (the boards up its edges, cut off upright at the bottom, a dark line of tiles over them)
            e_ = HW + OV + .03; k_ = .1 * math.hypot(1, tg); ym = 4.372; L_ = e_ * math.hypot(1, tg) / M['lap']; w_ = .15 / M['lap']; S.poly([F.p(HW, ym - k_, .305), F.p(HW + sg * e_, ym - tg * e_ - k_, .305), F.p(HW + sg * e_, ym - tg * e_ + k_, .305), F.p(HW, ym + k_, .305)], 'lap', [(0, .02), (L_, .02), (L_, .02 + w_), (0, .02 + w_)], dim(WOOD, .95), OWN, F.n); q_ = [(HW, ym - k_), (HW + sg * e_, ym - tg * e_ - k_)]; S.poly([F.p(*q_[0], .27), F.p(*q_[1], .27), F.p(*q_[1], .305), F.p(*q_[0], .305)], 'lap', [(0, 0)] * 4, dim(WOOD, .7), n=nrm(-UP - F.U * sg * tg))
        F.box(HW - 1.72, HW + 1.72, y0 - .06, y0, 0, .06, 'lap', DOORW, faces='ftb'); F.box(HW - 1.83, HW + 1.83, 2.56, 2.76, 0, .1, 'lap', WOOD, faces='flrtb')
        F.box(HW - .185, HW + .185, 2.35, 2.47, .0, .08, 'plain', lin('d8d2bd'), faces='flrtb'); F.box(HW - .175, HW + .175, 2.36, 2.46, .08, .085, 'plain', lin('f1e6c8'), GLOW, faces='f'); [F.quad(HW - .12 + i * .048, HW - .1 + i * .048, 2.375, 2.445, .087, 'plain', lin('fff6e2'), GLOW) for i in range(6)]
        for sg in (-1, 1): u = HW + sg * (HW - .05); bar(S, F.p(u, 2.25, .06), F.p(u + sg * .02, 2.6, .36), .012, 'plain', BLACK, n=4); ball(S, F.p(u + sg * .02, 2.63, .37), .03, STEEL, METAL, n=0)
        c = F.p(HW, 4.13, .44); F.box(HW - .07, HW + .07, 4.24, 4.3, .305, .47, 'plain', WHT, faces='flrtb'); bar(S, F.p(HW, 4.3, .43), F.p(HW, 4.2, .43), .05, 'plain', WHT, n=8); lathe(S, c, [(0, -.205), (.05, -.197), (.085, -.165), (.1, -.115)], 'plain', lin('4c4a48'), METAL, 12); lathe(S, c, [(.104, -.12), (.12, -.105), (.122, -.05), (.108, .02), (.088, .07), (.06, .09), (0, .1)], 'plain', WHT, n=12); lathe(S, c, [(.124, -.108), (.124, -.092)], 'plain', lin('b9ac80'), n=12)
    else: [F.beam((HW, y0), (HW + sg * .84, y0 + 1.03), .17, 0, .06, 'plain', WOOD) for sg in (-1, 1)]; F.box(0, W, 2.56, 2.78, 0, .05, 'plain', dim(WOOD, .9), faces='f')
    # its lower half: corner posts, a sidelight each side over a cream plinth, the doors' frame
    for sg in (-1, 1):
        c = HW + sg * 1.465; sidelight(F, c, .8, 1 if sg < 0 else 2); a, e = (0, HW - .92) if sg < 0 else (HW + .92, W); lo, hi = min(a, e), max(a, e); [F.quad(u0, u1, v0, v1, -.01 if not far else 0, 'plain', dim(WOOD, .7)) for u0, u1, v0, v1 in ((lo, hi, 0, 1.04), (lo, c - .36, 1.04, 2.14), (c + .36, hi, 1.04, 2.14), (c - .36, c + .36, 2.1, 2.14))]; post(F, .075 if sg < 0 else W - .075, .15, .92, 2.56, -.03, .06)
        F.box(lo - (.03 if sg < 0 else 0), hi + (.03 if sg > 0 else 0), 0, .9, 0, .07, 'render', CREAMW, faces='flr'); F.box(lo - .05, hi + .05, .9, .95, -.02, .12, 'lap', DOORW, faces='flrtb'); F.box(HW + sg * .92 - .045, HW + sg * .92 + .045, 0, 2.2, -.05, .03, 'upvc', DOORW, faces='flr')
    F.box(HW - .96, HW + .96, 2.12, 2.2, -.05, .03, 'upvc', DOORW, faces='fb'); F.box(HW - .92, HW + .92, 0, .025, -.2, .1, 'plain', lin('8d8f90'), METAL, faces='ft'); (pairdoors(F, HW, 1.84, .03, 2.12, (0, 1)) if far else None)
    if not far:      # (the silver tread plate; the stop the doors shut against)
        F.box(HW - .92, HW + .92, 2.03, 2.125, -.1, -.05, 'upvc', dim(DOORW, .6), faces='fb'); F.box(HW - 1.02, HW + 1.02, 0, .03, .1, .62, 'plain', more(lin('a8a39c'), 1.2), faces='flrt'); [F.quad(HW - 1.0 + i * .1, HW - .96 + i * .1, .031, .0315, .14, 'plain', lin('86827c'), d1=.58, n=UP) for i in range(20)]
    for K, uu in ((Sf(S, ZC + HW, cs.FRONT), 1), (Nf(S, ZC - HW, cs.GABLE), -1)):      # (its two short sides: a little window in each)
        D = cs.GABLE - cs.FRONT; [K.quad(u0, u1, v0, v1, 0, 'plain', dim(WOOD, .7)) for u0, u1, v0, v1 in ((0, D, 0, 1.04), (0, .12, 1.04, 2.14), (D - .12, D, 1.04, 2.14), (0, D, 2.1, 2.6))]; K.box(0, D + .03, 0, .9, 0, .05, 'render', CREAMW, faces='f'); K.box(0, D + .05, .9, .95, 0, .08, 'lap', DOORW, faces='ftb'); K.quad(0, D, 2.14, 2.6, .01, 'lap', WOOD, vy=2.14); sidelight(K, D / 2 - .0, D - .16)
    # ---- brick stubs either side of the way in
    for sg in (-1, 1):
        z = ZC + sg * 1.06; x0, x1 = cs.GABLE + .07, cs.GABLE + 1.95; K = Sf(S, z, x0); K.box(0, x1 - x0, 0, .78, -.1075, .1075, 'brick', REDB, faces='frk'); K.box(-0, x1 - x0, .78, .89, -.112, .112, 'brick', dim(REDB, .95), faces='frkt', swap=True, vy=.03); b.solid((x0 + x1) / 2, z, x1 - x0, .215, .9)
        if not far:
            Q = Ef(S, x1, z + .1075)
            if sg < 0: Q.box(0, .215, .6, .87, 0, .008, 'plain', GOLD, METAL, faces='flrtb'); card(Q, .004, .211, .604, .866, .011, 9)
            K2 = Sf(S, z + .1075, x0) if sg < 0 else Nf(S, z - .1075, x1); u = (x1 - x0) - .55 if sg < 0 else .55; card(K2, u - .11, u + .11, .5, .8, .006, 2)
    # ---- the ends, the tall wall and everything behind: flat roofs, painted blue
    top = lambda x: min(cs.RIDGE[1], cs.RIDGE[1] + (x - X0) * -t) - .02
    for K, uu in ((Sf(S, zs, RB), 1), (Nf(S, zn, cs.FRONT), -1)):
        D = cs.FRONT - RB; o = [(0, 0), (D, 0), (D, E + .05), (X0 - RB, 4.86), (0, 4.95)] if uu > 0 else [(0, 0), (D, 0), (D, 4.95), (cs.FRONT - X0, 4.86), (0, E + .05)]; K.shape(o, 0, 'lap', dim(WOOD, .95))
    Tb = lin('e6e8e8'); K = Wf(S, RB, zn - .02); D = zs - zn + .04; K.quad(0, D, 3.0, 4.98, 0, 'render', (.13, .7, 1.0)); H = Ef(S, X0 + .03, zs + .06); H.box(0, D + .08, 4.84, 5.08, -.3, 0, 'render', lin('d9d2c8'), faces='flrkt'); [H.box(i * 1.6 - .006, i * 1.6 + .006, 4.84, 5.082, 0, .003, 'plain', lin('8a8d92'), faces='f') for i in range(1, 15)] if not far else None
    def felt(x0, x1, z0, z1, y, tint, edge=.16, fc=lin('4a4038'), over=.12, down=False):
        sd = int(abs(x0 * 7 + z0 * 3) * 10); rg = np.random.default_rng(sd); a0, a1, c0, c1 = x0 - over, x1, z0 - over, z1 + over; base, worn, stain = (tuple(c) for c in tint); big = (c1 - c0) * (a1 - a0) > 20
        def T(x, z, k):      # (each sheet its own age; long pale streaks where it's been walked on and dried out, brown where the water's stood; black dirt along every edge)
            q = mul_(base, .9 + .16 * _h(k, 1, sd)); u, v = (z, x) if down else (x, z); s = vn(u * 2.4 + 3, v * .17, sd) * .62 + vn(u * 5.1, v * .3, sd + 6) * .38; q = mix_(q, worn, .9 * step_(.5, .86, s) * (.45 + .55 * vn(v * .45, u * .8, sd + 2))); q = mul_(q, 1 - .5 * step_(.55, .9, vn(u * 3.3 + 11, v * .2, sd + 7)))
            q = mix_(q, stain, .75 * step_(.52, .76, fb(x * .24 + 9, z * .3, sd + 3))); q = mul_(q, .9 + .2 * vn(x * 1.1, z * 1.9, sd + 4)); e = min(x - a0, z - c0, c1 - z, a1 - x); return mix_(q, (.018, .017, .018), .88 * math.exp(-max(0, e) / .16)) if big else q
        ns = max(1, round(c1 - c0)); nx = max(2, round((a1 - a0) / ((1.5 if far else .8) if down else (.6 if far else .36)))); m = (2 if far else 3) if down else 1
        for k in range(ns):
            zz = [c0 + (c1 - c0) * (k + h / m) / ns for h in range(m + 1)]; xx = [a0 + (a1 - a0) * i / nx for i in range(nx + 1)]; o = len(S.P)
            for x in xx:
                for z in zz: S.P.append(v3(x, y, z)); S.N.append(UP); S.UV.append((z / 1.6, x / 1.6) if down else (x / 1.6, z / 1.6)); S.C.append(T(x, z, k)); S.L.append(LAY['render']); S.K.append(OWN)
            for i in range(nx):
                for h in range(m): a, b_ = o + i * (m + 1) + h, o + (i + 1) * (m + 1) + h; S.I += [(a, a + 1, b_ + 1), (a, b_ + 1, b_)] if (i + h) % 2 else [(a, a + 1, b_), (a + 1, b_ + 1, b_)]
            S.F.append((o, len(S.P) - o, 2))
            if k and not far: xs_ = xx[::2] + ([xx[-1]] if len(xx) % 2 == 0 else []); [S.poly([v3(p, y + .006, zz[0] + .035), v3(q, y + .006, zz[0] + .035), v3(q, y + .006, zz[0]), v3(p, y + .006, zz[0])], 'plain', [(0, 0)] * 4, base, n=UP, tints=[mul_(T(v, zz[0], k), .5) for v in (p, q, q, p)]) for p, q in zip(xs_, xs_[1:])]      # (the lap over the next one)
        if big:
            sheet_ = lambda z: min(ns - 1, max(0, int((z - c0) / (c1 - c0) * ns)))
            for _ in range(int((a1 - a0) * (c1 - c0) / 55) + 1):      # (squares of newer felt torched over the leaks)
                w, d = rg.uniform(.6, 1.7), rg.uniform(.45, 1.1); u, p = rg.uniform(a0 + .4, a1 - w - .4), rg.uniform(c0 + .4, c1 - d - .4); q = mul_(base, rg.uniform(.7, .95)); S.poly([v3(u, y + .009, p + d), v3(u + w, y + .009, p + d), v3(u + w, y + .009, p), v3(u, y + .009, p)], 'render', [(0, 0), (w / 1.6, 0), (w / 1.6, d / 1.6), (0, d / 1.6)], q, n=UP, tints=[mul_(q, rg.uniform(.85, 1.2)) for _ in range(4)])
            for h in range(3 if down else 0):      # (where the water stands: a pale tide mark, darker inside)
                n = 9 if far else 16; c = (rg.uniform(a0 + 1, a1 - 1), rg.uniform(c0 + .8, c1 - .8)); R1, R2, f1, f2 = rg.uniform(.45, 1.5), rg.uniform(.3, .75), rg.uniform(0, 6), rg.uniform(0, 6); e = lambda i, k: (lambda a: (min(a1 - .05, max(a0 + .1, c[0] + math.cos(a) * R1 * k * (1 + .16 * math.sin(3 * a + f1)))), min(c1 - .1, max(c0 + .1, c[1] + math.sin(a) * R2 * k * (1 + .14 * math.sin(2 * a + f2))))))(-i * 2 * math.pi / n); here = T(*c, sheet_(c[1])); rim = mix_(here, worn, .3); inn = mul_(here, .93); kk = [(1.12, None), (1.0, rim), (.86, inn)]; col = lambda q, t: T(*q, sheet_(q[1])) if t is None else tuple(t)
                for (k0, t0), (k1, t1) in zip(kk, kk[1:]):
                    for i in range(n): qs = [e(i, k0), e(i + 1, k0), e(i + 1, k1), e(i, k1)]; S.poly([v3(q[0], y + .011, q[1]) for q in qs], 'render', [(q[0] / 1.6, q[1] / 1.6) for q in qs], base, n=UP, tints=[col(qs[0], t0), col(qs[1], t0), col(qs[2], t1), col(qs[3], t1)], noao=True)
                S.poly([v3(e(i, .86)[0], y + .011, e(i, .86)[1]) for i in range(n)], 'render', [(e(i, .86)[0] / 1.6, e(i, .86)[1] / 1.6) for i in range(n)], inn, n=UP, noao=True)
        for K, D in ((Wf(S, x0 - over, z0 - over), z1 - z0 + 2 * over), (Sf(S, z1 + over, x0 - over), x1 - x0 + over), (Nf(S, z0 - over, x1), x1 - x0 + over)): K.box(0, D, y - edge, y + .03, -.03, 0, 'upvc', fc, faces='fb' if not far else 'f'); (S.poly([K.p(0, y - edge + .02, -over), K.p(D, y - edge + .02, -over), K.p(D, y - edge + .02, 0), K.p(0, y - edge + .02, 0)], 'upvc', [(0, 0)] * 4, dim(fc, .7), n=-UP) if not far else None)
    BR = (lin('7c716b'), lin('c0b7b1'), lin('6b584d')); felt(4.75, RB, zn, zs, 3.28, (lin('766c67'), lin('b4aca7'), lin('5d5049')), .2, lin('2e2622')); felt(XB, 4.75, zn, zs, 3.08, BR, .18, lin('2e2622'), over=.25); felt(XW, XB - .25, -7.6, 2.0, 2.94, (lin('43587c'), lin('a3b6d6'), lin('4d484c')), .22, lin('1a1716'), .34, True); felt(-2.3, 8.9, -14.5, zn - .22, 2.8, (lin('dcdad8'), lin('f4f4f4'), lin('b9b5b6')), .2, lin('332e2b'), down=True); felt(-2.3, XB - .13, zn - .1, -8.06, 2.79, BR, .18, lin('2e2622'), 0)
    if not far:      # (a lead strip up the foot of each step, soil pipes through the felt, a cable strung over it all)
        [S.poly([v3(x, y + .012, zs + .1), v3(x + .16, y + .012, zs + .1), v3(x + .16, y + .012, zn - .1), v3(x, y + .012, zn - .1)], 'plain', [(0, 0)] * 4, lin('5b5a5c'), n=UP) for x, y in ((RB - .17, 3.28), (4.58, 3.08))]
        for x, y, z in ((1.6, 3.08, 7.5), (2.4, 3.08, -6.5), (6.1, 3.28, 9.6), (-5.2, 2.94, -5.8), (-12.6, 2.94, -.4), (3.2, 2.8, -12.4)): bar(S, v3(x, y, z), v3(x, y + .34, z), .055, 'plain', lin('3a3a3c'), n=7); lathe(S, v3(x, y + .34, z), [(.075, 0), (.075, .04), (0, .07)], 'plain', lin('3a3a3c'), n=7); lathe(S, v3(x, y, z), [(.16, .008), (.06, .05)], 'plain', lin('54555a'), n=7)
    # their walls
    BK = lin('4c474a'); bw = Wf(S, XB, 2.0); wd = zs - 2.0
    def flatwall(K, D, h, lay, tint, holes=()): wall(K, 0, D, 0, h, holes, lay, tint, (.35, h - .5) if not far else ())
    if not far: pass
    window(bw, 3.4, 1.6, 1.2, 2.5, (1, 1), (1,), 5, lin('2c2624'), sill=None, wt=SKYW); flatwall(bw, wd, 2.95, 'render', SKYW, bw.holes); s_ = Sf(S, zs, XB); flatwall(s_, RB - XB, 3.1, 'render', SKYW); pipe(bw, 5.1, 3.05, .25, gut=lin('4a4f55')); vent(bw, 5.6, 2.55, .3, .22)
    q = Wf(S, XW, -7.6); soliddoor(q, 5.0, .95, 2.1, lin('d9dcdc'), look=.3, wt=BK, wl='timber'); flatwall(q, 9.6, 2.8, 'timber', (.2, .165, .155), q.holes); q2 = Sf(S, 2.0, XW); flatwall(q2, XB - XW, 2.8, 'timber', (.2, .165, .155)); q3 = Nf(S, -7.6, XB); flatwall(q3, XB - XW, 2.8, 'timber', (.2, .165, .155)); q4 = Wf(S, -2.3, -14.5); flatwall(q4, 6.9, 2.65, 'timber', (.2, .165, .155)); q5 = Nf(S, -14.5, 8.9); flatwall(q5, 11.2, 2.65, 'timber', (.24, .2, .185)); q6 = Ef(S, 8.9, zn); flatwall(q6, zn + 14.5, 2.65, 'lap', WOOD)
    [card(q, u, u + w, y, y + h, .02, nm) for u, w, y, h, nm in ((3.6, .35, 1.4, .5, 0), (6.9, .5, 1.3, .35, 2), (8.4, .3, 1.5, .42, 1)) if not far]; cabinet(q, 7.6, 1.7); wheelie(b, XW - .75, -5.6, -math.pi / 2, big=True); wheelie(b, XW - .75, -7.2, -math.pi / 2, lid=lin('355f8a'), big=True); (lambda P_: (S.poly([P_.p(-.9, 2.25, .0), P_.p(.9, 2.25, .0), P_.p(.9, 2.05, 1.0), P_.p(-.9, 2.05, 1.0)], 'render', [(0, 0)] * 4, lin('4a4650'), n=UP), S.poly([P_.p(-.9, 2.24, .0), P_.p(.9, 2.24, .0), P_.p(.9, 2.04, 1.0), P_.p(-.9, 2.04, 1.0)], 'render', [(0, 0)] * 4, dim(lin('4a4650'), .6), n=-UP)))(q.at(5.0))
    # on the roofs: air conditioners up the blue wall, a door out, the kitchen's duct and cowl
    def unit(K, u, y, w=1.0, h=.8):
        K.box(u - w / 2, u + w / 2, y, y + h, .06, .42, 'upvc', lin('e2e1dc'), faces='flrtb'); c = K.p(u - w * .14, y + h * .5, .42); r = h * .36
        if far: [S.poly([c + K.n * g + (K.U * math.cos(a) + UP * math.sin(a)) * r * f for a in np.arange(8) * math.pi / 4], 'plain', [(0, 0)] * 8, lin(t), n=K.n) for g, f, t in ((.01, 1.08, 'a9aaa8'), (.03, .9, '3c3e41'), (.05, .3, '8a8c8c'))]; return
        A = [i * math.pi / 6 for i in range(12)]; S.poly([c + K.n * .004 + (K.U * math.cos(a) + UP * math.sin(a)) * r for a in A], 'plain', [(0, 0)] * 12, lin('3c3e41'), n=K.n); [bar(S, c + K.n * .012 - (K.U * math.cos(a) + UP * math.sin(a)) * r, c + K.n * .012 + (K.U * math.cos(a) + UP * math.sin(a)) * r, .008, 'plain', lin('c9cac8'), n=3) for a in (0, .785, 1.57, 2.356)]; K.box(u + w * .3, u + w * .46, y + .1, y + h - .1, .42, .425, 'plain', lin('c6c8c6'), faces='f'); [K.box(u + s * w * .38 - .02, u + s * w * .38 + .02, y - .05, y, 0, .4, 'plain', GREY, faces='flrb') for s in (-1, 1)]
    zu = lambda z: z - (zn - .02)
    KP = K
    for z, w in ((3.25, 1.05), (4.8, 1.2), (6.95, 1.1)): unit(K, zu(z), 3.36, w, .84)
    K.box(zu(-.1) - .5, zu(-.1) + .5, 3.28, 4.8, 0, .3, 'lap', lin('49342c'), faces='flrt'); unit(bw, 2.0, 1.95, .95, .78)
    WG = lin('bcae9c'); n_ = 5 if far else 10; bar(S, v3(-1.6, 3.35, -9.4), v3(-2.4, 3.3, -5.6), .17, 'plain', WG, METAL, n_, True); bar(S, v3(-1.6, 3.35, -9.4), v3(-1.6, 2.7, -9.75), .17, 'plain', WG, METAL, n_); bar(S, v3(-2.4, 3.0, -5.6), v3(-2.4, 3.55, -5.6), .2, 'plain', WG, METAL, n_, True); SV = lin('b6babf'); bar(S, v3(-9.0, 2.94, -1.6), v3(-9.0, 3.45, -1.6), .32, 'plain', SV, METAL, n_); bar(S, v3(-9.0, 3.45, -1.6), v3(-9.0, 3.85, -1.6), .5, 'plain', SV, METAL, n_, True, r1=.42); Z = Wf(S, -15.7, -4.1); Z.box(0, 1.5, 2.96, 3.7, -.5, .2, 'upvc', lin('c9c9ca'), faces='flrkt'); Z.box(.7, 1.35, 3.05, 3.6, .2, .205 if not far else .24, 'plain', lin('4c4a48'), faces='f'); bar(S, v3(-8.6, 3.05, -1.5), v3(-1.4, 3.05, -1.5), .07, 'plain', lin('b9a591'), n=4 if far else 6); Q_ = [v3(-1.4, 3.14, -1.5), v3(.6, 3.12, -2.9), v3(2.2, 3.12, -4.6), v3(4.7, 3.14, -2.6), v3(4.8, 3.33, -2.6), v3(RB, 3.33, -.6)]; [bar(S, a_, b_, .02, 'plain', lin('2a2624'), n=3) for a_, b_ in zip(Q_, Q_[1:])]
    p = v3(7.6, 5.05, zn + .15); lathe(S, p + v3(.3, .1, 0), [(0, -.02), (.14, .02), (.26, .1)], 'plain', WHT, n=10) if not far else None; bar(S, p, p + v3(.3, .1, 0), .02, 'plain', GREY, n=3)      # (the dish on the end)
    for z in (ZC + 8.35, ZC + 4.25, ZC - 4.25, ZC - 8.35): hang(S, main_, 0, (zs + .22) - z, 3.35, .98, 1.2, lin('5a534e'), lin('d2cfc6'))
    # ---- a few small lights along the gutter, and no more: it's Christmas, but it's their front
    if not far: y = E - .16; [lights(S, [(cs.EAVE[0] + .16, y, z0), (cs.EAVE[0] + .16, y, z1)], step=.5, size=.02, sag=.03) for z0, z1 in ((zs, ZC + 2.4), (ZC - 2.4, zn))]
    zp = lambda z: z; dr = [(z, 3.4, .7, .3) for z in (3.25, 4.8, 6.95)] + [(4.0, 1.95, 1.5, .34), (7.6, 2.6, 1.2, .2), (3.45, 1.2, .8, .25), (4.95, 1.2, .8, .25)]
    flakes(bw, .1, wd - .1, 0, 1.5, 34, 5); flakes(s_, .1, RB - XB - .1, 0, 1.6, 18, 6); flakes(KP, .3, zs - zn - .3, 3.3, 4.8, 22, 7)
    BLUE = painted(runs=dr); CRM = painted(MUD, .45)
    weather(S, {'render': dict(near=(.36, .55), far=(1.3, 1.1), fn=lambda a, c: a.y1 > 2.9 and BLUE(a, c) or (CRM(a, c) if a.y1 < 1 else c), least=.4), 'lap': dict(near=(1.1, .8), far=(3, 1.5), fn=boards, least=.9), 'timber': dict(near=(.9, .8), far=(2, 1.4), fn=boards), 'tiles': dict(near=(.9, 1.1), far=(1.8, 1.8), fn=slates), 'brick': dict(near=(.4, .3), far=(3, 3), fn=bricks, least=.3)})
    # ---- what's solid: its walls (the room itself is open), and all that's shut off behind
    r = cs.ROOM; w = cs.T
    for x0, x1, z0, z1 in ((r['x0'], cs.FRONT, zn, r['z0']), (r['x0'], cs.FRONT, r['z1'], zs), (r['x1'], cs.FRONT, r['z0'], ZC - 1.87), (r['x1'], cs.FRONT, ZC + 1.87, r['z1']), (cs.FRONT, cs.GABLE, ZC - HW, ZC - 1.87), (cs.FRONT, cs.GABLE, ZC + 1.87, ZC + HW), (cs.PORCH['x1'], cs.GABLE, ZC - HW, ZC - .94), (cs.PORCH['x1'], cs.GABLE, ZC + .94, ZC + HW), (r['x0'] - .3, r['x0'], r['z0'], r['z1'])): b.solid((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 3.0)
    # ---- one leaf of the way in, on its own: hung at (0, 0), reaching along +u, its outside +n (js: park_builds.js opens it)
    b.doors = [dict(x=cs.DOOR['hinge'][k][0], z=round(cs.DOOR['hinge'][k][1], 3), s=(1, -1)[k]) for k in (0, 1)]
    if not far:
        b.leaf = Shape(False); D = Face(b.leaf, v3(0, 0, 0), v3(0, 0, -1)); w = cs.DOOR['leaf']; h = cs.DOOR['head'] - .035; q = lambda *a, **k: D.box(*a, -.0225, .0225, 'upvc', DOORW, **k)
        q(0, w, .03, .29, faces='flrkt'); q(0, w, h - .11, h, faces='flrktb'); D.box(w - .02, w + .014, .03, h, -.032, -.0225, 'upvc', dim(DOORW, .7), faces='flrkb'); q(0, .11, .29, h - .11, faces='flrk'); q(w - .1, w, .29, h - .11, faces='flrk'); clear(D, .11, w - .1, .29, h - .11, .004); card(D, .2, .41, 1.35, 1.65, .008, 2); card(D, .5, .71, 1.35, 1.65, .008, 2)
        for s in (-1, 1): e = s * .0225; D.box(w - .075, w - .035, .92, 1.16, min(e, e + s * .012), max(e, e + s * .012), 'plain', STEEL, METAL, faces='flrktb'); bar(b.leaf, D.p(w - .055, 1.09, e), D.p(w - .055, 1.09, e + s * .05), .009, 'plain', STEEL, METAL, 5); bar(b.leaf, D.p(w - .055, 1.09, e + s * .05), D.p(w - .18, 1.09, e + s * .05), .009, 'plain', STEEL, METAL, 5, True); D.box(w - .072, w - .038, .55, .63, min(e, e + s * .008), max(e, e + s * .008), 'plain', GOLD, METAL, faces='flrktb')
        [D.box(-.012, .012, y, y + .1, -.01, .03, 'plain', STEEL, METAL, faces='flrktb') for y in (.35, 1.05, 1.85)]
    return b

# ================================================================ the terrace: block paving, picnic benches both sides, and the wall between it and the pool
def shift(b, x, z):
    """drawn in the clubhouse's frame, then kept round a middle of its own (so it's near or far by how far you are from IT)"""
    b.S.P = [p - v3(x, 0, z) for p in b.S.P]; b.o = cs.world(x, z); return b
WALLP = [18.6, 12.7, 6.9, 2.5, -.1, -5.0, -9.6]      # (the wall by the pool, and its piers: the way through to the pool is between the fourth and the fifth, opposite the doors)
def poolwall(b, p, q, post=True, h=.45, top=1.55): lowwall(b, p, q, h); L = math.hypot(q[0] - p[0], q[1] - p[1]); e = .23 / L; m = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); arches(b, m(e), m(1 - e), h, top)
def terrace(far):
    from shapely.geometry import Polygon
    b = Build('terrace', far, [], CO, RY); S = b.S; N0 = -16.7; S.soft = ('brick',)
    TR_ = Polygon(TERRACE); [S.flat(list(q.exterior.coords)[:-1], .012, 'paving', PAVE) for q in constrained_delaunay_triangles(TR_).geoms]
    for z0, z1 in zip(WALLP, WALLP[1:]):
        if (z0, z1) != (2.5, -.1): poolwall(b, (WX, z0), (WX, z1), h=.6, top=1.72)
    for z in WALLP: bpier(b, WX, z, 2.16, .45, True)
    # the picnic benches, ends to the building and ends to the pool
    for x, z, r in ((15.32, 11.93, .02), (15.35, 10.04, -.02), (15.3, 8.0, .02), (15.6, 5.7, -.02), (15.6, -1.2, .02), (15.7, -3.6, -.03), (16.0, -5.8, .02), (16.0, -8.0, 0), (20.6, 11.13, -.03), (20.55, 9.56, .02), (20.55, 7.13, 0), (20.7, -.9, .03), (20.6, -3.9, -.02), (20.8, -6.2, .02), (20.8, -8.6, 0), (20.8, -11.0, .03)): picnic(b, x, z, r, base=not (z > 7 and (x < 18 or z < 10)))
    # the south end: a brick pier with a wide stone top either side of the way in, a trough of pansies, grasses in pots
    for x0, x1, zc in ((15.6, 16.8, 14.0), (18.92, 20.3, 13.98)):
        F = Sf(S, zc, x0); w = x1 - x0; F.box(.05, w - .05, 0, .65, -.32, .32, 'brick', REDB, faces='flrk'); F.box(0, w, .65, .72, -.39, .39, 'render', CAPS, faces='flrkt' if far else 'flrktb'); b.solid((x0 + x1) / 2, zc, w, .8, .72); lamp(b, *((16.12, .72, 14.0) if x0 < 17 else (19.19, .72, 13.64)), .84, B_=lin('6e6965'))
    trough(b, 18.95, 13.32, .72, math.pi / 2, 3, .37); grasspot(b, 18.99, 12.5, .32, k=.8, seed=1); grasspot(b, 16.42, 13.1, .08, k=.9, seed=2)
    for i, (x, z, h) in enumerate(((22.0, -.5, 1.12), (22.0, 2.9, 1.18))):      # (one each side of the way through to the pool, clear of it)
        F = Sf(S, z, x); F.box(-.2, .2, 0, .42, -.2, .2, 'plain', lin('5a5e63'), faces='flrkt'); b.solid(x, z, .44, .44, 1.1); c = v3(x, .78, z); col = [lin(q) for q in ('8fa23c', 'a9b548', '6f8a34')]; rg = np.random.default_rng(i + 40); ball(S, (x, .76, z), .3, dim(col[2], .6), lay='plain', n=0) if far else ball(S, (x, .76, z), .27, dim(col[2], .5), lay='plain', n=1)
        for k in range(40 if far else 230): a = k * 2.39996; e = math.asin(max(-.75, 1 - 1.75 * (k + .5) / (40 if far else 230))); o = v3(math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)); d = nrm(o + v3(*rg.uniform(-.7, .7, 3)) + UP * .3); s_ = nrm(np.cross(d, o + v3(*rg.uniform(-.3, .3, 3)))); L = rg.uniform(.09, .15) * (2 if far else 1); tuft(S, c + o * rg.uniform(.24, .4) * (h / 1.12), d, s_, L, L * .3, dim(col[k % 3], (.75 + .35 * o[1]) * rg.uniform(.8, 1.2)), 0, nrm(o + UP * .4), 'plain')
    if not far: card(Wf(S, WX - .225, 6.72), .1, .3, 1.42, 1.78, .006, 2)
    # the dog's bowl by the door
    if not far: lathe(S, v3(15.35, 0, -.35), [(.15, 0), (.12, .06), (.11, .06), (.1, .02), (0, .02)], 'plain', lin('d3d3d0'), n=12)
    # the north end: a low brick wall each side of the way out to the cars, white posts, planters
    for x0, x1 in ((9.4, 14.2), (17.3, WX)): lowwall(b, (x0, N0 + .2), (x1, N0 + .2), .62, plain=True)
    for x in (14.35, 17.15): F = Sf(S, N0 + .2, x - .14); F.box(0, .28, 0, .72, -.14, .14, 'upvc', WHT, faces='flrkt')
    [grasspot(b, x, N0 + .75, .42, k=1.3, seed=8 + i) for i, x in enumerate((13.7, 17.8))]
    poolwall(b, (WX, -9.6), (WX, N0 + .2)); bpier(b, WX, N0 + .2, 2.0)
    # the shelter past the end of the clubhouse: hoops with a curved, milky roof
    zs = np.arange(-17.6, -24.7, -1.4); R = 1.35; xc = 11.6; FR = lin('6d7276'); PC = lin('d9dcd2'); m = 4 if far else 8; A = [math.pi * i / m for i in range(m + 1)]; rp = lambda a, z, k=0.0: v3(xc + math.cos(a) * (R + k), 2.55 + math.sin(a) * (.95 + k), z)
    for a0, a1 in zip(A, A[1:]):
        nn = nrm(v3(math.cos((a0 + a1) / 2), 1.3 * math.sin((a0 + a1) / 2), 0)); zz = [zs[0] + .15, zs[-1] - .15]
        for s, c in ((1, PC), (-1, dim(PC, .7))): S.poly([rp(a0, zz[0]), rp(a0, zz[1]), rp(a1, zz[1]), rp(a1, zz[0])], 'plain', [(0, 0)] * 4, c, n=nn * s)
        if not far: [bar(S, rp(a0, z, .015), rp(a1, z, .015), .022, 'plain', FR, n=4) for z in zs]
    for z in zs: [bar(S, v3(xc + s * R, 0, z), v3(xc + s * R, 2.56, z), .035, 'plain', FR, n=4) for s in (-1, 1)]; [b.solid(xc + s * R, z, .1, .1, 2.5) for s in (-1, 1)]
    [bar(S, v3(xc + s * R, 2.55, zs[0]), v3(xc + s * R, 2.55, zs[-1]), .035, 'plain', FR, n=4) for s in (-1, 1)]
    # the lamp, the shrub and the way out by the south pier; a cream bin
    c = v3(22.55, 0, 18.9); K = lin('2c3330'); bar(S, c, c + UP * 3.95, .05, 'plain', K, n=8 if not far else 4); b.solid(c[0], c[2], .14, .14, 4)
    if not far: lathe(S, c, [(.1, 0), (.1, .5), (.06, .56)], 'plain', K, n=8); lathe(S, c, [(.05, 3.9), (.2, 4.0), (.26, 4.22), (.3, 4.24), (.3, 4.28), (.06, 4.42), (0, 4.46)], 'plain', K, n=8); lathe(S, c, [(.2, 4.01), (.25, 4.2)], 'plain', lin('e6e0cc'), GLOW, 8)
    else: bar(S, c + UP * 3.9, c + UP * 4.4, .24, 'plain', K, n=5, caps=True)
    weather(S, {'paving': dict(near=(.9, .9), far=(3, 3), fn=paved(ways([[(17.6, 22), (18.2, 13), (18.3, 0), (18.3, -12), (15.8, -18)], [(14.4, 1.8), (18.3, 1.6), (24, 1.2)]], 1.1), (('x', 13.4), ('x', WX), ('z', -16.5))), least=.05), 'brick': dict(near=(.75, .3), far=(4, 2), fn=bricks, least=.25)})
    return shift(b, 18.4, 1.0)

# ---------------------------------------------------------------- leaves
def tuft(S, p, d, s, L, w, tint, k, nn, lay='hedge', back=False):
    """a sprig: a leafy kite from p along d, w each side of its middle. back: seen from behind as well"""
    q = [p - d * L * .3, p + d * L * .25 + s * w, p + d * L, p + d * L * .25 - s * w]; f = nrm(np.cross(q[1] - q[0], q[2] - q[0])); f, q, uv = (f, q, [(k, k), (k + .3, k + .3), (k, k + .8), (k - .3, k + .3)]) if f @ nn > 0 else (-f, q[::-1], [(k - .3, k + .3), (k, k + .8), (k + .3, k + .3), (k, k)]); S.poly(q, lay, uv, tint, normals=[nn] * 4, n=f, noao=True)
    if back: S.poly(q[::-1], lay, uv[::-1], tint, normals=[nn] * 4, n=-f, noao=True)
def baretree(b, x, z, h, r, seed, tint=(.5, .46, .42)):
    """a big tree with its leaves off: boughs that fork and fork again into a haze of twigs"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z); b.solid(x, z, .7, .7, h); deep = 4 if S.far else 5
    def grow(p, d, L, w, k):
        q = p + d * L; bar(S, p, q, w, 'timber' if k < 2 else 'plain', tint if k < 2 else dim(lin('8a7c70'), .95), n=5 if k == 0 else 3, r1=w * .6)
        if k == deep - 1:
            for i in range(7): e = nrm(d + v3(*rg.uniform(-.8, .8, 3)) + UP * .15); s_ = nrm(np.cross(e, v3(*rg.uniform(-1, 1, 3)))) * (.03 if S.far else .012); m = L * rg.uniform(.8, 1.7); [S.poly([q - s_ * g, q + s_ * g, q + e * m], 'plain', [(0, 0)] * 3, lin('94867a'), normals=[nrm(e + UP)] * 3, n=nrm(np.cross(s_ * g, e)), noao=True) for g in (1, -1)]
            return
        n = (4, 3, 3, 2, 2)[k]
        for i in range(n): a = i * 2 * math.pi / n + rg.uniform(-.6, .6) + k; s_ = nrm(np.cross(d, v3(.3, .1, .9))); t_ = np.cross(d, s_); e = nrm(d * rg.uniform(.75, 1.15) + (s_ * math.cos(a) + t_ * math.sin(a)) * rg.uniform(.45, .85) * (r / h * 1.9) + UP * .12); grow(p + d * L * rg.uniform(.72, 1.0) if i else q, e, L * rg.uniform(.66, .86), w * .52, k + 1)
    grow(c, nrm(v3(rg.uniform(-.05, .05), 1, rg.uniform(-.05, .05))), h * .27, .16 + h * .007, 0)
def twiggy(b, x, z, r, h, tints, seed, n, sun=v3(.55, .6, -.55)):
    """a thin shrub you can see through: whippy stems, side twigs off them, and small leaves in pairs along the twigs, each one folded a little down its middle and paler at the tip"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z); BK = [lin('b39a74'), lin('a08a6c'), lin('c2ab82')]
    if S.far: return
    def leaf(p, d, side, L):
        s_ = nrm(np.cross(d, side)); up = nrm(np.cross(s_, d)); w = L * rg.uniform(.27, .36); f = w * rg.uniform(.15, .5); a, m1, m2, t = p, p + d * L * .34 - up * f * .25, p + d * L * .7 - up * f * .2, p + d * L - up * f * .6
        T0 = tints[int(rg.integers(len(tints)))]; T0 = dim(T0, rg.uniform(.72, 1.2)); TS = [dim(T0, .8), more(T0, 1.15), more(T0, 1.25), more(T0, 1.45)]; glow = nrm(up * .2 + sun)
        for g in (1, -1):
            q = [a, m1 + s_ * w * g + up * f, m2 + s_ * w * .8 * g + up * f, t]; e = nrm(np.cross(q[1] - q[0], q[3] - q[0])); nn = nrm(glow + s_ * g * -.45); S.poly(q, 'plain', [(0, 0)] * 4, T0, normals=[nn] * 4, n=e, noao=True, tints=TS); S.poly(q[::-1], 'plain', [(0, 0)] * 4, T0, normals=[nn] * 4, n=-e, noao=True, tints=[dim(v, .84) for v in TS[::-1]])
    many = max(5, round(n / 6.5))
    for i in range(7):
        a = i * 2.4 + rg.uniform(-.3, .3); o = v3(math.cos(a), 0, math.sin(a)); m = r * rg.uniform(.3, 1); H = h * rg.uniform(.72, 1.05); st = lambda t: c + o * m * t ** 1.4 + UP * H * t + v3(math.sin(t * 7 + i), 0, math.cos(t * 6 + i)) * .035 * (.4 + t); ts = (0, .14, .3, .46, .62, .78, .9, 1); P = [st(t) for t in ts]; W = lambda t: .0044 * (1 - t) ** .8 + .001; bk = BK[i % 3]; [_bar(S, p, q, W(t0), 'plain', dim(bk, .85 + .3 * t0), n=4 if t0 < .5 else 3, r1=W(t1)) for t0, t1, p, q in zip(ts, ts[1:], P, P[1:])]
        for j in range(many):
            t = .1 + .88 * (j + rg.uniform(0, 1)) / many; p = st(t); az = j * 2.4 + i + rg.uniform(-.5, .5); d = nrm(v3(math.cos(az), rg.uniform(.35, .95), math.sin(az))); L = rg.uniform(.11, .24) * (1.1 - .45 * t); q = p + d * L * .55; e = q + nrm(d + UP * rg.uniform(-.35, .1)) * L * .45; tw = dim(mix_(bk, lin('8a8a3e'), .5), 1.1); _bar(S, p, q, .0022, 'plain', tw, n=3, r1=.0015); _bar(S, q, e, .0015, 'plain', tw, n=3, r1=.0007)
            for k in range(8):
                u = .16 + .84 * k / 7; at = p + (q - p) * u / .55 if u < .55 else q + (e - q) * (u - .55) / .45; s0 = nrm(np.cross(d, UP)); ld = nrm(d * rg.uniform(.35, .7) + s0 * (1 if k % 2 else -1) * rg.uniform(.6, 1.05) + v3(*rg.uniform(-.35, .35, 3)) + UP * -.1) if k < 7 else nrm(e - q); leaf(at, ld, nrm(v3(*rg.uniform(-.45, .45, 3)) + UP), rg.uniform(.042, .07) * (1.12 - .3 * u))
def lawnside(far):      # (the far side of the pool: the two shrubs you look between, and the wire fence down the edge of the grass)
    b = Build('lawnside', far, [], CO, RY); S = b.S
    twiggy(b, 62.6, -7.98, .6, 3.4, [lin(q) for q in ('d6de4a', 'bccb3c', 'ecea78', '9db23e', 'e2d65a')], 61, 230); twiggy(b, 62.85, -6.5, .4, 3.0, [lin(q) for q in ('8a5a34', '6e4026', 'a8743c', 'aebd3a', '7a4a2c')], 62, 100)
    q = [(76.8, -20.0), (76.4, -10.0), (76.1, -6.1), (75.4, .5), (74.4, 6.9), (73.4, 15.0), (73.2, 22.5)]; G = lin('2f3331')
    for (x0, z0), (x1, z1) in zip(q, q[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / 3)); P = lambda t, y: v3(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t); [bar(S, P(i / n, 0), P(i / n, 1.3), .035, 'plain', G, n=3 if far else 4, caps=not far) for i in range(n)]; [bar(S, P(0, y), P(1, y), .012 if y < 1.2 else .018, 'plain', G, n=3) for y in ((.65, 1.22) if far else (.2, .46, .72, .98, 1.22))]; b.solid((x0 + x1) / 2, (z0 + z1) / 2, .1, L, 1.25, math.atan2(x1 - x0, z1 - z0))
    return shift(b, 71, 0)
def bares(far):
    b = Build('bares', far, [], CO, RY); baretree(b, -9.0, -21.0, 15.8, 6.4, 5); baretree(b, -.5, -20.8, 11.5, 4.6, 8); return shift(b, -5, -21)

# ================================================================ the pool in its green matting
def pool(far):
    from shapely.geometry import Polygon, LineString
    HX, HZ = 7.2, 12.32; b = Build('pool', far, [], CO, RY); S = b.S; WL, DP = -.1, 1.3; X, Z = PO; hole = [(X - HX, Z + HZ), (X + HX, Z + HZ), (X + HX, Z - HZ), (X - HX, Z - HZ)]; ST = tone('kerb', 'fbf9f4', 1.15); k, o = .5, .045
    TURF = Polygon(MATTING).difference(Polygon([(X - HX - k, Z + HZ + k), (X + HX + k, Z + HZ + k), (X + HX + k, Z - HZ - k), (X - HX - k, Z - HZ - k)]))
    TM = (.17, .41, .078); [S.flat(list(q.exterior.coords)[:-1], .012, 'render', TM) for q in constrained_delaunay_triangles(Polygon(MATTING).buffer(.09, join_style=2).difference(Polygon([(X - HX - k, Z + HZ + k), (X + HX + k, Z + HZ + k), (X + HX + k, Z - HZ - k), (X - HX - k, Z - HZ - k)]))).geoms]
    for i in range(4):
        p, q = hole[i], hole[(i + 1) % 4]; F = Face(S, v3(p[0], 0, p[1]), v3(q[0] - p[0], 0, q[1] - p[1])); L = math.hypot(q[0] - p[0], q[1] - p[1]); P = F.p; m = M['kerb']
        S.poly([P(-k, o, k), P(L + k, o, k), P(L, o, 0), P(0, o, 0)], 'kerb', [(-k / m, 0), ((L + k) / m, 0), (L / m, k / m), (0, k / m)], ST, n=UP); S.poly([P(-k, 0, k), P(L + k, 0, k), P(L + k, o, k), P(-k, o, k)], 'kerb', [(0, 0), (L / m, 0), (L / m, .03), (0, .03)], dim(ST, .85)); nj = round(L / .5); [S.poly([P(L * j / nj - .005, o + .002, k), P(L * j / nj + .005, o + .002, k), P(L * j / nj + .005, o + .002, 0), P(L * j / nj - .005, o + .002, 0)], 'plain', [(0, 0)] * 4, lin('a9a69e'), n=UP) for j in range(0 if not far else 9999, nj + 1)]; I = Face(S, P(L, 0, 0), -F.U)
        if far: continue
        I.box(0, L, -.07, o, -.06, .035, 'render', lin('eef0ee'), faces='ftb'); n = max(1, round(L / 1.6)); a0, b0, a1, b1 = SHEET['tile']; sh = lambda y: (.5 + .2 * y, .84 + .1 * y, 1.0)
        for j in range(n): u0, u1 = L * j / n, L * (j + 1) / n; f = 1.27 / 1.6; S.poly([I.p(u0, -DP, 0), I.p(u1, -DP, 0), I.p(u1, -.03, 0), I.p(u0, -.03, 0)], 'plain', [(a0, b0), (a1, b0), (a1, b0 + (b1 - b0) * f), (a0, b0 + (b1 - b0) * f)], WHITE, SIGN, n=I.n, tints=[sh(-DP), sh(-DP), sh(0), sh(0)], noao=True)
        for j in range(round(L / 5)): u = L * (j + .5) / round(L / 5); F.box(u - .18, u + .18, o - .01, o + .004, .06, .2, 'plain', lin('3b3e42'), faces='ft')      # (the drains along the edge)
    if not far:
        nx, nz = 9, 15; a0, b0, a1, b1 = SHEET['tile']; t = [(.03, .6, .92)] * 4; XX = np.linspace(X - HX, X + HX, nx + 1); ZZ = np.linspace(Z - HZ, Z + HZ, nz + 1)
        for i in range(nx):
            for j in range(nz): S.poly([v3(XX[i], -DP, ZZ[j + 1]), v3(XX[i + 1], -DP, ZZ[j + 1]), v3(XX[i + 1], -DP, ZZ[j]), v3(XX[i], -DP, ZZ[j])], 'plain', [(a0, b0), (a1, b0), (a1, b1), (a0, b1)], WHITE, SIGN, n=UP, tints=t, noao=True)
        for i in range(4): F = Face(S, v3(X - HX, 0, Z - HZ), (1, 0, 0)); y = -.32 - i * .245; F.box(0, 3.2, -DP, y, 0, .34 * (i + 1), 'render', tuple(v * (1 + y * .25) for v in (.3, .62, .86)), faces='frt')
        [S.poly([v3(x - .13, -DP + .004, Z + HZ - 1.4), v3(x + .13, -DP + .004, Z + HZ - 1.4), v3(x + .13, -DP + .004, Z - HZ + 1.6), v3(x - .13, -DP + .004, Z - HZ + 1.6)], 'plain', [(0, 0)] * 4, lin('1f5fa8'), n=UP, noao=True) for x in (X - 3.6, X, X + 3.6)]
        for x, g in ((X - HX - k + .1, 1), (X + HX + k - .1, -1)):
            for z in (Z - 9, Z - 3, Z + 3, Z + 9): S.poly([v3(x + dx, o + .003, z + dz) for dx, dz in ((-.0, .16), (.3 * g, .16), (.3 * g, -.16), (-.0, -.16))][::g], 'plain', [(0, 0)] * 4, lin('2f6fb4'), n=UP); S.poly([v3(x + dx, o + .005, z + dz) for dx, dz in ((.08 * g, .05), (.22 * g, .05), (.22 * g, -.05), (.08 * g, -.05))][::g], 'plain', [(0, 0)] * 4, WHT, n=UP)
    else: S.poly([v3(x, WL, z) for x, z in hole], 'plain', [(0, 0)] * 4, (.004, .34, .74), OWN, n=UP, noao=True); [S.poly([v3(*q) for q in w], 'plain', [(0, 0)] * 4, lin(t), n=UP, noao=True) for w, t in (([(X + HX - .42, WL + .03, Z + HZ), (X + HX, WL + .03, Z + HZ), (X + HX, WL + .03, Z - HZ), (X + HX - .42, WL + .03, Z - HZ)], '2f74c4'), ([(X - HX, WL + .03, Z - HZ + .5), (X + HX, WL + .03, Z - HZ + .5), (X + HX, WL + .03, Z - HZ), (X - HX, WL + .03, Z - HZ)], '2f74c4'))]
    b.water = dict(y=WL, x=HX, z=HZ); CH = lin('dfe4e6'); T3 = 3 if far else 6
    def ladder(x, z, n):
        n = v3(*n); s = np.cross(UP, n)
        for g in (-1, 1): p = v3(x, 0, z) + s * .25 * g; q = [p - n * 1.5, p - n * .35 + UP * .72, p - n * .1 + UP * .74, p + n * .1 + UP * .6, p + n * .1 - UP * 1.05]; [bar(S, c + UP * .02, d + UP * .02, .021, 'plain', CH, METAL, T3) for c, d in zip(q, q[1:])]
        if not far: [bar(S, v3(x, y, z) + n * .1 - s * .25, v3(x, y, z) + n * .1 + s * .25, .03, 'plain', CH, METAL, 4) for y in (-.3, -.58, -.86)]
        b.solid(x - n[0] * .7, z - n[2] * .7, abs(s[0]) * .6 + abs(n[0]) * 1.6, abs(s[2]) * .6 + abs(n[2]) * 1.6, .95)
    ladder(X - HX, Z + 11.0, (1, 0, 0)); ladder(X - HX, Z - 11.2, (1, 0, 0)); ladder(X + HX, Z + 11.0, (-1, 0, 0))
    # two rows of loungers, feet to the water, white parasols shut between them; the tables under open grey parasols along the wall
    rg = np.random.default_rng(4)
    for x, zs, t in ((32.0, np.linspace(12.0, -11.7, 14), '93a097'), (37.0, np.linspace(11.6, -11.9, 14), 'b3bab8')): [sunbed(b, x + rg.uniform(-.06, .06), z + rg.uniform(-.06, .06), math.pi / 2 + rg.uniform(-.03, .03), rg.choice((.6, .75, .9)), t) for z in zs]      # (a stride between each and the next: you walk through them to the water)
    GP, WP, WB = lin('b4bdc1'), lin('5a5d62'), lin('f2f3f6')
    for i, (x, z, up) in enumerate(((28.0, 17.0, 1), (26.85, 13.75, 1), (26.8, 10.2, 1), (26.75, 6.5, 1), (26.7, 3.3, 0), (26.6, .1, 1), (26.5, -3.3, 1), (26.3, -6.6, 1))): cafe(b, x, z, .2 * i, 4); (parasol(b, x, z, GP, 2.45, 1.42, i) if up else None)
    for i, (x, z) in enumerate(((35.3, 9.2), (35.3, 3.6), (35.3, -3.2), (35.3, -8.7))): brolly(b, x, z, WP, 2.5, True, 20 + i)
    parasol(b, 39.0, 15.7, WB, 2.75, 1.65, 31, base=True); picnic(b, 36.7, 15.7, .15, base=False); litter_(b, 26.0, 16.9)
    # the south side: the eight-sided shed, two small ones, the pool's blue cover on its roller, and a brick wall along behind
    OG, OR = lin('a3c4ba'), lin('a08f80'); c = v3(33.75, 0, 20.05); R = 2.0; E = 2.25; A = [(i + .5) * math.pi / 4 for i in range(9)]; e = lambda a, r, y: c + v3(math.cos(a) * r, y, math.sin(a) * r)
    for i in range(8):
        a, a1 = A[i], A[i + 1]; p, q = e(a, R, 0), e(a1, R, 0); F = Face(S, q, p - q); L = np.linalg.norm(p - q); F.box(0, L, 0, E, -.02, 0, 'lap', OG, faces='f'); nn = nrm(v3(math.cos((a + a1) / 2) * 1.05, 2.0, math.sin((a + a1) / 2) * 1.05)); m = M['tiles']; W = 2.3; S.poly([e(a1, W, E - .1), e(a, W, E - .1), e(0, 0, 3.12)], 'render', [(0, 0), (W * .765 / m, 0), (W * .383 / m, 2.4 / m)], dim(OR, 1 + .08 * (i % 3)), n=nn); bar(S, e(a, W, E - .08), e(0, 0, 3.14), .03, 'plain', lin('8d837a') if i in (1, 6) else dim(OR, .8), n=3)
        if not far: S.poly([e(a, W, E - .16), e(a1, W, E - .16), e(a1, W, E - .1), e(a, W, E - .1)], 'plain', [(0, 0)] * 4, lin('4a3d35'), n=nrm(nn * v3(1, 0, 1))); S.poly([e(a, W, E - .16), e(a1, W, E - .16), e(a1, R - .05, E - .02), e(a, R - .05, E - .02)], 'plain', [(0, 0)] * 4, lin('3f342d'), n=-UP); bar(S, e(a, W, E - .08), e(0, 0, 3.15), .03, 'plain', lin('54463d'), n=4); F.box(-.05, .05, 0, E - .06, -.01, .03, 'lap', dim(OG, .85), faces='flr')
        if i == 6 and not far: soliddoor(F, L / 2, .85, 1.95, dim(OG, .8), rev=0, hole=False, wt=OG, kick=False); F.box(.3, L - .3, 2.0, 2.06, 0, .02, 'plain', dim(OG, .6), faces='ft')
    if not far: ball(S, e(0, 0, 3.17), .07, lin('8a7f76'), n=0)
    [bar(S, e(A[i], R + .03, .04), e(A[i + 1], R + .03, .04), .035, 'plain', lin('d2d5d0'), n=4) for i in range(8)]
    b.solid(c[0], c[2], 3.7, 3.7, 2.6); TE = lin('5f858b'); GR_ = lin('aeb0b2')
    p = [(37.15, 21.9), (39.35, 21.9), (39.35, 19.75), (37.15, 19.75)]; [Face(S, v3(a[0], 0, a[1]), v3(q[0] - a[0], 0, q[1] - a[1])).box(0, math.hypot(q[0] - a[0], q[1] - a[1]), 0, 1.92, -.02, 0, 'lap', TE, faces='f') for a, q in zip(p, p[1:] + p[:1])]
    for F in (Sf(S, 21.9, 37.15), Nf(S, 19.75, 39.35)): F.shape([(0, 1.92), (2.2, 1.92), (1.1, 2.36)], 0, 'lap', TE); (F.box(.55, 1.65, .06, 1.8, 0, .025, 'lap', dim(TE, .85), faces='flrt'), F.box(1.09, 1.11, .06, 1.8, .025, .03, 'plain', dim(TE, .4), faces='f')) if not far and F.n[2] < 0 else None
    for s in (-1, 1): q = [v3(38.25, 2.42, 22.1), v3(38.25, 2.42, 19.55), v3(38.25 + s * 1.28, 1.9, 19.55), v3(38.25 + s * 1.28, 1.9, 22.1)]; S.poly(q, 'lap', [(0, 0), (0, 1.4), (.77, 1.4), (.77, 0)], GR_, n=nrm(v3(s * .4, 1, 0))); S.poly([w - UP * .05 for w in q], 'plain', [(0, 0)] * 4, dim(GR_, .5), n=nrm(v3(-s * .4, -1, 0))); (bar(S, q[3] + UP * -.02, q[0] + UP * -.02, .035, 'plain', WHT, n=4), bar(S, q[2] + UP * -.02, q[1] + UP * -.02, .035, 'plain', WHT, n=4)) if not far else None
    b.solid(38.25, 20.85, 2.3, 2.2, 2.3); DB = lin('4c4038')
    p = [(39.95, 22.05), (42.25, 22.05), (42.25, 20.45), (39.95, 20.45)]
    for i, (a, q) in enumerate(zip(p, p[1:] + p[:1])): F = Face(S, v3(a[0], 0, a[1]), v3(q[0] - a[0], 0, q[1] - a[1])); L = math.hypot(q[0] - a[0], q[1] - a[1]); hs = [(1.85, 1.85), (1.85, 2.2), (2.2, 2.2), (2.2, 1.85)][i]; F.shape([(0, 0), (L, 0), (L, hs[1]), (0, hs[0])], 0, 'timber', dim(DB, 2.6))
    q = [v3(39.8, 1.86, 22.3), v3(42.4, 1.86, 22.3), v3(42.4, 2.28, 20.3), v3(39.8, 2.28, 20.3)]; S.poly(q, 'lap', [(0, 0), (1.45, 0), (1.45, 1.1), (0, 1.1)], GR_, n=nrm(v3(0, 1, .2))); S.poly([w - UP * .05 for w in q], 'plain', [(0, 0)] * 4, dim(GR_, .5), n=-UP); b.solid(41.1, 21.25, 2.4, 1.7, 2.2)
    if not far: [Face(S, a - UP * .05, d - a).box(0, np.linalg.norm(d - a), 0, .05, 0, .005, 'plain', WHT, faces='f') for a, d in ((q[0], q[1]),)]; F = Sf(S, 22.05, 39.95); F.box(1.25, 2.1, .25, .5, .02, .25, 'plain', lin('e0c81e'), faces='flrtb')
    # (the roller)
    BL = lin('2f7fd0'); y = .62; zr = 20.95; xa, xb = 47.9, 54.4
    if far: bar(S, v3(xa, y, zr), v3(xb, y, zr), .34, 'plain', BL, n=6, caps=True); S.flat([(xa - .3, zr - .75), (xb + .3, zr - .75), (xb + .3, zr - .35), (xa - .3, zr - .35)], 1.0, 'plain', WHT)
    else:
        lathe_x = lambda x0, x1, r, t, n=14: [S.poly([v3(x0, y + math.sin(a0) * r, zr + math.cos(a0) * r), v3(x1, y + math.sin(a0) * r, zr + math.cos(a0) * r), v3(x1, y + math.sin(a1) * r, zr + math.cos(a1) * r), v3(x0, y + math.sin(a1) * r, zr + math.cos(a1) * r)], 'render', [(0, 0), ((x1 - x0) / 1.6, 0), ((x1 - x0) / 1.6, .1), (0, .1)], t, normals=[v3(0, math.sin(w), math.cos(w)) for w in (a0, a0, a1, a1)]) for a0, a1 in ((2 * math.pi * i / n, 2 * math.pi * (i + 1) / n) for i in range(n))]
        lathe_x(xa, xb, .36, BL); [lathe_x(x, x + .05, .368, dim(BL, .8)) for x in np.linspace(xa + .3, xb - .35, 6)]
        for x, s in ((xa, -1), (xb, 1)): S.poly([v3(x, y + math.sin(a) * .36, zr + math.cos(a) * .36) for a in np.arange(14) * math.pi / 7], 'plain', [(0, 0)] * 14, dim(BL, .75), n=v3(s, 0, 0)); X_ = x + s * .16; bar(S, v3(x, y, zr), v3(X_, y, zr), .05, 'plain', STEEL, METAL, 6); [bar(S, v3(X_, .06, zr + e_), v3(X_, y, zr), .03, 'plain', WHT, n=4) for e_ in (-.5, .5)]; bar(S, v3(X_, .06, zr - .55), v3(X_, .06, zr + .55), .03, 'plain', WHT, n=4, caps=True)
        S.poly([v3(xa - .2, .98, zr - .8), v3(xb + .2, .98, zr - .8), v3(xb + .2, 1.02, zr - .3), v3(xa - .2, 1.02, zr - .3)], 'lap', [(0, 0), (3.8, 0), (3.8, .3), (0, .3)], WHT, n=UP); S.poly([v3(xa - .2, .97, zr - .8), v3(xb + .2, .97, zr - .8), v3(xb + .2, 1.01, zr - .3), v3(xa - .2, 1.01, zr - .3)], 'plain', [(0, 0)] * 4, dim(WHT, .5), n=-UP); [bar(S, v3(x, 0, zr - .6), v3(x, .98, zr - .6), .03, 'plain', WHT, n=4) for x in (xa - .1, (xa + xb) / 2, xb + .1)]
    b.solid((xa + xb) / 2, zr - .1, xb - xa + .7, 1.3, 1.0)
    y1, z1, xa, xb = .42, Z + HZ + .95, X - HX - .1, X + HX + .1; m = 6 if far else 12; Bc = lin('2b86dc')
    for a0, a1 in ((2 * math.pi * i / m, 2 * math.pi * (i + 1) / m) for i in range(m)): S.poly([v3(xa, y1 + math.sin(a0) * .3, z1 + math.cos(a0) * .3), v3(xb, y1 + math.sin(a0) * .3, z1 + math.cos(a0) * .3), v3(xb, y1 + math.sin(a1) * .3, z1 + math.cos(a1) * .3), v3(xa, y1 + math.sin(a1) * .3, z1 + math.cos(a1) * .3)], 'render', [(0, 0), (9, 0), (9, .1), (0, .1)], Bc, normals=[v3(0, math.sin(w), math.cos(w)) for w in (a0, a0, a1, a1)])
    for x, g in ((xa, -1), (xb, 1)): S.poly([v3(x, y1 + math.sin(a) * .3, z1 + math.cos(a) * .3) for a in np.arange(m) * 2 * math.pi / m], 'plain', [(0, 0)] * m, dim(Bc, .75), n=v3(g, 0, 0)); [bar(S, v3(x + g * .1, .04, z1 + e_), v3(x + g * .1, y1, z1), .028, 'plain', WHT, n=3 if far else 4) for e_ in (-.42, .42)]
    b.solid(X, z1, 2 * HX + .5, .8, .75); lc = v3(58.3, 0, -1.9)
    [bar(S, lc + v3(sx * .5, 0, sz * .42), lc + v3(sx * .26, 1.45, sz * .3), .04, 'plain', WHT, n=3 if far else 4) for sx in (-1, 1) for sz in (-1, 1)]; F = Wf(S, lc[0] - .3, lc[2] - .36); F.box(0, .72, 1.42, 1.5, -.6, 0, 'plain', WHT, faces='flrktb'); K = Wf(S, lc[0] + .26, lc[2] - .36); bk = [(0, 1.5), (.72, 1.5)] + [(.36 + math.cos(a) * .36, 2.15 + math.sin(a) * .36) for a in (math.pi * i / 6 for i in range(7))]; K.shape(bk, 0, 'plain', WHT); Ef(S, lc[0] + .3, lc[2] + .36).shape(bk, 0, 'plain', WHT); K.quad(.16, .56, 1.75, 2.2, .02, 'plain', lin('27313c')); b.solid(58.3, -1.9, 1.0, .9, 2.4)
    if not far: [bar(S, lc + v3(-.5 + .07 * i, .3 * i, -.4 + .035 * i), lc + v3(-.5 + .07 * i, .3 * i, .4 - .035 * i), .025, 'plain', WHT, n=4) for i in (1, 2, 3, 4)]; [bar(S, lc + v3(-.3, 1.72, g * .36), lc + v3(.28, 1.72, g * .36), .03, 'plain', WHT, n=4) for g in (-1, 1)]
    # walls and railings all round: the south, the way in at its corner, the north by the cars
    SW = [(28.9, 20.9), (31.1, 22.45), (36.9, 22.45), (42.6, 22.4), (48.2, 22.3), (54.0, 22.2), (60.6, 22.1)]
    for a, q in zip(SW, SW[1:]): poolwall(b, a, q, h=.68, top=1.55)
    for a in SW: bpier(b, *a, 1.92, .42)
    NW = [(WX, -9.6), (28.2, -11.4), (28.9, -17.5), (36.0, -18.35)]
    for a, q in zip(NW[1:], NW[2:]): poolwall(b, a, q, top=1.45)
    lowwall(b, NW[0], NW[1], .45); arches(b, (WX + .23, -9.7), (27.95, -11.3), .45, 1.45)
    [bpier(b, *a, 1.95, .42) for a in NW[1:3]]; poolwall(b, (36.0, -18.35), (47.1, -19.65), top=1.0, h=.35); rail(b, [(47.1, -19.65), (48.9, -19.85)], 1.05); [bpier(b, *a, 1.7, .42, light=False) for a in ((50.8, -20.1), (60.9, -22.1))]; lowwall(b, (50.8, -20.1), (60.9, -22.1), .55, plain=True); lowwall(b, (60.9, -22.1), (64.6, -22.6), .55, plain=True)
    # the gate at the south-west corner, stood open
    poolwall(b, (WX, 18.6), (25.6, 19.55), top=1.45); G0 = v3(25.75, 0, 19.6)
    for g, d in ((v3(28.6, 0, 20.75), v3(-.62, 0, -.95)),): d = nrm(d); q = g + d * 1.55; [bar(S, p_, p_ + UP * 1.5, .03, 'plain', BLACK, n=4, caps=True) for p_ in (g, q, G0)]; rail(b, [(g[0], g[2]), (q[0], q[2])], 1.35, y=.05, gap=.12, post=3)
    # the pale slab in the far corner, a grey box on the grass by it, black railings up beside
    SB = Polygon(SLAB); IN = list(SB.buffer(-.55, join_style=2).exterior.coords)[:-1]; sb = list(SB.exterior.coords)[:-1]; sb = sb if len(sb) == len(IN) else IN      # (the paddling pool: a stone edge, and its pale cover strapped down over it)
    for p, q in zip(sb, sb[1:] + sb[:1]): e_ = (q[0] - p[0], q[1] - p[1]); F = Face(S, v3(p[0], 0, p[1]), v3(e_[0], 0, e_[1])); F = F if F.n @ v3((p[0] + q[0]) / 2 - SB.centroid.x, 0, (p[1] + q[1]) / 2 - SB.centroid.y) > 0 else Face(S, v3(q[0], 0, q[1]), v3(-e_[0], 0, -e_[1])); F.box(0, math.hypot(*e_), 0, .16, -.5, 0, 'kerb', ST, faces='ft')
    S.flat(IN, .2, 'render', lin('c9e2ee')); (lambda G: [S.flat([(x - .03, z0), (x + .03, z0), (x + .03, z1), (x - .03, z1)], .206, 'plain', lin('6f98b4')) for x in np.arange(SB.bounds[0] + 1.6, SB.bounds[2] - 1, 1.5) for w in [G.intersection(LineString([(x, -60), (x, 0)]))] if w.length > 1 for z0, z1 in [sorted((w.coords[0][1], w.coords[-1][1]))]])(Polygon(IN)) if not far else None; rail(b, [(49.0, -19.85), (49.0, -29.5)], 1.1, gap=.16); K = Sf(S, -18.7, 53.8); K.box(0, 1.6, 0, .75, -.35, .35, 'lap', lin('c4c6c4'), faces='flrk'); K.box(-.05, 1.65, .75, .82, -.4, .4, 'upvc', lin('e3e4e1'), faces='flrkt'); b.solid(54.6, -18.7, 1.7, .8, .8)
    rail(b, [(51.2, -31.2), (60.6, -29.8)], 1.1, gap=.16)
    RIM = Polygon([(X - HX - k, Z + HZ + k), (X + HX + k, Z + HZ + k), (X + HX + k, Z - HZ - k), (X - HX - k, Z - HZ - k)]); g_ = 1.15; wy = ways([[(24.4, .3), (28.6, 1.3), (39.6, 1.3)], [(34.7, 12), (34.7, -14)], [(27, 19.3), (31, 17), (39, 15)], list(RIM.buffer(g_, join_style=2).exterior.coords)], .6)
    GRS = matting(wy, RIM, Polygon(MATTING).exterior, 24); weather(S, {'render': dict(near=(1, 1), far=(2, 2), fn=lambda a, c: GRS(a, c) if a.y < .05 else stones(a, c), least=.02, only=lambda P, A: P[:, 1].max() < .05 or A > 20), 'kerb': dict(near=(.8, .3), far=(3, 1), fn=stones, least=.5), 'brick': dict(near=(.75, .3), far=(4, 2), fn=bricks, least=.25), 'lap': dict(near=(.6, .6), far=(2, 2), fn=boards, least=.8), 'plain': dict(near=(9, 9), far=(1.3, .7), fn=afar, least=100)})
    b.S.P = [p_ - v3(X, 0, Z) for p_ in b.S.P]; b.o = cs.world(X, Z); return b
def litter_(b, x, z):
    S = b.S; T_ = lin('d8c9a2'); F = Sf(S, z, x - .24); F.box(0, .48, 0, 1.0, -.24, .24, 'plain', T_, faces='flrkt'); b.solid(x, z, .5, .5, 1.0)
    if not S.far: [Face(S, v3(x, 0, z) + o * .24 - np.cross(UP, o) * .24, np.cross(UP, o)).box(.07, .41, .72, .88, 0, .004, 'plain', (.02, .02, .02), faces='f') for o in (v3(1, 0, 0), v3(-1, 0, 0), v3(0, 0, 1), v3(0, 0, -1))]
# ================================================================ the pool house by the cars: cream, under a pinkish-brown pyramid of a roof, and its lower wings behind.
# (Cream in two of the family's photos of it; blue, with a dark roof, in the one from the air. PAINT = 'blue' puts that one back)
PAINT = 'cream'
def changing(far):
    C_, RT = (lin('f1e6cc'), tone('tiles', 'b7a193')) if PAINT == 'cream' else ((.13, .66, .95), tone('tiles', '574b46')); DW = lin('33291f'); P0_ = [(36.0, -23.4), (42.2, -23.4), (42.2, -29.6), (36.0, -29.6)]; b = Build('changing', far, P0_, CO, RY, base=('render', dim(C_, .8), .3), tint=C_, top=2.5); S = b.S; s, e, n, w = b.F; kw = dict(wt=C_, sill=None)
    window(s, 3.6, 2.2, .55, 2.0, (1, 1), (), 5, DW, rev=.08, **kw); window(w, 1.9, 1.2, 1.0, 2.0, (1, 1), (), 5, DW, **kw); soliddoor(w, 4.6, .95, 2.05, DW, wt=C_, wl='render'); b.walls()
    t = (4.6 - 2.5) / 3.1; A = Part(P0_, [t, t, t, t], 2.5, [.42, .42, .42, .42]); B2 = Part([(41.8, -26.6), (46.9, -26.6), (46.9, -33.2), (41.8, -33.2)], [(4.1 - 2.45) / 3.6, None, (4.1 - 2.45) / 3.6, False], 2.45, [.5, .25, .3, 0]); C2 = Part([(42.4, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6)], [None, .78, None, .78], 2.5, [.3, .35, .3, .35]); BD = lin('3a2f2a')
    [roof(S, [q], 'tiles', RT, lin('2b2624'), BD, drop=.16, ridge_tint=dim(RT, 1.25)) for q in (A, B2, C2)]; [gablewall(S, C2, k, 2.4, 'render', C_) for k in (0, 2)]; gablewall(S, B2, 1, 2.35, 'render', C_)
    P_ = [(42.4, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6)]
    for a, q in zip(P_, P_[1:] + P_[:1]): F = Face(S, v3(a[0], 0, a[1]), v3(q[0] - a[0], 0, q[1] - a[1])); L = math.hypot(q[0] - a[0], q[1] - a[1]); [window(F, L * u, 1.2, 1.0, 2.0, (1, 1), (), 5, DW, **kw) for u in (.3, .7)] if L > 6 else None; wall(F, 0, L, 0, 2.5, F.holes, 'render', C_)
    f = Sf(S, -28.0, 42.2); glassdoors(f, 2.35, 3.6, 2.2, 3, wt=C_, kind=5, wreaths=False, tint=DW); wall(f, 0, 4.7, 0, 2.5, f.holes, 'render', C_); g = Ef(S, 46.9, -28.0); wall(g, 0, 4.8, 0, 2.5, (), 'render', C_); g = Wf(S, 42.4, -32.8); wall(g, 0, 3.2, 0, 2.5, (), 'render', C_)
    for x in (44.6, 46.75): bar(S, v3(x, 0, -26.5), v3(x, 2.4, -26.5), .06, 'lap', BD, n=4); b.solid(x, -26.5, .14, .14, 2.4)
    S.flat([(42.2, -28), (46.9, -28), (46.9, -26.1), (42.2, -26.1)], .03, 'slabs'); [b.solid(x, z, w_, d, 2.6) for x, z, w_, d in ((39.1, -26.5, 6.2, 6.2), (44.55, -30.4, 4.7, 4.8), (45.0, -38.2, 5.2, 10.8))]; weather(S, {'render': dict(near=(.45, .55), far=(1.5, 1.3), fn=painted(), least=.4), 'tiles': dict(near=(1.1, 1.2), far=(1.8, 1.8), fn=slates)}); return shift(b, 42, -32)
# ================================================================ the hall behind it: low and dark, brown boards and a slate roof, its gable end to the terrace
def annexe(far):
    P = rect(5.22, 10.88); E = 2.55; t = (4.35 - 2.55) / 5.62; b = Build('annexe', far, P, (-269.38, 106.21), RY, base=('brick', REDB, .45), lay='lap', tint=WOOD, top=E - .12); S = b.S; s, e, n, w = b.F; kw = dict(tint=DOORW, wt=WOOD, wl='lap')
    [window(e, u, 1.9, .95, 2.1, (1, 1), (), 4, sill=None, **kw) for u in (2.2, 5.0, 13.2, 16.0, 18.9)]; glassdoors(e, 9.0, 2.2, 2.12, 2, kind=4, wreaths=False, **kw); [window(w, u, 1.6, 1.1, 2.1, (1, 1), (), 4, sill=None, **kw) for u in (3, 8, 13, 18)]; soliddoor(n, 3.0, 1.7, 2.1, DOORW, 2, wt=WOOD, wl='lap'); window(n, 7.3, 1.6, 1.1, 2.1, (1, 1), (), 4, sill=None, **kw); window(s, 5.2, 2.4, 1.0, 2.1, (1, 1), (), 4, sill=None, **kw); b.walls()
    R = Part(P, [None, t, None, t], E, [.35, .4, .35, .4]); roof(S, [R], 'tiles', SLT, lin('2e2a29'), dim(WOOD, .75), dim(WOOD, .55), drop=.14, ridge_tint=dim(SLT, .9)); [gablewall(S, R, k, E - .12, 'lap', dim(WOOD, .9)) for k in (0, 2)]
    [(post(F, u, .16, .45, E - .12, 0, .05), None) for F, L in ((e, e.L), (w, w.L), (n, n.L), (s, s.L)) for u in np.linspace(.08, L - .08, round(L / 2.75) + 1) if not any(h[0] - .1 < u < h[1] + .1 for h in F.holes)] if not far else None
    [pipe(F, u, E, .4, gut=lin('2e2a29')) for F, u in ((e, .3), (e, 21.4), (w, .3), (w, 21.4))]; weather(S, {'lap': dict(near=(1.4, 1), far=(3, 1.5), fn=boards, least=1.2), 'tiles': dict(near=(1.4, 1.4), far=(2, 2), fn=slates), 'brick': dict(near=(.8, .3), far=(4, 2), fn=bricks, least=.3)}); margin(b); return b
