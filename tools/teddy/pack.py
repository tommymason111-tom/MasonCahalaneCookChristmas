# TEDDY, STEP 3 OF 3: into the files the game loads (assets/teddy/).
#   pack.py <work folder> <assets/teddy>  [shape]      (python with numpy, pillow, scipy, astc-encoder-py; node with meshoptimizer: MESHOPT=<its folder>. 'shape': just the shape, the pictures as they are)
#   teddy.bin      gzip: [length][list, JSON][points, triangles: near, near on a headset or phone, far off]
#   teddy.webp, teddy_n.webp       his picture (head on the left, body on the right, 4096 x 2048) and its fine bumps, for computers
#   teddy.lo.tex, teddy.hi.tex     the same as ASTC, for headsets and phones: the small levels, and the big ones that follow
import sys, os, io, json, gzip, struct, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt as edt
W, OUT = sys.argv[1], sys.argv[2]; ONLY = 'shape' in sys.argv[3:]; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
Z = np.load(W + '/shape.npz'); R = np.load(W + '/rig.npz'); BJ = json.load(open(W + '/bones.json')); V, F, U, N, T, C = (Z[k] for k in 'VFUNTC'); WI, WW = R['I'], R['W']
sys.path.insert(0, HERE); from collar import collar; V, F, U, N, T, C, WI, WW = collar(V, F, U, N, T, C, WI, WW)
SCALE, MID = 0.68, -0.08      # how big he is in the game (0.37 m at the shoulder), and what's halfway between his front and back paws
def game(p): p = np.asarray(p, float); return np.stack([-p[..., 2], p[..., 1], p[..., 0] - MID], -1) * SCALE      # forward is +z in the game
def turn(n): return np.stack([-n[..., 2], n[..., 1], n[..., 0]], -1)

# ---- where the picture's used, and a spot of plain white for the parts that bring their own colour (his mouth, tongue and teeth)
def used(w, h, m, c):
    I = Image.new('L', (w, h)); D = ImageDraw.Draw(I)
    for t in U[c]: D.polygon([(float(a) * w, float(b) * h) for a, b in t], fill=255, outline=255)
    return np.asarray(I.filter(ImageFilter.MaxFilter(2 * m + 1)) if m else I) > 0
own = (U[:, :, 0] < 0).any(1); d = edt(~used(2048, 1024, 0, ~own)); d[:14] = d[-14:] = 0; d[:, :14] = d[:, -14:] = 0; y, x = np.unravel_index(d.argmax(), d.shape); print('white spot', x, y, 'clear by', round(float(d[y, x]), 1)); assert d[y, x] > 12; WH = ((x + 0.5) / 2048, (y + 0.5) / 1024); U = U.copy(); U[own] = WH
if not ONLY:
    im = [Image.open(f'{W}/img{k}.jpg').convert('RGB') for k in range(6)]; base = Image.new('RGB', (4096, 2048)); base.paste(im[4], (0, 0)); base.paste(im[1], (2048, 0)); nrm = Image.new('RGB', (4096, 2048)); nrm.paste(im[3], (0, 0)); nrm.paste(im[0], (2048, 0))
    u = used(4096, 2048, 24, ~own); b = np.asarray(base).copy(); q = np.asarray(nrm).copy(); b[~u] = b[u].mean(0).astype(np.uint8); q[~u] = (128, 128, 255); r = 22; cx, cy = x * 2, y * 2; b[cy - r:cy + r, cx - r:cx + r] = 255; q[cy - r:cy + r, cx - r:cx + r] = (128, 128, 255); base, nrm = Image.fromarray(b), Image.fromarray(q)
    base.save(OUT + '/teddy.webp', quality=93, method=6); nrm.resize((2048, 1024), Image.BOX).save(OUT + '/teddy_n.webp', quality=94, method=6)
    import astc_encoder as A
    lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
    def enc(px, k, srgb): h, w = px.shape[:2]; cx_ = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, k, k, 1, 98)); return cx_.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.dstack([px, np.full((h, w), 255, np.uint8)]).tobytes()), A.ASTCSwizzle.from_str('RGBA'))
    FL = {k: dict(b=[], at=0, meta=dict(maps={})) for k in ('lo', 'hi')}
    def put(k, d): d = bytes(d); d += b'\0' * (-len(d) % 16); f = FL[k]; f['b'].append(d); f['at'] += len(d); return f['at'] - len(d)
    for name, I, k, srgb in (('map', base, 6, True), ('nrm', nrm.resize((2048, 1024), Image.BOX), 6, False)):
        f = np.asarray(I) / 255.0; f = (lin(f) if srgb else f).astype(np.float32); lv = dict(lo=[], hi=[])
        while True:
            h, w = f.shape[:2]; px = np.clip((gam(f) if srgb else f) * 255 + 0.5, 0, 255).astype(np.uint8); e = enc(px, k, srgb); q = 'hi' if w > 1024 else 'lo'; lv[q].append([w, h, put(q, e), len(e)])
            if w == 1 and h == 1: break
            f = (f[0::2] + f[1::2]) / 2 if h > 1 else f; f = (f[:, 0::2] + f[:, 1::2]) / 2 if w > 1 else f
        for q in FL: FL[q]['meta']['maps'][name] = dict(block=k, levels=lv[q])
    for q, f in FL.items():
        js = json.dumps(f['meta'], separators=(',', ':')).encode(); js += b' ' * (-(4 + len(js)) % 16); z = gzip.compress(struct.pack('<I', len(js)) + js + b''.join(f['b']), 9, mtime=0); open(f'{OUT}/teddy.{q}.tex', 'wb').write(z); print(q, 'pictures: %.2f MB on the chip, %.2f MB to download' % (f['at'] / 1e6, len(z) / 1e6))

