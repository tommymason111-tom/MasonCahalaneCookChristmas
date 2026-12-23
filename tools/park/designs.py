# (read in by homes.py) THE TEN DESIGNS, and putting them away in one file
class Home:
    def __init__(h, key, lod, hips, lay='lap', skirt_=('brick', '6c6e72'), gutter=('26282b', OWN), roof='tiles', trimcorners=True):
        SERIAL[0] = 0; h.key, h.L, h.S, h.hips, h.lay, h.sk, h.roof = key, SIZES[key], Shape(lod), hips, lay, (skirt_[0], lin(skirt_[1])), roof; h.gut = (lin(gutter[0]) if gutter[0] else WHITE, gutter[1]); h.hx = h.L / 2; h.tc = trimcorners; S = h.S; h.lod = lod
        h.F = dict(f=Face(S, (0, 0, HZ), (1, 0, 0)), b=Face(S, (0, 0, -HZ), (-1, 0, 0)), r=Face(S, (h.hx, 0, 0), (0, 0, -1)), l=Face(S, (-h.hx, 0, 0), (0, 0, 1))); h.holes = {k: [] for k in h.F}; h.gaps = {k: [] for k in h.F}; h.late = []; h.solids = [dict(x0=-h.hx, x1=h.hx, z0=-HZ, z1=HZ, y0=0, y1=EAVE)]; h.path = h.door_ = h.plate = None; h.apex = {}; h.bands = []
    def win(h, face, c, w, y0=1.6, y1=2.7, lights=(1, 1), opens=(0,), top=0.0, **k): F = h.F[face]; h.holes[face].append((c - w / 2, c + w / 2, y0, y1)); h.late.append(lambda: window(F, c, w, y0, y1, lights, opens, top, **k))
    def french(h, face, c, w, **k): F = h.F[face]; h.holes[face].append((c - w / 2, c + w / 2, FL + .03, k.get('y1', 2.7))); h.late.append(lambda: french(F, c, w, **k))
    def door(h, face, c, w=1.02, main=True, **k):
        F = h.F[face]; s = k.get('side', 0); a, b = c - w / 2 - (.42 if s < 0 else 0), c + w / 2 + (.42 if s > 0 else 0); h.holes[face].append((a, b, FL + .02, k.get('y1', 2.7))); h.late.append(lambda: door(F, c, w, **k))
        if main: u = b + .42; h.door_ = F.p(c, FL, 0); h.plate = F.p(u, 2.0, .02); h.late.append(lambda: (plate(F, u), lampwall(F, a - .3)))
        elif h.lod == 0: h.late.append(lambda: lampwall(F, b + .3))
    def panel(h, face, c, w, tint, over=.2): h.bands.append((face, c - w / 2 - over, c + w / 2 + over, 'lap', lin(tint), OWN))      # (boards from the floor to the eaves behind a window)
    def hole(h, face, u0, u1, top=SOF): h.holes[face].append((u0, u1, 0, top)); h.gaps[face].append((u0, u1, 0, FL))
    def bay(h, face, c, w, **k): h.hole(face, c - w / 2, c + w / 2); F = h.F[face]; h.late.append(lambda: bay(F, c, w, wlay=h.lay, slay=h.sk[0], stint=h.sk[1], **k)); o = k.get('out', .5); a, b = F.p(c - w / 2, 0, 0), F.p(c + w / 2, 0, o); h.solid(a, b, 3.0)
    def solid(h, a, b, y1, y0=0): h.solids.append(dict(x0=min(a[0], b[0]), x1=max(a[0], b[0]), z0=min(a[2], b[2]), z1=max(a[2], b[2]), y0=y0, y1=y1))
    def bump(h, x, w, out, fill, pitch=30, glassy=0.0, lay=None):
        """a wing of the front standing `out` forward under its own gable; fill(F, holes) says what's in its wall"""
        h.hole('f', x - w / 2, x + w / 2, top=9); S = h.S; lay = lay or h.lay; F = Face(S, (x, 0, HZ + out), (1, 0, 0)); holes = []; todo = fill(F, holes); t = math.tan(math.radians(pitch)); ya = YE + .25 * t; h.solid(F.p(-w / 2, 0, 0), F.p(w / 2, 0, -out), EAVE)
        def go():
            wall(F, -w / 2, w / 2, FL, ya, holes, lay); [q() for q in todo]; ap = ya + w / 2 * t; g = (glassy, ya + glassy * t) if glassy else ()
            crossgable(S, x, w, out, pitch, h.roof, lay, holes=g)
            if glassy: G = F.at(0, .02); (glass(G, -glassy, glassy, ya, ya + glassy * t, 0 if S.lod else -.03, 4, [(-glassy, ya), (glassy, ya), (0, ya + glassy * t)])); (G.box(-glassy - .06, glassy + .06, ya - .07, ya + .02, -.03, .035, 'upvc', WHITE, TRIM, faces='ftb') if S.lod < 2 else None); [raking(G, s, glassy, ya, ya + glassy * t) for s in (-1, 1)] if S.lod < 2 else None; (G.box(-.03, .03, ya, ya + glassy * t - .03, -.03, .03, 'upvc', WHITE, TRIM, faces='flr') if S.lod == 0 else None)
            for sg in (-1, 1): R_ = Face(S, (x + sg * w / 2, 0, HZ + (out if sg > 0 else 0)), (0, 0, -sg)); wall(R_, 0, out, FL, ya, [], lay); (skirt(R_, 0, out, *h.sk, vents=0) if S.lod < 2 else R_.quad(0, out, 0, FL, 0, h.sk[0], h.sk[1]))
            skirt(F, -w / 2, w / 2, *h.sk) if S.lod < 2 else F.quad(-w / 2, w / 2, 0, FL, 0, h.sk[0], h.sk[1])
            if S.lod < 2:
                for sg in (-1, 1): F.box(*((-w / 2 - .02, -w / 2 + .1) if sg < 0 else (w / 2 - .1, w / 2 + .02)), FL, ya, 0, .024, 'upvc', WHITE, TRIM, faces='flr'); R_ = Face(S, (x + sg * w / 2, 0, HZ + out), (0, 0, -sg)); R_.box(*((-.1, 0) if sg < 0 else (0, .1)), FL, ya, 0, .022, 'upvc', WHITE, TRIM, faces='flr')
        h.late.append(go)
    def build(h):
        S = h.S; ends = dict(l=(not h.hips[0]), r=(not h.hips[1]))
        for k, F in h.F.items():
            w = h.hx if k in 'fb' else HZ; top = SOF if k in 'fb' or not ends[k] else EAVE; bnd = [b for b in h.bands if b[0] == k]
            if not bnd: wall(F, -w, w, FL, top, h.holes[k], h.lay)
            else:
                cuts = sorted({-w, w} | {c for b in bnd for c in b[1:3]})
                for a, b in zip(cuts, cuts[1:]): q = [x for x in bnd if x[1] < (a + b) / 2 < x[2]]; (wall(F.at(0, .012 if S.lod == 0 else 0), a, b, FL, top, h.holes[k], q[0][3], q[0][4], q[0][5]) if q else wall(F, a, b, FL, top, h.holes[k], h.lay)); (F.box(a, b, FL, top, 0, .024, 'plain', tuple(t * .7 for t in q[0][4]), q[0][5], faces='lr') if q and S.lod == 0 else None)
            skirt(F, -w, w, *h.sk, holes=h.gaps[k])
            if k in 'lr' and ends[k]: g = h.apex.get(k); gable(F, -HZ, HZ, EAVE, EAVE + HZ * TAN, h.lay, holes=g or ())
        if h.tc: corners(S, h.hx, HZ, y1=SOF)
        mainroof(S, h.L, *h.hips, h.roof, *h.gut)
        for q in h.late: q()
        return h
