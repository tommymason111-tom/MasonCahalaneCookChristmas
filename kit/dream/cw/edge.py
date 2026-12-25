import sys, os; sys.path.insert(0, os.environ['PDIR']); sys.path.insert(0, os.environ['PDIR'] + '/../things')
import police as P, numpy as np
cars = P.cars; car, B, C, sp = P.shape(); s_of = cars.s_of
for y in np.linspace(-1.95, -.75, 25):
    zz = np.linspace(.85, 1.12, 109); r = []
    pt = np.array([B.side(float(y), float(z)) for z in zz]).reshape(len(zz), -1)[:, :3]; a = np.abs(pt[:, 0]); T = B.terms(a, pt[:, 1], pt[:, 2]); lo, up = np.stack(T[:4]), np.stack(T[4:]); top = np.where((up.max(0) < lo.max(0)) & (pt[:, 2] > .9), np.isin(up.argmax(0), (1, 2)), (lo.argmax(0) == 3) & (pt[:, 1] < -.7)) & ~cars.onlamp('police', s_of(a, pt[:, 1]), pt[:, 1], pt[:, 2])
    k = np.where(top)[0]; print('y %.2f' % y, 'first top z', None if not len(k) else round(float(zz[k[0]]), 3), 'x there', None if not len(k) else round(float(pt[k[0], 0]), 3), 'seam', round(float(np.interp(s_of(np.array([a[20]]), np.array([y]))[0], *np.array(cars.SEAM['police']).T)), 3))
