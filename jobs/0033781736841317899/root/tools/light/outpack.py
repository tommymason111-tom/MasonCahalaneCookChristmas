# The light out of doors, cleaned up, weathered and put in small files for the game (js/lightout.js): python outpack.py <folder with what out.py lit made>  [place=sandybay_out]  [sky=how much of the sky's light, one number or red,green,blue]  [sun=red,green,blue]
#   Tewkes Road: sky=1.03,1,0.985 sun=5.9,4.85,3.6 (plenty of light in the shade, off all that white cloud: a shaded lawn looks two thirds as bright as one with no shade at all)
#   assets/light/tewkes_out.lo.lit: the air, and the pictures at half size: comes with the house. tewkes_out.hi.lit: the pictures full size, which follow once you're in (not on a phone)
#   Then, for Tewkes Road: python sheds.py pack <the shed's bulb, from sheds.py bake> (a light on in the shed, and the deepest shade up a little)
# The weather's in the same pictures, since it costs nothing there: rain down the walls under the sills and splashed up from the ground, green in the damp corners, grit in the gutter, the damp
# drying off the road in patches. How wet the ground is goes in the pictures' fourth part, and the game shines the sky in it.
import sys, os, json, glob, io, struct, hashlib, math; import numpy as np; A = sys.argv[1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy; from out import *; from clean import clean; from PIL import Image, ImageDraw; from scipy import ndimage; from mathutils import Vector
DIR = A[0]; ROOT = os.path.dirname(os.path.dirname(HERE)); opt = dict(a.split('=') for a in A[1:]); SKYK = np.array([float(v) for v in opt.get('sky', '1').split(',')], 'f4'); TEW = P0 == 'tewkes_out'; SUNC = np.array([float(v) for v in opt.get('sun', '4.4,3.65,2.8').split(',')], 'f4'); QH, QL, QA = int(opt.get('qh', 80)), int(opt.get('ql', 70)), int(opt.get('qa', 82)); WEAR = float(opt.get('wear', 1))
srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - 0.055); rng = np.random.default_rng(7)
def got(name, part): L = sorted(glob.glob(f'{DIR}/{name}_{part}_*.npz')); print('  ', name, part, len(L), 'goes'); return sum(kept(f) for f in L) / len(L)
def noise(shape, size, b=1.6, seed=0):
    """soft blotches (size: the biggest, in dots), nought in the middle, one either way"""
    g = np.random.default_rng(seed); fy, fx = np.meshgrid(np.fft.fftfreq(shape[0]), np.fft.fftfreq(shape[1]), indexing='ij'); k = np.hypot(fy, fx) * size; f = np.where(k > 0, 1 / np.maximum(k, 1) ** b, 0); a = np.fft.ifft2(np.fft.fft2(g.normal(size=shape)) * f).real; return (a / a.std()).astype('f4')
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
POND = (0.22, -17.3, 3.27, -15.83); M, P, C, what, mesh = load(P0); OK = solid(M, P, C, what, mesh); SURF = [q['surf'] for q in M['meshes']]
# ---------------- the ground
def ground(G, part, seed):
    w, h = int(round((G['x1'] - G['x0']) / G['dot'])), int(round((G['z1'] - G['z0']) / G['dot'])); d = G['dot']; sky, sun, back = [got(n, part) for n in ('sky', 'sun', 'back')]
    # (what's lying there: which surface, drawn from the lowest up; and where there's something standing on it, or a room, which takes after what's beside it)
    lo = OK & (P[:, :, 1].max(1) < 0.05); I = np.nonzero(lo)[0]; I = I[np.argsort(P[I, :, 1].mean(1), kind='stable')]; im = Image.new('L', (w, h), 0); dr = ImageDraw.Draw(im); names = sorted(set(SURF)); q = (P[I][:, :, [0, 2]] - [G['x0'], G['z0']]) / d; N = np.cross(P[I, 1] - P[I, 0], P[I, 2] - P[I, 0]); fl = np.abs(N[:, 1]) > 0.98 * np.linalg.norm(N, axis=1)
    for t, i, k in zip(q, I, fl):
        if k: dr.polygon([tuple(v) for v in t], fill=names.index(SURF[mesh[i]]) + 1)
    im = np.asarray(im); on = lambda *n: np.isin(im, [names.index(v) + 1 for v in n if v in names])
    dark = sky.max(-1) < 0.02 * np.median(sky); X, Z = np.meshgrid(G['x0'] + (np.arange(w) + 0.5) * d, G['z0'] + (np.arange(h) + 0.5) * d); ins = inside(M, X, Z, -0.02); shut = ndimage.binary_dilation(dark, iterations=1) | ins | (TEW & ((abs(Z - 8.72) < 0.11) | (abs(Z - 15.48) < 0.11)))      # (the kerbs: a stone's as light as what's either side of it, not as dark as it is underneath)
    def fill(a): ii = ndimage.distance_transform_edt(shut, return_distances=False, return_indices=True); return a[ii[0], ii[1]]
    sky, sun, back = [clean(np.ascontiguousarray(fill(a))) for a in (sky, sun, back)]; E = sky * SKYK + (sun + back) * SUNC; open_ = np.clip(sky @ np.array([0.3, 0.55, 0.15], 'f4') / np.percentile(sky @ np.array([0.3, 0.55, 0.15], 'f4'), 95), 0, 1)
    m = 1 / d; n1, n2, n3, n4 = noise((h, w), 3.0 * m, 1.5, seed), noise((h, w), 0.6 * m, 1.3, seed + 1), noise((h, w), 9 * m, 1.8, seed + 2), noise((h, w), 0.22 * m, 1.0, seed + 3); road, pave, drive, slab, grass = on('tarmac', 'road'), on('pave'), on('drive', 'paving'), on('slab', 'pslab'), on('grass', 'frost', 'astro', 'turf', 'lawn'); print('   ', part, 'road', road.mean().round(3), 'pavement', pave.mean().round(3), 'drive', drive.mean().round(3), 'slab', slab.mean().round(3), 'grass', grass.mean().round(3), 'other', [(names[i - 1], round(float((im == i).mean()), 4)) for i in np.unique(im) if i])
    corner = np.clip(1 - open_, 0, 1); T = np.ones((h, w, 3), 'f4'); wet = np.zeros((h, w), 'f4'); hard = road | pave | drive | slab
    def tint(mask, k, col): np.multiply(T, 1 + (np.array(col, 'f4') - 1) * np.clip(k, 0, 1)[..., None] * mask[..., None], out=T)
    if WEAR:
        # the road: a bit paler where the wheels go, grit and damp in the gutter, damp drying in patches
        dr_ = ndimage.distance_transform_edt(road) * d; along = lambda a: ndimage.gaussian_filter1d(a, 1.4 * m, axis=1); lanes = sum(np.exp(-((Z - z - 0.10 * n3.clip(-2, 2)) / 0.30) ** 2) for z in (9.55, 11.0, 12.9, 14.35)); tint(road, 0.5 + 0.5 * n1, (0.90, 0.90, 0.91)); tint(road, lanes * (0.9 + 0.3 * n1 + 0.15 * n2), (1.62, 1.60, 1.55)); tint(road, np.exp(-((Z - 12.1) / 0.22) ** 2) * (0.7 + 0.3 * n1), (0.74, 0.74, 0.76)); gut = np.exp(-dr_ / 0.22) * road; tint(road, gut * (0.6 + 0.3 * n2), (0.86, 0.84, 0.80)); silt = np.exp(-(dr_ / (0.17 + 0.07 * n1.clip(-1.6, 1.6))) ** 2); tint(road, silt * (0.55 + 0.35 * n2 + 0.2 * n4), (1.75, 1.55, 1.18)); tint(road, np.exp(-(dr_ / 0.040) ** 2), (0.34, 0.30, 0.24))
        damp = step(0.1, 1.5, n1 * 0.75 + n3 * 0.9 + 0.35 * n2 + 1.6 * gut - lanes * 0.8); pud = step(1.55, 1.95, n1 * 0.8 + n3 * 0.7 + 1.1 * np.exp(-dr_ / 0.5) + 0.12 * n4); wet = np.where(road, np.clip(0.10 + 0.52 * damp + 0.5 * pud, 0, 1), wet)
        # paving, the drive and slabs: green and black in the corners, a stain here and there, damp along the joints of it
        p2 = pave | drive | slab; KW = p2.astype('f4') * (1 if TEW else np.where(slab, 0.16, 0.6)); PW, p2 = p2, KW; tint(p2, 0.5 + 0.35 * n1 + 0.25 * n2, (0.86, 0.85, 0.83)); tint(p2, step(0.18, 0.75, corner + 0.10 * n2) * 0.85, (0.60, 0.62, 0.52)); tint(p2, step(1.3, 2.3, n2 * 0.8 + n1 * 0.8), (0.72, 0.70, 0.67)); ed = ndimage.distance_transform_edt(PW) * d; tint(p2, np.exp(-ed / 0.10) * (0.6 + 0.4 * n2), (0.66, 0.68, 0.58))
        d2 = step(0.5, 1.9, n1 * 0.9 + n3 * 0.7 + 0.3 * n2 + corner * 0.8); wet = np.where(PW, np.clip(0.04 + 0.42 * d2 + 0.35 * step(1.9, 2.3, n1 + n3 * 0.8 + 0.15 * n4), 0, 1) * KW, wet)
        # (where a car's kept: a drip or two of oil)
        for x, z, r in (((6.7, 3.2, 0.16), (6.9, 3.5, 0.09), (-5.6, 3.4, 0.12), (2.4, 9.9, 0.11)) if TEW else ((-11.9, 2.1, 0.13), (-11.6, 2.45, 0.07))): tint(drive | road, np.exp(-(np.hypot(X - x, Z - z) / r) ** 2) * (0.7 + 0.3 * n4), (0.42, 0.42, 0.45))
        # grass: never one green; thin and brown in patches, worn by the edges
        grass = grass.astype('f4') * (1 if TEW else 0.45); tint(grass, 0.5 + 0.4 * n1 + 0.25 * n2, (0.78, 0.80, 0.70)); tint(grass, step(0.6, 2.0, n3 * 0.7 + n2 * 0.7) * 0.8, (1.22, 1.02, 0.80)); tint(grass, step(0.25, 0.8, corner) * 0.7, (0.75, 0.72, 0.62)); chip = ~hard & (grass == 0); tint(chip, 0.5 + 0.4 * n1, (0.84, 0.83, 0.80))
    if part == 'ground' and TEW: q = (X > POND[0]) & (X < POND[2]) & (Z > POND[1]) & (Z < POND[3]) & (X + Z < POND[2] + POND[3] - 0.46); wet[q] = 0.62; T[q] = 1.15      # (the fish pond: sky, but not all of it: there's a fence behind)
    T *= (1 - 0.40 * wet)[..., None]; print('   ', part, 'on open ground', np.percentile(E.reshape(-1, 3), [10, 50, 90], axis=0).round(2).tolist()); return E * T, wet