def raking(F, s, a, y0, y1):
    S = F.S; L = math.hypot(a, y1 - y0); d = .035; A, B_ = (s * a, y0), (0, y1); q = lambda P: P if s > 0 else P[::-1]
    S.poly(q([F.p(A[0], A[1] - .03, d), F.p(A[0] + s * .07, A[1] + .0, d), F.p(B_[0], B_[1] + .07, d), F.p(B_[0], B_[1] - .04, d)]), 'upvc', [(0, 0), (0, .1), (L, .1), (L, 0)], WHITE, TRIM, F.n)
    if S.lod == 0: S.poly(q([F.p(A[0], A[1] - .03, d), F.p(B_[0], B_[1] - .04, d), F.p(B_[0], B_[1] - .04, -.03), F.p(A[0], A[1] - .03, -.03)]), 'upvc', [(0, 0), (L, 0), (L, .1), (0, .1)], (.8,) * 3, TRIM); S.poly(q([F.p(A[0] + s * .07, A[1], 0), F.p(B_[0], B_[1] + .07, 0), F.p(B_[0], B_[1] + .07, d), F.p(A[0] + s * .07, A[1], d)]), 'upvc', [(0, 0), (L, 0), (L, .1), (0, .1)], WHITE, TRIM)

BEIGE, SLATE, SAND, COAL, REDB = 'c2b8a5', '454c55', 'b3aa9b', '47474b', 'a56e5b'      # (the boarded panels; the brick under a home: nearly black, or red)
def box_(h, x, z, out): h.late.append(lambda: storebox(h.S, x, z, out)); o = v3(*out); s = np.cross(UP, o) * .75; a, b = v3(x, 0, z) - s, v3(x, 0, z) + s + o * .78; h.solid(a, b, 1.2)
def pipes(h, xs, back=True):
    for x in xs: pipe(h.S, x, HZ, (0, 0, 1), *h.gut)
    for x in (-h.hx + .35, h.hx - .35) if back else (): pipe(h.S, x, -HZ, (0, 0, -1), *h.gut)
def backside(h, xs, dx, kit=None):
    """the back of a home: windows at xs [(u, width, kind)], a back door at u = dx with its steps, the meter and the boiler's flue"""
    for u, w, k in xs: h.win('b', u, w, 1.6 if k == 0 else 1.95, 2.7, (1, 1) if w > .8 else (1,), (0,), kind=k)
    h.door('b', dx, .95, main=False, style=2)
    def go():
        S = h.S; x = -dx; deckbox(S, x - .65, x + .65, -HZ - .95, -HZ, lin('a7a39a'), 'klr', side_lay=h.sk[0], side_tint=h.sk[1], top='kerb'); steps(S, x, -HZ - .95, 1.3, (0, 0, -1), 4, lin('d6d2c8'), brick=h.sk); meter(h.F['b'], dx - 1.5); flue(h.F['b'], dx + 1.35)
        if S.lod < 2: Fk = [(x - .62, 1), (x + .62, 1)]; [bar(S, (a, FL, -HZ - .9), (a, FL + .95, -HZ - .9), .021, 'plain', BLACK, OWN, 4) or bar(S, (a, FL + .95, -HZ - .05), (a, FL + .95, -HZ - .93), .023, 'plain', BLACK, OWN, 4) for a, _ in Fk]
    h.late.append(go); h.solids.append(dict(x0=-dx - .65, x1=-dx + .65, z0=-HZ - 1.8, z1=-HZ, y0=0, y1=1.6))
