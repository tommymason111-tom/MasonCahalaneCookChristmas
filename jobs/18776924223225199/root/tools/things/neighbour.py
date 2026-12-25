# THE NEIGHBOUR WHO WAVES from her own front garden (details_more3.js M81): dt-wave-body, and dt-wave-arm, which turns at her shoulder (its origin). Wrapped up for a
# cold morning: a quilted plum coat with a fur-edged hood, a ribbed bobble hat, a chunky scarf, gloves, jeans and wellies.
#   run.sh neighbour.py [id ...]
from base import *
R = math.radians
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
COAT, DARK, FUR, HATC, SCARF, SKIN, HAIR, JEAN, WELL = '#7a3a8a', '#5c2a69', '#eadfcf', '#2f7f86', '#e7dfd0', '#f0c2a4', '#d9d7d8', '#34435e', '#2c4a3a'

def quilt(o, z0=0.62, z1=1.42, row=0.078, deep=0.011, vert=None):
    """puffed bands with a stitched seam between each"""
    P, N = pts(o), normals(o); z = P[:, 2] if vert is None else vert(P); u = ((z - z0) / row) % 1.0; k = sm(z0, z0 + 0.02, z) * (1 - sm(z1 - 0.02, z1, z)); d = (np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1)) - 0.72) * deep
    setpts(o, P + N * ((d + noise(P, 0.05, 7, 2) * 0.003) * k)[:, None]); return o

