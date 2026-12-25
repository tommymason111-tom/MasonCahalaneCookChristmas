# THE TAILOR'S KIT for Jimmy's four suits (tools/suits/*.py, each a suit; run make.py). Everything's cut to his own model as it stands in the game (WORK/jimmy.npz: his finished skin, from look.html):
# a piece of clothing is a sheet of points, so many round and so many along, laid over him; its picture is the same sheet flat, so a stitch, a quilted diamond or a zip is drawn exactly where it goes.
#   Body: where his skin is, how thick he is anywhere, and which bones move it      Piece: a sheet, with its own bit of the picture (an Art: colour, bumps in metres, shine, metal, glow)
#   Suit: the pieces, joined up: soft dark in the creases, the picture packed, bones copied from the skin underneath, and written out (pack.py)
import bpy, os, json, numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy import ndimage as ndi
WORK = os.environ['SUITS_WORK'] + '/'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

class Body:
    def __init__(s):
        d = np.load(WORK + 'jimmy.npz'); s.P = d['pos'].astype(float); s.N = d['nrm'].astype(float); s.F = d['ix']; s.under = d['under'][:, 0] > 0; s.names = d['names']; s.rest = d['rest']; s.marks = json.load(open(WORK + 'jimmy_marks.json')); nb = len(s.names)
        s.W = np.zeros((len(s.P), nb), np.float32); np.put_along_axis(s.W, d['si'].astype(int), 0, 1)
        for k in range(4): np.add.at(s.W, (np.arange(len(s.P)), d['si'][:, k].astype(int)), d['sw'][:, k])
        c = s.P[s.F].mean(1); U = s.under[s.F].any(1); ax = np.abs(c[:, 0]); s.skinF = s.F[~U & (c[:, 1] < 1.64)]; hull = ~U & (c[:, 1] < 1.64); s.headF = s.F[U | (c[:, 1] >= 1.64)]
        s.trees = {'torso': s.tree(hull & (ax < 0.2) & (c[:, 1] > 0.8)), 'legL': s.tree(hull & (c[:, 0] > 0.0) & (c[:, 1] < 0.88)), 'legR': s.tree(hull & (c[:, 0] < 0.0) & (c[:, 1] < 0.88)), 'armL': s.tree(hull & (c[:, 0] > 0.15)), 'armR': s.tree(hull & (c[:, 0] < -0.15)), 'all': s.tree(hull), 'neck': s.tree(U)}; s.allF = s.F[hull]; s.neckF = s.F[U]
    def tree(s, m): return BVHTree.FromPolygons(s.P.tolist(), s.F[m].tolist())
    def ray(s, t, o, d, far=0.6):      # (how far out the skin is from o along d, from outside in)
        d = Vector(d).normalized(); o = Vector(o); h = s.trees[t].ray_cast(o + d * far, -d); return np.nan if h[0] is None else (h[0] - o).dot(d)
    def ring(s, t, o, a, b, n, far=0.3, lo=0.01, hi=9):      # n rays round o in the plane of a and b; gaps filled in from either side
        q = np.arange(n) / n * 2 * np.pi; r = np.array([s.ray(t, o, a * np.cos(x) + b * np.sin(x), far) for x in q]); r[(r < lo) | (r > hi)] = np.nan
        if np.isnan(r).all(): return np.full(n, 0.05)
        g = ~np.isnan(r); return np.interp(q, np.r_[q[g] - 2 * np.pi, q[g], q[g] + 2 * np.pi], np.tile(r[g], 3))
    def weights(s, P, neck=False):      # the bones of the nearest bit of skin
        F = s.neckF if neck else s.allF; t = s.trees['neck' if neck else 'all']; out = np.zeros((len(P), len(s.names)), np.float32)
        for i, p in enumerate(P):
            loc, _, f, _ = t.find_nearest(Vector(p)); a, b, c = s.P[F[f]]; v0, v1, v2 = b - a, c - a, np.array(loc) - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; D = d00 * d11 - d01 * d01 or 1e-12; v = (d11 * d20 - d01 * d21) / D; w = (d00 * d21 - d01 * d20) / D; k = np.clip([1 - v - w, v, w], 0, 1); k /= k.sum(); out[i] = k @ s.W[F[f]]
        return out
    def bone(s, *n): i = [list(s.names).index(x) for x in n]; w = np.zeros(len(s.names), np.float32); w[i] = 1 / len(i); return w

def smoothgrid(a, su, sv, wrap=True): return ndi.gaussian_filter(a, (sv, su), mode=('nearest', 'wrap' if wrap else 'nearest'))

# ---------------------------------------------------------------- noise, for grain and creases (all of it repeats across the sheet)
_R = np.random.default_rng(7)
def noise(shape, cell, seed=0, wrap=True):      # soft blobs so many dots across (cell: one number, or (down, across)), about -1 to 1
    cy, cx = (cell, cell) if np.isscalar(cell) else cell; r = np.random.default_rng(seed); h, w = shape; ny, nx = max(2, int(round(h / cy))), max(2, int(round(w / cx))); g = r.standard_normal((ny + (0 if wrap else 1), nx))
    y = np.arange(h) / h * ny; x = np.arange(w) / w * nx; return ndi.map_coordinates(g, np.meshgrid(y, x, indexing='ij'), order=3 if cy > 2 else 1, mode='grid-wrap') * 0.7
def fbm(shape, cell, seed=0, n=4, k=0.5): return sum(noise(shape, max(1.6, cell / 2 ** i), seed + i * 17) * k ** i for i in range(n)) / sum(k ** i for i in range(n))
def cells(shape, cell, seed=0):      # (nearest and second nearest of one point per square, in squares)
    h, w = shape; r = np.random.default_rng(seed); ny, nx = max(2, int(round(h / cell))), max(2, int(round(w / cell))); jy, jx = r.random((ny, nx)), r.random((ny, nx)); Y, X = np.meshgrid(np.arange(h) / h * ny, np.arange(w) / w * nx, indexing='ij'); iy, ix = Y.astype(int), X.astype(int); a = np.full(shape, 9.0); b = a.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            cy, cx = iy + dy, ix + dx; d = np.hypot(cy + jy[cy % ny, cx % nx] - Y, cx + jx[cy % ny, cx % nx] - X); b = np.where(d < a, a, np.minimum(b, d)); a = np.minimum(a, d)
    return a, b

