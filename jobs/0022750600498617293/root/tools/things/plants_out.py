# TEWKES ROAD'S PLANTS (leaves.py): the front bed's big spruce, hydrangea, box balls and photinia, the golden privet, the cherry trees in their stone ring, the
# shrubs by the fence, jasmine for the trellis, box cones, a cordyline, what's in the hanging baskets and pots; and light ones for next door's gardens
#   python plants_out.py [id ...]      (no waiting: it's only shapes. The sheet of leaves has to be there: python leaves.py sheet)
from leaves import *
MADE = {}
def plant(id):
    def deco(fn): MADE[id] = fn; return fn
    return deco
def lumps(seed, n=9, deep=0.16):
    """a soft lumpy shape for a bush: fn(directions) -> how far out"""
    g = np.random.default_rng(seed); C = g.normal(size=(n, 3)); C /= np.linalg.norm(C, axis=1)[:, None]; return lambda D: 1 - deep + deep * 1.25 * np.clip(np.max(np.asarray(D) @ C.T, 1) * 1.6 - 0.6, 0, 1)


# ------------------------------------------------------------------ the front bed
@plant('out-spruce')
def spruce():
    """4.5 m of Norway spruce (it stands on the bed): whorls of drooping branches turned up at their tips, each a long spray with fingers down both sides"""
    P = Plant(11); H = 4.42; Rb = 1.36; P.stem([(0, 0, 0), (0.01, H * 0.5, 0), (0, H, 0)], [0.10, 0.055, 0.012], 'bark-spruce', 6, 0.5); R = lambda y: Rb * (1 - y / H) ** 0.92 + 0.07; tiers = 25
    for j in range(9):      # (the dark in the middle of it)
        y0, y1 = 0.12 + j * 0.47, 0.12 + (j + 1) * 0.47 + 0.1; a, b = R(y0) * 0.6, R(min(H, y1)) * 0.42; n = 9
        for i in range(n): t0, t1 = (i + j * 0.5) / n * TAU, (i + 1 + j * 0.5) / n * TAU; q = [V(math.cos(t) * r, y, math.sin(t) * r) for t, r, y in ((t0, a, y0), (t1, a, y0), (t1, b, y1), (t0, b, y1))]; m = lambda t: V(math.cos(t), 0.25, math.sin(t)); P.patch(q[0], q[1], q[2], 'mass-spruce', m(t0), m(t1), m(t1), m((t0 + t1) / 2)); P.patch(q[0], q[2], q[3], 'mass-spruce', m(t0), m(t1), m(t0), m((t0 + t1) / 2))
    for t in range(tiers):
        f = (t / (tiers - 1)) ** 0.93; y = 0.30 + f * (H - 0.52); r = R(y - 0.1); n = max(5, round(5 + 9.5 * (1 - f)))
        for i in range(n):
            a = (i + P.r(-0.22, 0.22)) / n * TAU + t * 2.39996; L = r * P.r(0.88, 1.12); d = V(math.cos(a), 0, math.sin(a)); s = V(-math.sin(a), 0, math.cos(a)); drop = 0.30 * (1 - f * 0.75) + P.r(-0.04, 0.04); yy = y + P.r(-0.05, 0.05); W = L * P.r(0.34, 0.46) + 0.05
            at = lambda u, w: d * (L * u) + s * w + V(0, yy - drop * L * (u ** 1.15) + 0.20 * L * max(0, u - 0.55) ** 1.4 - abs(w) * 0.42, 0); tone = 'spray-1' if P.r() < 0.45 + f * 0.2 else 'spray-0'; U = [0.12, 0.5, 0.82, 1.0]; ws = [W * 0.16, W * 0.42, W * 0.27, 0.0]; rows = []
            for u, w in zip(U, ws): o = d * (0.35 + u * 0.5) + V(0, 0.8, 0); rows.append([P.vert(at(u, x), o + s * (x * 3), P.uv(tone, u, 0.5 + 0.5 * k)) for x, k in ((-w, -0.9), (0, 0), (w, 0.9))])
            for A, B in zip(rows, rows[1:]):
                for q in (0, 1): P.tri(A[q], A[q + 1], B[q + 1], V(0, 1, 0) + d * 0.4); P.tri(A[q], B[q + 1], B[q], V(0, 1, 0) + d * 0.4)
            k = 5 if L > 0.75 else 4 if L > 0.4 else 2      # (its fingers)
            for j in range(k):
                for w in (-1, 1): u = 0.34 + (j + P.r(0, 0.6)) / k * 0.58; l = (1.12 - u) * L * P.r(0.42, 0.6) + 0.05; P.leaf(at(u, 0), d * 0.8 + s * w * P.r(0.7, 1.0) - V(0, 0.22, 0), l, l * 0.42 + 0.02, 'spray-1' if P.r() < 0.6 else 'spray-0', out=d * 0.6 + V(0, 0.8, 0), fold=-0.5, soft=0.6, wide=0.42)
    for j in range(5): a = j * 2.4; P.leaf((0, H - 0.12 + j * 0.02, 0), (math.cos(a) * 0.35, 1, math.sin(a) * 0.35), 0.26, 0.07, 'spray-1', out=(math.cos(a), 0.6, math.sin(a)), soft=0.7)
    return P
