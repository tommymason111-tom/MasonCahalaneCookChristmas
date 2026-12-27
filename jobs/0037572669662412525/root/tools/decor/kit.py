# (used by club.py and park.py) WHAT SANDY BAY'S CHRISTMAS DECORATIONS ARE MADE FROM. A Deck is a heap of pieces; a piece knows, at every corner, its colour, what kind of thing it is and which way it faces; and
# there are ways to add to it: boxes, things turned on a lathe, tubes, cloths, bows, balls, sprigs of fir (the pictures of them the houses' trees are made from: ../trees), ropes of it, tinsel, foil, paper chains,
# presents, candles. Then bake() works out the light on it all, and save() packs it for js/xmas/decor_look.js to draw.
import sys, os, json, math, gzip, struct; import numpy as np, bpy      # (bpy: Blender's python; only for finding what a ray hits)
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../trees')); sys.path.insert(0, os.path.join(HERE, '../park'))
from bits import lathe as _lathe, bow as _bow, star5, flat
AT = json.load(open(os.path.join(HERE, '../trees/page.json'))); TAU = 2 * math.pi
LEAF, TINSEL, GLASS, SATIN, GLITTER, BANDS, METAL, CLOTH, PLAIN, ART, LIT = range(11); BALLS = (GLASS, SATIN, GLITTER, BANDS)
V = lambda *a: np.array(a, 'f8'); norm = lambda v: np.asarray(v, 'f8') / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); UP = V(0, 1, 0)
lin = lambda c: tuple((v / 255 / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c); hexc = lambda h: np.array(lin((h >> 16, h >> 8 & 255, h & 255)))
RED, GREEN, GOLD, SILVER, WHITE, BLUE = (0.50, 0.010, 0.016), (0.012, 0.16, 0.050), (0.86, 0.50, 0.12), (0.78, 0.79, 0.82), (0.80, 0.79, 0.76), (0.020, 0.080, 0.42)      # (plain light, as things are lit)
def turn(ry=0, rx=0, rz=0):
    c, s = math.cos(ry), math.sin(ry); Y = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); c, s = math.cos(rx), math.sin(rx); X = np.array([[1, 0, 0], [0, c, -s], [0, s, c]]); c, s = math.cos(rz), math.sin(rz); return Y @ X @ np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def smooth(P, n=4):
    """a line through these places, rounded off"""
    P = np.array(P, 'f8'); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2):
        for k in range(n): t = k / n; a, b, c, d = Q[i - 1:i + 3]; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-1]])
def swag(a, b, sag, n=12): t = np.linspace(0, 1, n + 1)[:, None]; return np.asarray(a) * (1 - t) + np.asarray(b) * t - UP * sag * 4 * t * (1 - t)
def evenly(P, step):
    """the same line, in even steps"""
    P = np.asarray(P, 'f8'); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(1, round(d[-1] / step)); s = np.linspace(0, d[-1], n + 1); return np.stack([np.interp(s, d, P[:, k]) for k in range(3)], 1)
def trim(n, rows):      # (as ../trees/tree.py: how wide a sprig's card has to be, up it)
    e = np.array(AT[n]['edge']); v = (np.arange(48) + 0.5) / 48; out = []
    for s, g in ((-1, e[:, 0]), (1, e[:, 1])):
        w = np.interp(rows, v, np.maximum(g * s, 0))
        for _ in range(60):
            d = np.maximum(g * s, 0) - np.interp(v, rows, w); i = d.argmax()
            if d[i] < 0.0005: break
            k = np.searchsorted(rows, v[i]) - 1; f = (v[i] - rows[k]) / (rows[k + 1] - rows[k]); w[k] += d[i] * (1 - f) * 1.02; w[k + 1] += d[i] * f * 1.02
        out.append(w + 0.001)
    return out
ROWS = np.array([0, 0.36, 1.0]); TRIM = {n: trim(n, ROWS) for n in ('b0', 'b1', 'b2', 's0', 's1', 's2')}

