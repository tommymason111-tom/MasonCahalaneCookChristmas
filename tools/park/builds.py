# THE PARK'S OWN BUILDINGS, built by code in the game's metres, each twice: near (as you walk past) and far (past about 40 m).
#   PARK_LAYERS=<layers.json, if it isn't beside this> python builds.py [id...]     (needs numpy and mathutils: the python with bpy)
#   -> assets/park/builds.tex, and the list of them in js/levels/park_builds.js.  (An id or two: only those are made again, the rest are kept.)
# Everything's in each building's own frame: x along Jack King Drive (RY turns it), z towards the south of the map, y up from the ground.
import os, sys, gzip, struct, io, re, hashlib, json, math
import bpy  # (brings mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, 'builds_kit.py')).read())
OUT = os.path.normpath(os.path.join(HERE, '../../assets/park')); JS = os.path.normpath(os.path.join(HERE, '../../js/levels/park_builds.js')); RY = -.187
rect = lambda x, z: [(-x, z), (x, z), (x, -z), (-x, -z)]      # (its walls: 0 south, 1 east, 2 north, 3 west)
CREAM = lin('efe6d2'); BUFF = lin('c0a478'); PAN = lin('96583f'); LAV = lin('8f7bb0')

# ================================================================ the clubhouse, its terrace, its hall, the pool and what's round it: from the family's photos
sys.path.insert(0, HERE); exec(open(os.path.join(HERE, 'builds_weather.py')).read()); exec(open(os.path.join(HERE, 'builds_club.py')).read())

# ================================================================ the sales office: a show home, boarded, dark windows
def sales(far):
    E = 2.95; EGG = lin('bccbc6'); b = Build('sales', far, rect(8.2, 3.0), (-166.15, 120.1), RY, base=('stone', lin('8d8f92'), .4), lay='lap', tint=EGG, top=E - .16); S = b.S; s, e, n, w = b.F; PJ, HW = 1.3, 2.35; wk = dict(wt=EGG, wl='lap', sill=BOARD)
    pf, pr, pl = b.add((-HW, 3.0 + PJ), (HW, 3.0 + PJ)), b.add((HW, 3.0 + PJ), (HW, 3.0)), b.add((-HW, 3.0), (-HW, 3.0 + PJ)); glassdoors(pf, HW, 3.5, 2.5, 2, side=.8, wt=EGG, wl='lap'); [window(s, u, 2.1, .75, 2.5, (1, 1.2, 1), (3, 1), opens=(0, 2), kind=0, **wk) for u in (2.0, 4.6, 11.8, 14.4)]; window(e, 3.0, 2.4, .75, 2.5, (1, 1, 1), (3, 1), opens=(1,), **wk); window(w, 3.0, 2.4, .75, 2.5, (1, 1, 1), (3, 1), opens=(1,), **wk); [window(n, u, 1.6, .95, 2.5, (1, 1), (3, 1), opens=(k % 2,), **wk) for k, u in enumerate((2.0, 5.4, 8.8, 14.4))]; soliddoor(n, 11.8, 1.0, 2.1, lin('2c4a52'), look=.5, wt=EGG, wl='lap'); b.walls()
    R = Part(rect(8.2, 3.0), .42, E, .38); C_ = Part([(-HW, 3.0 + PJ), (HW, 3.0 + PJ), (HW, .3), (-HW, .3)], [None, .5, False, .5], E, [.35, .3, 0, .3]); roof(S, [R, C_], drop=.2); G, top = gablewall(S, C_, 0, E - .16, 'timber', lin('b59a7c')); g = G.L / 2; G.box(g - 1.5, g + 1.5, 2.86, 3.56, 0, .06, 'plain', ANTH, faces='flrtb'); G.sign(g - 1.48, g + 1.48, 2.88, 3.54, .072 if not far else .1, 'sales')
    if not far: [F.box(*((-.02, .1) if k < 0 else (F.L - .1, F.L + .02)), .4, E - .16, 0, .022, 'upvc', BOARD, faces='flr') for F in b.F for k in (-1, 1)]
    [hang(S, R, 0, u, 2.0, .7, 1.0) for u in (2.6, 13.8)]; slab(S, -8.6, 8.6, 3.0, 6.6)
    for x in (-5.1, 5.1): cube(S, (x, 4.2), 3.0, .42, .7, 'timber', lin('8f7a62'), faces='flrk'); S.flat([(x - 1.46, 3.88), (x + 1.46, 3.88), (x + 1.46, 4.52), (x - 1.46, 4.52)], .4, 'gravel', (.34, .23, .15)); [bush(S, (x - 1.1 + i * .73, .58, 4.2), .3, seed=i + int(x), flowers=5 if i % 2 else 0, squash=.9, n=1 if not far else 0) for i in range(4)] if not far else bush(S, (x, .5, 4.2), .3); b.solid(x, 4.2, 3.0, .7, .9)
    [baytree(b, x, 4.72, 1.7) for x in (-2.35, 2.35)]
    for x, nm in ((-6.6, 'poster1'), (6.6, 'poster2')): post_sign(b, x, 5.75, 0, nm, 1.35, .92, .95, both=True)
    flagpole(b, -8.1, 6.0, 5.6, 'flagT', seed=1); flagpole(b, 8.1, 6.0, 5.6, 'flagW', seed=3); [updown(F, u, 2.05) for F, u in ((pf, .3), (pf, 4.4), (s, .5), (s, 15.9), (n, 7.1))]; lantern(n, 11.0); [pipe(F, u, E, .38, drop=.2) for F, u in ((s, .3), (s, 16.1), (n, .3), (n, 16.1))]; aircon(n, 3.7); b.block(n, 3.2, 4.2, .05, .5, .9); cabinet(n, 13.1); lights(S, [(-8.6, E - .25, 3.5), (-2.7, E - .25, 3.5)]); lights(S, [(2.7, E - .25, 3.5), (8.6, E - .25, 3.5)]); F, p_ = profile(C_, 0, 0.0); F.S = S; lights(S, [F.p(u, h - .26, .04) for u, h in p_], sag=0, step=.3); b.block(pf, 0, 2 * HW, -PJ, 0, 3.0); margin(b); return b