@plant('out-hydrangea')
def hydrangea():
    """a big mophead: large saw-edged leaves and two dozen pink heads of flowers all over the top of it"""
    P = Plant(3); c, r = V(0, 0.60, 0), V(0.68, 0.52, 0.68); fn = lumps(2, 11, 0.14)
    for j in range(9): a = j * 2.4; P.stem([(math.cos(a) * 0.08, 0, math.sin(a) * 0.08), (math.cos(a) * 0.2, 0.25, math.sin(a) * 0.2), (math.cos(a) * 0.4, 0.5, math.sin(a) * 0.4)], [0.011, 0.009, 0.006], 'bark', 4)
    P.heart(c, r * 0.80, 'mass-hydrangea', 1, 0.05, lambda m: m[1] > 0.10, fn); P.around(c, r * 0.98, 300, 'hydrangea', 0.150, 0.105, (0, 3), 0.24, lambda p: p[1] > 0.06, 0.5, fn=fn, droop=0.25, fold=0.3)
    n = 34
    for j in range(n):
        y = 1 - (j + 0.5) / n * 1.12; a = j * 2.39996; q = math.sqrt(max(0, 1 - y * y)); D = V(math.cos(a) * q, y, math.sin(a) * q); o = unit(D + V(0, 0.35, 0)); R = P.r(0.075, 0.105); m = c + D * r * float(fn(D[None])[0]) * 1.02 + o * 0.02; k = int(P.r(0, 2.99)); Dc, F = ico(1); X = unit(np.cross(o, V(0.3, 0.1, 1))); Z = np.cross(X, o); M = np.stack([X, o, Z]); Q = Dc * (1 + (P.g.random(len(Dc)) - 0.5) * 0.16)[:, None] * (R, R * 0.72, R)
        for f in F:
            if Q[f][:, 1].mean() < -0.25 * R: continue
            W = Q[f] @ M + m; P.patch(*W, f'pink-{max(0, k - (Q[f][:, 1].mean() < 0.15 * R))}', *(Dc[f] @ M), Dc[f].mean(0) @ M)
    return P
def ball(seed, r, kind, L, W, n, flat=0.94, sub=1, tones=(1, 3), depth=0.12, deep=0.05, up=0.35):
    P = Plant(seed); c = V(0, r * flat, 0); fn = lumps(seed, 14, deep); P.heart(c, (r * 0.95, r * flat * 0.95, r * 0.95), 'mass-' + kind, sub, 0.02, None, fn); P.around(c, (r, r * flat, r), n, kind, L, W, tones, depth, lambda p: p[1] > 0.01, up, fn=fn); return P
