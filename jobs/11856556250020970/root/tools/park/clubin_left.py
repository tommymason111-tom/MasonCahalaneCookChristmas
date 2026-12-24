# (used by clubin.py) THE LEFT-HAND SIDE OF THE CLUBHOUSE: where the bar's carried on to just past the middle (the tall lit fridge, the sink, the ice, all there is for making cocktails, the
# upside-down bottles on the wall), and past it the pool table under its lamp, the long leather seat, the cues on the wall, the darts, and the club's Christmas tree.
# No photo of it: it's how the family say it is, made of the same stuff as the side there are photos of. The photos' own frame (clubin_parts.py): x is u, z is -w.
# Where things are is the same as BAR, POOL, DARTS and PEOPLE in js/levels/clubspec.js: change both or neither.
import math
import numpy as np
from clubin_kit import LAMP, LAYERS, REG, Heap, smooth, rounded, v3, nrm, lin, PLAIN, METAL, GLOW
import clubin_parts as P
from clubin_parts import FLOOR, W3, U3, MID, SOFFIT, LOW, BEAM, JOIST, BLUE, BRASS, CHROME, DARK, TAN, bottle, glass, stool
CT, BLUE2 = 1.035, (32, 124, 200); LEATHER, MAHOG, BAIZE = (206, 104, 56), (104, 52, 32), (16, 108, 58)
TU, TW, BED, A, B, OUT, RAIL, BALL = -10.95, 6.2, .79, .457, .9145, (1.0675, .61), .832, .0254      # (the pool table: its middle; its cloth; half what there is to play on, across and along; half its outside; its rail; a ball)

def strip(h, name, x0, y0, x1, y1, z, i=0, n=1, gloss=.2, kind=PLAIN, tint=(255, 255, 255), back=False):
    """part of a drawn strip (the i-th of n along it), flat, facing +z"""
    l, u0, v0, u1, v1 = REG[name]; d = (u1 - u0) / n; st = h.st; h.st = (l, lin(tint), gloss, kind, 1, LAYERS[l]); h.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), [(u0 + d * i, v0), (u0 + d * (i + 1), v0), (u0 + d * (i + 1), v1), (u0 + d * i, v1)], (0, 0, 1)); h.st = st
def framed(h, name, w, y, frame=(110, 74, 46), b=.035, mount=0.0):
    """a drawn thing in a wooden frame on the wall behind it, its middle at nought"""
    h.wear('wood', frame, .45, m=.5); W, H = w / 2 + mount, y / 2 + mount
    for x0, y0, x1, y1, g in ((-W - b, -H - b, W + b, -H, 'x'), (-W - b, H, W + b, H + b, 'x'), (-W - b, -H, -W, H, 'y'), (W, -H, W + b, H, 'y')): h.box(x0, y0, 0, x1, y1, .028, .005, g)
    if mount: h.wear('plaster', (238, 232, 218), .05); h.quad((-W, -H, .008), (W, -H, .008), (W, H, .008), (-W, H, .008))
    with h.at(0, -y / 2, .010): h.label(name, w, y, gloss=.3)
def plate(h, poly, y0, y1, dots, edge=.008, inner=None):
    """a flat thing cut to any outline, holes and all: its top carries its own light, its outside edge is rounded over; inner: how far down the edges of its holes go"""
    from shapely.ops import triangulate
    top = poly.buffer(-edge, join_style=1) if edge else poly; x0, z0, x1, z1 = top.bounds; k = len(h.rects); h.rects.append([x1 - x0, z1 - z0, dots]); m = h.st[4]
    for T in triangulate(top):
        if not top.contains(T.representative_point()): continue
        V = np.array(T.exterior.coords)[:3]; h.add([(x, y1, z) for x, z in V], [(0, 1, 0)] * 3, V / m, [(0, 1, 2)], lm=np.array([(k * 1000 + 100 + (x - x0) / (x1 - x0) * 100, (z - z0) / (z1 - z0)) for x, z in V]))
    def side(ring, rows, out):
        q = np.array(ring.coords)[:-1]; n = len(q); a = np.roll(q, 1, 0) - np.roll(q, -1, 0); N = np.c_[-a[:, 1], a[:, 0]]; N /= np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True)); N *= (1 if ring.is_ccw else -1) * out; l = np.r_[0, np.cumsum(np.linalg.norm(np.roll(q, -1, 0) - q, axis=1))]; V, NN, U = [], [], []
        for off, y, ny in rows:
            for i in range(n + 1): j = i % n; V.append((q[j, 0] + N[j, 0] * off, y, q[j, 1] + N[j, 1] * off)); NN.append((N[j, 0] * (1 - ny), ny, N[j, 1] * (1 - ny))); U.append((l[i] / m, y / m))
        h.add(V, NN, U, [t for r in range(len(rows) - 1) for i in range(n) for a in [r * (n + 1) + i] for t in ((a, a + 1, a + n + 2), (a, a + n + 2, a + n + 1))])
    side(top.exterior, [(0, y1, 1), (edge * .7, y1 - edge * .3, .6), (edge, y1 - edge, .1), (edge, y0, 0)] if edge else [(0, y1, 0), (0, y0, 0)], 1)
    if inner is not None:
        for r in top.interiors: side(r, [(0, y1, 1), (edge * .7, y1 - edge * .3, .6), (edge, y1 - edge, .1), (edge, inner, 0)] if edge else [(0, y1, 0), (0, inner, 0)], -1)

# ---------------------------------------------------------------- behind the bar: for making drinks
def can(h, i): 
    n = 6 if h.far else 8; h.wear('plaster', (196, 198, 202), .7, METAL); h.lathe([(.024, 0), (.032, .008)], n); h.lathe([(.032, .108), (.027, .116), (.001, .114)], n); l, u0, v0, u1, v1 = REG['cans']; d = (u1 - u0) / 8; st = h.st; h.st = (l, lin((226, 226, 226)), .5, PLAIN, 1, LAYERS[l]); V, N, T = [], [], []
    for j in range(n + 1): t = 2 * math.pi * (j / n - .5); V += [(math.sin(t) * .032, .008, math.cos(t) * .032), (math.sin(t) * .032, .108, math.cos(t) * .032)]; N += [(math.sin(t), 0, math.cos(t))] * 2; q = u0 + d * (i + .02 + .96 * abs((2 * j / n + .0) % 2 - 1 if 0 else ((j / n * 2.2 - .6) % 1.0))); T += [(q, v0), (q, v1)]
    h.add(V, N, T, [t for j in range(n) for a in [j * 2] for t in ((a, a + 2, a + 3), (a, a + 3, a + 1))]); h.st = st
def milk(h, cap=(40, 110, 196)):
    h.wear('plaster', (250, 250, 246), .4); h.box(-.042, 0, -.042, .042, .15, .042, .012); h.lathe([(.04, .148), (.018, .2), (.018, .212)], 8); h.wear('plaster', cap, .4); h.lathe([(.021, .21), (.021, .232), (.001, .232)], 8)
def carton(h, c, c2):
    h.wear('plaster', c, .3); h.box(-.035, 0, -.035, .035, .19, .035, .003); h.wear('plaster', c2, .3); h.box(-.0355, .06, -.0355, .0355, .12, .0355); h.wear('plaster', c, .3); h.quad((-.035, .19, .035), (.035, .19, .035), (.035, .228, .0), (-.035, .228, .0)); h.quad((.035, .19, -.035), (-.035, .19, -.035), (-.035, .228, 0), (.035, .228, 0)); h.box(-.035, .226, -.003, .035, .24, .003)
