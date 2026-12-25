# SANDY BAY IN SQUARES. The park's map (lay.py) cut into 64 m squares, each a little file of its own the game fetches as you get near it:
#   the ground (grass, tarmac and what's painted on it, block paving, kerbs, dropped kerbs, the sea wall, the banks), shaded darker right up against the homes;
#   what stands on it (homes, parked cars, low lights, planters, trees, shrubs, benches, signs);
#   how far you are from anything solid (to walk), and from the edge of the road (to drive), every half metre
# make.py m.json bbox.html out-folder [check.png]
import sys, os, json, math, gzip, struct, hashlib, random
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, LineString, MultiLineString, Point, box
from shapely.ops import unary_union, linemerge, nearest_points, substring
from shapely import affinity, make_valid, set_precision, STRtree, prepare, points, distance
import mapbox_earcut as earcut
from lay import layout, polys, SHIFT, LONG, DEEP, NAN, S
import club, bound, land as lie      # (land: which side of the sea wall the park's on)
import dress
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
CELL = 64; GR = 0.5; NG = int(CELL / GR) + 1; EDGE = 140; WIDE = 760      # (EDGE: how far the squares go on past the map's own edge; WIDE: how far the land beyond them does, out to the horizon)
_l = os.path.join(ROOT, 'tools', 'park', 'layers.json'); LAY = {}
for i, l in enumerate(json.load(open(_l)) if os.path.exists(_l) else json.load(open(os.path.join(HERE, 'layers.json')))): LAY[l['n']] = (i, l['m'])
LNAMES = list(LAY)      # (and any plain colour, as it's asked for: 'c:rrggbb'; or one of these another shade: 't:tarmac:r:g:b')
USES = {'sand': 'sand', 'future': 'rough', 'reeds': 'rough', 'road': 't:tarmac:1.36:1.63:1.6', 'drive': 'paving', 'cars': 't:tarmac:1.6:1.68:1.67', 'lawn': 'lawn', 'poolside': 'c:50a853', 'terrace': 'c:c0957a', 'rough': 'lawn', 'path': 'slabs', 'wallpath': 'slabs', 'gravel': 'gravel', 'slab': 'slabs', 'bed': 'mud', 'base': 'slabs', 'meadow': 'rough', 'track': 'mud'}
TINT = {'future': 0.9, 'reeds': 0.78, 'rough': 0.93, 'cars': 1.0, 'gravel': 1.12, 'slab': 0.95, 'bed': 0.72, 'base': 0.86, 'meadow': 1.0, 'track': 1.05}
USES['pave'] = 't:tarmac:1.6:1.68:1.67'; USES.update(lie.LOOK); TINT['reeds'] = 0.92
rnd = random.Random(7)
Q = layout(sys.argv[1], sys.argv[2]); OUT = sys.argv[3]; L = Q['L']; F = Q['F']; page = Q['page']; homes = Q['homes']; T0 = __import__('time').time()
L['sand'] = L['sand'].buffer(-0.4).buffer(0.4)
say = lambda *a: print(f'{__import__("time").time() - T0:5.1f}s', *a, flush=True)
# ---- past the map's edge: whatever's at the edge carries on out
C4 = np.array(page.exterior.coords)[:4]; mid = C4.mean(0)
for a in range(4):
    p, q = C4[a], C4[(a + 1) % 4]; n = np.array([-(q - p)[1], (q - p)[0]]); n /= np.linalg.norm(n); n = -n if (mid - p) @ n > 0 else n; u = (q - p) / np.linalg.norm(q - p)
    strip = Polygon([p - u * WIDE, q + u * WIDE, q + u * WIDE + n * WIDE, p - u * WIDE + n * WIDE]); left = strip.difference(page.buffer(0.01))
    for k in list(L):
        if k == 'rough': continue
        e = L[k].intersection(Polygon([p, q, q - n * 0.5, p - n * 0.5]));
        for g in polys(e):
            t = [(np.array(c) - p) @ u for c in g.exterior.coords]; t0, t1 = min(t), max(t); full = np.linalg.norm(q - p)
            if t1 - t0 < 1: continue
            t0 = -WIDE if t0 < 1 else t0; t1 = full + WIDE if t1 > full - 1 else t1
            x = Polygon([p + u * t0, p + u * t1, p + u * t1 + n * WIDE, p + u * t0 + n * WIDE]).intersection(left); L[k] = L[k].union(x); left = left.difference(x)
    L['rough'] = L['rough'].union(left)
L['rough'] = L['rough'].difference(unary_union([L[k] for k in L if k != 'rough'])); ALL = unary_union(list(L.values()))
# ---- the roads: long clean lines, their corners rounded; every drive comes right up to the kerb
def sweep(g, v):      # (everywhere it goes, slid along v)
    out = [g, affinity.translate(g, *v)]
    for r in (g.exterior, *g.interiors):
        c = np.array(r.coords)
        for a, b in zip(c, c[1:]):
            q = Polygon([a, b, b + v, a + v]); out.append(q) if q.is_valid and q.area > 1e-6 else None
    return unary_union(out)
def rounded(g, r, n=9): return g.buffer(r, quad_segs=n).buffer(-r, quad_segs=n)
R0 = L['road']; R1 = unary_union([Polygon(p.exterior.simplify(0.45), [r.simplify(0.45) for r in p.interiors if Polygon(r).area > 6]) for p in polys(R0.buffer(0.35, join_style='mitre').buffer(-0.35, join_style='mitre'))]).buffer(0)
R1 = rounded(R1, 3.2); R1 = R1.buffer(-1.9, quad_segs=9).buffer(1.9, quad_segs=9).simplify(0.012); L['road'] = R1.difference(unary_union([L['pool'], L['building'], *[b for b in Q['builds'] + Q['whites']]])); back = R0.difference(L['road']); green = L['lawn'].buffer(0.3)
for k in L:
    if k != 'road': L[k] = L[k].difference(L['road'])
for g in polys(back): k = max(('lawn', 'rough', 'cars', 'drive', 'reeds', 'future', 'water'), key=lambda k: g.buffer(0.06).intersection(L[k]).area) ; L[k] = L[k].union(g)
club.place(L, Q)      # (the clubhouse, its terrace and the pool: as they are in the photos)
grown = []; ways = [(math.sin(h['ry']), math.cos(h['ry'])) for h in homes]; hp = STRtree([Point(h['x'], h['z']) for h in homes]); keep = unary_union([affinity.translate(affinity.rotate(box(-h['L'] / 2 - 0.2, -DEEP / 2 - 0.2, h['L'] / 2 + 0.2, DEEP / 2 + 0.2), -math.degrees(h['ry']), origin=(0, 0)), h['x'], h['z']) for h in homes]); turf = L['lawn'].union(L['rough'])
for g in polys(L['drive']):
    f = np.array(ways[hp.nearest(g.centroid)])
    for v in (f, -f):
        ray = sweep(g, v * 5.5).difference(g).difference(keep); hit = ray.intersection(L['road'])
        if hit.is_empty: continue
        gap = g.distance(hit)
        if 0.02 < gap < 4.6: grown += [q for q in polys(sweep(g, v * (gap + 2.2)).difference(g).difference(L['road']).difference(keep).intersection(turf.buffer(0.02))) if q.distance(g) < 0.05 and q.distance(L['road']) < 0.05 and q.area < 60]
grown = unary_union(grown); L['drive'] = L['drive'].union(grown).buffer(0.03, join_style='mitre').buffer(-0.03, join_style='mitre')
for k in L:
    if k != 'drive': L[k] = L[k].difference(L['drive'])
say('roads', round(R0.area), 'to', round(L['road'].area), 'm2, corners', sum(len(r.coords) for p in polys(R0) for r in (p.exterior, *p.interiors)), 'to', sum(len(r.coords) for p in polys(L['road']) for r in (p.exterior, *p.interiors)), ';', round(grown.area), 'm2 of drive brought up to the kerb')
say('laid out')
# ---- Nan's side of Wave Road: its edge just where her kerb is
NP = box(*NAN); z1 = NAN[3]
def edge_at(x):
    g = LineString([(x, 0), (x, 20)]).intersection(L['road'].union(L['drive'])); return z1
_e = lambda x: LineString([(x, 1), (x, 14)]).intersection(L['road']).bounds[1]      # (the kerb eases from its own line to hers over a good way each side: no step in it)
XL, XR = -58, 58; front = Polygon([(XL, 0), (XL, _e(XL)), (NAN[0], z1), (NAN[2], z1), (XR, _e(XR)), (XR, 0)]); say("Wave Road's kerb", round(_e(XL), 2), z1, round(_e(XR), 2)); back = Polygon([(XL, z1 + 1), (XL, _e(XL)), (NAN[0], z1), (NAN[2], z1), (XR, _e(XR)), (XR, z1 + 1)]).difference(L['road']); L['road'] = L['road'].union(back)
fx = front.intersection(L['road']).buffer(0.005); L['road'] = L['road'].difference(front); dx = fx.intersection(unary_union([sweep(g, np.array([0, 1.2])) for g in polys(L['drive'].intersection(box(XL - 5, -2, XR + 5, 9)))])); L['drive'] = L['drive'].union(dx); L['lawn'] = L['lawn'].union(fx.difference(dx))
over = box(NAN[0], z1, NAN[2], z1 + 2); L['road'] = L['road'].union(over)
for k in L:
    if k != 'road': L[k] = L[k].difference(over)
    L[k] = L[k].difference(NP)
# ---- the homes' footprints; the ones either side of Nan's keep clear of her plot
for h in homes:
    if h['nan']: continue
    if abs(h['z']) < 20 and h['x'] < 0 and h['x'] + h['L'] / 2 > NAN[0] - 0.9 and h['x'] > -30: h['x'] = NAN[0] - 0.9 - h['L'] / 2
    if abs(h['z']) < 6 and 15 < h['x'] < 30 and h['x'] - h['L'] / 2 < NAN[2] + 2.0: h['x'] = NAN[2] + 2.0 + h['L'] / 2
    if h['i'] == 2486: h['x'] += 0.7 * math.cos(h['ry']); h['z'] -= 0.7 * math.sin(h['ry'])      # (the one on the left past the black gates: that much further from the road, as the photo has it)
    c, s = math.cos(h['ry']), math.sin(h['ry']); h['at'] = lambda lx, lz, h=h, c=c, s=s: (h['x'] + lx * c + lz * s, h['z'] - lx * s + lz * c)
    h['foot'] = Polygon([h['at'](x, z) for x, z in [(-h['L'] / 2, -DEEP / 2), (h['L'] / 2, -DEEP / 2), (h['L'] / 2, DEEP / 2), (-h['L'] / 2, DEEP / 2)]])
H = [h for h in homes if not h['nan']]; feet = [h['foot'] for h in H]; ftree = STRtree(feet)
# which end's the drive on (+1: along its own +x), and how wide it is beside the home
for h in H:
    best = (0, 1)
    for s in (1, -1):
        w = 0
        for t in np.arange(0.4, 8, 0.4):
            if L['drive'].contains(Point(h['at'](s * (h['L'] / 2 + t), 1.0))): w = t
            elif t > 0.9: break
        if w > best[0] + 0.3: best = (w, s)
    h['dw'], h['ds'] = best
# (each drive 3.4 m wide beside its home, wherever there's the room before the next one)
more = []
for h in H:
    if 0 < h['dw'] < 3.4:
        s = h['ds']; e = h['L'] / 2; w = 3.4; r = Polygon([h['at'](s * e, -DEEP / 2), h['at'](s * (e + w), -DEEP / 2), h['at'](s * (e + w), 13), h['at'](s * e, 13)])
        while w > h['dw'] and (r.intersects(NP) or any(feet[t] is not h['foot'] and feet[t].distance(r) < 1.0 for t in ftree.query(r.buffer(1)))): w -= 0.3; r = Polygon([h['at'](s * e, -DEEP / 2), h['at'](s * (e + w), -DEEP / 2), h['at'](s * (e + w), 13), h['at'](s * e, 13)])
        if w > h['dw']: more.append(r); h['dw'] = w
more = unary_union(more).intersection(L['lawn']); L['drive'] = L['drive'].union(more); L['lawn'] = L['lawn'].difference(more)
_d = polys(L['drive']); scraps = unary_union([g for g in _d if g.area < 14 and ftree.query(g.buffer(1.2), predicate='intersects').size == 0] or [Polygon()]); L['drive'] = L['drive'].difference(scraps.buffer(0.01)); L['lawn'] = L['lawn'].union(scraps); say(len(H), 'homes;', sum(1 for g in polys(scraps)), 'scraps of drive put back to grass; drives', round(min(h['dw'] for h in H), 1), 'to', round(max(h['dw'] for h in H), 1), 'm wide;', sum(h['dw'] < 2.4 for h in H), 'too narrow for a car')
_hf = unary_union([h['foot'].buffer(0.02) for h in H] + [NP]); _t = L['lawn'].union(L['rough']); nd, full, cut, nsq = dress.square(L['drive'], _t, H, _hf, L['road']); full = full.difference(L['road']); L['drive'] = nd.difference(L['road']).difference(NP)
for k in L:
    if k != 'drive': L[k] = L[k].difference(L['drive'])
L['lawn'] = L['lawn'].union(cut.difference(_hf).difference(L['drive']).difference(L['road'])); say(nsq, 'drives squared off')
# ---- the path from the road to the door (where its door is: the design's, tools/park/homes.json when it's there)
_h = os.path.join(ROOT, 'tools', 'park', 'homes.json'); DES = json.load(open(_h)) if os.path.exists(_h) else {}
kinds = {}
for d, v in DES.items():
    if not d.startswith('gate'): kinds.setdefault(v['key'], []).append(d)
