import sys; sys.path.insert(0, sys.argv[1]); import numpy as np, time; import mh; from cast import CAST; from person import *; import person
base, rig = mh.Base(), mh.Rig(); p = Person(base, rig, CAST[sys.argv[2]]); p.clothes(); k = p.k
orig = Person.navel
def nv(s, P, F):
    q = orig(s, P, F); m = np.abs(q - P).max(1) > .001; print('navel moved', m.sum(), 'around', P[m].mean(0) - [0, s.waist, 0], 'by', np.abs(q - P).max()); return q
Person.navel = nv; p.under(); 
def prof(P, n): 
    z = P[:, 2] > np.median(P[:, 2]); m = z & (np.abs(P[:, 0]) < .06 * k) & (P[:, 1] > p.waist - .2 * k) & (P[:, 1] < p.waist + 2 * k); o = np.argsort(P[m][:, 1]); print(n, [(round(a, 2), round(b, 3)) for a, b in zip(P[m][o][:, 1] - p.waist, P[m][o][:, 2])][:40])
prof(p.ub[0], 'ub'); prof(p.legs.P, 'legs'); v = p.vest(); prof(p.vface.P, 'vest')
