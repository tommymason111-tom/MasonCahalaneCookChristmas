# THE TAILOR: real clothes. Each one's cut out flat like a paper pattern (fronts, back, sleeves), sewn up, and hung by its loop or on a hanger until it
# stops swinging (cloth.c), so its folds are where gravity puts them; then its pockets, collar, buttons and toggles go on. Its picture is painted flat on
# the pattern, about a millimetre to the dot, so the weave runs with the cloth, the seams are where the pieces meet, and the stitching follows them.
# No Blender in it. What comes out is the same as the other things' (work/out: <id>.npz, _c.png, _n.png), for pack.py.
import os, sys, json, math, ctypes, subprocess
import numpy as np
from PIL import Image
from scipy.spatial import Delaunay, cKDTree
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, '..', 'work'); OUT = os.path.join(WORK, 'out'); PI, TAU = math.pi, math.tau
_so = os.path.join(WORK, 'cloth.so'); _c = os.path.join(HERE, 'cloth.c')
if not os.path.exists(_so) or os.path.getmtime(_so) < os.path.getmtime(_c): subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-w', '-shared', '-fPIC', _c, '-o', _so, '-lm'])
C = ctypes.CDLL(_so); fp = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); ip = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_int)); F = lambda a: np.ascontiguousarray(a, 'f4'); I = lambda a: np.ascontiguousarray(a, 'i4')
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1))
def rgb(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) if isinstance(h, str) else np.asarray(h, 'f8')


