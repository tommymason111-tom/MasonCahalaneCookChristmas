# THE CLOTH ITSELF: every weave, knit, print and stitch, painted on the flat. Each is f(X, Y) -> colour (as on a screen, 0..1), how high it stands (metres), how shiny (0 .. 0.45; over 0.55: metal).
from tailor import *
_R = {}
def noise(X, Y, size, seed=0, ax=1.0, ay=1.0):
    """soft blotches about `size` metres across, -1..1 or so (longer across by ax, down by ay)"""
    k = seed % 97
    if k not in _R: r = np.random.default_rng(k).standard_normal((512, 512)); r = gaussian_filter(r, 3.0, mode='wrap'); _R[k] = (r / r.std()).astype('f4')
    q = 8.0 / size; return map_coordinates(_R[k], [(np.asarray(Y) * q / ay + 31.7 * seed) % 512, (np.asarray(X) * q / ax + 17.3 * seed) % 512], order=1, mode='grid-wrap') * 0.6
def fbm(X, Y, size, seed=0, n=3, ax=1.0, ay=1.0): r = 0; w = 0; [(r := r + noise(X, Y, size / 2 ** i, seed + i * 7, ax, ay) * 0.6 ** i, w := w + 0.6 ** i) for i in range(n)]; return r / w
def tone(c, k): c = rgb(c); return np.clip(c * (1 + k) if k < 0 else c + (1 - c) * k, 0, 1)
def mix(a, b, t): t = np.clip(t, 0, 1)[..., None]; return rgb(a) * (1 - t) + rgb(b) * t
def shade(c, v, k=0.25): """a colour, v darker (-1) to lighter (1)"""; return np.clip(rgb(c) * (1 + k * v[..., None]) + 0.10 * k * np.maximum(v, 0)[..., None], 0, 1)

def melton(c, seed=0, nap=0.22, fleck=0.35):
    """felted coat wool: no weave to see, short fibres lying every way, a little cloudy where it's been brushed"""
    def f(X, Y):
        a = noise(X, Y, 0.0045, seed, 2.6, 0.55) + noise(X, Y, 0.0045, seed + 1, 0.55, 2.6) + 0.8 * noise(X, Y, 0.0032, seed + 2); b = fbm(X, Y, 0.05, seed + 3); v = 0.40 * a + 0.5 * b; col = shade(c, v, nap); w = np.clip(noise(X, Y, 0.0034, seed + 5, 3.0, 0.6) - 1.0, 0, 1) * fleck; return col * (1 - w[..., None]) + tone(c, 0.45) * w[..., None], 0.00022 * a + 0.0004 * b, 0.06 + 0 * X
    return f
def twill(c, p=0.0042, seed=0, k=0.20, herring=0.0):
    """woven on the slant (herring: turned about every so far across: herringbone)"""
    def f(X, Y):
        x = np.abs(((X / herring + 0.25) % 1) - 0.5) * herring * 2 if herring else X; t = np.sin((x + Y) / p * TAU); u = noise(X, Y, 0.003, seed, 2, 0.6); col = shade(c, 0.75 * t + 0.35 * u + 0.35 * fbm(X, Y, 0.06, seed + 2), k); return col, 0.00018 * t + 0.0001 * u, 0.07 + 0 * X
    return f
def wax(c, seed=0):
    """waxed cotton: smooth, dark, rubbed paler along its creases"""
    def f(X, Y):
        a, b = fbm(X, Y, 0.10, seed), fbm(X, Y, 0.045, seed + 4, 4, 1.0, 1.6); r = np.exp(-(noise(X, Y, 0.05, seed + 9, 1.3, 1.0) / 0.10) ** 2) * sm(-0.2, 0.9, a); q = noise(X, Y, 0.0022, seed + 2, 1.5, 1.5); return mix(shade(c, 0.55 * a + 0.5 * b + 0.12 * q, 0.34), tone(c, 0.20), r * 0.35), 0.0006 * b - 0.0004 * r + 0.00006 * q, 0.27 + 0.06 * a
    return f
def corduroy(c, p=0.0046, seed=0, along=False):
    def f(X, Y): x = Y if along else X; t = np.abs(np.sin(x / p * PI)) ** 0.7; n = noise(X, Y, 0.0026, seed); return shade(c, (t - 0.55) * 1.5 + 0.35 * n + 0.3 * fbm(X, Y, 0.05, seed + 3), 0.42), 0.0009 * t + 0.0001 * n, 0.05 + 0 * X
    return f
