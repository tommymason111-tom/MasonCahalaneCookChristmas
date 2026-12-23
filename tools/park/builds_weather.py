# (read in by builds.py) WEATHER: nothing that's stood by the sea for thirty years is one flat colour. A building's plain surfaces are cut into small squares
# and each corner's shaded by what would have happened to it: rain running down paint, mud splashed up at the foot of a wall, moss where it's damp, a path
# worn across the turf. It costs a few triangles near to, and no pictures at all. weather(S, rules, cell) does a whole shape at once: rules says which
# surfaces (by their picture's name), how small the squares are near and far, and what happens to them.
from shapely.geometry import Polygon as _Pg, LineString as _Ln, Point as _Pt, box as _Bx; from shapely.prepared import prep; from shapely import constrained_delaunay_triangles
def _h(i, j, s): v = math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - math.floor(v)
def vn(x, y=0.0, s=0):      # (a smooth wander, 0 to 1)
    i, j = math.floor(x), math.floor(y); a, b = x - i, y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (_h(i, j, s) * (1 - a) + _h(i + 1, j, s) * a) * (1 - b) + (_h(i, j + 1, s) * (1 - a) + _h(i + 1, j + 1, s) * a) * b
def fb(x, y=0.0, s=0): return vn(x, y, s) * .55 + vn(x * 2.13 + 7, y * 2.13 + 3, s + 1) * .29 + vn(x * 4.4 + 1, y * 4.4 + 9, s + 2) * .16
step_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); mix_ = lambda a, b, t: tuple(p + (q - p) * t for p, q in zip(a, b)); mul_ = lambda a, k: tuple(min(4, max(0, v * w)) for v, w in zip(a, k if hasattr(k, '__len__') else (k,) * 3))
class At:      # (a spot on a surface: p where it is, n the way it faces, u along it, y how high, y0 and y1 its foot and its top)
    __slots__ = ('p', 'n', 'u', 'y', 'y0', 'y1', 'x', 'z')
def weather(S, rules, big=.5):
    NM = {v: k for k, v in LAY.items()}; own = {}
    for t in S.I: own.setdefault(t[0], []).append(t)
    starts = sorted(own); import bisect; Q = Shape(S.far); Q.panes = S.panes
    for b, n, no in S.F:
        ts = [t for k in starts[bisect.bisect_left(starts, b):bisect.bisect_left(starts, b + n)] for t in own[k]]; r = rules.get(NM[S.L[b]]); P = np.array(S.P[b:b + n]); N0 = np.asarray(S.N[b])
        ok = r and S.K[b] == OWN and n < 60 and all(np.allclose(q, N0) for q in S.N[b + 1:b + n])
        if ok: e = np.cross(P[1:-1] - P[0], P[2:] - P[0]); A = np.linalg.norm(e.sum(0)) / 2; ok = A > r.get('least', big) and ('only' not in r or r['only'](P, A))
        if ok: g = nrm(e.sum(0)); g = g if g @ N0 > 0 else -g; ok = abs(g @ (P - P[0]).T).max() < .004
        if not ok:
            o = len(Q.P); Q.P += S.P[b:b + n]; Q.N += S.N[b:b + n]; Q.UV += S.UV[b:b + n]; Q.C += S.C[b:b + n]; Q.L += S.L[b:b + n]; Q.K += S.K[b:b + n]; Q.I += [tuple(i - b + o for i in t) for t in ts]; Q.F.append((o, n, no)); continue
        up = abs(g[1]) > .9; U = nrm(v3(1, 0, 0) - g * g[0]) if up else nrm(np.cross(UP, g)); V = np.cross(g, U); V = -V if not up and V[1] < 0 else V; O = P[0]; xy = np.c_[(P - O) @ U, (P - O) @ V]; G = _Pg(xy); G = G if G.is_valid else G.buffer(0)
        M_, *_ = np.linalg.lstsq(np.c_[xy, np.ones(n)], np.array(S.UV[b:b + n], 'f8'), rcond=None); T_, *_ = np.linalg.lstsq(np.c_[xy, np.ones(n)], np.array(S.C[b:b + n], 'f8'), rcond=None)
        cu, cv = r['far' if S.far else 'near']; x0, y0, x1, y1 = G.bounds; hw = (O @ U, O @ V); cut = lambda a, e_, c, h: [a] + [q for q in np.arange(math.ceil((a + h) / c + .25) * c - h, e_ - .25 * c, c)] + [e_]; XS, YS = cut(x0, x1, cu, hw[0]), cut(y0, y1, cv, hw[1]); lo, hi = P[:, 1].min(), P[:, 1].max()
        if not up and not S.far: YS = sorted(set(YS) | {y for y in (y0 + .14, y0 + .4, y1 - .42, y1 - .15) if y0 < y < y1 and min(abs(y - q) for q in YS) > .09})
        elif not up and hi > 4.5: YS = sorted({*YS, y1 - .42, y1 - .15})
        o = len(Q.P); seen = {}; cnt = 0; fn = r['fn']
        def vert(x, y):
            k = (round(x, 3), round(y, 3))
            if k in seen: return seen[k]
            a = At(); a.p = O + U * x + V * y; a.n = g; a.x, a.y, a.z = a.p; a.u = a.p @ U; a.y0, a.y1 = lo, hi; q = np.array((x, y, 1)); seen[k] = i = len(Q.P); Q.P.append(a.p); Q.N.append(N0); Q.UV.append(tuple(q @ M_)); Q.C.append(tuple(min(4, max(0, v)) for v in fn(a, tuple(q @ T_)))); Q.L.append(S.L[b]); Q.K.append(S.K[b]); return i
        full = G.area > (x1 - x0) * (y1 - y0) * .9995; pg = prep(G)
        for a, c in zip(XS, XS[1:]):
            for d, e_ in zip(YS, YS[1:]):
                B = _Bx(a, d, c, e_); geo = [B] if full or pg.contains(B) else [q for q in (lambda w: w.geoms if hasattr(w, 'geoms') else [w])(G.intersection(B)) if q.geom_type == 'Polygon' and q.area > 1e-5]
                for q in geo:
                    c_ = [tuple(w) for w in q.exterior.coords[:-1]]; c_ = c_ if q.exterior.is_ccw else c_[::-1]; ids = [vert(*w) for w in c_]
                    if len(ids) == 4 and q.area > .999 * (c - a) * (e_ - d): ids = ids[(cnt := cnt + 1) % 2:] + ids[:cnt % 2]
                    if abs(q.convex_hull.area - q.area) < 1e-6: pr = [(ids[0], ids[i], ids[i + 1]) for i in range(1, len(ids) - 1)]
                    else: pr = [tuple(vert(*w) for w in t.exterior.coords[:-1]) for t in constrained_delaunay_triangles(q).geoms]
                    Q.I += [t if np.cross(Q.P[t[1]] - Q.P[t[0]], Q.P[t[2]] - Q.P[t[0]]) @ N0 > 0 else (t[0], t[2], t[1]) for t in pr]
        Q.F.append((o, len(Q.P) - o, 1 if no else 2))
    for k in ('P', 'N', 'UV', 'C', 'L', 'K', 'I', 'F'): setattr(S, k, getattr(Q, k))
