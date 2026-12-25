# The cards' pictures for the game, out of what make.py made: python pack.py <layers> <made> <out: assets/menu/cards>. Each as a camera would show it (look.py), its gold marked in its see-through part (0.5)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from look import view; import numpy as np; from PIL import Image; from scipy import ndimage as nd
LAY, IN, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True); rng = np.random.default_rng(4); SNAPS = ['tommy', 'charli', 'joan', 'karen', 'paul', 'lisa', 'michael', 'sophie', 'jimmy']; total = 0
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
def gold(n, w, h):
    """how much of each dot's foil"""
    L = np.asarray(Image.open(f'{LAY}/{n}.png').convert('RGB')).astype('f4') / 255; f = L[..., 0]
    if n.startswith('banner'): return None      # (its red foil and its fine gold line are too thin to need it)
    return np.asarray(Image.fromarray(f).resize((w, h), Image.LANCZOS)).clip(0, 1)
COLOUR = dict(tommy='#3a7bd5', charli='#e05a9a', joan='#e6b422', karen='#a8325a', paul='#c0392b', lisa='#2f8a4a', michael='#d35400', sophie='#8e44ad', jimmy='#16a085')
def grade(n, a):
    """the last touches a printer would give it: the red a true Christmas red (a camera turns it orange), photo paper white, and a crisper edge to the thick lettering, so it reads from across the hall"""
    h, w = a.shape[:2]
    if n == 'print': return np.clip(a * [1.07, 1.03, 0.955], 0, 1)
    if n in ('sandybay', 'tewkes', 'hangry', 'fling', 'roam'):      # (its photo with a good photo's blacks and colours, and its name in darker ink)
        L = np.asarray(Image.fromarray((np.asarray(Image.open(f'{LAY}/{n}.png').convert('RGB')))).resize((w, h), Image.LANCZOS)).astype('f4') / 255; p, i = L[..., 2:3], L[..., 1:2]; q = np.clip((a - 0.5) * 1.17 + 0.475, 0, 1); m = q.mean(-1, keepdims=True); q = m + (q - m) * (0.84 if n == 'tewkes' else 1.0); return np.clip((a * [1.03, 1.0, 0.94] * (1 - i * 0.55)) * (1 - p) + q * p, 0, 1)
    if n.startswith('banner'): r_ = np.clip((a[..., 0] - a[..., 1]) / np.maximum(a[..., 0], 0.05) * 2.2 - 1.0, 0, 1)[..., None]; a = np.clip(a * (1 - r_) * [1.0, 0.98, 0.935] + r_ * (a * [0.86, 0.95, 1.0] + [0, 0.004, 0.030]), 0, 1)
    if n in ('play', 'hownext'): r_ = np.clip((a[..., 0] - a[..., 1]) / np.maximum(a[..., 0], 0.05) * 2.2 - 1.2, 0, 1)[..., None] * (1 - gold(n, w, h)[..., None]); a = a * (1 - r_) + r_ * (a * [0.91, 0.95, 1.0] + [0, 0.004, 0.034])
    if n in ('play', 'help', 'comfort', 'book', 'back', 'howback', 'hownext'):
        L = np.asarray(Image.open(f'{LAY}/{n}{"_2" if n in ("play", "help", "comfort") else ""}.png').convert('RGB')).astype('f4')[..., 2 if n in ('play', 'help', 'comfort') else 1] / 255; m = np.asarray(Image.fromarray(L).resize((w, h), Image.LANCZOS)).clip(0, 1); mm = 1.4 if n != 'book' else 1.0; sh = nd.gaussian_filter(nd.shift(m, (1.5 * mm, -0.5 * mm)), 1.5 * mm) * (1 - m) * 0.42; top = np.clip(m - nd.shift(m, (0.9 * mm, -0.3 * mm)), 0, 1); low = np.clip(m - nd.shift(m, (-0.9 * mm, 0.3 * mm)), 0, 1); a = a * (1 - sh[..., None]) + (top * 0.09 - low * 0.12)[..., None]
        a = a * (1 - m[..., None]) + np.clip(a * [1.05, 1.04, 1.0], 0, 1) * m[..., None]
    return np.clip(a, 0, 1)
def save(n, a, g=None, q=90):
    global total; px = np.clip(a * 255 + rng.random(a.shape[:2] + (1,)) - 0.5 + 0.5, 0, 255).astype('u1')
    if g is not None: px = np.dstack([px, np.round(255 - 127 * g).astype('u1')])
    p = f'{OUT}/{n}.webp'; Image.fromarray(px).save(p, quality=q, method=6, alpha_quality=80, exact=True); total += os.path.getsize(p); print(n, px.shape, os.path.getsize(p) // 1024, 'KB')
for f in sorted(os.listdir(IN)):
    n = f[:-4]
    if not f.endswith('.npy') or n.startswith('bk_'): continue
    a = np.load(f'{IN}/{f}').astype('f4'); h, w = a.shape[:2]; a = grade(n, view(a)); save(n, a, None if n == 'print' or n in ('sandybay', 'tewkes', 'hangry', 'fling', 'roam') else gold(n, w, h), 86 if n in ('sandybay', 'tewkes', 'hangry', 'fling', 'roam') else 88)
if all(os.path.exists(f'{IN}/bk_{k}.npy') for k in SNAPS):
    os.environ['EXPOSE'] = '0.6'; import bpy; bpy.context.scene.view_settings.exposure = 0.55; B = [view(np.load(f'{IN}/bk_{k}.npy').astype('f4')) for k in SNAPS]; q = B[0].shape[0]; s = np.zeros((q * 3, q * 3, 3), 'f4')
    for i, b in enumerate(B):
        c = np.array([int(COLOUR[SNAPS[i]][k:k + 2], 16) / 255 for k in (1, 3, 5)]); c = c / c.mean(); m = b.mean(-1, keepdims=True); k = 0.16 * (1 - np.clip((m - 0.62) / 0.3, 0, 1)); s[i // 3 * q:i // 3 * q + q, i % 3 * q:i % 3 * q + q] = np.clip((m + (b - m) * 1.1) * (1 - k + k * c) * 0.97, 0, 1)
    save('bokeh', s, None, 88)
print('all of them', total // 1024, 'KB')
