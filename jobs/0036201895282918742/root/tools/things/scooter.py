# THE SOUPED-UP MOBILITY SCOOTER (js/xmas/extras/scooter.js), made up here: glossy black with hot-rod flames down the side, a chrome grille, quilted red seat, fat
# tyres on chrome wheels, twin exhausts, a basket, fluffy dice and a flag on a whippy pole. Metres; x right, z up, FRONT -y; nought's on the road under its middle.
#   sc-shell   the painted bodywork, front and back           sc-base   floor, bumpers, lamps, exhausts, plate, flag
#   sc-seat    the seat on its post                           sc-wheel  one wheel about its own middle, its outer face to -x (the front ones are drawn a bit smaller)
#   sc-tiller  the steering column and what's on it, stood straight up with nought where it turns: the game leans it back
#   THINGS_OWN=scooter run.sh scooter.py [-q] sc-shell ...        ONLY=scooter ASTC_BLOCK=6 python pack.py
from base import *
from PIL import Image, ImageDraw

FY, RY, FX, RX, FR, RR = -0.46, 0.38, 0.225, 0.245, 0.127, 0.150      # (front and back axles: how far along, how far out, the wheels' radius)
PIVOT, LEAN = (0, -0.375, 0.375), 20                                  # (where the tiller turns, and how far back it leans: the game has the same)
O = (0, 0, 0)

# ------------------------------------------------------------------ the flames: tongues trailing back from a nose that's all alight, drawn once and laid on from the side and from above
def flames(name, W, H, tongues, root, blur=9, line=2.2):
    """W x H; front at the left. tongues: (y at its root, y at its tip, how far back it gets, how thick, wiggle), all 0..1. root: how far back it's solid"""
    f = os.path.join(WORK, 'lab', f'flames_{name}.png'); k = 2; w, h = W * k, H * k; im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); d.rectangle((0, 0, root * w, h), fill=255)
    for y0, y1, l, t, wig in tongues:
        for i in range(700):
            s = i / 699; x = (root - 0.04) + s * (l - root + 0.04); e = s * s * (3 - 2 * s); y = y0 + (y1 - y0) * e + math.sin(s * math.pi * 1.7) * wig * s; r = t * (1 - s) ** 0.62 * (1 + 0.28 * math.sin(s * 4.2)) / 2 + 0.002; d.ellipse((x * w - r * h, y * h - r * h, x * w + r * h, y * h + r * h), fill=255)
    from scipy.ndimage import gaussian_filter as g, distance_transform_edt as far
    a = np.asarray(im, 'f4') / 255; b = np.where(g(a, blur * k) > 0.42, 1.0, 0.0); b = np.maximum(b, np.where(g(a, 1.2 * k) > 0.6, 1.0, 0.0) * (np.linspace(0, 1, w)[None] > root + 0.03)); s = g(b, 0.8 * k); inn = far(b > 0.5) / k; X = np.linspace(0, 1, w)[None].repeat(h, 0)
    lerp = lambda q, stops: np.stack([np.interp(q, [p for p, _ in stops], [rgb(c)[i] ** (1 / 2.2) for _, c in stops]) for i in range(3)], -1); heat = np.clip(X * 1.0 - np.minimum(inn, 26) / 26 * 0.30 + 0.12, 0, 1); c = lerp(heat, [(0, '#ffd424'), (0.20, '#ffb012'), (0.45, '#ff7c0c'), (0.72, '#ea400e'), (1, '#bb130b')])
    edge = np.clip(1 - np.abs(inn - line * 0.6) / (line * 0.75), 0, 1)[..., None] * (b[..., None] > 0.5); c = c * (1 - edge) + np.array([1.0, 0.97, 0.80]) * edge; o = np.dstack([np.clip(c, 0, 1), s])
    Image.fromarray((o * 255 + 0.5).astype('u1'), 'RGBA').resize((W, H), Image.LANCZOS).save(f); return f

BOX = {'front': (-0.665, -0.255, 0.07, 0.46), 'back': (0.015, 0.625, 0.10, 0.47), 'top': (-0.665, -0.255, -0.33, 0.33), 'rtop': (0.015, 0.625, -0.33, 0.33)}
def art():
    return dict(front=flames('front', 820, 780, [(.16, .08, .80, .20, .03), (.36, .24, .97, .20, -.04), (.58, .46, .90, .19, .05), (.78, .74, .62, .17, -.03)], .10),
        back=flames('back', 1220, 740, [(.14, .10, .55, .17, .03), (.32, .22, .90, .20, -.05), (.52, .42, .72, .17, .05), (.70, .64, .60, .16, -.04), (.88, .86, .36, .13, .02)], .035),
        top=flames('top', 820, 1320, [(.07, .05, .70, .11, .01), (.21, .18, .92, .13, .03), (.37, .35, .76, .12, -.02), (.50, .50, .98, .13, 0), (.63, .65, .76, .12, .02), (.79, .82, .92, .13, -.03), (.93, .95, .70, .11, -.01)], .12),
        rtop=flames('rtop', 1220, 1320, [(.07, .05, .62, .10, .01), (.20, .16, .88, .12, .03), (.80, .84, .88, .12, -.03), (.93, .95, .62, .10, -.01)], .03))

