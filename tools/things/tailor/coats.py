# THE COATS IN THE HALL AT TEWKES ROAD (tc-hall): Nan's navy wool one, a waxed jacket, a charcoal duffle and a quilted jacket, on their board of brass hooks.
from tailor import *
HOOKS, RAIL, WALL = (-0.27, -0.09, 0.09, 0.27), 0.980, -0.10; FACE = -0.092
def narrow(L): return [(0.055, 0.78), (0.15, 0.66), (0.28, 0.47), (0.45, 0.44), (L - 0.02, 0.42)]
def navy(x): g = top(L=0.697, chest=0.262, hem=0.280, sw=0.192, vee=0.23, left=True, stiff=0.74, ahead=0.035, bicep=0.315, cuff=0.245, sleeve=0.455, at=(x, RAIL - 0.02, 0), seed=1); buttoned(g, (0.250, 0.380, 0.510)); framed(g, narrow(0.697)); return g
def waxed(x): g = top(L=0.625, chest=0.275, hem=0.285, sw=0.200, nf=0.075, over=0.014, stiff=0.66, ahead=0.035, bicep=0.325, cuff=0.255, sleeve=0.465, at=(x, RAIL - 0.02, 0), seed=2); framed(g, narrow(0.66)); buttoned(g, (0.36, 0.48, 0.60)); return g
def duffle(x):
    g = top(L=0.828, chest=0.280, hem=0.300, sw=0.205, nf=0.085, over=0.040, stiff=0.84, thick=0.010, ahead=0.035, bicep=0.335, cuff=0.270, sleeve=0.465, at=(x, RAIL - 0.02, 0), seed=3); hood(g, 0.275, 0.205, 0.08); framed(g, narrow(0.835)); buttoned(g, (0.20, 0.32, 0.44)); p = g.panels['HL']; b = p.edges['back']; g.crown = [p.G[b[i]] for i in range(len(b)) if np.hypot(*(p.P[b[i]] - (0.125, 0.290))) < 0.026]; return g
def quilted(x): g = top(L=0.637, chest=0.275, hem=0.285, sw=0.200, nf=0.075, over=0.030, stiff=0.70, ahead=0.035, bicep=0.325, cuff=0.255, sleeve=0.465, at=(x, RAIL - 0.02, 0), seed=4); framed(g, narrow(0.68)); buttoned(g, (0.16, 0.27, 0.38, 0.49, 0.60)); return g
def hooked(g, x, z):
    loop(g, (x, RAIL - 0.02, z))
    for i in getattr(g, 'crown', ()): g.pin[i] = (x, RAIL - 0.050, z - 0.026)
def hung(secs=1.6):
    """each on its own, drawn in to the room it has; then set side by side, flatter to the wall, the waxed one over Nan's and the duffle over them all"""
    gs = [f(x * 4) for f, x in zip((navy, waxed, duffle, quilted), HOOKS)]; Z = WALL + 0.058
    for k, w in enumerate((0.40, 0.34, 0.30, 0.27, 0.245, 0.225, 0.205, 0.190, 0.180, 0.172, 0.172)):
        for g, x in zip(gs, HOOKS): hooked(g, x * 4, Z); g.box = ((x * 4 - w, x * 4 + w), (-1, 2), (WALL + 0.006, 0.20))
        hang(gs, secs=secs if k == 0 else 1.0 if k == 10 else 0.4)
    for g, x, s, o in zip(gs, HOOKS, (0.50, 0.50, 0.54, 0.50), (0.0, 0.028, 0.060, 0.004)): settle(g, x - x * 4, Z, s, o, RAIL - 0.02)
    for g in gs: tidy(g)
    behind(gs[1], [gs[2]], 0.022); behind(gs[0], [gs[1], gs[2]], 0.012); behind(gs[3], [gs[2]], 0.010); return gs