class Deck:
    def __init__(s, reg, seed=1): s.B = []; s.R = [(np.eye(3), np.zeros(3))]; s.reg = reg; s.r = np.random.default_rng(seed); s.bulbs = []; s.marks = []; s.solids = []; s.small = 0; s.part = ''; s.lit = 1.0; s.n = 0
    def at(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, k=1.0):
        h = s
        class A:
            def __enter__(a): R, t = h.R[-1]; h.R.append((R @ turn(ry, rx, rz) * k, R @ V(x, y, z) + t)); return h
            def __exit__(a, *e): h.R.pop()
        return A()
    def to(s, p): R, t = s.R[-1]; return np.asarray(p, 'f8') @ R.T + t
    def way(s, n): return norm(np.asarray(n, 'f8') @ s.R[-1][0].T)
    @property
    def k(s): return np.linalg.norm(s.R[-1][0][:, 0])
    # small: 1 it's left out from across the road (what's on the tables); lit: how much of the light round about gets to it
    def add(s, P, T, kind, N, uv=(0, 0), col=(1, 1, 1), gloss=1.0, ax=None, sd=None, sway=0.0, lit=None, two=False, soft=0):
        P = s.to(np.asarray(P, 'f8').reshape(-1, 3)); m = len(P); f = lambda v, w: np.broadcast_to(np.asarray(v, 'f8'), (m, w)).copy() if v is not None else np.zeros((m, w)); N = s.way(f(N, 3)); T = np.asarray(T, int).reshape(-1, 3)
        if kind > BANDS: g = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ok = np.linalg.norm(g, axis=1) > 1e-11; T, g = T[ok], g[ok]; w = (g * (N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]])).sum(1) < 0; T = T.copy(); T[w] = T[w][:, ::-1]
        sd = f(sd, 4) if sd is not None and np.shape(sd)[-1] == 4 else np.c_[f(sd, 3) @ s.R[-1][0].T, np.zeros(m)] if sd is not None else np.zeros((m, 4)); s.B.append(dict(p=P, t=T, k=np.full(m, kind), n=N, uv=f(uv, 2), c=np.c_[f(col, 3), np.full(m, gloss)], ax=np.c_[f(ax, 3) @ s.R[-1][0].T / s.k if ax is not None else np.zeros((m, 3)), np.full(m, sway)], sd=sd, lit=np.full(m, s.lit if lit is None else lit), small=s.small, part=s.part, two=two, soft=soft))
    # ---- shapes. pic: one of art.py's pictures on it
    def uv(s, pic, u, v): x, y, w, h = s.reg[pic]; e = 0.35 / 1024; return np.stack([x + e + (w - 2 * e) * np.asarray(u, 'f8'), y + e + (h - 2 * e) * np.asarray(v, 'f8')], -1)
    def quad(s, a, b, c, d, pic=None, col=(1, 1, 1), gloss=.12, kind=PLAIN, uvs=((0, 1), (1, 1), (1, 0), (0, 0)), n=None, two=False, lit=None):
        """corners: bottom left, bottom right, top right, top left, as you look at it"""
        a, b, c, d = (np.asarray(q, 'f8') for q in (a, b, c, d)); n = norm(np.cross(b - a, d - a)) if n is None else n; U = np.array(uvs, 'f8'); s.add([a, b, c, d], [(0, 1, 2), (0, 2, 3)], ART if pic else kind, n, s.uv(pic, U[:, 0], U[:, 1]) if pic else (gloss, 0), col, gloss, two=two, lit=lit)
    def tiled(s, o, du, dv, w, h, pic, m, col=(1, 1, 1), gloss=.1, n=None, two=False, off=(0, 0)):
        """a flat piece covered in a t_ picture, over and over: m metres across one of it"""
        o, du, dv = (np.asarray(q, 'f8') for q in (o, du, dv)); r = s.reg[pic]; mv = m * r[3] / r[2]; us, vs = [sorted({0.0, L, *[float(q) for q in np.arange(math.floor(f) * M - f * M, L, M) if 0 < q < L]}) for L, M, f in ((w, m, off[0]), (h, mv, off[1]))]
        for i in range(len(us) - 1):
            for j in range(len(vs) - 1):
                a, b, c, d = us[i], us[i + 1], vs[j], vs[j + 1]; fu, fv = math.floor(((a + b) / 2) / m + off[0]), math.floor(((c + d) / 2) / mv + off[1]); g = lambda x, y: (x / m + off[0] - fu, 1 - (y / mv + off[1] - fv)); s.quad(o + du * a + dv * c, o + du * b + dv * c, o + du * b + dv * d, o + du * a + dv * d, pic, col, gloss, uvs=(g(a, c), g(b, c), g(b, d), g(a, d)), n=n, two=two)
    def box(s, w, h, d, col=(1, 1, 1), gloss=.15, kind=PLAIN, b=.004, pic=None, uv=None, skip='', y=0.0):
        """w along x, h up from y, d along z; b: how soft its edges are. pic: the same picture on every side"""
        X, Y, Z = w / 2, h, d / 2; b = min(b, w / 2.1, h / 2.1, d / 2.1); L, H = V(-X, y, -Z), V(X, y + Y, Z); P, N, U, T = [], [], [], []; at = {}
        for ax in range(3):
            for sd in (0, 1):
                a, c = [(2, 1), (0, 2), (0, 1)][ax]; o = len(P); hide = 'lrbtkf'[ax * 2 + sd] in skip
                for i, j in ((0, 0), (1, 0), (1, 1), (0, 1)):
                    p = V(0, 0, 0); p[ax] = H[ax] if sd else L[ax]; p[a] = H[a] - b if i else L[a] + b; p[c] = H[c] - b if j else L[c] + b; n = V(0, 0, 0); n[ax] = 1 if sd else -1; e = [0, 0, 0]; e[ax], e[a], e[c] = sd, i, j; at[ax, tuple(e)] = len(P); P.append(p); N.append(n); U.append((i, 1 - j))
                if not hide: T += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        if b > 0:
            for ax in range(3):
                p, q = [k for k in range(3) if k != ax]
                for i in (0, 1):
                    for j in (0, 1):
                        def e(v, w): r = [0, 0, 0]; r[ax], r[p], r[q] = v, i, j; return at[w, tuple(r)]
                        A, B_, C, D_ = e(0, p), e(1, p), e(1, q), e(0, q); T += [(A, B_, C), (A, C, D_)]
            for e in [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]: T.append((at[0, e], at[1, e], at[2, e]))
        if pic: s.add(P, T, ART, N, s.uv(pic, *np.array(U, 'f8').T), col, gloss)
        else: s.add(P, T, kind, N, uv if uv is not None else (gloss, 0), col, gloss)
    def lathe(s, prof, seg=16, col=(1, 1, 1), kind=PLAIN, uv=(.2, 0), wob=None, pic=None, reps=1, gloss=.2, span=None, **k):
        """turned round: [(out, up)...]; pic: wrapped round it, reps times, from its bottom to its top"""
        P, T, N = _lathe(prof, seg, wob); m = seg + 1; n = len(prof)
        if pic:
            d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(prof, 'f8'), axis=0), axis=1))]; d /= d[-1]; q = seg // reps; Q, M, U, T2 = [], [], [], []
            for j in range(n - 1):
                for i in range(seg): a = i % q; o = len(Q); I = (j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i); Q += [P[e] for e in I]; M += [N[e] for e in I]; U += [(a / q, 1 - d[j]), ((a + 1) / q, 1 - d[j]), ((a + 1) / q, 1 - d[j + 1]), (a / q, 1 - d[j + 1])]; T2 += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
            s.add(Q, T2, ART, M, s.uv(pic, *np.array(U).T), col, gloss, **k)
        else: s.add(P, T, kind, N, uv, col, gloss, **k)
    def tube(s, P, r, seg=6, col=(1, 1, 1), kind=PLAIN, uv=(.3, 0), k=None, pic=None, m=.1, caps=True, **o):
        """along a line; r: how thick; k: how much of that at each place. pic: a t_ one wound round it, m metres of it to a go"""
        P = np.asarray(P, 'f8'); n = len(P); g = norm(np.gradient(P, axis=0)); a = norm(np.cross(g[0], UP if abs(g[0][1]) < .9 else V(1, 0, 0))); Q, N, U, T = [], [], [], []; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; ks = np.broadcast_to(np.asarray(1.0 if k is None else k, 'f8'), (n,)); rings = []
        for i in range(n): a = norm(a - g[i] * (a @ g[i])); b = np.cross(g[i], a); rings.append([(P[i] + (a * math.cos(t) + b * math.sin(t)) * r * ks[i], a * math.cos(t) + b * math.sin(t)) for t in np.arange(seg + 1) / seg * TAU])
        if pic:
            for i in range(n - 1):
                f = math.floor((d[i] + d[i + 1]) / 2 / m + 1e-6)
                for j in range(seg): o_ = len(Q); [(Q.append(rings[x][y][0]), N.append(rings[x][y][1]), U.append((min(1, max(0, d[x] / m - f)), y / seg))) for x, y in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]; T += [(o_, o_ + 1, o_ + 2), (o_, o_ + 2, o_ + 3)]
            s.add(Q, T, ART, N, s.uv(pic, *np.array(U).T), col, o.pop('gloss', .5), **o)
        else:
            for R in rings: Q += [q for q, _ in R[:-1]]; N += [q for _, q in R[:-1]]
            for i in range(n - 1): T += [t for j in range(seg) for t in ((i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg), (i * seg + j, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j))]
            if caps:
                for i, w in ((0, -1), (n - 1, 1)): o_ = len(Q); Q += [q for q, _ in rings[i][:-1]]; N += [g[i] * w] * seg; T += [(o_, o_ + j, o_ + j + 1) for j in range(1, seg - 1)]
            s.add(Q, T, kind, N, uv, col, **o)
    def blob(s, rx, ry=None, rz=None, seg=10, col=(1, 1, 1), kind=PLAIN, uv=(.15, 0), y0=-1.0, **k):
        """a rounded lump, its middle at nought; y0: cut off flat below that much of its height"""
        ry, rz = ry or rx, rz or rx; n = max(4, seg // 2 + 1); pr = [(math.cos(a), math.sin(a)) for a in np.linspace(math.asin(max(-1, y0)), math.pi / 2, n)]; P, T, N = _lathe([(max(1e-4, r), y) for r, y in pr], seg); s.add(P * V(rx, ry, rz), T, kind, norm(np.array([V(p[0] / rx, p[1] / ry, p[2] / rz) for p in P])), uv, col, **k)
    def sheet(s, f, nu, nv, pic=None, col=(1, 1, 1), kind=CLOTH, uv=(1.0, 0), m=None, two=True, gloss=.05, **k):
        """a cloth: f(u, v) -> where, for u and v from 0 to 1. pic: over all of it (or a t_ one, m = (times across, times down))"""
        us, vs = np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1); G = np.array([[f(u, v) for u in us] for v in vs], 'f8'); du, dv = np.gradient(G, axis=1), np.gradient(G, axis=0); N = norm(np.cross(du, dv))
        if not pic: I = lambda i, j: j * (nu + 1) + i; s.add(G.reshape(-1, 3), [t for j in range(nv) for i in range(nu) for t in ((I(i, j), I(i + 1, j), I(i + 1, j + 1)), (I(i, j), I(i + 1, j + 1), I(i, j + 1)))], kind, N.reshape(-1, 3), uv, col, gloss, two=two, **k); return
        mu, mv = m or (1, 1); Q, M, U, T = [], [], [], []
        for j in range(nv):
            for i in range(nu):
                fu, fv = math.floor((i + .5) / nu * mu), math.floor((j + .5) / nv * mv); o = len(Q)
                for a, b in ((0, 0), (1, 0), (1, 1), (0, 1)): Q.append(G[j + b, i + a]); M.append(N[j + b, i + a]); U.append(((i + a) / nu * mu - fu, 1 - ((j + b) / nv * mv - fv)))
                T += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        s.add(Q, T, ART, M, s.uv(pic, *np.clip(np.array(U), 0, 1).T), col, gloss, two=two, **k)
    # ---- what Christmas is made of
    def ball(s, p, r, kind=GLASS, col=RED, thread=None, out=None, sway=0.0):
        """a glass ball, r across half of it, its middle at p. thread: hung on one that long. out: which way's out from the tree or the rope it's on (nought: it's hanging free)"""
        w = math.sqrt(r * s.k / .5); s.add([p] * 4, [(0, 1, 3), (0, 3, 2)], kind, out if out is not None else (0, 0, 0), sd=[(-1, -1, 0, w), (1, -1, 0, w), (-1, 1, 0, w), (1, 1, 0, w)], col=col, sway=sway); s.B[-1]['r'] = r * s.k
        if thread: x, y, z = p; s.tube([(x, y + r * 1.35, z), (x, y + r * 1.35 + thread, z)], .0011, 3, (.5, .5, .5), METAL, (.4, 0), caps=False)
    def bow(s, p, size, face=(0, 0, 1), col=RED, tails=1.0, wide=1.0, edged=True, up=UP):
        P, T, N = _bow(size, tails, wide); o = norm(face); u = norm(np.asarray(up) - o * (np.asarray(up) @ o)); r = np.cross(u, o); M = np.stack([r, u, o]); s.add(P @ M + p, T, CLOTH, N @ M, [(0.12, (0.01, 0.99)[i % 2] if i < len(P) - 9 else 0) for i in range(len(P))] if edged else (0.35, 0), col, two=True)
    def star(s, p, R, face=(0, 0, 1), col=GOLD, kind=METAL, uv=(.3, .3), deep=.2, inner=.45, spin=0):
        P, T = star5(R, R * inner, R * deep); P, T, N = flat(P, T); c, q = math.cos(spin), math.sin(spin); Z = np.array([[c, q, 0], [-q, c, 0], [0, 0, 1]]); o = norm(face); r = norm(np.cross(UP, o)); M = Z @ np.stack([r, np.cross(o, r), o]); s.add(P @ M + p, T, kind, N @ M, uv, col)
    def sprig(s, n, base, way, face, k=1.0, droop=.14, fold=.22, tint=(1, 1, 1), sway=.6, lit=(0.55, 1.0)):
        """a sprig of fir from base going way, its top side towards face; lit: how much light gets to it at its foot and at its tip"""
        A = norm(way); S = norm(np.cross(A, face)); Nn = np.cross(S, A); x0, x1, y0, y1 = AT[n]['m']; r = AT[n]['r']; l, w = TRIM[n]; L = (y1 - y0) * k; P, U, D, M, C, Q = [], [], [], [], [], []
        for j, v in enumerate(ROWS):
            mid = np.asarray(base) + A * (y0 + (y1 - y0) * v) * k - Nn * droop * L * v * v
            for x in (-l[j], 0.0, w[j]): sd = S * x * k - Nn * fold * abs(x) * k; P.append(mid + sd); D.append(sd); U.append([r[0] + r[2] * np.clip((x - x0) / (x1 - x0), 0, 1), r[1] + r[3] * (1 - v)]); M.append(norm(Nn + S * np.sign(x) * .35 + A * .2 * v)); C.append(np.array(tint) * (.86 + .24 * v)); Q.append(lit[0] + (lit[1] - lit[0]) * v)
        T = [t for j in (0, 1) for i in (0, 1) for e in [j * 3 + i] for t in ((e, e + 1, e + 4), (e, e + 4, e + 3))]; s.add(P, T, LEAF, M, U, np.clip(np.array(C) * .8, 0, 1), 1.0, A, np.array(D), sway, lit=np.array(Q) * s.lit)
    def rope(s, P, r=.075, per=34, back=None, bulbs=0, hue=(0xffd9a0,), balls=None, bows=None, wrap=None, bk=0, dull=1.0):
        """a rope of fir along P (metres), r thick, per sprigs to a metre. back: which way's the wall behind it (none poke into that). bulbs: so many to the metre; balls: (to a metre, sizes, kinds); bows: where along it (0..1); wrap: a colour of tinsel wound round it"""
        P = np.asarray(P, 'f8'); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); n = max(2, round(L * per)); Q = evenly(P, L / n); g = norm(np.gradient(Q, axis=0)); R = s.r
        for i in range(n):
            u = norm(np.cross(g[i], UP if abs(g[i][1]) < .92 else V(1, 0, 0))); w = np.cross(u, g[i])
            for _ in range(8):
                a = i * 2.39996 + R.normal(0, .35); o = u * math.cos(a) + w * math.sin(a)
                if back is None or o @ np.asarray(back) < .25: break
            f = 1 if i % 2 else -1; way = norm(g[i] * f * 1.0 + o * R.uniform(.42, .85)); nm = ('s2', 'b2', 's1')[i % 3]; k = r * R.uniform(1.5, 2.0) / (AT[nm]['m'][3]); t = R.uniform(.84, 1.14) * dull; s.sprig(nm, Q[i] - way * k * .03, way, norm(o + g[i] * .1), k, tint=(t, t, t), droop=.10, lit=(.5, 1.0))
        out = -np.asarray(back) if back is not None else None
        def on(i, k=1.0):      # (a place on the outside of it, on the side you see)
            u = norm(np.cross(g[i], UP if abs(g[i][1]) < .92 else V(1, 0, 0))); w = np.cross(u, g[i]); a = R.uniform(0, TAU); o = u * math.cos(a) + w * math.sin(a)
            if out is not None: o = norm(o * .9 + out * 1.0)
            return Q[i] + o * r * k, o
        if wrap is not None: m = max(8, round(L * 26)); W = evenly(P, L / m); gw = norm(np.gradient(W, axis=0)); a = np.arange(len(W)) / m * L / .20 * TAU; u = norm(np.cross(gw, UP + V(.01, 0, .01))); w = np.cross(u, gw); s.tinsel(W + (u * np.cos(a)[:, None] + w * np.sin(a)[:, None]) * r * .78, .042, wrap)
        if bulbs:
            for j in range(round(L * bulbs)): p, o = on(min(n, int((j + .5) / (L * bulbs) * n)), .74); s.bulb(p, hue[j % len(hue)], kind=bk)
        if balls:
            per_, sizes, kinds = balls
            for j in range(round(L * per_)): p, o = on(min(n, int((j + .5) / (L * per_) * n)), .72); rr = sizes[j % len(sizes)]; kd, c = kinds[j % len(kinds)]; s.ball(p - UP * rr * .5, rr, kd, c, out=o)
        for b in bows or (): i = min(n, int(b * n)); f = out if out is not None else norm(np.cross(g[i], UP)); s.bow(Q[i] + f * r * .9 + UP * r * .15, r * 1.25, f)
    def wreath(s, R=.17, r=.062, hue=None, bow=RED, balls=None, per=30, seed=None):
        """flat to z, its middle at nought"""
        a = np.linspace(0, TAU, 33); s.rope(np.stack([np.sin(a) * R, np.cos(a) * R, np.full(33, .02)], 1), r, per, back=(0, 0, -1), bulbs=9 if hue else 0, hue=hue or (0,), balls=balls)
        if bow: s.bow((0, -R, .02 + r * 1.0), r * 1.35, (0, 0, 1), bow, 1.15)
    def tinsel(s, P, w=.05, col=GOLD, sway=0.0):
        """a length of tinsel along P; it's turned to face you, so it only wants a strip"""
        P = np.asarray(P, 'f8'); g = norm(np.gradient(P, axis=0)); r = AT['tinsel']['r']; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))] / .20
        for i in range(len(P) - 1):
            f = math.floor(d[i] + 1e-6); q = norm(np.cross(g[i], UP if abs(g[i][1]) < .92 else V(1, 0, 0))); Q, D, U, A, N = [], [], [], [], []
            for e in (i, i + 1):
                q = norm(np.cross(g[e], UP if abs(g[e][1]) < .92 else V(1, 0, 0)))
                for sd in (-1, 1): D.append(q * sd * w / 2); Q.append(P[e] + D[-1]); A.append(g[e]); N.append(norm(np.cross(q, g[e]) + q * sd * .4)); U.append([r[0] + r[2] * min(.98, max(.02, d[e] - f)), r[1] + r[3] * (.02 if sd > 0 else .98)])
            s.add(Q, [(0, 1, 3), (0, 3, 2)], TINSEL, N, U, col, ax=A, sd=D, sway=sway)
    def foil(s, P, w=.17, cols=(RED, GOLD), fold=.024, twist=2.2):
        """a foil ceiling garland: a strip cut and folded into a concertina, twisting as it goes, the colours a length at a time"""
        P = evenly(P, fold); n = len(P); g = norm(np.gradient(P, axis=0)); Q, N, C, T = [], [], [], []
        for i in range(n):
            a = i * fold * twist + .35 * (i % 2 * 2 - 1); u = norm(np.cross(g[i], UP if abs(g[i][1]) < .9 else V(1, 0, 0))); v = np.cross(u, g[i]); d = u * math.cos(a) + v * math.sin(a); e = -u * math.sin(a) + v * math.cos(a); W = w / 2 * (1.0 if i % 2 else .78); c = np.array(cols[int(i * fold / .40) % len(cols)]); zig = (i % 2 * 2 - 1) * fold * .1
            for x in (-1, 1): Q.append(P[i] + d * W * x + e * zig); N.append(norm(e + g[i] * (i % 2 * 2 - 1) * .95 + d * x * .35)); C.append(c)
            if i: o = (i - 1) * 2; T += [(o, o + 1, o + 3), (o, o + 3, o + 2)]
        s.add(Q, T, METAL, N, (.40, .07), C, two=True)
    def chain(s, P, r=.036, w=.026, cols=None):
        """a paper chain: loops of coloured paper, each through the next"""
        cols = cols or ((.52, .012, .020), (.020, .22, .070), (.80, .42, .035), (.78, .76, .70), (.030, .10, .42)); P = evenly(P, r * 1.62); g = norm(np.gradient(P, axis=0))
        for i in range(len(P)):
            q = norm(np.cross(g[i], UP)); u = np.cross(q, g[i]); a, b = (q, u) if i % 2 else (u, q); tilt = s.r.normal(0, .16); a, b = a * math.cos(tilt) + b * math.sin(tilt), b * math.cos(tilt) - a * math.sin(tilt); Q, N, T = [], [], []; m = 8
            for j in range(m + 1):
                t = j / m * TAU; o = g[i] * math.cos(t) * 1.12 + a * math.sin(t) * .88
                for sd in (-1, 1): Q.append(P[i] + o * r + b * sd * w / 2); N.append(o)
            for j in range(m): e = j * 2; T += [(e, e + 1, e + 3), (e, e + 3, e + 2)]
            s.add(Q, T, PLAIN, N, (.12, 0), cols[i % len(cols)], two=True)
    def fan(s, R, col, col2=None, face=(0, 0, 1), n=22, p=(0, 0, 0)):
        """a tissue-paper rosette: a pleated disc"""
        o = norm(face); r = norm(np.cross(UP, o)); u = np.cross(o, r); Q, N, C, T = [], [], [], []
        for i in range(n):
            a0, a1, am = i / n * TAU, (i + 1) / n * TAU, (i + .5) / n * TAU
            for x, y, z0, z1 in ((a0, am, 0, 1), (am, a1, 1, 0)):
                e = len(Q); d0, d1 = r * math.cos(x) + u * math.sin(x), r * math.cos(y) + u * math.sin(y); nn = norm(o + (np.cross(o, (d0 + d1))) * (.55 if z1 else -.55))
                for d, z, k in ((d0, z0, .12), (d1, z1, .12), (d1, z1, 1), (d0, z0, 1)): Q.append(np.asarray(p) + d * R * k + o * z * R * .16); N.append(nn); C.append(col if k < .5 or not col2 else col2)
                T += [(e, e + 1, e + 2), (e, e + 2, e + 3)]
        s.add(Q, T, PLAIN, N, (.1, 0), C, two=True)
    def honey(s, r, col, n=16):
        """a honeycomb tissue ball, its middle at nought"""
        Q, N, C, T = [], [], [], []; c = np.array(col)
        for i in range(n):
            a = i / n * TAU; o = V(math.cos(a), 0, math.sin(a)); q = V(-math.sin(a), 0, math.cos(a)); e = len(Q)
            for j, t in enumerate(np.linspace(-math.pi / 2, math.pi / 2, 9)):
                for k in (.30, 1.0): R = r * math.cos(t) * k + .002; Q.append(o * R + UP * r * math.sin(t) * (k if k == 1 else .9)); N.append(norm(o * math.cos(t) + UP * math.sin(t) + q * .35)); C.append(c * (1.05 if k == 1 else .28))
            T += [x for j in range(8) for b in [e + j * 2] for x in ((b, b + 1, b + 3), (b, b + 3, b + 2))]
            for sg in (1,):      # (each leaf to the next, half way out: what makes the comb of it)
                a2 = (i + 1) / n * TAU; o2 = V(math.cos(a2), 0, math.sin(a2)); e = len(Q)
                for j, t in enumerate(np.linspace(-1.2, 1.2, 6)): k = .80 if j % 2 else .97; [(Q.append(w * r * math.cos(t) * k + UP * r * math.sin(t) * k), N.append(norm(w * math.cos(t) + UP * (math.sin(t) + (.8 if j % 2 else -.8)))), C.append(c * (.55 if j % 2 else 1.0))) for w in (o, o2)]
                T += [x for j in range(5) for b in [e + j * 2] for x in ((b, b + 1, b + 3), (b, b + 3, b + 2))]
        s.add(Q, T, PLAIN, N, (.06, 0), C, two=True)
    def present(s, w, h, d, pic=0, rib=GOLD, bow=.05, foil=None):
        """a wrapped box with a ribbon round it both ways and a bow on top"""
        if foil: s.box(w, h, d, foil, kind=METAL, uv=(.42, .10), b=.006)
        else: s.box(w, h, d, pic=f'paper{pic}', gloss=.35, b=.005)
        e, t = .0014, min(w, d) * .075
        for x in (0, 1):
            W, D = (t, d) if x == 0 else (w, t); s.box(W + (e * 2 if x else 0), h + e, D + (0 if x else e * 2), rib, kind=CLOTH, uv=(.25, 0), b=.002, skip='b')
        s.bow((0, h + bow * .18, 0), bow, (0, 1, .12), rib, .55, 1.15, False, up=(0, 0, -1)); s.bow((0, h + bow * .22, 0), bow * .8, (0, 1, .1), rib, 0, 1.1, False, up=(1, 0, .2))
    def candle(s, r=.034, h=.085, wax=(.86, .80, .66), glass=True):
        """a candle in a jar: the wax lit through from its flame. The flame's one of the lights"""
        n = 14; fl = h * .62
        if glass:      # (frosted glass, so it glows all through, brightest up by the flame)
            for y0, y1, c, g in ((.02, .16, (.62, .22, .055), .30), (.16, .34, (.82, .34, .095), .36), (.34, .54, (.95, .48, .16), .42), (.54, .74, (1.0, .60, .25), .50), (.74, .92, (1.0, .66, .32), .52)): s.lathe([(r * (.90 if y0 < .1 else 1), h * y0), (r, h * y1)], n, c, LIT, gloss=g)
            s.lathe([(r, h * .92), (r * 1.035, h * .945), (r * 1.03, h * .985), (r * .92, h * .985), (r * .90, h * .90)], n, (.86, .82, .74), PLAIN, (.7, 0), two=True); s.lathe([(r * .90, h * .84), (.0004, h * .84)], n, (1.0, .74, .38), LIT, gloss=.62); s.lathe([(r * 1.01, h * .30), (r * 1.03, h * .31), (r * 1.03, h * .45), (r * 1.01, h * .46)], n, (.46, .012, .02), CLOTH, (.45, 0)); fl = h * .93
        else: s.lathe([(r, 0), (r, h * .55), (r * .96, h * .60), (r * .3, h * .585), (.0004, h * .58)], n, wax, PLAIN, (.2, 0))
        s.bulb((0, fl + .012, 0), 0xffb04a, .0085, kind=3)
    def cracker(s, L=.20, r=.019, i=0):
        """a cracker lying along x"""
        a = L / 2; body = [(r * .9, -a * .52), (r, -a * .50), (r, a * .50), (r * .9, a * .52)]; c = ((.50, .012, .02), (.012, .18, .06), GOLD)[i % 3]
        with s.at(rz=math.pi / 2, y=r):
            s.lathe(body, 9, pic=f'wrap{i % 3}', reps=1, gloss=.55)
            for sg in (-1, 1): pr = [(r * .9, sg * a * .52), (r * .34, sg * a * .62), (r * .75, sg * a * .74), (r * 1.08, sg * a), ]; s.lathe(pr, 10, c, METAL, (.45, .1), wob=lambda j, k: (.0022 if k % 2 else -.0022) * (j > 0), two=True)
    def bulb(s, p, hue=0xffd9a0, r=.0075, kind=0, k=1.0, ph=None):
        """a fairy light. kind: 0 steady with the odd twinkle, 1 takes its turn (on a string that chases), 2 slowly up and down, 3 a candle's flame, 4 a broken one that flickers, 5 always on, big and soft"""
        s.bulbs.append((*s.to(p), *(hexc(hue) if isinstance(hue, int) else hue), r * s.k, kind, s.r.random() if ph is None else ph, k))
    def string(s, P, per=9, hue=(0xffd9a0,), r=.0065, kind=0, wire=(.012, .03, .016), hang=.018):
        """fairy lights along a wire"""
        P = np.asarray(P, 'f8'); s.tube(P, .0016, 3, wire, caps=False); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); Q = evenly(P, 1 / per)
        for i, q in enumerate(Q): s.bulb(q - UP * hang + s.r.normal(0, .004, 3), hue[i % len(hue)], r, kind, ph=(i % 4) / 4 if kind == 1 else None)
    def shadow(s, x, z, w, d, ry=0.0, y=.0, dark=.5, soft=.12, way=(0, 1, 0)):
        """a soft dark patch on the floor (or whatever way: a wall) under something w by d"""
        s.marks.append((0, s.to((x, y, z)), s.way((math.cos(ry), 0, -math.sin(ry))), s.way(np.cross(way, (math.cos(ry), 0, -math.sin(ry)))) if way == (0, 1, 0) else None, w / 2, d / 2, soft, (0, 0, 0, dark)))
    def patch(s, p, right, up, hw, hh, soft, rgba, kind=0): s.marks.append((kind, s.to(p), s.way(right), s.way(up), hw, hh, soft, rgba))      # (kind 0 a soft patch; 1 a glow; 2 snow spray in a corner, thick at its right and its foot; 3 a flat pool of light)
    def solid(s, x, z, w, d, ry=0.0, y1=1.0, y0=-1.0): p = s.to((x, 0, z)); q = s.way((1, 0, 0)); s.solids.append([round(float(p[0]), 3), round(float(p[2]), 3), w, d, round(ry + math.atan2(-q[2], q[0]), 4), y1, y0])
    def all(s): return {k: np.concatenate([b[k] for b in s.B]) for k in ('p', 'k', 'n', 'uv', 'c', 'ax', 'sd', 'lit')}

