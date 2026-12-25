# THE LONG SHADOWS over the park (js/levels/outsun.js draws with them). For every spot of ground: how high up the shade comes there, with the sun
# where outsun.js has it. Anything lower than that is in the shade: the ground, a wall, the side of a car, all from the one picture.
# And, for the same spots, how much of the whole sky the ground there can see: less by a wall, under the eaves and between two homes, next to nothing under a parked car.
# make.py calls write() at the end; on its own, from what make.py kept: python3 shade.py FOLDER
import gzip, hashlib, json, math, os, re, struct, sys, pickle
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
CELL = 0.4; X0, Z0, W, D = -448, -288, 832, 800      # (where it covers: all the homes, the pool and the ways in)
STRIDE = 0.75; LOW, STEP = -2.0, 0.05                               # (a byte: from 2 m under the ground up to 10.75 over it)
NANS = [(-9.8, 10.8, -5.4, 3.2, 3.3), (-9.8, 10.8, -3.0, 0.8, 4.2), (-5.4, 13.0, 3.2, 5.4, 0.65)]      # (her home and its decking: levels/sandybay.js)
def sun():
    t = open(os.path.join(ROOT, 'js', 'levels', 'outsun.js')).read(); v = np.array([float(a) for a in re.search(r'SUN = new THREE\.Vector3\(([^)]*)\)', t).group(1).split(',')]); return v / np.linalg.norm(v)
def shapes(name, key, level):
    b = gzip.decompress(open(os.path.join(ROOT, 'assets', 'park', name + '.tex'), 'rb').read()); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n]); at = 4 + n; out = {}
    for k, v in H[key].items():
        r = v.get(level) or v['near']
        def big(o, n, w):      # (the buildings' lists are packed a column at a time, each number how far it is from the one before, all the high bytes first: park_builds.js, list())
            if name != 'builds': return np.frombuffer(b, np.uint16, n * w, at + o).reshape(-1, w)
            q = np.frombuffer(b, np.uint8, n * w * 2, at + o).astype(np.int64); return (np.cumsum((q[:n * w] * 256 + q[n * w:]).reshape(w, n), 1) & 65535).T
        out[k] = (big(r['p'], r['n'], 3) / 65535.0 * r['d'] + r['lo'], big(r['i'], r['t'] * 3, 1).reshape(-1, 3))
    return out
def tops(P, I, c=0.2):      # the shape looked down on: how high it is, every 20 cm
    lo = P.min(0) - 2 * c; hi = P.max(0) + 2 * c; w, d = int((hi[0] - lo[0]) / c) + 1, int((hi[2] - lo[2]) / c) + 1; H = np.full((d, w), -9.0, np.float32)
    for t in I:
        A = P[t]; x = (A[:, 0] - lo[0]) / c; z = (A[:, 2] - lo[2]) / c; q = (x[1] - x[0]) * (z[2] - z[0]) - (x[2] - x[0]) * (z[1] - z[0]); i0, i1, j0, j1 = int(x.min()), int(x.max()) + 2, int(z.min()), int(z.max()) + 2
        if abs(q) < 0.02 or (i1 - i0) < 2 or (j1 - j0) < 2: continue
        X, Z = np.meshgrid(np.arange(i0, i1), np.arange(j0, j1)); a = ((x[1] - X) * (z[2] - Z) - (x[2] - X) * (z[1] - Z)) / q; b = ((x[2] - X) * (z[0] - Z) - (x[0] - X) * (z[2] - Z)) / q; k = 1 - a - b; m = (a >= -0.02) & (b >= -0.02) & (k >= -0.02)
        if m.any(): s = H[j0:j1, i0:i1]; h = a * A[0, 1] + b * A[1, 1] + k * A[2, 1]; m = m[:s.shape[0], :s.shape[1]]; h = h[:s.shape[0], :s.shape[1]]; s[m] = np.maximum(s[m], h[m])
    return lo[0], lo[2], c, H
