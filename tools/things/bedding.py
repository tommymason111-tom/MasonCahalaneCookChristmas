# THE BEDS, THE CURTAINS, THE LAMPS AND THE REST OF WHAT'S SOFT (soft.py is the kit; softsheet.py the cloths). Each is the same thing as it was, the same size, in the same place: made properly.
import math, numpy as np
from soft import *
def _cloth(*a, **k): import rooms; return rooms.Cloth(*a, **k)      # (how a duvet lies over a bed and hangs down its sides: rooms.py worked it out)

LEA, HB, LEAD = Stuff('leather', '#2b2b2f', 2.2), Stuff('leather', '#323236', 2.2), Stuff('cord', '#101012')
def rbox(t, w, d, z0, z1, r, stuff, cy=0.0, n=2, side=1, bulge=0.0, top=True, uvk=1.0):
    """an upholstered block, its corners rounded"""
    h = z1 - z0; t.ring(w, d, r, [(0.008, z0), (0.0, z0 + 0.010), (0.0, z1 - 0.010), (0.010, z1)], stuff, n, side, at=(0, cy, 0))
    if top: O, _ = rrect(w - 0.020, d - 0.020, max(0.002, r - 0.010), n); t.fan(np.c_[O[:, 0], O[:, 1] + cy, np.full(len(O), z1)], O, stuff, (0, 0, 1))
def loop(t, w, d, z, r, rad, stuff, cy=0.0, n=4): O, K = rrect(w, d, r, n); t.cord(np.c_[O[:, 0], O[:, 1] + cy, np.full(len(O), z)], np.c_[K, np.zeros(len(K))], rad, stuff)
def castors(t, w, d, h, cy=0.0):
    for sx in (-1, 1):
        for sy in (-1, 1): x, y = sx * (w / 2 - 0.08), cy + sy * (d / 2 - 0.10); t.turned([(x, y, h * 0.55), (x, y, h)], [0.007, 0.007], Stuff('metal', '#9a9da2'), 4); t.turned([(x + k, y, h * 0.42) for k in (-0.011, 0.011)], [h * 0.42, h * 0.42], Stuff('gloss', '#232325'), 8, (True, True), A=(0, 0, 1))
def drape(t, C, stuff, la=None, lb=None, lift=0.0, flat=0.0, fn=None, uvk=1.0, tint=None, turn=False, at=None, corners=False):
    """a sheet of cloth lying as C says: its lines across (la) and down (lb)"""
    A, B = np.meshgrid(np.array(la if la is not None else C.la, 'f8'), np.array(lb if lb is not None else C.lb, 'f8')); f = fn or (lambda a, b: C.P(a, b, lift, flat)); F = lambda a, b: f(a.ravel(), b.ravel()).reshape(a.shape + (3,)); e = 0.022; lo, hi = B.min(), B.max(); N = lambda A, B: unit(np.cross(F(A + e, B) - F(A - e, B), F(A, np.maximum(B - e, lo)) - F(A, np.minimum(B + e, hi))))
    if not corners: uv = np.stack([A, B] if not turn else [B, A], -1) * uvk; t.grid(F(A, B), uv + np.array(at or (0, 0)), stuff, N(A, B), tint=tint, at=(0, 0) if at else None); return
    # (a patterned one: round the two hanging corners each side's own pattern goes on to the middle of the corner, where they meet as they would at a seam. Going by the flat cloth it was squeezed to stripes there)
    M = np.abs(A) <= C.hwi + 1e-9; ia = np.where(M[0])[0]; ib = np.where(B[:, 0] <= C.BL + 1e-9)[0]; put = lambda A, B, uv: t.grid(F(A, B), uv * uvk, stuff, N(A, B), tint=tint)
    q = slice(ia[0], ia[-1] + 1); put(A[:, q], B[:, q], np.stack([A[:, q], B[:, q]], -1))
    for q in (slice(0, ia[0] + 1), slice(ia[-1], A.shape[1])): r = slice(0, ib[-1] + 1); put(A[r, q], B[r, q], np.stack([A[r, q], B[r, q]], -1))
    l = np.array(C.lines); g = np.arange(len(l)); fr = np.linspace(0, 1, 4); G, K = np.meshgrid(g, fr, indexing='ij'); far = l[G]; near = np.interp(G * K, g, l); R = np.where(far < C.R * 1.6, np.minimum(far, C.R), C.R + 0.012); arc = K * math.pi / 4 * R
    for s in (-1, 1):
        for side in (0, 1): a, b = (far, near) if side else (near, far); a_, b_ = s * (C.hwi + a), C.BL + b; uv = np.stack([a_, C.BL + arc] if side else [s * (C.hwi + arc), b_], -1); w = 1 if (s > 0) == bool(side) else -1; put(a_[:, ::w], b_[:, ::w], uv[:, ::w])
def hem(t, C, off, r, stuff, k=1):
    """a line of piping round a duvet's hem, `off` up from it"""
    q = C.D - off; A, B = C.hwi + q, C.BL + q; L = np.array(C.lb)[2:]; L = L[L <= C.BL + 1e-6]; a_ = np.array([v for v in C.la if abs(v) <= C.hwi + 1e-6]); c5 = lambda p, q: list(np.linspace(p, q, 6)[1:])
    pts = [(-A, b) for b in L] + [(-A, b) for b in c5(C.BL, B)] + [(a, B) for a in c5(-A, -C.hwi)] + [(a, B) for a in a_[1:]] + [(a, B) for a in c5(C.hwi, A)] + [(A, b) for b in c5(B, C.BL)] + [(A, b) for b in L[::-1][1:]]; P = C.P(np.array([p[0] for p in pts]), np.array([p[1] for p in pts])); Q = C.P(np.array([p[0] for p in pts]), np.array([p[1] for p in pts]), 0.01); t.cord(P, Q - P, r, stuff, close=False)