# ================================================================ the light
def ways(n): i = np.arange(n) + .5; z = np.sqrt(1 - i / n); r = np.sqrt(i / n); a = i * 2.39996; return np.stack([r * np.cos(a), r * np.sin(a), z], 1)
def bake(D, near, rooms=None, rays=20, reach=.5, dark=.86, bright=.0016, seen=None):
    """how much light there is at every corner. near(P, N) -> the light there'd be with nothing of ours about; rooms: (corners, triangles) of the building, for what's in the way; bright: each fairy light's own"""
    from mathutils.bvhtree import BVHTree; from scipy.spatial import cKDTree
    M = D.all(); P, N, K = M['p'], M['n'], M['k']; Q, T, o = [], [], 0
    for b in D.B:
        k = b['k'][0]
        if k in (LEAF, TINSEL, LIT) or b.get('lv') == 6: continue
        if k in BALLS: r = b['r']; v = b['p'][0] + np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]) * r * .9; t = np.array([(a, c, e) for a in (0, 1) for c in (2, 3) for e in (4, 5)])
        else: v, t = b['p'], b['t']
        Q.append(v); T.append(t + o); o += len(v)
    if rooms: Q.append(rooms[0]); T.append(rooms[1] + o)
    tree = BVHTree.FromPolygons(np.concatenate(Q).tolist(), np.concatenate(T).tolist()); W = ways(rays); ao = np.ones(len(P)); from mathutils import Vector; own = near(P, N)
    for i in np.nonzero(~np.isin(K, (LEAF, TINSEL, LIT)))[0]:
        n = N[i] if K[i] not in BALLS else UP; a = norm(np.cross(n, UP if abs(n[1]) < .9 else V(1, 0, 0))); b = np.cross(n, a); p = Vector(P[i] + n * (.004 if K[i] not in BALLS else .05)); h = 0.0
        for x, y, z in W:
            q = tree.ray_cast(p, Vector(a * x + b * y + n * z), reach)
            if q[0] is not None: h += 1 - (q[3] / reach) ** 1.5
        ao[i] = 1 - dark * h / rays
    L = own * (ao * M['lit'])[:, None]; G = np.zeros_like(P)
    if D.bulbs:
        B = np.array(D.bulbs); t = cKDTree(P); 
        for b in B:
            j = np.array(t.query_ball_point(b[:3], .42)); 
            if not len(j): continue
            d = b[:3] - P[j]; r = np.linalg.norm(d, axis=1); f = (N[j] * d).sum(1) / np.maximum(r, 1e-4); f = np.where(np.isin(K[j], (LEAF, TINSEL)), .45 + .55 * np.abs(f), np.where(np.isin(K[j], BALLS), .6, np.maximum(f, 0) + .12)); G[j] += (bright * b[9] * (b[6] / .0075) ** 2 * f / (r * r + .0010) * np.exp(-r * 4))[:, None] * np.maximum(b[3:6], .02) * (.4 + .6 * M['lit'][j])[:, None]
    print('open', np.percentile(ao, [5, 25, 50, 75]).round(2), 'light', np.percentile(L.max(1), [5, 50, 95]).round(2), 'glow', np.percentile(G.max(1), [50, 90, 99]).round(3)); return L, G

