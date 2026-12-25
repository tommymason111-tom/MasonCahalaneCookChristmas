# THE SKY OVER BOTH HOUSES: a bright late morning in December, made by us. The clear sky behind is Blender's own model of the air, the clouds are ours: whole fair-weather heaps, all sizes,
# round on top and flat underneath, with clear pale blue between (about a third of it cloud), and a few thin streaks of ice above, with the light followed through them from the sun (so they're bright round the
# edges near it and grey underneath), fading into the haze. The sun has a clear patch to itself.
#   python sky.py <out folder> [wide]     -> sky.npz (how bright it really is, all round, for out.py to light the street with) and sky.png (as it's seen: js/skypic.js lays it on)
# The picture goes all the way round (left edge: +z, then +x, -z, -x) and from a little under the horizon up to overhead, with most of its rows down where the houses are (a row's height goes as its place to the power 1.3: near enough as many dots up as across, everywhere)
import sys, os, math, numpy as np; from scipy import ndimage; from scipy.spatial import cKDTree
OUT = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 3072; Hh = W * 5 // 24; os.makedirs(OUT, exist_ok=True); rg = np.random.default_rng(41)
SUN = np.array([-0.62, 0.4, -0.68]); SUN /= np.linalg.norm(SUN); LOW = math.radians(-6); TOP = math.pi / 2
def rows(h): t = 1 - (np.arange(h) + 0.5) / h; return LOW + (TOP - LOW) * t ** 1.3      # (how high up each row looks)
def ways(w, h): az = (np.arange(w) + 0.5) / w * 2 * math.pi; e = rows(h)[:, None]; return np.stack([np.sin(az)[None] * np.cos(e), np.broadcast_to(np.sin(e), (h, w)), np.cos(az)[None] * np.cos(e)], -1)
# ---------------- the clouds: a block of country 22 km across with whole clouds stood about in it, each a heap of round puffs on a flat base, no two alike. It goes on for ever, pulled about further off so it never comes round the same twice
N, NZ, CELL, BASE = 1024, 44, 22.0, 1300.0; DEEP = NZ * CELL; F_ = float; COVER = float(os.environ.get('COVER', '0.20')); MID = SUN[[0, 2]] / SUN[1] * (BASE + 350)
def noise(shape, b, lo=1.0, seed=0):
    g = np.random.default_rng(seed); k = np.sqrt(sum(np.square(q) for q in np.meshgrid(*[np.fft.fftfreq(s) * s for s in shape], indexing='ij'))); f = np.where(k >= lo, 1 / np.maximum(k, lo) ** b, 0); a = np.fft.ifftn(np.fft.fftn(g.normal(size=shape).astype('f4')) * f).real; return ((a - a.mean()) / a.std()).astype('f4')
def at(a, p, order=1): return ndimage.map_coordinates(a, p, order=order, mode='grid-wrap')
def heaps():
    """-> how far inside a cloud each bit of the air is: 0 out in the open, 1 and more well in"""
    D = np.zeros((N, N, NZ), 'f4'); g = np.random.default_rng(int(os.environ.get('SEED', '5'))); L = N * CELL; put = []; area = 0.0; bunch = noise((128, 128), 1.6, 3, 77)
    for _ in range(60000):
        if area > COVER * L * L: break
        w = float(np.clip(np.exp(g.normal(math.log(1450), 0.48)), 760, 3400)); c = g.random(2) * L; away = np.mod(c - MID + L / 2, L) - L / 2; over = np.mod(c + L / 2, L) - L / 2
        if np.hypot(*away) < 1000 + w * 0.55 or np.hypot(*over) < 450 + w * 0.5: continue      # (none in front of the sun, nor right overhead)
        if g.random() > np.clip(0.42 + 0.55 * at(bunch, [[c[0] / CELL / 8], [c[1] / CELL / 8]])[0], 0.04, 1): continue      # (in loose bunches)
        if any(np.hypot(*(np.mod(c - q + L / 2, L) - L / 2)) < (w + v) * 0.42 for q, v in put): continue
        put.append((c, w)); area += 0.42 * w * w; th = g.uniform(0, math.pi); u = np.array([math.cos(th), math.sin(th)]); v = np.array([-u[1], u[0]]); high = min(DEEP - 120, 130 + w * g.uniform(0.17, 0.33)); asp = 1.0
        # (its outline: a few big lobes strung along, one or two of them towering)
        nl = 3 + int(w / 520); lobes = [(x + g.normal(0, 0.07), g.normal(0, 0.16), g.uniform(0.22, 0.40) * (1 - 0.35 * abs(x)), g.uniform(0.35, 1.0)) for x in np.linspace(-0.72, 0.72, nl)]; lobes[int(g.integers(nl))] = (*lobes[int(g.integers(nl))][:2], 0.40, 1.0); n = int(34 + w / 13)
        for k in range(n):
            X, Y, s, hh = lobes[k % nl]; r = math.sqrt(g.random()) * 1.05; a = g.uniform(0, 2 * math.pi); p, q = X + s * r * math.cos(a), Y + s * r * math.sin(a); top = hh * math.sqrt(max(0.02, 1 - 0.8 * r * r)); R = min(330, 70 + w * s * (0.30 - 0.12 * r)) * g.uniform(0.55, 1.2); y = R * 0.35 + g.random() ** 0.7 * max(0.0, high * top - R * 0.4)
            m = c + u * p * w * 0.5 + v * q * w * 0.5; lo = np.floor((m - R) / CELL).astype(int); ln = int(2 * R / CELL) + 3; z0, z1 = max(0, int((y - R) / CELL)), min(NZ, int((y + R) / CELL) + 2); I, J = lo[0] + np.arange(ln), lo[1] + np.arange(ln); K = np.arange(z0, z1)
            d2 = (((I + 0.5) * CELL - m[0]) ** 2)[:, None, None] + (((J + 0.5) * CELL - m[1]) ** 2)[None, :, None] + (((K + 0.5) * CELL - y) ** 2)[None, None, :]; D[np.ix_(I % N, J % N, K)] += np.clip(1 - d2 / (R * R), 0, 1).astype('f4') ** 2
    print(len(put), 'clouds', flush=True); z = (np.arange(NZ) + 0.5) * CELL; b = np.clip(z / 75, 0, 1); return 1.6 * np.tanh(D / 1.6) * (b * b * (3 - 2 * b)).astype('f4')