def frontsteps(h, x, w=1.7, land=1.2, tint='d6d2c8', rail=BLACK, side='brick', rpart=OWN):
    """a landing outside the front door and steps down off it"""
    S = h.S; t = lin(tint)
    def go():
        deckbox(S, x - w / 2, x + w / 2, HZ, HZ + land, t, 'flr', side_lay=side, side_tint=h.sk[1], top='kerb'); steps(S, x, HZ + land, w, (0, 0, 1), 4, t, rail, rpart=rpart, brick=h.sk)
        if S.lod < 2:
            for s in (-1, 1): a = x + s * (w / 2 - .0); fence(S, [(a - s * .03, HZ + .03), (a - s * .03, HZ + land - .02)], 'balusters', tint=rail, h=.92, part=rpart)
    h.late.append(go); h.path = (x, HZ + land + .28 * 3 + .05); h.solid(v3(x - w / 2, 0, HZ), v3(x - w / 2 + .1, 0, HZ + land + .8), 1.6); h.solid(v3(x + w / 2 - .1, 0, HZ), v3(x + w / 2, 0, HZ + land + .8), 1.6); h.solids.append(dict(x0=x - w / 2, x1=x + w / 2, z0=HZ, z1=HZ + land, y0=0, y1=FL, floor=True)); h.solids.append(dict(x0=x - w / 2, x1=x + w / 2, z0=HZ + land, z1=HZ + land + .84, y0=0, y1=FL, steps='+z'))
def rail(h, pts, kind, tint=BLACK, part=OWN, ht=1.0):
    h.late.append(lambda: fence(h.S, pts, kind, tint=tint, part=part, h=ht))
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]): h.solids.append(dict(x0=min(x0, x1) - .04, x1=max(x0, x1) + .04, z0=min(z0, z1) - .04, z1=max(z0, z1) + .04, y0=0, y1=FL + ht))
def deck(h, x0, x1, z0, z1, sides, tint='8d8a84', along='x', side_tint=None): h.late.append(lambda: deckbox(h.S, x0, x1, z0, z1, lin(tint), sides, along=along, side_tint=side_tint and lin(side_tint))); h.solids.append(dict(x0=x0, x1=x1, z0=z0, z1=z1, y0=0, y1=FL, floor=True))
def flight(h, x, z, w, out, tint, rail_=BLACK, lay='deck', main=True, rpart=OWN):
    o = v3(*out); h.late.append(lambda: steps(h.S, x, z, w, out, 4, lin(tint), rail_, lay, rpart=rpart)); e = v3(x, 0, z) + o * .84; s = np.cross(UP, o) * w / 2; a, b = v3(x, 0, z) - s, e + s; h.solids.append(dict(x0=min(a[0], b[0]), x1=max(a[0], b[0]), z0=min(a[2], b[2]), z1=max(a[2], b[2]), y0=0, y1=FL, steps=('+' if o.sum() > 0 else '-') + ('x' if abs(o[0]) > .5 else 'z')))
    if main: h.path = (e[0] + o[0] * .05, e[2] + o[2] * .05)

# (as the real ones are: rough white or cream render, boarded panels behind the windows, dark brick under them, black decks with square posts and glass)
# ---------------------------------------------------------------- blue: 40 x 20 ft
def blue1(lod):      # hipped, a little gable over the front door, beige panels
    h = Home('blue', lod, (True, True), 'render', ('brick', COAL)); x = .5; h.door('f', x); h.panel('f', x, 1.02, BEIGE, .55); h.win('f', 3.5, 1.75, 1.35, 2.7, (1, 1, 1), (0, 2), .32); h.panel('f', 3.5, 1.75, BEIGE); h.win('f', 6.5, 1.75, 1.35, 2.7, (1, 1, 1), (0, 2), .32); h.panel('f', 6.5, 1.75, BEIGE); h.win('f', -1.75, .7, 1.95, 2.7, (1,), (0,), kind=2); h.win('f', -4.2, 1.3, opens=(1,)); h.win('f', -6.9, 1.3); h.win('r', .1, 1.8, 1.35, 2.7, (1, 1, 1), (0, 2), .32); h.win('l', 0, 1.2)
    frontsteps(h, x, 1.7, 1.25); h.late.append(lambda: gablet(h.S, x, 2.12, lin(BEIGE))); backside(h, [(-6.6, 1.3, 0), (-3.4, .7, 2), (1.6, 1.3, 0), (6.4, 1.3, 0)], -1.0); pipes(h, (-8.2, 8.2)); box_(h, -2.6, -HZ - .04, (0, 0, -1)); h.late.append(lambda: (dish(h.S, (-7.6, 2.5, -HZ), (0, 0, -1)), gas(h.S, 3.6, -HZ, (0, 0, -1)))); return h.build()
