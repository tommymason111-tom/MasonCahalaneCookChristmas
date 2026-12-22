# The dining chairs, Nan's carver, the dining tables, the coffee tables and the sideboards (their doors and drawer on their own, so they still open), both houses.
# No photos: each is the same thing as the game drew before, made properly. Every one's middle (origin) is the middle of the old one's footprint on the floor.
# Tewkes Road is drawn a tenth bigger across the ground than its plan (tewkes.js, SC), so its things are made at the size they really come out: plan x 1.1 across and deep.
from base import *
from base import _tube

# ------------------------------------------------------------------ wood: solid, so the figure runs along a board, shows as arcs on its end and turns the corner with it
OAK, PALE, PALED, MAHOG, WALNUT, DARKLEG = ('#e2b678', '#d3a05c', '#b98142', '#8f5c2a'), ('#dcc198', '#cbaa7a', '#b18e60', '#8a6a44'), ('#a68457', '#8c6c44', '#735636', '#523a22'), ('#7a3b2a', '#552619', '#3b1811', '#210c09'), ('#7d5735', '#603f26', '#472c18', '#2b1a0e'), ('#402a1c', '#2f1d13', '#23150d', '#130b06')
def tone(c, k): return tuple(min(1, int(c.lstrip('#')[i:i + 2], 16) / 255 * k) for i in (0, 2, 4))
def wood(ax, seed, pal=OAK, flat='z', gloss=0.35, ring=0.010, texel=1.0, k=1.0, depth=0.0005, fig=None):
    """ax: which way its grain runs; flat: which way its broad face looks; seed: which board it is (each its own bit of the tree, a shade lighter or darker); ring: how far apart its rings are; fig: how strongly they show (oak plainly, mahogany hardly)"""
    fig = fig if fig is not None else 0.10 if pal is MAHOG else 0.16 if pal in (WALNUT, DARKLEG) else 0.20; mid = 0.40 + fig * 0.35
    g = random.Random(seed * 7919 + ord(ax)); k = k * (0.92 + g.random() * 0.15); o = [g.uniform(-9, 9) for _ in range(3)]; a0 = g.uniform(-0.05, 0.05); d0 = g.uniform(0.045, 0.11); tilt = g.choice((-1, 1)) * g.uniform(0.025, 0.07); P = [tone(c, k) for c in pal]
    def make(n):
        d = dict(zip('xyz', n.xyz())); L = d[ax]; r = [q for q in 'xyz' if q != ax]; D = flat if flat in r else r[1]; A = d[[q for q in r if q != D][0]]; D = d[D]
        at = lambda s: n.vec(n.math('MULTIPLY_ADD', L, s, o[0]), n.add(A, o[1]), n.add(D, o[2])); wob = n.noise(0.13, 2, at=at(0.24)); A1 = n.add(A, a0); D1 = n.math('MULTIPLY_ADD', L, tilt, n.add(D, d0))
        q = n.math('FRACT', n.math('DIVIDE', n.math('MULTIPLY_ADD', wob, 0.048, n.math('SQRT', n.add(n.mul(A1, A1), n.mul(D1, D1)))), ring)); late = n.mul(n.map(q, 0.35, 0.93), n.map(q, 0.94, 1.0, 1, 0))
        fib = n.noise(0.0034, 3, 0.65, at=at(0.03)); big = n.noise(0.16, 2, at=at(0.3)); pore = n.mul(n.map(n.noise(0.0021, 2, at=at(0.05)), 0.56, 0.70), n.map(late, 0.1, 0.8, 0.35, 1))
        t = n.add(n.add(n.mul(late, fig), n.mul(fib, 0.52)), n.add(n.mul(big, 0.28), n.mul(pore, 0.16))); c = n.ramp(t, [(mid - 0.17, P[0]), (mid - 0.01, P[1]), (mid + 0.15, P[2]), (mid + 0.42, P[3])])
        return dict(col=c, gloss=n.map(pore, 0, 1, gloss, gloss * 0.6), bump=n.bump(n.math('SUBTRACT', n.mul(fib, 0.5), n.add(n.mul(pore, 0.7), n.mul(late, 0.25))), depth))
    return mat(f'w{ax}{flat}{seed}_{pal[1][1:]}{round(k * 1000)}_{round(gloss * 100)}_{round(texel * 100)}_{round(ring * 1e4)}', make=make, texel=texel)
def plain(pal, k=1.0, gloss=0.35):
    """the same wood where a bit's too narrow to show which way it runs (a moulding, a bead)"""
    return mat(f'plain{pal[1][1:]}{round(k * 100)}', make=lambda n: dict(col=n.ramp(n.noise(0.02, 4), [(0.3, tone(pal[1], k)), (0.7, tone(pal[2], k))]), gloss=gloss))
def paint(col, texel=1.0, name='paint'):
    """old eggshell paint over wood: brush marks up it, a little grubbier in patches"""
    def make(n):
        x, y, z = n.xyz(); b = n.noise(0.004, 3, at=n.vec(x, y, n.mul(z, 0.08))); g = n.noise(0.05, 3); return dict(col=n.mix(tone(col, 1.02), tone(col, 0.88), n.map(n.add(n.mul(b, 0.35), n.mul(g, 0.65)), 0.38, 0.72)), gloss=0.32, bump=n.bump(b, 0.0004))
    return mat(name, make=make, texel=texel)
def cloth(name, col, texel=1.0, lo=0.75, hi=1.24):
    """woven upholstery: a heathered, slubby weave"""
    def make(n):
        x, y, z = n.xyz(); a = n.noise(0.0042, 2, 0.6, at=n.vec(n.mul(x, 0.2), y, z)); b = n.noise(0.0042, 2, 0.6, at=n.vec(x, n.mul(y, 0.2), n.mul(z, 0.2))); f = n.noise(0.0016, 2); w = n.add(n.mul(n.add(a, b), 0.36), n.mul(f, 0.28)); soft = n.noise(0.09, 2); c = n.ramp(n.add(n.mul(w, 0.8), n.mul(soft, 0.2)), [(0.32, tone(col, lo)), (0.5, tone(col, 1.0)), (0.68, tone(col, hi))]); return dict(col=c, gloss=0.06, bump=n.bump(w, 0.0011))
    return mat(name, make=make, texel=texel)
brass = lambda: mat('brass', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#b98d3c'), (0.7, '#dcb862')]), gloss=0.72, metal=True))
steel = lambda: mat('steel', make=lambda n: (lambda x, y, z: dict(col='#c3c6c9', gloss=n.map(n.noise(0.0012, 2, at=n.vec(n.mul(x, 0.03), y, z)), 0.3, 0.7, 0.5, 0.66), metal=True))(*n.xyz()))

# ------------------------------------------------------------------ joinery: pieces that carry their own light version
def corner(w, h, c, n):
    """a rectangle's outline, its corners taken off: n steps round each (0: square; 1: a plain chamfer)"""
    if n == 0 or c <= 0: return [(w / 2, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2), (w / 2, -h / 2)]
    return [(sx * (w / 2 - c) + math.cos((q + i / n) * TAU / 4) * c, sy * (h / 2 - c) + math.sin((q + i / n) * TAU / 4) * c) for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for i in range(n + 1)]
def loft(name, rings, m, caps=(True, True), smooth=40, capm=(0, 0)):
    """a skin over rings of points (all the same count), turned the right way out; caps: closed at the start, at the end; capm: which material (of a list m) each wears"""
    k = len(rings[0]); V = [p for r in rings for p in r]; F = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(rings) - 1) for i in range(k)]; C = [tuple(range(k))[::-1], tuple((len(rings) - 1) * k + i for i in range(k))]
    P = np.array(V, 'f8'); vol = sum(float(np.dot(P[f[0]], np.cross(P[f[i]], P[f[i + 1]]))) for f in F + C for i in range(1, len(f) - 1)); mi = [0] * len(F)
    for c, on, w in zip(C, caps, capm):
        if on: F.append(c); mi.append(w)
    if vol < 0: F = [f[::-1] for f in F]
    o = mesh(name, V, F, m, None); o.data.polygons.foreach_set('material_index', mi); return shade(o, smooth)
