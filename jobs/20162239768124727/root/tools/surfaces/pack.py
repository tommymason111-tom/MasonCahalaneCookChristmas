# pack.py [pack names]   (with a python that has astc_encoder) puts the pictures run.py made in $SURF_WORK into assets/surfaces/:
#   <pack>.lo.tex / <pack>.hi.tex   for phones' and headsets' chips (ASTC): the small sizes, then the full one (js/surfaces.js)
#   <pack>.pic.tex                    for computers (WebP)
# Each is a list (how long it is, then it) and the pictures one after another; the .tex are gzipped.
import os, sys, json, gzip, struct, io, hashlib
import numpy as np, astc_encoder as A
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); OUT = here + '/../../assets/surfaces/'; W = os.environ.get('SURF_WORK', '/tmp/surf'); Q = float(os.environ.get('ASTC_Q', 80)); CACHE = W + '/astc/'; os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
# list.json: pack -> surface -> m: metres across and down; b: [colour's block, bumps' block] (6 if not said); half / halfc: how many times the bumps / colours
# are halved; n: whose bumps it shares; lo: how big the quick one is; plain: bumps only; flat: colours only
L = json.load(open(here + '/list.json'))
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
def enc(px, b, srgb):
    h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, Q)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.dstack([px, np.full((h, w), 255, np.uint8)]).tobytes()), A.ASTCSwizzle.from_str('RGBA')))
def load(name, k, half):
    f = np.asarray(Image.open(f'{W}/{name}_{k}.png').convert('RGB'))[::-1] / 255.0; f = (lin(f) if k == 'c' else f).astype('f4')      # (the bottom row first)
    for _ in range(half): f = (f[0::2] + f[1::2]) / 2; f = (f[:, 0::2] + f[:, 1::2]) / 2
    return f
to8 = lambda f, k: np.clip((gam(f) if k == 'c' else f) * 255 + 0.5, 0, 255).astype('u1')
def chain(name, k, b, half):      # every size of it, each half the last, ready for the chip (kept, so only what's changed is done again)
    key = hashlib.sha1(open(f'{W}/{name}_{k}.png', 'rb').read() + f'{b}{half}{Q}v2'.encode()).hexdigest()[:16]; p = CACHE + key + '.npz'
    if os.path.exists(p): z = np.load(p); return [(int(w), int(h), z[f'd{i}'].tobytes()) for i, (w, h) in enumerate(z['s'])]
    f = load(name, k, half); lv = []
    while True:
        h, w = f.shape[:2]; lv.append((w, h, enc(to8(f, k), b, k == 'c')))
        if w == 1 and h == 1: break
        if h > 1: f = (f[0::2] + f[1::2]) / 2
        if w > 1: f = (f[:, 0::2] + f[:, 1::2]) / 2
    np.savez(p, s=[(w, h) for w, h, _ in lv], **{f'd{i}': np.frombuffer(d, np.uint8) for i, (_, _, d) in enumerate(lv)}); return lv
def head(meta): h = json.dumps(meta, separators=(',', ':')).encode(); h += b' ' * ((12 - len(h) % 16) % 16); return struct.pack('<I', len(h)) + h
total = {}
for pack, S in L.items():
    if len(sys.argv) > 1 and pack not in sys.argv[1:]: continue
    lo, hi, pc = [{}, [], 0], [{}, [], 0], [{}, [], 0]; mem = small = 0
    def put(F, d): o = F[2]; d2 = d + b'\0' * ((16 - len(d) % 16) % 16); F[1].append(d2); F[2] += len(d2); return [o, len(d)]
    for name, spec in S.items():
        m = {'m': spec['m']}; bl = spec.get('b', [6, 6]); LO = spec.get('lo', 256) ** 2; ml, mh = {}, {}; pics = {}; mb = 0
        for k, b in (('c', bl[0]), ('n', bl[1])):
            if k == 'n' and 'n' in spec: ml['n'] = spec['n']; pics['n'] = spec['n']; continue
            if k == 'c' and spec.get('plain') or k == 'n' and spec.get('flat'): continue
            hf = spec.get('half' if k == 'n' else 'halfc', 0); lv = chain(name, k, b, hf); ql, qh = [], []
            for w, h, d in lv: mb += len(d); (qh if w * h > LO else ql).append([w, h, *put(hi if w * h > LO else lo, d)])
            ml[k] = dict(b=b, l=ql); mh[k] = dict(b=b, l=qh) if qh else None; f = load(name, k, hf); bio = io.BytesIO(); Image.fromarray(to8(f, k)).save(bio, 'WEBP', quality=90 if k == 'c' else 92, method=5); pics[k] = put(pc, bio.getvalue())
            if k == 'c': m['k'] = [round(float(v), 4) for v in f.reshape(-1, 3).mean(0)]      # (what it reflects on average: a tint is worked out from it)
        lo[0][name] = {**m, **ml}; hi[0][name] = {k: v for k, v in mh.items() if v}; pc[0][name] = {**m, **pics}; mem += mb; print(f'  {name:12s} {mb / 1048576:.2f} MB')
    for F, ext in ((lo, '.lo.tex'), (hi, '.hi.tex')):
        bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(head(F[0]) + b''.join(F[1])); g.close(); open(OUT + pack + ext, 'wb').write(bio.getvalue()); print(f'{pack}{ext}: {len(bio.getvalue()) / 1048576:.2f} MB')
    d = head(pc[0]) + b''.join(pc[1]); open(OUT + pack + '.pic.tex', 'wb').write(d); print(f'{pack}.pic: {len(d) / 1048576:.2f} MB;  unpacked for a phone or headset: {mem / 1048576:.2f} MB')