def blue2(lod):      # gabled ends, red brick below, a bay, a flat canopy, slate panels; a small deck off the end
    h = Home('blue', lod, (False, False), 'render', ('brick', REDB), ('26282b', OWN), 'tiles'); x = 1.3; h.door('f', x, side=1, style=1); h.bay('f', 5.4, 2.9, out=.55, splay=.5, y0=1.45, lights=(1, 1, 1), top=.34); h.win('f', -1.3, 1.0, lights=(1, 1), opens=(1,)); h.win('f', -4.1, 1.5); h.panel('f', -4.1, 1.5, SLATE); h.win('f', -7.0, 1.2, opens=(1,)); h.panel('f', -7.0, 1.2, SLATE); h.win('l', 0, 1.2); h.french('r', .0, 1.8)
    frontsteps(h, x + .2, 1.7, 1.1); h.late.append(lambda: canopy(h.F['f'], x + .2, 1.9, .95, 2.8 - .13)); H = h.hx; T_ = 'a3a29e'; deck(h, H, H + 1.95, -1.75, 1.75, 'rfk', T_, 'z'); rail(h, [(H + .06, -1.7), (H + 1.93, -1.7), (H + 1.93, 1.72), (H + 1.42, 1.72)], 'glass'); flight(h, H + .7, 1.75, 1.2, (0, 0, 1), T_, main=False)
    backside(h, [(-6.4, 1.3, 0), (-3.3, .7, 2), (2.0, 1.3, 0), (6.4, 1.3, 0)], -.6); pipes(h, (-8.2, 8.2)); h.late.append(lambda: (velux(h.S, -2.6, 2.4), dish(h.S, (7.55, 2.5, -HZ), (0, 0, -1)))); return h.build()
# ---------------------------------------------------------------- yellow: 45 x 20 ft (Nan's own size)
def yellow1(lod):      # like hers: hipped one end, a glass gable the other, a deck round two sides with glass round it
    h = Home('yellow', lod, (True, False), 'render', ('brick', COAL)); H = h.hx; x = -1.7; Z = HZ + 2.0; h.door('f', x, style=2); h.panel('f', x, 1.02, SLATE, .5); h.win('f', 1.4, 1.5, 1.6, 2.7, (1, 1), (0,), .32); h.panel('f', 1.4, 1.5, SLATE); h.win('f', 4.4, 1.5, 1.6, 2.7, (1, 1), (1,), .32); h.panel('f', 4.4, 1.5, SLATE); h.french('f', 7.4, 1.7); h.win('f', -4.7, .7, 1.95, 2.7, (1,), (0,), kind=2); h.win('f', -7.3, 1.3); h.panel('f', -7.3, 1.3, SLATE); h.win('l', 0, 1.2)
    h.holes['r'].append((-2.1, 2.1, FL + .03, 2.7)); h.apex['r'] = (2.1 * 1.0, EAVE + 1.28); A = EAVE + 1.28; h.late.append(lambda: cath(h, 'r', 2.1, A)); T_ = 'a09f9c'
    deck(h, x - 1.5, H + 1.95, HZ, Z, 'flr', T_); deck(h, H, H + 1.95, -HZ, HZ, 'rk', T_); e = H + 1.93; rail(h, [(x - 1.48, HZ + .08), (x - 1.48, HZ + .32)], 'glass'); rail(h, [(x - 1.48, Z - .3), (x - 1.48, Z - .02), (e, Z - .02), (e, -HZ + .02), (H + .05, -HZ + .02)], 'glass'); flight(h, x - 1.5, HZ + 1.0, 1.3, (-1, 0, 0), T_)
    h.late.append(lambda: gablet(h.S, x, 2.02, lin(SLATE))); backside(h, [(-7.0, 1.3, 0), (-3.9, 1.6, 0), (2.6, .7, 2), (6.6, 1.3, 0)], -.4); pipes(h, (-8.9,)); return h.build()
def cath(h, k, half, apex):
    F = h.F[k]; S = h.S; french(F, 0, half * 2, 2.7, leaves=2, side=half * .5, surround=False); y0 = EAVE; e = .02 if S.lod else -.04
    if S.lod == 2: glass(F, -half, half, y0, apex, .03, 4, [(-half, y0), (half, y0), (0, apex)]); return
    for s in (-1, 1): q = [(0, y0), (s * half, y0), (0, apex)]; glass(F, min(0, s * half), max(0, s * half), y0, apex, e, 4, q if s > 0 else [q[1], q[0], q[2]]); raking(F, s, half, y0, apex)
    F.box(-half - .05, half + .05, 2.7, y0 + .02, e, .04, 'upvc', WHITE, TRIM, faces='ftb')
    for u in (-half / 2, 0, half / 2): F.box(u - .035, u + .035, y0, y0 + (apex - y0) * (1 - abs(u) / half) - .02, e, .034, 'upvc', WHITE, TRIM, faces='flr')