def paint():
    A = art()
    def make(n):
        x, y, z = n.xyz(); g = n.new('ShaderNodeNewGeometry'); _, ny, nz = n.xyz(g.outputs['Normal']); up = n.map(nz, 0.62, 0.80); back = n.math('GREATER_THAN', y, -0.1); col = None
        def lay(k, across):
            y0, y1, a0, a1 = BOX[k]; return n.img(A[k], n.vec(n.map(y, y0, y1, smooth=False), n.map(across, a0, a1, smooth=False), 0))
        L = {k: lay(k, x if 'top' in k else z) for k in A}; mix = lambda a, b, f: (n.mix(a[0], b[0], f), n.math('ADD', n.mul(a[1], n.math('SUBTRACT', 1.0, f)), n.mul(b[1], f)))
        F = mix(mix(L['front'], L['top'], up), mix(L['back'], L['rtop'], up), back); face = n.mul(n.mul(back, n.map(ny, -0.55, -0.80)), n.map(n.math('ABSOLUTE', x), 0.212, 0.196)); black = n.mix('#08090c', '#141722', n.noise(0.0025, 1)); return dict(col=n.mix(black, F[0], n.mul(F[1], n.math('SUBTRACT', 1.0, face))), gloss=0.94)
    return mat('paint', make=make, texel=1.0)
def M():
    """what the rest of it's made of"""
    return dict(chrome=mat('chrome', '#dfe3e8', 0.93, metal=True), dark=mat('dark plastic', '#17181b', 0.28), rubber=mat('rubber', '#121214', 0.10), frame=mat('frame', '#1c1e22', 0.4), red=mat('red lens', '#c4140f', 0.92, texel=1.3), amber=mat('amber lens', '#ff8a12', 0.9, texel=1.3), lens=mat('lamp', '#f3f6ee', 0.95, texel=1.5))

# ------------------------------------------------------------------ smooth bodywork: the detailed skin off a distance, and a light one of the same shape lying exactly on it (its points put back on the true surface, and lit by the true surface's own slope)
def blocky(c, h, r, n):
    """a box's six sides as neat rows of squares, closest together round its corners: a start for the light one of something flat and round-edged (thinning one out left it with a corner gone)"""
    ax = [sorted({round(s * (q - k * r), 6) for s in (-1, 1) for k in (0, 0.45, 1.0)} | {round(-(q - r) + 2 * (q - r) * i / j, 6) for i in range(1, j)}) for q, j in zip(h, n)]; V, F, I = [], [], {}
    def at(p):
        k = tuple(round(x, 5) for x in p)
        if k not in I: I[k] = len(V); V.append(tuple(a + b for a, b in zip(p, c)))
        return I[k]
    for d in range(3):
        a, b = (d + 1) % 3, (d + 2) % 3
        for s in (-1, 1):
            for i in range(len(ax[a]) - 1):
                for j in range(len(ax[b]) - 1):
                    f = []
                    for u, v in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)): p = [0, 0, 0]; p[d] = s * h[d]; p[a] = ax[a][u]; p[b] = ax[b][v]; f.append(at(p))
                    F.append(tuple(f if s > 0 else f[::-1]))
    return V, F
def shell(name, fn, lo, hi, m, res=120, tris=1500, fine=None, start=None):
    o = sdf(name, fine or fn, lo, hi, m, res)
    if start: q = mesh(name + '_lo', *start, m)
    else:
        q = sdf(name + '_lo', fn, lo, hi, m, min(res, 100)); have = len(q.data.polygons) * (1 if len(q.data.polygons[0].vertices) == 3 else 2)
        d = q.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris / have); d.use_collapse_triangulate = True; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.modifiers.clear(); q.data = me
    P = pts(q); e = 4e-4
    def slope(P): return np.stack([fn(P + np.eye(3)[i] * e) - fn(P - np.eye(3)[i] * e) for i in range(3)], -1) / (2 * e)
    for _ in range(4): G = slope(P); P = P - G * (fn(P) / np.maximum((G * G).sum(1), 0.05))[:, None]
    setpts(q, P); G = slope(P); G /= np.maximum(np.linalg.norm(G, axis=1, keepdims=True), 1e-6)
    for p in q.data.polygons: p.use_smooth = True
    q.data.normals_split_custom_set_from_vertices([tuple(g) for g in G]); LOW[o.name] = q; return o
def _dupe(o, nm): q = o.copy(); q.data = o.data.copy(); q.name = nm; bpy.context.scene.collection.objects.link(q); return q

