from look import *; import coats, pickle; from finish import *
gs = pickle.load(open('hall.pkl', 'rb')); bits, ds = coats.hall(gs)
B = [b for b in bits if b.chart.name == 'waxed FR']; print([(len(b.t), len(b.v)) for b in B], len(ds))
b = B[0]; A = np.linalg.norm(np.cross(b.v[b.t[:, 1]] - b.v[b.t[:, 0]], b.v[b.t[:, 2]] - b.v[b.t[:, 0]]), axis=1); print(A.sum() / 2)
off = np.cumsum([0] + [len(b.v) for b in bits]); V = np.concatenate([b.v for b in bits]); T = np.concatenate([b.t + o for b, o in zip(bits, off)]); own = np.concatenate([np.full(len(b.t), i) for i, b in enumerate(bits)]); i0 = next(i for i, b in enumerate(bits) if b.chart.name == 'waxed FR')

a, bb, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = unit(np.cross(bb - a, c - a)); m = (a + bb + c) / 3; w = np.flatnonzero(own == i0)
sh, k = look(V, T, m[w] + fn[w] * .0012, fn[w], ds, mm=.0022, eps=.0012, cull=True); bad = w[(k == 0) & (b.uv[b.t].mean(1)[:, 1] > -.42) & (b.uv[b.t].mean(1)[:, 1] < -.2) & (np.abs(b.uv[b.t].mean(1)[:, 0] + .1) < .05)]; print(len(bad), m[bad].round(3), fn[bad].round(2))
mm = .001; P = F(np.c_[(V[:, 0] + .5) / mm, (V[:, 1] + .1) / mm, V[:, 2]]); Z = np.full(1000 * 1300, -1e9, 'f4'); ids = np.full(1000 * 1300, -1, 'i4'); bc = np.zeros(2 * 1300 * 1000, 'f4'); ti = I(T); C.near_(fp(P), len(ti), ip(ti), 1000, 1300, fp(Z), ip(ids), fp(bc))
for q in bad: x, y = int((m[q][0] + .5) / mm), int((m[q][1] + .1) / mm); j = ids[y * 1000 + x]; print(bits[own[j]].chart.name, Z[y * 1000 + x] - m[q][2], fn[j].round(2))