# ---- what happens to each
MUD, MOSS, SALT = lin('4a4236'), lin('4c5a35'), lin('c9cdc8')
def painted(pale=None, k=1.0, runs=()):      # (paint on render: faded in patches, dirty where the rain runs off the roof, splashed and green at the foot. runs: (u, y, how long, how wide) something that drips on it)
    def fn(a, c):
        m = max(c); pl = pale or mix_(c, (m, m, m), .35); f = fb(a.u * .33, a.y * .7, 11); c = mul_(c, 1 + k * .42 * (f - .5) + k * .16 * (vn(a.u * 1.9, a.y * .35, 5) - .5)); c = mix_(c, pl, k * .55 * step_(.52, .8, fb(a.u * .5, a.y * .45, 23)))
        run = step_(.5, .92, vn(a.u * 2.7, 0, 31)) * math.exp(-(a.y1 - a.y) / (.35 + 1.3 * vn(a.u * 1.3, 0, 7))); c = mix_(c, mul_(c, (.42, .5, .5)), k * .75 * run); h = a.y - a.y0; c = mul_(c, 1 - .6 * step_(4.5, 4.84, a.y)) if a.y1 > 4.5 else c      # (and the drip line under a coping)
        for u, y, L, w in runs:
            if y - L < a.y <= y + .02 and abs(a.u - u) < w: c = mix_(c, mul_(c, (.55, .5, .45)), .8 * (1 - (y - a.y) / L) * (1 - abs(a.u - u) / w) ** .5)
        return mix_(c, mix_(MUD, MOSS, vn(a.u * .8, 0, 3)), k * math.exp(-h / .22) * (.25 + .55 * vn(a.u * 1.6, 0, 9))) if a.y0 < 1 else mix_(c, mul_(c, .55), k * .6 * math.exp(-h / .16))
    return fn
def boards(a, c):      # (stained timber: silvering where the weather gets at it, darker under the eaves and at the foot)
    w = fb(a.u * .8, a.y * 1.7, 41); c = mul_(c, .62 + .56 * w); g = sum(c) / 3; c = mix_(c, (g * 1.35, g * 1.3, g * 1.25), .4 * step_(.5, .85, fb(a.u * .4, a.y * 3, 47))); return mul_(c, 1 - .35 * math.exp(-(a.y - a.y0) / .18)) if a.y0 < .5 else c
def slates(a, c):      # (lichen in pale rounds, streaks down the slope, a green edge by the gutter)
    f = fb(a.u * .55, a.y * .9, 53); s = vn(a.u * 2.2, a.y * .15, 59); c = mul_(c, .72 + .42 * f + .24 * s); c = mix_(c, mul_(c, (1.55, 1.5, 1.2)), .6 * step_(.56, .78, fb(a.u * 1.1 + 5, a.y * 1.4, 61))); return mix_(c, mul_(c, (.62, .78, .5)), .5 * math.exp(-(a.y - a.y0) / .3))
