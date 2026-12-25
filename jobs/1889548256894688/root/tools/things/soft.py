# SEATS AND SOFT THINGS, CUT FROM A SHEET OF REAL STUFF (softsheet.py) instead of each having a small picture of its own baked: the kit they're made with. Needs numpy, pillow, and bpy for its mathutils.
#
#   python seats.py tw-chair [...]        -> out/<id>.npz, ready for pack.py, wearing the sheet ('pic')
#
# A thing is laid out in patches (grids of corners), each with where it is on its cloth or its board in METRES; done() cuts them where a piece of the sheet ends and begins again,
# works out how much of the room each corner sees (the soft dark in creases and under things), and keeps that with what it's dyed in its corners ('a').
# METRES. x right, z UP, its FRONT looks along -y, standing on z = 0, like base.py's.
import os, sys, json, math, random, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work'); SHEET = 'softsheet'
TAU = math.pi * 2; V = lambda *a: np.array(a, 'f8')
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
gam = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
hexc = lambda s: lin(np.array([int(s.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)])) if isinstance(s, str) else np.asarray(s, 'f8')
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
def curve(P, n=8):
    """a smooth line through the points P, n steps between each (any number of numbers each)"""
    P = [np.asarray(p, 'f8') for p in P]; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for k in range(n): t = k / n; out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-1]])
def rrect(w, h, r, n=5, side=1):
    """a rectangle with round corners, anticlockwise from the middle of its right side: n steps round each corner, side: steps along each straight -> points, which way each faces"""
    P, N = [], []
    for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(n + 1): a = (q + i / n) * TAU / 4; c, s = math.cos(a), math.sin(a); P.append((sx * (w / 2 - r) + c * r, sy * (h / 2 - r) + s * r)); N.append((c, s))
        if side > 1:
            nx = [(-1, 1), (-1, -1), (1, -1), (1, 1)][q]; a = P[-1]; b = [(-(w / 2 - r), h / 2), (-w / 2, -(h / 2 - r)), (w / 2 - r, -h / 2), (w / 2, h / 2 - r)][q]
            for i in range(1, side): t = i / side; P.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); N.append(N[-1])
    return np.array(P), np.array(N)
def noise(P, size, seed=0, octaves=3):
    """soft random -1..1 at each point (n x 3)"""
    P = np.asarray(P, 'f8'); sh = P.shape[:-1]; P = P.reshape(-1, 3); out = np.zeros(len(P)); amp, tot = 1.0, 0.0
    for o in range(octaves):
        q = P / size * 2 ** o + seed * 17.13 + o * 5.7; i = np.floor(q).astype(np.int64); f = q - i; u = f * f * f * (f * (f * 6 - 15) + 10); n = 0
        for c in range(8):
            d = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); g = i + d; H = (g[:, 0] * 374761393 + g[:, 1] * 668265263 + g[:, 2] * 2147483647 + seed * 974711) & 0xffffffff; H = ((H ^ (H >> 13)) * 1274126177) & 0xffffffff; H = (H ^ (H >> 16)); a = (H & 0xffff) / 65535 * TAU; b = ((H >> 16) & 0xffff) / 65535 * 2 - 1; s = np.sqrt(1 - b * b); e = f - d
            n = n + (np.where(d[0], u[:, 0], 1 - u[:, 0]) * np.where(d[1], u[:, 1], 1 - u[:, 1]) * np.where(d[2], u[:, 2], 1 - u[:, 2])) * (s * np.cos(a) * e[:, 0] + s * np.sin(a) * e[:, 1] + b * e[:, 2])
        out += n * amp * 1.6; tot += amp; amp *= 0.5
    return (out / tot).reshape(sh)
def step(x, a, b): t = np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Stuff:
    """a piece of the sheet, dyed: Stuff('weave', '#8a8a90'); big: its threads that much bigger; turn: laid the other way (a wood's grain runs along v)"""
    def __init__(s, tile, col=None, big=1.0, k=1.0): s.tile = tile; s.col = col; s.big = big; s.k = k
    def tint(s, J): m = np.array(J[s.tile]['mean']); return (np.minimum(hexc(s.col) / m, 1.0) if s.col is not None else np.ones(3)) * s.k
    def dark(s, k): return Stuff(s.tile, s.col, s.big, s.k * k)


