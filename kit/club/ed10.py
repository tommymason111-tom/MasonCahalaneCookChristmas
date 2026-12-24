D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/club/'
def ed(p,L):
    s=open(D+p).read()
    for a,b in L: assert a in s,(p,a[:90]); s=s.replace(a,b)
    open(D+p,'w').write(s)
ed('tools/park/builds_weather.py',[
("ok = A > r.get('least', big)","ok = A > r.get('least', big) and ('only' not in r or r['only'](P, A))"),
("(y0 + .14, y0 + .4, y1 - .3)","(y0 + .14, y0 + .4, y1 - .42, y1 - .15)"),
("        o = len(Q.P); seen = {}; cnt = 0","        elif not up and hi > 4.5: YS = sorted({*YS, y1 - .42, y1 - .15})\n        o = len(Q.P); seen = {}; cnt = 0"),
("        h = a.y - a.y0\n        for u, y, L, w in runs","        h = a.y - a.y0; c = mul_(c, 1 - .6 * step_(4.5, 4.84, a.y)) if a.y1 > 4.5 else c      # (the drip line under a coping)\n        for u, y, L, w in runs") if "        h = a.y - a.y0\n        for u, y, L, w in runs" in open(D+'tools/park/builds_weather.py').read() else ("k * .75 * run); h = a.y - a.y0","k * .75 * run); h = a.y - a.y0; c = mul_(c, 1 - .6 * step_(4.5, 4.84, a.y)) if a.y1 > 4.5 else c      # (and the drip line under a coping)"),
("(.93 if k % 2 else 1.06) * (.9 + .2 * _h(k, 0, 91)) * (.74 + .5 *","(.96 if k % 2 else 1.04) * (.94 + .12 * _h(k, 0, 91)) * (.8 + .4 *"),
])
s=open(D+'tools/park/builds_club.py').read(); i=s.index("        def T(x, z, k):"); j=s.index("        def spot(x, z, k, dy",i); k_=s.index("        ns = max(1, round(c1 - c0))",j)
s=s[:i]+'''        def T(x, z, k):      # (each sheet its own age; long pale streaks where it's been walked on and dried out, brown where the water's stood; black dirt along every edge)
            q = mul_(base, .9 + .16 * _h(k, 1, sd)); u, v = (z, x) if down else (x, z); s = vn(u * 2.4 + 3, v * .17, sd) * .62 + vn(u * 5.1, v * .3, sd + 6) * .38; q = mix_(q, worn, .9 * step_(.5, .86, s) * (.45 + .55 * vn(v * .45, u * .8, sd + 2))); q = mul_(q, 1 - .5 * step_(.55, .9, vn(u * 3.3 + 11, v * .2, sd + 7)))
            q = mix_(q, stain, .75 * step_(.52, .76, fb(x * .24 + 9, z * .3, sd + 3))); q = mul_(q, .9 + .2 * vn(x * 1.1, z * 1.9, sd + 4)); e = min(x - a0, z - c0, c1 - z, a1 - x); return mix_(q, (.018, .017, .018), .88 * math.exp(-max(0, e) / .16)) if big else q
'''+s[k_:]
def r(a,b):
    global s
    assert a in s,a[:90]; s=s.replace(a,b)
r("fc=lin('4a4038'), over=.12, wet=.35):","fc=lin('4a4038'), over=.12, down=False):")
r("nx = max(2, round((a1 - a0) / (1.5 if far else .75))); m = 1 if far else 3","nx = max(2, round((a1 - a0) / ((1.5 if far else .8) if down else (.6 if far else .36)))); m = (2 if far else 3) if down else 1")
r("S.UV.append((x / 1.6, z / 1.6)); S.C.append(T(x, z, k))","S.UV.append((z / 1.6, x / 1.6) if down else (x / 1.6, z / 1.6)); S.C.append(T(x, z, k))")
r("for _ in range(int((a1 - a0) * (c1 - c0) / 24) + 1):","for _ in range(int((a1 - a0) * (c1 - c0) / 55) + 1):"); r("rg.uniform(.6, .85)); S.poly","rg.uniform(.7, .95)); S.poly")
r("for h in range(int((a1 - a0) * (c1 - c0) * wet / 9) + 1):","for h in range(6 if down else 0):"); r("rim = mix_(here, worn, .45); inn = mul_(here, .74)","rim = mix_(here, worn, .6); inn = mul_(here, .8)")
r("(lin('5d6c8c'), lin('b9c5dc'), lin('5d4c47')), .22, lin('1f1b1a'), .34)","(lin('50658f'), lin('b3c4e2'), lin('544a4d')), .22, lin('1a1716'), .34, True)"); r("BR = (lin('8f817b'), lin('bfb4b0'), lin('8a6050'))","BR = (lin('7b665b'), lin('c0b0a8'), lin('71503f'))"); r("(lin('8a7f7a'), lin('b0a7a2'), lin('6d5d55'))","(lin('74635a'), lin('b3a59c'), lin('5a483f'))")
r("lin('8b8487')), .2, lin('332e2b'))","lin('8b8487')), .2, lin('332e2b'), down=True)")
r("K.quad(0, D, 3.0, 4.98, 0, 'render', SKYW)","K.quad(0, D, 3.0, 4.98, 0, 'render', (.44, 3.0, 3.9))"); r("    C_ = SKYW; RT","    C_ = (.5, 2.3, 3.3); RT")
r("TM = tone('lawn', '55b95a'); [S.flat(list(q.exterior.coords)[:-1], .012, 'lawn', TM)","TM = lin('80cf72'); [S.flat(list(q.exterior.coords)[:-1], .012, 'render', TM)")
r("weather(S, {'lawn': dict(near=(1, 1), far=(2, 2), fn=matting(wy, RIM, Polygon(MATTING).exterior, 24), least=.02),","GRS = matting(wy, RIM, Polygon(MATTING).exterior, 24); weather(S, {'render': dict(near=(1, 1), far=(2, 2), fn=lambda a, c: GRS(a, c) if a.y < .05 else stones(a, c), least=.02, only=lambda P, A: P[:, 1].max() < .05 or A > 20),"); r(" 'render': dict(near=(.5, .5), far=(1.5, 1.5), fn=stones, least=.6),","")
r("mul_(lin('4fbdf0'), 2.3)","(.36, 1.62, 2.4)"); r("t = [(.22, .72, 1.0)] * 4","t = [(.12, .78, 1.0)] * 4")
r("dim(MAT, .55), n=UP)","dim(TM, .6), n=UP)")
open(D+'tools/park/builds_club.py','w').write(s)
ed('tools/park/clubland.py',[("('pk-sage', -25.0, -11.3, 1.95, 128)","('pk-sage', -25.0, -11.3, 1.9, 255)")])
ed('js/levels/park_builds.js',[("color: 0x1aa6ee, emissive: 0x0c74ae, transparent: true, opacity: 0.55","color: 0x14b0f6, emissive: 0x0a8ed2, transparent: true, opacity: 0.6")])
for p in ('tools/parkmap/make.py','tools/parkmap/far.py'): ed(p,[("t:tarmac:2.9:2.85:2.65","t:tarmac:1.9:1.88:1.95")])
