# Garden tools, the toolbox and what's in it, the sewing things, the gnome, the dancing Santa, the wreath and the four stockings
from base import *


# ---- shared by these
def wood(name, a, b, c, axis='Z', gloss=0.4, size=0.007, depth=0.0003):
    """grain running along an axis: a dark, b middling, c light"""
    k = {'X': (0.045, 1, 1), 'Y': (1, 0.045, 1), 'Z': (1, 1, 0.045)}[axis]
    def mk(n):
        at = n.scale(n.obj(), k); g = n.noise(size, 4, 0.6, at=at, distort=0.4); f = n.noise(size * 0.22, 3, 0.6, at=at); pore = n.map(f, 0.30, 0.42, 1, 0)
        col = n.mix(n.ramp(n.add(n.mul(g, 0.7), n.mul(f, 0.3)), [(0.32, a), (0.5, b), (0.68, c)]), a, n.mul(pore, 0.55)); return dict(col=col, gloss=gloss, bump=n.bump(n.add(g, n.mul(f, 0.6)), depth))
    return mat(name, make=mk)
def steel(name, col, gloss=0.55, dark=None, size=0.02, grit=0.0004, depth=0.00008, texel=1.0):
    """steel: a bit cloudy, a bit scratched"""
    return mat(name, metal=True, texel=texel, make=lambda n: dict(col=n.mix(col, dark or '#77797c', n.map(n.noise(size, 5, 0.65), 0.48, 0.72, 0, 0.55)), gloss=n.map(n.noise(size * 0.6, 4), 0.3, 0.7, gloss * 0.75, gloss), bump=n.bump(n.noise(grit, 2), depth)))
def inpoly(x, z, poly):
    """how far each (x, z) is from a flat outline (inside: minus)"""
    Q = np.stack([x, z], 1); A = np.asarray(poly, 'f8'); B = np.roll(A, -1, 0); d = np.full(len(Q), 1e9); s = np.zeros(len(Q), bool)
    for a, b in zip(A, B):
        e = b - a; w = Q - a; h = np.clip((w @ e) / max(1e-12, e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(w - h[:, None] * e, axis=1)); c = (a[1] > Q[:, 1]) != (b[1] > Q[:, 1]); s ^= c & (Q[:, 0] < (b[0] - a[0]) * (Q[:, 1] - a[1]) / (b[1] - a[1] if b[1] != a[1] else 1e-12) + a[0])
    return np.where(s, -d, d)
def bead(name, r, m, at, seg=8, rows=5, rot=(0, 0, 0), scale=(1, 1, 1), hi=32):
    """a small ball, lighter than ball()"""
    f = lambda k: [(math.sin(i / k * math.pi) * r if 0 < i < k else 0, -math.cos(i / k * math.pi) * r) for i in range(k + 1)]; o = lathe(name, f(16), m, hi, None, 180); l = lathe(name + '_l', f(rows), m, seg, None, 180); LOW.pop(l.name, None); LOW[o.name] = l; return place(o, at, rot, scale)


# ------------------------------------------------------------------ garden tools
@thing('spade', tex=256, tris=1300, ref='spade', cage=0.004, unwrap=75, view=(18, 6))
def spade():
    st = steel('steel', '#b9babb', 0.62, '#9b9b9a', 0.05, 0.0012, 0.00006, 0.8); w = wood('wood', '#8a4f24', '#b87a42', '#cf9a5f', gloss=0.35)
    # the blade: dished, a rounded point, its shoulders turned over
    def blade(U, V):
        s = (U - 0.5) * 2; s = np.sign(s) * np.abs(s) ** 1.15; z = 0.268 * V ** 1.45; h = np.interp(z, [0, 0.004, 0.012, 0.03, 0.055, 0.09, 0.135, 0.185, 0.23, 0.268], [0.004, 0.015, 0.0265, 0.044, 0.0585, 0.071, 0.080, 0.0845, 0.0855, 0.085]); x = s * h; k = np.clip((z - 0.12) / 0.14, 0, 1)
        y = -0.020 * (x / 0.085) ** 2 - 0.016 * (1 - z / 0.268) ** 2 + 0.006 - k * 0.010 * np.exp(-(x / 0.026) ** 2) + np.clip((z - 0.255) / 0.013, 0, 1) ** 2 * 0.009; return x, y, z - np.abs(s) * 0.006 * k
    grid('blade', blade, 60, 60, st, lo=(10, 10))
    lathe('socket', [(0, 0.15), (0.0045, 0.153), (0.0095, 0.172), (0.014, 0.205), (0.0172, 0.25), (0.0185, 0.29), (0.0200, 0.386), (0.0196, 0.388), (0.018, 0.388)], st, 48, 14)
    lathe('shaft', [(0.0182, 0.38), (0.0193, 0.45), (0.0196, 0.57), (0.0190, 0.69), (0.0182, 0.765)], w, 48, 14)
    lathe('collar', [(0.017, 0.757), (0.0190, 0.757), (0.0196, 0.759), (0.0186, 0.79), (0.0160, 0.822), (0.0140, 0.834), (0, 0.836)], st, 48, 14); ball('crotch', 0.0150, st, (0, 0, 0.8385), (1.12, 0.98, 0.95), lo=2)
    for s in (-1, 1): tube('arm%d' % s, [(s * 0.003, 0, 0.822), (s * 0.014, 0, 0.852), (s * 0.040, 0, 0.879), (s * 0.0595, 0, 0.906), (s * 0.066, 0, 0.945), (s * 0.066, 0, 0.984)], [0.0125, 0.0118, 0.0088, 0.0082, 0.0090, 0.0105], st, 16, 7, 6, 2, flat=1.1)
    for s in (-1, 1): cyl('eye%d' % s, 0.0165, 0.0165, 0.012, st, (s * 0.072, 0, 0.9835), (0, -s * 90, 0), 40, 14, 0.003)
    lathe('grip', [(0.0145, -0.061), (0.0152, -0.05), (0.0158, 0), (0.0152, 0.05), (0.0145, 0.061)], wood('grip', '#8a4f24', '#b87a42', '#cf9a5f', 'X', 0.35), 40, 14); place(bpy.data.objects['grip'], (0, 0, 0.9835), (0, 90, 0))


@thing('rake', tex=256, tris=1400, ref='rake', cage=0.003, unwrap=75, view=(18, 6))
def rake():
    def bark(n):
        at = n.scale(n.obj(), (1, 1, 0.5)); a = n.noise(0.016, 5, 0.75, at=at, distort=0.8); c = n.voronoi(0.011, 'DISTANCE_TO_EDGE', at=n.scale(n.obj(), (1, 1, 0.38))); crack = n.map(c, 0.0, 0.16, 1, 0); f = n.noise(0.0035, 4, 0.7); fl = n.map(n.mul(f, a), 0.27, 0.36, 0, 1)
        col = n.mix(n.ramp(a, [(0.3, '#33251c'), (0.48, '#5d4433'), (0.62, '#7d6048'), (0.75, '#9d8266')]), '#231812', n.mul(crack, 0.75)); return dict(col=n.mix(col, '#b69c7b', n.mul(fl, 0.55)), gloss=0.12, bump=n.bump(n.add(n.add(n.mul(a, 0.8), n.mul(f, 0.4)), n.mul(crack, -0.6)), 0.0032))
    b = mat('bark', make=bark); dk = steel('dark', '#4b4d4f', 0.5, '#303234', 0.02); pl = steel('plate', '#7f8886', 0.4, '#646c6b', 0.03)
    # the handle, a bit knobbly
    P = [(0.0016 * math.sin(i * 1.7), 0.0014 * math.cos(i * 2.3), 0.44 + i * 0.0805) for i in range(11)]; h = tube('handle', P + [(0, 0, 1.25)], [0.0168 + 0.0016 * math.sin(i * 2.1) for i in range(11)] + [0.0125], b, 40, 10, 8, 1); puff(h, lambda p, k: noise(p * (1, 1, 0.6), 0.02, 3) * 0.0022)
    lathe('ferrule', [(0, 0.322), (0.009, 0.324), (0.015, 0.331), (0.0175, 0.342), (0.0185, 0.36), (0.0196, 0.452), (0.0184, 0.4535), (0.016, 0.4535)], dk, 40, 12, squash=(1, 0.95))
    for z in (0.355, 0.415): bead('rivet%g' % z, 0.0048, steel('riv', '#8b8d8f', 0.6), (0, -0.0185, z)); onto(bpy.data.objects['rivet%g' % z])
    # the plate the tines come out of, the bar that holds them apart, and twelve of them
    slab('plate', [(-0.021, 0.378), (0.021, 0.378), (0.057, 0.306), (0.045, 0.299), (0.024, 0.2935), (0, 0.292), (-0.024, 0.2935), (-0.045, 0.299), (-0.057, 0.306)], 0.0075, pl, (0, 0.004, 0), bevel=0.0012)
    ang = [(i - 5.5) / 5.5 * 31.5 for i in range(12)]; O = 0.405; at = lambda a, r, y=0.0: (math.sin(math.radians(a)) * r, y, O - math.cos(math.radians(a)) * r)
    tube('bar', [at(a, 0.178, 0.002) for a in (-33, -22, -11, 0, 11, 22, 33)], 0.0058, dk, 12, 5, 6, 1, flat=0.8)
    tm = steel('tine', '#5f6668', 0.5, '#3d4244', 0.02, texel=0.5)
    for i, a in enumerate(ang):
        r = 0.355 / math.cos(math.radians(a)) * 1.0 - 0.012 * (1 - abs(a) / 31.5); r = min(r, 0.372); x, _, z = at(a, r); e = at(a, r + 0.03)
        tube('t%d' % i, [at(a, 0.098, 0.004), at(a, 0.2, 0.003), at(a, r - 0.02, 0.004), at(a, r, 0.0), (e[0] - (e[0] - x) * 0.4, -0.022, z - 0.022), (e[0] - (e[0] - x) * 0.3, -0.034, z - 0.044)], [0.0031, 0.0031, 0.0031, 0.0032, 0.0032, 0.0012], tm, 8, 4, 5, 1)


@thing('fork', tex=256, tris=1300, ref='fork', cage=0.004, unwrap=75, view=(12, 5))
def fork():
    w = wood('wood', '#8b4d22', '#b9763a', '#d29a5c', gloss=0.4); w2 = wood('grip', '#9a5a2a', '#c98a4c', '#dba868', 'X', 0.4); dk = steel('dark', '#6b6a6b', 0.65, '#47464a', 0.03, texel=1.3); st = steel('tines', '#adb1b7', 0.7, '#8a9099', 0.03, texel=0.45)
    lathe('shaft', [(0.0130, 0.50), (0.0142, 0.53), (0.0146, 0.62), (0.0146, 0.72), (0.0150, 0.775), (0.0145, 0.80), (0.009, 0.815), (0, 0.818)], w, 40, 12)
    for s in (-1, 1): tube('y%d' % s, [(s * 0.0050, 0, 0.765), (s * 0.0100, 0, 0.805), (s * 0.0250, 0, 0.850), (s * 0.0430, 0, 0.895), (s * 0.0530, 0, 0.935), (s * 0.0540, 0, 0.982)], [0.0105, 0.0105, 0.0098, 0.0094, 0.0092, 0.0085], w, 16, 7, 6, 2, flat=1.25)
    lathe('grip', [(0, -0.0635), (0.009, -0.063), (0.0128, -0.059), (0.0140, -0.052), (0.0146, 0), (0.0140, 0.052), (0.0128, 0.059), (0.009, 0.063), (0, 0.0635)], w2, 40, 12); place(bpy.data.objects['grip'], (0, 0, 0.9854), (0, 90, 0))
    lathe('socket', [(0, 0.278), (0.004, 0.279), (0.0092, 0.285), (0.0112, 0.296), (0.0105, 0.304), (0.0088, 0.312), (0.0090, 0.325), (0.0112, 0.38), (0.0138, 0.46), (0.0146, 0.511), (0.0142, 0.514), (0.0125, 0.514)], dk, 40, 12)
    # four tines out of one shoulder
    for s in (-1, 1):
        tube('out%d' % s, [(0, 0, 0.291), (s * 0.030, 0, 0.2895), (s * 0.060, 0, 0.2885), (s * 0.0745, 0, 0.2835), (s * 0.0825, 0, 0.271), (s * 0.085, 0, 0.250), (s * 0.085, -0.004, 0.035), (s * 0.085, -0.004, 0.0)], [0.0085, 0.0076, 0.0070, 0.0068, 0.0067, 0.0064, 0.0054, 0.0006], st, 14, 6, 6, 1)
        tube('in%d' % s, [(s * 0.004, 0, 0.291), (s * 0.017, 0, 0.286), (s * 0.0250, 0, 0.274), (s * 0.0282, 0, 0.250), (s * 0.0285, -0.004, 0.035), (s * 0.0285, -0.004, 0.0)], [0.0080, 0.0074, 0.0068, 0.0064, 0.0054, 0.0006], st, 14, 6, 6, 1)


# ------------------------------------------------------------------ the toolbox, and what goes in it
@thing('spirit-level', tex=384, tris=1000, ref='spirit-level', cage=0.0015, view=(20, 22))
def level():
    y = mat('yellow', make=lambda n: dict(col=n.ramp(n.noise(0.03, 5, 0.65), [(0.3, '#eeb70c'), (0.55, '#f8c812'), (0.8, '#fbd226')]), gloss=0.38, bump=n.bump(n.noise(0.0012, 3), 0.00012))); b = mat('blue', make=lambda n: dict(col=n.ramp(n.noise(0.006, 4), [(0.3, '#20386f'), (0.7, '#2f4f94')]), gloss=0.35, bump=n.bump(n.noise(0.001, 2), 0.0001)))
    # a deep rim all round with a thinner middle, and the holes through it
    H = 0.055; slab('rim', [(-0.3, 0), (0.3, 0), (0.3, H), (0.021, H), (0.0165, 0.031), (-0.0165, 0.031), (-0.021, H), (-0.3, H)], 0.022, y, bevel=0.0007, holes=[[(-0.2945, 0.0052), (0.2945, 0.0052), (0.2945, H - 0.0052), (0.0262, H - 0.0052), (0.0208, 0.0262), (-0.0208, 0.0262), (-0.0262, H - 0.0052), (-0.2945, H - 0.0052)]])
    oc = lambda x, r: [(x + math.cos(math.radians(22.5 + 45 * i)) * r, 0.0275 + math.sin(math.radians(22.5 + 45 * i)) * r) for i in range(8)]
    def slot(a, b_): c = 0.0075; z0, z1 = 0.0115, 0.0435; return [(a + c, z0), (b_ - c, z0), (b_, z0 + c), (b_, z1 - c), (b_ - c, z1), (a + c, z1), (a, z1 - c), (a, z0 + c)]
    end = lambda s: [(s * p, q) for p, q in ((0.263, 0.013), (0.263, 0.042), (0.268, 0.0445), (0.276, 0.040), (0.281, 0.033), (0.281, 0.022), (0.276, 0.015), (0.268, 0.0105))]
    slab('web', [(-0.297, 0.002), (0.297, 0.002), (0.297, H - 0.002), (0.0245, H - 0.002), (0.019, 0.0285), (-0.019, 0.0285), (-0.0245, H - 0.002), (-0.297, H - 0.002)], 0.0125, y, bevel=0.0009, holes=[slot(-0.185, -0.062), slot(0.062, 0.185), oc(-0.234, 0.0165), oc(0.234, 0.0165), end(-1), end(1)])
    for x in (-0.2, 0.2): cyl('dot%g' % x, 0.0018, 0.0018, 0.001, mat('hole', '#b98610', 0.2), (x, -0.0060, 0.0275), (90, 0, 0), 24); onto(bpy.data.objects['dot%g' % x])
    # the vials: lime, a bubble between two black lines
    def vial(n):
        u, v, _ = n.xyz(n.uv()); k = n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)); line = n.mul(n.map(k, 0.135, 0.145, 0, 1), n.map(k, 0.175, 0.185, 1, 0)); bub = n.map(k, 0.085, 0.125, 1, 0); end = n.map(k, 0.40, 0.42, 0, 1); q = n.math('SINE', n.mul(u, 25.13)); c = n.mix(n.ramp(n.map(q, -1, 1, 0, 1), [(0, '#a9bd0a'), (0.5, '#cfe01c'), (1, '#e6f04a')]), '#f3f7a6', n.mul(bub, 0.85)); return dict(col=n.mix(n.mix(c, '#22260c', line), '#22407f', end), gloss=0.9)
    vm = mat('vial', make=vial, texel=1.8)
    def tubevial(nm, x, z, rot, L=0.027): lathe(nm, [(0, -L / 2), (0.0050, -L / 2), (0.0050, -L * 0.25), (0.0050, 0), (0.0050, L * 0.25), (0.0050, L / 2), (0, L / 2)], vm, 32, 10); place(bpy.data.objects[nm], (x, 0, z), rot)
    for i, (x, r) in enumerate(((-0.234, 0), (0.234, 45))): slab('ring%d' % i, oc(x, 0.0188), 0.0175, b, bevel=0.0012, holes=[oc(x, 0.0122)]); tubevial('v%d' % i, x, 0.0275, (0, r, 0))
    slab('cradle', [(-0.0195, H - 0.0012), (-0.0155, 0.0315), (0.0155, 0.0315), (0.0195, H - 0.0012), (0.0125, H - 0.0012), (0.0115, 0.0365), (-0.0115, 0.0365), (-0.0125, H - 0.0012)], 0.0165, b, bevel=0.0009); tubevial('v2', 0, 0.0445, (0, 90, 0), 0.0275)


