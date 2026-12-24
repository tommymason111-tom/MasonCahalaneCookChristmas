# a made-up light, to look at the shapes with
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, clubin as C, os
(h, M), (hf, F) = C.heap(False), C.heap(True)
N = np.r_[M['N'], F['N']]; v = (.16 + .16 * N[:, 1:2] + .10 * N[:, :1] + .06 * N[:, 2:]) * np.array([[1, .95, .88]])
z = np.zeros_like(v); p = np.full((C.LH, C.LM, 3), .3) * [1, .95, .88]; out = {}
for k in C.MIX: out['v_' + k] = v / C.MIX[k] if k == 'day' else z; out['p_' + k] = p if k == 'day' else p * 0
old = np.load(sys.argv[2])['env']; env = np.concatenate([old, old[:1]]); np.savez(os.path.join(C.WORK, 'clubin_light.npz'), env=env, n=len(M['P']), **out)
