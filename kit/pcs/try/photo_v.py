# A house's new photo, for both the places it's used: python tools/cards/photo.py <sandybay | tewkes> <the photo, big: 3:2, straight out of the game at ?q=ultra>, from the game's own folder
# Writes assets/menu/<house>.jpg (768 x 512: the painted card's, up till the real one's come) and puts it in assets/menu/cards/<house>.webp, the real card make.py made: its board, gold and lettering stay just as they are, so nothing needs making again.
# The real thing under the hallway's lamps turned a blue sky beige and the shade brown (a camera's idea of it, not an eye's), so the photo goes in as you'd see it: a touch of the lamps' warmth, their light falling off across it as it does across the board, and the board's own thin shadow along its top edge
import sys, os; import numpy as np; from PIL import Image
n, src = sys.argv[1:3]; P = Image.open(src).convert('RGB'); W, H = P.size; assert abs(W / H - 1.5) < 0.01, 'three across to two down, please'; M = 'assets/menu/'; rng = np.random.default_rng(4)
def crisp(im, w, h, k=0.35):
    """brought down in proper light (not in screen numbers, which darkens thin bright things), then what that softened put back"""
    a = np.asarray(im).astype('f4') / 255; a = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4); a = np.dstack([np.asarray(Image.fromarray(a[..., c].astype('f4'), 'F').resize((w, h), Image.LANCZOS)) for c in range(3)]).clip(0, 1); a = np.where(a <= 0.0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - 0.055)
    from scipy import ndimage as nd; y = a @ [0.299, 0.587, 0.114]; d = y - nd.gaussian_filter(y, 0.8); return np.clip(a + np.clip(d * k, -0.05, 0.05)[..., None], 0, 1)
def quiet(a, t):
    from scipy import ndimage as nd; b = np.dstack([nd.gaussian_filter(a[..., c], 1.1) for c in range(3)]); d = a - b; return b + np.sign(d) * np.maximum(np.abs(d) - t, 0) * 1.0
u8 = lambda a: np.clip(a * 255 + rng.random(a.shape[:2] + (1,)), 0, 255).astype('u1')
def lighter(save, cap, qs):
    """the best it can be, and no heavier than the one that's there"""
    for q in qs:
        save(q)
        if os.path.getsize(cap[0]) <= cap[1]: break
    print(cap[0], q, os.path.getsize(cap[0]) // 1024, 'KB (was', cap[1] // 1024, 'KB)')
j, c = f'{M}{n}.jpg', f'{M}cards/{n}.webp'; was = [int(os.environ.get('CAP_JPG', 0)) or os.path.getsize(j), int(os.environ.get('CAP_WEBP', 0)) or os.path.getsize(c)]
s = Image.fromarray(u8(crisp(P, 768, 512))); lighter(lambda q: s.save(j, quality=q, optimize=True, progressive=True, subsampling=0 if q > 90 else 2), (j, was[0]), range(94, 60, -1))
# ---- the real card. Its photo's window, in the card's own thousandths of a metre (layers.cjs): 13 in from the left and the top, and two thirds of the way down
B = np.asarray(Image.open(c).convert('RGB')).astype('f4') / 255; h, w = B.shape[:2]; k = w / 720; x0, y0, x1, y1, r = 13 * k, 13 * k, w - 13 * k, 13 * k + (660 - 22) * 0.67 * k, 3 * k
pw, ph = round(x1 - x0) + 2, round((x1 - x0 + 2) / 1.5); a = quiet(crisp(P, pw, ph, 0.35), 0.012); t = round((ph - (y1 - y0)) / 2); L = np.zeros_like(B); ox, oy = int(x0), int(y0); q = a[t:t + int(y1 - oy) + 2]; q = q[:h - oy, :w - ox]; L[oy:oy + q.shape[0], ox:ox + q.shape[1]] = q
y, x = np.mgrid[:h, :w] + 0.5; dx, dy = np.maximum(np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, 0), np.maximum(np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r, 0); m = np.clip(r - np.hypot(dx, dy) + 0.5, 0, 1)[..., None]
# (the lamps' light across it, from the board either side and below)
g = B @ [0.299, 0.587, 0.114]; e = lambda a_, b_: float(np.median(g[a_, b_])); tl, tr = e(slice(4, 9), slice(20, 200)), e(slice(4, 9), slice(w - 200, w - 20)); bl, br = e(slice(int(y1) + 14, int(y1) + 24), slice(20, 200)), e(slice(int(y1) + 14, int(y1) + 24), slice(w - 200, w - 20)); fx, fy = x / w, np.clip(y / y1, 0, 1); lit = (tl * (1 - fx) + tr * fx) * (1 - fy) + (bl * (1 - fx) + br * fx) * fy; lit = (lit / lit[oy:int(y1), ox:int(x1)].max())[..., None]
L = (0.012 + L * 0.988) * [1.0, 0.985, 0.945] * lit; L = L * (1 - 0.34 * np.exp(-np.clip(y - y0, 0, None) / 1.1) - 0.10 * np.exp(-np.clip(y - y0, 0, None) / 5))[..., None]
o = Image.fromarray(u8(B * (1 - m) + L * m)); lighter(lambda q: o.save(c, quality=q, method=6), (c, was[1]), range(92, 60, -1))
