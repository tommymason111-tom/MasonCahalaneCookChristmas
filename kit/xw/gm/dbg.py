from look import *; import coats, pickle; from finish import *
gs = pickle.load(open('hall.pkl', 'rb')); g = gs[1]; g.over = []
V = np.concatenate([h.x for h in gs]); o = np.cumsum([0] + [len(h.x) for h in gs]); tr = np.concatenate([h.tris() + k for h, k in zip(gs, o)]); ds = ball_of(1300); ds = ds[(ds[:, 2] > 0.10) & (np.abs(ds[:, 1]) < 0.62)]
R = seen_both(g, V, tr, ds)
p = g.panels['FR']; idx, T = coarse(g, 'FR', 620, seen=0.4 + 0.6 * np.clip(np.maximum(R[0], R[2]) * 3, 0, 1)); print('FR', len(T), 'flat area', (np.abs(np.cross(np.c_[p.P[idx][T[:, 1]] - p.P[idx][T[:, 0]], np.zeros(len(T))], np.c_[p.P[idx][T[:, 2]] - p.P[idx][T[:, 0]], np.zeros(len(T))])[:, 2]) / 2).sum(), 'of', (np.abs(np.cross(np.c_[p.P[p.T][:, 1] - p.P[p.T][:, 0], np.zeros(len(p.T))], np.c_[p.P[p.T][:, 2] - p.P[p.T][:, 0], np.zeros(len(p.T))])[:, 2]) / 2).sum())
from PIL import ImageDraw
im = Image.new('RGB', (1500, 900), 'white'); d = ImageDraw.Draw(im); k = 1200; lo = p.P.min(0); 
f = lambda q, ox: (20 + ox + (q[0] - lo[0]) * k, 20 - q[1] * k)
for t in p.T:
    c = R[1][p.G[t]].max(); c2 = R[3][p.G[t]].max(); d.polygon([f(p.P[i], 0) for i in t], fill=(255 if c < 1 else 60, 200 if c >= 1 else 80, 255 if c2 >= 1 else 0))
for t in T: d.polygon([f(p.P[idx[i]], 500) for i in t], outline='black')
im.save('dbg.png')
