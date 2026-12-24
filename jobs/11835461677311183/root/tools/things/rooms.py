# THE ROOMS: Grandad's desk (his computer, his files, his nameplate and his chair), the beds in their bedding, the red chandelier, the fitted
# wardrobes' doors. No photos: each is the same thing as the game drew before, made properly.
# (Everything's made round the point the level stands it at: origin=(0, 0, 0). x right, z up, front -y: the game's +z.)
import base
from base import *

ORG = (0, 0, 0)


def light(o, q):
    """q (a plain, light shape) is what the game gets of o"""
    base._drop(o); LOW.pop(q.name, None); LOW[o.name] = q; return o
def rod(name, r0, r1, h, m, at=(0, 0, 0), rot=(0, 0, 0), seg=40, lo=8, bevel=0.001): return place(light(cyl(name, r0, r1, h, m, seg=seg, lo=None, bevel=bevel), cyl(name + '_l', r0, r1, h, m, seg=lo, lo=None)), at, rot)


# ------------------------------------------------------------------ sheets of cloth
def step(x, a, b): t = np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def net(name, fn, la, lb, m, sub=10, smooth=70, front=None):
    """a sheet: fn(a, b) (flat arrays, metres) -> n x 3. la, lb: the light one's lines; the detailed one has `sub` steps between each. Its UV is (a, b) in metres.
    front: the way it faces, about (None: up)"""
    k = np.array(front or (0, 0, 1), 'f8')
    def make(A, B, nm):
        U, V = np.meshgrid(A, B); P = fn(U.ravel(), V.ravel()); na, nb = len(A), len(B); i = np.arange((na - 1) * (nb - 1)); a = i // (na - 1) * na + i % (na - 1); F = np.stack([a, a + 1, a + na + 1, a + na], 1)
        p, q, u, v = F.T; l = (U.ravel()[F].mean(1) < 0)[:, None]; T = lambda *t: np.stack(t, 1); F = np.concatenate([np.where(l, T(p, q, v), T(p, q, u)), np.where(l, T(q, u, v), T(p, u, v))])      # (each square cut in two from the middle outward: a corner's fold runs down its point)
        if (np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]) @ k).sum() < 0: F = F[:, ::-1]
        return mesh(nm, P, F.tolist(), m, smooth, np.stack([U.ravel(), V.ravel()], 1)[F].reshape(-1, 2))
    fine = lambda L, s: np.concatenate([np.linspace(p, q, s + 1)[:-1] for p, q in zip(L[:-1], L[1:])] + [np.array([L[-1]])])
    o = make(fine(la, sub), fine(lb, sub), name); LOW[o.name] = make(np.array(la, 'f8'), np.array(lb, 'f8'), name + '_lo'); return o

class Cloth:
    """a duvet over a bed: hw half its width (outside), its head edge at y0, L from there to the outside of the foot, its top at `top`, hanging `drop` down three sides.
    a goes across the cloth (nought in the middle), b down it from the head edge, both in metres as it'd lie flat"""
    def __init__(s, hw, y0, L, top, drop, R=0.06, r=0.028, fold=0.021, puff=0.005, wr=0.004, seed=1, nx=12, ny=11, marks=()):
        s.__dict__.update(hw=hw, y0=y0, L=L, top=top, drop=drop, R=R, r=r, fold=fold, puff=puff, wr=wr, seed=seed); s.arc = R * math.pi / 2; s.D = s.arc + drop - R; s.hwi = hw - R; s.be = math.pi * r; s.BL = L - R + s.be - r; s.rh = 0.011; s.C = s.D + s.rh * math.pi
        s.lines = np.array([0, s.arc / 2, s.arc, s.arc + (s.D - s.arc) * 0.5, s.D, s.C]); side = [s.hwi + q for q in s.lines]
        s.la = [-q for q in side[::-1]] + list(np.linspace(-s.hwi, s.hwi, nx + 1)[1:-1]) + side; m = sorted([s.at(q) for q in marks]); st = [s.be] + m + [s.BL]; mid = []
        for p, q in zip(st[:-1], st[1:]): k = max(1, round((q - p) / (s.BL - s.be) * ny)); mid += list(np.linspace(p, q, k + 1)[:-1])
        s.lb = [0, s.be * 0.5] + mid + [s.BL + q for q in s.lines]
    def at(s, y): return y + s.be - s.r      # (y metres down the bed from its head edge -> b)
    def P(s, a, b, lift=0.0, flat=0.0):
        a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); R, r = s.R, s.r; da, db = np.maximum(0, np.abs(a) - s.hwi), np.maximum(0, b - s.BL); q = np.maximum(da, db); g = lambda v: np.interp(v, s.lines, np.arange(len(s.lines))); gr = np.maximum(g(q), 1e-9)
        ph = np.where(q < 1e-9, 0, np.where(da >= db, g(db) / gr, 2 - g(da) / gr)) * math.pi / 4; dx, dy = np.sign(a) * np.cos(ph), -np.sin(ph)
        t = q / R; e = np.clip((q - s.D) / s.rh, 0, math.pi); up = q < s.arc; tuck = q > s.D
        out = np.where(up, R * np.sin(t), np.where(tuck, R - s.rh + s.rh * np.cos(e), R)); dn = np.where(up, R * (1 - np.cos(t)), np.where(tuck, s.drop + s.rh * np.sin(e), R + q - s.arc)); nO = np.where(up, np.sin(t), np.where(tuck, np.cos(e), 1)); nZ = np.where(up, np.cos(t), np.where(tuck, -np.sin(e), 0))
        th = np.clip((s.be - b) / r, 0, math.pi); y = np.where(b < s.be, r - r * np.sin(th), np.minimum(b - s.be + r, s.L - R)); roll = r * (1 - np.cos(th)); bx, by = np.clip(a, -s.hwi, s.hwi), s.y0 - y
        # the folds it hangs in, deeper toward the hem; the soft lumps and creases on top (never higher than `top`: things lie on it)
        w = step(q, R * 0.6, s.D * 0.95); at = np.stack([bx + dx * 0.12, by + dy * 0.12, 0 * a], 1); n = noise(at, 0.16, s.seed, 2); fine = noise(np.stack([at[:, 0], at[:, 1], -dn * 0.35], 1), 0.055, s.seed + 3, 2); cnr = np.sin(2 * ph) ** 2 * (np.minimum(da, db) > 0)
        fo = w * (s.fold * np.clip(0.45 + 1.5 * n, 0, 1.35) + 0.0022 * fine + 0.008 * cnr); dn = dn + w * 0.006 * noise(at, 0.3, s.seed + 5, 1)
        top = np.stack([bx + dx * out, by + dy * out, 0 * a], 1); lump = np.clip(0.5 - 0.8 * noise(top, 0.34, s.seed + 7, 2), 0, 1); c, d = math.cos(0.5), math.sin(0.5); q2 = np.stack([(top[:, 0] * c + top[:, 1] * d) / 3.2, -top[:, 0] * d + top[:, 1] * c, 0 * a], 1); q3 = np.stack([(top[:, 0] * c - top[:, 1] * d) / 3.0, top[:, 0] * d + top[:, 1] * c, 0 * a], 1)
        cr = np.maximum(np.exp(-(noise(q2, 0.19, s.seed + 9, 1) / 0.13) ** 2) * step(noise(top, 0.4, s.seed + 11, 1), -0.05, 0.3), np.exp(-(noise(q3, 0.16, s.seed + 13, 1) / 0.11) ** 2) * step(noise(top, 0.33, s.seed + 15, 1), 0.0, 0.35) * 0.8)
        z = -(s.puff * lump + s.wr * (1 - cr)) * (1 - w) * (1 - flat); k = lift - roll
        return np.stack([bx + dx * (out + fo + nO * k), by + dy * (out + fo + nO * k), s.top - dn + nZ * (k + z)], 1)
    def sheet(s, name, m, sub=9): return net(name, lambda a, b: s.P(a, b), s.la, s.lb, m, sub)
    def strip(s, name, y0, y1, m, lift, down=None, flat=0.0, sub=9, wob=0.004, ny=3):
        """a throw, a runner or the turned-down top, from y0 to y1 down the bed, `lift` thick, over its sides (down: how far down them; None: to the hem)"""
        b0, b1 = s.at(y0), s.at(y1); E = s.D - 0.004 if down is None else s.arc + down; e1 = max(0.012, lift * 1.1); ln = [0, s.arc / 2, s.arc] + ([s.arc + (E - s.arc) * 0.5] if E - s.arc > 0.12 else []) + [E - e1 * 0.45, E]; side = [s.hwi + q for q in ln]; inner = [q for q in s.la if abs(q) < s.hwi - 1e-6]
        la = [-q for q in side[::-1]] + inner + side; ed = [0, e1 * 0.35, e1]; lb = [b0 + q for q in ed] + list(np.linspace(b0 + e1, b1 - e1, ny + 1)[1:-1]) + [b1 - q for q in ed[::-1]]
        def f(a, b):
            q = np.maximum(0, np.abs(a) - s.hwi); rnd = lambda x: np.sqrt(np.clip(1 - (1 - np.clip(x / e1, 0, 1)) ** 2, 0, 1)); l = lift * rnd(np.minimum(b - b0, b1 - b)) * rnd(E - q) - 0.0025 * (np.minimum(np.minimum(b - b0, b1 - b), E - q) < 1e-6); wb = wob * noise(np.stack([a, 0 * a, 0 * a], 1), 0.16, s.seed + 21, 2) * np.clip(np.abs(b - (b0 + b1) / 2) / ((b1 - b0) / 2), 0, 1) ** 4
            return s.P(a, b + wb, l, flat)
        return net(name, f, la, lb, m, sub)
    def hem(s, name, off, r, m):
        """a line of piping or stitching round the hem, `off` up from it"""
        q = s.D - off; A, B = s.hwi + q, s.BL + q; n = 70; line = [(-A, b) for b in np.linspace(s.be * 0.6, s.BL, n)] + [(-A, b) for b in np.linspace(s.BL, B, 14)[1:]] + [(a, B) for a in np.linspace(-A, -s.hwi, 14)[1:]] + [(a, B) for a in np.linspace(-s.hwi, s.hwi, n)[1:]] + [(a, B) for a in np.linspace(s.hwi, A, 14)[1:]] + [(A, b) for b in np.linspace(B, s.BL, 14)[1:]] + [(A, b) for b in np.linspace(s.BL, s.be * 0.6, n)[1:]]
        P = s.P([p[0] for p in line], [p[1] for p in line]); return onto(tube(name, P, r, m, side=6, lo=3, n=1, lon=1))

