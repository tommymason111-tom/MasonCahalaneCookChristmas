# Sandy Bay out of doors: Nan's own plot, and the park's plants and furniture.
#
# THE PLANTS all share one picture, 'op-leaves' (sprays of leaves, bark, grass, sword leaves and flowers, laid out on a sheet and baked from real little leaves).
# A bush is a dark lump with a few dozen sprays stood round it: each spray four triangles cut to the shape of its three biggest leaves, folded along them, so its
# edge against the sky is leaves. They're put together here straight from the sheet (leafy=True: nothing of their own to bake), and pack.py gives them all the
# sheet's one place on the page (its 'pic'). A thing can be part its own picture and part the sheet's (a planter with flowers in it): 'v2', 'i2', 'pic2'.
from base import *
from base import _link, _dup, _join, _final, _shots, _scene, _apply
import base


# ------------------------------------------------------------------ helpers (as in garden.py)
def ao(n, dist, samples=6):
    """how open it is there, 0 (down in a crease) .. 1"""
    k = n.new('ShaderNodeAmbientOcclusion', samples=samples); k.inputs['Distance'].default_value = dist; return k.outputs['AO']
def up(n): return n.xyz(n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]
def light(o, q): base._drop(o); LOW.pop(q.name, None); LOW[o.name] = q; return o
def rod(name, a, b, r, m, r1=None, lo=6, side=16, flat=None): return tube(name, [a, b], [r, r if r1 is None else r1], m, side, lo, 1, 1, flat=flat)
def bent(P, r, k=4, closed=False):
    """straight runs through the points P with each corner turned on a radius r (for tube(..., n=1, lon=1))"""
    P = [Vector(p) for p in P]; out = []; n = len(P)
    for i, p in enumerate(P):
        if not closed and i in (0, n - 1): out.append(tuple(p)); continue
        a, b = (P[i - 1] - p).normalized(), (P[(i + 1) % n] - p).normalized(); h = a.angle(b) / 2; d = r / math.tan(h); c = p + (a + b).normalized() * (r / math.sin(h)); s, e = p + a * d - c, p + b * d - c; w = s.angle(e)
        for j in range(k + 1): t = j / k; out.append(tuple(c + (s * math.sin((1 - t) * w) + e * math.sin(t * w)) / math.sin(w)))
    return out
def bar(name, P, r, m, bend=0.0, lo=6, side=16, k=5, lk=1, closed=False, flat=None, caps=True):
    """a rail: straight runs with bent corners; the light one keeps lk steps in each bend"""
    A = bent(P, bend, k, closed) if bend else P; B = bent(P, bend, lk, closed) if bend else P
    def mk(Q, s, nm): from_ = base._tube(nm, Q, [r] * len(Q), m, s, closed, flat, caps); return from_
    return light(mk(A, side, name), mk(B, lo, name + '_lo'))
def paint(name, col, gloss=0.6, dirt='#3a3630', wear=0.35, moss=0.0, size=1.0, blot=0.22):
    """painted metal or plastic that's been outside: a bit of dirt in its corners"""
    def make(n):
        z = n.noise(0.03 * size, 4); a = n.map(ao(n, 0.03 * size), 0.35, 0.95, 1, 0); c = n.mix(n.mix(col, dirt, n.mul(n.map(z, 0.45, 0.75), blot)), dirt, n.mul(a, wear))
        if moss: c = n.mix(c, '#5c6a38', n.mul(n.mul(a, n.map(n.noise(0.05 * size, 4), 0.4, 0.6)), moss))
        return dict(col=c, gloss=n.map(z, 0.35, 0.75, gloss, gloss * 0.7), bump=n.bump(n.noise(0.004, 2), 0.0001))
    return mat(name, make=make)
def steel(name, col='#b9bdc2', gloss=0.6): return mat(name, make=lambda n: dict(col=n.mix(col, '#6d6a64', n.map(n.noise(0.02, 4), 0.5, 0.8, 0, 0.35)), gloss=n.map(n.noise(0.01, 3), 0.3, 0.7, gloss, gloss * 0.65), metal=True))
def concrete(name, a='#b3b0a8', b='#8d8a82', c='#cac7bf', moss=0.35, joint=None):
    """cast concrete, weathered: blotches, little pits, green down in the corners"""
    def make(n):
        x, y, z = n.xyz(); b0 = n.noise(0.16, 5, 0.65); f = n.noise(0.012, 5, 0.7); s = n.voronoi(0.006); o = n.map(ao(n, 0.06, 8), 0.3, 0.9, 1, 0); q = n.ramp(n.add(n.mul(b0, 0.6), n.mul(f, 0.4)), [(0.3, b), (0.5, a), (0.72, c)])
        q = n.mix(q, '#5f5d55', n.mul(o, 0.55)); q = n.mix(q, n.ramp(n.noise(0.01, 3), [(0.3, '#4f5c30'), (0.7, '#7a8750')]), n.mul(n.mul(n.map(o, 0.15, 0.7), n.map(n.noise(0.05, 4), 0.42, 0.6)), moss)); return dict(col=q, gloss=0.06, bump=n.bump(n.add(n.mul(f, 0.7), n.mul(n.map(s, 0, 0.25), 0.3)), 0.0022))
    return mat(name, make=make)
def timber(name, a, b, c, along='X', gloss=0.18, grain=0.012, grey=0.0):
    """wood, its grain running along x, y or z"""
    def make(n):
        k = {'X': (0.06, 1, 1), 'Y': (1, 0.06, 1), 'Z': (1, 1, 0.06)}[along]; at = n.scale(n.obj(), k); g = n.noise(grain, 5, 0.65, at=at, distort=0.4); w = n.noise(0.09, 3, at=at); f = n.noise(0.0025, 3, at=n.scale(n.obj(), tuple(q * (0.4 if q < 1 else 1) for q in k))); o = n.map(ao(n, 0.02), 0.35, 0.95, 1, 0)
        q = n.ramp(n.add(n.mul(g, 0.65), n.mul(w, 0.35)), [(0.32, a), (0.5, b), (0.7, c)]); q = n.mix(q, a, n.map(f, 0.58, 0.7, 0, 0.6))
        if grey: q = n.mix(q, '#8d8880', n.mul(n.map(n.noise(0.12, 3), 0.35, 0.65), grey))
        return dict(col=n.mix(q, '#1f1a14', n.mul(o, 0.6)), gloss=gloss, bump=n.bump(n.add(n.mul(g, 0.6), n.mul(f, 0.4)), 0.0012))
    return mat(name, make=make)


# ------------------------------------------------------------------ THE SHEET: 4 x 4 squares, each a quarter of a metre; a spray grows up its square from the middle of the bottom
CELL = 0.25
PLACES = {'laurel1': (0, 0), 'laurel2': (1, 0), 'holly1': (2, 0), 'holly2': (3, 0), 'olive1': (0, 1), 'olive2': (1, 1), 'euon1': (2, 1), 'euon2': (3, 1),
          'box': (0, 2), 'dark': (1, 2), 'boxtip': (2, 2), 'bark': (3, 2), 'grass': (0, 3), 'sword': (1, 3), 'flowers': (2, 3), 'ivy': (3, 3)}
def leafmat(name, a, b, c, rib, gloss=0.45, edge=None, ribw=0.05, veins=0.35, fade=0.45):
    """a leaf: a (dark) b c (light) mottled, its rib and veins, darker down towards where it grows from (further inside the bush). edge=(colour, how far in)"""
    def make(n):
        u, v, _ = n.xyz(n.uv()); x, y, z = n.xyz(); e = n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)); q = n.ramp(n.add(n.mul(n.noise(0.045, 3), 0.7), n.mul(n.noise(0.007, 3), 0.3)), [(0.33, a), (0.5, b), (0.68, c)])
        if edge: q = n.mix(q, edge[0], n.map(n.add(e, n.mul(n.math('SUBTRACT', n.noise(0.009, 3), 0.5), 0.35)), 0.5 - edge[1] - 0.02, 0.5 - edge[1] + 0.02))
        vn = n.math('SINE', n.mul(n.math('SUBTRACT', v, n.mul(e, 0.55)), TAU * 6)); q = n.mix(q, rib, n.mul(n.map(vn, 0.75, 1.0), veins)); q = n.mix(q, rib, n.map(e, ribw * 0.5, ribw, 0.85, 0)); t = n.math('FRACT', n.mul(n.add(y, 0.5), 4.0)); q = n.mix('#0c1408', q, n.map(t, 0.0, 0.62, fade, 1.0)); q = n.mix(q, '#ffffff', n.map(v, 0.6, 1.0, 0, 0.05))
        return dict(col=q, gloss=gloss, bump=n.bump(n.map(e, 0.0, 0.10, 0, 1), 0.0012))
    return mat(name, make=make)
PROF = {'oval': lambda v: np.sin(np.clip(v, 0, 1) ** 0.85 * math.pi) ** 0.75, 'lance': lambda v: np.sin(np.clip(v, 0, 1) ** 0.8 * math.pi) ** 0.9, 'round': lambda v: np.sin(np.clip(v, 0, 1) * math.pi) ** 0.55,
        'holly': lambda v: np.sin(np.clip(v, 0, 1) ** 0.9 * math.pi) ** 0.6 * (0.70 + 0.42 * np.abs(np.cos(v * math.pi * 3.5)) ** 2.2), 'ivy': lambda v: np.interp(v, [0, 0.10, 0.22, 0.38, 0.48, 0.60, 0.72, 0.88, 1], [0.5, 1.0, 0.95, 0.62, 0.66, 0.80, 0.42, 0.18, 0])}
def leaf(at, ang, L, W, z, m, kind='oval', droop=0.0, fold=0.25, rnd=random):
    """one leaf lying on the sheet, from `at` out along ang (degrees, 90 = up the square), z above it"""
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang)); pr = PROF[kind]; cv = rnd.uniform(-0.10, 0.10) * L; nv = 22 if kind in ('holly', 'ivy') else 10
    def fn(U, V): a = (U - 0.5) * W * pr(V) + cv * V * V; b = V * L; h = z + np.abs(U - 0.5) * W * fold + math.sin(1) * L * 0.10 * np.sin(V * math.pi) - droop * L * V * V; return at[0] + c * b - s * a, at[1] + s * b + c * a, h
    return heapup(fn, 6, nv, m)
BIN = {}      # (thousands of little leaves: gathered up by what they're made of, then made into one mesh each)
def heapup(fn, nu, nv, m, tri=None):
    B = BIN.setdefault(m.name, dict(m=m, P=[], F=[], U=[], n=0))
    if tri: P, F, U = tri, [tuple(range(len(tri)))], [(0, 0)] * len(tri)
    else:
        U0, V0 = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); P = np.stack([np.broadcast_to(np.asarray(q, 'f8'), U0.shape) for q in fn(U0, V0)], -1).reshape(-1, 3).tolist(); q = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]; F = q; U = [(k % (nu + 1) / nu, k // (nu + 1) / nv) for f in q for k in f]
    B['P'] += P; B['F'] += [tuple(i + B['n'] for i in f) for f in F]; B['U'] += U; B['n'] += len(P)
def flush():
    for k, B in BIN.items(): o = mesh('heap_' + k, B['P'], B['F'], B['m'], 180, B['U']); LOW[o.name] = 'none'
    BIN.clear()
TRIL = ((0.5, 0.0), (0.0, 0.52), (0.30, 0.60), (0.5, 1.0), (0.70, 0.60), (1.0, 0.52))      # (the four triangles' corners in a square: bottom, left tip, left notch, top, right notch, right tip)
def cellat(k): c, r = PLACES[k]; return -0.5 + c * CELL, -0.5 + r * CELL
def spray(k, mats, kind, L, W, seed, n=34, stem='#4b4a2a', berry=None, behind=(0,)):
    """leaves up a twig and out along two side shoots, to fill the three-pointed shape the game's triangles cut out of the square"""
    g = random.Random(seed); X, Y = cellat(k); at = lambda p: (X + p[0] * CELL, Y + p[1] * CELL); B = (0.5, 0.03); sm = mat('stem' + stem, stem, 0.2)
    # (behind: a mass of leaves, darker)
    for i in range(n):
        p = (g.uniform(0.08, 0.92), g.uniform(0.02, 0.92)); 
        if abs(p[0] - 0.5) > 0.5 * (1 - max(0, p[1] - 0.5) * 1.6): continue
        leaf(at(p), 90 + (p[0] - 0.5) * -110 + g.uniform(-40, 40), L * g.uniform(0.7, 0.95), W * g.uniform(0.8, 1), 0.004 + g.random() * 0.004 + (0.004 * i / n), mats[g.choice(behind)], kind, rnd=g)
    for tip, ln in (((0.02, 0.53), 1), ((0.98, 0.53), 1), ((0.5, 1.0), 1.15)):
        a = math.degrees(math.atan2(tip[1] - B[1], tip[0] - B[0])); d = math.dist(tip, B) * CELL; q0 = at(B); c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); st = d - L * 0.9; m = max(3, int(st / (L * 0.30))); tube('tw', [(*q0, 0.010), (q0[0] + c * st, q0[1] + s * st, 0.016)], [0.0022, 0.0012], sm, 6, lo=3)
        for i in range(m):
            t = (i + 0.6) / m; p = (q0[0] + c * st * t, q0[1] + s * st * t)
            for sd in (-1, 1): leaf(p, a + sd * g.uniform(38, 62) * (1.05 - 0.35 * t), L * g.uniform(0.80, 1.0), W * g.uniform(0.88, 1.05), 0.012 + t * 0.012 + g.random() * 0.003, g.choice(mats[1:]), kind, rnd=g)
        leaf((q0[0] + c * st, q0[1] + s * st), a + g.uniform(-5, 5), L * 0.98, W * 1.08, 0.027, mats[-1], kind, rnd=g)
    if berry:
        for bx, by in berry:
            for i in range(7): p = at((bx + g.uniform(-0.055, 0.055), by + g.uniform(-0.05, 0.05))); ball('by', 0.0088, mat('berry', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#a80f12'), (0.7, '#d8231c')]), gloss=0.85)), (*p, 0.036 + g.random() * 0.006), sub=3)
def carpet(k, mats, kind, L, W, seed, n, tilt=0.5):
    """a square of leaves from edge to edge, seen from outside a clipped bush"""
    g = random.Random(seed); X, Y = cellat(k)
    for i in range(n): z = 0.004 + 0.022 * (i / n); leaf((X + g.uniform(-0.02, 1.0) * CELL, Y + g.uniform(-0.02, 1.0) * CELL), g.uniform(0, 360), L * g.uniform(0.75, 1.1), W * g.uniform(0.85, 1.1), z, mats[min(len(mats) - 1, int(i / n * len(mats) + g.uniform(-0.4, 0.4) if i else 0)) if i / n < 0.9 else -1], kind, rnd=g)


@thing('op-leaves', set='skip', tex=768, tris=2, cage=0.09, ao=0.85, view=(0, 89), origin=(0, 0, 0))
def op_leaves():
    # (the light model: one flat square, so the picture's exactly the sheet)
    bk = mat('back', make=lambda n: dict(col=n.ramp(n.noise(0.012, 4), [(0.35, '#101a0a'), (0.7, '#223414')]), gloss=0.05)); q = lambda nm: mesh(nm, [(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [(0, 1, 2, 3)], bk, 180); light(q('ground'), q('ground_lo'))
    lm = leafmat; oval = [lm('l0', '#1c3813', '#27491a', '#305620', '#4a6b30', 0.35), lm('l1', '#2c5a1c', '#3a6d25', '#4b8030', '#86a65c'), lm('l2', '#376a22', '#48802d', '#5d9439', '#97b469'), lm('l3', '#4b8230', '#62993c', '#7cac4c', '#a9c47a')]
    spray('laurel1', oval, 'oval', 0.088, 0.040, 3); spray('laurel2', oval[:3] + [oval[2]], 'oval', 0.082, 0.036, 7)
    hol = [lm('h0', '#122a12', '#1b3818', '#23441d', '#33512a', 0.5), lm('h1', '#1c4320', '#285427', '#33632d', '#5d8050', 0.7, ribw=0.035, veins=0.2), lm('h2', '#24502a', '#316230', '#3e7237', '#6b8f5a', 0.7, ribw=0.035, veins=0.2)]
    spray('holly1', hol, 'holly', 0.080, 0.046, 11, berry=((0.42, 0.44), (0.60, 0.36))); spray('holly2', hol, 'holly', 0.076, 0.044, 12, berry=((0.5, 0.52),))
    olv = [lm('o0', '#34422c', '#42523a', '#4e5f44', '#5d6d50', 0.2), lm('o1', '#5a6c48', '#6b7e56', '#7f9168', '#9cab84', 0.3, ribw=0.10, veins=0), lm('o2', '#718462', '#879a76', '#9fb08e', '#b4c2a2', 0.3, ribw=0.10, veins=0), lm('o3', '#667a4a', '#7c9058', '#93a56c', '#a9b98a', 0.3, ribw=0.10, veins=0)]
    spray('olive1', olv, 'lance', 0.070, 0.0165, 21, n=70, stem='#6b6250'); spray('olive2', olv, 'lance', 0.064, 0.0150, 22, n=70, stem='#6b6250')
    eu = [lm('e0', '#23421a', '#2e5320', '#3a6127', '#4a6b30', 0.3), lm('e1', '#33662a', '#427a30', '#50893a', '#7aa04e', 0.4, ('#e5d36a', 0.17), veins=0.1), lm('e2', '#3b7030', '#4a8437', '#5a9442', '#86ac58', 0.4, ('#eee08a', 0.22), veins=0.1), lm('e3', '#44802f', '#58933c', '#6fa64c', '#a9c06a', 0.4, ('#f0e6a0', 0.27), veins=0.1)]
    spray('euon1', eu, 'oval', 0.056, 0.030, 31, n=150, behind=(0, 0, 1)); spray('euon2', eu, 'oval', 0.052, 0.029, 32, n=150, behind=(0, 0, 1))
    bx = [lm('b0', '#17300f', '#213e15', '#2a4a1a', '#3c5a28', 0.3, fade=1), lm('b1', '#28501b', '#336022', '#3e6e2a', '#5a8440', 0.45, fade=1), lm('b2', '#34642280'[:7], '#427529', '#528634', '#74994f', 0.45, fade=1), lm('b3', '#4a802c', '#5f9438', '#76a648', '#90b262', 0.45, fade=1)]
    carpet('box', bx, 'round', 0.021, 0.0125, 41, 1500)
    dk = [lm('d0', '#0e1a09', '#14240d', '#1a2d11', '#22361a', 0.1, fade=1), lm('d1', '#162a10', '#1f3815', '#28451b', '#34502a', 0.2, fade=1)]; carpet('dark', dk + [dk[1]], 'oval', 0.060, 0.030, 42, 230)
    bt = [lm('t0', '#1d3a14', '#28491a', '#315620', '#42602c', 0.3), lm('t1', '#37672480'[:7], '#46792c', '#568a36', '#7b9f56', 0.45), lm('t2', '#4f8630', '#65993c', '#7dab4c', '#97b868', 0.45)]; spray('boxtip', bt, 'round', 0.031, 0.019, 43, n=620, behind=(0, 1, 1, 1, 2))
    # bark: the left half brown and ridged, the right half grey and smooth, ringed and spotted
    X, Y = cellat('bark'); br = mat('barkb', make=lambda n: (lambda r, f: dict(col=n.mix(n.ramp(n.add(n.mul(r, 0.7), n.mul(f, 0.3)), [(0.3, '#2b2018'), (0.5, '#54412f'), (0.72, '#80684c')]), '#6d7348', n.map(n.noise(0.05, 4), 0.58, 0.72, 0, 0.5)), gloss=0.05, bump=n.bump(r, 0.006)))(n.noise(0.012, 5, 0.6, at=n.scale(n.obj(), (1, 0.16, 1)), distort=0.6), n.noise(0.004, 3)))
    gr = mat('barkg', make=lambda n: (lambda b, f, s: dict(col=n.mix(n.ramp(n.add(n.mul(b, 0.6), n.mul(f, 0.4)), [(0.3, '#6c675b'), (0.5, '#8e8879'), (0.7, '#aaa493')]), '#4f4a3f', n.map(s, 0.6, 0.72, 0, 0.7)), gloss=0.08, bump=n.bump(f, 0.0015)))(n.noise(0.05, 4), n.noise(0.006, 4), n.noise(0.010, 3, at=n.scale(n.obj(), (0.25, 1, 1)))))
    for i, m in enumerate((br, gr)): mesh('bk%d' % i, [(X + i * 0.125, Y, 0.03), (X + i * 0.125 + 0.125, Y, 0.03), (X + i * 0.125 + 0.125, Y + CELL, 0.03), (X + i * 0.125, Y + CELL, 0.03)], [(0, 1, 2, 3)], m, 180)
    # grass: four blades' worth of strip (green, two going over, straw), then a feathery plume
    X, Y = cellat('grass')
    for i, (a, b, c) in enumerate((('#41691f', '#5f8a2e', '#86a848'), ('#5d7a2a', '#86974a', '#b3aa66'), ('#8a7c42', '#b09a5c', '#cdb77c'), ('#a38a55', '#c8b07a', '#e0cc9c'))):
        m = mat('gb%d' % i, make=lambda n, a=a, b=b, c=c: (lambda u, v, z, f: dict(col=n.mix(n.ramp(n.add(n.mul(v, 0.7), n.mul(f, 0.3)), [(0.1, a), (0.5, b), (0.95, c)]), '#e6e0b8', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.03, 0.09, 0.45, 0)), gloss=0.25, bump=n.bump(n.wave(0.2, 'X', at=n.uv()), 0.001)))(*n.xyz(n.uv()), n.noise(0.004, 3, at=n.scale(n.obj(), (1, 0.05, 1))))); x0 = X + i * 0.034
        mesh('gb%d' % i, [(x0, Y, 0.03), (x0 + 0.034, Y, 0.03), (x0 + 0.034, Y + CELL, 0.03), (x0, Y + CELL, 0.03)], [(0, 1, 2, 3)], m, 180, [(0, 0), (1, 0), (1, 1), (0, 1)])
    pc = X + 0.193; g = random.Random(5); pb = mat('plumeb', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#a98f63'), (0.7, '#cbb588')]), gloss=0.05)); mesh('plb', [(X + 0.136, Y, 0.02), (X + 0.25, Y, 0.02), (X + 0.25, Y + CELL, 0.02), (X + 0.136, Y + CELL, 0.02)], [(0, 1, 2, 3)], pb, 180); hm = [mat('hair%d' % i, c, 0.12) for i, c in enumerate(('#b99c6c', '#d8c295', '#ecdcb6'))]
    for i in range(620):
        t = g.random() ** 0.8; y0 = Y + 0.004 + t * 0.215; sd = g.choice((-1, 1)); L = 0.055 * (0.55 + 0.6 * math.sin(min(1, t * 1.1) * math.pi) ** 0.6); a = math.radians(90 - sd * g.uniform(8, 42)); p = (pc + g.uniform(-0.006, 0.006), y0, 0.022 + g.random() * 0.012); e = (p[0] + math.cos(a) * L, p[1] + math.sin(a) * L, p[2] + 0.004); heapup(None, 0, 0, hm[min(2, int(g.random() * 3))], [(p[0] - 0.0013, p[1], p[2]), (p[0] + 0.0013, p[1], p[2]), e])
    # sword leaves (a cordyline's): green, grey-green, and an old brown one
    X, Y = cellat('sword')
    for i, (a, b, c, w) in enumerate((('#2f5a26', '#47793a', '#6b9a52', 0.085), ('#4a6a3c', '#688a55', '#8ea878', 0.085), ('#6d5636', '#93784e', '#b89c6e', 0.080))):
        m = mat('sw%d' % i, make=lambda n, a=a, b=b, c=c: (lambda u, v, z, f: dict(col=n.mix(n.mix(n.ramp(n.add(n.mul(v, 0.55), n.mul(f, 0.45)), [(0.12, a), (0.5, b), (0.9, c)]), '#1a2412', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.40, 0.5, 0, 0.5)), '#c2c98e', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.015, 0.06, 0.55, 0)), gloss=0.35, bump=n.bump(n.wave(0.10, 'X', at=n.uv()), 0.0015)))(*n.xyz(n.uv()), n.noise(0.006, 3, at=n.scale(n.obj(), (1, 0.04, 1))))); x0 = X + sum((0.085, 0.085, 0.080)[:i])
        mesh('sw%d' % i, [(x0, Y, 0.03), (x0 + w, Y, 0.03), (x0 + w, Y + CELL, 0.03), (x0, Y + CELL, 0.03)], [(0, 1, 2, 3)], m, 180, [(0, 0), (1, 0), (1, 1), (0, 1)])
    # flowers from above, 4 x 4 little squares: pansies in four colours, cyclamen, white heather, primroses, and leaves between
    X, Y = cellat('flowers'); fg = mat('flg', make=lambda n: dict(col=n.ramp(n.noise(0.008, 4), [(0.35, '#1d3a16'), (0.7, '#3f6a2a')]), gloss=0.1)); mesh('flb', [(X, Y, 0.004), (X + CELL, Y, 0.004), (X + CELL, Y + CELL, 0.004), (X, Y + CELL, 0.004)], [(0, 1, 2, 3)], fg, 180); fl = lm('fl', '#2f5f22', '#43782e', '#5a8f3c', '#86a85c', 0.4, fade=1); g = random.Random(8); s4 = CELL / 4
    def petal(cx, cy, a, L, W, z, m): c, s = math.cos(a), math.sin(a); fn = lambda U, V: (cx + c * V * L - s * (U - 0.5) * W * np.sin(np.clip(V * 0.80 + 0.12, 0, 1) * math.pi) ** 0.5, cy + s * V * L + c * (U - 0.5) * W * np.sin(np.clip(V * 0.80 + 0.12, 0, 1) * math.pi) ** 0.5, z + V * L * 0.12 + np.abs(U - 0.5) * L * 0.10); heapup(fn, 8, 9, m)
    def pet(nm, a, b, blotch=None):
        def make(n):
            u, v, _ = n.xyz(n.uv()); q = n.mix(n.ramp(n.add(n.mul(v, 0.8), n.mul(n.noise(0.004, 3), 0.2)), [(0.15, a), (0.8, b)]), a, n.mul(n.map(n.math('SINE', n.mul(u, TAU * 5)), 0.4, 1.0), n.map(v, 0.3, 0.9, 0.35, 0)))
            if blotch: q = n.mix(q, blotch, n.map(n.add(v, n.mul(n.math('SUBTRACT', n.noise(0.004, 2), 0.5), 0.3)), 0.42, 0.56, 1, 0))
            return dict(col=q, gloss=0.15)
        return mat(nm, make=make)
    P4 = [(pet('pp', '#3c1a78', '#6a3fb0', '#160a2c'), pet('pp2', '#5a2f9c', '#8f66cc')), (pet('py', '#e8b400', '#ffd93a', '#3a1408'), pet('py2', '#f0c020', '#ffe468')), (pet('pw', '#e6e2ee', '#ffffff', '#3b1f70'), pet('pw2', '#ece9f2', '#ffffff')), (pet('pr', '#7a0f1c', '#b3202c', '#1c0508'), pet('pr2', '#9c1826', '#c83440'))]; eye = mat('eye', '#f2c21c', 0.3)
    for r in range(4):
        for c in range(4):
            cx, cy = X + (c + 0.5) * s4, Y + (r + 0.5) * s4
            if r < 2:      # (a pansy: two petals behind, two at the sides, a broad one below)
                lo, hi = P4[c]; tw = g.uniform(-0.3, 0.3)
                for i in range(5): leaf((cx, cy), g.uniform(0, 360), 0.034, 0.018, 0.005 + i * 0.0006, fl, 'round', rnd=g)
                for a, L, W, z, m in ((62, 0.028, 0.030, 0.012, hi), (118, 0.028, 0.030, 0.013, hi), (14, 0.026, 0.028, 0.016, lo), (166, 0.026, 0.028, 0.017, lo), (270, 0.028, 0.038, 0.020, lo)): petal(cx, cy, math.radians(a) + tw, L, W, z, m)
                ball('ey', 0.0030, eye, (cx, cy - 0.001, 0.025), sub=2)
            elif r == 2:      # (cyclamen: a clump of swept-back petals; primroses)
                if c < 2:
                    m = pet('cy%d' % c, *(('#b0104e', '#e0427e') if c == 0 else ('#e8a0b8', '#fbe4ec')))
                    for i in range(5): petal(cx + g.uniform(-.004, .004), cy - 0.018 + g.uniform(-.004, .004), math.radians(90 + (i - 2) * 24 + g.uniform(-6, 6)), 0.046, 0.017, 0.012 + 0.003 * (2 - abs(i - 2)), m)
                    for i in range(4): leaf((cx, cy - 0.02), 200 + i * 45 + g.uniform(-15, 15), 0.024, 0.022, 0.008, fl, 'round', rnd=g)
                else:
                    m = pet('pm%d' % c, *(('#f2de6a', '#fff3a8') if c == 2 else ('#d8432a', '#f0705a')))
                    for i in range(6): leaf((cx, cy), i * 60 + g.uniform(-12, 12), 0.036, 0.015, 0.005, fl, 'oval', rnd=g)
                    for i in range(5): petal(cx, cy, i / 5 * TAU + 0.3, 0.024, 0.026, 0.012 + i * 0.0005, m)
                    ball('ey', 0.0036, mat('eye2', '#d8a410', 0.3), (cx, cy, 0.018), (1, 1, 0.5), sub=2)
            else:      # (heather: spikes of little bells, white, and pink; a leafy square; soil)
                if c < 2:
                    m = [mat('hb%d%d' % (c, i), q, 0.15) for i, q in enumerate((('#d8d6cc', '#f6f5ee') if c == 0 else ('#b0508a', '#d88ab4')))]
                    for j in range(5):
                        x0 = cx + (j - 2) * 0.011 + g.uniform(-.003, .003); an = math.radians(90 - (j - 2) * 7)
                        for i in range(26): t = i / 26; ball('hb', 0.0028 * (1.1 - 0.5 * t), g.choice(m), (x0 + math.cos(an) * t * 0.05 + g.uniform(-.003, .003), cy - 0.028 + t * 0.054, 0.012 + g.random() * 0.006), sub=1)
                elif c == 2:
                    for i in range(46): leaf((cx + g.uniform(-.03, .03), cy + g.uniform(-.03, .03)), g.uniform(0, 360), 0.022, 0.012, 0.006 + i * 0.0003, fl, 'round', rnd=g)
                else: mesh('soil', [(cx - s4 / 2, cy - s4 / 2, 0.015), (cx + s4 / 2, cy - s4 / 2, 0.015), (cx + s4 / 2, cy + s4 / 2, 0.015), (cx - s4 / 2, cy + s4 / 2, 0.015)], [(0, 1, 2, 3)], mat('soil', make=lambda n: (lambda f, q: dict(col=n.ramp(n.add(n.mul(f, 0.6), n.mul(q, 0.4)), [(0.3, '#17100b'), (0.6, '#3a2a1d'), (0.8, '#5d4733')]), gloss=0.04, bump=n.bump(f, 0.006)))(n.noise(0.006, 4), n.noise(0.02, 3))), 180)
    # ivy: a trail growing up the square
    X, Y = cellat('ivy'); iv = [lm('i0', '#1c3a1a', '#284a22', '#32572a', '#7a9468', 0.4, fade=1), lm('i1', '#2a5426', '#38682e', '#487a38', '#9ab488', 0.45, ribw=0.04, fade=1), lm('i2', '#37662e', '#4a7c38', '#5e8f46', '#b0c49a', 0.45, ribw=0.04, fade=1)]; g = random.Random(17)
    for i in range(90): leaf((X + g.uniform(0.05, 0.95) * CELL, Y + g.uniform(-0.05, 0.95) * CELL), g.uniform(0, 360), 0.040, 0.034, 0.004 + i * 0.00005, iv[0], 'ivy', rnd=g)
    for i in range(46): t = i / 46; leaf((X + (0.5 + g.uniform(-0.38, 0.38) * (1.05 - t * 0.6)) * CELL, Y + t * 0.86 * CELL), 90 + g.uniform(-75, 75), 0.044, 0.038, 0.014 + t * 0.012, g.choice(iv[1:]), 'ivy', rnd=g)
    flush(); lows = {q.name for q in LOW.values() if not isinstance(q, str)}; onto(*[o for o in list(bpy.context.scene.collection.objects) if o.type == 'MESH' and o.name not in lows and o.name != 'ground'])      # (all of it baked on to the one flat square)


# ------------------------------------------------------------------ PUTTING PLANTS TOGETHER FROM THE SHEET
SHEET = 'op-leaves'
def _fit():
    """where a spot on the sheet (metres, -0.5 .. 0.5) is in its picture"""
    D = np.load(os.path.join(WORK, 'out', SHEET + '.npz'))['v']; A = np.c_[D[:, 0], -D[:, 2], np.ones(len(D))]; return np.linalg.lstsq(A, D[:, 6:8], rcond=None)[0]
class Plant:
    """triangles that wear the sheet: built up a bit at a time, all in the thing's own metres (z up, front -y)"""
    def __init__(s, seed=1): s.P, s.N, s.U, s.I = [], [], [], []; s.n = 0; s.g = np.random.default_rng(seed); s.fit = _fit()
    def uv(s, k, q): X, Y = cellat(k); q = np.clip(np.asarray(q, 'f8'), 0.006, 0.994) if k != 'raw' else q; return np.c_[X + q[:, 0] * CELL, Y + q[:, 1] * CELL, np.ones(len(q))] @ s.fit
    def add(s, P, N, k, q, F): P, N = np.asarray(P, 'f8'), np.asarray(N, 'f8'); N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); s.P.append(P); s.N.append(N); s.U.append(s.uv(k, q)); s.I.append(np.asarray(F) + s.n); s.n += len(P)
    def tris(s): return sum(len(f) for f in s.I)
    def spray(s, k, at, d, n, L, W=None, out=None, droop=0.16, fold=0.14, flip=False):
        """a three-pointed spray of leaves from `at` along d, its face towards n; out: which way it's lit from (how the whole bush curves there)"""
        d, n = np.asarray(d, 'f8'), np.asarray(n, 'f8'); d = d / np.linalg.norm(d); n = n - d * (n @ d); n = n / max(1e-9, np.linalg.norm(n)); r = np.cross(d, n); W = W or L * 0.95; q = np.array(TRIL); P = np.array([at + d * (v * L) + r * ((u - 0.5) * W) - n * (droop * L * v * v + fold * W * (abs(u - 0.5) * 2) ** 2) for u, v in q])
        N = np.tile(n * 0.55 + (np.asarray(out) if out is not None else n) * 0.85, (6, 1)) + r * ((q[:, :1] - 0.5) * 0.5) + d * (q[:, 1:] - 0.4) * 0.35; q = q.copy()
        if flip: q[:, 0] = 1 - q[:, 0]
        s.add(P, N, k, q, [(0, 5, 4), (0, 4, 2), (4, 3, 2), (0, 2, 1)])
    def lump(s, V, F, k, size=0.35, N=None, under=None, soft=0.0):
        """a body covered in leaves: each face shows a random bit of square k (`under`: the ones that face down show that instead). size: how many metres a square covers. soft: its shine and shade as if it were rounder"""
        V = np.asarray(V, 'f8'); K = np.zeros_like(V)
        for f in F: q = np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]); K[list(f)] += q
        K = K if N is None else np.asarray(N, 'f8')
        for f in F:
            A = V[list(f)]; x = A[1] - A[0]; lx = np.linalg.norm(x); x = x / max(lx, 1e-9); c = A[2] - A[0]; t = c @ x; h = np.linalg.norm(c - x * t); Q = np.array([(0, 0), (lx, 0), (t, h)]) / size; a = s.g.uniform(0, TAU); R = np.array([(math.cos(a), -math.sin(a)), (math.sin(a), math.cos(a))]); Q = Q @ R.T; Q -= Q.min(0); m = Q.max(); Q = Q / max(1, m / 0.98); m = Q.max(0); Q = Q + s.g.uniform(0, 1, 2) * (0.99 - m) + 0.005
            fn = np.cross(A[1] - A[0], A[2] - A[0]); s.add(A, K[list(f)], under if under and fn[2] < -0.25 * np.linalg.norm(fn) else k, Q, [(0, 1, 2)])
    def tube(s, P, R, k='bark', side=5, u=(0.0, 0.48), grow=0.5):
        """a trunk or a branch through P, R thick; u: which strip of the bark square"""
        P = [np.asarray(p, 'f8') for p in P]; n = len(P); V, N, Q = [], [], []; h = 0; ref = np.array((1.0, 0.13, 0.0))
        for i, p in enumerate(P):
            d = P[min(n - 1, i + 1)] - P[max(0, i - 1)]; d = d / np.linalg.norm(d); a = ref - d * (ref @ d); a = a / np.linalg.norm(a); b = np.cross(d, a); h += 0 if i == 0 else np.linalg.norm(p - P[i - 1]) / grow
            for j in range(side + 1): t = j / side * TAU; w = a * math.cos(t) + b * math.sin(t); V.append(p + w * R[i]); N.append(w); m = h % 2; Q.append((u[0] + (u[1] - u[0]) * j / side, (m if m <= 1 else 2 - m) if False else (0.02 if i % 2 == 0 else 0.98)))
        s.add(V, N, k, Q, [f for i in range(n - 1) for j in range(side) for a, b in ((i * (side + 1) + j, (i + 1) * (side + 1) + j),) for f in ((a, a + 1, b + 1), (a, b + 1, b))])
    def strap(s, k, at, d, n, L, w, u=(0, 0.33), seg=3, bend=0.5, taper=(1, 1.1, 0.8, 0), out=None, tip=1.0, sag=(0, 0, -1), fold=0.0):
        """a blade, a sword leaf: from `at` along d, bending down as it goes"""
        d, n = np.asarray(d, 'f8'), np.asarray(n, 'f8'); d = d / np.linalg.norm(d); n = n - d * (n @ d); n = n / np.linalg.norm(n); r = np.cross(d, n); p = np.array(at, 'f8'); V, N, Q, F = [], [], [], []; sg = np.asarray(sag, 'f8')
        for i in range(seg + 1):
            t = i / seg; ww = w * float(np.interp(t, np.linspace(0, 1, len(taper)), taper)); nn = np.cross(r, d) * -1; nn = nn if nn @ n > 0 else -nn; lit = nn * 0.5 + (np.asarray(out) if out is not None else nn)
            if i == seg and taper[-1] == 0: V.append(p.copy()); N.append(lit); Q.append(((u[0] + u[1]) / 2, tip))
            else: V += [p - r * ww / 2, p + r * ww / 2]; N += [lit - r * 0.4, lit + r * 0.4]; Q += [(u[0], t * tip), (u[1], t * tip)]
            if i: a = (i - 1) * 2; F += [(a, a + 1, 2 * i)] if i == seg and taper[-1] == 0 else [(a, a + 1, a + 3), (a, a + 3, a + 2)]
            p = p + d * L / seg; d = d + sg * bend * (i + 1) / seg; d = d / np.linalg.norm(d)
        s.add(V, N, k, Q, F)
    def tile(s, k, c, ux, uy, q0, q1, out=None):
        """a flat square bit of the sheet (q0..q1 of its square), its middle at c, ux and uy its half sides"""
        c, ux, uy = (np.asarray(a, 'f8') for a in (c, ux, uy)); n = np.cross(ux, uy); n = n / np.linalg.norm(n); s.add([c - ux - uy, c + ux - uy, c + ux + uy, c - ux + uy], np.tile(n if out is None else np.asarray(out, 'f8'), (4, 1)), k, [(q0[0], q0[1]), (q1[0], q0[1]), (q1[0], q1[1]), (q0[0], q1[1])], [(0, 1, 2), (0, 2, 3)])
    def done(s): P = np.concatenate(s.P); P[:, 2] = np.maximum(P[:, 2], 0.0); return P, np.concatenate(s.N), np.concatenate(s.U), np.concatenate(s.I)
