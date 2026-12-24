# (used by clubin.py) EVERYTHING INSIDE THE CLUBHOUSE and where it stands, measured off the family's two photos of it. The shell's sizes are clubspec.py's.
#
# Most of it is placed the way the bar photo sees it: u metres along the bar (to the right in the photo, the building's -z), w metres into the room from
# where the photographer stood (away from the pool, the building's -x), heights from the floor. In that frame x is u and z is -w, so things face the camera.
import math
import numpy as np
from clubin_kit import LAMP, Heap, smooth, rounded, v3, turn, PLAIN, METAL, GLOW
import clubspec as CS
X0, Z0, FLOOR = 11.65, -.76, CS.ROOM['floor']; X1, ZA, ZB = CS.ROOM['x1'], CS.ROOM['z0'], CS.ROOM['z1']
W3, U3, UN = 8.35, round(Z0 - ZB, 3), Z0 - ZA          # the wall behind the bar; the two end walls: the left one, past the pool table (the bingo photo's television), and the right one with the big one
MID = -4.32                                              # where the bar's end of the room stops and the pool table's starts: the dark ceiling and the boards one side, the white one and the carpet the other
JOIST, CEIL, BEAM, SOFFIT, LOW = 2.55 + FLOOR, 2.70 + FLOOR, 3.70, 2.20, 2.44
WALL, WHITE, BLUE, BRASS, CHROME, DARK, NAVY, TAN = (243, 236, 226), (248, 246, 242), (50, 168, 244), (178, 142, 84), (196, 198, 200), (82, 49, 25), (27, 39, 68), (250, 140, 72)
PIERS = ((U3, -13.61), (-8.9, -8.45), (-4.77, MID), (1.23, 1.68), (4.32, 4.77), (8.49, UN))      # what holds the long beam up
# the lamps, for here and for the light (clubin.py). On the walls: u, w, how high, which way they face; hung under the beam: u; the little spots in the bar's ceiling, and in the pool table's: u, w
WALLLAMPS = ((UN, 3.35, 2.12, -math.pi / 2), (UN, .4, 2.12, -math.pi / 2), (3.2, W3, 2.18, 0), (.75, W3, 2.2, 0), (U3, 6.28, 2.03, math.pi / 2), (U3, 7.76, 2.03, math.pi / 2), (U3, 2.95, 2.03, math.pi / 2), (U3, -.15, 2.03, math.pi / 2), (-5.15, W3, 1.98, 0), (-7.95, W3, 1.98, 0), (-9.72, W3, 1.98, 0), (-12.18, W3, 1.98, 0))
PENDANTS = (-3.0, -.6, 2.27, 3.70); BARSPOTS = ((5.2, 5.9), (6.45, 6.6), (6.7, 6.8), (2.2, 6.4), (.3, 5.2), (.3, 6.6), (-1.5, 5.5), (-1.5, 7.1), (-3.2, 5.3)); POOLSPOTS = ((-5.6, 5.6), (-7.4, 5.6), (-5.6, 7.2), (-7.4, 7.2), (-9.5, 7.6), (-12.6, 7.4), (-12.9, 5.0))
rg = np.random.default_rng(7)

# ---------------------------------------------------------------- furniture
def chair(h, cushion=True, k=0):
    """a bentwood cross-back chair, its front towards +z: dark brown, two flat iron straps crossing its back, a navy cushion tied on"""
    far = h.far; h.wear('wood', DARK, .42, m=.5); n = 5 if far else 7
    if far:
        h.box(-.21, .43, -.2, .21, .46, .21); 
        for s in (-1, 1): h.bar((s * .2, 0, -.24), (s * .215, .87, -.27), .034, .034); h.bar((s * .18, 0, .18), (s * .18, .44, .17), .032, .032)
        h.box(-.24, .835, -.3, .24, .9, -.265); h.wear('plaster', (58, 46, 36), .3); h.bar((-.2, .83, -.265), (.2, .47, -.21), .028, .006, (0, 0, 1)); h.bar((.2, .83, -.265), (-.2, .47, -.21), .028, .006, (0, 0, 1))
        if cushion: h.wear('cloth', NAVY, 0, m=.2); h.box(-.19, .46, -.17, .19, .515, .19)
        return
    h.wear('wood', DARK, .36, m=1.5)
    for s in (-1, 1): h.tube(smooth([(s * .205, 0, -.265), (s * .2, .24, -.215), (s * .203, .47, -.2), (s * .211, .68, -.238), (s * .214, .858, -.293), (s * .2145, .876, -.297)], 2), .0165, n, k=[1] * 9 + [.96, .6])      # (each back leg goes up and is the back's post)
    h.wear('wood', DARK, .42, m=.5); a = np.r_[-1, -.985, -.93, np.linspace(-.8, .8, 7), .93, .985, 1]; h.sweep([(q * .25, .868, -.262 - .05 * (1 - q * q)) for q in a], [(x * .5, y) for x, y in rounded(.05, .072, .012, 1)], k=[.45, .72, .95] + [1] * 7 + [.95, .72, .45])
    h.pad(.43, .43, .034, .438, 14, .55)
    for s in (-1, 1): h.tube([(s * .175, .44, .165), (s * .182, .2, .178), (s * .185, 0, .185)], .0165, n, k=[1, .95, .8])
    h.wear('wood', DARK, .42, m=.5)      # (the bent hoops that brace the legs, front, back and sides)
    for q in range(4):
        with h.at(ry=q * math.pi / 2): z = .172 if q != 2 else .2; h.tube(smooth([(-.176, .2, z), (-.15, .34, z - .005), (-.075, .418, z - .012), (.075, .418, z - .012), (.15, .34, z - .005), (.176, .2, z)], 2), .0105, 5, caps=False)
    h.wear('plaster', (38, 31, 26), .42)
    for s in (-1, 1): p = smooth([(s * .212, .842, -.276), (s * .1, .74, -.262 - s * .003), (0, .648, -.25 - s * .003), (-s * .1, .556, -.232 - s * .003), (-s * .2, .44, -.216)], 2); h.sweep(p, [(.0025, .019), (-.0025, .019), (-.0025, -.019), (.0025, -.019)], up=(s * .67, .74, 0), caps=False)
    if cushion:
        h.wear('cloth', NAVY, .0, m=.16)
        with h.at(rz=((k * 37) % 7 - 3) * .006): h.pad(.42, .415, .084, .462, 18, .5, sag=.024)
        for s in (-1, 1):      # (tied round the posts, the ends hanging)
            x = s * .222; h.ball(.017, 6, 5, .455) if 0 else None
            for e, l in ((-.012, .15), (.014, .2)): h.sweep(smooth([(x - s * .02, .48, -.18), (x + s * .008, .465, -.2 + e), (x + s * .014, .43, -.205 + e * 1.6), (x + s * (.012 + e * .5), .44 - l, -.205 + e * 2.2)], 2), [(.0065, .002), (-.0065, .002), (-.0065, -.002), (.0065, -.002)], up=(0, .2, 1), caps=False)
def stool(h):
    """a bar stool: one shell of tan leather, its back wide and nearly upright with rounded corners, its sides swept down to the front of the seat, on four black legs with gold tips and a gold rail; its front towards +z"""
    far = h.far; n = 14 if far else 32; h.wear('leather', TAN, .5, m=.4); g = lambda c, e: math.copysign(abs(c) ** e, c); ph = [math.pi * g(t, .92) for t in np.linspace(-1, 1, n + 1)]; ez = lambda t: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, t)))
    def rim(f): b = -math.cos(f); return .748 + .312 * ez((b - .02) / .66) ** 1.25
    def ring(y, f, inn):      # (how it's shaped across at each height)
        t = max(0, (y - .68) / .38); hw = .238 - .02 * t - inn; back = .205 + .055 * t - inn; fr = .222 - inn; return (hw * g(math.sin(f), .56), y, (-back if math.cos(f) < 0 else fr) * abs(g(math.cos(f), .56)))
    G = [[ring(y, f, i) for f in ph] for y, i in ((.652, .06), (.658, .025), (.676, .006), (.7, 0))]
    for q in ((.35, .7, .95, 1) if not far else (1,)): G.append([ring(.7 + (rim(f) - .7) * q, f, 0 if q < 1 else .006) for f in ph])
    G.append([(lambda p: (p[0], p[1] + .005, p[2]))(ring(rim(f), f, .02)) for f in ph])
    for q in ((.95, .7, .35) if not far else (.6,)): G.append([ring(.735 + (rim(f) - .735) * q, f, .036 + .004 * (q < .9)) for f in ph])
    G.append([(lambda p: (p[0], .747, p[2]))(ring(.74, f, .06)) for f in ph]); G.append([(math.sin(f) * .1, .757, math.cos(f) * .09) for f in ph]); G.append([(0, .76, 0)] * (n + 1)); A = np.array(G); m = A[4 if not far else 4]; arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(m[:, [0, 2]], axis=0), axis=1))]; k = len(G) - 3; T = np.dstack([np.where(np.arange(len(G))[:, None] >= k, A[..., 0], arc[None]), np.where(np.arange(len(G))[:, None] >= k, A[..., 2], A[..., 1])]) / .5 + .13 * int(h.R[-1][1][2] * 7); b = 9 if not far else 6; h.grid(G[:b], uv=T[:b]); h.wear('leather', (100, 62, 42), .5, m=.4); h.grid(G[b - 1:], uv=T[b - 1:]); h.wear('leather', TAN, .3, m=.5); h.grid([[(p[0] * k, .652, p[2] * k) for p in G[0]] for k in (1, .01)], face=(0, -1, 0))
    h.wear('plaster', (30, 30, 34), .3)
    for sx in (-1, 1):
        for sz in (-1, 1): a, b = v3(sx * .155, .66, sz * .145), v3(sx * .212, 0, sz * .205); h.wear('plaster', (30, 31, 36), .3); m = a + (b - a) * .86; h.tube([a, m], .0135, 4 if far else 6, k=[1.1, .82], caps=False); h.wear('plaster', (214, 168, 84), .7, METAL); h.tube([m, b], .0112, 4 if far else 6, k=[1, .75])
    if not far:
        q = .187; y = .27; c = [(-q, y, -q), (q, y, -q), (q, y, q), (-q, y, q)]
        for i in range(4): h.tube([c[i], c[(i + 1) % 4]], .0072, 6, caps=False)
