# the shine on his curls: places for tiny stars, taken from where the light catches his coat in his photograph (assets/photos/archie.jpg). Prints them: across, down (two letters each, base 36), how bright (one)
import sys, numpy as np; from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7); im = Image.open('/home/user/masoncahalanecookchristmas/assets/photos/archie.jpg').convert('RGB'); g = im.convert('L'); f = lambda r: np.asarray(g.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
OUT = [(104,176),(126,168),(150,168),(156,146),(200,108),(250,70),(300,88),(350,90),(396,120),(440,160),(478,215),(503,290),(515,340),(542,400),(580,450),(605,510),(615,600),(610,680),(620,760),(600,830),(570,879),(150,879),(130,790),(108,720),(92,640),(90,575),(108,505),(132,452),(118,432),(98,395),(92,350),(75,312),(60,278),(64,248),(78,218)]
m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(OUT, fill=255); m = np.asarray(m.filter(ImageFilter.MinFilter(9)), np.float32) / 255 > 0.5
a, b, c = f(1.2), f(5), f(16); hi = np.clip(a - b, 0, None); hi /= np.percentile(hi[m], 98); wide = np.clip(b - c, 0, None); wide /= np.percentile(wide[m], 98); w = np.clip(0.8 * np.clip(hi, 0, 1.2) + 0.35 * np.clip(wide, 0, 1.2) - 0.16, 0, None)
yy, xx = np.mgrid[0:880, 0:660]; w = w * m; w *= 1 + 0.9 * np.exp(-(((xx - 330) / 130) ** 2 + ((yy - 130) / 70) ** 2)) + 0.35 * (yy < 520) * (xx > 400)
def spot(x, y, r, k): global w; w = w * (1 - (1 - k) * np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / r ** 2) ** 2))
w[a > 0.62] *= 0.55; spot(290, 214, 42, 0.0); spot(128, 196, 40, 0.15); spot(158, 338, 62, 0.0); spot(200, 693, 34, 0); spot(320, 560, 70, 0.15); w *= np.clip((890 - yy) / 90, 0.25, 1)
# strand by strand: from each bit of shine, along the way the hair lies there, both ways
S2 = np.asarray(g.filter(ImageFilter.GaussianBlur(2.2)), np.float32); gy, gx = np.gradient(S2); bl = lambda q, r: np.asarray(Image.fromarray(q.astype(np.float32), 'F').filter(ImageFilter.BoxBlur(r)).filter(ImageFilter.BoxBlur(r)), np.float32) if False else None
def box(q, r):
    for ax in (0, 1):
        for _ in range(2): p = np.pad(q, [(r + 1, r) if k == ax else (0, 0) for k in (0, 1)], mode='edge'); s = np.cumsum(p, ax, dtype=np.float64); n = q.shape[ax]; q = ((np.take(s, np.arange(2 * r + 1, 2 * r + 1 + n), ax) - np.take(s, np.arange(0, n), ax)) / (2 * r + 1)).astype(np.float32)
    return q
jxx, jyy, jxy = box(gx * gx, 3), box(gy * gy, 3), box(gx * gy, 3); th = 0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2; dx, dy = np.cos(th), np.sin(th)
N, LEN, STEP, GAP = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]); taken = np.zeros((880, 660), bool); out = []; n = 0; score = w + rng.random(w.shape) * 0.12 * (w > 0); order = np.argsort(-score.ravel())[:120000]
rng.shuffle(order[4000:]) if False else None
for q in order:
    y, x = divmod(int(q), 660)
    if taken[y, x] or w[y, x] < 0.055: continue
    pts = [(x, y)]
    for way in (1, -1):
        px, py, vx, vy = float(x), float(y), way * dx[y, x], way * dy[y, x]
        for i in range(LEN // 2):
            for _ in range(2):
                ix, iy = int(round(px)), int(round(py))
                if not (0 <= ix < 660 and 0 <= iy < 880): break
                ux, uy = dx[iy, ix], dy[iy, ix]; s = 1 if ux * vx + uy * vy >= 0 else -1; vx, vy = 0.45 * vx + 0.55 * s * ux, 0.45 * vy + 0.55 * s * uy; l = np.hypot(vx, vy) or 1; vx /= l; vy /= l; px += vx * STEP / 2; py += vy * STEP / 2
            ix, iy = int(round(px)), int(round(py))
            if not (0 <= ix < 660 and 0 <= iy < 880) or not m[iy, ix] or taken[iy, ix] or w[iy, ix] <= 0: break
            pts.append((ix, iy)) if way > 0 else pts.insert(0, (ix, iy))
    if len(pts) < 3: continue
    for ix, iy in pts: taken[max(0, iy - GAP):iy + GAP + 1, max(0, ix - GAP):ix + GAP + 1] = True
    L = len(pts); top = min(1, w[y, x] / 0.95)
    for i, (ix, iy) in enumerate(pts): e = np.sin(np.pi * (i + 0.7) / (L + 0.4)) ** 0.6; out.append((ix, iy, min(35, int(5 + 30 * (0.42 + 0.58 * top) * e * (0.7 + 0.3 * rng.random())))))
    n += 1
    if len(out) >= N: break
B = '0123456789abcdefghijklmnopqrstuvwxyz'; print(''.join(B[x // 36] + B[x % 36] + B[y // 36] + B[y % 36] + B[k] for x, y, k in out)); print(len(out), 'in', n, 'strands', file=sys.stderr)