def ico(sub, c, r, wob=0.0, size=0.3, seed=1, floor=None):
    """a lumpy ball: r = its three half sizes"""
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1); V = np.array([v.co[:] for v in b.verts]); F = [[v.index for v in f.verts] for f in b.faces]; b.free(); V = V * (1 + noise(V * np.asarray(r) + seed * 3.1, size, seed, 2)[:, None] * wob) * np.asarray(r) + np.asarray(c)
    if floor is not None: V[:, 2] = np.maximum(V[:, 2], floor)
    return V, F
def spots(n, g, lo=-0.3, hi=1.0):
    """n directions spread evenly over a ball, from lo to hi of its height"""
    return [(lambda z, a: np.array((math.cos(a) * math.sqrt(max(0, 1 - z * z)), math.sin(a) * math.sqrt(max(0, 1 - z * z)), z)))(lo + (hi - lo) * (i + 0.5) / n + g.uniform(-0.03, 0.03), i * 2.39996 + g.uniform(-0.25, 0.25)) for i in range(n)]
def crown(pl, balls, keys, L, n, seed, lift=0.55, lo=-0.55, inn=0.80, mid=None, spread=0.25):
    """sprays all over a lot of lumps run together: balls = [(middle, half sizes)]. The ones that'd be inside another lump aren't put in"""
    g = np.random.default_rng(seed); mid = np.asarray(mid) if mid is not None else np.mean([b[0] for b in balls], 0); A = [(lambda r: r[0] * r[1] + r[2] * (r[0] + r[1]) / 2)(b[1]) for b in balls]; L2 = []
    def fill(over):
        out = []
        for (c, r), a in zip(balls, A):
            c, r = np.asarray(c, 'f8'), np.asarray(r, 'f8')
            for d in spots(max(4, int(round(n * over * a / sum(A)))), g, lo):
                p = c + d * r
                if any(np.linalg.norm((p - np.asarray(c2)) / np.asarray(r2)) < 0.93 for c2, r2 in balls if c2 is not c and not np.allclose(c2, c)): continue
                out.append((c, r, d))
        return out
    over = 1.0
    for _ in range(12):
        L2 = fill(over)
        if len(L2) >= n: break
        over *= max(1.04, n / max(1, len(L2)))
    g.shuffle(L2) if len(L2) > n else None
    for c, r, d in L2[:n]:
        nn = d / r; nn = nn / np.linalg.norm(nn); t = np.array((0, 0, 1.0)) - nn * nn[2]; t = t / max(1e-6, np.linalg.norm(t)) if np.linalg.norm(t) > 0.15 else np.array((math.cos(g.uniform(0, TAU)), math.sin(g.uniform(0, TAU)), 0)); sd = np.cross(nn, t); a = g.normal(0, 0.55); t = t * math.cos(a) + sd * math.sin(a); l = L * g.uniform(0.8, 1.2)
        dd = nn * lift * g.uniform(0.7, 1.5) + t; dd = dd / np.linalg.norm(dd); face = nn + np.array((0, 0, 0.25)); out = c + d * r - mid; out = out / np.linalg.norm(out) * 0.6 + nn * 0.5 + (0, 0, 0.12)
        low = np.clip((0.12 - (c + d * r)[2] / max(b[0][2] + b[1][2] for b in balls)) / 0.12, 0, 1); dd = dd * (1 - low) + (nn * (1, 1, 0) + (0, 0, 0.35)) * low; dd /= np.linalg.norm(dd)      # (the lowest ones reach out over the ground)
        pl.spray(keys[int(g.integers(len(keys)))], c + d * r * inn - t * l * (0.35 - spread * 0.3), dd, face, l, l * g.uniform(0.85, 1.1), out, flip=g.random() < 0.5)

def write_npz(id, T, pl, extra=None):
    """the game's file for a plant: its shape, and whose picture it wears. (Its own picture's a dot: for a pack.py that doesn't know about 'pic')"""
    from PIL import Image
    P, K, U, I = pl.done(); W = np.c_[P[:, 0], P[:, 2], -P[:, 1], K[:, 0], K[:, 2], -K[:, 1], U]; Q = np.round(W * ([20000] * 3 + [60] * 3 + [4000] * 2)).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); ordr = np.argsort(first); rk = np.empty_like(ordr); rk[ordr] = np.arange(len(ordr)); V, J = W[first[ordr]].astype('f4'), rk[inv.ravel()][I].astype('u4').ravel()
    out = os.path.join(WORK, 'out', id); SHEET = getattr(pl, 'pic', globals()['SHEET'])
    if extra is None:
        lo, hi = V[:, :3].min(0), V[:, :3].max(0); meta = dict(id=id, set=T['set'], tex=64, pic=SHEET, size=[round(float(x), 5) for x in hi - lo], tris=len(J) // 3, glass=0); np.savez_compressed(out + '.npz', meta=json.dumps(meta), v=V, i=J)
        for s in 'cn': Image.open(os.path.join(WORK, 'out', f'{SHEET}_{s}.png')).resize((64, 64)).save(f'{out}_{s}.png')
    else:
        D = dict(np.load(out + '.npz')); meta = json.loads(str(D['meta'])); A = np.concatenate([D['v'][:, :3], V[:, :3]]); lo, hi = A.min(0), A.max(0); meta.update(pic2=SHEET, size=[round(float(x), 5) for x in hi - lo], tris=(len(D['i']) + len(J)) // 3); D.update(meta=json.dumps(meta), v2=V, i2=J); np.savez_compressed(out + '.npz', **D)
    return meta, V, J
def look(id, T):
    """a picture of it from what's in its file"""
    from PIL import Image
    bpy.ops.wm.read_factory_settings(use_empty=True); s = _scene(); D = np.load(os.path.join(WORK, 'out', id + '.npz')); meta = json.loads(str(D['meta'])); pic = lambda i, c: np.asarray(Image.open(os.path.join(WORK, 'out', f'{i}_{c}.png')).convert('RGB').resize((768, 768)), 'f4') / 255; one = 'pic2' not in meta; a = meta.get('pic') or id
    enc, nn = pic(a, 'c'), pic(a, 'n'); V, J = D['v'], D['i'].astype(int); U = V[:, 6:8].copy()
    if not one: enc, nn = (np.concatenate([p, pic(meta['pic2'], c)], 1) for p, c in ((enc, 'c'), (nn, 'n'))); U[:, 0] /= 2; U2 = D['v2'][:, 6:8].copy(); U2[:, 0] = U2[:, 0] / 2 + 0.5; J = np.r_[J, D['i2'].astype(int) + len(V)]; V = np.concatenate([V, D['v2']]); U = np.concatenate([U, U2])
    F = J.reshape(-1, 3); me = bpy.data.meshes.new('g'); me.from_pydata([(p[0], -p[2], p[1]) for p in V[:, :3].tolist()], [], F.tolist()); me.update(); l = me.uv_layers.new(name='bake'); l.data.foreach_set('uv', np.c_[U[J, 0], 1 - U[J, 1]].astype('f').ravel()); me.normals_split_custom_set([(k[0], -k[2], k[1]) for k in (V[J, 3:6] / np.maximum(1e-9, np.linalg.norm(V[J, 3:6], axis=1, keepdims=True))).tolist()]); o = bpy.data.objects.new('L', me); s.collection.objects.link(o)
    size = np.array(meta['size'])[[0, 2, 1]]; base.view({**T, 'ref': T['ref'] + '_none'}, o, None, [], [], [], None, float(size.max()), size, enc, nn)
def together(ids, out='_op'):
    """the plants need no baking: `more_op.py asm id id` just puts them together (a second each, no turn to wait for) and draws them simply, near and from further off"""
    from PIL import Image
    rows = []
    for i in ids:
        T = THINGS[i]; bpy.ops.wm.read_factory_settings(use_empty=True); LOW.clear(); T['fn'](); pl = T.pop('plant', None)
        if T.get('leafy'): write_npz(i, T, pl)
        elif pl is not None and os.path.exists(os.path.join(WORK, 'out', i + '.npz')): write_npz(i, T, pl, True)
        m = json.loads(str(np.load(os.path.join(WORK, 'out', i + '.npz'))['meta'])); print(i, m['tris'], 'triangles', m['size'], flush=True); rows.append(np.concatenate([paintit(i, a, e, z) for a, e, z in ((25, 12, 1), (150, 8, 1), (250, 35, 1), (25, 4, 0.22))], 1))
    Image.fromarray(np.concatenate(rows, 0)).save(os.path.join(WORK, 'view', out + '.png'))
def peek(ids, hi=False, W=340):
    """`more_op.py peek id id`: the light shapes with their plain colours (guessed), no baking and no turn to wait for; `peek+`: the detailed ones"""
    from PIL import Image
    rows = []
    for i in ids:
        T = THINGS[i]; bpy.ops.wm.read_factory_settings(use_empty=True); LOW.clear(); random.seed(i); T['fn'](); pl = T.pop('plant', None); Q = []; lows = {q.name for q in LOW.values() if not isinstance(q, str)}; n = 0
        for o in list(bpy.context.scene.collection.objects):
            if o.type != 'MESH' or o.name in lows: continue
            lo = LOW.get(o.name); q = o if hi or lo in ('same', None) else None if lo == 'none' else lo
            if q is None: continue
            me = q.data; me.calc_loop_triangles(); m = np.array(q.matrix_world); P = np.array([v.co[:] for v in me.vertices]) @ m[:3, :3].T + m[:3, 3]; F = np.array([x.vertices[:] for x in me.loop_triangles]).reshape(-1, 3); mi = [x.material_index for x in me.loop_triangles]; n += len(F); C = []
            for s in me.materials: nd = s.node_tree.nodes.get('ALBEDO') if s else None; C.append(guess(nd.inputs[0]) if nd else (0.5, 0.5, 0.5))
            A, B, D = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; N = np.cross(B - A, D - A); N /= np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True)); V = np.zeros((len(F) * 3, 9)); V[:, :3] = P[F.ravel()]; V[:, 3:6] = np.repeat(N, 3, 0); V[:, 6:9] = np.repeat(np.array([C[min(k, len(C) - 1)] if C else (0.5, 0.5, 0.5) for k in mi]), 3, 0); Q.append(V)
        V = np.concatenate(Q or [np.zeros((0, 9))]); V = np.c_[V[:, [0, 2]], -V[:, 1], V[:, [3, 5]], -V[:, 4], V[:, 6:]]; L = [(V, np.arange(len(V)), None)]
        if pl is not None: P, K, U, I = pl.done(); L.append((np.c_[P[:, [0, 2]], -P[:, 1], K[:, [0, 2]], -K[:, 1], U], I.ravel(), np.asarray(Image.open(os.path.join(WORK, 'out', getattr(pl, 'pic', SHEET) + '_c.png')).convert('RGB'), 'f4') / 255)); n += len(I)
        A = np.concatenate([q[0][:, :3] for q in L]); lo, hi_ = A.min(0), A.max(0); mid = (lo + hi_) / 2
        for q in L: q[0][:, :3] -= (mid[0], mid[1], mid[2])
        print(i, n, 'triangles', (hi_ - lo).round(3)); rows.append(np.concatenate([draw3(L, hi_ - lo, a, e, W) for a, e in ((30, 15), (0, 4), (150, 25), (75, 8))], 1))
    Image.fromarray(np.concatenate(rows, 0)).save(os.path.join(WORK, 'view', '_op.png'))
def guess(s, k=0):
    """about what colour a socket is: the first plain colour that feeds it"""
    if not s.is_linked: v = s.default_value; return tuple(v)[:3] if hasattr(v, '__len__') else (v,) * 3
    n = s.links[0].from_node
    if n.type == 'VALTORGB': return tuple(np.mean([e.color[:3] for e in n.color_ramp.elements], 0))
    if n.type == 'MIX' and k < 12: return guess(n.inputs[6], k + 1)
    return (0.5, 0.5, 0.5)
def draw3(L, sz, az, el, W):
    im = np.tile(np.array((0.62, 0.70, 0.80)), (W, W, 1)); zb = np.full((W, W), 1e9); a, e = math.radians(az), math.radians(el); f = -np.array((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); r = np.cross(f, (0, 1, 0)); r /= np.linalg.norm(r); u = np.cross(r, f); k = W * 0.90 / max(np.abs(r) @ sz, np.abs(u) @ sz); sun = np.array((0.35, 0.72, 0.53)); sun /= np.linalg.norm(sun)
    for V, I, X in L:
        P = V[:, :3]; sx, sy, sd = W / 2 + P @ r * k, W / 2 - P @ u * k, P @ f; h = X.shape[0] if X is not None else 0
        for t in I.reshape(-1, 3).astype(int):
            x, y = sx[t], sy[t]; x0, x1, y0, y1 = max(0, int(x.min())), min(W - 1, int(x.max()) + 1), max(0, int(y.min())), min(W - 1, int(y.max()) + 1); ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
            if x1 < x0 or y1 < y0 or abs(ar) < 1e-6: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); b1 = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / ar; b2 = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / ar; b0 = 1 - b1 - b2; d = b0 * sd[t[0]] + b1 * sd[t[1]] + b2 * sd[t[2]]; ok = (b0 >= -0.001) & (b1 >= -0.001) & (b2 >= -0.001) & (d < zb[y0:y1 + 1, x0:x1 + 1])
            if not ok.any(): continue
            fn = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); back = fn @ f > 0; B = np.stack((b0[ok], b1[ok], b2[ok]), 1)
            if X is None: n = V[t[0], 3:6] * (-1 if back else 1); c = np.tile(V[t[0], 6:9], (len(B), 1)) if not back else np.tile((0.8, 0.1, 0.6), (len(B), 1)); n = np.tile(n, (len(B), 1))
            else: uv = B @ V[t, 6:8]; n = B @ V[t, 3:6]; n /= np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True)); n = n * (-1 if back else 1); c = X[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * h).astype(int), 0, h - 1)] ** 2.2
            q = im[y0:y1 + 1, x0:x1 + 1]; q[ok] = np.clip(c * (0.45 + 0.25 * n[:, 1] + 1.0 * np.maximum(0, n @ sun))[:, None], 0, 1) ** (1 / 2.2); zb[y0:y1 + 1, x0:x1 + 1][ok] = d[ok]
    return (np.clip(im, 0, 1) * 255).astype('u1')
def paintit(i, az, el, zoom, W=340):
    from PIL import Image
    D = np.load(os.path.join(WORK, 'out', i + '.npz')); m = json.loads(str(D['meta'])); tex = lambda q: np.asarray(Image.open(os.path.join(WORK, 'out', q + '_c.png')).convert('RGB'), 'f4') / 255; L = [(D['v'], D['i'], tex(m.get('pic') or i))] + ([(D['v2'], D['i2'], tex(m['pic2']))] if 'v2' in D else []); im = np.tile(np.array((0.62, 0.70, 0.80)), (W, W, 1)); zb = np.full((W, W), 1e9); a, e = math.radians(az), math.radians(el); f = -np.array((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); r = np.cross(f, (0, 1, 0)); r /= np.linalg.norm(r); u = np.cross(r, f); sz = np.array(m['size']); k = W * 0.86 / max(sz[1] + 0.2 * sz[0], math.hypot(sz[0], sz[2])) * zoom; sun = np.array((0.45, 0.72, 0.53)); sun /= np.linalg.norm(sun)
    for V, I, X in L:
        P = V[:, :3] - (0, sz[1] / 2, 0); sx, sy, sd = W / 2 + P @ r * k, W / 2 - P @ u * k, P @ f; N = V[:, 3:6]; h = X.shape[0]
        for t in I.reshape(-1, 3).astype(int):
            x, y = sx[t], sy[t]; x0, x1, y0, y1 = max(0, int(x.min())), min(W - 1, int(x.max()) + 1), max(0, int(y.min())), min(W - 1, int(y.max()) + 1); ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
            if x1 < x0 or y1 < y0 or abs(ar) < 1e-6: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); b1 = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / ar; b2 = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / ar; b0 = 1 - b1 - b2; d = b0 * sd[t[0]] + b1 * sd[t[1]] + b2 * sd[t[2]]; ok = (b0 >= 0) & (b1 >= 0) & (b2 >= 0) & (d < zb[y0:y1 + 1, x0:x1 + 1])
            if not ok.any(): continue
            B = np.stack((b0[ok], b1[ok], b2[ok]), 1); uv = B @ V[t, 6:8]; n = B @ N[t]; n /= np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True)); fn = np.cross(V[t[1], :3] - V[t[0], :3], V[t[2], :3] - V[t[0], :3]); n = n * (1 if fn @ f < 0 else -1); c = X[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * h).astype(int), 0, h - 1)] ** 2.2; l = 0.55 + 0.30 * n[:, 1] + 1.0 * np.maximum(0, n @ sun); q = im[y0:y1 + 1, x0:x1 + 1]; q[ok] = np.clip(c * l[:, None], 0, 1) ** (1 / 2.2); zb[y0:y1 + 1, x0:x1 + 1][ok] = d[ok]
    hit = zb < 1e8; print('   %-16s from %3d,%2d: covers %5.2f%%, colour' % (i, az, el, hit.mean() * 100), ((im[hit] ** 2.2).mean(0) ** (1 / 2.2) * 255).round().astype(int)); return (np.clip(im, 0, 1) * 255).astype('u1')
_finish = base.finish
def finish2(T, quick=False):
    t0 = time.time(); pl = T.pop('plant', None)
    if T.get('leafy'): meta, V, J = write_npz(T['id'], T, pl)
    else:
        _finish(T, quick)
        if quick or pl is None: return
        meta, V, J = write_npz(T['id'], T, pl, True)
    look(T['id'], T); print(f"{T['id']:16s} {meta['tris']} tris, leaves from the sheet, {meta['size'][0] * 100:.0f} x {meta['size'][2] * 100:.0f} x {meta['size'][1] * 100:.0f} cm high; {time.time() - t0:.0f} s", flush=True)
