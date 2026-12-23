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

# ================================================================ the clubhouse
def clubhouse(far):
    A = [(-13.45, 5.06), (5.41, 5.06), (5.41, 13.79), (13.45, 13.79), (13.45, -7.22), (6.9, -12.36), (-4.77, -13.79), (-13.45, -9.45)]; E, Z0, HW, PJ = 3.5, -.95, 3.7, 1.5; X = 13.45; b = Build('clubhouse', far, A, (-269.46, 72.61), RY, top=E - .18); S = b.S; south, inner, wing, east, ne, north, nw, west = b.F
    # the porch: the front gable stands forward on two broad piers, the doors back in the shade between them
    pf, pr, pl = b.add((X + PJ, Z0 + HW), (X + PJ, Z0 - HW)), b.add((X + PJ, Z0 - HW), (X, Z0 - HW)), b.add((X, Z0 + HW), (X + PJ, Z0 + HW)); O = 1.95; j1, j2 = b.add((X + PJ, Z0 + O), (X, Z0 + O)), b.add((X, Z0 - O), (X + PJ, Z0 - O)); H = 2.82; pf.holes.append((HW - O, HW + O, 0, H)); b.tops[b.F.index(j1)] = b.tops[b.F.index(j2)] = H; uD = 13.79 - Z0
    S.poly([v3(X, H, Z0 + O), v3(X + PJ, H, Z0 + O), v3(X + PJ, H, Z0 - O), v3(X, H, Z0 - O)], 'upvc', [(0, 0), (1.5, 0), (1.5, 3.9), (0, 3.9)], dim(BOARD, .95), n=-UP); wall(east, uD - O, uD + O, 2.66, H, []) if 0 else None
    glassdoors(east, uD, 3.3, 2.66, 2, side=.62); [window(pf, u, .95, .95, 2.5) for u in (.875, 2 * HW - .875)]
    if far: pf.quad(HW - O, HW + O, 0, H, .03, 'plain', lin('24262a')); pane(pf, HW - 1.55, HW + 1.55, .1, 2.6, .07, 1); [pf.quad(HW + u - .06, HW + u + .06, 0, 2.7, .12, 'plain', ANTH) for u in (-1, 0, 1)]
    # the walls' windows
    for F, c, w, k in ((east, 1.75, 2.3, 0), (east, 7.95, 2.3, 0), (inner, 5.6, 2.2, 0), (south, 3.0, 2.3, 0), (south, 7.0, 2.3, 0), (south, 15.4, 2.3, 0), (ne, 2.35, 2.5, 0), (ne, 6.0, 2.5, 0), (north, 2.2, 2.6, 0), (north, 5.88, 2.6, 0), (north, 9.56, 2.6, 0), (nw, 2.6, 2.5, 0), (nw, 6.9, 2.5, 0)): window(F, c, w, .8, 2.66, (1, 1.25, 1), (3.2, 1), k, opens=(0, 2))
    window(east, 19.65, 1.35, .8, 2.66, (1, 1), (3.2, 1), 0, opens=(0,)); glassdoors(east, 4.85, 2.7, 2.66, 2, side=.5, wreaths=False); glassdoors(south, 11.2, 2.5, 2.66, 2, side=.4, wreaths=False); window(wing, 4.02, 3.7, .8, 2.66, (1, 1.2, 1.2, 1), (3.2, 1), 0, opens=(0, 3))
    soliddoor(west, 3.0, 1.05, 2.15, lin('4a5a58'), look=.3); soliddoor(west, 6.1, 1.9, 2.25, lin('4a5a58'), 2, louvre=6); [window(west, u, .9, 1.7, 2.5, (1,), kind=2) for u in (9.4, 11.2, 13.0)]
    b.walls()
    # the roof: one big hipped slate roof that turns the corner, the wing's gable to the car park, the porch's gable across it
    t = .51; main = Part([(-13.45, 5.06), (X, 5.06), (X, -7.22), (6.9, -12.36), (-4.77, -13.79), (-13.45, -9.45)], t, E, .45); wg = Part([(5.41, 13.79), (X, 13.79), (X, -1), (5.41, -1)], [None, t, False, t], E, [.42, .45, 0, .45]); pg = Part([(X - 6.3, Z0 + HW), (X + PJ, Z0 + HW), (X + PJ, Z0 - HW), (X - 6.3, Z0 - HW)], [.7, None, .7, False], E, [.4, .42, .4, 0]); roof(S, [main, wg, pg])
    G, top = gablewall(S, pg, 1, E - .18); g0 = G.L / 2; tudor(G, top, E - .18, collar=5.35, keep=(g0 - 1.2, g0 + 1.2, 3.6, 5.3)); G.box(g0 - 1.2, g0 + 1.2, 3.62, 5.32, 0, .09, 'plain', TURQ, faces='flrtb'); G.sign(g0 - 1.17, g0 + 1.17, 4.07, 5.29, .102 if not far else .12, 'logo'); G.sign(g0 - 1.17, g0 + 1.17, 3.64, 4.07, .102 if not far else .12, 'theclub')
    W, top = gablewall(S, wg, 0, E - .18); w0 = W.L / 2; tudor(W, top, E - .18, keep=(w0 - .92, w0 + .92, 3.72, 4.72)); W.box(w0 - .92, w0 + .92, 3.74, 4.7, 0, .08, 'plain', TURQ, faces='flrtb'); W.sign(w0 - .89, w0 + .89, 3.76, 4.68, .092 if not far else .11, 'logo')
    for i, us in ((0, (4, 8.5, 13)), (1, (8.6,)), (4, (4.2, 7.0))): [hang(S, main, i, u + (1.1 if i != 4 else 0), 4.6 if i != 4 else 2.6, .95, 1.35) for u in us]
    [hang(S, wg, 0, u, 2.6, .95, 1.35) for u in (2.6, 6.2)]; chimney(S, -8.6, -5.4, 6.0, 9.4)
    # gutters' pipes, lamps, vents
    for F, u in ((east, .25), (east, 10.75), (east, 18.9), (inner, 8.4), (inner, .25), (south, .3), (south, 13.2), (ne, .25), (north, .2), (north, 11.5), (nw, 9.4), (west, .3), (west, 14.2)): pipe(F, u, E, .45)
    [lantern(pf, u, 2.0, k=1.25) for u in (HW - O - .16, HW + O + .16) if 0] ; [lantern(pf, u, 2.05, k=1.3) for u in (1.6, 2 * HW - 1.6)]; g = X + PJ + .09; garland(S, [(g, .25, Z0 + O + .02), (g, H + .02, Z0 + O + .02), (g, H + .02, Z0 - O - .02), (g, .25, Z0 - O - .02)]); [updown(F, u, 2.05) for F, u in ((east, 3.2), (east, 6.6), (east, 9.5), (wing, 1.2), (wing, 6.84), (north, 4.04), (north, 7.72), (ne, 4.17), (nw, 4.75), (south, 5.0), (south, 9.4), (south, 13.6), (inner, 3.9))]; lantern(west, 4.5); vent(west, 8.2, 2.55, .5, .35); vent(west, 7.6, .7); cabinet(west, 1.4); cabinet(west, 1.95, w=.36, h=.5); aircon(west, 8.6); aircon(west, 9.75); wheelie(b, -14.15, 2.55, math.pi / 2, big=True); wheelie(b, -14.15, 4.05, math.pi / 2, lid=lin('355f8a'), big=True); b.block(west, 8.1, 10.25, .05, .5, .9)
    if not far: p = v3(-13.45 - .72, 0, -1.7); bar(S, p + UP * 2.4, p + UP * 5.2, .16, 'plain', STEEL, METAL, 10); bar(S, p + UP * 2.6, p + v3(.8, 2.6, 0), .16, 'plain', STEEL, METAL, 10); bar(S, p + UP * 5.2, p + UP * 5.32, .22, 'plain', STEEL, METAL, 10, True); [bar(S, p + UP * y, p + UP * (y + .05), .172, 'plain', dim(GREY, .7), n=10) for y in (3.0, 4.4)]
    # the terrace along the front: slabs, brick piers with winter flowers, dark railings, tables
    x1 = X + 2.75; slab(S, X, x1 + .25, 4.9, 13.95); z = (13.55, 10.75, 7.95, 5.3); [pier(b, x1, q, seed=i) for i, q in enumerate(z)]; pier(b, X + .3, 13.55, seed=7); g = .24
    for q in ([(x1, z[0] - g), (x1, z[1] + g)], [(x1, z[1] - g), (x1, z[2] + g)], [(X + .3 + g, 13.55), (x1 - g, 13.55)]): rail(b, q, .95, ends=(False, False))
    table(b, X + 1.5, 11.9, .4, 4); table(b, X + 1.5, 9.2, .9, 3); baytree(b, X + .42, 7.05) if 0 else None
    # before the doors: a slab apron, a mat, clipped bays, the noticeboard; and the big tree
    slab(S, X, X + PJ + 1.9, Z0 - 3.0, 4.9, .012); S.flat([(X + .15, Z0 - 1), (X + 1.05, Z0 - 1), (X + 1.05, Z0 + 1), (X + .15, Z0 + 1)], .022, 'hedge', (.45, .3, .35)) if not far else None; [baytree(b, X + PJ + .45, Z0 + s * 2.5) for s in (-1, 1)]; noticeboard(b, X + .5, -6.1, math.pi / 2)
    tx, tz = X + 1.62, 3.95; cube(S, (tx, tz), 1.0, .42, 1.0, 'timber', lin('b09070'), faces='flrkt'); fir(S, tx, tz, 4.7, 1.32, .3); b.solid(tx, tz, 2.0, 2.0, 5.0)
    # the lights along the eaves and up the gables
    y = E - .27; e = .45 + .13; lights(S, [(X + e, y, 13.8), (X + e, y, Z0 + HW + .5)]); lights(S, [(X + e, y, Z0 - HW - .5), (X + e - .05, y, -7.4), (7.1, y, -12.9), (-4.9, y, -14.4), (-13.8, y, -9.9)])
    for A_, s, cx in ((pg, 1, None), (wg, 0, None)): F, pr_ = profile(A_, s, 0.0); F.S = S; lights(S, [F.p(u, h - .28, .04) for u, h in pr_], sag=.0, step=.32)
    if not far: [bush(S, (5.9 + i * .82, .2, 14.35), .36, seed=i, flowers=4 if i % 2 else 0, squash=.8, lit=0) for i in range(9)]; S.flat([(5.5, 13.8), (13.1, 13.8), (13.1, 14.85), (5.5, 14.85)], .02, 'gravel', (.34, .23, .15)); Face(S, (5.5, 0, 14.85), (1, 0, 0)).box(0, 7.6, 0, .09, 0, .08, 'kerb', faces='flrt')
    b.solid(9.3, 14.35, 7.6, 1.1, .5); b.solid(X + PJ / 2, Z0 + (HW + O) / 2, PJ, HW - O, 3.3); b.solid(X + PJ / 2, Z0 - (HW + O) / 2, PJ, HW - O, 3.3); margin(b); return b

