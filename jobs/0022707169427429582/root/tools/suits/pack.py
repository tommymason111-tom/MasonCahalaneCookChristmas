# SUITS_WORK=<a folder> python tools/suits/pack.py mighty ...: what make.py cut, packed for the game (js/xmas/hero/suit.js reads it):
#   assets/suits/<id>.geo   gzip: [length of the list][the list, JSON][the shape: places, ways, picture places, bones, cloth, corners]      <id>_c.webp <id>_n.webp   its two pictures, for computers
#   assets/suits/<id>.tex   gzip, the same way: the same two as ASTC, every size, for phones and headsets (as the family's: tools/maketex.py)
import sys, os, json, gzip, struct, numpy as np, astc_encoder as A
from PIL import Image
W = os.environ['SUITS_WORK'] + '/'; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'suits'); os.makedirs(OUT, exist_ok=True)
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
def enc(px, b, srgb):
    h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, 90)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.ascontiguousarray(px).tobytes()), A.ASTCSwizzle.from_str('RGBA')))
def box(js, blobs, path):
    m = json.dumps(js, separators=(',', ':')).encode(); m += b' ' * ((16 - (4 + len(m)) % 16) % 16); z = gzip.compress(struct.pack('<I', len(m)) + m + b''.join(blobs), 9, mtime=0); open(path, 'wb').write(z); return len(z)
class Heap:
    def __init__(s): s.b, s.at = [], 0
    def put(s, d): d = bytes(d); d += b'\0' * ((16 - len(d) % 16) % 16); o = s.at; s.b.append(d); s.at += len(d); return o
for id in sys.argv[1:]:
    d = np.load(W + 'out/' + id + '/geo.npz'); meta = json.load(open(W + 'out/' + id + '/meta.json')); B = np.load(W + 'jimmy.npz'); P, N, T, uv, si, sw, E = (d[k] for k in ('P', 'N', 'T', 'uv', 'si', 'sw', 'E')); H = Heap(); lo, hi = P.min(0), P.max(0); r = {}
    r['pos'] = H.put(np.round((P - lo) / (hi - lo) * 65535).astype('<u2').tobytes()); r['nrm'] = H.put(np.c_[np.round(N * 127), np.zeros(len(N))].astype(np.int8).tobytes()); r['uv'] = H.put(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2').tobytes()); r['si'] = H.put(si.astype(np.uint8).tobytes()); r['sw'] = H.put(sw.astype(np.uint8).tobytes()); r['ex'] = H.put(E.astype('<f4').tobytes()); r['ix'] = H.put(T.astype('<u2' if len(P) < 65536 else '<u4').tobytes())
    g = box({**meta, 'n': len(P), 'tris': len(T), 'lo': lo.round(6).tolist(), 'hi': hi.round(6).tolist(), 'bones': [[str(n), *[round(float(v), 4) for v in p]] for n, p in zip(B['names'], B['rest'])], 'at': r}, H.b, OUT + '/' + id + '.geo')
    c, n = Image.open(W + 'out/' + id + '/c.png'), Image.open(W + 'out/' + id + '/n.png'); c.save(OUT + '/' + id + '_c.webp', quality=88, method=6, alpha_quality=80, exact=True); n.save(OUT + '/' + id + '_n.webp', quality=80, method=6); H = Heap(); maps = {}
    if os.environ.get('QUICK'): print(id, 'quick'); continue      # (to look at on a computer: no ASTC)
    for name, im, b, srgb in (('map', c, 6, True), ('nrm', n, 6, False)):
        f = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
        if srgb: f[..., :3] = lin(f[..., :3])
        lv = []
        while True:
            h, w = f.shape[:2]; q = f.copy()
            if srgb: q[..., :3] = gam(q[..., :3])
            b0 = enc((np.clip(q, 0, 1) * 255 + 0.5).astype(np.uint8), b, srgb); lv.append([w, h, H.put(b0), len(b0)])
            if w == 1: break
            f = (f[0::2, 0::2] + f[1::2, 0::2] + f[0::2, 1::2] + f[1::2, 1::2]) / 4
        maps[name] = {'block': b, 'levels': lv}
    t = box({'maps': maps}, H.b, OUT + '/' + id + '.tex'); print(id, len(P), 'points', len(T), 'triangles | shape', round(g / 1e6, 2), 'MB | headset pictures', round(t / 1e6, 2), 'MB to fetch', round(H.at / 1e6, 2), 'MB on the chip | computer', round(sum(os.path.getsize(f'{OUT}/{id}_{k}.webp') for k in 'cn') / 1e6, 2), 'MB', flush=True)
