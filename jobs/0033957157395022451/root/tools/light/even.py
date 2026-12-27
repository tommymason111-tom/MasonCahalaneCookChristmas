# The grain taken out of the flat things' light before the last clean. Several goes at the same light say how much of each dot is grain (they differ by it); each dot's evened out with the ones near it on the SAME
# surface, and only as far as the grain could explain the difference: a real shadow or edge is far bigger than that, and stays. (Same idea as the filters film renderers use.)
import numpy as np
def shift(a, dy, dx): return np.roll(a, (dy, dx), (0, 1))
def even(e, v, own, passes=4, k=3.2):
    """e: the light, h x w x 3; v: how much of its brightness is grain (squared); own: which surface each dot's on (0: none)"""
    W = np.array([0.3, 0.55, 0.15], 'f4'); on = own > 0; o = on.astype('f4'); e = e.astype('f4'); v = v.astype('f4'); H = {0: 0.375, 1: 0.25, 2: 0.0625}
    for q in range(passes):
        s = 1 << q; sv = np.zeros_like(v); sw = np.zeros_like(v)      # (how much grain there is round here)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): w = (shift(own, dy, dx) == own) * (0.5 ** (abs(dy) + abs(dx))).__float__(); w = w.astype('f4'); sv += w * shift(v, dy, dx); sw += w
        sd = np.sqrt(sv / np.maximum(sw, 1e-6)) * k + 1e-4; L = e @ W; E = np.zeros_like(e); V = np.zeros_like(v); T = np.zeros_like(v)
        for dy in range(-2, 3):
            for dx in range(-2, 3): y, x = dy * s, dx * s; w = (H[abs(dy)] * H[abs(dx)] * (shift(own, y, x) == own) * np.exp(-np.abs(shift(L, y, x) - L) / sd)).astype('f4'); E += w[..., None] * shift(e, y, x); V += w * w * shift(v, y, x); T += w
        ok = on & (T > 1e-6); e = np.where(ok[..., None], E / np.maximum(T, 1e-6)[..., None], e); v = np.where(ok, V / np.maximum(T, 1e-6) ** 2, v)
    return e