near, wn = ground(NEAR, 'ground', 31); far, wf = ground(FAR, 'far', 57)
# ---------------- walls, fences, tops
pl = np.load(f'{WORK}/{P0}.plan.npz'); L = json.load(open(f'{WORK}/{P0}.plan.json')); mask = pl['mask']; sky, sun, back = [got(n, 'flat') for n in ('sky', 'sun', 'back')]; bake = baker(); T3 = bake.tree(P[OK]); up = Vector((0, 1, 0)); CH = []
for i, k in enumerate(L):
    s = np.s_[k['y']:k['y'] + k['h'], k['x']:k['x'] + k['w']]; g = mask[s]; w, h = k['w'], k['h']; pic = [a[s] for a in (sky, sun, back)]; seen = g & (pic[0].max(-1) > 0.01)
    if seen.sum() < 0.12 * g.sum() or seen.sum() < 0.03 * g.size: k['drop'] = True; continue
    ii = ndimage.distance_transform_edt(~seen, return_distances=False, return_indices=True); pic = [a[ii[0], ii[1]] for a in pic]
    def cl(a):
        if min(w, h) < 12: return ndimage.uniform_filter(a, (min(3, h), min(3, w), 1), mode='nearest')
        p = [(min(16, h - 1),) * 2, (min(16, w - 1),) * 2, (0, 0)]; return clean(np.pad(a, p, 'reflect'))[p[0][0]:p[0][0] + h, p[1][0]:p[1][0] + w]
    sk, su, ba = [np.maximum(cl(a), 0) for a in pic]; E = sk * SKYK + (su + ba) * SUNC; k['sun'] = int(np.percentile(su[seen], 97) > 0.03); ax = k['ax']; a, b = [q for q in range(3) if q != ax]
    if WEAR:
        T = np.ones((h, w, 3), 'f4'); d = (k['u1'] - k['u0']) / w; n1, n2 = noise((h + 8, w + 8), 60, 1.5, i)[:h, :w], noise((h + 8, w + 8), 14, 1.2, i + 999)[:h, :w]
        ww = 1 if TEW else 0.5      # (Nan keeps her home at Sandy Bay washed: half as grubby)
        def tint(q, col): np.multiply(T, 1 + (np.array(col, 'f4') - 1) * np.clip(q, 0, 1)[..., None] * ww, out=T)
        if ax != 1:      # (upright: how high up each dot is, whichever way the picture lies; streaks run down)
            hi = (1, 0) if a == 1 else (0, 1); Y = (k['u0'] + (np.arange(w) + 0.5) / w * (k['u1'] - k['u0']))[None].repeat(h, 0) if a == 1 else (k['v0'] + (np.arange(h) + 0.5) / h * (k['v1'] - k['v0']))[:, None].repeat(w, 1); ya = 1 if a == 1 else 0; na = 1 - ya; st = np.random.default_rng(i + 5).normal(size=(h if na == 0 else w,)); st = ndimage.gaussian_filter1d(st, 1.2) * 1.5 + ndimage.gaussian_filter1d(st, 5) * 2.6; st = (st[:, None] if na == 0 else st[None]) + 0.35 * n2
            tint(0.45 + 0.35 * n1 + 0.15 * n2, (0.91, 0.90, 0.88)); tint(np.exp(-np.maximum(Y, 0) / 0.16) * (0.8 + 0.3 * n2), (0.55, 0.53, 0.45)); tint(step(0.1, 1.6, st) * 0.55, (0.86, 0.86, 0.84))
            if w * h > 400 and k['area'] > 1.0:      # (what's over each bit of it: a sill, the eaves. The rain runs off the ends of it, and it's grubby just under)
                q = 2; js, is_ = np.arange(0, h, q), np.arange(0, w, q); D = np.full((len(js), len(is_)), 9.0, 'f4')
                for jj, j in enumerate(js):
                    for ki, i2 in enumerate(is_):
                        if not g[j, i2]: continue
                        p = np.zeros(3); p[a] = k['u0'] + (i2 + 0.5) / w * (k['u1'] - k['u0']); p[b] = k['v0'] + (j + 0.5) / h * (k['v1'] - k['v0']); p[ax] = k['at'] + k['sg'] * 0.025; r = T3.ray_cast(Vector(p), up, 1.6); D[jj, ki] = r[3] if r[0] is not None else 9.0
                D = np.kron(D, np.ones((q, q), 'f4'))[:h, :w]; un = np.exp(-D / 0.45); un = ndimage.gaussian_filter(un, (0.6, 0.6)); tint(un * (0.55 + 0.45 * step(-0.6, 1.2, st)), (0.66, 0.64, 0.58)); tint(np.exp(-D / 0.05) * 0.8, (0.62, 0.61, 0.57))
        else: tint(0.45 + 0.4 * n1 + 0.2 * n2, (0.84, 0.84, 0.81)); tint(step(0.2, 0.8, 1 - (sk @ np.array([0.3, 0.55, 0.15], 'f4')) / 2.2 + 0.08 * n2) * 0.7, (0.66, 0.68, 0.58))
        E = E * T
    k['E'] = E
