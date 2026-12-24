# what of the inside comes out through the shell: python poke.py x.npz
from fast import *
import sys, gt
from gt import SHAPES, Body
sp, C = SHAPES['bmw'](); B = Body(sp, C)
d = np.load(sys.argv[1]); v = d['v'][:, :3]; I = d['i'].reshape(-1, 3); P = v[I]; T = np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1); L = []
for w in ((1/3, 1/3, 1/3), (.8, .1, .1), (.1, .8, .1), (.1, .1, .8), (.5, .5, 0), (0, .5, .5), (.5, 0, .5)): L.append(T[:, 0] * w[0] + T[:, 1] * w[1] + T[:, 2] * w[2])
Q = np.concatenate(L + [np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)]); f = np.asarray(B.f(np.abs(Q[:, 0]), Q[:, 1], Q[:, 2])); print('middle of the car', B.f(np.array([.1]), np.array([.4]), np.array([.9])), 'well outside', B.f(np.array([1.3]), np.array([.4]), np.array([.9])))
s = -1 if float(B.f(np.array([.1]), np.array([.4]), np.array([.9]))[0]) > 0 else 1; o = f * s; m0 = (o > .002) & (Q[:, 2] > .4); print(m0.sum(), 'of', len(Q))
for sx in (-1, 1):
    for y0 in np.arange(-1.5, 2.5, .15):
        m = m0 & (np.sign(Q[:, 0]) == sx) & (Q[:, 1] >= y0) & (Q[:, 1] < y0 + .15)
        if m.any(): q = Q[m]; print(sx, round(y0, 2), m.sum(), 'worst', o[m].max().round(3), 'x', q[:, 0].min().round(2), q[:, 0].max().round(2), 'z', q[:, 2].min().round(2), q[:, 2].max().round(2))