# how trees stand: (how wide for its height, how round its top is: 2 a ball, more is squarer)
TREES = {'op-tree-1': (7, 2.6, 2.2), 'op-tree-2': (5.8, 1.4, 2.2), 'pk-poplar': (10, 1.5, 3.2), 'pk-willow': (5.4, 2.6, 2.2), 'pk-weep': (8, 3.8, 2.4), 'pk-ash': (7, 2.6, 2.2), 'pk-birch': (5.8, 1.4, 2.2), 'pk-gold': (2.2, 1.2, 2.2), 'pk-sage': (3.9, 2.2, 2.2), 'op-shrub-1': (1.0, 0.75, 2.2), 'op-shrub-2': (1.0, 0.75, 2.2), 'op-shrub-3': (1.1, 0.85, 2.2)}
KINDS = ['pk-ash', 'pk-birch', 'pk-poplar', 'pk-willow', 'pk-weep', 'pk-gold', 'pk-sage', 'pk-reed', 'pk-box', 'pk-lush', 'pk-red', 'op-grass', 'op-shrub-1', 'op-shrub-2', 'op-shrub-3']      # (everything that grows, as the far view numbers it: park.js has the same list, TREES)
AS = {'op-tree-1': 'pk-ash', 'op-tree-2': 'pk-birch'}
def write(path, K):
    """K: ground(x, z) -> heights; homes [(design, x, z, ry, y)]; builds [(id, x, z, ry)]; trees [(id, x, z, size)]; blocks [(polygon rings, height)]"""
    S = sun(); w, d = int(W / CELL), int(D / CELL); xs, zs = X0 + (np.arange(w) + 0.5) * CELL, Z0 + (np.arange(d) + 0.5) * CELL; H = np.empty((d, w), np.float32)
    for j in range(0, d, 200): X, Z = np.meshgrid(xs, zs[j:j + 200]); H[j:j + 200] = K['ground'](X, Z)
    base = H.copy()
    def stamp(T, x, z, ry, y):
        lx, lz, c, h = T; r = math.hypot(max(abs(lx), abs(lx + h.shape[1] * c)), max(abs(lz), abs(lz + h.shape[0] * c))); i0, i1, j0, j1 = [int(v) for v in ((x - r - X0) / CELL, (x + r - X0) / CELL + 1, (z - r - Z0) / CELL, (z + r - Z0) / CELL + 1)]; i0, j0 = max(0, i0), max(0, j0)
        if i1 <= i0 or j1 <= j0 or i0 >= w or j0 >= d: return
        X, Z = np.meshgrid(xs[i0:i1] - x, zs[j0:j1] - z); C, N = math.cos(ry), math.sin(ry); a = X * C - Z * N; b = X * N + Z * C; v = map_coordinates(h, [(b - lz) / c, (a - lx) / c], order=0, cval=-9.0); s = H[j0:j1, i0:i1]; np.maximum(s, v + y, out=s)
    T = {k: tops(*v) for k, v in shapes('homes', 'homes', 'mid').items()}
    for k, x, z, ry, y in K['homes']: stamp(T[k], x, z, ry, y)
    B = shapes('builds', 'builds', 'near')
    for k, x, z, ry in K['builds']:
        if k in B and k not in ('poplars', 'willows'): stamp(tops(*B[k]), x, z, ry, 0)
    solid = H.copy(); rng = np.random.default_rng(7)
    for k, x, z, s in K['trees']:
        h, r, e = TREES.get(k, (0, 0, 2)); h *= s; r *= s
        if h <= 0: continue
        i0, i1, j0, j1 = int((x - r - X0) / CELL), int((x + r - X0) / CELL) + 2, int((z - r - Z0) / CELL), int((z + r - Z0) / CELL) + 2
        if i0 < 0 or j0 < 0 or i1 > w or j1 > d: continue
        X, Z = np.meshgrid(xs[i0:i1] - x, zs[j0:j1] - z); q = np.hypot(X, Z) / r + rng.uniform(-0.16, 0.16, X.shape); q = np.clip(1 - np.clip(q, 0, 1.2) ** e, 0, 1); s_ = H[j0:j1, i0:i1]; np.maximum(s_, np.where(q > 0, base[j0:j1, i0:i1] + h * (0.35 + 0.65 * q ** 0.5), -9), out=s_)
    grown = H.copy(); lots = []
    for g, h in K['blocks']:
        im = Image.new('L', (w, d), 0); dr = ImageDraw.Draw(im)
        for ring, hole in g: dr.polygon([((x - X0) / CELL - 0.5, (z - Z0) / CELL - 0.5) for x, z in ring], fill=0 if hole else 255)
        m = np.asarray(im) > 127; lots.append(m); H[m] = np.maximum(H[m], base[m] + h); solid[m] = np.maximum(solid[m], base[m] + h); grown[m] = np.maximum(grown[m], base[m] + h)
    # (Nan's own home: its shadow's drawn as you play, but it's in the way of the sky like any other)
    for q in (solid, grown):
        for x0, x1, z0, z1, top in NANS: q[int((z0 - Z0) / CELL):int((z1 - Z0) / CELL), int((x0 - X0) / CELL):int((x1 - X0) / CELL)] = top
    sees = seen(base, solid, grown, lots[-1], S)
    # along the way the light comes: the shade twice as far each time
    u, t = S[[0, 2]] / math.hypot(S[0], S[2]), S[1] / math.hypot(S[0], S[2]); far = CELL
    while far < 42:
        sx, sz = u * far / CELL; jj, ii = np.arange(d) + sz, np.arange(w) + sx; F = shift(H, ii, jj) - far * t; H = np.maximum(H, F); far *= 2
    a = np.clip(np.round((H - LOW) / STEP), 0, 255).astype(np.uint8); a[0] = a[-1] = 40; a[:, 0] = a[:, -1] = 40; z = gzip.compress(a.tobytes() + sees.tobytes(), 9, mtime=0); open(path, 'wb').write(z)
    return dict(x=X0, z=Z0, w=W, d=D, nx=w, nz=d, low=LOW, high=LOW + 255 * STEP, v=hashlib.sha256(z).hexdigest()[:8]), len(z), a
