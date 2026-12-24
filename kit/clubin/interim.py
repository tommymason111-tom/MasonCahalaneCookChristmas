import sys, os; sys.path.insert(0, sys.argv[1]); import numpy as np, clubin as C, clubin_pack
f = os.path.join(C.WORK, 'clubin_light.npz'); L = dict(np.load(f)); D = np.load(sys.argv[2]); P = np.r_[D['P1'], D['P2']]; N = np.r_[D['N1'], D['N2']]
s = (P[:, 0] > 3.36) & (P[:, 0] < 4.6) & (P[:, 1] < 1.35) & (P[:, 1] > .02) & (P[:, 2] > 4.3) & (P[:, 2] < 7.25); t = sum(L['v_' + k] * C.MIX[k] for k in C.MIX); print('sofa', s.sum(), np.median(t[s & (t[:, 1] > .1)], 0)); fix = s & (t[:, 1] < .25); up = .5 + .5 * N[:, 1:2]
L['v_left'][fix] = (np.array([[1.1, 1.0, .85]]) * (.35 + .65 * up))[fix]; print('filled', fix.sum()); np.savez(f, **L); C.MIX['left'] = .58; C.MIX['bar'] = .85; sys.argv = ['clubin.py', 'pack']; clubin_pack.pack()
