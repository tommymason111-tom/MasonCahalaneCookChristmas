# CHRISTMAS ROUND SANDY BAY ITSELF (assets/park/deck_<place>.tex; js/xmas/park_deck.js puts it up): lights and wreaths on about thirty of the homes, each to its owner's own taste, the tall tree and the crib by the
# clubhouse, the sleigh on the green, the post box, the bin, garlands on the lamp posts, tinsel on the pool's railings.
#   python park.py <out: assets/park> <ground.json> [places...]      (Blender's python)
# ground.json: what's really on the ground there (grass, kerbs, plants, parked cars), asked of the park itself (ground.js, in the game's console), so nothing's stood in a road, on a path, or in somebody's roses.
# A home's things are placed in its own metres (levels/park_homes.js: x along it, front to +z, its door at door.x), on its own shape: a string of lights finds its gutter, a garland its handrail.
# The light: how much of the sun, the sky and the ground's own brightness gets to every corner, each on its own, so the park's clock can turn them up and down (daylight.js); the fairy lights' own beside them.
import sys, re; OUT, GROUND, ONLY = sys.argv[1], sys.argv[2], sys.argv[3:]; sys.argv = ['club.py', OUT, 'x']
import kit, club; from club import *; from lie import near as land, lies, what as ground; from mathutils.bvhtree import BVHTree; from mathutils import Vector
kit.HDR = 1.0; ROOT = os.path.join(HERE, '../..'); G = json.load(open(GROUND)); SUN = norm(V(.56, .41, -.80)); COOL, ICE, PINK = 0xe8f0ff, 0x9fc8ff, 0xff5fa8; MANY = (REDL, GRNL, BLUL, AMB); C7 = (0xff3a22, 0x30e060, 0x3a7cff, 0xffa030, 0xff5fa8)

# ---------------------------------------------------------------- the homes and the buildings as they are
def shapes(f, key):
    d = gzip.open(f'{ROOT}/assets/park/{f}').read(); n = struct.unpack('<I', d[:4])[0]; H = json.loads(d[4:4 + n])[key]; o = {}
    for k, h in H.items():
        o[k] = {}
        for lv in ('near', 'mid'):
            r = h.get(lv)
            if not r: continue
            if key == 'builds':      # (packed another way: levels/park_builds.js, list())
                L = lambda o, m, w: (lambda b: np.cumsum((b[:m * w].astype(int) << 8 | b[m * w:]).reshape(w, m), 1).T & 65535)(np.frombuffer(d, 'u1', m * w * 2, 4 + n + o)); o[k][lv] = (np.array(r['lo']) + L(r['p'], r['n'], 3) / 65535 * np.array(r['d']), np.cumsum((lambda b: b[:r['t'] * 3].astype(int) << 8 | b[r['t'] * 3:])(np.frombuffer(d, 'u1', r['t'] * 6, 4 + n + r['i']))).reshape(-1, 3) & 65535, None); continue
            p = np.array(r['lo']) + np.frombuffer(d, '<u2', r['n'] * 3, 4 + n + r['p']).reshape(-1, 3) / 65535 * np.array(r['d']); w = np.frombuffer(d, 'u1', r['n'] * 4, 4 + n + r['w']).reshape(-1, 4) if 'w' in r else None; t = np.frombuffer(d, '<u2', r['t'] * 3, 4 + n + r['i']).reshape(-1, 3).astype(int); o[k][lv] = (p, t, w[:, 1] if w is not None else None)
    return o