def seen(base, solid, grown, cars, S):
    """how much of the sky each spot of ground sees (a byte): how high up whatever's round it comes, sixteen ways round, out to twenty metres. Trees let half of it through"""
    d, w = base.shape; ii, jj = np.arange(w), np.arange(d); V = np.zeros((d, w), np.float32)
    for H, much in ((solid, 0.55), (grown, 0.45)):
        for k in range(16):
            a = (k + 0.5) / 16 * 2 * math.pi; u, v = math.cos(a), math.sin(a); t = np.zeros((d, w), np.float32)
            for r in (1, 2, 3, 4, 6, 8, 12, 17, 24, 34, 48): t = np.maximum(t, (H[np.clip(jj + round(v * r), 0, d - 1)][:, np.clip(ii + round(u * r), 0, w - 1)] - base) / (r * CELL))
            V += much / 16 / (1 + t * t)
    # (under a roof it's the porch and the eaves that are seen, never the middle; under a car there's only what gets in round the edges)
    in_ = solid - base > 0.3; V = np.where(in_, 0.40, V); V = np.where(cars, 0.10, V); V = gaussian_filter(V, 0.55)
    # (looked up a stride towards the sun from the spot itself, like the shade: outsun.js. So it's kept that much further along)
    ox, oz = S[0] * STRIDE / CELL, S[2] * STRIDE / CELL; V = map_coordinates(V, np.meshgrid(jj - oz, ii - ox, indexing='ij'), order=1, mode='nearest'); q = (np.round(np.clip(V, 0, 1) * 28) * 255 / 28).astype(np.uint8); q[0] = q[-1] = 255; q[:, 0] = q[:, -1] = 255; return q
def shift(H, ii, jj):
    d, w = H.shape; i0 = np.floor(ii).astype(int); j0 = np.floor(jj).astype(int); a = (ii - i0).astype(np.float32); b = (jj - j0).astype(np.float32)[:, None]; c = lambda v, n: np.clip(v, 0, n - 1); out = ((ii < 0) | (ii > w - 1)); A = H[c(j0, d)]; B = H[c(j0 + 1, d)]; R = A * (1 - b) + B * b; R = R[:, c(i0, w)] * (1 - a) + R[:, c(i0 + 1, w)] * a; R[:, out] = -9; R[(jj < 0) | (jj > d - 1)] = -9; return R
if __name__ == '__main__':
    F = sys.argv[1]; K = pickle.load(open(os.path.join(F, 'casters.pkl'), 'rb')); g = K['ground']; K['ground'] = lambda X, Z: map_coordinates(g['h'], [(Z - g['z']) / g['c'], (X - g['x']) / g['c']], order=1, mode='nearest')
    s, n, a = write(os.path.join(F, 'shade.bin'), K); print(s, round(n / 1024), 'KB'); P = json.load(open(os.path.join(F, 'park.json'))); P['shade'] = s; open(os.path.join(F, 'park.json'), 'w').write(json.dumps(P, separators=(',', ':'))); Image.fromarray(a).save(os.path.join(F, 'shade.png'))
