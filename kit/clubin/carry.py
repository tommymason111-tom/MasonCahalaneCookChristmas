# carry.py OLDDUMP NEWDUMP OLDLIGHT NEWLIGHT: the light worked out for one lot of corners, handed to the nearest corners facing the same way in a changed lot
import sys, numpy as np
from scipy.spatial import cKDTree
a, b, L = np.load(sys.argv[1]), np.load(sys.argv[2]), np.load(sys.argv[3]); n1 = len(a['P1']); ix = []; far = 0
for k, o in (('1', 0), ('2', n1)):
    t = cKDTree(np.c_[a['P' + k], a['N' + k] * .05]); d, i = t.query(np.c_[b['P' + k], b['N' + k] * .05]); ix.append(i + o); far += (d > .03).sum()
ix = np.concatenate(ix); out = {k: (L[k][ix] if k[:2] == 'v_' else L[k]) for k in L.files}; out['n'] = len(b['P1']); np.savez(sys.argv[4], **out); print('corners', len(ix), 'moved', far)