@thing('clamp', tex=256, tris=1500, ref='clamp', cage=0.0022, view=(0, 72))
def clamp():
    X = lambda p: (p - 299) * 0.0004; Y = lambda p: (175 - p) * 0.000435; T = 0.0085
    im = svg('clamp_h', 1100, 540, '<defs><filter id="b"><feGaussianBlur stdDeviation="3.2"/></filter></defs><rect width="1100" height="540" fill="#808080"/><g transform="scale(1.9298) translate(-14,-40)" filter="url(#b)">' + ''.join(f'<path d="{d}" fill="#404040" stroke="#f4f4f4" stroke-width="5" stroke-linejoin="round"/>' for d in ('M64 128Q78 108 92 116L91 205Q88 232 76 234Q60 226 57 200Z', 'M112 234L322 234Q344 240 344 256Q340 279 318 279L116 279Q90 274 92 256Q96 236 112 234Z', 'M344 134Q360 124 374 134L384 218Q382 242 370 242Q354 232 349 206Z')) + '</g>')
    def iron(n):
        x, y, z = n.xyz(); u = n.map(x, X(14), X(14 + 570), 0, 1, False); v = n.map(y, Y(40 + 279.8), Y(40), 0, 1, False); h, _ = n.img(im, n.vec(u, v, 0)); g = n.voronoi(0.0017, 'SMOOTH_F1'); big = n.noise(0.02, 4); return dict(col=n.mix(n.ramp(big, [(0.3, '#a9abae'), (0.7, '#c4c6c8')]), '#8d8f92', n.map(h, 0.12, 0.42, 0.55, 0)), gloss=0.55, bump=n.bump(h, 0.0024, n.bump(n.add(g, n.mul(n.noise(0.0009, 2), 0.4)), 0.00022)))
    m = mat('iron', metal=True, make=iron); s = steel('screw', '#b4b6b8', 0.75, '#8d8f91', 0.01)
    P = curve([(X(a), Y(b)) for a, b in ((84, 72), (104, 65), (116, 68), (118, 80), (118, 116), (103, 124), (98, 140), (99, 200), (103, 213), (116, 219), (320, 219), (334, 213), (341, 198), (338, 150), (333, 112), (333, 78), (339, 71), (380, 71), (386, 78), (386, 125), (393, 180), (397, 215), (392, 248), (376, 276), (346, 291), (300, 293), (130, 293), (92, 290), (62, 272), (46, 238), (42, 200), (44, 160), (50, 125), (64, 92))], 3)
    ax = Y(93)
    def frame(Q):
        d = inpoly(Q[:, 0], Q[:, 1], P); q = np.stack([d + 0.0035, np.abs(Q[:, 2] - T) - T + 0.0035], 1); f = np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - 0.0035
        cx = lambda a, b, r: np.maximum(np.hypot(Q[:, 1] - ax, Q[:, 2] - T) - r, np.maximum(X(a) - Q[:, 0], Q[:, 0] - X(b))); return S.join(0.003, f, np.maximum(cx(334, 385, 0.0112), -9), cx(100, 118, 0.0112))
    sdf('frame', frame, (X(38), Y(297), -0.003), (X(401), Y(56), 0.020), m, 190, tris=720)
    # the screw (its thread's baked on), its pad, the bar through its end
    f = lambda px: (px - 250) * 0.0004; Rr = 0.0062
    th = [(0, f(284)), (0.0045, f(284))] + [(Rr - 0.0012 * (i % 2), f(289) + i * 0.00088) for i in range(int((f(515) - f(289)) / 0.00088))] + [(0.0045, f(515)), (0, f(515))]
    o = lathe('thread', th, s, 40, None, 60); l = lathe('thread_l', [(0, f(284)), (Rr - 0.0003, f(286)), (Rr - 0.0003, f(515)), (0, f(515))], s, 12, None); LOW.pop('thread_l', None); LOW['thread'] = l
    pad = lathe('pad', [(0, 0), (0.0115, 0), (0.0124, 0.0006), (0.0122, 0.0022), (0.0098, 0.0044), (0.0068, 0.0072), (0.0058, 0.0098), (0.0066, 0.0112), (0.0066, 0.0132), (0.0045, 0.0145), (0, 0.0145)], s, 48, 16)
    hub = lathe('hub', [(0, f(513)), (0.0056, f(513)), (0.0064, f(516)), (0.0064, f(552)), (0.0056, f(556)), (0, f(556))], s, 40, 12)
    for q in (o, pad, hub): place(q, (X(250), ax, T), (0, 90, 0))
    cyl('bar', 0.0029, 0.0029, Y(66) - Y(256), s, (X(541), Y(256), T), (-90, 0, 0), 24, 8)
    for k in (66, 256): bead('knob%d' % k, 0.0049, s, (X(541), Y(k), T), 10, 6)


@thing('toolbox', tex=384, tris=1300, ref='toolbox', cage=0.006, view=(-28, 20))
def toolbox():
    red = lambda n: dict(col=n.ramp(n.noise(0.09, 4), [(0.3, '#b81316'), (0.7, '#cf1d1f')]), gloss=0.62, bump=n.bump(n.noise(0.0022, 2), 0.00008))
    r = mat('red', make=red); g = mat('grey', '#8d9194', 0.45); si = steel('silver', '#c3c5c8', 0.7, '#9a9c9f', 0.02, texel=1.4); dk = mat('slot', '#2c2d2f', 0.3)
    def band(n): x, y, z = n.xyz(); d = red(n); d['col'] = n.mix('#5b5e61', d['col'], n.map(z, 0.1355, 0.1360, 0, 1)); return d
    def lid(n):
        x, y, z = n.xyz(); d = red(n); k = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('ABSOLUTE', y), 0.062)); k = n.math('MINIMUM', k, n.math('ABSOLUTE', n.math('SUBTRACT', n.math('ABSOLUTE', y), 0.028))); on = n.mul(n.mul(n.map(k, 0.0, 0.0042, 1, 0), n.map(n.math('ABSOLUTE', x), 0.170, 0.178, 1, 0)), n.map(z, 0.19, 0.192, 0, 1)); d['bump'] = n.bump(on, 0.0022, d['bump']); return d
    box('body', (0.418, 0.200, 0.142), r, (0, 0, 0.071), r=0.014, seg=6, lo=2, taper=(1.012, 1.02)); box('band', (0.440, 0.220, 0.026), mat('band', make=band), (0, 0, 0.146), r=0.007, seg=4, lo=1); box('lid', (0.436, 0.216, 0.056), mat('lid', make=lid), (0, 0, 0.1725), r=0.021, seg=6, lo=2)
    # the carrying handle, up; its two red mounts
    o = [(-0.079, 0.196), (-0.071, 0.232), (-0.067, 0.238), (-0.060, 0.240), (0.060, 0.240), (0.067, 0.238), (0.071, 0.232), (0.079, 0.196)]; slab('handle', o + [(0.0655, 0.196), (0.0595, 0.2265), (0.0565, 0.2285), (-0.0565, 0.2285), (-0.0595, 0.2265), (-0.0655, 0.196)], 0.015, g, bevel=0.0028)
    for s in (-1, 1): box('mount%d' % s, (0.034, 0.026, 0.011), r, (s * 0.074, 0, 0.2035), r=0.004, seg=4, lo=1)
    for s in (-1, 1):
        x = s * 0.135; F = -0.1105
        onto(box('strap%d' % s, (0.034, 0.008, 0.124), r, (x, -0.0990, 0.069), r=0.0012))
        box('plate%d' % s, (0.027, 0.005, 0.050), si, (x, F + 0.0045, 0.118), r=0.0012, seg=3, lo=1); box('hasp%d' % s, (0.021, 0.006, 0.040), si, (x, F - 0.0015, 0.139), r=0.0022, seg=3, lo=1); box('catch%d' % s, (0.021, 0.007, 0.012), si, (x, F - 0.003, 0.163), r=0.002, seg=3, lo=1)
        onto(box('slot%d' % s, (0.012, 0.003, 0.015), dk, (x, F - 0.0036, 0.145), r=0.001), box('tongue%d' % s, (0.0085, 0.003, 0.018), si, (x, F - 0.0046, 0.144), r=0.001), cyl('riv%d' % s, 0.0042, 0.0036, 0.0022, si, (x, F + 0.002, 0.104), (90, 0, 0), 32, bevel=0.0008), cyl('riw%d' % s, 0.0030, 0.0026, 0.0016, dk, (x, F - 0.0044, 0.1275), (90, 0, 0), 32))
        box('hinge%d' % s, (0.05, 0.007, 0.046), r, (x * 0.9, 0.1105, 0.150), r=0.0022, seg=3, lo=1); c = cyl('barrel%d' % s, 0.0058, 0.0058, 0.05, r, (x * 0.9 - 0.025, 0.1125, 0.1595), (0, 90, 0), 32, 8, 0.001)
    # the little silver handle on its front
    tube('pull', [(-0.040, -0.098, 0.120), (-0.040, -0.116, 0.117), (-0.034, -0.1235, 0.1115), (0.034, -0.1235, 0.1115), (0.040, -0.116, 0.117), (0.040, -0.098, 0.120)], [0.0068, 0.0064, 0.0058, 0.0058, 0.0064, 0.0068], si, 16, 6, 5, 2, flat=0.8)
    for s in (-1, 1): box('lug%d' % s, (0.019, 0.006, 0.020), si, (s * 0.040, -0.1025, 0.119), r=0.0025, seg=4, lo=1)


