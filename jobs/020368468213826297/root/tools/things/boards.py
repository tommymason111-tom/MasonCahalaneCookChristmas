# THE TABLES, SIDEBOARD, CHESTS AND WOODEN CHAIRS (soft.py is the kit; softsheet.py the woods, stone and paint). Each is the same thing as it was, the same size, standing in the same place: made properly,
# with its joints, its mouldings and its handles, and grain that runs the way each piece of it was cut.
import math, numpy as np
from soft import *

BRASS = lambda c='#cfa552': Stuff('metal', c)
def bail(t, w, m, at=(0, 0, 0)):
    """a swan-neck drop handle, w between its bolts, on a shaped back plate; laid on z = 0, up is +y"""
    with t.at(*at):
        q = [(0.0, 0.300), (0.085, 0.262), (0.165, 0.218), (0.265, 0.238), (0.385, 0.232), (0.485, 0.172), (0.575, 0.088), (0.665, 0.062)]; o = np.array([(0.735, 0)] + q[::-1] + [(-a, b) for a, b in q[1:]] + [(-0.735, 0)] + [(-a, -b * 0.92) for a, b in q[::-1]] + [(a, -b * 0.92) for a, b in q[1:]]) * w; m_ = len(o)      # (a plate cut to a curly outline)
        k = np.r_[o, o[:1]]; n = unit(k); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(k, axis=0), axis=1))]; t.fan(np.c_[o * 0.985, np.full(m_, 0.0018)], o, m, (0, 0, 1)); t.grid([[(p[0] * q, p[1] * q, z) for p in k] for q, z in ((1.0, 0.0), (1.0, 0.0012), (0.985, 0.0018))], [[(l, z) for l in L] for z in (0, 0.0012, 0.002)], m, [[(a * (1 - u), b * (1 - u), u + 0.01) for a, b in n] for u in (0, 0.3, 0.8)])
        for sx in (-1, 1): t.turned([(sx * w * 0.5, w * 0.03, z) for z in (0.0016, 0.0034, 0.0098, 0.0118, 0.0168, 0.0196)], [0.0074, 0.0042, 0.0042, 0.0070, 0.0066, 0.0003], m, 6)
        P = [(-0.5, 0.03, 0.0135), (-0.548, -0.055, 0.0140), (-0.45, -0.155, 0.0130), (-0.24, -0.205, 0.0120), (0, -0.21, 0.0120), (0.24, -0.205, 0.0120), (0.45, -0.155, 0.0130), (0.548, -0.055, 0.0140), (0.5, 0.03, 0.0135)]; C = curve([(a * w, b * w, z) for a, b, z in P], 2); C = C[[0, 1, 2, 3, 4, 6, 8, 10, 12, 13, 14, 15, 16]]; t.turned(C, [0.0022, 0.0023, 0.0024, 0.0025, 0.0026, 0.0032, 0.0040, 0.0032, 0.0026, 0.0025, 0.0024, 0.0023, 0.0022], m, 5, A=(0, 0, 1))
def rope(t, L, r, stuff, turn=1.0):
    """half a rope twist carved along a moulding, along x, showing its front (-y) and its underside"""
    n = max(2, round(L / 0.2)); a = np.radians([-100, -45, 0, 50, 95]); K = np.array([(0, -math.cos(q), -math.sin(q)) for q in a]); xs = np.linspace(-L / 2, L / 2, n + 1); t.grid(xs[:, None, None] * np.array([1, 0, 0]) + K[None] * r, [[(0.004 * j, x + q * r * 1.6 * turn) for j, q in enumerate(a)] for x in xs], stuff, np.broadcast_to(K, (n + 1, 5, 3)))
def panelled(t, w, h, fr, stuff, field, deep=0.0075, rise=0.006, dark=None):
    """a door's face, laid flat (x across, y up, z = 0 its front, its bottom edge on y = 0): a frame, a moulding round the inside of it, a panel that stands up again in the middle"""
    for sx in (-1, 1): t.field(fr, h, stuff, along='y', at=(sx * (w - fr) / 2, h / 2))
    for y in (fr / 2, h - fr / 2): t.field(w - 2 * fr, fr, stuff, along='x', at=(0, y))
    iw, ih = w - 2 * fr, h - 2 * fr; b = min(0.042, iw * 0.13); g = [[(0.0, 0.0), (0.0018, 0.0011), (0.0048, 0.0004), (0.0068, -0.0035), (0.0078, -deep)]] + ([[(0.0078, -deep), (0.0115, -deep)], [(0.0115, -deep), (0.0115 + b, -deep + rise - 0.0014)], [(0.0115 + b, -deep + rise - 0.0014), (0.0121 + b, -deep + rise)]] if rise else [])
    t.frame(iw, ih, g[:1], dark or stuff, at=(0, h / 2, 0)); t.frame(iw, ih, g[1:], field, at=(0, h / 2, 0)); q = 0.0121 + b if rise else 0.0078; n = max(1, round((iw - 2 * q) / 0.14)); t.field(iw - 2 * q, ih - 2 * q, field, -deep + rise, n, 'y', (0, h / 2))


