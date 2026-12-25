
# ------------------------------------------------------------------ the oak: a dining table, the coffee table, the sideboard and its doors, two chests, a bedside, Nan's little round table
O1, O2, O3, O4 = '#d9a96b', '#d2a062', '#c79558', '#dcb074'
def boards_(t, L, w, h, z, n, cols, at=(0, 0), along='x', ch=0.0022, hide=(), ends=False):
    """n boards side by side (each its own piece of the tree), L long, w across all of them, h thick, their middle at z"""
    b = w / n; o = 'y' if along == 'x' else 'x'
    for i in range(n): a = -w / 2 + b * (i + 0.5); c = (at[0], at[1] + a, z) if along == 'x' else (at[0] + a, at[1], z); s = (L, b, h) if along == 'x' else (b, L, h); t.box(c, s, Stuff('oak', cols[i % len(cols)]), along, ch, hide=tuple(hide) + tuple((['-' + o] if i else []) + (['+' + o] if i < n - 1 else [])) + ((('-' + along), ('+' + along)) if ends else ()))
def post(t, x, y, z1, w, c, ch=0.005): t.bar([(x, y, 0), (x, y, 0.007), (x, y, z1)], [(w * 0.90,) * 2, (w,) * 2, (w,) * 2], Stuff('oak', c), ch=ch, caps=(True, False), rnd=True)
def legs4(t, x, y, z1, w, cols, ch=0.005):
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))): post(t, sx * x, sy * y, z1, w, cols[i % len(cols)], ch)
def rails4(t, x, y, z, h, th, lx, ly, c):
    for s in (-1, 1): t.box((0, s * y, z), (lx, th, h), Stuff('oak', c), 'x', 0.0015, hide=('+z', '-x', '+x')); t.box((s * x, 0, z), (th, ly, h), Stuff('oak', c), 'y', 0.0015, hide=('+z', '-y', '+y'))
STEEL, IRON = Stuff('metal', '#c4c8cc'), Stuff('black', '#2c2c2f')
@thing('sb-table', 'sandybay')
def sb_table(t):
    W, D, H = 0.95, 1.90, 0.76; boards_(t, D, W, 0.05, H - 0.025, 6, (O1, O3, O4, O2), along='y'); legs4(t, W / 2 - 0.07, D / 2 - 0.07, H - 0.05, 0.090, (O2, O3)); rails4(t, W / 2 - 0.07, D / 2 - 0.07, H - 0.09, 0.082, 0.026, W - 0.22, D - 0.22, O3)
    for sx in (-1, 1):
        for sy in (-1, 1):
            with t.at(sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), H - 0.078, rz=-45 * sx * sy): t.box((0, 0, 0), (0.09, 0.022, 0.05), Stuff('oak', O3, 1, 0.85), 'x', 0.001, hide=('+z', '-x', '+x'))
    return dict(ao=0.8, reach=0.26)
@thing('sb-coffee', 'sandybay')
def sb_coffee(t):
    W, D, H, E = 1.10, 0.60, 0.45, 0.095; boards_(t, W - 2 * E, D, 0.06, H - 0.03, 4, (O2, O4, O3, O1), ch=0.0024, ends=True)
    for i, sx in enumerate((-1, 1)):      # (a board across each end, pegged)
        t.box((sx * (W - E) / 2, 0, H - 0.03), (E, D, 0.06), Stuff('oak', (O3, O1)[i]), 'y', 0.0034, rnd=True)
        for y in (-0.225, -0.075, 0.075, 0.225): t.turned([(sx * (W / 2 - E * 0.62), y, H + z) for z in (-0.002, 0.0002, 0.0007)], [0.0056, 0.0056, 0.0042], Stuff('oak', '#8f6232'), 8, (False, True))
    legs4(t, W / 2 - 0.05, D / 2 - 0.05, H - 0.06, 0.080, (O2, O3, O1)); boards_(t, W - 0.14, D - 0.14, 0.03, 0.12, 3, (O3, O2, O1), ch=0.0022)
    for sx in (-1, 1): t.box((sx * (W / 2 - 0.05), 0, 0.118), (0.030, D - 0.18, 0.050), Stuff('oak', O3), 'y', 0.0018, hide=('-y', '+y'))
    rails4(t, W / 2 - 0.066, D / 2 - 0.066, H - 0.0825, 0.045, 0.022, W - 0.18, D - 0.18, O3); return dict(ao=0.8, reach=0.26)
def oakend(t, sx, W, C, B, T0, y0=0.0, fr=0.055):
    """a cupboard's end: a framed panel outside, plain inside"""
    dp, ym = B - C, (B + C) / 2
    with t.at(sx * W / 2, ym, 0, rx=90, rz=90 * sx):
        with t.at(0, y0, 0): panelled(t, dp, T0 - y0, fr, Stuff('oak', O2), Stuff('oak', O1), deep=0.0055, rise=0)
        if y0: t.field(dp, y0, Stuff('oak', O3), at=(0, y0 / 2), along='x')
    x = sx * (W / 2 - 0.018); t.grid([[(x, C, z), (x, B, z)] for z in (0, T0)], [[(0, z), (dp, z)] for z in (0, T0)], Stuff('oak', O3, 1.6, 0.92), (-sx, 0, 0)); t.box((sx * (W / 2 - 0.009), C + 0.0005, T0 / 2), (0.018, 0.001, T0), Stuff('oak', O2), 'z', 0.0004, hide=('+y', '-z', '+z', '-x', '+x')); t.grid([[(sx * (W / 2), B, z), (x, B, z)] for z in (0, T0)], [[(0, z), (0.018, z)] for z in (0, T0)], Stuff('oak', O3), (0, 1, 0))