SEEN = {2474: 'gate2', 2486: 'gate1', 1982: 'gate3', 2055: 'gate4', 2120: 'green1', 2498: 'red2', 2517: 'red2'}      # (the ones you see through the black gates, as they are in the photo of them; the others along that road have gables to it too)
road_t = [q.buffer(0.02) for q in polys(set_precision(L['road'].segmentize(40), 0.001))]; road_t = [c for q in road_t for i in range(int(q.bounds[0] // 60), int(q.bounds[2] // 60) + 1) for j in range(int(q.bounds[1] // 60), int(q.bounds[3] // 60) + 1) for c in polys(q.intersection(box(i * 60, j * 60, i * 60 + 60, j * 60 + 60)))]; road_s = STRtree(road_t); grass_u = L['lawn'].union(L['rough']); prepare(grass_u); paths = []
for n, h in enumerate(H):
    opts = kinds.get(h['key'], [h['key']]); r = random.Random(h['i']); h['des'] = opts[(r.randrange(len(opts)) if len(opts) > 1 else 0)]; h['col'] = r.randrange(1 << 16); h['des'] = SEEN.get(h['i'], h['des'])
    d = DES.get(h['des'], {}); h['mir'] = 0; px = d.get('path', {'x': 0, 'z': DEEP / 2, 'w': 1.3}); x, z, w = px['x'], px['z'], px.get('w', 1.3)
    strip = Polygon([h['at'](x - w / 2, z), h['at'](x + w / 2, z), h['at'](x + w / 2, z + 16), h['at'](x - w / 2, z + 16)]); strip = strip.difference(unary_union([road_t[q] for q in road_s.query(strip)]))
    g = [p for p in polys(strip) if p.distance(Point(h['at'](x, z))) < 0.1]
    if g and g[0].length < 34: paths.append(g[0])
    h['solid'] = [Polygon([h['at'](*p) for p in [(b[0], b[1]), (b[2], b[1]), (b[2], b[3]), (b[0], b[3])]]) for b in d.get('solids', [])] or [h['foot']]
L['path'] = unary_union([p for p in paths if not p.is_empty]).intersection(grass_u)
for k in L:
    if k != 'path': L[k] = L[k].difference(L['path'])
# ---- the gardens (dress.py)
GD = dress.gardens(H, L, DES, NP, L['road']); GD['taken'] = unary_union([GD['taken'], club.KEEP]); say('gardens:', GD['count'])
for k in ('gravel', 'slab', 'bed'):
    g = GD['beds' if k == 'bed' else k]; g = g.intersection(L['lawn'].union(L['rough'])); L[k] = g; [L.__setitem__(q, L[q].difference(g)) for q in ('lawn', 'rough', 'gravel', 'slab') if q in L and q != k]
# ---- out in the rough: tall grass in big soft patches, and the paths feet have worn: to the steps over the sea wall, and round the fields
_r = random.Random(31); _wl = LineString(Q['lines'][3][0]); _hfar = unary_union([h['foot'] for h in H]).buffer(9).union(NP.buffer(9)); _rough = L['rough'].difference(_hfar).difference(L['road'].buffer(2.6)).difference(unary_union(Q['builds'] + Q['whites']).buffer(5)); bx = L['rough'].intersection(page.buffer(40)).bounds; prepare(_rough); blobs = []
for _ in range(4200):
    x, z = _r.uniform(bx[0], bx[2]), _r.uniform(bx[1], bx[3]); n_ = math.sin(x * 0.027 + 1) + math.sin(z * 0.031) + math.sin((x + z) * 0.017 + 2)
    if n_ < -0.35 + _r.random() * 1.3 or not _rough.contains(Point(x, z)): continue
    R_ = _r.uniform(4, 13); blobs.append(affinity.rotate(affinity.scale(Point(x, z).buffer(R_, quad_segs=5), 1.0, _r.uniform(0.45, 0.9)), _r.uniform(0, 180)))
_m = unary_union(blobs).buffer(2.5, quad_segs=3).buffer(-4.5, quad_segs=3).buffer(2.0, quad_segs=3).simplify(0.25).intersection(_rough)
def worn(P, w=1.15):      # (a line that wanders a bit, as feet do)
    P = [np.array(p, float) for p in P]; out = []
    for a, b in zip(P, P[1:]):
        n = max(1, int(np.linalg.norm(b - a) / 9)); u = (b - a) / (np.linalg.norm(b - a) + 1e-9); k = np.array([-u[1], u[0]]); out += [a + (b - a) * t / n + k * (_r.uniform(-1.1, 1.1) if t else 0) for t in range(n)]
    out.append(P[-1]); P = out
    for _ in range(2): P = [P[0]] + [q for a, b in zip(P, P[1:]) for q in (a * 0.75 + b * 0.25, a * 0.25 + b * 0.75)] + [P[-1]]
    return LineString(P).buffer(w / 2, quad_segs=2).simplify(0.06)
tracks = []
for i in (5, 7, 9, 11):
    c = Point(np.mean(Q['lines'][i][0][:4], 0)); p = nearest_points(L['road'], c)[0]; tracks.append(worn([p.coords[0], c.coords[0]], 1.3))
_in = page.buffer(-30, join_style='mitre'); C5 = np.array(_in.exterior.coords)[:4]
for a in range(4): tracks.append(worn([C5[a], C5[(a + 1) % 4]]))
for f in (0.25, 0.58): tracks.append(worn([C5[0] + (C5[3] - C5[0]) * f, C5[1] + (C5[2] - C5[1]) * f]))
track = unary_union(tracks).intersection(L['rough']).difference(_hfar).difference(_wl.buffer(5)).difference(L['water'].buffer(4.6)); track = unary_union([g for g in polys(track) if g.area > 8]); L['track'] = track; L['meadow'] = _m.difference(track.buffer(0.3)); L['rough'] = L['rough'].difference(L['meadow']).difference(track); say('meadow', round(L['meadow'].area), 'm2, worn paths', round(track.area / 1.15), 'm')
_soft = L['lawn'].union(L['rough']); ne = dress.edging(GD['K'], unary_union([L['drive'], L['gravel'], L['slab'], L['bed']]), _soft); say(ne, 'lengths of edging')
LF = dict(L); NEARBY = page.buffer(EDGE, join_style='mitre'); L = {k: g.intersection(NEARBY) for k, g in L.items()}; ALLF = ALL; ALL = ALL.intersection(NEARBY)
# ---- the sea wall: along the map's outer line, a paved way along the foot of it, steps up and over
wall = LineString(Q['lines'][3][0]).simplify(0.2); u0 = np.array(wall.coords[0]) - np.array(wall.coords[1]); u0 /= np.linalg.norm(u0); u1 = np.array(wall.coords[-1]) - np.array(wall.coords[-2]); u1 /= np.linalg.norm(u1)
wallF = LineString([tuple(np.array(wall.coords[0]) + u0 * WIDE)] + list(wall.coords) + [tuple(np.array(wall.coords[-1]) + u1 * WIDE)])
wall = LineString([tuple(np.array(wall.coords[0]) + u0 * EDGE)] + list(wall.coords) + [tuple(np.array(wall.coords[-1]) + u1 * EDGE)]); inner = LineString(Q['lines'][4][0])
WT, WH = 0.5, lie.CREST + 0.95; wallp = wall.buffer(WT / 2, cap_style='flat', join_style='mitre'); land = 1 if wall.parallel_offset(3, 'left').distance(Point(0, 0)) < wall.parallel_offset(3, 'right').distance(Point(0, 0)) else -1
way = wall.buffer(land * lie.PATH, single_sided=True, join_style='mitre').buffer(0).buffer(1.2).buffer(-1.2); L['wallpath'] = way.union(wallp).intersection(ALL).difference(L['road']).difference(L['water']); LF['wallpath'] = wallF.buffer(land * lie.PATH, single_sided=True, join_style='mitre').buffer(0).intersection(ALLF).difference(LF['road']).difference(LF['water'])
for k in L:
    if k != 'wallpath': L[k] = L[k].difference(L['wallpath'])
steps = []
for i in (5, 7, 9, 11):
    c = np.mean(Q['lines'][i][0][:4], 0); s = wall.project(Point(c)); p = np.array(wall.interpolate(s).coords[0]); q = np.array(wall.interpolate(s + 0.5).coords[0]); u = (q - p) / np.linalg.norm(q - p); n = np.array([-u[1], u[0]]) * land
    n = n if Point(p + n * 3).distance(Point(0, 0)) < Point(p - n * 3).distance(Point(0, 0)) else -n; steps.append((p, n))      # n: towards the park
say('sea wall', round(wall.length), 'm; steps at', [s[0].round(0).tolist() for s in steps])
# ---- heights: the beach goes down from the foot of the wall to the water
sea = max(polys(L['water']), key=lambda g: g.area); seaF = max(polys(LF['water']), key=lambda g: g.area); streams = unary_union([g for g in polys(L['water']) if g is not sea]); beach = L['sand']
# ---- the hedge round the community and its gates (bound.py); the dike, and the grass bank up to the sea wall with a path up it to each of the steps (land.py)
EDGES, GATE, GATE2 = bound.line(L, H, page); hedge_ = unary_union([g.buffer(0.95) for g in EDGES]); ramp = []
# ---- the road behind the black gates, as the photo of them has it (in their own frame: across to the right, out from them): a raised pavement down its left, block paving level with it down its right and up to the homes
_g2 = lambda q: (np.asarray(q) - (GATE2['x'], GATE2['z'])) @ np.array([[math.cos(GATE2['ry']), math.sin(GATE2['ry'])], [-math.sin(GATE2['ry']), math.cos(GATE2['ry'])]]); _w2 = lambda a, b: (GATE2['x'] + a * math.cos(GATE2['ry']) + b * math.sin(GATE2['ry']), GATE2['z'] - a * math.sin(GATE2['ry']) + b * math.cos(GATE2['ry']))
KERB2 = [(-7.2, -12.25), (-5.9, -11.8), (-4.5, -11.6), (-3.3, -12.1), (-2.6, -13.2), (-2.2, -14.8), (-2.06, -16.9), (-2.33, -27), (-2.72, -40.2), (-3.0, -41.8), (-3.7, -43.0), (-4.9, -43.6), (-7.4, -43.5)]; PH_ = 0.085      # (the pavement's kerb; how high it is)
PAVE = Polygon([_w2(*q) for q in KERB2 + [(-7.4, -42), (-7.2, -14)]]).intersection(L['road']); PAVE = unary_union([g for g in polys(PAVE) if g.area > 3]); L['road'] = L['road'].difference(PAVE); L['pave'] = PAVE
_bay = Polygon([_w2(*q) for q in [(3.6, -17.6), (3.02, -18.4), (2.95, -24), (3.03, -39.5), (3.0, -51.2), (6.2, -51.2), (9.3, -50.6), (9.3, -24.6), (30.5, -24.2), (30.5, -17.4)]]).difference(unary_union(feet)).difference(L['path']); _bay = _bay.intersection(unary_union([L['road'], L['lawn'], L['rough'], L['drive']] + [L[k] for k in ('gravel', 'slab', 'bed')])); L['drive'] = L['drive'].union(_bay)
for k in L:
    if k != 'drive': L[k] = L[k].difference(_bay)
for p, n in steps:
    q = LineString([tuple(p + n * 0.26), tuple(p + n * 13)]).difference(unary_union([L[k] for k in ('road', 'drive', 'cars', 'path')] + feet).buffer(0.5)); q = min(getattr(q, 'geoms', [q]), key=lambda g: g.distance(Point(p))); ramp.append(q.buffer(0.95, cap_style='flat'))
ramp = unary_union(ramp); _sea = [g for g in polys(LF['water']) if g.distance(wallF) < 8]; streamsF = lie.joined([g for g in polys(LF['water']) if g.distance(wallF) >= 8], LF['road'], wallF); wetF, HEADS = lie.dike(streamsF, LF['road'], wallF); rim = streamsF.difference(wetF); LF['water'] = unary_union(_sea + [wetF])
for M_ in (L, LF):
    for k in M_:
        if k not in ('wallpath', 'water', 'sand'): M_[k] = M_[k].difference(ramp if k == 'road' else ramp.union(streamsF))
    M_['wallpath'] = M_['wallpath'].union(ramp); M_['reeds'] = M_['reeds'].union(rim.difference(M_['wallpath']) if M_ is LF else rim.difference(M_['wallpath']).intersection(NEARBY))
streams = wetF.intersection(NEARBY); L['water'] = unary_union([g for g in polys(L['water']) if g.distance(wall) < 8] + [streams]); _b = ALL.bounds; _c = [(math.floor(_b[0] / CELL + 0.5) - 0.5) * CELL, (math.floor(_b[1] / CELL + 0.5) - 0.5) * CELL, (math.floor(_b[2] / CELL + 0.5) + 0.5) * CELL, (math.floor(_b[3] / CELL + 0.5) + 0.5) * CELL]
# the land along the dike and at the foot of the sea wall isn't mown: long golden grass right up to the roads
_dk = streamsF.buffer(15).union(wallF.buffer(land * (lie.HILL + 7), single_sided=True, join_style='mitre').buffer(0.01)).difference(unary_union([f.buffer(5) for f in feet] + [L['pool'].buffer(14), NP.buffer(3), club.KEEP]))
for M_ in (L, LF):
    q = unary_union([M_['lawn'], M_['rough']]).intersection(_dk); q = unary_union([g for g in polys(q) if g.area > 6]); M_['reeds'] = M_['reeds'].union(q); M_['lawn'], M_['rough'] = M_['lawn'].difference(q), M_['rough'].difference(q)
flatland = lambda M_: unary_union([M_[k] for k in ('road', 'drive', 'cars', 'path', 'gravel', 'slab', 'bed', 'pool', 'poolside', 'terrace') if k in M_] + feet + Q['builds'] + Q['whites'] + [NP.buffer(1)])
G = lie.Land(_c, 0.25); G.make(streams, flatland(L), wall, land, hedge_, HEADS); say(len(HEADS), 'pipes under the roads and the wall; the ground goes from', round(float(G.h.min()), 2), 'to', round(float(G.h.max()), 2))
GF = lie.Land([math.floor((v + d) / 64) * 64 for v, d in zip(LF['rough'].bounds, (0, 0, 64, 64))], 1.0); GF.make(wetF, flatland(LF), wallF, land, hedge_); zones = unary_union([hedge_, streams.buffer(lie.BANK + 0.6), wall.buffer(land * lie.HILL, single_sided=True, join_style='mitre').buffer(0.01)]); say('the lie of the land')
def fall(x, z):
    p = points(x, z); a = distance(p, wallp); b = distance(p, sea); return -1.15 * a / (a + b + 1e-6)
# ---- kerbs: along every road's edge; let down low wherever a drive, a path or a car park meets it
hard = L['road']; soft = unary_union([L['lawn'], L['rough'], L['future'], L['reeds'], L['poolside'], L['gravel'], L['slab'], L['bed'], L['meadow'], L['track'], L['pave']]).buffer(0.01); let = unary_union([L['drive'], L['path'], L['cars'], box(-14.0, 6, -9.42, 7.6), box(11.8, 6, 12.95, 7.6)]).buffer(0.01); prepare(soft); prepare(let); NPB = NP.buffer(0.02)
KW, KH, KL = 0.15, 0.10, 0.025; kerbs = []
for r in [x for g in polys(hard) for x in (g.exterior, *g.interiors)]:
    ln = LineString(r.coords).simplify(0.04); n = ln.length
    if n < 2: continue
    side = 1 if not hard.contains(Point(ln.parallel_offset(0.2, 'left').interpolate(0.3, normalized=True))) else -1
    ss = np.arange(0, n, 0.25); pts = np.array([ln.interpolate(s).coords[0] for s in ss]); nx = np.array([ln.interpolate(min(n, s + 0.02)).coords[0] for s in ss]) - np.array([ln.interpolate(max(0, s - 0.02)).coords[0] for s in ss]); nx /= np.linalg.norm(nx, axis=1)[:, None] + 1e-9; off = pts + np.stack([-nx[:, 1], nx[:, 0]], 1) * side * 0.3
    P = points(off[:, 0], off[:, 1]); low = let.contains(P) if hasattr(let, 'contains') and False else np.array([let.contains(p) for p in P]); up = np.array([soft.contains(p) or NPB.contains(p) for p in P])
    kind = np.where(low, 1, np.where(up, 2, 0)); a = 0
    runs = []
    for b in range(1, len(kind) + 1):
        if b == len(kind) or kind[b] != kind[a]: runs.append([kind[a], a * 0.25, min(n, b * 0.25)]); a = b
    runs = [x for x in runs if x[0]]
    for x in runs: kerbs.append((ln, side, x[0], x[1], x[2]))
say(len(kerbs), 'runs of kerb,', round(sum(k[4] - k[3] for k in kerbs)), 'm')
if os.environ.get('MAP_ONLY'): import pickle; pickle.dump(dict(G=G, GF=GF, wet=wetF, heads=HEADS, edges=EDGES, gate=GATE, gate2=GATE2, steps=steps, wall=wall, L=L, H=[{k: h[k] for k in ('x', 'z', 'ry', 'L', 'ds', 'dw', 'des', 'key', 'i', 'foot', 'solid')} for h in H], kerbs=kerbs, page=page), open(os.environ['MAP_ONLY'], 'wb')); sys.exit()
# ================================================================ the triangles, a square at a time
PART = 'c'      # (which of a square's three lists: c always drawn; n: only close to; f: only from a way off, a plainer one of the same)
class Mesh:
    @property
    def i(s): return s.L['f'] + s.L['c'] + s.L['n']
    def __init__(s, ox, oz): s.ox, s.oz = ox, oz; s.v = []; s.L = dict(c=[], n=[], f=[]); s.key = {}
    def vert(s, x, y, z, nx, ny, nz, u, v, lay, c):
        k = (round((x - s.ox) * 100), round(y * 500), round((z - s.oz) * 100), round(nx * 100), round(ny * 100), round(nz * 100), round(u * 100), round(v * 100), lay, int(max(0, min(255, c * 128))))
        j = s.key.get(k)
        if j is None: j = s.key[k] = len(s.v); s.v.append(k)
        return j
    def tri(s, a, b, c):
        if a != b and b != c and a != c: s.L[PART] += [a, b, c]
    def quad(s, P, n, uv, lay, c):      # four corners, going round so that the front's seen anticlockwise
        c = c if isinstance(c, (list, tuple)) else [c] * 4; q = [s.vert(*p, *n, *t, lay, k) for p, t, k in zip(P, uv, c)]; a, b, d = (np.array(P[k]) for k in (0, 1, 2)); f = np.cross(b - a, d - a) @ np.array(n)
        if f >= 0: s.tri(q[0], q[1], q[2]); s.tri(q[0], q[2], q[3])
        else: s.tri(q[0], q[2], q[1]); s.tri(q[0], q[3], q[2])
    def flat(s, g, lay, m, turn, tint, shade, height, face=None):      # (face: which way it faces, where it isn't flat)
        for p in (g if isinstance(g, list) else polys(g)):
            if p.area < 0.0008 if face else p.area < 0.004: continue
            rings = [np.array(r.coords)[:-1] for r in (p.exterior, *p.interiors)]; V = np.concatenate(rings).astype(np.float64); E = np.cumsum([len(r) for r in rings]).astype(np.uint32)
            T = earcut.triangulate_float64(V, E); c, k = math.cos(turn), math.sin(turn); U = np.stack([V[:, 0] * c - V[:, 1] * k, V[:, 0] * k + V[:, 1] * c], 1); U -= np.round((np.array([s.ox * c - s.oz * k, s.ox * k + s.oz * c]) if face else U.mean(0)) / m) * m
            sh = shade(V) * tint; y = height(V[:, 0], V[:, 1]) if height else np.zeros(len(V)); N = face(V[:, 0], V[:, 1]) if face else None; J = [s.vert(V[j, 0], y[j], V[j, 1], *(N[j] if face else (0, 1, 0)), U[j, 0], U[j, 1], lay, sh[j]) for j in range(len(V))]
            for a, b, d in T.reshape(-1, 3):
                f = (V[b] - V[a])[0] * (V[d] - V[a])[1] - (V[b] - V[a])[1] * (V[d] - V[a])[0]; s.tri(J[a], J[d], J[b]) if f > 0 else s.tri(J[a], J[b], J[d])
def lay(n):
    if n not in LAY:
        if n[:2] not in ('c:', 't:'): return LAY['plain']
        LAY[n] = (len(LNAMES), LAY[n.split(':')[1]][1] if n[0] == 't' else 1); LNAMES.append(n)
    return LAY[n]
x0, y0, x1, y1 = ALL.bounds; I0, I1, J0, J1 = (math.floor(x0 / CELL + 0.5), math.floor(x1 / CELL + 0.5), math.floor(y0 / CELL + 0.5), math.floor(y1 / CELL + 0.5)); meshes = {}
def at(x, z):
    k = (math.floor(x / CELL + 0.5), math.floor(z / CELL + 0.5))      # (the square's middle is at k * 64: Nan's home is in the middle of 0,0)
    if k not in meshes: meshes[k] = Mesh(k[0] * CELL, k[1] * CELL)
    return meshes[k]
seaside = wall.buffer(-land * 60, single_sided=True, join_style='mitre').buffer(0).union(L['sand']); layers = {k: polys(g) for k, g in L.items() if k in USES}; trees = {k: STRtree(v) for k, v in layers.items() if v}
# the path along the sea wall is laid square to the wall, a length at a time, with a cut across it at each bend (so it meets the slabs at the top of the steps line for line)
def ways(wall, W=16.0):
    P = [np.array(p) for p in wall.coords]; U = [(b - a) / np.linalg.norm(b - a) for a, b in zip(P, P[1:])]; X = [u if a is None else (a + u if u is not None else a) for a, u in zip([None] + U, U + [None])]; X = [np.array([-x[1], x[0]]) / np.linalg.norm(x) for x in X]; out = []; done = None
    for a, b, xa, xb, u in zip(P, P[1:], X, X[1:], U):
        g = Polygon([a - xa * W, b - xb * W, b + xb * W, a + xa * W]).buffer(0); g = g.difference(done) if done is not None else g; done = g if done is None else done.union(g); out.append((g, math.atan2(-u[1], u[0]), LineString([a, b])))
    return out, done
WAYS, WAYD = ways(wall); wayturn = lambda p: min(WAYS, key=lambda w: w[2].distance(p))[1]
def laid(g): return [(q, w[1]) for w in WAYS for q in [set_precision(g.intersection(w[0]), 0.01)] if not q.is_empty] + [(p, wayturn(p.centroid)) for p in polys(g.difference(WAYD)) if p.area > 0.01]
stream_banks = 0; dug = L['pool'].union(L['poolside']).union(L['terrace']).buffer(0.4)      # (where the pool's dug, nothing goes underneath)
for i in range(I0, I1 + 1):
    for j in range(J0, J1 + 1):
        cell = box((i - 0.5) * CELL, (j - 0.5) * CELL, (i + 0.5) * CELL, (j + 0.5) * CELL); near = [feet[t] for t in ftree.query(cell.buffer(2))]; fu = unary_union(near) if near else None; b1 = fu.buffer(0.3, join_style='mitre') if near else None; b2 = fu.buffer(1.1, join_style='mitre') if near else None; hole = unary_union([f.buffer(-0.3, join_style='mitre') for f in near]) if near else None
        shade = (lambda V, fu=fu: 1 - 0.52 * np.clip(1 - distance(points(V[:, 0], V[:, 1]), fu) / 1.1, 0, 1) ** 1.7) if near else (lambda V: np.ones(len(V)))
        CB, CZ = G.cells((i - 0.5) * CELL, (j - 0.5) * CELL, (i + 0.5) * CELL, (j + 0.5) * CELL); dim = lambda V, shade=shade: shade(V) * (1 - 0.34 * np.clip(-G.y(V[:, 0], V[:, 1]) / lie.DEEP_, 0, 1) ** 1.5)
        if CZ is not None: B_, Y_ = G.under(CZ, *cell.bounds); B_ = [q for b in B_ for q in polys(b.difference(seaside))] if cell.intersects(seaside) else B_; B_ = [q for b in B_ for q in polys(b.difference(dug))] if cell.intersects(dug) else B_; ln, m = lay(USES['meadow']); at(i * CELL, j * CELL).flat(B_, ln, m, 0, 0.8, shade, Y_, lambda x, z: np.tile([0.0, 1.0, 0.0], (len(x), 1)))
        for k in trees:
            parts = [layers[k][t] for t in trees[k].query(cell)]
            if not parts: continue
            g = unary_union([p.intersection(cell) for p in parts if p.intersects(cell)])
            if hole is not None: g = g.difference(hole)
            g = set_precision(g, 0.01)
            if g.is_empty: continue
            ln, m = lay(USES[k]); M = at(i * CELL, j * CELL)
            for g, turn in (laid(g) if k == 'wallpath' else [(g, 0)]):
                if CZ is not None and k != 'sand' and g.intersects(CZ):
                    q = g.intersection(CZ); M.flat(G.drape(q, CB), ln, m, turn, TINT.get(k, 1), dim, G.y, G.n); g = set_precision(g.difference(CZ), 0.01)
                    if g.is_empty: continue
                if k in ('drive', 'path'):      # (laid square to the home it belongs to: a piece at a time)
                    for p, ln in [(p, ln) for p in polys(g.difference(_bay) if k == 'drive' else g)] + [(p, lay('t:paving:1.5:1.32:1.08')[0]) for p in (polys(g.intersection(_bay)) if k == 'drive' else [])]:      # (the paving you see through the black gates is a warmer grey)
                        h = H[ftree.nearest(p.centroid)]
                        for q in ([p.intersection(b1), p.intersection(b2.difference(b1)), p.difference(b2)] if near else [p]): M.flat(set_precision(q, 0.01), ln, m, h['ry'], TINT.get(k, 1), shade, None)
                    continue
                if k == 'sand':      # (in strips along the wall, to go down smoothly)
                    for d in range(0, 260, 6):
                        q = g.intersection(wallp.buffer(d + 6).difference(wallp.buffer(d))) if d else g.intersection(wallp.buffer(6))
                        if not q.is_empty: M.flat(q, ln, m, 0, 1, shade, fall)
                    q = g.difference(wallp.buffer(260)); 
                    continue
                for q in ([g.intersection(b1), g.intersection(b2.difference(b1)), g.difference(b2)] if near else [g]): M.flat(set_precision(q, 0.01), ln, m, turn, TINT.get(k, 1), shade, (lambda x, z: np.full(len(x), PH_)) if k == 'pave' else None)
say('ground')
kl, km = lay('kerb')
for ln, side, kind, a, b in kerbs:
    n = ln.length; cs = [ln.project(Point(c)) for c in ln.coords[:-1]]; ends = [a, b]; R = 0.3
    ss = sorted({a, b} | {c for c in cs if a + 0.03 < c < b - 0.03} | ({a + R, b - R} if kind == 2 and b - a > 2 * R else set()))
    while True:      # (never longer than 6 m a piece)
        w = [k for k in range(len(ss) - 1) if ss[k + 1] - ss[k] > 6]
        if not w: break
        k = w[0]; ss.insert(k + 1, (ss[k] + ss[k + 1]) / 2)
    def hat(s):
        if kind == 1: return KL
        f = min(1, (s - a) / R if near_low(a, -1) else 1, (b - s) / R if near_low(b, 1) else 1); return KL + (KH - KL) * max(0, f)
    def near_low(s, d): return any(k is not None and k[0] is ln and k[2] == 1 and (abs(k[4] - s) < 0.05 if d < 0 else abs(k[3] - s) < 0.05) for k in kerbs_by.get(id(ln), ()))
    if 'kerbs_by' not in globals():
        kerbs_by = {}
        for k in kerbs: kerbs_by.setdefault(id(k[0]), []).append(k)
    P = []
    for s in ss:
        p = np.array(ln.interpolate(s).coords[0]); q0 = np.array(ln.interpolate(max(0, s - 0.03)).coords[0]) if s > 0.03 else np.array(ln.interpolate(n - 0.03).coords[0]); q1 = np.array(ln.interpolate(s + 0.03).coords[0]) if s < n - 0.03 else np.array(ln.interpolate(0.03).coords[0])
        u = q1 - q0; u /= np.linalg.norm(u) + 1e-9; w = np.array([-u[1], u[0]]) * side; P.append((s, p, p + w * KW, w, hat(s)))
    for (s0, p0, q0, w0, h0), (s1, p1, q1, w1, h1) in zip(P, P[1:]):
        M = at(*((p0 + p1) / 2)); b0 = round(s0 / km) * km; u0, u1 = s0 - b0, s1 - b0; w = -(w0 + w1); w /= np.linalg.norm(w) + 1e-9
        M.quad([(p0[0], h0, p0[1]), (p1[0], h1, p1[1]), (q1[0], h1, q1[1]), (q0[0], h0, q0[1])], (0, 1, 0), [(u0, 0.1), (u1, 0.1), (u1, 0.25), (u0, 0.25)], kl, 1.05)
        M.quad([(p0[0], 0, p0[1]), (p1[0], 0, p1[1]), (p1[0], h1, p1[1]), (p0[0], h0, p0[1])], (w[0], 0, w[1]), [(u0, 0), (u1, 0), (u1, 0.1), (u0, 0.1)], kl, [0.6, 0.6, 1, 1])
        if kind == 2: M.quad([(q0[0], 0, q0[1]), (q1[0], 0, q1[1]), (q1[0], h1, q1[1]), (q0[0], h0, q0[1])], (-w[0], 0, -w[1]), [(u0, 0), (u1, 0), (u1, 0.1), (u0, 0.1)], kl, [0.7, 0.7, 1, 1])
for g in polys(L['pave']):      # (the far edge of the raised pavement: a thin line of edging, down to the grass)
    c = np.array(g.exterior.simplify(0.02).coords); s_ = 1 if g.exterior.is_ccw else -1
    for a, b in zip(c, c[1:]):
        l = np.linalg.norm(b - a); u = (b - a) / (l + 1e-9); w = np.array([u[1], -u[0]]) * s_; m_ = Point((a + b) / 2 + w * 0.1)
        if l < 0.02 or L['road'].distance(m_) < 0.02: continue
        M = at(*((a + b) / 2)); i_ = -w * 0.06; M.quad([(a[0], 0, a[1]), (b[0], 0, b[1]), (b[0], PH_ + .006, b[1]), (a[0], PH_ + .006, a[1])], (w[0], 0, w[1]), [(0, 0), (l, 0), (l, 0.09), (0, 0.09)], kl, 0.85); M.quad([(a[0], PH_ + .006, a[1]), (b[0], PH_ + .006, b[1]), (b[0] + i_[0], PH_ + .006, b[1] + i_[1]), (a[0] + i_[0], PH_ + .006, a[1] + i_[1])], (0, 1, 0), [(0, 0.1), (l, 0.1), (l, 0.16), (0, 0.16)], kl, 1.05)
say('kerbs')
# ---- painted on the road: a double yellow line along every kerb, a white 5 in an oval here and there (both on one picture: the layer 'paint')
pl, pm = lay('paint'); PY = 0.004; P0, PW = 0.10, 0.5; road = L['road']; prepare(road); carpark = L['cars'].buffer(0.05); prepare(carpark); nl = 0; by = []
for ln, side, kind, a, b in kerbs:      # (only where there's a kerb: not over the way in to a car park, nor off the map)
    for s in np.arange(a + 0.2, b, 0.5):
        p = np.array(ln.interpolate(s).coords[0]); q = np.array(ln.interpolate(min(ln.length, s + 0.04)).coords[0]); u = (q - p) / (np.linalg.norm(q - p) + 1e-9); o = p + np.array([-u[1], u[0]]) * side * 0.3
        if not carpark.contains(Point(o)): by.append(Point(p))
by = STRtree(by); MID = P0 + PW / 2; RD = 0.9
for g in polys(road.buffer(-MID - RD).buffer(RD, quad_segs=5)):      # (its corners eased, as a line painter takes them: straight past the little steps where a drive comes out)
    for r in (g.exterior, *g.interiors):
        ln = LineString(r.coords).simplify(0.025); n = ln.length
        if n < 4: continue
        cs = sorted({round(ln.project(Point(c)), 4) for c in ln.coords[:-1]}); ss = [cs[0]]
        for c in cs[1:] + [n + cs[0]]: k = max(1, math.ceil((c - ss[-1]) / 6)); a = ss[-1]; ss += [a + (c - a) * t / k for t in range(1, k + 1)]
        P = []
        for s in ss:
            p = np.array(ln.interpolate(s % n).coords[0]); A = np.array(ln.interpolate((s - 0.02) % n).coords[0]); B = np.array(ln.interpolate((s + 0.02) % n).coords[0]); ua, ub = ((v / (np.linalg.norm(v) + 1e-9)) for v in (p - A, B - p)); w = np.array([-(ua + ub)[1], (ua + ub)[0]]); w /= np.linalg.norm(w) + 1e-9; P.append((s, p, w / max(0.6, w @ np.array([-ua[1], ua[0]]))))
        m = P[0]; side = -1 if g.contains(Point(m[1] + m[2] * 0.05)) else 1      # (which way the kerb is)
        for (s0, p0, w0), (s1, p1, w1) in zip(P, P[1:]):
            c = Point((p0 + p1) / 2)
            if s1 - s0 < 0.01 or by.query(c.buffer(1.15), predicate='intersects').size == 0: continue
            w0, w1 = w0 * side, w1 * side; h = PW / 2; q = [p0 + w0 * h, p1 + w1 * h, p1 - w1 * h, p0 - w0 * h]; M = at(*((p0 + p1) / 2)); u0 = s0 - round(s0 / pm) * pm
            M.quad([(v[0], PY, v[1]) for v in q], (0, 1, 0), [(u0, 0), (u0 + s1 - s0, 0), (u0 + s1 - s0, PW), (u0, PW)], pl, 1); nl += 1
entry = lambda q: (lambda v: abs(v[0]) < 10.5 and -7 < v[1] < 10)(_g2(q))      # (that much is all from its photo: park_gate2.js)
shown = lambda q: (lambda v: -13 < v[0] < 12 and -53 < v[1] < 0)(_g2(q))      # (and this much is as it is in it: what stands there's put there by hand)
fives = []; FA, FB = 1.2, 0.9      # (half its length along the road, half across)
for ln, side, kind, a, b in sorted(kerbs, key=lambda k: k[3] - k[4]):
    s = a + 2
    while s < b - 2:
        p = np.array(ln.interpolate(s).coords[0]); A, B = (np.array(ln.interpolate(min(ln.length, max(0, s + d))).coords[0]) for d in (-1.6, 1.6)); u = (B - A) / (np.linalg.norm(B - A) + 1e-9); w = np.array([-u[1], u[0]]) * side; s += 2
        if np.linalg.norm(B - A) < 3.15 or entry(p): continue
        c = p - w * 1.72; box_ = Polygon([c + u * FA + w * FB, c - u * FA + w * FB, c - u * FA - w * FB, c + u * FA - w * FB])
        if not road.contains(box_.buffer(0.1)) or not road.contains(Point(p - w * 4.2)) or any(np.linalg.norm(c - g) < 34 for g in fives): continue
        t = u if np.array([u[1], -u[0]]) @ w > 0 else -u; o = np.array([t[1], -t[0]]); fives.append(c); M = at(*c)      # (t: the way you'd be driving with this kerb on your left; o: to your left)
        M.quad([((c + t * i * FA + o * j * FB)[0], PY + 0.002, (c + t * i * FA + o * j * FB)[1]) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], (0, 1, 0), [(1.25 - FA, 1.5 - FB), (1.25 + FA, 1.5 - FB), (1.25 + FA, 1.5 + FB), (1.25 - FA, 1.5 + FB)], pl, 1); s += 30
say(nl, 'pieces of yellow line,', len(fives), 'fives')
# a wall along a line: both faces, a coping on top
def runs(line, step=8):
    n = line.length; cs = sorted({0, n} | {line.project(Point(c)) for c in line.coords}); out = [cs[0]]
    for c in cs[1:]:
        k = max(1, math.ceil((c - out[-1]) / step)); a = out[-1]; out += [a + (c - a) * t / k for t in range(1, k + 1)]
    return out
def upstand(line, h, t, name, cope=None, cut=(), base=0, foot=0.7):
    ln, m = lay(name); cl, cm = lay(cope or name); ss = runs(line); Z = []
    for s in ss:
        p = np.array(line.interpolate(s).coords[0]); a = np.array(line.interpolate(max(0, s - 0.05)).coords[0]); b = np.array(line.interpolate(min(line.length, s + 0.05)).coords[0]); u = (b - a) / np.linalg.norm(b - a); w = np.array([-u[1], u[0]]); Z.append((s, p, w))
    for (s0, p0, w0), (s1, p1, w1) in zip(Z, Z[1:]):
        if any(np.linalg.norm((p0 + p1) / 2 - c) < r for c, r in cut) or not ALL.buffer(1).contains(Point((p0 + p1) / 2)): continue
        M = at(*((p0 + p1) / 2)); b = round(s0 / m) * m; u0, u1 = s0 - b, s1 - b
        for sg in (1, -1):
            a0, a1 = p0 + w0 * sg * t / 2, p1 + w1 * sg * t / 2; n = (w0 + w1) * sg; n /= np.linalg.norm(n); ys = [base, base + min(0.5, h * 0.4), h]
            for ya, yb, ca, cb in ((ys[0], ys[1], foot, 1), (ys[1], ys[2], 1, 1)): M.quad([(a0[0], ya, a0[1]), (a1[0], ya, a1[1]), (a1[0], yb, a1[1]), (a0[0], yb, a0[1])], (n[0], 0, n[1]), [(u0, ya), (u1, ya), (u1, yb), (u0, yb)], ln, [ca, ca, cb, cb])
        o = 0.06 if cope else 0; T = t / 2 + o; c0, c1, d0, d1 = p0 + w0 * T, p1 + w1 * T, p0 - w0 * T, p1 - w1 * T; H1 = h + (0.09 if cope else 0)
        M.quad([(c0[0], H1, c0[1]), (c1[0], H1, c1[1]), (d1[0], H1, d1[1]), (d0[0], H1, d0[1])], (0, 1, 0), [(u0, 0), (u1, 0), (u1, 2 * T), (u0, 2 * T)], cl, 1.08)
        if cope:
            for sg in (1, -1):
                a0, a1 = p0 + w0 * sg * T, p1 + w1 * sg * T; n = (w0 + w1) * sg; n /= np.linalg.norm(n); M.quad([(a0[0], h, a0[1]), (a1[0], h, a1[1]), (a1[0], H1, a1[1]), (a0[0], H1, a0[1])], (n[0], 0, n[1]), [(u0, 0), (u1, 0), (u1, 0.09), (u0, 0.09)], cl, 1); i0, i1 = p0 + w0 * sg * (t / 2 - 0.01), p1 + w1 * sg * (t / 2 - 0.01); M.quad([(a0[0], h, a0[1]), (a1[0], h, a1[1]), (i1[0], h, i1[1]), (i0[0], h, i0[1])], (0, -1, 0), [(u0, 0), (u1, 0), (u1, 0.07), (u0, 0.07)], cl, 0.45)
# (split at the steps, so there's a gap just their width)
def split(line, gaps):
    out = []; a = 0
    for s, r in sorted(gaps): out.append((a, s - r)); a = s + r
    out.append((a, line.length)); return [substring(line, p, q) for p, q in out if q - p > 0.05]
SW = 1.5; gaps = [(wall.project(Point(p)), SW) for p, n in steps]
for w in split(wall, gaps): upstand(w, WH, WT, 'render', 'kerb', base=-0.3)
# the steps: from the top of the bank, through the wall, down on to the sand
TOP = lie.CREST; NS, RISE, TREAD = 13, TOP / 13, 0.29; sl, sm = lay('slabs'); rl, rm = lay('render'); STEP = []
for p, n in steps:
    u = np.array([-n[1], n[0]]); M = at(*p); run = NS * TREAD; top = 0.55; X = lambda a, b: p + u * a + n * b
    tn = wayturn(Point(p)); slabuv = lambda q: (lambda U: [tuple(v) for v in U - np.round(U.mean(0) / sm) * sm])(np.array([(a[0] * math.cos(tn) - a[1] * math.sin(tn), a[0] * math.sin(tn) + a[1] * math.cos(tn)) for a in q]))      # (the landing's slabs carry on the path's)
    for sg in (-1,):
        for k in range(NS):
            y = TOP - k * RISE; b0, b1 = top + k * TREAD, top + (k + 1) * TREAD; q = [X(-SW, sg * b0), X(SW, sg * b0), X(SW, sg * b1), X(-SW, sg * b1)]; yy = y - RISE
            M.quad([(q[0][0], yy, q[0][1]), (q[1][0], yy, q[1][1]), (q[2][0], yy, q[2][1]), (q[3][0], yy, q[3][1])], (0, 1, 0), [(0, 0), (2 * SW, 0), (2 * SW, TREAD), (0, TREAD)], sl, [0.8, 0.8, 1.1, 1.1])
            M.quad([(q[0][0], yy, q[0][1]), (q[1][0], yy, q[1][1]), (q[1][0], y, q[1][1]), (q[0][0], y, q[0][1])], (n[0] * sg, 0, n[1] * sg), [(0, 0), (2 * SW, 0), (2 * SW, RISE), (0, RISE)], sl, 0.85)
    q = [X(-SW, -top), X(SW, -top), X(SW, top), X(-SW, top)]; M.quad([(a[0], TOP + 0.012, a[1]) for a in q], (0, 1, 0), slabuv(q), sl, TINT.get('wallpath', 1))
    for sd in (1, -1):      # the side walls, sloping with the steps, standing a hand's rail higher
        for sg in (-1,):
            pr = [(-0.45, TOP + 0.95), (top, TOP + 0.95), (top + run, 0.95), (top + run + 0.25, 0.95)]
            for (a, ya), (b, yb) in zip(pr, pr[1:]):
                for face in (1, -1):
                    o = sd * (SW + 0.12) + face * 0.12; A, B = X(o, sg * a), X(o, sg * b); nn = u * face; M.quad([(A[0], -0.6, A[1]), (B[0], -0.6, B[1]), (B[0], yb, B[1]), (A[0], ya, A[1])], (nn[0], 0, nn[1]), [(a, 0), (b, 0), (b, yb), (a, ya)], rl, [0.75, 0.75, 1, 1])
                A, B, C_, D_ = X(sd * (SW + 0.0), sg * a), X(sd * SW, sg * b), X(sd * (SW + 0.24), sg * b), X(sd * (SW + 0.24), sg * a); ny = np.array([0, 1.0, 0]); M.quad([(A[0], ya, A[1]), (B[0], yb, B[1]), (C_[0], yb, C_[1]), (D_[0], ya, D_[1])], tuple(ny), [(a, 0), (b, 0), (b, .24), (a, .24)], lay('kerb')[0], 1.1)
            e = top + run + 0.25; A, B = X(sd * SW, sg * e), X(sd * (SW + 0.24), sg * e); M.quad([(A[0], -0.6, A[1]), (B[0], -0.6, B[1]), (B[0], 0.95, B[1]), (A[0], 0.95, A[1])], (n[0] * sg, 0, n[1] * sg), [(0, 0), (.24, 0), (.24, .95), (0, .95)], rl, 0.95)
    STEP.append([round(float(v), 2) for v in (p[0], p[1], n[0], n[1])])
# the wall's foot on the beach side: sloping slabs, for the sea to run up
APR = [(0.24, 1.55), (2.75, -0.4)]
for w in split(wall, [(g[0], SW + 0.02) for g in gaps]):
    ss = runs(w); Z = []
    for q in ss:
        p = np.array(w.interpolate(q).coords[0]); a, b = np.array(w.interpolate(max(0, q - 0.05)).coords[0]), np.array(w.interpolate(min(w.length, q + 0.05)).coords[0]); a = (p - a) / (np.linalg.norm(p - a) or 1); b = (b - p) / (np.linalg.norm(b - p) or 1); u = a + b; u /= np.linalg.norm(u); o = np.array([-u[1], u[0]]) * -land; e = np.array([-(a if a.any() else b)[1], (a if a.any() else b)[0]]) * -land; Z.append((q, p, o / max(0.5, o @ e)))
    for (s0, p0, o0), (s1, p1, o1) in zip(Z, Z[1:]):
        if s1 - s0 < 0.02: continue
        (d0, y0), (d1, y1) = APR; L_ = math.hypot(d1 - d0, y0 - y1); n = (o0 + o1); n /= np.linalg.norm(n); b0 = round(s0 / sm) * sm; at(*((p0 + p1) / 2)).quad([((p0 + o0 * d1)[0], y1, (p0 + o0 * d1)[1]), ((p1 + o1 * d1)[0], y1, (p1 + o1 * d1)[1]), ((p1 + o1 * d0)[0], y0, (p1 + o1 * d0)[1]), ((p0 + o0 * d0)[0], y0, (p0 + o0 * d0)[1])], (n[0] * (y0 - y1) / L_, (d1 - d0) / L_, n[1] * (y0 - y1) / L_), [(s0 - b0, 0), (s1 - b0, 0), (s1 - b0, L_), (s0 - b0, L_)], sl, [0.72, 0.72, 0.95, 0.95])
apron = wall.buffer(-land * 2.75, single_sided=True, join_style='mitre')
# where the dike goes under a road: a low concrete wall across the end of it, and the mouth of the pipe
PK = dress.Kit(at, lay); dk = lay('c:0a0c0d')[0]; pipes = []
for c, n, hw in HEADS:
    u = np.array([-n[1], n[0]]); ry = math.atan2(-u[1], u[0]); PK.box(*(c + n * 0.14), ry, 2 * hw, 0.3, -2.0, lie.LIP, 'render', 0.72, 'kerb', 0.95, foot=0.5); PK.box(*(c + n * 0.14), ry, 2 * hw + 0.1, 0.4, lie.LIP, lie.LIP + 0.09, 'kerb', 0.95, foot=0.95)
    M = at(*c); cy, RO, RI, out = -1.2, 0.56, 0.45, 0.32; A = [2 * math.pi * k / 18 for k in range(19)]; X = lambda r, a, b: (*(c + u * (r * math.cos(a)) - n * b)[:1], cy + r * math.sin(a), *(c + u * (r * math.cos(a)) - n * b)[1:]); f = (-n[0], 0, -n[1])
    for a0, a1 in zip(A, A[1:]):
        am = (a0 + a1) / 2; o = (u[0] * math.cos(am), math.sin(am), u[1] * math.cos(am))
        M.quad([X(RO, a0, 0), X(RO, a1, 0), X(RO, a1, out), X(RO, a0, out)], o, [(0, 0), (.2, 0), (.2, .3), (0, .3)], rl, 0.8); M.quad([X(RI, a0, out), X(RI, a1, out), X(RO, a1, out), X(RO, a0, out)], f, [(0, 0), (.2, 0), (.2, .1), (0, .1)], rl, 0.95)
        M.quad([X(RI, a0, out), X(RI, a1, out), X(RI, a1, 0.02), X(RI, a0, 0.02)], (-o[0], -o[1], -o[2]), [(0, 0), (.2, 0), (.2, .3), (0, .3)], rl, [0.4, 0.4, 0.1, 0.1]); M.quad([X(0, a0, 0.02), X(RI, a0, 0.02), X(RI, a1, 0.02), X(0, a1, 0.02)], f, [(0, 0)] * 4, dk, 1)
    pipes.append(LineString([tuple(c + n * 0.14 - u * hw), tuple(c + n * 0.14 + u * hw)]).buffer(0.2, cap_style='flat'))
for c, n, hw in HEADS:      # (and a railing along the top, where there's a road)
    u = np.array([-n[1], n[0]])
    if wall.distance(Point(c)) > 12: PK.fence(c + n * 0.34 - u * (hw + 3.2), c + n * 0.34 + u * (hw + 3.2), 'rail', random.Random(5))
say('walls, steps, banks')
# ---- the gardens' own things; the covers in the road; hedgerows round the fields; the bases laid out for the homes to come
PART = 'n'; KIT = dress.Kit(at, lay, G.y); GD['K'].play(KIT); rg = random.Random(23); nc = 0; road_p = L['road'].buffer(-0.7); prepare(road_p)
for ln, side, kind, a, b in kerbs:
    s = a + rg.uniform(4, 16)
    while s < b - 2:
        p = np.array(ln.interpolate(s).coords[0]); q = np.array(ln.interpolate(min(ln.length, s + 0.05)).coords[0]); u = (q - p) / (np.linalg.norm(q - p) + 1e-9); w = -np.array([-u[1], u[0]]) * side; ry = math.atan2(-u[1], u[0])
        if kind == 2 and L['road'].contains(Point(p + w * 1.0)):      # a gully by the kerb: its frame, the dark of it, its bars
            c = p + w * 0.235; KIT.flat(*c, ry, 0.46, 0.44, 0.006, 'c:5a5d60'); KIT.flat(*c, ry, 0.39, 0.37, 0.008, 'c:131516'); [KIT.flat(*(c + u * t), ry, 0.022, 0.37, 0.011, 'c:6f7376') for t in (-0.14, -0.07, 0, 0.07, 0.14)]; nc += 1
        c = p + w * rg.uniform(2.3, 3.0) + u * 3
        if road_p.contains(Point(c)) and rg.random() < 0.55: KIT.disc(*c, 0.36, 0.004, 'c:55585b', 1, 14, 0.31); KIT.disc(*c, 0.31, 0.004, 'c:3b3e41', 1, 14); [KIT.flat(*(c + np.array([i, j]) * 0.13), 0, 0.075, 0.075, 0.006, 'c:606467') for i, j in ((-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1))]; nc += 1
        s += rg.uniform(26, 44)
for h in H:      # (and a lid or two in the drives)
    r = random.Random(h['i'] * 3 + 2)
    if h['dw'] > 2.6 and r.random() < 0.55:
        x, z = h['at'](h['ds'] * (h['L'] / 2 + r.uniform(0.6, h['dw'] - 0.6)), r.uniform(4.2, 8.0))
        if L['drive'].contains(Point(x, z).buffer(0.45)): KIT.flat(x, z, h['ry'], 0.66, 0.5, 0.004, 'c:6d7073'); KIT.flat(x, z, h['ry'], 0.61, 0.45, 0.006, 'c:3f4245'); KIT.flat(x, z, h['ry'], 0.59, 0.43, 0.008, 'paving', 0.86); nc += 1
rows = []; hedged = []; e1, e2 = (C4[1] - C4[0]), (C4[2] - C4[1]); W1, W2 = np.linalg.norm(e1), np.linalg.norm(e2); e1, e2 = e1 / W1, e2 / W2
wild = unary_union([L['rough'], L['meadow'], L['future'], L['track']]); off = unary_union([L['track'].buffer(1.6), L['road'].buffer(3.2), L['drive'].buffer(3), L['cars'].buffer(3), unary_union(feet).buffer(13), zones.buffer(1.2), L['reeds'].buffer(1.5), unary_union(Q['builds'] + Q['whites'] + [Polygon()]).buffer(7), L['sand'].buffer(3), L['pool'].buffer(6), L['future'].buffer(-3), NP.buffer(12)]); prepare(off)
for d in (12.5,): rows += [(LineString(page.buffer(-d, join_style='mitre').exterior.coords), 1.75, 1.3, 0)]      # (all round the edge of the map)
for v in (0.17, 0.34, 0.5, 0.67, 0.83): rows.append((LineString([C4[0] + e2 * W2 * v, C4[1] + e2 * W2 * v]), rg.uniform(1.2, 1.6), 1.0, 1))
for v in (0.1, 0.21, 0.33, 0.45, 0.6, 0.78): rows.append((LineString([C4[0] + e1 * W1 * v, C4[0] + e1 * W1 * v + e2 * W2]), rg.uniform(1.2, 1.6), 1.0, 1))
rows.append((LineString(L['future'].buffer(0.8).exterior.coords) if L['future'].geom_type == 'Polygon' else LineString([(0, 0), (0, 0.1)]), 1.2, 0, 2))
nh = 0; HT = []
for ln, hh, dd, gate in rows:
    for g in polys(wild) and [q for q in getattr(ln.intersection(wild).difference(off), 'geoms', [ln.intersection(wild).difference(off)]) if q.geom_type == 'LineString' and q.length > 6]:
        s = 0.0
        while s < g.length - 3:
            n = min(g.length - s, rg.uniform(24, 60)); sub = substring(g, s, s + n).simplify(0.2); s += n + (rg.uniform(3.4, 7) if gate == 1 else 0.0 if gate == 0 else 4.0 if rg.random() < 0.3 else 0)
            for a, b in zip(sub.coords, sub.coords[1:]):
                a, b = np.array(a), np.array(b); Lh = np.linalg.norm(b - a); m = max(1, math.ceil(Lh / 20))
                for t in range(m):
                    p, q = a + (b - a) * t / m, a + (b - a) * (t + 1) / m
                    if gate == 2: KIT.fence(p, q, 'post', rg)
                    else: KIT.hedge(p, q, hh, dd, rg, rg.uniform(0.8, 1.05), step=2.1)
                    nh += np.linalg.norm(q - p)
                hedged.append(LineString([a, b]).buffer(max(0.12, dd * 0.42), cap_style='flat'))
                if gate < 2:
                    t = rg.uniform(3, 12)
                    while t < Lh - 2: HT.append(a + (b - a) * t / Lh); t += rg.uniform(7, 19)
rb = random.Random(41); GA = np.array([GATE['x'], GATE['z']]); slab_ = lambda d, g=GATE, r=bound.WING + 1.4: Polygon([np.array([g['x'], g['z']]) + g['u'] * a * (g['w'] / 2 + r) + g['n'] * b * d for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); gateland = slab_(9).union(slab_(7, GATE2, 4.6)); BUSH = []; nb = 0
open_ = unary_union([L['road'].buffer(0.75), L['drive'].buffer(0.6), L['path'].buffer(0.5), L['cars'].buffer(0.6), L['track'].buffer(1.1), ramp.buffer(1.1), streams.buffer(0.9), slab_(0.6), slab_(1.2, GATE2, 4.6)] + [f.buffer(0.7) for f in feet])
low_ = lambda p: 0.66 + 0.34 * min(1, max(0, (wall.distance(Point(p)) - 100) / 40))      # (low enough along the sea's side of the park to see over, to the hill and the wall)
for e in EDGES:
    for g in [q for q in getattr(e.difference(open_), 'geoms', [e.difference(open_)]) if q.geom_type == 'LineString' and q.length > 1.2]:
        for a, b in zip(g.coords, g.coords[1:]):
            a, b = np.array(a), np.array(b); Lh = np.linalg.norm(b - a); m = max(1, math.ceil(Lh / 9)); u = (b - a) / (Lh + 1e-9); w = np.array([-u[1], u[0]])
            for t in range(m): KIT.hedge(a + (b - a) * t / m, a + (b - a) * (t + 1) / m, rb.uniform(1.75, 1.95) * low_(a + (b - a) * (t + 0.5) / m), 1.25, rb, rb.uniform(0.78, 1.0), step=0.9, rough=1.7)
            t = rb.uniform(0.2, 0.8)
            while t < Lh - 0.2: BUSH.append((*(a + u * t + w * rb.choice((-1, 1)) * rb.uniform(0.12, 0.42)), rb.uniform(0, 6.28), rb.uniform(1.55, 2.25) * low_(a + u * t), rb.randint(1, 3))); t += rb.uniform(1.1, 2.0)
            hedged.append(LineString([a, b]).buffer(0.62, cap_style='flat')); nb += Lh
say(round(nb), 'm of hedge round the community,', len(BUSH), 'bushes in it')
hedged = unary_union(hedged); bases_ = []; bases = []; fu = L['future'].buffer(-6)
if not fu.is_empty:      # (the ground set aside: concrete bases in rows, a post at the corner of each)
    q = max(polys(L['future']), key=lambda g: g.area).simplify(2).minimum_rotated_rectangle; c = np.array(q.exterior.coords)[:4]; a, b = (c[1] - c[0], c[3] - c[0]) if np.linalg.norm(c[1] - c[0]) > np.linalg.norm(c[3] - c[0]) else (c[3] - c[0], c[1] - c[0]); la, lb = np.linalg.norm(a), np.linalg.norm(b); a, b = a / la, b / lb; ry = math.atan2(-a[1], a[0])
    for i in range(int(la // 24)):
        for j in range(int(lb // 15)):
            o = c[0] + a * (14 + i * 24) + b * (10 + j * 15)
            if rg.random() < 0.72 and fu.contains(Point(o).buffer(8)): KIT.box(*o, ry, 15.5, 6.8, 0, 0.12, 'slabs', 0.82, foot=0.6, far=True); [KIT.box(*(o + a * x * 8.1 + b * z * 3.8), ry, 0.07, 0.07, 0, 0.95, 'timber', 0.9) for x in (-1, 1) for z in (-1, 1)]; bases.append(o); bases_.append(affinity.rotate(box(o[0] - 7.9, o[1] - 3.6, o[0] + 7.9, o[1] + 3.6), -math.degrees(ry)))
PART = 'f'
for q in KIT.far:
    if q[0] == 'roof':
        _, x, z, ry, w, d, h, top, nm = q; c, k = math.cos(ry), math.sin(ry); P = lambda a, b, y: (x + a * c + b * k, y, z - a * k + b * c); a, b = w / 2, d / 2; ql = math.hypot(a, top - h); ny, nr = a / ql, (top - h) / ql; M = at(x, z); l = lay(nm)[0]
        for g in (1, -1): M.quad([P(g * a, b, h), P(g * a, -b, h), P(0, -b, top), P(0, b, top)], (g * nr * c, ny, -g * nr * k), [(0, 0), (d, 0), (d, ql), (0, ql)], l, 1.0)
    else: x, z, ry, w, d, y0, y1, nm, t, top, tt = q; KIT.plain(x, z, ry, w, d, y0, y1, nm, t, top, tt)
PART = 'c'
say(nc, 'covers and gullies;', round(nh), 'm of hedge and rail round the fields;', len(bases), 'bases')
# ================================================================ what stands about
things = []; posts = []      # [id, x, z, turn, size, tint]; [x, z, r] to walk round
def put(id, x, z, ry=0.0, s=1.0, t=0, r=0.0): things.append((id, x, z, ry, s, t)); (posts.append((x, z, r)) if r else None)
[put('op-shrub-%d' % b[4], b[0], b[1], b[2], b[3], rb.randrange(256)) for b in BUSH]; lawnish = unary_union([L['lawn'], L['rough'], L['meadow'], L['future'], L['poolside'], L['reeds']]); solid = unary_union([p for h in H for p in h['solid']] + Q['builds'] + Q['whites'] + [NP]); GSOL = unary_union(GD['solids'] + [hedged]); keepoff = unary_union([GD['taken'].buffer(0.1), L['track'], hedged, L['gravel'], L['slab'], L['bed'], L['drive'], L['path'], L['road'], L['cars'], streams, wallp.buffer(5), L['pool'], L['wallpath'], gateland]); prepare(lawnish); solidT = dress.Tiles(solid); keepT = dress.Tiles(keepoff)
clear = lambda x, z, r: lawnish.contains(Point(x, z)) and solidT.far(Point(x, z), r) and keepT.far(Point(x, z), r)
carsolid = []; takenT = dress.Tiles(GD['taken']); carland = dress.Tiles(L['drive'].union(L['lawn']).buffer(0.2))
# a car's clear of everything: people's decks and their railings, sheds, hedges, posts. There's room to stand by one of its front doors, and it can be driven straight out to the road (any of them can be: js/xmas/dream)
carno = dress.Tiles(unary_union([p for h in H for p in h['solid']] + Q['builds'] + Q['whites'] + [GSOL] + [Point(p[0], p[1]).buffer(max(0.18, p[2]), quad_segs=2) for p in GD['posts']])); driveT = dress.Tiles(L['drive']); wayout = dress.Tiles(L['road'].union(L['cars']))
def stood(x, z, ry, x0=-1.0, z0=-2.27, x1=1.0, z1=2.27): return affinity.rotate(affinity.translate(box(x0, z0, x1, z1), x, z), -math.degrees(ry), origin=(x, z))
def inway(q, r=0.0): return carno.within(q, 0.0) or any(q.dwithin(c, r) for c in carsolid)
def getsout(x, z, ry):
    for d in (1, -1):
        for k in range(1, 24):
            a, b = sorted((d * (1.27 + k), d * (2.27 + k)))
            if inway(stood(x, z, ry, -0.97, a, 0.97, b)): break
            if wayout.within(stood(x, z, ry, -0.6, a, 0.6, b), 0.0): return True
    return False
def byside(x, z, ry, s): return not inway(stood(x, z, ry, *((-1.85, -0.9, -0.9, 0.9) if s < 0 else (0.9, -0.9, 1.85, 0.9))))
def parkit(x0, z0, ry, outs=(1, -1)):      # (where it was going to go if that's all right, else the nearest place on the drive that is; nowhere: None)
    c, s = math.cos(ry), math.sin(ry)
    for _, dx, dz in sorted((abs(dz) * 0.4 + abs(dx) * 0.44, dx, dz) for o in outs for dx in [i * 0.2 * o for i in range(-3 if len(outs) == 1 else 0, 14)] for dz in range(-16, 21)):
        x, z = x0 + dx * c + dz * 0.4 * s, z0 - dx * s + dz * 0.4 * c; q = stood(x, z, ry, -1.05, -2.3, 1.05, 2.3)
        if takenT.within(q, 0.0) or inway(stood(x, z, ry), 0.7) or wayout.within(q, 0.0) or driveT.clip(stood(x, z, ry, -0.92, -2.1, 0.92, 2.1)).area < 6.95 or carland.clip(q).area < 0.995 * q.area: continue
        if getsout(x, z, ry) and (byside(x, z, ry, -1) or byside(x, z, ry, 1)): return x, z
    return None
INSIDE = [(*_w2(a, b), GATE2['ry'] + math.pi, t) for a, b, t in ((5.0, -28.6, 16), (4.75, -35.2, 54), (4.5, -42.0, 33))]      # (nose to tail on the paving on the right as you look in through the black gates, their backs to you: a white one, a dark one, a big white one, as in the photo)
for x, z, r, t in club.CARS + INSIDE: put('car', x, z, r, 1.0, t); carsolid.append(affinity.rotate(affinity.translate(box(-0.95, -2.15, 0.95, 2.15), x, z), -math.degrees(r), origin=(x, z)))      # (in the car park by the clubhouse)
[KIT.fence(p, q, 'post', random.Random(i)) for i, f in enumerate(club.FENCES) for p, q in zip(f, f[1:])]
nocar = 0
for h in H:      # a car on some drives; shrubs along the home's far end and its back; a planter
    r = random.Random(h['i'] * 7 + 1); s = h['ds']; nn = 1 if h['dw'] > 5.2 and r.random() < 0.3 else 0
    if h['dw'] >= 2.7 and r.random() < 0.62:
        w = min(h['dw'], 3.2); x, z = h['at'](s * (h['L'] / 2 + w / 2 + 0.1), r.uniform(-0.6, 1.8)); fl = r.choice((0, math.pi)); cb = affinity.rotate(affinity.translate(box(-1.05, -2.3, 1.05, 2.3), x, z), -math.degrees(h['ry']), origin=(x, z))
        if takenT.within(cb, 0.0): x, z = h['at'](s * (h['L'] / 2 + w / 2 + 0.1), 2.9); cb = affinity.rotate(affinity.translate(box(-1.05, -2.3, 1.05, 2.3), x, z), -math.degrees(h['ry']), origin=(x, z))
        if takenT.within(cb, 0.0) or not carland.clip(cb).area > 0.995 * cb.area: continue
        at = parkit(x, z, h['ry'], (s,)); tint = r.randrange(1 << 12); tint = tint & ~15 | 10 if math.hypot(x + 184.61, z - 80.2) < 1 else tint; nocar += at is None; x, z = at or (x, z); fl = math.pi - fl if byside(x, z, h['ry'], -1 if fl else 1) and not byside(x, z, h['ry'], 1 if fl else -1) else fl      # (the one past the pool is dark red, in the photo. The driver's door, on its right, is on the side there's room to get to it)
        if at: put('car', x, z, h['ry'] + fl, 1.0, tint); carsolid.append(affinity.rotate(affinity.translate(box(-0.95, -2.15, 0.95, 2.15), x, z), -math.degrees(h['ry']), origin=(x, z)))
    e = -s
    for t in (-2.6, -0.2, 2.3):
        if r.random() < 0.7:
            x, z = h['at'](e * (h['L'] / 2 + 0.75), t + r.uniform(-0.4, 0.4))
            if clear(x, z, 0.3): put('op-shrub-%d' % r.randint(1, 3), x, z, r.uniform(0, 6.28), r.uniform(0.75, 1.15), r.randrange(256))
for t in GD['things']: put(t[0] + ('+' if len(t) > 6 else ''), *t[1:6])
posts += GD['posts']; say(len(carsolid), 'cars;', nocar, 'drives with no room for theirs')
# (by the homes you see through the black gates, from the photo: big dark tubs with palms in against the white one, and pots at the foot of the deck on the left)
PART = 'n'
for a, b, r_, h_, col, what, k_, t_ in ((8.15, -25.6, 0.42, 0.68, 'c:34383b', 'op-palm-2++', 0.62, 0), (8.25, -29.4, 0.38, 0.68, 'c:34383b', 'op-palm-1++', 0.7, 0), (8.3, -31.4, 0.27, 0.36, 'c:3b4045', 'posy+', 1.2, 20), (-7.75, -27.2, 0.3, 0.42, 'c:2b2e30', 'op-baytree+', 0.85, 0), (-8.6, -29.0, 0.24, 0.36, 'c:8d8f90', 'posy+', 1.3, 90), (-6.7, -30.2, 0.24, 0.36, 'c:a4583a', 'posy+', 1.2, 160), (-5.6, -33.0, 0.24, 0.36, 'c:cfc4ad', 'posy+', 1.3, 33), (-5.35, -36.8, 0.26, 0.36, 'c:a4583a', 'posy+', 1.2, 71)):
    x, z = _w2(a, b); KIT.pot(x, z, r_, h_, col, 1, square=h_ > 0.5, ry=GATE2['ry']); put(what, x, z, a, k_, t_); posts.append((x, z, r_))
PART = 'c'
say('..low lights down the ')
# low lights down the roads, on the grass just back from the kerb; a planter by some of the homes' decks
low = []; lamps = []; inpark = unary_union([h['foot'] for h in homes if 'foot' in h]).buffer(45); prepare(inpark); hardby = unary_union([L['drive'], L['path'], L['cars']]); hardT = dress.Tiles(hardby); roadT = dress.Tiles(L['road']); streamT = dress.Tiles(streams); signT = dress.Tiles(unary_union([L['drive'], L['path'], L['road'], L['cars'], streams, wallp.buffer(5), L['pool'], L['wallpath']]))
for ln, side, kind, a, b in sorted([k for k in kerbs if k[2] == 2], key=lambda k: k[3] - k[4]):
    s = a + 0.8
    while s < b - 0.6:
        p = np.array(ln.interpolate(s).coords[0]); q = np.array(ln.interpolate(min(ln.length, s + 0.05)).coords[0]); u = (q - p) / (np.linalg.norm(q - p) + 1e-9); w = np.array([-u[1], u[0]]) * side; g = p + w * 0.42
        if inpark.contains(Point(g)) and not entry(g) and not shown(g) and all((g[0] - l[0]) ** 2 + (g[1] - l[1]) ** 2 > 15 ** 2 for l in low) and solidT.far(Point(g), 0.7) and roadT.far(Point(g), 0.3) and hardT.far(Point(g), 0.35): 
            low.append(g); s += 15
            if all((g[0] - l[0]) ** 2 + (g[1] - l[1]) ** 2 > 42 ** 2 for l in lamps): lamps.append((g[0], g[1], math.atan2(-w[0], -w[1]))); posts.append((g[0], g[1], 0.14))      # (every so often it's a tall lantern: park_lamps.js)
            else: put('op-bollard', g[0], g[1], math.atan2(-w[0], -w[1]), 1, 0, 0.12)
        else: s += 0.8
for h in H:
    r = random.Random(h['i'] * 13 + 5)
    for k in range(r.choice((0, 0, 1, 1, 2))):
        x, z = h['at'](r.uniform(-0.42, 0.42) * h['L'], r.uniform(6.75, 7.1))
        if clear(x, z, 0.42) and all((x - l[0]) ** 2 + (z - l[1]) ** 2 > 1.6 ** 2 for l in low): put('op-planter', x, z, h['ry'], 1, 0, 0.42); low.append((x, z))
say('..the maps own trees')
# the map's own trees: each clump a few trees together
PXT = [(1081,728,13,0),(1139,723,12,0),(1169,721,12,0),(1207,722,10,0),(1229,722,11,0),(1328,727,13,1),(1343,727,12,1),(1290,770,10,1),(1427,686,12,0),(1440,692,8,0),(1422,640,7,0),(1517,656,17,0),(1515,684,17,0),(1558,636,16,1),(1557,660,15,1),(1552,682,15,1),(1484,727,15,1),(1514,728,15,0),(1509,769,9,0),(1643,681,14,1),(1675,670,19,0),(1711,671,18,0),(1758,660,24,0),(1642,739,20,0),(1684,737,20,0),(1726,744,18,0),(1762,741,15,1),(1443,794,11,1),(1441,858,18,0),(1349,926,15,1),(1551,918,19,0),(1576,931,18,0),(1594,989,16,0),(1554,1188,19,0),(1521,1212,18,0),(1319,1255,21,0),(1331,1290,21,0),(1356,1318,14,1),(1356,1336,13,1)]
k = 741.12 / 1904; tpos = []
_open = wallF.buffer(70).union(L['pool'].buffer(60)); prepare(_open)      # (no trees by the sea wall or in front of the pool: the photo looks right over the park to the water)
def tree(x, z, big, t):
    if club.KEEP.contains(Point(x, z)) or _open.contains(Point(x, z)): return
    if entry((x, z)) or any((x - a) ** 2 + (z - b) ** 2 < 3.4 ** 2 for a, b in tpos): return
    tpos.append((x, z)); put('op-tree-1' if big else 'op-tree-2', x, z, rnd.uniform(0, 6.28), rnd.uniform(0.45, 0.85), t, 0.3)      # (3 to 6 m: they come up to about the roofs)
for px, py, r, light in PXT:
    c = F(np.array([px * k, py * k])); R = r * k * S
    for a in range(max(1, int(R / 1.6))):
        q = c + (np.array([math.cos(a * 2.4), math.sin(a * 2.4)]) * R * 0.72 * math.sqrt(a / max(1, R / 1.6)))
        if clear(q[0], q[1], 0.7): tree(q[0], q[1], not light or a % 3 == 0, 200 if light else 60)
_c2, _s2 = math.cos(GATE2['ry']), math.sin(GATE2['ry']); _by = sorted(((GATE2['x'] + a * _c2 + b * _s2, GATE2['z'] - a * _s2 + b * _c2) for a in np.arange(6, 12, 0.4) for b in np.arange(1.5, 7.5, 0.4)), key=lambda q: (q[0] - GATE2['x'] - 7.8 * _c2 - 4 * _s2) ** 2 + (q[1] - GATE2['z'] + 7.8 * _s2 - 4 * _c2) ** 2); _by = next((q for q in _by if clear(q[0], q[1], 0.6)), None)
if _by: tpos.append(_by); put('op-tree-1', _by[0], _by[1], 1.0, 1.2, 60, 0.3); say('the tree by the entrance', np.round(_g2(_by), 1))      # (hanging over from the right as you come up to the real entrance)
say('..trees and thickets o')
# trees and thickets out past the homes, thicker away from the roads; a few small ones down the grass strips and by the water
country = L['rough'].union(L['meadow']).difference(unary_union(feet).buffer(12)).difference(L['road'].buffer(3.5)).difference(zones.buffer(0.8)).difference(L['sand'].buffer(12)); prepare(country); bx = page.buffer(60).bounds
for _ in range(2600):
    x, z = rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3]); d = min(99, unary_union(feet).distance(Point(x, z))) if False else None
    if math.sin(x * 0.031) + math.sin(z * 0.027 + 1.3) + math.sin((x + z) * 0.019) < 0.15 + rnd.random() * 1.6: continue
    if country.contains(Point(x, z)) and clear(x, z, 1.5): tree(x, z, rnd.random() < 0.6, rnd.randrange(256))
_c = [q for q in (np.array([rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3])]) for _ in range(400)) if country.contains(Point(q).buffer(9))][:26]
for q in _c:      # (copses out in the fields, brambles under them)
    for a in range(rnd.randint(6, 13)):
        p = q + np.array([math.cos(a * 2.4), math.sin(a * 2.4)]) * (2.2 + 2.3 * math.sqrt(a) + rnd.uniform(-0.6, 0.6))
        if clear(p[0], p[1], 1.2): tree(p[0], p[1], rnd.random() < 0.65, rnd.randrange(256))
        p = p + np.array([rnd.uniform(-2, 2), rnd.uniform(-2, 2)]); (clear(p[0], p[1], 0.8) and rnd.random() < 0.6 and put('op-shrub-%d' % rnd.choice((1, 3)), p[0], p[1], rnd.uniform(0, 6.28), rnd.uniform(1.0, 1.9), rnd.randrange(256)))
for p in HT:
    if roadT.far(Point(p), 4): tree(p[0], p[1], rnd.random() < 0.5, rnd.randrange(256))
mead_ = L['meadow']; prepare(mead_)
for _ in range(12000):      # thickets, brambles and tall grass out in the rough: most of it where there's somebody to see it
    x, z = rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3]); w_ = math.sin(x * 0.047 + 2) + math.sin(z * 0.041) + math.sin((x - z) * 0.023)
    if w_ < rnd.random() * 1.9 or not country.contains(Point(x, z)): continue
    if rnd.random() < 0.22: (clear(x, z, 0.9) and put('op-shrub-%d' % rnd.choice((1, 3, 3)), x, z, rnd.uniform(0, 6.28), rnd.uniform(1.2, 2.2), rnd.randrange(256)))
    elif mead_.contains(Point(x, z)) and clear(x, z, 0.4): put('op-grass', x, z, rnd.uniform(0, 6.28), rnd.uniform(0.7, 1.2), rnd.randrange(256))
# the dike (from the photo of it): between the two roads it's a thicket of willow, over the water and all; open golden grass everywhere else along it, with a clump here and there
_off = L['road'].buffer(2.4).union(unary_union(feet).buffer(4)); nw = 0
for g in polys(streams):
    mid_ = -100 < g.bounds[0] < -90; zm_ = (g.bounds[1] + g.bounds[3]) / 2; land_ = g.buffer(6.2 if mid_ else 5).difference(_off); prepare(land_); bx_ = land_.bounds; got = []
    for _ in range(int(land_.area * 2.5)):
        x, z = rnd.uniform(bx_[0], bx_[2]), rnd.uniform(bx_[1], bx_[3]); keep_ = min(1.0, max(0.3, 1.25 - max(0, x - 30) / 150)) if mid_ else 0.16
        if mid_: keep_ *= 0.8
        if mid_: _q = g.intersection(LineString([(x, bx_[1] - 5), (x, bx_[3] + 5)])); zm_ = _q.centroid.y if not _q.is_empty else zm_
        if mid_ and z > zm_ + 0.8: keep_ *= 0.12      # (the photo: it's all along the one bank; the other's open golden grass with the odd bush)
        if not land_.contains(Point(x, z)) or any((x - a) ** 2 + (z - b) ** 2 < (3.0 if mid_ else 6.5) ** 2 for a, b in got): continue
        got.append((x, z))
        if rnd.random() < keep_ and clear(x, z, 0.5) and not entry((x, z)) and not club.KEEP.contains(Point(x, z)): _r = rnd.random(); put('pk-willow' if _r < 0.8 or not mid_ and _r < 0.9 else 'pk-gold' if _r < 0.93 else 'pk-ash', x, z, rnd.uniform(0, 6.28), (rnd.uniform(1.2, 1.65) if rnd.random() < 0.2 else rnd.uniform(0.4, 1.05)) if mid_ else rnd.uniform(0.4, 0.8), rnd.randrange(256), 0.3); tpos.append((x, z)); nw += 1
say(nw, 'willows along the dike')
for x, z, s, t_ in ((-133.8, 74.8, 1.7, 90), (-151.9, 72.4, 0.6, 230)): put('pk-gold', x, z, 1.0, s, t_, 0.3); tpos.append((x, z))
for k_, x, z, r_, s, t_ in getattr(club, 'TREES', ()): put(k_, x, z, r_, s, t_, 0.25 if k_ in ('pk-gold', 'pk-sage') else 0.35); tpos.append((x, z))      # (round the pool and the clubhouse: where they stand in the photos)
strips = unary_union([p for p in Q['plots'] if not any(p.contains(Point(h['x'], h['z'])) for h in homes)] + [L['reeds']]).difference(streams.buffer(20)); prepare(strips); bx = strips.bounds
for _ in range(5000):
    x, z = rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3])
    if strips.contains(Point(x, z)) and streamT.far(Point(x, z), lie.BANK + 0.4) and clear(x, z, 1.6) and all((x - a) ** 2 + (z - b) ** 2 > 11 ** 2 for a, b in tpos): tree(x, z, False, rnd.randrange(256))
