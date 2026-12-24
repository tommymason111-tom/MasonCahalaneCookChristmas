import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/sw/satnav-263/tools/parkmap')
# SANDY BAY'S ROADS FOR THE CARS' SAT NAVS: the middle line of every road, as a network (junctions, and the bends between them), and each road's name.
#   python roads.py m.json bbox.html ../../js/levels/parkroads.js [check.png]
# Taken from the same plan as the park itself (lay.py), so a line's always down the middle of the road you're on. (js/xmas/satnav.js reads it.)
import sys, math, json
import numpy as np
from collections import defaultdict
from PIL import Image, ImageDraw
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union, linemerge
from skimage.morphology import skeletonize
from skimage.draw import polygon
from scipy.ndimage import distance_transform_edt as edt
from lay import layout, polys
G = 0.25; Q = layout(sys.argv[1], sys.argv[2]); L = Q['L']
road = unary_union([L['road'], L['cars'].buffer(0.15)]).buffer(0.6).buffer(-0.6); road = max(polys(road), key=lambda g: g.area); solid = unary_union(Q['builds'] + Q['whites']).buffer(0.6); road = road.difference(solid); road = max(polys(road), key=lambda g: g.area)
road = road.buffer(-0.9, join_style='mitre').buffer(0.9, join_style='mitre').intersection(road); road = max(polys(road), key=lambda g: g.area); road = Polygon(road.exterior, [r for r in road.interiors if not Polygon(r).buffer(-1.0).is_empty])      # (hairline slits and slivers in the plan closed up)
x0, z0, x1, z1 = [v for v in road.bounds]; x0 -= 2; z0 -= 2; W, H = int((x1 - x0 + 2) / G), int((z1 - z0 + 2) / G)
A = np.zeros((H, W), bool)
for r, on in [(road.exterior, True)] + [(r, False) for r in road.interiors]: c = np.array(r.coords); a, b = polygon((c[:, 1] - z0) / G - 0.5, (c[:, 0] - x0) / G - 0.5, (H, W)); A[a, b] = on
D = edt(A) * G; K = skeletonize(A); ys, xs = np.nonzero(K); idx = {(int(x), int(y)): i for i, (x, y) in enumerate(zip(xs, ys))}
nb = lambda p: [(p[0] + a, p[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (p[0] + a, p[1] + b) in idx]
# ---- the lines between junctions: walked a dot at a time
deg = {p: len(nb(p)) for p in idx}; hub = {p for p in idx if deg[p] != 2}; group = {}      # (junction dots that all but touch are one junction)
for p in hub:
    if p in group: continue
    g = len(set(group.values())) if group else 0; st = [p]; group[p] = g
    while st:
        q = st.pop()
        for r in [(q[0] + a, q[1] + b) for a in range(-3, 4) for b in range(-3, 4)]:
            if r in hub and r not in group: group[r] = g; st.append(r)
mid = defaultdict(list); [mid[g].append(p) for p, g in group.items()]; N = {g: np.mean(v, 0) * G + (x0 + G / 2, z0 + G / 2) for g, v in mid.items()}
E = []; seen = set()
for p in hub:
    for q in nb(p):
        if q in hub or (p, q) in seen: continue
        path = [p, q]; seen.add((p, q))
        while path[-1] not in hub:
            n = [r for r in nb(path[-1]) if r != path[-2] and r not in path[-4:]]; n = sorted(n, key=lambda r: r not in hub)
            if not n: break
            path.append(n[0])
        if path[-1] in hub: seen.add((path[-1], path[-2])); a, b = group[p], group[path[-1]]; P = [tuple(N[a])] + [((x + .5) * G + x0, (y + .5) * G + z0) for x, y in path[1:-1]] + [tuple(N[b])]; E.append([a, b, P])
length = lambda P: LineString(P).length
at = lambda x, z: D[min(H - 1, max(0, int((z - z0) / G))), min(W - 1, max(0, int((x - x0) / G)))]

print('raw', [(e[0],e[1],round(length(e[2]),1),[round(float(v),1) for v in e[2][0]],[round(float(v),1) for v in e[2][-1]]) for e in E if any(-100<p[0]<-78 and -45<p[1]<-5 for p in (e[2][0],e[2][-1]))])
cx=lambda x:int((x-x0)/G); cz=lambda z:int((z-z0)/G)
for y in range(cz(-34),cz(-12)): print(''.join('H' if (x,y) in hub else '#' if K[y,x] else '.' if A[y,x] else ' ' for x in range(cx(-98),cx(-80))))
sys.exit()
def join():      # two lines meeting where nothing else does are one
    while True:
        use = defaultdict(list); [(use[e[0]].append(i), use[e[1]].append(i)) for i, e in enumerate(E)]
        g = next((g for g, u in use.items() if len(u) == 2 and u[0] != u[1]), None)
        if g is None: return
        i, j = use[g]; a, b = E[i], E[j]; P = a[2] if a[1] == g else a[2][::-1]; R = b[2] if b[0] == g else b[2][::-1]; s = a[0] if a[1] == g else a[1]; t = b[1] if b[0] == g else b[0]
        for k in sorted((i, j), reverse=True): E.pop(k)
        E.append([s, t, P + R[1:]])
# ---- the whiskers into every corner off: a line to nowhere that's no longer than the road's wide there, and a bit
while True:
    use = defaultdict(int); [(use.__setitem__(e[0], use[e[0]] + 1), use.__setitem__(e[1], use[e[1]] + 1)) for e in E]
    bad = [(length(e[2]), i) for i, e in enumerate(E) if (use[e[0]] == 1) != (use[e[1]] == 1) and length(e[2]) < 2.1 * at(*N[e[0] if use[e[0]] > 1 else e[1]]) + 5]
    if not bad: break
    E.pop(min(bad)[1]); join()
E = [e for e in E if e[0] != e[1] or length(e[2]) > 30]; join()
# ---- junctions a car's length apart are one
while True:
    c = [(length(e[2]), i) for i, e in enumerate(E) if e[0] != e[1] and length(e[2]) < 5.5]
    if not c: break
    i = min(c)[1]; a, b, P = E.pop(i); m = (N[a] + N[b]) / 2; N[a] = m
    for e in E:
        for k, w in ((0, 0), (1, -1)):
            if e[k] in (a, b): e[k] = a; e[2][w] = tuple(m)
    E = [e for e in E if e[0] != e[1] or length(e[2]) > 30]; join()
# ---- smooth: straight where the road's straight
def ease(P):
    s = LineString(P); n = max(2, int(s.length / 1.0)); q = np.array([s.interpolate(i / n, normalized=True).coords[0] for i in range(n + 1)])
    for _ in range(14): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    return list(LineString(q).simplify(0.55).coords)
for e in E: e[2] = ease(e[2])
# (a road straight on through a junction with a kink in it: the junction's put where the two sides would meet)
for _ in range(3):
    use = defaultdict(list); [(use[e[0]].append((i, 0)), use[e[1]].append((i, 1))) for i, e in enumerate(E)]
    for g, u in use.items():
        if len(u) < 3: continue
        arms = []
        for i, k in u: P = E[i][2] if k == 0 else E[i][2][::-1]; s = LineString(P); q = np.array(s.interpolate(min(9, s.length * 0.7)).coords[0]); r = np.array(s.interpolate(min(22, s.length)).coords[0]); v = r - q; l = np.linalg.norm(v); arms.append((q, v / l if l > 1 else (q - N[g]) / (np.linalg.norm(q - N[g]) + 1e-9)))
        best = min(((abs(float(arms[a][1] @ arms[b][1]) + 1), a, b) for a in range(len(arms)) for b in range(a)), default=None)
        if best and best[0] < 0.06:
            a, b = arms[best[1]][0], arms[best[2]][0]; t = np.clip((N[g] - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); m = a + t * (b - a)
            if np.linalg.norm(m - N[g]) < 4:
                N[g] = m
                for i, k in u: E[i][2][0 if k == 0 else -1] = tuple(m)
for e in E: e[2] = list(LineString(e[2]).simplify(0.4).coords)
# ---- names: the plan's own words, given to the road they're written on, then carried straight on through junctions
import importlib.util
NAMES = json.loads(sys.stdin.read()) if not sys.stdin.isatty() and '--names' in sys.argv else []
lines = [LineString(e[2]) for e in E]; name = {}; votes = defaultdict(lambda: defaultdict(float))
def heading(i, node, away=True):
    P = E[i][2] if E[i][0] == node else E[i][2][::-1]; s = LineString(P); q = np.array(s.interpolate(min(14, s.length)).coords[0]) - np.array(s.interpolate(min(2, s.length * 0.2)).coords[0]); return q / (np.linalg.norm(q) + 1e-9)
for nm, x, z, ry in NAMES:
    n = np.array([math.sin(ry), math.cos(ry)]); best = None      # (its sign faces across its road)
    for i, l in enumerate(lines):
        dd = l.distance(Point(x, z))
        if dd > 16: continue
        s = l.project(Point(x, z)); p = np.array(l.interpolate(max(0, s - 1)).coords[0]); q = np.array(l.interpolate(min(l.length, s + 1)).coords[0]); u = (q - p) / (np.linalg.norm(q - p) + 1e-9); c = dd + 14 * abs(float(u @ n))
        if best is None or c < best[0]: best = (c, i)
    if best: votes[best[1]][nm] += 1
    else: print('no road by', nm, x, z)
for i, v in votes.items(): name[i] = max(v, key=v.get)
use = defaultdict(list); [(use[e[0]].append(i), use[e[1]].append(i)) for i, e in enumerate(E)]
for bend in (0.94, 0.8, 0.55):
    go = True
    while go:
        go = False
        for g, u in use.items():
            for i in u:
                if i in name: continue
                c = max(((-float(heading(i, g) @ heading(j, g)), j) for j in u if j != i and j in name), default=None)
                if c and c[0] > bend: name[i] = name[c[1]]; go = True
# ---- and out
ids = {g: k for k, g in enumerate(sorted({e[0] for e in E} | {e[1] for e in E}))}; words = sorted(set(name.values())); r1 = lambda v: round(float(v), 1)
out = dict(names=words, nodes=[[r1(N[g][0]), r1(N[g][1])] for g in sorted(ids)], edges=[[ids[e[0]], ids[e[1]], words.index(name[i]) if i in name else -1, round(2 * float(np.median([at(*lines[i].interpolate(t, normalized=True).coords[0]) for t in np.linspace(0.1, 0.9, 15)])), 1), [r1(v) for c in e[2][1:-1] for v in c]] for i, e in enumerate(E)],
    homes=[[r1(h['x']), r1(h['z']), round(h['ry'], 2), h['L']] for h in Q['homes'] if not h['nan']])
open(sys.argv[3], 'w').write("// (written by tools/parkmap/roads.py: the middle line of every road at Sandy Bay, for the cars' sat navs. names; nodes [x, z]; edges [from, to, name, how wide, x, z, x, z...]; homes [x, z, turned, how long])\nexport default " + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(ids), 'junctions and ends,', len(E), 'roads,', round(sum(LineString(e[2]).length for e in E)), 'm;', sum(i not in name for i in range(len(E))), 'without a name;', len(open(sys.argv[3]).read()) // 1024, 'KB')
if len(sys.argv) > 4 and sys.argv[4].endswith('.png'):
    s = 2.4; im = Image.new('RGB', (int((x1 - x0) * s), int((z1 - z0) * s)), (225, 235, 215)); d = ImageDraw.Draw(im); T = lambda c: [((x - x0) * s, (z - z0) * s) for x, z, *_ in c]
    d.polygon(T(road.exterior.coords), fill=(190, 190, 195)); [d.polygon(T(r.coords), fill=(225, 235, 215)) for r in road.interiors]
    for i, e in enumerate(E):
        c = (30, 110, 230) if i in name else (230, 60, 40); d.line(T(e[2]), fill=c, width=3)
        if i in name and LineString(e[2]).length > 25: x, z = LineString(e[2]).interpolate(0.5, normalized=True).coords[0]; d.text(((x - x0) * s, (z - z0) * s - 10), name[i], fill=(0, 0, 0))
    for g in ids: x, z = T([N[g]])[0]; d.ellipse((x - 4, z - 4, x + 4, z + 4), fill=(0, 0, 0))
    im.save(sys.argv[4])
