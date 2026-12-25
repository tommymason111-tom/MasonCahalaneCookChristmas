# SLATE GREY AND SILVER: a climber's suit, made up all over of small raised panels with a finer pattern woven into every one; a smooth silver-grey yoke and collar; round steel goggles pushed up in his hair (his face is always in full
# view); a reel of strong grey cord round each wrist; and gloves to climb in: deep red, dark steel panels over the knuckles, a few fine dark ridges by the joints, small raised dots in the palm
# and on the fingertips to grip with, and a coil of cord on the back. (Nothing pale on them, and nothing evenly striped: that was a stick of rock from an arm's length away)
from kit import *
SLATE, DEEP, LEAF, SILVER, PALE, STEEL, STRAP, RED, OX, GRIP, CORD = '#414c57', '#20272e', '#64717d', '#c3ccd2', '#e9eff3', '#bcc6ce', '#2b333b', '#a81823', '#86131d', '#6a7681', '#8b96a0'
R = np.radians
def lattice(a, w=0.031, h=0.040, k=1.0, u0=0.5, base=SLATE, puff=0.0024):      # small raised panels, a dark join between them, and a finer pattern woven into each
    n = max(2, 2 * round(a.wide / w / 2)); x = (a.U - u0) * n; y = a.T / h; p, q = x + y, x - y; f = lambda t: np.abs((t + 0.5) % 1 - 0.5); dp, dq = f(p * 0.5) * 2, f(q * 0.5) * 2; m = 0.5 * h * w / np.hypot(h, w) * 2; e = np.minimum(dp, dq); d = e * m * 0.5; sh = a.col.shape[:2]
    a.cloth(base, 61, thread=0.0014, shine=0.22); s = 1 - np.maximum(1 - dp, 1 - dq); dome = np.sqrt(np.clip(s * (2 - s), 0, 1)); a.bump(puff * dome * k); a.lit(0.68 + 0.40 * sm(0, 0.55, s)); a.gloss(0.27)
    # (the weave: one shape inside another, a cross-hatch of two greys, a silver thread round the third one in)
    r = 1 - np.minimum(1, np.maximum(1 - dp, 1 - dq)); g = np.sin(r * np.pi * 7); a.paint(LEAF, sm(0.25, 0.6, g) * 0.40 * sm(0.10, 0.18, r)); t = (np.floor(a.S / 0.0016) + np.floor(a.T / 0.0016)) % 2; a.lit(0.95 + 0.10 * t); th = 1 - sm(0.026, 0.046, np.abs(r - 0.47)); a.paint(SILVER, th * 0.62); a.gloss(0.35, th); a.bump(0.0003 * th); c = 1 - sm(0.06, 0.09, np.abs(r - 1.0)); a.paint(SILVER, c * 0.6)
    m = 1 - sm(0.0005, 0.0011, d); a.paint(DEEP, m); a.gloss(0.12, m); a.bump(-0.0009 * np.exp(-(d / 0.0011) ** 2) * k); e2 = np.exp(-((d - 0.0021) / 0.0006) ** 2); a.lit(1 + 0.28 * e2); a.bump(0.0004 * e2 * k)
    return dp, dq
