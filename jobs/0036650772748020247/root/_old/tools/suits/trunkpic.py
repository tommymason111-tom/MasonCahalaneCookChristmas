# python tools/suits/trunkpic.py <trunk.png> <what it was drawn by>      (both from tools/suits/trunkpic.html)
#   assets/suits/trunk.tex: the two pictures of Jimmy's costume trunk (js/xmas/hero/wardrobe.js), packed as the suits' are (pack.py): the trunk's own (old), which phones and headsets used to draw for themselves, and the suits' on the rail (worn: trunk.webp).
#   Every size of each. The trunk's own is kept upside down: a packed picture can't be turned over on its way to the chip, as a drawn one is
import sys, os, json, gzip, struct, numpy as np, astc_encoder as A
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'suits'); BLOCK = 6
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
ctx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, BLOCK, BLOCK, 1, 98)); RGBA = A.ASTCSwizzle.from_str('RGBA')
def enc(px): h, w = px.shape[:2]; return bytes(ctx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.ascontiguousarray(px).tobytes()), RGBA))
def dec(b, w, h): im = A.ASTCImage(A.ASTCType.U8, w, h, 1); ctx.decompress(b, im, RGBA); return np.frombuffer(im.data, np.uint8).reshape(h, w, 4)
blobs, at, maps = [], 0, {}
for k, im in (('old', Image.open(sys.argv[1]).convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM)), ('worn', Image.open(OUT + '/trunk.webp').convert('RGBA'))):
    f = np.asarray(im).astype(np.float32) / 255; f[..., :3] = lin(f[..., :3]); lv = []
    while True:
        h, w = f.shape[:2]; q = f.copy(); q[..., :3] = gam(q[..., :3]); px = (np.clip(q, 0, 1) * 255 + 0.5).astype(np.uint8); b = enc(px)
        if not lv: d = dec(b, w, h)[..., :3].astype(float) - px[..., :3]; print(k, w, 'x', h, 'out by', round(float(np.sqrt((d ** 2).mean())), 2), 'of 255')
        lv.append([w, h, at, len(b)]); b += b'\0' * ((16 - len(b) % 16) % 16); blobs.append(b); at += len(b)
        if w == 1 and h == 1: break
        if h > 1: f = f[:h // 2 * 2]; f = (f[0::2] + f[1::2]) / 2      # (1536, 768 ... 6, 3, 1: the odd one's last line is left out, as the chip expects)
        if w > 1: f = f[:, :w // 2 * 2]; f = (f[:, 0::2] + f[:, 1::2]) / 2
    maps[k] = {'block': BLOCK, 'levels': lv}
m = json.dumps({'by': sys.argv[2], 'maps': maps}, separators=(',', ':')).encode(); m += b' ' * ((16 - (4 + len(m)) % 16) % 16); z = gzip.compress(struct.pack('<I', len(m)) + m + b''.join(blobs), 9, mtime=0); open(OUT + '/trunk.tex', 'wb').write(z); print('trunk.tex', round(len(z) / 1e6, 2), 'MB to fetch,', round(at / 1e6, 2), 'MB on the chip')