# ================================================================ the long low hall by the car park
def annexe(far):
    E = 3.3; t = .42; b = Build('annexe', far, rect(5.22, 10.88), (-269.38, 106.21), RY, top=E - .18); S = b.S; s, e, n, w = b.F
    window(s, 5.22, 3.4, .8, 2.6, (1, 1.2, 1), (3.2, 1), opens=(0, 2)); glassdoors(e, 7.2, 3.2, 2.6, 2, side=.6); [window(e, u, 2.1, .95, 2.6, (1, 1), (3, 1), opens=(k % 2,)) for k, u in enumerate((2.3, 12.0, 15.2, 18.4))]; [window(w, u, 1.9, 1.75, 2.6, (1, 1, 1), kind=2 if u < 7 else 0, opens=(1,)) for u in (2.4, 5.4, 9.6, 13.0, 16.4, 19.6)]; soliddoor(n, 3.0, 1.9, 2.2, ANTH, 2, look=.6); window(n, 7.3, 2.0, .95, 2.6, (1, 1), (3, 1)); b.walls()
    R = Part(rect(5.22, 10.88), [None, t, None, t], E, [.42, .42, .42, .42]); roof(S, [R])
    for i, sd in enumerate((0, 2)): G, top = gablewall(S, R, sd, E - .18); (tudor(G, top, E - .18, studs=.98) if sd == 0 else None); (vent(G, G.L / 2, 4.2, .6, .4) if sd else None)
    [hang(S, R, k, u, 3.0, .95, 1.35) for k in (0, 1) for u in (3.4, 8.2, 13.4, 18.6)]; flatcanopy(e, 5.2, 9.2, 2.75, 1.7, (5.36, 9.04)); [b.block(e, u - .1, u + .1, 1.46, 1.66, 2.7) for u in (5.36, 9.04)]; slab(S, 5.22, 7.1, 1.1, 6.3)
    for F, u in ((e, .3), (e, 10.4), (e, 21.4), (w, .3), (w, 11.3), (w, 21.4)): pipe(F, u, E, .42)
    [updown(F, u, 2.05) for F, u in ((e, 5.35), (e, 9.05), (e, 13.6), (e, 16.8), (s, 2.4), (s, 8.0))]; lantern(n, 4.4); aircon(w, 7.4); aircon(w, 8.6); cabinet(w, .95); b.block(w, 6.9, 9.1, .05, .5, .9); bench(b, 5.6, -1.6, math.pi / 2); bench(b, 5.6, -4.8, math.pi / 2); noticeboard(b, 5.75, .55, math.pi / 2); litter(b, 5.62, 6.9); [baytree(b, 5.62, z) for z in (5.75, 1.6)] if 0 else None
    for k in range(3):      # (hoops for bicycles)
        z = 8.3 + k * .8
        if not far: q = [v3(5.65, 0, z), v3(5.65, .75, z), v3(5.8, .85, z), v3(6.35, .85, z), v3(6.5, .75, z), v3(6.5, 0, z)]; [bar(S, a, c, .024, 'plain', STEEL, METAL, 6) for a, c in zip(q, q[1:])]
        b.solid(6.08, z, .95, .1, .85)
    lights(S, [(5.22 + .55, E - .27, 11.2), (5.22 + .55, E - .27, -11.2)], step=.42); F, pr = profile(R, 0, 0.0); F.S = S; lights(S, [F.p(u, h - .28, .04) for u, h in pr], sag=0, step=.36); margin(b); return b

