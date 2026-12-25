# MIDNIGHT VIOLET AND WHITE: a stage magician's evening clothes. A tailcoat, cut away at the front, its two tails free to swing; curls of silver smoke embroidered up it from the hems and the cuffs, thinning out as they go; white satin on
# the lapels, a white waistcoat with his badge, a wing collar and a white bow tie, white cuffs, white spats; and his own hands, gone dark blue
from kit import *
VIOLET, NIGHT, LILAC, WHITE, IVORY, STEEL, SMOKE, BLUE = '#3f2a78', '#221645', '#8f86cf', '#fbfbff', '#eceaf6', '#cfd6ea', '#c4c8e2', '#142a63'
R = np.radians
def curl(a, u, v, r, turn=0.0, way=1, m=1.0, c=SMOKE):      # one curl of smoke sewn on: a spiral opening out into a tail that goes off up the cloth, thick in the middle of it and thin at both ends
    w, l = a.here(u, v); X, Y = (a.U - u) * w, (a.V - v) * l; box = (np.abs(X) < r * 2.6) & (np.abs(Y) < r * 2.6)
    if not box.any(): return
    i = np.where(box.any(1))[0]; j = np.where(box.any(0))[0]; sl = (slice(i[0], i[-1] + 1), slice(j[0], j[-1] + 1)); X, Y = X[sl], Y[sl]; t = np.linspace(0, 1, 30); q = turn + way * t * 2.6 * np.pi; k = np.minimum(1, t / 0.72); R = r * (0.16 + 0.84 * k ** 1.1) * (1 + 0.55 * np.maximum(0, t - 0.72) / 0.28); p = np.stack([np.cos(q) * R, np.sin(q) * R], 1); d = np.full(X.shape, 9.0); at = np.zeros(X.shape)
    for n, (s, e) in enumerate(zip(p[:-1], p[1:])): b = e - s; f = np.clip(((X - s[0]) * b[0] + (Y - s[1]) * b[1]) / (b @ b), 0, 1); z = np.hypot(X - s[0] - f * b[0], Y - s[1] - f * b[1]); g = z < d; d = np.where(g, z, d); at = np.where(g, (n + f) / 29, at)
    th = np.maximum(r * 0.115 * np.sin(np.pi * np.clip(at * 0.93 + 0.05, 0, 1)) ** 0.7, a.px * 0.55); k = (1 - sm(th * 0.7, th * 1.25, d)) * m; hc = hexc(c); a.col[sl] = a.col[sl] * (1 - k[..., None]) + hc * k[..., None]; a.hgt[sl] += 0.0006 * k * np.sqrt(np.clip(1 - (d / (th * 1.3)) ** 2, 0, 1)); a.shine[sl] = mix(a.shine[sl], 0.38, k)
def smoke(a, where, n, seed=1, big=0.019, small=0.007):      # smoke all up it: thick where `where` is 1, none where it's 0. A soft haze, and the curls over it
    sh = a.col.shape[:2]; h = fbm(sh, 0.05 / a.px, seed + 40); a.paint(SMOKE, np.clip(where, 0, 1) * np.clip(0.26 + 0.30 * h, 0, 0.6)); rng = np.random.default_rng(seed); k = 0; P = []
    for _ in range(n * 30):
        u, v = rng.random(), rng.random(); w = where[int(v * (a.h - 1)), int(u * (a.w - 1))]
        if rng.random() > w: continue
        r = mix(small, big, rng.random() ** 1.6 * (0.35 + 0.65 * w)); X, Y = u * a.wide, v * a.long
        if any((X - x) ** 2 + (Y - y) ** 2 < (r + q) ** 2 * 1.25 for x, y, q in P): continue
        P.append((X, Y, r)); k += 1; curl(a, u, v, r, rng.random() * 6.3, 1 if rng.random() < 0.5 else -1, 0.55 + 0.45 * w, SMOKE if rng.random() < 0.7 else WHITE)
        if k >= n: break
