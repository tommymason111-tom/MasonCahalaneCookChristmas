import sys; sys.path.insert(0, sys.argv[1]); import numpy as np, mh, make, atlas, io, contextlib
from geo import *
base, rig = mh.Base(), mh.Rig()
for id in sys.argv[2:]:
    p = make.Person(base, rig, make.CAST[id]); p.clothes(); p.eyes_ = p.eyes(); q = p.vest(**p.o.get('cut', {})); ch = atlas.flat(q); u = ch.reshape(-1, 2); w = np.unique(np.round(u * 2e4), axis=0, return_inverse=True)[1].ravel().reshape(-1, 3); I = pieces(w, w.max() + 1)[w[:, 0]]
    A = np.linalg.norm(fnormals(q.P, q.F), axis=1) / 2; ids, cnt = np.unique(I, return_counts=True); ar = np.array([A[I == i].sum() for i in ids]); print(id, len(ids), 'bits; triangles in each, biggest:', sorted(cnt)[-12:], 'ones of 1-2:', (cnt < 3).sum(), 'their area', ar[cnt < 3].sum().round(3), 'of', A.sum().round(1))
    for i in ids[np.argsort(-ar)][:14]:
        v = ch[I == i]; a = v.reshape(-1, 2).min(0); e = np.ptp(v.reshape(-1, 2), 0).max(); b = io.StringIO()
        with contextlib.redirect_stdout(b): atlas.fill((v - a) / e * .98 + .01, 512)
        t = int(b.getvalue().split(':')[1]); print('  ', (I == i).sum(), 'area', ar[list(ids).index(i)].round(2), 'twice', round(t * (e / 512) ** 2, 3), 'at', q.P[q.F[I == i]].mean((0, 1)).round(2))
    if len(sys.argv) == 3:
        i = ids[np.argmax(ar)]; f = np.nonzero(I == i)[0]; c = q.P[q.F[f]].mean(1); n = unit(fnormals(q.P, q.F)[f]); m = c[:, 2] > -.2; print(m.sum(), 'at the front', c[m][:6].round(2).tolist(), n[m][:6].round(2).tolist(), 'depth spread', c[:, 2].min(), c[:, 2].max(), 'n.z max', n[:, 2].max())
        lab = pieces(q.F[f], len(q.P))[q.F[f][:, 0]]; print('joined up bits', np.unique(lab, return_counts=True)); u = ch[f].mean(1); g = np.linalg.norm(ch[f][:, 0] - c[:, :2] * [-1, 1], axis=1); print('off its projection', np.percentile(g - np.median(g), [0, 50, 90, 99, 100]))
        a, b_ = ch[f][:, 1] - ch[f][:, 0], ch[f][:, 2] - ch[f][:, 0]; s = a[:, 0] * b_[:, 1] - a[:, 1] * b_[:, 0]; print('flipped', (s < 0).sum(), c[s < 0].mean(0) if (s < 0).any() else '', np.abs(s[s < 0]).sum() / 2)