def disc(P, c, r, half, k=0.02):
    """a fat round-edged disc on an axle (along x)"""
    q = np.stack([np.linalg.norm(P[:, 1:] - np.asarray(c)[1:], axis=1) - r + k, np.abs(P[:, 0] - c[0]) - half + k], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - k
def mirror(P): return np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
def front(P):
    P = mirror(P); J, C = S.join, S.cut
    d = S.box(P, (0, -0.445, 0.245), (0.150, 0.165, 0.115), 0.075); d = J(0.05, d, S.egg(P, (0, -0.555, 0.235), (0.135, 0.105, 0.135))); d = J(0.05, d, S.rod(P, (0, -0.44, 0.33), (0, -0.375, 0.385), 0.085, 0.052))
    d = J(0.045, d, disc(P, (FX, FY, FR), 0.182, 0.083, 0.035)); d = C(0.012, d, disc(P, (FX + 0.04, FY, FR), 0.151, 0.125, 0.02)); d = C(0.01, d, P[:, 2] - 0.095)
    return d
def back(P):
    P = mirror(P); J, C = S.join, S.cut
    d = S.box(P, (0, 0.315, 0.270), (0.185, 0.265, 0.145), 0.065); d = J(0.05, d, disc(P, (RX, RY, RR), 0.212, 0.078, 0.036)); d = J(0.05, d, S.box(P, (0, 0.10, 0.215), (0.215, 0.07, 0.10), 0.05))
    d = C(0.012, d, disc(P, (RX + 0.045, RY, RR), 0.177, 0.125, 0.02)); return C(0.01, d, P[:, 2] - 0.115)
def grooves(fn, L):
    """fn with fine shut-lines cut in it: L = [f(P) -> how far off the line]"""
    def go(P):
        d = fn(P)
        for f in L: d = d + 0.0032 * np.exp(-(f(P) / 0.0022) ** 2)
        return d
    return go

@thing('sc-shell', set='scooter', tex=1024, tris=5200, origin=O, view=(-125, 16), ao=0.62, cage=0.012, unwrap=50)
def sc_shell():
    p = paint(); m = M()
    shell('front', front, (-0.34, -0.68, 0.06), (0.34, -0.24, 0.48), p, 150, 2300, grooves(front, [lambda P: P[:, 2] - 0.335 + (P[:, 1] + 0.42) * 0.35 + 9 * (np.abs(P[:, 0]) > 0.13)]))
    shell('back', back, (-0.35, 0.0, 0.08), (0.35, 0.65, 0.46), p, 150, 2500, grooves(back, [lambda P: P[:, 2] - 0.372, lambda P: P[:, 1] - 0.175 + 9 * (P[:, 2] < 0.372)]))
    # the running boards down each side of the floor, painted, with a strip of chrome along them
    for s in (-1, 1):
        shell(f'sill{s}', lambda P, s=s: S.box(P, (s * 0.222, -0.10, 0.120), (0.030, 0.205, 0.028), 0.022), (s * 0.222 - 0.05, -0.33, 0.07), (s * 0.222 + 0.05, 0.13, 0.17), mat('gloss black', '#0a0b0e', 0.92), 90, 120); same(box(f'strip{s}', (0.004, 0.30, 0.006), m['chrome'], (s * 0.2525, -0.10, 0.120)))
    # vents in its bonnet and cowl: three slots each side
    for s in (-1, 1):
        for i in range(3): onto(box(f'v{s}{i}', (0.012, 0.050, 0.008), m['dark'], (s * 0.1845, 0.16 + i * 0.0, 0.225 + i * 0.022), r=0.003))

def lamp(nm, at, r, m, lens, look=-1, rim=None):
    """a round lamp, facing the front (-1) or the back (1)"""
    q = rim or m['chrome']; R = (90 if look < 0 else -90, 0, 0)
    place(lathe(nm + 'r', [(0, -0.018), (r * 0.80, -0.018), (r * 1.05, -0.004), (r * 1.16, 0.004), (r * 1.10, 0.0105), (r * 0.94, 0.0095)], q, 48, 18), at, R); place(lathe(nm + 'l', [(r * 0.96, 0.006), (r * 0.80, 0.0145), (r * 0.45, 0.0195), (0, 0.0215)], lens, 48, 18), at, R)
    return at

@thing('sc-base', set='scooter', tex=512, tris=7000, origin=O, view=(-35, 14), ao=0.75, cage=0.010)
def sc_base():
    m = M(); c, dk = m['chrome'], m['dark']
    # the floor, and a ribbed mat on it
    mat_ = mat('mat', make=lambda n: (lambda x, y, z: dict(col='#1b1c1f', gloss=0.16, bump=n.bump(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', x, 0.018)), 0.5)), 0.10, 0.30), 0.0018)))(*n.xyz()))
    box('floor', (0.40, 0.44, 0.030), dk, (0, -0.10, 0.118), r=0.010); box('mat', (0.375, 0.40, 0.010), mat_, (0, -0.10, 0.136), r=0.004)
    box('under', (0.26, 0.86, 0.05), m['frame'], (0, -0.03, 0.105), r=0.012)
    for y, x, r in ((FY, FX, 0.017), (RY, RX, 0.021)): place(cyl(f'axle{y}', r, r, x * 2 - 0.05, m['frame'], (0, 0, 0), seg=24, lo=8), (-x + 0.025, y, FR if y < 0 else RR), (0, 90, 0))
    # its face: a chrome mouth with bars, two round lamps, indicators
    def oval(a, b, n=40, p=2.6): return [(math.copysign(abs(math.cos(t)) ** (2 / p), math.cos(t)) * a, math.copysign(abs(math.sin(t)) ** (2 / p), math.sin(t)) * b) for t in [i / n * TAU for i in range(n)]]
    slab('grille', oval(0.083, 0.036), 0.020, c, (0, -0.652, 0.205), (-6, 0, 0), bevel=0.0065, seg=4, lo=1, holes=[oval(0.070, 0.0245)]); slab('mouth', oval(0.073, 0.027), 0.006, mat('hole', '#050506', 0.05), (0, -0.648, 0.205), (-6, 0, 0))
    for i in range(7): x = (i - 3) * 0.0195; h = 0.046 * (1 - (abs(x) / 0.074) ** 3) ** 0.4; place(cyl(f'bar{i}', 0.0032, 0.0032, h, c, (0, 0, -h / 2), seg=12, lo=5), (x, -0.656, 0.205), (-6, 0, 0))
    for s in (-1, 1): lamp(f'head{s}', (s * 0.094, -0.632, 0.292), 0.034, m, m['lens'], -1); lamp(f'ind{s}', (s * FX, FY - 0.176, 0.205), 0.015, m, m['amber'], -1); lamp(f'tail{s}', (s * 0.150, 0.583, 0.322), 0.027, m, m['red'], 1); lamp(f'rind{s}', (s * RX, RY + 0.202, 0.215), 0.016, m, m['amber'], 1)
    # bumpers: a chrome bar round the front, and one across the back
    tube('bumper', [(-0.215, -0.612, 0.120), (-0.17, -0.668, 0.120), (-0.07, -0.692, 0.120), (0.07, -0.692, 0.120), (0.17, -0.668, 0.120), (0.215, -0.612, 0.120)], 0.0125, c, 20, 8, 8, 3)
    tube('bumper2', [(-0.20, 0.600, 0.150), (-0.14, 0.624, 0.150), (0.14, 0.624, 0.150), (0.20, 0.600, 0.150)], 0.0125, c, 20, 8, 8, 2)
    for s in (-1, 1): place(cyl(f'stay{s}', 0.008, 0.008, 0.08, m['frame'], seg=12, lo=5), (s * 0.09, -0.615, 0.120), (90, 0, 0)); place(cyl(f'stay2{s}', 0.008, 0.008, 0.07, m['frame'], seg=12, lo=5), (s * 0.09, 0.555, 0.150), (-90, 0, 0))
    # two exhausts coming out from under and turned up at the ends, black inside
    for s in (-1, 1):
        x = s * 0.092; tube(f'pipe{s}', [(x, 0.42, 0.105), (x, 0.56, 0.105), (x, 0.655, 0.120), (x, 0.735, 0.165)], [0.021, 0.021, 0.024, 0.030], c, 28, 12, 8, 3, caps=False)
        a = 25; place(lathe(f'end{s}', [(0.0305, -0.004), (0.0335, 0.0015), (0.0300, 0.005), (0.0255, 0.001), (0.0245, -0.03), (0, -0.031)], c, 40, 14), (x, 0.735, 0.165), (-90 + a, 0, 0)); place(cyl(f'soot{s}', 0.0243, 0.0243, 0.002, mat('soot', '#060505', 0.03), seg=28, lo=12), (x, 0.7345 - 0.020, 0.165 - 0.0095), (-90 + a, 0, 0))
    # its number plate
    pl = svg('plate_scooter', 520, 111, '<rect width="520" height="111" rx="10" fill="#f6c71a"/><rect x="5" y="5" width="510" height="101" rx="7" fill="none" stroke="#1a1a1a" stroke-width="3"/><text x="260" y="88" font-family="Liberation Sans" font-weight="700" font-size="88" letter-spacing="6" text-anchor="middle" fill="#0d0d0d">FL4 MES</text>')
    pm = mat('plate', make=lambda n: dict(col=n.img(pl)[0], gloss=0.55), texel=2.6); box('plate', (0.200, 0.006, 0.043), mat('plate back', '#e9bd18', 0.5), (0, 0.5905, 0.222), r=0.002); same(mesh('platef', [(0.100, 0.5940, 0.2005), (-0.100, 0.5940, 0.2005), (-0.100, 0.5940, 0.2435), (0.100, 0.5940, 0.2435)], [(0, 1, 2, 3)], pm, None, [(0, 0), (1, 0), (1, 1), (0, 1)]))
    # a little wing over the back
    slab('wing', [(-0.235, 0), (0.235, 0), (0.235, 0.011), (-0.235, 0.011)], 0.085, c, (0, 0.590, 0.478), (-14, 0, 0), bevel=0.0045, seg=3)
    for s in (-1, 1): slab(f'wend{s}', [(-0.052, -0.022), (0.050, -0.022), (0.058, 0.030), (-0.030, 0.022)], 0.005, dk, (s * 0.2365, 0.590, 0.482), (0, 0, 90), bevel=0.0015); slab(f'wleg{s}', [(-0.020, 0), (0.024, 0), (0.030, 0.082), (0.000, 0.082)], 0.008, dk, (s * 0.115, 0.560, 0.398), (0, 0, 90), bevel=0.002)
    # a chequered flag on a whippy pole
    tube('pole', [(-0.215, 0.545, 0.36), (-0.218, 0.552, 0.80), (-0.222, 0.572, 1.18), (-0.228, 0.604, 1.52)], [0.0045, 0.0036, 0.0030, 0.0022], mat('pole', '#e8e8e4', 0.5), 12, 5, 8, 3); ball('knob', 0.0075, c, (-0.228, 0.605, 1.525), sub=3, lo=1); place(lathe('foot', [(0, 0), (0.016, 0), (0.014, 0.012), (0.007, 0.030), (0, 0.030)], c, 32, 10), (-0.215, 0.544, 0.348))
    fl = mat('chequers', make=lambda n: dict(col=n.mix('#f4f4f0', '#0c0c0e', _cheq(n)), gloss=0.12), texel=1.6)
    def flag(u, v): x = u * 0.30; return -0.226 + 0.014 * np.sin(u * 7.5) * u + 0 * v, 0.594 + x, 1.505 - 0.012 * u - (0.5 + (v - 0.5) * (1 - 0.55 * u)) * 0.185 - 0.05 * u * u
    same(grid('flag', flag, 10, 4, fl, smooth=180)); same(grid('flagb', lambda u, v: (lambda p: (p[0] + 0.0012, p[1], p[2]))(flag(u, 1 - v)), 10, 4, fl, smooth=180))      # (and its other side, chequered too)
def _cheq(n):
    u, v, _ = n.xyz(n.uv()); a = n.math('FLOOR', n.mul(u, 8.0)); b = n.math('FLOOR', n.mul(v, 5.0)); return n.math('GREATER_THAN', n.math('FRACT', n.mul(n.add(a, b), 0.5)), 0.25)

# ------------------------------------------------------------------ the seat: red, quilted in diamonds with a button in each corner, white piping
def quilt(a, b, w=0.066, h=0.082):
    """how far it's pulled in, 0 (the middle of a diamond) to 1 (on a stitch or a button)"""
    u, v = a / w + b / h, a / w - b / h; fu, fv = np.abs(u - np.round(u)), np.abs(v - np.round(v)); q = np.minimum(fu, fv); st = np.exp(-(q / 0.055) ** 2) * 0.75 + (0.5 - q) ** 2 * 1.2; bt = np.exp(-((fu * fu + fv * fv) / 0.012)); return st * 0.55 + bt * 0.75
@thing('sc-seat', set='scooter', tex=512, tris=3600, origin=O, view=(-28, 20), ao=0.7, cage=0.010)
def sc_seat():
    m = M(); c = m['chrome']; red = mat('red leather', make=lambda n: dict(col=n.mix('#b3141a', '#8e0d14', n.noise(0.03, 3)), gloss=n.map(n.noise(0.004, 2), 0.3, 0.7, 0.42, 0.56), bump=n.bump(n.voronoi(0.0028), 0.00022)), texel=1.2); pipe = mat('piping', '#efe9dc', 0.35); T = 11
    cush = lambda P: S.box(P, (0, 0.215, 0.530), (0.228, 0.222, 0.046), 0.040); cq = lambda P: cush(P) + 0.0075 * quilt(P[:, 0], P[:, 1] - 0.215) * np.clip((P[:, 2] - 0.545) / 0.02, 0, 1) * np.clip((0.198 - np.abs(P[:, 0])) / 0.02, 0, 1) * np.clip((0.192 - np.abs(P[:, 1] - 0.215)) / 0.02, 0, 1)
    shell('cushion', cush, (-0.25, -0.03, 0.47), (0.25, 0.46, 0.59), red, 170, 0, cq, start=blocky((0, 0.215, 0.530), (0.228, 0.222, 0.046), 0.040, (5, 5, 1)))
    R = np.array(Euler((math.radians(-T), 0, 0)).to_matrix()); C = np.array((0, 0.452, 0.780)); at = lambda P: (P - C) @ R
    def bk(P): q = at(P); w = 0.222 - 0.045 * np.clip((q[:, 2] - 0.02) / 0.24, 0, 1) ** 2; return S.box(np.stack([q[:, 0] * 0.222 / w, q[:, 1] - 0.018 * np.clip(np.abs(q[:, 0]) / 0.22, 0, 1) ** 2 * -1.0, q[:, 2]], 1), (0, 0, 0), (0.222, 0.044, 0.245), 0.040)
    def bq(P): q = at(P); return bk(P) + 0.0075 * quilt(q[:, 0], q[:, 2]) * np.clip((-q[:, 1] - 0.005) / 0.02, 0, 1) * np.clip((0.180 - np.abs(q[:, 0])) / 0.02, 0, 1) * np.clip((0.212 - np.abs(q[:, 2])) / 0.02, 0, 1)
    shell('rest', bk, (-0.25, 0.34, 0.50), (0.25, 0.58, 1.06), red, 180, 900, bq)
    # piping round the edges
    pt = [(-0.224, 0.0), (-0.224, 0.41), (-0.200, 0.434), (0.200, 0.434), (0.224, 0.41), (0.224, 0.02), (0.200, -0.004), (-0.200, -0.004)]; onto(tube('pipe1', [(x, y, 0.548) for x, y in pt], 0.0042, pipe, 8, 4, 8, 3, closed=True))
    def edge(a): t = a * TAU; x, z = math.copysign(abs(math.cos(t)) ** 0.28, math.cos(t)) * 0.214, math.copysign(abs(math.sin(t)) ** 0.28, math.sin(t)) * 0.237; w = 0.222 - 0.045 * max(0, min(1, (z - 0.02) / 0.24)) ** 2; q = R @ np.array((x * w / 0.222, -0.030, z)) + C; return tuple(q)
    onto(tube('pipe2', [edge(i / 40) for i in range(40)], 0.0042, pipe, 8, 4, 3, 1, closed=True))
    # pan, post, its lever, the bar up its back
    box('pan', (0.40, 0.38, 0.018), m['dark'], (0, 0.215, 0.478), r=0.006); place(lathe('post', [(0, 0), (0.060, 0), (0.060, 0.008), (0.034, 0.022), (0.030, 0.045), (0.027, 0.085), (0, 0.085)], c, 40, 14), (0, 0.235, 0.395)); tube('lever', [(0.10, 0.12, 0.468), (0.21, 0.10, 0.466), (0.262, 0.095, 0.476)], 0.005, c, 12, 5, 6, 2); ball('lk', 0.012, m['rubber'], (0.266, 0.094, 0.477), (1.5, 1, 1), sub=3, lo=1)
    for s in (-1, 1): tube(f'spine{s}', [(s * 0.12, 0.40, 0.475), (s * 0.12, 0.475, 0.490), (s * 0.12, 0.515, 0.570), (s * 0.12, 0.548, 0.74)], 0.0105, c, 16, 7, 8, 3)
    # arms: a chrome bend up from the pan, a black pad on the end of it
    for s in (-1, 1):
        tube(f'arm{s}', [(s * 0.19, 0.33, 0.478), (s * 0.262, 0.335, 0.482), (s * 0.278, 0.345, 0.55), (s * 0.278, 0.350, 0.66), (s * 0.278, 0.325, 0.712), (s * 0.278, 0.26, 0.718)], 0.0115, c, 18, 7, 8, 3)
        shell(f'pad{s}', lambda P, s=s: S.box(P, (s * 0.278, 0.185, 0.734), (0.028, 0.130, 0.018), 0.017), (s * 0.278 - 0.04, 0.04, 0.70), (s * 0.278 + 0.04, 0.33, 0.77), m['rubber'], 90, 120)

# ------------------------------------------------------------------ the tiller
@thing('sc-tiller', set='scooter', tex=512, tris=8500, origin=O, view=(-150, 24), ao=0.72, cage=0.008)
def sc_tiller():
    m = M(); c, dk, rb = m['chrome'], m['dark'], m['rubber']; p = mat('gloss black', '#0a0b0e', 0.92)
    place(lathe('boot', [(0.056, -0.030), (0.058, -0.020)] + [(0.050 - i * 0.0035 + (0.006 if i % 2 else 0), -0.010 + i * 0.011) for i in range(8)] + [(0.024, 0.082), (0, 0.082)], rb, 48, 16), O)
    lathe('column', [(0.0205, 0.06), (0.0205, 0.47), (0, 0.47)], p, 40, 14); lathe('collar', [(0.0215, 0.150), (0.0285, 0.152), (0.0300, 0.160), (0.0285, 0.168), (0.0215, 0.170)], c, 40, 14); lathe('collar2', [(0.0215, 0.405), (0.0290, 0.408), (0.0305, 0.420), (0.0290, 0.432), (0.0215, 0.435)], c, 40, 14)
    # the pod: black, its face turned up to you, with a chrome ring round the dial (the game puts the speed in it) and three buttons and a key
    T = -28; R = np.array(Euler((math.radians(T), 0, 0)).to_matrix()); C = np.array((0, 0.012, 0.535)); pod = lambda P: S.join(0.03, S.box((P - C) @ R, (0, 0, 0), (0.108, 0.070, 0.030), 0.027), S.rod(P, (0, 0, 0.45), (0, 0.004, 0.51), 0.032, 0.05)); shell('pod', pod, (-0.13, -0.09, 0.41), (0.13, 0.11, 0.63), p, 110, 620)
    on = lambda x, y, z: tuple(R @ np.array((x, y, z)) + C); tilt = (T, 0, 0)
    place(lathe('dial', [(0.0400, 0.026), (0.0420, 0.034), (0.0395, 0.0385), (0.0350, 0.0370), (0.0345, 0.0325)], c, 56, 22), on(0, 0.004, 0), tilt); place(cyl('face', 0.0352, 0.0352, 0.0335, mat('dial face', '#0b1118', 0.6), seg=48, lo=20), on(0, 0.004, 0), tilt)
    for i, k in enumerate(('#e12a1e', '#2fbf4a', '#2a7de0')): place(cyl(f'btn{i}', 0.0062, 0.0056, 0.0360, mat('btn' + k, k, 0.6), seg=20, lo=8, bevel=0.001), on(0.066, 0.026 - i * 0.023, 0), tilt)
    place(cyl('lock', 0.0100, 0.0100, 0.0330, c, seg=28, lo=10, bevel=0.0012), on(-0.066, 0.014, 0), tilt); box('key', (0.0030, 0.016, 0.026), c, on(-0.066, 0.014, 0.046), tilt, r=0.0012); torus('ring', 0.0095, 0.0011, c, on(-0.066, 0.014, 0.066), (T, 0, 90), 24, 8, (10, 4))
    # handlebars: out, back and round to where your hands go, fat red grips on them, a lever in front of each
    red = mat('grip', make=lambda n: (lambda x, y, z: dict(col='#b0161a', gloss=0.3, bump=n.bump(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('DIVIDE', x, 0.0085)), 0.5)), 0.1, 0.35), 0.0016)))(*n.xyz()))
    for s in (-1, 1):
        tube(f'bar{s}', [(s * 0.05, -0.012, 0.500), (s * 0.105, -0.022, 0.512), (s * 0.150, -0.004, 0.538), (s * 0.185, 0.022, 0.553), (s * 0.300, 0.048, 0.556)], 0.0112, c, 20, 8, 8, 3); a, b = np.array((s * 0.192, 0.0238, 0.5534)), np.array((s * 0.304, 0.0490, 0.5562)); d = b - a; L = float(np.linalg.norm(d)); turn = upto(d / L)
        place(lathe(f'grip{s}', [(0, 0), (0.0195, 0), (0.0205, 0.003), (0.0195, 0.007), (0.0165, 0.010), (0.0178, 0.03), (0.0178, 0.075), (0.0168, 0.104), (0.0195, 0.108), (0.0200, 0.114), (0.0170, 0.119), (0, 0.120)], red, 32, 12), tuple(a), turn); place(cyl(f'cap{s}', 0.012, 0.009, 0.006, c, seg=24, lo=10, bevel=0.002), tuple(a + d / L * 0.1185), turn)
        tube(f'lev{s}', [(s * 0.160, -0.022, 0.538), (s * 0.200, -0.030, 0.536), (s * 0.262, -0.016, 0.537), (s * 0.292, -0.010, 0.532)], [0.006, 0.0055, 0.0062, 0.0075], c, 14, 6, 8, 3)
        # mirrors: round, on thin stalks
        tube(f'stalk{s}', [(s * 0.165, 0.010, 0.548), (s * 0.190, -0.012, 0.610), (s * 0.245, -0.022, 0.668), (s * 0.268, -0.022, 0.690)], 0.0042, c, 12, 5, 8, 3); place(lathe(f'mir{s}', [(0, -0.017), (0.018, -0.016), (0.037, -0.008), (0.0445, 0.001), (0.0435, 0.0045), (0.0405, 0.0040)], c, 48, 18), (s * 0.292, -0.020, 0.715), (-82, 0, s * -7)); place(cyl(f'glass{s}', 0.0412, 0.0412, 0.0028, mat('mirror', '#c9d6de', 0.97, metal=True), seg=48, lo=18), (s * 0.292, -0.020, 0.715), (-82, 0, s * -7))
    # a brass bulb horn, clamped on the left of the bars
    br = mat('brass', '#d8a838', 0.88, metal=True); hx = 0.128
    place(lathe('horn', [(0.0060, 0), (0.0065, 0.060), (0.0085, 0.085), (0.0150, 0.108), (0.0300, 0.124), (0.0345, 0.1265), (0.0335, 0.1285), (0.0130, 0.106), (0, 0.100)], br, 40, 14), (hx, -0.030, 0.560), (90, 0, 6)); place(ball('bulb', 0.0225, rb, (0, 0, 0), (1, 1, 1.35), sub=3, lo=2), (hx - 0.002, 0.004, 0.560), (90, 0, 6)); box('clamp', (0.014, 0.018, 0.030), dk, (hx, -0.024, 0.543), r=0.003)
    # the basket on the front: wire, with a present and a sprig of holly in it
    w = mat('wire', '#eceef0', 0.7); X, Y0, Y1, Z0, Z1 = 0.150, -0.300, -0.075, 0.235, 0.415
    def hoop(z, k, r): a, y0, y1 = X * k, (Y0 + Y1) / 2 - (Y1 - Y0) / 2 * k, (Y0 + Y1) / 2 + (Y1 - Y0) / 2 * k; q = 0.03; return tube(f'hoop{z:.3f}', [(-a, y0 + q, z), (-a, y1 - q, z), (-a + q, y1, z), (a - q, y1, z), (a, y1 - q, z), (a, y0 + q, z), (a - q, y0, z), (-a + q, y0, z)], r, w, 10, 5, 5, 1, closed=True)
    hoop(Z1, 1.0, 0.0050); hoop((Z0 + Z1) / 2 + 0.03, 0.955, 0.0022); hoop(Z0 + 0.055, 0.915, 0.0022); hoop(Z0, 0.87, 0.0034); wires = []
    def wire(nm, a, b): d = Vector(b) - Vector(a); L = d.length; return place(cyl(nm, 0.0018, 0.0018, L, w, seg=8, lo=3), a, upto(d / L))
    ym = (Y0 + Y1) / 2; hy = (Y1 - Y0) / 2
    for i in range(9):
        t = (i - 4) / 4.6
        for s in (-1, 1): wire(f'wf{i}{s}', (t * X * 0.87, ym + s * hy * 0.87, Z0), (t * X, ym + s * hy, Z1))
        if i not in (0, 8): wire(f'wb{i}', (t * X * 0.87, ym - hy * 0.87, Z0), (t * X * 0.87, ym + hy * 0.87, Z0))
    for i in range(7):
        t = (i - 3) / 3.7
        for s in (-1, 1): wire(f'ws{i}{s}', (s * X * 0.87, ym + t * hy * 0.87, Z0), (s * X, ym + t * hy, Z1))
    box('hang', (0.10, 0.052, 0.012), dk, (0, -0.045, 0.395), r=0.003); box('hang2', (0.05, 0.052, 0.012), dk, (0, -0.045, 0.262), r=0.003)
    pr = mat('present', make=lambda n: (lambda x, y, z: dict(col=n.mix('#1d7a3c', '#f3efe2', n.math('GREATER_THAN', n.math('FRACT', n.math('DIVIDE', n.add(x, z), 0.030)), 0.62)), gloss=0.5))(*n.xyz())); rib = mat('ribbon', '#d01c22', 0.55); box('gift', (0.150, 0.115, 0.095), pr, (-0.035, -0.190, 0.290), (0, 0, 9), r=0.002, lo=0); box('rb1', (0.152, 0.018, 0.097), rib, (-0.035, -0.190, 0.290), (0, 0, 9), r=0.001, lo=0); box('rb2', (0.018, 0.117, 0.097), rib, (-0.035, -0.190, 0.290), (0, 0, 9), r=0.001, lo=0)
    for s in (-1, 1): torus(f'bow{s}', 0.017, 0.0048, rib, (-0.035 + s * 0.017, -0.190, 0.347), (80, 0, 9 + s * 12), 28, 10, (12, 5))
    ball('knot', 0.0080, rib, (-0.035, -0.190, 0.342), sub=3, lo=1)
    # fluffy dice on a string from the right-hand mirror
    fluff = mat('fluff', make=lambda n: dict(col=n.mix('#f5f1ea', '#d9d3c8', n.noise(0.004, 3)), gloss=0.03, bump=n.bump(n.noise(0.0035, 3), 0.0022)), texel=1.4); dot = mat('dots', '#141414', 0.05)
    for i, (x, y, z, a) in enumerate(((-0.232, -0.047, 0.585, 20), (-0.262, -0.036, 0.553, -28))):
        E = Euler((math.radians(12 * (1 - 2 * i)), math.radians(9), math.radians(a))).to_matrix(); e = np.array(E); f = lambda P, x=x, y=y, z=z, e=e: S.box((P - np.array((x, y, z))) @ e, (0, 0, 0), (0.024,) * 3, 0.009); shell(f'die{i}', f, (x - 0.045, y - 0.045, z - 0.045), (x + 0.045, y + 0.045, z + 0.045), fluff, 64, 90, lambda P, f=f: f(P) + 0.0012 * noise(P, 0.004, i, 2))
        tube(f'cord{i}', [(-0.268, -0.022, 0.690), ((-0.268 + x) / 2 - 0.004, -0.034, (0.690 + z + 0.024) / 2), (x, y, z + 0.022)], 0.0012, dk, 6, 3, 6, 2); N1 = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]; sp = [[(0, 0)], [(-.5, -.5), (.5, .5)], [(-.55, -.55), (0, 0), (.55, .55)], [(-.5, -.5), (.5, .5), (-.5, .5), (.5, -.5)], [(-.5, -.5), (.5, .5), (-.5, .5), (.5, -.5), (0, 0)], [(-.5, -.55), (-.5, 0), (-.5, .55), (.5, -.55), (.5, 0), (.5, .55)]]
        for j, k in enumerate(N1):
            k = Vector(k); u = k.orthogonal().normalized(); v = k.cross(u)
            for a1, b1 in sp[(j + i * 2) % 6]: q = k * 0.0225 + (u * a1 + v * b1) * 0.023; onto(ball(f'd{i}{j}{a1}{b1}', 0.0042, dot, tuple(E @ q + Vector((x, y, z))), sub=2, lo=1))

