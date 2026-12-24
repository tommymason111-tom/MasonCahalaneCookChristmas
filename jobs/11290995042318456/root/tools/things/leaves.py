# LEAVES: the plants out of doors. A plant's thousands of leaves can't each have their own bit of picture, so they all share ONE sheet of leaves (modelled
# and baked here like everything else, once: out/<sheet>_c.png and _n.png), and a plant is only its shape: a dark leafy heart with folded leaves standing
# off it, two triangles each, real gaps between them, darker inside and fresher at the tips.
#   python leaves.py sheet               bakes the sheet (512 x 512)
#   from leaves import *                 then P = Plant(); P.leaf(...) ...; P.save('sb-hedge')   (see plants_out.py). No Blender: it takes no time
# Here (as in the game): METRES, y up, the front to +z. A plant's bottom is at y = 0, its middle at x = z = 0.
import os, sys, json, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work'); TAU = math.pi * 2
SHEET, SIZE = 'out-leaves', 512
# what's where on it: x, y (from the top), across, down. The first eight are thick foliage, 25 cm of it; then a leaf of each kind lying along its strip (its
# stalk at the left), in four shades: 0 deep inside .. 3 a new tip
KINDS = ['box', 'shrub', 'privet', 'hydrangea', 'spruce', 'tree', 'photinia', 'jasmine']
CELLS = {f'mass-{k}': (i % 4 * 128, i // 4 * 128, 128, 128) for i, k in enumerate(KINDS)}
LEAF = ['box', 'shrub', 'privet', 'hydrangea', 'ivy', 'tree', 'photinia', 'jasmine']
for i, k in enumerate(LEAF):
    for t in range(4): CELLS[f'{k}-{t}'] = (i * 64, 256 + t * 32, 64, 32)
CELLS |= {'spray-0': (0, 384, 128, 64), 'spray-1': (0, 448, 128, 64), 'bark': (128, 384, 64, 128), 'bark-spruce': (192, 384, 64, 128), 'pink-0': (256, 384, 64, 64), 'pink-1': (256, 448, 64, 64), 'pink-2': (320, 384, 64, 64), 'soil': (320, 448, 64, 64),
          'red': (384, 384, 32, 32), 'white': (416, 384, 32, 32), 'rose': (384, 416, 32, 32), 'star': (416, 416, 32, 32), 'coir': (384, 448, 64, 64), **{f'strap-{t}': (448 + t * 16, 384, 16, 128) for t in range(3)}, 'twig': (496, 384, 16, 128)}


# ------------------------------------------------------------------ a plant: its shape (no Blender)
def V(*a): return np.array(a, 'f8')
def unit(v): v = np.asarray(v, 'f8'); return v / max(1e-9, np.linalg.norm(v))
class Plant:
    def __init__(s, seed=1): s.p, s.n, s.t, s.i = [], [], [], []; s.g = np.random.default_rng(seed)
    def r(s, a=0.0, b=1.0): return a + (b - a) * s.g.random()
    def uv(s, cell, u, v, inset=1.2):
        """u along, v down the cell, 0..1"""
        x, y, w, h = CELLS[cell]; return ((x + inset + u * (w - 2 * inset)) / SIZE, (y + inset + v * (h - 2 * inset)) / SIZE)
    def vert(s, p, n, uv): s.p.append(tuple(p)); s.n.append(tuple(unit(n))); s.t.append(uv); return len(s.p) - 1
    def tri(s, a, b, c, out=None):
        """out: which way its face looks (the lit side)"""
        if out is not None and np.dot(np.cross(np.subtract(s.p[b], s.p[a]), np.subtract(s.p[c], s.p[a])), out) < 0: b, c = c, b
        s.i += [a, b, c]
    def leaf(s, p, d, L, W, cell, out=None, up=None, fold=0.35, droop=0.0, soft=0.55, wide=0.45, big=False):
        """one leaf, its stalk at p, pointing along d, L long and W across, folded a bit along its middle. out: the way out of the plant from there (it's lit from that side, soft: how much it's lit as part of the
        whole bush, not by itself). up: which way its top face looks. droop: its tip hangs that much of its length. big: five points each side of its middle, not three (4 triangles)"""
        p, d = np.asarray(p, 'f8'), unit(d); up = V(0, 1, 0) if up is None else np.asarray(up, 'f8'); side = np.cross(d, up)
        if np.linalg.norm(side) < 1e-3: side = np.cross(d, V(1, 0, 0.3))
        side = unit(side); top = unit(np.cross(side, d)); f = fold * W * 0.5; o = top if out is None else unit(out)
        if np.dot(top, o) < 0: top = -top
        at = lambda u, w: p + d * (L * u) + side * (W * 0.5 * w) + top * (f * abs(w)) - V(0, 1, 0) * (droop * L * u * u); N = lambda w: top * (1 - soft) + o * soft - side * (w * 0.35)
        if big:
            a, b = s.vert(at(0, 0), N(0), s.uv(cell, 0, 0.5)), s.vert(at(1, 0), N(0), s.uv(cell, 1, 0.5)); m = s.vert(at(0.5, 0), N(0), s.uv(cell, 0.5, 0.5))
            for w in (-1, 1): q = s.vert(at(0.36, w), N(w), s.uv(cell, 0.36, 0.5 + 0.5 * w)); r = s.vert(at(0.74, w * 0.72), N(w), s.uv(cell, 0.74, 0.5 + 0.36 * w)); s.tri(a, q, m, o); s.tri(q, r, m, o); s.tri(r, b, m, o)
        else:
            a, b, l, r = s.vert(at(0, 0), N(0), s.uv(cell, 0, 0.5)), s.vert(at(1, 0), N(0), s.uv(cell, 1, 0.5)), s.vert(at(wide, -1), N(-1), s.uv(cell, wide, 0)), s.vert(at(wide, 1), N(1), s.uv(cell, wide, 1)); s.tri(a, b, l, o); s.tri(a, b, r, o)
    def patch(s, A, B, C, cell, na, nb, nc, out):
        """one face of a leafy heart: any three corners of the thick foliage"""
        k = s.r(0, 0.25); t = s.r(0, TAU); q = [(0.5 + math.cos(t + j * TAU / 3) * 0.48, 0.5 + math.sin(t + j * TAU / 3) * 0.48) for j in range(3)]; s.tri(*[s.vert(p, n, s.uv(cell, *u)) for p, n, u in zip((A, B, C), (na, nb, nc), q)], out)
    def heart(s, c, r, cell, sub=1, rough=0.12, keep=None, fn=None):
        """a lumpy ball of foliage. c: its middle, r: (x, y, z) how far out, sub: 1: 80 faces, 2: 320. keep(p): only those faces. fn(unit directions) -> how far out, 0..1 (its own shape)"""
        D, F = ico(sub); k = 1 + (s.g.random(len(D)) - 0.5) * 2 * rough if fn is None else fn(D) * (1 + (s.g.random(len(D)) - 0.5) * 2 * rough); Q = np.asarray(c) + D * np.asarray(r) * k[:, None]
        for f in F:
            m = Q[f].mean(0)
            if keep is None or keep(m): s.patch(*Q[f], cell, *(D[f] + (s.g.random((3, 3)) - 0.5) * 0.35), D[f].mean(0))
    def stem(s, P, R, cell='bark', side=5, along=0.35):
        """a trunk, a branch, a twig through the points P, R thick at each. along: how much of it goes once down the picture"""
        P = [np.asarray(p, 'f8') for p in P]; R = [R] * len(P) if isinstance(R, (int, float)) else R; up = None; rings = []; v = 0.0
        for j, p in enumerate(P):
            d = unit(P[min(j + 1, len(P) - 1)] - P[max(j - 1, 0)]); up = np.cross(d, V(1, 0.1, 0.2)) if up is None else up; up = unit(up - d * np.dot(up, d)); e = np.cross(d, up); v += np.linalg.norm(p - P[j - 1]) / along if j else 0; vv = abs((v + 1) % 2 - 1)
            rings.append([s.vert(p + (e * math.cos(a) + up * math.sin(a)) * R[j], e * math.cos(a) + up * math.sin(a), s.uv(cell, k / side, vv)) for k in range(side + 1) for a in [k / side * TAU]])
        for A, B in zip(rings, rings[1:]):
            for k in range(side): a, b, c, d = A[k], A[k + 1], B[k + 1], B[k]; o = np.add(s.n[a], s.n[b]); s.tri(a, b, c, o); s.tri(a, c, d, o)
        return P[-1]
    def disc(s, c, r, cell='soil', n=8, dome=0.0, rz=None):
        """the earth in a pot"""
        m = s.vert(np.add(c, (0, dome, 0)), (0, 1, 0), s.uv(cell, 0.5, 0.5)); R = [s.vert(np.add(c, (math.cos(a) * r, 0, math.sin(a) * (rz or r))), (math.cos(a) * 0.3, 1, math.sin(a) * 0.3), s.uv(cell, 0.5 + math.cos(a) * 0.5, 0.5 + math.sin(a) * 0.5)) for k in range(n + 1) for a in [(k + (0.5 if n == 4 else 0)) / n * TAU]]
        for a, b in zip(R, R[1:]): s.tri(m, a, b, (0, 1, 0))
    def flower(s, p, out, r, cell, n=None):
        """a small flower, flat to the outside (2 triangles)"""
        o = unit(out); a = unit(np.cross(o, V(0.2, 1, 0.1))); b = np.cross(o, a); t = s.r(0, TAU); q = [s.vert(np.asarray(p) + (a * math.cos(t + j * TAU / 4) + b * math.sin(t + j * TAU / 4)) * r * 1.3, o, s.uv(cell, *[(0, 0), (1, 0), (1, 1), (0, 1)][j])) for j in range(4)]; s.tri(q[0], q[1], q[2], o); s.tri(q[0], q[2], q[3], o)
    def around(s, c, r, n, kind, L, W, tones=(1, 3), depth=0.18, keep=None, up=0.5, big=False, fn=None, **how):
        """n leaves standing off a leafy ball, evenly spread and every way: the ones further in are darker. up: how much they turn to the light"""
        c, r = np.asarray(c, 'f8'), np.asarray([r] * 3 if isinstance(r, (int, float)) else r, 'f8'); g = s.g
        for j in range(n):
            y = 1 - (j + 0.5) / n * 2; a = j * 2.39996 + s.r(0, 0.6); q = math.sqrt(1 - y * y); D = V(math.cos(a) * q, y, math.sin(a) * q); k = 1 - depth * s.r(0, 1) ** 0.7; far = float(fn(D[None])[0]) if fn else 1.0; p = c + D * r * k * far
            if keep and not keep(p): continue
            o = unit(D / r); d = unit(o * s.r(0.25, 1.0) + (g.random(3) - 0.5) * 2 + V(0, up * s.r(0, 0.8), 0)); f = (k - (1 - depth)) / depth; lift = 0.5 + 0.5 * D[1]; t = int(np.clip(round(tones[0] + (tones[1] - tones[0]) * (0.55 * f + 0.45 * lift) + s.r(-0.5, 0.5)), 0, 3)); z = s.r(0.78, 1.2)
            s.leaf(p, d, L * z, W * z, f'{kind}-{t}', out=o, up=o + (g.random(3) - 0.5) * 0.8, big=big, **how)
    def move(s, at=(0, 0, 0), k=1.0, start=0):
        for j in range(start, len(s.p)): s.p[j] = tuple(np.asarray(s.p[j]) * k + at)
    def save(s, id, sheet=SHEET, set='tewkes'):
        P, N, U = np.array(s.p, 'f4'), np.array(s.n, 'f4'), np.array(s.t, 'f4'); I = np.array(s.i, 'u4'); lo, hi = P.min(0), P.max(0); W = np.concatenate([P, N, U], 1)
        Q = np.round(W * ([20000] * 3 + [60] * 3 + [8000] * 2)).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); ordr = np.argsort(first); rk = np.empty_like(ordr); rk[ordr] = np.arange(len(ordr)); W = W[first[ordr]]; I = rk[inv.ravel()][I].astype('u4')
        meta = dict(id=id, set=set, tex=SIZE, pic=sheet, size=[round(float(x), 5) for x in hi - lo], tris=len(I) // 3, glass=0); os.makedirs(os.path.join(WORK, 'out'), exist_ok=True); np.savez_compressed(os.path.join(WORK, 'out', id + '.npz'), meta=json.dumps(meta), v=W, i=I)
        print(f'{id:18s} {len(I) // 3} triangles, {len(W)} points, {(hi - lo)[0]:.2f} x {(hi - lo)[2]:.2f} x {(hi - lo)[1]:.2f} m high, from {lo[1]:.2f}', flush=True)
_ICO = {}
def ico(sub):
    """a ball of triangles: its corners (unit) and its faces"""
    if sub in _ICO: return _ICO[sub]
    t = (1 + 5 ** 0.5) / 2; P = [unit(p) for p in [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]]; F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    for _ in range(sub):
        M, G = {}, []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in M: M[k] = len(P); P.append(unit(P[a] + P[b]))
            return M[k]
        for a, b, c in F: x, y, z = mid(a, b), mid(b, c), mid(c, a); G += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
        F = G
    _ICO[sub] = (np.array(P), np.array(F)); return _ICO[sub]


# ------------------------------------------------------------------ the sheet, modelled and baked (Blender)
def note(out):
    """how big the sheet is, for pack.py: it isn't a thing itself"""
    np.savez_compressed(out + '.npz', meta=json.dumps(dict(id=SHEET, set='tewkes', tex=SIZE, size=[0, 0, 0], tris=0, glass=0)))
def sheet(quick=False):
    import base as B
    from base import bpy, Vector, Matrix, mat, mesh, svg
    slot = B._turn(quick); bpy.ops.wm.read_factory_settings(use_empty=True); B.LOW.clear(); g = np.random.default_rng(5); PX = 0.002; n_ = [0]
    # a leaf's outline: how wide it is, 0..1, along it
    SHAPE = dict(oval=lambda t: np.sin(np.pi * t ** 0.85) ** 0.75, lance=lambda t: np.sin(np.pi * t ** 0.7) ** 1.0, round=lambda t: np.sin(np.pi * t ** 0.8) ** 0.55, heart=lambda t: np.where(t < 0.25, np.sqrt(np.clip(t / 0.25, 0, 1)), np.cos((t - 0.25) / 0.75 * np.pi / 2) ** 0.8), saw=lambda t: np.sin(np.pi * t ** 0.8) ** 0.7 * (1 + 0.07 * np.abs(np.sin(t * 40))), strap=lambda t: np.clip(np.minimum(1, (1 - t) * 6), 0, 1) ** 0.7)
    def leafmat(name, col, rib, gloss=0.4, veins=7, edge=None, dark=0.72):
        def make(n):
            u = n.uv(); x, y, _ = n.xyz(u); c = n.math('ABSOLUTE', n.math('SUBTRACT', y, 0.5)); r = n.map(c, 0.015, 0.05, 1, 0); v = n.math('PINGPONG', n.math('SUBTRACT', n.mul(x, veins), n.mul(c, 5.0)), 0.5); sv = n.map(v, 0.0, 0.10, 1, 0); z = n.noise(0.012, 3); q = n.mix(col, dim(col, dark), n.map(z, 0.35, 0.7, 0, 0.8))
            if edge: q = n.mix(q, edge, n.map(c, 0.28, 0.48, 0, 0.85))
            q = n.mix(q, rib, n.math('MAXIMUM', n.mul(r, 0.85), n.mul(sv, 0.35))); return dict(col=q, gloss=gloss, bump=n.bump(n.math('MAXIMUM', r, n.mul(sv, 0.6)), 0.0016))
        return mat(name, make=make)
    def rgb01(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
    def dim(c, k): return '#' + ''.join('%02x' % int(min(255, max(0, q * k * 255))) for q in rgb01(c))
    def leaf(L, W, m, shape='oval', curl=0.12, fold=0.25, nu=10, nv=6, wave=0.0):
        """lying on z = 0 along x, its stalk at nought"""
        t, w = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(-1, 1, nv + 1), indexing='ij'); h = SHAPE[shape](np.clip(t, 1e-3, 1 - 1e-3)) * W / 2; X = t * L; Y = w * h; Z = np.abs(w) * h * fold - curl * L * (t - 0.45) ** 2 + np.sin(t * 17 + w * 2) * wave * np.abs(w)
        P = np.stack([X, Y, Z], -1).reshape(-1, 3); F, U = [], []
        for i in range(nu):
            for j in range(nv): q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; F.append([a * (nv + 1) + b for a, b in q]); U += [(a / nu, b / nv) for a, b in q]
        n_[0] += 1; return mesh(f'lf{n_[0]}', P, F, m, 180, U)
    def put(o, at, yaw=0, pitch=0, roll=0, k=1.0): return B.place(o, at, (roll, pitch, yaw), k)
    where = {}; ks = list(CELLS)
    for i, k in enumerate(ks): where[k] = (i % 8 * 0.7, i // 8 * 0.7)      # (each on its own, well apart: leaves may hang over the edges)
    def cell(k): x, y, w, h = CELLS[k]; return *where[k], w * PX, h * PX
    def backing(k, m): cx, cy, w, h = cell(k); n_[0] += 1; return mesh(f'bk{n_[0]}', [(cx - w * .7, cy - h * .7, -0.05), (cx + w * .7, cy - h * .7, -0.05), (cx + w * .7, cy + h * .7, -0.05), (cx - w * .7, cy + h * .7, -0.05)], [(0, 1, 2, 3)], m)
    # each kind of leaf: its four shades, its rib, how shiny, its outline, how long and wide it is in the thick of it
    LK = dict(box=(['#1f3a17', '#2c5220', '#3a6a28', '#5c8c38'], '#7fa05a', 0.45, 'round', 0.030, 0.017, 6, None), shrub=(['#22401a', '#335c24', '#47782e', '#6a9a42'], '#93b56a', 0.42, 'oval', 0.055, 0.028, 7, None), privet=(['#4c5a1c', '#7f8226', '#aa9d34', '#cdbd4c'], '#8f9a3a', 0.4, 'oval', 0.036, 0.018, 6, None),
              hydrangea=(['#27471b', '#386327', '#4c7c33', '#6c9a45'], '#9dbb78', 0.3, 'saw', 0.105, 0.070, 8, None), ivy=(['#1c3320', '#2a4c2a', '#3c6636', '#567f45'], '#b4c69a', 0.4, 'heart', 0.05, 0.045, 5, '#a9b98a'), tree=(['#263c1a', '#3a5626', '#4d6c30', '#6b8a42'], '#8fa566', 0.32, 'oval', 0.060, 0.032, 9, None),
              photinia=(['#4c1a17', '#7c211d', '#a62b24', '#c8463a'], '#d98a78', 0.55, 'lance', 0.062, 0.026, 8, None), jasmine=(['#20381a', '#2f5325', '#416c2f', '#5f8a42'], '#8fae72', 0.4, 'lance', 0.040, 0.017, 6, None))
    MATS = {k: [leafmat(f'{k}{t}', c, v[1], v[2], v[6], v[7]) for t, c in enumerate(v[0])] for k, v in LK.items()}
    dark = {k: mat('dk' + k, make=lambda n, c=v[0][0]: dict(col=n.mix(dim(c, 0.6), dim(c, 0.3), n.map(n.noise(0.015, 3), 0.3, 0.7)), gloss=0.1)) for k, v in LK.items()}
    # the leaves by themselves: a bit bigger than their strip, so no edge of theirs shows
    for k in LEAF:
        for t in range(4):
            cx, cy, w, h = cell(f'{k}-{t}'); sh = LK[k][3]; backing(f'{k}-{t}', MATS[k][t]); put(leaf(w * 1.04, h * (1.5 if sh in ('lance', 'saw') else 1.35), MATS[k][t], sh, 0.05, 0.12, 24, 10), (cx - w * 0.52, cy, 0), 0)
    # thick foliage: layer over layer, the lower ones darker, every way round
    for k in KINDS:
        cx, cy, w, h = cell('mass-' + k)
        if k == 'spruce': continue
        shades, rib, gl, sh, L, W, _, _ = LK[k]; backing('mass-' + k, dark[k]); area = (w * 1.3) ** 2; N = int(area / (L * W) * (3.6 if k != 'hydrangea' else 4.0))
        for j in range(N):
            f = j / N; z = -0.042 + f * 0.05; t = min(3, int(np.clip(f * 3.4 + g.normal(0, 0.45), 0, 3.2))); x, y = cx + (g.random() - 0.5) * w * 1.35, cy + (g.random() - 0.5) * h * 1.35; s = 0.75 + g.random() * 0.5
            put(leaf(L * s, W * s, MATS[k][t], sh, 0.15, 0.3, 7, 4), (x, y, z), g.random() * 360, -8 + g.random() * 30, (g.random() - 0.5) * 60)
        for j in range(int(26 * (0.03 / W) ** 0.5)):      # (a few twigs showing through)
            a = g.random() * TAU; x, y = cx + (g.random() - 0.5) * w, cy + (g.random() - 0.5) * h; r = 0.05; B.tube(f'tw{k}{j}', [(x - math.cos(a) * r, y - math.sin(a) * r, -0.035), (x, y, -0.026), (x + math.cos(a) * r, y + math.sin(a) * r, -0.03)], 0.0011, mat('twigs', '#5a4630', 0.15), 5, 4)
    # a spruce: needles all round a twig, side twigs off it
    NEED = [mat(f'nd{t}', c, 0.35) for t, c in enumerate(['#1c3a24', '#2a5231', '#3c6a40', '#5f8f5c'])]; wood = mat('spwood', '#6a4a30', 0.1)
    def needles(P, Q, t, L=0.014, step=0.0011, k=1.0):
        P, Q = np.array(P, 'f8'), np.array(Q, 'f8'); D = Q - P; n = max(2, int(np.linalg.norm(D) / step)); d = D / np.linalg.norm(D); s = np.cross(d, (0, 0, 1)); s /= np.linalg.norm(s); u = np.cross(s, d); VV, FF, MI = [], [], []
        for j in range(n):
            p = P + D * (j + g.random()) / n
            for w in range(3): a = g.random() * TAU; o = s * math.cos(a) + u * abs(math.sin(a)); e = d * 0.75 + o * 0.8; e /= np.linalg.norm(e); q = np.cross(e, o); q = q / max(1e-6, np.linalg.norm(q)) * 0.00085 * k; l = L * (0.75 + g.random() * 0.5) * (1 - 0.35 * j / n); b = len(VV); VV += [p - q, p + q, p + e * l * 0.7 + q * 0.8, p + e * l, p + e * l * 0.7 - q * 0.8]; FF.append((b, b + 1, b + 2, b + 3, b + 4)); MI.append(int(np.clip(t + g.normal(0, 0.6) + (0.6 if j > n * 0.8 else 0), 0, 3)))
        n_[0] += 1; o = mesh(f'nd{n_[0]}', VV, FF, NEED, None); o.data.polygons.foreach_set('material_index', MI)
    def twig(x, y, z, a, L, t, side=0.55, tilt=0.0, k=1.0):
        d = np.array((math.cos(a), math.sin(a), tilt)); P = np.array((x, y, z)); needles(P, P + d * L, t, k=k); n_[0] += 1; B.tube(f'tg{n_[0]}', [tuple(P), tuple(P + d * L * 0.6)], 0.0011, wood, 5, 4)
        if side: 
            for j in range(int(L / 0.02)): f = (j + 0.6) / int(L / 0.02); q = P + d * L * f * 0.9; l = (1 - f * 0.75) * L * side; aa = a + (1 if j % 2 else -1) * (0.85 + g.random() * 0.2); twig(*q, aa, max(0.012, l), t, 0, tilt - 0.1 * g.random(), k)
    kd = mat('dkspruce', make=lambda n: dict(col=n.mix('#0b170e', '#14251a', n.noise(0.02, 3)), gloss=0.1)); cx, cy, w, h = cell('mass-spruce'); backing('mass-spruce', kd)
    for j in range(120): f = j / 120; twig(cx + (g.random() - 0.5) * w * 1.3, cy + (g.random() - 0.5) * h * 1.3, -0.045 + f * 0.05, g.random() * TAU, 0.07 + g.random() * 0.05, 0.3 + f * 2.4, 0.5, 0, 1.25)
    for t in (0, 1): cx, cy, w, h = cell(f'spray-{t}'); backing(f'spray-{t}', kd); [twig(cx - w * 0.54 + (0 if j else 0), cy + (j - 2) * h * 0.10, -0.03 + j * 0.007, (j - 2) * 0.10, w * 1.08, 0.7 + t * 1.2, 0.42, 0, 1.3) for j in range(5)]; [twig(cx + (g.random() - 0.5) * w, cy + (g.random() - 0.5) * h, -0.04, (g.random() - 0.5) * 1.6, 0.08, 0.2 + t, 0.4, 0, 1.2) for _ in range(44)]
    # bark, earth, the coconut liner of a hanging basket, a twig
    def flat(k, m): cx, cy, w, h = cell(k); n_[0] += 1; o = mesh(f'fl{n_[0]}', [(cx - w * .6, cy - h * .6, 0), (cx + w * .6, cy - h * .6, 0), (cx + w * .6, cy + h * .6, 0), (cx - w * .6, cy + h * .6, 0)], [(0, 1, 2, 3)], m); return o
    def bark(n, a, b, c):
        x, y, _ = n.xyz(); z = n.noise(0.014, 5, 0.65, at=n.vec(n.mul(x, 2.2), n.mul(y, 0.55), 0.0), distort=0.6); k = n.voronoi(0.02, at=n.vec(n.mul(x, 1.8), n.mul(y, 0.6), 0.0)); h = n.add(n.mul(z, 0.7), n.mul(k, 0.3)); return dict(col=n.ramp(h, [(0.3, a), (0.5, b), (0.72, c)]), gloss=0.12, bump=n.bump(h, 0.006))
    flat('bark', mat('barkA', make=lambda n: bark(n, '#2b211a', '#54443a', '#7c6a5a'))); flat('bark-spruce', mat('barkB', make=lambda n: bark(n, '#2a1c13', '#543a28', '#7d5c42'))); flat('twig', mat('barkC', make=lambda n: bark(n, '#3a2a1c', '#5f4630', '#86694a')))
    flat('soil', mat('soil', make=lambda n: (lambda z, c: dict(col=n.mix(n.ramp(z, [(0.3, '#1a110b'), (0.55, '#342418'), (0.75, '#4d3826')]), '#8a7658', n.map(n.voronoi(0.011), 0.10, 0.14, 0.6, 0)), gloss=0.08, bump=n.bump(n.add(z, n.mul(c, -0.6)), 0.006)))(n.noise(0.008, 5), n.voronoi(0.009))))
    cx, cy, w, h = cell('coir'); flat('coir', mat('coirB', '#3a2816', 0.05))
    for j in range(260): x, y, a, l = cx + (g.random() - 0.5) * w * 1.2, cy + (g.random() - 0.5) * h * 1.2, g.random() * TAU, 0.01 + g.random() * 0.02; B.tube(f'co{j}', [(x, y, 0.001), (x + math.cos(a) * l, y + math.sin(a) * l, 0.003 + g.random() * 0.004), (x + math.cos(a + 0.5) * l * 2, y + math.sin(a + 0.5) * l * 2, 0.001)], 0.0005 + g.random() * 0.0005, mat(f'coir{j % 3}', ['#7a5a34', '#9a7748', '#5f4426'][j % 3], 0.08), 4, 3)
    # flowers: a hydrangea's head close to (four-petalled florets, packed), and small ones by themselves
    def floret(x, y, z, r, m, eye, n=4, tilt=20):
        a0 = g.random() * 360
        for j in range(n): put(leaf(r, r * (1.05 if n < 6 else 0.7), m, 'round', 0.25, 0.1, 6, 4), (x, y, z), a0 + j * 360 / n, -tilt * g.random())
        B.ball(f'ey{x}{y}', r * 0.13, eye, (x, y, z + r * 0.04), sub=2)
    def petal(name, a, b, gloss=0.2): return mat(name, make=lambda n: (lambda x: dict(col=n.mix(a, b, n.map(x, 0.0, 0.8)), gloss=gloss, bump=n.bump(n.noise(0.004, 2), 0.0004)))(n.xyz(n.uv())[0]))
    for t, (a, b) in enumerate([('#8a3a62', '#a84c78'), ('#d4568e', '#e27aa8'), ('#ee9ac0', '#f6bcd6')]):
        cx, cy, w, h = cell(f'pink-{t}'); backing(f'pink-{t}', mat(f'pkb{t}', '#7a3458')); M = [petal(f'pk{t}{q}', a, dim(b, 0.88 + q * 0.09)) for q in range(3)]; ey = mat('pkeye', '#f2e6b8')
        for j in range(170): floret(cx + (g.random() - 0.5) * w * 1.25, cy + (g.random() - 0.5) * h * 1.25, -0.03 + j / 170 * 0.03, 0.0125, M[j % 3], ey)
    for k, a, b, e, n in (('red', '#9a1620', '#d02a2c', '#f0c040', 5), ('white', '#e8e4d8', '#fbfaf4', '#e6c44a', 5), ('rose', '#b83a72', '#ea86b2', '#f0dc80', 5), ('star', '#e9e6da', '#fdfcf8', '#d8d890', 5)):
        cx, cy, w, h = cell(k); backing(k, MATS['jasmine'][1]); m = petal('f' + k, a, b); [put(leaf(0.03, 0.02, MATS['jasmine'][1 + j % 2], 'oval', 0.1, 0.2), (cx, cy, -0.02), j * 60) for j in range(6)]
        if k in ('red', 'rose'):      # (a geranium: a head of little flowers)
            for j in range(9): floret(cx + math.cos(j * 2.4) * 0.0062 * math.sqrt(j), cy + math.sin(j * 2.4) * 0.0062 * math.sqrt(j), 0.004 - j * 0.0008, 0.011, m, mat('fy', e), 5)
        else: floret(cx, cy, 0, 0.027, m, mat('fy', e), 5, 8)
    # the long straps of a cordyline (and the pond's irises)
    for t, (a, b) in enumerate([('#2f4a20', '#4a6a2c'), ('#46682c', '#6a8c40'), ('#6a8a3c', '#98ae5a')]):
        cx, cy, w, h = cell(f'strap-{t}'); flat(f'strap-{t}', mat(f'sp{t}', make=lambda n, a=a, b=b, cx=cx, w=w: (lambda x, y: dict(col=n.mix(n.mix(a, b, n.map(n.wave(0.0028, 'X', 0.4), 0.2, 0.8)), '#b8b070', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', x, cx)), w * 0.36, w * 0.5, 0, 0.55)), gloss=0.4, bump=n.bump(n.wave(0.0028, 'X', 0.4), 0.0008)))(*n.xyz()[:2])))
    # baked: a flat card over each, on to its own bit of the sheet
    s = B._scene(); hi = [o for o in s.collection.objects if o.type == 'MESH' and o.name not in {q.name for q in B.LOW.values() if not isinstance(q, str)}]
    for q in B.LOW.values():
        if not isinstance(q, str): bpy.data.objects.remove(q)
    VV, FF, UU = [], [], []
    for k in ks: cx, cy, w, h = cell(k); x, y, pw, ph = CELLS[k]; b = len(VV); VV += [(cx - w / 2, cy - h / 2, 0.1), (cx + w / 2, cy - h / 2, 0.1), (cx + w / 2, cy + h / 2, 0.1), (cx - w / 2, cy + h / 2, 0.1)]; FF.append((b, b + 1, b + 2, b + 3)); UU += [(x / SIZE, 1 - (y + ph) / SIZE), ((x + pw) / SIZE, 1 - (y + ph) / SIZE), ((x + pw) / SIZE, 1 - y / SIZE), (x / SIZE, 1 - y / SIZE)]
    H = B._join(hi, 'HIGH'); L = mesh('LOW', VV, FF, None, None, UU); bm = bpy.data.materials.new('_t'); bm.use_nodes = True; L.data.materials.append(bm); px = {}; print('sheet:', B._tris(H.data), 'triangles of leaves', flush=True)
    for kind, smp in (('ALBEDO', 16), ('GLOSS', 4), ('AO', 64), ('NORMAL', 16)):
        im = bpy.data.images.new(kind, SIZE, SIZE, alpha=True, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; B._surface(kind, None if kind == 'NORMAL' else kind); s.cycles.samples = smp; k = bm.node_tree.nodes; n = k.get('_bake') or k.new('ShaderNodeTexImage'); n.name = '_bake'; n.image = im; k.active = n
        for z in k: z.select = z == n
        bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); L.select_set(True); bpy.context.view_layer.objects.active = L; kw = dict(margin=0, use_selected_to_active=True, cage_extrusion=0.0, max_ray_distance=0.4, uv_layer='src')
        bpy.ops.object.bake(type='EMIT' if kind in ('ALBEDO', 'GLOSS') else 'DIFFUSE' if kind == 'AO' else 'NORMAL', **(dict(pass_filter={'DIRECT', 'INDIRECT'}) if kind == 'AO' else dict(normal_space='TANGENT') if kind == 'NORMAL' else {}), **kw); px[kind] = np.array(im.pixels[:], 'f4').reshape(SIZE, SIZE, 4)[::-1]
    from PIL import Image
    col = px['ALBEDO'][..., :3] * (1 - (1 - np.clip(px['AO'][..., :1] * 1.05, 0, 1)) * 0.85); enc = np.where(col <= 0.0031308, col * 12.92, 1.055 * np.clip(col, 0, None) ** (1 / 2.4) - 0.055); nm = px['NORMAL']; nn = np.stack([nm[..., 0], 1 - nm[..., 1], np.clip(px['GLOSS'][..., 0], 0, 1)], -1); out = os.path.join(WORK, 'out', SHEET)
    Image.fromarray((np.clip(enc, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_c.png'); Image.fromarray((np.clip(nn, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_n.png'); note(out); a, b = Image.open(out + '_c.png'), Image.open(out + '_n.png'); p = Image.new('RGB', (SIZE * 2, SIZE)); p.paste(a, (0, 0)); p.paste(b, (SIZE, 0)); p.save(os.path.join(WORK, 'view', SHEET + '.png')); print('sheet baked', flush=True)


if __name__ == '__main__' and 'sheet' in sys.argv: sheet()
