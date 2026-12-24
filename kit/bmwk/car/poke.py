# what of the inside comes out through the shell: python poke.py
from fast import *
import sys, gt
from gt import SHAPES, Body
sp, C = SHAPES['bmw'](); B = Body(sp, C)
d = np.load(S + '/bmwk/out/bmw-in.npz') if 'S' in globals() else np.load(sys.argv[1]); v = d['v'][:, :3]; I = d['i'].reshape(-1, 3); P = v[I]; T = np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1); bad = []
for a, b, c in ((1/3, 1/3, 1/3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8), (.5, .5, 0), (0, .5, .5), (.5, 0, .5), (1, 0, 0), (0, 1, 0), (0, 0, 1)):
    Q = T[:, 0] * a + T[:, 1] * b + T[:, 2] * c
    for k, q in enumerate(Q):
        try: z = float(B.top(abs(q[0]), q[1])[2])
        except Exception: continue
        if q[2] > z + .001: bad.append((k, q[2] - z, *q))
bad = np.array(bad); print(len(bad), 'points out of', len(I) * 10)
if len(bad):
    for sx in (-1, 1):
        for y0 in np.arange(-1.2, 2.5, .15): m = (np.sign(bad[:, 2]) == sx) & (bad[:, 3] >= y0) & (bad[:, 3] < y0 + .15); m.any() and print(sx, round(y0, 2), m.sum(), 'worst', round(bad[m, 1].max(), 3), 'x', bad[m, 2].min().round(2), bad[m, 2].max().round(2), 'z', bad[m, 4].min().round(2), bad[m, 4].max().round(2))
