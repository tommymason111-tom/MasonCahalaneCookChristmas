# lie.py: what the ground really is anywhere in the park (lawn, paving, kerb, road), read from the park's own squares (assets/park/*.sqs, js/levels/park.js), so nothing put out for Christmas stands in the road or on a kerb.
#   what(x, z) -> (the ground's name in parkmap.js, how high)      near(x0, x1, z0, z1): only what's in there, for lots of asking
import json, gzip, struct, math, os, numpy as np
ROOT = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/folk'; _t = open(ROOT + '/js/levels/parkmap.js').read(); M = json.loads(_t[_t.index('{'):_t.rindex('}') + 1]); LAY = [n.split(':')[1] if n.startswith('t:') else n for n in M['layers']]; NEAR = set(M['near']); PACK, SQ = {}, {}
def pack(n):
    if n not in PACK: b = open(f'{ROOT}/assets/park/{n}.sqs', 'rb').read(); k = struct.unpack('<I', b[:4])[0]; PACK[n] = (json.loads(b[4:4 + k]), b, 4 + k)
    return PACK[n]
def square(i, j):
    key = f'{i},{j}'
    if key in SQ: return SQ[key]
    L, b, o = pack('near' if key in NEAR else 'rest'); a, n = L[key]; d = gzip.decompress(b[o + a:o + a + n]); k = struct.unpack('<I', d[:4])[0]; H = json.loads(d[4:4 + k]); at = [4 + k]; V = H['v']
    def take(T, n): s = np.dtype(T).itemsize * n; q = np.frombuffer(d, T, n, at[0]); at[0] += (s + 3) & ~3; return q
    p = take('<i2', V * 3).reshape(-1, 3); take('<i2', V * 2); I = take('<u2', H['i']); take('i1', V * 3); l = take('u1', V * 2).reshape(-1, 2); f, c, m = H['n']; I = I[f:f + c + m].reshape(-1, 3).astype(int)
    SQ[key] = np.stack([p[:, 0] * .01 + i * 64, p[:, 1] * .002, p[:, 2] * .01 + j * 64], 1)[I], l[I[:, 0], 0]; return SQ[key]
def near(x0, x1, z0, z1):
    T, l = zip(*[square(i, j) for i in range(math.floor(x0 / 64 + .5), math.floor(x1 / 64 + .5) + 1) for j in range(math.floor(z0 / 64 + .5), math.floor(z1 / 64 + .5) + 1)]); T, l = np.concatenate(T), np.concatenate(l); lo, hi = T.min(1), T.max(1)
    k = (hi[:, 0] > x0) & (lo[:, 0] < x1) & (hi[:, 2] > z0) & (lo[:, 2] < z1); T, l = T[k], l[k]; a, b, c = T[:, 0], T[:, 1], T[:, 2]; d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2]); ok = np.abs(d) > 1e-9; d = np.where(ok, d, 1)
    def what(x, z):
        u = ((b[:, 2] - c[:, 2]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (z - c[:, 2])) / d; v = ((c[:, 2] - a[:, 2]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (z - c[:, 2])) / d; w = 1 - u - v; h = ok & (u >= -1e-6) & (v >= -1e-6) & (w >= -1e-6)
        if not h.any(): return None, 0.0
        y = np.where(h, u * a[:, 1] + v * b[:, 1] + w * c[:, 1], -9); i = int(np.argmax(y)); return LAY[l[i]], float(y[i])
    return what
def what(x, z): return near(x - .01, x + .01, z - .01, z + .01)(x, z)
GRASS, PAVING = ('lawn', 'rough'), ('paving', 'slabs', 'gravel')
def lies(w): return 1 if w[0] in GRASS and w[1] < .3 else 0 if w[0] in PAVING and w[1] < .3 else -1
