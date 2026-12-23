# WHAT'S IN THE GARDENS, AND ROUND ABOUT. make.py calls these once the map's laid out:
#   square(...)    the drives squared off (the plan draws them with little steps down their sides)
#   gardens(...)   every home's own garden: a gravel or slabbed edge round it, beds, a hedge, a fence or a low wall along the front, pots, a shed, a storage box
#   streets(...)   drain covers and gully grates, hedgerows, the park's fence
# What's built (boxes, posts, hedges, sheds) goes into the square's own ground drawing, so it costs no more drawings; what grows is a thing of its own.
import math, random
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity, prepare, STRtree
from lay import polys, DEEP

def frame(h):      # home's own way round <-> the map's
    c, s = math.cos(h['ry']), math.sin(h['ry'])
    out = lambda g: affinity.affine_transform(g, [c, s, -s, c, h['x'], h['z']])
    back = lambda g: affinity.affine_transform(g, [c, -s, s, c, -h['x'] * c + h['z'] * s, -h['x'] * s - h['z'] * c])
    return out, back

class Tiles:      # (a great big shape in small pieces: quick to ask about one spot of it)
    def __init__(s, g, size=24):
        s.p = []
        for q in polys(g):
            x0, z0, x1, z1 = q.bounds
            if x1 - x0 <= size and z1 - z0 <= size: s.p.append(q); continue
            prepare(q); i0, i1, j0, j1 = (math.floor(v / size) for v in (x0, x1, z0, z1))
            def cut(a, b, c, d, q=q):
                r = box(a * size, c * size, (b + 1) * size, (d + 1) * size)
                if not q.intersects(r): return
                if q.contains(r) and (b - a) * (d - c) >= 0 and a == b and c == d: s.p.append(r); return
                if a == b and c == d: s.p += polys(q.intersection(r)); return
                m = (a + b) // 2; n = (c + d) // 2
                for a_, b_ in ((a, m), (m + 1, b)):
                    for c_, d_ in ((c, n), (n + 1, d)):
                        if a_ <= b_ and c_ <= d_: cut(a_, b_, c_, d_)
            cut(i0, i1, j0, j1)
        s.t = STRtree(s.p)
    def within(s, g, r): return bool(s.t.query(g, predicate='dwithin', distance=r).size)
    def clip(s, zone): return unary_union([s.p[i].intersection(zone) for i in s.t.query(zone)]) if len(s.p) else Polygon()
    def far(s, g, r): return not s.within(g, r)
    def holds(s, g): return g.within(s.clip(g.buffer(0.1).envelope))

def square(drive, turf, homes, keep, road):
    tree = STRtree([Point(h['x'], h['z']) for h in homes]); full = []; cut = []; n = 0
    for g in polys(drive):
        if g.area < 14: continue
        h = homes[tree.nearest(g.centroid)]; out, back = frame(h); q = back(g); x0, z0, x1, z1 = q.bounds
        if x1 - x0 > 13 or z1 - z0 < 5: continue
        zs = np.arange(z0 + 0.25, z1, 0.5); lo, hi = [], []
        for z in zs:
            s = q.intersection(LineString([(x0 - 1, z), (x1 + 1, z)]))
            if not s.is_empty: b = s.bounds; lo.append(b[0]); hi.append(b[2])
        if not lo: continue
        a, b = np.percentile(lo, 30), np.percentile(hi, 70)      # (as wide as most of it is)
        if b - a < 2.2: continue
        r = box(a, z0, b, z1)
        if r.intersection(q).area < 0.72 * q.area: continue
        n += 1; R = out(r); full.append(R); cut += [p for p in polys(g.difference(R)) if p.buffer(-0.62).is_empty]
    full = unary_union(full).intersection(turf.buffer(0.01)).difference(keep).difference(road); cut = unary_union(cut) if cut else Polygon()
    return drive.union(full).difference(cut), full, cut, n

