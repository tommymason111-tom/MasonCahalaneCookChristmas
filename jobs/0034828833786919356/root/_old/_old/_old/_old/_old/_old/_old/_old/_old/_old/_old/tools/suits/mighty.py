# BLUE, WHITE AND SILVER-GREY: an old-time airman's. A short blue leather flying jacket worn open, a smooth grey collar, ribbed grey cuffs, a white ribbed vest with his badge, a wide brown belt with a plain steel buckle, blue trousers
# with a white stripe, brown lace-up boots, his own bare hands (bigger, and stronger: suit.js), and a plain white pilot's scarf that streams out behind
from kit import *
BLUE, DARK, WHITE, GREY, HIDE, TAN, STEEL, THREAD = '#2a5796', '#142c54', '#f8fafc', '#a4afba', '#7c4f2d', '#74482a', '#c6ced6', '#dde5ed'; BARK = '#38210f'
R = np.radians
def waist(y, q): return 1 - 0.06 * np.exp(-((y - 1.06) / 0.10) ** 2) * np.abs(np.sin(q)) ** 1.5 - 0.05 * np.exp(-((y - 1.04) / 0.12) ** 2)
def make(B):
    S = Suit(B, 'mighty'); full = torso(B, np.linspace(1.0, 1.36, 15), nu=72, top=R(np.linspace(5, 64, 15)), fit=waist, off=0.0)
    # ---- the vest: white, ribbed, his badge in the middle of his chest
    q = np.linspace(-1.25, 1.25, 27); vest = torso(B, np.linspace(0.98, 1.36, 14), top=R(np.linspace(5, 60, 12)), thetas=q, fit=waist, off=-0.004, soft=(2.2, 1.6)); yv = vest[..., 1:2]; vest = (vest - [0, 0, -0.012]) * np.where(True, 1 - np.array([1, 0, 1]) * 0.16 * sm(1.055, 1.03, yv), 1) + [0, 0, -0.012]
    def dv(a):
        a.rib(WHITE, w=0.0062, deep=0.0009); a.lit(0.9, sm(0.32, 0.5, np.abs(a.U - 0.5)) * 1.0); y = a.X[..., 1]
        n = np.abs(y - 1.545); a.paint(GREY, 1 - sm(0.010, 0.0112, n)); a.lit(0.9, (1 - sm(0.010, 0.013, n)) * 0.5)
        for yy in (1.185, 1.165): d = np.abs(y - yy); a.paint(GREY, 1 - sm(0.0062, 0.007, d))
        v = a.vat(1.325); stamp(a, 'badge_mighty.png', 0.5, v, 0.175, raised=0.0022)
        a.hoop(0.5, v, 0.0885, STEEL)
    S.add('vest', vest, (560, 880), closed=False, draw=dv, flip=None, out=np.array([0, 1.3, -0.012]))
    # ---- the jacket's body: open at the front, cut short at the waist
    J = torso(B, np.r_[1.048, 1.056, np.linspace(1.075, 1.36, 13)], nu=84, top=R(np.r_[np.linspace(5, 58, 14)]), fit=waist, off=0.017, cap=0.202, soft=(2.0, 1.4)); yy = J[..., 1].mean(1); rows = len(J); gap = np.interp(np.arange(rows), [0, 4, 9, 14, 20, rows - 1], [0.50, 0.55, 0.62, 0.66, 0.70, 0.86])
    y = J[..., 1]; ang = np.linspace(0, 2 * np.pi, J.shape[1]); blouse = 0.010 * np.exp(-((y - 1.115) / 0.035) ** 2) * (0.75 + 0.35 * np.sin(ang * 9 + 1.3) * np.sin(ang * 4)); d = unit((J - [0, 0, -0.012]) * [1, 0, 1]); J = J + d * blouse[..., None]
    J = openfront(J, gap, 65, turn=0.012); J = hem(J, 0.013, 1, end=False)
    def dj(a):
        a.leather(BLUE, 1, shine=0.36); Y = a.X[..., 1]; X = a.X[..., 0]; back = a.X[..., 2] < 0; W = a.wide; vy = lambda y0: a.vat(y0)
        # (creases: over the waistband, and pulling from the arms)
        sh = a.col.shape[:2]; n = noise(sh, (sh[0] / 2.2, sh[1] / 26), 21); a.bump(0.0035 * n * np.exp(-((Y - 1.10) / 0.035) ** 2)); a.lit(1 + 0.13 * n * np.exp(-((Y - 1.10) / 0.035) ** 2)); n2 = noise(sh, (sh[0] / 7, sh[1] / 9), 22); a.bump(0.0032 * n2 * sm(0.09, 0.17, np.abs(X)) * sm(1.12, 1.25, Y)); a.lit(1 + 0.07 * n2 * sm(0.09, 0.17, np.abs(X)))
        # the waistband
        v1 = vy(1.088); 
        a.seam([(0, v1), (1, v1)], THREAD, 0.005, both=True); band = (Y < 1.087); a.lit(0.94, band * 1.0)
        for u in (0.27, 0.73):      # a strap and buckle either side
            for w0 in (-1, 1): a.piping([(u - 0.05, vy(1.07) + w0 * 0.011 / a.long), (u + 0.05, vy(1.07) + w0 * 0.011 / a.long)], DARK, 0.0016)
            a.rivet(u - 0.045, vy(1.07), 0.0045, STEEL); a.rivet(u + 0.045, vy(1.07), 0.0045, STEEL); r = np.maximum(np.abs((a.U - u) * W) - 0.013, np.abs((a.V - vy(1.07)) * a.long) - 0.0145); f = (np.abs(r) < 0.0026).astype(float); a.lit(0.6, np.exp(-(r / 0.004) ** 2) * 0.7); a.brass(STEEL, f); a.bump(0.002 * f)
        # the yoke across the back, the middle seam, the sides, and the seam round each arm
        yo = vy(1.435); a.seam([(0.30, vy(1.40)), (0.40, yo), (0.5, vy(1.425)), (0.60, yo), (0.70, vy(1.40))], THREAD, 0.0055); a.seam([(0.5, vy(1.088)), (0.5, vy(1.427))], THREAD, 0.005, both=False, k=0.0)
        for s in (-1, 1): a.seam([(0.5 + s * 0.215, vy(1.088)), (0.5 + s * 0.222, vy(1.33))], THREAD, 0.005, both=False)
        # his badge on the back, big, for whoever's left behind
        stamp(a, 'badge_mighty.png', 0.5, vy(1.262), 0.235, raised=0.0018); a.hoop(0.5, vy(1.262), 0.119, WHITE, 0.0028, 0.1, 0)
        # zips: down both fronts, steel teeth on a dark tape; and a slanted pocket each side
        e = np.minimum(a.U, 1 - a.U) * W; tp = (e > 0.012) & (e < 0.026); a.paint(DARK, sm(0.0125, 0.0135, e) * (1 - sm(0.025, 0.026, e))); t = (np.abs(e - 0.0175) < 0.0038) & ((a.T % 0.0052) < 0.0033); a.lit(0.5, (np.abs(e - 0.0175) < 0.0052) * 0.5); a.brass(STEEL, t.astype(float)); a.bump(0.0014 * t); a.seam([(0.029 / W, 0.0), (0.029 / W, 1.0)], THREAD, 0.0045, both=False); a.seam([(1 - 0.029 / W, 0.0), (1 - 0.029 / W, 1.0)], THREAD, 0.0045, both=False)
        for s in (-1, 1):
            p0, p1 = (0.5 + s * 0.375, vy(1.215)), (0.5 + s * 0.318, vy(1.125)); d, al, _ = a.line([p0, p1]); m = 1 - sm(0.0085, 0.0095, d); a.paint(DARK, m); a.lit(0.6, np.exp(-((d - 0.0095) / 0.003) ** 2) * 0.6); t = (d < 0.0036) & ((al % 0.0052) < 0.0033); a.brass(STEEL, t.astype(float)); a.bump(0.0012 * t); dd, al2, sd2 = a.line([p0, p1]); a.stitch(dd, al2, THREAD, 0.0125); a.rivet(p0[0], p0[1], 0.0052, STEEL)
    S.add('jacket', J, (1000, 620), closed=False, draw=dj, out=np.array([0, 1.3, -0.012]))
    # ---- the sleeves: leather, creased at the elbow, a patch on it, and a knitted cuff
    prof = lambda x: np.interp(x, [0.14, 0.20, 0.28, 0.36, 0.44, 0.51, 0.58, 0.65, 0.70, 0.72], [0.104, 0.094, 0.084, 0.077, 0.072, 0.070, 0.066, 0.059, 0.054, 0.053])
    def sway(x, q):      # (folds: rings that don't go all the way round, close together at the elbow)
        k = np.exp(-((x - 0.505) / 0.055) ** 2); f = np.sin(x * 210 + 1.1 * np.sin(q * 2 + 0.7)) * (0.45 + 0.55 * np.cos(q - 1.4)) * 0.0040 * k; g = np.sin(x * 95 + 1.6 * np.sin(q + 2.0)) * 0.0030 * np.exp(-((x - 0.33) / 0.10) ** 2) * (0.5 + 0.5 * np.cos(q + 0.4)); h = np.sin(x * 160 + 1.3 * np.sin(q * 2)) * 0.0024 * np.exp(-((x - 0.655) / 0.045) ** 2); return f + g + h
    xs = np.r_[np.linspace(0.150, 0.43, 15), np.linspace(0.445, 0.575, 14), np.linspace(0.59, 0.712, 9)]
    def dsl(a):
        a.leather(BLUE, 5, shine=0.36); x = np.abs(a.X[..., 0]); q = a.U * 2 * np.pi; sh = a.col.shape[:2]; f = np.sin(x * 210 + 1.1 * np.sin(q * 2 + 0.7)) * np.exp(-((x - 0.505) / 0.055) ** 2); a.lit(1 + 0.16 * f); n = noise(sh, (sh[0] / 34, sh[1] / 4), 31); a.bump(0.0020 * n * (0.35 + np.exp(-((x - 0.505) / 0.07) ** 2))); a.lit(1 + 0.08 * n); vx = lambda x0: float(np.interp(x0, x[:, 0], a.V[:, 0]))
        a.seam([(0.0, 0), (0.0, 1)], THREAD, 0.005, both=False); a.seam([(1.0, 0), (1.0, 1)], THREAD, 0.005, both=False); a.seam([(0.70, 0), (0.70, 1)], THREAD, 0.005, both=True, k=0.8); a.seam([(0, vx(0.197)), (0.25, vx(0.188)), (0.5, vx(0.176)), (0.75, vx(0.188)), (1, vx(0.197))], THREAD, 0.0055)
        # (the elbow's patch: at the back of the arm, where it wears)
        d = np.hypot((a.U - 0.86) * a.wide / 0.058, (a.V - vx(0.512)) * a.long / 0.085); r = (d - 1) * 0.07; m = 1 - sm(-0.001, 0.001, r); a.paint(DARK, m * 0.8); a.bump(0.0012 * m); a.lit(0.6, np.exp(-(r / 0.003) ** 2) * 0.6); th = np.arctan2((a.V - vx(0.512)) * a.long, (a.U - 0.86) * a.wide); a.stitch(np.abs(r + 0.0055), th * 0.07, THREAD)
        # a white band round the top of the arm, two thin ones either side: his stripes
        for x0, w0 in ((0.300, 0.0125), (0.323, 0.004), (0.277, 0.004)): d = np.abs(x - x0); m = 1 - sm(w0 - 0.0006, w0 + 0.0006, d); a.paint(hexc(WHITE) * (0.97 + 0.06 * fbm(sh, 14, 5)[..., None]), m); a.lit(0.6, np.exp(-((d - w0) / 0.0016) ** 2) * 0.6); a.bump(0.0007 * m)
        a.seam([(0, vx(0.690)), (1, vx(0.690))], THREAD, 0.004)
    cf = lambda x: np.interp(x, [0.690, 0.694, 0.702, 0.716, 0.732, 0.746, 0.755, 0.758, 0.752, 0.735], [0.050, 0.062, 0.070, 0.0735, 0.0735, 0.070, 0.061, 0.050, 0.042, 0.040]); cx = np.array([0.690, 0.694, 0.702, 0.716, 0.732, 0.746, 0.755, 0.758, 0.752, 0.735])
    def dkn(a): a.cloth(GREY, 7, thread=0.0016, shine=0.05); n = max(8, 2 * round(a.wide / 0.0066 / 2)); r = np.abs(np.sin(a.U * np.pi * n)); a.bump(0.0013 * r); a.lit(0.72 + 0.34 * r); k = np.abs(np.sin(a.T / 0.0034 * np.pi)); a.lit(0.95 + 0.07 * k); a.bump(0.0002 * k)      # (a knitted band)
    def cuffP(sd): c = np.array([cf(x) for x in cx]); cr = np.array([0.050, 0.0565, 0.0595, 0.0605, 0.0595, 0.0575, 0.0545, 0.049, 0.041, 0.039]); P = sleeve(B, sd, cx, lambda x: 0.05); m = P[:, :-1].mean(1, keepdims=True); d = unit(P - m); r2 = np.random.default_rng(3); l = ndi.gaussian_filter(r2.standard_normal((len(cx), 32)), 0.7, mode=('nearest', 'wrap')); l = np.c_[l, l[:, :1]]; return m + d * (cr[:, None] + 0.0006 * l)[..., None]
    for sd in 'LR':
        S.add('sleeve' + sd, sleeve(B, sd, xs, prof, nu=30, own=0.15, off=0.012, sway=sway), (560, 760), share=None if sd == 'L' else 'sleeveL', draw=dsl)
        S.add('cuff' + sd, cuffP(sd), (560, 170), share=None if sd == 'L' else 'cuffL', draw=dkn, out=None)
    # ---- the collar: smooth grey, a fat roll round the back of his neck and down both edges of the front
    top = J[-1]; n = J.shape[1]; right = J[::-1][:, 1][:22][::-1]; path = np.concatenate([J[13:-1, 1], J[-1, 1:-1], J[13:-1, -2][::-1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; k = 58; t = np.linspace(0, s[-1], k); path = np.stack([np.interp(t, s, path[:, i]) for i in range(3)], -1); path = ndi.gaussian_filter1d(path, 2.2, axis=0, mode='nearest'); f = t / s[-1]; bk = np.exp(-((f - 0.5) / 0.23) ** 4); cen = np.array([0, 1.33, -0.012]); outw = unit(path - cen); tang = unit(np.gradient(path, axis=0)); side = unit(np.cross(tang, outw)); side = side * np.sign((side * [0, 1, 0]).sum(-1) + 1e-6)[:, None] if False else side
    wd = mix(0.034, 0.042, bk) * (sm(0, 0.05, f) * sm(1, 0.95, f) * 0.75 + 0.25); th = mix(0.0165, 0.022, bk) * (sm(0, 0.05, f) * sm(1, 0.95, f) * 0.7 + 0.3); a0 = np.linspace(0, 2 * np.pi, 17); inward = unit(cen + [0, 0.24, 0.03] - path); lean = unit(outw * 0.72 + np.array([0, 1, 0]) * 0.25 * bk[:, None]); flat = unit(np.cross(tang, lean)); mid = path + lean * 0.016 + flat * 0.0 + np.array([0, 0.012, 0]) * bk[:, None]; r2 = np.random.default_rng(9); lump = ndi.gaussian_filter(r2.standard_normal((k, 16)), (0.7, 0.7), mode=('nearest', 'wrap')); lump = np.c_[lump, lump[:, :1]]; col = mid[:, None] + flat[:, None] * (np.cos(a0)[None] * (wd[:, None] + 0.0007 * lump))[..., None] + lean[:, None] * (np.sin(a0)[None] * (th[:, None] + 0.0007 * lump))[..., None]
    def dco(a): a.leather(GREY, 8, grain=0.5, shine=0.16, worn=0.25, crease=0.5); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.02 / a.px, 9)); [a.seam([(0, v), (1, v)], WHITE, 0.0045, both=False, k=0.6) for v in (0.12, 0.38)]
    S.add('collar', col.transpose(1, 0, 2), (1000, 200), closed=False, draw=dco, out=mid[None], w=lambda p, w: collar_w(B, p, w))
    # ---- the trousers: blue, a white stripe down the outside edged with grey
    def dt(a):
        a.cloth(BLUE, 12, shine=0.10); q = np.abs(np.sin((a.S + a.T) / 0.0036 * np.pi)); a.bump(0.00012 * q); a.lit(0.97 + 0.04 * q); y = a.X[..., 1]; sh = a.col.shape[:2]; n = noise(sh, (sh[0] / 40, sh[1] / 5), 41); k = np.exp(-((y - 0.545) / 0.05) ** 2) + 0.8 * np.exp(-((y - 0.80) / 0.05) ** 2) * (1 - sm(0.15, 0.45, np.minimum(a.U, 1 - a.U) * 2)); a.bump(0.0026 * n * k); a.lit(1 + 0.12 * n * k); d = np.abs((a.U - 0.5) * a.wide); m = 1 - sm(0.0165, 0.0175, d); a.paint(WHITE, m); a.lit(0.95 + 0.06 * q, m); a.bump(0.0006 * m); a.lit(0.65, np.exp(-((d - 0.018) / 0.002) ** 2) * 0.6); m2 = (1 - sm(0.0030, 0.0036, np.abs(d - 0.0215))); a.paint(GREY, m2); a.stitch(d, a.T, GREY, 0.0140); a.seam([(0.0, 0), (0.0, 1)], None); a.seam([(1.0, 0), (1.0, 1)], None)
    tights(S, B, dt)
    # ---- the belt: wide, thick brown hide, wider still at the back, steel studs along it
    def db(a):
        a.leather(TAN, 15, shine=0.42, worn=1.3); 
        for v in (0.15, 0.85): a.piping([(0, v), (1, v)], BARK, 0.0032)
        for v in (0.24, 0.76): d, al, _ = a.line([(0, v), (1, v)]); a.stitch(d, al, '#d9b98a', 0.0, long=0.006, gap=0.0024, thick=0.0011)
        for k in range(26): a.rivet((k + 0.5) / 26, 0.5, 0.0062, STEEL) if abs((k + 0.5) / 26 - 0.5) > 0.12 else None
        for k in range(26): a.rivet((k + 1.0) / 26, 0.34, 0.0032, STEEL), a.rivet((k + 1.0) / 26, 0.66, 0.0032, STEEL)
    fz = beltband(S, B, db, hw=lambda q: 0.043 + 0.016 * sm(0.55, 0.95, np.abs(q) / np.pi), hull=lambda q: ringhull(full, 1.03, q) * 0.93)
    # ---- its buckle: a plain steel plate, three lines across it as if it's going fast
    zf = fz + 0.004; pl = np.array([[0.0055, 0.0], [0.0055, 0.018], [0.0050, 0.027], [0.0066, 0.0290], [0.0070, 0.0325], [0.0050, 0.0365], [-0.004, 0.038]]); pr = lathe([0, 1.002, zf - 0.002], [0, 0, 1], pl, 40, a=[1, 0, 0]); pr[..., 0] *= 1.75; pr[..., 2] -= 1.9 * pr[..., 0] ** 2
    def dp(a):
        a.brass(STEEL, 1.0, 0.66); X, Y = a.X[..., 0], a.X[..., 1] - 1.002; r = np.hypot(X / 1.75, Y); a.lit(0.55, np.exp(-((r - 0.0278) / 0.0012) ** 2)); a.lit(1 + 0.05 * noise(a.col.shape[:2], (1, a.w / 6), 3))
        for y0, x0, x1 in ((0.0085, -0.018, 0.034), (0.0, -0.034, 0.030), (-0.0085, -0.024, 0.020)): d = np.maximum(np.abs(Y - y0) - 0.0021 * np.clip((X - x0) / (x1 - x0), 0.15, 1), np.maximum(x0 - X, X - x1)); m = 1 - sm(-0.0003, 0.0004, d); a.paint(BLUE, m); a.gloss(0.8, m, 0); a.bump(-0.0006 * m); a.lit(0.7, np.exp(-(d / 0.0007) ** 2) * 0.7)
    S.add('plate', pr, (360, 200), draw=dp, w=B.bone('pelvis') * 0.75 + B.bone('spine1') * 0.25, flip=None, out=np.array([0, 1.002, zf - 0.05]))
    # ---- the boots: brown hide, laced up the front, darker toes, heels and trim
    def dbt(a):
        a.leather(HIDE, 25, shine=0.34, worn=0.6, crease=1.2); Y, u = a.X[..., 1], a.U; front = np.abs(u - 0.5) * a.wide; vtop = 0.02; low = Y < 0.021; under = np.minimum(u, 1 - u)
        k = a.V; toe = sm(0.855, 0.862, k + 0.10 * (np.abs(u - 0.5) * 2) ** 2) * (~low); a.paint('#4e2e17', toe); a.gloss(0.5, toe); a.seam([(0.0, 0.76), (0.25, 0.835), (0.5, 0.86), (0.75, 0.835), (1.0, 0.76)], THREAD, 0.004, k=1.0)
        hl = (under < 0.17) & (k > 0.30) & (k < 0.60); m = ndi.gaussian_filter((hl & (Y < 0.105)).astype(float), 2); a.paint('#4e2e17', m); a.lit(0.6, np.exp(-((m - 0.5) / 0.3) ** 2) * 0.5 * (m > 0.02) * (m < 0.98))
        # (the tongue and the laces)
        tg = 1 - sm(0.0165, 0.0175, front); zone = (k < 0.74); a.lit(0.8, tg * zone); a.bump(-0.0016 * tg * zone); e = np.abs(front - 0.026); a.lit(0.7, np.exp(-((front - 0.0175) / 0.002) ** 2) * zone * 0.8)
        for s in (-1, 1): d = np.abs((u - 0.5) * a.wide - s * 0.030); a.stitch(d + (~zone) * 9, a.T, THREAD)
        n = 11; L = a.long * 0.70
        for i in range(n):
            v0 = 0.035 + i * 0.70 / n; dv2 = 0.70 / n; h = 0.0245 / a.wide
            for s in (-1, 1): a.piping([(0.5 - s * h, v0), (0.5 + s * h, v0 + dv2)], '#ddd2bd', 0.0026, shine=0.1)
            for s in (-1, 1): a.rivet(0.5 + s * h, v0, 0.0040, STEEL)
        a.piping([(0, 0.022), (1, 0.022)], BARK, 0.006, shine=0.3); a.seam([(0.0, 0.02), (0.0, 0.32)], THREAD, 0.004); a.seam([(1.0, 0.02), (1.0, 0.32)], THREAD, 0.004)
        sole = sm(0.0235, 0.0215, Y); a.paint('#241912', sole); a.gloss(0.12, sole); a.lit(0.6, np.exp(-((Y - 0.0235) / 0.002) ** 2) * 0.8)
    for sd in 'LR':
        b = boot(B, sd, top=0.375, rows=40, nu=32, off=0.007, leg=lambda y: 0.007 + 0.004 * sm(0.33, 0.375, y)); b = hem(b, 0.007, 1, end=False)
        S.add('boot' + sd, b, (480, 860), share=None if sd == 'L' else 'bootL', draw=dbt, out=ndi.gaussian_filter1d(b.mean(1), 2, axis=0)[:, None])
    # ---- the scarf: round his neck, and two long ends (moved by the game: suit.js)
    ph = np.linspace(0, 2 * np.pi, 41)[:-1]; 
    def loop(rx, rz, y, tilt, cz, r, sq, seed): c = np.stack([np.sin(ph) * rx, y + tilt * -np.cos(ph) + 0.006 * np.sin(ph * 3 + seed), np.cos(ph) * rz + cz], -1); P = tube(c, r * (1 + 0.10 * np.sin(ph * 5 + seed)), 14, close=True, squash=sq); q = np.linspace(0, 2 * np.pi, 15); f = 1 + 0.07 * np.sin(q * 3 + seed)[None, :, None]; m = np.concatenate([c, c[:1]])[:, None]; return m + (P - m) * f, m
    def dsc(a): a.cloth(WHITE, 45, thread=0.0010, shine=0.20); q = np.sin(a.U * 2 * np.pi * 3 + 0.8 * np.sin(a.V * 14)); a.bump(0.0018 * q); a.lit(0.96 + 0.05 * q);
    for i, L in enumerate((loop(0.092, 0.098, 1.592, 0.022, 0.024, 0.026, (1.0, 0.72), 0.4), loop(0.104, 0.112, 1.566, 0.034, 0.022, 0.025, (1.0, 0.70), 2.1))):
        S.add('wrap%d' % i, L[0], (150, 560), share=None if i == 0 else 'wrap0', draw=dsc, ao=0.6, out=L[1], w=lambda p, w: neck_w(B, p))
    for i, (L, W) in enumerate(((1.18, 0.118), (0.98, 0.118))):
        P, E = cloth(i, L, W, 22, 5, taper=lambda t: 0.62 + 0.38 * sm(0, 0.35, t))
        def dend(a):
            a.cloth(WHITE, 46, thread=0.0010, shine=0.20); sh = a.col.shape[:2]; n = noise(sh, (sh[0] / 5, sh[1] / 9), 47); a.bump(0.0010 * n); a.lit(0.98 + 0.04 * n); e = np.minimum(np.minimum(a.U, 1 - a.U) * a.wide, (1 - a.V) * a.long); a.lit(0.86, np.exp(-((e - 0.0075) / 0.0012) ** 2) * 0.9); a.bump(0.0005 * (e < 0.007))      # (silk, with a plain hem)
        S.add('end%d' % i, P, (150, 700), closed=False, share=None if i == 0 else 'end0', draw=dend, extra=E, w=B.bone('neck1'), flip=False, ao=0.0)
    # ---- your own: the gauntlet and the sleeve
    fp(S, B); return S
def collar_w(B, p, w): return w
def neck_w(B, p): q = p.P.reshape(-1, 3); w = np.broadcast_to(B.bone('chest'), (len(q), len(B.names))) * 1.0; y = q[:, 1]; k = sm(1.565, 1.64, y)[:, None]; n = B.bone('neck1', 'neck2'); return (w * (1 - 0.55 * k) + n * 0.55 * k).reshape(p.nv + 1, p.nu + 1, -1)
def fp(S, B):
    J = {k: np.array(v) for k, v in json.load(open(WORK + 'hand_joints.json')).items()}      # (no gloves: his own two hands, only bigger: suit.js)
    S.meta['bare'] = {'big': 1.2}
    # the sleeve: the knitted cuff, then leather, back to the elbow and out of sight (round the hand model's own wrist)
    wr = J['wrist']; d = unit(wr - J['middle-finger-phalanx-proximal']); up = unit(np.array([-1., 0, 0]) - d * (np.array([-1., 0, 0]) @ d)); sd = np.cross(d, up); al = np.array([-0.012, -0.006, 0.000, 0.004, 0.012, 0.024, 0.038, 0.050, 0.058, 0.062]); rr = np.array([0.034, 0.037, 0.0395, 0.0425, 0.0450, 0.0462, 0.0465, 0.0455, 0.0435, 0.0390]); q = np.arange(33) / 32 * 2 * np.pi
    r2 = np.random.default_rng(5); l = ndi.gaussian_filter(r2.standard_normal((len(al), 32)), 0.7, mode=('nearest', 'wrap')); l = np.c_[l, l[:, :1]] * 0.0006 * sm(0.034, 0.042, rr)[:, None]; ell = lambda k: np.stack([np.cos(q) * 0.88, np.sin(q)], -1); P = wr + d * al[:, None, None] + (up * (np.cos(q) * 0.88)[:, None] + sd * np.sin(q)[:, None])[None] * (rr[:, None] + l)[..., None]
    al2 = np.r_[0.052, 0.060, 0.070, np.linspace(0.082, 0.285, 22)]; r3 = np.interp(al2, [0.052, 0.07, 0.12, 0.2, 0.285], [0.0385, 0.0425, 0.0475, 0.0545, 0.060]); f = np.sin(al2[:, None] * 175 + 1.3 * np.sin(q * 2)[None]) * 0.0026 * np.exp(-((al2[:, None] - 0.105) / 0.05) ** 2) + np.sin(al2[:, None] * 120 + 1.5 * np.sin(q + 1)[None]) * 0.0022 * sm(0.13, 0.2, al2)[:, None]; P2 = wr + d * al2[:, None, None] + (up * (np.cos(q) * 0.9)[:, None] + sd * np.sin(q)[:, None])[None] * (r3[:, None] + f)[..., None]
    def d2(a): a.leather(BLUE, 57, shine=0.38, crease=1.3); n = noise(a.col.shape[:2], (a.h / 14, a.w / 4), 58); a.bump(0.0016 * n); a.lit(1 + 0.09 * n); a.seam([(0.0, 0), (0.0, 1)], THREAD, 0.004); a.seam([(1.0, 0), (1.0, 1)], THREAD, 0.004); a.seam([(0, 0.12), (1, 0.12)], THREAD, 0.004); a.seam([(0.30, 0.12), (0.30, 1)], THREAD, 0.004, both=True)
    S.sleeve([('fcuff', P, (560, 170), 'cuffL'), ('farm', P2, (480, 420), d2)])