SHAPE, BUILT = shapes('homes.tex', 'homes'), shapes('builds.tex', 'builds'); grab = lambda f, a, b: json.loads(re.search(re.escape(a) + r'(\[.*?\n\]);' + re.escape(b), open(f'{ROOT}/js/levels/{f}').read(), re.S)[1].replace(',\n]', '\n]'))
KIND = {d['id']: d for d in grab('park_homes.js', 'LIST = ', '/*</homes>*/')}; BUILD = {b['id']: b for b in grab('park_builds.js', 'LIST = ', '/*</builds>*/')}
LAMPS = json.loads(re.search(r'"lamps":(\[\[.*?\]\])', open(f'{ROOT}/js/levels/parkmap.js').read())[1])
world = lambda p, x, z, ry: np.asarray(p) @ turn(ry).T + V(x, 0, z)
class Home:
    def __init__(s, id): g = G['homes'][str(id)]; s.id, s.g, s.d = id, g, KIND[g['d']]; s.x, s.z, s.ry = g['x'], g['z'], g['ry']; s.p, s.t, s.part = SHAPE[g['d']]['near']; s.b = BVHTree.FromPolygons(s.p.tolist(), s.t.tolist()); s.w = s.d['size'][0] / 2; s.door = s.d['door']['x']; s.path = s.d['path']['x']; s.LIT = (id * 37 + 11) % 100 < 52; roof = s.p[(s.part == 2) & (s.p[:, 2] > 0)]; s.ey = roof[:, 1].min(); s.trim = s.g['c']['trim']; z = np.sort(roof[roof[:, 1] < s.ey + .08][:, 2]); s.ez = min(3.965 + .75, z[len(z) // 2]) + .05; q = s.p[(s.part == 2) & (s.p[:, 2] > 4.9) & (np.abs(s.p[:, 0] - s.door) < 2.6)]; s.porch = (q[:, 0].min(), q[:, 0].max(), q[:, 2].max(), q[:, 1].min(), q[:, 1].max()) if len(q) else None; s.used = []; s.lie = None
    def hit(s, o, d): q = s.b.ray_cast(Vector(o), Vector(d)); return q[0]
    def top(s, x, z, y=8.0): q = s.hit((x, y, z), (0, -1, 0)); return q[1] if q else 0.0
    def wall(s, x, y, z=9.0): q = s.hit((x, y, z), (0, 0, -1)); return q[2] if q else 3.965
    def rails(s, front=True): return [q for q in s.d['solids'] if 1.55 < q['y1'] < 1.7 and min(q['x1'] - q['x0'], q['z1'] - q['z0']) < .12 and q['z1'] > 4.0 and q.get('steps') is None]
    def grass(s, x, z):      # (1 grass, 0 paving, -1 the kerb, the road, a hedge: the ground's own shape, lie.py, an eighth of a metre at a time)
        if s.lie is None: c, q = math.cos(s.ry), math.sin(s.ry); w = land(s.x - s.w - 9, s.x + s.w + 9, s.z - 12, s.z + 12); s.lie = lambda i, j, m={}: m[i, j] if (i, j) in m else m.setdefault((i, j), lies(w(s.x + i / 8 * c + j / 8 * q, s.z - i / 8 * q + j / 8 * c)))
        return s.lie(round(x * 8), round(z * 8))
    def free(s, x, z, r, paving=False):
        g = s.g['clear']; i, j = (x + s.w + 3) * 2, (z - 4) * 4; a, b = int(i), int(j)
        if not (0 <= a < len(g[0]) - 1 and 0 <= b < len(g) - 1): return False
        if (g[b][a] * (1 - i + a) + g[b][a + 1] * (i - a)) * (1 - j + b) + (g[b + 1][a] * (1 - i + a) + g[b + 1][a + 1] * (i - a)) * (j - b) + .08 < r: return False      # (hedges, fences, walls: how much room there is)
        for a in (-r, 0, r):
            for b in (-r, 0, r):
                k = s.grass(x + a, z + b)
                if k < 0 or (k == 0 and not paving): return False
        if abs(x - s.path) < r + .72 or abs(x - s.door) < r + .6: return False
        for q in s.d['solids']:
            if q['x0'] - r - .06 < x < q['x1'] + r + .06 and q['z0'] - r - .06 < z < q['z1'] + r + .06: return False
        for t in s.g['things']:
            if math.hypot(t[1] - x, t[2] - z) < r + (.34 if t[0] == 'posy' else 1.3 if 'car' in t[0] else .55) * (t[3] if t[0] != 'pc-car' else 1): return False
        return all(math.hypot(a - x, b - z) > r + q + .04 for a, b, q in s.used)
    def spot(s, x, r, z=None, paving=False):
        """the nearest free bit of the front garden to x (and z), r clear all round"""
        best = None
        for a in np.arange(-s.w, s.w + .1, .15):
            for b in np.arange(4.3, 9.0, .15):
                if s.free(a, b, r, paving): d = abs(a - x) + abs(b - (z or 5.6)) * 1.2 + (2.5 if any(abs(a - q[0]) < max(q[2], q[3]) / 2 and q[1] > b and q[4] < 1.2 and abs(math.sin(q[5])) > .7 and q[3] > 2 for q in s.g['sol']) else 0); best = (d, a, b) if best is None or d < best[0] else best
        if best is None: return None
        s.used.append((best[1], best[2], r)); return best[1], best[2]

# ---------------------------------------------------------------- the things people put up
class Round(Deck):
    """a deck in lots (a home, a lamp post), each good at three distances. A piece's lv is which of them it's in: 1 right by it, 2 across the road, 4 down the street (so 7 is all three, and 6 is the plainer one that takes over from a 1)"""
    def __init__(s, *a): super().__init__(*a); s.items, s.lv, s.nth = [], 7, 0
    def add(s, *a, **k): super().add(*a, **k); s.B[-1]['lv'] = s.lv; s.B[-1]['h'] = len(s.items) - 1
    def lot(s, x, z, r): s.items.append((x, z, r))
    def at_(s, lv, f, *a, **k): o, s.lv = s.lv, lv & s.lv; s.lv and f(*a, **k); s.lv = o
    def twice(s, f, seg, least, size, *a, **k):
        if s.lv != 7: f(*a, seg=seg, **k); return
        if size * s.k < .03: s.at_(1 if size * s.k < .02 else 3, f, *a, seg=seg, **k); return
        lo = max(least, round(seg * .6))
        if lo >= seg: f(*a, seg=seg, **k); return
        s.at_(1, f, *a, seg=seg, **k); s.at_(6, f, *a, seg=lo, **k)
    def blob(s, rx, ry=None, rz=None, seg=10, *a, **k): s.twice(lambda seg: Deck.blob(s, rx, ry, rz, seg, *a, **k), seg, 6, rx)
    def lathe(s, prof, seg=16, *a, **k): s.twice(lambda seg: Deck.lathe(s, prof, seg, *a, **k), seg if not k.get('pic') else -1, 6, max(p[0] for p in prof)) if not k.get('pic') else Deck.lathe(s, prof, seg, *a, **k)
    def tube(s, P, r, seg=6, *a, **k): Deck.tube(s, P, r, seg, *a, **k) if k.get('pic') or seg < 5 else s.twice(lambda seg: Deck.tube(s, P, r, seg, *a, **k), seg, 3, max(r, .03))
    def box(s, w, h, d, col=(1, 1, 1), gloss=.15, kind=PLAIN, b=.004, *a, **k):
        if s.lv != 7 or not b: return Deck.box(s, w, h, d, col, gloss, kind, b, *a, **k)
        if max(w, h, d) * s.k < .05: return s.at_(1, Deck.box, s, w, h, d, col, gloss, kind, b, *a, **k)
        s.at_(1, Deck.box, s, w, h, d, col, gloss, kind, b, *a, **k); s.at_(6, Deck.box, s, w, h, d, col, gloss, kind, 0, *a, **k)
    def sprig(s, *a, **k): s.nth += 1; s.at_((7, 1, 3, 1)[s.nth % 4] if s.lv == 7 else s.lv, Deck.sprig, s, *a, **k)
    def ball(s, p, r, *a, **k): s.nth += 1; s.at_(7 if r * s.k > .045 or s.nth % 3 == 0 else 3, Deck.ball, s, p, r, *a, **k)
    def bow(s, p, size, *a, **k): s.at_(7 if size * s.k > .1 else 3, Deck.bow, s, p, size, *a, **k)
    def tinsel(s, *a, **k): s.at_(3, Deck.tinsel, s, *a, **k)
D = None
def fir(H, base, n, k, names=('b0', 'b1', 'b2'), y0=.0, up=-.10, core=True, tint=.92, rough=.0, tiers=0):
    """a spruce: its sprigs all the way up in a spiral, the long ones at the foot reaching out and down, the young ones at the top standing up. k: how big the pictures of them are"""
    if core: D.lathe([(base * .60, y0 + H * .03), (base * .52, y0 + H * .10), (base * .05, y0 + H * .90)], 9, (.008, .020, .008), CLOTH, (1, 0))
    for i in range(n):
        t = (i + .5) / n; y = 1 - math.sqrt(1 - t * .995); a = i * 2.39996 + R.normal(0, .12); r = base * (1 - y) ** .92 * (1 + R.normal(0, rough)) * (1 + (.10 * math.cos(y * tiers * TAU) if tiers else 0)); o = V(math.sin(a), 0, math.cos(a)); nm = names[i % len(names)] if y < .86 else ('s0', 's1', 's2')[i % 3]; q = k * R.uniform(.88, 1.12) * (.42 + .58 * (1 - y) ** .5); L = q * AT[nm]['m'][3]; el = up + 1.15 * y ** 2.2 + R.normal(0, .07); w = norm(o + UP * el); b = o * max(.02 * k, r - L * .80) + UP * (y0 + H * (.045 + .93 * y)); c = tint * R.uniform(.84, 1.12); D.sprig(nm, b, w, norm(UP * 1.0 + o * .35), q, .10, .20, (c * .92, c, c * .98), .5, (.42, 1.0))
    for i in range(5): a = i * TAU / 5; D.sprig('s1', (0, y0 + H * .955, 0), norm(V(math.sin(a) * .35, 1, math.cos(a) * .35)), (math.sin(a), 0, math.cos(a)), k * .42, tint=(tint,) * 3)
def dress(H, base, n, hue, r, kind=0, y0=.0, balls=0, sizes=(.05,), kinds=((GLASS, RED), (GLASS, GOLD))):
    """its lights, wound round it, and its baubles"""
    for i in range(n): t = (i + .5) / n; y = 1 - math.sqrt(1 - t * .985); a = y * TAU * (6 + H) + R.normal(0, .02); q = base * (1 - y) ** .92 * .97; D.bulb((math.sin(a) * q, y0 + H * (.055 + .90 * y) + R.normal(0, .012 * H), math.cos(a) * q), hue[i % len(hue)], r, kind if kind != 9 else (0, 2)[i % 2], ph=(i % 4) / 4 if kind == 1 else None)
    for i in range(balls): t = (i + .5) / balls; y = 1 - math.sqrt(1 - t * .97); a = i * 2.39996 + 1; q = base * (1 - y) ** .92 * .93; o = V(math.sin(a), .1, math.cos(a)); s_ = sizes[i % len(sizes)]; kd, c = kinds[i % len(kinds)]; D.ball((math.sin(a) * q, y0 + H * (.05 + .88 * y) - s_, math.cos(a) * q), s_, kd, c, out=o)
def potted(h=1.15, hue=(WARM,), pot=(.30, .30, .32), bow=RED, star=True, n=74, low=1.0):
    """a little live one in a pot"""
    q = low; D.lathe([(.14 * h, 0), (.17 * h, .02), (.20 * h, .24 * h * q), (.215 * h, .245 * h * q), (.215 * h, .27 * h * q), (.185 * h, .27 * h * q), (.0004, .255 * h * q)], 12, pot, PLAIN, (.25, 0)); D.shadow(0, 0, .28 * h, .28 * h, y=.012, dark=.5, soft=.16 * h); y = h * .27 * q; fir(h * 1.07 - y, .36 * h, n, h * 1.02 if h < 2 else h * .62, ('b2', 's1', 's0') if h < 2 else ('b0', 'b1', 'b2'), y, .02 if h < 2 else -.08); dress(h * 1.07 - y, .36 * h, round(34 * h), hue, .0105 if h < 2 else .016, y0=y); bow and D.bow((0, .20 * h * q, .20 * h), .085 * h, (0, 0, 1), bow, 1.0)
    if star: D.star((0, h * 1.09, 0), .065 * h, (0, 0, 1), GOLD, METAL, (.25, .2), .25)
SNOW = (.80, .84, .90)
def torus(r, q, y, col, n=14, seg=6, kind=CLOTH, sq=1.0, gloss=1.0, tilt=0.0): a = np.linspace(0, TAU, n + 1); D.tube(np.stack([np.sin(a) * r, y + np.sin(a) * tilt, np.cos(a) * r * sq], 1), q, seg, col, kind, (1.0, 0), caps=False, gloss=gloss)
def glowman(h=1.0, hat=(.016, .016, .020), scarf=RED, lit=.62, lean=0.0):
    """a light-up snowman, the sort with a bulb inside: h tall or so"""
    k = h / 1.42; d = lambda x, y, z, r, c, **q: (D.R.append((D.R[-1][0], D.to((x * k, y * k, z * k)))), D.blob(r * k, seg=6, col=c, **q), D.R.pop())
    D.lathe([(k * .30, 0), (k * .34, k * .02), (k * .32, k * .05)], 14, (.10, .11, .12), PLAIN, (.3, 0))
    for y, r, ry, g in ((.36, .37, .34, .8), (.84, .27, .26, 1.0), (1.20, .195, .19, 1.15)): D.R.append((D.R[-1][0], D.to((0, y * k, 0)))); D.blob(k * r, k * ry, seg=16, col=SNOW, kind=LIT, gloss=lit * g); D.R.pop()
    for x, y, z, r in ((-.068, 1.25, .172, .026), (.068, 1.25, .172, .026), (0, .94, .250, .026), (0, .80, .268, .026), (0, .47, .352, .030), (0, .30, .366, .030)): d(x, y, z, r, (.012, .012, .014), uv=(.5, 0))
    for i in range(5): a = (i - 2) * .30; d(math.sin(a) * .185, 1.135 - .030 * math.cos(a * 1.5), math.cos(a) * .180, .014, (.012, .012, .014))
    D.tube([(0, k * 1.195, k * .175), (0, k * 1.175, k * .36)], k * .036, 7, (.86, .20, .015), LIT, gloss=lit, k=[1, .2]); D.R.append((D.R[-1][0] @ turn(0, -.06, -.10), D.to((0, k * 1.345, 0))))
    D.lathe([(k * .245, 0), (k * .250, k * .014), (k * .245, k * .028), (k * .160, k * .030), (k * .168, k * .235), (.0004, k * .240)], 14, hat, CLOTH, (.6, 0)); D.lathe([(k * .165, k * .032), (k * .1685, k * .082)], 14, scarf, CLOTH, (.35, 0)); holly(k * .10, (k * .05, k * .075, k * .165)); D.R.pop()
    torus(k * .215, k * .046, k * 1.035, scarf, 14); D.tube([(k * .10, k * 1.02, k * .205), (k * .14, k * .86, k * .285), (k * .15, k * .69, k * .315)], k * .046, 6, scarf, CLOTH, (1, 0), k=[1, 1.1, 1.25])
    for s in (-1, 1): D.tube([(s * k * .24, k * .90, 0), (s * k * .42, k * 1.02, k * .05), (s * k * .54, k * 1.16, k * .06)], k * .016, 5, (.09, .05, .025), k=[1.2, 1, .7]); D.tube([(s * k * .44, k * 1.04, k * .05), (s * k * .55, k * 1.05, k * .10)], k * .012, 4, (.09, .05, .025), k=[1, .6])
    D.shadow(0, 0, k * .42, k * .42, y=.012, dark=.55, soft=.18); D.patch((0, .016, 0), (1, 0, 0), (0, 0, 1), .05, .05, .95 * h, (.60, .72, 1.0, .16), 1)
def santa(h=1.15, lit=.60):
    """Father Christmas, light-up, waving"""
    k = h; red, fur, skin = (.62, .010, .014), (.86, .84, .80), (.72, .36, .24)
    D.R.append((D.R[-1][0], D.to((0, 0, 0)))); D.lathe([(k * .19, 0), (k * .20, k * .015), (k * .19, k * .03)], 14, (.10, .11, .12), PLAIN, (.3, 0)); D.R.pop()
    for s in (-1, 1): D.tube([(s * k * .085, k * .03, k * .02), (s * k * .085, k * .20, 0)], k * .062, 8, (.014, .014, .016), PLAIN, (.55, 0)); D.R.append((D.R[-1][0], D.to((s * k * .085, k * .055, k * .055)))); D.blob(k * .058, k * .040, k * .085, 8, (.014, .014, .016), uv=(.55, 0)); D.R.pop()
    D.lathe([(k * .175, k * .18), (k * .21, k * .22), (k * .235, k * .36), (k * .215, k * .50), (k * .165, k * .62), (k * .10, k * .68)], 16, red, LIT, gloss=lit); torus(k * .185, k * .034, k * .195, fur, 16, 6, LIT, gloss=lit); D.lathe([(k * .232, k * .385), (k * .236, k * .39), (k * .234, k * .425), (k * .229, k * .43)], 16, (.012, .012, .014), PLAIN, (.6, 0)); D.R.append((D.R[-1][0], D.to((0, k * .385, k * .232)))); D.box(k * .075, k * .045, k * .012, GOLD, kind=METAL, uv=(.25, .1), b=.002); D.R.pop()
    D.tube([(0, k * .22, k * .222), (0, k * .36, k * .245), (0, k * .50, k * .222), (0, k * .60, k * .165)], k * .022, 6, fur, LIT, gloss=lit)
    D.R.append((D.R[-1][0], D.to((0, k * .775, 0)))); D.blob(k * .105, k * .115, k * .10, 12, skin, LIT, gloss=lit * .9); D.R.pop()
    D.R.append((D.R[-1][0], D.to((0, k * .705, k * .055)))); D.blob(k * .105, k * .105, k * .075, 12, fur, LIT, gloss=lit); D.R.pop()
    for s in (-1, 1): D.R.append((D.R[-1][0], D.to((s * k * .035, k * .765, k * .108)))); D.blob(k * .042, k * .018, k * .020, 8, fur, LIT, gloss=lit * 1.1); D.R.pop(); D.R.append((D.R[-1][0], D.to((s * k * .036, k * .81, k * .093)))); D.blob(k * .012, seg=6, col=(.012, .012, .014), uv=(.6, 0)); D.R.pop()
    D.R.append((D.R[-1][0], D.to((0, k * .785, k * .112)))); D.blob(k * .021, seg=7, col=(.80, .20, .14), kind=LIT, gloss=lit); D.R.pop()
    torus(k * .104, k * .030, k * .855, fur, 14, 6, LIT, gloss=lit); D.lathe([(k * .100, k * .86), (k * .090, k * .93), (k * .055, k * 1.00), (k * .02, k * 1.035)], 12, red, LIT, gloss=lit); D.tube(smooth([(0, k * 1.01, 0), (k * .05, k * 1.04, 0), (k * .11, k * 1.00, .0), (k * .135, k * .93, k * .01)], 2), k * .032, 6, red, LIT, gloss=lit, k=[1.2, 1.1, 1, .9, .8, .7, .6]); D.R.append((D.R[-1][0], D.to((k * .137, k * .905, k * .01)))); D.blob(k * .034, seg=8, col=fur, kind=LIT, gloss=lit); D.R.pop()
    for s, P in ((-1, [(-.15, .60, 0), (-.25, .50, .06), (-.20, .40, .15)]), (1, [(.15, .60, 0), (.28, .63, .03), (.33, .78, .05)])):
        D.tube([V(*q) * k for q in P], k * .060, 8, red, LIT, gloss=lit, k=[1.1, 1, .9]); q = V(*P[-1]) * k; D.R.append((D.R[-1][0], D.to(q))); D.blob(k * .062, k * .045, seg=8, col=fur, kind=LIT, gloss=lit); D.R.pop(); D.R.append((D.R[-1][0], D.to(q + V(0, .055 * k * s * (1 if s > 0 else .8), .02 * k)))); D.blob(k * .045, seg=8, col=(.012, .10, .04), uv=(.3, 0)); D.R.pop()
    D.shadow(0, 0, k * .24, k * .24, y=.012, dark=.55, soft=.16); D.patch((0, .016, 0), (1, 0, 0), (0, 0, 1), .05, .05, .9 * h, (1.0, .22, .14, .14), 1)
def penguin(h=.62, hat=RED, lit=.55):
    k = h; ink = (.014, .016, .022)
    D.R.append((D.R[-1][0], D.to((0, k * .40, 0)))); D.blob(k * .24, k * .38, k * .22, 12, ink, PLAIN, uv=(.35, 0)); D.R.pop(); D.R.append((D.R[-1][0], D.to((0, k * .36, k * .055)))); D.blob(k * .185, k * .30, k * .185, 12, SNOW, LIT, gloss=lit); D.R.pop()
    D.R.append((D.R[-1][0], D.to((0, k * .80, 0)))); D.blob(k * .165, k * .16, k * .155, 12, ink, PLAIN, uv=(.35, 0)); D.R.pop()
    for s in (-1, 1): D.R.append((D.R[-1][0], D.to((s * k * .058, k * .80, k * .070)))); D.blob(k * .075, k * .085, k * .092, 8, SNOW, LIT, gloss=lit); D.R.pop(); D.R.append((D.R[-1][0], D.to((s * k * .055, k * .83, k * .155)))); D.blob(k * .018, seg=6, col=ink, uv=(.6, 0)); D.R.pop(); D.tube([(s * k * .20, k * .60, 0), (s * k * .30, k * .42, k * .04), (s * k * .31, k * .30, k * .06)], k * .045, 6, ink, PLAIN, (.35, 0), k=[1, 1, .4]); D.R.append((D.R[-1][0], D.to((s * k * .10, k * .03, k * .10)))); D.blob(k * .085, k * .035, k * .12, 7, (.86, .34, .02), LIT, gloss=lit * .8); D.R.pop()
    D.tube([(0, k * .77, k * .13), (0, k * .755, k * .25)], k * .045, 6, (.86, .34, .02), LIT, gloss=lit, k=[1, .15]); torus(k * .165, k * .036, k * .655, hat, 12); D.tube([(k * .08, k * .64, k * .16), (k * .11, k * .50, k * .235)], k * .038, 5, hat, CLOTH, (1, 0)); torus(k * .118, k * .030, k * .905, (.84, .84, .82), 12); D.lathe([(k * .115, k * .91), (k * .085, k * 1.02), (k * .012, k * 1.12)], 10, hat, CLOTH, (1, 0)); D.R.append((D.R[-1][0], D.to((0, k * 1.14, 0)))); D.blob(k * .036, seg=7, col=(.84, .84, .82), kind=CLOTH, uv=(1, 0)); D.R.pop(); D.shadow(0, 0, k * .24, k * .22, y=.012, dark=.5, soft=.10)
def bands(P, r, cols, seg=7, lit=.6, step=.055):
    """a lit tube in stripes"""
    if D.lv == 7: D.at_(1, bands, P, r, cols, seg, lit, step); D.at_(6, bands, P, r, cols, 4, lit, step); return
    P = evenly(smooth(P, 5), step); g = norm(np.gradient(P, axis=0)); u = norm(np.cross(g, (0, 0, 1))); w = np.cross(u, g); a = np.arange(seg + 1) / seg * TAU
    for i in range(len(P) - 1):
        Q, N = [], []
        for e, tw in ((i, 0), (i + 1, 0)):
            for t in a: o = u[e] * math.cos(t) + w[e] * math.sin(t); Q.append(P[e] + o * r + g[e] * step * .40 * math.sin(t)); N.append(o)
        m = seg + 1; D.add(Q, [t for j in range(seg) for t in ((j, j + 1, m + j + 1), (j, m + j + 1, m + j))], LIT, N, (0, 0), cols[i % len(cols)], lit)
def cane(h=.85, r=.028, cols=((.70, .012, .018), (.86, .85, .82)), bow=RED, s=1):
    q = h * .17; bands([(0, 0, 0), (0, h * .4, 0), (0, h - q * 1.05, 0), (s * q * .28, h - q * .30, 0), (s * q, h, 0), (s * q * 1.75, h - q * .32, 0), (s * q * 1.98, h - q * 1.0, 0)], r, cols); bow and D.bow((0, h * .66, r * .9), r * 2.0, (0, 0, 1), bow, 1.1); D.shadow(0, 0, .02, .02, y=.012, dark=.45, soft=.10)
def parcel(w, h, d, col, hue=WARM, rib=GOLD):
    """a light-up present: a see-through box, near enough, of lights on a frame"""
    D.box(w, h, d, col, .5, LIT, b=.01); e = .003
    for x in (0, 1): W, Z = (w * .13, d) if x == 0 else (w, d * .13); D.box(W + (e * 2 if x else 0), h + e, Z + (0 if x else e * 2), rib, kind=CLOTH, uv=(.2, 0), b=.003, skip='b')
    D.bow((0, h + w * .10, 0), w * .30, (0, .4, 1), rib, .5, 1.2, False)
    for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): [D.bulb((((a[0] + (b[0] - a[0]) * t) * w / 2), y, ((a[1] + (b[1] - a[1]) * t) * d / 2)), hue, .010) for t in (0, .33, .66) for y in (.01, h)]
    D.shadow(0, 0, w, d, y=.012, dark=.5, soft=.10)
def letters(word, h, col, x0=0.0, y=0.0, z=0.0, lit=.75, r=.020):
    """a word bent out of glowing tube"""
    E = {'H': [[(0, 0), (0, 1)], [(.62, 0), (.62, 1)], [(0, .5), (.62, .5)]], 'O': [[(.36 + .36 * math.sin(a), .5 - .5 * math.cos(a)) for a in np.linspace(0, TAU, 17)]], 'J': [[(.5, 1), (.5, .25), (.40, .05), (.22, 0), (.05, .08), (0, .25)]], 'Y': [[(0, 1), (.32, .5), (.32, 0)], [(.64, 1), (.32, .5)]], 'N': [[(0, 0), (0, 1), (.62, 0), (.62, 1)]], 'E': [[(.55, 0), (0, 0), (0, 1), (.55, 1)], [(0, .5), (.45, .5)]], 'L': [[(0, 1), (0, 0), (.52, 0)]], '!': [[(.08, 1), (.08, .3)], [(.08, .06), (.08, 0)]]}; W = dict(H=.62, O=.72, J=.5, Y=.64, N=.62, E=.55, L=.52); x = x0
    for i, c in enumerate(word):
        if c == ' ': x += h * .42; continue
        for P in E[c]: D.tube([(x + a * h, y + b * h, z) for a, b in P], r, 6, col[i % len(col)], LIT, gloss=lit)
        x += h * (W.get(c, .2) + .24)
    return x
def lantern2(h=.34):
    """a black tin lantern with a candle in it"""
    k = h / .34; ink = (.016, .016, .018); D.box(.17 * k, .018 * k, .17 * k, ink, .5, METAL, uv=(.45, 0)); D.box(.15 * k, .020 * k, .15 * k, ink, kind=METAL, uv=(.45, 0), y=.225 * k); [D.tube([(sx * .068 * k, .01, sz * .068 * k), (sx * .068 * k, .23 * k, sz * .068 * k)], .006 * k, 4, ink, METAL, (.45, 0), caps=False) for sx in (-1, 1) for sz in (-1, 1)]; D.lathe([(.090 * k, .245 * k), (.030 * k, .305 * k), (.028 * k, .33 * k)], 4, ink, METAL, (.45, 0)); a = np.linspace(0, TAU, 9); D.tube(np.stack([np.sin(a) * .026 * k, .350 * k + np.cos(a) * .026 * k, 0 * a], 1), .004 * k, 4, ink, METAL, caps=False)
    D.R.append((D.R[-1][0], D.to((0, .018 * k, 0)))); D.candle(.034 * k, .11 * k, glass=False); D.R.pop(); D.bulb((0, .11 * k, 0), 0xffa040, .010 * k, 5); D.shadow(0, 0, .16 * k, .16 * k, y=.004, dark=.5, soft=.06)

# ---- a home's own
def there(h): D.lot(h.x, h.z, h.w * .8); return D.at(h.x, 0, h.z, h.ry)
def gutter(h, a=0.0, b=1.0, **k):
    """a string along the gutter at the front, from a to b of the way"""
    x0, x1 = -h.w + .15 + a * (2 * h.w - .3), -h.w + .15 + b * (2 * h.w - .3); n = max(1, round((x1 - x0) / 1.25)); P = np.concatenate([swag((x0 + (x1 - x0) * i / n, h.ey - .06, h.ez), (x0 + (x1 - x0) * (i + 1) / n, h.ey - .06, h.ez), .055, 4)[(1 if i else 0):] for i in range(n)]); D.string(P, **{'per': 5, 'r': .017, 'wire': (.02, .035, .025), 'hang': .03, **k})
def wash(h, col, k=.16, a=-1.0, b=1.0, deep=.95): x0, x1 = h.w * a + .5, h.w * b - .5; D.patch(((x0 + x1) / 2, h.ey - .10, 3.965 + .022), (1, 0, 0), (0, 1, 0), (x1 - x0) / 2, .02, deep, (*[c * 1.0 for c in col], k), 1)
def icicles(h, hue=(COOL, ICE), a=0.0, b=1.0, per=4.2, broken=False):
    """lights hanging in icicles, long and short"""
    x0, x1 = -h.w + .2, h.w - .2; n = round((x1 - x0) * per); W = (.70, .72, .74); D.tube([(x0, h.ey - .05, h.ez), (x1, h.ey - .05, h.ez)], .004, 3, W, caps=False)
    for i in range(n):
        t = i / (n - 1)
        if not a <= t <= b: continue
        L = (.20, .46, .30, .60, .24, .38)[i % 6]; x = x0 + (x1 - x0) * t; D.tube([(x, h.ey - .05, h.ez), (x, h.ey - .05 - L, h.ez)], .0022, 3, W, caps=False); [D.bulb((x + R.normal(0, .004), h.ey - .08 - L * (j + .7) / (m := max(2, round(L / .115))), h.ez + .006), hue[i % len(hue)], .0125, 4 if broken else (2 if i % 3 == 0 else 0)) for j in range(max(2, round(L / .115)))]
def verge(h, **k):
    """up and over the little gable over its door"""
    if not h.porch: return False
    x0, x1, z, y0, y1 = h.porch; q = {'per': 9, 'r': .015, 'hang': .0, **k}; X = np.linspace(x0 + .06, x1 - .06, 13); P = [(x, h.top(x, z - .06) + .028, z + .01) for x in X]
    if min(p[1] for p in P) < y0 - .3: return False
    D.string(P, **q); return True
def roofline(h, a, b, n=26, **k):
    """over the roof from a to b (x, z), lying on the tiles"""
    P = []
    for t in np.linspace(0, 1, n): x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; P.append((x, h.top(x, z) + .035, z))
    D.string(P, **{'per': 5, 'r': .017, 'hang': .0, **k})
def doorwreath(h, R_=.19, hue=(WARM,), bow=RED, balls=(3, (.022, .028, .018), ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD)))):
    y = .65 + 1.50; z = max(h.wall(h.door + dx, y + dy, 4.6) for dx in (-.1, .1) for dy in (-.1, .1))
    with D.at(h.door, y, z + .012): D.wreath(R_, .072, hue, bow, balls, 34)