# ================================================================ the brick block by Treeside: the workshop and the laundry
def workshop(far):
    E = 3.1; b = Build('workshop', far, rect(3.62, 10.35), (-203.85, 118.83), RY, base=('brick', dim(BRICK, .72), .45), lay='brick', tint=BRICK, top=E - .16); S = b.S; s, e, n, w = b.F; g = lin('3f5f70'); wk = dict(wt=BRICK, wl='brick', tint=BOARD, head=dim(STONE, .85)); dk = dict(wt=BRICK, wl='brick')
    shutter(s, 2.35, 3.2, 2.6, lin('9aa3a8'), **dk); soliddoor(s, 5.75, 1.0, 2.15, g, look=.4, **dk); glassdoors(e, 5.0, 2.0, 2.3, 2, wt=BRICK, wl='brick', tint=BOARD, kind=2); window(e, 2.1, 1.7, 1.0, 2.3, (1, 1), opens=(0,), kind=2, **wk); window(e, 7.9, 1.7, 1.0, 2.3, (1, 1), opens=(1,), kind=2, **wk); soliddoor(e, 11.4, 1.0, 2.15, g, **dk); soliddoor(e, 13.6, 1.9, 2.2, g, 2, louvre=8, **dk); [window(e, u, 1.3, 1.35, 2.3, (1, 1), opens=(0,), kind=2, **wk) for u in (16.6, 19.0)]; [window(w, u, 1.2, 1.55, 2.3, (1, 1), kind=2, opens=(1,), **wk) for u in (2.2, 5.6, 9.0, 12.4, 15.8, 18.8)]; soliddoor(n, 3.6, 1.0, 2.15, g, look=.4, **dk); b.walls(cap=False)
    R = Part(rect(3.62, 10.35), [None, .5, None, .5], E, [.3, .38, .3, .38]); roof(S, [R], 'pantile', lin('6f4a3c'), drop=.2)
    for sd in (0, 2): G, top = gablewall(S, R, sd, E - .16, 'brick', BRICK); vent(G, G.L / 2, 3.85, .55, .45, BOARD)
    if not far:
        for u in (6.5, 9.2, 9.6): c = e.p(u, .55 if u > 9 else 2.55, 0); bar(S, c, c + e.n * .1, .075, 'plain', (.85,) * 3, n=8, caps=True)
        for F, u in ((s, 4.35), (e, 12.45)): c = F.p(u, 2.62, .1); bar(S, F.p(u, 2.62, 0), c, .02, 'plain', ANTH); F.box(u - .14, u + .14, 2.54, 2.7, .1, .17, 'plain', ANTH, faces='flrktb'); F.quad(u - .12, u + .12, 2.56, 2.68, .172, 'plain', lin('fff2d4'), GLOW)
    lantern(e, 3.7); [pipe(F, u, E, .38, drop=.2) for F, u in ((e, .3), (e, 20.4), (e, 10.3), (w, .3), (w, 20.4))]; cabinet(e, 15.1); cabinet(w, 7.3); wheelie(b, 4.15, -6.9, -math.pi / 2, big=True); wheelie(b, 4.15, -8.4, -math.pi / 2, lid=lin('355f8a'), big=True); bench(b, 4.0, 3.0, math.pi / 2, 1.4); slab(S, 3.62, 5.2, -1.6, 9.9, lay='slabs')
    if not far:      # (a stack of pallets, a coil of hose on the wall)
        for k in range(4):
            y = k * .15
            for j in range(5): cube(S, (-2.4, 11.0 + (j - 2) * .23), 1.15, .025, .15, 'deck', lin('b99a72'), y0=y + .115, faces='flrktb')
            for j in range(3): cube(S, (-2.4 + (j - 1) * .5, 11.0), .1, .115, 1.05, 'deck', lin('a5875f'), y0=y, faces='flrk')
        o = w.p(10.7, 1.15, .07); [bar(S, o + w.U * math.cos(a) * r + UP * math.sin(a) * r, o + w.U * math.cos(a + .524) * r + UP * math.sin(a + .524) * r, .02, 'plain', lin('3f7a4a'), n=4) for r in (.17, .22) for a in np.arange(0, 6.28, .5236)]
    b.solid(-2.4, 11.0, 1.2, 1.1, .7); margin(b); return b