def puffed(base, d=0.052, deep=0.0050):
    """quilted in diamonds: stuffed between the lines of stitching, puckered along them"""
    def f(X, Y):
        c, h, g = base(X, Y); u, v = (X + Y * 0.92) / d, (X - Y * 0.92) / d; e1, e2 = np.abs((u % 1) - 0.5) * 2, np.abs((v % 1) - 0.5) * 2; q = 1 - np.maximum(e1, e2); w1, w2 = (1 - e1) * d * 0.5, (1 - e2) * d * 0.5; q = np.minimum(w1, w2)      # (how far from the nearest line)
        pk = np.where(w1 < w2, np.sin((v * d) / 0.0068 * TAU / 2), np.sin((u * d) / 0.0068 * TAU / 2)); up = 1 - np.exp(-q / 0.0085); st = np.exp(-(q / 0.0009) ** 2) * (pk > -0.35); c = np.clip(c * (0.70 + 0.34 * up)[..., None], 0, 1); return np.clip(c * (1 - 0.25 * st[..., None]), 0, 1), h + deep * up + 0.00028 * pk * np.exp(-(q - 0.004) ** 2 / 0.00002) - 0.0004 * st, g
    return f
def nylon(c, seed=0, g=0.30):
    def f(X, Y): a = fbm(X, Y, 0.03, seed, 3, 1, 1.4); return shade(c, 0.5 * a, 0.18), 0.0005 * a, g + 0.05 * a
    return f
def satin(c, seed=0):
    def f(X, Y): a = fbm(X, Y, 0.09, seed, 2, 0.5, 2.4); return shade(c, 0.7 * a, 0.22), 0.0010 * a, 0.30 + 0.05 * a
    return f
def cotton(c, seed=0, k=0.10):
    def f(X, Y): a = noise(X, Y, 0.003, seed, 2.4, 0.5) + noise(X, Y, 0.003, seed + 1, 0.5, 2.4); b = fbm(X, Y, 0.05, seed + 2); return shade(c, 0.35 * a + 0.4 * b, k), 0.00006 * a + 0.0003 * b, 0.08 + 0 * X
    return f
def knit(c, p=0.0052, seed=0, cable=0.0, k=0.40):
    """stocking stitch: rows of little Vs (cable: twisted ropes up it, this far apart)"""
    def f(X, Y):
        x, y = X / p, Y / (p * 0.74); s = (x % 1) - 0.5; t = ((y + np.abs(s) * 1.5) % 1) - 0.5; v = (1 - (np.abs(s) * 2 - 0.5) ** 2 * 3.2) * 0.5 + (1 - (t * 2) ** 2) * 0.5; n = noise(X, Y, 0.004, seed); h = 0.0009 * v; col = v - 0.55
        if cable:
            z = (((X / cable) % 1) - 0.5) * cable; y = Y / 0.046 * TAU; r = 0.0062; h2 = 0 * X      # (two strands, going over and under each other)
            for q in (0, PI): cx = 0.0050 * np.sin(y + q); over = 0.5 + 0.5 * np.cos(y + q); b = np.sqrt(np.clip(1 - ((z - cx) / r) ** 2, 0, 1)); h2 = np.maximum(h2, b * (0.0022 + 0.0016 * over))
            m = sm(0.0135, 0.0120, np.abs(z)); gut = np.exp(-((np.abs(z) - 0.0142) / 0.0016) ** 2); h = h * (1 - 0.6 * m) + h2 * m - 0.0012 * gut; col = col * (1 - 0.5 * m) + m * (h2 / 0.0030 - 0.75) - 0.8 * gut
        return shade(c, 0.9 * col + 0.3 * n + 0.25 * fbm(X, Y, 0.05, seed + 1), k), h, 0.04 + 0 * X
    return f
def rib(c, p=0.0060, seed=0, k=0.45):
    def f(X, Y): t = np.abs(np.sin(X / p * PI)); v = 0.75 + 0.25 * np.abs(np.sin(Y / 0.0036 * PI)); n = noise(X, Y, 0.004, seed); return shade(c, 1.4 * (t * v - 0.55) + 0.25 * n, k), 0.0012 * t * v, 0.04 + 0 * X
    return f