def doorway(h, hue=(WARM,), r=.075, wrap=None, bows=True, mix=((GLASS, RED), (GLASS, GOLD))):
    """a garland up one side of the front door, over the top and down the other"""
    x, z = h.door, 3.965 + .075; w, y = .60, 2.80; P = smooth([(x - w, .72, z), (x - w, 1.6, z), (x - w * 1.02, y - .16, z), (x - w * .80, y, z), (x, y + .035, z), (x + w * .80, y, z), (x + w * 1.02, y - .16, z), (x + w, 1.6, z), (x + w, .72, z)], 3); D.rope(P, r, 21, back=(0, 0, -1), bulbs=9 if hue else 0, hue=hue or (0,), balls=(2.4, (.028, .035), mix) if mix else None, wrap=wrap, bk=0)
    if bows: [D.bow((x + s * w, y - .06, z + r * 1.1), .12, (0, 0, 1), RED if bows is True else bows, 1.3) for s in (-1, 1)]
def railing(h, hue=(WARM,), r=.062, style='rope', bow=RED, col=GOLD, k=0):
    """along its handrails, whichever it has: 'rope' a garland, 'tinsel', 'lights', or 'cane' (red and white ribbon)"""
    for q in h.rails():
        along = q['x1'] - q['x0'] > q['z1'] - q['z0']; cx, cz = (q['x0'] + q['x1']) / 2, (q['z0'] + q['z1']) / 2; a, b = ((q['x0'], cz), (q['x1'], cz)) if along else ((cx, max(4.05, q['z0'])), (cx, q['z1'])); L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(2, round(L / .22)); T = np.linspace(0, 1, n + 1); y = [max(h.top(a[0] + (b[0] - a[0]) * t + o[0], a[1] + (b[1] - a[1]) * t + o[1], 1.95) for o in ((0, 0), (.02, .02), (-.02, -.02))) for t in T]; P = [(a[0] + (b[0] - a[0]) * t, max(v, .72) + .02, a[1] + (b[1] - a[1]) * t) for t, v in zip(T, y)]
        P = np.array([p for p in P if p[1] > .95]); out = V(0, 0, 1) if along else V(math.copysign(1, cx - h.door), 0, 0)
        if len(P) < 3: continue
        L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); m = max(1, round(L / 1.15)); sag = np.abs(np.sin(np.linspace(0, m * math.pi, len(P)))) * .10; S_ = P + out * .045 - UP * sag[:, None]
        if style == 'rope': D.rope(S_, r, 21, back=-out * .6 - UP * .2, bulbs=7 if hue else 0, hue=hue or (0,), balls=(2, (.024, .030), ((GLASS, RED), (GLASS, GOLD)))); [D.bow(p + out * r * 1.1 + UP * .02, .085, out, bow, 1.2) for p in (S_[0], S_[-1]) if bow]
        elif style == 'tinsel': D.tinsel(evenly(S_, .07), .085, col)
        elif style == 'lights': D.string(S_ - UP * .01, 8, hue, .014, k, hang=.02)
        elif style == 'cane': bands(P + UP * .01, .026, ((.60, .012, .018), (.84, .83, .80)), 5, .25, .10)