class Art:      # one sheet's picture: (h, w) dots. X: where each dot is on him (metres); S across and T down it, in metres
    def __init__(s, P, w, h, closed=True, pv=None):
        nv, nu = P.shape[0] - 1, P.shape[1] - 1; s.w, s.h = w, h; y = (np.arange(h) + 0.5) / h; pv = np.linspace(0, 1, nv + 1) if pv is None else pv; x = (np.arange(w) + 0.5) / w; s.V, s.U = np.meshgrid(y, x, indexing='ij'); p, q = np.clip(np.interp(s.V, pv, np.arange(nv + 1)), 0, nv - 1e-6), np.clip(s.U * nu, 0, nu - 1e-6); i, j = p.astype(int), q.astype(int); f, g = (p - i)[..., None], (q - j)[..., None]; A, B, C, D = P[i, j], P[i, j + 1], P[i + 1, j], P[i + 1, j + 1]; s.X = np.where(f + g <= 1, A + g * (B - A) + f * (C - A), D + (1 - g) * (C - D) + (1 - f) * (B - D))      # (by the same triangles as it's drawn with (Piece.tris), so a line at one height is straight on him too)
        s.du = np.maximum(ndi.gaussian_filter(np.linalg.norm(np.gradient(s.X, axis=1), axis=-1), 5), 1e-5); s.dv = np.maximum(ndi.gaussian_filter(np.linalg.norm(np.gradient(s.X, axis=0), axis=-1), 5), 1e-5); s.wide = float(np.median(s.du) * w); s.long = float(np.median(s.dv) * h); s.S = (s.U - 0.5) * s.wide; s.T = np.cumsum(s.dv, 0)
        s.col = np.ones((h, w, 3)) * 0.5; s.hgt = np.zeros((h, w)); s.shine = np.zeros((h, w)); s.metal = np.zeros((h, w)); s.glow = np.zeros((h, w)); s.ao = np.ones((h, w)); s.res = float(np.median(s.dv)); s.wrap = 'wrap' if closed else 'nearest'
    def paint(s, c, m=1.0): c = hexc(c) if isinstance(c, str) else np.asarray(c); m = np.asarray(m, float); s.col = s.col * (1 - m[..., None] if m.ndim else 1 - m) + c * (m[..., None] if m.ndim else m); return s
    def lit(s, k, m=1.0): m = np.asarray(m, float); s.col = np.clip(s.col * (1 + (np.asarray(k) - 1) * m)[..., None], 0, 1.2); return s
    def gloss(s, g, m=1.0, metal=0.0): s.shine = mix(s.shine, g, m); s.metal = mix(s.metal, metal, m); return s
    def bump(s, h, m=1.0): s.hgt = s.hgt + np.asarray(h) * m; return s
    px = property(lambda s: s.res)
    # how far each dot is from a line through these (u, v) places, in metres, and how far along it (either way round the join)
    def line(s, pts, loop=False):
        p = np.array(pts, float); X = s.U * s.wide; Y = s.V * s.long; p = p * [s.wide, s.long]; best = np.full(X.shape, 9.0); al = np.zeros(X.shape); side = np.zeros(X.shape); at = 0.0; q = list(p) + ([p[0]] if loop else [])
        for a, b in zip(q[:-1], q[1:]):
            L = np.hypot(*(b - a)); 
            if L < 1e-7: continue
            d = (b - a) / L; t = np.clip((X - a[0]) * d[0] + (Y - a[1]) * d[1], 0, L); ex, ey = X - a[0] - d[0] * t, Y - a[1] - d[1] * t; r = np.hypot(ex, ey); m = r < best; best = np.where(m, r, best); al = np.where(m, at + t, al); side = np.where(m, np.sign(d[0] * ey - d[1] * ex), side); at += L
        return best, al, side
    # a row of stitches: each a little raised thread between two holes
    def stitch(s, d, al, c, off=0.0, long=0.0042, gap=0.0016, thick=0.0008, side=None, k=1.0):
        dd = np.abs(d * (side if side is not None else 1) - off); f = (al % (long + gap)); on = sm(0, 0.0006, f) * (1 - sm(long - 0.0006, long, f)); w = max(thick, s.px * 0.62); m = (1 - sm(w * 0.7, w * 1.35, dd)) * on; hole = (1 - sm(0.0005, 0.0014, np.hypot(dd, np.minimum(np.abs(f - long - gap / 2), 9)))) ; pull = 1 - sm(0, 0.0035, dd)
        s.bump(-0.0005 * pull * k); s.lit(0.82, pull * 0.55 * k); s.lit(0.6, hole * 0.7 * k); s.paint(c, m * k); s.lit(1.0 + 0.12 * np.cos(np.clip(dd / w, 0, 1) * 1.5), m); s.bump(0.0007 * m * k); s.gloss(0.12, m * k); return s
    # two pieces of leather or cloth sewn together: a groove, one side standing a bit proud, stitched either side
    def seam(s, pts, c=None, off=0.005, depth=0.0011, both=True, loop=False, k=1.0, **kw):
        d, al, sd = s.line(pts, loop); g = np.exp(-(d / 0.0014) ** 2); s.bump(-depth * g * k); s.bump(0.0006 * np.exp(-((d - 0.004) / 0.003) ** 2) * k); s.lit(0.45, g * 0.75 * k); s.lit(0.85, np.exp(-(d / 0.006) ** 2) * 0.5 * k)
        if c is not None:
            s.stitch(d * sd, al, c, off, k=k, **kw)
            if both: s.stitch(d * sd, al, c, -off, k=k, **kw)
        return s
    # a cord sewn along an edge
    def piping(s, pts, c, r=0.0028, loop=False, shine=0.25, metal=0.0):
        d, al, sd = s.line(pts, loop); r = max(r, s.px * 1.2); m = 1 - sm(r * 0.85, r * 1.1, d); s.lit(0.5, np.exp(-((d - r) / 0.0025) ** 2) * 0.8); s.bump(np.sqrt(np.maximum(0, r * r - np.minimum(d, r) ** 2)) * 0.7); s.paint(c, m); s.gloss(shine, m, metal); s.lit(1 + 0.05 * np.sin(al * 2 * np.pi / 0.003), m); return s
    def here(s, u, v): i, j = int(np.clip(v * s.h, 0, s.h - 1)), int(np.clip(u * s.w, 0, s.w - 1)); return s.du[i, j] * s.w, s.dv[i, j] * s.h      # (how wide and long the whole picture would be, if it were all as it is here)
    def disc(s, u, v, r): w, l = s.here(u, v); return np.hypot((s.U - u) * w, (s.V - v) * l) - r
    def hoop(s, u, v, R, c, r=0.0026, shine=0.75, metal=1.0): d = np.abs(s.disc(u, v, R)); m = 1 - sm(r * 0.85, r * 1.1, d); s.lit(0.5, np.exp(-((d - r) / 0.0025) ** 2) * 0.8); s.bump(np.sqrt(np.maximum(0, r * r - np.minimum(d, r) ** 2)) * 0.7); s.paint(c, m); s.gloss(shine, m, metal); return s
    def vat(s, y0, u=0.5, ax=1, lo=0.0, hi=1.0): j = int(np.clip(u * s.w, 0, s.w - 1)); c = s.X[:, j, ax]; v = s.V[:, 0]; m = (v >= lo) & (v <= hi); c, v = c[m], v[m]; o = np.argsort(c); return float(np.interp(y0, c[o], v[o]))      # (how far down the picture a height on him is)
    def rivet(s, u, v, r, c='#d9b25a'):
        d = s.disc(u, v, 0); m = 1 - sm(r * 0.9, r * 1.08, d); s.lit(0.45, (1 - sm(r, r * 1.6, d)) * 0.7); s.paint(c, m); s.gloss(0.8, m, 1); s.bump(np.sqrt(np.maximum(0, r * r - np.minimum(d, r) ** 2)) * 0.55); return s
    # ---- what it's made of
    def leather(s, c, seed=1, grain=1.0, shine=0.3, worn=1.0, crease=1.0):
        c = hexc(c); sh = s.col.shape[:2]; a, b = cells(sh, max(3.0, 0.0024 / s.px), seed); e = np.clip(b - a, 0, 1); g = sm(0.0, 0.35, e); s.bump(0.00022 * g * grain); f = fbm(sh, 0.05 / s.px, seed + 3); f2 = fbm(sh, 0.012 / s.px, seed + 5); cr = np.abs(fbm(sh, 0.03 / s.px, seed + 9, 3)); cr = np.exp(-(cr / 0.05) ** 2) * sm(-0.1, 0.5, f); s.bump(-0.00025 * cr * crease)
        k = 1 + 0.11 * f + 0.06 * f2; s.paint(c); s.lit(k); s.lit(0.8, (1 - g) * 0.55 * grain); s.lit(0.8, cr * 0.35 * crease); w = sm(0.35, 1.0, f + 0.6 * f2) * worn; s.paint(np.clip(c * 1.25 + 0.05, 0, 1), w * 0.28); s.gloss(shine + 0.05 * f - 0.1 * (1 - g) * grain - 0.12 * cr); return s
    def cloth(s, c, seed=2, thread=0.0011, shine=0.06, soft=1.0):      # (a fine weave: seen as a softness more than threads)
        c = hexc(c); sh = s.col.shape[:2]; t = max(thread, s.px * 2.2); w = np.sin(s.S / t * 2 * np.pi) * np.sin(s.T / t * 2 * np.pi); f = fbm(sh, 0.06 / s.px, seed); f2 = noise(sh, 2, seed + 1); s.paint(c); s.lit(1 + 0.05 * f * soft + 0.035 * w + 0.03 * f2); s.bump(0.00012 * w); s.gloss(shine); return s
    def rib(s, c, seed=3, w=0.0052, deep=0.0011, shine=0.05, along=True):      # knitted, ribs running up and down
        c = hexc(c); sh = s.col.shape[:2]; q = (s.U * round(s.wide / w)) if along else (s.V * round(s.long / w)); a = np.abs(np.sin(q * np.pi)); t = s.T if along else s.S; k = np.abs(np.sin(t / 0.0032 * np.pi + np.pi * 0.5 * np.floor(q) + 1.2 * np.abs((q % 1) - 0.5))); s.paint(c); s.bump(deep * a ** 0.7 + 0.00025 * k * a); s.lit(0.78 + 0.22 * a ** 0.6); s.lit(0.94 + 0.09 * k); s.lit(1 + 0.05 * fbm(sh, 0.05 / s.px, seed)); s.gloss(shine); return s
    def wool(s, c, seed=4, curl=0.011, deep=0.004):      # sheepskin: tight curls
        c = hexc(c); sh = s.col.shape[:2]; asp = float(np.clip(np.median(s.du) / np.median(s.dv), 0.5, 2)); sh2 = (int(sh[0] / 1), max(8, int(sh[1] * asp))); Z = lambda q: ndi.zoom(q, (sh[0] / q.shape[0], sh[1] / q.shape[1]), order=1); a, b = map(Z, cells(sh2, curl / s.px, seed)); a2, b2 = map(Z, cells(sh2, curl * 0.5 / s.px, seed + 2)); h = 0.60 * (1 - a) + 0.40 * (1 - a2); h = ndi.gaussian_filter(h, max(0.8, 0.0011 / s.px), mode=('nearest', s.wrap)); h = np.clip((h - h.min()) / max(1e-6, np.percentile(h, 99) - h.min()), 0, 1.1); sw = np.sin(a * 13 + noise(sh, curl / s.px, seed + 5) * 4); h = h + 0.05 * sw; s.paint(c); s.bump(deep * 0.62 * h); s.lit(np.clip(0.84 + 0.20 * h, 0.78, 1.05)); s.lit(1 + 0.05 * sw); s.paint(np.clip(c * [0.90, 0.78, 0.60], 0, 1), (1 - sm(0.10, 0.5, h)) * 0.35); s.lit(1 + 0.06 * noise(sh, 1.8, seed + 8)); s.gloss(0.03); return s
    def brass(s, c='#d2a54a', m=1.0, g=0.78): s.paint(c, m); s.lit(1 + 0.05 * fbm(s.col.shape[:2], 0.01 / s.px, 11), m); s.gloss(g, m, 1); return s
    def cavity(s, k=1.0):      # the soft dark down in the bumps, put on last
        for r, a in ((0.0012, 0.5), (0.004, 0.45), (0.012, 0.35)):
            q = r / s.px
            if q < 0.6: continue
            d = ndi.gaussian_filter(s.hgt, q, mode=('nearest', s.wrap)) - s.hgt; s.ao *= 1 - np.clip(d / (r * 0.55), -0.12, 0.6) * a * k
        return s

