#!/usr/bin/env python3
"""How everyone's shoulders sit: makes js/xmas/shoulders/<id>.js, which js/shoulders.js puts on them as they're skinned.

Run after changing a model's shoulders or sleeves, or the sh / el marks in js/xmas/family.js (needs: pip install numpy scipy):
    LIB=<three, cannon-es and meshoptimizer, as tools/shoulders.mjs says> node tools/shoulders.mjs /tmp/sh
    python3 tools/shoulders.py /tmp/sh [id ...]          (about a minute each)
then tools/stamp.py.

The scans stood with their arms straight out. Round each shoulder the body is filled with a grid of little cells, a soft solid:
firm where the skin is, giving inside and in the armpit. Its arm end is swung to where the arm goes (hanging, a step forward and
back, held out, holding a mug, reaching, raised), its body end held still, and every cell keeps its shape as well as it can
(as-rigid-as-possible). Then, for each corner of the grid, the weights on the rig's own six shoulder bones and the resting place
that make plain skinning come closest to all of those. Only that is saved, so nothing is worked out while playing.
"""
import base64, json, os, sys, time, zlib
import numpy as np
from scipy import ndimage, sparse
from scipy.sparse.linalg import splu

def rd(p, t=np.float32): return np.fromfile(p, dtype=t)
class M: pass
def load(id):
    m = M(); m.id = id; j = json.load(open(f'{SRC}/d_{id}.json')); m.__dict__.update(j); f = lambda k, t=np.float32: rd(f'{SRC}/d_{id}_{k}.bin', t)
    m.idx = f('idx', np.uint32).reshape(-1, 3).astype(int); m.pos = f('pos').reshape(-1, 3).astype(float)
    m.si = f('si').reshape(-1, 4).astype(int); m.sw = f('sw').reshape(-1, 4).astype(float)
    return m
def quat(a, b):   # shortest turn taking a to b
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); q = np.array([*np.cross(a, b), 1 + a @ b]); return q / np.linalg.norm(q)
def qmat(q): x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def slerp(q, t):  # from no turn to q
    w = min(1, q[3]); th = np.arccos(w); s = np.sin(th); return np.array([0, 0, 0, 1.]) if s < 1e-6 else np.array([*(q[:3] * np.sin(t * th) / s), np.cos(t * th)])
def about(R, c): A = np.eye(4); A[:3, :3] = R; A[:3, 3] = c - R @ c; return A
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
DIRS = dict(down=(.12, -.985, -.05, 3), fwd=(.13, -.93, .33, 2), back=(.13, -.93, -.33, 1.6), out=(.45, -.88, .05, 1.2), half=(.75, -.65, .1, .4), mug=(.2, -.68, .7, 1.), reach=(.2, -.1, .97, .5), side=(1, -.05, .05, .1), up=(.6, .75, .25, .25), high=(.2, .95, .2, .12))
def bones(sgn, a, ax, d, cl_t=.12, n=3):     # the shoulder's own bones for an arm swung to point along d: chest, collarbone, ring 1..n, the arm
    q = quat(ax, np.array(d)); cl = slerp(q, cl_t); out = [np.eye(4), about(qmat(cl), a)]
    qc = np.array([-cl[0], -cl[1], -cl[2], cl[3]]); r = np.array([*(qc[3] * q[:3] + q[3] * qc[:3] + np.cross(qc[:3], q[:3])), qc[3] * q[3] - qc[:3] @ q[:3]])   # cl^-1 q
    for i in range(n): t = (i + 1) / (n + 1); out.append(about(qmat(cl) @ qmat(slerp(r, t)), a))
    out.append(about(qmat(q), a)); return np.array(out)
def lattice(pts, cell):
    lo = pts.min(0) - 2.5 * cell; dim = np.ceil((pts.max(0) + 2.5 * cell - lo) / cell).astype(int); c = np.floor((pts - lo) / cell).astype(int); occ = np.zeros(dim, bool); occ[tuple(c.T)] = True; return lo, dim, occ, c
