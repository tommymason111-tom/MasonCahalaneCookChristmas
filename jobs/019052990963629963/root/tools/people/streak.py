# NAN'S DRESS: when her head was put on, the picture for a bit of neck hidden down inside the collar was laid across three pieces of the dress, and they showed as bare
# strips (the back of the waist, across the shoulder blades, under her left arm). Each is filled with the cloth from right beside it, a little piece at a time, whichever bit matches its edges best.
#   MESHOPT=<folder> node pic.mjs out joan.glb w ; python3 streak.py w ; node pic.mjs in joan.glb w/new.webp joan.glb ; then tools/maketex.mjs joan and tools/stamp.py
import sys; import numpy as np; from PIL import Image, ImageDraw, ImageFilter
w = sys.argv[1] + '/'; im = Image.open(w + 'col.webp').convert('RGB'); a = np.asarray(im).astype(float); H, W = a.shape[:2]
T = np.fromfile(w + 'tris.f32', 'f4').reshape(-1, 3, 2) * [W, H]; P = np.fromfile(w + 'pos.f32', 'f4').reshape(-1, 3, 3).mean(1)
dress = (P[:, 1] < 0.752) & (P[:, 1] > 0.27) & (np.abs(P[:, 0]) < 0.16)
pic = Image.new('L', (W, H)); d = ImageDraw.Draw(pic); [d.polygon([tuple(q) for q in t], fill=255) for t in T[dress]]; on = np.asarray(pic) > 0
grow = lambda m, k: np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.MaxFilter(k))) > 0
out = a.copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
skin = (r > 190) & (r < 228) & (r - g > 62) & (r - g < 86) & (g - b > 12) & (g - b < 42)
near = lambda m, k: np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.BoxBlur(k))) / 255.
for x0, y0, x1, y1, how in [(500, 1955, 660, 2012, 0.62), (690, 1938, 805, 1990, 0.62), (150, 1990, 300, 2047, 0.3)]:
    box = np.zeros((H, W), bool); box[y0:y1, x0:x1] = True; core = skin & box & (near(skin, 2) > how); m = grow(core, 7) & (near(core, 4) > 0.1) & on; ok = on & ~grow(m, 3); left = m.copy(); n0 = int(m.sum())
    while left.any():
        ys, xs = np.where(left); x = xs.min(); s = xs < x + 14; ys, xs = ys[s], xs[s]; Y0, Y1, X0, X1 = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5
        part = left[Y0:Y1, X0:X1].copy(); part[:, 18:] = False; known = on[Y0:Y1, X0:X1] & ~left[Y0:Y1, X0:X1]; best = None
        for dy in range(-46, 47):
            for dx in range(-90, 91):
                if Y0 + dy < 0 or Y1 + dy > H or X0 + dx < 0 or X1 + dx > W: continue
                if not ok[Y0 + dy:Y1 + dy, X0 + dx:X1 + dx][part].all(): continue
                e = ((a[Y0 + dy:Y1 + dy, X0 + dx:X1 + dx] - out[Y0:Y1, X0:X1]) ** 2).sum(2); u = known & ok[Y0 + dy:Y1 + dy, X0 + dx:X1 + dx]
                if u.sum() < 0.6 * known.sum() or not u.any(): continue
                c = e[u].mean() * (1 + 0.004 * (abs(dx) + abs(dy)))
                if best is None or c < best[0]: best = (c, dy, dx)
        if best is None: print('nothing fits at', x, ys.min()); left[ys, xs] = False; continue
        _, dy, dx = best; out[ys, xs] = a[ys + dy, xs + dx]; left[ys, xs] = False
    print((x0, y0), 'filled', n0, 'dots')
Image.fromarray(out.astype('u1')).save(w + 'new.png'); Image.fromarray(out.astype('u1')).save(w + 'new.webp', quality=91, method=6)
c = np.asarray(Image.open(w + 'new.webp').convert('RGB')).astype(float); keep = (out == a).all(2); print('elsewhere, the picture differs from before by', round(float(np.abs(c - a)[keep].mean()), 2), 'in 255')