def pillow(name, w, d, up, dn, m, at, rot, seed=1, pipe=None, under=None):
    """a plump pillow, w x d, `up` thick over its seam and `dn` under it"""
    def f(sg):
        def g(a, b):
            u, v = a / (w / 2), b / (d / 2); eu, ev = np.clip(1 - u * u, 0, 1), np.clip(1 - v * v, 0, 1); rc = 1 - 0.045 * (u * v) ** 4; x, y = a * (1 - 0.03 * ev) * rc, b * (1 - 0.045 * eu) * rc; far = np.minimum((1 - np.abs(u)) * w / 2, (1 - np.abs(v)) * d / 2); h = (eu * ev) ** 0.37; P = np.stack([x, y, 0 * a + sg * 3], 1)
            al = np.where((1 - np.abs(u)) * w < (1 - np.abs(v)) * d, y, x); puck = noise(np.stack([al, 0 * al + sg, 0 * al], 1), 0.032, seed + 2, 2) * np.exp(-far / 0.05) * step(far, 0, 0.008) * 0.0045
            c = np.exp(-(noise(P * (1, 0.45, 1), 0.13, seed + 4, 1) / 0.13) ** 2) * 0.0035 * step(far, 0.01, 0.08); z = (up if sg > 0 else dn) * h * (1 + 0.10 * noise(P, 0.2, seed, 2)) + puck + c; return np.stack([x, y, sg * np.maximum(z, 0)], 1)
        return g
    U, V = [-1, -0.93, -0.72, -0.26, 0.26, 0.72, 0.93, 1], [-1, -0.90, -0.6, 0, 0.6, 0.90, 1]; put = lambda o: place(o, at, rot)
    put(net(name, f(1), [u * w / 2 for u in U], [v * d / 2 for v in V], m, 10)); put(net(name + 'u', f(-1), [u * w / 2 for u in (-1, -0.86, -0.3, 0.3, 0.86, 1)], [v * d / 2 for v in (-1, -0.8, 0, 0.8, 1)], under or m, 10, front=(0, 0, -1)))
    if pipe: t = np.linspace(-1, 1, 24); E = [(u, -1) for u in t] + [(1, v) for v in t[1:]] + [(u, 1) for u in t[::-1][1:]] + [(-1, v) for v in t[::-1][1:-1]]; put(onto(tube(name + 'p', [(u * w / 2 * (1 - 0.03 * (1 - v * v)) * (1 - 0.045 * (u * v) ** 4), v * d / 2 * (1 - 0.045 * (1 - u * u)) * (1 - 0.045 * (u * v) ** 4), 0) for u, v in E], 0.0045, pipe, side=8, lo=3, n=2, lon=1, closed=True)))

def cotton(name, a, b=None, gloss=0.1, texel=1.0, size=0.12, deep=0.0006):
    """plain cloth: the two colours it wanders between, a fine crumple"""
    return mat(name, texel=texel, make=lambda n: dict(col=n.mix(a, b or a, n.map(n.noise(size, 3), 0.3, 0.7)), gloss=gloss, bump=n.bump(n.noise(0.018, 3), deep)))
def printed(name, path, tile, gloss=0.1, texel=1.0, dull=0.0):
    """cloth with a picture that repeats every `tile` metres"""
    return mat(name, texel=texel, make=lambda n: dict(col=n.mix(n.img(path, n.scale(n.uv(), (1 / tile, 1 / tile, 1)), 'REPEAT')[0], '#8a8480', n.mul(n.map(n.noise(0.2, 2), 0.35, 0.75), dull)), gloss=gloss, bump=n.bump(n.noise(0.018, 3), 0.0006)))
def waffle(name, a, b, pitch=0.022, deep=0.004, gloss=0.06, texel=1.0):
    """a knitted throw: soft square cells"""
    def make(n):
        u, v, _ = n.xyz(n.uv()); w = lambda q: n.math('ABSOLUTE', n.math('SINE', n.mul(q, math.pi / pitch))); h = n.math('POWER', n.mul(w(u), w(v)), 0.5); return dict(col=n.mix(a, b, n.map(h, 0.1, 0.8)), gloss=gloss, bump=n.bump(h, deep))
    return mat(name, texel=texel, make=make)
def loop(name, w, l, z, r, m, rc=0.04, cy=0.0):
    """a cord round a mattress or a divan (w x l), laid on its edge"""
    P = []
    for i in range(4):
        cx, cz = (w / 2 - rc) * (1, -1, -1, 1)[i], (l / 2 - rc) * (1, 1, -1, -1)[i]
        for k in range(7): a = math.radians(i * 90 + k * 15); P.append((cx + math.cos(a) * rc, cy + cz + math.sin(a) * rc, z))
    return onto(tube(name, P, r, m, side=6, lo=3, n=1, lon=1, closed=True))
def castors(w, l, h, z=0.0, cy=0.0, m=None):
    k = m or mat('castor', '#232325', 0.45)
    for i, (sx, sy) in enumerate([(1, 1), (1, -1), (-1, 1), (-1, -1)]): rod('stem%d' % i, 0.020, 0.024, h, k, (sx * (w / 2 - 0.08), cy + sy * (l / 2 - 0.10), z), seg=24, lo=8, bevel=0.003)
def tufted(name, w, z0, z1, y, m, dx, dz, deep, edge=0.06, btn=None, r=0.013, zb=0.0, lx=9, lz=6):
    """a buttoned headboard's padded front: diamonds dx wide between rows dz apart, its high points at y (it faces -y)"""
    zc = z1 - edge - dz * 0.5
    def f(a, b):
        inn = np.minimum(np.minimum(w / 2 - np.abs(a), z1 - b), b - z0); p, q = a / dx, (b - zc) / (2 * dz); al, be = p - q, p + q; h = (np.abs(np.sin(math.pi * al)) * np.abs(np.sin(math.pi * be))) ** 0.42; k = step(inn, edge * 0.8, edge * 1.35); border = np.sqrt(np.clip(1 - (1 - np.clip(inn / 0.02, 0, 1)) ** 2, 0, 1)); groove = np.exp(-((inn - edge) / 0.008) ** 2)
        h = 1 - k + k * h; pl = np.exp(-(np.minimum(np.abs(al - np.round(al)), np.abs(be - np.round(be))) / 0.035) ** 2) * k; return np.stack([a, y + deep * (1 - h) + 0.004 * pl + 0.007 * groove + 0.02 * (1 - border) + 0.0008 * noise(np.stack([a, b, 0 * a], 1), 0.05, 3, 2), b], 1)
    net(name, f, [-w / 2, 0.012 - w / 2] + list(np.linspace(-w / 2, w / 2, lx)[1:-1]) + [w / 2 - 0.012, w / 2], [z0, z0 + 0.012] + list(np.linspace(z0, z1, lz)[1:-1]) + [z1 - 0.012, z1], m, 20, front=(0, -1, 0)); n = 0
    for j in range(-12, 4):
        for i in range(-9, 10):
            x, z = i * dx + (j % 2) * dx / 2, zc + j * dz
            if abs(x) < w / 2 - edge * 1.3 and max(z0, zb) + edge < z < z1 - edge * 1.1: onto(ball('%sb%d' % (name, n), r, btn or m, (x, y + deep + 0.001, z), (1, 0.55, 1), sub=3)); n += 1


# ------------------------------------------------------------------ NAN'S BED at Sandy Bay: the ditsy floral duvet, the grey satin runner
def floral():
    g = random.Random(141); C = ['#c88a90', '#d9a2a6', '#8e8a94', '#a58aa6', '#b47a80', '#7a7f78', '#c98a94', '#d08e98']; W = 1000; out = ['<rect width="1000" height="1000" fill="#f5f1ef"/>', '<defs>'] + ['<g id="f%d">%s<circle r="0.42" fill="#f4e8c4"/><circle r="0.2" fill="#c9a86a"/></g>' % (i, ''.join('<ellipse cx="%.2f" cy="%.2f" rx="0.62" ry="0.47" transform="rotate(%d %.2f %.2f)" fill="%s"/>' % (math.cos(math.radians(p * 72)) * 0.8, math.sin(math.radians(p * 72)) * 0.8, p * 72, math.cos(math.radians(p * 72)) * 0.8, math.sin(math.radians(p * 72)) * 0.8, c) for p in range(5))) for i, c in enumerate(C)] + ['</defs>']
    def put(x, y, r, s):
        for ox in (-W, 0, W):
            for oy in (-W, 0, W):
                if -60 < x + ox < W + 60 and -60 < y + oy < W + 60: out.append('<g transform="translate(%.1f %.1f) %s</g>' % (x + ox, y + oy, s))
    spots = []
    for i in range(1500):
        x, y, r = g.random() * W, g.random() * W, 8.5 + g.random() ** 1.6 * 9
        if all(min(abs(x - a), W - abs(x - a)) ** 2 + min(abs(y - b), W - abs(y - b)) ** 2 > ((r + q) * 1.5) ** 2 for a, b, q in spots): spots.append((x, y, r))
    for i, (x, y, r) in enumerate(spots):
        a = g.random() * 360; put(x, y, r, 'rotate(%d)"><path d="M0 0Q%.1f %.1f %.1f %.1f" fill="none" stroke="#8b957d" stroke-width="2.6"/><path d="M%.1f %.1fq9 -9 20 -3q-10 9 -20 3" fill="#97a088"/>' % (a, r * 0.8, r * 1.6, r * 0.2, r * 2.6, r * 0.5, r * 1.9)); put(x, y, r, 'rotate(%d) scale(%.2f)"><use href="#f%d"/>' % (a, r, g.randrange(len(C))))
    for i in range(420): put(g.random() * W, g.random() * W, 3, '"><circle r="%.1f" fill="%s"/>' % (2.4 + g.random() * 2, g.choice(C))) if 0 else out.append('<circle cx="%.0f" cy="%.0f" r="%.1f" fill="%s"/>' % (8 + g.random() * (W - 16), 8 + g.random() * (W - 16), 2.6 + g.random() * 2.2, g.choice(C)))
    return svg('ditsy', W, W, ''.join(out))

