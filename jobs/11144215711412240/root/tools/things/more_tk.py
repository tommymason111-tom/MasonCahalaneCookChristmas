# NAN'S OLD HOUSE, THE BACK HALF: the kitchen, the utility, the conservatory and the garden room (Tewkes Road). What's on the worktops, what's in every
# cupboard, drawer and fridge, and the lights and chairs: each group of things that always goes together is one thing here, so it's one small picture.
from base import *
import base as B

# ------------------------------------------------------------------ short cuts
def low(o, q):
    """q is o's light version"""
    B._drop(o); B._drop(q); LOW.pop(q.name, None); LOW[o.name] = q; return o
def put(L, at=(0, 0, 0), yaw=0, tip=0, roll=0):
    """a list of parts turned (yaw: round the upright) and moved together"""
    for o in L:
        if tip or roll: place(o, rot=(tip, roll, 0))
        place(o, at, (0, 0, yaw))
    return L
def turn(name, prof, m, seg=48, lo=10, arc=250, at=(0, 0, 0), yaw=0, mats=None, smooth=40, loprof=None, squash=None, only=None):
    """turned like lathe(), but only the front `arc` degrees of it (on a shelf nobody sees its back). u: 0.5 at the front, 1 all the way round; v up its height.
    loprof: a simpler outline for the light one. mats: the material of each band (numbers into m), for loprof too if it's a pair of lists"""
    full = arc >= 360; Z = [p[1] for p in prof]; z0, z1 = min(Z), max(Z)
    def make(n, P, nm, MT):
        V, F, U, MI, ring = [], [], [], [], []; A = [math.radians((i / n - 0.5) * arc) for i in range(n + 1)]; sx, sy = squash or (1, 1)
        for r, z in P:
            if r < 1e-6: ring.append([len(V)] * (n + 1)); V.append((0, 0, z))
            else: s = len(V); V += [(math.sin(a) * r * sx, -math.cos(a) * r * sy, z) for a in (A[:-1] if full else A)]; ring.append([s + (i % n if full else i) for i in range(n + 1)])
        vv = lambda z: (z - z0) / max(1e-9, z1 - z0); uu = lambda i: 0.5 + (i / n - 0.5) * arc / 360
        for k in range(len(P) - 1):
            for i in range(n):
                f = []
                for t in ((ring[k][i], uu(i), P[k][1]), (ring[k][i + 1], uu(i + 1), P[k][1]), (ring[k + 1][i + 1], uu(i + 1), P[k + 1][1]), (ring[k + 1][i], uu(i), P[k + 1][1])):
                    if t[0] not in [x[0] for x in f]: f.append(t)
                if len(f) > 2: F.append([t[0] for t in f]); U += [(t[1], vv(t[2])) for t in f]; MI.append(MT[k] if MT else 0)
        o = mesh(nm, V, F, m, None, U); o.data.polygons.foreach_set('material_index', MI); shade(o, smooth); return o
    hm, lm = mats if mats and isinstance(mats[0], (list, tuple)) else (mats, mats if not loprof else None)
    o = make(seg, prof, name, hm); low(o, make(lo, loprof or prof, name + '_lo', lm)); return place(o, at, (0, 0, yaw))
def disc(name, r, m, z=0, at=(0, 0, 0), yaw=0, n=48, lo=10, squash=(1, 1)):
    """a flat round top. UV: the picture's stretched over it, its bottom at the front"""
    def make(k, nm): P = [(math.sin(i / k * TAU), -math.cos(i / k * TAU)) for i in range(k)]; return mesh(nm, [(x * r * squash[0], y * r * squash[1], z) for x, y in P], [list(range(k))], m, None, [(x / 2 + 0.5, y / 2 + 0.5) for x, y in P])
    o = make(n, name); low(o, make(lo, name + '_lo')); return place(o, at, (0, 0, yaw))
def sheet(name, cells, gap=6):
    """several labels on one picture: cells = [(w, h, svg)]. Gives the picture and where each one is on it (u0, u1, v0, v1)"""
    W = sum(c[0] + gap for c in cells); H = max(c[1] for c in cells); x = 0; body = ''; R = []
    for w, h, s in cells: body += f'<svg x="{x}" y="0" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{s}</svg>'; R.append(((x + 1) / W, (x + w - 1) / W, 1 - (h - 1) / H, 1 - 1 / H)); x += w + gap
    return svg(name, W, H, body), R
def lab(name, pic, rect=(0, 1, 0, 1), base='#ffffff', u=(0, 1), v=(0, 1), gloss=0.35, texel=1.5, metal=False, under=None, bump=None):
    """a printed label: the picture (its `rect`) laid over u0..u1, v0..v1 of the shape, `base` everywhere else. under: how shiny the rest of it is"""
    if u[0] > 0: q = (0.5 - u[0]) * 0.66; u = (0.5 - q, 0.5 + q)      # (all of the words where they can be read from the front)
    def make(n):
        x, y, _ = n.xyz(n.uv()); a = n.map(x, u[0], u[1], rect[0], rect[1], False); b = n.map(y, v[0], v[1], rect[2], rect[3], False); c, al = n.img(pic, n.vec(a, b, 0)); on = al
        for op, q, e in (('GREATER_THAN', x, u[0]), ('LESS_THAN', x, u[1]), ('GREATER_THAN', y, v[0]), ('LESS_THAN', y, v[1])):
            if (op == 'GREATER_THAN' and e > 0) or (op == 'LESS_THAN' and e < 1): on = n.mul(on, n.math(op, q, e))
        d = dict(col=n.mix(base, c, on), gloss=n.map(on, 0, 1, under if under is not None else gloss, gloss, False))
        if bump: d['bump'] = n.bump(bump(n, x, y), 0.0012)
        return d
    return mat(name, make=make, texel=texel)
def T(s, x, y, size, fill='#fff', font='Oswald', w=700, a='middle', x2=''): return f'<text x="{x}" y="{y}" text-anchor="{a}" font-family="{font}" font-weight="{w}" font-size="{size}" fill="{fill}" {x2}>{s}</text>'
def rect(x, y, w, h, f, r=0, x2=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {x2}/>'
STEEL = lambda: mat('steel', '#c4c8cc', 0.75, True)
CHROME = lambda: mat('chrome', '#d6dade', 0.92, True)
def ply(name, col, gloss=0.35, k=0.06, size=0.03): return mat(name, make=lambda n: dict(col=n.mix(col, '#000000', n.mul(n.map(n.noise(size, 3), 0.4, 0.75), k)), gloss=gloss))
def ground():
    """a shelf under it all, only for the bake: it darkens the foot of everything stood on it"""
    P = np.concatenate([pts(o) for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in {q.name for q in LOW.values() if not isinstance(q, str)}]); lo, hi = P.min(0), P.max(0)
    onto(mesh('ground', [(lo[0], lo[1], lo[2]), (hi[0], lo[1], lo[2]), (hi[0], hi[1], lo[2]), (lo[0], hi[1], lo[2])], [(0, 1, 2, 3)], mat('ground', '#b8b0a0', 0.1), None))

def liner(m):
    """the drawer's paper lining"""
    return same(mesh('liner', [(-0.234, -0.19, 0.003), (0.234, -0.19, 0.003), (0.234, 0.34, 0.003), (-0.234, 0.34, 0.003)], [(0, 1, 2, 3)], m, None))

def tin(name, lb, at=(0, 0, 0), r=0.0375, h=0.108, yaw=0, lo=9, pull=True):
    """a tin: its paper label round it, steel rims, the lid with its rings and ring-pull"""
    s = STEEL(); b = turn(name, [(r - 0.0012, 0), (r, 0.0012), (r, 0.0035), (r - 0.0012, 0.005), (r - 0.0012, h - 0.005), (r, h - 0.0035), (r, h - 0.0008), (r - 0.0014, h), (r - 0.003, h - 0.0008), (r - 0.003, h - 0.0034)], [lb, s], 60, lo, 250, mats=([1, 1, 1, 0, 1, 1, 1, 1, 1], [1, 0, 1]), loprof=[(r, 0), (r, 0.004), (r, h - 0.004), (r, h)])
    d = disc(name + ' lid', r, s, h, lo=max(8, lo + 1)); L = [b, d]
    for q in (0.86, 0.70): L.append(onto(torus(name + ' ring%d' % (q * 100), r * q, 0.0007, s, (0, 0, h), seg=48, side=8)))
    if pull: L += [onto(torus(name + ' pull', r * 0.27, 0.0011, s, (0, -r * 0.28, h + 0.0012), seg=32, side=8)), onto(box(name + ' tab', (r * 0.2, r * 0.45, 0.0012), s, (0, r * 0.14, h + 0.0014), r=0.0005))]
    return put(L, at, yaw)
def carton(name, w, h, d, front, side, at=(0, 0, 0), yaw=0, top=None, tip=0):
    """a box or a packet: front, two sides and a top (nobody sees its back). front may be a pair: (the front, the side that faces +x)"""
    a, b = w / 2, d / 2; f2 = [front, side, top or side] + ([side])
    V = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, -b, h), (a, -b, h), (a, b, h), (-a, b, h)]; F = [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7)]; q = [(0, 0), (1, 0), (1, 1), (0, 1)]
    o = same(mesh(name, V, F, f2[:3], None, q * 4)); o.data.polygons.foreach_set('material_index', [0, 1, 1, 2]); return put([o], at, yaw, tip)
def _round(U, span, e, hw, hd):
    """round a box with rounded corners (hw x hd half across and deep), U 0..1 going `span` of the way round with its middle at the front: evenly by length, so a label isn't stretched"""
    q = np.logspace(-9, math.log10(math.pi / 4), 400); t = np.unique(np.concatenate([c + k * q for c in (-math.pi, -math.pi / 2, 0, math.pi / 2, math.pi) for k in (-1, 1)])); t = t[(t >= -span / 2) & (t <= span / 2)]
    X = np.sign(np.sin(t)) * np.abs(np.sin(t)) ** e; Y = -np.sign(np.cos(t)) * np.abs(np.cos(t)) ** e; d = np.r_[0, np.cumsum(np.hypot(np.diff(X * hw), np.diff(Y * hd)))]; d /= d[-1]
    return np.interp(U, d, X), np.interp(U, d, Y)

def bag(name, w, h, d, front, side, at=(0, 0, 0), yaw=0, top=0.35, slump=0.004, seed=1):
    """a paper bag of flour or sugar, or a soft packet: full at the bottom, folded in at the top"""
    def fn(U, V):
        cx, cy = _round(U, 1.5 * math.pi, 0.36, w / 2, d / 2); k = np.interp(V, [0, 0.06, 0.6, 0.82, 1], [0.95, 1.0, 1.0, 0.9, top]); x, y, z = cx * w / 2 * np.interp(V, [0, 0.8, 1], [1, 1, 0.94]), cy * d / 2 * k, V * h
        P = np.stack([x, y, z], -1).reshape(-1, 3); n = noise(P, 0.05, seed, 3).reshape(U.shape) * slump; return x + n * 0.3, y + n * np.sign(cy), z
    o = grid(name, fn, 60, 40, [front], lo=(10, 4), smooth=70); return put([o], at, yaw)
def cap(name, r, h, m, at, lo=8): b = min(0.0015, h / 4); return turn(name, [(r - b * 0.4, 0), (r, b * 0.5), (r * 0.985, h - b), (r * 0.985 - b, h), (0, h)], m, 48, lo, 360, at, loprof=[(r, 0), (r * 0.98, h), (0, h)])


# ================================================================== ON THE WORKTOPS
@thing('tk-breadbin', set='tewkes', tex=384, tris=1100, view=(28, 16))
def breadbin():
    """the red roll-top bread bin: arched, its ends with a rolled edge, the lid with a lip and a chrome bar, BREAD in cream"""
    W, D, H = 0.374, 0.33, 0.236; ry, rz, zc = D / 2, 0.112, 0.124
    def enamel(n): x, y, z = n.xyz(); sp = n.map(n.noise(0.0016, 2), 0.68, 0.74); return dict(col=n.mix(n.ramp(n.noise(0.09, 2), [(0.3, '#b81a1c'), (0.7, '#cc2422')]), '#8d1214', n.mul(sp, 0.35)), gloss=0.86, bump=n.bump(n.noise(0.012, 2), 0.00025))
    RED = mat('red', make=enamel, texel=0.75); DARK = mat('dark', '#1c1a1a', 0.35, texel=0.2); CH = CHROME()
    p = svg('tk_bread', 1000, 300, '<text x="500" y="232" text-anchor="middle" font-family="Archivo Black" font-size="226" letter-spacing="22" fill="#fff4dc">BREAD</text>')
    outl = [(-ry, 0.014), (-ry, 0.07)] + [(-ry * math.cos(t), zc + rz * math.sin(t)) for t in np.linspace(0, math.pi, 30)] + [(ry, 0.07), (ry, 0.014)]
    OL = np.array(outl); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(OL, axis=0), axis=1))]; s /= s[-1]
    def shell(inset, x0, v0, v1):      # (a sheet that follows the arch, from v0 to v1 of the way over it)
        def fn(U, V):
            q = v0 + (v1 - v0) * V; y, z = np.interp(q, s, OL[:, 0]), np.interp(q, s, OL[:, 1]); c = np.array([0, 0.09]); dy, dz = y - c[0], z - c[1]; L = np.hypot(dy, dz); return (U - 0.5) * 2 * x0, y - dy / L * inset, np.maximum(z - dz / L * inset, 0.013)
        return fn
    def lid(n):
        u, v, _ = n.xyz(n.uv()); c, a = n.img(p, n.vec(n.map(u, 0.5 - 0.30, 0.5 + 0.30, 0, 1, False), n.map(v, 0.035, 0.035 + 0.118, 0, 1, False), 0)); on = n.mul(a, n.mul(n.math('GREATER_THAN', v, 0.036), n.math('LESS_THAN', v, 0.152))); e = enamel(n)
        return dict(col=n.mix(e['col'], '#fff1d6', on), gloss=0.84, bump=n.bump(on, 0.0009, e['bump']))
    LID = mat('lid', make=lid, texel=2.0); vk = 0.075
    grid('kick', shell(0.006, W / 2 - 0.006, 0, vk), 8, 8, RED, lo=(1, 1)); grid('lid', shell(0.002, W / 2 - 0.006, vk + 0.012, 1.0), 40, 160, LID, lo=(1, 16), smooth=50)
    yk, zk = np.interp(vk + 0.012, s, OL[:, 0]), np.interp(vk + 0.012, s, OL[:, 1]); tube('lip', [(-W / 2 + 0.008, yk + 0.001, zk), (0, yk + 0.001, zk), (W / 2 - 0.008, yk + 0.001, zk)], 0.0042, RED, 14, 5, 2, 1)
    grid('gap', lambda U, V: ((U - 0.5) * (W - 0.016), np.full_like(U, -ry + 0.009), 0.03 + V * 0.03), 2, 2, DARK, lo=(1, 1)); onto(bpy.data.objects['gap'])
    for sg in (-1, 1):      # the ends: a pressed panel with a rolled rim, the lid's pivot, a row of little holes to let it breathe
        c = slab('end%d' % sg, outl, 0.012, RED, bevel=0.0045, seg=4); place(c, (sg * (W / 2 - 0.006), 0, 0), (0, 0, 90 * sg)); x = sg * W / 2
        q = [(y * 0.86, zc + (z - zc) * (0.80 if z > zc else 0.86)) for y, z in outl]; tube('rib%d' % sg, [(x, y, z) for y, z in q], 0.0022, RED, 10, 4, 3, closed=True); onto(bpy.data.objects['rib%d' % sg])
        cyl('piv%d' % sg, 0.013, 0.011, 0.005, CH, (x, 0, zc), (0, 90 * sg, 0), 40, 10, 0.0015); cyl('screw%d' % sg, 0.0042, 0.0042, 0.0012, DARK, (x + sg * 0.005, 0, zc), (0, 90 * sg, 0), 24); onto(bpy.data.objects['screw%d' % sg])
        for i in range(5): onto(cyl('hole%d%d' % (sg, i), 0.0042, 0.0042, 0.0006, DARK, (x + sg * 0.0002, (i - 2) * 0.018, 0.195 - abs(i - 2) * 0.003), (0, 90 * sg, 0), 20))
    # the chrome bar handle on two posts
    vh = 0.285; yh, zh = np.interp(vh, s, OL[:, 0]), np.interp(vh, s, OL[:, 1]); nn = np.array([yh, zh - 0.09]); nn /= np.linalg.norm(nn); at = lambda x, o: (x, yh + nn[0] * o, zh + nn[1] * o)
    tube('bar', [at(-0.068, 0.019), at(-0.03, 0.0215), at(0.03, 0.0215), at(0.068, 0.019)], 0.0058, CH, 18, 7, 6, 2)
    for x in (-0.05, 0.05): tube('post%.2f' % x, [at(x, -0.002), at(x, 0.02)], [0.0052, 0.0042], CH, 14, 6, 2, 1); onto(place(cyl('rose%.2f' % x, 0.0095, 0.008, 0.0025, CH, seg=32), at(x, -0.0015), upto((0, nn[0], nn[1]))))
    box('base', (W - 0.012, D - 0.014, 0.014), DARK, (0, 0, 0.008), r=0.003, lo=0)
    for sx in (-1, 1):
        for sy in (-1, 1): onto(cyl('foot%d%d' % (sx, sy), 0.012, 0.011, 0.004, DARK, (sx * 0.15, sy * 0.13, 0), seg=24))


@thing('tk-sink', set='tewkes', tex=256, tris=1500, view=(20, 40), origin=(0, 0, 0), cage=0.006)
def sink():
    """the oval beige composite sink let into the worktop (its rim at nought), the swan-neck tap behind it, the scourer by it"""
    A, Bb = 0.264, 0.185; ai, bi = 0.222, 0.150; DP = 0.150
    def comp(n): g = n.voronoi(0.0022, out='Color'); r, _, _ = n.xyz(g); f = n.noise(0.0012, 2); return dict(col=n.mix(n.ramp(r, [(0.0, '#b9a783'), (0.55, '#cbbb99'), (0.86, '#ded1b4'), (1, '#8c7b5d')]), '#a8956f', n.mul(n.map(n.noise(0.08, 3), 0.4, 0.7), 0.35)), gloss=0.42, bump=n.bump(f, 0.0002))
    M = mat('composite', make=comp); CH = CHROME(); DK = mat('dk', '#26221c', 0.2)
    def bowl(U, V):
        a = -U * TAU; x = np.interp(V, [0, 0.06, 0.12, 0.2, 0.27, 0.36, 0.55, 0.72, 0.84, 0.92, 1], [1.0, 1.0, 0.985, 0.93, 0.86, 0.835, 0.815, 0.78, 0.66, 0.42, 0.10]); z = np.interp(V, [0, 0.06, 0.12, 0.2, 0.27, 0.36, 0.55, 0.72, 0.84, 0.92, 1], [0.0005, 0.005, 0.0085, 0.0095, 0.004, -0.022, -0.082, -0.122, -0.141, -0.147, -0.150]); t = np.interp(V, [0, 0.27, 1], [0, 1, 1]); rx = A * x * (1 - t) + (ai / 0.86) * x * t; ry = Bb * x * (1 - t) + (bi / 0.86) * x * t
        return np.sin(a) * rx, -np.cos(a) * ry, z
    grid('bowl', bowl, 128, 88, M, lo=(26, 11), wrap=True, smooth=70)
    lathe('waste', [(0, -0.1475), (0.012, -0.1478), (0.0165, -0.1492), (0.021, -0.1468), (0.026, -0.1462), (0.03, -0.149)], CH, 48, 12); [onto(cyl('w%d' % i, 0.0028, 0.0028, 0.0008, DK, (math.sin(i * 1.047) * 0.0085, math.cos(i * 1.047) * 0.0085, -0.1475), seg=16)) for i in range(6)]
    onto(box('over', (0.036, 0.004, 0.008), DK, (0, 0.1555, -0.034), (18, 0, 0), r=0.0035)); onto(box('overr', (0.044, 0.002, 0.014), CH, (0, 0.1575, -0.0335), (18, 0, 0), r=0.006))
    tube('trap', [(0, 0, -0.150), (0, 0, -0.20), (0, 0.012, -0.235), (0, 0.045, -0.245), (0, 0.075, -0.225), (0, 0.09, -0.20), (0, 0.14, -0.195)], 0.017, mat('pipe', '#e6e6e0', 0.4, texel=0.4), 16, 7, 5, 1)
    # the tap: a round base, a slim column, the swan neck over the middle of the bowl, two little lever handles
    ty = 0.187; tube('neck', [(0, ty, 0.0), (0, ty, 0.12), (0, ty, 0.30), (0, ty - 0.012, 0.338), (0, ty - 0.045, 0.376), (0, ty - 0.099, 0.392), (0, ty - 0.153, 0.376), (0, ty - 0.186, 0.338), (0, ty - 0.198, 0.296)], [0.0185, 0.0165, 0.0135, 0.0125, 0.0122, 0.012, 0.012, 0.012, 0.0122], CH, 24, 8, 8, 2)
    lathe('foot', [(0.0, 0.0), (0.029, 0.0), (0.029, 0.005), (0.0225, 0.010), (0.021, 0.034), (0.0185, 0.040), (0.016, 0.042)], CH, 48, 12); place(bpy.data.objects['foot'], (0, ty, 0)); place(LOW['foot'], (0, 0, 0))
    cyl('spray', 0.0142, 0.0135, 0.022, CH, (0, ty - 0.198, 0.288), seg=32, lo=9, bevel=0.002)
    for sg in (-1, 1): tube('lev%d' % sg, [(sg * 0.012, ty, 0.062), (sg * 0.030, ty, 0.064), (sg * 0.060, ty - 0.006, 0.076), (sg * 0.072, ty - 0.008, 0.082)], [0.0085, 0.0075, 0.0055, 0.0062], CH, 14, 5, 5, 1); onto(cyl('dot%d' % sg, 0.004, 0.004, 0.001, mat('dot%d' % sg, '#cc2222' if sg < 0 else '#2358b8', 0.6), (sg * 0.017, ty - 0.010, 0.064), (90, 0, 0), 20))
    # the scourer, green side up
    def foam(n): v = n.voronoi(0.0032); return dict(col=n.mix('#e8c52f', '#a88512', n.map(v, 0.25, 0.05)), gloss=0.05, bump=n.bump(n.map(v, 0, 0.35), 0.0012))
    def pad(n): g = n.noise(0.0011, 3, 0.8); return dict(col=n.ramp(g, [(0.35, '#175c26'), (0.65, '#2f8f41')]), gloss=0.06, bump=n.bump(g, 0.0009))
    box('foam', (0.112, 0.072, 0.02), mat('foam', make=foam), (-0.132, 0.252, 0.0105), (0, 0, 6), r=0.004, lo=1); box('pad', (0.112, 0.072, 0.007), mat('pad', make=pad), (-0.132, 0.252, 0.024), (0, 0, 6), r=0.002, lo=0)


def _wire(nm, a, b, r, m):
    """a thin straight wire that's only ever looked down on: one flat face, its roundness baked"""
    o = tube(nm, [a, b], r, m, 10, 4, 1, 1); d = np.array(b, 'f8') - a; w = np.cross(d, (0, 0, 1.)); w *= r / np.linalg.norm(w); a, b = np.array(a), np.array(b); z = (0, 0, r * 0.6); return low(o, mesh(nm + 'l', [a - w + z, a + w + z, b + w + z, b - w + z], [(0, 1, 2, 3)], m, None))
@thing('tk-mincepies', set='tewkes', tex=192, tris=900, view=(20, 38))
def mincepies():
    """nine mince pies cooling on a wire rack, dusted with sugar, a star or a holly leaf on each"""
    W, D = 0.396, 0.286; WI = mat('wire', '#b9bcc0', 0.7, True, texel=0.5)
    fr = [(-W / 2 + 0.004, -D / 2 + 0.004), (W / 2 - 0.004, -D / 2 + 0.004), (W / 2 - 0.004, D / 2 - 0.004), (-W / 2 + 0.004, D / 2 - 0.004)]
    for i in range(4): a, b = fr[i], fr[(i + 1) % 4]; tube('fr%d' % i, [(*a, 0.0145), (*b, 0.0145)], 0.0032, WI, 12, 4, 1, 1)
    for i in range(1, 22): x = -W / 2 + i * W / 22; _wire('w%d' % i, (x, -D / 2 + 0.004, 0.0152), (x, D / 2 - 0.004, 0.0152), 0.0016, WI)
    for y in (-0.05, 0.05): _wire('c%.2f' % y, (-W / 2, y, 0.0140), (W / 2, y, 0.0140), 0.0018, WI)
    for x in (-1, 1):
        for y in (-1, 1): tube('leg%d%d' % (x, y), [(x * (W / 2 - 0.02), y * (D / 2 - 0.004), 0.0135), (x * (W / 2 - 0.02), y * (D / 2 - 0.004), 0.0)], 0.0028, WI, 10, 4, 1, 1)
    def pastry(n):
        x, y, z = n.xyz(); g = n.noise(0.0045, 5, 0.7); c = n.ramp(n.add(n.mul(g, 0.5), n.mul(n.noise(0.022, 3), 0.5)), [(0.3, '#c2803a'), (0.52, '#dca65c'), (0.75, '#efcb8c')]); c = n.mix(c, '#9d5826', n.mul(n.map(z, 0.034, 0.044), n.map(n.noise(0.02, 3), 0.4, 0.65, 0.1, 0.8)))
        sg = n.mul(n.map(z, 0.0405, 0.0425), n.map(n.add(n.mul(n.noise(0.0014, 2), 0.6), n.mul(n.noise(0.02, 2), 0.5)), 0.45, 0.62)); return dict(col=n.mix(c, '#fffaf0', n.mul(sg, 0.5)), gloss=0.12, bump=n.bump(g, 0.0009))
    P = mat('pastry', make=pastry); LF = mat('leaf', make=lambda n: dict(col=n.ramp(n.noise(0.006, 4), [(0.3, '#c07c34'), (0.7, '#dba55c')]), gloss=0.15, bump=n.bump(n.noise(0.0015, 3), 0.0004))); JM = mat('mincemeat', '#3a1508', 0.7)
    for i in range(9):
        cx, cy = ((i % 3) - 1) * 0.128 + noise(np.array([[i, 0., 0.]]), 1.7, 3)[0] * 0.012, (i // 3 - 1) * 0.092 + noise(np.array([[i, 5., 0.]]), 1.7, 4)[0] * 0.008; z = 0.0165; yaw = i * 37
        def case(U, V, cx=cx, cy=cy):
            a = U * TAU; fl = np.cos(a * 18); r = np.interp(V, [0, 0.5, 0.62, 0.74, 0.9, 1], [0.027, 0.0365, 0.0392, 0.0390, 0.0345, 0.030]); zz = np.interp(V, [0, 0.5, 0.62, 0.74, 0.9, 1], [0, 0.0175, 0.0215, 0.0245, 0.0235, 0.0225]); w = np.interp(V, [0, 0.1, 0.5, 0.74, 1], [0, 0.0008, 0.0011, 0.0012, 0]); return cx + np.sin(a) * (r + w * fl), cy - np.cos(a) * (r + w * fl), z + zz + np.interp(V, [0.5, 0.7, 0.85], [0, 1, 0]) * fl * 0.0009
        grid('case%d' % i, case, 144, 24, P, lo=None, wrap=True); low(bpy.data.objects['case%d' % i], turn('casel%d' % i, [(0.027, 0), (0.0395, 0.0215), (0.0385, 0.0250), (0.030, 0.0245)], P, 11, 11, 360, (cx, cy, z)))
        turn('lid%d' % i, curve([(0.0325, 0.0222), (0.026, 0.0262), (0.014, 0.0285), (0, 0.0292)], 5), P, 60, 11, 360, (cx, cy, z), loprof=[(0.030, 0.0245), (0, 0.0292)])
        if i % 2 == 0: o = [(math.sin(k * math.pi / 5) * (0.0165 if k % 2 == 0 else 0.0078), math.cos(k * math.pi / 5) * (0.0165 if k % 2 == 0 else 0.0078)) for k in range(10)]; l = slab('star%d' % i, o, 0.003, LF, bevel=0.0009); place(l, rot=(-90, 0, yaw)); place(l, (cx, cy, z + 0.0290)); onto(l)
        else:
            for sg in (-1, 1):
                o = [(math.cos(t) * 0.0125 + sg * 0.012, 0.0062 * math.sin(t) * (1 - 0.35 * abs(math.sin(t * 5)))) for t in np.linspace(0, TAU, 40, False)]; l = slab('h%d%d' % (i, sg), o, 0.0028, LF, bevel=0.0008); place(l, rot=(-90, 0, yaw + sg * 14)); place(l, (cx, cy, z + 0.0284)); onto(l)
        if i in (3, 7): onto(ball('ooze%d' % i, 0.004, JM, (cx + 0.026, cy - 0.02, z + 0.024), (1.3, 1, 0.5)))


@thing('tk-pudding', set='tewkes', tex=192, tris=620, view=(20, 20))
def pudding():
    """the Christmas pudding, white icing running down it, on a plate with a gold line"""
    PL = mat('plate', make=lambda n: (lambda x, y, z: (lambda r: dict(col=n.mix('#f6f2ea', '#c9a24a', n.mul(n.map(r, 0.1015, 0.1025), n.map(r, 0.1055, 0.1045))), gloss=0.8))(n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y)))))(*n.xyz()))
    lathe('plate', [(0, 0.0), (0.06, 0.0), (0.066, 0.004), (0.078, 0.0055), (0.11, 0.0125), (0.111, 0.0142), (0.108, 0.0148), (0.078, 0.0085), (0.0, 0.008)], PL, 96, 22)
    low(bpy.data.objects['plate'], lathe('platel', [(0.064, 0.001), (0.111, 0.0138), (0.078, 0.0085), (0, 0.008)], PL, 22, None))
    def pud(n): v = n.voronoi(0.011, out='Color'); r, _, _ = n.xyz(v); d = n.voronoi(0.011); cur = n.mul(n.map(d, 0.36, 0.2), n.math('GREATER_THAN', r, 0.45)); g = n.noise(0.004, 4, 0.7); c = n.mix(n.ramp(g, [(0.3, '#2c1206'), (0.7, '#5d2f12')]), n.ramp(r, [(0.5, '#1a0804'), (0.75, '#120604'), (0.9, '#8a4a1a')]), cur); return dict(col=c, gloss=0.45, bump=n.bump(n.add(n.mul(cur, 0.8), n.mul(g, 0.5)), 0.0016))
    P = mat('pud', make=pud); b = ball('pud', 0.08, P, (0, 0, 0.066), (1, 1, 0.80), sub=5, lo=2); puff(b, lambda p, n: noise(p, 0.02, 2) * 0.0016); low(b, shade(lathe('pudl', [(0.050, 0.010), (0.074, 0.036), (0.0805, 0.066), (0.069, 0.100), (0.040, 0.122), (0, 0.130)], P, 18, None), 180))
    ICE = mat('ice', make=lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#f3ece0'), (0.7, '#fffdf8')]), gloss=0.7))
    def ice(U, V):
        a = -U * TAU; run = 0.62 + 0.20 * np.sin(a * 3 + 0.6) + 0.13 * np.sin(a * 7 + 2) + 0.08 * np.sin(a * 4 + 1); t = V * run * 1.32; r = 0.0815 + 0.0035 * (1 - V ** 6) + 0.002 * (V > 0.75) * np.sin((V - 0.75) * 4 * math.pi); return np.sin(a) * np.sin(t) * r, -np.cos(a) * np.sin(t) * r, 0.066 + np.cos(t) * r * 0.80
    grid('ice', ice, 120, 24, ICE, lo=(24, 4), wrap=True); q = LOW['ice']; setpts(q, (pts(q) - (0, 0, 0.066)) * 1.025 + (0, 0, 0.066))
    LF = mat('holly', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#124a1c'), (0.7, '#2f7a34')]), gloss=0.75)); RD = mat('berry', '#c4121a', 0.8)
    for sg in (-1, 1):
        def lf(U, V, sg=sg): w = np.sin(np.clip(V, 0, 1) * math.pi) ** 0.7 * 0.0125 * (1 - 0.32 * np.abs(np.sin(V * math.pi * 3.5))); return sg * (0.006 + V * 0.040), (U - 0.5) * 2 * w + V * 0.008, 0.1335 + np.sin(V * 2.2) * 0.011 + (np.abs(U - 0.5) * 2) ** 2 * 0.004
        grid('lf%d' % sg, lf, 12, 40, LF, lo=(2, 7), smooth=180)
    for i, (x, y) in enumerate([(0.0, -0.007), (0.007, 0.003), (-0.007, 0.004)]): ball('be%d' % i, 0.0062, RD, (x, y, 0.138), sub=3, lo=1)


@thing('tk-violet', set='tewkes', tex=128, tris=420, view=(15, 18))
def violet():
    """an African violet in a blue glazed pot, for the kitchen window"""
    P = mat('pot', make=lambda n: (lambda x, y, z: dict(col=n.ramp(n.add(n.mul(z, 6), n.mul(n.noise(0.03, 3), 0.4)), [(0.2, '#2c5788'), (0.6, '#4f86bd'), (0.85, '#8fb8dc')]), gloss=0.85))(*n.xyz()))
    turn('pot', [(0.0, 0.0), (0.036, 0.0), (0.038, 0.004), (0.045, 0.068), (0.049, 0.071), (0.0505, 0.080), (0.048, 0.084), (0.043, 0.083), (0.042, 0.074)], P, 60, 14, 360, loprof=[(0.037, 0), (0.046, 0.069), (0.0505, 0.076), (0.047, 0.084), (0.040, 0.076)])
    disc('soil', 0.043, mat('soil', make=lambda n: dict(col=n.ramp(n.noise(0.004, 4), [(0.3, '#23160d'), (0.7, '#4a3320')]), gloss=0.05)), 0.075, lo=8)
    def leaf(n): u, v, _ = n.xyz(n.uv()); e = n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)); rib = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(n.math('SUBTRACT', v, n.mul(e, 0.7)), 6)), 0.5)), 0, 0.14, 1, 0); return dict(col=n.mix(n.ramp(n.add(v, n.mul(n.noise(0.01, 2), 0.2)), [(0.1, '#2f6a2a'), (0.9, '#4d8e3c')]), '#8fbf74', n.mul(n.math('MAXIMUM', rib, n.map(e, 0.0, 0.05, 1, 0)), 0.45)), gloss=0.2, bump=n.bump(rib, 0.0008))
    L = mat('leaf', make=leaf)
    for i in range(13):
        a = i * 2.4; ln = 0.052 - (i % 3) * 0.006 - i * 0.0012; up = 0.12 + 0.05 * i
        def lf(U, V, a=a, ln=ln, up=up): w = np.sin(np.clip(V * 0.97 + 0.03, 0, 1) * math.pi) ** 0.6 * 0.021; d = 0.010 + V * ln; z = 0.082 + np.sin(V * 1.9) * ln * up * 1.1 + (np.abs(U - 0.5) * 2) ** 2 * 0.005 + up * 0.010; q = (U - 0.5) * 2 * w; return np.cos(a) * d - np.sin(a) * q, np.sin(a) * d + np.cos(a) * q, z
        grid('lf%d' % i, lf, 14, 20, L, lo=(2, 3), smooth=180)
    F = mat('flower', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(v, [(0.0, '#f6d23a'), (0.18, '#5e2ea0'), (0.8, '#8a55cf'), (1, '#b592e6')]), '#5e2ea0', 0.1), gloss=0.2))(*n.xyz(n.uv())))
    for i, (x, y, z) in enumerate([(0, -0.012, 0.128), (0.020, 0.006, 0.122), (-0.020, 0.0, 0.124), (0.006, 0.020, 0.126), (-0.008, -0.030, 0.116)]):
        def fl(U, V, x=x, y=y, z=z): a = U * TAU; r = V * 0.0135 * (0.72 + 0.28 * np.abs(np.cos(a * 2.5))); return x + np.cos(a) * r, y + np.sin(a) * r - V * 0.002, z + V * 0.004 + np.cos(a) * 0.002
        grid('fl%d' % i, fl, 30, 6, F, lo=(10, 1), wrap=True, smooth=180); tube('st%d' % i, [(x * 0.3, y * 0.3, 0.08), (x, y, z)], 0.0012, mat('stem', '#7a9a55', 0.2), 6, 3, 2, 1)


