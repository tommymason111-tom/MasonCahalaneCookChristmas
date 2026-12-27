# HOW MUCH DAYLIGHT GETS TO EACH CORNER OF THE FAMILY'S CARS' INSIDES: cabin.py [bmw captur ...] (after auto_*.py and carsin.py, before pack.py). Out of doors everything's lit by the whole sky; sat in a car
# the seats only see it through the windows, and the floor hardly at all. So for every corner of the inside: rays all round it, off the inside itself and the bodywork, out through the glass (as dark as it's
# tinted), and twice more off whatever they hit. It goes in out/<id>-in.npz and out/<id>-steer.npz as 'l' (0..1: 1 is out in the open, facing up); js/things.js (inside()) lights them by it, in place of the open sky.
import sys, os, math, json, numpy as np
from autokit import Rays, WORK, nz, turn
from carspec import CARS
def rays(n):      # (evenly over a half ball, more of them where they count: straight out)
    i = np.arange(n) + .5; r = np.sqrt(i / n); a = i * 2.399963; return np.stack([r * np.cos(a), r * np.sin(a), np.sqrt(1 - i / n)], 1)
def frame(N): u = np.where(np.abs(N[:, 1:2]) < .9, [[0., 1, 0]], [[1., 0, 0]]); X = nz(np.cross(u, N)); return X, np.cross(N, X)
def tuck(id, V, B):
    """the insides were fitted to the first shapes of these cars, and the real ones are cut in more at the back corners and round the roof: whatever would come out through the new skin is drawn in till it's 18 mm behind it"""
    R = Rays(B); D = nz(np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1], [1, 1, 0], [-1, 1, 0], [1, 0, -1], [-1, 0, -1], [0, 1, -1], [0, 1, 1], [1, 0, 1], [-1, 0, 1]], float)); P = V[:, :3].astype(float); moved = np.zeros(len(P), bool)
    for _ in range(3):
        free = sum((R.shoot(P, np.tile(d, (len(P), 1)), 9.)[1] < 0).astype(int) for d in D); o = np.flatnonzero((free >= 4) & (P[:, 1] > .6)); C = np.c_[P[o, 0] * .35, np.clip(P[o, 1] - .12, .7, 1.05), np.clip(P[o, 2], -1.25, .30)]; d = P[o] - C; L = np.linalg.norm(d, axis=1); t, i, _ = R.shoot(C, nz(d), 9.); w = (i >= 0) & (t < L + .018) & (L - t < .30)
        P[o[w]] = (C + nz(d) * (np.maximum(t - .018, .02))[:, None])[w]; moved[o[w]] = True
    print(f'[{id}: {moved.sum()} corners of its inside drawn in behind its skin', flush=True); return np.concatenate([P.astype('f4'), V[:, 3:]], 1)
