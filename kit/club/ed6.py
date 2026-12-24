D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
s=open(D+'tools/park/builds_club.py').read()
def r(a,b,all=False):
    global s
    assert a in s,a[:100]; assert all or s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
# felt: sheets laid along the building, each its own age, streaked along its length
r("nx, nz = max(2, round((a1 - a0) / (.9 if far else .5))), max(3, round((c1 - c0) / (1.0 if far else .55)))","nx, nz = max(2, round((a1 - a0) / (.8 if far else .34))), max(3, round((c1 - c0) / (1.8 if far else .85)))")
i=s.index("        ph = rg.uniform(0, 6, 3); lane"); j=s.index("        C = [[col(i, j)")
s=s[:i]+"""        ph = rg.uniform(0, 6, nx + 1); age = rg.uniform(0, 1, nx + 1); P0, P1 = rg.uniform(0, 6, 2)      # (it weathers in long streaks, sheet by sheet)
        def col(i, j): x, z = a0 + (a1 - a0) * i / nx, c0 + (c1 - c0) * j / nz; slow = math.sin(x * .42 + P0) * math.sin(z * .5 + P1 + x * .2); w = min(1, max(0, -.05 + .75 * age[i] * (.6 + .4 * math.sin(z * .7 + ph[i])) + .5 * slow + rg.uniform(-.07, .07))); d = min(1, max(0, .9 * age[nx - i] * math.sin(z * .45 + ph[nx - i]) - .35 * slow)); q = base * (1 - w) + worn * w; return tuple(q * (1 - d * .7) + stain * d * .7)
"""+s[j:]
r("(lin('454d60'), lin('aab4c6'), lin('4a3d3c'))","(lin('484a54'), lin('a8adb9'), lin('45352f'))"); r("BR = (lin('6e5850'), lin('93827a'), lin('7f4c3a'))","BR = (lin('6b554b'), lin('917f74'), lin('74473a'))")
r("(lin('96939d'), lin('c6c7cf'), lin('70686b')), .2, lin('332e2b'))","(lin('96939d'), lin('c6c7cf'), lin('70686b')), .2, lin('332e2b')); felt(-2.3, XB - .13, zn - .1, -8.06, 2.79, BR, .18, lin('2e2622'), 0)")
r("(.3, .25, .235)","(.2, .165, .155)",True); r("flatwall(q4, 6.9, 2.65, 'render', dim(SKYB, .9)); q5 = Nf(S, -14.5, 8.9); flatwall(q5, 11.2, 2.65, 'render', SKYB)","flatwall(q4, 6.9, 2.65, 'timber', (.2, .165, .155)); q5 = Nf(S, -14.5, 8.9); flatwall(q5, 11.2, 2.65, 'timber', (.24, .2, .185))")
r("'upvc', lin('d6cfc2'), faces='flrtb'); c = K.p","'upvc', lin('e2e1dc'), faces='flrtb'); c = K.p")
r("if far: K.at(0, .02).quad(u - w * .14 - r, u - w * .14 + r, y + h * .5 - r, y + h * .5 + r, .42, 'plain', lin('6a6d70')); return","if far: [S.poly([c + K.n * g + (K.U * math.cos(a) + UP * math.sin(a)) * r * f for a in np.arange(8) * math.pi / 4], 'plain', [(0, 0)] * 8, lin(t), n=K.n) for g, f, t in ((.01, 1.08, 'a9aaa8'), (.03, .9, '3c3e41'), (.05, .3, '8a8c8c'))]; return")
r("'plain', [(0, 0)] * 12, lin('55585b'), n=K.n)","'plain', [(0, 0)] * 12, lin('3c3e41'), n=K.n)")
r("3.35, .98, 1.2, lin('4a4340'))","3.35, .98, 1.2, lin('4a4340'), lin('c3cfd9'))")
r("REDB = tone('brick', 'a5634c')","REDB = tone('brick', '9e5f4a')")
r("trough(b, 20.17, 14.3, 1.15, math.pi / 2, 3, .32); grasspot(b, 20.12, 13.5, .4, k=.8, seed=1); grasspot(b, 18.2, 14.62, .06, k=1.0, seed=2)","trough(b, 20.1, 14.6, 1.1, math.pi / 2, 3, .33); grasspot(b, 19.95, 13.85, .3, k=.75, seed=1); grasspot(b, 18.35, 14.5, .06, k=1.0, seed=2)")
r("(20.24, .62, 15.02)), .92)","(20.16, .62, 14.92)), .92)")
r("'tiles', [(0, 0), (W * .765 / m, 0), (W * .383 / m, 2.4 / m)], OR, n=nn)","'render', [(0, 0), (W * .765 / m, 0), (W * .383 / m, 2.4 / m)], dim(OR, 1 + .08 * (i % 3)), n=nn); bar(S, e(a, W, E - .08), e(0, 0, 3.14), .03, 'plain', lin('8d837a') if i in (1, 6) else dim(OR, .8), n=3)")
r("OG, OR = lin('6b9da4'), tone('tiles', '5c4d45')","OG, OR = lin('6b9da4'), lin('5a4c45')")
r("    ground(S, MATTING, .012,","    ground(S, list(Polygon(MATTING).buffer(.09, join_style=2).exterior.coords)[:-1], .012,"); r("dim(MAT, .78), n=UP)","dim(MAT, .93), n=UP)")
# whippy stems and rounder leaves
i=s.index("def twiggy("); j=s.index("def lawnside(")
s=s[:i]+'''def twiggy(b, x, z, r, h, tints, seed, n):
    """a thin shrub you can see through: whippy stems with small round leaves along them"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z)
    if S.far: return
    for i in range(9):
        a = i * 2.4 + rg.uniform(-.3, .3); o = v3(math.cos(a), 0, math.sin(a)); m = r * rg.uniform(.3, 1); H = h * rg.uniform(.72, 1.05); st = lambda t: c + o * m * t ** 1.4 + UP * H * t + v3(math.sin(t * 7 + i), 0, math.cos(t * 6 + i)) * .035; P = [st(t) for t in (0, .2, .4, .6, .8, 1)]; [_bar(S, p, q, .005 - .003 * k / 5, 'plain', lin('5a4a3a'), n=3, r1=.0045 - .003 * k / 5) for k, (p, q) in enumerate(zip(P, P[1:]))]
        for j in range(n):
            t = rg.uniform(.08, 1); d = nrm(v3(*rg.uniform(-1, 1, 3)) + UP * .3); s_ = nrm(np.cross(d, v3(*rg.uniform(-1, 1, 3)))); L = rg.uniform(.045, .085); p = st(t) + d * rg.uniform(.02, .17); w = L * .36; q = [p, p + d * L * .35 + s_ * w, p + d * L * .72 + s_ * w * .8, p + d * L, p + d * L * .72 - s_ * w * .8, p + d * L * .35 - s_ * w]; f = np.cross(d, s_) * -1; T_ = dim(tints[int(rg.integers(len(tints)))], rg.uniform(.75, 1.2)); nn = nrm(d * .3 + UP); f = nrm(np.cross(q[1] - q[0], q[3] - q[0]))
            S.poly(q, 'plain', [(0, 0)] * 6, T_, normals=[nn] * 6, n=f, noao=True); S.poly(q[::-1], 'plain', [(0, 0)] * 6, dim(T_, .85), normals=[nn] * 6, n=-f, noao=True)
'''+s[j:]
r("61, 105); twiggy","61, 120); twiggy"); r("62, 34)","62, 42)"); r("twiggy(b, 62.55, -8.05, .55,","twiggy(b, 62.6, -7.98, .6,")
open(D+'tools/park/builds_club.py','w').write(s)
def ed(p,R):
    t=open(D+p).read()
    for a,b in R:
        assert t.count(a)>=1,(p,a[:100]); t=t.replace(a,b)
    open(D+p,'w').write(t)
ed('tools/park/builds_kit.py',[("def hang(S, A, i, c, up, w, h, tint=ANTH):","def hang(S, A, i, c, up, w, h, tint=ANTH, glass=None):"),("P(-w, h, .05)], lin('7f93a8'), METAL)","P(-w, h, .05)], glass or lin('7f93a8'), METAL)"),("d - .012)], lin('6d8096'), METAL)","d - .012)], glass or lin('6d8096'), METAL)")])
ed('tools/parkmap/club.py',[("L['building'] = L['building'].difference(gone).union(white)","L['building'] = L['building'].difference(gone.union(KEEP)).union(white)"),("L['terrace'] = ter; L['poolside'] = mat","L['terrace'] = ter; L['poolside'] = mat\n    slab = at(cl.SLAB).difference(mine); L['lawn'] = L['lawn'].difference(slab); L['slab'] = L['slab'].union(slab)")])
ed('js/levels/park_mat.js',[("outgoingLight = mix( inside, pkStreet( r ), f );","vec3 st = pkStreet( r ); st = mix( st, vec3( dot( st, vec3( 0.3, 0.55, 0.15 ) ) ) * vec3( 0.98, 0.95, 0.89 ), dark * 0.85 ); outgoingLight = mix( inside, st, f );")])