def strip(t, C, y0, y1, stuff, lift, down=None, flat=0.0, wob=0.004, ny=3, turn=False, uvk=1.0, snap=None):
    """a throw or the turned-down top, from y0 to y1 down the bed, `lift` thick"""
    b0, b1 = C.at(y0), C.at(y1); E = C.D - 0.004 if down is None else C.arc + down; e1 = max(0.012, lift * 1.1); ln = [0, C.arc / 2, C.arc] + ([C.arc + (E - C.arc) * 0.5] if E - C.arc > 0.12 else []) + [E - e1 * 0.45, E]; side = [C.hwi + q for q in ln]; inner = [q for q in C.la if abs(q) < C.hwi - 1e-6]; la = [-q for q in side[::-1]] + inner + side; ed = [0, e1 * 0.35, e1]; lb = [b0 + q for q in ed] + list(np.linspace(b0 + e1, b1 - e1, ny + 1)[1:-1]) + [b1 - q for q in ed[::-1]]
    if snap: e_ = C.hwi + E; la = [-e_] + [k * snap for k in range(-int(e_ / snap - 0.2), int(e_ / snap - 0.2) + 1)] + [e_]; lb = [b0, b0 + e1 * 0.5] + [b0 + k * snap for k in range(1, round((b1 - b0) / snap))] + [b1 - e1 * 0.5, b1]      # (its lines laid on the weave's own)
    def f(a, b): q = np.maximum(0, np.abs(a) - C.hwi); rnd = lambda x: np.sqrt(np.clip(1 - (1 - np.clip(x / e1, 0, 1)) ** 2, 0, 1)); l = lift * rnd(np.minimum(b - b0, b1 - b)) * rnd(E - q) - 0.0025 * (np.minimum(np.minimum(b - b0, b1 - b), E - q) < 1e-6); wb = wob * noise(np.stack([a, 0 * a, 0 * a], 1), 0.16, C.seed + 21, 2) * np.clip(np.abs(b - (b0 + b1) / 2) / ((b1 - b0) / 2), 0, 1) ** 4; return C.P(a, b + wb, l, flat)
    drape(t, C, stuff, la, lb, fn=f, turn=turn, uvk=uvk, at=(0, -b0) if snap else None)
def lying(t, at, rot, w, h, thick, stuff, pipe, seed, n=8, nb=3, uvk=1.0, pr=0.0045):
    with t.at(*at, *rot):
        with t.at(rx=-90): t.pillow(w, h, thick, stuff, pipe, n, nb, seed=seed, pr=pr, pinch=0.030, uvk=uvk, pts=3.0, pc=3, full=0.50, corner=0.09)
def tufted(t, w, z0, z1, y, stuff, nx, dz, deep, edge, btn, zb, r=0.014, foot=False):
    """a buttoned headboard's padded front, facing -y: nx diamonds across, their rows dz apart, pleated from button to button; down to zb (below there it's behind the bed)"""
    X, Z = w / 2 - edge, z1 - edge; dx = 2 * X / nx; Zf = z0 + edge; dz = (Z - Zf) / round((Z - Zf) / dz) if foot else dz; ny = round((Z - Zf) / dz) if foot else math.ceil((Z - zb) / dz); g = np.array([0, 0.13, 0.87, 1.0]); q, p = np.meshgrid(g, g, indexing='ij'); m = t.J[stuff.tile]['m'][0] * stuff.big; at = lambda i, j: np.array((-X + i * dx / 2, Z - j * dz))
    H = lambda a, b: (np.clip(np.sin(math.pi * np.clip(a, 0, 1)), 0, 1) * np.clip(np.sin(math.pi * np.clip(b, 0, 1)), 0, 1)) ** 0.42
    for j in range(-1, ny):
        for i in range(-1 + (j % 2 == 0), 2 * nx, 2):      # (one diamond: its top, its two sides, its foot. At the border it's half a one)
            i0 = i + (1 if j % 2 == 0 else 0) - (1 if j % 2 == 0 else 0); T, L, R, B = at(i + 1, j), at(i, j + 1), at(i + 2, j + 1), at(i + 1, j + 2); c = lambda v: np.array((min(max(v[0], -X), X), min(v[1], Z))); mid = (T + B) / 2
            if mid[0] < -X - 1e-6 or mid[0] > X + 1e-6 or mid[1] > Z + 1e-6: continue
            if j == -1: T = np.array((mid[0], Z))
            if foot and j == ny - 1: B = np.array((mid[0], Zf))
            if i == -1: L = np.array((-X, mid[1]))
            if i == 2 * nx - 1: R = np.array((X, mid[1]))
            f = lambda a, b: (T[None, None] * ((1 - a) * (1 - b))[..., None] + R[None, None] * (a * (1 - b))[..., None] + L[None, None] * ((1 - a) * b)[..., None] + B[None, None] * (a * b)[..., None]); G_ = lambda a, b: np.concatenate([f(a, b)[..., :1], (y + deep * (1 - H(a, b)))[..., None], f(a, b)[..., 1:]], -1); e = 0.06; A = lambda v: np.clip(v, 0.03, 0.97)
            half = T[1] == Z and j == -1 or L[0] == -X and i == -1 or R[0] == X and i == 2 * nx - 1; N = unit(np.cross(G_(A(p) + e * 0.5, A(q)) - G_(A(p) - e * 0.5, A(q)), G_(A(p), A(q) - e * 0.5) - G_(A(p), A(q) + e * 0.5))); P = G_(p, q); N = np.where(N[..., 1:2] > 0, -N, N); t.grid(P, P[..., [0, 2]], stuff, N)
    ed = [(0.0, 0.032), (0.003, 0.009), (0.014, 0.0), (edge - 0.012, 0.0), (edge - 0.002, 0.010), (edge, deep)]; ed = np.array(ed); hh = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ed, axis=0), axis=1))]; T_ = unit(np.gradient(ed, axis=0)); xs = np.linspace(-1, 1, 5)      # (a plain roll round the outside of it)
    t.grid([[(x * (w / 2 - i), y + d, z1 - i) for i, d in ed] for x in xs], [[(h, x * w / 2) for h in hh] for x in xs], stuff, [[(0, -k[0], k[1] * -1 if False else -k[1]) for k in T_]] * 5)
    if foot: t.grid([[(x * (w / 2 - i), y + d, z0 + i) for i, d in ed] for x in xs], [[(h, x * w / 2) for h in hh] for x in xs], stuff, [[(0, -k[0], -k[1]) for k in T_]] * 5)
    for s in (-1, 1): zs = np.linspace(0, 1, 4); t.grid([[(s * (w / 2 - i), y + d, z0 + (i if foot else 0) + (z1 - i - z0 - (i if foot else 0)) * z) for i, d in ed] for z in zs], [[(h, z * (z1 - z0)) for h in hh] for z in zs], stuff, [[(-s * k[1], -k[0], 0) for k in T_]] * 4)
    for j in range(0, ny):
        for i in range((j + 1) % 2, 2 * nx + 1, 2):
            v = at(i, j)
            if abs(v[0]) < X - 0.01 and v[1] < Z - 0.01 and v[1] > zb + 0.03:
                with t.at(v[0], y + deep + 0.002, v[1], rx=90): t.turned([(0, 0, k) for k in (0, 0.007)], [r, r * 0.25], btn, 6, (False, True))