def stood(h, x, r, f, z=None, ry=0.0, paving=False, solid=None, name=''):
    """something on the front lawn, somewhere clear near x (paving: on the drive as well; only what's beside the path, so a car can still get in)"""
    q = h.spot(x, r, z, paving)
    if q is None: print('   no room for', name or f, 'at', h.id); return False
    if name == 'cane' and abs(q[0] - x) > .5: h.used.pop(); return False      # (a row of canes stops where the grass does: they don't bunch up)
    if os.environ.get('SAY'): print('     ', h.id, name, round(q[0], 2), round(q[1], 2), 'grass' if h.grass(*q) == 1 else 'PAVING', 'path', round(h.path, 2))
    with D.at(q[0], 0, q[1], ry=ry): f(); solid and D.solid(0, 0, solid[0], solid[1], 0, solid[2])
    return True
def nook(h, x, f, z=4.42, y=None):
    """on its deck or its top step, out of the way of the door"""
    y = h.top(x, z, 2.2) if y is None else y
    if y < .5 or y > .8: return False
    with D.at(x, y + .002, z): f()
    return True
def side(h, d=.70): return [h.door + s * d for s in (-1, 1) if .5 < h.top(h.door + s * d, 4.42, 2.2) < .8]

def white(h):      # tasteful: warm white and greenery, everything matching
    h.LIT or gutter(h, hue=(WARM,)); wash(h, (1.0, .66, .32), .17); verge(h, hue=(WARM,)); doorwreath(h, .20, bow=(.80, .78, .72)); doorway(h, mix=((GLASS, (.80, .78, .72)), (GLASS, GOLD)), bows=(.80, .78, .72)); railing(h, bow=None); [stood(h, h.door + s * 2.0, .30, lambda: potted(1.15, bow=(.80, .78, .72)), 5.4, solid=(.4, .4, 1.2), paving=True, name='pot') for s in (-1, 1)]; [nook(h, x, lambda: lantern2(.34)) for x in side(h)]
def lodge(h):      # red bows, tartan sort of people: thick garlands and candle lanterns
    h.LIT or gutter(h, hue=(WARM, REDL)); doorwreath(h, .22, (WARM,), RED); doorway(h, (WARM,), .085, RED); railing(h, (WARM,), .072); wash(h, (1.0, .60, .28), .13); [nook(h, x, lambda: lantern2(.40)) for x in side(h)]; stood(h, h.door + 2.4, .36, lambda: potted(1.45, (WARM, REDL)), 5.2, solid=(.5, .5, 1.4), paving=True, name='pot'); stood(h, h.door + 4.2, .34, lambda: (glowman(1.15), D.solid(0, 0, .5, .5, 0, 1.1)), 5.8, ry=.2, name='snowman')