# ================================================================ Thorney Bay's reception
def reception(far):
    E = 3.4; b = Build('reception', far, rect(10.9, 8.35), (-272.35, 191.55), RY, base=('brick', BUFF, .95), tint=CREAM, top=E - .18); S = b.S; s, e, n, w = b.F; PJ, HW = 1.8, 3.2; wk = dict(wt=CREAM)
    pf, pr, pl = b.add((HW, -8.35 - PJ), (-HW, -8.35 - PJ)), b.add((-HW, -8.35 - PJ), (-HW, -8.35)), b.add((HW, -8.35), (HW, -8.35 - PJ)); glassdoors(pf, HW, 5.2, 2.6, 2, side=1.45, **wk); [window(n, u, 2.3, .95, 2.6, (1, 1.2, 1), (3, 1), opens=(0, 2), **wk) for u in (2.3, 5.6, 16.2, 19.5)]; [window(e, u, 2.2, .95, 2.6, (1, 1.2, 1), (3, 1), opens=(1,), **wk) for u in (2.4, 6.0, 13.8)]; soliddoor(e, 10.0, 1.05, 2.15, lin('3c5a50'), look=.5, **wk); [window(w, u, 2.2, .95, 2.6, (1, 1.2, 1), (3, 1), opens=(1,), **wk) for u in (2.6, 6.6, 10.6, 14.4)]; [window(s, u, 1.8, .95, 2.6, (1, 1), (3, 1), opens=(k % 2,), **wk) for k, u in enumerate((2.2, 5.6, 9.0, 15.6, 19.2))]; soliddoor(s, 12.4, 1.9, 2.2, lin('3c5a50'), 2, look=.5, **wk); b.walls()
    R = Part(rect(10.9, 8.35), .5, E, .5); C_ = Part([(-HW, -3), (HW, -3), (HW, -8.35 - PJ), (-HW, -8.35 - PJ)], [False, .72, None, .72], E, [0, .4, .45, .4]); roof(S, [R, C_], 'pantile', PAN); G, top = gablewall(S, C_, 2, E - .18, 'render', CREAM); g = G.L / 2; G.box(g - 2.45, g + 2.45, 2.72, 3.5, 0, .07, 'plain', ANTH, faces='flrtb'); G.sign(g - 2.42, g + 2.42, 2.74, 3.48, .082 if not far else .11, 'reception')
    # (glass up in the gable)
    a, yb, ap = 1.95, 3.72, 3.72 + 1.95 * .72; pane(G, -a + g, a + g, yb, ap, .02 if not far else .05, 1, [(g - a, yb), (g + a, yb), (g, ap)]); [G.beam(p, q, .09, 0, .06 if not far else .08, 'upvc', ANTH) for p, q in (((g - a - .06, yb), (g + a + .06, yb)), ((g - a, yb), (g, ap)), ((g + a, yb), (g, ap)), ((g, yb), (g, ap - .05)))]
    [hang(S, R, 2, u, 4.2, .95, 1.35) for u in (4.4, 17.4)]; chimney(S, 5.0, 1.6, 6.2, 9.0, 1.0, .66, 3); slab(S, -7.6, 7.6, -12.3, -8.35); [baytree(b, x, -8.35 - PJ - .5) for x in (-3.0, 3.0)]; bench(b, 5.4, -8.9, math.pi, 1.7); bench(b, -5.6, -8.9, math.pi, 1.7); noticeboard(b, 7.6, -9.6, math.pi); litter(b, 6.9, -8.9)
    x, z = -7.1, -9.5; b.solid(x, z, .55, .55, 1.7)      # (a pillar box)
    if not far: r = lin('b01c22'); lathe(S, (x, 0, z), [(.27, 0), (.27, .12), (.23, .16), (.23, 1.36), (.27, 1.4), (.27, 1.5), (.2, 1.58), (0, 1.62)], 'plain', r, n=16); lathe(S, (x, 0, z), [(.272, 0), (.272, .1)], 'plain', BLACK, n=16); F = Face(S, v3(x, 0, z), v3(-1, 0, 0)); F.box(-.12, .12, 1.22, 1.26, .2, .238, 'plain', BLACK, faces='flrtb'); F.box(-.09, .09, .95, 1.12, .2, .236, 'plain', (.9,) * 3, faces='flrtb')
    else: bar(S, v3(x, 0, z), v3(x, 1.6, z), .24, 'plain', lin('b01c22'), n=6, caps=True)
    flagpole(b, -9.8, -10.6, 6.6, 'flagT', seed=2); flagpole(b, 9.8, -10.6, 6.6, 'flagU', seed=5); [updown(F, u, 2.05) for F, u in ((pf, .3), (pf, 6.1), (n, 3.95), (n, 17.85), (e, 4.2), (w, 4.6), (w, 12.5))]; lantern(s, 11.2); lantern(e, 9.2); [pipe(F, u, E, .5) for F, u in ((n, .3), (n, 21.5), (n, 7.4), (n, 14.4), (s, .3), (s, 21.5), (e, 8.3), (w, 8.6))]; aircon(s, 7.3); aircon(s, 17.4); [b.block(s, u - .5, u + .5, .05, .5, .9) for u in (7.3, 17.4)]; cabinet(s, 10.5); wheelie(b, 11.45, 5.9, -math.pi / 2); wheelie(b, 11.45, 5.2, -math.pi / 2, lid=lin('355f8a'))
    y = E - .27; lights(S, [(11.0, y, -8.98), (3.7, y, -8.98)], step=.42); lights(S, [(-3.7, y, -8.98), (-11.0, y, -8.98)], step=.42); F, p_ = profile(C_, 2, 0.0); F.S = S; lights(S, [F.p(u, h - .28, .04) for u, h in p_], sag=0, step=.32); b.block(pf, 0, 2 * HW, -PJ, 0, 3.3); margin(b); return b