def pair(hi, lo):
    """hi wears lo as its light version"""
    _d = LOW.pop(hi.name, None); LOW[hi.name] = lo; return hi
AX = dict(z=lambda s, u, v: (u, v, s), x=lambda s, u, v: (s, u, v), y=lambda s, u, v: (u, s, v))
def bar(name, ax, st, m, ch=0.003, nh=3, nl=1, steps=1, caps=(True, True), locaps=None, smooth=40, lost=None):
    """a leg, a rail, an arm: square in section, along ax. st: [(how far along, middle u, middle v, size u, size v)] ((u, v) = (x, y) for z, (y, z) for x, (x, z) for y); ch: its edges taken off; steps: smoothed between; lost: the light one's own stations"""
    def make(S, n, nm, cp): return loft(nm, [[AX[ax](s, cu + a, cv + b) for a, b in corner(wu, wv, min(ch, wu * 0.49, wv * 0.49), n)] for s, cu, cv, wu, wv in S], m, cp, smooth)
    return pair(make(curve(st, steps) if steps > 1 else st, nh, name, caps), make(lost or st, nl, name + '_lo', locaps or caps))
def board(name, size, m, at=(0, 0, 0), r=0.0025, lo=1, r2=None):
    """a plain board, its edges eased (lo=0: the light one's a plain box)"""
    o = box(name, size, m, at, (0, 0, 0), r, 3, lo)
    if lo == 0: q = box(name + '_b', size, m, at); LOW.pop(q.name, None); b = LOW[o.name]; LOW[o.name] = q; bpy.data.objects.remove(b)
    return o
def unseen(o, *normals):
    """the light one's faces that look these ways are left out (nobody can see them)"""
    q = LOW[o.name]; b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.delete(b, geom=[f for f in b.faces if any(f.normal.dot(Vector(k)) > 0.95 for k in normals)], context='FACES'); b.to_mesh(q.data); b.free(); return o
def pad(name, w, d, prof, lprof, r, m, n=(8, 4), caps=(True, True), capm=(0, 0), at=(0, 0, 0)):
    """a padded slab lying flat: prof: [(how far in from its edge, height)] from its underside to its top; r: its corners"""
    def make(p, k, nm): return loft(nm, [[(x + at[0], y + at[1], z + at[2]) for x, y in corner(w - 2 * i, d - 2 * i, max(0.004, r - i), k)] for i, z in p], m, caps, 60, capm)
    return pair(make(prof, n[0], name), make(lprof, n[1], name + '_lo'))
def piping(name, w, d, r, z, m, rad=0.0034, at=(0, 0)):
    """a corded seam round a pad's edge"""
    return onto(tube(name, [(x + at[0], y + at[1], z) for x, y in corner(w, d, r, 8)], rad, m, 10, 4, 1, 1, True))
def planks(name, size, at, n, ax, pal, seed, core, r=0.0020, **o):
    """boards side by side for a top or a shelf (their joints show as fine lines), over a light slab: core = the slab's edges taken off by. ax: the way they run ('x' or 'y')"""
    w, d, h = size; across = d if ax == 'x' else w; g = random.Random(seed); cuts = [0] + sorted((i + g.uniform(-0.12, 0.12)) / n for i in range(1, n)) + [1]
    for i in range(n):
        a, b = (cuts[i] - 0.5) * across, (cuts[i + 1] - 0.5) * across; s = (w, b - a, h) if ax == 'x' else (b - a, d, h); p = (at[0], at[1] + (a + b) / 2, at[2]) if ax == 'x' else (at[0] + (a + b) / 2, at[1], at[2]); onto(box(f'{name}p{i}', s, wood(ax, seed + i, pal, **o), p, r=r, seg=2))
    m = wood(ax, seed, pal, **o); c = box(name, (w - 0.006, d - 0.006, h - 0.006), m, at); LOW.pop(c.name, None); q = box(name + '_lo', (w, d, h), m, at, r=core, seg=1, lo=0) if core else box(name + '_lo', (w, d, h), m, at); z = LOW.pop(q.name, None)
    if z and not isinstance(z, str): bpy.data.objects.remove(z)
    return pair(c, q)


# ------------------------------------------------------------------ SANDY BAY: the dark grey high-back chair on oak legs
@thing('sb-chair', set='sandybay', tex=384, tris=900, ref='none', view=(28, 14), cage=0.006, origin=(0, 0, 0))
def sb_chair():
    U = [cloth('grey', '#5a5c60', 1.0), mat('under', '#1c1c1e', 0.05, texel=0.2)]; pipe = cloth('pipe', '#4a4c50')
    # the seat: flat on top (0.505), its sides a little full
    pad('seat', 0.44, 0.386, [(0.010, 0.413), (0.003, 0.416), (0.0, 0.424), (-0.0012, 0.455), (0.0, 0.484), (0.0025, 0.494), (0.008, 0.501), (0.020, 0.5045), (0.05, 0.505)], [(0.004, 0.413), (0.0, 0.424), (0.0, 0.488), (0.007, 0.5005), (0.03, 0.505)], 0.036, U, (8, 6), (True, True), (1, 0), (0, -0.027, 0))
    piping('sp1', 0.4405, 0.3865, 0.036, 0.4955, pipe, at=(0, -0.027)); piping('sp2', 0.4405, 0.3865, 0.036, 0.4215, pipe, at=(0, -0.027))
    # the back: tall, leaning back a touch, corded round its front and its back edge, a seam across it
    T = 0.070; H = 0.677; lean = lambda P: np.c_[P[:, 0], P[:, 1] + 0.002 + (P[:, 2] - 0.79) * 0.080, P[:, 2]]      # (straight: bowed, its piping sank into its long sides)
    def up(o): place(o, rot=(90, 0, 0)); place(o, (0, 0.1985, 0.413 + H / 2)); return warp(o, lean)
    up(pad('back', 0.44, H, [(0.012, -T / 2), (0.004, -T / 2 + 0.003), (0.0, -T / 2 + 0.012), (-0.001, 0), (0.0, T / 2 - 0.012), (0.004, T / 2 - 0.003), (0.014, T / 2), (0.05, T / 2 + 0.0015)], [(0.010, -T / 2), (0.0, -T / 2 + 0.010), (0.0, T / 2 - 0.010), (0.010, T / 2)], 0.040, cloth('grey', ''), (8, 6)))
    for i, z in enumerate((T / 2 - 0.004, -T / 2 + 0.004)): up(piping('bp%d' % i, 0.437, H - 0.003, 0.0385, z, pipe))
    onto(up(tube('seam', [(-0.217, 0.05, T / 2 + 0.0002), (0, 0.05, T / 2 + 0.0017), (0.217, 0.05, T / 2 + 0.0002)], 0.0017, mat('stitch', '#3a3b3f', 0.05), 8, 4))); onto(up(tube('zip', [(0, H / 2 - 0.03, -T / 2 + 0.0002), (0, 0, -T / 2 + 0.0002), (0, -H / 2 + 0.03, -T / 2 + 0.0002)], 0.0016, mat('stitch'), 8, 4)))
    # square oak legs, tapering; the back pair raked
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        back = sy > 0; f = lambda z: (z, sx * (0.181 + (0.416 - z) * 0.012), (0.176 + (0.416 - z) * 0.075) if back else -0.181 - (0.416 - z) * 0.012, 0.0385 - (0.416 - z) * 0.026, 0.0385 - (0.416 - z) * 0.026)
        bar('leg%d' % i, 'z', [f(z) for z in (0.0, 0.415)], wood('z', 10 + i, OAK, 'y', k=0.92, texel=1.15), 0.003, 3, 1, caps=(True, False)); onto(cyl('glide%d' % i, 0.009, 0.009, 0.0025, mat('glide', '#2a2a2c', 0.3), (f(0)[1], f(0)[2], -0.0012)))