class Piece:      # P: (rows, across, 3). closed: the last column is the first again. chart: how many dots across and down
    def __init__(s, name, P, chart, closed=True, flip=None, share=None, draw=None, w=None, extra=None, ao=1.0, out=None, stretch=True):
        s.name, s.P, s.closed, s.chart, s.share, s.draw, s.w, s.aok, s.extra = name, np.asarray(P, float), closed, chart, share, draw, w, ao, extra
        s.nv, s.nu = s.P.shape[0] - 1, s.P.shape[1] - 1; s.out = out; s.normals(flip); L = np.linalg.norm(np.diff(s.P, axis=0), axis=-1).mean(1); L = np.maximum(L, L.sum() * 0.002); s.pv = np.r_[0, np.cumsum(L)] / L.sum()      # (down the picture as it's down the cloth, however close together its rows are)
    def normals(s, flip):
        P = s.P; du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0)
        if s.closed: du[:, 0] = du[:, -1] = (P[:, 1] - P[:, -2]) / 2
        N = np.cross(dv, du); L = np.linalg.norm(N, axis=-1); bad = L < 1e-10; N = unit(N)
        for r in np.where(bad.all(1))[0]:      # (a sheet that comes to a point)
            k = r + 1 if r == 0 else r - 1; m = N[k].mean(0); N[r] = m / max(1e-9, np.linalg.norm(m))
        if flip is None: c = s.out if s.out is not None else P.mean(1, keepdims=True); flip = (N * (P - c)).sum(-1).mean() < 0
        s.flip = bool(flip); s.N = -N if s.flip else N
    def tris(s):
        a = np.arange((s.nv + 1) * (s.nu + 1)).reshape(s.nv + 1, s.nu + 1); A, B, C, D = a[:-1, :-1].ravel(), a[:-1, 1:].ravel(), a[1:, :-1].ravel(), a[1:, 1:].ravel(); t = np.concatenate([np.stack([A, C, B], 1), np.stack([B, C, D], 1)]); return t[:, ::-1] if s.flip else t

# ---------------------------------------------------------------- a hand, a foot
def handmesh(B, sd, off=0.0022, cut=0.745, sub=1):      # Jimmy's own hand, a glove's thickness bigger, and its fold
    sg = 1 if sd == 'L' else -1; X = B.P[:, 0] * sg; m = (X[B.F] > cut).all(1) & ~B.under[B.F].any(1) & (B.P[B.F][:, :, 1] > 1.3).all(1); F = B.F[m]; key, inv = np.unique(np.round(B.P * 1e5).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); g = inv[F]; g = g[(g[:, 0] != g[:, 1]) & (g[:, 1] != g[:, 2]) & (g[:, 0] != g[:, 2])]; ids, T = np.unique(g, return_inverse=True); T = T.reshape(-1, 3); P = np.zeros((len(ids), 3)); W = np.zeros((len(ids), B.W.shape[1])); first = np.full(len(key), -1); first[inv[::-1]] = np.arange(len(inv))[::-1]; P = B.P[first[ids]].copy(); W = B.W[first[ids]].copy()
    for _ in range(sub):      # (cut finer, and rounder: Loop's way)
        E = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); op = np.concatenate([T[:, 2], T[:, 0], T[:, 1]]); u, iv, ct = np.unique(E, axis=0, return_inverse=True, return_counts=True); iv = iv.ravel(); s2 = np.zeros((len(u), 3)); np.add.at(s2, iv, P[op]); inn = ct == 2; m2 = (P[u[:, 0]] + P[u[:, 1]]) / 2; mp = np.where(inn[:, None], 0.375 * (P[u[:, 0]] + P[u[:, 1]]) + 0.125 * s2, m2); mw = (W[u[:, 0]] + W[u[:, 1]]) / 2
        n = np.zeros(len(P)); sP = np.zeros_like(P); edge = np.zeros(len(P), bool); edge[u[~inn].ravel()] = True; np.add.at(n, u.ravel(), 1); np.add.at(sP, u[:, 0], P[u[:, 1]]); np.add.at(sP, u[:, 1], P[u[:, 0]]); be = 0.05; NP = P * 0.55 + 0.45 * sP / np.maximum(n, 1)[:, None]; NP[edge] = P[edge]; k = len(P); e = iv.reshape(3, -1).T + k; T = np.concatenate([np.stack([T[:, 0], e[:, 0], e[:, 2]], 1), np.stack([T[:, 1], e[:, 1], e[:, 0]], 1), np.stack([T[:, 2], e[:, 2], e[:, 1]], 1), e]); P = np.concatenate([NP, mp]); W = np.concatenate([W, mw])
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P); [np.add.at(N, T[:, k], fn) for k in range(3)]; N = unit(N); return P + N * off, N, T, W / np.maximum(W.sum(1, keepdims=True), 1e-6)

# ---------------------------------------------------------------- the shapes everything's cut from: him, smoothed, all in rings
def torso(B, ys, nu=56, top=None, y0=1.36, fit=None, off=0.0, soft=(1.6, 1.6), thetas=None, cap=0.19):      # rings up his body, then (top: how many) fanning in over the shoulders to the neck. u: 0 the middle of his back, 0.5 the middle of his chest
    q = (np.arange(nu + 1) / nu - 0.5) * 2 * np.pi if thetas is None else np.asarray(thetas); O = np.array([0, 0, -0.012]); rows = [(y, 0.0) for y in ys] + [(y0, e) for e in (top if top is not None else [])]; R = np.full((len(rows), len(q)), np.nan)
    for i, (y, e) in enumerate(rows):
        for k, a in enumerate(q): R[i, k] = B.ray('torso', O + [0, y, 0], (np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)), 0.5)
    lim = np.array([[cap / max(1e-3, abs(np.sin(a)) * np.cos(e)) for a in q] for _, e in rows]); R[R < 0.05] = np.nan; R = np.where(R > lim * 1.02, np.nan, R)
    for i in range(len(rows)):
        g = ~np.isnan(R[i]);
        if g.sum() < 4: R[i] = R[i - 1]; continue
        R[i] = np.where(g, R[i], np.minimum(lim[i], np.interp(q, q[g], R[i][g], period=2 * np.pi)))
    R = np.minimum(R, lim); R = smoothgrid(R[:, :-1], soft[0], soft[1]) if thetas is None else smoothgrid(R, soft[0], soft[1], False); R = np.concatenate([R, R[:, :1]], 1) if thetas is None else R
    P = np.zeros(R.shape + (3,))
    for i, (y, e) in enumerate(rows):
        r = R[i] + off
        if fit is not None: r = r * fit(y + 0.24 * np.sin(e), q)
        P[i] = np.stack([np.sin(q) * np.cos(e) * r, y + np.sin(e) * r, np.cos(q) * np.cos(e) * r], -1) + O
    return P
_AX = {}
def armaxis(B, sd):      # the middle of his arm, and how thick, every centimetre from the shoulder to the wrist
    if ('arm', sd) in _AX: return _AX['arm', sd]
    sg = 1 if sd == 'L' else -1; xs = np.arange(0.15, 0.785, 0.01); c = []; R = []; g = np.array([1.48, -0.035])
    for x in xs:
        o = g.copy()
        for _ in range(4): r = B.ring('arm' + sd, (x * sg, o[0], o[1]), np.array([0, 1., 0]), np.array([0, 0, 1.]), 24, 0.22, 0.004, 0.13); a = np.arange(24) / 24 * 2 * np.pi; o = o + 0.7 * np.array([(r[0] - r[12]) / 2, (r[6] - r[18]) / 2])
        c.append(o); R.append(B.ring('arm' + sd, (x * sg, o[0], o[1]), np.array([0, 1., 0]), np.array([0, 0, 1.]), 48, 0.22, 0.004, 0.13)); g = o
    c = np.array(c); 
    m = xs > 0.24; k = np.polyfit(xs[m][:6], c[m][:6], 1); c[~m] = np.stack([np.polyval(k[:, i], xs[~m]) for i in (0, 1)], 1)      # (inside the shoulder: carried straight on in)
    _AX['arm', sd] = (xs, ndi.gaussian_filter1d(c, 2.5, axis=0, mode='nearest'), np.array(R)); return _AX['arm', sd]