@thing('sb-nanbed', tex=768, tris=3000, ref='-', view=(30, 26), cage=0.018, origin=ORG, ao=0.75, unwrap=66)
def sb_nanbed():
    pr = printed('floral', floral(), 0.5, 0.1, 1.35); pp = mat('pipew', '#efe7e5', 0.12)
    vel = mat('velvet', texel=0.5, make=lambda n: dict(col=n.ramp(n.noise(0.09, 3), [(0.3, '#87847f'), (0.7, '#98958f')]), gloss=0.12, bump=n.bump(n.noise(0.012, 3), 0.0008))); dk = mat('velvetd', '#7d7a75', 0.15)
    box('divan', (1.6, 2.0, 0.36), vel, (0, 0, 0.25), r=0.03, seg=5, lo=1); loop('dcord', 1.6, 2.0, 0.408, 0.005, dk, 0.03); loop('dcord2', 1.6, 2.0, 0.092, 0.005, dk, 0.03)
    for s in (-1, 1): onto(box('dseam%d' % s, (0.006, 0.006, 0.33), dk, (s * 0.7995, 0, 0.25)))      # (where its two halves zip together)
    castors(1.6, 2.0, 0.075); tick = mat('tick', '#f1ede8', 0.12, texel=0.5); box('mattress', (1.57, 1.97, 0.22), tick, (0, 0, 0.54), r=0.045, seg=6, lo=2); tp = mat('tape', '#d9d3cc', 0.15)
    for z in (0.632, 0.452): loop('mcord%d' % (z * 1000), 1.572, 1.972, z, 0.006, tp, 0.05)
    C = Cloth(0.840, 0.56, 1.60, 0.72, 0.38, seed=3, marks=(1.00, 1.48)); C.sheet('duvet', pr); C.hem('hem', 0.016, 0.0035, pp)
    satin = mat('satin', texel=0.8, make=lambda n: (lambda s: dict(col=n.ramp(s, [(0.25, '#6f6d69'), (0.5, '#8b8985'), (0.8, '#aaa7a1')]), gloss=0.55, bump=n.bump(s, 0.0016)))(n.noise(0.010, 4, 0.6, n.scale(n.uv(), (1, 0.14, 1)))))
    C.strip('runner', 1.00, 1.48, satin, 0.006)
    for s in (-1, 1): pillow('pillow%d' % s, 0.70, 0.45, 0.085, 0.105, pr, (s * 0.385, 0.762, 0.765), (18, 0, s * 1.5), seed=5 + s, pipe=pp)


# ------------------------------------------------------------------ THE SPARE ROOM'S BED at Sandy Bay (soft yellow, Sophie's)
@thing('sb-sparebed', tex=768, tris=3000, ref='-', view=(30, 22), cage=0.018, origin=ORG, ao=0.75, unwrap=66)
def sb_sparebed():
    lin = mat('linen', texel=0.6, make=lambda n: dict(col=n.ramp(n.noise(0.012, 4, 0.7), [(0.3, '#cdb98a'), (0.7, '#e0cfa4')]), gloss=0.1, bump=n.bump(n.noise(0.008, 2), 0.0006))); dk = mat('lineng', '#c4b080', 0.12)
    wh = cotton('white', '#fdf6dc', '#f8efcf', 0.1, 1.0); pw = cotton('pill', '#fffaea', '#fbf3da', 0.1); pp = mat('pipey', '#efdb9a', 0.15); yel = waffle('throw', '#e2cd84', '#f6e8b4')
    box('divan', (1.56, 1.95, 0.26), lin, (0, 0, 0.19), r=0.025, seg=5, lo=1); loop('dcord', 1.56, 1.95, 0.304, 0.005, dk, 0.025); castors(1.56, 1.95, 0.065, m=mat('foot', '#3a2a1e', 0.4)); box('mattress', (1.5, 1.89, 0.22), mat('tick', '#f1ede8', 0.12, texel=0.5), (0, -0.02, 0.43), r=0.045, seg=6, lo=2)
    for z in (0.522, 0.342): loop('mcord%d' % (z * 1000), 1.502, 1.892, z, 0.006, mat('tape', '#d8d4cc', 0.15), 0.05, -0.02)
    C = Cloth(0.782, 0.515, 1.523, 0.615, 0.30, R=0.05, seed=8, marks=(0.92, 1.40)); C.sheet('duvet', wh); C.hem('hem', 0.030, 0.0030, pp); C.hem('hem2', 0.042, 0.0020, pp); C.strip('turn', 0.03, 0.30, cotton('turnd', '#f6ecc8', '#f1e5bb', 0.1), 0.045, down=0.10, ny=2); C.strip('blanket', 0.92, 1.40, yel, 0.04, down=0.19, flat=1)
    for s in (-1, 1):
        pillow('pillow%d' % s, 0.70, 0.44, 0.075, 0.065, pw, (s * 0.37, 0.69, 0.607), (3, 0, s), seed=9 + s, pipe=pp); pillow('back%d' % s, 0.68, 0.42, 0.075, 0.07, pw, (s * 0.365, 0.795, 0.835), (58, 0, -s), seed=19 + s, pipe=pp)
    pillow('cushion', 0.40, 0.38, 0.065, 0.06, waffle('cush', '#dcc474', '#f1e0a2', 0.018, 0.003), (0, 0.55, 0.825), (64, 0, 2), seed=31, pipe=mat('pipec', '#d2b866', 0.2))
    box('head', (1.80, 0.10, 1.25), lin, (0, 1.025, 0.72), r=0.02, seg=4, lo=1); tufted('tuft', 1.79, 0.10, 1.342, 0.956, lin, 0.30, 0.17, 0.014, 0.06, dk, zb=0.5, lx=9, lz=6)


# ------------------------------------------------------------------ TEWKES ROAD: Nan's bed (the red rose set), the spare room's (white, a black headboard)
def roses():
    W = 1200; g = random.Random(7); d = ['<radialGradient id="p%d" cx="0.5" cy="0.95" r="1.0"><stop offset="0" stop-color="%s"/><stop offset="0.45" stop-color="%s"/><stop offset="0.86" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient>' % (i, *c) for i, c in enumerate([('#4a0007', '#a00a16', '#d9202c', '#ee5a5c'), ('#430006', '#920813', '#cc1a27', '#e8484e'), ('#3a0005', '#800510', '#b81220', '#dd3a42'), ('#300004', '#6a030c', '#9c0b18', '#cc2a34')])]
    d.append('<linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6e3a"/><stop offset="1" stop-color="#173c1d"/></linearGradient><path id="pt" d="M0 0C-.62 -.12 -.92 -.72 -.52 -.98C-.34 -1.08 -.16 -1.02 0 -1.05C.18 -1.02 .36 -1.09 .54 -.97C.92 -.7 .6 -.12 0 0Z"/><path id="lv" d="M0 0C-.34 -.2 -.42 -.62 0 -1.1C.42 -.62 .34 -.2 0 0Z"/>'); out = ['<rect width="1200" height="1200" fill="#f8f4f2"/>', '<defs>%s</defs>' % ''.join(d)]
    def rose(x, y, R, a):
        o = ['<g transform="translate(%.1f %.1f) rotate(%.0f) scale(%.1f)">' % (x, y, a, R)]
        for k in (15, 98, 170, 262, 318)[:3 + int(R) % 3]: o.append('<g transform="rotate(%d) translate(0 -.72) rotate(%d)"><use href="#lv" fill="url(#lf)" transform="scale(.86)"/><path d="M0 0L0 -.86M0 -.25L-.17 -.42M0 -.25L.17 -.42M0 -.45L-.2 -.62M0 -.45L.2 -.62M0 -.63L-.13 -.76M0 -.63L.13 -.76" stroke="#7fa374" stroke-width=".018" fill="none"/></g>' % (k, (k % 3 - 1) * 22))
        for i, (n, s, off) in enumerate([(5, 0.98, 0), (5, 0.80, 36), (5, 0.63, 10), (4, 0.47, 40)]):
            for j in range(n): t = off + j * 360 / n + (j * 7 % 5 - 2) * 3; o.append('<g transform="rotate(%.0f) scale(%.3f)"><use href="#pt" transform="scale(1.05)" fill="#2c0004" opacity=".45"/><use href="#pt" fill="url(#p%d)" stroke="#ff9a96" stroke-opacity=".38" stroke-width=".016"/></g>' % (t, s * (1 + (j * 3 % 4 - 1.5) * 0.03), i))
        o.append('<circle r=".27" fill="#6a030c"/><path d="M.22 .02A.22 .22 0 1 1 .02 -.22A.18 .18 0 1 1 -.14 .1A.13 .13 0 1 0 .1 -.06A.09 .09 0 1 0 -.03 .06" fill="none" stroke="#c8222e" stroke-width=".055" stroke-linecap="round"/><path d="M.24 .05A.24 .24 0 0 1 -.2 .14" fill="none" stroke="#2c0004" stroke-width=".04"/><circle r=".045" fill="#2c0004"/></g>'); return ''.join(o)
    for i in range(46):
        x, y, s, a = g.random() * W, g.random() * W, 20 + g.random() * 20, g.random() * 360
        for ox in (-W, 0, W):
            for oy in (-W, 0, W):
                if -50 < x + ox < W + 50 and -50 < y + oy < W + 50: out.append('<g transform="translate(%.0f %.0f) rotate(%.0f) scale(%.0f %.0f)"><use href="#pt" fill="#8a8080" opacity=".28" transform="translate(.12 .12)"/><use href="#pt" fill="url(#p%d)"/></g>' % (x + ox, y + oy, a, s, s * 1.15, i % 3))
    for i, (x, y, R) in enumerate([(210, 235, 150), (705, 165, 122), (1060, 470, 164), (425, 655, 182), (930, 935, 140), (150, 1050, 131), (640, 1105, 104), (90, 640, 78), (760, 560, 84)]):
        for ox in (-W, 0, W):
            for oy in (-W, 0, W):
                if -R * 1.8 < x + ox < W + R * 1.8 and -R * 1.8 < y + oy < W + R * 1.8: out.append(rose(x + ox, y + oy, R, i * 67))
    return svg('roses', W, W, ''.join(out))
def black(name='blk', texel=0.5): return mat(name, texel=texel, make=lambda n: dict(col=n.ramp(n.noise(0.05, 4), [(0.3, '#1b1b1e'), (0.75, '#27272a')]), gloss=n.map(n.noise(0.03, 3), 0.3, 0.7, 0.34, 0.46), bump=n.bump(n.voronoi(0.007, 'DISTANCE_TO_EDGE'), 0.0006)))