# ------------------------------------------------------------------ TEWKES ROAD'S DINING TABLE: polished travertine, two pedestals
@thing('tw-table')
def tw_table(t):
    W, D, H = 1.10, 2.42, 0.76; st, pd, dk = Stuff('stone', '#ddcbac', 1.35), Stuff('stone', '#cdb692', 1.35), Stuff('stone', '#8d7a5e', 3.0)
    # the top: its edge bevelled top and bottom, on a second slab set in under it
    e = [(0.0100, H - 0.0350), (0.0040, H - 0.0335), (0.0000, H - 0.0280), (0.0000, H - 0.0130), (0.0022, H - 0.0095), (0.0090, H - 0.0022), (0.0130, H)]; t.ring(W, D, 0.022, e, st, 2, 2, grain=True); O, _ = rrect(W - 0.026, D - 0.026, 0.0125, 2); t.fan(np.c_[O, np.full(len(O), H)], O, st, (0, 0, 1)); O, _ = rrect(W - 0.02, D - 0.02, 0.014, 2); t.fan(np.c_[O, np.full(len(O), H - 0.035)][::-1], O[::-1], dk, (0, 0, -1))
    t.ring(W - 0.055, D - 0.055, 0.018, [(0.004, H - 0.060), (0.0, H - 0.056), (0.0, H - 0.034)], pd, 3, 2, grain=True); O, _ = rrect(W - 0.063, D - 0.063, 0.014, 2); t.fan(np.c_[O, np.full(len(O), H - 0.060)][::-1], O[::-1], dk, (0, 0, -1))
    for sy in (-1, 1):      # each pedestal: a stepped foot, a block with its corners taken off, a moulded cap under the slab
        y = sy * 0.638; t.ring(0.462, 0.770, 0.014, [(0.002, 0.0), (0.0, 0.003), (0.0, 0.027), (0.003, 0.034), (0.010, 0.040)], pd, 2, 1, at=(0, y, 0), grain=True); t.frame(0.442, 0.750, [[(0, 0.040), (0.036, 0.0405)]], pd, at=(0, y, 0))
        t.ring(0.406, 0.714, 0.018, [(0.000, 0.040), (0.000, 0.050), (0.006, 0.058), (0.014, 0.063), (0.016, 0.072)], pd, 2, 1, at=(0, y, 0), grain=True); t.ring(0.374, 0.682, 0.018, [(0.0, 0.072), (0.0, 0.30), (0.0, 0.640)], pd, 2, 1, at=(0, y, 0), grain=True); t.ring(0.374, 0.682, 0.018, [(0.0, 0.640), (-0.004, 0.652), (-0.014, 0.664), (-0.018, 0.672), (-0.018, 0.701)], pd, 2, 1, at=(0, y, 0), grain=True)
    return dict(ao=0.8, reach=0.34)

# ------------------------------------------------------------------ TEWKES ROAD'S COFFEE TABLE: an oak frame round a sheet of glass, a slatted shelf
@thing('tw-coffee')
def tw_coffee(t):
    W, D, H, F, T = 1.10, 0.616, 0.435, 0.062, 0.030; o, lg = Stuff('oak', '#cfae7e'), Stuff('oak', '#8f6f47'); gw, gd = W - 2 * F, D - 2 * F
    t.frame(W, D, [[(0.0030, H - T), (0.0004, H - T + 0.0026), (0, H - T + 0.006), (0, H - 0.0060), (0.0012, H - 0.0020), (0.0050, H)], [(0.0050, H), (F - 0.0010, H)], [(F - 0.0010, H), (F, H - 0.0014)]], o); t.field(gw, gd, Stuff('veneer', '#d9c29a'), H - 0.0010, 3, 'x'); O, K = rrect(gw, gd, 0.001, 1); t.cord(np.c_[O, np.full(len(O), H - 0.0012)], (0, 0, 1), 0.0012, Stuff('gloss', '#6f8f84'), cols=3); t.field(W - 0.006, D - 0.006, o, H - T, 1, 'x', tint=[0.55] * 3, up=-1)
    for sx in (-1, 1):
        for sy in (-1, 1): x, y = sx * 0.506, sy * 0.264; t.bar([(x, y, 0), (x, y, 0.30), (x, y, H - T)], [(0.040, 0.040), (0.055, 0.055), (0.055, 0.055)], lg, ch=0.0036, caps=(True, False), rnd=True)
    for sy in (-1, 1): t.box((0, sy * 0.268, H - T - 0.022), (0.965, 0.018, 0.046), o.dark(0.93), 'x', 0.002, hide=('+z', '-x', '+x'))
    for sx in (-1, 1): t.box((sx * 0.510, 0, H - T - 0.022), (0.018, 0.48, 0.046), o.dark(0.93), 'y', 0.002, hide=('+z', '-y', '+y'))
    for i in range(4): t.box((0, (i - 1.5) * 0.1325, 0.119), (1.012, 0.1295, 0.022), o.dark(0.96), 'x', 0.0022)      # (its shelf: four boards)
    for sx in (-1, 1): t.box((sx * 0.40, 0, 0.101), (0.034, 0.500, 0.015), lg, 'y', 0.001, hide=('+z',))      # (and what they're screwed to)
    return dict(ao=0.8, reach=0.26)