def silver(a, seed=3, c=SILVER, g=0.62): a.paint(c); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.02 / a.px, seed) + 0.03 * noise(sh, 1.6, seed + 1)); a.gloss(g, 1.0, 1); return a
WOUND = np.array([[-0.0185, 0.050]] + [[-0.0148 + 0.0074 * i + o, r] for i in range(5) for o, r in ((-0.0036, 0.0592), (-0.0016, 0.0640), (0.0016, 0.0640))] + [[0.0185, 0.0592], [0.0186, 0.050]])
def make(B):
    S = Suit(B, 'tinsel'); full = torso(B, np.linspace(0.985, 1.36, 16), nu=72, top=R(np.linspace(5, 66, 15)), off=0.006, cap=0.196, soft=(2.0, 1.5), fit=lambda y, q: 1 - (0.045 + 0.075 * np.abs(np.sin(q)) ** 1.5) * np.exp(-((y - 1.07) / 0.13) ** 2))
    # ---- his body: panels; a smooth grey yoke over the shoulders, fine lines cut in it; his badge
    def db(a):
        lattice(a); Y = a.X[..., 1]; vb = a.vat(1.315); cv = lambda u: 1.446 - 0.014 * np.cos((u - 0.5) * 4 * np.pi); d = Y - cv(a.U)
        for o, w, c in ((-0.016, 0.0034, PALE), (-0.026, 0.0016, SILVER)): m = 1 - sm(w - 0.0005, w + 0.0005, np.abs(d - o)); a.lit(0.7, np.exp(-((np.abs(d - o) - w) / 0.0016) ** 2) * 0.6); a.paint(c, m); a.gloss(0.6, m, 1); a.bump(0.0009 * m)
        y = sm(-0.0008, 0.0008, d); q = np.abs((d / 0.0135) % 1 - 0.5) * 2; gr = 1 - sm(0.10, 0.22, 1 - q); a.lit(0.55, np.exp(-(d / 0.003) ** 2) * (d < 0) * 0.9); a.paint('#8d98a2', y); a.hgt *= 1 - y; a.gloss(0.40, y, 1); a.bump((0.0018 - 0.0007 * gr) * y); a.lit(1 - 0.30 * gr, y); a.piping([(k / 28, a.vat(cv(k / 28), min(0.999, k / 28))) for k in range(29)], PALE, 0.0026, shine=0.8, metal=1)
        stamp(a, 'badge_tinsel.png', 0.5, vb, 0.182, raised=0.0024); a.hoop(0.5, vb, 0.0925, PALE, 0.0034, 0.8)
        for u in (0.25, 0.75): a.piping([(u, 0.0), (u, a.vat(1.37, u))], PALE, 0.0022, shine=0.6, metal=1)      # (a silver cord up each side)
    S.add('body', full, (1240, 620), draw=db, out=np.array([0, 1.3, -0.012]))
    # ---- the sleeves
    xs = np.r_[np.linspace(0.150, 0.43, 14), np.linspace(0.445, 0.575, 13), np.linspace(0.59, 0.70, 8)]
    def ds(a):
        lattice(a, w=0.029, h=0.038, u0=0.0); x = np.abs(a.X[..., 0]); creases(a, np.exp(-((x - 0.505) / 0.06) ** 2) + 0.25)
        y = x - 0.268; band = 1 - sm(0.034, 0.035, np.abs(y)); a.paint(DEEP, band); a.hgt *= 1 - 0.8 * band; a.gloss(0.2, band, 0)      # (a band round the top of his arm: dark, finely ribbed, two thin steel lines in it)
        rib = np.sin(y / 0.0034 * 2 * np.pi); a.lit(1 + 0.10 * rib, band); a.bump(0.0003 * rib * band)
        for o in (-0.0118, 0.0070): m = 1 - sm(0.0009, 0.0014, np.abs(y - o)); a.paint(CORD, m); a.gloss(0.5, m, 1); a.bump(0.0006 * m)
        for s in (-1, 1): d = np.abs(y - s * 0.035); a.lit(0.6, np.exp(-(d / 0.004) ** 2) * 0.6); m = 1 - sm(0.0016, 0.0022, d); a.paint(CORD, m); a.gloss(0.6, m, 1); a.bump(0.0014 * m)
    for sd in 'LR': S.add('sleeve' + sd, sleeve(B, sd, xs, armr(0.96, 0.008), nu=30, own=0.45, off=0.010, sway=armfolds(0.7)), (520, 760), share=None if sd == 'L' else 'sleeveL', draw=ds)
    # ---- a steel bracer, and the reel on it: a spool of strong grey cord round his wrist between two steel rims
    bx = np.array([0.600, 0.604, 0.612, 0.64, 0.67, 0.692, 0.700, 0.756, 0.764, 0.768]); br = np.array([0.050, 0.058, 0.0605, 0.0565, 0.0525, 0.0520, 0.0505, 0.0465, 0.0475, 0.041])
    def dbr(a): a.paint('#8a959e'); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.02 / a.px, 5)); a.gloss(0.55, 1.0, 1); x = np.abs(a.X[..., 0]); m = sm(0.622, 0.624, x) * (1 - sm(0.676, 0.678, x)); a.paint(SLATE, m); a.gloss(0.35, m, 0); a.bump(-0.0010 * m); t = np.abs((a.U * 9) % 1 - 0.5); b = (1 - sm(0.30, 0.32, t)) * (1 - sm(0.0165, 0.0175, np.abs(x - 0.650))); a.paint(CORD, b); a.gloss(0.5, b, 1); a.bump(0.0022 * b); a.lit(0.6, np.exp(-((np.abs(x - 0.65) - 0.0185) / 0.0015) ** 2) * m * 0.6); [a.lit(0.6, np.exp(-((x - k) / 0.002) ** 2)) for k in (0.618, 0.682)]
    ax, c, _ = armaxis(B, 'L'); p0, p1 = np.array([0.70, *[np.interp(0.70, ax, c[:, i]) for i in (0, 1)]]), np.array([0.76, *[np.interp(0.76, ax, c[:, i]) for i in (0, 1)]]); D = unit(p1 - p0); mid = (p0 + p1) / 2
    rim = lambda o, s: np.array([[o, 0.043], [o - 0.0024 * s, 0.050], [o - 0.0026 * s, 0.066], [o - 0.0016 * s, 0.0690], [o + 0.0008 * s, 0.0695], [o + 0.0026 * s, 0.0680], [o + 0.0030 * s, 0.060], [o + 0.0032 * s, 0.050]])
    def reel(at, axis, a0, k=1.0, name='', w=None, side=1, first=False, nu=48):
        pf = [rim(-0.0215, 1), rim(0.0215, -1)[::1]]
        tp = WOUND; jag = np.zeros((len(tp), nu + 1))
        T = lathe(at, axis, np.c_[tp[:, 0], np.ones(len(tp))], nu, a=a0); c0 = np.asarray(at) + unit(np.asarray(axis, float)) * tp[:, :1]; T = c0[:, None] + (T - c0[:, None]) * ((tp[:, 1:] + jag) * k)[..., None]; e = np.zeros(T.shape[:2] + (4,)); e[..., 0] = -side
        for i, q in enumerate(pf): q = q * [1, k]; P = lathe(at, axis, q, 32, a=a0); er = np.zeros(P.shape[:2] + (4,)); er[..., 0] = -side; S.add(name + 'rim%d' % i, P, (300, 60), share=None if first and i == 0 else 'Lrim0', draw=dr, w=w, extra=er, out=np.asarray(at) + unit(np.asarray(axis, float)) * (0.0215 * (2 * i - 1)))
        S.add(name + 'wound', T, (620, 100), share=None if first else 'Lwound', draw=dt, w=w, extra=e, out=np.asarray(at))
    def dr(a): silver(a, 8, '#a3adb5', 0.7); u8 = np.abs((a.U * 8) % 1 - 0.5); h = (1 - sm(0.13, 0.16, np.hypot((u8 - 0.0) * 1.0, (a.V - 0.33) * 1.6))); a.paint('#1b2127', h); a.gloss(0.3, h, 0); a.lit(0.6, np.exp(-((a.V - 0.62) / 0.03) ** 2))
    def dt(a, at=mid, ax=D):      # (cord, wound on side by side: five turns of it, each one's twist showing)
        p = (((a.X - at) @ unit(ax)) + 0.0185) / 0.0074; f = np.abs(p % 1 - 0.5) * 2; h = np.sqrt(np.clip(1 - f * f, 0, 1)); s = a.U * 34 + (p % 1) * 0.85; t = np.abs(np.sin(np.pi * s)); sh = a.col.shape[:2]; a.paint(CORD); a.gloss(0.16); a.lit(0.42 + 0.62 * h); a.lit(0.72 + 0.34 * t ** 0.7); a.bump(0.0016 * h + 0.0009 * t * h); a.lit(1 + 0.06 * noise(sh, 1.3, 6)); a.paint(SILVER, 0.22 * sm(0.75, 1.0, t) * sm(0.5, 0.9, h))
    for sd in 'LR':
        sg = 1 if sd == 'L' else -1; m = np.array([sg, 1, 1]); S.add('bracer' + sd, sleeve(B, sd, bx, lambda x: float(np.interp(x, bx, br)), nu=30), (420, 200), share=None if sd == 'L' else 'bracerL', draw=dbr)
        reel(mid * m, D * m, np.array([0, 1., 0]), name=sd, w=B.bone('lArm' + sd), side=1 if sd == 'L' else 2, first=sd == 'L')
    # ---- the collar: a plain grey funnel round his neck, a steel edge to it
    q = np.arange(73) / 72 * 2 * np.pi; rows = [(1.538, 0.124), (1.546, 0.116), (1.556, 0.110), (1.590, 0.1015), (1.614, 0.1025), (1.625, 0.1070), (1.628, 0.1045), (1.620, 0.0985), (1.585, 0.095)]; C = []
    for i, (y, r) in enumerate(rows): rr = r + 0 * q; dip = 0.030 * (0.5 + 0.5 * np.cos(q)) + 0.012 * np.cos(2 * q) * 0; C.append(np.stack([np.sin(q) * rr * 0.93, y - dip * sm(1.53, 1.60, y) - 0.022 * (0.5 + 0.5 * np.cos(q)) * (1 - sm(1.53, 1.60, y)), np.cos(q) * rr + 0.018], -1))
    def dc(a): a.leather(SLATE, 9, grain=0.4, shine=0.30, worn=0.2, crease=0.4); a.piping([(0, 0.13), (1, 0.13)], PALE, 0.0026, shine=0.7, metal=1); a.piping([(0, 0.60), (1, 0.60)], SILVER, 0.0030, shine=0.7, metal=1); [a.seam([(0, v), (1, v)], None, k=0.5) for v in (0.28, 0.43)]; a.lit(0.55, np.exp(-((a.V - 0.06) / 0.03) ** 2))
    S.add('collar', np.array(C), (900, 130), draw=dc, w=lambda p, w: neckish(B, p, w), out=np.array([[[0, 1.6, 0.018]]]))
    # ---- his legs: panels, a plain dark ribbed stripe down the outside
    def dl(a):
        lattice(a, w=0.031, h=0.040, u0=0.5); y = a.X[..., 1]; creases(a, np.exp(-((y - 0.545) / 0.05) ** 2) + 0.7 * np.exp(-((y - 0.80) / 0.05) ** 2) * (1 - sm(0.15, 0.45, np.minimum(a.U, 1 - a.U) * 2))); x = (a.U - 0.5) * a.wide; band = 1 - sm(0.0265, 0.0275, np.abs(x)); a.paint(DEEP, band); a.hgt *= 1 - 0.8 * band; a.gloss(0.2, band, 0); rib = np.sin(x / 0.0044 * 2 * np.pi); a.lit(1 + 0.10 * rib, band); a.bump(0.0003 * rib * band)
        for s in (-1, 1): d = np.abs(x - s * 0.0275); a.lit(0.6, np.exp(-(d / 0.003) ** 2) * 0.6); m = 1 - sm(0.0013, 0.0019, d); a.paint(CORD, m); a.gloss(0.6, m, 1); a.bump(0.0012 * m)
    tights(S, B, dl)
    # ---- the belt: dark leather, silver edges, a round steel buckle
    def dbt(a):
        a.leather(DEEP, 15, shine=0.45); 
        for v in (0.16, 0.84): a.piping([(0, v), (1, v)], PALE, 0.0028, shine=0.8, metal=1)
        m = (1 - sm(0.27, 0.30, np.abs((a.U * 44) % 1 - 0.5))) * (1 - sm(0.0068, 0.0074, np.abs((a.V - 0.5) * a.long))); a.paint(SILVER, m); a.gloss(0.6, m, 1); a.bump(0.0012 * m)
    fz = beltband(S, B, dbt, hw=lambda q: 0.030 + 0 * q, hull=lambda q: ringhull(full, 1.02, q) + 0.002, off=0.003); pr = np.array([[-0.004, 0.0395], [0.004, 0.0390], [0.0075, 0.0365], [0.0085, 0.033], [0.0070, 0.0295], [0.0085, 0.026], [0.0135, 0.018], [0.0155, 0.009], [0.0160, 0.0]]); bk = lathe([0, 1.002, fz], [0, 0, 1], pr, 40, a=[1, 0, 0])
    def dbk(a): silver(a, 12, PALE, 0.82); fl = np.sin(a.U * 2 * np.pi * 40); X, Y = a.X[..., 0], a.X[..., 1] - 1.002; r = np.hypot(X, Y); m = sm(0.027, 0.0285, r) * (1 - sm(0.0355, 0.0365, r)); a.bump(0.0008 * fl * m); a.lit(1 + 0.18 * fl, m); k = 1 - sm(0.0255, 0.0262, r); a.paint(DEEP, k); a.gloss(0.9, k, 0); e = np.abs(X) / 0.0165 + np.abs(Y) / 0.0205; w = (1 - sm(0.97, 1.03, e)) * sm(0.60, 0.66, e) + (1 - sm(0.30, 0.36, e)); a.paint(PALE, w); a.gloss(0.7, w, 1); a.lit(0.6, np.exp(-((r - 0.0265) / 0.0015) ** 2))
    S.add('buckle', bk, (300, 90), draw=dbk, w=waistw(B), out=np.array([0, 1.002, fz - 0.05]))
    # ---- the boots: grey leather, two silver lines round the top, dark soles
    def dbo(a):
        a.leather('#5c6772', 25, grain=0.5, shine=0.40, worn=0.3, crease=0.4); creases(a, sm(0.24, 0.12, a.X[..., 1]) * sm(0.02, 0.05, a.X[..., 1]), 0.6, stretch=(12, 7)); Y, u, k = a.X[..., 1], a.U, a.V; vt = a.vat(0.345, 0.5, lo=0, hi=0.4); y = (a.V - vt) * a.long; band = 1 - sm(0.023, 0.024, np.abs(y)); a.paint(DEEP, band); a.gloss(0.35, band, 0)
        for o, c in ((-0.007, SILVER), (0.007, PALE)): m = (1 - sm(0.0024, 0.0030, np.abs(y - o))) * band; a.gloss(0.7, m, 1); a.bump(0.0008 * m)
        for s in (-1, 1): d = np.abs(y - s * 0.024); m = 1 - sm(0.0022, 0.0028, d); a.paint(PALE, m); a.gloss(0.8, m, 1); a.bump(0.0016 * m)
        f = (u - 0.5) * a.wide      # (straps over the front, each with a round silver button; ribs over the toe)
        for yy in (0.255, 0.205): v = a.vat(yy, 0.5, lo=0, hi=0.5); w = (a.V - v) * a.long + 0.10 * np.abs(f); d = np.abs(w); m = 1 - sm(0.0095, 0.0103, d); a.lit(0.55, np.exp(-((d - 0.0105) / 0.002) ** 2) * 0.8); a.paint(DEEP, m); a.gloss(0.45, m, 0); a.bump(0.0018 * m); a.stitch(np.abs(d - 0.0066), a.S, PALE, 0.0, k=1.0); a.rivet(0.5 + 0.035 / a.wide, v - 0.0035 / a.long, 0.0062, PALE)
        sole = sm(0.0235, 0.0215, Y); a.paint('#14181c', sole); a.gloss(0.2, sole, 0); a.lit(0.6, np.exp(-((Y - 0.0235) / 0.002) ** 2) * 0.8); toe = sm(a.vat(0.10, 0.5, lo=0.3, hi=1) + 0.13, a.vat(0.10, 0.5, lo=0.3, hi=1) + 0.135, k) * (~(Y < 0.0235)); a.lit(0.6, np.exp(-((toe - 0.5) / 0.3) ** 2) * (toe > 0.02) * (toe < 0.98) * 0.5); a.paint('#2b333b', toe); a.gloss(0.5, toe, 0)
    for sd in 'LR': b = boot(B, sd, top=0.375, rows=40, nu=32, off=0.007, leg=lambda y: 0.007 + 0.006 * sm(0.33, 0.375, y)); b = hem(b, 0.007, 1, end=False); S.add('boot' + sd, b, (480, 860), share=None if sd == 'L' else 'bootL', draw=dbo, out=ndi.gaussian_filter1d(b.mean(1), 2, axis=0)[:, None])
    # ---- the gloves, as everybody else sees them: the same as your own (fp), as near as they can be at this size. (Jimmy's hand laid out flat: x down his arm, z across it. Each finger: the middle of it, and its tip)
    FG = ((0.013, 0.922), (0.049, 0.946), (0.082, 0.962), (0.117, 0.931)); KN = 0.857
    def dg(a, back):
        a.leather(RED, 35, grain=0.4, shine=0.22, crease=0.5, worn=0.10); x, z = a.X[..., 0], a.X[..., 2]
        if back:
            u, v = (0.803 - a.X[0, 0, 0]) / (a.X[0, -1, 0] - a.X[0, 0, 0]), 0.52; w, l = a.here(u, v); coil(a, (a.U - u) * w, (a.V - v) * l, 0.026, 0.019, w=0.0017)
            for c, e in FG: panel(a, x - KN, z - c, 0.0085, 0.0085, 0.004); panel(a, x - KN - 0.45 * (e - KN), z - c, 0.0055, 0.0065, 0.003)
        else:
            for cx, cz, hx, hz in ((0.838, 0.062, 0.0085, 0.052), (0.790, 0.028, 0.017, 0.018), (0.792, 0.078, 0.018, 0.016)): grip(a, x - cx, z - cz, hx, hz, 0.007, 0.0040)
            for q, w in ((0.8165, 0.0007), (0.8215, 0.0005)): ridge(a, x - q + 0.9 * (z - 0.06) ** 2 / 0.12, w, 1 - sm(0.022, 0.025, np.abs(z - 0.060)))
            for c, e in FG:
                L = e - KN; m = 1 - sm(0.0085, 0.0100, np.abs(z - c)); grip(a, x - (e - 0.09 * L), z - c, 0.11 * L, 0.0095, 0.005, 0.0030)
                for q, w in ((0.29, 0.0006), (0.37, 0.0005), (0.52, 0.0006), (0.70, 0.0005)): ridge(a, x - KN - q * L, w, m)
    gloves(S, B, dg); goggles(S, B); fp(S, B, rim, dr, dt, dbr); return S