@thing('tw-bed-double', tex=768, tris=3000, ref='-', view=(30, 26), cage=0.018, origin=ORG, ao=0.75, unwrap=66)
def tw_bed_double():
    pr = printed('rose', roses(), 1.7, 0.12, 1.3); red = mat('pipered', '#a80e1a', 0.25); wh = cotton('white', '#faf6f4', '#f1ebe8', 0.1, 0.9); bl = black(); lt = mat('blkseam', '#0c0c0e', 0.4)
    box('divan', (1.4, 2.0, 0.30), bl, (0, 0, 0.20), r=0.022, seg=5, lo=1); loop('dcord', 1.4, 2.0, 0.336, 0.0045, lt, 0.022); loop('dcord2', 1.4, 2.0, 0.066, 0.0045, lt, 0.022); castors(1.4, 2.0, 0.055)
    # its drawers, two a side, each with a cut-out to pull it by
    for s in (-1, 1):
        for y in (-0.50, 0.40): box('drawer%d%d' % (s, y * 10), (0.014, 0.62, 0.20), bl, (s * 0.7, y, 0.185), r=0.004, seg=3, lo=1); onto(box('pull%d%d' % (s, y * 10), (0.004, 0.14, 0.026), lt, (s * 0.7075, y, 0.262), r=0.0015))
    box('mattress', (1.36, 1.96, 0.18), mat('tick', '#f4f0ea', 0.12, texel=0.5), (0, 0, 0.44), r=0.04, seg=6, lo=2)
    for z in (0.514, 0.366): loop('mcord%d' % (z * 1000), 1.362, 1.962, z, 0.006, mat('tape', '#d9d3cc', 0.15), 0.045)
    C = Cloth(0.738, 0.60, 1.63, 0.59, 0.33, R=0.055, seed=14); C.sheet('duvet', pr); C.hem('hem', 0.014, 0.0038, red)
    for s in (-1, 1): pillow('white%d' % s, 0.66, 0.43, 0.075, 0.075, wh, (s * 0.345, 0.835, 0.715), (42, 0, s), seed=41 + s, pipe=mat('pipew', '#efe7e5', 0.12)); pillow('rose%d' % s, 0.67, 0.44, 0.078, 0.080, pr, (s * 0.35, 0.655, 0.700), (24, 0, -s * 1.5), seed=51 + s, pipe=red)

@thing('tw-bed-spare', tex=768, tris=3200, ref='-', view=(30, 22), cage=0.018, origin=ORG, ao=0.75, unwrap=66)
def tw_bed_spare():
    wh = cotton('white', '#fbfbfc', '#f3f3f5', 0.1, 1.1); pw = cotton('pill', '#ffffff', '#f6f6f8', 0.1); gp = mat('pipeg', '#c9cacf', 0.2); bl = black(); lt = mat('blkseam', '#0c0c0e', 0.4); y0 = 1.025
    box('divan', (1.55, 1.99, 0.30), bl, (0, -0.03, 0.20), r=0.022, seg=5, lo=1); loop('dcord', 1.55, 1.99, 0.336, 0.0045, lt, 0.022, -0.03); castors(1.55, 1.99, 0.055, cy=-0.03); box('mattress', (1.51, 1.95, 0.20), mat('tick', '#f4f2ee', 0.12, texel=0.5), (0, -0.03, 0.45), r=0.04, seg=6, lo=2)
    for z in (0.534, 0.366): loop('mcord%d' % (z * 1000), 1.512, 1.952, z, 0.006, mat('tape', '#d8d8da', 0.15), 0.045, -0.03)
    C = Cloth(0.80, 0.55, 1.605, 0.60, 0.31, R=0.055, seed=22, marks=(1.025, 1.475)); C.sheet('duvet', wh); C.hem('hem', 0.034, 0.0030, gp); C.hem('hem2', 0.048, 0.0022, gp); C.strip('turn', 0.03, 0.30, cotton('turnd', '#f3f3f6', '#ebebef', 0.1), 0.026, down=0.12, ny=2); C.strip('blanket', 1.025, 1.475, waffle('throw', '#5e6066', '#8a8c93'), 0.030, down=0.20, flat=1)
    for s in (-1, 1): pillow('back%d' % s, 0.70, 0.46, 0.08, 0.075, pw, (s * 0.37, 0.775, 0.765), (52, 0, s), seed=61 + s, pipe=gp); pillow('pillow%d' % s, 0.70, 0.45, 0.08, 0.075, pw, (s * 0.365, 0.600, 0.690), (20, 0, -s * 1.5), seed=71 + s, pipe=gp)
    hb = black('leather', 0.8); box('head', (1.77, 0.10, 1.30), hb, (0, 0.975, 0.75), r=0.012, seg=3, lo=1); box('cap', (1.81, 0.15, 0.08), hb, (0, 0.95, 1.42), r=0.022, seg=6, lo=2); tufted('tuft', 1.76, 0.11, 1.378, 0.897, hb, 0.2475, 0.18, 0.026, 0.055, mat('btn', '#0f0f11', 0.5), r=0.016, zb=0.5, lx=11, lz=7)


# ------------------------------------------------------------------ GRANDAD'S DESK: the corner desk; his files; his nameplate; his computer; his chair
def wood(name, a, b, c, along=0, gloss=0.5, texel=1.0, size=0.011):
    k = [1, 1, 1]; k[along] = 0.05
    return mat(name, texel=texel, make=lambda n: (lambda v: (lambda g: dict(col=n.ramp(g, [(0.28, a), (0.5, b), (0.74, c)]), gloss=n.map(g, 0.3, 0.7, gloss - 0.06, gloss + 0.04), bump=n.bump(g, 0.0003)))(n.math('ADD', n.mul(n.noise(size, 4, 0.65, v), 0.55), n.mul(n.noise(size * 6, 2, 0.5, v, 1.2), 0.45))))(n.scale(n.obj(), tuple(k))))
def brass(name='brass', gloss=0.8): return mat(name, make=lambda n: dict(col=n.mix('#c79a3e', '#e0bd62', n.noise(0.02, 3)), gloss=gloss), metal=True, texel=1.2)
DW = ('#5b3a20', '#7a5232', '#93683f'); q_ = 0.775

@thing('gd-desk', tex=512, tris=2200, ref='-', view=(-28, 30), cage=0.010, origin=ORG, ao=0.7)
def gd_desk():
    H = 0.74; at = lambda x, y, z: (x - q_, q_ - z, y)      # (x along the back wall, z along the left one, as the level has them; the middle of the L's square is nought)
    def top(n):
        X, Y, _ = n.xyz(); f = n.math('GREATER_THAN', n.add(X, Y), 0.0); g = []
        for k in ((0.05, 1, 1), (1, 0.05, 1)): v = n.scale(n.obj(), k); g.append(n.add(n.mul(n.noise(0.014, 4, 0.65, v), 0.5), n.mul(n.noise(0.075, 3, 0.5, v, 1.6), 0.5)))
        w = n.mix(g[1], g[0], f); j = n.map(n.math('ABSOLUTE', n.add(X, Y)), 0.0008, 0.0035, 0.0, 1.0); c = n.ramp(w, [(0.28, DW[0]), (0.42, '#6d4829'), (0.52, DW[1]), (0.62, '#855b38'), (0.76, '#9a6e45')]); return dict(col=n.mix('#3a2414', c, j), gloss=n.map(w, 0.3, 0.7, 0.56, 0.66), bump=n.bump(w, 0.0002))
    T = mat('desktop', texel=1.5, make=top); wx, wy, wz = wood('woodx', *DW, 0, texel=0.8), wood('woody', *DW, 1, texel=0.55), wood('woodz', *DW, 2, texel=0.55); dk = wood('dark', '#3a2412', '#4c3119', '#5e3f22', 2, 0.45, 0.6); br = brass(); hole = mat('hole', '#120c08', 0.1)
    # the top, one piece round the corner, its inside corner curved to sit in to
    r = 0.45; O = [(0, 0), (1.55, 0), (1.55, 0.65)] + [(0.65 + r - r * math.sin(math.radians(a)), 0.65 + r - r * math.cos(math.radians(a))) for a in np.linspace(0, 90, 13)] + [(0.65, 1.55), (0, 1.55)]
    def slab_top(nm, bev, sg, lo): return slab(nm, [(x - q_, q_ - z) for x, z in O][::-1], 0.030, T, (0, 0, H - 0.015), (-90, 0, 0), bevel=bev, seg=sg, lo=lo)
    slab_top('top', 0.007, 4, 1)
    # the drawers at the right-hand end: a carcass on a plinth, three drawers with a bead round each, brass handles, a lock in the top one
    box('ped', (0.40, 0.60, 0.665), wy, at(1.35, 0.3775, 0.325)); box('plinth', (0.37, 0.55, 0.05), dk, at(1.35, 0.025, 0.31))
    for i in range(3):
        y = 0.150 + i * 0.222; box('drawer%d' % i, (0.386, 0.018, 0.212), wx, at(1.35, y, 0.634), r=0.004, seg=3, lo=1)
        for s in (-1, 1): onto(box('bv%d%d' % (i, s), (0.006, 0.005, 0.176), wz, at(1.35 + s * 0.170, y, 0.6440), r=0.002)); onto(box('bh%d%d' % (i, s), (0.346, 0.005, 0.006), wx, at(1.35, y + s * 0.085, 0.6440), r=0.002))
        for s in (-1, 1): place(lathe('rose%d%d' % (i, s), [(0, 0), (0.0125, 0), (0.0125, 0.002), (0.009, 0.004), (0.005, 0.006), (0.0045, 0.014), (0, 0.014)], br, 32, 8), at(1.35 + s * 0.045, y + 0.012, 0.643), (90, 0, 0))
        tube('bail%d' % i, [at(1.35 + x, y + 0.012 + dy, 0.6545 + dz) for x, dy, dz in ((-0.052, 0, 0), (-0.049, -0.014, 0.003), (-0.030, -0.021, 0.004), (0, -0.0225, 0.004), (0.030, -0.021, 0.004), (0.049, -0.014, 0.003), (0.052, 0, 0))], 0.0036, br, side=12, lo=5, n=6, lon=1)
    onto(place(cyl('lock', 0.009, 0.009, 0.0025, br, seg=32), at(1.35, 0.594 + 0.066, 0.643), (90, 0, 0)), box('key', (0.0022, 0.004, 0.009), hole, at(1.35, 0.594 + 0.0655, 0.6458)))
    # a leg at each corner of the other end and one in the back corner; a rail between them; a panel along each wall
    for i, (x, z) in enumerate([(0.045, 1.505), (0.605, 1.505), (0.045, 0.045)]): box('leg%d' % i, (0.036, 0.036, 0.70), dk, at(x, 0.36, z), r=0.003, seg=3, lo=1, taper=(1.4, 1.4)); cyl('foot%d' % i, 0.013, 0.016, 0.011, br, at(x, 0, z), seg=24, lo=8)
    box('rail', (0.52, 0.02, 0.06), wx, at(0.325, 0.68, 1.505)); box('rail2', (0.02, 0.36, 0.06), wy, at(0.605, 0.68, 1.305)); box('back', (1.12, 0.012, 0.36), wx, at(0.60, 0.53, 0.035)); box('side', (0.012, 1.43, 0.36), wy, at(0.035, 0.53, 0.775))
    # (a brass-rimmed hole in the corner for the wires)
    onto(place(torus('grom', 0.026, 0.004, br, seg=40, side=10), at(0.115, 0.7405, 0.115)), cyl('gromh', 0.024, 0.024, 0.002, hole, at(0.115, 0.739, 0.115), seg=40))