say('..reeds along the bank')
# reeds along the banks, tufts in the rough, benches looking at the water
reed = L['reeds'].union(streams.buffer(1.2).difference(streams).intersection(lawnish)); prepare(reed); n = 0
for g in polys(reed):
    bx = g.bounds
    for _ in range(int(g.area / 2.3)):
        x, z = rnd.uniform(bx[0], bx[2]), rnd.uniform(bx[1], bx[3]); _s = math.sin((x * 0.42 - z * 0.9) * 0.8 + 1.7 * math.sin((x * 0.9 + z * 0.42) * 0.07)) + 0.6 * math.sin((x * 0.42 - z * 0.9) * 0.31 + 2)      # (in long streaks that run together, open grass between: the photo from the air)
        if _s < rnd.random() * 1.1 - 0.9: continue
        if g.contains(Point(x, z)) and keepT.far(Point(x, z), 0.05 if streamT.within(Point(x, z), 0.5) else 0.6): put('op-grass', x, z, rnd.uniform(0, 6.28), rnd.uniform(0.6, 1.0) + 0.35 * max(0, _s), rnd.randrange(256)); n += 1
for g in polys(streams):
    ln = LineString(g.exterior.coords); s = 15
    while s < ln.length:
        p = np.array(ln.interpolate(s).coords[0]); q = np.array(ln.interpolate(s + 0.1).coords[0]); u = (q - p) / 0.1; w = np.array([-u[1], u[0]]); w = w if not g.contains(Point(p + w * 0.3)) else -w; b = p + w * (lie.BANK + 0.5); s += 46
        if clear(b[0], b[1], 1.0): put('op-bench', b[0], b[1], math.atan2(-w[0], -w[1]), 1, 0, 0.55); c = b + u * 1.5; put('op-bin', c[0], c[1], math.atan2(-w[0], -w[1]), 1, 0, 0.3)
