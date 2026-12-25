# PAUL'S BMW 630d M Sport Gran Turismo (G32, 2017 on), its outside, and its wheel. How it's made: autokit.py. The measurements: carspec.py
from autokit import *
from carspec import CARS, ROUND
SP = CARS['bmw']; AF, AR = SP['axle']; WR = SP['wheel_r']
BELT = ((-2.6, .90), (-1.7, .965), (-1.0, 1.010), (0, 1.056), (1.0, 1.098), (1.5, 1.135), (1.9, 1.155), (2.5, 1.16))      # (the bottom of the glass)
CREASE = ((-2.3, .775), (-1.6, .815), (-.8, .870), (0, .905), (1.0, .950), (1.7, .985), (2.4, 1.0)); LOW = ((-1.6, .355), (-.9, .385), (0, .425), (1.0, .475), (2.0, .56))      # (the line through the handles, and the one that climbs along the bottom of the doors)

def solid():
    belt = BELT; bw = ((-2.6, .82), (-1.7, .868), (-1.0, .878), (-.5, .884), (.5, .890), (1.2, .880), (1.9, .815), (2.5, .72))
    rail = ((-1.6, 1.16), (-.9, 1.31), (-.2, 1.425), (.1, 1.462), (.5, 1.478), (.9, 1.466), (1.2, 1.435), (1.5, 1.385), (1.8, 1.30), (2.4, 1.10)); rw = ((-1.6, .50), (-.9, .55), (-.2, .605), (.4, .648), (.9, .638), (1.3, .608), (1.8, .555), (2.4, .47)); b_, w_, r_, q_ = ns(belt), ns(bw), ns(rail), ns(rw); Y = np.linspace(-2.75, 2.75, 60); mid = np.c_[Y, (b_(Y) + np.maximum(r_(Y), b_(Y) + .10)) / 2]; midx = np.c_[Y, (w_(Y) + q_(Y)) / 2 + .020]
    W = lines([(.10, .80), (.19, .862), (.285, ((-1.2, .925), (0, .921), (1.0, .927)), .2), (LOW, ((-2.4, .925), (-1.2, .934), (0, .931), (1.0, .943), (2.4, .925)), ((-1.2, .2), (-.8, .9), (.9, .9), (1.4, .1))), (((-2.4, .60), (0, .66), (2.4, .74)), ((-2.4, .930), (-1.6, .940), (-.4, .936), (.6, .941), (1.45, .951), (2.4, .925)), 0),
        (CREASE, ((-2.4, .905), (-1.6, .925), (-.6, .931), (.5, .934), (1.45, .941), (2.4, .895)), ((-2.0, .3), (-1.2, .85), (1.2, .85), (1.75, .4), (2.05, 0))), (belt, bw, .35), (mid, midx), (rail[:-1] + ((2.05, 1.265), (2.4, 1.26)), rw)])      # (at the back the edge of the roof stays above the bottom of the glass: they mustn't cross)
    nose = ns((.05, -2.33), (.15, -2.425), (.24, -2.485), (.35, -2.523), (.48, -2.543), (.58, -2.545), (.67, -2.522), (.74, -2.488), (.80, -2.445), (.90, -2.36), (1.2, -2.0)); nb = ns((0, 0), (.15, .003), (.30, .015), (.45, .042), (.60, .098), (.72, .175), (.82, .275), (.90, .40), (1.0, .62))
    tail = ns((.05, 2.33), (.18, 2.42), (.30, 2.470), (.45, 2.497), (.60, 2.503), (.75, 2.487), (.90, 2.474), (1.02, 2.476), (1.12, 2.486), (1.3, 2.50)); tb = ns((0, 0), (.15, .003), (.30, .014), (.45, .038), (.60, .085), (.72, .150), (.82, .245), (.90, .37), (1.0, .60))
    hb = ns((-2.56, .742), (-2.42, .808), (-2.2, .872), (-1.9, .928), (-1.5, .982), (-1.075, 1.032), (-.6, 1.09)); roof = ns((-.9, 1.20), (-.45, 1.392), (-.215, 1.468), (.1, 1.522), (.45, 1.538), (.8, 1.525), (1.1, 1.497), (1.5, 1.42), (1.9, 1.30), (2.3, 1.14))
    def T(a, y):
        r = ridge(y); bon = hb(y) - .030 * (a / .75) ** 2.4 + .010 * np.exp(-((a - r) / .050) ** 2) * step(y, -2.5, -2.2) - 3 * step(y, -.3, .8)
        t = (y + 1.075 - .34 * a * a); scr = 1.045 + t * .492 + .020 * 4 * np.clip(t / .87, -.2, 1.1) * (1 - np.clip(t / .87, -.2, 1.1)); rf = roof(y) - np.maximum(roof(y) - r_(y), .02) * (a / q_(y)) ** 2.4; up = smin(scr, rf, .035)
        deck = ns((1.9, 1.090), (2.2, 1.106), (2.36, 1.112), (2.47, 1.128), (2.6, 1.15))(y) - .030 * (a / .75) ** 3 - 3 * (1 - step(y, 1.2, 2.0)); return smax(smax(bon, up, .012), deck, .05)
    kt = lambda a, y: .05 + .04 * step(y, -2.45, -2.0) - .04 * step(y, -1.15, -.75) + .05 * step(y, -.2, .5) - .05 * step(y, 1.9, 2.4)
    return Solid(W, lambda a, z: nose(z) + nb(a) * (1 + .25 * (z - .5)), lambda a, z: tail(z) - tb(a), T, .17, .15, kt)