@thing('gd-files', tex=384, tris=760, ref='-', view=(-18, 14), cage=0.0022, origin=ORG)
def gd_files():
    pap = mat('paper', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3, 0.6, n.scale(n.obj(), (1, 0.03, 0.2))), [(0.3, '#ddd7c6'), (0.7, '#f1ecdd')]), gloss=0.05), texel=0.4); st = mat('steel', '#c9ccd0', 0.7, metal=True); ey = mat('eyelet', '#c9ccd0', 0.7, metal=True, texel=3)
    for i, (col, t) in enumerate([('#1e3a6a', ['CAR']), ('#8a1a1a', ['HOUSE']), ('#2a5a2a', ['PENSION']), ('#262628', ['“IMPORTANT”']), ('#6a4a1a', ['JOAN — DO', 'NOT THROW AWAY'])]):
        c = rgb(col)[:3]; cl, m = (mat('%s%d' % (nm, i), texel=tx, make=lambda n, c=c: dict(col=n.mix(tuple(x * 0.72 for x in c), tuple(min(1, x * 1.35 + 0.004) for x in c), n.noise(0.006, 4, 0.7)), gloss=0.28, bump=n.bump(n.noise(0.003, 2), 0.0003))) for nm, tx in (('cloth', 0.36), ('spinec', 1.3))); x, y = -0.13 + i * 0.065, (0.0, 0.003, -0.002, 0.001, -0.004)[i]; w = 0.0605
        for s in (-1, 1): box('board%d%d' % (i, s), (0.003, 0.235, 0.300), cl, (x + s * (w / 2 - 0.0015), y + 0.0025, 0.15))
        box('spine%d' % i, (w - 0.0008, 0.005, 0.300), m, (x, y - 0.1175, 0.15), r=0.0015, seg=3, lo=1); box('pages%d' % i, (w - 0.012, 0.215, 0.272), pap, (x, y + 0.006, 0.140))
        fs = 54 if len(t) == 1 and len(t[0]) < 9 else 44 if len(t) == 1 else 33; txt = ''.join('<text x="0" y="%d" font-family="Liberation Sans" font-weight="bold" font-size="%d" text-anchor="middle" fill="#1d2430">%s</text>' % (fs * 0.36 + (k - (len(t) - 1) / 2) * 38, fs, s) for k, s in enumerate(t))
        im = svg('file%d' % i, 120, 380, '<rect width="120" height="380" rx="5" fill="#fbf6e8"/><rect x="7" y="7" width="106" height="366" fill="none" stroke="%s" stroke-width="3"/><g transform="translate(60 190) rotate(-90)">%s</g>' % (col, txt)); same(box('label%d' % i, (0.047, 0.0008, 0.149), mat('label%d' % i, texel=4, gloss=0.2, make=lambda n, im=im: dict(col=n.img(im)[0])), (x, y - 0.1204, 0.195)))
        place(rod('eye%d' % i, 0.0135, 0.0135, 0.0010, ey, seg=40, lo=14, bevel=0), (x, y - 0.1199, 0.058), (90, 0, 0)); onto(place(torus('ring%d' % i, 0.0112, 0.0019, st, seg=32, side=8), (x, y - 0.1206, 0.058), (90, 0, 0)), place(cyl('hole%d' % i, 0.0098, 0.0098, 0.0004, mat('hole', '#0c0a08', 0.05), seg=32), (x, y - 0.1209, 0.058), (90, 0, 0))); onto(box('shoe%d' % i, (w, 0.006, 0.006), st, (x, y - 0.1180, 0.003)))

@thing('gd-nameplate', tex=256, tris=200, ref='-', view=(-20, 16), cage=0.002, origin=ORG)
def gd_nameplate():
    w = wood('walnut', '#26170c', '#3d2814', '#553a20', 0, 0.6, 1.0, 0.004); place(slab('block', [(-0.025, 0), (0.025, 0), (0.025, 0.008), (0.012, 0.060), (-0.004, 0.060), (-0.0235, 0.010)][::-1], 0.26, w, bevel=0.0025, seg=4, lo=1), (0, 0, 0), (0, 0, 90))
    # (the slope faces the front: turned, the outline's x is the block's front to back)
    im = svg('robertcook', 960, 180, '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c06a"/><stop offset=".5" stop-color="#c9a24a"/><stop offset="1" stop-color="#dcb95f"/></linearGradient></defs><rect width="960" height="180" fill="url(#g)"/><rect x="14" y="14" width="932" height="152" fill="none" stroke="#6b4a14" stroke-width="4"/><text x="480" y="122" font-family="Libre Baskerville" font-weight="700" font-size="92" letter-spacing="7" text-anchor="middle" fill="#241505">ROBERT COOK</text><g fill="#8a6a26"><circle cx="40" cy="90" r="11"/><circle cx="920" cy="90" r="11"/></g><g stroke="#3a260a" stroke-width="4"><path d="M31 90h18M911 90h18"/></g>')
    a = math.degrees(math.atan2(0.0195, 0.050)); place(same(box('plate', (0.240, 0.0014, 0.0455), mat('plate', texel=2, metal=True, make=lambda n: dict(col=n.img(im)[0], gloss=0.75)), (0, 0, 0))), (0, -0.0142, 0.0355), (-a, 0, 0))

def rrect(w, h, r, n):
    P = []
    for i in range(4):
        cx, cy = (w / 2 - r) * (1, -1, -1, 1)[i], (h / 2 - r) * (1, 1, -1, -1)[i]
        for k in range(n + 1): a = math.radians(i * 90 + k * 90 / n); P.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    return P
def loft(name, secs, m, n=8, lo=2, caps=(True, True), smooth=35, inside=False):
    """a skin over rounded oblongs one behind another: secs = [(y, width, height, the middle's z, corner), ...] from the front back"""
    def make(k, nm):
        V, F = [], []; N = 4 * (k + 1)
        for y, w, h, z, r in secs: V += [(x, y, z + q) for x, q in rrect(w, h, r, k)]
        for i in range(len(secs) - 1): F += [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for j in range(N)]
        if caps[0]: F.append(tuple(range(N))[::-1])
        if caps[1]: F.append(tuple((len(secs) - 1) * N + j for j in range(N)))
        return mesh(nm, V, F if inside else [f[::-1] for f in F], m, smooth)
    o = make(n, name); LOW[o.name] = make(lo, name + '_lo'); return o