def tallfridge(h):
    """two glass doors, lit inside, ICE COLD DRINKS along its top; its middle at nought, its back to -z"""
    W, D, T = .6, .65, 1.95; far = h.far; h.wear('plaster', (24, 25, 29), .45); b = .035
    h.box(-W, 0, -D, W, .11, 0, .006); h.box(-W, T - .2, -D, W, T, 0, .006); h.box(-W, .11, -D, -W + b, T - .2, 0); h.box(W - b, .11, -D, W, T - .2, 0); h.box(-.018, .11, -.045, .018, T - .2, 0)
    if not far:
        h.wear('plaster', (12, 12, 14), .3)
        for i in range(6): h.box(-W + .1, .03 + i * .011, -.004, W - .1, .036 + i * .011, .0015)
    strip(h, 'ice', -W + .02, T - .185, W - .02, T - .015, .0012, kind=GLOW, gloss=.3)
    y0, y1 = .11, T - .2; h.wear('plaster', (232, 240, 246), .25); h.quad((-W + b, y0, -D + .03), (W - b, y0, -D + .03), (W - b, y1, -D + .03), (-W + b, y1, -D + .03)); c = .0015; h.quad((-W + b + c, y0, 0), (-W + b + c, y0, -D), (-W + b + c, y1, -D), (-W + b + c, y1, 0), n=(1, 0, 0)); h.quad((W - b - c, y0, 0), (W - b - c, y0, -D), (W - b - c, y1, -D), (W - b - c, y1, 0), n=(-1, 0, 0)); h.quad((-W + b, y0 + .0015, 0), (W - b, y0 + .0015, 0), (W - b, y0 + .0015, -D), (-W + b, y0 + .0015, -D), n=(0, 1, 0)); h.quad((-W + b, y1 - .0015, 0), (W - b, y1 - .0015, 0), (W - b, y1 - .0015, -D), (-W + b, y1 - .0015, -D), n=(0, -1, 0))
    ys = [y0 + .012, .45, .75, 1.04, 1.33]
    h.wear('plaster', (212, 218, 224), .5)
    for y in ys[1:]: h.box(-W + b, y - .012, -.07, W - b, y, -D + .04)
    h.wear('plaster', (240, 248, 255), .4, GLOW)
    for x in (-W + b + .008, W - b - .008): h.box(x - .006, y0 + .03, -.05, x + .006, y1 - .03, -.06)
    K = ['bottles', 'cans', 'cans', 'mixers', 'milk']
    for s, (y, k) in enumerate(zip(ys, K)):
        n = 9 if far else 13 if k != 'bottles' else 11
        for r in ((0,) if far or k != 'cans' else (0, 1)):
            for i in range(n):
                x = -W + b + .055 + (2 * W - 2 * b - .11) * i / (n - 1)
                if abs(x) < .03 and r == 0: x += .02
                with h.at(x, y, -.115 - r * .085, ry=.25 * ((i * 5 + s) % 3 - 1)):
                    if k == 'cans': can(h, (i // 2 + s * 3 + r) % 8)
                    elif k == 'bottles': bottle(h, ('brown', 'green', 'amber', 'clear')[(i // 3) % 4], .84, (1, 3, 5, 0)[(i // 3) % 4] if r == 0 else None, .84, [(214, 180, 100), (196, 30, 34), (240, 240, 236)][(i // 3) % 3])
                    elif k == 'mixers': bottle(h, ('clear', 'lime', 'amber', 'pink')[(i // 2) % 4], .6, (4, 3, 5, 6)[(i // 2) % 4] if r == 0 else None, .86, (236, 200, 60))
                    elif i % 13 < 5 and i % 2 == 0: milk(h, ((40, 110, 196), (40, 150, 80), (200, 40, 50))[i // 2 % 3])
                    elif i >= 5 and i % 2: carton(h, *(((250, 150, 40), (255, 236, 190)), ((190, 30, 50), (250, 230, 220)), ((250, 214, 80), (60, 130, 60)), ((110, 180, 70), (244, 250, 230)))[i // 2 % 4])
    h.group = 'work'; h.wear('plaster', (20, 21, 24), .5)      # (the doors: thin dark frames, long steel handles by the middle. 'work': what someone making a drink picks up or opens, in a piece of its own, so the game can put working ones in its place)
    for s in (-1, 1):
        for x0, x1, a, c in ((.02, .045, y0, y1), (W - .055, W - .012, y0, y1), (.045, W - .055, y0, y0 + .035), (.045, W - .055, y1 - .035, y1)): h.box(s * x0, a, 0, s * x1, c, .022, .003 if not far else 0)
    h.wear('plaster', (200, 202, 206), .8, METAL)
    for s in (-1, 1): h.tube([(s * .033, .72, .03), (s * .033, .74, .052), (s * .033, 1.3, .052), (s * .033, 1.32, .03)], .0075, 5 if far else 8)
    h.group = 'back'
def optics(h):
    """eight spirits upside down in a row on their board, each with its measure under it; z: the wall"""
    n, x0, dx = 8, 1.075, .25; h.wear('wood', (128, 76, 46), .4, m=.6); h.box(.92, 1.98, 0, 2.98, 2.09, .022, .005, 'x'); h.box(.92, 1.62, 0, 2.98, 1.67, .022, .005, 'x'); h.wear('plaster', BLUE2, .3, m=.8); h.box(.94, 1.42, 0, 2.96, 2.08, .006)
    for i, (c, lab, liq) in enumerate((('clear', 0, 0), ('blue', 4, 0), ('clear', 3, 0), ('dark', 1, 0), ('amber', 5, 0), ('brown', 2, 0), ('yellow', 6, 0), ('amber', 7, 0))):
        with h.at(x0 + i * dx, 0, .078):
            h.wear('plaster', (190, 192, 196), .75, METAL); h.box(-.012, 1.9, -.078, .012, 1.925, -.03); h.tube([(-.04, 1.91, 0), (-.03, 1.91, -.03), (.03, 1.91, -.03), (.04, 1.91, 0)], .004, 4) if not h.far else None
            with h.at(0, 1.985, 0, rx=math.pi): bottle(h, c, 1.0, None, 1.06, (190, 192, 196))
            if not h.far:      # (its label the right way up, made for hanging there)
                l, u0, v0, u1, v1 = REG['labels']; d = (u1 - u0) / 8; st = h.st; h.st = (l, lin((236, 230, 220)), .1, PLAIN, 1, LAYERS[l]); a = np.linspace(-1.05, 1.05, 6); R = .0402; h.add([(math.sin(t) * R, y, math.cos(t) * R) for t in a for y in (1.84, 1.94)], [(math.sin(t), 0, math.cos(t)) for t in a for _ in (0, 1)], [(u0 + d * (lab + .02 + .96 * (t / 2.1 + .5)), v) for t in a for v in (v0, v1)], [q for j in range(5) for b in [j * 2] for q in ((b, b + 2, b + 3), (b, b + 3, b + 1))]); h.st = st
            h.wear('plaster', (196, 206, 208), .8); h.lathe([(.0145, 1.6), (.019, 1.61), (.019, 1.672), (.014, 1.69)], 6 if h.far else 10); h.wear('plaster', (190, 192, 196), .8, METAL); h.lathe([(.004, 1.565), (.006, 1.58), (.0145, 1.6)], 6 if h.far else 10); h.box(-.024, 1.598, .012, .024, 1.604, .03)
def ingredients(h):
    """along the counter, left to right: the sink, the ice, the blender, the shaker on its mat, the fruit, the clean glasses"""
    far = h.far; S = (196, 199, 203); y = CT
    with h.at(-.28, y, -7.85):      # the sink: a steel bowl let into a steel top, a draining board, a swan-necked tap
        h.wear('plaster', S, .72, METAL); h.box(-.36, 0, -.24, .36, .008, .24, .003); h.wear('plaster', (92, 95, 100), .55, METAL)
        for x0, x1 in ((-.33, .02),): h.quad((x0, .0095, .19), (x1, .0095, .19), (x1, .0095, -.17), (x0, .0095, -.17), n=(0, 1, 0)); h.wear('plaster', S, .8, METAL); [h.box(*q, .004) for q in ((x0 - .015, .004, .19, x1 + .015, .024, .205), (x0 - .015, .004, -.185, x1 + .015, .024, -.17), (x0 - .015, .004, -.185, x0, .024, .205), (x1, .004, -.185, x1 + .015, .024, .205))]; h.wear('plaster', (48, 50, 54), .5, METAL); h.lathe([(.022, .011), (.001, .0105)], 8) if 0 else None
        h.wear('plaster', S, .75, METAL)
        for i in range(0 if far else 7): h.box(.06 + i * .04, .008, -.18, .072 + i * .04, .0125, .19)
        h.tube(smooth([(-.15, .005, -.21), (-.15, .2, -.21), (-.15, .29, -.19), (-.15, .315, -.13), (-.15, .29, -.07), (-.15, .24, -.06)], 1 if far else 3), .0115, 5 if far else 8); h.lathe([(.024, .008), (.024, .02), (.014, .03)], 8) if 0 else None
        for s in (-1, 1): h.tube([(-.15 + s * .07, .008, -.21), (-.15 + s * .07, .05, -.21)], .011, 6); h.tube([(-.15 + s * .05, .055, -.21), (-.15 + s * .1, .055, -.2)], .0065, 5)
        h.wear('plaster', (70, 170, 90), .5); h.box(.24, .008, -.2, .29, .11, -.15, .008) if not far else None
    with h.at(.55, y, -7.8):      # the ice: a deep steel tub full of it, a scoop stuck in
        h.wear('plaster', S, .75, METAL); X, Z, H = .19, .15, .12
        for q in ((-X, 0, Z - .008, X, H, Z), (-X, 0, -Z, X, H, -Z + .008), (-X, 0, -Z, -X + .008, H, Z), (X - .008, 0, -Z, X, H, Z)): h.box(*q, .002)
        h.wear('plaster', (150, 176, 190), .5); h.quad((-X, .075, Z), (X, .075, Z), (X, .075, -Z), (-X, .075, -Z), n=(0, 1, 0)); r = np.random.default_rng(12); h.wear('plaster', (226, 240, 248), .92)
        for i in range(0 if far else 34):
            with h.at((r.random() - .5) * 2 * (X - .03), .082 + r.random() * .022, (r.random() - .5) * 2 * (Z - .03), ry=r.random() * 3, rx=(r.random() - .5) * 1.2, rz=(r.random() - .5) * 1.2): h.box(-.013, -.012, -.013, .013, .012, .013, .003 if i % 2 else 0)
        h.group = 'work'; h.wear('plaster', S, .8, METAL)
        with h.at(.05, .11, .02, ry=.7, rx=-.5): h.grid([[(math.sin(a) * .032, -math.cos(a) * .028, z) for a in np.linspace(-1.5, 1.5, 7)] for z in (-.1, -.05, 0)], both=True); h.tube([(0, 0, 0), (0, .012, .05), (0, .012, .11)], .007, 6)
    with h.at(1.1, y, -7.8, ry=.12):      # the blender
        h.wear('plaster', (34, 35, 39), .5); h.lathe([(.085, 0), (.088, .02), (.07, .1), (.06, .125), (.001, .125)], 8 if far else 18); h.wear('plaster', S, .8, METAL); h.lathe([(.022, .001), (.022, .008), (.001, .008)], 10) if 0 else h.box(-.03, .03, .078, .03, .06, .0835, .002); h.wear('plaster', (180, 198, 204), .92); h.lathe([(.05, .125), (.056, .15), (.075, .34), (.078, .345), (.074, .345), (.05, .155)], 8 if far else 18); h.wear('plaster', (222, 82, 110), .3); h.lathe([(.0535, .15), (.0645, .25), (.001, .25)], 8 if far else 18) if 0 else None
        h.wear('plaster', (30, 31, 34), .5); h.lathe([(.08, .343), (.08, .362), (.035, .366), (.032, .386), (.001, .388)], 8 if far else 18); h.tube(smooth([(.074, .32, 0), (.12, .31, 0), (.125, .22, 0), (.066, .18, 0)], 1 if far else 3), .01, 6)
    h.group = 'back'
    with h.at(1.6, y, -7.72):      # the cocktail maker's mat: shaker, the other half of one, measure, strainer, long spoon
        h.wear('plaster', (22, 23, 27), .15); h.box(-.24, 0, -.14, .24, .006, .14, .002)
        with h.at(0, .0068, .135, rx=-math.pi / 2): h.label('mat', .2, .066)
        h.group = 'work'; h.wear('plaster', (206, 208, 212), .92, METAL); n = 8 if far else 18
        with h.at(-.07, .006, -.03): h.lathe([(.034, 0), (.036, .004), (.044, .13), (.0445, .134), (.043, .138), (.036, .168), (.024, .19), (.0235, .2), (.0225, .222), (.018, .23), (.001, .231)], n)
        with h.at(.045, .006, -.06): h.lathe([(.036, 0), (.047, .16), (.0485, .163), (.045, .163), (.034, .01), (.001, .01)], n)
        if not far:
            with h.at(.14, .006, .0): h.lathe([(.022, 0), (.009, .045), (.02, .1), (.0205, .1), (.017, .1), (.004, .05)], 14)
            with h.at(-.16, .012, .05, ry=.6): h.lathe([(.042, 0), (.044, .002), (.042, .004), (.001, .004)], 16); h.box(.04, 0, -.01, .12, .004, .01, .001); h.wear('plaster', (150, 152, 158), .7, METAL); h.tube([(math.sin(a) * .036, .001, math.cos(a) * .036) for a in np.linspace(-1.2, 4.3, 24)], .005, 5)
            h.wear('plaster', (206, 208, 212), .9, METAL); h.tube([(.02, .01, .1), (.2, .011, .07)], .0026, 5); h.tube([(.2, .011, .07), (.225, .011, .066)], .008, 6, flat=.3)
    h.group = 'back'
    with h.at(2.12, y, -7.74, ry=-.08):      # the board of fruit
        h.wear('wood', (214, 158, 100), .35, m=.4); h.box(-.2, 0, -.13, .2, .02, .13, .005, 'x'); Y = .02; n, m_ = (8, 5) if far else (12, 8)
        def fruit(x, z, r, c, sy=.92): h.wear('plaster', c, .45); 
        for x, z, r, c, k in ((-.15, -.07, .034, (250, 208, 40), 1.2), (-.08, -.085, .033, (250, 214, 52), 1.2), (.0, -.08, .027, (96, 156, 40), 1.1), (.055, -.09, .026, (112, 170, 52), 1.1), (.13, -.07, .038, (246, 140, 34), 1), (-.115, -.075, .033, (246, 200, 36), 1.2)):
            with h.at(x, Y + r * .95 + (.045 if (x, z) == (-.115, -.075) else 0), z, ry=x * 40, rz=.5): h.wear('plaster', c, .45); h.sweep([(-r * k * math.cos(t), 0, 0) for t in np.linspace(.12, math.pi - .12, m_)], [(math.cos(a), math.sin(a)) for a in np.arange(n) * 2 * math.pi / n], k=[r * math.sin(t) for t in np.linspace(.12, math.pi - .12, m_)])
        if not far:
            for i, (x, z, c, c2) in enumerate(((-.12, .05, (250, 208, 40), (252, 240, 160)), (-.085, .06, (250, 208, 40), (252, 240, 160)), (-.045, .052, (250, 208, 40), (252, 240, 160)), (.02, .06, (96, 156, 40), (214, 232, 150)), (.055, .05, (96, 156, 40), (214, 232, 150)))):      # (slices, overlapping)
                r = .03 if i < 3 else .024
                with h.at(x, Y + .004 + i % 2 * .003, z, rx=.12, rz=-.1): h.wear('plaster', c, .4); h.lathe([(r, 0), (r, .005)], 14); h.wear('plaster', (250, 248, 232), .5); h.lathe([(r, .005), (r * .86, .0054)], 14); h.wear('plaster', c2, .7); h.lathe([(r * .86, .0054), (.001, .0056)], 14)
            h.wear('plaster', (210, 212, 216), .85, METAL); h.box(.06, Y, .085, .2, Y + .002, .105); h.wear('plaster', (30, 30, 33), .4); h.box(.2, Y, .084, .29, Y + .014, .106, .004)
        with h.at(.17, Y, .03): glass(h, .03, .085); h.wear('plaster', (60, 150, 62), .3); r = np.random.default_rng(4)
        for i in range(4 if far else 16):      # (mint)
            a, t = i * 2.4, .4 + r.random() * .5
            with h.at(.17 + math.sin(a) * .012, Y + .07 + r.random() * .06, .03 + math.cos(a) * .012, ry=a, rx=-t + .2): P.leaf(h, .045, .015, .2, ((70, 156, 66), (96, 180, 84), (52, 130, 54))[i % 3])
    with h.at(2.66, y, -7.84):      # clean glasses, upside down is for the shelf: tall ones, tumblers, cocktail glasses, on a cloth
        h.wear('cloth', (232, 236, 240), 0, m=.2); h.box(-.25, 0, -.17, .25, .004, .17)
        for i, (x, z) in enumerate(((-.2, -.11), (-.115, -.11), (-.03, -.11), (-.2, -.02), (-.115, -.02))): 
            with h.at(x, .004, z): glass(h, .031, .15)
        for i, (x, z) in enumerate(((-.2, .08), (-.115, .085), (-.03, .075))):
            with h.at(x, .004, z): glass(h, .039, .085)
        n = 8 if far else 16
        for x, z, k in ((.07, -.09, 0), (.18, -.1, 0), (.07, .05, 1), (.18, .06, 1)):      # (the wide ones: a triangle on a stem, a saucer on a stem)
            with h.at(x, .004, z): h.wear('plaster', (206, 216, 218), .85); h.lathe(([(.032, 0), (.032, .003), (.005, .008), (.004, .085), (.05, .145), (.0505, .146), (.048, .145), (.001, .092)] if not k else [(.031, 0), (.031, .003), (.005, .008), (.004, .08), (.03, .092), (.046, .115), (.047, .13), (.0455, .13), (.044, .116), (.001, .09)]), n)
def drinks(h):
    h.group = 'back'; far = h.far
    with h.at(-1.35, FLOOR, -7.68): tallfridge(h)
    h.solid(-1.35, -8.0, 1.2, .66, 1.97)
    l, u0, v0, u1, v1 = REG['hexes']; nx = 19; a, b = P.CL, 3.0      # (tiles behind the counter, as there are behind the bottles)
    for i in range(nx): x0, x1 = a + (b - a) * i / nx, a + (b - a) * (i + 1) / nx; h.st = (l, lin((200, 208, 204)), .4, PLAIN, 1, LAYERS[l]); h.quad((x0, CT, -W3 + .008), (x1, CT, -W3 + .008), (x1, 1.36, -W3 + .008), (x0, 1.36, -W3 + .008), [(u0, v0), (u1, v0), (u1, v0 + (v1 - v0) * .88), (u0, v0 + (v1 - v0) * .88)])
    h.wear('wood', (128, 76, 46), .35, m=.6); h.box(a, 1.355, -W3, b, 1.385, -W3 + .03, .004, 'x')
    with h.at(0, 0, -W3): optics(h)
    ingredients(h)
    # the dark glass shelves over the sink, with their lights
    h.wear('plaster', (24, 25, 28), .5)
    for c, d in ((1.385, 1.41), (1.76, 1.78), (2.14, 2.17)): h.box(-.66, c, -8.05, .5, d, -8.33, .003)
    for u in (-.66, -.09, .48): h.box(u, 1.385, -8.05, u + .02, 2.17, -8.33, .003)
    h.quad((-.64, 1.4, -8.33), (.5, 1.4, -8.33), (.5, 2.15, -8.33), (-.64, 2.15, -8.33))
    if not far:
        for i in range(20):
            with h.at(-.575 + (i % 10) * .108 + .02 * (i // 10) + (.03 if i % 10 > 4 else 0), (1.41, 1.78)[i // 10], -8.18): glass(h, .036, .15 if i // 10 == 0 else .12)
    h.wear('plaster', (236, 244, 255), .5, GLOW); h.box(-.6, 2.13, -8.1, .44, 2.138, -8.12); h.box(-.6, 1.752, -8.1, .44, 1.759, -8.12)
    # the doors: to the kitchen, behind the bar, with its round window; to the toilets, past its end
    for u, nm, c in ((-2.45, 'staff', (44, 126, 190)), (-4.35, 'toilets', (236, 234, 228))):
        with h.at(u, FLOOR, -W3): 
            h.group = 'back' if nm == 'staff' else 'pool'; h.wear('plaster', (248, 246, 242), .3)
            for x0, x1, y0, y1 in ((-.47, -.39, 0, 2.06), (.39, .47, 0, 2.06), (-.47, .47, 1.98, 2.06)): h.box(x0, y0, 0, x1, y1, .045, .005)
            h.wear('plaster', c, .35); h.box(-.39, .01, 0, .39, 1.98, .03, .002); h.wear('plaster', tuple(v * .9 for v in c), .35)
            for y0, y1 in ((.14, .84), (1.0, 1.84)) if nm != 'staff' else ((.14, .84),):
                for q in ((-.28, y0, .03, .28, y0 + .02, .037), (-.28, y1 - .02, .03, .28, y1, .037), (-.28, y0, .03, -.26, y1, .037), (.26, y0, .03, .28, y1, .037)): h.box(*q, .002)
            if nm == 'staff':
                with h.at(0, 1.5, .03, rx=math.pi / 2): h.wear('plaster', (200, 170, 100), .8, METAL); h.lathe([(.17, 0), (.17, .014), (.145, .016), (.14, .004)], 14 if far else 28); h.wear('plaster', (30, 36, 44), .9); h.lathe([(.142, .004), (.001, .004)], 14 if far else 28)
            h.wear('plaster', (200, 170, 100), .8, METAL); h.box(.27, .98, .03, .34, 1.12, .034, .001); h.tube([(.305, 1.05, .034), (.305, 1.05, .07), (.22, 1.05, .075)], .008, 6)
            h.wear('plaster', (190, 160, 96), .75, METAL); h.box(-.33, .06, .03, .33, .2, .0325) if nm == 'staff' else None
            with h.at(0, 1.16 if nm == 'staff' else 2.1, .034 if nm == 'staff' else .004): h.label(nm, .3 if nm == 'staff' else .36, .093 if nm == 'staff' else .111, gloss=.3)

# ---------------------------------------------------------------- the pool table
def pocketspots(): return [(sx * (B + .012), sz * (A + .012), .052, math.atan2(sx, sz)) for sx in (-1, 1) for sz in (-1, 1)] + [(0, sz * (A + .043), .049, math.atan2(0, sz)) for sz in (-1, 1)]
def cushions(far):
    """each cushion's nose, seen from above, from pocket to pocket: straight, its ends curling away round the pockets"""
    r, c, m = .048, .060, .049; k = 3 if far else 6; arc = [math.pi / 2 * i / k for i in range(k + 1)]; out = []
    def run(p0, p1, along, inn):      # (from p0 to p1; along: which way; inn: towards the middle of the table)
        p0, p1, d, q = (np.array(v, 'f8') for v in (p0, p1, along, inn)); L = [(p0 + d * r - d * r * math.cos(t) - q * r * (1 - math.sin(t)), -d * math.cos(t) + q * math.sin(t)) for t in arc]; R = [(p1 - d * r + d * r * math.cos(t) - q * r * (1 - math.sin(t)), d * math.cos(t) + q * math.sin(t)) for t in arc[::-1]]; mid = [(L[-1][0] + (R[0][0] - L[-1][0]) * i / 5, q) for i in range(1, 5)] if not far else []; out.append((L + mid + R, q))
    for sz in (-1, 1): run((-B + c, sz * A), (-m, sz * A), (1, 0), (0, -sz)); run((m, sz * A), (B - c, sz * A), (1, 0), (0, -sz))
    for sx in (-1, 1): run((sx * B, -A + c), (sx * B, A - c), (0, 1), (-sx, 0))
    return out
def pooltable(h):
    """a pub's pool table, its long way along x, its middle at nought, heights from the terrace: green cloth, dark polished wood, black pockets, a slot for the money"""
    from shapely.geometry import Point, box as sq
    from shapely.ops import unary_union
    far = h.far; n = 6 if far else 16; pk = pocketspots(); holes = unary_union([Point(x, z).buffer(r, n // 4 if far else 5) for x, z, r, _ in pk]); h.wear('cloth', BAIZE, 0, m=.03)
    plate(h, sq(-B - .03, -A - .03, B + .03, A + .03).difference(holes), BED - .02, BED, 26 if far else 120, 0, None)
    # the lines on the cloth: the one you break from, its half circle, the spot for the black
    h.wear('plaster', (206, 224, 206), 0); x = B - .366; y = BED + .0006; q = .0016
    h.quad((x - q, y, A), (x + q, y, A), (x + q, y, -A), (x - q, y, -A), n=(0, 1, 0)); a = np.linspace(-math.pi / 2, math.pi / 2, 8 if far else 24); h.grid([[(x + math.cos(t) * r, y, math.sin(t) * r) for t in a] for r in (.1525 - q, .1525 + q)], face=(0, 1, 0))
    with h.at(-B / 2, y, 0): h.wear('plaster', (20, 24, 22), 0); h.lathe([(.006, 0), (.0001, .0002)], 8)
    # the cushions
    h.wear('cloth', BAIZE, 0, m=.03); e = .0495
    for run, inn in cushions(far):
        rows = []
        for y, off in ((.0015, .016), (.029, .0), (.034, .0008), (.0395, .012)): rows.append([(p[0] - d[0] * off, BED + y, p[1] - d[1] * off) for p, d in run])
        rows.append([(p[0] if inn[0] == 0 else -inn[0] * (B + e), BED + .0415, p[1] if inn[1] == 0 else -inn[1] * (A + e)) for p, d in run]); h.grid(rows[:3], face=(inn[0], .2, inn[1])); h.grid(rows[2:], face=(0, 1, 0))
    # the rail round it, cut away for the pockets
    h.wear('wood', MAHOG, .72, m=.8); outer = sq(-OUT[0] + .05, -OUT[1] + .05, OUT[0] - .05, OUT[1] - .05).buffer(.05, 2 if far else 6); plate(h, outer.difference(unary_union([sq(-B - .046, -A - .046, B + .046, A + .046), holes])), RAIL - .055, RAIL, 20 if far else 60, .007, BED - .01)
    if not far:
        h.wear('plaster', (244, 240, 226), .8)      # (the pearl dots along it)
        for i in (-3, -2, -1, 1, 2, 3):
            for s in (-1, 1): 
                with h.at(i * B / 4, RAIL + .0004, s * (OUT[1] - .052)): h.lathe([(.0055, 0), (.0001, .0002)], 8)
        for i in (-1, 0, 1):
            for s in (-1, 1): 
                with h.at(s * (OUT[0] - .052), RAIL + .0004, i * A / 2): h.lathe([(.0055, 0), (.0001, .0002)], 8)
    for x, z, r, a in pk:      # the pockets: a black well with a leather lip round its outside
        with h.at(x, 0, z):
            k = 8 if far else 20; h.wear('plaster', (16, 16, 18), .2); h.lathe([(r, BED - .001), (r * .96, BED - .1), (.001, BED - .102)], k); w = 1.75 if x else 1.5; h.wear('leather', (40, 36, 36), .5, m=.3); h.lathe([(r - .0015, BED - .012), (r - .002, RAIL + .001), (r + .002, RAIL + .0045), (r + .013, RAIL + .0035), (r + .0165, RAIL - .001)], max(5, k // 2 + 2), a - w, a + w, crease=80)
    # its body: sides leaning in a little, a moulding along the bottom, stout legs
    h.wear('wood', tuple(v * .92 for v in MAHOG), .6, m=.9); t, b = (OUT[0] - .02, OUT[1] - .02), (OUT[0] - .1, OUT[1] - .1); y0, y1 = .53, RAIL - .054; c = lambda s, q, y: (q[0] * s[0], y, q[1] * s[1])
    for s0, s1 in (((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))): h.quad(c(s0, b, y0), c(s1, b, y0), c(s1, t, y1), c(s0, t, y1))
    h.wear('plaster', (20, 17, 16), .3); h.quad((-t[0], y1 - .0, t[1]), (t[0], y1, t[1]), (t[0], y1, -t[1]), (-t[0], y1, -t[1]), n=(0, -1, 0)) if 0 else None; h.quad((-b[0], y0, b[1]), (b[0], y0, b[1]), (b[0], y0, -b[1]), (-b[0], y0, -b[1]), n=(0, -1, 0)); h.wear('plaster', (190, 156, 92), .7, METAL)
    for x0, x1, z0, z1 in ((-t[0] - .004, t[0] + .004, t[1] - .004, t[1] + .004), (-t[0] - .004, t[0] + .004, -t[1] - .004, -t[1] + .004), (t[0] - .004, t[0] + .004, -t[1], t[1]), (-t[0] - .004, -t[0] + .004, -t[1], t[1])): h.box(x0, y1 - .012, z0, x1, y1 - .002, z1)
    h.wear('wood', MAHOG, .65, m=.8); m = .018
    for x0, x1, z0, z1, g in ((-b[0] - m, b[0] + m, b[1] - .01, b[1] + m, 'x'), (-b[0] - m, b[0] + m, -b[1] - m, -b[1] + .01, 'x'), (b[0] - .01, b[0] + m, -b[1], b[1], 'z'), (-b[0] - m, -b[0] + .01, -b[1], b[1], 'z')): h.box(x0, y0 - .012, z0, x1, y0 + .034, z1, 0 if far else .008, g)
    for sx in (-1, 1):
        for sz in (-1, 1):
            with h.at(sx * (b[0] - .1), 0, sz * (b[1] - .1)):
                h.wear('wood', MAHOG, .62, m=.8); s = rounded(.15, .15, .012, 1) if not far else [(-.075, -.075), (.075, -.075), (.075, .075), (-.075, .075)]; h.sweep([(0, y0, 0), (0, y0 - .1, 0), (0, y0 - .101, 0), (0, .14, 0), (0, .139, 0), (0, FLOOR + .03, 0)] if not far else [(0, y0, 0), (0, FLOOR + .03, 0)], s, up=(0, 0, 1), k=[1, 1, .84, .66, .8, .8] if not far else [.9, .7]); h.wear('plaster', (24, 24, 26), .4); h.lathe([(.034, FLOOR), (.034, FLOOR + .012), (.016, FLOOR + .03)], 8)
    if not far:
        for s, L_ in ((1, (B * .56, OUT[1])),):      # the money slot on its long side, towards the windows
            k = (t[1] - b[1]) / (y1 - y0); 
            with h.at(L_[0], .565, b[1] + (.565 - y0) * k + .003, rx=math.atan(k)): h.wear('plaster', (60, 60, 64), .5); h.box(-.076, -.006, -.01, .076, .186, .002, .003); h.label('coinplate', .135, .174, gloss=.45) if 0 else None; h.wear('plaster', (170, 172, 176), .7, METAL)
            with h.at(L_[0], .568, b[1] + (.568 - y0) * k + .0062, rx=math.atan(k)): h.label('coinplate', .14, .18, gloss=.45); h.wear('plaster', (196, 198, 202), .8, METAL); h.box(-.03, .085, .001, .03, .094, .05, .002); h.box(-.034, .08, .05, .034, .099, .056, .002)
        k = (t[0] - b[0]) / (y1 - y0)      # where the balls come back to, at the end by the bar: a lit-up black mouth with a brass surround
        with h.at(b[0] + .035 * k + .003, y0 + .05, 0, ry=math.pi / 2):
            with h.at(rx=math.atan(k)): h.wear('plaster', (10, 10, 11), .1); h.quad((-.19, 0, .001), (.19, 0, .001), (.19, .085, .001), (-.19, .085, .001)); h.wear('plaster', (190, 156, 92), .7, METAL); [h.box(*q, .002) for q in ((-.2, -.008, 0, .2, .002, .012), (-.2, .083, 0, .2, .093, .008), (-.2, 0, 0, -.19, .085, .008), (.19, 0, 0, .2, .085, .008))]
def poollamp(h):
    """over it: a brass bar on two chains, three deep green shades, white inside, their bulbs"""
    n = 12 if h.far else 22; h.wear('plaster', (190, 156, 92), .8, METAL); Y = 2.1; h.tube([(-.72, Y, 0), (.72, Y, 0)], .011, 6 if h.far else 10)
    for s in (-1, 1):
        with h.at(s * .72, Y, 0): h.ball(.019, 10, 7)
        h.tube([(s * .5, Y, 0), (s * .5, LOW + .1, 0)], .0045, 4); 
        with h.at(s * .5, LOW + .1, 0): h.lathe([(.001, -.02), (.035, -.018), (.04, 0)], 12)
    for x in (-.52, 0, .52):
        with h.at(x, 0, 0):
            h.wear('plaster', (190, 156, 92), .8, METAL); h.lathe([(.013, Y - .015), (.017, Y), (.013, Y + .015)], 10); h.lathe([(.036, Y - .125), (.03, Y - .1), (.011, Y - .085), (.011, Y)], n // 2)
            h.wear('plaster', (18, 104, 62), .72); h.lathe([(.182, Y - .33), (.176, Y - .325), (.16, Y - .28), (.1, Y - .175), (.05, Y - .13), (.036, Y - .12)], n); h.wear('plaster', (190, 156, 92), .8, METAL); h.lathe([(.1805, Y - .334), (.186, Y - .332), (.186, Y - .324), (.178, Y - .322)], n)
            h.wear('plaster', (255, 236, 200), .42, GLOW); h.lathe([(.036, Y - .128), (.05, Y - .138), (.1, Y - .183), (.158, Y - .284), (.176, Y - .328)][::-1], n); h.wear('plaster', (255, 246, 226), 1.0, GLOW); h.lathe([(.001, Y - .27), (.026, Y - .262), (.038, Y - .235), (.03, Y - .2), (.014, Y - .16)], n // 2)
def cue(h, L=1.45, n=8):
    """a cue stood on its fat end at nought, straight up"""
    F = [(0, .0145, (24, 24, 26)), (.03, .0145, (24, 24, 26)), (.031, .0145, (78, 40, 26)), (.36, .0125, (78, 40, 26)), (.361, .0125, (28, 26, 26)), (.372, .0124, (28, 26, 26)), (.373, .0124, (222, 176, 112)), (L - .025, .0056, (232, 192, 130)), (L - .024, .0058, (206, 170, 96)), (L - .008, .0056, (206, 170, 96)), (L - .007, .0055, (60, 110, 176)), (L, .0042, (60, 110, 176))]
    a = np.arange(n + 1) / n * 2 * math.pi; h.wear('plaster', (255, 255, 255), .62); V, N, C, U = [], [], [], []
    for y, r, c in F:
        for t in a: V.append((math.sin(t) * r, y, math.cos(t) * r)); N.append((math.sin(t), 0, math.cos(t))); C.append(lin(c)); U.append((0, y))
    h.add(V, N, U, [t for i in range(len(F) - 1) for j in range(n) for q in [i * (n + 1) + j] for t in ((q, q + 1, q + n + 2), (q, q + n + 2, q + n + 1))], col=C); h.add([(0, L, 0)] + [(math.sin(t) * .0042, L, math.cos(t) * .0042) for t in a], [(0, 1, 0)] * (n + 2), [(0, 0)] * (n + 2), [(0, i + 1, i + 2) for i in range(n)], col=[lin((60, 110, 176))] * (n + 2))
def cuerack(h):
    """on the wall behind it: a dark wooden rack with four cues stood in it, room for two more, the triangle hung under it and a shelf for the chalk"""
    far = h.far; h.wear('wood', MAHOG, .5, m=.6); h.box(-.33, .42, 0, .33, .5, .09, .006 if not far else 0, 'x'); h.box(-.33, .62, 0, .33, 1.62, .016, .004 if not far else 0, 'y'); h.box(-.35, 1.44, 0, .35, 1.52, .05, .006 if not far else 0, 'x'); h.box(-.36, 1.61, 0, .36, 1.65, .06, .008 if not far else 0, 'x')
    for x in (-.27, -.162, .162, .27):
        with h.at(x, .5, .048, rx=-.012): cue(h, n=5 if far else 8)
        if not far: h.wear('plaster', (190, 156, 92), .75, METAL); h.tube([(x - .02, 1.48, .05), (x - .018, 1.48, .078), (x + .018, 1.48, .078), (x + .02, 1.48, .05)], .003, 4)
    h.wear('wood', (60, 34, 24), .5, m=.4); q = [(0, 1.32), (-.135, 1.085), (.135, 1.085)]
    for i in range(3): a, b = q[i], q[(i + 1) % 3]; h.bar((*a, .036), (*b, .036), .034, .012, (0, 0, 1) if 0 else (0, 0, 1), 0 if far else .002)
    with h.at(0, 1.2, .0165): h.label('barmat', .15, .075, gloss=.3) if 0 else None
    if not far:
        for x, c in ((-.05, (44, 96, 170)), (.0, (44, 96, 170)), (.055, (30, 130, 90))): h.wear('plaster', c, .1); h.box(x - .011, .5, .05, x + .011, .521, .072, .001)
def boot(h, u0, u1, w=W3, top=1.0):
    """blue boarding along the bottom of a wall that faces +z, a white rail along the top of it"""
    with h.at(u0, FLOOR, -w): h.wear('plaster', BLUE, .26, m=.8); h.boards((0, .1, .012), (1, 0, 0), (0, 1, 0), u1 - u0, top - FLOOR - .1, .105, 0, 1 if h.far else 3, dots=18)
    h.wear('wood', (150, 96, 60), .45, m=.6); h.box(u0, top - .015, -w, u1, top + .022, -w + .04, 0 if h.far else .006, 'x')
def pint(h, c=(226, 146, 40), y=.13):
    n = 7 if h.far else 12; h.wear('plaster', c, .85); h.lathe([(.028, .004), (.037, y - .014)], n); h.wear('plaster', (252, 246, 230), .2); h.lathe([(.037, y - .014), (.0385, y), (.001, y + .003)], n); h.wear('plaster', (214, 222, 222), .8); h.lathe([(.029, 0), (.0395, y + .012)], n) if 0 else h.lathe([(.029, 0), (.029, .005)], n)
def longseat(h, L, n):
    """the long leather seat against the wall: buttoned back, three deep cushions, rolled ends; its middle at nought, its back to -z, L long"""
    far = h.far; h.wear('plaster', (30, 27, 28), .2); h.box(-L / 2 + .04, 0, -.58, L / 2 - .04, .14, -.07); d = (L - .24) / n
    for i in range(n):
        x = -L / 2 + .12 + d * (i + .5); h.wear('leather', LEATHER, .46, m=.5)
        with h.at(x, 0, -.31): h.pad(d - .012, .56, .16, .29, 14 if far else 26, .3, sag=.012); h.box(-d / 2 + .006, .13, -.26, d / 2 - .006, .34, .265, .02)
        # (the back: a panel that swells between its buttons)
        X, Y = (5, 4) if far else (13, 9); G = []
        for j in range(Y):
            v = j / (Y - 1); row = []
            for k in range(X): u = k / (X - 1); s = abs(math.sin(u * math.pi * 3)) * abs(math.sin(v * math.pi * 2.0)) ** .8; row.append(((u - .5) * (d - .006), .42 + v * .5, -.60 + .085 - .03 * v + .035 * s - .05 * max(0, abs(u - .5) * 2 - .92) * 6))
            G.append(row)
        with h.at(x, 0, 0):
            h.grid(G, face=(0, 0, 1))
            if not far:
                h.wear('leather', tuple(v * .72 for v in LEATHER), .5, m=.4)
                for a, b in [(u, v) for v in (.5,) for u in (1 / 3, 2 / 3)]:
                    with h.at((a - .5) * d, .42 + b * .5, -.60 + .085 - .03 * b, rx=math.pi / 2): h.lathe([(.013, 0), (.009, .006), (.001, .008)], 7)
    h.wear('leather', LEATHER, .46, m=.5); h.tube([(-L / 2 + .05, .925, -.555), (0, .925, -.555), (L / 2 - .05, .925, -.555)], .045, 7 if far else 12)
    for s in (-1, 1): h.box(s * (L / 2 - .12), .1, -.6, s * L / 2, .58, -.05, .025); h.tube([(s * (L / 2 - .055), .6, -.6), (s * (L / 2 - .055), .6, -.03)], .07, 8 if far else 14)
    h.solid(0, -.31, L, .6, .47); h.solid(0, -.56, L, .12, .96)
    for i in range(n):
        with h.at(-L / 2 + .12 + d * (i + .5), 0, -.18): h.seat(.445)
def lowtable(h):
    n = 14 if h.far else 30; h.wear('wood', (96, 56, 34), .7, m=.6); h.lathe([(.30, .47), (.315, .476), (.32, .49), (.315, .503), (.30, .508), (.0001, .508)], n); h.wear('plaster', (26, 26, 28), .42); h.lathe([(.17, 0), (.175, .012), (.06, .035), (.03, .06), (.028, .42), (.07, .45), (.14, .47)], n // 2); h.solid(0, 0, .62, .62, .508, y0=.44); h.solid(0, 0, .14, .14, .44)
def lowstool(h):
    n = 14 if h.far else 26; h.wear('leather', LEATHER, .46, m=.4); h.lathe([(.185, .3), (.205, .32), (.21, .37), (.2, .415), (.17, .438), (.0001, .445)], n, crease=80); h.wear('plaster', (200, 170, 100), .75, METAL); h.lathe([(.2, .298), (.206, .3), (.206, .318), (.2, .32)], n); h.wear('wood', (70, 44, 30), .4, m=.5)
    for a in range(4): t = math.pi / 4 + a * math.pi / 2; h.bar((math.sin(t) * .15, .3, math.cos(t) * .15), (math.sin(t) * .18, 0, math.cos(t) * .18), .03, .03)
    h.seat(.44); h.solid(0, 0, .4, .4, .45)
def lounge(h):
    h.group = 'pool'; far = h.far; boot(h, U3, -4.85)
    with h.at(U3, 0, 0, ry=math.pi / 2): boot(h, 4.24, 6.62, 0); boot(h, 7.54, W3, 0)
    with h.at(-6.55, FLOOR, -7.735): longseat(h, 2.9, 3)
    for i, (u, w) in enumerate(((-5.85, 7.1), (-7.25, 7.1))):
        with h.at(u, FLOOR, -w, ry=i * .7):
            lowtable(h)
            with h.at(-.1, .508, .06): pint(h, ((226, 146, 40), (110, 40, 20))[i])
            with h.at(.12, .508, -.05): glass(h, .036, .12) if i else pint(h, (240, 190, 70))
            if not far: h.wear('plaster', (214, 60, 50), .3); h.box(.02, .508, .1, .11, .51, .19); h.wear('plaster', (240, 232, 214), .3); h.box(-.16, .508, -.14, -.07, .5095, -.05); h.wear('wood', (170, 120, 72), .4, m=.3); h.lathe([(.05, .508), (.075, .55), (.07, .55), (.046, .514), (.001, .514)], 14) if 0 else None
    for u, w in ((-5.45, 6.42), (-6.45, 6.55), (-7.6, 6.4)):
        with h.at(u, FLOOR, -w): lowstool(h)
    with h.at(-6.55, 1.52, -W3): framed(h, 'sea', .96, .64, (150, 110, 60), .05, .05)
    strip(h, 'merry', -7.62, 2.16, -5.48, 2.425, -W3 + .012, gloss=.3); h.wear('plaster', (230, 196, 110), .5); h.tube([(-7.75, 2.42, -W3 + .014), (-5.35, 2.42, -W3 + .014)], .004, 4)
    # what's on the wall by the pool table
    with h.at(-8.98, 0, -W3): cuerack(h)
    with h.at(-11.45, 1.62, -W3): framed(h, 'ladder', .6, .8, (150, 100, 60), .04)
    with h.at(-10.42, 1.6, -W3): framed(h, 'huts', .76, .57, (236, 232, 222), .045, .045)
    with h.at(-13.3, 1.55, -W3): framed(h, 'sea', .6, .4, (110, 74, 46), .035, .06) if 0 else None
    # a high shelf along the end by the television, to stand your glass on while it's not your go
    h.wear('wood', (128, 76, 46), .5, m=.6)
    with h.at(U3, 0, 0, ry=math.pi / 2):
        h.box(4.4, 1.05, 0, 6.4, 1.085, .22, .006 if not far else 0, 'x')
        for x in (4.7, 5.4, 6.1): h.bar((x, 1.05, .18), (x, .84, .012), .03, .03)
        for x, k in ((4.75, 0), (5.62, 1), (5.75, 2)):
            with h.at(x, 1.085, .12): pint(h, ((226, 146, 40), (240, 190, 70), (110, 40, 20))[k])
    h.solid(U3 + .11, -5.4, .22, 2.0, 1.085, y0=1.0)
    with h.at(TU, 0, -TW): pooltable(h); poollamp(h); h.solid(0, 0, 2.135, 1.22, BED); [h.solid(x, z, w, d, RAIL, y0=.7) for x, z, w, d in ((0, .558, 2.135, .104), (0, -.558, 2.135, .104), (1.015, 0, .105, 1.22), (-1.015, 0, .105, 1.22))]

# ---------------------------------------------------------------- the front on the left: the darts, a high table, the tree
def darts(h):
    """on the end wall, facing +z from nought: the board in its round black surround on a blue back with chalk boards each side, a lamp over it"""
    far = h.far; y = 1.75; n = 20 if far else 48; h.wear('wood', (96, 56, 34), .45, m=.7); h.box(-.72, y - .5, 0, .72, y + .5, .02, .004 if not far else 0, 'x'); h.wear('plaster', (30, 74, 122), .2); h.box(-.68, y - .46, .018, .68, y + .46, .024)
    with h.at(0, y, .024, rx=math.pi / 2):
        h.wear('plaster', (20, 20, 22), .15); h.lathe([(.35, 0), (.35, .03), (.345, .034), (.23, .034), (.228, .02)], n); h.wear('plaster', (150, 152, 156), .7, METAL); h.lathe([(.2275, .036), (.2265, .0395), (.2255, .036)], n)
    l, u0, v0, u1, v1 = REG['dart']; h.st = (l, lin((236, 236, 236)), .05, PLAIN, 1, LAYERS[l]); cu, cv, k = (u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / 2 * .985; a = np.arange(n) / n * 2 * math.pi; h.add([(0, y, .06)] + [(math.sin(t) * .2255, y + math.cos(t) * .2255, .06) for t in a], [(0, 0, 1)] * (n + 1), [(cu, cv)] + [(cu + math.sin(t) * k, cv + math.cos(t) * k) for t in a], [(0, i + 1, (i + 1) % n + 1) for i in range(n)])
    for s in (-1, 1):
        with h.at(s * .52, y - .3, .0255): h.label('dartscore', .235, .5, gloss=.1) if s < 0 else (h.wear('plaster', (34, 38, 42), .1), h.quad((-.1175, 0, 0), (.1175, 0, 0), (.1175, .5, 0), (-.1175, .5, 0)))
    if not far:
        h.wear('plaster', (236, 236, 230), .1); h.box(.44, y - .32, .024, .5, y - .31, .04)
        for x, yy, c, t in ((.012, .1035, (200, 30, 40), .1), (-.03, .098, (200, 30, 40), -.12), (.05, -.06, (200, 30, 40), .05)):      # (three darts left in it)
            with h.at(x, y + yy, .055, rx=.12 + t * .4, ry=t): h.wear('plaster', (190, 192, 196), .8, METAL); h.tube([(0, 0, 0), (0, 0, .03)], .001, 4); h.wear('plaster', (180, 150, 80), .8, METAL); h.tube([(0, 0, .03), (0, 0, .035), (0, 0, .08), (0, 0, .084)], .0034, 6, k=[.4, 1, 1, .5]); h.wear('plaster', (30, 30, 33), .3); h.tube([(0, 0, .084), (0, 0, .12)], .0017, 4); h.wear('plaster', c, .3); [h.quad((-.012 * math.cos(q), -.012 * math.sin(q), .118), (.012 * math.cos(q), .012 * math.sin(q), .118), (.012 * math.cos(q), .012 * math.sin(q), .142), (-.012 * math.cos(q), -.012 * math.sin(q), .142)) or h.quad((.012 * math.cos(q), .012 * math.sin(q), .118), (-.012 * math.cos(q), -.012 * math.sin(q), .118), (-.012 * math.cos(q), -.012 * math.sin(q), .142), (.012 * math.cos(q), .012 * math.sin(q), .142)) for q in (.4, .4 + math.pi / 2)]
        h.wear('plaster', (124, 98, 56), .7, METAL); h.tube(smooth([(0, y + .5, .02), (0, y + .58, .12), (0, y + .56, .3), (0, y + .5, .36)], 3), .008, 6)
        with h.at(0, y + .5, .36, rx=.7): h.lathe([(.06, -.09), (.055, -.03), (.03, 0), (.001, .004)], 14); h.wear('plaster', (255, 236, 200), 1, GLOW); h.lathe([(.001, -.07), (.05, -.08)][::-1], 12)
    h.wear('plaster', (26, 27, 31), .12); h.box(-.36, FLOOR, .05, .36, FLOOR + .006, 2.9, .002); h.wear('wood', (150, 96, 60), .4, m=.5); h.box(-.36, FLOOR, 2.33, .36, FLOOR + .04, 2.37, .004, 'x'); h.wear('plaster', (240, 238, 230), .1); h.box(-.36, FLOOR + .0405, 2.345, .36, FLOOR + .041, 2.355) if 0 else None
def fir(h, stems, tints, seed, step=.032, hang=.0):
    """sprays of fir: each stem (its points, how long its needles are) drawn as a thin twig with needles down both sides and along its top; lit softly, as if it were a cloud of green"""
    r = np.random.default_rng(seed); V, N, U, I, C = [], [], [], [], []; T = [np.array(lin(t)) for t in tints]
    for pts, l, out in stems:
        p = np.asarray(pts, 'f8'); d = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); n = max(2, int(d / step)); q = np.array([p[min(len(p) - 2, int(t * (len(p) - 1)))] * (1 - (t * (len(p) - 1) - min(len(p) - 2, int(t * (len(p) - 1))))) + p[min(len(p) - 2, int(t * (len(p) - 1))) + 1] * (t * (len(p) - 1) - min(len(p) - 2, int(t * (len(p) - 1)))) for t in np.linspace(0, 1, n + 1)]); col = T[int(r.random() * len(T))] * (.8 + .4 * r.random()); o = nrm(np.asarray(out, 'f8')); b0 = len(V)
        for i in range(n + 1): V.append(q[i]); N.append(o); U.append((0, 0)); C.append(col * (.5 + .3 * i / n))
        for i in range(n):
            t = nrm(q[i + 1] - q[i]); s = nrm(np.cross(t, o) if abs(t @ o) < .95 else np.cross(t, (1, 0, 0))); f = 1 - .45 * i / n
            for a in (s, -s) + ((nrm((s if i % 4 < 2 else -s) * .5 + np.cross(s, t)),) if i % 2 == 0 else ()): w = nrm(a + t * (.75 + .4 * r.random()) + np.array([0, -hang, 0]) + (r.random(3) - .5) * .4); k = len(V); V += [q[i] + (q[i + 1] - q[i]) * .6, q[i] + w * l * f * (.75 + .5 * r.random())]; N += [o, nrm(o + w * .35)]; U += [(0, 0), (0, .02)]; C += [col * .6, col * (1.2 + .5 * r.random())]; I.append((b0 + i, k, k + 1))
    h.wear('plaster', (255, 255, 255), .12); I = np.array(I); V, N, U, C = (np.array(a) for a in (V, N, U, C)); e = nrm(np.array([.3, .2, .9])); g = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]])
    h.add(V, N, U, I, col=C); J = I[:, ::-1] if 0 else I; k = len(h.B) - 1; b = h.B[k]; b['I'] = np.r_[b['I'], b['I'][:, ::-1]]      # (seen from both sides, the same light on each)
def bauble(h, r, c, n=8): h.wear('plaster', c, .9, METAL); h.ball(r, n, max(5, n * 2 // 3)); h.wear('plaster', (214, 180, 100), .8, METAL); h.lathe([(r * .28, r * .95), (r * .28, r * 1.2), (.0005, r * 1.2)], 5)
RED, GOLD, SKY = (206, 26, 38), (236, 184, 84), (60, 120, 200)
def tree(h, H=2.1):
    """the club's Christmas tree, in a red tub, its middle at nought"""
    far = h.far; r = np.random.default_rng(24); h.wear('plaster', (176, 30, 40), .4); h.lathe([(.14, 0), (.15, .02), (.19, .26), (.2, .28), (.18, .28), (.17, .24), (.001, .24)], 12 if far else 22); h.wear('plaster', GOLD, .7, METAL); h.lathe([(.171, .13), (.174, .135), (.18, .165), (.18, .17)], 12 if far else 22); h.wear('wood', (92, 62, 42), .1, m=.3); h.tube([(0, .2, 0), (0, H * .5, 0), (0, H, 0)], .03, 6, k=[1, .7, .2]); S = []; lay = 8 if far else 13; R = lambda y: .06 + .62 * (1 - (y - .34) / (H - .34)) ** .92
    for i in range(lay):
        y = .36 + (H - .42) * (i / lay) ** .94; m = R(y); k = max(4, int((7 if far else 11) * (m / .68) ** .7) + 1)
        for j in range(k):
            a = (j + (i % 2) * .5 + (r.random() - .5) * .5) * 2 * math.pi / k; q = m * (.86 + .28 * r.random()); d = .1 + .16 * m; X = lambda t: (math.sin(a) * q * t, y + .1 * m - d * t * t + .03 * t, math.cos(a) * q * t); o = (math.sin(a), .75, math.cos(a)); S.append(([X(.1), X(.45), X(.75), X(1)], .1 if not far else .15, o))
            if not far and q > .3:
                for s in (-1, 1): t0 = .45; b = a + s * .75; l = q * .45; S.append(([X(t0), tuple(np.array(X(t0)) + (math.sin(b) * l * .5, -.02, math.cos(b) * l * .5)), tuple(np.array(X(t0)) + (math.sin(b) * l, -.055, math.cos(b) * l))], .08, o))
    S += [([(0, H - .42, 0), (0, H - .16, 0), (0, H + .02, 0)], .1, (math.sin(a), .3, math.cos(a))) for a in ((0, 2.1, 4.2) if not far else (0,))]; h.wear('plaster', (14, 34, 20), 0); h.lathe([(.001, .36), (.2, .4), (.12, 1.1), (.03, H - .3), (.001, H - .06)], 8 if far else 12)      # (its leading shoot; the dark inside of it)
    fir(h, S, ((34, 92, 44), (46, 112, 54), (28, 76, 42)), 5, .042 if not far else .11, .15)
    on = lambda y, a, k=1.0: (math.sin(a) * R(y) * k, y - .03, math.cos(a) * R(y) * k)
    for i in range(14 if far else 30):
        y = .42 + (H - .62) * ((i + .5) / (14 if far else 30)) ** 1.25; a = i * 2.4
        with h.at(*on(y, a, .97)): bauble(h, .034 - .008 * (i % 3), (RED, GOLD, SKY, (232, 234, 238))[i % 4], 6 if far else 10)
    for i in range(30 if far else 64): y = .4 + (H - .5) * i / (30 if far else 64); a = i * .94; h.wear('plaster', ((255, 226, 160), (255, 120, 90), (130, 220, 140), (130, 180, 255))[i % 4], 1.0, GLOW); p = on(y, a, 1.0); s = .009 if not far else .014; h.add([(p[0] + d[0] * s, p[1] + d[1] * s * 1.3, p[2] + d[2] * s) for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], [(0, 0)] * 6, [(a_, b_, c_) for a_ in (0, 1) for b_ in (2, 3) for c_ in (4, 5)])
    if not far: h.wear('plaster', GOLD, .7, METAL); h.tube([on(.42 + (H - .6) * t, t * 26, 1.0) for t in np.linspace(0, 1, 90)], .009, 4)
    h.wear('plaster', (255, 214, 120), .8, GLOW)      # (the star)
    with h.at(0, H + .06, 0, ry=.5):
        q = [((.085 if i % 2 == 0 else .036) * math.sin(i * math.pi / 5), (.085 if i % 2 == 0 else .036) * math.cos(i * math.pi / 5)) for i in range(10)]
        for s in (1, -1): h.add([(0, 0, s * .022)] + [(x, y, 0) for x, y in q], [(0, 0, s)] * 11, [(0, 0)] * 11, [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)])
    for i, (x, z, w, d, t, c, c2, ry) in enumerate(((.34, .28, .28, .2, .16, (196, 30, 44), GOLD, .3), (.06, .46, .2, .2, .22, (30, 100, 62), (240, 236, 224), -.4), (-.3, .36, .3, .18, .11, (40, 80, 160), (232, 234, 238), .8), (.4, .02, .18, .24, .1, GOLD, RED, 1.2))):      # (presents)
        with h.at(x, 0, z, ry=ry): h.wear('plaster', c, .4); h.box(-w / 2, 0, -d / 2, w / 2, t, d / 2, .003 if not far else 0); h.wear('plaster', c2, .5); h.box(-.014, .001, -d / 2 - .001, .014, t + .0015, d / 2 + .001); h.box(-w / 2 - .001, .001, -.014, w / 2 + .001, t + .0015, .014)
    h.solid(0, 0, .7, .7, 1.6); h.solid(.05, .35, .8, .35, .16)
def garland(h, u0, u1, w, y, n, sag=.1, seed=1):
    """a rope of fir in swags along the beam, warm bulbs in it, a red bow where it's pinned up"""
    far = h.far; L = (u1 - u0) / n; S = []; k = 6 if far else 10; pt = lambda i, t: (u0 + L * (i + t), y - sag * 4 * t * (1 - t), -w)
    for i in range(n):
        q = [pt(i, t) for t in np.linspace(0, 1, k + 1)]
        for j in range(2 if not far else 1): S.append(([(a, b + .012 * math.cos(j * 2.1), c + .012 * math.sin(j * 2.1)) for a, b, c in q], .065 if not far else .08, (0, .5 if j == 0 else -.4, 1)))
        h.wear('plaster', (255, 206, 120), 1.0, GLOW); m = 5 if far else 9
        for j in range(m): p = pt(i, (j + .5) / m); s = .0085 if not far else .012; dz = .03; h.add([(p[0] + d[0] * s, p[1] + d[1] * s + (.02 if j % 2 else -.02), p[2] + dz + d[2] * s) for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], [(0, 0)] * 6, [(a_, b_, c_) for a_ in (0, 1) for b_ in (2, 3) for c_ in (4, 5)])
        with h.at(*pt(i, .5)):
            with h.at(0, -.05, .02): bauble(h, .026, (GOLD, SKY)[i % 2], 6 if far else 10)
    fir(h, S, ((36, 96, 48), (46, 112, 56)), seed, .042 if not far else .1, .25)
    for i in range(n + 1):
        with h.at(u0 + L * i, y + .012, -w + .035):
            h.wear('cloth', RED, .3, m=.2)
            for s in (-1, 1): h.grid([[(s * (.008 + .06 * t), .02 * math.sin(t * 3.14) * v + .012 * t * v, .012 * math.sin(t * 3.14)) for v in (-1, 1)] for t in (0, .35, .7, 1)], both=True); h.grid([[(s * (.006 + .03 * t) + v * .009, -.11 * t, .004) for v in (-1, 1)] for t in (0, .5, 1)], both=True)
            h.box(-.011, -.011, 0, .011, .011, .016, .003)
def front(h):
    h.group = 'end'
    with h.at(U3, 0, -1.4, ry=math.pi / 2): darts(h)
    with h.at(-13.35, FLOOR, .82, ry=2.0): tree(h)
    with h.at(-10.75, FLOOR, .45):      # a high round table by the window, two stools at it
        n = 14 if h.far else 32; h.wear('wood', (96, 56, 34), .7, m=.6); h.lathe([(.29, 1.0), (.305, 1.006), (.31, 1.02), (.305, 1.034), (.29, 1.04), (.0001, 1.04)], n); h.wear('plaster', (26, 26, 28), .42); h.lathe([(.2, 0), (.205, .014), (.07, .04), (.032, .07), (.03, .95), (.08, .98), (.16, 1.0)], n // 2)
        with h.at(-.1, 1.04, -.06): pint(h)
        with h.at(.12, 1.04, .05): pint(h, (110, 40, 20))
        if not h.far: h.wear('plaster', (40, 120, 70), .4); h.box(-.02, 1.04, .1, .1, 1.052, .2, .004)
        h.solid(0, 0, .6, .6, 1.04, y0=.95); h.solid(0, 0, .16, .16, .95)
    for u, w, ry in ((-10.2, -.25, -1.9), (-11.3, -.35, 1.75)):
        with h.at(u, FLOOR, -w, ry=ry): stool(h); h.seat(.76)
        h.solid(u, -w, .44, .44, .75)
    h.group = 'bits'; e = SOFFIT + .03; garland(h, MID + .06, 1.17, BEAM - .035, e, 4, .11, 2); garland(h, -8.39, -4.83, BEAM - .035, e, 3, .1, 3); garland(h, -13.55, -8.96, BEAM - .035, e, 4, .1, 4)
def left(h): drinks(h); lounge(h); front(h)

def table_side(M):
    """which corners are the pool table's own sides and legs (under its rail, not its top)"""
    x, z = 11.65 - TW, -.76 - TU; P = M['P']; return (P[:, 1] < RAIL - .004) & (np.abs(P[:, 0] - x) < OUT[1] + .01) & (np.abs(P[:, 2] - z) < OUT[0] + .01) & (M['N'][:, 1] < .7)
def mend(M, L):
    """the table's big plain sides have all their corners tucked in behind its mouldings, where no light gets: they're given what falls on the middle of them, less of it up under the rail"""
    y = M['P'][:, 1]; q = table_side(M) & (y > .5) & (y < .8) & (np.abs(M['N'][:, 1]) < .5) & (L.sum(1) < .3); L[q] = np.array([[1, .93, .8]]) * np.interp(y[q], [.53, .78], [.8, .38])[:, None]; return L

def lamps(light, aim, spot, pt, pf, kin, math):
    """its light, worked out on its own (clubin.py's MIX: left)"""
    kin[0] = 'left'
    for x in (-.52, 0, .52): o = light('SPOT', pf(TU + x, 1.83, TW), 27, (1, .86, .62), spot_size=math.radians(125), spot_blend=.55, shadow_soft_size=.05); aim(o, (0, 0, -1)); light('POINT', pf(TU + x, 1.86, TW), 1.2, (1, .86, .62), shadow_soft_size=.04)
    for u, w in P.POOLSPOTS: spot(u, LOW - .1, w, 13, (0, -1, .1), 125)
    fill = (1, .955, .89); aim(light('AREA', pf(-9.4, 2.25, 6.3), 62, fill, shape='RECTANGLE', size=3.0, size_y=8.4), (0, 0, -1)); aim(light('AREA', pf(-9.4, 1.1, 6.3), 46, fill, shape='RECTANGLE', size=2.6, size_y=8.0), (0, 0, 1)); aim(light('AREA', pf(-9.4, 1.6, 5.6), 16, fill, shape='RECTANGLE', size=8.0, size_y=.9), (-1, 0, 0)); aim(light('AREA', pf(-12.6, 1.6, 6.3), 13, fill, shape='RECTANGLE', size=3.2, size_y=.9), (0, -1, 0))
    for du, dw, q in ((1.7, 0, 1.0), (-1.9, 0, 1.0), (0, -1.5, 1.8), (0, 1.5, 1.8)): aim(light('AREA', pf(TU + du, .7, TW + dw), 7, fill, shape='RECTANGLE', size=q, size_y=.7), (float(np.sign(dw)), -float(np.sign(du)), .15))      # (what the walls and the carpet throw back at the table's sides)
    aim(light('AREA', pf(-1.35, 1.0, 7.75), 13, (.86, .95, 1), shape='RECTANGLE', size=1.05, size_y=1.55), (-1, 0, 0)); aim(light('AREA', pf(-1.35, 1.0, 7.62), 5, (.86, .95, 1), shape='RECTANGLE', size=1.05, size_y=1.5), (1, 0, 0))      # (in the tall fridge, on what's in it and out through its doors)
    o = light('AREA', pf(1.95, 2.12, 8.02), 7, (1, .94, .82), shape='RECTANGLE', size=2.0, size_y=.12); aim(o, (-.6, 0, -1)); o.rotation_euler[2] = math.pi / 2; pt(-.36, 2.05, 8.15, 2, .05, (.9, .95, 1)); pt(.2, 2.05, 8.15, 2, .05, (.9, .95, 1)); pt(-.36, 1.68, 8.15, 1.6, .05, (.9, .95, 1)); pt(.2, 1.68, 8.15, 1.6, .05, (.9, .95, 1))
    spot(U3 + .75, 2.45, 1.4, 20, (-1.0, -1.0, 0), 60); spot(-12.6, 2.4, -.2, 22, (-.6, -1, -.5), 80); pt(-13.35, 1.2, -.82, 3, .5, (1, .8, .5)); pt(-13.35, .6, -.82, 2, .5, (1, .7, .5))
    for u0, u1, n in ((MID + .06, 1.17, 4), (-8.39, -4.83, 3), (-13.55, -8.96, 4)):
        for i in range(n): pt(u0 + (u1 - u0) * (i + .5) / n, SOFFIT - .06, BEAM - .12, .8, .1, (1, .72, .38))
    kin[0] = 'bar'