def candy(h):      # everything red and white
    h.LIT or gutter(h, hue=(REDL, COOL)); verge(h, hue=(REDL, COOL)); doorwreath(h, .20, (COOL,), RED, (3, (.024, .030), ((GLASS, RED), (GLASS, WHITE)))); railing(h, style='cane'); wash(h, (1.0, .30, .22), .10); w = 1 if h.grass(h.path + 2.0, 6.0) == 1 else -1
    for i in range(4): stood(h, h.path + w * (1.05 + i * .62), .13, lambda: cane(.95, s=w), 6.3, name='cane')
    for i in range(3): stood(h, h.path - w * (1.05 + i * .62), .13, lambda: cane(.95, s=-w), 6.3, paving=i == 0, name='cane')
    stood(h, h.path + w * 3.6, .36, lambda: santa(1.25), 5.7, ry=-.15 * w, solid=(.45, .40, 1.2), name='santa')
def icy(h):      # icicles and blue
    icicles(h); wash(h, (.38, .60, 1.0), .15, deep=1.15); verge(h, hue=(ICE,)); doorwreath(h, .20, (COOL,), (.10, .22, .52), (3, (.024, .030), ((GLASS, SILVER), (GLASS, BLUE)))); railing(h, (COOL, ICE), style='lights'); stood(h, h.door + 2.8, .30, lambda: penguin(.72), 5.8, ry=.25, solid=(.4, .4, .7), name='penguin'); stood(h, h.door + 3.6, .26, lambda: penguin(.55, BLUE), 6.1, ry=-.2, name='penguin'); stood(h, h.door + 3.3, .22, lambda: penguin(.42, GREEN), 5.2, ry=.0, name='penguin'); stood(h, h.door - 2.2, .32, lambda: potted(1.25, (COOL, ICE), bow=(.10, .22, .52)), 5.3, solid=(.45, .45, 1.2), paving=True, name='pot')
def family(h):      # a family of snowmen, one for each of them
    h.LIT or gutter(h, hue=MANY); verge(h, hue=MANY); doorwreath(h, .20, MANY); railing(h, MANY, style='lights'); wash(h, (1.0, .70, .45), .08)
    for i, (dx, s_, c, r) in enumerate(((2.2, 1.45, RED, .42), (3.3, 1.30, GREEN, .40), (4.2, .85, BLUE, .28), (4.9, .62, GOLD, .22))): stood(h, h.door + dx, r, lambda: (glowman(s_, scarf=c), D.solid(0, 0, .42 * s_, .42 * s_, 0, s_)), 5.7, ry=(.2, .05, -.1, -.25)[i], name='snowman')
def modest(h, bow=RED):      # just a wreath and a tree on the step
    doorwreath(h, .19, None, bow); [nook(h, x, lambda: lantern2(.34)) for x in side(h)[:1]]; stood(h, h.door - 1.9, .28, lambda: potted(1.0, bow=bow), 5.2, solid=(.36, .36, 1.0), paving=True, name='pot')
def wild(h):      # everything the shop had
    x0, x1 = -h.w + .3, h.w - .3; h.LIT or gutter(h, hue=C7, kind=1, per=5); zt = .25; n = 6
    for i in range(n): a, b = x0 + 1.2 + (x1 - x0 - 2.4) * i / n, x0 + 1.2 + (x1 - x0 - 2.4) * (i + 1) / n; roofline(h, (a, 3.7), ((a + b) / 2, 1.2), 10, hue=C7, kind=1, per=3.4); roofline(h, ((a + b) / 2, 1.2), (b, 3.7), 10, hue=C7, kind=1, per=3.4)
    icicles(h, (PINK, BLUL, GRNL), per=2.6); verge(h, hue=C7, kind=1, per=12); doorwreath(h, .24, C7); doorway(h, C7, .085, GOLD, GOLD, ((GLASS, RED), (GLITTER, (.02, .10, .5)), (GLASS, GREEN))); railing(h, C7, style='lights', k=1); railing(h, style='tinsel', col=(.78, .04, .05)); wash(h, (1.0, .45, .55), .14)
    xc = h.door + (5.2 if h.door < 0 else -5.2); y = max(h.top(xc + d, 2.6) for d in (-1.6, 0, 1.6))      # HO HO HO, stood up on the roof
    with D.at(xc - 2.0, y - .02, 2.75): letters('HO HO HO', .62, ((.80, .02, .02), (.86, .85, .80)), 0, .22, 0, .9, .030); D.tube([(-.1, .14, 0), (4.25, .14, 0)], .016, 4, (.20, .21, .22), METAL, (.4, 0)); [D.tube([(a, .14, 0), (a, -.42, -.05)], .012, 4, (.20, .21, .22), METAL, (.4, 0)) for a in (.1, 1.4, 2.75, 4.1)]
    w = 1 if h.grass(h.path + 2.0, 6.0) == 1 else -1
    stood(h, h.path + w * 2.0, .38, lambda: santa(1.6), 5.8, ry=-.1 * w, solid=(.55, .5, 1.5), name='santa'); stood(h, h.path + w * 3.2, .36, lambda: glowman(1.3, scarf=(.02, .3, .12)), 5.5, ry=.1, solid=(.55, .55, 1.3), name='snowman'); stood(h, h.path + w * 4.3, .24, lambda: penguin(.6), 5.9, name='penguin'); stood(h, h.path + w * 4.9, .24, lambda: penguin(.5, GREEN), 5.4, ry=.3, name='penguin')
    for i, (c, r_) in enumerate((((.60, .015, .02), GOLD), ((.02, .30, .10), RED), ((.05, .12, .55), SILVER))): stood(h, h.path + w * (2.6 + i * .9), .26, lambda: parcel(.40 - i * .05, .34 - i * .04, .40 - i * .05, c, C7[i], r_), 6.6, ry=.3 * i, name='parcel')
    for i in range(4): i < 2 and stood(h, h.path + w * (1.05 + i * .8), .12, lambda: cane(1.05, s=w), 7.0, name='cane'); stood(h, h.path - w * (1.05 + i * .8), .12, lambda: cane(1.05, s=-w), 6.6, paving=i == 0, name='cane')
def broken(h):      # they did try. Half of it's come down, half the rest flickers, the snowman's lost his puff, and the ladder's still up
    icicles(h, (WARM, COOL), .0, .30, broken=True); gutter(h, .52, 1.0, hue=C7, kind=4); x = -h.w + .15 + .52 * (2 * h.w - .3); D.string(smooth([(x, h.ey - .06, h.ez), (x - .25, h.ey - .55, h.ez + .05), (x - .3, 1.3, h.ez + .22), (x - .45, .14, h.ez + .34), (x - .9, .03, h.ez + .55), (x - 1.35, .03, h.ez + .42), (x - 1.7, .03, h.ez + .75)], 5), 6, C7, .017, 4, hang=0)
    z = h.wall(h.door, 2.1, 4.6) + .012
    with D.at(h.door + .04, 2.02, z, rz=-.42): D.wreath(.19, .066, (WARM,), RED, (2, (.022,), ((GLASS, RED),)), 24)
    lx = h.door - 3.3; r = [(lx + s * .19, y, 4.75 + (1 - y / 3.0) * .80) for y in (0, 3.25) for s in (-1, 1)]; al = (.56, .58, .60); [D.tube([r[s], r[s + 2]], .020, 5, al, METAL, (.45, 0)) for s in (0, 1)]; [D.tube([V(*r[0]) * (1 - t) + V(*r[2]) * t, V(*r[1]) * (1 - t) + V(*r[3]) * t], .013, 5, al, METAL, (.45, 0), caps=False) for t in np.linspace(.07, .95, 11)]; D.solid(lx, 5.40, .42, .30, 0, 1.5); D.tinsel(evenly(smooth([r[2], (lx + .25, 2.4, 5.05), (lx + .1, 1.7, 5.25), (lx + .32, 1.2, 5.35)], 4), .07), .08, GOLD)
    def flop():      # (a blow-up snowman with the air gone out of him)
        for y, a, b, c, ox, rz in ((.10, .46, .13, .40, 0, 0), (.22, .30, .13, .27, .16, -.35), (.24, .20, .12, .18, .44, -.8)):
            with D.at(ox, y, .02, rz=rz): D.blob(a, b, c, 14, (.72, .75, .80), LIT, gloss=.22)
        with D.at(.66, .16, .02, rz=-1.35): D.lathe([(.20, 0), (.205, .012), (.20, .024), (.13, .026), (.125, .17), (.0004, .18)], 12, (.018, .018, .022), CLOTH, (.7, 0))
        D.tube([(.30, .27, .18), (.34, .20, .30), (.22, .03, .42), (.05, .02, .50)], .035, 6, RED, CLOTH, (1, 0)); D.tube([(.52, .30, .14), (.60, .27, .26)], .022, 6, (.86, .20, .015), LIT, gloss=.2, k=[1, .2]); [D.R.append((D.R[-1][0], D.to(q))) or D.blob(.017, seg=6, col=(.012, .012, .014), uv=(.5, 0)) or D.R.pop() for q in ((.46, .345, .12), (.54, .285, .165))]; D.shadow(.1, 0, .8, .6, y=.012, dark=.5, soft=.15); D.bulb((.05, .12, .0), COOL, .02, 4)
    stood(h, h.door + 3.0, .55, flop, 6.4, ry=-.3, name='flop') or stood(h, h.door + 3.0, .42, flop, 6.4, ry=-.3, name='flop'); stood(h, h.door + 5.6, .14, lambda: [D.R.append((D.R[-1][0] @ turn(0, 0, -.5), D.to((0, 0, 0)))), cane(.95), D.R.pop()], 6.6, name='cane'); q = h.rails()
    for i, a in enumerate(q[:1]): P = [((a['x0'] + a['x1']) / 2, h.top((a['x0'] + a['x1']) / 2, z_, 1.95) + .01 - .25 * i_, z_) for i_, z_ in enumerate((4.1, 4.5, 4.9))]; D.tinsel(evenly(smooth(P + [(P[-1][0] + .06, .75, 5.0)], 4), .07), .08, (.78, .04, .05))