@thing('gd-computer', tex=512, tris=3000, ref='-', view=(-22, 16), cage=0.006, origin=ORG, ao=0.75)
def gd_computer():
    put = lambda nm, a, b, tx=1.0, gl=0.34: mat(nm, texel=tx, make=lambda n: dict(col=n.mix(a, b, n.map(n.noise(0.10, 3), 0.3, 0.7)), gloss=gl, bump=n.bump(n.noise(0.0025, 2), 0.00015)))
    B = put('beige', '#d6ccb0', '#ddd5bd'); B2 = put('beige2', '#cbc0a2', '#d2c8ac'); dk = mat('slot', '#1c1a17', 0.2); gr = mat('grey', '#8d877a', 0.35); lm = mat('led', '#46e06a', 0.8); am = mat('amber', '#e09a3a', 0.8); wire = mat('wire', '#c3b99d', 0.3, texel=0.7)
    # the case, lying flat, its drives and buttons on the front (y = -0.185)
    box('case', (0.42, 0.352, 0.105), B, (0, 0.006, 0.0615), r=0.004, seg=3, lo=1); box('front', (0.424, 0.020, 0.108), B, (0, -0.176, 0.0615), r=0.006, seg=5, lo=1); y = -0.186
    for i, (x, z) in enumerate([(-0.17, -0.13), (0.17, -0.13), (-0.17, 0.14), (0.17, 0.14)]): onto(cyl('rf%d' % i, 0.012, 0.012, 0.009, dk, (x, z, 0), seg=16))
    box('cd', (0.149, 0.010, 0.0425), B2, (0.118, y, 0.0875), r=0.0015, seg=2, lo=1); y2 = y - 0.0052; onto(box('tray', (0.134, 0.002, 0.0135), B, (0.118, y2, 0.0965), r=0.0008), box('trayl', (0.136, 0.0012, 0.0155), dk, (0.118, y2 + 0.0004, 0.0965)), box('cdb', (0.014, 0.004, 0.006), B, (0.176, y2, 0.0755), r=0.001), box('cdl', (0.005, 0.002, 0.003), am, (0.160, y2, 0.0755)), place(cyl('jack', 0.003, 0.003, 0.002, dk, seg=20), (0.058, y2 + 0.0006, 0.0755), (90, 0, 0)), place(cyl('vol', 0.005, 0.005, 0.004, B, seg=24), (0.074, y2 + 0.001, 0.0755), (90, 0, 0)))
    box('floppy', (0.102, 0.009, 0.0265), B2, (0.1415, y, 0.0445), r=0.0015, seg=2, lo=1); onto(box('fs', (0.092, 0.003, 0.0042), dk, (0.1415, y - 0.0042, 0.0500)), box('fd', (0.030, 0.003, 0.011), dk, (0.1415, y - 0.0040, 0.0500), r=0.001), box('fb', (0.013, 0.005, 0.0055), B, (0.178, y - 0.0045, 0.0385), r=0.001), box('fl', (0.005, 0.002, 0.0026), lm, (0.105, y - 0.0045, 0.0385)))
    for i in range(16): onto(box('vent%d' % i, (0.0036, 0.004, 0.046), dk, (-0.180 + i * 0.0088, y - 0.0002, 0.0415), r=0.0012))
    onto(box('pwr', (0.022, 0.006, 0.014), B2, (-0.172, y - 0.001, 0.0920), r=0.002), box('pwrl', (0.0245, 0.002, 0.0165), gr, (-0.172, y + 0.0004, 0.0920), r=0.001), box('rst', (0.010, 0.004, 0.007), B2, (-0.140, y - 0.001, 0.0885), r=0.001), box('l1', (0.0065, 0.002, 0.003), lm, (-0.122, y - 0.0005, 0.0955)), box('l2', (0.0065, 0.002, 0.003), am, (-0.122, y - 0.0005, 0.0865)))
    im = svg('pcbadge', 240, 120, '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e8ec"/><stop offset="1" stop-color="#a9adb5"/></linearGradient></defs><rect width="240" height="120" rx="14" fill="url(#g)"/><rect x="12" y="12" width="60" height="96" rx="8" fill="#1e3a6a"/><path d="M26 82V38h16a14 14 0 0 1 0 28H30" fill="none" stroke="#fff" stroke-width="9"/><text x="152" y="54" font-family="Liberation Sans" font-weight="bold" font-size="32" text-anchor="middle" fill="#20262e">Personal</text><text x="152" y="88" font-family="Liberation Sans" font-weight="bold" font-size="32" text-anchor="middle" fill="#20262e">Computer</text>'); same(box('badge', (0.036, 0.001, 0.018), mat('badge', texel=2.5, gloss=0.6, make=lambda n: dict(col=n.img(im)[0])), (-0.055, y - 0.0004, 0.0930)))
    # the monitor on its foot: the frame round the glass, the back of it narrowing to the tube
    lathe('foot', [(0, 0.114), (0.104, 0.114), (0.106, 0.118), (0.103, 0.124), (0.070, 0.131), (0.060, 0.140), (0.058, 0.156), (0, 0.156)], B, 64, 20, squash=(1, 0.92)); place(bpy.data.objects['foot'], (0, 0.012, 0))
    zc = 0.3225; fr = -0.170; zs = zc + 0.016; sw, sh = 0.288, 0.217      # (the glass: 28.8 x 21.7, its middle at zs, 13 mm in from the frame's front)
    slab('bezel', rrect(0.372, 0.336, 0.018, 8), 0.050, B, (0, fr + 0.025, zc), bevel=0.007, seg=5, lo=1, holes=([(x, z + 0.016) for x, z in rrect(sw + 0.018, sh + 0.018, 0.016, 6)],)); loft('well', [(fr + 0.003, sw + 0.022, sh + 0.022, zs, 0.017), (fr + 0.014, sw, sh, zs, 0.012)], mat('bez', '#4a463c', 0.25), 6, 2, (False, False), inside=True)
    grid('glass', lambda u, v: ((u - 0.5) * (sw + 0.004), fr + 0.0135 - 0.0008 * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2), zs + (v - 0.5) * (sh + 0.004)), 24, 18, mat('screen', '#2a4a7a', 0.85, texel=0.4), lo=(1, 1))
    loft('tube', [(fr + 0.046, 0.356, 0.318, zc, 0.020), (fr + 0.105, 0.352, 0.312, zc, 0.026), (fr + 0.200, 0.300, 0.262, zc - 0.006, 0.034), (fr + 0.290, 0.236, 0.212, zc - 0.016, 0.034), (fr + 0.345, 0.226, 0.200, zc - 0.018, 0.030), (fr + 0.352, 0.214, 0.188, zc - 0.018, 0.026)], B, 8, 2)
    for i in range(13): onto(place(box('v%d' % i, (0.118, 0.0042, 0.006), dk, r=0.0015), (0, fr + 0.112 + i * 0.0072, zc + 0.1545 - i * 0.0036 - (0.003 if i > 6 else 0)), (27, 0, 0)))
    for i in range(4): onto(box('mb%d' % i, (0.012, 0.004, 0.0055), B2, (0.040 + i * 0.019, fr - 0.0005, zc - 0.137), r=0.001))
    onto(box('mp', (0.020, 0.006, 0.011), B2, (0.142, fr - 0.001, zc - 0.137), r=0.002), box('mpl', (0.0225, 0.002, 0.0135), gr, (0.142, fr + 0.0004, zc - 0.137)), box('ml', (0.005, 0.003, 0.003), lm, (0.122, fr - 0.0003, zc - 0.137)), box('mn', (0.046, 0.0016, 0.009), mat('chrome', '#c4c6ca', 0.75, metal=True), (-0.130, fr - 0.0004, zc - 0.137), r=0.0006))
    # the keyboard, every key: rows of (a word or a letter, how wide it is beside a plain key)
    K = 0.01905; ky, kz, tilt = -0.318, 0.0, 5.0; L = []
    def row(x0, r, s): 
        x = x0
        for t in s: t = t if isinstance(t, tuple) else (t, 1); (L.append((x + t[1] * K / 2, r, t[1], t[0])) if t[0] is not None else None); x += t[1] * K
    x0 = -0.215; row(x0, 0, ['Esc', (None, 1), 'F1', 'F2', 'F3', 'F4', (None, 0.5), 'F5', 'F6', 'F7', 'F8', (None, 0.5), 'F9', 'F10', 'F11', 'F12']); row(x0, 1, ['`', *'1234567890', '-', '=', ('<-', 2)]); row(x0, 2, [('Tab', 1.5), *'QWERTYUIOP', '[', ']', ('Ret', 1.5)]); row(x0, 3, [('Caps', 1.75), *'ASDFGHJKL', ';', '’', '#', ('', 1.25)]); row(x0, 4, [('Shift', 1.25), '\\', *'ZXCVBNM', ',', '.', '/', ('Shift', 2.75)]); row(x0, 5, [('Ctrl', 1.5), (None, 1), ('Alt', 1.5), ('', 7), ('Alt', 1.5), (None, 1), ('Ctrl', 1.5)])
    x1 = x0 + 15.35 * K; row(x1, 0, ['PrS', 'ScL', 'Pse']); row(x1, 1, ['Ins', 'Hm', 'PgU']); row(x1, 2, ['Del', 'End', 'PgD']); row(x1, 4, [(None, 1), '↑']); row(x1, 5, ['←', '↓', '→']); x2 = x1 + 3.35 * K; row(x2, 1, ['Num', '/', '*', '-']); row(x2, 2, [*'789', '+']); row(x2, 3, [*'456', '+']); row(x2, 4, [*'123', 'En']); row(x2, 5, [('0', 2), '.', 'En']); xe = x2 + 4 * K
    ry = lambda r: 0.052 - r * K - (0.007 if r else 0); wide = xe - x0; cx = (x0 + xe) / 2; px = 4000; leg = ''.join('<text x="%.0f" y="%.0f" font-family="Liberation Sans" font-weight="bold" font-size="%d" fill="#33302a">%s</text>' % ((x - w * K / 2 + 0.0046 - x0) * px, (0.075 - ry(r) - 0.0005) * px, 34 if len(t) == 1 else 19, t.replace('&', '&amp;').replace('<', '&lt;')) for x, r, w, t in L if t)
    im = svg('keys', int(wide * px), int(0.15 * px), leg)
    def keyed(a, b): return lambda n: (lambda X, Y: (lambda q: dict(col=n.mix(n.mix(a, b, n.noise(0.03, 2)), '#37342d', n.mul(q[1], 0.92)), gloss=0.32))(n.img(im, n.vec(n.math('DIVIDE', n.add(X, -x0), wide), n.math('DIVIDE', n.add(Y, -(ky - 0.075)), 0.15), 0.0))))(*n.xyz()[:2])
    lt, gy = mat('key', texel=2.1, make=keyed('#e4dcc6', '#eae3d0')), mat('keyg', texel=2.1, make=keyed('#bdb39a', '#c4baa2')); T = lambda o: place(o, (0, ky, 0.0160), (tilt, 0, 0))
    T(box('kb', (wide + 0.018, 0.158, 0.017), B, (cx, 0, 0), r=0.005, seg=4, lo=1, taper=(0.985, 0.95))); T(onto(box('kbw', (wide + 0.003, 0.128, 0.004), dk, (cx, 0.0005, 0.0075), r=0.001)))
    for r in range(6):
        for blk, (lo_, hi_) in enumerate(((x0, x1 - 0.004), (x1 - 0.004, x2 - 0.004), (x2 - 0.004, xe + 0.01))):
            ks = [q for q in L if q[1] == r and lo_ <= q[0] < hi_]
            if not ks: continue
            V, F, MI = [], [], []; h0, h1 = 0.0075, 0.0165 + (0.0012 if r in (0, 5) else 0)
            for x, _, w, t in ks:
                W = w * K - 0.0012; D = K - 0.0012; b = len(V)
                for z, i, ch in ((h0, 0, 0.0004), (h1 - 0.0012, 0.0024, 0.0012), (h1, 0.0032, 0.0016)):
                    for sx, sy, ex, ey in ((-1, -1, ch, 0), (1, -1, -ch, 0), (1, -1, 0, ch), (1, 1, 0, -ch), (1, 1, -ch, 0), (-1, 1, ch, 0), (-1, 1, 0, -ch), (-1, -1, 0, ch)): V.append((x + sx * (W / 2 - i) + ex, ry(r) + sy * (D / 2 - i) + ey - 0.0006 * (z > h0), z))
                for k in (0, 1): F += [(b + k * 8 + j, b + k * 8 + (j + 1) % 8, b + k * 8 + 8 + (j + 1) % 8, b + k * 8 + 8 + j) for j in range(8)]
                F.append(tuple(range(b + 16, b + 24))); MI += [int(len(t) > 1 and t not in ('10',) or t == '' and w < 5)] * 17
            o = mesh('keys%d%d' % (r, blk), V, F, [lt, gy], 40); o.data.polygons.foreach_set('material_index', MI); a0, a1 = min(q[0] - q[2] * K / 2 for q in ks) + 0.0006, max(q[0] + q[2] * K / 2 for q in ks) - 0.0006; q = box('keys%d%d_lo' % (r, blk), (a1 - a0, K - 0.0012, h1 - h0), lt, ((a0 + a1) / 2, ry(r), (h0 + h1) / 2), taper=(1 - 0.005 / (a1 - a0), 0.70)); LOW.pop(q.name, None); LOW[o.name] = q; T(o)
    onto(T(box('kl', (0.010, 0.002, 0.002), lm, (x2 + 0.010, 0.0535, 0.009))), T(box('kl2', (0.010, 0.002, 0.002), gr, (x2 + 0.030, 0.0535, 0.009))))
    # the mouse on its mat; the wires away round the back
    mx, my = 0.352, -0.300; mt = mat('mat', make=lambda n: dict(col=n.mix('#1b3159', '#24406e', n.noise(0.004, 3)), gloss=0.05), texel=0.7); box('mmat', (0.22, 0.185, 0.004), mt, (mx, my, 0.002), r=0.0012, seg=2, lo=1)
    def mouse(P): q = P - np.array([mx, my, 0.004]); return np.maximum(S.join(0.012, S.egg(q, (0, -0.012, 0.004), (0.032, 0.050, 0.034)), S.egg(q, (0, 0.022, 0.002), (0.0295, 0.038, 0.026))), 0.0 - q[:, 2])
    sdf('mouse', mouse, (mx - 0.04, my - 0.07, 0.000), (mx + 0.04, my + 0.07, 0.048), B, 80, tris=170); mz = lambda x, y: 0.004 + 0.030
    top = lambda x, y: next((z for z in np.linspace(0.05, 0.004, 160) if mouse(np.array([[mx + x, my + y, z]]))[0] < 0), 0.004)
    onto(tube('ms', [(mx, my + y, top(0, y) + 0.0002) for y in np.linspace(0.056, 0.010, 9)], 0.0009, dk, side=6), tube('ms2', [(mx + x, my + 0.010 - abs(x) * 0.12, top(x, 0.010 - abs(x) * 0.12) + 0.0002) for x in np.linspace(-0.028, 0.028, 11)], 0.0009, dk, side=6)); onto(ball('wheel', 0.006, gr, (mx, my + 0.030, top(0, 0.030) - 0.001), (0.5, 1, 0.7), sub=3))
    tube('mwire', [(mx, my + 0.056, 0.010), (mx - 0.004, my + 0.085, 0.006), (mx - 0.022, my + 0.150, 0.0035), (mx - 0.060, my + 0.250, 0.0035), (mx - 0.110, my + 0.400, 0.0035), (mx - 0.160, my + 0.480, 0.012)], 0.0021, wire, side=8, lo=4, n=8, lon=2); tube('kwire', [(-0.13, ky + 0.078, 0.010), (-0.15, ky + 0.098, 0.005), (-0.205, ky + 0.125, 0.0035), (-0.232, ky + 0.200, 0.0035), (-0.236, 0.10, 0.0035), (-0.20, 0.185, 0.010)], 0.0024, wire, side=8, lo=4, n=8, lon=2)

