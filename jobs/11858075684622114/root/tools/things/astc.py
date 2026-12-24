# (called by pack.py) <page, without _c.png / _n.png> <out, without .lo.tex / .hi.tex>: the page's two pictures ready-made for phones' and headsets' chips
import os, sys, json, gzip, struct, io, math
import numpy as np, astc_encoder as A
from PIL import Image
src, out = sys.argv[1:3]; Q = float(os.environ.get('ASTC_Q', 90)); LO = int(sys.argv[3]) if len(sys.argv) > 3 else 1024 * 1024      # (how many dots the quick picture has at most)
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
def enc(px, b, srgb):
    h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, Q)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.dstack([px, np.full((h, w), 255, np.uint8)]).tobytes()), A.ASTCSwizzle.from_str('RGBA')))
F = {k: [[], 0, {}] for k in ('lo', 'hi')}
BK = [int(x) for x in os.environ.get('ASTC_BLOCKS', '4,5').split(',')]      # (a small set that's to stay small to fetch: '6,6')
for nm, b, srgb in (('c', BK[0], True), ('n', BK[1], False)):
    f = np.asarray(Image.open(f'{src}_{nm}.png').convert('RGB')) / 255.0; f = (lin(f) if srgb else f).astype('f4'); lv = {'lo': [], 'hi': []}
    while True:
        h, w = f.shape[:2]; d = enc(np.clip((gam(f) if srgb else f) * 255 + 0.5, 0, 255).astype('u1'), b, srgb); k = 'hi' if w * h > LO else 'lo'; q = F[k]; lv[k].append([w, h, q[1], len(d)]); d += b'\0' * ((16 - len(d) % 16) % 16); q[0].append(d); q[1] += len(d)
        if w == 1 and h == 1: break
        if h > 1: f = (f[0::2][:h // 2] + f[1::2][:h // 2]) / 2
        if w > 1: f = (f[:, 0::2][:, :w // 2] + f[:, 1::2][:, :w // 2]) / 2
    for k in F: F[k][2][nm] = dict(block=b, levels=lv[k])
for k, (blobs, _, meta) in F.items():
    h = json.dumps(meta).encode(); h += b' ' * ((4 - len(h) % 4) % 4); bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(h)) + h + b''.join(blobs)); g.close(); open(f'{out}.{k}.tex', 'wb').write(bio.getvalue())
