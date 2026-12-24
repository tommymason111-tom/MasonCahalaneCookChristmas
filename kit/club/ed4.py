D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
def ed(p,R):
    t=open(D+p).read()
    for a,b in R:
        assert t.count(a)>=1,(p,a[:100]); t=t.replace(a,b)
    open(D+p,'w').write(t)
ed('tools/parkmap/make.py',[("'cars': 'tarmac',","'cars': 'b:tarmac:2.3',"),("'cars': 1.9,","'cars': 1.0,"),("        if not n.startswith('c:'): return LAY['plain']\n        LAY[n] = (len(LNAMES), 1)","        if n[:2] not in ('c:', 'b:'): return LAY['plain']\n        LAY[n] = (len(LNAMES), 1 if n[0] == 'c' else LAY[n.split(':')[1]][1])"),
 ("'c:rrggbb')\n","'c:rrggbb'; or a paler one of these: 'b:tarmac:2.3')\n"),("'pool', 'poolside') if k in M_]","'pool', 'poolside', 'terrace') if k in M_]")])
ed('tools/parkmap/far.py',[("('cars', 'tarmac', 1.9,","('cars', 'b:tarmac:2.3', 1.0,"),("('poolside', 'lawn', 1.0),","('poolside', 'c:4d9f4a', 1.0), ('terrace', 'c:c0957a', 1.0),"),("'poolside': -0.04,","'poolside': -0.04, 'terrace': -0.04,")])
ed('js/levels/park.js',[("toArray() } : PM.LAYERS[n]","toArray() } : n.startsWith('b:') ? { ...(PM.LAYERS[n.split(':')[1]] || PLAIN), col: [1, 1, 1].map(() => n.split(':')[2] / 4), pale: 8 } : PM.LAYERS[n]"),("lp[q * 4] = l.index; }\n    const g","lp[q * 4] = l.index; lp[q * 4 + 1] = l.pale || 0; }\n    const g"),("lp[q * 4] = l.index; uv[q * 2] = (up","lp[q * 4] = l.index; lp[q * 4 + 1] = l.pale || 0; uv[q * 2] = (up")])
s=open(D+'tools/park/builds_club.py').read()
def r(a,b,all=False):
    global s
    assert a in s,a[:100]; assert all or s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