BUMP, EDGE, SIDE = -0.020, -0.102, -0.372      # (the wall there isn't flat: left of EDGE it's nearer by a hand's thickness, and at SIDE there's another wall, with a photo on it)
def walled(gs):
    """to the wall as it really is: Nan's out on the nearer part, squeezed up from the photo; the waxed one half over the corner; each still in front of the one it covers"""
    n, w, d, q = gs
    for g, x, z, k in zip(gs, HOOKS, (-0.036, -0.012, 0.030, -0.028), (1, 2, 3, 4)): unfold(g); arms(g, RAIL - 0.02, 0.036, 0.170, k, x, z); tidy(g)
    x = n.x[:, 0]; n.x[:, 0] = np.where(x < HOOKS[0], HOOKS[0] + (x - HOOKS[0]) * (SIDE - HOOKS[0]) / (x.min() - HOOKS[0]), x); n.x[:, 2] = 0.032 + (n.x[:, 2] - WALL - 0.058) * 0.8
    w.x[:, 2] += 0.032 * (1 - 0.7 * sm(-0.06, 0.06, w.x[:, 0])); [g.normals() for g in (n, w)]; behind(w, [d], 0.030); behind(n, [w, d], 0.010); behind(q, [d], 0.010)
    for g in (n, w): g.x[:, 2] = np.where(g.x[:, 0] < EDGE + 0.004, np.maximum(g.x[:, 2], BUMP + 0.004), g.x[:, 2]); g.normals()
    return gs
def unfold(g):
    """wherever a front or a back has got turned inside out in the squash, it's laid out smooth again, the way the pieces round it go"""
    for nm in ('B', 'F', 'FL', 'FR'):
        if nm not in g.panels: continue
        p = g.panels[nm]; P, G, T = p.P, p.G, p.T; s = -1 if nm == 'B' else 1; d2 = ((P[:, None] - P[None]) ** 2).sum(-1); A = np.c_[np.ones(len(P)), P]
        area = lambda Q, T=T: (Q[T[:, 1], 0] - Q[T[:, 0], 0]) * (Q[T[:, 2], 1] - Q[T[:, 0], 1]) - (Q[T[:, 1], 1] - Q[T[:, 0], 1]) * (Q[T[:, 2], 0] - Q[T[:, 0], 0]); rest = area(P); up = np.sign(np.median(area(g.x[G]) / rest))
        for sig in (0.018, 0.026, 0.036, 0.050, 0.065):
            X = g.x[G]; bad = np.unique(T[area(X) / rest * up < 0.22])
            if len(bad) < 2: break
            w = np.exp(-d2[:, bad].min(1) / (0.55 * sig) ** 2); k = np.flatnonzero(w > 0.02); K = np.exp(-d2[k] / (2 * sig * sig)); M = np.einsum('ij,jk,jl->ikl', K, A, A) + np.eye(3) * 1e-7; R = np.einsum('ij,jk,jl->ikl', K, A, X); S = np.einsum('ik,ikl->il', A[k], np.linalg.solve(M, R)); g.x[G[k]] = X[k] + (S - X[k]) * w[k, None]
    g.normals()
