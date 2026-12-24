# posed.py <T> <posed dir> <maps dir> <out.jpg> <size> <who_what:view,view..> ...    views: f s b q (three-quarter) l r t(top half) + h.. for the head
import sys; sys.path.insert(0, sys.argv[1]); import json, numpy as np; from PIL import Image; import peek; from geo import normals; from atlas import lin
d, maps, out, size = sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]); D = dict(f=[0, .06, 1], s=[1, .06, 0], b=[0, .06, -1], q=[.75, .1, 1], l=[-1, .06, .05], r=[-.75, .1, 1], k=[.7, .15, -1], o=[.3, 1.2, .5]); I, M = [], {}
for a in sys.argv[6:]:
    n, v = a.split(':'); j = json.load(open(f'{d}/{n}.json')); P = np.fromfile(f'{d}/{n}.P', 'f4').reshape(-1, 3).astype(float) * 10; F = np.fromfile(f'{d}/{n}.I', 'u4').reshape(-1, 3).astype(int); U = np.fromfile(f'{d}/{n}.U', 'f4').reshape(-1, 2); U = np.stack([U[:, 0], 1 - U[:, 1]], 1)[F]
    if j['id'] not in M: M[j['id']] = (lin(np.asarray(Image.open(f"{maps}/{j['id']}.col.png")).astype('f4') / 255), np.asarray(Image.open(f"{maps}/{j['id']}.nrm.png")).astype('f4') / 255 * 2 - 1)
    c, m = M[j['id']]; N = normals(P, F); nb = len(P)
    if j.get('gun'):
        g = np.array(j['gun']).reshape(-1, 3) * 10; q = [[0, 2, 3], [0, 3, 1], [4, 5, 7], [4, 7, 6], [0, 1, 5], [0, 5, 4], [2, 6, 7], [2, 7, 3], [0, 4, 6], [0, 6, 2], [1, 3, 7], [1, 7, 5]]; fs = np.array([[a + b * 8 for a in t] for b in range(len(g) // 8) for t in q]); tri = g[fs]; pp = tri.reshape(-1, 3); ff = np.arange(len(pp)).reshape(-1, 3) + nb; dark = U[np.argmin([c[min(2047, int((1 - u[1]) * 2048)), min(2047, int(u[0] * 2048))].sum() for u in U.mean(1)[::50]]) * 50].mean(0); P = np.concatenate([P, pp]); U = np.concatenate([U, np.broadcast_to(dark, (len(ff), 3, 2))]); N = np.concatenate([N, normals(pp, ff - nb)]); F = np.concatenate([F, ff])
    h = np.array(j['head']) * 10; lo, hi = P[:nb].min(0), P[:nb].max(0); mid = (lo + hi) / 2; mid[0] = mid[2] = 0 if hi[1] - lo[1] > 12 else mid[0]; mid = (lo + hi) / 2 if hi[1] - lo[1] <= 12 else mid
    for w in v.split(','):
        z = w[-1] in 'thg' and len(w) > 1; at = pp.mean(0) if w[-1] == 'g' else (h + [0, .2, 0] if w[-1] == 'h' else h - [0, 2.6, 0]) if z else mid; H = (3.3 if w[-1] in 'hg' else 7.5) if z else max(21.0, (hi - lo).max() * 1.05); I.append(peek.draw(P, F, U, c, m, N=N, at=at, frm=D[w[0]], h=H, size=(size, size), ss=1, cull=False))
peek.sheet(I, out, int(__import__('os').environ.get('COLS', 4)))