def sleeve(B, sd, xs, r, nu=32, own=0.0, off=0.004, sway=None):      # rings along his arm. r(x): how thick; own: how much of his own arm's shape instead. u: 0 underneath, 0.25 the front, 0.5 on top, 0.75 behind
    sg = 1 if sd == 'L' else -1; ax, c, R = armaxis(B, sd); q = np.arange(nu + 1) / nu * 2 * np.pi; P = np.zeros((len(xs), nu + 1, 3)); Rs = smoothgrid(R, 1.5, 1.6)
    for i, x in enumerate(xs):
        cy, cz = np.interp(x, ax, c[:, 0]), np.interp(x, ax, c[:, 1]); a = q + np.pi; row = np.array([np.interp(x, ax, Rs[:, j]) for j in range(48)]); mine = np.interp((a % (2 * np.pi)) / (2 * np.pi) * 48, np.arange(49), np.r_[row, row[0]]) + off; w = own(x) if callable(own) else own; rr = mix(r(x) * np.ones_like(a), mine, w)
        if sway is not None: rr = rr + sway(x, q)
        P[i] = np.stack([np.full_like(a, x * sg), cy + np.cos(a) * rr, cz - np.sin(a) * -rr * -1], -1) if False else np.stack([np.full_like(a, x * sg), cy + np.cos(a) * rr, cz + np.sin(-a) * rr], -1)
    return P
def legaxis(B, sd):
    if ('leg', sd) in _AX: return _AX['leg', sd]
    sg = 1 if sd == 'L' else -1; ys = np.arange(0.84, 0.10, -0.01); g = np.array([0.12 * sg, 0.0]); c = []; R = []; X, Z = np.array([1., 0, 0]), np.array([0, 0, 1.])
    for y in ys:
        o = g.copy()
        for _ in range(4): r = B.ring('leg' + sd, (o[0], y, o[1]), X, Z, 24, 0.25, 0.004, 0.17); o = o + 0.7 * np.array([(r[0] - r[12]) / 2, (r[6] - r[18]) / 2]); o[0] = sg * max(0.085, sg * o[0])
        c.append(o); R.append(B.ring('leg' + sd, (o[0], y, o[1]), X, Z, 48, 0.25, 0.004, 0.17)); g = o
    _AX['leg', sd] = (ys, ndi.gaussian_filter1d(np.array(c), 2.0, axis=0, mode='nearest'), np.array(R)); return _AX['leg', sd]
def trouser(B, sd, ys, r, hips, nu=36, crotch=0.79, own=0.0, off=0.004):      # one leg, and its half of the seat. u: 0 the inside seam, 0.25 the front, 0.5 the outside, 0.75 the back. hips(y, theta): how far out his hips are
    sg = 1 if sd == 'L' else -1; ax, c, R = legaxis(B, sd); ax, c, R = ax[::-1], c[::-1], smoothgrid(R[::-1], 1.6, 2.0); u = np.arange(nu + 1) / nu; q = u * 2 * np.pi + np.pi; P = np.zeros((len(ys), nu + 1, 3)); cl = np.array([np.interp(crotch, ax, c[:, 0]), np.interp(crotch, ax, c[:, 1])])
    for i, y in enumerate(ys):
        cx, cz = np.interp(y, ax, c[:, 0]), np.interp(y, ax, c[:, 1]); dx, dz = -np.cos(u * 2 * np.pi) * sg, np.sin(u * 2 * np.pi); a = np.arctan2(dz, dx) % (2 * np.pi); row = np.array([np.interp(y, ax, R[:, j]) for j in range(48)]); mine = np.interp(a / (2 * np.pi) * 48, np.arange(49), np.r_[row, row[0]]) + off; w = own(y) if callable(own) else own; rr = mix(r(y) * np.ones_like(u), mine, w); C = np.stack([cx + dx * rr, np.full_like(u, y), cz + dz * rr], -1)
        # (the seat: half of him, round the outside from front to back, and straight up the middle where the two halves meet)
        th = np.clip((u - 0.13) / 0.74, 0, 1) * np.pi; h = hips(y, th); D = np.stack([np.sin(th) * h * sg, np.full_like(u, y), np.cos(th) * h - 0.012], -1); inn = u < 0.13; k = u / 0.13; f, b = hips(y, np.zeros(1))[0] - 0.012, -hips(y, np.full(1, np.pi))[0] - 0.012; mid = mix(b, f, 0.5); D[inn] = np.stack([np.zeros(inn.sum()), np.full(inn.sum(), y), mix(mid, f, k[inn])], -1); out = u > 0.87; k2 = (u - 0.87) / 0.13; D[out] = np.stack([np.zeros(out.sum()), np.full(out.sum(), y), mix(b, mid, k2[out])], -1)
        t = sm(crotch - 0.05, crotch + 0.06, y); P[i] = mix(C, D, t)
    return P
def boot(B, sd, top=0.36, rows=30, nu=32, off=0.006, leg=None, sole=0.012):      # down his shin, round the heel and out to the toe, in one: rings that turn about a point in front of his ankle. u: 0 the back and the sole, 0.5 the front and the laces
    sg = 1 if sd == 'L' else -1; f = B.P[(B.P[:, 1] < 0.12) & (B.P[:, 0] * sg > 0) & ~B.under]; m = f[:, 2] > 0.02; toe = f[m].mean(0); heel = f[f[:, 2] < -0.13].mean(0); d = unit(np.array([toe[0] - heel[0], 0, toe[2] - heel[2]])); side = np.cross([0, 1., 0], d); tip = ((f - heel) @ d).max(); back = ((f - heel) @ d).min(); up = np.array([0, 1., 0]); ax, c, R = legaxis(B, sd); ax, c = ax[::-1], c[::-1]; t = B.tree(~B.under[B.F].any(1) & (B.P[B.F].mean(1)[:, 1] < 0.6) & (B.P[B.F].mean(1)[:, 0] * sg > 0)); B.trees['boot'] = t
    ank = heel + d * (-0.0); q = np.arange(nu + 1) / nu * 2 * np.pi + np.pi; P = []; hingeY, hingeF = 0.150, 0.135; yt = 0.165      # (the hinge: up the front of the ankle)
    H = heel * [1, 0, 1] + d * hingeF + up * hingeY; leg0 = [y for y in np.linspace(top, yt, max(3, int(rows * 0.34)))]
    for y in leg0:
        o = np.array([np.interp(y, ax, c[:, 0]), y, np.interp(y, ax, c[:, 1])]); r = B.ring('boot', o, d, side, 48, 0.2, 0.004, 0.16); r = smoothgrid(r[None], 2.0, 0)[0]; rr = np.interp((q % (2 * np.pi)) / (2 * np.pi) * 48, np.arange(49), np.r_[r, r[0]]) + (leg(y) if leg else off); P.append(o + d * (np.cos(q) * rr)[:, None] + side * (np.sin(q) * rr)[:, None])
    n1 = int(rows * 0.4); o0 = np.array([np.interp(yt, ax, c[:, 0]), yt, np.interp(yt, ax, c[:, 1])])
    for i in range(1, n1 + 1):      # (round the heel)
        e = i / n1 * np.pi / 2; a = d * np.cos(e) + up * np.sin(e); o1 = heel * [1, 0, 1] + d * (hingeF - 0.0) + up * 0.05; o = mix(mix(o0, heel * [1, 0, 1] + d * 0.045 + up * 0.075, sm(0, 0.55, i / n1)), o1, sm(0.45, 1, i / n1)); o = o - d * ((o - H) @ (-d * np.sin(e) + up * np.cos(e))) * -np.sin(e) * 0; r = B.ring('boot', o, a, side, 48, 0.3, 0.004, 0.2); r = smoothgrid(r[None], 1.6, 0)[0]; rr = np.interp((q % (2 * np.pi)) / (2 * np.pi) * 48, np.arange(49), np.r_[r, r[0]]) + off; P.append(o + a * (np.cos(q) * rr)[:, None] + side * (np.sin(q) * rr)[:, None])
    n2 = rows - len(P); f0 = hingeF; f1 = tip + off * 0.8
    for i in range(1, n2 + 1):
        k = i / n2; s2 = mix(f0, f1, 1 - (1 - k) ** 1.7); o = heel * [1, 0, 1] + d * min(s2, tip - 0.004) + up * mix(0.05, 0.026, k); r = B.ring('boot', o, up, side, 48, 0.2, 0.003, 0.12); r = smoothgrid(r[None], 1.6, 0)[0]; rr = np.interp((q % (2 * np.pi)) / (2 * np.pi) * 48, np.arange(49), np.r_[r, r[0]]) + off
        z = np.clip((s2 - (tip - 0.022)) / (0.022 + off * 0.8), 0, 1); rr = rr * max(0.02, np.sqrt(1 - z * z))      # (round at the toe)
        o = heel * [1, 0, 1] + d * s2 + up * o[1]; P.append(o + up * (np.cos(q) * rr)[:, None] + side * (np.sin(q) * rr)[:, None])
    P = np.array(P); P = np.concatenate([ndi.gaussian_filter1d(P[:, :-1], 0.8, axis=0, mode='nearest'), ndi.gaussian_filter1d(P[:, :1], 0.8, axis=0, mode='nearest')], 1); P[..., 1] = np.maximum(P[..., 1], 0.0 if sole is None else -sole * 0.35); return P if sole is None else soled(P, heel, d, side, tip, back)
