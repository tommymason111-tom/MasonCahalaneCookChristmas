# gap.py <posed dir> id_what... : side on, how far each part of them is in front of their ankles (cm)
import sys, numpy as np
for n in sys.argv[2:]:
    P, R = (np.fromfile(f'{sys.argv[1]}/{n}.{k}', 'f4').reshape(-1, 3) for k in 'PR'); h = R[:, 1].max(); o = []
    mid = lambda f, w=.012, xm=.25: (lambda q: (q[:, 2].min() + q[:, 2].max()) / 2 * 100)(P[(abs(R[:, 1] - f * h) < w) & (abs(R[:, 0]) < xm)])
    a = mid(.075, .01); print(n, 'ankle at %.1f' % a, ' '.join(f'{k} {mid(f) - a:+.1f}' for k, f in (('shin', .17), ('knee', .3), ('thigh', .42), ('hips', .52), ('waist', .6), ('chest', .74), ('shoulders', .82), ('neck', .86), ('head', .94))))
