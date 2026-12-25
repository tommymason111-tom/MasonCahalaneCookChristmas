# The light, cleaned up and put in one small file for the game: python pack.py <place> <folder with what bake.py lit made> [name=weight ...]
#   weights: sky, sun, lamps, glow: how bright each lot is (the bakes are kept apart, so this is a matter of seconds). QP, QV: how finely the two pictures are kept (webp)
import sys, os, json, glob, io, gzip, struct, hashlib; import numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from house import *; from clean import clean; from PIL import Image; from scipy import ndimage
PLACE, DIR = sys.argv[1], sys.argv[2]; H = PLACES[PLACE]; ROOT = os.path.dirname(os.path.dirname(HERE)); W = dict(H['mix']); W.update({k: v for k, v in (a.split('=') for a in sys.argv[3:])})
def colour(w):
    """'1.5' or '1.5:r,g,b'"""
    if not isinstance(w, str): return np.array(w if isinstance(w, (list, tuple)) else [w] * 3, 'f4')
    a = w.split(':'); return float(a[0]) * np.array([float(v) for v in a[1].split(',')] if len(a) > 1 else [1, 1, 1], 'f4')
def total(kind):
    o = 0
    for k, w in W.items():
        L = sorted(f for f in glob.glob(f'{DIR}/{k}_*_{kind}.np[yz]'))
        if not L: print('no', k, kind); continue
        o = o + sum(kept(f) for f in L) / len(L) * colour(w)
    return o
srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - 0.055)
pl = np.load(f'{WORK}/{PLACE}.plan.npz'); L = json.load(open(f'{WORK}/{PLACE}.plan.json')); mask = pl['mask']; h, w = mask.shape
def fill(a, ok, n):
    """whatever isn't lit takes after what's next to it"""
    a = a * ok[..., None]; k = ok.astype('f4')
    for _ in range(n):
        s = np.stack([ndimage.uniform_filter(a[..., c], 3, mode='constant') for c in range(3)], -1); t = ndimage.uniform_filter(k, 3, mode='constant'); new = (k == 0) & (t > 1e-6); a[new] = s[new] / t[new][:, None]; k[new] = 1
    return a, k > 0
# ---------------- where the sun can get to (every door left open): nowhere else has to ask for its shadow
def sunny():
    f = f'{WORK}/{PLACE}.sun.npz'
    if os.path.exists(f) and os.path.getmtime(f) > os.path.getmtime(f'{WORK}/{PLACE}.plan.npz'): z = np.load(f); return z['flat'], z['air']
    import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree; m, P, C, what, mesh = load(PLACE); P = P[solid(m, P, C, what, mesh)]; T = BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), np.arange(len(P) * 3).reshape(-1, 3).tolist(), all_triangles=True); d = np.array(m['sun']['dir']); v = Vector(d); free = lambda p: T.ray_cast(Vector(p), v, 60)[0] is None
    o = np.zeros(len(L), bool)
    for i, k in enumerate(L):
        if d[k['ax']] * k['sg'] <= 0: continue
        a, b = [q for q in range(3) if q != k['ax']]; g = mask[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]
        for y, x in zip(*np.nonzero(g[1::2, 1::2] if min(g.shape) > 4 else g)):
            if min(g.shape) > 4: y, x = y * 2 + 1, x * 2 + 1
            p = np.zeros(3); p[k['ax']] = k['at'] + k['sg'] * 0.004; p[a] = k['u0'] + (x + 0.5) / k['w'] * (k['u1'] - k['u0']); p[b] = k['v0'] + (y + 0.5) / k['h'] * (k['v1'] - k['v0'])
            if free(p): o[i] = True; break
    x0, x1, y0, y1, z0, z1 = H['box']; nx, ny, nz = [int(v) for v in pl['size']]; ce = np.array([(x1 - x0) / nx, (y1 - y0) / ny, (z1 - z0) / nz]); A = np.zeros((nx, ny, nz), bool)
    for q in np.argwhere(pl['air']):
        c = np.array([x0, y0, z0]) + (q + 0.5) * ce; A[tuple(q)] = any(free(c + ce * e) for e in ((0, 0, 0), (0.45, 0.45, 0.45), (-0.45, 0.45, -0.45), (0.45, -0.45, -0.45), (-0.45, -0.45, 0.45)))
    A = ndimage.binary_dilation(A, np.ones((3, 3, 3))); np.savez_compressed(f, flat=o, air=A); return o, A