def soled(P, heel, d, side, tip, back, top=0.036, lip=0.0042):      # a proper sole: his own model stands with its heels off the floor and its shoes rounded underneath. Flat from the heel to the toe instead, an upright edge all round it that stands out a little, and the toe not so pointed
    y = P[..., 1]; s = (P - heel) @ d; low = y < 0.06; at = np.linspace(back, tip, 40); m = np.array([y[low & (np.abs(s - a) < 0.012)].min() if (low & (np.abs(s - a) < 0.012)).any() else 0.03 for a in at]); m = np.minimum(ndi.gaussian_filter1d(m, 1.2, mode='nearest'), 0.026); mm = np.interp(s, at, m); t = np.clip((y - mm) / (top - mm), 0, 1); y2 = np.where(y < top, -0.003 + (top + 0.003) * t ** 1.7, y)
    w = sm(0.034, 0.020, y2) * (y < top); c = (P - heel) @ side; mid = np.interp(s, at, ndi.gaussian_filter1d(np.array([(lambda q: (q.max() + q.min()) / 2 if q.size else 0.0)(c[low & (np.abs(s - a) < 0.014)]) for a in at]), 2, mode='nearest')); k = np.clip((c - mid) / 0.03, -1, 1); Q = P.copy(); Q[..., 1] = y2
    Q = Q + side * (k * lip * w)[..., None] + d * ((sm(tip - 0.035, tip, s) - sm(back + 0.03, back, s)) * lip * w)[..., None]; E = 0.0225
    for r in Q:      # (a point of every ring right on the sole's edge, so the line round it's straight)
        for j in range(1, len(r) - 2):
            a, b = r[j, 1] - E, r[j + 1, 1] - E
            if a * b < 0: f = a / (a - b); r[j if f < 0.5 else j + 1] = r[j] * (1 - f) + r[j + 1] * f
    return Q
def tube(path, r, nu=14, up=None, close=False, squash=None, twist=0.0):      # a pipe along a line; r a number or one for each point; squash: (wide, thick) for each
    p = np.asarray(path, float); n = len(p); t = np.gradient(p, axis=0)
    if close: t = (np.roll(p, -1, 0) - np.roll(p, 1, 0))
    t = unit(t); u = np.asarray(up if up is not None else [0, 1., 0], float); u = np.broadcast_to(u, p.shape); a = unit(np.cross(t, u)); b = np.cross(a, t); r = np.broadcast_to(np.asarray(r, float), (n,)); q = np.arange(nu + 1) / nu * 2 * np.pi; sq = np.ones((n, 2)) if squash is None else np.broadcast_to(np.asarray(squash, float), (n, 2)); P = p[:, None] + a[:, None] * (np.cos(q)[None] * (r * sq[:, 0])[:, None])[..., None] + b[:, None] * (np.sin(q)[None] * (r * sq[:, 1])[:, None])[..., None]; return np.concatenate([P, P[:1]]) if close else P
def sweep(path, prof, out, up):      # a flat shape (prof: (along up, along out) metres) carried along a line
    p = np.asarray(path, float); o = np.asarray(out, float); u = np.asarray(up, float); pr = np.asarray(prof, float); return p[:, None] + u[:, None] * pr[None, :, 0:1] + o[:, None] * pr[None, :, 1:2]
def lathe(at, axis, prof, nu=20, a=None):      # turned: prof (how far along, how thick)
    ax = unit(np.asarray(axis, float)); a = unit(np.cross(ax, [0, 1, 0.013]) if a is None else np.asarray(a, float)); b = np.cross(ax, a); q = np.arange(nu + 1) / nu * 2 * np.pi; pr = np.asarray(prof, float); return np.asarray(at, float) + ax * pr[:, None, 0:1] + (a * np.cos(q)[None, :, None] + b * np.sin(q)[None, :, None]) * pr[:, None, 1:2]

