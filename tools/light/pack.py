# The light, cleaned up and put in one small file for the game: python pack.py <place> <folder with what bake.py lit made> [name=weight ...]
#   weights: sky, sun, lamps, glow: how bright each lot is (the bakes are kept apart, so this is a matter of seconds). QP, QV: how finely the two pictures are kept (webp)
import sys, os, json, glob, io, gzip, struct, hashlib; import numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from house import *; from clean import clean; from even import even; from PIL import Image; from scipy import ndimage
#   python pack.py <place> <folder> night      THE SAME ROOMS AT NIGHT: a second mix of the same bakes, once the day's file's been made (house.py: night=). The windows are dark but for a bit of moon, the lamps and
#     fairy lights are left. It's laid out as the day's file is, dot for dot and box for box, and brightnesses are written against the day's own brightest, so the two can be mixed as they stand. What's the
#     same for both (where each flat thing is, which boxes have any light in them, how much sun) isn't in it: that's the day file's
PLACE, DIR = sys.argv[1], sys.argv[2]; NIGHT = 'night' in sys.argv[3:]; H = PLACES[PLACE]; H = {**H, **H['night']} if NIGHT else H; ROOT = os.path.dirname(os.path.dirname(HERE)); META = json.load(open(f'{WORK}/{PLACE}.json')); W = dict(H['mix']); W.update({k: v for k, v in (a.split('=') for a in sys.argv[3:] if '=' in a)})
def colour(w):
    """'1.5' or '1.5:r,g,b'"""
    if not isinstance(w, str): return np.array(w if isinstance(w, (list, tuple)) else [w] * 3, 'f4')
    a = w.split(':'); return float(a[0]) * np.array([float(v) for v in a[1].split(',')] if len(a) > 1 else [1, 1, 1], 'f4')
GRAIN = np.array([0.3, 0.55, 0.15], 'f4')
def total(kind, grain=False, mix=None):
    """all the goes at each lot of lights, and all the lots together. grain: how unsure each dot is, too (how far one go is from the next), and a stray spark that only one of them saw is left out"""
    o = 0; v = 0
    for k, w in (mix or W).items():
        L = sorted(f for f in glob.glob(f'{DIR}/{k}_*_{kind}.np[yz]'))
        if not L: print('no', k, kind); continue
        s = np.stack([kept(f) for f in L]); n = len(L); c = colour(w)
        if n > 2:
            l = s.max(-1); hi = l.argmax(0); top = np.take_along_axis(s, hi[None, ..., None], 0)[0]; rest = (s.sum(0) - top) / (n - 1); odd = np.take_along_axis(l, hi[None], 0)[0] > 4 * rest.max(-1) + 0.05; np.put_along_axis(s, hi[None, ..., None], np.where(odd[..., None], rest, top)[None], 0)
        a = s.mean(0) * c; o = o + a
        if grain: b = (s * c) @ GRAIN; v = v + (b.var(0, ddof=1) / n if n > 1 else (0.3 * b[0]) ** 2)
        print('  ', k, kind, n, 'goes, middling', round(float(np.median(a @ GRAIN)), 3), 'on average', round(float((a @ GRAIN).mean()), 3))
    if H.get('tame'):      # (a room lit by warm lamps looks nearly white to anybody in it: how far each dot's light is from grey, reined in)
        l = np.maximum(o @ GRAIN, 1e-6)[..., None]; q = np.maximum(o / l, 0.02) ** float(os.environ.get('TAME', H['tame'])); o = l * q / (q @ GRAIN)[..., None]
    return (o, v) if grain else o
srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - 0.055)
pl = np.load(f'{WORK}/{PLACE}.plan.npz'); L = json.load(open(f'{WORK}/{PLACE}.plan.json')); mask = pl['mask']; h, w = mask.shape
def fill(a, ok, n):
    """whatever isn't lit takes after what's next to it"""
    a = a * ok[..., None]; k = ok.astype('f4')
    for _ in range(n):
        s = np.stack([ndimage.uniform_filter(a[..., c], 3, mode='constant') for c in range(3)], -1); t = ndimage.uniform_filter(k, 3, mode='constant'); new = (k == 0) & (t > 1e-6); a[new] = s[new] / t[new][:, None]; k[new] = 1
    return a, k > 0