# ================================================================ the file
u8 = lambda v: np.clip(np.round(np.asarray(v) * 255), 0, 255).astype('u1'); q8 = lambda v: np.clip(np.round(np.asarray(v) * 127), -127, 127).astype('i1'); HDR, TOPG = 12.0, 1.5
def pack(D, L, G, parts):
    """parts: [(name, which pieces: a function)]. Each is one drawing: what's small is last in it, so it can be left off from a distance"""
    out, blob, o = [], [], 0
    def put(a):
        nonlocal o
        d = np.ascontiguousarray(a).tobytes(); d += b'\0' * (-len(d) % 4); blob.append(d); o += len(d); return o - len(d)
    st = np.r_[0, np.cumsum([len(b['p']) for b in D.B])]; M = D.all()
    for name, f in parts:
        J = [i for i, b in enumerate(D.B) if f(b)]; hasattr(D, 'items') or J.sort(key=lambda i: (D.B[i]['small'], D.B[i]['k'][0] in (LEAF, TINSEL)))      # (the park's own order: park.py)
        if not J: continue
        c = np.concatenate([np.arange(st[i], st[i + 1]) for i in J]); n = len(c); at = np.r_[0, np.cumsum([len(D.B[i]['p']) for i in J])]; I = np.concatenate([D.B[i]['t'] + a for i, a in zip(J, at)]); big = sum(len(D.B[i]['t']) for i in J if not D.B[i]['small']); p = M['p'][c]; lo, hi = p.min(0) - .01, p.max(0) + .01
        k = M['k'][c]; sd = M['sd'][c].copy(); m = np.isin(k, (LEAF, TINSEL)); sd[m, :3] /= .2
        e = dict(name=name, n=n, big=big * 3, box=[round(float(v), 4) for v in (*lo, *(hi - lo))], wide=n > 65535)
        for key, a in (('p', np.round((p - lo) / (hi - lo) * 65535).astype('u2')), ('u', np.round(np.clip(M['uv'][c], 0, 1) * 65535).astype('u2')), ('x', q8(M['ax'][c])), ('s', q8(sd)), ('c', np.c_[u8(np.sqrt(np.clip(M['c'][c][:, :3], 0, 1))), u8(M['c'][c][:, 3])]), ('l', np.c_[u8(np.sqrt(np.clip(L[c] / HDR, 0, 1))), np.full(n, 255 if name == 'tree' else 0, 'u1')]), ('g', np.c_[u8(np.sqrt(np.clip(G[c] / TOPG, 0, 1))), np.concatenate([D.B[i].get('drop', np.zeros(len(D.B[i]['p']), 'u1')) for i in J])]), ('f', np.c_[q8(M['n'][c]), k.astype('i1')]), ('i', I.astype('u4' if n > 65535 else 'u2'))): e[key] = put(a)
        e['ni'] = I.size; out.append(e); print(name, 'corners', n, 'triangles', len(I), 'of them small', len(I) - big, {('needles', 'tinsel', 'glass', 'satin', 'glitter', 'bands', 'foil', 'cloth', 'plain', 'printed', 'lit')[q]: int((k == q).sum()) for q in range(11) if (k == q).any()})
    return out, blob, put