f = f'{OUT}/clouds.npy'
if os.path.exists(f): D = np.load(f).astype('f4')
else: D = heaps(); np.save(f, D.astype('f2'))
# (their billows: round puffs of three sizes, pressed one into another)
def puffs(m, n, seed): g = np.random.default_rng(seed); d, _ = cKDTree(g.random((n, 3)) * m, boxsize=m).query(np.stack(np.meshgrid(*[np.arange(m)] * 3, indexing='ij'), -1).reshape(-1, 3), k=1, workers=-1); q = 1 - np.clip(d / (m / n ** (1 / 3)) / 0.95, 0, 1) ** 2; return ((q - q.mean()) / q.std()).reshape(m, m, m).astype('f4')
P1, P2 = puffs(96, 300, 51), puffs(96, 420, 52); EXT = 0.020; LO, HI = 0.16, 1.05      # (EXT: how fast it swallows light, a metre; LO to HI: from its feathered edge to its thick)
far1, far2 = [ndimage.gaussian_filter(noise((512, 512), 2.6, 2, s), 3, mode='wrap') for s in (12, 13)]
def thick(q): k = np.clip((q - LO) / (HI - LO), 0, 1); return k * k * (3 - 2 * k)
# how thick the cloud is between each spot in it and the sun
sh = np.zeros_like(D); acc = np.zeros((N, N), 'f4'); hx, hz = SUN[0] / SUN[1], SUN[2] / SUN[1]
for k in range(NZ - 1, -1, -1):
    acc = ndimage.shift(acc, (-hx, -hz), order=1, mode='grid-wrap') if k < NZ - 1 else acc; q = thick(D[..., k] - 0.06); sh[..., k] = acc + q * 0.5; acc = acc + q