# ================================================================ the car park's kiosk
def kiosk(far):
    E = 2.7; TM = lin('b8b4ac'); b = Build('kiosk', far, rect(2.7, 2.72), (-386.25, 133.9), RY, base=('brick', BRICK, .5), lay='timber', tint=TM, top=E - .16); S = b.S; s, e, n, w = b.F; g = lin('2f5f66'); dk = dict(wt=TM, wl='timber'); shutter(e, 2.72, 2.8, 2.2, lin('d4d8d6'), y0=1.05, **dk); soliddoor(s, 1.3, .95, 2.1, g, look=.5, fr=BOARD, **dk); window(s, 3.7, 1.2, 1.05, 2.1, (1, 1), opens=(0,), tint=BOARD, sill=BOARD, **dk); window(n, 2.7, 1.7, 1.05, 2.1, (1, 1), opens=(1,), tint=BOARD, sill=BOARD, **dk); window(w, 2.7, .9, 1.5, 2.1, (1,), kind=2, tint=BOARD, sill=BOARD, **dk); b.walls()
    R = Part(rect(2.7, 2.72), .62, E, .5); roof(S, [R], tint=SLATE, drop=.18); top = R.h(0, 0); (bar(S, v3(0, top - .1, 0), v3(0, top + .4, 0), .05, 'plain', LEAD, n=8, r1=.02), ball(S, (0, top + .42, 0), .09, LEAD)) if not far else None
    if not far: [F.box(*((-.02, .1) if k < 0 else (F.L - .1, F.L + .02)), .5, E - .16, 0, .024, 'upvc', BOARD, faces='flr') for F in b.F for k in (-1, 1)]
    # the counter, and a striped awning over it
    e.box(1.1, 4.34, .98, 1.05, -.05, .42, 'deck', lin('9b7a56'), faces='flrtb' if not far else 'ft'); ([bar(S, e.p(u, .62, .02), e.p(u, .98, .36), .02, 'plain', ANTH) for u in (1.4, 2.72, 4.04)] if not far else None); n_ = 9; a0, a1 = 1.0, 4.44; y0, y1, d = 2.32, 2.62, 1.15
    for i in range(n_ if not far else 3):
        k = n_ if not far else 3; u0, u1 = a0 + (a1 - a0) * i / k, a0 + (a1 - a0) * (i + 1) / k; c = (TURQ if i % 2 == 0 else (.92,) * 3); P = e.p; S.poly([P(u0, y0, d), P(u1, y0, d), P(u1, y1, .02), P(u0, y1, .02)], 'render', [(0, 0), (.2, 0), (.2, .7), (0, .7)], c); S.poly([P(u1, y0 - .01, d), P(u0, y0 - .01, d), P(u0, y1 - .01, .02), P(u1, y1 - .01, .02)], 'render', [(0, 0), (.2, 0), (.2, .7), (0, .7)], dim(c, .6)); e.box(u0, u1, y0 - .16, y0, d - .01, d, 'render', c, faces='fk')
    [bar(S, e.p(u, 1.9, .02), e.p(u, y0 + .02, d - .05), .012, 'plain', ANTH) for u in (a0 + .06, a1 - .06)] if not far else None; b.block(e, 1.1, 4.34, 0, .45, 1.05); slab(S, 2.7, 4.6, -2.6, 2.6); slab(S, -2.6, 2.7, 2.72, 3.9); lantern(s, 2.15, 1.95); updown(e, .5, 2.0); updown(e, 4.9, 2.0); pipe(w, .3, E, .5, drop=.18); wreath(s, 1.3, 1.42, .005 - .06, .19) if 0 else None; wheelie(b, -3.15, 1.4, math.pi / 2); litter(b, 3.3, -2.1); [bollard(b, 4.7, z) for z in (-2.2, 0, 2.2)]
    if not far: cube(S, (3.55, 2.15), .3, 1.35, .28, 'plain', ANTH, ry=math.pi / 2); F = Face(S, v3(3.55, 0, 2.15), v3(0, 0, -1)); F.box(-.1, .1, 1.0, 1.2, .14, .15, 'plain', lin('9fc6cc'), GLOW, faces='f'); F.box(-.1, .1, .6, .72, .14, .16, 'plain', STEEL, METAL, faces='flrtb'); cube(S, (3.55, 2.15), .38, .06, .4, 'plain', TURQ, y0=1.35, ry=math.pi / 2, faces='flrktb')
    b.solid(3.55, 2.15, .35, .35, 1.4); lights(S, [(3.33, E - .23, 3.25), (3.33, E - .23, -3.25), (-3.2, E - .23, -3.3)], step=.34); lights(S, [(3.33, E - .23, 3.35), (-3.2, E - .23, 3.35)], step=.34); margin(b, w=.3); return b