# ---------------------------------------------------------------- the big things
def talltree(H=7.2):
    """the park's own tree, on the green: as tall as the clubhouse's roof and a bit over"""
    B = H * .30; D.lathe([(.17, 0), (.15, .5), (.10, H * .5)], 9, (.10, .055, .030), PLAIN, (.05, 0)); D.lathe([(.85, 0), (.92, .02), (.92, .40), (.88, .44), (.80, .44), (.78, .34), (.0004, .34)], 16, pic='t_wood', reps=4, gloss=.15); torus(.925, .03, .10, (.05, .05, .055), 18, 5, METAL); torus(.925, .03, .34, (.05, .05, .055), 18, 5, METAL)
    o, D.lv = D.lv, 3; fir(H - .55, B, 700, 2.35, y0=.55, up=-.20, rough=.05, tiers=9); D.lv = 7; [fir(H - .55, B, 330, 2.6, y0=.55, up=-.12, rough=.05, tiers=9, core=False) for _ in (0,)]; D.lv = o; dress(H - .55, B, 330, (WARM, REDL, WARM, GRNL, WARM, BLUL, WARM, AMB), .026, 9, .55, 96, (.085, .11, .07), ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD), (GLASS, SILVER), (GLASS, (.02, .10, .5)), (GLITTER, RED)))
    a = np.linspace(0, 1, 150); y = 1 - np.sqrt(1 - a * .93); r = B * (1 - y) ** .92 * .99; g = a * 0 + y * TAU * 5.0; D.tinsel(np.stack([np.sin(g) * r, .55 + (H - .55) * (.07 + .88 * y), np.cos(g) * r], 1), .15, GOLD)
    for ry in (0, math.pi / 2): D.R.append((D.R[-1][0] @ turn(ry), D.to((0, H + .22, 0)))); D.star((0, 0, 0), .44, (0, 0, 1), (1.0, .72, .22), LIT, (0, 0), .16); D.R.pop()
    D.bulb((0, H + .22, 0), 0x8f6a30, .05, 5);      # (a soft glow round the star, not so much that you can't see it's a star)
    D.solid(0, 0, 1.7, 1.7, 0, 3.0); D.shadow(0, 0, 2.6, 2.6, y=.012, dark=.55, soft=1.0); D.patch((0, .016, 0), (1, 0, 0), (0, 0, 1), .1, .1, 4.2, (1.0, .60, .26, .20), 1)
    for i, (x, z, w, hh, d, p, c) in enumerate(((1.35, .5, .62, .46, .50, 0, GOLD), (1.05, 1.15, .42, .60, .42, 2, RED), (.30, 1.50, .74, .34, .56, 3, (.8, .79, .76)), (-.62, 1.38, .46, .46, .46, 1, GOLD), (-1.30, .80, .56, .70, .44, 4, GREEN), (-1.50, -.10, .40, .30, .40, 6, GOLD), (1.55, -.35, .44, .38, .44, 5, RED))):
        with D.at(x, .0, z, ry=i * .9): D.present(w, hh, d, p, c, .16); D.shadow(0, 0, w, d, y=.014, dark=.5, soft=.10)
def sleigh():
    """red and gold, a sack in the back, big enough to sit in"""
    red, gold = (.46, .010, .014), GOLD; O = [(-.95, .36), (-1.12, .60), (-1.20, .92), (-1.12, 1.10), (-.92, 1.14), (-.78, 1.00), (-.62, .80), (-.34, .70), (.10, .68), (.44, .72), (.66, .84), (.84, 1.00), (1.02, 1.03), (1.12, .92), (1.06, .78), (.94, .66), (.84, .50), (.66, .37)]; T = smooth(O + [O[0]], 2)[:-1]; n = len(T); C = V(0, .62)
    for s in (-1, 1):
        P = [(x, y, s * .46) for x, y in T] + [(0, .62, s * .47)]; D.add(P, [(i, (i + 1) % n, n) for i in range(n)] if 0 else tris(T), PLAIN, (0, 0, s), (.75, 0), red, .5, two=True); D.tube([(x, y, s * .465) for x, y in np.vstack([T, T[:1]])], .024, 6, gold, METAL, (.22, .08), caps=False); swirl(s * .485)
        D.tube(smooth([(-1.15, .055, s * .42), (-.6, .035, s * .42), (.5, .035, s * .42), (1.15, .06, s * .42), (1.46, .22, s * .42), (1.50, .44, s * .42), (1.34, .52, s * .42), (1.25, .42, s * .42)], 3), .028, 7, gold, METAL, (.22, .08)); [D.tube([(x, .05, s * .42), (x * .92, .38, s * .43)], .020, 6, gold, METAL, (.22, .08)) for x in (-.75, 0, .72)]
    E = np.vstack([T, T[:1]]); L = [E[i] for i in range(len(E))]; k = [i for i in range(n + 1)]
    lo = [q for q in T if 1]; path = smooth([O[4], O[3], O[2], O[1], O[0], O[17], O[16], O[15], O[14], O[13], O[12]], 2); D.sheet(lambda u, v: V(*path[min(len(path) - 1, round(u * (len(path) - 1)))], (v - .5) * .92), len(path) - 1, 1, None, red, PLAIN, (.7, 0), gloss=.5)      # (its floor and its two ends)
    with D.at(-.36, .56, 0): puff(.24, .09, .42, .5, 16, (.030, .16, .065)); D.box(.50, .20, .84, (.16, .08, .04), .1, y=-.20, b=.01)
    with D.at(-.74, .80, 0, rz=.30): puff(.08, .24, .42, .5, 16, (.030, .16, .065))
    with D.at(.34, .42, .04, ry=.4, k=1.25): sack()
    for x, z, ry, w, hh, d, p, c in ((.74, -.20, .3, .30, .26, .28, 2, RED), (.72, .22, -.2, .26, .34, .24, 0, GOLD), (.10, -.28, .2, .24, .40, .22, 4, GOLD)):
        with D.at(x, .44, z, ry=ry): D.present(w, hh, d, p, c, .08)
    for s in (-1, 1): D.string([(x, y + .03, s * .485) for x, y in T[2:n - 3]], 9, (WARM,), .015, 0, hang=0); D.string([(x, .10, s * .455) for x in np.linspace(-1.1, 1.1, 8)], 7, (REDL, WARM), .014, 0, hang=0)
    D.solid(0, 0, 2.5, 1.0, 0, 1.0); D.shadow(0, 0, 2.2, .8, y=.012, dark=.6, soft=.25); D.patch((0, .016, 0), (1, 0, 0), (0, 0, 1), .8, .1, 1.3, (1.0, .55, .24, .18), 1)
def tris(T):
    """a flat shape cut up (ears off it, one at a time)"""
    I = list(range(len(T))); o = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); sg = math.copysign(1, sum(T[i - 1][0] * T[i][1] - T[i][0] * T[i - 1][1] for i in range(len(T))))
    while len(I) > 3:
        for j in range(len(I)):
            a, b, c = I[j - 1], I[j], I[(j + 1) % len(I)]; A, B, C = T[a], T[b], T[c]
            if cr(A, B, C) * sg <= 1e-9 or any(cr(A, B, T[q]) * sg >= 0 and cr(B, C, T[q]) * sg >= 0 and cr(C, A, T[q]) * sg >= 0 for q in I if q not in (a, b, c)): continue
            o.append((a, b, c)); I.pop(j); break
        else: break
    return o + [tuple(I)]
def swirl(z):
    for x, y, r, s in ((-.62, .58, .13, 1), (.52, .56, .11, -1)): a = np.linspace(0, 2.6 * math.pi, 18); q = r * (1 - a / a[-1] * .78); D.tube(np.stack([x + s * np.cos(a) * q, y + np.sin(a) * q, 0 * a + z], 1), .011, 4, GOLD, METAL, (.22, .08), caps=False)
def stophere():
    D.tube([(0, 0, 0), (0, 1.52, 0)], .030, 8, pic='t_stripes', m=.10, gloss=.5)
    with D.at(0, .92, .034): D.box(.40, .645, .022, (.80, .78, .74), .2, b=.004); D.quad((-.19, .01, .0125), (.19, .01, .0125), (.19, .635, .0125), (-.19, .635, .0125), 'stophere', gloss=.25); D.quad((.19, .01, -.0125 - .047), (-.19, .01, -.0125 - .047), (-.19, .635, -.0125 - .047), (.19, .635, -.0125 - .047), 'stophere', gloss=.25)
    with D.at(0, 1.575, 0): D.blob(.055, seg=10, col=(.84, .83, .80), kind=CLOTH, uv=(1, 0))
    D.string([(-.20, .92, .055), (-.20, 1.575, .055), (.20, 1.575, .055), (.20, .92, .055), (-.20, .92, .055)], 12, (REDL, WARM), .011, 1, hang=0); D.bow((0, .84, .04), .085, (0, 0, 1), RED, 1.2); D.solid(0, 0, .40, .12, 0, 1.6); D.shadow(0, 0, .06, .06, y=.012, dark=.5, soft=.10); D.patch((0, .016, .2), (1, 0, 0), (0, 0, 1), .05, .05, .8, (1.0, .5, .25, .10), 1)