# ------------------------------------------------------------------ the little wine table by the sofa: a dished top on a turned column, three legs
@thing('tl-wine-table')
def wine_table(t):
    m = Stuff('walnut', '#4f2418'); R = lambda pr, n, **k: t.turned([(0, 0, z) for _, z in pr], [r for r, _ in pr], m, n, A=(1, 0, 0), **k)
    t.field(0.36, 0.36, m, 0.571, 3, 'x', up=-1) if 0 else None
    for pr in ([(0.180, 0.571), (0.196, 0.575), (0.2085, 0.583), (0.2090, 0.590), (0.2050, 0.5975), (0.1990, 0.5988), (0.1940, 0.5958), (0.1890, 0.5946)],): a = np.linspace(0, TAU, 29); h = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.array(pr), axis=0), axis=1))]; t.grid([[(r * math.cos(q), r * math.sin(q), z) for q in a] for r, z in pr], [[(l, q * 0.2) for q in a] for l in h], m, close=True)
    a = np.linspace(0, TAU, 29)[:-1]; o = np.c_[np.cos(a) * 0.189, np.sin(a) * 0.189]; t.fan(np.c_[o, np.full(28, 0.5946)], o, m, (0, 0, 1)); o2 = o[::-2] * (0.180 / 0.189); t.fan(np.c_[o2, np.full(14, 0.571)], o2, m, (0, 0, -1), tint=[0.6] * 3)
    R([(0.004, 0.134), (0.012, 0.137), (0.021, 0.141), (0.026, 0.152), (0.026, 0.178), (0.019, 0.186), (0.022, 0.196), (0.016, 0.206), (0.024, 0.250), (0.0275, 0.290), (0.024, 0.330), (0.014, 0.372), (0.0185, 0.384), (0.014, 0.396), (0.0125, 0.480), (0.016, 0.520), (0.021, 0.532), (0.016, 0.545), (0.036, 0.560), (0.040, 0.572)], 12)
    t.box((0, 0, 0.565), (0.13, 0.13, 0.014), m, 'x', 0.002, hide=('+z',)); t.turned([(0.030, 0, 0.563), (0.030, 0, 0.5605), (0.030, 0, 0.560)], [0.006, 0.006, 0.004], BRASS(), 8, (False, True)) if 0 else None
    for i in range(3):
        q = math.radians(i * 120 + 83); c, s = math.cos(q), math.sin(q); P = curve([(0.016, 0.166, 0.0150), (0.052, 0.170, 0.0165), (0.090, 0.140, 0.0145), (0.118, 0.080, 0.0115), (0.150, 0.028, 0.0100), (0.185, 0.0125, 0.0110), (0.206, 0.0105, 0.0100)], 2); t.turned([(c * r, s * r, z) for r, z, _ in P], P[:, 2], m, 8, (False, True), A=(0, 0, 1), sq=(1.0, 0.86))
        with t.at(c * 0.196, s * 0.196, 0, rz=math.degrees(q)): t.turned([(0, 0, 0.0005), (0, 0, 0.004), (0, 0, 0.010), (0, 0, 0.016), (0, 0, 0.0195)], [0.0130, 0.0165, 0.0175, 0.0130, 0.0040], m, 8, sq=(1.30, 0.92))
    return dict(ao=0.8, reach=0.2)

