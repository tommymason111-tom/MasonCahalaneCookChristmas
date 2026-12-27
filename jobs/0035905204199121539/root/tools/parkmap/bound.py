# THE EDGE OF THE COMMUNITY: a tall hedge all along the line the owner drew on the map, the entrance gates where it crosses the main road.
# line(L, H, page) -> (runs, gate, gate2): the hedge as clean lines standing back from the kerbs, and { x, z, ry, w } for the gates (local x across the
# road, z the way out); gate2: the same for the black ones by the houses. The drawn line's in the map picture's own pixels (make.py's check picture: 1.6 to a metre, 20 m of margin).
import math
import numpy as np
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from lay import polys

ROUND = [(737, 174), (762, 197), (790, 216), (799, 240), (801, 296), (865, 311), (950, 318), (1040, 333), (1120, 348), (1200, 385), (1290, 435), (1365, 470), (1393, 500), (1410, 550), (1433, 640), (1465, 775), (1505, 862), (1548, 935), (1583, 1010), (1570, 1130), (1553, 1229), (1500, 1225), (1395, 1225), (1200, 1190), (1000, 1165), (850, 1130), (802, 1106), (806, 1060), (835, 965), (865, 860), (883, 760), (888, 749), (860, 744), (800, 733), (726, 721)]
OTHERS = [[(545, 648), (470, 634), (400, 627), (347, 617)], [(341, 659), (405, 667)], [(461, 672), (500, 676), (541, 686)], [(752, 702), (800, 711), (866, 715)], [(880.6, 730.6), (911.8, 736.9)]]
GATE = (341, 640); GATE2 = (863, 720); SKEW = 0.13; BACK, WING = 1.75, 8.0      # (SKEW: how far the black gates are turned on the spot from square across the road, so that what you see through them is where their photo has it: 7.5 degrees. How far the middle of the hedge stands back from the kerb; how far the gates' railings run on each side before it takes over)

def line(L, H, page):
    b = page.bounds; W = lambda p: np.array([p[0] / 1.6 - 20 + b[0], p[1] / 1.6 - 20 + b[1]]); road = L['road']
    # the gates: square across the main road at the line
    def across(at, wide=30, out=None):      # (wide: how far up and down to look for the middle of the road; 0: just where it says. out: a way that's out from it)
        c = W(at); best = None
        if wide: c = np.array(road.intersection(LineString([c + np.array([0.0, -wide]), c + np.array([0.0, wide])])).centroid.coords[0])
        for a in np.linspace(0, math.pi, 361)[:-1]:
            u = np.array([math.cos(a), math.sin(a)]); s = LineString([c - u * 30, c + u * 30]).intersection(road); s = next((g for g in getattr(s, 'geoms', [s]) if g.distance(Point(c)) < 0.05), None)
            if s is not None and (best is None or s.length < best[0]): best = (s.length, u, np.array(s.interpolate(0.5, normalized=True).coords[0]))
        w, u, c = best; n = np.array([-u[1], u[0]]); n = n if n @ (np.array(out) if out else c - W((900, 700))) > 0 else -n; u = np.array([n[1], -n[0]]); return dict(x=float(c[0]), z=float(c[1]), ry=float(math.atan2(n[0], n[1])), w=float(w), n=n, u=u)
    gate, gate2 = across(GATE), across(GATE2, 0, (0, 1)); t = gate2['ry'] + SKEW; gate2.update(ry=t, n=np.array([math.sin(t), math.cos(t)]), u=np.array([math.cos(t), -math.sin(t)])); c = np.array([gate['x'], gate['z']]); u, n, w = gate['u'], gate['n'], gate['w']
    # everything built on, drawn together: the hedge keeps to one clean line round the outside of it
    def ring(back, close=30):
        g = unary_union([road, L['drive']] + [h['foot'] for h in H]).buffer(close).buffer(-close); g = max(polys(g), key=lambda q: q.area); return LineString(g.buffer(back, join_style='round', quad_segs=6).exterior.simplify(0.35).coords)
    runs = []
    r = ring(BACK); D = [W(p) for p in ROUND]
    # round the outside: from the reeds, round the end of the top homes, then the ring from there right round to the main road
    s0, s1 = r.project(Point(D[4])), r.project(Point(D[30])); m = r.project(Point(D[18])); N = r.length
    way = 1 if ((m - s0) % N) < ((s1 - s0) % N) else -1; go = ((s1 - s0) * way) % N; pts = [tuple(r.interpolate((s0 + way * t) % N).coords[0]) for t in np.arange(0, go, 1.0)] + [tuple(r.interpolate(s1).coords[0])]
    runs.append([tuple(D[0]), tuple(D[1]), tuple(D[2]), tuple(D[3])] + pts)
    # along the main road, both sides: straight lines beside the kerb
    def beside(P, back=BACK):
        e = road.buffer(back, join_style='round', quad_segs=6).boundary; G = list(getattr(e, 'geoms', [e])); D = LineString([tuple(W(q)) for q in P]); out = []
        for t in np.linspace(0, 1, 40): p = D.interpolate(t, normalized=True); out.append(min((g.interpolate(g.project(p)) for g in G), key=lambda q: q.distance(p)).coords[0])
        return out
    runs.append(beside(ROUND[31:])); end = WING + 0.6
    for P in OTHERS[:2]:      # (from the end of the gates' railings)
        q = beside(P[::-1] if P is OTHERS[0] else P, end); sg = 1 if (np.array(q[3]) - c) @ u > 0 else -1; e = c + u * sg * (w / 2 + end); runs.append([tuple(e - n * 0.6)] + [p for p in q if (np.array(p) - c) @ n < -4])
    runs.append(beside(OTHERS[2])); side = lambda g: np.array([gate2['x'], gate2['z']]) + gate2['u'] * 7.45 * g + gate2['n'] * (-1.29 if g < 0 else 0.35)      # (right at the end of the laurel by each gate, a little way into it: park_gate2.js's HEDGE, which stands askew. No way between the two)
    runs.append([tuple(W(OTHERS[3][0])), tuple(W((846, 714.5))), tuple(side(-1))]); runs.append([tuple(side(1))] + [tuple(W(p)) for p in OTHERS[4]])      # (along the middle of the strip of grass between the two roads to the gates by the houses, and on from them along the main road)
    out = []
    for q in runs:
        g = LineString([p for i, p in enumerate(q) if i == 0 or math.dist(p, q[i - 1]) > 0.02]).simplify(0.3); out.append(g)
    return out, gate, gate2