# ------------------------------------------------------------------ TEWKES ROAD: Nan's bed (the red rose set), the spare room's (white, a black headboard)
@thing('tw-bed-double')
def bed_double(t):
    ro, red, wh, tick = Stuff('rose'), Stuff('cord', '#a80e1a'), Stuff('ticking', '#f6f2ef', 3), Stuff('ticking', '#f4f0ea', 4)
    rbox(t, 1.4, 2.0, 0.055, 0.350, 0.022, LEA, bulge=0.003); loop(t, 1.4, 2.0, 0.336, 0.022, 0.0045, LEAD, n=2); castors(t, 1.4, 2.0, 0.055)
    for s in (-1, 1):      # (its drawers, two a side, each with a cut-out to pull it by)
        for y in (-0.50, 0.40): t.box((s * 0.703, y, 0.185), (0.014, 0.62, 0.20), LEA, 'y', 0.003, hide=('+x' if s < 0 else '-x',)); t.box((s * 0.7105, y, 0.262), (0.003, 0.14, 0.026), Stuff('gloss', '#0c0c0e'), 'y', 0.001, hide=('+x' if s < 0 else '-x',))
    rbox(t, 1.36, 1.96, 0.35, 0.53, 0.04, tick, bulge=0.004); loop(t, 1.362, 1.962, 0.514, 0.045, 0.0055, Stuff('cord', '#d9d3cc'), n=2)
    C = _cloth(0.738, 0.60, 1.63, 0.59, 0.33, R=0.055, seed=14, nx=12, ny=11); drape(t, C, ro); hem(t, C, 0.014, 0.0042, red)
    for s in (-1, 1): lying(t, (s * 0.345, 0.835, 0.715), (42, 0, s), 0.66, 0.43, 0.150, wh, Stuff('cord', '#efe7e5'), 41 + s); lying(t, (s * 0.35, 0.655, 0.700), (24, 0, -s * 1.5), 0.67, 0.44, 0.158, ro, red, 51 + s)
    return dict(cull=0.04, reach=0.32, ao=0.75)