# ------------------------------------------------------------------ TEWKES ROAD'S SIDEBOARD, under the telly: dark polished mahogany, a cupboard each end, three drawers between, brass handles
MA, MB, MC = Stuff('walnut', '#54271a'), Stuff('walnut', '#632f1f'), Stuff('walnut', '#7a4230')
@thing('tw-sideboard')
def tw_sideboard(t):
    W, B, C, H, TOP = 1.584, 0.2695, -0.2365, 0.7975, 0.035; ym = (B + C) / 2; dp = B - C; T0 = H - TOP; ux = 0.275; RF = C - 0.019
    # the top, its edge moulded, a rope twist carved under it
    tw, td = W + 0.044, 0.539; t.frame(tw, td, [[(0.012, T0), (0.012, T0 + 0.005), (0.004, T0 + 0.008), (0.0, T0 + 0.014), (0.0, H - 0.010)], [(0.0, H - 0.010), (0.003, H - 0.008), (0.0045, H - 0.004), (0.008, H - 0.0010), (0.013, H)]], MA); t.field(tw - 0.026, td - 0.026, MA, H, 4, 'x'); t.field(tw - 0.024, td - 0.024, MA, T0, 1, 'x', tint=[0.5] * 3, up=-1)
    rp = Stuff('cane', '#4a2217', 2.0)
    with t.at(0, C - 0.0235, T0 - 0.0045): rope(t, W + 0.012, 0.0068, rp)
    for sx in (-1, 1):
        with t.at(sx * (W / 2 + 0.0020), ym - 0.010, T0 - 0.0045, rz=90 * sx): rope(t, dp + 0.018, 0.0068, rp)
    t.box((0, C - 0.012, T0 - 0.007), (W, 0.020, 0.014), MA, 'x', 0.0008, hide=('+z', '+y'))
    # the ends: a frame round a raised panel
    for sx in (-1, 1):
        with t.at(sx * W / 2, ym, 0.0, rx=90, rz=90 * sx):
            for y0 in (0.060,): 
                with t.at(0, y0, 0): panelled(t, dp, T0 - y0, 0.065, MA, MB)
    # inside it: the back, the floor, the shelves, the two uprights the drawers run between
    t.box((0, B - 0.0088, 0.060 + (T0 - 0.060) / 2), (W - 0.036, 0.0176, T0 - 0.060), MC, 'z', 0, hide=('-z', '+z')); t.box((0, ym, 0.069), (W - 0.036, dp - 0.004, 0.018), MC, 'x', 0.001, hide=('-x', '+x', '+y')); bw = W / 2 - 0.0198 - ux - 0.0099
    for sx in (-1, 1):
        t.box((sx * ux, ym - 0.009, 0.078 + (T0 - 0.078) / 2), (0.0198, dp - 0.018, T0 - 0.078), MB, 'z', 0, hide=('-z', '+z', '+y')); t.box((sx * (ux + 0.0099 + bw / 2), ym + 0.007, 0.420), (bw, dp - 0.05, 0.018), MC, 'x', 0.001, hide=('-x', '+x', '+y')); t.box((sx * (W / 2 - 0.0099), ym, 0.078 + (T0 - 0.078) / 2), (0.0198, dp - 0.02, T0 - 0.078), MC, 'z', 0, hide=('-z', '+z', '+y', '+x' if sx > 0 else '-x', '-y'))
        t.box((sx * (W / 2 - 0.0153), RF + 0.0130, 0.062 + (T0 - 0.062) / 2), (0.0305, 0.026, T0 - 0.062), MA, 'z', 0.0014, hide=('-z', '+z')); t.box((sx * 0.2805, RF + 0.0130, 0.062 + (T0 - 0.062) / 2), (0.0215, 0.026, T0 - 0.062), MA, 'z', 0.0014, hide=('-z', '+z'))
        for z, zh in ((T0 - 0.022, 0.044), (0.089, 0.025)): t.box((sx * (0.2913 + 0.235), RF + 0.0130, z), (0.470, 0.026, zh), MA, 'x', 0.0012, hide=('-x', '+x', '+y'))
    # the rails between the drawers; a frieze over the top one, carved along it: rosettes and leaves between two beads
    for a, b in ((0.078, 0.122), (0.278, 0.302), (0.458, 0.482), (0.638, T0 - 0.001)): t.box((0, RF + 0.0155, (a + b) / 2), (0.5390, 0.031, b - a), MA, 'x', 0.0014, hide=('-x', '+x', '+y'))
    with t.at(0, RF, 0.693, rx=90):
        for i in range(9):
            a = np.linspace(0, TAU, 9); r = 0.0108; t.grid([[((i - 4) * 0.052 + math.cos(q + 0.39) * r * k * (1.0 if j % 2 else 0.80 if k > 0.6 else 1.0), math.sin(q + 0.39) * r * k * (1.0 if j % 2 else 0.80 if k > 0.6 else 1.0), z) for j, q in enumerate(a)] for k, z in ((1.0, 0.0), (0.78, 0.0030), (0.40, 0.0014), (0.22, 0.0042), (0.02, 0.0046))], [[(q * 0.006, 0.01 * k) for q in a] for k in range(5)], MC, close=True)
        for i in range(8):
            for sy in (-1, 1): x = (i - 3.5) * 0.052; t.grid([[(x - 0.0115, 0, 0.0002), (x, 0, 0.0030), (x + 0.0115, 0, 0.0002)], [(x - 0.0115, 0, 0.0), (x, sy * 0.0050, 0.0), (x + 0.0115, 0, 0.0)]], [[(0, 0), (0, 0.012), (0, 0.024)], [(0.005, 0), (0.005, 0.012), (0.005, 0.024)]], MC, [[(0, sy * 0.35, 1)] * 3, [(0, sy, 0.7)] * 3])
        for sy in (-1, 1): t.grid([[(x, sy * 0.022 + a, b) for a, b in ((-0.0018, 0), (-0.0007, 0.0016), (0.0007, 0.0016), (0.0018, 0))] for x in (-0.262, 0.262)], [[(b, x) for b in (0, 0.002, 0.004, 0.006)] for x in (-0.262, 0.262)], MC, inside=True)
    # the plinth: a moulded base on bracket feet
    t.box((0, C - 0.006, 0.068), (W + 0.012, 0.056, 0.018), MA, 'x', 0.005, hide=('+y',), rnd=True); f = C - 0.022; x0 = W / 2 + 0.004; o = [(-x0, 0), (-x0 + 0.131, 0), (-x0 + 0.137, 0.008), (-x0 + 0.147, 0.016), (-x0 + 0.163, 0.020), (-x0 + 0.177, 0.027), (-x0 + 0.190, 0.031)]; o = o + [(-a, b) for a, b in o[::-1]]
    t.grid([[(a, f, b) for b in (z, 0.061)] for a, z in o], [[(b, a) for b in (z, 0.061)] for a, z in o], MA, (0, -1, 0)); t.grid([[(a, f, z), (a, f + 0.022, z)] for a, z in o], [[(0, a), (0.022, a)] for a, z in o], MA, tint=[0.6] * 3, inside=True)
    for sx in (-1, 1): t.box((sx * (x0 - 0.010), ym + 0.0 - 0.011, 0.0305), (0.020, dp + 0.022, 0.061), MA, 'y', 0.001, hide=('+z', '-y'))
    return dict(ao=0.82, reach=0.24)