def table(h, side=.72):
    """a square bistro table: a mottled olive top, like old metal, let into a dark wooden frame that stands a little proud of it; a black cast-iron foot"""
    s, e, y, t = side / 2, .017, .75, .044; h.wear('leather', (97, 82, 60), .86, m=.7)
    h.sheet((-s + e, y - .0006, s - e), (1, 0, 0), (0, 0, -1), side - 2 * e, side - 2 * e, 26 if h.far else 90)
    h.wear('wood', (60, 37, 23), .62, m=.6)
    for i in range(4):
        with h.at(ry=i * math.pi / 2): p = [(-t, 0), (-.012, 0), (-.003, .0035), (0, .012), (0, e), (-.0016, e + .005)]; n = [(0, 1), (.25, 1), (.75, .75), (1, .2), (1, 0), (-.3, 1)]; h.add([(x * (s - d), y + a, s - d) for a, d in p for x in (-1, 1)], [(0, b, a) for b, a in n for _ in (0, 1)], [((x * s) / .6, q * .02 + i * .27) for q in range(6) for x in (-1, 1)], [v for q in range(5) for k in [q * 2] for v in ((k, k + 1, k + 3), (k, k + 3, k + 2))])
    h.wear('wood', (60, 46, 34), .1); h.quad((-s, y - t, -s), (s, y - t, -s), (s, y - t, s), (-s, y - t, s), n=(0, -1, 0)); h.wear('plaster', (26, 26, 28), .42)
    if h.far: h.box(-.03, .06, -.03, .03, .71, .03); h.box(-.22, .02, -.03, .22, .06, .03); h.box(-.03, .02, -.22, .03, .06, .22); return
    h.lathe([(.05, .03), (.062, .07), (.05, .11), (.034, .13), (.046, .15), (.046, .165), (.031, .185), (.029, .4), (.044, .415), (.044, .435), (.03, .45), (.028, .62), (.05, .655), (.036, .67), (.12, .7), (.12, .706)], 10)
    for i in range(4):
        with h.at(ry=math.pi / 4 + i * math.pi / 2): h.sweep(smooth([(0, .1, .03), (0, .115, .12), (0, .07, .2), (0, .03, .27), (0, .022, .31)], 2), [(x * .5, y) for x, y in rounded(.07, .05, .012, 1)], k=[1.25, 1.2, 1.1, 1, .85, .75, .66, .62, .7]); h.box(-.018, 0, .285, .018, .02, .325)
def highchair(h):
    """two orange-brown wooden high chairs, one sat in the other"""
    for i in (0, 1):
        y = i * .15; c = ((322, 156, 52), (340, 172, 64))[i]; h.wear('wood', c, .4, m=.4)
        with h.at(0, y, i * .012):
            for sx in (-1, 1):
                for sz in (-1, 1): h.bar((sx * .245, 0 if not i else .1, sz * .235), (sx * .165, .80, sz * .16), .036, .024, (sx, 0, 0), .003)
                for q, t in ((.17, .03), (.38, .035), (.585, .035), (.78, .045)):
                    if i and q < .3: continue
                    k = q / .8; x, z = .245 - .08 * k, .235 - .075 * k; h.bar((sx * x, q, -z), (sx * x, q, z), .016, t, (0, 1, 0), .003); h.bar((-x, q - .02, sx * z), (x, q - .02, sx * z), .016, t, (0, 1, 0), .003)
            h.box(-.18, .5, -.165, .18, .515, .15); 
            if i: h.wear('wood', (300, 214, 130), .35, m=.4); h.sweep([(0, .6, -.185), (0, .79, -.195), (0, .86, -.197)], [(-.12, -.008), (.12, -.008), (.12, .008), (-.12, .008)], up=(0, 0, 1), k=[1, .9, .55]); h.wear('plaster', (24, 24, 26), .1); h.tube(smooth([(.1, .52, .05), (.16, .47, .15), (.17, .36, .2)], 2), .006, 4)
def leaf(h, l, w, droop, tint):
    """one leaf from nought, growing along +z, folded a little down its middle"""
    c = [(0, 0, 0), (w * .8, l * .3), (w, l * .55), (w * .6, l * .82), (0, l)]; h.wear('plaster', tint, .4); G = []
    for t, k in ((0, .12), (.28, .85), (.55, 1), (.8, .62), (1, .05)): y = math.sin(t * 1.5) * l * .18 - droop * l * t * t; G.append([(-w * k, y + w * k * .35, l * t), (0, y, l * t), (w * k, y + w * k * .35, l * t)])
    h.grid(G, both=True, flip=True)
def rubber(h):
    """the bushy green plant in a white pot: broad blunt leaves in loose whorls"""
    h.wear('plaster', (232, 230, 226), .35); h.lathe([(.001, .001), (.052, 0), (.068, .108), (.072, .113), (.072, .125), (.063, .125), (.06, .1), (.001, .1)], 16); r = np.random.default_rng(3); n = 46 if not h.far else 13
    for i in range(n):
        a = i * 2.4; e = (i + .5) / n; l = .092 + r.random() * .05; R = .035 + .125 * math.sqrt(1 - e * .85) * (.55 + .45 * r.random()); y = .115 + .15 * e ** .8 + r.random() * .02 - (.035 if R > .14 else 0)
        with h.at(math.sin(a) * R * .75, y, math.cos(a) * R * .75, ry=a + (r.random() - .5) * .7, rx=-.6 + (1 - e) * .85): leaf(h, l, l * .4, .3 + r.random() * .35, [(82, 132, 50), (112, 160, 66), (58, 106, 40), (134, 176, 84)][int(r.random() * 4)])
        if not h.far and i % 3 == 0: h.wear('plaster', (92, 108, 56), .1); h.tube([(0, .1, 0), (math.sin(a) * R * .5, y * .8, math.cos(a) * R * .5), (math.sin(a) * R * .75, y, math.cos(a) * R * .75)], .003, 4, caps=False)
def spider(h):
    h.wear('plaster', (200, 206, 204), .5); h.lathe([(.001, .001), (.045, 0), (.06, .1), (.06, .12), (.052, .12), (.05, .1), (.001, .1)], 12); r = np.random.default_rng(5)
    for i in range(30 if not h.far else 10):
        a = r.random() * 6.28; l = .16 + r.random() * .16; w = .006; up = .1 + r.random() * .13; h.wear('plaster', [(112, 150, 70), (150, 178, 104), (84, 124, 56)][i % 3], .3); G = [[(math.sin(a) * l * t + s * w * math.cos(a) * (1 - t * .8), .12 + up * math.sin(t * 2.6) * 1.2 - .1 * t * t, math.cos(a) * l * t - s * w * math.sin(a) * (1 - t * .8)) for s in (-1, 1)] for t in (0, .25, .5, .75, 1)]; h.grid(G, both=True)
def fan(h):
    h.wear('plaster', (244, 243, 240), .4); s = [(.099 * (1 - .13 * math.cos(a)) * math.copysign(abs(math.sin(a)) ** .72, math.sin(a)), .14 + .137 * math.copysign(abs(math.cos(a)) ** (.8 if math.cos(a) > 0 else .5), math.cos(a))) for a in np.linspace(0, 2 * math.pi, 21)[:-1]]; h.sweep([(0, 0, -.05), (0, 0, -.035), (0, 0, .035), (0, 0, .05)], [(x, y - .14) for x, y in s], k=[.86, 1, 1, .88]) if 0 else None
    with h.at(0, .15, 0): h.sweep([(0, 0, -.055), (0, 0, -.04), (0, 0, .04), (0, 0, .055)], [(x, y - .14) for x, y in s], k=[.86, 1, 1, .88])
    h.box(-.09, 0, -.06, .09, .022, .06, .006); l = h.st
    with h.at(0, .07, .0562): h.label('grille', .14, .165)
    h.wear('plaster', (60, 60, 62)); 
def lit(h, n):
    """the lamp's bulb: clear amber glass, white-hot in the middle and fading up to the shade"""
    p = [(.001, -.352), (.014, -.349), (.033, -.336), (.047, -.313), (.0545, -.285), (.056, -.258), (.054, -.232)]; hot = [(1, .62, .3), (1, .66, .34), (1, .74, .42), (1, .78, .46), (.95, .68, .36), (.62, .4, .18), (.34, .2, .08)]
    from clubin_kit import LAYERS; h.wear('plaster', (255, 255, 255), .36, LAMP); n0 = len(h.B); h.lathe(p, n, crease=200); b = h.B[n0]; b['C'][:, :3] = np.repeat(np.array(hot), n + 1, 0)
def pendant(h):
    """a ship's lamp in aged brass, hanging from nought: a rose, a stem, a stepped body, a wide saucer of a shade, a long bulb glowing under it"""
    n = 12 if h.far else 22; h.wear('plaster', (118, 94, 54), .66, METAL); h.lathe([(.001, -.022), (.044, -.022), (.047, -.012), (.047, 0)], n); h.lathe([(.009, -.09), (.009, -.02)], 8); h.lathe([(.001, -.088), (.02, -.08), (.034, -.068)][::1] and [(.03, -.105), (.024, -.092), (.012, -.084), (.009, -.08)], n)
    h.lathe([(.048, -.205), (.054, -.2), (.054, -.192), (.044, -.188), (.044, -.13), (.05, -.127), (.05, -.12), (.042, -.116), (.034, -.105), (.012, -.096)], n)
    h.lathe([(.171, -.264), (.17, -.259), (.13, -.243), (.085, -.23), (.062, -.222), (.058, -.205), (.048, -.2)], n); h.wear('plaster', (74, 60, 38), .4, METAL); h.lathe([(.001, -.224), (.06, -.226), (.085, -.234), (.13, -.247), (.171, -.264)][::-1], n)
    h.lathe([(.001, -.392), (.012, -.389), (.03, -.374), (.043, -.345), (.05, -.305), (.052, -.265), (.05, -.235)], n) if 0 else lit(h, n)
