D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
s=open(D+'tools/park/builds_club.py').read()
def r(a,b,all=False):
    global s
    assert a in s,a[:100]; assert all or s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
# ---- true colours: what each thing is, on the whole (the light's the park's own business)
import re
i=s.index("WOOD, DOORW, PALEW ="); j=s.index("\n",i)
s=s[:i]+"more = lambda c, k: tuple(min(4, v * k) for v in c); WOOD, DOORW, PALEW = lin('4f3d36'), lin('553832'), lin('8b766a'); SKYB = lin('35a6dc'); CREAMW = lin('f0dfc0'); SLT = tone('tiles', '87827b'); CAPS = lin('d6cbb4'); REDB = tone('brick', 'a5634c'); PAVE = tone('paving', 'c2977a'); MAT = lin('4fae52'); BENCHW, BENCHT = lin('9a5c33'), tone('deck', '7b5c4d'); WHT = lin('eceeed')"+s[j:]
r("ST = tone('kerb', 'f3f0e8', 1.35)","ST = tone('kerb', 'ebe6da')"); r("more(lin('5cbdf2'), 1.25), OWN","lin('5fc0ee'), OWN"); r("GL = more(lin('b7b1a8'), 1.25)","GL = lin('b7b1a8')"); r("OG, OR = more(lin('6fa3a9'), 1.25), tone('tiles', '65564c')","OG, OR = lin('6b9da4'), tone('tiles', '5c4d45')"); r("GR_ = lin('b9bcc0')","GR_ = lin('aeb0b2')")
# ---- the flat roofs: felt in strips, worn silver in places, stained in others, a few newer patches, tide marks where the rain stands
r("""        S.poly([v3(x0 - over, y, z1 + over), v3(x1, y, z1 + over), v3(x1, y, z0 - over), v3(x0 - over, y, z0 - over)], 'render', [(0, 0), ((x1 - x0) / 1.6, 0), ((x1 - x0) / 1.6, (z1 - z0) / 1.6), (0, (z1 - z0) / 1.6)], tint, n=UP)
""","""        rg = np.random.default_rng(int(abs(x0 * 7 + z0 * 3) * 10)); a0, a1, c0, c1 = x0 - over, x1, z0 - over, z1 + over; nx, nz = max(2, round((a1 - a0) / (.9 if far else .5))), max(3, round((c1 - c0) / (1.0 if far else .55))); base, worn, stain = (np.array(c) for c in tint)
        ph = rg.uniform(0, 6, 3); lane = rg.uniform(-.4, .4, nz + 1); big = lambda q, x, z: math.sin(x * .5 + q) * math.sin(z * .75 + q * 1.7 + math.sin(x * .31 + q) * 1.5)      # (it weathers down the fall of the roof, lane by lane)
        def col(i, j): x, z = a0 + (a1 - a0) * i / nx, c0 + (c1 - c0) * j / nz; w = min(1, max(0, .26 + .8 * big(ph[0], x, z) + lane[j] + rg.uniform(-.14, .14))); d = min(1, max(0, .75 * big(ph[1], x + 3, z * 1.2) + lane[nz - j] * .8)); q = base * (1 - w) + worn * w; return tuple(q * (1 - d * .75) + stain * d * .75)
        C = [[col(i, j) for j in range(nz + 1)] for i in range(nx + 1)]; X_ = lambda i: a0 + (a1 - a0) * i / nx; Z_ = lambda j: c0 + (c1 - c0) * j / nz
        for i in range(nx):
            for j in range(nz): u, v, p, q = X_(i), X_(i + 1), Z_(j), Z_(j + 1); S.poly([v3(u, y, q), v3(v, y, q), v3(v, y, p), v3(u, y, p)], 'render', [(u / 1.6, q / 1.6), (v / 1.6, q / 1.6), (v / 1.6, p / 1.6), (u / 1.6, p / 1.6)], tuple(base), n=UP, tints=[C[i][j + 1], C[i + 1][j + 1], C[i + 1][j], C[i][j]])
        if not far and (c1 - c0) * (a1 - a0) > 20:
            for _ in range(int((a1 - a0) * (c1 - c0) / 26) + 1): w, d = rg.uniform(.5, 1.4), rg.uniform(.4, 1.0); u, p = rg.uniform(a0 + .4, a1 - w - .4), rg.uniform(c0 + .4, c1 - d - .4); S.poly([v3(u, y + .009, p + d), v3(u + w, y + .009, p + d), v3(u + w, y + .009, p), v3(u, y + .009, p)], 'render', [(0, 0), (w / 1.6, 0), (w / 1.6, d / 1.6), (0, d / 1.6)], tuple(base * rg.uniform(.45, .7)), n=UP)      # (patches)
            for _ in range(int((a1 - a0) * (c1 - c0) / 30) + 1):      # (tide marks)
                q = v3(rg.uniform(a0 + 1, a1 - 1), y + .011, rg.uniform(c0 + 1, c1 - 1)); R1, R2 = rg.uniform(.35, .9), rg.uniform(.3, .7); e = lambda a, k: q + v3(math.cos(a) * R1 * k * (1 + .14 * math.sin(3 * a + R1 * 9)), 0, math.sin(a) * R2 * k * (1 + .12 * math.sin(2 * a + R2 * 7))); [S.poly([e(a, .9), e(a, 1.0), e(g, 1.0), e(g, .9)][::-1], 'plain', [(0, 0)] * 4, tuple(worn * 1.0), n=UP) for a, g in ((i * math.pi / 7, (i + 1) * math.pi / 7) for i in range(14))]; S.poly([e(-i * math.pi / 7, .9) for i in range(14)], 'plain', [(0, 0)] * 14, tuple(base * .62), n=UP)
""")
r("n = int((x1 - x0) / 1.0)      # (the laps in the felt)","n = int((x1 - x0) / 1.0); tint = tuple(tint[0])      # (the laps in the felt)")
i=s.index("    felt(4.75, RB, zn, zs"); j=s.index("\n",i)
s=s[:i]+"""    BR = (lin('6e5850'), lin('93827a'), lin('7f4c3a')); felt(4.75, RB, zn, zs, 3.28, (lin('6f635b'), lin('8f837a'), lin('54473f')), .2, lin('2e2622')); felt(XB, 4.75, zn, zs, 3.08, BR, .18, lin('2e2622'), over=.25); felt(XW, XB - .25, -7.6, 2.0, 2.94, (lin('454d60'), lin('aab4c6'), lin('4a3d3c')), .22, lin('1f1b1a'), .34); felt(-2.3, 8.9, -14.5, zn - .22, 2.8, (lin('96939d'), lin('c6c7cf'), lin('70686b')), .2, lin('332e2b'))
    if not far:      # (a lead strip up the foot of each step, soil pipes through the felt, a cable strung over it all)
        [S.poly([v3(x, y + .012, zs + .1), v3(x + .16, y + .012, zs + .1), v3(x + .16, y + .012, zn - .1), v3(x, y + .012, zn - .1)], 'plain', [(0, 0)] * 4, lin('5b5a5c'), n=UP) for x, y in ((RB - .17, 3.28), (4.58, 3.08))]
        for x, y, z in ((1.6, 3.08, 7.5), (2.4, 3.08, -6.5), (6.1, 3.28, 9.6), (-5.2, 2.94, -5.8), (-12.6, 2.94, -.4), (3.2, 2.8, -12.4)): bar(S, v3(x, y, z), v3(x, y + .34, z), .055, 'plain', lin('3a3a3c'), n=7); lathe(S, v3(x, y + .34, z), [(.075, 0), (.075, .04), (0, .07)], 'plain', lin('3a3a3c'), n=7); lathe(S, v3(x, y, z), [(.16, .008), (.06, .05)], 'plain', lin('54555a'), n=7)
"""+s[j+1:]
r("BK = lin('4b3d36')","BK = lin('3a2f2b')"); r("(.42, .36, .34)","(.3, .25, .235)",True); r("WG = lin('c8cbcd')","WG = lin('bcae9c')"); r("lin('e4e5e1'), faces='flrtb'); c = K.p","lin('d6cfc2'), faces='flrtb'); c = K.p"); r("lin('dfe1e2'), faces='flrkt')","lin('c9c9ca'), faces='flrkt')")
r("K.box(zu(-.1) - .55, zu(-.1) + .55, 3.28, 4.8, 0, .12, 'lap', lin('6b4a3c')","K.box(zu(-.1) - .5, zu(-.1) + .5, 3.28, 4.8, 0, .3, 'lap', lin('49342c')")
r("bar(S, v3(-4.5, 2.96, 1.9), v3(-1.4, 3.12, -1.0), .03, 'plain', WHT, n=3); bar(S, v3(-1.4, 3.12, -1.0), v3(4.7, 3.3, -2.4), .02, 'plain', lin('3a3634'), n=3)","bar(S, v3(-8.6, 3.05, -1.5), v3(-1.4, 3.05, -1.5), .07, 'plain', lin('b9a591'), n=4 if far else 6); Q_ = [v3(-1.4, 3.14, -1.5), v3(.6, 3.12, -2.9), v3(2.2, 3.12, -4.6), v3(4.7, 3.14, -2.6), v3(4.8, 3.33, -2.6), v3(RB, 3.33, -.6)]; [bar(S, a_, b_, .02, 'plain', lin('2a2624'), n=3) for a_, b_ in zip(Q_, Q_[1:])]")
# ---- parasols: shut, a dark spindle round each pole
i=s.index("def brolly("); j=s.index("def cafe(")
s=s[:i]+'''def brolly(b, x, z, tint, h=2.45, base=True, seed=0):
    """a parasol, shut: its cloth furled round the pole and tied"""
    S = b.S; c = v3(x, 0, z); m = 5 if S.far else 8; PC = lin('3c4044'); k = 1.25 if S.far else 1; b.solid(x, z, .5, .5, h); bar(S, c + UP * .05, c + UP * (h + .08), .024 * k, 'plain', PC, n=3 if S.far else 6, caps=True)
    prof = [(.05, h - 1.32), (.15, h - 1.22), (.13, h - .95), (.075, h - .88), (.11, h - .7), (.085, h - .3), (.03, h + .02)]; prof = [(q * k, y) for q, y in (prof if not S.far else prof[::2])]
    lathe(S, c, prof, 'render', tint, n=m); lathe(S, c, [(prof[1][0], prof[1][1]), (0, prof[1][1] + .1)], 'render', dim(tint, .5), n=m) if not S.far else None
    if not S.far: [bar(S, c + v3(math.cos(a), 0, math.sin(a)) * .135 + UP * (h - 1.2), c + v3(math.cos(a), 0, math.sin(a)) * .06 + UP * (h - .1), .012, 'render', dim(tint, .72), n=3) for a in np.arange(8) * math.pi / 4 + seed]; lathe(S, c, [(.3, 0), (.3, .05), (.06, .09), (.035, .3)], 'plain', PC, n=10) if base else None
'''+s[j:]
r("GP, WP = lin('8f9aa3'), lin('c3c6cc'); BP = lin('dfe8f2')","GP, WP = lin('434a50'), lin('3d4348')")
r("(brolly(b, 26.75, z, GP, 1.4, 2.5, .48, seed=i) if up else None)","(brolly(b, 26.75, z, GP, 2.5, False, i) if up else None)"); r("brolly(b, x, z, WP, 1.3, 2.5, .42, seed=20 + i)","brolly(b, x, z, WP, 2.5, True, 20 + i)"); r("brolly(b, 39.0, 15.6, BP, 1.75, 2.85, .5, n=8, seed=31); ","brolly(b, 39.0, 15.6, WP, 2.7, True, 31); ")
r("SL = lin('9aa1a8'); b.solid","SL = lin('6a737a'); b.solid"); r("lin('2b2a2b'), lin('b9bcc0')","lin('232324'), lin('9a9ea2')"); r("rg.choice((.38, .5, .62))","rg.choice((.6, .75, .9))")
# ---- the green turf: laid in rolls, each a shade off its neighbour, a pale edging round it
r("    for i in range(4):\n        p, q = hole[i], hole[(i + 1) % 4]; F = Face(S,","""    TURF = Polygon(MATTING).difference(Polygon([(X - HX - k, Z + HZ + k), (X + HX + k, Z + HZ + k), (X + HX + k, Z - HZ - k), (X - HX - k, Z - HZ - k)]))
    if not far:
        for i, u in enumerate(np.arange(WX, 62.5, 2.0)):      # (the joins)
            for g in getattr(TURF.intersection(LineString([(u, -40), (u, 40)])), 'geoms', [TURF.intersection(LineString([(u, -40), (u, 40)]))]):
                if g.length > .5: (x0, z0), (x1, z1) = g.coords[0], g.coords[-1]; S.poly([v3(u - .012, .016, max(z0, z1)), v3(u + .012, .016, max(z0, z1)), v3(u + .012, .016, min(z0, z1)), v3(u - .012, .016, min(z0, z1))], 'plain', [(0, 0)] * 4, dim(MAT, .78), n=UP)
    for i in range(4):
        p, q = hole[i], hole[(i + 1) % 4]; F = Face(S,"""); r("    from shapely.geometry import Polygon\n    HX, HZ = 7.2","    from shapely.geometry import Polygon, LineString\n    HX, HZ = 7.2")