@thing('tw-sideboard-door')
def tw_door(t):
    # hinged on its left, its handle at the right, near the top. y = 0 is the middle of its thickness
    w, h, th = 0.462, 0.612, 0.022
    with t.at(0, -th / 2, 0, rx=90): panelled(t, w, h, 0.062, MA, MB); bail(t, 0.052, BRASS(), (w / 2 - 0.031, h - 0.115, 0)); t.turned([(w / 2 - 0.031, h * 0.5, z) for z in (0, 0.0014, 0.0018)], [0.0085, 0.0082, 0.0060], BRASS(), 10, (False, True)); t.fan([(w / 2 - 0.031 + a, h * 0.5 + b, 0.0022) for a, b in ((-0.0010, -0.005), (0.0010, -0.005), (0.0010, 0.001), (0.0021, 0.0030), (0, 0.0052), (-0.0021, 0.0030), (-0.0010, 0.001))], [(a * 0.001, a * 0.001) for a in range(7)], Stuff('black', '#0c0705'), (0, 0, 1))
    t.field(w, h, MB, 0, 3, 'y') if 0 else t.grid([[(x, th / 2, z) for x in (-w / 2, 0, w / 2)] for z in (0, h)], [[(x, z) for x in (-w / 2, 0, w / 2)] for z in (0, h)], MC, (0, 1, 0))
    for a, b, n in (((-w / 2, 0), (-w / 2, h), (-1, 0, 0)), ((w / 2, 0), (w / 2, h), (1, 0, 0)), ((-w / 2, 0), (w / 2, 0), (0, 0, -1)), ((-w / 2, h), (w / 2, h), (0, 0, 1))): t.grid([[(p[0], y, p[1]) for y in (-th / 2, th / 2)] for p in (a, b)], [[(y, l) for y in (0, th)] for l in (0, math.dist(a, b))], MA, n)
    for zz in (0.09, 0.52): t.turned([(-w / 2 + 0.001, -th / 2 + 0.002, zz + d) for d in (-0.025, -0.0245, 0.0245, 0.025)], [0.0030, 0.0040, 0.0040, 0.0030], BRASS(), 7, (True, True))
    return dict(floor=False, ao=0.8, reach=0.12)

@thing('tw-sideboard-drawer')
def tw_drawer(t):
    # a drawer's front: y = 0 is its face, z = 0 the middle of it; a cock bead round it
    w, h, th = 0.5214, 0.154, 0.022
    with t.at(0, 0, 0, rx=90):
        t.field(w - 0.010, h - 0.010, MB, 0, 1, 'x'); t.frame(w, h, [[(0.0012, -0.004), (0.0012, 0.0010), (0.0024, 0.0024), (0.0036, 0.0024), (0.0050, 0.0010), (0.0050, 0.0)]], MC); t.frame(w, h, [[(0, -th), (0, -0.0006), (0.0012, 0)]], MA); bail(t, 0.092, BRASS(), (0, 0.008, 0))
    return dict(floor=False, ao=0.8, reach=0.10)

# ------------------------------------------------------------------ the painted bedside cabinets and the chest of drawers
PW, PC = Stuff('paint', '#f3f2ee'), Stuff('chip', '#f1f0ec')
def carcass(t, w, d, h, n):
    """a painted chest: a top with a moulded edge, sides, a plinth, the rails between its n drawers. (Its drawers are the ones that slide.) Its back at +y"""
    T = h - 0.001; tw, td = w + 0.026, d + 0.024
    with t.at(0, -0.001, 0): t.frame(tw, td, [[(0.012, T), (0.0085, T + 0.004), (0.0025, T + 0.0065), (0.0, T + 0.0110), (0.0, T + 0.0190)], [(0.0, T + 0.0190), (0.0016, T + 0.0240), (0.0060, T + 0.0260)]], PW); t.field(tw - 0.012, td - 0.012, PW, T + 0.0260, max(3, round(td / 0.15)), 'x'); t.field(tw - 0.024, td - 0.024, PW, T, 1, 'x', tint=[0.6] * 3, up=-1)
    ins = Stuff('ticking', '#e9e2d2')
    for s in (-1, 1): t.box((s * (w / 2 - 0.009), 0, 0.06 + (h - 0.06) / 2), (0.018, d, h - 0.06), PW, 'z', 0.0022, PC, hide=('+z', '-z', '+y'))
    t.grid([[(x, d / 2 - 0.006, z) for x in (-w / 2 + 0.018, 0, w / 2 - 0.018)] for z in (0.06, h)], [[(x, z) for x in (0, 0.05, 0.1)] for z in (0, 0.1)], ins, (0, -1, 0)); t.grid([[(x, d / 2, z) for x in (-w / 2 + 0.018, w / 2 - 0.018)] for z in (0.06, h)], [[(x, z) for x in (0, 0.07)] for z in (0, 0.5)], PW, (0, 1, 0), tint=[0.8] * 3)
    t.frame(w - 0.004, d - 0.004, [[(0.0, 0.0), (0.0, 0.046), (0.0030, 0.050), (0.0030, 0.054), (0.0010, 0.058), (0.0030, 0.063)]], PW); dh = (h - 0.08) / n
    for i in range(n + 1): zr, zh = (0.07 + dh * i, 0.012) if i < n else ((h + 0.064 + dh * n) / 2, h - 0.064 - dh * n); t.box((0, -d / 2 + (0.017 if i < n else 0.010), zr), (w - 0.036, 0.030 if i < n else 0.036, zh), PW, 'x', 0.0012, PC, hide=('-x', '+x', '+y'))
    return dict(ao=0.8, reach=0.22)
def drawerfront(t, w, h, knobs):
    """a painted front with a raised bead round it and turned brass knobs (its back at y = 0.012, its face at -0.008)"""
    with t.at(0, -0.008, 0, rx=90):
        t.frame(w, h, [[(0, -0.020), (0, -0.0026), (0.0009, -0.0008), (0.0030, 0)], [(0.0030, 0.0), (0.0185, 0.0)]], PW); t.frame(w - 0.037, h - 0.037, [[(0, 0), (0.0010, 0.0024), (0.0035, 0.0034), (0.0060, 0.0024), (0.0070, 0.0)]], PW); t.field(w - 0.051, h - 0.051, PW, 0.0, max(1, round(h / 0.078) - 1), 'x')
        for x in knobs: t.turned([(x, 0, z) for z in (0, 0.0025, 0.0060, 0.0130, 0.0200, 0.0270, 0.0330, 0.0368, 0.0378)], [0.0130, 0.0130, 0.0066, 0.0060, 0.0125, 0.0165, 0.0150, 0.0080, 0.0004], BRASS(), 12)
    return dict(floor=False, ao=0.75, reach=0.10)