s = 20
while s < wall.length - 20:      # benches along the wall's own path
    p = np.array(wall.interpolate(s).coords[0]); q = np.array(wall.interpolate(s + 0.1).coords[0]); u = (q - p) / 0.1; w = np.array([-u[1], u[0]]) * land; s += 38
    b = p + w * 0.75
    if L['wallpath'].contains(Point(b)) and all(np.linalg.norm(b - st[0]) > 5 for st in steps): put('op-bench', b[0], b[1], math.atan2(w[0], w[1]), 1, 0, 0.55)
say('..street names: by the')
# street names: by the kerb nearest each name on the map
# (one at each end of every road that's got one, on the corner, facing out to whoever's coming to it and turned a little to the road; roads.py has where they all go)
RD = json.loads(open(os.path.join(ROOT, 'js', 'levels', 'parkroads.js')).read().split('export default ')[1].rstrip().rstrip(';')); signs = []; by_ = {}; deg_ = {}
for a, b, nm, wide, mid_, *_ in RD['edges']:
    P = [tuple(RD['nodes'][a])] + [tuple(mid_[k:k + 2]) for k in range(0, len(mid_), 2)] + [tuple(RD['nodes'][b])]
    for g in (a, b): deg_[g] = deg_.get(g, 0) + 1
    if nm >= 0: by_.setdefault(nm, []).append((a, b, P, wide))
