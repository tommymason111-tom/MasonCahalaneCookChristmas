# (called by maketex.mjs) <folder with c.webp, n.webp, tris.f32> <out, without .lo.tex / .hi.tex> <block size of the colour picture: 4, 5 or 6>
import sys, os, io, json, gzip, struct
import numpy as np, astc_encoder as A
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
tmp, out, blk = sys.argv[1], sys.argv[2], int(sys.argv[3])
T = np.fromfile(tmp + '/tris.f32', np.float32).reshape(-1, 3, 2)

def enc(px, b, srgb):
    h, w = px.shape[:2]; rgba = np.dstack([px, np.full((h, w), 255, np.uint8)])
    cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, 98))
    return cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, rgba.tobytes()), A.ASTCSwizzle.from_str('RGBA'))
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
def half(f):      # the next mip level: each 2 x 2 averaged (as the graphics chip makes them)
    h, w = f.shape[:2]; f = f[:max(1, h - h % 2) if h > 1 else 1, :max(1, w - w % 2) if w > 1 else 1]
    if f.shape[0] > 1: f = (f[0::2] + f[1::2]) / 2
    if f.shape[1] > 1: f = (f[:, 0::2] + f[:, 1::2]) / 2
    return f
def used(w, h, m):      # the dots some triangle uses, and m more all round
    im = Image.new('L', (w, h)); d = ImageDraw.Draw(im); P = (T % 1.0000001) * [w, h]
    for t in P: d.polygon([tuple(x) for x in t], fill=255, outline=255)
    return np.asarray(im.filter(ImageFilter.MaxFilter(2 * m + 1))) > 0

# (two files: 'lo' has the levels up to 1024 and the little readable picture, 'hi' the big ones, which arrive a moment later)
F = {k: {'blobs': [], 'at': 0, 'meta': {'maps': {}}} for k in ('lo', 'hi')}
def put(k, b):
    b = bytes(b) + b'\0' * ((16 - len(b) % 16) % 16); f = F[k]; f['blobs'].append(b); f['at'] += len(b); return f['at'] - len(b)
def chain(im, name, b, srgb):
    px = np.asarray(im.convert('RGB')); f = (lin(px / 255.0) if srgb else px / 255.0).astype(np.float32); lv = {'lo': [], 'hi': []}
    while True:
        h, w = f.shape[:2]; q = np.clip((gam(f) if srgb else f) * 255 + 0.5, 0, 255).astype(np.uint8)
        if max(w, h) >= 512:      # (the filling between the pieces: blank it in the big levels; the small ones keep it, so nothing bleeds in far away)
            u = used(w, h, 8); B = 16; H, W = (h + B - 1) // B, (w + B - 1) // B; m = np.zeros((H * B, W * B), bool); m[:h, :w] = u
            m = m.reshape(H, B, W, B).any((1, 3)).repeat(B, 0).repeat(B, 1)[:h, :w]; q = q.copy(); q[~m] = q[u].mean(0).astype(np.uint8)
        d = enc(q, b, srgb); k = 'hi' if max(w, h) > 1024 else 'lo'; lv[k].append([w, h, put(k, d), len(d)])
        if w == 1 and h == 1: break
        f = half(f)
    for k in F: F[k]['meta']['maps'][name] = {'block': b, 'levels': lv[k]}

c, n = Image.open(tmp + '/c.webp').convert('RGB'), Image.open(tmp + '/n.webp').convert('RGB')
chain(c, 'map', blk, True)
k = min(1, int(os.environ.get('NRM', 2048)) / max(n.size)); chain(n.resize((round(n.width * k), round(n.height * k)), Image.BOX), 'nrm', 6, False)
bio = io.BytesIO(); c.resize((1024, 1024), Image.BOX).save(bio, 'WEBP', quality=int(os.environ.get('PICQ', 92)), method=6); d = bio.getvalue()
F['lo']['meta']['pic'] = [put('lo', d), len(d)]; say = []
for k, f in F.items():
    js = json.dumps(f['meta'], separators=(',', ':')).encode(); js += b' ' * ((16 - (4 + len(js)) % 16) % 16)
    z = gzip.compress(struct.pack('<I', len(js)) + js + b''.join(f['blobs']), 9, mtime=0); open(out + '.' + k + '.tex', 'wb').write(z)
    say.append('%s: %.2f MB on the chip, %.2f MB to download' % (k, f['at'] / 1e6, len(z) / 1e6))
print(os.path.basename(out), c.size, ' | '.join(say), flush=True)