# (lane lines along the bottom; the depth marks on the edge)
r("    else: S.poly([v3(x, WL, z) for x, z in hole], 'plain'","""        [S.poly([v3(x - .13, -DP + .004, Z + HZ - 1.4), v3(x + .13, -DP + .004, Z + HZ - 1.4), v3(x + .13, -DP + .004, Z - HZ + 1.6), v3(x - .13, -DP + .004, Z - HZ + 1.6)], 'plain', [(0, 0)] * 4, lin('1f5fa8'), n=UP, noao=True) for x in (X - 3.6, X, X + 3.6)]
        for x, g in ((X - HX - k + .1, 1), (X + HX + k - .1, -1)):
            for z in (Z - 9, Z - 3, Z + 3, Z + 9): S.poly([v3(x + dx, o + .003, z + dz) for dx, dz in ((-.0, .16), (.3 * g, .16), (.3 * g, -.16), (-.0, -.16))][::g], 'plain', [(0, 0)] * 4, lin('2f6fb4'), n=UP); S.poly([v3(x + dx, o + .005, z + dz) for dx, dz in ((.08 * g, .05), (.22 * g, .05), (.22 * g, -.05), (.08 * g, -.05))][::g], 'plain', [(0, 0)] * 4, WHT, n=UP)
    else: S.poly([v3(x, WL, z) for x, z in hole], 'plain'""")
