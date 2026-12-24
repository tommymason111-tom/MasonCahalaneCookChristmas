# How everything in the park has weathered: one picture that joins up with itself on every side (assets/park/wear.webp), read twice over for every spot by js/levels/park_mat.js, once big and once small.
#   python wear.py        (numpy, scipy, pillow)
#   red     soft blotches (where it's drier, dirtier, mossier)          green   grass in tufts, lit by the park's own low sun, each in the next one's shade (half = as bright as the plain picture)
#   blue    streaks, running up and down (rain down a wall or a roof)   alpha   cracks (1 = a crack), thin and broken
import os, re, sys, hashlib
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '../..')); N = 512; g = np.random.default_rng(11)
v = np.array([float(a) for a in re.search(r'SUN = new THREE\.Vector3\(([^)]*)\)', open(os.path.join(ROOT, 'js/levels/outsun.js')).read()).group(1).split(',')]); v /= np.linalg.norm(v)
even = lambda a: np.argsort(np.argsort(a.ravel())).reshape(a.shape) / (a.size - 1)      # (every shade as common as every other)
blur = lambda a, *s: gaussian_filter(a, s if len(s) > 1 else s[0], mode='wrap')
def cloud(lo, hi, p=1.6, sx=1, sy=1):      # noise with so many waves across the picture
    f = np.fft.fftfreq(N) * N; X, Y = np.meshgrid(f / sx, f / sy); r = np.hypot(X, Y); a = np.where((r >= lo) & (r <= hi), 1 / np.maximum(r, 1) ** p, 0); q = np.fft.ifft2(a * np.exp(2j * np.pi * g.random((N, N)))).real; return q / q.std()
def cells(n, k=2):
    P = g.random((n, 2)) * N; Q = np.concatenate([P + (i * N, j * N) for i in (-1, 0, 1) for j in (-1, 0, 1)]); y, x = np.mgrid[0:N, 0:N]; w = 5.0; d, i = cKDTree(Q).query(np.stack([x + blur(g.normal(size=(N, N)), 9) * 9 * w, y + blur(g.normal(size=(N, N)), 9) * 9 * w], -1).reshape(-1, 2), k=k); return d.reshape(N, N, k), (i % n).reshape(N, N, k)
# tufts: heaps of three sizes, each with its blades falling away from its middle
H = np.zeros((N, N))
for n, tall in ((90, 1.0), (420, 0.55), (1900, 0.28)): d, i = cells(n, 1); R = N / np.sqrt(n) * 0.75; own = g.uniform(0.35, 1.0, n)[i[..., 0]]; H += tall * own * np.sqrt(np.clip(1 - (d[..., 0] / R) ** 2, 0, 1)) * 26
blade = cloud(40, 200, 0.4) * 1.6 + cloud(8, 40, 1) * 1.2; H = blur(H, 0.8) + blade
y, x = np.mgrid[0:N, 0:N].astype('f8'); hx, hz = v[0], v[2]; L = np.hypot(hx, hz); hx, hz = hx / L, hz / L; rise = 0.62; top = np.full((N, N), -1e9)
for s in np.arange(1.5, 60, 1.5): top = np.maximum(top, map_coordinates(H, [y + hz * s, x + hx * s], order=1, mode='wrap') - rise * s)      # (what stands between it and the sun)
gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2; gz = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2; nl = np.sqrt(1 + 0.25 * (gx * gx + gz * gz)); lit = np.clip((-0.5 * gx * hx - 0.5 * gz * hz + rise) / nl, 0, 1.6) * (1 - 0.8 * np.clip((top - H) / 4 + 0.2, 0, 1)); deep = np.clip((H - blur(H, 7)) / 14, -1, 1)
G = blur(lit, 0.6) + deep * 0.35 + 0.1; G = np.clip(0.5 + (G - G.mean()) / G.std() * 0.19, 0, 1); G += 0.5 - G.mean()
R = 0.75 * even(cloud(1, 7, 1.3) + 0.45 * cloud(7, 40, 1.4)) + 0.25 * even(cloud(12, 90, 1.0))
B = even(cloud(3, 200, 0.75, 1, 0.022) + 0.5 * cloud(1, 12, 1, 1, 0.25)); B = 0.85 * B + 0.15 * even(cloud(30, 200, 0.5))
d, i = cells(46); e = d[..., 1] - d[..., 0]; gap = even(cloud(2, 14, 1)); d2, _ = cells(150); e2 = d2[..., 1] - d2[..., 0]
A = np.clip(1 - e / 2.0, 0, 1) * np.clip((gap - 0.42) * 7, 0, 1) + 0.8 * np.clip(1 - e2 / 1.5, 0, 1) * np.clip((gap - 0.72) * 9, 0, 1); A = np.clip(A + 0.55 * np.clip((even(cloud(60, 220, 0.2)) - 0.985) * 90, 0, 1), 0, 1)
px = (np.clip(np.dstack([R, G, B, A]), 0, 1) * 255 + 0.5).astype('u1'); out = os.path.join(ROOT, 'assets/park/wear.webp'); Image.fromarray(px).save(out, 'WEBP', quality=82, method=6, exact=True, alpha_quality=80); JS = os.path.join(ROOT, 'js/levels/park_mat.js'); s = open(JS).read(); open(JS, 'w').write(re.sub(r"(/\*<wear>\*/).*?(/\*</wear>\*/)", lambda m: m.group(1) + "'" + hashlib.sha1(open(out, 'rb').read()).hexdigest()[:8] + "'" + m.group(2), s)); print(os.path.getsize(out) // 1024, 'KB', px.reshape(-1, 4).mean(0).round(), px.reshape(-1, 4).std(0).round())
if len(sys.argv) > 1: b = np.asarray(Image.open(out).convert('RGBA')); Image.fromarray(np.vstack([np.hstack([np.tile(b[..., 0], 1), b[..., 1]]), np.hstack([b[..., 2], b[..., 3]])])).save(sys.argv[1])