@thing('tl-bedside')
def bedside(t): return carcass(t, 0.55, 0.462, 0.62, 3)
@thing('tl-bedside-front')
def bedside_front(t): return drawerfront(t, 0.505, 0.168, [0])
@thing('tl-chest')
def chest(t): return carcass(t, 1.375, 0.55, 0.90, 3)
@thing('tl-chest-front')
def chest_front(t): return drawerfront(t, 1.330, 0.262, [-0.36, 0.36])

def rim(t, O, prof, stuff, big=40):
    """round the edge of a flat shape of any outline (anticlockwise, x and y): prof = [(how far in, height)] going up; a corner sharper than `big` degrees stays sharp"""
    O = np.asarray(O, 'f8'); n = len(O); E = np.roll(O, -1, 0) - O; L = np.linalg.norm(E, axis=1); D = E / L[:, None]; F = np.stack([D[:, 1], -D[:, 0]], 1); g = np.asarray(prof, 'f8'); h = np.r_[0, np.cumsum(np.linalg.norm(np.diff(g, axis=0), axis=1))]; T = unit(np.gradient(g, axis=0)); runs = []; run = [0]
    turn = lambda i: math.degrees(math.acos(max(-1, min(1, float(D[i - 1] @ D[i])))))
    st = next((i for i in range(n) if turn(i) > big), 0); idx = [(st + i) % n for i in range(n)]
    for j, i in enumerate(idx):
        if j and turn(i) <= big: runs[-1].append(i)
        else: runs.append([i])
    for r in runs:
        P, N, U = [], [], []; l = 0.0; V_ = r + [(r[-1] + 1) % n]
        for j, v in enumerate(V_):
            a, b = F[v - 1], F[v]; m = unit(a + b); mi = m / max(0.3, float(m @ b)); f = a if j == len(V_) - 1 and turn(v) > big else b if j == 0 and turn(v) > big else m
            P.append([(O[v][0] - mi[0] * i, O[v][1] - mi[1] * i, z) for i, z in g]); N.append([(f[0] * q[1], f[1] * q[1], -q[0] * -1 if False else q[0]) for q in T]); U.append([(q, l) for q in h]); l += L[v]
        t.grid(P, U, stuff, N)