base.finish = finish2
def plant(id, pl): THINGS[id]['plant'] = pl


# ------------------------------------------------------------------ the park's plants
def skirt(p, keys, R, n, L, z=0.10):
    """sprays round its foot, lying out over the ground, so its dark middle never shows underneath"""
    for i in range(n): a = (i + 0.35 * math.sin(i * 5.1)) / n * TAU; c, s = math.cos(a), math.sin(a); l = L * (0.92 + 0.12 * math.sin(i * 2.7)); d = np.array((c, s, 0.10 + 0.12 * (i % 2))); p.spray(keys[i % len(keys)], np.array((c * R[0], s * R[1], z + 0.03 * (i % 3))), d, (-s * 0.12 + c * 0.25, c * 0.12 + s * 0.25, 1), l, l, (c * 0.7, s * 0.7, 0.7), droop=0.30)
@thing('op-shrub-1', set='sandybay', tex=64, leafy=True, view=(20, 14))
def shrub1():      # loose laurel, 90 cm
    p = Plant(3); g = p.g; B = [((0.02, 0.0, 0.44), (0.33, 0.31, 0.38)), ((-0.02, 0.02, 0.18), (0.38, 0.36, 0.26))]; p.lump(*ico(1, (0, 0, 0.36), (0.32, 0.31, 0.42), 0.25, 0.3, 4, 0.0), 'dark', 0.42)
    crown(p, B, ['laurel1', 'laurel2'], 0.33, 60, 5, lift=0.75, lo=-0.60, mid=(0, 0, 0.2)); skirt(p, ['laurel2', 'laurel1'], (0.20, 0.19), 9, 0.31)
    for i in range(6): a = i * 1.05 + 0.4; d = np.array((math.cos(a) * 0.35, math.sin(a) * 0.35, 1)); p.spray('laurel1' if i % 2 else 'laurel2', np.array((math.cos(a) * 0.13, math.sin(a) * 0.13, 0.57 + 0.06 * (i % 3))), d, (math.cos(a), math.sin(a), 0.5), 0.31, 0.28, (math.cos(a) * 0.4, math.sin(a) * 0.4, 0.9))
    plant('op-shrub-1', p)
@thing('op-shrub-2', set='sandybay', tex=64, leafy=True, view=(20, 14))
def shrub2():      # a clipped box dome, 72 cm
    p = Plant(4); dome(p, (0, 0, 0), 0.40, 0.70, 13, 6, 46, 6); plant('op-shrub-2', p)
def dome(p, c, r, h, seg, rings, n, seed, tip=0.115, wob=0.05, size=0.34):
    """clipped: a rounded body, close all over with little leaves, and sprigs just breaking its edge"""
    c = np.asarray(c, 'f8'); V, F = [], []; pr = [(math.sin(math.radians(a)), 1 - (1 - math.cos(math.radians(a))) * 0.52) for a in np.linspace(0, 128, rings + 1)]; top = 1.0; bot = pr[-1][1]
    for j, (rr, z) in enumerate(pr):
        for i in range(1 if j == 0 else seg): a = (i + (j % 2) * 0.5) / seg * TAU; V.append((math.cos(a) * rr * r, math.sin(a) * rr * r, (z - bot) / (top - bot) * h))
    V = np.array(V); k = V.copy(); V = V * (1 + noise(V + seed, 0.3, seed, 2)[:, None] * wob * np.array([[1, 1, 0.5]])); at = lambda j, i: 0 if j == 0 else 1 + (j - 1) * seg + i % seg
    for i in range(seg): F.append((0, at(1, i), at(1, i + 1)))
    for j in range(1, rings):
        for i in range(seg): a, b, d, e = at(j, i), at(j, i + 1), at(j + 1, i), at(j + 1, i + 1); F += [(a, d, e), (a, e, b)] if j % 2 else [(a, d, b), (b, d, e)]
    N = np.c_[k[:, :2] / r ** 2, (k[:, 2] - h * 0.42) / (h * 0.6) ** 2]; p.lump(V + c, F, 'box', size, N)
    g = p.g
    for d in spots(n, g, -0.55, 1):
        q = np.array((d[0] * r, d[1] * r, h * 0.45 + d[2] * h * 0.55)); nn = np.array((d[0] / r, d[1] / r, d[2] / (h * 0.55))); nn /= np.linalg.norm(nn); t = np.array((0, 0, 1.0)) - nn * nn[2]; t = t / np.linalg.norm(t) if np.linalg.norm(t) > 0.2 else np.array((math.cos(d[0] * 40), math.sin(d[0] * 40), 0)); sd = np.cross(nn, t); a = g.normal(0, 0.8); t = t * math.cos(a) + sd * math.sin(a); l = tip * g.uniform(0.8, 1.25)
        p.spray('boxtip', c + q * (0.95, 0.95, 0.955) - t * l * 0.3, t + nn * g.uniform(0.25, 0.6), nn, l, l, nn, droop=0.05, fold=0.10)
@thing('op-shrub-3', set='sandybay', tex=64, leafy=True, view=(20, 16))
def shrub3():      # gold-edged euonymus, low and wide, 52 cm
    p = Plant(5); B = [((-0.12, 0.02, 0.18), (0.31, 0.32, 0.28)), ((0.20, -0.04, 0.15), (0.26, 0.29, 0.23))]; V, F = ico(1, (0.03, 0, 0.17), (0.36, 0.27, 0.24), 0.25, 0.3, 4, 0.0); p.lump(V, F, 'dark', 0.4)
    crown(p, B, ['euon1', 'euon2'], 0.265, 66, 7, lift=0.7, lo=-0.50, mid=(0, 0, 0.05)); skirt(p, ['euon1', 'euon2'], (0.27, 0.19), 13, 0.27, 0.07); [p.spray('euon1', np.array((0.06 + 0.05 * q, s * 0.20, 0.13 + 0.05 * q)), (0.2 * q, s * 0.55, 0.85), (0, s, 0.45), 0.24, 0.24, (0, s * 0.8, 0.6)) for s in (-1, 1) for q in (0, 1)]; plant('op-shrub-3', p)
@thing('op-tree-1', set='sandybay', tex=64, leafy=True, view=(20, 6))
def tree1():      # a round-headed evergreen, 6.5 m
    p = Plant(6); lean = lambda z: np.array((0.10 * math.sin(z * 0.8), 0.05 * math.sin(z * 1.1 + 1), z)); p.tube([lean(z) for z in (0, 0.35, 1.2, 2.4, 3.6)], (0.21, 0.145, 0.12, 0.105, 0.07), side=7); fork = lean(1.9)
    for a, e, l in ((0.4, 1.0, 1.5), (2.5, 1.1, 1.5), (4.4, 0.9, 1.4)): d = np.array((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); p.tube([fork, fork + d * l * 0.5, fork + d * l + (0, 0, 0.2)], (0.075, 0.055, 0.03), side=4)
    B = [((0.0, 0.05, 4.7), (1.55, 1.5, 1.6)), ((1.05, 0.25, 3.7), (1.15, 1.15, 0.95)), ((-1.0, 0.45, 3.85), (1.15, 1.1, 1.0)), ((-0.15, -1.05, 3.65), (1.2, 1.05, 0.95)), ((0.2, 0.0, 5.6), (0.95, 0.95, 0.85))]
    for i, (c, r) in enumerate(B): p.lump(*ico(1, c, np.array(r) * 0.90, 0.22, 0.9, i + 2), 'box', 1.05, under='dark')
    n = (1090 - p.tris()) // 4; crown(p, B, ['boxtip'], 0.78, n, 8, lift=0.6, lo=-0.8, mid=(0, 0, 3.6)); plant('op-tree-1', p)
@thing('op-tree-2', set='sandybay', tex=64, leafy=True, view=(20, 6))
def tree2():      # a silvery, airy one on three stems, 4.5 m
    p = Plant(7); G = (0.52, 0.98); tops = []
    for i, (a, o, h) in enumerate(((0.5, 0.55, 3.5), (2.7, 0.5, 3.1), (4.6, 0.45, 2.7))):
        c, s = math.cos(a), math.sin(a); q = [np.array((c * (0.05 + o * t ** 1.4), s * (0.05 + o * t ** 1.4), h * t)) for t in (0, 0.28, 0.62, 1)]; p.tube(q, (0.062, 0.045, 0.034, 0.014), side=5, u=G); tops.append(q)
    B = [((0.35, 0.2, 3.35), (0.75, 0.7, 1.05)), ((-0.45, 0.25, 2.85), (0.75, 0.7, 0.85)), ((0.0, -0.45, 2.5), (0.75, 0.7, 0.80)), ((0.7, -0.2, 2.3), (0.55, 0.55, 0.55)), ((-0.65, -0.35, 2.15), (0.5, 0.5, 0.5))]
    for i, (c, r) in enumerate(B[:3]): p.lump(*ico(1, c, np.array(r) * 0.70, 0.3, 0.5, i + 2), 'olive1', 0.85, under='dark')
    n = (1090 - p.tris()) // 4; crown(p, B, ['olive1', 'olive2'], 0.62, n, 9, lift=0.95, lo=-0.85, mid=(0, 0, 2.0), inn=0.70); plant('op-tree-2', p)
@thing('op-grass', set='sandybay', tex=64, leafy=True, view=(20, 10))
def grass():      # reeds: an ornamental grass gone gold for the winter, its plumes still up (there are thousands of them: every triangle counts)
    p = Plant(8); g = p.g
    for i in range(25):
        a = i * 2.39996 + g.uniform(-0.2, 0.2); t = (i + 0.5) / 25; o = np.array((math.cos(a), math.sin(a), 0)); L = g.uniform(0.62, 1.0) * (1.05 - 0.3 * t); u0 = (0, 1, 1, 2, 2, 3)[int(g.integers(6))] * 0.136; p.strap('grass', o * 0.12 * t ** 0.5, o * (0.12 + 0.75 * t) + (0, 0, 1), o, L, 0.048, (u0 + 0.01, u0 + 0.126), 2, 0.75 + 0.5 * t, (0.8, 1.0, 0), out=o * 0.6 + (0, 0, 0.7))
    for i in range(7):
        a = i * 2.39996 + 0.7; o = np.array((math.cos(a), math.sin(a), 0)); t = (i + 0.5) / 7; d = o * (0.06 + 0.32 * t) + (0, 0, 1); d /= np.linalg.norm(d); at = o * 0.05; L = g.uniform(0.80, 1.0) - 0.14 * t; r = np.cross(d, o); r /= np.linalg.norm(r); e = at + d * L; w = 0.009; h = 0.36 * g.uniform(0.85, 1.15); q = e - d * 0.05; s = np.cross(r, d) * math.cos(i) + r * math.sin(i)
        p.add([at - r * w, at + r * w, e], np.tile(o * 0.5 + (0, 0, 0.8), (3, 1)), 'grass', [(0.42, 0.1), (0.52, 0.1), (0.47, 0.9)], [(0, 1, 2)]); p.strap('grass', q, d, s, h, 0.085, (0.60, 0.945), 2, 0.35, (0.30, 1.0, 0), out=o * 0.5 + (0, 0, 0.8), tip=0.98, sag=o * 0.6 - (0, 0, 0.8))
    plant('op-grass', p)

# ---- THE FAR ONES (id-far): the same shape, size and colours in a tenth of the triangles, for more than about 35 m away
def wrap(p, near, c, sub, k, size, q=0.86, zlo=0.0, shade=None, puff=1.0):
    """a ball pulled in to fit round the near one's leaves (its shape exactly, seen from far off)"""
    D = np.load(os.path.join(WORK, 'out', near + '.npz')); P = D['v'][:, :3][:, [0, 2, 1]] * (1, -1, 1); P = P[P[:, 2] > zlo]; c = np.asarray(c, 'f8'); R = P - c; L = np.linalg.norm(R, axis=1); U = R / L[:, None]; V, F = ico(sub, (0, 0, 0), (1, 1, 1)); V /= np.linalg.norm(V, axis=1, keepdims=True); W = []
    for v in V: w = U @ v; m = w > (0.93 if sub > 1 else 0.82); m = m if m.sum() > 5 else w > np.sort(w)[-6]; W.append(np.quantile(L[m] * w[m], q))
    p.lump(V * np.array(W)[:, None] * puff + c, F, k, size, under=shade); return P
def far(id, near, fn): THINGS[id] = dict(fn=lambda: (lambda p: (fn(p), plant(id, p)))(Plant(5)), id=id, set='sandybay', tex=64, tris=100, ref=id, ao=0.8, cage=None, view=(20, 8), leafy=True)
def ftree1(p):
    p.tube([(0, 0, 0), (0.08, 0.05, 3.3)], (0.17, 0.10), side=4)
    for a in (0.4, 2.5, 4.4): p.tube([(0.1, 0.02, 1.9), (0.1 + 0.95 * math.cos(a), 0.02 + 0.95 * math.sin(a), 3.2)], (0.06, 0.04), side=3)
    wrap(p, 'op-tree-1', (0.0, 0, 4.4), 2, 'boxtip', 1.5, 0.90, 2.9, puff=1.04); crown(p, [((0, 0, 4.5), (2.3, 2.0, 2.0))], ['boxtip'], 0.9, 5, 8, mid=(0, 0, 3.6), lo=0.0)
far('op-tree-1-far', 'op-tree-1', ftree1)
def ftree2(p):
    for i, (a, o, h) in enumerate(((0.5, 0.45, 2.7), (2.7, 0.4, 2.4), (4.6, 0.3, 2.0))): p.tube([(0.05 * math.cos(a), 0.05 * math.sin(a), 0), (o * math.cos(a), o * math.sin(a), h)], (0.058, 0.036), side=3, u=(0.52, 0.98))
    wrap(p, 'op-tree-2', (0.0, 0.0, 2.9), 2, 'olive1', 0.85, 0.86, 1.7, puff=1.03); crown(p, [((0.05, 0, 2.9), (1.3, 1.15, 1.40))], ['olive1', 'olive2'], 0.7, 5, 9, mid=(0, 0, 2.0), lo=-0.5)
far('op-tree-2-far', 'op-tree-2', ftree2)
def fsh1(p): wrap(p, 'op-shrub-1', (0, 0, 0.42), 0, 'laurel2', 0.55, 0.88, puff=1.03); crown(p, [((0, 0, 0.42), (0.34, 0.34, 0.42))], ['laurel1', 'laurel2'], 0.42, 5, 5, mid=(0, 0, 0.2), lo=-0.2)
far('op-shrub-1-far', 'op-shrub-1', fsh1)
far('op-shrub-2-far', 'op-shrub-2', lambda p: dome(p, (0, 0, 0), 0.43, 0.70, 7, 3, 0, 5, wob=0.0, size=0.34))
def fsh3(p): wrap(p, 'op-shrub-3', (0, 0, 0.20), 0, 'euon1', 0.45, 0.88, puff=1.1); crown(p, [((0, 0, 0.2), (0.42, 0.34, 0.27))], ['euon1', 'euon2'], 0.32, 4, 7, mid=(0, 0, 0.05), lo=-0.1)
far('op-shrub-3-far', 'op-shrub-3', fsh3)


# ------------------------------------------------------------------ the park's furniture
BLK = lambda: paint('blackp', '#1d1f21', 0.5, '#6b675e', 0.22)
@thing('op-lamp', set='sandybay', tex=192, tris=400, cage=0.02, view=(35, 8), origin=(0, 0, 0))
def lamp():      # the park's black lamp column: a door in its base, a flat lamp head on a short arm (to the front)
    m = BLK(); fine = paint('blackf', '#1d1f21', 0.5, '#6b675e', 0.22); fine['texel'] = 1.8; prof = [(0.150, 0), (0.150, 0.018), (0.098, 0.030), (0.092, 0.05), (0.092, 1.02), (0.086, 1.06), (0.062, 1.12), (0.058, 1.20), (0.044, 4.50), (0.044, 4.62)]
    o = light(lathe('col', prof, [m, fine], 72, None, 35, [1, 1, 1, 1, 0, 0, 0, 0, 0]), lathe('col_lo', [prof[i] for i in (1, 2, 4, 6, 7, 9)], [m, fine], 10, None, 35, [1, 1, 0, 0, 0])); cyl('cap', 0.044, 0.030, 0.02, m, (0, 0, 4.62), seg=24, lo=10)
    onto(box('door', (0.095, 0.012, 0.36), fine, (0, -0.088, 0.62), r=0.006)); onto(box('dgap', (0.105, 0.004, 0.37), mat('gap', '#050505', 0.1), (0, -0.0885, 0.62))); onto(ball('lock', 0.010, steel('st'), (0.030, -0.096, 0.62), (1, 0.5, 1), sub=3)); onto(box('plate', (0.05, 0.004, 0.032), mat('yl', '#d8b52a', 0.4, texel=1.8), (0, -0.092, 0.90), r=0.001)); onto(box('num', (0.062, 0.004, 0.05), mat('wt', '#e8e8e4', 0.4), (0, -0.064, 1.62), r=0.001)); [onto(torus('band%d' % i, 0.060 - i * 0.004, 0.004, steel('st'), (0, 0, z), seg=48, side=8)) for i, z in enumerate((1.50, 1.74))]
    bar('arm', [(0, 0, 4.55), (0, -0.16, 4.585), (0, -0.30, 4.600)], 0.024, m, 0, lo=5); hp = [(-0.075, -0.30), (-0.115, -0.40), (-0.125, -0.62), (-0.110, -0.70), (0.110, -0.70), (0.125, -0.62), (0.115, -0.40), (0.075, -0.30)]
    def head(nm, z0, z1, k, mm): n = len(hp); V = [(x, y, z0) for x, y in hp] + [(x * k, -0.5 + (y + 0.5) * k, z1) for x, y in hp]; return mesh(nm, V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)], mm, 35)
    same(head('head', 4.575, 4.625, 0.90, m)); [onto(box('fin%d' % i, (0.13, 0.006, 0.012), m, (0, -0.42 - i * 0.022, 4.628))) for i in range(9)]
    glow = mat('led', make=lambda n: (lambda x, y, z: dict(col=n.mix('#e9e4d2', '#fffdf2', n.map(n.voronoi(0.03, rand=0.0), 0.15, 0.4, 1, 0)), gloss=0.6))(*n.xyz()), texel=1.6); same(mesh('glass', [(-0.095, -0.665, 4.573), (0.095, -0.665, 4.573), (0.095, -0.40, 4.573), (-0.095, -0.40, 4.573)], [(3, 2, 1, 0)], glow, None))
@thing('op-bench', set='sandybay', tex=192, tris=300, cage=0.012, view=(28, 16), origin=(0, 0, 0))
def bench():      # slatted hardwood on two black iron ends, 1.6 m; the seat's top is 0.48 up
    w = timber('slat', '#5b3d24', '#7f5836', '#a0784e', 'X', 0.2, grey=0.35); m = BLK()
    for i, y in enumerate((-0.185, -0.065, 0.055)): box('seat%d' % i, (1.6, 0.108, 0.034), w, (0, y, 0.463 + 0.004 * (1 - i)), r=0.007, lo=0)
    for i, (z, y) in enumerate(((0.60, 0.150), (0.73, 0.180), (0.86, 0.210))): box('back%d' % i, (1.6, 0.030, 0.095), w, (0, y, z), (-13, 0, 0), r=0.007, lo=0)
    F = [(-0.25, 0), (-0.19, 0), (-0.165, 0.10), (-0.10, 0.36), (0.09, 0.36), (0.17, 0.10), (0.21, 0), (0.27, 0), (0.215, 0.20), (0.155, 0.44), (0.255, 0.91), (0.215, 0.92), (0.125, 0.52), (0.105, 0.445), (-0.165, 0.445), (-0.20, 0.64), (0.13, 0.655), (0.135, 0.695), (-0.255, 0.68), (-0.215, 0.42)]
    for s in (-1, 1): o = slab('end%d' % s, F[::-1], 0.045, m, bevel=0.006, seg=3, lo=0); place(o, (0, 0, 0), (0, 0, 90)); place(o, (s * 0.70, 0, 0)); [onto(ball('bolt%d%d' % (s, i), 0.009, steel('st'), (s * 0.70, y, z), (1, 1, 0.5) if i < 3 else (1, 0.5, 1), sub=2)) for i, (y, z) in enumerate(((-0.185, 0.485), (-0.065, 0.481), (0.055, 0.477), (0.132, 0.60), (0.162, 0.73), (0.192, 0.86)))]
@thing('op-bin', set='sandybay', tex=192, tris=260, cage=0.02, view=(28, 12), origin=(0, 0, 0))
def bin():      # a black park litter bin with a domed hood, gold bands, LITTER on its front
    m = BLK(); R = 0.245; b = m; prof = [(0.215, 0), (0.215, 0.045), (R, 0.055), (R, 0.660), (R + 0.010, 0.668), (R + 0.010, 0.690), (R - 0.006, 0.698), (R - 0.006, 0.895), (R + 0.008, 0.903), (R + 0.008, 0.925), (0.222, 0.975), (0.160, 1.020), (0.080, 1.043), (0, 1.050)]
    lab = svg('op-litter2', 1024, 620, '<g fill="#e8c254" font-family="Playfair Display" font-weight="900" text-anchor="middle"><text x="512" y="400" font-size="262" textLength="900" lengthAdjust="spacingAndGlyphs">LITTER</text></g><g fill="none" stroke="#e8c254" stroke-width="22"><rect x="22" y="22" width="980" height="576" rx="60"/></g>')
    def body(n):
        x, y, z = n.xyz(); z0 = n.noise(0.03, 4); a = n.map(ao(n, 0.03), 0.35, 0.95, 1, 0); c = n.mix('#1d1f21', '#6b675e', n.add(n.mul(a, 0.22), n.mul(n.map(z0, 0.5, 0.8), 0.12)))
        for s in (0.105, 0.625): c = n.mix(c, '#cfa63e', n.mul(n.map(z, s - 0.008, s - 0.007), n.map(z, s + 0.007, s + 0.008, 1, 0)))
        slot = n.mul(n.mul(n.map(n.math('ABSOLUTE', x), 0.165, 0.168, 1, 0), n.map(z, 0.726, 0.729)), n.map(z, 0.868, 0.871, 1, 0)); return dict(col=n.mix(c, '#050505', slot), gloss=n.map(slot, 0, 1, 0.5, 0.02), bump=n.bump(n.math('SUBTRACT', 1.0, slot), 0.02))
    q = mat('binb', make=body, texel=1.0); light(lathe('bin', prof, q, 96, None, 40), lathe('bin_lo', [prof[i] for i in (0, 2, 3, 5, 6, 7, 9, 11, 13)], q, 14, None, 40))
    pl = mat('name', make=lambda n: (lambda p, al: dict(col=n.mix('#191b1c', p, al), gloss=0.5, bump=n.bump(al, 0.001)))(*n.img(lab)), texel=2.6); a = lambda U: (U - 0.5) * 1.35; grid('name', lambda U, V: (np.sin(a(U)) * (R + 0.004), -np.cos(a(U)) * (R + 0.004), 0.27 + V * 0.20), 40, 2, pl, lo=(4, 1), smooth=180)
@thing('op-planter', set='sandybay', tex=192, tris=130, cage=0.015, view=(24, 22), origin=(0, 0, 0))
def planter():      # a timber trough of pansies, cyclamen, heather and ivy, 100 x 42 cm
    w = timber('tub', '#4a3422', '#6d4f34', '#8f6d49', 'X', 0.14, grey=0.4); X, Y, H = 0.5, 0.21, 0.40
    for s in (-1, 1): slats('side%d' % s, (2 * X - 0.10, 0.028, 0.372), w, (0, s * (Y - 0.014), 0.216), 3); slats('endb%d' % s, (0.028, 2 * Y - 0.10, 0.372), w, (s * (X - 0.014), 0, 0.216), 3)
    for sx in (-1, 1):
        for sy in (-1, 1): o = box('post%d%d' % (sx, sy), (0.062, 0.062, H + 0.012), timber('tubz', '#4a3422', '#6d4f34', '#8f6d49', 'Z', 0.14, grey=0.4), (sx * (X - 0.031), sy * (Y - 0.031), (H + 0.012) / 2), r=0.006, lo=0)
    p = Plant(11); g = p.g; p.tile('flowers', (0, 0, 0.365), (X - 0.02, 0, 0), (0, Y - 0.02, 0), (0.765, 0.765), (0.985, 0.985)); s4 = 0.25
    def head(c, r, x, y, z, s, lean=0.0, cx=0.0, cy=0.0):      # (a flower's face, turned up and out from the middle of its clump)
        o = np.array((x - cx, y - cy, 0.0)); o = o / max(0.02, np.linalg.norm(o)) * (0.45 + lean) + np.array((0, -0.25, 0.75)); n = o / np.linalg.norm(o); t = np.cross((0.05, 0.05, 1.0), n); t /= np.linalg.norm(t); b = np.cross(n, t); a = g.uniform(-0.25, 0.25) if r < 2 else 0; t, b = t * math.cos(a) + b * math.sin(a), b * math.cos(a) - t * math.sin(a)
        p.tile('flowers', (x, y, z), t * s, b * s, (c * s4 + 0.014, r * s4 + 0.014), ((c + 1) * s4 - 0.014, (r + 1) * s4 - 0.014), out=n * 0.5 + (0, 0, 0.6))
    def mound(x, y, r, h, tile=None, n=7, ry=1.0, k='box'):      # (a low heap of leaves; or heather, its spikes running up to the top)
        A = [i / n * TAU + r * 90 for i in range(n)]; V = np.array([(x, y, 0.365 + h)] + [(x + math.cos(a) * r * g.uniform(0.88, 1.12), y + math.sin(a) * r * ry * g.uniform(0.88, 1.12), 0.368) for a in A]); N = [(0, -0.1, 1)] + [(math.cos(a) * 0.7, math.sin(a) * 0.7, 0.6) for a in A]
        if tile is None: p.lump(V, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], k, 0.24, N); return
        for i in range(n):
            j = (i + 1) % n; M = (V[1 + i] + V[1 + j]) / 2 * (1, 1, 0) + (0, 0, 0.365 + h * 0.62); m = M + (np.array((x, y, 0.365 + h * 0.62)) - M) * 0.10; u = g.uniform(0, 0.10); q = [(tile * s4 + 0.02 + u, 0.765), (tile * s4 + 0.12 + u, 0.765), (tile * s4 + 0.07 + u, 0.88), (tile * s4 + 0.07 + u, 0.985)]; mn = (np.array(N[1 + i]) + N[1 + j]) / 2 + (0, 0, 0.3)
            p.add([V[1 + i], V[1 + j], m, V[0]], [N[1 + i], N[1 + j], mn, N[0]], 'flowers', q, [(0, 1, 2), (0, 2, 3), (1, 3, 2)])
            if i % 2 == 0: a = A[i] + 0.4; o = np.array((math.cos(a), math.sin(a) * ry, 0)); c = np.array((x, y, 0.365 + h * 0.55)) + o * r * 0.45; t = np.array((-math.sin(a), math.cos(a), 0)) * 0.014; e = c + o * 0.03 + (0, 0, 0.085); p.add([c - t, c + t, e], np.tile(o * 0.4 + (0, 0, 0.8), (3, 1)), 'flowers', [(tile * s4 + 0.05, 0.77), (tile * s4 + 0.10, 0.77), (tile * s4 + 0.075, 0.985)], [(0, 1, 2)])
    for x, k, c in ((-0.39, 'p', 0), (-0.20, 'h', 0), (0.0, 'c', 0), (0.20, 'h', 1), (0.39, 'p', 2)):
        if k == 'p':
            for y in (-0.095, 0.095): mound(x, y, 0.115, 0.055, n=6, ry=0.9); [head((c + i + (y > 0)) % 4, i % 2, x + dx, y + dy, 0.425 + dz, 0.036, 0, x, y) for i, (dx, dy, dz) in enumerate(((-0.055, -0.05, -0.016), (0.05, -0.055, -0.018), (0.0, 0.005, 0.012), (-0.05, 0.05, -0.012), (0.055, 0.045, -0.012)))]
        elif k == 'c':
            mound(x, 0.0, 0.13, 0.085, ry=1.25)
            for i in range(6): a = i * 1.047 + 0.3; head(0 if i % 3 else 1, 2, x + math.cos(a) * 0.062, math.sin(a) * 0.085, 0.462 + (i % 2) * 0.022, 0.046, 0.5, x, 0)
        else: mound(x, 0.0, 0.105, 0.155, c, 7, 1.55)
    for x, l in ((-0.44, 0.20), (-0.27, 0.15), (-0.08, 0.22), (0.10, 0.16), (0.29, 0.21), (0.45, 0.17)): p.spray('ivy', np.array((x, -Y + 0.05, 0.405)), (g.uniform(-0.25, 0.25), -0.55, -0.10), (0, -0.25, 1), l * 1.15, 0.13, (0, -0.8, 0.6), droop=0.75, fold=0.05)
    plant('op-planter', p)