# ---------------------------------------------------------------- your own hand in the glove (assets/hands/left.glb: the right one's its mirror, picture and all), drawn on the picture its own way round
FINGERS = {'thumb': ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'], 'index': ['index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'], 'middle': ['middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'], 'ring': ['ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'], 'pinky': ['pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip']}
class HandArt(Art):      # (in the hand model's own space: fingers to -z, the back of the hand to -x, the thumb up at +y)
    def __init__(s, n):
        d = np.load(WORK + 'hand_left.npz'); J = json.load(open(WORK + 'hand_joints.json')); v, uv, lv = d['v'], d['uv'], d['lv']; s.J = {k: np.array(p) for k, p in J.items()}; s.w = s.h = n; X = np.full((n, n, 3), np.nan); T = lv.reshape(-1, 3); U = np.stack([uv[:, 0], 1 - uv[:, 1]], 1).reshape(-1, 3, 2) * n - 0.5; fn = np.cross(v[T[:, 1]] - v[T[:, 0]], v[T[:, 2]] - v[T[:, 0]]); N = np.zeros_like(v); [np.add.at(N, T[:, k], fn) for k in range(3)]; N = unit(N); NN = np.full((n, n, 3), np.nan)
        for t, q in zip(T, U):
            x0, y0 = np.maximum(np.floor(q.min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(q.max(0)).astype(int) + 1, n)
            if x1 <= x0 or y1 <= y0: continue
            gx, gy = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); a, b, c = q; D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(D) < 1e-9: continue
            l0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / D; l1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / D; l2 = 1 - l0 - l1; m = (l0 > -0.02) & (l1 > -0.02) & (l2 > -0.02); L = np.stack([l0, l1, l2], -1)[m]; X[gy[m], gx[m]] = L @ v[t]; NN[gy[m], gx[m]] = L @ N[t]
        s.mask = ~np.isnan(X[..., 0]); i = ndi.distance_transform_edt(~s.mask, return_distances=False, return_indices=True); s.X = X[tuple(i)]; s.NN = unit(NN[tuple(i)]); g = np.linalg.norm(np.gradient(s.X, axis=1), axis=-1); g2 = np.linalg.norm(np.gradient(s.X, axis=0), axis=-1); ok = ndi.binary_erosion(s.mask, iterations=2); s.res = float(np.median(g[ok])); s.du = np.full((n, n), s.res); s.dv = np.full((n, n), float(np.median(g2[ok])))
        s.V, s.U = np.meshgrid((np.arange(n) + 0.5) / n, (np.arange(n) + 0.5) / n, indexing='ij'); s.wide = s.res * n; s.long = float(s.dv[0, 0]) * n; s.S = s.U * s.wide; s.T = s.V * s.long; s.col = np.ones((n, n, 3)) * 0.5; s.hgt = np.zeros((n, n)); s.shine = s.hgt.copy(); s.metal = s.hgt.copy(); s.glow = s.hgt.copy(); s.ao = np.ones((n, n)); s.wrap = 'nearest'
        # (which finger, how far down it, and how far round: 0 the back of it, + towards the thumb)
        best = np.full((n, n), 9.0); s.fid = np.zeros((n, n), int) - 1; s.ft = np.zeros((n, n)); s.fr = np.zeros((n, n)); s.fa = np.zeros((n, n)); back = np.array([-1., 0, 0])
        for k, (f, ch) in enumerate(FINGERS.items()):
            p = [s.J[c] for c in ch][0 if f == 'thumb' else 1:]; at = 0.0
            for a, b in zip(p[:-1], p[1:]):
                L = np.linalg.norm(b - a); d2 = (b - a) / L; r = s.X - a; t = r @ d2; c = np.clip(t, -0.004 if at == 0 else 0, L + (0.02 if b is p[-1] else 0)); e = r - c[..., None] * d2; dist = np.linalg.norm(e, axis=-1); m = dist < best; bk = back if f != 'thumb' else unit(np.array([-0.55, 0.75, 0.3])); bk = unit(bk - d2 * (bk @ d2)); sd2 = np.cross(d2, bk); best = np.where(m, dist, best); s.fid = np.where(m, k, s.fid); s.ft = np.where(m, at + c, s.ft); s.fr = np.where(m, dist, s.fr); s.fa = np.where(m, np.arctan2(e @ sd2, e @ bk), s.fa); at += L
        k1, k5, w0 = s.J['index-finger-phalanx-proximal'], s.J['pinky-finger-phalanx-proximal'], s.J['wrist']; mid = s.J['middle-finger-phalanx-proximal']; s.along = (s.X - w0) @ unit(mid - w0); s.across = (s.X - w0) @ unit(k1 - k5); s.isback = s.NN[..., 0] < 0; s.knuck = np.linalg.norm(mid - w0)
    def near3(s, p): return np.linalg.norm(s.X - np.asarray(p), axis=-1)

class Suit:
    def __init__(s, B, id): s.B, s.id, s.pieces, s.meshes, s.order = B, id, [], [], []; s.dir = WORK + 'out/' + id + '/'; os.makedirs(s.dir, exist_ok=True); s.meta = {}
    def add(s, name, P, chart, **k): p = Piece(name, P, chart, **k); s.pieces.append(p); return p
    def finish(s, size=2048, gutter=6, ao_far=0.22, ao_k=0.6):
        B = s.B; verts, tris, at = [], [], 0; nrm = []
        for p in s.pieces: p.at = at; V = p.P.reshape(-1, 3); verts.append(V); nrm.append(p.N.reshape(-1, 3)); tris.append(p.tris() + at); at += len(V)
        for m in s.meshes: m['at'] = at; verts.append(m['P']); nrm.append(m['N']); tris.append(m['T'] + at); at += len(m['P'])
        V, N, T = np.concatenate(verts), np.concatenate(nrm), np.concatenate(tris)
        # ---- the soft dark: how much of the room each point can see past the rest of him
        solid = BVHTree.FromPolygons(V.tolist() + B.P.tolist(), np.concatenate([T, B.headF + len(V)]).tolist()); k = 40; i = np.arange(k) + 0.5; ph = np.pi * (1 + 5 ** 0.5) * i; z = 1 - i / k; dirs = np.stack([np.sqrt(1 - z * z) * np.cos(ph), np.sqrt(1 - z * z) * np.sin(ph), z], 1); ao = np.ones(len(V))
        for a in range(len(V)):
            n = N[a]; t = unit(np.cross(n, [0.31, 0.77, 0.55])); b = np.cross(n, t); D = dirs @ np.stack([t, b, n]); o = Vector(V[a] + n * 0.004); c = 0.0
            for d, w in zip(D, z):
                h = solid.ray_cast(o, Vector(d), ao_far)
                if h[0] is not None: c += w * (1 - h[3] / ao_far) ** 0.5
            ao[a] = 1 - c / z.sum()
        s.ao = ao
        # ---- the bones
        W = np.zeros((len(V), len(B.names)), np.float32)
        for p in s.pieces:
            sl = slice(p.at, p.at + p.P.shape[0] * p.P.shape[1]); q = p.P.reshape(-1, 3)
            if p.w is not None and not callable(p.w): W[sl] = p.w; continue
            w = B.weights(q).reshape(p.nv + 1, p.nu + 1, -1)
            if p.closed: w = np.concatenate([ndi.gaussian_filter1d(ndi.gaussian_filter1d(w[:, :-1], 1.2, axis=1, mode='wrap'), 1.2, axis=0, mode='nearest')] * 1 + [np.zeros_like(w[:, :1])], 1); w[:, -1] = w[:, 0]
            else: w = ndi.gaussian_filter1d(ndi.gaussian_filter1d(w, 1.2, axis=1, mode='nearest'), 1.2, axis=0, mode='nearest')
            if callable(p.w): w = p.w(p, w)
            W[sl] = w.reshape(-1, w.shape[-1])
        for m in s.meshes: W[m['at']:m['at'] + len(m['P'])] = m['W']
        o = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-6); q = np.round(w4 * 255).astype(int); q[:, 0] += 255 - q.sum(1)
        # ---- the pictures, each drawn once (his right sleeve is his left one's, the other way round), then packed on one page
        arts = {}; import rectpack; own = [p for p in s.pieces if not p.share]; fixed = [(m['name'], m['art'].w, m['art'].h) for m in s.meshes if 'art' in m] + [(n, a.w, a.h) for n, a in s.extra.items()]
        def fit(k):      # (as big as will go on the page)
            R = rectpack.newPacker(rotation=False); [R.add_rect(int(w * k2) + gutter * 2, int(h * k2) + gutter * 2, n) for n, w, h, k2 in [(p.name, *p.chart, k) for p in own] + [(*f, 1) for f in fixed]]; R.add_bin(size, size); R.pack(); return {r[5]: (r[1] + gutter, r[2] + gutter) for r in R.rect_list()}
        for k in np.arange(1.2, 0.5, -0.02):
            at2 = fit(k)
            if len(at2) == len(own) + len(fixed): break
        print(s.id, 'pictures at', round(k, 2)); [setattr(p, 'chart', (int(p.chart[0] * k), int(p.chart[1] * k))) for p in own]
        for p in s.pieces:
            if p.share: continue
            a = Art(p.P, *p.chart, closed=p.closed, pv=p.pv); p.draw(a); a.cavity(); mates = [p] + [x for x in s.pieces if x.share == p.name and x.P.shape == p.P.shape and x.name not in s.apart]; g = np.mean([ao[x.at:x.at + (x.nv + 1) * (x.nu + 1)].reshape(x.nv + 1, x.nu + 1) for x in mates], 0); y, x = np.interp(a.V, p.pv, np.arange(p.nv + 1)), a.U * p.nu; a.ao *= mix(1, ndi.map_coordinates(g, [y, x], order=1, mode='nearest'), ao_k * p.aok); a.pv = p.pv; arts[p.name] = a
        for m in s.meshes: 
            if 'art' in m: arts[m['name']] = m['art']; m['art'].cavity()
        for n, a in s.extra.items() if hasattr(s, 'extra') else []: a.cavity(); arts[n] = a
        names = list(arts); assert set(names) == set(at2)
        C = np.ones((size, size, 4)); C[..., :3] = 0.3; M = np.zeros((size, size, 3)); M[..., :2] = 0.5; got = np.zeros((size, size), bool)
        for n, a in arts.items():
            x, y = at2[n]; hy, hx = np.gradient(a.hgt); wr = a.wrap == 'wrap'
            if wr: hx[:, 0] = (a.hgt[:, 1] - a.hgt[:, -1]) / 2; hx[:, -1] = (a.hgt[:, 0] - a.hgt[:, -2]) / 2
            nx, ny = -hx / a.du, -hy / a.dv; l = np.sqrt(nx * nx + ny * ny + 1); k2 = np.minimum(1, 0.94 / np.maximum(1e-6, np.hypot(nx, ny) / l)); nn = np.stack([nx / l * k2, ny / l * k2], -1); sh = np.where(a.metal > 0.5, 0.55 + 0.45 * np.clip(a.shine, 0, 1), 0.45 * np.clip(a.shine, 0, 1)); im = np.concatenate([np.clip(a.col * a.ao[..., None], 0, 1), 1 - 0.75 * np.clip(a.glow, 0, 1)[..., None]], -1); im2 = np.concatenate([nn * 0.5 + 0.5, sh[..., None]], -1); g = gutter; md = 'wrap' if wr else 'edge'
            pad = lambda q2: np.pad(np.pad(q2, ((0, 0), (g, g), (0, 0)), mode=md), ((g, g), (0, 0), (0, 0)), mode='edge'); C[y - g:y + a.h + g, x - g:x + a.w + g] = pad(im); M[y - g:y + a.h + g, x - g:x + a.w + g] = pad(im2)
        uv = np.zeros((len(V), 2))
        for p in s.pieces: a = arts[p.share or p.name]; x, y = at2[p.share or p.name]; vv, uu = np.meshgrid(arts[p.share or p.name].pv if p.share else p.pv, np.linspace(0, 1, p.nu + 1), indexing='ij'); uv[p.at:p.at + uu.size] = np.stack([(x + uu.ravel() * a.w) / size, (y + vv.ravel() * a.h) / size], 1)
        for m in s.meshes: n = m.get('share') or m['name']; a = arts[n]; x, y = at2[n]; uv[m['at']:m['at'] + len(m['P'])] = (m['uv'] * [a.w, a.h] + [x, y]) / size
        s.meta['charts'] = {n: [at2[n][0] / size, at2[n][1] / size, arts[n].w / size, arts[n].h / size] for n in names}
        E = np.zeros((len(V), 4))
        for p in s.pieces:
            if p.extra is not None: E[p.at:p.at + (p.nv + 1) * (p.nu + 1)] = p.extra.reshape(-1, 4)
        s.meta['parts'] = {p.name: [p.at, (p.nv + 1) * (p.nu + 1)] for p in s.pieces}; s.meta['size'] = size; from PIL import Image
        Image.fromarray(np.round(C * 255).astype(np.uint8), 'RGBA').save(s.dir + 'c.png'); Image.fromarray(np.round(M * 255).astype(np.uint8), 'RGB').save(s.dir + 'n.png')
        sep = getattr(s, 'apart', set()); ap = np.concatenate([np.full(len(p.tris()), p.name in sep) for p in s.pieces] + [np.full(len(m['T']), False) for m in s.meshes]); T = np.concatenate([T[~ap], T[ap]]); s.meta['cut'] = int((~ap).sum() * 3)
        np.savez(s.dir + 'geo.npz', P=V, N=N, T=T, uv=uv, si=np.take_along_axis(o, np.arange(4)[None], 1), sw=q, E=E); json.dump(s.meta, open(s.dir + 'meta.json', 'w')); print(s.id, 'points', len(V), 'triangles', len(T)); return s

