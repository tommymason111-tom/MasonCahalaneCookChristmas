# THE TITLE'S PICTURE, put together from title.py's goes at it
#   titlepic.py load <folder> <tall|wide>            : every go in the folder (<shape>_<seed>.exr) averaged into <shape>.npz (needs Blender)
#   titlepic.py show <folder> <tall|wide> <out.png>  : the grain cleaned out, the evening sky put behind, the exposure and the glow of the lights
import sys, os, glob, math, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
def load(D, sh):
    import bpy
    s = 0; w = 0; aux = {}
    for f in sorted(glob.glob(f'{D}/**/{sh}_*.exr', recursive=True)):
        if f.endswith('_aux.exr'): continue
        i = bpy.data.images.load(f); i.colorspace_settings.name = 'Linear Rec.709'; W, H = i.size; a = np.empty(W * H * i.channels, 'f4'); i.pixels.foreach_get(a); a = a.reshape(H, W, i.channels)[::-1]; bpy.data.images.remove(i); n = 1; s = s + a * n; w += n; print('[in]', f, W, H, flush=True)
    a = (s / w).astype('f4'); np.savez(f'{D}/{sh}.npz', a=a.astype('f2')); print('[averaged]', w, a.shape)
IN = np.array([[0.842479062253094, 0.0784335999999992, 0.0792237451477643], [0.0423282422610123, 0.878468636469772, 0.0791661274605434], [0.0423756549057051, 0.0784336, 0.879142973793104]])
def agx(c, ev=0.0, slope=1.0, power=1.0, sat=1.0):
    """the way a film would take it: bright lights go pale and soft instead of flat (AgX)"""
    v = np.maximum(c * 2 ** ev, 1e-10) @ IN.T; x = (np.clip(np.log2(np.maximum(v, 1e-10)), -12.47393, 4.026069) + 12.47393) / 16.5; x2 = x * x; x4 = x2 * x2; y = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; y = np.clip(y, 0, 1); y = np.clip(y * slope, 0, None) ** power; l = (y @ np.array([0.2126, 0.7152, 0.0722]))[..., None]; y = l + (y - l) * sat; return np.clip(y @ np.linalg.inv(IN).T, 0, 1)
def blur(a, r):
    from scipy.ndimage import gaussian_filter as g; return np.stack([g(a[..., k], r, mode='nearest') for k in range(a.shape[-1])], -1)
def lumps(h, w, f, seed, oc=5, sx=1.0):
    from scipy.ndimage import zoom; r = np.random.default_rng(seed); o = np.zeros((h, w), 'f4'); a = 1.0; t = 0
    for k in range(oc): n = max(2, int(f * 2 ** k * h / max(h, w))) + 3, max(2, int(f * sx * 2 ** k * w / max(h, w))) + 3; g = r.random(n, 'f4'); z = zoom(g, ((h + 8) / (n[0] - 2), (w + 8) / (n[1] - 2)), order=3)[:h, :w]; o += a * z; t += a; a *= 0.5
    return o / t
def sky(h, w, sh):
    """dusk: rose low down, then blue, then a deep blue; thin cloud with the last light on it, a moon with a ring of light round it, the first stars"""
    hz = 0.60 if sh == 'tall' else 0.52; y = np.arange(h)[:, None] / h; e = np.clip((hz - y) / hz, 0, 1); K = [(0.0, (0.290, 0.150, 0.150)), (0.10, (0.205, 0.128, 0.185)), (0.24, (0.088, 0.096, 0.205)), (0.46, (0.030, 0.056, 0.152)), (1.0, (0.0062, 0.0165, 0.060))]; P = np.array([k[0] for k in K]); c = np.stack([np.interp(e, P, [k[1][j] for k in K]) for j in range(3)], -1) * np.ones((1, w, 1)); X = (np.arange(w)[None] / h); Y = np.arange(h)[:, None] / h
    cl = lumps(h, w, 3.0, 3, 6, 0.42); wi = np.clip((cl - 0.47) / 0.22, 0, 1) ** 1.3 * np.clip(1.15 - e, 0, 1) * np.clip(e * 9, 0, 1); lit = np.array([0.50, 0.27, 0.27]) * np.clip(1 - e * 1.5, 0, 1)[..., None] + np.array([0.075, 0.105, 0.200]) * np.clip(e * 1.5, 0, 1)[..., None]; c = c * (1 - 0.55 * wi[..., None]) + lit * 0.55 * wi[..., None]
    mx, my, mr = (0.060, 0.225, 0.0150) if sh == 'tall' else (0.80, 0.115, 0.021); d = np.hypot(X - mx, Y - my); g = 0.20 * np.exp(-d / (mr * 1.3)) + 0.045 * np.exp(-d / (mr * 5)) + 0.018 * np.exp(-d / (mr * 16)); c = c + g[..., None] * np.array([0.80, 0.86, 1.0]); m = np.clip((mr - d) * h / 1.6 + 0.5, 0, 1); lx, ly = (X - mx) / mr, (Y - my) / mr; seas = lumps(h, w, 1.0 / mr * 0.9, 9, 4); limb = np.sqrt(np.clip(1 - lx ** 2 - ly ** 2, 0, 1)); ph = np.clip((lx * 0.93 + ly * 0.25 + 1.12) * 2.6, 0.0, 1); moon = 1.4 * (0.13 + 0.52 * np.clip((seas - 0.40) * 4.0, 0, 1)) * (0.62 + 0.38 * limb) * ph; c = c * (1 - (m * ph)[..., None]) + moon[..., None] * np.array([1.0, 0.97, 0.90]) * m[..., None]
    r = np.random.default_rng(12); n = 150
    for _ in range(n):
        sx, sy = r.random() * w, (r.random() ** 1.4) * h * hz * 0.72; b = 0.25 + 1.8 * r.random() ** 6; b *= np.clip((hz - sy / h) / hz * 1.6 - 0.25, 0, 1); q = (0.42 + 0.35 * r.random()) * h / 1000; i0, j0 = int(sy), int(sx); R = int(4 * q) + 2; ys, xs = np.mgrid[max(0, i0 - R):min(h, i0 + R + 1), max(0, j0 - R):min(w, j0 + R + 1)]
        if ys.size and abs(math.hypot(sx / h - mx, sy / h - my)) > mr * 1.6: c[ys, xs] += (b * np.exp(-((ys - sy) ** 2 + (xs - sx) ** 2) / (2 * (q * 0.55) ** 2)))[..., None] * np.array([0.9, 0.95, 1.0])
    return c.astype('f4')