def ridge(a, d, w, m=1.0):      # a fine dark ridge: d how far off the middle of it, w half as wide as it is
    d = np.abs(d); e = max(w * 0.35, a.res * 0.5); a.lit(0.62, np.exp(-((d - w * 1.9) / (w * 0.9)) ** 2) * m * 0.8); k = (1 - sm(w, w + 2 * e, d)) * m; a.paint('#47515b', k); a.gloss(0.35, k, 0.3); a.bump(0.0007 * k)
def rbox(p, q, hp, hq, r): p, q = np.abs(p) - (hp - r), np.abs(q) - (hq - r); return np.hypot(np.maximum(p, 0), np.maximum(q, 0)) + np.minimum(np.maximum(p, q), 0) - r      # (how far outside a box with round corners)
def dots(p, q, gap): row = np.round(q / (gap * 0.866)); u = p / gap + 0.5 * (row % 2); return np.hypot((u - np.round(u)) * gap, q - row * gap * 0.866)
def panel(a, p, q, hp, hq, r, m=1.0):      # a dark steel panel let into the back of it: standing up a little, its edge turned in, two fine lines across it that aren't the same distance from its middle
    d = rbox(p, q, hp, hq, r); e = a.res * 0.7; a.lit(0.55, np.exp(-(np.maximum(d, 0) / 0.0011) ** 2) * m * (d > 0)); k = (1 - sm(-e, e, d)) * m; a.paint(GRIP, k); a.gloss(0.45, k, 0.35); a.bump(0.0014 * np.sqrt(np.clip(-d / 0.0022, 0, 1)) * m); a.lit(1.28, np.exp(-((d + 0.0010) / 0.0005) ** 2) * k)
    for o in (-0.30, 0.16): g = np.exp(-((p - o * hp) / max(0.00045, e)) ** 2) * k * (d < -0.0014); a.lit(0.55, g); a.bump(-0.0007 * g)
