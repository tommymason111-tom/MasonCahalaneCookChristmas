# stretch.py <posed dir> name...: how far each triangle's pulled out of shape in a pose, and where the worst are
import sys, numpy as np
d = sys.argv[1]
for n in sys.argv[2:]:
    R, P = (np.fromfile(f'{d}/{n}.{k}', 'f4').reshape(-1, 3).astype(float) for k in 'RP'); F = np.fromfile(f'{d}/{n}.I', 'u4').reshape(-1, 3).astype(int)
    a, b = R[F[:, 1]] - R[F[:, 0]], R[F[:, 2]] - R[F[:, 0]]; c, e = P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]; A = np.linalg.norm(np.cross(a, b), axis=1) / 2; ok = A > 2e-8
    x = a / np.maximum(1e-12, np.linalg.norm(a, axis=1))[:, None]; y = b - (b * x).sum(1)[:, None] * x; yl = np.maximum(1e-12, np.linalg.norm(y, axis=1)); al = np.maximum(1e-12, np.linalg.norm(a, axis=1)); bx = (b * x).sum(1)
    u = c / al[:, None]; v = (e - u * bx[:, None]) / yl[:, None]; uu, vv, uv = (u * u).sum(1), (v * v).sum(1), (u * v).sum(1); s = np.sqrt((uu + vv) / 2 + np.sqrt(((uu - vv) / 2) ** 2 + uv ** 2)); w = A * ok; m = R[F].mean(1); L = [n]
    for t in (1.5, 2, 3): L.append(f'over {t}: {1e4 * w[(s > t) & ok].sum():.0f} cm2')
    long = np.linalg.norm(np.stack([c, e, e - c]), axis=2).max(0); g = ok & (s > 2); top = np.argsort(-(long * g))[:3000]; H = {}
    for i in top[g[top]]: k = tuple(np.round(m[i] * 10).astype(int)); H.setdefault(k, [0, 0, 0]); H[k][0] += A[i] * 1e4; H[k][1] = max(H[k][1], s[i]); H[k][2] = max(H[k][2], long[i] * 100)
    print(*L, '| worst at (dm):', '; '.join(f'{k} {v[0]:.1f}cm2 x{v[1]:.1f} longest {v[2]:.0f}cm' for k, v in sorted(H.items(), key=lambda q: -q[1][0] * q[1][1])[:5]))