# ---------------------------------------------------------------- bits more than one suit wants
def openfront(P, gap, nu, turn=0.010, y0=1.36):      # a coat's body from a whole ring one: open down the front, each row by its own angle (gap), its edges turned in. u: 0 one front edge, 0.5 the back, 1 the other (his left)
    n = P.shape[1] - 1; O = np.array([0, 0, -0.012]); out = []
    for i, row in enumerate(P):
        g = gap[i]; q = np.linspace(g, 2 * np.pi - g, nu - 1); s = ((-q + np.pi) % (2 * np.pi)) / (2 * np.pi); s = ((q + np.pi) / (2 * np.pi)) % 1; pts = np.stack([np.interp(s, np.arange(n + 1) / n, row[:, k]) for k in range(3)], -1); c = O + [0, pts[:, 1].mean(), 0]
        inn = lambda p: p - unit((p - c) * [1, 0, 1]) * turn; out.append(np.concatenate([inn(pts[:1]), pts, inn(pts[-1:])]))
    return np.array(out)
def hem(P, turn=0.010, rows=1, end=True, down=0.0, c=None):      # its bottom edge (or top: end=False) turned under
    q = P if end else P[::-1]; e = q[-1]; c = e.mean(0) if c is None else np.asarray(c); d = unit(e - c); g = unit(e - q[-3]); add = [e - d * turn * 0.5 + g * turn * 0.25] + [e - d * turn - g * turn * (0.4 + 1.6 * k) for k in range(rows)]; q = np.concatenate([q, np.array(add)]); return q if end else q[::-1]
def stamp(a, png, u, v, wide, high=None, raised=0.0012, ring=None, glow=0.0, flip=False, upside=False):      # a sewn-on badge: the drawing at (u, v), so many metres across
    from PIL import Image
    im = Image.open(WORK + png).convert('RGBA'); high = high or wide * im.size[1] / im.size[0]; k = max(1, im.size[0] / max(8, wide / a.px) / 1.3); im = np.asarray(im.resize((max(8, round(im.size[0] / k)), max(8, round(im.size[1] / k))), Image.LANCZOS)).astype(float) / 255; h, w = im.shape[:2]; lw, ll = a.here(u, v); j = int(np.clip(u * a.w, 0, a.w - 1)); i = int(np.clip(v * a.h, 3, a.h - 4)); upside = (a.X[i + 3, j, 1] > a.X[i - 3, j, 1]) != upside; X = (a.U - u) * lw / wide * (-1 if flip else 1) + 0.5; Y = (a.V - v) * ll / high * (-1 if upside else 1) + 0.5; m = (X > 0) & (X < 1) & (Y > 0) & (Y < 1); s = [ndi.map_coordinates(im[..., k2] * (im[..., 3] if k2 < 3 else 1), [Y * h - 0.5, X * w - 0.5], order=1, mode='nearest') * m for k2 in range(4)]; al = s[3]; c = np.stack(s[:3], -1) / np.maximum(al, 1e-3)[..., None]; ex = np.maximum(0, ndi.distance_transform_edt(al < 0.5)) * a.px; a.lit(0.5, np.exp(-(ex / 0.003) ** 2) * (al < 0.5) * 0.8); a.paint(np.clip(c, 0, 1), al); a.hgt = mix(a.hgt, float(np.median(a.hgt)) + raised, sm(0.2, 0.9, al)); th = np.sin((X * wide + Y * high * 0.35) / max(0.0011, a.px * 2) * np.pi * 2); a.lit(1 + 0.05 * th, al); a.gloss(0.2, al); a.glow = np.maximum(a.glow * (1 - al), al * glow); return al
def body_w(B, *names): return B.bone(*names)
def strips(n, t0, t1): return np.linspace(t0, t1, n)
def cloth(chain, long, wide, rows, cols, taper=None):      # a scarf's end, a coat tail: nothing but where each point is on it (chain, how far along 0-1, how far across -1 to 1): the game moves it. (P: only for measuring its picture by)
    t = np.linspace(0, 1, rows + 1); x = np.linspace(-1, 1, cols + 1); T, X = np.meshgrid(t, x, indexing='ij'); w = wide / 2 * (np.ones_like(T) if taper is None else taper(T)); P = np.stack([X * w, 0.9 - T * long, np.full_like(T, -0.4)], -1); return P, np.stack([np.full_like(T, chain + 1), T, X, w], -1)
def flat_hand(art, X, back=True): return art
def gloves(S, B, paint, off=0.0022, cut=0.745, chart=(300, 200), sub=1):      # his own hands in gloves: the back and the palm each laid flat
    P, N, T, W = handmesh(B, 'L', off, cut, sub); lo, hi = P.min(0) - 0.004, P.max(0) + 0.004; w, h = chart; gx, gz = np.meshgrid(np.linspace(lo[0], hi[0], 9), np.linspace(lo[2], hi[2], 9)); g = np.stack([gx, np.full_like(gx, 1.5), gz], -1); a = Art(np.concatenate([g, g + [0, 0, hi[2] - lo[2]]])[[0, -1]] if False else g, w, h, closed=False); A2 = Art(g, w, h, closed=False); paint(a, True); paint(A2, False)
    J = Art(g, w, h * 2, closed=False); J.res = a.res; J.du = np.concatenate([a.du, A2.du]); J.dv = np.concatenate([a.dv, A2.dv])
    for k in ('col', 'hgt', 'shine', 'metal', 'glow', 'ao'): setattr(J, k, np.concatenate([getattr(a, k), getattr(A2, k)]))
    for sd in 'LR':
        P, N, T, W = handmesh(B, sd, off, cut, sub); sg = 1 if sd == 'L' else -1; lo2, hi2 = P.min(0) - 0.004, P.max(0) + 0.004; fb = N[T].mean(1)[:, 1] > 0; ids = np.concatenate([T[fb], T[~fb] + len(P)]); u, inv = np.unique(ids, return_inverse=True); src = u % len(P); bk = u < len(P); X = P[src]; f = (X[:, 0] - lo2[0]) / (hi2[0] - lo2[0]); f = f if sg > 0 else 1 - f; v = (X[:, 2] - lo2[2]) / (hi2[2] - lo2[2]); uv = np.stack([np.clip(f, 0.005, 0.995), np.clip(v, 0.01, 0.99) * 0.5 + np.where(bk, 0, 0.5)], 1); m = dict(name='glove', P=X, N=N[src], T=inv.reshape(-1, 3), W=W[src], uv=uv)
        if sd == 'L': m['art'] = J
        else: m['name'] = 'gloveR'; m['share'] = 'glove'
        S.meshes.append(m)
def foresleeve(S, name, P, draw, chart):      # the sleeve you see from inside your own eyes: made round the hand model's wrist (its own space), not on him
    p = Piece(name, P, chart, draw=draw, w=S.B.bone('lArmL')); a = Art(P, *chart); draw(a); a.lit(1.0); return p, a
def _sleeve(s, L):      # (kept apart from what he wears: only your own hands have it)
    for n, P, chart, draw, *k in L: s.add(n, P, chart, draw=None if isinstance(draw, str) else draw, share=draw if isinstance(draw, str) else None, w=s.B.bone('lArmL'), ao=0.0, extra=k[0] if k else None, out=k[1] if len(k) > 1 else None); s.apart = getattr(s, 'apart', set()) | {n}
Suit.sleeve = _sleeve
_i = Suit.__init__
def _init(s, B, id): _i(s, B, id); s.extra = {}; s.apart = set()
Suit.__init__ = _init

