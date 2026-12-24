D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
s=open(D+'tools/park/builds_club.py').read()
def r(a,b,all=False):
    global s
    assert a in s,a[:100]; assert all or s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
# colours
r("SKYB = lin('6fb9e0'); CREAMW = lin('f3e4c6')","SKYB = lin('4fb2ee'); up = lambda c, k: tuple(min(4, v * k) for v in c); CREAMW = up(lin('f8e6c8'), 1.5)")
r("REDB = lin('b0654c'); PAVE = tone('paving', 'c0957a'); MAT = lin('62b95c'); FELT, FELTG = lin('8a6a55'), lin('a9adb3')","REDB = up(lin('b56a50'), 1.35); PAVE = tone('paving', 'cfa384', 1.35); MAT = up(lin('62bd60'), 1.3); FELT, FELTG = lin('84706a'), lin('6d7d9c')")
r("BENCHW, BENCHT = lin('a56c3f'), tone('deck', '8d705f')","BENCHW, BENCHT = up(lin('b06a38'), 1.25), tone('deck', '977465')")
# a stick of wood has its grain along it
r("def post(F, u, w, y0, y1","""_bar = bar
def bar(S, a, b, r, lay='plain', *q, **k):      # (a stick of wood: its grain runs along it)
    n = len(S.UV); _bar(S, a, b, r, lay, *q, **k)
    if lay in ('lap', 'timber'): S.UV[n:] = [(v, u) for u, v in S.UV[n:]]
def beam(F, a, b, w, d0, d1, tint):
    a, b = np.array(a, 'f8'), np.array(b, 'f8'); t = b - a; L = np.linalg.norm(t); t /= L; s = np.array([t[1], -t[0]]) * w / 2; q = [a + s, b + s, b - s, a - s]; P = lambda c, d: F.p(c[0], c[1], d); m = M['lap']; F.S.poly([P(c, d1) for c in q], 'lap', [(0, .02), (L / m, .02), (L / m, .02 + w / m), (0, .02 + w / m)], tint, OWN, F.n)
    for i, j in ((0, 1), (2, 3)): F.S.poly([P(q[i], d0), P(q[j], d0), P(q[j], d1), P(q[i], d1)], 'lap', [(0, 0), (L / m, 0), (L / m, .03), (0, .03)], dim(tint, .75))
def post(F, u, w, y0, y1""")
r("(.05, .056, .06), METAL if S.far else CLEAR, F.n, noao=True)","(min(1, w / 4), min(1, h / 4), 254 / 255), GLASS if S.far else CLEAR, F.n, noao=True)")
# the gable: a touch lower, its broad boards, its panes, its little side windows you can see through
r("tg = (4.62 - 2.3) / (HW + OV)","tg = (4.47 - 2.32) / (HW + OV)"); r("(X0 + .5, ZC - HW)], [tg, None, tg, False], 2.3, [OV, .22, OV, 0])","(X0 + .5, ZC - HW)], [tg, None, tg, False], 2.32, [OV, .3, OV, 0])"); r("hy = lambda u: 2.3 + tg","hy = lambda u: 2.32 + tg"); r("GL = lin('cfcac1')","GL = up(lin('b7b1a8'), 1.25)"); r("'plain', GL, METAL)","'plain', GL)")
r("y0 = 2.82; m = .13","y0 = 2.8; m = .13"); r("tri([(HW, y0 + .2), (HW + .7, y0 + 1.06), (HW, y0 + 1.06 + .7 * tg - .05), (HW - .7, y0 + 1.06)])","tri([(HW, y0 + .2), (HW + .7, y0 + .98), (HW, y0 + .98 + .7 * tg - .05), (HW - .7, y0 + .98)])")
r("F.beam((HW, y0 + .02), (HW + sg * .84, y0 + 1.03), .17, 0, .07, 'lap', WOOD); F.beam((HW + sg * 1.86, y0 - .02), (HW, y0 + 1.86 * tg - .0), .09, 0, .06, 'lap', dim(DOORW, .9))","beam(F, (HW, y0 + .02), (HW + sg * .84, y0 + .96), .17, 0, .07, up(WOOD, 1.15)); beam(F, (HW + sg * 1.86, y0 - .02), (HW, y0 + 1.86 * tg - .0), .09, 0, .06, dim(DOORW, .9)); beam(F, (HW + sg * (HW + OV + .03), 2.32 - .15), (HW, 2.32 + tg * (HW + OV) - .1), .2, .27, .305, up(DOORW, 1.05))")
r("F.box(HW - .25, HW + .25, 2.38, 2.53, .0, .09, 'plain', lin('d8d2bd'), faces='flrtb'); F.box(HW - .23, HW + .23, 2.4, 2.51, .09, .095, 'plain', lin('fff3d2'), GLOW, faces='f')","F.box(HW - .19, HW + .19, 2.39, 2.52, .0, .08, 'plain', lin('d8d2bd'), faces='flrtb'); F.box(HW - .18, HW + .18, 2.4, 2.51, .08, .085, 'plain', lin('efe6cf'), GLOW, faces='f'); [F.quad(HW - .17 + i * .034, HW - .162 + i * .034, 2.4, 2.51, .087, 'plain', lin('b9ae95')) for i in range(11)]")
r("c = F.p(HW, 4.32, .3); bar(S, F.p(HW, 4.44, .05), F.p(HW, 4.44, .34), .03, 'plain', WHT, n=5)","c = F.p(HW, 4.1, .42); bar(S, F.p(HW, 4.25, .05), F.p(HW, 4.25, .45), .03, 'plain', WHT, n=5); bar(S, F.p(HW, 4.25, .42), F.p(HW, 4.2, .42), .035, 'plain', WHT, n=5)")
r("sidelight(F, c, .8); a, e = (0, HW - .92) if sg < 0 else (HW + .92, W); lo, hi = min(a, e), max(a, e); F.quad(lo, hi, 0, 2.14, -.01 if not far else 0, 'plain', dim(WOOD, .7));","sidelight(F, c, .8, 1 if sg < 0 else 2); a, e = (0, HW - .92) if sg < 0 else (HW + .92, W); lo, hi = min(a, e), max(a, e); [F.quad(u0, u1, v0, v1, -.01 if not far else 0, 'plain', dim(WOOD, .7)) for u0, u1, v0, v1 in ((lo, hi, 0, 1.0), (lo, c - .4, 1.0, 2.14), (c + .4, hi, 1.0, 2.14))];")
r("K.quad(0, D, 0, 2.6, 0, 'plain', dim(WOOD, .7));","[K.quad(u0, u1, v0, v1, 0, 'plain', dim(WOOD, .7)) for u0, u1, v0, v1 in ((0, D, 0, 1.0), (0, .08, 1.0, 2.14), (D - .08, D, 1.0, 2.14), (0, D, 2.14, 2.6))];")
r("""def sidelight(F, c, w):""","""def sidelight(F, c, w, note=0):"""); r("    F.box(a, b, 1.72, 1.74, -.05, 0, 'plain', dim(WOOD, .4), faces='f')","    F.box(a, b, 1.72, 1.74, -.05, 0, 'plain', dim(WOOD, .4), faces='f')\n    if note == 1: F.quad(c - .11, c + .06, 1.09, 1.17, -.026, 'plain', lin('8fd21e')); F.quad(c + .13, c + .31, 1.08, 1.2, -.026, 'plain', lin('c8321e')); F.quad(c + .14, c + .31, 1.2, 1.32, -.026, 'plain', lin('d8a23a'))\n    if note == 2: card(F, c - .26, c - .06, 1.24, 1.55, -.026, 2); F.quad(c + .16, c + .32, 1.08, 1.15, -.026, 'plain', lin('b03028'))")
r("    if not far:      # (the silver tread plate)\n        F.box(HW - 1.02, HW + 1.02, 0, .03, .1, .62, 'plain', lin('a9acad'), METAL, faces='flrt')","    if not far:      # (the silver tread plate; the stop the doors shut against)\n        F.box(HW - .92, HW + .92, 2.03, 2.125, -.1, -.05, 'upvc', dim(DOORW, .6), faces='fb'); F.box(HW - 1.02, HW + 1.02, 0, .03, .1, .62, 'plain', up(lin('a8a39c'), 1.2), faces='flrt')")
r("'plain', lin('7f8283'), METAL, d1=.58, n=UP) for i in range(20)]","'plain', lin('86827c'), d1=.58, n=UP) for i in range(20)]")
r("q(0, w, h - .11, h, faces='flrktb');","q(0, w, h - .11, h, faces='flrktb'); D.box(w - .02, w + .014, .03, h, -.032, -.0225, 'upvc', dim(DOORW, .7), faces='flrkb');")
r("card(D, .2, .41, 1.35, 1.65, .008, 2); card(D, .5, .71, 1.35, 1.65, .008, 0)","card(D, .2, .41, 1.35, 1.65, .008, 2); card(D, .5, .71, 1.35, 1.65, .008, 2)")
r("ring(r, .002, lin('c3202c')); ring(r * .78, .004, WHITE);","ink = (.05, .04, .03); ring(r, .002, ink); ring(r * .86, .004, GOLD); F.quad((u0 + u1) / 2 + r * .1, (u0 + u1) / 2 + r * .2, y0 + h * .67, y0 + h * .78, d + .006, 'plain', ink);"); r("r * .2, d, d + .008, 'plain', lin('c3202c')); [q(.12, .88, y, y + .035, (.05, .04, .03)) for y in (.1, .17)]; return","r * .12, d, d + .008, 'plain', ink); [q(a, 1 - a, y, y + .05, ink) for a, y in ((.3, .27), (.14, .17), (.17, .07))]; return")
r("[(.15, 0), (.12, .06), (.11, .06), (.1, .02), (0, .02)], 'plain', lin('3d6fb0'), n=12)","[(.15, 0), (.12, .06), (.11, .06), (.1, .02), (0, .02)], 'plain', lin('d3d3d0'), n=12)")
# the back wings, where the aerial photo has them
r("felt(XW, XB - .25, -8.6, 2.2, 2.94, FELTG, .2, lin('3a3330'), .2); felt(-2.3, 8.9, -14.9, zn - .22, 2.8, dim(FELTG, 1.1), .2, lin('4a4542'))","felt(XW, XB - .25, -7.6, 2.0, 2.94, FELTG, .2, lin('3a3330'), .2); felt(-2.3, 8.9, -14.5, zn - .22, 2.8, lin('b9bbc2'), .2, lin('4a4542'))")
r("bw = Wf(S, XB, 2.2); wd = zs - 2.2","bw = Wf(S, XB, 2.0); wd = zs - 2.0"); r("(1, 1), (1,), 4, lin('3a2f2c'), sill=None, wt=SKYB)","(1, 1), (1,), 4, lin('2c2624'), sill=None, wt=SKYB)")
r("q = Wf(S, XW, -8.6); soliddoor(q, 5.2,","q = Wf(S, XW, -7.6); soliddoor(q, 5.0,"); r("flatwall(q, 10.8, 2.8,","flatwall(q, 9.6, 2.8,"); r("q2 = Sf(S, 2.2, XW)","q2 = Sf(S, 2.0, XW)"); r("q3 = Nf(S, -8.6, XB + 1.1); flatwall(q3, XB + 1.1 - XW, 2.8,","q3 = Nf(S, -7.6, XB); flatwall(q3, XB - XW, 2.8,"); r("q4 = Wf(S, -2.3, -14.9); flatwall(q4, 6.3,","q4 = Wf(S, -2.3, -14.5); flatwall(q4, 6.9,"); r("q5 = Nf(S, -14.9, 8.9)","q5 = Nf(S, -14.5, 8.9)"); r("flatwall(q6, 4.9, 2.65,","flatwall(q6, zn + 14.5, 2.65,"); r("q.at(5.2))","q.at(5.0))"); r("cabinet(q, 7.8, 1.7)","cabinet(q, 7.6, 1.7)"); r("(8.6, .3, 1.5, .42, 1)","(8.4, .3, 1.5, .42, 1)")
r("bar(S, v3(-4.4, 3.35, -8.4), v3(-3.7, 3.35, -5.0), .17, 'plain', WG, METAL, n_, True); bar(S, v3(-4.4, 3.35, -8.4), v3(-4.4, 2.7, -8.75), .17, 'plain', WG, METAL, n_); bar(S, v3(-3.7, 3.05, -5.0), v3(-3.7, 3.6, -5.0), .2, 'plain', WG, METAL, n_, True); bar(S, v3(-9.0, 2.94, -1.4), v3(-9.0, 3.55, -1.4), .32, 'plain', WG, METAL, n_); bar(S, v3(-9.0, 3.55, -1.4), v3(-9.0, 3.95, -1.4), .5, 'plain', WG, METAL, n_, True, r1=.42); Z = Wf(S, -14.9, -4.2);","bar(S, v3(-1.6, 3.35, -9.4), v3(-2.4, 3.3, -5.6), .17, 'plain', WG, METAL, n_, True); bar(S, v3(-1.6, 3.35, -9.4), v3(-1.6, 2.7, -9.75), .17, 'plain', WG, METAL, n_); bar(S, v3(-2.4, 3.0, -5.6), v3(-2.4, 3.55, -5.6), .2, 'plain', WG, METAL, n_, True); bar(S, v3(-9.0, 2.94, -1.6), v3(-9.0, 3.45, -1.6), .32, 'plain', WG, METAL, n_); bar(S, v3(-9.0, 3.45, -1.6), v3(-9.0, 3.85, -1.6), .5, 'plain', WG, METAL, n_, True, r1=.42); Z = Wf(S, -15.7, -4.1);")
r("bar(S, v3(-6, 2.96, 2.1), v3(-3.4, 3.12, 1.2), .03, 'plain', WHT, n=3); bar(S, v3(-3.4, 3.12, 1.2), v3(4.7, 3.3, -1.8), .02, 'plain', lin('3a3634'), n=3)","bar(S, v3(-4.5, 2.96, 1.9), v3(-1.4, 3.12, -1.0), .03, 'plain', WHT, n=3); bar(S, v3(-1.4, 3.12, -1.0), v3(4.7, 3.3, -2.4), .02, 'plain', lin('3a3634'), n=3)")
# trees: soft from far off too
a=s.index("def poplar(b, x, z"); b=s.index("# ================================================================ the pool in its green matting")
s=s[:a]+'''def tuft(S, p, d, s, L, w, tint, k, nn, lay='hedge', back=False):
    """a sprig: a leafy kite from p along d, w each side of its middle. back: seen from behind as well"""
    q = [p - d * L * .3, p + d * L * .25 + s * w, p + d * L, p + d * L * .25 - s * w]; f = nrm(np.cross(q[1] - q[0], q[2] - q[0])); f, q, uv = (f, q, [(k, k), (k + .3, k + .3), (k, k + .8), (k - .3, k + .3)]) if f @ nn > 0 else (-f, q[::-1], [(k - .3, k + .3), (k, k + .8), (k + .3, k + .3), (k, k)]); S.poly(q, lay, uv, tint, normals=[nn] * 4, n=f, noao=True)
    if back: S.poly(q[::-1], lay, uv[::-1], tint, normals=[nn] * 4, n=-f, noao=True)
def poplar(b, x, z, h, r, seed, fat=.5, kind=0):
    """a Lombardy poplar: a flame of leaves off a bare foot, its boughs all going up, its top in a few points"""
    S = b.S; rg = np.random.default_rng(seed); tint = tone('hedge', ('6d8f3e', '5d7a34', '7f9c45')[kind], 1.15); lo = .09; bar(S, v3(x, 0, z), v3(x, h * .3, z), .1 + r * .06, 'timber', (.35, .33, .3), n=5, r1=.06); b.solid(x, z, min(1.0, r * .8), min(1.0, r * .8), h)
    g = lump(S, (x, 0, z), r * .84, h * (.95 - lo), dim(tint, .62), seed, 7 if S.far else 9, 6 if S.far else 10, h * lo, fat, .16, .45); n = int((h * r * 2.2 + 26) if S.far else h * r * 17); size = (1.5 if S.far else .62) * (.75 + r * .2)
    for i in range(n):
        t = min(1, ((i + rg.random()) / n) ** .9); a = i * 2.39996 + rg.uniform(-.4, .4); o = v3(math.cos(a), 0, math.sin(a)); w = g(a, t) * rg.uniform(.92, 1.12); p = v3(x, 0, z) + o * w + UP * (h * lo + h * (.93 - lo) * t); d = nrm(o * rg.uniform(.05, .4) + UP); s_ = nrm(np.cross(d, o + v3(*rg.uniform(-.35, .35, 3)))); L = size * rg.uniform(.7, 1.35); sun = .62 + .5 * t; tuft(S, p, d, s_, L, L * rg.uniform(.22, .34), dim(tint, sun * rg.uniform(.75, 1.25)), rg.random(), nrm(o + UP * .45))
def willow(b, x, z, h, r, seed, tint):
    """a weeping willow: a rounded crown, and its long yellow hair hanging down all over it"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z); bar(S, c, c + UP * h * .55, .3, 'timber', (.42, .4, .38), n=6, r1=.2); b.solid(x, z, .7, .7, h); K = [(0, 0, 1.0, .62)] + [(math.cos(a) * .48, math.sin(a) * .48, rg.uniform(.78, .95), rg.uniform(.42, .54)) for a in np.arange(5) * 2 * math.pi / 5 + rg.random()]
    for i, (dx, dz, t, q) in enumerate(K): lump(S, (x + dx * r, 0, z + dz * r), q * r * .9, h * t * .55, dim(tint, .55), seed + i, 7 if S.far else 9, 4 if S.far else 5, h * t * .4, .6, .14, .5, lay='lawn')
    m = int(r * (30 if S.far else 85))
    for i in range(m):      # (each a bough's worth of hair, from the crown of one of its domes over and down)
        dx, dz, t, q = K[i % 6]; a = rg.uniform(0, 6.283); k = math.sqrt(rg.random()); o = v3(math.cos(a), 0, math.sin(a)); p = c + v3(dx, 0, dz) * r + o * q * r * (.25 + .8 * k); out = nrm(p - c + o * .3 - UP * (p - c)[1] + 1e-6); y1 = h * t * (1 - .34 * k ** 2.2) * rg.uniform(.96, 1.03); L = h * rg.uniform(.16, .3) if k < .6 else h * rg.uniform(.28, .62); y0 = max(.35, y1 - L); L = y1 - y0; w = rg.uniform(.22, .42) * (1.5 if S.far else .8); s_ = v3(-o[2], 0, o[0]); lean = o * (.55 if k < .6 else .3) * rg.uniform(.6, 1.2); T_ = dim(tint, rg.uniform(.62, 1.3) * (.72 + .36 * y1 / h)); u0 = rg.random(); nn = nrm(o + UP * (.9 if k < .6 else .35))
        P = [p + UP * y1 - s_ * w * .45, p + UP * y1 + s_ * w * .45, p + lean + UP * (y1 - L * .45) + s_ * w, p + lean * 1.1 + UP * y0 + s_ * rg.uniform(-.2, .2), p + lean + UP * (y1 - L * .45) - s_ * w]; f = nrm(np.cross(P[1] - P[0], P[3] - P[0])); uv = [(u0, L), (u0 + w, L), (u0 + w, L * .5), (u0 + w / 2, 0), (u0, L * .5)]
        for sg in (1,) if S.far else (1, -1): (S.poly(P, 'lawn', uv, T_, normals=[nn] * 5, n=f, noao=True) if (f @ nn > 0) == (sg > 0) else S.poly(P[::-1], 'lawn', uv[::-1], T_ if sg > 0 else dim(T_, .7), normals=[nn] * 5, n=-f, noao=True))
def baretree(b, x, z, h, r, seed, tint=(.5, .46, .42)):
    """a big tree with its leaves off: boughs that fork and fork again into a haze of twigs"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z); b.solid(x, z, .7, .7, h); deep = 4 if S.far else 5
    def grow(p, d, L, w, k):
        q = p + d * L; bar(S, p, q, w, 'timber' if k < 2 else 'plain', tint if k < 2 else dim(lin('8a7c70'), .95), n=5 if k == 0 else 3, r1=w * .68)
        if k == deep - 1:
            for i in range(3 if S.far else 4): e = nrm(d + v3(*rg.uniform(-.8, .8, 3)) + UP * .15); s_ = nrm(np.cross(e, v3(*rg.uniform(-1, 1, 3)))) * (.035 if S.far else .014); m = L * rg.uniform(.7, 1.3); [S.poly([q - s_ * g, q + s_ * g, q + e * m], 'plain', [(0, 0)] * 3, lin('94867a'), normals=[nrm(e + UP)] * 3, n=nrm(np.cross(s_ * g, e)), noao=True) for g in (1, -1)]
            return
        n = (4, 3, 3, 2, 2)[k]
        for i in range(n): a = i * 2 * math.pi / n + rg.uniform(-.6, .6) + k; s_ = nrm(np.cross(d, v3(.3, .1, .9))); t_ = np.cross(d, s_); e = nrm(d * rg.uniform(.75, 1.15) + (s_ * math.cos(a) + t_ * math.sin(a)) * rg.uniform(.45, .85) * (r / h * 1.9) + UP * .12); grow(p + d * L * rg.uniform(.72, 1.0) if i else q, e, L * rg.uniform(.66, .86), w * .6, k + 1)
    grow(c, nrm(v3(rg.uniform(-.05, .05), 1, rg.uniform(-.05, .05))), h * .27, .2 + h * .008, 0)
def twiggy(b, x, z, r, h, tint, seed, n, lay='hedge'):
    """a thin shrub you can see through: a few whippy stems with leaves along them"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z)
    if S.far: return
    for i in range(7):
        a = i * 2.4 + rg.uniform(-.3, .3); o = v3(math.cos(a), 0, math.sin(a)); m = r * rg.uniform(.4, 1); H = h * rg.uniform(.75, 1.05); P = [c + o * m * t ** 1.6 + UP * H * t for t in (0, .3, .6, 1)]; [bar(S, p, q, .012, 'plain', lin('5a4a3c'), n=3, r1=.007) for p, q in zip(P, P[1:])]
        for j in range(n): t = rg.uniform(.12, 1); p = c + o * m * t ** 1.6 + UP * H * t; d = nrm(v3(*rg.uniform(-1, 1, 3)) + UP * .35); s_ = nrm(np.cross(d, v3(*rg.uniform(-1, 1, 3)))); L = rg.uniform(.07, .13); tuft(S, p + d * .03, d, s_, L, L * .38, dim(tint, rg.uniform(.7, 1.3)), rg.random(), nrm(d * .4 + UP), lay, True)
def poplars(far):
    b = Build('poplars', far, [], CO, RY); S = b.S
    for i, (x, z, h, r, fat, k) in enumerate(((65.5, -18.0, 16.4, 2.35, .55, 0), (64.7, -15.7, 12.6, 1.5, .55, 1), (64.8, -13.5, 6.7, 1.05, .45, 1), (64.3, -10.0, 6.6, 1.1, .45, 0), (64.2, -6.2, 8.9, .95, .5, 0), (63.0, -4.3, 9.0, 1.15, .5, 1), (63.4, -2.5, 13.2, 1.9, .62, 2), (63.5, -.6, 11.6, 1.75, .58, 0), (63.9, 1.3, 8.4, 1.15, .5, 1), (63.6, 4.3, 10.9, 2.05, .52, 0))): poplar(b, x, z, h, r, i + 3, fat, k)
    twiggy(b, 62.75, -8.15, .75, 3.2, tone('hedge', 'c3c93e', 1.5), 61, 60); twiggy(b, 62.95, -6.45, .6, 3.0, tone('hedge', '6d3a22', 1.2), 62, 30)      # (the two shrubs you look between to the pool)
    # the wire fence down the far side of the grass, its thin posts
    q = [(76.3, -9.0), (76.1, -6.1), (75.4, .5), (74.4, 6.9), (73.4, 15.0), (73.2, 22.5)]; G = lin('3b3f3d')
    for (x0, z0), (x1, z1) in zip(q, q[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / 3)); P = lambda t, y: v3(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t); [bar(S, P(i / n, 0), P(i / n, 1.3), .035, 'plain', G, n=3 if far else 4, caps=not far) for i in range(n)]; [bar(S, P(0, y), P(1, y), .012 if y < 1.2 else .018, 'plain', G, n=3) for y in ((.65, 1.22) if far else (.2, .46, .72, .98, 1.22))]; b.solid((x0 + x1) / 2, (z0 + z1) / 2, .1, L, 1.25, math.atan2(x1 - x0, z1 - z0))
    # the lifebelt on its post by the water
    c = v3(58.3, 0, -1.9); bar(S, c, c + UP * 1.5, .045, 'plain', WHT, n=4); F = Wf(S, 58.24, -2.3); F.box(0, .8, 1.0, 2.05, -.05, 0, 'plain', WHT, faces='flrktb'); b.solid(58.3, -1.9, .2, .8, 2.0)
    if not far: A = [i * math.pi / 7 for i in range(15)]; [F.shape([(.4 + math.cos(a) * .2, 1.52 + math.sin(a) * .2), (.4 + math.cos(a) * .33, 1.52 + math.sin(a) * .33), (.4 + math.cos(e) * .33, 1.52 + math.sin(e) * .33), (.4 + math.cos(e) * .2, 1.52 + math.sin(e) * .2)], .03, 'plain', lin('e4572a') if i % 4 else WHT) for i, (a, e) in enumerate(zip(A, A[1:]))]
    return shift(b, 65.5, -2)
def willows(far):
    b = Build('willows', far, [], CO, RY); [willow(b, *q, i + 2, tone('lawn', t, 1.25)) for i, (*q, t) in enumerate(((-2.4, 19.8, 11.8, 5.3, 'd0b848'), (-7.2, 29.5, 11.2, 5.4, 'b9a24a'), (-4.5, 40.5, 11.4, 5.2, 'a8a048')))]; return shift(b, -4.5, 29)
def bares(far):
    b = Build('bares', far, [], CO, RY); baretree(b, -9.0, -21.0, 15.8, 6.4, 5); baretree(b, -.5, -20.8, 11.5, 4.6, 8); baretree(b, -14.6, -12.4, 8.0, 3.2, 12, (.62, .6, .55)); return shift(b, -7, -18.5)
def northtrees(far):      # (behind the little white building: a big green willow and a round bush)
    b = Build('northtrees', far, [], CO, RY); willow(b, 43.5, -53.0, 12.6, 7.4, 21, tone('lawn', '7f9e3a', 1.2)); leafy(b, 16.5, -55.5, 3.2, 4.4, tone('hedge', '5f7f36', 1.1), 70, 260, 1.2); return shift(b, 38, -53)

'''+s[b:]
open(D+'tools/park/builds_club.py','w').write(s)
def ed(p,R):
    t=open(D+p).read()
    for a,b in R:
        assert t.count(a)>=1,(p,a[:90]); t=t.replace(a,b)
    open(D+p,'w').write(t)
