# Sandy Bay's map as a layout in the game's metres: what the ground is everywhere (one layer to a spot), the homes, the road names, the sea wall
import json, math, re, sys
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box
from shapely.ops import unary_union, nearest_points
from shapely import affinity, make_valid, set_precision
from fit import load, fit, quad, S
SHIFT = np.array([-0.15, -1.1])      # (where Nan's home's middle is in the game)
LONG = {'blue': 17.1, 'yellow': 18.5, 'red': 19.7, 'green': 23.6, 'pink': 27.6}; DEEP = 7.93
KIND = {(255,233,156): 'sand', (150,206,223): 'water', (92,196,238): None, (180,187,84): 'future', (105,182,155): 'reeds', (218,218,218): 'road', (179,178,182): 'drive', (199,199,202): 'cars', (160,176,44): 'lawn', (0,150,64): 'poolside', (0,159,227): 'pool', (185,148,111): 'building'}
NAN = (-14.4, -13.8, 13.7, 7.5)      # her plot, hedge to hedge and back hedge to kerb: the level's own
def polys(g):
    if g is None or g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [p for q in getattr(g, 'geoms', []) for p in polys(q)]
def layout(mpath, bbox):
    D, H = load(mpath); F0, nan, _ = fit(H); F = lambda p: F0(p) + SHIFT
    page = Polygon(F([[0, 0], [741.12, 0], [741.12, 525.12], [0, 525.12]])); L = {k: Polygon() for k in ('sand', 'water', 'future', 'reeds', 'road', 'drive', 'cars', 'lawn', 'poolside', 'pool', 'building', 'rough')}; L['rough'] = page
    lines = {}; builds = []; plots = []; drives = []; whites = []
    for i, d in enumerate(D):
        if 'p' not in d or i >= 8190: continue
        col = tuple(d['f'] or d['s'] or ()); k = KIND.get(col)
        if d['s'] and not d['f'] and k is None: lines[i] = [F(r) for r in d['p'] if len(r) > 1]; continue
        if col == (28, 28, 24): lines[i] = [F(r) for r in d['p'] if len(r) > 2]; continue
        if k is None: 
            if i == 90: whites.append(Polygon(F(d['p'][0])))
            continue
        if d['f']: g = unary_union([make_valid(Polygon(F(r))) for r in d['p'] if len(r) > 3])
        else: g = unary_union([LineString(F(r)).buffer(d['w'] * S / 2, cap_style='flat', join_style='round') for r in d['p'] if len(r) > 1])
        g = g.intersection(page)
        if g.is_empty: continue
        if k == 'building': builds.append(g)
        if k == 'lawn': plots.append(g)
        if k == 'drive': drives.append(g)
        for q in L:
            if q != k and L[q].intersects(g) and not (k == 'drive' and q == 'road'): L[q] = L[q].difference(g)      # (the plan draws its drives over the edge of the road: the road's whole underneath)
        L[k] = L[k].union(g)
    L['drive'] = L['drive'].difference(L['road'])
    # the homes: middle, length by its colour, the way its front faces (the nearest road), its number
    words = [(float(a), float(b), float(c), float(e), t) for a, b, c, e, t in re.findall(r'<word xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)">([^<]*)</word>', open(bbox).read())]
    homes = []; road = L['road']
    for i, key, a, b in H:
        c, u, l, w = quad(a, b)
        if l > 25 / S * 1.0 and i > 8190: continue
        if i > 8190: continue
        g = F(c); q = F(c + u) - F(c); q /= np.linalg.norm(q); n = np.array([-q[1], q[0]])      # along, and across
        best = None
        for s in (1, -1):      # the front: the side the road's nearest
            ray = LineString([g + n * s * 3.5, g + n * s * 40]); x = ray.intersection(road); dist = 99 if x.is_empty else Point(g).distance(x)
            if best is None or dist < best[0] - 0.4: best = (dist, s)
        f = n * best[1]; ry = math.atan2(f[0], f[1])      # +z turned by ry faces f
        num = min(((math.hypot((x0 + x1) / 2 - c[0], (y0 + y1) / 2 - c[1]), t) for x0, y0, x1, y1, t in words if re.fullmatch(r'\d+|\?', t)), default=(9, '?'))
        homes.append(dict(i=i, key=key, x=g[0], z=g[1], ry=ry, num=num[1] if num[0] < 4 else '?', L=LONG[key], front=best[0], nan=i == nan))
    # road names: the words in capitals along the roads
    names = []; used = set(); caps = [(k, w) for k, w in enumerate(words) if re.fullmatch(r"[A-Z']+|\(\?\)|&amp;", w[4])]
    for a, (k, w) in enumerate(caps):
        if k in used: continue
        run = [w]; used.add(k)
        for k2, w2 in caps[a + 1:]:
            if k2 in used: continue
            p, q = np.array([run[-1][2], (run[-1][1] + run[-1][3]) / 2]), np.array([w2[0], (w2[1] + w2[3]) / 2])
            if np.linalg.norm(p - q) < 6 or (abs((run[-1][0] + run[-1][2]) / 2 - (w2[0] + w2[2]) / 2) < 9 and 0 < abs(w2[1] - run[-1][1]) < 40 and k2 == k + len(run) and (w[3] - w[1]) > 8): run.append(w2); used.add(k2)
        m = np.mean([[(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] for r in run], 0); names.append((' '.join(r[4] for r in run), F(m)))
    return dict(F=F, page=page, L=L, homes=homes, names=names, lines=lines, builds=builds, plots=plots, drives=drives, whites=whites)
if __name__ == '__main__':
    Q = layout(sys.argv[1], sys.argv[2])
    for k, g in Q['L'].items(): print(k, round(g.area), 'm2', len(polys(g)), 'pieces')
    print(len(Q['homes']), 'homes;', sum(h['num'] == '?' for h in Q['homes']), 'without a number; furthest front', max(h['front'] for h in Q['homes']))
    for h in Q['homes']:
        if math.hypot(h['x'], h['z']) < 45: print(h['key'], h['num'], round(h['x'], 1), round(h['z'], 1), 'faces', round(math.degrees(h['ry']), 1), 'front', round(h['front'], 1), 'NAN' if h['nan'] else '')
    for n, p in Q['names']: print(n, p.round(0).tolist())
    for i, l in Q['lines'].items(): print('line', i, [x.round(0).tolist()[:9] for x in l][:2])
    for b in Q['builds'] + Q['whites']: print('building', [round(v, 1) for v in b.minimum_rotated_rectangle.centroid.coords[0]], 'area', round(b.area), [[round(v, 1) for v in p] for p in list(b.simplify(0.3).exterior.coords)])
