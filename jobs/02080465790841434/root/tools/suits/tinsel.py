# BOTTLE GREEN AND SILVER: quilted all over in diamonds like a glass bauble, with a fine pattern woven into every one; crimped silver at the neck and the shoulders, as a bauble's cap is; round copper goggles pushed up on his
# forehead (his face is always in full view), a tinsel reel round each wrist, silver boots and gloves
from kit import *
GREEN, DEEP, LEAF, SILVER, PALE, COPPER, GLASS = '#0f4a32', '#092c1f', '#287250', '#c3ccd2', '#e9eff3', '#c87a42', '#5b3a22'
R = np.radians
def lattice(a, w=0.046, h=0.062, k=1.0, u0=0.5, base=GREEN, puff=0.0042, stud=True):      # quilted: diamonds puffed up between two ways of silver stitching, a little silver bead at each crossing, and a finer pattern woven in each
    n = max(2, 2 * round(a.wide / w / 2)); x = (a.U - u0) * n; y = a.T / h; p, q = x + y, x - y; f = lambda t: np.abs((t + 0.5) % 1 - 0.5); dp, dq = f(p * 0.5) * 2, f(q * 0.5) * 2; m = 0.5 * h * w / np.hypot(h, w) * 2; e = np.minimum(dp, dq); d = e * m * 0.5; sh = a.col.shape[:2]
    a.cloth(base, 61, thread=0.0014, shine=0.22); s = 1 - np.maximum(1 - dp, 1 - dq); dome = np.sqrt(np.clip(s * (2 - s), 0, 1)); a.bump(puff * dome * k); a.lit(0.68 + 0.40 * sm(0, 0.55, s)); a.gloss(0.27)
    # (the weave: diamonds in diamonds, a cross-hatch of two greens, a silver thread round the third one in)
    r = 1 - np.minimum(1, np.maximum(1 - dp, 1 - dq)); g = np.sin(r * np.pi * 7); a.paint(LEAF, sm(0.25, 0.6, g) * 0.42 * sm(0.10, 0.18, r)); t = (np.floor(a.S / 0.0016) + np.floor(a.T / 0.0016)) % 2; a.lit(0.95 + 0.10 * t); th = 1 - sm(0.022, 0.036, np.abs(r - 0.47)); a.paint(SILVER, th * 0.8); a.gloss(0.35, th); a.bump(0.0003 * th); c = 1 - sm(0.045, 0.07, np.abs(r - 1.0)); a.paint(SILVER, c * 0.85)
    al = a.T * 1.2; a.stitch(d, al, PALE, 0.0, long=0.0040, gap=0.0018, thick=0.00085, k=k); a.bump(-0.0010 * np.exp(-(d / 0.0016) ** 2) * k)
    if stud: b = np.hypot(dp, dq) * m * 0.5; mm = 1 - sm(0.0025, 0.0031, b); a.lit(0.6, np.exp(-((b - 0.0032) / 0.0012) ** 2) * 0.6); a.paint(PALE, mm); a.gloss(0.85, mm, 1); a.bump(np.sqrt(np.maximum(0, 0.003 ** 2 - np.minimum(b, 0.003) ** 2)) * 0.7)
    return dp, dq
def zig(a, y, c, w, amp, n, off=0.0, u0=0.0, **k):      # a zigzag band round him: y (0 the middle of it), in metres
    z = np.abs(((a.U - u0) * n) % 1 - 0.5) * 2 * amp - amp / 2 + off; d = np.abs(y - z) * np.cos(np.arctan(2 * amp * n / a.wide)); m = 1 - sm(w - 0.0006, w + 0.0006, d); a.paint(c, m); return m, d