def grip(a, p, q, hp, hq, r, gap, m=1.0, base=OX):      # a patch that holds on: darker red, a fine seam round it, small dark raised dots all over
    d = rbox(p, q, hp, hq, r); e = a.res * 0.7; k = (1 - sm(-e, e, d)) * m; a.paint(base, k * 0.85); a.lit(0.62, np.exp(-(d / 0.0006) ** 2) * m); a.bump(-0.0005 * np.exp(-(d / 0.0007) ** 2) * m); s = (1 - sm(gap * 0.25, gap * 0.25 + 2 * e, dots(p, q, gap))) * k * (d < -gap * 0.35); a.paint(GRIP, s); a.gloss(0.25, s, 0); a.bump(0.0006 * s)
def coil(a, X, Y, rx, ry, m=1.0, w=0.0021, tail=None):      # a coil of rope lying on something: two and a bit turns of it, one inside another, and the end of it going off
    def rope(d, s): k = (1 - sm(w * 0.9, w * 1.12, d)) * m; h = np.sqrt(np.clip(1 - (d / w) ** 2, 0, 1)); a.lit(0.5, np.exp(-((d - w * 1.25) / (w * 0.45)) ** 2) * m * 0.8); a.paint('#7b8792', k); a.gloss(0.30, k, 0.5); t = np.abs(np.sin(np.pi * s / (w * 1.9))); a.lit(0.62 + 0.44 * t, k); a.bump((w * 0.75 * h + w * 0.2 * t) * k)
    th = np.arctan2(Y / ry, X / rx); r = np.hypot(X / rx, Y / ry); R = (rx + ry) / 2
    if tail is not None: rope(*tail)
    for k, z in ((0.70, 0.3), (1.0, 0.0)): rope(np.abs(r - k) * np.hypot(X, Y) / np.maximum(r, 1e-6), th * R * k + z + (r - k) * R * 0.7)