def slats(nm, size, m, at, n):
    """n boards one above another: real gaps on the detailed one, one plain board on the light one"""
    h = size[2] / n; L = [box(f'{nm}_{i}', (size[0], size[1], h - 0.006), m, (at[0], at[1], at[2] - size[2] / 2 + h * (i + 0.5)), r=0.005) for i in range(n)]; onto(*L); b = box(nm + '_gap', (size[0] - 0.01, size[1] - 0.012, size[2]), mat('gapw', '#0f0b08', 0.05), at); light(b, box(nm + '_lo', size, m, at)); return b
@thing('op-solar', set='sandybay', tex=64, tris=90, cage=0.004, view=(25, 20), origin=(0, 0, 0))
def solar():      # a path light: steel stake, frosted glass, a black cap with its little solar panel; 37 cm
    st = steel('st', '#a9adb1', 0.6); bk = mat('blk', '#1b1c1e', 0.5); gl = mat('fro', make=lambda n: dict(col=n.ramp(n.xyz()[2], [(0.0, '#fff0c4'), (1, '#fffaf0')]), gloss=0.55, bump=n.bump(n.wave(0.02, 'X', at=n.vec(n.mul(n.uv(), 1.0), 0, 0)), 0.0004)))
    light(cyl('stake', 0.0085, 0.0085, 0.262, st, (0, 0, 0), seg=20, lo=5), lathe('stake_lo', [(0.0095, 0), (0.0095, 0.262)], st, 5, None)); light(lathe('lens', [(0.018, 0.258), (0.030, 0.264), (0.036, 0.285), (0.040, 0.330)], gl, 32, None), lathe('lens_lo', [(0.020, 0.258), (0.034, 0.275), (0.040, 0.330)], gl, 8, None)); pv = mat('pv', make=lambda n: (lambda x, y: dict(col=n.mix('#16233f', '#8f9db4', n.math('MAXIMUM', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(x, 70)), 0.5)), 0.45, 0.48), n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(y, 70)), 0.5)), 0.45, 0.48))), gloss=0.85))(*n.xyz()[:2]))
    P = [(0.040, 0.326), (0.056, 0.328), (0.057, 0.340), (0.050, 0.352), (0, 0.362)]; light(lathe('cap', P, bk, 40, None), lathe('cap_lo', [P[i] for i in (0, 1, 2, 4)], bk, 8, None)); onto(box('pv', (0.050, 0.050, 0.006), pv, (0, 0, 0.358), r=0.001))
@thing('op-steps', set='sandybay', tex=192, tris=210, cage=0.02, view=(30, 18), origin=(0, 0, 0))
def steps():      # three slab steps, 65 cm up, 1.1 m wide; a white rail each side... the right-hand one as you go up
    c = concrete('conc'); blk = concrete('blockw', '#9b978e', '#7b776f', '#b4b0a6', 0.5); W, D, R = 1.10, 0.28, 0.65 / 3; ya = 0.42
    for i in range(3):
        y0 = -ya + i * D; o = box('slab%d' % i, (W, D + 0.035, 0.05), c, (0, y0 + D / 2 - 0.0175, R * (i + 1) - 0.025), r=0.006, lo=0); q = box('rise%d' % i, (W - 0.05, (3 - i) * D - 0.002 * i, R - (0 if i else 0.05)), blk, (0, y0 + (3 - i) * D / 2 - 0.001 * i, R * (i + 1) - 0.05 - (R - (0 if i else 0.05)) / 2), r=0.004, lo=0)
        onto(box('nose%d' % i, (W - 0.03, 0.040, 0.003), mat('strip', make=lambda n: dict(col=n.ramp(n.noise(0.002, 2), [(0.4, '#2c2b29'), (0.7, '#55524c')]), gloss=0.05)), (0, y0 + 0.012, R * (i + 1) + 0.0002)))
    wt = paint('whitep', '#eceeee', 0.55, '#8b867a', 0.4); x = W / 2 - 0.055; bar('rail', [(x, -ya + 0.10, R), (x, -ya + 0.10, R + 0.92), (x, ya - 0.10, 0.65 + 0.92), (x, ya - 0.10, 0.65)], 0.021, wt, 0.10, lo=5, k=6, lk=1); bar('mid', [(x, -ya + 0.10, R + 0.46), (x, ya - 0.10, 0.65 + 0.46)], 0.014, wt, 0, lo=4)
    for y, z in ((-ya + 0.10, R), (ya - 0.10, 0.65)): cyl('foot%.1f' % y, 0.052, 0.050, 0.010, wt, (x, y, z), seg=32, lo=6)
@thing('op-bollard', set='sandybay', tex=128, tris=120, cage=0.012, view=(25, 14), origin=(0, 0, 0))
def bollard():      # black, 80 cm, a ring of light under its cap
    m = BLK(); gl = mat('lens', make=lambda n: (lambda z: dict(col=n.mix('#fff3d2', '#d8c9a0', n.map(n.math('SINE', n.mul(z, 520)), 0.2, 0.9)), gloss=0.6))(n.xyz()[2]), texel=1.4); P = [(0, 0), (0.115, 0), (0.115, 0.014), (0.108, 0.020), (0.080, 0.024), (0.080, 0.62), (0.075, 0.625), (0.073, 0.635), (0.073, 0.725), (0.075, 0.732), (0.084, 0.736), (0.084, 0.775), (0.070, 0.795), (0, 0.802)]
    mt = [0] * 13; mt[7] = 1; o = light(lathe('bol', P, [m, gl], 64, None, 35, mt), lathe('bol_lo', [P[i] for i in (1, 3, 4, 5, 8, 10, 11, 13)], [m, gl], 9, None, 35, [0, 0, 0, 1, 0, 0, 0])); [onto(ball('bt%d' % i, 0.007, steel('st'), (math.cos(i * TAU / 4 + .8) * 0.095, math.sin(i * TAU / 4 + .8) * 0.095, 0.022), (1, 1, 0.6), sub=2)) for i in range(4)]
@thing('op-sign', set='sandybay', tex=128, tris=80, cage=0.008, view=(22, 10), origin=(0, 0, 0))
def sign():      # a street-name plate on two posts, blank: 0.9 x 0.2 m of it, its face at y = -0.036
    pl = paint('plate', '#f2f2ee', 0.5, '#8d8a7e', 0.25); bk = mat('edge', '#1c1d1f', 0.4); m = BLK()
    for x in (-0.33, 0.33): box('post', (0.06, 0.045, 0.80), m, (x, 0, 0.40), r=0.005, lo=0)
    box('plate', (0.90, 0.012, 0.22), pl, (0, -0.030, 0.66), r=0.004, lo=0)
    for a, b, w, h in ((0, 0.098, 0.88, 0.006), (0, -0.098, 0.88, 0.006), (-0.437, 0, 0.006, 0.2), (0.437, 0, 0.006, 0.2)): onto(box('bd', (w, 0.002, h), bk, (a, -0.0362, 0.66 + b)))
    for x in (-0.33, 0.33):
        for z in (0.60, 0.72): onto(ball('sc', 0.0055, steel('st'), (x, -0.0365, z), (1, 0.4, 1), sub=2))


# ---- the furniture's far ones: a few plain faces, wearing a picture taken of the near one
def everything(): lows = {q.name for q in LOW.values() if not isinstance(q, str)}; return [o for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in lows]
def quads(L):
    """a light model from flat pieces: each a run of corners going anticlockwise as you look at it"""
    V, F = [], []
    for q in L: F.append(tuple(range(len(V), len(V) + len(q)))); V += q
    return V, F
def bx(x0, x1, y0, y1, z0, z1, sides='fblrtu'):
    A = dict(f=[(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], b=[(x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)], l=[(x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)], r=[(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], t=[(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], u=[(x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)]); return [A[s] for s in sides]
def prism(n, rings, turn=0.5):
    """n flat sides through the rings (radius, z)"""
    at = lambda i, r, z: (math.cos((i + turn) / n * TAU) * r, math.sin((i + turn) / n * TAU) * r, z); L = []
    for (r0, z0), (r1, z1) in zip(rings, rings[1:]): L += [[at(i, r0, z0), at(i + 1, r0, z0)] + ([at(i + 1, r1, z1), at(i, r1, z1)] if r1 > 0 else [(0, 0, z1)]) for i in range(n)]
    return L
def farof(near, L, cage=0.05, then=None, tex=64, origin=(0, 0, 0)):
    id = near + '-far'
    def fn():
        THINGS[near]['fn'](); P = everything(); onto(*P); V, F = quads(L); q = mesh('farlo', V, F, None, 30); light(P[0], q)
        if then: THINGS[near].pop('plant', None); then(id)
    THINGS[id] = dict(fn=fn, id=id, set='sandybay', tex=tex, tris=60, ref=id, ao=0.8, cage=cage, view=THINGS[near]['view'], origin=origin)
farof('op-lamp', prism(4, [(0.115, 0), (0.105, 1.08), (0.062, 1.12), (0.050, 4.62)]) + bx(-0.115, 0.115, -0.71, -0.02, 4.57, 4.63))
farof('op-bench', bx(-0.8, 0.8, -0.24, 0.11, 0.445, 0.485) + [[(-0.8, 0.135, 0.54), (0.8, 0.135, 0.54), (0.8, 0.205, 0.915), (-0.8, 0.205, 0.915)], [(0.8, 0.155, 0.54), (-0.8, 0.155, 0.54), (-0.8, 0.235, 0.915), (0.8, 0.235, 0.915)]] + [[(s * 0.7 + d, y0, 0), (s * 0.7 - d, y0, 0), (s * 0.7 - d, y1, 0.45), (s * 0.7 + d, y1, 0.45)] for s in (-1, 1) for d in (0.03,) for y0, y1 in ((-0.22, -0.13), (0.24, 0.13))], 0.06)
farof('op-bin', prism(7, [(0.25, 0), (0.262, 0.92), (0.0, 1.06)]), 0.05)
farof('op-bollard', prism(5, [(0.088, 0), (0.088, 0.80)]) + [[(math.cos((i + .5) / 5 * TAU) * 0.088, math.sin((i + .5) / 5 * TAU) * 0.088, 0.80) for i in range(5)]], 0.04)
farof('op-sign', bx(-0.45, 0.45, -0.037, -0.023, 0.55, 0.77, 'fb') + [q for x in (-0.33, 0.33) for q in bx(x - 0.03, x + 0.03, -0.0225, 0.0225, 0, 0.80, 'fb')], 0.012)
farof('op-steps', [q for i in range(3) for q in bx(-0.55, 0.55, -0.44 + i * 0.28, 0.42, 0.2167 * i, 0.2167 * (i + 1), 'flrt' + ('b' if i == 0 else ''))] + [[(0.495, -0.33, 0.21), (0.495, -0.29, 0.21), (0.495, -0.29, 1.13), (0.495, -0.33, 1.13)], [(0.495, 0.30, 0.65), (0.495, 0.34, 0.65), (0.495, 0.34, 1.57), (0.495, 0.30, 1.57)], [(0.495, -0.33, 1.11), (0.495, 0.34, 1.54), (0.495, 0.34, 1.585), (0.495, -0.33, 1.155)]], 0.03)
def farflowers(id):
    p = Plant(12)
    for x, q in ((-0.39, (0.02, 0.27, 0.23, 0.48)), (-0.20, (0.03, 0.77, 0.22, 0.98)), (0.0, (0.02, 0.52, 0.23, 0.73)), (0.20, (0.28, 0.77, 0.47, 0.98)), (0.39, (0.52, 0.27, 0.73, 0.48))):
        t = (x, 0, 0.50); c = [(x - 0.10, -0.17, 0.38), (x + 0.10, -0.17, 0.38), (x + 0.10, 0.17, 0.38), (x - 0.10, 0.17, 0.38)]; u0, v0, u1, v1 = q
        for i in range(4): a, b = c[i], c[(i + 1) % 4]; m = (np.array(a) + b) / 2 - (x, 0, 0); p.add([a, b, t], np.tile(m * 3 + (0, 0, 0.6), (3, 1)), 'flowers', [(u0, v0), (u1, v0), ((u0 + u1) / 2, v1)], [(0, 1, 2)])
    THINGS[id]['plant'] = p
farof('op-planter', bx(-0.5, 0.5, -0.21, 0.21, 0, 0.40, 'fblrt'), 0.03, farflowers)



def twin(o):
    """light already, but next to things with a detailed model in the picture: baked along with them (same()'s edges get painted over by its neighbours')"""
    q = base._dup(o, o.name + '_lo'); return light(o, q)

# ================================================================== NAN'S OWN PLOT
ST = lambda: steel('chrome', '#cfd3d6', 0.8)
# (what hangs on a wall has the wall at y = 0 and comes out towards the front, -y)
@thing('op-lantern', set='sandybay', tex=128, tris=200, cage=0.006, view=(30, 8), origin=(0, 0, 0))
def lantern():      # an anthracite box lantern: a glazed cage on a wall plate, warm inside; 28 cm. Its middle's at z 0
    m = BLK(); W = 0.066; gl = mat('pane', make=lambda n: (lambda x, y, z: (lambda d: dict(col=n.ramp(d, [(0.0, '#fffdf2'), (0.35, '#ffe9b4'), (0.8, '#f0b860'), (1, '#b57a36')]), gloss=0.75))(n.math('SQRT', n.add(n.mul(n.mul(z, z), 120), n.mul(n.mul(n.math('ABSOLUTE', n.mul(x, n.add(y, 0.095))), 1), 60)))))(*n.xyz()), texel=1.3)
    box('plate', (0.088, 0.012, 0.250), m, (0, -0.006, 0), r=0.004, lo=0); box('arm', (0.030, 0.050, 0.016), m, (0, -0.034, 0.108), r=0.003, lo=0); box('arm2', (0.024, 0.040, 0.014), m, (0, -0.030, -0.100), r=0.003, lo=0)
    c = -0.100; box('glass', (2 * W - 0.022, 2 * W - 0.022, 0.176), gl, (0, c, 0), r=0.001, lo=0)
    for sx in (-1, 1):
        for sy in (-1, 1): box('leg', (0.012, 0.012, 0.190), m, (sx * (W - 0.006), c + sy * (W - 0.006), 0), r=0.002, lo=0)
    box('foot', (2 * W + 0.010, 2 * W + 0.010, 0.014), m, (0, c, -0.098), r=0.003, lo=0); box('rim', (2 * W + 0.016, 2 * W + 0.016, 0.014), m, (0, c, 0.099), r=0.003, lo=0)
    T = lambda nm, a, b, h, z: mesh(nm, [(x * a, c + y * a, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(x * b, c + y * b, z + h) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4, 5, 6, 7)], m)
    twin(T('hood', W + 0.007, 0.022, 0.034, 0.106)); twin(T('knob', 0.013, 0.008, 0.016, 0.140))
    for sx in (0,): onto(box('bar', (0.005, 0.004, 0.17), m, (0, c - W + 0.009, 0), r=0.001), box('bar2', (0.10, 0.004, 0.005), m, (0, c - W + 0.009, 0.030), r=0.001))
@thing('op-plaque', set='sandybay', tex=192, tris=40, cage=0.004, view=(18, 6), origin=(0, 0, 0))
def plaque():      # the house number: a riven slate on four studs, 50 x 34 cm, its middle at z 0
    lab = svg('op-plaque', 1000, 680, '<g text-anchor="middle"><text x="500" y="395" font-family="Playfair Display" font-weight="700" font-size="430" fill="#fbfbf6">7</text><text x="500" y="590" font-family="Playfair Display" font-weight="700" font-size="150" letter-spacing="18" fill="#7fe0e0">JOAN\'S</text></g><rect x="34" y="34" width="932" height="612" rx="18" fill="none" stroke="#c9ccc9" stroke-width="7"/>')
    def slate(n):
        p, al = n.img(lab); r = n.noise(0.05, 5, 0.6, at=n.scale(n.obj(), (0.5, 1, 1.5))); f = n.noise(0.006, 4); c = n.mix(n.ramp(r, [(0.3, '#26292d'), (0.55, '#33373c'), (0.75, '#41464b')]), '#1c1e21', n.map(f, 0.55, 0.75, 0, 0.5)); h = n.add(n.mul(r, 0.7), n.mul(f, 0.15)); return dict(col=n.mix(c, p, al), gloss=n.map(al, 0, 1, 0.28, 0.4), bump=n.bump(n.math('SUBTRACT', h, n.mul(al, 0.5)), 0.0016))
    edge = mat('edge', make=lambda n: dict(col=n.ramp(n.noise(0.008, 4, at=n.scale(n.obj(), (0.3, 1, 1))), [(0.3, '#1d2023'), (0.7, '#4a4f54')]), gloss=0.15, bump=n.bump(n.noise(0.006, 4), 0.002)))
    box('slate', (0.50, 0.016, 0.34), edge, (0, -0.020, 0), r=0.002, lo=0); twin(grid('face', lambda U, V: ((U - 0.5) * 0.496, U * 0 - 0.0284, (V - 0.5) * 0.336), 1, 1, mat('slate', make=slate, texel=3.0), lo=(1, 1)))
    for x in (-0.222, 0.222):
        for z in (-0.140, 0.140): place(light(lathe('stud', [(0, 0), (0.0105, 0), (0.0105, 0.003), (0.007, 0.006), (0, 0.0066)], ST(), 24, None), lathe('stud_lo', [(0.0105, 0), (0.0075, 0.005), (0, 0.0066)], ST(), 6, None)), (x, -0.0284, z), (90, 0, 0))
@thing('op-letterbox', set='sandybay', tex=128, tris=90, cage=0.006, view=(28, 14), origin=(0, 0, 0))
def letterbox():      # a post box on the wall: anthracite, a sloping lid, a steel envelope on it, a lock; 36 x 34 x 11 cm, its middle at z 0
    m = BLK(); st = ST(); W, D = 0.36, 0.110; P = lambda k, z, y0=0.0: [(-W / 2 * k, y0, z), (W / 2 * k, y0, z)]
    box('body', (W, D, 0.285), m, (0, -D / 2, -0.027), r=0.006, lo=0)
    a = [(0, 0.170), (-0.004, 0.170), (-D - 0.014, 0.118), (-D - 0.014, 0.106), (0, 0.112)]; F = [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)] + [(4, 3, 2, 1, 0), (5, 6, 7, 8, 9)]; twin(mesh('lid', [(-W / 2 - 0.007, y, z) for y, z in a] + [(W / 2 + 0.007, y, z) for y, z in a], F, m, 30))
    onto(box('gap', (W - 0.02, 0.004, 0.004), mat('dk', '#070708', 0.1), (0, -D, 0.080)), box('gap2', (W - 0.04, 0.004, 0.003), mat('dk', '#070708', 0.1), (0, -D, -0.115)))
    for p, q in (((-0.075, 0.052), (0.075, 0.052)), ((0.075, 0.052), (0.075, -0.048)), ((0.075, -0.048), (-0.075, -0.048)), ((-0.075, -0.048), (-0.075, 0.052)), ((-0.075, 0.052), (0, -0.010)), ((0, -0.010), (0.075, 0.052))): onto(rod('env', (p[0], -D - 0.0015, p[1]), (q[0], -D - 0.0015, q[1]), 0.0032, st))
    place(light(lathe('lock', [(0, 0), (0.0125, 0), (0.0125, 0.004), (0.010, 0.006), (0, 0.006)], st, 24, None), lathe('lock_lo', [(0.0125, 0), (0.011, 0.006), (0, 0.006)], st, 6, None)), (0, -D, -0.092), (90, 0, 0)); onto(box('key', (0.002, 0.003, 0.009), mat('dk', '#070708', 0.1), (0, -D - 0.006, -0.092)))
@thing('op-doorbell', set='sandybay', tex=64, tris=50, cage=0.003, view=(28, 10), origin=(0, 0, 0))
def doorbell():      # 6 x 13 cm: a brushed plate, a white push with a bell on it; its middle at z 0
    m = BLK(); box('body', (0.060, 0.022, 0.130), m, (0, -0.011, 0), r=0.006, lo=0); bell = svg('op-bell', 200, 200, '<path d="M100 40c-26 0-38 20-38 46v28l-14 20h104l-14-20V86c0-26-12-46-38-46zM84 146a16 16 0 0 0 32 0z" fill="#3a3f45"/>')
    b = mat('push', make=lambda n: (lambda p, al: dict(col=n.mix('#f7f7f2', p, al), gloss=0.6))(*n.img(bell)), texel=1.6); onto(place(torus('ring', 0.0195, 0.0022, ST()), (0, -0.0222, -0.024), (90, 0, 0))); pu = mat('pushside', '#f4f4ee', 0.6); place(light(lathe('btn', [(0.0175, 0), (0.0165, 0.005), (0, 0.0062)], pu, 40, None), lathe('btn_lo', [(0.0175, 0), (0.0165, 0.005), (0, 0.0062)], pu, 10, None)), (0, -0.0215, -0.024), (90, 0, 0))
    onto(grid('bell', lambda U, V: ((U - 0.5) * 0.026, U * 0 - 0.0286, -0.024 + (V - 0.5) * 0.026), 1, 1, b)); onto(box('led', (0.026, 0.002, 0.004), mat('led', '#bfe9ff', 0.6), (0, -0.0222, 0.036), r=0.0009))
@thing('op-downpipe', set='sandybay', tex=128, tris=130, cage=0.01, view=(35, 6), origin=(0, 0, 0))
def downpipe():      # out of the gutter (its bottom 2.76 up, 0.42 out from the wall), a swan neck back to the wall, down it, a shoe at the foot
    m = BLK(); y = -0.080; G = -0.42; r = 0.034; top = [(0, G, 2.775), (0, G, 2.70), (0, y, 2.44), (0, y, 0.20), (0, y - 0.085, 0.075)]; bar('pipe', top, r, m, 0.05, lo=7, side=20, k=5, lk=1)
    for z in (2.33, 1.45, 0.62): cyl('clip%.1f' % z, 0.043, 0.043, 0.034, m, (0, y, z), seg=32, lo=7); box('back', (0.110, 0.030, 0.034), m, (0, -0.030, z + 0.017), r=0.002, lo=0); onto(*[ball('sc', 0.006, ST(), (x, -0.0455, z + 0.017), (1, 0.4, 1), sub=2) for x in (-0.046, 0.046)])
    cyl('outlet', 0.046, 0.046, 0.05, m, (0, G, 2.735), seg=32, lo=7); onto(cyl('soc', 0.0375, 0.0375, 0.07, m, (0, y, 2.36), seg=32))
@thing('op-meterbox', set='sandybay', tex=128, tris=40, cage=0.006, view=(28, 10), origin=(0, 0, 0))
def meterbox():      # the electric meter's white box on the wall, 42 x 60 cm, its middle at z 0
    w = paint('grp', '#e4e2da', 0.4, '#7f7a6c', 0.45, blot=0.05); box('frame', (0.42, 0.060, 0.60), w, (0, -0.030, 0), r=0.008, lo=0); o = box('door', (0.360, 0.022, 0.540), w, (0, -0.066, 0), r=0.010, lo=0)
    lab = svg('op-volt', 300, 270, '<path d="M150 14 290 256H10z" fill="#f4c81e" stroke="#15150f" stroke-width="18" stroke-linejoin="round"/><path d="M160 80 112 172h34l-14 62 58-92h-36l16-62z" fill="#15150f"/>')
    q = mat('volt', make=lambda n: (lambda p, al: dict(col=n.mix('#eceae2', p, al), gloss=0.45))(*n.img(lab)), texel=2.0); onto(grid('volt', lambda U, V: (0.105 + (U - 0.5) * 0.075, U * 0 - 0.0776, 0.185 + (V - 0.5) * 0.068), 1, 1, q))
    onto(place(cyl('lock', 0.013, 0.013, 0.006, mat('lk', '#3a3a38', 0.4)), (-0.145, -0.076, 0), (90, 0, 0))); [onto(box('hinge', (0.012, 0.012, 0.050), w, (0.186, -0.066, z), r=0.004)) for z in (-0.19, 0.19)]
@thing('op-vent', set='sandybay', tex=64, tris=30, cage=0.006, view=(25, -8), origin=(0, 0, 0))
def vent():      # a louvred vent, 24 x 17 cm, its middle at z 0
    m = BLK(); box('frame', (0.24, 0.012, 0.17), m, (0, -0.006, 0), r=0.002, lo=0); onto(box('hole', (0.206, 0.002, 0.136), mat('dk', '#070708', 0.1), (0, -0.0122, 0)))
    for i in range(6): onto(box('l%d' % i, (0.206, 0.003, 0.021), m, (0, -0.0165, -0.057 + i * 0.0228), (-38, 0, 0), r=0.001))
    for a, b, w, h in ((0, 0.077, 0.24, 0.016), (0, -0.077, 0.24, 0.016), (-0.111, 0, 0.018, 0.17), (0.111, 0, 0.018, 0.17)): box('f', (w, 0.012, h), m, (a, -0.018, b), lo=0)
@thing('op-flue', set='sandybay', tex=64, tris=90, cage=0.006, view=(35, 14), origin=(0, 0, 0))
def flue():      # the boiler's flue: a white pipe out of the wall with a black cage on its end; its middle at z 0
    w = paint('flw', '#efeee8', 0.45, '#5d584c', 0.4); k = BLK(); R = lambda o: place(o, (0, 0, 0), (90, 0, 0)); R(light(lathe('plate', [(0.050, 0), (0.092, 0), (0.092, 0.008), (0.070, 0.016), (0.050, 0.018)], w, 48, None), lathe('plate_lo', [(0.092, 0), (0.088, 0.012), (0.050, 0.018)], w, 10, None))); R(light(lathe('pipe', [(0.052, 0), (0.052, 0.150)], w, 48, None), lathe('pipe_lo', [(0.052, 0.012), (0.052, 0.150)], w, 10, None)))
    R(light(lathe('end', [(0.056, 0.128), (0.056, 0.152), (0.040, 0.156), (0.034, 0.120), (0, 0.120)], k, 48, None), lathe('end_lo', [(0.056, 0.128), (0.056, 0.154), (0, 0.154)], k, 10, None))); [onto(place(box('bar', (0.004, 0.10, 0.004), w), (0, -0.157, 0), (90, 0, a))) for a in ()]
@thing('op-post', set='sandybay', tex=64, tris=60, cage=0.004, view=(30, 10), origin=(0, 0, 0))
def post():      # a balustrade's post, 1.0 m: a bolted foot, two clamps holding the glass each side of it (across x)
    m = BLK(); box('post', (0.042, 0.042, 1.00), m, (0, 0, 0.50), r=0.004, lo=0); box('foot', (0.105, 0.105, 0.010), m, (0, 0, 0.005), r=0.002, lo=0); box('saddle', (0.070, 0.030, 0.008), m, (0, 0, 0.996), r=0.002, lo=0)
    for z in (0.20, 0.80): box('clamp', (0.118, 0.026, 0.050), ST(), (0, 0, z), r=0.007, lo=0); onto(*[place(cyl('sc', 0.006, 0.006, 0.002, mat('sk', '#4a4c4f', 0.5), seg=12), (x, -0.0132, z), (90, 0, 0)) for x in (-0.042, 0.042)])
    onto(*[place(cyl('bolt', 0.007, 0.007, 0.006, ST(), seg=6), (x, y, 0.010)) for x in (-0.036, 0.036) for y in (-0.036, 0.036)])
@thing('op-rail', set='sandybay', tex=64, tris=30, cage=0.003, view=(30, 20), origin=(0, 0, 0))
def rail():      # a metre of the balustrade's top rail (made as long as it's needed): its underside at z 0
    m = BLK(); P = [(-0.026, 0.000), (0.026, 0.000), (0.028, 0.022), (0.018, 0.036), (-0.018, 0.036), (-0.028, 0.022)]; n = len(P); same(mesh('rail', [(-0.5, y, z) for y, z in P] + [(0.5, y, z) for y, z in P], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m, 50))
@thing('op-hose', set='sandybay', tex=256, tris=620, cage=0.006, view=(28, 12), origin=(0, 0, 0))
def hose():      # a hose reel on the wall (its middle 0.42 up), a tap to its left with the hose on it, the gun hung on the reel
    g = paint('grn', '#1f5a2c', 0.45, '#2a2a20', 0.35); ho = mat('hose', make=lambda n: dict(col=n.mix('#3f8f3c', '#5fae4e', n.map(n.noise(0.05, 3), 0.4, 0.7)), gloss=0.45)); yl = mat('ylw', '#e6b421', 0.45); k = mat('blkp', '#1c1d1f', 0.4); br = mat('brass', make=lambda n: dict(col=n.mix('#c79a45', '#7a5a28', n.map(n.noise(0.008, 4), 0.45, 0.75)), gloss=0.6, metal=True)); st = steel('galv', '#a8adb0', 0.5)
    C = (0, 0.42); at = lambda o, y=0: place(o, (0, y, C[1]), (90, 0, 0))
    box('back', (0.075, 0.018, 0.30), g, (0, -0.009, C[1]), r=0.005, lo=0); box('neck', (0.050, 0.030, 0.050), g, (0, -0.030, C[1]), r=0.004, lo=0)
    at(light(lathe('rear', [(0, 0.044), (0.172, 0.044), (0.176, 0.050), (0.172, 0.056), (0, 0.056)], g, 72, None), lathe('rear_lo', [(0.030, 0.044), (0.175, 0.046), (0.175, 0.055), (0.165, 0.056)], g, 18, None))); at(light(lathe('drum', [(0.070, 0.05), (0.070, 0.165)], k, 48, None), lathe('drum_lo', [(0.070, 0.158), (0.070, 0.165), (0.040, 0.1655)], k, 8, None)))
    for j in range(5):      # the coils, side by side, a few turns on top
        for r in ((0.152,) if j in (0, 4) else (0.152, 0.158)): onto(place(torus('coil', r, 0.0105, ho, seg=96, side=12), (0.001 * (j % 2), -0.068 - j * 0.020, C[1] + 0.001 * (j % 3)), (90, 0, 0)))
    at(light(lathe('coilb', [(0.090, 0.058), (0.150, 0.058), (0.150, 0.158), (0.090, 0.160)], ho, 72, None), lathe('coil_lo', [(0.163, 0.056), (0.164, 0.158), (0.040, 0.161)], ho, 18, None)))
    at(light(lathe('rimb', [(0.172, 0.166), (0.178, 0.166), (0.180, 0.172), (0.177, 0.178), (0.171, 0.177)], g, 72, None), lathe('rimb_lo', [(0.160, 0.163), (0.179, 0.167), (0.177, 0.177), (0.163, 0.177), (0.160, 0.163)], g, 18, None)))
    for i in range(5): a = i * TAU / 5 + 0.3; o = box('sp%d' % i, (0.135, 0.008, 0.024), g, (0.103, 0, 0), r=0.002, lo=0); place(o, (0, 0, 0), (0, math.degrees(a), 0)); place(o, (0, -0.171, C[1]))
    at(light(lathe('hub', [(0.046, 0.160), (0.046, 0.180), (0.036, 0.190), (0, 0.192)], g, 40, None), lathe('hub_lo', [(0.046, 0.163), (0.046, 0.181), (0, 0.192)], g, 8, None)))
    p = np.array((0.105 * math.cos(1.2), -0.180, C[1] + 0.105 * math.sin(1.2))); rod('hand', tuple(p), tuple(p + (0, -0.062, 0)), 0.012, yl, 0.015, lo=6)
    tx, tz = -0.255, 0.60; box('tplate', (0.060, 0.008, 0.060), br, (tx, -0.004, tz), r=0.003, lo=0); bar('tap', [(tx, -0.004, tz), (tx, -0.085, tz), (tx, -0.095, tz - 0.055)], 0.0115, br, 0.02, lo=6, k=5); cyl('bonnet', 0.010, 0.0085, 0.040, br, (tx, -0.055, tz + 0.004), seg=24, lo=6); o = rod('lever', (tx - 0.032, -0.055, tz + 0.050), (tx + 0.032, -0.055, tz + 0.050), 0.0065, mat('red', '#b3261e', 0.5), lo=5)
    cyl('conn', 0.0165, 0.0150, 0.050, yl, (tx, -0.0965, tz - 0.105), seg=32, lo=7); onto(cyl('conn2', 0.0175, 0.0175, 0.012, k, (tx, -0.0965, tz - 0.075), seg=32))
    tube('feed', [(tx, -0.0965, tz - 0.10), (tx - 0.004, -0.100, tz - 0.20), (tx + 0.020, -0.105, 0.30), (tx + 0.105, -0.105, 0.17), (-0.045, -0.105, 0.20), (0.050, -0.100, 0.265)], 0.0105, ho, 14, 5, 8, 2)
    tube('tail', [(0.150, -0.125, 0.50), (0.176, -0.150, 0.42), (0.185, -0.155, 0.28), (0.190, -0.150, 0.20)], 0.0105, ho, 14, 5, 8, 2); q = (0.190, -0.150, 0.20); cyl('gc', 0.015, 0.015, 0.030, yl, (q[0], q[1], q[2] - 0.022), seg=24, lo=6)
    rod('gun', (q[0], q[1], q[2] - 0.02), (q[0], q[1], q[2] - 0.115), 0.015, k, 0.013, lo=6); rod('nose', (q[0], q[1] + 0.008, q[2] - 0.108), (q[0], q[1] - 0.080, q[2] - 0.124), 0.015, k, 0.019, lo=6); onto(torus('nr', 0.0185, 0.003, yl, (q[0], q[1] - 0.076, q[2] - 0.1235), (80, 0, 0)))

# ---- to sit at
def punched(n, x, y, R):
    """a round sheet-steel top with a flower of slots punched through it and a rolled rim: how much of a hole it is there"""
    r = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); a = n.math('ARCTAN2', y, x); h = 0.0
    for r0, r1, k, w, p in ((0.16, 0.38, 8, 0.33, 0.0), (0.46, 0.66, 16, 0.30, 0.5), (0.74, 0.86, 32, 0.34, 0.0)):
        s = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.add(n.mul(a, k / TAU), p + 8)), 0.5)); h = n.math('MAXIMUM', h, n.mul(n.map(s, w * 0.5 - 0.012 * k / 8, w * 0.5, 1, 0), n.mul(n.map(r, r0 * R, r0 * R + 0.002), n.map(r, r1 * R - 0.002, r1 * R, 1, 0))))
    return n.math('MAXIMUM', h, n.map(r, 0.055 * R, 0.055 * R + 0.002, 1, 0)), r