@thing('gd-chair', tex=384, tris=1900, ref='-', view=(-28, 12), cage=0.008, origin=ORG, ao=0.8)
def gd_chair():
    lea = mat('leather', make=lambda n: dict(col=n.ramp(n.noise(0.045, 4), [(0.3, '#1c1b1c'), (0.75, '#2b2a2b')]), gloss=n.map(n.noise(0.03, 3), 0.3, 0.7, 0.40, 0.54), bump=n.bump(n.voronoi(0.006, 'DISTANCE_TO_EDGE'), 0.0005))); th = mat('thread', '#3f3d3e', 0.3); pl = mat('plastic', '#1b1b1d', 0.4, texel=0.8); ch = mat('chrome', '#cfd2d6', 0.85, metal=True, texel=0.6)
    # the star base: five arms, a castor on each
    lathe('hub', [(0, 0.058), (0.040, 0.058), (0.044, 0.066), (0.044, 0.088), (0.036, 0.100), (0.030, 0.104), (0, 0.104)], pl, 48, 10)
    for i in range(5):
        a = i * 72 + 90; c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); at = lambda r, z, o=0: (c * r - s * o, s * r + c * o, z)
        place(box('arm%d' % i, (0.044, 0.026, 0.262), pl, r=0.006, seg=4, lo=0, taper=(0.62, 0.62)), at(0.155, 0.077), (90 + 4, 0, a + 90)); rod('pin%d' % i, 0.006, 0.006, 0.024, ch, at(0.276, 0.042), seg=16, lo=5, bevel=0)
        for o in (-1, 1): place(rod('wheel%d%d' % (i, o), 0.0265, 0.0265, 0.017, pl, (0, 0, -0.0085), seg=40, lo=10, bevel=0.005), at(0.282, 0.0265, o * 0.0115), (0, 90, a + 90))
        ball('hood%d' % i, 0.0285, pl, at(0.279, 0.0300), (1, 0.80, 0.92), (0, 0, a + 90), sub=4, lo=1)
    lathe('gas', [(0, 0.100), (0.0275, 0.100), (0.0275, 0.235), (0.0235, 0.240), (0.0235, 0.300), (0.0195, 0.304), (0.0195, 0.395), (0, 0.395)], pl, 40, 10); box('mech', (0.17, 0.25, 0.030), pl, (0, 0.02, 0.400), r=0.006, seg=3, lo=0); box('board', (0.44, 0.42, 0.018), pl, (0, 0, 0.418), r=0.006, seg=3, lo=0)
    tube('lever', [(0.06, -0.05, 0.398), (0.20, -0.055, 0.396), (0.262, -0.06, 0.392)], 0.0042, ch, side=12, lo=5, n=4, lon=1); place(box('paddle', (0.055, 0.016, 0.008), pl, r=0.0035, lo=0), (0.285, -0.062, 0.391))
    # the seat: a deep pad, rolled over at the front, seams across it; its top's at 0.50
    seam = lambda v, w=0.006: np.exp(-(v / w) ** 2)
    def seat(P): x, y, z = P.T; h = 0.5 - 0.010 * (np.abs(x) / 0.25) ** 4 - 0.030 * step(-y, 0.13, 0.25) ** 2; q = P.copy(); q[:, 2] = z - (h - 0.5); g = 0.007 * (seam(np.abs(x) - 0.135) + seam(y - 0.085) * (np.abs(x) < 0.135) + seam(y + 0.060) * (np.abs(x) < 0.135)) * (z > 0.46); return S.box(q, (0, 0, 0.4595), (0.25, 0.24, 0.0405), 0.034) + g * 0.8 + noise(P, 0.05, 4, 3) * 0.0014 * (np.abs(z - 0.5) > 0.003)
    sdf('seat', seat, (-0.27, -0.26, 0.40), (0.27, 0.26, 0.52), lea, 130, tris=300)
    # the back: leaning a little, padded in three with a roll at the top for his head
    A = math.degrees(0.1); lean = lambda o: place(o, (0, 0.24, 0.82), (-A, 0, 0))
    def back(P):
        x, y, z = P.T; w = 0.24 - 0.018 * step(z, 0.05, 0.30) - 0.02 * step(-z, 0.16, 0.30); q = P.copy(); q[:, 0] = x * 0.24 / w; b = 0.016 * np.cos(np.clip(z + 0.10, -0.2, 0.2) * math.pi / 0.4) * (y < 0) + 0.012 * seam(z - 0.215, 0.05) * (y < 0); q[:, 1] = y + b; q[:, 1] -= 0.018 * (np.abs(x) / 0.24) ** 2 * -1
        g = (seam(np.abs(x) - 0.105 * w / 0.24) * (z < 0.150) + seam(z - 0.150) + seam(z + 0.02) * (np.abs(x) < 0.105) + seam(z + 0.17) * (np.abs(x) < 0.105)) * (y < 0.01); return S.box(q, (0, 0, 0), (0.24, 0.040, 0.30), 0.036) + g * 0.006 + noise(P, 0.05, 9, 3) * 0.0014
    lean(sdf('back', back, (-0.27, -0.085, -0.32), (0.27, 0.07, 0.32), lea, 140, tris=420))
    pw = lambda z: 0.24 - 0.018 * float(step(z, 0.05, 0.30)) - 0.02 * float(step(-z, 0.16, 0.30)) - 0.0012
    for s in (-1, 1): lean(onto(tube('pipe%d' % s, [(s * pw(z), -0.012, z) for z in np.linspace(-0.255, 0.255, 13)], 0.0032, th, side=8)))
    tube('spine', [(0, 0.06, 0.402), (0, 0.20, 0.400), (0, 0.285, 0.425), (0, 0.312, 0.50), (0, 0.312, 0.62), (0, 0.320, 0.72)], 0.028, pl, side=16, lo=6, n=6, lon=2, flat=0.35)
    # the arms: a loop each side, padded on top (0.70 up)
    for s in (-1, 1):
        tube('loop%d' % s, [(s * 0.205, -0.085, 0.408), (s * 0.262, -0.095, 0.430), (s * 0.275, -0.118, 0.56), (s * 0.274, -0.105, 0.655), (s * 0.272, -0.04, 0.674), (s * 0.272, 0.06, 0.674), (s * 0.274, 0.115, 0.650), (s * 0.275, 0.105, 0.54), (s * 0.262, 0.085, 0.430), (s * 0.205, 0.08, 0.408)], 0.0145, pl, side=14, lo=5, n=6, lon=1, flat=0.6)
        sdf('pad%d' % s, lambda P, s=s: S.box(P, (s * 0.272, 0.0, 0.6845), (0.027, 0.145, 0.0155), 0.0135) + noise(P, 0.04, 5, 2) * 0.0008, (s * 0.272 - 0.04, -0.16, 0.66), (s * 0.272 + 0.04, 0.16, 0.71), lea, 70, tris=70)


# ------------------------------------------------------------------ THE RED CHANDELIER over Nan's bed (Tewkes Road). Made with the ceiling at 0.42, and hung from there: nought's the ceiling
HANG = 0.42
_view = base.view
def view(T, *a):
    if T['id'] == 'chandelier':      # (its picture's taken as if it stood on the floor: hung from nought it'd be under it)
        for o in bpy.context.scene.collection.objects:
            if o.type == 'MESH': o.data.transform(Matrix.Translation((0, 0, HANG)))
    return _view(T, *a)
base.view = view
def cut(name, rings, m, at, n=6, spin=0.0):
    """a piece of cut glass: rings = [(radius, z), ...] down from its top, n flat sides, every facet flat"""
    V, F, R = [], [], []
    for r, z in rings: R.append([len(V) + (i % n if r > 0 else 0) for i in range(n)]); V += [(math.cos(i / n * TAU + spin) * r + at[0], math.sin(i / n * TAU + spin) * r + at[1], at[2] + z) for i in range(n if r > 0 else 1)]
    for p, q in zip(R[:-1], R[1:]):
        for i in range(n): f = []; [f.append(k) for k in (p[i], q[i], q[(i + 1) % n], p[(i + 1) % n]) if k not in f]; F.append(f)
    return mesh(name, V, F, m, None)
