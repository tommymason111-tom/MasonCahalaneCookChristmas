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
            y = -0.198; L = [-0.166, 0.0, 0.166]; pr = [(y, Z - 0.030), (y, 0.4040), (y + 0.0020, 0.4018), (y - 0.0004, 0.3990), (y + 0.0010, 0.3940), (y + 0.0200, 0.3935)]; h = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(pr), axis=0), axis=1))]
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
        R = [(0.470, 0.0096), (0.505, 0.0100), (0.580, 0.0124), (0.650, 0.0138), (0.660, 0.0110), (0.671, 0.0153), (0.686, 0.0153), (0.697, 0.0110), (0.707, 0.0138), (0.790, 0.0116), (0.888, 0.0088)]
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


if __name__ == '__main__': main()