# ================================================================ the swimming pool's building: white, glass towards the water, a glass lantern on its roof
def poolhouse(far):
    E = 3.4; t = .36; b = Build('poolhouse', far, rect(6.0, 6.0), (-207.9, 55.6), RY, base=('stone', lin('8d9094'), .45), top=E - .18); S = b.S; s, e, n, w = b.F
    glassdoors(s, 6.0, 9.6, 2.8, 4, side=1.2, wreaths=False, kind=1); glassdoors(w, 8.1, 5.4, 2.8, 2, side=1.3, kind=1); window(w, 2.6, 1.8, 1.75, 2.8, (1, 1), kind=2); [window(e, u, 2.2, 1.75, 2.8, (1, 1), kind=2) for u in (2.2, 5.6)]; soliddoor(e, 8.6, 1.0, 2.15, lin('5c6a6e'), look=.4); louvres(e, 10.0, 11.4, .6, 2.5); [window(n, u, 2.2, 1.75, 2.8, (1, 1), kind=2) for u in (2.2, 9.8)]; soliddoor(n, 6.0, 1.9, 2.2, lin('5c6a6e'), 2, louvre=5); b.walls()
    R = Part(rect(6.0, 6.0), t, E, [2.1, .7, .7, .7]); roof(S, [R]); top = max(R.h(x, .7) for x in (0,)); L = 1.35
    for k in range(4):      # (the lantern)
        a = k * math.pi / 2; F = Face(S, v3(math.sin(a) * L, 0, .7 + math.cos(a) * L), v3(math.cos(a), 0, -math.sin(a))); y0, y1 = top - .75, top + .62
        if far: F.quad(-L, L, y0, y1, 0, 'plain', lin('6d8096'), METAL); F.quad(-L - .15, L + .15, y1, y1 + .16, .16, 'upvc', BOARD)
        else: F.quad(-L, L, y0, y1, -.03, 'plain', lin('6d8096'), METAL); [F.box(u - .04, u + .04, y0, y1, -.03, .02, 'upvc', BOARD, faces='flr') for u in (-L + .04, -L / 3, L / 3, L - .04)]; F.box(-L, L, y0 + .3, y0 + .42, -.03, .03, 'upvc', BOARD, faces='ftb'); F.box(-L - .16, L + .16, y1, y1 + .14, -.1, .16, 'upvc', BOARD, faces='fb')
    roof(S, [Part([(-L, .7 + L), (L, .7 + L), (L, .7 - L), (-L, .7 - L)], .45, top + .78, .2)], drop=.14, gutters=False); S.poly([v3(math.cos(a) * .1, top + 1.42, .7 - math.sin(a) * .1) for a in (0, 2.1, 4.2)], 'plain', [(0, 0)] * 3, LEAD) if 0 else None
    if not far: bar(S, v3(0, top + 1.4, .7), v3(0, top + 1.95, .7), .03, 'plain', LEAD, n=6, r1=.008); ball(S, (0, top + 1.55, .7), .08, LEAD)
    for x in (-5.4, -1.9, 1.9, 5.4): p = v3(x, 0, 7.75); bar(S, p, p + UP * (E - .19), .1, 'upvc', BOARD, n=12 if not far else 5); (bar(S, p, p + UP * .1, .15, 'upvc', BOARD, n=12, caps=True), bar(S, p + UP * (E - .3), p + UP * (E - .19), .14, 'upvc', BOARD, n=12)) if not far else None; b.solid(x, 7.75, .3, .3, 3.2)
    slab(S, -7.2, 7.2, 6.0, 8.6); slab(S, -7.4, -6.0, -.6, 6.0); [updown(F, u, 2.1) for F, u in ((s, .6), (s, 11.4), (w, 4.6), (w, 11.4), (e, 7.4), (n, 4.4))]; [pipe(F, u, E, .7) for F, u in ((w, .3), (e, 11.7), (e, .3), (n, .3))]; w.box(.7, 1.5, 1.72, 2.55, 0, .03, 'plain', TURQ, faces='flrtb') if 0 else None; s.sign(.38, .98, 1.3, 1.7, .03, 'flagT') if 0 else None
    aircon(n, 8.0); b.block(n, 7.5, 8.5, .05, .5, .9); vent(e, 9.4, 2.6, .4, .3); lights(S, [(-6.75, E - .27, 8.23), (6.75, E - .27, 8.23)], step=.4); lights(S, [(-6.83, E - .27, -6.6), (-6.83, E - .27, 8.1)], step=.4); margin(b); return b

