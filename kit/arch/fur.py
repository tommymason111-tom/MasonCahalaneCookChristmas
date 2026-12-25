# the shine on his curls: places for tiny stars, taken from where the light catches his coat in his photograph (assets/photos/archie.jpg). Prints them: across, down (two letters each, base 36), how bright (one)
import sys, numpy as np; from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7); im = Image.open('/home/user/masoncahalanecookchristmas/assets/photos/archie.jpg').convert('RGB'); g = im.convert('L'); f = lambda r: np.asarray(g.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
OUT = [(104,176),(126,168),(150,168),(156,146),(200,108),(250,70),(300,88),(350,90),(396,120),(440,160),(478,215),(503,290),(515,340),(542,400),(580,450),(605,510),(615,600),(610,680),(620,760),(600,830),(570,879),(150,879),(130,790),(108,720),(92,640),(90,575),(108,505),(132,452),(118,432),(98,395),(92,350),(75,312),(60,278),(64,248),(78,218)]
m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(OUT, fill=255); m = np.asarray(m.filter(ImageFilter.MinFilter(9)), np.float32) / 255 > 0.5
a, b, c = f(1.2), f(5), f(16); hi = np.clip(a - b, 0, None); hi /= np.percentile(hi[m], 98); wide = np.clip(b - c, 0, None); wide /= np.percentile(wide[m], 98); w = np.clip(0.8 * np.clip(hi, 0, 1.2) + 0.35 * np.clip(wide, 0, 1.2) - 0.16, 0, None)
yy, xx = np.mgrid[0:880, 0:660]; w = w * m
def spot(x, y, r, k): global w; w = w * (1 - (1 - k) * np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / r ** 2) ** 2))
w[a > 0.62] *= 0.55; spot(290, 214, 42, 0.0); spot(128, 196, 40, 0.15); spot(158, 338, 62, 0.0); spot(200, 693, 34, 0); spot(320, 560, 70, 0.15); w *= np.clip((890 - yy) / 90, 0.25, 1)
N = int(sys.argv[1]); w1 = w ** 1.15; taken = np.zeros((880, 660), bool); out = []; order = rng.choice(w.size, size=min(60000, int((w1 > 0).sum())), replace=False, p=(w1 / w1.sum()).ravel())
for q in order:
    y, x = divmod(int(q), 660); r = 5 if w[y, x] > 0.7 else 7
    if taken[y, x]: continue
    taken[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1] = True; out.append((x, y, min(35, int(4 + 27 * min(1, w[y, x] / 1.1)))))
    if len(out) >= N: break
B = '0123456789abcdefghijklmnopqrstuvwxyz'; print(''.join(B[x // 36] + B[x % 36] + B[y // 36] + B[y % 36] + B[k] for x, y, k in out)); print(len(out), file=sys.stderr)
