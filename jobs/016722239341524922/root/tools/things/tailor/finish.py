# FINISHING OFF: from the hung cloth to what the game gets. As few triangles as keep its folds, its pockets, collar and buttons put on, what nobody can ever see left off,
# every piece's picture painted flat and packed on one page: its colour (with the shade that falls in its folds) and its bumps.
from cloths import *

class Bit:      # (one piece of the finished thing: v, n: where and which way; uv: where on its own flat, in metres; t: triangles; chart: whose flat it's painted on)
    def __init__(b, v, n, uv, t, chart): b.v, b.n, b.uv, b.t, b.chart = np.asarray(v, 'f8'), unit(np.asarray(n, 'f8')), np.asarray(uv, 'f8'), np.asarray(t, int).reshape(-1, 3), chart
class Chart:    # (paint: cloths.py; near: how much finer (or coarser) than the rest it's painted; fine(Q): which way the real cloth faces there, if it's known better than the triangles say)
    def __init__(c, name, paint, near=1.0, fine=None, ao=1.0): c.name, c.paint, c.near, c.fine, c.ao = name, paint, near, fine, ao


# ---------------------------------------------------------------- fewer triangles
def flatmesh(P, ring, sx=1.0, sy=1.0):
    """triangles over points on the flat, inside ring (long ones up and down: sy)"""
    q = P * (sx, sy); T = Delaunay(q, qhull_options='QJ Pp').simplices; a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; A = (b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0]; T = np.where(A[:, None] > 0, T, T[:, ::-1]); keep = inside(P[T].mean(1), ring) & (np.abs(A) > 2e-7); return T[keep]
