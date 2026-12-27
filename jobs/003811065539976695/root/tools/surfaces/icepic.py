# icepic.py: the ice's one small picture (js/xmas/ice.js), assets/surfaces/ice.webp. Red: four puddles' shapes, how far in from the edge. Green: its cracks and bubbles. Blue: frost, in soft patches. (Green and blue meet themselves on every side)
import os, numpy as np
from PIL import Image
N = 256; R = np.random.default_rng(12); y, x = np.mgrid[0:N, 0:N] / N
def cloud(cells, seed):      # soft patches that repeat
    r = np.random.default_rng(seed); g = r.random((cells, cells)); X, Y = x * cells, y * cells; i, j = X.astype(int), Y.astype(int); u, v = X - i, Y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); q = lambda a, b: g[b % cells, a % cells]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
frost = 0.45 * cloud(6, 1) + 0.3 * cloud(13, 2) + 0.25 * cloud(40, 3)
def cells(n, seed):      # how near the line between the two nearest of n points it is, repeating
    p = np.random.default_rng(seed).random((n, 2)); wx, wy = x + 0.035 * (cloud(9, seed + 1) - 0.5), y + 0.035 * (cloud(9, seed + 2) - 0.5); d = [np.hypot((wx - a + 0.5) % 1 - 0.5, (wy - b + 0.5) % 1 - 0.5) for a, b in p]; d = np.sort(np.array(d), 0); return d[1] - d[0]
crack = 0.8 * np.exp(-cells(9, 5) / 0.003) * np.clip(cloud(7, 8) * 1.8 - 0.3, 0, 1) + 0.45 * np.exp(-cells(40, 6) / 0.004) * np.clip(cloud(8, 9) * 2.4 - 1.1, 0, 1)
for a, b, r in zip(R.random(70), R.random(70), 0.002 + 0.007 * R.random(70) ** 2): d = np.hypot((x - a + 0.5) % 1 - 0.5, (y - b + 0.5) % 1 - 0.5); crack += 0.7 * np.exp(-((d - r) / 0.002) ** 2)
shape = np.zeros((N, N)); H = N // 2; v, u = (np.mgrid[0:H, 0:H] + 0.5) / H * 2 - 1
for k in range(4):
    a = np.arctan2(v, u); r = np.random.default_rng(40 + k); e = 0.74 + sum(r.uniform(-1, 1) * 0.17 / (n ** 0.55) * np.cos(n * a + r.uniform(0, 6.28)) for n in range(2, 9)); e = np.clip(e, 0.3, 0.97); shape[k // 2 * H:k // 2 * H + H, k % 2 * H:k % 2 * H + H] = np.clip(1 - np.hypot(u, v) / e, 0, 1)
im = Image.fromarray((np.clip(np.stack([shape, crack, frost], -1), 0, 1) * 63 + 0.5).astype('u1') * 4); f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'surfaces', 'ice.webp'); im.save(f, lossless=True, quality=100, method=6); print(im.size, os.path.getsize(f) // 1024, 'KB')