roadB = L['road'].boundary; inmap = page.buffer(-16); wayT = dress.Tiles(L['cars'].union(L['drive'].buffer(-0.75)))
for nm, Es in sorted(by_.items()):
    n_ = {}; Es = [e for e in Es if e[3] < 20] or Es      # (one that's that wide is a bit of car park)
    for a, b, P, w in Es: n_[a] = n_.get(a, 0) + 1; n_[b] = n_.get(b, 0) + 1
    for a, b, P, w in Es:
        for g, Pg in ((a, P), (b, P[::-1])):
            if n_[g] != 1: continue
            line_, at_, done_ = list(Pg), (b if g == a else a), {(a, b)}      # (and on round into the next bit of it, if this one's too tight for a sign)
            while len(line_) and LineString(line_).length < 60:
                nx = next(((a2, b2, P2) for a2, b2, P2, w2 in Es if (a2, b2) not in done_ and at_ in (a2, b2)), None)
                if nx is None: break
                a2, b2, P2 = nx; done_.add((a2, b2)); line_ += (P2 if a2 == at_ else P2[::-1])[1:]; at_ = b2 if a2 == at_ else a2
            ln = LineString(line_); dead = deg_[g] == 1; best = None; lab = RD['names'][nm]; hw = min(1.5, 0.5 + len(lab) * 0.075) / 2
            s0_ = next((v for v in np.arange(2.0 if dead else w * 0.4, ln.length, 0.5) if inmap.contains(ln.interpolate(v))), None)
            if s0_ is None: say(lab, 'has an end off the edge of the map', Pg[0]); continue
            for give in range(3):      # (where there's no lawn by the kerb: further back from it, on a slope, closer in to a hedge or a wall; failing that, at the very edge of some paving)
                for s_ in np.arange(s0_, max(s0_ + 6, min(ln.length * 0.6, s0_ + 70)) if give else min(ln.length * 0.6, s0_ + 70), 0.5):
                    if s_ + 0.5 > ln.length: break
                    p = np.array(ln.interpolate(s_).coords[0]); q = np.array(ln.interpolate(s_ + 0.5).coords[0]); u = (q - p) / (np.linalg.norm(q - p) + 1e-9)
                    if not inmap.contains(Point(p)): continue
                    for sg in (1, -1):      # (sg 1: the left as you turn in to it)
                        v = np.array([u[1], -u[0]]) * sg; ray = LineString([p, p + v * (w * 0.5 + 6 + give * 4)]).intersection(roadB)
                        if ray.is_empty: continue
                        k_ = min((np.array(c) for r in (getattr(ray, 'geoms', [ray])) for c in r.coords), key=lambda c: np.linalg.norm(c - p)); o = np.linalg.norm(k_ - p)
                        if o > w * 0.5 + (3.2, 6.5, 9)[give]: continue
                        f = -u + (-v) * 0.45 if not dead else -v; f = f / np.linalg.norm(f); t = np.array([f[1], -f[0]])
                        for back in ((0,), (0, 0.5, 1.1, 1.8), (-0.15, 0, 0.6, 1.2, 1.8, 2.6))[give]:
                            c = k_ + v * (0.55 + back + hw * abs(float(t @ v))); foot = LineString([c - t * (hw + 0.05), c + t * (hw + 0.05)]).buffer(0.12)
                            if roadT.within(foot, 0.0) or not solidT.far(Point(c), hw + (0.5, 0.2, 0.05)[give]) or any(math.hypot(c[0] - l[0], c[1] - l[1]) < hw + (0.5, 0.25, 0.1)[give] for l in low) or any(math.hypot(c[0] - l[1], c[1] - l[2]) < 1.8 for l in signs): continue
                            if give < 2 and (not lawnish.contains(foot) or not signT.far(Point(c), hw * (0.9, 0.3)[give])) or give == 0 and abs(float(G.y(c[0], c[1]))) > 0.03: continue
                            if give == 2 and (streamT.within(foot, 0.3) or not wayT.far(Point(c), hw * 0.5)): continue
                            cost = s_ + (0 if sg == 1 else 1.5) + abs(o - w / 2) * 0.5 + back
                            if best is None or cost < best[0]: best = (cost, c, f, hw, s_)
                    if best and s_ > best[0] + 4: break
                if best: break
            if best: signs.append([lab, round(float(best[1][0]), 2), round(float(best[1][1]), 2), round(math.atan2(best[2][0], best[2][1]), 3)] + ([round(float(G.y(best[1][0], best[1][1])), 2)] if abs(float(G.y(best[1][0], best[1][1]))) > 0.02 else [])); posts.append((best[1][0], best[1][1], 0.3))
            else: say('no room for', lab, Pg[0])
