# bits.py's pictures put on one sheet: python sheet.py <folder of pictures> <assets/menu/bits.webp> [quality]
# (512 x 640: the fir, 238 down, the holly and berries that lie on it, 238 down, then holly for the banner 184 x 158, the pair's soft shadow 160 x 70 and a bit of peg wood 128 x 128)
import sys, numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage as nd
D, OUT = sys.argv[1], sys.argv[2]; Q = int(sys.argv[3]) if len(sys.argv) > 3 else 82; W, H, F = 512, 640, 238; sheet = np.zeros((H, W, 4), np.float32)
def small(name, w, h):      # (averaged with see-through taken into account, so no dark or light edge comes in)
    a = np.asarray(Image.open(f'{D}/{name}.png').convert('RGBA'), np.float32) / 255; a[..., :3] *= a[..., 3:]; im = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]; a = np.clip(np.stack(im, -1), 0, 1); a[..., :3] = np.clip(a[..., :3] / np.maximum(a[..., 3:], 1e-3), 0, 1); return a
def put(a, x, y): sheet[y:y + a.shape[0], x:x + a.shape[1]] = a
fir, front, holly = small('sprig', 512, F), small('front', 512, F), small('holly', 184, 158)
for a, k in ((fir, 1.18), (front, 1.06), (holly, 1.06)): a[..., :3] = np.clip(a[..., :3] * k, 0, 1)
put(fir, 0, 0); put(front, 0, F); put(holly, 0, 2 * F)
al = np.pad(np.maximum(fir[..., 3], front[..., 3]), 60); s = nd.gaussian_filter(al, 14); s = np.asarray(Image.fromarray(s).resize((160, 70), Image.BOX)); e = np.zeros((70, 160, 4), np.float32); e[..., 3] = np.clip(s * 0.85, 0, 1); e[..., :3] = (0.10, 0.03, 0.02); put(e, 188, 2 * F)
# (the wood: long pale grain, a darker line here and there; near white, as the peg's own colour is multiplied by it)
rng = np.random.default_rng(3); n = nd.gaussian_filter(rng.standard_normal((128, 128)), (26, 1.1), mode='wrap'); n /= n.std(); m = nd.gaussian_filter(rng.standard_normal((128, 128)), (40, 4), mode='wrap'); m /= m.std(); f = nd.gaussian_filter(rng.standard_normal((128, 128)), (3, 0.6), mode='wrap'); f /= f.std()
v = np.clip(0.86 + 0.045 * n + 0.05 * m + 0.02 * f, 0.5, 1); w = np.ones((128, 128, 4), np.float32); w[..., 0] = v; w[..., 1] = v ** 1.18; w[..., 2] = v ** 1.5; put(w, 352, 500)
# the colours run out past the edges of each, under what's see-through
for y0, y1 in ((0, F), (F, 2 * F), (2 * F, H)): r = sheet[y0:y1]; ix = nd.distance_transform_edt(r[..., 3] < 0.35, return_distances=False, return_indices=True); r[..., :3] = r[ix[0], ix[1], :3]
Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(OUT, quality=Q, method=6, exact=True, alpha_quality=80); import os; print(OUT, os.path.getsize(OUT) // 1024, 'KB')