@thing('sb-sideboard', 'sandybay')
def sb_sideboard(t):
    W, H, B, C = 1.10, 0.80, 0.235, -0.213; dp, ym, T0 = B - C, (B + C) / 2, H - 0.04; boards_(t, 1.12, 0.47, 0.04, H - 0.02, 3, (O1, O4, O2), ch=0.0036); I = Stuff('oak', O3, 1.4, 0.92)
    for s in (-1, 1): oakend(t, s, W, C, B, T0, 0.05)
    t.box((0, B - 0.012, 0.40), (W - 0.034, 0.012, H - 0.06), I, 'x', 0.001, hide=('+z', '-z', '-x', '+x')); t.box((0, ym - 0.004, 0.030), (W - 0.034, dp - 0.012, 0.020), I, 'x', 0.0015, hide=('+y', '-x', '+x')); t.box((0, ym + 0.008, 0.400), (W - 0.036, dp - 0.04, 0.016), I, 'x', 0.0015, hide=('+y', '-x', '+x')); t.box((0, C + 0.010, H - 0.055), (W - 0.036, 0.018, 0.030), Stuff('oak', O2), 'x', 0.0015, hide=('+z', '-x', '+x')); t.box((0, C + 0.030, 0.012), (W - 0.036, 0.018, 0.024), Stuff('oak', O3, 1, 0.75), 'x', 0.001, hide=('+z', '-x', '+x', '+y'))
    for z in (0.13, 0.67):      # (what the hinges are screwed to)
        for s in (-1, 1): t.box((s * (W / 2 - 0.0185), C + 0.03, z), (0.0025, 0.036, 0.05), STEEL, 'z', 0.0006, hide=('+x' if s > 0 else '-x',)); [t.turned([(s * (W / 2 - 0.0195), C + 0.03, z + q), (s * (W / 2 - 0.0206), C + 0.03, z + q)], [0.0036, 0.0030], STEEL.dark(0.8), 6, (False, True)) for q in (-0.014, 0.014)]
    return dict(ao=0.85, reach=0.26)
@thing('sb-sideboard-door', 'sandybay')
def sb_door(t):
    w, h, T = 0.542, 0.72, 0.020; a, b = Stuff('oak', O2), Stuff('oak', O1)
    with t.at(0, -T / 2, 0, rx=90): t.frame(w, h, [[(0, -T), (0, -0.0022), (0.0007, -0.0007), (0.0022, 0)]], a, at=(0, h / 2, 0)); 
    with t.at(0, -T / 2, 0.0022, rx=90): panelled(t, w - 0.0044, h - 0.0044, 0.066, a, b, deep=0.0065, rise=0)
    t.grid([[(x, T / 2, z) for x in (-w / 2, 0, w / 2)] for z in (0, h)], [[(x, z) for x in (0, 0.13, 0.26)] for z in (0, h)], Stuff('oak', O3, 1.9), (0, 1, 0)); x, z = w / 2 - 0.0765, 0.63
    for s in (-1, 1): t.turned([(x + s * 0.040, -T / 2 - q, z) for q in (-0.001, 0.0015, 0.0020, 0.0190)], [0.0068, 0.0066, 0.0042, 0.0042], STEEL, 8)
    t.bar([(x - 0.056, -T / 2 - 0.0235, z), (x + 0.056, -T / 2 - 0.0235, z)], [(0.0085, 0.0125)] * 2, STEEL, A=(0, 1, 0), ch=0.0022, rnd=True)
    for zz in (0.10, 0.62): t.turned([(-w / 2 + 0.001, -T / 2 + 0.002, zz + q) for q in (0, 0.0005, 0.0445, 0.045)], [0.0026, 0.0035, 0.0035, 0.0026], STEEL, 8, (True, True))
    return dict(floor=False, ao=0.75, reach=0.10)
@thing('sb-sidetable', 'sandybay')
def sb_sidetable(t):
    a = np.linspace(0, TAU, 33); pr = np.array([(0.1925, 0.5300), (0.2060, 0.5306), (0.2155, 0.5345), (0.2200, 0.5420), (0.2190, 0.5505), (0.2135, 0.5570), (0.2050, 0.5597), (0.1985, 0.5600), (0.1965, 0.5588), (0.1945, 0.5600)]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]; m = Stuff('oak', O2); t.grid([[(r * math.cos(q), r * math.sin(q), z) for q in a] for r, z in pr], [[(l, q * 0.2) for q in a] for l in L], m, close=True)
    c, s = np.cos(a[:-1]), np.sin(a[:-1]); R, z0 = 0.1945, 0.5600; n = 4      # (its top: four boards)
    for i in range(n):
        y0, y1 = -R + 2 * R * i / n, -R + 2 * R * (i + 1) / n; ys = sorted({y0, y1} | {float(q * R) for q in s if y0 < q * R < y1}); ys = [q for j, q in enumerate(ys) if j == 0 or q - ys[j - 1] > 1e-6]; X = [math.sqrt(max(0, R * R - q * q)) for q in ys]; t.grid([[(-x, y, z0), (x, y, z0)] for x, y in zip(X, ys)], [[(y, -x), (y, x)] for x, y in zip(X, ys)], Stuff('oak', (O1, O4, O2, O1)[i]), (0, 0, 1))
    O = np.c_[c * 0.1925, s * 0.1925][::-2]; t.fan(np.c_[O, np.full(len(O), 0.530)], O, m, (0, 0, -1), tint=[0.7] * 3)
    t.turned([(0, 0, z) for z in (0.0205, 0.0270, 0.0340, 0.0420, 0.0480, 0.0600, 0.2680, 0.2740, 0.2840, 0.2940, 0.3000, 0.4900, 0.4990, 0.5110, 0.5190, 0.5300)], [0.100, 0.0450, 0.0345, 0.0340, 0.0260, 0.0225, 0.0225, 0.0265, 0.0282, 0.0265, 0.0225, 0.0225, 0.0290, 0.0500, 0.0900, 0.0920], IRON, 14); t.turned([(0, 0, z) for z in (0.0, 0.0030, 0.0110, 0.0165, 0.0206)], [0.1390, 0.1430, 0.1430, 0.1370, 0.0980], IRON, 24)
    for q in (45, 135, 225, 315): k = math.radians(q); t.turned([(math.cos(k) * 0.080, math.sin(k) * 0.080, z) for z in (0.5215, 0.5175, 0.5160)], [0.0062, 0.0058, 0.0030], STEEL.dark(0.5), 6, (False, True))
    return dict(ao=0.8, reach=0.2)