# ------------------------------------------------------------------ TEWKES ROAD: the spindle-back chairs, and Nan's carver (the same chair with arms)
def kitchen_chair(frame, legw, seat, pipe, arms=False):
    F = frame; Z = 0.475; K = 0.022      # (the seat board's top; how thick it shows)
    b = pad('seatb', 0.462, 0.462, [(0.006, Z - 0.030), (0.0, Z - 0.022), (0.0, Z - 0.008), (0.002, Z - 0.002), (0.006, Z)], [(0.004, Z - 0.030), (0.0, Z - 0.020), (0.0, Z - 0.005), (0.005, Z)], 0.040, F(1, 'y', 'z'), (7, 3), (True, True))
    for i, (ax, at, L) in enumerate((('x', (0, -0.187), 0.36), ('x', (0, 0.187), 0.36), ('y', (-0.187, 0), 0.36), ('y', (0.187, 0), 0.36))):      # (the rails under it)
        st = [(s * L / 2, at[1] if ax == 'x' else at[0], 0.4195, 0.022, 0.052) for s in (-1, 1)]; bar('rail%d' % i, ax, st, F(2 + i, ax, 'y'), 0.002, 2, 0, caps=(False, False))
    # the padded seat: flat on top (0.515), corded round its bottom edge
    pad('pad', 0.418, 0.412, [(0.004, Z - 0.002), (-0.001, Z + 0.008), (-0.001, Z + 0.018), (0.003, Z + 0.029), (0.010, Z + 0.036), (0.024, Z + 0.0392), (0.055, Z + 0.040)], [(0.0, Z - 0.001), (0.0, Z + 0.022), (0.009, Z + 0.036), (0.032, Z + 0.040)], 0.050, seat, (8, 5 if not arms else 3), (False, True), at=(0, -0.012, 0)); piping('cord', 0.421, 0.415, 0.050, Z + 0.004, pipe, 0.0034, (0, -0.012)); piping('cord2', 0.413, 0.407, 0.047, Z + 0.0312, pipe, 0.0026, (0, -0.012))
    # square legs, dark, let into the rails; the back ones carry on up as the posts, leaning back
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        t = 0.030 if sy > 0 else 0.004; bar('leg%d' % i, 'z', [(0.0, sx * 0.1915, sy * 0.187 + (t if sy > 0 else -t), 0.034, 0.034), (0.30, sx * 0.188, sy * 0.187, 0.042, 0.042), (0.446, sx * 0.187, sy * 0.187, 0.044, 0.044)], legw(20 + i, 'z', 'y'), 0.0035, 3, 1, caps=(True, False), lost=None if sy > 0 else [(0.0, sx * 0.1915, sy * 0.187 - t, 0.034, 0.034), (0.446, sx * 0.187, sy * 0.187, 0.044, 0.044)])      # (the back ones' bend is in the light ones too)
    Y = lambda z: 0.205 + (z - 0.475) * 0.055 + max(0, z - 0.6) ** 2 * 0.10
    for i, sx in enumerate((-1, 1)): bar('post%d' % i, 'z', [(z, sx * (0.203 + (z - 0.475) * 0.018), Y(z), 0.030, 0.034 - (z - 0.475) * 0.012) for z in (0.470, 0.63, 0.79, 0.91)], F(30 + i, 'z', 'x'), 0.006, 4, 1, 4, caps=(False, True), locaps=(False, False), smooth=50)
    # the turned spindles
    for i, x in enumerate((-0.126, -0.042, 0.042, 0.126)):
        R = [(0.472, 0.0085), (0.52, 0.0095), (0.60, 0.0120), (0.655, 0.0135), (0.665, 0.0110), (0.675, 0.0145), (0.690, 0.0145), (0.700, 0.0110), (0.710, 0.0135), (0.77, 0.0115), (0.85, 0.0090), (0.90, 0.0080)]
        at = lambda z: (x * (1 + (z - 0.475) * 0.16), Y(z) + (1 - (x / 0.21) ** 2) * max(0, z - 0.475) / 0.43 * 0.014, z); P = [at(z) for z, _ in R]; m = F(40 + i, 'z', 'y'); lo = _tube('sp%d_lo' % i, [Vector(at(z)) for z in ((0.472, 0.655, 0.684, 0.712, 0.90) if not arms else (0.472, 0.655, 0.700, 0.90))], [0.0092, 0.0134, 0.0142, 0.0132, 0.0082] if not arms else [0.0092, 0.0138, 0.0138, 0.0082], m, 5, caps=False); hi = _tube('sp%d' % i, [Vector(p) for p in P], [r for _, r in R], m, 20, caps=False); pair(hi, lo)
    # the top rail: bowed round your back, crowned in the middle
    def rail(steps, n, nm):
        S = []
        for j in range(steps + 1): u = j / steps * 2 - 1; x = u * 0.242; e = max(0.0, abs(u) - 0.86) / 0.14; h = 0.074 - 0.010 * u * u - 0.016 * e * e; S.append([(x, Y(0.92) - 0.003 + (1 - u * u) * 0.017 + a, 0.918 - 0.003 * u * u + b) for a, b in corner(0.030, h, 0.009, n)])
        return loft(nm, S, F(50, 'x', 'y'), (True, True), 45)
    pair(rail(28, 4, 'top'), rail(6, 1, 'top_lo'))
    if arms:      # (what makes it a carver: a shaped arm each side on a turned post)
        for i, sx in enumerate((-1, 1)):
            S = [(0.216, sx * 0.212, 0.690, 0.024, 0.024), (0.12, sx * 0.232, 0.700, 0.034, 0.022), (-0.02, sx * 0.236, 0.700, 0.040, 0.021), (-0.13, sx * 0.232, 0.694, 0.046, 0.023), (-0.165, sx * 0.229, 0.689, 0.036, 0.018)]; bar('arm%d' % i, 'y', S, F(60 + i, 'y', 'z'), 0.0075, 4, 1, 5, smooth=50, locaps=(False, True))
            R = [(0.462, 0.0125), (0.49, 0.0125), (0.497, 0.0160), (0.507, 0.0160), (0.514, 0.0115), (0.55, 0.0145), (0.585, 0.0165), (0.62, 0.0130), (0.645, 0.0110), (0.652, 0.0150), (0.662, 0.0150), (0.670, 0.0115), (0.692, 0.0115)]; p = lambda z: Vector((sx * (0.2135 + (z - 0.462) * 0.070), -0.105 - (z - 0.462) * 0.05, z)); m = F(64 + i, 'z', 'y')
            pair(_tube('ap%d' % i, [p(z) for z, _ in R], [r for _, r in R], m, 20, caps=False), _tube('ap%d_lo' % i, [p(z) for z in (0.462, 0.585, 0.692)], [0.0135, 0.0165, 0.012], m, 5, caps=False))