SHRUBS = ('op-shrub-1', 'op-shrub-2', 'op-shrub-3')
class Kit:      # pieces built into the ground's own drawing (K.near) and, plainly, into the far one (K.far)
    def __init__(k, at, lay, ground=None): k.at = at; k.lay = lay; k.far = []; k.shadow = []; k.y = ground or (lambda x, z: 0.0)
    def plain(k, x, z, ry, w, d, y0, y1, name, tint, top, tt): k.box(x, z, ry, w, d, y0, y1, name, tint, top, tt)
    def box(k, x, z, ry, w, d, y0, y1, name, tint=1.0, top=None, toptint=None, foot=0.72, taper=0.0, far=False, thin=False):
        c, s = math.cos(ry), math.sin(ry); M = k.at(x, z); ln, m = k.lay(name); tn, tm = k.lay(top or name); P = lambda a, b: (x + a * c + b * s, z - a * s + b * c); w2, d2 = w / 2, d / 2; t = taper; tt = toptint or tint * 1.08
        ox, oz = (round(x / m) * m, round(z / m) * m) if m else (0, 0)
        for (a0, b0), (a1, b1), n in (((-w2, d2), (w2, d2), (s, c)), ((w2, -d2), (-w2, -d2), (-s, -c)), ((w2, d2), (w2, -d2), (c, -s)), ((-w2, -d2), (-w2, d2), (-c, s)))[:2 if thin else 4]:
            L = math.hypot(a1 - a0, b1 - b0); f = lambda a, b: (a * (1 - t / max(w2, 1e-3)), b * (1 - t / max(d2, 1e-3)))
            p0, p1, q0, q1 = P(a0, b0), P(a1, b1), P(*f(a0, b0)), P(*f(a1, b1)); M.quad([(p0[0], y0, p0[1]), (p1[0], y0, p1[1]), (q1[0], y1, q1[1]), (q0[0], y1, q0[1])], (n[0], 0, n[1]), [(0, 0), (L, 0), (L, y1 - y0), (0, y1 - y0)], ln, [tint * foot, tint * foot, tint, tint])
        q = [P(a * (w2 - t), b * (d2 - t)) for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1))]; W, D = w - 2 * t, d - 2 * t; M.quad([(p[0], y1, p[1]) for p in q], (0, 1, 0), [(0, 0), (W, 0), (W, D), (0, D)], tn, tt)
        if far: k.far.append((x, z, ry, w, d, y0, y1, name, tint, top or name, tt))
    def flat(k, x, z, ry, w, d, y, name, tint=1.0):
        c, s = math.cos(ry), math.sin(ry); M = k.at(x, z); ln, m = k.lay(name); M.quad([(x + a * w / 2 * c + b * d / 2 * s, y, z - a * w / 2 * s + b * d / 2 * c) for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1))], (0, 1, 0), [(0, 0), (w, 0), (w, d), (0, d)], ln, tint)
    def disc(k, x, z, r, y, name, tint=1.0, n=10, r0=0.0):
        M = k.at(x, z); ln, m = k.lay(name); T = [2 * math.pi * i / n for i in range(n)]; V = [M.vert(x + r * math.cos(t), y, z + r * math.sin(t), 0, 1, 0, r + r * math.cos(t), r + r * math.sin(t), ln, tint) for t in T]
        if r0:
            I = [M.vert(x + r0 * math.cos(t), y, z + r0 * math.sin(t), 0, 1, 0, r + r0 * math.cos(t), r + r0 * math.sin(t), ln, tint) for t in T]
            for i in range(n): j = (i + 1) % n; M.tri(V[i], I[i], V[j]); M.tri(V[j], I[i], I[j])
        else:
            for i in range(1, n - 1): M.tri(V[0], V[i + 1], V[i])
    def pot(k, x, z, r, h, name, tint=1.0, n=8, square=False, ry=0.0):      # (a tub: a lip, the earth in it)
        if square:
            k.box(x, z, ry, 2 * r * 0.92, 2 * r * 0.92, 0, h - 0.05, name, tint, foot=0.7); k.box(x, z, ry, 2 * r, 2 * r, h - 0.05, h, name, tint * 1.1, top='mud', toptint=0.7, foot=0.95); return
        M = k.at(x, z); ln, m = k.lay(name); prof = [(0.70, 0.0, 0.65), (0.98, h * 0.55, 0.95), (0.86, h * 0.86, 1.0), (1.0, h * 0.90, 1.1), (1.0, h, 1.12), (0.84, h, 1.0), (0.80, h - 0.05, 0.5)]; T = [2 * math.pi * i / n for i in range(n + 1)]; R = []
        for i, (f, y, c) in enumerate(prof):
            a, b = prof[max(0, i - 1)], prof[min(len(prof) - 1, i + 1)]; dy, dr = b[1] - a[1], (b[0] - a[0]) * r; l = math.hypot(dy, dr) + 1e-9; ny, nr = -dr / l, dy / l
            R.append([M.vert(x + r * f * math.cos(t), y, z + r * f * math.sin(t), math.cos(t) * nr, ny, math.sin(t) * nr, r * t, y, ln, tint * c) for t in T])
        for a, b in zip(R, R[1:]):
            for i in range(n): M.tri(a[i], b[i], a[i + 1]); M.tri(a[i + 1], b[i], b[i + 1])
        k.disc(x, z, r * 0.8, h - 0.05, 'mud', 0.7, n)
    def hedge(k, a, b, h, d, r, tint=1.0, name='hedge', step=1.1, rough=1.0):      # (clipped, but it's a hedge: it bulges)
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a)
        if L < 0.3: return
        u = (b - a) / L; w = np.array([-u[1], u[0]]); n = max(1, round(L / step)); M = k.at(*((a + b) / 2)); ln, m = k.lay(name); S = []
        for i in range(n + 1):
            p = a + u * L * i / n; e = 0.86 if i in (0, n) else 1; D = d * e * (1 + r.uniform(-0.08, 0.08) * rough); H = h * (1 + r.uniform(-0.04, 0.05) * rough) * (0.96 if i in (0, n) else 1); o = r.uniform(-0.03, 0.03)
            S.append((p, [(-D * 0.46 + o, 0.0, 0.42), (-D * 0.52 + o, H * 0.5, 0.92), (-D * 0.40 + o, H * 0.93, 1.12), (0 + o, H, 1.2), (D * 0.40 + o, H * 0.93, 1.12), (D * 0.52 + o, H * 0.5, 0.92), (D * 0.46 + o, 0.0, 0.42)]))
        NN = [(-1, -0.05), (-0.98, 0.2), (-0.6, 0.8), (0, 1), (0.6, 0.8), (0.98, 0.2), (1, -0.05)]; V = []
        for i, (p, q) in enumerate(S):
            v = 0; row = []
            for j, (o, y, c) in enumerate(q):
                if j: v += math.hypot(o - q[j - 1][0], y - q[j - 1][1])
                g = p + w * o; row.append(M.vert(g[0], y + float(k.y(g[0], g[1])), g[1], w[0] * NN[j][0], NN[j][1], w[1] * NN[j][0], L * i / n, v, ln, tint * c * r.uniform(0.94, 1.06)))
            V.append(row)
        def face(A, B, C):
            pa, pb, pc = (np.array(M.v[q][:3], float) * (0.01, 0.002, 0.01) for q in (A, B, C)); nn = sum(np.array(M.v[q][3:6], float) for q in (A, B, C)); M.tri(A, B, C) if np.cross(pb - pa, pc - pa) @ nn >= 0 else M.tri(A, C, B)
        for r0, r1 in zip(V, V[1:]):
            for j in range(6): face(r0[j], r1[j], r1[j + 1]); face(r0[j], r1[j + 1], r0[j + 1])
        for (p, q), row, sg in ((S[0], V[0], -1), (S[-1], V[-1], 1)):      # (its ends)
            gy = float(k.y(p[0], p[1])); c = M.vert(p[0] + u[0] * sg * d * 0.12, gy + h * 0.5, p[1] + u[1] * sg * d * 0.12, u[0] * sg, 0.1, u[1] * sg, 0.3, h * 0.5, ln, tint); E = [M.vert(p[0] + w[0] * o, y + gy, p[1] + w[1] * o, u[0] * sg, 0.15, u[1] * sg, 0.3 + o, y, ln, tint * c_) for o, y, c_ in q]
            for j in range(6): face(c, E[j], E[j + 1])
        mid = (a + b) / 2; gm = float(k.y(mid[0], mid[1])); k.far.append((mid[0], mid[1], math.atan2(-u[1], u[0]), L, d, min(0, gm), gm + h, name, tint * 0.9, name, tint * 1.15))
    def fence(k, a, b, kind, r):
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a)
        if L < 0.6: return
        u = (b - a) / L; ry = math.atan2(-u[1], u[0]); n = max(1, round(L / (1.5 if kind != 'panel' else 1.83))); step = L / n; P = [a + u * step * i for i in range(n + 1)]
        name, tint, h = {'ranch': ('upvc', 1.0, 0.72), 'picket': ('upvc', 1.0, 0.8), 'black': ('c:26292c', 1.0, 0.8), 'rail': ('c:4a4d50', 1.0, 1.05), 'panel': ('timber', 0.9, 1.6), 'post': ('timber', 0.85, 0.55)}[kind]
        for p in P: k.box(p[0], p[1], ry, 0.09, 0.09, 0, h + 0.07, name, tint, foot=0.8)
        for p, q in zip(P, P[1:]):
            m = (p + q) / 2; w = step - 0.09
            if kind == 'rail':
                for y in (0.45, 1.0): k.box(m[0], m[1], ry, w + 0.09, 0.045, y, y + 0.05, name, tint, foot=1, thin=True)
                continue
            if kind == 'panel':
                k.box(m[0], m[1], ry, w, 0.04, 0.05, h, name, tint * r.uniform(0.92, 1.06), foot=0.8, thin=True)
                for y in (0.35, 1.2): k.box(m[0], m[1], ry, w, 0.07, y, y + 0.07, name, tint * 0.86, foot=1, thin=True)
            elif kind == 'picket':
                for y in (0.2, 0.55): k.box(m[0], m[1], ry, w, 0.03, y, y + 0.06, name, tint * 0.95, foot=1, thin=True)
                t = max(2, round(w / 0.17))
                for i in range(t): g = p + u * (0.045 + w * (i + 0.5) / t); k.box(g[0], g[1], ry, 0.075, 0.045, 0.06, h, name, tint, foot=0.85, taper=0.008, thin=True)
            else:
                for y in ((0.16, 0.38, 0.6) if kind != 'post' else (0.4,)): k.box(m[0], m[1], ry, w, 0.035, y, y + (0.1 if kind == 'ranch' else 0.05), name, tint, foot=0.92, thin=True)
        mid = (a + b) / 2; k.far.append((mid[0], mid[1], ry, L, 0.08, 0.05 if kind == 'panel' else 0.3, h, name, tint * (0.95 if kind == 'panel' else 0.75), name, tint))
    def wall(k, a, b, h, name, tint=1.0, t=0.22):
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a)
        if L < 0.4: return
        u = (b - a) / L; ry = math.atan2(-u[1], u[0]); m = (a + b) / 2; k.box(m[0], m[1], ry, L, t, 0, h, name, tint, far=True); k.box(m[0], m[1], ry, L + 0.06, t + 0.08, h, h + 0.06, 'kerb', 1.08, foot=0.85)
        for p in (a, b): k.box(p[0], p[1], ry, 0.3, 0.3, 0, h + 0.16, name, tint); k.box(p[0], p[1], ry, 0.38, 0.38, h + 0.16, h + 0.23, 'kerb', 1.1, foot=0.85, taper=0.03)
    def edge(k, a, b, w, t=0.07, h=0.03, name='kerb'):
        L = np.linalg.norm(b - a); n = max(1, math.ceil(L / 9)); ln, m = k.lay(name)
        for i in range(n):
            p, q = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; l = L / n; P, Q = p + w * t, q + w * t; M = k.at(*((p + q) / 2)); M.quad([(p[0], h, p[1]), (q[0], h, q[1]), (Q[0], h, Q[1]), (P[0], h, P[1])], (0, 1, 0), [(0, 0), (l, 0), (l, t), (0, t)], ln, 0.95); M.quad([(P[0], 0, P[1]), (Q[0], 0, Q[1]), (Q[0], h, Q[1]), (P[0], h, P[1])], (w[0], 0, w[1]), [(0, 0), (l, 0), (l, h), (0, h)], ln, 0.6); M.quad([(p[0], 0, p[1]), (q[0], 0, q[1]), (q[0], h, q[1]), (p[0], h, p[1])], (-w[0], 0, -w[1]), [(0, 0), (l, 0), (l, h), (0, h)], ln, 0.62)
    def shed(k, x, z, ry, w, d, h, body, bt, door, roof='c:3a3d40'):      # (ry: which way its doors face)
        c, s = math.cos(ry), math.sin(ry); P = lambda a, b: (x + a * c + b * s, z - a * s + b * c); M = k.at(x, z); top = h + 0.42; ln, m = k.lay(body); rn, rm = k.lay(roof)
        k.box(x, z, ry, w + 0.16, d + 0.16, 0, 0.06, 'slabs', 0.9); k.box(x, z, ry, w, d, 0.06, h, body, bt, foot=0.66, far=True)
        for b, sg in ((d / 2, 1), (-d / 2, -1)):      # the gables
            q = [P(-w / 2 * sg, b), P(w / 2 * sg, b), P(0, b)]; V = [M.vert(q[0][0], h, q[0][1], s * sg, 0, c * sg, 0, h, ln, bt), M.vert(q[1][0], h, q[1][1], s * sg, 0, c * sg, w, h, ln, bt), M.vert(q[2][0], top, q[2][1], s * sg, 0, c * sg, w / 2, top, ln, bt * 1.03)]; M.tri(*V)
        e = 0.12; R = w / 2 + e; dy = 0.42 * R / (w / 2); sl = math.hypot(R, dy); nx, ny = dy / sl, R / sl
        for sg in (1, -1):
            q = [P(sg * R, d / 2 + e), P(sg * R, -d / 2 - e), P(0, -d / 2 - e), P(0, d / 2 + e)]; y0, y1 = top - dy + 0.03, top + 0.04; M.quad([(q[0][0], y0, q[0][1]), (q[1][0], y0, q[1][1]), (q[2][0], y1, q[2][1]), (q[3][0], y1, q[3][1])], (sg * nx * c, ny, -sg * nx * s), [(0, 0), (d + 2 * e, 0), (d + 2 * e, sl), (0, sl)], rn, 1.0)
            M.quad([(q[0][0], y0, q[0][1]), (q[1][0], y0, q[1][1]), (q[1][0], y0 - 0.09, q[1][1]), (q[0][0], y0 - 0.09, q[0][1])], (sg * c, 0, -sg * s), [(0, 0), (d, 0), (d, .09), (0, .09)], rn, 0.8)
            for b, f in ((d / 2 + e, 1), (-d / 2 - e, -1)): p, t = P(sg * R, b), P(0, b); M.quad([(p[0], y0 - 0.09, p[1]), (t[0], y1 - 0.09, t[1]), (t[0], y1, t[1]), (p[0], y0, p[1])], (s * f, 0, c * f), [(0, 0), (R, 0), (R, .09), (0, .09)], k.lay('upvc')[0], 0.92)
        for a in (-0.42, 0.42):      # its doors, their frames, hinges and a bolt
            p = P(a * min(1, (w - 0.4) / 1.5), d / 2 + 0.015); dw = min(0.8, (w - 0.35) / 2); k.box(p[0], p[1], ry, dw, 0.05, 0.1, min(1.85, h - 0.08), door, 1.0, foot=0.86)
            for y in (0.42, 1.4): g = P(a * min(1, (w - 0.4) / 1.5) + (0.14 if a > 0 else -0.14), d / 2 + 0.045); k.box(g[0], g[1], ry, 0.42, 0.02, y, y + 0.045, 'c:1c1e20', 1, foot=1, thin=True)
        g = P(0.03, d / 2 + 0.05); k.box(g[0], g[1], ry, 0.05, 0.03, 0.95, 1.1, 'c:b9bcbf', 1, foot=1); k.far.append(('roof', x, z, ry, w + 2 * e, d + 2 * e, h, top, roof))
    def store(k, x, z, ry, w=1.35, d=0.65, h=0.62, body='c:cdbfa2', lid='c:8c8069'):      # a garden storage box
        k.box(x, z, ry, w, d, 0, h, body, 1, foot=0.72, taper=0.015); k.box(x, z, ry, w + 0.05, d + 0.05, h, h + 0.07, lid, 1, foot=0.85, taper=0.03); c, s = math.cos(ry), math.sin(ry)
        for i in range(5): a = -w / 2 + w * (i + 0.5) / 5; k.box(x + a * c + (d / 2 + 0.004) * s, z - a * s + (d / 2 + 0.004) * c, ry, w / 5 - 0.05, 0.02, 0.09, h - 0.06, body, 1.06, foot=0.9, thin=True)
    def butt(k, x, z):      # a water butt on its stand
        k.pot(x, z, 0.27, 0.3, 'c:2a2d2f', 1, 8); M = k.at(x, z); ln, m = k.lay('c:2f4a3a'); T = [2 * math.pi * i / 10 for i in range(11)]; R = [[M.vert(x + r_ * math.cos(t), y, z + r_ * math.sin(t), math.cos(t), 0.0, math.sin(t), 0, 0, ln, c) for t in T] for r_, y, c in ((0.24, 0.3, 0.7), (0.29, 0.7, 1), (0.25, 1.15, 1.05))]
        for a, b in zip(R, R[1:]):
            for i in range(10): M.tri(a[i], b[i], a[i + 1]); M.tri(a[i + 1], b[i], b[i + 1])
        k.disc(x, z, 0.26, 1.16, 'c:23262a', 1, 10)

