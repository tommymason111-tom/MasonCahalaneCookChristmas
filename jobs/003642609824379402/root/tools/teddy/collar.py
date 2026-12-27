# (called by pack.py) his red Christmas collar, with a bell on it: a band laid round his neck just where it fits, moving with the fur under it, in the
# same shape as the rest of him, so it costs nothing extra to draw
import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
RED, EDGE, GOLD, DARK = (0.50, 0.012, 0.022, 0.06), (0.62, 0.30, 0.06, 0.35), (0.80, 0.42, 0.075, 1.0), (0.05, 0.02, 0.01, 0.0)
WALL = (0.645, 0.584, 0.485, 0.0)      # (its edges, tucked into his fur: the colour of the fur there)
def collar(V, F, U, N, T, C, WI, WW, at=(.196, .492), lean=48, wide=.026, proud=.0070, press=.0085, n=72):
    a = np.radians(lean); ax = np.array([np.cos(a), np.sin(a), 0]); fr = np.array([np.sin(a), -np.cos(a), 0]); sd = np.array([0, 0, 1.]); o = np.array([at[0], at[1], 0]); skin = F[T <= 1]
    def ring(h):      # how far out the fur is, all the way round, in the plane h along his neck
        c = o + ax * h; d = (V - c) @ ax; r = np.full(n, np.nan); tr = skin[(d[skin].min(1) < 0) & (d[skin].max(1) > 0)]; seg = []
        for t in tr:
            p = [V[t[i]] + (V[t[(i + 1) % 3]] - V[t[i]]) * (d[t[i]] / (d[t[i]] - d[t[(i + 1) % 3]])) for i in range(3) if d[t[i]] * d[t[(i + 1) % 3]] < 0]
            if len(p) == 2: seg.append([[(q - c) @ fr, (q - c) @ sd] for q in p])
        A, B = np.array(seg).transpose(1, 0, 2)
        for k in range(n):
            th = 2 * np.pi * k / n; u = np.array([np.cos(th), np.sin(th)]); w = np.array([-u[1], u[0]]); sa, sb = A @ w, B @ w; hit = sa * sb < 0; q = (A[hit] @ u) + ((B[hit] - A[hit]) @ u) * (sa[hit] / (sa[hit] - sb[hit])); q = q[q > .03]; r[k] = q.min() if len(q) else np.nan
        assert not np.isnan(r).any(), 'no fur there'; return gaussian_filter1d(np.maximum(r, gaussian_filter1d(r, 2, mode='wrap')), 1.6, mode='wrap')
    hs = np.array([-.5, -.5, -.36, .36, .5, .5]) * wide; out = np.array([-1.3, .8, 1, 1, .8, -1.3]) * proud; R = [ring(h) + e for h, e in zip(hs, out)]; th = 2 * np.pi * np.arange(n) / n
    P = np.stack([o + ax * h + r[:, None] * (np.cos(th)[:, None] * fr + np.sin(th)[:, None] * sd) for h, r in zip(hs, R)]); print('collar %.0f mm round, %.0f mm of it to the throat' % (np.linalg.norm(np.roll(P[2], -1, 0) - P[2], axis=1).sum() * 680, R[2][0] * 680))
    # (and it presses his fur in under it, as a collar does: nothing pokes through when he bends)
    B0 = np.unique(skin); h0 = (V[B0] - o) @ ax; rad = V[B0] - o - h0[:, None] * ax; l0 = np.linalg.norm(rad, axis=1); by = np.clip((.72 - np.abs(h0) / wide) / .26, 0, 1); by = by * by * (3 - 2 * by) * (l0 < .16) * (np.abs(V[B0, 2]) < .13); V = V.copy(); V[B0] -= rad / l0[:, None] * (by * press)[:, None]; print('fur pressed in under it:', int((by > .5).sum()), 'points')
    v, f, col = [P.reshape(-1, 3)], [], []; idx = lambda j, k: j * n + k % n
    for j in range(5):
        c = EDGE if j in (1, 3) else (WALL if j in (0, 4) else RED)
        for k in range(n): f += [[idx(j, k), idx(j, k + 1), idx(j + 1, k + 1)], [idx(j, k), idx(j + 1, k + 1), idx(j + 1, k)]]; col += [c, c]
    # the bell, hung at his throat: a ball with a band round it and a slot under
    b = P[1, 0] + fr * .0045 - ax * .0125; rb = .0155; nu, nv = 18, 12; base = len(v[0]); pts = []
    dn = np.array([.25, -.97, 0]); dn /= np.linalg.norm(dn); e1 = np.array([-dn[1], dn[0], 0]) * 1.; e2 = np.cross(dn, e1)
    for i in range(nv + 1):
        t = np.pi * i / nv; rr = rb * (1.07 if i in (6,) else 1)
        for k in range(nu): p = 2 * np.pi * k / nu; pts.append(b - dn * np.cos(t) * rr + (e1 * np.cos(p) + e2 * np.sin(p)) * np.sin(t) * rr)
    for i in range(nv):
        for k in range(nu):
            q = [base + i * nu + k, base + i * nu + (k + 1) % nu, base + (i + 1) * nu + (k + 1) % nu, base + (i + 1) * nu + k]; slot = i >= 8 and k in (0, 9, 17, 8); c = DARK if slot else GOLD; f += [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]; col += [c, c]
    v.append(np.array(pts)); v = np.concatenate(v); f = np.array(f); col = np.array(col); p = v[f]; g = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); ar = np.linalg.norm(g, axis=1); ok = ar > 1e-12; f, col, g = f[ok], col[ok], g[ok]
    mid = v[f].mean(1); bell = f[:, 0] >= base; away = np.where(bell[:, None], mid - b, mid - (o + ((mid - o) @ ax)[:, None] * ax)); band_edge = ~bell; flip = (g * away).sum(1) < 0; f[flip] = f[flip][:, ::-1]; g[flip] *= -1
    nn = np.zeros_like(v); [np.add.at(nn, f[:, i], g) for i in range(3)]; nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-15; print('collar', len(f), 'triangles')
    # it moves with the fur round it (the bell with the bit of collar it hangs from)
    B = np.unique(skin); tree = cKDTree(V[B]); w = np.zeros((len(v), 256)); q = v.copy(); q[base:] = P[1, 0]; dd, ii = tree.query(q, 14); k = np.exp(-(dd / .022) ** 2) + 1e-9; k /= k.sum(1, keepdims=True)
    for j in range(14):
        for c in range(4): np.add.at(w, (np.arange(len(v)), WI[B[ii[:, j]], c].astype(int)), k[:, j] * WW[B[ii[:, j]], c] / 255.)
    band = w[:base].reshape(6, n, 256); band = band.mean(0); band = gaussian_filter1d(band, 6, axis=0, mode='wrap'); w[:base] = np.tile(band, (6, 1)); w[base:] = band[0]
    I = np.argsort(-w, axis=1)[:, :5]; X = np.take_along_axis(w, I, 1); X = X[:, :4] - X[:, 4:]; I = I[:, :4]; X /= X.sum(1, keepdims=True); X = np.round(X * 255).astype(int); X[:, 0] += 255 - X.sum(1)
    m, s = len(f), len(V); return np.concatenate([V, v]), np.concatenate([F, f + s]), np.concatenate([U, np.full((m, 3, 2), -1.)]), np.concatenate([N, nn[f]]), np.concatenate([T, np.full(m, 5)]), np.concatenate([C, np.repeat(col[:, None], 3, 1)]), np.concatenate([WI, I.astype(WI.dtype)]), np.concatenate([WW, X.astype(WW.dtype)])