BAR = Stuff('gloss', '#1f2022')
def barpull(t, z, y, w):
    t.box((0, y - 0.0225, z), (w, 0.0115, 0.0135), BAR, 'x', 0.0026, rnd=True)
    for s in (-1, 1): t.box((s * (w / 2 - 0.012), y - 0.0085, z), (0.0115, 0.0190, 0.0105), BAR, 'y', 0.0010, hide=('-y', '+y'))
def slab(t, w, h, z, y, th, c, ch=0.0026):
    """a plain drawer front, its face at y, its grain running across"""
    t.box((0, y + th / 2, z), (w, th, h), Stuff('oak', c), 'x', ch, Stuff('oak', O4), hide=('+y',), rnd=True)
@thing('sc-oakchest', 'sandybay')
def sc_oakchest(t):
    W, D = 0.85, 0.45; Y = -D / 2; boards_(t, W + 0.014, D + 0.012, 0.026, 0.837, 4, (O2, O1, O3, O4), at=(0, -0.002), ch=0.0036); dk = Stuff('under', '#2e2116', 3)
    for s in (-1, 1): t.box((s * (W / 2 - 0.012), 0.001, 0.412), (0.024, D - 0.004, 0.824), Stuff('oak', (O3, O2)[s > 0], 1.5), 'z', 0.0022, Stuff('oak', O4), hide=('+z',))
    t.grid([[(x, Y + 0.030, z) for x in (-W / 2 + 0.024, W / 2 - 0.024)] for z in (0.05, 0.824)], [[(x, z) for x in (0, 0.29)] for z in (0, 0.29)], dk, (0, -1, 0)); t.grid([[(x, D / 2 - 0.006, z) for x in (-W / 2 + 0.024, W / 2 - 0.024)] for z in (0.02, 0.824)], [[(x, z) for x in (0, 0.29)] for z in (0, 0.29)], Stuff('under', '#5a4228', 3), (0, 1, 0)); t.box((0, Y + 0.030, 0.026), (W - 0.046, 0.018, 0.050), Stuff('oak', O3, 1, 0.8), 'x', 0.0012, hide=('-x', '+x', '+y'))
    for i in range(3): z = 0.180 + i * 0.2585; slab(t, W - 0.054, 0.2505, z, Y - 0.002, 0.020, (O1, O2, O4)[i], 0.0030); barpull(t, z + 0.060, Y - 0.002, 0.170)
    return dict(ao=0.85, reach=0.24)
@thing('sc-bedside', 'sandybay')
def sc_bedside(t):
    W, D = 0.45, 0.40; boards_(t, W + 0.012, D + 0.012, 0.022, 0.539, 3, (O1, O2, O4), at=(0, -0.002), ch=0.0034); I = Stuff('oak', O3, 1.4, 0.92); t.box((0, 0.004, 0.065), (W - 0.04, D - 0.02, 0.018), I, 'x', 0.001, hide=('-x', '+x', '+y')); t.box((0, 0.005, 0.302), (W - 0.04, D - 0.03, 0.014), I, 'x', 0.001, hide=('-x', '+x', '+y')); t.box((0, D / 2 - 0.008, 0.295), (W - 0.04, 0.010, 0.46), Stuff('oak', O3, 1.4, 0.75), 'x', 0.001, hide=('-x', '+x', '+z', '-z'))
    for s in (-1, 1): t.box((s * (W / 2 - 0.010), 0, 0.292), (0.020, D, 0.474), Stuff('oak', (O2, O3)[s > 0], 1.5), 'z', 0.0022, Stuff('oak', O4), hide=('+z',))
    t.box((0, 0.006, 0.028), (W - 0.02, D - 0.04, 0.056), Stuff('black', '#2c2c2e', 2), 'x', 0.001, hide=('+z', '-z')); return dict(ao=0.85, reach=0.22)
@thing('sc-bedside-front', 'sandybay')
def sc_bedside_front(t): slab(t, 0.4280, 0.2160, 0.107, -0.0016, 0.0222, O2); barpull(t, 0.121, 0.0, 0.1225); return dict(floor=False, ao=0.75, reach=0.08)      # (it covers the front of the drawer with the things in)

# ------------------------------------------------------------------ the grey painted chest in Nan's bedroom
PG, PGC, CHR = Stuff('paint', '#85888c'), Stuff('paint', '#94979b'), Stuff('metal', '#dfe3e6')
def greyfront(t, z, y, w=0.750, h=0.226, th=0.026):
    """a drawer front, its face at y: a flat frame round a panel set back, a chrome bow handle"""
    with t.at(0, y, z, rx=90): t.frame(w, h, [[(0, -th), (0, -0.0016), (0.0005, -0.0005), (0.0016, 0)]], PG)
    with t.at(0, y, z - h / 2 + 0.0016, rx=90): panelled(t, w - 0.0032, h - 0.0032, 0.0375, PG, PG, deep=0.0044, rise=0)
    P = curve([(-0.0750, 0.004), (-0.0750, 0.016), (-0.0650, 0.0225), (0, 0.0235), (0.0650, 0.0225), (0.0750, 0.016), (0.0750, 0.004)], 3); t.turned([(a, y + 0.0040 - b, z + 0.020) for a, b in P], [0.0062] * len(P), CHR, 7, A=(0, 0, 1))
    for s in (-1, 1): t.turned([(s * 0.0750, y - q, z + 0.020) for q in (-0.0045, -0.0014, -0.0004)], [0.0098, 0.0096, 0.0080], CHR, 8, (False, True))
