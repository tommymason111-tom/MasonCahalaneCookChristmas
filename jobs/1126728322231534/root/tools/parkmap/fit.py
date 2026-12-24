# Sandy Bay's own map (the shapes read off the park's PDF, m.json) into metres round Nan's: +x towards the sea, +z across her road (up the map)
import json, math, sys
import numpy as np
S = 1.456      # metres to a point of the map: 1.12 is its true scale, and Nan's home in the game is 1.3 times life size (so you can walk about in it), so her park is too: her neighbours, Wave Road and Pebble Road then fall just where they were
KEY = {(116,167,124): 'green', (219,224,106): 'yellow', (0,149,218): 'blue', (230,67,45): 'red', (216,101,159): 'pink'}
def load(p):
    D = json.load(open(p)); homes = []
    for i, d in enumerate(D):
        if 'p' in d and d['f'] and tuple(d['f']) in KEY:
            a = np.array(d['p'][0][:4], float); b = np.array(D[i + 1]['p'][0][:4], float); homes.append((i, KEY[tuple(d['f'])], a, b))
    return D, homes
def quad(a, b):      # the two roof halves -> centre, unit along, length, depth
    P = np.vstack([a, b]); c = P.mean(0); e = [(np.linalg.norm(a[(k + 1) % 4] - a[k]), a[(k + 1) % 4] - a[k]) for k in range(4)]; L, v = max(e, key=lambda t: t[0]); u = v / np.linalg.norm(v)
    if u[0] < 0: u = -u
    n = np.array([-u[1], u[0]]); q = (P - c) @ n; r = (P - c) @ u; return c, u, r.max() - r.min(), q.max() - q.min()
class Fit:
    def __init__(s, c, u): s.c = c; s.u = u      # Nan's home: its middle, and the way it lies on the map
    def __call__(s, P):      # map points -> game x, z
        P = np.asarray(P, float) - s.c; ux, uy = s.u; a = P[..., 0] * ux + P[..., 1] * uy; b = -P[..., 0] * uy + P[..., 1] * ux; return np.stack([-a, -b], -1) * S
def fit(homes, near=(386.5, 410.4)):
    best = min(((np.linalg.norm(quad(a, b)[0] - np.array(near)), i, k, a, b) for i, k, a, b in homes), key=lambda t: t[0]); c, u, L, W = quad(best[3], best[4]); return Fit(c, u), best[1], (c, u, L, W)
if __name__ == '__main__':
    D, H = load(sys.argv[1]); F, idx, q = fit(H); print('nan', idx, q, 'tilt', math.degrees(math.atan2(q[1][1], q[1][0])))
    for i, k, a, b in H:
        c, u, L, W = quad(a, b); g = F(c); 
        if np.hypot(*g) < 48: print(k, 'at', g.round(1), 'turn', round(math.degrees(math.atan2(u[1], u[0]) - math.atan2(q[1][1], q[1][0])), 1), 'L', round(L * S, 1), 'W', round(W * S, 1))
    for i, d in enumerate(D):
        if 'p' in d and d['f'] in ([179,178,182], [160,176,44]):
            for p in d['p']:
                g = F(p); lo = g.min(0); hi = g.max(0)
                if lo[0] < 20 and hi[0] > -20 and lo[1] < 20 and hi[1] > -20: print('drive' if d['f'][0] == 179 else 'grass', i, [x.round(1).tolist() for x in g[:8]], len(g))
