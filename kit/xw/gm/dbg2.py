from look import *; import coats, pickle; from finish import *
gs = pickle.load(open('hall.pkl', 'rb')); bits, ds = coats.hall(gs)
B = [b for b in bits if b.chart.name == 'waxed FR']; print([(len(b.t), len(b.v)) for b in B], len(ds))
b = B[0]; A = np.linalg.norm(np.cross(b.v[b.t[:, 1]] - b.v[b.t[:, 0]], b.v[b.t[:, 2]] - b.v[b.t[:, 0]]), axis=1); print(A.sum() / 2)
off = np.cumsum([0] + [len(b.v) for b in bits]); V = np.concatenate([b.v for b in bits]); T = np.concatenate([b.t + o for b, o in zip(bits, off)]); own = np.concatenate([np.full(len(b.t), i) for i, b in enumerate(bits)]); i0 = next(i for i, b in enumerate(bits) if b.chart.name == 'waxed FR')
from PIL import ImageDraw
im = Image.new('RGB', (1900, 700), 'white'); d = ImageDraw.Draw(im); K = 800; ox = 0
a, bb, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = unit(np.cross(bb - a, c - a)); m = (a + bb + c) / 3; w = np.flatnonzero(own == i0)
for mm, eps, offs in ((.0022, .0012, .0012), (.0022, .002, .003), (.0011, .001, .0012), (.0044, .003, .003)):
    Q = m[w] + fn[w] * offs; sh, k = look(V, T, Q, fn[w], ds, mm=mm, eps=eps); print(mm, eps, offs, (k > 0).mean(), k.mean())
    for t, kk in zip(b.t, k): d.polygon([(20 + ox + (b.uv[i][0] + .3) * K, 20 - b.uv[i][1] * K) for i in t], fill=(255, 60, 0) if kk == 0 else (60, 200 if kk > 5 else 120, 60), outline='black')
    ox += 460
im.save('dbg.png')