@thing('tw-bed-spare')
def bed_spare(t):
    wh, pw, gp, tick, y0 = Stuff('ticking', '#fbfbfc', 3.6), Stuff('ticking', '#fdfdfe', 3), Stuff('cord', '#c2c3c9'), Stuff('ticking', '#f4f2ee', 4), -0.03
    rbox(t, 1.55, 1.99, 0.055, 0.350, 0.022, LEA, y0, bulge=0.003); loop(t, 1.55, 1.99, 0.336, 0.022, 0.0045, LEAD, y0, 2); castors(t, 1.55, 1.99, 0.055, y0); rbox(t, 1.51, 1.95, 0.35, 0.55, 0.04, tick, y0, bulge=0.004); loop(t, 1.512, 1.952, 0.534, 0.045, 0.0055, Stuff('cord', '#d8d8da'), y0, 2)
    C = _cloth(0.80, 0.55, 1.605, 0.60, 0.31, R=0.055, seed=22, marks=(1.025, 1.475), nx=12, ny=11); drape(t, C, wh); hem(t, C, 0.034, 0.0034, gp); strip(t, C, 0.03, 0.30, Stuff('ticking', '#efeff3', 3), 0.026, down=0.12, ny=2); strip(t, C, 1.025, 1.475, Stuff('basket', '#74767d', 1.25), 0.030, down=0.20, flat=1, snap=0.09)
    for s in (-1, 1): lying(t, (s * 0.37, 0.775, 0.765), (52, 0, s), 0.70, 0.46, 0.155, pw, gp, 61 + s); lying(t, (s * 0.365, 0.600, 0.690), (20, 0, -s * 1.5), 0.70, 0.45, 0.155, pw, gp, 71 + s)
    t.box((0, 0.975, 0.75), (1.77, 0.10, 1.30), HB, 'x', 0.010, hide=('-z', '-y')); t.ring(1.81, 0.15, 0.020, [(0.020, 1.380), (0.006, 1.386), (0.0, 1.400), (0.0, 1.440), (0.006, 1.454), (0.020, 1.460)], HB, 3, 1, at=(0, 0.95, 0)); O, _ = rrect(1.77, 0.11, 0.004, 2); t.fan(np.c_[O[:, 0], O[:, 1] + 0.95, np.full(len(O), 1.460)], O, HB, (0, 0, 1)); loop(t, 1.812, 0.152, 1.4555, 0.021, 0.0036, LEAD, 0.95, 2); tufted(t, 1.76, 0.11, 1.388, 0.897, Stuff('leather', '#37373c', 3.0), 7, 0.18, 0.028, 0.055, Stuff('leather', '#26262a'), 0.52)
    return dict(cull=0.04, reach=0.32, ao=0.75)

# ------------------------------------------------------------------ the ottoman at the foot of the spare bed; the dressing-table stool
def dimple(B, deep, wide, lines=(), ld=0.0, lw=0.007):
    def f(x, y): d = 0 * x; d = d - deep * sum(np.exp(-(((x - a) ** 2 + (y - b) ** 2) / wide ** 2)) for a, b in B); return d
    return f
def studs(t, xs, y, z, r, stuff, face=-1):
    for x in xs:
        with t.at(x, y, z, rx=90 * -face): t.turned([(0, 0, 0), (0, 0, r * 0.62)], [r, r * 0.12], stuff, 4)
@thing('tl-ottoman')
def ottoman(t):
    f, g, p, st = Stuff('weave', '#6a6c72', 1.41), Stuff('weave', '#7a7c82', 1.41), Stuff('cord', '#4d4f55'), Stuff('metal', '#cfd2d6')
    for sx in (-1, 1):
        for sy in (-1, 1): t.turned([(sx * 0.60, sy * 0.17, z) for z in (0, 0.003, 0.050)], [0.0150, 0.0165, 0.025], Stuff('walnut', '#43301f'), 8, (True, False))
    xs = np.linspace(-0.638, 0.638, 7); r = 0.022
    for q, (L, D) in enumerate(((1.32, 0.44), (0.44, 1.32), (1.32, 0.44), (0.44, 1.32))):      # (its sides, a seam every so often along them)
        with t.at(rz=90 * q):
            a = np.linspace(-L / 2 + r, L / 2 - r, 7 if L > 1 else 3); w = a[1] - a[0]; zs = (0.045, 0.060, 0.390); bl = (0.006, -0.001, 0.0)
            for i in range(len(a) - 1): u = np.linspace(a[i], a[i + 1], 4); sag = np.array([0.0035, 0, 0, 0.0035]) if L > 1 else np.zeros(4); t.grid([[(x, -D / 2 + b + s_, z) for x, s_ in zip(u, sag)] for z, b in zip(zs, bl)], [[(x, z) for x in u] for z in zs], f, [[(k, -1, 0) for k in ((-0.22, 0, 0, 0.22) if L > 1 else (0, 0, 0, 0))]] * 3)
            c = np.linspace(0, math.pi / 2, 4); t.grid([[(L / 2 - r + math.sin(k) * (r - b), -D / 2 + r - math.cos(k) * (r - b), z) for k in c] for z, b in zip(zs, bl)], [[(k * r, z) for k in c] for z in zs], f, [[(math.sin(k), -math.cos(k), 0) for k in c]] * 3)
    t.field(1.30, 0.42, Stuff('under', '#3a3a3e', 4), 0.046, 1, 'x', up=-1); studs(t, np.linspace(-0.62, 0.62, 28), -0.2195, 0.070, 0.0062, st)
    B = [(x, y) for x in np.linspace(-0.55, 0.55, 6) for y in (-0.105, 0.105)]; d = dimple(B, 0.018, 0.028); fold = lambda x, y: d(x, y) - 0.005 * sum(np.exp(-((y - a) / 0.010) ** 2) for a in (-0.105, 0.105)) - 0.005 * sum(np.exp(-((x - a) / 0.010) ** 2) for a in np.linspace(-0.55, 0.55, 6))
    with t.at(0, 0, 0.421): t.cushion(1.342, 0.462, 0.078, 0.038, g, g, p, 0.006, 0.008, fold, None, 22, 11, n=3, dep=0.066, rows=(0, 1), wall=(0, 0.5, 1), pr=0.0050, bulge=0.006, low=False)
    for x, y in B: t.turned([(x, y, 0.4505 + z) for z in (0, 0.006, 0.0085)], [0.0125, 0.0100, 0.0010], p, 6)
    return dict(ao=0.8, reach=0.24)