@thing('tw-chair', set='tewkes', tex=256, tris=900, ref='none', view=(28, 14), cage=0.005, origin=(0, 0, 0))
def tw_chair():
    P = paint('#e8e4dc'); kitchen_chair(lambda s, ax, fl: P, lambda s, ax, fl: wood(ax, s, DARKLEG, fl, 0.4), cloth('seat', '#8a8a90', 1.2), cloth('cord', '#77777d'))

@thing('tw-carver', set='tewkes', tex=256, tris=900, ref='none', view=(28, 14), cage=0.005, origin=(0, 0, 0))
def tw_carver(): kitchen_chair(lambda s, ax, fl: wood(ax, s, WALNUT, fl, 0.5), lambda s, ax, fl: wood(ax, s, WALNUT, fl, 0.5, k=0.62), cloth('seat', '#c62828', 1.2, 0.72), cloth('cord', '#a01d1f'), True)


# ------------------------------------------------------------------ SANDY BAY: the oak dining table (its polka-dot cloth is hung on it by the level: sandybay_rooms2.js)
@thing('sb-table', set='sandybay', tex=256, tris=800, ref='none', view=(28, 6), cage=0.005, origin=(0, 0, 0))
def sb_table():
    W, D, H = 0.95, 1.9, 0.76
    unseen(planks('top', (W, D, 0.05), (0, 0, H - 0.025), 6, 'y', OAK, 100, 0.004, texel=0.45, k=0.94), (0, 0, 1))
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        x, y = sx * (W / 2 - 0.07), sy * (D / 2 - 0.07); bar('leg%d' % i, 'z', [(0.0, x, y, 0.082, 0.082), (0.006, x, y, 0.090, 0.090), (H - 0.05, x, y, 0.090, 0.090)], wood('z', 110 + i, OAK, 'y', ring=0.012, texel=1.5, k=0.94), 0.005, 3, 1, caps=(True, False))
    for i, (ax, at, L) in enumerate((('x', D / 2 - 0.07, W - 0.22), ('x', -D / 2 + 0.07, W - 0.22), ('y', W / 2 - 0.07, D - 0.22), ('y', -W / 2 + 0.07, D - 0.22))):
        bar('apron%d' % i, ax, [(-L / 2, at, H - 0.09, 0.026, 0.082), (L / 2, at, H - 0.09, 0.026, 0.082)], wood(ax, 120 + i, OAK, 'y' if ax == 'x' else 'x', texel=0.5, k=0.84), 0.002, 2, 0, caps=(False, False))
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))): o = box('block%d' % i, (0.09, 0.022, 0.05), wood('x', 130, OAK, texel=0.3, k=0.84), (sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), H - 0.078), (0, 0, -45 * sx * sy)); same(o)


# ------------------------------------------------------------------ TEWKES ROAD: the travertine marble dining table on its two stone pedestals
def travertine(texel, seed=0.0, bed='x'):
    """polished travertine: it was laid down in beds, so it's banded one way (bed: which) and runs on the other two; a few thin darker lines, a few filled pits"""
    def make(n):
        d = dict(zip('xyz', n.xyz())); A = n.add(d[bed], seed); B, C = [d[q] for q in 'yxz' if q != bed]; at = lambda s, w=None, k=0.0: n.vec(A if w is None else n.math('MULTIPLY_ADD', w, k, A), n.mul(B, s), n.mul(C, s)); w = n.noise(0.45, 3, at=at(0.5)); band = n.noise(0.075, 5, 0.55, at=at(0.05, w, 0.14)); fine = n.noise(0.012, 3, 0.6, at=at(0.04, w, 0.14)); cloudy = n.noise(0.12, 3, at=at(0.6))
        c = n.ramp(n.add(n.mul(band, 0.60), n.add(n.mul(fine, 0.20), n.mul(cloudy, 0.20))), [(0.33, '#c3a981'), (0.43, '#d0bb98'), (0.51, '#dccbae'), (0.60, '#e5d9c2'), (0.70, '#ece2d0')]); v = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.noise(0.13, 3, 0.5, at=at(0.09, w, 0.2)), 0.5)), 0.0, 0.010, 1, 0); c = n.mix(c, '#a88a60', n.mul(v, n.map(cloudy, 0.4, 0.65, 0.05, 0.55)))
        pit = n.mul(n.map(n.voronoi(0.026, at=at(0.45)), 0.05, 0.10, 1, 0), n.map(fine, 0.40, 0.52, 1, 0)); c = n.mix(c, '#a08458', n.mul(pit, 0.5)); return dict(col=c, gloss=n.map(pit, 0, 1, 0.86, 0.5), bump=n.bump(n.math('SUBTRACT', 1.0, pit), 0.0002))
    return mat('trav%g_%g%s' % (texel, seed, bed), make=make, texel=texel)
@thing('tw-table', set='tewkes', tex=512, tris=1000, ref='none', view=(30, 20), cage=0.005, origin=(0, 0, 0))
def tw_table():
    W, D, H = 1.10, 2.42, 0.76
    # the polished top, its edge bevelled top and bottom, on a second slab set in under it
    pad('top', W, D, [(0.010, H - 0.035), (0.004, H - 0.0335), (0.0, H - 0.028), (0.0, H - 0.013), (0.002, H - 0.010), (0.009, H - 0.0022), (0.0125, H)], [(0.005, H - 0.035), (0.0, H - 0.030), (0.0, H - 0.012), (0.012, H)], 0.022, [travertine(1.45), travertine(0.3)], (8, 3), (True, True), (1, 0))
    pad('under', W - 0.055, D - 0.055, [(0.004, H - 0.060), (0.0, H - 0.056), (0.0, H - 0.034)], [(0.0, H - 0.060), (0.0, H - 0.034)], 0.018, travertine(0.35), (6, 2), (True, False))
    for i, sy in enumerate((-1, 1)):
        y = sy * 0.638; P = [travertine(0.8, 1.3 + i, 'z'), travertine(0.3)]
        # each pedestal: a stepped foot, a block with its corners taken off, a moulded cap under the slab
        pad('foot%d' % i, 0.462, 0.770, [(0.002, 0.0), (0.0, 0.003), (0.0, 0.027), (0.003, 0.034), (0.010, 0.040), (0.040, 0.0405)], [(0.0, 0.0), (0.0, 0.029), (0.010, 0.040), (0.045, 0.0405)], 0.014, P, (5, 1), (False, False), at=(0, y, 0))
        pad('ped%d' % i, 0.374, 0.682, [(-0.016, 0.039), (-0.016, 0.050), (-0.010, 0.058), (-0.002, 0.063), (0.0, 0.072), (0.0, 0.640), (-0.004, 0.652), (-0.014, 0.664), (-0.018, 0.672), (-0.018, 0.701)], [(-0.016, 0.039), (-0.016, 0.052), (0.0, 0.068), (0.0, 0.644), (-0.017, 0.668), (-0.018, 0.701)], 0.018, P, (6, 2), (False, False), at=(0, y, 0))


