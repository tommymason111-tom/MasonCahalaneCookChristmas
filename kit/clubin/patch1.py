import re
f='clubin_parts.py'; s=open(f).read()
def R(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:90],s.count(a)); s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# floors face up
R("S.sheet((xp - .5, FLOOR, b), (0, 0, -1), (1, 0, 0), b - a, X1 - xp + .5, 46 * q)","S.sheet((xp - .5, FLOOR, a), (0, 0, 1), (1, 0, 0), b - a, X1 - xp + .5, 46 * q)")
R("S.sheet((xw, FLOOR, zs), (0, 0, -1), (1, 0, 0), zs - ZA, xp - .5 - xw, 22 * q); S.sheet((X1, FLOOR, P['z1']), (0, 0, -1), (1, 0, 0), P['z1'] - P['z0'], X2 - X1, 30 * q)","S.sheet((xw, FLOOR, ZA), (0, 0, 1), (1, 0, 0), zs - ZA, xp - .5 - xw, 22 * q); S.sheet((X1, FLOOR, P['z0']), (0, 0, 1), (1, 0, 0), P['z1'] - P['z0'], X2 - X1, 30 * q)")
# ceiling and joists
R("(zz if far else sorted(zz + js))], flip=False)","(zz if far else sorted(zz + js))], face=(0, -1, 0))")
R("for y in (JOIST, CEIL)], flip=dz > 0)","for y in (JOIST, CEIL)], face=(0, 0, dz))")
R("for d in (-.036, .036)], flip=False)","for d in (-.036, .036)], face=(0, -1, 0))")
# the beam
R("h.grid(np.transpose(P, (1, 0, 2)), flip=False)","h.grid(np.transpose(P, (1, 0, 2)), face=(0, -.6, 1))")
R("h.grid(G, flip=True)\n    w = 4.32","h.grid(G, face=(0, -1, 0))\n    w = 4.8")
R("h.grid([[(u, LOW, -w - d) for u in xs] for d in (0, .115)], flip=True)","h.grid([[(u, LOW, -w - d) for u in xs] for d in (0, .115)], face=(0, -1, 0))")
R("h.grid([[(u, *c[i]) for u in xs] for i in (0, 1)], flip=True); h.grid([[(u, *c[i]) for u in xs] for i in (1, 2)], flip=True); h.grid([[(u, *c[i]) for u in xs] for i in (2, 3)], flip=True)","h.grid([[(u, *c[i]) for u in xs] for i in (0, 1)], face=(0, 0, 1)); h.grid([[(u, *c[i]) for u in xs] for i in (1, 2)], face=(0, -1, 0)); h.grid([[(u, *c[i]) for u in xs] for i in (2, 3)], face=(0, 0, -1))")
R("    h.wear('plaster', WHITE, .05, m=2)      # (a white boxed beam","""    # (just behind the beam, the old ceiling: a rough white timber along the bar on short stubs, dark behind them)
    h.wear('plaster', (232, 224, 210), .05, m=1.4); h.box(U3, LOW - .02, -4.50, UN, LOW + .06, -4.70, .012, 'x', seg=1 if h.far else 1)
    if not h.far:
        for i, u in enumerate(np.arange(U3 + .3, UN, .62)): h.box(u, LOW + .01 + .01 * (i % 3), -4.24, u + .09 + .03 * (i % 2), LOW + .09, -4.52, .006); h.bar((u + .3, LOW + .09, -4.72), (u + .36, LOW + .02, -5.05), .07, .05, (0, 1, 0)) if i % 3 == 0 else None
    h.wear('plaster', WHITE, .05, m=2)      # (a white boxed beam""")