def silver(a, seed=3, c=SILVER, g=0.62): a.paint(c); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.02 / a.px, seed) + 0.03 * noise(sh, 1.6, seed + 1)); a.gloss(g, 1.0, 1); return a
def make(B):
    S = Suit(B, 'tinsel'); full = torso(B, np.linspace(0.985, 1.36, 16), nu=72, top=R(np.linspace(5, 66, 15)), off=0.006, cap=0.196, soft=(2.0, 1.5), fit=lambda y, q: 1 - (0.045 + 0.075 * np.abs(np.sin(q)) ** 1.5) * np.exp(-((y - 1.07) / 0.13) ** 2))
    # ---- his body: quilted; a silver yoke over the shoulders with a zigzag edge; his badge
    def db(a):
        lattice(a); Y = a.X[..., 1]; vb = a.vat(1.315); n = 14; z = np.abs((a.U * n) % 1 - 0.5) * 2; edge = 1.436 + 0.026 * z - 0.012 * np.cos((a.U - 0.5) * 4 * np.pi); d = (Y - edge) * 0.8
        for o, w, c, met in ((-0.019, 0.0030, PALE, 1), (-0.030, 0.0015, SILVER, 1)): m = 1 - sm(w - 0.0005, w + 0.0005, np.abs(d - o)); a.lit(0.7, np.exp(-((np.abs(d - o) - w) / 0.0016) ** 2) * 0.6); a.paint(c, m); a.gloss(0.6, m, met); a.bump(0.0009 * m)
        y = sm(-0.0008, 0.0008, d); fl = np.sin(a.U * 2 * np.pi * 84); a.lit(0.55, np.exp(-(d / 0.003) ** 2) * (d < 0) * 0.9); a.paint(SILVER, y); a.hgt *= 1 - y; a.gloss(0.52, y, 1); a.bump((0.0011 * fl + 0.0018) * y); a.lit(1 + 0.16 * fl, y); a.piping([(k / (n * 2), a.V[0, 0] * 0 + a.vat(1.436 + 0.026 * (1 - k % 2) - 0.012 * np.cos((k / (n * 2) - 0.5) * 4 * np.pi), min(0.999, k / (n * 2)))) for k in range(n * 2 + 1)], PALE, 0.0026, shine=0.8, metal=1)
        stamp(a, 'badge_tinsel.png', 0.5, vb, 0.182, raised=0.0024); a.hoop(0.5, vb, 0.0925, PALE, 0.0034, 0.8)
        for u in (0.25, 0.75): a.piping([(u, 0.0), (u, a.vat(1.37, u))], PALE, 0.0022, shine=0.6, metal=1)      # (a silver cord up each side)
    S.add('body', full, (1240, 620), draw=db, out=np.array([0, 1.3, -0.012]))
    # ---- the sleeves
    xs = np.r_[np.linspace(0.150, 0.43, 14), np.linspace(0.445, 0.575, 13), np.linspace(0.59, 0.70, 8)]
    def ds(a):
        lattice(a, w=0.043, h=0.058, u0=0.0); x = np.abs(a.X[..., 0]); creases(a, np.exp(-((x - 0.505) / 0.06) ** 2) + 0.25)
        for x0, amp in ((0.268, 0.026),):      # (a woven band round the top of his arm: silver zigzags, one in another)
            y = x - x0; band = 1 - sm(0.041, 0.042, np.abs(y)); a.paint(DEEP, band); a.hgt *= 1 - 0.8 * band; a.gloss(0.2, band, 0)
            for o, w, c in ((-0.022, 0.0016, SILVER), (-0.011, 0.0034, PALE), (0.0, 0.0016, LEAF), (0.011, 0.0034, PALE), (0.022, 0.0016, SILVER)): m, d = zig(a, y, c, w, amp, 8, o); m = m * band; a.gloss(0.55, m * (c != LEAF), 1); a.bump(0.0008 * m)
            for s in (-1, 1): d = np.abs(y - s * 0.042); a.lit(0.6, np.exp(-(d / 0.004) ** 2) * 0.6); m = 1 - sm(0.0024, 0.003, d); a.paint(PALE, m); a.gloss(0.75, m, 1); a.bump(0.0018 * m)
    for sd in 'LR': S.add('sleeve' + sd, sleeve(B, sd, xs, armr(0.96, 0.008), nu=30, own=0.45, off=0.010, sway=armfolds(0.7)), (520, 760), share=None if sd == 'L' else 'sleeveL', draw=ds)
    # ---- a silver bracer, and the reel on it: a spool of tinsel round his wrist between two silver rims
    bx = np.array([0.600, 0.604, 0.612, 0.64, 0.67, 0.692, 0.700, 0.756, 0.764, 0.768]); br = np.array([0.050, 0.058, 0.0605, 0.0565, 0.0525, 0.0520, 0.0505, 0.0465, 0.0475, 0.041])
    def dbr(a): silver(a, 5, g=0.66); x = np.abs(a.X[..., 0]); fl = np.sin(a.U * 2 * np.pi * 36); m = sm(0.616, 0.620, x) * (1 - sm(0.680, 0.684, x)); a.bump(0.0008 * fl * m); a.lit(1 + 0.13 * fl, m); zm, _ = zig(a, x - 0.65, '#0f4a32', 0.0052, 0.030, 7); zm = zm * m; a.paint('#0f4a32', zm); a.gloss(0.55, zm, 0); [a.lit(0.6, np.exp(-((x - k) / 0.002) ** 2)) for k in (0.618, 0.682)]
    ax, c, _ = armaxis(B, 'L'); p0, p1 = np.array([0.70, *[np.interp(0.70, ax, c[:, i]) for i in (0, 1)]]), np.array([0.76, *[np.interp(0.76, ax, c[:, i]) for i in (0, 1)]]); D = unit(p1 - p0); mid = (p0 + p1) / 2
    rim = lambda o, s: np.array([[o, 0.043], [o - 0.0024 * s, 0.050], [o - 0.0026 * s, 0.066], [o - 0.0016 * s, 0.0690], [o + 0.0008 * s, 0.0695], [o + 0.0026 * s, 0.0680], [o + 0.0030 * s, 0.060], [o + 0.0032 * s, 0.050]])
    def reel(at, axis, a0, k=1.0, name='', w=None, side=1, first=False, nu=48):
        pf = [rim(-0.0215, 1), rim(0.0215, -1)[::1]]; rng = np.random.default_rng(4); out = []
        tp = np.array([[-0.0185, 0.050], [-0.0165, 0.0605], [-0.0125, 0.0655], [-0.0085, 0.0615], [-0.004, 0.0665], [0.0, 0.0625], [0.004, 0.0665], [0.0085, 0.0615], [0.0125, 0.0655], [0.0165, 0.0605], [0.0185, 0.050]]); jag = rng.uniform(-0.0050, 0.0062, (len(tp), nu)); jag = np.c_[jag, jag[:, :1]] * (tp[:, 1:] > 0.055)
        T = lathe(at, axis, np.c_[tp[:, 0], np.ones(len(tp))], nu, a=a0); c0 = np.asarray(at) + unit(np.asarray(axis, float)) * tp[:, :1]; T = c0[:, None] + (T - c0[:, None]) * ((tp[:, 1:] + jag) * k)[..., None]; e = np.zeros(T.shape[:2] + (4,)); e[..., 0] = -side
        for i, q in enumerate(pf): q = q * [1, k]; P = lathe(at, axis, q, 32, a=a0); er = np.zeros(P.shape[:2] + (4,)); er[..., 0] = -side; S.add(name + 'rim%d' % i, P, (300, 60), share=None if first and i == 0 else 'Lrim0', draw=dr, w=w, extra=er, out=np.asarray(at) + unit(np.asarray(axis, float)) * (0.0215 * (2 * i - 1)))
        S.add(name + 'wound', T, (620, 100), share=None if first else 'Lwound', draw=dt, w=w, extra=e, out=np.asarray(at))
    def dr(a): silver(a, 8, PALE, 0.8); u8 = np.abs((a.U * 8) % 1 - 0.5); h = (1 - sm(0.13, 0.16, np.hypot((u8 - 0.0) * 1.0, (a.V - 0.33) * 1.6))); a.paint('#123f2c', h); a.gloss(0.3, h, 0); a.lit(0.6, np.exp(-((a.V - 0.62) / 0.03) ** 2))
    def dt(a):      # (tinsel: thousands of flat bright strands, every way)
        sh = a.col.shape[:2]; a.paint('#1d6b49'); a.gloss(0.78, 1, 1); rng = np.random.default_rng(6)
        for k, (c, n) in enumerate((('#0f4a32', 700), ('#2f9a6c', 1100), (SILVER, 1700), ('#ffffff', 1300), ('#a9f2cf', 400))):
            L = np.zeros(sh); y, x = rng.uniform(0, sh[0], n), rng.uniform(0, sh[1], n); an = rng.normal(np.pi / 2, 0.75, n); ln = rng.uniform(16, 60, n) * sh[1] / 620
            for t in np.linspace(0, 1, 26): yy, xx = (y + np.sin(an) * ln * t).astype(int), (x + np.cos(an) * ln * t).astype(int) % sh[1]; ok = (yy >= 0) & (yy < sh[0]); L[yy[ok], xx[ok]] = 1
            L = np.clip(ndi.gaussian_filter(L, 0.55, mode=('nearest', 'wrap')) * 1.5, 0, 1); a.paint(c, L); a.bump(0.0012 * L); a.glow = np.maximum(a.glow, 0.9 * L * (k >= 2))
        a.lit(1.0 + 0.16 * noise(sh, 6, 3))
    for sd in 'LR':
        sg = 1 if sd == 'L' else -1; m = np.array([sg, 1, 1]); S.add('bracer' + sd, sleeve(B, sd, bx, lambda x: float(np.interp(x, bx, br)), nu=30), (420, 200), share=None if sd == 'L' else 'bracerL', draw=dbr)
        reel(mid * m, D * m, np.array([0, 1., 0]), name=sd, w=B.bone('lArm' + sd), side=1 if sd == 'L' else 2, first=sd == 'L')
    # ---- the collar: a crimped silver band stood up round his neck, as a bauble's cap is, with a green cord round the foot of it
    q = np.arange(73) / 72 * 2 * np.pi; rows = [(1.538, 0.124), (1.546, 0.116), (1.556, 0.110), (1.590, 0.1015), (1.614, 0.1025), (1.625, 0.1070), (1.628, 0.1045), (1.620, 0.0985), (1.585, 0.095)]; C = []
    for i, (y, r) in enumerate(rows): rr = r + 0.0036 * np.cos(q * 18) * sm(1.55, 1.575, y); dip = 0.030 * (0.5 + 0.5 * np.cos(q)) + 0.012 * np.cos(2 * q) * 0; C.append(np.stack([np.sin(q) * rr * 0.93, y - dip * sm(1.53, 1.60, y) - 0.022 * (0.5 + 0.5 * np.cos(q)) * (1 - sm(1.53, 1.60, y)), np.cos(q) * rr + 0.018], -1))
    def dc(a): silver(a, 9, SILVER, 0.7); fl = np.cos(a.U * 2 * np.pi * 18); a.lit(0.88 + 0.16 * fl); a.piping([(0, 0.13), (1, 0.13)], '#1c7a50', 0.0034, shine=0.5); a.lit(0.55, np.exp(-((a.V - 0.06) / 0.03) ** 2))
    S.add('collar', np.array(C), (900, 130), draw=dc, w=lambda p, w: neckish(B, p, w), out=np.array([[[0, 1.6, 0.018]]]))
    # ---- his legs: quilted, a silver zigzag down the outside
    def dl(a):
        lattice(a, w=0.046, h=0.062, u0=0.5); y = a.X[..., 1]; creases(a, np.exp(-((y - 0.545) / 0.05) ** 2) + 0.7 * np.exp(-((y - 0.80) / 0.05) ** 2) * (1 - sm(0.15, 0.45, np.minimum(a.U, 1 - a.U) * 2))); x = (a.U - 0.5) * a.wide; band = 1 - sm(0.0265, 0.0275, np.abs(x)); a.paint(DEEP, band); a.hgt *= 1 - 0.8 * band; a.gloss(0.2, band, 0); z = (np.abs((a.T / 0.036) % 1 - 0.5) * 2 - 0.5) * 0.026
        for o, w, c in ((-0.0085, 0.0022, SILVER), (0.0, 0.0032, PALE), (0.0085, 0.0022, SILVER)): d = np.abs(x - z - o) * 0.57; m = (1 - sm(w * 0.55, w * 0.55 + 0.0008, d)) * band; a.paint(c, m); a.gloss(0.6, m, 1); a.bump(0.0008 * m)
        for s in (-1, 1): d = np.abs(x - s * 0.0275); a.lit(0.6, np.exp(-(d / 0.003) ** 2) * 0.6); m = 1 - sm(0.0018, 0.0024, d); a.paint(PALE, m); a.gloss(0.7, m, 1); a.bump(0.0014 * m)
    tights(S, B, dl)
    # ---- the belt: dark green leather, silver edges, a round silver buckle with a loop on top: a bauble's cap again
    def dbt(a):
        a.leather(DEEP, 15, shine=0.45); 
        for v in (0.16, 0.84): a.piping([(0, v), (1, v)], PALE, 0.0028, shine=0.8, metal=1)
        z = np.abs((a.U * 48) % 1 - 0.5) * 2; d = np.abs((a.V - 0.5) * a.long - (z - 0.5) * 0.017); m = 1 - sm(0.0012, 0.002, d); a.paint(SILVER, m); a.gloss(0.7, m, 1); a.bump(0.0009 * m)
    fz = beltband(S, B, dbt, hw=lambda q: 0.030 + 0 * q, hull=lambda q: ringhull(full, 1.02, q) + 0.002, off=0.003); pr = np.array([[-0.004, 0.0395], [0.004, 0.0390], [0.0075, 0.0365], [0.0085, 0.033], [0.0070, 0.0295], [0.0085, 0.026], [0.0135, 0.018], [0.0155, 0.009], [0.0160, 0.0]]); bk = lathe([0, 1.002, fz], [0, 0, 1], pr, 40, a=[1, 0, 0])
    def dbk(a): silver(a, 12, PALE, 0.82); fl = np.sin(a.U * 2 * np.pi * 40); X, Y = a.X[..., 0], a.X[..., 1] - 1.002; r = np.hypot(X, Y); m = sm(0.027, 0.0285, r) * (1 - sm(0.0355, 0.0365, r)); a.bump(0.0008 * fl * m); a.lit(1 + 0.18 * fl, m); k = 1 - sm(0.0255, 0.0262, r); a.paint('#17674a', k); a.gloss(0.95, k, 0); z = (np.abs((X / 0.0170) % 1 - 0.5) * 2 - 0.5) * 0.013; w = (1 - sm(0.0022, 0.0028, np.abs(Y - z) * 0.55)) * k; a.paint(PALE, w); a.lit(0.6, np.exp(-((r - 0.0265) / 0.0015) ** 2))
    S.add('buckle', bk, (300, 90), draw=dbk, w=waistw(B), out=np.array([0, 1.002, fz - 0.05])); ring = tube(np.stack([0.0095 * np.sin(np.arange(14) / 14 * 2 * np.pi), 1.002 + 0.0475 + 0.0095 * np.cos(np.arange(14) / 14 * 2 * np.pi), np.full(14, fz + 0.002)], -1), 0.0024, 8, up=[0, 0, 1.], close=True); S.add('loop', ring, (40, 60), draw=lambda a: silver(a, 13, PALE, 0.8), w=waistw(B), out=None)
    # ---- the boots: silver leather, a green zigzag round the top, green soles
    def dbo(a):
        silver(a, 25, '#b4bec5', 0.36); a.gloss(0.36, 1.0, 1); creases(a, sm(0.24, 0.12, a.X[..., 1]) * sm(0.02, 0.05, a.X[..., 1]), 0.6, stretch=(12, 7)); Y, u, k = a.X[..., 1], a.U, a.V; vt = a.vat(0.345, 0.5, lo=0, hi=0.4); y = (a.V - vt) * a.long; band = 1 - sm(0.023, 0.024, np.abs(y)); a.paint(DEEP, band); a.gloss(0.35, band, 0)
        for o, c in ((-0.007, SILVER), (0.007, PALE)): m, _ = zig(a, y, c, 0.0026, 0.020, 8, o); m = m * band; a.gloss(0.7, m, 1); a.bump(0.0008 * m)
        for s in (-1, 1): d = np.abs(y - s * 0.024); m = 1 - sm(0.0022, 0.0028, d); a.paint(PALE, m); a.gloss(0.8, m, 1); a.bump(0.0016 * m)
        f = (u - 0.5) * a.wide      # (straps over the front, each with a round silver button; ribs over the toe)
        for yy in (0.255, 0.205): v = a.vat(yy, 0.5, lo=0, hi=0.5); w = (a.V - v) * a.long + 0.10 * np.abs(f); d = np.abs(w); m = 1 - sm(0.0095, 0.0103, d); a.lit(0.55, np.exp(-((d - 0.0105) / 0.002) ** 2) * 0.8); a.paint('#17603f', m); a.gloss(0.45, m, 0); a.bump(0.0018 * m); a.stitch(np.abs(d - 0.0066), a.S, PALE, 0.0, k=1.0); a.rivet(0.5 + 0.035 / a.wide, v - 0.0035 / a.long, 0.0062, PALE)
        sole = sm(0.0235, 0.0215, Y); a.paint('#0c3022', sole); a.gloss(0.2, sole, 0); a.lit(0.6, np.exp(-((Y - 0.0235) / 0.002) ** 2) * 0.8); toe = sm(a.vat(0.10, 0.5, lo=0.3, hi=1) + 0.13, a.vat(0.10, 0.5, lo=0.3, hi=1) + 0.135, k) * (~(Y < 0.0235)); a.lit(0.6, np.exp(-((toe - 0.5) / 0.3) ** 2) * (toe > 0.02) * (toe < 0.98) * 0.5); a.paint('#17603f', toe); a.gloss(0.5, toe, 0)
    for sd in 'LR': b = boot(B, sd, top=0.375, rows=40, nu=32, off=0.007, leg=lambda y: 0.007 + 0.006 * sm(0.33, 0.375, y)); b = hem(b, 0.007, 1, end=False); S.add('boot' + sd, b, (480, 860), share=None if sd == 'L' else 'bootL', draw=dbo, out=ndi.gaussian_filter1d(b.mean(1), 2, axis=0)[:, None])
    # ---- the gloves: silver, green in the palms and the fingertips
    def dg(a, back):
        a.leather('#14573b', 35, grain=0.3, shine=0.34, crease=0.5, worn=0.2)
        if back: u, v = (0.803 - a.X[0, 0, 0]) / (a.X[0, -1, 0] - a.X[0, 0, 0]), 0.52; w, l = a.here(u, v); r = np.abs((a.U - u) * w) / 0.036 + np.abs((a.V - v) * l) / 0.026; m = 1 - sm(0.985, 1.0, r); a.paint(SILVER, m); a.gloss(0.45, m, 1); z = (np.abs(((a.V - v) * l / 0.013) % 1 - 0.5) * 2 - 0.5) * 0.012; q = (1 - sm(0.0018, 0.0026, np.abs((a.U - u) * w - z) * 0.5)) * m * (r < 0.9); a.paint(GREEN, q); a.gloss(0.3, q, 0)
    gloves(S, B, dg); goggles(S, B); fp(S, B, rim, dr, dt, dbr); return S