ridge = ns((-2.5, .36), (-1.9, .47), (-1.1, .66), (-.5, .74))

def car(tex=1024, thin=1.):
    f = solid(); K = Auto('bmw', SP, f, (.965, 2.552, .55), tex); K.thin = thin; K.grime = (.18, .26); K.stuff.update(paint=('#0a1024', 1, 0, 1), lampblack=('#08090a', .8, 0, 1.3), drl=('#eef3f7', .9, 0, .8), brow=('#8f959b', .62, 1, 1), fin=('#c9ced3', .8, 0, 1), rlamp=('#7c090e', .9, 0, 1.5), brake=('#1246b4', .85, 0, .9), inlay=('#1b1c20', .55, 0, .8)); y0 = K.S2 + K.SL - K.SR; SY = lambda y: y + y0      # (y along the side -> s)
    Sd = lambda L: K.at('s', L); Fr = lambda L: K.at('f', L); Bk = lambda L: K.at('b', L)
    arch = lambda c, r, a0=-.6: np.array([(SY(c) + r * math.cos(t), WR + r * math.sin(t)) for t in np.linspace(a0, math.pi - a0, 40)])
    BS = ns((0, .705), (5.55, .705), (5.75, .700), (5.95, .672), (6.11, .635), (6.30, .612), (6.562, .606))      # (the step where the bootlid shuts down on to the back bumper)
    def flare(q):      # (the wings swell over the wheels)
        y = q[:, 0] - y0; h = 0
        for c, k in ((AF, .008), (AR, .012)): r = np.hypot(y - c, (q[:, 1] - WR)); h = h + k * np.exp(-((r - .40) / .12) ** 2)
        return h * step(q[:, 1], .2, .4)
    def bumper(q): return .034 * (1 - step(q[:, 1] - BS(q[:, 0]), -.016, .006)) * sm5(q[:, 0], 5.45, 5.9)
    def skirt(q): return .016 * step(q[:, 0], SY(-1.20), SY(-1.0)) * (1 - step(q[:, 0], SY(.80), SY(1.0))) * np.exp(-((q[:, 1] - .262) / .026) ** 2) - .010 * np.exp(-((q[:, 1] - .312) / .012) ** 2) * step(q[:, 0], SY(-1.05), SY(-.98)) * (1 - step(q[:, 0], SY(.90), SY(.97)))      # (the M skirt along the sills)
    K.press += [flare, bumper, skirt]; c_ = ns((4.90, 1.36), (5.02, 1.290), (5.15, 1.20), (5.30, 1.145), (5.5, 1.125), (6.6, 1.14)); K.ceil = lambda s_: np.where(s_ < 4.90, 9, c_(s_)); K.cut(SY(-1.03), SY(1.02))
    for L in (CREASE, LOW): Y = np.linspace(-1.9 if L is CREASE else -1.0, 1.75 if L is CREASE else 1.0, 24); g = np.c_[SY(Y), ns(L)(Y)]; K.guides['wall'] += [g + (0, .018), g - (0, .018)]
    Y = np.linspace(-2.0, 1.75, 40); K.guides['wall'] += [np.c_[SY(Y), ns(CREASE)(Y) * (1 - k) + ns(BELT)(Y) * k] for k in (.42, .74)]      # (and the shoulder between that line and the glass, where a side shows the sky)
    g = np.linspace(5.62, K.SM, 14); K.guides['wall'] += [np.c_[g, BS(g) + .008], np.c_[g, BS(g) - .018]]
    g = np.linspace(-2.36, -1.12, 14); K.guides['top'] += [np.c_[ridge(g) + o, g] for o in (-.05, 0, .05)]
    K.turns = [(0, 2.35, .022), (0, 2.35, .055), (4.80, 6.6, .014), (4.80, 6.6, .032)]; g = np.linspace(5.46, K.SM, 16); K.guides['wall'] += [np.c_[g, 0 * g + z] for z in (.76, .86, .93, .985)]; g = np.linspace(5.2, K.SM, 30); K.guides['wall'] += [np.c_[g, 0 * g + z] for z in (1.057, 1.074)]; WALL, TOP = K.skin(((0, .175), (.7, .175), (1.2, .19), (5, .19), (5.6, .24), (6.562, .27)))
    holes = []; W = WALL
    for c in (AF, AR): W = W.difference(Polygon(arch(c, .382)))
    # ---- shut lines
    pt = K.deco['wall']; door = [Sd([(-.925, 1.02), (-.955, .92), (-.985, .80), (-.985, .64), (-.965, .47), (-.938, .305)]), Sd([(.192, 1.09), (.150, 1.0), (.100, .915), (.070, .80), (.074, .61), (.085, .44), (.135, .318)]), Sd([(1.235, 1.14), (1.245, 1.04), (1.232, .96), (1.175, .87), (1.093, .734), (.993, .553), (.925, .42), (.872, .325)])]
    pt += [gap(curve(L, 6)) for L in door] + [gap(Sd([(y, .316) for y in np.linspace(-.938, .872, 9)]), .006)]; K.doors = door
    pt += [gap(np.c_[g, BS(g) - .004], .006) for g in [np.linspace(5.86, K.SM, 24)]] + [gap(np.concatenate([Sd([(1.765, .60), (1.80, .68), (1.95, .715), (2.10, .712)]), [(5.86, float(BS(5.86)))]]))]      # (the bootlid's bottom edge, on round to the back wheel)
    pt += [gap(curve(Bk([(.606, 1.125), (.648, 1.08), (.664, 1.03), (.660, .90), (.640, .82), (.596, .712)]), 5))]
    # ---- the windows down the side
    DLO = curve(Sd([(-.815, 1.026), (-.62, 1.138), (-.40, 1.271), (-.134, 1.387), (.111, 1.428), (.38, 1.441), (.651, 1.435), (.970, 1.400), (1.20, 1.356), (1.396, 1.305), (1.560, 1.243), (1.632, 1.200), (1.615, 1.176)]), 5); BEL = curve(Sd([(1.55, 1.166), (1.40, 1.147), (1.209, 1.131), (.929, 1.112), (.469, 1.091), (.202, 1.078), (-.225, 1.058), (-.555, 1.040)]), 4); DLO = Polygon(np.concatenate([DLO, BEL])).buffer(0).simplify(.0011); W = W.difference(DLO); K.DLO = DLO
    pt += [fill(DLO.buffer(.0175), '#060607', .95, 0)]; K.bead(np.array(DLO.buffer(-.001).exterior.coords)[:-1], 'black', [(-.0165, .0005), (-.012, .006), (.002, .005), (.004, -.010)], close=True, edge=.11, smooth=50)
    pt += [line(np.concatenate([BEL + (0, -.0065)]), .0045, '#a9adb1', .8, 1)]
    Bp = Polygon(Sd([(.097, 1.50), (.243, 1.50), (.262, 1.35), (.345, 1.05), (.188, 1.05), (.125, 1.35)])).intersection(DLO); Cp = Polygon(Sd([(.955, 1.45), (.975, 1.45), (1.205, 1.10), (1.183, 1.10)])).intersection(DLO); Mp = Polygon(Sd([(-.86, 1.0), (-.60, 1.0), (-.60, 1.045), (-.615, 1.16), (-.90, 1.16)])).intersection(DLO)
    for P_ in (Bp, Mp): K.sheet(P_, 'black', off=-.004, d=.2, deco=False, guide=False, edge=.1)
    K.sheet(Cp, 'rubber', off=-.004, d=.3, deco=False, guide=False, edge=.2)
    R_ = DLO.difference(unary_union([Bp, Cp, Mp])); ps = sorted(polys(R_), key=lambda g: g.centroid.x)
    for i, g in enumerate(ps): glass_hole(K, g, 'wall', '#101a1c' if i == 0 else '#040506', .30 if i == 0 else .84, off=-.007, d=.22, edge=.11)
    # ---- the front: two kidneys, two lamps, the M bumper
    kid = rounded(Fr([(.016, .738), (.30, .750), (.455, .738), (.468, .706), (.408, .582), (.362, .548), (.036, .540), (.016, .57)]), [.02, .05, .03, .03, .05, .03, .03, .03], 3); lamp = curve([(.512, .650), (.62, .630), (.80, .628), (.93, .643), (1.08, .692), (1.22, .760), (1.34, .822), (1.415, .862), (1.38, .874), (1.25, .868), (1.08, .842), (.90, .808), (.70, .776), (.56, .754), (.492, .736), (.494, .690)], 3, True)
    lamp = np.array(Polygon(lamp).simplify(.0008).exterior.coords)[:-1]; mid = rounded(Fr([(-.001, .425), (.455, .432), (.365, .288), (-.001, .284)]), [0, .03, .03, 0], 3); out_ = rounded([(.548, .470), (.95, .500), (1.10, .490), (1.115, .33), (1.00, .275), (.60, .275), (.500, .310)], [.02, .04, .03, .04, .03, .04, .03], 3)
    for G in (kid, lamp, mid, out_): W = W.difference(poly(G))
    # the kidneys
    K.lip(kid, 'black', -.004, -.055, k=.5, edge=.05); K.sheet(poly(kid).buffer(.002), 'dark', off=-.055, d=.3, edge=.1, deco=False, guide=False); K.bead(kid, 'satinchrome', [(-.004, -.002), (-.001, .009), (.010, .010), (.0145, .002), (.015, -.014)], close=True, edge=.09, smooth=45, k=1.2)
    x0, x1 = poly(kid).bounds[0], poly(kid).bounds[2]; pk = poly(kid).buffer(-.012)
    for x in np.linspace(x0 + .035, x1 - .045, 9):
        q = pk.intersection(LineString([(x, 0), (x, 2)])); z0, z1 = q.bounds[1], q.bounds[3]; K.bead([(x, z0), (x, (z0 + z1) / 2), (x, z1)], 'black', [(-.0050, -.050), (-.0050, -.012), (0, -.003), (.0050, -.012), (.0050, -.050)], smooth=25, k=.6, edge=.12)
    # the lamps: a dark box, two round lights with a hooked ring of light under each, a bright brow along the top, all under clear glass
    K.lip(lamp, 'black', 0, -.050, k=.5); LP = poly(lamp); K.sheet(LP.buffer(.002), 'lampblack', off=-.050, d=.12, edge=.08, deco=False, guide=False, paint=[line([(.47, z), (1.40, z + .19)], .0035, '#111316', .7, 0, .001) for z in np.arange(.50, .86, .016)] + [line(np.array(LP.buffer(-.006).exterior.coords), .005, '#5d6369', .8, 1)])
    brow = LP.intersection(Polygon([(.45, .76), (.45, .716), (.55, .737), (.70, .760), (.90, .793), (1.05, .817), (1.13, .826), (1.42, .858), (1.5, .95), (.45, .95)])).buffer(-.004); K.sheet(brow, 'brow', off=-.014, d=.12, edge=.06, deco=False, guide=False, paint=[line([(.47, .734), (.70, .772), (.92, .806), (1.10, .832), (1.36, .864)], .0035, '#d8dde2', .9, 0), line([(.95, .820), (1.14, .846)], .007, '#f4f7fa', .9, 0)]); K.lip(brow, 'lampblack', -.014, -.050, k=.4, edge=.1)      # (satin silver all along the top, a bright bar let into its outer end)
    fin = LP.intersection(Polygon([(1.155, .750), (1.275, .812), (1.39, .856), (1.5, .84), (1.2, .70), (1.06, .660)])).buffer(-.005); K.sheet(fin, 'fin', off=-.030, d=.15, edge=.08, deco=False, guide=False); K.lip(fin, 'lampblack', -.030, -.050, k=.4, edge=.12)
    for c, r in (((.672, .704), .041), ((.872, .710), .043)):
        P, N = K.wall([c], -.048); M = facing(nz(N[0] * .5 + np.array([0, -.5, 0]))); K.many(lathe([(r, .022), (r * .86, .020), (r * .70, .004)], 18, M, P[0]), 'lampblack', k=.8); a = np.arange(12) / 12 * 2 * np.pi; V = np.concatenate([[(r * .74 * q * math.cos(b), r * .74 * q * math.sin(b), .004 + r * .62 * math.sqrt(1 - q * q * .98)) for b in a] for q in (1, .62)] + [[(0, 0, .004 + r * .62)]]); F = [t for j in range(12) for t in ((j, (j + 1) % 12, 12 + (j + 1) % 12), (j, 12 + (j + 1) % 12, 12 + j), (12 + j, 12 + (j + 1) % 12, 24))]; K.add(V @ M.T + P[0], V[:, :2], F, 'mirror', smooth=80, k=1.2, paint=[fill(circle(0, 0, r * .74), '#0e151d', 1, 0), line(circle(0, 0, r * .71), .003, '#7d858d', .95, 1, close=True), line([(-r, -.004), (r, -.004)], .0032, '#b9d2ea', 1, 0)])
    for L in ([(.940, .752), (.948, .704), (.932, .667), (.900, .651), (.842, .649), (.817, .665), (.806, .688)], [(.742, .760), (.753, .712), (.740, .670), (.708, .650), (.664, .650), (.643, .664), (.622, .680), (.586, .687), (.514, .692)]): K.bead(curve(L, 3), 'drl', [(-.0048, -.030), (-.0040, -.010), (.0040, -.010), (.0048, -.030)], edge=.05, smooth=30, k=.6)
    glass_hole(K, LP, 'wall', '#141a20', .10, off=.0005, d=.12, edge=.06)
    # the bumper: honeycomb in the middle and at both corners
    K.lip(mid, 'black', 0, -.040, k=.5); K.sheet(poly(mid).buffer(.002), 'satin', off=-.026, d=.2, edge=.1, deco=False, guide=False, k=2.0, paint=[honey(poly(mid).difference(sbox(.352, 0, 1, 1)), .046, .040)]); K.bead([(.350, .294), (.362, .36), (.372, .425)], 'black', [(-.007, -.027), (-.006, -.010), (.006, -.010), (.007, -.027)], smooth=30, k=.5)
    K.lip(out_, 'paint', 0, -.034, k=.6, inn=.004); K.sheet(poly(out_).buffer(.002), 'satin', off=-.030, d=.2, edge=.1, deco=False, guide=False, k=2.0, paint=[honey(poly(out_).difference(sbox(1.02, 0, 2, 1)), .046, .040)])
    pt += [gap(np.concatenate([Fr([(0, .236), (.36, .240), (.50, .262), (.80, .235)]), [(1.20, .235)], Sd([(-2.05, .24)])]), .005), fill(Polygon([(0, 0), (0, .234), (.36, .238), (.50, .260), (.97, .233), (1.33, .235), (1.33, 0)]), '#0b0b0c', .5, 0)]      # (its black lip)
    pt += [gap(curve(np.concatenate([[(1.415, .862)], Sd([(-1.95, .84), (-2.00, .80), (-2.03, .74), (-2.045, .68)])]), 4))]      # (bumper and wing)
    pt += [line(circle(*c, .0125, 20), .0025, '#000000', .1, 0, -.002, close=True) for c in (Fr([(.505, .515)])[0], (1.12, .56))]
    plate(K, 'PAUL', -2.556, .478)
    # ---- the back: lamps that wrap round on to the wings, cut in two by the lid; plate between them
    lid = curve(Bk([(.340, .938), (.352, .972), (.46, .986), (.572, 1.001), (.660, 1.043)]), 3); LT = Polygon(np.concatenate([curve(np.concatenate([Bk([(.660, 1.044), (.76, 1.062), (.82, 1.066)]), Sd([(2.10, 1.060), (2.035, 1.035), (2.030, 1.012), (2.10, .945), (2.20, .884)]), Bk([(.755, .864), (.660, .858), (.60, .860), (.48, .876), (.36, .912)])]), 3), lid])).buffer(0).simplify(.0008); W = W.difference(LT); sx = float(Bk([(.660, .95)])[0][0])
    K.lip(LT, 'rlamp', 0, -.022, k=.5, edge=.07); ins = lambda d: np.array(polys(LT.buffer(-d))[0].exterior.coords); U_ = [Bk([(.345, .925), (.47, .893), (.60, .879), (.76, .882)]), Sd([(2.185, .905), (2.11, .955), (2.06, 1.005)])]
    gr = Polygon(np.concatenate([Bk([(.344, .943), (.50, .934), (.64, .932), (.72, .934), (.775, .955), (.74, .972), (.66, .972), (.50, .966), (.36, .962)])]))
    lb = lambda dz, x1=.80, y2=2.07, w=.011: line(curve(np.concatenate([Bk([(.352, .918 + dz), (.47, .892 + dz), (.60, .878 + dz), (.73, .882 + dz), (x1, .900 + dz)]), Sd([(2.16, .938 + dz), (y2, .995 + dz * .6), (y2 + .02, 1.022 + dz * .15)]), Bk([(.79, 1.038 - dz * .7), (.70, 1.030 - dz * .7), (.665, 1.022 - dz * .7)])]), 4), w, '#ff3a2c', .85, 0, .002)
    K.sheet(LT.buffer(.002), 'rlamp', off=-.022, d=.11, edge=.07, deco=False, guide=False, paint=[lb(0), lb(.021, .785, 2.10, .008), lb(.040, .77, 2.13, .007), line(curve(Bk([(.36, .968), (.50, .980), (.60, .992), (.655, 1.015)]), 4), .008, '#ff3a2c', .85, 0, .002), fill(gr, '#3b3d42', .9, 0), line(Bk([(.36, .953), (.74, .953)]), .012, '#6b6e74', .9, 1), line([(sx, .8), (sx, 1.1)], .010, '#050506', .1, 0)])
    glass_hole(K, LT.difference(sbox(sx - .0022, 0, sx + .0022, 2)).difference(gr), 'wall', '#b0101a', .16, off=.0005, d=.12, edge=.07); glass_hole(K, gr.intersection(LT), 'wall', '#2a2c30', .35, off=.0005, d=.2, edge=.1)
    rf = Polygon(np.concatenate([Bk([(.586, .726), (.70, .727), (.805, .722), (.800, .706), (.70, .700), (.596, .698)])])); K.sheet(rf, 'red', off=.004, d=.2, edge=.12, deco=False, guide=False, paint=[line(np.c_[np.linspace(*rf.bounds[::2], 30), np.tile([.700, .724], 15)], .002, '#d8242a', .9, 0, .001)]); K.lip(rf, 'red', .004, -.004, edge=.15, k=.4)
    ins_ = np.concatenate([Bk([(0, .474), (.10, .476), (.268, .484), (.34, .515), (.404, .539), (.60, .547), (.713, .545), (.755, .515), (.790, .43), (.812, .30)])]); IN = Polygon(np.concatenate([[(K.SM + .01, .474)], ins_[1:], [(ins_[-1][0], 0), (K.SM + .01, 0)]])); pt += [fill(IN, '#24262a', .60, 0), gap(ins_, .0045)]      # (the dark grey bottom of the bumper)
    ex = rounded(Bk([(.452, .368), (.612, .372), (.668, .322), (.655, .306), (.452, .306)]), [.012, .02, .012, .012, .012], 3); W = W.difference(poly(ex)); K.lip(ex, 'black', 0, -.10, k=.5, way=(0, -1, 0)); K.sheet(poly(ex).buffer(.002), 'dark', off=-.10, d=.3, edge=.2, deco=False, guide=False); K.bead(dense(np.array(polys(poly(ex).buffer(-.006))[0].exterior.coords)[:-1], .05, True), 'chrome', [(-.005, -.035), (-.004, .013), (.004, .012), (.004, -.045)], close=True, edge=.08, smooth=40)
    pt += [line(circle(*Bk([q])[0], .0125, 20), .0025, '#050506', .1, 0, -.002, close=True) for q in ((.21, .545), (.68, .50), (.895, .545))] + [line(Bk([(0, .385), (.16, .388), (.235, .372), (.27, .345)]), .004, '#0e0f11', .5, 0, -.003)]
    ni = rounded(np.concatenate([[(K.SM + .01, .985)], Bk([(.290, .982), (.310, .960), (.300, .800), (.275, .785)]), [(K.SM + .01, .785)]]), [0, .02, .02, .02, .02, 0], 3); W = W.difference(poly(ni)); K.lip(ni, 'paint', 0, -.026, k=.7, inn=.010); K.sheet(poly(ni).buffer(-.009).union(poly(ni).intersection(sbox(6.5, 0, 9, 9))), 'paint', off=-.026, d=.2, edge=.1, deco=False, guide=False)      # (the hollow the plate's in)
    plate(K, 'PAUL', 2.462, .872, True); pt += [fill(rounded(Bk([(-.02, .990), (.30, .990), (.30, .968), (-.02, .968)]) , .004), '#070708', .6, 0)]      # (plate; and over it the bar its lamps and the lid's catch are in)
    # ---- the top: screen, glass roof, back window, bonnet
    pt = K.deco['top']; yc = lambda x: -1.075 + .34 * np.asarray(x) ** 2
    X = np.linspace(-.002, .70, 9); scr = Polygon(rounded(np.concatenate([np.c_[X, yc(X) + .030], curve([(.705, -.885), (.655, -.62), (.605, -.40), (.565, -.245)], 5), np.c_[X[::-1] * .545 / .70, -.200 - .02 * (X[::-1] / .7) ** 2]]), 0)).buffer(0); BG = Polygon(np.concatenate([[(-.002, 1.470)], curve([(.25, 1.462), (.40, 1.432), (.455, 1.42), (.485, 1.47), (.560, 1.80), (.600, 2.02), (.590, 2.075), (.52, 2.115), (.30, 2.165)], 4), [(-.002, 2.175)]])).buffer(0); TOP = TOP.difference(scr).difference(BG)
    pt += [fill(scr.buffer(.012), '#060607', .5, 0, -.002), fill(BG.buffer(.010), '#060607', .5, 0, -.002)]
    for G, col, a, fr in ((scr, '#0d1416', .20, .032), (BG, '#040506', .86, .030)):
        inn = G.buffer(-fr).union(G.intersection(sbox(-1, -9, .03, 9)).buffer(0).intersection(G.buffer(-fr).buffer(.04))) if False else G.buffer(-fr); c = inn.bounds; inn = unary_union([inn, sbox(-.01, c[1], .06, c[3])]).intersection(G); K.sheet(G.difference(inn), 'glassblack', 'top', off=-.003, d=.2, edge=.12, deco=False, guide=False); glass_hole(K, inn, 'top', col, a, off=-.003, d=.17, edge=.12)
    pano = Polygon(np.concatenate([[(-.01, -.155), (.40, -.150)], curve([(.47, -.12), (.505, .10), (.515, .45), (.500, .95), (.470, 1.17), (.42, 1.215)], 4), [(-.01, 1.225)]])); pt += [fill(pano, '#07080a', .97, 0), gap(np.array(pano.exterior.coords), .006), gap([(0, .345), (.515, .345)], .005)]
    bn = np.concatenate([curve([(.730, -.915), (.775, -1.02), (.815, -1.25), (.838, -1.55), (.832, -1.80), (.800, -2.02), (.755, -2.15)], 5)]); pt += [gap(bn, .005), gap(np.c_[X, yc(X) - .055], .008), fill(Polygon(np.concatenate([np.c_[X, yc(X) - .052], np.c_[X, yc(X) + .03][::-1]])), '#0b0b0c', .35, 0)]      # (the bonnet's edges; the black trough the wipers sit in)
    # ---- mirrors, handles, wipers, the raised roof and what keeps the wind out, the fin
    mirror(K, (.985, -.610, 1.092), (.098, .066), .150, 'black', (.868, -.668, 1.037, .055, .016), band=('silver', -.30, .008))
    for c in ((-.045, .933), (1.010, .972)): W = W.difference(handle(K, Sd([c])[0], .210, .078, .036, tilt=3))
    wiper(K, (.60, -.985), ((.655, -.86), (.02, -1.01))); wiper(K, (-.06, -1.075), ((-.02, -.985), (-.60, -.90)))
    P2 = rounded([(-.445, .010), (0, -.006), (.445, .010), (.455, .16), (.448, .325), (0, .338), (-.448, .325), (-.455, .16)], .04, 3); up = lambda y: .010 + .026 * step(y, -.04, .34); Q, F = net(Polygon(P2), .17, edge=.12); sg = np.where(Q[:, :1] < 0, -1., 1.); P, N = K.top(np.abs(Q)); V = P * np.c_[sg, sg * 0 + 1, sg * 0 + 1]; V[:, 2] += up(Q[:, 1]); K.many([(V, Q, F[:, ::-1] if np.cross(V[F[0, 1]] - V[F[0, 0]], V[F[0, 2]] - V[F[0, 0]])[2] < 0 else F)], 'glassblack', two=False, smooth=60)
    R = dense(P2, .12, True); sg = np.where(R[:, :1] < 0, -1., 1.); P = K.top(np.abs(R))[0] * np.c_[sg, sg * 0 + 1, sg * 0 + 1]; P[:, 2] += up(R[:, 1]); K.many(loft([P, P - (0, 0, .013)][::-1], True), 'satin', two=False, k=.5, smooth=30)
    X_ = np.array([-.468, -.456, -.425, -.30, -.15, 0, .15, .30, .425, .456, .468]); hi = np.array([.008, .030, .044, .049, .051, .052, .051, .049, .044, .030, .008]); R = []
    for x, h in zip(X_, hi): y = -.080 + .045 * (abs(x) / .468) ** 2; z = K.top([(abs(x), y)])[0][0, 2]; t = min(z + h + .034 * (abs(x) / .468) ** 2 * (h > .02), 1.569); R.append([(x, y, z - .006), (x, y + .016, t - .004), (x, y + .026, t), (x, y + .040, t - .006), (x, y + .034, z - .006)])
    K.many([(V, Q, F[:, ::-1]) for V, Q, F in loft(np.array(R), True)], 'satin', two=False, smooth=35, k=.7)
    K.many(tube([(0, 1.170, K.top([(0, 1.17)])[0][0, 2] + .004), (0, 1.235, K.top([(0, 1.235)])[0][0, 2] + .024), (0, 1.300, K.top([(0, 1.30)])[0][0, 2] + .044), (0, 1.322, K.top([(0, 1.322)])[0][0, 2] + .044), (0, 1.330, K.top([(0, 1.33)])[0][0, 2] - .006)], [.006, .018, .012, .006, .012], 8, flat_=1.6), 'paint', two=False, smooth=60)
    # ---- badges and lettering
    rd = svg('bmw_round', 512, 512, ROUND); mt = lambda c, a: (c.min(1) > .75) & (c.max(1) < .90); P, N = K.top([(0, -2.375)]); disc(K, rd, P[0], facing(N[0], (0, 1, 0)), .041, metal=mt); P, N = K.wall([(K.SM - 1e-4, 1.045)]); disc(K, rd, P[0], facing(N[0]), .041, metal=mt)
    let = lambda n, w, h, b: svg(n, w, h, f'<g fill="none" stroke="#dfe3e6" stroke-width="13" stroke-linejoin="round">{b}</g>'); f630 = let('l630d', 400, 110, '<path d="M88 12H34Q12 12 12 34V76Q12 98 34 98H70Q88 98 88 80V68Q88 52 70 52H12"/><path d="M112 12H168Q186 12 186 30V80Q186 98 168 98H112M124 54H186"/><path d="M212 34Q212 12 234 12H266Q288 12 288 34V76Q288 98 266 98H234Q212 98 212 76Z"/><path d="M386 4V98H332Q314 98 314 80V60Q314 42 332 42H386"/>'); fgt = let('lgt', 200, 110, '<path d="M96 12H34Q12 12 12 34V76Q12 98 34 98H92V54H54M112 12H192M152 12V104"/>')
    def patch(c, w, h, L):      # (a neat patch of the bodywork, its badge or writing on it: L = (which side, picture, its size))
        nonlocal W; B = sbox(c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2); W = W.difference(B)
        for side, f, x, a, b, o in L: K.sheet(B, 'paint', d=.05, edge=.08, side=side, deco=False, guide=False, k=2.3, far=True, paint=[picture(f, c[0] + x, c[1], a, b, flip=side < 0, **o)])
    for c, B in ((Fr([(.66, .530)])[0], .036), (Bk([(.408, .508)])[0], .034)):      # (where the towing eye screws in, front and back: the right-hand side only)
        G = sbox(c[0] - .06, c[1] - .05, c[0] + .06, c[1] + .05); W = W.difference(G); [K.sheet(G, 'paint', d=.06, edge=.08, side=sd, paint=[line(rounded([(c[0] - B, c[1] - B), (c[0] + B, c[1] - B), (c[0] + B, c[1] + B), (c[0] - B, c[1] + B)], .008), .0024, '#050506', .1, 0, -.001, close=True)] if sd < 0 else ()) for sd in (1, -1)]
    ink = dict(g=.95, m=1, up=.0025); patch(Bk([(.470, 1.036)])[0], .172, .046, [(-1, f630, 0, .150, .0412, ink), (1, fgt, 0, .070, .0385, ink)])
    mb = svg('mbadge', 300, 130, '<g transform="skewX(-18) translate(40 0)"><rect x="6" y="5" width="28" height="120" fill="#5db5e6"/><rect x="40" y="5" width="28" height="120" fill="#1c3f94"/><rect x="74" y="5" width="28" height="120" fill="#e02a33"/><path d="M112 125V5H146L176 70L206 5H240V125H212V60L186 112H166L140 60V125Z" fill="#e6e9ec"/></g>'); mo = dict(g=.9, metal=lambda c, a: c.min(1) > .7, up=.002); patch(Sd([(-1.150, .785)])[0], .052, .026, [(sd, mb, 0, .046, .020, mo) for sd in (1, -1)])
    # ---- the breather behind the front wheel; the fuel flap, on the right only
    br = rounded(Sd([(-1.165, .478), (-1.105, .478), (-.985, .318), (-1.105, .306)]), [.01, .01, .006, .02], 2); W = W.difference(poly(br)); K.lip(br, 'black', 0, -.035, k=.5, edge=.1); K.sheet(poly(br).buffer(.002), 'dark', off=-.035, d=.3, edge=.2, deco=False, guide=False)
    for t in (.25, .5, .75): a, b = Sd([(-1.160 + .058 * t, .474 - .160 * t)])[0], Sd([(-1.110 + .110 * t, .474 - .160 * t)])[0]; K.bead([a, b], 'black', [(-.004, -.034), (-.004, -.006), (.005, -.012), (.005, -.034)], k=.5, smooth=20, edge=.2)
    fl = rounded(Sd([(1.372, 1.076), (1.575, 1.086), (1.625, 1.045), (1.612, .930), (1.392, .918), (1.352, .985)]), [.02, .05, .03, .02, .03, .03], 3); fb = Polygon(fl).buffer(.03).envelope
    if W.contains(fb): W = W.difference(fb); K.sheet(fb, 'paint', side=1, d=.12); K.sheet(fb, 'paint', side=-1, d=.12, paint=[gap(fl, .0045, True)])
    # ---- the blue brakes (they don't go round, so they're the car's)
    for c, k in ((AF, -1), (AR, 1)): K.many(boxy((.050, .066, .150), .014, turn(rx=k * 14), (SP['track'] + .040, c - k * .138, WR + .040)), 'brake', part='calF' if k < 0 else '', smooth=30, k=.8); K.moves['calF'] = dict(at=(SP['track'], AF, WR), ax=(0, 0, 1), to=0, two=True)      # (the front ones turn with their wheels)
    # ---- the wheels' hollows and the bottom
    # ---- what opens: the doors (no frame round their glass), the big lid at the back, window and all, the bonnet; and what's under them
    K.doors_(0); K.boot_([(0, .604), (.30, .610), (.596, .710), (.640, .82), (.660, .90), (.664, 1.03), (.648, 1.08), (.612, 1.125), (.612, 1.16), (0, 1.16)], (0, 1.475, 1.45), (1, 0, 0), 56, back=2.0, top=unary_union([BG.buffer(.016), sbox(-.01, 2.0, .612, 2.75)]))
    K.bonnet_(np.array([(.730, -.915), (.775, -1.02), (.815, -1.25), (.838, -1.55), (.832, -1.80), (.800, -2.02), (.755, -2.15)]), lambda x: -1.075 + .34 * np.asarray(x) ** 2, [(0, .768), (.30, .770), (.48, .762), (.56, .770), (.90, .822), (1.25, .885)], (0, -1.00, .98), lamps=[LP])
    K.engine(-2.30, -1.16, hw=.70, cover=(.46, .66)); K.load(1.36, 2.22, .52, .56, .606, [('tools', .22, 2.06, 0), ('red', -.24, 1.98, 10), ('leaf', -.22, 1.62, -8), ('gold', .08, 1.74, 16), ('rug', .30, 1.62, 0)])
    for c in (AF, AR): wells(K, c, .382, low=.19)
    under(K, [(0, .62, -2.30, 2.32, .20, .26), (.60, .905, AF + .36, AR - .36, .19, .19)])
    return K, W, TOP, dict(Sd=Sd, Fr=Fr, Bk=Bk, SY=SY, BS=BS, arch=arch)