@thing('dt-wave-body', set='both', tex=512, tris=2200, view=(20, 8), cage=0.02, ao=0.12, origin=(0, 0, 0), ref='none')
def body():
    coat = mat('coat', COAT, .34); dark = mat('dark', DARK, .3); fur = mat('fur', FUR, .06); hatm = mat('hat', HATC, .08); sc = mat('scarf', SCARF, .08); skin = mat('skin', SKIN, .3); hair = mat('hair', HAIR, .28); jean = mat('jean', JEAN, .12); well = mat('well', WELL, .62); sole = mat('sole', '#1b2420', .3); brass = mat('brass', '#caa455', .7, metal=True); lip = mat('lip', '#b9505a', .4); white = mat('white', '#f7f7f4', .6); iris = mat('iris', '#41606b', .7); brow = mat('brow', '#a39a94', .1); glove = mat('glove', '#c8102e', .08)
    # the coat: shoulders, a soft middle, a flared hem at the knee
    def trunk(P):
        x, y, z = P.T; w = np.interp(z, [0.56, 0.70, 0.86, 1.02, 1.18, 1.31, 1.38, 1.44], [0.232, 0.222, 0.208, 0.196, 0.198, 0.192, 0.135, 0.070]); t = np.interp(z, [0.56, 0.86, 1.02, 1.20, 1.34, 1.44], [0.170, 0.158, 0.146, 0.150, 0.112, 0.070])
        d = (np.sqrt((x / w) ** 2 + ((y - 0.004) / t) ** 2) - 1) * np.minimum(w, t); return np.maximum(d, np.maximum(0.56 - z, z - 1.44))
    c = sdf('coat', lambda P: S.join(0.05, trunk(P), S.egg(P, (0.150, 0, 1.335), (0.085, 0.085, 0.080)), S.egg(P, (-0.150, 0, 1.335), (0.085, 0.085, 0.080))), (-0.30, -0.22, 0.53), (0.30, 0.22, 1.48), coat, res=120, tris=440); quilt(c)
    # her left arm, hanging (the other's dt-wave-arm)
    a = sdf('sleeve', lambda P: S.path(P, [(-0.195, 0.0, 1.335), (-0.252, 0.004, 1.09), (-0.246, -0.040, 0.865)], [0.074, 0.064, 0.054]), (-0.36, -0.14, 0.78), (-0.10, 0.12, 1.44), coat, res=80, tris=150); quilt(a, 0.83, 1.33, 0.07, 0.010)
    torus('cuff', 0.050, 0.014, fur, (-0.246, -0.044, 0.838), (8, 0, 0), lo=(12, 5)); sdf('mitt', lambda P: S.join(0.014, S.egg(P, (-0.246, -0.052, 0.770), (0.036, 0.044, 0.068), (8, 0, 0)), S.rod(P, (-0.236, -0.082, 0.800), (-0.232, -0.108, 0.765), 0.016, 0.014)), (-0.31, -0.15, 0.68), (-0.18, 0.02, 0.86), glove, res=50, tris=90)
    # the hem, the zip with its placket, pockets, toggles
    tube('hem', [(0.226 * math.cos(q), 0.166 * math.sin(q) + 0.004, 0.565) for q in np.linspace(0, 2 * math.pi, 21)[:-1]], 0.014, dark, side=10, lo=3, closed=True, n=1, lon=1)
    f = lambda z: -np.interp(z, [0.56, 0.86, 1.02, 1.20, 1.34, 1.44], [0.170, 0.158, 0.146, 0.150, 0.112, 0.070]) - 0.008
    ribbon('placket', [(0, f(z), z) for z in np.linspace(0.58, 1.36, 9)], 0.046, dark, up=(0, -1, 0), n=2, lon=1, thick=0.006)
    for z in (0.70, 0.84, 0.98, 1.12, 1.25): cyl(f'stud{z}', 0.0105, 0.0105, 0.006, brass, (0, f(z) - 0.012, z), (90, 0, 0), seg=20, lo=6)
    for s in (-1, 1): box(f'pocket{s}', (0.125, 0.016, 0.022), dark, (s * 0.115, -0.146, 0.865), (6, 0, s * 31), r=0.005)
    # legs and wellies, feet a little apart
    for s in (-1, 1):
        sdf(f'leg{s}', lambda P: S.path(P, [(s * 0.088, 0.004, 0.62), (s * 0.090, 0.0, 0.33)], [0.084, 0.066]) + noise(P, 0.05, 3 + s, 2) * 0.005, (s * 0.088 - 0.11, -0.11, 0.24), (s * 0.088 + 0.11, 0.11, 0.70), jean, res=50, tris=70)
        sdf(f'well{s}', lambda P: np.maximum(S.join(0.03, S.path(P, [(s * 0.090, 0.004, 0.36), (s * 0.090, 0.006, 0.09)], [0.074, 0.056]), S.egg(P, (s * 0.096, -0.055, 0.052), (0.052, 0.125, 0.050))), np.maximum(0.014 - P[:, 2], P[:, 2] - 0.352)), (s * 0.09 - 0.10, -0.20, -0.01), (s * 0.09 + 0.10, 0.11, 0.38), well, res=80, tris=170)
        torus(f'rim{s}', 0.073, 0.007, sole, (s * 0.090, 0.004, 0.350), lo=(14, 4)); slab(f'sole{s}', [(s * 0.096 + 0.056 * math.cos(q) * (1.0 if math.sin(q) < 0 else 0.86), -0.052 + 0.132 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 24, endpoint=False)], 0.018, sole, (0, 0, 0.011), (-90, 0, 0), bevel=0.0); box(f'buckle{s}', (0.020, 0.008, 0.026), brass, (s * 0.166, 0.006, 0.312), (0, 0, 90), r=0.003)
    # the head: cheeks, nose and chin; her hair under the hat
    H = (0, -0.012, 1.565)
    sdf('head', lambda P: S.join(0.018, S.egg(P, H, (0.078, 0.092, 0.108)), S.egg(P, (0, -0.040, 1.508), (0.056, 0.058, 0.052)), S.rod(P, (0, 0.01, 1.40), (0, 0.0, 1.50), 0.050, 0.048), S.rod(P, (0, -0.101, 1.578), (0, -0.112, 1.552), 0.0085, 0.0130), S.egg(P, (0.036, -0.074, 1.545), (0.026, 0.024, 0.022)), S.egg(P, (-0.036, -0.074, 1.545), (0.026, 0.024, 0.022))), (-0.11, -0.15, 1.38), (0.11, 0.11, 1.70), skin, res=110, tris=300)
    for s in (-1, 1):
        ball(f'eye{s}', 0.0125, white, (s * 0.031, -0.0935, 1.585), (1.15, 0.62, 0.78), sub=3, lo=1); ball(f'iris{s}', 0.0064, iris, (s * 0.030, -0.1005, 1.585), (1, 0.45, 1), sub=3, lo=0); tube(f'brow{s}', [(s * 0.016, -0.1020, 1.6070), (s * 0.032, -0.1010, 1.6115), (s * 0.049, -0.0900, 1.6060)], [0.0030, 0.0036, 0.0022], brow, side=8, lo=3, lon=1)
        sdf(f'hair{s}', lambda P: S.join(0.012, S.egg(P, (s * 0.076, 0.008, 1.560), (0.024, 0.060, 0.074), (0, s * 6, 0)), S.egg(P, (s * 0.074, -0.022, 1.505), (0.022, 0.040, 0.036))) + np.sin(P[:, 1] * 420 + P[:, 2] * 60) * 0.0012, (s * 0.076 - 0.06, -0.09, 1.44), (s * 0.076 + 0.06, 0.09, 1.66), hair, res=60, tris=80)
    sdf('hairback', lambda P: S.egg(P, (0, 0.050, 1.540), (0.078, 0.052, 0.090)) + np.sin(P[:, 0] * 420) * 0.0012, (-0.10, -0.02, 1.43), (0.10, 0.12, 1.65), hair, res=60, tris=80)
    tube('lips', [(-0.026, -0.0960, 1.5265), (-0.012, -0.1060, 1.5190), (0, -0.1085, 1.5170), (0.012, -0.1060, 1.5190), (0.026, -0.0960, 1.5265)], [0.0024, 0.0052, 0.0060, 0.0052, 0.0024], lip, side=10, lo=3, lon=1); tube('teeth', [(-0.017, -0.1035, 1.5250), (0, -0.1085, 1.5215), (0.017, -0.1035, 1.5250)], 0.0030, white, side=8, lo=3, lon=1)
    # the hat: ribbed, a turned-up band, a bobble
    h = lathe('hat', [(0.095, 1.600), (0.093, 1.630), (0.083, 1.668), (0.060, 1.700), (0.030, 1.718), (0.0001, 1.722)], hatm, seg=120, lo=14); P0, N0 = pts(h), normals(h); q = np.arctan2(P0[:, 1], P0[:, 0]); setpts(h, (P0 + N0 * (np.abs(np.sin(q * 19)) * 0.0042)[:, None]) * (1, 1.10, 1) + (0, 0.0, 0))
    b = lathe('band', [(0.0955, 1.596), (0.1010, 1.594), (0.1050, 1.606), (0.1050, 1.634), (0.1005, 1.646), (0.0930, 1.644)], hatm, seg=160, lo=16); P0, N0 = pts(b), normals(b); q = np.arctan2(P0[:, 1], P0[:, 0]); setpts(b, (P0 + N0 * (np.abs(np.sin(q * 23)) * 0.0050)[:, None]) * (1, 1.10, 1))
    p = ball('bobble', 0.036, fur, (0, 0.006, 1.742), sub=5, lo=1); P0, N0 = pts(p), normals(p); setpts(p, P0 + N0 * (noise(P0, 0.009, 3, 2) * 0.010)[:, None])
    # the scarf, wound round once with an end hanging; the hood's fur lying on her shoulders
    def knit(o, k=0.0040): P0, N0 = pts(o), normals(o); q = np.arctan2(P0[:, 1], P0[:, 0]); setpts(o, P0 + N0 * ((np.abs(np.sin(q * 26 + P0[:, 2] * 90)) - 0.5) * k)[:, None]); return o
    knit(torus('scarf1', 0.082, 0.032, sc, (0, -0.010, 1.432), (6, 0, 0), lo=(16, 7))); knit(torus('scarf2', 0.088, 0.030, sc, (0, -0.014, 1.392), (-5, 4, 0), lo=(16, 7)))
    e = box('end', (0.074, 0.020, 0.250), sc, (0.050, -0.158, 1.258), (-4, -5, 0), r=0.008, lo=2); P0, N0 = pts(e), normals(e); setpts(e, P0 + N0 * ((np.abs(np.sin(P0[:, 2] * 260)) - 0.5) * 0.0035)[:, None])
    for i in range(6): cyl(f'fr{i}', 0.0042, 0.0030, 0.034, sc, (0.0315 + i * 0.0120 - 0.0006 * i, -0.1500, 1.1190 + i * 0.0010), (-4, -5 + i, 0), seg=12, lo=4)
    o = tube('hood', [(0.150 * math.sin(q), 0.010 + 0.118 * -math.cos(q) * -1, 1.395 - 0.020 * math.cos(q)) for q in np.linspace(R(-112), R(112), 13)], [0.018] + [0.032] * 11 + [0.018], fur, side=20, lo=6, lon=1); P0, N0 = pts(o), normals(o); setpts(o, P0 + N0 * (noise(P0, 0.012, 9, 2) * 0.010)[:, None])

