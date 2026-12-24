D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
def ed(p,R):
    t=open(D+p).read()
    for a,b in R:
        assert t.count(a)>=1,(p,a[:100]); t=t.replace(a,b)
    open(D+p,'w').write(t)
ed('tools/parkmap/club.py',[("spare = unary_union([gone, L['poolside']])","spare = unary_union([gone, L['poolside'], KEEP])")])
ed('tools/parkmap/far.py',[("('cars', 'tarmac', 1.08,","('cars', 'tarmac', 1.9,")])
ed('tools/park/clubland.py',[("(30, -24), (36, -46), (48, -46), (64, -33)","(24, -24), (31, -64), (52, -64), (62, -33)")])
ed('tools/park/builds_kit.py',[("s = 255 if kind == 4 else","s = 255 if kind == 4 else 254 if kind == 5 else"),("4: bare\"\"\"","4: bare; 5: dark, the street in it\"\"\"")])
ed('js/levels/park_mat.js',[("vTint = color * 4.0; vWhat.y = 0.0; }      // (a colour lighter than its picture: kept in fours)","vTint = color * 4.0; vWhat.y = - 1.0; }      // (a colour lighter than its picture: kept in fours; its picture drawn softer, and dry)"),
 ("    diffuseColor.rgb = c * texture( tC, vec3( pkUv, vWhat.x ) ).rgb;","    vec3 pic = texture( tC, vec3( pkUv, vWhat.x ) ).rgb; if ( pkKind < - 0.5 ) pic = mix( textureLod( tC, vec3( pkUv, vWhat.x ), 9.0 ).rgb, pic, 0.6 );\n    diffuseColor.rgb = c * pic;"),
 ("pkGloss = min( 1.0, pkNm.z / 0.45 ) * fade;","pkGloss = pkKind < - 0.5 ? 0.0 : min( 1.0, pkNm.z / 0.45 ) * fade;"),("=> 'park-4'","=> 'park-5'")])
ed('js/levels/park_builds.js',[("color: 0x1c9cf6, emissive: 0x06345c","color: 0x149ff2, emissive: 0x053c66"),("vec3( 0.42, 0.62, 0.9 ), vec3( 0.2, 0.46, 0.86 )","vec3( 0.42, 0.66, 0.92 ), vec3( 0.16, 0.5, 0.88 )")])
s=open(D+'tools/park/builds_club.py').read()
def r(a,b,all=False):
    global s
    assert a in s,a[:100]; assert all or s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