@thing('drill', tex=384, tris=2500, ref='drill', cage=0.0025, view=(-22, 8), origin=(0, 0, 0))
def drill():
    yl, bk = '#fbbb12', '#1c1c1e'; W, H = 1400, 2200; U0, U1, V1 = 0.005, 0.145, 0.22      # (drawn from the side: 10000 to the metre)
    def side(nm, flip):
        lab = f'<g transform="translate(965,300) scale({-1 if flip else 1},1)"><rect x="-190" y="-62" width="380" height="68" fill="#e9e9e6"/><text y="-8" text-anchor="middle" font-family="Archivo Black" font-size="54" textLength="350" fill="#1a1a1a">BRUSHLESS</text><text y="92" text-anchor="middle" font-family="Archivo Black" font-size="92" fill="#1a1a1a">18V</text></g><g transform="translate(395,395) scale({-1 if flip else 1},1)"><rect x="-62" y="-92" width="124" height="184" rx="18" fill="#f9c21c" stroke="#1a1a1a" stroke-width="14"/><path d="M-36 -52 H30 Q40 -30 30 -18 H10 V58 H-14 V-18 H-36Z" fill="#1a1a1a"/></g>'
        return svg(nm, W, H, f"""<rect width="{W}" height="{H}" fill="{yl}"/>
<path d="M690 60 H1400 V395 L1260 395 L1190 225 L760 205Z" fill="{bk}"/><path d="M230 60 H330 L300 760 H230Z" fill="{bk}"/><path d="M1290 380 H1400 V800 H1230Z" fill="{bk}"/>
<g fill="{bk}"><path d="M1010 470 L1210 440 L1200 490 L1000 520Z"/><path d="M985 555 L1190 525 L1180 575 L975 605Z"/><path d="M740 560 h150 l-14 60 h-140z"/></g>
<path d="M575 905 Q640 850 660 770 L760 690 L960 690 L1080 1010 L1130 1380 L1230 1520 L420 1520 L640 1400 L690 1220Z" fill="{bk}"/><path d="M930 770 Q1000 780 1045 960 L1098 1330 L1046 1330 Q1020 1050 930 770Z" fill="{yl}"/><path d="M1052 1372 L1104 1372 L1120 1450 L1060 1450Z" fill="{yl}"/>
<path d="M0 1500 H1400 V1640 H0Z" fill="{bk}"/><path d="M60 1475 L470 1440 L640 1490 L1400 1540 L1400 1562 L640 1545 L470 1530 L60 1560Z" fill="{yl}"/>{lab}""")
    A, B = side('drill_a', False), side('drill_b', True)
    hm = svg('drill_h', W, H, '<rect width="1400" height="2200" fill="#808080"/>' + ''.join(f'<path d="M{640 + i * 9} {930 + i * 40} L{870 + i * 9} {900 + i * 40}" stroke="#202020" stroke-width="13"/>' for i in range(11)) + '<g fill="#101010"><path d="M1010 470 L1210 440 L1200 490 L1000 520Z"/><path d="M985 555 L1190 525 L1180 575 L975 605Z"/><path d="M740 560 h150 l-14 60 h-140z"/></g><g fill="none" stroke="#303030" stroke-width="9"><path d="M690 60 L760 205 L1190 225 L1260 395 H1400"/><path d="M575 905 Q640 850 660 770 L760 690 L960 690 L1080 1010 L1130 1380"/><path d="M930 770 Q1000 780 1045 960 L1098 1330 L1046 1330 Q1020 1050 930 770Z"/></g>')
    def paint(n):
        x, y, z = n.xyz(); at = n.vec(n.map(x, U0, U1, 0, 1, False), n.map(z, 0, V1, 0, 1, False), 0); a, _ = n.img(A, at); b, _ = n.img(B, at); h, _ = n.img(hm, at); c = n.mix(a, b, n.math('GREATER_THAN', y, 0.0)); lum = n.xyz(c)[0]; return dict(col=c, gloss=n.map(lum, 0.05, 0.5, 0.25, 0.5), bump=n.bump(h, 0.0011, n.bump(n.noise(0.0009, 2), 0.00008)))
    shell = mat('shell', make=paint, texel=1.25)
    def body(P):
        c, s_ = math.cos(math.radians(12)), math.sin(math.radians(12))
        return S.join(0.007, S.box(P, (0.0985, 0, 0.1795), (0.0385, 0.0290, 0.0300), 0.019), S.rod(P, (0.0565, 0, 0.1785), (0.085, 0, 0.179), 0.0280), S.box(P, (0.0640, 0, 0.1450), (0.0185, 0.0145, 0.0150), 0.011), S.box(P, (0.0835, 0, 0.110), (0.0195, 0.0160, 0.048), 0.0145, (0, 11, 0)), S.box(P, (0.0735, 0, 0.0680), (0.0580, 0.0320, 0.0105), 0.008))
    sdf('body', body, (0.012, -0.036, 0.054), (0.141, 0.036, 0.213), shell, 150, tris=900)
    # gearbox, the numbered collar, the chuck and the bit: all turned about one line
    X = lambda o: place(o, (0, 0, 0.1785), (0, 90, 0)); ribs = lambda k, lo, hi, d, c, gl: (lambda n: (lambda q, u: dict(col=c, gloss=gl, bump=n.bump(n.mul(n.map(n.math('SINE', n.mul(u, TAU * k)), -0.4, 0.4, 0, 1), n.mul(n.map(q, lo, lo + 0.002), n.map(q, hi - 0.002, hi, 1, 0))), d)))(n.xyz()[0], n.xyz(n.uv())[0]))
    nums = svg('drill_n', 1600, 120, '<rect width="1600" height="120" fill="#3a3b3e"/>' + ''.join(f'<text transform="translate({40 + i * 100},60) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-family="Archivo Black" font-size="62" fill="#dcdcda">{t}</text>' for i, t in enumerate(list('5678') * 0 + ['1', '3', '5', '7', '9', '11', '13', '15'] * 2)))
    def coll(n):
        q = n.xyz()[0]; u = n.xyz(n.uv())[0]; c, _ = n.img(nums, n.vec(u, n.map(q, 0.0165, 0.0255, 1, 0, False), 0)); d = ribs(30, -0.003, 0.0155, 0.0012, '#3a3b3e', 0.35)(n); d['col'] = n.mix('#3a3b3e', c, n.mul(n.math('GREATER_THAN', q, 0.0168), n.math('LESS_THAN', q, 0.0252))); return d
    si = steel('silver', '#c2c4c7', 0.7, '#97999c', 0.01, texel=0.8)
    X(lathe('ring', [(0, -0.013), (0.0232, -0.013), (0.0246, -0.0115), (0.0246, -0.0048), (0.0238, -0.0036), (0, -0.0036)], si, 64, 24)); X(lathe('collar', [(0, -0.004), (0.0245, -0.004), (0.0262, -0.002), (0.0268, 0.015), (0.0258, 0.0162), (0.0262, 0.026), (0.0285, 0.0275), (0.0285, 0.033), (0.026, 0.0345), (0, 0.0345)], mat('collar', make=coll, texel=1.5), 96, 24))
    X(lathe('sleeve', [(0, -0.0425), (0.0190, -0.0425), (0.0207, -0.040), (0.0212, -0.030), (0.0205, -0.0285), (0.0212, -0.027), (0.0216, -0.0150), (0.0205, -0.0125), (0, -0.0125)], mat('sleeve', make=ribs(28, -0.0275, -0.014, 0.0007, '#232326', 0.45)), 96, 20))
    X(lathe('nose', [(0, -0.0535), (0.0075, -0.0535), (0.0110, -0.0525), (0.0165, -0.0470), (0.0186, -0.0430), (0.0186, -0.0415), (0, -0.0415)], steel('nose', '#aeb0b3', 0.75, '#8b8d90', 0.01), 64, 20))
    # the bit: two twisted flutes, dark in the grooves
    def bit(U, V):
        a = U * TAU; x = -0.1375 + V * 0.086; t = np.clip(V / 0.05, 0, 1); tw = np.where(V < 0.80, V, 0.80) * 0.086 / 0.024 * TAU; g = np.clip((np.cos(2 * (a - tw)) - 0.15) / 0.85, 0, 1) ** 0.7; r = 0.0046 * (0.12 + 0.88 * t) * (1 - 0.50 * g * np.clip((0.82 - V) / 0.06, 0, 1)); return x, np.cos(a) * r, 0.1785 + np.sin(a) * r
    def bitm(n): u, v, _ = n.xyz(n.uv()); g = n.map(n.math('COSINE', n.mul(n.math('SUBTRACT', n.mul(u, TAU), n.mul(v, 0.086 / 0.024 * TAU)), 2.0)), 0.0, 0.7, 0, 1); return dict(col=n.mix('#b9bbbe', '#4d4a46', n.mul(n.mul(g, n.map(v, 0.78, 0.84, 1, 0)), 0.9)), gloss=0.7)
    grid('bit', bit, 40, 160, mat('bit', metal=True, make=bitm, texel=1.3), lo=(8, 22), wrap=True)
    # trigger, battery with its label and catch, the belt hook
    blk = mat('black', make=lambda n: dict(col='#202022', gloss=0.35, bump=n.bump(n.noise(0.0012, 2), 0.0001))); box('trigger', (0.0165, 0.0170, 0.029), blk, (0.0465, 0, 0.1365), (0, 14, 0), r=0.005, seg=4, lo=1); onto(box('fwd', (0.012, 0.036, 0.007), blk, (0.0700, 0, 0.1495), r=0.002))
    bl = svg('drill_v', 1200, 620, '<rect width="1200" height="620" fill="#1d1d1f"/><rect x="455" y="120" width="690" height="200" fill="#ffd400"/><rect x="455" y="320" width="690" height="215" fill="#4d4d50"/><text x="800" y="500" text-anchor="middle" font-family="Archivo Black" font-size="190" fill="#fff">18V</text><g fill="#0c0c0d"><rect x="70" y="60" width="14" height="520"/><rect x="400" y="60" width="12" height="520"/></g>')
    def batt(n):
        x, y, z = n.xyz(); c, _ = n.img(bl, n.uv()); on = n.math('GREATER_THAN', n.math('ABSOLUTE', y), 0.0355); fr = n.mul(n.math('LESS_THAN', x, 0.0190), n.map(z, 0.034, 0.036, 1, 0)); rib = n.mul(n.map(n.math('SINE', n.mul(y, TAU / 0.0085)), -0.3, 0.3, 0, 1), fr); return dict(col=n.mix('#1f1f21', c, on), gloss=0.35, bump=n.bump(rib, 0.0022))
    box('battery', (0.120, 0.075, 0.058), mat('battery', make=batt, texel=1.4), (0.0735, 0, 0.029), r=0.006, seg=5, lo=2)
    ym = mat('yellow', '#f7b010', 0.45); box('catch', (0.026, 0.044, 0.015), ym, (0.0235, 0, 0.0610), (0, -24, 0), r=0.004, seg=4, lo=1); onto(box('dip', (0.012, 0.030, 0.004), mat('dip', '#c98605', 0.4), (0.0195, 0, 0.0668), (0, -24, 0), r=0.0015))
    slab('hook', [(-0.011, -0.019), (0.011, -0.019), (0.011, 0.019), (-0.011, 0.019)], 0.0018, si, (0.1175, -0.0405, 0.0575), bevel=0.0005, holes=[[(-0.0045, -0.006), (0.0045, -0.006), (0.0045, 0.012), (-0.0045, 0.012)]]); box('hooktop', (0.022, 0.012, 0.0018), si, (0.1175, -0.0355, 0.0762))


