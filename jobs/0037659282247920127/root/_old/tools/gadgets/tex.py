# (called by make.mjs) <in.json> <out.tex>: a gadget's pictures, ready-made for a phone's or a headset's chip, with all their smaller copies. Bottom row first, the way a picture that's been painted goes to the chip.
import sys, json, gzip, struct, io, base64, os
import numpy as np, astc_encoder as A
Q = float(os.environ.get('ASTC_Q', 98)); lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
prof = lambda srgb: A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR
def ctx(srgb, b): return A.ASTCContext(A.ASTCConfig(prof(srgb), b, b, 1, Q))
def close(px, d, c, w, h):      # (how near it is to the picture it's made from, dB)
    im = A.ASTCImage(A.ASTCType.U8, w, h, 1); c.decompress(d, im, A.ASTCSwizzle.from_str('RGBA')); e = np.frombuffer(bytes(im.data), 'u1').reshape(h, w, 4).astype('f4') - px; return ' '.join(f'{10 * np.log10(65025 / max(1e-9, float((e[..., k] ** 2).mean()))):.0f}' for k in range(4))
P = {}; blobs = []; at = 0
for name, p in json.load(open(sys.argv[1])):
    f = np.frombuffer(base64.b64decode(p['rgba']), 'u1').reshape(p['h'], p['w'], 4)[::-1].astype('f4') / 255; s = p['srgb']; f = np.dstack([lin(f[..., :3]) if s else f[..., :3], f[..., 3]]); b = p.get('block', 4); c = ctx(s, b); L = []
    while True:
        h, w = f.shape[:2]; px = (np.clip(np.dstack([gam(f[..., :3]) if s else f[..., :3], f[..., 3]]), 0, 1) * 255 + 0.5).astype('u1'); d = bytes(c.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA')))
        if not L: print('  ', name, w, h, f'{b}x{b}, dB from the painted one (red, green, blue, see-through):', close(px.astype('f4'), d, c, w, h))
        L.append([w, h, at, len(d)]); blobs.append(d); at += len(d)
        if not p['mips'] or (w == 1 and h == 1): break
        if h > 1: f = (f[0::2][:h // 2] + f[1::2][:h // 2]) / 2
        if w > 1: f = (f[:, 0::2][:, :w // 2] + f[:, 1::2][:, :w // 2]) / 2
    P[name] = dict(block=b, levels=L, aniso=p['aniso'], again=p['again'], srgb=s, own=bool(p.get('own')))
h = json.dumps(dict(pictures=P)).encode(); h += b' ' * ((4 - len(h) % 4) % 4); bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(h)) + h + b''.join(blobs)); g.close(); open(sys.argv[2], 'wb').write(bio.getvalue()); print(os.path.basename(sys.argv[2]).ljust(14), f'{at // 1024}K, {len(bio.getvalue()) // 1024}K to fetch')
