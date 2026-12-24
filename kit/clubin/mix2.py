import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, clubin as C, os
L = np.load(os.path.join(C.WORK, 'clubin_light.npz')); (h, M) = C.heap(False); at = C.shelve(h.rects); uv, on = C.settle(M, at); P, N, I = M['P'], M['N'], M['I']
T = I[on[I[:, 0]]]
def look(pt, n):
    """the light at pt on whatever flat faces n there"""
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; ok = np.where((N[T[:, 0]] @ n > .9) & (np.abs((a - pt) @ n) < .06))[0]
    for i in ok:
        e1, e2, p = b[i] - a[i], c[i] - a[i], pt - a[i]; A = np.c_[e1, e2]; s, *_ = np.linalg.lstsq(A, p, rcond=None)
        if s.min() > -.001 and s.sum() < 1.001: q = uv[T[i, 0]] + (uv[T[i, 1]] - uv[T[i, 0]]) * s[0] + (uv[T[i, 2]] - uv[T[i, 0]]) * s[1]; return q
    return None
def say(name, u, y, w, n):
    q = look(np.array([11.65 - w, y, -.76 - u]), np.array(n, 'f8'))
    if q is None: print(name, 'nothing there'); return
    x, yy = int(q[0] * C.LM), int(q[1] * C.LH); v = {k: L['p_' + k][yy, x] for k in C.MIX}; t = sum(v[k] * C.MIX[k] for k in v); print(f'{name:26}', 'all', t.round(2), '|', ' '.join(f'{k} {v[k][1]:.2f}' for k in v))
for y in (.3, .8, 1.2, 1.35, 1.5, 1.8, 2.2, 2.45): say(f'dart wall y {y}', -14.16, y, 2.4, (0, 0, -1))
for y in (.8, 1.4, 1.9): say(f'right end wall y {y}', 9.04, y, 1.5, (0, 0, 1))
for y in (1.4, 1.9): say(f'right end, bar y {y}', 9.04, y, 6.9, (0, 0, 1))
for u in (-12, -10, -6.5): say(f'back wall u {u}', u, 1.5, 8.35, (1, 0, 0))
say('back wall bar', 2, 2.3, 8.35, (1, 0, 0)); say('pool end wall', -14.16, 1.4, 7.6, (0, 0, -1))
for u, w in ((-10.95, 6.2), (-9, 5), (-6.5, 5), (-12.9, 7.9)): say(f'carpet {u} {w}', u, .02, w, (0, 1, 0)); say(f'cloth {u} {w}', u, .79, w, (0, 1, 0))
say('floor tables', 3, .02, 2, (0, 1, 0)); say('floor left', -8, .02, 2, (0, 1, 0)); say('floor by bar', 1, .02, 4.6, (0, 1, 0))