# ------------------------------------------------------------------ SANDY BAY: the chunky oak coffee table, a shelf under it
@thing('sb-coffee', set='sandybay', tex=512, tris=900, ref='none', view=(30, 24), cage=0.005, origin=(0, 0, 0))
def sb_coffee():
    W, D, H = 1.10, 0.60, 0.45; E = 0.095
    # the top, 6 cm thick: four boards, and one across each end that they're tongued into, pegged
    planks('top', (W - 2 * E, D, 0.06), (0, 0, H - 0.03), 4, 'x', OAK, 200, 0, ring=0.011, texel=1.45); q = LOW['top']; bpy.data.objects.remove(q); m = wood('x', 200, OAK, ring=0.011, texel=1.45); c = bpy.data.objects['top']; q = box('top_lo2', (W, D, 0.06), m, (0, 0, H - 0.03), r=0.005, lo=0, seg=1); z = LOW.pop(q.name); (not isinstance(z, str)) and bpy.data.objects.remove(z); LOW['top'] = q
    for i, sx in enumerate((-1, 1)):
        onto(box('end%d' % i, (E, D, 0.06), wood('y', 206 + i, OAK, ring=0.011, texel=1.45), (sx * (W - E) / 2, 0, H - 0.03), r=0.0045, seg=3))
        for j, y in enumerate((-0.225, -0.075, 0.075, 0.225)): onto(cyl('peg%d%d' % (i, j), 0.0052, 0.0052, 0.0006, wood('z', 215, OAK, k=0.62), (sx * (W / 2 - E * 0.62), y, H - 0.0003), seg=24))
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        x, y = sx * (W / 2 - 0.05), sy * (D / 2 - 0.05); bar('leg%d' % i, 'z', [(0.0, x, y, 0.072, 0.072), (0.006, x, y, 0.080, 0.080), (H - 0.06, x, y, 0.080, 0.080)], wood('z', 220 + i, OAK, 'y', ring=0.011, texel=1.1), 0.005, 3, 1, caps=(True, False))
    # the shelf (0.135) on two bearers
    planks('shelf', (W - 0.14, D - 0.14, 0.03), (0, 0, 0.12), 3, 'x', OAK, 230, 0.003, ring=0.011, texel=0.85, k=0.97)
    for i, sx in enumerate((-1, 1)): bar('bear%d' % i, 'y', [(-0.21, sx * (W / 2 - 0.05), 0.118, 0.030, 0.050), (0.21, sx * (W / 2 - 0.05), 0.118, 0.030, 0.050)], wood('y', 236 + i, OAK, 'x', texel=0.7), 0.002, 2, 0, caps=(False, False))
    # rails under the top, set back
    for i, (ax, at, L) in enumerate((('x', D / 2 - 0.066, W - 0.18), ('x', -D / 2 + 0.066, W - 0.18), ('y', W / 2 - 0.066, D - 0.18), ('y', -W / 2 + 0.066, D - 0.18))): bar('rail%d' % i, ax, [(-L / 2, at, H - 0.0825, 0.022, 0.045), (L / 2, at, H - 0.0825, 0.022, 0.045)], wood(ax, 240 + i, OAK, 'y' if ax == 'x' else 'x', texel=0.8, k=0.95), 0.002, 2, 0, caps=(False, False))


# ------------------------------------------------------------------ TEWKES ROAD: the pale oak coffee table, its top under a sheet of glass, a shelf below
@thing('tw-coffee', set='tewkes', tex=512, tris=900, ref='none', view=(30, 24), cage=0.004, origin=(0, 0, 0))
def tw_coffee():
    W, D, H = 1.10, 0.616, 0.435; F = 0.062; T = 0.030
    # the frame, mitred at its corners, its edge rounded; the panel inside it under glass, level with it
    def mitre(name, L, ax, at, sg, m):
        a, b = L / 2, L / 2 - F; q = [(-a, 0), (a, 0), (b, F), (-b, F)]; V = []
        for z in (H - T, H): V += [(p, at + sg * o, z) if ax == 'x' else (at + sg * o, p, z) for p, o in q]
        o = mesh(name, V, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, None); b2 = bmesh.new(); b2.from_mesh(o.data); bmesh.ops.recalc_face_normals(b2, faces=b2.faces); bmesh.ops.bevel(b2, geom=b2.edges[:], offset=0.0012, segments=2, profile=0.5, affect='EDGES'); b2.to_mesh(o.data); b2.free(); return onto(shade(o, 40))
    kw = dict(texel=1.35, gloss=0.38); mitre('f0', W, 'x', -D / 2, 1, wood('x', 300, PALE, **kw)); mitre('f1', W, 'x', D / 2, -1, wood('x', 301, PALE, **kw)); mitre('f2', D, 'y', -W / 2, 1, wood('y', 302, PALE, **kw)); mitre('f3', D, 'y', W / 2, -1, wood('y', 303, PALE, **kw))
    gw, gd = W - 2 * F, D - 2 * F
    for i in range(3): onto(box('veneer%d' % i, (gw - 0.002, gd / 3, 0.02), wood('x', 310 + i, PALE, gloss=0.96, texel=1.35, depth=0.00002, k=0.965), (0, (i - 1) * gd / 3, H - 0.0101)))      # (seen through the glass: polished flat, the grain under it)
    onto(tube('glassedge', [(x, y, H - 0.0006) for x, y in corner(gw, gd, 0.003, 3)], 0.0011, mat('gedge', '#6f8f84', 0.9), 8, 4, 1, 1, True))
    m = wood('x', 300, PALE, **kw); core = box('top', (W - 0.01, D - 0.01, T - 0.008), m, (0, 0, H - T / 2 - 0.001)); LOW.pop('top'); q = box('top_lo', (W, D, T), m, (0, 0, H - T / 2), r=0.0035, seg=1, lo=0); bpy.data.objects.remove(LOW.pop(q.name)); LOW['top'] = q
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        x, y = sx * 0.506, sy * 0.264; bar('leg%d' % i, 'z', [(0.0, x, y, 0.040, 0.040), (0.30, x, y, 0.055, 0.055), (H - T, x, y, 0.055, 0.055)], wood('z', 320 + i, PALED, 'y', texel=1.1), 0.0035, 3, 1, caps=(True, False))
    for i, (ax, at, L) in enumerate((('x', 0.268, 0.965), ('x', -0.268, 0.965), ('y', 0.510, 0.48), ('y', -0.510, 0.48))): bar('rail%d' % i, ax, [(-L / 2, at, H - T - 0.022, 0.018, 0.046), (L / 2, at, H - T - 0.022, 0.018, 0.046)], wood(ax, 330 + i, PALE, 'y' if ax == 'x' else 'x', texel=0.9, k=0.95), 0.002, 2, 0, caps=(False, False))
    planks('shelf', (1.012, 0.528, 0.022), (0, 0, 0.119), 3, 'x', PALE, 340, 0.003, texel=0.8, k=0.97)