# ================================================================ the way in off Thorney Bay Road
def entrance(far):
    b = Build('entrance', far, [], (-456.0, 111.3), RY); S = b.S; A_, B_, X0, Z0 = 8.2, 5.6, 3.0, 6.5; TH = .36
    for s in (-1, 1):
        # a white wall that follows the mouth of the road round: at(t) = where its face is, t from the road's end (0) to the far end (1)
        at = lambda t: v3(X0 - A_ * math.sin(t * 1.45), 0, s * (Z0 + B_ * (1 - math.cos(t * 1.45)))); nn = lambda t: (lambda d: nrm(v3(-d[2] * s, 0, d[0] * s) * 1.0))(nrm(at(t + .004) - at(t - .004))); hh = lambda t: 1.1 + 1.35 * (math.sin(min(1, t / .55) * math.pi / 2) ** 1.5 if t < .55 else math.cos((t - .55) / .45 * math.pi / 2 * .72) ** 1.5)
        chk = nn(.5); flip = 1 if chk @ v3(-1, 0, -s) > 0 else -1; nf = lambda t: nn(t) * flip; n = 18 if not far else 10; Ls = [0.0]
        for i in range(n): Ls.append(Ls[-1] + np.linalg.norm(at((i + 1) / n) - at(i / n)))
        def strip(t0, t1, l0, l1, d, ya, yb, lay, tint, back=False, part=OWN, uv=None, noao=False):
            P, Q = at(t0) + nf(t0) * d, at(t1) + nf(t1) * d; y = lambda f, t: f(t) if callable(f) else f; pts = [P + UP * y(ya, t0), Q + UP * y(ya, t1), Q + UP * y(yb, t1), P + UP * y(yb, t0)]; m = M[lay]; uvs = uv or [(l0 / m, y(ya, t0) / m), (l1 / m, y(ya, t1) / m), (l1 / m, y(yb, t1) / m), (l0 / m, y(yb, t0) / m)]; k = -1 if back else 1; N_ = [nf(t0) * k, nf(t1) * k, nf(t1) * k, nf(t0) * k]; f = np.cross(pts[1] - pts[0], pts[2] - pts[0])
            if f @ N_[0] < 0: pts, uvs, N_ = pts[::-1], uvs[::-1], N_[::-1]
            S.poly(pts, lay, uvs, tint, part, n=N_[0], normals=N_, noao=noao)
        base = .3
        for i in range(n):
            t0, t1, l0, l1 = i / n, (i + 1) / n, Ls[i], Ls[i + 1]; strip(t0, t1, l0, l1, .03, 0, base, 'brick', BRICK); strip(t0, t1, l0, l1, 0, base, hh, 'render', RENDER, noao=far); strip(t0, t1, l0, l1, -TH, 0, hh, 'render', RENDER, True); c0, c1 = .06, -TH - .06; hi = lambda t: hh(t) + .1; strip(t0, t1, l0, l1, c0, hh, hi, 'render', STONE); strip(t0, t1, l0, l1, c1, hh, hi, 'render', STONE, True)
            for a, y, up in ((hi, 1, UP), (hh, -1, -UP)) if not far else ((hi, 1, UP),): P = [at(t0) + nf(t0) * c0 + UP * a(t0), at(t1) + nf(t1) * c0 + UP * a(t1), at(t1) + nf(t1) * c1 + UP * a(t1), at(t0) + nf(t0) * c1 + UP * a(t0)]; P = P if np.cross(P[1] - P[0], P[2] - P[0]) @ up > 0 else P[::-1]; S.poly(P, 'render', [(l0 / 1.6, 0), (l1 / 1.6, 0), (l1 / 1.6, .3), (l0 / 1.6, .3)], STONE, n=up)
        # a pier at each end
        for t, h in ((0, 1.35), (1, 1.55)): p = at(t) - nf(t) * TH / 2; a = math.atan2(-nf(t)[0], -nf(t)[2]) ; cube(S, (p[0], p[2]), .62, h, .62, 'render', RENDER, ry=a, y0=0, faces='flrk'); cube(S, (p[0], p[2]), .66, .3, .66, 'brick', BRICK, ry=a, faces='flrkt'); cube(S, (p[0], p[2]), .76, .09, .76, 'render', STONE, ry=a, y0=h, faces='flrktb' if not far else 'flrkt'); (lantern_top(S, p + UP * (h + .09))) if not far else None; b.solid(p[0], p[2], .76, .76, h + .5, a)
        # the sign, following the wall
        t0, t1, k = .39, .71, 8 if not far else 3; a0, v0, a1, v1 = SHEET['logo']; L = sum(np.linalg.norm(at(t0 + (t1 - t0) * (i + 1) / 40) - at(t0 + (t1 - t0) * i / 40)) for i in range(40)); Hs = L * 312 / 600; y0 = .4; e = .05 if not far else .08; order = 1 if s < 0 else -1; bk = lambda i: t0 + (t1 - t0) * i / k
        for i in range(k):
            f0, f1 = i / k, (i + 1) / k; lr = np.cross(UP, nf(bk(i))); fwd = (at(bk(i + 1)) - at(bk(i))) @ np.cross(UP, nf(bk(i))) > 0; g = (lambda f: a0 + (a1 - a0) * f) if fwd else (lambda f: a1 - (a1 - a0) * f); strip(bk(i), bk(i + 1), 0, 1, e + .004, y0, y0 + Hs, 'plain', WHITE, part=SIGN, uv=[(g(f0), v0), (g(f1), v0), (g(f1), v1), (g(f0), v1)])
            if not far:
                for ya, yb, up in ((y0 + Hs, y0 + Hs, UP), (y0, y0, -UP)): P = [at(bk(i)) + UP * ya, at(bk(i + 1)) + UP * ya, at(bk(i + 1)) + nf(bk(i + 1)) * e + UP * ya, at(bk(i)) + nf(bk(i)) * e + UP * ya]; P = P if np.cross(P[1] - P[0], P[2] - P[0]) @ up > 0 else P[::-1]; S.poly(P, 'plain', [(0, 0)] * 4, TURQ, n=up)
        # planting at its feet: a bed with a stone edge, low evergreens, winter flowers, small lamps shining up
        n2 = 12 if not far else 4
        for i in range(n2):
            u0, u1 = .04 + .92 * i / n2, .04 + .92 * (i + 1) / n2; w = lambda t: .45 + .85 * math.sin(min(1, max(0, t)) * math.pi) ** .6; P = [at(u0) + nf(u0) * w(u0) + UP * .06, at(u1) + nf(u1) * w(u1) + UP * .06, at(u1) + UP * .06, at(u0) + UP * .06]; P = P if np.cross(P[1] - P[0], P[2] - P[0])[1] > 0 else P[::-1]; S.poly(P, 'gravel', [(p[0] / 1.5, p[2] / 1.5) for p in P], (.34, .23, .15), n=UP)
            if not far: a, c = at(u0) + nf(u0) * w(u0), at(u1) + nf(u1) * w(u1); d = nrm(c - a); F = Face(S, a, d); (F if F.n @ nf(u0) > 0 else Face(S, c, -d)).box(0, np.linalg.norm(c - a), 0, .1, -.07, .05, 'kerb', faces='fkt')
        rg = np.random.default_rng(3 + s); m = 22 if not far else 7
        for i in range(m): t = .06 + .88 * (i + .5) / m; p = at(t) + nf(t) * (.3 + (.55 if i % 2 else 0) * math.sin(t * math.pi)); r = rg.uniform(.17, .27) * (1.25 if i % 2 == 0 else 1); bush(S, p + UP * r * .55, r, seed=i, n=0 if i % 2 else 1, flowers=4 if i % 2 else 0, squash=.8, tint=((.95, 1, .8), (.75, .95, .75), (.9, .85, 1))[i % 3])
        for t in np.arange(.08, .95, .11): p = at(t) - nf(t) * TH / 2; f = nf(t); u = np.cross(UP, f); b.solid(p[0], p[2], 1.15, TH + .1, hh(t) + .1, math.atan2(-u[2], u[0]))
        # flags behind it
        for i, nm in enumerate((('flagT', 'flagU', 'flagW') if s < 0 else ('flagW', 'flagT', 'flagT'))[:3 if s < 0 else 2]): p = v3(X0 - .2 - i * 2.2, 0, s * (Z0 + 2.7 + i * 1.5)); flagpole(b, p[0], p[2], 6.8, nm, -.15, w=1.7, seed=i + s)
        # the barrier: its box, its arm up; the arm's red and white
        x, z = 6.2, s * 5.75; cube(S, (x, z), .36, 1.05, .36, 'upvc', (.86,) * 3, faces='flrk'); cube(S, (x, z), .4, .07, .4, 'plain', ANTH, y0=1.05, faces='flrktb'); b.solid(x, z, .42, .42, 1.3); p = v3(x, .92, z - s * .0) + v3(.24, 0, 0); a = math.radians(83); d = v3(0, math.sin(a), -s * math.cos(a)); L = 4.7; k = 9 if not far else 5
        for i in range(k): bar(S, p + d * L * i / k, p + d * L * (i + 1) / k, .045, 'plain', lin('c4202c') if i % 2 == 0 else (.9,) * 3, caps=i == k - 1)
        if not far: bar(S, p - d * .55, p, .06, 'plain', ANTH, caps=True); bar(S, p - d * .55 + d * 1e-3, p - d * .56, .06, 'plain', ANTH, caps=True); bar(S, v3(x, .92, z), v3(x + .3, .92, z), .07, 'plain', ANTH, n=8, caps=True); bar(S, v3(x, 1.12, z), v3(x, 1.24, z), .06, 'plain', lin('ffb84a'), GLOW, 8, True)
    # the box you talk to; the signs just inside: five miles an hour, residents and guests
    x, z = 3.9, -5.9; cube(S, (x, z), .3, 1.3, .22, 'plain', ANTH, ry=math.pi / 2, faces='flrkt'); F = Face(S, v3(x, 0, z), v3(0, 0, 1)); (F.box(-.1, .1, 1.0, 1.2, .11, .12, 'plain', STEEL, METAL, faces='flrtb'), [F.box(-.06 + .045 * i, -.03 + .045 * i, .88 - .045 * j, .91 - .045 * j, .11, .118, 'plain', (.8,) * 3, faces='f') for i in range(3) for j in range(3)], F.box(-.03, .03, 1.08, 1.14, .12, .125, 'plain', lin('8fe08a'), GLOW, faces='f')) if not far else None; b.solid(x, z, .3, .3, 1.3)
    post_sign(b, 9.2, -6.5, -math.pi / 2, 'mph', .75, .75, 1.75, posts=1, tint=GREY, round_=True); post_sign(b, 10.8, -6.9, -math.pi / 2, 'guests', 1.35, .7, .95); post_sign(b, 9.2, 6.5, -math.pi / 2, 'mph', .75, .75, 1.75, posts=1, tint=GREY, round_=True)
    # posts and rail along the edge of the grass, off each wall's far end
    return b