# ---------------------------------------------------------------- lines and shapes on the flat
def bez(a, b, c, d, n=24): t = np.linspace(0, 1, n)[:, None]; a, b, c, d = map(lambda p: np.asarray(p, 'f8'), (a, b, c, d)); return (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d
def spaced(P, h=None, n=None):
    """points along a line, evenly, about h apart (or n of them)"""
    P = np.asarray(P, 'f8'); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = n or max(2, int(round(s[-1] / h)) + 1); t = np.linspace(0, s[-1], n); return np.stack([np.interp(t, s, P[:, k]) for k in range(P.shape[1])], 1)
def inside(P, poly):
    x, y = P[..., 0], P[..., 1]; r = np.zeros(x.shape, bool); Q = np.asarray(poly)
    for (a, b), (c, d) in zip(Q, np.roll(Q, -1, 0)):
        if b != d: r ^= ((b > y) != (d > y)) & (x < (c - a) * (y - b) / (d - b) + a)
    return r
def along(X, Y, P, far=0.02):
    """how far each place is from the line P (metres; beyond far: far), how far along it that is, and which side (+: its left)"""
    P = np.asarray(P, 'f8'); D = np.full(X.shape, far, 'f4'); S = np.zeros(X.shape, 'f4'); G = np.zeros(X.shape, 'f4'); s = 0
    x0, y0 = X[0, 0], Y[0, 0]; px = (X[0, -1] - x0) / max(1, X.shape[1] - 1); py = (Y[-1, 0] - y0) / max(1, X.shape[0] - 1)
    for a, b in zip(P[:-1], P[1:]):
        l = np.linalg.norm(b - a)
        if l < 1e-9: continue
        i = sorted(((min(a[0], b[0]) - far - x0) / px, (max(a[0], b[0]) + far - x0) / px)); j = sorted(((min(a[1], b[1]) - far - y0) / py, (max(a[1], b[1]) + far - y0) / py)); w = (slice(max(0, int(j[0])), max(0, int(j[1]) + 2)), slice(max(0, int(i[0])), max(0, int(i[1]) + 2)))
        x, y = X[w] - a[0], Y[w] - a[1]
        if x.size:
            t = np.clip((x * (b[0] - a[0]) + y * (b[1] - a[1])) / l ** 2, 0, 1); dx, dy = x - t * (b[0] - a[0]), y - t * (b[1] - a[1]); d = np.hypot(dx, dy); q = d < D[w]; D[w] = np.where(q, d, D[w]); S[w] = np.where(q, s + t * l, S[w]); G[w] = np.where(q, np.sign((b[0] - a[0]) * y - (b[1] - a[1]) * x), G[w])
        s += l
    return D, S, G


# ---------------------------------------------------------------- a piece of cloth
class Panel:
    def __init__(p, name, P, G, T, edges, flip=False): p.name, p.P, p.G, p.T, p.edges, p.flip = name, np.asarray(P, 'f8'), np.asarray(G, int), np.asarray(T, int), edges, flip; p.over = []; p.map = None
    def look(p):      # (a map of the flat piece: which bit of the woven cloth each place is on)
        if p.map: return p.map
        k = 0.0015; lo = p.P.min(0) - 0.01; W, H = (np.ceil((p.P.max(0) + 0.01 - lo) / k)).astype(int); q = F(np.c_[(p.P - lo) / k, np.zeros(len(p.P))]); Z = np.full(W * H, -1e9, 'f4'); ids = np.full(W * H, -1, 'i4'); bc = np.zeros(W * H * 2, 'f4'); t = I(p.T); C.near_(fp(q), len(t), ip(t), int(W), int(H), fp(Z), ip(ids), fp(bc)); ids = ids.reshape(H, W); j, i = distance_transform_edt(ids < 0, return_distances=False, return_indices=True); p.map = (k, lo, ids[j, i]); return p.map
    def where(p, Q):
        """places on the flat -> the three points of the cloth round each, and how much of each"""
        k, lo, ids = p.look(); Q = np.asarray(Q, 'f8'); ij = np.clip(((Q - lo) / k).astype(int), 0, np.array(ids.shape)[::-1] - 1); t = p.T[ids[ij[..., 1], ij[..., 0]]]; a, b, c = p.P[t[..., 0]], p.P[t[..., 1]], p.P[t[..., 2]]; A = (b - a)[..., 0] * (c - a)[..., 1] - (b - a)[..., 1] * (c - a)[..., 0]; u = ((Q - a)[..., 0] * (c - a)[..., 1] - (Q - a)[..., 1] * (c - a)[..., 0]) / A; v = ((b - a)[..., 0] * (Q - a)[..., 1] - (b - a)[..., 1] * (Q - a)[..., 0]) / A; return p.G[t], np.stack([1 - u - v, u, v], -1)
    def at(p, Q, g): t, w = p.where(Q); return (g.x[t] * w[..., None]).sum(-2), unit((g.n[t] * w[..., None]).sum(-2))


class Garment:
    """h: how fine its cloth is; stiff: how much it holds itself up (0 silk .. 1 a duffle coat); thick: metres"""
    def __init__(g, h=0.012, stiff=0.6, thick=0.009, seed=0): g.h, g.stiff, g.thick = h, stiff, thick; g.X, g.pin, g.panels, g.tie, g.box = [], {}, {}, [], None; g.over = []; g.rnd = np.random.default_rng(seed); g.caps = []
    def new(g, P): i = len(g.X); g.X = list(g.X); g.X += [list(map(float, q)) for q in P]; return np.arange(i, i + len(P))
    def cut(g, name, edges, shape, flip=False):
        """edges: [(its name, points on the flat, the points of the cloth it's sewn to, or None)] round it in order, each starting where the last ended; shape(x, y) -> where it starts out"""
        P, G, E = [], [], {}
        for k, (nm, q, gid) in enumerate(edges):
            q = np.asarray(q, 'f8'); ids = []; last = k == len(edges) - 1
            for i in range(len(q)):
                if i == 0 and k: ids.append(len(P) - 1); G[-1] = G[-1] if G[-1] >= 0 or gid is None else gid[0]; continue
                if last and i == len(q) - 1: ids.append(0); G[0] = G[0] if G[0] >= 0 or gid is None else gid[-1]; continue
                P.append(q[i]); G.append(-1 if gid is None else gid[i]); ids.append(len(P) - 1)
            E[nm] = np.array(ids)
        ring = np.array(P); h = g.h; lo, hi = ring.min(0), ring.max(0); r = h * math.sqrt(3) / 2; q = np.array([(lo[0] + h * (i + 0.5 * (j % 2)), lo[1] + r * j) for j in range(int((hi[1] - lo[1]) / r) + 2) for i in range(int((hi[0] - lo[0]) / h) + 2)]); q += g.rnd.uniform(-0.08, 0.08, q.shape) * h; q = q[inside(q, ring)]; q = q[cKDTree(ring).query(q)[0] > 0.68 * h]
        P = np.r_[ring, q]; T = Delaunay(P).simplices; c = P[T].mean(1); a, b, d = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; A = (b - a)[:, 0] * (d - a)[:, 1] - (b - a)[:, 1] * (d - a)[:, 0]; T = np.where(A[:, None] > 0, T, T[:, ::-1]); T = T[inside(c, ring) & (np.abs(A) > 0.02 * h * h)]
        G = np.r_[np.array(G, int), np.full(len(q), -1)]; m = G < 0; G[m] = g.new(np.stack(shape(P[m, 0], P[m, 1]), 1)); g.panels[name] = p = Panel(name, P, G, T, E, flip); p.ring = ring; return p
    def tube(g, name, ring, flat, shape, rows, flip=False):
        """a sleeve: ring: the points of the armhole it's sewn into, from under the arm up the front, over and down the back; flat(a, b), shape(a, b): a round it, b down it (0..1)"""
        n = len(ring); a, b = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, rows + 1)); P = np.stack(flat(a, b), -1).reshape(-1, 2); G = np.zeros((rows + 1, n + 1), int); G[0, :n] = ring; A, B = a[1:, :n], b[1:, :n]; G[1:, :n] = g.new(np.stack(shape(A.ravel(), B.ravel()), 1)).reshape(rows, n); G[:, n] = G[:, 0]; T = []
        for j in range(rows):
            for i in range(n): q = [j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i]; T += [(q[0], q[1], q[2]), (q[0], q[2], q[3])] if (i + j) % 2 else [(q[0], q[1], q[3]), (q[1], q[2], q[3])]
        T = np.array(T); e = P[T]; A = np.cross(np.c_[e[:, 1] - e[:, 0], np.zeros(len(T))], np.c_[e[:, 2] - e[:, 0], np.zeros(len(T))])[:, 2]; T = np.where(A[:, None] > 0, T, T[:, ::-1]); I2 = np.arange((rows + 1) * (n + 1)).reshape(rows + 1, n + 1)
        g.panels[name] = p = Panel(name, P, G.ravel(), T, {'cap': I2[0], 'cuff': I2[-1], 'in0': I2[:, 0], 'in1': I2[:, -1]}, flip); p.ring = np.r_[P[I2[0]], P[I2[:, -1]][1:], P[I2[-1]][::-1][1:], P[I2[:, 0]][::-1][1:]]; return p
    def tris(g): return np.concatenate([p.G[p.T][:, ::-1] if p.flip else p.G[p.T] for p in g.panels.values()])
    def links(g):
        """what holds it together: its threads (they don't stretch), and how it minds being bent (next door, and a hand's breadth along)"""
        L, side = {}, {}
        for p in g.panels.values():
            q = p.P[p.T]
            for k in range(3):
                a, b, c = p.G[p.T[:, k]], p.G[p.T[:, (k + 1) % 3]], p.G[p.T[:, (k + 2) % 3]]; A, B, D = q[:, k], q[:, (k + 1) % 3], q[:, (k + 2) % 3]; l = np.linalg.norm(B - A, axis=1); f = ((D - A) * (B - A)).sum(1) / l; hh = np.sqrt(np.maximum(((D - A) ** 2).sum(1) - f * f, 0))
                for i, j, z, l1, f1, h1 in zip(a, b, c, l, f, hh):
                    if i == j: continue
                    key = (i, j) if i < j else (j, i); L.setdefault(key, []).append(l1); side.setdefault(key, []).append((z, f1 if i < j else l1 - f1, h1))
        E = [(i, j, sum(v) / len(v), 2e-9, 0.0) for (i, j), v in L.items()]; s = g.stiff; b1, b2 = 10 ** (-2.4 - 2.0 * s), 10 ** (-1.9 - 2.4 * s)
        for v in side.values():
            if len(v) == 2 and v[0][0] != v[1][0]: E.append((v[0][0], v[1][0], math.hypot(v[0][1] - v[1][1], v[0][2] + v[1][2]), b1, 0.0))
        for p in g.panels.values():
            if s <= 0.05: break
            K = cKDTree(p.P); R = g.h * 3.2
            for a in np.arange(4) * PI / 4:
                q = p.P + np.array([math.cos(a), math.sin(a)]) * R; d, j = K.query(q); m = K.query(p.P + (q - p.P) * 0.5)[0]; ok = np.flatnonzero((d < g.h * 0.7) & (m < g.h * 0.75) & (p.G != p.G[j])); r = np.linalg.norm(p.P[j] - p.P, axis=1); E += [(p.G[i], p.G[j[i]], r[i], b2, 0.0) for i in ok]
        return E + [(i, j, r, 1e-7 if k else 1e-8, k) for i, j, r, k in g.tie]
    def edge(g, panel, e): p = g.panels[panel]; return p.G[p.edges[e]]
    def near(g, panel, xy): p = g.panels[panel]; return p.G[np.argmin(((p.P - np.asarray(xy)) ** 2).sum(1))]
    def normals(g):
        T = g.tris(); x = g.x; n = np.cross(x[T[:, 1]] - x[T[:, 0]], x[T[:, 2]] - x[T[:, 0]]); g.n = np.zeros_like(x)
        for k in range(3): np.add.at(g.n, T[:, k], n)
        g.n = unit(g.n)