@thing('tk-bin', set='tewkes', tex=128, tris=520, view=(22, 14))
def pedalbin():
    """the stainless pedal bin: brushed steel, a black band top and bottom, the lid's hinge, the pedal"""
    def br(n): x, y, z = n.xyz(); a = n.noise(0.004, 3, at=n.scale(n.obj(), (1, 1, 0.02))); return dict(col=n.ramp(a, [(0.3, '#b4b8bc'), (0.7, '#d2d5d8')]), gloss=n.map(a, 0.3, 0.7, 0.6, 0.72), metal=None)
    S1 = mat('brushed', '#c2c6ca', 0.66, True, make=br); BK = mat('blk', '#1d1d1f', 0.35)
    lathe('body', [(0, 0), (0.145, 0), (0.1475, 0.003), (0.1475, 0.022), (0.146, 0.024), (0.146, 0.412), (0.1475, 0.414), (0.1475, 0.430), (0.146, 0.432)], [S1, BK], 96, 22, mats=[1, 1, 1, 1, 0, 1, 1, 1])
    lathe('lid', curve([(0.150, 0.434), (0.151, 0.444), (0.146, 0.450), (0.110, 0.464), (0.05, 0.472), (0, 0.474)], 5), S1, 96, 22); low(bpy.data.objects['lid'], lathe('lidl', [(0.150, 0.432), (0.151, 0.445), (0.110, 0.464), (0, 0.474)], S1, 22, None))
    box('hinge', (0.075, 0.03, 0.045), BK, (0, 0.152, 0.432), r=0.006, lo=1); box('pedal', (0.085, 0.055, 0.010), BK, (0, -0.172, 0.022), (8, 0, 0), r=0.004, lo=1); onto(*[box('g%d' % i, (0.066, 0.004, 0.003), BK, (0, -0.158 - i * 0.009, 0.0285 - i * 0.0012), (8, 0, 0), r=0.001) for i in range(4)]); box('arm', (0.034, 0.04, 0.008), S1, (0, -0.146, 0.018), r=0.002, lo=0)
    tube('grip', [(-0.05, 0.150, 0.36), (-0.05, 0.172, 0.345), (0.05, 0.172, 0.345), (0.05, 0.150, 0.36)], 0.005, BK, 10, 5, 4, 2)


@thing('tk-breakglass', set='tewkes', tex=256, tris=520, view=(14, 6))
def breakglass():
    """IN CASE OF HANGRY NAN: a red metal box on the wall, sweets behind its glass, the little hammer on a chain"""
    W, H, D = 0.33, 0.42, 0.066; RED = mat('red', make=lambda n: dict(col=n.ramp(n.noise(0.05, 3), [(0.3, '#b3191b'), (0.7, '#c92a28')]), gloss=0.7), texel=0.5); IN = mat('inside', '#e9dcc6', 0.2, texel=0.6); CH = CHROME()
    p = svg('tk_brk', 900, 300, '<rect width="900" height="300" fill="#c22624"/>' + T('IN CASE OF HANGRY NAN:', 450, 82, 84, '#fff', 'Oswald', 700, x2='textLength="850" lengthAdjust="spacingAndGlyphs"') + T('BREAK GLASS', 450, 192, 112, '#ffd400', 'Archivo Black', 400) + T('(QUALITY STREET INSIDE)', 450, 274, 74, '#fff', 'Oswald', 700, x2='textLength="800" lengthAdjust="spacingAndGlyphs"'))
    wx, z0, z1 = 0.122, 0.030, 0.290; zc = (z0 + z1) / 2
    # the front: a frame round the window, the words over it
    F = lab('front', p, (0, 1, 0, 1), '#c22624', u=(0.04, 0.96), v=((z1 + 0.012) / H, 1 - 0.020), gloss=0.7, texel=2.0); F2 = mat('front2', '#c22624', 0.7, texel=0.6)
    V, Fc, U = [], [], []; X, Z = [-W / 2, -wx, wx, W / 2], [0, z0, z1, H]; q = lambda i, j: j * 4 + i
    for z in Z:
        for x in X: V.append((x, -D, z))
    for j in range(3):
        for i in range(3):
            if (i, j) != (1, 1): Fc.append((q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1))); U += [((V[k][0] + W / 2) / W, V[k][2] / H) for k in Fc[-1]]
    q = same(mesh('face', V, Fc, [F, F2], None, U)); q.data.polygons.foreach_set('material_index', [1] * 5 + [0] * 3); same(mesh('sides', [(-W / 2, -D, 0), (W / 2, -D, 0), (W / 2, -D, H), (-W / 2, -D, H), (-W / 2, 0, 0), (W / 2, 0, 0), (W / 2, 0, H), (-W / 2, 0, H)], [(4, 5, 1, 0), (1, 5, 6, 2), (2, 6, 7, 3), (4, 0, 3, 7)], RED, None))
    same(mesh('back', [(-wx, -0.006, z0), (wx, -0.006, z0), (wx, -0.006, z1), (-wx, -0.006, z1), (-wx, -D, z0), (wx, -D, z0), (wx, -D, z1), (-wx, -D, z1)], [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], IN, None))
    for a, b, i in (((-wx, z0), (wx, z0), 0), ((wx, z0), (wx, z1), 1), ((wx, z1), (-wx, z1), 2), ((-wx, z1), (-wx, z0), 3)): tube('bead%d' % i, [(a[0], -D - 0.001, a[1]), (b[0], -D - 0.001, b[1])], 0.005, CH, 10, 4, 1, 1)
    cols = ['#7a2a9a', '#d9b11e', '#c81f2c', '#1f8a3c', '#e2559a', '#e8781c', '#1e5aa8', '#d9b11e', '#7a2a9a', '#1f8a3c']; r = random.Random(4); k = 0
    for row in range(6):
        n = 6 - (row % 2) - (row > 4) * 2
        for i in range(n):
            c = cols[(k * 7 + row) % 10]; k += 1; M = mat('foil' + c, c, 0.75, True); x, z = (i - (n - 1) / 2) * 0.040 + r.uniform(-0.004, 0.004), z0 + 0.019 + row * 0.027; a = r.uniform(-50, 50)
            b = ball('sw%d' % k, 0.0165, M, sub=3, lo=1); place(b, (x, -0.034 - r.uniform(0, 0.012), z), (0, a, 0), (1.15, 0.85, 0.85))
            for sg in (-1, 1): o = cyl('tw%d%d' % (k, sg), 0.004, 0.012, 0.013, M, seg=16); place(o, (0, 0, 0.0165), (0, 0, 0)); place(o, (x, -0.040, z), (0, a + sg * 90, 0)); onto(o)
    for sx in (-1, 1):
        for zz in (0.014, H - 0.014): onto(cyl('sc%d%.2f' % (sx, zz), 0.0055, 0.0045, 0.002, CH, (sx * (W / 2 - 0.013), -D, zz), (90, 0, 0), 20)); onto(box('sl%d%.2f' % (sx, zz), (0.008, 0.001, 0.0012), IN, (sx * (W / 2 - 0.013), -D - 0.002, zz), (0, 30, 0)))
    same(mesh('pane', [(-wx, -D + 0.004, z0), (wx, -D + 0.004, z0), (wx, -D + 0.004, z1), (-wx, -D + 0.004, z1)], [(0, 1, 2, 3)], mat('glass', glass=('#cfe8f4', 0.16)), None))
    tube('ham', [(-0.105, -D - 0.009, 0.012), (0.02, -D - 0.009, 0.010)], [0.0045, 0.0055], mat('hamr', '#8a5a2c', 0.4), 12, 5, 2, 1); tube('hamh', [(-0.112, -D - 0.009, -0.006), (-0.110, -D - 0.009, 0.030)], [0.0075, 0.0065], CH, 14, 6, 2, 1)
    tube('chain', [(0.02, -D - 0.009, 0.010), (0.06, -D - 0.008, -0.004), (0.105, -D - 0.004, 0.008), (0.125, -D, 0.022)], 0.0018, CH, 6, 3, 5, 2)

# ================================================================== IN THE CUPBOARDS: FOOD. Everyday things, their labels drawn fresh
def tinlab(bg, words, band=None, extra=''):
    """a tin's label, 420 x 260: a coloured ground, the words [(text, y, size, colour, font)], a picture under them"""
    return (420, 260, rect(0, 0, 420, 260, bg) + (band or '') + extra + ''.join(T(t, 210, y, z, c, f, 700) for t, y, z, c, f in words))
@thing('tk-tins', set='tewkes', tex=256, tris=900, view=(0, 12))
def tins():
    """a shelf of tins: soup, beans, tomatoes, sweetcorn, peaches, tuna; custard, rice pudding, peas and salmon stood on more behind"""
    gold = '#d8b25a'; dots = lambda c, y0, y1, r, n, sd: ''.join(f'<circle cx="{q.uniform(20, 400):.0f}" cy="{q.uniform(y0, y1):.0f}" r="{r}" fill="{c}"/>' for q in [random.Random(sd)] for _ in range(n))
    C = [tinlab('#c3141b', [('Heinz', 62, 60, '#fff', 'Playfair Display'), ('CREAM OF', 112, 34, '#c3141b', 'Oswald'), ('TOMATO', 178, 64, '#c3141b', 'Oswald'), ('SOUP', 236, 46, '#fff', 'Oswald')], rect(40, 80, 340, 112, '#fff8ea', 18)),
         tinlab('#1f9fa6', [('Heinz', 96, 52, '#fff', 'Playfair Display'), ('BEANZ', 168, 84, '#ffffff', 'Archivo Black')], '<path d="M60 30 H360 L330 196 H90 Z" fill="#14181a" stroke="#d8b25a" stroke-width="8"/>', dots('#d8641c', 212, 250, 13, 26, 1)),
         tinlab('#f4efe2', [('ITALIAN', 52, 36, '#1e6b34', 'Oswald'), ('Chopped', 104, 58, '#b51818', 'Lobster'), ('TOMATOES', 160, 60, '#b51818', 'Oswald')], '', ''.join(f'<circle cx="{x}" cy="218" r="38" fill="#cf2a1c"/><path d="M{x-16} 184 L{x} 196 L{x+16} 184 L{x+6} 200 L{x-6} 200Z" fill="#2f7a34"/>' for x in (120, 210, 300))),
         tinlab('#14692f', [('SWEET', 66, 60, '#ffe04a', 'Archivo Black'), ('CORN', 126, 60, '#ffe04a', 'Archivo Black'), ('naturally sweet', 160, 28, '#fff', 'Pacifico')], '', dots('#f6c928', 176, 252, 14, 60, 2)),
         tinlab('#f7b531', [('Peach', 70, 66, '#a83a10', 'Lobster'), ('SLICES', 126, 56, '#a83a10', 'Oswald'), ('IN JUICE', 162, 30, '#7a2a08', 'Oswald')], rect(0, 0, 420, 14, '#a83a10'), ''.join(f'<path d="M{x} 236 q44 -76 88 0 q-44 -34 -88 0" fill="#f0761c" stroke="#ffe0a0" stroke-width="5"/>' for x in (50, 166, 282))),
         tinlab('#123f8c', [('TUNA', 116, 104, '#fff', 'Archivo Black'), ('CHUNKS in spring water', 172, 32, '#ffd84a', 'Oswald')], '', '<path d="M60 216 q90 -44 200 0 l50 -24 v48 l-50 -24 q-110 44 -200 0" fill="#9cc4e8"/>'),
         tinlab('#f3e6c4', [('Ambrosia', 70, 62, '#1f4f9a', 'Lobster'), ('Devon', 128, 50, '#1f4f9a', 'Playfair Display'), ('CUSTARD', 190, 66, '#c98f12', 'Archivo Black')], rect(0, 214, 420, 46, '#1f4f9a')),
         tinlab('#2c62b8', [('CREAMED', 66, 50, '#fff', 'Oswald'), ('RICE', 140, 84, '#fff', 'Archivo Black'), ('PUDDING', 196, 52, '#ffe8a8', 'Oswald')], '', rect(0, 216, 420, 44, '#f3e6c4')),
         tinlab('#2f8a3a', [('MUSHY', 76, 70, '#fff', 'Archivo Black'), ('PEAS', 146, 76, '#eaf6a8', 'Archivo Black')], '', dots('#7fbf3e', 168, 254, 17, 44, 3)),
         tinlab('#c8202c', [('RED', 66, 50, '#ffe0c0', 'Oswald'), ('SALMON', 134, 76, '#fff', 'Archivo Black')], rect(0, 176, 420, 84, '#f08a68'), '<path d="M70 218 q110 -56 220 0 l50 -28 v56 l-50 -28 q-110 56 -220 0" fill="#c4502e"/>')]
    pic, R = sheet('tk_tins', C); cols = ['#c3141b', '#1f9fa6', '#f4efe2', '#14692f', '#f7b531', '#123f8c', '#f3e6c4', '#2c62b8', '#2f8a3a', '#c8202c']
    M = [lab('lab%d' % i, pic, R[i], c, (0.27, 0.73), (0.05, 0.95), 0.4, 1.25) for i, c in enumerate(cols)]; D = [mat('dull%d' % i, c, 0.4, texel=0.25) for i, c in enumerate(cols)]
    for i, (j, x, y) in enumerate([(0, -0.176, -0.052), (1, -0.090, -0.060), (2, -0.003, -0.054), (3, 0.086, -0.058)]): tin('f%d' % i, M[j], (x, y, 0), yaw=(-9, 5, -4, 8)[i])
    tin('p', M[4], (0.176, -0.052, 0), yaw=-7)
    for i, (j, x) in enumerate([(6, -0.150), (7, -0.062), (8, 0.030), (9, 0.118)]): tin('b%d' % i, D[(j + 3) % 10], (x, 0.034, 0), lo=6, pull=False); tin('t%d' % i, M[j], (x + 0.003, 0.034, 0.109), yaw=(6, -8, 4, -5)[i])
    for i in range(2): tin('tu%d' % i, M[5], (0.194, 0.040, i * 0.0435), 0.042, 0.043, (4, -6)[i])
    ground()


def spine(bg, name, c, sub='', cs='#fff', font='Archivo Black', size=92): return (170, 640, rect(0, 0, 170, 640, bg) + f'<g transform="translate(118 320) rotate(-90)">{T(name, 0, 0, size, c, font)}</g>' + (f'<g transform="translate(154 320) rotate(-90)">{T(sub, 0, 0, 28, cs, "Oswald")}</g>' if sub else ''))
@thing('tk-cereal', set='tewkes', tex=256, tris=300, view=(0, 8))
def cereal():
    """cereal boxes: Corn Flakes face on, the others with their spines out, one leaning"""
    fl = ''.join(f'<path d="M{x} {y} q22 -26 46 -6 q24 22 2 40 q-30 14 -50 -8 z" fill="{c}"/>' for q in [random.Random(3)] for _ in range(36) for x, y, c in [(q.uniform(40, 380), q.uniform(470, 580), q.choice(['#e8a02c', '#f2bb4c', '#d98a1c']))])
    C = [(440, 640, rect(0, 0, 440, 640, '#fdfbf2') + rect(0, 0, 440, 96, '#c81a22') + T("Kellogg's", 220, 74, 74, '#fff', 'Pacifico') + T('CORN', 220, 190, 104, '#1c7a34', 'Archivo Black') + T('FLAKES', 220, 276, 96, '#1c7a34', 'Archivo Black') + '<path d="M150 420 q-20 -96 60 -110 q30 -30 56 -4 l34 14 -30 14 q26 70 -26 104 q-52 24 -94 -18" fill="#c81a22"/><path d="M196 316 q-6 -40 26 -28 q26 -20 32 16" fill="#e23a2c"/><circle cx="244" cy="328" r="6" fill="#fff"/><path d="M156 424 q-54 -10 -52 -76 q34 -2 58 34" fill="#1c7a34"/>' + '<ellipse cx="220" cy="540" rx="190" ry="70" fill="#f4f0e4" stroke="#b9c6d8" stroke-width="6"/>' + fl + '<path d="M30 540 q190 130 380 0 l-10 70 q-180 60 -360 0Z" fill="#dfe8f2"/>'),
         spine('#f6c417', 'Weetabix', '#c8251c', '24 BISCUITS', '#1f4f9a', 'Lobster', 118), spine('#174a9c', 'PORRIDGE OATS', '#fff', 'SCOTTISH', '#ffd84a', 'Oswald', 88), spine('#2aa7dc', 'RICE KRISPIES', '#fff', 'SNAP! CRACKLE! POP!', '#ffe04a', 'Archivo Black', 66), spine('#6b2a8c', 'FRUIT & FIBRE', '#ffe9b0', 'WITH RAISINS', '#f4c0d8', 'Oswald', 88)]
    pic, R = sheet('tk_cereal', C); L = lambda i, c, t=1.2: lab('l%d' % i, pic, R[i], c, gloss=0.4, texel=t); sd = lambda n, c: ply(n, c, 0.35)
    carton('corn', 0.190, 0.285, 0.062, L(0, '#fdfbf2'), sd('s0', '#1c7a34'), (-0.112, -0.050, 0), 3, sd('t0', '#fdfbf2'))
    carton('weet', 0.076, 0.200, 0.155, L(1, '#f6c417'), sd('s1', '#f2bb10'), (0.034, -0.020, 0), -2); carton('oats', 0.072, 0.262, 0.17, L(2, '#174a9c'), sd('s2', '#174a9c'), (0.113, -0.012, 0), 1); carton('rice', 0.066, 0.290, 0.19, L(3, '#2aa7dc'), sd('s3', '#2aa7dc'), (0.187, 0, 0), -1)
    c = carton('fruit', 0.066, 0.272, 0.17, L(4, '#6b2a8c'), sd('s4', '#6b2a8c'), (0, 0.03, 0)); place(c[0], rot=(0, -5, 0)); place(c[0], (-0.018, 0.045, 0.0055)); ground()


@thing('tk-packets', set='tewkes', tex=256, tris=700, view=(0, 12))
def packets():
    """gravy granules, stuffing, pasta, rice, stock cubes, custard powder and a packet of crackers"""
    r = random.Random(5); gran = ''.join(f'<circle cx="{r.uniform(20, 400):.0f}" cy="{r.uniform(300, 390):.0f}" r="{r.uniform(5, 10):.0f}" fill="{r.choice(["#5a2c12", "#7a4220", "#3c1c0a"])}"/>' for _ in range(90))
    C = [(420, 400, rect(0, 0, 420, 400, '#b3141c') + rect(0, 0, 420, 40, '#5a1a10') + T('BISTO', 210, 160, 130, '#fff', 'Archivo Black', 400, x2='stroke="#5a1a10" stroke-width="5"') + T('GRAVY GRANULES', 210, 224, 48, '#ffd84a', 'Oswald') + '<path d="M60 290 q150 -60 300 0 l-20 50 q-130 60 -260 0Z" fill="#fff"/><path d="M80 292 q130 -40 260 0 q-130 40 -260 0" fill="#6b3416"/>' + gran),
         (300, 400, rect(0, 0, 300, 400, '#f3c21a') + rect(0, 0, 300, 110, '#c8202c') + T('Paxo', 150, 86, 96, '#fff', 'Lobster') + T('SAGE &amp; ONION', 150, 164, 42, '#14522a', 'Oswald') + T('STUFFING', 150, 214, 56, '#c8202c', 'Archivo Black') + '<ellipse cx="150" cy="306" rx="122" ry="66" fill="#fff"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="30" fill="#a8702c"/><circle cx="{x-8}" cy="{y-8}" r="6" fill="#4c7a2c"/><circle cx="{x+9}" cy="{y+3}" r="5" fill="#e8c888"/>' for x, y in [(90, 306), (146, 290), (206, 308), (124, 330), (180, 334)])),
         (400, 520, rect(0, 0, 400, 520, '#dba63c') + ''.join(f'<path d="M{x} {y} q14 -16 28 0 t28 0 t28 0 v16 q-14 16 -28 0 t-28 0 t-28 0Z" transform="rotate({a} {x} {y})" fill="{c}" stroke="#a8741c" stroke-width="3"/>' for _ in range(90) for x, y, a, c in [(r.uniform(-20, 380), r.uniform(0, 510), r.uniform(0, 180), r.choice(['#f0c766', '#e6b552', '#f6d580']))]) + rect(40, 130, 320, 210, '#14438c', 20) + T('Fusilli', 200, 226, 104, '#fff', 'Lobster') + T('PASTA 500g', 200, 296, 54, '#ffd84a', 'Oswald') + rect(0, 0, 400, 60, '#c8202c')),
         (340, 460, rect(0, 0, 340, 460, '#f07d12') + T('LONG GRAIN', 170, 92, 56, '#fff', 'Oswald') + T('RICE', 170, 190, 118, '#fff', 'Archivo Black') + '<ellipse cx="170" cy="330" rx="136" ry="88" fill="#7a3a08"/><ellipse cx="170" cy="312" rx="120" ry="66" fill="#fffaf0"/>' + ''.join(f'<ellipse cx="{r.uniform(70, 270):.0f}" cy="{r.uniform(270, 350):.0f}" rx="13" ry="4" transform="rotate({r.uniform(0, 180):.0f} 170 312)" fill="#e6d8ba"/>' for _ in range(40))),
         (360, 200, rect(0, 0, 360, 200, '#c5161d') + T('OXO', 180, 148, 150, '#fff', 'Archivo Black', 400, x2='letter-spacing="8"')),
         (360, 420, rect(0, 0, 360, 420, '#d5201f') + '<path d="M0 0 H360 V150 L0 250Z" fill="#1f4f9a"/><path d="M0 250 L360 150 V190 L0 290Z" fill="#ffd21f"/>' + T("BIRD'S", 180, 118, 104, '#fff', 'Archivo Black') + T('CUSTARD', 180, 330, 78, '#fff', 'Oswald') + T('POWDER', 180, 392, 54, '#ffd21f', 'Oswald')),
         (520, 190, rect(0, 0, 520, 190, '#f0761a') + T("JACOB'S", 260, 82, 74, '#fff', 'Playfair Display', 800) + T('CREAM CRACKERS', 260, 154, 60, '#14438c', 'Oswald'))]
    pic, R = sheet('tk_packets', C); L = lambda i, c, **k: lab('l%d' % i, pic, R[i], c, texel=k.pop('t', 1.25), **k)
    g = '#b3141c'; BR = mat('lid', '#5a1a10', 0.5); turn('bisto', [(0.0, 0), (0.0415, 0), (0.042, 0.003), (0.042, 0.128)], L(0, g, u=(0.27, 0.73), v=(0.02, 0.98), gloss=0.5), 60, 9, 250, (-0.178, -0.052, 0), -6, loprof=[(0.042, 0), (0.042, 0.128)]); cap('bl', 0.0435, 0.017, BR, (-0.178, -0.052, 0.128), 10)
    carton('paxo', 0.092, 0.128, 0.05, L(1, '#f3c21a'), ply('s1', '#c8202c'), (-0.079, -0.070, 0), 5, ply('t1', '#f3c21a'))
    bag('pasta', 0.115, 0.205, 0.07, L(2, '#dba63c', u=(0.22, 0.78), gloss=0.75), None, (-0.105, 0.045, 0), -5, top=0.12, slump=0.010, seed=2); bag('rice', 0.10, 0.185, 0.065, L(3, '#f07d12', u=(0.22, 0.78), gloss=0.7), None, (0.022, 0.040, 0), 4, top=0.12, slump=0.007, seed=5)
    carton('oxo', 0.092, 0.052, 0.055, L(4, '#c5161d'), ply('s4', '#c5161d'), (0.024, -0.070, 0), -7); carton('oxo2', 0.092, 0.052, 0.055, L(4, '#c5161d'), ply('s4', '#c5161d'), (0.018, -0.066, 0.0525), 9)
    carton('birds', 0.080, 0.125, 0.052, L(5, '#d5201f'), ply('s5', '#1f4f9a'), (0.122, -0.060, 0), 3, ply('t5', '#1f4f9a'))
    for z in (0, 0.0515): carton('jac%.2f' % z, 0.17, 0.05, 0.05, L(6, '#f0761a'), ply('s6', '#d8640f'), (0.145, 0.040, z), 2 if z else -3)
    carton('jel', 0.066, 0.05, 0.09, ply('jl', '#c81e6a', 0.5), ply('jl', '#c81e6a', 0.5), (0.196, -0.055, 0), 12); ground()