def yellow2(lod):      # the older sort: boarded all over, gabled, a wing to the front with a big window under its own gable, red brick
    h = Home('yellow', lod, (False, False), 'lap', ('brick', REDB), (None, TRIM)); x = .6; h.door('f', x, style=0, side=-1)
    def fill(F, holes): holes.append((-1.35, 1.35, 1.3, 2.7)); return [lambda: window(F, 0, 2.7, 1.3, 2.7, (1, 1, 1), (0, 2), .34)]
    h.bump(5.0, 4.6, .55, fill, 31, .95); h.win('f', -2.3, 1.0, opens=(1,)); h.win('f', -5.0, 1.5, bars=0); h.win('f', -7.7, 1.2, opens=(1,)); h.win('l', .2, 1.3); h.french('r', 0, 1.8); H = h.hx
    frontsteps(h, x - .2, 1.8, 1.2, 'd8cdbb', WHITE, rpart=TRIM); h.late.append(lambda: porch(h.S, x - .2, 1.85, 1.3)); flight(h, H, 0, 1.9, (1, 0, 0), 'd8cdbb', WHITE, 'kerb', main=False, rpart=TRIM); backside(h, [(-7.2, 1.3, 0), (-4.2, .7, 2), (1.8, 1.5, 0), (6.0, 1.3, 0)], -1.4); pipes(h, (-8.9, 2.5)); box_(h, -1.0, -HZ - .04, (0, 0, -1)); h.late.append(lambda: (gas(h.S, 4.2, -HZ, (0, 0, -1), ('c23a34', 'c23a34')), velux(h.S, -4.0, 2.5))); return h.build()
# ---------------------------------------------------------------- red: 50 x 20 ft
def red1(lod):      # hipped, two bays either side of the front door
    h = Home('red', lod, (True, True), 'render', ('brick', REDB)); x = 0; h.door('f', x, style=0, side=0); [h.bay('f', s * 4.0, 2.9, out=.55, splay=.5, y0=1.4, lights=(1, 1, 1), top=.34) for s in (-1, 1)]; h.win('f', 7.9, 1.3, bars=0); h.panel('f', 7.9, 1.3, SAND); h.win('f', -7.9, 1.3, opens=(1,)); h.panel('f', -7.9, 1.3, SAND); h.win('l', 0, 1.3); h.french('r', .3, 1.8); H = h.hx; T_ = 'a59f97'
    frontsteps(h, x, 2.0, 1.4, 'd6d2c8', WHITE, rpart=TRIM); h.late.append(lambda: porch(h.S, x, 2.1, 1.5, 32)); deck(h, H, H + 1.9, -1.9, 1.5, 'rfk', T_, 'z'); rail(h, [(H + .06, 1.48), (H + 1.88, 1.48), (H + 1.88, -.6)], 'slats'); rail(h, [(H + 1.88, -1.88), (H + .06, -1.88)], 'slats'); flight(h, H + 1.9, -1.25, 1.1, (1, 0, 0), T_, main=False); backside(h, [(-7.6, 1.3, 0), (-4.4, 1.6, 0), (2.6, .7, 2), (5.0, 1.3, 0), (8.0, 1.1, 0)], -.8); pipes(h, (-9.5, 9.5)); h.late.append(lambda: dish(h.S, (-8.98, 2.5, -HZ), (0, 0, -1))); return h.build()
def red2(lod):      # modern: gabled, a timber panel round the door, a black deck with glass, panels on the roof
    h = Home('red', lod, (False, False), 'render', ('brick', COAL)); x = -1.2; H = h.hx; Z = HZ + 2.12; T_ = '9c9b98'; h.bands = [('f', -2.9, .5, 'timber', lin('dcd6d2'), OWN)]; h.door('f', x, style=1, side=1); h.french('f', 3.4, 2.4, leaves=2, side=0); h.win('f', 7.2, 2.0, 1.3, 2.7, (1, 2, 1), (0, 2)); h.panel('f', 7.2, 2.0, SLATE); h.win('f', -4.6, .7, 1.95, 2.7, (1,), (0,), kind=2); h.win('f', -6.4, 1.2); h.panel('f', -6.4, 1.2, SLATE); h.win('f', -8.7, 1.0, lights=(1, 1)); h.win('l', 0, 1.2); h.win('r', 0, 2.2, 1.3, 2.7, (1, 2, 1), (0, 2))
    deck(h, x - 1.3, 5.6, HZ, Z, 'flr', T_); rail(h, [(x + .56, Z - .02), (5.58, Z - .02), (5.58, HZ + .06)], 'glass'); rail(h, [(x - 1.28, HZ + .06), (x - 1.28, Z - .02)], 'glass'); flight(h, x - .3, Z, 1.6, (0, 0, 1), T_); h.path = (h.path[0], h.path[1]); h.late.append(lambda: (canopy(h.F['f'], x + .2, 2.4, 1.1, 2.68, False), solar(h.S, 3.2, 5, 2, .95))); backside(h, [(-7.8, 1.3, 0), (-4.6, 1.6, 0), (2.2, .7, 2), (4.8, 1.3, 0), (8.0, 1.1, 0)], -.9); pipes(h, (-9.5, 9.5)); box_(h, -2.6, -HZ - .04, (0, 0, -1)); return h.build()