@thing('hairdryer', tex=256, tris=1600, ref='hairdryer', cage=0.0025, view=(0, 6), origin=(0, 0, 0))
def hairdryer():
    K = 0.000677; X = lambda p: (p - 220.5) * K; Z = lambda p: (373 - p) * K
    pink = mat('pink', make=lambda n: dict(col=n.ramp(n.noise(0.05, 2), [(0.3, '#d80c98'), (0.7, '#e2149f')]), gloss=0.88)); gr = mat('grey', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#45484a'), (0.7, '#54585a')]), gloss=0.32, bump=n.bump(n.noise(0.0009, 2), 0.00006))); dk = mat('dark', '#2b2d2f', 0.35)
    bx = [X(p) for p in (132, 140, 165, 200, 250, 300, 335, 352, 360)]; br = [q * K for q in (35, 37.5, 43.5, 49, 54, 56.5, 54, 49.5, 46)]; bz = [Z(p) for p in (104, 104, 104, 105, 106, 107, 107, 106, 106)]
    hz = [Z(p) for p in (345, 330, 300, 250, 190, 150)]; hx = [X(p) for p in (264, 262, 258, 260, 276, 282)]; hw = [q * K for q in (15, 19.5, 26, 28.5, 34, 37)]
    def body(P):
        x, y, z = P.T; R = np.interp(x, bx, br); d1 = (np.hypot(y, z - np.interp(x, bx, bz)) - R) * 0.97; d1 = np.maximum(d1, np.maximum(bx[0] - x, x - bx[-1])); w = np.interp(z, hz, hw); d2 = (np.hypot((x - np.interp(z, hz, hx)) / w, y / (w * 0.82)) - 1) * w * 0.88; d2 = np.maximum(d2, np.maximum(hz[0] - z, z - hz[-1])); return S.join(0.014, d1, d2)
    sdf('body', body, (X(128), -0.042, Z(350)), (X(364), 0.042, Z(44)), pink, 150, tris=700)
    ax = lambda o, x=0: place(o, (X(58), 0, Z(105)), (0, 90, 0)); q = lambda p: (p - 58) * K
    ax(lathe('nozzle', [(0, 0.030), (0.0112, 0.030), (0.0118, 0.0006), (0.0126, 0), (0.0136, 0.0008), (0.0138, 0.012), (0.0142, q(98)), (0.0165, q(108)), (0.0216, q(122)), (0.0250, q(134)), (0.0262, q(140)), (0.0258, q(143)), (0.020, q(143))], gr, 64, 24))
    # the back of it: ribbed all round, a mesh on the end
    def grille(n): x, y, z = n.xyz(); u, v, _ = n.xyz(n.uv()); a = n.map(n.math('SINE', n.mul(u, TAU * 40)), -0.2, 0.5, 0, 1); b = n.map(n.math('SINE', n.mul(x, TAU / 0.0042)), 0.2, 0.7, 0, 1); h = n.math('MAXIMUM', a, b); return dict(col=n.mix('#7d0a5a', '#cf1494', h), gloss=0.5, bump=n.bump(h, 0.0012))
    ax(lathe('grille', [(0.020, q(352)), (0.0338, q(354)), (0.0336, q(360)), (0.0325, q(369)), (0.0295, q(376)), (0.0235, q(380.5)), (0.012, q(382.7)), (0, q(383))], mat('grille', make=grille), 96, 24))
    # its switches, down the front of the handle; the cord's grip, its loop, and a stub of cord
    p = slab('panel', [(-0.0055, -0.031), (0.0055, -0.031), (0.0075, -0.027), (0.0075, 0.027), (0.0055, 0.031), (-0.0055, 0.031), (-0.0075, 0.027), (-0.0075, -0.027)], 0.005, gr, bevel=0.001); place(p, (0, 0, 0), (0, 0, -90)); place(p, (X(236.5), 0, Z(226)), (0, 13, 0)); bead('b0', 0.0052, dk, (X(241), 0, Z(182)), 10, 6, scale=(0.75, 1, 1)); box('b1', (0.006, 0.0095, 0.022), dk, (X(231.5), 0, Z(234)), (0, 11, 0), r=0.0022, seg=4, lo=1); onto(box('b2', (0.004, 0.0105, 0.0012), gr, (X(228), 0, Z(234)), (0, 11, 0)))
    w = mat('mark', '#f4b7df', 0.4)
    for i, py in enumerate((237, 249, 258, 267)): onto(cyl('m%d' % i, 0.0011, 0.0011, 0.0012, w, (X(247.5), -0.0098 - i * 0.0004, Z(py)), (90, 0, -46), 16))
    ribs = [(0, 0.0065), (0.0066, 0.0065), (0.0072, 0.0075)] + [(0.0074 + i * 0.00048 - 0.0011 * (i % 2), 0.0085 + i * 0.0019) for i in range(11)] + [(0.0130, 0.0300), (0.0128, 0.0315), (0, 0.0315)]; o = lathe('guard', ribs, gr, 40, None, 50); l = lathe('guard_l', [(0, 0.0065), (0.0070, 0.0067), (0.0122, 0.0285), (0.0130, 0.0300), (0.0125, 0.0318), (0, 0.0318)], gr, 14, None); LOW.pop('guard_l'); LOW['guard'] = l; warp(o, lambda P: P + np.c_[X(262) + (P[:, 2] - 0.03) * 0.06, 0 * P[:, 1], 0 * P[:, 2]])
    tube('loop', [(X(278), 0, 0.0265), (X(288), 0, 0.0200), (X(296), 0, 0.0085), (X(291), 0, 0.0050), (X(280), 0, 0.0070), (X(272), 0, 0.0105)], [0.0030, 0.0028, 0.0026, 0.0026, 0.0026, 0.0030], gr, 12, 6, 6, 2); cyl('cord', 0.0034, 0.0034, 0.010, dk, (X(260.5), 0, 0), (0, 0, 0), 24, 8, 0.0006)


# ---- screws and nails: each one threaded on the detailed model, six-sided on the light one
def screw(nm, L, m, at, way, r=0.0019, head=0.0040, kind='csk', dark=None, spin=0.0, seg=6):
    """standing on its point before it's turned: its head's at the far end along `way`; `at` is its middle. kind: 'csk' (a flat top with a cross), 'pan' (a domed one), 'nail' (smooth, a flat disc)"""
    t = 0.0045 if kind != 'nail' else 0.005; hh = {'csk': 0.0030, 'pan': 0.0022, 'nail': 0.0009}[kind]
    if kind == 'nail': hi = [(0, 0), (r * 0.55, t * 0.5), (r, t), (r, L - hh), (head * 0.95, L - hh), (head, L - hh * 0.6), (head * 0.95, L), (0, L)]
    else:
        n = int(L * 0.68 / 0.0014); hi = [(0, 0)]
        for i in range(n): z = 0.0008 + i * 0.0014; k = min(1, (z + 0.0008) / t); hi += [(r * 0.62 * k, z), (r * 1.12 * k, z + 0.0006)]
        hi += [(r * 0.85, L * 0.70), (r * 0.88, L - hh)] + ([(head, L - 0.0005), (head, L), (0, L)] if kind == 'csk' else [(head, L - hh), (head, L - hh * 0.6), (head * 0.75, L - hh * 0.15), (head * 0.4, L), (0, L)])
    o = lathe(nm, hi, m, 16, None, 50); l = lathe(nm + '_l', [(0, 0), (r * 0.95, t), (r * 0.95, L - hh * 1.05)] + ([(head, L - 0.0006), (head, L), (0, L)] if kind != 'pan' else [(head, L - hh), (head * 0.8, L - 0.0004), (0, L)]), m, seg, None, 40); LOW.pop(nm + '_l'); LOW[nm] = l; P = [o]
    if kind != 'nail':
        for k in (0, 90): P.append(onto(box(nm + 'x%d' % k, (head * 1.25, head * 0.30, 0.0008), dark or mat('recess', '#17171a', 0.2), (0, 0, L - 0.0002), (0, 0, k))))
    w = Vector(way).normalized(); q = upto(w, spin); base = Vector(at) - w * L / 2
    for p in P: place(p, base, q)
    return o
def heap(R, z0, z1, n, metals, seed, Lr=(0.026, 0.044), kinds=('csk', 'csk', 'pan', 'nail'), heads=6):
    """n screws and nails lying against the inside of a glass R across, and some with just their heads to you"""
    g = random.Random(seed); golden = 2.39996
    for i in range(n):
        L = g.uniform(*Lr); a = i * golden + g.uniform(-0.25, 0.25); t = math.radians(g.choice((-1, 1)) * g.uniform(12, 72)); h = L / 2 * math.cos(t); v = L / 2 * abs(math.sin(t)); z = min(max(z0 + (z1 - z0) * ((i * 0.618) % 1), z0 + v), z1 - v * 0.6); k = g.choice(kinds); hd = 0.0040 if k != 'nail' else 0.0034; d = math.sqrt(max(1e-6, (R - 0.0010) ** 2 - h * h)) - hd * 0.75 - (i % 3) * 0.0009
        T = Vector((-math.sin(a), math.cos(a), 0)); w = T * math.cos(t) + Vector((0, 0, 1)) * math.sin(t); screw('s%d' % i, L, metals[i % len(metals)], Vector((math.cos(a) * d, math.sin(a) * d, z)), w * g.choice((-1, 1)), r=0.0019 if k != 'nail' else 0.0017, head=hd, kind=k, spin=g.uniform(0, 3))
    for i in range(heads): a = i * TAU / heads + 0.45; z = z0 + 0.007 + (z1 - z0 - 0.014) * ((i * 0.618 + 0.3) % 1); w = Vector((math.cos(a), math.sin(a), g.uniform(-0.25, 0.25))).normalized(); screw('h%d' % i, 0.010, metals[(i * 2 + 1) % len(metals)], Vector((math.cos(a) * (R - 0.0058), math.sin(a) * (R - 0.0058), z)), w, head=0.0045, kind='csk', spin=g.uniform(0, 3), seg=7)
def jumble(nm, cols, seed, H=560, extra=()):
    """the ones behind: a crisp picture of lots more of them pressed against the glass (1600 px all the way round: 8 to the mm), and raised a bit. extra: plugs and clips amongst them [(colour, how many)]"""
    g = random.Random(seed); sh = lambda c, k: '#' + ''.join(f'{min(255, max(0, int(int(c[a:a + 2], 16) * k))):02x}' for a in (1, 3, 5)); o = '<defs>' + ''.join(f'<linearGradient id="g{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sh(c, 0.62)}"/><stop offset=".28" stop-color="{sh(c, 1.32)}"/><stop offset=".45" stop-color="{sh(c, 1.12)}"/><stop offset=".8" stop-color="{sh(c, 0.72)}"/><stop offset="1" stop-color="{sh(c, 0.42)}"/></linearGradient>' for i, c in enumerate(cols)) + f'</defs><rect width="1600" height="{H}" fill="#6d6f73"/>'
    def one(i, x, y, a, L):
        q = g.randrange(len(cols)); c = cols[q]; kind = g.choice(('screw', 'screw', 'nail', 'face')); w = 13; b = f'<rect x="{-L / 2 - 4:.0f}" y="{-w - 5}" width="{L + 12:.0f}" height="{2 * w + 12}" rx="8" fill="#0b0b0d" opacity=".55"/><path d="M{-L / 2:.0f} 0L{-L / 2 + 26:.0f} {-w}H{L / 2:.0f}V{w}H{-L / 2 + 26:.0f}Z" fill="url(#g{q})"/>'
        if kind != 'nail': b += ''.join(f'<path d="M{t} {-w - 2}l9 {2 * w + 4}" stroke="{sh(c, 0.36)}" stroke-width="5"/><path d="M{t + 5} {-w - 2}l9 {2 * w + 4}" stroke="{sh(c, 1.4)}" stroke-width="3"/>' for t in range(int(-L / 2 + 14), int(L * 0.18), 14))
        if kind == 'face': b += f'<circle cx="{L / 2:.0f}" cy="0" r="37" fill="#0b0b0d" opacity=".6"/><circle cx="{L / 2:.0f}" cy="0" r="32" fill="{sh(c, 1.1)}"/><circle cx="{L / 2 - 4:.0f}" cy="-5" r="24" fill="{sh(c, 1.3)}" opacity=".6"/><path d="M{L / 2 - 17:.0f} 0h34M{L / 2:.0f} -17v34" stroke="#17171a" stroke-width="9" stroke-linecap="round"/>'
        elif kind == 'nail': b += f'<rect x="{L / 2 - 3:.0f}" y="-26" width="9" height="52" rx="3" fill="url(#g{q})"/>'
        else: b += f'<path d="M{L / 2 - 22:.0f} {-w}L{L / 2:.0f} -31h6v62h-6L{L / 2 - 22:.0f} {w}Z" fill="url(#g{q})"/>'
        return b
    put = lambda b, x, y, a: ''.join(f'<g transform="translate({x + d:.0f},{y:.0f}) rotate({a:.0f})">{b}</g>' for d in (-1600, 0, 1600) if -240 < x + d < 1840)
    for lay, (k, dark) in enumerate(((60, 0.24), (60, 0.12), (62, 0))):
        for i in range(k): x, y, a, L = (i * 0.618034 % 1) * 1600 + g.uniform(-40, 40), g.uniform(-10, H + 10), g.choice((0, 180)) + g.uniform(-75, 75), g.uniform(190, 320); o += put(one(i, x, y, a, L), x, y, a)
        if dark: o += f'<rect width="1600" height="{H}" fill="#0c0c0e" opacity="{dark}"/>'
    for c, k in extra:
        for i in range(k): x, y, a = (i * 0.618034 % 1 * 1600 + 230) % 1600, g.uniform(70, H - 70), g.uniform(0, 180); o += put(f'<rect x="-66" y="-25" width="132" height="50" rx="12" fill="#0b0b0d" opacity=".5"/><rect x="-62" y="-21" width="124" height="42" rx="9" fill="{c}"/><rect x="-62" y="-14" width="124" height="9" fill="{sh(c, 1.5)}" opacity=".7"/>' + ''.join(f'<rect x="{-44 + t * 19}" y="-21" width="6" height="42" fill="{sh(c, 0.55)}" opacity=".6"/>' for t in range(5)), x, y, a)
    im = svg(nm, 1600, H, o)
    def mk(n): c, _ = n.img(im, ext='REPEAT'); r, gg, b = n.xyz(c); return dict(col=c, gloss=0.6, bump=n.bump(n.map(gg, 0.02, 0.5, 0, 1), 0.0011))
    return mat(nm, make=mk, texel=1.5)


@thing('jar-screws', tex=512, tris=1500, ref='jar-nails', cage=0.0007, view=(12, 10))
def jar_screws():
    gl = mat('glass', gloss=1.1, glass=('#fbfefe', 0.05)); zn, dk, br = steel('zinc', '#dfe3e6', 0.65, '#b3b7bb', 0.006), steel('iron', '#a9aaad', 0.6, '#7d7d80', 0.006), steel('bronze', '#a8765a', 0.6, '#75503c', 0.006)
    lathe('jar', [(0, 0.0012), (0.026, 0.0002), (0.0320, 0.0012), (0.0355, 0.0055), (0.0366, 0.012), (0.0366, 0.060), (0.0360, 0.068), (0.0340, 0.0745), (0.0325, 0.0785)], gl, 64, 24)
    lathe('core', [(0, 0.003), (0.026, 0.003), (0.0305, 0.006), (0.0318, 0.012), (0.0318, 0.060), (0.0290, 0.068), (0.020, 0.071), (0, 0.072)], jumble('jum_a', ['#c3c8cc', '#a5aaaf', '#8b8d91', '#94694e', '#d3d7da'], 4, extra=(('#efefec', 5),)), 64, 20)
    heap(0.0362, 0.004, 0.071, 15, [zn, zn, dk, br, zn, dk], 11, (0.024, 0.036), heads=8)
    # white cable clips in amongst them
    w = mat('clip', '#eeeeea', 0.35)
    for i, (a, z, s) in enumerate(((-88, 0.056, 20), (-104, 0.034, 80), (-86, 0.017, -30), (-40, 0.040, 60), (70, 0.045, 10), (150, 0.030, 45))): d = 0.0325; torus('clip%d' % i, 0.0036, 0.0017, w, (0, 0, 0), (0, 0, 0), 32, 10, (7, 4), 250); place(bpy.data.objects['clip%d' % i], (0, 0, 0), (90, s, 0)); place(bpy.data.objects['clip%d' % i], (math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, z), (0, 0, a + 90))
    # the orange lid: ribbed round its side, rings and a slot on its top
    def lid(n):
        x, y, z = n.xyz(); u, v, _ = n.xyz(n.uv()); rr = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); rib = n.mul(n.map(n.math('SINE', n.mul(u, TAU * 48)), -0.6, 0.6, 0, 1), n.mul(n.map(z, 0.0795, 0.0805), n.map(z, 0.0935, 0.0945, 1, 0))); top = n.math('GREATER_THAN', z, 0.0985); ring = n.mul(n.mul(n.map(n.math('SINE', n.mul(rr, TAU / 0.0042)), 0.55, 0.9, 0, 1), n.map(rr, 0.027, 0.029, 1, 0)), top); slot = n.mul(n.mul(n.map(n.math('ABSOLUTE', x), 0.0008, 0.0014, 1, 0), n.map(n.math('ABSOLUTE', y), 0.0085, 0.0095, 1, 0)), top); return dict(col=n.mix('#f7990f', '#8a4a04', n.mul(slot, 0.9)), gloss=0.42, bump=n.bump(n.add(n.add(n.mul(rib, 0.7), n.mul(ring, 0.4)), n.mul(slot, -1)), 0.0009))
    lathe('lid', [(0.0325, 0.0785), (0.0352, 0.0785), (0.0356, 0.0795), (0.0353, 0.0955), (0.0340, 0.0985), (0.0315, 0.0996), (0.0300, 0.0990), (0, 0.0990)], mat('lid', make=lid), 144, 28)


@thing('jar-nails', tex=512, tris=1500, ref='jar-screws', cage=0.0007, view=(12, 10))
def jar_nails():
    gl = mat('glass', gloss=1.1, glass=('#fbfefe', 0.05)); zn, st, br, dk = steel('zinc', '#e0e7ed', 0.7, '#b4bcc3', 0.006), steel('nail', '#c3c6ca', 0.65, '#94979b', 0.006), steel('brass', '#dcab66', 0.6, '#a98048', 0.006), steel('iron', '#a0a1a5', 0.55, '#77787b', 0.006)
    # an open jar: its screw neck, its rolled rim
    lathe('jar', [(0, 0.0014), (0.027, 0.0002), (0.0325, 0.0010), (0.0352, 0.0045), (0.0360, 0.011), (0.0360, 0.068), (0.0350, 0.0755), (0.0318, 0.0815), (0.0305, 0.0835), (0.0318, 0.0868), (0.0305, 0.0885), (0.0305, 0.0945), (0.0314, 0.0972), (0.0305, 0.1), (0.0290, 0.0985), (0.0288, 0.084)], gl, 64, 24)
    lathe('core', [(0, 0.003), (0.026, 0.003), (0.0300, 0.006), (0.0312, 0.012), (0.0312, 0.067), (0.0285, 0.076), (0.020, 0.0795), (0, 0.080)], jumble('jum_b', ['#c9d1d8', '#a3a6aa', '#c79a58', '#b0874c', '#8f9195', '#dbe1e6'], 7, extra=(('#1f6ac0', 4),)), 64, 20)
    heap(0.0356, 0.004, 0.076, 15, [st, zn, br, st, zn, st, br], 23, (0.026, 0.040), ('csk', 'nail', 'pan', 'nail'), heads=8)
    for i, (x, y, L, tx, ty) in enumerate(((-0.020, 0.004, 0.046, -0.10, 0.1), (-0.009, -0.010, 0.046, -0.12, 0.0), (0.002, 0.006, 0.050, 0.03, 0.1), (0.018, -0.006, 0.044, 0.18, 0.05))): w = Vector((tx, ty, 1)).normalized(); screw('up%d' % i, L, st, (x, y, 0.080 + i % 2 * 0.002), -w, r=0.0019, head=0.0035, kind='nail')
    # a blue plastic hook
    bl = mat('blue', '#1c62b4', 0.45); tube('hook', [(-0.004, -0.0315, 0.063), (0.004, -0.0318, 0.068), (0.012, -0.0298, 0.0715), (0.0165, -0.0275, 0.066), (0.0185, -0.0265, 0.057)], 0.0021, bl, 12, 5, 6, 1)


