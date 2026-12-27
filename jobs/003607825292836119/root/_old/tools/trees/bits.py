# What hangs on the trees, their pots and their stars (tree.py). A thing's a dict: p where its middle is, r how much room it wants, what, and whatever else that wants
import math; import numpy as np
TAU = 2 * math.pi; V = lambda *a: np.array(a, 'f8'); UP = V(0, 1, 0); out_ = lambda a: V(math.cos(a), 0, math.sin(a)); norm = lambda v: np.asarray(v) / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def scatter(rng, E, n, y0, y1, r, taken, front=None, back=-0.35, sink=0.5, tries=260):
    """n places on the outside of the tree, as far from each other and from what's there as can be (taken: (place, how much room it has)); more on the side you see"""
    got = []
    for i in range(n):
        R = r(i) if callable(r) else r; best = None
        for _ in range(tries):
            f = 1 - math.sqrt(1 - rng.random() * 0.94); y = y0 + (y1 - y0) * f; a = rng.random() * TAU; o = out_(a)
            if front is not None and o @ front < back: continue
            p = o * (E(y) - R * sink) + UP * y; d = min([np.linalg.norm(p - q) - k - R for q, k in taken], default=1.0); d = min(d, 0.16) + rng.random() * 0.01
            if best is None or d > best[0]: best = (d, p, a)
        got.append((best[1], best[2], R)); taken.append((best[1], R))
    return got
def lathe(prof, seg, wob=None):
    """turned round: [(out, up)...]. -> corners, triangles, which way they face"""
    P, N, T = [], [], []; pr = np.array(prof, 'f8'); t = np.gradient(pr, axis=0); nn = norm(np.c_[t[:, 1], -t[:, 0]]); m = seg + 1
    for j, (r, y) in enumerate(pr):
        for k in range(m): a = k / seg * TAU; q = r + (wob(j, k % seg) if wob else 0); P.append(out_(a) * q + UP * y); N.append(out_(a) * nn[j, 0] + UP * nn[j, 1])
    for j in range(len(pr) - 1):
        for k in range(seg): e = j * m + k; T += [(e, e + 1, e + m + 1), (e, e + m + 1, e + m)]
    return np.array(P), T, np.array(N)
def flat(P, T): P = np.array(P)[np.array(T).reshape(-1)]; n = norm(np.cross(P[1::3] - P[0::3], P[2::3] - P[0::3])); return P, np.arange(len(P)).reshape(-1, 3), np.repeat(n, 3, 0)
def star5(R, r, d):
    """a five-pointed star with a ridge down each point: flat to z"""
    e = [V(math.sin(i / 10 * TAU) * (r if i % 2 else R), math.cos(i / 10 * TAU) * (r if i % 2 else R), 0) for i in range(10)]; P = [V(0, 0, d), V(0, 0, -d)] + e; T = [(0, 2 + (i + 1) % 10, 2 + i) for i in range(10)] + [(1, 2 + i, 2 + (i + 1) % 10) for i in range(10)]; return P, T