def ironwork(name, R=None, z=None):
    def make(n):
        x, y, w = n.xyz(); g = n.noise(0.02, 4); a = n.map(ao(n, 0.02), 0.35, 0.95, 1, 0); c = n.mix(n.mix('#26282b', '#3b3d40', n.map(g, 0.35, 0.7)), '#5e4a36', n.mul(a, n.map(n.noise(0.03, 4), 0.5, 0.75, 0, 0.35))); d = dict(gloss=n.map(g, 0.3, 0.7, 0.45, 0.25), bump=n.bump(n.noise(0.004, 3), 0.0004))
        if R: h, r = punched(n, x, y, R); h = n.mul(h, n.map(n.math('ABSOLUTE', n.math('SUBTRACT', w, z)), 0.004, 0.005, 1, 0)); c = n.mix(c, '#0b0b0c', h); d = dict(gloss=n.map(h, 0, 1, 0.4, 0.02), bump=n.bump(n.math('SUBTRACT', 1.0, h), 0.006))
        return dict(col=c, **d)
    return mat(name, make=make)
@thing('op-bistro', set='sandybay', tex=192, tris=420, cage=0.008, view=(28, 24), origin=(0, 0, 0))
def bistro():      # a round black iron table for two, 60 cm across, 73.5 cm up, a punched top on three curling legs
    m = ironwork('iron'); t = ironwork('ironT', 0.29, 0.735); P = [(0, 0.727), (0.292, 0.727), (0.298, 0.716), (0.303, 0.716), (0.306, 0.726), (0.302, 0.735), (0.290, 0.735), (0, 0.735)]
    light(lathe('top', P, t, 96, None), lathe('top_lo', [(0, 0.727), (0.292, 0.722), (0.305, 0.720), (0.303, 0.735), (0, 0.735)], t, 20, None))
    for i in range(3):
        a = i * TAU / 3 + 0.4; c, s = math.cos(a), math.sin(a); tube('leg%d' % i, [(c * r, s * r, z) for r, z in ((0.170, 0.722), (0.120, 0.60), (0.045, 0.44), (0.050, 0.30), (0.130, 0.14), (0.235, 0.012))], 0.0105, m, 14, 4, 8, 1); place(cyl('foot%d' % i, 0.020, 0.017, 0.012, m, seg=24, lo=6), (c * 0.235, s * 0.235, 0)); b = [(c * r - s * q, s * r + c * q, z) for r, q, z in ((0.205, 0, 0.052), (0.150, 0.012, 0.035), (0.118, 0, 0.062), (0.140, -0.006, 0.095))]
        tube('curl%d' % i, b, 0.006, m, 10, 3, 8, 1)
    torus('ring', 0.066, 0.008, m, (0, 0, 0.44), seg=48, side=12, lo=(8, 3)); torus('ring2', 0.150, 0.007, m, (0, 0, 0.115), seg=64, side=10, lo=(12, 3))
@thing('op-bistro-chair', set='sandybay', tex=192, tris=480, cage=0.006, view=(32, 16), origin=(0, 0, 0))
def bistrochair():      # its iron chair: a hoop back with a heart in it, a punched seat with a tie-on tartan pad; the seat's 47 cm up
    m = ironwork('iron'); r = 0.0105; H = [(-0.150, 0.150, 0.46), (-0.168, 0.168, 0.62), (-0.150, 0.186, 0.78), (-0.080, 0.196, 0.872), (0, 0.199, 0.895), (0.080, 0.196, 0.872), (0.150, 0.186, 0.78), (0.168, 0.168, 0.62), (0.150, 0.150, 0.46)]; tube('hoop', H, r, m, 14, 5, 8, 1)
    for s in (-1, 1):
        rod('bl%d' % s, (s * 0.150, 0.150, 0.47), (s * 0.172, 0.185, 0.006), r, m, lo=5); rod('fl%d' % s, (s * 0.135, -0.130, 0.455), (s * 0.165, -0.170, 0.006), r, m, lo=5); [place(cyl('ft', 0.015, 0.013, 0.012, mat('rub', '#111112', 0.2), seg=20, lo=5), (s * a, b, 0)) for a, b in ((0.172, 0.185), (0.165, -0.170))]
        rod('st%d' % s, (s * 0.150, -0.150, 0.235), (s * 0.161, 0.168, 0.235), 0.0065, m, lo=4)
        tube('heart%d' % s, [(0, 0.160, 0.530), (s * 0.055, 0.168, 0.610), (s * 0.082, 0.176, 0.690), (s * 0.055, 0.182, 0.745), (s * 0.012, 0.180, 0.715), (s * 0.018, 0.177, 0.680)], 0.0062, m, 10, 3, 8, 1); tube('scr%d' % s, [(s * 0.158, 0.176, 0.70), (s * 0.110, 0.178, 0.715), (s * 0.083, 0.178, 0.700)], 0.0055, m, 10, 3, 6, 1)
    rod('stem', (0, 0.185, 0.72), (0, 0.199, 0.892), 0.0062, m, lo=4); rod('stem2', (0, 0.156, 0.47), (0, 0.161, 0.535), 0.0062, m, lo=4)
    P = [(0, 0.452), (0.186, 0.452), (0.194, 0.444), (0.198, 0.450), (0.196, 0.460), (0.186, 0.462), (0, 0.462)]; light(lathe('seat', P, m, 72, None), lathe('seat_lo', [(0, 0.452), (0.196, 0.446), (0.196, 0.461), (0, 0.462)], m, 16, None)); torus('sr', 0.140, 0.007, m, (0, 0, 0.440), seg=48, side=8, lo=(10, 3))
    def tart(n):      # (red, a dark green and a cream line)
        x, y, z = n.xyz(); c = '#a81f24'; T = lambda q, a, b: n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.add(n.mul(q, 1 / 0.076), 8.0)), a)), b, b + 0.02, 1, 0)
        for q in (x, y): c = n.mix(c, '#1d3b2a', n.mul(T(q, 0.5, 0.20), 0.62)); 
        for q in (x, y): c = n.mix(c, '#efe4cc', n.mul(T(q, 0.08, 0.025), 0.75)); c = n.mix(c, '#141a16', n.mul(T(q, 0.5, 0.025), 0.6))
        w = n.mul(n.wave(0.0016, 'X'), n.wave(0.0016, 'Y')); return dict(col=n.mix(c, '#2a0d0d', n.map(ao(n, 0.02), 0.3, 0.9, 0.6, 0)), gloss=0.05, bump=n.bump(n.add(n.mul(w, 0.3), n.noise(0.02, 3)), 0.0015))
    tt = mat('tart', make=tart, texel=1.25); o = light(lathe('pad', [(0, 0.461), (0.165, 0.461), (0.181, 0.466), (0.186, 0.4735), (0.181, 0.481), (0.160, 0.486), (0.02, 0.482), (0, 0.480)], tt, 96, None, 180), lathe('pad_lo', [(0.170, 0.461), (0.186, 0.4735), (0.160, 0.486), (0, 0.481)], tt, 16, None, 180))
    [onto(ball('tuft%d' % i, 0.006, tt, (a, b, 0.4835), (1, 1, 0.5), sub=2)) for i, (a, b) in enumerate(((0.07, 0.07), (-0.07, 0.07), (0.07, -0.07), (-0.07, -0.07), (0, 0)))]
def rattan(name, a='#4b4e52', b='#6d7176', c='#2d2f32', sz=0.013, sideways=False):
    """flat woven strands (garden rattan): along x or y, and up z; on a flat top, along x and y"""
    def make(n):
        x, y, z = n.xyz(); u, v = (x, y) if sideways else (n.add(x, y), z); U, V = n.mul(u, 0.5 / sz), n.mul(v, 1 / sz); row = n.math('FLOOR', V); ph = n.mul(n.math('MODULO', n.math('ABSOLUTE', row), 2.0), 0.5); s = n.math('ABSOLUTE', n.math('SINE', n.mul(n.add(U, ph), math.pi))); t = n.math('SINE', n.mul(n.math('FRACT', n.add(V, 100.0)), math.pi)); h = n.mul(n.math('POWER', t, 0.45), n.math('POWER', s, 0.45)); k = n.noise(0.04, 3, at=n.vec(n.math('FLOOR', n.add(U, ph)), row, 0)); g = n.noise(0.0025, 3, at=n.vec(n.mul(u, 0.15), v, 0))
        q = n.mix(n.ramp(n.add(n.mul(k, 0.7), n.mul(g, 0.3)), [(0.35, a), (0.65, b)]), c, n.map(h, 0.25, 0.75, 1, 0)); o = n.map(ao(n, 0.05), 0.3, 0.95, 1, 0); return dict(col=n.mix(q, '#1c1a17', n.mul(o, 0.55)), gloss=n.map(h, 0.2, 0.9, 0.05, 0.35), bump=n.bump(h, 0.0035))
    return mat(name, make=make)
def cloth(name, a, b, c='#4c4a46', weave=0.0022):
    def make(n):
        w = n.mul(n.wave(weave, 'X'), n.wave(weave, 'Z')); w = n.add(w, n.mul(n.wave(weave, 'Y'), 0.5)); k = n.noise(0.05, 4); s = n.noise(0.0035, 3); o = n.map(ao(n, 0.05), 0.3, 0.95, 1, 0); q = n.mix(n.ramp(n.add(n.mul(k, 0.55), n.mul(s, 0.45)), [(0.32, a), (0.68, b)]), c, n.mul(o, 0.75)); return dict(col=q, gloss=0.05, bump=n.bump(n.add(n.mul(w, 0.25), n.mul(k, 0.6)), 0.004))
    return mat(name, make=make)
def cushion(name, size, at, m, puffy=0.022, rot=(0, 0, 0), pipe=None):
    """a filled cushion with a seam all round; the light one's a rounded block"""
    sx, sy, sz = size; o = box(name, size, m, (0, 0, 0), r=min(size) * 0.36, seg=8, lo=1); k = LOW[o.name]
    def fat(P):
        q = P / (np.array(size) / 2); e = [np.clip(1 - np.abs(q[:, i]) ** 3, 0, 1) for i in range(3)]; ax = int(np.argmin(size)); i, j = [a for a in range(3) if a != ax]; return ax, q, e[i] * e[j]
    for w in (o, k):
        P = pts(w); ax, q, f = fat(P); P[:, ax] += np.sign(q[:, ax]) * f * puffy; w is o and P.__setitem__((slice(None), ax), P[:, ax] + (noise(P * 9 + at[0] * 7, 1.0, 5, 3) - 0.0) * 0.004); setpts(w, P)
    return place(o, at, rot)
@thing('op-cornersofa', set='sandybay', tex=384, tris=820, cage=0.02, view=(150, 24), origin=(0, 0, 0))
def cornersofa():      # Nan's corner sofa on the deck: grey rattan, pale cushions. Its corner's at 0, 0: 2.3 m along -x, 1.7 m along +y (you sit facing +y on the long side, -x on the short)
    w = rattan('rat'); wt = rattan('ratT', sideways=True); c = cloth('cush', '#a9abad', '#c3c4c4'); b = cloth('cushb', '#9a9c9f', '#b3b5b7'); al = mat('foot', '#1d1e20', 0.4); la, lb, D, T = 2.3, 1.7, 0.8, 0.15
    B = lambda nm, x0, x1, y0, y1, z0, z1, m=w, r=0.018: box(nm, (x1 - x0, y1 - y0, z1 - z0), m, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), r=r, seg=4, lo=0)
    B('baseA', -la + T * 0.5, -T * 0.5, T * 0.5, D, 0.045, 0.375); B('baseB', -D, -T * 0.5, D - 0.02, lb - T, 0.045, 0.375); B('backA', -la, 0, 0, T, 0.045, 0.735); B('backB', -T, 0, T, lb, 0.045, 0.735); B('armA', -la, -la + T, T - 0.01, D + 0.005, 0.045, 0.62); B('armB', -D - 0.005, -T + 0.01, lb - T, lb, 0.045, 0.62)
    for nm, x0, x1, y0, y1, z in (('ra', -la - 0.006, 0.006, -0.006, T + 0.006, 0.735), ('rb', -T - 0.006, 0.006, T, lb + 0.006, 0.735), ('rc', -la - 0.006, -la + T + 0.006, T, D + 0.011, 0.62), ('rd', -D - 0.011, -T, lb - T - 0.006, lb + 0.006, 0.62)): B(nm, x0, x1, y0, y1, z - 0.012, z + 0.012, mat('cap', '#565a5f', 0.3, texel=0.8), 0.006)
    for x, y in ((-la + 0.06, 0.06), (-la + 0.06, D - 0.05), (-D + 0.03, D + 0.0), (-0.06, 0.06), (-D + 0.05, lb - 0.05), (-0.06, lb - 0.05)): B('ft', x - 0.022, x + 0.022, y - 0.022, y + 0.022, 0, 0.05, al, 0.003)
    n = 3; W = (la - T - D) / n; h = 0.13; z = 0.375 + h / 2
    for i in range(n): x = -la + T + W * (i + 0.5); cushion('sa%d' % i, (W - 0.012, D - T - 0.02, h), (x, T + (D - T) / 2 + 0.005, z), c, 0.016); cushion('ba%d' % i, (W - 0.02, 0.15, 0.42), (x, T + 0.085, 0.66), b, 0.028, (12, 0, 0))
    cushion('sc', (D - T - 0.01, D - T - 0.01, h), (-T - (D - T) / 2 + 0.003, T + (D - T) / 2, z), c, 0.016); cushion('bc', (D - T - 0.10, 0.15, 0.42), (-T - (D - T) / 2 - 0.03, T + 0.085, 0.66), b, 0.028, (12, 0, 0)); L = lb - T - D
    cushion('sb', (D - T - 0.02, L - 0.012, h), (-T - (D - T) / 2 - 0.005, D + L / 2, z), c, 0.016); cushion('bb', (0.15, L + 0.30, 0.42), (-T - 0.085, D + L / 2 - 0.16, 0.66), b, 0.028, (0, 12, 0))
@thing('op-decktable', set='sandybay', tex=192, tris=150, cage=0.012, view=(28, 26), origin=(0, 0, 0))
def decktable():      # its table: grey rattan sides, a slatted grey top with a dark frame; 80 x 70, 42 cm up
    w = rattan('rat'); t = timber('slt', '#5b5d60', '#74777a', '#8c8f91', 'Y', 0.2); f = mat('cap', '#46494d', 0.35); X, Y = 0.40, 0.35
    for s in (-1, 1): box('apx%d' % s, (0.70, 0.030, 0.16), w, (0, s * 0.310, 0.305), r=0.004, lo=0); box('apy%d' % s, (0.030, 0.60, 0.16), w, (s * 0.360, 0, 0.305), r=0.004, lo=0)
    for sx in (-1, 1):
        for sy in (-1, 1): box('leg', (0.060, 0.060, 0.385), w, (sx * 0.350, sy * 0.300, 0.1925), r=0.006, lo=0)
    for s in (-1, 1): box('fx%d' % s, (2 * X, 0.040, 0.030), f, (0, s * (Y - 0.020), 0.405), r=0.004, lo=0); box('fy%d' % s, (0.040, 2 * Y - 0.08, 0.030), f, (s * (X - 0.020), 0, 0.405), r=0.004, lo=0)
    n = 8; W = (2 * X - 0.08) / n; L = [box('sl%d' % i, (W - 0.007, 2 * Y - 0.078, 0.020), t, (-X + 0.04 + W * (i + 0.5), 0, 0.4085), r=0.003) for i in range(n)]; light(L[0], box('sl_lo', (2 * X - 0.08, 2 * Y - 0.08, 0.020), t, (0, 0, 0.4085))); LOW.pop('sl_lo', None); [onto(o) for o in L[1:]]

# ---- the gate, posts and signs
@thing('op-gate', set='sandybay', tex=192, tris=170, cage=0.006, view=(24, 8), origin=(0, 0, 0))
def gate():      # the garden gate: grey-stained boards on a ledged and braced back (behind), black strap hinges, a ring latch; 1.03 wide, hung at x 0, its boards' face to the front
    t = timber('gt', '#54565a', '#6d7074', '#85888c', 'Z', 0.12, grey=0.35); tb = timber('gtb', '#4a4c50', '#606368', '#777a7f', 'X', 0.12, grey=0.35); k = mat('blkm', '#17181a', 0.4); n = 8; W = 1.03 / n; H = 0.95
    for i in range(n): u = (i + 0.5) / n; h = H + 0.085 * math.sin(u * math.pi); box('b%d' % i, (W - 0.016, 0.020, h), t, (u * 1.03, -0.012, 0.055 + h / 2), r=0.002, lo=0)
    for z in (0.24, 0.84): box('ledge', (1.00, 0.030, 0.085), tb, (0.515, 0.012, z), r=0.003, lo=0)
    o = box('brace', (1.05, 0.026, 0.075), tb, (0, 0.012, 0), r=0.003, lo=0); place(o, (0.515, 0, 0.54), (0, -math.degrees(math.atan2(0.52, 0.92)), 0))
    for z in (0.24, 0.84): a = [(0, -0.020), (0.02, -0.024), (0.40, -0.012), (0.43, -0.018), (0.46, 0), (0.43, 0.018), (0.40, 0.012), (0.02, 0.024), (0, 0.020)]; slab('hin', a, 0.005, k, (0.005, -0.0250, z), bevel=0.001, seg=2, lo=0); [onto(ball('hb', 0.006, k, (x, -0.0275, z), (1, 0.5, 1), sub=2)) for x in (0.06, 0.18, 0.32)]; cyl('pin', 0.011, 0.011, 0.055, k, (-0.004, -0.022, z - 0.0275), seg=20, lo=5)
    box('latch', (0.050, 0.006, 0.120), k, (0.955, -0.025, 0.86), r=0.002, lo=0); place(torus('ring', 0.030, 0.0048, k, seg=48, side=10, lo=(10, 4)), (0.955, -0.034, 0.835), (82, 0, 0)); rod('bolt', (0.90, 0.034, 0.86), (1.07, 0.034, 0.86), 0.007, k, lo=4)
@thing('op-gatepost', set='sandybay', tex=128, tris=60, cage=0.006, view=(30, 10), origin=(0, 0, 0))
def gatepost():      # 10 cm square, 1.15 m, a sloped cap; ivy starting up it
    t = timber('gp', '#4c4e52', '#63666a', '#7a7d81', 'Z', 0.12, grey=0.35); box('post', (0.100, 0.100, 1.09), t, (0, 0, 0.545), r=0.004, lo=0); box('capb', (0.136, 0.136, 0.022), t, (0, 0, 1.101), r=0.003, lo=0); same(mesh('cap', [(-.066, -.066, 1.112), (.066, -.066, 1.112), (.066, .066, 1.112), (-.066, .066, 1.112), (0, 0, 1.152)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], t))
    p = Plant(41); g = p.g
    for a, z, l in ((0.3, 0.0, 0.26), (0.9, 0.10, 0.26), (0.1, 0.24, 0.24), (1.8, 0.02, 0.24), (0.6, 0.40, 0.20), (1.5, 0.22, 0.20), (2.4, 0.0, 0.2)): s = math.sin(a) > 0.55 and a > 1.2; o = np.array((1.0, 0, 0)) if s else np.array((0, -1.0, 0)); q = o * 0.060 + (np.array((0, 0.03 * math.cos(a * 5), z)) if s else np.array((0.03 * math.cos(a * 5), 0, z))); p.spray('ivy', q, (0.25 * math.cos(a * 7) * (0 if s else 1), 0.25 * math.cos(a * 7) * (1 if s else 0), 1) + o * 0.10, o, l, l * 0.8, o * 0.8 + (0, 0, 0.4), droop=0.05)
    plant('op-gatepost', p)
@thing('op-santapost', set='sandybay', tex=128, tris=110, cage=0.006, view=(20, 8), origin=(0, 0, 0))
def santapost():      # SANTA PLEASE STOP HERE's board and post: a striped stick, a board 84 x 44 (its middle 1.05 up, its face at y = -0.028: the game writes on it), snow along its top
    st = mat('candy', make=lambda n: (lambda x, y, z: (lambda s: dict(col=n.mix('#f4f1ea', '#c3141c', s), gloss=0.5))(n.map(n.math('SINE', n.add(n.mul(z, 42), n.math('ARCTAN2', y, x))), -0.1, 0.1)))(*n.xyz())); light(cyl('post', 0.026, 0.026, 1.24, st, (0, 0.004, 0), seg=32), place(lathe('post_lo', [(0.026, 0), (0.026, 1.24), (0, 1.24)], st, 7, None), (0, 0.004, 0))); ball('knob', 0.040, mat('gold', '#d9a32c', 0.7, True), (0, 0.004, 1.295), sub=4, lo=1)
    w = timber('brd', '#8d1a1e', '#a92328', '#bb3a3a', 'X', 0.3); box('board', (0.840, 0.020, 0.440), w, (0, -0.017, 1.05), r=0.005, lo=0); sn = mat('snow', make=lambda n: dict(col=n.mix('#ffffff', '#c9d8ea', n.map(ao(n, 0.03), 0.3, 0.9, 1, 0)), gloss=0.25, bump=n.bump(n.noise(0.006, 4), 0.0015)))
    f = lambda U, V: (lambda a: ((U - 0.5) * 0.85, -0.017 + np.cos(a) * 0.024, 1.268 + np.sin(a) * (0.022 + 0.010 * np.sin(U * 17) + 0.006 * np.sin(U * 41)) * np.clip(np.minimum(U, 1 - U) * 14, 0.15, 1) - np.maximum(0, -np.sin(a)) * 0))((1 - V) * (math.pi + 1.4) - 0.7); grid('snow', f, 120, 20, sn, lo=(10, 4), smooth=180)
    for x in (-1, 1): [onto(ball('scr', 0.007, mat('gold', '#d9a32c', 0.7, True), (x * 0.395, -0.028, z), (1, 0.4, 1), sub=2)) for z in (0.86, 1.22)]
@thing('op-stake', set='sandybay', tex=64, tris=30, cage=0.004, view=(20, 10), origin=(0, 0, 0))
def stake():      # a little board on a stake: 64 x 18 cm, its middle 1.0 up, its face at y = -0.024 (the game writes on it)
    t = timber('sk', '#5d4128', '#7d5a38', '#977249', 'Z', 0.15, grey=0.3); box('stake', (0.045, 0.024, 1.07), t, (0, 0.002, 0.535), r=0.003, lo=0); box('board', (0.640, 0.014, 0.180), timber('sb', '#c9c4b6', '#dcd8cc', '#ebe8de', 'X', 0.25), (0, -0.017, 1.0), r=0.003, lo=0); [onto(ball('sc', 0.005, ST(), (0, -0.024, z), (1, 0.4, 1), sub=2)) for z in (0.93, 1.07)]
@thing('op-greenframe', set='sandybay', tex=64, tris=100, cage=0.006, view=(24, 10), origin=(0, 0, 0))
def greenframe():      # what The Green's sign (1.2 x 0.4, its middle 1.0 up) is set in: two posts with ball tops, a frame round it, both sides the same
    m = BLK()
    for s in (-1, 1): box('p%d' % s, (0.060, 0.060, 1.27), m, (s * 0.645, 0, 0.635), r=0.004, lo=0); ball('b%d' % s, 0.036, m, (s * 0.645, 0, 1.298), sub=3, lo=1); box('side%d' % s, (0.022, 0.066, 0.44), m, (s * 0.604, 0, 1.0), r=0.003, lo=0)
    for z in (0.792, 1.208): box('r%.1f' % z, (1.23, 0.070, 0.026), m, (0, 0, z), r=0.004, lo=0)