@thing('tk-baking', set='tewkes', tex=256, tris=800, view=(0, 12))
def baking():
    """flour, self-raising flour, sugar, cocoa, baking powder, golden syrup and a jar of mixed fruit"""
    C = [(360, 460, rect(0, 0, 360, 460, '#f7f2e6') + rect(0, 60, 360, 130, '#c4161e') + T("HOMEPRIDE", 180, 146, 62, '#fff', 'Oswald') + T('PLAIN', 180, 268, 84, '#c4161e', 'Archivo Black') + T('FLOUR', 180, 340, 84, '#c4161e', 'Archivo Black') + T('1.5 kg', 180, 420, 44, '#333', 'Oswald')),
         (360, 460, rect(0, 0, 360, 460, '#f7f2e6') + rect(0, 60, 360, 130, '#1b5fa8') + T("McDOUGALLS", 180, 144, 56, '#fff', 'Oswald') + T('SELF RAISING', 180, 260, 58, '#1b5fa8', 'Oswald') + T('FLOUR', 180, 336, 84, '#1b5fa8', 'Archivo Black') + '<path d="M150 400 q30 -44 60 0 q-30 26 -60 0" fill="#e0b04a"/>'),
         (360, 420, rect(0, 0, 360, 420, '#e9eef2') + '<circle cx="180" cy="150" r="118" fill="#1a57a5"/>' + T('SUGAR', 180, 172, 84, '#fff', 'Archivo Black') + T('GRANULATED', 180, 320, 54, '#1a57a5', 'Oswald') + T('1 kg', 180, 384, 46, '#c4161e', 'Oswald')),
         (380, 340, rect(0, 0, 380, 340, '#4a1c5e') + T('Bournville', 190, 118, 84, '#f3d98a', 'Pacifico') + T('COCOA', 190, 226, 92, '#fff', 'Archivo Black') + rect(0, 262, 380, 78, '#7a1420') + T('for baking', 190, 316, 44, '#f3d98a', 'Lobster')),
         (340, 260, rect(0, 0, 340, 260, '#d92a1e') + rect(0, 74, 340, 116, '#ffd52e') + T('BAKING', 170, 58, 54, '#fff', 'Oswald') + T('POWDER', 170, 156, 72, '#c4161e', 'Archivo Black') + T("Dr. O", 170, 240, 44, '#fff', 'Playfair Display')),
         (380, 300, rect(0, 0, 380, 300, '#1f6b3a') + '<ellipse cx="190" cy="150" rx="150" ry="116" fill="none" stroke="#e3bf5a" stroke-width="12"/>' + T('GOLDEN', 190, 134, 68, '#f0d27a', 'Playfair Display', 800) + T('SYRUP', 190, 206, 72, '#f0d27a', 'Playfair Display', 800) + T('LYLE’S', 190, 72, 34, '#f0d27a', 'Oswald'))]
    pic, R = sheet('tk_baking', C); L = lambda i, c, **k: lab('l%d' % i, pic, R[i], c, texel=k.pop('t', 1.2), **k)
    bag('plain', 0.108, 0.182, 0.078, L(0, '#f4ede0', u=(0.22, 0.78), v=(0, 0.93), gloss=0.15), None, (-0.166, 0.030, 0), 5, top=0.30, seed=3); bag('selfr', 0.108, 0.178, 0.078, L(1, '#f4ede0', u=(0.22, 0.78), v=(0, 0.93), gloss=0.15), None, (-0.050, 0.036, 0), -4, top=0.30, seed=7); bag('sugar', 0.092, 0.150, 0.068, L(2, '#e9eef2', u=(0.22, 0.78), v=(0, 0.93), gloss=0.2), None, (0.056, 0.026, 0), 6, top=0.30, seed=11)
    turn('cocoa', [(0.039, 0), (0.039, 0.112)], L(3, '#4a1c5e', u=(0.27, 0.73), gloss=0.55), 60, 9, 250, (0.166, 0.030, 0), -8); cap('cl', 0.0405, 0.014, mat('cocl', '#5b2a70', 0.55), (0.166, 0.030, 0.112), 10)
    turn('bp', [(0.029, 0), (0.029, 0.072)], L(4, '#d92a1e', u=(0.25, 0.75), gloss=0.5), 48, 8, 250, (-0.112, -0.062, 0), 7); cap('bpl', 0.030, 0.012, mat('bpl', '#f4f1ea', 0.5), (-0.112, -0.062, 0.072), 9)
    tin('syrup', L(5, '#1f6b3a', u=(0.25, 0.75), v=(0.05, 0.95), gloss=0.6, metal=False), (-0.022, -0.066, 0), 0.040, 0.088, -5, pull=False); G = mat('gold', '#d9b45a', 0.8, True); cyl('syl', 0.031, 0.031, 0.004, G, (-0.022, -0.066, 0.087), lo=9)
    def fruit(n): v = n.voronoi(0.009, out='Color'); r, g, _ = n.xyz(v); d = n.voronoi(0.009); return dict(col=n.mix(n.ramp(r, [(0.0, '#2a1008'), (0.45, '#4e2210'), (0.72, '#7a3a14'), (0.88, '#c98a2a'), (1, '#b8301c')]), '#120804', n.map(d, 0.3, 0.6)), gloss=0.8)
    turn('jar', [(0.0385, 0), (0.0405, 0.004), (0.0405, 0.088), (0.037, 0.098), (0.034, 0.102)], mat('fruit', make=fruit), 48, 9, 250, (0.078, -0.062, 0), 0, loprof=[(0.040, 0), (0.0405, 0.088), (0.034, 0.102)]); cap('jl', 0.037, 0.018, mat('jl', '#c8202c', 0.6), (0.078, -0.062, 0.102), 9)
    onto(put([slab('jlab', [(-0.026, 0), (0.026, 0), (0.026, 0.026), (-0.026, 0.026)], 0.0006, svgmat('jlabel', 520, 260, rect(0, 0, 520, 260, '#fbf6e6') + T('MIXED', 260, 110, 104, '#5a2a10', 'Dancing Script') + T('FRUIT', 260, 216, 104, '#5a2a10', 'Dancing Script')))], (0.078, -0.1032, 0.036))[0]); ground()
def svgmat(name, w, h, body, gloss=0.3, texel=1.3): return lab(name, svg('tk_' + name, w, h, body), gloss=gloss, texel=texel)


@thing('tk-brews', set='tewkes', tex=192, tris=800, view=(0, 12))
def brews():
    """the tea caddy, a box of tea bags, a jar of coffee, hot chocolate, the sugar jar and a packet of digestives"""
    C = [(400, 330, rect(0, 0, 400, 330, '#f6f1e4') + rect(18, 18, 364, 294, 'none', 18, 'stroke="#c62828" stroke-width="8"') + T('TEA', 200, 214, 170, '#c62828', 'Playfair Display', 800) + '<path d="M90 252 H310" stroke="#c62828" stroke-width="7"/>' + T('one for the pot', 200, 290, 40, '#7a1a1a', 'Dancing Script')),
         (420, 330, rect(0, 0, 420, 330, '#f08a1a') + rect(0, 0, 420, 90, '#0f5a35') + T('YORKSHIRE', 210, 68, 66, '#fff', 'Oswald') + T('TEA', 210, 210, 130, '#fff', 'Archivo Black') + '<path d="M0 270 q110 -56 210 -10 t210 -20 V330 H0Z" fill="#5f9a3c"/>' + T('160 TEA BAGS', 210, 312, 40, '#fff', 'Oswald')),
         (340, 300, rect(0, 0, 340, 300, '#c9a13a') + rect(0, 40, 340, 180, '#3a1a0c') + T('GOLD', 170, 128, 92, '#f3dca0', 'Playfair Display', 800) + T('BLEND', 170, 196, 60, '#fff', 'Oswald') + T('INSTANT COFFEE', 170, 268, 42, '#3a1a0c', 'Oswald')),
         (400, 360, rect(0, 0, 400, 360, '#4b2a86') + T('Cadbury', 200, 116, 96, '#fff', 'Pacifico') + T('DRINKING', 200, 190, 56, '#e9d6ff', 'Oswald') + T('CHOCOLATE', 200, 252, 62, '#fff', 'Oswald') + '<path d="M0 290 q100 -40 200 0 t200 0 V360 H0Z" fill="#7a3f1e"/><path d="M0 306 q100 -40 200 0 t200 0" stroke="#f4e2c8" stroke-width="10" fill="none"/>'),
         (560, 200, rect(0, 0, 560, 200, '#c8202c') + rect(0, 60, 560, 88, '#f6d488') + T('DIGESTIVES', 280, 130, 84, '#8a2a10', 'Archivo Black') + T("McVITIE'S", 280, 48, 42, '#fff', 'Oswald'))]
    pic, R = sheet('tk_brews', C); L = lambda i, c, **k: lab('l%d' % i, pic, R[i], c, texel=k.pop('t', 1.25), **k)
    carton('caddy', 0.108, 0.088, 0.094, L(0, '#f6f1e4', gloss=0.7), ply('cs', '#f0e8d6', 0.7), (-0.142, -0.030, 0), 6); box('clid', (0.115, 0.101, 0.020), ply('red', '#c62828', 0.75), (-0.142, -0.030, 0.097), (0, 0, 6), r=0.007, lo=1); ball('ck', 0.009, mat('ck', '#f6f1e4', 0.7), (-0.142, -0.030, 0.113), lo=1)
    carton('tb', 0.150, 0.122, 0.085, L(1, '#f08a1a'), ply('ts', '#0f5a35'), (-0.012, 0.030, 0), -3); q = turn('dig', [(0.029, 0), (0.0295, 0.004), (0.0295, 0.168), (0.029, 0.172)], ply('dw', '#c8202c', 0.7), 40, 10, 360, loprof=[(0.0295, 0), (0.0295, 0.172)]); place(q, rot=(0, 90, 0)); place(q, (-0.095, 0.030, 0.1515), (0, 0, -3)); d = grid('digl', lambda U, V: ((U - 0.5) * 0.16, -np.sin((V - 0.5) * 1.9) * 0 - np.cos((V - 0.35) * 2.1) * 0.0300, np.sin((V - 0.35) * 2.1) * 0.0300), 24, 24, L(4, '#c8202c', gloss=0.7), lo=(1, 4)); place(d, (-0.009, 0.030, 0.1515), (0, 0, -3))
    turn('cof', [(0.036, 0), (0.0385, 0.004), (0.0385, 0.085), (0.033, 0.100), (0.0325, 0.108)], L(2, '#3a1c0e', u=(0.27, 0.73), v=(0.10, 0.76), gloss=0.6, under=0.92), 48, 9, 250, (0.044, -0.062, 0), 5, loprof=[(0.038, 0), (0.0385, 0.085), (0.0325, 0.108)]); cap('col', 0.036, 0.022, mat('gl', '#c9a13a', 0.75, True), (0.044, -0.062, 0.107), 9)
    turn('hc', [(0.044, 0), (0.044, 0.140)], L(3, '#4b2a86', u=(0.26, 0.74), gloss=0.55), 60, 9, 250, (0.150, 0.020, 0), -7); cap('hcl', 0.0455, 0.014, mat('hcl', '#35195f', 0.55), (0.150, 0.020, 0.140), 10)
    SG = mat('sug', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.noise(0.0015, 2), [(0.3, '#f0ece2'), (0.7, '#ffffff')]), '#cfe0e4', n.map(z, 0.060, 0.064)), gloss=0.9))(*n.xyz())); turn('sj', [(0.032, 0), (0.034, 0.004), (0.034, 0.080)], SG, 48, 8, 250, (0.128, -0.075, 0), loprof=[(0.034, 0), (0.034, 0.080)]); cap('sjl', 0.0355, 0.016, STEEL(), (0.128, -0.075, 0.080), 9); ground()


def bottle(name, prof, m, at, yaw, cm, cr, ch, lo=8, lpr=None, squash=None):
    """a bottle or a jar and its cap (cm: the cap's material, cr/ch: how wide and high)"""
    turn(name, prof, m, 48, lo, 250, at, yaw, loprof=lpr or [prof[0], *prof[2:]], squash=squash); z = max(p[1] for p in prof); cap(name + 'c', cr, ch, cm, (at[0], at[1], at[2] + z - 0.002), lo)
@thing('tk-sauces', set='tewkes', tex=192, tris=1100, view=(0, 10))
def sauces():
    """vinegar, olive oil, brown sauce, ketchup, salad cream; Marmite, mustard, strawberry jam, honey and mint sauce in front"""
    C = [(300, 300, rect(0, 0, 300, 300, '#f4e9c8') + rect(0, 0, 300, 60, '#c81e1e') + T("SARSON'S", 150, 48, 50, '#fff', 'Oswald') + T('MALT', 150, 150, 80, '#5a2210', 'Playfair Display', 800) + T('VINEGAR', 150, 220, 62, '#5a2210', 'Playfair Display', 800) + rect(0, 260, 300, 40, '#c81e1e')),
         (300, 340, rect(0, 0, 300, 340, '#f3ecd0') + '<ellipse cx="150" cy="96" rx="34" ry="46" fill="#5d7a24"/><ellipse cx="200" cy="112" rx="26" ry="36" fill="#7a9434"/>' + T('OLIVE', 150, 220, 82, '#3d5a1c', 'Playfair Display', 800) + T('OIL', 150, 296, 82, '#3d5a1c', 'Playfair Display', 800)),
         (300, 340, rect(0, 0, 300, 340, '#1f3f8a') + rect(0, 0, 300, 20, '#c9a13a') + T('HP', 150, 190, 170, '#fff', 'Archivo Black') + T('SAUCE', 150, 280, 76, '#f3d98a', 'Oswald') + rect(0, 320, 300, 20, '#c9a13a')),
         (300, 340, '<path d="M20 20 H280 L250 320 H50 Z" fill="#fff" stroke="#1c7a34" stroke-width="12"/>' + T('HEINZ', 150, 128, 78, '#1a1a1a', 'Playfair Display', 800) + T('TOMATO', 150, 190, 50, '#c81a1a', 'Oswald') + T('KETCHUP', 150, 252, 56, '#c81a1a', 'Oswald')),
         (300, 340, rect(0, 0, 300, 340, '#f7f0c8') + '<path d="M20 20 H280 L250 320 H50 Z" fill="#1c6fa8"/>' + T('SALAD', 150, 160, 74, '#fff', 'Oswald') + T('CREAM', 150, 236, 74, '#ffe98a', 'Oswald')),
         (300, 230, rect(0, 0, 300, 230, '#f5c417') + '<ellipse cx="150" cy="110" rx="122" ry="86" fill="#c8202c"/>' + T('MARMITE', 150, 134, 66, '#fff', 'Archivo Black')),
         (300, 230, rect(0, 0, 300, 230, '#f6d022') + T("COLMAN'S", 150, 88, 62, '#c81e1e', 'Oswald') + T('MUSTARD', 150, 168, 66, '#c81e1e', 'Archivo Black')),
         (300, 230, rect(0, 0, 300, 230, '#fbf5e6') + T('Strawberry', 150, 92, 62, '#b3141c', 'Dancing Script') + T('JAM', 150, 172, 84, '#b3141c', 'Playfair Display', 800) + '<path d="M40 190 q20 34 40 0 q-20 -22 -40 0M220 190 q20 34 40 0 q-20 -22 -40 0" fill="#d8202c"/>'),
         (300, 230, rect(0, 0, 300, 230, '#fff3c8') + T('Honey', 150, 118, 98, '#b36a08', 'Lobster') + '<path d="M110 150 l20 -12 20 12 v24 l-20 12 -20 -12Z M154 150 l20 -12 20 12 v24 l-20 12 -20 -12Z" fill="#f0a818"/>'),
         (300, 230, rect(0, 0, 300, 230, '#e8f2d8') + T('MINT', 150, 108, 88, '#1c6b30', 'Archivo Black') + T('SAUCE', 150, 184, 70, '#1c6b30', 'Oswald'))]
    pic, R = sheet('tk_sauces', C); L = lambda i, c, v, u=(0.26, 0.74), gl=0.92, t=1.25: lab('l%d' % i, pic, R[i], c, u, v, 0.45, t, under=gl)
    W, BK, GD, RD, GN = mat('white', '#f4f3ee', 0.5), mat('black', '#1c1a1a', 0.45), mat('goldc', '#c9a13a', 0.75, True), mat('redc', '#c0141c', 0.55), mat('greenc', '#1c6b30', 0.55)
    tall = lambda r, h, n: [(r * 0.9, 0), (r, 0.004), (r, h * 0.62), (r * 0.82, h * 0.72), (n * 1.25, h * 0.84), (n, h * 0.90), (n, h)]
    bottle('vin', tall(0.031, 0.205, 0.0125), L(0, '#4c1f0c', (0.12, 0.52)), (-0.172, 0.034, 0), 6, W, 0.0145, 0.022); bottle('oil', tall(0.034, 0.240, 0.012), L(1, '#5c6a1c', (0.10, 0.52)), (-0.088, 0.040, 0), -5, BK, 0.0145, 0.024); bottle('hp', tall(0.032, 0.185, 0.0135), L(2, '#2f140a', (0.08, 0.56)), (-0.004, 0.036, 0), 4, W, 0.0165, 0.020)
    bottle('ket', [(0.033, 0), (0.036, 0.004), (0.036, 0.10), (0.030, 0.135), (0.020, 0.160), (0.018, 0.166)], L(3, '#b3161a', (0.16, 0.76), gl=0.7), (0.082, 0.034, 0), -6, W, 0.021, 0.020, squash=(1, 0.72)); bottle('sal', [(0.032, 0), (0.035, 0.004), (0.035, 0.09), (0.029, 0.125), (0.019, 0.150), (0.017, 0.156)], L(4, '#f2e8b4', (0.16, 0.76), gl=0.7), (0.168, 0.030, 0), 7, mat('blc', '#1c6fa8', 0.5), 0.020, 0.020, squash=(1, 0.72))
    jar = lambda r, h: [(r * 0.93, 0), (r, 0.004), (r, h * 0.86), (r * 0.86, h)]
    bottle('mar', [(0.022, 0), (0.030, 0.008), (0.034, 0.028), (0.030, 0.048), (0.022, 0.056)], L(5, '#1c0f08', (0.18, 0.80)), (-0.130, -0.052, 0), -4, mat('yc', '#f5c417', 0.55), 0.024, 0.012); bottle('mus', jar(0.026, 0.066), L(6, '#d8a818', (0.14, 0.84)), (-0.050, -0.058, 0), 8, mat('yc', '#f5c417', 0.55), 0.0255, 0.012)
    ging = mat('ging', make=lambda n: (lambda x, y, z: dict(col=n.mix('#fbf4ec', '#c41f2a', n.mul(n.add(n.math('GREATER_THAN', n.math('FRACT', n.mul(x, 130)), 0.5), n.math('GREATER_THAN', n.math('FRACT', n.mul(n.add(y, z), 130)), 0.5)), 0.5)), gloss=0.15))(*n.xyz()))
    bottle('jam', jar(0.032, 0.080), L(7, '#8a0d16', (0.14, 0.80)), (0.030, -0.056, 0), -6, ging, 0.034, 0.013, 9); bottle('hon', jar(0.030, 0.072), L(8, '#d88a10', (0.14, 0.82)), (0.112, -0.060, 0), 5, GD, 0.029, 0.012); bottle('min', jar(0.025, 0.074), L(9, '#3c5a1c', (0.14, 0.80)), (0.184, -0.054, 0), -9, GN, 0.0245, 0.012); ground()


@thing('tk-canisters', set='tewkes', tex=192, tris=900, view=(0, 12))
def canisters():
    """what lives on the top shelf: enamel canisters, the shortbread and cake tins, plastic boxes with coloured lids, the old ice-cream tub"""
    tart = ''.join(rect(x, 0, w, 300, c, 0, f'opacity="{o}"') for x, w, c, o in [(30, 36, '#0f3a24', .8), (90, 10, '#f4d23a', .9), (150, 36, '#0f3a24', .8), (210, 10, '#fff', .8), (270, 36, '#0f3a24', .8), (330, 10, '#f4d23a', .9), (390, 36, '#0f3a24', .8), (450, 10, '#fff', .8)]) + ''.join(rect(0, y, 500, h, c, 0, f'opacity="{o}"') for y, h, c, o in [(24, 30, '#0f3a24', .6), (80, 8, '#f4d23a', .8), (130, 30, '#0f3a24', .6), (186, 8, '#fff', .7), (236, 30, '#0f3a24', .6)])
    C = [(400, 460, rect(0, 0, 400, 460, '#f6f4ec') + rect(0, 0, 400, 26, '#1e4f96') + rect(0, 434, 400, 26, '#1e4f96') + T('COFFEE', 200, 262, 92, '#1e4f96', 'Playfair Display', 800)), (400, 460, rect(0, 0, 400, 460, '#2a66ae') + T('SUGAR', 200, 262, 104, '#fff', 'Playfair Display', 800) + '<path d="M90 296 H310" stroke="#fff" stroke-width="8"/>'), (400, 460, rect(0, 0, 400, 460, '#bf1f24') + T('BISCUITS', 200, 262, 84, '#fff4dc', 'Playfair Display', 800) + '<path d="M80 296 H320" stroke="#fff4dc" stroke-width="8"/>'),
         (500, 300, rect(0, 0, 500, 300, '#a8141c') + tart + '<ellipse cx="250" cy="150" rx="190" ry="84" fill="#fbf3dc" stroke="#c9a13a" stroke-width="10"/>' + T('Shortbread', 250, 176, 78, '#7a1016', 'Playfair Display', 800)),
         (600, 240, rect(0, 0, 600, 240, '#f7f2e2') + rect(0, 0, 600, 90, '#7a4a2a') + T('VANILLA', 300, 70, 70, '#ffe9b8', 'Lobster') + T('SOFT SCOOP ICE CREAM', 300, 146, 50, '#7a4a2a', 'Oswald') + '<g transform="rotate(-2 300 196)">' + rect(150, 160, 300, 66, '#efe6b8') + T('BUTTONS', 300, 212, 54, '#1a2a8a', 'Kaushan Script') + '</g>'),
         (560, 200, rect(0, 0, 560, 200, '#173a24') + ''.join(f'<circle cx="{(i * 97) % 560}" cy="{(i * 53) % 200}" r="4" fill="#fff"/>' for i in range(60)) + T('Merry Christmas', 280, 120, 76, '#f6d98a', 'Great Vibes', 400) + rect(0, 0, 560, 16, '#c9a13a') + rect(0, 184, 560, 16, '#c9a13a'))]
    pic, R = sheet('tk_canis', C); L = lambda i, c, **k: lab('l%d' % i, pic, R[i], c, texel=k.pop('t', 1.1), gloss=k.pop('gloss', 0.75), **k); WD = ply('knobw', '#a8743c', 0.4)
    for i, (x, y, r, h, c, lc) in enumerate([(-0.178, 0.022, 0.049, 0.150, '#f6f4ec', '#1e4f96'), (-0.070, 0.030, 0.049, 0.142, '#2a66ae', '#f0eee6'), (0.046, 0.026, 0.055, 0.176, '#bf1f24', '#f0eee6')]):
        turn('can%d' % i, [(r - 0.002, 0), (r, 0.002), (r, h)], L(i, c, u=(0.27, 0.73), v=(0.03, 0.97)), 60, 10, 250, (x, y, 0), (5, -6, 3)[i], loprof=[(r, 0), (r, h)]); turn('cl%d' % i, [(r + 0.0015, 0), (r + 0.0015, 0.012), (r - 0.006, 0.018), (0, 0.022)], mat('clid%d' % i, lc, 0.75), 60, 10, 360, (x, y, h - 0.004), loprof=[(r + 0.0015, 0), (r + 0.0015, 0.012), (0, 0.022)]); ball('kn%d' % i, 0.011, WD, (x, y, h + 0.026), lo=1)
    SB = L(3, '#a8141c', gloss=0.7); carton('short', 0.150, 0.056, 0.115, SB, ply('ss', '#7a1016', 0.7), (0.158, 0.012, 0), -4, ply('ss', '#7a1016', 0.7)); turn('cake', [(0.076, 0), (0.077, 0.002), (0.077, 0.052)], L(5, '#173a24', u=(0.25, 0.75), gloss=0.75), 72, 12, 360, (0.158, 0.012, 0.057), 6, loprof=[(0.077, 0), (0.077, 0.052)]); turn('cakel', [(0.079, 0), (0.079, 0.016), (0.074, 0.019), (0, 0.020)], mat('ckl', '#c9a13a', 0.75, True), 72, 12, 360, (0.158, 0.012, 0.108), loprof=[(0.079, 0), (0.079, 0.018), (0, 0.020)])
    carton('ice', 0.150, 0.066, 0.075, L(4, '#f7f2e2', gloss=0.45), ply('is', '#f7f2e2', 0.45), (-0.115, -0.080, 0), 4); box('icl', (0.158, 0.083, 0.010), ply('icl', '#7a4a2a', 0.45), (-0.115, -0.080, 0.070), (0, 0, 4), r=0.004, lo=0)
    for i, (z, c, w) in enumerate([(0, '#2aa8a0', 0.12), (0.050, '#e0457a', 0.112)]): box('tb%d' % i, (w, 0.075, 0.040), mat('tubb', '#dfe8ea', 0.6), (0.050, -0.076, z + 0.020), (0, 0, (-6, 5)[i]), r=0.006, lo=0); box('tl%d' % i, (w + 0.007, 0.082, 0.009), mat('tbl%d' % i, c, 0.55), (0.050, -0.076, z + 0.0445), (0, 0, (-6, 5)[i]), r=0.003, lo=0)
    ground()



# ================================================================== IN THE CUPBOARDS: CROCKERY AND PANS
def china(name, base='#f7f4ec', rings=(), gloss=0.85, spots=None, axis=(0, 0), top=False):
    """glazed china. rings: (from, to, colour) measured out from the middle at `axis`"""
    def make(n):
        x, y, z = n.xyz(); x, y = n.add(x, -axis[0]), n.add(y, -axis[1]); r = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); c = base; up = n.math('GREATER_THAN', n.xyz(n.new('ShaderNodeNewGeometry').outputs['Normal'])[2], 0.35) if top else 1.0      # (top: painted on its upper side only)
        for a, b, col in rings: c = n.mix(c, col, n.mul(n.mul(n.math('GREATER_THAN', r, a), n.math('LESS_THAN', r, b)), up))
        return dict(col=c, gloss=gloss)
    return mat(name, make=make)
def pile(name, n, r, foot, step, dish, m, at=(0, 0, 0), lo=14, thick=0.004, arc=360, foot_in=0.6):
    """n plates or bowls in a pile: each one's rim shows, the top one's dish. step: how much higher each one sits; dish: how deep"""
    P = [(r * foot_in, 0)]
    for i in range(n): z = i * step + dish; P += [(r * (0.90 if step < dish else 0.93), z - thick * 2.4), (r - 0.001, z - thick * 0.9), (r, z - thick * 0.3), (r - 0.0014, z), (r * 0.965, z - thick * 0.5)]
    zt = (n - 1) * step + dish; P += [(r * 0.93, zt - thick * 1.1), (r * 0.70, zt - dish * 0.55 - thick * 0.4), (r * 0.62, zt - dish * 0.78), (0, zt - dish * 0.80)]
    return turn(name, P, m, 72, lo, arc, at, 0, loprof=[(r * foot_in, 0), (r * 0.985, dish - thick), (r, zt - 0.0005), (r * 0.62, zt - dish * 0.78), (0, zt - dish * 0.80)], smooth=50)

@thing('tk-plates', set='tewkes', tex=192, tris=420, view=(0, 16))
def plates():
    """the good plates: eight dinner plates with a blue band and a gold line, the side plates by them, the saucers on top"""
    A, Bx = (-0.082, 0), (0.132, -0.018); b, g = '#2c5aa0', '#c9a24a'
    pile('din', 8, 0.130, 0, 0.0075, 0.024, china('c1', rings=[(0.108, 0.1235, b), (0.1255, 0.1275, g)], axis=A, top=True), (*A, 0), 16)
    pile('side', 7, 0.086, 0, 0.0068, 0.018, china('c2', rings=[(0.070, 0.080, b), (0.0825, 0.0840, g)], axis=Bx, top=True), (*Bx, 0), 13); pile('sau', 5, 0.070, 0, 0.0075, 0.018, china('c3', rings=[(0.056, 0.064, b), (0.0665, 0.068, g)], axis=(Bx[0] + 0.004, Bx[1]), top=True), (Bx[0] + 0.004, Bx[1], 0.0545), 12); ground()

@thing('tk-bowls', set='tewkes', tex=128, tris=520, view=(0, 16))
def bowls():
    """cereal bowls in a pile, each a different colour; the white pudding basins; the blue and white milk jug"""
    cols = ['#d94f3a', '#f0b43a', '#3a8fa8', '#6fa34a', '#f4efe2']
    def bw(n):
        x, y, z = n.xyz(); c = cols[0]
        for i in range(1, 5): c = n.mix(c, cols[i], n.math('GREATER_THAN', z, 0.050 + (i - 0.62) * 0.0155))
        return dict(col=c, gloss=0.85)
    pile('b', 5, 0.076, 0, 0.0155, 0.058, mat('bw', make=bw), (-0.082, 0, 0), 14, foot_in=0.52); pile('p', 4, 0.058, 0, 0.020, 0.052, china('basin', '#f4f1e8'), (0.058, 0.030, 0), 12, thick=0.007, foot_in=0.58)
    def band(n): x, y, z = n.xyz(); return dict(col=n.mix('#f6f3ea', '#2a62ae', n.math('GREATER_THAN', n.math('FRACT', n.mul(z, 82)), 0.5)), gloss=0.85)
    M = mat('jug', make=band); turn('jug', curve([(0.030, 0), (0.038, 0.012), (0.041, 0.036), (0.035, 0.066), (0.031, 0.084), (0.036, 0.100)], 6) + [(0.033, 0.100), (0.028, 0.084), (0.0, 0.07)], M, 60, 10, 360, (0.122, -0.042, 0), loprof=[(0.031, 0), (0.041, 0.032), (0.032, 0.080), (0.036, 0.100), (0.030, 0.098), (0, 0.075)])
    tube('jh', [(0.152, -0.050, 0.088), (0.178, -0.056, 0.080), (0.180, -0.056, 0.050), (0.159, -0.050, 0.030)], 0.0052, M, 12, 4, 6, 3); ground()

def mug(name, m, at, yaw=0, r=0.041, h=0.094, lo=9, hand=1):
    L = [turn(name, [(r * 0.90, 0), (r * 0.97, 0.004), (r, 0.012), (r, h - 0.002), (r - 0.0015, h), (r - 0.0035, h - 0.002), (r - 0.004, h * 0.45), (0, h * 0.44)], m, 60, lo, 360, loprof=[(r * 0.96, 0), (r, h), (r - 0.004, h), (0, h * 0.5)])]; a = hand
    L.append(tube(name + 'h', [(a * (r - 0.002), 0, h * 0.80), (a * (r + 0.021), 0, h * 0.78), (a * (r + 0.025), 0, h * 0.46), (a * (r - 0.002), 0, h * 0.24)], 0.0048, m if not isinstance(m, list) else m[0], 12, 4, 6, 3)); return put(L, at, yaw)