L = [k for k in L if not k.get('drop') and k['w'] <= 2048 - near.shape[1] - 8];      # (nothing longer than there's room for beside the ground: the long back hedge, which has leaves of its own)
print('flat things', len(L)); LW = 2048 - near.shape[1]; bake.WIDE = LW // 2; at, top = bake.pack([((k['w'] + 1) // 2 + 2, (k['h'] + 1) // 2 + 2) for k in L]); FY = far.shape[0]; assert far.shape[1] <= LW; Hh = max(near.shape[0], FY + 4 + top * 2); Hh = (Hh + 7) // 8 * 8; W = 2048; print('picture', W, Hh, 'walls', LW, top * 2)
B = np.zeros((Hh, W, 3), 'f4'); own = np.zeros((Hh, W), bool); wet = np.zeros((Hh, W), 'f4')
def put(y, x, a, q=None): B[y:y + a.shape[0], x:x + a.shape[1]] = a; own[y:y + a.shape[0], x:x + a.shape[1]] = True; wet[y:y + a.shape[0], x:x + a.shape[1]] = 0 if q is None else q
put(0, 0, near, wn); put(0, near.shape[1], far, wf)
for k, (x, y) in zip(L, at): k['X'], k['Y'] = near.shape[1] + x * 2 + 2, FY + 4 + y * 2 + 2; put(k['Y'], k['X'], k['E'])
ii = ndimage.distance_transform_edt(~own, return_distances=False, return_indices=True); B = B[ii[0], ii[1]]; wet = wet[ii[0], ii[1]]; kp = float(np.percentile(B[own], 99.95)); print('brightest', kp, 'middling', np.median(B[own]).round(3))
def picture(B, wet): r = np.random.default_rng(3).random(B.shape[:2] + (1,)); c = np.clip(srgb(np.clip(B / kp, 0, 1)) * 255 + r, 0, 255); a = np.clip((1 - wet) * 255 + 0.5, 0, 255); return np.concatenate([c, a[..., None]], -1).astype('u1')
half = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
def webp(a, q): f = io.BytesIO(); Image.fromarray(a).save(f, 'WEBP', quality=q, method=6, exact=True, alpha_quality=60); return f.getvalue()
# ---------------- the air
air = pl['air']; nx, ny, nz = AIR['n']; V = np.zeros((6, nx, ny, nz, 3), 'f4'); V[:, air] = np.moveaxis(got('sky', 'air') * SKYK + got('back', 'air') * SUNC, 1, 0)
for f in range(6):
    for y in range(ny):
        k = air[:, y].astype('f4'); g = V[f, :, y]; t = ndimage.gaussian_filter(k, 0.7); s = np.stack([ndimage.gaussian_filter(g[..., c] * k, 0.7) for c in range(3)], -1); g = np.where(t[..., None] > 0.05, s / np.maximum(t, 1e-4)[..., None], 0); ii = ndimage.distance_transform_edt(t <= 0.05, return_distances=False, return_indices=True); V[f, :, y] = g[ii[0], ii[1]]