def postbox():
    """a pillar box, all dressed up, with one of those knitted hats on that somebody's nan makes"""
    red = (.44, .008, .012); D.lathe([(.235, 0), (.235, .13), (.215, .15), (.205, .17)], 20, (.012, .012, .014), PLAIN, (.55, 0)); D.lathe([(.205, .17), (.205, 1.24), (.225, 1.26), (.235, 1.29), (.235, 1.34), (.215, 1.36), (.20, 1.41), (.13, 1.455), (.0004, 1.47)], 20, red, PLAIN, (.75, 0)); D.box(.20, .030, .03, (.006, .006, .008), y=1.115, b=.003) if 0 else None
    with D.at(0, 1.10, .200): D.box(.22, .062, .016, red, .7, b=.004); D.box(.17, .020, .019, (.004, .004, .005), .1, y=.024, b=.001)
    with D.at(0, .70, .197): D.box(.21, .131, .012, (.8, .79, .76), .3, b=.002); D.quad((-.10, .003, .0065), (.10, .003, .0065), (.10, .128, .0065), (-.10, .128, .0065), 'postbox', gloss=.3)
    a = np.linspace(-.9, .9, 7); D.tube([(math.sin(t) * .206, .58, math.cos(t) * .206) for t in a], .005, 4, (.30, .006, .008), caps=False)
    D.lathe([(.243, 1.25), (.250, 1.26), (.250, 1.34), (.238, 1.395), (.16, 1.475), (.0004, 1.50)], 20, (.80, .81, .82), CLOTH, (1, 0), wob=lambda j, k: .004 * (k % 2)); torus(.248, .026, 1.255, (.012, .20, .07), 20, 6)      # (the hat: snow, a green edge, and what stands on it)
    [(D.R.append((D.R[-1][0], D.to((math.sin(t) * .262, 1.245, math.cos(t) * .262)))), D.blob(.022, seg=6, col=((.60, .015, .02), (.82, .50, .06), (.80, .80, .78))[i % 3], kind=CLOTH, uv=(1, 0)), D.R.pop()) for i, t in enumerate(np.arange(16) / 16 * TAU)]
    with D.at(-.085, 1.475, .03): snowman(.17)
    with D.at(.090, 1.468, .045, ry=.3): D.lathe([(.078, 0), (.045, .09), (.060, .09), (.030, .17), (.040, .17), (.0004, .25)], 10, (.012, .16, .05), CLOTH, (1, 0)); D.star((0, .265, 0), .026, (0, 0, 1), GOLD, METAL, (.25, .1), .2)
    with D.at(.02, 1.485, -.08): D.blob(.055, .045, .055, 10, (.24, .12, .06), CLOTH, (1, 0)); D.blob(.046, .040, .0585, 9, (.70, .10, .02), CLOTH, (1, 0))
    with D.at(0, .92, .225): D.wreath(.115, .048, (WARM,), RED, (3, (.014, .018), ((GLASS, RED), (GLASS, GOLD))), 44)
    D.solid(0, 0, .46, .46, 0, 1.5); D.shadow(0, 0, .30, .30, y=.012, dark=.6, soft=.16)
def bin_():
    """a bin that's a snowman: feed him"""
    W = (.78, .80, .82); D.lathe([(.24, 0), (.27, .02), (.295, .30), (.29, .60), (.25, .82), (.215, .86)], 20, W, PLAIN, (.35, 0)); D.lathe([(.215, .86), (.25, .92), (.262, 1.06), (.235, 1.20), (.17, 1.28), (.0004, 1.30)], 20, W, PLAIN, (.35, 0)); a = [(math.sin(t) * .264, y, math.cos(t) * .264) for t in (-.62, 0, .62) for y in (.94, 1.22)]
    P, N, U, T = [], [], [], []
    for i, t in enumerate(np.linspace(-.62, .62, 7)):
        for j, (y, r) in enumerate(((.895, .242), (.98, .262), (1.07, .265), (1.17, .247))): P.append((math.sin(t) * r, y, math.cos(t) * r)); N.append((math.sin(t), .1, math.cos(t))); U.append((i / 6, 1 - (y - .895) / .275))
        if i: T += [t_ for j in range(3) for o in [(i - 1) * 4 + j] for t_ in ((o, o + 1, o + 5), (o, o + 5, o + 4))]
    D.add(P, T, ART, N, D.uv('snowface', *np.array(U).T), (1, 1, 1), .35); D.tube([(0, 1.045, .262), (0, 1.03, .42)], .026, 7, (.80, .19, .015), PLAIN, (.4, 0), k=[1, .2]); torus(.232, .044, .865, RED, 18, 7); D.tube([(.12, .85, .22), (.17, .68, .275), (.18, .50, .30)], .046, 6, RED, CLOTH, (1, 0), k=[1, 1.1, 1.25])
    with D.at(0, .60, .283): D.box(.24, .105, .02, (.006, .006, .007), .1, b=.004); D.R.append((D.R[-1][0], D.to((0, -.118, .012)))); D.box(.25, .092, .010, (.5, .02, .03), .3, b=.002); D.quad((-.12, .002, .0055), (.12, .002, .0055), (.12, .090, .0055), (-.12, .090, .0055), 'feedme', gloss=.3); D.R.pop()
    with D.at(0, 1.27, 0, rz=-.08): D.lathe([(.30, 0), (.305, .018), (.30, .034), (.20, .038), (.208, .28), (.0004, .29)], 18, (.016, .016, .02), PLAIN, (.45, 0)); D.lathe([(.204, .04), (.207, .10)], 18, RED, CLOTH, (.4, 0)); holly(.12, (.06, .09, .20))
    D.solid(0, 0, .56, .56, 0, 1.5); D.shadow(0, 0, .42, .42, y=.012, dark=.6, soft=.16)
def bale(w=.95, h=.38, d=.46): D.box(w, h, d, pic='t_straw', gloss=.05, b=.03); [D.box(.012, h + .006, d + .006, (.30, .20, .05), .1, y=-.001, b=.002) for _ in (0,)]; D.shadow(0, 0, w, d, y=.012, dark=.55, soft=.12)
def crib():
    """the stable by the clubhouse's door: the shelf's one inside, a good deal bigger"""
    with D.at(0, .0, 0, k=3.9): nativity(0, 0, .010, shelf=False)
    for x, z, ry in ((-1.62, -.30, .25), (1.62, -.30, -.25)):
        with D.at(x, 0, z, ry=ry): bale(); D.R.append((D.R[-1][0], D.to((0, .38, 0)))); D.R.append((D.R[-1][0], D.to((-.16, 0, .02)))); lantern2(.36); D.R.pop(); D.R.pop()
    D.solid(0, -.08, 2.1, .9, 0, 1.4); D.solid(-1.62, -.30, .95, .46, .25, .4); D.solid(1.62, -.30, .95, .46, -.25, .4); D.shadow(0, -.2, 1.9, .8, y=.012, dark=.5, soft=.25); D.patch((0, .02, .3), (1, 0, 0), (0, 0, 1), .6, .1, 1.1, (1.0, .62, .28, .22), 1)
def lamppost(L, i=0):
    """a garland round a street lantern's post, and a bow"""
    x, z, ry, y = (*L, 0, 0)[:4]; D.lot(x, z, 1)
    with D.at(x, y, z, ry=ry): t = np.linspace(0, 1, 26); a = t * TAU * 3.2; D.rope(np.stack([np.sin(a) * .085, 1.05 + t * 2.15, np.cos(a) * .085], 1), .066, 24, bulbs=7, hue=(WARM,) if i % 2 else MANY, balls=(1.4, (.030,), ((GLASS, RED), (GLASS, GOLD)))); [D.bow((0, 3.12, s * .13), .17, (0, 0, s), RED, 1.5) for s in (-1, 1)]
def between(a, b, y, sag=.12, n=None):      # (from one pier to the next, in swags)
    a, b = V(a[0], y, a[1]), V(b[0], y, b[1]); L = np.linalg.norm(b - a); n = n or max(1, round(L / 1.6)); return np.concatenate([swag(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, sag, 7)[(1 if i else 0):] for i in range(n)])

# ---------------------------------------------------------------- who has what
STYLE = {2256: white, 2262: lodge, 2249: candy, 2287: family, 2280: icy, 2242: modest, 2299: broken, 2268: wild, 2305: icy, 2311: lodge, 2274: candy,      # Nan's own road
         2553: family, 2559: icy, 2565: wild, 2605: white, 2611: lodge, 2617: candy, 2623: modest, 2629: white,      # on the way to the clubhouse
         2529: white, 2523: icy, 2517: lodge, 2535: candy, 2541: modest, 2547: family,      # by the pool, and over the green
         2229: wild, 2223: white, 2217: candy, 2211: lodge, 2205: icy}      # the road behind
def homes(*L):
    for id in L:
        n, b = sum(len(q['t']) for q in D.B), len(D.bulbs); h = Home(id); D.n = id
        with there(h): STYLE[id](h)
        print(f"  {id} {STYLE[id].__name__} {h.d['id']}: {sum(len(q['t']) for q in D.B) - n} triangles, {len(D.bulbs) - b} lights")
def lamps(x0, x1, z0, z1): [lamppost(q, i) for i, q in enumerate(LAMPS) if x0 < q[0] < x1 and z0 < q[1] < z1]
RY = -.187; CW = lambda x, z: tuple((V(x, 0, z) @ turn(RY).T + V(-269.46, 0, 72.61))[[0, 2]])      # (the clubhouse's own metres: levels/clubspec.js)
def by_nans(): homes(2305, 2299, 2287, 2280, 2256, 2249, 2262, 2268)
def by_nans_w(): homes(2311, 2274); lamps(-110, -90, 0, 30)
def by_nans_e(): homes(2242)
def the_way():
    homes(2553, 2559, 2565, 2605, 2611, 2617, 2623, 2629); lamps(-205, -120, -25, 0)
    D.lot(-186, -6, 8)
    with D.at(-184.6, 0, -4.4, ry=2.60): sleigh()
    with D.at(-181.6, 0, -7.0, ry=2.95): stophere()
    for x, z, ry, s, c in ((-187.9, -4.3, 2.75, 1.55, RED), (-189.2, -2.9, 2.55, 1.15, GREEN), (-190.2, -4.5, 2.95, .85, BLUE)):
        with D.at(x, 0, z, ry=ry): glowman(s, scarf=c); D.solid(0, 0, .42 * s, .42 * s, 0, s)
    for i in range(6):
        with D.at(-193.4 + i * 2.62, 0, -9.05 + i * .53 + (.35 if i in (0, 5) else 0), ry=2.95): cane(1.25, .036, s=1 if i % 2 else -1)
    with D.at(-179.0, 0, -2.6, ry=.3): potted(2.9, (WARM, REDL, WARM, GRNL), (.20, .035, .03), n=230, low=.42); D.solid(0, 0, .9, .9, 0, 2.2)