SUNF, SUNA = sunny(); print('the sun gets to', SUNF.sum(), 'of', len(L), 'flat things and', round(SUNA[pl['air']].mean(), 2), 'of the air')
# ---------------- the flat things
A = total('flat'); own = np.zeros((h, w), int); rng = np.random.default_rng(3); pal = rng.random((len(L) + 1, 3)).astype('f4'); pal[0] = 0
F = np.zeros_like(A)
for i, k in enumerate(L):      # (each on its own, so nothing spreads from one to the next)
    s = np.s_[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1]; ok = np.zeros((k['h'] + 2, k['w'] + 2), bool); ok[1:-1, 1:-1] = mask[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]; F[s], ok = fill(A[s].copy(), ok, 12); F[s][~ok] = np.median(F[s][ok], 0); own[s] = i + 1      # (what can't be seen's the middling light of the rest: a hair of it can show at a join between two walls)
B = clean(F, pal[own]) if not os.environ.get('RAW') else F; B = np.maximum(B, 0)
ii = ndimage.distance_transform_edt(own == 0, return_distances=False, return_indices=True); B = B[ii[0], ii[1]]      # (and nowhere on the picture's black)
kp = float(min(np.percentile(B[mask], 99.9), H.get('top', 5.0))); print('pictures', w, h, 'brightest', kp, 'middling', np.median(B[mask]).round(3), B[mask].mean(0).round(3))
rnd = rng.random((h, w, 1)); P8 = np.clip(srgb(np.clip(B / kp, 0, 1)) * 255 + rnd, 0, 255).astype('u1')      # (a grain finer than one step, so big soft shades don't show their steps)
# ---------------- the air
air = pl['air']; nx, ny, nz = [int(v) for v in pl['size']]; G = np.zeros((6, nx, ny, nz, 3), 'f4'); G[:, air] = np.moveaxis(total('air'), 1, 0)
def grow(g, k, n, size=3):
    k = k.copy()
    for _ in range(n):
        q = ndimage.uniform_filter(k.astype('f4'), size, mode='constant'); new = (q > 1e-6) & ~k; s = np.stack([ndimage.uniform_filter(g[..., c] * k, size, mode='constant') for c in range(3)], -1); g[new] = s[new] / q[new][:, None]; k |= new
    return g
for f in range(6):      # (the grain out of it: each way, a layer at a time as a picture, with what isn't air filled in from beside it; then a touch across the layers)
    g = G[f] * air[..., None]
    for y in range(ny):
        k = air[:, y]; p = np.minimum(g[:, y], np.percentile(g[:, y][k], 99.7) * 1.5) if k.any() else g[:, y]; p = grow(p[:, None].copy(), k[:, None], 6)[:, 0]; g[:, y] = clean(p) if k.any() and not os.environ.get('RAW') else p
    k = air.astype('f4'); t = ndimage.gaussian_filter1d(k, 0.6, axis=1, mode='constant'); G[f] = ndimage.gaussian_filter1d(g * k[..., None], 0.6, axis=1, mode='constant') / np.maximum(t, 1e-4)[..., None] * k[..., None]
DIRS = [(0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1)]; ok6 = np.zeros((6, nx, ny, nz), bool)
def moved(a, ax, sg):
    """what's next to each box, that way"""
    o = np.zeros_like(a); s = [slice(None)] * 3; t = [slice(None)] * 3; s[ax] = slice(0, -1) if sg > 0 else slice(1, None); t[ax] = slice(1, None) if sg > 0 else slice(0, -1); o[tuple(s)] = a[tuple(t)]; return o