CELL, S0, S1, YD, IN = .0125, .06, .17, .16, .012      # (in units of a 1.68 m person: cell size; how far in from the joint is free; how far down the arm; how far down the side)
UPS = (-.012, .012, 0)
class Side: pass
def build(m, s, kw={}):
    """the soft solid round one shoulder: its cells, which corners are held, and the solver"""
    g = dict(CELL=CELL, S0=S0, S1=S1, YD=YD); g.update(kw); o = Side(); o.sgn = 1 if s == 'L' else -1; u = m.uA[0 if s == 'L' else 1]; k = m.kH; o.a = np.array(u[:3]); b = np.array(u[3:6]); o.ax = (b - o.a) / np.linalg.norm(b - o.a); o.k = k
    used = np.unique(m.idx); c = m.cen = m.pos[m.idx].mean(1)
    box = lambda q: (q[:, 0] * o.sgn > .015 * k) & (q[:, 0] * o.sgn < abs(o.a[0]) + (g['S1'] + .06) * k) & (q[:, 1] > o.a[1] - .42 * k) & (q[:, 1] < o.a[1] + .16 * k)
    # (inside: closed in front and behind, and either above and below or on both sides; worked out on the whole upper body)
    P = m.pos; cell = g['CELL'] * k; f = m.idx[c[:, 1] > o.a[1] - .5 * k]; pts = [P[f].reshape(-1, 3)]
    e = np.max([np.linalg.norm(P[f[:, i]] - P[f[:, (i + 1) % 3]], axis=1) for i in range(3)], axis=0); n = np.clip(np.ceil(e / (cell * .45)).astype(int), 1, 12)      # (points all over each triangle, closer than half a cell)
    for N in range(1, 13):
        t = f[n == N]
        if len(t): pts += [(P[t[:, 0]] * i + P[t[:, 1]] * j + P[t[:, 2]] * (N - i - j)) / N for i in range(N + 1) for j in range(N + 1 - i)]
    pts = np.concatenate(pts); lo, dim, occ, _ = lattice(pts, cell); hit = lambda ax: np.maximum.accumulate(occ, ax) & np.flip(np.maximum.accumulate(np.flip(occ, ax), ax), ax)
    ctr = lo + (np.stack(np.meshgrid(*[np.arange(n) for n in dim], indexing='ij'), -1) + .5) * cell; solid = occ | (hit(2) & (hit(1) | hit(0))); solid = occ | ndimage.binary_opening(solid, np.ones((2, 2, 2)))
    solid &= box(ctr.reshape(-1, 3)).reshape(dim); pts = pts[box(pts)]
    # (a gap closed off on the far (inner) side counts as inside; keep only what's joined to the biggest piece)
    lab, nl = ndimage.label(solid); solid = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1 if nl else solid
    o.lo, o.cell, o.dim, o.solid = lo, cell, dim, solid; C = np.argwhere(solid); d1 = dim + 1; nid = lambda q: (q[:, 0] * d1[1] + q[:, 1]) * d1[2] + q[:, 2]
    cor = np.array([[i, j, l] for i in (0, 1) for j in (0, 1) for l in (0, 1)]); allc = np.stack([nid(C + q) for q in cor], 1); un, inv = np.unique(allc, return_inverse=True); o.un = un; o.cc = inv.reshape(allc.shape); o.n = len(un)
    X = np.stack([un // (d1[1] * d1[2]), un // d1[2] % d1[1], un % d1[2]], 1) * cell + lo; o.X = X
    sx = (X - o.a) @ o.ax; hx = X[:, 0] * o.sgn; dy = X[:, 1] - o.a[1]
    o.arm = sx > g['S1'] * k; o.arm &= dy > -.12 * k
    o.chest = ((hx < abs(o.a[0]) - g['S0'] * k) | (dy < -g['YD'] * k)) & ~o.arm; o.fix = o.arm | o.chest
    # (the side of the body under the arm: a T-pose pulls it out with the arm; hanging, the arm lies against it)
    h = 1.68 * k; qx = pts[:, 0] * o.sgn; qy = (pts[:, 1] - o.a[1]) / h; ly = np.arange(-.25, -.065, .01); wt_ = np.array([np.percentile(qx[(np.abs(qy - y) < .007) & (qx < abs(o.a[0]) + .10 * h)], 99) for y in ly]); wt_ = ndimage.gaussian_filter1d(wt_, 1.2)
    o.press = dict(ly=ly * h, wt=wt_, lim=abs(o.a[0]) + g.get('LIM', .012) * h); o.PX = pressed(o, X)
    # each cell: all 28 pairs of its corners, held to one turn for the cell
    pr = np.array([(i, j) for i in range(8) for j in range(i + 1, 8)]); live = ~o.fix[o.cc].all(1); C = C[live]; cl = o.cc[live]; o.pi = cl[:, pr[:, 0]].ravel(); o.pj = cl[:, pr[:, 1]].ravel(); o.pc = np.repeat(np.arange(len(C)), 28)
    wt = 1 / np.linalg.norm(cor[pr[:, 0]] - cor[pr[:, 1]], axis=1) ** 2
    # (soft underneath, in the armpit, where a real arm's skin and sleeve fold up; firm over the top)
    cc = (C + .5) * cell + lo; soft = g.get('SOFT', .12); o.cw = soft + (1 - soft) * smooth(-.045 * k, .02 * k, cc[:, 1] - o.a[1]); o.cw = np.where((cc - o.a) @ o.ax < -.09 * k, 1, o.cw); o.cw *= np.where(occ[tuple(C.T)], 1, g.get('INW', .15))      # (and the inside gives more than the skin)
    o.w = np.tile(wt, len(C)) * np.repeat(o.cw, 28); o.E = X[o.pi] - X[o.pj]
    L = sparse.coo_matrix((np.concatenate([o.w, o.w, -o.w, -o.w]), (np.concatenate([o.pi, o.pj, o.pi, o.pj]), np.concatenate([o.pi, o.pj, o.pj, o.pi]))), (o.n, o.n)).tocsc()
    # (the ball of the joint itself, inside: held where the bone would be, a little down and in as the arm drops)
    r = np.linalg.norm((X - o.a) / k, axis=1); o.core = np.where((r < g.get('CR', .03)) & ~o.fix)[0]; o.cs = g.get('CS', 40.); o.drop = np.array(g.get('DROP', (-.006, -.014, 0))) * k * [o.sgn, 1, 1]; L = L + sparse.coo_matrix((np.full(len(o.core), o.cs), (o.core, o.core)), (o.n, o.n)).tocsc()
    o.occ = occ; o.S0, o.S1, o.YD = g['S0'], g['S1'], g['YD']
    # (how much of the new skinning a corner takes: all of it where it's free, fading out over the row that's held)
    mk = (~o.fix).astype(float); cm = mk[o.cc].mean(1); acc = np.zeros(o.n); cnt = np.zeros(o.n); [np.add.at(acc, o.cc[:, j], cm) for j in range(8)]; [np.add.at(cnt, o.cc[:, j], 1) for j in range(8)]; o.mm = np.maximum(mk, acc / np.maximum(cnt, 1))
    o.free = np.where(~o.fix)[0]; o.fx = np.where(o.fix)[0]; o.Lff = L[o.free][:, o.free]; o.Lfc = L[o.free][:, o.fx]; o.lu = splu(o.Lff.tocsc()); o.nc = len(C); return o
def pressed(o, X):
    h = 1.68 * o.k; dy = X[:, 1] - o.a[1]; hx = X[:, 0] * o.sgn; w = np.interp(dy, o.press['ly'], o.press['wt']); x0 = .5 * w; c = np.minimum(1, (o.press['lim'] - x0) / (w - x0)); s = smooth(-.24 * h, -.13 * h, dy) * (1 - smooth(-.03 * h, .02 * h, dy)); c = 1 + (c - 1) * s
    out = X.copy(); d = np.maximum(hx - x0, 0); d = np.where(d < .02 * h, d * d / (.04 * h), d - .01 * h); out[:, 0] = o.sgn * (hx - (1 - c) * d); return out
def bend(o, R, it=60, x=None):
    """the solid with its arm end carried by R (4x4), the chest end still"""
    T = o.X.copy(); T[o.chest] = o.PX[o.chest]; T[o.arm] = o.X[o.arm] @ R[:3, :3].T + R[:3, 3]
    if x is None:      # (a first guess: turned part of the way by how far out it is)
        sx = np.clip(((o.X - o.a) @ o.ax / o.k + .06) / .16, 0, 1)[:, None]; T[o.free] = ((1 - sx) * o.X + sx * (o.X @ R[:3, :3].T + R[:3, 3]))[o.free]
    else: T[o.free] = x[o.free]
    q = R[:3, :3] @ o.ax; dn = np.clip(-q[1], 0, 1); half = slerp(quat(o.ax, q), .5); ct = (o.X[o.core] - o.a) @ qmat(half).T + o.a + o.drop * dn + np.array(UPS) * [o.sgn, 1, 1] * o.k * np.clip(q[1], 0, 1)
    for i in range(it):
        S = np.zeros((o.nc, 3, 3)); D = (T[o.pi] - T[o.pj]) * o.w[:, None]
        for a in range(3):
            for b in range(3): S[:, a, b] = np.bincount(o.pc, D[:, a] * o.E[:, b], o.nc)
        U, _, Vt = np.linalg.svd(S); det = np.linalg.det(U @ Vt); U[:, :, 2] *= np.sign(det)[:, None]; Rc = U @ Vt
        rhs = np.einsum('ikl,il->ik', Rc[o.pc], o.E) * o.w[:, None]
        B = np.stack([np.bincount(o.pi, rhs[:, a], o.n) - np.bincount(o.pj, rhs[:, a], o.n) for a in range(3)], 1)
        for a in range(3): B[o.core, a] += o.cs * ct[:, a]
        nx = o.lu.solve(B[o.free] - o.Lfc @ T[o.fx]); mv = np.abs(nx - T[o.free]).max(); T[o.free] = nx
        if mv < 1e-4: break
    return T, Rc
def simplex(V):      # each row to the nearest point with no negatives adding up to one
    n = V.shape[1]; U = -np.sort(-V, 1); C = np.cumsum(U, 1) - 1; k = np.arange(1, n + 1); r = (U - C / k > 0).sum(1); th = C[np.arange(len(V)), r - 1] / r; return np.maximum(V - th[:, None], 0)
def fitw(Y, T, al, W, W0, lam, it=300, mask=None):
    """weights W (N,b) so that sum_b W Y[k,b] is as near T[k] as it can be in every pose: Y (K,b,N,3), T (K,N,3), al (K)"""
    G = np.einsum('k,kbna,kcna->nbc', al, Y, Y) ; h = np.einsum('k,kbna,kna->nb', al, Y, T); b = G.shape[1]; G = G + lam * np.eye(b); h = h + lam * W0; st = 1 / np.linalg.norm(G, axis=(1, 2)); Z = W.copy(); t = 1.
    if mask is not None: W = W * mask
    for i in range(it):
        V = Z - st[:, None] * (np.einsum('nbc,nc->nb', G, Z) - h); 
        if mask is not None: V = np.where(mask, V, -1e3)
        N = simplex(V); t2 = (1 + np.sqrt(1 + 4 * t * t)) / 2; Z = N + (t - 1) / t2 * (N - W); W = N; t = t2
    return W
def fit(Bk, T, al, p, W0, lamw=2e-5, lamp=.02, rounds=14, k=4):
    """Bk (K,b,4,4) the bones, T (K,N,3) where each point should go; returns the weights (at most k bones) and the points' new rest places"""
    q = p.copy(); W = W0.copy(); mask = None
    for r in range(rounds):
        Y = np.einsum('kbij,nj->kbni', Bk[:, :, :3, :3], q) + Bk[:, :, None, :3, 3]; W = fitw(Y, T, al, W, W0, lamw, mask=mask, it=120)
        if r == rounds // 2:
            o = np.argsort(-W, 1)[:, :k]; mask = np.zeros(W.shape, bool); np.put_along_axis(mask, o, True, 1); W = W * mask; W /= W.sum(1)[:, None]; continue
        A = np.einsum('nb,kbij->knij', W, Bk[:, :, :3]); R = A[..., :3]; t = A[..., 3]; al2 = al[:, None, None, None]; H = (al2 * np.einsum('knia,knib->knab', R, R)).sum(0) + lamp * np.eye(3); g = (al[:, None, None] * np.einsum('knia,kni->kna', R, T - t)).sum(0) + lamp * p; q = np.linalg.solve(H, g[..., None])[..., 0]
    A = np.einsum('nb,kbij->knij', W, Bk[:, :, :3]); e = np.linalg.norm(np.einsum('knij,nj->kni', A[..., :3], q) + A[..., 3] - T, axis=2); return W, q, e

# ---- the top levelled: the top of a shoulder where the scan itself has a step or a ridge in it (a hard edge under the hair, a seam stood up): a small
# map, looking down on it, of how far up or down each spot goes to lie smoothly
SIG = dict(charli=.024)
FROM = dict(paul=(.066, .08), michael=(.026, .038))      # (how far out from the middle it starts, of their height: past the collar)
WHO = dict(charli=1., paul=.8, michael=.9, karen=.9)
def headshare(m):
    hd = np.array([i for i, b in enumerate(m.names) if b == 'head' or b.startswith(('neck', 'jaw', 'cheek'))]); return (np.isin(m.si, hd) * m.sw).sum(1)
def level(m, s, amt=None, sig=None):
    sig = sig or SIG.get(m.id, .016)
    amt = WHO.get(m.id, 0) if amt is None else amt
    if not amt: return None
    sg = 1 if s == 'L' else -1; u = m.uA[0 if s == 'L' else 1]; k = m.kH; h = 1.68 * k; c = .006 * k; f = m.idx[(headshare(m)[m.idx] < .15).all(1)]; P = m.pos[f]; P = P[(P[:, :, 0].max(1) * sg > .01 * h) & (P[:, :, 0].min(1) * sg < abs(u[0]) + .16 * h) & (np.abs(P[:, :, 1] - u[1]).min(1) < .1 * h)]
    n = 9; pts = np.concatenate([(P[:, 0] * i + P[:, 1] * j + P[:, 2] * (n - i - j)) / n for i in range(n + 1) for j in range(n + 1 - i)]); pts = pts[pts[:, 1] < u[1] + .095 * h]
    x0, x1, z0 = .02 * h, abs(u[0]) + .13 * h, u[2] - .1 * h; nx = int((x1 - x0) / c) + 1; nz = int(.2 * h / c) + 1; ix = np.round((pts[:, 0] * sg - x0) / c).astype(int); iz = np.round((pts[:, 2] - z0) / c).astype(int); ok = (ix >= 0) & (ix < nx) & (iz >= 0) & (iz < nz)
    H = np.full((nx, nz), -9.); np.maximum.at(H, (ix[ok], iz[ok]), pts[ok, 1]); got = H > u[1] - .02 * h; Z = np.where(got, H, 0); r = int(np.ceil(2.6 * sig * k / c)); g = np.arange(-r, r + 1) * c; A, B = np.meshgrid(g, g, indexing='ij'); w = np.exp(-(A ** 2 + B ** 2) / (2 * (sig * k) ** 2)); ph = [np.ones_like(A), A, B, A * A, A * B, B * B]
    co = lambda a, kr: ndimage.correlate(a, kr, mode='constant'); G = np.array([[co(got * 1., w * p * q) for q in ph] for p in ph]).transpose(2, 3, 0, 1); b = np.stack([co(Z, w * p) for p in ph], -1); sc = np.array([1, 1/k*50, 1/k*50, 2500/k/k, 2500/k/k, 2500/k/k]); G = G * sc[:, None] * sc; b = b * sc; q = np.linalg.solve(G + 1e-4 * np.eye(6), b[..., None])[..., 0] * sc
    sl = np.hypot(q[..., 1], q[..., 2]); full = co(got * 1., w) / w.sum(); X = x0 + np.arange(nx) * c; d = np.where(got, q[..., 0] - H, 0) * (1 - smooth(.7, 1.3, sl)) * smooth(.55, .8, full) * (smooth(*np.array(FROM.get(m.id, (.036, .052))) * h, X) * (1 - smooth(x1 - .05 * h, x1 - .01 * h, X)))[:, None]
    d = np.clip(d * amt, -.0125, .0125); return dict(x0=x0, z0=z0, c=c, nx=nx, nz=nz, sg=sg, near=.008 * k, far=.03 * k, d=np.round(d * 1e4).astype(np.int8), H=np.where(got, H, u[1]))

# ---- everyone
KW = dict(DROP=(-.004, .002, 0), SOFT=.05, INW=.05)
OWN = {i: dict(DROP=(-.004, .008, 0), INW=.1) for i in ('tommy', 'paul', 'lisa')}      # (these three's shoulder points a touch higher: as low as the others they sloped too much)
ORDER = ['side', 'half', 'out', 'down', 'fwd', 'back', 'mug', 'reach', 'up', 'high']
PREV = dict(half='side', out='half', down='out', fwd='down', back='down', mug='fwd', reach='mug', up='side', high='up')
def solve(m):
    R = {}
    for s in 'LR':
        t0 = time.time(); k = dict(KW); k.update(OWN.get(m.id, {})); o = build(m, s, k); D = {d: (DIRS[d][0] * o.sgn, *DIRS[d][1:]) for d in ORDER}; B = np.array([bones(1, o.a, o.ax, D[d][:3]) for d in ORDER]); al = np.array([D[d][3] for d in ORDER]); al /= al.sum(); T = {}
        for d, b in zip(ORDER, B): T[d] = bend(o, b[-1], 60, T.get(PREV.get(d)))[0]
        TT = np.array([T[d] for d in ORDER]); X = o.X; u = np.clip(((X - o.a) @ o.ax / o.k + .06) / .2, 0, 1) * 4.999; i = u.astype(int); n = np.arange(len(X)); W0 = np.zeros((len(X), 6)); W0[n, i] = 1 - (u - i); W0[n, i + 1] = u - i
        W = np.zeros((len(X), 6)); W[o.arm, 5] = 1; W[o.chest, 0] = 1; q = X.copy(); q[o.chest] = o.PX[o.chest]; fr = o.free; Wf, qf, e = fit(B, TT[:, fr], al, X[fr], W0[fr]); W[fr] = Wf; q[fr] = qf
        R[s] = dict(o=o, W=W, q=q, B=B); print(m.id, s, '%.0fs' % (time.time() - t0), 'cells', o.nc, 'free', len(fr), 'resid mm 50/90/99', *[d + str(list(np.round(np.percentile(r * 1000, [50, 90, 99]), 0).astype(int))) for d, r in zip(ORDER, e)], flush=True)
    return R
SPLIT = dict(charli=.018)      # (the scan's big flat triangles on the shoulder cut to about this, metres)
LIT = [('down', .5), ('fwd', .25), ('back', .25)]
def nodes(f, o):
    """the corners worth keeping: those free to move, and one ring round them, wherever the skin (or one cell off it) is"""
    dim, d1 = np.array(o.dim), np.array(o.dim) + 1; full = lambda v, w: (lambda A: (A.__setitem__(o.un, v), A)[1])(np.zeros((d1.prod(), w)))
    known = np.zeros(d1.prod(), bool); known[o.un] = 1; V = full(np.c_[f['W'], f['q'] - o.X, o.mm], 10)
    # (two rings out past the solid: a point just off it, or a model touched up later, still gets its neighbours' answer)
    K = known.reshape(d1).astype(float); A = V.reshape(*d1, 10) * K[..., None]
    for it in range(2):
        s = np.stack([ndimage.uniform_filter(A[..., c], 3, mode='constant') for c in range(10)], -1); c = ndimage.uniform_filter(K, 3, mode='constant'); new = (K == 0) & (c > 1e-6); A[new] = s[new] / c[new][:, None]; K[new] = 1
    near = ndimage.binary_dilation(o.occ, np.ones((3, 3, 3))); cor = np.zeros(d1, bool)
    for i in (0, 1):
        for j in (0, 1):
            for l in (0, 1): cor[i:i + dim[0], j:j + dim[1], l:l + dim[2]] |= near
    ix = np.stack(np.unravel_index(np.arange(d1.prod()), d1), -1); X = ix * o.cell + o.lo; al = (X - o.a) @ o.ax; dy = X[:, 1] - o.a[1]; held = ((al > o.S1 * o.k) & (dy > -.12 * o.k)) | (X[:, 0] * o.sgn < abs(o.a[0]) - o.S0 * o.k) | (dy < -o.YD * o.k)
    keep = np.where(cor.ravel() & (K.ravel() > 0) & ((A[..., 9].ravel() > .004) | ~held))[0]; return keep, A.reshape(-1, 10)[keep]
def r(v, n=5): return [round(float(x), n) for x in np.ravel(v)]
def write(m, F):
    out = {}
    for s in 'LR':
        f = F[s]; o = f['o']; ix, A = nodes(f, o); d1 = np.array(o.dim) + 1; c3 = np.stack(np.unravel_index(ix, d1), 1); c0 = c3.min(0); o.dim = c3.max(0) - c0; o.lo = o.lo + c0 * o.cell; ix = np.ravel_multi_index((c3 - c0).T, o.dim + 1); W = np.clip(np.round(A[:, 1:6] * 255), 0, 255).astype(np.uint8); q = np.clip(np.round(A[:, 6:9] / 1e-4), -32767, 32767).astype(np.int64); g = np.clip(np.round(A[:, 9] * 255), 0, 255).astype(np.uint8); assert ix.max() < 65536
        # (each number as its change from the one before, all of a kind together, the low bytes and then the high ones: squashes small)
        pl = lambda v: (lambda d: (d & 255).astype(np.uint8).tobytes() + (d >> 8).astype(np.uint8).tobytes())(np.diff(v, prepend=0) & 65535); b8 = lambda v: (np.diff(v.astype(np.int64), prepend=0) & 255).astype(np.uint8).tobytes()
        b = pl(ix) + b''.join(pl(q[:, c]) for c in range(3)) + b''.join(b8(W[:, c]) for c in range(5)) + b8(g); b = zlib.compress(b, 9); p = o.press; ks = [ORDER.index(d) for d, _ in LIT]
        out[s] = dict(a=r(o.a), ax=r(o.ax, 6), lo=r(o.lo, 6), cell=round(float(o.cell), 6), dim=[int(x) for x in o.dim], n=len(ix), hold=dict(neck=o.S0, arm=o.S1, side=o.YD), press=dict(y0=round(float(p['ly'][0]), 5), dy=round(float(p['ly'][1] - p['ly'][0]), 5), lim=round(float(p['lim']), 5), w=r(p['wt'], 4)), share=[w for _, w in LIT], bones=[r(f['B'][k][:, :3], 5) for k in ks], d=base64.b64encode(b).decode()); t = level(m, s)
        if t: y0 = float(m.uA[0][1]) + .07 * m.h; out[s]['top'] = dict(x0=round(t['x0'], 5), z0=round(t['z0'], 5), c=round(t['c'], 6), nx=t['nx'], nz=t['nz'], near=round(t['near'], 5), far=round(t['far'], 5), y0=round(y0, 5), s=base64.b64encode(np.clip(np.round((t['H'] + t['d'] * 1e-4 - y0) / 5e-5), -32767, 32767).astype('<i2').tobytes()).decode(), h=base64.b64encode(np.clip(np.round((t['H'] - y0) * 1000), -127, 127).astype(np.int8).tobytes()).decode())
    if m.id in SPLIT: out['split'] = round(SPLIT[m.id] * m.kH, 4)
    t = '// made by tools/shoulders.py: how this person\'s shoulders sit (js/shoulders.js)\nexport default ' + json.dumps(out, separators=(',', ':')) + ';\n'; open(f'{OUT}/{m.id}.js', 'w').write(t); print(m.id, 'corners', out['L']['n'], out['R']['n'], 'file KB', len(t) // 1024)
if __name__ == '__main__':
    SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'js/xmas/shoulders'); os.makedirs(OUT, exist_ok=True)
    for id in sys.argv[2:] or 'tommy charli karen paul lisa michael sophie joan jimmy'.split(): m = load(id); write(m, solve(m))
