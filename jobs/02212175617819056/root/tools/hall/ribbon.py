# THE TITLE'S RIBBON: python ribbon.py [where to save it] : assets/title/ribbon.webp. Real satin, not a flat plank: it bows, it has soft folds that catch the
# light where it's been tied, a woven thread, a gold edge that follows the folds, and ends that hang behind in their own shadow. Only sums (numpy): no Blender.
import sys, os, numpy as np; from PIL import Image, ImageFilter
K = 3; W, H = 760 * K, 228 * K; Y, X = np.mgrid[0:H, 0:W].astype('f4') / K; out = np.zeros((H, W, 4), 'f4'); R = np.random.default_rng(4)
def noise(sx, sy, seed):      # soft unevenness, stretched along the ribbon
    n = np.random.default_rng(seed).normal(0, 1, (H, W)).astype('f4'); f = np.fft.rfft2(n); fy = np.fft.fftfreq(H)[:, None]; fx = np.fft.rfftfreq(W)[None]; f *= np.exp(-2 * np.pi ** 2 * ((fx * sx * K) ** 2 + (fy * sy * K) ** 2)); n = np.fft.irfft2(f, (H, W)); return n / n.std()
thread = noise(14, 0.35, 1) * 0.6 + noise(40, 0.8, 2) * 0.4; cloud = noise(38, 16, 3)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def over(rgb, a):
    global out
    a = a[..., None]; al = a + out[..., 3:] * (1 - a); c = (rgb * a + out[..., :3] * out[..., 3:] * (1 - a)) / np.maximum(al, 1e-5); out = np.concatenate([c, al], -1)
def satin(yc, hw, folds, dark, mask, tilt=0.0):
    """yc: the middle of the ribbon at each point, hw: half its width, folds: (where along it, how it leans, how wide, how deep), dark: how much light gets there"""
    v = (Y - yc) / hw; nx = np.full_like(X, tilt)
    for x0, lean, w, d in folds: u = (X - x0 - lean * v - 5 * np.sin(v * 1.7 + x0)) / w; nx += d * u * np.exp(-u * u) * 2.2      # (the slope of a soft fold)
    nx += cloud * 0.018; ny = 0.20 * v + 0.05 * np.sin(v * 2.4 + X * 0.012)
    lit = np.clip(0.80 - 0.50 * nx - 0.36 * ny, 0.20, 1.35)      # (the light's up and to the left)
    sheen = smooth(0.0, 0.72, -nx - 0.10 * ny) * 0.56 + np.exp(-((nx + 0.12) / 0.40) ** 2) * 0.05; sheen *= 1 + 0.16 * thread; back = np.exp(-((nx - 0.42) / 0.16) ** 2) * 0.05      # (satin's long shine, and a little cool light off the snow on the far side of a fold)
    base = np.array([0.600, 0.012, 0.022], 'f4'); c = base * (lit * (1 + 0.045 * thread))[..., None] + np.array([1.0, 0.42, 0.36], 'f4') * sheen[..., None] * 0.70 + np.array([0.35, 0.30, 0.62], 'f4') * back[..., None]
    e = (1 - np.abs(v)) * hw; g = smooth(3.0, 3.9, e) * (1 - smooth(9.6, 10.5, e)); tw = 0.80 + 0.20 * np.sin((X * 1.0 + np.sign(v) * e * 1.4) * 1.55)      # (the gold: a twisted cord woven in near the edge)
    gl = np.clip(lit * 0.72 + sheen * 1.15, 0.12, 1.7) * tw * (0.80 + 0.32 * np.cos((e - 6.7) / 3.4 * 1.45)); c = c * (1 - g[..., None]) + np.array([1.02, 0.66, 0.215], 'f4') * (gl * g)[..., None] + np.array([0.45, 0.36, 0.2], 'f4') * (np.clip(gl - 0.9, 0, 1) * g)[..., None]
    c *= (1 - 0.30 * smooth(1.6, 0.0, np.abs(e - 3.0)) - 0.30 * smooth(1.8, 0.0, np.abs(e - 10.6)))[..., None]; c += (smooth(2.0, 0.4, e) * (v < 0) * 0.16 * lit)[..., None] * np.array([1.0, 0.55, 0.5], 'f4'); c *= (1 - 0.35 * smooth(2.4, 0, e) * (v > 0))[..., None]      # (its own thickness)
    c *= np.asarray(dark, 'f4')[..., None] if np.ndim(dark) else dark; over(np.clip(c, 0, 1.6), np.clip(mask * np.clip(e * 1.4 + 0.5, 0, 1), 0, 1))