# ------------------------------------------------------------------ the sideboards. A door or a drawer front: a frame round a panel, and one light skin over the lot
def leaf(name, w, h, t, fr, seed, pal, field=0.0, texel=1.0, gloss=0.35, panel_ax='z', ring=0.010, k=1.0):
    """a door: its leaf's back at y = t / 2, its front at -t / 2, bottom at z = 0; fr: how wide the frame is; field: how far the middle of the panel stands up again (0: flat)"""
    kw = dict(pal=pal, flat='y', gloss=gloss, texel=texel, ring=ring, k=k); y0 = -t / 2; rc = 0.0075; z0 = h / 2
    for i, sx in enumerate((-1, 1)): onto(box('stile%d' % i, (fr, t, h), wood('z', seed + i, **kw), (sx * (w - fr) / 2, 0, z0), r=0.0014, seg=2))
    for i, sz in enumerate((-1, 1)): onto(box('rail%d' % i, (w - 2 * fr, t, fr), wood('x', seed + 2 + i, **kw), (0, 0, z0 + sz * (h - fr) / 2), r=0.0014, seg=2))
    iw, ih = w - 2 * fr, h - 2 * fr; R = lambda ins, y, c=0.0: [(x, y, z0 + z) for x, z in corner(iw - 2 * ins, ih - 2 * ins, 0, 0)]
    # the moulding round the inside of the frame, and the panel
    bm = plain(pal, k, gloss); onto(loft('mould', [R(-0.0005, y0 + 0.0002), R(0.002, y0 - 0.0008), R(0.005, y0 + 0.0006), R(0.0075, y0 + 0.004), R(0.0085, y0 + rc), R(0.0085, y0 + rc + 0.004)], bm, (False, False), 50))
    pm = wood(panel_ax, seed + 6, **kw); f = 0.042
    if field: hi = [R(0.004, y0 + rc), R(0.010, y0 + rc), R(0.010 + f, y0 + rc - field + 0.0012), R(0.011 + f, y0 + rc - field - 0.0008), R(0.0125 + f, y0 + rc - field - 0.0014)]
    else: hi = [R(0.0, y0 + rc), R(0.012, y0 + rc)]
    p = loft('panel', [R(0.0, t / 2 - 0.001)] + hi, pm, (True, True), 25)
    lo = [[(x, t / 2, z0 + z) for x, z in corner(w, h, 0, 0)], [(x, y0 + 0.0015, z0 + z) for x, z in corner(w, h, 0, 0)], [(x, y0, z0 + z) for x, z in corner(w - 0.003, h - 0.003, 0, 0)], R(0.001, y0), R(0.0085, y0 + rc)] + ([R(0.011 + f, y0 + rc - field)] if field else [])
    return pair(p, loft('leaf_lo', lo, pm, (True, True), 25))
def endboard(name, sx, W, C, B, top, m, posts, zr, deep, field=0.0, t=0.019, f=0.036):
    """a sideboard's end: the board behind (hi) and the light skin over frame and panel. sx: which end; posts: how wide its uprights are; zr: where the panel starts and stops; deep: how far in it's set; field: how far its middle comes out again"""
    o = box(name, (t - deep, B - C, top - 0.0004), m, (sx * (W / 2 - deep - (t - deep) / 2), (B + C) / 2, top / 2)); LOW.pop(o.name, None)
    R = lambda ins, x: [(sx * x, y, z) for y, z in ((B - posts - ins, zr[1] - ins), (C + posts + ins, zr[1] - ins), (C + posts + ins, zr[0] + ins), (B - posts - ins, zr[0] + ins))]; E = lambda x: [(sx * x, y, z) for y, z in ((B, top), (C, top), (C, 0), (B, 0))]
    return pair(o, loft(name + '_lo', [E(W / 2 - t), E(W / 2), R(0, W / 2), R(0.002, W / 2 - deep)] + ([R(f, W / 2 - deep + field)] if field else []), m, (True, True), 25))
def bail(x, z, y, w, m):
    """a swan-neck drop handle on its back plate, hanging from two bolts"""
    o = []
    for i in range(64):
        a = i / 64 * TAU; c, s = math.cos(a), math.sin(a); o.append((c * w * 0.74 * (1 - 0.10 * math.cos(4 * a)), s * w * 0.235 * (1 + 0.30 * math.cos(4 * a) * abs(s)) * (1 - 0.35 * abs(c) ** 6)))
    onto(slab('plate', o, 0.0018, m, (x, y - 0.0007, z), bevel=0.0006, seg=2))
    for i, sx in enumerate((-1, 1)):
        c = lathe('bolt%d' % i, [(0.0072, -0.001), (0.0072, 0.0015), (0.0040, 0.0035), (0.0040, 0.0095), (0.0068, 0.0115), (0.0068, 0.0165), (0.0040, 0.0190), (0, 0.0195)], m, 32, None); LOW.pop(c.name); q = lathe('bolt%d_lo' % i, [(0.0060, 0.0), (0.0052, 0.0165), (0, 0.0195)], m, 6, None); LOW.pop(q.name); pair(c, q); place(c, (x + sx * w * 0.5, y, z + w * 0.03), (90, 0, 0))
    P = [(x + sx * w * a, y - b, z + w * c) for sx, L in ((-1, ((0.5, 0.012, 0.03), (0.545, 0.0125, -0.055), (0.45, 0.0115, -0.155), (0.24, 0.0105, -0.205))), (1, ((0.24, 0.0105, -0.205), (0.45, 0.0115, -0.155), (0.545, 0.0125, -0.055), (0.5, 0.012, 0.03)))) for a, b, c in L]; P.insert(4, (x, y - 0.0105, z - w * 0.21)); tube('bail', P, [0.0022, 0.0024, 0.0026, 0.0032, 0.0040, 0.0032, 0.0026, 0.0024, 0.0022], m, 14, 5, 8, 1, caps=True)

@thing('sb-sideboard', set='sandybay', tex=512, tris=1200, ref='none', view=(28, 16), cage=0.005, origin=(0, 0, 0))
def sb_sideboard():
    # 1.10 across; its back at y = 0.235, the carcass to y = -0.213, the doors (their own things) from -0.215 to -0.235, the top to -0.235
    W, H, B, C = 1.10, 0.80, 0.235, -0.213; dp = B - C; ym = (B + C) / 2; kw = dict(ring=0.012)
    planks('top', (1.12, 0.47, 0.04), (0, 0, H - 0.02), 3, 'x', OAK, 400, 0.004, texel=1.35, **kw)
    for i, sx in enumerate((-1, 1)):      # (each end: two posts and rails round a panel)
        e = sx * (W / 2 - 0.0035)
        for j, y in enumerate((C + 0.0275, B - 0.0275)): onto(box('post%d%d' % (i, j), (0.007, 0.055, H - 0.04), wood('z', 410 + i * 4 + j, OAK, 'x', texel=1.0, **kw), (e, y, (H - 0.04) / 2), r=0.0012, seg=2))
        for j, (z, zh) in enumerate(((0.0525, 0.105), (H - 0.075, 0.07))): onto(box('erail%d%d' % (i, j), (0.007, dp - 0.11, zh), wood('y', 420 + i * 4 + j, OAK, 'x', **kw), (e, ym, z), r=0.0012, seg=2))
        endboard('end%d' % i, sx, W, C, B, H - 0.04, wood('z', 430 + i, OAK, 'x', **kw), 0.055, (0.105, H - 0.11), 0.0045)
    I = dict(texel=0.55, k=0.90)
    unseen(board('back', (W - 0.034, 0.012, H - 0.06), wood('z', 440, OAK, 'y', **I), (0, B - 0.012, 0.40), 0.001, 0), (0, 1, 0)); board('base', (W - 0.034, dp - 0.012, 0.020), wood('x', 441, OAK, **I), (0, ym - 0.004, 0.030), 0.0015, 0); board('shelf', (W - 0.036, dp - 0.04, 0.016), wood('x', 442, OAK, **I), (0, ym + 0.008, 0.400), 0.0015, 0)
    board('fascia', (W - 0.036, 0.018, 0.030), wood('x', 443, OAK, 'y'), (0, C + 0.010, H - 0.055), 0.0015, 0); board('plinth', (W - 0.036, 0.018, 0.024), wood('x', 444, OAK, 'y', k=0.72), (0, C + 0.030, 0.012), 0.001, 0)
    for i, z in enumerate((0.13, 0.67)):      # (the hinge plates, inside)
        for sx in (-1, 1): onto(box('hp%d%d' % (i, sx), (0.0025, 0.036, 0.05), steel(), (sx * (W / 2 - 0.0185), C + 0.03, z), r=0.0008))

