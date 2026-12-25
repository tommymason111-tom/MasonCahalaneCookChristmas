# (used by clubin.py) WHAT THE INSIDE OF THE CLUBHOUSE IS MADE FROM: a heap of triangles that knows, at every corner, its colour, which picture it wears,
# how shiny it is and what kind of thing it is, and a handful of ways to add to it: flat walls that carry their own light, boxes with soft edges, anything
# swept along a line, anything turned on a lathe, cushions, boarding, and things with writing on.
import math
import numpy as np
from clubin_art import LAYERS, REG
LAY = {k: i for i, k in enumerate(LAYERS)}; PLAIN, METAL, GLOW, LAMP = 0, 1, 2, 3
MEAN = dict(plaster=(246,) * 3, oak=(196, 126, 64), wood=(182, 174, 166), leather=(200, 197, 193), cloth=(212,) * 3, boards=(170, 160, 152), carpet=(58, 66, 92))
lin = lambda c: tuple((v / 255 / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c)
v3 = lambda *a: np.array(a, 'f8'); nrm = lambda v: v / max(1e-12, np.linalg.norm(v))
def turn(ry=0, rx=0, rz=0):
    c, s = math.cos(ry), math.sin(ry); Y = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); c, s = math.cos(rx), math.sin(rx); X = np.array([[1, 0, 0], [0, c, -s], [0, s, c]]); c, s = math.cos(rz), math.sin(rz); return Y @ X @ np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
