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
        L = sorted(glob.glob(f'{DIR}/{k}_*_{kind}.npy') + glob.glob(f'{DIR}/*/{k}_*_{kind}.npy'))
        if not L: print('no', k, kind); continue
        o = o + sum(np.nan_to_num(np.load(f).astype('f4')) for f in L) / len(L) * colour(w)
    return o
srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - 0.055)
pl = np.load(f'{WORK}/{PLACE}.plan.npz'); L = json.load(open(f'{WORK}/{PLACE}.plan.json')); mask = pl['mask']; h, w = mask.shape
def fill(a, ok, n):
    """whatever isn't lit takes after what's next to it"""
    a = a * ok[..., None]; k = ok.astype('f4')
    for _ in range(n):
        s = np.stack([ndimage.uniform_filter(a[..., c], 3, mode='constant') for c in range(3)], -1); t = ndimage.uniform_filter(k, 3, mode='constant'); new = (k == 0) & (t > 1e-6); a[new] = s[new] / t[new][:, None]; k[new] = 1
    return a, k > 0
# ---------------- the flat things
A = total('flat'); own = np.zeros((h, w), int); rng = np.random.default_rng(3); pal = rng.random((len(L) + 1, 3)).astype('f4'); pal[0] = 0
F = np.zeros_like(A)
for i, k in enumerate(L):      # (each on its own, so nothing spreads from one to the next)
    s = np.s_[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1]; ok = np.zeros((k['h'] + 2, k['w'] + 2), bool); ok[1:-1, 1:-1] = mask[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]; F[s] = fill(A[s].copy(), ok, 60)[0]; own[s] = i + 1
B = clean(F, pal[own]) if not os.environ.get('RAW') else F; B = np.maximum(B, 0)
kp = float(np.percentile(B[mask], 99.85)); print('pictures', w, h, 'brightest', kp, 'middling', np.median(B[mask]).round(3), B[mask].mean(0).round(3))
rnd = rng.random((h, w, 1)); P8 = np.clip(srgb(np.clip(B / kp, 0, 1)) * 255 + rnd, 0, 255).astype('u1')      # (a grain finer than one step, so big soft shades don't show their steps)
# ---------------- the air
air = pl['air']; nx, ny, nz = [int(v) for v in pl['size']]; G = np.zeros((6, nx, ny, nz, 3), 'f4'); G[:, air] = np.moveaxis(total('air'), 1, 0)
for f in range(6):      # (smoothed a little, never through a wall)
    k = air.astype('f4'); s = 0.7; t = ndimage.gaussian_filter(k, s, mode='constant'); G[f] = np.stack([ndimage.gaussian_filter(G[f, ..., c] * k, s, mode='constant') for c in range(3)], -1) / np.maximum(t, 1e-4)[..., None] * k[..., None]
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
kv = float(np.percentile(G[:, air], 99.9)); print('air', nx, ny, nz, 'brightest', kv, 'middling', np.median(G[:, air]).round(3), 'six ways', G[:, air].mean((1, 2)).round(3)); cols = 16; n = 6 * ny; rows = -(-n // cols); V = np.zeros((rows * nz, cols * nx, 3), 'f4')
for f in range(6):
    g = G[f]; k = ok6[f].copy()
    for _ in range(10):      # (what's never looked at takes after what is, so the picture squeezes small)
        t = ndimage.uniform_filter(k.astype('f4'), 3); new = (t > 1e-6) & ~k; s = np.stack([ndimage.uniform_filter(g[..., c] * k, 3) for c in range(3)], -1); g[new] = s[new] / t[new][:, None]; k |= new
    for y in range(ny): i = f * ny + y; r, c = i // cols, i % cols; V[r * nz:(r + 1) * nz, c * nx:(c + 1) * nx] = g[:, y].transpose(1, 0, 2)
V8 = np.clip(srgb(np.clip(V / kv, 0, 1)) * 255 + 0.5, 0, 255).astype('u1'); bits = sum((ok6[f].astype('u1') << f) for f in range(6)).transpose(1, 2, 0)      # (y, z, x)
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
pic = webp(P8, int(os.environ.get('QP', 90))); vol = webp(V8, int(os.environ.get('QV', 92))); bit = gzip.compress(bits.tobytes(), 9); r4 = lambda v: round(float(v), 4)
j = dict(box=list(H['box']), n=[nx, ny, nz], push=H.get('push', 0.05), relief=H.get('relief', 1.0), pic=dict(w=w, h=h, k=r4(kp), at=0, len=len(pic)), vol=dict(cols=cols, k=r4(kv), at=len(pic), len=len(vol)), bits=dict(at=len(pic) + len(vol), len=len(bit)), charts=[[k['ax'], k['sg'], r4(k['at']), *[r4(v + d) for v, d in zip(k['full'], (-0.002, -0.002, 0.002, 0.002))], r4(k['u0']), r4(k['v0']), r4(k['u1']), r4(k['v1']), k['x'], k['y'], k['w'], k['h']] for k in L])
J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = struct.pack('<I', len(J)) + J + pic + vol + bit; os.makedirs(ROOT + '/assets/light', exist_ok=True); open(f'{ROOT}/assets/light/{PLACE}.lit', 'wb').write(out); print('pictures', len(pic), 'air', len(vol), 'which', len(bit), 'places', len(J), 'all', len(out))
D = {os.path.basename(f)[:-4]: hashlib.md5(open(f, 'rb').read()).hexdigest()[:10] for f in sorted(glob.glob(ROOT + '/assets/light/*.lit'))}
open(ROOT + '/js/lightpacks.js', 'w').write("// (written by tools/light/pack.py: each house's light, and the fingerprint of its file)\nexport const LIGHT = { " + ', '.join(f"{k}: '{v}'" for k, v in D.items()) + ' };\n')
if os.environ.get('SEE'): Image.fromarray(P8).save(os.environ['SEE'] + '_pic.png'); Image.fromarray(V8).save(os.environ['SEE'] + '_air.png')
