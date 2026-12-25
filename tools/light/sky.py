# THE SKY OVER BOTH HOUSES: a bright late morning in December, made by us. The clear sky behind is Blender's own model of the air, the clouds are ours: fair-weather heaps a mile up, all sizes, in
# loose bunches with clear pale blue between (about two fifths of it cloud), and a few thin streaks of ice above, with the light followed through them from the sun (so they're bright round the
# edges near it and grey underneath), fading into the haze. The sun has a clear patch to itself.
#   python sky.py <out folder> [wide]     -> sky.npz (how bright it really is, all round, for out.py to light the street with) and sky.png (as it's seen: js/skypic.js lays it on)
# The picture goes all the way round (left edge: +z, then +x, -z, -x) and from a little under the horizon up to overhead, with most of its rows down where the houses are (row = the root of how high up it is)
import sys, os, math, numpy as np; from scipy import ndimage; from scipy.spatial import cKDTree
OUT = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 3072; Hh = W * 5 // 24; os.makedirs(OUT, exist_ok=True); rg = np.random.default_rng(41)
SUN = np.array([-0.62, 0.4, -0.68]); SUN /= np.linalg.norm(SUN); LOW = math.radians(-6); TOP = math.pi / 2
def rows(h): t = 1 - (np.arange(h) + 0.5) / h; return LOW + (TOP - LOW) * t ** 1.7      # (how high up each row looks)
def ways(w, h): az = (np.arange(w) + 0.5) / w * 2 * math.pi; e = rows(h)[:, None]; return np.stack([np.sin(az)[None] * np.cos(e), np.broadcast_to(np.sin(e), (h, w)), np.cos(az)[None] * np.cos(e)], -1)
# ---------------- the clear air behind: Blender's
def clear(w=720, h=360):
    f = f'{OUT}/air.npy'
    if os.path.exists(f): return np.load(f)
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 16; S.cycles.use_denoising = False; Wd = bpy.data.worlds.new('w'); S.world = Wd; Wd.use_nodes = True; N = Wd.node_tree; bg = N.nodes.get('Background') or N.nodes.new('ShaderNodeBackground'); o = N.nodes.get('World Output') or N.nodes.new('ShaderNodeOutputWorld'); N.links.new(bg.outputs[0], o.inputs[0]); t = N.nodes.new('ShaderNodeTexSky')
    kinds = [q.identifier for q in t.bl_rna.properties['sky_type'].enum_items]; print(kinds); t.sky_type = 'MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in kinds else 'NISHITA'; t.sun_disc = False; t.sun_elevation = math.asin(SUN[1]); t.sun_rotation = 0; t.altitude = 5
    for k, v in (('air_density', 1.0), ('aerosol_density', 2.2), ('dust_density', 2.2), ('ozone_density', 1.4)):
        if hasattr(t, k): setattr(t, k, v)
    N.links.new(t.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0; c = bpy.data.cameras.new('c'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; q = bpy.data.objects.new('c', c); q.rotation_euler = (math.pi / 2, 0, 0); S.collection.objects.link(q); S.camera = q; S.render.resolution_x, S.render.resolution_y = w, h; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '32'; S.view_settings.view_transform = 'Raw' if 'Raw' in [v.identifier for v in S.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'; S.render.filepath = f'{OUT}/air.exr'; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f'{OUT}/air.exr'); a = np.zeros(w * h * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3]
    up = a[h // 2 - h // 12]; s = int(np.argmax(ndimage.gaussian_filter1d(up.sum(-1), 8, mode='wrap'))); a = np.roll(a, w // 2 - s, 1); np.save(f, a); print('air: sun at column', s, 'zenith', a[4].mean(0), 'horizon', a[h // 2 - 4].mean(0)); return a      # (turned so the sun's in the middle)
A = clear(); ah, aw = A.shape[:2]; SAZ = math.atan2(SUN[0], SUN[2])
def air(d):
    e = np.arcsin(np.clip(d[..., 1], 0.0, 1)); az = np.arctan2(d[..., 0], d[..., 2]) - SAZ; y = (0.5 - e / math.pi) * ah - 0.5; x = ((az / (2 * math.pi) + 0.5) % 1) * aw - 0.5; o = np.stack([ndimage.map_coordinates(A[..., c], [np.clip(y, 0, ah // 2 - 2), x], order=1, mode='grid-wrap') for c in range(3)], -1); return o
# ---------------- the clouds: a block of them 20 km across that goes on for ever, pulled about and thicker and thinner over the country, so it never comes round the same twice
N, NZ, CELL, BASE, DEEP = 1024, 20, 20000 / 1024, 1500.0, 700.0
def noise(shape, b, lo=1.0, seed=0):
    g = np.random.default_rng(seed); k = np.sqrt(sum(np.square(q) for q in np.meshgrid(*[np.fft.fftfreq(s) * s * (1 if i < 2 else shape[0] * CELL / (DEEP / NZ * shape[2] ) ) for i, s in enumerate(shape)], indexing='ij'))); f = np.where(k >= lo, 1 / np.maximum(k, lo) ** b, 0); a = np.fft.ifftn(np.fft.fftn(g.normal(size=shape).astype('f4')) * f).real; return ((a - a.mean()) / a.std()).astype('f4')
f = f'{OUT}/heaps.npy'
if os.path.exists(f): D = np.load(f)
else:
    X, Y = np.meshgrid(np.arange(N), np.arange(N), indexing='ij')
    def lumps(n, seed, warp):      # (rounded lumps, n of them)
        g = np.random.default_rng(seed); wp = [noise((N, N), 1.9, 5, seed * 7 + s) * warp for s in (1, 2)]; d, _ = cKDTree(g.random((n, 2)) * N, boxsize=N).query(np.stack([(X + wp[0]) % N, (Y + wp[1]) % N], -1), k=1, workers=-1); return 1 - np.clip(d / (N / math.sqrt(n)), 0, 1.2)
    # (bunches several kilometres across; in them heaps of three sizes, one on another; and frayed at the edges)
    base = 0.36 * noise((N, N), 1.5, 3, 31) + 0.80 * lumps(170, 3, 26) + 0.42 * lumps(900, 4, 12) + 0.05 * lumps(5200, 5, 5); base = (base - np.quantile(base, 1 - float(os.environ.get('COVER', '0.36')))) / base.std()
    n3 = noise((N, N, NZ), 1.45, 56, 7); z = (np.arange(NZ) + 0.5) / NZ; D = base[..., None] - 1.75 * z ** 1.3 + 0.21 * n3 * (0.4 + 0.6 * z); D = np.clip(D * 2.6, 0, 1) * np.clip(z / 0.10, 0.25, 1); np.save(f, D.astype('f2')); print('cloud over', float((D.max(-1) > 0.15).mean()))
D = D.astype('f4'); EXT = 0.017      # (how fast it swallows light, a metre)
big = noise((512, 512), 1.9, 2, 11); far1, far2 = [ndimage.gaussian_filter(noise((512, 512), 2.6, 2, s), 3, mode='wrap') for s in (12, 13)]; STEP = DEEP / NZ
# (and they billow every way, not only upwards: round puffs of three sizes, which the edges are eaten away between)
def puffs(m, n, seed): g = np.random.default_rng(seed); d, _ = cKDTree(g.random((n, 3)) * m, boxsize=m).query(np.stack(np.meshgrid(*[np.arange(m)] * 3, indexing='ij'), -1).reshape(-1, 3), k=1, workers=-1); q = 1 - np.clip(d / (m / n ** (1 / 3)) / 0.95, 0, 1) ** 2; return ((q - q.mean()) / q.std()).reshape(m, m, m).astype('f4')
P1, P2 = puffs(96, 300, 51), puffs(96, 420, 52)
def at(a, p, order=1): return ndimage.map_coordinates(a, p, order=order, mode='grid-wrap')
# how thick the cloud is between each spot in it and the sun
sh = np.zeros_like(D); acc = np.zeros((N, N), 'f4'); hx, hz = SUN[0] / SUN[1] * STEP / CELL, SUN[2] / SUN[1] * STEP / CELL
for k in range(NZ - 1, -1, -1):
    acc = ndimage.shift(acc, (-hx, -hz), order=1, mode='grid-wrap') if k < NZ - 1 else acc; sh[..., k] = acc + D[..., k] * 0.5; acc = acc + D[..., k]
sh *= EXT * STEP / SUN[1]
PUFF = float(os.environ.get('PUFF', '0.26'))
def clouds(d, cov):
    """-> how much gets through, and what it adds (sunlight, skylight)"""
    h, w = d.shape[:2]; up = np.maximum(d[..., 1], 0.012); R = 6371e3; dist = lambda H: -R * up + np.sqrt((R * up) ** 2 + 2 * R * H)      # (the world's round: it comes down to the horizon)
    t = np.ones((h, w), 'f4'); S = np.zeros((h, w), 'f4'); K = np.zeros((h, w), 'f4'); mu = d @ SUN; g = lambda q: (1 - q * q) / (4 * math.pi * np.maximum(1 + q * q - 2 * q * mu, 1e-4) ** 1.5); ph = [0.72 * g(0.80) + 0.28 * g(-0.15), 0.75 * g(0.5) + 0.25 * g(-0.1), g(0.15)]
    jit = np.random.default_rng(3).random((h, w)).astype('f4'); n = NZ * 2; mid = SUN * (BASE + DEEP / 2) / SUN[1]
    for i in range(n):
        z = (i + jit) / n; H = BASE + DEEP * z; s = dist(H); x, y = d[..., 0] * s, d[..., 2] * s; q = [x / 420, y / 420]; ax, ay = at(far1, q) * 3600, at(far2, q) * 3600      # (pulled about over the country)
        c = at(big, [x / 260, y / 260]) * 0.22 + cov - 0.9 * np.exp(-((x - mid[0]) ** 2 + (y - mid[2]) ** 2) / 1500 ** 2) - 0.75 * np.clip((s - 6000) / 22000, 0, 1) ** 0.7      # (thicker here, thinner there; none in front of the sun; and fewer a long way off, or they'd stand in rows along the bottom)
        p = [(x + ax) / CELL, (y + ay) / CELL, np.clip(z * NZ - 0.5, 0, NZ - 1)]; q = at(D, p)
        u1, u2, u3 = 1250 / 96, 420 / 96, 150 / 96; X1, Y1 = x + ax * 0.7 + 0.30 * H, y + ay * 0.7; b1 = at(P1, [X1 / u1, Y1 / u1, np.broadcast_to(H, x.shape) / u1]); b2 = at(P2, [(X1 + 14 * b1) / u2, (Y1 - 14 * b1) / u2, np.broadcast_to(H, x.shape) / u2]); b3 = at(P1, [(X1 - 9 * b2) / u3, (Y1 + 9 * b2) / u3, np.broadcast_to(H, x.shape) / u3]); bil = b1 + 0.55 * b2 * np.clip(1.5 - s / 16000, 0, 1) + 0.34 * b3 * np.clip(1.5 - s / 7000, 0, 1)
        de = np.clip(q + c * (q > 0.001) + PUFF * bil * (q > 0.001) * (1 - 0.55 * q), 0, 1.0); st = np.minimum(DEEP / n / up, 700.0); a = 1 - np.exp(-de * EXT * st); o = at(sh, p) * np.clip(1 + c, 0.1, 1.3) * np.clip(1 - 0.16 * bil, 0.4, 1.6)
        sun = 4 * math.pi * (ph[0] * np.exp(-o) + 0.55 * ph[1] * np.exp(-o * 0.32) + 0.62 * ph[2] * np.exp(-o * 0.07)); S += t * a * sun; K += t * a * (0.45 + 0.55 * z); t *= 1 - a
    return t, S, K, dist(BASE)
def streaks(d):
    """thin ice, high up: combed out by the wind"""
    up = np.maximum(d[..., 1], 0.03); s = 8200 / up; x, y = d[..., 0] * s, d[..., 2] * s; c, q = math.cos(0.5), math.sin(0.5); u, v = x * c + y * q, -x * q + y * c; n1 = noise((1024, 1024), 1.75, 3, 21); n2 = noise((1024, 1024), 1.5, 6, 22); w1 = at(n2, [u / 90, v / 90]) * 26
    a = at(n1, [u / 150 + w1 * 0.4, v / 34 + w1]); b = at(n2, [u / 420, v / 300]); o = np.clip(0.30 + 0.30 * a + 0.26 * b, 0, 1.6) ** 1.5; return 1 - np.exp(-o * 0.34 / np.maximum(up, 0.16) * 0.55)
def sky(w, h, cov=0.0):
    d = ways(w, h); o = air(d); mu = d @ SUN; ang = np.degrees(np.arccos(np.clip(mu, -1, 1))); k = 1.0 / np.median(o[-1 - h // 3]); o = o * k
    up = np.maximum(d[..., 1], 0); sunc = np.array([1.0, 0.905, 0.76]); SUNL = 2.3; sky0 = np.array([0.66, 0.80, 1.0]) * 0.85      # (how bright the sun is on the clouds, and the sky behind them on their other side)
    haze = np.array([0.79, 0.90, 1.0]) * 1.95 + np.array([1.0, 0.86, 0.66]) * (0.55 * np.exp(-ang / 38) + 0.9 * np.exp(-ang / 11))[..., None]
    y = (o @ np.array([0.25, 0.6, 0.15]))[..., None]; o = np.maximum(o * 1.16 - y * 0.16, 0) * np.array([1.0, 1.05, 1.05]) * 1.5 + np.array([0.03, 0.05, 0.07]); hz = np.exp(-up / 0.085)[..., None] * 0.80; o = o * (1 - hz) + haze * hz
    # (the glow round the sun, through the haze and the thin ice; the sun itself's a soft small disc too bright to look at)
    glow = 0.65 * np.exp(-ang / 13) + 1.9 * np.exp(-(ang / 4.2)) + 26 * np.exp(-(ang / 1.35) ** 2) ; o = o + glow[..., None] * np.array([1.0, 0.90, 0.72])
    s = streaks(d)[..., None]; o = o * (1 - s) + s * (np.array([0.93, 0.96, 1.0]) * 0.95 + sunc * (1.3 * np.exp(-ang / 16) + 0.25)[..., None]) + s * 9 * np.exp(-(ang / 2.0) ** 2)[..., None] * sunc
    t, S, K, far = clouds(d, cov); lit = S[..., None] * sunc * SUNL * 0.62 + K[..., None] * sky0 * 1.25; f = np.exp(-far / 17000)[..., None]; c = lit * f + (1 - t)[..., None] * haze * (1 - f); T = t[..., None]; T = np.where(d[..., 1:2] < 0.0, 1.0, T); o = o * T + c
    lo = np.clip((d[..., 1:2] - 0.004) / 0.035, 0, 1); lo = lo * lo * (3 - 2 * lo); g = (haze * 0.97); return o * lo + g * (1 - lo), t      # (under the horizon: haze)
def seen(o, ex=0.62):      # (as a camera has it: gently rolled off at the top, so the glow goes to white without an edge)
    x = np.maximum(o, 0) * ex; m = x.max(-1, keepdims=True); y = x * (1 + x / 7.5 ** 2) / (1 + x * 0.62); m2 = m * (1 + m / 7.5 ** 2) / (1 + m * 0.62); y = 0.55 * y + 0.45 * x / np.maximum(m, 1e-6) * m2; y = np.clip(y, 0, 1); return np.where(y < 0.0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - 0.055)
if __name__ == '__main__':
    from PIL import Image; o, t = sky(W, Hh); np.savez_compressed(f'{OUT}/sky.npz', sky=o.astype('f2')); p = seen(o); p = np.clip(p * 255 + np.random.default_rng(9).random(p.shape[:2] + (1,)) - 0.5, 0, 255); Image.fromarray(np.round(p).astype('u1')).save(f'{OUT}/sky.png'); print('sky', W, Hh, 'cloud over', float(1 - t[: Hh // 2].mean()), 'middling', np.median(p.reshape(-1, 3), 0), 'horizon', p[int(Hh * 0.80)].mean(0))