class Heap:
    def __init__(s): s.B = []; s.R = [(np.eye(3), np.zeros(3))]; s.far = False; s.group = 'room'; s.rects = []; s.wear('plaster', (255, 255, 255)); s.solids = []; s.seats = []; s.tops = []
    # ---- how what's added next looks: its picture, its colour (as you'd see it), how shiny, what kind; m: how many metres one repeat of the picture covers
    def wear(s, lay, tint=(255, 255, 255), gloss=.0, kind=PLAIN, m=1.0): s.st = (LAY[lay], lin(tint), gloss, kind, m, lay); return s
    def at(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, k=1.0):
        h = s
        class A:
            def __enter__(a): R, t = h.R[-1]; h.R.append((R @ turn(ry, rx, rz) * k, R @ v3(x, y, z) + t))
            def __exit__(a, *e): h.R.pop()
        return A()
    def add(s, P, N, UV, I, lm=None, col=None):
        P, N, UV, I = np.asarray(P, 'f8').reshape(-1, 3), np.asarray(N, 'f8').reshape(-1, 3), np.asarray(UV, 'f8').reshape(-1, 2), np.asarray(I, 'i8').reshape(-1, 3); R, t = s.R[-1]; P = P @ R.T + t; N = N @ R.T; N /= np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True))
        g = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); ok = np.linalg.norm(g, axis=1) > 1e-10; I, g = I[ok], g[ok]; f = (g * (N[I[:, 0]] + N[I[:, 1]] + N[I[:, 2]])).sum(1) < 0; I = I.copy(); I[f] = I[f][:, ::-1]
        lay, tint, gloss, kind, m, nm = s.st; n = len(P); C = np.tile(np.r_[tint, gloss], (n, 1)) if col is None else np.c_[np.asarray(col), np.full(n, gloss)]
        if lm is None and lay < 7 and len(UV): UV = UV - np.floor(UV.mean(0))
        s.B.append(dict(P=P, N=N, UV=UV, C=C, L=np.full(n, lay), K=np.full(n, kind), LM=np.full((n, 2), -1.0) if lm is None else lm, I=I, g=s.group))
    def quad(s, a, b, c, d, uv=None, n=None):
        a, b, c, d = (np.asarray(q, 'f8') for q in (a, b, c, d)); m = s.st[4]; w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); n = nrm(np.cross(b - a, d - a)) if n is None else np.asarray(n, 'f8'); s.add([a, b, c, d], [n] * 4, uv or [(0, 0), (w / m, 0), (w / m, h / m), (0, h / m)], [(0, 1, 2), (0, 2, 3)])
    def label(s, name, w, h, both=False, gloss=.0, kind=PLAIN, tint=(255, 255, 255)):
        """a drawn thing, w by h, standing on nought, facing +z"""
        l, u0, v0, u1, v1 = REG[name]; st = s.st; s.st = (l, lin(tint), gloss, kind, 1, LAYERS[l]); s.quad((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, h, 0), (-w / 2, h, 0), [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], (0, 0, 1))
        if both: s.quad((w / 2, 0, -.0005), (-w / 2, 0, -.0005), (-w / 2, h, -.0005), (w / 2, h, -.0005), [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], (0, 0, -1))
        s.st = st
    def sheet(s, o, du, dv, w, h, dots=20, holes=(), spin=False, nx=1, ny=1):
        """a big flat piece (a wall, a floor, a table's top) that carries its own picture of the light on it, dots to the metre. o: a corner; holes: (u0, u1, v0, v1)"""
        o, du, dv = np.asarray(o, 'f8'), np.asarray(du, 'f8'), np.asarray(dv, 'f8'); R, t = s.R[-1]; k = len(s.rects); s.rects.append([w, h, dots]); us = sorted({0, w, *[min(w, max(0, q)) for a in holes for q in a[:2]], *[w * i / nx for i in range(nx)]}); vs = sorted({0, h, *[min(h, max(0, q)) for a in holes for q in a[2:]], *[h * i / ny for i in range(ny)]}); n = np.cross(du, dv); m = s.st[4]
        for i in range(len(us) - 1):
            for j in range(len(vs) - 1):
                a, b, c, d = us[i], us[i + 1], vs[j], vs[j + 1]
                if b - a < 1e-6 or d - c < 1e-6 or any(p <= (a + b) / 2 <= q and e <= (c + d) / 2 <= f for p, q, e, f in holes): continue
                q = [(a, c), (b, c), (b, d), (a, d)]; s.add([o + du * x + dv * y for x, y in q], [n] * 4, [((y, x) if spin else (x, y)) for x, y in np.array(q) / m], [(0, 1, 2), (0, 2, 3)], lm=np.array([(k * 1000 + 100 + x / w * 100, y / h) for x, y in q]))      # (which piece, and where on it: sorted out when they're all packed)
    def box(s, x0, y0, z0, x1, y1, z1, b=0.0, grain=None, skip='', seg=1):
        """a box; b: how much its edges are softened (they share their corners, so it shines round them); grain: which way the wood runs ('x', 'y', 'z'); skip: sides left off, of l r b t k f"""
        x0, x1 = min(x0, x1), max(x0, x1); y0, y1 = min(y0, y1), max(y0, y1); z0, z1 = min(z0, z1), max(z0, z1); L, H = v3(x0, y0, z0), v3(x1, y1, z1); D = H - L; m = s.st[4]; g = 'xyz'.index(grain) if grain else int(np.argmax(D)); b = min(b, D.min() / 2.2); P, N, U, I, at = [], [], [], [], {}
        for ax in range(3):
            for sd in (0, 1):
                f = 'lrbtkf'[ax * 2 + sd]
                if f in skip: continue
                a, c = [q for q in range(3) if q != ax]
                if a == g: a, c = c, a      # (c runs along the grain if it's on this side)
                k = max(1, seg if c == g else 1); base = len(P)
                for i in range(k + 1):
                    for e in (0, 1):
                        p = v3(0, 0, 0); p[ax] = H[ax] if sd else L[ax]; p[a] = (H[a] - b) if e else L[a] + b; p[c] = L[c] + b + (D[c] - 2 * b) * i / k; n = v3(0, 0, 0); n[ax] = 1 if sd else -1; P.append(p); N.append(n); U.append(((p[c] + .37 * ax) / m, (p[a] + .21 * ax) / m))
                        if i in (0, k): q = [0, 0, 0]; q[ax] = sd; q[a] = e; q[c] = int(i == k); at[ax, tuple(q)] = len(P) - 1
                for i in range(k): j = base + i * 2; I += [(j, j + 1, j + 3), (j, j + 3, j + 2)]
        if b > 0 and not skip and seg == 1:
            for ax in range(3):
                a, c = [q for q in range(3) if q != ax]
                for i in (0, 1):
                    for j in (0, 1): k = lambda t: tuple({ax: t, a: i, c: j}[q] for q in range(3)); e = [at[a, k(0)], at[a, k(1)], at[c, k(1)], at[c, k(0)]]; I += [(e[0], e[1], e[2]), (e[0], e[2], e[3])]
            for q in [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]: I.append((at[0, q], at[1, q], at[2, q]))
        s.add(P, N, U, I)
    def bar(s, a, b, w, t, up=(0, 1, 0), e=.0):
        """a straight piece from a to b, w wide, t thick (thick: the way 'up' points)"""
        a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); z = nrm(b - a); x = nrm(np.cross(np.asarray(up, 'f8'), z)); y = np.cross(z, x); R, o = s.R[-1]; s.R.append((R @ np.stack([x, y, z], 1), R @ a + o)); s.box(-w / 2, -t / 2, 0, w / 2, t / 2, np.linalg.norm(b - a), e, 'z'); s.R.pop()
    def sweep(s, path, sec, up=(0, 1, 0), k=None, caps=True, loop=False, sharp=False):
        """a section (points round a middle: across, up) carried along a line; k: how big it is at each point"""
        P = np.asarray(path, 'f8'); n = len(P); S = np.asarray(sec, 'f8'); m = len(S); T = np.gradient(P, axis=0) if not loop else np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.maximum(1e-9, np.linalg.norm(T, axis=1, keepdims=True)); k = np.ones(n) if k is None else np.asarray(k, 'f8'); u = np.asarray(up, 'f8'); A, B = [], []
        for t in T:
            x = np.cross(u, t)
            if np.linalg.norm(x) < .05: x = np.cross((0, 0, 1) if abs(t[1]) > .7 else (0, 1, 0), t) if not A else A[-1] - t * (A[-1] @ t)
            x = nrm(x); A.append(x); B.append(np.cross(t, x))
        A, B = np.array(A), np.array(B); e = np.roll(S, -1, 0) - np.roll(S, 1, 0); area = np.sum(S[:, 0] * np.roll(S[:, 1], -1) - np.roll(S[:, 0], -1) * S[:, 1]); ns = np.c_[e[:, 1], -e[:, 0]] * (1 if area > 0 else -1); ns /= np.maximum(1e-9, np.linalg.norm(ns, axis=1, keepdims=True)); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))] / s.st[4]; g = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[S, S[:1]], axis=0), axis=1))] / s.st[4]
        V, N, U = [], [], []
        for i in range(n + (1 if loop else 0)):
            j = i % n
            for q in range(m + 1): r = q % m; V.append(P[j] + (A[j] * S[r, 0] + B[j] * S[r, 1]) * k[j]); N.append(A[j] * ns[r, 0] + B[j] * ns[r, 1]); U.append((l[j] if i < n else l[-1] + .1, g[q]))
        I = [t for i in range(n - (0 if loop else 1)) for q in range(m) for a in [i * (m + 1) + q] for t in ((a, a + 1, a + m + 2), (a, a + m + 2, a + m + 1))]; s.add(V, N, U, I)
        if caps and not loop:
            for i, d in ((0, -1), (n - 1, 1)):
                if k[i] > .02: Q = P[i] + (A[i][None] * S[:, :1] + B[i][None] * S[:, 1:]) * k[i]; s.add(np.r_[Q, [Q.mean(0)]], [T[i] * d] * (m + 1), np.r_[S, [S.mean(0)]] / s.st[4], [(q, (q + 1) % m, m) for q in range(m)])
    def tube(s, path, r, n=8, k=None, caps=True, loop=False, flat=1.0): a = np.arange(n) / n * 2 * math.pi + math.pi / n; s.sweep(path, np.c_[np.cos(a) * r, np.sin(a) * r * flat], k=k, caps=caps, loop=loop)
    def lathe(s, prof, n=12, a0=0.0, a1=2 * math.pi, crease=38):
        """turned on a lathe: (how far out, how high) from the bottom to the top; corners sharper than crease stay sharp"""
        p = np.asarray(prof, 'f8'); d = np.diff(p, axis=0); d /= np.maximum(1e-9, np.linalg.norm(d, axis=1, keepdims=True)); nn = np.c_[d[:, 1], -d[:, 0]]; rows = []; acc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        for i in range(len(p)):
            a = nn[i - 1] if i else nn[0]; b = nn[i] if i < len(nn) else nn[-1]
            if i and i < len(nn) and a @ b < math.cos(math.radians(crease)): rows += [(i, a, 0), (i, b, 1)]
            else: rows.append((i, nrm(a + b), 1))
        V, N, U, I = [], [], [], []; m = s.st[4]
        for i, q, _ in rows:
            for j in range(n + 1): t = a0 + (a1 - a0) * j / n; c, z = math.sin(t), math.cos(t); V.append((p[i, 0] * c, p[i, 1], p[i, 0] * z)); N.append((q[0] * c, q[1], q[0] * z)); U.append((t * max(.02, p[:, 0].max()) / m, acc[i] / m))
        for r in range(len(rows) - 1):
            if rows[r][0] == rows[r + 1][0]: continue
            for j in range(n): a = r * (n + 1) + j; I += [(a, a + 1, a + n + 2), (a, a + n + 2, a + n + 1)]
        s.add(V, N, U, I)
    def grid(s, G, uv=None, flip=False, both=False, face=None):
        """a curved sheet, given its points in rows"""
        G = np.asarray(G, 'f8'); a, b = G.shape[:2]; du = np.gradient(G, axis=1); dv = np.gradient(G, axis=0); n = np.cross(du, dv); n /= np.maximum(1e-12, np.linalg.norm(n, axis=2, keepdims=True)); n = -n if (flip if face is None else (n * np.asarray(face, 'f8')).sum() < 0) else n; m = s.st[4]      # (face: roughly which way it's looked at from)
        if uv is None: lu = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G[a // 2], axis=0), axis=1))]; lv = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G[:, b // 2], axis=0), axis=1))]; uv = np.dstack(np.meshgrid(lu, lv)) / m
        I = [t for i in range(a - 1) for j in range(b - 1) for q in [i * b + j] for t in ((q, q + 1, q + b + 1), (q, q + b + 1, q + b))]; s.add(G, n, uv, I)
        if both: s.add(G - n * .0008, -n, uv, I)
    def pad(s, w, d, h, y=0.0, n=14, sq=.42, sag=.0):
        """a cushion: w by d, h thick, its corners rounded and its middle puffed up"""
        g = lambda c: math.copysign(abs(c) ** sq, c); G = []
        for r, v in ((.0, 1), (.45, .97), (.78, .8), (.95, .45), (1, 0), (.93, -.35), (.6, -.5)): G.append([(w / 2 * r * g(math.sin(t)), y + h * (.5 + .5 * v) - sag * (1 - r) ** 2, d / 2 * r * g(math.cos(t))) for t in np.linspace(0, 2 * math.pi, n + 1)])
        s.grid(G[::-1])
    def boards(s, o, du, dv, w, h, pitch=.092, slope=0.0, rows=3, gap=.0055, dark=.4, dots=24):
        """painted boarding on a flat panel, upright, or sloping up to the right at slope (rise over run): one flat piece that carries its own light, a thin dark line where each board meets the next and a paler one along its edge"""
        from shapely.geometry import LineString, box as sq
        o, du, dv = np.asarray(o, 'f8'), np.asarray(du, 'f8'), np.asarray(dv, 'f8'); n = np.cross(du, dv); st = s.st; s.sheet(o, du, dv, w, h, dots); frame = sq(0, 0, w, h)
        if not slope: L = [((i * pitch, 0), (i * pitch, h)) for i in range(1, int(math.ceil(w / pitch - .05)))]
        else: c = pitch * math.sqrt(1 + slope * slope); L = [((-1, k * c - slope), (w + 1, k * c + slope * (w + 1))) for k in range(int(math.floor(-w * abs(slope) / c)), int((h + w * abs(slope)) / c) + 2)]
        for a, b in L:
            g = LineString([a, b]).intersection(frame)
            if g.is_empty or g.length < .02: continue
            a, b = (np.array(q) for q in g.coords); t = (b - a) / g.length; p = np.array([-t[1], t[0]]); p = p if p[0] <= 0 else -p
            for k, x0, x1, z in ((dark, -gap / 2, gap / 2, .0012), (1.22, gap / 2, gap / 2 + .0035, .001)):
                if k > 1 and s.far: continue
                s.st = (st[0], tuple(v * k for v in st[1]), 0.0 if k < 1 else st[2], *st[3:]); s.grid([[o + du * q[0] + dv * q[1] + n * z for q in (a + (b - a) * i / rows + p * x0, a + (b - a) * i / rows + p * x1)] for i in range(rows + 1)], face=n)
        s.st = st
    def strip(s, f, w, h, dots, nx, ts, n):
        """a big piece that's nearly flat (its edge wanders), carrying its own picture of the light: f(along, across), each 0 to 1, is where it is"""
        k = len(s.rects); s.rects.append([w, h, dots]); m = s.st[4]; X = np.linspace(0, 1, nx + 1); P = [f(x, t) for t in ts for x in X]; q = nx + 1
        s.add(P, [n] * len(P), [(x * w / m, t * h / m) for t in ts for x in X], [v for j in range(len(ts) - 1) for i in range(nx) for a in [j * q + i] for v in ((a, a + 1, a + q + 1), (a, a + q + 1, a + q))], lm=np.array([(k * 1000 + 100 + x * 100, t) for t in ts for x in X]))
    def ball(s, r, n=10, m=7, y=0.0, sy=1.0): s.lathe([(max(1e-5, r * math.sin(t)), y - r * sy * math.cos(t)) for t in np.linspace(0, math.pi, m)], n)
    def seat(s, h, back=0.0): R, t = s.R[-1]; p = R @ v3(0, 0, back) + t; f = R @ v3(0, 0, 1); s.seats.append([round(float(v), 3) for v in (p[0], p[2], math.atan2(f[0], f[2]), h)])      # (somewhere to sit, where it's stood now, facing its own +z: in the building's frame)
    def solid(s, x, z, w, d, y1, ry=0.0, y0=0.0): R, t = s.R[-1]; p = R @ v3(x, 0, z) + t; s.solids.append([round(float(v), 3) for v in (p[0], p[2], w, d, (ry + math.atan2(R[0, 2], R[0, 0])) % math.pi, y1, y0)])      # (something you can't walk through, and things land on: in the building's frame)
def smooth(pts, n=4):
    p = [np.asarray(q, 'f8') for q in pts]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n): t = k / n; a, b, c, d = p[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [p[-2]]
def rounded(w, h, r, n=2): return [(sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in [math.pi / 2 * (a0 + i / n) for i in range(n + 1)]]