def checked(c, lines, p, base=cotton, seed=0):
    """a check: lines: [(where across the repeat 0..1, how wide 0..1, its colour, how strong, 'x' or 'y' or 'xy')]; p: the repeat, in metres"""
    b = base(c, seed)
    def f(X, Y):
        col, h, g = b(X, Y); lum = col.mean(-1, keepdims=True) / max(1e-3, rgb(c).mean())
        for at, w, cc, k, ax in lines:
            for A, on in ((X, 'x' in ax), (Y, 'y' in ax)):
                if on: d = np.abs(((A / p - at + 0.5) % 1) - 0.5) * p; m = np.clip((w * p / 2 - d) / 0.0009 + 0.5, 0, 1) * k; tw = 0.86 + 0.14 * np.sin((X + Y) / 0.0030 * TAU); col = col * (1 - (m * tw)[..., None]) + np.clip(rgb(cc) * lum, 0, 1) * (m * tw)[..., None]
        return col, h, g
    return f
def printed(base, marks, seed=0):
    """scattered over it, never two on top of each other: marks: [(how far apart, draw(dx, dy, r) -> (how much, its colour) or a list of them, how many places have one)]"""
    def f(X, Y):
        col, h, g = base(X, Y); lum = 0.9 + 0.1 * noise(X, Y, 0.003, seed)
        for z, (p, draw, some) in enumerate(marks):
            row = np.floor(Y / (p * 0.866)); I0 = np.floor(X / p - 0.5 * (row % 2))
            for dj in (-1, 0, 1):
                for di in (-1, 0, 1):
                    j = row + dj; i = np.floor(X / p - 0.5 * (j % 2)) + di; r = lambda q: (np.sin(i * 127.1 + j * 311.7 + (seed + z * 13 + q) * 74.7) * 43758.5453) % 1; cx, cy = (i + 0.5 + 0.5 * (j % 2) + (r(1) - 0.5) * 0.34) * p, (j + 0.5 + (r(2) - 0.5) * 0.34) * p * 0.866; a = r(3) * TAU; dx, dy = X - cx, Y - cy; u, v = dx * np.cos(a) + dy * np.sin(a), dy * np.cos(a) - dx * np.sin(a); there = r(4) < some
                    for m, cc in draw(u, v, r): m = np.clip(m, 0, 1) * there; cc = rgb(cc) if isinstance(cc, str) else cc; col = col * (1 - m[..., None]) + np.clip(cc * lum[..., None], 0, 1) * m[..., None]
        return col, h, g
    return f
soft = lambda d, r, e=0.0008: np.clip((r - d) / e + 0.5, 0, 1)
def dot(r, c): return lambda u, v, q: [(soft(np.hypot(u, v), r), c)]
def posy(r, cols, leaf='#7f9a6c', eye='#f6e3a0'):
    """a little five-petalled flower and its two leaves"""
    C_ = np.array([rgb(c) for c in cols])
    def f(u, v, q):
        a, d = np.arctan2(v, u), np.hypot(u, v); pt = r * (0.72 + 0.28 * np.abs(np.cos(a * 2.5))); c = C_[np.minimum((q(5) * len(C_)).astype(int), len(C_) - 1)]; c = np.clip(c * (0.80 + 0.35 * np.clip(d / r, 0, 1))[..., None], 0, 1); L = []
        for s in (-1, 1): x, y = u - s * r * 1.25, v + r * 0.55; L.append((soft(np.abs(y) + 0.55 * np.abs(x) ** 2 / r, r * 0.30) * (np.abs(x) < r * 0.8), leaf))
        return L + [(soft(d, pt), c), (soft(d, r * 0.24), eye)]
    return f
def rose(r, a, b, leaf):
    """a rose in full bloom, petals wound round and round, and leaves"""
    def f(u, v, q):
        an, d = np.arctan2(v, u), np.hypot(u, v); w = np.sin(an * 1.0 + d / r * 9.5 + 1.2 * np.sin(an * 3)); c = rgb(a) * (0.5 + 0.5 * w)[..., None] + rgb(b) * (0.5 - 0.5 * w)[..., None]; L = []
        for s in (0.4, 2.5, 4.6): x, y = u - math.cos(s) * r * 1.35, v - math.sin(s) * r * 1.35; x, y = x * math.cos(s) + y * math.sin(s), y * math.cos(s) - x * math.sin(s); L.append((soft(np.abs(y) + 0.8 * x * x / r, r * 0.36), leaf))
        return L + [(soft(d, r * (0.92 + 0.08 * np.cos(an * 5))), c)]
    return f
