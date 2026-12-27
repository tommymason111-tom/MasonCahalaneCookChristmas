# Packs the park's trees into assets/park/ for js/levels/park_trees.js, and writes the files' fingerprints there.
#   python trees_pack.py LEAVES.png SNAPS SHAPES.bin      (needs numpy pillow, and astc-encoder-py)      LEAVES.png: trees_leaves.py; SNAPS.c.raw, SNAPS.n.raw: trees_snap.cjs; SHAPES.bin: trees_shapes.mjs
#   trees.tex   phones and headsets (gzip): [length of the list][the list, JSON][the shapes, and every size of each picture in ASTC]      trees.web   computers: the same, each size a WebP
# leaf: the sheet of leaves.  c, n: the far pictures, four sides of each tree: their colours (as if in flat light), and which way each dot of them faces.
# Smaller sizes keep as much leaf as the big one has: averaged on their own they'd go thin, and the trees with them.
import os, sys, json, gzip, struct, io, re, hashlib
import numpy as np, astc_encoder as A
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(os.path.join(HERE, '../../assets/park')); JS = os.path.normpath(os.path.join(HERE, '../../js/levels/park_trees.js')); Q = float(os.environ.get('ASTC_Q', 80))
lin = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055)
def half(p): p = p[:p.shape[0] // 2 * 2, :p.shape[1] // 2 * 2]; return (p[0::2, 0::2] + p[1::2, 0::2] + p[0::2, 1::2] + p[1::2, 1::2]) / 4
def spread(p, n=7):      # (what's see-through takes the colour next to it) p: colour already times how solid it is, and how solid
    lv = [p]
    while min(lv[-1].shape[:2]) > 1 and len(lv) < n: lv.append(half(lv[-1]))
    f = lv[-1]
    for q in lv[-2::-1]: u = np.repeat(np.repeat(f, 2, 0), 2, 1); u = np.pad(u, ((0, max(0, q.shape[0] - u.shape[0])), (0, max(0, q.shape[1] - u.shape[1])), (0, 0)), mode='edge')[:q.shape[0], :q.shape[1]]; k = np.maximum(u[..., 3:], 1e-5); f = q + u / k * np.clip(1 - q[..., 3:], 0, 1) * (u[..., 3:] > 1e-5)
    return f[..., :3] / np.maximum(f[..., 3:], 1e-4)
def sizes(p, srgb, cells, low=4):      # p: linear colour times alpha, alpha. cells: where to keep the amount of leaf, each on its own: [x, y, w, h]
    want = [(p[y:y + h, x:x + w, 3] > .5).mean() for x, y, w, h in cells]; out = []; f = 1
    while min(p.shape[:2]) >= low:
        c = spread(p); a = p[..., 3].copy()
        if f > 1:
            for (x, y, w, h), t in zip(cells, want):
                x, y, w, h = x // f, y // f, w // f, h // f
                if w < 4 or h < 4 or t < .002: continue
                b = a[y:y + h, x:x + w]; s = np.sort(b.ravel())[::-1][min(b.size - 1, int(round(t * b.size)))]; a[y:y + h, x:x + w] = np.clip(b * (.5 / max(s, .06)), 0, 1)
        q = np.dstack([gam(c) if srgb else c, a]); out.append((np.clip(q, 0, 1) * 255 + .5).astype('u1').copy()); p = half(p); f *= 2
    return out
def enc(px, b, srgb): h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, Q)); return cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA'))
def webp(px, q): f = io.BytesIO(); Image.fromarray(px, 'RGBA').save(f, 'WEBP', quality=q, alpha_quality=90, method=6, exact=True); return f.getvalue()

FI = json.load(open(sys.argv[2] + '.json')); FS = FI['size']
leaf = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype('f4') / 255; leaf = np.dstack([lin(leaf[..., :3]) * leaf[..., 3:], leaf[..., 3]]); raw = lambda n: np.frombuffer(open(f'{sys.argv[2]}.{n}.raw', 'rb').read(), 'u1').reshape(FS[1] * 4, FS[0] * 4, 4).astype('f4') / 255
c = raw('c'); a = c[..., 3:]; c = np.dstack([lin(c[..., :3]) * a, a]); n = raw('n'); n = np.dstack([n[..., :3] * a, a]); c, n = half(half(c)), half(half(n)); SC = [(x + w * i, y, w, h) for x, y, w, h in FI['pics'] for i in range(4)]
SL = [(512 * i, 512 * j, 512, 512) for j in (0, 1) for i in range(4) if (i, j) not in ((2, 1), (3, 1))] + [(1024, 512, 256, 512), (1280, 512, 256, 512), (1536, 512, 512, 512), (1792, 1024, 256, 512)] + [(256 * i, 1024 + 256 * j, 256, 256) for i in range(7) for j in (0, 1)] + [(0, 1536, 256, 512), (256, 1536, 256, 512)] + [(512 * i, 1536, 512, 512) for i in (1, 2, 3)]
nn = sizes(n, False, SC); nn = [np.dstack([(lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-4))(q[..., :3] / 127.5 - 1) * 127.5 + 127.5, q[..., 3]]).clip(0, 255).astype('u1') for q in nn]
MAPS = dict(leaf=(sizes(leaf, True, SL), True, 6, 86), c=(sizes(c, True, SC), True, 6, 88), n=(nn, False, 6, 86)); shapes = open(sys.argv[3], 'rb').read(); info = {}
for name, zipped in (('trees.tex', True), ('trees.web', False)):
    head = dict(shapes=[0, len(shapes)]); body = [shapes]; at = len(shapes)
    for k, (lv, srgb, block, q) in MAPS.items():
        L = [];
        for px in lv: d = enc(px, block, srgb) if zipped else webp(px, q); d += b'\0' * (-len(d) % 4); L.append([px.shape[1], px.shape[0], at, len(d)]); body.append(d); at += len(d)
        head[k] = dict(block=block, levels=L)
    H = json.dumps(head, separators=(',', ':')).encode(); H += b' ' * (-(len(H) + 4) % 4); f = struct.pack('<I', len(H)) + H + b''.join(body); f = gzip.compress(f, 9, mtime=0) if zipped else f; open(f'{OUT}/{name}', 'wb').write(f); info[name] = hashlib.sha1(f).hexdigest()[:8]; print(name, round(len(f) / 1024), 'KB', {k: round(sum(l[3] for l in v['levels']) / 1024) for k, v in head.items() if k != 'shapes'}, 'shapes', len(shapes) // 1024)
if os.path.exists(JS): s = open(JS).read(); s = re.sub(r'/\*<files>\*/.*?/\*</files>\*/', '/*<files>*/const FILES = ' + json.dumps(info) + ';/*</files>*/', s, flags=re.S); open(JS, 'w').write(s)