def cards(id, D):
    """the doors' insides (their cards, arm rests, handles, switches, speakers) go with the doors: found among the pieces of the inside by where they are, and their corners put together in runs, as autokit.py does the outside's"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    mv = json.loads(str(D['']['meta'])).get('moves', {}); B = D['-in']; M = json.loads(str(B['meta'])); M.pop('moves', None)
    if 'doorF' not in mv: B['meta'] = json.dumps(M); return
    P = B['v'][:, :3]; F = B['i'].reshape(-1, 3).astype(int); k = np.unique(np.round(P * 4000).astype(int), axis=0, return_inverse=True)[1].ravel(); T = k[F]; n = k.max() + 1; l = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(n, n)), directed=False)[1][k]; lab = np.full(len(P), '', dtype='<U8'); box = [(P[l == q].min(0), P[l == q].max(0)) for q in range(l.max() + 1)]
    shut = [q for q, (a, c) in enumerate(box) if min(abs(a[0]), abs(c[0])) > .62 and c[2] - a[2] > 2.2 and (l[F[:, 0]] == q).sum() < 60]; gone = np.isin(l[F[:, 0]], shut); F = F[~gone]; u, i_ = np.unique(F, return_inverse=True); B['v'], B['i'], l, k = B['v'][u], i_.ravel(), l[u], k[u]; lab = lab[u]; box = [box[q] if (l == q).any() else (np.full(3, 9.), np.full(3, 9.)) for q in range(len(box))]      # (the black sheets that stood behind the cards, right along each side: they'd fill the doorways)
    for sg, e in ((1, ''), (-1, '2')):
        b = [(a, c) if sg > 0 else (np.r_[-c[0], a[1:]], np.r_[-a[0], c[1:]]) for a, c in box]; big = sorted([q for q, (a, c) in enumerate(b) if a[0] > .60 and c[1] - a[1] > .5 and c[1] < 1.22 and .5 < c[2] - a[2] < 1.45], key=lambda q: -b[q][1][2])[:2]      # (the two cards, the front door's first)
        for nm, q in zip(('doorF', 'doorR'), big):
            lo, hi = b[q]; own = [j for j, (a, c) in enumerate(b) if a[0] > min(.645, lo[0] - .02) and c[0] > .685 and a[2] > lo[2] - .02 and c[2] < hi[2] + .02 and c[1] < hi[1] + .12 and a[1] > lo[1] - .02]; lab[np.isin(l, own)] = nm + e; print(f'[{id}: {nm}{e} takes {len(own)} pieces of the inside with it', flush=True)
    if 'boot' in mv:      # (the cover over the boot: it's lifted at the back by its two cords as the lid goes up)
        c = [q for q, (a, z) in enumerate(box) if a[0] < -.3 and .3 < z[0] < 5 and z[2] < -1.05 and z[1] - a[1] < .09 and a[1] > .80]
        if c: lab[np.isin(l, c)] = 'shelf'; q = max(c, key=lambda q: box[q][1][0]); mv['shelf'] = dict(at=[0, round(float(box[q][0][1]), 4), round(float(max(box[j][1][2] for j in c)), 4)], ax=[1, 0, 0], to=30); print(f'[{id}: the cover over its boot, {len(c)} pieces', flush=True)
    if gone.any(): print(f'[{id}: {len(shut)} black sheets behind the doors taken out', flush=True)
    o = np.argsort(lab, kind='stable'); r = np.empty_like(o); r[o] = np.arange(len(o)); L = lab[o]; B['v'] = B['v'][o]; B['i'] = r[B['i']].astype('u4'); M['moves'] = {q: dict(at=mv[q]['at'], ax=mv[q]['ax'], to=mv[q]['to'], r=[int(np.argmax(L == q)), int((L == q).sum())]) for q in np.unique(L) if q}; B['meta'] = json.dumps(M)
def do(id, n=72):
    f = lambda k: os.path.join(WORK, 'out', id + k + '.npz'); D = {k: dict(np.load(f(k))) for k in ('', '-in', '-steer')}; C = CARS[id]['steer']; a = math.radians(C['tilt']); R = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); x, y, z = C['at']
    P, N, F, m = [], [], [], 0; g_ = [D[''][a][:, :3][D[''][b].reshape(-1, 3)] for a, b in (('v', 'i'), ('gv', 'gi'))]; D['-in']['v'] = tuck(id, D['-in']['v'], np.concatenate(g_)); cards(id, D)
    for k in ('-in', '-steer'):
        v = D[k]['v'].astype(float); p, q = v[:, :3], nz(v[:, 3:6])
        if k == '-steer': p = p - (p.min(0) + p.max(0)) / 2 * 0; p, q = p @ R.T + (x, z, -y), q @ R.T
        P.append(p); N.append(q); F.append(D[k]['i'].reshape(-1, 3).astype(int) + m); m += len(p)
    P, N, F = np.concatenate(P), np.concatenate(N), np.concatenate(F); B = D['']['v'][:, :3][D['']['i'].reshape(-1, 3)]; T = Rays(np.concatenate([P[F], B])); G = Rays(D['']['gv'][:, :3][D['']['gi'].reshape(-1, 3)]); al = D['']['gv'][:, 9][D['']['gi'].reshape(-1, 3)[:, 0]]; nf = len(F)
    X, Y = frame(N); H = rays(n); direct = np.zeros(len(P)); hit = np.empty((n, len(P)), int)
    for j, h in enumerate(H):
        d = X * h[0] + Y * h[1] + N * h[2]; o = P + N * .005; t, i, _ = T.shoot(o, d, 7.); hit[j] = i; free = i < 0; thru = np.ones(len(P)); q = o.copy(); go = free.copy()
        for _ in range(2):      # (one window; or through one and out of another)
            tg, ig, _ = G.shoot(q, d, 7.); w = go & (ig >= 0); thru[w] *= 1 - al[ig[w]]; q[w] = (q + d * (tg[:, None] + .002))[w]; go = w
        direct += free * thru * np.where(d[:, 1] > 0, .62 + .5 * d[:, 1], .30)
    direct /= n; L = direct.copy()
    for _ in range(2):      # (and off what's in there: the seats and the lining are fairly pale)
        face = L[F].mean(1); b = np.zeros(len(P))
        for j in range(n): i = hit[j]; b += np.where((i >= 0) & (i < nf), face[np.clip(i, 0, nf - 1)], .02 * (i >= 0)) * .55
        L = direct + b / n
    # (smoothed a little over neighbours, so one unlucky corner doesn't show)
    key = np.unique(np.round(P * 2000).astype(int), axis=0, return_inverse=True)[1].ravel(); s = np.bincount(key, L); c = np.bincount(key); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); g = (N[E[:, 0]] * N[E[:, 1]]).sum(1) > .5; E = E[g]; A = np.bincount(E[:, 0], L[E[:, 1]], len(P)) + np.bincount(E[:, 1], L[E[:, 0]], len(P)); w = np.bincount(E[:, 0], minlength=len(P)) + np.bincount(E[:, 1], minlength=len(P)); L = np.clip(L * .6 + .4 * np.where(w > 0, A / np.maximum(w, 1), L), 0, 1); m = 0
    for k in ('-in', '-steer'): D[k]['l'] = np.round(np.sqrt(L[m:m + len(D[k]['v'])]) * .92 * 255).astype('u1'); m += len(D[k]['v']); np.savez_compressed(f(k), **D[k])
    # (squared off: your eyes get used to it in there, so it's kept from being as black as it would be in a photograph)
    print(f'[{id}: daylight inside, {len(P)} corners: {np.percentile(L, [5, 25, 50, 75, 95]).round(2)}', flush=True)
if __name__ == '__main__': [do(i) for i in sys.argv[1:] or CARS]