def eased(v, m): return m * np.tanh(v / m)
def arms(g, y0, half, out, seed, x0=0.0, z0=0.0):
    """pressed flat, its sleeves get through themselves and through its own sides. So: each sleeve hung afresh from its armhole, straight down the side, a flat tube with a few creases across the elbow; and its sides folded in behind"""
    R0, r = g.par, np.random.default_rng(seed); g.x = g.x - (x0, 0, z0); sides = [n for n in g.panels if n[0] != 'S']; body = np.unique(np.concatenate([g.panels[n].G for n in sides])); drop, sl = R0['drop'], R0['sleeve']
    for s, nm in ((1, 'SL'), (-1, 'SR')):
        if nm not in g.panels: continue
        p = g.panels[nm]; n = len(p.edges['cap']) - 1; R = p.G.reshape(-1, n + 1); m = len(R) - 1; P = p.P.reshape(m + 1, n + 1, 2); a, b = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, m + 1)); wd = np.abs(P[:, -1, 0] - P[:, 0, 0]); bz = np.minimum(half * 0.90, wd / TAU * 1.05); lo, hi = np.full(m + 1, 0.004), wd / 4
        for _ in range(30): ax = (lo + hi) / 2; h = ((ax - bz) / (ax + bz)) ** 2; per = PI * (ax + bz) * (1 + 3 * h / (10 + np.sqrt(4 - 3 * h))); lo, hi = np.where(per < wd * 0.97, ax, lo), np.where(per < wd * 0.97, hi, ax)      # (as wide as its cloth goes round)
        v = b[:, 0]; tip = abs(g.x[R[0, n // 2], 0]); oe = np.minimum(out, tip + 0.012 + 0.030 * sm(0, 0.22, v) - 0.016 * sm(0.45, 1.0, v)); cx = oe - ax; low = g.x[R[0, n // 2], 1] - (y0 - drop); y = y0 + low - drop - 0.012 + P[..., 1]; cz = 0.10 * half * np.sin(v * 4 + r.uniform(0, 6)); f1, f2 = r.uniform(0, 6, 2)
        # its sides first: thin where the sleeve hangs over them, and no wider than its middle
        yr = y.mean(1); o = np.argsort(yr); at = lambda k, Y: np.interp(Y, yr[o], k[o]); X = g.x[body]; Y = X[:, 1]; under = y0 + low - drop - R0['arm']; w = sm(yr.min() - 0.075, yr.min() - 0.004, Y) * (1 - sm(under + 0.01, under + 0.08, Y)); u = np.abs(X[:, 0]); mine = (X[:, 0] * s > 0) & (w > 0); C, A, Bz, Zc = at(cx, Y), at(ax, Y), at(bz, Y), at(cz, Y)
        t = sm(C - A - 0.055, C - 0.5 * A, u); e = half * 0.95 * (1 - t) + 0.50 * Bz * t; z = Zc * t + eased(X[:, 2] - Zc * t, e); xi = C - A; ux = np.where(u > xi, xi + eased(u - xi, np.maximum(0.004, 1.1 * A)), u)
        X[:, 2] = np.where(mine, X[:, 2] + (z - X[:, 2]) * w * sm(C - A - 0.08, C - A - 0.03, u), X[:, 2]); X[:, 0] = np.where(mine, s * (u + (ux - u) * w), X[:, 0]); g.x[body] = X
        # then the sleeve
        c, sn = np.cos(TAU * a), np.sin(TAU * a); el = np.exp(-((b - 0.46) / 0.20) ** 2) + 0.35 * np.exp(-((b - 0.93) / 0.07) ** 2); cr = el * (0.0032 * np.sin(TAU * (b * 5.5 + 0.30 * np.sin(TAU * a + f1)) + f2) + 0.0018 * np.sin(TAU * (b * 9.0 - 0.45 * np.sin(TAU * a + f2)) + f1)) + 0.0016 * np.sin(TAU * a * 2 + f1 + b * 7) * sm(0.1, 0.4, b)
        E = np.stack([s * (cx[:, None] - np.sign(c) * np.abs(c) ** 0.86 * (ax[:, None] + cr)), y, cz[:, None] + np.sign(sn) * np.abs(sn) ** 0.80 * (bz[:, None] + cr * 0.6)], -1); K = sm(0, 0.24, b)[..., None]; ring = g.x[R[0]][None]; N = ring + (E - ring) * K; N[..., 2] = np.clip(N[..., 2], -half, half); g.x[R[1:, :n].ravel()] = N[1:, :n].reshape(-1, 3)
    g.x = g.x + (x0, 0, z0); g.normals()
def settle(g, dx, z0, s, o, top_):
    """moved along to its place and flattened back (each stays as it hung: nothing's pushed through anything), its loop still on its hook"""
    g.x = g.x + (dx, 0, 0); g.x[:, 2] = z0 + (g.x[:, 2] - z0) * s + o * sm(0.02, 0.20, top_ - g.x[:, 1]); g.normals()


# ---------------------------------------------------------------- made up
from finish import *
NAVY, BROWN, COAL, WINE = '#1a2a4a', '#6a3a1a', '#2f2f31', '#7a1a2a'
def edge(g, nm, e): p = g.panels[nm]; return p.P[p.edges[e]]
def flap(cx, y, w, h, tilt=0.0, r=0.010):
    """a pocket's flap: straight along the top, its bottom corners rounded"""
    x0, x1 = cx - w / 2, cx + w / 2; a = np.linspace(0, PI / 2, 4); q = [(x0, y), (x0, y - h + r)] + [(x0 + r - r * math.cos(t), y - h + r - r * math.sin(t)) for t in a[1:]] + [(x1 - r + r * math.sin(t), y - h + r - r * math.cos(t)) for t in a] + [(x1, y)]; return np.array([(x, yy + (x - cx) * tilt) for x, yy in q])
def inset(ring, d):
    """the same shape, this much smaller all round (for a row of stitches)"""
    r = np.asarray(ring); t = unit(np.roll(r, -1, 0) - np.roll(r, 1, 0)); A = ((r[:, 0] * np.roll(r[:, 1], -1)) - np.roll(r[:, 0], -1) * r[:, 1]).sum(); n = np.stack([-t[:, 1], t[:, 0]], 1) * (1 if A > 0 else -1); q = r + n * d; return np.r_[q, q[:1]]
def button(c, holes=4, r=0.0125, rim=0.0022):
    """horn or plastic: a rolled rim, a dished middle, its holes and the thread through them"""
    c = rgb(c)
    def f(X, Y):
        d = np.hypot(X, Y); a = np.arctan2(Y, X); v = noise(X * np.cos(0.6) + Y * np.sin(0.6), Y, 0.007, 5, 3, 0.6); col = shade(c, 0.5 * v, 0.5) + 0.05 * np.exp(-((d - r + rim) / 0.0012) ** 2)[..., None]; h = 0.0010 * np.exp(-((d - r + rim * 0.9) / rim) ** 2) - 0.0004 * sm(r - rim * 1.6, r - rim * 2.4, d); q = 1e9
        for x, y in ((1, 1), (1, -1), (-1, 1), (-1, -1))[:holes]: q = np.minimum(q, np.hypot(X - x * r * 0.20, Y - y * r * 0.20))
        k = np.clip((r * 0.105 - q) / 0.0004 + 0.5, 0, 1); th = np.clip((0.0009 - np.minimum(np.abs(np.abs(X) - r * 0.2) + (np.abs(Y) > r * 0.24) * 1, 9)) / 0.0004 + 0.5, 0, 1); col = col * (1 - 0.85 * k[..., None]); col = col * (1 - th[..., None]) + np.clip(c * 1.5 + 0.10, 0, 1) * th[..., None]; return np.clip(col, 0, 1), h - 0.0010 * k + 0.0006 * th, 0.36 - 0.25 * th
    return f
def metal(c, g=0.86, seed=3): return lambda X, Y: (shade(c, 0.4 * noise(X, Y, 0.004, seed), 0.15), 0.00005 * noise(X, Y, 0.002, seed), np.full(X.shape, g))
def rope(c): return lambda X, Y: (lambda t: (shade(c, t - 0.2, 0.5), 0.0005 * t, 0.08 + 0 * X))(np.sin((X * 1.0 + Y) / 0.0040 * TAU))
def horn(a, b): return lambda X, Y: (mix(a, b, 0.5 + 0.9 * noise(X, Y, 0.010, 4, 0.5, 3.0)), 0.0001 * noise(X, Y, 0.003, 6, 0.5, 4), 0.40 + 0 * X)
def zipped(tape, teeth):
    """a zip, done up: its cloth tapes, two rows of teeth meeting down the middle (x = 0)"""
    def f(X, Y): c, h, g = tape(X, Y); t = np.abs(((Y / 0.0042 + 0.25 * np.sign(X)) % 1) - 0.5) * 2; m = np.clip((0.0030 - np.abs(X)) / 0.0005 + 0.5, 0, 1); z = m * sm(0.72, 0.5, t); return mix(c, tone(teeth, 0.05), z) * (1 - 0.55 * m * (1 - z))[..., None], h + 0.0016 * z, g * (1 - z) + 0.85 * z
    return f
def placket(g, nm, x, y0, y1): return np.array([(x, y0), (x, y1)])
def body_seams(g, nm, st=None, hem=0.030):
    """what every coat has: its hem, turned up and stitched; its side seams; round its armholes; round its cuffs"""
    p = g.panels[nm]; E = p.edges; L = []
    if nm in ('SL', 'SR'): c = p.P[E['cuff']]; return [seamed(p.P[E['cap']] + (0, -0.001), 0.0014, 0.0010), stitched(c + (0, hem * 0.8), c=st, k=0.55)]
    for e in E:
        q = p.P[E[e]]
        if e.startswith(('arm', 'side', 'sh')): L.append(seamed(q, 0.0014, 0.0010, dark=0.35))
        if e == 'hem': L.append(stitched(q + (0, hem), c=st, k=0.5))
    return L
def make_navy(g):
    """Nan's: lapels, three big buttons, flap pockets, a satin lining"""
    w = melton(NAVY, 3, 0.15, 0.06); T = {}; k = '#3a4f78'
    for nm in g.panels:
        L = body_seams(g, nm, k)
        if nm in ('FL', 'FR'): e = edge(g, nm, 'front'); s = -np.sign(e[0][0]); L += [stitched(np.array([(e[0][0] + s * 0.007, e[0][1]), (e[-1][0] + s * 0.007, e[-1][1])]), c=k, k=0.5), seamed([(s * 0.115, -0.19), (s * 0.105, -0.40)], 0.0011, 0.0010, dark=0.3)]
        if nm == 'B': L.append(seamed([(0, 0), (0, -0.62)], 0.0012, 0.0010, dark=0.3))
        T[nm] = sewn(w, *L)
    ch = Chart('navy button', button('#0d1424'), 1.6)
    for y in (0.250, 0.380, 0.510): x, n = on(g, 'FR', (0.0, -y), 0.0045); g.over.append(moved(spun([(0.0125, -0.003), (0.0125, 0.0012), (0.0108, 0.0024), (0.0088, 0.0014), (0, 0.0012)], 14, ch), x, n))
    for nm, s in (('FR', -1), ('FL', 1)): r = flap(s * 0.150, -0.445, 0.118, 0.052, s * -0.06); g.over.append(Patch(nm, r, sewn(w, stitched(inset(r, 0.006), c=k, k=0.5)), 0.0020, 0.0030, 0.0015))
    # its lapels: the front edges turned back on themselves, a notch where the collar meets them
    for nm, s in (('FR', -1), ('FL', 1)):
        e = edge(g, nm, 'neck'); e = e if e[0][1] > e[-1][1] else e[::-1]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))]; at = lambda f: np.array([np.interp(f * d[-1], d, e[:, i]) for i in (0, 1)]); V = [at(f) for f in np.linspace(0.36, 1.0, 9)]; t = unit(V[-1] - V[0]); o = np.array([-t[1], t[0]]); o = o * np.sign(o[0] * s); a = V[0] + o * 0.070 + t * -0.004; b = V[0] + o * 0.078 + t * 0.040; c = V[0] + o * 0.056 + t * 0.105
        r = np.array([*V, c, b, a]); r = np.array(V + [tuple(x) for x in spaced([V[-1], c, b], n=7)[1:]] + [a]); g.over.append(Patch(nm, r, sewn(w, stitched(inset(r, 0.006)[9:16], c=k, k=0.5)), 0.0035, 0.0030, 0.002, step=0.026, name='lapel ' + nm))
    fro = 0.0; q = edge(g, 'FR', 'neck'); fr = np.linalg.norm(np.diff(q, axis=0), axis=1).sum() * 0.64; g.over += collar(g, sewn(w, stitched([(0, -0.094), (0.6, -0.094)], c=k, k=0.45)), 0.062, 0.026, fro=fr, point=0.008, tag='navy collar'); return T, {'*': satin('#39507c', 2)}