# ---------------- the sun itself, in at the windows (every door left open), with the soft edge it has. On the flat things it's on their picture; everything else has it as you play, wherever the air has any
def sunny():
    f = f'{WORK}/{PLACE}.sun.npz'
    if os.path.exists(f) and os.path.getmtime(f) > os.path.getmtime(f'{WORK}/{PLACE}.plan.npz'): z = np.load(f); return z['flat'], z['air']
    import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree; m, P, C, what, mesh = load(PLACE); P = P[solid(m, P, C, what, mesh)]; T = BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), np.arange(len(P) * 3).reshape(-1, 3).tolist(), all_triangles=True); d = np.array(m['sun']['dir']); a = np.cross(d, [0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(a, d); R = np.tan(np.radians(0.7)); V = [Vector(d + (a * np.cos(q) + b * np.sin(q)) * R * z) for q, z in ((0.3, 0.35), (1.6, 0.9), (2.9, 0.6), (4.1, 0.95), (5.3, 0.7))]; free = lambda p, v: T.ray_cast(Vector(p), v, 60)[0] is None
    o = np.zeros((h, w), 'f4')
    for k in L:
        c = d[k['ax']] * k['sg']
        if c <= 0: continue
        u, q = [z for z in range(3) if z != k['ax']]; g = mask[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]; p = np.zeros(3); p[k['ax']] = k['at'] + k['sg'] * 0.004; pt = lambda y, x: (p.__setitem__(u, k['u0'] + x / k['w'] * (k['u1'] - k['u0'])), p.__setitem__(q, k['v0'] + y / k['h'] * (k['v1'] - k['v0'])), p)[2]
        # (a quick look at every third dot; then properly all round wherever it's found)
        some = np.zeros(g.shape, bool)
        for y, x in zip(*np.nonzero(g)):
            if (y % 3 == 1 or g.shape[0] < 4) and (x % 3 == 1 or g.shape[1] < 4) and free(pt(y + 0.5, x + 0.5), V[0]): some[y, x] = True
        if not some.any(): continue
        some = ndimage.binary_dilation(some, np.ones((9, 9))) & g
        for y, x in zip(*np.nonzero(some)): o[k['y'] + y, k['x'] + x] = c * sum(free(pt(y + e, x + f_), v) for v, e, f_ in zip(V, (0.2, 0.8, 0.5, 0.3, 0.7), (0.7, 0.3, 0.5, 0.2, 0.8))) / 5
    x0, x1, y0, y1, z0, z1 = H['box']; nx, ny, nz = [int(v) for v in pl['size']]; ce = np.array([(x1 - x0) / nx, (y1 - y0) / ny, (z1 - z0) / nz]); A = np.zeros((nx, ny, nz), 'f4')
    for q in np.argwhere(pl['air']):
        c = np.array([x0, y0, z0]) + (q + 0.5) * ce; A[tuple(q)] = np.mean([free(c + ce * e, V[2]) for e in ((0, 0, 0), (0.4, 0.4, 0.4), (-0.4, 0.4, -0.4), (0.4, -0.4, -0.4), (-0.4, -0.4, 0.4))])
    np.savez_compressed(f, flat=o, air=A); return o, A
SUNF, SUNA = sunny(); SUNC = np.array(META['sun']['c'], 'f4') * META['sun']['i'] * np.array(H.get('moon', 1), 'f4'); print('the sun gets to', round(float((SUNF > 0).sum() / mask.sum()), 3), 'of the flat things and', round(float((SUNA[pl['air']] > 0).mean()), 3), 'of the air')
# ---------------- the flat things
A, V = total('flat', True); own = np.zeros((h, w), int); rng = np.random.default_rng(3); inn = np.zeros((h, w), bool); lit = mask & ((total('flat', mix=dict(PLACES[PLACE]['mix'])) if NIGHT else A).max(-1) > 0.006)      # (no light at all, in any of the goes: it's inside or behind something, so what's there never shows, only a hair of it beside whatever's in front. At night: what gets none in the daytime, as plenty that can be seen is all but dark)
for i, k in enumerate(L):      # (dots right beside something that covers the rest are half under it: they take after the next ones out)
    s = np.s_[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]; g = lit[s]; e = ndimage.binary_erosion(g, np.ones((3, 3)), border_value=1) if min(g.shape) > 4 else g; inn[s] = e if e.any() else g; own[s] = np.where(inn[s], i + 1, 0)
if not os.environ.get('RAW'): A = even(A, V, own)
F = np.zeros_like(A)
for i, k in enumerate(L):      # (each on its own, so nothing spreads from one to the next)
    s = np.s_[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1]; ok = np.zeros((k['h'] + 2, k['w'] + 2), bool); ok[1:-1, 1:-1] = inn[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]; F[s], ok = fill(A[s].copy(), ok, 12); own[s] = i + 1 if ok.any() else 0; F[s][~ok] = np.median(F[s][ok], 0) if ok.any() else 0      # (what can't be seen's the middling light of the rest: a hair of it can show at a join between two walls)
def whole(F):
    """the last clean: a surface at a time, with plenty of itself all round it, so none has the next one's light in it"""
    B = F.copy(); big = [k for k in L if k['w'] * k['h'] > 900 and min(k['w'], k['h']) > 11]
    for k in big: s = np.s_[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1]; q = F[s]; p = [(min(16, n - 1),) * 2 for n in q.shape[:2]]; c = clean(np.pad(q, [*p, (0, 0)], 'reflect')); B[s] = c[p[0][0]:p[0][0] + q.shape[0], p[1][0]:p[1][0] + q.shape[1]]
    return np.maximum(B, 0)
B = whole(F) if not os.environ.get('RAW') else F; 
for ax, sg, a, b, c in H.get('tint', []):
    for k in L:
        if k['ax'] == ax and k['sg'] == sg and a < k['at'] < b: B[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1] *= np.array(c, 'f4')
# (a room that comes out brighter or darker than anybody'd have it, small and white all over, or with no window: every dot and every box of air in it, times so much. Two rooms meet in the thickness of the wall)
# (soft: where a room runs straight on into the next with no wall between, how many metres it changes over, or there'd be a line across the floor)
def ROOM(x, z):
    o = np.ones(np.broadcast(x, z).shape, 'f4')
    for a, b, c, d, k, *soft in H.get('rooms', []):
        if soft: q = np.minimum(np.minimum(x - a, c - x), np.minimum(z - b, d - z)) / soft[0] + 0.5; q = np.clip(q, 0, 1); o *= (1 + (k - 1) * q * q * (3 - 2 * q)).astype('f4')
        else: np.multiply(o, k, out=o, where=(x > a) & (x < c) & (z > b) & (z < d))
    return o
for k in L if H.get('rooms') else []:
    s = np.s_[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1]; u, q = [z for z in range(3) if z != k['ax']]; p = [None] * 3; p[k['ax']] = np.array([[k['at'] + k['sg'] * 0.03]]); p[u] = (k['u0'] + (np.arange(k['w'] + 2) - 0.5) / k['w'] * (k['u1'] - k['u0']))[None]; p[q] = (k['v0'] + (np.arange(k['h'] + 2) - 0.5) / k['h'] * (k['v1'] - k['v0']))[:, None]; B[s] *= np.broadcast_to(ROOM(np.clip(p[0], *sorted((k['u0'], k['u1']))) if u == 0 else p[0], np.clip(p[2], *sorted((k['v0'], k['v1']))) if q == 2 else p[2]), (k['h'] + 2, k['w'] + 2))[..., None]
B = B + SUNF[..., None] * SUNC      # (the sun's own light: worked out dot by dot, so there's no grain in it)
if H.get('joins'):      # (where two pieces of a wall or a floor meet end to end, their ends are shut in and dark, and a hair of that shows down the join: they take the light of the face they come up to)
    R4 = lambda k: k['full']; size = lambda f: (f[2] - f[0]) * (f[3] - f[1]); J = set()
    for i, a in enumerate(L):
        for j, b in enumerate(L):
            if a['sg'] == 1 and b['sg'] == -1 and a['ax'] == b['ax'] and abs(a['at'] - b['at']) < 0.004:
                f, g = R4(a), R4(b); u, v = min(f[2], g[2]) - max(f[0], g[0]), min(f[3], g[3]) - max(f[1], g[1])
                if u > 0 and v > 0 and u * v > 0.7 * max(size(f), size(g)): J |= {i, j}
    C = B.copy(); done = 0
    for i in sorted(J):
        k = L[i]; o = [q for q in range(3) if q != k['ax']]; X, Y = np.meshgrid(np.arange(-1, k['w'] + 1), np.arange(-1, k['h'] + 1)); p = np.zeros((*X.shape, 3)); p[..., k['ax']] = k['at']; p[..., o[0]] = k['u0'] + (np.clip(X, 0, k['w'] - 1) + 0.5) / k['w'] * (k['u1'] - k['u0']); p[..., o[1]] = k['v0'] + (np.clip(Y, 0, k['h'] - 1) + 0.5) / k['h'] * (k['v1'] - k['v0'])
        near = np.full(X.shape, 0.045); got = B[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1].copy()
        for j, q in enumerate(L):
            if j in J or q['ax'] == k['ax']: continue
            a, b = [t for t in range(3) if t != q['ax']]; f = R4(q); d = np.abs(p[..., q['ax']] - q['at']); ok = (d < near) & (p[..., a] > f[0] - 0.03) & (p[..., a] < f[2] + 0.03) & (p[..., b] > f[1] - 0.03) & (p[..., b] < f[3] + 0.03)
            if not ok.any(): continue
            x = np.clip(((p[..., a] - q['u0']) / (q['u1'] - q['u0']) * q['w']).astype(int), 0, q['w'] - 1) + q['x']; y = np.clip(((p[..., b] - q['v0']) / (q['v1'] - q['v0']) * q['h']).astype(int), 0, q['h'] - 1) + q['y']; got[ok] = B[y, x][ok]; near = np.where(ok, d, near)
        C[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1] = got; own[k['y'] - 1:k['y'] + k['h'] + 1, k['x'] - 1:k['x'] + k['w'] + 1] = i + 1; done += (near < 0.045).any()
    B = C; print('joins', len(J), 'of which filled', done)
ii = ndimage.distance_transform_edt(own == 0, return_distances=False, return_indices=True); B = B[ii[0], ii[1]]      # (and nowhere on the picture's black)
if NIGHT: d = open(f'{ROOT}/assets/light/{PLACE}.lit', 'rb').read(); DAY = json.loads(d[4:4 + struct.unpack('<I', d[:4])[0]]); assert (DAY['pic']['w'], DAY['pic']['h'], DAY['n']) == (w, h, [int(v) for v in pl['size']]), 'the day file is from another plan'
kp = DAY['pic']['k'] if NIGHT else float(min(np.percentile(B[mask], 99.9), H.get('top', 5.0))); print('pictures', w, h, 'brightest', kp, 'middling', np.median(B[mask]).round(3), B[mask].mean(0).round(3))
rnd = rng.random((h, w, 1)); P8 = np.clip(srgb(np.clip(B / kp, 0, 1)) * 255 + rnd, 0, 255).astype('u1')      # (a grain finer than one step, so big soft shades don't show their steps)
# ---------------- the air
air = pl['air']; nx, ny, nz = [int(v) for v in pl['size']]; G = np.zeros((6, nx, ny, nz, 3), 'f4'); G[:, air] = np.moveaxis(total('air'), 1, 0); dist = pl['dist'].astype('f4')
# (a gap with something close on both sides, between a coat and the wall or two things on a shelf: what's there takes the light of the room in front, not what little gets down the gap)
tight = air & ((dist[0] + dist[1] < 0.3) | (dist[4] + dist[5] < 0.3))
if META.get('tree') and any(q['name'] == 'the tree' for q in META['meshes']):      # (nor in the tree: how much of the room gets in to each sprig's the tree's own)
    b = H['box']; X, Y, Z = np.meshgrid(*[b[2 * i] + (np.arange(n) + 0.5) * (b[2 * i + 1] - b[2 * i]) / n for i, n in enumerate((nx, ny, nz))], indexing='ij'); tight |= air & (np.hypot(X - META['tree']['x'], Z - META['tree']['z']) < 0.66 * np.clip(1.1 - (Y - H.get('floor', 0.0)) / 2.3, 0, 1)) & (Y - H.get('floor', 0.0) > 0.25)
ai0 = air; air = air & ~tight; print('gaps', int(tight.sum()))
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
if 'tintup' in H: a, c = H['tintup']; G[3] = G[3] * np.where((H['box'][2] + (np.arange(ny) + 0.5) * (H['box'][3] - H['box'][2]) / ny > a)[None, :, None, None], np.array(c, 'f4'), np.float32(1))
if H.get('rooms'): b = H['box']; q = ROOM((b[0] + (np.arange(nx) + 0.5) * (b[1] - b[0]) / nx)[:, None], (b[4] + (np.arange(nz) + 0.5) * (b[5] - b[4]) / nz)[None]); G *= q[None, :, None, :, None]
for x, a, b, z, r, c in H.get('shade', []):      # (a lit lampshade: the air right round it's as bright as its cloth is with the bulb behind it, whichever way that faces)
    q = [H['box'][2 * i] + (np.arange(n) + 0.5) * (H['box'][2 * i + 1] - H['box'][2 * i]) / n for i, n in enumerate((nx, ny, nz))]; X, Y, Z = np.meshgrid(*q, indexing='ij'); k = np.clip((r + 0.26 - np.hypot(X - x, Z - z)) / 0.13, 0, 1) * np.clip((Y - a + 0.15) / 0.1, 0, 1) * np.clip((b + 0.15 - Y) / 0.1, 0, 1)
    for f in range(6): g = G[f]; g += (np.maximum(g, np.array(c, 'f4')) - g) * (k * ok6[f])[..., None]
if NIGHT:      # (the boxes go a little way out through the walls, to where the gate and the posts by the back door are: they take the light out there, as it is at night, or they'd be lit up by the rooms)
    o = np.stack(np.meshgrid(*[H['box'][2 * i] + (np.arange(n) + 0.5) * (H['box'][2 * i + 1] - H['box'][2 * i]) / n for i, n in enumerate((nx, ny, nz))], indexing='ij'), -1); far = ~inside({**META, 'rects': META.get('rects') or H.get('rects')}, o[..., 0], o[..., 2], 0.18); d = open(f'{ROOT}/assets/light/{PLACE}_out.lo.lit', 'rb').read(); n = struct.unpack('<I', d[:4])[0]; a = json.loads(d[4:4 + n])['air']; n += 4 + a['at']; q = np.asarray(Image.open(io.BytesIO(d[n:n + a['len']])).convert('RGB')) / 255.0; q = np.where(q <= 0.04045, q / 12.92, ((q + 0.055) / 1.055) ** 2.4) * a['k']; ax, ay, az = a['n']; b = a['box']
    for f, (i, sg) in enumerate(DIRS): c = o[far].copy(); c[:, i] += sg * (0.1 if i == 1 else 0.25); t = lambda v, lo, hi: np.clip((v - lo) / (hi - lo), 0, 1); T = np.stack([np.stack([q[(f * ay + y) // a['cols'] * az:, (f * ay + y) % a['cols'] * ax:][:az, :ax].transpose(1, 0, 2) for y in range(ay)], 1)[..., e] for e in range(3)]); at = [t(c[:, 0], b[0], b[1]) * ax - 0.5, np.sqrt(t(c[:, 1], b[4], b[5])) * ay - 0.5, t(c[:, 2], b[2], b[3]) * az - 0.5]; G[f][far] = np.stack([ndimage.map_coordinates(T[e], at, order=1, mode='nearest') for e in range(3)], -1) * np.array(H['outside'], 'f4')
    print('out through the walls', int((far[None] & ok6).sum()), 'boxes, middling', np.median(G[far[None] & ok6] @ GRAIN).round(3) if (far[None] & ok6).any() else '-')
kv = DAY['vol']['k'] if NIGHT else float(min(np.percentile(G[:, air], 99.95), H.get('top', 5.0) * 1.4)); print('air', nx, ny, nz, 'brightest', kv, 'middling', np.median(G[:, air]).round(3), 'six ways', G[:, air].mean((1, 2)).round(3)); cols = 16; n = 6 * ny; rows = -(-n // cols); V = np.zeros((rows * nz, cols * nx, 3), 'f4')
for f in range(6):
    g = G[f]; k = ok6[f].copy()
    g = grow(g.copy(), k, 10)      # (what's never looked at takes after what is, so the picture squeezes small)
    for y in range(ny): i = f * ny + y; r, c = i // cols, i % cols; V[r * nz:(r + 1) * nz, c * nx:(c + 1) * nx] = g[:, y].transpose(1, 0, 2)
V8 = np.clip(srgb(np.clip(V / kv, 0, 1)) * 255 + 0.5, 0, 255).astype('u1'); bits = (sum((ok6[f].astype('u1') << f) for f in range(6)) + np.round(SUNA * 3).astype('u1') * 64).transpose(1, 2, 0)      # (y, z, x)
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
pic = webp(P8, int(os.environ.get('QP', 90))); vol = webp(V8, int(os.environ.get('QV', 92))); bit = gzip.compress(bits.tobytes(), 9, mtime=0); r4 = lambda v: round(float(v), 4)
if NIGHT:
    md5 = lambda f: hashlib.md5(open(f, 'rb').read()).hexdigest()[:10]; f = f'{ROOT}/assets/light/{PLACE}_night.lit'; j = dict(of=md5(f'{ROOT}/assets/light/{PLACE}.lit'), n=[nx, ny, nz], pic=dict(w=w, h=h, k=kp, at=0, len=len(pic)), vol=dict(cols=cols, k=kv, at=len(pic), len=len(vol))); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(f, 'wb').write(struct.pack('<I', len(J)) + J + pic + vol); print('pictures', len(pic), 'air', len(vol), 'all', os.path.getsize(f))
    open(ROOT + '/js/lightnights.js', 'w').write("// (written by tools/light/pack.py <place> <folder> night: each house's light at night, the fingerprint of its file, and of the day's file it goes with: with any other it's no use)\nexport const NIGHTS = { " + ', '.join(f"{os.path.basename(q)[:-10]}: {{ v: '{md5(q)}', of: '{json.loads(open(q, 'rb').read(4096)[4:4 + struct.unpack('<I', open(q, 'rb').read(4))[0]])['of']}' }}" for q in sorted(glob.glob(ROOT + '/assets/light/*_night.lit'))) + ' };\n')
    if os.environ.get('SEE'): Image.fromarray(P8).save(os.environ['SEE'] + '_npic.png'); Image.fromarray(V8).save(os.environ['SEE'] + '_nair.png')
    sys.exit()
j = dict(box=list(H['box']), n=[nx, ny, nz], push=H.get('push', 0.05), relief=H.get('relief', 1.0), pic=dict(w=w, h=h, k=r4(kp), at=0, len=len(pic)), vol=dict(cols=cols, k=r4(kv), at=len(pic), len=len(vol)), bits=dict(at=len(pic) + len(vol), len=len(bit)), charts=[[k['ax'], k['sg'], r4(k['at']), *[r4(v + d) for v, d in zip(k['full'], (-0.002, -0.002, 0.002, 0.002))], r4(k['u0']), r4(k['v0']), r4(k['u1']), r4(k['v1']), k['x'], k['y'], k['w'], k['h'], int((SUNF[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']] > 0).any())] for k in L])
J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); out = struct.pack('<I', len(J)) + J + pic + vol + bit; os.makedirs(ROOT + '/assets/light', exist_ok=True); open(f'{ROOT}/assets/light/{PLACE}.lit', 'wb').write(out); print('pictures', len(pic), 'air', len(vol), 'which', len(bit), 'places', len(J), 'all', len(out))
D = {os.path.basename(f)[:-4]: hashlib.md5(open(f, 'rb').read()).hexdigest()[:10] for f in sorted(glob.glob(ROOT + '/assets/light/*.lit')) if '_out.' not in f and '_night.' not in f}      # (the light out of doors has a list of its own: outpack.py)
open(ROOT + '/js/lightpacks.js', 'w').write("// (written by tools/light/pack.py: each house's light, and the fingerprint of its file)\nexport const LIGHT = { " + ', '.join(f"{k}: '{v}'" for k, v in D.items()) + ' };\n')
if os.environ.get('SEE'): Image.fromarray(P8).save(os.environ['SEE'] + '_pic.png'); Image.fromarray(V8).save(os.environ['SEE'] + '_air.png')