@thing('sb-sideboard-door', set='sandybay', tex=384, tris=500, ref='none', view=(24, 10), cage=0.005, origin=(0, 0, 0))
def sb_door():
    # the left-hand one, shut: hinged on its left, its handle at the right (the level turns it over for the other). y = 0 is the middle of its thickness
    w, h, t = 0.542, 0.72, 0.020; leaf('door', w, h, t, 0.068, 450, OAK, 0.0, texel=1.0, panel_ax='z', ring=0.012)
    m = steel(); x, z = w / 2 - 0.0765, 0.63
    for i, sx in enumerate((-1, 1)): o = cyl('stem%d' % i, 0.0042, 0.0042, 0.020, m, (x + sx * 0.040, -t / 2 + 0.0005, z), (90, 0, 0), 24, 6)
    bar('handle', 'x', [(x - 0.056, -t / 2 - 0.0235, z, 0.0085, 0.0125), (x + 0.056, -t / 2 - 0.0235, z, 0.0085, 0.0125)], m, 0.002, 3, 1)
    for i, zz in enumerate((0.10, 0.62)): onto(cyl('knuckle%d' % i, 0.0035, 0.0035, 0.045, m, (-w / 2 + 0.001, -t / 2 + 0.002, zz), seg=20))

def rope(name, ax, L, at, r, pitch, m):
    """a twisted-rope moulding; the light one's a plain six-sided rod"""
    n = max(8, round(L / pitch))
    def f(U, V):
        a = U * TAU; q = r * (0.86 + 0.20 * np.abs(np.cos((a * 1.0 + V * n * TAU) / 1.0 * 1.0)) ** 0.7); s = (V - 0.5) * L; u, v = np.cos(a) * q, np.sin(a) * q; return (s, at[1] + u, at[2] + v) if ax == 'x' else (at[0] + u, s + at[1], at[2] + v)
    o = grid(name, f, 20, n * 8, m, wrap=True); q = grid(name + '_lo', lambda U, V: ((V - 0.5) * L, at[1] + np.cos(U * TAU) * r, at[2] + np.sin(U * TAU) * r) if ax == 'x' else (at[0] + np.cos(U * TAU) * r, (V - 0.5) * L + at[1], at[2] + np.sin(U * TAU) * r), 6, 1, m, wrap=True, smooth=80)
    for g in (o, q):
        P, K = pts(g), normals(g); d = P - np.array(at); d[:, 0 if ax == 'x' else 1] = 0
        if (d * K).sum() < 0: b = bmesh.new(); b.from_mesh(g.data); bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(g.data); b.free()
    return pair(o, q)

