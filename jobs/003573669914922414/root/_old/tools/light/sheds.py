# A LIGHT ON IN THE SHED. The light out of doors (out.py, outpack.py) only follows the sky and the sun, so a shed out there with its bulb on was as black as a cupboard. This follows the bulb round the
# inside of it, with a bit of what comes in at the door, and adds that to the two files the game already reads (js/lightout.js): the pictures of its walls, bench and floor, and the air in it.
# AND THE DEEPEST SHADE, UP A LITTLE. Out of doors the shade's up to forty times darker than the sun beside it, as it really is, but eyes make allowances and a screen can't: the decking under the awning came out
# all but black. So the darker it is the more it's lifted (LIFT: at most so much more light, and how fast that goes as it gets lighter). What's in the sun, or in open shade, stays as it was.
# It costs the game nothing: they're the same files, about the same size.
#   python sheds.py bake <samples> <out.npz>       follow the bulb (a minute or two)
#   python sheds.py pack <out.npz> [from=<folder with the files as they were>]      add it (to the files as outpack.py left them: not to ones this has already been at)
#   python sheds.py lift sandybay [from=...]      just the deepest shade up a little, for a place with no shed you can go in
# After outpack.py's been run again, run pack again.
import sys, os, json, io, struct, hashlib, re; import numpy as np; from PIL import Image; from scipy import ndimage; A = sys.argv[1:]; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = os.path.dirname(os.path.dirname(HERE))
# (its inside, its bulb, how bright: one number for what comes straight from it and once or twice off the walls, one for the soft light that's everywhere in a small room, and their colours. ridge: where the roof's highest, how high, how high at the walls, how far to them)
SHEDS = [dict(place='tewkes', x=(6.875, 9.13), z=(-17.216, -14.068), top=2.0, bulb=(8.0025, 1.80, -15.642), r=0.05, c=(1.0, 0.86, 0.66), direct=float(os.environ.get('DIRECT', 3.0)), soft=float(os.environ.get('SOFT', 0.5)), day=(0.86, 0.95, 1.0), door=(-14.068, float(os.environ.get('DOOR', 0.35)), 1.1), ridge=(-15.642, 2.6, 2.0, 1.78))]
LIFT = [float(v) for v in os.environ.get('LIFT', '2.0,0.42').split(',')]; lifted = lambda E: E * (1 + LIFT[0] * np.exp(-(E @ np.array([0.3, 0.55, 0.15])) / LIFT[1]))[..., None]
unsrgb = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4); srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - 0.055)
def read(f): d = open(f, 'rb').read(); n = struct.unpack('<I', d[:4])[0]; return json.loads(d[4:4 + n]), d[4 + n:]
def pic(b): return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))
def webp(a, q): f = io.BytesIO(); Image.fromarray(a).save(f, 'WEBP', quality=q, method=6, exact=True, alpha_quality=60); return f.getvalue()
def inside(j, s):
    """which of the flat things are in there, and the sheets of dots for them"""
    x0, x1, z0, z1 = *s['x'], *s['z']; o = []
    for i, c in enumerate(j['charts']):
        ax, sg, at, u0, v0, u1, v1 = c[:7]; a, b = [q for q in range(3) if q != ax]; lo = np.zeros(3); hi = np.zeros(3); lo[ax] = hi[ax] = at; lo[a], lo[b], hi[a], hi[b] = u0, v0, u1, v1; m = (lo + hi) / 2; e = 0.012
        if not (x0 - 0.06 < m[0] < x1 + 0.07 and z0 - 0.06 < m[2] < z1 + 0.06 and hi[1] < s['ridge'][1] + 0.05): continue
        if ax == 0 and not (at < m[0] + 1 and (x0 - e < at < x1 + e or (at > x1 and sg < 0 and u0 >= s['top'] - 0.05))): continue      # (and the far gable, which is seen from inside)
        if ax == 2 and not (z0 - e < at < z1 + e): continue
        if ax == 1 and at > s['top']: continue
        o.append(i)
    return o