@thing('sc-chest', 'sandybay')
def sc_chest(t):
    W, D = 0.80, 0.42; Y = -D / 2
    with t.at(0, -0.001, 0): t.frame(W + 0.02, D + 0.022, [[(0.004, 0.779), (0.0, 0.782), (0.0, 0.798), (0.0016, 0.8028), (0.0056, 0.805)]], PG); t.field(W + 0.0088, D + 0.0108, PG, 0.805, 3, 'x'); t.field(W + 0.012, D + 0.014, PG, 0.779, 1, 'x', tint=[0.6] * 3, up=-1)
    for s in (-1, 1): t.box((s * (W / 2 - 0.011), 0, 0.4175), (0.022, D, 0.725), PG, 'z', 0.0020, PGC, hide=('+z',))
    dk = Stuff('under', '#46484b', 3); t.grid([[(x, D / 2 - 0.014, z) for x in (-W / 2 + 0.022, W / 2 - 0.022)] for z in (0.525, 0.78)], [[(x, z) for x in (0, 0.29)] for z in (0, 0.1)], dk, (0, -1, 0)); t.grid([[(x, D / 2 - 0.002, z) for x in (-W / 2 + 0.022, W / 2 - 0.022)] for z in (0.055, 0.78)], [[(x, z) for x in (0, 0.07)] for z in (0, 0.55)], PG, (0, 1, 0), tint=[0.8] * 3); t.field(W - 0.044, D - 0.03, dk, 0.530, 1, 'x', at=(0, 0.004)); t.grid([[(x, Y + 0.016, z) for x in (-W / 2 + 0.022, W / 2 - 0.022)] for z in (0.055, 0.530)], [[(x, z) for x in (0, 0.29)] for z in (0, 0.2)], dk, (0, -1, 0))
    t.box((0, 0.022, 0.0275), (W - 0.002, D - 0.05, 0.055), PG.dark(0.75), 'x', 0.0010, hide=('+z', '-z')); t.box((0, Y + 0.011, 0.5365), (W - 0.040, 0.020, 0.0140), PG, 'x', 0.0012, PGC, hide=('-x', '+x', '+y'))
    for z in (0.180, 0.420): greyfront(t, z, Y - 0.0155, th=0.0200)
    return dict(ao=0.85, reach=0.24)
@thing('sc-chest-front', 'sandybay')
def sc_chest_front(t): greyfront(t, 0.0, -0.0216, 0.7525, 0.2285); return dict(floor=False, ao=0.75, reach=0.08)

# ------------------------------------------------------------------ Nan's bed: a little pink flower print, a satin runner; the spare one in cream and yellow with a buttoned head
@thing('sb-nanbed', 'sandybay')
def nanbed(t):
    v, pr, rd, tick = Stuff('plush', '#8f8c87', 2.2), Stuff('ditsy'), Stuff('cord', '#eadfdd'), Stuff('ticking', '#f4f0ea', 4); vc = Stuff('cord', '#6e6b66')
    rbox(t, 1.60, 2.00, 0.070, 0.430, 0.022, v, bulge=0.003); loop(t, 1.60, 2.00, 0.416, 0.022, 0.0045, vc, n=2); castors(t, 1.60, 2.00, 0.070); rbox(t, 1.57, 1.97, 0.43, 0.65, 0.045, tick, bulge=0.004); [loop(t, 1.572, 1.972, z, 0.048, 0.0055, Stuff('cord', '#d9d3cc'), n=2) for z in (0.632, 0.452)]
    for s in (-1, 1): t.box((s * 0.802, -0.35, 0.235), (0.010, 0.80, 0.24), v, 'y', 0.003, hide=('+x' if s < 0 else '-x',))      # (a drawer each side)
    C = _cloth(0.840, 0.56, 1.60, 0.72, 0.38, seed=3, marks=(1.00, 1.48), nx=12, ny=11); drape(t, C, pr); hem(t, C, 0.016, 0.0040, rd); strip(t, C, 1.00, 1.48, Stuff('satin', '#8f8d8b', 2.6), 0.008, ny=3)
    for s in (-1, 1): lying(t, (s * 0.385, 0.762, 0.765), (18, 0, s), 0.70, 0.45, 0.165, pr, rd, 41 + s)
    return dict(cull=0.04, reach=0.32, ao=0.75)