@thing('chandelier', tex=256, tris=1800, ref='-', view=(12, 4), cage=0.004, origin=(0, 0, HANG), ao=0.6)
def chandelier():
    br = brass(gloss=0.85); red = mat('enamel', '#a50f1c', 0.85); wax = mat('wax', '#f6ecd2', 0.3); lit = mat('bulb', '#fff3d2', 0.9); g1 = mat('ruby', glass=('#cf1026', 0.50)); g2 = mat('ruby2', glass=('#b0081c', 0.56)); Z = lambda d: HANG - d
    lathe('rose', [(0, Z(0.034)), (0.010, Z(0.034)), (0.022, Z(0.031)), (0.046, Z(0.022)), (0.057, Z(0.010)), (0.060, Z(0.005)), (0.060, Z(0)), (0, Z(0))], red, 64, 16); torus('rim', 0.0595, 0.0028, br, (0, 0, Z(0.0045)), seg=64, side=10, lo=(16, 3))
    # the stem, turned, down through the middle to a point with a drop on it
    lathe('stem', [(0, Z(0.372)), (0.004, Z(0.370)), (0.009, Z(0.360)), (0.006, Z(0.351)), (0.013, Z(0.342)), (0.020, Z(0.325)), (0.014, Z(0.306)), (0.008, Z(0.298)), (0.013, Z(0.291)), (0.013, Z(0.270)), (0.008, Z(0.263)), (0.007, Z(0.235)), (0.013, Z(0.226)), (0.017, Z(0.212)), (0.010, Z(0.196)), (0.0055, Z(0.186)), (0.0050, Z(0.150)), (0.0095, Z(0.142)), (0.0050, Z(0.134)), (0.0042, Z(0.060)), (0.0080, Z(0.052)), (0.0085, Z(0.044)), (0.0055, Z(0.036)), (0, Z(0.030))], br, 48, 6)
    def ring(nm, R, d, r=0.0035, lo=(20, 4)): o = torus(nm, R, r, br, seg=96, side=12, lo=lo); place(o, (0, 0, 0), scale=(1, 1, 1.9)); place(o, (0, 0, Z(d)))
    ring('ring1', 0.158, 0.200, 0.0042, (24, 4)); ring('ring2', 0.088, 0.268, 0.003, (16, 3)); ring('ring3', 0.046, 0.292, 0.0026, (12, 3))
    for i in range(5):
        a = math.radians(i * 72 + 18); c, s = math.cos(a), math.sin(a); at = lambda r, d: (c * r, s * r, Z(d))
        tube('arm%d' % i, [at(0.010, 0.280), at(0.030, 0.293), at(0.058, 0.292), at(0.092, 0.272), at(0.112, 0.240), at(0.116, 0.205), at(0.116, 0.186)], 0.0040, br, side=12, lo=5, n=8, lon=1); tube('strut%d' % i, [at(0.112, 0.236), at(0.138, 0.222), at(0.158, 0.203)], 0.0028, br, side=10, lo=4, n=6, lon=1); tube('curl%d' % i, [at(0.012, 0.215), at(0.050, 0.205), at(0.088, 0.216), at(0.112, 0.236)], 0.0028, br, side=10, lo=4, n=6, lon=1)
        x, y, _ = at(0.116, 0)
        for o in (light(lathe('pan%d' % i, [(0, Z(0.190)), (0.006, Z(0.190)), (0.012, Z(0.186)), (0.0225, Z(0.180)), (0.0230, Z(0.178)), (0.0215, Z(0.1775)), (0.010, Z(0.1815)), (0, Z(0.182))], br, 40, None), lathe('pan%d_l' % i, [(0.004, Z(0.190)), (0.0230, Z(0.179)), (0, Z(0.182))], br, 10, None)), rod('candle%d' % i, 0.0088, 0.0084, 0.052, wax, (0, 0, Z(0.182)), seg=32, lo=7), light(lathe('bulb%d' % i, [(0, Z(0.132)), (0.0068, Z(0.131)), (0.0088, Z(0.124)), (0.0112, Z(0.115)), (0.0100, Z(0.105)), (0.0062, Z(0.095)), (0.0022, Z(0.0865)), (0, Z(0.084))], lit, 32, None), lathe('bulb%d_l' % i, [(0.0072, Z(0.131)), (0.0114, Z(0.114)), (0.0060, Z(0.094)), (0, Z(0.084))], lit, 7, None))): place(o, (x, y, 0))
    # the strings of cut glass: beads, then a pear drop
    w = mat('pin', '#caa24e', 0.7, metal=True, texel=0.4); n = 0
    for R, d0, N, beads, ph in ((0.158, 0.207, 12, 3, 0), (0.088, 0.273, 8, 2, 11), (0.046, 0.297, 6, 1, 30)):
        for i in range(N):
            a = math.radians(i * 360 / N + ph); x, y = math.cos(a) * R, math.sin(a) * R; d = d0 + 0.003
            for k in range(beads): cut('bead%d' % n, [(0, 0), (0.0055, -0.004), (0.0125, -0.0145), (0.0055, -0.025), (0, -0.029)] if 0 else [(0, 0), (0.0125, -0.0150), (0, -0.0300)], (g1, g2)[(k + i) % 2], (x, y, Z(d)), 6, a + (k % 2) * 0.52); n += 1; d += 0.0325
            cut('drop%d' % n, [(0, 0), (0.0052, -0.012), (0.0145, -0.032), (0.0100, -0.041), (0, -0.0465)], (g2, g1)[i % 2], (x, y, Z(d)), 6, a); n += 1; tube('pin%d' % n, [(x, y, Z(d0 - 0.004)), (x, y, Z(d + 0.002))], 0.0008, w, side=6, lo=3, n=1, lon=1, caps=False)
    cut('point', [(0, 0), (0.006, -0.010), (0.0165, -0.028), (0.011, -0.038), (0, -0.0455)], g1, (0, 0, Z(0.3745)), 8)


# ------------------------------------------------------------------ THE FITTED WARDROBES' DOORS at Tewkes Road: white, two raised panels, the top one arched, a crystal (or chrome) knob
# (nought's the middle of its foot, half-way through it; it opens on the left, its knob on the right. The level turns it over for the other hand)
def robe_door(w, h, crystal):
    T = 0.02; hw = w / 2 - 0.068; wt = mat('white', texel=1, make=lambda n: dict(col=n.mix('#f6f6f2', '#f3f3ee', n.map(n.noise(0.16, 3), 0.3, 0.7)), gloss=0.42, bump=n.bump(n.noise(0.02, 3), 0.0002))); bk = mat('inside', '#f1efe8', 0.25, texel=0.3); zm = 0.462 * h
    def prof(a, b):
        out = np.zeros(len(a))
        for z0, z1, rise in (((0.060, h - 0.050, 0.055),) if h < 1 else ((0.085, zm - 0.040, 0.0), (zm + 0.040, h - 0.075, 0.085))):
            u = np.clip(np.abs(a) / (hw * 0.90), 0, 1); top = z1 - rise * (1 - np.cos(math.pi * u)) / 2; k = 1 / np.sqrt(1 + (rise * math.pi / 2 / (hw * 0.9) * np.sin(math.pi * u)) ** 2); d = np.minimum(np.minimum(hw - np.abs(a), b - z0), (top - b) * k); out = np.where(d > 0, -0.0065 * step(d, 0, 0.007) + 0.0065 * step(d, 0.012, 0.042), out)
        return out
    def f(a, b): e = np.minimum(np.minimum(w / 2 - np.abs(a), b), h - b); return np.stack([a, -T / 2 - prof(a, b) + 0.0025 * np.clip(1 - e / 0.004, 0, 1) ** 2, b], 1)
    fine = lambda x0, x1, n: np.linspace(x0, x1, n + 1)
    for nm, z0, z1 in (('low', 0, zm), ('up', zm, h)): net(nm, f, [-w / 2, w / 2], [z0, z1], wt, 230, front=(0, -1, 0))
    # (its back and edges: open behind the face, or its hidden front would come through the grooves)
    X, Z, a, b = w / 2 - 0.0002, h - 0.0002, -T / 2 + 0.0024, T / 2; leaf = lambda nm: mesh(nm, [(x, y, z) for y in (a, b) for x, z in ((-X, 0.0002), (X, 0.0002), (X, Z), (-X, Z))], [(4, 7, 6, 5), (1, 5, 6, 2), (4, 0, 3, 7), (3, 2, 6, 7), (0, 4, 5, 1)], bk, None); light(leaf('leaf'), leaf('leaf_l'))      # (not same(): the ones baked after it would run over its edges in the picture)
    kx, kz = w / 2 - 0.048, 0.48 * h if h > 1 else 0.10; br = mat('chromek', '#cfd3d8', 0.85, metal=True, texel=1.5); kn = mat('knob', '#dfeaf2', 0.95, texel=2) if crystal else br; at = lambda o: place(o, (kx, -T / 2, kz), (90, 0, 0))
    at(light(lathe('rose', [(0, 0), (0.015, 0), (0.015, 0.0015), (0.012, 0.004), (0.006, 0.006), (0.0055, 0.018), (0, 0.018)], br, 40, None), lathe('rose_l', [(0.015, 0), (0.0145, 0.002), (0.0055, 0.006), (0.0055, 0.018)], br, 10, None)))
    if crystal: at(light(*[cut(nm, [(0, 0.0425), (0.0105, 0.0415), (0.0165, 0.032), (0.0165, 0.026), (0.0085, 0.016)], kn, (0, 0, 0), 8) for nm in ('knob', 'knob_l')]))
    else: at(light(lathe('knob', [(0, 0.014), (0.006, 0.014), (0.0125, 0.019), (0.016, 0.026), (0.0145, 0.034), (0.008, 0.039), (0, 0.0402)], kn, 40, None), lathe('knob_l', [(0.006, 0.014), (0.0155, 0.022), (0.0155, 0.031), (0, 0.0402)], kn, 12, None)))
@thing('tw-robe-door', tex=384, tris=200, ref='-', view=(-20, 8), cage=0.008, origin=ORG, ao=0.8)
def tw_robe_door(): robe_door(0.480, 1.942, True)
@thing('tw-robe-door-2', tex=384, tris=200, ref='-', view=(-20, 8), cage=0.008, origin=ORG, ao=0.8)
def tw_robe_door_2(): robe_door(0.5915, 2.092, False)
@thing('tw-robe-door-top', tex=256, tris=200, ref='-', view=(-20, 8), cage=0.008, origin=ORG, ao=0.8)
def tw_robe_door_top(): robe_door(0.720, 0.502, True)


if __name__ == '__main__': make()