@thing('tw-sideboard', set='tewkes', tex=512, tris=1500, ref='none', view=(26, 14), cage=0.005, origin=(0, 0, 0))
def tw_sideboard():
    # plan x 1.1: 1.584 across, the carcass 0.506 deep; its back at y = 0.2695, the carcass's front at -0.2365, the doors' fronts at -0.261, the top's front at -0.2695; the top itself at 0.7975 (the old one's box was centred on 0.78)
    S = 1.1; W, B, C, H = 1.44 * S, 0.2695, 0.2695 - 0.506, 0.7975; ym = (B + C) / 2; dp = B - C; M = dict(pal=MAHOG, gloss=0.62); TOP = 0.035
    # the top: a wide board, its edge moulded, a rope twist under it
    tw, td = W + 0.044, 0.539; prof = [(0.012, H - TOP), (0.012, H - TOP + 0.005), (0.004, H - TOP + 0.008), (0.0, H - TOP + 0.014), (0.0, H - 0.010), (0.003, H - 0.008), (0.0045, H - 0.004), (0.008, H - 0.0010), (0.013, H)]; pad('top', tw, td, prof, [(0.012, H - TOP), (0.011, H - TOP + 0.005), (0.0, H - TOP + 0.013), (0.0, H - 0.009), (0.0115, H)], 0.004, wood('x', 500, k=0.78, texel=1.35, ring=0.013, **M), (3, 0), (True, True))
    onto(tube('string', [(x, y, H - 0.0002) for x, y in corner(tw - 0.075, td - 0.075, 0.004, 3)], 0.0011, mat('string', '#a8783e', 0.6), 8, 4, 1, 1, True))      # (a thin line of boxwood let into it)
    rm = wood('x', 505, k=0.95, **M); rope('ropef', 'x', W + 0.012, (0, C - 0.0265, H - TOP - 0.0045), 0.0068, 0.026, rm)
    for i, sx in enumerate((-1, 1)): rope('ropes%d' % i, 'y', dp + 0.018, (sx * (W / 2 + 0.0055), ym - 0.010, H - TOP - 0.0045), 0.0068, 0.026, wood('y', 506, k=0.95, **M))
    board('frieze', (W + 0.0, 0.020, 0.014), wood('x', 507, flat='y', k=0.85, **M), (0, C - 0.012, H - TOP - 0.007), 0.001, 0)
    # the ends: a frame round a raised panel (the light one: a plain board)
    for i, sx in enumerate((-1, 1)):
        e = sx * (W / 2 - 0.004)
        for j, y in enumerate((C + 0.0325, B - 0.0325)): onto(box('post%d%d' % (i, j), (0.008, 0.065, H - TOP), wood('z', 510 + i * 4 + j, flat='x', **M), (e, y, (H - TOP) / 2), r=0.0014, seg=2))
        for j, (z, zh) in enumerate(((0.105, 0.09), (H - TOP - 0.04, 0.08))): onto(box('erail%d%d' % (i, j), (0.008, dp - 0.13, zh), wood('y', 520 + i * 4 + j, flat='x', **M), (e, ym, z), r=0.0014, seg=2))
        endboard('end%d' % i, sx, W, C, B, H - TOP, wood('z', 530 + i, flat='x', **M), 0.065, (0.15, H - TOP - 0.08), 0.0065, 0.0040, f=0.040)
        r = lambda ins, x: [(sx * x, ym + a, 0.4163 + b) for a, b in corner(dp - 0.13 - 2 * ins, 0.5325 - 2 * ins, 0, 0)]; onto(loft('field%d' % i, [r(0.002, W / 2 - 0.0075), r(0.004, W / 2 - 0.0062), r(0.0375, W / 2 - 0.0036), r(0.039, W / 2 - 0.0026), r(0.041, W / 2 - 0.0025)], wood('z', 534 + i, flat='x', **M), (False, True), 25))
    # inside: the back, the floor of it (0.078), the shelf (0.429), the two uprights the drawers run between
    I = dict(pal=MAHOG, gloss=0.3, texel=0.5, k=1.22)
    unseen(board('back', (W - 0.036, 0.0176, H - TOP - 0.06), wood('z', 540, flat='y', **I), (0, B - 0.0088, 0.0600 + (H - TOP - 0.06) / 2), 0.001, 0), (0, 1, 0)); board('floor', (W - 0.036, dp - 0.004, 0.018), wood('x', 541, **I), (0, ym, 0.069), 0.0012, 0)
    ux = (0.72 - 0.47) * S
    for i, sx in enumerate((-1, 1)):
        board('upright%d' % i, (0.0198, dp - 0.018, H - TOP - 0.078), wood('z', 542 + i, flat='x', pal=MAHOG, gloss=0.4, texel=0.6), (sx * ux, ym - 0.009, 0.078 + (H - TOP - 0.078) / 2), 0.001, 0); bw = W / 2 - 0.0198 - ux - 0.0099; board('shelf%d' % i, (bw, dp - 0.05, 0.018), wood('x', 544 + i, **I), (sx * (ux + 0.0099 + bw / 2), ym + 0.007, 0.420), 0.0012, 0)
    RF = C - 0.019
    # the rails between the drawers, a frieze above the top one with a line of carving, corner posts by the doors
    for i, (a, b) in enumerate(((0.078, 0.122), (0.278, 0.302), (0.458, 0.482), (0.638, H - TOP - 0.001))): board('dr%d' % i, (2 * (0.72 - 0.475) * S, 0.031, b - a), wood('x', 550 + i, flat='y', **M), (0, RF + 0.0155, (a + b) / 2), 0.0014, 0)
    carved = wood('x', 556, flat='y', k=1.12, **M); fy = RF
    for i in range(9): o = lathe('bud%d' % i, [(0.0105, 0), (0.0095, 0.0014), (0.0055, 0.0022), (0.0045, 0.0032), (0, 0.0036)], carved, 24, None); onto(o); place(o, ((i - 4) * 0.052, fy, 0.693), (90, 0, 0))
    for i in range(8): x = (i - 3.5) * 0.052; onto(ball('lf%d' % i, 0.010, carved, (x, fy, 0.693), (1.05, 0.28, 0.42), sub=3))
    for i, sz in enumerate((-1, 1)): onto(tube('cl%d' % i, [(-0.25, fy, 0.693 + sz * 0.022), (0, fy, 0.693 + sz * 0.022), (0.25, fy, 0.693 + sz * 0.022)], 0.0016, carved, 8, 4))
    for i, sx in enumerate((-1, 1)): board('stile%d' % i, (0.0305, 0.026, H - TOP - 0.062), wood('z', 560 + i, flat='y', **M), (sx * (W / 2 - 0.0153), RF + 0.0130, 0.062 + (H - TOP - 0.062) / 2), 0.0014, 0); board('mid%d' % i, (0.0215, 0.026, H - TOP - 0.062), wood('z', 564 + i, flat='y', **M), (sx * 0.2805, RF + 0.0130, 0.062 + (H - TOP - 0.062) / 2), 0.0014, 0)
    for i, sx in enumerate((-1, 1)):      # (over and under each door)
        for j, (z, zh) in enumerate(((H - TOP - 0.022, 0.044), (0.089, 0.025))): board('dw%d%d' % (i, j), (0.470, 0.026, zh), wood('x', 566 + i * 2 + j, flat='y', **M), (sx * (0.2913 + 0.235), RF + 0.0130, z), 0.0012, 0)
    # the plinth: a moulded base on bracket feet
    bar('plinthtop', 'x', [(-(W / 2 + 0.006), C - 0.006, 0.068, 0.056, 0.018), (W / 2 + 0.006, C - 0.006, 0.068, 0.056, 0.018)], wood('x', 570, k=0.8, **M), 0.006, 4, 1)
    o = [(-W / 2 - 0.004, 0), (-W / 2 + 0.135, 0)] + [(-W / 2 + 0.135 + q[0], q[1]) for q in ((0.004, 0.008), (0.014, 0.016), (0.030, 0.020), (0.044, 0.027), (0.056, 0.031))]; o = o + [(-x, z) for x, z in o[::-1]]; o = o + [(W / 2 + 0.004, 0.061), (-W / 2 - 0.004, 0.061)]
    s = slab('plinth', o, 0.024, wood('x', 571, flat='y', k=0.8, **M), (0, C - 0.010, 0), bevel=0.0014, seg=2, lo=0); s2 = LOW[s.name]
    for i, sx in enumerate((-1, 1)): board('pside%d' % i, (0.020, dp - 0.01, 0.061), wood('y', 573 + i, flat='x', k=0.8, **M), (sx * (W / 2 - 0.006), ym + 0.002, 0.0305), 0.0014, 0)

@thing('tw-sideboard-door', set='tewkes', tex=256, tris=500, ref='none', view=(24, 10), cage=0.005, origin=(0, 0, 0))
def tw_door():
    # hinged on its left, its handle at the right, near the top. y = 0 is the middle of its thickness
    w, h, t = 0.462, 0.612, 0.022; leaf('door', w, h, t, 0.062, 580, MAHOG, 0.006, texel=1.0, gloss=0.62, panel_ax='z', k=1.05); b = brass()
    bail(w / 2 - 0.031, h - 0.115, -t / 2, 0.052, b)
    onto(cyl('esc', 0.0085, 0.0085, 0.0014, b, (w / 2 - 0.031, -t / 2 + 0.0003, h * 0.5), (90, 0, 0), 32)); onto(slab('key', corner(0.0028, 0.010, 0.001, 2), 0.0006, mat('hole', '#0c0705', 0.1), (w / 2 - 0.031, -t / 2 - 0.0013, h * 0.5 - 0.001)))
    for i, zz in enumerate((0.09, 0.52)): onto(cyl('knuckle%d' % i, 0.0038, 0.0038, 0.050, b, (-w / 2 + 0.001, -t / 2 + 0.002, zz), seg=20))

@thing('tw-sideboard-drawer', set='tewkes', tex=256, tris=400, ref='none', view=(24, 10), cage=0.005, origin=(0, 0, 0))
def tw_drawer():
    # a drawer's front: y = 0 is its face, z = 0 the middle of it; a cock bead round it
    w, h, t = 0.5214, 0.154, 0.022; m = wood('x', 590, MAHOG, 'y', 0.62, k=1.08); o = board('front', (w, t, h), m, (0, t / 2, 0), 0.0016, 1); bd = plain(MAHOG, 1.25, 0.62)
    onto(tube('bead', [(x, 0.0003, z) for x, z in corner(w - 0.007, h - 0.007, 0.002, 2)], 0.0024, bd, 10, 4, 1, 1, True))
    bail(0, 0.008, 0.0, 0.092, brass())


if __name__ == '__main__': make()