@thing('sb-sparebed', 'sandybay')
def sparebed(t):
    ln, wh, pw, gd, tick = Stuff('weave', '#d9c99c', 1.8), Stuff('ticking', '#fdf7e2', 3.6), Stuff('ticking', '#fffaea', 3), Stuff('cord', '#e6cf88'), Stuff('ticking', '#f1ede8', 4); lc = Stuff('cord', '#bfab7a')
    rbox(t, 1.56, 1.95, 0.060, 0.320, 0.025, ln, bulge=0.003); loop(t, 1.56, 1.95, 0.304, 0.025, 0.0045, lc, n=2); castors(t, 1.56, 1.95, 0.060); rbox(t, 1.50, 1.89, 0.32, 0.54, 0.045, tick, -0.02, bulge=0.004); [loop(t, 1.502, 1.892, z, 0.048, 0.0055, Stuff('cord', '#d8d4cc'), -0.02, 2) for z in (0.522, 0.342)]
    C = _cloth(0.782, 0.515, 1.523, 0.615, 0.30, R=0.05, seed=8, marks=(0.92, 1.40), nx=12, ny=11); drape(t, C, wh); hem(t, C, 0.030, 0.0034, gd); strip(t, C, 0.03, 0.30, Stuff('ticking', '#f6ecc8', 3), 0.030, down=0.10, ny=2); strip(t, C, 0.92, 1.40, Stuff('waffle', '#ecdb9c', 1.6), 0.030, down=0.19, flat=1, snap=0.12)
    for s in (-1, 1): lying(t, (s * 0.37, 0.69, 0.690), (20, 0, s), 0.70, 0.44, 0.150, pw, gd, 9 + s); lying(t, (s * 0.365, 0.795, 0.800), (56, 0, -s), 0.68, 0.42, 0.150, pw, gd, 19 + s)
    lying(t, (0, 0.560, 0.815), (62, 0, 2), 0.40, 0.38, 0.130, Stuff('waffle', '#e6d088', 1.35), Stuff('cord', '#cdb35e'), 31)
    t.box((0, 1.030, 0.72), (1.80, 0.09, 1.25), ln, 'x', 0.012, hide=('-z', '-y')); t.ring(1.80, 0.13, 0.020, [(0.020, 1.300), (0.006, 1.306), (0.0, 1.318), (0.0, 1.325), (0.006, 1.337), (0.020, 1.343)], ln, 3, 1, at=(0, 1.010, 0)); O, _ = rrect(1.76, 0.09, 0.004, 2); t.fan(np.c_[O[:, 0], O[:, 1] + 1.010, np.full(len(O), 1.343)], O, ln, (0, 0, 1)); tufted(t, 1.79, 0.10, 1.308, 0.950, Stuff('weave', '#ddcda1', 2.2), 6, 0.17, 0.026, 0.055, lc, 0.50)
    return dict(cull=0.04, reach=0.32, ao=0.75)

# ------------------------------------------------------------------ the buttoned box at the foot of the spare bed
@thing('sc-ottoman', 'sandybay')
def sc_ottoman(t):
    f, g, p = Stuff('weave', '#dfcd98', 1.41), Stuff('weave', '#e8d8a8', 1.41), Stuff('cord', '#c0aa70')
    for sx in (-1, 1):
        for sy in (-1, 1): t.turned([(sx * 0.60, sy * 0.175, z) for z in (0, 0.003, 0.062)], [0.0150, 0.0165, 0.0250], Stuff('gloss', '#33241a'), 10, (True, False))
    xs = np.array([0.055, 0.066, 0.240, 0.394]); nz = lambda a, z: 0.0022 * np.sin(a * 9 + z * 7)
    for q, (L, D) in enumerate(((1.30, 0.45), (0.45, 1.30), (1.30, 0.45), (0.45, 1.30))):
        with t.at(rz=90 * q):
            a = np.linspace(-L / 2 + 0.030, L / 2 - 0.030, 8 if L > 1 else 3); bl = (0.008, 0.0, -0.002, 0.0); t.grid([[(x, -D / 2 + b + nz(x, z), z) for x in a] for z, b in zip(xs, bl)], [[(x, z) for x in a] for z in xs], f); c = np.linspace(0, math.pi / 2, 4); e0, e1 = nz(L / 2 - 0.03, xs), 0; t.grid([[(L / 2 - 0.030 + math.sin(k) * (0.030 - b), -D / 2 + 0.030 - math.cos(k) * (0.030 - b), z) for k in c] for z, b in zip(xs, bl)], [[(k * 0.03, z) for k in c] for z in xs], f, [[(math.sin(k), -math.cos(k), 0) for k in c]] * 4)
    t.field(1.28, 0.43, Stuff('under', '#4a4438', 4), 0.057, 1, 'x', up=-1); O, K = rrect(1.302, 0.452, 0.031, 3, 4); t.cord(np.c_[O, np.full(len(O), 0.070)], np.c_[K, np.zeros(len(K))], 0.0036, p)
    B = [(-0.5 + i * 0.25 + (0.125 if r > 0 else 0), r * 0.1) for r in (-1, 1) for i in range(5)]; B = [b for b in B if abs(b[0]) < 0.63 and not (b[1] > 0 and b[0] > 0.6)]; pl = [(b, c) for i, b in enumerate(B) for c in B[i + 1:] if math.hypot(b[0] - c[0], b[1] - c[1]) < 0.26]
    def fold(x, y):
        z = -0.0175 * sum(np.exp(-(((x - a) ** 2 + (y - b) ** 2) / 0.026 ** 2)) for a, b in B)
        for a, b in pl: e = np.array(b) - np.array(a); h = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e @ e), 0, 1); z = z - 0.0055 * np.exp(-(((x - a[0] - h * e[0]) ** 2 + (y - a[1] - h * e[1]) ** 2) / 0.010 ** 2))
        return z
    with t.at(0, 0, 0.4275): t.cushion(1.318, 0.474, 0.074, 0.040, g, g, p, 0.012, 0.010, fold, None, 24, 10, n=3, dep=0.052, rows=(0, 1), wall=(0, 0.5, 1), pr=0.0048, bulge=0.006, low=True)
    for x, y in B: z0 = 0.4275 + 0.037 + 0.012 + 0.006 + float(fold(np.array([x]), np.array([y]))[0]); t.turned([(x, y, z0 + z) for z in (-0.002, 0.0050, 0.0078)], [0.0125, 0.0105, 0.0010], p, 7)
    return dict(ao=0.8, reach=0.24)