# ---------------------------------------------------------------- green: 60 x 20 ft
def green1(lod):      # a wing with glass doors under its gable, and a black deck with glass in front of it; beige panels
    h = Home('green', lod, (False, False), 'render', ('brick', COAL)); H = h.hx; x = -1.3; c = -7.0; T_ = 'a3a29f'; Zb = HZ + .55; Z = HZ + 2.2
    def fill(F, holes): holes.append((-1.5, 1.5, FL + .03, 2.7)); return [lambda: french(F, 0, 3.0, side=.7)]
    h.bump(c, 4.9, .55, fill, 31, 1.25); h.door('f', x, side=1, style=2); [(h.win('f', u, w, y, 2.7, l, o, t), h.panel('f', u, w, BEIGE)) for u, w, y, l, o, t in ((1.7, 1.3, 1.6, (1, 1), (0,), 0), (4.6, 1.8, 1.35, (1, 1, 1), (0, 2), .32), (7.6, 1.8, 1.35, (1, 1, 1), (0, 2), .32), (10.4, 1.2, 1.6, (1, 1), (1,), 0))]; h.win('f', -10.7, .8, 1.6, 2.7, (1,), (0,)); h.win('l', 0, 1.4); h.win('r', 0, 1.8, 1.35, 2.7, (1, 1, 1), (0, 2), .32)
    deck(h, c - 2.45, c + 2.45, Zb, Z, 'flr', T_); rail(h, [(c - .7, Z - .02), (c - 2.43, Z - .02), (c - 2.43, Zb + .06)], 'glass'); rail(h, [(c + 2.43, Zb + .06), (c + 2.43, Z - .02), (c + .7, Z - .02)], 'glass'); frontsteps(h, x + .2, 1.8, 1.2); keep = h.path; flight(h, c, Z, 1.3, (0, 0, 1), T_, main=False); h.path = keep
    h.late.append(lambda: porch(h.S, x + .2, 1.9, 1.3)); backside(h, [(-9.8, 1.3, 0), (-6.8, 1.6, 0), (-3.6, .7, 2), (2.4, 1.6, 0), (6.0, .7, 2), (9.4, 1.3, 0)], -.9); pipes(h, (-11.45, 11.45)); h.late.append(lambda: (velux(h.S, 3.2, 2.6), velux(h.S, 5.6, 2.6), dish(h.S, (10.85, 2.5, -HZ), (0, 0, -1)))); return h.build()
def green2(lod):      # hipped, a bay, a little gable over the door, and a long glass deck in front
    h = Home('green', lod, (True, True), 'render', ('brick', COAL)); H = h.hx; x = -2.2; Z = HZ + 2.0; T_ = 'a09f9c'; h.door('f', x, style=1, side=-1); h.bands.append(('f', x - 1.42, x + 1.0, 'lap', lin(BEIGE), OWN)); h.french('f', 1.6, 1.8); h.win('f', 4.6, 1.8, 1.35, 2.7, (1, 1, 1), (0, 2), .32); h.panel('f', 4.6, 1.8, BEIGE); h.french('f', 8.6, 3.2, side=.75); h.bay('f', -6.0, 3.0, out=.55, splay=.5, y0=1.4, lights=(1, 1, 1), top=.34); h.win('f', -9.7, 1.4); h.panel('f', -9.7, 1.4, BEIGE); h.win('l', 0, 1.4); h.win('r', 0, 2.0, 1.35, 2.7, (1, 2, 1), (0, 2), .32)
    deck(h, x - 1.6, H - .5, HZ, Z, 'flr', T_); rail(h, [(x - 1.58, HZ + .06), (x - 1.58, HZ + .32)], 'glass'); rail(h, [(x - 1.58, Z - .3), (x - 1.58, Z - .02), (H - .52, Z - .02), (H - .52, HZ + .06)], 'glass'); flight(h, x - 1.6, HZ + 1.0, 1.3, (-1, 0, 0), T_); h.late.append(lambda: gablet(h.S, x - .21, 2.42, lin(BEIGE))); backside(h, [(-9.6, 1.3, 0), (-6.4, 1.6, 0), (-3.4, .7, 2), (2.6, 1.6, 0), (6.2, .7, 2), (9.4, 1.3, 0)], -.6); pipes(h, (-11.45, 11.45)); h.late.append(lambda: gas(h.S, 4.6, -HZ, (0, 0, -1))); return h.build()
# ---------------------------------------------------------------- pink: 65 x 20 ft
def pink1(lod):      # the grand one: two wings, a wide portico between, red brick
    h = Home('pink', lod, (True, True), 'render', ('brick', REDB), (None, TRIM)); H = h.hx; x = 0
    def fill(F, holes): holes.append((-1.4, 1.4, 1.25, 2.7)); return [lambda: window(F, 0, 2.8, 1.25, 2.7, (1, 1, 1, 1), (0, 3), .36)]
    h.bump(-8.2, 4.8, .55, fill, 31, 1.0); h.bump(8.2, 4.8, .55, fill, 31, 1.0); h.door('f', x, 1.05, side=0, style=0); [(h.win('f', s * u, w, y, 2.7, l, o, t), h.panel('f', s * u, w, SAND)) for s in (-1, 1) for u, w, y, l, o, t in ((3.9, 1.6, 1.35, (1, 1), (0,), .32), (12.4, 1.2, 1.6, (1, 1), (1,), 0))]; h.french('r', 0, 1.9); h.win('l', 0, 1.5)
    frontsteps(h, x, 2.6, 1.5, 'dcd3c4', WHITE, rpart=TRIM); h.late.append(lambda: porch(h.S, x, 2.7, 1.6, 31)); flight(h, H, 0, 2.0, (1, 0, 0), 'dcd3c4', WHITE, 'kerb', main=False, rpart=TRIM); backside(h, [(-11.6, 1.3, 0), (-8.4, 1.6, 0), (-5.2, .7, 2), (-2.8, 1.3, 0), (3.2, 1.6, 0), (6.6, .7, 2), (9.6, 1.3, 0), (12.2, 1.1, 0)], .2); pipes(h, (-13.4, 13.4)); return h.build()