def make_waxed(g):
    w = wax(BROWN, 2); cd = corduroy('#4a2e1a', 0.0038, seed=1); st = '#b8925a'; T = {}; brass = Chart('brass', metal('#c99a3c'), 1.0)
    for nm in g.panels:
        L = body_seams(g, nm, st, 0.024)
        if nm in ('FL', 'FR'): e = edge(g, nm, 'front'); s = -np.sign(e[0][0]); L += [stitched(np.array([(e[0][0] + s * 0.010, e[0][1]), (e[-1][0] + s * 0.010, e[-1][1])]), c=st, k=0.7), stitched(np.array([(e[0][0] + s * 0.036, e[0][1]), (e[-1][0] + s * 0.036, e[-1][1])]), c=st, k=0.7), stitched([(0, -0.150), (s * 0.3, -0.170)], c=st, k=0.6), seamed([(0, -0.152), (s * 0.3, -0.172)], lap=0.001)]
        if nm in ('SL', 'SR'): L += [seamed([(-0.2, -0.40), (0.2, -0.40)], lap=0.0008), stitched([(-0.2, -0.397), (0.2, -0.397)], c=st, k=0.6)]
        T[nm] = sewn(w, *L)
    e = edge(g, 'FL', 'front'); x0 = e[0][0]; y0, y1 = -0.645, e[-1][1] if e[-1][1] > e[0][1] else e[0][1]; z = zipped(cotton('#3a2818', 3), '#c99a3c'); r = np.array([(x0 - 0.006, y1 - 0.004), (x0 - 0.006, y0), (x0 + 0.008, y0), (x0 + 0.008, y1 - 0.004)]); g.over.append(Patch('FL', r, lambda X, Y, x0=x0: z(X - x0 - 0.001, Y), 0.0015, 0.0012, step=0.045, near=1.5, name='zip'))
    st_ = lambda c: spun([(0.0062, -0.002), (0.0062, 0.0012), (0.0046, 0.0026), (0, 0.0030)], 12, brass)
    for nm, s in (('FR', -1), ('FL', 1)):
        c = s * 0.150; p = flap(c, -0.470, 0.150, 0.150, 0, 0.012); g.over.append(Patch(nm, p, sewn(w, stitched(inset(p, 0.006), c=st, k=0.7), seamed([(c - 0.066, -0.62), (c - 0.066, -0.47)]), seamed([(c + 0.066, -0.62), (c + 0.066, -0.47)])), 0.0040, 0.0030, 0.0080, name='bellows ' + nm)); f = flap(c, -0.455, 0.162, 0.062, 0, 0.014); g.over.append(Patch(nm, f, sewn(w, stitched(inset(f, 0.006), c=st, k=0.7), stitched(inset(f, 0.011), c=st, k=0.7)), 0.0150, 0.0030, 0.0020, name='flap ' + nm))
        x, n = on(g, nm, (c, -0.500), 0.0205); g.over.append(moved(st_(0), x, n))
    for y in (0.22, 0.36, 0.50, 0.64): x, n = on(g, 'FL', (x0 + 0.022, -y), 0.0015); g.over.append(moved(st_(0), x, n))
    g.over += collar(g, cd, 0.066, 0.026, point=0.014, tag='waxed collar'); return T, {'*': checked('#5a5a34', [(0.25, 0.42, '#2c3a26', 0.75, 'xy'), (0.75, 0.07, '#a8402a', 0.85, 'xy'), (0.5, 0.035, '#c8a050', 0.7, 'xy')], 0.050)}