# counters
R("cladding(h, 1.15, 1.70, 3.57, 4.3); cladding(h, 4.12, 4.80, 3.57, 4.3)","cladding(h, .98, 1.565, 3.45, 4.3); cladding(h, 3.985, 4.62, 3.45, 4.3)")
R("for u in (1.23, 1.62, 4.22, 4.70): bracket(h, u, 3.57, 0)","for u in (1.06, 1.49, 4.08, 4.54): bracket(h, u, 3.45, 0, .1)")
R("for u, s in ((1.70, 1), (4.12, -1), (1.15, -1), (4.80, 1)): bracket(h, u, 3.68, s * math.pi / 2, .22)","for u, s in ((1.565, 1), (3.985, -1), (.98, -1), (4.62, 1)): bracket(h, u, 3.56, s * math.pi / 2, .22)")
R("h.box(1.71, y - .065, -w + .02, 4.11, y, -w - .02, .004, 'x')","h.box(1.575, y - .05, -w + .02, 3.975, y, -w - .02, .004, 'x')")
R("h.box(u - .033, FLOOR, -w + .033, u + .033, y - .02, -w - .033, .006, 'y'); h.box(u - .075, y - .065, -w + .036, u + .075, y - .03, -w - .036, .004, 'x')","h.box(u - .024, FLOOR, -w + .024, u + .024, y - .02, -w - .024, .005, 'y'); h.box(u - .052, y - .085, -w + .03, u + .052, y - .05, -w - .03, .004, 'x')")
R("with h.at(4.106, .335, -3.86","with h.at(3.974, .335, -3.66"); R("with h.at(4.0995, .335, -3.86","with h.at(3.9675, .335, -3.66")
# the back unit, as measured
R("posts = [(3.73, 4.0), (4.37, 4.43), (5.19, 5.30), (6.08, 6.31 - .02), (6.69, 6.79), (7.33, 7.42)]","posts = [(3.71, 3.93), (4.348, 4.43), (5.197, 5.29), (6.083, 6.243), (6.724, 6.782), (7.342, 7.435)]")
R("for u0 in (4.0, 6.29):","for u0, rw in ((3.93, .418), (6.243, .481)):")
R("cs = [(u0 + .065 + i * .112 + (j % 2) * .056, 1.46 + j * .097) for j in range(6) for i in range(3) if u0 + .065 + i * .112 + (j % 2) * .056 < u0 + .37]","cs = [(u0 + rw / 2 - .115 + i * .115 + (j % 2) * .0575, 1.5 + j * .097) for j in range(5) for i in range(3 - j % 2)]")
R("sq(u0, CT, u0 + .4, T - .11)","sq(u0, CT, u0 + rw, T - .11)")
R("enumerate(((4.43, 5.19), (5.30, 6.08), (6.79, 7.33))):\n        lab","enumerate(((4.43, 5.197), (5.29, 6.083), (6.782, 7.342))):\n        lab")
R("for y0, y1 in ((CT, 1.44), (1.46, 1.8), (1.82, T - .11)):","for y0, y1 in ((CT, 1.43), (1.45, 1.79), (1.81, T - .11)):")
R("for y in (1.45, 1.81): h.box(a, y - .012","for y in ((1.44, 1.80) if bay < 2 else (1.234, 1.529, 1.824)): h.box(a, y - .012")
R("for s, y in enumerate((1.822, 1.462, CT + .005)):","for s, y in enumerate((1.812, 1.452, CT + .002)):")
R("for y in (1.822, 1.462, CT + .005):\n                for i in range(5):","for y in (1.836, 1.541, 1.246, CT + .002):\n                for i in range(5):")
R("with h.at(3.865, 1.38, -w + .0015): h.label('nosmoke'","with h.at(3.80, 1.36, -w + .0015): h.label('nosmoke'")
R("with h.at(4.08, CT, -7.72, ry=.12)","with h.at(3.985, CT, -7.72, ry=.1)")
R("((3.32, 7.25, .32, .70, .40, 2.02), (5.05, 6.72, .5, .66, .39, 1.99))","((3.5, 7.3, .3, .82, .36, 2.05), (5.07, 6.72, .5, .70, .37, 1.99))")
# flags
R("wd, ht = .15, .285","wd, ht = .2, .3"); R("(u + .004, y - ht, -w + .004 * s + tw * .2)]","(u + lean, y - ht * .97, -w + .004 * s + tw * .2)]"); R("def string(a, b, y0, y1, flags, sag, w=4.2):","def string(a, b, y0, y1, flags, sag, w=4.2):\n        # (flags: where, which, how far its point hangs to one side)")
R("for u, k in flags:","for u, k, lean in flags:")
R("string(1.68, 4.34, 2.15, 2.18, [(2.17, 2), (2.72, 0), (3.22, 1), (3.71, 3), (4.13, 2)], .02); string(4.77, 7.4, 2.16, 2.15, [(4.86, 3), (5.25, 2), (5.61, 0), (6.1, 1), (6.57, 3)], .045)","string(1.68, 4.34, 2.15, 2.175, [(2.292, 2, -.043), (2.757, 0, .041), (3.192, 1, 0), (3.633, 3, .068), (4.1, 2, .02)], .02); string(4.77, 7.45, 2.15, 2.15, [(5.41, 3, .087), (5.834, 2, .017), (6.19, 0, -.06), (6.655, 1, -.04), (7.085, 3, .077)], .03)")
# tables: a mottled olive top like old zinc in a dark raised wooden frame
i=s.index("def table(h, side=.7):"); j=s.index("def highchair(h):")
s=s[:i]+'''def table(h, side=.72):
    """a square bistro table: a mottled olive top, like old metal, let into a dark wooden frame that stands a little proud of it; a black cast-iron foot"""
    s, e, y, t = side / 2, .017, .75, .044; h.wear('leather', (152, 142, 104), .8, m=1.1)
    h.sheet((-s + e, y - .004, s - e), (1, 0, 0), (0, 0, -1), side - 2 * e, side - 2 * e, 26 if h.far else 90)
    h.wear('wood', (118, 82, 54), .6, m=.6)
    for i in range(4):
        with h.at(ry=i * math.pi / 2): p = [(-t, 0), (-.012, 0), (-.003, .0035), (0, .012), (0, e), (-.004, e + .0025)]; n = [(0, 1), (.25, 1), (.75, .75), (1, .2), (1, 0), (1, 0)]; h.add([(x * (s - d), y + a, s - d) for a, d in p for x in (-1, 1)], [(0, b, a) for b, a in n for _ in (0, 1)], [((x * s) / .6, q * .02 + i * .27) for q in range(6) for x in (-1, 1)], [v for q in range(5) for k in [q * 2] for v in ((k, k + 1, k + 3), (k, k + 3, k + 2))])
    h.wear('wood', (60, 46, 34), .1); h.quad((-s, y - t, -s), (s, y - t, -s), (s, y - t, s), (-s, y - t, s), n=(0, -1, 0)); h.wear('plaster', (26, 26, 28), .42)
    if h.far: h.box(-.03, .06, -.03, .03, .71, .03); h.box(-.22, .02, -.03, .22, .06, .03); h.box(-.03, .02, -.22, .03, .06, .22); return
    h.lathe([(.05, .03), (.062, .07), (.05, .11), (.034, .13), (.046, .15), (.046, .165), (.031, .185), (.029, .4), (.044, .415), (.044, .435), (.03, .45), (.028, .62), (.05, .655), (.036, .67), (.12, .7), (.12, .706)], 10)
    for i in range(4):
        with h.at(ry=math.pi / 4 + i * math.pi / 2): h.sweep(smooth([(0, .1, .03), (0, .115, .12), (0, .07, .2), (0, .03, .27), (0, .022, .31)], 2), [(x * .5, y) for x, y in rounded(.07, .05, .012, 1)], k=[1.25, 1.2, 1.1, 1, .85, .75, .66, .62, .7]); h.box(-.018, 0, .285, .018, .02, .325)
'''+s[j:]
# the stool: a wide back, its corners rounded, swept down at the sides to the seat
i=s.index("def stool(h):"); j=s.index("    h.wear('plaster', (30, 30, 34), .3)\n    for sx in (-1, 1):",i)
s=s[:i]+'''def stool(h):
    """a bar stool: one shell of tan leather, its back wide and nearly upright with rounded corners, its sides swept down to the front of the seat, on four black legs with gold tips and a gold rail; its front towards +z"""
    far = h.far; n = 14 if far else 32; h.wear('leather', TAN, .3, m=.5); g = lambda c, e: math.copysign(abs(c) ** e, c); ph = [math.pi * g(t, .92) for t in np.linspace(-1, 1, n + 1)]; ez = lambda t: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, t)))
    def rim(f): b = -math.cos(f); return .748 + .312 * ez((b - .02) / .66) ** 1.25
    def ring(y, f, inn):      # (how it's shaped across at each height)
        t = max(0, (y - .68) / .38); hw = .238 - .02 * t - inn; back = .205 + .055 * t - inn; fr = .222 - inn; return (hw * g(math.sin(f), .56), y, (-back if math.cos(f) < 0 else fr) * abs(g(math.cos(f), .56)))
    G = [[ring(y, f, i) for f in ph] for y, i in ((.652, .06), (.658, .025), (.676, .006), (.7, 0))]
    for q in ((.35, .7, .95, 1) if not far else (1,)): G.append([ring(.7 + (rim(f) - .7) * q, f, 0 if q < 1 else .006) for f in ph])
    G.append([(lambda p: (p[0], p[1] + .005, p[2]))(ring(rim(f), f, .02)) for f in ph])
    for q in ((.95, .7, .35) if not far else (.6,)): G.append([ring(.735 + (rim(f) - .735) * q, f, .036 + .004 * (q < .9)) for f in ph])
    G.append([(lambda p: (p[0], .747, p[2]))(ring(.74, f, .06)) for f in ph]); G.append([(math.sin(f) * .1, .757, math.cos(f) * .09) for f in ph]); G.append([(0, .76, 0)] * (n + 1)); h.grid(G); h.grid([[(p[0] * k, .652, p[2] * k) for p in G[0]] for k in (1, .01)], face=(0, -1, 0))
'''+s[j:]
R("a, b = v3(sx * .135, .66, sz * .13), v3(sx * .2, 0, sz * .2)","a, b = v3(sx * .155, .66, sz * .145), v3(sx * .212, 0, sz * .205)"); R("q = .173; y = .27","q = .187; y = .27")
# chairs: a darker wood, wider straps that carry on past the seat to the posts
R("(124, 82, 50), (52, 72, 124), (186, 108, 54)", "(112, 68, 38), (44, 64, 118), (190, 106, 50)")
R("(-s * .204, .455, -.2)], 2); h.sweep(p, [(.0025, .0145), (-.0025, .0145), (-.0025, -.0145), (.0025, -.0145)]","(-s * .2, .44, -.216)], 2); h.sweep(p, [(.0025, .0165), (-.0025, .0165), (-.0025, -.0165), (.0025, -.0165)]")
# the high chairs, taller
R("y = i * .175; c =","y = i * .19; c ="); R("(sx * .165, .755, sz * .16)","(sx * .165, .80, sz * .16)"); R("((.16, .03), (.36, .035), (.55, .035), (.735, .045))","((.17, .03), (.38, .035), (.585, .035), (.78, .045))"); R("k = q / .755;","k = q / .8;"); R("[(0, .6, -.185), (0, .78, -.195), (0, .84, -.197)]","[(0, .6, -.185), (0, .82, -.195), (0, .885, -.197)]")
R("with h.at(4.62, FLOOR, -3.13, ry=.32): highchair(h)\n    h.solid(4.62, -3.13, .5, .5, .95)","with h.at(4.12, FLOOR, -2.98, ry=.32): highchair(h)\n    h.solid(4.12, -2.98, .5, .5, 1.05)")
# where the tables and chairs are
i=s.index("    E, F = math.pi / 2, -math.pi / 2; pairs"); j=s.index("    for k in range(5):\n        u = -4.95")
s=s[:i]+'''    E, F = math.pi / 2, -math.pi / 2; pairs = [(1.075, .985, 'north'), (3.22, .95, 'north'), (4.93, 1.0, 'north'), (6.85, 1.0, 'north')]
    for u, w, g in pairs: tab(u, w, g); tab(u, w + .722, g)
    for u, w, r in ((.77, 1.53, E), (1.52, 1.62, F), (1.585, 1.04, -1.36), (2.66, 1.65, 1.92), (2.745, 1.15, 1.96), (3.46, 1.55, -1.32), (3.5, .98, F), (4.45, 1.68, 1.66), (4.42, 1.05, E), (5.4, 1.9, -1.4), (5.36, 1.08, F), (6.3, 1.75, E), (6.32, 1.05, E), (7.4, 1.75, F), (7.42, 1.05, F), (7.73, 4.76, E), (7.73, 4.28, E)): sit(u, w, r, 'north', w < 4)
'''+s[j:]
R("tab(8.1, 4.55, 'north'); tab(8.1, 5.252, 'north')","") if "tab(8.1, 4.55, 'north')" in s else None
R("w < 4)\n    for k in range(5):","w < 4)\n    tab(8.1, 4.55, 'north'); tab(8.1, 5.272, 'north')\n    for k in range(5):")
R("tab(u, 1.07, 'south'); tab(u, 1.772, 'south')","tab(u, 1.07, 'south'); tab(u, 1.792, 'south')")
R("h.solid(u, -w, .7, .7, .73 + FLOOR, y0=.68)","h.solid(u, -w, .72, .72, .75 + FLOOR, y0=.7)")
# screens shine less
R("h.wear('plaster', (5, 5, 7), .86); h.quad((-w / 2 + .012","h.wear('plaster', (4, 4, 6), .34); h.quad((-w / 2 + .012")
# lamps: clear amber glass, lit from within
R("h.wear('plaster', (255, 196, 116), .62, GLOW); h.lathe([(.001, -.392), (.012, -.389), (.03, -.374), (.043, -.345), (.049, -.305), (.05, -.265), (.048, -.235)], n)","h.lathe([(.001, -.392), (.012, -.389), (.03, -.374), (.043, -.345), (.05, -.305), (.052, -.265), (.05, -.235)], n) if 0 else lit(h, n)")
R("def pendant(h):",'''def lit(h, n):
    """the lamp's bulb: clear amber glass, white-hot in the middle and fading up to the shade"""
    p = [(.001, -.396), (.013, -.393), (.031, -.378), (.045, -.348), (.0525, -.308), (.055, -.268), (.053, -.232)]; hot = [(1, .74, .4), (1, .8, .5), (1, .95, .8), (1, 1, .95), (1, .93, .72), (.75, .5, .26), (.38, .22, .1)]
    from clubin_kit import LAYERS; h.wear('plaster', (255, 255, 255), .62, GLOW); n0 = len(h.B); h.lathe(p, n, crease=200); b = h.B[n0]; b['C'][:, :3] = np.repeat(np.array(hot), n + 1, 0)
def pendant(h):''')
open(f,'w').write(s)
f='clubin.py'; s=open(f).read()
s=s.replace("((4.43, 5.19), (5.30, 6.08), (6.79, 7.33))","((4.43, 5.197), (5.29, 6.083), (6.782, 7.342))").replace("((4.43, 5.19, 7), (5.30, 6.08, 7), (6.79, 7.33, 4))","((4.43, 5.197, 7), (5.29, 6.083, 7), (6.782, 7.342, 4))").replace("for y in (1.79, 1.43): o = light","for y in (1.78, 1.42): o = light").replace("pt(4.08, 1.32, 7.5","pt(3.985, 1.32, 7.5")
open(f,'w').write(s)