@thing('op-steplight', set='sandybay', tex=64, tris=30, cage=0.004, view=(25, -8), origin=(0, 0, 0))
def steplight():      # a little hooded light on the wall, shining down: its middle at z 0
    m = BLK(); box('body', (0.140, 0.026, 0.072), m, (0, -0.013, 0), r=0.004, lo=0); box('hood', (0.140, 0.034, 0.018), m, (0, -0.043, 0.027), r=0.004, lo=0); twin(box('lens', (0.112, 0.012, 0.030), mat('ln', make=lambda n: dict(col=n.ramp(n.xyz()[2], [(0.0, '#fffdf4'), (1, '#ffe9bd')]), gloss=0.5)), (0, -0.030, -0.004)))

# ---- pots, and what's in them
def pot(name, P, m, seg=20, inner=None):
    """a pot turned from its outline P (outside only, bottom to rim), with a rolled rim and earth in it"""
    R, H = P[-1]; light(lathe(name, [(0, 0)] + P + [(R - 0.018, H), (R - 0.022, H - 0.045), (0, H - 0.045)], m, 96, None), lathe(name + '_lo', [P[0], *P[1:], (R - 0.020, H), (R - 0.022, H - 0.045)], m, seg, None)); so = mat('earth', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5, 0.7), [(0.3, '#1e140d'), (0.6, '#3b2a1c'), (0.8, '#5b4632')]), gloss=0.03, bump=n.bump(n.noise(0.012, 5), 0.01)))
    light(lathe('soil', [(0, H - 0.038), (R - 0.02, H - 0.045)], so, 48, None), lathe('soil_lo', [(R - 0.021, H - 0.044), (0, H - 0.038)], so, max(6, seg // 2), None))
def leafball(p, c, r, n, keys=('laurel1', 'laurel2'), body='box', size=0.30, L=0.15, sub=3, seed=3, lift=0.5):
    """a clipped ball of leaves: a rounded body and sprigs just breaking out of it"""
    c = np.asarray(c, 'f8'); V, F = ico(sub, c, (r, r, r * 0.97), 0.05, 0.25, seed); p.lump(V, F, body, size, V - c); g = p.g
    for d in spots(n, g, -0.98, 0.98):
        t = np.array((0, 0, 1.0)) - d * d[2]; t = t / np.linalg.norm(t) if np.linalg.norm(t) > 0.2 else np.array((1.0, 0, 0)); sd = np.cross(d, t); a = g.normal(0, 0.9); t = t * math.cos(a) + sd * math.sin(a); l = L * g.uniform(0.8, 1.25); p.spray(keys[int(g.integers(len(keys)))], c + d * r * 0.95 - t * l * 0.35, t + d * g.uniform(0.3, 0.75) * lift * 2, d, l, l, d, droop=0.08, fold=0.12)
@thing('op-baytree', set='sandybay', tex=128, tris=320, cage=0.008, view=(24, 8), origin=(0, 0, 0))
def baytree():      # a clipped bay on a stem in a ribbed charcoal pot, a red bow round the stem; 1.45 m
    m = mat('potm', make=lambda n: (lambda x, y, z: (lambda f, g: dict(col=n.mix(n.ramp(n.add(n.mul(f, 0.6), n.mul(g, 0.4)), [(0.3, '#34363a'), (0.7, '#4c4f54')]), '#7d8078', n.mul(n.map(z, 0.0, 0.16, 1, 0), n.map(g, 0.4, 0.7, 0, 0.45))), gloss=0.15, bump=n.bump(n.add(n.mul(n.math('SINE', n.mul(z, 230)), n.mul(n.map(z, 0.06, 0.08), n.map(z, 0.385, 0.405, 0.35, 0))), n.mul(f, 0.3)), 0.004)))(n.noise(0.02, 5), n.noise(0.08, 3)))(*n.xyz()))
    pot('pot', [(0.185, 0), (0.200, 0.02), (0.232, 0.41), (0.250, 0.42), (0.252, 0.49), (0.244, 0.50)], m, 18); rb = mat('bow', make=lambda n: dict(col=n.mix('#b4141c', '#7d0c13', n.map(ao(n, 0.03), 0.3, 0.9, 1, 0)), gloss=0.35, bump=n.bump(n.wave(0.0015, 'Z'), 0.0003)), texel=1.2); z = 0.72
    onto(torus('band', 0.026, 0.012, rb, (0, 0, z), seg=32, side=8)); 
    for s in (-1, 1): ribbon('loop%d' % s, [(0, -0.030, z), (s * 0.045, -0.050, z + 0.050), (s * 0.115, -0.045, z + 0.045), (s * 0.110, -0.030, z - 0.010), (s * 0.030, -0.034, z - 0.012), (0, -0.032, z)], 0.046, rb, up=(0, 0.35, 1), n=8, lon=1, thick=0.002); ribbon('tail%d' % s, [(0, -0.034, z), (s * 0.030, -0.046, z - 0.080), (s * 0.055, -0.040, z - 0.170), (s * 0.070, -0.052, z - 0.250)], 0.044, rb, up=(1, 0, 0.15 * s), n=8, lon=1, thick=0.002)
    ball('knot', 0.022, rb, (0, -0.042, z), (1.1, 0.8, 1), sub=3, lo=1); p = Plant(21); p.tube([(0, 0, 0.45), (0.006, 0.004, 0.70), (0, 0, 0.98)], (0.024, 0.021, 0.020), side=6); leafball(p, (0, 0, 1.15), 0.292, 58, L=0.13)
    for i in range(5): a = i * 1.257 + 0.2; p.spray('ivy', (math.cos(a) * 0.235, math.sin(a) * 0.235, 0.510), (math.cos(a) * 0.42, math.sin(a) * 0.42, -1), (math.cos(a), math.sin(a), 0.4), 0.19 + 0.05 * math.sin(i * 2.1), 0.13, (math.cos(a) * 0.7, math.sin(a) * 0.7, 0.5), droop=0.05)
    plant('op-baytree', p)
@thing('op-rose', set='sandybay', tex=128, tris=420, cage=0.006, view=(24, 8), origin=(0, 0, 0))
def rose():      # a standard rose in a grey pot, still in flower at Christmas: cream and white; 1.42 m
    m = mat('potg', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.03, 5), [(0.3, '#55585b'), (0.7, '#74777a')]), '#8f9187', n.map(n.noise(0.07, 3), 0.5, 0.75, 0, 0.5)), gloss=0.12, bump=n.bump(n.noise(0.01, 4), 0.001))); pot('pot', [(0.118, 0), (0.124, 0.012), (0.150, 0.275), (0.163, 0.285), (0.165, 0.332), (0.158, 0.34)], m, 14)
    rod('cane', (0.022, 0.012, 0.30), (0.022, 0.012, 1.02), 0.006, timber('cane', '#8a6d3c', '#a98a52', '#c0a268', 'Z'), lo=4); [box('tie%.1f' % z, (0.052, 0.034, 0.012), mat('tie', '#2f6a35', 0.3), (0.010, 0.006, z), r=0.003, lo=0) for z in (0.55, 0.88)]
    c = np.array((0, 0, 1.18)); g = np.random.default_rng(5); D = [d for d in spots(13, g, -0.45, 0.95)]
    for i, d in enumerate(D):
        q = '#fbf6e6' if i % 3 else '#f6e3a2'; e = '#eed9a0' if i % 3 else '#e2b75c'; r = 0.040 * g.uniform(0.8, 1.15)
        pm = mat('ros%d' % (i % 3 == 0), make=lambda n, q=q, e=e: dict(col=n.mix(q, e, n.map(ao(n, 0.012), 0.25, 0.85, 1, 0)), gloss=0.2)); h = c + d * 0.250; o = light(ball('head%d' % i, r * 0.62, pm, sub=2), lathe('head%d_lo' % i, [(0.35 * r, -0.30 * r), (1.05 * r, 0.22 * r), (0.55 * r, 0.62 * r), (0, 0.44 * r)], pm, 6, None, 180)); L = []
        for k, (rr, nn, tl) in enumerate(((0.38, 3, 1.35), (0.62, 5, 1.0), (0.92, 6, 0.55))):
            for j in range(nn): a = j / nn * TAU + k * 0.7; L.append(grid('pt', lambda U, V, a=a, rr=rr, tl=tl: (lambda w, v: (np.cos(a + w) * rr * r * (0.35 + v * np.cos(tl) * 0.9 + 0.12), np.sin(a + w) * rr * r * (0.35 + v * np.cos(tl) * 0.9 + 0.12), -0.15 * r + v * r * np.sin(tl) * 0.85 - 0.06 * r * (np.abs(U - 0.5) * 2) ** 2))((U - 0.5) * (TAU / nn * 1.35), V), 8, 6, pm)); onto(L[-1])
        R = Vector((0, 0, 1)).rotation_difference(Vector(d)).to_euler(); R = [math.degrees(x) for x in R]; [place(x, tuple(h), R) for x in (o, *L)]
    p = Plant(22); p.tube([(0, 0, 0.29), (-0.006, 0.004, 0.62), (0, 0, 1.02)], (0.013, 0.011, 0.011), side=5); V, F = ico(2, c, (0.17, 0.17, 0.155), 0.2, 0.2, 3); p.lump(V, F, 'dark', 0.4, V - c); crown(p, [((0, 0, 1.18), (0.215, 0.215, 0.195))], ['laurel2', 'laurel1'], 0.150, 62, 6, lift=0.8, lo=-0.95, mid=(0, 0, 1.12)); plant('op-rose', p)

# ---- Canvey's palm trees: cordylines
def swords(p, c, n, L, w, seed, hang=6, spread=1.0):
    """a head of sword leaves round c: the middle ones straight up, the outside ones arching over, old brown ones hanging under"""
    g = np.random.default_rng(seed); c = np.asarray(c, 'f8')
    for i in range(n + hang):
        a = i * 2.39996 + g.uniform(-0.15, 0.15); o = np.array((math.cos(a), math.sin(a), 0)); old = i >= n; t = (i + 0.5) / n if not old else 1.0; e = 1.50 - 1.45 * t ** 0.8 * spread if not old else -0.35 - g.uniform(0, 0.5); d = o * math.cos(e) + np.array((0, 0, math.sin(e))); l = L * g.uniform(0.85, 1.12) * (0.80 + 0.2 * math.sin(t * math.pi) if not old else 0.62); u0 = 0.68 if old else (0, 0.34)[i % 5 == 4]
        nn = np.cross(np.cross(d, (0, 0, 1.0)) if abs(d[2]) < 0.98 else np.array((1.0, 0, 0)), d); p.strap('sword', c + o * 0.02 + (0, 0, (0.05 if not old else -0.05) - 0.04 * t), d, nn, l, w * (0.8 if old else 1), (u0 + 0.02, u0 + (0.30 if old else 0.32)), 3 if not old else 2, (0.35 + 0.75 * t) if not old else 0.35, (0.75, 1.0, 0.7, 0) if not old else (0.8, 1, 0), out=o * 0.55 * t + (0, 0, 0.9 - 0.3 * t), fold=0.18)
@thing('op-palm-1', set='sandybay', tex=64, leafy=True, view=(20, 6))
def palm1():      # a cordyline with one head on a 1.6 m trunk; 2.3 m
    p = Plant(31); p.tube([(0, 0, 0), (0.01, 0, 0.12), (0.03, 0.01, 0.8), (0.02, 0.0, 1.62)], (0.115, 0.082, 0.070, 0.062), side=8, u=(0.52, 0.98)); swords(p, (0.02, 0, 1.62), 44, 0.74, 0.062, 4, 12); plant('op-palm-1', p)
@thing('op-palm-2', set='sandybay', tex=64, leafy=True, view=(20, 6))
def palm2():      # an older one, forked, two heads and a young shoot at its foot; 2.8 m
    p = Plant(32); f = np.array((0.02, 0.0, 1.15)); p.tube([(0, 0, 0), (0.01, 0, 0.14), (0.03, 0.02, 0.7), tuple(f)], (0.130, 0.092, 0.080, 0.078), side=8, u=(0.52, 0.98))
    for q, n, s, L in (((0.26, 0.06, 1.98), 34, 6, 0.74), ((-0.24, -0.08, 1.72), 30, 8, 0.70)): q = np.array(q); p.tube([tuple(f - (0, 0, 0.06)), tuple(f + (q - f) * (0.55, 0.55, 0.42)), tuple(q)], (0.066, 0.058, 0.052), side=6, u=(0.52, 0.98)); swords(p, q, n, L, 0.060, s, 8)
    swords(p, (0.17, -0.10, 0.06), 10, 0.46, 0.045, 9, 0, 0.8); plant('op-palm-2', p)