def velvet(a, c=VIOLET, seed=5): a.cloth(c, seed, thread=0.0013, shine=0.13); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.03 / a.px, seed + 2)); return a
def satin(a, m=1.0, c=IVORY): a.paint(c, m); sh = a.col.shape[:2]; a.lit(1 + 0.04 * noise(sh, (sh[0] / 9, 3), 7), m); a.gloss(0.42, m); return a
def make(B):
    S = Suit(B, 'snow'); fit = lambda y, q: 1 - 0.065 * np.exp(-((y - 1.07) / 0.10) ** 2) * np.abs(np.sin(q)) ** 1.5
    # ---- the waistcoat and the shirt: white on white, a fine woven pattern, silver buttons, his badge
    q = np.linspace(-1.35, 1.35, 29); vest = torso(B, np.linspace(0.965, 1.36, 15), top=R(np.linspace(5, 60, 12)), thetas=q, fit=lambda y, q: fit(y, q) * (1 - 0.05 * sm(1.05, 0.985, y)), off=0.000, soft=(2.2, 1.6))
    def dv(a):
        a.cloth(IVORY, 3, thread=0.0014, shine=0.16); x, y = (a.U - 0.5) * a.wide, a.X[..., 1]; p, r = (x + y) / 0.0125, (x - y) / 0.0125; g = np.maximum(np.abs(np.sin(p * np.pi)), np.abs(np.sin(r * np.pi))); a.bump(0.00022 * g); a.lit(0.97 + 0.035 * g); neck = 1.435; vee = (y - neck) - np.abs(x) * 1.9      # (the waistcoat's V: over it, the shirt's pleats)
        s = sm(-0.001, 0.001, vee); a.paint(WHITE, s); pl = np.abs(((x / 0.0135) % 1) - 0.5) * 2; a.hgt = mix(a.hgt, 0.0011 * pl, s); a.lit(0.90 + 0.12 * pl, s); a.gloss(0.08, s); a.lit(0.6, np.exp(-(vee / 0.003) ** 2) * (vee > 0)); d = np.abs(vee + 0.006) * 0.47; m = 1 - sm(0.0016, 0.0022, d); a.paint(LILAC, m)
        a.seam([(0.5, a.vat(neck)), (0.5, 0.0)], None); a.seam([(0.5, a.vat(neck)), (0.5, 1.0)], None) if a.vat(neck) > 0.5 else None
        vb = a.vat(1.292); stamp(a, 'badge_snow.png', 0.5, vb, 0.150, raised=0.0024); a.hoop(0.5, vb, 0.0765, STEEL, 0.0030, 0.8)
        for yy in (1.185, 1.145, 1.105, 1.065): v = a.vat(yy); a.rivet(0.5 + 0.012 / a.here(0.5, v)[0], v, 0.0068, '#e8ecf6')
        for sg in (-1, 1): c = [(0.5 + sg * 0.085 / a.wide, a.vat(1.118)), (0.5 + sg * 0.135 / a.wide, a.vat(1.126))]; a.piping(c, LILAC, 0.0034, shine=0.3)
    S.add('waistcoat', vest, (640, 900), closed=False, draw=dv, out=np.array([0, 1.3, -0.012]))
    # ---- the coat: cut away in front, a seam at the waist, smoke coming up it
    J = torso(B, np.r_[1.010, 1.016, np.linspace(1.032, 1.36, 15)], nu=84, top=R(np.linspace(5, 62, 14)), fit=fit, off=0.0135, cap=0.198, soft=(2.0, 1.4)); rows = len(J); gap = np.interp(np.arange(rows), [0, 3, 7, 11, 16, 22, rows - 1], [0.92, 0.80, 0.62, 0.56, 0.56, 0.62, 0.82]); J = openfront(J, gap, 65, turn=0.010); ang = np.linspace(-1, 1, J.shape[1]); J[..., 1] -= 0.030 * np.maximum(0, 1 - np.abs(np.abs(ang) - 0.90) / 0.22)[None] * sm(1.12, 1.01, J[..., 1]); J = hem(J, 0.010, 1, end=False)
    def dj(a):
        velvet(a); Y = a.X[..., 1]; e = np.minimum(a.U, 1 - a.U); W = a.wide; vy = lambda y, u=0.5: a.vat(y, u); creases(a, 0.6 * sm(0.11, 0.17, np.abs(a.X[..., 0])) * sm(1.15, 1.3, Y), stretch=(7, 9)); smoke(a, sm(1.26, 1.02, Y) ** 1.5 * sm(0.03, 0.06, e), 90, 3); a.seam([(0.0, vy(1.075, 0.02)), (0.25, vy(1.075, 0.25)), (0.5, vy(1.085)), (0.75, vy(1.075, 0.75)), (1.0, vy(1.075, 0.98))], LILAC, 0.004, both=False, k=0.7); a.seam([(0.5, 0.0), (0.5, 1.0)], None, k=0.8)
        for s in (-1, 1): a.seam([(0.5 + s * 0.10, 0.0), (0.5 + s * 0.13, vy(1.25)), (0.5 + s * 0.20, vy(1.42))], None, k=0.8); [a.rivet(0.5 + s * 0.045, vy(1.09), 0.0085, STEEL)]
        # (the lapels: white satin, wide at the chest, to a point)
        w = np.interp(Y, [1.12, 1.17, 1.34, 1.385, 1.392, 1.50], [0.0, 0.020, 0.066, 0.080, 0.058, 0.055]); d = w - e * W; m = sm(-0.0008, 0.0008, d) * (Y > 1.12); a.lit(0.45, np.exp(-(np.minimum(d, 0) / 0.0045) ** 2) * (d < 0) * (Y > 1.13) * 0.9); a.hgt = mix(a.hgt, 0.0030, m); satin(a, m); q2 = np.exp(-((d - 0.0035) / 0.0012) ** 2) * m; a.lit(0.75, q2); a.bump(-0.0005 * q2); a.lit(0.55, np.exp(-((Y - 1.389) / 0.0016) ** 2) * m * (e * W > 0.03) * 0.9)
        # (a white handkerchief at his chest)
        for i, (x0, h) in enumerate(((0.000, 0.022), (0.013, 0.030), (0.026, 0.020))): u0 = 1 - (0.108 + x0) / W; v0 = vy(1.352, u0); X, T = (a.U - u0) * a.here(u0, v0)[0], (Y - 1.352); m = (np.abs(X) < 0.011 * np.clip(1 - T / h, 0, 1)) & (T > 0); m = ndi.gaussian_filter(m.astype(float), 0.8); a.paint(WHITE, m); a.lit(0.9 + 0.1 * i / 2, m); a.bump(0.0014 * m)
        a.piping([(1 - 0.140 / W, vy(1.351, 1 - 0.14 / W)), (1 - 0.092 / W, vy(1.351, 1 - 0.1 / W))], NIGHT, 0.0032)
    S.add('coat', J, (1040, 640), closed=False, draw=dj, out=np.array([0, 1.3, -0.012]))
    xs = np.r_[np.linspace(0.150, 0.43, 14), np.linspace(0.445, 0.575, 13), np.linspace(0.59, 0.735, 10)]
    def ds(a):
        velvet(a, seed=8); x = np.abs(a.X[..., 0]); creases(a, np.exp(-((x - 0.505) / 0.06) ** 2) + 0.3); smoke(a, sm(0.42, 0.74, x) ** 1.4, 60, 5, 0.017, 0.0065); vx = lambda x0: float(np.interp(x0, x[:, 0], a.V[:, 0])); a.seam([(0, vx(0.196)), (0.25, vx(0.187)), (0.5, vx(0.175)), (0.75, vx(0.187)), (1, vx(0.196))], None); a.seam([(0.80, 0), (0.80, 1)], None, k=0.7)
        for x0 in (0.690, 0.707, 0.724): a.rivet(0.86, vx(x0), 0.0052, STEEL)
        d = np.abs(x - 0.667); m = 1 - sm(0.0016, 0.0022, d); a.paint(WHITE, m); a.gloss(0.35, m)
    def dcf(a): a.cloth(WHITE, 9, shine=0.14); d = np.abs(a.V - 0.62) * a.long; a.stitch(d, a.S, STEEL, 0.0); a.rivet(0.86, 0.42, 0.0062, STEEL)
    cx = np.array([0.715, 0.728, 0.742, 0.757, 0.762, 0.759, 0.745]); cr = np.array([0.043, 0.0465, 0.0480, 0.0490, 0.0470, 0.0445, 0.041])
    for sd in 'LR':
        s = sleeve(B, sd, xs, armr(1.0, 0.005), nu=30, own=0.25, off=0.009, sway=armfolds(0.75)); s = hem(s, 0.006, 1); S.add('sleeve' + sd, s, (520, 780), share=None if sd == 'L' else 'sleeveL', draw=ds); S.add('cuff' + sd, sleeve(B, sd, cx, lambda x, m={round(float(k), 4): float(v) for k, v in zip(cx, cr)}: m[round(float(x), 4)], nu=30), (320, 60), share=None if sd == 'L' else 'cuffL', draw=dcf)
    # ---- the wing collar, and the bow tie
    q = np.arange(65) / 64 * 2 * np.pi - np.pi; C = []
    for y, r in ((1.535, 0.117), (1.550, 0.1080), (1.570, 0.1025), (1.600, 0.0985), (1.624, 0.0990), (1.6265, 0.0970), (1.621, 0.0950), (1.59, 0.094)): dip = 0.030 * (0.5 + 0.5 * np.cos(q)); wing = np.exp(-((np.abs(q) - 0.30) / 0.20) ** 2) * sm(1.59, 1.625, y); C.append(np.stack([np.sin(q) * (r * 0.93 + 0.012 * wing), y - dip - 0.016 * wing, np.cos(q) * (r + 0.020 * wing) + 0.018], -1))
    S.add('collar', np.array(C), (640, 110), closed=True, draw=lambda a: (a.cloth(WHITE, 21, shine=0.16), a.seam([(0.5, 0), (0.5, 1)], None), a.stitch(np.abs(a.V - 0.55) * a.long, a.S, STEEL, 0.0)), w=lambda p, w: np.broadcast_to(B.bone('chest') * 0.72 + B.bone('neck1', 'neck2') * 0.28, w.shape), out=np.array([[[0, 1.6, 0.018]]]))
    zt = 0.018 + 0.1135; yt = 1.556; bow = []
    for s in (1, -1):
        t = np.linspace(0, 1, 13); hw = np.interp(t, [0, 0.12, 0.45, 0.85, 1.0], [0.0085, 0.012, 0.0235, 0.0275, 0.0265]); th = np.interp(t, [0, 0.12, 0.5, 0.9, 1.0], [0.006, 0.0075, 0.0105, 0.006, 0.0015]); cen = np.stack([s * (0.004 + 0.062 * t), yt - 0.004 * t + 0 * t, zt + 0.004 - 0.030 * t ** 2], -1); a0 = np.arange(17) / 16 * 2 * np.pi; pin = 1 - 0.28 * np.exp(-((np.abs(np.sin(a0)) - 0.0) / 0.3) ** 2)[None] * np.interp(t, [0, 0.3, 1], [1, 0.8, 0.2])[:, None]
        P = np.stack([np.broadcast_to(cen[:, :1], (13, 17)), cen[:, 1:2] + np.cos(a0) * hw[:, None], cen[:, 2:3] + np.sin(a0) * th[:, None] * pin], -1); S.add('bow%d' % (s > 0), P, (150, 130), share=None if s > 0 else 'bow1', draw=lambda a: (satin(a, 1.0, WHITE), a.lit(0.80 + 0.20 * sm(0, 0.35, a.V)), a.bump(0.0012 * np.sin(a.U * 2 * np.pi * 5) * (1 - a.V)), a.lit(1 + 0.08 * np.sin(a.U * 2 * np.pi * 5) * (1 - a.V))), w=B.bone('chest'), out=cen[:, None])
    k = tube(np.array([[0, yt + y, zt + 0.004 + z] for y, z in ((-0.013, -0.004), (-0.011, 0.004), (0, 0.008), (0.011, 0.004), (0.013, -0.004))]), 0.0085, 10, up=[0, 0, 1.], squash=(0.55, 1.0)); S.add('knot', k, (60, 60), draw=lambda a: satin(a, 1.0, WHITE), w=B.bone('chest'), out=np.array([0, yt, zt]))
    # ---- the trousers: violet, a white satin stripe down the outside
    def dt(a): velvet(a, NIGHT, 12); y = a.X[..., 1]; creases(a, np.exp(-((y - 0.545) / 0.06) ** 2) + 0.8 * np.exp(-((y - 0.80) / 0.05) ** 2) + 0.5 * np.exp(-((y - 0.20) / 0.05) ** 2)); d = np.abs((a.U - 0.5) * a.wide); m = 1 - sm(0.0115, 0.0122, d); satin(a, m); a.lit(0.6, np.exp(-((d - 0.013) / 0.002) ** 2) * 0.6); [a.seam([(u, 0), (u, 1)], None) for u in (0.0, 1.0)]; c = np.abs((a.U - 0.25) * a.wide); a.bump(0.0016 * np.exp(-(c / 0.004) ** 2) * sm(0.80, 0.70, y)); a.lit(1.10, np.exp(-(c / 0.004) ** 2) * sm(0.80, 0.70, y))
    ys = np.r_[np.linspace(1.03, 0.80, 11), np.linspace(0.775, 0.150, 28)]; lr = lambda y: np.interp(y, [0.14, 0.22, 0.30, 0.44, 0.536, 0.62, 0.70, 0.79, 0.86], [0.078, 0.074, 0.072, 0.072, 0.074, 0.080, 0.086, 0.092, 0.094])
    for sd in 'LR': P = trouser(B, sd, ys, lr, hipR, own=0.0); P = hem(P, 0.006, 1); S.add('leg' + sd, P, (520, 880), share=None if sd == 'L' else 'legL', draw=dt)
    # ---- shiny shoes under white spats
    def dsh(a):
        a.leather('#1c1430', 25, grain=0.3, shine=0.62, crease=0.4, worn=0.0); Y, u, k = a.X[..., 1], a.U, a.V; c = a.vat(0.088, 0.5, lo=0.25, hi=1); side = np.abs(u - 0.5) * 2; edge = c + 0.045 - 0.10 * side ** 2; m = sm(0.002, -0.002, k - edge) * sm(0.030, 0.034, Y); a.lit(0.5, np.exp(-((k - edge) / 0.012) ** 2) * (Y > 0.03) * 0.7); a.paint(WHITE, m); a.gloss(0.10, m); a.lit(1 + 0.03 * noise(a.col.shape[:2], 2, 4), m); a.stitch(np.abs(k - edge + 0.013) * a.long + (Y < 0.036) * 9, a.S, STEEL, 0.0)
        for yy in (0.20, 0.165, 0.13, 0.10): a.rivet(0.665, a.vat(yy, 0.665, lo=0, hi=0.75), 0.0055, STEEL)
        a.seam([(0.63, 0.0), (0.64, float(np.clip(c, 0, 1)))], STEEL, 0.004, both=False); s = sm(0.0235, 0.0215, Y); a.paint('#120d20', s); a.gloss(0.15, s); a.lit(0.6, np.exp(-((Y - 0.0235) / 0.002) ** 2) * 0.8)
    for sd in 'LR': b = boot(B, sd, top=0.24, rows=34, nu=32, off=0.007); S.add('shoe' + sd, b, (440, 620), share=None if sd == 'L' else 'shoeL', draw=dsh, out=ndi.gaussian_filter1d(b.mean(1), 2, axis=0)[:, None])
    # ---- the tails: free at the bottom (suit.js swings them), all over smoke by the end
    for i in range(2):
        P, E = cloth(i, 0.62, 0.190, 16, 6, taper=lambda t: 1.0 - 0.38 * t ** 1.5)
        def dta(a): velvet(a, seed=14); smoke(a, sm(-0.10, 1.0, a.V) ** 1.2, 60, 9, 0.021, 0.008); e = np.minimum(a.U, 1 - a.U) * a.wide; q = np.minimum(e, (1 - a.V) * a.long); m = np.exp(-((q - 0.005) / 0.0011) ** 2); a.paint(LILAC, m * 0.8); a.lit(0.8, (q < 0.0025) * 1.0)
        S.add('tail%d' % i, P, (230, 640), closed=False, share=None if i == 0 else 'tail0', draw=dta, extra=E, w=B.bone('pelvis'), flip=False, ao=0.0)
    # ---- his own hands, dark blue: his skin, the lines in it, his nails
    def dk(a, back):
        a.paint(BLUE); sh = a.col.shape[:2]; a.gloss(0.22); a.lit(1 + 0.07 * fbm(sh, 0.018 / a.px, 71) + 0.03 * noise(sh, 1.4, 72)); x = a.X[..., 0]
        for x0, d in ((0.861, 0.0011), (0.903, 0.0010), (0.927, 0.0008)): q = np.exp(-((x - x0 - 0.002 * np.sin(a.X[..., 2] * 160)) / d) ** 2); a.lit(0.80, q); a.bump(-0.0004 * q)
        if back: a.lit(1.10, np.exp(-((x - 0.850) / 0.008) ** 2)); a.bump(0.0005 * np.sin(a.X[..., 2] * 300) * sm(0.785, 0.80, x) * sm(0.85, 0.835, x))
        else: a.lit(1.14)
    gloves(S, B, dk, off=0.0003); fp(S, B, ds, dcf); return S