def hang(gs, secs=4.0, sub=14, drag=0.12, soft=3):
    """hang them all up together (each keeps out of the others' way): g.pin: {point: where it's going}; g.box: ((x, x), (y, y), (z, z)) it's kept inside; g.caps: [(a, b, how thick)], its hanger"""
    o, X, E, W, Go, B, Th, caps = 0, [], [], [], [], [], [], []
    for k, g in enumerate(gs):
        x = np.array(g.X); w = np.ones(len(x)); go = x.copy()
        for i, q in g.pin.items(): w[i] = 0; go[i] = q if q is not None else x[i]
        b = g.box or ((-9, 9), (-9, 9), (-9, 9)); X.append(x); W.append(w); Go.append(go); B.append(np.tile(np.r_[np.ravel(b), k], (len(x), 1))); Th.append(np.full(len(x), g.thick)); E += [(i + o, j + o, r, c, s) for i, j, r, c, s in g.links()]; caps += [(*a, *c, r, k) for a, c, r in g.caps]; g.o = o; o += len(x)
    X, W, Go, B, Th = F(np.concatenate(X)), F(np.concatenate(W)), F(np.concatenate(Go)), F(np.concatenate(B)), F(np.concatenate(Th)); E = np.array(E); e, r, c, s = I(E[:, :2]), F(E[:, 2]), F(E[:, 3]), F(E[:, 4]); caps = F(np.array(caps).reshape(-1, 8)); V = np.zeros_like(X); C.hang.argtypes = None
    C.hang(o, fp(X), fp(V), fp(W), fp(Go), len(e), ip(e), fp(r), fp(c), len(caps), fp(caps), fp(B), int(secs * 60), sub, ctypes.c_float(1 / 60), ctypes.c_float(drag), fp(Th), fp(s)); print('hung:', o, 'points', len(e), 'links; still moving at', round(float(np.abs(V).mean()), 4), 'm/s', flush=True)
    for g in gs:
        g.X = X[g.o:g.o + len(g.X)].astype('f8'); g.x = g.X.copy(); T = g.tris(); n = len(g.x); e2 = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); deg = np.bincount(e2.ravel(), minlength=n)[:, None]
        cnt = {}; bd = np.zeros(n, bool); u, k = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0, return_counts=True); bd[u[k == 1].ravel()] = True
        for i in range(soft * 2):      # (its creases eased, without shrinking it)
            m = np.zeros_like(g.x); np.add.at(m, e2[:, 0], g.x[e2[:, 1]]); np.add.at(m, e2[:, 1], g.x[e2[:, 0]]); g.x = g.x + (m / np.maximum(deg, 1) - g.x) * (0.5 if i % 2 == 0 else -0.52) * np.where(bd[:, None], 0.3, 1)
        g.normals()