def make_duffle(g):
    w = melton(COAL, 7, 0.17, 0.12); st = '#6a6a6c'; T = {}
    for nm in g.panels:
        L = body_seams(g, nm, st, 0.034) if nm not in ('HL', 'HR') else [seamed(edge(g, nm, 'back'), 0.0016, 0.0012), stitched(edge(g, nm, 'face'), 0.0, c=st, k=0.0), stitched(np.array([(0.022, 0.40), (0.022, -0.05)]), c=st, k=0.6), seamed(edge(g, nm, 'neck'), 0.0014, 0.0012)]
        if nm in ('FL', 'FR'): e = edge(g, nm, 'front'); s = -np.sign(e[0][0]); L += [stitched(np.array([(e[0][0] + s * 0.008, e[0][1]), (e[-1][0] + s * 0.008, e[-1][1])]), c=st, k=0.6)]
        if nm != 'HL' and nm != 'HR' and nm[0] != 'S': Y = -0.165; L += [seamed([(-0.4, Y), (0.4, Y)], 0.0013, 0.0010, lap=0.0012), stitched([(-0.4, Y + 0.007), (0.4, Y + 0.007)], c=st, k=0.6)]
        T[nm] = sewn(w, *L)
    for nm, s in (('FR', -1), ('FL', 1)): c = s * 0.155; r = flap(c, -0.500, 0.150, 0.165, 0, 0.016); g.over.append(Patch(nm, r, sewn(w, stitched(inset(r, 0.007), c=st, k=0.6), stitched([(c - 0.08, -0.522), (c + 0.08, -0.522)], c=st, k=0.6)), 0.0020, 0.0038, 0.0025, name='pocket ' + nm))
    H, R = Chart('horn', horn('#8a5a2a', '#d8a860'), 1.6), Chart('rope', rope('#b89a6a'), 1.6)
    for y in (0.20, 0.32, 0.44):      # (three toggles, each through a loop of cord)
        x, n = on(g, 'FL', (-0.006, -y), 0.0095); g.over.append(moved(rod(0.044, 0.0062, 8, 7, H, 0.10), x, n))
        for nm, s in (('FR', -1), ('FL', 1)):
            P = [(0.074, -0.0085), (0.050, -0.0080), (0.030, -0.0066), (0.012, -0.0050), (0.003, 0.0), (0.012, 0.0050), (0.030, 0.0066), (0.050, 0.0080), (0.074, 0.0085)]; q = np.array([(-0.006 + s * a, -y + b) for a, b in P]); up = np.interp([a for a, _ in P], [0, 0.015, 0.03], [0.0085, 0.0065, 0.0040]); X = []
            for (a, b), u in zip(q, up): pn = 'FL' if a > -0.034 else 'FR'; X.append(on(g, pn, (a, b), u)[0])
            g.over.append(cord(spaced(X, n=13), 0.0023, 5, R, up=n))
    ck = checked('#7a2626', [(0.3, 0.16, '#d8c8a8', 0.62, 'xy'), (0.75, 0.12, '#20242e', 0.75, 'xy')], 0.036)
    return T, {'*': ck, **{h: sewn(ck, banded(edge(g, h, 'face'), 0.026, w), stitched(edge(g, h, 'face') + (0.027, 0), c=st, k=0.5)) for h in ('HL', 'HR')}}
