# The clouds over Sandy Bay (assets/park/clouds.webp): a layer of fair-weather cloud seen from underneath, so it flattens out towards the horizon as a real sky does.
# White, with how thick it is in the see-through part. All round across, straight up at the top, a touch below the horizon at the bottom (the dome in sandybay.js).
#   python tools/park/sky.py [preview.png]
import os, sys, re, hashlib, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/park/clouds.webp'); W, H, SS = 2048, 512, 2
def noise(x, y, seed):      # smooth noise, -1..1
    rng = np.random.default_rng(seed); a = rng.uniform(0, 2 * np.pi, (256, 256)); gx, gy = np.cos(a), np.sin(a); xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - xi, y - yi; f = lambda t: t * t * t * (t * (t * 6 - 15) + 10); sx, sy = f(fx), f(fy)
    d = lambda i, j: gx[(yi + j) & 255, (xi + i) & 255] * (fx - i) + gy[(yi + j) & 255, (xi + i) & 255] * (fy - j)
    return 1.5 * ((d(0, 0) * (1 - sx) + d(1, 0) * sx) * (1 - sy) + (d(0, 1) * (1 - sx) + d(1, 1) * sx) * sy)
def fbm(x, y, seed, n, gain=0.5): return sum(noise(x * 2 ** k + 17.3 * k, y * 2 ** k - 9.1 * k, seed + k) * gain ** k for k in range(n)) / sum(gain ** k for k in range(n))
sm = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1))
az = (np.arange(W * SS) + 0.5) / (W * SS) * 2 * np.pi; el = np.pi / 2 - (np.arange(H * SS) + 0.5) / (H * SS) * 0.52 * np.pi; az, el = np.meshgrid(az, el); s = np.sin(np.maximum(el, 0)); R = 26.0; t = np.sqrt(R * R * s * s + 2 * R + 1) - R * s; x, y = t * np.cos(el) * np.cos(az) + 31.7, t * np.cos(el) * np.sin(az) + 12.9
wx, wy = fbm(x * 0.7, y * 0.7, 5, 4), fbm(x * 0.7 + 40, y * 0.7, 9, 4)
puff = fbm(x * 0.62 + wx * 0.3, y * 0.62 + wy * 0.3, 21, 7, 0.56); big = noise(x * 0.23, y * 0.23, 77); a = sm(-0.02, 0.3, puff + big * 0.2 + 0.02) ** 1.1      # heaps, ragged at the edges, more of them in some parts of the sky than others
c, k = np.cos(0.5), np.sin(0.5); u, v = x * c + y * k, -x * k + y * c; veil = fbm(u * 0.3 + wx * 0.25, v * 1.15 + wy * 0.32, 41, 6, 0.6); b = sm(-0.02, 0.52, veil + noise(x * 0.17, y * 0.17, 63) * 0.35) * 0.55      # and long thin streaks high above them
al = 1 - (1 - a * 0.95) * (1 - b); al *= sm(0.0, 0.09, el) * (0.72 + 0.28 * sm(0.1, 0.4, el)); thick = np.clip(puff * 1.5, 0, 1) * a; lum = 1 - 0.13 * thick - 0.05 * sm(0.1, 0.5, fbm(x * 1.7, y * 1.7, 90, 4)) * a
im = np.stack([lum * 0.985, lum * 0.992, lum, al], -1); im = im.reshape(H, SS, W, SS, 4).mean((1, 3)); im = Image.fromarray((np.clip(im, 0, 1) * 255 + 0.5).astype('uint8'), 'RGBA'); im.save(OUT, quality=82, method=6, exact=True); print(os.path.getsize(OUT) // 1024, 'KB; cover', round(float(im.getchannel('A').crop((0, 100, W, 470)).resize((1, 1)).getpixel((0, 0))) / 255, 2))
if len(sys.argv) > 1: bg = Image.new('RGBA', im.size, (110, 170, 235, 255)); bg.alpha_composite(im); bg.convert('RGB').save(sys.argv[1])
JS = os.path.join(os.path.dirname(OUT), '../../js/levels/park_mat.js'); s = open(JS).read(); open(JS, 'w').write(re.sub(r'(/\*<clouds>\*/).*?(/\*</clouds>\*/)', lambda m: m[1] + repr(hashlib.md5(open(OUT, 'rb').read()).hexdigest()[:8]) + m[2], s))