def show(D, sh, out, ev=1.95):
    from PIL import Image; import clean as CL
    a = np.load(f'{D}/{sh}.npz')['a'].astype('f4'); h, w, _ = a.shape; cap = np.minimum(a[..., :3], 60); rgb = CL.clean(cap); A = np.clip(CL.clean(np.repeat(a[..., 3:4], 3, -1))[..., :1], 0, 1); c = rgb + sky(h, w, sh) * (1 - A) * float(os.environ.get('SKY', '0.8'))
    hot = np.clip(c - 0.9, 0, 9); u = h / 2532; c = c + 0.050 * blur(hot, 7 * u) + 0.035 * blur(hot, 22 * u) + 0.028 * blur(hot, 70 * u) + 0.012 * blur(np.clip(c, 0, 4), 160 * u)      # (the glow a lens gives a light)
    # (snow glitters: a dot here and there turned just right to catch the moon or a lamp, more of them close by. The cleaning takes the drawn ones out with the grain)
    r = np.random.default_rng(31); y0 = 0.665 if sh == 'tall' else 0.74; lum = c @ np.array([0.21, 0.72, 0.07], 'f4'); neutral = c.min(-1) / np.maximum(c.max(-1), 1e-4); cl = lumps(h, w, 9.0, 41, 4); sn = np.clip((np.arange(h)[:, None] / h - y0) / 0.05, 0, 1) * np.clip((neutral - 0.34) / 0.1, 0, 1) * np.clip((lum - 0.02) / 0.03, 0, 1)
    gr = lumps(h, w, 260.0, 43, 3) - 0.5 + 0.55 * (blur(r.random((h, w, 1), 'f4'), 0.8 * h / 2796 + 0.3)[..., 0] - 0.5); c = c * (1 + 0.13 * gr * sn)[..., None]
    for _ in range(4600):
        y = y0 + (1 - y0) * r.random() ** 0.8; x = r.random(); i, j = int(y * h), int(x * w); f = (y - y0) / (1 - y0)
        if neutral[i, j] < 0.40 or lum[i, j] < 0.035 or r.random() > np.clip((cl[i, j] - 0.38) * 4.5, 0.06, 1): continue
        b = lum[i, j] * (0.25 + 11.0 * r.random() ** 12); s = (0.40 + 0.38 * f * r.random()) * h / 2796 * 1.25; R = int(3 * s) + 2; ys, xs = np.mgrid[max(0, i - R):min(h, i + R + 1), max(0, j - R):min(w, j + R + 1)]; c[ys, xs] += (b * np.exp(-((ys - y * h) ** 2 + (xs - x * w) ** 2) / (2 * s * s)))[..., None] * (np.array([0.85, 0.92, 1.0]) + 0.35 * (r.random(3) - 0.5))
    p = agx(c, ev, 1.0, 1.16, 1.24); r = np.random.default_rng(1); p = p + (r.random(p.shape) - 0.5) / 255; Image.fromarray((np.clip(p, 0, 1) * 255 + 0.5).astype('u1')).save(out); print('[done]', out, w, h)
if __name__ == '__main__': (load if sys.argv[1] == 'load' else show)(*sys.argv[2:])
