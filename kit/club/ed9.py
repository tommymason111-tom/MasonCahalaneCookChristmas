D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/tools/park/'
p=D+'builds_weather.py'; s=open(p).read()
i=s.index("                    pr = [(ids[0]"); j=s.index("                    Q.I +="); s=s[:i]+'''                    if abs(q.convex_hull.area - q.area) < 1e-6: pr = [(ids[0], ids[i], ids[i + 1]) for i in range(1, len(ids) - 1)]
                    else: pr = [tuple(vert(*w) for w in t.exterior.coords[:-1]) for t in constrained_delaunay_triangles(q).geoms]
'''+s[j:]
s=s.replace("LineString as _Ln, Point as _Pt, MultiLineString as _Ml, box as _Bx\n","LineString as _Ln, Point as _Pt, box as _Bx; from shapely.prepared import prep; from shapely import constrained_delaunay_triangles\n").replace(" from shapely.prepared import prep; pg = prep(G)"," pg = prep(G)")
s=s.replace("def painted(pale=None, k=1.0):","def painted(pale=None, k=1.0, runs=()):").replace("(paint on render: faded in patches, dirty where the rain runs off the roof, splashed and green at the foot)","(paint on render: faded in patches, dirty where the rain runs off the roof, splashed and green at the foot. runs: (u, y, how long, how wide) something that drips on it)")
s=s.replace("h = a.y - a.y0\n        return mix_(c, mix_(MUD","h = a.y - a.y0\n        for u, y, L, w in runs:\n            if y - L < a.y <= y + .02 and abs(a.u - u) < w: c = mix_(c, mul_(c, (.55, .5, .45)), .8 * (1 - (y - a.y) / L) * (1 - abs(a.u - u) / w) ** .5)\n        return mix_(c, mix_(MUD")
s+='''def ways(lines, w=.55): L = [_Ln(q) for q in lines]; return lambda x, z: max((math.exp(-(q.distance(_Pt(x, z)) / w) ** 2) for q in L), default=0)      # (how much a spot's walked on)
def paved(way, edges=()):      # (block paving: pale where everybody walks, dark spills and drips, moss along the walls)
    def fn(a, c):
        f = fb(a.x * .5, a.z * .5, 83); c = mul_(c, .8 + .4 * f); c = mix_(c, mul_(c, (1.22, 1.2, 1.17)), way(a.x, a.z) * (.55 + .45 * vn(a.x * 1.3, a.z * 1.3, 85))); c = mix_(c, mul_(c, .5), .7 * step_(.66, .86, fb(a.x * 1.15 + 4, a.z * 1.15, 87))); e = min((abs((a.x if ax == 'x' else a.z) - v) for ax, v in edges), default=9); return mix_(c, mul_(c, (.5, .62, .38)), .75 * math.exp(-e / .3) * (.3 + .7 * vn(a.x * 1.2, a.z * 1.2, 89)))
    return fn
def matting(way, wet, edge, x0):      # (artificial grass: rolls two metres wide, one with its pile this way and the next that; trodden flat and dull where people walk, darker where it's splashed, dirt and leaves blown up against the walls)
    def fn(a, c):
        k = math.floor((a.x - x0) / 2 + .25); c = mul_(c, (.93 if k % 2 else 1.06) * (.9 + .2 * _h(k, 0, 91)) * (.74 + .5 * fb(a.x * .27, a.z * .27, 93)) * (.93 + .14 * vn(a.x * 1.7, a.z * .5, 95))); w = way(a.x, a.z) * (.5 + .5 * vn(a.x * .9, a.z * .9, 97)); c = mix_(c, mul_(c, (1.6, 1.12, 1.45)), .7 * w); q = _Pt(a.x, a.z)
        c = mix_(c, mul_(c, .62), .8 * math.exp(-wet.distance(q) / .45) * step_(.35, .7, vn(a.x * .8, a.z * .8, 99))); return mix_(c, mul_(c, (.8, .6, .5)), .7 * math.exp(-edge.distance(q) / .35) * (.35 + .65 * vn(a.x * .9, a.z * .9, 101)))
    return fn
def stones(a, c): return mul_(c, (.8 + .3 * fb(a.x * .9, a.z * .9, 103)) * (1 - .3 * step_(.6, .8, vn(a.x * .55, a.z * .55, 105))))
def afar(a, c):      # (the pool from far off: bars of light across it, deeper blue at the far side and the deep end)
    b = step_(.55, .85, vn(a.z * .62 + a.x * .05 + 3, 0, 107)) * (.55 + .45 * vn(a.x * .3, a.z * .5, 109)); c = mul_(c, .86 + .28 * fb(a.x * .35, a.z * .35, 111)); return mix_(c, (1.5, 2.6, 2.9), .55 * b)
def flakes(F, u0, u1, y0, y1, n, seed, inside=lin('b3ab9d')):      # (paint come away: the bare render showing, a shadow along its top edge)
    if F.S.far: return
    rg = np.random.default_rng(seed)
    for _ in range(n):
        u, y = rg.uniform(u0, u1), y0 + (y1 - y0) * rg.beta(1, 3.2); r = rg.uniform(.03, .13) * (1.6 if rg.random() < .2 else 1); m = 7
        if any(h[0] - r < u < h[1] + r and h[2] - r < y < h[3] + r for h in F.holes): continue
        R = [r * rg.uniform(.55, 1.2) for _ in range(m)]; pt = lambda k, dy=0: [(u + math.cos(i * 6.2832 / m) * R[i] * k * 1.25, max(y0 + .005, y + dy + math.sin(i * 6.2832 / m) * R[i] * k)) for i in range(m)]
        F.shape(pt(1.12, .006), .003, 'plain', dim(inside, .42)); F.shape(pt(1.0), .005, 'render', dim(inside, rg.uniform(.75, 1.05)))
'''
open(p,'w').write(s)
p=D+'builds.py'; s=open(p).read()
s=s.replace("sys.path.insert(0, HERE); exec(open(os.path.join(HERE, 'builds_club.py')).read())","sys.path.insert(0, HERE); exec(open(os.path.join(HERE, 'builds_weather.py')).read()); exec(open(os.path.join(HERE, 'builds_club.py')).read())")
a="        if no: continue\n        P = np.array(S.P[b:b + n])"; assert a in s; s=s.replace(a,"        if no and no != 2: continue      # (2: small squares, each corner looked at even from far off)\n        P = np.array(S.P[b:b + n])")
a="        if S.far: w = "; assert a in s; s=s.replace(a,"        if S.far and no != 2: w = "); open(p,'w').write(s)
p=D+'builds_club.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:90]; s=s.replace(a,b)
r("SKYW = (.2, .74, 1.3);","SKYW = (.36, 1.4, 2.1);")
# ---- the felt roofs: sheets a metre wide, each its own age, streaked along their length
i=s.index("    def felt(x0, x1"); j=s.index("        for K, D in ((Wf(S, x0 - over, z0 - over)",i)
s=s[:i]+'''    def felt(x0, x1, z0, z1, y, tint, edge=.16, fc=lin('4a4038'), over=.12, wet=.35):
        sd = int(abs(x0 * 7 + z0 * 3) * 10); rg = np.random.default_rng(sd); a0, a1, c0, c1 = x0 - over, x1, z0 - over, z1 + over; base, worn, stain = (tuple(c) for c in tint); big = (c1 - c0) * (a1 - a0) > 20
        def T(x, z, k):      # (each sheet its own age; long streaks down it, silvered where it's dried out, brown where the water's stood; moss in from the edges)
            q = mul_(base, .78 + .42 * _h(k, 1, sd)); w = step_(.42, .85, vn(z * 2.6 + k, x * .22, sd) * .6 + fb(x * .28, z * .3, sd + 1) * .55); q = mix_(q, worn, .85 * w * (.6 + .4 * vn(x * 1.6, z * 3, sd + 2))); d = step_(.5, .74, fb(x * .24 + 9, z * .33, sd + 3)); q = mix_(q, stain, .8 * d); q = mul_(q, .86 + .28 * vn(x * 1.1, z * 1.9, sd + 4)); e = min(x - a0, z - c0, c1 - z)
            return mix_(q, mix_(MOSS, MUD, .4), .55 * math.exp(-max(0, e) / .25) * vn(x * .9, z * .9, sd + 5)) if big else q
        def spot(x, z, k, dy, lay='render'): return v3(x, y + dy, z)
        ns = max(1, round(c1 - c0)); nx = max(2, round((a1 - a0) / (1.5 if far else .75))); m = 1 if far else 3
        for k in range(ns):
            zz = [c0 + (c1 - c0) * (k + h / m) / ns for h in range(m + 1)]; xx = [a0 + (a1 - a0) * i / nx for i in range(nx + 1)]; o = len(S.P)
            for x in xx:
                for z in zz: S.P.append(v3(x, y, z)); S.N.append(UP); S.UV.append((x / 1.6, z / 1.6)); S.C.append(T(x, z, k)); S.L.append(LAY['render']); S.K.append(OWN)
            for i in range(nx):
                for h in range(m): a, b_ = o + i * (m + 1) + h, o + (i + 1) * (m + 1) + h; S.I += [(a, a + 1, b_ + 1), (a, b_ + 1, b_)] if (i + h) % 2 else [(a, a + 1, b_), (a + 1, b_ + 1, b_)]
            S.F.append((o, len(S.P) - o, 2))
            if k and not far: xs_ = xx[::2] + ([xx[-1]] if len(xx) % 2 == 0 else []); [S.poly([v3(p, y + .006, zz[0] + .035), v3(q, y + .006, zz[0] + .035), v3(q, y + .006, zz[0]), v3(p, y + .006, zz[0])], 'plain', [(0, 0)] * 4, base, n=UP, tints=[mul_(T(v, zz[0], k), .5) for v in (p, q, q, p)]) for p, q in zip(xs_, xs_[1:])]      # (the lap over the next one)
        if big:
            sheet_ = lambda z: min(ns - 1, max(0, int((z - c0) / (c1 - c0) * ns)))
            for _ in range(int((a1 - a0) * (c1 - c0) / 24) + 1):      # (squares of newer felt torched over the leaks)
                w, d = rg.uniform(.6, 1.7), rg.uniform(.45, 1.1); u, p = rg.uniform(a0 + .4, a1 - w - .4), rg.uniform(c0 + .4, c1 - d - .4); q = mul_(base, rg.uniform(.38, .72)); S.poly([v3(u, y + .009, p + d), v3(u + w, y + .009, p + d), v3(u + w, y + .009, p), v3(u, y + .009, p)], 'render', [(0, 0), (w / 1.6, 0), (w / 1.6, d / 1.6), (0, d / 1.6)], q, n=UP, tints=[mul_(q, rg.uniform(.8, 1.3)) for _ in range(4)])
            for h in range(int((a1 - a0) * (c1 - c0) * wet / 9) + 1):      # (where the water stands: a pale tide mark, darker inside, some with the sky still in them)
                n = 9 if far else 16; c = (rg.uniform(a0 + 1, a1 - 1), rg.uniform(c0 + .8, c1 - .8)); R1, R2, f1, f2 = rg.uniform(.45, 1.5), rg.uniform(.3, .75), rg.uniform(0, 6), rg.uniform(0, 6); e = lambda i, k: (lambda a: (min(a1 - .05, max(a0 + .1, c[0] + math.cos(a) * R1 * k * (1 + .16 * math.sin(3 * a + f1)))), min(c1 - .1, max(c0 + .1, c[1] + math.sin(a) * R2 * k * (1 + .14 * math.sin(2 * a + f2))))))(-i * 2 * math.pi / n); wt = h % 3 == 0
                rim = mul_(worn, 1.05); inn = mul_(base, .5); kk = [(1.12, None), (.98, rim), (.84, inn)]; col = lambda q, t: T(*q, sheet_(q[1])) if t is None else tuple(t)
                for (k0, t0), (k1, t1) in zip(kk, kk[1:]):
                    for i in range(n): qs = [e(i, k0), e(i + 1, k0), e(i + 1, k1), e(i, k1)]; S.poly([v3(q[0], y + .011, q[1]) for q in qs], 'render', [(q[0] / 1.6, q[1] / 1.6) for q in qs], base, n=UP, tints=[col(qs[0], t0), col(qs[1], t0), col(qs[2], t1), col(qs[3], t1)], noao=True)
                S.poly([v3(e(i, .84)[0], y + .011, e(i, .84)[1]) for i in range(n)], 'render' if not wt else 'plain', [(0, 0)] * n, inn if not wt else (.2, .24, .3), OWN if not wt else METAL, n=UP, noao=True)
'''+s[j:]
i=s.index("        n = int((x1 - x0) / 1.0); tint = tuple(tint[0])"); j=s.index("    BR = (lin("); s=s[:i]+s[j:]
r("fc=lin('1f1b1a')","fc=lin('1f1b1a')") if "fc=lin('1f1b1a')" in s else None
# the walls behind: weathered, flaking at the foot
a="    # ---- what's solid: its walls (the room itself is open), and all that's shut off behind\n"; r(a,"""    zp = lambda z: z; dr = [(z, 3.4, .7, .3) for z in (3.25, 4.8, 6.95)] + [(4.0, 1.95, 1.5, .34), (7.6, 2.6, 1.2, .2), (3.45, 1.2, .8, .25), (4.95, 1.2, .8, .25)]
    flakes(bw, .1, wd - .1, 0, 1.5, 34, 5); flakes(s_, .1, RB - XB - .1, 0, 1.6, 18, 6); flakes(K, .3, zs - zn - .3, 3.3, 4.8, 22, 7)
    BLUE = painted(runs=dr); CRM = painted(MUD, .45)
    weather(S, {'render': dict(near=(.36, .55), far=(1.3, 1.1), fn=lambda a, c: a.y1 > 2.9 and BLUE(a, c) or (CRM(a, c) if a.y1 < 1 else c), least=.4), 'lap': dict(near=(.8, .5), far=(3, 1.5), fn=boards, least=.9), 'timber': dict(near=(.7, .6), far=(2, 1.4), fn=boards), 'tiles': dict(near=(.62, .8), far=(1.6, 1.6), fn=slates), 'brick': dict(near=(.4, .3), far=(3, 3), fn=bricks, least=.3)})
"""+a)
r("for z, w in ((3.25, 1.05), (4.8, 1.2), (6.95, 1.1)): unit(K,","KP = K\n    for z, w in ((3.25, 1.05), (4.8, 1.2), (6.95, 1.1)): unit(K,"); r("flakes(K, .3,","flakes(KP, .3,")
# the terrace
r("    return shift(b, 18.4, 1.0)\n","""    weather(S, {'paving': dict(near=(.9, .9), far=(3, 3), fn=paved(ways([[(17.6, 22), (18.2, 13), (18.3, 0), (18.3, -12), (15.8, -18)], [(14.4, 1.8), (18.3, 1.6), (24, 1.2)]], 1.1), (('x', 13.4), ('x', WX), ('z', -16.5))), least=.05), 'brick': dict(near=(.75, .3), far=(4, 2), fn=bricks, least=.25)})
    return shift(b, 18.4, 1.0)
"""); r("ground(S, TERRACE, .012, 'paving', PAVE)","TR_ = Polygon(TERRACE); [S.flat(list(q.exterior.coords)[:-1], .012, 'paving', PAVE) for q in constrained_delaunay_triangles(TR_).geoms]")
r("def terrace(far):\n","def terrace(far):\n    from shapely.geometry import Polygon\n")
# the turf
i=s.index("    ground(S, list(Polygon(MATTING)"); j=s.index("    TURF = Polygon(MATTING)",i); s=s[:i]+s[j:]
r("    if not far:\n        for i, u in enumerate(np.arange(WX, 62.5, 2.0)):      # (the joins)","    TM = tone('lawn', '55b95a'); [S.flat(list(q.exterior.coords)[:-1], .012, 'lawn', TM) for q in constrained_delaunay_triangles(Polygon(MATTING).buffer(.09, join_style=2).difference(Polygon([(X - HX - k, Z + HZ + k), (X + HX + k, Z + HZ + k), (X + HX + k, Z - HZ - k), (X - HX - k, Z - HZ - k)]))).geoms]\n    if not far:\n        for i, u in enumerate(np.arange(24, 62.5, 2.0)):      # (the joins)"); r("dim(MAT, .96), n=UP)","dim(MAT, .55), n=UP)")
a="    b.S.P = [p_ - v3(X, 0, Z) for p_ in b.S.P]"; r(a,"""    RIM = Polygon([(X - HX - k, Z + HZ + k), (X + HX + k, Z + HZ + k), (X + HX + k, Z - HZ - k), (X - HX - k, Z - HZ - k)]); g_ = 1.15; wy = ways([[(24.4, .3), (28.6, 1.3), (39.6, 1.3)], [(34.7, 12), (34.7, -14)], [(27, 19.3), (31, 17), (39, 15)], list(RIM.buffer(g_, join_style=2).exterior.coords)], .6)
    weather(S, {'lawn': dict(near=(1, 1), far=(2, 2), fn=matting(wy, RIM, Polygon(MATTING).exterior, 24), least=.02), 'kerb': dict(near=(.8, .3), far=(3, 1), fn=stones, least=.5), 'brick': dict(near=(.75, .3), far=(4, 2), fn=bricks, least=.25), 'lap': dict(near=(.6, .6), far=(2, 2), fn=boards, least=.8), 'render': dict(near=(.5, .5), far=(1.5, 1.5), fn=stones, least=.6), 'plain': dict(near=(9, 9), far=(1.3, .7), fn=afar, least=100)})
"""+a)
r("'plain', [(0, 0)] * 4, lin('5fc0ee'), OWN, n=UP, noao=True)","'plain', [(0, 0)] * 4, mul_(lin('4fbdf0'), 2.3), OWN, n=UP, noao=True); [S.poly([v3(*q) for q in w], 'plain', [(0, 0)] * 4, lin(t), n=UP, noao=True) for w, t in (([(X + HX - .42, WL + .03, Z + HZ), (X + HX, WL + .03, Z + HZ), (X + HX, WL + .03, Z - HZ), (X + HX - .42, WL + .03, Z - HZ)], '2f74c4'), ([(X - HX, WL + .03, Z - HZ + .5), (X + HX, WL + .03, Z - HZ + .5), (X + HX, WL + .03, Z - HZ), (X - HX, WL + .03, Z - HZ)], '2f74c4'))]")
# the pool house
r("    C_ = SKYB; RT","    C_ = SKYW; RT"); r("return shift(b, 42, -32)","weather(S, {'render': dict(near=(.45, .55), far=(1.5, 1.3), fn=painted(), least=.4), 'tiles': dict(near=(.7, .8), far=(1.6, 1.6), fn=slates)}); return shift(b, 42, -32)")
i=s.index("def annexe(far):"); j=s.index("margin(b); return b",i); s=s[:j]+"weather(S, {'lap': dict(near=(.9, .6), far=(3, 1.5), fn=boards, least=.9), 'tiles': dict(near=(.9, .9), far=(2, 2), fn=slates), 'brick': dict(near=(.8, .3), far=(4, 2), fn=bricks, least=.3)}); "+s[j:]
open(p,'w').write(s)
