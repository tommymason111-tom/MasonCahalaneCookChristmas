# THE SEATS AND SOFT THINGS (soft.py is the kit; softsheet.py the cloths and woods). Each is the same thing as it was, the same size, standing in the same place: made properly.
import math, numpy as np
from soft import *

# ------------------------------------------------------------------ TEWKES ROAD'S DINING CHAIRS: white spindle-backs with grey pads, and the carver (the same chair with arms) in walnut with a red one
def dining(t, frame, edge, leg, seat, pipe, arms=False, legedge=None):
    Z = 0.475; legedge = legedge or leg
    # the seat: a board with a moulded edge (round over the top, a quirk, a small cove under)
    e = [(0.0120, Z - 0.0300), (0.0055, Z - 0.0250), (0.0035, Z - 0.0190), (0.0002, Z - 0.0175), (0.0000, Z - 0.0090), (0.0030, Z - 0.0018), (0.0110, Z)]
    t.ring(0.462, 0.462, 0.040, e, frame, 4, 1, grain=True); t.ring(0.462, 0.462, 0.040, [(0.0110, Z), (0.045, Z)], frame, 4, 1); O, _ = rrect(0.438, 0.438, 0.028, 3); t.fan([(x, y, Z - 0.030) for x, y in O[::-1]], [(x * 0.17, y) for x, y in O[::-1]], frame, (0, 0, -1), tint=[0.72] * 3)
    # the rails under it, a bead run along the bottom of each
    for i in range(4):
        with t.at(rz=90 * i):
            y = -0.198; L = [-0.166, -0.13, 0.13, 0.166]; pr = [(y, Z - 0.030), (y, 0.4040), (y + 0.0020, 0.4018), (y - 0.0004, 0.3990), (y + 0.0010, 0.3940), (y + 0.0200, 0.3935)]; h = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(pr), axis=0), axis=1))]
            t.grid([[(x, a, b) for a, b in pr] for x in L], [[(q, x) for q in h] for x in L], frame)
            t.grid([[(x, y + 0.020, b) for b in (0.3935, Z - 0.030)] for x in (-0.166, 0.166)], [[(b, x) for b in (0, 0.05)] for x in (-0.166, 0.166)], frame, (0, 1, 0))
            with t.at(x=-0.140, y=-0.140, z=0.420, rz=-45): t.bar([(0, 0.0, -0.012), (0, 0.0, 0.012)], [(0.070, 0.018)], leg.dark(1.2), ch=0.0, caps=(False, False), skip=(3,))      # (a block across the corner)
    # its legs: square, tapering, the edges eased; the back pair sweep back
    for sx in (-1, 1):
        for sy in (-1, 1):
            z = np.array([0.004, 0.10, 0.22, 0.33, 0.445]) if sy > 0 else np.array([0.004, 0.10, 0.385, 0.445]); u = (0.446 - z) / 0.446; C = np.c_[sx * (0.187 + 0.0045 * u), sy * 0.187 + sy * (0.030 * u ** 1.9 if sy > 0 else 0.004 * u), z]; w = 0.0440 - 0.0115 * np.clip((0.40 - z) / 0.40, 0, 1); t.bar(C, np.c_[w, w], leg, ch=0.0036, edge=legedge, caps=(True, False))
            t.turned([(C[0, 0], C[0, 1], 0.0), (C[0, 0], C[0, 1], 0.0045)], [0.0105, 0.0115], Stuff('black', '#3a3a3c'), 6)      # (a nylon glide)
    # the back: two posts, four turned spindles and the rail across the top
    Y = lambda z: 0.205 + (z - Z) * 0.055 + np.maximum(0, np.asarray(z) - 0.6) ** 2 * 0.10
    for sx in (-1, 1):
        z = np.array([0.470, 0.505, 0.66, 0.79, 0.888]); C = np.c_[sx * (0.203 + (z - Z) * 0.018), Y(z), z]; t.bar(C, np.c_[np.full(len(z), 0.031), 0.036 - (z - Z) * 0.012], frame, ch=0.0070, edge=edge, caps=(False, False), rnd=True)
    for x in (-0.126, -0.042, 0.042, 0.126):
        R = [(0.470, 0.0096), (0.505, 0.0100), (0.580, 0.0124), (0.646, 0.0137), (0.655, 0.0118), (0.662, 0.0112), (0.668, 0.0142), (0.6785, 0.0158), (0.689, 0.0142), (0.695, 0.0112), (0.702, 0.0118), (0.711, 0.0137), (0.790, 0.0116), (0.888, 0.0088)]
        t.turned([(x * (1 + (z - Z) * 0.16), Y(z) + (1 - (x / 0.21) ** 2) * max(0, z - Z) / 0.43 * 0.014, z) for z, _ in R], [r for _, r in R], frame, 7)
    # (the top rail: bowed round your back, crowned in the middle, its ends rounded off)
    u = np.array([-1, -0.988, -0.945, -0.84, -0.5, 0, 0.5, 0.84, 0.945, 0.988, 1]); e = np.clip((np.abs(u) - 0.80) / 0.20, 0, 1); h = 0.074 - 0.008 * u * u - 0.040 * e ** 4; zc = 0.918 - 0.003 * u * u - 0.003 * e ** 4; w = 0.030 - 0.016 * e ** 6
    t.bar(np.c_[u * 0.242, Y(0.92) - 0.003 + (1 - u * u) * 0.017, zc], np.c_[w, h], frame, A=(0, -1, 0), ch=0.0075, edge=edge, rnd=True, seg=1)
    for sx in (-1, 1):      # (the pegs that hold it)
        with t.at(sx * 0.2115, float(Y(0.915)) + 0.0165, 0.914, rx=-90): t.turned([(0, 0, -0.002), (0, 0, 0.0002), (0, 0, 0.0010)], [0.0052, 0.0052, 0.0040], frame.dark(0.93), 8, (False, True))
    if arms:
        for sx in (-1, 1):
            S = curve([(sx * 0.212, 0.222, 0.690, 0.024, 0.024), (sx * 0.232, 0.12, 0.700, 0.036, 0.023), (sx * 0.237, -0.02, 0.700, 0.043, 0.022), (sx * 0.234, -0.115, 0.695, 0.050, 0.024), (sx * 0.231, -0.155, 0.688, 0.046, 0.023), (sx * 0.230, -0.172, 0.683, 0.030, 0.014)], 2); t.bar(S[:, :3], S[:, 3:], frame, ch=0.0075, edge=edge, rnd=True, caps=(False, True))
            R = [(0.470, 0.0135), (0.482, 0.0135), (0.489, 0.0132), (0.495, 0.0165), (0.507, 0.0165), (0.513, 0.0118), (0.550, 0.0148), (0.590, 0.0170), (0.630, 0.0135), (0.646, 0.0112), (0.652, 0.0155), (0.663, 0.0155), (0.669, 0.0120), (0.688, 0.0118)]; t.turned([(sx * (0.2135 + (z - 0.462) * 0.070), -0.105 - (z - 0.462) * 0.05, z) for z, _ in R], [r for _, r in R], frame, 9)
    # the pad: boxed, corded round the top and the bottom, a little hollow where you sit
    w, d, r, y0 = 0.418, 0.412, 0.050, -0.012; dome = lambda x, y, e: Z + 0.0310 + 0.0100 * (1 - np.clip(e, 0, 1) ** 4) - 0.0025 * np.exp(-((x / 0.11) ** 2 + ((y - 0.02) / 0.12) ** 2)) * (1 - e ** 2)
    t.ring(w, d, r, [(0.003, Z + 0.001), (-0.0020, Z + 0.010), (-0.0020, Z + 0.021), (0.0035, Z + 0.0305)], seat, 4, 2, at=(0, y0, 0)); t.top(w, d, r, dome, seat, (0.0, 0.5, 0.84, 0.95, 1.0), 4, 2, (0, y0, 0), 0.0035)
    for i, z, rr in ((0.001, Z + 0.0045, 0.0036), (0.0020, Z + 0.0305, 0.0038)): O, K = rrect(w - 2 * i, d - 2 * i, r - i, 4, 2); t.cord(np.c_[O[:, 0], O[:, 1] + y0, np.full(len(O), z)], np.c_[K, np.full(len(K), 0.35 if z > Z + 0.02 else 0.0)], rr, pipe)

