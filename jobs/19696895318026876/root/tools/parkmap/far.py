# THE FAR VIEW: the whole of Sandy Bay and the land beyond it, plainly drawn, for everything past the squares that are in (park.js draws it with one drawing):
#   far.bin  gzip of: u32 how long its list is; the list (JSON); then x, y, z (int16: 5 cm, 1 cm, 5 cm), normal (int8 x 3), layer and shade (u8 x 2), the triangles (u32)
#   the list: { v, i, cells: { "i,j": [first, how many] } (left out while that square's in), out: [first, how many] (always there), homes, trees, cars }
import json, math, gzip, struct, random
from land import LOOK
import numpy as np
import mapbox_earcut as earcut
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import STRtree, prepare, affinity, make_valid
from lay import polys

class Far:
    def __init__(s, lay): s.lay = lay; s.v = []; s.i = []; s.key = {}
    def vert(s, x, y, z, n, l, c):
        k = (round(x * 20), round(y * 100), round(z * 20), round(n[0] * 100), round(n[1] * 100), round(n[2] * 100), l, int(max(0, min(255, c * 128)))); j = s.key.get(k)
        if j is None: j = s.key[k] = len(s.v); s.v.append(k)
        return j
    def tri(s, *P):      # P: points, seen from the side their normal's on
        (p, q, r), n, l, c = P; f = np.cross(np.subtract(q, p), np.subtract(r, p)) @ np.array(n); c = c if isinstance(c, (list, tuple)) else (c, c, c); V = [s.vert(*a, n, l, k) for a, k in zip((p, q, r), c)]
        if len(set(V)) == 3: s.i += V if f >= 0 else [V[0], V[2], V[1]]
    def quad(s, P, n, l, c): c = c if isinstance(c, (list, tuple)) else (c,) * 4; s.tri((P[0], P[1], P[2]), n, l, c[:3]); s.tri((P[0], P[2], P[3]), n, l, (c[0], c[2], c[3]))
    def flat(s, g, name, tint, y, height=None, face=None):
        l = s.lay(name)[0]
        for p in (g if isinstance(g, list) else polys(g)):
            if p.area < (0.05 if face else 0.6): continue
            rings = [np.array(r.coords)[:-1] for r in (p.exterior, *p.interiors)]; V = np.concatenate(rings).astype(np.float64); T = earcut.triangulate_float64(V, np.cumsum([len(r) for r in rings]).astype(np.uint32)); h = height(V[:, 0], V[:, 1]) + y if height else np.full(len(V), y); N = face(V[:, 0], V[:, 1]) if face else None; J = [s.vert(V[k, 0], h[k], V[k, 1], N[k] if face else (0, 1, 0), l, tint) for k in range(len(V))]
            for a, b, d in T.reshape(-1, 3):
                f = (V[b] - V[a])[0] * (V[d] - V[a])[1] - (V[b] - V[a])[1] * (V[d] - V[a])[0]
                if len({J[a], J[b], J[d]}) == 3: s.i += [J[a], J[d], J[b]] if f > 0 else [J[a], J[b], J[d]]
    def box(s, x, z, ry, w, d, y0, y1, name, tint, top, tt, foot=0.75):
        c, k = math.cos(ry), math.sin(ry); l = s.lay(name)[0]; P = lambda a, b, y: (x + a * c + b * k, y, z - a * k + b * c); a, b = w / 2, d / 2
        for (p, q, n) in (((-a, b), (a, b), (k, 0, c)), ((a, -b), (-a, -b), (-k, 0, -c)), ((a, b), (a, -b), (c, 0, -k)), ((-a, -b), (-a, b), (-c, 0, k))): s.quad([P(*p, y0), P(*q, y0), P(*q, y1), P(*p, y1)], n, l, (tint * foot, tint * foot, tint, tint))
        s.quad([P(-a, b, y1), P(a, b, y1), P(a, -b, y1), P(-a, -b, y1)], (0, 1, 0), s.lay(top)[0], tt)
    def roof(s, x, z, ry, w, d, h, top, name, tint=1.0, gable=None, gt=1.0):      # (its ridge along d)
        c, k = math.cos(ry), math.sin(ry); P = lambda a, b, y: (x + a * c + b * k, y, z - a * k + b * c); l = s.lay(name)[0]; a, b = w / 2, d / 2; q = math.hypot(a, top - h); ny, nr = a / q, (top - h) / q
        for g in (1, -1): s.quad([P(g * a, b, h), P(g * a, -b, h), P(0, -b, top), P(0, b, top)], (g * nr * c, ny, -g * nr * k), l, tint)
        if gable:
            for g in (1, -1): s.tri((P(-a, g * b * 0.98, h), P(a, g * b * 0.98, h), P(0, g * b * 0.98, top)), (g * k, 0, g * c), s.lay(gable)[0], gt)

