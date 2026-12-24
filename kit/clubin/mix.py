import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, clubin as C, os
L = np.load(os.path.join(C.WORK, 'clubin_light.npz')); (h, M) = C.heap(False); P = M['P']; N = M['N']; n = len(P)
print('P range', P.min(0), P.max(0))
def at(name, sel): print(name, int(sel.sum()), {k: tuple(np.round(np.median(L['v_' + k][:n][sel], 0), 2)) for k in C.MIX})
u, y, w = P[:, 0], P[:, 1], -P[:, 2]
import clubin_pack, inspect
print([k for k in M.keys()], M['LM'].shape, M['L'].shape, M['K'].shape)
rects = h.rects if hasattr(h, 'rects') else None; print(type(rects), [a for a in dir(h) if not a.startswith('_')][:60])