def pink2(lod):      # the lodge: a glass gable, slate panels, a glass deck round the end
    h = Home('pink', lod, (False, False), 'render', ('brick', COAL)); H = h.hx; x = -1.0; Z = HZ + 2.1; T_ = '9c9b98'; h.bands = [('f', -3.2, 1.2, 'lap', lin(SLATE), OWN)]; h.door('f', x, style=1, side=1); h.french('f', 5.2, 3.2, side=.75); h.french('f', 10.6, 2.0); h.win('f', 2.3, 1.2, opens=(1,)); h.win('f', -4.6, 1.2); h.win('f', -7.2, .7, 1.95, 2.7, (1,), (0,), kind=2); h.win('f', -9.4, 1.5); h.panel('f', -9.4, 1.5, SLATE); h.win('f', -12.2, 1.3, opens=(1,)); h.panel('f', -12.2, 1.3, SLATE); h.win('l', 0, 1.5)
    h.holes['r'].append((-2.4, 2.4, FL + .03, 2.7)); A = EAVE + 1.36; h.apex['r'] = (2.4, A); h.late.append(lambda: cath(h, 'r', 2.4, A)); deck(h, x - 1.7, H + 1.95, HZ, Z, 'flr', T_); deck(h, H, H + 1.95, -HZ + .6, HZ, 'rk', T_); e = H + 1.93; rail(h, [(x - 1.68, HZ + .06), (x - 1.68, HZ + .32)], 'glass'); rail(h, [(x - 1.68, Z - .3), (x - 1.68, Z - .02), (e, Z - .02), (e, -HZ + .62), (H + .05, -HZ + .62)], 'glass'); flight(h, x - 1.7, HZ + 1.0, 1.3, (-1, 0, 0), T_)
    h.late.append(lambda: (porch(h.S, x + .2, 2.3, 1.5, 30), velux(h.S, 4.0, 2.7), velux(h.S, 6.4, 2.7), velux(h.S, 8.8, 2.7))); backside(h, [(-11.4, 1.6, 0), (-8.0, 1.3, 0), (-4.6, .7, 2), (2.6, 1.6, 0), (6.0, .7, 2), (8.6, 1.3, 0), (11.6, 1.3, 0)], -.8); pipes(h, (-13.4,)); h.late.append(lambda: dish(h.S, (-12.85, 2.5, -HZ), (0, 0, -1))); return h.build()
DESIGNS = [blue1, blue2, yellow1, yellow2, red1, red2, green1, green2, pink1, pink2]

# ---------------------------------------------------------------- how much sky each corner sees
G_ = np.random.default_rng(5); _u, _v = (np.arange(56) + .5) / 56, (np.arange(56) * .6180339887) % 1; RAYS = np.stack([np.sqrt(_u) * np.cos(2 * np.pi * _v), np.sqrt(_u) * np.sin(2 * np.pi * _v), np.sqrt(1 - _u)], 1)
def shade(S, tree, far=2.4):
    memo = {}; out = np.ones(len(S.P)); hard = tree.ray_cast
    def see(p, n):
        k = (round(p[0], 2), round(p[1], 2), round(p[2], 2), round(n[0], 1), round(n[1], 1), round(n[2], 1))
        if k in memo: return memo[k]
        a = nrm(np.cross(n, UP if abs(n[1]) < .9 else v3(1, 0, 0))); b = np.cross(n, a); D = RAYS[:, :1] * a + RAYS[:, 1:2] * b + RAYS[:, 2:] * n; s = 0.0; P = Vector(p)
        for d in D:
            q = hard(P, Vector(d), far); o = 0.0
            if q[0] is not None: o = 1 - (q[3] / far) ** 1.2
            elif d[1] < -.02 and p[1] / -d[1] < 6: o = .3
            s += 1 - o
        memo[k] = s / len(D); return memo[k]
    for b, n, no in S.F:
        if no: continue
        P = np.array(S.P[b:b + n]); c = P.mean(0); N_ = [np.asarray(S.N[b + i]) for i in range(n)]
        if S.lod == 2: w = np.random.default_rng(b).dirichlet(np.ones(n) * 1.5, 7); m = np.mean([see(np.dot(q, P) + N_[0] * .04, N_[0]) for q in w]); out[b:b + n] = m; continue
        big = np.linalg.norm(P.max(0) - P.min(0)) > .6; off = .1 if big else .014      # (a big piece looks out from past the frames and boards beside it, or a corner by a window would darken the whole wall)
        round_ = max(np.linalg.norm(q - N_[0]) for q in N_) > .05
        for i in range(n): t = (c - P[i]) * (not round_); l = np.linalg.norm(t); out[b + i] = see(P[i] + t / (l + 1e-9) * min(.05 if big else .02, l * .15) + N_[i] * off, N_[i])
    return np.clip(.44 + .68 * out, 0, 1)

def count(f):      # (which pieces of a design cost what)
    for lod in (0, 1, 2):
        GL.clear(); S = f(lod).S; c = {}
        for a, b_, d in S.I: k = (T[S.L[a]]['n'], S.K[a]); c[k] = c.get(k, 0) + 1
        print(f.__name__, lod, len(S.I), sorted(((v, *k) for k, v in c.items()), reverse=True)[:9])