def the_green(): homes(2535, 2541, 2547)
def poolside(): homes(2529, 2523, 2517)
def the_back(): homes(2229, 2223, 2217, 2211, 2205); lamps(-60, 45, 40, 60)
def clubhouse():
    D.lot(-233.5, 113, 3)
    with D.at(-233.5, 0, 113.0, ry=.2): talltree()
    for x, z, ry, s, c in ((-229.6, 112.4, -.2, 1.5, RED), (-228.6, 114.2, -.5, 1.05, GREEN)):
        with D.at(x, 0, z, ry=ry): glowman(s, scarf=c); D.solid(0, 0, .42 * s, .42 * s, 0, s)
    D.lot(-240, 111, 4)
    for i in range(6):
        with D.at(-239.0 - i * .30, 0, 106.4 + i * 1.9, ry=RY + math.pi / 2): cane(1.25, .036, s=1 if i % 2 else -1)
    # by the clubhouse's front doors, in its own metres (its doors at 14, 1.8, the picnic tables either side): the crib over against the railings, looking at them; the post box and the bin at the ends of the porch's two little walls
    p, t, _ = BUILT['clubhouse']['near']; b = BVHTree.FromPolygons(p.tolist(), t.tolist()); top = lambda x, z: (b.ray_cast(Vector((float(x), 9, float(z))), Vector((0, -1, 0)))[0] or (0, 0, 0))[1]; front = lambda y, z: b.ray_cast(Vector((22, y, z)), Vector((-1, 0, 0)))[0] or V(14, y, z)
    xz = CW(15.5, 1.8); D.lot(*xz, 3)
    with D.at(-269.46, 0, 72.61, ry=RY):
        for x, z, f in ((16.62, 3.36, postbox), (16.62, .16, bin_)):
            with D.at(x, 0, z, ry=math.pi / 2): f()
        for z in (.18, 3.42):
            with D.at(14.72, 0, z): potted(1.45, (WARM,), (.05, .05, .055), n=96); D.solid(0, 0, .5, .5, 0, 1.3)
        Z = np.linspace(-1.05, 4.65, 25); X = max(front(3.0, 1.8 + s * .55)[0] for s in (-1, 1)); edge = max(float(x) for x in np.arange(13.5, 17.5, .05) if top(x, 1.2) > 2.6 and top(x, 2.4) > 2.6); y = [top(edge - .10, z) for z in Z]; P = [V(edge + .05, v - .06, z) for z, v in zip(Z, y) if v > 2.2]; print('   porch: front', round(float(X), 2), 'edge', round(edge, 2), 'tops', np.round(y, 2))
        P = np.array(P); D.rope(P, .085, 20, back=(-1, 0, 0), bulbs=9, hue=(WARM,), balls=(2.2, (.035, .045), ((GLASS, RED), (GLASS, GOLD)))); D.bow(P[len(P) // 2] + V(.12, -.10, 0), .26, (1, 0, 0), RED, 1.5); [D.bow(q + V(.12, 0, 0), .17, (1, 0, 0), RED, 1.4) for q in (P[0], P[-1])]
        with D.at(X + .02, 2.98, 1.8, ry=math.pi / 2): D.wreath(.34, .105, (WARM,), RED, (4, (.035, .045, .028), ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD))), 44)
    xz = CW(21.55, 4.35); D.lot(*xz, 2.5)
    with D.at(*xz[:1], 0, xz[1], ry=RY - math.pi / 2): crib()
    T = [b for b in BUILD['terrace']['solids'] + BUILD['pool']['solids'] if b['w'] in (.49, .46) and b['y1'] > 2]; row = lambda *q: [min(T, key=lambda t: math.hypot(t['x'] - a, t['z'] - b)) for a, b in q]
    P = row((-250.5, 95.1), (-249.4, 89.3), (-248.3, 83.6), (-247.5, 79.3), (-247.0, 76.75), (-246.1, 71.9), (-245.3, 67.4), (-244.0, 60.6))
    Q = row((-244.9, 98.5), (-243.1, 100.45), (-237.4, 101.5), (-231.8, 102.5), (-226.2, 103.5), (-220.5, 104.5), (-214.0, 105.6))
    for i, (a, b) in enumerate(zip(P, P[1:])):      # the railings between the terrace and the pool: tinsel and lights all along the top, and a wreath on every pier
        D.lot((a['x'] + b['x']) / 2, (a['z'] + b['z']) / 2, 2.5)
        for s in (1, -1):
            if i == 2 and s > 0: continue      # (there's a notice on that one)
            with D.at(a['x'], 1.72, a['z'], ry=RY - s * math.pi / 2): D.R.append((D.R[-1][0], D.to((0, 0, .255)))); D.wreath(.165, .062, (WARM,), RED, (2.4, (.020, .026), ((GLASS, RED), (GLASS, GOLD))), 30) if s > 0 else D.bow((0, .1, 0), .15, (0, 0, 1), RED, 1.4); D.R.pop()
        if i == 3: continue      # (the way through)
        d = norm(V(b['x'] - a['x'], 0, b['z'] - a['z'])); p, q = V(a['x'], 0, a['z']) + d * .27, V(b['x'], 0, b['z']) - d * .27; W = between((p[0], p[2]), (q[0], q[2]), 1.50, .13); D.tinsel(evenly(W, .075), .10, (GOLD, (.78, .04, .05), SILVER)[i % 3]); D.string(W + UP * .06, 5, MANY, .015, 0, hang=.02)
    for i, (a, b) in enumerate(zip(Q, Q[1:])): D.lot((a['x'] + b['x']) / 2, (a['z'] + b['z']) / 2, 2.5); d = norm(V(b['x'] - a['x'], 0, b['z'] - a['z'])); p, q = V(a['x'], 0, a['z']) + d * .25, V(b['x'], 0, b['z']) - d * .25; W = between((p[0], p[2]), (q[0], q[2]), 1.50, .13); D.tinsel(evenly(W, .10), .10, (SILVER, GOLD, (.02, .16, .6))[i % 3]); D.string(W + UP * .06, 3.4, MANY, .015, 0, hang=.02)
PLACES = dict(road=by_nans, roadw=by_nans_w, roade=by_nans_e, way=the_way, green=the_green, pool=poolside, back=the_back, club=clubhouse)

# ---------------------------------------------------------------- the light on it all, and the file
def around(box):
    """every home and building near by, for what's in the way of the sun"""
    P, T, o = [], [], 0
    for id, g in G['homes'].items():
        if box[0] - 30 < g['x'] < box[1] + 30 and box[2] - 30 < g['z'] < box[3] + 30: p, t, _ = SHAPE[g['d']]['mid']; P.append(world(p, g['x'], g['z'], g['ry'])); T.append(t + o); o += len(p)
    for k, b in BUILD.items():
        if k in ('clubhouse', 'terrace', 'pool', 'annexe') and box[0] - 30 < b['x'] < box[1] + 30 and box[2] - 30 < b['z'] < box[3] + 30: p, t, _ = BUILT[k]['near']; P.append(world(p, b['x'], b['z'], b['ry'])); T.append(t + o); o += len(p)
    return np.concatenate(P), np.concatenate(T)
def near(P, N):
    M = D.all(); K = M['k']; out = np.zeros((len(P), 3)); soft = np.isin(K, (LEAF, TINSEL)); ball = np.isin(K, BALLS); face = np.maximum(N @ SUN, 0); face = np.where(soft, .30 + .55 * np.abs(N @ SUN), np.where(ball, .6, face)); vis = np.ones(len(P))
    for i in np.nonzero(face > .01)[0]: p = P[i] + N[i] * .03 * (not ball[i]) + SUN * (.12 if soft[i] or ball[i] else .03); q = SHADE.ray_cast(Vector(p), Vector(SUN), 60); vis[i] = q[0] is None
    up = np.where(ball, .75, .5 + .5 * N[:, 1]); up = np.where(soft, .35 + .55 * np.abs(N[:, 1]), up); out[:, 0] = face * vis; out[:, 1] = up * .92; out[:, 2] = 1 - up; return out
LIST = []
for name, f in PLACES.items():
    if ONLY and name not in ONLY: continue
    D = club.D = Round(art.REG, 31 + len(name)); R = club.R = D.r; print(name); f(); D.B.sort(key=lambda b: (b['h'], (1, 3, 7, 6).index(b['lv']))); a = D.all()['p']; box = (a[:, 0].min(), a[:, 0].max(), a[:, 2].min(), a[:, 2].max()); Ap, At = around(box); Q, T, o = [Ap], [At], len(Ap)
    for b in D.B:
        if b['lv'] == 6 or b['k'][0] in (TINSEL, *BALLS) or len(b['p']) < 5 or (b['k'][0] == LEAF and R.random() > .45): continue
        Q.append(b['p']); T.append(b['t'] + o); o += len(b['p'])
    SHADE = BVHTree.FromPolygons(np.concatenate(Q).tolist(), np.concatenate(T).tolist()); c = V((box[0] + box[1]) / 2, 0, (box[2] + box[3]) / 2); L, g = bake(D, near, (Ap, At), rays=14, reach=.45, bright=.0030)
    # (written down from the middle of the place, so the numbers stay fine ones)
    for b in D.B: b['p'] = b['p'] - c
    D.bulbs = [(q[0] - c[0], q[1], q[2] - c[2], *q[3:]) for q in D.bulbs]; D.marks = [(k, p - c, *r) for k, p, *r in D.marks]
    T = np.zeros((len(D.items), 4), int)
    for b in D.B: T[b['h'], (1, 3, 7, 6).index(b['lv'])] += len(b['t']) * 3
    E = np.r_[0, np.cumsum(T.ravel())]; lots = [[round(float(x - c[0]), 1), round(float(z - c[2]), 1), round(r, 1), *[int(E[i * 4 + j]) for j in range(5)]] for i, (x, z, r) in enumerate(D.items)]; print('triangles right by them / across the road / down the street', [int(T[:, m].sum() / 3) for m in ([0, 1, 2], [1, 2, 3], [2, 3])])
    save(f'{OUT}/deck_{name}.tex', D, L, g, [('all', lambda b: True)], dict(lots=lots, at=[round(float(c[0]), 3), round(float(c[2]), 3)]))
prints(OUT)
L = []
for name in PLACES:
    f = f'{OUT}/deck_{name}.tex'
    if os.path.exists(f): d = gzip.open(f).read(); n = struct.unpack('<I', d[:4])[0]; j = json.loads(d[4:4 + n]); b = j['parts'][0]['box']; L.append([name, j['at'][0], j['at'][1], round(b[3] / 2, 1), round(b[5] / 2, 1)])
js = f'{ROOT}/js/xmas/park_deck.js'; t = open(js).read(); open(js, 'w').write(re.sub(r'(/\*<places>\*/).*?(/\*</places>\*/)', lambda m: m[1] + 'const PLACES = ' + json.dumps(L) + ';' + m[2], t, flags=re.S))
