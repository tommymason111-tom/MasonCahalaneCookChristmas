import sys; sys.path.insert(0, sys.argv[1]); import numpy as np, mh, peek; from cast import CAST; import make; from geo import *
base, rig = mh.Base(), mh.Rig(); I = []
for id in sys.argv[3:]:
    p, L = make.dressed(id, base, rig); P, F, C = [], [], []; n = 0; rng = np.random.RandomState(3)
    for q in L: c = {'skin': (.6, .42, .33), 'hair': (.2, .12, .07), 'linen': (.8, .8, .85), 'vest': (.15, .15, .17)}.get(q.mat, (.3, .3, .35)); P.append(q.P); F.append(q.F + n); n += len(q.P); C += [c] * len(q.F)
    P, F = np.concatenate(P), np.concatenate(F); h = [q for q in L if q.name == 'hair'][0]; e = np.linalg.norm(h.P[h.F] - h.P[np.roll(h.F, 1, 1)], axis=2).max(1); print(id, 'longest hair edge', e.max(), 'median', np.median(e))
    for f in ([-1, 0, -.1], [-.7, .1, -1], [0, .05, -1]): I.append(peek.draw(P, F, C=C, at=[0, p.ey - .2, .1], frm=f, h=3.4, size=(560, 560), ss=1, cull=False))
    I.append(peek.draw(P, F, C=C, at=[0, p.waist + .3, 0], frm=[.35, .25, 1], h=4.4, size=(560, 560), ss=1, cull=False))
peek.sheet(I, sys.argv[2], 4)