def main():
    if os.environ.get('COUNT'): [[f(k) for k in range(3)] for f in DESIGNS]; print({b: BAD.count(b) for b in set(BAD)}); return [count(f) for f in DESIGNS]
    want = sys.argv[1:]; blobs, o, D, rows = [], 0, {}, []
    def put(a):
        nonlocal o; b = a.tobytes(); b += b'\0' * ((4 - len(b) % 4) % 4); blobs.append(b); o += len(b); return o - len(b)
    for f in DESIGNS:
        if want and f.__name__ not in want: continue
        R_ = {}; tree = None; tri = {}
        for lod, nm in enumerate(('near', 'mid', 'far')):
            GL.clear(); h = f(lod); S = h.S; P = np.array(S.P); I = np.array(S.I)
            if lod == 0: tree = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(q) for q in t) for t in I]); gl = [list(q) for q in GL]; keep = h
            ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); I = I[ar > 1e-7]
            ao = shade(S, tree); C = np.array(S.C); g = np.array(S.K) == GLASS; g2 = np.array(S.K) == GLOW; C = np.where((g | g2)[:, None], C, C * ao[:, None]); UV = np.array(S.UV, 'f8')
            for b, n, no in S.F:      # (each piece's picture near its own nought: small numbers)
                if not no: UV[b:b + n] -= np.floor(UV[b:b + n].mean(0)); 
            lo, hi = P.min(0), P.max(0); d = hi - lo; ul, uh = UV.min(0), UV.max(0); ud = np.maximum(uh - ul, 1e-6); N_ = np.array(S.N); N_ = N_ / np.linalg.norm(N_, axis=1, keepdims=True); used = np.unique(I); assert len(P) < 65536
            R_[nm] = dict(n=len(P), t=len(I), lo=[round(float(x), 5) for x in lo], d=[round(float(x), 5) for x in d], ul=[round(float(x), 5) for x in ul], ud=[round(float(x), 5) for x in ud], p=put(np.round((P - lo) / d * 65535).astype('<u2')), k=put(np.round(np.c_[N_, np.zeros(len(N_))] * 127).astype('i1')), u=put(np.round((UV - ul) / ud * 65535).astype('<u2')), c=put(np.round(np.clip(np.c_[C, np.ones(len(C))], 0, 1) * 255).astype('u1')), w=put(np.stack([np.array(S.L), np.array(S.K), np.zeros(len(P)), np.zeros(len(P))], 1).astype('u1')), i=put(I.astype('<u2'))); tri[nm] = len(I)
        if gl: q = np.array(gl); n = nrm(np.cross(q[0, 1] - q[0, 0], q[0, 2] - q[0, 0])); NN = np.concatenate([np.repeat(nrm(np.cross(a[1] - a[0], a[2] - a[0]))[None], 4, 0) for a in q]); P = q.reshape(-1, 3); I = np.concatenate([np.array([[0, 1, 2], [0, 2, 3]]) + 4 * k for k in range(len(q))]); lo, hi = P.min(0), P.max(0); d = np.maximum(hi - lo, 1e-6); R_['glass'] = dict(n=len(P), t=len(I), lo=[round(float(x), 5) for x in lo], d=[round(float(x), 5) for x in d], p=put(np.round((P - lo) / d * 65535).astype('<u2')), k=put(np.round(np.c_[NN, np.zeros(len(NN))] * 127).astype('i1')), i=put(I.astype('<u2'))); tri['glass'] = len(I)
        D[f.__name__] = R_; r = lambda v: round(float(v), 3); rd = lambda q: {k: (r(v) if not isinstance(v, (str, bool)) else v) for k, v in q.items()}; far = max(R_['near']['lo'][2] + R_['near']['d'][2], 0)
        rows.append(dict(id=f.__name__, key=h.key, size=[h.L, DEEP], solids=[rd(q) for q in keep.solids], path=dict(x=r(keep.path[0]), z=r(keep.path[1])), door=dict(x=r(keep.door_[0]), y=FL, z=r(keep.door_[2])), plate=dict(x=r(keep.plate[0]), y=r(keep.plate[1]), z=r(keep.plate[2])), reach=dict(x0=r(R_['near']['lo'][0]), x1=r(R_['near']['lo'][0] + R_['near']['d'][0]), z0=r(R_['near']['lo'][2]), z1=r(far), y1=r(R_['near']['lo'][1] + R_['near']['d'][1])), triangles=tri)); print(f.__name__, tri, 'reach', rows[-1]['reach'], flush=True)
    os.makedirs(OUT, exist_ok=True); hd = json.dumps(dict(layers=[t['n'] for t in T], homes=D), separators=(',', ':')).encode(); hd += b' ' * ((4 - len(hd) % 4) % 4); bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(hd)) + hd + b''.join(blobs)); g.close(); d = bio.getvalue(); open(os.path.join(OUT, 'homes.tex'), 'wb').write(d); v = hashlib.sha1(d).hexdigest()[:8]; print(len(d) // 1024, 'KB')
    if os.path.exists(JS): s = open(JS).read(); s = re.sub(r'(/\*<homes>\*/).*?(/\*</homes>\*/)', lambda m: m[1] + 'const FILE = %s, LIST = [\n  %s,\n];' % (json.dumps(v), ',\n  '.join(json.dumps(r, separators=(',', ':')) for r in rows)) + m[2], s, flags=re.S); open(JS, 'w').write(s)
if __name__ == '__main__': main()
