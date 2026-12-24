from look import *; import coats, pickle; from finish import *
gs = pickle.load(open('hall.pkl', 'rb')); bits, ds = coats.hall(gs)
B = [b for b in bits if b.chart.name == 'waxed FR']; print([(len(b.t), len(b.v)) for b in B], len(ds))
b = B[0]; A = np.linalg.norm(np.cross(b.v[b.t[:, 1]] - b.v[b.t[:, 0]], b.v[b.t[:, 2]] - b.v[b.t[:, 0]]), axis=1); print(A.sum() / 2)