@thing('tl-stool')
def stool(t):
    oak, f, pip, st = Stuff('oak', '#7c5228'), Stuff('linen', '#cdc2ae', 1.6), Stuff('cord', '#a99c86'), BR
    for sx in (-1, 1):
        for sy in (-1, 1): t.turned([(sx * 0.285, sy * 0.165, z) for z in (0.001, 0.005, 0.055, 0.095, 0.112, 0.120, 0.130, 0.172)], [0.0135, 0.0155, 0.0190, 0.0235, 0.0215, 0.0168, 0.0260, 0.0260], oak, 8, (True, False))
    t.frame(0.655, 0.415, [[(0.003, 0.1705), (0, 0.1735), (0, 0.176), (-0.003, 0.1790), (-0.003, 0.1815), (0, 0.1845), (0, 0.2255)]], oak); t.field(0.64, 0.40, Stuff('under', '#4a4038', 3), 0.1715, 1, 'x', up=-1)
    B = [(x, y) for x in (-0.205, 0, 0.205) for y in (-0.092, 0.092)]; d = dimple(B, 0.020, 0.030)
    def fold(x, y):
        z = d(x, y)
        for i, a in enumerate(B):      # (the pleats run from button to button, and out to the edge)
            for b in [q for q in B[i + 1:] if math.hypot(q[0] - a[0], q[1] - a[1]) < 0.28]: e = np.array(b) - np.array(a); h = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e @ e), 0, 1); z = z - 0.006 * np.exp(-(((x - a[0] - h * e[0]) ** 2 + (y - a[1] - h * e[1]) ** 2) / 0.010 ** 2))
        return z
    with t.at(0, 0, 0.3375): t.cushion(0.682, 0.440, 0.215, 0.050, f, f, pip, 0.020, 0.018, fold, None, 14, 9, n=3, dep=0.054, rows=(0, 1), wall=(0, 0.5, 1), pr=0.0048, bulge=0.008, low=False)
    for x, y in B: t.turned([(x, y, 0.4660 + z) for z in (0, 0.0065, 0.0090)], [0.0125, 0.0100, 0.0010], pip, 6)
    [studs(t, np.linspace(-0.31, 0.31, 16), s * 0.2245, 0.238, 0.0060, st, s) for s in (-1, 1)]; return dict(ao=0.8, reach=0.24)
BR, CH = Stuff('metal', '#cfa552'), Stuff('metal', '#d6d8dc', 6.0)

# ------------------------------------------------------------------ the lamps
def shade_(t, z0, z1, r0, r1, n, stuff, lining, trim, pleat=0.0):
    """a lampshade: pleated or plain, its lining, a trim round the top and the bottom"""
    k = 2 * n if pleat else n; a = np.linspace(0, TAU, k + 1); w = np.where(np.arange(k + 1) % 2, pleat, -pleat); zs = np.array([z0, (z0 + z1) / 2, z1]); R = r0 + (r1 - r0) * ((zs - z0) / (z1 - z0)) ** 0.94; m = t.J[stuff.tile]['m'][0] * stuff.big; rep = max(1, round(TAU * r0 / m)) * m
    if pleat:      # (each fold its own two flat sides)
        for i in range(k): q = [i, i + 1]; P = np.array([[(math.sin(a[j]) * (r + w[j]), -math.cos(a[j]) * (r + w[j]), z) for j in q] for r, z in zip(R[[0, 2]], zs[[0, 2]])]); am = (a[i] + a[i + 1]) / 2; tl = 0.55 * (1 if i % 2 else -1); nn = (math.sin(am + tl), -math.cos(am + tl), 0.35); s0 = i * rep / k; t.grid(P, [[(s0, z), (s0 + rep / k, z)] for z in (0, z1 - z0)], stuff, nn, at=(0.0 if False else None, None))
    else: t.grid([[(math.sin(q) * r, -math.cos(q) * r, z) for q in a] for r, z in zip(R, zs)], [[(q / TAU * rep, z) for q in a] for z in zs], stuff, close=True)
    b = np.linspace(0, TAU, 17); t.grid([[(math.sin(q) * (r - 0.005), -math.cos(q) * (r - 0.005), z) for q in b] for r, z in zip(R[[0, 2]], zs[[0, 2]])], [[(q * 0.015, z * 0.4) for q in b] for z in zs[[0, 2]]], lining, inside=True)
    for z, r in ((z0, r0), (z1, r1)): q = np.linspace(0, TAU, 25)[:-1]; K = np.c_[np.sin(q), -np.cos(q), 0 * q]; t.cord(np.c_[K[:, :2] * (r + pleat * 0.6), np.full(24, z)], K, 0.0048, trim, sink=0.0, cols=3)