class Thing:
    def __init__(s, id, seed=None): s.id = id; s.J = json.load(open(os.path.join(WORK, SHEET + '.json'))); s.T = []; s.g = random.Random(seed if seed is not None else id); s.M = [np.eye(4)]; s.blind = []
    # -------------------------------------------------- a patch: P (rows x columns x 3); uv the same (metres: across, along); N: which way each corner faces (or worked out)
    def grid(s, P, uv, stuff, N=None, close=False, tint=None, at=None, inside=False):
        P = np.asarray(P, 'f8'); a, b = P.shape[:2]; uv = np.array(uv, 'f8'); m = np.array(s.J[stuff.tile]['m']) * stuff.big
        if N is None:
            if close: Q = np.concatenate([P[:, -2:-1], P, P[:, 1:2]], 1); du = Q[:, 2:] - Q[:, :-2]
            else: du = np.gradient(P, axis=1) if b > 1 else 0
            dv = np.gradient(P, axis=0); N = unit(np.cross(du, dv)); bad = np.linalg.norm(np.cross(du, dv), axis=-1) < 1e-12
            if bad.any() and not bad.all(): N[bad] = unit(N[~bad].mean(0))
        N = np.broadcast_to(np.asarray(N, 'f8'), P.shape)
        if inside: N = -N
        lo, hi = uv.reshape(-1, 2).min(0), uv.reshape(-1, 2).max(0); o = np.zeros(2)
        for i in (0, 1): L = hi[i] - lo[i]; o[i] = (at[i] if at and at[i] is not None else s.g.uniform(0, max(0.0, m[i] - L)) if L <= m[i] * 1.0001 else s.g.uniform(0, m[i])) - lo[i]
        U = (uv + o) / m; U = np.where(np.abs(U - np.round(U)) < 1e-6, np.round(U), U); c = np.broadcast_to(stuff.tint(s.J) if tint is None else np.asarray(tint, 'f8') * stuff.tint(s.J), P.shape); M = s.M[-1]; R = M[:3, :3]; P = P @ R.T + M[:3, 3]; N = unit(N @ np.linalg.inv(R)); A = np.concatenate([P, N, U, c], -1)
        for i in range(a - 1):
            for j in range(b - 1): s.T.append((stuff.tile, np.array([A[i, j], A[i, j + 1], A[i + 1, j + 1], A[i + 1, j]])))
    def fan(s, P, uv, stuff, N, tint=None, at=None):
        """a flat face with any number of corners"""
        P = np.asarray(P, 'f8'); uv = np.array(uv, 'f8'); m = np.array(s.J[stuff.tile]['m']) * stuff.big; lo, hi = uv.min(0), uv.max(0); o = [(at[i] if at else s.g.uniform(0, max(0.0, m[i] - (hi - lo)[i]))) - lo[i] for i in (0, 1)]; U = (uv + o) / m; c = np.broadcast_to(stuff.tint(s.J) if tint is None else np.asarray(tint) * stuff.tint(s.J), P.shape); M = s.M[-1]; R = M[:3, :3]; s.T.append((stuff.tile, np.concatenate([P @ R.T + M[:3, 3], np.broadcast_to(unit(np.asarray(N, 'f8') @ np.linalg.inv(R)), P.shape), U, c], -1)))
    class _At:
        def __init__(s, t, M): s.t = t; s.m = M
        def __enter__(s): s.t.M.append(s.t.M[-1] @ s.m)
        def __exit__(s, *a): s.t.M.pop()
    def at(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=(1, 1, 1)):
        """with t.at(...): what's made in here is moved there (degrees)"""
        k = (k,) * 3 if isinstance(k, (int, float)) else k; a, b, c = (math.radians(q) for q in (rx, ry, rz)); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); M = np.eye(4); M[:3, :3] = Z @ Y @ X @ np.diag(k); M[:3, 3] = (x, y, z); return Thing._At(s, M)
    # -------------------------------------------------- a length of timber: C its middle line (n x 3), W its size each way at each point (n x 2), A which way its first side looks. Its edges are taken off (ch); edge: what they wear
    def bar(s, C, W, stuff, A=(1, 0, 0), ch=0.003, edge=None, caps=(True, True), endk=0.8, skip=(), seg=1, rnd=False):
        C = np.asarray(C, 'f8'); n = len(C); W = np.broadcast_to(np.asarray(W, 'f8'), (n, 2)); T = unit(np.gradient(C, axis=0)); A = np.broadcast_to(np.asarray(A, 'f8'), C.shape); X = unit(A - (A * T).sum(-1, keepdims=True) * T); Y = np.cross(T, X); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; ch = np.minimum(np.broadcast_to(ch, (n,)), W.min(1) * 0.49); hx, hy = W[:, 0] / 2, W[:, 1] / 2; edge = edge or stuff
        # its four sides, each between two edges, going round
        S = [(X, Y, hx, hy), (Y, -X, hy, hx), (-X, -Y, hx, hy), (-Y, X, hy, hx)]; ends = []; faces = []
        for q, (F, G, hf, hg) in enumerate(S):
            p0 = C + F * hf[:, None] - G * (hg - ch)[:, None]; p1 = C + F * hf[:, None] + G * (hg - ch)[:, None]; mid = (p0 + p1) / 2; t = unit(np.gradient(mid, axis=0)); N = unit(F - (F * t).sum(-1, keepdims=True) * t); faces.append((p0, p1, N)); ends += [p0, p1]
        for q, (p0, p1, N) in enumerate(faces):
            if q in skip: continue
            w = np.linalg.norm(p1 - p0, axis=1); c = seg + 1; g = np.linspace(0, 1, c)[None, :, None]; Pg = p0[:, None] * (1 - g) + p1[:, None] * g; uv = np.stack([np.stack([(np.linspace(0, 1, c) - 0.5) * w[i], np.full(c, L[i])], -1) for i in range(n)]); s.grid(Pg, uv, stuff, np.repeat(N[:, None], c, 1))
        if ch.max() > 0:
            for q in range(4):
                a, b = faces[q], faces[(q + 1) % 4]
                if q in skip and (q + 1) % 4 in skip: continue
                w = np.linalg.norm(b[0] - a[1], axis=1); ew = s.J[edge.tile]['m'][0]; cols = 2 if not rnd else 3; Pg = np.stack([a[1], b[0]], 1); Ng = np.stack([a[2], b[2]], 1)
                if rnd: mN = unit(a[2] + b[2]); corner = (a[1] + b[0]) / 2 + mN * (w * 0.207)[:, None]; Pg = np.stack([a[1], corner, b[0]], 1); Ng = np.stack([a[2], mN, b[2]], 1)
                fr = np.linspace(-0.5, 0.5, cols); uv = np.stack([np.stack([fr * w[i], np.full(cols, L[i])], -1) for i in range(n)]); s.grid(Pg, uv, edge, Ng, at=(ew / 2 - w.max() / 2, None) if edge.tile == 'chip' else None)
        for on, i, sg in ((caps[0], 0, -1), (caps[1], -1, 1)):
            if on: E = [f[k][i] for f in faces for k in (0, 1)]; s.fan(E if sg > 0 else E[::-1], [((p - C[i]) @ X[i], (p - C[i]) @ Y[i]) for p in (E if sg > 0 else E[::-1])], stuff, T[i] * sg, tint=[endk] * 3)
        return s
    def turned(s, C, R, stuff, n=8, caps=(False, False), hard=(), sq=(1, 1), A=(1, 0, 0)):
        """turned on a lathe round the line C, R how far out at each point"""
        C, R = np.asarray(C, 'f8'), np.asarray(R, 'f8'); k = len(C); T = unit(np.gradient(C, axis=0)); A = np.broadcast_to(np.asarray(A, 'f8'), C.shape); X = unit(A - (A * T).sum(-1, keepdims=True) * T); Y = np.cross(T, X); a = np.linspace(0, TAU, n + 1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; r0 = R.max(); m = s.J[stuff.tile]['m'][0] * stuff.big; around = min(TAU * r0 * (sq[0] + sq[1]) / 2, m * 0.999)
        P = C[:, None] + (X[:, None] * np.cos(a)[None, :, None] * sq[0] + Y[:, None] * np.sin(a)[None, :, None] * sq[1]) * R[:, None, None]; uv = np.stack(np.broadcast_arrays(a[None] / TAU * around, L[:, None]), -1); s.grid(P, uv, stuff, close=True)
        for on, i, sg in ((caps[0], 0, -1), (caps[1], -1, 1)):
            if on: E = P[i, :-1][::sg]; s.fan(E, [((p - C[i]) @ X[i], (p - C[i]) @ Y[i]) for p in E], stuff, T[i] * sg)
        return s
    def ring(s, w, d, r, prof, stuff, n=5, side=1, at=(0, 0, 0), uvk=1.0, tint=None, grain=False):
        """round the edge of something flat: prof = [(how far in from its edge, height)] going up; faces outward. grain: a board's edge, its grain going round"""
        O, K = rrect(w, d, r, n, side); O = np.r_[O, O[:1]]; K = np.r_[K, K[:1]]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(O, axis=0), axis=1))]; pr = np.asarray(prof, 'f8'); h = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]
        P = np.array([[(o[0] - k[0] * i + at[0], o[1] - k[1] * i + at[1], z + at[2]) for o, k in zip(O, K)] for i, z in pr]); uv = np.array([[(l, y) if not grain else (y, l) for l in L] for y in h]) * uvk; s.grid(P, uv, stuff, close=True, tint=tint); return s
    def top(s, w, d, r, z, stuff, rings=(0.0, 0.5, 0.82, 0.94, 1.0), n=5, side=2, at=(0, 0, 0), inset=0.0, up=1, uvo=None, tint=None, turn=False):
        """a flat or cushioned top: z(x, y, how far out 0..1) -> its height"""
        O, _ = rrect(w - 2 * inset, d - 2 * inset, max(0.002, r - inset), n, side); O = np.r_[O, O[:1]]; P = np.array([[(o[0] * q, o[1] * q, 0) for o in O] for q in rings]); e = np.array(rings)[:, None] * np.ones(len(O)); P[..., 2] = z(P[..., 0], P[..., 1], e) if callable(z) else z
        # (which way it faces: from the shape itself, not the corners, so the middle's as smooth as the rest)
        if callable(z): q = 0.002; gx = (z(P[..., 0] + q, P[..., 1], e) - z(P[..., 0] - q, P[..., 1], e)) / (2 * q); gy = (z(P[..., 0], P[..., 1] + q, e) - z(P[..., 0], P[..., 1] - q, e)) / (2 * q); er = np.linalg.norm(O, axis=1)[None] * np.maximum(np.array(rings)[:, None], 0.05); ge = np.gradient(P[..., 2], np.array(rings), axis=0) / np.linalg.norm(O, axis=1)[None]; dr = unit(np.r_[O])[None] ; tot = np.stack([-dr[..., 0] * ge, -dr[..., 1] * ge, np.ones(P.shape[:2])], -1); N = unit(tot) if z.__code__.co_argcount == 3 else unit(np.stack([-gx, -gy, np.ones_like(gx)], -1))
        else: N = np.broadcast_to(V(0, 0, up), P.shape)
        uv = P[..., :2] if not turn else P[..., 1::-1]; Q = P + np.array(at); s.grid(Q, uv.copy(), stuff, N, at=uvo, tint=tint); return s
    def cord(s, P, N, r, stuff, close=True, cols=3, sink=0.25):
        """piping along the line P (n x 3), standing out the way N looks: half of it's down in the seam"""
        P = np.asarray(P, 'f8'); N = np.broadcast_to(unit(np.asarray(N, 'f8')), P.shape)
        if close: P = np.r_[P, P[:1]]; N = np.r_[N, N[:1]]
        T = unit(np.gradient(P, axis=0)) if not close else unit(np.r_[P[1:], P[1:2]] - np.r_[P[-2:-1], P[:-1]]); B = unit(np.cross(T, N)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; a = np.linspace(-1, 1, cols) * math.radians(100); m = s.J[stuff.tile]['m']; Q = P - N * r * sink; G = Q[:, None] + (N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]) * r; K = np.broadcast_to((N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]), G.shape)
        uv = np.stack(np.broadcast_arrays(np.linspace(0, m[0], cols)[None], L[:, None]), -1); s.grid(G, uv, stuff, K, at=(0, None)); return s
    # -------------------------------------------------- finished: cut to the sheet, joined up, shaded
    def done(s, ao=0.85, reach=0.30, rays=96, floor=True, set='', keep=None, smudge=0.0):
        tri = []; many = {}
        for tile, q in s.T:
            U = q[:, 6:8]
            if (np.floor(U.min(0) + 1e-7) == np.ceil(U.max(0) - 1e-7) - 1).all() or (np.ceil(U.max(0) - 1e-7) - np.floor(U.min(0) + 1e-7) <= 1).all(): bits = [(np.floor(U.min(0) + 1e-7), q)]
            else: bits = _cells(q)
            for c, p in bits:
                p = p.copy(); p[:, 6:8] = np.clip(p[:, 6:8] - c, 0, 1); a = s.J[tile]['at']; p[:, 6] = a[0] + p[:, 6] * a[2]; p[:, 7] = a[1] + p[:, 7] * a[3]
                for k in range(1, len(p) - 1): tri.append(p[[0, k, k + 1]]); many[tile] = many.get(tile, 0) + 1
        A = np.array(tri); K = np.cross(A[:, 1, :3] - A[:, 0, :3], A[:, 2, :3] - A[:, 0, :3]); area = np.linalg.norm(K, axis=1); A = A[area > 1e-10]; K = K[area > 1e-10]; back = (K * A[:, :, 3:6].mean(1)).sum(-1) < 0; A[back] = A[back][:, [0, 2, 1]]
        W = A.reshape(-1, 11); Q = np.round(W * ([20000] * 3 + [60] * 3 + [16000] * 2 + [200] * 3)).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); o = np.argsort(first); rk = np.empty_like(o); rk[o] = np.arange(len(o)); v = W[first[o]]; I = rk[inv.ravel()].reshape(-1, 3); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
        sh = shade(v[:, :3], v[:, 3:6], I, reach, rays, floor, s.blind); k = 1 - (1 - np.clip(sh * 1.05, 0, 1)) * ao; c = v[:, 8:11] * k[:, None]; c = c * (1 + (1 - k)[:, None] * np.array([0.10, 0.0, -0.10]))      # (what light there is in a crease has come off warm things)
        a = np.round(np.clip(gam(c), 0, 1) * 255).astype('u1'); P, N = v[:, :3], v[:, 3:6]; out = np.c_[P[:, 0], P[:, 2], -P[:, 1], N[:, 0], N[:, 2], -N[:, 1], v[:, 6:8]].astype('f4'); size = P.max(0) - P.min(0)
        meta = dict(id=s.id, set=set, tex=64, pic=SHEET, size=[round(float(x), 5) for x in (size[0], size[2], size[1])], tris=len(I), glass=0); np.savez_compressed(os.path.join(WORK, 'out', s.id + '.npz'), v=out, i=I.ravel().astype('u4'), a=a, meta=json.dumps(meta)); print(f"[made] {s.id:14s} {len(I)} tris, {len(v)} points, {size[0] * 100:.1f} x {size[1] * 100:.1f} x {size[2] * 100:.1f} cm high; {many}", flush=True); return s