sh *= EXT * CELL / SUN[1]
def clouds(d, cov):
    """-> how much gets through, and what it adds (sunlight, skylight)"""
    h, w = d.shape[:2]; d = d.reshape(-1, 3); up = np.maximum(d[:, 1], 0.012); R = 6371e3; dist = lambda H: -R * up + np.sqrt((R * up) ** 2 + 2 * R * H)      # (the world's round: it comes down to the horizon)
    t = np.ones(h * w, 'f4'); S = np.zeros(h * w, 'f4'); K = np.zeros(h * w, 'f4'); mu = d @ SUN; g = lambda q: (1 - q * q) / (4 * math.pi * np.maximum(1 + q * q - 2 * q * mu, 1e-4) ** 1.5); ph = [0.72 * g(0.80) + 0.28 * g(-0.15), 0.75 * g(0.5) + 0.25 * g(-0.1), g(0.15)]
    jit = np.random.default_rng(3).random(h * w).astype('f4'); n = 80
    for i in range(n):
        J = np.nonzero((t > 0.008) & (d[:, 1] > 0))[0]; z = (i + jit[J]) / n; H = BASE + DEEP * z; s = (-R * up[J] + np.sqrt((R * up[J]) ** 2 + 2 * R * H)); x, y = d[J, 0] * s, d[J, 2] * s; far = np.clip((s - 8000) / 17000, 0, 1); q = [x / 420, y / 420]; ax, ay = at(far1, q) * 3600 * far, at(far2, q) * 3600 * far      # (pulled about over the country, further off)
        p = [(x + ax) / CELL - 0.5, (y + ay) / CELL - 0.5, np.clip(z * NZ - 0.5, 0, NZ - 1)]; q = at(D, p) - 1.7 * np.clip((s - 7000) / 24000, 0, 1) ** 1.15; m = q > 0.02      # (and smaller a long way off, or they'd stand in rows along the bottom)
        J, q, p, x, y, H, s, z = J[m], q[m], [v[m] for v in p], x[m], y[m], H[m], s[m], z[m]
        if not len(J): continue
        u1, u2, u3 = 1100 / 96, 460 / 96, 190 / 96; b1 = at(P1, [x / u1, y / u1, H / u1]); b2 = at(P2, [(x + 14 * b1) / u2, (y - 14 * b1) / u2, H / u2]); b3 = at(P1, [(x - 9 * b2) / u3, (y + 9 * b2) / u3, H / u3]); near = np.clip(1.4 - s / 9000, 0, 1); bil = 0.62 * b1 + 0.55 * b2 * np.clip(1.5 - s / 16000, 0, 1) + 0.36 * b3 * near
        de = thick(q + PUFF * bil * np.clip(q * 2.2, 0, 1)); st = np.minimum(DEEP / n / up[J], 700.0); a = 1 - np.exp(-de * EXT * st); o = at(sh, p) * np.clip(1 - 0.22 * bil, 0.3, 1.7)
        sun = 4 * math.pi * (ph[0][J] * np.exp(-o) + 0.55 * ph[1][J] * np.exp(-o * 0.32) + 0.62 * ph[2][J] * np.exp(-o * 0.07)); zz = np.clip((H - BASE) / 520, 0, 1); S[J] += t[J] * a * sun; K[J] += t[J] * a * (0.40 + 0.72 * zz ** 0.8) * np.clip(1 + 0.07 * bil, 0.7, 1.3); t[J] *= 1 - a
    return t.reshape(h, w), S.reshape(h, w), K.reshape(h, w), dist(BASE).reshape(h, w)
PUFF = float(os.environ.get('PUFF', '0.25'))
def streaks(d):
    """thin ice, high up: combed out by the wind"""
    up = np.maximum(d[..., 1], 0.03); s = 8200 / up; x, y = d[..., 0] * s, d[..., 2] * s; c, q = math.cos(0.5), math.sin(0.5); u, v = x * c + y * q, -x * q + y * c; n1 = noise((1024, 1024), 1.75, 3, 21); n2 = noise((1024, 1024), 1.5, 6, 22); w1 = at(n2, [u / 90, v / 90]) * 26
    a = at(n1, [u / 150 + w1 * 0.4, v / 34 + w1]); b = at(n2, [u / 420, v / 300]); o = np.clip(0.30 + 0.30 * a + 0.26 * b, 0, 1.6) ** 1.5; return 1 - np.exp(-o * 0.34 / np.maximum(up, 0.16) * 0.55)

from PIL import Image
d = ways(W, Hh); t, SS, K, far = clouds(d, 0.0); s = streaks(d) * np.clip((d[..., 1] - 0.035) / 0.10, 0, 1); lo = np.clip((d[..., 1] - 0.004) / 0.035, 0, 1); lo = lo * lo * (3 - 2 * lo); t = np.where(d[..., 1] < 0, 1.0, t)
print('sun', np.percentile(SS, [50, 90, 99, 100]), 'sky', np.percentile(K, [50, 90, 99, 100]), 'cover', (1 - t).mean(), 'streak', np.percentile(s, [50, 90, 99, 100]))
cov = 1 - t * (1 - s); R = (SS + t * s * 0.55) / 1.6; G = (K + t * s * 0.7) / 1.15; o = np.stack([R, G, cov], -1) * lo[..., None]; o = np.clip(o, 0, 1); o = np.where(o < 0.0031308, o * 12.92, 1.055 * np.maximum(o, 1e-9) ** (1 / 2.4) - 0.055); o = np.clip(o * 255 + np.random.default_rng(3).random(o.shape[:2] + (1,)) - 0.5, 0, 255); im = Image.fromarray(np.round(o).astype('u1')); im.save(f'{OUT}/tw_clouds.png'); 
for q in (70, 80, 90): im.save(f'{OUT}/tw_clouds{q}.webp', quality=q, method=6)