def simple(P, tol):
    """which points along a line in space to keep, to stay within tol of it"""
    keep = {0, len(P) - 1}; todo = [(0, len(P) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; l = np.linalg.norm(d); q = P[a + 1:b] - P[a]; e = np.linalg.norm(q - np.outer(np.clip(q @ d / max(l * l, 1e-12), 0, 1), d), axis=1); k = int(np.argmax(e))
        if e[k] > tol or b - a > 14: k += a + 1; keep.add(k); todo += [(a, k), (k, b)]
    return sorted(keep)
def coarse(g, nm, budget, tol=0.0025, extra=None, seen=None):
    """the panel again in as few triangles as keep it within tol: points put in where it's furthest out, until there are enough. seen: how much each point of the cloth is looked at"""
    p = g.panels[nm]; X = g.x[p.G]; w = np.ones(len(p.P)) if seen is None else seen[p.G]; ring = []; hooded = 'HL' in g.panels; edge = np.unique(np.concatenate(list(p.edges.values()))); loop = list(p.edges.values()) if nm not in ('SL', 'SR') else [p.edges['cap0'], p.edges['cap1'], p.edges['in1'], p.edges['cuff'][::-1], p.edges['in0'][::-1]]
    for e in loop: gid = p.G[e]; f = gid[0] > gid[-1] or (gid[0] == gid[-1] and False); q = e[::-1] if f else e; k = [q[i] for i in (range(len(q)) if hooded and any(e is p.edges.get(z) for z in ('neck',)) else simple(g.x[p.G[q]], tol * 1.2))]; ring += (k[::-1] if f else k)[:-1]
    ring = list(dict.fromkeys(ring)); idx = list(ring); Q = p.P[ring]; fx = [] if extra is None else [x for x in extra if inside(np.asarray(x)[None], Q)[0]]
    if fx: d, j = cKDTree(p.P).query(np.array(fx)); idx += list(dict.fromkeys(j))
    idx = list(dict.fromkeys(idx)); sy = 0.55
    while True:
        P = p.P[idx]; T = flatmesh(P, Q, 1, sy); tri = Delaunay(P * (1, sy), qhull_options='QJ Pp'); s = tri.find_simplex(p.P * (1, sy)); M = tri.transform[s]; b2 = np.einsum('nij,nj->ni', M[:, :2], p.P * (1, sy) - M[:, 2]); b = np.c_[b2, 1 - b2.sum(1)]; V = X[idx]; near = (V[tri.simplices[s]] * b[..., None]).sum(1); err = np.linalg.norm(X - near, axis=1) * w; err[s < 0] = 0; err[idx] = 0; err[edge] = 0
        if len(T) >= budget or err.max() < tol: break
        o = np.argsort(-err); o = o[err[o] > max(tol * 0.8, err.max() * 0.35)][:4000]; new = []; tree = []
        for i in o:
            if all(abs(p.P[i][0] - q[0]) > 0.014 or abs(p.P[i][1] - q[1]) > 0.028 for q in tree): new.append(i); tree.append(p.P[i])
            if len(new) >= max(8, (budget - len(T)) // 6): break
        if not new: break
        idx += new
    return np.array(idx), T
def ball_of(n):
    """n directions spread evenly over a ball"""
    i = np.arange(n) + 0.5; a = np.arccos(1 - 2 * i / n); t = PI * (1 + 5 ** 0.5) * i; return np.stack([np.cos(t) * np.sin(a), np.cos(a), np.sin(t) * np.sin(a)], 1)
def look(v, t, q, qn, dirs, w=None, mm=0.0022, eps=0.002, cull=False):
    v, t, q, qn, d = F(v), I(t), F(q), F(qn), F(dirs); out = np.zeros(len(q), 'f4'); n = np.zeros(len(q), 'i4'); C.sky(len(v), fp(v), len(t), ip(t), len(q), fp(q), fp(qn), len(d), fp(d), fp(F(np.ones(len(d)) if w is None else w)), ctypes.c_float(mm), ctypes.c_float(eps), fp(out), ip(n), int(cull)); return out, n


# ---------------------------------------------------------------- what goes on it
class Patch:
    """something laid on a panel: a pocket, a flap, a lapel, a zip's tape. ring: its shape on the panel's flat; off: how far off the cloth its underside is, thick; puff: fuller in the middle; swing(X, Y): how much further off it stands there"""
    def __init__(a, panel, ring, paint, off=0.002, thick=0.003, puff=0.0, step=0.034, near=1.0, swing=None, name=None): a.panel, a.ring, a.paint, a.off, a.thick, a.puff, a.step, a.near, a.swing = panel, np.asarray(ring, 'f8'), paint, off, thick, puff, step, near, swing; a.name = name or 'on ' + panel
    def points(a):
        r = np.r_[a.ring, a.ring[:1]]; P = []
        for u, v in zip(r[:-1], r[1:]): n = max(1, int(round(np.linalg.norm(v - u) / a.step))); P += [u + (v - u) * i / n for i in range(n)]
        P = np.array(P); lo, hi = P.min(0), P.max(0); s = a.step; G = np.stack(np.meshgrid(np.arange(lo[0] + s / 2, hi[0], s), np.arange(lo[1] + s / 2, hi[1], s * 1.2)), -1).reshape(-1, 2); G = G[inside(G, P)]; G = G[cKDTree(P).query(G)[0] > s * 0.45] if len(G) else G; return P, G
def lay(g, a, tag):
    p = g.panels[a.panel]; R, G = a.points(); n = len(R); P = np.r_[R, G]; x, nn = p.at(P, g); T = flatmesh(P, a.ring); d = cKDTree(R).query(P)[0]; up = a.off + a.thick + a.puff * (1 - np.exp(-d / 0.018)) + (a.swing(P[:, 0], P[:, 1]) if a.swing else 0); V = x + nn * up[:, None]; A = ((R[:, 0] * np.roll(R[:, 1], -1)) - np.roll(R[:, 0], -1) * R[:, 1]).sum()
    t = unit(np.roll(R, -1, 0) - np.roll(R, 1, 0)); o = np.stack([t[:, 1], -t[:, 0]], 1) * (1 if A > 0 else -1); e = 0.004; far, _ = p.at(R + o * e, g); side = unit(far - x[:n] + 1e-9); low = x[:n] + side * 0.0012 - nn[:n] * 0.0025; N = np.r_[unit(nn[:n] + side * 0.55), nn[n:], unit(side + nn[:n] * 0.15)]; V = np.r_[V, low]; UV = np.r_[P, R + o * 0.0035]; m = len(P); q = []
    for i in range(n): j = (i + 1) % n; q += [(i, m + i, m + j), (i, m + j, j)]
    q = np.array(q); s = -1 if p.flip else 1; 
    if s < 0: T = T[:, ::-1]
    f = np.cross(V[q[0][1]] - V[q[0][0]], V[q[0][2]] - V[q[0][0]]); q = q if np.dot(f, side[0]) > 0 else q[:, ::-1]
    c = Chart(tag + a.name, a.paint, a.near, lambda Q, p=p: p.at(Q, g)[1]); return [Bit(V, N, UV, np.r_[T, q], c)]
def neckline(g):
    """round the neck, from the front on the left as you look at it, behind, to the front on the right: [(panel, where on its flat, which way is away from the neck)]"""
    L = []
    for nm, e, rev in ((('FR', 'neck', None), ('B', 'neck', None), ('FL', 'neck', None)) if 'FL' in g.panels else (('B', 'neck', None), ('F', 'neck', None))):
        p = g.panels[nm]; q = p.P[p.edges[e]]
        if nm == 'FR': q = q if q[0][1] < q[-1][1] else q[::-1]
        if nm == 'FL': q = q if q[0][1] > q[-1][1] else q[::-1]
        if nm == 'B': q = q if q[0][0] < q[-1][0] else q[::-1]
        if nm == 'F': q = q if q[0][0] > q[-1][0] else q[::-1]
        t = unit(np.gradient(q, axis=0)); a = np.stack([t[:, 1], -t[:, 0]], 1); c = p.P.mean(0); a = a * np.sign((a * (c - q)).sum(1).sum() or 1); L += [(nm, u, v) for u, v in zip(q, a)]
    return L
def collar(g, paint, wide=0.070, stand=0.028, fro=0, to=None, gap=0.008, point=0.012, step=0.022, near=1.0, thick=0.004, tag='collar', flat=0.0, even=1):
    """turned down round the neck: up out of the neckline, over, and down to lie on the shoulders. fro, to: how much of the front is left bare each end (metres: a lapel's there)"""
    L = neckline(g); X, N, A = [], [], []
    for nm, q, a in L: p = g.panels[nm]; x, n = p.at(q[None], g); y, _ = p.at((q + a * 0.014)[None], g); X.append(x[0]); N.append(n[0]); A.append(unit(y[0] - x[0]))
    X, N, A = np.array(X), np.array(N), np.array(A); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; to = s[-1] - (fro if to is None else to); k = 4 * even + 1; ker = np.hanning(k + 2)[1:-1]; ker /= ker.sum(); sm2 = lambda M: unit(np.stack([np.convolve(np.pad(M[:, i], k // 2, 'edge'), ker, 'valid') for i in range(3)], 1)); N, A = sm2(N), sm2(A)
    n = max(8, int((to - fro) / step)); ss = np.linspace(fro, to, n + 1); at = lambda M: np.stack([np.interp(ss, s, M[:, i]) for i in range(3)], 1); x, nn, aw = at(X), unit(at(N)), unit(at(A)); near_i = np.clip(np.searchsorted(s, ss), 0, len(s) - 1); L2 = [L[i] for i in near_i]; end = np.minimum(ss - fro, to - ss); w = wide + point * np.exp(-end / 0.03); st = stand * (0.45 + 0.55 * sm(0.0, 0.10, end)); rows = [x - nn * 0.002, x - aw * (st * 0.55)[:, None] - nn * 0.003, x - aw * st[:, None], x - aw * (st + 0.004)[:, None] + nn * 0.005]; dist = [0 * ss, st * 0.55, st, st + 0.006]
    down = [0.35, 0.65, 0.88, 1.0]; rollx = rows[-1]
    for f in down:
        d = f * w; o = []
        for i in range(n + 1):
            nm, q, a = L2[i]; p = g.panels[nm]; r = d[i] - st[i]
            if r > 0: b, bn = p.at((q + a * r)[None], g); b = b[0] + bn[0] * (gap + flat * r); 
            else: b = x[i] + aw[i] * r + nn[i] * gap
            o.append(b)
        rows.append(np.array(o)); dist.append(st + 0.006 + d)
    R = np.stack(rows); 
    for _ in range(2): R[4:, 1:-1] = R[4:, 1:-1] * 0.5 + (R[4:, :-2] + R[4:, 2:]) * 0.25      # (it lies smoothly over what's under it)
    D = np.stack([np.broadcast_to(d, ss.shape) for d in dist]); V = R.reshape(-1, 3); m = n + 1; dv, du = np.gradient(R, axis=0), np.gradient(R, axis=1); Nn = unit(np.cross(du, dv)).reshape(-1, 3); UV = np.stack([np.broadcast_to(ss, D.shape), -D], -1).reshape(-1, 2); T = []
    for j in range(len(rows) - 1):
        for i in range(n): T += [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1), (j * m + i, (j + 1) * m + i + 1, (j + 1) * m + i)]
    # (which way's out: away from the shoulders, on the turned-down part)
    want = np.mean([g.panels[L2[i][0]].at(L2[i][1][None], g)[1][0] @ Nn[(len(rows) - 2) * m + i] for i in range(0, m, 3)]); T = np.array(T); tn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); Nn = Nn if want > 0 else -Nn; T = T if (tn * Nn[T[:, 0]]).sum() > 0 else T[:, ::-1]
    # its edge, turned under
    r1 = len(rows) - 1; E = np.array([j * m for j in range(4, r1)] + [r1 * m + i for i in range(m)] + [j * m + n for j in range(r1 - 1, 3, -1)]); prev = np.array([j * m + 1 for j in range(4, r1)] + [(r1 - 1) * m + i for i in range(m)] + [j * m + n - 1 for j in range(r1 - 1, 3, -1)]); od = unit(V[E] - V[prev]); u = V[E] - Nn[E] * (gap * 0.9) + od * 0.0008; b0 = len(V); V = np.r_[V, u]; Nn = np.r_[Nn, unit(Nn[E] * 0.2 + od)]; Nn[E] = unit(Nn[E] + od * 0.5); inn = UV[E] + (UV[prev] - UV[E]) * 0.08; UV = np.r_[UV, inn]; q = []
    for i in range(len(E) - 1): f = np.cross(V[b0 + i] - V[E[i]], V[E[i + 1]] - V[E[i]]); a = [(E[i], b0 + i, b0 + i + 1), (E[i], b0 + i + 1, E[i + 1])]; q += a if np.dot(f, od[i]) > 0 else [(x, z, y) for x, y, z in a]
    return [Bit(V, Nn, UV, np.r_[T, q], Chart(tag, paint, near))]


# ---------------------------------------------------------------- hard things: buttons, toggles, cords, hooks. Each made at nought (its back on z = 0, facing +z), and put where it goes
def spun(prof, n, chart, size=1.0):
    """prof: [(how far out, how high)] from its edge at the back to its middle in front; its picture's a disc"""
    prof = np.array(prof, 'f8'); m = len(prof); a = np.arange(n) / n * TAU; V, N, UV, T = [], [], [], []; d = np.gradient(prof, axis=0); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(prof[::-1], axis=0), axis=1))][::-1]
    for j in range(m):
        for x in a: V.append((prof[j, 0] * math.cos(x), prof[j, 0] * math.sin(x), prof[j, 1])); q = np.array((d[j, 1], -d[j, 0])); N.append((q[0] * math.cos(x), q[0] * math.sin(x), q[1])); UV.append((l[j] * math.cos(x), l[j] * math.sin(x)))
    N = np.array(N); N = N * (1 if N[-1][2] > 0 or N[0][2] > 0 else -1); N[-n:] = (0, 0, 1) if prof[-1, 0] < 1e-6 else N[-n:]
    for j in range(m - 1):
        for i in range(n): k = (i + 1) % n; T += [(j * n + i, j * n + k, (j + 1) * n + k)] + ([(j * n + i, (j + 1) * n + k, (j + 1) * n + i)] if prof[j + 1, 0] > 1e-6 else [])
    if prof[-1, 0] < 1e-6: T = [t for t in T]
    return Bit(np.array(V) * size, N, np.array(UV) * size, T, chart)
def cord(P, r, n, chart, ends=True, up=(0, 1, 0), flat=1.0, uvk=1.0):
    """a tube along the points P (r: how thick, one or one each), n sides; flat: squashed (a ribbon)"""
    P = np.asarray(P, 'f8'); t = unit(np.gradient(P, axis=0)); r = np.broadcast_to(r, len(P)); u = unit(np.cross(t, np.asarray(up, 'f8') + 1e-4)); 
    for i in range(1, len(u)): q = u[i - 1] - t[i] * (u[i - 1] @ t[i]); u[i] = unit(q) if np.linalg.norm(q) > 1e-6 else u[i]
    v = np.cross(t, u); a = np.arange(n + 1) / n * TAU; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; V, N, UV, T = [], [], [], []
    for i in range(len(P)):
        for x in a: V.append(P[i] + r[i] * (u[i] * math.cos(x) + v[i] * math.sin(x) * flat)); N.append(u[i] * math.cos(x) * flat + v[i] * math.sin(x)); UV.append((x / TAU * 0.012 * uvk, s[i] % 1e9))
    for i in range(len(P) - 1):
        for j in range(n): k = i * (n + 1) + j; T += [(k, k + 1, k + n + 2), (k, k + n + 2, k + n + 1)]
    V, N, T = np.array(V), np.array(N), np.array(T); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T if (f * N[T[:, 0]]).sum() > 0 else T[:, ::-1]; return Bit(V, N, UV, T, chart)
def rod(L, r, n, m, chart, bulge=0.0):
    """a toggle: a stubby rounded rod along x"""
    x = np.sin(np.linspace(-1, 1, m) * PI / 2); return cord(np.stack([x * L / 2, 0 * x, 0 * x], 1), r * np.sqrt(np.clip(1 - np.abs(x) ** 3.2, 0.0004, 1)) * (1 + bulge * (1 - x * x)), n, chart)
def moved(b, at, z=(0, 0, 1), up=(0, 1, 0), k=1.0):
    """put at `at`, its front to z"""
    z = unit(np.asarray(z, 'f8')); x = unit(np.cross(np.asarray(up, 'f8'), z)); y = np.cross(z, x); M = np.stack([x, y, z]); return Bit(np.asarray(b.v) * k @ M + np.asarray(at), b.n @ M, b.uv, b.t, b.chart)
def on(g, panel, xy, up=0.0): x, n = g.panels[panel].at(np.array([xy], 'f8'), g); return x[0] + n[0] * up, n[0]
def slab(w, h, d, r, chart, at=(0, 0, 0)):
    """a board, its front edges rounded off, facing +z: its picture is its front"""
    X = [-w / 2, -w / 2 + r * 0.3, -w / 2 + r, w / 2 - r, w / 2 - r * 0.3, w / 2]; Y = [-h / 2, -h / 2 + r * 0.3, -h / 2 + r, h / 2 - r, h / 2 - r * 0.3, h / 2]; f = lambda a, L: -r * (1 - np.sqrt(np.clip(1 - (1 - np.minimum(np.minimum(a + L / 2, L / 2 - a) / r, 1)) ** 2, 0, 1))); U, V_ = np.meshgrid(X, Y); Z = d + f(U, w) + f(V_, h); Z = np.where((np.abs(U) > w / 2 - 1e-6) | (np.abs(V_) > h / 2 - 1e-6), 0, Z); P = np.stack([U, V_, Z], -1); 
    nx, ny = np.where(np.abs(U) > w / 2 - r * 0.9, np.sign(U), 0), np.where(np.abs(V_) > h / 2 - r * 0.9, np.sign(V_), 0); N = np.stack([nx * 0.9, ny * 0.9, 0 * U + np.where((np.abs(U) > w / 2 - 1e-6) | (np.abs(V_) > h / 2 - 1e-6), 0.1, 1)], -1); T = []
    for j in range(5):
        for i in range(5): a = j * 6 + i; T += [(a, a + 1, a + 7), (a, a + 7, a + 6)]
    e = np.stack([U + nx * np.where(Z <= 0, d, 0), V_ + ny * np.where(Z <= 0, d, 0)], -1); return Bit(P.reshape(-1, 3) + at, N.reshape(-1, 3), e.reshape(-1, 2), T, chart)
def tack(b, k): b.chart = k; return b


# ---------------------------------------------------------------- the lot put together, painted and packed
def seen_both(g, V, tr, ds):
    """how many of the ways it's looked at each point of the cloth can be seen from, its outside and its inside: [(share of the light, how many)] each, and its neighbours counted in"""
    T = g.tris(); R = []
    for s in (1, -1):
        a, k = look(V, tr, g.x + g.n * 0.0035 * s, g.n * s, ds); k = k.astype('f8')
        for _ in range(1): m = k.copy(); [np.maximum.at(m, T[:, i], k[T[:, j]]) for i in range(3) for j in range(3)]; k = m
        R += [a, k]
    return R
def cloth_bits(g, tag, paints, budget, seen, lining=None, back=None, near=None, hem=0.004, deep=0.34):
    """the garment's own panels, few enough triangles; its lining, wherever the inside can be seen (down to `deep` from its top); its edges, turned"""
    B = []; near = near or {}; add = {}; paints = dict(paints)
    for a in g.over:      # (what's laid on it throws a little shade round itself)
        if isinstance(a, Patch): paints[a.panel] = sewn(paints.get(a.panel, paints.get('*')), tinted(np.r_[a.ring, a.ring[:1]] + (0, -0.0015), 0.0055, '#000000', 0.42))
    out_, kout, in_, kin = seen; W9 = np.array([(a, b, 6 - a - b) for a in range(7) for b in range(7 - a)]) / 6
    for a in g.over:
        if isinstance(a, Patch): R, G = a.points(); add.setdefault(a.panel, []).extend([*R, *G])
    for nm, p in g.panels.items():
        idx, T = coarse(g, nm, budget.get(nm, 500), extra=add.get(nm), seen=0.40 + 0.60 * np.clip(np.maximum(out_, in_) * 3, 0, 1)); Q = np.einsum('kj,njd->nkd', W9, p.P[idx][T]); ti, wi = p.where(Q.reshape(-1, 2)); see = lambda k: k[ti].max(-1).reshape(len(T), -1).max(1) >= 1; sO, sI = see(kout), see(kin); cy = p.P[idx][T].mean(1)[:, 1]; sI &= (nm[0] == 'H') | (cy > cy.max() - (deep if nm == 'B' else deep * 0.6)); gi = p.G[idx]; V, N = g.x[gi], g.n[gi]; T = T[:, ::-1] if p.flip else T; T0 = T; ch = Chart(tag + nm, paints.get(nm, paints.get('*')), near.get(nm, 1.0), lambda Q, p=p: p.at(Q, g)[1]); b = Bit(V, N, p.P[idx], T, ch); b.cloth = True; b.gid = gi; b.bare = ~(sI if lining and nm not in ('SL', 'SR') else np.zeros(len(T0), bool)); B.append(b)
        if lining and sI.any() and nm not in ('SL', 'SR'): l = lining.get(nm, lining.get('*')); c2 = Chart(tag + nm + ' in', l, near.get('in', 0.55), lambda Q, p=p: -p.at(Q, g)[1]); q = Bit(V - N * 0.0013, -N, p.P[idx], T0[sI][:, ::-1], c2); q.inside = True; B.append(q)
        # the edges: a strip in from every free one
        T = T0; vis = np.unique(T0[sO | sI]); e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); u = u[c == 1]; free = np.isin(gi, seams_of(g)); u = [x for x in u if not (free[x[0]] and free[x[1]]) and x[0] in vis and x[1] in vis]
        if u:
            o = {}; [o.setdefault(i, len(o)) for x in u for i in x]; k = np.array(list(o)); ins = p.P[idx].mean(0); d = []
            for i in k: near_e = [x for x in u if i in x]; t = sum(((p.P[idx[x[1]]] - p.P[idx[x[0]]]) * (1 if len(near_e) < 2 or near_e.index(x) == 0 else 1) for x in near_e[:1]), np.zeros(2)); m = np.array((-t[1], t[0])); m = m / max(np.linalg.norm(m), 1e-9); m = m if inside((p.P[idx[i]] + m * 0.004)[None], p.ring)[0] else -m; d.append(m)
            d = np.array(d); Pi = p.P[idx][k]; inn, _ = p.at(Pi + d * 0.005, g); od = unit(V[k] - inn + 1e-9); v2 = np.r_[V[k], V[k] - N[k] * hem]; n2 = np.r_[unit(N[k] + od * 1.0), unit(od - N[k] * 0.4)]; uv = np.r_[Pi + d * 0.0015, Pi + d * 0.004]; m = len(k); q = []
            for a_, b_ in u:
                a, b2 = o[a_], o[b_]; f = np.cross(v2[b2] - v2[a], v2[a + m] - v2[a]); q += [(a, b2, b2 + m), (a, b2 + m, a + m)] if np.dot(f, od[a]) > 0 else [(b2, a, a + m), (b2, a + m, b2 + m)]
            r = Bit(v2, n2, uv, q, ch); B.append(r)
    for i, a in enumerate(g.over): B += lay(g, a, f'{tag}{i} ') if isinstance(a, Patch) else [a]
    return B
def seams_of(g):
    """points where two pieces are sewn together"""
    c = {}
    for nm, p in g.panels.items():
        for i in set(p.G.tolist()): c[i] = c.get(i, 0) + 1
    s = {i for i, n in c.items() if n > 1}
    for nm in ('SL', 'SR'):
        if nm in g.panels: s |= set(g.panels[nm].G[g.panels[nm].edges['in0']].tolist())
    return np.array(sorted(s))
def finish(id, bits, size, dirs, set_='hung', wall=None, sun=(0.2, 1.0, 0.75), ao=0.85, mm=0.0022, blocks=None):
    """bits: every piece; dirs: from which ways it can ever be seen; wall: how far back the wall is (z); blocks: anything else that shades it ([(v, t)])"""
    off = np.cumsum([0] + [len(b.v) for b in bits]); V = np.concatenate([b.v for b in bits]); N = np.concatenate([b.n for b in bits]); T = np.concatenate([b.t + o for b, o in zip(bits, off)]); own = np.concatenate([np.full(len(b.t), i) for i, b in enumerate(bits)]); UV = np.concatenate([b.uv for b in bits])
    solid = [(V, T)] + (blocks or []); 
    if wall is not None: e = 1.2; solid.append((np.array([(-e, -e, wall), (e, -e, wall), (e, 2 * e, wall), (-e, 2 * e, wall)]), np.array([(0, 1, 2), (0, 2, 3)])))
    oo = np.cumsum([0] + [len(v) for v, _ in solid]); SV, ST = np.concatenate([v for v, _ in solid]), np.concatenate([t + o for (_, t), o in zip(solid, oo)])
    # what nobody can see goes: each triangle's middle and its three corners, a little way in
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = unit(np.cross(b - a, c - a)); m = (a + b + c) / 3; Q = np.concatenate([m, m + (a - m) * 0.8, m + (b - m) * 0.8, m + (c - m) * 0.8]) + np.tile(fn, (4, 1)) * 0.0012; _, k = look(SV, ST, Q, np.tile(fn, (4, 1)), dirs, mm=mm, eps=0.0012); k = k.reshape(4, -1); keep = k.max(0) > 0
    # (its back shows too, if there's no lining behind it: whatever's in front of something else is kept, so there's never a hole)
    bk = np.concatenate([getattr(b, 'bare', np.zeros(len(b.t), bool)) for b in bits]) & ~keep; w = np.flatnonzero(bk); Q = np.concatenate([m[w] + ((a, b, c)[i][w] - m[w]) * 0.8 * (i < 3) if i < 3 else m[w] for i in range(4)]) - np.tile(fn[w], (4, 1)) * 0.0012; _, k2 = look(SV, ST, Q, -np.tile(fn[w], (4, 1)), dirs, mm=mm, eps=0.0012); keep[w] = k2.reshape(4, -1).max(0) > 0; k = np.maximum(k, 0); n0 = len(T); T, own, fn = T[keep], own[keep], fn[keep]
    # each piece's picture in as many bits as it's left in (a scrap by the hem doesn't want the whole front's room), and any stray speck let go
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    k9 = k.sum(0)[keep]; ch0 = np.array([bits[i].chart.name for i in own]); area = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) / 2; piece = np.zeros(len(T), int); np0 = 0; good = np.ones(len(T), bool)
    for nm in np.unique(ch0):
        w = np.flatnonzero(ch0 == nm); vid, inv = np.unique(T[w].ravel(), return_inverse=True); tl = inv.reshape(-1, 3); pr = np.array(sorted(cKDTree(UV[vid]).query_pairs(0.007))).reshape(-1, 2); e = np.concatenate([tl[:, [0, 1]], tl[:, [1, 2]], pr]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(vid), len(vid))), directed=False); lt = lab[tl[:, 0]]
        for q in np.unique(lt):
            z = w[lt == q]; piece[z] = np0; np0 += 1
            if area[z].sum() < 1.5e-4 and bits[own[z[0]]].__dict__.get('cloth', False) or (hasattr(bits[own[z[0]]], 'inside') and area[z].sum() < 4e-4): good[z] = False
    T, own, fn, piece = T[good], own[good], fn[good], piece[good]
    # one page
    _, who = np.unique(piece, return_inverse=True); first = [np.flatnonzero(who == i)[0] for i in range(who.max() + 1)]; charts = {i: bits[own[f]].chart for i, f in enumerate(first)}; box = {}; PAD = 4
    for i in range(len(charts)):
        q = UV[T[who == i].ravel()]
        if len(q): box[i] = (q.min(0), q.max(0))
    cs = list(charts.values()); names = list(charts)
    def pack(S):
        R = sorted([(max(2, math.ceil((hi[1] - lo[1]) * S * cs[i].near)) + 2 * PAD, max(2, math.ceil((hi[0] - lo[0]) * S * cs[i].near)) + 2 * PAD, i) for i, (lo, hi) in box.items()], reverse=True); sky = np.zeros(size, int); at = {}
        for h, w, i in R:
            best = None
            for turn in (False, True):
                hh, ww = (w, h) if turn else (h, w)
                if ww > size: continue
                y = np.lib.stride_tricks.sliding_window_view(sky, ww).max(1); x = int(np.argmin(y)); t = (y[x] + hh, x, y[x], hh, ww, turn)
                if best is None or t < best: best = t
            if best is None or best[0] > size: return None
            top_, x, y, hh, ww, turn = best; sky[x:x + ww] = top_; at[i] = (x, y, turn)
        return at
    lo, hi = 50.0, 6000.0
    for _ in range(18): S = (lo * hi) ** 0.5; lo, hi = (S, hi) if pack(S) else (lo, S)
    S = lo; at = pack(S); col = np.zeros((size, size, 3)); nrm = np.zeros((size, size, 3)); got = np.zeros((size, size), bool); near2 = {}; px = np.zeros((len(V), 2)); uvs = {}
    parts = []; vo = 0; st = 3; jobs, Qs, Ns = [], [], []
    for i, (lo_, hi_) in box.items():
        c = cs[i]; s = S * c.near; x0, y0, turn = at[i]; tt = T[who == i]; f = fn[who == i]; vid, inv = np.unique(tt.ravel(), return_inverse=True); tl = inv.reshape(-1, 3); v, n, q = V[vid], N[vid], UV[vid]; W, H = max(2, math.ceil((hi_[0] - lo_[0]) * s)) + 2 * PAD, max(2, math.ceil((hi_[1] - lo_[1]) * s)) + 2 * PAD; p = np.stack([(q[:, 0] - lo_[0]) * s + PAD, (hi_[1] - q[:, 1]) * s + PAD], 1)      # (on its own flat: y down)
        Z = np.full(W * H, -1e9, 'f4'); ids = np.full(W * H, -1, 'i4'); bc = np.zeros(W * H * 2, 'f4'); P = F(np.c_[p, np.zeros(len(p))]); ti = I(tl); C.near_(fp(P), len(ti), ip(ti), W, H, fp(Z), ip(ids), fp(bc)); hit = ids.reshape(H, W) >= 0
        if not hit.any(): continue
        J, K = distance_transform_edt(~hit, return_distances=False, return_indices=True); Y, X = np.mgrid[0:H, 0:W]; XX, YY = lo_[0] + (X + 0.5 - PAD) / s, hi_[1] - (Y + 0.5 - PAD) / s; cl, h, gl = c.paint(XX.astype('f8'), YY.astype('f8')); cl = np.broadcast_to(cl, (H, W, 3)).copy(); h = np.broadcast_to(h, (H, W)); gl = np.broadcast_to(gl, (H, W)); hx, hy = np.gradient(h, axis=1) * s, -np.gradient(h, axis=0) * s
        id2 = ids.reshape(H, W)[J, K]; b = bc.reshape(H, W, 2)[J, K]; w3 = np.stack([1 - b.sum(-1), b[..., 0], b[..., 1]], -1); t3 = tl[id2]; nc = unit((n[t3] * w3[..., None]).sum(-2)); pos = (v[t3] * w3[..., None]).sum(-2); want = nc if c.fine is None else c.fine(np.stack([XX, YY], -1).reshape(-1, 2)).reshape(H, W, 3); want = np.where((want * nc).sum(-1, keepdims=True) > 0.15, want, nc)
        # which way across and up the flat go, in space, on each triangle (as the game works it out)
        e1, e2 = v[tl[:, 1]] - v[tl[:, 0]], v[tl[:, 2]] - v[tl[:, 0]]; d1, d2 = q[tl[:, 1]] - q[tl[:, 0]], q[tl[:, 2]] - q[tl[:, 0]]; e1, e2, d1, d2 = e1[id2], e2[id2], d1[id2], d2[id2]; x1, x2 = np.cross(e2, nc), np.cross(nc, e1); A = np.maximum(np.abs((np.cross(e1, e2) * nc).sum(-1, keepdims=True)), 1e-12); gX, gY = (x1 * d1[..., :1] + x2 * d2[..., :1]) / A, (x1 * d1[..., 1:] + x2 * d2[..., 1:]) / A; lim = lambda g: g / np.maximum(1, np.linalg.norm(g, axis=-1, keepdims=True) / 1.6); nn = unit(want - lim(gX) * np.clip(hx, -1.6, 1.6)[..., None] - lim(gY) * np.clip(hy, -1.6, 1.6)[..., None])
        U_, V__ = (gX, -gY) if not turn else (-gY, gX); k = 1 / np.sqrt(np.maximum(np.maximum((U_ ** 2).sum(-1), (V__ ** 2).sum(-1)), 1e-12))[..., None]; TT, BB = U_ * k, V__ * k; D = (TT * np.cross(BB, nc)).sum(-1); D = np.where(np.abs(D) < 1e-4, 1e-4, D); r = np.stack([(nn * np.cross(BB, nc)).sum(-1), (nn * np.cross(nc, TT)).sum(-1), (nn * np.cross(TT, BB)).sum(-1)], -1) / D[..., None]; r[..., 2] = np.maximum(r[..., 2], 0.12); r = unit(r)
        # (where to ask how much light gets to it: every third dot)
        j, l = np.mgrid[st // 2:H:st, st // 2:W:st]; jobs.append((i, cl, r, gl, j.shape, H, W, Y, X, p, v, n, tl)); nq = nc[j, l].reshape(-1, 3); Qs.append(pos[j, l].reshape(-1, 3) + nq * 0.0022); Ns.append(unit(want[j, l].reshape(-1, 3) + nq))
    # the shade that falls on it, all in one go
    ds = ball_of(360); ds = ds[ds[:, 2] > 0.02] if wall is not None else ds; ww = 0.35 + 0.65 * np.clip(ds @ unit(np.array(sun)) * 0.6 + 0.5, 0, 1); SH, _ = look(SV, ST, np.concatenate(Qs), np.concatenate(Ns), ds, ww, mm=mm, eps=0.0015, cull=True); so = 0
    for i, cl, r, gl, sz, H, W, Y, X, p, v, n, tl in jobs:
        c = cs[i]; x0, y0, turn = at[i]; sh = SH[so:so + sz[0] * sz[1]].reshape(sz); so += sz[0] * sz[1]; sh = gaussian_filter(sh, 0.7); sh = map_coordinates(sh, [np.clip((Y - st // 2) / st, 0, sz[0] - 1), np.clip((X - st // 2) / st, 0, sz[1] - 1)], order=1); sh = 1 - ao * c.ao * (1 - np.clip(sh * 1.12, 0, 1) ** 0.85); lin = np.clip(cl, 0, 1) ** 2.2 * sh[..., None]; cl = lin ** (1 / 2.2)
        im, nm2, gg = cl, r, np.clip(gl, 0, 1); 
        # (turned on its side: across the page is down the flat)
        if turn: im = cl.transpose(1, 0, 2); nm2 = r.transpose(1, 0, 2); gg = gg.T
        hh, w2 = im.shape[:2]; col[y0:y0 + hh, x0:x0 + w2] = im; nrm[y0:y0 + hh, x0:x0 + w2] = np.stack([nm2[..., 0] * 0.5 + 0.5, nm2[..., 1] * 0.5 + 0.5, gg], -1); got[y0:y0 + hh, x0:x0 + w2] = True; uv = (p[:, ::-1] if turn else p) + (x0, y0); parts.append((v, n, uv / size, tl + vo)); vo += len(v)
    J, K = distance_transform_edt(~got, return_distances=False, return_indices=True); col, nrm = col[J, K], nrm[J, K]
    v = np.concatenate([np.c_[a, b, c] for a, b, c, _ in parts]).astype('f4'); t = np.concatenate([d for *_, d in parts]).astype('u4'); P = v[:, :3]; meta = dict(id=id, set=set_, tex=size, size=[round(float(q), 5) for q in np.ptp(P, 0)], tris=len(t), glass=0); os.makedirs(OUT, exist_ok=True)
    np.savez_compressed(os.path.join(OUT, id + '.npz'), v=v, i=t.ravel(), meta=json.dumps(meta)); Image.fromarray((np.clip(col, 0, 1) * 255 + 0.5).astype('u1')).save(os.path.join(OUT, id + '_c.png')); Image.fromarray((np.clip(nrm, 0, 1) * 255 + 0.5).astype('u1')).save(os.path.join(OUT, id + '_n.png')); print(id, len(t), 'triangles of', n0, len(v), 'corners;', round(1000 / S, 2), 'mm to a dot; page', round(float(got.mean()) * 100), '% full', P.min(0).round(3), P.max(0).round(3), flush=True); return meta