# ---------------------------------------------------------------- what more than one of them wears
def hipR(y, th): f, b, s = np.interp(y, [0.78, 0.86, 0.95, 1.05], [0.140, 0.148, 0.156, 0.158]), np.interp(y, [0.78, 0.86, 0.95, 1.05], [0.150, 0.150, 0.130, 0.120]), np.interp(y, [0.78, 0.86, 0.95, 1.05], [0.203, 0.196, 0.182, 0.172]); return 1 / np.sqrt((np.sin(th) / s) ** 2 + (np.cos(th) / np.where(np.cos(th) > 0, f, b)) ** 2)
def legR(y): return np.interp(y, [0.28, 0.36, 0.44, 0.50, 0.536, 0.60, 0.70, 0.79, 0.86], [0.050, 0.058, 0.062, 0.061, 0.063, 0.071, 0.081, 0.089, 0.092])
def tights(S, B, draw, chart=(560, 820), low=0.30, r=legR, own=lambda y: float(1 - sm(0.50, 0.60, y))):
    ys = np.r_[np.linspace(1.03, 0.80, 11), np.linspace(0.775, low, 24)]
    for sd in 'LR': S.add('leg' + sd, trouser(B, sd, ys, r, hipR, own=own, off=0.004), chart, share=None if sd == 'L' else 'legL', draw=draw)
def beltband(S, B, draw, hw=lambda q: 0.034 + 0 * q, off=0.012, chart=(1200, 110), y0=1.002, nu=64, hull=None, name='belt'):      # round his waist, outside whatever's tucked into it. Gives how far out its front is
    u = np.linspace(0, 1, nu + 1); q = (u - 0.5) * 2 * np.pi; h = hw(q) * np.ones_like(q); P = []; mid = np.maximum(hipR(y0, np.abs(q)), 0 if hull is None else hull(q)) + off
    for t, o in ((-0.80, -0.008), (-0.97, 0.000), (-1.0, 0.0045), (-0.9, 0.007), (-0.45, 0.0075), (0.0, 0.0075), (0.45, 0.0075), (0.9, 0.007), (1.0, 0.0045), (0.97, 0.000), (0.80, -0.008)): r = mid + o; P.append(np.stack([np.sin(q) * r, y0 - t * h, np.cos(q) * r - 0.012], -1))
    S.add(name, np.array(P), chart, draw=draw, w=waistw(B)); return float(mid[nu // 2] + 0.0075 - 0.012)
def waistw(B): return B.bone('pelvis') * 0.75 + B.bone('spine1') * 0.25
def ringhull(P, y, q):      # how far out a ring of him is at a height (P: a torso's rows)
    ys = P[:, :, 1].mean(1); r = np.hypot(P[..., 0], P[..., 2] + 0.012); a = np.linspace(-np.pi, np.pi, P.shape[1]); i = int(np.argmin(np.abs(ys - y))); return np.interp(q, a, r[i])
def fpring(J, al, rr, nu=32, flat=0.9, wob=None):      # rings round the hand model's own wrist, back along the arm: your own sleeve
    wr = J['wrist']; d = unit(wr - J['middle-finger-phalanx-proximal']); up = unit(np.array([-1., 0, 0]) - d * (np.array([-1., 0, 0]) @ d)); sd = np.cross(d, up); q = np.arange(nu + 1) / nu * 2 * np.pi; al = np.asarray(al, float); r = np.asarray(rr, float)[:, None] * np.ones(nu + 1)
    if wob is not None: r = r + wob(al[:, None], q[None])
    return wr + d * al[:, None, None] + (up * (np.cos(q) * flat)[:, None] + sd * np.sin(q)[:, None])[None] * r[..., None]
def folds(k=1.0): return lambda al, q: k * (np.sin(al * 175 + 1.3 * np.sin(q * 2)) * 0.0026 * np.exp(-((al - 0.105) / 0.05) ** 2) + np.sin(al * 120 + 1.5 * np.sin(q + 1)) * 0.0022 * sm(0.13, 0.2, al))
def armr(k=1.0, bump=0.0): return lambda x: np.interp(x, [0.14, 0.20, 0.28, 0.36, 0.44, 0.51, 0.58, 0.65, 0.70, 0.76], [0.098, 0.084, 0.071, 0.063, 0.058, 0.056, 0.053, 0.047, 0.042, 0.039]) * k + bump
def armfolds(k=1.0):
    def sway(x, q): e = np.exp(-((x - 0.505) / 0.055) ** 2); return k * (np.sin(x * 210 + 1.1 * np.sin(q * 2 + 0.7)) * (0.45 + 0.55 * np.cos(q - 1.4)) * 0.0040 * e + np.sin(x * 95 + 1.6 * np.sin(q + 2.0)) * 0.0030 * np.exp(-((x - 0.33) / 0.10) ** 2) * (0.5 + 0.5 * np.cos(q + 0.4)) + np.sin(x * 160 + 1.3 * np.sin(q * 2)) * 0.0024 * np.exp(-((x - 0.655) / 0.045) ** 2))
    return sway
def creases(a, where, k=1.0, seed=31, stretch=(30, 4)): sh = a.col.shape[:2]; n = noise(sh, (sh[0] / stretch[0], sh[1] / stretch[1]), seed); a.bump(0.0022 * n * where * k); a.lit(1 + 0.12 * n * where * k); return n
def seams(a, dart=True, thread='#cccccc', hand=True):      # a glove's: down the sides of the fingers, creases at the joints, three darts on the back
    J = a.J; side = np.minimum(np.abs(a.fa - np.pi / 2), np.abs(a.fa + np.pi / 2)) * np.maximum(a.fr, 0.004); on = ((a.ft > 0.006) & (a.fid >= 0) & (a.ft < 0.09)).astype(float) * np.where(a.fid == 0, sm(0.05, 0.056, a.ft), 1); g = np.exp(-(side / 0.0011) ** 2) * on; a.bump(-0.0009 * g); a.lit(0.5, g * 0.8); q = np.minimum(np.abs(a.fa - np.pi / 2 + 0.42), np.abs(a.fa + np.pi / 2 - 0.42)) * np.maximum(a.fr, 0.004); a.stitch(q + (on < 0.5) * 9, a.ft, thread, 0.0, long=0.0030, gap=0.0014, thick=0.0006)
    for f, pts in enumerate((None, (0.0448, 0.0692), (0.0487, 0.0762), (0.0432, 0.0689), (0.0352, 0.0542))):
        if pts is None: continue
        for t0 in (0.0,) + pts: m = (a.fid == f); k = np.exp(-((a.ft - t0) / 0.0055) ** 2) * m; c = np.sin((a.ft - t0) / 0.0021 * np.pi) * k; a.bump(0.0004 * c); a.lit(1 + 0.12 * c)
    back = a.isback.astype(float); wr = J['wrist']; kn = [J[n + '-finger-phalanx-proximal'] for n in ('index', 'middle', 'ring', 'pinky')]
    for i in range(3 if dart else 0):
        p0 = (kn[i] + kn[i + 1]) / 2; p1 = mix(p0, wr, 0.52); d2 = p1 - p0; L = np.linalg.norm(d2); d2 = d2 / L; r = a.X - p0; t = np.clip(r @ d2, 0.004, L); e = r - t[..., None] * d2; e[..., 0] = 0; d = np.linalg.norm(e, axis=-1); w = 0.0022 * (1 - t / L) + 0.0012; m = (1 - sm(w * 0.9, w * 1.25, d)) * back; a.lit(0.6, np.exp(-((d - w) / 0.0022) ** 2) * back * 0.7); a.bump(0.0012 * m); a.lit(1.1, m); a.stitch(d + (back < 0.5) * 9, t, thread, 0.0045, long=0.0032, gap=0.0014, thick=0.0006)
    return back
def handstamp(a, png, wide, back, at=0.45, white=None, glow=0.0, turn=0.0):      # a drawing on the back of the hand, or in the palm: across the hand and along it, in metres
    from PIL import Image
    J = a.J; k = J['middle-finger-phalanx-proximal']; c = mix(k, J['wrist'], at); d = unit(k - J['wrist']); e = np.array([0, 1., 0]); e = unit(e - d * (e @ d)); r = a.X - c; X, Y = r @ e, r @ d; X, Y = X * np.cos(turn) - Y * np.sin(turn), X * np.sin(turn) + Y * np.cos(turn); side = (a.isback if back else ~a.isback) & (np.hypot(X, Y) < wide * 0.6); im = np.asarray(Image.open(WORK + png).convert('RGBA').resize((256, 256), Image.LANCZOS)).astype(float) / 255; x, y = (X / wide * (-1 if back else 1) + 0.5) * 256, (0.5 - Y / wide) * 256; s = [ndi.map_coordinates(im[..., j] * (im[..., 3] if j < 3 else 1), [y, x], order=1, mode='constant') * side for j in range(4)]; al = s[3]; a.paint(np.clip(np.stack(s[:3], -1) / np.maximum(al, 1e-3)[..., None], 0, 1) if white is None else white, al); a.bump(0.0006 * al); a.glow = np.maximum(a.glow, al * glow); return al