@thing('tk-mugs', set='tewkes', tex=256, tris=950, view=(0, 12))
def mugs():
    """the everyday mugs, no two the same: a robin, blue stripes, red spots, a heart, Canvey Island, a Union Jack, NAN"""
    sp = ''.join(f'<circle cx="{(i % 9) * 60 + (30 if (i // 9) % 2 else 0)}" cy="{i // 9 * 52 + 20}" r="15" fill="#fff"/>' for i in range(54)); W = '#f8f5ee'
    C = [(500, 300, rect(0, 0, 500, 300, W) + '<ellipse cx="250" cy="160" rx="72" ry="66" fill="#8a6644"/><ellipse cx="236" cy="178" rx="50" ry="48" fill="#d8401c"/><circle cx="216" cy="112" r="40" fill="#8a6644"/><circle cx="204" cy="124" r="26" fill="#d8401c"/><circle cx="208" cy="104" r="6" fill="#111"/><path d="M180 112 l-22 8 22 6Z" fill="#e8a020"/><path d="M310 176 l60 34 -20 10 -56 -20Z" fill="#6a4a2e"/><path d="M236 224 v26 M260 224 v26" stroke="#5a3a1e" stroke-width="6"/><path d="M120 252 q130 -14 260 0" stroke="#7a5a3a" stroke-width="8" fill="none"/><circle cx="352" cy="244" r="9" fill="#c4121a"/><circle cx="370" cy="248" r="9" fill="#c4121a"/>'),
         (500, 300, rect(0, 0, 500, 300, W) + ''.join(rect(0, y, 500, 30, '#2a62ae') for y in range(14, 300, 60))), (500, 300, rect(0, 0, 500, 300, '#cf2530') + sp),
         (500, 300, rect(0, 0, 500, 300, W) + T('NAN', 250, 196, 130, '#c4204a', 'Lobster') + '<path d="M250 268 q-50 -36 -26 -54 q18 -10 26 10 q8 -20 26 -10 q24 18 -26 54" fill="#c4204a"/>'),
         (500, 300, rect(0, 0, 500, 300, '#9fd4ea') + '<circle cx="380" cy="70" r="36" fill="#ffd83a"/><path d="M0 214 q60 -24 125 0 t125 0 t125 0 t125 0 V300 H0Z" fill="#2a78b8"/>' + rect(0, 262, 500, 38, '#f2d79a') + T('CANVEY', 210, 122, 84, '#c4202a', 'Oswald') + T('ISLAND', 210, 186, 60, '#c4202a', 'Oswald')),
         (500, 300, rect(0, 0, 500, 300, '#1f3a7a') + '<path d="M0 0 L500 300 M500 0 L0 300" stroke="#fff" stroke-width="58"/><path d="M0 0 L500 300 M500 0 L0 300" stroke="#c4202a" stroke-width="22"/><path d="M250 0 V300 M0 150 H500" stroke="#fff" stroke-width="96"/><path d="M250 0 V300 M0 150 H500" stroke="#c4202a" stroke-width="56"/>')]
    pic, R = sheet('tk_mugs', C); bg = [W, '#f8f5ee', '#cf2530', W, '#9fd4ea', '#1f3a7a']; M = [lab('m%d' % i, pic, R[i], bg[i], (0.22, 0.78), (0.03, 0.97), 0.85, 1.35) for i in range(6)]; Y = mat('yel', '#f2b92e', 0.85, texel=0.8); G = mat('grn', '#3f8f5a', 0.85, texel=0.8); K = mat('blk', '#28282c', 0.85, texel=0.8)
    for i, (m, x, y, yaw, h) in enumerate([(M[0], -0.118, -0.052, 14, 1), (M[3], -0.010, -0.060, -6, 1), (M[4], 0.100, -0.050, 12, 1), (Y, -0.130, 0.052, 30, -1), (G, -0.030, 0.050, -20, 1), (K, 0.078, 0.054, 25, 1)]): mug('a%d' % i, m, (x, y, 0), yaw, hand=h)
    for i, (m, x, y, yaw, h) in enumerate([(M[1], -0.112, 0.004, -8, -1), (M[2], -0.006, 0.0, 5, 1), (M[5], 0.100, 0.006, -14, 1)]): mug('t%d' % i, m, (x, y, 0.0955), yaw, hand=h)
    ground()

@thing('tk-glasses', set='tewkes', tex=64, tris=760, view=(0, 14))
def glasses():
    """six tumblers, three wine glasses and Nan's little sherry glasses with a gold rim, on a paper liner"""
    GL = mat('glass', glass=('#e2f2f6', 0.30)); GD = mat('gold', '#d9b45a', 0.85, True); sh = mat('sherry', glass=('#f0c8d4', 0.42))
    def gl(name, prof, m, at, lo, lp): return turn(name, prof, m, 40, lo, 360, at, loprof=lp)
    for i, (x, y) in enumerate([(-0.125, -0.050), (-0.052, -0.056), (-0.130, 0.030), (-0.055, 0.026)]): gl('t%d' % i, [(0, 0.004), (0.026, 0.0), (0.033, 0.1), (0.031, 0.1), (0.025, 0.01), (0, 0.01)], GL, (x, y, 0), 8, [(0, 0.004), (0.026, 0), (0.033, 0.1), (0.031, 0.1), (0.025, 0.010), (0, 0.010)])
    for i, (x, y) in enumerate([(0.030, 0.040), (0.108, 0.046), (0.072, -0.016)]): p = [(0.032, 0.0), (0.004, 0.006), (0.0035, 0.075), (0.030, 0.100), (0.034, 0.128), (0.027, 0.168)]; gl('w%d' % i, p, GL, (x, y, 0), 8, p)
    for i, (x, y) in enumerate([(0.026, -0.066), (0.118, -0.062)]): p = [(0.021, 0), (0.003, 0.004), (0.003, 0.034), (0.017, 0.050), (0.0185, 0.082)]; gl('s%d' % i, p, sh, (x, y, 0), 7, p); torus('r%d' % i, 0.0186, 0.0009, GD, (x, y, 0.082), seg=40, side=8, lo=(9, 3))
    q = box('liner', (0.325, 0.215, 0.0012), mat('liner', make=lambda n: (lambda x, y, z: dict(col=n.mix('#fbf6ea', '#d9606a', n.mul(n.math('GREATER_THAN', n.math('FRACT', n.mul(x, 40)), 0.62), n.math('GREATER_THAN', n.math('FRACT', n.mul(y, 40)), 0.62))), gloss=0.1))(*n.xyz())), (0, 0, 0.0002), r=0.0004, lo=0)

@thing('tk-teaset', set='tewkes', tex=192, tris=1300, view=(0, 14))
def teaset():
    """the best tea set, roses and a gold line: the pot, the milk jug, the sugar bowl, cups and saucers in piles"""
    r = random.Random(8); rose = lambda x, y, s, c: f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})"><path d="M-34 10 q-22 -4 -30 14 q18 10 32 -4 M34 6 q24 -10 32 10 q-18 12 -32 0" fill="#5b8f4e"/><circle r="26" fill="{c}"/><circle cx="-8" cy="-6" r="17" fill="#f2a8b8"/><path d="M-14 4 q14 14 28 -2 M-10 -8 q12 -12 20 4" stroke="#b83a5c" stroke-width="5" fill="none"/><circle r="6" fill="#b83a5c"/></g>'
    C = [(720, 330, rect(0, 0, 720, 330, '#fbf7ee') + ''.join(rose(60 + i * 118 + r.uniform(-14, 14), 105 + (i % 2) * 105 + r.uniform(-12, 12), r.uniform(0.8, 1.25), ['#d94f74', '#e27a94'][i % 2]) for i in range(6)) + ''.join(f'<circle cx="{r.uniform(10, 700):.0f}" cy="{r.uniform(40, 300):.0f}" r="5" fill="{r.choice(["#7a9fd0", "#e8b84a", "#5b8f4e"])}"/>' for _ in range(40)) + rect(0, 0, 720, 12, '#cfa648') + rect(0, 318, 720, 12, '#cfa648'))]
    pic, R = sheet('tk_teaset', C); M = lab('rose', pic, R[0], '#fbf7ee', (0.0, 1.0), (0.12, 0.88), 0.88, 1.2); W = mat('wh', '#fbf7ee', 0.88, texel=0.8); GD = mat('gd', '#cfa648', 0.8, True)
    turn('pot', curve([(0.036, 0), (0.040, 0.004), (0.066, 0.036), (0.067, 0.062), (0.050, 0.096), (0.036, 0.106)], 6), M, 72, 13, 360, (-0.118, 0.012, 0), loprof=[(0.038, 0), (0.063, 0.028), (0.068, 0.054), (0.052, 0.094), (0.036, 0.106)]); turn('plid', curve([(0.038, 0.105), (0.032, 0.116), (0.012, 0.124), (0, 0.125)], 4), W, 48, 11, 360, (-0.118, 0.012, 0), loprof=[(0.038, 0.105), (0.028, 0.119), (0, 0.126)]); ball('pk', 0.009, GD, (-0.118, 0.012, 0.131), lo=1)
    tube('spout', [(-0.062, 0.000, 0.038), (-0.040, -0.004, 0.050), (-0.026, -0.006, 0.082), (-0.014, -0.008, 0.102)], [0.0165, 0.012, 0.008, 0.0068], W, 14, 6, 6, 3); tube('ph', [(-0.176, 0.018, 0.086), (-0.206, 0.022, 0.088), (-0.212, 0.022, 0.052), (-0.183, 0.018, 0.034)], 0.0056, W, 12, 4, 6, 3)
    for sx, yy in ((0.040, 0.030), (0.145, 0.022)):
        n = 'c%.2f' % sx; pile(n + 's', 4, 0.066, 0, 0.0075, 0.016, W, (sx, yy, 0), 12); torus(n + 'g', 0.0645, 0.0009, GD, (sx, yy, 0.0382), seg=64, side=8); onto(bpy.data.objects[n + 'g'])
        for j in range(2):
            z = 0.030 + j * 0.036; turn(n + 'c%d' % j, curve([(0.020, 0), (0.036, 0.018), (0.043, 0.045)], 6) + [(0.040, 0.045), (0.032, 0.016), (0, 0.008)], M, 60, 11, 360, (sx, yy, z), 40 * j, loprof=[(0.021, 0), (0.037, 0.018), (0.043, 0.045), (0.039, 0.044), (0, 0.010)]); a = (0.4, -0.5)[j]; tube(n + 'h%d' % j, [(sx + math.cos(a) * d, yy + math.sin(a) * d, z + q) for d, q in ((0.038, 0.036), (0.059, 0.038), (0.057, 0.018), (0.034, 0.014))], 0.0032, GD if 0 else W, 10, 3, 6, 3)
    turn('milk', curve([(0.018, 0), (0.028, 0.014), (0.026, 0.036), (0.021, 0.048), (0.026, 0.060)], 5) + [(0.023, 0.060), (0, 0.040)], M, 48, 9, 360, (0.010, -0.066, 0), loprof=[(0.020, 0), (0.029, 0.018), (0.021, 0.048), (0.026, 0.060), (0.022, 0.059), (0, 0.045)]); tube('mh', [(-0.012, -0.060, 0.053), (-0.030, -0.056, 0.050), (-0.030, -0.056, 0.030), (-0.017, -0.060, 0.020)], 0.003, W, 10, 3, 6, 3)
    turn('sug', curve([(0.020, 0), (0.034, 0.014), (0.036, 0.034), (0.030, 0.046)], 5), M, 48, 10, 360, (0.092, -0.066, 0), loprof=[(0.021, 0), (0.036, 0.020), (0.030, 0.046)]); turn('sl', [(0.032, 0.045), (0.026, 0.054), (0, 0.058)], W, 40, 10, 360, (0.092, -0.066, 0)); ball('sk', 0.0065, GD, (0.092, -0.066, 0.062), lo=1); ground()

@thing('tk-mixing', set='tewkes', tex=128, tris=700, view=(0, 16))
def mixing():
    """the big brown-and-cream mixing bowls one inside the other, a wooden spoon in; the enamel colander; the plastic measuring jug"""
    def cane(n):
        x, y, z = n.xyz(); a = n.math('ARCTAN2', n.add(y, 0), n.add(x, 0.085)); u = n.mul(a, 26 / TAU); d = n.math('ADD', n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', u), 0.5)), n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(n.add(z, 0.004), 24)), 0.5))); on = n.mul(n.map(d, 0.42, 0.5, 1, 0), n.map(z, 0.030, 0.034)); r = n.math('SQRT', n.add(n.mul(n.add(x, 0.085), n.add(x, 0.085)), n.mul(y, y))); ins = n.mul(n.math('GREATER_THAN', z, 0.0), n.math('LESS_THAN', r, 0.118))
        return dict(col=n.mix(n.ramp(n.noise(0.05, 3), [(0.3, '#c08a4e'), (0.7, '#d3a062')]), '#f4ecd8', n.mul(ins, n.map(z, 0.05, 0.06))), gloss=0.7, bump=n.bump(on, 0.0025))
    M = mat('cane', make=cane); W = mat('in', '#f4ecd8', 0.8); R = 0.128
    turn('big', [(0.070, 0), (0.074, 0.004), (0.112, 0.088), (0.121, 0.094), (R, 0.098), (R, 0.118), (0.123, 0.124), (0.116, 0.121), (0.108, 0.105), (0.066, 0.020), (0, 0.016)], [M, W], 96, 16, 360, (-0.085, 0, 0), mats=([0, 0, 0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 1, 1]), loprof=[(0.072, 0), (0.112, 0.090), (R, 0.099), (R, 0.121), (0.116, 0.121), (0.066, 0.045), (0, 0.045)], smooth=50)
    turn('small', [(0.060, 0.062), (0.094, 0.122), (0.103, 0.126), (0.103, 0.144), (0.098, 0.149), (0.091, 0.146), (0.056, 0.085), (0, 0.082)], [W, W], 80, 14, 360, (-0.085, 0, 0), loprof=[(0.072, 0.085), (0.103, 0.127), (0.103, 0.147), (0.092, 0.146), (0.056, 0.085), (0, 0.082)], smooth=50)
    WD = mat('wood', make=lambda n: dict(col=n.ramp(n.wave(0.004, 'X', 3), [(0.2, '#b98752'), (0.8, '#d6ac74')]), gloss=0.25)); tube('spn', [(-0.110, 0.010, 0.10), (-0.045, -0.010, 0.158), (0.010, -0.027, 0.206)], [0.0065, 0.0055, 0.0068], WD, 12, 5, 4, 1)
    def en(n):
        x, y, z = n.xyz(); a = n.math('ARCTAN2', n.add(y, -0.045), n.add(x, -0.118)); u, v = n.math('FRACT', n.mul(a, 24 / TAU)), n.math('FRACT', n.mul(z, 66)); d = n.math('SQRT', n.add(n.mul(n.math('SUBTRACT', u, 0.5), n.math('SUBTRACT', u, 0.5)), n.mul(n.math('SUBTRACT', v, 0.5), n.math('SUBTRACT', v, 0.5)))); h = n.mul(n.map(d, 0.17, 0.21, 1, 0), n.mul(n.map(z, 0.020, 0.022), n.map(z, 0.074, 0.076, 1, 0))); return dict(col=n.mix(n.mix('#f3f1ea', '#1f4f9a', n.map(z, 0.088, 0.089)), '#16181c', h), gloss=0.8)
    E = mat('enamel', make=en); turn('col', curve([(0.044, 0.010), (0.070, 0.036), (0.084, 0.070), (0.088, 0.094)], 6) + [(0.092, 0.096), (0.088, 0.098), (0.080, 0.070), (0, 0.030)], E, 80, 14, 360, (0.118, 0.045, 0), loprof=[(0.040, 0), (0.072, 0.040), (0.090, 0.097), (0.084, 0.096), (0.05, 0.045), (0, 0.040)], smooth=50); lathe('cf', [(0.040, 0), (0.044, 0.001), (0.046, 0.012)], E, 48, 12); place(bpy.data.objects['cf'], (0.118, 0.045, 0)); onto(bpy.data.objects['cf'])
    MJ = lab('mj', svg('tk_mj', 400, 400, ''.join(f'<path d="M60 {360 - i * 38} H{150 if i % 2 else 200}" stroke="#c4202a" stroke-width="9"/>' for i in range(8)) + T('ML', 290, 90, 60, '#c4202a', 'Oswald') + ''.join(T(str(q), 280, 376 - j * 76, 50, '#c4202a', 'Oswald') for j, q in enumerate([100, 200, 300]))), base='#e6eef0', u=(0.32, 0.68), v=(0.05, 0.95), gloss=0.7)
    turn('mjug', [(0.036, 0), (0.038, 0.003), (0.046, 0.108), (0.049, 0.112), (0.045, 0.112), (0.041, 0.07), (0, 0.06)], MJ, 60, 10, 360, (0.060, -0.075, 0), loprof=[(0.038, 0), (0.047, 0.112), (0.043, 0.111), (0, 0.07)]); tube('mjh', [(0.104, -0.075, 0.100), (0.132, -0.075, 0.096), (0.130, -0.075, 0.040), (0.098, -0.075, 0.028)], 0.006, mat('mjhm', '#dfe8ea', 0.7), 12, 4, 6, 3); ground()

def brush(name, col='#c6cacd', gloss=0.72, ang=True, at=(0, 0)):
    """spun or brushed metal"""
    return mat(name, col, gloss, True, make=lambda n: (lambda a: dict(col=n.mix(col, '#8f9498', n.map(a, 0.45, 0.75, 0, 0.45)), gloss=n.map(a, 0.3, 0.7, gloss - 0.08, gloss + 0.08)))(n.noise(0.005, 3, at=n.scale(n.obj(), (0.05, 0.05, 1) if ang else (1, 0.03, 1)))))
@thing('tk-pans', set='tewkes', tex=128, tris=850, view=(0, 16))
def pans():
    """the saucepans, biggest at the bottom, a lid on the top one, black handles all ways; the milk pan by them; the glass lids behind"""
    M, BK, IN = brush('ss'), mat('bk', '#1b1b1d', 0.45), brush('inn', '#9da2a6', 0.5); X = -0.070; z = 0
    for i, (r, h, yaw, st) in enumerate([(0.105, 0.105, -52, 0.066), (0.092, 0.095, -78, 0.062), (0.079, 0.082, -40, 0)]):
        turn('p%d' % i, [(r * 0.94, 0), (r * 0.99, 0.002), (r, 0.008), (r - 0.0008, 0.010), (r - 0.0008, h - 0.002), (r + 0.002, h), (r - 0.002, h + 0.0005), (r - 0.004, h - 0.004), (r - 0.004, h * 0.5), (0, h * 0.45)], [M, IN], 84, 14, 360, (X, 0.010, z), mats=([0] * 7 + [1, 1], [0, 0, 1, 1]), loprof=[(r * 0.97, 0), (r, h), (r - 0.004, h), (r - 0.004, h * 0.55), (0, h * 0.5)])
        L = [tube('h%d' % i, [(r - 0.002, 0, h * 0.80), (r + 0.03, 0, h * 0.86), (r + 0.09, 0, h * 0.92), (r + 0.135, 0, h * 0.90)], [0.0065, 0.0088, 0.0098, 0.0075], BK, 14, 5, 6, 2, flat=0.62), onto(ball('riv%d' % i, 0.0045, M, (r - 0.001, 0.008, h * 0.80), (0.5, 1, 1), sub=3))]; L[0].name = 'h%d' % i; put(L, (X, 0.010, z), yaw); z += st
    h = 0.082; z -= 0; r = 0.079; z = 0.128; turn('lid', curve([(r + 0.004, 0), (r + 0.002, 0.005), (r * 0.6, 0.014), (0, 0.018)], 5), M, 72, 14, 360, (X, 0.010, z + h), loprof=[(r + 0.004, 0), (r * 0.7, 0.012), (0, 0.018)]); lathe('kn', [(0.008, 0), (0.007, 0.010), (0.016, 0.018), (0.015, 0.024), (0, 0.027)], BK, 32, 9); put([bpy.data.objects['kn']], (X, 0.010, z + h + 0.016))
    EN = mat('milk', make=lambda n: (lambda x, y, zz: dict(col=n.mix('#f3f1e8', '#2f6fb4', n.map(zz, 0.066, 0.067)), gloss=0.82))(*n.xyz())); r = 0.056
    turn('mp', [(r * 0.8, 0), (r, 0.010), (r, 0.064), (r + 0.004, 0.072), (r, 0.0725), (r - 0.003, 0.062), (0, 0.03)], EN, 60, 12, 360, (0.122, -0.036, 0), loprof=[(r * 0.88, 0), (r, 0.012), (r + 0.003, 0.0722), (r - 0.003, 0.070), (0, 0.035)]); tube('mph', [(0.122 + r * 0.7, -0.036 - r * 0.7, 0.062), (0.122 + 0.075, -0.111, 0.068), (0.226, -0.140, 0.066)], [0.005, 0.0085, 0.0075], BK, 12, 5, 4, 2, flat=0.6)
    for i, (r, x, tip) in enumerate([(0.105, 0.088, 14), (0.088, 0.130, 14)]):
        q = turn('gl%d' % i, curve([(r, 0), (r * 0.6, 0.013), (0, 0.020)], 4), brush('gls%d' % i, '#aab4b8', 0.8), 72, 14, 360, loprof=[(r, 0), (r * 0.6, 0.014), (0, 0.020)]); t = torus('glr%d' % i, r, 0.003, M, seg=72, side=8, lo=(14, 3)); kk = lathe('glk%d' % i, [(0.008, 0.018), (0.007, 0.026), (0.014, 0.034), (0.012, 0.040), (0, 0.042)], BK, 24, 8)
        for o in (q, t, kk): place(o, rot=(90 - tip, 0, 0)); place(o, (x, 0.092 - i * 0.030, r * math.cos(math.radians(tip)) + 0.002))
    ground()

@thing('tk-frypans', set='tewkes', tex=128, tris=520, view=(0, 16))
def frypans():
    """three frying pans in a pile and the griddle pan stood behind them"""
    def coat(n): return dict(col=n.mix('#232325', '#3b3b3e', n.map(n.voronoi(0.003), 0.25, 0.05)), gloss=0.55)
    IN = mat('coat', make=coat); BK = mat('bk', '#17171a', 0.5); S1 = brush('ssf'); Z = 0
    for i, (r, h, yaw, c) in enumerate([(0.138, 0.045, -62, '#b3202a'), (0.120, 0.042, -95, '#2a2a2d'), (0.098, 0.038, -74, '#2f6f76')]):
        O = mat('out%d' % i, c, 0.75); turn('f%d' % i, [(r * 0.76, 0), (r * 0.80, 0.003), (r * 0.97, h - 0.004), (r, h), (r - 0.003, h + 0.001), (r * 0.94, h - 0.004), (r * 0.76, 0.006), (0, 0.005)], [O, IN], 84, 15, 360, (-0.010, 0.012, Z), mats=([0, 0, 0, 0, 1, 1, 1], [0, 0, 1, 1]), loprof=[(r * 0.78, 0), (r, h), (r - 0.003, h), (r * 0.76, 0.010), (0, 0.010)])
        L = [tube('fh%d' % i, [(r * 0.96, 0, h * 0.7), (r + 0.030, 0, h * 0.95), (r + 0.085, 0, h * 1.25), (r + 0.140, 0, h * 1.35)], [0.007, 0.0095, 0.0105, 0.0075], BK, 14, 5, 6, 2, flat=0.55), onto(tube('fs%d' % i, [(r * 0.96, 0, h * 0.7 + 0.0008), (r + 0.030, 0, h * 0.95 + 0.0008)], [0.0085, 0.0100], S1, 12, 5, 3, 1, flat=0.55))]; put(L, (-0.010, 0.012, Z), yaw); Z += 0.020
    ground()

@thing('tk-roasters', set='tewkes', tex=128, tris=520, view=(0, 16))
def roasters():
    """the big roasting tins inside one another, the wire rack in the top one, the bun tin and baking sheet stood up behind, a cake tin"""
    def worn(n): g = n.noise(0.02, 5, 0.65); return dict(col=n.ramp(g, [(0.28, '#3a3d42'), (0.55, '#565a60'), (0.72, '#6e6458')]), gloss=n.map(g, 0.3, 0.7, 0.55, 0.3))
    M = mat('tin', make=worn); MT = brush('al', '#b4b8bb', 0.6); 
    def tray(nm, w, d, h, m, at, lp=0.012):
        def fn(U, V):
            a = U * TAU; e = 0.16; cx, cy = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** e, -np.sign(np.cos(a)) * np.abs(np.cos(a)) ** e; k = np.interp(V, [0, 0.35, 0.42, 0.5, 0.56, 0.9, 1], [0.90, 0.985, 1.05, 1.05, 0.98, 0.89, 0.0]); z = np.interp(V, [0, 0.35, 0.42, 0.5, 0.56, 0.9, 1], [0, h - 0.002, h, h + 0.0015, h - 0.002, 0.004, 0.004]); return cx * w / 2 * k, cy * d / 2 * k, z
        o = grid(nm, fn, 160, 50, m, lo=None, wrap=True, smooth=45); a, b = w / 2, d / 2; V, F = [], []
        for k, z in ((0.90, 0), (1.05, h), (0.98, h), (0.89, 0.008)): V += [(-a * k, -b * k, z), (a * k, -b * k, z), (a * k, b * k, z), (-a * k, b * k, z)]
        for r in range(3): F += [(r * 4 + i, r * 4 + (i + 1) % 4, r * 4 + 4 + (i + 1) % 4, r * 4 + 4 + i) for i in range(4)]
        F.append((12, 13, 14, 15)); low(o, mesh(nm + 'l', V, F, m, 40)); place(o, at); return o
    tray('r1', 0.36, 0.25, 0.062, M, (-0.018, -0.012, 0)); tray('r2', 0.32, 0.215, 0.055, mat('tin2', make=worn), (-0.020, -0.012, 0.018)); W = mat('wire', '#c2c6c9', 0.75, True)
    for i in range(11): onto(tube('wr%d' % i, [(-0.020 + (i - 5) * 0.026, -0.105, 0.0275), (-0.020 + (i - 5) * 0.026, 0.081, 0.0275)], 0.0013, W, 8, 4, 1, 1))
    for y in (-0.08, 0.055): onto(tube('wc%.2f' % y, [(-0.16, y, 0.0280), (0.12, y, 0.0280)], 0.0018, W, 8, 4, 1, 1))
    # the bun tin, stood on its edge
    def bun(U, V):
        x, y = (U - 0.5) * 0.35, (V - 0.5) * 0.262; a, b = (U * 4) % 1 - 0.5, (V * 3) % 1 - 0.5; r = np.hypot(a, b); return x, y, -np.clip((0.40 - r) / 0.09, 0, 1) * 0.024
    L = [grid('bun', bun, 160, 120, MT, lo=(1, 1), smooth=50)]; [place(o, rot=(78, 0, 0)) for o in L]; place(L[0], (0.0, 0.142, 0.135)); sh = box('sheet', (0.385, 0.29, 0.004), M, r=0.0015, lo=0); place(sh, rot=(80, 0, 0)); place(sh, (-0.006, 0.172, 0.146))
    turn('cake', [(0.062, 0), (0.064, 0.002), (0.064, 0.060), (0.066, 0.062), (0.0635, 0.0625), (0.0615, 0.060), (0.061, 0.01), (0, 0.008)], brush('ck', '#c0c4c7', 0.68), 60, 12, 360, (0.055, 0.0, 0.024), loprof=[(0.064, 0), (0.065, 0.062), (0.061, 0.061), (0.060, 0.02), (0, 0.02)]); ground()

@thing('tk-casserole', set='tewkes', tex=128, tris=480, view=(0, 16))
def casserole():
    """the big orange cast-iron casserole with its lid on, the glass oval pie dish under a tea towel by it"""
    def en(n): x, y, z = n.xyz(); return dict(col=n.mix('#c8451a', '#ea7a2c', n.map(z, 0.0, 0.11)), gloss=0.88)
    M = mat('orange', make=en); C = CHROME(); q = (1.25, 1)
    turn('pot', [(0.096, 0), (0.102, 0.006), (0.108, 0.030), (0.110, 0.096), (0.112, 0.100)], M, 84, 16, 360, squash=q, loprof=[(0.098, 0), (0.109, 0.034), (0.112, 0.100)]); turn('lid', [(0.114, 0.101), (0.115, 0.106), (0.110, 0.111)] + curve([(0.104, 0.114), (0.07, 0.127), (0, 0.133)], 5), M, 84, 16, 360, squash=q, loprof=[(0.114, 0.100), (0.111, 0.111), (0.065, 0.128), (0, 0.133)]); onto(torus('rng', 0.085, 0.0022, M, (0, 0, 0.1215), seg=64, side=8)); o = bpy.data.objects['rng']; place(o, scale=(1.25, 1, 1))
    lathe('kn', [(0.010, 0.130), (0.009, 0.142), (0.021, 0.150), (0.021, 0.156), (0, 0.160)], C, 40, 10)
    for sg in (-1, 1): tube('ear%d' % sg, [(sg * 0.130, -0.034, 0.080), (sg * 0.160, -0.026, 0.084), (sg * 0.160, 0.026, 0.084), (sg * 0.130, 0.034, 0.080)], 0.0085, M, 14, 5, 6, 3, flat=0.7)
    ground()


# ================================================================== THE UTILITY'S CUPBOARDS
@thing('tk-undersink', set='tewkes', tex=192, tris=1000, view=(0, 12))
def undersink():
    """what's under every sink: bleach, floor cleaner, a trigger spray, Zoflora, dishwasher tablets, sponges, a roll of cloths"""
    W = lambda bg, x: rect(0, 0, 300, 400, bg) + x
    C = [(300, 400, W('#1f5fae', '<ellipse cx="150" cy="150" rx="136" ry="84" fill="#fff"/>' + T('DOMESTOS', 150, 172, 60, '#1f5fae', 'Archivo Black', x2='transform="rotate(-8 150 150)"') + T('THICK BLEACH', 150, 292, 44, '#ffe04a', 'Oswald') + T('KILLS GERMS DEAD', 150, 352, 32, '#fff', 'Oswald'))),
         (300, 400, W('#f6d81f', T('FLASH', 150, 150, 98, '#1c4aa0', 'Archivo Black', x2='transform="rotate(-6 150 120)"') + T('ALL PURPOSE', 150, 222, 46, '#c4202a', 'Oswald') + T('LEMON', 150, 370, 50, '#1c7a34', 'Oswald') + '<ellipse cx="150" cy="286" rx="62" ry="42" fill="#fff27a" stroke="#c9a81a" stroke-width="7"/>')),
         (300, 400, W('#e8402a', T('KITCHEN', 150, 120, 72, '#fff', 'Oswald') + T('POWER', 150, 206, 88, '#ffe04a', 'Archivo Black') + '<path d="M60 250 l40 40 90 -10 40 60 -80 -18 -60 30Z" fill="#fff"/>')),
         (300, 260, rect(0, 0, 300, 260, '#f7f0f6') + rect(0, 0, 300, 70, '#7a2f86') + T('Zoflora', 150, 56, 62, '#fff', 'Playfair Display', 800) + T('LINEN', 150, 142, 50, '#7a2f86', 'Oswald') + T('FRESH', 150, 196, 50, '#7a2f86', 'Oswald') + ''.join(f'<circle cx="{x}" cy="232" r="15" fill="{c}"/>' for x, c in ((60, '#d86aa8'), (110, '#8a6ad8'), (160, '#d86aa8'), (210, '#5a9ad8'), (250, '#8a6ad8')))),
         (440, 330, rect(0, 0, 440, 330, '#0f4fa8') + '<circle cx="330" cy="196" r="92" fill="#fff"/><circle cx="330" cy="196" r="62" fill="#d8202a"/><path d="M330 104 v184" stroke="#0f4fa8" stroke-width="20"/>' + T('FINISH', 190, 100, 96, '#fff', 'Archivo Black') + T('DISHWASHER', 126, 190, 46, '#ffe04a', 'Oswald') + T('TABLETS', 126, 246, 56, '#ffe04a', 'Oswald') + T('x 60', 126, 306, 46, '#fff', 'Oswald'))]
    pic, R = sheet('tk_usink', C); L = lambda i, c, v=(0.06, 0.72), t=1.25: lab('l%d' % i, pic, R[i], c, (0.22, 0.78), v, 0.5, t, under=0.55)
    sq = (1, 0.72); bottle('dom', [(0.040, 0), (0.044, 0.004), (0.044, 0.150), (0.034, 0.185), (0.018, 0.205), (0.016, 0.212)], L(0, '#1c56a2', (0.06, 0.70)), (-0.196, 0.030, 0), 7, mat('dc', '#d8202a', 0.5), 0.0195, 0.040, 9, squash=sq); bottle('fl', [(0.041, 0), (0.046, 0.004), (0.046, 0.17), (0.036, 0.205), (0.019, 0.225), (0.017, 0.232)], L(1, '#f2cf12', (0.06, 0.70)), (-0.092, 0.036, 0), -5, mat('fc', '#1c7a34', 0.5), 0.0205, 0.030, 9, squash=sq)
    turn('spr', [(0.036, 0), (0.040, 0.004), (0.040, 0.13), (0.024, 0.165), (0.0135, 0.18), (0.0135, 0.195)], L(2, '#e8402a', (0.06, 0.66)), 48, 9, 250, (0.010, 0.034, 0), 0, loprof=[(0.040, 0), (0.040, 0.13), (0.0135, 0.18), (0.0135, 0.195)], squash=sq); HD = mat('head', '#f4f4f0', 0.5); box('hd', (0.030, 0.075, 0.034), HD, (0.010, 0.018, 0.212), (-8, 0, 0), r=0.006, lo=0); box('trg', (0.012, 0.010, 0.050), mat('trg', '#d8202a', 0.5), (0.010, -0.012, 0.180), (22, 0, 0), r=0.003, lo=0); cyl('noz', 0.009, 0.009, 0.012, mat('noz', '#1c4aa0', 0.5), (0.010, -0.020, 0.217), (82, 0, 0), 24, 6)
    bottle('zof', [(0.024, 0), (0.026, 0.003), (0.026, 0.075), (0.014, 0.092), (0.013, 0.098)], L(3, '#e6d8ee', (0.10, 0.70)), (-0.142, -0.062, 0), -9, mat('zc', '#7a2f86', 0.55), 0.0155, 0.018)
    carton('fin', 0.155, 0.118, 0.085, lab('fl4', pic, R[4], '#0f4fa8', gloss=0.45, texel=1.2), ply('fs', '#0c4390'), (0.140, 0.020, 0), -4)
    def foam(n): v = n.voronoi(0.0035); y, _, z = n.xyz(); return dict(col=n.mix(n.mix('#e8c52f', '#2f8f41', n.math('GREATER_THAN', z, 0.020)), '#5a4a10', n.map(v, 0.22, 0.05, 0, 0.5)), gloss=0.05, bump=n.bump(n.map(v, 0, 0.35), 0.0008))
    FM = mat('foam', make=foam); [box('sp%d' % i, (0.090, 0.062, 0.028), FM, (-0.030 + i * 0.012, -0.068, 0.014 + i * 0.0285), (0, 0, (6, -9)[i]), r=0.004, lo=0) for i in range(2)]
    def cloth(n): x, y, z = n.xyz(); u, v = n.mul(z, 110), n.mul(x, 110); return dict(col=n.mix('#7fc4e0', '#f4f8fa', n.mul(n.add(n.math('GREATER_THAN', n.math('FRACT', u), 0.5), n.math('GREATER_THAN', n.math('FRACT', v), 0.5)), 0.5)), gloss=0.05, bump=n.bump(n.noise(0.002, 2), 0.0008))
    q = turn('roll', [(0.012, 0), (0.030, 0.0), (0.0305, 0.002), (0.0305, 0.108), (0.030, 0.110), (0.012, 0.110)], mat('jcloth', make=cloth), 48, 9, 360, loprof=[(0.012, 0), (0.0305, 0), (0.0305, 0.110), (0.012, 0.110)]); place(q, rot=(0, 90, 0)); place(q, (0.082, -0.066, 0.031), (0, 0, 5)); ground()

@thing('tk-laundry', set='tewkes', tex=192, tris=800, view=(0, 12))
def laundry():
    """washing powder, fabric softener, the stain powder tub, a wicker peg basket, spray starch"""
    C = [(400, 420, rect(0, 0, 400, 420, '#0d8a4a') + '<path d="M0 0 H400 V150 Q200 250 0 150Z" fill="#fff"/>' + T('Persil', 200, 128, 124, '#d8202a', 'Lobster') + '<path d="M70 330 q30 -110 130 -110 q110 0 130 110 q-130 60 -260 0" fill="#7fd0f0" opacity=".9"/>' + T('BIO POWDER', 200, 320, 56, '#fff', 'Oswald') + T('50 WASHES', 200, 392, 48, '#ffe04a', 'Oswald')),
         (320, 420, rect(0, 0, 320, 420, '#2f78c8') + T('Comfort', 160, 116, 84, '#fff', 'Pacifico') + '<ellipse cx="160" cy="236" rx="100" ry="74" fill="#ffe9b0"/><circle cx="130" cy="222" r="9" fill="#5a3a1e"/><circle cx="190" cy="222" r="9" fill="#5a3a1e"/><path d="M134 252 q26 26 52 0" stroke="#5a3a1e" stroke-width="7" fill="none"/>' + T('BLUE SKIES', 160, 376, 52, '#fff', 'Oswald')),
         (420, 300, rect(0, 0, 420, 300, '#e23a8a') + T('Vanish', 210, 128, 112, '#fff', 'Lobster') + T('OXI ACTION', 210, 210, 64, '#ffe04a', 'Oswald') + T('STAINS OUT', 210, 270, 44, '#fff', 'Oswald')),
         (260, 420, rect(0, 0, 260, 420, '#f2f2f4') + rect(0, 40, 260, 120, '#2a4a9a') + T('SPRAY', 130, 98, 58, '#fff', 'Oswald') + T('STARCH', 130, 150, 56, '#ffe04a', 'Oswald') + '<path d="M50 300 q60 -80 160 -20 v40 h-160Z" fill="#9ab8d8"/>')]
    pic, R = sheet('tk_laun', C); L = lambda i, c, v=(0.05, 0.75), t=1.2: lab('l%d' % i, pic, R[i], c, (0.24, 0.76), v, 0.5, t)
    carton('per', 0.170, 0.215, 0.095, lab('pf', pic, R[0], '#0d8a4a', gloss=0.4, texel=1.2), ply('ps', '#0a6e3a'), (-0.150, 0.025, 0), 4, ply('pt', '#f4f4f0')); sq = (1, 0.66)
    bottle('com', curve([(0.044, 0), (0.050, 0.010), (0.047, 0.10), (0.050, 0.15), (0.034, 0.190), (0.021, 0.205)], 4), L(1, '#2a6cb8'), (0.000, 0.032, 0), -6, mat('cc', '#f4f4f0', 0.5), 0.0225, 0.032, 9, lpr=[(0.046, 0), (0.048, 0.10), (0.050, 0.15), (0.034, 0.190), (0.021, 0.205)], squash=sq)
    turn('van', [(0.050, 0), (0.054, 0.004), (0.056, 0.095)], L(2, '#e23a8a', (0.04, 0.96)), 60, 11, 250, (0.112, 0.026, 0), 4, loprof=[(0.053, 0), (0.056, 0.095)]); cap('vl', 0.059, 0.016, mat('vl', '#f4f0f4', 0.5), (0.112, 0.026, 0.094), 12); turn('sta', [(0.025, 0), (0.026, 0.002), (0.026, 0.150), (0.020, 0.162)], L(3, '#f2f2f4', (0.05, 0.90)), 48, 8, 250, (0.198, 0.030, 0), -5, loprof=[(0.026, 0), (0.026, 0.150), (0.020, 0.162)]); cap('sl', 0.0215, 0.028, mat('scl', '#2a4a9a', 0.5), (0.198, 0.030, 0.160))
    def wick(n): u, v, _ = n.xyz(n.uv()); a = n.mul(u, 34); r = n.math('FLOOR', n.mul(v, 9)); w = n.math('SINE', n.add(n.mul(a, TAU), n.mul(r, math.pi))); h = n.mul(n.add(n.mul(w, 0.5), 0.5), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(v, 9)), 0.5)), 0.2, 0.5, 1, 0.2)); return dict(col=n.mix('#7a5226', '#d8ad6a', h), gloss=0.2, bump=n.bump(h, 0.003))
    WK = mat('wick', make=wick); turn('bas', [(0.050, 0), (0.055, 0.004), (0.067, 0.066), (0.070, 0.070), (0.066, 0.074), (0.062, 0.070), (0.056, 0.045), (0, 0.044)], WK, 72, 12, 360, (0.050, -0.066, 0), loprof=[(0.053, 0), (0.068, 0.070), (0.062, 0.070), (0.056, 0.046), (0, 0.046)]); r = random.Random(4); PC = [mat('pg%d' % i, c, 0.35, texel=0.7) for i, c in enumerate(['#d8b27a', '#e0457a', '#2f8fd0', '#f0c030', '#d8b27a'])]
    for i in range(9): a = i * 2.3; d = 0.012 + 0.030 * (i % 3) / 2; o = box('pg%d' % i, (0.011, 0.072, 0.010), PC[i % 5], r=0.002, lo=0); place(o, rot=(r.uniform(-25, 40), r.uniform(-20, 20), r.uniform(0, 180))); place(o, (0.050 + math.cos(a) * d, -0.066 + math.sin(a) * d, 0.062 + (i % 4) * 0.007))
    ground()