say(len(things), 'things:', {k: sum(t[0] == k for t in things) for k in sorted({t[0] for t in things})}, len(signs), 'street names')
# ================================================================ how far from anything solid; how far inside the road
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt
FN = 0.25; X0, Z0 = (I0 - 0.5) * CELL, (J0 - 0.5) * CELL; WX, WZ = int((I1 - I0 + 1) * CELL / FN), int((J1 - J0 + 1) * CELL / FN)
def raster(gs, bg=0):
    im = Image.new('L', (WX, WZ), bg); d = ImageDraw.Draw(im); T = lambda c: [((x - X0) / FN - 0.5, (z - Z0) / FN - 0.5) for x, z in c]
    for g in gs:
        for p in polys(g):
            d.polygon(T(p.exterior.coords), fill=255)
            for r in p.interiors: d.polygon(T(r.coords), fill=0)
    return np.asarray(im) > 127
def field(solidmask): return (edt(~solidmask) - edt(solidmask)) * FN
stepway = [Polygon([p + np.array([-n[1], n[0]]) * a + n * b for a, b in ((-SW, -5), (SW, -5), (SW, 5), (-SW, 5))]) for p, n in steps]; stepside = [LineString([p + np.array([-n[1], n[0]]) * (sd * (SW + 0.12)) + n * -4.6, p + np.array([-n[1], n[0]]) * (sd * (SW + 0.12)) + n * 4.6]).buffer(0.14, cap_style='flat') for p, n in steps for sd in (1, -1)]
bridges = L['road'].buffer(0.01); wetsea = sea.difference(L['sand'].buffer(5)); limit = page.buffer(-14)
walls = unary_union([wallp.difference(unary_union(stepway)), *stepside, apron.difference(unary_union(stepway)), *pipes])
OUR = [b for b in Q['builds'] + Q['whites'] if b not in Q['driveclub']]; m = raster([p for h in H for p in h['solid']] + OUR + Q['solidclub'] + carsolid + polys(GSOL)) | raster([streams]) | raster([wetsea]) | raster([walls]) | raster([L['pool']]) | ~raster([limit]); walk = field(m); say('to walk')
m = raster([p.buffer(0.05) for h in H for p in h['solid']] + Q['builds'] + Q['whites'] + carsolid + polys(GSOL) + [streams.buffer(0.35), wetsea, wallF.buffer(1.0, cap_style='flat'), apron, *pipes, L['pool'], box(NAN[0], NAN[1], NAN[2], 7.3)] + [Point(p[0], p[1]).buffer(max(0.18, p[2]), quad_segs=4) for p in posts]) | ~raster([limit]) | raster([L['sand']]); drive = field(m); say('to drive')
# What stops YOU (park.js push), to the centimetre: walk's a drawing in quarter-metre squares, everything on it a bit fat and a quarter of a metre over, and you were stopped by thin air up to a metre from a car. So it's only for the family, the
# police and Teddy now. For you the homes and the cars are their own boxes (park.js knows them), a garden's walls, sheds and fences are too (SOL: each square has the ones that reach it), and only what's no box (the hedges round
# the park, the club's buildings, the streams, the sea wall, the pool) is still how far off it is every half a metre (REST): measured, not drawn
from shapely import contains_xy
RESTU = unary_union(OUR + Q['solidclub'] + [hedged, streams, wetsea, walls, L['pool']]); prepare(RESTU); prepare(limit)
segs = lambda g: [LineString(c) for p in polys(g) for r_ in (p.exterior, *p.interiors) for c in zip(list(r_.coords)[:-1], list(r_.coords)[1:])]; RT, LT = STRtree(segs(RESTU)), STRtree(segs(limit))
def rest(ox, oz):
    u = np.arange(NG) * GR - CELL / 2; X, Z = (a.ravel() for a in np.meshgrid(ox + u, oz + u)); pt = points(X, Z); out = np.full(len(pt), 6.35)
    for T, inn in ((RT, contains_xy(RESTU, X, Z)), (LT, ~contains_xy(limit, X, Z))):
        d = np.full(len(pt), 6.35); (q, _), far_ = T.query_nearest(pt, max_distance=6.35, return_distance=True, all_matches=False); d[q] = far_; out = np.minimum(out, np.where(inn, -d, d))
    return np.clip(np.round(out / 0.05), -127, 127).astype(np.int8).reshape(NG, NG)
