#!/usr/bin/env python3
# THE BAD GUYS' PICTURES, PACKED FOR A HEADSET'S OR A PHONE'S CHIP (ASTC), every level of them, the same size as they are: assets/hero/<set>.pics.tex, read by js/xmas/hero/foe_shape.js.
#   python tools/foe/pics.py [foe army_foot army]      then: node tools/readycheck.mjs made foe_pics      (needs numpy, pillow, astc-encoder-py, texture2ddecoder)
# Run it after any of their pictures is painted again (tools/foe/paint.py, tools/army/paint.py, tools/army/air/paint.py). If you don't, the game sees they're not the same and unpacks the plain ones, as it used to.
# One file for the three of a set: gzip of [how long the list is][the list, JSON][every level, one after another]. The list says what it was made from (the first ten of each picture's sha1).
import gzip, hashlib, io, json, os, re, struct, sys
import numpy as np, astc_encoder as A, texture2ddecoder as D
from PIL import Image
AT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/hero/'); GOOD = 41.5      # (each picture gets the biggest squares that still keep it this near to the one it's made from, in dB: past 40 nobody can tell)
JS = {'foe': 'foe_shape', 'army_foot': 'army_foot_shape', 'army': 'army_air_shape'}      # (whose list of fingerprints it goes in)

def pack(px, b, srgb, q):
    h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, q))
    return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.dstack([px, np.full((h, w), 255, np.uint8)]).tobytes()), A.ASTCSwizzle.from_str('RGBA')))
def near(d, px, b):
    h, w = px.shape[:2]; o = np.frombuffer(D.decode_astc(d, w, h, b, b), np.uint8).reshape(h, w, 4)[:, :, [2, 1, 0]].astype(np.float32); return 10 * np.log10(65025 / max(1e-6, ((o - px) ** 2).mean()))
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
def half(f):      # the next level: each 2 x 2 averaged, as the graphics chip does it
    if f.shape[0] > 1: f = (f[0::2] + f[1::2]) / 2
    if f.shape[1] > 1: f = (f[:, 0::2] + f[:, 1::2]) / 2
    return f

for name in sys.argv[1:] or ['foe', 'army_foot', 'army']:
    H, B, at, say = {'from': {}, 'maps': {}}, [], 0, []
    for k in ('col', 'nrm', 'orm'):
        fn = f'{name}_{k}.webp'; raw = open(AT + fn, 'rb').read(); H['from'][fn] = hashlib.sha1(raw).hexdigest()[:10]; srgb = k == 'col'; px = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'))
        for b in (8, 6, 5, 4):
            d = pack(px, b, srgb, 98); s = near(d, px, b)
            if s >= GOOD + (b == 8) * 2.5: break
        f = (lin(px / 255.0) if srgb else px / 255.0).astype(np.float32); L = []
        while True:
            h, w = f.shape[:2]
            if L: d = pack(np.clip((gam(f) if srgb else f) * 255 + 0.5, 0, 255).astype(np.uint8), b, srgb, 98)
            L.append([w, h, at, len(d)]); B.append(d); at += len(d)
            if w == 1 and h == 1: break
            f = half(f)
        H['maps'][k] = {'block': b, 'levels': L}; say.append(f'{k} {px.shape[1]} wide, {b}x{b}, {s:.1f} dB')
    js = json.dumps(H, separators=(',', ':')).encode(); js += b' ' * (-(4 + len(js)) % 16); z = gzip.compress(struct.pack('<I', len(js)) + js + b''.join(B), 9, mtime=0); open(AT + name + '.pics.tex', 'wb').write(z)
    p = AT + '../../js/xmas/hero/' + JS[name] + '.js'; t = open(p).read(); F = json.loads(re.search(r'FILES = (\{.*?\});', t).group(1)); F[name + '.pics.tex'] = hashlib.sha1(z).hexdigest()[:10]; open(p, 'w').write(re.sub(r'FILES = \{.*?\};', lambda _: 'FILES = ' + json.dumps(F, separators=(',', ':')) + ';', t, count=1))
    print(name + ':', ', '.join(say), f'| {at / 1e6:.2f} MB on the chip, {len(z) / 1e6:.2f} MB to fetch', flush=True)