class Later:      # (the ground isn't cut into squares till everything's been laid out: what to build is written down first, built after)
    def __init__(s): s.q = []
    def __getattr__(s, name): return lambda *a, **k: s.q.append((name, a, k))
    def play(s, kit):
        for n, a, k in s.q: getattr(kit, n)(*a, **k)

FRONTS = (['hedge'] * 5 + ['ranch', 'picket', 'picket', 'black', 'brick', 'stone', 'post'] + ['open'] * 5)
def gardens(H, L, DES, nan, road):
    K = Later(); things = []; posts = []; solids = []; walls = []; gravel = []; slab = []; beds = []; edges = []; count = {}
    feet = [h['foot'] for h in H]; ftree = STRtree(feet); solidT = Tiles(unary_union([p for h in H for p in h['solid']] + [nan])); lawnT = Tiles(L['lawn']); hardT = Tiles(unary_union([L['drive'], L['path'], L['road'], L['cars'], L['water']])); driveT = Tiles(L['drive']); pathT = Tiles(L['path']); roadT = Tiles(L['road']); taken = []; opp = min(H, key=lambda h: math.hypot(h['x'] - 4, h['z'] - 20)); roads = LineString  # (opp: the one opposite Nan, with the statues: hers is seen to in the game)
    for h in H:
        r = random.Random(h['i'] * 31 + 17); out, back = frame(h); at = h['at']; X = h['L'] / 2; Z = DEEP / 2; e = -h['ds']; ry = h['ry']; mine = h is opp or h['des'].startswith('gate'); d = DES.get(h['des'], {}); px = d.get('path', {'x': 0, 'z': Z}); sol = d.get('solids', [])
        zone = out(box(-X - 5, -Z - 9, X + 5, Z + 16)); lawn = Lh = lawnT.clip(zone); hard = hardT.clip(zone); solid = solidT.clip(zone); drv = driveT.clip(zone); pth = pathT.clip(zone); near_road = roadT.clip(zone); onl = lambda g, m=0.9: g.intersection(lawn).area > m * g.area; Lb = back(Lh) if not Lh.is_empty else Polygon(); hb = back(hard); sb = [box(b[0], b[1], b[2], b[3]) for b in sol] or [box(-X, -Z, X, Z)]; sb = unary_union(sb); others = unary_union([back(f) for t in ftree.query(zone) for f in [feet[t]] if f is not h['foot']] + ([back(nan)] if zone.intersects(nan) else [])) if True else None
        ok = lambda g, a=0.92, m=0.08: g.intersection(Lb).area > a * g.area and sb.distance(g) > m and hb.distance(g) > m and (others.is_empty or others.distance(g) > 0.4)
        base = box(-X, -Z, X, Z); w = r.choice((0.45, 0.55, 0.6)); kind = r.choices(('gravel', 'slabs', None), (6, 3, 2))[0]
        if kind: ring = base.buffer(w, join_style='mitre').difference(base.buffer(-0.02)).intersection(Lb); (gravel if kind == 'gravel' else slab).append(out(ring))
        # ---- beds along the front of it
        occ = []
        if not mine and r.random() < 0.8:
            z0 = Z + (w if kind else 0); xs = np.arange(-X + 0.5, X - 0.4, 0.4); run = []
            for x in list(xs) + [None]:
                if x is not None and ok(box(x - 0.2, z0 + 0.05, x + 0.2, z0 + 0.85), 0.97, 0.12): run.append(x); continue
                if len(run) > 4:
                    a, b = run[0] - 0.15, run[-1] + 0.15
                    if b - a > 5.5: k = r.uniform(3, 5); a = a if r.random() < 0.5 else b - k; b = a + k
                    g = box(a, z0, b, z0 + 0.8); beds.append(out(g)); occ.append(g); x_ = a + 0.4; n = 0
                    while x_ < b - 0.25:
                        x2, z2 = at(x_, z0 + 0.42 + r.uniform(-0.1, 0.1)); q = r.random()
                        if q < 0.42: things.append(('op-shrub-%d' % r.randint(1, 3), x2, z2, r.uniform(0, 6.28), r.uniform(0.42, 0.72), r.randrange(256))); x_ += 0.72
                        else: things.append(('posy', x2, z2, r.uniform(0, 6.28), r.uniform(0.9, 1.35), r.randrange(256))); x_ += 0.46
                    count['bed'] = count.get('bed', 0) + 1
                run = []
        # ---- along the road: where the edge of it is, from the front of the home
        depth = {}
        for x in np.arange(-X - 4, X + 4.01, 0.5):
            a, b = at(x, Z + 0.4), at(x, Z + 15); c = LineString([a, b]).intersection(near_road)
            if not c.is_empty: depth[round(float(x), 1)] = Point(a).distance(c) + 0.4
        style = 'open' if mine else r.choice(FRONTS); tint = r.uniform(0.9, 1.15); front = []
        if style != 'open' and depth:
            run = []
            for x in sorted(depth) + [None]:
                good = x is not None and depth[x] > 2.35 and ok(Point(x, Z + depth[x] - 1.12).buffer(0.34), 0.97, 0.05) and not any(o.distance(Point(x, Z + depth[x] - 1.12)) < 0.35 for o in occ) and (x > -X - 3.6 and x < X + 3.6)
                if good and (not run or (abs(x - run[-1]) < 0.6)): run.append(x); continue
                if len(run) > 3: front.append(run)
                run = [x] if good else []
            for q in front:
                a, b = (q[0], Z + depth[q[0]] - 1.12), (q[-1], Z + depth[q[-1]] - 1.12); A, B = at(*a), at(*b); ln = LineString([A, B]); sides = [(A, B)]
                far = a if e < 0 else b
                if (abs(far[0]) > X + 0.5) and q is (front[0] if e < 0 else front[-1]) and r.random() < 0.7:      # (and back down the side that isn't the drive)
                    zz = far[1]
                    while zz > -Z + 0.6 and ok(box(far[0] - 0.3, zz - 0.5, far[0] + 0.3, zz), 0.97, 0.05): zz -= 0.4
                    if far[1] - zz > 1.5: sides.append((at(far[0], far[1]), at(far[0], zz + 0.1)))
                for A, B in sides:
                    if style == 'hedge': K.hedge(A, B, r.choice((0.55, 0.7, 0.85)), 0.42, r, tint)
                    elif style in ('brick', 'stone'): K.wall(A, B, 0.38, style, tint * (0.8 if style == 'brick' else 1))
                    else: K.fence(A, B, style, r)
                    s_ = LineString([A, B]).buffer(0.16, cap_style='flat'); solids.append(s_); walls.append((A, B, 0.32, 0.8)); taken.append(s_); occ.append(back(s_))
            if front: count[style] = count.get(style, 0) + 1
        # ---- something in the middle of the grass: a round bed, a palm, a clipped ball, a little tree
        free_ = lambda g, m=0.35: ok(g, 0.98, m) and all(o.distance(g) > m for o in occ)
        if not mine and r.random() < 0.72:
            for _ in range(18):
                x = r.uniform(-X, X) if r.random() < 0.75 else e * (X + r.uniform(0.9, 2.2)); z = Z + r.uniform(1.6, 5) if abs(x) < X else r.uniform(-Z, Z + 4); R = r.uniform(0.7, 1.05); g = Point(x, z).buffer(R, quad_segs=3)
                if not free_(g): continue
                beds.append(out(g)); occ.append(g); c = at(x, z); mid = r.choice(('op-palm-1', 'op-palm-2', 'op-tree-2', 'op-shrub-2', 'op-rose', 'op-shrub-1', 'op-tree-2')); k = {'op-palm-1': r.uniform(0.6, 0.95), 'op-palm-2': r.uniform(0.6, 0.9), 'op-tree-2': r.uniform(0.5, 0.7), 'op-rose': 1.0}.get(mid, r.uniform(0.9, 1.2)); things.append((mid, *c, r.uniform(0, 6.28), k, r.randrange(256))); posts.append((*c, 0.25)); n = r.randint(5, 7); a0 = r.uniform(0, 6)
                for i in range(n): t = a0 + 2 * math.pi * i / n; things.append(('posy', *at(x + math.cos(t) * R * 0.68, z + math.sin(t) * R * 0.68), r.uniform(0, 6.28), r.uniform(0.9, 1.25), r.randrange(256)))
                count['round bed'] = count.get('round bed', 0) + 1; break
        # ---- either side of the steps: a pair of tubs
        if r.random() < 0.86 and not mine:
            what = r.choice(('bay', 'bay', 'urn', 'cream', 'terracotta', 'square')); zc = px['z'] + 0.3 if px['z'] < Z + 4 else Z + 1; pw = 0.98
            for sg in (-1, 1):
                for x, z in ((px['x'] + sg * pw, zc), (px['x'] + sg * 1.6, Z + 0.4 + (w if kind else 0)), (px['x'] + sg * 2.3, Z + 0.4 + (w if kind else 0)), (px['x'] + sg * 3.2, Z + 0.45 + (w if kind else 0))):
                    g = Point(x, z).buffer(0.27)
                    if not (g.intersection(Lb).area < 0.75 * g.area or sb.distance(g) < 0.02 or any(o.distance(g) < 0.1 for o in occ)): break
                else: continue
                q = at(x, z)
                if what == 'bay': things.append(('op-baytree', *q, r.uniform(0, 6.28), 0.95, 0))
                elif what == 'urn': things.append(('statue-planter', *q, ry, 0.95, 0))
                else:
                    nm, t = {'cream': ('c:e6dfcc', 1), 'terracotta': ('c:a4583a', 1), 'square': ('c:34383b', 1)}[what]; K.pot(*q, 0.23, 0.36, nm, t, square=what == 'square', ry=ry); things.append(('posy' if r.random() < 0.6 else 'op-shrub-2', *q, r.uniform(0, 6.28), 1.1, r.randrange(256), 0.31) if False else ('posy', *q, r.uniform(0, 6.28), 1.15, r.randrange(256), 0.3))
                posts.append((*q, 0.24)); occ.append(g); count['tubs'] = count.get('tubs', 0) + 1
        turf_ = unary_union([lawn, drv]); solid = solid if not solid.is_empty else h['foot']; hard = hard if not hard.is_empty else Point(1e6, 1e6)
        # ---- a shed at the back end of the drive or on the grass behind, a storage box, a water butt
        def fits(g): G = out(g); return solid.distance(G) > 0.35 and (near_road.is_empty or near_road.distance(G) > 1.5) and (pth.is_empty or pth.distance(G) > 0.5) and G.intersection(turf_).area > 0.985 * g.area and all(o.distance(g) > 0.25 for o in occ) and all(t.distance(G) > 0.4 for t in taken if abs(t.centroid.x - h['x']) < 30 and abs(t.centroid.y - h['z']) < 30)
        if not mine and r.random() < 0.7:
            w_, d_ = r.choice(((1.9, 1.5), (2.3, 1.7), (1.6, 1.2), (2.6, 1.9))); two = r.random() < 0.18; body, bt = r.choice((('timber', 1.05), ('timber', 0.8), ('lap', 0.85), ('timber', 0.62), ('c:7f8c86', 1), ('c:59636b', 1))); door = {'lap': 'c:6d7378'}.get(body, r.choice(('timber', 'c:7b8287', 'c:e8e6df', 'c:4b5a50')))
            for x, z, f in [(e * (X + d_ / 2 + 0.8), -Z + w_ / 2 + 0.1 + 0.6 * t, e * math.pi / 2) for t in range(4)] + [(x, -Z - d_ / 2 - 0.75, math.pi) for x in (e * (X - 2), 0, -e * (X - 2.5))] + [(h['ds'] * (X + w_ / 2 + 0.55), -Z + d_ / 2 + 0.15, 0)]:
                W, D = (w_, d_) if abs(math.cos(f)) > 0.5 else (d_, w_); g = box(x - W / 2, z - D / 2, x + W / 2, z + D / 2)
                if not fits(g.buffer(0.12)): continue
                if f == 0 and h['dw'] - w_ > 2.4: continue
                K.shed(*at(x, z), ry + f, w_, d_, r.uniform(1.85, 2.05), body, bt, door); G = out(g); solids.append(G); walls.append((at(x, z - D / 2), at(x, z + D / 2), W, 2.4)); taken.append(G); occ.append(g); count['shed'] = count.get('shed', 0) + 1
                if two:
                    g2 = affinity.translate(g, 0, D + 0.25)
                    if fits(g2.buffer(0.12)): z += D + 0.25; K.shed(*at(x, z), ry + f, w_, d_, 1.95, body, bt, door); solids.append(out(g2)); walls.append((at(x, z - D / 2), at(x, z + D / 2), W, 2.4)); taken.append(out(g2)); occ.append(g2)
                break
        if not mine and r.random() < 0.45:
            for x, z, f in ((r.uniform(-X + 1.2, X - 1.2), -Z - 0.45, math.pi), (e * (X + 0.45), r.uniform(-1, 2), e * math.pi / 2), (r.uniform(-X + 1.2, X - 1.2), -Z - 0.45, math.pi)):
                g = box(x - 0.7, z - 0.35, x + 0.7, z + 0.35) if abs(math.cos(f)) > 0.5 else box(x - 0.35, z - 0.7, x + 0.35, z + 0.7); G = out(g)
                if solid.distance(G) < 0.03 or hard.distance(G) < 0.05 or not onl(G, 0.96) or any(o.distance(g) < 0.1 for o in occ): continue
                c1, c2 = r.choice((('c:cdbfa2', 'c:8c8069'), ('c:4c5155', 'c:33373a'), ('timber', 'timber'))); K.store(*at(x, z), ry + f, body=c1, lid=c2); solids.append(G); taken.append(G); occ.append(g); count['box'] = count.get('box', 0) + 1; break
        if not mine and r.random() < 0.3:
            x, z = e * (X + 0.33), -Z + 0.5; g = Point(x, z).buffer(0.3)
            if not any(o.distance(g) < 0.05 for o in occ) and onl(out(g), 0.95): K.butt(*at(x, z)); posts.append((*at(x, z), 0.3)); occ.append(g); count['butt'] = count.get('butt', 0) + 1
        # ---- between it and the one that backs on to it
        if not mine and r.random() < 0.62:
            G2 = [t for t in ftree.query(out(box(-1, -Z - 9, 1, -Z - 1.5))) if feet[t] is not h['foot']]
            if G2 and H[G2[0]]['i'] > h['i']:
                gap = min(back(feet[G2[0]]).distance(LineString([(-1, -Z), (1, -Z)])), 9)
                if gap > 2.4:
                    z = -Z - gap / 2; run = []; how = r.choice(('panel', 'panel', 'hedge', 'ranch'))
                    for x in list(np.arange(-X - 3, X + 3.1, 0.5)) + [None]:
                        g = None if x is None else out(Point(x, z).buffer(0.3))
                        if g is not None and onl(g, 0.97) and solid.distance(g) > 0.25 and hard.distance(g) > 0.1 and all(t.distance(g) > 0.15 for t in taken if abs(t.centroid.x - h['x']) < 30 and abs(t.centroid.y - h['z']) < 30): run.append(x); continue
                        if len(run) > 5:
                            A, B = at(run[0], z), at(run[-1], z); K.hedge(A, B, 1.25, 0.6, r, tint) if how == 'hedge' else K.fence(A, B, how, r); G = LineString([A, B]).buffer(0.14, cap_style='flat'); solids.append(G); walls.append((A, B, 0.28, 1.5)); taken.append(G); count['back ' + how] = count.get('back ' + how, 0) + 1
                        run = []
        # ---- a table and chairs; stepping stones
        if not mine and r.random() < 0.16:
            for _ in range(10):
                x, z = r.uniform(-X + 1, X - 1), Z + r.uniform(1.6, 4); g = Point(x, z).buffer(0.95)
                if not free_(g, 0.1): continue
                c = at(x, z); t = r.uniform(0, 3); things.append(('op-bistro', *c, 0, 1, 0)); [things.append(('op-bistro-chair', c[0] + math.sin(a) * 0.62, c[1] + math.cos(a) * 0.62, a + math.pi, 1, 0)) for a in (t, t + math.pi)]; posts.append((*c, 0.8)); occ.append(g); slab.append(out(Point(x, z).buffer(1.05, quad_segs=4))); count['table'] = count.get('table', 0) + 1; break
        if r.random() < 0.3 and depth:
            for x0 in (e * (X - 1.5), 0.0, -e * (X - 2)):
                Zs = [Z + 0.9 + 0.62 * i for i in range(6)]; G = [Point(x0 + 0.06 * (-1) ** i, z).buffer(0.24) for i, z in enumerate(Zs)]
                if all(ok(g, 0.98, 0.05) and all(o.distance(g) > 0.05 for o in occ) for g in G):
                    for g in G: K.disc(*at(g.centroid.x, g.centroid.y), 0.22, 0.012, 'slabs', r.uniform(0.9, 1.08), 9)
                    occ += G; count['stones'] = count.get('stones', 0) + 1; break
    return dict(K=K, things=things, posts=posts, solids=solids, walls=walls, gravel=unary_union(gravel), slab=unary_union(slab), beds=unary_union(beds), taken=unary_union(taken), count=count)

def edging(K, hard, soft):      # a narrow stone edge wherever paving, gravel or a bed meets the grass
    s = soft.buffer(0.012); prepare(s); n = 0
    for g in polys(hard):
        for ring in (g.exterior, *g.interiors):
            c = np.array(ring.simplify(0.02).coords); ccw = ring.is_ccw
            for a, b in zip(c, c[1:]):
                L = np.linalg.norm(b - a)
                if L < 0.12: continue
                u = (b - a) / L; w = np.array([u[1], -u[0]]) * (1 if ccw else -1); w = w if g is None or not g.contains(Point((a + b) / 2 + w * 0.05)) else -w; m = max(1, int(L / 0.5)); T = [(i + 0.5) / m for i in range(m)]; on = [s.contains(Point(a + (b - a) * t + w * 0.06)) for t in T]; i = 0
                while i < m:
                    if not on[i]: i += 1; continue
                    j = i
                    while j < m and on[j]: j += 1
                    K.edge(a + (b - a) * (i / m), a + (b - a) * (j / m), w); n += 1; i = j
    return n
