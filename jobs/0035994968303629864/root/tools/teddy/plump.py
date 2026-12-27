# TEDDY A TINY BIT CHUNKIER: his chest, tummy, rump and thighs a few millimetres rounder, his neck and the tops of his legs a little fuller.
#   plump.py <teddy.bin as it was> <assets/teddy/teddy.bin> [how much: 1]      (python with numpy; then prints.py for the fingerprints)
# Every point's pushed out the way his fur faces there, by how much each of its bones is to have, both smoothed right over so nothing shows where it
# starts and stops. His bones, joints, triangles and picture are as they were, so he moves just the same. His head, ears, tail and feet aren't touched,
# and his collar and bell are carried out by the fur under them.
import sys, gzip, struct, json, numpy as np
K = float(sys.argv[3]) if len(sys.argv) > 3 else 1.; z = gzip.decompress(open(sys.argv[1], 'rb').read()); n = struct.unpack('<I', z[:4])[0]; H = json.loads(z[4:4 + n]); b = bytearray(z[4 + n:]); N = H['n'][-1]; g = lambda k, t, c: np.frombuffer(b, t, N * c, H[k]).reshape(-1, c).copy()
Pi, Ni = g('pos', '<i2', 4), g('nor', np.int8, 4); P = Pi[:, :3] / 32767.; NO = Ni[:, :3] / 127.; NO /= np.linalg.norm(NO, axis=1, keepdims=True); wi, ww, uv = g('wi', np.uint8, 4), g('ww', np.uint8, 4) / 255., g('uv', '<u2', 2); names = [q[0] for q in H['bones']]
MM = dict(hips=7.6, sp1=7.0, sp2=6.5, chest=6.6, ribs=6.6, neck1=4.2, neck2=2.6, scap=4.2, farm=2.6, thigh=5.0, shin=1.5)      # (thousandths of a metre, at its fullest)
amt = np.array([next((v for k, v in MM.items() if q.startswith(k)), 0.) for q in names]) / 1000 * K; a = (ww * amt[wi]).sum(1); a *= np.clip((P[:, 1] - .10) / .09, 0, 1)
u, c = np.unique(uv, axis=0, return_counts=True); own = (uv == u[c.argmax()]).all(1)      # his mouth and his collar all share one white dot of the picture
fur = np.nonzero(~own & (a > 0) | ~own & (P[:, 1] > .08) & (P[:, 2] < .27))[0]
# a few thousand places on his fur, each the middle of the points round about it
key = np.round(P[fur] / .008).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); m = inv.max() + 1; cnt = np.bincount(inv, minlength=m); av = lambda q: np.stack([np.bincount(inv, q[fur][:, i], m) / cnt for i in range(q.shape[1])], 1); cp, cn, ca = av(P), av(NO), av(a[:, None])[:, 0]
def field(p, want=False):      # how far, and which way, anything at p is carried
    D = np.zeros_like(p)
    for i in range(0, len(p), 2000):
        q = p[i:i + 2000]; d = ((q[:, None] - cp[None]) ** 2).sum(-1); w = np.exp(-d / (2 * .013 ** 2)) + 1e-12; s = w.sum(1); w /= s[:, None]; dr = w @ cn; l = np.linalg.norm(dr, axis=1, keepdims=True); am = w @ ca; D[i:i + 2000] = dr / np.maximum(l, .25) * am[:, None]
    # up along his back only half as much (he's no taller), and between his legs hardly at all
    D[:, 1] *= np.where(D[:, 1] > 0, .5, 1); return D
head = (ww * np.isin(wi, [i for i, q in enumerate(names) if amt[i] == 0])).sum(1)      # (how much of it's his head, ears, tail or feet: that much of it stays)
go = np.nonzero(head < .999)[0]; full = lambda p: (lambda R: (R.__setitem__(go, field(p[go])), R)[1])(np.zeros_like(P)); D = full(P); low = np.clip((.255 - P[:, 1]) / .05, 0, 1); inner = np.clip(-D[:, 0] * np.sign(P[:, 0]) / .002, 0, 1) * low; D *= (1 - .7 * inner)[:, None]; coll = own & (P[:, 1] < .40) & (P[:, 2] < .30) & (P[:, 2] > .05) & (np.abs(P[:, 0]) < .12)
hold = np.where(coll, 0, head); D *= (1 - hold)[:, None]
# the bell goes out all of a piece with the bit of collar it hangs from
co = g('col', np.uint8, 4); bell = coll & ((co[:, 3] == 255) | ((co[:, 3] == 0) & (co[:, 0] < 40)))
if bell.any(): D[bell] = D[bell][np.argsort(-P[bell][:, 1])[:12]].mean(0) + [0, 0, .0004]
# which way the fur faces once it's been carried out
h = .002; J = np.stack([(full(P + e) - full(P - e)) / (2 * h) for e in np.eye(3) * h], 2) * (1 - hold)[:, None, None] * (1 - .7 * inner)[:, None, None]; J[bell] = 0; nn = np.linalg.solve(np.swapaxes(np.eye(3) + J, 1, 2), NO[:, :, None])[:, :, 0]; nn /= np.linalg.norm(nn, axis=1, keepdims=True); mv = np.linalg.norm(D, axis=1) > 1e-5
Q = P + D; Pi[mv, :3] = np.round(Q[mv] * 32767).astype('<i2'); Ni[mv, :3] = np.round(nn[mv] * 127).astype(np.int8); b[H['pos']:H['pos'] + N * 8] = Pi.tobytes(); b[H['nor']:H['nor'] + N * 4] = Ni.tobytes(); js = z[4:4 + n]; y = gzip.compress(z[:4] + js + bytes(b), 9, mtime=0); open(sys.argv[2], 'wb').write(y)
print(int(mv.sum()), 'of', N, 'points moved, the most', round(float(np.linalg.norm(D, axis=1).max() * 1000), 1), 'mm; collar and bell', int(coll.sum()), 'bell', int(bell.sum()))
for nm, y0, z0 in (('chest', .27, .08), ('tummy', .27, 0.), ('rump', .29, -.10)):
    s = ~own & (abs(P[:, 2] - z0) < .012); f = lambda q: (np.ptp(q[s & (abs(P[:, 1] - y0) < .03)][:, 0]), np.ptp(q[s & (P[:, 1] > .15)][:, 1])); (w0, h0), (w1, h1) = f(P), f(Q); print(nm, 'wide %.0f to %.0f mm (+%.1f%%), deep %.0f to %.0f (+%.1f%%)' % (w0 * 1000, w1 * 1000, (w1 / w0 - 1) * 100, h0 * 1000, h1 * 1000, (h1 / h0 - 1) * 100))
print('top of his head', round(float(P[:, 1].max()), 4), round(float(Q[:, 1].max()), 4), 'soles', round(float(P[:, 1].min()), 4), round(float(Q[:, 1].min()), 4))