@thing('tl-bedlamp')
def bedlamp(t):
    P = lambda pr, m, n, **k: t.turned([(0, 0, z) for _, z in pr], [r for r, _ in pr], m, n, **k); P([(0.078, 0), (0.081, 0.004), (0.081, 0.012), (0.074, 0.019), (0.050, 0.027), (0.030, 0.038), (0.038, 0.055), (0.042, 0.075), (0.038, 0.096), (0.024, 0.112), (0.0145, 0.124)], Stuff('gloss', '#e4dccb'), 20)
    P([(0.0105, 0.124), (0.013, 0.128), (0.013, 0.134), (0.0068, 0.138), (0.0068, 0.232), (0.012, 0.238), (0.0145, 0.245), (0.0145, 0.262)], CH, 9); shade_(t, 0.240, 0.412, 0.130, 0.080, 24, Stuff('linen', '#f4ecd8', 1.6), Stuff('gloss', '#fff3d8'), Stuff('cord', '#cbb98f'))
    for i in range(3): a = i * TAU / 3; t.turned([(0, 0, 0.300), (math.sin(a) * 0.05, -math.cos(a) * 0.05, 0.352), (math.sin(a) * 0.080, -math.cos(a) * 0.080, 0.408)], [0.0013] * 3, CH, 3, A=(0, 1, 0.3))
    t.turned([(0.013, -0.006, 0.25), (0.030, -0.014, 0.235), (0.032, -0.015, 0.20), (0.032, -0.015, 0.190), (0.032, -0.015, 0.186)], [0.0009, 0.0009, 0.0009, 0.0032, 0.0028], CH, 4, (False, True)); return dict(ao=0.7, reach=0.16)
@thing('tl-pendant')
def pendant(t):
    """a ceiling light (z = 0: the ceiling; the bulb, 0.4 down, is the game's own)"""
    P = lambda pr, m, n, **k: t.turned([(0, 0, z) for _, z in pr], [r for r, _ in pr], m, n, **k); w = Stuff('gloss', '#f6f4ee'); P([(0.012, -0.042), (0.0125, -0.032), (0.030, -0.028), (0.046, -0.020), (0.050, -0.010), (0.050, 0)], w, 16); P([(0.0032, -0.27), (0.0032, -0.035)], Stuff('cord', '#efece4'), 4); P([(0.004, -0.345), (0.017, -0.345), (0.022, -0.342), (0.022, -0.334), (0.0185, -0.330), (0.0185, -0.292), (0.017, -0.285), (0.009, -0.268), (0.003, -0.265)], w, 10)
    shade_(t, -0.475, -0.300, 0.150, 0.078, 34, Stuff('linen', '#fbf4e4', 1.7), Stuff('gloss', '#fff3d8'), Stuff('cord', '#d9c08a'), 0.0026)
    for i in range(3): a = i * TAU / 3 + 0.4; t.turned([(math.sin(a) * r, -math.cos(a) * r, z) for r, z in ((0.020, -0.336), (0.050, -0.326), (0.074, -0.299))], [0.0016] * 3, BR, 4, A=(0, 1, 0.3))
    return dict(floor=False, ao=0.55, reach=0.16)

# ------------------------------------------------------------------ the spare room's rug, its curtain pole; Grandad's office curtains
@thing('tl-rug')
def rug(t):
    W, D = 2.76, 2.20; f = lambda c: Stuff('fleece', c, 6.0); a, b, dk, lt, rd, ln = (f(c) for c in ('#d8ccb4', '#c8b8a0', '#8a7a64', '#efe6d2', '#8a5a4a', '#b8a488')); z = 0.012; flat = lambda i, j: [(i, z), (j, z)]
    t.frame(W, D, [[(0, 0), (0, z - 0.004), (0.003, z)]], b); t.frame(W, D, [flat(0.003, 0.080)], b); t.frame(W, D, [flat(0.080, 0.104)], dk); t.frame(W, D, [flat(0.104, 0.130)], b); t.frame(W, D, [flat(0.130, 0.154)], lt); t.frame(W, D, [flat(0.154, 0.246)], b); t.frame(W, D, [flat(0.246, 0.266)], dk); t.field(W - 0.532, D - 0.532, a, z, 1, 'x')
    dia = lambda x, y, p, q, m, zz: t.fan([(x + p, y, zz), (x, y + q, zz), (x - p, y, zz), (x, y - q, zz)], [(p, 0), (0, q), (-p, 0), (0, -q)], m, (0, 0, 1))
    for s in (-1, 1): [dia(-1.18 + i * 0.118, s * (D / 2 - 0.200), 0.040, 0.032, rd, z + 0.0008) for i in range(21)]; [dia(s * (W / 2 - 0.200), -0.72 + i * 0.12, 0.034, 0.040, rd, z + 0.0008) for i in range(13)]
    for x in np.arange(-3, 4) * 0.324:
        for y in np.arange(-2, 3) * 0.300:
            o = [(0.150, 0), (0, 0.130), (-0.150, 0), (0, -0.130)]; k = 0.86; t.grid([[(x + p * q, y + r * q, z + 0.0008) for p, r in o + o[:1]] for q in (1.0, k)], [[(i * 0.10, j * 0.02) for i in range(5)] for j in range(2)], ln, (0, 0, 1))
    for s in (-1, 1):      # (its fringe: knotted strands)
        for i in range(42): y = -D / 2 + 0.026 + i * (D - 0.052) / 41; q = 0.006 * math.sin(i * 7.3); t.grid([[(s * (W / 2 - 0.004), y - 0.008, 0.009), (s * (W / 2 - 0.004), y + 0.008, 0.009)], [(s * (W / 2 + 0.018), y - 0.005, 0.006), (s * (W / 2 + 0.018), y + 0.005, 0.006)], [(s * (W / 2 + 0.050), y - 0.013 + q, 0.002), (s * (W / 2 + 0.050), y + 0.013 + q, 0.002)]], [[(0, l), (0.017, l)] for l in (0, 0.025, 0.06)], Stuff('cord', '#d9cfba'), (0, 0, 1), at=(0, None))
    return dict(ao=0.4, reach=0.08)