def neckish(B, p, w): return np.broadcast_to(B.bone('chest') * 0.72 + B.bone('neck1', 'neck2') * 0.28, w.shape)
def goggles(S, B):      # up in his hair, well above his eyebrows: two round steel cups with dark glass, a bridge, a strap round behind over his hair
    H = B.bone('head'); hd = B.P[(B.P[:, 1] > 1.70)]; O = np.array([0, 1.795, float((hd[:, 2].max() + hd[:, 2].min()) / 2)]); tr = BVHTree.FromPolygons(B.P.tolist(), B.headF.tolist()); tilt = np.radians(14)
    def hit(p, d): d = unit(np.asarray(d, float)); h = tr.ray_cast(Vector(np.asarray(p) + d * 0.35), Vector(-d), 0.35); return 0.35 - h[3] if h[0] is not None else 0.0
    q = np.arange(65) / 64 * 2 * np.pi; pl = lambda a, up=0.0: O + np.array([0, up, 0]) + 0 * a; di = np.stack([np.sin(q), np.cos(q) * np.sin(tilt), np.cos(q) * np.cos(tilt)], -1); rr = np.array([max(hit(O + [0, k, 0], d) for k in (-0.008, 0, 0.008)) for d in di]); rr = ndi.gaussian_filter1d(ndi.maximum_filter1d(rr, 5, mode='wrap'), 2.2, mode='wrap'); rr[-1] = rr[0]; base = O + di * rr[:, None]; upv = unit(np.cross(di, np.cross([0, 1., 0], di))); st = []
    for t, o in ((-1, -0.004), (-1, 0.001), (-0.8, 0.0024), (0, 0.0028), (0.8, 0.0024), (1, 0.001), (1, -0.004)): st.append(base + upv * (0.0105 * t) + di * o)
    S.add('strap', np.array(st[::-1]), (900, 34), draw=lambda a: (a.leather(STRAP, 91, shine=0.35), a.stitch(np.abs(np.abs((a.V - 0.5) * a.long) - 0.0065), a.S, SILVER, 0.0, thick=0.0006)), w=H, ao=0.6)
    for i, s in enumerate((1, -1)):
        a = 0.36 * s; d = np.array([np.sin(a), np.cos(a) * np.sin(tilt), np.cos(a) * np.cos(tilt)]); r = float(np.interp(a % (2 * np.pi), q, rr)); d2 = unit(d + [0.0, 0.10, 0.10]); at = O + d * (r + 0.001); pr = np.array([[-0.006, 0.0285], [0.004, 0.0290], [0.012, 0.0275], [0.014, 0.0300], [0.020, 0.0305], [0.0225, 0.0290], [0.0225, 0.0255], [0.0195, 0.0243], [0.0205, 0.0235], [0.0222, 0.0150], [0.0230, 0.0]])
        def dg(a): k = a.V; a.brass(STEEL, 1.0, 0.72); fl = np.sin(a.U * 2 * np.pi * 34); c = a.pv0; m = (k < c[2]) * 1.0; a.bump(0.0006 * fl * m); a.lit(1 + 0.12 * fl, m); g = sm(c[7], c[7] + 0.004, k); a.paint('#1c252d', g); a.gloss(0.98, g, 0); a.paint('#7f97aa', g * 0.5 * np.exp(-(((a.U - 0.62) / 0.13) ** 2 + ((k - 0.80) / 0.08) ** 2))); a.lit(0.45, np.exp(-((k - c[7]) / 0.012) ** 2)); a.lit(0.6, np.exp(-((k - c[3]) / 0.012) ** 2) * 0.7)
        P = lathe(at, d2, pr, 32); Lr = np.linalg.norm(np.diff(P, axis=0), axis=-1).mean(1); c = np.r_[0, np.cumsum(Lr)] / Lr.sum(); f = (lambda a, c=c, dg=dg: (setattr(a, 'pv0', c), dg(a))); S.add('goggle%d' % i, P, (260, 110), share=None if i == 0 else 'goggle0', draw=f, w=H, out=at - d2 * 0.02)
    a = np.linspace(-0.17, 0.17, 9); br = np.array([O + np.array([np.sin(x), np.cos(x) * np.sin(tilt), np.cos(x) * np.cos(tilt)]) * (np.interp(x % (2 * np.pi), q, rr) + 0.010) for x in a]); S.add('bridge', tube(br, 0.0036, 10), (60, 40), draw=lambda a: a.brass(STEEL, 1.0, 0.75), w=H, out=br[:, None])
