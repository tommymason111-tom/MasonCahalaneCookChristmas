import sys; sys.path.insert(0, sys.argv[1]); import numpy as np, mh, make, atlas
base, rig = mh.Base(), mh.Rig()
for id in sys.argv[2:]:
    p, L = make.dressed(id, base, rig); U = []
    for q in L:
        if q.ch is None: q.ch = atlas.flat(q)
        # each part's own overlaps, on a sheet of its own
        u = q.ch.reshape(-1, 2); lo = u.min(0); w = np.ptp(u, 0).max(); n = atlas.pieces(np.unique(np.round(u * 2e4), axis=0, return_inverse=True)[1].ravel().reshape(-1, 3), len(u))
        I = n[np.unique(np.round(u * 2e4), axis=0, return_inverse=True)[1].ravel().reshape(-1, 3)[:, 0]]; bad = 0
        import io, contextlib
        for c in np.unique(I):
            v = q.ch[I == c]; a = v.reshape(-1, 2).min(0); e = np.ptp(v.reshape(-1, 2), 0).max(); b = io.StringIO()
            with contextlib.redirect_stdout(b): atlas.fill((v - a) / e * .98 + .01, 512)
            t = int(b.getvalue().split(':')[1]); bad += t * (e / 512) ** 2
        if bad > .004 or q.name == 'vest': print(id, q.name, 'painted twice, square dm:', round(bad, 3), 'bits', len(np.unique(I)))
