#!/usr/bin/env python3
"""The player's hands: the WebXR generic hand (assets/hands/left.glb, right.glb, MIT) made smoother and given real skin:
nails, knuckles, creases, tendons and a natural blush, painted into a picture from the joints themselves.
usage: python3 tools/makehands.py <dir with left.glb and right.glb> <out dir>   (needs numpy, scipy, pillow)"""
import json, struct, sys, io, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt
src, out = sys.argv[1:3]; N = 1024
CT = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
F = {'thumb': ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'], **{f: [f'{f}-finger-metacarpal', f'{f}-finger-phalanx-proximal', f'{f}-finger-phalanx-intermediate', f'{f}-finger-phalanx-distal', f'{f}-finger-tip'] for f in ('index', 'middle', 'ring', 'pinky')}}
def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); c = NC[a['type']]; t = np.dtype(CT[a['componentType']]); st = v.get('byteStride', t.itemsize * c)
        return np.stack([np.frombuffer(b, t, c, o + st * k) for k in range(a['count'])]) if st != t.itemsize * c else np.frombuffer(b, t, c * a['count'], o).reshape(-1, c)
    pr = j['meshes'][0]['primitives'][0]; A = pr['attributes']; sk = j['skins'][0]
    return j, acc(A['POSITION']).astype(float), acc(A['NORMAL']).astype(float), acc(A['TEXCOORD_0']).astype(float), acc(A['JOINTS_0']).astype(int), acc(A['WEIGHTS_0']).astype(float), acc(pr['indices']).reshape(-1, 3).astype(int), sk, acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
def finer(P, Nn, U, J, W, T):      # every triangle into four, the new points pushed out on to the curve the old ones lie on
    key = {}; P, Nn, U = list(P), list(Nn), list(U); B = [{int(q): float(b[a == q].sum()) for q in np.unique(a) if b[a == q].sum() > 0} for a, b in zip(J, W)]; out = []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in key:
            m = (P[a] + P[b]) / 2; q = m - .5 * (((m - P[a]) @ Nn[a]) * Nn[a] + ((m - P[b]) @ Nn[b]) * Nn[b]) * 1.0; n = Nn[a] + Nn[b]; n = n / (np.linalg.norm(n) + 1e-12); w = {}
            for c in (a, b):
                for i, v in B[c].items(): w[i] = w.get(i, 0) + v / 2
            t = sorted(w.items(), key=lambda x: -x[1])[:4]; s = sum(v for _, v in t); key[k] = len(P); P.append(q); Nn.append(n); U.append((U[a] + U[b]) / 2); B.append({i: v / s for i, v in t})
        return key[k]
    for a, b, c in T: ab, bc, ca = mid(a, b), mid(b, c), mid(c, a); out += [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]
    J2 = np.zeros((len(P), 4), int); W2 = np.zeros((len(P), 4))
    for i, w in enumerate(B):
        for k, (q, v) in enumerate(list(w.items())[:4]): J2[i, k] = q; W2[i, k] = v
    return np.array(P), np.array(Nn), np.array(U), J2, W2 / W2.sum(1, keepdims=True), np.array(out)