def walllamp(h):
    """its little brother on a swan's neck, on a wall behind it (-z)"""
    h.wear('plaster', (124, 98, 56), .66, METAL)
    with h.at(rx=math.pi / 2): h.lathe([(.001, .03), (.03, .028), (.05, .012), (.052, 0)][::-1], 14)
    h.tube(smooth([(0, 0, .02), (0, .01, .07), (0, .07, .1), (0, .1, .135), (0, .07, .17), (0, .03, .175)], 3), .0068, 6, caps=False)
    with h.at(0, .035, .175, k=.62): h.lathe([(.171, -.1), (.17, -.095), (.13, -.079), (.085, -.066), (.05, -.05), (.046, -.02), (.03, 0), (.01, .012), (.001, .013)], 16); h.lathe([(.001, -.062), (.085, -.07), (.171, -.1)][::-1], 16); h.wear('plaster', (255, 212, 146), .36, LAMP); h.lathe([(.001, -.2), (.03, -.186), (.048, -.13), (.048, -.07)], 12)
BOT = dict(clear=(140, 152, 156), green=(28, 104, 46), dark=(20, 22, 22), brown=(66, 32, 14), red=(122, 18, 26), blue=(28, 40, 74), amber=(196, 104, 26), lime=(112, 128, 36), pink=(196, 96, 112), yellow=(220, 180, 60))
def bottle(h, c, k=1.0, lab=0, fat=1.0, cap=(30, 30, 32)):
    r = .037 * fat; h.wear('plaster', tuple(q * .6 for q in BOT[c]), .75); n = 6 if h.far else 9
    with h.at(k=k):
        h.lathe([(r * .9, 0), (r, .008), (r, .17), (r * .82, .195), (.0145, .225), (.0135, .272)], n); h.wear('plaster', cap, .3); h.lathe([(.0155, .268), (.0155, .3), (.001, .3)], n)
        if lab is not None and not h.far:
            from clubin_art import REG
            from clubin_kit import LAYERS, lin
            l, u0, v0, u1, v1 = REG['labels']; d = (u1 - u0) / 8; st = h.st; h.st = (l, lin((172, 168, 160)), 0, PLAIN, 1, LAYERS[l]); a = np.linspace(-1.0, 1.0, 5); V, N, T = [], [], []
            for t in a: 
                for y, v in ((.05, v0), (.135, v1)): V.append((math.sin(t) * (r + .0008), y, math.cos(t) * (r + .0008))); N.append((math.sin(t), 0, math.cos(t))); T.append((u0 + d * (lab % 8 + .02 + .96 * (t + 1) / 2), v))
            h.add(V, N, T, [q for i in range(4) for b in [i * 2] for q in ((b, b + 2, b + 3), (b, b + 3, b + 1))]); h.st = st
def glass(h, r=.033, y=.11): h.wear('plaster', (206, 214, 214), .7); h.lathe([(r * .75, 0), (r, y)], 8); h.lathe([(r * .93, y), (r * .7, .006), (.001, .005)], 8)
def tv(h, w, y):
    """a television, its middle at nought, facing +z"""
    h.wear('plaster', (16, 16, 18), .35); h.box(-w / 2, -y / 2, -.05, w / 2, y / 2, 0, .004); h.wear('plaster', (4, 4, 6), .16); h.quad((-w / 2 + .012, -y / 2 + .018, .0008), (w / 2 - .012, -y / 2 + .018, .0008), (w / 2 - .012, y / 2 - .012, .0008), (-w / 2 + .012, y / 2 - .012, .0008))
def chalk(h, name, w, y, stand=(196, 140, 84), tilt=-.1, deep=.036, sh=.026):
    """a little blackboard in the slot of its stand"""
    h.wear('wood', stand, .35, m=.3); h.box(-w / 2 - .003, 0, -deep / 2, w / 2 + .003, sh, deep / 2, .002)
    with h.at(0, sh * .6, 0, rx=tilt): h.wear('plaster', (28, 30, 34), .1); h.box(-w / 2, 0, -.004, w / 2, y, .002); h.at; 
    with h.at(0, sh * .6, 0, rx=tilt):
        with h.at(0, 0, .0028): h.label(name, w, y, gloss=.12)

# ---------------------------------------------------------------- the building's own insides (in the building's frame)
def room(h):
    S, P = h, CS.PORCH; far = h.far; q = .55 if far else 1; xp = X0 - BEAM; xw = X0 - W3; zs = Z0 - U3; X2 = P['x1']; PC = 2.46
    S.group = 'room'; S.wear('boards', (44, 28, 20), .46, m=1.0)
    for a, b in ((ZA, -4.0), (-4.0, 1.8), (1.8, 7.6), (7.6, ZB)): S.sheet((xp - .5, FLOOR, a), (0, 0, 1), (1, 0, 0), b - a, X1 - xp + .5, 46 * q)
    zm = Z0 - MID; S.sheet((xw, FLOOR, ZA), (0, 0, 1), (1, 0, 0), zm - ZA, xp - .5 - xw, 22 * q); S.sheet((X1, FLOOR, P['z0']), (0, 0, 1), (1, 0, 0), P['z1'] - P['z0'], X2 - X1, 30 * q)
    S.wear('carpet', (255, 255, 255), .0, m=.62); S.sheet((xw, FLOOR, zm), (0, 0, 1), (1, 0, 0), zs - zm, xp - .5 - xw, 40 * q); S.wear('plaster', (190, 150, 84), .7, METAL); S.box(xp - .522, FLOOR, zm, xp - .488, FLOOR + .005, zs, .002) if not far else None; S.box(xw, FLOOR, zm - .017, xp - .49, FLOOR + .005, zm + .017, .002) if not far else None      # (the pool table's carpet, a brass strip where it stops)
    S.wear('plaster', WALL, .05, m=2.2); H = CEIL - FLOOR
    holes = [(ZB - w['z'] - w['w'] / 2, ZB - w['z'] + w['w'] / 2, w['sill'] - FLOOR, w['head'] - FLOOR) for w in CS.WINDOWS] + [(ZB - P['z1'], ZB - P['z0'], -1, PC - FLOOR)]
    S.sheet((X1, FLOOR, ZB), (0, 0, -1), (0, 1, 0), ZB - ZA, H, 20 * q, [(a, b, c, d) for a, b, c, d in holes]) if 0 else S.sheet((X1, FLOOR, ZA), (0, 0, 1), (0, 1, 0), ZB - ZA, H, 20 * q, [(ZB - ZA - b, ZB - ZA - a, c, d) for a, b, c, d in holes])
    S.sheet((X1, FLOOR, ZA), (-1, 0, 0), (0, 1, 0), 0, 0, 1) if 0 else None
    S.sheet((xw, FLOOR, ZA), (1, 0, 0), (0, 1, 0), X1 - xw, H, 30 * q); S.sheet((X1, FLOOR, ZB), (-1, 0, 0), (0, 1, 0), X1 - xw, H, 30 * q)
    S.sheet((xw, FLOOR, zm), (0, 0, -1), (0, 1, 0), zm - ZA, H, 22 * q); S.sheet((xw, FLOOR, zs), (0, 0, -1), (0, 1, 0), zs - zm, H, 28 * q)
    # the porch: its cheeks, its front round the doors and the two side windows, its ceiling
    for z, s in ((P['z0'], 1), (P['z1'], -1)): S.sheet((X1 if s > 0 else X2, FLOOR, z), (s, 0, 0), (0, 1, 0), X2 - X1, PC - FLOOR, 20 * q)
    D = CS.DOOR; L = P['z1'] - P['z0']; o = lambda z: z - P['z0']; S.sheet((X2, FLOOR, P['z0']), (0, 0, 1), (0, 1, 0), L, PC - FLOOR, 24 * q, [(o(D['z'] - D['w'] / 2), o(D['z'] + D['w'] / 2), -1, D['head'] - FLOOR)] + [(o(s['z'] - s['w'] / 2), o(s['z'] + s['w'] / 2), s['sill'] - FLOOR, s['head'] - FLOOR) for s in CS.SIDELIGHTS])
    S.wear('plaster', WHITE, .04, m=2.2); S.quad((X1, PC, P['z0']), (X2, PC, P['z0']), (X2, PC, P['z1']), (X1, PC, P['z1']), n=(0, -1, 0))
    # overhead: white boards, white joists front to back, close together
    n = 4 if far else 9; xs = np.linspace(xp, X1, n + 1); step = .4525; js = [Z0 - 3.98 + step * k for k in range(-13, 40)]; js = [z for z in js if ZA + .05 < z < ZB - .05]
    S.wear('plaster', (248, 239, 224), .04, m=2.2); zz = [ZA] + [(a + b) / 2 for a, b in zip(js, js[1:])] + [ZB]
    S.grid([[(x, CEIL, z) for x in xs] for z in zz], face=(0, -1, 0))
    for z in js:
        for dz in ((-.036, .036)): S.grid([[(x, y, z + dz) for x in xs] for y in (JOIST, CEIL)], face=(0, 0, dz))
        S.grid([[(x, JOIST, z + d) for x in xs] for d in (-.036, .036)], face=(0, -1, 0))
    # the skirting, white
    if not far:
        S.wear('plaster', WHITE, .2)
        for a, b in ((ZA, P['z0'] - .06), (P['z1'] + .06, ZB)): pass
        S.box(xw, FLOOR, ZA, X1, FLOOR + .1, ZA + .016, .004); S.box(xw, FLOOR, ZB - .016, X1, FLOOR + .1, ZB, .004); S.box(xw, FLOOR, ZA, xw + .016, FLOOR + .1, ZB, .004)