@thing('tl-pole')
def pole_(t):
    """a chrome curtain pole, 2.4 long between its finials, two brackets, five rings gathered over each curtain"""
    L = 2.4; t.turned([(-L / 2, 0, 0), (L / 2, 0, 0)], [0.0145] * 2, CH, 10, A=(0, 1, 0))
    for s in (-1, 1):
        P = [(0.0005, 0.019), (0.006, 0.019), (0.012, 0.013), (0.022, 0.022), (0.040, 0.029), (0.058, 0.021), (0.066, 0.001)]; t.turned([(s * (L / 2 + x), 0, 0) for x, _ in P], [r for _, r in P], CH, 9, A=(0, 1, 0)); x = s * (L / 2 - 0.05); t.turned([(x, 0.012, 0), (x, 0.06, -0.004), (x, 0.118, -0.016)], [0.007] * 3, CH, 6, A=(1, 0, 0)); t.turned([(x, y, -0.017) for y in (0.1175, 0.1185, 0.1215, 0.126)], [0.004, 0.0205, 0.0240, 0.0240], CH, 12, A=(1, 0, 0))
        for i in range(5):
            x2 = s * (L / 2 - 0.10 - i * 0.075); q = np.linspace(0, TAU, 10)
            with t.at(x2, 0, -0.0055, rz=(i % 2) * 6 - 3): t.turned([(0, math.cos(k) * 0.0215, math.sin(k) * 0.0215) for k in q], [0.0026] * 10, CH, 3, A=(1, 0, 0))
    return dict(floor=False, ao=0.6, reach=0.08)
@thing('tl-curtain-check')
def curtain_check(t):
    """one curtain, 0.40 across as it hangs, 1.95 long (z = 0: its top): a grey check on cream, pinched in five pleats at its heading"""
    W, H, n = 0.40, 1.95, 5; m = Stuff('check')
    def f(U, d):
        pinch = step(d, 0.05, 0.02); A = (0.030 - 0.012 * np.exp(-((d - 0.055) / 0.03) ** 2)) * (0.75 + 0.25 * step(d, 0.05, 0.3)); a = U * n * TAU + 0.5 * np.sin(d * 5 + U * 7); y = A * np.cos(a); y = np.sign(y) * np.abs(y / A) ** 0.8 * A; y = y + noise(np.stack([U.ravel() * 1.2, d.ravel() * 0.5, 0 * U.ravel()], 1), 0.09, 4, 2).reshape(U.shape) * 0.010 * step(d, 0.06, 0.2); return np.stack([(U - 0.5) * W * (1 - 0.05 * np.sin(d * 3.0)) + 0.010 * np.sin(a) * step(d, 0.0, 0.2), y, -d], -1)
    U, D = np.meshgrid(np.linspace(0, 1, 25), [0, 0.030, 0.10, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 1.95]); P = f(U, D); e = 0.012; N = unit(np.cross(f(U + e, D) - f(U - e, D), f(U, D - 0.01) - f(U, D + 0.01))); wide = 0.75; t.grid(P, np.stack([U * wide, D], -1), m, N, at=(0, 0))
    for zz in (0.045, 1.905): u = np.linspace(0, 1, 25); Q = f(u, np.full(len(u), zz)); t.cord(Q, (0, -1, 0), 0.0011, Stuff('cord', '#b9b8b2'), close=False, cols=2)
    for i in range(n): q = f(np.array([(i + 0.5) / n]), np.array([0.05]))[0]; t.turned([(q[0], q[1] - 0.004, q[2] + z) for z in (0.020, 0.012, 0, -0.012, -0.020)], [0.004, 0.0095, 0.0118, 0.0095, 0.004], Stuff('check', None, 1, 0.9), 7, sq=(1, 0.8))
    return dict(floor=False, ao=0.75, reach=0.10)