def make_quilted(g):
    q = puffed(nylon(WINE, 4, 0.26)); pl = nylon(WINE, 4, 0.26); cd = corduroy('#40181f', 0.0038, seed=2); st = '#5a1420'; T = {}; brass = Chart('brass', metal('#c99a3c'), 1.0)
    for nm in g.panels:
        E = g.panels[nm].edges; P = g.panels[nm].P; L = [z for z in body_seams(g, nm, st, 0.02)][:-1] if nm[0] == 'S' else [seamed(P[E[e]], 0.0014, 0.0010) for e in E if e.startswith(('arm', 'side', 'sh'))]
        for e, wd in (('hem', 0.017), ('front', 0.017), ('cuff', 0.020)):
            if e in E: L.append(banded(P[E[e]], wd, pl, up=0.0025))
        T[nm] = sewn(q, *L)
    pp = lambda: spun([(0.0070, -0.002), (0.0070, 0.0010), (0.0056, 0.0026), (0.0030, 0.0018), (0, 0.0016)], 12, brass)
    for y in (0.16, 0.27, 0.38, 0.49, 0.60): x, n = on(g, 'FL', (0.000, -y), 0.0045); g.over.append(moved(pp(), x, n))
    for nm, s in (('FR', -1), ('FL', 1)): r = flap(s * 0.150, -0.500, 0.128, 0.034, s * -0.34, 0.006); g.over.append(Patch(nm, r, sewn(cd, stitched(inset(r, 0.005), c=st, k=0.5)), 0.0045, 0.0030, 0.0010, name='flap ' + nm))
    g.over += collar(g, cd, 0.064, 0.026, point=0.014, tag='quilted collar'); return T, {'*': satin('#c9b48e', 5)}