# ------------------------------------------------------------------ GRANDAD'S CORNER DESK: dark oak, its inside corner curved to sit in to; three drawers at one end with brass handles, brass feet
@thing('gd-desk')
def gd_desk(t):
    H = 0.74; q_ = 0.775; A = lambda x, y, z: (x - q_, q_ - z, y); XY = lambda x, z: (x - q_, q_ - z); wd, dk, bd, br = Stuff('oak', '#7d5636', 1.7), Stuff('oak', '#4c3119'), Stuff('oak', '#7a5232'), BRASS(); r = 0.45; T0 = H - 0.030
    arc = [(0.65 + r - r * math.sin(math.radians(a)), 0.65 + r - r * math.cos(math.radians(a))) for a in np.linspace(0, 90, 11)]; O = [(0, 0), (1.55, 0), (1.55, 0.65)] + arc + [(0.65, 1.55), (0, 1.55)]      # (x along the back wall, z along the left one)
    out = [XY(x, z) for x, z in O][::-1]; rim(t, out, [(0.0035, T0), (0.0, T0 + 0.0045), (0.0, H - 0.0080), (0.0022, H - 0.0024), (0.0080, H)], wd); i = 0.008
    for up, z, tn in ((1, H, 1.0), (-1, T0, 0.5)):      # (the top's two boards meet in a mitre across the corner)
        i = 0.008 if up > 0 else 0.0035; R = [(i, i), (1.55 - i, i), (1.55 - i, 0.65 - i), (0.65 + r, 0.65 - i), (0.65 - i, 0.65 - i)]; t.fan([(*XY(*p), z) for p in R], [(p[1], p[0]) for p in R], wd, (0, 0, up), tint=[tn] * 3); t.fan([(*XY(p[1], p[0]), z) for p in R], [(p[1], p[0]) for p in R], wd, (0, 0, up), tint=[tn] * 3)
        for j in range(10):
            a, b = arc[j], arc[j + 1]; s_ = lambda p: (p[0] + (0.65 + r - p[0]) / r * -i, p[1] + (0.65 + r - p[1]) / r * -i); a, b = s_(a), s_(b); c = (0.65 - i, 0.65 - i); x_ = j < 5; t.fan([(*XY(*p), z) for p in (c, a, b)], [((p[1], p[0]) if x_ else (p[0], p[1])) for p in (c, a, b)], wd, (0, 0, up), tint=[tn] * 3)
    # the drawers at the right-hand end: a carcass on a plinth, three drawers with a bead round each, brass handles, a lock in the top one
    t.box(A(1.35, 0.3805, 0.325), (0.398, 0.60, 0.671), bd, 'z', 0.002, hide=('+z',)); t.box(A(1.35, 0.025, 0.31), (0.37, 0.55, 0.05), dk, 'x', 0.001, hide=('+z', '-z'))
    for k in range(3):
        y = 0.150 + k * 0.222
        with t.at(*A(1.35, y, 0.6430), rx=90): t.frame(0.386, 0.212, [[(0, -0.018), (0, -0.0030), (0.0010, -0.0008), (0.0030, 0)]], bd); t.field(0.380, 0.206, bd, 0, 2, 'x'); t.frame(0.352, 0.182, [[(0, 0), (0.0012, 0.0026), (0.0030, 0.0036), (0.0048, 0.0026), (0.0060, 0)]], dk); bail(t, 0.090, br, (0, 0.004, 0))
    with t.at(*A(1.35, 0.594 + 0.066, 0.643), rx=90): t.turned([(0, 0, z) for z in (0, 0.0022, 0.0028)], [0.0090, 0.0090, 0.0072], br, 10, (False, True)); t.fan([(a, b, 0.0032) for a, b in ((-0.0011, -0.0045), (0.0011, -0.0045), (0.0011, 0.0045), (-0.0011, 0.0045))], [(0, 0), (0.001, 0), (0.001, 0.001), (0, 0.001)], Stuff('black', '#120c08'), (0, 0, 1))
    # a leg at each corner of the other end and one in the back corner; a rail between them; a panel along each wall
    for x, z in ((0.045, 1.505), (0.605, 1.505), (0.045, 0.045)): a = A(x, 0, z); t.bar([(a[0], a[1], 0.010), (a[0], a[1], 0.36), (a[0], a[1], T0)], [(0.036, 0.036), (0.043, 0.043), (0.050, 0.050)], dk, ch=0.004, caps=(True, False), rnd=True); t.turned([(a[0], a[1], z_) for z_ in (0, 0.002, 0.008, 0.012)], [0.0135, 0.0160, 0.0160, 0.0125], br, 8)
    t.box(A(0.325, 0.68, 1.505), (0.52, 0.02, 0.06), bd, 'x', 0.0014, hide=('+z', '-x', '+x')); t.box(A(0.605, 0.68, 1.305), (0.02, 0.36, 0.06), bd, 'y', 0.0014, hide=('+z',)); t.box(A(0.60, 0.53, 0.035), (1.12, 0.012, 0.36), bd, 'x', 0.001, hide=('+z', '-x', '+x')); t.box(A(0.035, 0.53, 0.775), (0.012, 1.43, 0.36), bd, 'y', 0.001, hide=('+z', '-y', '+y'))
    # (a brass-rimmed hole in the corner for the wires)
    a = A(0.115, H, 0.115); t.turned([(a[0], a[1], z) for z in (H - 0.0004, H + 0.0022, H + 0.0026, H + 0.0008, H + 0.0004)], [0.0300, 0.0285, 0.0262, 0.0240, 0.0236], br, 16); O2 = [(a[0] + math.cos(q) * 0.0238, a[1] + math.sin(q) * 0.0238, H + 0.0006) for q in np.linspace(0, TAU, 17)[:-1]]; t.fan(O2, [(p[0], p[1]) for p in O2], Stuff('black', '#0c0806'), (0, 0, 1))
    return dict(ao=0.8, reach=0.26)

# ------------------------------------------------------------------ THE GARDEN ROOM: the slatted table with its umbrella hole, and the stacking chairs with green cushions
@thing('tk-gtable')
def gtable(t):
    W, D, H, T0 = 2.09, 0.99, 0.74, 0.032; tp, lg = Stuff('oak', '#b08a5a', 1.5), Stuff('oak', '#8a6a42'); e = 0.085; n = 11; w = (D - 2 * e) / n
    for s in (-1, 1): t.box((0, s * (D / 2 - e / 2), H - T0 / 2), (W, e - 0.002, T0), tp, 'x', 0.004, rnd=True); t.box((s * (W / 2 - e / 2), 0, H - T0 / 2), (e - 0.002, D - 2 * e - 0.002, T0), tp, 'y', 0.003, hide=('-y', '+y'))
    for s in (-1, 1): t.box((0, s * (0.024 + (D / 2 - e - 0.025) / 2 + 0.0), H - T0 / 2), (0.10, D / 2 - e - 0.026, T0), tp, 'y', 0.003, hide=('-z',)); t.box((s * 0.037, 0, H - T0 / 2), (0.026, 0.050, T0), tp, 'y', 0.0, hide=('-y', '+y'))
    for i in range(n):
        for s in (-1, 1): t.box((s * (W / 2 - e + 0.050) / 2, -D / 2 + e + (i + 0.5) * w, H - T0 / 2 - 0.0005), (W / 2 - e - 0.054, w - 0.008, T0 - 0.001), Stuff('oak', '#b48e5e' if (i * 7 + s) % 3 else '#a88252', 1.5), 'x', 0.003, hide=('-x', '+x', '-z'))
    t.field(W - 0.05, D - 0.05, Stuff('oak', '#5a4226', 4), H - T0 + 0.002, 1, 'x', tint=[0.55] * 3, up=-1); t.field(W - 2 * e, D - 2 * e, Stuff('black', '#2a1d10', 8), H - T0 + 0.0024, 1, 'x')
    t.turned([(0, 0, z) for z in (H - 0.0006, H + 0.0020, H + 0.0026, H + 0.0006, H - 0.020)], [0.0325, 0.0305, 0.0275, 0.0245, 0.0240], BRASS('#b8923e'), 16)
    for sx in (-1, 1):
        for sy in (-1, 1): x, y = sx * (W / 2 - 0.075), sy * (D / 2 - 0.075); t.bar([(x, y, 0.0), (x, y, H - T0)], [(0.070, 0.070)], lg, ch=0.006, caps=(True, False), rnd=True); t.turned([(x + sx * 0.0355, y, H - 0.075), (x + sx * 0.0385, y, H - 0.075), (x + sx * 0.0392, y, H - 0.075)], [0.0075, 0.0070, 0.0045], BRASS('#a8893f'), 7, (False, True), A=(0, 0, 1))      # (a bolt through each leg)
        t.box((sx * (W / 2 - 0.075), 0, H - T0 - 0.0425), (0.024, D - 0.22, 0.085), lg, 'y', 0.002, hide=('+z', '-y', '+y')); t.box((sx * (W / 2 - 0.075), 0, 0.17), (0.030, D - 0.20, 0.045), lg, 'y', 0.003, hide=('-y', '+y'))
    for sy in (-1, 1): t.box((0, sy * (D / 2 - 0.075), H - T0 - 0.0425), (W - 0.22, 0.024, 0.085), lg, 'x', 0.002, hide=('+z', '-x', '+x'))
    t.box((0, 0, 0.17), (W - 0.16, 0.045, 0.030), lg, 'x', 0.003, hide=('-x', '+x')); return dict(ao=0.8, reach=0.26)