def save(path, D, L, G, parts, extra=None, more=None):
    P, blob, put = pack(D, L, G, parts); J = dict(parts=P, hdr=HDR, glow=TOPG, solids=D.solids, **(extra or {}))
    if D.bulbs: B = np.array(D.bulbs, 'f4'); J['bulbs'] = dict(n=len(B), p=put(B[:, :3]), c=put(np.c_[u8(np.sqrt(np.clip(B[:, 3:6], 0, 1))), u8(B[:, 8])]), r=put(np.c_[B[:, 6], B[:, 7]].astype('f4')))
    if D.marks:
        Q, C, S, I = [], [], [], []
        for kind, p, r, u, hw, hh, soft, c in D.marks:
            o = len(Q); W, H = hw + soft, hh + soft
            for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): Q.append(p + r * W * x + u * H * y); S.append((W * x, H * y, hw + kind * 100, hh + math.floor(soft * 1000) * 100)); C.append(c)
            I += [o, o + 1, o + 2, o, o + 2, o + 3]
        J['marks'] = dict(n=len(Q), ni=len(I), p=put(np.array(Q, 'f4')), s=put(np.array(S, 'f4')), c=put(np.array(C, 'f4')), i=put(np.array(I, 'u2')))
    if more: more(J, put)
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(path, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(blob), 9, mtime=0)); print(os.path.basename(path), os.path.getsize(path), 'bytes; lights', len(D.bulbs), 'marks', len(D.marks))
def prints(out):
    """each file's fingerprint, into js/xmas/decor_look.js"""
    import hashlib, re; js = os.path.join(HERE, '../../js/xmas/decor_look.js'); F = {f: hashlib.md5(open(f'{out}/{f}', 'rb').read()).hexdigest()[:8] for f in ('decor.webp', 'decor.tex', 'clubdeck.tex', *sorted(q for q in os.listdir(out) if q.startswith('deck_') and q.endswith('.tex'))) if os.path.exists(f'{out}/{f}')}; t = open(js).read(); open(js, 'w').write(re.sub(r'(/\*<files>\*/).*?(/\*</files>\*/)', lambda m: m[1] + 'const FILES = ' + json.dumps(F) + ';' + m[2], t, flags=re.S))