r("SLT = tone('tiles', '8f8883', 1.9)","SLT = tone('tiles', '8c8a83', 1.5)"); r("PAVE = tone('paving', 'd2a27f', 1.45)","PAVE = tone('paving', 'd0a68a', 1.6)"); r("BENCHW, BENCHT = more(lin('b06a38'), 1.25), tone('deck', '977465')","BENCHW, BENCHT = more(lin('a8653a'), 1.15), tone('deck', '866557')")
r("REDB = more(lin('b87258'), 1.5)","REDB = more(lin('b57662'), 1.5)"); r("OG, OR = lin('86a5a3')","OG, OR = more(lin('6fa3a9'), 1.25)")
r("trough(b, 20.08, 14.2, 1.25, math.pi / 2, 3); grasspot(b, 20.0, 13.35, .42, k=1.0, seed=1); grasspot(b, 18.42, 14.5, .16, k=1.15, seed=2)","trough(b, 20.17, 14.3, 1.15, math.pi / 2, 3, .32); grasspot(b, 20.12, 13.5, .4, k=.8, seed=1); grasspot(b, 18.2, 14.62, .06, k=1.0, seed=2)")
# leaves: soft lumps, no hard faces
r("U[id(p)] for p in t], tint, normals=N, tints=[sh((p[1] - y0) / h) for p in t])","U[id(p)] for p in t], tint, normals=N, noao=True, tints=[sh((p[1] - y0) / h) for p in t])")
r("L * rg.uniform(.22, .34), dim(tint, sun * rg.uniform(.75, 1.25))","L * rg.uniform(.17, .27), dim(tint, sun * rg.uniform(.86, 1.14))"); r("n = int((h * r * 3.6 + 34) if S.far else h * r * 17)","n = int((h * r * 4.6 + 34) if S.far else h * r * 18)")
a=s.index("def willow("); e=s.index("def baretree(")
s=s[:a]+'''def willow(b, x, z, h, r, seed, tint):
    """a weeping willow: a rounded crown, and its long yellow hair hanging down all over it"""
    S = b.S; rg = np.random.default_rng(seed); c = v3(x, 0, z); bar(S, c, c + UP * h * .55, .3, 'timber', (.42, .4, .38), n=6, r1=.2); b.solid(x, z, .7, .7, h); K = [(0, 0, 1.0, .62)] + [(math.cos(a) * .48, math.sin(a) * .48, rg.uniform(.8, .95), rg.uniform(.42, .54)) for a in np.arange(5) * 2 * math.pi / 5 + rg.random()]
    for i, (dx, dz, t, q) in enumerate(K): lump(S, (x + dx * r, 0, z + dz * r), q * r * .88, h * t * .52, dim(tint, .62), seed + i, 8 if S.far else 10, 4 if S.far else 6, h * t * .44, .55, .07, .55, lay='plain')
    m = int(r * (70 if S.far else 130))
    for i in range(m):      # (each a bough's worth of hair: out over the top of one of its domes, and down)
        dx, dz, t, q = K[i % 6]; a = rg.uniform(0, 6.283); k = math.sqrt(rg.random()); o = v3(math.cos(a), 0, math.sin(a)); top = h * t * (.97 - .3 * k ** 2.4); p = c + v3(dx, 0, dz) * r + o * q * r * (.16 + .72 * k); out = nrm(p - c + o * .5 + v3(1e-6, 0, 0)); w = rg.uniform(.1, .19) * (1.4 if S.far else .72); s_ = v3(-o[2], 0, o[0]); L = h * (rg.uniform(.14, .24) if k < .55 else rg.uniform(.26, .56)); y0 = max(.35, top - L); L = top - y0; e = o * q * r * (.3 if k < .55 else .2) * rg.uniform(.8, 1.2); T_ = dim(tint, rg.uniform(.74, 1.2) * (.7 + .4 * top / h)); nn = nrm(o + UP * (1.2 if k < .55 else .4))
        P = [p + UP * (top - .02 * h), p + e * .75 + UP * (top - L * .22) + s_ * w, p + e + UP * (top - L * .55) + s_ * w, p + e * 1.05 + UP * y0, p + e + UP * (top - L * .55) - s_ * w, p + e * .75 + UP * (top - L * .22) - s_ * w]; f = nrm(np.cross(P[2] - P[4], P[3] - P[0])); f = f if f @ (o + UP * .3) > 0 else -f; go = np.cross(P[1] - P[0], P[3] - P[0]) @ f > 0
        for sg in (1,) if S.far else (1, -1): S.poly(P if go == (sg > 0) else P[::-1], 'plain', [(0, 0)] * 6, T_ if sg > 0 else dim(T_, .7), normals=[nn] * 6, n=f * sg, noao=True)
'''+s[e:]
r("tone('lawn', t, 1.35)","more(lin(t), 1.1)"); r("tone('lawn', '93a63c', 1.25)","more(lin('8fa53e'), 1.1)"); r("'d8b540')","'d9b64a')"); r("'c4a548')","'c2a24c')")
r("def twiggy(","""def soft(b, x, z, r, h, col, seed, n, lo=.03, fat=.5, size=.5, tall=.8):
    \"\"\"a round shrub or a leafy tree in one plain colour: a dark lump with leafy sprigs all over\"\"\"
    S = b.S; rg = np.random.default_rng(seed); g = lump(S, (x, 0, z), r * .86, h * (.94 - lo), dim(col, .55), seed, 7 if S.far else 10, 5 if S.far else 8, h * lo, fat, .12, .5, lay='plain'); n = n // 3 if S.far else n; size *= 1.7 if S.far else 1
    for i in range(n): t = min(1, ((i + rg.random()) / n) ** .85); a = i * 2.39996 + rg.uniform(-.4, .4); o = v3(math.cos(a), 0, math.sin(a)); w = g(a, t) * rg.uniform(.92, 1.14); p = v3(x, 0, z) + o * w + UP * (h * lo + h * (.94 - lo) * t); d = nrm(o * rg.uniform(.2, .9) + UP * tall + v3(*rg.uniform(-.3, .3, 3))); s_ = nrm(np.cross(d, o + v3(*rg.uniform(-.4, .4, 3)))); L = size * rg.uniform(.7, 1.3); tuft(S, p, d, s_, L, L * rg.uniform(.2, .32), dim(col, (.62 + .5 * t) * rg.uniform(.8, 1.2)), 0, nrm(o + UP * .5), 'plain')
def twiggy(""")
r("leafy(b, -14.8, -12.6, 3.0, 8.0, tone('hedge', 'aeb096', 1.1), 12, 420, .8, fat=.5); leafy(b, 7.2, -18.6, 1.5, 7.4, tone('hedge', '465a30'), 13, 200, .8, fat=.5)","soft(b, -14.8, -12.6, 3.0, 8.0, lin('b3b49e'), 12, 520, size=.55); b.solid(-14.8, -12.6, .8, .8, 8); soft(b, 7.2, -18.6, 1.5, 7.4, lin('3a4a2a'), 13, 220); b.solid(7.2, -18.6, .8, .8, 7)")
r("leafy(b, 16.5, -55.5, 3.2, 4.4, tone('hedge', '5f7f36', 1.1), 70, 260, 1.2)","soft(b, 16.5, -55.5, 3.2, 4.4, lin('55752f'), 70, 300, size=.6); b.solid(16.5, -55.5, 1.2, 1.2, 4)")
r("leafy(b, 21.6, 18.0, 1.35, 2.75, tint=tone('hedge', '4f6a30'), seed=5, n=130, solid=.9)","soft(b, 21.6, 18.0, 1.35, 2.75, lin('4a6530'), 5, 260, size=.3); b.solid(21.6, 18.0, .9, .9, 2.7)")
r("L = rg.uniform(.05, .085); tuft","L = rg.uniform(.055, .1); tuft")
r("twiggy(b, 62.35, -8.35, .62, 3.4,","twiggy(b, 62.55, -8.05, .55, 3.4,"); r("61, 62); twiggy(b, 62.4, -6.05, .55, 3.0,","61, 105); twiggy(b, 62.85, -6.5, .4, 3.0,"); r("'8a5a24')], 62, 24)","'8a5a24')], 62, 34)")
open(D+'tools/park/builds_club.py','w').write(s)
p='js/levels/park_builds.js'; ed(p,[("color: 0x149ff2, emissive: 0x053c66","color: 0x12a8ee, emissive: 0x0a5a86")])