# ---- the shape: one point for every different corner
P = game(V); Nn = turn(N); Nn /= np.linalg.norm(Nn, axis=2, keepdims=True) + 1e-12; m = len(F)
K = np.concatenate([F.reshape(-1, 1), np.round(U.reshape(-1, 2) * 65535).astype(int), np.round(Nn.reshape(-1, 3) * 60).astype(int), np.round(C.reshape(-1, 4) * 60).astype(int)], 1)
_, first, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.ravel().reshape(-1, 3); v = F.reshape(-1)[first]; pos = P[v]; nor = Nn.reshape(-1, 3)[first]; uv = U.reshape(-1, 2)[first]; col = C.reshape(-1, 4)[first]; wi, ww = WI[v], WW[v]; print(len(v), 'corners', m, 'triangles')
part = np.where(T <= 1, 0, 1)      # (his mouth and tongue: always kept whole near to)
# what mustn't be thinned: the lids, the lips and the mouth
tag = {k[4:]: Z[k] for k in Z.files if k.startswith('tag_')}; keep = np.zeros(len(V), bool)
for k in tag:
    if k[:3] in ('eye',) or k in ('lipU', 'lipL', 'palate', 'floor', 'teethU', 'teethL', 'tongue'): keep[tag[k]] = True
nose = np.linalg.norm((V - [.468, .556, 0]) / [.05, .042, .05], axis=1) < 1; print('nose', int(nose[F].all(1).sum()), 'triangles kept whole, eyes and mouth', int(keep[F].all(1).sum())); keep |= nose; keep[len(R['I']):] = True      # (his nose is what's in your face when you cuddle him)
pos.astype(np.float32).tofile(W + '/p.f32'); np.c_[nor, uv * [4, 2], np.sqrt(ww[:, :1] / 255.)].astype(np.float32).tofile(W + '/a.f32'); inv.astype(np.uint32).tofile(W + '/i.u32'); keep[v].astype(np.uint8).tofile(W + '/k.u8'); (T == 3).astype(np.uint8).tofile(W + '/tooth.u8'); (part == 1).astype(np.uint8).tofile(W + '/part.u8')
subprocess.run(['node', HERE + '/thin.mjs', W], check=True, stdout=sys.stdout); L = [np.fromfile(f'{W}/lod{k}.u32', np.uint32).reshape(-1, 3) for k in range(3)]
# the far one's points first, then the near one's for headsets, then the rest: a headset only takes the first two lots
order = []; seen = np.zeros(len(v), bool); cnt = []
for k in (2, 1, 0): u = np.unique(L[k]); u = u[~seen[u]]; order.append(u); seen[u] = True; cnt.append(int(seen.sum()))
order = np.concatenate(order); new = np.zeros(len(v), int); new[order] = np.arange(len(order)); L = [new[x] for x in L]; pos, nor, uv, col, wi, ww = (a[order] for a in (pos, nor, uv, col, wi, ww)); assert abs(pos).max() < 1
i16 = lambda a: np.round(a * 32767).astype('<i2'); n8 = np.round(nor * 127).astype(np.int8); D = []; at = 0; H = dict(n=cnt, tris=[len(x) for x in L])
def blob(name, a): global at; b = a.tobytes(); b += b'\0' * (-len(b) % 4); H[name] = at; D.append(b); at += len(b)
blob('pos', np.c_[i16(pos), np.zeros(len(pos), '<i2')]); blob('nor', np.c_[n8, np.zeros(len(n8), np.int8)]); blob('uv', np.round(uv * 65535).astype('<u2')); blob('col', np.round(np.clip(col, 0, 1) * 255).astype(np.uint8)); blob('wi', wi); blob('ww', ww)
for k, x in enumerate(L): blob('i%d' % k, x.astype('<u2') if len(order) < 65536 else x.astype('<u4'))
g = lambda p: [round(float(a), 5) for a in game(p)]; H['bones'] = [[b[0], b[1], g(b[2])] for b in BJ['bones']]; H['lid'] = {s: dict(up=round(q['up'], 4), low=round(q['low'], 4), axis=[round(float(a), 4) for a in turn(np.array(q['axis']))], out=[round(float(a), 4) for a in turn(np.array(q['out']))]) for s, q in BJ['lid'].items()}; H['size'] = SCALE
js = json.dumps(H, separators=(',', ':')).encode(); js += b' ' * (-(4 + len(js)) % 4); z = gzip.compress(struct.pack('<I', len(js)) + js + b''.join(D), 9, mtime=0); open(OUT + '/teddy.bin', 'wb').write(z); print('shape: %d / %d / %d points, %s triangles, %.0f KB to download, %.0f KB open' % (*cnt[::-1], H['tris'], len(z) / 1e3, at / 1e3))
# each file's fingerprint, into the script that fetches them
import hashlib, re
JS = os.path.join(HERE, '..', '..', 'js', 'xmas', 'teddybody.js'); s = open(JS).read(); f = {n: hashlib.sha256(open(os.path.join(OUT, n), 'rb').read()).hexdigest()[:10] for n in sorted(os.listdir(OUT))}
s, k = re.subn(r'/\*<files>\*/.*?/\*</files>\*/', lambda m: '/*<files>*/const FILES = %s;/*</files>*/' % json.dumps(f), s); assert k == 1; open(JS, 'w').write(s); print('fingerprints', f)