# ================================================================ the changing rooms: low, flat-roofed, boarded where you go in
def changing(far):
    P = [(-5.42, 10.54), (-.37, 9.79), (-.36, 5.52), (5.48, .34), (5.46, -10.52), (.37, -10.52), (.38, .29), (-5.48, 1.09)]; T_ = 2.75; b = Build('changing', far, P, (-221.92, 47.95), RY, base=('brick', BRICK, 1.0), top=T_); S = b.S; f0, f1, f2, f3, f4, f5, f6, f7 = b.F; DR = lin('3f7f88')
    for F, us in ((f0, (2.55,)), (f3, (1.7, 4.2, 6.7, 9.2)), (f4, (2.5,)), (f5, (1.6, 4.4, 7.2)), (f6, (3.0,)), (f7, (1.8, 4.7, 7.6))): [window(F, u, 1.5, 1.95, 2.5, (1, 1), kind=2, opens=(0,)) for u in us]
    soliddoor(f2, 2.0, 1.0, 2.15, DR, louvre=5, wt=lin('9a7a58')); soliddoor(f2, 5.8, 1.0, 2.15, DR, louvre=5, wt=lin('9a7a58')); soliddoor(f1, 2.1, 1.1, 2.15, DR, louvre=5); b.walls([0, 1, 3, 4, 5, 6, 7])
    wall(f2, 0, f2.L, 0, T_, f2.holes, 'timber', lin('d8c2a4'), (.3, T_ - .4)); Q = grow(P, .38); y0, y1 = T_ - .04, T_ + .3
    for i in range(len(Q)):
        a, c, d, g = Q[i], Q[(i + 1) % len(Q)], P[(i + 1) % len(P)], P[i]; F = Face(S, v3(a[0], 0, a[1]), v3(c[0] - a[0], 0, c[1] - a[1])); L = math.hypot(c[0] - a[0], c[1] - a[1]); F.box(0, L, y0, y1, -.04, 0, 'upvc', ANTH, faces='fb' if not far else 'f'); S.poly([v3(g[0], y0 + .02, g[1]), v3(d[0], y0 + .02, d[1]), v3(c[0], y0 + .02, c[1]), v3(a[0], y0 + .02, a[1])], 'upvc', [(0, 0), (L, 0), (L, .38), (0, .38)], dim(BOARD, .85), n=-UP); (F.box(-.02, L + .02, y1 - .05, y1 + .02, -.04, .025, 'plain', LEAD, faces='ftb') if not far else None)
    [S.flat([Q[i] for i in q], y1 - .03, 'gravel', (.55, .55, .57)) for q in ((7, 0, 1), (7, 1, 2), (7, 2, 6), (6, 2, 3), (6, 3, 4), (6, 4, 5))]
    for u, k in ((1.1, 'him'), (4.9, 'her')): f2.box(u - .16, u + .16, 1.45, 1.77, 0, .015, 'plain', ANTH, faces='flrtb'); f2.sign(u - .15, u + .15, 1.46, 1.76, .026 if not far else .04, k)
    [updown(f2, u, 2.3) for u in (.4, 3.9, 7.5)]; [pipe(F, u, T_ + .12, .32, drop=.1) for F, u in ((f3, .3), (f7, .3), (f5, .3))]; n = nrm(v3(f2.n[0], 0, f2.n[2])); a = math.atan2(-f2.U[2], f2.U[0]); q = f2.p(3.9, 0, .4); bench(b, q[0], q[2], a, 1.5)
    if not far:      # (the poolside shower)
        q = f1.p(3.6, 0, .28); bar(S, q, q + UP * 2.2, .028, 'plain', STEEL, METAL, 6); bar(S, q + UP * 2.2, q + UP * 2.25 + f1.n * .3, .024, 'plain', STEEL, METAL, 6); bar(S, q + UP * 2.24 + f1.n * .3, q + UP * 2.2 + f1.n * .3, .09, 'plain', STEEL, METAL, 10); bar(S, q + UP * 1.1 - f1.U * .08, q + UP * 1.1 + f1.U * .08, .02, 'plain', STEEL, METAL, 6, True)
    b.block(f1, 3.4, 3.8, .05, .5, 2.2); vent(f4, 4.3, 2.0, .3, .25); cabinet(f5, 9.6); w = f2.p(0, 0, 0); g = f2.p(f2.L, 0, 0); S.poly([f2.p(0, .012, 1.5), f2.p(f2.L, .012, 1.5), f2.p(f2.L, .012, 0), f2.p(0, .012, 0)], 'slabs', [(0, 0), (f2.L / 2.4, 0), (f2.L / 2.4, .62), (0, .62)], n=UP); margin(b); return b