def board():
    """the board and its four brass double hooks"""
    def wood(X, Y): g_ = noise(X, Y, 0.010, 11, 14, 0.5); q = fbm(X, Y, 0.05, 12, 3, 5, 0.6); return mix('#b9a98c', '#e0d4bc', 0.55 + 0.14 * g_ + 0.25 * q), 0.0002 * g_, 0.28 + 0 * X
    W, B = Chart('board', wood), Chart('brass', metal('#c99a3c'), 1.0); Y0 = 1.000; L = [slab(0.35 - EDGE - 0.001, 0.085, 0.020, 0.006, W, ((0.35 + EDGE + 0.001) / 2, Y0, FACE)), slab(0.35 + EDGE - 0.001, 0.085, 0.020, 0.006, W, ((-0.35 + EDGE - 0.001) / 2, Y0, BUMP))]
    for x, on_, far in zip(HOOKS, (BUMP, FACE, FACE, FACE), (1, 1.4, 1, 1)):
        z = on_ + 0.020; L.append(slab(0.024, 0.060, 0.005, 0.002, B, (x, Y0 + 0.002, z)))
        for dy in (0.024, -0.020): L.append(moved(spun([(0.0034, 0), (0.0030, 0.0014), (0, 0.0018)], 8, B), (x, Y0 + 0.002 + dy, z + 0.005)))
        a = [(x, Y0 - 0.014, z + 0.004), (x, Y0 - 0.040, z + 0.012), (x, RAIL - 0.028 - 0.004, z + 0.030), (x, RAIL - 0.030, z + 0.046), (x, RAIL - 0.016, z + 0.054)]; b = [(x, Y0 + 0.020, z + 0.004), (x, Y0 + 0.028, z + 0.030), (x, Y0 + 0.046, z + 0.054)]
        for q, r in ((a, 0.0078), (b, 0.0088)): q = np.array(q); q[:, 2] = z + (q[:, 2] - z) * far; s = spaced(q, n=8); s[1:-1] = s[1:-1] * 0.5 + (s[:-2] + s[2:]) * 0.25; L.append(cord(s, np.linspace(0.0050, 0.0042, 8), 7, B, up=(1, 0, 0))); L.append(moved(spun([(0.35 * r, -0.9 * r), (0.86 * r, -0.5 * r), (r, 0), (0.86 * r, 0.5 * r), (0.5 * r, 0.86 * r), (0, r)], 9, B), s[-1], s[-1] - s[-2]))
    return L