@thing('tk-sewshelf', set='tewkes', tex=192, tris=800, view=(0, 14))
def sewshelf():
    """the sewing cupboard: folded fabric in every pattern, balls of wool with the needles through, the biscuit tin that's really full of cotton, a jar of buttons"""
    r = random.Random(2); tart = lambda bg, a, b: rect(0, 0, 420, 90, bg) + ''.join(rect(x, 0, 22, 90, a, 0, 'opacity=".7"') for x in range(10, 420, 70)) + rect(0, 24, 420, 14, a, 0, 'opacity=".7"') + rect(0, 60, 420, 6, b)
    F = [tart('#a8202a', '#143a24', '#f4d23a'), rect(0, 0, 420, 90, '#f6ead8') + ''.join(f'<circle cx="{r.uniform(5, 415):.0f}" cy="{r.uniform(6, 84):.0f}" r="{r.uniform(7, 12):.0f}" fill="{r.choice(["#d94f74", "#e88aa4", "#5b8f4e", "#7a9fd0"])}"/>' for _ in range(60)), rect(0, 0, 420, 90, '#1f4f9a') + ''.join(f'<circle cx="{x}" cy="{y}" r="8" fill="#fff"/>' for x in range(14, 420, 34) for y in (18, 46, 74)), rect(0, 0, 420, 90, '#f4f0e4') + ''.join(rect(x, 0, 16, 90, '#3a9a8a') for x in range(6, 420, 34)), rect(0, 0, 420, 90, '#e8b430'), rect(0, 0, 420, 90, '#7a5aa0') + ''.join(rect(x, y, 14, 14, '#d8c4f0', 0, f'transform="rotate(45 {x} {y})"') for x in range(14, 420, 40) for y in (22, 66))]
    C = [(420, 90 * 6 + 0, ''.join(f'<svg y="{i * 90}" width="420" height="90">{s}</svg>' for i, s in enumerate(F))), (520, 200, rect(0, 0, 520, 200, '#123f8c') + rect(0, 0, 520, 14, '#c9a13a') + rect(0, 186, 520, 14, '#c9a13a') + '<ellipse cx="260" cy="100" rx="190" ry="74" fill="#f6ead0"/>' + T('Danish Butter', 260, 92, 56, '#123f8c', 'Lobster') + T('COOKIES', 260, 150, 58, '#b3202a', 'Oswald'))]
    pic, R = sheet('tk_sew', C); u0, u1, v0, v1 = R[0]; H = (v1 - v0) / 6
    for i in range(6): M = lab('fab%d' % i, pic, (u0, u1, v1 - (i + 1) * H + 0.004, v1 - i * H - 0.004), '#888888', gloss=0.05, texel=1.0); w = 0.185 - (i % 3) * 0.008; b = box('f%d' % i, (w, 0.150, 0.026), M, r=0.011, lo=1); uvbox(b, w, 0.026); uvbox(LOW['f%d' % i], w, 0.026); put([b], (-0.115 + (i % 2) * 0.004, 0.006, 0.0135 + i * 0.0268), (3, -4, 2, 5, -3, 1)[i])
    turn('dan', [(0.082, 0), (0.083, 0.002), (0.083, 0.052)], lab('dn', pic, R[1], '#123f8c', (0.27, 0.73), gloss=0.7, texel=1.2), 72, 13, 360, (0.090, 0.012, 0), 4, loprof=[(0.083, 0), (0.083, 0.052)]); turn('danl', [(0.085, 0), (0.085, 0.015), (0.081, 0.018), (0, 0.0185)], mat('dl', '#123f8c', 0.7), 72, 13, 360, (0.090, 0.012, 0.050), loprof=[(0.085, 0), (0.085, 0.017), (0, 0.0185)])
    def yarn(c, d): return lambda n: (lambda w: dict(col=n.mix(d, c, w), gloss=0.05, bump=n.bump(w, 0.002)))(n.map(n.wave(0.0062, 'X', 3.5), 0.2, 0.8))
    for i, (x, y, z, rr, c, d) in enumerate([(0.052, 0.006, 0.106, 0.038, '#d8404a', '#7a1a22'), (0.128, 0.018, 0.104, 0.036, '#4aa0b0', '#1f5a66'), (0.095, -0.036, 0.097, 0.029, '#f0c84a', '#a07a1a')]): ball('w%d' % i, rr, mat('wool%d' % i, make=yarn(c, d)), (x, y, z), rot=(i * 50, i * 70, 0), lo=2)
    for a, b in (((0.010, -0.040, 0.085), (0.150, 0.050, 0.190)), ((0.030, 0.050, 0.080), (0.180, -0.020, 0.182))): tube('nd%.2f' % a[0], [a, b], 0.0024, mat('ndl', '#c8ccd0', 0.7, True), 10, 4, 1, 1); ball('nk%.2f' % a[0], 0.005, mat('ndk', '#e0457a', 0.6), b, lo=1)
    def but(n): v = n.voronoi(0.013, out='Color'); q, g, _ = n.xyz(v); d = n.voronoi(0.013); return dict(col=n.mix(n.ramp(q, [(0.1, '#c4202a'), (0.3, '#f4f0e4'), (0.45, '#2f6fb4'), (0.6, '#f0c030'), (0.75, '#3f8f5a'), (0.9, '#e88aa4')]), '#1c1a18', n.map(d, 0.42, 0.55)), gloss=0.85)
    turn('jar', [(0.031, 0), (0.033, 0.004), (0.033, 0.062), (0.028, 0.072)], mat('buttons', make=but), 48, 9, 250, (0.198, -0.052, 0), loprof=[(0.033, 0), (0.033, 0.062), (0.028, 0.072)]); cap('jl', 0.031, 0.014, mat('jl', '#c9a13a', 0.7, True), (0.198, -0.052, 0.072), 9); ground()
def uvbox(o, w, h):
    """a box's picture straight on from the front, wrapped a little over its top"""
    me = o.data; P = pts(o); uv = me.uv_layers.active or me.uv_layers.new(); L = np.empty(len(me.loops), 'i'); me.loops.foreach_get('vertex_index', L); q = P[L]; lo, hi = P.min(0), P.max(0); D = hi[1] - lo[1]; a = np.empty(len(L) * 2, 'f'); a[0::2] = (q[:, 0] - lo[0]) / (hi[0] - lo[0]); a[1::2] = np.clip((q[:, 2] - lo[2]) / h, 0, 1) * 0.86 + 0.02; uv.data.foreach_set('uv', a)


# ================================================================== IN THE DRAWERS (front: the side you pull)
def knife(nm, at, yaw, M, H=None): return _flat(nm, [(0.0, 0.0065), (0.45, 0.0070), (0.47, 0.0050), (0.52, 0.0090), (0.85, 0.0098), (0.95, 0.0085), (1.0, 0.0020)], 0.215, M, at, yaw, 0.002)
def _flat(nm, W, ln, m, at, yaw, up=0.004, bowl=None, tines=False, lon=4):
    """a piece of cutlery: how wide it is all the way along, its bowl or its prongs. Handle towards you"""
    a = np.array(W)
    def fn(U, V):
        w = np.interp(V, a[:, 0], a[:, 1]); q = (U - 0.5) * 2; z = up * 0.6 + 0.0012 * (1 - q * q) + np.interp(V, [0, 0.35, 0.62, 0.78, 1], [0.001, 0.004, 0.0045, 0.0005, 0.002])
        if bowl: z = z - bowl * np.clip(1 - q * q, 0, 1) * np.clip(1 - ((V - 0.84) / 0.16) ** 2, 0, 1) - 0.0012 * (V > 0.7) * (1 - q * q)
        if tines: z = z - 0.004 * (np.abs(((U * 4) % 1) - 0.5) > 0.30) * (V > 0.80) * (np.abs(q) < 0.95)
        return q * w, V * ln, z
    o = grid(nm, fn, 28 if tines else 12, 60 if tines else 40, m, lo=(1, lon), smooth=60); return put([o], at, yaw)[0]
def spoon(nm, at, yaw, M, ln=0.195, k=1.0, **q): return _flat(nm, [(0, 0.0085 * k), (0.1, 0.0082 * k), (0.4, 0.0040 * k), (0.62, 0.0038 * k), (0.70, 0.010 * k), (0.80, 0.0185 * k), (0.90, 0.0195 * k), (0.97, 0.0125 * k), (1.0, 0.004 * k)], ln, M, at, yaw, bowl=0.007 * k, lon=6, **q)
def fork(nm, at, yaw, M, ln=0.195): return _flat(nm, [(0, 0.0085), (0.1, 0.0082), (0.4, 0.0040), (0.60, 0.0040), (0.70, 0.0110), (0.78, 0.0125), (1.0, 0.0115)], ln, M, at, yaw, tines=True, lon=5)
@thing('tk-cutlery', set='tewkes', tex=192, tris=700, view=(0, 60))
def cutlery():
    """the cutlery drawer: a wooden tray, knives, forks, dessert spoons, teaspoons across the front and the bits (the pie slice, the corn forks)"""
    WD = mat('tray', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4, at=n.scale(n.obj(), (1, 0.08, 1))), [(0.3, '#c79a62'), (0.7, '#dfb988')]), gloss=0.3)); M = mat('steel', '#cfd3d6', 0.82, True); W, D, H = 0.415, 0.375, 0.050
    same(box('fl', (W, D, 0.006), WD, (0, 0, 0.003), r=0.001, lo=0)); FR = -0.075      # (teaspoons and bits this side of it)
    for i, (x, y, w, d) in enumerate([(-W / 2 + 0.005, 0, 0.010, D), (W / 2 - 0.005, 0, 0.010, D), (0, -D / 2 + 0.005, W - 0.0202, 0.010), (0, D / 2 - 0.005, W - 0.0202, 0.010), (0, FR, W - 0.02, 0.007), (-0.068, (FR + D / 2) / 2, 0.007, D / 2 - FR - 0.01), (0.068, (FR + D / 2) / 2, 0.007, D / 2 - FR - 0.01), (0.02, (FR - D / 2) / 2, 0.007, D / 2 + FR - 0.01)]): box('w%d' % i, (w, d, H - (0.004 if i > 3 else 0)), WD, (x, y, 0.005 + H / 2), r=0.0015, lo=0)
    r = random.Random(3); y0 = FR + 0.022
    for c, f in enumerate((knife, fork, spoon)):
        cx = (-0.135, 0, 0.135)[c]
        for i in range(14): o = f('c%d%d' % (c, i), (cx + r.uniform(-0.040, 0.040), y0 + r.uniform(0, 0.012), 0.008 + i * 0.0016), r.uniform(-5, 5), M); (onto(o) if i < 8 else None)
    for i in range(9): o = spoon('t%d' % i, (-0.185 + r.uniform(0, 0.012), -0.130 + r.uniform(-0.024, 0.026), 0.008 + i * 0.0018), -90 + r.uniform(-7, 7), M, 0.135, 0.72); (onto(o) if i < 5 else None)
    BN = mat('bone', '#efe3c4', 0.6); q = _flat('pie', [(0, 0.008), (0.42, 0.009), (0.5, 0.006), (0.56, 0.022), (0.75, 0.028), (1, 0.003)], 0.17, M, (0.030, -0.120, 0.010), -84); tube('ph', [(0.030, -0.120, 0.017), (0.098, -0.1275, 0.018)], 0.0075, BN, 12, 5, 2, 1, flat=0.7); _flat('op', [(0, 0.012), (0.5, 0.012), (0.55, 0.004), (1, 0.004)], 0.12, mat('red', '#c4202a', 0.6), (0.040, -0.150, 0.010), -95)

@thing('tk-utensils', set='tewkes', tex=192, tris=700, view=(0, 60))
def utensils():
    """the big drawer: wooden spoons, the slotted spoon, the fish slice, the masher, the whisk, tongs, the potato peeler, a rolling pin at the back"""
    WD = mat('wood', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4, at=n.scale(n.obj(), (1, 0.1, 1))), [(0.3, '#b98752'), (0.7, '#dcb47e')]), gloss=0.25)); M = mat('steel', '#c9cdd0', 0.75, True); BK = mat('bk', '#1c1c1f', 0.45); RD = mat('rd', '#c4202a', 0.6)
    liner(mat('liner', make=lambda n: (lambda x, y, z: dict(col=n.mix('#e9ddc4', '#b9c9d6', n.mul(n.add(n.math('GREATER_THAN', n.math('FRACT', n.mul(x, 32)), 0.5), n.math('GREATER_THAN', n.math('FRACT', n.mul(y, 32)), 0.5)), 0.5)), gloss=0.2))(*n.xyz())))
    pin = lathe('pin', [(0, -0.190), (0.009, -0.188), (0.012, -0.170), (0.008, -0.140), (0.0235, -0.135), (0.0245, -0.13), (0.0245, 0.13), (0.0235, 0.135), (0.008, 0.140), (0.012, 0.170), (0.009, 0.188), (0, 0.190)], WD, 48, 8); place(pin, rot=(0, 90, 0)); place(pin, (0, 0.150, 0.028))
    hd = lambda nm, x, y, z, yaw, m, ln=0.13, r=0.0085: put([tube(nm, [(0, 0, 0), (0, ln * 0.5, 0.001), (0, ln, 0)], [r, r * 0.95, r * 0.65], m, 12, 5, 4, 1, flat=0.6)], (x, y, z), yaw); rod = lambda nm, x, y, z, yaw, a, b, m=M, r=0.003: put([tube(nm, [(0, a, 0), (0, b, 0)], r, m, 10, 4, 1, 1)], (x, y, z), yaw)
    for i, (x, yaw, k) in enumerate([(-0.195, -4, 1.25), (-0.150, 5, 1.1)]): spoon('ws%d' % i, (x, -0.170, 0.006 + i * 0.002), yaw, WD, 0.285, k * 1.05); hd('wh%d' % i, x, -0.170, 0.012 + i * 0.002, yaw, WD, 0.19, 0.0068)
    sl = spoon('ss', (-0.095, -0.160, 0.008), -6, M, 0.29, 1.5); hd('ssh', -0.095, -0.165, 0.014, -6, BK)
    for i in range(3): onto(put([box('sl%d' % i, (0.004, 0.034, 0.002), BK, (0, 0, 0.0), r=0.0008)], (-0.095 + 0.0265 + (i - 1) * 0.013, -0.160 + 0.247, 0.0075), -6)[0])
    hd('fsh', -0.030, -0.170, 0.012, 3, RD); rod('fsr', -0.030, -0.170, 0.012, 3, 0.12, 0.20); b = _flat('fsb', [(0, 0.024), (0.15, 0.036), (1, 0.040)], 0.095, M, (-0.040, 0.026, 0.008), 3, lon=1)
    for i in range(4): onto(put([box('fl%d' % i, (0.006, 0.060, 0.002), BK, (0, 0, 0), r=0.0008)], (-0.042 + (i - 1.5) * 0.015, 0.076, 0.0118), 3)[0])
    hd('mh', 0.045, -0.172, 0.018, -4, BK, 0.12); rod('mr', 0.045, -0.172, 0.018, -4, 0.11, 0.185); put([tube('mz', [(-0.040, 0.215, 0), (-0.028, 0.186, 0), (-0.014, 0.215, 0), (0, 0.186, 0), (0.014, 0.215, 0), (0.028, 0.186, 0), (0.040, 0.215, 0)], 0.0034, M, 10, 4, 5, 2)], (0.045, -0.172, 0.018), -4)
    hd('whh', 0.110, -0.168, 0.022, 6, M, 0.12, 0.0095)
    for i in range(4): a = i * math.pi / 4; put([tube('wl%d' % i, [(0.003 * math.cos(a), 0.118, 0.003 * math.sin(a)), (0.026 * math.cos(a), 0.180, 0.022 * math.sin(a)), (0.022 * math.cos(a), 0.222, 0.018 * math.sin(a)), (0, 0.238, 0), (-0.022 * math.cos(a), 0.222, -0.018 * math.sin(a)), (-0.026 * math.cos(a), 0.180, -0.022 * math.sin(a)), (-0.003 * math.cos(a), 0.118, -0.003 * math.sin(a))], 0.0011, M, 8, 3, 6, 1)], (0.110, -0.168, 0.024), 6)
    for s in (-1, 1): put([tube('tg%d' % s, [(0, 0.24, 0), (s * 0.012, 0.12, 0), (s * 0.016, 0.03, 0), (s * 0.010, 0, 0)], [0.006, 0.0075, 0.0085, 0.0095], M, 10, 4, 5, 2, flat=0.35)], (0.170, -0.140, 0.010), -4)
    hd('pe', 0.200, -0.170, 0.012, 2, mat('grn', '#2f8f41', 0.6), 0.085, 0.0075); _flat('peb', [(0, 0.006), (0.3, 0.009), (0.8, 0.008), (1, 0.002)], 0.075, M, (0.197, -0.086, 0.010), 2)

@thing('tk-rolls', set='tewkes', tex=192, tris=360, view=(0, 50))
def rolls():
    """foil, cling film and greaseproof in their long boxes, the freezer bags, a box of matches and a ball of string"""
    C = [(900, 150, rect(0, 0, 900, 150, '#c8ccd2') + rect(0, 0, 900, 24, '#1f4f9a') + T('KITCHEN FOIL', 450, 116, 92, '#1f4f9a', 'Archivo Black')), (900, 150, rect(0, 0, 900, 150, '#2f9ad8') + T('CLING FILM', 390, 106, 92, '#fff', 'Archivo Black') + '<circle cx="800" cy="74" r="56" fill="#ffe04a"/>' + T('30m', 800, 92, 50, '#1f4f9a', 'Oswald')), (900, 150, rect(0, 0, 900, 150, '#d8b98a') + T('GREASEPROOF PAPER', 450, 102, 76, '#6a3a18', 'Oswald') + rect(0, 128, 900, 22, '#6a3a18')),
         (420, 260, rect(0, 0, 420, 260, '#1c8a5a') + T('FREEZER', 210, 110, 88, '#fff', 'Oswald') + T('BAGS x 100', 210, 200, 70, '#ffe04a', 'Oswald')), (300, 200, rect(0, 0, 300, 200, '#d8a020') + rect(12, 12, 276, 176, '#b3202a') + T('MATCHES', 150, 120, 66, '#ffe9b0', 'Playfair Display', 800))]
    pic, R = sheet('tk_rolls', C); r = random.Random(1); liner(mat('liner', '#e9ddc4', 0.2, texel=0.4))
    for i, (y, yaw, x, w) in enumerate([(0.140, 1, 0, 0.330), (0.078, -2, 0.01, 0.315), (0.014, 2.5, -0.012, 0.325)]):
        M = lab('l%d' % i, pic, R[i], '#ffffff', gloss=0.6 if i == 0 else 0.4, texel=1.2); q = (0, 1, 2, 3); V = [(-w / 2, -0.026, 0), (w / 2, -0.026, 0), (w / 2, 0.026, 0), (-w / 2, 0.026, 0), (-w / 2, -0.026, 0.05), (w / 2, -0.026, 0.05), (w / 2, 0.026, 0.05), (-w / 2, 0.026, 0.05)]; UV = [(0, 0), (1, 0), (1, 1), (0, 1)]; sd = ply('s%d' % i, ['#1f4f9a', '#1c78b0', '#c4a070'][i])
        o = same(mesh('b%d' % i, V, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], [M, sd], None, UV * 4)); o.data.polygons.foreach_set('material_index', [0, 1, 1, 1]); put([o], (x, y, 0.003), yaw)
    M = lab('fb', pic, R[3], '#1c8a5a', gloss=0.4, texel=1.2); s = ply('fs', '#15704a'); o = same(mesh('fbx', [(-0.085, -0.05, 0), (0.085, -0.05, 0), (0.085, 0.05, 0), (-0.085, 0.05, 0), (-0.085, -0.05, 0.045), (0.085, -0.05, 0.045), (0.085, 0.05, 0.045), (-0.085, 0.05, 0.045)], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], [M, s], None, [(0, 0), (1, 0), (1, 1), (0, 1)] * 4)); o.data.polygons.foreach_set('material_index', [0, 1, 1, 1]); put([o], (-0.105, -0.095, 0.003), 7)
    M2 = lab('mt', pic, R[4], '#b3202a', gloss=0.4, texel=1.4); s2 = ply('ms', '#5a3a2a'); o = same(mesh('mtx', [(-0.036, -0.024, 0), (0.036, -0.024, 0), (0.036, 0.024, 0), (-0.036, 0.024, 0), (-0.036, -0.024, 0.02), (0.036, -0.024, 0.02), (0.036, 0.024, 0.02), (-0.036, 0.024, 0.02)], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], [M2, s2], None, [(0, 0), (1, 0), (1, 1), (0, 1)] * 4)); o.data.polygons.foreach_set('material_index', [0, 1, 1, 1]); put([o], (0.055, -0.110, 0.003), -18)
    ball('str', 0.036, mat('string', make=lambda n: (lambda w: dict(col=n.mix('#8a6a3a', '#dcc08a', w), gloss=0.05, bump=n.bump(w, 0.002)))(n.map(n.wave(0.0048, 'X', 4), 0.2, 0.8))), (0.150, -0.085, 0.037), lo=2); tube('sre', [(0.165, -0.118, 0.02), (0.140, -0.150, 0.005), (0.095, -0.155, 0.005), (0.080, -0.170, 0.005)], 0.0013, mat('se', '#dcc08a', 0.1), 6, 3, 5, 3)