def townhouse(F, x, z, ry, r, row):      # two storeys, seen from a way off: brick or render, a tiled roof, windows and a door on each long side, a chimney
    w, d, h, t = r.uniform(7.5, 11), r.uniform(6.8, 8), r.uniform(4.9, 5.3), r.uniform(2.3, 3.0); body, bt = r.choice((('brick', 0.55), ('c:8f6a58', 1), ('c:7f5e50', 1), ('c:a58a74', 1), ('render', 0.95), ('render', 0.85), ('c:d9cfb8', 1))); rf = r.choice(('c:5b3d33', 'c:6b4438', 'c:4a4b4e', 'c:55423b')); c, k = math.cos(ry), math.sin(ry)
    F.box(x, z, ry, w, d, 0, h, body, bt, body, bt, 0.85); F.roof(x, z, ry + math.pi / 2, d + 0.7, w + 0.4, h - 0.12, h + t, rf, r.uniform(0.9, 1.1), body, bt); row > 2 or F.box(x + (w * 0.32) * c, z - (w * 0.32) * k, ry, 0.9, 0.55, h + t * 0.4, h + t + 0.9, 'c:7a4a3a', 1, 'c:3a3432', 1, 1)
    for g in ((1, -1) if row < 2 else ()):
        n = (g * k, 0, g * c); P = lambda a, y: (x + a * c + g * (d / 2 + 0.04) * k, y, z - a * k + g * (d / 2 + 0.04) * c)
        def pane(a, y, W, H, nm, tt): F.quad([P(a - W / 2, y), P(a + W / 2, y), P(a + W / 2, y + H), P(a - W / 2, y + H)], n, F.lay(nm)[0], tt)
        for a in (-0.29, 0.29):
            for y in (0.9, 3.3): pane(a * w, y, 1.9, 1.25, 'c:33424f', 1)
        pane(0, 0.05, 0.95, 2.05, r.choice(('c:22313f', 'c:6b1f22', 'c:e9e7e0', 'c:2d4a38')), 1)