def hall(gs):
    bits = []; ds = ball_of(1300); ds = ds[(ds[:, 2] > 0.10) & (ds[:, 1] > -0.62) & (ds[:, 1] < 0.62)]; mk = (make_navy, make_waxed, make_duffle, make_quilted)
    V = np.concatenate([h.x for h in gs]); o = np.cumsum([0] + [len(h.x) for h in gs]); tr = np.concatenate([h.tris() + k for h, k in zip(gs, o)])
    for g, f, nm, deep in zip(gs, mk, ('navy ', 'waxed ', 'duffle ', 'quilted '), (0.27, 0.17, 0.17, 0.19)):
        g.over = []; T, L = f(g); bits += cloth_bits(g, nm, T, dict(FL=620, FR=620, B=260, SL=420, SR=420, HL=420, HR=420), seen_both(g, V, tr, ds), lining=L, near=dict(B=0.7), deep=deep)
    return bits + board(), ds
def made(gs, size=2048):
    lo, hi, e = -0.2, 1.3, EDGE; step = (np.array([(-0.40, lo, BUMP), (e, lo, BUMP), (e, hi, BUMP), (-0.40, hi, BUMP), (e, lo, FACE), (e, hi, FACE), (-0.392, lo, BUMP), (-0.392, hi, BUMP), (-0.392, hi, 0.44), (-0.392, lo, 0.44)]), np.array([(0, 1, 2), (0, 2, 3), (1, 4, 5), (1, 5, 2), (6, 7, 8), (6, 8, 9)]))
    bits, ds = hall(walled(gs)); finish('hung-hall', bits, size, ds, wall=FACE, blocks=[step])
if __name__ == '__main__': made(hung())