# (a pale edging round the foot of the eight-sided shed; its roof's one pale hip)
r("    if not far: ball(S, e(0, 0, 3.17), .07, lin('54463d'), n=0)","    if not far: ball(S, e(0, 0, 3.17), .07, lin('8a7f76'), n=0)\n    [bar(S, e(A[i], R + .03, .04), e(A[i + 1], R + .03, .04), .035, 'plain', lin('d2d5d0'), n=4) for i in range(8)]")
# ---- the pool's cover on its long roller at the south end; a tall white lifeguard's chair by the far side
r("    # walls and railings all round: the south,","""    y1, z1, xa, xb = .42, Z + HZ + .95, X - HX - .1, X + HX + .1; m = 6 if far else 12; Bc = lin('2b86dc')
    for a0, a1 in ((2 * math.pi * i / m, 2 * math.pi * (i + 1) / m) for i in range(m)): S.poly([v3(xa, y1 + math.sin(a0) * .3, z1 + math.cos(a0) * .3), v3(xb, y1 + math.sin(a0) * .3, z1 + math.cos(a0) * .3), v3(xb, y1 + math.sin(a1) * .3, z1 + math.cos(a1) * .3), v3(xa, y1 + math.sin(a1) * .3, z1 + math.cos(a1) * .3)], 'render', [(0, 0), (9, 0), (9, .1), (0, .1)], Bc, normals=[v3(0, math.sin(w), math.cos(w)) for w in (a0, a0, a1, a1)])
    for x, g in ((xa, -1), (xb, 1)): S.poly([v3(x, y1 + math.sin(a) * .3, z1 + math.cos(a) * .3) for a in np.arange(m) * 2 * math.pi / m], 'plain', [(0, 0)] * m, dim(Bc, .75), n=v3(g, 0, 0)); [bar(S, v3(x + g * .1, .04, z1 + e_), v3(x + g * .1, y1, z1), .028, 'plain', WHT, n=3 if far else 4) for e_ in (-.42, .42)]
    b.solid(X, z1, 2 * HX + .5, .8, .75); lc = v3(58.3, 0, -1.9)
    [bar(S, lc + v3(sx * .5, 0, sz * .42), lc + v3(sx * .26, 1.45, sz * .3), .04, 'plain', WHT, n=3 if far else 4) for sx in (-1, 1) for sz in (-1, 1)]; F = Wf(S, lc[0] - .3, lc[2] - .36); F.box(0, .72, 1.42, 1.5, -.6, 0, 'plain', WHT, faces='flrktb'); K = Wf(S, lc[0] + .26, lc[2] - .36); bk = [(0, 1.5), (.72, 1.5)] + [(.36 + math.cos(a) * .36, 2.15 + math.sin(a) * .36) for a in (math.pi * i / 6 for i in range(7))]; K.shape(bk, 0, 'plain', WHT); Ef(S, lc[0] + .3, lc[2] + .36).shape(bk, 0, 'plain', WHT); K.quad(.16, .56, 1.75, 2.2, .02, 'plain', lin('27313c')); b.solid(58.3, -1.9, 1.0, .9, 2.4)
    if not far: [bar(S, lc + v3(-.5 + .07 * i, .3 * i, -.4 + .035 * i), lc + v3(-.5 + .07 * i, .3 * i, .4 - .035 * i), .025, 'plain', WHT, n=4) for i in (1, 2, 3, 4)]; [bar(S, lc + v3(-.3, 1.72, g * .36), lc + v3(.28, 1.72, g * .36), .03, 'plain', WHT, n=4) for g in (-1, 1)]
    # walls and railings all round: the south,""")