# ------------------------------------------------------------------ the yellow bedroom's rug (half of it: the other half's this one turned round) and curtains
@thing('sc-rug', 'sandybay')
def sc_rug(t):
    W, D, z = 1.40, 2.40, 0.0115; cr, wh, gd, ln = Stuff('woven', '#f3ead0', 1.5), Stuff('woven', '#fbf8ef', 1.5), Stuff('woven', '#d9b765', 1.0), Stuff('woven', '#cfa94f', 1.0); g = 0.27
    xs = np.array([0, 0.4, 0.8, W - g]); ys = np.array([-D / 2 + g, -0.8, -0.4, 0, 0.4, 0.8, D / 2 - g]); X, Y = np.meshgrid(xs, ys); t.grid(np.stack([X, Y, np.full_like(X, z)], -1), np.stack([X, Y + 2.0], -1), Stuff('kilim'), (0, 0, 1), at=(0, 0) if False else (None, None)) if False else [t.grid([[(xs[i], ys[j], z), (xs[i + 1], ys[j], z)], [(xs[i], ys[j + 1], z), (xs[i + 1], ys[j + 1], z)]], [[(xs[i] % 0.4, (ys[j] + 0.4 * 9) % 0.4), (xs[i] % 0.4 + xs[i + 1] - xs[i], (ys[j] + 3.6) % 0.4)], [(xs[i] % 0.4, (ys[j] + 3.6) % 0.4 + ys[j + 1] - ys[j]), (xs[i] % 0.4 + xs[i + 1] - xs[i], (ys[j] + 3.6) % 0.4 + ys[j + 1] - ys[j])]], Stuff('kilim'), (0, 0, 1), at=((xs[i] + 1e-9) % 0.4, (ys[j] + 3.6 + 1e-9) % 0.4)) for i in range(3) for j in range(6)]
    def band(a, b, m, n=1):      # (a strip all the way round, from a to b in from its edge: along each long side, and across the end)
        for s in (-1, 1): x = [0, W - b, W - a]; ya, yb = s * (D / 2 - a), s * (D / 2 - b); t.grid([[(0, yb, z), (W - b, yb, z)], [(0, ya, z), (W - a, ya, z)]], [[(0, 0), (W - b, 0)], [(0, b - a), (W - a, b - a)]], m, (0, 0, 1))
        t.grid([[(W - b, -(D / 2 - b), z), (W - b, D / 2 - b, z)], [(W - a, -(D / 2 - a), z), (W - a, D / 2 - a, z)]], [[(0, 0), (D - 2 * b, 0)], [(0, b - a), (D - 2 * a, b - a)]], m, (0, 0, 1))
    for a, b, m in ((0.003, 0.05, cr), (0.14, 0.170, cr), (0.170, 0.185, ln), (0.185, 0.205, cr), (0.205, 0.212, ln), (0.212, g, cr)): band(a, b, m)
    def dia(x, y, L, w, turn):      # (a length of the white border with a gold diamond in it)
        q = lambda a, b: (x + a, y + b, z) if not turn else (x - b, y + a, z); h, k, p, r = L / 2, w / 2, L * 0.30, w * 0.33; o = [(-h, -k), (h, -k), (h, k), (-h, k)]; d = [(-p, 0), (0, -r), (p, 0), (0, r)]; f = lambda P, m: t.fan([q(*v) for v in P], [(v[0] + 0.07, v[1] + 0.06) for v in P], m, (0, 0, 1)); f(d, gd); f([o[0], (0, -k), d[1], d[0], (-h, 0)], wh) if False else [f(P, wh) for P in ([o[0], o[1], d[1]], [o[1], d[2], d[1]], [o[1], o[2], d[2]], [o[2], d[3], d[2]], [o[2], o[3], d[3]], [o[3], d[0], d[3]], [o[3], o[0], d[0]], [o[0], d[1], d[0]])]
    n = 13; L = (W - 0.14) / n; m = 21; M = (D - 0.28) / m
    for s in (-1, 1): [dia(L * (i + 0.5), s * (D / 2 - 0.095), L, 0.09, False) for i in range(n)]; dia(W - 0.095, s * (D / 2 - 0.095), 0.09, 0.09, False)
    [dia(W - 0.095, -D / 2 + 0.14 + M * (i + 0.5), M, 0.09, True) for i in range(m)]
    for s in (-1, 1): t.grid([[(0, s * D / 2, 0), (W, s * D / 2, 0)], [(0, s * D / 2, z - 0.003), (W, s * D / 2, z - 0.003)], [(0, s * (D / 2 - 0.003), z), (W - 0.003, s * (D / 2 - 0.003), z)]], [[(0, l), (W, l)] for l in (0, 0.009, 0.013)], cr, [[(0, s, 0)] * 2, [(0, s, 0.4)] * 2, [(0, 0, 1)] * 2])
    t.grid([[(W, -D / 2, 0), (W, D / 2, 0)], [(W, -D / 2, z - 0.003), (W, D / 2, z - 0.003)], [(W - 0.003, -D / 2 + 0.003, z), (W - 0.003, D / 2 - 0.003, z)]], [[(0, l), (D, l)] for l in (0, 0.009, 0.013)], cr, [[(1, 0, 0)] * 2, [(1, 0, 0.4)] * 2, [(0, 0, 1)] * 2])
    for i in range(46): y = -D / 2 + 0.026 + i * (D - 0.052) / 45; q = 0.006 * math.sin(i * 7.3); t.grid([[(W - 0.004, y - 0.008, 0.009), (W - 0.004, y + 0.008, 0.009)], [(W + 0.016, y - 0.005, 0.0065), (W + 0.016, y + 0.005, 0.0065)], [(W + 0.055, y - 0.014 + q, 0.002), (W + 0.055, y + 0.014 + q, 0.002)]], [[(0, l), (0.017, l)] for l in (0, 0.025, 0.06)], Stuff('cord', '#efe6cc'), (0, 0, 1), at=(0, None))
    return dict(ao=0.4, reach=0.08)
