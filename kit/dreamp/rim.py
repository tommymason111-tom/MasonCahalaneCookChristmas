import sys; sys.path.insert(0, sys.argv[1]); import numpy as np, mh; from cast import CAST; from person import *
base, rig = mh.Base(), mh.Rig(); p = Person(base, rig, CAST[sys.argv[2]]); p.clothes(); v = p.vest(); k = p.k; q = p.vface
for l in loops(q.F): l = np.array(l); y = (q.P[l][:, 1] - p.waist) / k; e = np.linalg.norm(q.P[l] - np.roll(q.P[l], 1, 0), axis=1); a = np.degrees(np.arctan2(q.P[l][:, 0], q.P[l][:, 2])); print(len(l), 'y', y.min().round(2), y.max().round(2), 'edge', e.min().round(3), e.max().round(3)); 
l = min(loops(q.F), key=lambda l: q.P[np.array(l)][:, 1].mean()); l = np.array(l); print([(int(np.degrees(np.arctan2(a[0], a[2]))), round((a[1] - p.waist) / k, 2), round(np.hypot(a[0], a[2]), 2)) for a in q.P[l]])
z = v.P; m = (z[:, 1] < p.waist + .30 * k) & (z[:, 2] > 0); print('low points of the hemmed one', [(int(np.degrees(np.arctan2(a[0], a[2]))), round((a[1] - p.waist) / k, 2), round(np.hypot(a[0], a[2]), 2)) for a in z[m]][:40])