@plant('out-boxball')
def boxball(): return ball(5, 0.36, 'box', 0.044, 0.026, 380)
@plant('out-photinia')
def photinia():
    """red at the top where it's new, green lower down inside"""
    P = Plant(8); c = V(0, 0.50, 0); fn = lumps(6, 10, 0.2); r = V(0.44, 0.48, 0.44)
    for j in range(6): a = j * 2.4; P.stem([(math.cos(a) * 0.03, 0, math.sin(a) * 0.03), (math.cos(a) * 0.12, 0.3, math.sin(a) * 0.12), (math.cos(a) * 0.25, 0.75, math.sin(a) * 0.25)], [0.010, 0.008, 0.004], 'bark', 4)
    P.heart(c - (0, 0.05, 0), r * 0.72, 'mass-photinia', 1, 0.08, lambda m: m[1] > 0.12, fn); P.around(c - (0, 0.08, 0), r * 0.9, 90, 'shrub', 0.085, 0.04, (0, 2), 0.3, lambda p: 0.05 < p[1] < 0.55, 0.3, fn=fn); P.around(c, r, 330, 'photinia', 0.095, 0.042, (0, 3), 0.25, lambda p: p[1] > 0.16, 0.7, fn=fn, droop=0.12); return P


# ------------------------------------------------------------------ hedges and shrubs
def privet(seed, L=1.18, W=0.62, H=1.44, n=600):
    """a length of clipped golden privet, its front (+z) and its top covered; its ends run into the next one"""
    P = Plant(seed); nx, ny = 7, 6; g = P.g; J = g.normal(0, 0.028, (nx + 1, ny + 9, 3))
    prof = [(W / 2 * k, y) for y, k in ((0.02, 0.72), (0.18, 0.92), (0.45, 1.0), (0.75, 1.0), (1.02, 0.97), (1.25, 0.86), (1.38, 0.55))] + [(0.0, H), (-W * 0.30, 1.36), (-W * 0.46, 1.18), (-W * 0.5, 0.5)]      # (across it: front bottom, up, over the top, down the back)
    G = [[V((i / nx - 0.5) * L, y * H / 1.44, z) + (J[i, j] * (0 if i in (0, nx) else 1, 1, 1) if i not in (0, nx) else V(0, 0.012 * math.sin(j * 2.1), 0.016 * math.sin(j * 1.7))) for i in range(nx + 1)] for j, (z, y) in enumerate(prof)]; N = []
    for j in range(len(prof)): a, b = prof[max(0, j - 1)], prof[min(len(prof) - 1, j + 1)]; N.append(unit(V(0, -(b[0] - a[0]), b[1] - a[1])))
    for j in range(len(prof) - 1):
        for i in range(nx):
            if j >= 8 and i % 1: continue
            a, b, c, d = G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]; o = N[j] + N[j + 1]; P.patch(a, b, c, 'mass-privet', N[j], N[j], N[j + 1], o); P.patch(a, c, d, 'mass-privet', N[j], N[j + 1], N[j + 1], o)
    seg = [math.dist(prof[j], prof[j + 1]) for j in range(len(prof) - 1)]; tot = sum(seg[:9])
    for k in range(n):
        u = (k * 0.618034) % 1; v = ((k + 0.5) / n) * tot; j = 0
        while v > seg[j]: v -= seg[j]; j += 1
        f = v / seg[j]; i = min(nx - 1, int(u * nx)); w = u * nx - i; p = (G[j][i] * (1 - w) + G[j][i + 1] * w) * (1 - f) + (G[j + 1][i] * (1 - w) + G[j + 1][i + 1] * w) * f; o = unit(N[j] * (1 - f) + N[j + 1] * f); hi = min(1, p[1] / H); q = P.r(); z = P.r(0.8, 1.3)
        P.leaf(p + o * (0.05 * q - 0.02), o * P.r(0.4, 1.1) + (g.random(3) - 0.5) * 1.8 + V(0, 0.55, 0), 0.066 * z, 0.036 * z, f'privet-{int(np.clip(round(q * 1.6 + hi * 1.7 + P.r(-0.6, 0.5)), 0, 3))}', out=o, up=o + (g.random(3) - 0.5))
    return P