def striped(c, d, p, duty=0.5, axis='x', seed=0, base=cotton):
    b = base(c, seed)
    def f(X, Y): col, h, g = b(X, Y); A = X if axis == 'x' else Y; m = np.clip((duty * p / 2 - np.abs((A / p) % 1 - 0.5) * p) / 0.0009 + 0.5, 0, 1); lum = col.mean(-1, keepdims=True) / rgb(c).mean(); return col * (1 - m[..., None]) + np.clip(rgb(d) * lum, 0, 1) * m[..., None], h, g
    return f
def tweed(a, b, flecks=(), seed=0):
    def f(X, Y):
        t = np.sin((np.abs(((X / 0.016) % 1) - 0.5) * 0.032 + Y) / 0.0048 * TAU); n = noise(X, Y, 0.0034, seed, 1.6, 0.8); col = mix(a, b, 0.5 + 0.42 * t + 0.3 * n); 
        for i, c in enumerate(flecks): m = np.clip((noise(X, Y, 0.0042, seed + 20 + i) - 1.05) * 4, 0, 1)[..., None]; col = col * (1 - m) + rgb(c) * m
        return shade(col, 0.4 * fbm(X, Y, 0.05, seed + 3), 0.2), 0.0003 * t + 0.0002 * n, 0.05 + 0 * X
    return f
def denim(c, seed=0):
    def f(X, Y): t = np.sin((X + Y * 0.6) / 0.0026 * TAU); n = noise(X, Y, 0.0030, seed, 0.5, 6); return shade(c, 0.30 * t + 0.55 * n + 0.6 * fbm(X, Y, 0.09, seed + 3), 0.24), 0.0001 * t + 0.0001 * n, 0.06 + 0 * X
    return f


# ---------------------------------------------------------------- how it's sewn: each is laid over the cloth it's sewn in: f(X, Y, colour, height, gloss) -> the same
def stitched(P, off=0.0, c=None, long=0.0050, gap=0.36, wide=0.0012, dent=0.0007, k=0.8, far=0.010):
    """a row of stitches along a line on the flat (off: to its left), the cloth pulled in a little under it. c None: thread to match"""
    P = np.asarray(P, 'f8')
    def f(X, Y, col, h, g):
        d, s, z = along(X, Y, P, abs(off) + far); d = np.abs(d * np.where(z == 0, 1, z) - off) if off else d; on = ((s / long) % 1) > gap; m = np.clip((wide / 2 - d) / 0.0007 + 0.5, 0, 1) * on; t = np.clip(col.reshape(-1, 3).mean(0) * 1.30 + 0.05, 0, 1) if c is None else rgb(c); return col * (1 - (m * k)[..., None]) * (1 - 0.18 * np.exp(-(d / 0.0022) ** 2))[..., None] + t * (m * k)[..., None], h - dent * np.exp(-(d / 0.0022) ** 2) + 0.0005 * m, g
    return f
def seamed(P, wide=0.0011, deep=0.0011, lap=0.0, dark=0.42):
    """where two pieces meet: a fine dark line, its edges rolled in (lap: one lies over the other, this far)"""
    P = np.asarray(P, 'f8')
    def f(X, Y, col, h, g): d, s, z = along(X, Y, P, 0.02); q = np.exp(-(d / wide) ** 2); return col * (1 - dark * q - 0.10 * np.exp(-(d / 0.005) ** 2))[..., None], h - deep * np.exp(-(d / (wide * 1.8)) ** 2) + lap * sm(0.0006, -0.0006, d * z), g
    return f
def tinted(P, wide, c, k): return lambda X, Y, col, h, g: (lambda q: (col * (1 - q[..., None]) + rgb(c) * q[..., None], h, g))(k * np.exp(-(along(X, Y, np.asarray(P, 'f8'), wide * 3)[0] / wide) ** 2))
def banded(P, wide, cloth, edge=0.0010, up=0.0008):
    """a band of something else along a line (a cuff's ribbing, a hem's), this wide"""
    P = np.asarray(P, 'f8')
    def f(X, Y, col, h, g): d = along(X, Y, P, wide + 0.02)[0]; c2, h2, g2 = cloth(X, Y); m = np.clip((wide - d) / 0.0012 + 0.5, 0, 1); s = np.exp(-((d - wide) / 0.0018) ** 2); return (col * (1 - m[..., None]) + c2 * m[..., None]) * (1 - 0.35 * s)[..., None], h * (1 - m) + (h2 + up) * m - 0.0010 * s, g * (1 - m) + g2 * m
    return f
def sewn(cloth, *how):
    def f(X, Y):
        r = cloth(X, Y)
        for q in how: r = q(X, Y, *r)
        return r
    return f