def lump(u, s=0.0): return .009 * math.sin(u * 2.3 + s) + .006 * math.sin(u * 5.3 + 2 * s + 1) + .003 * math.sin(u * 12.1 + s * 3)
def overbar(h):
    """the long beam over the bar, plastered by hand so its bottom edge wanders, its piers, and the slatted ceiling behind it (the photo's frame)"""
    h.group = 'bar'; h.wear('plaster', WALL, .05, m=1.6); step = .5 if h.far else .14; U = np.arange(U3, UN + step / 2, step); U[-1] = UN; T = CEIL + .02; nx = 45 if h.far else 155; at = lambda s: U3 + (UN - U3) * s; yb = lambda u: SOFFIT + lump(u) * .9
    h.strip(lambda s, t: (at(s), yb(at(s)) + (T - yb(at(s))) * t, -BEAM + .012 + lump(at(s), 2) * .5 * (1 - t) - .016 * t), UN - U3, T - SOFFIT, 26, nx, (0, .12, .5, 1), (0, 0, 1))      # (its front, then underneath: each with its own picture of the light, so the shade's as smooth as the plaster)
    h.wear('plaster', tuple(v * k for v, k in zip(WALL, (.84, .82, .8))), .05, m=1.6); h.strip(lambda s, t: (at(s), yb(at(s)) + (SOFFIT + .008 - yb(at(s))) * min(1, t * 5), -BEAM + .012 + lump(at(s), 2) * .5 * (1 - t) - (.512) * t), UN - U3, .512, 26, nx, (0, .06, .2, 1), (0, -1, 0))
    pr = [(SOFFIT + .008, -4.2), (SOFFIT + .03, -4.24), (LOW + .1, -4.24)]; h.grid([[(u, y, z) for u in U] for y, z in pr], face=(0, -.6, -1))
    for u0, u1 in PIERS:
        d = 30 if not h.far else 12; h.sheet((u0, FLOOR, -3.73), (1, 0, 0), (0, 1, 0), u1 - u0, SOFFIT - FLOOR + .02, d); h.sheet((u0, FLOOR, -4.22), (0, 0, 1), (0, 1, 0), .49, SOFFIT - FLOOR + .02, d) if u0 > U3 else None; h.sheet((u1, FLOOR, -3.73), (0, 0, -1), (0, 1, 0), .49, SOFFIT - FLOOR + .02, d) if u1 < UN else None; h.sheet((u1, FLOOR, -4.22), (-1, 0, 0), (0, 1, 0), u1 - u0, SOFFIT - FLOOR + .02, d / 2)
        h.solid((u0 + u1) / 2, -3.975, u1 - u0, .49, SOFFIT)
    h.wear('plaster', (112, 102, 94), .03, m=2.0); n = 8 if h.far else 24; xs = np.linspace(MID, UN, n + 1); G = [[(u, LOW + .1, z) for u in xs] for z in np.linspace(-4.2, -W3, 5)]; h.grid(G, face=(0, -1, 0))
    w = 6.36
    while w < W3 - .08:      # (slats running along the bar, and two ribs across them)
        c = [(LOW + .1, -w), (LOW, -w), (LOW, -w - .115), (LOW + .1, -w - .115)]; h.wear('plaster', (196, 178, 162) if int(w * 7) % 3 else (178, 160, 146), .06, m=2.0)
        if h.far: h.grid([[(u, LOW, -w - d) for u in xs] for d in (0, .115)], face=(0, -1, 0))
        else: h.grid([[(u, *c[i]) for u in xs] for i in (0, 1)], face=(0, 0, 1)); h.grid([[(u, *c[i]) for u in xs] for i in (1, 2)], face=(0, -1, 0)); h.grid([[(u, *c[i]) for u in xs] for i in (2, 3)], face=(0, 0, -1))
        w += .168 if not h.far else .336
    h.wear('plaster', WHITE, .05, m=2); h.grid([[(u, LOW + .1, z) for u in np.linspace(U3, MID, 12)] for z in np.linspace(-4.2, -W3, 5)], face=(0, -1, 0))
    if not h.far:
        for w in np.arange(4.95, W3 - .1, .47): h.box(U3, LOW + .015, -w, MID - .23, LOW + .1, -w - .07, .004, 'x', seg=12)
    # (just behind the beam, the old ceiling: a rough white timber along the bar on short stubs, dark behind them)
    h.wear('plaster', (232, 222, 206), .05, m=1.4); h.box(MID, LOW - .05, -6.16, UN, LOW + .1, -6.27, .012, 'x'); h.box(MID, LOW + .0, -5.12, UN, LOW + .1, -5.24, .012, 'x')
    for i, u in enumerate(np.arange(1.45 - .37 * 15, UN, .74 if h.far else .37)):
        k = .02 * math.sin(i * 2.7); h.box(u, LOW + .005 + k, -4.24, u + .085, LOW + .1, -6.2, .006 if not h.far else 0, 'z')
        if i % 3 == 1 and not h.far: h.bar((u + .2, LOW + .08, -5.3), (u + .34, LOW - .03, -6.12), .06, .05, (0, 1, 0))
    h.wear('plaster', WHITE, .05, m=2)      # (a white boxed beam across where the pool table's end begins, and another half way along it, each from its pier)
    for u in (MID - .335, -8.785): h.box(u, SOFFIT + .06, -W3 + .01, u + .22, LOW + .05, -4.23, seg=8)
    if not h.far: h.wear('plaster', (150, 140, 130), .2); h.box(5.0, LOW - .05, -7.75, 5.75, LOW + .02, -6.9, .02); h.wear('plaster', (92, 86, 80), .1); h.box(5.09, LOW - .055, -7.66, 5.66, LOW - .045, -6.99); h.wear('plaster', (164, 156, 146), .1); h.box(5.14, LOW - .062, -7.61, 5.61, LOW - .05, -7.04)
def cladding(h, u0, u1, w0, w1, ends='lrf', y=1.035):
    """blue painted boarding round the foot of a pier: sloping boards on its front, upright on its sides, a post at each corner, a skirting"""
    H, m = y - FLOOR, .05; h.wear('plaster', BLUE, .26, m=.8); Y0 = FLOOR
    if 'f' in ends:
        with h.at(u0, Y0, -w0): h.boards((m, .13, 0), (1, 0, 0), (0, 1, 0), u1 - u0 - 2 * m, H - .17, .115, 1.02, 4)
    for s, u in (('l', u0), ('r', u1)):
        if s in ends:
            with h.at(u, Y0, -(w0 if s == 'r' else w1), ry=math.pi / 2 * (1 if s == 'r' else -1)): h.boards((m, .13, 0), (1, 0, 0), (0, 1, 0), w1 - w0 - 2 * m, H - .17, .098, 0, 4)
    for a in (u0, u1):
        for b in (w0, w1): s, t = (1 if a == u0 else -1), (1 if b == w0 else -1); h.box(a - s * .012, Y0, -b + t * .012, a + s * m, y, -b - t * m, .005, 'y')
    h.box(u0 - .012, y - .045, -w0 + .014, u1 + .012, y, -w1 - .014, .004, 'x'); h.box(u0 - .028, Y0, -w0 + .028, u1 + .028, Y0 + .115, -w1 - .028, .006, 'x'); h.box(u0 - .02, Y0 + .11, -w0 + .02, u1 + .02, Y0 + .14, -w1 - .02, .008, 'x'); h.wear('wood', (196, 140, 96), .2); h.box(u0 - .044, Y0, -w0 + .044, u1 + .044, Y0 + .016, -w1 - .044, .004, 'x')
    h.solid((u0 + u1) / 2, -(w0 + w1) / 2, u1 - u0 + .06, w1 - w0 + .06, y + .04)
def bracket(h, u, w, ry, l=.2, y=1.035):
    """a wooden bracket under a counter's edge, reaching out l towards +z"""
    h.wear('plaster', BLUE, .26, m=.8)
    with h.at(u, y, -w, ry=ry):
        p = [(0, 0), (l, 0), (l, -.045), (l * .32, -.2), (0, -.2)]; t = .024
        for s in (-1, 1): h.add([(s * t, b, a) for a, b in p], [(s, 0, 0)] * 5, p, [(0, 1, 2), (0, 2, 3), (0, 3, 4)])
        for (a, b), (c, d) in zip(p[1:], p[2:]): h.quad((-t, b, a), (t, b, a), (t, d, c), (-t, d, c), n=(0, -(c - a) if c != a else 0, -(b - d)) if 0 else None)
def slab(h, pts, y, t=.042, tint=(250, 212, 172), edge=None, gloss=.55, dots=60, along='x', group=None, lay='oak', sawn=None):
    """a counter's top: any outline (u, w), its edge rounded over, its grain along it. sawn: its edge in flecked oak, this colour"""
    from shapely.geometry import Polygon
    p = Polygon([(a, -b) for a, b in pts]); p = p if p.exterior.is_ccw else Polygon(list(p.exterior.coords)[::-1]); q = p.buffer(-.012, join_style=2); a = np.array(p.exterior.coords)[:-1]; b = np.array(q.exterior.coords)[:-1]; b = b if q.exterior.is_ccw else b[::-1]; k = int(np.argmin(np.linalg.norm(b - a[0], axis=1))); b = np.roll(b, -k, 0); n = len(a); st = ('oak', tint, gloss)
    # (the flat of it carries its own light: a sheet over its bounds, cut to the outline)
    x0, z0, x1, z1 = q.bounds; h.wear(lay, tint, gloss, m=.62); g0 = h.group; h.group = group or g0; R = len(h.rects); h.rects.append([x1 - x0, z1 - z0, dots]); from shapely.ops import triangulate
    for T in triangulate(q):
        if not q.contains(T.representative_point()): continue
        V = np.array(T.exterior.coords)[:3]; h.add([(x, y, z) for x, z in V], [(0, 1, 0)] * 3, [((x, -z) if along == 'x' else (-z, x)) for x, z in V / .62], [(0, 1, 2)], lm=np.array([(R * 1000 + 100 + (x - x0) / (x1 - x0) * 100, (z1 - z) / (z1 - z0)) for x, z in V]))
    h.group = g0; h.wear(lay, edge or tint, gloss * .8, m=.62)
    if sawn: from clubin_art import REG; from clubin_kit import LAYERS, lin; l, _, v0, _, v1 = REG['edge']; h.st = (l, lin(sawn), gloss * .8, PLAIN, 1, LAYERS[l])
    for i in range(n):
        j = (i + 1) % n; d = np.r_[a[j] - a[i], 0]; L = np.linalg.norm(d); o = np.array([d[1], -d[0]]) / L; O = v3(o[0], 0, o[1]); A, B, C, D = [v3(v[0], 0, v[1]) for v in (a[i], a[j], b[j], b[i])]; pr = [(A, B, 0, O), (A, B, .018, O + (0, .15, 0)), ((A * .45 + D * .55), (B * .45 + C * .55), t * .86, O + (0, .9, 0)), (D, C, t, v3(0, 1, 0))]; pr = [(A, B, 0, O), (A, B, t - .014, O + (0, .12, 0)), (A * .62 + D * .38, B * .62 + C * .38, t - .0045, O * .75 + (0, .7, 0)), (D, C, t, O * .12 + (0, 1, 0))]; V, N, U = [], [], []
        for e, f, yy, nn in pr: V += [e + (0, y - t + yy, 0), f + (0, y - t + yy, 0)]; N += [nn, nn]; U += [(i * .3, yy / .62 * 1.0), (i * .3 + L / .62, yy / .62)] if not sawn else [(i * .3, v0 + (v1 - v0) * min(1, yy / t)), (i * .3 + L / .4, v0 + (v1 - v0) * min(1, yy / t))]
        h.add(V, N, U, [t2 for r in range(3) for c in [r * 2] for t2 in ((c, c + 1, c + 3), (c, c + 3, c + 2))])
    h.wear('wood', (120, 84, 54), .1)
    for T in triangulate(p):
        if p.contains(T.representative_point()): V = np.array(T.exterior.coords)[:3]; h.add([(x, y - t, z) for x, z in V], [(0, -1, 0)] * 3, V, [(0, 1, 2)])