# ---- THE SHEDS. One picture (cladding, the walls' insides, felt shingles, a window, floorboards, trim), and the shed's put together from it, each bit of wall wearing the same few boards
SHEDPIC = 'op-shedpic'; REG = {'clad': (0, 0, 0.40, 0.95, 1.05, 1.95), 'inside': (0.40, 0, 0.70, 0.56, 1.05, 1.95), 'floor': (0.40, 0.56, 0.70, 0.95, 1.0, 1.0), 'roof': (0.70, 0, 1, 0.34, 1.0, 1.1), 'pane': (0.70, 0.34, 1, 0.72, 0.42, 0.54), 'plank': (0.70, 0.72, 1, 0.95, 1.0, 0.32), 'trim': (0, 0.95, 1, 1, 2.4, 0.10)}
@thing(SHEDPIC, set='skip', tex=512, tris=2, cage=0.05, ao=0.85, view=(0, 89), origin=(0, 0, 0))
def shedpic():
    B = lambda nm, u0, v0, u1, v1, z0, z1, m, r=0.0015: onto(box(nm, (u1 - u0, v1 - v0, z1 - z0), m, ((u0 + u1) / 2 - 0.5, (v0 + v1) / 2 - 0.5, (z0 + z1) / 2), r=r, seg=3)); g = np.random.default_rng(3)
    q = lambda nm: mesh(nm, [(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [(0, 1, 2, 3)], mat('gap', '#101112', 0.05), 180); light(q('ground'), q('ground_lo'))
    def board(nm, a, b, c, along, wear, splash=False, gloss=0.16):
        def make(n):
            x, y, z = n.xyz(); k = (1, 0.05, 1) if along == 'Y' else (0.05, 1, 1); q = n.scale(n.obj(), k); r = n.new('ShaderNodeObjectInfo').outputs['Random']; g = n.noise(0.006, 5, 0.65, at=q, distort=0.5); f = n.noise(0.0016, 3, at=q); e = n.noise(0.05, 4); c0 = n.mix(n.ramp(n.add(n.mul(g, 0.6), n.mul(n.noise(0.03, 3, at=q), 0.4)), [(0.32, a), (0.5, b), (0.7, c)]), a, n.mul(r, 0.35)); o = n.map(ao(n, 0.010), 0.35, 0.95, 1, 0)
            c0 = n.mix(c0, '#a59f92', n.mul(n.map(n.noise(0.012, 5, 0.7), 0.58, 0.72), wear)); c0 = n.mix(c0, '#14130f', n.mul(o, 0.7))
            if splash: w = n.map(n.add(y, n.mul(e, 0.12)), -0.47, -0.36, 1, 0); c0 = n.mix(c0, n.ramp(n.noise(0.008, 4), [(0.3, '#5d5a45'), (0.7, '#827c69')]), n.mul(w, 0.62)); c0 = n.mix(c0, '#1f2021', n.mul(n.map(y, 0.36, 0.445), 0.5))
            return dict(col=c0, gloss=gloss, bump=n.bump(n.add(n.mul(g, 0.55), n.mul(f, 0.45)), 0.0016))
        return mat(nm, make=make)
    cl = board('cl', '#5b6066', '#6d7278', '#7e8389', 'Y', 0.12, True); W = 0.40 / 7; nail = steel('nail', '#8f9396', 0.4)
    for i in range(7):
        u = i * W; j = g.uniform(-1, 1) * 0.0008; B('cl%d' % i, u + 0.0022, 0, u + W - 0.0022, 0.95, 0.0, 0.014 + j, cl, 0.0025)
        for v in (0.035, 0.50, 0.915): [onto(ball('n', 0.0021, nail, (u + W * q - 0.5, v - 0.5, 0.0142 + j), (1, 1, 0.4), sub=2)) for q in (0.24, 0.76)]
    ins = board('ins', '#8d6d47', '#a98658', '#c2a06f', 'Y', 0.0); st = board('stud', '#9a7850', '#b89566', '#cfae7e', 'Y', 0.0); W = 0.30 / 7
    for i in range(7): B('in%d' % i, 0.40 + i * W + 0.001, 0, 0.40 + (i + 1) * W - 0.001, 0.56, 0, 0.006, ins, 0.0008)
    for u in (0.40 + 0.010, 0.55): B('st', u - 0.0085, 0, u + 0.0085, 0.56, 0.004, 0.024, st, 0.0012)
    for v in (0.012, 0.285, 0.548): B('ra', 0.40, v - 0.011, 0.70, v + 0.011, 0.004, 0.018, board('rail', '#957248', '#b18c5c', '#c8a674', 'X', 0.0), 0.0012)
    fl = board('fl', '#6b5238', '#86694a', '#a0815c', 'Y', 0.25, gloss=0.1); W = 0.30 / 8
    for i in range(8): B('fl%d' % i, 0.40 + i * W + 0.0009, 0.56, 0.40 + (i + 1) * W - 0.0009, 0.95, 0, 0.008, fl, 0.0008)
    def felt(n): f = n.noise(0.0016, 3, 0.8); e = n.noise(0.03, 4); r = n.new('ShaderNodeObjectInfo').outputs['Random']; c = n.ramp(f, [(0.3, '#26282b'), (0.55, '#3b3e42'), (0.75, '#5a5d61')]); c = n.mix(c, '#4b4f3a', n.mul(n.map(e, 0.52, 0.72), 0.55)); c = n.mix(c, '#17181a', n.mul(r, 0.35)); return dict(col=n.mix(c, '#0c0c0d', n.mul(n.map(ao(n, 0.012), 0.35, 0.95, 1, 0), 0.7)), gloss=0.05, bump=n.bump(n.add(n.mul(f, 0.6), n.mul(e, 0.4)), 0.002))
    fe = mat('felt', make=felt); rows, cols = 7, 5; H = 0.34 / rows; W = 0.30 / cols
    for j in range(rows + 1):
        for i in range(-1, cols + 1):
            u0 = 0.70 + (i + (j % 2) * 0.5) * W; a, b = max(0.70, u0 + 0.0011), min(1.0, u0 + W - 0.0011)
            if b - a < 0.004 or not ((j + 0.36) * H + H * 0.62 < 0.352 or j < rows): continue
            z = 0.004 + g.uniform(0, 0.0012); o = box('sh', (b - a, H * 1.25, 0.0045), fe, (0, 0, 0), r=0.0008, seg=2); onto(place(o, ((a + b) / 2 - 0.5, min(0.34, (j + 0.36) * H) - 0.5 + 0.0, z + 0.0035), (4.0, 0, 0)))
    pic = svg('op-shedwin', 420, 540, '<defs><linearGradient id="s" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#c7d8e6"/><stop offset=".45" stop-color="#7f97a8"/><stop offset="1" stop-color="#3f4c55"/></linearGradient><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f3ece0"/><rect width="12" height="24" fill="#b3242b" opacity=".55"/><rect width="24" height="12" fill="#b3242b" opacity=".55"/></pattern></defs><rect width="420" height="540" fill="#20262a"/><rect y="430" width="420" height="16" fill="#7a5a38"/><g><path d="M66 430l-9-62h64l-9 62z" fill="#b2623c"/><path d="M88 372c-34-22-38-58-22-86 8 24 18 30 22 48 2-30 12-52 34-60 4 34-6 70-30 98z" fill="#4f7d3c"/><path d="M172 430v-74h46v74z" fill="#c9d3d3" opacity=".75"/><rect x="170" y="344" width="50" height="14" rx="4" fill="#c23a33"/><path d="M176 428v-44h38v44z" fill="#8d7a52"/><path d="M268 430l-8-52h84l-8 52z" fill="#5c6f7d"/><path d="M344 392c34 2 34 26-6 26M262 386l-34-20" stroke="#5c6f7d" stroke-width="9" fill="none"/></g><path d="M0 0h150c-6 90-40 160-108 214-20 16-34 22-42 24z" fill="url(#g)"/><path d="M420 0H270c6 90 40 160 108 214 20 16 34 22 42 24z" fill="url(#g)"/><rect width="420" height="540" fill="url(#s)" opacity=".34"/><path d="M40 540L250 0h70L110 540zM170 540L380 0h22L192 540z" fill="#fff" opacity=".13"/>')
    onto(grid('pane', lambda U, V: (0.70 + U * 0.30 - 0.5, 0.34 + V * 0.38 - 0.5, U * 0 + 0.002), 1, 1, mat('pane', make=lambda n: dict(col=n.img(pic)[0], gloss=0.85)))); tr = board('tr', '#24262a', '#2f3236', '#3d4045', 'X', 0.08, gloss=0.25); try_ = board('trv', '#24262a', '#2f3236', '#3d4045', 'Y', 0.08, gloss=0.25)
    B('mv', 0.85 - 0.010, 0.34, 0.85 + 0.010, 0.72, 0, 0.014, try_, 0.002); B('mh', 0.70, 0.53 - 0.009, 1.0, 0.53 + 0.009, 0, 0.012, tr, 0.002)
    pl = board('pl', '#8f6d45', '#ad8757', '#c6a271', 'X', 0.15); [B('pl%d' % i, 0.70, 0.72 + i * 0.23 / 3 + 0.0006, 1.0, 0.72 + (i + 1) * 0.23 / 3 - 0.0006, 0, 0.008, pl, 0.001) for i in range(3)]; B('trim', 0, 0.9515, 1, 1, 0, 0.012, tr, 0.002)
class Built(Plant):
    """a thing put together out of the bits of a picture (REG)"""
    pic = SHEDPIC
    def __init__(s): s.P, s.N, s.U, s.I = [], [], [], []; s.n = 0; D = np.load(os.path.join(WORK, 'out', s.pic + '.npz'))['v']; s.fit = np.linalg.lstsq(np.c_[D[:, 0], -D[:, 2], np.ones(len(D))], D[:, 6:8], rcond=None)[0]
    def at(s, k, u, v): a, b, c, d, W, H = REG[k]; e = 0.0032; return (np.clip(a + (c - a) * u / W, a + e, c - e) - 0.5, np.clip(b + (d - b) * v / H, b + e, d - e) - 0.5, 1.0)
    def poly(s, k, P, Q):
        """a flat piece: corners P (going anticlockwise as you look at it), Q: where each is on bit k of the picture, in metres"""
        P = np.asarray(P, 'f8'); n = np.cross(P[1] - P[0], P[2] - P[0]); n /= np.linalg.norm(n); m = len(P); s.P.append(P); s.N.append(np.tile(n, (m, 1))); s.U.append(np.array([s.at(k, *q) for q in Q]) @ s.fit); s.I.append(np.array([(s.n, s.n + i, s.n + i + 1) for i in range(1, m - 1)])); s.n += m
    def wall(s, k, o, du, dv, L, H, s0=0.0, t0=0.0, tilt=None):
        """L x H of it from corner o along du and up dv, the bit of picture used again and again; s0, t0: where on it that corner starts"""
        W, G = REG[k][4:]; o, du, dv = (np.asarray(q, 'f8') for q in (o, du, dv)); y = 0.0
        while y < H - 1e-4:
            t = (t0 + y) % G; h = min(H - y, G - t if G - t > 1e-4 else G); t = 0 if G - t < 1e-4 else t; x = 0.0
            while x < L - 1e-4: a = (s0 + x) % W; a = 0 if W - a < 1e-4 else a; w = min(L - x, W - a); P = o + du * x + dv * y; s.poly(k, [P, P + du * w, P + du * w + dv * h, P + dv * h], [(a, t), (a + w, t), (a + w, t + h), (a, t + h)]); x += w
            y += h
    def beam(s, a, b, w, d, up=(0, 0, 1), k='trim', ends=True, skip=(), s0=0.0):
        """a length of trim from a to b: w across (along up), d thick"""
        a, b, up = (np.asarray(q, 'f8') for q in (a, b, up)); L = np.linalg.norm(b - a); f = (b - a) / L; up = up - f * (up @ f); up /= np.linalg.norm(up); o = np.cross(up, f)      # (o: out to the front when f goes to the right)
        o = -o; W, H = REG[k][4:]; w0 = min(1.0, w / H)
        for i, (n, t, wd) in enumerate(((o, up, w), (-o, up, w), (up, -o, d), (-up, -o, d))):
            if i in skip: continue
            c = a + n * (d if i < 2 else w) / 2; r = np.cross(t, n); A, Bq = (a, b) if r @ f > 0 else (b, a); off = n * (d if i < 2 else w) / 2; x = 0.0
            while x < L - 1e-4: ln = min(L - x, W); p = A + off + r * x; s.poly(k, [p - t * wd / 2, p + r * ln - t * wd / 2, p + r * ln + t * wd / 2, p + t * wd / 2], [(s0 % 0.6, 0), (min(W, s0 % 0.6 + ln), 0), (min(W, s0 % 0.6 + ln), min(H, wd)), (s0 % 0.6, min(H, wd))]); x += ln
        if ends:
            for p, n in ((a, -f), (b, f)): r = np.cross(up, n); s.poly(k, [p - r * d / 2 - up * w / 2, p + r * d / 2 - up * w / 2, p + r * d / 2 + up * w / 2, p - r * d / 2 + up * w / 2], [(0, 0), (d, 0), (d, min(H, w)), (0, min(H, w))])
@thing('op-shed', set='sandybay', tex=64, leafy=True, view=(28, 12))
def shed():      # a garden shed, 1.8 wide, 2.25 deep, to walk into: the doorway (0.82 wide, 1.84 high) to the right of the middle, a window to the left. y = 0 is its middle; what it stands on is z 0; its floor 1 cm up
    p = Built(); w, d, eh, rise, T = 1.80, 2.25, 1.95, 0.42, 0.05; X, Y = w / 2, d / 2; dx, dw, dh, wx = 0.306, 0.82, 1.84, -0.54; a0, a1 = dx - dw / 2, dx + dw / 2; Z = np.array((0, 0, 1.0)); r = np.array((1.0, 0, 0)); bk = np.array((0, 1.0, 0))
    # outside
    p.wall('clad', (-X, -Y, 0), r, Z, a0 + X, eh); p.wall('clad', (a1, -Y, 0), r, Z, X - a1, eh, s0=a1 + X); p.wall('clad', (a0, -Y, dh), r, Z, dw, eh - dh, s0=a0 + X, t0=dh); p.wall('clad', (X, -Y, 0), bk, Z, d, eh); p.wall('clad', (X, Y, 0), -r, Z, w, eh); p.wall('clad', (-X, Y, 0), -bk, Z, d, eh)
    for y, s in ((-Y - 0.004, 1), (Y + 0.004, -1)):      # (the gables: the same boards going on up)
        for a, b in ((-X, -0.0), (0.0, X)):
            L = b - a; x = 0.0
            while x < L - 1e-4: u = (a + X + x) % 1.05; ln = min(L - x, 1.05 - u if 1.05 - u > 1e-4 else 1.05); u = 0 if 1.05 - u < 1e-4 else u; q0, q1 = a + x, a + x + ln; h = lambda q: rise * (1 - abs(q) / X); P = [(q0 * s, y, eh), (q1 * s, y, eh), (q1 * s, y, eh + h(q1)), (q0 * s, y, eh + h(q0))]; Q = [(u, 0.9), (u + ln, 0.9), (u + ln, 0.9 + h(q1)), (u, 0.9 + h(q0))]; k = [i for i in range(4) if not (i > 1 and h((q1, q0)[i - 2]) < 1e-6)]; p.poly('clad', [P[i] for i in k], [Q[i] for i in k]); x += ln
    # inside
    i, j = X - T, Y - T; p.wall('inside', (-i, -j, 0), bk, Z, 2 * j, eh); p.wall('inside', (-i, j, 0), r, Z, 2 * i, eh); p.wall('inside', (i, j, 0), -bk, Z, 2 * j, eh); p.wall('inside', (i, -j, 0), -r, Z, i - a1, eh); p.wall('inside', (a0, -j, 0), -r, Z, a0 + i, eh); p.wall('inside', (a1, -j, dh), -r, Z, dw, eh - dh, t0=dh)
    for s in (-1, 1): p.wall('inside', (s * i, -s * j, eh), bk * s, np.array((-s * i, 0, rise * i / X)) / math.hypot(i, rise * i / X), 2 * j, math.hypot(i, rise * i / X) - 0.002)      # (up under the roof: open to the ridge)
    p.poly('inside', [(i, -j, eh), (-i, -j, eh), (0, -j, eh + rise * i / X)], [(0, 0.2), (1.05, 0.2), (0.52, 0.2 + 0.40)]); p.poly('inside', [(-i, j, eh), (i, j, eh), (0, j, eh + rise * i / X)], [(0, 0.2), (1.05, 0.2), (0.52, 0.2 + 0.40)])
    p.wall('floor', (-i, -Y, 0.012), r, bk, 2 * i, Y + j); p.beam((a0 - 0.03, -Y - 0.02, 0.010), (a1 + 0.03, -Y - 0.02, 0.010), 0.020, 0.060, k='plank')
    # the doorway's frame, the corners, the window
    for x in (a0 - 0.002, a1 + 0.002): p.beam((x, -Y - 0.004, 0), (x, -Y - 0.004, dh + 0.02), 0.052, 0.068, up=(1, 0, 0), skip=(), ends=False, s0=x * 3 + 2)
    p.beam((a0 - 0.028, -Y - 0.006, dh + 0.024), (a1 + 0.028, -Y - 0.006, dh + 0.024), 0.056, 0.072); p.beam((a0 - 0.04, -Y - 0.044, dh + 0.056), (a1 + 0.04, -Y - 0.044, dh + 0.056), 0.012, 0.110)
    for x in (-X, X):
        for y in (-Y, Y): p.beam((x, y, 0), (x, y, eh + (0 if y > 0 else 0)), 0.066, 0.066, up=(1, 0, 0), ends=False, s0=abs(x + 2 * y))
    ww, wh, wz = 0.42, 0.54, 1.35; p.poly('pane', [(wx - ww / 2, -Y - 0.010, wz - wh / 2), (wx + ww / 2, -Y - 0.010, wz - wh / 2), (wx + ww / 2, -Y - 0.010, wz + wh / 2), (wx - ww / 2, -Y - 0.010, wz + wh / 2)], [(0, 0), (0.42, 0), (0.42, 0.54), (0, 0.54)]); p.poly('pane', [(wx + ww / 2, -j + 0.008, wz - wh / 2), (wx - ww / 2, -j + 0.008, wz - wh / 2), (wx - ww / 2, -j + 0.008, wz + wh / 2), (wx + ww / 2, -j + 0.008, wz + wh / 2)], [(0, 0), (0.42, 0), (0.42, 0.54), (0, 0.54)])
    for s in (-1, 1): p.beam((wx + s * (ww / 2 + 0.018), -Y - 0.018, wz - wh / 2 - 0.02), (wx + s * (ww / 2 + 0.018), -Y - 0.018, wz + wh / 2 + 0.045), 0.050, 0.040, up=(1, 0, 0), skip=(1,), ends=False); p.beam((wx + s * (ww / 2 + 0.015), -j + 0.010, wz - wh / 2 - 0.04), (wx + s * (ww / 2 + 0.015), -j + 0.010, wz + wh / 2 + 0.04), 0.040, 0.024, up=(1, 0, 0), skip=(0,), ends=False, k='plank')
    p.beam((wx - ww / 2 - 0.043, -Y - 0.020, wz + wh / 2 + 0.022), (wx + ww / 2 + 0.043, -Y - 0.020, wz + wh / 2 + 0.022), 0.048, 0.046, skip=(1,)); p.beam((wx - ww / 2 - 0.075, -Y - 0.050, wz - wh / 2 - 0.022), (wx + ww / 2 + 0.075, -Y - 0.050, wz - wh / 2 - 0.022), 0.032, 0.110)
    for z in (wz - wh / 2 - 0.02, wz + wh / 2 + 0.02): p.beam((wx - ww / 2 - 0.035, -j + 0.012, z), (wx + ww / 2 + 0.035, -j + 0.012, z), 0.040, 0.028, skip=(0,), k='plank')
    # the roof: felt shingles, 10 cm over each side, 20 cm over the door
    f, b, h = -Y - 0.20, Y + 0.10, X + 0.10; sl = math.hypot(X, rise); up = np.array((-X, 0, rise)) / sl; L = h * sl / X; e = 0.050; z0 = eh - 0.10 * rise / X + 0.012
    for s in (-1, 1):
        q = np.array((-s * X, 0, rise)) / sl; n = np.array((s * rise, 0, X)) / sl; o = np.array((s * h, 0, z0)); y0, y1 = (f, b) if s > 0 else (b, f); du = np.array((0, 1.0, 0)) * s; A = o + n * e + (0, y0, 0); p.wall('roof', A, du, q, b - f, L)      # (on top)
        p.wall('plank', o + (0, y1, 0), -du, q, b - f, L)      # (underneath)
        p.beam(o + n * e * 0.5 + (0, f, 0), o + n * e * 0.5 + (0, b, 0), e + 0.012, 0.018, up=n)      # (its edge along the side)
        for y in (f - 0.010, b + 0.010): p.beam(o + (0, y, 0) + n * 0.004 - q * 0.012, o + (0, y, 0) + n * 0.004 + q * (L - 0.002), 0.115, 0.022, up=n, s0=0.3 * (s + 1))      # (the bargeboards)
    top = eh + rise + 0.012 + e * sl / X
    for s in (-1, 1): q = np.array((s * X, 0, -rise)) / sl; n = np.array((s * rise, 0, X)) / sl; a = np.array((0, f, top)) + n * 0.006; P = [a, a + q * 0.13, a + q * 0.13 + (0, b - f, 0), a + (0, b - f, 0)]; p.poly('trim', P if s < 0 else P[::-1], [(0, 0), (0, 0.10), (2.4, 0.10), (2.4, 0)] if s < 0 else [(2.4, 0), (2.4, 0.10), (0, 0.10), (0, 0)]) if False else p.wall('roof', a + q * 0.13 + ((0, 0, 0) if s > 0 else (0, b - f, 0)), (0, s, 0), -q, b - f, 0.13, t0=0.31)
    p.beam((0, f - 0.026, top - 0.23), (0, f - 0.026, top + 0.10), 0.060, 0.030, up=(1, 0, 0), s0=1.1)      # (the finial)
    plant('op-shed', p)

# ---- WHAT'S IN THE SHEDS
def deal(name, w, h, pic, at, base='#c9ad84', rot=(0, 0, 0), gloss=0.12, texel=1.5):
    """a label or a picture stuck on a front (facing -y), its middle at `at`"""
    q = mat(name + '_m', make=lambda n: (lambda p, al: dict(col=n.mix(base, p, al), gloss=gloss))(*n.img(pic)), texel=texel); return onto(place(grid(name, lambda U, V: ((U - 0.5) * w, U * 0, (V - 0.5) * h), 1, 1, q), at, rot))
def card(name, a='#b8976a', b='#cbab7d', c='#a5855a'): return mat(name, make=lambda n: (lambda f, e: dict(col=n.mix(n.mix(n.mix(a, b, n.map(f, 0.35, 0.65)), c, n.mul(n.map(e, 0.5, 0.75), 0.5)), '#6f5739', n.mul(n.map(ao(n, 0.03), 0.35, 0.95, 1, 0), 0.55)), gloss=0.06, bump=n.bump(f, 0.0003)))(n.noise(0.004, 3, at=n.scale(n.obj(), (1, 1, 0.15))), n.noise(0.05, 4)))
def words(k, s, col='#2a2622', sz=92, w=420, h=130): return svg('op-w-' + k, w, h, f'<text x="{w / 2}" y="{h * 0.72}" text-anchor="middle" font-family="Kaushan Script" font-size="{sz}" fill="{col}" transform="rotate(-2 {w / 2} {h / 2})">{s}</text>')
def carton(k, w, d, h, at, label=None, col=None, m=None, wl=0.72):
    """a cardboard box, taped shut, its name in felt pen"""
    x, y, z = at; m = m or card('card' + k); box('cb' + k, (w, d, h), m, (x, y, z + h / 2), r=0.003, lo=0); tp = mat('tape' + k, '#a98a4e', 0.45)
    onto(box('tp' + k, (0.045, d + 0.0012, 0.0012), tp, (x, y, z + h + 0.0004))); onto(box('tq' + k, (0.045, 0.0012, h * 0.26), tp, (x, y - d / 2 - 0.0004, z + h * 0.87)))
    if label: deal('lb' + k, w * wl, w * wl * 130 / 420, words(k, label, col or '#2a2622'), (x, y - d / 2 - 0.0018, z + h * 0.44), '#c1a074')
def paintcan(k, x, y, z, r, h, tin, lab):
    """a tin of paint: a dent or two, a run down its side, its lid pressed on"""
    m = mat('tin' + k, make=lambda n: (lambda px, py, pz: (lambda run: dict(col=n.mix(n.mix(lab, '#f1efe8', n.map(pz, z + h * 0.60, z + h * 0.605)), tin, n.mul(run, n.map(pz, z + h * 0.28, z + h * 0.34))), gloss=0.35))(n.map(n.noise(0.018, 2, at=n.scale(n.obj(), (1, 1, 0.05))), 0.56, 0.60)))(*n.xyz())); st = steel('tinrim', '#b4b7ba', 0.5)
    light(cyl('tb' + k, r, r, h * 0.94, m, (x, y, z), seg=40, bevel=0.002), place(lathe('tb%s_lo' % k, [(r, 0), (r, h)], m, 9, None), (x, y, z))); onto(torus('tr' + k, r, 0.0035, st, (x, y, z + h * 0.94), seg=40, side=8)); onto(torus('ts' + k, r, 0.0025, st, (x, y, z + 0.004), seg=40, side=8))
    light(place(lathe('tl' + k, [(r, 0), (r * 0.93, 0.004), (r * 0.88, -0.002), (r * 0.80, 0.001), (0, 0.001)], mat('lid' + k, make=lambda n: dict(col=n.mix('#b9bcbf', tin, n.map(n.noise(0.02, 3), 0.5, 0.56)), gloss=0.4)), 40, None), (x, y, z + h * 0.955)), place(lathe('tl%s_lo' % k, [(r, 0), (0, 0.0001)], st, 9, None), (x, y, z + h)))
def shelving(w, d, levels, h):
    """home-made: three planks on a frame of battens"""
    m = timber('plk', '#9a7748', '#b8925c', '#cfab74', 'X', 0.1); u = timber('upr', '#8a6a42', '#a88455', '#c09c68', 'Z', 0.1)
    for i, z in enumerate(levels):
        box('sh%d' % i, (w, d, 0.020), m, (0, 0, z - 0.010), r=0.002, lo=0)
        for s in (-1, 1): box('br%d%d' % (i, s), (0.028, d - 0.03, 0.035), u, (s * (w / 2 - 0.035), 0, z - 0.0375), r=0.002, lo=0)
        [onto(ball('sc', 0.003, steel('scr', '#8d8a80', 0.4), (s * (w / 2 - 0.035), y, z + 0.0004), (1, 1, 0.3), sub=2)) for s in (-1, 1) for y in (-0.1, 0.1)]
    for s in (-1, 1): [box('up%d%d' % (s, t), (0.030, 0.030, h), u, (s * (w / 2 - 0.016), t * (d / 2 - 0.016), h / 2), r=0.002, lo=0) for t in (-1, 1)]
@thing('op-shelf-tools', set='sandybay', tex=384, tris=900, cage=0.010, view=(25, 14), origin=(0, 0, 0))
def shelf_tools():      # the shelves in the shed with the drinks fridge: 1.46 wide, 32 cm deep, its planks' tops at 0.43, 0.88 and 1.33
    A, B, C = 0.43, 0.88, 1.33; shelving(1.46, 0.32, (A, B, C), 1.50); rust = mat('rusty', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5, 0.7), [(0.3, '#5a3320'), (0.5, '#7a4a2c'), (0.7, '#8f8272')]), gloss=0.2))
    # below: compost (the mower's parked at the other end)
    cm = svg('op-compost', 500, 360, '<rect width="500" height="360" fill="#3f7a35"/><path d="M0 250c80-40 160-20 250-40s170-30 250 0v150H0z" fill="#4a3526"/><circle cx="410" cy="80" r="46" fill="#f3cf3a"/><g fill="#7fb64c"><path d="M120 250c-8-60 10-90 50-110-2 46-14 84-50 110zM126 250c-30-24-52-26-76-14 20 22 46 26 76 14z"/></g><text x="250" y="110" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="66" fill="#fffbe6">COMPOST</text><text x="250" y="156" text-anchor="middle" font-family="Fredoka" font-size="30" fill="#e8f2d8">for pots and tubs</text>')
    bm = mat('bag', make=lambda n: (lambda q: dict(col=q[0], gloss=0.45, bump=n.bump(n.noise(0.03, 4, distort=0.8), 0.0016)))(n.img(cm))); bagf = lambda U, V: (lambda a, z: (0.44 + np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.55 * 0.26 * (1 - 0.10 * np.abs(2 * V - 1) ** 6), 0.01 + np.sin(a) * 0.115 * np.maximum(0.02, 1 - np.abs(2 * V - 1) ** 5) ** 0.5, z))((U - 0.5) * TAU + math.pi / 2, 0.005 + V * 0.355); light(grid('bag', bagf, 64, 24, bm), grid('bag_lo', lambda U, V: bagf(U, 0.5 - 0.5 * np.cos(V * math.pi)), 12, 4, bm))
    # the bottom plank: tins of paint, the red toolbox
    paintcan('a', -0.60, 0.02, A, 0.082, 0.185, '#a9c3cf', '#2c5f8a'); paintcan('b', -0.42, 0.04, A, 0.082, 0.185, '#e9e4d2', '#8d2430'); paintcan('c', -0.255, 0.00, A, 0.066, 0.140, '#5d6c52', '#3b5a34'); paintcan('d', -0.515, 0.035, A + 0.187, 0.066, 0.140, '#c8402f', '#d9a11f')
    st = steel('br', '#a9adb0', 0.4); brush = mat('bristle', make=lambda n: dict(col=n.mix('#3a2c20', '#7a6247', n.noise(0.0012, 2, at=n.scale(n.obj(), (1, 0.05, 1)))), gloss=0.1)); box('bh', (0.022, 0.110, 0.010), mat('bhm', '#b5512f', 0.5), (-0.250, -0.03, A + 0.148), (0, 0, 20), r=0.004, lo=0); box('bf', (0.040, 0.030, 0.014), st, (-0.226, -0.098, A + 0.148), (0, 0, 20), r=0.002, lo=0); box('bb', (0.040, 0.050, 0.011), brush, (-0.212, -0.136, A + 0.147), (0, 0, 20), r=0.003, lo=0)
    rd = paint('red', '#b3201c', 0.5, '#2c1a14', 0.6, blot=0.4); box('tbx', (0.42, 0.19, 0.135), rd, (0.13, 0.02, A + 0.0675), r=0.006, lo=0); box('tbl', (0.43, 0.20, 0.050), rd, (0.13, 0.02, A + 0.162), r=0.012, seg=3, lo=0, taper=(0.97, 0.80)); bar('tbh', [(0.03, 0.02, A + 0.186), (0.045, 0.02, A + 0.222), (0.215, 0.02, A + 0.222), (0.23, 0.02, A + 0.186)], 0.008, mat('blk', '#1c1c1c', 0.4), lo=4, lk=1); [onto(box('lt', (0.030, 0.010, 0.045), steel('lt', '#c0c3c6', 0.6), (0.13 + s * 0.13, -0.080, A + 0.137), r=0.003)) for s in (-1, 1)]
    carton('od', 0.24, 0.24, 0.17, (0.55, 0.01, A), 'odds and ends', wl=0.90)
    # the middle plank: clay pots one in another, a little watering can, twine, a biscuit tin
    clay = mat('clay', make=lambda n: (lambda f, e: dict(col=n.mix(n.mix(n.mix('#b0603a', '#c67a50', n.map(f, 0.35, 0.65)), '#d9c5ae', n.mul(n.map(e, 0.52, 0.72), 0.55)), '#4a2a1c', n.mul(n.map(ao(n, 0.02), 0.3, 0.95, 1, 0), 0.6)), gloss=0.06, bump=n.bump(f, 0.0005)))(n.noise(0.01, 4), n.noise(0.04, 4)))
    def clp(k, x, y, z, r, h, inside=True): light(place(lathe('cp' + k, [(r * 0.62, 0), (r * 0.92, h * 0.76), (r * 1.02, h * 0.78), (r * 1.02, h), (r * 0.94, h), (r * 0.88, h * 0.76), (r * 0.6, h * 0.05), (0, h * 0.05)], clay, 40, None), (x, y, z)), place(lathe('cp%s_lo' % k, [(r * 0.62, 0), (r * 0.94, h * 0.77), (r * 1.02, h * 0.78), (r * 1.02, h), (r * 0.90, h)] + [(0, h * 0.30)] if inside else [(r * 0.90, h * 0.6), (r * 1.02, h * 0.78), (r * 1.02, h)], clay, 9, None), (x, y, z)))
    for i in range(4): clp('p%d' % i, -0.60, 0.01, B + i * 0.032, 0.078, 0.140, i == 3)
    light(place(cyl('pb', 0.047, 0.050, 0.01, clay, seg=32), (-0.60, 0.01, B)), place(lathe('pb_lo', [(0.078 * 0.62, 0), (0.078 * 0.94, 0.108)], clay, 9, None), (-0.60, 0.01, B)))
    clp('q', -0.42, -0.03, B, 0.060, 0.105); clp('s', -0.41, 0.095, B, 0.055, 0.098)
    gn = paint('wc', '#2f6b46', 0.45, '#1f2a20', 0.5, blot=0.3); light(place(cyl('can', 0.072, 0.066, 0.135, gn, (0, 0, 0), seg=40, bevel=0.004), (-0.17, 0.01, B)), place(lathe('can_lo', [(0.072, 0), (0.066, 0.135), (0.0, 0.1351)], gn, 9, None), (-0.17, 0.01, B))); tube('sp', [(-0.11, 0.01, B + 0.035), (-0.055, 0.01, B + 0.085), (-0.005, 0.01, B + 0.165)], (0.012, 0.009, 0.007), gn, 14, 5, 6, 1); light(place(lathe('rose', [(0.007, 0), (0.022, 0.022), (0.022, 0.026), (0, 0.027)], gn, 24, None), (-0.008, 0.01, B + 0.158), (0, 35, 0)), place(lathe('rose_lo', [(0.007, 0), (0.022, 0.024), (0, 0.027)], gn, 7, None), (-0.008, 0.01, B + 0.158), (0, 35, 0))); bar('ch', [(-0.235, 0.01, B + 0.035), (-0.295, 0.01, B + 0.085), (-0.275, 0.01, B + 0.165), (-0.19, 0.01, B + 0.185), (-0.125, 0.01, B + 0.135)], 0.006, gn, lo=4, lk=1)
    tw = mat('twine', make=lambda n: (lambda x, y, z: (lambda s: dict(col=n.mix('#8f7142', '#c9ab74', s), gloss=0.05, bump=n.bump(s, 0.0012)))(n.map(n.math('SINE', n.add(n.mul(z, 1500), n.mul(n.noise(0.03, 2), 14))), -1, 1)))(*n.xyz())); ball('tw', 0.050, tw, (0.075, -0.03, B + 0.048), (1, 1, 0.96), sub=4, lo=1)
    bt = svg('op-bisc', 512, 200, '<rect width="512" height="200" fill="#1d3f6e"/><rect y="12" width="512" height="10" fill="#d9b45a"/><rect y="178" width="512" height="10" fill="#d9b45a"/><g fill="none" stroke="#d9b45a" stroke-width="4"><ellipse cx="256" cy="100" rx="150" ry="58"/></g><text x="256" y="118" text-anchor="middle" font-family="Great Vibes" font-size="60" fill="#f4e6c0">Biscuits</text>')
    bm2 = mat('btin', make=lambda n: dict(col=n.mix(n.img(bt)[0], '#7d6a55', n.map(n.noise(0.02, 5, 0.7), 0.60, 0.68, 0, 0.7)), gloss=0.5)); light(place(lathe('bti', [(0.100, 0), (0.100, 0.072)], bm2, 48, None), (0.235, 0.01, B), (0, 0, 90)), place(lathe('bti_lo', [(0.100, 0), (0.102, 0.090)], bm2, 11, None), (0.235, 0.01, B), (0, 0, 90))); bl = paint('btl', '#1d3f6e', 0.5, '#6d5a45', 0.5, blot=0.5); light(place(lathe('btd', [(0.102, 0), (0.103, 0.018), (0.100, 0.021), (0, 0.022)], bl, 48, None), (0.235, 0.01, B + 0.070)), place(lathe('btd_lo', [(0.102, 0.0), (0, 0.001)], bl, 11, None), (0.235, 0.01, B + 0.090)))
    wd = timber('crt', '#a98352', '#c49d69', '#d9b783', 'X', 0.1)
    for y in (-0.095, 0.095): [box('cs%d' % j, (0.30, 0.010, 0.058), wd, (0.52, y + 0.01, B + 0.036 + j * 0.068), r=0.0015, lo=0) for j in range(2)]
    for x in (-0.145, 0.145): box('ce', (0.012, 0.18, 0.135), timber('crz', '#a07a4a', '#ba935f', '#cfac78', 'Z', 0.1), (0.52 + x, 0.01, B + 0.069), r=0.0015, lo=0)
    seed = [('#c8432e', '#f0b43a'), ('#3f7a3a', '#e8d9a0'), ('#d98a1f', '#f6e7b8'), ('#5a4a8a', '#e0a8c8'), ('#2f7f8a', '#e8efe0')]
    for j, (a, b) in enumerate(seed): f = svg('op-seed%d' % j, 160, 220, f'<rect width="160" height="220" fill="{b}"/><rect width="160" height="56" fill="{a}"/><circle cx="80" cy="135" r="42" fill="{a}"/><circle cx="80" cy="135" r="18" fill="#f4d23a"/><path d="M80 176v38" stroke="#3f7a35" stroke-width="8"/>'); sm = mat('sd%d' % j, make=lambda n, f=f: dict(col=n.img(f)[0], gloss=0.35)); place(box('sd%d' % j, (0.075, 0.010, 0.115), sm, r=0.0006, seg=1, lo=0), (0.41 + j * 0.055, 0.01 + (j % 2) * 0.03, B + 0.135 + (j % 3) * 0.006), (-9 + j * 3, 0, (j % 3 - 1) * 5))
    # the top plank: jam jars of screws and nails, an oil can, a flask, a box of string
    jar = svg('op-jar', 300, 300, '<defs><linearGradient id="j" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".2" stop-color="#fff" stop-opacity=".05"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs><rect width="300" height="300" fill="#cfd6d6"/><rect y="70" width="300" height="230" fill="#6f655a"/>' + ''.join(f'<path d="M{(i * 47) % 300} {84 + (i * 29) % 206}l{16 + i % 9} {(i * 13) % 22 - 11}" stroke="{["#c9c5bd", "#8d8478", "#4d463e", "#b08a4e"][i % 4]}" stroke-width="7" stroke-linecap="round"/>' for i in range(150)) + '<rect width="300" height="300" fill="url(#j)"/>')
    jm = mat('jar', make=lambda n: dict(col=n.img(jar)[0], gloss=0.85))
    for i, (x, y, c) in enumerate(((-0.65, -0.03, '#c23a2e'), (-0.555, 0.02, '#d8d4c8'), (-0.462, -0.04, '#2f6aa0'), (-0.60, 0.085, '#caa23a'))): light(place(lathe('jr%d' % i, [(0.036, 0), (0.040, 0.004), (0.040, 0.078), (0.034, 0.088)], jm, 32, None), (x, y, C), (0, 0, 40 * i)), place(lathe('jr%d_lo' % i, [(0.040, 0), (0.040, 0.088)], jm, 8, None), (x, y, C), (0, 0, 40 * i))); lm = paint('jl%d' % i, c, 0.5, '#5a4030', 0.5, blot=0.4); light(place(cyl('jd%d' % i, 0.038, 0.038, 0.016, lm, (0, 0, 0), seg=32, bevel=0.002), (x, y, C + 0.086)), place(lathe('jd%d_lo' % i, [(0.039, 0), (0.039, 0.016), (0, 0.0161)], lm, 8, None), (x, y, C + 0.087)))
    oc = paint('oil', '#8a2a22', 0.55, '#2a1c16', 0.6, blot=0.5); light(place(lathe('oil', [(0.042, 0), (0.044, 0.004), (0.044, 0.050), (0.016, 0.085), (0.009, 0.092), (0.003, 0.205), (0, 0.205)], oc, 32, None), (-0.325, 0.0, C)), place(lathe('oil_lo', [(0.044, 0), (0.044, 0.050), (0.012, 0.088), (0.003, 0.205)], oc, 8, None), (-0.325, 0.0, C)))
    tart = svg('op-tart', 256, 256, '<rect width="256" height="256" fill="#9a2020"/>' + ''.join(f'<rect x="{x}" width="{w}" height="256" fill="{c}" opacity=".6"/><rect y="{x}" height="{w}" width="256" fill="{c}" opacity=".6"/>' for x, w, c in ((20, 40, '#173a2c'), (80, 8, '#f0d060'), (140, 40, '#173a2c'), (200, 8, '#f4f0e6')))); fk = mat('flask', make=lambda n: dict(col=n.img(tart)[0], gloss=0.45)); light(place(lathe('fl', [(0.043, 0), (0.045, 0.004), (0.045, 0.190), (0.034, 0.215)], fk, 40, None), (-0.20, 0.0, C), (0, 0, 60)), place(lathe('fl_lo', [(0.045, 0), (0.045, 0.190), (0.034, 0.215)], fk, 9, None), (-0.20, 0.0, C), (0, 0, 60))); fc = mat('flc', '#ece6d6', 0.45); light(place(lathe('flc', [(0.036, 0), (0.037, 0.004), (0.033, 0.052), (0.029, 0.056), (0, 0.056)], fc, 32, None), (-0.20, 0, C + 0.213)), place(lathe('flc_lo', [(0.037, 0), (0.031, 0.056), (0, 0.0561)], fc, 9, None), (-0.20, 0, C + 0.213)))
    carton('st', 0.30, 0.22, 0.145, (0.05, 0.02, C), 'string'); rp = mat('rope', make=lambda n: (lambda s: dict(col=n.mix('#3d5f8f', '#e6e2d4', s), gloss=0.1, bump=n.bump(s, 0.001)))(n.map(n.math('SINE', n.add(n.mul(n.xyz(n.uv())[0], 420), n.mul(n.xyz(n.uv())[1], 25))), 0.2, 0.5)))
    ropes = [torus('rp%d' % i, 0.085 - i * 0.004, 0.0085, rp, (0.36 + 0.002 * i, 0.01, C + 0.009 + i * 0.015), (2 * (i % 2), 0, i * 40), seg=48, side=10) for i in range(4)]; onto(*ropes); light(ropes[0], place(lathe('rp_lo', [(0.075, 0), (0.093, 0.002), (0.089, 0.060), (0.071, 0.060), (0.068, 0.002)], rp, 12, None), (0.362, 0.01, C)))
    wx = paint('wax', '#d4a017', 0.5, '#4a3a18', 0.5, blot=0.3); light(place(cyl('wx', 0.045, 0.045, 0.055, wx, seg=32, bevel=0.002), (0.56, -0.02, C)), place(lathe('wx_lo', [(0.045, 0), (0.045, 0.055), (0, 0.0551)], wx, 9, None), (0.56, -0.02, C))); light(place(cyl('wy', 0.040, 0.040, 0.085, paint('wy', '#3f6b52', 0.5, '#1c2a22', 0.5), seg=32, bevel=0.002), (0.655, 0.03, C)), place(lathe('wy_lo', [(0.040, 0), (0.040, 0.085), (0, 0.0851)], paint('wy2', '#3f6b52', 0.5), 9, None), (0.655, 0.03, C)))