def hand(a):      # your own glove, on the hand model's own picture
    a.leather(RED, 55, grain=0.35, shine=0.22, crease=0.5, worn=0.10); back = seams(a, dart=False, thread='#6b1019'); J = a.J; wr = J['wrist']; f0 = a.fid; K = a.knuck; soft = lambda m, s=1.0: ndi.gaussian_filter(m.astype(float), s); pal = soft((back < 0.5) & (a.along > 0.018), 1.2)
    # (inside each finger: a few fine ridges, close by its joints and none of them the same distance apart; dots on the tip)
    names = list(FINGERS); round_ = np.pi - np.abs(a.fa); arc = 0.0020 * (1 - np.cos(round_))
    for f, n in enumerate(names):
        ch = [J[c] for c in FINGERS[n]][0 if n == 'thumb' else 1:]; L = np.linalg.norm(np.diff(ch, axis=0), axis=1); j1, j2, end = L[0], L[0] + L[1], L.sum(); m = soft(f0 == f, 0.6) * (1 - sm(1.05, 1.20, round_)); t = a.ft + arc
        for q, w in ((j1 - 0.0070, 0.00055), (j1 + 0.0042, 0.00042), (j2 - 0.0050, 0.00048)): ridge(a, t - q, w, m if n != 'thumb' or q > j2 - 0.02 else 0 * m)
        mid = (j2 + 0.0030 + end + 0.0075) / 2; grip(a, a.ft - mid, np.sign(a.fa) * round_ * np.maximum(a.fr, 0.004), (end + 0.0075 - j2 - 0.0030) / 2, 0.0088, 0.0045, 0.0023, soft(f0 == f, 0.6))
        # (over its knuckles, on the back: a panel on the big one, a smaller one on the next)
        for q, (hp, hq, rr) in ((0 if n != 'thumb' else 1, (0.0088, 0.0066, 0.0032)), (1 if n != 'thumb' else 2, (0.0054, 0.0050, 0.0024))):
            o = ch[q]; d = unit(ch[q + 1] - ch[max(0, q - 1)]) if q else unit(unit(ch[1] - ch[0]) + unit(o - wr)); bk = np.array([-1., 0, 0]) if n != 'thumb' else unit(np.array([-0.55, 0.75, 0.3])); bk = unit(bk - d * (bk @ d)); s = np.cross(d, bk); v = a.X - o; near = soft((v @ bk > 0) & (np.linalg.norm(v, axis=-1) < 0.022) & ((f0 == f) | (q == 0) & (a.along > 0.045)), 0.6); panel(a, v @ d, v @ s, hp, hq, rr, near)
    # (the palm: three patches of dots, on the bar under the fingers, the heel of the hand and the ball of the thumb; two fine ridges in the crease between them)
    A, C = a.along, a.across; low = soft((f0 != 0) | (a.ft < 0.030), 0.8) * pal
    for ca, cc, ha, hc in ((0.815 * K, 0.0060, 0.0088, 0.0330), (0.385 * K, -0.0135, 0.0180, 0.0120), (0.400 * K, 0.0265, 0.0175, 0.0125)): grip(a, A - ca - 0.10 * np.abs(C - cc) * (ca > 0.7 * K) * -1, C - cc, ha, hc, 0.0070, 0.0030, low)
    for q, w in ((0.628, 0.00060), (0.672, 0.00042)): ridge(a, A - q * K + 2.6 * (C - 0.010) ** 2, w, low * (1 - sm(0.024, 0.028, np.abs(C - 0.008))))
    # (on the back: a coil of dark cord, its end going round the wrist's side; the cuff's edge)
    k = J['middle-finger-phalanx-proximal']; c0 = mix(k, wr, 0.50); d0 = unit(k - wr); e0 = np.array([0, 1., 0]); e0 = unit(e0 - d0 * (e0 @ d0)); X, Y = (a.X - c0) @ e0, (a.X - c0) @ d0; inn = (Y < 0.0) & (Y > -0.060); coil(a, X, Y, 0.0185, 0.0200, m=back * (A > 0.012), w=0.00150, tail=(np.where(inn, np.abs(X - 0.0185), 9.0), Y))
    m = 1 - sm(0.0095, 0.0105, A); a.paint(GRIP, m); a.gloss(0.35, m, 0.4); a.lit(0.6, np.exp(-((A - 0.0108) / 0.0014) ** 2) * 0.8); return a
