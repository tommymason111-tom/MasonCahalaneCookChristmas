# The grain taken out of a surface's light before the last clean. Several goes at the same light say how much of each dot is grain (they differ by it); each dot's evened out with the ones near it on the SAME surface,
# facing the same way, and only as far as the grain could explain the difference: a real shadow or edge is far bigger than that, and stays. (Same idea as the filters film renderers use.)
import numpy as np
def places(p, tri, uv, n):
    """which bit of the room each dot of the picture is: its place, which way it faces, and whether it's anything at all (rows from the top)"""
    P = np.zeros((n, n, 3), 'f4'); N = np.zeros((n, n, 3), 'f4'); on = np.zeros((n, n), bool); q = p[tri].astype('f8'); u = uv[tri].astype('f8') * n; u[..., 1] = n - u[..., 1]
    f = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); f /= np.maximum(np.linalg.norm(f, axis=1), 1e-15)[:, None]
    for a, t, nn in zip(q, u, f):
        d = (t[1, 0] - t[0, 0]) * (t[2, 1] - t[0, 1]) - (t[1, 1] - t[0, 1]) * (t[2, 0] - t[0, 0])
        if abs(d) < 1e-9: continue
        x0, y0 = np.floor(t.min(0) - 1).astype(int).clip(0, n - 1); x1, y1 = np.ceil(t.max(0) + 1).astype(int).clip(1, n); X = np.arange(x0, x1) + 0.5; Y = (np.arange(y0, y1) + 0.5)[:, None]
        b = ((X - t[0, 0]) * (t[2, 1] - t[0, 1]) - (Y - t[0, 1]) * (t[2, 0] - t[0, 0])) / d; c = ((t[1, 0] - t[0, 0]) * (Y - t[0, 1]) - (t[1, 1] - t[0, 1]) * (X - t[0, 0])) / d; m = (b > -1e-6) & (c > -1e-6) & (b + c < 1 + 1e-6)
        if m.any(): s = np.s_[y0:y1, x0:x1]; P[s][m] = (a[0] + b[..., None] * (a[1] - a[0]) + c[..., None] * (a[2] - a[0]))[m]; N[s][m] = nn; on[s] |= m
    return P, N, on
def shift(a, dy, dx): return np.roll(a, (dy, dx), (0, 1))
def even(goes, k, P, N, on, reach=0.035, passes=4):
    """goes: how many x h x w x 3; k: the plain colour. -> the light (x the colour), evened"""
    k = np.maximum(k, 0.03); e = goes.mean(0) / k; W = np.array([0.3, 0.55, 0.15], 'f4'); l = np.stack([(g / k) @ W for g in goes]).astype("f4"); v = (l.var(0, ddof=1) / len(goes)).astype('f4'); e = e.astype('f4'); o = on.astype('f4'); H = {0: 0.375, 1: 0.25, 2: 0.0625}
    for q in range(passes):
        s = 1 << q; sv = np.zeros_like(v); sw = np.zeros_like(v)      # (how much grain there is round here)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): w = shift(o, dy, dx) * (0.5 ** (abs(dy) + abs(dx))); sv += w * shift(v, dy, dx); sw += w
        sd = np.sqrt(sv / np.maximum(sw, 1e-6)) * 3.2 + 1e-4; L = e @ W; E = np.zeros_like(e); V = np.zeros_like(v); T = np.zeros_like(v); r = reach * (1 + q * 0.6)
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                h = H[abs(dy)] * H[abs(dx)]; y, x = dy * s, dx * s; d = shift(P, y, x) - P; w = h * shift(o, y, x) * np.exp(-(d * d).sum(-1) / (2 * r * r)) * np.clip((shift(N, y, x) * N).sum(-1), 0, 1) ** 24 * np.exp(-np.abs(shift(L, y, x) - L) / sd); E += w[..., None] * shift(e, y, x); V += w * w * shift(v, y, x); T += w
        ok = on & (T > 1e-6); e = np.where(ok[..., None], E / np.maximum(T, 1e-6)[..., None], e); v = np.where(ok, V / np.maximum(T, 1e-6) ** 2, v)
    return e * k
def grow(a, m, n=6):
    """each piece carried on a few dots past its edge"""
    a = a * m[..., None]; m = m.copy()
    for _ in range(n):
        s = np.zeros_like(a); c = np.zeros(m.shape, 'f4')
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)): k = shift(m, dy, dx) * (1.0 if dy * dx == 0 else 0.6); s += shift(a, dy, dx) * k[..., None]; c += k
        new = ~m & (c > 0); a[new] = (s / np.maximum(c, 1e-6)[..., None])[new]; m |= new
    return a, m