def neckish(B, p, w): return np.broadcast_to(B.bone('chest') * 0.72 + B.bone('neck1', 'neck2') * 0.28, w.shape)
def goggles(S, B):      # up on his forehead, above his eyebrows: two round copper cups with dark glass, a bridge, a strap round behind over his hair
    H = B.bone('head'); hd = B.P[(B.P[:, 1] > 1.70)]; O = np.array([0, 1.795, float((hd[:, 2].max() + hd[:, 2].min()) / 2)]); tr = BVHTree.FromPolygons(B.P.tolist(), B.headF.tolist()); tilt = np.radians(14)
    def hit(p, d): d = unit(np.asarray(d, float)); h = tr.ray_cast(Vector(np.asarray(p) + d * 0.35), Vector(-d), 0.35); return 0.35 - h[3] if h[0] is not None else 0.0
    q = np.arange(65) / 64 * 2 * np.pi; pl = lambda a, up=0.0: O + np.array([0, up, 0]) + 0 * a; di = np.stack([np.sin(q), np.cos(q) * np.sin(tilt), np.cos(q) * np.cos(tilt)], -1); rr = np.array([max(hit(O + [0, k, 0], d) for k in (-0.008, 0, 0.008)) for d in di]); rr = ndi.gaussian_filter1d(ndi.maximum_filter1d(rr, 5, mode='wrap'), 2.2, mode='wrap'); rr[-1] = rr[0]; base = O + di * rr[:, None]; upv = unit(np.cross(di, np.cross([0, 1., 0], di))); st = []
    for t, o in ((-1, -0.004), (-1, 0.001), (-0.8, 0.0024), (0, 0.0028), (0.8, 0.0024), (1, 0.001), (1, -0.004)): st.append(base + upv * (0.0105 * t) + di * o)
    S.add('strap', np.array(st[::-1]), (900, 34), draw=lambda a: (a.leather(GLASS, 91, shine=0.35), a.stitch(np.abs(np.abs((a.V - 0.5) * a.long) - 0.0065), a.S, '#e3c493', 0.0, thick=0.0006)), w=H, ao=0.6)
    for i, s in enumerate((1, -1)):
        a = 0.36 * s; d = np.array([np.sin(a), np.cos(a) * np.sin(tilt), np.cos(a) * np.cos(tilt)]); r = float(np.interp(a % (2 * np.pi), q, rr)); d2 = unit(d + [0.0, 0.10, 0.10]); at = O + d * (r + 0.001); pr = np.array([[-0.006, 0.0285], [0.004, 0.0290], [0.012, 0.0275], [0.014, 0.0300], [0.020, 0.0305], [0.0225, 0.0290], [0.0225, 0.0255], [0.0195, 0.0243], [0.0205, 0.0235], [0.0222, 0.0150], [0.0230, 0.0]])
        def dg(a): k = a.V; a.brass(COPPER, 1.0, 0.72); fl = np.sin(a.U * 2 * np.pi * 34); c = a.pv0; m = (k < c[2]) * 1.0; a.bump(0.0006 * fl * m); a.lit(1 + 0.12 * fl, m); g = sm(c[7], c[7] + 0.004, k); a.paint('#20362f', g); a.gloss(0.98, g, 0); a.paint('#5e9b86', g * 0.5 * np.exp(-(((a.U - 0.62) / 0.13) ** 2 + ((k - 0.80) / 0.08) ** 2))); a.lit(0.45, np.exp(-((k - c[7]) / 0.012) ** 2)); a.lit(0.6, np.exp(-((k - c[3]) / 0.012) ** 2) * 0.7)
        P = lathe(at, d2, pr, 32); Lr = np.linalg.norm(np.diff(P, axis=0), axis=-1).mean(1); c = np.r_[0, np.cumsum(Lr)] / Lr.sum(); f = (lambda a, c=c, dg=dg: (setattr(a, 'pv0', c), dg(a))); S.add('goggle%d' % i, P, (260, 110), share=None if i == 0 else 'goggle0', draw=f, w=H, out=at - d2 * 0.02)
    a = np.linspace(-0.17, 0.17, 9); br = np.array([O + np.array([np.sin(x), np.cos(x) * np.sin(tilt), np.cos(x) * np.cos(tilt)]) * (np.interp(x % (2 * np.pi), q, rr) + 0.010) for x in a]); S.add('bridge', tube(br, 0.0036, 10), (60, 40), draw=lambda a: a.brass(COPPER, 1.0, 0.75), w=H, out=br[:, None])