def fp(S, B, rim, dr, dt, dbr):
    a = HandArt(820); hand(a)
    S.extra['hand'] = a; S.meta['hand'] = {'off': 0.0016}; al = [-0.010, -0.004, 0.000, 0.006, 0.030, 0.056, 0.062, 0.090, 0.118, 0.124, 0.128]; rr = [0.030, 0.034, 0.0375, 0.0385, 0.0385, 0.0400, 0.0435, 0.0455, 0.0500, 0.0500, 0.044]; nu = 32; J = a.J; wr = J['wrist']; d = unit(wr - J['middle-finger-phalanx-proximal']); at = wr + d * 0.031; up = unit(np.array([-1., 0, 0]) - d * (np.array([-1., 0, 0]) @ d)); L = [('fbracer', fpring(J, al, rr)[::-1], (420, 200), 'bracerL')]
    def wear(P): c = np.asarray(at); return P
    def spool(prof): ax = d; b = np.cross(ax, up); q = np.arange(prof[1] + 1) / prof[1] * 2 * np.pi; pf = prof[0]; return at + ax * pf[:, None, 0:1] + (up * np.cos(q)[None, :, None] * 0.93 + b * np.sin(q)[None, :, None]) * pf[:, None, 1:2]
    k = 0.80
    for i, o in enumerate((-0.0215, 0.0215)): P = spool((rim(o, 1 if i == 0 else -1) * [1, k], 40)); e = np.zeros(P.shape[:2] + (4,)); e[..., 0] = -1; L.append(('frim%d' % i, P, (300, 60), 'Lrim0', e, at + d * o))
    tp = WOUND; P = spool((np.c_[tp[:, 0], np.ones(len(tp))], 48)); c = at + d * tp[:, :1]; jag = np.zeros((len(tp), 49)); P = c[:, None] + (P - c[:, None]) * ((tp[:, 1:] + jag) * k)[..., None]; e = np.zeros(P.shape[:2] + (4,)); e[..., 0] = -1; L.append(('fwound', P, (620, 100), 'Lwound', e, at))
    al2 = np.r_[0.112, 0.120, 0.130, np.linspace(0.142, 0.285, 18)]; L.append(('farm', fpring(J, al2, np.interp(al2, [0.112, 0.13, 0.2, 0.285], [0.041, 0.0455, 0.052, 0.058]), wob=folds(0.7)), (520, 760), lambda a: (lattice(a, w=0.027, h=0.035, u0=0.0), creases(a, 0.35, stretch=(14, 4)))[0])); L[-1] = (L[-1][0], L[-1][1], (480, 330), L[-1][3]); S.sleeve(L)
    ax, c, _ = armaxis(B, 'L'); p0, p1 = np.array([0.70, *[np.interp(0.70, ax, c[:, i]) for i in (0, 1)]]), np.array([0.76, *[np.interp(0.76, ax, c[:, i]) for i in (0, 1)]]); z = lambda v: [float(v[0]), float(v[2]), float(-v[1])]; S.meta['reel'] = {'p': ((p0 + p1) / 2).tolist(), 'd': unit(p1 - p0).tolist(), 'hp': z(at), 'hd': z(-d)}