@thing('tk-teatowels', set='tewkes', tex=192, tris=360, view=(0, 45))
def teatowels():
    """the tea-towel drawer: Canvey Island on top of one pile, blue checks, red stripes; the oven gloves folded by them"""
    C = [(520, 400, rect(0, 0, 520, 400, '#fbf7ec') + rect(14, 14, 492, 372, 'none', 0, 'stroke="#c4202a" stroke-width="10"') + T('CANVEY ISLAND', 260, 96, 68, '#1f4f9a', 'Lobster') + '<circle cx="420" cy="170" r="34" fill="#f0b82a"/><path d="M40 262 q40 -18 75 0 t75 0 t75 0 t75 0 t75 0 t70 0 V320 H40Z" fill="#3a8fc4"/><path d="M150 250 h130 l-24 34 h-86Z M210 246 v-96 l58 92Z M202 246 v-80 l-44 80Z" fill="#c4202a"/>' + T('Wish you were here', 260, 366, 40, '#c4202a', 'Dancing Script')),
         (520, 400, rect(0, 0, 520, 400, '#f6f4ec') + ''.join(rect(x, 0, 30, 400, '#2a62ae', 0, 'opacity=".6"') for x in range(20, 520, 62)) + ''.join(rect(0, y, 520, 30, '#2a62ae', 0, 'opacity=".6"') for y in range(20, 400, 62))),
         (400, 520, rect(0, 0, 400, 520, '#c4202a') + ''.join(f'<path d="M{x} {y} l12 -20 12 20 -12 20Z" fill="#fff"/>' for x in range(20, 400, 60) for y in range(30, 520, 60)) + rect(0, 200, 400, 120, '#f6f0e0') + T('HOT!', 200, 296, 100, '#c4202a', 'Archivo Black'))]
    pic, R = sheet('tk_tt', C); fab = lambda nm, i, c: lab(nm, pic, R[i], c, gloss=0.05, texel=1.15, bump=lambda n, x, y: n.noise(0.0016, 2)); liner(mat('liner', '#e9ddc4', 0.2, texel=0.4)); cols = ['#f4f0e6', '#c62828', '#2e7d32', '#f4f0e6', '#2a62ae']
    def stack(nm, x, y, w, d, n, top, yaw):
        def tw(q):
            _, yy, z = q.xyz(); k = q.math('FLOOR', q.mul(z, 1 / 0.0165)); c = cols[0]
            for i in range(1, 5): c = q.mix(c, cols[(i + n) % 5], q.math('GREATER_THAN', k, i - 0.5))
            xx, _, _ = q.xyz(); st = q.math('GREATER_THAN', q.math('FRACT', q.mul(q.add(xx, yy), 45)), 0.72); return dict(col=q.mix(c, '#fbf7ee', q.mul(st, 0.75)), gloss=0.05, bump=q.bump(q.noise(0.0016, 2), 0.0006))
        SM = mat('st' + nm, make=tw); L = [onto(box(nm + str(i), (w - (i % 2) * 0.004, d - (i % 3) * 0.003, 0.0165), SM, (0, 0, 0.0085 + i * 0.0165), r=0.0075)) for i in range(n)]; h = n * 0.0165; L.append(low(box(nm + 'bx', (w - 0.01, d - 0.01, h - 0.01), SM, (0, 0, h / 2), r=0.002), _pillow(nm + 'lo', w, d, h, SM)))
        t = grid(nm + 'top', lambda U, V: ((U - 0.5) * (w - 0.012), (V - 0.5) * (d - 0.012), h + 0.0008 - 0.0012 * (np.maximum(np.abs(U - 0.5), np.abs(V - 0.5)) * 2) ** 8), 24, 24, fab(nm + 'f', top, '#f6f4ec')); L.append(onto(t)); put(L, (x, y, 0.003), yaw)
    stack('a', -0.100, 0.052, 0.185, 0.225, 5, 0, 2); stack('b', 0.112, 0.030, 0.165, 0.255, 4, 1, -3)
    g = box('glv', (0.165, 0.088, 0.034), mat('glm', make=lambda q: dict(col='#a81a22', gloss=0.05, bump=q.bump(q.voronoi(0.012), 0.002))), (0, 0, 0.017), r=0.014, lo=1); t = grid('gt', lambda U, V: ((U - 0.5) * 0.140, (V - 0.5) * 0.066, 0.0346 - 0.002 * (np.maximum(np.abs(U - 0.5), np.abs(V - 0.5)) * 2) ** 4), 16, 16, lab('glt', pic, (R[2][0], R[2][1], 0.36, 0.63), '#c4202a', gloss=0.05, texel=1.2)); onto(t); put([g, t], (-0.105, -0.122, 0.003), -6)
def _pillow(nm, w, d, h, m):
    a, b, e = w / 2, d / 2, 0.006; V = [(-a + e, -b + e, 0), (a - e, -b + e, 0), (a - e, b - e, 0), (-a + e, b - e, 0), (-a, -b, 0.008), (a, -b, 0.008), (a, b, 0.008), (-a, b, 0.008), (-a, -b, h - 0.006), (a, -b, h - 0.006), (a, b, h - 0.006), (-a, b, h - 0.006), (-a + e, -b + e, h), (a - e, -b + e, h), (a - e, b - e, h), (-a + e, b - e, h)]; F = [(r * 4 + i, r * 4 + (i + 1) % 4, r * 4 + 4 + (i + 1) % 4, r * 4 + 4 + i) for r in range(3) for i in range(4)] + [(12, 13, 14, 15)]; return mesh(nm, V, F, m, 50)

@thing('tk-junk', set='tewkes', tex=192, tris=700, view=(0, 55))
def junk():
    """the drawer with everything in it: batteries, a torch, takeaway menus, birthday candles, keys, sellotape, a tape measure, blu-tack, a pack of cards"""
    r = random.Random(6)
    C = [(300, 440, rect(0, 0, 300, 440, '#b3141c') + rect(14, 14, 272, 412, 'none', 0, 'stroke="#f0c84a" stroke-width="6"') + T('GOLDEN', 150, 100, 66, '#f0c84a', 'Playfair Display', 800) + T('DRAGON', 150, 166, 66, '#f0c84a', 'Playfair Display', 800) + T('Chinese Takeaway', 150, 220, 36, '#fff', 'Lobster') + '<path d="M70 310 q80 -90 160 0 q-80 90 -160 0" fill="#f0c84a"/><path d="M100 310 h100 M120 280 v60 M180 280 v60" stroke="#b3141c" stroke-width="8"/>' + T('FREE PRAWN CRACKERS', 150, 404, 27, '#fff', 'Oswald')),
         (300, 440, rect(0, 0, 300, 440, '#f4efe0') + rect(0, 0, 300, 130, '#1f6b8a') + T('THE CODFATHER', 150, 84, 46, '#fff', 'Archivo Black', x2='textLength="270" lengthAdjust="spacingAndGlyphs"') + T('FISH &amp; CHIPS', 150, 186, 50, '#1f6b8a', 'Oswald') + ''.join(f'<path d="M24 {y} H190" stroke="#8a8a80" stroke-width="7"/><path d="M230 {y} H276" stroke="#8a8a80" stroke-width="7"/>' for y in range(226, 420, 30))),
         (220, 320, rect(0, 0, 220, 320, '#1f4f9a', 14) + rect(16, 16, 188, 288, '#fff', 8) + rect(28, 28, 164, 264, '#1f4f9a') + ''.join(f'<path d="M{28 + i * 27} 28 L28 {28 + i * 27} M{192 - i * 27} 292 L192 {292 - i * 27}" stroke="#fff" stroke-width="4"/>' for i in range(1, 7)) + '<circle cx="110" cy="160" r="40" fill="#fff"/><path d="M110 134 q-34 28 -12 42 q10 2 12 -8 q2 10 12 8 q22 -14 -12 -42" fill="#c4202a"/>'),
         (300, 180, rect(0, 0, 300, 180, '#1d1d1f') + rect(200, 0, 100, 180, '#c98a3a') + T('AA', 100, 124, 110, '#fff', 'Archivo Black'))]
    pic, R = sheet('tk_junk', C); L = lambda i, c, g=0.4, t=1.25: lab('l%d' % i, pic, R[i], c, gloss=g, texel=t); liner(mat('liner', '#d8ccb0', 0.2, texel=0.5))
    card = lambda nm, w, d, h, m, at, yaw, s: [setattr(o := same(mesh(nm, [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0), (-w / 2, -d / 2, h), (w / 2, -d / 2, h), (w / 2, d / 2, h), (-w / 2, d / 2, h)], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [m, s], None, [(0, 0), (1, 0), (1, 1), (0, 1)] * 5)), 'name', nm), o.data.polygons.foreach_set('material_index', [0, 1, 1, 1, 1]), put([o], at, yaw)]
    PP = ply('pp', '#e8e2d0', 0.1); card('m1', 0.125, 0.190, 0.004, L(1, '#f4efe0', 0.3), (-0.070, 0.060, 0.003), 12, PP); card('m0', 0.125, 0.190, 0.004, L(0, '#b3141c', 0.5), (-0.130, 0.045, 0.007), -9, PP); card('cards', 0.060, 0.090, 0.017, L(2, '#1f4f9a', 0.6), (0.020, -0.075, 0.003), 24, ply('cs', '#f4f0e6', 0.3))
    BT = mat('torch', '#1f4f9a', 0.55); CH = CHROME(); q = lathe('tor', [(0, 0), (0.014, 0.002), (0.0145, 0.10), (0.022, 0.125), (0.0235, 0.150), (0.022, 0.152), (0.018, 0.146), (0, 0.146)], [BT, CH, mat('lens', '#fff6d0', 0.9)], 48, 9, mats=[0, 0, 0, 1, 1, 2, 2]); place(q, rot=(-90, 0, 0)); place(q, (0.165, -0.020, 0.027), (0, 0, 14)); [onto(put([torus('tg%d' % i, 0.0146, 0.001, BT, rot=(90, 0, 0), seg=40, side=8)], (0.165 - math.sin(math.radians(14)) * (0.02 + i * 0.01), -0.020 + math.cos(math.radians(14)) * (0.02 + i * 0.01), 0.027), 14)[0]) for i in range(6)]
    bm = L(3, '#1d1d1f', 0.6)
    for i in range(4): b = turn('bat%d' % i, [(0.0, 0), (0.0070, 0), (0.0070, 0.050), (0.0, 0.050)], mat('batt', make=lambda n: (lambda u, v, w: dict(col=n.mix('#1d1d1f', '#c98a3a', n.math('GREATER_THAN', v, 0.72)), gloss=0.6))(*n.xyz(n.uv()))), 24, 6, 360, loprof=[(0.0070, 0), (0.0070, 0.050), (0, 0.050)]); place(b, rot=(0, 90, 0)); place(b, ((-0.180, -0.165, -0.120, -0.150)[i], (-0.105, -0.121, -0.145, -0.150)[i], 0.0105), (0, 0, (10, -4, 48, 80)[i]))
    TP = mat('tape', '#d9b26a', 0.6); t = turn('sello', [(0.019, 0), (0.033, 0), (0.033, 0.024), (0.019, 0.024), (0.019, 0.0)], [TP, mat('core', '#b38a5a', 0.1)], 60, 12, 360, (0.046, 0.142, 0.003), mats=[0, 0, 0, 1]); tm = box('tmeas', (0.066, 0.062, 0.030), mat('tmy', '#f2c21a', 0.5), (0.020, 0.030, 0.018), (0, 0, -14), r=0.009, lo=1); onto(put([box('tml', (0.036, 0.030, 0.0012), mat('tmb', '#1c1c1f', 0.4), r=0.0004)], (0.020, 0.030, 0.0335), -14)[0]); put([box('tmt', (0.034, 0.012, 0.001), mat('tms', '#f6e08a', 0.6), r=0.0002, lo=0)], (0.062, -0.002, 0.008), -14)
    for i, c in enumerate(['#e0457a', '#2f8fd0', '#f0c030', '#3f9a4a', '#e0457a', '#f4f0e6']): put([tube('cn%d' % i, [(0, 0, 0), (0, 0.062, 0)], 0.0026, mat('wax%d' % i, c, 0.5), 8, 4, 1, 1)], (0.070 + i * 0.0085, -0.150 + (i % 3) * 0.006, 0.006 + (i % 2) * 0.003), (i * 7) % 20 - 10)
    KY = mat('key', '#b9933a', 0.75, True); torus('kr', 0.017, 0.0014, CH, (-0.060, -0.115, 0.0050), (4, 0, 0), seg=48, side=8, lo=(10, 3))
    for i, a in enumerate((-150, -115, 160)):
        o = [onto(slab('ky%d' % i, [(math.cos(t) * 0.0105, math.sin(t) * 0.0105) for t in np.linspace(0.35, TAU - 0.35, 24)] + [(0.048, -0.0035), (0.048, 0.0), (0.043, 0.0032), (0.038, 0.0005), (0.033, 0.0035), (0.026, 0.0035)], 0.0022, KY if i else CH, bevel=0.0005))]; place(o[0], rot=(-90, 0, 0)); place(o[0], (0.014, 0, 0)); put(o, (-0.060 + math.cos(math.radians(a)) * 0.012, -0.115 + math.sin(math.radians(a)) * 0.012, 0.0045 + i * 0.002), a)
    q = turn('bulb', curve([(0.013, 0), (0.014, 0.022), (0.030, 0.055), (0.028, 0.078), (0, 0.092)], 5), [mat('bw', '#f4f2ea', 0.75), STEEL()], 40, 8, 360, loprof=[(0.013, 0), (0.014, 0.022), (0.030, 0.060), (0, 0.092)], mats=None); place(q, rot=(80, 0, 0)); place(q, (0.178, -0.062, 0.032), (0, 0, 4)); box('blu', (0.055, 0.032, 0.008), mat('blutack', '#3a8fd0', 0.2), (-0.010, -0.150, 0.008), (0, 0, 18), r=0.003, lo=0)


# ================================================================== IN THE OVEN, THE MICROWAVE AND THE FRIDGE
@thing('tk-ovenin', set='tewkes', tex=192, tris=1100, view=(0, 25))
def ovenin():
    """the turkey in its roasting tin, potatoes round it, on the oven's wire shelf"""
    def skin(n): g = n.noise(0.03, 4, 0.6); f = n.noise(0.0028, 2); x, y, z = n.xyz(); return dict(col=n.mix(n.ramp(n.add(n.mul(g, 0.8), n.map(z, 0.03, 0.17, 0.0, 0.25)), [(0.25, '#d8924a'), (0.5, '#b8682a'), (0.72, '#7e3a14')]), '#f0b870', n.map(n.noise(0.07, 2), 0.6, 0.8, 0, 0.35)), gloss=n.map(g, 0.3, 0.7, 0.75, 0.55), bump=n.bump(n.add(n.mul(f, 0.5), g), 0.0016))
    SK = mat('skin', make=skin); body = lambda P: S.smin(0.030, S.ellipsoid(P, (0, 0.010, 0.092), (0.115, 0.118, 0.070)), S.ellipsoid(P, (0, -0.020, 0.115), (0.080, 0.085, 0.052))) if False else None
    b = ball('bird', 0.115, SK, (0, 0.014, 0.088), (1.02, 1.12, 0.66), sub=6, lo=2)
    def sh(P, N):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]; keel = np.exp(-(x / 0.040) ** 2) * np.clip((z - 0.09) / 0.07, 0, 1) * np.exp(-((y - 0.02) / 0.075) ** 2) * 0.016; pinch = -np.exp(-((y + 0.105) / 0.03) ** 2) * 0.020 * np.exp(-(x / 0.035) ** 2); return keel + pinch + noise(P, 0.05, 2) * 0.004
    puff(b, sh)
    for s in (-1, 1):
        t = ball('th%d' % s, 0.05, SK, (0, 0, 0), (0.78, 1.25, 0.80), sub=5, lo=1); place(t, rot=(18, 0, s * 24)); place(t, (s * 0.082, -0.030, 0.082)); puff(t, lambda P, N: noise(P, 0.03, 4) * 0.003)
        tube('leg%d' % s, [(s * 0.070, -0.075, 0.092), (s * 0.052, -0.115, 0.096), (s * 0.036, -0.150, 0.105), (s * 0.030, -0.168, 0.110)], [0.030, 0.023, 0.0115, 0.0105], SK, 20, 7, 6, 2); ball('kn%d' % s, 0.0145, mat('bone', '#efe2c8', 0.4), (s * 0.028, -0.172, 0.111), (1, 0.8, 1), sub=3, lo=1)
        w = ball('wg%d' % s, 0.036, SK, (0, 0, 0), (0.55, 1.45, 0.62), sub=4, lo=1); place(w, rot=(-24, 0, s * -18)); place(w, (s * 0.112, 0.060, 0.082))
    tube('strg', [(-0.034, -0.148, 0.103), (0, -0.160, 0.112), (0.034, -0.148, 0.103)], 0.0022, mat('string', '#e8dcc0', 0.1), 8, 4, 4, 1); onto(bpy.data.objects['strg'])
    M = mat('tin', make=lambda n: (lambda g: dict(col=n.ramp(g, [(0.28, '#3a3d42'), (0.55, '#5a5e64'), (0.74, '#7a5a3a')]), gloss=n.map(g, 0.3, 0.7, 0.6, 0.35)))(n.noise(0.02, 5, 0.65))); IN = mat('fat', make=lambda n: dict(col=n.ramp(n.noise(0.03, 4), [(0.3, '#2c1608'), (0.6, '#5a3012'), (0.8, '#8a5218')]), gloss=0.9))
    a, c, h = 0.200, 0.172, 0.062; V, F, MI = [], [], []
    for k, z in ((0.92, 0), (1.0, h - 0.004), (1.05, h), (1.05, h + 0.003), (0.985, h), (0.90, 0.018)): V += [(-a * k, -c * k, z), (a * k, -c * k, z), (a * k, c * k, z), (-a * k, c * k, z)]
    for r in range(5): F += [(r * 4 + i, r * 4 + (i + 1) % 4, r * 4 + 4 + (i + 1) % 4, r * 4 + 4 + i) for i in range(4)]; MI += [0 if r < 4 else 0] * 4
    F.append((20, 21, 22, 23)); MI.append(1); t = same(mesh('tin', V, F, [M, IN], 20)); t.data.polygons.foreach_set('material_index', MI)
    for s in (-1, 1): tube('hn%d' % s, [(s * 0.205, -0.045, h), (s * 0.232, -0.040, h + 0.008), (s * 0.232, 0.040, h + 0.008), (s * 0.205, 0.045, h)], 0.0042, M, 12, 4, 6, 3)
    PO = mat('pot', make=lambda n: (lambda g: dict(col=n.ramp(g, [(0.28, '#a8601c'), (0.5, '#dc9c40'), (0.75, '#f2cc7c')]), gloss=0.45, bump=n.bump(g, 0.002)))(n.noise(0.012, 5, 0.7))); r = random.Random(9)
    for i, (x, y) in enumerate([(-0.160, -0.125), (-0.110, -0.135), (-0.165, -0.070), (0.158, -0.128), (0.108, -0.138), (0.166, -0.072), (-0.162, 0.115), (0.160, 0.118), (-0.105, 0.140), (0.106, 0.142), (0.0, -0.140)]):
        o = ball('po%d' % i, r.uniform(0.024, 0.029), PO, sub=4, lo=1); warp(o, lambda P: P * (1 + noise(P, 0.03, i, 2)[:, None] * 0.12)); place(o, rot=(r.uniform(0, 90), r.uniform(0, 90), r.uniform(0, 180)), scale=(1.15, 0.95, 0.85)); place(o, (max(-0.148, min(0.148, x)), max(-0.120, min(0.120, y)), 0.036))
    GR = mat('herb', '#3f6a2a', 0.2); [onto(ball('hb%d' % i, 0.0035, GR, (r.uniform(-0.16, 0.16), -0.14 + r.uniform(-0.01, 0.01), 0.055), (1.6, 0.6, 0.4), sub=2)) for i in range(5)]
@thing('tk-ovenrack', set='tewkes', tex=64, tris=90, view=(0, 25))
def ovenrack():
    """an oven shelf: chrome wire in a rim"""
    W, D = 0.565, 0.560; CH = mat('wire', '#b4b8bc', 0.8, True)
    for i in range(19): x = -W / 2 + 0.014 + i * (W - 0.028) / 18; _wire('w%d' % i, (x, -D / 2, 0.005), (x, D / 2, 0.005), 0.0022, CH)
    for y in (-0.15, 0.15): _wire('c%.2f' % y, (-W / 2, y, 0.003), (W / 2, y, 0.003), 0.003, CH)
    q = [(-W / 2 + 0.004, -D / 2 + 0.004, 0.005), (W / 2 - 0.004, -D / 2 + 0.004, 0.005), (W / 2 - 0.004, D / 2 - 0.004, 0.005), (-W / 2 + 0.004, D / 2 - 0.004, 0.005)]; [tube('r%d' % i, [q[i], q[(i + 1) % 4]], 0.0042, CH, 10, 4, 1, 1) for i in range(4)]

@thing('tk-micropud', set='tewkes', tex=128, tris=420, view=(0, 25))
def micropud():
    """a little pudding in its bowl on the microwave's glass plate, steaming hot: the plate with its ring and three feet"""
    G = mat('gl', '#c9dde2', 0.92); B2 = china('bowl', '#f4f0e6', rings=[(0.074, 0.0775, '#2a62ae')]); turn('pl', [(0.03, 0), (0.12, 0.0), (0.142, 0.006), (0.143, 0.009), (0.138, 0.009), (0.12, 0.004), (0, 0.004)], G, 84, 18, 360, loprof=[(0.12, 0), (0.143, 0.008), (0.12, 0.004), (0, 0.004)]); [onto(torus('rr%d' % i, 0.03 + i * 0.03, 0.0008, G, (0, 0, 0.0042), seg=64, side=6)) for i in range(3)]
    turn('bw', [(0.040, 0.004), (0.044, 0.006), (0.075, 0.046), (0.078, 0.052), (0.075, 0.053), (0.070, 0.047), (0.03, 0.012), (0, 0.011)], B2, 72, 14, 360, loprof=[(0.042, 0.004), (0.077, 0.049), (0.074, 0.052), (0.035, 0.014), (0, 0.012)])
    def pud(n): v = n.voronoi(0.009, out='Color'); r, _, _ = n.xyz(v); d = n.voronoi(0.009); cur = n.mul(n.map(d, 0.36, 0.2), n.math('GREATER_THAN', r, 0.45)); g = n.noise(0.004, 4, 0.7); return dict(col=n.mix(n.ramp(g, [(0.3, '#2c1206'), (0.7, '#5d2f12')]), n.ramp(r, [(0.5, '#1a0804'), (0.9, '#8a4a1a')]), cur), gloss=0.5, bump=n.bump(g, 0.001))
    b = ball('pd', 0.054, mat('pud', make=pud), (0, 0, 0.050), (1, 1, 0.80), sub=5, lo=2); CU = mat('cus', make=lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#f0bf3a'), (0.7, '#f9d76a')]), gloss=0.85))
    def cus(U, V): a = -U * TAU; run = 0.75 + 0.2 * np.sin(a * 3 + 1) + 0.12 * np.sin(a * 5 + 2); t = V * run * 1.25; r = 0.0555 + 0.0025 * (1 - V ** 6); return np.sin(a) * np.sin(t) * r, -np.cos(a) * np.sin(t) * r, 0.050 + np.cos(t) * r * 0.80
    grid('cus', cus, 96, 20, CU, lo=(14, 3), wrap=True); disc('pool', 0.066, CU, 0.034, lo=14)

@thing('tk-fr-milk', set='tewkes', tex=192, tris=700, view=(0, 12))
def frmilk():
    """in the fridge: semi-skimmed with its green top, orange juice, a box of eggs, the double cream"""
    C = [(360, 300, rect(0, 0, 360, 300, '#ffffff') + rect(0, 0, 360, 124, '#1c8a44') + T('MILK', 180, 106, 116, '#fff', 'Archivo Black') + T('SEMI', 180, 206, 84, '#1c8a44', 'Archivo Black') + '<path d="M0 262 q60 -30 120 0 t120 0 t120 0 V300 H0Z" fill="#8ac45a"/>'),
         (320, 560, rect(0, 0, 320, 560, '#f58a1c') + '<circle cx="160" cy="330" r="124" fill="#ffb02a"/><circle cx="160" cy="330" r="108" fill="#ffd87a"/>' + ''.join(f'<path d="M160 330 L{160 + 98 * math.cos(a):.0f} {330 + 98 * math.sin(a):.0f} A98 98 0 0 1 {160 + 98 * math.cos(a + .62):.0f} {330 + 98 * math.sin(a + .62):.0f}Z" fill="#f9941e"/>' for a in np.arange(0, 6.2, 0.785)) + T('ORANGE', 160, 100, 88, '#fff', 'Archivo Black', x2='textLength="290" lengthAdjust="spacingAndGlyphs"') + T('JUICE', 160, 178, 78, '#fff', 'Archivo Black') + T('with bits', 160, 512, 58, '#fff', 'Pacifico')),
         (300, 220, rect(0, 0, 300, 220, '#f7f2e2') + rect(0, 0, 300, 60, '#a8202a') + T('DOUBLE', 150, 46, 48, '#fff', 'Oswald') + T('CREAM', 150, 148, 78, '#a8202a', 'Playfair Display', 800))]
    pic, R = sheet('tk_frm', C); MK = lab('mk', pic, R[0], '#f6f8f6', (0.255, 0.745), (0.10, 0.56), 0.5, 2.0)
    def jug(U, V): cx, cy = _round(U, 1.44 * math.pi, 0.30, 0.047, 0.047); k = np.interp(V, [0, 0.03, 0.62, 0.74, 0.88, 0.95, 1], [0.92, 1, 1, 0.90, 0.48, 0.36, 0.36]); return cx * 0.047 * k, cy * 0.047 * k, V * 0.232
    grid('jug', jug, 70, 60, MK, lo=(9, 6)); place(bpy.data.objects['jug'], (-0.170, 0.012, 0), (0, 0, -6)); cap('jc', 0.0195, 0.018, mat('jc', '#1c8a44', 0.5), (-0.170, 0.012, 0.230), 9)
    tube('jh', [(-0.128, 0.020, 0.185), (-0.118, 0.022, 0.165), (-0.118, 0.022, 0.110), (-0.124, 0.020, 0.095)], 0.0075, mat('jhm', '#f6f8f6', 0.5), 12, 5, 5, 3)
    OJ = lab('oj', pic, R[1], '#f58a1c', gloss=0.55, texel=1.25); OS = ply('os', '#e8780f', 0.5); L = carton('oj', 0.078, 0.195, 0.076, OJ, OS); V = [(-0.039, -0.038, 0.195), (0.039, -0.038, 0.195), (0.039, 0.038, 0.195), (-0.039, 0.038, 0.195), (-0.039, 0, 0.225), (0.039, 0, 0.225), (-0.039, 0, 0.240), (0.039, 0, 0.240)]; L.append(same(mesh('gab', V, [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (4, 5, 7, 6)], ply('gt', '#f4f4ee', 0.5), None))); L.append(cap('ojc', 0.013, 0.014, mat('ojc', '#1c8a44', 0.5), (0, -0.021, 0.204))); place(L[-1], (0, 0.021, -0.204)); place(L[-1], rot=(38, 0, 0)); place(L[-1], (0, -0.021, 0.209)); put(L, (-0.055, 0.020, 0), 7)
    PU = mat('pulp', make=lambda n: (lambda g: dict(col=n.ramp(g, [(0.3, '#a89678'), (0.7, '#cdbd9e')]), gloss=0.05, bump=n.bump(g, 0.0012)))(n.noise(0.0025, 3))); EG = mat('egg', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#d59a68'), (0.7, '#eab98a')]), gloss=0.3))
    b = box('ebx', (0.155, 0.105, 0.038), PU, (0.098, 0.0, 0.019), (0, 0, -5), r=0.006, lo=0, taper=None)
    for i in range(6): a = math.radians(-5); x, y = (i % 3 - 1) * 0.048, (i // 3 - 0.5) * 0.047; e = ball('eg%d' % i, 0.0208, EG, (0.098 + x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), 0.046), (1, 1, 1.32), sub=4, lo=1); onto(torus('ec%d' % i, 0.0215, 0.0035, PU, (0.098 + x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), 0.038), seg=32, side=8))
    turn('crm', [(0.026, 0), (0.027, 0.002), (0.033, 0.078)], lab('cr', pic, R[2], '#f7f2e2', (0.24, 0.76), (0.06, 0.94), 0.4, 1.3), 48, 9, 250, (0.030, -0.070, 0), 6, loprof=[(0.027, 0), (0.033, 0.078)]); cap('crl', 0.035, 0.007, mat('crl', '#a8202a', 0.6), (0.030, -0.070, 0.077), 10); ground()

@thing('tk-fr-trifle', set='tewkes', tex=192, tris=700, view=(0, 16))
def frtrifle():
    """Nan's trifle in the cut-glass bowl: jelly, custard, cream, cherries and hundreds and thousands; the butter dish by it"""
    def lay(n):
        x, y, z = n.xyz(); w = n.mul(n.map(n.noise(0.03, 2), 0.3, 0.7, -1, 1), 0.004); zz = n.add(z, w); v = n.voronoi(0.018); c = n.mix('#a8121c', '#d9b070', n.mul(n.map(v, 0.45, 0.25), n.math('LESS_THAN', zz, 0.040))); c = n.mix(c, '#c8141f', n.math('GREATER_THAN', zz, 0.040)); c = n.mix(c, '#f4c23a', n.math('GREATER_THAN', zz, 0.066)); c = n.mix(c, '#fdf8ee', n.math('GREATER_THAN', zz, 0.100)); a = n.math('ARCTAN2', n.add(y, 0), n.add(x, 0.085)); d = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.add(n.mul(a, 22 / TAU), n.mul(z, 22))), 0.5)); e = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.add(n.mul(a, 22 / TAU), n.mul(z, -22))), 0.5)); f = n.math('MINIMUM', d, e); return dict(col=n.mix(c, '#ffffff', n.map(f, 0.07, 0.0, 0, 0.55)), gloss=0.95, bump=n.bump(n.map(f, 0, 0.16), 0.003))
    BW = mat('cut', make=lay); CRM = mat('cream', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#f6eedd'), (0.7, '#fffdf6')]), gloss=0.4)); CH = mat('cherry', '#b80f1c', 0.9); X = -0.085
    turn('bw', [(0.048, 0), (0.056, 0.002), (0.052, 0.012), (0.080, 0.040), (0.098, 0.085), (0.106, 0.128), (0.104, 0.129), (0.098, 0.116)], BW, 96, 18, 360, (X, 0, 0), loprof=[(0.054, 0), (0.052, 0.012), (0.082, 0.044), (0.106, 0.128), (0.099, 0.118)])
    def top(U, V): a = -U * TAU; r = V * 0.099; return X + np.sin(a) * r, -np.cos(a) * r, 0.118 + 0.014 * (1 - V ** 2) + 0.004 * np.sin(a * 5 + V * 9) * V * (1 - V) * 4
    grid('crm', top, 90, 30, CRM, lo=(18, 2), wrap=True, smooth=180); r = random.Random(3)
    for i in range(8):
        a = i * TAU / 8 + 0.2; p = (X + math.cos(a) * 0.076, math.sin(a) * 0.076, 0.122); s = grid('sw%d' % i, lambda U, V, p=p: (p[0] + np.cos(U * TAU) * (1 - V) * 0.017 * (1 + 0.16 * np.sin(U * TAU * 6 + V * 7)), p[1] + np.sin(U * TAU) * (1 - V) * 0.017 * (1 + 0.16 * np.sin(U * TAU * 6 + V * 7)), p[2] + V * 0.020), 48, 12, CRM, lo=(6, 1), wrap=True); (ball('ch%d' % i, 0.0085, CH, (p[0], p[1], p[2] + 0.022), sub=3, lo=1) if i % 2 == 0 else None)
    for i in range(70): a, q = r.uniform(0, TAU), 0.055 * math.sqrt(r.random()); onto(box('ht%d' % i, (0.0055, 0.0016, 0.0016), mat('h%d' % (i % 5), ['#e0457a', '#2f8fd0', '#f0c030', '#3f9a4a', '#fff'][i % 5] if i % 5 < 4 else '#ffffff', 0.4), (X + math.cos(a) * q, math.sin(a) * q, 0.1325 - q * q * 1.6), (0, 0, r.uniform(0, 180)), r=0.0006))
    DS = mat('dish', make=lambda n: (lambda x, y, z: dict(col=n.mix('#f6f2e8', '#2a62ae', n.mul(n.math('GREATER_THAN', z, 0.0105), n.math('LESS_THAN', z, 0.0135))), gloss=0.88))(*n.xyz())); box('bd', (0.165, 0.100, 0.013), DS, (0.112, -0.010, 0.0075), (0, 0, 8), r=0.005, lo=1); BU = mat('butter', make=lambda n: dict(col=n.ramp(n.noise(0.03, 2), [(0.3, '#f2d468'), (0.7, '#f9e594')]), gloss=0.45)); q = box('but', (0.108, 0.062, 0.038), BU, (0.106, -0.011, 0.033), (0, 0, 8), r=0.004, lo=1)
    onto(put([slab('crl', [(-0.016, -0.0245), (0.0, -0.0245), (0.0, 0.0245), (-0.016, 0.0245)], 0.004, BU, bevel=0.001)], (0.054, -0.018, 0.034), 98)[0]); _flat('kn', [(0.0, 0.0075), (0.42, 0.0085), (0.46, 0.0055), (0.50, 0.0095), (0.92, 0.0105), (1.0, 0.0030)], 0.17, STEEL(), (0.176, -0.090, 0.0145), 22); ground()

@thing('tk-fr-cheese', set='tewkes', tex=192, tris=760, view=(0, 25))
def frcheese():
    """the cheeseboard under the cling film's day off: cheddar, blue stilton, brie, red leicester, grapes; and a stack of yoghurts"""
    WD = mat('board', make=lambda n: dict(col=n.ramp(n.noise(0.03, 4, at=n.scale(n.obj(), (0.1, 1, 1))), [(0.3, '#8a5a2e'), (0.7, '#b98248')]), gloss=0.3)); box('bd', (0.280, 0.215, 0.018), WD, (-0.070, 0, 0.009), r=0.004, lo=1); G = 0.018
    def wedge(nm, r, h, a0, a1, rind, m, at, yaw):
        n = 14; A = [math.radians(a0 + (a1 - a0) * i / n) for i in range(n + 1)]; O = [(0, 0)] + [(math.cos(a) * r, math.sin(a) * r) for a in A]; o = slab(nm, O, h, m, bevel=0.002, lo=0); place(o, rot=(-90, 0, 0)); o2 = tube(nm + 'r', [(math.cos(a) * r, math.sin(a) * r, h / 2) for a in A[::3] + [A[-1]]], h * 0.505, rind, 12, 4, 3, 1, flat=0.10); q = onto(o2); put([o, q], (at[0], at[1], G + at[2] + 0), yaw); return o
    CD = mat('chd', make=lambda n: dict(col=n.ramp(n.noise(0.01, 4), [(0.3, '#eebf4a'), (0.7, '#f8da80')]), gloss=0.35, bump=n.bump(n.noise(0.008, 4), 0.001))); ST = mat('stil', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.01, 3), [(0.3, '#f0e6c4'), (0.7, '#faf5de')]), '#4a6a78', n.mul(n.map(n.noise(0.012, 5, 0.7), 0.52, 0.62), n.map(n.noise(0.04, 2), 0.35, 0.55))), gloss=0.3, bump=n.bump(n.noise(0.004, 4), 0.0015))); BR = mat('brie', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#efe6d2'), (0.7, '#fcfaf2')]), gloss=0.1)); RL = mat('leic', make=lambda n: dict(col=n.ramp(n.noise(0.012, 4), [(0.3, '#d8661a'), (0.7, '#ee8a34')]), gloss=0.35)); RD = mat('rind', '#8a6a3a', 0.2); WX = mat('wax', '#a8141c', 0.7)
    h = 0.052
    def wg(nm, pts2, hh, m, at, yaw): o = slab(nm, pts2, hh, m, bevel=0.0022, seg=2, lo=0); place(o, rot=(-90, 0, 0)); L = pts(o); place(o, (0, 0, -L[:, 2].min())); put([o], (at[0], at[1], G), yaw); return o
    wg('ched', [(0, -0.03), (0.105, -0.03), (0.105, 0.03), (0, 0.03)], 0.055, CD, (-0.190, 0.045), 6); arc = lambda r, a: [(0, 0)] + [(math.cos(t) * r, math.sin(t) * r) for t in np.linspace(-a, a, 8)]
    wg('stil', arc(0.098, 0.42), 0.062, ST, (-0.045, 0.060), -18); wg('bri', arc(0.105, 0.38), 0.032, BR, (-0.180, -0.052), 4); wg('red', arc(0.088, 0.45), 0.045, RL, (-0.030, -0.030), -28); r = random.Random(8); GP = mat('grape', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#4a1a3a'), (0.7, '#7a3a5e')]), gloss=0.7))
    for i in range(13): ball('gp%d' % i, 0.0098, GP, (-0.052 + r.uniform(-0.028, 0.020), -0.080 + r.uniform(-0.014, 0.016), G + 0.009 + (i % 3) * 0.010), sub=3, lo=1)
    C = [(300, 220, rect(0, 0, 300, 220, '#fdf8f8') + rect(0, 0, 300, 74, '#c42a4a') + T('Müller', 150, 60, 62, '#fff', 'Lobster') + '<path d="M100 160 q-10 -50 50 -46 q60 -4 50 46 q-20 40 -50 44 q-30 -4 -50 -44" fill="#d8202a"/><path d="M116 118 l34 14 34 -14 -20 -10 h-28Z" fill="#3f8f3a"/>'), (300, 220, rect(0, 0, 300, 220, '#fdf8ee') + rect(0, 0, 300, 74, '#e89a1c') + T('Müller', 150, 60, 62, '#fff', 'Lobster') + '<circle cx="150" cy="150" r="44" fill="#f6a83a"/><path d="M150 108 q30 -20 44 0 q-20 14 -44 0" fill="#3f8f3a"/>')]
    pic, R = sheet('tk_yog', C); FO = mat('foil', '#d8dce0', 0.8, True)
    for i in range(6): x, y, z = 0.130 + (i % 2) * 0.068, 0.030 - (i % 4 // 2) * 0.070, 0.0 if i < 4 else 0.0655; x += 0.004 * (i > 3); L = [turn('y%d' % i, [(0.0245, 0), (0.026, 0.002), (0.0305, 0.060)], lab('yl%d' % (i % 2), pic, R[(i + i // 2) % 2], '#fdf8f8', (0.24, 0.76), (0.04, 0.96), 0.45, 1.3), 40, 8, 250, loprof=[(0.0255, 0), (0.0305, 0.060)]), turn('yf%d' % i, [(0.0325, 0.060), (0.0325, 0.062), (0, 0.0635)], FO, 40, 9, 360, loprof=[(0.0325, 0.0605), (0, 0.0635)])]; put(L, (x, y, z), (6, -9, 4, 12, -5, 8)[i])
    ground()

@thing('tk-fr-ham', set='tewkes', tex=192, tris=520, view=(0, 20))
def frham():
    """the ham under its foil, a corner turned back; the bowl of peeled sprouts under cling film"""
    PL = china('pl', '#f6f2ea', rings=[(0.128, 0.134, '#2a62ae')]); lathe('plate', [(0, 0), (0.085, 0), (0.10, 0.008), (0.139, 0.015), (0.138, 0.017), (0.095, 0.011), (0, 0.010)], PL, 96, 20); low(bpy.data.objects['plate'], lathe('platel', [(0.088, 0.001), (0.139, 0.016), (0.095, 0.011), (0, 0.010)], PL, 20, None))
    F = mat('foil', metal=True, make=lambda n: dict(col='#d4d8dc', gloss=0.86, bump=n.bump(n.add(n.noise(0.03, 5, 0.75), n.mul(n.voronoi(0.022), 0.6)), 0.006))); b = ball('foil', 0.105, F, (0, 0, 0.068), (1.08, 0.88, 0.62), sub=6, lo=3); puff(b, lambda P, N: np.abs(noise(P, 0.035, 3, 3)) * 0.010 - 0.004)
    def crimp(U, V): a = -U * TAU; w = np.sin(a * 17) * 0.004 + np.sin(a * 29 + 1) * 0.003; k = 0.90 + V * 0.42; return np.sin(a) * 0.105 * 1.08 * k, -np.cos(a) * 0.105 * 0.88 * k, 0.028 - V * 0.010 + w * V * 1.5 - 0.006 * np.sin(V * 3.1)
    grid('crimp', crimp, 170, 10, F, lo=(20, 1), wrap=True)
    HM = mat('ham', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.noise(0.012, 4), [(0.3, '#d8787a'), (0.7, '#eda0a0')]), '#b8641c', n.math('GREATER_THAN', z, 0.10)), gloss=0.6))(*n.xyz())); s = ball('hamc', 0.050, HM, (0.066, -0.052, 0.060), (0.85, 0.75, 0.80), sub=4, lo=2)