@plant('out-privet-1')
def privet1(): return privet(21)
@plant('out-privet-2')
def privet2(): return privet(22)
def shrub(seed, kind, r, h, n, L, W, tones=(0, 3), deep=0.24, stems=7, up=0.7, droop=0.1, depth=0.3, arch=0):
    """a loose shrub: stems from the ground, a heart that's not quite solid, sprigs sticking out"""
    P = Plant(seed); c = V(0, h * 0.54, 0); R = V(r, h * 0.48, r); fn = lumps(seed, 9, deep); g = P.g
    for j in range(stems): a = j * 2.4; P.stem([(math.cos(a) * r * 0.1, 0, math.sin(a) * r * 0.1), (math.cos(a) * r * 0.3, h * 0.35, math.sin(a) * r * 0.3), (math.cos(a) * r * 0.62, h * 0.72, math.sin(a) * r * 0.62)], [0.012, 0.009, 0.004], 'bark', 4)
    P.heart(c, R * 0.76, 'mass-' + kind, 1, 0.1, lambda m: m[1] > h * 0.10, fn); P.around(c, R, n, kind, L, W, tones, depth, lambda p: p[1] > 0.02, up, fn=fn, droop=droop)
    for j in range(9):      # (this year's shoots)
        a, y = j * 2.39996 + 0.5, P.r(0.25, 0.95); q = math.sqrt(1 - y * y); D = V(math.cos(a) * q, y, math.sin(a) * q); p = c + D * R * float(fn(D[None])[0]) * 0.86; d = unit(D + V(0, 0.9, 0)); l = P.r(0.5, 0.9) * r * 0.45; P.stem([p, p + d * l], [0.004, 0.002], 'twig', 3)
        for k in range(6): f = 0.25 + k * 0.15; s = unit(np.cross(d, V(math.cos(k * 2.4), 0.3, math.sin(k * 2.4)))); P.leaf(p + d * l * f, d * 0.7 + s, L * (1.05 - f * 0.3), W * (1.05 - f * 0.3), f'{kind}-{2 + (k > 2)}', out=D, up=d + D)
    return P
@plant('out-shrub-1')
def shrub1(): return shrub(31, 'shrub', 0.44, 0.74, 330, 0.078, 0.040)
@plant('out-shrub-2')
def shrub2(): return shrub(32, 'jasmine', 0.42, 0.80, 380, 0.070, 0.032, up=0.9)
@plant('out-shrub-3')
def shrub3(): return shrub(33, 'tree', 0.46, 0.66, 300, 0.085, 0.048, deep=0.2)


# ------------------------------------------------------------------ the cherry trees
@plant('out-cherry')
def cherry():
    """a little standard cherry: a clear trunk, a goblet of branches, its leaves in clouds with the sky between them. 2.75 m"""
    P = Plant(41); g = P.g; P.stem([(0, -0.02, 0), (0.012, 0.10, 0), (0.0, 0.7, 0.012), (0.03, 1.32, 0.0)], [0.078, 0.056, 0.047, 0.050], 'bark', 8, 0.5); top = V(0.03, 1.30, 0); ends = []
    for j in range(6):
        a = j * TAU / 6 + P.r(-0.25, 0.25); l = P.r(0.55, 0.78); d = V(math.cos(a), 0, math.sin(a)); m = top + d * l * 0.45 + V(0, l * 0.62, 0); e = top + d * l + V(0, l * 1.05 + P.r(-0.1, 0.12), 0); P.stem([top, m, e], [0.032, 0.021, 0.009], 'bark', 5, 0.5); ends.append((e, 1.0))
        for w in (-1, 1): q = m + V(d[0] * 0.25 - d[2] * w * 0.36, P.r(0.18, 0.34), d[2] * 0.25 + d[0] * w * 0.36); P.stem([m, (m + q) / 2 + V(0, 0.04, 0), q], [0.014, 0.010, 0.005], 'bark', 4, 0.5); ends.append((q, 0.78)) if j % 2 or w > 0 else None
    ends += [(top + V(0.02, 1.05, 0.03), 1.1), (top + V(-0.12, 0.72, 0.1), 0.95), (top + V(0.16, 0.66, -0.1), 0.9)]; P.stem([top, top + V(0, 0.5, 0.02), top + V(0.02, 1.0, 0.03)], [0.03, 0.018, 0.007], 'bark', 5, 0.5); cen = top + V(0, 0.55, 0)
    for j, (e, k) in enumerate(ends):
        r = V(0.30, 0.23, 0.30) * k; fn = lumps(100 + j, 6, 0.22); P.heart(e, r * 0.62, 'mass-tree', 0, 0.12, None, fn); od = unit(e - cen + V(0, 0.1, 0))
        P.around(e, r, int(62 * k), 'tree', 0.112, 0.060, (0, 3), 0.45, None, 0.3, fn=fn, droop=0.3)
    return P


