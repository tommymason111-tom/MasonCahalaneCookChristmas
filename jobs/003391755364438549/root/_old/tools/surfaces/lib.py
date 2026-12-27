# What the surfaces are made with: seamless noise, scattered cells, wood, and turning heights into bumps.
# Every picture is worked out in metres on a sheet that wraps round at its edges, twice as big as it's kept, the top row at the top
# (as a canvas is: pack.py turns it over).
import numpy as np
from scipy import ndimage as ndi, fft as sfft
from scipy.spatial import cKDTree
F = np.float32
lin = lambda s: np.where(np.asarray(s, F) <= 0.04045, np.asarray(s, F) / 12.92, ((np.asarray(s, F) + 0.055) / 1.055) ** 2.4).astype(F)
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055).astype(F)
def rgb(c):      # '#aabbcc' or (r, g, b) -> what it really reflects
    if isinstance(c, str): c = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return lin(np.array(c, F) / 255)
sat = lambda x: np.clip(x, 0, 1)
def step(a, b, x): t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t)
mix = lambda a, b, t: a + (b - a) * t
def lay(a, b, t): return a + (b - a) * t[..., None]      # one colour over another
def norm(x): x = x - x.mean(); return (x / (x.std() + 1e-9)).astype(F)

class Sheet:
    """w, h metres; px dots across and down (kept size); worked at twice that"""
    def __init__(s, w, h, pw, ph=None, seed=1, over=2):
        ph = ph or pw; s.w, s.h, s.pw, s.ph, s.over = w, h, pw, ph, over; s.W, s.H = pw * over, ph * over; s.r = np.random.default_rng(seed)
        s.x, s.y = np.meshgrid((np.arange(s.W, dtype=F) + 0.5) / s.W * w, (np.arange(s.H, dtype=F) + 0.5) / s.H * h)
        s.fx = sfft.rfftfreq(s.W, w / s.W).astype(F); s.fy = sfft.fftfreq(s.H, h / s.H).astype(F)[:, None]
    # noise whose lumps are about `size` metres across (sx, sy: along and down), rougher the smaller `slope`. Even: middle 0, spread 1
    def noise(s, sx, sy=None, slope=1.6, lo=None):
        sy = sy or sx; f = np.sqrt((s.fx * sx) ** 2 + (s.fy * sy) ** 2); amp = 1 / (1 + f ** 2) ** (slope / 2 + 0.5)
        if lo: g = np.sqrt((s.fx * lo) ** 2 + (s.fy * lo) ** 2); amp = amp * (g ** 2 / (1 + g ** 2))      # (nothing bigger than lo metres)
        amp[0, 0] = 0; q = sfft.rfft2(s.r.standard_normal((s.H, s.W), dtype=F), workers=2) * amp; return norm(sfft.irfft2(q, (s.H, s.W), workers=2))
    # only lumps about `size` across: grains, pile, stipple
    def grain(s, sx, sy=None, sharp=2.0):
        sy = sy or sx; f = np.sqrt((s.fx * sx) ** 2 + (s.fy * sy) ** 2); amp = np.exp(-((f - 0.5) * sharp) ** 2) if sharp > 0 else np.exp(-f * f); amp = amp.astype(F); amp[0, 0] = 0
        return norm(sfft.irfft2(sfft.rfft2(s.r.standard_normal((s.H, s.W), dtype=F), workers=2) * amp, (s.H, s.W), workers=2))
    def blur(s, a, m, m2=None): return ndi.gaussian_filter(a, ((m2 or m) / s.h * s.H, m / s.w * s.W), mode='wrap')
    # points scattered evenly (n of them); near(): how far to the nearest, the next nearest, and which it is
    def points(s, n, jitter=1.0):
        a = max(1, round(np.sqrt(n * s.w / s.h))); b = max(1, round(n / a)); i, j = np.meshgrid(np.arange(a), np.arange(b)); q = np.stack([(i.ravel() + 0.5 + (s.r.random(a * b) - 0.5) * jitter) / a * s.w, (j.ravel() + 0.5 + (s.r.random(a * b) - 0.5) * jitter) / b * s.h], 1)
        return np.mod(q, [s.w, s.h])
    def near(s, pts, k=2, x=None, y=None, stretch=None):
        x = s.x if x is None else x; y = s.y if y is None else y; box = np.array([s.w, s.h]); q = np.stack([np.mod(x, s.w).ravel(), np.mod(y, s.h).ravel()], 1)
        d, i = cKDTree(np.mod(pts, box) * 0.999999, boxsize=box).query(q, k=k, workers=2); return d.reshape(s.H, s.W, k).astype(F), i.reshape(s.H, s.W, k)
    # read a picture somewhere else (wrapping round): x, y in metres
    def at(s, a, x, y, order=1): return ndi.map_coordinates(a, [np.mod(y / s.h * s.H - 0.5, s.H), np.mod(x / s.w * s.W - 0.5, s.W)], order=order, mode='grid-wrap').astype(F)
    # the same, whole dots only, shifted by so many metres for each piece (quick)
    def shift(s, a, dx, dy):
        iy = np.arange(s.H)[:, None] + np.round(dy / s.h * s.H).astype(np.int32); ix = np.arange(s.W)[None] + np.round(dx / s.w * s.W).astype(np.int32); return a[iy % s.H, ix % s.W]
    # heights (metres) -> bumps; k: how much deeper than life
    def bumps(s, h, k=1.0):
        gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * s.w / s.W) * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * s.h / s.H) * k
        l = np.sqrt(gx * gx + gy * gy + 1); return np.stack([-gx / l, gy / l, 1 / l], -1).astype(F)      # (green is up the picture)
    # n specks sprinkled about, r metres across, 0..1 (frost, grit)
    def dots(s, n, r, vary=0.6):
        a = np.zeros((s.H, s.W), F); np.add.at(a, (s.r.integers(0, s.H, n), s.r.integers(0, s.W, n)), s.r.uniform(1 - vary, 1, n).astype(F)); g = r / 2.2; q = s.blur(a, g) * (2 * np.pi * (g / s.w * s.W) * (g / s.h * s.H)); return sat(q)
    # shrink to the size it's kept at
    def small(s, a): o = s.over; q = a.reshape(s.ph, o, s.pw, o, *a.shape[2:]); return q.mean((1, 3)).astype(F)
    def out(s, col, h, gloss, k=1.0, cav=0.0, mean=None, soft=0.0):
        """col: what it reflects (H, W, 3), h: heights in metres, gloss 0..1 (a number or a picture), cav: how dark its hollows go, mean: the colour it should come out on average"""
        if cav: a = h - s.blur(h, cav_r(s)); col = col * np.exp(np.clip(a / (np.abs(a).mean() * 4 + 1e-9), -1.5, 1.0) * cav)[..., None]
        n = s.small(s.bumps(h, k)); c = s.small(col); g = s.small(np.broadcast_to(np.asarray(gloss, F), h.shape))
        if mean is not None: c = c * (np.asarray(mean, F) / c.reshape(-1, 3).mean(0))
        n = n / np.sqrt((n ** 2).sum(-1, keepdims=True)); return dict(c=(gam(sat(c)) * 255 + 0.5).astype(np.uint8), n=(np.dstack([n[..., 0] * 0.5 + 0.5, n[..., 1] * 0.5 + 0.5, sat(g) * 0.45]) * 255 + 0.5).astype(np.uint8))