# ------------------------------------------------------------------ a wheel: a fat tyre with a chunky tread on a deep chrome five-spoke
@thing('sc-wheel', set='scooter', tex=512, tris=1500, origin=O, view=(-70, 12), ao=0.8, cage=0.006, unwrap=55)
def sc_wheel():
    m = M(); W = 0.0585; r = RR; rb = m['rubber']; c = m['chrome']
    tyre = lathe('tyre', [(0.094, -W + 0.012), (0.100, -W + 0.004), (0.118, -W), (0.134, -W + 0.003), (0.1445, -W + 0.013), (0.1490, -W + 0.030), (r, 0), (0.1490, W - 0.030), (0.1445, W - 0.013), (0.134, W - 0.003), (0.118, W), (0.100, W - 0.004), (0.094, W - 0.012)], rb, 128, 28, smooth=50)
    for i in range(30):
        a = i / 30 * TAU
        for s in (-1, 1): b = a + (0.5 * TAU / 30 if s > 0 else 0); q = box(f't{i}{s}', (0.021, 0.046, 0.006), rb, (0, 0, 0), r=0.0015); place(q, O, (0, 0, 24 * s)); place(q, (0.1478, 0, s * 0.023), (90, 0, 90)); place(q, O, (0, 0, math.degrees(b))); onto(q)
    onto(torus('line', 0.124, 0.0016, mat('white line', '#e9e6dc', 0.2), (0, 0, W - 0.0012), seg=96, side=8))
    lathe('rim', [(0.095, -W + 0.012), (0.095, W - 0.010), (0.0985, W - 0.004), (0.0965, W - 0.001), (0.0890, W - 0.006), (0.0860, W - 0.018), (0.0850, 0.004), (0, 0.002)], c, 96, 28)
    dk = mat('hub dark', '#0d0e10', 0.2); place(cyl('well', 0.0845, 0.0845, 0.002, dk, seg=64, lo=24), (0, 0, 0.0022))
    for i in range(5):
        a = i / 5 * TAU; o = slab(f'spoke{i}', [(-0.0135, 0.012), (0.0135, 0.012), (0.0095, 0.052), (0.0165, 0.0865), (-0.0165, 0.0865), (-0.0095, 0.052)], 0.014, c, bevel=0.004, seg=3, lo=1); place(o, (0, 0, 0), (-90, 0, 0)); place(o, (0, 0, 0.034), (0, 0, math.degrees(a)))
    lathe('cap', [(0.024, 0.018), (0.026, 0.040), (0.0225, 0.0475), (0.012, 0.0520), (0, 0.0530)], c, 48, 16); onto(place(lathe('capr', [(0.0155, 0.0505), (0.0155, 0.0535), (0, 0.0545)], mat('cap red', '#c0151a', 0.85), 32, 10), O))
    for i in range(5): a = (i + 0.5) / 5 * TAU; onto(place(cyl(f'nut{i}', 0.0040, 0.0036, 0.006, c, seg=6, lo=6), (math.cos(a) * 0.0195, math.sin(a) * 0.0195, 0.042)))
    # (made lying down, its face up: stood up with its face out to -x)
    for o in list(bpy.context.scene.collection.objects):
        if o.type == 'MESH': o.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'Y')); o.data.update()