# ---- the blue pool house: a pyramid roof, and its wings behind
i=s.index("# ================================================================ the little white building"); j=s.index("# ================================================================ the hall behind it")
s=s[:i]+'''# ================================================================ the pool house by the cars: blue like the clubhouse's back, a dark pyramid of a roof, and its lower wings behind
def changing(far):
    C_ = SKYB; RT = tone('tiles', '574b46'); DW = lin('33291f'); P0_ = [(36.0, -23.4), (42.2, -23.4), (42.2, -29.6), (36.0, -29.6)]; b = Build('changing', far, P0_, CO, RY, base=('render', dim(C_, .8), .3), tint=C_, top=2.5); S = b.S; s, e, n, w = b.F; kw = dict(wt=C_, sill=None)
    window(s, 3.6, 2.2, .55, 2.0, (1, 1), (), 5, DW, rev=.08, **kw); window(w, 1.9, 1.2, 1.0, 2.0, (1, 1), (), 5, DW, **kw); soliddoor(w, 4.6, .95, 2.05, DW, wt=C_, wl='render'); b.walls()
    t = (4.6 - 2.5) / 3.1; A = Part(P0_, [t, t, t, t], 2.5, [.42, .42, .42, .42]); B2 = Part([(41.8, -26.6), (46.9, -26.6), (46.9, -33.2), (41.8, -33.2)], [(4.1 - 2.45) / 3.6, None, (4.1 - 2.45) / 3.6, False], 2.45, [.5, .25, .3, 0]); C2 = Part([(42.4, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6)], [None, .78, None, .78], 2.5, [.3, .35, .3, .35]); BD = lin('3a2f2a')
    [roof(S, [q], 'tiles', RT, lin('2b2624'), BD, drop=.16, ridge_tint=dim(RT, 1.25)) for q in (A, B2, C2)]; [gablewall(S, C2, k, 2.4, 'render', C_) for k in (0, 2)]; gablewall(S, B2, 1, 2.35, 'render', C_)
    P_ = [(42.4, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6)]
    for a, q in zip(P_, P_[1:] + P_[:1]): F = Face(S, v3(a[0], 0, a[1]), v3(q[0] - a[0], 0, q[1] - a[1])); L = math.hypot(q[0] - a[0], q[1] - a[1]); [window(F, L * u, 1.2, 1.0, 2.0, (1, 1), (), 5, DW, **kw) for u in (.3, .7)] if L > 6 else None; wall(F, 0, L, 0, 2.5, F.holes, 'render', C_)
    f = Sf(S, -28.0, 42.2); glassdoors(f, 2.35, 3.6, 2.2, 3, wt=C_, kind=5, wreaths=False, tint=DW); wall(f, 0, 4.7, 0, 2.5, f.holes, 'render', C_); g = Ef(S, 46.9, -28.0); wall(g, 0, 4.8, 0, 2.5, (), 'render', C_); g = Wf(S, 42.4, -32.8); wall(g, 0, 3.2, 0, 2.5, (), 'render', C_)
    for x in (44.6, 46.75): bar(S, v3(x, 0, -26.5), v3(x, 2.4, -26.5), .06, 'lap', BD, n=4); b.solid(x, -26.5, .14, .14, 2.4)
    S.flat([(42.2, -28), (46.9, -28), (46.9, -26.1), (42.2, -26.1)], .03, 'slabs'); [b.solid(x, z, w_, d, 2.6) for x, z, w_, d in ((39.1, -26.5, 6.2, 6.2), (44.55, -30.4, 4.7, 4.8), (45.0, -38.2, 5.2, 10.8))]; return shift(b, 42, -32)
'''+s[j:]
# ---- the trees are the park's own now (tools/parkmap/club.py: TREES)
i=s.index("def lump(S, c, rx"); j=s.index("def tuft("); s=s[:i]+s[j:]
i=s.index("def poplar(b, x, z"); j=s.index("def baretree("); s=s[:i]+s[j:]
i=s.index("def soft(b, x, z"); j=s.index("def twiggy("); s=s[:i]+s[j:]
i=s.index("def poplars(far)"); j=s.index("# ================================================================ the pool in its green matting")
s=s[:i]+'''def lawnside(far):      # (the far side of the pool: the two shrubs you look between, and the wire fence down the edge of the grass)
    b = Build('lawnside', far, [], CO, RY); S = b.S
    twiggy(b, 62.55, -8.05, .55, 3.4, [lin(q) for q in ('b9c232', '9dae2e', 'd3d25a', '7d9430')], 61, 105); twiggy(b, 62.85, -6.5, .4, 3.0, [lin(q) for q in ('5b3020', '6f3a22', '4a3a1e', '8a5a24')], 62, 34)
    q = [(76.8, -20.0), (76.4, -10.0), (76.1, -6.1), (75.4, .5), (74.4, 6.9), (73.4, 15.0), (73.2, 22.5)]; G = lin('2f3331')
    for (x0, z0), (x1, z1) in zip(q, q[1:]):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / 3)); P = lambda t, y: v3(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t); [bar(S, P(i / n, 0), P(i / n, 1.3), .035, 'plain', G, n=3 if far else 4, caps=not far) for i in range(n)]; [bar(S, P(0, y), P(1, y), .012 if y < 1.2 else .018, 'plain', G, n=3) for y in ((.65, 1.22) if far else (.2, .46, .72, .98, 1.22))]; b.solid((x0 + x1) / 2, (z0 + z1) / 2, .1, L, 1.25, math.atan2(x1 - x0, z1 - z0))
    return shift(b, 71, 0)
def bares(far):
    b = Build('bares', far, [], CO, RY); baretree(b, -9.0, -21.0, 15.8, 6.4, 5); baretree(b, -.5, -20.8, 11.5, 4.6, 8); return shift(b, -5, -21)

'''+s[j:]
i=s.index("    soft(b, 21.6, 18.0"); j=s.index("\n",i); s=s[:i]+s[j+1:]
open(D+'tools/park/builds_club.py','w').write(s)
def ed(p,R):
    t=open(D+p).read()
    for a,b in R:
        assert t.count(a)>=1,(p,a[:100]); t=t.replace(a,b)
    open(D+p,'w').write(t)