def lantern_top(S, p):      # (a lamp on a pier)
    bar(S, p, p + UP * .1, .05, 'plain', BLACK, n=6); bar(S, p + UP * .1, p + UP * .34, .09, 'plain', lin('ffe2b0'), GLOW, 4, r1=.12); bar(S, p + UP * .34, p + UP * .5, .16, 'plain', BLACK, n=4, r1=.02)
    for a in range(4): t = math.pi / 4 + a * math.pi / 2; q = lambda r: v3(math.cos(t), 0, math.sin(t)) * r; bar(S, p + UP * .1 + q(.125), p + UP * .34 + q(.17), .009, 'plain', BLACK, n=3)

ALL = [clubhouse, terrace, annexe, changing, pool, lawnside, bares, sales, workshop, reception, kiosk, entrance]

# ---------------------------------------------------------------- how much sky each corner sees
def light(S, K, C):      # (a piece lighter than its picture: its colour's kept in fours, and says so)
    for b, n, no in S.F:
        if K[b] == OWN and (C[b:b + n].max() > 1.004 or T[S.L[b]]['n'] in getattr(S, 'soft', ())): K[b:b + n] = BRIGHT; C[b:b + n] /= 4      # (soft: pictures to be drawn that way whatever their colour)
RN = 48; _u, _v = (np.arange(RN) + .5) / RN, (np.arange(RN) * .6180339887) % 1; RAYS = np.stack([np.sqrt(_u) * np.cos(2 * np.pi * _v), np.sqrt(_u) * np.sin(2 * np.pi * _v), np.sqrt(1 - _u)], 1)
def shade(S, tree, reach=2.6):
    memo = {}; out = np.ones(len(S.P)); hard = tree.ray_cast
    def see(p, n):
        k = (round(p[0], 2), round(p[1], 2), round(p[2], 2), round(n[0], 1), round(n[1], 1), round(n[2], 1))
        if k in memo: return memo[k]
        a = nrm(np.cross(n, UP if abs(n[1]) < .9 else v3(1, 0, 0))); b = np.cross(n, a); D = RAYS[:, :1] * a + RAYS[:, 1:2] * b + RAYS[:, 2:] * n; s = 0.0; P = Vector(p)
        for d in D:
            q = hard(P, Vector(d), reach); o = 0.0
            if q[0] is not None: o = 1 - (q[3] / reach) ** 1.2
            elif d[1] < -.02 and p[1] / -d[1] < 6: o = .3
            s += 1 - o
        memo[k] = s / len(D); return memo[k]
    for b, n, no in S.F:
        if no and no != 2: continue      # (2: small squares, each corner looked at even from far off)
        P = np.array(S.P[b:b + n]); c = P.mean(0); N_ = [np.asarray(S.N[b + i]) for i in range(n)]
        if S.far and no != 2: w = np.random.default_rng(b).dirichlet(np.ones(n) * 1.5, 6); out[b:b + n] = np.mean([see(np.dot(q, P) + N_[0] * .06, N_[0]) for q in w]); continue
        for i in range(n): t = c - P[i]; l = np.linalg.norm(t); out[b + i] = see(P[i] + t / (l + 1e-9) * min(.02, l * .15) + N_[i] * .014, N_[i])
    return np.clip(.34 + .74 * out ** .8, 0, 1)