# ------------------------------------------------------------------ climbing, clipped and potted
@plant('out-jasmine')
def jasmine():
    """winter jasmine all over a trellis 2.18 m wide and 1.6 m high: its own twining stems, leaves off them, a scatter of white stars. It lies against z = 0, its front to +z"""
    P = Plant(51); g = P.g; W, H = 2.18, 1.62
    for j in range(13):
        x = (j % 5 - 2) * 0.44 + P.r(-0.1, 0.1); y = 0.0; a = P.r(0.25, 0.75) * (1 if j % 2 else -1) + (0.0); Q = [V(x, y, 0.035)]; n = int(P.r(7, 12))
        for i in range(n): a = np.clip(a + P.r(-0.6, 0.6), -1.25, 1.25); x += math.sin(a) * 0.17; y += math.cos(a) * 0.17; Q.append(V(np.clip(x, -W / 2 + 0.05, W / 2 - 0.05), min(y, H - 0.02), 0.03 + 0.03 * (i % 2)))
        P.stem(Q, [0.008 * (1 - i / len(Q)) + 0.0025 for i in range(len(Q))], 'twig', 3)
        for i in range(1, len(Q)):
            for k in range(5): p = Q[i - 1] + (Q[i] - Q[i - 1]) * P.r() + V(P.r(-0.09, 0.09), P.r(-0.07, 0.07), P.r(0.005, 0.06)); L = P.r(0.07, 0.10); P.leaf(p, (P.r(-1, 1), P.r(-0.5, 0.9), P.r(0.05, 0.5)), L, L * 0.46, f'jasmine-{int(P.r(0.4, 3.6))}', out=(P.r(-0.3, 0.3), 0.25, 1), up=(P.r(-0.6, 0.6), 0.5, 1), droop=0.15)
            if i % 2 == 0 and P.r() < 0.8: P.flower(Q[i] + V(P.r(-0.06, 0.06), P.r(-0.04, 0.06), 0.075), (P.r(-0.4, 0.4), 0.2, 1), 0.020, 'star')
    return P