for f, (ax, sg) in enumerate(DIRS):      # (inside a wall, light for something facing this way is the light in the room it faces: so neither side's shines through to the other)
    k = air.copy(); g = G[f]
    def front(k, g, n):
        for _ in range(n): a = moved(k, ax, sg); new = a & ~k; g[new] = moved(g, ax, sg)[new]; k = k | new
        return k
    k = front(k, g, 3)
    for _ in range(2):
        t = np.zeros(k.shape, 'f4'); s = np.zeros_like(g)
        for b in range(3):
            if b == ax: continue
            for q in (1, -1): m = moved(k, b, q); t += m; s += moved(g, b, q) * m[..., None]
        new = (t > 0) & ~k; g[new] = s[new] / t[new][:, None]; k = k | new
    k = front(k, g, 1); ok6[f] = k; G[f] = g
kv = float(min(np.percentile(G[:, air], 99.95), H.get('top', 5.0) * 1.4)); print('air', nx, ny, nz, 'brightest', kv, 'middling', np.median(G[:, air]).round(3), 'six ways', G[:, air].mean((1, 2)).round(3)); cols = 16; n = 6 * ny; rows = -(-n // cols); V = np.zeros((rows * nz, cols * nx, 3), 'f4')
for f in range(6):
    g = G[f]; k = ok6[f].copy()
    g = grow(g.copy(), k, 10)      # (what's never looked at takes after what is, so the picture squeezes small)
    for y in range(ny): i = f * ny + y; r, c = i // cols, i % cols; V[r * nz:(r + 1) * nz, c * nx:(c + 1) * nx] = g[:, y].transpose(1, 0, 2)
V8 = np.clip(srgb(np.clip(V / kv, 0, 1)) * 255 + 0.5, 0, 255).astype('u1'); bits = (sum((ok6[f].astype('u1') << f) for f in range(6)) + SUNA.astype('u1') * 64).transpose(1, 2, 0)      # (y, z, x)
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
pic = webp(P8, int(os.environ.get('QP', 90))); vol = webp(V8, int(os.environ.get('QV', 92))); bit = gzip.compress(bits.tobytes(), 9); r4 = lambda v: round(float(v), 4)
j = dict(box=list(H['box']), n=[nx, ny, nz], push=H.get('push', 0.05), relief=H.get('relief', 1.0), pic=dict(w=w, h=h, k=r4(kp), at=0, len=len(pic)), vol=dict(cols=cols, k=r4(kv), at=len(pic), len=len(vol)), bits=dict(at=len(pic) + len(vol), len=len(bit)), charts=[[k['ax'], k['sg'], r4(k['at']), *[r4(v + d) for v, d in zip(k['full'], (-0.002, -0.002, 0.002, 0.002))], r4(k['u0']), r4(k['v0']), r4(k['u1']), r4(k['v1']), k['x'], k['y'], k['w'], k['h'], int(s)] for k, s in zip(L, SUNF)])
J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = struct.pack('<I', len(J)) + J + pic + vol + bit; os.makedirs(ROOT + '/assets/light', exist_ok=True); open(f'{ROOT}/assets/light/{PLACE}.lit', 'wb').write(out); print('pictures', len(pic), 'air', len(vol), 'which', len(bit), 'places', len(J), 'all', len(out))
D = {os.path.basename(f)[:-4]: hashlib.md5(open(f, 'rb').read()).hexdigest()[:10] for f in sorted(glob.glob(ROOT + '/assets/light/*.lit'))}
open(ROOT + '/js/lightpacks.js', 'w').write("// (written by tools/light/pack.py: each house's light, and the fingerprint of its file)\nexport const LIGHT = { " + ', '.join(f"{k}: '{v}'" for k, v in D.items()) + ' };\n')
if os.environ.get('SEE'): Image.fromarray(P8).save(os.environ['SEE'] + '_pic.png'); Image.fromarray(V8).save(os.environ['SEE'] + '_air.png')