SOL = []
for g in GD['solids']:
    c = np.array(g.exterior.coords)[:4]; assert len(g.exterior.coords) == 5, len(g.exterior.coords); e, f = c[1] - c[0], c[2] - c[1]; m = c.mean(0); h_ = min(((math.hypot((a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1]), y_) for a, b, _, y_ in GD['walls']), default=(9, 0)); SOL.append((m[0], m[1], math.atan2(-e[1], e[0]), math.hypot(*e), math.hypot(*f), h_[1] if h_[0] < 0.3 else 1.1))
say('to walk right up to:', len(SOL), 'garden walls, sheds and boxes')
# ================================================================ written out
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.sq'): os.remove(os.path.join(OUT, f))
allk = sorted(set(meshes)); index = {}; total = 0; tv = ti = tf = tn = 0; bykey = {}
for t in things: bykey.setdefault((math.floor(t[1] / CELL + 0.5), math.floor(t[2] / CELL + 0.5)), []).append(t)
byp = {}
for p in posts: byp.setdefault((math.floor(p[0] / CELL + 0.5), math.floor(p[1] / CELL + 0.5)), []).append(p)
_mead = L['meadow'].union(L['reeds']).difference(unary_union([hedged.buffer(0.1)] + bases_ + [streams.buffer(0.3), gateland])); _wild = unary_union([L['rough'], L['future']]).difference(unary_union([hedged.buffer(0.1)] + bases_ + [streams.buffer(0.3), gateland])); kinds_ = np.pad((raster([_wild])[2::4, 2::4] * 1 + raster([L['lawn']])[2::4, 2::4] * 2 + raster([_mead])[2::4, 2::4] * 3).astype(np.uint8), ((0, 1), (0, 1)), mode='edge')
walk, drive = (np.pad(f, ((0, 4), (0, 4)), mode='edge').astype(np.float32) for f in (walk, drive)); ids = sorted({t[0] for t in things}); rr = lambda v, n=2: round(float(v), n)
for (i, j) in allk:
    M = meshes[(i, j)]; V = M.v
    if not V: continue
    ox, oz = i * CELL, j * CELL; nv = len(V); assert nv < 65536, (i, j, nv); a = np.array([v[:3] for v in V], np.int16); nr = np.array([v[3:6] for v in V], np.int8); uv = np.array([v[6:8] for v in V], np.int32); assert np.abs(uv).max() < 32767, ((i, j), np.abs(uv).max()); lc = np.array([v[8:10] for v in V], np.uint8); ix = np.array(M.i, np.uint16)
    gx = int(round((ox - CELL / 2 - X0) / FN)); gz = int(round((oz - CELL / 2 - Z0) / FN)); st = int(GR / FN)
    grab = lambda f: np.clip(np.round(f[gz:gz + (NG - 1) * st + 1:st, gx:gx + (NG - 1) * st + 1:st] / 0.05), -127, 127).astype(np.int8)
    w, d = grab(walk), grab(drive); kd = kinds_[gz // 4:gz // 4 + CELL, gx // 4:gx // 4 + CELL]; up = None; cell = box(ox - 32, oz - 32, ox + 32, oz + 32)
    g = np.stack(np.meshgrid(np.arange(65) + ox - 32, np.arange(65) + oz - 32), -1).reshape(-1, 2); hh = G.y(g[:, 0], g[:, 1]); sandy = beach.distance(cell) < 0.5
    if sandy:
        near_ = cell.buffer(70); beach_, sea_ = beach.intersection(near_), sea.intersection(near_); pt = points(g[:, 0], g[:, 1]); on = (distance(pt, beach_) < 3) & (np.abs(hh) < 0.004); hh = np.where(on, fall(g[:, 0], g[:, 1]), hh); hh = np.where((distance(pt, sea_) if not sea_.is_empty else np.full(len(pt), 9)) < 0.01, -1.2, hh)
    if sandy or np.abs(hh).max() > 0.004: up = np.clip(np.round(hh / 0.02), -127, 127).astype(np.int8)
    hs = [[rr(h['x'] - ox), rr(h['z'] - oz), rr(h['ry'], 4), h['des'], h['key'], h['num'], h['col'], h['ds'], h['i']] for h in H if math.floor(h['x'] / CELL + 0.5) == i and math.floor(h['z'] / CELL + 0.5) == j]
    head = dict(v=nv, i=len(ix), n=[len(M.L['f']), len(M.L['c']), len(M.L['n'])], homes=hs, ids=ids, t=[[ids.index(t[0]), rr(t[1] - ox), rr(t[2] - oz), rr(t[3]), rr(t[4]), t[5]] for t in bykey.get((i, j), [])], posts=[[rr(p[0] - ox), rr(p[1] - oz), p[2]] for p in byp.get((i, j), [])], up=up is not None, rest=1, sol=[[rr(q[0] - ox), rr(q[1] - oz), rr(q[2], 4), rr(q[3]), rr(q[4]), rr(q[5])] for q in SOL if max(abs(q[0] - ox), abs(q[1] - oz)) < CELL / 2 + 0.6 + math.hypot(q[3], q[4]) / 2], walls=[[rr((A[0] + B[0]) / 2 - ox), rr((A[1] + B[1]) / 2 - oz), rr(math.atan2(-(B[1] - A[1]), B[0] - A[0]), 4), rr(math.dist(A, B)), rr(t_), y_] for A, B, t_, y_ in GD['walls'] if abs(i) <= 1 and abs(j) <= 1 and math.floor((A[0] + B[0]) / 2 / CELL + 0.5) == i and math.floor((A[1] + B[1]) / 2 / CELL + 0.5) == j])
    H0 = json.dumps(head, separators=(',', ':')).encode(); H0 += b' ' * (-(len(H0) + 4) % 4); pad4 = lambda b: b + b'\0' * (-len(b) % 4)
    raw = struct.pack('<I', len(H0)) + H0 + pad4(a.tobytes()) + pad4(uv.astype(np.int16).tobytes()) + pad4(ix.tobytes()) + pad4(nr.tobytes()) + pad4(lc.tobytes()) + pad4(w.tobytes()) + pad4(d.tobytes()) + pad4(kd.tobytes()) + (pad4(up.tobytes()) if up is not None else b'') + pad4(rest(ox, oz).tobytes())
    z = gzip.compress(raw, 9, mtime=0); fn = f'{i}_{j}.{hashlib.sha256(z).hexdigest()[:8]}.sq'; open(os.path.join(OUT, fn), 'wb').write(z); index[f'{i},{j}'] = fn; total += len(z); tv += nv; ti += len(ix) // 3; tf += len(M.L['f']) // 3; tn += len(M.L['n']) // 3
water = []      # the water, one piece each: rings
wm = Mesh(0, 0)
def wtri(g):
    P = []; T = []
    for p in polys(g):
        rings = [np.array(r.coords)[:-1] for r in (p.exterior, *p.interiors)]; V = np.concatenate(rings); t = earcut.triangulate_float64(V, np.cumsum([len(r) for r in rings]).astype(np.uint32)); b = len(P); P += V.round(2).tolist(); T += (t + b).tolist()
    return dict(p=[v for q in P for v in q], i=T)
park = dict(cell=CELL, gr=GR, squares=index, streams=wtri(wetF.buffer(0.75).simplify(0.15)), sea=wtri(seaF.union(LF['sand'].buffer(6).intersection(seaF.buffer(8))).simplify(0.4)), steps=STEP, stepsize=dict(w=SW, h=TOP, n=NS, tread=TREAD, top=0.55), gate={**{k: rr(GATE[k], 3) for k in ('x', 'z', 'ry', 'w')}, 'y': 0, 'wing': bound.WING}, gate2={**{k: rr(GATE2[k], 3) for k in ('x', 'z', 'ry', 'w')}, 'y': 0}, pave=dict(h=PH_, b=[rr(v) for v in PAVE.bounds], p=[rr(v) for c in max(polys(PAVE), key=lambda q: q.area).simplify(0.03).exterior.coords[:-1] for v in c]), lamps=[[rr(l[0]), rr(l[1]), rr(l[2], 3), rr(float(G.y(l[0], l[1])))] for l in lamps], signs=signs, builds=[[rr(v) for c in p.simplify(0.2).exterior.coords for v in c] for p in Q['builds'] + Q['whites']], pool=[rr(v) for c in L['pool'].exterior.coords for v in c] if L['pool'].geom_type == 'Polygon' else [], poolside=[rr(v) for c in polys(L['poolside'])[0].simplify(0.1).exterior.coords for v in c], page=[rr(v) for c in C4 for v in c], limit=14, layers=LNAMES)
# ================================================================ the far view (far.py)
import far, shade as _sh
def fallF(x, z): p = points(x, z); a = distance(p, wallFp); b = distance(p, seaF); return -1.15 * a / (a + b + 1e-6)
wallFp = wallF.buffer(WT / 2, cap_style='flat', join_style='mitre'); fz = far.write(os.path.join(OUT, 'far.bin'), LF, lay, [k for k in allk if meshes[k].v], CELL, page, wallF, WT, WH, fallF, KIT.far, [[rr(h['x']), rr(h['z']), rr(h['ry'], 4), h['des'], h['key'], h['num'], h['col'], h['ds'], h['i']] for h in H], [(t[1], t[2], t[4], _sh.KINDS.index(_sh.AS.get(t[0], t[0])), t[5] & 255, round(float(G.y(t[1], t[2])), 2)) for t in things if t[0].startswith(('op-tree', 'pk-', 'op-grass', 'op-shrub'))], [[rr(t[1]), rr(t[2]), rr(t[3]), t[5]] for t in things if t[0] == 'car'], feet, ALLF, seaF, lambda F: None, GF)
say('the far view: %d KB, %d points, %d triangles (%d past the squares), %d houses beyond, %d trees' % (round(fz[0] / 1024), *fz[1:]))
open(os.path.join(OUT, 'park.json'), 'w').write(json.dumps(park, separators=(',', ':')))
# ================================================================ the long shadows (shade.py): what throws one is kept by, so they can be done again on their own
import shade, pickle, re as _re
_x, _z = np.arange(shade.X0, shade.X0 + shade.W + 0.1, 0.5), np.arange(shade.Z0, shade.Z0 + shade.D + 0.1, 0.5); _h = np.stack([G.y(_x, np.full(len(_x), v)) for v in _z]).astype(np.float32); _rings = lambda g: [(list(r.coords), k > 0) for p in polys(g) for k, r in enumerate((p.exterior, *p.interiors))]
_bl = json.loads('[' + _re.search(r'LIST = \[(.*?)\];/\*</builds>', open(os.path.join(ROOT, 'js', 'levels', 'park_builds.js')).read(), _re.S).group(1).strip().rstrip(',') + ']')
pickle.dump(dict(ground=dict(x=shade.X0, z=shade.Z0, c=0.5, h=_h), homes=[(h['des'], float(h['x']), float(h['z']), float(h['ry']), 0.0) for h in H], builds=[(b['id'], b['x'], b['z'], b['ry']) for b in _bl], trees=[(t[0], float(t[1]), float(t[2]), float(t[4])) for t in things if t[0] in shade.TREES],
    blocks=[(_rings(wallp), WH - lie.CREST), (_rings(hedged), 1.7), (_rings(unary_union(carsolid)), 1.42)]), open(os.path.join(OUT, 'casters.pkl'), 'wb'))
import subprocess; print(subprocess.run([sys.executable, os.path.join(HERE, 'shade.py'), OUT], stdout=subprocess.PIPE, text=True, check=True).stdout.strip())
say(len(index), 'squares,', round(total / 1024), 'KB,', tv, 'points,', ti, 'triangles (%d only close to, %d only from afar); park.json' % (tn, tf), round(os.path.getsize(os.path.join(OUT, 'park.json')) / 1024), 'KB; biggest', max((len(meshes[k].i) // 3, k) for k in meshes))
if len(sys.argv) > 4:
    k = 1.6; im = Image.new('RGB', (int(page.bounds[2] - page.bounds[0]) + 40, int(page.bounds[3] - page.bounds[1]) + 40), (90, 90, 90)); im = im.resize((int(im.width * k), int(im.height * k))); d = ImageDraw.Draw(im); T = lambda c: [((x - page.bounds[0] + 20) * k, (z - page.bounds[1] + 20) * k) for x, z in c]
    COL = dict(pave=(120, 122, 128), sand=(240, 220, 150), water=(130, 180, 210), future=(170, 180, 90), reeds=(100, 160, 120), road=(110, 110, 115), drive=(180, 175, 170), cars=(140, 140, 145), lawn=(110, 160, 60), poolside=(20, 140, 70), terrace=(190, 150, 120), pool=(60, 180, 230), building=(170, 110, 80), rough=(130, 160, 80), gravel=(150, 150, 150), slab=(205, 200, 190), bed=(110, 80, 60), meadow=(160, 165, 90), track=(150, 120, 80), path=(230, 225, 210), wallpath=(215, 210, 200))
    for n, g in L.items():
        mk = Image.new('L', im.size, 0); md = ImageDraw.Draw(mk)
        for p in polys(g):
            md.polygon(T(p.exterior.coords), fill=255)
            for r in p.interiors: md.polygon(T(r.coords), fill=0)
        im.paste(Image.new('RGB', im.size, COL[n]), (0, 0), mk)
    KC = dict(blue=(0, 149, 218), yellow=(230, 220, 90), red=(230, 67, 45), green=(116, 167, 124), pink=(216, 101, 159))
    for h in H: d.polygon(T(h['foot'].exterior.coords), fill=KC[h['key']]); a, b = h['at'](0, 0), h['at'](0, DEEP / 2 + 1.5); d.line(T([a, b]), fill=(0, 0, 0), width=2)
    d.rectangle(T([(NAN[0], NAN[1]), (NAN[2], NAN[3])]), outline=(255, 0, 255), width=3)
    for t in things:
        c = {'op-bollard': (255, 255, 0), 'op-planter': (255, 0, 160), 'op-tree-1': (20, 80, 20), 'op-tree-2': (40, 110, 40), 'car': (250, 250, 250), 'op-bench': (120, 60, 0)}.get(t[0])
        if c: x, y = T([(t[1], t[2])])[0]; r = 4 if 'tree' in t[0] else 2; d.ellipse((x - r, y - r, x + r, y + r), fill=c)
    d.line(T(wall.coords), fill=(255, 255, 255), width=2)
    for s in signs: x, y = T([(s[1], s[2])])[0]; d.rectangle((x - 3, y - 3, x + 3, y + 3), fill=(255, 0, 0))
    im.save(sys.argv[4]); print('check picture: metres at its corner', page.bounds[0] - 20, page.bounds[1] - 20, 'dots a metre', k)