# ------------------------------------------------------------------ sewing things
@thing('pin-cushion', tex=256, tris=1300, ref='pin-cushion', cage=0.0016, view=(0, 14))
def pincushion():
    def cloth(n):
        u, v, _ = n.xyz(n.uv()); up = n.map(n.math('SINE', n.mul(u, TAU * 150)), -1, 1, 0, 1); r = n.map(n.math('SINE', n.mul(v, TAU * 60)), -0.8, 0.8, 0, 1); h = n.add(n.mul(r, 0.75), n.mul(up, 0.25)); return dict(col=n.mix(n.ramp(n.noise(0.02, 4), [(0.3, '#c00c12'), (0.7, '#d9161b')]), '#8d070c', n.mul(n.math('SUBTRACT', 1.0, h), 0.35)), gloss=0.14, bump=n.bump(n.add(h, n.mul(n.noise(0.004, 3), 0.5)), 0.00035))
    c = mat('cloth', make=cloth); g = mat('cord', make=lambda n: dict(col=n.ramp(n.noise(0.001, 2), [(0.3, '#182c20'), (0.7, '#2d4a38')]), gloss=0.2, bump=n.bump(n.noise(0.0008, 2), 0.0003)))
    pr = np.array([(0.0, 0.0), (0.040, 0.0), (0.0436, 0.0014), (0.0444, 0.0055), (0.0436, 0.0100), (0.0416, 0.0124), (0.0432, 0.0150), (0.0450, 0.0215), (0.0450, 0.0290), (0.0428, 0.0370), (0.0376, 0.0445), (0.0290, 0.0503), (0.0180, 0.0532), (0.0070, 0.0536), (0.0, 0.0526)]); s = np.linspace(0, 1, len(pr))
    lobe = lambda a, z: np.interp(z, [0, 0.012, 0.028, 0.050, 0.054], [0.0002, 0.0005, 0.0013, 0.0010, 0.0002]) * (np.abs(np.cos(a * 4)) ** 0.55 - 0.75) * 2
    def at(U, V): a = U * TAU; r = np.interp(V, s, pr[:, 0]); z = np.interp(V, s, pr[:, 1]); r = r + lobe(a, z) * np.clip(r / 0.02, 0, 1); return np.sin(a) * r, -np.cos(a) * r, z
    grid('cushion', at, 220, 84, c, lo=(24, 14), wrap=True)
    # the green cord round it, and up over the top
    pt = lambda u, v, o: (lambda x, y, z: (x * (1 + o / 0.043), y * (1 + o / 0.043), z + (o if v > 0.8 else 0)))(*[float(q) for q in at(np.array(u), np.array(v))])
    onto(tube('ring', [pt(i / 48, 0.357, 0.0004) for i in range(48)], 0.0011, g, 10, 5, 2, 1, True), tube('over', [pt(0.004 + 0.012 * math.sin(i * 0.25), 0.36 + i * 0.045, 0.0002) for i in range(15)], 0.0010, g, 10, 5, 4, 1), tube('over2', [pt(0.5, 0.36 + i * 0.045, 0.0002) for i in range(15)], 0.0010, g, 10, 5, 4, 1))
    st = steel('pin', '#c9ccd0', 0.8, '#a5a8ac', 0.01, texel=0.5); C = dict(r='#cf1a20', b='#1784d8', y='#f7c40a', w='#f1f1ee'); X = lambda p: (p - 174) * 0.000464
    for i, (bx, hx, hy, y, k) in enumerate(((116, 86, 121, -0.012, 'r'), (133, 105, 91, 0.004, 'b'), (149, 130, 73, 0.006, 'r'), (166, 160, 88, -0.018, 'y'), (183, 188, 70, 0.012, 'b'), (201, 216, 81, 0.006, 'y'), (221, 247, 90, -0.004, 'w'), (231, 263, 114, -0.014, 'b'))):
        e = (X(hx), y - 0.001, 0.054 + (132 - hy) * 0.000464); r = math.hypot(X(bx), y); zb = float(np.interp(-r, -pr[8:, 0], pr[8:, 1])) - 0.003; tube('pin%d' % i, [(X(bx), y, zb), e], 0.0006, st, 8, 3, 1, 1); bead('head%d' % i, 0.0034, mat('hd' + k, C[k], 0.85), e, 8, 6)