air = lambda j: (lambda a: (a['box'][0] + (np.arange(a['n'][0]) + .5) * (a['box'][1] - a['box'][0]) / a['n'][0], a['box'][4] + a['box'][5] * ((np.arange(a['n'][1]) + .5) / a['n'][1]) ** 2, a['box'][2] + (np.arange(a['n'][2]) + .5) * (a['box'][3] - a['box'][2]) / a['n'][2]))(j['air'])
def cells(j, s): X, Y, Z = air(j); r = s['ridge']; roof = lambda z: r[1] - (r[1] - r[2]) * abs(z - r[0]) / r[3]; return [(i, y, k) for i in range(len(X)) if s['x'][0] < X[i] < s['x'][1] for y in range(len(Y)) for k in range(len(Z)) if s['z'][0] < Z[k] < s['z'][1] and Y[y] < roof(Z[k]) - 0.03]
def floor(j, s): n = j['near']; d = (n[2] - n[0]) / n[6]; i0, i1, k0, k1 = [int(round(v)) for v in ((s['x'][0] - n[0]) / d, (s['x'][1] - n[0]) / d, (s['z'][0] - n[1]) / d, (s['z'][1] - n[1]) / d)]; return i0, k0, i1 - i0, k1 - k0, d
def bake(spp, out):
    from out import baker, P0; b = baker(); bpy, S, ob, m = b.build([]); S.cycles.samples = spp; S.cycles.seed = 3; r = {}
    for l in list(bpy.data.lights): bpy.data.lights.remove(l)
    for n, s in enumerate(SHEDS):
        j, _ = read(f'{ROOT}/assets/light/{s["place"]}_out.lo.lit'); l = bpy.data.lights.new('p', 'POINT'); l.energy = 40.0; l.color = (1, 1, 1); l.shadow_soft_size = s['r']; q = bpy.data.objects.new('p', l); p = s['bulb']; q.location = (p[0], -p[2], p[1]); S.collection.objects.link(q)
        P, U, at, y = [], [], [], 0; W = 256; T = [(('c', i), *b.sheet(c[0], c[1], c[2] + c[1] * 0.003, *c[3:7]), c[9], c[10]) for i in inside(j, s) for c in [j['charts'][i]]]
        i0, k0, w, h, d = floor(j, s); T.append((('floor',), *b.sheet(1, 1, 0.034, j['near'][0] + i0 * d, j['near'][1] + k0 * d, j['near'][0] + (i0 + w) * d, j['near'][1] + (k0 + h) * d), w, h)); H = sum(t[4] + 1 for t in T) + 8; C = cells(j, s); X, Y, Z = air(j); y = 0
        for t in T: P.append(t[1]); U.append(t[2] * [t[3], t[4]] + [0, y]); at.append((t[0], y, t[3], t[4])); y += t[4] + 1
        ya = y; rows = -(-len(C) * 6 // W); H = ya + rows
        for q_, (i, yy, k) in enumerate(C):
            for f, (ax, sg) in enumerate(b.AX): v = q_ * 6 + f; c = np.array([X[i], max(Y[yy], 0.06), Z[k]]); e = 0.01; P.append(c + b.sheet(ax, sg, 0, -e, -e, e, e)[0]); u, w_ = v % W, ya + v // W; U.append(np.array([[u, w_], [u + 1, w_], [u + 1, w_ + 1], [u, w_ + 1]], float))
        a = b.bake_picture(bpy, S, np.array(P), np.array(U) / [W, H], W, H, {'DIRECT', 'INDIRECT'}); q = bpy.data.lights.remove(l)
        for k, y, w, h in at: r[f'{n}_' + '_'.join(map(str, k))] = a[y:y + h, :w]
        r[f'{n}_cells'] = np.array(C); r[f'{n}_air'] = a[ya:].reshape(-1, 3)[:len(C) * 6].reshape(-1, 6, 3); f = r[f'{n}_floor']; print(s['place'], len(at), 'flat things', len(C), 'boxes of air; the floor', np.percentile(f.mean(-1), [5, 50, 95]).round(3), 'the air', r[f'{n}_air'].mean(-1).mean(0).round(3))
    np.savez_compressed(out, **r)
def pack(f, was, only=None):      # (only: a place with nothing to add but the lift)
    B = np.load(f) if f else {}; JS = f'{ROOT}/js/lightoutpacks.js'; js = open(JS).read()
    for n, s in enumerate([dict(place=only)] if only else SHEDS):
        P = s['place']; lo, lob = read(f'{was}/{P}_out.lo.lit'); hi, hib = read(f'{was}/{P}_out.hi.lit')
        if not only: fl = B[f'{n}_floor']; one = np.median(fl.mean(-1)); col, day = np.array(s['c']), np.array(s['day'])
        def add(e, z):      # (e: what the bulb gave there; z: how far back it is from the door)
            e = np.clip(e.mean(-1), 0, None) / one; e = np.minimum(e, 2.2 + 0.25 * (e - 2.2).clip(0)); return (e * s['direct'])[..., None] * col + s['soft'] * (col + 1) / 2 + (s['door'][1] * np.exp(-np.abs(s['door'][0] - z) / s['door'][2]))[..., None] * day
        put = []
        for i in [] if only else inside(lo, s):
            c = lo['charts'][i]; a, b = [q for q in range(3) if q != c[0]]; w, h = c[9], c[10]; e = ndimage.gaussian_filter(B[f'{n}_c_{i}'], (0.8, 0.8, 0)); z = np.full((h, w), c[2]) if c[0] == 2 else np.broadcast_to((c[4] + (np.arange(h) + .5) / h * (c[6] - c[4]))[:, None], (h, w)); put.append((c[7], c[8], add(e, z), False))
        if not only: i0, k0, w, h, d = floor(lo, s); put.append((lo['near'][4] + i0, lo['near'][5] + k0, add(ndimage.gaussian_filter(fl, (0.8, 0.8, 0)), np.broadcast_to((lo['near'][1] + (k0 + np.arange(h) + .5) * d)[:, None], (h, w))), True))
        def pictures(j, blob, half, q):
            W, H = j['size']; row, *ln = j['rows']; at = np.cumsum([0, *ln]); S = [pic(blob[at[i]:at[i + 1]]) for i in range(len(ln))]; im = np.concatenate(S).copy(); full = np.zeros((j['h'], j['w'], 3), 'f4'); full[:] = -1; dry = np.zeros((j['h'], j['w']), bool)
            for x, y, e, g in put:      # (a dot or two over the edges as well, so nothing dark's drawn in from beside it)
                e = np.pad(e, ((2, 2), (2, 2), (0, 0)), 'edge'); h, w = e.shape[:2]; y0, x0 = y - 2, x - 2; t = full[y0:y0 + h, x0:x0 + w]; new = t[..., 0] < 0; inner = np.zeros((h, w), bool); inner[2:-2, 2:-2] = True; k = inner | new
                if g: k = inner
                t[k] = e[k]; dry[y0:y0 + h, x0:x0 + w] |= k & g
            if half: m = full[..., 0] >= 0; f2 = np.where(m[..., None], full, 0); s4 = lambda a: a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]; cn = s4(m.astype('f4')); full = np.where(cn[..., None] > 0, s4(f2) / np.maximum(cn, 1)[..., None], -1); dry = s4(dry.astype('f4')) > 2
            m = full[..., 0] >= 0; E = lifted(unsrgb(im[..., :3] / 255.) * j['k']); E[m] += full[m]; r = np.random.default_rng(3).random(m.shape + (1,)); im[..., :3] = np.clip(srgb(np.clip(E / j['k'], 0, 1)) * 255 + r, 0, 255).astype('u1'); im[..., 3][dry] = 255; bits = []
            for i in range(len(ln)): bits.append(webp(im[i * row:(i + 1) * row], q))
            print('   strips were', ln, 'now', [len(b) for b in bits], 'brightest', float(E.max()), 'of', j['k']); j['rows'] = [row, *[len(b) for b in bits]]; return b''.join(bits)
        a = lo['air']; ap = np.asarray(Image.open(io.BytesIO(lob[a['at']:a['at'] + a['len']])).convert('RGB')).copy(); nx, ny, nz = a['n']; X, Y, Z = air(lo); V = lifted(unsrgb(ap / 255.) * a['k'])
        for (i, y, k), e in [] if only else zip(B[f'{n}_cells'], B[f'{n}_air']):
            e = add(e, np.full(6, Z[k]))
            for f in range(6): s_ = f * ny + y; r, c = divmod(s_, a['cols']); V[r * nz + k, c * nx + i] += e[f]
        ap = np.clip(srgb(np.clip(V / a['k'], 0, 1)) * 255 + .5, 0, 255).astype('u1')
        def write(name, j, blob): j = json.dumps(j, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); d = struct.pack('<I', len(j)) + j + blob; open(f'{ROOT}/assets/light/{name}', 'wb').write(d); print(name, len(d), 'bytes'); return hashlib.sha256(d).hexdigest()[:10]
        blob = pictures(lo, lob, True, 74); f = io.BytesIO(); Image.fromarray(ap).save(f, 'WEBP', quality=84, method=6); a['at'] = len(blob); a['len'] = len(f.getvalue()); fp = {'lo': write(f'{P}_out.lo.lit', lo, blob + f.getvalue()), 'hi': write(f'{P}_out.hi.lit', hi, pictures(hi, hib, False, 84))}
        js, k = re.subn(r'(\b' + P + r': )\{[^{}]*\}', lambda q: q.group(1) + json.dumps(fp).replace('"', "'"), js); assert k == 1
    open(JS, 'w').write(js); print(js.split('\n')[1])
if __name__ == '__main__':
    if A[0] == 'bake': bake(int(A[1]), A[2])
    else: was = next((a[5:] for a in A[2:] if a.startswith('from=')), f'{ROOT}/assets/light'); pack(None, was, A[1]) if A[0] == 'lift' else pack(A[1], was)