@thing('dt-wave-arm', set='both', tex=256, tris=420, view=(20, 5), cage=0.02, ao=0.1, origin=(0, 0, 0), ref='none')
def arm():
    """from her shoulder (0, 0, 0) straight up: a sleeve, a fur cuff and a woolly glove with its fingers spread"""
    coat = mat('coat', COAT, .34); fur = mat('fur', FUR, .06); glove = mat('glove', '#c8102e', .08, bump=None)
    a = sdf('sleeve', lambda P: S.path(P, [(0, 0, -0.02), (0.012, 0, 0.24), (0.0, 0, 0.47)], [0.072, 0.064, 0.054]), (-0.12, -0.12, -0.12), (0.12, 0.12, 0.56), coat, res=90, tris=170); quilt(a, 0.02, 0.48, 0.07, 0.010)
    t = torus('cuff', 0.050, 0.014, fur, (0, 0, 0.500), lo=(12, 5)); P0, N0 = pts(t), normals(t); setpts(t, P0 + N0 * (noise(P0, 0.010, 4, 2) * 0.006)[:, None])
    F = [(-0.036, 0.092, -0.066, 0.158, 0.0118), (-0.013, 0.100, -0.024, 0.182, 0.0128), (0.011, 0.100, 0.018, 0.186, 0.0128), (0.033, 0.092, 0.056, 0.168, 0.0120)]
    g = sdf('glove', lambda P: S.join(0.010, S.egg(P, (0, 0, 0.565), (0.046, 0.026, 0.060)), S.rod(P, (0, 0, 0.49), (0, 0, 0.54), 0.034, 0.036), S.rod(P, (0.032, -0.004, 0.548), (0.082, -0.012, 0.588), 0.0150, 0.0125), *[S.rod(P, (x0, 0, 0.50 + z0), (x1, -0.006, 0.50 + z1), r + 0.001, r) for x0, z0, x1, z1, r in F]), (-0.11, -0.06, 0.46), (0.12, 0.06, 0.72), glove, res=110, tris=230)
    P0, N0 = pts(g), normals(g); setpts(g, P0 + N0 * ((np.abs(np.sin(P0[:, 2] * 330)) - 0.5) * 0.0016)[:, None])

make()