def frame(o): o = norm(o * V(1, 0, 1)); s = np.cross(UP, o); return lambda P: np.asarray(P)[:, :1] * s + np.asarray(P)[:, 1:2] * UP + np.asarray(P)[:, 2:3] * o
def bow(s, tails=1.0, w=1.0):
    """a tied ribbon bow, s across half of it: two loops, two tails, the knot"""
    P, T, N = [], [], []
    def strip(mid, wide, nor):
        b = len(P); m = len(mid)
        for q, ww, n in zip(mid, wide, nor): P.extend([q - ww, q + ww]); N.extend([n, n])
        for i in range(m - 1): e = b + i * 2; T.extend([(e, e + 1, e + 3), (e, e + 3, e + 2)])
    for sd in (-1, 1):
        t = np.linspace(0.03, 0.97, 9); mid = np.stack([sd * s * np.sin(math.pi * t) ** 0.85, s * (0.16 * np.sin(math.pi * t) - 0.02), s * (0.34 * np.sin(TAU * t) * np.sin(math.pi * t) ** 0.4 + 0.10)], 1); g = np.gradient(mid, axis=0); n = norm(np.cross(g, UP)) * -sd; w_ = s * w * (0.10 + 0.26 * np.sin(math.pi * t) ** 0.7); strip(mid, [V(sd * 0.06, 1, 0) * k for k in w_], n)
        if tails: t = np.linspace(0, 1, 5); mid = np.stack([sd * s * (0.05 + 0.62 * t), -s * 1.15 * tails * t ** 1.1, s * (0.10 + 0.10 * np.sin(t * 5 + sd))], 1); g = np.gradient(mid, axis=0); q = norm(np.cross(g, V(0, 0, 1))); strip(mid, [k * s * w * (0.09 + 0.09 * u) for k, u in zip(q, t)], norm(np.cross(q, g)) * np.sign(np.cross(q, g)[:, 2:3]))
    k = s * 0.13; b = len(P); c = [V(x * k, y * k * 1.2, s * 0.10 + z * k * 1.1) for x, y, z in ((-1, 0, 0), (1, 0, 0), (0, -1, 0), (0, 1, 0), (0, 0, 1.3), (-.7, .7, .7), (.7, .7, .7), (.7, -.7, .7), (-.7, -.7, .7))]; P.extend(c); N.extend(norm(np.array([(-1, 0, .3), (1, 0, .3), (0, -1, .3), (0, 1, .3), (0, 0, 1), (-1, 1, 1), (1, 1, 1), (1, -1, 1), (-1, -1, 1)], 'f8')))
    T.extend([(b + x, b + y, b + z) for x, y, z in ((4, 5, 6), (4, 6, 7), (4, 7, 8), (4, 8, 5), (5, 3, 6), (6, 1, 7), (7, 2, 8), (8, 0, 5))]); return np.array(P), T, np.array(N)