kv = float(np.percentile(V, 99.95)); print('air: six ways', V[:, air].mean(1).round(2).tolist(), 'brightest', kv); cols = 14; R = np.zeros((-(-6 * ny // cols) * nz, cols * nx, 3), 'f4')
for f in range(6):
    for y in range(ny): s = f * ny + y; R[(s // cols) * nz:(s // cols + 1) * nz, (s % cols) * nx:(s % cols + 1) * nx] = np.moveaxis(V[f, :, y], 0, 1)
airp = webp(np.clip(srgb(np.clip(R / kv, 0, 1)) * 255 + 0.5, 0, 255).astype('u1'), QA)
ch = [[k['ax'], k['sg'], round(k['at'], 4), *[round(k[n], 3) for n in ('u0', 'v0', 'u1', 'v1')], k['X'], k['Y'], k['w'], k['h'], k['sun']] for k in L]; ROW = 256
def write(name, B, wet, q, air):
    h, w = B.shape[:2]; a = picture(B, wet); row = ROW if w == W else ROW // 2; bits = [webp(a[y:y + row], q) for y in range(0, h, row)]; blob = b''.join(bits); j = dict(w=W, h=Hh, k=kp, rows=[row, *[len(b) for b in bits]], size=[w, h], sun=[round(float(SUNC[i] / (M['sun']['c'][i] * M['sun']['i'])), 3) if TEW else 1 for i in range(3)], sunDir=[round(v, 4) for v in M['sun']['dir']])      # (sun: how much brighter it is out here than what comes in at the windows. Sandy Bay's own does that already: outsun.js)
    if air: j.update(charts=ch, near=[NEAR[k] for k in ('x0', 'z0', 'x1', 'z1')] + [0, 0, near.shape[1], near.shape[0]], far=[FAR[k] for k in ('x0', 'z0', 'x1', 'z1')] + [near.shape[1], 0, far.shape[1], far.shape[0]], air=dict(box=[AIR['x0'], AIR['x1'], AIR['z0'], AIR['z1'], AIR['y0'], AIR['tall']], n=AIR['n'], cols=cols, k=kv, at=len(blob), len=len(airp)), rooms=[[round(v, 3) for v in r[1:]] for r in rooms(M)]); blob += airp
    j = json.dumps(j, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); d = struct.pack('<I', len(j)) + j + blob; os.makedirs(f'{ROOT}/assets/light', exist_ok=True); open(f'{ROOT}/assets/light/{name}', 'wb').write(d); print(name, len(d), 'bytes; the pictures', sum(map(len, bits)), 'the air', len(airp) if air else 0, 'the list', len(j)); return hashlib.sha256(d).hexdigest()[:10]
fp = {'lo': write(P0 + '.lo.lit', half(B), half(wet), QL, True), 'hi': write(P0 + '.hi.lit', B, wet, QH, False)}
import re; JS = f'{ROOT}/js/lightoutpacks.js'; own_ = dict(re.findall(r'(\w+): (\{[^{}]*\})', open(JS).read())); own_[P0[:-4]] = json.dumps(fp).replace('"', "'"); open(JS, 'w').write('// (written by tools/light/outpack.py: the light out of doors, and the fingerprints of its files)\nexport const OUT = { ' + ', '.join(f'{k}: {v}' for k, v in own_.items()) + ' };\n')
Image.fromarray(picture(B, wet)[..., :3]).save(f'{WORK}/{P0}.png'); Image.fromarray(np.clip((1 - wet) * 255, 0, 255).astype('u1')).save(f'{WORK}/{P0}_wet.png')