def main():
    want = sys.argv[1:]; WORK = os.environ.get('PARK_WORK') or os.path.join(HERE, 'work'); os.makedirs(WORK, exist_ok=True); import pickle
    for f in ALL:
        if want and f.__name__ not in want: continue
        res = {}; tree = None; r = lambda v: round(float(v), 3)
        for far, nm in ((False, 'near'), (True, 'far')):
            b = f(far); S = b.S; P = np.array(S.P); I = np.array(S.I)
            if not far: tree = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(q) for q in t) for t, in zip(I)]); keep = b; reach = float(np.hypot(P[:, 0], P[:, 2]).max())
            ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); I = I[ar > 1e-7]; ao = shade(S, tree); K = np.array(S.K); C = np.array(S.C, 'f8'); keepc = np.isin(K, (GLASS, GLOW, CLEAR)); C = np.where(keepc[:, None], C, C * ao[:, None]); UV = np.array(S.UV, 'f8'); N_ = np.array(S.N, 'f8'); light(S, K, C); N_ /= np.linalg.norm(N_, axis=1, keepdims=True) + 1e-12
            for s, n, no in S.F:      # (each piece's picture near its own nought: small numbers)
                if K[s] not in (GLASS, SIGN, CLEAR): UV[s:s + n] -= np.floor(UV[s:s + n].mean(0))
            for part, pick in (('', (K != SIGN) & (K != CLEAR)), ('sign', K == SIGN), ('glass', K == CLEAR)):
                use = pick[I[:, 0]]; J = I[use]
                if not len(J): continue
                ids, inv = np.unique(J, return_inverse=True); J = inv.reshape(-1, 3); assert len(ids) < 65536; res[nm + part] = dict(P=P[ids], N=N_[ids], UV=UV[ids], C=C[ids], L=np.array(S.L)[ids], K=np.where(K[ids] == CLEAR, GLASS, K[ids]), I=J)
        for S in [keep.leaf] if hasattr(keep, 'leaf') else []:      # (a door's leaf: a shape of its own, and its glass)
            P, N_, UV, C, K, I, La = (np.array(q) for q in (S.P, S.N, S.UV, S.C, S.K, S.I, S.L)); UV = UV.astype('f8'); C = C.astype('f8'); light(S, K, C)
            for s, n, no in S.F: UV[s:s + n] -= np.floor(UV[s:s + n].mean(0)) if K[s] != CLEAR else 0
            for part, pick in (('leaf', K != CLEAR), ('leafglass', K == CLEAR)): J = I[pick[I[:, 0]]]; ids, inv = np.unique(J, return_inverse=True); res[part] = dict(P=P[ids], N=N_[ids], UV=UV[ids], C=C[ids], L=La[ids], K=np.where(K[ids] == CLEAR, GLASS, K[ids]), I=inv.reshape(-1, 3))
        b = keep; res['row'] = dict(id=b.id, x=b.o[0], z=b.o[1], ry=b.ry, r=r(math.ceil(reach * 10) / 10), solids=b.solids, **{k: getattr(b, k) for k in ('water', 'doors') if hasattr(b, k)}); pickle.dump(res, open(os.path.join(WORK, 'b_' + f.__name__ + '.pkl'), 'wb')); print(f.__name__, {k: len(v['I']) for k, v in res.items() if k != 'row'}, 'reach', res['row']['r'], 'solids', len(b.solids), flush=True)
    # ---- all of them in one file
    blobs, o, D, rows = [], 0, {}, []
    def put(a):      # (each column by itself, each number as how far it is from the one before, its high bytes and then its low ones: it squeezes to about half)
        nonlocal o; a = np.asarray(a); a = a.reshape(len(a), -1); a = a.view({1: 'u1', 2: '<u2'}[a.dtype.itemsize]); e = np.diff(a, axis=0, prepend=a[:1] * 0).T.ravel(); b = e.tobytes() if a.dtype.itemsize == 1 else (e >> 8).astype('u1').tobytes() + (e & 255).astype('u1').tobytes(); blobs.append(b); o += len(b); return o - len(b)
    for f in ALL:
        p = os.path.join(WORK, 'b_' + f.__name__ + '.pkl')
        if not os.path.exists(p): continue
        res = pickle.load(open(p, 'rb')); row = res.pop('row'); D[row['id']] = q = {}; row['triangles'] = {k: len(v['I']) for k, v in res.items()}; rows.append(row); g = lambda v: [round(float(x), 5) for x in v]
        # (places to the millimetre)
        for k, m in res.items(): lo, hi = m['P'].min(0), m['P'].max(0); d = np.maximum(hi - lo, 65.535); ul, uh = m['UV'].min(0), m['UV'].max(0); ud = np.maximum(uh - ul, 8 if k.endswith('sign') else 32); n = len(m['P']); q[k] = dict(n=n, t=len(m['I']), lo=g(lo), d=g(d), s=g(hi - lo), ul=g(ul), ud=g(ud), p=put(np.round((m['P'] - lo) / d * 65535).astype('<u2')), k=put(np.round(np.c_[m['N'], np.zeros(n)] * 127).astype('i1')), u=put(np.round((m['UV'] - ul) / ud * 65535).astype('<u2')), c=put(np.round(np.clip(np.c_[m['C'], np.ones(n)], 0, 1) * 255).astype('u1')), w=put(np.stack([m['L'], np.where(m['K'] == SIGN, 0, m['K']), np.zeros(n), np.zeros(n)], 1).astype('u1')), i=put(m['I'].astype('<u2').reshape(-1, 1)))
    os.makedirs(OUT, exist_ok=True); hd = json.dumps(dict(layers=[t['n'] for t in T], builds=D), separators=(',', ':')).encode(); hd += b' ' * ((4 - len(hd) % 4) % 4); bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(hd)) + hd + b''.join(blobs)); g.close(); d = bio.getvalue(); open(os.path.join(OUT, 'builds.tex'), 'wb').write(d); v = hashlib.sha1(d).hexdigest()[:8]; print(len(d) // 1024, 'KB; triangles near', sum(r['triangles']['near'] for r in rows), 'far', sum(r['triangles']['far'] for r in rows))
    if os.path.exists(JS): s = open(JS).read(); s = re.sub(r'(/\*<builds>\*/).*?(/\*</builds>\*/)', lambda m: m[1] + 'const FILE = %s, LIST = [\n  %s,\n];' % (json.dumps(v), ',\n  '.join(json.dumps(r, separators=(',', ':')) for r in rows)) + m[2], s, flags=re.S); open(JS, 'w').write(s)
if __name__ == '__main__': main()