@thing('tk-fr-door', set='tewkes', tex=192, tris=700, view=(0, 8))
def frdoor():
    """in the fridge door, one row a hand deep: mayonnaise, brown pickle, cranberry sauce, horseradish, pickled onions, mint jelly"""
    C = [(300, 230, rect(0, 0, 300, 230, '#fdfbf2') + rect(0, 0, 300, 66, '#1f4f9a') + T("HELLMANN'S", 150, 50, 46, '#fff', 'Oswald') + T('MAYO', 150, 166, 96, '#1f4f9a', 'Archivo Black')),
         (300, 230, rect(0, 0, 300, 230, '#5a2a12') + rect(10, 10, 280, 210, 'none', 8, 'stroke="#e8c04a" stroke-width="8"') + T('BRANSTON', 150, 92, 58, '#ffe9a8', 'Oswald') + T('PICKLE', 150, 172, 74, '#fff', 'Archivo Black')),
         (300, 230, rect(0, 0, 300, 230, '#fff') + T('Cranberry', 150, 100, 70, '#b3141c', 'Lobster') + T('SAUCE', 150, 180, 76, '#b3141c', 'Oswald')),
         (300, 230, rect(0, 0, 300, 230, '#f3f0dc') + T('HORSE', 150, 100, 80, '#2f5a24', 'Archivo Black') + T('RADISH', 150, 180, 74, '#2f5a24', 'Archivo Black')),
         (300, 230, rect(0, 0, 300, 230, '#f6d022') + T('PICKLED', 150, 92, 72, '#5a2a12', 'Oswald') + T('ONIONS', 150, 178, 80, '#5a2a12', 'Archivo Black')),
         (300, 300, rect(0, 0, 300, 300, '#f6e8b0') + T('Snowball', 150, 120, 78, '#c4202a', 'Lobster') + T('ADVOCAAT', 150, 210, 58, '#8a5a10', 'Oswald'))]
    pic, R = sheet('tk_frd', C); L = lambda i, c, v, gl=0.9: lab('l%d' % i, pic, R[i], c, (0.20, 0.80), v, 0.45, 1.3, under=gl); jar = lambda r, h: [(r * 0.93, 0), (r, 0.004), (r, h * 0.86), (r * 0.84, h)]
    def onions(n): v = n.voronoi(0.020); return dict(col=n.mix('#7a4a1c', '#e6d6a4', n.map(v, 0.55, 0.3)), gloss=0.9)
    BL, GD, RD, GN, W = mat('blc', '#1f4f9a', 0.55), mat('gc', '#c9a13a', 0.75, True), mat('rc', '#b3141c', 0.55), mat('gn', '#2f5a24', 0.55), mat('wc', '#f4f3ee', 0.5)
    bottle('may', jar(0.034, 0.118), L(0, '#f7f1d8', (0.12, 0.74), 0.7), (-0.205, 0, 0), 5, BL, 0.0325, 0.016, 10); bottle('pic', jar(0.032, 0.100), L(1, '#2f1608', (0.14, 0.78)), (-0.128, 0.002, 0), -6, GD, 0.030, 0.013, 10)
    bottle('adv', [(0.030, 0), (0.033, 0.004), (0.033, 0.125), (0.028, 0.150), (0.014, 0.176), (0.013, 0.205)], L(5, '#f0c23a', (0.10, 0.52), 0.85), (-0.046, 0, 0), 4, RD, 0.0155, 0.026, 10); bottle('cra', jar(0.029, 0.086), L(2, '#8a0d1c', (0.14, 0.80)), (0.030, 0, 0), -4, RD, 0.0275, 0.012, 10)
    bottle('hor', jar(0.027, 0.080), L(3, '#efe8d0', (0.14, 0.80), 0.7), (0.100, 0.002, 0), 8, GN, 0.0255, 0.012, 9); LO = L(4, '#7a4a1c', (0.42, 0.84)); bottle('oni', jar(0.034, 0.132), LO, (0.180, 0, 0), -5, GD, 0.0325, 0.014, 10); onto(turn('onv', [(0.0342, 0.006), (0.0342, 0.052)], mat('onm', make=onions), 48, 10, 250, (0.180, 0, 0), -5)); ground()

@thing('tk-fr-doorb', set='tewkes', tex=192, tris=600, view=(0, 8))
def frdoorb():
    """the shelf below: a pint of blue top, orange squash, lemonade, and three little Babychams for the ladies"""
    C = [(300, 260, rect(0, 0, 300, 260, '#fff') + rect(0, 0, 300, 110, '#1f5fae') + T('MILK', 150, 90, 96, '#fff', 'Archivo Black') + T('1 PINT', 150, 206, 76, '#1f5fae', 'Oswald')),
         (300, 300, rect(0, 0, 300, 300, '#1c7a3a') + '<circle cx="150" cy="214" r="66" fill="#f58a1c"/><circle cx="150" cy="214" r="50" fill="#ffc04a"/>' + T('ORANGE', 150, 82, 76, '#fff', 'Oswald') + T('SQUASH', 150, 138, 56, '#ffe04a', 'Oswald')),
         (300, 260, rect(0, 0, 300, 260, '#e8f4d8') + rect(0, 0, 300, 24, '#2f8a3a') + rect(0, 236, 300, 24, '#2f8a3a') + T('R.WHITES', 150, 104, 64, '#2f8a3a', 'Oswald') + T('LEMONADE', 150, 184, 62, '#c8a010', 'Oswald')),
         (300, 220, rect(0, 0, 300, 220, '#f6fbff') + T('Babycham', 150, 130, 72, '#1f6fc4', 'Lobster') + rect(0, 0, 300, 22, '#7ab8e8') + rect(0, 198, 300, 22, '#7ab8e8'))]
    pic, R = sheet('tk_frb', C); L = lambda i, c, v, gl=0.9: lab('l%d' % i, pic, R[i], c, (0.20, 0.80), v, 0.45, 1.3, under=gl)
    bottle('mlk', [(0.030, 0), (0.033, 0.004), (0.033, 0.100), (0.027, 0.130), (0.017, 0.150), (0.0165, 0.156)], L(0, '#f7f8f6', (0.08, 0.56), 0.6), (-0.190, 0, 0), 5, mat('mc', '#1f5fae', 0.5), 0.0185, 0.014, 10)
    bottle('sq', [(0.030, 0), (0.034, 0.004), (0.034, 0.140), (0.028, 0.176), (0.014, 0.204), (0.0135, 0.224)], L(1, '#f08a1c', (0.10, 0.54), 0.8), (-0.106, 0, 0), -6, mat('sc', '#1c7a3a', 0.5), 0.016, 0.018, 10)
    bottle('lem', [(0.030, 0), (0.033, 0.004), (0.033, 0.150), (0.026, 0.190), (0.0135, 0.216), (0.013, 0.236)], L(2, '#cfe4d4', (0.22, 0.56), 0.93), (-0.022, 0, 0), 4, mat('lc', '#f0c81a', 0.5), 0.0155, 0.018, 10)
    BC, FO = L(3, '#2f7a4a', (0.14, 0.50), 0.93), mat('fo', '#5aa0dc', 0.75, True)
    for i, x in enumerate((0.058, 0.116, 0.176)): bottle('bb%d' % i, [(0.020, 0), (0.0235, 0.004), (0.0235, 0.066), (0.019, 0.090), (0.011, 0.112), (0.0105, 0.134)], BC, (x, 0.002, 0), (6, -9, 3)[i], FO, 0.0125, 0.026, 9)
    ground()

@thing('tk-salad', set='tewkes', tex=192, tris=640, view=(0, 20))
def salad():
    """the salad drawer's veg: carrots with their tops, sprouts, a lettuce, an onion, a cucumber"""
    CR = mat('car', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4, at=n.scale(n.obj(), (1, 1, 1))), [(0.3, '#d8641a'), (0.7, '#f2882e')]), gloss=0.35, bump=n.bump(n.wave(0.012, 'Y', 6), 0.0008))); GN = mat('top', '#4f8a34', 0.2); r = random.Random(5)
    for i, (x, y, z, a) in enumerate([(-0.190, -0.090, 0.018, 8), (-0.150, -0.085, 0.018, -6), (-0.115, -0.092, 0.018, 4), (-0.170, -0.080, 0.050, -10), (-0.130, -0.085, 0.050, 12)]): L = [tube('cr%d' % i, [(0, 0, 0), (0, 0.03, 0), (0, 0.12, 0), (0, 0.175, 0)], [0.012, 0.0185, 0.0135, 0.003], CR, 16, 7, 4, 2), tube('ct%d' % i, [(0, 0.004, 0), (0, -0.026, 0.006)], [0.006, 0.0035], GN, 8, 4, 2, 1)]; put(L, (x, y, z), a)
    SP = mat('spr', make=lambda n: (lambda v: dict(col=n.mix(n.ramp(n.noise(0.012, 3), [(0.3, '#4e7c2c'), (0.7, '#86ac4c')]), '#d3e0a0', n.map(v, 0.06, 0.0, 0, 0.7)), gloss=0.3, bump=n.bump(n.map(v, 0, 0.1), 0.001)))(n.voronoi(0.016, out='Distance')))
    for i in range(12): k = i % 5; b = ball('sp%d' % i, 0.019, SP, (0.050 + (i % 4) * 0.037 + r.uniform(-0.005, 0.005) + (0.018 if i // 4 == 2 else 0), -0.070 + (i // 4 % 2) * 0.040 + r.uniform(-0.005, 0.005), 0.018 + (i // 8) * 0.031), rot=(r.uniform(0, 90), r.uniform(0, 90), 0), sub=3, lo=1)
    def leaf(k):
        def fn(U, V): a = k * 2.4 + (U - 0.5) * 2.3; t = V * 1.9; rr = 0.074 + 0.004 * k + 0.008 * np.sin(U * 21 + k) * V; return -0.040 + np.cos(a) * np.sin(t + 0.1) * rr, 0.055 + np.sin(a) * np.sin(t + 0.1) * rr * 0.9, 0.080 - np.cos(t + 0.1) * rr + 0.006 * np.sin(U * 17 + k * 2) * V
        return fn
    LT = mat('let', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(v, [(0.0, '#e6eeb4'), (0.5, '#a4cc54'), (1, '#5f9a30')]), '#e6eeb4', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.05, 0.0, 0, 0.7)), gloss=0.35, bump=n.bump(n.noise(0.01, 4, 0.7), 0.003)))(*n.xyz(n.uv()))); [grid('lf%d' % k, leaf(k), 30, 24, LT, lo=(5, 4), smooth=180) for k in range(6)]; ball('lc', 0.066, LT, (-0.040, 0.055, 0.078), lo=1)
    ON = mat('oni', make=lambda n: (lambda a: dict(col=n.mix(n.ramp(a, [(0.3, '#a8681f'), (0.7, '#dca050')]), '#7a4212', n.map(n.noise(0.05, 2), 0.55, 0.7, 0, 0.5)), gloss=0.55))(n.noise(0.006, 3, at=n.scale(n.obj(), (1, 1, 0.08))))); b = ball('on', 0.044, ON, (0.115, 0.060, 0.042), (1, 1, 0.92), sub=5, lo=2); warp(b, lambda P: np.stack([P[:, 0], P[:, 1], P[:, 2] + 0.022 * np.exp(-((P[:, 0] - 0.115) ** 2 + (P[:, 1] - 0.060) ** 2) / 0.00012) * (P[:, 2] > 0.05)], 1))
    CU = mat('cuc', make=lambda n: dict(col=n.mix('#1f5a26', '#5a9a44', n.mul(n.map(n.noise(0.008, 3), 0.5, 0.65), 0.6)), gloss=0.5)); tube('cu', [(0.0, 0.118, 0.022), (0.08, 0.120, 0.023), (0.17, 0.112, 0.022), (0.20, 0.108, 0.022)], [0.015, 0.0215, 0.021, 0.012], CU, 20, 7, 6, 2); ground()


# ================================================================== LIGHTS
@thing('tk-strip', set='tewkes', tex=128, tris=140, view=(20, -30), origin=(0, 0, 0))
def strip():
    """a fluorescent strip on the ceiling (nought is the ceiling, it hangs down from it): white tray, ribbed cover, end caps, the pull-cord's rose"""
    L = 0.66; W = mat('white', '#f4f4f0', 0.5, texel=0.6)
    def cov(n): u, v, _ = n.xyz(n.uv()); r = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(v, 14)), 0.5)); g = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)), 0.0, 0.5, 1, 0); return dict(col=n.mix('#d8dee2', '#ffffff', n.add(n.mul(g, 0.8), n.mul(r, 0.4))), gloss=0.6, bump=n.bump(r, 0.0012))
    C = mat('cover', make=cov); box('tray', (L - 0.004, 0.110, 0.014), W, (0, 0, -0.007), r=0.003, lo=0)
    def fn(U, V): a = (0.5 - V) * math.pi; return (U - 0.5) * (L - 0.044), np.sin(a) * 0.056, -0.012 - np.cos(a) ** 0.7 * 0.044
    grid('cover', fn, 30, 60, C, lo=(1, 7), smooth=70)
    for s in (-1, 1): q = [(math.sin(t) * 0.058, -0.012 - max(0, math.cos(t)) ** 0.7 * 0.047) for t in np.linspace(-math.pi / 2, math.pi / 2, 9)] + [(0.058, 0.0), (-0.058, 0.0)]; o = slab('cap%d' % s, q[::-1], 0.024, W, bevel=0.002, lo=0); place(o, rot=(0, 0, 90)); place(o, (s * (L / 2 - 0.012), 0, 0))

@thing('tk-spot', set='tewkes', tex=64, tris=120, view=(20, -35), origin=(0, 0, 0))
def spot():
    """a downlight in the ceiling: chrome ring, the bright reflector and the lamp's face"""
    CH = CHROME(); G = mat('refl', '#fff2d8', 0.8); lathe('ring', [(0.056, 0.0), (0.054, -0.006), (0.040, -0.006)], CH, 64, 14); lathe('in', [(0.040, -0.006), (0.030, 0.012), (0.026, 0.013)], G, 48, 14); lathe('lamp', [(0.026, 0.013), (0, 0.008)], mat('lamp', '#fffdf4', 0.6), 48, 10)

@thing('tk-beads', set='tewkes', tex=192, tris=900, view=(10, 2), origin=(0, 0, 0))
def beads():
    """the conservatory's crystal chandelier: a chrome dish on a rod, three rings of beads and long drops round the lamp (nought: the middle of the lamp)"""
    CH = CHROME()
    def cr(n): v = n.voronoi(0.006, out='Color'); r, g, _ = n.xyz(v); return dict(col=n.ramp(r, [(0.0, '#8fa4b4'), (0.35, '#cfdce6'), (0.7, '#ffffff'), (0.9, '#f2e2c4')]), gloss=0.97)
    K = mat('crystal', make=cr); lathe('dish', [(0.0, 0.118), (0.020, 0.118), (0.085, 0.108), (0.185, 0.075), (0.192, 0.066), (0.190, 0.056), (0.180, 0.052), (0.172, 0.060), (0.085, 0.092), (0, 0.098)], CH, 96, 20); low(bpy.data.objects['dish'], lathe('dl', [(0.0, 0.118), (0.085, 0.108), (0.192, 0.068), (0.186, 0.052), (0.10, 0.088), (0, 0.098)], CH, 20, None))
    tube('rod', [(0, 0, 0.115), (0, 0, 0.375)], 0.0065, CH, 14, 6, 1, 1); lathe('rose', [(0.0, 0.352), (0.016, 0.354), (0.052, 0.386), (0.055, 0.400)], CH, 56, 12); lathe('boss', [(0.0, 0.110), (0.020, 0.114), (0.022, 0.128), (0.010, 0.142), (0.007, 0.150)], CH, 40, 8)
    def drop(nm, r, h, at, n=4, lo=4):
        prof = [(0, 0), (r, h * 0.36), (r * 0.72, h * 0.62), (0, h)]; o = lathe(nm, prof, K, n * 2, lo, smooth=5); shade(LOW[nm], 5); place(o, at); return o
    for i in range(22): a = i * TAU / 22; x, y = math.cos(a) * 0.180, math.sin(a) * 0.180; drop('a%d' % i, 0.0105, 0.052, (x, y, 0.000 - (i % 2) * 0.026)); drop('b%d' % i, 0.0085, 0.024, (x, y, 0.028 if i % 2 == 0 else 0.026), lo=3)
    for i in range(14): a = (i + 0.5) * TAU / 14; x, y = math.cos(a) * 0.118, math.sin(a) * 0.118; drop('c%d' % i, 0.0115, 0.060, (x, y, -0.078 - (i % 2) * 0.018)); tube('s%d' % i, [(x, y, 0.084), (x, y, -0.020)], 0.0014, CH, 6, 3, 1, 1)
    torus('rng', 0.118, 0.0035, CH, (0, 0, 0.030), seg=72, side=10, lo=(18, 3))

@thing('tk-lantern', set='tewkes', tex=128, tris=460, view=(24, 8), origin=(0, 0, 0))
def lantern():
    """the wall lantern: black iron on a scrolled arm, four panes, a pointed hat (nought: the middle of its lamp; the wall's at y = 0.07)"""
    I = mat('iron', make=lambda n: dict(col=n.mix('#1c1c1e', '#3a3a3e', n.map(n.noise(0.005, 3), 0.5, 0.75, 0, 0.6)), gloss=0.45)); q = lathe('hat', [(0.0, 0.142), (0.006, 0.140), (0.009, 0.130), (0.012, 0.118), (0.050, 0.086), (0.092, 0.068), (0.094, 0.062), (0.086, 0.060), (0.0, 0.066)], I, 4, 4, smooth=20)
    for o in (q, LOW['hat']): o.data.transform(Matrix.Rotation(math.radians(45), 4, 'Z'))
    box('base', (0.108, 0.108, 0.010), I, (0, 0, -0.082), r=0.003, lo=0); lathe('fin', [(0, -0.120), (0.007, -0.114), (0.010, -0.104), (0.005, -0.096), (0.022, -0.088)], I, 40, 7); a, b = 0.046, 0.058
    for sx in (-1, 1):
        for sy in (-1, 1): tube('bar%d%d' % (sx, sy), [(sx * a, sy * a, -0.078), (sx * b, sy * b, 0.064)], 0.0045, I, 12, 4, 1, 1)
    GL = mat('pane', glass=('#ffe7b4', 0.26)); V = [(-a, -a, -0.078), (a, -a, -0.078), (a, a, -0.078), (-a, a, -0.078), (-b, -b, 0.064), (b, -b, 0.064), (b, b, 0.064), (-b, b, 0.064)]; same(mesh('panes', V, [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], GL, None))
    lathe('cup', [(0.0, -0.077), (0.018, -0.077), (0.016, -0.050), (0.013, -0.040), (0, -0.040)], mat('candle', '#f4ead0', 0.4), 32, 8); box('plate', (0.052, 0.008, 0.150), I, (0, 0.066, 0.030), r=0.003, lo=1); tube('arm', [(0, 0.064, 0.070), (0, 0.052, 0.100), (0, 0.030, 0.124), (0, 0.008, 0.134), (0, 0, 0.128)], 0.0055, I, 12, 5, 6, 3)
    for s in (0.085, -0.020): onto(cyl('sc%.2f' % s, 0.006, 0.005, 0.003, CHROME(), (0, 0.063, s), (90, 0, 0), 20))


# ================================================================== THE GARDEN ROOM
@thing('tk-leafart', set='tewkes', tex=192, tris=620, view=(-14, 8), origin=(0, 0, 0), cage=0.012)
def leafart():
    """the metal branch on the wall: a dark stem right across, fourteen beaten leaves in bronze, copper and gold (nought: its middle, on the wall)"""
    ST = mat('stem', '#3a2a1c', 0.5, True); at = lambda t: np.array([-0.66 + t * 1.32, -0.026 - 0.010 * math.sin(t * 3.1), -0.25 + t * 0.45 + 0.030 * math.sin(t * 5.5)]); tube('stem', [tuple(at(t)) for t in np.linspace(0, 1, 9)], [0.0085, 0.008, 0.0075, 0.007, 0.0065, 0.006, 0.0055, 0.005, 0.004], ST, 14, 5, 4, 1)
    def leaf_m(c0, c1):
        def make(n):
            u, v, _ = n.xyz(n.uv()); e = n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)); mid = n.map(e, 0.0, 0.035, 1, 0); rib = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(n.math('SUBTRACT', v, n.mul(e, 0.9)), 7)), 0.5)), 0, 0.16, 1, 0); ham = n.voronoi(0.010); h = n.add(n.math('MAXIMUM', mid, n.mul(rib, 0.6)), n.mul(ham, 0.5)); return dict(col=n.mix(n.mix(c0, c1, n.add(n.mul(v, 0.7), n.mul(n.noise(0.03, 3), 0.4))), '#3a220f', n.mul(n.map(e, 0.36, 0.5), 0.55)), gloss=n.map(ham, 0, 0.5, 0.78, 0.5), bump=n.bump(h, 0.0022))
        return make
    MM = [mat('lf%d' % i, metal=True, make=leaf_m(a, b)) for i, (a, b) in enumerate([('#a8741c', '#ecc25a'), ('#5e3816', '#a8703a'), ('#8a4a22', '#d08a54'), ('#4a2a16', '#8a5430')])]
    for i in range(14):
        t = 0.04 + i / 13 * 0.94; p = at(t); up = 1 if i % 2 else -1; ln = 0.200 - abs(t - 0.45) * 0.07; ang = math.radians(18.8 + up * 47); tw = 0.25 * up; r = random.Random(i); d = np.array([math.cos(ang), 0, math.sin(ang)]); s = np.array([-math.sin(ang), 0, math.cos(ang)])
        def fn(U, V, p=p, d=d, s=s, ln=ln, tw=tw, r0=r.uniform(-0.012, 0.012)):
            w = np.sin(np.clip(V, 0, 1) ** 0.85 * math.pi) ** 0.8 * 0.046 + 0.0005; q = (U - 0.5) * 2; x = V * ln + 0.018; bend = r0 + 0.030 * V ** 1.6; y = -0.010 - bend + 0.010 * np.abs(q) ** 1.5 * np.sin(V * math.pi) + q * w * tw * 0.5; return p[0] + d[0] * x + s[0] * q * w, p[1] + y, p[2] + d[2] * x + s[2] * q * w
        grid('leaf%d' % i, fn, 20, 40, MM[i % 4], lo=(2, 5), smooth=180); e = p + d * 0.022; tube('tw%d' % i, [tuple(p), (e[0], p[1] - 0.010, e[2])], 0.0035, ST, 8, 3, 1, 1)