BT = 1.08                                  # how high the bars are
def counters(h):
    """the front counter: oak on blue boarding from pier to pier, open underneath, with posts; and the little one in the corner"""
    h.group = 'bar'; oak = (330, 236, 172); cladding(h, .98, 1.565, 3.45, 4.3); cladding(h, 3.985, 4.62, 3.45, 4.3); y = BT - .042
    slab(h, [(.93, 3.34), (1.93, 3.34), (2.02, 3.44), (2.02, 4.5), (.93, 4.5)], BT, tint=oak, lay='wood', edge=(296, 212, 130)); slab(h, [(2.022, 3.44), (3.94, 3.44), (3.94, 4.46), (2.022, 4.46)], BT, tint=oak, lay='wood', edge=(296, 212, 130)); slab(h, [(3.942, 3.44), (4.03, 3.34), (4.76, 3.34), (4.98, 3.52), (4.98, 4.5), (3.942, 4.5)], BT, tint=oak, lay='wood', edge=(296, 212, 130))
    for u in (1.06, 1.49, 4.08, 4.54): bracket(h, u, 3.45, 0, .1)
    for u, s in ((1.565, 1), (3.985, -1), (.98, -1), (4.62, 1)): bracket(h, u, 3.56, s * math.pi / 2, .22); bracket(h, u, 4.18, s * math.pi / 2, .22)
    h.wear('plaster', BLUE, .26, m=.8)
    for w in (3.6, 4.32): h.box(1.575, y - .05, -w + .02, 3.975, y, -w - .02, .004, 'x')
    for u in (2.48, 3.31):
        for w in (3.66, 4.28): h.box(u - .024, FLOOR, -w + .024, u + .024, y - .02, -w - .024, .005, 'y'); h.box(u - .052, y - .085, -w + .03, u + .052, y - .05, -w - .03, .004, 'x'); h.solid(u, -w, .08, .08, y)
        h.box(u - .025, y - .06, -4.28, u + .025, y - .002, -3.66, .004)
    h.solid(2.95, -3.95, 4.05, 1.02, BT, y0=.98)
    h.wear('wood', (290, 196, 134), .4, m=.5); h.box(1.17, BT, -3.675, 1.76, BT + .038, -3.735, .005, 'x'); h.box(4.27, BT, -3.675, 4.83, BT + .03, -3.735, .005, 'x')      # (the oak upstands at the piers' feet)
    cladding(h, 8.06, 8.44, 3.62, 4.12); slab(h, [(7.86, 3.44), (8.66, 3.44), (8.66, 4.22), (7.86, 4.22)], 1.07, tint=(196, 140, 108), sawn=(236, 214, 190)); h.wear('oak', (176, 124, 96), .4, m=.5); h.box(8.0, 1.07, -3.68, 8.62, 1.105, -3.72, .004, 'x')
    for u, w, r in ((8.12, 3.62, 0), (8.38, 3.62, 0), (8.06, 3.74, -math.pi / 2), (8.06, 4.02, -math.pi / 2), (8.44, 3.74, math.pi / 2)): bracket(h, u, w, r, .17, 1.03)
E0, E1, BL, BR, BE = 5.40, 5.985, -3.55, 7.55, 7.2     # (from the right-hand end to just past the middle of the room, and how far its left end comes round)
# the bar itself: its customers' edge, its staff's edge, its two ends
def bar(h):
    h.group = 'bar'; y = BT - .045; polished = (96, 63, 45); h.wear('plaster', (56, 176, 268), .26, m=.8)
    with h.at(BL + .06, FLOOR, -5.58): h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), BR - BL - .12, y - FLOOR - .16, .1, 0, 4)
    with h.at(BL + .06, FLOOR, -BE + .05, ry=-math.pi / 2): h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), BE - 5.63, y - FLOOR - .16, .1, 0, 3)
    with h.at(BR - .06, FLOOR, -5.58, ry=math.pi / 2): h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), .38, y - FLOOR - .16, .095, 0, 3)
    h.box(BL + .05, FLOOR, -5.55, BR - .05, FLOOR + .13, -5.6, .006, 'x'); h.box(BL + .05, y - .06, -5.555, BR - .05, y, -5.6, .005, 'x'); h.box(BL + .04, FLOOR, -5.56, BL + .08, FLOOR + .13, -BE + .05, .005, 'z')
    h.box(BL + .04, FLOOR, -BE + .055, BL + .575, y, -BE + .035, .004, 'y')      # (its end, by the way in)
    for u in np.arange(BL + .05, BR, .9155): h.box(u - .035, FLOOR, -5.552, u + .035, y, -5.6, .005, 'y')
    h.wear('plaster', (34, 34, 38), .2); h.box(BL + .1, FLOOR, -5.94, BR - .08, y, -5.95); h.box(BL + .56, FLOOR, -5.95, BL + .57, y, -BE + .05); h.wear('plaster', (52, 54, 58), .3); h.box(BL + .57, .62, -5.95, BR - .1, .65, -6.12) if not h.far else None      # (its back, and the shelf the staff keep the glasses on)
    slab(h, [(BL, E0), (BR, E0), (BR, E1), (BL + .62, E1), (BL + .62, BE), (BL, BE)], BT, .045, tint=polished, sawn=(236, 214, 190), gloss=.88, dots=70, group='top')
    h.solid((BL + BR) / 2, -(5.55 + E1) / 2, BR - BL, E1 - 5.5, BT); h.solid(BL + .31, -(E1 + BE) / 2, .62, BE - E1, BT)
    h.wear('leather', (222, 180, 114), .8, METAL, m=.45); n = 8 if h.far else 14; rw = E0 - .054; ry = BT - .044; h.tube([(BL + .02 + i * (BR - BL - .04) / 12, ry, -rw) for i in range(13)], .0245, n)      # (the brass rail along its edge, and its collars)
    for u in np.arange(6.15 - .86 * 11, BR, .86):
        with h.at(u, ry, -rw, rz=math.pi / 2): h.lathe([(.0245, -.013), (.032, -.012), (.0345, -.004), (.0345, .004), (.032, .012), (.0245, .013)], n)
        if not h.far: h.tube(smooth([(u, ry - .02, -rw - .004), (u, ry - .055, -rw - .03), (u, ry - .062, -rw - .08), (u, ry - .062, -5.6)], 2), .012, 7, caps=False)
    fw, fy = 5.42, .26; h.tube([(BL + .1 + i * (BR - BL - .2) / 8, fy, -fw) for i in range(9)], .021, 6 if h.far else 10)      # (the foot rail)
    for u in np.arange(BL + .4, BR, .95): h.tube([(u, fy, -fw), (u, fy - .02, -fw - .07), (u, .16, -5.57)], .011, 6, caps=False); h.tube([(u, fy, -fw), (u, FLOOR, -fw)], .011, 6, caps=False)