@thing('cotton-reel', tex=256, tris=700, ref='cotton-reel', cage=0.0008, view=(20, 24))
def reel():
    def thread(n):
        u, v, _ = n.xyz(n.uv()); x, y, z = n.xyz(); rr = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); side = n.map(rr, 0.0140, 0.0146, 0, 1); w = n.mul(n.noise(0.03, 2), 1.5)
        a = n.map(n.math('SINE', n.mul(n.add(n.add(n.mul(z, 1 / 0.00062), n.mul(u, 3.0)), w), TAU)), -1, 1, 0, 1); b = n.map(n.math('SINE', n.mul(n.add(n.mul(z, 1 / 0.00074), n.mul(u, -5.0)), TAU)), -1, 1, 0, 1); pick = n.map(n.noise(0.012, 2, at=n.scale(n.obj(), (0.5, 0.5, 1.6))), 0.42, 0.58, 0, 1); h = n.xyz(n.mix(n.vec(a, a, a), n.vec(b, b, b), pick))[0]; cr = n.map(n.math('ABSOLUTE', n.math('SINE', n.mul(n.add(n.mul(z, 1 / 0.0105), n.mul(u, 1.0)), math.pi))), 0.0, 0.10, 1, 0)
        e = n.map(n.math('SINE', n.mul(rr, TAU / 0.0007)), -1, 1, 0, 1); h = n.xyz(n.mix(n.vec(e, e, e), n.vec(h, h, h), side))[0]; f = n.noise(0.0007, 3); c = n.mix(n.ramp(n.add(n.mul(h, 0.7), n.mul(f, 0.3)), [(0.15, '#077b8c'), (0.5, '#0fa0b3'), (0.85, '#2fbccb')]), '#067283', n.mul(n.mul(cr, side), 0.55)); return dict(col=c, gloss=0.16, bump=n.bump(n.add(h, n.mul(f, 0.5)), 0.00026))
    t = mat('thread', make=thread, texel=1.15); w = mat('core', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#e6e6e0'), (0.7, '#f3f3ee')]), gloss=0.35))
    lathe('body', [(0.0080, 0.0046), (0.0120, 0.0040), (0.0138, 0.0046), (0.0148, 0.0064), (0.0151, 0.0100), (0.0151, 0.0450), (0.0148, 0.0486), (0.0138, 0.0504), (0.0120, 0.0510), (0.0080, 0.0504)], t, 128, 24)
    lathe('core', [(0.0054, 0.028), (0.0054, 0.0006), (0.0058, 0), (0.0076, 0), (0.0080, 0.0006), (0.0080, 0.0060), (0.0080, 0.0490), (0.0080, 0.0544), (0.0076, 0.055), (0.0058, 0.055), (0.0054, 0.0544), (0.0054, 0.028)], w, 64, 16)


@thing('scissors', tex=384, tris=1300, ref='scissors', cage=0.0015, view=(0, 72))
def scissors():
    k = 0.00045; X = lambda p: (p - 270) * k; Y = lambda p: (189 - p) * k
    def blade(c, c2, sp):
        def mk(n): q = n.noise(0.0022, 3, at=n.scale(n.obj(), (0.05, 1, 1))); s = n.map(n.noise(0.0016, 2), 0.66, 0.74, 0, 1); s2 = n.map(n.noise(0.012, 3), 0.5, 0.62, 0, 1); return dict(col=n.mix(n.mix(c, c2, n.map(q, 0.35, 0.65, 0, 0.6)), '#4a4640', n.mul(n.mul(s, s2), sp)), gloss=n.map(q, 0.3, 0.7, 0.75, 0.6), bump=n.bump(q, 0.00005))
        return mk
    A = mat('blade_a', metal=True, make=blade('#c2c4c6', '#a7a9ab', 0.7), texel=1.2); Bm = mat('blade_b', metal=True, make=blade('#94969a', '#7c7e81', 0.9), texel=1.2); hm = steel('handle', '#b2b4b6', 0.5, '#8f9193', 0.012, 0.0006, 0.00008)
    flat = lambda o, z: place(o, (0, 0, z), (-90, 0, 0)); sh = lambda L: [(X(a), Y(b)) for a, b in L]
    a = slab('blade_a', sh([(37, 213), (60, 206), (100, 199), (150, 193), (205, 186), (252, 177), (290, 178), (330, 178), (338, 190), (318, 212), (296, 218), (210, 221), (130, 222), (80, 220)]), 0.0028, A, bevel=0.0009); flat(a, 0.0068)
    b = slab('blade_b', sh([(38, 155), (47, 144), (57, 138), (112, 140), (182, 152), (252, 170), (300, 186), (330, 205), (335, 222), (300, 214), (255, 200), (190, 190), (120, 176), (62, 162)]), 0.0026, Bm, bevel=0.0008); flat(b, 0.0041)
    # the handles: a small ring and a long one, each with its little spur
    circ = [(X(444 + 36 * math.cos(i / 20 * TAU)), Y(115 + 36 * math.sin(i / 20 * TAU)), 0.0055) for i in range(21)]; ov = curve([(X(p), Y(q), 0.0052) for p, q in ((374, 226), (388, 208), (415, 202), (450, 208), (480, 222), (495, 243), (491, 263), (474, 274), (445, 272), (405, 262), (383, 247), (374, 226))], 3)
    up = lambda P: S.join(0.0025, S.path(P, circ, 0.0034), S.path(P, [(X(q), Y(w), z) for q, w, z in ((312, 190, 0.0066), (332, 178, 0.0062), (356, 160, 0.0057), (382, 147, 0.0055), (410, 138, 0.0055))], [0.0050, 0.0052, 0.0044, 0.0036, 0.0036]), S.path(P, [(X(424), Y(146), 0.0055), (X(446), Y(163), 0.0055), (X(466), Y(143), 0.0055)], [0.0024, 0.0020, 0.0024]))
    dn = lambda P: S.join(0.0025, S.path(P, ov, 0.0035), S.path(P, [(X(q), Y(w), z) for q, w, z in ((312, 208, 0.0044), (336, 212, 0.0048), (360, 212, 0.0052), (380, 214, 0.0052))], [0.0040, 0.0050, 0.0044, 0.0038]), S.path(P, [(X(440), Y(272), 0.0052), (X(463), Y(293), 0.0052), (X(484), Y(272), 0.0052)], [0.0026, 0.0021, 0.0026]))
    sdf('up', up, (X(300), Y(200), -0.0010), (X(486), Y(68), 0.0130), hm, 150, tris=420); sdf('dn', dn, (X(300), Y(305), -0.0010), (X(508), Y(190), 0.0120), hm, 160, tris=430)
    cyl('pivot', 0.0056, 0.0050, 0.0019, steel('pivot', '#d2d3d4', 0.75, '#b0b1b2', 0.01), (X(275), Y(196), 0.0080), (0, 0, 0), 48, 14, 0.0006); onto(box('slot', (0.0098, 0.0014, 0.0010), mat('slot', '#1d1c1b', 0.2), (X(275), Y(196), 0.0097), (0, 0, 12)))


@thing('tape', tex=384, tris=900, ref='tape', cage=0.0012, view=(-14, 34))
def tape():
    bl = lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#2138cf'), (0.7, '#2c45dc')]), gloss=0.7)
    def rim(n): d = bl(n); x, y, z = n.xyz(); u, _, _ = n.xyz(n.uv()); d['bump'] = n.bump(n.mul(n.map(n.math('SINE', n.mul(u, TAU * 90)), -0.4, 0.4, 0, 1), n.mul(n.map(z, 0.0035, 0.0040), n.map(z, 0.0110, 0.0115, 1, 0))), 0.0007); return d
    b = mat('blue', make=bl); R = 0.030
    lathe('case', [(0, 0), (R - 0.0022, 0), (R - 0.0006, 0.0008), (R, 0.0026), (R - 0.0005, 0.0034), (R - 0.0005, 0.0116), (R, 0.0124), (R - 0.0006, 0.0142), (R - 0.0022, 0.0150), (R - 0.0040, 0.0148), (R - 0.0050, 0.0144), (0.0056, 0.0142), (0, 0.0142)], mat('case', make=rim), 160, 32)
    lathe('button', [(0, 0.0138), (0.0050, 0.0138), (0.0050, 0.0148), (0.0044, 0.0154), (0, 0.0156)], mat('white', '#eeeee9', 0.45), 48, 16)
    # the tape: out of its side on edge, turning over to lie flat; red centimetres from 0 at its end
    o = '<rect width="2144" height="168" fill="#f6efe8"/><g transform="translate(2144,0) scale(-1,1)">'
    for i in range(0, 126): x = 100 + i * 16; h = 92 if i % 10 == 0 else 66 if i % 5 == 0 else 46; o += f'<rect x="{x - 2.4}" y="4" width="{6 if i % 10 == 0 else 4.6}" height="{h}" fill="#d8242c"/>'
    for i in range(13): o += f'<text x="{108 + i * 160}" y="158" font-family="Liberation Sans" font-weight="700" font-size="86" fill="#d8242c">{i}</text>'
    im = svg('tape_t', 2144, 168, o + '</g>'); tm = mat('tape', make=lambda n: dict(col=n.img(im)[0], gloss=0.4), texel=2)
    P = [(0.004, -0.0290, 0.0075), (-0.010, -0.0302, 0.0074), (-0.024, -0.0309, 0.0064), (-0.038, -0.0312, 0.0036), (-0.052, -0.0313, 0.0012), (-0.070, -0.0316, 0.0006), (-0.100, -0.0328, 0.0006), (-0.128, -0.0350, 0.0010)]; U = [(0, 0, 1), (0, 0.05, 1), (0, 0.45, 0.9), (0, 0.9, 0.5), (0, 1, 0.12), (0, 1, 0), (0.03, 1, 0), (0.06, 1, 0)]; ribbon('tape', P, 0.0105, tm, U, 8, 3, 0.0005)
    t = slab('tab', [(-0.0075, -0.0060), (0.0060, -0.0070), (0.0075, -0.0060), (0.0075, 0.0060), (0.0060, 0.0070), (-0.0075, 0.0060)], 0.0026, b, bevel=0.0006, holes=[[(0.0026, -0.0054), (0.0055, -0.0054), (0.0055, 0.0054), (0.0026, 0.0054)]]); place(t, (0, 0, 0), (-90, 0, 0)); L = [t]
    for i in range(3): L.append(onto(box('rib%d' % i, (0.0012, 0.0115, 0.0012), b, (-0.0056 + i * 0.0028, 0, 0.0014), r=0.0004)))
    for q in L: place(q, (-0.1315, -0.0353, 0.0014), (0, 0, 4))


# ------------------------------------------------------------------ the garden gnome
def turned(P, prof, sx=1.0, sy=1.0, k=0.9):
    """a pot-shaped piece for sdf(): prof = [(z, radius) ...] from the bottom up"""
    z = [p[0] for p in prof]; r = [p[1] for p in prof]; return np.maximum((np.hypot(P[:, 0] / sx, P[:, 1] / sy) - np.interp(P[:, 2], z, r)) * k * min(sx, sy), np.maximum(z[0] - P[:, 2], P[:, 2] - z[-1]))
@thing('gnome', tex=256, tris=2500, ref='gnome', cage=0.005, view=(28, 8))
def gnome():
    def stone(n):
        x, y, z = n.xyz(); big = n.noise(0.05, 5, 0.65); f = n.noise(0.006, 5, 0.7); sp = n.noise(0.0017, 3); hat = n.map(z, 0.25, 0.29); comb = n.noise(0.0042, 3, 0.6, at=n.scale(n.obj(), (1, 1, 0.09)), distort=0.6); hatch = n.map(comb, 0.38, 0.6, 0, 1)
        c = n.ramp(n.add(n.mul(big, 0.6), n.mul(f, 0.4)), [(0.3, '#96927f'), (0.48, '#b7b29e'), (0.7, '#cfcab6')]); c = n.mix(c, '#8b8a6e', n.map(n.noise(0.03, 4, at=n.scale(n.obj(), (1, 1, 0.6))), 0.56, 0.72, 0, 0.35)); c = n.mix(c, '#827d6e', n.mul(n.mul(n.math('SUBTRACT', 1.0, hatch), hat), 0.4)); c = n.mix(c, '#6b685b', n.map(sp, 0.60, 0.72, 0, 0.4))
        return dict(col=c, gloss=0.08, bump=n.bump(n.add(n.add(n.mul(f, 0.5), n.mul(sp, 0.25)), n.mul(n.mul(hatch, hat), 0.7)), 0.0019))
    m = mat('stone', make=stone)
    def fn(P):
        A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod; th = np.arctan2(P[:, 0], -P[:, 1]); at = np.abs(th)
        shoes = J(0.010, E(A, (0.0385, -0.040, 0.0285), (0.0325, 0.036, 0.0300)), E(A, (0.0350, 0.012, 0.0240), (0.0290, 0.036, 0.0265))); shoes = np.maximum(shoes, -P[:, 2]); shoes = S.cut(0.004, shoes, E(A, (0.041, -0.049, 0.0605), (0.0175, 0.0085, 0.0085), (18, 0, 0)))
        legs = E(A, (0.0320, 0.002, 0.070), (0.0315, 0.034, 0.040))
        coat = J(0.006, turned(P, [(0.0765, 0.0675), (0.080, 0.0700), (0.0855, 0.0690), (0.098, 0.0635), (0.106, 0.0605), (0.125, 0.0640), (0.150, 0.0630), (0.180, 0.0560), (0.205, 0.0480), (0.225, 0.036)], 1, 0.88), 9 + P[:, 0] * 0)
        belt = turned(P, [(0.1000, 0.0665), (0.1020, 0.0680), (0.1110, 0.0690), (0.1130, 0.0675)], 1, 0.88); q = P - (0.0, -0.0605, 0.1065); buckle = np.maximum(S.box(q, (0, 0, 0), (0.0140, 0.0045, 0.0105), 0.002), -S.box(q, (0, -0.0045, 0), (0.0090, 0.0040, 0.0056), 0.001))
        slit = S.box(P, (0.0, -0.062, 0.088), (0.0012, 0.012, 0.012), 0.0004); body = S.cut(0.002, coat, slit)
        # beard: a big soft lump, with its locks laid over it
        locks = [E(P, (0, -0.030, 0.172), (0.0540, 0.0360, 0.038))]
        for i in range(13):
            a = (i - 6) / 6; w = 0.0040 * math.sin(i * 2.4); e = 0.113 + 0.030 * abs(a) ** 1.6 + 0.007 * math.sin(i * 1.9 + 1); locks.append(S.path(P, [(a * 0.0430, -0.0655 + 0.026 * a * a, 0.1950), (a * 0.0590 + w * 0.3, -0.0715 + 0.034 * a * a, 0.174), (a * 0.0560 - w, -0.0715 + 0.034 * a * a, 0.150), (a * 0.0480 + w, -0.0660 + 0.032 * a * a, e)], [0.0062, 0.0082, 0.0072, 0.0022]))
        beard = J(0.0010, *locks)
        face = J(0.004, S.ball(P, (0, -0.012, 0.232), 0.0505), E(A, (0.0315, -0.0480, 0.2160), (0.0245, 0.0225, 0.0215))); nose = S.ball(P, (0, -0.0755, 0.2320), 0.0162); lids = E(A, (0.0155, -0.0590, 0.2560), (0.0085, 0.0060, 0.0050), (0, 12, 0)); mouth = S.path(P, [(-0.006, -0.0665, 0.2070), (0, -0.0680, 0.2055), (0.006, -0.0665, 0.2070)], 0.0030)
        ears = S.cut(0.003, E(A, (0.0600, -0.0140, 0.2220), (0.0130, 0.0085, 0.0180), (0, 14, 0)), E(A, (0.0620, -0.0225, 0.2215), (0.0065, 0.0055, 0.0105), (0, 14, 0)))
        # hat: a tall cone, its brim arched over the face and dipping behind the ears
        zb = np.interp(at, [0, 0.5, 1.0, 1.5, 2.1, math.pi], [0.2760, 0.2700, 0.2500, 0.2320, 0.2080, 0.1900]); lean = np.c_[P[:, 0] + 0.0, P[:, 1] - np.clip(P[:, 2] - 0.30, 0, 1) * 0.02, P[:, 2]]
        cone = turned(lean, [(0.15, 0.0640), (0.20, 0.0650), (0.24, 0.0620), (0.28, 0.0530), (0.32, 0.0420), (0.36, 0.0310), (0.40, 0.0200), (0.43, 0.0110), (0.445, 0.0062), (0.450, 0.0020)]); hat = np.maximum(cone, zb - P[:, 2]); rb = np.interp(at, [0, 0.5, 1.0, 1.5, math.pi], [0.0715, 0.0705, 0.0680, 0.0655, 0.0645]); brim = np.hypot((np.hypot(P[:, 0], P[:, 1]) - rb), (P[:, 2] - zb) * 0.85) - 0.0068
        # his right arm hangs, his left hand's up, one finger to the sky
        arm1 = J(0.004, S.path(P, [(-0.050, 0.004, 0.186), (-0.0685, 0.004, 0.152), (-0.0735, -0.006, 0.118)], [0.0165, 0.0185, 0.0178]), R(P, (-0.0735, -0.0065, 0.1165), (-0.0737, -0.008, 0.1105), 0.0205)); hand1 = J(0.0022, E(P, (-0.0735, -0.0125, 0.0960), (0.0125, 0.0155, 0.0140)), *[R(P, (-0.0765 + 0.001 * i, -0.0185 + 0.0085 * i, 0.0920), (-0.0745, -0.0175 + 0.0080 * i, 0.0790), 0.0053, 0.0048) for i in range(3)], R(P, (-0.0640, -0.0215, 0.1010), (-0.0600, -0.0265, 0.0890), 0.0052, 0.0048))
        arm2 = J(0.004, S.path(P, [(0.048, 0.004, 0.182), (0.0815, 0.004, 0.176), (0.0905, -0.002, 0.205), (0.0915, -0.004, 0.2330)], [0.0170, 0.0185, 0.0180, 0.0195]), R(P, (0.0915, -0.004, 0.2340), (0.0915, -0.004, 0.2370), 0.0205)); arm2 = np.maximum(arm2, np.where(P[:, 0] > 0.066, P[:, 2] - 0.2435, -9)); hand2 = J(0.0020, E(P, (0.0915, -0.004, 0.2500), (0.0155, 0.0135, 0.0130)), *[S.ball(P, (0.0795 + 0.0082 * i, -0.0150, 0.2545), 0.0066) for i in range(4)], R(P, (0.0865, -0.0060, 0.2600), (0.0862, -0.0080, 0.2820), 0.0064, 0.0056))
        return J(0.0026, shoes, legs, body, belt, buckle, beard, face, nose, lids, mouth, ears, hat, brim, arm1, hand1, arm2, hand2)
    sdf('gnome', fn, (-0.102, -0.098, -0.004), (0.122, 0.078, 0.455), m, 215)


# ------------------------------------------------------------------ the dancing Santa (his standing foot's at x = y = 0)
@thing('dancing-santa', tex=384, tris=2600, ref='dancing-santa', cage=0.0028, view=(0, 5), origin=(0, 0, 0))
def dancing_santa():
    k = 0.000272; X = lambda p: (p - 545) * k; Z = lambda p: (1003 - p) * k; c, s = math.cos(math.radians(4)), math.sin(math.radians(4)); O = np.array([X(437), 0.004, Z(720)])
    red = mat('red', make=lambda n: dict(col=n.ramp(n.noise(0.05, 2), [(0.3, '#c60f17'), (0.7, '#d8161d')]), gloss=0.72)); wh = mat('white', make=lambda n: dict(col='#f1efec', gloss=0.5, bump=n.bump(n.noise(0.006, 3), 0.0003))); sk = mat('skin', make=lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#eeaa84'), (0.7, '#f5ba96')]), gloss=0.5)); br = mat('boot', make=lambda n: dict(col='#53301f', gloss=0.65)); nz = mat('nose', '#ee8a78', 0.6)
    loc = lambda P: (lambda q: np.c_[q[:, 0] * c - q[:, 2] * s, q[:, 1], q[:, 0] * s + q[:, 2] * c])(P - O)      # (his body's own frame: upright, the middle of his hem at 0)
    out = lambda u, y, w: (O[0] + u * c + w * s, O[1] + y, O[2] - u * s + w * c)
    J, E, R = S.join, S.egg, S.rod; q3 = lambda px, py, y=0.0: (X(px), y, Z(py))
    def band(P, a, b, r, e=0.004):
        """a fat cuff: a rounded short cylinder from a to b"""
        a, b = np.asarray(a), np.asarray(b); d = b - a; L = np.linalg.norm(d); d = d / L; t = (P - a) @ d; rr = np.linalg.norm(P - a - t[:, None] * d, axis=1); q = np.stack([rr - r + e, np.abs(t - L / 2) - L / 2 + e], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - e
    def fn(P):
        Q = loc(P); A = np.c_[np.abs(Q[:, 0]), Q[:, 1:]]
        coat = turned(Q, [(-0.004, 0.0585), (0.020, 0.0575), (0.040, 0.0550), (0.060, 0.0505), (0.080, 0.0430), (0.100, 0.0330)], 1, 0.9)
        hem = np.hypot(np.hypot(Q[:, 0], Q[:, 1] / 0.92) - 0.0545, np.sign(Q[:, 2]) * np.maximum(np.abs(Q[:, 2]) - 0.0035, 0)) - 0.0095; strip = np.maximum.reduce([coat - 0.0022, np.abs(Q[:, 0] - 0.001) - 0.0098, Q[:, 1] + 0.010, 0.030 - Q[:, 2]]); belt = np.maximum(np.hypot(Q[:, 0], Q[:, 1] / 0.92) - 0.0605, np.abs(Q[:, 2] - 0.0225) - 0.0118) - 0.0008; belt = np.maximum(belt, 0.050 - np.hypot(Q[:, 0], Q[:, 1] / 0.92))
        # head, beard and hat
        head = E(Q, (0, 0, 0.133), (0.0405, 0.0370, 0.0400)); ears = E(A, (0.0445, 0.000, 0.1300), (0.0075, 0.0060, 0.0100)); nose = E(Q, (-0.002, -0.0400, 0.1310), (0.0088, 0.0080, 0.0080))
        bd = J(0.0012, E(Q, (-0.006, -0.0345, 0.0930), (0.0200, 0.0150, 0.0265)), *[E(A, (u, y, w), (rx, 0.0135, rz), (0, t, 0)) for u, y, w, rx, rz, t in ((0.0250, -0.0290, 0.0955, 0.0125, 0.0260, -10), (0.0375, -0.0195, 0.1010, 0.0110, 0.0250, -14))], E(Q, (0, -0.012, 0.1030), (0.0400, 0.0260, 0.0220))); hair = J(0.002, np.maximum(E(Q, (0, 0.004, 0.1320), (0.0425, 0.0370, 0.0390)), -Q[:, 1] - 0.004), R(A, (0.0400, -0.0060, 0.1520), (0.0420, -0.0120, 0.1130), 0.0085, 0.0095)); mo = J(0.001, S.path(np.c_[np.abs(Q[:, 0] + 0.002), Q[:, 1:]], [(0.0045, -0.0445, 0.1195), (0.0160, -0.0410, 0.1190), (0.0290, -0.0330, 0.1255)], [0.0062, 0.0074, 0.0024]))
        t = math.radians(-27); H = Q - (0, 0.002, 0.1570); yy, zz = H[:, 1] * math.cos(t) - H[:, 2] * math.sin(t) * -1, H[:, 2] * math.cos(t) - H[:, 1] * math.sin(t); yy, zz = H[:, 1] * math.cos(t) + H[:, 2] * math.sin(t), -H[:, 1] * math.sin(t) + H[:, 2] * math.cos(t)
        brim = np.hypot(np.hypot(H[:, 0], yy) - 0.0340, zz * 0.9) - 0.0095; hat = J(0.006, E(Q, (0.000, 0.0060, 0.1640), (0.0355, 0.0340, 0.0255)), S.path(Q, [(0.006, 0.008, 0.1700), (0.0270, 0.010, 0.1690), (0.0470, 0.006, 0.1530), (0.0570, 0.002, 0.1370)], [0.0195, 0.0160, 0.0105, 0.0065])); pom = S.ball(Q, (0.0600, 0.000, 0.1280), 0.0112)
        # arms up: mittens, their cuffs
        a1 = S.path(P, [q3(318, 440), q3(232, 435), q3(172, 385), q3(135, 320)], [0.0135, 0.0142, 0.0130, 0.0110]); a2 = S.path(P, [q3(590, 420), q3(672, 405), q3(735, 360), q3(795, 312)], [0.0135, 0.0142, 0.0130, 0.0110]); m1 = J(0.003, E(P, q3(92, 222), (0.0142, 0.0100, 0.0205), (0, -18, 0)), R(P, q3(118, 262), q3(168, 238), 0.0066, 0.0058), R(P, q3(108, 262), q3(122, 300), 0.0095)); m2 = J(0.003, E(P, q3(876, 252), (0.0142, 0.0100, 0.0210), (0, 52, 0)), R(P, q3(842, 262), q3(806, 218), 0.0066, 0.0058), R(P, q3(842, 280), q3(815, 300), 0.0095))
        cuffs = np.minimum(band(P, q3(133, 345), q3(122, 302), 0.0148), band(P, q3(776, 325), q3(812, 298), 0.0148))
        # one leg down, one kicked up
        legs = np.minimum(S.path(P, [q3(530, 770), q3(522, 850)], [0.0165, 0.0150]), S.path(P, [q3(325, 762), q3(262, 822, -0.004)], [0.0165, 0.0150])); lc = np.minimum(band(P, q3(515, 893), q3(517, 832), 0.0178, 0.005), band(P, q3(243, 850, -0.005), q3(272, 795, -0.002), 0.0178, 0.005))
        b1 = J(0.005, R(P, q3(512, 890), q3(512, 950, 0.002), 0.0105, 0.0115), E(P, (X(550), -0.0130, 0.0115), (0.0160, 0.0215, 0.0125), (0, 0, 28)), E(P, (X(515), 0.0040, 0.0085), (0.0120, 0.0130, 0.0095))); b1 = np.maximum(b1, -P[:, 2]); b2 = J(0.005, R(P, q3(243, 855, -0.004), q3(222, 888, -0.006), 0.0105, 0.0115), E(P, (X(155), -0.0140, Z(893)), (0.0165, 0.0185, 0.0128), (0, -24, 20)), E(P, (X(212), -0.0040, Z(906)), (0.0125, 0.0120, 0.0090), (0, -24, 0)))
        W = np.minimum.reduce([hem, strip, bd, hair, mo, brim, pom, cuffs, lc]); Rd = np.minimum.reduce([coat, hat, a1, a2, m1, m2, legs]); return [Rd, W, np.minimum(head, ears), np.minimum.reduce([belt, b1, b2]), nose]
    sdf('santa', fn, (X(28), -0.066, -0.003), (X(952), 0.066, Z(8)), [red, wh, sk, br, nz], 215, k=0.0009)
    # his eyes, brows, buckle: baked on
    ey = mat('eye', '#2a1a14', 0.95); F = lambda u, w: -0.0370 * math.sqrt(max(0, 1 - (u / 0.0405) ** 2 - ((w - 0.133) / 0.040) ** 2))
    for i, u in enumerate((-0.0185, 0.0150)):
        w = 0.1415; onto(ball('eye%d' % i, 0.0050, ey, out(u, F(u, w) - 0.0002, w), (0.95, 0.35, 1.28), (0, 4, math.degrees(math.asin(u / 0.045)))), ball('glint%d' % i, 0.0011, mat('glint', '#ffffff', 0.9), out(u - 0.0012, F(u, w) - 0.0022, w + 0.0026), (1, 0.4, 1)))
        onto(tube('brow%d' % i, [out(u + d, F(u + d, w + 0.0105) - 0.0006, w + 0.0100 + h) for d, h in ((-0.0052, -0.001), (0, 0.001), (0.0052, -0.001))], [0.0006, 0.0011, 0.0006], wh, 8))
    g = mat('gold', '#e2a92e', 0.75, True); bk = slab('buckle', [(-0.0150, -0.0140), (0.0150, -0.0140), (0.0178, -0.0112), (0.0178, 0.0112), (0.0150, 0.0140), (-0.0150, 0.0140), (-0.0178, 0.0112), (-0.0178, -0.0112)], 0.0040, g, bevel=0.0012, holes=[[(-0.0115, -0.0100), (0.0115, -0.0100), (0.0130, -0.0085), (0.0130, 0.0085), (0.0115, 0.0100), (-0.0115, 0.0100), (-0.0130, 0.0085), (-0.0130, -0.0085)]]); warp(bk, lambda P: np.c_[P[:, 0], P[:, 1] + (P[:, 0] / 0.018) ** 2 * 0.0026, P[:, 2]]); place(bk, out(0.0, -0.0570, 0.0225), (0, 4, 0))


# ------------------------------------------------------------------ the wreath
@thing('wreath', tex=512, tris=3500, ref='wreath', cage=0.012, view=(0, 4), ao=0.6)
def wreath():
    R, r, SY, C = 0.163, 0.050, 0.72, 0.23; g = np.random.default_rng(5); on = lambda t, a, o=0.0: np.stack([np.cos(t) * (R + np.cos(a) * (r + o)), -np.sin(a) * (r + o) * SY, C + np.sin(t) * (R + np.cos(a) * (r + o))], -1)      # t: round the wreath; a: round its tube (a quarter turn = the front)
    base = mat('fir', make=lambda n: dict(col=n.ramp(n.noise(0.010, 4, 0.7), [(0.3, '#15502c'), (0.55, '#237a43'), (0.75, '#369a56')]), gloss=0.2, bump=n.bump(n.noise(0.004, 4), 0.003)))
    def ring(U, V): p = on(U * TAU, V * TAU + math.pi); return p[..., 0], p[..., 1], p[..., 2]
    grid('ring', ring, 120, 24, base, lo=(36, 7), wrap=True)
    tip = lambda a, b, c, gl=0.35, tx=1.0: (lambda n: dict(col=n.ramp(n.xyz(n.uv())[1], [(0.0, a), (0.55, b), (1.0, c)]), gloss=gl))
    greens = [mat('n%d' % i, make=tip(*q)) for i, q in enumerate((('#175c33', '#25914f', '#4cc27a'), ('#1a5f36', '#2fa25b', '#74d397'), ('#12492a', '#1d7a42', '#37a45c'), ('#2a8049', '#86cfa0', '#f0faf3')))]; low = [mat('m%d' % i, make=tip(*q), texel=0.55) for i, q in enumerate((('#175c33', '#26934f', '#4cc27a'), ('#134f2b', '#1f8045', '#38a961'), ('#24774a', '#63bf85', '#e2f4e9')))]
    def needles(nm, n, L, w, m, lo_a=0.0, hi_a=TAU, fan=1, lift=(0.35, 1.0), start=0.0):
        """thin blades standing out of the ring, swept round it: fan of them to each spray"""
        t = g.uniform(0, TAU, n); a = g.uniform(lo_a, hi_a, n); P = on(t, a, start); K = on(t, a, 1.0) - on(t, a, 0.0); K /= np.linalg.norm(K, axis=1)[:, None]; T = np.stack([-np.sin(t), 0 * t, np.cos(t)], 1); B_ = np.cross(K, T); V, F, U = [], [], []
        for i in range(n):
            sw = g.uniform(-1, 1) * math.pi; al = g.uniform(*lift)
            for j in range(fan):
                b = sw + (j - (fan - 1) / 2) * 0.55; side = T[i] * math.cos(b) + B_[i] * math.sin(b); d = K[i] * al + side * (1.15 - al); d /= np.linalg.norm(d); q = np.cross(d, K[i] + side * 0.01); q /= max(1e-9, np.linalg.norm(q)); l = L * g.uniform(0.65, 1.2); at = len(V); V += [P[i] - q * w / 2, P[i] + q * w / 2, P[i] + d * l]; F.append((at, at + 1, at + 2)); U += [(0, 0), (1, 0), (0.5, 1)]
        return mesh(nm, V, F, m, None, U)
    for i, m in enumerate(greens): onto(needles('hn%d' % i, 5200 if i < 3 else 1500, 0.019, 0.0016, m, lift=(0.1, 0.8), start=-0.002))
    for i, m in enumerate(low): same(needles('ln%d' % i, 150 if i < 2 else 80, 0.0255, 0.0052, m, fan=3, lift=(0.45, 0.95), start=-0.005))
    # soft green leaves here and there
    lf = mat('leaf', make=lambda n: dict(col=n.ramp(n.xyz(n.uv())[1], [(0, '#4f8a35'), (1, '#8dbb55')]), gloss=0.35)); V, F, U = [], [], []
    for i in range(46): t, a = g.uniform(0, TAU), g.uniform(0.5, 2.6); p = on(np.array(t), np.array(a), 0.004); k = on(np.array(t), np.array(a), 1.0) - on(np.array(t), np.array(a), 0.0); k /= np.linalg.norm(k); b = g.uniform(0, TAU); T = np.array([-math.sin(t), 0, math.cos(t)]); d = T * math.cos(b) + np.cross(k, T) * math.sin(b); q = np.cross(k, d); at = len(V); V += [p, p + d * 0.013 + q * 0.0065 + k * 0.004, p + d * 0.027 + k * 0.005, p + d * 0.013 - q * 0.0065 + k * 0.004]; F.append((at, at + 1, at + 2, at + 3)); U += [(0.5, 0), (1, 0.5), (0.5, 1), (0, 0.5)]
    same(mesh('leaves', V, F, lf, None, U))
    # where things sit: from the photo's own spots
    def spot(px, py, out):
        x, z = (px - 228) * 0.00115, (228 - py) * 0.00115; d = math.hypot(x, z); f = min(1.0, max(-1.0, (d - R) / r)); y = -r * SY * math.sqrt(max(0.0, 1 - f * f)); k = Vector((x / d * f, y / (r * SY) / SY, z / d * f)).normalized(); return Vector((x, y, C + z)) + k * out, k
    def dome(nm, q, m, p, k, seg=9, rows=3, tall=1.0, hi=True):
        f = lambda n, d: [(math.cos(-0.35 + (math.pi / 2 + 0.35) * i / n) * q if i < n else 0, math.sin(-0.35 + (math.pi / 2 + 0.35) * i / n) * q * tall) for i in range(n + 1)]; o = lathe(nm, f(14, 0), m, 40, None, 180); l = lathe(nm + '_l', f(rows, 0), m, seg, None, 180); LOW.pop(nm + '_l'); LOW[nm] = l; return place(o, p, upto(k))
    rd = mat('bauble', make=lambda n: dict(col='#c5101a', gloss=0.95), texel=0.8); si = mat('silver', '#d5d8dc', 0.9, True, texel=0.7); wt = mat('snow', make=lambda n: dict(col=n.ramp(n.noise(0.003, 4), [(0.3, '#d9dedf'), (0.6, '#fafbfb')]), gloss=0.2, bump=n.bump(n.noise(0.003, 4), 0.0016)), texel=0.8)
    for i, (x, y, q, m) in enumerate(((78, 141, 12, rd), (79, 238, 17, rd), (337, 137, 14, rd), (374, 239, 17, rd), (331, 342, 12, rd), (256, 384, 16, rd), (127, 392, 11, rd), (108, 178, 11, si), (134, 343, 11, si), (335, 291, 11, si), (122, 194, 8, si), (80, 322, 14, wt), (369, 197, 13, wt), (376, 306, 14, wt), (198, 378, 13, wt), (354, 88, 10, wt), (366, 350, 10, wt))): p, k = spot(x, y, 0.010); dome('b%d' % i, q * 0.00136, m, p, k)
    cn = mat('cone', make=lambda n: dict(col=n.ramp(n.noise(0.005, 3), [(0.3, '#6b4426'), (0.7, '#a87a4c')]), gloss=0.2), texel=1.1); cd = mat('coned', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#3a2214'), (0.7, '#5e3b22')]), gloss=0.15), texel=1.1)
    for i, (x, y, q) in enumerate(((99, 101, 18), (66, 181, 15), (381, 160, 18), (80, 287, 18), (289, 368, 18), (156, 365, 18), (382, 266, 17))):
        p, k = spot(x, y, 0.004); q *= 0.00125; k = (k + Vector((0.25 * math.sin(i * 2), 0, 0.3 * math.cos(i * 3)))).normalized(); dome('c%d' % i, q, cd, p, k, 8, 3, 1.35); V, F = [], []; turn = Euler([math.radians(a) for a in upto(k)]).to_matrix()
        for j in range(44):
            f = (j + 0.5) / 44; al = -0.15 + f * (math.pi / 2 + 0.1); th = j * 2.39996; e = Vector((math.cos(th) * math.cos(al), math.sin(th) * math.cos(al), math.sin(al))); sz = q * 0.30 * (1 - 0.45 * f); c0 = Vector((e.x * q, e.y * q, e.z * q * 1.35)); tv = Vector((-math.sin(th), math.cos(th), 0)); up = e.cross(tv).normalized(); at = len(V)
            V += [p + turn @ v for v in (c0 - tv * sz + e * 0.0005, c0 - tv * sz * 0.7 - up * sz * 0.55 + e * 0.0030, c0 - up * sz * 0.8 + e * 0.0042, c0 + tv * sz * 0.7 - up * sz * 0.55 + e * 0.0030, c0 + tv * sz + e * 0.0005, c0 + up * sz * 0.7 - e * 0.001)]; F += [(at, at + 1, at + 2, at + 3, at + 4, at + 5)]
        onto(mesh('cs%d' % i, V, F, cn, None))
    # the thin red ribbon wound round it, little white beads
    rb = mat('ribbon', make=lambda n: dict(col=n.ramp(n.noise(0.01, 2), [(0.3, '#b80f18'), (0.7, '#d61c24')]), gloss=0.55), texel=0.9)
    def wind(U, V): t = math.radians(118) + U * math.radians(304); a = 0.4 + U * TAU * 9 + 0.35 * np.sin(U * 40); w = (0.5 - V) * 0.0085; p = on(t + w / R, a, 0.0125 + 0.005 * np.sin(U * 61)); return p[..., 0], p[..., 1], p[..., 2]
    same(grid('wind', wind, 126, 1, rb, smooth=180))
    bw = mat('beads', '#f6f6f3', 0.5); t = g.uniform(0, TAU, 230); a = g.uniform(0.35, 2.8, 230)
    for i, p in enumerate(on(t, a, 0.007)): onto(ball('w%d' % i, 0.0023, bw, tuple(p), sub=2))
    # the bow: two fat satin loops, a knot, two tails with a notch in their ends
    def satin(n): u, v, _ = n.xyz(n.uv()); f = n.noise(0.35, 3, 0.55, at=n.vec(n.mul(u, 5.0), n.mul(v, 0.55), 0)); return dict(col=n.ramp(f, [(0.3, '#b80d17'), (0.5, '#d4171f'), (0.7, '#e53035')]), gloss=0.6, bump=n.bump(f, 0.007))
    st = mat('satin', make=satin, texel=1.1); K = Vector((0.0, -0.052, C + 0.168))
    for sg in (-1, 1):
        def loop(U, V, sg=sg):
            a = U * TAU * sg; v = np.clip(V, 0, 1); e = np.sqrt(np.clip(1 - np.clip((v - 0.80) / 0.20, 0, 1) ** 2, 0, 1)); h = np.interp(v, [0, 0.12, 0.45, 0.8, 1], [0.010, 0.017, 0.039, 0.051, 0.050]) * (0.55 + 0.45 * e); d = np.interp(v, [0, 0.2, 0.55, 0.85, 1], [0.008, 0.014, 0.022, 0.020, 0.012]) * e; fold = 1 + 0.10 * np.cos(a * 3 + 1.0) * np.sin(v * math.pi); x = 0.006 + v * 0.088 + 0.004 * np.sin(a * 2) * v; return sg * x, K.y - 0.004 + np.cos(a) * d * fold, K.z + 0.004 + np.sin(a) * h * fold + v * 0.004 + (0.012 if sg > 0 else 0.004) * v
        grid('loop%d' % sg, loop, 60, 40, st, lo=(10, 6), wrap=True, smooth=180)
        def tail(U, V, sg=sg): U = 1 - U; v = V; w = np.interp(v, [0, 0.25, 1], [0.012, 0.034, 0.046]); L = 0.150 if sg > 0 else 0.128; x = sg * (0.008 + (0.040 if sg > 0 else 0.030) * v ** 0.8) + (U - 0.5) * w * (1.0); return x, K.y + 0.004 - 0.012 * np.sin(v * 2.6) - 0.004 * np.cos((U - 0.5) * 9 + v * 4), K.z - 0.006 - v * L + v ** 6 * 0.020 * (1 - np.abs(U - 0.5) * 2) - (U - 0.5) * sg * 0.018 * v
        grid('tail%d' % sg, tail, 24, 50, st, lo=(4, 8), smooth=180)
    k = ball('knot', 0.0155, st, tuple(K + Vector((0, -0.006, 0.002))), (0.95, 0.72, 1.05), lo=2)
    # (its fir's looser at the bottom, so it hangs true: nothing more to do)


# ------------------------------------------------------------------ four stockings
def flake(x, y, r, c='#f4f4f1', w=5):
    return f'<g transform="translate({x},{y})" stroke="{c}" stroke-width="{w}" stroke-linecap="round">' + ''.join(f'<g transform="rotate({a})"><path d="M0 0V{-r} M0 {-r * 0.6:.1f}l{r * 0.25:.1f} {-r * 0.25:.1f}M0 {-r * 0.6:.1f}l{-r * 0.25:.1f} {-r * 0.25:.1f}"/></g>' for a in range(0, 360, 60)) + '</g>'
def sprig(x, y, L, a, c, w=4):
    return f'<g transform="translate({x},{y}) rotate({a})" stroke="{c}" stroke-width="{w}" stroke-linecap="round"><path d="M0 0V{-L}"/>' + ''.join(f'<path d="M0 {-i}l{L * 0.22 * (1.1 - i / L):.0f} {-L * 0.2:.0f}M0 {-i}l{-L * 0.22 * (1.1 - i / L):.0f} {-L * 0.2:.0f}"/>' for i in range(8, int(L), 11)) + '</g>'
def stocking(plaid, extra, tilt=9, hue=None):
    """one stocking. plaid: SVG on a 950 x 1700 page (5 to the mm; its middle's at 350). extra(add): what's on its cuff; everything's in its own upright frame (the middle of its top at 0), then it's tilted"""
    im = svg('stock', 950, 1700, plaid)
    def cloth(n): c, _ = n.img(im); u, v, _ = n.xyz(n.uv()); a = n.map(n.math('SINE', n.mul(n.add(n.mul(u, 950 / 5), n.mul(v, 1700 / 5)), TAU / 1.7)), -1, 1, 0, 1); f = n.noise(0.0016, 3); return dict(col=n.mix(c, '#0c0a0c', n.mul(n.math('SUBTRACT', 1.0, n.add(n.mul(a, 0.5), n.mul(f, 0.5))), 0.16)), gloss=0.1, bump=n.bump(n.add(n.mul(a, 0.5), n.mul(f, 0.6)), 0.0006))
    def fur(n): u, v, _ = n.xyz(n.uv()); at = n.vec(n.mul(u, 0.19), 0, n.mul(v, 0.34)); a = n.noise(0.006, 5, 0.7, distort=1.5); b = n.noise(0.0022, 4, 0.7, at=n.scale(n.obj(), (1, 1, 0.45)), distort=1.0); h = n.add(n.mul(a, 0.6), n.mul(b, 0.4)); x = n.mul(n.math('SUBTRACT', u, 350 / 950), 0.19); st = n.mul(n.map(n.math('ABSOLUTE', n.add(x, 0.0375)), 0.0030, 0.0036, 1, 0), 1.0); return dict(col=n.mix(n.ramp(h, [(0.32, '#e4ddd0'), (0.5, '#f7f3ea'), (0.65, '#fffdf8')]), n.mix('#7a4a1f', '#a06a34', b), st), gloss=n.map(st, 0, 1, 0.05, 0.35), bump=n.bump(n.mix(n.vec(h, h, h), n.vec(0.9, 0.9, 0.9), st), 0.0020))
    cl, fu = mat('plaid', make=cloth, texel=1.45), mat('fur', make=fur)
    def leg(P): q = P * (1, 1.85, 1); d = S.join(0.016, S.path(q, [(0, 0, -0.050), (-0.001, 0, -0.140), (-0.002, 0, -0.196)], [0.0470, 0.0450, 0.0460]), S.path(q, [(0.002, 0, -0.206), (0.034, 0, -0.246), (0.066, 0, -0.276)], [0.0450, 0.0425, 0.0405])); return d * 0.6
    def cuff(P): return S.box(P, (0, 0, -0.0430), (0.0560, 0.0300, 0.0430), 0.017) * 0.95 - noise(P, 0.014, 2, 2) * 0.0016
    def planar(o):
        P = pts(o); me = o.data; vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); l = me.uv_layers.new(name='src'); l.data.foreach_set('uv', np.stack([(P[vi, 0] + 0.07) / 0.19, (P[vi, 2] + 0.34) / 0.34], 1).astype('f').ravel()); return o
    L = [planar(sdf('leg', leg, (-0.056, -0.034, -0.322), (0.112, 0.034, -0.045), cl, 150, tris=440)), planar(sdf('cuff', cuff, (-0.062, -0.036, -0.092), (0.062, 0.036, 0.005), fu, 100, tris=190))]; puff(L[0], lambda p, k: noise(p, 0.03, 5, 2) * 0.0012); L += extra()
    for o in L: place(o, (0, 0, 0), (0, tilt, 0))
def foil(name, R, at, m, rays=((1.0, 8, 0.0, 0.0, 0.30), (0.78, 8, 22.5, 0.012, 0.32), (0.50, 6, 10, 0.022, 0.42))):
    """a gift bow: layers of folded points"""
    V, F, U = [], [], []
    for q, n, a0, y, w in rays:
        for i in range(n):
            a = math.radians(a0 + 360 / n * i + 4 * math.sin(i * 2.6)); r = R * q * (1 + 0.06 * math.sin(i * 1.9)); d = Vector((math.sin(a), 0, math.cos(a))); s_ = Vector((math.cos(a), 0, -math.sin(a))); c = Vector((0, -y, 0)); k = len(V); V += [c, c + d * r * 0.42 + s_ * r * w - Vector((0, 0.004, 0)), c + d * r - Vector((0, 0.006 * q, 0)), c + d * r * 0.42 - s_ * r * w - Vector((0, 0.004, 0)), c + d * r * 0.40 - Vector((0, 0.004 + r * 0.17, 0))]; F += [(k, k + 1, k + 4), (k + 1, k + 2, k + 4), (k + 2, k + 3, k + 4), (k + 3, k, k + 4)]; U += [(0.5, 0), (1, 0.4), (0.5, 0.4), (1, 0.4), (0.5, 1), (0.5, 0.4), (0.5, 1), (0, 0.4), (0.5, 0.4), (0, 0.4), (0.5, 0), (0.5, 0.4)]
    return place(same(mesh(name, [v + Vector(at) for v in V], F, m, 20, U)))
def petals(name, at, m, L):
    """poinsettia: L = [(angle, length, width, how far forward)]"""
    out = []
    for i, (a, l, w, y) in enumerate(L):
        def f(U, V, l=l, w=w): h = np.interp(V, [0, 0.12, 0.35, 0.55, 0.8, 1], [0.12, 0.45, 0.95, 1.0, 0.55, 0.0]) * w / 2; return (U - 0.5) * 2 * h, -0.010 * np.sin(V * 2.6) + 0.0045 * np.abs(U - 0.5) * 2 * -1 + 0.012 * V ** 2, V * l
        o = grid(name + str(i), f, 16, 24, m, lo=(2, 4), smooth=180); place(o, (0, 0, 0), (0, a, 0)); out.append(place(o, (at[0], at[1] - y, at[2])))
    return out
def _reds():
    f = mat('foil', '#c81424', 0.78, True); p = mat('petal', make=lambda n: (lambda u, v, _: (lambda k, rib: dict(col=n.mix(n.ramp(n.noise(0.012, 3), [(0.3, '#a50f1c'), (0.7, '#cb1f2c')]), '#7d0813', n.mul(n.math('MAXIMUM', n.map(k, 0.0, 0.05, 1, 0), n.mul(rib, 0.6)), 0.6)), gloss=0.25, bump=n.bump(n.math('MAXIMUM', n.map(k, 0.0, 0.06, 1, 0), n.mul(rib, 0.6)), 0.0010)))(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), n.map(n.math('SINE', n.mul(n.math('SUBTRACT', v, n.mul(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.5)), 44)), 0.6, 1.0, 0, 1)))(*n.xyz(n.uv()))); return f, p
def _heart(at, n=7, r=0.0024):
    y, g = mat('seed', '#c9a227', 0.4), mat('seedg', '#33421f', 0.3); return [bead('seed%d' % i, r * (1 + 0.2 * (i % 2)), (y, g, g)[i % 3], (at[0] + 0.0052 * math.cos(i * 2.4) * (i > 0), at[1] - 0.001 * (i == 0), at[2] + 0.0052 * math.sin(i * 2.4) * (i > 0)), 6, 4) for i in range(n)]
LINES = lambda L, **k: ''.join(f'<rect x="{a}" y="0" width="{w}" height="1700" fill="{c}" opacity="{o}"/>' for a, w, c, o in L)
ROWS = lambda L: ''.join(f'<rect x="-900" y="{a}" width="2800" height="{w}" fill="{c}" opacity="{o}"/>' for a, w, c, o in L)

@thing('stocking-1', tex=256, tris=900, ref='stockings', cage=0.006, view=(0, 3))
def stocking1():
    G, D, RD = '#3b6348', '#274534', '#bb443e'; o = f'<rect width="950" height="1700" fill="{G}"/>'
    for i in range(5): y = 330 + i * 400; o += f'<rect x="0" y="{y + 215}" width="950" height="185" fill="{D}"/>' + ''.join(f'<rect x="{x}" y="{y}" width="290" height="215" fill="{RD}"/>' for x in (-370, 220, 810)) + ''.join(f'<rect x="{x}" y="{y + 215}" width="290" height="185" fill="#2b2f27" opacity=".55"/>' for x in (-370, 220, 810)) + ''.join(f'<rect x="0" y="{y + q}" width="950" height="7" fill="#c8453f" opacity=".85"/>' for q in (12, 203, 306))
    for x in (228, 496, 590, 90, 730, 818): o += f'<rect x="{x}" y="0" width="7" height="1700" fill="#c8453f" opacity=".8"/>'
    o += sprig(300, 1010, 190, 20, '#5f7d4a', 6) + sprig(200, 1080, 150, -150, '#4a6a3b', 6) + flake(330, 1265, 40)
    def extra():
        f, p = _reds(); at = (-0.040, -0.034, -0.048); st = [(math.sin(i * TAU / 10) * (0.0185 if i % 2 == 0 else 0.0075), math.cos(i * TAU / 10) * (0.0185 if i % 2 == 0 else 0.0075)) for i in range(10)]; w = slab('star', st, 0.006, mat('star', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#d8c4a2'), (0.7, '#f2e6cf')]), gloss=0.2)), (-0.012, -0.027, -0.190), (0, 14, 0), bevel=0.0012)
        return [foil('bow', 0.049, (at[0], at[1] - 0.004, at[2]), f), w] + petals('pet', at, p, [(170, 0.054, 0.030, 0.000), (215, 0.050, 0.030, 0.002), (128, 0.048, 0.028, 0.002), (-60, 0.046, 0.028, 0.001)]) + _heart((at[0], at[1] - 0.036, at[2]), 5)
    stocking(o, extra)


@thing('stocking-2', tex=256, tris=900, ref='stockings', cage=0.006, view=(0, 3))
def stocking2():
    o = '<rect width="950" height="1700" fill="#c41f36"/>'; K, W_ = '#17131b', '#fbf7f7'
    for i in range(-1, 5): x = 40 + i * 290; o += LINES([(x, 112, K, 0.60), (x + 146, 17, W_, 0.92), (x + 178, 30, W_, 0.45), (x + 224, 17, W_, 0.92)])
    for i in range(0, 8): y = 40 + i * 290; o += ROWS([(y, 118, K, 0.60), (y + 146, 17, W_, 0.95), (y + 178, 32, W_, 0.5), (y + 226, 17, W_, 0.95)])
    def extra():
        f, p = _reds(); at = (-0.037, -0.035, -0.050); L = [(8, 0.050, 0.026, 0.002), (52, 0.049, 0.026, 0.000), (98, 0.052, 0.027, 0.002), (142, 0.050, 0.026, 0.000), (190, 0.053, 0.028, 0.002), (236, 0.049, 0.026, 0.000), (282, 0.051, 0.027, 0.002), (325, 0.048, 0.026, 0.000), (30, 0.030, 0.019, 0.007), (110, 0.031, 0.019, 0.007), (185, 0.030, 0.019, 0.007), (258, 0.030, 0.019, 0.007), (330, 0.029, 0.018, 0.007)]; return petals('pet', at, p, L) + _heart((at[0], at[1] - 0.0105, at[2]), 7)
    stocking(o, extra)


@thing('stocking-3', tex=256, tris=900, ref='stockings', cage=0.006, view=(0, 3))
def stocking3():
    RD, G, K = '#bd1c30', '#22402e', '#120f12'; o = f'<rect width="950" height="1700" fill="{RD}"/>'
    for i in range(6): o += ROWS([(500 + i * 380 - 380, 190, G, 0.93)])
    for x in (60, 560): o += LINES([(x, 175, G, 0.55)])
    for i in range(6): y = 500 + i * 380 - 380; o += ROWS([(y - 6, 12, K, 0.8), (y + 184, 12, K, 0.8), (y + 280, 7, K, 0.55), (y + 90, 7, '#c23a45', 0.7)])
    for x in (54, 229, 300, 400, 470, 554, 729, 800): o += LINES([(x, 10 if x in (54, 229, 554, 729) else 6, K, 0.7)])
    o += flake(330, 640, 105, '#0d0b0d', 26) + flake(330, 640, 60, '#0d0b0d', 20) + flake(350, 850, 46) + flake(370, 1160, 52) + flake(620, 1370, 42) + sprig(560, 940, 110, 25, '#8fa98c', 5) + sprig(500, 1230, 120, 50, '#8fa98c', 5) + sprig(530, 1450, 110, 40, '#7d977a', 5) + sprig(610, 640, 90, 10, '#7d977a', 5) + sprig(270, 1050, 80, -40, '#6d8a6a', 5)
    def extra():
        w = mat('twine', make=lambda n: (lambda u, v, _: dict(col=n.ramp(n.noise(0.0012, 3), [(0.3, '#8f6a42'), (0.7, '#c49b6c')]), gloss=0.12, bump=n.bump(n.map(n.math('SINE', n.add(n.mul(u, TAU * 34), n.mul(v, TAU))), -1, 1, 0, 1), 0.0009)))(*n.xyz(n.uv()))); return [tube('loop', [(-0.014, -0.026, 0.002), (-0.0150, -0.0330, -0.012), (-0.006, -0.0350, -0.0260), (0.010, -0.0350, -0.0270), (0.0210, -0.0340, -0.0140), (0.0240, -0.026, 0.004), (0.0170, -0.014, 0.017), (0.004, -0.010, 0.0190), (-0.009, -0.014, 0.0150)], 0.0034, w, 14, 6, 6, 2, True)]
    stocking(o, extra)


@thing('stocking-4', tex=256, tris=900, ref='stockings', cage=0.006, view=(0, 3))
def stocking4():
    G, W_ = '#1b382a', '#f6eff0'; o = '<rect width="950" height="1700" fill="#bf1d38"/>'; a = b = ''
    for i in range(-5, 9): y = i * 300; a += ROWS([(y, 105, G, 0.80), (y + 48, 8, W_, 0.75), (y + 150, 9, W_, 0.9), (y + 172, 22, W_, 0.45), (y + 204, 9, W_, 0.9), (y + 250, 8, '#7d0f22', 0.6)]); b += ROWS([(y, 105, G, 0.55), (y + 48, 7, W_, 0.45), (y + 160, 8, W_, 0.6), (y + 180, 18, W_, 0.35), (y + 206, 8, W_, 0.6)])
    o += f'<g transform="translate(350,850) rotate(-50)">{b}</g><g transform="translate(350,850) rotate(40) scale(1,1)">{b}</g><g transform="translate(350,850) rotate(-50)" opacity=".75">{a}</g>'
    stocking(o, lambda: [foil('bow', 0.052, (-0.036, -0.035, -0.050), _reds()[0], ((1.0, 9, 0.0, 0.0, 0.27), (0.86, 8, 20, 0.011, 0.29), (0.62, 7, 5, 0.022, 0.34), (0.36, 5, 20, 0.031, 0.45)))] + _heart((-0.036, -0.0790, -0.050), 3, 0.002))


if __name__ == '__main__': make()