ed('js/levels/park_mat.js',[("vTint = vec3( color.rg * 4.0, floor( 8.0 * pkHash( n + 3.0, pkI ) ) + 0.25 ); vWhat = vec3( d, s > 254.5 ? 5.75 : 5.0 + step( 0.5, kind ) * 0.25 + step( 1.5, kind ) * 0.25, a ); }","vTint = vec3( color.rg * 4.0, floor( 8.0 * pkHash( n + 3.0, pkI ) ) + 0.25 ); vWhat = vec3( d, s > 253.5 ? 5.75 : 5.0 + step( 0.5, kind ) * 0.25 + step( 1.5, kind ) * 0.25, s > 253.5 && s < 254.5 ? - 1.0 : a ); }"),
 ("255 nothing hung in it at all)","254 a dark one with the street in it, 255 nothing hung in it at all)"),
 ("    vec3 lit = outgoingLight; vec3 inside","    float dark = step( vWhat.z, - 0.5 ); room = mix( room, vec3( 0.03, 0.028, 0.026 ), dark );\n    vec3 lit = outgoingLight; vec3 inside"),
 ("float f = 0.13 + 0.87 * pow( 1.0 - saturate( - dot( pkV, normal ) ), 5.0 );\n    outgoing","float f = 0.13 + 0.17 * dark + ( 0.87 - 0.17 * dark ) * pow( 1.0 - saturate( - dot( pkV, normal ) ), 5.0 );\n    outgoing"),("=> 'park-3'","=> 'park-4'")])
ed('js/levels/park_builds.js',[("color: 0x0f74d6, transparent: true, opacity: 0.6","color: 0x1c9cf6, emissive: 0x06345c, transparent: true, opacity: 0.6"),("vec3 sky = mix( vec3( 0.7, 0.76, 0.83 ), vec3( 0.3, 0.48, 0.74 ),","vec3 sky = mix( vec3( 0.42, 0.62, 0.9 ), vec3( 0.2, 0.46, 0.86 ),"),("exp( - length( vViewPosition ) * 0.05 );","exp( - length( vViewPosition ) * 0.13 );"),("'park-pool-2'","'park-pool-3'")])
t=open(D+'tools/park/builds.py').read(); print([l[:200] for l in t.split('\n') if 'ALL = ' in l or 'CLEAR' in l])