def blur(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(r * K)), 'f4') / 255
L, Rr = 112.0, 648.0; bow = lambda x: 5.0 * ((x - 380) / 268) ** 2 + 1.0 * np.sin(x / 47.0)      # (it bows up in the middle a little, and isn't ruled straight)
mid, hw = 98.0 + bow(X), 67.0
front = smooth(L - 0.5, L + 0.5, X - 1.6 * np.sin((Y - mid) / 21)) * (1 - smooth(Rr - 0.5, Rr + 0.5, X + 1.6 * np.sin((Y - mid) / 24 + 1))); fm = front * (np.abs(Y - mid) < hw)
shade = np.roll(np.roll(blur(fm, 7), 9 * K, 0), 0, 1)
for s in (-1, 1):      # the two ends: they come out from behind, lower down, wave, and are cut to a swallow's tail
    xx = X if s < 0 else 760 - X; yc = 126 + 5.5 * np.sin((xx - 30) / 34.0) - 0.03 * (xx - 90); h = 66.0 - 0.02 * (168 - xx); v = (Y - yc) / h
    cut = 24 + 36 * np.clip(1 - np.abs(v), 0, 1) ** 1.05 + 1.2 * np.sin(v * 5); m = smooth(cut - 0.5, cut + 0.5, xx) * (1 - smooth(166.5, 167.5, xx)); f = [(62, 9, 22, -0.60), (104, -8, 18, 0.50)] if s < 0 else [(760 - 66, -10, 20, 0.62), (760 - 102, 7, 21, -0.52)]
    satin(yc, h, f, (1 - 0.72 * np.clip(shade * 1.25, 0, 1)) * (1 - 0.34 * smooth(92, 118, xx)), m, 0.04 * s)
    # the bit that turns back under: a dark fold from the front's bottom corner to the end's
    a, b = 113.0, 167.0; t = np.clip((xx - a) / (b - a), 0, 1); top = 98 + bow(np.float32(a)) + hw - 2; low = yc + h; fold = (xx > a) * (xx < b) * (Y > top - 4) * (Y < top + (low - top) * t ** 0.9); c = np.array([0.20, 0.004, 0.010], 'f4') * (0.55 + 0.75 * t)[..., None] * (1 + 0.06 * thread)[..., None]; over(c, blur(fold.astype('f4'), 0.35))
# the front: smooth where the words go, gathered towards both ends where it turns away
turn = 1 - 0.62 * smooth(26, 0, X - L) ** 1.3 - 0.66 * smooth(26, 0, Rr - X) ** 1.3
satin(mid, hw, [(150, 15, 21, -0.62), (196, -12, 26, 0.40), (243, 10, 34, -0.16), (300, 40, 90, -0.055), (480, -30, 90, 0.05), (536, 12, 32, -0.18), (578, -13, 24, 0.44), (616, 12, 18, -0.56)], turn, front)
rgb = out[..., :3]; rgb = np.where(rgb > 0.75, 0.75 + 0.25 * np.tanh((rgb - 0.75) / 0.25), rgb); im = np.concatenate([np.clip(rgb, 0, 1) ** (1 / 1.12), out[..., 3:]], -1); im = Image.fromarray((im * 255 + 0.5).astype('u1'), 'RGBA')
O = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'title', 'ribbon.webp'); im.resize((760, 228), Image.LANCZOS).save(O, quality=88, method=6, alpha_quality=92); print('ribbon', os.path.getsize(O) // 1024, 'KB')