def badge(h, name, r, lit=(255, 255, 255), rim=(170, 150, 120), back=(40, 44, 220)):
    """a round lit badge on a tap, facing +z"""
    n = 16 if r < .04 else 28; h.wear('plaster', rim, .7, METAL)
    with h.at(rx=math.pi / 2): h.lathe([(r * .7, -r * .55), (r, -r * .42), (r * 1.02, -r * .05), (r * .97, r * .03)], n)
    from clubin_art import REG
    from clubin_kit import LAYERS, lin
    l, u0, v0, u1, v1 = REG[name]; st = h.st; h.st = (l, lin(lit), .5, GLOW, 1, LAYERS[l]); a = np.arange(n) / n * 2 * math.pi; cu, cv, k = (u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / 2; h.add([(0, 0, r * .06)] + [(math.sin(t) * r * .97, math.cos(t) * r * .97, r * .03) for t in a], [(0, 0, 1)] * (n + 1), [(cu, cv)] + [(cu + math.sin(t) * k * .97, cv + math.cos(t) * k * .97) for t in a], [(0, i + 1, (i + 1) % n + 1) for i in range(n)]); h.st = st
def fontA(h):
    """the brass T of beer taps in the bingo photo: a stout column, a level bar, big lit badges, tall chrome handles"""
    y = .306; C = 7.15; n = 10 if h.far else 20; h.wear('plaster', (190, 158, 92), .88, METAL)
    with h.at(C - .92, 0, -5.945): h.wear('plaster', (330, 300, 236), .84, METAL); h.lathe([(.032, 0), (.032, y - .06), (.034, y - .055), (.034, y - .045), (.032, y - .04), (.034, y)], n); h.wear('plaster', (22, 22, 24), .3); h.lathe([(.046, 0), (.046, .006), (.036, .014)], n)
    with h.at(C - .3, 0, -5.945): h.wear('plaster', (190, 158, 92), .88, METAL); h.lathe([(.032, 0), (.032, y)], n); h.wear('plaster', (22, 22, 24), .3); h.lathe([(.046, 0), (.046, .006), (.036, .014)], n)
    h.wear('plaster', (150, 124, 76), .85, METAL); h.tube([(C - 1.085, y, -5.945), (C - .6, y, -5.945), (C - .06, y, -5.945)], .032, n)
    for i, nm in enumerate(('coors', 'yellow', 'cream', 'cider', 'coors', 'red', 'cream')):
        u = C - 1.04 + .1225 * i; blue = nm == 'coors'
        with h.at(u, y + .004, -5.89): badge(h, nm, .0455, rim=(52, 54, 214) if blue else (206, 190, 150))
        if blue: h.wear('plaster', (70, 74, 255), .3, GLOW); h.lathe([(.0462, 0), (.0462, .001)], 4) if 0 else None
        if h.far: continue
        h.wear('plaster', CHROME, .64, METAL); h.tube([(u, y + .02, -5.955), (u, y + .055, -5.965)], .011, 8); h.sweep([(u, y + .05, -5.965), (u + .003, y + .1, -5.968), (u + .008, y + .175, -5.975), (u + .009, y + .188, -5.976)], rounded(.019, .012, .0045, 2), up=(0, 0, 1), k=[.6, .82, 1.1, 1.0])      # (a tall flat handle, wider at its top)
        h.tube([(u, y, -5.96), (u, y - .012, -6.005)], .012, 8)
        with h.at(u, y - .115, -6.01): h.lathe([(.0075, 0), (.009, .002), (.0125, .07), (.0155, .074), (.0155, .1), (.01, .108)], 10)
def fontB(h):
    """the bar photo's row of eight small badges, on two brass legs"""
    y = 1.25 - BT; u0 = 4.29; p = .0905; W = 5.95; h.wear('plaster', (204, 164, 86), .85, METAL)
    for i in (0, 6):
        with h.at(u0 + i * p, 0, -W - .012): h.lathe([(.036, 0), (.036, .006), (.021, .014), (.019, .1), (.023, .104), (.023, .112), (.019, .118), (.019, y - .02), (.024, y)], 12)
    h.tube([(u0 - .035, y, -W - .012), (u0 + 7 * p + .035, y, -W - .012)], .019, 10)
    for i, nm in enumerate(('coors', 'cream', 'cider', 'amber', 'yellow', 'green', 'dark', 'coors')):
        u = u0 + i * p
        with h.at(u, y, -W + .026): badge(h, 'b_' + nm, .034, rim=(196, 180, 140))
        if h.far: continue
        h.wear('plaster', (190, 190, 192), .8, METAL); h.tube([(u, y + .015, -W - .015), (u, y + .055, -W - .02)], .007, 6); h.wear('plaster', (24, 24, 26), .5); h.tube([(u, y + .05, -W - .02), (u + .002, y + .16, -W - .024)], .0085, 6, k=[.7, 1.15]); h.wear('plaster', CHROME, .85, METAL); h.tube([(u, y - .005, -W - .02), (u, y - .02, -W - .06), (u, y - .09, -W - .062)], .0075, 6)
FONTS = (0, -5.9)      # (the row of small badges, where the photo has it, and again in the middle, facing the doors)
def onbars(h):
    """what's stood on the two bars"""
    h.group = 'bar'
    with h.at(1.43, BT + .038, -3.705, ry=-.04): chalk(h, 'specials', .15, .215, (226, 172, 112), -.05, .046, .03)
    with h.at(4.48, BT, -3.60, ry=-.1): chalk(h, 'small0', .15, .222, (226, 120, 196), -.05, .06, .032)
    with h.at(4.675, BT, -3.605, ry=-.1): chalk(h, 'small1', .118, .21, (232, 182, 122), -.05, .05, .028)
    with h.at(3.87, BT, -3.60): rubber(h)
    with h.at(7.95, 1.07, -4.0): spider(h)
    with h.at(8.0, 1.07, -3.875, ry=-.75): chalk(h, 'small2', .142, .2, (196, 32, 44), -.05, .05, .026)
    with h.at(8.05, 1.07, -3.755, ry=-.8, rx=-.12): h.label('paper', .125, .205, True)
    with h.at(8.45, 1.07, -3.56, ry=-.72, k=1.17): fan(h)
    h.wear('plaster', (238, 238, 236), .2); h.tube(smooth([(8.58, 1.1, -3.6), (8.68, 1.11, -3.55), (8.73, 1.0, -3.55), (8.72, .75, -3.58), (8.68, .5, -3.6)], 3), .005, 5)
    for u in FONTS:
        with h.at(u, BT, 0): fontB(h)
    if h.far: return
    
    for u in FONTS: h.wear('plaster', (40, 40, 44), .2); h.box(u + 4.2, BT, -5.82, u + 5.0, BT + .006, -5.92, .002); h.wear('cloth', (176, 30, 60), 0, m=.2); h.box(u + 4.35, BT, -5.62, u + 4.62, BT + .006, -5.78, .002)
def mirrored(h, lift=0.0):
    """what you see in the bar's polished top: made twice, the right way up and upside down under it (the top's see-through enough to show it)"""
    with h.at(0, BT, 0): fontA(h)
    with h.at(7.15 - .62, BT, -(E0 + .083), ry=1.084):
        h.wear('plaster', (196, 12, 36), .3); h.box(-.075, 0, -.021, .075, .0325, .021, .0015)
        with h.at(0, .0005, .0216 + lift): h.label('pimms', .1495, .0318, gloss=.3)
        h.wear('plaster', (20, 21, 24), .1); h.box(-.074, .03, -.0025, .074, .0325 + .21, .0015)if 0 else h.box(-.074, .028, -.0025, .074, .0325 + .21, .0012, .0004)
        with h.at(0, .0325, .0016 + lift): h.label('bingo', .148, .21, gloss=.12)
    h.wear('plaster', (24, 24, 27), .35)
    with h.at(6.30, BT, -5.97, ry=1.0): h.sweep([(0, .055, -.004), (0, .055, .004)], rounded(.07, .11, .016, 3), up=(0, 1, 0))
CL = -.725      # (where the counter behind the bar starts, on its left)
def backbar(h):
    """behind the bar: blue shelving lit from above, bottles, wine racks, the till, the coffee machine, the televisions"""
    h.group = 'back'; w = 8.0; D = .28; back = -(w + D); BLUE2 = (32, 124, 200); T, TT = 2.16, 2.42      # (TT: the first wine rack's a tall one, right up to the ceiling)
    far = h.far; h.wear('plaster', BLUE2, .3, m=.8)
    posts = [(3.71, 3.93), (4.348, 4.43), (5.197, 5.29), (6.083, 6.243), (6.724, 6.782), (7.342, 7.435)]; CT = 1.035
    for a, b in posts: h.box(a, CT, -w, b, T if a > 4.4 else TT, back, .004, 'y', seg=1)
    h.box(4.43, T - .11, -w + .02, 7.45, T, back, .005, 'x'); h.box(4.43, T, -w + .045, 7.49, T + .03, back, .006, 'x'); h.box(3.73, CT, back, 7.42, T, back - .02); st = h.st; h.wear('plaster', (112, 96, 82), .05); h.quad((4.44, T + .03, back + .03), (7.47, T + .03, back + .03), (7.47, 2.52, back + .03), (4.44, 2.52, back + .03), n=(0, 0, 1)); h.st = st; h.box(3.70, TT - .06, -w + .02, 4.44, TT, back, .005, 'x')
    for a, b in posts[1:4]: h.box((a + b) / 2 - .02, CT + .05, -w + .012, (a + b) / 2 + .02, T - .13, -w - .004, .005, 'y')
    # the wine racks: a blue board of round holes, a bottle's end in some
    for u0, rw in ((3.93, .418), (6.243, .481)):
        r = .049; cs = [(u0 + rw / 2 - .112 + i * .112 + (j % 2) * .056, 1.475 + j * .099) for j in range(5 if u0 > 5 else 9) for i in range(3 - j % 2)]
        from shapely.geometry import Point, box as sq
        from shapely.ops import unary_union, triangulate
        n = 6 if far else 12; f = sq(u0, CT, u0 + rw, T - .11 if u0 > 5 else TT - .06).difference(unary_union([Point(x, y).buffer(r, n // 4 if n > 4 else 1) for x, y in cs])); h.wear('plaster', BLUE2, .3, m=.8); X0, Y0, X9, Y9 = f.bounds; k = len(h.rects); h.rects.append([X9 - X0, Y9 - Y0, 40])      # (it carries its own light: lit corner by corner, how it was cut into triangles showed)
        for q in triangulate(f, 0):
            if f.contains(q.representative_point()): V = np.array(q.exterior.coords)[:3]; h.add([(x, y, -w - .004) for x, y in V], [(0, 0, 1)] * 3, V, [(0, 1, 2)], lm=np.array([(k * 1000 + 100 + (x - X0) / (X9 - X0) * 100, (y - Y0) / (Y9 - Y0)) for x, y in V]))
        for i, (x, y) in enumerate(cs):
            with h.at(x, y, -w - .2, rx=math.pi / 2): h.wear('plaster', (26, 58, 92), .2); h.lathe([(r, .195), (r, .06)], n) if not far else None; h.wear('plaster', (8, 12, 18)); h.lathe([(r, .06), (.0001, .06)][::1], n); 
            if i % 3 == 0 and not far:
                with h.at(x, y - .008, -w - .06, rx=math.pi / 2): h.wear('plaster', [(214, 170, 90), (150, 24, 30), (230, 226, 214)][i % 9 // 3], .6); h.lathe([(.015, -.08), (.016, 0), (.001, .001)], 8)
    # three bays of shelves: pale tiles behind, wooden shelves, a strip of light at the top of each
    kinds = [['dark', 'blue', 'red', 'dark', 'green', 'dark', 'amber'], ['clear', 'dark', 'green', 'brown', 'dark', 'clear', 'green'], ['clear', 'clear', 'pink', 'clear', 'clear', 'clear', 'red'], None, ['clear', 'dark', 'green', 'green', 'clear', 'amber', 'amber', 'pink', 'brown'], ['dark', 'clear', 'clear', 'green', 'clear', 'clear', 'dark', 'clear']]
    for bay, (a, b) in enumerate(((4.43, 5.197), (5.29, 6.083), (6.782, 7.342))):
        lab = h.st; h.wear('plaster', (236, 240, 236), .3)
        for y0, y1 in ((CT, 1.43), (1.45, 1.79), (1.81, T - .11)):
            nx = max(1, round((b - a) / .2)); from clubin_art import REG
            from clubin_kit import LAYERS, lin
            l, u0, v0, u1, v1 = REG['hexes']
            for i in range(nx): x = a + (b - a) * i / nx; x2 = a + (b - a) * (i + 1) / nx; h.st = (l, lin((186, 194, 190) if bay < 2 else (92, 126, 152)), .3, PLAIN, 1, LAYERS[l]); k = (y1 - y0) / .37; h.quad((x, y0, back + .012), (x2, y0, back + .012), (x2, y1, back + .012), (x, y1, back + .012), [(u0, v0), (u1, v0), (u1, v0 + (v1 - v0) * k), (u0, v0 + (v1 - v0) * k)])
        h.wear('wood', (128, 76, 46), .3, m=.6)
        for y in ((1.44, 1.80) if bay < 2 else (1.234, 1.529, 1.824)): h.box(a, y - .012, -w - .02, b, y + .012, back, .003, 'x')
        h.wear('plaster', (190, 206, 212), .42, GLOW); h.box(a + .03, T - .125, -w - .05, b - .03, T - .115, -w - .07)
        if bay < 2:
            for s, y in enumerate((1.812, 1.452, CT + .002)):
                L = kinds[bay * 3 + s]
                if L is None:
                    for i in range(5):
                        with h.at(a + .1 + i * .08, y, -w - .16): glass(h, .03, .1 + .03 * (i % 2)) if not far else None
                    for i in range(2):
                        with h.at(b - .16 + i * .08, y, -w - .15): bottle(h, 'dark', .85, 7)
                    continue
                for i, c in enumerate(L):
                    with h.at(a + .06 + (b - a - .12) * (i + .5) / len(L), y, -w - .13 - .05 * (i % 2), ry=.2 * ((i * 5) % 3 - 1)): bottle(h, c, (.78 if s == 1 else .86) + .1 * ((i * 7 + s) % 3) / 2 - (.12 if s == 2 else 0), (i * 3 + s + bay * 2) % 8, 1 + .22 * ((i + s) % 3 == 1), [(30, 30, 32), (196, 30, 34), (214, 180, 100)][(i + s) % 3])
        elif not far:
            for y in (1.836, 1.541, 1.246, CT + .002):
                for i in range(5):
                    for j in (0, 1):
                        with h.at(a + .07 + i * .1, y, -w - .1 - j * .09): glass(h, .036, .09)
    with h.at(3.80, 1.36, -w + .0015): h.label('nosmoke', .11, .155)
    # the counter under them: oak with a blue edge, black fridges below
    h.wear('plaster', BLUE2, .3, m=.8); h.box(CL, CT - .08, -7.46, 7.6, CT - .032, -7.5, .004, 'x'); h.wear('plaster', (20, 20, 23), .5); 
    for i in range(-5, 6): u = 3.05 + i * .755; h.box(u, FLOOR + .06, -7.5, u + .74, CT - .09, -7.56, .006); h.wear('plaster', (12, 14, 18), .85); h.quad((u + .06, .2, -7.4985), (u + .68, .2, -7.4985), (u + .68, .84, -7.4985), (u + .06, .84, -7.4985)); h.wear('plaster', (150, 152, 156), .7, METAL); h.box(u + .08, .88, -7.49, u + .36, .9, -7.5) if not far else None; h.wear('plaster', (20, 20, 23), .5)
    slab(h, [(CL, 7.46), (7.6, 7.46), (7.6, 8.33), (CL, 8.33)], CT, .032, tint=(196, 140, 108), dots=26); h.solid((CL + 7.6) / 2, -7.9, 7.6 - CL, .88, CT); h.box(CL + .004, FLOOR, -7.5, CL + .02, CT - .034, -8.33) if not far else None
    with h.at(3.985, CT, -7.72, ry=.1):      # the till: a black tower with a blue screen
        h.wear('plaster', (22, 22, 25), .4); h.box(-.16, 0, -.14, .16, .1, .14, .008); h.box(-.03, .1, -.03, .03, .2, .02)
        with h.at(0, .13, .03, rx=-.16): h.box(-.17, 0, -.03, .17, .27, 0, .008); 
        with h.at(0, .13, .03, rx=-.16):
            with h.at(0, .022, .0012): h.label('till', .305, .225, kind=GLOW, gloss=.24)
    with h.at(5.02, CT, -7.62): h.wear('plaster', (204, 206, 208), .8, METAL); h.lathe([(.001, .002), (.05, 0), (.058, .16), (.062, .165), (.057, .165), (.05, .03), (.001, .03)], 18)
    with h.at(5.42, CT, -7.62): h.wear('plaster', (204, 206, 208), .62, METAL); h.lathe([(.001, .002), (.095, 0), (.105, .2), (.11, .205), (.104, .205), (.09, .1), (.001, .1)], 20)
    with h.at(7.14, CT, -7.72):      # the coffee machine, cups warming on its top
        h.wear('plaster', (72, 74, 78), .7, METAL); h.box(-.36, .06, -.2, .36, .16, .2, .01); h.box(-.36, .16, -.2, .36, .36, -.02, .01); h.box(-.37, .34, -.21, .37, .43, .17, .012); h.wear('plaster', (170, 172, 176), .7, METAL); h.box(-.375, .425, -.215, .375, .445, .18, .004)
        with h.at(0, .345, .1712): h.label('coffee', .72, .075, gloss=.3)
        if not far:
            for x in (-.18, .18): h.wear('plaster', (150, 152, 156), .8, METAL); h.lathe([(.032, .29), (.032, .34)], 10) if 0 else None; h.tube([(x, .345, .09), (x, .295, .09)], .032, 12); h.wear('plaster', (24, 22, 22), .4); h.tube([(x, .3, .12), (x, .285, .26)], .013, 8, k=[.8, 1.1]); h.wear('plaster', (150, 152, 156), .8, METAL)
            for x in (-.33, .33): h.tube(smooth([(x, .34, .15), (x * 1.02, .3, .19), (x * 1.02, .16, .2)], 2), .006, 6)
            for sx in (-.36, .36): h.wear('plaster', (40, 40, 44), .4); h.box(sx - .02, 0, -.18, sx + .02, .07, .18, .004)
            for i in range(14): h.wear('plaster', (236, 232, 226), .5); q = i % 7; j = i // 7; h.at; 
            for i in range(14):
                with h.at(-.31 + (i % 7) * .1, .447, -.1 + (i // 7) * .11): h.wear('plaster', (236, 230, 222), .5); h.lathe([(.022, 0), (.036, .055), (.031, .055), (.018, .008), (.001, .008)], 10)
    for u, ww, ry, wd, ht, y in ((3.31, 6.86, .419, .81, .376, 2.0), (5.96, 7.86, .62, .72, .42, 2.13)):      # the televisions hung over the bar
        with h.at(u, y + FLOOR, -ww, ry=-ry, rx=.1): tv(h, wd, ht); h.wear('plaster', (52, 46, 42), .1); h.tube([(0, 0, -.05), (0, .05, -.16), (0, LOW - y + .05, -.2)], .012, 6)
def walls_bits(h):
    """televisions, lamps, signs, bunting, the spotlights, and the odds and ends on the walls"""
    h.group = 'bits'; far = h.far
    with h.at(UN - .055, 1.92, -5.886, ry=-math.pi / 2): tv(h, 1.66, .94)
    with h.at(U3 + .055, 1.86, -5.13, ry=math.pi / 2): tv(h, 1.62, .92)
    for u, w, y, ry in WALLLAMPS:
        with h.at(u, y + .02, -w, ry=ry): walllamp(h)
    for u in PENDANTS:
        with h.at(u, SOFFIT + .012, -3.88): pendant(h)
    if not far:      # little spotlights: in the beam's underside, and one in every third gap between the joists
        for u, w, y in [(3.0, 3.84, SOFFIT + .008), (5.58, 3.82, SOFFIT + .008), (7.62, 3.83, SOFFIT + .008)]:
            with h.at(u, y, -w): h.wear('plaster', (180, 176, 168), .6, METAL); h.lathe([(.03, -.004), (.043, -.005), (.045, 0)], 16); h.wear('plaster', (255, 232, 196), .8, GLOW); h.lathe([(.0001, -.003), (.03, -.003)], 14); h.lathe([(.0001, -.003), (.03, -.003)][::-1], 14)
        for i, (u, w) in enumerate([(a, 2.44) for a in (1.55, 2.9, 4.24, 5.90, 7.16, 8.45)] + [(a, .2) for a in (1.0, 3.0, 5.0, 7.0)] + [(-4 - k * 1.8, q) for k in range(5) for q in (2.44, .2)]):
            with h.at(u, JOIST + .03, -w, ry=.6, rx=.35): h.wear('plaster', (240, 238, 234), .3); h.lathe([(.034, 0), (.036, .06), (.02, .075), (.001, .076)], 12); h.wear('plaster', (255, 236, 206), .9, GLOW); h.lathe([(.0001, .004), (.031, .004)][::-1], 12)
        for u, w in BARSPOTS + POOLSPOTS:
            with h.at(u, LOW - .07, -w, rx=.5): h.wear('plaster', (232, 230, 226), .3); h.lathe([(.03, 0), (.032, .07), (.001, .075)], 10); h.wear('plaster', (255, 238, 210), .9, GLOW); h.lathe([(.0001, .003), (.028, .003)][::-1], 10)
    with h.at(2.935, 2.40, -BEAM + .02): h.wear('plaster', (240, 238, 230), .35); h.box(-.205, -.045, 0, .205, .045, .05, .012); h.wear('plaster', (226, 228, 214), .4); h.box(-.17, -.035, .045, .19, .035, .062, .012); h.wear('plaster', (120, 255, 150), .5, GLOW); h.box(-.115, .012, .055, -.105, .04, .0635)
    with h.at(7.46, 2.395, -BEAM + .02): h.wear('plaster', (238, 238, 232), .3); h.box(-.17, -.06, 0, .16, .075, .05, .01)
    with h.at(7.48, 2.335, -BEAM + .0735): h.label('exit', .275, .121, kind=GLOW, gloss=.12)
    with h.at(6.67, SOFFIT + .01, -3.87): h.wear('plaster', (170, 20, 24), .5); h.lathe([(.001, -.075), (.036, -.074), (.043, -.066), (.043, -.02), (.049, -.018), (.049, 0)], 16); h.wear('plaster', (90, 14, 18), .4); h.lathe([(.0445, -.05), (.0445, -.036)], 16)
    with h.at(1.2285, 1.90, -3.96, ry=-math.pi / 2): h.label('call', .085, .115)
    with h.at(4.60, 1.41, -3.727): h.label('police', .16, .355)
    with h.at(3.974, .335, -3.66, ry=-math.pi / 2): h.wear('plaster', (170, 172, 176), .5, METAL); h.box(-.073, 0, -.006, .073, .086, 0, .002); h.at
    with h.at(3.9675, .335, -3.66, ry=-math.pi / 2): h.label('socket', .146, .086, gloss=.2)
    # the bunting: a white cord looped along the back of the beam, and its long pennants
    def string(a, b, y0, y1, flags, sag, w=4.2):
        # (flags: where, which, how far its point hangs to one side)
        t = np.linspace(0, 1, 13 if far else 25); h.wear('plaster', (240, 238, 232), .05); L = [(a + (b - a) * q, y0 + (y1 - y0) * q - sag * abs(math.sin(q * math.pi * 3)) * (1 if q < 1 else 0), -w) for q in t]; h.tube(L, .0035, 4, caps=False)
        for u, k, lean in flags:
            q = (u - a) / (b - a); y = y0 + (y1 - y0) * q - sag * abs(math.sin(q * math.pi * 3)); wd, ht = .2, .3; from clubin_art import REG
            from clubin_kit import LAYERS, lin
            l, u0, v0, u1, v1 = REG['flag%d' % k]; tw = .12 * math.sin(u * 9); st = h.st; h.st = (l, lin((255, 255, 255)), .1, PLAIN, 1, LAYERS[l]); m = (u0 + u1) / 2
            for s in (1, -1): h.add([(u - wd / 2, y, -w + .004 * s + tw * .05), (u + wd / 2, y, -w + .004 * s - tw * .05), (u + lean, y - ht * .97, -w + .004 * s + tw * .2)], [(tw * .4 * s, 0, s)] * 3, [(u0, v1), (u1, v1), (m, v0)] if s > 0 else [(u1, v1), (u0, v1), (m, v0)], [(0, 1, 2)])
            h.st = st
    string(1.68, 4.34, 2.15, 2.175, [(2.292, 2, -.043), (2.757, 0, .041), (3.192, 1, 0), (3.633, 3, .068), (4.1, 2, .02)], .02); string(4.77, 7.45, 2.15, 2.15, [(5.41, 3, .087), (5.834, 2, .017), (6.19, 0, -.06), (6.655, 1, -.04), (7.085, 3, .077)], .03)
    with h.at(7.4, 2.15, -4.2): h.wear('plaster', (240, 238, 232), .05); h.tube([(0, 0, 0), (.02, -.08, .01), (.03, -.19, 0)], .005, 4)
    # a white window with its blind down in the end wall (the edge of the photo), the door in the bingo photo's far wall, the notices the way in
    with h.at(UN - .001, .90, -2.18, ry=-math.pi / 2):
        h.wear('plaster', (250, 249, 246), .4)
        for a, b, c, d in ((-.54, -.47, 0, 1.42), (.47, .54, 0, 1.42), (-.54, .54, 1.35, 1.42), (-.58, .58, -.03, .03)): h.box(a, c, 0, b, d, .04, .006)
        h.wear('cloth', (252, 248, 238), .0, m=.3); h.quad((-.47, .03, .012), (.47, .03, .012), (.47, 1.35, .012), (-.47, 1.35, .012))
    with h.at(U3 + .001, FLOOR, -7.08, ry=math.pi / 2): h.wear('plaster', (244, 246, 250), .4); h.box(-.36, 0, 0, .36, 1.98, .03, .004); h.wear('plaster', (214, 222, 232), .3); h.box(-.26, 1.0, .03, .26, 1.86, .036, .003); h.box(-.26, .14, .03, .26, .86, .036, .003); h.wear('plaster', (236, 230, 220), .3); h.box(-.44, 0, 0, -.36, 2.06, .045, .005); h.box(.36, 0, 0, .44, 2.06, .045, .005); h.box(-.44, 1.98, 0, .44, 2.06, .045, .005)
    for u, w, y, nm, wd, ht in ((-3.72, W3, 1.35, 'paper', .21, .297), (-3.42, W3, 1.37, 'nosmoke', .16, .22), (-4.545, 3.73, 1.3, 'specials', .34, .43), (-8.675, 3.73, 1.27, 'bingo', .34, .486)):
        with h.at(u, y, -w + .008): (h.wear('wood', (110, 74, 46), .3), h.box(-wd / 2 - .02, -.02, -.006, wd / 2 + .02, ht + .02, .012, .003)) if wd > .3 else None
        with h.at(u, y, -w + (.0215 if wd > .3 else .003)): h.label(nm, wd, ht)
    # rolled-up blinds over the front's windows
    for q in CS.WINDOWS:
        u, w = Z0 - q['z'], X0 - X1
        with h.at(u, q['head'] + .012, -w - .001, ry=math.pi): h.wear('cloth', (246, 242, 232), 0, m=.3); a = q['w'] / 2 + .03; h.tube([(-a, .035, .04), (a, .035, .04)], .032, 6 if far else 10); h.box(-a, -.06, .066, a, .035, .07); h.wear('plaster', (248, 246, 242), .3); h.box(-a - .01, .07, 0, a + .01, .085, .08, .004)
def fridge(h):
    """the tall machine stood on the end of the front bar against the first pier, at the photo's left edge: a pale front, a black side with vents"""
    h.group = 'bits'
    with h.at(1.1, BT, -3.6, ry=-.6435):
        h.wear('plaster', (30, 31, 34), .35); h.box(-.46, 0, -.2, 0, .845, -.02, .006); h.wear('plaster', (232, 234, 238), .5); h.box(-.46, .01, -.03, -.004, .875, .0, .012); h.wear('plaster', (12, 12, 14), .8); h.quad((-.4, .3, .0012), (-.06, .3, .0012), (-.06, .74, .0012), (-.4, .74, .0012)); h.wear('plaster', (70, 72, 76), .3)
        if not h.far:
            for i in range(9): h.box(.0003, .075 + i * .011, -.17, .0011, .08 + i * .011, -.05)
    h.solid(.93, -3.86, .5, .34, 2.0, y0=1.0)
def furniture(h):
    """tables, chairs and stools where the photos have them, and the same again down the other end of the room"""
    n = [0]
    def sit(u, w, ry, g, cushion=True):
        h.group = g
        with h.at(u, FLOOR, -w, ry=ry + (((n[0] * 53) % 11) - 5) * .012): chair(h, cushion, n[0]); h.seat(.535 if cushion else .42)
        n[0] += 1; h.solid(u, -w, .44, .44, .47); h.solid(u - .24 * math.sin(ry), -w - .24 * math.cos(ry), .48 if abs(math.cos(ry)) > .5 else .08, .08 if abs(math.cos(ry)) > .5 else .48, .9)
    def tab(u, w, g):
        h.group = g
        with h.at(u, FLOOR, -w): table(h)
        h.solid(u, -w, .72, .72, .75 + FLOOR, y0=.7); h.solid(u, -w, .16, .16, .7)
    E, F = math.pi / 2, -math.pi / 2; pairs = [(1.075, .985, 'north'), (3.22, .95, 'north'), (4.93, 1.0, 'north'), (6.85, 1.0, 'north')]
    for u, w, g in pairs: tab(u, w, g); tab(u, w + .722, g)
    for u, w, r in ((.67, 1.35, E), (1.52, 1.62, F), (1.585, 1.04, -1.36), (2.66, 1.65, 1.92), (2.745, 1.15, 1.96), (3.46, 1.55, -1.32), (3.5, .98, F), (4.45, 1.68, 1.66), (4.42, 1.05, E), (5.4, 1.9, -1.4), (5.36, 1.08, F), (6.3, 1.75, E), (6.32, 1.05, E), (7.4, 1.75, F), (7.42, 1.05, F)): sit(u, w, r, 'north')
    with h.at(k=.89):
        for u, w in ((7.6, 4.82), (7.72, 4.38), (7.6, 5.42)): sit(u / .89, w / .89, E, 'north', False)
    
    with h.at(k=.89): tab(8.1 / .89, 5.2 / .89, 'north'); tab(8.1 / .89, 5.9 / .89, 'north')
    for k in range(3):      # (past these it's the darts, the high table and the Christmas tree: clubin_left.py)
        u = -4.95 - k * 1.86; tab(u, 1.07, 'south'); tab(u, 1.792, 'south')
        for w in (1.09, 1.74): sit(u - .56 - .04 * (k % 2), w, E, 'south'); sit(u + .57, w + .02 * k, F, 'south')
    for u, w in ((2.08, 3.71), (2.84, 3.71), (3.60, 3.71), (-3.05, 5.14), (-2.3, 5.14), (2.45, 5.2), (3.42, 4.98), (4.55, 5.17), (5.2, 5.16)):
        h.group = 'bar'
        with h.at(u, FLOOR, -w, ry=math.pi + .1 * math.sin(u * 7)): stool(h); h.seat(.76)
        h.solid(u, -w, .44, .44, .75); h.solid(u, -w + .25, .4, .08, 1.06)
    h.group = 'north'
    with h.at(4.12, FLOOR, -2.98, ry=.32): highchair(h)
    h.solid(4.12, -2.98, .5, .5, 1.05)
def build(far=False):
    from clubin_left import left
    h = Heap(); h.far = far; room(h)
    with h.at(X0, 0, Z0, ry=math.pi / 2): overbar(h); counters(h); bar(h); onbars(h); backbar(h); walls_bits(h); fridge(h); furniture(h); left(h); h.group = 'bar'; mirrored(h)
    if not far:
        with h.at(X0, 0, Z0, ry=math.pi / 2):
            h.group = 'under'; R, t = h.R[-1]; h.R.append((R @ np.diag([1, -1, 1]), t + R @ v3(0, 2 * BT, 0))); mirrored(h, .006); fontB_under(h); h.R.pop()      # (lifted: all that's in the polish is drawn at very nearly one depth, and half the writing used to vanish)
    return h
def fontB_under(h):
    for u in FONTS:
        with h.at(u, BT, 0): fontB(h)