# ------------------------------------------------------------------ GRANDAD'S OFFICE CHAIR: black, padded, its back in three with a roll for his head, on a star base with castors
@thing('gd-chair')
def gd_chair(t):
    lea, pk, pl, ch, th = Stuff('leather', '#2a292a', 1.6), Stuff('leather', '#242324', 1.6), Stuff('gloss', '#1d1d1f', 5), Stuff('metal', '#cfd2d6', 3), Stuff('cord', '#3f3d3e'); T = lambda pr, m, n, **k: t.turned([(0, 0, z) for _, z in pr], [r for r, _ in pr], m, n, **k)
    T([(0.004, 0.058), (0.040, 0.058), (0.044, 0.066), (0.044, 0.088), (0.036, 0.100), (0.0275, 0.104), (0.0275, 0.235), (0.0235, 0.240), (0.0235, 0.300)], pl, 11); T([(0.0170, 0.298), (0.0170, 0.392)], ch, 10); t.box((0, 0.02, 0.400), (0.17, 0.25, 0.030), pl, 'y', 0.005, hide=('+z',)); t.box((0, 0, 0.418), (0.44, 0.42, 0.018), pl, 'x', 0.004, hide=('+z',))
    for i in range(5):
        a = i * 72 + 90
        with t.at(rz=a):
            t.bar([(0.030, 0, 0.082), (0.16, 0, 0.078), (0.288, 0, 0.062), (0.294, 0, 0.060)], [(0.044, 0.030), (0.040, 0.026), (0.030, 0.019), (0.022, 0.012)], pl, A=(0, 1, 0), ch=0.006, caps=(False, True)); t.turned([(0.276, 0, 0.062), (0.276, 0, 0.040)], [0.006, 0.006], ch, 5)
            for o in (-1, 1): t.turned([(0.282, o * y, 0.0265) for y in (0.0035, 0.0170, 0.0200)][::o], [0.0262, 0.0262, 0.0205][::o], pl, 8, (o < 0, o > 0), A=(1, 0, 0))
            q = np.linspace(-0.35, math.pi + 0.35, 5); t.grid([[(0.280 + math.cos(k) * 0.0292, y, 0.0285 + math.sin(k) * 0.0292) for k in q] for y in (-0.0235, 0.0235)], [[(k * 0.028, y) for k in q] for y in (0, 0.047)], pl, [[(math.cos(k), 0, math.sin(k)) for k in q]] * 2)
    t.turned([(0.06, -0.05, 0.398), (0.20, -0.055, 0.396), (0.262, -0.06, 0.392)], [0.0042] * 3, ch, 5, A=(0, 0, 1)); t.box((0.285, -0.062, 0.391), (0.055, 0.016, 0.008), pl, 'x', 0.003)
    # the seat: a deep pad rolled over at the front, seams across it
    seam = lambda v, w=0.007: np.exp(-(v / w) ** 2); fs = lambda x, y: -0.007 * (seam(np.abs(x) - 0.135) + seam(y - 0.085) * (np.abs(x) < 0.14) + seam(y + 0.060) * (np.abs(x) < 0.14)) + noise(np.stack([x, y, 0 * x], -1), (0.09, 0.07, 1), 4, 2) * 0.003 - 0.004 * np.exp(-((x / 0.12) ** 2 + (y / 0.12) ** 2)); roll = lambda P: P - np.stack([0 * P[..., 0], 0 * P[..., 0], 0.026 * step(-P[..., 1], 0.13, 0.25) ** 2], -1)
    with t.at(0, 0, 0.4605): t.cushion(0.50, 0.48, 0.062, 0.050, lea, pk, th, 0.010, 0.006, fs, roll, 8, 8, n=3, dep=0.045, rows=(0, 1), wall=(0, 0.5, 1), pr=0.0038, bulge=0.007, low=False)
    # the back: leaning a little, padded in three with a roll at the top for his head
    A_ = math.degrees(0.1); nar = lambda y: 1 - 0.075 * step(y, 0.05, 0.30) - 0.083 * step(-y, 0.16, 0.30)
    fb = lambda x, y: -0.0065 * (seam(np.abs(x) - 0.105) * (y < 0.155) + seam(y - 0.150) + (seam(y + 0.02) + seam(y + 0.17)) * (np.abs(x) < 0.11)) + 0.013 * np.exp(-((y - 0.218) / 0.050) ** 2) + 0.010 * np.cos(np.clip(y + 0.10, -0.2, 0.2) * math.pi / 0.4) + noise(np.stack([x, y, 0 * x], -1), (0.09, 0.07, 1), 9, 2) * 0.003 + 0.016 * (x / 0.24) ** 2; wv = lambda P: P * np.stack([nar(P[..., 1]), 1 + 0 * P[..., 0], 1 + 0 * P[..., 0]], -1)
    with t.at(0, 0.24, 0.82, rx=-A_):
        with t.at(0, 0.004, 0, rx=90): t.cushion(0.48, 0.60, 0.066, 0.050, lea, pk, th, 0.006, 0.0, fb, wv, 8, 12, n=3, dep=0.045, rows=(0, 1), wall=(0, 0.5, 1), pr=0.0038, bulge=0.004, low=False)
        q = np.linspace(-0.27, 0.27, 7); t.grid([[(x * float(nar(y)), 0.0375 + 0.004 * (1 - (x / 0.22) ** 2), y) for x in (-0.215, 0, 0.215)] for y in q], [[(x, y) for x in (-0.215, 0, 0.215)] for y in q], pk, (0, 1, 0))
    C = curve([(0, 0.06, 0.402), (0, 0.20, 0.400), (0, 0.285, 0.425), (0, 0.312, 0.50), (0, 0.312, 0.62), (0, 0.320, 0.72)], 2); t.turned(C, np.full(len(C), 0.028), pl, 8, (False, True), A=(1, 0, 0), sq=(1, 0.35))
    # the arms: a loop each side, padded on top (0.70 up)
    for s in (-1, 1):
        C = curve([(s * 0.205, -0.085, 0.408), (s * 0.262, -0.095, 0.430), (s * 0.275, -0.118, 0.56), (s * 0.274, -0.105, 0.655), (s * 0.272, -0.04, 0.674), (s * 0.272, 0.06, 0.674), (s * 0.274, 0.115, 0.650), (s * 0.275, 0.105, 0.54), (s * 0.262, 0.085, 0.430), (s * 0.205, 0.08, 0.408)], 2)[[0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15, 16, 18]]; t.turned(C, np.full(len(C), 0.0145), pl, 6, A=(1, 0, 0), sq=(1, 0.62))
        with t.at(s * 0.272, 0, 0.6845): t.ring(0.054, 0.290, 0.026, [(0.004, -0.0155), (0.0, -0.004), (0.004, 0.010), (0.014, 0.0155)], lea, 3, 1); O, _ = rrect(0.026, 0.262, 0.012, 3); t.fan(np.c_[O, np.full(len(O), 0.0155)], O, lea, (0, 0, 1))
    return dict(ao=0.8, reach=0.24, cull=0.03)


if __name__ == '__main__': main()