@thing('tk-gchair')
def gchair(t):
    W2, D2, HS = 0.230, 0.230, 0.470; wd, dk = Stuff('oak', '#93703f'), Stuff('oak', '#7d5c33')
    t.box((0, -D2 + 0.013, HS - 0.026), (W2 * 2 - 0.02, 0.026, 0.052), wd, 'x', 0.003, hide=('-x', '+x', '+z')); t.box((0, D2 - 0.030, HS - 0.026), (W2 * 2 - 0.02, 0.026, 0.052), wd, 'x', 0.002, hide=('-x', '+x', '+z')); t.field(W2 * 2 - 0.004, D2 * 2 - 0.004, wd, HS + 0.0004, 3, 'x'); t.field(W2 * 2 - 0.05, D2 * 2 - 0.05, dk, HS - 0.010, 1, 'x', tint=[0.7] * 3, up=-1)
    for s in (-1, 1):
        t.box((s * (W2 - 0.012), 0, HS - 0.026), (0.024, D2 * 2 - 0.03, 0.050), wd, 'y', 0.002, hide=('-y', '+y', '+z'))
        t.bar([(s * (W2 + 0.004), -D2 - 0.006, 0.0), (s * (W2 - 0.001), -D2 + 0.005, 0.24), (s * (W2 - 0.006), -D2 + 0.016, HS - 0.002)], [(0.026, 0.032), (0.031, 0.038), (0.034, 0.042)], wd, ch=0.007, caps=(True, True)); C = curve([(s * (W2 + 0.002), D2 + 0.018, 0.0), (s * (W2 - 0.008), D2 - 0.022, HS - 0.03), (s * (W2 - 0.010), D2 - 0.018, 0.62), (s * (W2 - 0.012), D2 + 0.026, 0.925)], 2)[[0, 2, 3, 4, 6]]; t.bar(C, np.array((0.026, 0.034, 0.033, 0.031, 0.026))[:, None] * np.array([1.0, 1.25]), wd, ch=0.007, caps=(True, True))
        with t.at(s * (W2 - 0.012), -D2, HS - 0.026, rx=90): t.turned([(0, 0, z) for z in (0, 0.0016, 0.0022)], [0.0058, 0.0054, 0.0036], BRASS('#c0a050'), 6, (False, True))
    u = np.linspace(-1, 1, 5)
    for z, h, dy in ((0.905, 0.082, 0.030), (0.600, 0.040, 0.0)): hh = h * (1 - 0.25 * u ** 4); t.bar(np.c_[u * (W2 - 0.002), D2 + dy - 0.016 + 0.018 * (1 - u * u), np.full(5, z)], np.c_[np.full(5, 0.021), hh], wd, A=(0, -1, 0), ch=0.006, caps=(True, True))
    for x in (-0.120, 0, 0.120): y = 0.0 if x else 0.002; t.bar([(x, D2 + 0.004 + y, 0.612), (x, D2 + 0.018 + y, 0.74), (x, D2 + 0.032 + y, 0.872)], [(0.034, 0.013)], wd, ch=0.004, caps=(False, False))
    # the cushion: green, buttoned down in four places, piped round
    g = '#2f6642'; bt = lambda a, b: -0.008 * sum(np.exp(-(((a - i * 0.085) ** 2 + (b - j * 0.085) ** 2) / 0.026 ** 2)) for i in (-1, 1) for j in (-1, 1))
    with t.at(0, -0.006, HS + 0.022): t.cushion(0.424, 0.416, 0.036, 0.045, Stuff('weave', g, 1.0), Stuff('weave', g), Stuff('cord', '#1d4029'), 0.008, 0.006, bt, None, 4, 4, n=2, dep=0.042, rows=(0, 1), wall=(0, 1), pr=0.0040, bulge=0.003, low=False)
    for i in (-1, 1):
        for j in (-1, 1): t.turned([(i * 0.085, -0.006 + j * 0.085, HS + 0.040 + z) for z in (0.0, 0.006, 0.0085)], [0.0098, 0.0080, 0.0010], Stuff('cord', '#24502f'), 6)
    return dict(ao=0.8, reach=0.24)


if __name__ == '__main__': main()
