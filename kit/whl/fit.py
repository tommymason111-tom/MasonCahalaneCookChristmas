import json, numpy as np
from scipy.optimize import minimize
D = json.load(open(__file__.replace('fit.py','curl.json')))
for side in ('left','right'):
    H = D[side]; F = {k: np.array(v) for k, v in H['fingers'].items()}; sg = 1 if side == 'left' else -1
    rt = 0.017; ref = np.array([0.04*sg, -0.9, 0.43]); ref /= np.linalg.norm(ref); u = np.cross(ref, [1,0,0]); u /= np.linalg.norm(u); w = np.cross(ref, u)
    def pose(f, c): x = np.clip(c,0,1)*20; i = min(19, int(x)); t = x-i; return F[f][i]*(1-t)+F[f][i+1]*t
    def dist(p, c0, a): d = p-c0; return np.linalg.norm(d - np.outer(d@a, a), axis=1)
    def cost(q, full=False):
        c0 = np.array([q[0]*sg, q[1], q[2]])*0.01; a = ref + u*q[3]*0.1 + w*q[4]*0.1; a /= np.linalg.norm(a); e = (q[3]**2+q[4]**2)*2e-3; out = {}
        for n, k in zip(('index','middle','ring','pinky'), range(5, 9)):
            P = pose(n, q[k]*0.1); t = np.linspace(0,1,5)[:,None]; g = lambda i: P[i]*(1-t)+P[i+1]*t
            for i, rf, wt in ((0,0.0125,1.0),(1,0.0095,1.0),(2,0.0085,1.0),(3,0.0075,1.0)):
                d = dist(g(i), c0, a) - rt - rf; e += wt*(np.minimum(d,0)**2).sum()*1e4*12 + (np.maximum(d.min(),0)**2)*1e4*2; out[n+str(i)] = round(float(d.min())*1000,1)
        return (e, c0, a, out) if full else e
    best = None
    for z in (-3,-2,-1,0,1):
        for c in (4,6,8):
            for x in (0.2, 1.0):
                r = minimize(cost, [x,-4.6,z,0,0,c,c,c,c], method='Nelder-Mead', options=dict(maxiter=9000, maxfev=12000, xatol=1e-4, fatol=1e-9, adaptive=True))
                if best is None or r.fun < best.fun: best = r
    e, c0, a, out = cost(best.x, True); print(side, round(e,4), 'c0', c0.round(4), 'axis', a.round(3), 'curls', (best.x[5:]*0.1).round(2)); print(out)
    # thumb: how far each curl leaves it from the axis
    for k in (0,6,10,14,17,20): T = np.array(H['thumb'][k]); print(k/20, (dist(T, c0, a)*1000-17).round(1), end=' ')
    print()