# ---------------------------------------------------------------- the cut of a coat, a dress, a shirt
def top(L=0.80, chest=0.285, hem=0.30, sw=0.205, drop=0.045, nw=0.085, nf=0.085, nb=0.018, arm=0.215, sleeve=0.60, bicep=0.38, cuff=0.27, front='open', over=0.035, vee=None, left=False, h=0.012, stiff=0.6, thick=0.009, seed=0, squash=0.82, depth=0.055, cap=0.10, waist=None, dip=0.0, at=(0, 0, 0), ahead=0.05):
    """chest, hem: half its width laid flat; front: 'open' (two fronts, over: how far they lap) or 'whole'; vee: how far down the neck opens (a V); left: its (seen) left side laps on top; sleeve 0: none"""
    g = Garment(h, stiff, thick, seed); S = (sw, -drop); U = (chest, -drop - arm); H = (hem, -L); armc = lambda s: spaced(bez((s * S[0], S[1]), (s * (sw - 0.022), S[1] - arm * 0.45), (s * (sw - 0.012), U[1] + 0.004), (s * U[0], U[1])), h); sh = lambda s: spaced([(s * nw, 0), (s * S[0], S[1])], h); sd = lambda s: spaced(bez((s * U[0], U[1]), (s * (waist or (chest + hem) / 2), U[1] - (L + U[1]) * 0.33), (s * ((waist or hem) + hem) / 2, -L + (L + U[1]) * 0.33), (s * H[0], H[1])), h)
    g.par = dict(L=L, chest=chest, hem=hem, sw=sw, drop=drop, nw=nw, nf=nf, nb=nb, arm=arm, sleeve=sleeve, bicep=bicep, cuff=cuff, over=over, vee=vee, cap=cap); ox, oy, oz = at; cw = max(chest, hem) + 0.01
    deep = lambda x, y: np.maximum(0.012, depth * (1 - np.clip(np.abs(x) / cw, 0, 1) ** 4)) * (0.35 + 0.65 * sm(0.0, 0.14, -y)); flat = lambda x, y: (ox + x * squash, oy + y, oz + 0 * x)
    fr = lambda lift: (lambda x, y: (ox + x * squash, oy + y, oz + deep(x, y) + lift)); bk = lambda x, y: (ox + x * squash, oy + y, oz - deep(x, y))
    seam = {}
    for s in (1, -1):
        for nm, q in (('sh', sh(s)), ('sd', sd(s))): seam[nm, s] = (q, g.new(np.stack(flat(q[:, 0], q[:, 1]), 1)))
        q = armc(s); a = g.new(np.stack(fr(0)(q[1:-1, 0], q[1:-1, 1]), 1)); b = g.new(np.stack(bk(q[1:-1, 0], q[1:-1, 1]), 1)); e0, e1 = seam['sh', s][1][-1], seam['sd', s][1][0]; seam['af', s] = (q, np.r_[e0, a, e1]); seam['ab', s] = (q, np.r_[e0, b, e1])
    hemc = lambda a, b: spaced(np.stack([np.linspace(a, b, 24), -L - dip * (1 - (np.linspace(a, b, 24) / hem) ** 2)], 1), h)
    def neck(s, to): return spaced([(s * nw, 0), to] if vee else bez((s * nw, 0), (s * nw * 0.98, to[1] * 0.62), (s * nw * 0.62, to[1]), to), h)
    if front == 'open':
        for s, nm in ((1, 'FL'), (-1, 'FR')):      # (FL: the wearer's left, on the right as you look at it)
            lift = 0.011 if (s < 0) == left else 0.0; e = -s * over; tp = -(vee or nf); q1, g1 = seam['sh', s]; q2, g2 = seam['af', s]; q3, g3 = seam['sd', s]
            g.cut(nm, [('sh', q1, g1), ('arm', q2, g2), ('side', q3, g3), ('hem', hemc(s * hem, e), None), ('front', spaced([(e, -L - dip * (1 - (e / hem) ** 2)), (e, tp)], h), None), ('neck', neck(s, (e, tp))[::-1], None)], fr(lift)); g.panels[nm].s = s
        g.top = 'FR' if left else 'FL'; g.under = 'FL' if left else 'FR'
    else:
        q1, g1 = seam['sh', 1]; q2, g2 = seam['af', 1]; q3, g3 = seam['sd', 1]; r1, k1 = seam['sh', -1]; r2, k2 = seam['af', -1]; r3, k3 = seam['sd', -1]; bt = (0, -(vee or nf)); n1, n2 = neck(1, bt), neck(-1, bt)
        g.cut('F', [('sh1', q1, g1), ('arm1', q2, g2), ('side1', q3, g3), ('hem', hemc(hem, -hem), None), ('side0', r3[::-1], k3[::-1]), ('arm0', r2[::-1], k2[::-1]), ('sh0', r1[::-1], k1[::-1]), ('neck', np.r_[n2, n1[::-1][1:]], None)], fr(0)); g.panels['F'].s = 1
    q1, g1 = seam['sh', 1]; q2, g2 = seam['ab', 1]; q3, g3 = seam['sd', 1]; r1, k1 = seam['sh', -1]; r2, k2 = seam['ab', -1]; r3, k3 = seam['sd', -1]
    g.cut('B', [('sh1', q1, g1), ('arm1', q2, g2), ('side1', q3, g3), ('hem', hemc(hem, -hem), None), ('side0', r3[::-1], k3[::-1]), ('arm0', r2[::-1], k2[::-1]), ('sh0', r1[::-1], k1[::-1]), ('neck', spaced(bez((-nw, 0), (-nw * 0.7, -nb * 1.3), (nw * 0.7, -nb * 1.3), (nw, 0)), h), None)], bk, flip=True); g.panels['B'].s = 1
    if sleeve:
        for s, nm in ((1, 'SL'), (-1, 'SR')):
            ring = np.r_[seam['af', s][1][::-1], seam['ab', s][1][1:-1]]; n = len(ring); rows = int(round((sleeve - cap * 0.4) / h)); P0 = np.array([g.X[i] for i in ring]); rl = np.linalg.norm(np.diff(np.r_[seam['af', s][0][::-1], seam['ab', s][0][1:]], axis=0), axis=1).sum() * 0.93; wid = lambda b: bicep + (cuff - bicep) * b ** 0.9 + (rl - bicep) * (1 - sm(0, 0.22, b)); capc = lambda a: -cap * np.abs(np.cos(PI * a)) ** 1.6
            flatS = lambda a, b, s=s: ((a - 0.5) * wid(b) * s, capc(a) * (1 - b) - sleeve * b)
            def shp(a, b, s=s, P0=P0, n=n):
                y = -drop - 0.012 + capc(a) * (1 - b) - sleeve * b; r = wid(b) / TAU; X = s * (max(sw, chest * sm(0.1, 0.5, 0.5)) * squash + 0.050 + 0.01 * b) - s * np.cos(TAU * a) * r * 0.62; Z = np.sin(TAU * a) * r * 1.32 + ahead * sm(0, 0.5, b); i = np.round(a * n).astype(int) % n; k = sm(0, 0.16, b)[..., None]; q = np.stack([ox + X, oy + y, oz + Z], -1); return tuple(np.moveaxis(P0[i] + (q - P0[i]) * k + np.stack([s * 0.02 * (1 - k[..., 0]), 0 * a, 0 * a], -1), -1, 0))
            p = g.tube(nm, ring, flatS, shp, rows, flip=False); p.s = s; T = g.x if hasattr(g, 'x') else None
            t = p.G[p.T[len(p.T) // 2]]; X = np.array(g.X); m = X[t].mean(0); c = np.array([ox + s * (sw * squash + 0.062), m[1], oz]); p.flip = np.dot(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]]), m - c) < 0
            k = len(seam['af', s][1]); p.edges['cap0'], p.edges['cap1'] = p.edges['cap'][:k], p.edges['cap'][k - 1:]
            for j in range(6, rows + 1, 5):      # (its arms stay round enough to get an arm in)
                q = p.G.reshape(rows + 1, n + 1)[j]; b = j / rows; d = wid(b) / PI
                for i in range(0, n // 2, max(1, n // 8)): g.tie.append((q[i], q[i + n // 2], d, 0.6))
            col = p.G.reshape(rows + 1, n + 1); yy = p.P.reshape(rows + 1, n + 1, 2); a0 = min(5, rows // 3); a1, a2 = a0 + (rows - a0) // 2, rows      # (and they hang straight, not crumpled at the elbow)
            for i in range(0, n, max(1, n // 10)): g.tie += [(col[u, i], col[w, i], float(np.linalg.norm(yy[u, i] - yy[w, i])), k) for u, w, k in ((a0, a1, 0.03), (a1, a2, 0.03), (a0, a2, 0.04))]
    return g
def hood(g, tall=0.33, deep=0.245, lean=0.10):
    """two sides sewn together over the top and down the back, and on round the neck: as it's worn, to start with"""
    B, X, shared = g.panels['B'], np.array(g.X), None; bn = B.edges['neck']; k = len(bn) // 2; tp = bez((0, tall), (deep * 0.75, tall * 1.10), (deep * 1.15, tall * 0.80), (deep * 0.98, tall * 0.36))
    for s, nm, fr in ((1, 'HL', 'FL'), (-1, 'HR', 'FR')):
        f = g.panels[fr]; a = f.edges['neck']; a = a if abs(f.P[a[-1], 1]) < 1e-6 else a[::-1]; b = bn[k:][::-1] if s > 0 else bn[:k + 1]; gid = np.r_[f.G[a], B.G[b[1:]]]; P = np.r_[f.P[a], B.P[b[1:]]]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; L = l[-1]      # (round the neck, from the front to the middle of the back)
        low = np.stack([l, -0.02 * np.sin(PI * l / L) ** 2], 1); bk = spaced(np.r_[bez((L, 0), (L * 1.06, tall * 0.12), (deep * 1.02, tall * 0.22), (deep * 0.98, tall * 0.36)), tp[::-1][1:]], g.h); base = X[gid]
        def shp(x, y):
            u = np.clip(x / deep, 0, 1); q = np.stack([np.interp(np.clip(x, 0, L), l, base[:, m]) for m in range(3)], -1); v = np.clip(y / tall, 0, 1.1); q[..., 1] += y * 0.93; q[..., 2] += -lean * v ** 1.5 - 0.02 * v * u; q[..., 0] = q[..., 0] * (1 - v ** 3) + s * 0.012 * (1 - v ** 6); return tuple(np.moveaxis(q, -1, 0))
        if shared is None: q = np.stack(shp(bk[:, 0], bk[:, 1]), 1); q[:, 0] = X[gid[-1], 0]; shared = np.r_[gid[-1], g.new(q[1:])]
        g.cut(nm, [('neck', low, gid), ('back', bk, shared), ('face', spaced([(0, tall), (0, 0)], g.h), None)], shp, flip=s > 0); g.panels[nm].s = s
def framed(g, keep, bend=1e-6):
    """how a coat holds its shape: its canvas, its shoulders' pads. keep: [(metres down, how much of its width it won't go under)]"""
    P = g.par
    for y, k in keep:
        for nm, x0, x1 in [('B', -1, 1)] + ([('FL', 0.02, 1), ('FR', -1, -0.02)] if 'FL' in g.panels else [('F', -1, 1)]):
            w = min(np.interp(y, [P['drop'], P['drop'] + P['arm'], P['L']], [P['sw'], P['chest'], P['hem']]), P['sw'] if y < P['drop'] + P['arm'] * 0.8 else 9) - 0.012; a, b = g.near(nm, (x0 * w if abs(x0) == 1 else x0, -y)), g.near(nm, (x1 * w if abs(x1) == 1 else x1, -y)); p = g.panels[nm]; r = math.dist(p.P[np.flatnonzero(p.G == a)[0]], p.P[np.flatnonzero(p.G == b)[0]]); g.tie.append((a, b, r, 1 - k))
def loop(g, at, w=0.045, sag=0.006):
    """hung on a hook by the loop in the back of its neck"""
    for i, q in zip(g.edge('B', 'neck'), g.panels['B'].P[g.panels['B'].edges['neck']]):
        if abs(q[0]) <= w: g.pin[i] = (at[0] + q[0] * 0.9, at[1] - sag - 0.35 * abs(q[0]), at[2] - 0.004)
def buttoned(g, ys, x=0.0, gap=None, flat=0.055):
    """done up at each of ys (metres down); flat: its front edges are double, and lie flat this far in"""
    for y in ys: g.tie.append((g.near('FL', (x, -y)), g.near('FR', (x, -y)), gap or g.thick * 1.02, 0.0))
    o = g.par['over'] - 0.004
    for y in np.arange(min(ys), g.par['L'] - 0.03, 0.045):
        for nm, s in (('FL', 1), ('FR', -1)):
            for a, b in ((-o, flat), (-o, flat * 0.45), (flat * 0.45 - o * 0.5, flat)): i, j = g.near(nm, (s * a, -y)), g.near(nm, (s * b, -y)); g.tie.append((i, j, abs(b - a), 0.02))


# ---------------------------------------------------------------- what's in front stays in front
def fronts(x, T, lo, k, W, H):
    """how far out the foremost cloth stands at each place across and up (seen square on; -9: none there)"""
    Z = np.full(W * H, -9, 'f4'); ids = np.full(W * H, -1, 'i4'); bc = np.zeros(W * H * 2, 'f4'); t = I(T); P = F(np.c_[(x[:, :2] - lo) / k, x[:, 2]]); C.near_(fp(P), len(t), ip(t), W, H, fp(Z), ip(ids), fp(bc)); return Z.reshape(H, W)
def cone(e, k, slope, r=20):
    from scipy.ndimage import grey_erosion
    y, x = np.mgrid[-r:r + 1, -r:r + 1]; return grey_erosion(e, structure=-np.hypot(x, y) * k * slope, footprint=np.hypot(x, y) <= r)
def behind(g, others, gap=0.007, k=0.003, slope=1.2, floor=-0.096):
    """kept behind whatever hangs in front of it: pressed back just where the others cover it, and easing out past their edges"""
    from scipy.ndimage import grey_dilation
    lo = np.array((-0.55, -0.10)); W, H = 370, 400; e = np.full((H, W), 9.0)
    for h in others: z = fronts(h.x, h.tris(), lo, k, W, H); e = np.minimum(e, np.where(z < -8, 9, z - gap))
    e = cone(e, k, slope); own = grey_dilation(fronts(g.x, g.tris(), lo, k, W, H), size=(5, 5)); f = np.clip((np.maximum(e, floor + 0.004) - floor) / np.maximum(own - floor, 1e-4), 0, 1); f = gaussian_filter(np.where(own < -8, 1, f), 1.0); q = (g.x[:, :2] - lo) / k - 0.5
    m = map_coordinates(f, [q[:, 1], q[:, 0]], order=1, mode='nearest'); g.x[:, 2] = floor + (g.x[:, 2] - floor) * np.minimum(m, 1); g.normals()
def tidy(g, gap=0.007, k=0.003):
    """a garment's own back stays behind its own front (pressed flat, a deep fold in one can come through the other)"""
    fr = [n for n in ('FL', 'FR', 'F') if n in g.panels]; T = np.concatenate([g.panels[n].G[g.panels[n].T] for n in fr]); lo = g.x[:, :2].min(0) - 0.03; W, H = (np.ceil((g.x[:, :2].max(0) + 0.03 - lo) / k)).astype(int); z = fronts(g.x, T, lo, k, int(W), int(H)); e = cone(np.where(z < -8, 9, z - gap), k, 0.8, 8); p = g.panels['B']; mine = np.setdiff1d(p.G, np.concatenate([g.panels[n].G for n in g.panels if n != 'B'])); q = (g.x[mine, :2] - lo) / k - 0.5; m = map_coordinates(e, [q[:, 1], q[:, 0]], order=1, mode='nearest'); d = cKDTree(g.x[np.setdiff1d(np.unique(T), mine)]).query(g.x[mine])[0]; g.x[mine, 2] = np.where(m < 5, np.minimum(g.x[mine, 2], m), g.x[mine, 2]); g.normals()