def _cells(q):
    """one flat piece (corners in order, its place on the sheet in columns 6 and 7, in sheets) cut wherever a sheet ends"""
    def cut(p, i, k):
        lo, hi = [], []
        for a in range(len(p)):
            A, B = p[a], p[(a + 1) % len(p)]; da, db = A[i] - k, B[i] - k
            if da <= 1e-9: lo.append(A)
            if da >= -1e-9: hi.append(A)
            if da * db < -1e-18 and abs(da) > 1e-9 and abs(db) > 1e-9: X = A + (B - A) * (da / (da - db)); X[i] = k; X[3:6] /= max(1e-9, np.linalg.norm(X[3:6])); lo.append(X); hi.append(X)
        return [np.array(z) if len(z) > 2 else None for z in (lo, hi)]
    L = [q]
    for i in (6, 7):
        N = []
        for p in L:
            for k in range(int(math.floor(p[:, i].min() + 1e-7)) + 1, int(math.ceil(p[:, i].max() - 1e-7))):
                lo, p = cut(p, i, k)
                if lo is not None: N.append(lo)
                if p is None: break
            if p is not None: N.append(p)
        L = N
    return [(np.floor(p[:, 6:8].mean(0)), p) for p in L]


def shade(P, N, I, reach, rays, floor, blind=()):
    """how open each corner is to the room, 0..1: rays out over the half of the world it faces; one that's stopped counts for more the nearer what stopped it"""
    import bpy; from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    T = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(x) for x in t) for t in I]); g = np.random.default_rng(5); i = np.arange(rays) + 0.5; r = np.sqrt(i / rays); a = i * 2.399963; D = np.c_[r * np.cos(a), r * np.sin(a), np.sqrt(1 - r * r)]; key = {}; out = np.empty(len(P))
    for j in range(len(P)):
        k = tuple(np.round(P[j] * 5000).astype(int)) + tuple(np.round(N[j] * 12).astype(int))
        if k in key: out[j] = key[k]; continue
        n = N[j]; t = unit(np.cross(n, (0, 0, 1) if abs(n[2]) < 0.9 else (1, 0, 0))); b = np.cross(n, t); W = D[:, :1] * t + D[:, 1:2] * b + D[:, 2:] * n; o = P[j] + n * 0.0022; hid = 0.0; vo = Vector(o)
        for w in W:
            h = T.ray_cast(vo, Vector(w), reach); d = h[3] if h[3] is not None else None
            if floor and w[2] < -1e-3: q = o[2] / -w[2]; d = q if q < reach and (d is None or q < d) else d
            if d is not None: hid += (1 - max(0, d) / reach) ** 1.3
        out[j] = key[k] = 1 - hid / rays
    return out


THINGS = {}
def thing(id, set='tewkes'):
    def deco(fn): THINGS[id] = (fn, set); return fn
    return deco
def main():
    for i in sys.argv[1:] or list(THINGS): fn, st = THINGS[i]; t = Thing(i); kw = fn(t) or {}; t.done(set=st, **kw)