cav_r = lambda s: 0.004 * max(1, s.w)

# ---------------------------------------------------------------- wood
# How a board's cut from a tree: the rings are circles round the heart, the heart wanders along the board, so a slice shows long lines at its
# edges and arches down its middle. L: metres along, A: metres across from the board's middle, P: a table of numbers for each board, id: which board
def wood(s, L, A, id, seed, ring=0.006, n=64, knots=0.35, wander=0.012, deep=(0.004, 0.05), side=0.05, klen=1.2, long=0.9):
    r = np.random.default_rng(seed); id = id % n; q = lambda a, b: r.uniform(a, b, n).astype(F)[id]
    w1, w2, w3 = s.noise(long, 0.12, 2.4), s.noise(long * 0.45, 0.05, 2.4), s.noise(long * 0.4, 0.012, 1.4); ox, oy = q(0, s.w), q(0, s.h)
    g = lambda a: s.at_board(a, L, A, ox, oy)
    cx = q(-side, side) + q(-0.06, 0.06) * L + g(w1) * wander; dz = q(*deep) + q(-0.02, 0.03) * L + g(w2) * wander * 0.22      # (how far off the heart, how deep under the face)
    kx, ky, ks = q(0.12, 0.88) * klen, q(-0.055, 0.055), q(0.004, 0.0095); has = q(0, 1) < knots
    e = np.sqrt(((L - kx) / 2.6) ** 2 + (A - ky) ** 2); pull = np.where(has, np.exp(-(e / (ks * 2.2)) ** 2), 0)      # (the grain runs round a knot)
    R = np.sqrt((A - cx + np.sign(A - ky) * pull * ks * 1.4) ** 2 + (dz * 1.0) ** 2) + g(w3) * ring * 0.10; t = R / ring; t = t + 0.35 * np.sin(t * 0.37 + id) ; f = t - np.floor(t); wide = np.floor(t)
    late = step(0.25, 0.93, f) * (1 - step(0.93, 1.0, f)); late = late * (0.65 + 0.35 * np.sin(wide * 2.4 + id * 1.7))      # (each ring: pale spring wood into dark summer wood, then a sharp edge)
    kd = np.sqrt(((L - kx) / 1.5) ** 2 + (A - ky) ** 2) / ks; knot = np.where(has, 1 - step(0.55, 1.25, kd), 0); kr = np.where(has, np.exp(-((kd - 1.15) / 0.28) ** 2), 0); ringk = 0.5 + 0.5 * np.sin(kd * 15)
    return dict(late=late.astype(F), f=f.astype(F), knot=(knot * (0.75 + 0.25 * ringk)).astype(F), rim=kr.astype(F), pull=pull.astype(F), g=g, tone=q(-1, 1), tone2=q(-1, 1), q=q)
def _at_board(s, a, L, A, ox, oy): return s.at(a, L + ox, A + oy, 1)
Sheet.at_board = _at_board