@plant('out-boxcone')
def boxcone():
    """a clipped cone of box, 0.85 m, for a planter (the earth in the pot with it)"""
    P = Plant(61); H = 0.86; n = 10; R = lambda y: 0.225 * (1 - (y / H)) ** 0.85 + 0.018; P.disc((0, 0, 0), 0.198, 'soil', 4, 0.01); P.stem([(0, 0, 0), (0, 0.12, 0)], 0.014, 'bark', 5); ys = [0.045, 0.13, 0.27, 0.42, 0.57, 0.71, 0.82]; g = P.g; rows = []
    for j, y in enumerate(ys): rr = R(y) * (0.72 if j == 0 else 0.95); rows.append([(V(math.cos(a) * rr * k, y, math.sin(a) * rr * k), V(math.cos(a), 0.3 if j else -0.5, math.sin(a))) for i in range(n) for a, k in [((i + j * 0.5) / n * TAU, 1 + P.r(-0.05, 0.05))]])
    for A, B in zip(rows, rows[1:]):
        for i in range(n): (a, na), (b, nb), (c, nc), (d, nd) = A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]; P.patch(a, b, d, 'mass-box', na, nb, nd, na + nb); P.patch(b, c, d, 'mass-box', nb, nc, nd, nb + nc)
    for i in range(n): P.patch(rows[-1][i][0], rows[-1][(i + 1) % n][0], V(0, H, 0), 'mass-box', rows[-1][i][1], rows[-1][(i + 1) % n][1], V(0, 1, 0), rows[-1][i][1])
    for k in range(400): f = 1 - math.sqrt((k + 0.5) / 400); y = 0.05 + f * (H - 0.06); a = k * 2.39996; o = V(math.cos(a), 0.32, math.sin(a)); q = P.r(); P.leaf(V(math.cos(a) * R(y), y, math.sin(a) * R(y)) - o * 0.018 * (1 - q), o * P.r(0.3, 1) + (g.random(3) - 0.5) * 1.8 + V(0, 0.4, 0), 0.036 * P.r(0.8, 1.2), 0.022, f'box-{int(np.clip(round(q * 1.8 + f + P.r(0, 1)), 0, 3))}', out=o, up=o + (g.random(3) - 0.5))
    return P
@plant('out-cordyline')
def cordyline():
    """a cabbage palm: a corky stem and a burst of long straps, the oldest bent right over. (its earth at nought)"""
    P = Plant(71); P.disc((0, 0, 0), 0.205, 'soil', 10, 0.015); P.stem([(0, -0.02, 0), (0.008, 0.18, 0), (0.0, 0.36, 0.006)], [0.040, 0.030, 0.034], 'bark', 7, 0.3); n = 54
    for j in range(n):
        f = (j + 0.5) / n; a = j * 2.39996; el = math.radians(88 - 92 * f ** 1.25 + P.r(-6, 6)); L = P.r(0.62, 0.80) * (0.85 + 0.25 * math.sin(f * 3)); d = V(math.cos(a), 0, math.sin(a)); s = V(-math.sin(a), 0, math.cos(a)); base = V(0, 0.36 - 0.09 * f, 0) + d * 0.022; bend = 0.25 + 1.0 * f; w = 0.0155; pts = []; e = el; p = base; K = 4
        for k in range(K + 1): pts.append((p.copy(), e)); p = p + (d * math.cos(e) + V(0, math.sin(e), 0)) * L / K; e -= bend / K * (0.5 + k * 0.45)
        rows = []; cell = f'strap-{0 if f > 0.8 else 2 if f < 0.25 else 1}'
        for k, (q, e) in enumerate(pts): t = k / K; ww = w * (0.75, 1.05, 1.0, 0.72, 0.03)[k]; up = V(0, math.cos(e), 0) - d * math.sin(e); rows.append([P.vert(q + s * x * ww + up * abs(x) * ww * 0.45, up + d * 0.25 - s * x * 0.4, P.uv(cell, 0.5 + 0.5 * x, 1 - t)) for x in (-1, 0, 1)])
        for A, B in zip(rows, rows[1:]):
            for q in (0, 1): o = V(0, 1, 0) + d * 0.3; P.tri(A[q], A[q + 1], B[q + 1], o); P.tri(A[q], B[q + 1], B[q], o) if B is not rows[-1] or q == 0 else None
    return P
