# (after brown.py) TEDDY'S REPAINTED PICTURE INTO THE FILES THE GAME LOADS, made just as pack.py made them.
#   brownpack.py <the picture as it was.png> <as it is now.png> <assets/teddy>      (python with numpy, pillow and astc-encoder-py; then prints.py for the fingerprints)
# teddy.webp is saved afresh. In teddy.lo.tex and teddy.hi.tex only the little squares the paint touched are packed again, at every size: all the
# rest of him (and his fine bumps, which haven't changed) stay the very same bytes.
import sys, gzip, struct, json, numpy as np, astc_encoder as A
from PIL import Image
was, now = (np.asarray(Image.open(f).convert('RGB')) for f in sys.argv[1:3]); OUT = sys.argv[3]
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
def sizes(a):
    f = lin(a / 255.0).astype(np.float32)
    while True:
        h, w = f.shape[:2]; yield (w, h), np.clip(gam(f) * 255 + 0.5, 0, 255).astype(np.uint8)
        if w == 1 and h == 1: return
        f = (f[0::2] + f[1::2]) / 2 if h > 1 else f; f = (f[:, 0::2] + f[:, 1::2]) / 2 if w > 1 else f
def pack(px, k): h, w = px.shape[:2]; c = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, k, k, 1, 98)); return c.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.dstack([px, np.full((h, w), 255, np.uint8)]).tobytes()), A.ASTCSwizzle.from_str('RGBA'))
def squares(px, k): h, w = px.shape[:2]; p = np.pad(px, ((0, -h % k), (0, -w % k), (0, 0)), 'edge'); return p.reshape(p.shape[0] // k, k, p.shape[1] // k, k, 3).swapaxes(1, 2).reshape(-1, k, k, 3)
L = {}
for ((s, a), (_, b)) in zip(sizes(was), sizes(now)): L[s] = (a, b)
for q in ('lo', 'hi'):
    f = f'{OUT}/teddy.{q}.tex'; z = bytearray(gzip.decompress(open(f, 'rb').read())); n = struct.unpack('<I', z[:4])[0]; M = json.loads(z[4:4 + n])['maps']['map']; k = M['block']
    for w, h, o, l in M['levels']:
        a, b = L[(w, h)]; sa, sb = squares(a, k), squares(b, k); ch = np.nonzero((sa != sb).any((1, 2, 3)))[0]; assert len(sa) * 16 == l
        if not len(ch): continue
        c = 64; r = -(-len(ch) // c); sheet = np.zeros((r * c, k, k, 3), np.uint8); sheet[:len(ch)] = sb[ch]; sheet = sheet.reshape(r, c, k, k, 3).swapaxes(1, 2).reshape(r * k, c * k, 3); e = np.frombuffer(bytes(pack(sheet, k)), np.uint8).reshape(-1, 16)
        for i, j in enumerate(ch): at = 4 + n + o + int(j) * 16; z[at:at + 16] = e[i].tobytes()
        print(q, w, 'x', h, ':', len(ch), 'squares of', len(sa))
    y = gzip.compress(bytes(z), 9, mtime=0); open(f, 'wb').write(y); print(f, len(y))
Image.fromarray(now).save(OUT + '/teddy.webp', quality=93, method=6)