def pictures(page, out, name):
    """the printed things' picture: for phones and headsets (small sizes and big ones together), and for computers"""
    from PIL import Image; import astc_encoder as A
    page.save(f'{out}/{name}.webp', quality=88, method=6); f = np.asarray(page).astype('f4') / 255; f = np.where(f <= .04045, f / 12.92, ((f + .055) / 1.055) ** 2.4); lv, blob, o, b = [], [], 0, 5
    while True:
        h, w = f.shape[:2]; g = np.where(f <= .0031308, f * 12.92, 1.055 * np.maximum(f, 1e-9) ** (1 / 2.4) - .055); px = np.ascontiguousarray(np.dstack([u8(g), np.full((h, w), 255, 'u1')])); cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, b, b, 1, 95)); d = bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA'))); lv.append([w, h, o, len(d)]); d += b'\0' * (-len(d) % 16); blob.append(d); o += len(d)
        if w == 1 and h == 1: break
        a = f[:h // 2 * 2 or 1, :w // 2 * 2 or 1]; f = a.reshape(max(1, h // 2), min(2, h), max(1, w // 2), min(2, w), 3).mean((1, 3))
    h = json.dumps(dict(block=b, levels=lv)).encode(); h += b' ' * (-(len(h) + 4) % 16); open(f'{out}/{name}.tex', 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(blob), 9, mtime=0)); print({n: os.path.getsize(f'{out}/{name}.{n}') for n in ('webp', 'tex')})