ed('tools/park/builds.py',[("poplars, willows, bares, northtrees,","lawnside, bares,")])
t=open(D+'tools/park/clubland.py').read(); i=t.index("WHITE = ["); j=t.index("\n",i); t=t[:i]+"WHITE = [(36.0, -23.4), (42.2, -23.4), (42.2, -28), (46.9, -28), (46.9, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6), (42.4, -29.6), (36.0, -29.6)]      # (the pool house by the cars)"+t[j:]
if 'TREES' not in t: t+='''# The trees, from the photos: which, where (this frame), how tall, how wide its crown is, and the colour of its leaves as a whole
TREES = [('pk-poplar', 65.5, -18.0, 16.4, 6.0, '55703a'), ('pk-poplar', 64.5, -15.3, 14.2, 4.6, '4d6834'),      # (the big pair at the left end)
         ('pk-poplar', 64.8, -13.3, 6.7, 2.1, '4d6834'), ('pk-poplar', 64.3, -10.0, 6.6, 2.2, '55703a'), ('pk-poplar', 64.2, -6.2, 8.9, 1.9, '5d7a3c'), ('pk-poplar', 63.0, -4.3, 9.0, 2.3, '465e30'),
         ('pk-poplar', 63.4, -2.5, 13.2, 5.4, '6a8a42'), ('pk-poplar', 63.6, -.3, 11.6, 4.6, '55703a'), ('pk-poplar', 63.9, 1.5, 8.4, 2.3, '465e30'),      # (the broad clump in the middle)
         ('pk-poplar', 63.6, 4.3, 10.9, 4.5, '4d6834'),
         ('pk-weep', -2.4, 19.8, 11.8, 10.4, 'd3ac3c'), ('pk-weep', -7.2, 29.5, 11.2, 10.8, 'b99c46'), ('pk-weep', -4.5, 40.5, 11.4, 10.4, 'a89a46'), ('pk-weep', 42.0, -55.5, 14.6, 17.0, '93a640'),
         ('pk-sage', -14.8, -12.6, 8.0, 6.0, 'b0b39e'), ('pk-willow', 7.2, -18.6, 7.4, 3.0, '43552f'), ('pk-willow', 21.6, 18.0, 2.8, 2.6, '4a6530'), ('pk-willow', 16.5, -55.5, 4.4, 6.2, '55752f')]
'''
open(D+'tools/park/clubland.py','w').write(t)
ed('tools/parkmap/club.py',[("CARS = [","TREES = [(k, *(round(v, 2) for v in cs.world(x, z)), round((i * 2.4) % 6.283, 2), h, c) for i, (k, x, z, h, w, c) in enumerate(cl.TREES)]      # (id, x, z, ry, how tall, its leaves' colour 'rrggbb'; clubland.py has how wide each crown is too)\nCARS = [")])