r("CREAMW = up(lin('f8e6c8'), 1.5)","CREAMW = up(lin('ffe2b4'), 2.1)"); r("SLT = tone('tiles', '8d8680')","SLT = tone('tiles', '8f8883', 1.9)"); r("REDB = up(lin('b56a50'), 1.35)","REDB = up(lin('b87258'), 1.5)"); r("CAPS = lin('d9cfba')","CAPS = up(lin('ddd0b8'), 1.25)")
r("PAVE = tone('paving', 'cfa384', 1.35)","PAVE = tone('paving', 'd2a27f', 1.45)")
r("lin('7f868c'), n=12); bar(S, v3(x, .28, z)","lin('62686c'), n=12); bar(S, v3(x, .28, z)")
# (no slits round the little windows)
r("((lo, hi, 0, 1.0), (lo, c - .4, 1.0, 2.14), (c + .4, hi, 1.0, 2.14))","((lo, hi, 0, 1.04), (lo, c - .36, 1.04, 2.14), (c + .36, hi, 1.04, 2.14), (c - .36, c + .36, 2.1, 2.14))"); r("((0, D, 0, 1.0), (0, .08, 1.0, 2.14), (D - .08, D, 1.0, 2.14), (0, D, 2.14, 2.6))","((0, D, 0, 1.04), (0, .12, 1.04, 2.14), (D - .12, D, 1.04, 2.14), (0, D, 2.1, 2.6))"); r("F.box(a, b, 1.72, 1.74, -.05, 0, 'plain', dim(WOOD, .4), faces='f')","F.quad(a, b, 1.68, 1.78, 0, 'plain', dim(WOOD, .4))")
r("(1, 1), (1,), 4, lin('2c2624'), sill=None, wt=SKYB)","(1, 1), (1,), 5, lin('2c2624'), sill=None, wt=SKYB)")
# notices show from across the pool too
r("        for l, r in ((a, m), (m, b)): clear(F, l + st, r - st * .6, y0 + br, y1 - tr, .05)\n        return","        for i, (l, r) in enumerate(((a, m), (m, b))): clear(F, l + st, r - st * .6, y0 + br, y1 - tr, .05); (F.quad((l + r) / 2 - .06, (l + r) / 2 + .16, 1.36, 1.68, .07, 'plain', (.93, .93, .9)) if i in note else None)\n        return")
r("(pairdoors(F, HW, 1.84, .03, 2.12) if far else None)","(pairdoors(F, HW, 1.84, .03, 2.12, (0, 1)) if far else None)")
# the way in at the south end: the trough and the two pots of grass
r("trough(b, 19.72, 14.55, 1.5, math.pi / 2, 3); grasspot(b, 19.7, 13.55, .4, k=1.0, seed=1); grasspot(b, 19.0, 14.75, .2, k=1.05, seed=2)","trough(b, 20.08, 14.2, 1.25, math.pi / 2, 3); grasspot(b, 20.0, 13.35, .42, k=1.0, seed=1); grasspot(b, 18.42, 14.5, .16, k=1.15, seed=2)"); r("lamp(b, x0 + (.45 if x0 < 19 else .55), .62, zc + .05, .92)","lamp(b, *((17.95, .62, 15.5) if x0 < 19 else (20.24, .62, 15.02)), .92)")
r("[bush(S, v3(x, y, z), r, seed=i + 40, n=2, squash=1.1, tint=tone('hedge', '7d9440')) for i, (x, y, z, r) in enumerate(((22.65, .75, .95 + 2.3, .42), (22.7, .7, 4.35, .4)))];","[strappy(S, v3(x, .42, z), k, i + 40) for i, (x, z, k) in enumerate(((22.65, 3.25, 1.0), (22.7, 4.35, .9)))];")
r("def sidelight(F, c, w, note=0):","""def strappy(S, c, k, seed):      # (a cabbage palm in a pot: long leaves arching out of the middle)
    rg = np.random.default_rng(seed)
    for i in range(46):
        a = i * 2.39996; e = .15 + 1.15 * (i / 46); o = v3(math.cos(a), 0, math.sin(a)); s = np.cross(o, UP) * .022; L = .62 * k * rg.uniform(.8, 1.15); d = nrm(o * math.sin(e) + UP * math.cos(e)); m = c + UP * .12 + d * L * .55; t = c + UP * .12 + d * L + o * .12 * e - UP * .1 * e; col = tone('hedge', '7f9a3c' if i % 3 else 'a9b24e', rg.uniform(.8, 1.2)); [S.poly(q[::g], 'hedge', [(0, 0)] * len(q), col, normals=[nrm(d + UP)] * len(q), n=nrm(np.cross(s, d)) * g, noao=True) for g in (1, -1) for q in ([c + UP * .1 - s, c + UP * .1 + s, m + s, m - s], [m - s, m + s, t])]
def sidelight(F, c, w, note=0):""")
# the pool: a pale edge, bluer tiles; the wall by the lawn stands higher outside
r("ST = lin('e6e4de')","ST = tone('kerb', 'f3f0e8', 1.35)"); r("t = [(.4, .74, 1.0)] * 4","t = [(.22, .72, 1.0)] * 4"); r("sh = lambda y: (.62 + .2 * y, .86 + .1 * y, 1.0)","sh = lambda y: (.5 + .2 * y, .84 + .1 * y, 1.0)"); r("'plain', [(0, 0)] * 4, lin('3f93dc'), OWN, n=UP, noao=True)","'plain', [(0, 0)] * 4, up(lin('5cbdf2'), 1.25), OWN, n=UP, noao=True)")
r("for a, q in zip(SW, SW[1:]): poolwall(b, a, q, top=1.45)","for a, q in zip(SW, SW[1:]): poolwall(b, a, q, h=.68, top=1.55)")
# trees
r("tone('hedge', ('6d8f3e', '5d7a34', '7f9c45')[kind], 1.15); lo = .09","tone('hedge', ('62803c', '4f6b33', '6c8a40')[kind], .95); lo = .035"); r("n = int((h * r * 2.2 + 26) if S.far else h * r * 17); size = (1.5 if S.far else .62) * (.75 + r * .2)","n = int((h * r * 3.6 + 34) if S.far else h * r * 17); size = (1.05 if S.far else .62) * (.75 + r * .2)")
r("(65.5, -18.0, 16.4, 2.35, .55, 0), (64.7, -15.7, 12.6, 1.5, .55, 1)","(65.5, -18.0, 16.4, 2.75, .55, 0), (64.7, -15.7, 12.6, 1.7, .55, 1)"); r("(63.4, -2.5, 13.2, 1.9, .62, 2), (63.5, -.6, 11.6, 1.75, .58, 0)","(63.4, -2.5, 13.2, 2.35, .62, 2), (63.5, -.4, 11.6, 2.1, .58, 0)"); r("(63.6, 4.3, 10.9, 2.05, .52, 0)","(63.6, 4.3, 10.9, 2.35, .52, 0)")
r("q = [(76.3, -9.0),","q = [(76.8, -20.0), (76.4, -10.0),")
r("m = int(r * (30 if S.far else 85))","m = int(r * (62 if S.far else 120))"); r("w = rg.uniform(.22, .42) * (1.5 if S.far else .8)","w = rg.uniform(.1, .2) * (1.5 if S.far else .75)"); r("P = [p + UP * y1 - s_ * w * .45, p + UP * y1 + s_ * w * .45,","P = [p + UP * y1 - s_ * w * .2, p + UP * y1 + s_ * w * .2,")
r("bar(S, p, q, w, 'timber' if k < 2 else 'plain'","bar(S, p, q, w, 'timber' if k < 2 else 'plain'"); r("n=5 if k == 0 else 3, r1=w * .68)","n=5 if k == 0 else 3, r1=w * .6)"); r("range(3 if S.far else 4): e = nrm","range(7): e = nrm"); r("* (.035 if S.far else .014); m = L * rg.uniform(.7, 1.3)","* (.03 if S.far else .012); m = L * rg.uniform(.8, 1.7)"); r("w * .6, k + 1)","w * .52, k + 1)"); r("h * .27, .2 + h * .008, 0)","h * .27, .16 + h * .007, 0)")
r("baretree(b, -14.6, -12.4, 8.0, 3.2, 12, (.62, .6, .55)); return shift(b, -7, -18.5)","leafy(b, -14.8, -12.6, 3.0, 8.0, tone('hedge', 'aeb096', 1.1), 12, 420, .8, fat=.5); leafy(b, 7.2, -18.6, 1.5, 7.4, tone('hedge', '465a30'), 13, 200, .8, fat=.5); return shift(b, -4, -17.5)")
r("b = Build('northtrees', far, [], CO, RY); willow(b, 43.5, -53.0, 12.6, 7.4, 21, tone('lawn', '7f9e3a', 1.2))","b = Build('northtrees', far, [], CO, RY); willow(b, 42.0, -53.0, 14.6, 9.0, 21, tone('lawn', '93a63c', 1.25))")
r("willow(b, *q, i + 2, tone('lawn', t, 1.25))","willow(b, *q, i + 2, tone('lawn', t, 1.35))"); r("5.3, 'd0b848')","5.3, 'd8b540')"); r("5.4, 'b9a24a')","5.4, 'c4a548')")
a=s.index("def twiggy("); e=s.index("def poplars(far)")
s=s[:a]+'''def twiggy(b, x, z, r, h, tints, seed, n):
    """a thin shrub you can see through: whippy stems with small leaves along them"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z)
    if S.far: return
    for i in range(9):
        a = i * 2.4 + rg.uniform(-.3, .3); o = v3(math.cos(a), 0, math.sin(a)); m = r * rg.uniform(.3, 1); H = h * rg.uniform(.72, 1.05); P = [c + o * m * t ** 1.4 + UP * H * t for t in (0, .3, .6, 1)]; [_bar(S, p, q, .006, 'plain', lin('4c3e32'), n=3, r1=.004) for p, q in zip(P, P[1:])]
        for j in range(n): t = rg.uniform(.1, 1); p = c + o * m * t ** 1.4 + UP * H * t; d = nrm(v3(*rg.uniform(-1, 1, 3)) + UP * .3); s_ = nrm(np.cross(d, v3(*rg.uniform(-1, 1, 3)))); L = rg.uniform(.05, .085); tuft(S, p + d * rg.uniform(.02, .16), d, s_, L, L * .42, dim(tints[int(rg.integers(len(tints)))], rg.uniform(.75, 1.2)), 0, nrm(d * .3 + UP), 'plain', True)
'''+s[e:]
r("twiggy(b, 62.75, -8.15, .75, 3.2, tone('hedge', 'c3c93e', 1.5), 61, 60); twiggy(b, 62.95, -6.45, .6, 3.0, tone('hedge', '6d3a22', 1.2), 62, 30)","twiggy(b, 62.35, -8.35, .62, 3.4, [lin(q) for q in ('b9c232', '9dae2e', 'd3d25a', '7d9430')], 61, 62); twiggy(b, 62.4, -6.05, .55, 3.0, [lin(q) for q in ('5b3020', '6f3a22', '4a3a1e', '8a5a24')], 62, 24)")
open(D+'tools/park/builds_club.py','w').write(s)