@thing('tk-gchair', set='tewkes', tex=192, tris=380, view=(28, 14), ao=0.7, origin=(0, 0, 0))
def gchair():
    """a wooden stacking chair with a green cushion: splayed legs, a curved top rail, three slats, brass screws"""
    def wood(ax):
        def make(n): g = n.noise(0.022, 4, at=n.scale(n.obj(), tuple(0.07 if i == ax else 1 for i in range(3)))); return dict(col=n.ramp(g, [(0.28, '#74512c'), (0.5, '#93703f'), (0.75, '#ab8650')]), gloss=0.38, bump=n.bump(g, 0.0004))
        return make
    WX, WY, WZ = [mat('w' + 'xyz'[i], make=wood(i)) for i in range(3)]; W2 = 0.230; D2 = 0.230; HS = 0.470
    box('sf', (W2 * 2 - 0.02, 0.026, 0.052), WX, (0, -D2 + 0.013, HS - 0.026), r=0.004, lo=0); box('sb', (W2 * 2 - 0.02, 0.026, 0.052), WX, (0, D2 - 0.030, HS - 0.026), r=0.004, lo=0)
    for s in (-1, 1): box('ss%d' % s, (0.024, D2 * 2 - 0.03, 0.050), WY, (s * (W2 - 0.012), 0, HS - 0.026), r=0.004, lo=0)
    same(box('pl', (W2 * 2 - 0.04, D2 * 2 - 0.05, 0.010), WX, (0, 0, HS - 0.004), r=0.0, lo=0))
    for s in (-1, 1):
        tube('lf%d' % s, [(s * (W2 - 0.006), -D2 + 0.016, HS - 0.004), (s * (W2 + 0.004), -D2 - 0.006, 0.0)], [0.0215, 0.0165], WZ, 16, 4, 2, 1, flat=0.8); tube('lb%d' % s, [(s * (W2 + 0.002), D2 + 0.018, 0.0), (s * (W2 - 0.008), D2 - 0.022, HS - 0.03), (s * (W2 - 0.010), D2 - 0.018, 0.62), (s * (W2 - 0.012), D2 + 0.026, 0.925)], [0.0165, 0.0215, 0.0195, 0.0160], WZ, 16, 4, 5, 3, flat=0.8); onto(cyl('sc%d' % s, 0.0055, 0.005, 0.003, mat('brass', '#c9a24a', 0.7, True), (s * (W2 - 0.012), -D2 - 0.0005, HS - 0.026), (90, 0, 0), 20))
    def rail(z, h, dy): return lambda U, V: ((U - 0.5) * 2 * (W2 - 0.002), D2 + dy - 0.016 + 0.018 * (1 - ((U - 0.5) * 2) ** 2) - 0.012 * np.cos(V * TAU), z + h / 2 * np.sin(V * TAU) * (1 - 0.25 * ((U - 0.5) * 2) ** 4))
    grid('top', rail(0.905, 0.082, 0.030), 40, 24, WX, lo=(4, 4), wrap=False); grid('bot', rail(0.600, 0.040, 0.0), 40, 24, WX, lo=(3, 4))
    for x in (-0.120, 0, 0.120): tube('sl%.2f' % x, [(x, D2 + 0.004 - (0.0 if x else -0.002), 0.605), (x, D2 + 0.018, 0.74), (x, D2 + 0.034, 0.885)], 0.0165, WZ, 12, 4, 3, 1, flat=0.42)
    def cloth(n): x, y, z = n.xyz(); w = n.noise(0.0022, 2); st = n.math('GREATER_THAN', n.math('FRACT', n.mul(x, 14)), 0.80); return dict(col=n.mix(n.ramp(w, [(0.3, '#27543a'), (0.7, '#357049')]), '#6f9a6a', n.mul(st, 0.6)), gloss=0.05, bump=n.bump(w, 0.0008))
    def cush(U, V):
        a = U * TAU; e = 0.24; cx, cy = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** e, -np.sign(np.cos(a)) * np.abs(np.cos(a)) ** e; k = np.interp(V, [0, 0.12, 0.24, 0.36, 0.7, 1], [0.93, 0.985, 1.0, 0.955, 0.55, 0]); z = np.interp(V, [0, 0.12, 0.24, 0.36, 0.7, 1], [0.0, 0.010, 0.024, 0.040, 0.0515, 0.0525]); return cx * 0.212 * k, -0.006 + cy * 0.208 * k, HS + 0.0 + z
    CL = mat('cloth', make=cloth); grid('cush', cush, 90, 50, CL, lo=(16, 4), wrap=True, smooth=180)
    pipe = [(np.sign(math.sin(a)) * abs(math.sin(a)) ** 0.24 * 0.2125, -0.006 - np.sign(math.cos(a)) * abs(math.cos(a)) ** 0.24 * 0.2085, HS + 0.026) for a in np.linspace(0, TAU, 72, False)]; onto(tube('pipe', pipe, 0.0032, mat('pipe', '#1d4029', 0.1), 8, 4, 1, 1, closed=True)); [onto(ball('bt%d%d' % (i, j), 0.009, mat('btn', '#1d4029', 0.2), (i * 0.085, -0.006 + j * 0.085, HS + 0.0515), (1, 1, 0.4), sub=3)) for i in (-1, 1) for j in (-1, 1)]

@thing('tk-gtable', set='tewkes', tex=384, tris=420, view=(24, 18), ao=0.75, origin=(0, 0, 0))
def gtable():
    """the old outdoor table: a slatted oak top in a frame with an umbrella hole, square legs, a rail; its top flat at 0.74"""
    W, D, H = 2.09, 0.99, 0.74
    def wood(ax, c=('#8d6c42', '#b08a5a', '#c5a06e'), sc=0.05):
        def make(n):
            j = n.noise(0.33, 1); g = n.noise(sc, 5, at=n.scale(n.obj(), tuple(0.055 if i == ax else 1 for i in range(3)))); f = n.noise(0.006, 3, at=n.scale(n.obj(), tuple(0.03 if i == ax else 1 for i in range(3)))); return dict(col=n.ramp(n.add(n.mul(g, 0.75), n.add(n.mul(f, 0.25), n.map(j, 0.3, 0.7, -0.10, 0.10))), [(0.30, c[0]), (0.5, c[1]), (0.72, c[2])]), gloss=0.32, bump=n.bump(n.add(g, n.mul(f, 0.6)), 0.0008))
        return make
    TX_, TY_ = mat('tx', make=wood(0)), mat('ty', make=wood(1)); LG = mat('lg', make=wood(2, ('#6b4f2c', '#8a6a42', '#a07e52')), texel=0.45); AP = mat('ap', make=wood(0, ('#6b4f2c', '#8a6a42', '#a07e52')), texel=0.45); T0 = 0.032
    # its light one: a flat top (the gaps are painted on), a skirt round it
    e = 0.085; n = 11; w = (D - 2 * e) / n; DK = mat('gap', '#2a1d10', 0.1)
    for s in (-1, 1): onto(box('fx%d' % s, (W, e - 0.002, T0), TX_, (0, s * (D / 2 - e / 2), H - T0 / 2), r=0.004)); onto(box('fy%d' % s, (e - 0.002, D - 2 * e - 0.002, T0), TY_, (s * (W / 2 - e / 2), 0, H - T0 / 2), r=0.004))
    onto(box('fm', (0.10, D - 2 * e - 0.002, T0), TY_, (0, 0, H - T0 / 2), r=0.004))
    for i in range(n):
        for s in (-1, 1): onto(box('sl%d%d' % (i, s), (W / 2 - e - 0.054, w - 0.008, T0 - 0.001), TX_, (s * (W / 2 - e + 0.050) / 2, -D / 2 + e + (i + 0.5) * w, H - T0 / 2 - 0.0005), r=0.003))
    under = box('und', (W - 0.02, D - 0.02, T0 - 0.012), DK, (0, 0, H - T0 / 2 - 0.004), r=0.0); a, b, q = W / 2, D / 2, 0.003; low(under, mesh('topl', [(-a, -b, H - T0), (a, -b, H - T0), (a, b, H - T0), (-a, b, H - T0), (-a, -b, H - q), (a, -b, H - q), (a, b, H - q), (-a, b, H - q), (-a + q, -b + q, H), (a - q, -b + q, H), (a - q, b - q, H), (-a + q, b - q, H)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11), (8, 9, 10, 11)], None, 20))
    onto(cyl('hole', 0.024, 0.024, 0.004, DK, (0, 0, H - 0.0032), seg=40)); onto(torus('hr', 0.028, 0.004, mat('brass', '#b8923e', 0.7, True), (0, 0, H - 0.0005), seg=56, side=10))
    for sx in (-1, 1):
        for sy in (-1, 1): box('leg%d%d' % (sx, sy), (0.070, 0.070, H - T0), LG, (sx * (W / 2 - 0.075), sy * (D / 2 - 0.075), (H - T0) / 2), r=0.006, lo=1)
        box('ay%d' % sx, (0.024, D - 0.22, 0.085), LG, (sx * (W / 2 - 0.075), 0, H - T0 - 0.0425), r=0.003, lo=0); box('st%d' % sx, (0.030, D - 0.20, 0.045), LG, (sx * (W / 2 - 0.075), 0, 0.17), r=0.004, lo=0)
    for sy in (-1, 1): box('ax%d' % sy, (W - 0.22, 0.024, 0.085), AP, (0, sy * (D / 2 - 0.075), H - T0 - 0.0425), r=0.003, lo=0)
    box('mid', (W - 0.16, 0.045, 0.030), AP, (0, 0, 0.17), r=0.004, lo=0)

def oak(ax, c=('#a87440', '#c89a62', '#dcb27c')):
    def make(n):
        P = n.scale(n.obj(), tuple(0.06 if i == ax else 1 for i in range(3))); g = n.noise(0.03, 5, at=P); f = n.noise(0.0045, 3, at=n.scale(n.obj(), tuple(0.03 if i == ax else 1 for i in range(3)))); return dict(col=n.ramp(n.add(n.mul(g, 0.7), n.mul(f, 0.3)), [(0.32, c[0]), (0.5, c[1]), (0.70, c[2])]), gloss=0.42, bump=n.bump(f, 0.0004))
    return make
@thing('tk-oakcup', set='tewkes', tex=128, tris=160, view=(28, 14), ao=0.7, origin=(0, 0, 0))
def oakcup():
    """the oak cupboard, its doors off (they're made on their own): sides, a moulded top, a plinth, a shelf inside, the post down the middle"""
    W, D, H = 1.21, 0.484, 0.8825; X, Y, Z = mat('ox', make=oak(0)), mat('oy', make=oak(1)), mat('oz', make=oak(2)); IN = mat('inside', make=oak(0, ('#c8a070', '#d8b888', '#e4caa0')), texel=0.45); t = 0.020; y0 = D / 2
    for s in (-1, 1): box('s%d' % s, (t, D, H - 0.026), Z, (s * (W / 2 - t / 2), 0, (H - 0.026) / 2), r=0.002, lo=0)
    same(mesh('bk', [(-W / 2 + t, y0 - 0.010, 0.012), (W / 2 - t, y0 - 0.010, 0.012), (W / 2 - t, y0 - 0.010, H - 0.03), (-W / 2 + t, y0 - 0.010, H - 0.03)], [(0, 1, 2, 3)], IN, None)); same(box('fl', (W - 2 * t, D - 0.012, 0.016), IN, (0, 0.0, 0.010), r=0.0, lo=0)); same(box('sh', (W - 2 * t, D - 0.05, 0.018), IN, (0, 0.010, 0.450), r=0.0, lo=0))
    box('pl', (W - 0.012, 0.016, 0.062), X, (0, -y0 + 0.016, 0.031), r=0.002, lo=0); box('tr', (W - 2 * t, 0.018, 0.028), X, (0, -y0 + 0.010, H - 0.040), r=0.001, lo=0)
    TP = [(-W / 2 - 0.016, 0.0), (W / 2 + 0.016, 0.0)]; box('top', (W + 0.034, D + 0.034, 0.026), X, (0, -0.012, H - 0.013), r=0.006, lo=1); onto(box('cv', (W + 0.012, D + 0.012, 0.012), X, (0, -0.004, H - 0.030), r=0.004))
@thing('tk-oakdoor', set='tewkes', tex=128, tris=170, view=(20, 6), ao=0.8, origin=(0.297, 0, 0))
def oakdoor():
    """one of its doors: a raised panel in a frame, a brushed knob on its right, two hinges on its left (x from its hinge, up from its bottom)"""
    W, H, t = 0.594, 0.772, 0.020; Z, X = mat('oz', make=oak(2)), mat('ox', make=oak(0)); f = 0.078
    for x in (f / 2, W - f / 2): onto(box('st%.2f' % x, (f, t, H), Z, (x, 0, H / 2), r=0.0025))
    for z in (f / 2, H - f / 2): onto(box('ra%.2f' % z, (W - 2 * f, t, f), X, (W / 2, 0, z), r=0.0025))
    b = box('pan', (W - 2 * f + 0.01, t * 0.55, H - 2 * f + 0.01), Z, (W / 2, 0.001, H / 2)); low(b, box('panl', (W, t, H), Z, (W / 2, 0, H / 2), r=0.0, lo=0) if False else mesh('panl', *_boxm(0, W, -t / 2, t / 2, 0, H), None, 20))
    r = slab('rai', [(-0.178, -0.268), (0.178, -0.268), (0.178, 0.268), (-0.178, 0.268)], 0.010, Z, bevel=0.0095, seg=2); place(r, (W / 2, -0.007, H / 2)); onto(r); K = mat('knob', '#c0c4c6', 0.72, True)
    q = lathe('kn', [(0.013, 0.0), (0.012, 0.003), (0.006, 0.006), (0.006, 0.014), (0.0165, 0.022), (0.0175, 0.028), (0.013, 0.033), (0, 0.035)], K, 48, 10); low(q, lathe('knl', [(0.007, 0.0), (0.006, 0.014), (0.0175, 0.024), (0.0135, 0.033), (0, 0.035)], K, 10, None)); place(q, rot=(90, 0, 0)); place(q, (W - 0.039, -t / 2, H * 0.55))
    for z in (0.13, H - 0.13): cyl('hg%.2f' % z, 0.0055, 0.0055, 0.060, K, (0.006, -t / 2 - 0.001, z - 0.030), seg=24, lo=6, bevel=0.001)
def _boxm(x0, x1, y0, y1, z0, z1): return [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)]

@thing('tk-linen', set='tewkes', tex=128, tris=420, view=(0, 14))
def linen():
    """the best tablecloths, ironed and folded: white damask, a lace edge, the red one, tied with ribbon; napkins in a ring by them"""
    r = random.Random(1); LV = ['#f8f4ec', '#f2ede2', '#b3202a', '#f6f1e6', '#2f6a48', '#f8f4ec']
    def pileof(nm, x, y, w, d, hs, cols, yaw):
        def cl(n):
            _, _, z = n.xyz(); c = cols[0]; t = 0; w2 = n.noise(0.0018, 2)
            for i in range(1, len(cols)): t += hs[i - 1]; c = n.mix(c, cols[i], n.math('GREATER_THAN', z, t))
            v = n.map(n.voronoi(0.020), 0.30, 0.22, 0, 0.10); return dict(col=n.mix(c, '#ffffff', v), gloss=0.12, bump=n.bump(n.add(w2, n.mul(v, 4)), 0.0004))
        M = mat('cl' + nm, make=cl); L = []; z = 0
        for i, h in enumerate(hs):
            for j in range(2): L.append(onto(box('%s%d%d' % (nm, i, j), (w - r.uniform(0, 0.008), d - r.uniform(0, 0.008), h / 2), M, (r.uniform(-.002, .002), 0, z + h * (0.25 + j * 0.5)), r=h / 4.4)))
            z += h
        L.append(low(box(nm + 'c', (w - 0.016, d - 0.016, z - 0.008), M, (0, 0, z / 2), r=0.002), _pillow(nm + 'lo', w, d, z, M))); put(L, (x, y, 0), yaw); return z
    a = pileof('a', -0.100, 0.0, 0.235, 0.215, [0.030, 0.028, 0.034, 0.030], ['#f8f4ec', '#ebe2ce', '#b3202a', '#f6f1e6'], 2); b = pileof('b', 0.128, -0.004, 0.185, 0.205, [0.026, 0.030, 0.028], ['#2f6a48', '#f8f4ec', '#e9d9b4'], -3)
    LC = mat('lace', make=lambda n: (lambda u, v, w: dict(col=n.mix('#d9cfb8', '#fffdf6', n.map(n.math('SINE', n.mul(u, TAU * 26)), -0.3, 0.2)), gloss=0.1, bump=n.bump(n.math('SINE', n.mul(u, TAU * 26)), 0.0006)))(*n.xyz(n.uv()))); t = grid('lace', lambda U, V: (-0.100 + (U - 0.5) * 0.232, -0.1085 - 0.002 * np.sin(V * 3.1), a - 0.004 - V * (0.020 + 0.004 * np.abs(np.sin(U * math.pi * 26)))), 208, 6, LC); onto(t)
    RB = mat('rib', '#c9a24a', 0.55); q = [ribbon('rb', [(0.128, -0.108, 0.002), (0.128, -0.110, b * 0.5), (0.128, -0.106, b + 0.001), (0.128, 0.0, b + 0.0015), (0.128, 0.098, b + 0.001)], 0.016, RB, up=(0, -1, 0.3), n=10)]; onto(q[0])
    for s in (-1, 1): tube('bow%d' % s, [(0.128, -0.045, b + 0.003), (0.128 + s * 0.022, -0.056, b + 0.016), (0.128 + s * 0.040, -0.048, b + 0.012), (0.128 + s * 0.026, -0.038, b + 0.005), (0.128, -0.045, b + 0.003)], 0.0075, RB, 8, 3, 5, 1, flat=0.22); tube('tl%d' % s, [(0.128, -0.045, b + 0.003), (0.128 + s * 0.018, -0.075, b + 0.004), (0.128 + s * 0.024, -0.095, b + 0.002)], 0.007, RB, 8, 3, 3, 1, flat=0.2)
    ground()

@thing('tk-vase', set='tewkes', tex=96, tris=230, view=(15, 12))
def vase():
    """the cream pot on the oak cupboard: a fat ribbed belly, a brown glaze run down from its neck"""
    def gl(n): x, y, z = n.xyz(); w = n.add(z, n.mul(n.map(n.noise(0.02, 3), 0.3, 0.7, -1, 1), 0.016)); return dict(col=n.mix(n.ramp(n.noise(0.03, 3), [(0.3, '#d2c09c'), (0.7, '#e2d5b8')]), '#7a4a24', n.map(w, 0.148, 0.156)), gloss=0.8, bump=n.bump(n.math('SINE', n.mul(z, 700)), 0.0008))
    turn('v', curve([(0.036, 0), (0.044, 0.006), (0.055, 0.060), (0.052, 0.110), (0.030, 0.155), (0.027, 0.175), (0.035, 0.198)], 7) + [(0.032, 0.200), (0.023, 0.176), (0, 0.150)], mat('gl', make=gl), 72, 16, 360, loprof=[(0.040, 0), (0.049, 0.022), (0.0555, 0.060), (0.0535, 0.100), (0.044, 0.130), (0.031, 0.152), (0.027, 0.174), (0.035, 0.199), (0.023, 0.176), (0, 0.16)], smooth=60)

def canlab(bg, words, x2=''): return (300, 260, rect(0, 0, 300, 260, bg) + x2 + ''.join(T(t, 150, y, z, c, f) for t, y, z, c, f in words))
@thing('tk-fcans', set='tewkes', tex=192, tris=620, view=(0, 16))
def fcans():
    """ten cans, two rows of five as they stand in the drinks fridge: cola, no-sugar cola, lemonade, orange, lager, ginger beer, bitter"""
    C = [canlab('#141416', [('Coca-Cola', 128, 66, '#e0202a', 'Pacifico'), ('ZERO', 196, 56, '#fff', 'Oswald')]), canlab('#d0121c', [('Coca-Cola', 146, 66, '#fff', 'Pacifico')], '<path d="M0 206 q80 -50 160 -10 t140 -20 v18 q-70 60 -150 24 t-150 12Z" fill="#fff"/>'), canlab('#0f8a3e', [('Lemonade', 136, 60, '#ffe94a', 'Lobster'), ('CLOUDY', 198, 40, '#fff', 'Oswald')], '<circle cx="250" cy="40" r="26" fill="#ffe94a"/>'), canlab('#f07a12', [('TANGO', 148, 82, '#fff', 'Archivo Black')], '<circle cx="50" cy="216" r="28" fill="#ffc24a"/><circle cx="250" cy="216" r="28" fill="#ffc24a"/>'), canlab('#f4f4f0', [('CARLING', 148, 62, '#111', 'Oswald')], '<path d="M0 0 H300 V56 H0Z M0 196 H300 V260 H0Z" fill="#1a1a1c"/>' + rect(0, 56, 300, 8, '#c4202a') + rect(0, 188, 300, 8, '#c4202a')), canlab('#6a3a1a', [('Ginger', 118, 66, '#f6d98a', 'Lobster'), ('BEER', 188, 60, '#f6d98a', 'Oswald')]), canlab('#c4202a', [("JOHN'S", 110, 50, '#fff', 'Oswald'), ('BITTER', 170, 56, '#f6d98a', 'Oswald')], '<circle cx="150" cy="224" r="22" fill="#f6d98a"/>')]
    pic, R = sheet('tk_cans', C); AL = mat('alu', '#cdd1d4', 0.8, True); bg = ['#141416', '#d0121c', '#0f8a3e', '#f07a12', '#f4f4f0', '#6a3a1a', '#c4202a']; M = [lab('c%d' % i, pic, R[i], bg[i], (0.24, 0.76), (0.02, 0.98), 0.75, 1.3) for i in range(7)]; r = random.Random(3); Mb = [mat('d%d' % i, c, 0.75, texel=0.4) for i, c in enumerate(bg)]
    def can(nm, j, x, y, back):
        L = [turn(nm, [(0.0255, 0), (0.033, 0.0085), (0.033, 0.104), (0.0275, 0.1165)], [Mb[j] if back else M[j], AL], 48, 7 if back else 9, 250, mats=([1, 0, 1], [1, 0, 1]), loprof=[(0.026, 0), (0.033, 0.0085), (0.033, 0.104), (0.0275, 0.1165)]), disc(nm + 'l', 0.0275, AL, 0.1165, lo=8), onto(torus(nm + 'r', 0.0268, 0.0013, AL, (0, 0, 0.1168), seg=48, side=8)), onto(box(nm + 't', (0.010, 0.018, 0.0014), AL, (0, 0.003, 0.1172), r=0.0006)), onto(cyl(nm + 'o', 0.0075, 0.0075, 0.0008, mat('hole', '#8a8e92', 0.5, True), (0, -0.013, 0.1166), seg=24))]; put(L, (x, y, 0), r.uniform(-16, 16))
    for i in range(5): can('f%d' % i, [0, 2, 4, 1, 3][i], (i - 2) * 0.1155, -0.077, False); can('b%d' % i, [5, 1, 6, 0, 2][i], (i - 2) * 0.1155, 0.077, True)

@thing('tk-fbottles', set='tewkes', tex=192, tris=1000, view=(0, 14))
def fbottles():
    """the fridge's top shelf: fifteen little bottles in three rows, lager, ale, cider, tonic, bitter lemon, crown caps on"""
    LB = lambda bg, a, b, c1, c2: (260, 200, '<rect width="260" height="200" rx="26" fill="%s"/>' % bg + rect(12, 12, 236, 176, 'none', 18, f'stroke="{c2}" stroke-width="6"') + T(a, 130, 104, 60, c1, 'Lobster') + T(b, 130, 162, 44, c2, 'Oswald'))
    C = [LB('#f6f1e0', 'Stella', 'LAGER', '#c4202a', '#a8842a'), LB('#1f5a34', 'Old Hen', 'ALE', '#f6e8b0', '#e8c04a'), LB('#c4202a', 'Orchard', 'CIDER', '#fff', '#ffe04a'), LB('#1f4f9a', 'Indian', 'TONIC', '#fff', '#ffe04a'), LB('#f4d22a', 'Bitter', 'LEMON', '#1c6b30', '#1c6b30')]; pic, R = sheet('tk_btl', C); GL = ['#1f5a2a', '#5a2c10', '#7a3a10', '#c4d4dc', '#d8c83a']; CP = [mat('cp%d' % i, c, 0.7, True) for i, c in enumerate(['#d8b84a', '#c4202a', '#2a62ae', '#d8dade', '#1c7a34'])]
    M = [lab('b%d' % i, pic, R[i], GL[i], (0.20, 0.80), (0.12, 0.56), 0.4, 1.3, under=0.93) for i in range(5)]; Mb = [mat('g%d' % i, GL[i], 0.92, texel=0.4) for i in range(5)]; r = random.Random(5)
    for row, y in enumerate((-0.143, 0.011, 0.143)):
        for i in range(5):
            j = [0, 2, 3, 1, 4, 3, 1, 0, 4, 2, 2, 4, 1, 3, 0][row * 5 + i]; n = 'z%d%d' % (row, i); L = [turn(n, [(0.027, 0), (0.030, 0.004), (0.030, 0.086), (0.026, 0.104), (0.0135, 0.136), (0.0125, 0.162)], M[j] if row == 0 else Mb[j], 48, 9 if row == 0 else 6, 250, loprof=[(0.030, 0), (0.030, 0.086), (0.0135, 0.136), (0.0125, 0.162)]), turn(n + 'c', [(0.0150, 0.156), (0.0152, 0.161), (0.0135, 0.167), (0, 0.1685)], CP[(i * 2 + row) % 5], 40, 8 if row == 0 else 6, 360, loprof=[(0.0152, 0.157), (0.0138, 0.167), (0, 0.1685)])]; put(L, ((i - 2) * 0.1155, y, 0), r.uniform(-14, 14))

@thing('tk-alter', set='tewkes', tex=192, tris=420, view=(20, 24))
def alter():
    """Nan's alterations: four pairs of trousers folded in a pile, each pinned where it's coming up, chalk marks, a tape measure trailing off"""
    CLS = ['#2a3a5a', '#4a4a4e', '#6a5442', '#30343c']; r = random.Random(7); z = 0
    for i, c in enumerate(CLS):
        def tw(n, c=c, i=i): x, y, _ = n.xyz(); w = n.math('SINE', n.mul(n.add(x, y), 2400)); ch = n.math('GREATER_THAN', n.math('FRACT', n.mul(x, 36)), 0.94) if i == 1 else 0; return dict(col=n.mix(n.mix(c, '#ffffff', n.mul(n.noise(0.02, 3), 0.10)), '#d8d8dc', n.mul(ch, 0.5) if i == 1 else 0), gloss=0.06, bump=n.bump(n.add(n.mul(w, 0.3), n.noise(0.0016, 2)), 0.0005))
        M = mat('cl%d' % i, make=tw); yaw = (0, 6.5, -2, 5)[i]; h = 0.030; L = []
        for j in range(2): L.append(onto(box('l%d%d' % (i, j), (0.345 - j * 0.006, 0.258, h / 2 - 0.0003), M, (r.uniform(-.003, .003), 0, z + h * (0.25 + j * 0.5)), r=0.0068)))
        L.append(low(box('c%d' % i, (0.33, 0.245, h - 0.008), M, (0, 0, z + h / 2), r=0.002), _pillow('lo%d' % i, 0.345, 0.26, h, M))); place(LOW['c%d' % i], (0, 0, z)); L.append(onto(box('hem%d' % i, (0.0025, 0.262, h * 0.92), mat('hem%d' % i, '#d8d4c8', 0.1), (-0.128, 0, z + h / 2), r=0.0008)))
        PN = [mat('ph%d' % q, k, 0.75) for q, k in enumerate(['#f0c030', '#e0457a', '#2f8fd0', '#f4f4f0'])]
        for j in range(3): L.append(onto(ball('pin%d%d' % (i, j), 0.0058, PN[(i + j) % 4], (-0.105 + j * 0.055, -0.1305, z + 0.016 + 0.004 * (j % 2)), sub=3)))
        put(L, (0, 0, 0), yaw); z += h
    TP = mat('tape', make=lambda n: (lambda u, v, w: dict(col=n.mix('#f4d63a', '#1a1a1a', n.mul(n.math('GREATER_THAN', n.math('FRACT', n.mul(v, 40)), 0.72), n.math('LESS_THAN', u, 0.55))), gloss=0.35))(*n.xyz(n.uv()))); P = np.array([(0.10, 0.06, z + 0.0018), (0.135, -0.02, z + 0.002), (0.128, -0.10, z + 0.002), (0.128, -0.1365, z - 0.004), (0.130, -0.139, z - 0.06), (0.134, -0.140, 0.020), (0.150, -0.150, 0.0025), (0.190, -0.165, 0.0018)]); K = np.array(curve([tuple(p) for p in P], 8)); T_ = np.gradient(K, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None]; sd = np.cross(T_, np.where(np.abs(T_[:, 2:3]) > 0.7, np.array([[0, -1., 0]]), np.array([[0, 0, 1.]]))); sd /= np.linalg.norm(sd, axis=1)[:, None]
    def tape(U, V): i = V * (len(K) - 1); a = np.stack([np.interp(i, range(len(K)), K[:, q]) for q in range(3)], -1); s = np.stack([np.interp(i, range(len(K)), sd[:, q]) for q in range(3)], -1); w = a + s * ((U - 0.5) * 0.017)[..., None]; return w[..., 0], w[..., 1], w[..., 2]
    grid('tape', tape, 2, 60, TP, lo=(1, 12), smooth=180)


if __name__ == '__main__': make()