@thing('tw-chair')
def tw_chair(t): dining(t, Stuff('paint', '#eae6de'), Stuff('chip', '#ebe7df'), Stuff('walnut', '#3a271b'), Stuff('weave', '#8a8a90'), Stuff('cord', '#74747b'), legedge=Stuff('walnut', '#4a3324'))
@thing('tw-carver')
def tw_carver(t): dining(t, Stuff('walnut', '#6a452b'), Stuff('walnut', '#7a5335'), Stuff('walnut', '#4a2f1d'), Stuff('weave', '#c02427'), Stuff('cord', '#9c1b1e'), True)


# ------------------------------------------------------------------ TEWKES ROAD'S SOFAS: chunky, in a warm grey-brown weave, three loose cushions to sit on and three to lean on
@thing('tl-sofa')
def tl_sofa(t):
    c = '#8a8278'; f, e, p, sm = Stuff('weave', c, 1.45), Stuff('pucker', c, 1.45), Stuff('cord', '#756d63'), Stuff('seam', c); W, D = 2.42, 0.99; A = 0.22; inner = W - 2 * A; sw = inner / 3; lump = lambda sd, a, sz: (lambda P: noise(P / np.array(sz), 1.0, sd, 2)[..., None] * a)
    for sx in (-1, 1):      # (turned feet)
        for sy in (-1, 1): R = [(0, 0.019), (0.004, 0.0215), (0.030, 0.0245), (0.062, 0.0290), (0.070, 0.0250), (0.076, 0.0310), (0.095, 0.0315)]; t.turned([(sx * (W / 2 - 0.060), sy * (D / 2 - 0.062), z) for z, _ in R], [r for _, r in R], Stuff('walnut', '#4e3220'), 10)
    # the front of the base, sagging a little between its ends, a seam along the bottom of it, the dust sheet under
    x = np.linspace(-inner / 2 - 0.01, inner / 2 + 0.01, 10); zz = np.array([0.082, 0.092, 0.200, 0.340, 0.362]); yy = np.array([-0.468, -0.4790, -0.4815, -0.4775, -0.462]); P = np.array([[(a, b + 0.0025 * math.sin(a * 5.1 + z * 9), z) for a in x] for b, z in zip(yy, zz)]); t.grid(P, [[(a, z) for a in x] for z in zz], f)
    t.cord(np.c_[x, [-0.4800 + 0.0025 * math.sin(a * 5.1 + 0.9) for a in x], np.full(len(x), 0.104)], (0, -1, 0), 0.0036, p, close=False); u = Stuff('under', '#3a3632'); t.fan([(-W / 2 + 0.03, D / 2 - 0.03, 0.084), (W / 2 - 0.03, D / 2 - 0.03, 0.084), (W / 2 - 0.03, -D / 2 + 0.03, 0.084), (-W / 2 + 0.03, -D / 2 + 0.03, 0.084)], [(0, 0), (0.09, 0), (0.09, 0.09), (0, 0.09)], u, (0, 0, -1))
    # the back: a long padded box, its top rolled over
    pr = [(0.306, 0.53), (0.308, 0.830), (0.320, 0.873), (0.348, 0.897), (0.400, 0.903), (0.450, 0.896), (0.479, 0.872), (0.490, 0.830), (0.490, 0.46), (0.490, 0.083)]; pr = np.array(pr); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]; xs = np.r_[-1.185, -1.172, np.linspace(-1.12, 1.12, 11), 1.172, 1.185]; n = np.array([0.72, 0.94] + [1.0] * 11 + [0.94, 0.72]); m = pr.mean(0) * (0, 1) + (0.398, 0)
    P = np.array([[(a, (q[0] - 0.398) * k + 0.398, (q[1] - 0.60) * (1 - (1 - k) * 0.10) + 0.60) for q in pr] for a, k in zip(xs, n)]); P = P + lump(5, 0.007, (0.30, 0.2, 0.2))(P) * np.array([0, 1, 1]); t.grid(P, [[(l, a) for l in L] for a in xs], f, inside=True)
    for s in (0, -1): E = P[s]; t.fan(E if s else E[::-1], [(q[1], q[2]) for q in (E if s else E[::-1])], f, (1 if s else -1, 0, 0)); t.cord(P[1 if s == 0 else -2][2:], np.array([(0.2 * (1 if s else -1), (q[0] - 0.398), (q[1] - 0.60) * 0.6 if q[1] > 0.8 else 0) for q in pr])[2:], 0.0044, p, close=False)
    # the arms: rolled over the top, a panel let into the front, piped round
    half = [(-0.0985, -0.2925), (-0.0985, -0.05), (-0.1015, 0.130), (-0.1115, 0.200), (-0.1125, 0.242), (-0.0990, 0.274), (-0.0700, 0.2905), (0, 0.2965)]; pr = np.array(half + [(-a, b) for a, b in half[-2::-1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]
    for s in (-1, 1):
        cx, cz = s * (W / 2 - A / 2), 0.3725; ys = np.array([-0.494, -0.482, -0.450, -0.29, -0.12, 0.06, 0.28, 0.48, 0.495]); k = np.array([0.93, 0.985, 1.0, 1, 1, 1, 1, 0.985, 0.93]); P = np.array([[(cx + q[0] * j, y, cz + (q[1] if q[1] < 0 else q[1] * (1 - (1 - j) * 0.55))) for q in pr] for y, j in zip(ys, k)]); dn = np.exp(-((ys + 0.20) / 0.17) ** 2)[:, None] * 0.0055 * step(pr[:, 1], 0.2, 0.29)[None]; P[..., 2] -= dn; P = P + lump(9 + s, 0.0065, (0.16, 0.22, 0.16))(P) * np.array([1, 0, 0.8]) * step(P[..., 2], 0.10, 0.30)[..., None]; t.grid(P, [[(l, y) for l in L] for y in ys], f, inside=False)
        F = P[0]; z = np.r_[-0.2925, -0.12, 0.05, 0.13, 0.200, 0.242, 0.274, 0.2905, 0.2963]; lim = np.r_[np.interp(z[:-1], [b for _, b in half], [-a for a, _ in half]) * 0.945, 0.030]; g = np.linspace(-1, 1, 5); Q = np.array([[(cx + l * a, -0.494 - 0.007 * (1 - a * a) * math.sin(min(1, (0.2965 - b) / 0.10) * math.pi / 2), cz + (b if b < 0 else b * 0.968)) for a in g] for b, l in zip(z, lim)]); t.grid(Q, [[(a * l, b) for a in g] for b, l in zip(z, lim)], f)
        O = np.array([(cx + a * 0.945, -0.4925, cz + (b if b < 0 else b * 0.970)) for a, b in pr]); O[0, 2] = O[-1, 2] = 0.083; O = curve(O, 2)[1:-1]; t.cord(O, np.array([((q[0] - cx) * 3, -0.9, (q[2] - 0.5) if q[2] > 0.5 else 0) for q in O]), 0.0050, p, close=False); B = P[-1][::-1]; t.fan(B, [(q[0], q[2]) for q in B], f, (0, 1, 0))
    # what you sit on, and what you lean on
    K = dict(n=3, dep=0.050, rows=(0, 0.4, 1), wall=(0, 0.5, 1))
    for i in range(3):
        x = -inner / 2 + sw * (i + 0.5); fold = lambda a, b, i=i: noise(np.stack([a, b, 0 * a], -1), (0.17, 0.12, 1), 31 + i, 2) * 0.012 - 0.013 * np.exp(-((a / 0.17) ** 2 + ((b + 0.02) / 0.15) ** 2)); wv = lambda P, i=i: P + noise(P, (0.30, 0.30, 0.2), 61 + i, 2)[..., None] * np.array([0.002, 0.004, 0.007])
        with t.at(x, -0.196, 0.4290): t.cushion(sw - 0.005, 0.596, 0.142, 0.036, f, e, p, 0.013, 0.010, fold, wv, 7, 6, **K)
        fold = lambda a, b, i=i: noise(np.stack([a, b, 0 * a], -1), (0.15, 0.13, 1), 41 + i, 2) * 0.016 - 0.007 * np.exp(-((a / 0.20) ** 2 + ((b - 0.02) / 0.11) ** 2)); wv = lambda P, i=i: P + noise(P, (0.30, 0.30, 0.2), 71 + i, 2)[..., None] * np.array([0.004, 0.007, 0.006]) - np.stack([0 * P[..., 0], 0.012 * (1 - (P[..., 0] / (sw / 2)) ** 2) * step(P[..., 1], 0.05, 0.25), 0 * P[..., 0]], -1)
        with t.at(x, 0.205, 0.645, rx=83, ry=0, rz=0):
            with t.at(rz=(i - 1) * 0.6): t.cushion(sw - 0.008, 0.496, 0.150, 0.050, f, e, p, 0.026, 0.020, fold, wv, 7, 5, low=False, **K)
    return dict(cull=0.09, reach=0.34, ao=0.76)

# ------------------------------------------------------------------ the scatter cushions, each made round its own middle: red cable knit, a cream basket weave with wooden buttons, green velvet piped in gold
@thing('tl-cushion-red')
def cu_red(t): t.pillow(0.43, 0.41, 0.150, Stuff('knit', '#c62828'), None, 12, 6, seed=3); return dict(floor=False)
@thing('tl-cushion-cream')
def cu_cream(t):
    t.pillow(0.43, 0.41, 0.150, Stuff('basket', '#ece4d4'), None, 12, 6, seed=5, relief=lambda u, v: -0.007 * np.exp(-(u / 0.05) ** 2) * (1 - v ** 4))
    for i in (-1, 0, 1):
        with t.at(0.004, -0.0705 + 0.006 * abs(i), i * 0.105, rx=90): w = Stuff('walnut', '#8a5c34'); t.turned([(0, 0, 0), (0, 0, 0.0045), (0, 0, 0.0062), (0, 0, 0.0050), (0, 0, 0.0044)], [0.0180, 0.0188, 0.0165, 0.0135, 0.0004], w, 14); [t.turned([(a, b, 0.0040), (a, b, 0.0050)], [0.0019, 0.0019], Stuff('black', '#2c1c10'), 5, (False, True)) for a, b in ((-0.004, -0.004), (0.004, -0.004), (0.004, 0.004), (-0.004, 0.004))]
    return dict(floor=False)
@thing('tl-cushion-green')
def cu_green(t):
    def pl(u, v): r = np.hypot(u, v); a = np.arctan2(v, u); return -0.034 * np.exp(-(r / 0.13) ** 2) - 0.008 * np.exp(-(r / 0.42) ** 2) * np.abs(np.cos(a * 4)) ** 3
    t.pillow(0.43, 0.41, 0.160, Stuff('plush', '#2e5a3a'), Stuff('cord', '#c9a24a'), 14, 6, seed=7, relief=pl, pr=0.0058)
    with t.at(0, -0.0475, 0, rx=90): t.turned([(0, 0, -0.004), (0, 0, 0.002), (0, 0, 0.007), (0, 0, 0.0095)], [0.0135, 0.0150, 0.0105, 0.0004], Stuff('cord', '#c9a24a'), 12)
    return dict(floor=False)


if __name__ == '__main__': main()