@plant('out-basket-plant')
def basketplant():
    """what's in a hanging basket: trailing ivy, geraniums red, pink and white. (the basket's rim at nought)"""
    P = Plant(81); g = P.g; P.disc((0, -0.02, 0), 0.19, 'soil', 9, 0.03); c = V(0, 0.05, 0); r = V(0.23, 0.17, 0.23); fn = lumps(9, 8, 0.2); P.heart(c, r * 0.75, 'mass-shrub', 1, 0.1, lambda m: m[1] > -0.02, fn); P.around(c, r, 170, 'shrub', 0.062, 0.050, (0, 3), 0.3, lambda p: p[1] > -0.03, 0.6, fn=fn)
    for j in range(9):
        a = j * TAU / 9 + P.r(-0.2, 0.2); d = V(math.cos(a), 0, math.sin(a)); l = P.r(0.2, 0.42); Q = [d * 0.17 + V(0, 0.0, 0), d * 0.225 + V(0, -0.02, 0), d * 0.235 + V(0, -l * 0.55, 0), d * 0.215 + V(0, -l, 0)]; P.stem(Q, [0.003, 0.003, 0.0025, 0.0015], 'twig', 3)
        for k in range(8): f = k / 7.0; y = -l * f; s = V(-d[2], 0, d[0]) * (1 if k % 2 else -1); z = 0.052 * (1.1 - f * 0.45); P.leaf(d * (0.232 - 0.015 * f) + V(0, y, 0), s * 0.8 + V(0, -0.5, 0) + d * 0.3, z, z * 0.95, f'ivy-{int(P.r(0.5, 3.4))}', out=d + V(0, 0.2, 0), up=d + V(0, 0.4, 0), wide=0.35)
    for j in range(15): y = 1 - (j + 0.5) / 15 * 0.95; a = j * 2.39996; q = math.sqrt(1 - y * y); D = V(math.cos(a) * q, y, math.sin(a) * q); p = c + D * r * 1.06 + V(0, 0.015, 0); k = ['red', 'white', 'rose'][j % 3]; [P.flower(p + (g.random(3) - 0.5) * 0.02 + V(0, 0.006 * i, 0), D + (g.random(3) - 0.5) * 0.9, P.r(0.021, 0.026), k) for i in range(2)]
    return P
@plant('out-potbush')
def potbush():
    P = ball(91, 0.26, 'shrub', 0.062, 0.036, 230, 0.9, 1, (0, 3), 0.25, 0.16, 0.6); P.move((0, 0.03, 0)); P.disc((0, 0, 0), 0.215, 'soil', 10, 0.01); P.stem([(0, 0, 0), (0, 0.1, 0)], 0.014, 'bark', 5); return P
@plant('out-littleplant')
def littleplant():
    """a small evergreen with a few white flowers, for the little planters and the stand"""
    P = Plant(95); g = P.g; P.disc((0, 0, 0), 0.105, 'soil', 8, 0.012); c = V(0, 0.09, 0); r = V(0.14, 0.12, 0.14); fn = lumps(4, 7, 0.2); P.heart(c, r * 0.7, 'mass-jasmine', 0, 0.1, None, fn); P.around(c, r, 120, 'jasmine', 0.052, 0.026, (0, 3), 0.35, lambda p: p[1] > 0.0, 0.8, fn=fn)
    for j in range(7): y = 0.95 - j * 0.09; a = j * 2.39996; q = math.sqrt(1 - y * y); D = V(math.cos(a) * q, y, math.sin(a) * q); P.flower(c + D * r * 1.05, D + V(0, 0.3, 0), 0.017, 'white')
    return P


# ------------------------------------------------------------------ over the road and next door: seen from the road or over a fence
def far(seed, kind, n, L, W, top=None):
    P = Plant(seed); r = 0.5; c = V(0, r * 0.88, 0); fn = lumps(seed, 8, 0.2); R = V(r, r * 0.9, r); P.heart(c, R * 0.84, 'mass-' + kind, 0, 0.1, None, fn); P.around(c, R, n, kind, L, W, (0, 3), 0.25, lambda p: p[1] > 0.02, 0.5, fn=fn)
    if top:
        for j in range(11): y = 1 - (j + 0.5) / 11 * 0.95; a = j * 2.39996; q = math.sqrt(1 - y * y); D = V(math.cos(a) * q, y, math.sin(a) * q); P.heart(c + D * R * 0.97, (0.105, 0.085, 0.105), f'{top}-{j % 3}', 0, 0.05, lambda m, p=c + D * R * 0.97, D=D: np.dot(m - p, D + V(0, .3, 0)) > -0.03)
    return P