@thing('sc-look', set='skip', tex=64, origin=O)
def look():
    """the lot put together, to look at (never packed)"""
    seen = set()
    def add(fn, M0):
        fn()
        for o in list(bpy.context.scene.collection.objects):
            if o.type == 'MESH' and o.name not in seen: o.data.transform(M0); o.data.update(); seen.add(o.name)
    sc_wheel(); W = [o for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in seen]; low = {q.name for q in LOW.values() if not isinstance(q, str)}
    for x, y, r, k in ((-FX, FY, FR, FR / RR), (FX, FY, FR, FR / RR), (-RX, RY, RR, 1), (RX, RY, RR, 1)):
        for o in W:
            if o.name in low: continue
            q = _dupe(o, f'w{x}{y}{o.name}'); q.data.transform(Matrix.Translation((x, y, r)) @ Matrix.Rotation(math.pi if x > 0 else 0, 4, 'Z') @ Matrix.Scale(k, 4)); LOW[q.name] = 'same'
    for o in W: LOW.pop(o.name, None)
    for o in W: bpy.data.objects.remove(o)
    seen |= {o.name for o in bpy.context.scene.collection.objects}
    I = Matrix.Identity(4); add(sc_shell, I); add(sc_base, I); add(sc_seat, I); add(sc_tiller, Matrix.Translation(PIVOT) @ Matrix.Rotation(math.radians(-LEAN), 4, 'X'))

if __name__ == '__main__': make()