def planthut(far):
    E = 2.6; b = Build('planthut', far, rect(2.04, 1.63), (-241.0, 97.0), RY, base=('brick', dim(BRICK, .8), .3), lay='brick', tint=BRICK, top=E - .14); S = b.S; s, e, n, w = b.F; g = lin('4c6a58'); soliddoor(e, 1.63, 1.8, 2.1, g, 2, louvre=14, wt=BRICK, wl='brick', kick=False); louvres(s, 1.2, 2.9, 1.2, 2.1, g); b.walls(cap=False); R = Part(rect(2.04, 1.63), [.62, None, .62, None], E, [.28, .25, .28, .25]); roof(S, [R], 'pantile', PAN, drop=.16); [gablewall(S, R, k, E - .14, 'brick', BRICK) for k in (1, 3)]; lantern(e, .35, 2.0); vent(w, 1.6, 1.6, .5, .4); pipe(s, 3.85, E, .28, drop=.16); cabinet(w, .5)
    if not far:
        for i, (u, c) in enumerate(((2.75, lin('dfe3e4')), (3.1, lin('dfe3e4')), (3.45, lin('3d6f9a')))): q = n.p(u, 0, .12); bar(S, q, q + UP * (.9 + .15 * i), .055, 'plain', c, n=8); bar(S, q + UP * (.9 + .15 * i), n.p(u, .9 + .15 * i, 0), .055, 'plain', c, n=8); bar(S, q + UP * .5, q + UP * .56, .075, 'plain', dim(GREY, .7), n=8); bar(S, q + UP * .62 + n.n * .05, q + UP * .62 + n.n * .13, .012, 'plain', RED, n=4); bar(S, q + UP * .62 + n.n * .13 - n.U * .07, q + UP * .62 + n.n * .13 + n.U * .07, .016, 'plain', RED, n=4, caps=True)
    b.block(n, 2.6, 3.6, 0, .25, 1.2); slab(S, 2.04, 3.2, -1.3, 1.3); margin(b, w=.3); return b

# ================================================================ the pool in its lawn
TURF = [(-197.5, 66.2), (-195.2, 64.8), (-207.7, 43.4), (-212.8, 41.9), (-217.5, 50.5), (-223.5, 54.7), (-229.8, 62.3), (-237.2, 62.5), (-244.6, 69.4), (-245.5, 70.6), (-249.2, 92.6), (-245.1, 98.8), (-214.7, 105.1), (-213.7, 104.4), (-206.3, 65.2)]
def lounger(b, x, z, ry, up=True):
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); T_, C_ = lin('45403c'), lin('b9bab6')
    if S.far: F.box(-.33, .33, .24, .38, -.35, .95, 'plain', C_, faces='flrt'); [S.poly([F.p(-.33, .3, -.3), F.p(.33, .3, -.3), F.p(.33, .74, -.9), F.p(-.33, .74, -.9)], 'plain', [(0, 0)] * 4, c, n=q) for c, q in ((C_, nrm(F.n + UP)), (T_, -nrm(F.n + UP)))]; b.solid(x, z, .7, 1.95, .6, ry); return
    [F.box(sx * .33 - .025, sx * .33 + .025, .26, .32, -.95, .95, 'deck', T_, faces='flrkt') for sx in (-1, 1)]; [F.box(sx * .3 - .025, sx * .3 + .025, 0, .27, sz - .03, sz + .03, 'plain', T_, faces='flrk') for sx in (-1, 1) for sz in (-.7, .8)]; F.box(-.31, .31, .3, .33, -.3, .95, 'deck', T_, faces='flktb'); F.box(-.3, .3, .33, .41, -.28, .93, 'render', C_, faces='flrkt'); a = 1.02; P = F.p
    lo, hi = (.33, -.3), (.33 + .72 * math.sin(a), -.3 - .72 * math.cos(a)); nn = (math.cos(a) * .08, math.sin(a) * .08); q = lambda u, p, k: P(u, p[0] + nn[0] * k, p[1] + nn[1] * k)
    for u0, u1, k0, k1, t in ((-.3, .3, .35, 1.3, C_), (-.32, .32, 0, .35, T_)): S.poly([q(u0, lo, k1), q(u1, lo, k1), q(u1, hi, k1), q(u0, hi, k1)], 'render', [(0, 0), (.4, 0), (.4, .45), (0, .45)], t); S.poly([q(u1, lo, k0), q(u0, lo, k0), q(u0, hi, k0), q(u1, hi, k0)], 'render', [(0, 0), (.4, 0), (.4, .45), (0, .45)], t); S.poly([q(u0, hi, k1), q(u1, hi, k1), q(u1, hi, k0), q(u0, hi, k0)], 'render', [(0, 0), (.4, 0), (.4, .05), (0, .05)], t); S.poly([q(u1, lo, k1), q(u1, lo, k0), q(u1, hi, k0), q(u1, hi, k1)], 'render', [(0, 0)] * 4, t); S.poly([q(u0, lo, k0), q(u0, lo, k1), q(u0, hi, k1), q(u0, hi, k0)], 'render', [(0, 0)] * 4, t)
    b.solid(x, z, .7, 1.95, .8, ry)
def parasol(b, x, z, tint):
    S = b.S; c = v3(x, 0, z); b.solid(x, z, .5, .5, 2.5)
    if S.far: bar(S, c, c + UP * 1.2, .03, 'plain', ANTH, n=3); bar(S, c + UP * 1.15, c + UP * 2.4, .13, 'plain', tint, n=5, r1=.03); return
    lathe(S, c, [(.3, 0), (.3, .06), (.06, .1), (.045, .32)], 'plain', ANTH, n=10); bar(S, c + UP * .1, c + UP * 2.55, .024, 'plain', lin('b8b2a4'), n=6, caps=True); n = 12; pr = [(.03, 2.5), (.075, 2.3), (.115, 1.75), (.135, 1.25), (.09, 1.12)]
    for (r1, y1), (r0, y0) in zip(pr, pr[1:]):
        for i in range(n): a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; k = lambda i: 1.0 if i % 2 else .62; e = lambda a, r, y: c + v3(math.cos(a) * r, y, math.sin(a) * r); S.poly([e(a1, r0 * k(i + 1), y0), e(a0, r0 * k(i), y0), e(a0, r1 * k(i), y1), e(a1, r1 * k(i + 1), y1)], 'render', [(0, y0), (.1, y0), (.1, y1), (0, y1)], tint)
    bar(S, c + UP * 1.62, c + UP * 1.67, .125, 'plain', dim(tint, .6), n=10)