for side in ('left', 'right'):
    j, P, Nn, U, J, W, T, sk, ib = load(f'{src}/{side}.glb'); names = [j['nodes'][i]['name'] for i in sk['joints']]; bw = {n: np.linalg.inv(m) for n, m in zip(names, ib)}; at = lambda n: bw[n][:3, 3]; ax = lambda n, k: bw[n][:3, k] / np.linalg.norm(bw[n][:3, k])
    P, Nn, U, J, W, T = finer(P, Nn, U, J, W, T)
    # every dot of the picture: where on the hand it is, which way it faces
    X = np.zeros((N, N, 3)); D = np.zeros((N, N, 3)); M = np.zeros((N, N), bool); Sc = np.zeros((N, N)); uv = U * N - .5
    for t in T:
        u = uv[t]; x0, y0 = np.floor(u.min(0)).astype(int) - 1; x1, y1 = np.ceil(u.max(0)).astype(int) + 1; gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); a, b, c = u; dd = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(dd) < 1e-9: continue
        w1 = ((gx - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (gy - a[1])) / dd; w2 = ((b[0] - a[0]) * (gy - a[1]) - (gx - a[0]) * (b[1] - a[1])) / dd; w0 = 1 - w1 - w2; m = (w0 > -.02) & (w1 > -.02) & (w2 > -.02); yy, xx = gy[m] % N, gx[m] % N
        q = np.stack([w0[m], w1[m], w2[m]], 1); X[yy, xx] = q @ P[t]; D[yy, xx] = q @ Nn[t]; M[yy, xx] = True; Sc[yy, xx] = np.sqrt(np.linalg.norm(np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]])) / abs(dd))      # metres to a dot
    ys, xs = np.where(M); x = X[ys, xs]; n = D[ys, xs]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; k = len(x); h = np.zeros(k); rng = np.random.default_rng(5)
    red = np.zeros(k); dark = np.zeros(k); pale = np.zeros(k); nail = np.zeros(k); rim = np.zeros(k); moon = np.zeros(k); tipw = np.zeros(k); up = ax('middle-finger-metacarpal', 1); back = ss(-.15, .45, n @ up)
    segs = [(f, c[i], c[i + 1]) for f, c in F.items() for i in range(len(c) - 1)]; dseg = []
    for f, a, b in segs: A_, B_ = at(a), at(b); v = B_ - A_; t = np.clip(((x - A_) @ v) / (v @ v), 0, 1); dseg.append(np.linalg.norm(x - A_ - t[:, None] * v, axis=1) + (0.004 if 'metacarpal' in a and f != 'thumb' else 0))
    own = np.argmin(dseg, 0); ownf = np.array([list(F).index(s[0]) for s in segs])[own]
    for fi, (f, c) in enumerate(F.items()):
        on = ownf == fi; size = {'thumb': 1.18, 'index': 1, 'middle': 1.04, 'ring': .98, 'pinky': .84}[f]
        for ji in range(1, len(c) - 1):      # the knuckles: wrinkles across the back, one or two clean creases across the front
            o = at(c[ji]); z = -ax(c[ji], 2); y = ax(c[ji], 1); s = (x - o) @ z; dors = ss(-.1, .5, n @ y); palm = ss(.1, .6, -(n @ y)); near = on | (ji == 1); lat = np.linalg.norm(x - o - s[:, None] * z, axis=1)
            big = ji == 1 and f != 'thumb'; wr = np.exp(-(s / (.0052 * size)) ** 2) * dors * near * (lat < .02)
            red += wr * (.55 if big else .42); warp = s + .0005 * np.sin(((x - o) @ ax(c[ji], 0)) * 230 + ji * 2.1); h += wr * (0 if big else 1) * (-.00020 * np.abs(np.sin(warp * 1750)) ** 3 * 1.0) + (np.exp(-(s / .007) ** 2) * dors * near * (lat < .022) * .0004 if big else 0)
            dark += wr * (0 if big else .12) * np.abs(np.sin(warp * 1750)) ** 6
            for off in ((0,) if big or ji == len(c) - 2 else (-.0012, .0012)): cr = np.exp(-((warp - off - (.010 if big else 0)) / .00085) ** 2) * palm * near * (lat < .019) * (.55 if big else 1); h -= cr * .00036; dark += cr * .15; red += cr * .30
        # the fingertip and its nail
        o, tp = at(c[-2]), at(c[-1]); z = -ax(c[-2], 2); y = ax(c[-2], 1); xa = ax(c[-2], 0); far = (x[on] @ z).max() if on.any() else 0; s = x @ z - far; wd = .0056 * size; ln = .0112 * size; la = (x - o) @ xa; dn = n @ y; e = s + .0022 * size      # 0 at the free edge
        tipw += on * np.exp(-((s + .004) / .009) ** 2) * ss(.3, -.4, dn); red += on * np.exp(-((s + .003) / .011) ** 2) * .30
        root_ = ln * np.sqrt(np.clip(1 - (la / (wd * 1.25)) ** 2, 0, 1)); inn = ss(0, .0009, np.minimum(np.minimum(wd - np.abs(la), e + ln * .10 + root_ - ln * .10 * 0), -e + .0004)) * on * ss(.12, .4, dn); edge = np.exp(-(np.minimum(wd - np.abs(la), e + root_) / .0008) ** 2) * on * ss(.05, .35, dn) * (e < .0006) * (e > -ln * 1.12) * (np.abs(la) < wd * 1.2)
        nail = np.maximum(nail, inn); rim = np.maximum(rim, edge * (1 - inn * .4)); moon = np.maximum(moon, inn * ss(-ln * .78, -ln * .92, e)); pale = np.maximum(pale, inn * ss(-.0016, -.0007, e)); h += inn * .00030 - edge * .00022
    # tendons fanning over the back, the lines of the palm, a crease or two round the wrist
    for f in ('index', 'middle', 'ring', 'pinky'):
        a, b = at('wrist') * .72 + at(F[f][1]) * .28, at(F[f][1]); v = b - a; t = np.clip(((x - a) @ v) / (v @ v), 0, 1); q = x - a - t[:, None] * v; q -= np.outer(q @ up, up); h += np.exp(-(np.linalg.norm(q, axis=1) / .0024) ** 2) * back * .00042 * ss(0, .3, t) * ss(1, .8, t)
    iK, pK, wr_ = at(F['index'][1]), at(F['pinky'][1]), at('wrist'); ac = iK - pK; wdt = np.linalg.norm(ac); ac /= wdt; dn_ = (iK + pK) / 2 - wr_; dn_ -= ac * (dn_ @ ac); L = np.linalg.norm(dn_); dn_ /= L; pu, pv = ((x - (iK + pK) / 2) @ ac) / wdt, ((x - wr_) @ dn_) / L; fr = ss(.1, .6, -(n @ up)) * ~((ownf == 0) & (pv < 0))
    for cu in ([(.60, .80), (.30, .74), (0, .78), (-.28, .90), (-.40, .97)], [(.62, .76), (.30, .62), (0, .52), (-.3, .44), (-.5, .36)], [(.62, .74), (.38, .58), (.22, .40), (.16, .2), (.17, .03)]):
        cu = np.array(cu); tt = np.linspace(0, 1, 60); cc = np.stack([np.interp(tt, np.linspace(0, 1, len(cu)), gaussian_filter(cu[:, i], .55, mode='nearest')) for i in (0, 1)], 1); dist = np.min(np.hypot((pu[:, None] - cc[None, :, 0]) * wdt, (pv[:, None] - cc[None, :, 1]) * L), 1); fade = np.interp(np.argmin(np.hypot((pu[:, None] - cc[None, :, 0]) * wdt, (pv[:, None] - cc[None, :, 1]) * L), 1) / 59, [0, .15, .7, 1], [.5, 1, .8, 0]); cr = np.exp(-(dist / .0011) ** 2) * fr * fade; h -= cr * .0005; dark += cr * .15; red += cr * .28
    for off in (-.004, .001): s = (x - wr_) @ dn_ + off + .0012 * np.sin(((x - wr_) @ ac) * 90); cr = np.exp(-(s / .0009) ** 2) * fr; h -= cr * .0003; dark += cr * .09; red += cr * .12
    # colour: a mid skin that the game tints to the player's own
    cells = lambda s_, a: (lambda g: (g / g.std() * a))(gaussian_filter(rng.standard_normal((N, N)), s_, mode='wrap'))[ys, xs]
    red += cells(26, .10) + cells(9, .05) + (1 - back) * .16 + tipw * .35; lum = 1 + cells(40, .018) + cells(5, .013) + cells(1.1, .014) + (1 - back) * .05 - dark * .55 - rim * .20
    vein = gaussian_filter(rng.standard_normal((N, N)), 16, mode='wrap')[ys, xs]; vein = np.exp(-(vein / vein.std() / .10) ** 2) * back * (ownf > 0) * (own_pal := np.isin(own, [i for i, s in enumerate(segs) if 'metacarpal' in s[1]])) * .10
    c = np.array([232, 190, 166.])[None] * lum[:, None]; c = c + np.clip(red, 0, 1)[:, None] * np.array([2, -34, -30.]) + vein[:, None] * np.array([-42, -8, 10.]); nc = np.array([238, 186, 170.]) * (1 + cells(14, .01))[:, None]; nc = nc + moon[:, None] * np.array([6, 26, 26.]) ; c = c * (1 - nail[:, None]) + nc * nail[:, None]; c = c * (1 - pale[:, None] * .85) + np.array([246, 236, 224.]) * pale[:, None] * .85
    h += cells(1.3, .000022) * (1 - nail) + cells(3.2, .00002) * (1 - nail); img = np.zeros((N, N, 3)); H = np.zeros((N, N)); G = np.zeros((N, N)); img[ys, xs] = c; H[ys, xs] = h; G[ys, xs] = nail; _, (iy, ix) = distance_transform_edt(~M, return_indices=True); img, H, G, Sc = img[iy, ix], H[iy, ix], G[iy, ix], Sc[iy, ix]
    H = gaussian_filter(H, .7); gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2 / np.maximum(Sc, 1e-6); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2 / np.maximum(Sc, 1e-6); nm = np.stack([-gx, gy, np.ones_like(gx)], -1)      # (glTF: the picture's y runs down)
    nm = nm / np.linalg.norm(nm, axis=-1, keepdims=True); rough = np.clip(150 - G * 78 + 0 * H, 0, 255)
    def webp(a, q): f = io.BytesIO(); Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(f, 'WEBP', quality=q, method=6); return f.getvalue()
    pics = [webp(img, 90), webp(nm * 127.5 + 127.5, 92), webp(np.stack([rough * 0, rough, rough * 0], -1), 85)]
    # the light on the finer shape: worked out afresh, seams kept whole
    wk = np.unique(np.round(P * 1e6).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); vn = np.zeros((wk.max() + 1, 3)); [np.add.at(vn, wk[T[:, i]], fn) for i in range(3)]; vn = vn[wk]; vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12; keep = (vn * Nn).sum(1) > .5; vn = np.where(keep[:, None], vn, Nn)
    # out: the same file, with the finer shape and its pictures
    d = open(f'{src}/{side}.glb', 'rb').read(); nn_ = struct.unpack('<I', d[12:16])[0]; old = d[28 + nn_:]; bufs, views, accs = [], [], []
    def add(a, ty, tgt=None, mm=False):
        b = a.tobytes(); views.append({'buffer': 0, 'byteOffset': sum(len(q) for q in bufs), 'byteLength': len(b), **({'target': tgt} if tgt else {})}); bufs.append(b + b'\0' * (-len(b) % 4)); accs.append({'bufferView': len(views) - 1, 'componentType': {'f4': 5126, 'u2': 5123, 'u1': 5121}[a.dtype.str[1:]], 'count': len(a), 'type': ty, **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {})}); return len(accs) - 1
    at_ = {'POSITION': add(P.astype('<f4'), 'VEC3', 34962, True), 'NORMAL': add(vn.astype('<f4'), 'VEC3', 34962), 'TEXCOORD_0': add(U.astype('<f4'), 'VEC2', 34962), 'JOINTS_0': add(J.astype('u1'), 'VEC4', 34962), 'WEIGHTS_0': add(W.astype('<f4'), 'VEC4', 34962)}; ii = add(T.astype('<u2').ravel(), 'SCALAR', 34963); im = add(ib.transpose(0, 2, 1).astype('<f4').reshape(-1, 16), 'MAT4')
    iv = []
    for b in pics: views.append({'buffer': 0, 'byteOffset': sum(len(q) for q in bufs), 'byteLength': len(b)}); bufs.append(b + b'\0' * (-len(b) % 4)); iv.append(len(views) - 1)
    g = {k_: v for k_, v in j.items() if k_ in ('asset', 'scene', 'scenes', 'nodes')}; g['skins'] = [{**sk, 'inverseBindMatrices': im}]; g['meshes'] = [{**j['meshes'][0], 'primitives': [{'attributes': at_, 'indices': ii, 'material': 0}]}]
    g.update(materials=[{'name': 'skin', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicRoughnessTexture': {'index': 2}, 'metallicFactor': 0, 'roughnessFactor': 1}, 'normalTexture': {'index': 1}}], textures=[{'source': i, 'sampler': 0} for i in range(3)], samplers=[{'magFilter': 9729, 'minFilter': 9987}], images=[{'mimeType': 'image/webp', 'bufferView': v} for v in iv], accessors=accs, bufferViews=views, buffers=[{'byteLength': sum(map(len, bufs))}])
    g['textures'] = [{'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(3)]; g['extensionsUsed'] = ['EXT_texture_webp']; g['extensionsRequired'] = ['EXT_texture_webp']
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); body = b''.join(bufs); open(f'{out}/{side}.glb', 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + body); print(side, 'points', len(P), 'triangles', len(T), 'bytes', 28 + len(js) + len(body), 'nail dots', int((nail > .5).sum()))