def wheel():
    """20-inch M double spokes, all black"""
    W = Wheel('bmw-wheel', WR, SP['wheel_w'], .262, 5, disc_=.180, dish='#08090a'); h = SP['wheel_w'] / 2; W.stuff['face'] = ('#101114', .95, 0, 1)
    W.blade([(.050, .017, .030, h - .030, .040), (.090, .0215, .026, h - .026, .040), (.150, .028, .0225, h - .017, .040), (.210, .035, .0225, h - .010, .040), (.258, .0415, .027, h - .007, .040)], 'face', 'black')
    W.blade([(.045, 0, .030, h - .044, .02), (.075, 0, .020, h - .046, .02), (.100, 0, .022, h - .052, .02)], 'black', 'black', both=False)      # (the web between a pair, low down)
    W.turned([(.052, h - .029), (.030, h - .026)], 'face', smooth=30); W.bits([loft([np.array([(math.sin(b) * r, math.cos(b) * r, z) for b in np.linspace(math.radians(23), math.radians(49), 5)]) for r, z in ((.052, h - .029), (.072, h - .034), (.074, h - .052))][::-1], False)[0]], 'face', smooth=40)
    W.nuts(.052, h - .040, turn_=36, hole=.0135); W.cap(svg('bmw_round', 512, 512, ROUND), .034, h - .026, 'satinchrome', lambda c, a: (c.min(1) > .75) & (c.max(1) < .90)); return W
if __name__ == '__main__':
    K, W, TOP, o = car(); K.sheet(W, 'paint', d=(.10, .118, .080), edge=.095); K.sheet(TOP, 'paint', 'top', d=.135, edge=.095);
    Q = '-q' in sys.argv; bake(K, quick=Q, foot=(.9, 2.4)); save(K); w = wheel(); bake(w, quick=Q); save(w, size=(SP['wheel_w'], 2 * WR, 2 * WR)); mid(K, 5000); mid(w, 620)