@thing('sc-curtain', 'sandybay')
def sc_curtain(t):
    TOP, K = 2.232, 6; m = Stuff('linen', '#eadcaa', 2.4); hd = Stuff('linen', '#e2d197', 2.4)
    def f(U, V):
        z = 0.012 + V * (TOP - 0.012); v = np.clip((TOP - z) / TOP, 0, 1); ph = U * K * TAU; low = step(v, 0.04, 0.35); a = 0.030 + 0.016 * low; w = 0.21 + 0.040 * low; s = np.sin(ph + 0.5 * np.sin(U * 9 + 1) * low); s = np.sign(s) * np.abs(s) ** 0.85; pinch = np.exp(-((v - 0.045) / 0.030) ** 2); y = -0.105 - a * s * (1 - 0.35 * pinch) - 0.010 * np.sin(ph * 2 + 0.6) * low; x = (U - 0.5) * 2 * w + 0.012 * np.cos(ph) * (0.4 + low); P = np.stack([x, y, z], -1); return P + (noise(P / (1, 1, 2.8), 0.07, 3, 2) * low)[..., None] * (0.008, 0.008, 0)
    u = np.linspace(0, 1, K * 5 + 1); vs = [0, 0.03, 0.14, 0.28, 0.42, 0.56, 0.70, 0.82, 0.90, 0.945]; wide = 0.95
    for V, st in ((vs, m), ([0.945, 0.970, 1.0], hd)): U, W_ = np.meshgrid(u, V); e = 0.008; q = lambda A: np.clip(A, 0, 1); N = unit(np.cross(f(q(U + e), W_) - f(q(U - e), W_), f(U, q(W_ + 0.01)) - f(U, q(W_ - 0.01)))); t.grid(f(U, W_), np.stack([U * wide, -W_ * TOP], -1), st, N)
    for V in (0.040, 0.945): t.cord(f(u, np.full(len(u), V)), (0, -1, 0), 0.0012, Stuff('cord', '#cdb97c'), close=False, cols=2)
    for i in range(K):      # (each pleat pinched and stitched, hung from a ring)
        x, y, z = f(np.array([(i + 0.25) / K]), np.array([0.958]))[0]; t.turned([(x, y - 0.003, z + q) for q in (0.022, 0.013, 0, -0.013, -0.022)], [0.004, 0.0095, 0.0118, 0.0095, 0.004], hd, 6, sq=(1, 0.7)); a = np.linspace(0, TAU, 10)
        with t.at(x, -0.120, 2.262, rz=8): t.turned([(0, math.cos(k) * 0.0215, math.sin(k) * 0.0215) for k in a], [0.0028] * 10, STEEL, 3, A=(1, 0, 0))
        t.turned([(x, -0.120, 2.241), (x, -0.118, 2.225), (x, y - 0.006, 2.205)], [0.0016] * 3, STEEL, 3)
    return dict(floor=False, ao=0.75, reach=0.10)

# ------------------------------------------------------------------ Teddy's bed; the black folding chair
@thing('sb-dogbed', 'sandybay')
def dogbed(t):
    f, m = Stuff('fur', '#a2a5aa', 1.3), Stuff('fur', '#b4b7bb', 1.3); K = 10
    def S(u, v):      # (a doughnut of deep pile, sewn across every so often; a flat bottom)
        a, b = u * TAU, v; w = (u * K) % 1; w = np.minimum(w, 1 - w) / K * TAU * 0.3; pin = np.exp(-(w / 0.016) ** 2); r = 0.115 * (1 + 0.05 * np.sin(2 * a)) - 0.013 * pin; R = 0.300 * (1 + 0.025 * np.cos(3 * a + 1)); P = np.stack([np.cos(a) * (R + r * np.cos(b)), np.sin(a) * (R + r * np.cos(b)), np.maximum(0.002, 0.108 + r * np.sin(b))], -1); return P + (noise(P, 0.07, 3, 2) * 0.014)[..., None] * np.stack([np.cos(a) * np.cos(b), np.sin(a) * np.cos(b), np.sin(b) * (P[..., 2] > 0.02)], -1)
    us = np.array([(i + q) / K for i in range(K) for q in (0, 0.10, 0.37, 0.63, 0.90)] + [1.0]); vs = np.radians([-78, -40, 0, 35, 65, 92, 120, 150, 185, 215]); U, V = np.meshgrid(us, vs); e = 0.004; N = unit(np.cross(S(U + e, V) - S(U - e, V), S(U, V + 0.03) - S(U, V - 0.03))); t.grid(S(U, V), np.stack([U * TAU * 0.30, V * 0.115], -1), f, N)
    z = lambda x, y, e: 0.098 + 0.018 * (1 - np.clip(e, 0, 1) ** 2) + noise(np.stack([x, y, 0 * x], -1), 0.10, 8, 2) * 0.008; t.top(0.50, 0.50, 0.2499, z, m, (0.0, 0.35, 0.7, 1.0), 4, 1)
    with t.at(0.0, -0.4035, 0.140, rx=-24): t.box((0, 0, 0), (0.094, 0.0030, 0.036), Stuff('cord', '#8a5a2c'), 'x', 0.0008, hide=('+y',)); t.grid([[(-0.045, -0.0021, z), (0.045, -0.0021, z)] for z in (0.0156, -0.0156)], [[(0, v), (0.09, v)] for v in (0, 0.0311)], Stuff('teddy'), (0, -1, 0), at=(0, 0))      # (his name, on a little tag)
    return dict(ao=0.8, reach=0.16)