@plant('out-far-green')
def fargreen(): return far(201, 'shrub', 46, 0.20, 0.115)
@plant('out-far-box')
def farbox(): return far(202, 'box', 46, 0.17, 0.11)
@plant('out-far-red')
def farred(): return far(203, 'photinia', 46, 0.21, 0.10)
@plant('out-far-pink')
def farpink(): return far(204, 'hydrangea', 36, 0.20, 0.14, 'pink')
@plant('out-far-tree')
def fartree():
    """a garden tree, 5.2 m"""
    P = Plant(210); P.stem([(0, 0, 0), (0.05, 1.2, 0), (0, 2.7, 0.05)], [0.24, 0.17, 0.13], 'bark', 7, 1.0); g = P.g; top = V(0, 2.6, 0)
    for j in range(11):
        y = 1 - (j + 0.5) / 11 * 1.55; a = j * 2.39996; q = math.sqrt(max(0, 1 - y * y)); D = V(math.cos(a) * q, y, math.sin(a) * q); e = V(0, 3.55, 0) + D * (1.12, 1.05, 1.12)
        if j < 6: P.stem([top, top * 0.45 + e * 0.55 + V(0, 0.1, 0), e], [0.075, 0.05, 0.02], 'bark', 4, 1.0)
        r = V(0.68, 0.52, 0.68) * P.r(0.85, 1.15); fn = lumps(300 + j, 6, 0.2); P.heart(e, r * 0.72, 'mass-tree', 0, 0.12, None, fn); P.around(e, r, 15, 'tree', 0.36, 0.21, (0, 3), 0.35, None, 0.3, fn=fn, droop=0.3)
    P.heart((0, 3.5, 0), (0.7, 0.7, 0.7), 'mass-tree', 0, 0.15); return P

@plant('out-wreath')
def wreath():
    """for the neighbours' front doors: sprigs of spruce all one way round, red berries and a red bow. Its back's at nought, its middle too"""
    P = Plant(220); R = 0.125; ring = [(math.cos(j * TAU / 10) * R, math.sin(j * TAU / 10) * R, 0.022) for j in range(11)]; P.stem(ring, 0.022, 'mass-spruce', 4)
    for q, (w, z, L, n) in enumerate(((0.75, 0.012, 0.088, 15), (-0.75, 0.014, 0.078, 14), (0.05, 0.036, 0.080, 14))):
        for j in range(n): a = (j + P.r(-0.2, 0.2)) / n * TAU + q * 0.2; o = V(math.cos(a), math.sin(a), 0); t = V(-math.sin(a), math.cos(a), 0); P.leaf(o * R + V(0, 0, z), t + o * w + V(0, 0, 0.30), L * P.r(0.9, 1.15), 0.050, 'spray-1' if P.r() < 0.6 else 'spray-0', out=o * w * 0.5 + V(0, 0.2, 1), up=(0, 0, 1), fold=0.3)
    for a in (0.5, 1.4, 2.3, 3.4, 5.9): P.heart((math.cos(a) * R, math.sin(a) * R, 0.056), 0.0115, 'red', 0, 0.0)
    b = V(0, -R, 0.060)
    for s in (-1, 1):      # (the bow: two loops, two tails, the knot)
        P.leaf(b, (s, 0.32, 0.25), 0.088, 0.058, 'photinia-2', out=(0, 0, 1), up=(0, 0.3, 1), wide=0.62); P.leaf(b - (0, 0, 0.006), (s, 0.05, 0.05), 0.080, 0.044, 'photinia-1', out=(0, 0, 1), up=(0, 0.3, 1), wide=0.62); P.leaf(b - (0, 0, 0.004), (s * 0.42, -1, 0), 0.105, 0.034, 'photinia-2', out=(0, 0, 1), up=(0, 0, 1), wide=0.75)
    P.heart(b + (0, 0, 0.004), 0.013, 'photinia-3', 0, 0.0); return P


if __name__ == '__main__':
    for i in (sys.argv[1:] or list(MADE)): MADE[i]().save(i)