def fp(S, B, rim, dr, dt, dbr):
    a = HandArt(820); a.leather('#14573b', 55, grain=0.25, shine=0.34, crease=0.5, worn=0.2); back = seams(a, dart=False, thread='#f4f8fa'); J = a.J; wr = J['wrist']; f0 = a.fid
    pal = (1 - back) * ((a.along > 0.012) | (f0 >= 0)); pal = ndi.gaussian_filter(pal.astype(float), 1.0); a.paint('#17603f', pal); a.gloss(0.28, pal, 0); g = np.sin(a.X[..., 2] / 0.0042 * np.pi * 2 + 2 * np.abs((a.X[..., 1] / 0.012) % 1 - 0.5) * 6); a.bump(0.0005 * g * pal); a.lit(1 + 0.10 * g, pal)      # (a grip in the palm, for climbing: little zigzag ribs)
    # (on the back: a quilted green diamond with a silver zigzag through it)
    k = J['middle-finger-phalanx-proximal']; c0 = mix(k, wr, 0.48); d0 = unit(k - wr); e0 = np.array([0, 1., 0]); e0 = unit(e0 - d0 * (e0 @ d0)); X, Y = (a.X - c0) @ e0, (a.X - c0) @ d0; r = np.abs(X) / 0.026 + np.abs(Y) / 0.036; m = (1 - sm(0.985, 1.0, r)) * back; a.lit(0.6, np.exp(-((r - 1.02) / 0.05) ** 2) * back * 0.8); a.paint('#c3ccd2', m); a.gloss(0.45, m, 1); a.bump(0.0022 * np.sqrt(np.clip(1 - r, 0, 1)) * back); z = (np.abs((X / 0.013) % 1 - 0.5) * 2 - 0.5) * 0.012
    for o, w in ((-0.009, 0.0010), (0.0, 0.0018), (0.009, 0.0010)): q = (1 - sm(w * 0.8, w * 1.3, np.abs(Y - z - o) * 0.5)) * m * (r < 0.9); a.paint('#0f4a32', q); a.gloss(0.35, q, 0)
    zf = (np.abs((a.across / 0.0085) % 1 - 0.5) * 2 - 0.5) * 0.0055; fm = (a.fid > 0) * a.isback
    for t0 in (0.018, 0.028): q = (1 - sm(0.0009, 0.0015, np.abs(a.ft - t0 - (np.abs((a.fa * 1.3) % 1 - 0.5) * 2 - 0.5) * 0.0055) * 0.75)) * fm; a.paint(PALE, q); a.gloss(0.7, q, 1); a.bump(0.0005 * q)      # (two little silver zigzags round each finger)
    q = np.exp(-((r - 0.97) / 0.03) ** 2) * back; a.paint(PALE, q); a.gloss(0.7, sm(0.4, 0.6, q), 1); y = a.along; m = 1 - sm(0.010, 0.011, y); a.paint(PALE, m); a.gloss(0.6, m, 1); a.lit(0.6, np.exp(-((y - 0.011) / 0.0016) ** 2) * 0.8)
    S.extra['hand'] = a; S.meta['hand'] = {'off': 0.0016}; al = [-0.010, -0.004, 0.000, 0.006, 0.030, 0.056, 0.062, 0.090, 0.118, 0.124, 0.128]; rr = [0.030, 0.034, 0.0375, 0.0385, 0.0385, 0.0400, 0.0435, 0.0455, 0.0500, 0.0500, 0.044]; nu = 32
    J2 = J; wr = J['wrist']; d = unit(wr - J['middle-finger-phalanx-proximal']); at = wr + d * 0.031; up = unit(np.array([-1., 0, 0]) - d * (np.array([-1., 0, 0]) @ d)); L = [('fbracer', fpring(J, al, rr)[::-1], (420, 200), 'bracerL')]
    def wear(P): c = np.asarray(at); return P
    def spool(prof): ax = d; b = np.cross(ax, up); q = np.arange(prof[1] + 1) / prof[1] * 2 * np.pi; pf = prof[0]; return at + ax * pf[:, None, 0:1] + (up * np.cos(q)[None, :, None] * 0.93 + b * np.sin(q)[None, :, None]) * pf[:, None, 1:2]
    k = 0.80
    for i, o in enumerate((-0.0215, 0.0215)): P = spool((rim(o, 1 if i == 0 else -1) * [1, k], 40)); e = np.zeros(P.shape[:2] + (4,)); e[..., 0] = -1; L.append(('frim%d' % i, P, (300, 60), 'Lrim0', e, at + d * o))
    rng = np.random.default_rng(4); tp = np.array([[-0.0185, 0.050], [-0.0165, 0.0605], [-0.0125, 0.0655], [-0.0085, 0.0615], [-0.004, 0.0665], [0.0, 0.0625], [0.004, 0.0665], [0.0085, 0.0615], [0.0125, 0.0655], [0.0165, 0.0605], [0.0185, 0.050]]); P = spool((np.c_[tp[:, 0], np.ones(len(tp))], 64)); c = at + d * tp[:, :1]; jag = rng.uniform(-0.0050, 0.0062, (len(tp), 64)); jag = np.c_[jag, jag[:, :1]] * (tp[:, 1:] > 0.055); P = c[:, None] + (P - c[:, None]) * ((tp[:, 1:] + jag) * k)[..., None]; e = np.zeros(P.shape[:2] + (4,)); e[..., 0] = -1; L.append(('fwound', P, (620, 100), 'Lwound', e, at))
    al2 = np.r_[0.112, 0.120, 0.130, np.linspace(0.142, 0.285, 18)]; L.append(('farm', fpring(J, al2, np.interp(al2, [0.112, 0.13, 0.2, 0.285], [0.041, 0.0455, 0.052, 0.058]), wob=folds(0.7)), (520, 760), lambda a: (lattice(a, w=0.040, h=0.054, u0=0.0), creases(a, 0.35, stretch=(14, 4)))[0])); L[-1] = (L[-1][0], L[-1][1], (480, 330), L[-1][3]); S.sleeve(L)
    ax, c, _ = armaxis(B, 'L'); p0, p1 = np.array([0.70, *[np.interp(0.70, ax, c[:, i]) for i in (0, 1)]]), np.array([0.76, *[np.interp(0.76, ax, c[:, i]) for i in (0, 1)]]); z = lambda v: [float(v[0]), float(v[2]), float(-v[1])]; S.meta['reel'] = {'p': ((p0 + p1) / 2).tolist(), 'd': unit(p1 - p0).tolist(), 'hp': z(at), 'hd': z(-d)}