def fp(S, B, ds, dcf):
    J = {k: np.array(v) for k, v in json.load(open(WORK + 'hand_joints.json')).items()}; S.meta['bare'] = {'big': 1.0, 'skin': [round(float(v), 4) for v in np.where(hexc(BLUE) <= 0.04045, hexc(BLUE) / 12.92, ((hexc(BLUE) + 0.055) / 1.055) ** 2.4)]}      # (no gloves: his own hands, dark blue)
    al = [-0.010, -0.003, 0.002, 0.008, 0.030, 0.046, 0.052]; rr = [0.029, 0.033, 0.0375, 0.0385, 0.0405, 0.0415, 0.0405]; al2 = np.r_[0.024, 0.022, 0.030, np.linspace(0.044, 0.285, 24)]; r2 = np.interp(al2, [0.022, 0.03, 0.12, 0.2, 0.285], [0.0440, 0.0465, 0.0500, 0.0550, 0.060]); r2[0] = 0.040
    S.sleeve([('fcuff', fpring(J, al, rr, 30), (320, 60), 'cuffL'), ('farm', fpring(J, al2, r2, wob=folds(0.8)), (480, 440), lambda a: (velvet(a, seed=8), creases(a, 0.35, stretch=(14, 4)), smoke(a, sm(0.95, 0.0, a.V) ** 1.3, 42, 25, 0.0135, 0.0055), [a.rivet(0.14, v, 0.0050, STEEL) for v in (0.13, 0.20, 0.27)], a.piping([(0, 0.38), (1, 0.38)], WHITE, 0.0018)))])