def bricks(a, c):      # (damp and green at the foot, white salts, soot under the coping)
    h = a.y - a.y0; c = mul_(c, .82 + .36 * fb(a.u * .7, a.y * 1.2, 67)); c = mix_(c, mul_(c, (2.1, 2.3, 2.5)), .34 * step_(.6, .85, fb(a.u * .9, a.y * 2, 71))); return mix_(mix_(c, mul_(c, (.5, .62, .42)), .75 * math.exp(-h / .16) * (.4 + .6 * vn(a.u * 1.4, 0, 73))), mul_(c, .55), .5 * math.exp(-(a.y1 - a.y) / .07))
def ways(lines, w=.55): L = [_Ln(q) for q in lines]; return lambda x, z: max((math.exp(-(q.distance(_Pt(x, z)) / w) ** 2) for q in L), default=0)      # (how much a spot's walked on)
def paved(way, edges=()):      # (block paving: pale where everybody walks, dark spills and drips, moss along the walls)
    def fn(a, c):
        f = fb(a.x * .5, a.z * .5, 83); c = mul_(c, .8 + .4 * f); c = mix_(c, mul_(c, (1.22, 1.2, 1.17)), way(a.x, a.z) * (.55 + .45 * vn(a.x * 1.3, a.z * 1.3, 85))); c = mix_(c, mul_(c, .5), .7 * step_(.66, .86, fb(a.x * 1.15 + 4, a.z * 1.15, 87))); e = min((abs((a.x if ax == 'x' else a.z) - v) for ax, v in edges), default=9); return mix_(c, mul_(c, (.5, .62, .38)), .75 * math.exp(-e / .3) * (.3 + .7 * vn(a.x * 1.2, a.z * 1.2, 89)))
    return fn
def matting(way, wet, edge, x0):      # (artificial grass: rolls two metres wide, one with its pile this way and the next that; trodden flat and dull where people walk, darker where it's splashed, dirt and leaves blown up against the walls)
    def fn(a, c):
        k = math.floor((a.x - x0) / 2 + .25); c = mul_(c, (.96 if k % 2 else 1.04) * (.94 + .12 * _h(k, 0, 91)) * (.8 + .4 * fb(a.x * .27, a.z * .27, 93)) * (.93 + .14 * vn(a.x * 1.7, a.z * .5, 95))); w = way(a.x, a.z) * (.5 + .5 * vn(a.x * .9, a.z * .9, 97)); c = mix_(c, mul_(c, (1.6, 1.12, 1.45)), .7 * w); q = _Pt(a.x, a.z)
        c = mix_(c, mul_(c, .62), .8 * math.exp(-wet.distance(q) / .45) * step_(.35, .7, vn(a.x * .8, a.z * .8, 99))); return mix_(c, mul_(c, (.8, .6, .5)), .7 * math.exp(-edge.distance(q) / .35) * (.35 + .65 * vn(a.x * .9, a.z * .9, 101)))
    return fn
def stones(a, c): return mul_(c, (.88 + .24 * fb(a.x * .9, a.z * .9, 103)) * (1 - .3 * step_(.6, .8, vn(a.x * .55, a.z * .55, 105))))
def afar(a, c):      # (the pool from far off: bars of light across it, deeper blue at the far side and the deep end)
    b = step_(.55, .85, vn(a.z * .62 + a.x * .05 + 3, 0, 107)) * (.55 + .45 * vn(a.x * .3, a.z * .5, 109)); c = mul_(c, .86 + .28 * fb(a.x * .35, a.z * .35, 111)); return mix_(c, (1.5, 2.6, 2.9), .55 * b)
def flakes(F, u0, u1, y0, y1, n, seed, inside=lin('b3ab9d')):      # (paint come away: the bare render showing, a shadow along its top edge)
    if F.S.far: return
    rg = np.random.default_rng(seed)
    for _ in range(n):
        u, y = rg.uniform(u0, u1), y0 + (y1 - y0) * rg.beta(1, 3.2); r = rg.uniform(.03, .13) * (1.6 if rg.random() < .2 else 1); m = 7
        if any(h[0] - r < u < h[1] + r and h[2] - r < y < h[3] + r for h in F.holes): continue
        R = [r * rg.uniform(.55, 1.2) for _ in range(m)]; pt = lambda k, dy=0: [(u + math.cos(i * 6.2832 / m) * R[i] * k * 1.25, max(y0 + .005, y + dy + math.sin(i * 6.2832 / m) * R[i] * k)) for i in range(m)]
        F.shape(pt(1.12, .006), .003, 'plain', dim(inside, .42)); F.shape(pt(1.0), .005, 'render', dim(inside, rg.uniform(.75, 1.05)))