@thing('op-shelf-deco', set='sandybay', tex=384, tris=900, cage=0.010, view=(25, 14), origin=(0, 0, 0))
def shelf_deco():      # Nan's Christmas things, all of them, since 1974: 2.06 wide, 32 cm deep, its planks' tops at 0.43, 0.88 and 1.33
    A, B, C = 0.43, 0.88, 1.33; shelving(2.06, 0.32, (A, B, C), 1.50); rng = random.Random(5); BAU = ['#c1121f', '#d9a520', '#1f7a4d', '#2b5fa8', '#c9ccd1', '#a3246a']
    def shiny(k, c): return mat('bau' + k, make=lambda n: dict(col=n.mix(c, '#ffffff', n.mul(n.map(n.noise(0.02, 2), 0.55, 0.75), 0.15)), gloss=0.85))
    def bau(k, x, y, z, r, c, lo=1): ball('bb' + k, r, shiny(str(BAU.index(c)), c), (x, y, z), sub=4, lo=lo); onto(place(cyl('bc' + k, r * 0.22, r * 0.20, r * 0.24, mat('cap', '#cdb468', 0.7, True), seg=16), (x, y, z + r * 0.95)))
    def openbox(k, w, d, h, at, label, fill):
        x, y, z = at; m = card('oc' + k); 
        for sy in (-1, 1): box('os%s%d' % (k, sy), (w, 0.006, h), m, (x, y + sy * (d / 2 - 0.003), z + h / 2), r=0.001, lo=0)
        for sx in (-1, 1): box('oe%s%d' % (k, sx), (0.006, d - 0.012, h), m, (x + sx * (w / 2 - 0.003), y, z + h / 2), r=0.001, lo=0)
        for sx in (-1, 1): place(box('of%s%d' % (k, sx), (0.085, d - 0.01, 0.004), m, r=0.0008, seg=2, lo=0), (x + sx * (w / 2 + 0.030), y, z + h - 0.024), (0, sx * 38, 0))
        fm = mat('dk' + k, fill, 0.05); place(grid('fl' + k, lambda U, V: ((U - 0.5) * (w - 0.012), (V - 0.5) * (d - 0.012), U * 0), 2, 2, fm, lo=(1, 1)), (x, y, z + h * 0.80))
        deal('ol' + k, w * 0.74, w * 0.74 * 130 / 420, words(k, label), (x, y - d / 2 - 0.0012, z + h * 0.45), '#c1a074')
    def tinsel(k, P, r, a, b, lk=2):      # a rope of it: light strands on dark
        tm = mat('ti' + k, make=lambda n: (lambda f: dict(col=n.ramp(f, [(0.36, b), (0.5, a), (0.62, '#fff6da')]), gloss=0.7, bump=n.bump(f, 0.003)))(n.noise(0.004, 2, 0.8))); return tube('tin' + k, P, r, tm, 14, 5, 8, lk)
    # on the floor under it: the tree's own long box, the big round tub
    tr = svg('op-treebox', 700, 260, '<rect width="700" height="260" fill="#efe9da"/><rect width="700" height="260" fill="#23623c" opacity=".12"/><g fill="#1f5c38"><path d="M110 24l70 74h-34l56 62h-40l48 62H10l48-62H18l56-62H40z"/></g><rect x="98" y="222" width="24" height="26" fill="#6b4a2c"/><text x="440" y="120" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="62" fill="#1f5c38">Christmas Tree</text><text x="440" y="180" text-anchor="middle" font-family="Playfair Display" font-size="40" fill="#b3242b">6 foot</text>')
    m = card('tb', '#c9b591', '#d8c6a4', '#b39d77'); box('tbx', (1.02, 0.27, 0.26), m, (-0.42, 0.01, 0.130), r=0.003, lo=0); deal('tbl', 0.70, 0.215, tr, (-0.42, -0.1262, 0.130), '#d0bd99', texel=1.2); onto(box('tbt', (0.05, 0.272, 0.262), mat('tp', '#a98a4e', 0.45), (0.05, 0.01, 0.130)))
    rd = paint('tub', '#b3202a', 0.4, '#4a1016', 0.5, blot=0.1); light(place(lathe('tub', [(0.120, 0), (0.125, 0.005), (0.150, 0.26), (0.156, 0.262), (0.156, 0.272)], rd, 48, None), (0.42, 0.0, 0)), place(lathe('tub_lo', [(0.122, 0), (0.150, 0.262), (0.156, 0.272)], rd, 12, None), (0.42, 0.0, 0))); lw = paint('tubl', '#f0ece2', 0.4, '#8a8478', 0.5, blot=0.1); light(place(lathe('tubd', [(0.160, 0), (0.160, 0.012), (0.150, 0.022), (0, 0.026)], lw, 48, None), (0.42, 0, 0.268)), place(lathe('tubd_lo', [(0.160, 0), (0.158, 0.016), (0, 0.026)], lw, 12, None), (0.42, 0, 0.268)))
    carton('ga', 0.36, 0.28, 0.30, (0.79, 0.01, 0), 'garlands')
    # the bottom plank
    openbox('ti', 0.40, 0.26, 0.20, (-0.76, 0.01, A), 'tinsel', '#3a1a10'); tinsel('a', [(-0.90, 0.02, A + 0.175), (-0.84, -0.05, A + 0.225), (-0.74, 0.05, A + 0.215), (-0.66, -0.04, A + 0.235), (-0.62, 0.06, A + 0.180)], 0.026, '#d9a520', '#7a5410', 2); tinsel('b', [(-0.88, 0.08, A + 0.18), (-0.78, -0.01, A + 0.235), (-0.70, -0.09, A + 0.225), (-0.70, -0.150, A + 0.17), (-0.69, -0.156, A + 0.07)], 0.024, '#d02532', '#5a0c12', 2)
    carton('li', 0.36, 0.26, 0.23, (-0.30, 0.01, A), 'lights'); carton('l2', 0.26, 0.20, 0.13, (-0.31, 0.02, A + 0.231), 'more lights', wl=0.86)
    openbox('ba', 0.38, 0.26, 0.17, (0.14, 0.01, A), 'baubles', '#2a2018')
    for i in range(9): bau('x%d' % i, 0.14 + (i % 4 - 1.5) * 0.088, 0.075 - (i // 4) * 0.075 + 0.0, A + 0.158 + (i * 7 % 3) * 0.012, 0.040, BAU[i % 6])
    carton('cr', 0.34, 0.27, 0.25, (0.545, 0.01, A), 'crib &amp; stable', wl=0.82); carton('s7', 0.26, 0.26, 0.21, (0.865, 0.01, A), '1974', '#a3242b')
    # the middle: a nutcracker in a box with a window's a face: kept simple. Rolls of paper, a wreath, the fairy's own box
    ro = [('#b3202a', '#f4efe2', 'M0 20h40M20 0v40'), ('#1f5c38', '#e6c55a', 'M0 0l40 40M40 0L0 40'), ('#f1ece0', '#b3202a', 'M0 10h40M0 30h40'), ('#274f8c', '#f4f6fa', 'M20 6v28M6 20h28M10 10l20 20M30 10L10 30')]
    for i, (a, b, p) in enumerate(ro): f = svg('op-roll%d' % i, 400, 200, f'<defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="{a}"/><path d="{p}" stroke="{b}" stroke-width="4"/></pattern></defs><rect width="400" height="200" fill="url(#p)"/>'); rm = mat('ro%d' % i, make=lambda n, f=f: dict(col=n.img(f)[0], gloss=0.4)); L = 0.62; y, z = ((-0.10, 0.030), (-0.035, 0.030), (0.03, 0.030), (-0.068, 0.084))[i]; light(place(lathe('ro%d' % i, [(0.029, 0), (0.029, L)], rm, 32, None), (-0.98, y, B + z), (0, 90, 0)), place(lathe('ro%d_lo' % i, [(0.029, 0), (0.029, L)], rm, 8, None), (-0.98, y, B + z), (0, 90, 0))); [light(place(lathe('re', [(0.029, 0), (0.017, 0.0002), (0.016, -0.02), (0, -0.02)], card('core'), 32, None), (-0.98 + (L if s else 0), y, B + z), (0, 90 if s else -90, 0)), place(lathe('re_lo', [(0.029, 0), (0, 0.0001)], card('core2'), 8, None), (-0.98 + (L if s else 0), y, B + z), (0, 90 if s else -90, 0))) for s in (0, 1)]
    carton('ca', 0.32, 0.25, 0.20, (-0.15, 0.01, B), 'candles'); carton('ch', 0.24, 0.20, 0.10, (-0.17, 0.02, B + 0.201), 'cards')
    fb = svg('op-fairy', 320, 420, '<rect width="320" height="420" fill="#e9d9ee"/><rect x="26" y="26" width="268" height="368" rx="10" fill="#33406e"/><g fill="#f6e7a8">' + ''.join(f'<circle cx="{40 + (i * 61) % 240}" cy="{44 + (i * 37) % 200}" r="{2 + i % 3}"/>' for i in range(26)) + '</g><path d="M160 150c-60-60-110-40-112 0 0 40 60 60 112 50 52 10 112-10 112-50-2-40-52-60-112 0z" fill="#fff" opacity=".85"/><path d="M160 180l-66 170h132z" fill="#fbe7ef"/><path d="M160 180l-24 170h48z" fill="#fff"/><circle cx="160" cy="142" r="30" fill="#f3cfb0"/><path d="M128 142c0-52 64-52 64 0 0-16-14-28-32-28s-32 12-32 28z" fill="#d8a63a"/><path d="M128 108h64" stroke="#f1cf4a" stroke-width="8"/><path d="M218 220l34-40" stroke="#e8d28a" stroke-width="5"/><path d="M252 164l5 12 12 2-9 8 3 12-11-7-11 7 3-12-9-8 12-2z" fill="#ffe680"/>')
    fm = mat('fby', '#d9c3e2', 0.25); box('fbx', (0.17, 0.13, 0.27), fm, (0.115, 0.03, B + 0.135), r=0.003, lo=0); deal('fbp', 0.168, 0.268, fb, (0.115, -0.0362, B + 0.135), '#d9c3e2', gloss=0.5, texel=1.6)
    # (a snow globe's little cousin: a china snowman; a red felt stocking hung from the plank; the wreath leant at the back)
    wm = mat('wr', make=lambda n: (lambda f: dict(col=n.ramp(f, [(0.35, '#16321c'), (0.52, '#2f5e33'), (0.68, '#5c8a4c')]), gloss=0.2, bump=n.bump(f, 0.004)))(n.noise(0.006, 3, 0.8))); place(torus('wr', 0.115, 0.034, wm, seg=64, side=20, lo=(14, 5)), (0.40, 0.075, B + 0.148), (76, 0, 0)); [bau('w%d' % i, 0.40 + math.cos(a) * 0.115, 0.075 - 0.030 + math.sin(a) * 0.028, B + 0.148 + math.sin(a) * 0.112, 0.016, BAU[i % 2]) for i, a in enumerate(np.linspace(0, TAU, 6, endpoint=False))]
    wh = mat('chi', '#f3f1ec', 0.75); ball('sn1', 0.050, wh, (0.60, -0.02, B + 0.046), (1, 1, 0.95), lo=1); ball('sn2', 0.034, wh, (0.60, -0.02, B + 0.118), lo=1); light(place(lathe('hat', [(0.036, 0), (0.036, 0.004), (0.022, 0.006), (0.021, 0.036), (0, 0.037)], mat('hatm', '#1c1c1e', 0.7), 28, None), (0.60, -0.02, B + 0.144)), place(lathe('hat_lo', [(0.036, 0), (0.022, 0.005), (0.021, 0.036), (0, 0.0361)], mat('hatm2', '#1c1c1e', 0.7), 8, None), (0.60, -0.02, B + 0.144))); place(torus('scf', 0.032, 0.009, mat('scf', '#c1121f', 0.4), seg=32, side=10, lo=(8, 3)), (0.60, -0.02, B + 0.092)); onto(place(cyl('nose', 0.005, 0.001, 0.02, mat('nos', '#e8791c', 0.5), seg=12), (0.60, -0.052, B + 0.120), (90, 0, 0))); [onto(ball('ey', 0.0035, mat('ey', '#141414', 0.7), (0.60 + s * 0.012, -0.050, B + 0.130), sub=2)) for s in (-1, 1)]; [onto(ball('bt', 0.004, mat('ey', '#141414', 0.7), (0.60, -0.0685 + abs(q) * 0.2, B + 0.048 + q), sub=2)) for q in (-0.012, 0.012)]
    carton('pa', 0.28, 0.25, 0.22, (0.85, 0.01, B), 'paper chains', wl=0.90)
    # the top
    carton('cc', 0.42, 0.24, 0.13, (-0.78, 0.01, C), 'crackers', '#1f5c38'); openbox('gl', 0.34, 0.24, 0.13, (-0.34, 0.01, C), 'gold ones', '#3a2a10'); [bau('g%d' % i, -0.34 + (i % 3 - 1) * 0.10, 0.05 - (i // 3) * 0.09, C + 0.125 + (i % 2) * 0.008, 0.045, BAU[1 if i % 3 else 4]) for i in range(6)]
    st = mat('star', make=lambda n: dict(col=n.mix('#c8961a', '#ffe27a', n.map(n.noise(0.01, 3), 0.35, 0.65)), gloss=0.8, metal=False)); place(light(slab('star', [(math.sin(i * math.pi / 5) * (0.095 if i % 2 == 0 else 0.042), math.cos(i * math.pi / 5) * (0.095 if i % 2 == 0 else 0.042)) for i in range(10)], 0.016, st, bevel=0.004), slab('star_lo', [(math.sin(i * math.pi / 5) * (0.095 if i % 2 == 0 else 0.042), math.cos(i * math.pi / 5) * (0.095 if i % 2 == 0 else 0.042)) for i in range(10)], 0.016, st)), (0.0, 0.03, C + 0.080), (-12, 0, 0))
    carton('bs', 0.36, 0.25, 0.14, (0.28, 0.01, C), 'stockings', '#a3242b'); carton('mn', 0.30, 0.24, 0.12, (0.66, 0.01, C), 'mantelpiece', wl=0.88); tinsel('c', [(0.36, -0.13, C + 0.02), (0.45, -0.150, C + 0.040), (0.51, -0.180, C - 0.030), (0.545, -0.184, C - 0.17)], 0.020, '#b9c4cc', '#4a525a', 2)
@thing('op-deckchairs', set='sandybay', tex=256, tris=300, cage=0.006, view=(28, 12), origin=(0, 0, 0))
def deckchairs():      # three deckchairs, folded flat, leant one behind another on the wall (y 0); they come 34 cm out from it. 56 wide, 1.18 high
    w = timber('dcw', '#b98c55', '#cfa46b', '#e0ba83', 'Z', 0.25); wx = timber('dcx', '#b98c55', '#cfa46b', '#e0ba83', 'X', 0.25); bo = steel('bolt', '#c3c6c8', 0.6)
    for j, (a, b) in enumerate((('#2a5aa8', '#f2ead6'), ('#c1202c', '#f2ead6'), ('#2a8a4a', '#f2ead6'))):
        cv = mat('cv%d' % j, make=lambda n, a=a, b=b: (lambda x, y, z: (lambda s, f: dict(col=n.mix(n.mix(a, b, s), '#5a5040', n.mul(n.map(ao(n, 0.03), 0.3, 0.95, 1, 0), 0.5)), gloss=0.05, bump=n.bump(f, 0.0006)))(n.map(n.math('SINE', n.mul(n.add(x, 0.25), TAU / 0.1428)), -0.05, 0.05), n.noise(0.0025, 2)))(*n.xyz()), texel=2.6)
        tilt = 6 - j * 0.6; L = []; dx = (0.0, 0.025, -0.02)[j]
        for s in (-1, 1): L += [box('ra%d%d' % (j, s), (0.034, 0.022, 1.16), w, (s * 0.262, 0, 0.58), r=0.004, lo=0), box('le%d%d' % (j, s), (0.030, 0.020, 0.98), w, (s * 0.226, 0.026, 0.50), r=0.004, lo=0)]; L += [place(cyl('bo%d%d' % (j, s), 0.009, 0.008, 0.008, bo, seg=16, lo=5), (s * 0.262, -0.011, 0.56), (90, 0, 0))]
        L += [box('tr%d' % j, (0.52, 0.024, 0.030), wx, (0, 0, 1.13), r=0.006, lo=0), box('br%d' % j, (0.52, 0.024, 0.030), wx, (0, 0, 0.09), r=0.006, lo=0), box('ba%d' % j, (0.46, 0.022, 0.028), wx, (0, 0.028, 0.985), r=0.006, lo=0)]
        q = lambda U, V, k: ((U - 0.5) * 0.455, -0.0165 + np.sin(V * math.pi) * 0.012 + np.sin(U * math.pi) * np.sin(V * math.pi) * 0.010 + 0.0035 * np.sin(V * 21 + j) * np.sin(V * math.pi) * k, 0.082 + V * 1.066); fr = lambda k: lambda U, V: q(U, V, k); bk = lambda k: lambda U, V: (lambda x, y, z: (-x, y + 0.008, z))(*q(U, V, k)); L += [light(grid('cv%d' % j, fr(1), 24, 48, cv), grid('cv%d_lo' % j, fr(0), 2, 3, cv)), light(grid('cw%d' % j, bk(1), 24, 48, cv), grid('cw%d_lo' % j, bk(0), 2, 3, cv))]
        for o in L: place(o, (dx, -0.055 - 0.095 * j - 0.124, 0.002), (-tilt, 0, 0))
@thing('op-toolrail', set='sandybay', tex=64, tris=80, cage=0.004, view=(28, 10), origin=(0, 0, 0))
def toolrail():      # a batten with pegs on the wall for the spade, the rake and the fork: 84 cm, its middle at z 0
    w = timber('rl', '#8a6840', '#a98556', '#c39d6b', 'X', 0.12); box('rail', (0.84, 0.022, 0.070), w, (0, -0.011, 0), r=0.004, lo=0); st = steel('hk', '#6f7376', 0.4)
    for x in (-0.36, -0.28, -0.16, -0.08, 0.28, 0.36): light(place(cyl('pg', 0.007, 0.006, 0.075, st, seg=16, bevel=0.002), (x, -0.020, -0.005), (80, 0, 0)), place(lathe('pg_lo', [(0.007, 0), (0.0065, 0.075), (0, 0.076)], st, 5, None), (x, -0.020, -0.005), (80, 0, 0)))
    [onto(ball('sc', 0.004, st, (s * 0.40, -0.0225, 0), (1, 0.4, 1), sub=2)) for s in (-1, 1)]
@thing('op-batten', set='sandybay', tex=64, tris=30, cage=0.004, view=(28, -20), origin=(0, 0, 0))
def batten():      # the shed's strip light: 60 cm, hung from the ridge by two short wires; its top at z 0
    m = mat('case', '#e9e9e4', 0.4); box('cs', (0.60, 0.050, 0.026), m, (0, 0, -0.093), r=0.006, lo=0); g = mat('glow', '#fff6de', 0.3); box('gl', (0.56, 0.040, 0.026), g, (0, 0, -0.114), r=0.010, seg=3, lo=0); [box('wi', (0.003, 0.003, 0.080), mat('wir', '#b9bcbe', 0.5), (s * 0.22, 0, -0.040), r=0.0008, lo=0) for s in (-1, 1)]

@thing('op-robin', set='sandybay', tex=128, tris=200, cage=0.004, view=(30, 8), origin=(0, 0, 0))
def robin():      # a robin, 13 cm from beak to tail, stood on whatever's at z 0; it faces the front, its head turned a little
    def coat(n):
        x, y, z = n.xyz(); f = n.noise(0.0035, 3, 0.7, at=n.scale(n.obj(), (1, 0.4, 1))); e = n.mul(n.add(n.noise(0.012, 3), -0.5), 0.022); yy, zz = n.add(y, e), n.add(z, e); br = n.ramp(f, [(0.3, '#5d4a34'), (0.55, '#77603f'), (0.75, '#8d7550')]); wh = n.mix('#e9e3d4', '#cfc6b2', f); rd = n.ramp(f, [(0.3, '#c2481a'), (0.55, '#dd6424'), (0.75, '#ef8038')])
        front = n.map(n.add(n.mul(yy, -1), n.mul(zz, -0.10)), 0.004, 0.011); low = n.map(zz, 0.046, 0.053, 1, 0); c = n.mix(n.mix(br, wh, n.mul(low, n.map(yy, 0.012, 0.022, 1, 0))), rd, n.mul(front, n.map(zz, 0.050, 0.056))); return dict(col=c, gloss=0.08, bump=n.bump(f, 0.0008))
    m = mat('coat', make=coat); dk = mat('dk', '#1a1512', 0.75); lg = mat('lg', '#5a3a2a', 0.3); wg = mat('wg', make=lambda n: (lambda f: dict(col=n.ramp(f, [(0.3, '#3f3224'), (0.5, '#665236'), (0.8, '#8a7350')]), gloss=0.1, bump=n.bump(f, 0.0006)))(n.wave(0.004, 'Z', 0.6)))
    sm = lambda a, b, k: -np.log(np.exp(-a / k) + np.exp(-b / k)) * k; el = lambda P, c, r: (np.sqrt((((P - np.array(c)) / np.array(r)) ** 2).sum(-1)) - 1) * min(r)
    fn = lambda P: sm(el(P, (0, 0.004, 0.052), (0.029, 0.036, 0.030)), el(P, (0.002, -0.014, 0.086), (0.0205, 0.0215, 0.0195)), 0.007)
    sdf('body', fn, (-0.05, -0.06, 0.0), (0.05, 0.06, 0.125), m, res=70, tris=110)
    light(place(lathe('beak', [(0.0042, 0), (0.0025, 0.007), (0.0002, 0.013)], dk, 16, None), (0.003, -0.034, 0.087), (92, 0, 5)), place(lathe('beak_lo', [(0.0045, 0), (0.0002, 0.013)], dk, 4, None), (0.003, -0.034, 0.087), (92, 0, 5)))
    [onto(ball('eye', 0.0033, dk, (0.002 + s * 0.0165, -0.0225, 0.0925), sub=3)) for s in (-1, 1)]
    box('tail', (0.017, 0.052, 0.004), wg, (0, 0.058, 0.055), (22, 0, 0), r=0.0015, lo=0, taper=(0.8, 1))
    for s in (-1, 1): light(place(ball('wing', 1.0, wg, (0, 0, 0), sub=4), (s * 0.0265, 0.016, 0.055), (24, 0, s * -7), (0.006, 0.034, 0.017)), place(ball('wing_lo', 1.0, wg, (0, 0, 0), sub=1), (s * 0.0265, 0.016, 0.055), (24, 0, s * -7), (0.006, 0.034, 0.017))); rod('leg%d' % s, (s * 0.010, 0.0, 0.028), (s * 0.012, -0.004, 0.001), 0.0014, lg, lo=3); [onto(rod('toe', (s * 0.012, -0.004, 0.0012), (s * 0.012 + q * 0.007, -0.014, 0.0008), 0.0009, lg)) for q in (-1, 0, 1)]

@thing('op-backsteps', set='sandybay', tex=256, tris=120, cage=0.008, view=(28, 24), origin=(0, 0, 0))
def backsteps():      # up to the back door: 1.7 wide; a landing 60 cm deep (0.65 up) and three treads of 30 cm, pale paving slabs on dark brick. The house wall's at y 0, they come out 1.5 m
    slab_ = concrete('slb', '#b9b6ad', '#98958c', '#d0cdc4', 0.18); FL, X, o = 0.65, 0.85, 0.018; hs = [FL, FL * 0.75, FL * 0.5, FL * 0.25]; ys = [0, -0.60, -0.90, -1.20, -1.50]
    def bricks(n):      # stretchers 21.5 x 6.5 with 1 cm of pale mortar, the size and colour of the band round the house
        x, y, z = n.xyz(); u = n.add(x, y); row = n.math('FLOOR', n.math('DIVIDE', z, 0.0755)); a = n.math('FRACT', n.add(n.math('DIVIDE', u, 0.2255), n.mul(n.math('MODULO', row, 2), 0.5))); b = n.math('FRACT', n.math('DIVIDE', z, 0.0755)); k = n.mul(n.mul(n.map(a, 0.0, 0.045), n.map(a, 0.955, 1.0, 1, 0)), n.mul(n.map(b, 0.0, 0.13), n.map(b, 0.87, 1.0, 1, 0)))
        cell = n.vec(n.math('FLOOR', n.add(n.math('DIVIDE', u, 0.2255), n.mul(n.math('MODULO', row, 2), 0.5))), row, 0.0); w = n.new('ShaderNodeTexWhiteNoise'); n.put(w.inputs[0], cell); f = n.noise(0.006, 4); c = n.mix(n.mix('#3b3836', '#5a5450', w.outputs[0]), '#6d5f58', n.mul(n.map(f, 0.5, 0.75), 0.5))
        c = n.mix(n.mix('#b1aa9b', '#8f897b', f), c, k); c = n.mix(c, '#5d6440', n.mul(n.map(n.add(z, n.mul(n.noise(0.04, 4), 0.10)), 0.05, 0.11, 1, 0), 0.4)); return dict(col=n.mix(c, '#1c1a17', n.mul(n.map(ao(n, 0.03), 0.35, 0.95, 1, 0), 0.45)), gloss=0.08, bump=n.bump(n.add(n.mul(k, 0.7), n.mul(f, 0.3)), 0.004))
    br = mat('brk', make=bricks)
    P, F = [], []      # (the brickwork, one skin: a riser under each slab, the two sides stepping down)
    def q(*c): F.append(tuple(range(len(P), len(P) + len(c)))); P.extend(c)
    for h, y in zip(hs, ys[1:]): lo = max(0.0, h - FL * 0.25); q((-X, y, lo), (X, y, lo), (X, y, h - 0.03), (-X, y, h - 0.03))
    for i, h in enumerate(hs): y0, y1 = ys[i], ys[i + 1]; q((X, y1, 0), (X, y0, 0), (X, y0, h - 0.03), (X, y1, h - 0.03)); q((-X, y0, 0), (-X, y1, 0), (-X, y1, h - 0.03), (-X, y0, h - 0.03))
    m = mesh('bricks', P, F, br); light(m, mesh('bricks_lo', P, F, br))
    for i, h in enumerate(hs):
        y0, y1 = ys[i], ys[i + 1] - o
        box('sl%d' % i, (2 * X + 2 * o, y0 - y1, 0.036), slab_, (0, (y0 + y1) / 2, h - 0.018), r=0.004, lo=0)
        for x in ((-0.283, 0.283) if i else (-0.283, 0.283)): onto(box('jt', (0.007, y0 - y1 + 0.002, 0.002), mat('jt', '#77736a', 0.03), (x, (y0 + y1) / 2, h + 0.0002)))
        if i: onto(box('grip', (2 * X, 0.030, 0.003), mat('grip', make=lambda n: dict(col='#4b4a47', gloss=0.05, bump=n.bump(n.noise(0.002, 2), 0.001))), (0, y1 + 0.045, h + 0.0004), r=0.0006))
    onto(box('grip', (2 * X, 0.030, 0.003), mat('grip', make=lambda n: dict(col='#4b4a47', gloss=0.05, bump=n.bump(n.noise(0.002, 2), 0.001))), (0, ys[1] - o + 0.045, FL + 0.0004), r=0.0006))

@thing('op-mug', set='sandybay', tex=128, tris=150, cage=0.003, view=(40, 26), origin=(0, 0, 0))
def mug():      # a mug of tea, left out on the garden table: holly round it, a teaspoon stood in it
    pic = svg('op-mugband', 800, 260, '<rect width="800" height="260" fill="#f6f3ea"/><g>' + ''.join(f'<g transform="translate({x},130) scale(1.75)"><path d="M-6 0c-14-10-10-22-24-24 4 10-4 14-14 12 6 10 0 18-8 20 14 2 14 14 26 10 10-3 16-8 20-18z" fill="#2c6b38"/><path d="M6 0c14-10 10-22 24-24-4 10 4 14 14 12-6 10 0 18 8 20-14 2-14 14-26 10-10-3-16-8-20-18z" fill="#357a42"/><circle cx="-6" cy="4" r="8" fill="#c1202a"/><circle cx="8" cy="3" r="8" fill="#d42c34"/><circle cx="1" cy="14" r="8" fill="#b01822"/></g>' for x in range(80, 800, 160)) + '<path d="M0 34h800M0 226h800" stroke="#c1202a" stroke-width="9"/></g>')
    c = mat('china', make=lambda n: dict(col=n.img(pic)[0], gloss=0.75)); w = mat('white', '#f4f1e8', 0.75); tea = mat('tea', make=lambda n: dict(col=n.mix('#8a4f22', '#a9682f', n.map(n.noise(0.02, 2), 0.4, 0.6)), gloss=0.85))
    light(lathe('mug', [(0.030, 0), (0.037, 0.004), (0.040, 0.012), (0.040, 0.084), (0.0405, 0.088), (0.0385, 0.090), (0.0365, 0.086), (0.036, 0.074)], c, 64, None), lathe('mug_lo', [(0.036, 0), (0.040, 0.010), (0.0405, 0.089), (0.0370, 0.088), (0.036, 0.074)], c, 12, None)); light(lathe('tea', [(0.0375, 0.0755), (0, 0.0755)], tea, 40, None), lathe('tea_lo', [(0.0375, 0.0755), (0, 0.0755)], tea, 12, None))
    bar('hnd', [(0.037, 0, 0.072), (0.064, 0, 0.070), (0.066, 0, 0.034), (0.037, 0, 0.022)], 0.0055, w, lo=5, lk=2); sp = steel('spoon', '#cfd2d5', 0.75); bar('spn', [(-0.005, 0.012, 0.070), (-0.030, 0.026, 0.096), (-0.048, 0.036, 0.120)], 0.0022, sp, lo=3, lk=1)


if __name__ == '__main__': together(sys.argv[2:]) if sys.argv[1:2] == ['asm'] else peek(sys.argv[2:], sys.argv[1] == 'peek+') if sys.argv[1:2] in (['peek'], ['peek+']) else make()