LAYERS = [('drive', 'paving', 1.0, -0.03, 0.25), ('cars', 't:tarmac:2.0:1.86:1.88', 1.0, -0.02, 0.25), ('wallpath', 'slabs', 1.0, -0.02, 0.2), ('road', 't:tarmac:1.5:1.44:1.42', 1.0, 0.0, 0.18)]
GREEN = [('rough', LOOK['rough'], 0.93), ('meadow', LOOK['meadow'], 1.0), ('track', 'mud', 1.05), ('future', LOOK['future'], 0.9), ('reeds', LOOK['reeds'], 0.92), ('lawn', LOOK['lawn'], 1.0), ('poolside', 'c:50a853', 1.0), ('terrace', 'c:c0957a', 1.0), ('base', 'slabs', 0.86)]
def write(path, LF, lay, cells, CELL, page, wallF, WT, WH, fall, built, homes, trees, cars, feet, ALLF, sea, extra, land):
    F = Far(lay); r = random.Random(11); idx = {}; soft = unary_union([LF[k] for k in ('lawn', 'gravel', 'slab', 'bed', 'path') if k in LF]); G = {k: LF[k] for k in LF}; G['lawn'] = soft
    lift = {'rough': -0.06, 'meadow': -0.05, 'track': -0.05, 'future': -0.05, 'reeds': -0.05, 'lawn': -0.045, 'poolside': -0.04, 'terrace': -0.04, 'base': 0.03}; water = LF['water'].simplify(0.3)
    base = unary_union([LF[k] for k in LF if k not in ('water', 'sand')]).buffer(0.02).difference(water.buffer(-0.02)); deck = unary_union([LF[k] for k in ('pool', 'poolside', 'terrace') if k in LF]); S = {'rough': base.simplify(0.4).difference(deck.buffer(-0.5)).difference(LF['pool'].buffer(0.3) if 'pool' in LF else Polygon())}      # (nothing across the pool; but it goes a little way in under the deck's edge, or there's a white line of nothing at all round it)
    for k, n, t in GREEN[1:]: S[k] = G[k].buffer(0.25).buffer(-0.25).simplify(0.35) if k in G else Polygon()
    for k, n, t, y, e in LAYERS: S[k] = G[k].buffer(0.12).buffer(-0.12).simplify(e)
    sand = LF['sand'].simplify(0.3); wl = wallF.simplify(0.4); wb = wallF.buffer(0.25, cap_style='flat')
    byc = {}
    for q in built: x, z = (q[1], q[2]) if q[0] == 'roof' else (q[0], q[1]); byc.setdefault((math.floor(x / CELL + 0.5), math.floor(z / CELL + 0.5)), []).append(q)
    S = {k: make_valid(g).buffer(0) for k, g in S.items()}; over = unary_union([S[k] for k, *_ in GREEN[1:] + LAYERS])
    def piece(area):
        b = area.bounds; B, Z = land.cells(*(4 * math.floor(v / 4) for v in b[:2]), *(4 * math.ceil(v / 4) for v in b[2:]), 4.0)      # (where it goes up or down: land.py)
        def lay_(g, n, t, y, bottom=False):
            if g.is_empty: return
            if Z is None: F.flat(g, n, t, y); return
            F.flat(g.difference(Z), n, t, y); q = g.intersection(Z); q = q.difference(over) if bottom else q
            if not q.is_empty: F.flat(land.drape(q, B), n, t, y, land.y, land.n)
        for k, n, t in GREEN: lay_(S[k].intersection(area), n, t, lift[k], k == 'rough')
        for k, n, t, y, e in LAYERS: lay_(S[k].intersection(area), n, t, y)
        g = sand.intersection(area)
        if not g.is_empty:
            for a, b in ((0, 6), (6, 18), (18, 40), (40, 90), (90, 260)):
                h = g.intersection(wb.buffer(b).difference(wb.buffer(a)) if a else wb.buffer(b))
                if not h.is_empty: F.flat(h, 'sand', 1.0, 0.0, fall)
        for ln in [g for g in getattr(wl.intersection(area), 'geoms', [wl.intersection(area)]) if g.geom_type == 'LineString' and g.length > 0.2]:
            for p, q in zip(ln.coords, ln.coords[1:]): L = math.dist(p, q); F.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, math.atan2(-(q[1] - p[1]), q[0] - p[0]), L, WT, -0.3, WH + 0.09, 'render', 1.0, 'kerb', 1.08)
    LAP = 0.4
    for (i, j) in sorted(cells):
        a = len(F.i); piece(box((i - 0.5) * CELL - LAP, (j - 0.5) * CELL - LAP, (i + 0.5) * CELL + LAP, (j + 0.5) * CELL + LAP))      # (LAP: a bit under its neighbours, which stand 4 cm higher once they're in: no line of sky through the step)
        for q in byc.get((i, j), []):
            if q[0] == 'roof': _, x, z, ry, w, d, h, top, nm = q; F.roof(x, z, ry, w, d, h, top, nm)
            else: x, z, ry, w, d, y0, y1, nm, t, top, tt = q; F.box(x, z, ry, w, d, y0, y1, nm, t, top, tt)
        if len(F.i) > a: idx[f'{i},{j}'] = [a, len(F.i) - a]
    a = len(F.i); incells = unary_union([box((i - 0.5) * CELL, (j - 0.5) * CELL, (i + 0.5) * CELL, (j + 0.5) * CELL) for i, j in cells]); piece(ALLF.difference(incells))
    # past the edge of the map: the streets of Canvey on the land side, their back fences, the trees among them
    C = np.array(page.exterior.coords)[:4]; mid = C.mean(0); dry = unary_union([LF[k] for k in ('rough', 'meadow', 'track', 'future', 'reeds', 'lawn')]).difference(LF['road'].buffer(9)).difference(wallF.buffer(60)).difference(LF['water'].buffer(12)).difference(LF['sand'].buffer(30)).difference(page.buffer(18)); prepare(dry); n = 0; T = []
    for e in range(4):
        p, q = C[e], C[(e + 1) % 4]; L = np.linalg.norm(q - p); u = (q - p) / L; m = np.array([-u[1], u[0]]); m = m if (mid - p) @ m < 0 else -m; ry = math.atan2(-u[1], u[0])
        for row, off in enumerate((34, 62, 100, 160, 250)):
            s = -260.0
            while s < L + 260:
                s += r.uniform(12.5, 16) * (1 + row * 0.12)
                if r.random() < 0.12 + 0.03 * row: s += r.uniform(6, 30)
                c = p + u * s + m * (off + r.uniform(-0.8, 0.8)); g = Point(c).buffer(6.5)
                if not dry.contains(g): continue
                townhouse(F, c[0], c[1], ry + r.uniform(-0.03, 0.03), r, row); n += 1
        for _ in range(170):      # (in twos and threes, tall ones among them: from the pool there's hardly a roof out there without a tree over it)
            c0 = p + u * r.uniform(-300, L + 300) + m * (r.random() ** 1.5 * 480 + 19)
            for _ in range(r.choice((1, 2, 3, 4))):
                c = c0 + np.array([r.gauss(0, 9), r.gauss(0, 9)])
                if dry.contains(Point(c)): T.append((c[0], c[1], r.uniform(1.0, 2.2), r.choice((0, 0, 0, 1, 1, 3)), r.randrange(256), 0))
        s = -200.0
        while s < L + 200:
            c = p + u * (s + 12) + m * 23
            if dry.contains(Point(c)) and dry.contains(Point(c + u * 12)) and dry.contains(Point(c - u * 12)): F.box(c[0], c[1], ry, 24, 0.12, 0, 1.75, 'timber', 0.85, 'timber', 0.9)
            s += 24
    extra(F); out = [a, len(F.i) - a]; rr = lambda v, k=2: round(float(v), k)
    head = dict(v=len(F.v), i=len(F.i), cells=idx, out=out, homes=homes, trees=[[rr(x, 1), rr(z, 1), rr(k), t, c] + ([y] if y else []) for x, z, k, t, c, y in trees + T], cars=cars); H0 = json.dumps(head, separators=(',', ':')).encode(); H0 += b' ' * (-(len(H0) + 4) % 4); pad4 = lambda b: b + b'\0' * (-len(b) % 4)
    V = np.array(F.v, np.int32); assert np.abs(V[:, [0, 2]]).max() < 32767, np.abs(V[:, [0, 2]]).max(); raw = struct.pack('<I', len(H0)) + H0 + pad4(V[:, :3].astype(np.int16).tobytes()) + pad4(V[:, 3:6].astype(np.int8).tobytes()) + pad4(V[:, 6:8].astype(np.uint8).tobytes()) + np.array(F.i, np.uint32).tobytes(); z = gzip.compress(raw, 9, mtime=0); open(path, 'wb').write(z)
    return len(z), len(F.v), len(F.i) // 3, out[1] // 3, n, len(trees) + len(T)