def pool(far):
    from shapely.geometry import Polygon, LineString
    from shapely.ops import unary_union, linemerge
    HX, HZ = 7.85, 12.32; b = Build('pool', far, [], (-221.69, 80.93), RY); S = b.S; WL, DP = -.12, 1.3; W_ = lin('eef0ee'); hole = [(-HX, HZ), (HX, HZ), (HX, -HZ), (-HX, -HZ)]
    # white coping, and the tiled surround (its slabs run round the pool)
    k, o, R = .42, .06, 2.4
    for i in range(4):
        p, q = hole[i], hole[(i + 1) % 4]; F = Face(S, v3(p[0], 0, p[1]), v3(q[0] - p[0], 0, q[1] - p[1])); L = math.hypot(q[0] - p[0], q[1] - p[1]); P = F.p; m = M['kerb']
        S.poly([P(-k, o, k), P(L + k, o, k), P(L, o, 0), P(0, o, 0)], 'render', [(-k / 1.6, 0), ((L + k) / 1.6, 0), (L / 1.6, k / 1.6), (0, k / 1.6)], W_, n=UP); S.poly([P(-k, 0, k), P(L + k, 0, k), P(L + k, o, k), P(-k, o, k)], 'render', [(0, 0), (L / m, 0), (L / m, .03), (0, .03)], dim(W_, .9)); nj = round(L / .8); [S.poly([P(L * j / nj - .006, o + .002, k), P(L * j / nj + .006, o + .002, k), P(L * j / nj + .006, o + .002, 0), P(L * j / nj - .006, o + .002, 0)], 'plain', [(0, 0)] * 4, lin('8c8a84'), n=UP) for j in range(0 if not far else 9999, nj + 1)]; I = Face(S, P(L, 0, 0), -F.U)
        if not far: I.box(0, L, -.07, o, -.06, .035, 'render', W_, faces='ftb')
        S.poly([P(-R, .013, R), P(L + R, .013, R), P(L + k, .013, k), P(-k, .013, k)], 'slabs', [(-R / 2.4, 0), ((L + R) / 2.4, 0), ((L + k) / 2.4, (R - k) / 2.4), (-k / 2.4, (R - k) / 2.4)], (1, .98, .94), n=UP)
        if far: continue
        # the inside: tiled walls and floor in panels of eight tiles, darker and bluer with depth; a dark band at the water's edge
        n = max(1, round(L / 1.6)); a0, b0, a1, b1 = SHEET['tile']; sh = lambda y: (.95 + .25 * y, .98 + .1 * y, 1.0)
        for j in range(n): u0, u1 = L * j / n, L * (j + 1) / n; f = 1.27 / 1.6; S.poly([I.p(u0, -DP, 0), I.p(u1, -DP, 0), I.p(u1, -.03, 0), I.p(u0, -.03, 0)], 'plain', [(a0, b0), (a1, b0), (a1, b0 + (b1 - b0) * f), (a0, b0 + (b1 - b0) * f)], WHITE, SIGN, n=I.n, tints=[sh(-DP), sh(-DP), sh(0), sh(0)], noao=True)
        I.quad(0, L, -.24, -.06, .006, 'plain', lin('1f5f86'))
    if not far:
        nx, nz = 10, 15; a0, b0, a1, b1 = SHEET['tile']; t = [(.63, .85, 1.0)] * 4; X = np.linspace(-HX, HX, nx + 1); Z = np.linspace(-HZ, HZ, nz + 1)
        for i in range(nx):
            for j in range(nz): S.poly([v3(X[i], -DP, Z[j + 1]), v3(X[i + 1], -DP, Z[j + 1]), v3(X[i + 1], -DP, Z[j]), v3(X[i], -DP, Z[j])], 'plain', [(a0, b0), (a1, b0), (a1, b1), (a0, b1)], WHITE, SIGN, n=UP, tints=t, noao=True)
        for x in (-4.7, -1.57, 1.57, 4.7): c = lin('174a70'); S.flat([(x - .14, -HZ + 1.6), (x + .14, -HZ + 1.6), (x + .14, HZ - 1.2), (x - .14, HZ - 1.2)], -DP + .012, 'plain', c); S.flat([(x - .5, HZ - 1.2), (x + .5, HZ - 1.2), (x + .5, HZ - .92), (x - .5, HZ - .92)], -DP + .012, 'plain', c); E_ = Face(S, v3(HX, 0, HZ), v3(-1, 0, 0)); E_.box(HX - x - .14, HX - x + .14, -.95, -.35, 0, .006, 'plain', c, faces='f')
        for i in range(4): F = Face(S, v3(-HX, 0, -HZ), (1, 0, 0)); y = -.32 - i * .245; c = tuple(v * (1 + y * .25) for v in (.62, .8, .86)); F.box(0, 3.2 if i < 9 else 0, -DP, y, 0, .34 * (i + 1), 'render', c, faces='frt'); F.box(0, 3.2, y - .05, y + .004, .34 * (i + 1) - .05, .34 * (i + 1) + .004, 'plain', lin('1f5f86'), faces='ft')      # (the steps in the corner, a blue nosing on each)
    # chrome ladders and the steps' handrail
    def ladder(x, z, n):
        n = v3(*n); s = np.cross(UP, n)
        for g in (-1, 1): p = v3(x, 0, z) + s * .25 * g; q = [p - n * .55, p - n * .55 + UP * .75, p - n * .4 + UP * .9, p - n * .02 + UP * .9, p + n * .1 + UP * .78, p + n * .1 - UP * 1.05]; [bar(S, c + UP * .02, d + UP * .02, .021, 'plain', lin('dfe4e6'), METAL, 6 if not far else 3) for c, d in zip(q, q[1:])]
        if not far:
            for y in (-.3, -.58, -.86): c = v3(x, y, z) + n * .1; bar(S, c - s * .25, c + s * .25, .03, 'plain', lin('dfe4e6'), METAL, 4)
        b.solid(x - n[0] * .25, z - n[2] * .25, abs(s[0]) * .6 + abs(n[0]) * .7, abs(s[2]) * .6 + abs(n[2]) * .7, .95)
    ladder(HX, 7.5, (-1, 0, 0)); ladder(-HX, 7.5, (1, 0, 0)); ladder(HX, -5.5, (-1, 0, 0))
    q = [v3(-HX + 3.3, 0, -HZ - .5), v3(-HX + 3.3, .9, -HZ - .45), v3(-HX + 3.3, .9, -HZ + .1), v3(-HX + 3.3, -.35, -HZ + 1.55), v3(-HX + 3.3, -1.2, -HZ + 1.6)]; [bar(S, c, d, .022, 'plain', lin('dfe4e6'), METAL, 6 if not far else 3) for c, d in zip(q, q[1:])]
    # the water: near, its own see-through drawing (js: pool water); far, a flat shape in the park's water
    if far: S.poly([v3(x, WL, z) for x, z in hole], 'plain', [(0, 0)] * 4, lin('a2dcf0'), OWN, n=UP, noao=True)      # (plain and pale, as the near one looks from a way off; the park's own water is a grey sea)
    b.water = dict(y=WL, x=HX, z=HZ)
    # loungers in rows with closed parasols between, facing the water
    for s, zs in ((1, np.arange(-9.6, 10, 2.1)), (-1, np.arange(-3.3, 10, 2.1))): [lounger(b, s * (HX + 3.75), z, -s * math.pi / 2) for z in zs]; [parasol(b, s * (HX + 3.9), z + 1.05, lin('27505a') if i % 2 else lin('3a3d41')) for i, z in enumerate(zs[:-1]) if i % 2 == 0]
    # the railing round the edge of the lawn, with a gate over by the clubhouse; none where the buildings stand
    c, s_ = math.cos(RY), math.sin(RY); others = [Polygon([(x, z) for x, z in [bb.world(*p) for p in bb.P]]) for bb in OTHERS()]; T_ = [b.loc(*p) for p in TURF]; ring = LineString(T_ + T_[:1]).simplify(.8); OB = [Polygon([b.loc(*p) for p in o_.exterior.coords[:-1]]) for o_ in others]; G = unary_union([OB[0].buffer(.35, join_style='mitre'), OB[1].buffer(2.3)]); inn = Polygon(T_).buffer(-.35, join_style='mitre'); ring = LineString(list(inn.exterior.coords)).difference(G); gate = b.loc(-247.35, 81.4); parts = [ring] if ring.geom_type == 'LineString' else list(linemerge(ring).geoms if ring.geom_type == 'MultiLineString' else ring.geoms); from shapely.geometry import Point
    best = min(((Point(gate).distance(p), i) for i, p in enumerate(parts))); L_ = parts[best[1]]; at = L_.project(Point(gate)); gp = L_.interpolate(at); d0, d1 = L_.interpolate(at - .9), L_.interpolate(at + .9); from shapely.ops import substring
    parts[best[1]:best[1] + 1] = [substring(L_, 0, at - .9), substring(L_, at + .9, L_.length)]; b.fence = [list(p.coords) for p in parts if p.length > .4]; near = lambda q: (lambda c: [(c.x, c.y)] if .1 < c.distance(Point(q)) < 2.5 else [])(OB[1].exterior.interpolate(OB[1].exterior.project(Point(q)))); b.fence = [near(q[0]) + q + near(q[-1]) for q in b.fence]; [rail(b, q, 1.1, gap=.15, post=2.0) for q in b.fence]; print('   railing', round(sum(p.length for p in parts)), 'm in', len(b.fence)) if not far else None
    a, e = v3(d0.x, 0, d0.y), v3(d1.x, 0, d1.y); u = nrm(e - a); ry = math.atan2(-u[2], u[0]); GF = Face(S, a, u)
    for uu in (0, 1.8): cube(S, tuple(GF.p(uu, 0, 0)[[0, 2]]), .1, 1.45, .1, 'plain', BLACK, ry=ry)
    rail(b, [tuple(GF.p(.1, 0, 0)[[0, 2]]), tuple(GF.p(1.7, 0, 0)[[0, 2]])], 1.1, y=.06, gap=.13, post=1.6, solid=False); b.solid(gp.x, gp.y, 1.9, .1, 1.3, ry)
    # the sign by the gate, facing whoever's come to look: closed till May; a lifebuoy
    q = GF.p(-1.35, 0, 0); out = 1 if (GF.n @ v3(-1, 0, 0)) > 0 else -1; post_sign(b, q[0] + GF.n[0] * out * .12, q[2] + GF.n[2] * out * .12, ry + (0 if out > 0 else math.pi), 'heated', 1.5, .78, 1.05)
    q = (HX + 2.0, 0); b.solid(q[0], q[1], .4, .4, 1.5)
    if not far:
        c = v3(q[0], 0, q[1]); bar(S, c, c + UP * 1.5, .04, 'plain', (.85,) * 3, caps=True); o_ = c + v3(-.1, 1.15, 0); n = 16; Rr, rr = .3, .06
        for i in range(n):
            a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; col = lin('e8522a') if (i // 2) % 4 != 3 else (.9,) * 3
            for j in range(6): p = lambda aa, bb: o_ + v3(math.sin(bb) * rr, math.sin(aa) * (Rr + math.cos(bb) * rr), math.cos(aa) * (Rr + math.cos(bb) * rr)); m = lambda aa, bb: nrm(v3(math.sin(bb), math.sin(aa) * math.cos(bb), math.cos(aa) * math.cos(bb))); b0_, b1_ = 2 * math.pi * j / 6, 2 * math.pi * (j + 1) / 6; Q = [(a0, b0_), (a1, b0_), (a1, b1_), (a0, b1_)]; V = [p(*w) for w in Q]; f = np.cross(V[1] - V[0], V[2] - V[0]); Q = Q if f @ m((a0 + a1) / 2, (b0_ + b1_) / 2) > 0 else Q[::-1]; S.poly([p(*w) for w in Q], 'plain', [(0, 0)] * 4, col, normals=[m(*w) for w in Q], n=m((a0 + a1) / 2, (b0_ + b1_) / 2))
    [bollard(b, x, z) for x, z in ((-HX - 2.2, -HZ - 2.2), (HX + 2.2, -HZ - 2.2), (HX + 2.2, HZ + 2.2), (-HX - 2.2, HZ + 2.2))]; return b
def OTHERS(): return [Build(k, True, P, o, RY) for k, P, o in (('poolhouse', rect(6.0, 6.0), (-207.9, 55.6)), ('changing', [(-5.42, 10.54), (-.37, 9.79), (-.36, 5.52), (5.48, .34), (5.46, -10.52), (.37, -10.52), (.38, .29), (-5.48, 1.09)], (-221.92, 47.95)))]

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

ALL = [clubhouse, annexe, poolhouse, changing, planthut, pool, sales, workshop, reception, kiosk, entrance]

# ---------------------------------------------------------------- how much sky each corner sees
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
        if no: continue
        P = np.array(S.P[b:b + n]); c = P.mean(0); N_ = [np.asarray(S.N[b + i]) for i in range(n)]
        if S.far: w = np.random.default_rng(b).dirichlet(np.ones(n) * 1.5, 6); out[b:b + n] = np.mean([see(np.dot(q, P) + N_[0] * .06, N_[0]) for q in w]); continue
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
            ar = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); I = I[ar > 1e-7]; ao = shade(S, tree); K = np.array(S.K); C = np.array(S.C, 'f8'); keepc = (K == GLASS) | (K == GLOW); C = np.where(keepc[:, None], C, C * ao[:, None]); UV = np.array(S.UV, 'f8'); N_ = np.array(S.N, 'f8'); N_ /= np.linalg.norm(N_, axis=1, keepdims=True)
            for s, n, no in S.F:      # (each piece's picture near its own nought: small numbers)
                if K[s] not in (GLASS, SIGN): UV[s:s + n] -= np.floor(UV[s:s + n].mean(0))
            for part, pick in (('', K != SIGN), ('sign', K == SIGN)):
                use = pick[I[:, 0]]; J = I[use]
                if not len(J): continue
                ids, inv = np.unique(J, return_inverse=True); J = inv.reshape(-1, 3); assert len(ids) < 65536; res[nm + part] = dict(P=P[ids], N=N_[ids], UV=UV[ids], C=C[ids], L=np.array(S.L)[ids], K=K[ids], I=J)
        b = keep; res['row'] = dict(id=b.id, x=b.o[0], z=b.o[1], ry=b.ry, r=r(math.ceil(reach * 10) / 10), solids=b.solids, **({'water': b.water} if hasattr(b, 'water') else {})); pickle.dump(res, open(os.path.join(WORK, 'b_' + f.__name__ + '.pkl'), 'wb')); print(f.__name__, {k: len(v['I']) for k, v in res.items() if k != 'row'}, 'reach', res['row']['r'], 'solids', len(b.solids), flush=True)
    # ---- all of them in one file
    blobs, o, D, rows = [], 0, {}, []
    def put(a):
        nonlocal o; b = a.tobytes(); b += b'\0' * ((4 - len(b) % 4) % 4); blobs.append(b); o += len(b); return o - len(b)
    for f in ALL:
        p = os.path.join(WORK, 'b_' + f.__name__ + '.pkl')
        if not os.path.exists(p): continue
        res = pickle.load(open(p, 'rb')); row = res.pop('row'); D[row['id']] = q = {}; row['triangles'] = {k: len(v['I']) for k, v in res.items()}; rows.append(row); g = lambda v: [round(float(x), 5) for x in v]
        for k, m in res.items(): lo, hi = m['P'].min(0), m['P'].max(0); d = np.maximum(hi - lo, 1e-5); ul, uh = m['UV'].min(0), m['UV'].max(0); ud = np.maximum(uh - ul, 1e-6); n = len(m['P']); q[k] = dict(n=n, t=len(m['I']), lo=g(lo), d=g(d), ul=g(ul), ud=g(ud), p=put(np.round((m['P'] - lo) / d * 65535).astype('<u2')), k=put(np.round(np.c_[m['N'], np.zeros(n)] * 127).astype('i1')), u=put(np.round((m['UV'] - ul) / ud * 65535).astype('<u2')), c=put(np.round(np.clip(np.c_[m['C'], np.ones(n)], 0, 1) * 255).astype('u1')), w=put(np.stack([m['L'], np.where(m['K'] == SIGN, 0, m['K']), np.zeros(n), np.zeros(n)], 1).astype('u1')), i=put(m['I'].astype('<u2')))
    os.makedirs(OUT, exist_ok=True); hd = json.dumps(dict(layers=[t['n'] for t in T], builds=D), separators=(',', ':')).encode(); hd += b' ' * ((4 - len(hd) % 4) % 4); bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(hd)) + hd + b''.join(blobs)); g.close(); d = bio.getvalue(); open(os.path.join(OUT, 'builds.tex'), 'wb').write(d); v = hashlib.sha1(d).hexdigest()[:8]; print(len(d) // 1024, 'KB; triangles near', sum(r['triangles']['near'] for r in rows), 'far', sum(r['triangles']['far'] for r in rows))
    if os.path.exists(JS): s = open(JS).read(); s = re.sub(r'(/\*<builds>\*/).*?(/\*</builds>\*/)', lambda m: m[1] + 'const FILE = %s, LIST = [\n  %s,\n];' % (json.dumps(v), ',\n  '.join(json.dumps(r, separators=(',', ':')) for r in rows)) + m[2], s, flags=re.S); open(JS, 'w').write(s)
if __name__ == '__main__': main()