@thing('sb-foldchair', 'sandybay')
def foldchair(t):
    k, e = Stuff('oak', '#2a2725'), Stuff('oak', '#4a433d')
    for i in range(6): t.box((0, -0.165 + i * 0.061, 0.466), (0.37, 0.052, 0.018), k, 'x', 0.0040, e, rnd=True)
    for s in (-1, 1): t.box((s * 0.165, -0.015, 0.444), (0.022, 0.36, 0.028), k, 'y', 0.0030, e)
    for z, y in ((0.86, 0.226), (0.755, 0.200)):
        with t.at(0, y, z, rx=-14): x = np.linspace(-0.185, 0.185, 5); t.bar([(a, 0.010 * (1 - (a / 0.185) ** 2), 0) for a in x], [(0.016, 0.075)] * 5, k, A=(0, 1, 0), ch=0.0042, edge=e, rnd=True)
        for s in (-1, 1): t.turned([(s * 0.176, y - 0.0095, z), (s * 0.176, y - 0.0112, z)], [0.0045, 0.0030], STEEL.dark(0.7), 6, (False, True), A=(1, 0, 0)) if False else None
    for s in (-1, 1):
        for a, b, x in (((-0.215, 0.003), (0.236, 0.905), 0.196), ((0.215, 0.003), (-0.13, 0.452), 0.175)): t.bar([(s * x, a[0], a[1]), (s * x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), (s * x, b[0], b[1])], [(0.020, 0.034)] * 3, k, A=(1, 0, 0), ch=0.0040, edge=e, rnd=True)
        t.turned([(s * (0.2045 + q), 0.010, 0.270) for q in (0, 0.0020, 0.0042, 0.0050)], [0.0095, 0.0092, 0.0062, 0.0008], STEEL, 9, (False, False), A=(0, 0, 1))
    for y, z, w in ((-0.155, 0.13, 0.372), (0.16, 0.085, 0.33)): t.turned([(-w / 2, y, z), (w / 2, y, z)], [0.0095] * 2, k, 8, A=(0, 0, 1))
    return dict(ao=0.75, reach=0.2)

# ------------------------------------------------------------------ the corner sofa out on the deck: grey rattan, pale cushions. Its corner's at 0, 0: 2.3 m along -x, 1.7 m along +y
@thing('op-cornersofa', 'sandybay')
def cornersofa(t):
    r, cap = Stuff('rattan', '#6b6e72', 1.5), Stuff('gloss', '#5a5e63'); la, lb, D, T = 2.3, 1.7, 0.8, 0.15; c, ce, b, p = Stuff('weave', '#bcbebf', 1.3), Stuff('pucker', '#bcbebf', 1.3), Stuff('weave', '#adafb1', 1.3), Stuff('cord', '#8f9295'); bp = Stuff('pucker', '#adafb1', 1.3)
    def B(x0, x1, y0, y1, z0, z1, hide=(), m=r, ch=0.010, along='x'): t.box(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), m, along, ch, hide=hide, rnd=True, endk=1.0)
    B(-la + T * 0.5, -D, T * 0.5, D, 0.045, 0.375, ('-x', '-y', '+x')); B(-D, -T * 0.5, D - 0.7, lb - T, 0.045, 0.375, ('+x', '-y', '+y')); B(-la, 0, 0, T, 0.045, 0.735, ('+z',)); B(-T, 0, T, lb, 0.045, 0.735, ('+z', '-y'), along='y'); B(-la, -la + T, T - 0.01, D + 0.005, 0.045, 0.62, ('+z', '-y'), along='y'); B(-D - 0.005, -T + 0.01, lb - T, lb, 0.045, 0.62, ('+z', '+x'))
    for x0, x1, y0, y1, z in ((-la - 0.006, 0.006, -0.006, T + 0.006, 0.735), (-T - 0.006, 0.006, T, lb + 0.006, 0.735), (-la - 0.006, -la + T + 0.006, T, D + 0.011, 0.62), (-D - 0.011, -T, lb - T - 0.006, lb + 0.006, 0.62)): B(x0, x1, y0, y1, z - 0.012, z + 0.012, (), cap, 0.005)
    for x, y in ((-la + 0.06, 0.06), (-la + 0.06, D - 0.05), (-D + 0.03, D), (-0.06, 0.06), (-D + 0.05, lb - 0.05), (-0.06, lb - 0.05)): B(x - 0.022, x + 0.022, y - 0.022, y + 0.022, 0, 0.05, ('+z',), Stuff('metal', '#2c2d30'), 0.003, 'z')
    W, h = (la - T - D) / 3, 0.13; z = 0.375 + h / 2; q = dict(n=2, dep=0.055, rows=(0, 1), wall=(0, 0.5, 1), pr=0.0042, bulge=0.006); j = [0]
    def pad(w, d, x, y): j[0] += 1; s = j[0]; t.M.append(t.M[-1] @ np.array([[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1.0]])); t.cushion(w, d, h - 0.02, 0.040, c, ce, p, 0.010, 0.008, lambda a, b_: noise(np.stack([a, b_, 0 * a], -1), (0.16, 0.14, 1), 20 + s, 2) * 0.012 - 0.010 * np.exp(-((a / 0.16) ** 2 + (b_ / 0.15) ** 2)), None, 4, 4, **q); t.M.pop()
    def back(w, x, y, rz):
        j[0] += 1; s = j[0]
        with t.at(x, y, 0.66, rz=rz):
            with t.at(rx=78 + 0 * rz): t.cushion(w, 0.40, 0.120, 0.045, b, bp, p, 0.016, 0.012, lambda a, b_: noise(np.stack([a, b_, 0 * a], -1), (0.16, 0.14, 1), 40 + s, 2) * 0.014, None, 4, 4, under=True, **q)
    for i in range(3): x = -la + T + W * (i + 0.5); pad(W - 0.012, D - T - 0.02, x, T + (D - T) / 2 + 0.005); back(W - 0.02, x, T + 0.085, 180)
    L = lb - T - D; pad(D - T - 0.01, D - T - 0.01, -T - (D - T) / 2 + 0.003, T + (D - T) / 2); back(D - T - 0.10, -T - (D - T) / 2 - 0.03, T + 0.085, 180); pad(D - T - 0.02, L - 0.012, -T - (D - T) / 2 - 0.005, D + L / 2); back(L + 0.30, -T - 0.085, D + L / 2 - 0.16, -90); return dict(cull=0.05, ao=0.8, reach=0.3)


if __name__ == '__main__': main()