def build(HANG, HS, piece, AT, rng, E):
    LEAF, TINSEL, GLASS, SATIN, GLITTER, BANDS, METAL, CLOTH, PLAIN = range(9)
    for h in HANG:
        p, w = np.array(h['p']), h['what']; o = norm(p * V(1, 0, 1)); f = frame(o); tw = h.get('turn', 0.0)
        def spin(P): c, s = math.cos(tw), math.sin(tw); P = np.asarray(P); return np.stack([P[:, 0] * c - P[:, 1] * s, P[:, 0] * s + P[:, 1] * c, P[:, 2]], 1)
        if w == 'ball': piece([p] * 4, [(0, 1, 3), (0, 3, 2)], h['kind'], norm(o + UP * 0.35), sd=[(-1, -1, 0, h['size'] * 10), (1, -1, 0, h['size'] * 10), (-1, 1, 0, h['size'] * 10), (1, 1, 0, h['size'] * 10)], col=h['col'], sway=0.8, lit=1.25)
        elif w == 'star': P, T = star5(h['size'], h['size'] * h.get('in', 0.45), h['size'] * h.get('deep', 0.16)); P, T, N = flat(P, T); piece(f(spin(P)) + p, T, h['kind'], f(spin(N)), uv=h.get('uv', (0.2, 0)), col=h['col'], sway=0.6)
        elif w == 'drop': P, T, N = lathe([(0.0015, 0.055), (0.006, 0.047), (0.013, 0.035), (0.0165, 0.018), (0.014, 0.002), (0.007, -0.022), (0.0015, -0.058)], 9); k = h['size']; piece(P * k + p, T, h['kind'], N, uv=(0.08, 0), col=h['col'], sway=0.8)
        elif w == 'bow': P, T, N = bow(h['size'], h.get('tails', 1.0), h.get('wide', 1.0)); piece(f(P) + p, T, CLOTH, f(N), uv=[(0.12, (0.01, 0.99)[i % 2] if i < len(P) - 9 else 0) for i in range(len(P))] if h.get('edged') else (0.4, 0), col=h['col'], sway=0.6)
        elif w == 'flower':      # (a poinsettia: three rings of leaves off its middle, each folded along its rib and turned down at its tip, and the little knobs)
            for ring, (n, R, ti, z, br, wide) in enumerate(((6, 1.0, 0.12, 0.0, 0.92, 0.36), (5, 0.74, 0.42, 0.010, 1.08, 0.36), (3, 0.42, 0.80, 0.017, 1.18, 0.40))):
                for i in range(n):
                    a = (i + 0.5 * ring + rng.uniform(-0.12, 0.12) + h.get('turn', 0)) / n * TAU; d = V(math.sin(a), math.cos(a), 0); q = V(math.cos(a), -math.sin(a), 0); L = h['size'] * R * rng.uniform(0.86, 1.10); wd = L * wide; F_ = V(0, 0, 1); r = AT['leaf%d' % (i % 2)]['r']; tw_ = rng.uniform(-0.25, 0.25); curl = rng.uniform(0.25, 0.60); P, U_, N, C = [], [], [], []
                    for t, half, k in ((0.0, 0.34, 0.42), (0.42, 1.0, 0.92), (1.0, 0.36, 1.12)):
                        for u in (-1, 0, 1): P.append(d * L * t + q * wd * half * u + F_ * (z + L * (ti * t - curl * t * t * 0.6 + (0.16 * abs(u) + tw_ * u * 0.3) * half * min(t * 2, 1)))); U_.append([r[0] + r[2] * (0.5 + 0.5 * half * u), r[1] + r[3] * (1 - t)]); N.append(F_ - q * (0.55 * u + tw_ * 0.4) - d * (ti - curl * 1.2 * t)); C.append(np.array(h['col']) * br * k * (1.0 if u else 0.94))
                    T = [(e + i_, e + i_ + 1, e + i_ + 4) for e in (0, 3) for i_ in (0, 1)] + [(e + i_, e + i_ + 4, e + i_ + 3) for e in (0, 3) for i_ in (0, 1)]; piece(f(np.array(P)) + p, T, LEAF, f(norm(np.array(N))), uv=U_, col=C, sway=0.6, drop=int(ring == 2), lit=1.5)
            r = AT['knobs']['r']; k = h['size'] * 0.17; piece(f(np.array([V(-k, -k, 0.026), V(k, -k, 0.026), V(k, k, 0.026), V(-k, k, 0.026)])) + p, [(0, 1, 2), (0, 2, 3)], LEAF, o, uv=[[r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]], [r[0] + r[2], r[1]], [r[0], r[1]]], sway=0.6, lit=1.2)
        elif w == 'band':      # (tinsel, or a ribbon, round and round: a bit at a time, so each bit goes in its turn)
            Q, wd = np.array(h['way']), h['size']; g = norm(np.gradient(Q, axis=0)); r = AT['tinsel']['r'] if h['kind'] == TINSEL else None; ups = norm(np.cross(norm(Q * V(1, 0, 1)), g)); ups *= np.sign(ups[:, 1:2]); st = 3
            for i in range(0, len(Q) - 1, st):
                e = list(range(i, min(i + st, len(Q) - 1) + 1)); P, S_, U_, A_, N_ = [], [], [], [], []
                for n, k in enumerate(e):
                    for s in (-1, 1): S_.append(ups[k] * s * wd / 2); P.append(Q[k] + S_[-1]); A_.append(g[k]); nn = np.cross(ups[k], g[k]); nn = nn * np.sign(nn @ Q[k] * 1.0 - nn[1] * Q[k][1]) if h.get('edged') else norm(Q[k] * V(1, 0, 1)); N_.append(norm(nn + ups[k] * s * 0.35)); U_.append([r[0] + r[2] * (0.02 + 0.96 * n / st), r[1] + r[3] * (0.02 if s > 0 else 0.98)] if r else (0.08, 0.01 if s < 0 else 0.99) if h.get('edged') else (0.3, 0))
                T = []
                for n in range(len(e) - 1): b = n * 2; T += [(b, b + 1, b + 3), (b, b + 3, b + 2)]
                piece(P, T, h['kind'], N_, uv=U_, ax=A_, sd=S_ if r else None, col=h['col'], sway=0.8)
        elif w == 'turned': P, T, N = lathe(h['prof'], h.get('seg', 20), h.get('wob')); piece(P + p, T, h['kind'], N, uv=h.get('uv', (0.3, 0)), col=h['col'], sway=0, always=True, lit=h.get('lit', 1.0))
