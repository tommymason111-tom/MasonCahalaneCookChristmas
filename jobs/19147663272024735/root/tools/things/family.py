# THE FAMILY'S OWN THINGS: Lisa's work jacket, Michael's papers, Nan's slippers, Grandad's cap and scarf, Teddy's bowl and treats, the wellies, the wind
# chimes, the toaster, the lamp, the football, and the electric fire in each house.
from base import *
import base
from scipy.interpolate import PchipInterpolator as _P
O = dict(origin=(0, 0, 0))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def by(*P): P = sorted(P); return _P([p[0] for p in P], [p[1] for p in P], extrapolate=False)
def at(f, x): return f(np.clip(x, f.x[0], f.x[-1]))
def n3(X, Y, Z, size, seed=0, octaves=3): X, Y, Z = np.broadcast_arrays(X, Y, Z); return noise(np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1).astype('f8'), size, seed, octaves).reshape(X.shape)

# (hang=True: it hangs from z = 0; lifted up for its picture)
_view = base.view
def _up(T, L, HI, halves, solid, glass, px, big, size, enc, nn):
    if T.get('hang'):
        for me in {o.data for o in bpy.context.scene.collection.objects if o.type == 'MESH'}: me.transform(Matrix.Translation((0, 0, float(size[2]))))
    _view(T, L, HI, halves, solid, glass, px, big, size, enc, nn)
base.view = _up


# ------------------------------------------------------------------ shapes this file needs on top of base.py's
def weld(o, d=1e-5):
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str): b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=d); b.to_mesh(q.data); b.free(); q.data.update()
    return o
def sheet(name, fn, hi, lo, m, wrap=False, smooth=180, lu=None, lv=None, join=True):
    """like grid(), but fn(u, v, fine) knows which one it's for, and the light one's rows and columns can be anywhere (lu, lv). lo None: baked on to what's under it"""
    def make(us, vs, nm, fine):
        a, b = len(us) - 1, len(vs) - 1; U, V = np.meshgrid(us, vs); X, Y, Z = fn(U, V, fine); P = np.stack([np.broadcast_to(np.asarray(q, 'f8'), U.shape) for q in (X, Y, Z)], -1).reshape(-1, 3); F, UV = [], []
        for j in range(b):
            for i in range(a): q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; F.append([y * (a + 1) + (x % a if wrap else x) for x, y in q]); UV += [(us[x], vs[y]) for x, y in q]
        return mesh(nm, P, F, m, smooth, UV)
    o = make(np.linspace(0, 1, hi[0] + 1), np.linspace(0, 1, hi[1] + 1), name, True)
    if lo is None and lu is None: LOW[o.name] = 'none'
    else: LOW[o.name] = make(np.asarray(lu) if lu is not None else np.linspace(0, 1, lo[0] + 1), np.asarray(lv) if lv is not None else np.linspace(0, 1, lo[1] + 1), name + '_lo', False)
    return weld(o) if join else o
def skin(name, rings, m, smooth=40, cap=(True, True), mi=None, lo=None):
    """a skin over rings of points (each the same number, anticlockwise seen from above, from the bottom up); uv: u round it, v 0..1 up the rings. mi: a material number for each band"""
    n = len(rings[0]); V = [p for r in rings for p in r]; F, U, M = [], [], []; R = len(rings)
    for k in range(R - 1):
        for i in range(n): j = (i + 1) % n; F.append((k * n + i, k * n + j, k * n + n + j, k * n + n + i)); U += [(i / n, k / (R - 1)), ((i + 1) / n, k / (R - 1)), ((i + 1) / n, (k + 1) / (R - 1)), (i / n, (k + 1) / (R - 1))]; M.append(mi[k] if mi else 0)
    if cap[0]: F.append(list(range(n))[::-1]); U += [(0, 0)] * n; M.append(mi[0] if mi else 0)
    if cap[1]: F.append([(R - 1) * n + i for i in range(n)]); U += [(0, 0)] * n; M.append(mi[-1] if mi else 0)
    o = mesh(name, V, F, m, None, U); o.data.polygons.foreach_set('material_index', M); shade(o, smooth)
    if lo is not None: LOW[o.name] = lo
    return o
def rr(w, d, r, k, z=0.0, cx=0.0, cy=0.0):
    """round a rounded rectangle (w x d, corners r), k steps to a corner, anticlockwise from its front right"""
    r = max(1e-5, min(r, w / 2 - 1e-5, d / 2 - 1e-5)); return [(cx + sx * (w / 2 - r) + math.cos(a) * r, cy + sy * (d / 2 - r) + math.sin(a) * r, z) for q, (sx, sy) in enumerate([(1, -1), (1, 1), (-1, 1), (-1, -1)]) for a in [math.radians(-90 + q * 90 + i / k * 90) for i in range(k + 1)]]
def turned(name, P, PL, m, seg=96, lo=24, mats=None, lomats=None):
    """lathe(), with a profile of its own for the light one"""
    o = lathe(name, P, m, seg, None, mats=mats); return light(o, lathe(name + '_lo', PL, m, lo, None, mats=lomats))
def frame(name, path, prof, m, closed=True, smooth=30, lo=None):
    """a picture frame: prof = [(how far in from the edge, y)] swept round the corners path = [(x, z)] (clockwise seen from the front), mitred. lo: a plainer prof for its light version (thin steps of their own would only be a dot or two wide on its picture)"""
    if lo: o = frame(name, path, prof, m, closed, smooth); LOW.pop(o.name, None); return light(o, frame(name + '_lo', path, lo, m, closed, smooth))
    n = len(path); V, F, U = [], [], []; L = len(prof); D = []
    for i in range(n):
        a, b, c = Vector(path[(i - 1) % n]), Vector(path[i]), Vector(path[(i + 1) % n]); d0 = (b - a).normalized() if closed or i > 0 else (c - b).normalized(); d1 = (c - b).normalized() if closed or i < n - 1 else d0; n0, n1 = Vector((d0.y, -d0.x)), Vector((d1.y, -d1.x)); q = n0 + n1; D.append(q / max(1e-6, q.dot(n0)))
    for i in range(n): V += [(path[i][0] + D[i].x * t, y, path[i][1] + D[i].y * t) for t, y in prof]
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        for k in range(L - 1): F.append((i * L + k, i * L + k + 1, j * L + k + 1, j * L + k)); U += [(0, k / (L - 1)), (0, (k + 1) / (L - 1)), (1, (k + 1) / (L - 1)), (1, k / (L - 1))]
    return same(mesh(name, V, F, m, smooth, U))
def light(o, l):
    """l is o's light version, instead of the one it came with"""
    q = LOW.get(o.name)
    if q and not isinstance(q, str): bpy.data.objects.remove(q)
    LOW.pop(l.name, None); LOW[o.name] = l; return o
def quad(name, P, m, uv=((0, 0), (1, 0), (1, 1), (0, 1))): return same(mesh(name, P, [(0, 1, 2, 3)], m, 40, uv))
def paint(o, fn):
    """which material each face wears: fn(middles, normals) -> numbers (its light version too)"""
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str): n = len(q.data.polygons); C, K = np.empty(n * 3, 'f'), np.empty(n * 3, 'f'); q.data.polygons.foreach_get('center', C); q.data.polygons.foreach_get('normal', K); q.data.polygons.foreach_set('material_index', np.asarray(fn(C.reshape(-1, 3), K.reshape(-1, 3))).astype('i4'))
    return o
class On:
    """things laid on another: where a line along d from far off meets it"""
    def __init__(s, *L):
        from mathutils.bvhtree import BVHTree
        V, F = [], []
        for o in L: b = len(V); V += [tuple(v.co) for v in o.data.vertices]; F += [[i + b for i in p.vertices] for p in o.data.polygons]
        s.t = BVHTree.FromPolygons(V, F)
    def hit(s, p, d=(0, 0, -1), far=1.0): d = Vector(d); q = s.t.ray_cast(Vector(p) - d * far, d); return (q[0], q[1]) if q[0] else (Vector(p), -d)
    def z(s, x, y, up=0.0): p, _ = s.hit((x, y, 0)); return p.z + up
def _addv(s, a, b, k): n = s.new('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); s.put(n.inputs[0], b); n.inputs[1].default_value = (k, k, k); s.put(n.inputs[2], a); return n.outputs[0]
def _noisec(s, size, detail=2): n = s.new('ShaderNodeTexNoise'); s.put(n.inputs['Vector'], s.obj()); n.inputs['Scale'].default_value = 1 / size; n.inputs['Detail'].default_value = detail; return n.outputs[1]
N.add_v = _addv; N.noise_c = _noisec      # (a coordinate pushed about by coloured noise: for clumps)


# ------------------------------------------------------------------ materials more than one of them uses
def wood(name, dark, mid, light, along=(1, 0.06, 1), size=0.004, gloss=0.5, texel=1.0):
    def make(n): g = n.noise(size, 5, 0.65, at=n.scale(n.obj(), along), distort=0.6); f = n.noise(size * 0.35, 3, 0.7, at=n.scale(n.obj(), along)); return dict(col=n.mix(n.ramp(g, [(0.28, dark), (0.5, mid), (0.74, light)]), dark, n.mul(n.map(f, 0.60, 0.74), 0.55)), gloss=gloss, bump=n.bump(n.add(g, f), 0.00025))
    return mat(name, make=make, texel=texel)
def twine(name, c='#efe6cf', d='#c9bc9c', turns=60, texel=1.0):
    def make(n): u, v, _ = n.xyz(n.uv()); w = n.math('SINE', n.mul(n.add(n.mul(u, turns), v), TAU)); q = n.map(w, -1, 1); return dict(col=n.mix(d, c, q), gloss=0.08, bump=n.bump(q, 0.0006))
    return mat(name, make=make, texel=texel)
def ad(n, a, b): return n.math('ABSOLUTE', n.math('SUBTRACT', a, b))


# ================================================================== LISA'S WORK JACKET, folded
@thing('asda-jacket', tex=512, tris=1900, cage=0.007, view=(0, 48), **O)
def asda():
    sign = svg('asda', 640, 400, '''<g transform="rotate(-6 320 200)"><g font-family="Rubik" font-weight="900" fill="#6ff07c" stroke="#6ff07c" stroke-width="7" stroke-linejoin="round"><text x="320" y="222" text-anchor="middle" font-size="236" letter-spacing="-12" textLength="560" lengthAdjust="spacingAndGlyphs">ASDA</text></g><text x="330" y="330" text-anchor="middle" font-family="Kaushan Script" font-size="104" fill="#5fdc6e" stroke="#5fdc6e" stroke-width="2">Happy to help</text></g>''')
    AW, AH, AX, AY = 0.082, 0.051, -0.088, 0.004
    def cloth(front):
        def make(n):
            x, y, z = n.xyz(); ax = n.math('ABSOLUTE', x); s = n.add(y, n.mul(z, -1)); knit = n.mul(n.map(n.wave(0.0021, 'X'), 0, 1), n.map(n.wave(0.0021, 'X', at=n.vec(s, 0, 0)), 0, 1)); fuzz = n.noise(0.0016, 4, 0.75, distort=1.0); big = n.noise(0.045, 3)
            c = n.ramp(n.add(n.mul(big, 0.6), n.mul(fuzz, 0.4)), [(0.3, '#14171c'), (0.55, '#1d2128'), (0.78, '#2b3039')]); h = n.add(n.mul(fuzz, 0.7), n.mul(knit, 0.45)); g = 0.12
            if front:
                seam = lambda a, w=0.0008: n.map(ad(n, ax, a), w * 0.4, w, 1, 0); zipon = n.map(ax, 0.0040, 0.0046, 1, 0); tooth = n.map(ax, 0.0019, 0.0023, 1, 0); tw = n.map(n.wave(0.0026, 'X', at=n.vec(s, 0, 0)), 0.25, 0.75); ditch = n.map(ax, 0.0046, 0.0066, 1, 0)
                c = n.mix(c, '#0c0d10', n.mul(ditch, 0.8)); c = n.mix(c, '#17181b', zipon); c = n.mix(c, n.mix('#3b3d42', '#a5a9b0', tw), tooth); st = n.mul(seam(0.0105), n.map(n.wave(0.0032, 'X', at=n.vec(s, 0, 0)), 0.35, 0.5)); c = n.mix(c, '#4a515c', n.mul(st, 0.9))
                h = n.add(n.mul(h, n.map(zipon, 0, 1, 1, 0.1)), n.add(n.mul(ditch, -1.4), n.mul(tooth, n.add(1.4, n.mul(tw, 1.0))))); h = n.add(h, n.mul(seam(0.0105, 0.0016), -0.7))
                lc, la = n.img(sign, n.vec(n.math('DIVIDE', n.math('SUBTRACT', x, AX - AW / 2), AW), n.math('DIVIDE', n.math('SUBTRACT', y, AY - AH / 2), AH), 0), 'CLIP'); la = n.mul(la, n.map(z, 0.04, 0.045)); thr = n.map(n.wave(0.0013, 'DIAGONAL'), 0, 1); c = n.mix(c, n.mix(lc, '#c9ffce', n.mul(thr, 0.25)), la); h = n.add(h, n.mul(la, n.add(0.8, n.mul(thr, 0.3)))); g = n.map(la, 0, 1, 0.12, 0.35)
            return dict(col=c, gloss=g, bump=n.bump(h, 0.0007))
        return make
    F, B, U = mat('front', make=cloth(True), texel=1.35), mat('back', make=cloth(False)), mat('under', make=cloth(False), texel=0.12)
    def body(P):
        x, y, z = P.T; ax = np.abs(x); w = noise(P, 0.075, 3, 2) * 0.0030 + noise(P * (1, 2.2, 1), 0.035, 8, 2) * 0.0010 + noise(P * (1.5, 0.7, 1), 0.02, 5, 2) * 0.0005
        crease = 0.0016 * np.exp(-((y + 0.02 + 0.10 * (x + 0.05)) / 0.007) ** 2) * sm(0.0, 0.06, ax) + 0.0013 * np.exp(-((y - 0.045 - 0.30 * (x - 0.06)) / 0.006) ** 2) * sm(0.02, 0.09, x)
        D = lambda c, h, r, zz=z: S.box(np.stack([x, y, zz], 1), c, h, r); up = z - 0.0050 * sm(-0.13, 0.08, y) * (1 - (ax / 0.19) ** 2)
        hem = D((0.002, 0.000, 0.0115), (0.163, 0.118, 0.0115), 0.011); slv = D((0, -0.004, 0.0265), (0.1665, 0.112, 0.0100), 0.0095, z - 0.002 * np.sin(x * 14))
        ch = S.join(0.006, D((0, -0.010, 0.0440), (0.170, 0.126, 0.0125), 0.0122, up), D((0, -0.104, 0.0290), (0.1685, 0.032, 0.0282), 0.0280))
        sh = y - (0.117 - 0.30 * np.clip(ax - 0.078, 0, 1) - 0.7 * np.clip(ax - 0.145, 0, 1)); ch = S.join(0.014, -ch, -sh) * -1      # (the shoulders slope away from the collar)
        return [hem + w * 0.8, slv + w, ch + w + crease * 0.9]
    o = sdf('body', body, (-0.18, -0.15, -0.006), (0.18, 0.135, 0.072), [B, B, F], 190, k=0.0022, tris=1150); o.data.materials.append(U); i = np.array([p.material_index for p in o.data.polygons]); C = np.array([p.center[:] for p in o.data.polygons]); K = np.array([p.normal[:] for p in o.data.polygons]); o.data.polygons.foreach_set('material_index', np.where((K[:, 2] < -0.8) & (C[:, 2] < 0.012), 3, i).astype('i4')); on = On(o)
    # the collar: a stand-up one lying back, its two ends parting above the zip
    def col(n):
        u, v, _ = n.xyz(n.uv()); d = cloth(False)(n); inn = n.map(v, 0.50, 0.52); return dict(col=n.mix(d['col'], n.ramp(n.noise(0.0018, 3), [(0.3, '#23272e'), (0.7, '#363c46')]), inn), gloss=0.1, bump=d['bump'])
    CM = mat('collar', make=col, texel=1.1)
    def collar(U_, V_, fine):
        a = (1 - U_) * TAU; ca, sa = np.cos(a), np.sin(a); v = np.where(V_ < 0.5, V_ * 2, 2 - V_ * 2); inn = sm(0.46, 0.54, V_); fr = np.clip(sa, 0, 1); dip = np.clip(1 - np.abs(ca) / 0.36, 0, 1) ** 0.9 * (sa > 0); bk = np.clip(-sa, 0, 1)
        wx = 0.068 + 0.010 * v - inn * 0.0042; hz = 0.0125 + 0.004 * v - inn * 0.0040; L = 0.046 - 0.036 * dip + 0.013 * bk ** 0.5; y = 0.092 + v * L - 0.010 * fr * (1 - v); x = np.sign(ca) * np.abs(ca) ** 0.8 * wx; z = 0.0525 + 0.0045 * v + np.sign(sa) * np.abs(sa) ** 0.75 * hz; x = x + np.sign(ca) * dip * v * 0.004
        z = z - 0.006 * (v ** 3) * fr + 0.004 * v * bk
        if fine: z = z + n3(x, y, z, 0.025, 4, 2) * 0.0010
        return x, y, z
    sheet('collar', collar, (200, 80), None, CM, wrap=True, lu=np.r_[np.linspace(0, 0.5, 7), np.linspace(0.5, 1, 13)[1:]], lv=[0, 0.25, 0.46, 0.54, 0.75, 1])
    # its label, inside
    quad('tag', [(-0.016, 0.122, 0.0478), (0.016, 0.122, 0.0478), (0.016, 0.1430, 0.0502), (-0.016, 0.1430, 0.0502)], mat('tag', make=lambda n: (lambda u, v, w: dict(col=n.mix('#e9ebee', '#4fae57', n.mul(n.map(ad(n, v, 0.5), 0.16, 0.2, 1, 0), n.map(ad(n, u, 0.5), 0.32, 0.36, 1, 0))), gloss=0.2))(*n.xyz(n.uv()))))
    # the green piping from the collar out over each shoulder, with its stitching
    G = mat('piping', make=lambda n: dict(col=n.ramp(n.noise(0.002, 2), [(0.3, '#4fd95f'), (0.7, '#7df58a')]), gloss=0.35)); ST = mat('stitch', '#3c434d', 0.15)
    for s in (-1, 1):
        line = curve([(s * 0.066, 0.101), (s * 0.095, 0.0835), (s * 0.122, 0.060), (s * 0.140, 0.036), (s * 0.152, 0.012)], 8); onto(tube('pipe%d' % s, [(x, y, on.z(x, y, 0.0002)) for x, y in line], 0.00155, G, 10, n=3))
        for k, off in ((0, 0.0045), (1, -0.0045)): onto(tube('ps%d%d' % (s, k), [(x + s * off * 0.55, y + off * 0.83, on.z(x + s * off * 0.55, y + off * 0.83, -0.0002)) for x, y in line], 0.0005, ST, 6, n=2))
        arm = curve([(s * 0.163, 0.060), (s * 0.155, 0.02), (s * 0.150, -0.02), (s * 0.153, -0.06), (s * 0.161, -0.095)], 6); onto(tube('arm%d' % s, [(x, y, on.z(x, y, -0.0003)) for x, y in arm], 0.0006, ST, 6, n=2))
    # the zip's puller, at the bottom of the collar
    M = mat('pull', '#b9bdc4', 0.7, True); onto(box('slider', (0.0075, 0.010, 0.0032), M, (0, 0.076, on.z(0, 0.074) + 0.0016), r=0.0012)); onto(box('puller', (0.0048, 0.020, 0.0018), M, (0.0008, 0.060, on.z(0, 0.060) + 0.0026), (0, 0, 4), r=0.0008))
    # her name badge
    lab = svg('lisa', 720, 270, '''<rect width="720" height="270" rx="26" fill="#2a8a3a"/><rect x="12" y="12" width="696" height="246" rx="18" fill="#ffffff"/><text x="360" y="140" text-anchor="middle" font-family="Rubik" font-weight="800" font-size="150" letter-spacing="8" fill="#2a8a3a">LISA</text><text x="360" y="226" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="72" letter-spacing="1" fill="#2a8a3a">HAPPY TO HELP</text>''')
    BM = mat('badge', make=lambda n: dict(col=n.img(lab)[0], gloss=0.6), texel=3.0); bx, by_ = 0.084, 0.010; w, h = 0.072, 0.027; b = slab('badge', [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], 0.0028, BM); zz = on.z(bx, by_); K = on.hit((bx, by_, 0))[1]; place(b, rot=(-90, 0, 0)); q = Vector((0, 0, 1)).rotation_difference(K.lerp(Vector((0, 0, 1)), 0.5)); b.data.transform(Matrix.Translation((bx, by_, zz + 0.0022)) @ q.to_matrix().to_4x4() @ Matrix.Rotation(math.radians(4), 4, 'Z'))


# ================================================================== MICHAEL'S PAPERS, tied up with string
@thing('newspapers', tex=512, tris=1000, cage=0.006, view=(38, 16))
def newspapers():
    g = random.Random(5); page = svg('islandnews', 840, 600, '''<rect width="840" height="600" fill="#e9e2d9"/><g fill="#3a3634"><text x="420" y="74" text-anchor="middle" font-family="Playfair Display" font-weight="800" font-size="76" letter-spacing="2">The Island News</text><rect x="26" y="92" width="788" height="4"/><rect x="26" y="116" width="788" height="2"/><text x="420" y="190" text-anchor="middle" font-family="Libre Baskerville" font-weight="700" font-size="62">A WHITE CHRISTMAS?</text></g><rect x="250" y="222" width="340" height="230" fill="#a59d97"/><path d="M250 452 V380 Q330 330 420 372 T590 350 V452Z" fill="#dcd6cf"/><circle cx="360" cy="352" r="26" fill="#f2eeea"/><circle cx="360" cy="396" r="38" fill="#f2eeea"/><path d="M480 420 L520 280 L560 420Z" fill="#6c6560"/><g stroke="#8f8782" stroke-width="7" stroke-dasharray="190 14">''' + ''.join(f'<path d="M30 {y} H226"/><path d="M614 {y} H810"/>' for y in range(232, 580, 17)) + ''.join(f'<path d="M250 {y} H590" stroke-dasharray="162 16"/>' for y in range(474, 580, 17)) + '</g>')
    def paper(n):
        x, y, z = n.xyz(); wob = n.noise(0.03, 3); s = n.add(z, n.mul(wob, 0.0025)); f1 = n.noise(0.0021, 2, 0.6, at=n.vec(n.mul(x, 0.008), n.mul(y, 0.008), s)); f2 = n.noise(0.0060, 2, 0.6, at=n.vec(n.mul(x, 0.02), n.mul(y, 0.02), s)); rag = n.noise(0.0035, 3, at=n.scale(n.obj(), (1, 1, 1.4)))
        c = n.ramp(n.add(n.mul(f1, 0.62), n.mul(f2, 0.42)), [(0.36, '#8f6e66'), (0.45, '#c3a49a'), (0.53, '#e6d3ca'), (0.63, '#f8f0e8')]); c = n.mix(c, '#cfa99f', n.mul(n.map(n.noise(0.02, 2, at=n.scale(n.obj(), (0.3, 0.3, 1))), 0.45, 0.7), 0.5)); return dict(col=c, gloss=0.06, bump=n.bump(n.add(f1, n.mul(rag, 0.12)), 0.0014))
    P, UN = mat('paper', make=paper, texel=1.3), mat('underp', '#c9bdb4', 0.05, texel=0.1)
    z = 0.0; rows = []; W, D = 0.292, 0.205
    while z < 0.128: t = g.choice([0.0030, 0.0040, 0.0055, 0.0085]); rows.append((z, t, W + g.uniform(-0.007, 0.002), D + g.uniform(-0.007, 0.002), g.uniform(-0.0030, 0.0030), g.uniform(-0.0030, 0.0030), g.uniform(-1.1, 1.1))); z += t
    H = z; wave = lambda x, y, zz: zz + (zz / H) * (0.0042 * np.sin(x * 17 + 1.1) * np.cos(y * 13) + 0.0030 * np.clip(np.abs(x) / 0.15, 0, 1) ** 2 * np.sign(x) - 0.0026 * np.exp(-(x / 0.012) ** 2) - 0.0026 * np.exp(-(y / 0.012) ** 2))
    def ring(r, inset, zz, k, fine=False):
        a = math.radians(r[6]); L = rr(r[2] - inset * 2, r[3] - inset * 2, 0.004, k, 0); out = []
        for i, p in enumerate(L):
            q = L[(i + 1) % len(L)]; m = 26 if fine and math.dist(p[:2], q[:2]) > 0.05 else 1
            for j in range(m): x, y = p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m; X, Y = x * math.cos(a) - y * math.sin(a) + r[4], x * math.sin(a) + y * math.cos(a) + r[5]; out.append((X, Y, float(wave(X, Y, zz))))
        return out
    for i, r in enumerate(rows):
        b = min(0.0014, r[1] * 0.4); o = skin('p%d' % i, [ring(r, b, r[0], 3, 1), ring(r, b * 0.25, r[0] + b * 0.6, 3, 1), ring(r, 0, r[0] + r[1] * 0.5, 3, 1), ring(r, b * 0.3, r[0] + r[1] - b * 0.6, 3, 1), ring(r, b, r[0] + r[1], 3, 1)], P, 80, lo='none'); q = pts(o); K = normals(o); side = np.abs(K[:, 2]) < 0.75; setpts(o, q + K * (side * (noise(q * (1, 1, 2.0), 0.014, i, 2) * 0.0007 + noise(q * (0.25, 0.25, 1), 0.03, i + 40, 2) * 0.0016)).reshape(-1, 1))
    M = [tuple(np.mean([(r[0] + r[1] / 2,) + r[1:] for r in rows[i:i + 4]], 0)) for i in range(0, len(rows), 4)]      # (the light one: every four together, so each side is one piece on its picture)
    lo = skin('stack_lo', [ring(M[0], 0, 0.0005, 1)] + [ring(r, 0, r[0], 1) for r in M[1:-1]] + [ring(M[-1], 0.0002, H, 1)], [P, UN], 180, cap=(True, True)); lo.data.polygons[len(lo.data.polygons) - 1].material_index = 1; lo.data.polygons[len(lo.data.polygons) - 2].material_index = 1; LOW['p0'] = lo
    # the one on top: its front page, a corner of it curling up
    TP = mat('top', make=lambda n: dict(col=n.mix(n.img(page)[0], '#cbb9b0', n.mul(n.map(n.noise(0.05, 3), 0.45, 0.75), 0.4)), gloss=0.08, bump=n.bump(n.noise(0.03, 3), 0.002)), texel=1.5)
    def top(U, V, fine):
        x = (U - 0.5) * (W - 0.002); y = (V - 0.5) * (D - 0.002); c = np.clip((U * 0.55 + (1 - V) * 0.45) / 0.34, 0, 1); lift = 0.017 * (1 - c) ** 2 + 0.006 * np.clip(1 - U / 0.16, 0, 1) ** 2; return x + lift * 0.12, y, wave(x, y, H + 0.0012) + lift
    sheet('page', top, (60, 44), None, TP, lu=[0, 0.08, 0.2, 0.5, 0.8, 1], lv=[0, 0.25, 0.5, 0.75, 0.9, 1])
    # string: once round each way, its knot on top
    TW = twine('string', '#f1e7cc', '#d6c8a4', 90, 0.6)
    def path(L, ax): h = L / 2 + 0.0024; zt = H + 0.0012; Q = [(0, zt), (h * 0.5, zt), (h - 0.006, zt - 0.0005), (h - 0.0008, zt - 0.004), (h + 0.0004, H * 0.75), (h + 0.0004, H * 0.4), (h, 0.006), (h - 0.003, 0.0014), (0, 0.0010), (-h + 0.003, 0.0014), (-h, 0.006), (-h - 0.0004, H * 0.4), (-h - 0.0004, H * 0.75), (-h + 0.0008, zt - 0.004), (-h + 0.006, zt - 0.0005), (-h * 0.5, zt)]; return [((0.004, d, q) if ax else (d, -0.002, q)) for d, q in Q]
    for ax, L in ((0, W), (1, D)): tube('str%d' % ax, path(L, ax), 0.0014, TW, 8, 4, 8, 1, closed=True)
    K = mat('knot', make=lambda n: dict(col=n.ramp(n.wave(0.0016, 'DIAGONAL'), [(0.2, '#c9bc9c'), (0.7, '#efe6cf')]), gloss=0.08, bump=n.bump(n.wave(0.0016, 'DIAGONAL'), 0.0006))); ball('knot', 0.0042, K, (0.004, -0.002, H + 0.0028), (1.25, 1, 0.8), sub=4, lo=1)
    for i, (dx, dy) in enumerate(((0.026, -0.016), (0.020, 0.022))): tube('tail%d' % i, [(0.004, -0.002, H + 0.003), (0.004 + dx * 0.5, -0.002 + dy * 0.7, H + 0.0044), (0.004 + dx, -0.002 + dy, H + 0.0022)], 0.0014, TW, 8, 4, 6, 2)


# ================================================================== NAN'S SLIPPERS
@thing('slippers', tex=384, tris=1500, ao=0.55, cage=0.006, view=(38, 32))
def slippers():
    def fluff(n):
        v = n.voronoi(0.0042, 'SMOOTH_F1', at=n.add_v(n.obj(), n.noise_c(0.006), 0.003)); a = n.noise(0.0022, 4, 0.8, distort=1.5); big = n.noise(0.03, 3); h = n.add(n.mul(n.map(v, 0.15, 0.75, 1, 0), 0.65), n.mul(a, 0.5)); c = n.ramp(n.add(n.mul(h, 0.8), n.mul(big, 0.2)), [(0.22, '#dcd5c8'), (0.48, '#ede8de'), (0.72, '#f8f5ef')]); return dict(col=c, gloss=0.02, bump=n.bump(h, 0.0016))
    def rimm(n): u, v, _ = n.xyz(n.uv()); w = n.map(n.math('SINE', n.mul(n.add(n.mul(u, 170), v), TAU)), -1, 1); return dict(col=n.mix('#c9c3b8', '#e8e3d9', w), gloss=0.12, bump=n.bump(w, 0.0004))
    F, R, SO = mat('fluff', make=fluff), mat('rim', make=rimm), mat('sole', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#b9b4ab'), (0.7, '#d3cec5')]), gloss=0.1, bump=n.bump(n.voronoi(0.004), 0.0006)), texel=0.6)
    L = 0.268; hw = by((0, 0.0), (0.012, 0.0145), (0.04, 0.0260), (0.10, 0.0385), (0.2, 0.0475), (0.32, 0.0505), (0.5, 0.0465), (0.68, 0.0415), (0.84, 0.0400), (0.93, 0.0330), (0.975, 0.0220), (0.993, 0.0110), (1, 0.0)); mid = by((0, -0.006), (0.3, 0.0), (0.6, 0.003), (1, 0.0))
    for s in (-1, 1):
        cx = s * 0.062; tt = np.concatenate([np.linspace(0, 1, 40) ** 2 * 0.2, np.linspace(0.2, 0.8, 24)[1:-1], 1 - np.linspace(1, 0, 40) ** 2 * 0.2]); right = [(cx + s * float(at(mid, t)) + float(at(hw, t)), -L / 2 + t * L) for t in tt]; left = [(cx + s * float(at(mid, t)) - float(at(hw, t)), -L / 2 + t * L) for t in tt[1:-1][::-1]]; out = right + left; n = len(out)
        k_ = np.r_[0, np.cumsum([math.dist(out[i], out[(i + 1) % n]) for i in range(n)])]; pick = lambda k: [(float(np.interp(d, k_, [p[0] for p in out] + [out[0][0]])), float(np.interp(d, k_, [p[1] for p in out] + [out[0][1]]))) for d in np.linspace(0, k_[-1], k + 1)[:-1]]
        ring = lambda O_, z, g=0.0: [((x - cx) * (1 + g) + cx, y * (1 + g * 0.6), z) for x, y in O_]
        sk = skin('sole%d' % s, [ring(out, 0, -0.05), ring(out, 0.002), ring(out, 0.0125, 0.01), ring(out, 0.0150, -0.01)], SO, 50); LOW[sk.name] = skin('sole%d_lo' % s, [ring(pick(32), 0.0), ring(pick(32), 0.0125, 0.01)], SO, 50, cap=(True, False))
        light(tube('rim%d' % s, [(x, y, 0.0142) for x, y in pick(72)], 0.0038, R, 10, 4, 2, 1, closed=True), base._tube('rim%dl' % s, [(x, y, 0.0142) for x, y in pick(32)], [0.0038] * 32, R, 4, True))
        X = lambda t, q, inn=0.0: cx + s * at(mid, t) + q * np.maximum(at(hw, t) - inn, 0)
        # the insole, plump
        def insole(U, V, fine):
            t = np.where(V < 0.5, 2 * V * V, 1 - 2 * (1 - V) ** 2) * 0.985 + 0.0075; q = np.sin((U - 0.5) * math.pi); z = 0.0130 + 0.0055 * np.clip(np.cos((U - 0.5) * math.pi), 0, 1) ** 0.5 * np.minimum(1, np.minimum(t, 1 - t) * 30) ** 0.5; x, y = X(t, q, 0.0015), -L / 2 + t * L
            return x, y, z + (n3(x, y, z, 0.006, 2, 3) * 0.0016 if fine else 0)
        sheet('in%d' % s, insole, (90, 200), (4, 8), F, lu=np.linspace(0, 1, 5), lv=np.array([0.42, 0.55, 0.66, 0.76, 0.84, 0.91, 0.96, 1.0]))
        # the upper: a dome over the toes, open behind
        ht = by((0, 0.0), (0.012, 0.0135), (0.04, 0.0245), (0.10, 0.0375), (0.2, 0.0490), (0.34, 0.0600), (0.5, 0.0700), (0.6, 0.0740))
        def upper(U, V, fine, s=s, X=X):
            th = math.pi * U; sn = np.clip(np.sin(th), 0, 1); T = 0.56 * V ** 1.7; t = np.clip(T + 0.030 * (1 - sn ** 1.5) * V ** 4, 0, 1); q = -np.sign(np.cos(th)) * np.abs(np.cos(th)) ** 0.85; x = X(t, q); z = 0.0135 + sn ** 0.82 * at(ht, np.minimum(t, 0.6)); y = -L / 2 + t * L; o = np.stack([q, -0.35 * (1 - V), sn], 0); o = o / np.linalg.norm(o, axis=0)
            k = 0.0014 + n3(x, y, z, 0.018, 3 + s, 2) * 0.0017 + (n3(x, y, z, 0.0080, 1, 3) * 0.0016 if fine else 0); return x + o[0] * k, y + o[1] * k, z + o[2] * k * (sn > 0.02)
        sheet('up%d' % s, upper, (170, 170), None, F, lu=np.linspace(0, 1, 12), lv=[0, 0.12, 0.25, 0.40, 0.56, 0.72, 0.87, 1])
        # its hem, and the shade inside
        U = np.linspace(0.0, 1, 15)[None, :]; x, y, z = [np.broadcast_to(q, U.shape)[0] for q in upper(U, 0 * U + 1, False)]
        tube('hem%d' % s, [(float(a), float(b) - 0.001, float(c)) for a, b, c in zip(x, y, z)], 0.0042, F, 14, 5, 6, 1); puff(bpy.data.objects['hem%d' % s], lambda p, k: noise(p, 0.006, 5, 2) * 0.0016)
        def lining(U, V, fine, upper=upper, cx=cx): x, y, z = upper(1 - U, V * 0.93 + 0.05, False); return cx + (x - cx) * 0.965, y, 0.013 + (z - 0.013) * 0.95
        sheet('lin%d' % s, lining, (30, 24), (7, 3), mat('lining', make=lambda n: dict(col=n.ramp(n.noise(0.003, 3), [(0.3, '#b7ae9f'), (0.7, '#ddd5c6')]), gloss=0.02, bump=n.bump(n.noise(0.003, 3), 0.001)), texel=0.6))


# ================================================================== GRANDAD'S CAP
@thing('flat-cap', tex=384, tris=900, cage=0.006, view=(52, 20))
def flatcap():
    def tweed(kind):
        def make(n):
            x, y, z = n.xyz()
            def bone(p, q, c=0.0120, pitch=0.0030):
                f = n.math('FRACT', n.math('DIVIDE', n.add(p, 1.0), c * 2)); tri = n.mul(ad(n, f, 0.5), 2); half = n.math('GREATER_THAN', f, 0.5); w = n.math('SINE', n.mul(n.add(n.math('DIVIDE', n.add(q, n.mul(tri, c * 1.05)), pitch), n.mul(half, 0.5)), TAU)); return n.map(w, -0.55, 0.55)
            seam = None
            if kind == 'peak': b = bone(x, y)
            else:
                top = bone(x, n.add(y, n.mul(z, -0.75))); side = bone(n.add(n.mul(z, 0.94), n.mul(y, -0.34)), n.add(n.mul(y, 0.94), n.mul(z, 0.34))); rear = bone(n.mul(n.math('ARCTAN2', x, y), 0.105), z)
                zs = n.map(y, -0.112, 0.068, 0.016, 0.066, False); inside = n.mul(n.math('GREATER_THAN', zs, z), n.math('LESS_THAN', y, 0.068)); behind = n.mul(n.math('GREATER_THAN', y, 0.068), n.math('LESS_THAN', z, 0.066)); b = n.add(n.mul(top, n.math('SUBTRACT', 1, n.add(inside, behind))), n.add(n.mul(side, inside), n.mul(rear, behind)))
                near = lambda d, w=0.0011: n.map(n.math('ABSOLUTE', d), w * 0.35, w * 1.6, 1, 0); s1 = n.mul(near(n.math('SUBTRACT', zs, z)), n.math('LESS_THAN', y, 0.069)); s2 = n.mul(near(n.math('SUBTRACT', y, 0.068)), n.math('LESS_THAN', z, 0.067)); s3 = n.mul(near(x), n.mul(n.math('GREATER_THAN', y, 0.07), n.math('LESS_THAN', z, 0.075))); seam = n.math('MAXIMUM', n.math('MAXIMUM', s1, s2), s3)
            fz = n.noise(0.0013, 4, 0.8, distort=1.5); big = n.noise(0.03, 3); yarn = n.noise(0.0022, 3, 0.7)
            pale = n.ramp(yarn, [(0.25, '#8b8a66'), (0.5, '#a09d78'), (0.75, '#b5b08c')]); dark = n.ramp(yarn, [(0.25, '#30331f'), (0.5, '#42462e'), (0.75, '#585b3d')]); c = n.mix(dark, pale, n.map(n.add(n.mul(b, 0.75), n.mul(fz, 0.5)), 0.30, 0.95)); fleck = n.noise(0.0028, 2, 0.5, at=n.scale(n.obj(), (1.1, 0.8, 1))); c = n.mix(c, '#8a5a2c', n.mul(n.map(fleck, 0.66, 0.72), 0.75)); c = n.mix(c, '#4d6a78', n.mul(n.map(fleck, 0.28, 0.34, 1, 0), 0.6)); c = n.mix(c, '#2a2d1c', n.mul(n.map(big, 0.4, 0.7), 0.18))
            h = n.add(n.mul(b, 0.5), n.mul(fz, 0.8))
            if seam: c = n.mix(c, '#1d1f12', n.mul(seam, 0.85)); h = n.add(h, n.mul(seam, -2.2))
            else: ed = n.map(ad(n, n.xyz(n.uv())[1], 0.42), 0.004, 0.012, 1, 0); c = n.mix(c, '#23251a', n.mul(ed, 0.7)); h = n.add(h, n.mul(ed, -1.2))
            return dict(col=c, gloss=0.03, bump=n.bump(h, 0.0008))
        return make
    T, PK = mat('tweed', make=tweed('crown')), mat('peak', make=tweed('peak')); c0 = 0.014
    def crown(U, V, fine):
        a = U[0] * TAU; s, c = np.sin(a), -np.cos(a); e = lambda rx, yf, yb, cy=c0: np.stack([s * rx, cy + c * np.where(c < 0, yf, yb)], -1); z = lambda front, side, back: np.where(c < 0, side + (front - side) * np.abs(c) ** 1.4, side + (back - side) * np.abs(c) ** 1.4)
        R0 = e(0.0765, 0.100, 0.094); R2 = e(0.0980, 0.142, 0.106); ap = np.array([0, 0.052])
        rings = [(R0, z(0.0150, 0.0015, 0.0015)), (R0 + (R2 - R0) * 0.62, z(0.0165, 0.0150, 0.0190)), (R2, z(0.0245, 0.0370, 0.0480)), (R2 + (ap - R2) * 0.13, z(0.0400, 0.0615, 0.0730)), (R2 + (ap - R2) * 0.36, z(0.0620, 0.0840, 0.0895)), (R2 + (ap - R2) * 0.68, z(0.0850, 0.0960, 0.0975)), (R2 * 0 + ap, 0 * s + 0.0995)]
        C = np.stack([np.concatenate([p, q[:, None]], -1) for p, q in rings]); Q = _P([0, 0.10, 0.26, 0.42, 0.60, 0.80, 1], C, axis=0)(V[:, 0]); x, y, zz = Q[..., 0], Q[..., 1], Q[..., 2]; w = sm(0.05, 0.3, V)
        k = n3(x, y, zz, 0.05, 6, 2) * 0.0028 * w + (n3(x, y, zz * 1.5, 0.018, 2, 2) * 0.0007 * w if fine else 0); r = 1 + k * 5; return x * r, y * r, zz + k
    sheet('crown', crown, (200, 140), None, T, wrap=True, lu=np.linspace(0, 1, 33), lv=[0, 0.10, 0.22, 0.34, 0.47, 0.62, 0.80, 1])
    # the peak: a stiff crescent under the front of it, its edge turned down a little
    def peak(U, V, fine):
        q = (0.5 - U) * 2; a = q * math.radians(66); v = np.where(V < 0.44, V / 0.44, np.where(V > 0.56, (1 - V) / 0.44, 1)); under = sm(0.44, 0.56, V); edge = np.maximum(0, 1 - np.abs(q) ** 3.2); xi, yi = np.sin(a) * 0.073, c0 - np.cos(a) * 0.092; xo, yo = np.sin(a) * (0.073 + 0.022 * edge), c0 - np.cos(a) * (0.092 + 0.072 * edge); x, y = xi + (xo - xi) * v, yi + (yo - yi) * v; z = 0.0155 - 0.0075 * v ** 1.6 - 0.0070 * np.abs(q) ** 2 - under * 0.0040 * edge ** 0.3; return x, y, np.maximum(z, 0.0003 + 0.001 * (1 - under))
    sheet('peak', peak, (120, 60), None, PK, lu=np.linspace(0, 1, 15), lv=[0, 0.25, 0.44, 0.56, 1], smooth=60)
    # inside: a satin lining and its band
    LN = mat('lining', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.wave(0.0085, 'DIAGONAL', 1.0), [(0.3, '#3a2c1c'), (0.7, '#54412a')]), '#2a1d12', n.map(z, 0.024, 0.026, 1, 0)), gloss=0.45))(*n.xyz()), texel=0.55)
    def lining(U, V, fine): x, y, z = crown(1 - U, 0 * V, False); k = np.clip(np.cos(V * math.pi / 2), 0, 1) ** 0.7; return x * 0.985 * k, c0 + (y - c0) * 0.985 * k + 0.02 * (1 - k), z + np.sin(V * math.pi / 2) * 0.066
    sheet('lining', lining, (48, 12), (14, 3), LN, wrap=True)


# ================================================================== GRANDAD'S SCARF, over its hook
@thing('scarf', tex=384, tris=620, cage=0.005, view=(14, 6))
def scarf():
    LEN = 1.075; H = 0.545
    def check(n):
        u, v, _ = n.xyz(n.uv()); X = n.math('PINGPONG', n.mul(u, 2.0), 1.0)
        def band(p, c, w, soft=0.12): return n.map(ad(n, p, c), w * (1 - soft), w * (1 + soft), 1, 0)
        L = n.math('FRACT', n.add(n.mul(v, LEN / 0.158), 0.30)); hb = band(L, 0.30, 0.055); hg = band(L, 0.62, 0.060); hn = band(L, 0.46, 0.012); vb = n.math('MAXIMUM', band(X, 0.30, 0.050), band(X, 0.90, 0.045)); vg = n.math('MAXIMUM', band(X, 0.17, 0.035), band(X, 0.77, 0.035)); vl = n.math('MAXIMUM', band(X, 0.44, 0.010), band(X, 0.58, 0.010))
        tw = n.map(n.wave(0.0024, 'DIAGONAL', 0.4), 0.15, 0.85); fz = n.noise(0.0014, 4, 0.8, distort=1.4); c = n.mix('#141a34', '#1f2747', n.map(fz, 0.35, 0.7)); g = lambda c, col, f, on: n.mix(c, col, n.mul(n.mul(on, f), n.map(tw, 0, 1, 0.65, 1.0)))
        c = g(c, '#6f86b8', 0.72, vb); c = g(c, '#5d6068', 0.62, vg); c = g(c, '#3d4a78', 0.6, vl); c = g(c, '#7d9bcf', 0.80, hb); c = g(c, '#6a6a66', 0.72, hg); c = g(c, '#34406c', 0.7, hn); c = g(c, '#b5c8ea', 0.75, n.mul(hb, vb)); c = n.mix(c, '#8c94a6', n.mul(n.map(fz, 0.6, 0.75), 0.18)); return dict(col=c, gloss=0.03, bump=n.bump(n.add(n.mul(tw, 0.4), fz), 0.0008))
    def grey(n): tw = n.map(n.wave(0.0030, 'DIAGONAL', 0.3), 0.2, 0.8); fz = n.noise(0.0014, 4, 0.8, distort=1.4); c = n.ramp(n.add(n.mul(tw, 0.45), n.mul(fz, 0.6)), [(0.3, '#3c4043'), (0.52, '#5b6063'), (0.75, '#7b8082')]); return dict(col=c, gloss=0.03, bump=n.bump(n.add(n.mul(tw, 0.5), fz), 0.0008))
    A, B = mat('check', make=check), mat('grey', make=grey)
    # one long flat tube: up the front, over the hook, down the back; its outside the check, its inside the grey
    rad = 0.0105; zc = H - rad - 0.0045; Lf, Lb = zc - 0.0005, zc - 0.012; arc = math.pi * rad; TOT = Lf + arc + Lb
    def f(U, V, fine):
        d = V * TOT; up = d < Lf; ov = (d >= Lf) & (d <= Lf + arc); th = np.clip((d - Lf) / arc, 0, 1) * math.pi; yc = np.where(up, -rad, np.where(ov, -rad * np.cos(th), rad)); zz = np.where(up, d + (zc - Lf), np.where(ov, zc + rad * np.sin(th), zc - (d - Lf - arc))); ny = np.where(up, -1, np.where(ov, -np.cos(th), 1)); nz = np.where(ov, np.sin(th), 0)
        down = np.clip((zc - zz) / zc, 0, 1); w = 0.040 + 0.0125 * sm(0, 0.35, down) + 0.0015 * down; x0 = np.where(d < TOT / 2, 0.010 * down ** 0.8, -0.016 * down ** 0.8); q = U * TAU; cu, su = np.cos(q), np.sin(q)      # su > 0: the outside
        h = 0.0036 * (1 + 0.25 * np.sin(cu * 2)); x = x0 - cu * w; o = np.sign(su) * np.abs(su) ** 0.55 * h; bunch = 0.0050 * np.exp(-((zz - H) / 0.10) ** 2); wav = np.sin(x * 85 + 0.6) * bunch + n3(x, zz * 0.35, yc * 9, 0.045, 4, 2) * 0.0036 * down
        o = o + wav + (n3(x, zz, yc * 7, 0.012, 2, 2) * 0.0004 if fine else 0); return x, yc + ny * o, np.maximum(zz + nz * o, 0.0)
    k = Lf / TOT; k2 = (Lf + arc) / TOT; lv = np.r_[np.linspace(0, k, 9), k + (k2 - k) * np.array([0.25, 0.5, 0.75]), np.linspace(k2, 1, 9)]
    o = sheet('scarf', f, (64, 520), None, [A, B], wrap=True, lu=[0, 0.05, 0.17, 0.33, 0.45, 0.5, 0.55, 0.75, 0.95, 1], lv=lv, join=False)
    for q in (o, LOW[o.name]): u = np.empty(len(q.data.loops) * 2, 'f'); q.data.uv_layers['src'].data.foreach_get('uv', u); u = u.reshape(-1, 4, 2)[:, :, 0].mean(1); q.data.polygons.foreach_set('material_index', (u > 0.5).astype('i4'))
    # (its ends shut)
    for nm, v in (('e0', 0.0), ('e1', 1.0)):
        def end(U, V, fine, v=v): x, y, z = f(U, 0 * V + v, False); return x.mean() + (x - x.mean()) * V, y.mean() + (y - y.mean()) * V, z
        sheet(nm, end, (40, 3), None, A, wrap=True, lu=np.linspace(0, 1, 9), lv=[0, 1])


# ================================================================== TEDDY'S BOWL, and his treats
def kibble(name, p, r, m, g, lo=None):
    o = ball(name, r, m, (0, 0, 0), (1.0, g.uniform(0.80, 1.0), g.uniform(0.46, 0.62)), sub=3, lo=1); place(o, p, (g.uniform(-55, 55), g.uniform(-55, 55), g.uniform(0, 360)))
    if lo is None: onto(o)
    return o
@thing('dog-bowl', tex=384, tris=1000, cage=0.007, ref='dog-bowl-2', view=(0, 32))
def dogbowl():
    paw = '<g fill="#0b0b0d"><path d="M0 -10 C44 -10 60 28 84 56 C106 82 88 112 54 108 C32 105 20 98 0 98 C-20 98 -32 105 -54 108 C-88 112 -106 82 -84 56 C-60 28 -44 -10 0 -10Z"/><ellipse cx="0" cy="-74" rx="33" ry="50"/><ellipse cx="-82" cy="-40" rx="30" ry="44" transform="rotate(-20 -82 -40)"/><ellipse cx="82" cy="-40" rx="30" ry="44" transform="rotate(20 82 -40)"/></g>'
    wrap = svg('bowl2', 1800, 260, f'<rect width="1800" height="260" fill="#ece6d9"/><g transform="translate(900 126) scale(0.60 0.93)">{paw}</g>' + ''.join(f'<text transform="translate({x} 168) scale(0.66 1)" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="120" letter-spacing="10" fill="#0b0b0d">TEDDY</text>' for x in (0, 1800)))
    E = mat('enamel', make=lambda n: (lambda x, y, z: dict(col=n.img(wrap, n.vec(n.xyz(n.uv())[0], n.map(z, 0.0115, 0.0510, 0, 1, False), 0))[0], gloss=0.85))(*n.xyz()), texel=1.7)
    RB, ST = mat('rubber', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#1a1b1e'), (0.7, '#2a2c30')]), gloss=0.35)), mat('steel', make=lambda n: dict(col='#c6c9cc', gloss=n.map(n.noise(0.002, 3, at=n.scale(n.obj(), (1, 1, 12))), 0.3, 0.7, 0.6, 0.85), metal=True))
    foot = [(0, 0.0004), (0.084, 0.0), (0.0895, 0.0012), (0.0905, 0.0040), (0.0895, 0.0080), (0.0860, 0.0105), (0.0838, 0.0110)]; side = curve([(0.0838, 0.0110), (0.0800, 0.0190), (0.0745, 0.0340), (0.0695, 0.0480), (0.0686, 0.0515)], 4)[1:]; rim = [(0.0688, 0.0525), (0.0686, 0.0545), (0.0670, 0.0558), (0.0650, 0.0555), (0.0636, 0.0540), (0.0622, 0.0490), (0.0600, 0.0380)]
    turned('bowl', foot + side + rim, [(0.0860, 0.0), (0.0905, 0.0030), (0.0893, 0.0085), (0.0838, 0.0110), (0.0770, 0.0270), (0.0688, 0.0515), (0.0680, 0.0552), (0.0650, 0.0557), (0.0632, 0.0530), (0.0615, 0.0400)], [RB, E, ST], 128, 32, [0] * (len(foot) - 1) + [1] * len(side) + [2] * len(rim), [0, 0, 0, 1, 1, 2, 2, 2, 2])
    # biscuits, heaped: a layer of real ones baked on, and some modelled on the top
    g = random.Random(11); top = lambda r: 0.0565 - 0.0105 * (r / 0.062) ** 2.2; KM = [mat('k%d' % i, make=lambda n, c=c: dict(col=n.mix(n.ramp(n.noise(0.0035, 3), [(0.3, c[0]), (0.7, c[1])]), c[0], n.map(n.noise(0.0012, 2), 0.55, 0.75)), gloss=0.18, bump=n.bump(n.noise(0.0016, 4, 0.7), 0.0006))) for i, c in enumerate([('#74451f', '#9a6032'), ('#84502a', '#ad7340'), ('#5f381b', '#855029'), ('#b26d1f', '#da9838')])]
    turned('heap', [(0.0628, 0.036), (0.0615, top(0.0615) - 0.005)] + [(r, top(r) - 0.0045) for r in (0.055, 0.045, 0.033, 0.018)] + [(0, top(0) - 0.0045)], [(0.0628, 0.038), (0.0600, top(0.060) - 0.0015), (0.050, top(0.05) - 0.0005), (0.034, top(0.034) - 0.0005), (0.017, top(0.017)), (0, top(0))], mat('dark', '#3b210f', 0.1), 64, 20); q = LOW['heap']; p = pts(q); p[:, 2] += noise(p, 0.012, 2, 2) * 0.0022 * (np.hypot(p[:, 0], p[:, 1]) < 0.055); setpts(q, p); i = 0
    for ring, r in enumerate(np.arange(0, 0.0600, 0.0062)):
        m = max(1, int(TAU * r / 0.0088))
        for j in range(m): a = (j + g.random() * 0.5) / m * TAU + ring; q_ = r + g.uniform(-0.0012, 0.0012); kibble('kb%d' % i, (math.cos(a) * q_, math.sin(a) * q_, top(q_) - 0.0022 + g.uniform(-0.0012, 0.0012)), g.uniform(0.0056, 0.0066), KM[g.choices([0, 1, 2, 3], [5, 5, 3, 1.4])[0]], g); i += 1
    for j in range(18): r = 0.054 * math.sqrt((j + 0.5) / 18); a = j * 2.39996; kibble('kt%d' % j, (math.cos(a) * r, math.sin(a) * r, top(r) + 0.0024), g.uniform(0.0060, 0.0068), KM[g.choices([0, 1, 2, 3], [4, 5, 2, 3])[0]], g, lo=1)


def bone(name, L, m, lo=False):
    """a bone biscuit lying flat, L long"""
    r = L * 0.155; w = L * 0.115; cx = L / 2 - r; lobe = lambda cx, cy, a, b, k=7: [(cx + math.cos(math.radians(a + (b - a) * i / k)) * r, cy + math.sin(math.radians(a + (b - a) * i / k)) * r) for i in range(k + 1)]
    b = slab(name, lobe(cx, -r * 0.82, -150, 35) + lobe(cx, r * 0.82, -35, 150) + lobe(-cx, r * 0.82, 30, 215) + lobe(-cx, -r * 0.82, 145, 330), L * 0.22, m, bevel=L * 0.075, seg=3, lo=0); place(b, rot=(-90, 0, 0))
    if not lo: return onto(b)
    t = slab(name + '_l', [(cx + r, -r), (cx + r, r), (cx, r * 1.8), (cx - r, w), (-cx + r, w), (-cx, r * 1.8), (-cx - r, r), (-cx - r, -r), (-cx, -r * 1.8), (-cx + r, -w), (cx - r, -w), (cx, -r * 1.8)], L * 0.20, m); return light(b, place(t, rot=(-90, 0, 0)))
@thing('treats-jar', tex=384, tris=1500, cage=0.009, ref='none', view=(18, 14))
def treats():
    lab = svg('treats', 900, 560, '''<rect width="900" height="560" rx="46" fill="#c8102e"/><rect x="22" y="22" width="856" height="516" rx="32" fill="#fffdf8"/><g fill="#c8102e"><g font-family="Fredoka" font-weight="700" text-anchor="middle"><text x="450" y="174" font-size="166" letter-spacing="2">TEDDY'S</text><text x="450" y="328" font-size="172" letter-spacing="4">TREATS</text></g><rect x="90" y="368" width="720" height="8" rx="4"/><text x="450" y="474" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="84">(NOT FOR MICHAEL)</text></g>''')
    BM = [mat('b%d' % i, make=lambda n, c=c: dict(col=n.mix(n.ramp(n.noise(0.004, 4), [(0.3, c[0]), (0.7, c[1])]), c[2], n.mul(n.map(n.noise(0.0014, 2), 0.60, 0.72), 0.8)), gloss=0.12, bump=n.bump(n.noise(0.0018, 4, 0.7), 0.0006))) for i, c in enumerate([('#a86a30', '#cc9250', '#7d4a1e'), ('#8a5324', '#b0733a', '#5e3414'), ('#c48c4c', '#e0b478', '#96602a')])]
    g = random.Random(4); R = 0.0425; TOP = 0.112
    turned('core', [(0, 0.007), (R - 0.004, 0.0072), (R - 0.0015, 0.010), (R - 0.0015, TOP - 0.004), (R - 0.008, TOP), (0, TOP)], [(0.0, 0.0062), (R, 0.0062), (R + 0.0002, 0.030), (R - 0.0002, 0.055), (R + 0.0002, 0.082), (R, TOP - 0.002), (R - 0.010, TOP + 0.001), (0, TOP + 0.001)], mat('dark', '#4a2a12', 0.1), 64, 18); i = 0
    for row in range(11):
        for j in range(8):
            a = (j + row * 0.5 + g.uniform(-0.18, 0.18)) / 8 * TAU; b = bone('bn%d' % i, g.uniform(0.027, 0.033), BM[g.choices([0, 1, 2], [5, 3, 3])[0]]); z = 0.0125 + row * 0.0098 + g.uniform(-0.002, 0.002); spin = g.uniform(-75, 75); i += 1
            # stood against the glass, bent to its curve
            place(b, rot=(90 + g.uniform(-14, 14), 0, 0)); place(b, rot=(0, spin, 0)); P = pts(b); ang = P[:, 0] / R; rad = R - 0.0022 - P[:, 1]; setpts(b, np.stack([np.sin(ang + a) * rad, -np.cos(ang + a) * rad, np.clip(P[:, 2] + z, 0.0062, 1)], 1))
    for j in range(11):      # the ones on top, loose
        a = j * 2.4; r = 0.0285 * math.sqrt((j + 0.3) / 11); b = bone('bt%d' % j, g.uniform(0.029, 0.034), BM[g.randrange(3)], True); place(b, rot=(g.uniform(-24, 24), g.uniform(-24, 24), g.uniform(0, 360))); place(b, (math.cos(a) * r, math.sin(a) * r, TOP + 0.0035 + (j % 3) * 0.004))
    # the glass, and its paper label
    GL = mat('glass', glass=('#eaf6f4', 0.16)); lathe('jar', [(0, 0.0004), (0.044, 0.0), (0.0485, 0.0016), (0.0502, 0.0055), (0.0504, 0.012), (0.0504, 0.120), (0.0494, 0.1305), (0.0465, 0.1375), (0.0452, 0.1405), (0.0452, 0.1500)], GL, 64, 24)
    lathe('foot', [(0.0, 0.0046), (0.0470, 0.0050)], mat('basering', glass=('#d5ebe6', 0.42)), 48, 24)
    def label(U, V, fine): a = (U - 0.5) * 1.62; return np.sin(a) * 0.0508, -np.cos(a) * 0.0508, 0.0385 + V * 0.0520
    sheet('label', label, (40, 4), (8, 1), mat('label', make=lambda n: dict(col=n.img(lab)[0], gloss=0.3, bump=n.bump(n.noise(0.004, 2), 0.0002)), texel=2.3))
    # the lid: red, with a round knob
    RD = mat('lid', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#b70e29'), (0.7, '#cf1a35')]), gloss=0.72, bump=n.bump(n.noise(0.003, 2), 0.0001)))
    turned('lid', [(0, 0.1432), (0.0500, 0.1432), (0.0516, 0.1442), (0.0520, 0.1460), (0.0520, 0.1610), (0.0512, 0.1642), (0.0485, 0.1662)] + curve([(0.0460, 0.1668), (0.030, 0.1702), (0.012, 0.1720), (0.0070, 0.1728)], 4) + curve([(0.0062, 0.1745), (0.0068, 0.1770), (0.0125, 0.1810), (0.0148, 0.1862), (0.0125, 0.1922), (0.0065, 0.1956), (0, 0.1962)], 5), [(0.0452, 0.1432), (0.0520, 0.1440), (0.0520, 0.1615), (0.0490, 0.1660), (0.030, 0.1702), (0.0068, 0.1728), (0.0066, 0.1765), (0.0130, 0.1815), (0.0147, 0.1870), (0.0110, 0.1935), (0, 0.1962)], RD, 96, 24)
    for z in (0.1482, 0.1580): onto(torus('band%g' % z, 0.0520, 0.0007, RD, (0, 0, z), seg=96, side=8))


# ================================================================== THE WELLIES, muddy
@thing('wellies', tex=512, tris=1900, cage=0.008, view=(62, 10))
def wellies():
    def rubber(n):
        x, y, z = n.xyz(); big = n.noise(0.05, 4, 0.6); f = n.noise(0.006, 5, 0.75); sp = n.noise(0.0035, 3, 0.6); streak = n.noise(0.010, 4, 0.7, at=n.scale(n.obj(), (1, 1, 0.12)))
        c = n.ramp(n.add(n.mul(big, 0.6), n.mul(f, 0.4)), [(0.3, '#25352a'), (0.52, '#344a3a'), (0.75, '#4a5e4c')]); c = n.mix(c, '#7f8a6e', n.mul(n.map(streak, 0.54, 0.70), 0.55)); scr = n.noise(0.0025, 3, 0.7, at=n.scale(n.obj(), (1.6, 1.6, 0.18))); c = n.mix(c, '#a3a58c', n.mul(n.map(scr, 0.61, 0.69), 0.75))
        lvl = n.add(n.map(z, 0.02, 0.135, 0.95, 0.0, False), n.mul(n.math('SUBTRACT', big, 0.5), 1.5)); lvl = n.add(lvl, n.map(y, -0.10, 0.02, 0.18, 0.0)); mud = n.map(n.add(lvl, n.mul(n.math('SUBTRACT', f, 0.5), 0.9)), 0.42, 0.58); spl = n.mul(n.map(n.add(sp, n.map(z, 0.05, 0.34, 0.16, -0.02, False)), 0.70, 0.735), 0.95); on = n.math('MAXIMUM', mud, spl)
        m = n.ramp(n.add(n.mul(n.noise(0.02, 4, 0.7), 0.6), n.mul(f, 0.4)), [(0.28, '#4a3b2a'), (0.48, '#77644a'), (0.68, '#9b8869'), (0.85, '#b3a384')]); return dict(col=n.mix(c, m, on), gloss=n.map(on, 0, 1, 0.42, 0.05), bump=n.bump(n.add(on, n.mul(n.mul(n.add(f, n.noise(0.0022, 4, 0.75)), on), 0.9)), 0.0022))
    G = mat('rubber', make=rubber); IN = mat('inside', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#1c241d'), (0.7, '#2c382e')]), gloss=0.1), texel=0.5); TR = mat('tread', make=lambda n: dict(col=n.ramp(n.noise(0.008, 5, 0.7), [(0.3, '#43361f'), (0.5, '#6d5a40'), (0.75, '#94805f')]), gloss=0.05, bump=n.bump(n.noise(0.005, 5, 0.75), 0.0035)))
    # rings from the top down to the toe: (y, z of its middle, half its width, half its length, which way it leans: 0 lying flat .. 90 stood up)
    K = np.array([(0.045, 0.3600, 0.0580, 0.0650, 0), (0.045, 0.3490, 0.0578, 0.0648, 0), (0.0455, 0.3420, 0.0555, 0.0625, 0), (0.046, 0.260, 0.0540, 0.0605, 0), (0.047, 0.180, 0.0490, 0.0550, 2), (0.0475, 0.125, 0.0435, 0.0530, 10), (0.0475, 0.092, 0.0425, 0.0585, 28), (0.0450, 0.066, 0.0425, 0.0660, 45), (0.0120, 0.0520, 0.0430, 0.0560, 66), (-0.0400, 0.0440, 0.0470, 0.0430, 82), (-0.0900, 0.0400, 0.0485, 0.0360, 90), (-0.1300, 0.0370, 0.0410, 0.0300, 94), (-0.1520, 0.0350, 0.0270, 0.0220, 97), (-0.1610, 0.0345, 0.0120, 0.0110, 98), (-0.1630, 0.0345, 0.0002, 0.0002, 98)], 'f8'); dd = np.r_[0, np.cumsum(np.maximum(0.006, np.hypot(np.diff(K[:, 0]), np.diff(K[:, 1]))))]; dd /= dd[-1]; SP = _P(dd, K, axis=0)
    for s in (-1, 1):
        cx = s * 0.074; tw = math.radians(s * 5); ct, st = math.cos(tw), math.sin(tw)
        def boot(U, V, fine, s=s, cx=cx, ct=ct, st=st):
            q = SP(V[:, 0]); a = U * TAU; ca, sa = np.cos(a), np.sin(a); p = 2 / 2.25; X = np.sign(ca) * np.abs(ca) ** p * q[:, 2:3]; E = np.sign(sa) * np.abs(sa) ** p * q[:, 3:4]; th = np.radians(q[:, 4:5]); y = q[:, 0:1] - E * np.cos(th); z = q[:, 1:2] + E * np.sin(th); x = X - s * 0.010 * sm(0.10, 0.03, z) * sm(0.05, -0.12, y)
            nrm = np.stack([ca, -sa * np.cos(th), sa * np.sin(th)], 0); w = sm(0.12, 0.03, z); k = np.maximum(n3(x + s, y, z, 0.022, 3, 3), -0.2) * 0.0065 * w + n3(x + s, y, z * 0.6, 0.07, 6, 2) * 0.0028 * sm(0.36, 0.30, z)
            if fine:
                k = k + np.maximum(n3(x + s, y, z, 0.0075, 5, 3), 0) * 0.0032 * w; ank = np.sqrt(((y - 0.02) / 0.052) ** 2 + ((z - 0.125) / 0.052) ** 2); k = k + 0.0011 * sm(1.0, 0.94, ank) * (np.abs(ca) > 0.3) + 0.0007 * np.exp(-((z - 0.205 + 0.9 * np.clip(0.03 - y, 0, 0.06)) / 0.0016) ** 2) * (y < 0.05)
            z = np.where(z < 0.017, 0.017 + (z - 0.017) * 0.25, z); X2, Y2 = x + nrm[0] * k, y + nrm[1] * k; return cx + X2 * ct - Y2 * st, X2 * st + Y2 * ct, np.maximum(z + nrm[2] * k, 0.004)
        sheet('boot%d' % s, boot, (150, 260), None, G, wrap=True, lu=np.linspace(0, 1, 15), lv=dd)
        # inside its top: its wall turned over, and the dark
        def inner(U, V, fine, boot=boot, cx=cx, st=st, ct=ct):
            x, y, z = boot(1 - U, 0 * V, False); mx, my = cx - 0.045 * st, 0.045 * ct; k = np.interp(V, [0, 0.06, 0.12, 0.9, 1], [1, 0.965, 0.925, 0.78, 0.0]); return mx + (x - mx) * k, my + (y - my) * k, 0.36 + np.interp(V, [0, 0.06, 0.12, 0.9, 1], [0, 0.0014, -0.002, -0.125, -0.125])
        paint(sheet('inner%d' % s, inner, (64, 50), None, [IN, G], wrap=True, lu=np.linspace(0, 1, 15), lv=[0, 0.06, 0.12, 0.9, 1], smooth=60), lambda C, N_: (C[:, 2] > 0.3575) * 1)
        # the sole: a welt all round, the heel and the front standing down from it
        ow = by((-0.166, 0.0), (-0.163, 0.013), (-0.155, 0.0255), (-0.135, 0.0415), (-0.10, 0.0505), (-0.05, 0.0480), (0.0, 0.0400), (0.05, 0.0395), (0.085, 0.0360), (0.100, 0.0260), (0.106, 0.0120), (0.108, 0.0))
        def outline(y0, y1, k): ys = (y0 + y1) / 2 - np.cos(np.linspace(0, math.pi, k)) * (y1 - y0) / 2; L = [(-0.010 * s * float(sm(0.05, -0.12, y)), float(y), float(at(ow, y))) for y in ys]; return [(c + a, y) for c, y, a in L] + [(c - a, y) for c, y, a in L[::-1] if a > 1e-4]
        def lay(nm, y0, y1, z0, z1, k, lk):
            def mk(kk, n2): W = [(cx + x * ct - y * st, x * st + y * ct) for x, y in outline(y0, y1, kk)]; m = np.mean(W, 0); return skin(n2, [[(m[0] + (x - m[0]) * g_, m[1] + (y - m[1]) * g_, z) for x, y in W] for z, g_ in ((z0, 0.985), (z0 + 0.002, 1.0), (z1 - 0.002, 1.0), (z1, 0.98))], TR, 60)
            o = mk(k, nm); LOW[o.name] = mk(lk, nm + '_lo'); puff(o, lambda P, N_: np.maximum(noise(P, 0.010, 7, 3), -0.1) * 0.0045); return o
        lay('welt%d' % s, -0.166, 0.108, 0.0105, 0.0205, 60, 11); lay('fore%d' % s, -0.1655, 0.004, 0.0, 0.012, 40, 8); lay('heel%d' % s, 0.040, 0.1078, 0.0, 0.012, 30, 5)
        # the strap and buckle at the top, outside
        SM = mat('strap', make=lambda n: dict(col=n.ramp(n.noise(0.008, 4, 0.7), [(0.3, '#28392d'), (0.6, '#394f3f'), (0.8, '#7f8a6e')]), gloss=0.4, bump=n.bump(n.noise(0.002, 3), 0.0002))); BK = mat('buckle', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.4, '#8f9294'), (0.65, '#6d5b45')]), gloss=0.45, metal=True))
        def strap(U, V, fine, s=s, cx=cx, st=st, ct=ct): U = U if s > 0 else 1 - U; a = math.radians(-32) + U * math.radians(128); r0 = 1.055 + 0.20 * np.clip(U - 0.80, 0, 1); t = np.where(V < 0.5, V * 2, 2 - V * 2); hh = 0.0105 * (1 - np.clip((U - 0.9) / 0.1, 0, 1) * 0.9); z = 0.3180 - 0.010 * np.clip(U - 0.75, 0, 1) + (t - 0.5) * 2 * hh; th = np.where(V < 0.5, 0.0024, 0.0); x = np.cos(a) * (0.0565 * r0 + th - 0.002); y = 0.0455 + np.sin(a) * (0.0635 * r0 + th - 0.002); return cx + s * x * ct - y * st, s * x * st + y * ct, z
        sheet('strap%d' % s, strap, (80, 24), None, SM, lu=[0, 0.2, 0.4, 0.6, 0.8, 0.9, 1] if s > 0 else [0, 0.1, 0.2, 0.4, 0.6, 0.8, 1], lv=[0, 0.499, 0.501, 1], smooth=50)
        a = math.radians(28); X_, Y_ = s * math.cos(a) * 0.0612, 0.0455 + math.sin(a) * 0.0675; bx, by_ = cx + X_ * ct - Y_ * st, X_ * st + Y_ * ct; t = math.degrees(math.atan2(math.cos(a) * 0.0675, -math.sin(a) * 0.0612 * s)); d = Vector((math.cos(math.radians(t)), math.sin(math.radians(t)), 0))
        for j, (dz, dh, v) in enumerate(((0.0135, 0, 0), (-0.0135, 0, 0), (0, -0.0085, 1), (0, 0.0085, 1), (0, -0.0005, 1))): same(box('bk%d%d' % (s, j), (0.0030, 0.0030, 0.0275) if v else (0.018, 0.0030, 0.0030), BK, (bx + d.x * dh, by_ + d.y * dh, 0.3180 + dz), (0, 0, t)))


# ================================================================== THE WIND CHIMES, in their four parts
def cord(name, P, r=0.0009, lo=4, lon=1, turns=40): return tube(name, P, r, twine('cord%d' % turns, '#f2efe6', '#cfc9ba', turns, 0.35 if turns > 100 else 1.0), 8, lo, 6, lon)
@thing('chime-top', tex=256, tris=700, ref='wind-chimes', view=(20, 10), hang=True, **O)
def chimetop():
    W = wood('chimewood', '#6a3012', '#94481c', '#b4662f', (1, 0.05, 1), 0.0045, 0.6)
    turned('disc', [(0, -0.1420)] + curve([(0.0640, -0.1420), (0.0705, -0.1408), (0.0740, -0.1368), (0.0752, -0.1300), (0.0740, -0.1232), (0.0705, -0.1192), (0.0640, -0.1180)], 4) + [(0, -0.1180)], [(0, -0.1420), (0.0680, -0.1416), (0.0740, -0.1365), (0.0752, -0.1300), (0.0740, -0.1235), (0.0680, -0.1184), (0, -0.1180)], W, 96, 28)
    # the hanging loop, the bead the cords gather in, four of them down to the disc
    tube('loop', [(math.sin(a) * 0.0065, 0, -0.0011 - 0.0075 + math.cos(a) * 0.0075) for a in np.linspace(0, TAU, 13)[:-1]], 0.0011, twine('cord40', '#f2efe6', '#cfc9ba', 40), 8, 4, 4, 1, closed=True); ball('bead', 0.0056, W, (0, 0, -0.0205), (1, 1, 1.15), sub=4, lo=1)
    for k in range(4): a = math.radians(45 + 90 * k); cord('c%d' % k, [(math.cos(a) * 0.002, math.sin(a) * 0.002, -0.0220), (math.cos(a) * 0.024, math.sin(a) * 0.024, -0.070), (math.cos(a) * 0.0470, math.sin(a) * 0.0470, -0.1178)], 0.0011); onto(ball('h%d' % k, 0.0024, twine('cord40'), (math.cos(a) * 0.0470, math.sin(a) * 0.0470, -0.1178), (1, 1, 0.7), sub=3))
    H = mat('hole', '#1c0d05', 0.1)
    for k in range(10): a = math.radians(k * 36 + (6 if k % 2 else -6)); onto(place(cyl('b%d' % k, 0.0018, 0.0018, 0.0006, H, seg=16), (math.sin(a) * 0.055, math.cos(a) * 0.055, -0.1424)))
@thing('chime-tube', tex=192, tris=330, ref='wind-chimes', view=(24, 6), hang=True, cage=0.003, **O)
def chimetube():
    AL = mat('alu', make=lambda n: (lambda x, y, z: dict(col=n.ramp(n.noise(0.0016, 4, 0.7, at=n.vec(n.mul(n.math('ARCTAN2', x, y), 0.008), n.mul(z, 0.004), 0)), [(0.3, '#a9adb2'), (0.7, '#d3d6d9')]), gloss=n.map(n.noise(0.02, 3, at=n.scale(n.obj(), (1, 1, 0.1))), 0.3, 0.7, 0.55, 0.75), metal=True))(*n.xyz())); DK = mat('bore', '#2b2d30', 0.2)
    r = 0.0082; T, B = -0.030, -0.382; P = [(r - 0.0014, B + 0.03), (r - 0.0014, B + 0.0002), (r - 0.0002, B), (r, B + 0.0004), (r, T - 0.0004), (r - 0.0002, T), (r - 0.0014, T - 0.0002), (r - 0.0014, T - 0.03)]
    turned('tube', P, [P[0], P[1], P[3], (r, -0.26), (r, -0.14), P[4], P[6], P[7]], [AL, DK], 48, 12, [1, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 1])
    for s, (nm, z) in enumerate((('plug0', B + 0.028), ('plug1', T - 0.028))): same(place(lathe(nm, [(0, 0), (r - 0.0012, 0)] if not s else [(r - 0.0012, 0), (0, 0)], DK, 8, None), (0, 0, z)))
    for s in (-1, 1): cord('cd%d' % s, [(s * 0.0030, 0, -0.0002), (s * 0.0060, -0.0004, -0.032), (s * (r + 0.0012), -0.0006, -0.070), (s * (r + 0.0007), 0, -0.106)], 0.00085, 4, 1, 30); place(cyl('pin%d' % s, 0.0024, 0.0020, 0.0016, mat('pin', '#7d6a45', 0.6, True), lo=6), (s * (r - 0.0002), 0, -0.107), (0, s * 90, 0))
@thing('chime-striker', tex=128, tris=260, ref='wind-chimes', view=(20, 10))
def striker():
    A = wood('strikerwood', '#a8691f', '#cf9140', '#e3b264', (1, 0.08, 1), 0.003, 0.55); D = mat('band', '#17120e', 0.4); r = 0.0215
    turned('clap', [(0, 0), (r - 0.0015, 0), (r - 0.0004, 0.0004), (r, 0.0015), (r, 0.0092), (r - 0.0006, 0.0096), (r - 0.0006, 0.0128), (r, 0.0132), (r, 0.0209), (r - 0.0004, 0.0220), (r - 0.0015, 0.0224), (0, 0.0224)], [(0, 0), (r - 0.0010, 0), (r, 0.0012), (r, 0.0212), (r - 0.0010, 0.0224), (0, 0.0224)], [A, D], 64, 22, [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0]); onto(place(cyl('ho', 0.0022, 0.0022, 0.0004, mat('hole', '#1c0d05', 0.1), seg=16), (0, 0, 0.0222)))
@thing('chime-sail', tex=256, tris=300, ref='wind-chimes', view=(16, 6), hang=True, cage=0.003, **O)
def sail():
    W = wood('sailwood', '#5e240f', '#883a1a', '#a9552b', (1, 1, 0.045), 0.0042, 0.62); top = -0.435; pl = [(-0.0100, 0), (0.0100, 0), (0.0480, -0.1130), (0.0440, -0.1230), (0.0120, -0.1545), (0.0010, -0.1555), (-0.0440, -0.1370), (-0.0490, -0.1230)]; o = []; n = len(pl)
    for i in range(n): a, b, c = [Vector(pl[(i + j) % n]) for j in (-1, 0, 1)]; k = min(0.006, (a - b).length * 0.42, (c - b).length * 0.42); p, q = b + (a - b).normalized() * k, b + (c - b).normalized() * k; o += [tuple(p * (1 - t) ** 2 + b * 2 * t * (1 - t) + q * t * t) for t in np.linspace(0, 1, 6)]      # (its corners rounded off)
    light(slab('sail', o, 0.0062, W, (0, 0, top), bevel=0.0016, seg=3, lo=0), slab('sail_l', [o[i] for i in range(len(o)) if i % 6 in (0, 2, 5)], 0.0060, W, (0, 0, top)))
    H = mat('hole', '#1c0d05', 0.1); onto(place(cyl('ho', 0.0030, 0.0030, 0.0004, H, seg=20), (0, -0.0031, top - 0.0130), (90, 0, 0)), place(cyl('hb', 0.0030, 0.0030, 0.0004, H, seg=20), (0, 0.0031, top - 0.0130), (-90, 0, 0)))
    cord('main', [(0, 0, 0), (0, 0, top * 0.35), (0, 0, top * 0.7), (0, 0, top + 0.004)], 0.0010, 4, 1, 160); cord('tie', [(0, -0.0042, top - 0.0132), (0, -0.0044, top - 0.004), (0, 0, top + 0.0055), (0, 0.0044, top - 0.004), (0, 0.0042, top - 0.0132)], 0.0010, 4, 1, 12); ball('kn', 0.0023, twine('cord160'), (0, 0, top + 0.0062), (1, 1, 1.3), sub=3, lo=1)


# ================================================================== THE TOASTER, and its lever
@thing('toaster', tex=512, tris=1700, cage=0.004, view=(38, 20), **O)
def toaster():
    rh = svg('rh', 900, 150, '''<g fill="#4a4c4f"><path transform="translate(30 0)" d="M10 40 q18 -20 36 0 v8 h-36z M4 58 h48 v10 h-48z M10 78 h36 v10 h-36z M4 98 h48 v10 h-48z"/><text x="108" y="106" font-family="Rubik" font-weight="500" font-size="104" textLength="770" lengthAdjust="spacingAndGlyphs">Russell Hobbs</text></g>''')
    BW, BH, BX, BZ = 0.104, 0.0173, -0.030, 0.0515
    def white(n):
        x, y, z = n.xyz(); front = n.math('LESS_THAN', y, -0.055); face = n.mul(n.map(n.math('ABSOLUTE', y), 0.066, 0.0695), n.mul(n.map(z, 0.034, 0.038), n.map(z, 0.150, 0.158, 1, 0)))      # (ribs on the front and the back)
        q = n.mul(x, n.math('SIGN', n.mul(y, -1))); d = n.math('DIVIDE', n.add(n.mul(q, 0.80), n.mul(z, 0.62)), 0.0098); f = n.math('FRACT', n.add(d, 20)); rib = n.mul(n.map(f, 0.0, 0.86, 0, 1, False), n.map(f, 0.88, 1.0, 1, 0)); fade = n.mul(n.map(q, -0.128, -0.118), n.map(n.add(q, n.mul(z, 0.30)), 0.086, 0.108, 1, 0))
        u, v = n.math('DIVIDE', n.math('SUBTRACT', x, BX - BW / 2), BW), n.math('DIVIDE', n.math('SUBTRACT', z, BZ - BH / 2), BH); c, al = n.img(rh, n.vec(u, v, 0), 'CLIP'); al = n.mul(al, front); plate = n.mul(front, n.mul(n.map(ad(n, x, BX), 0.0555, 0.0575, 1, 0), n.map(ad(n, z, BZ), 0.0095, 0.0115, 1, 0))); on = n.mul(n.mul(face, fade), n.map(plate, 0, 1, 1, 0))
        col = n.mix('#eceae5', '#d9d7d2', n.mul(n.map(f, 0.84, 0.94), on)); return dict(col=n.mix(col, c, al), gloss=0.66, bump=n.bump(n.add(n.mul(on, rib), n.mul(plate, 0.5)), 0.0024))
    W, S2, DK, CR, PLA = mat('white', make=white, texel=1.25), mat('trim', make=lambda n: dict(col=n.ramp(n.noise(0.003, 3, at=n.scale(n.obj(), (0.05, 1, 1))), [(0.3, '#a9abad'), (0.7, '#c3c5c7')]), gloss=0.5, metal=True)), mat('dark', '#1a1b1d', 0.35), mat('chrome', '#d6d8da', 0.92, True), mat('plain', '#e9e7e2', 0.62)
    # feet, the base with its bright band, the white body, its rounded shoulder, down to the grey top plate
    for i, (sx, sy) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)]): cyl('foot%d' % i, 0.0075, 0.0085, 0.0070, PLA, (sx * 0.098, sy * 0.050, 0), lo=8)
    B = [(0.0060, 0.226, 0.118, 0.040), (0.0075, 0.244, 0.134, 0.044), (0.0130, 0.2580, 0.1475, 0.048), (0.0135, 0.2600, 0.1490, 0.048), (0.0235, 0.2665, 0.1550, 0.050), (0.0240, 0.2655, 0.1540, 0.050), (0.0255, 0.2690, 0.1575, 0.050)]
    SH = [(0.0600, 0.2690, 0.1575, 0.049), (0.1100, 0.2640, 0.1520, 0.047), (0.1500, 0.2590, 0.1465, 0.044), (0.1680, 0.2560, 0.1430, 0.042), (0.1770, 0.2520, 0.1390, 0.040), (0.1825, 0.2440, 0.1310, 0.037), (0.1845, 0.2360, 0.1230, 0.034), (0.1840, 0.2310, 0.1180, 0.032), (0.1815, 0.2290, 0.1160, 0.031)]
    go = lambda S_, k: [rr(s[1], s[2], s[3], k, s[0]) for s in S_]; skin('body', go(B + SH, 14), [PLA, S2, W], 35, (True, False), [0, 0, 0, 1, 1, 0] + [2] * (len(SH) + 0), lo=skin('body_lo', go([B[0], B[2], B[4], B[6], SH[1], SH[3], SH[4], SH[5], SH[6], SH[8]], 3), [PLA, S2, W], 40, (True, False), [0, 1, 1, 2, 2, 2, 2, 2, 2]))
    # the top plate, two slots cut in it, and down inside each one: dark, its wires and its guides
    hole = lambda y: [(-0.098, y - 0.0125), (0.070, y - 0.0125), (0.070, y + 0.0125), (-0.098, y + 0.0125)]
    pl = slab('plate', [p[:2] for p in rr(0.2292, 0.1162, 0.031, 3)], 0.0020, S2, holes=(hole(-0.0250), hole(0.0250))); place(pl, rot=(-90, 0, 0)); place(pl, (0, 0, 0.1822)); same(pl)
    IN = mat('slot', make=lambda n: (lambda x, y, z: dict(col=n.mix(n.ramp(n.noise(0.01, 3), [(0.3, '#232425'), (0.7, '#3a3b3c')]), '#8f9295', n.mul(n.map(ad(n, n.math('FRACT', n.math('DIVIDE', n.add(x, 1), 0.021)), 0.5), 0.44, 0.47), 0.8)), gloss=0.4))(*n.xyz()), texel=0.8)
    for i, y in enumerate((-0.0250, 0.0250)):
        x0, x1, y0, y1, zt, zb = -0.098, 0.070, y - 0.0125, y + 0.0125, 0.1822, 0.1180; V = [(x0, y0, zb), (x1, y0, zb), (x1, y1, zb), (x0, y1, zb), (x0, y0, zt), (x1, y0, zt), (x1, y1, zt), (x0, y1, zt)]; same(mesh('slot%d' % i, V, [(0, 1, 2, 3), (4, 5, 1, 0), (5, 6, 2, 1), (6, 7, 3, 2), (7, 4, 0, 3)], IN, 30))
        for j, (sy, z) in enumerate(((1, 0.1700), (-1, 0.1700), (1, 0.1540), (-1, 0.1540))): tube('w%d%d' % (i, j), [(x0, y + sy * 0.0112, z), (x1, y + sy * 0.0112, z)], 0.0010, CR, 6, 3, 1, 1)
    # the end with the works: the lever's slit in its panel, the browning dial, the buttons
    ex_ = lambda z: np.interp(z, [s[0] for s in B + SH], [s[1] for s in B + SH]) / 2; EX = lambda z: float(ex_(z))
    def panel(U, V, fine): z = 0.036 + V * 0.130; y = (U - 0.5) * 0.050 * np.interp(V, [0, 0.08, 0.5, 0.95, 1], [0.62, 1, 0.86, 0.80, 0.66]); r = np.minimum(np.minimum(U, 1 - U), np.minimum(V, 1 - V) * 2.4); return ex_(z) - 0.0008 + 0.0022 * np.clip(r / 0.05, 0, 1) ** 0.5, y, z
    sheet('panel', panel, (40, 60), None, PLA); onto(box('slit', (0.0040, 0.0060, 0.088), DK, (EX(0.115) + 0.0002, 0, 0.1160), (0, -2.9, 0)))
    dz = 0.0530; ex = EX(dz) + 0.001; place(lathe('dial', [(0, 0.0), (0.0150, 0), (0.0150, 0.0100), (0.0143, 0.0118), (0.0125, 0.0126), (0, 0.0126)], CR, 64, 16), (ex, 0, dz), (0, 88, 0)); onto(place(torus('dr', 0.0172, 0.0013, PLA, seg=48), (ex + 0.0010, 0, dz), (0, 88, 0)), box('mark', (0.0012, 0.0016, 0.0100), DK, (ex + 0.0128, 0, dz + 0.0065), (0, -2, 0)))
    for k in range(7): a = math.radians(-130 + k * 43.3); onto(place(cyl('t%d' % k, 0.0007, 0.0007, 0.0006, DK, seg=10), (ex + 0.0012, math.sin(a) * 0.0205, dz + math.cos(a) * 0.0205), (0, 90, 0)))
    onto(box('btn', (0.0040, 0.0100, 0.0075), mat('btn', '#d2d4d6', 0.55), (EX(dz) - 0.0004, -0.034, dz), r=0.0018, lo=0))
@thing('toaster-lever', tex=128, tris=140, ref='toaster', view=(60, 16))
def lever():
    C = mat('chrome', '#d8dadc', 0.92, True); G = mat('grey', '#c9cbcc', 0.55); same(box('stem', (0.0150, 0.0040, 0.0060), G, (-0.0130, 0, 0.0070)))
    box('knob', (0.0200, 0.0290, 0.0135), C, (0.0035, 0, 0.00675), r=0.0046, seg=6, lo=2); onto(box('face', (0.0012, 0.0225, 0.0075), G, (0.0135, 0, 0.00675), r=0.0005))


# ================================================================== THE TABLE LAMP: its base, and its shade
LS0, LS1 = 0.262, 0.478      # (the shade's bottom and top over the table)
@thing('lamp-base', tex=384, tris=1100, ref='table-lamp', view=(15, 10))
def lampbase():
    def china(n): cr = n.map(n.voronoi(0.010, 'DISTANCE_TO_EDGE', at=n.add_v(n.obj(), n.noise_c(0.02), 0.006)), 0.0, 0.012, 1, 0); c = n.ramp(n.noise(0.06, 3), [(0.3, '#e6dac0'), (0.7, '#efe6d2')]); return dict(col=n.mix(c, '#cdbd9c', n.mul(cr, 0.16)), gloss=0.90)
    C, W, BR = mat('china', make=china), wood('foot', '#24110a', '#3b1d10', '#55301b', (0.3, 1, 1), 0.004, 0.65), mat('brass', '#c9a254', 0.75, True)
    turned('foot', [(0, 0.0), (0.0700, 0.0), (0.0745, 0.0014), (0.0760, 0.0048), (0.0750, 0.0088), (0.0715, 0.0112), (0.0690, 0.0118), (0.0688, 0.0140), (0.0706, 0.0162), (0.0700, 0.0192), (0.0655, 0.0215), (0.050, 0.0220), (0, 0.0220)], [(0.0700, 0.0), (0.0757, 0.0032), (0.0750, 0.0090), (0.0688, 0.0124), (0.0706, 0.0170), (0.0655, 0.0216), (0.046, 0.0220)], W, 96, 28)
    J = curve([(0.0505, 0.0205), (0.0530, 0.0225), (0.0520, 0.0290), (0.0500, 0.0420), (0.0515, 0.0580), (0.0590, 0.0820), (0.0688, 0.1080), (0.0730, 0.1300), (0.0716, 0.1480), (0.0655, 0.1625), (0.0560, 0.1715), (0.0510, 0.1755), (0.0505, 0.1800)], 6); LID = [(0.0600, 0.1805), (0.0632, 0.1815), (0.0640, 0.1835), (0.0628, 0.1853), (0.0590, 0.1868)] + curve([(0.0565, 0.1890), (0.0545, 0.1960), (0.0480, 0.2070), (0.0350, 0.2150), (0.0200, 0.2185), (0.0125, 0.2195)], 5) + [(0, 0.2195)]
    turned('jar', J + LID, [(0.0530, 0.0215), (0.0500, 0.0420), (0.0530, 0.0640), (0.0620, 0.0900), (0.0702, 0.1130), (0.0730, 0.1310), (0.0708, 0.1500), (0.0640, 0.1645), (0.0530, 0.1740), (0.0508, 0.1800), (0.0610, 0.1806), (0.0641, 0.1834), (0.0585, 0.1870), (0.0550, 0.1950), (0.0480, 0.2070), (0.0345, 0.2152), (0.0125, 0.2195)], C, 96, 28)
    # the brass: a cap, the stem, the lampholder and its bulb, the harp up to the shade and its little finial
    K = [(0.0150, 0.2185), (0.0150, 0.2210), (0.0100, 0.2235), (0.0050, 0.2255), (0.0048, 0.2480), (0.0080, 0.2495), (0.0128, 0.2530), (0.0132, 0.2600), (0.0132, 0.2790), (0.0138, 0.2795), (0.0138, 0.2830), (0.0128, 0.2840), (0, 0.2840)]; turned('neck', K, [K[1], K[3], K[4], K[6], K[8], K[10], (0.0100, 0.2842)], BR, 40, 10)
    BU = mat('bulb', '#fbf6ea', 0.6, texel=0.6); turned('bulb', curve([(0.0118, 0.2840), (0.0125, 0.2900), (0.0190, 0.3040), (0.0275, 0.3230), (0.0290, 0.3370), (0.0240, 0.3520), (0.0120, 0.3610), (0, 0.3630)], 5), [(0.0120, 0.2842), (0.0200, 0.3060), (0.0290, 0.3330), (0.0225, 0.3540), (0, 0.3630)], BU, 48, 10)
    for s in (-1, 1): tube('harp%d' % s, [(s * 0.0125, 0, 0.2560), (s * 0.0360, 0, 0.2800), (s * 0.0440, 0, 0.3400), (s * 0.0380, 0, 0.4150), (s * 0.0180, 0, 0.4640), (0, 0, 0.4745)], 0.0014, BR, 8, 4, 6, 1)
    for k in range(3): a = math.radians(90 + 120 * k); tube('sp%d' % k, [(0, 0, 0.4755), (math.cos(a) * 0.0735, math.sin(a) * 0.0735, 0.4755)], 0.0012, BR, 8, 3, 1, 1)
    turned('finial', curve([(0.0035, 0.4740), (0.0045, 0.4790), (0.0028, 0.4815), (0.0060, 0.4860), (0.0066, 0.4900), (0.0040, 0.4945), (0, 0.4960)], 4), [(0.0045, 0.4745), (0.0030, 0.4815), (0.0066, 0.4885), (0, 0.4960)], BR, 32, 8)
@thing('lamp-shade', tex=384, tris=700, ref='table-lamp', view=(8, 6))
def lampshade():
    def cloth(n):
        x, y, z = n.xyz(); th = n.math('ARCTAN2', x, y); w1 = n.noise(0.0010, 3, 0.7, at=n.vec(n.mul(th, 0.12), n.mul(z, 0.05), 0)); w2 = n.noise(0.0010, 3, 0.7, at=n.vec(n.mul(th, 0.006), z, 3)); s = n.add(n.mul(w1, 0.5), n.mul(w2, 0.6)); c = n.ramp(s, [(0.35, '#e2d0ae'), (0.55, '#eeddbe'), (0.75, '#f6ead1')]); return dict(col=c, gloss=0.10, bump=n.bump(s, 0.0004))
    C = mat('silk', make=cloth); T = mat('trim', make=lambda n: dict(col=n.ramp(n.noise(0.002, 3), [(0.3, '#d3bd94'), (0.7, '#e6d3ad')]), gloss=0.12, bump=n.bump(n.noise(0.0012, 2), 0.0004)))
    H = LS1 - LS0; A0, A1 = 0.165, 0.071      # (half its width at the bottom and the top; its corners cut off)
    half = lambda v: A1 + (A0 - A1) * (1 - v) ** 1.13; c = 0.76; K = np.array([(-c, -1), (c, -1), (1, -c), (1, c), (c, 1), (-c, 1), (-1, c), (-1, -c)])
    def pt(U): q = (np.asarray(U) % 1) * 8; i = np.floor(q).astype(int) % 8; f = q - np.floor(q); m = (K[i] + K[(i + 1) % 8]) / 2; m = m / np.linalg.norm(m, axis=-1)[..., None]; return K[i] * (1 - f)[..., None] + K[(i + 1) % 8] * f[..., None] + m * (np.where(i % 2 == 0, 0.072, 0.040) * f * (1 - f))[..., None]
    lu = np.array(sorted({(i + f) / 8 for i in range(8) for f in ((0, 1 / 3, 2 / 3) if i % 2 == 0 else (0,))} | {1.0}))
    def cl(U, V, fine): p = pt(U); h = half(V); return p[..., 0] * h, p[..., 1] * h, V * H
    sheet('cloth', cl, (192, 60), None, C, wrap=True, lu=lu, lv=[0, 0.22, 0.48, 0.74, 1], smooth=30, join=False)
    # its rims, bound in a darker braid, and a cord down each corner
    for nm, v, r in (('rim0', 0.0, 0.0036), ('rim1', 1.0, 0.0030)):
        R_ = lambda us: [(float(p[0]) * half(v), float(p[1]) * half(v), v * H + (0.0024 if v == 0 else -0.0018)) for p in pt(us)]; base._tube(nm, R_(np.linspace(0, 1, 97)[:-1]), [r] * 96, T, 12, True, flat=1.25); LOW[nm] = base._tube(nm + '_lo', R_(lu[:-1]), [r] * (len(lu) - 1), T, 4, True, flat=1.25)
    for i in range(8): onto(tube('c%d' % i, [(K[i][0] * half(v) * 1.002, K[i][1] * half(v) * 1.002, v * H) for v in np.linspace(0, 1, 9)], 0.0017, T, 10, n=3))


# ================================================================== THE FOOTBALL
@thing('football', tex=384, tris=1000, cage=0.004, view=(8, 8))
def football():
    R = 0.110; f = (1 + 5 ** 0.5) / 2; I = np.array([(0, a, b * f) for a in (-1, 1) for b in (-1, 1)] + [(a, b * f, 0) for a in (-1, 1) for b in (-1, 1)] + [(a * f, 0, b) for a in (-1, 1) for b in (-1, 1)], 'f8'); I /= np.linalg.norm(I, axis=1)[:, None]
    # a pentagon turned to look at you, point up
    m0 = I[0]; nb = I[np.argsort(np.linalg.norm(I - m0, axis=1))[1]]; uy = nb - m0 * (nb @ m0); uy /= np.linalg.norm(uy); ux = np.cross(uy, -m0); I = np.stack([I @ ux, -(I @ m0), I @ uy], 1) if np.linalg.det(np.stack([ux, -m0, uy])) > 0 else np.stack([-(I @ ux), -(I @ m0), I @ uy], 1)
    d = np.linalg.norm(I[:, None] - I[None], axis=2); e = np.sort(d[0])[1] * 1.01; T = [(a, b, c) for a in range(12) for b in range(a + 1, 12) for c in range(b + 1, 12) if d[a, b] < e and d[b, c] < e and d[a, c] < e]; T = [(a, b, c) if np.dot(np.cross(I[b] - I[a], I[c] - I[a]), I[a]) > 0 else (a, c, b) for a, b, c in T]
    pan = lambda a, b: lambda n: dict(col=n.mix(a, b, n.map(n.noise(0.05, 3), 0.3, 0.7)), gloss=0.55, bump=n.bump(n.voronoi(0.0016), 0.00025)); W, K, SM = mat('white', make=pan('#e6e7e6', '#f6f6f4')), mat('black', make=pan('#141416', '#212124')), mat('seam', '#2a2b2e', 0.2)
    faces = [([I[i] + (I[j] - I[i]) / 3 for j in range(12) if 0.01 < d[i, j] < e], 1) for i in range(12)] + [([I[p] + (I[q] - I[p]) * t / 3 for p, q in ((a, b), (b, c), (c, a)) for t in (1, 2)], 0) for a, b, c in T]
    V, F, M = [], [], []; n = 26; tt = np.linspace(0, 1, n + 1) ** 0.62
    for poly, col in faces:
        m = np.mean(poly, 0); m /= np.linalg.norm(m); x = np.cross(m, [0.3, 0.5, 0.8]); x /= np.linalg.norm(x); y = np.cross(m, x); poly = sorted(poly, key=lambda p: math.atan2(p @ y, p @ x)); c = np.mean(poly, 0); N_ = len(poly); ap = min(np.linalg.norm((poly[i] + poly[(i + 1) % N_]) / 2 - c) for i in range(N_))
        for i in range(N_):
            a, b = poly[i], poly[(i + 1) % N_]; b0 = len(V); ix = lambda r, s: b0 + r * (r + 1) // 2 + s
            for r in range(n + 1):
                for s in range(r + 1): t = tt[r]; w = s / r if r else 0; p = c + ((a + (b - a) * w) - c) * t; edge = (1 - t) * ap * R; p = p / np.linalg.norm(p); V.append(p * (R - 0.0004 + 0.0007 * (1 - t ** 4) - 0.0019 * math.exp(-(edge / 0.0011) ** 2) - 0.0010 * math.exp(-edge / 0.0045)))
            for r in range(n):
                for s in range(r + 1):
                    F.append((ix(r, s), ix(r + 1, s), ix(r + 1, s + 1))); M.append(2 if r >= n - 1 else col)
                    if s < r: F.append((ix(r, s), ix(r + 1, s + 1), ix(r, s + 1))); M.append(2 if r >= n - 1 else col)
    o = mesh('ball', V, F, [W, K, SM], 180); o.data.polygons.foreach_set('material_index', M); weld(o, 2e-6)
    # the light one: a ball made of 720 even triangles
    V, F = [], []; n = 6
    for a, b, c in T:
        b0 = len(V); A, B, C = I[a], I[b], I[c]; ix = lambda r, s: b0 + r * (r + 1) // 2 + s
        for r in range(n + 1):
            for s in range(r + 1): p = A + (B - A) * (r - s) / n + (C - A) * s / n; V.append(p / np.linalg.norm(p) * R)
        for r in range(n):
            for s in range(r + 1):
                F.append((ix(r, s), ix(r + 1, s), ix(r + 1, s + 1)))
                if s < r: F.append((ix(r, s), ix(r + 1, s + 1), ix(r, s + 1)))
    l = mesh('ball_lo', V, F, [W, K, SM], 180); weld(l, 1e-5); LOW['ball'] = l


# ================================================================== THE ELECTRIC FIRE on the wall: one for each house
def fire(W, H, D, shelf, pebbles=False):
    """W wide, H high, D deep (its back on the wall). shelf: how thick the slab along its top is (0: none). pebbles: a bed of grey pebbles in it, not logs"""
    y0 = -D / 2; yb = D / 2; Ht = H - shelf; BK = mat('black', make=lambda n: dict(col=n.mix('#121214', '#1b1b1e', n.map(n.noise(0.06, 3), 0.35, 0.7)), gloss=0.34, bump=n.bump(n.noise(0.0016, 2), 0.00012)), texel=0.75); GL = mat('gloss', '#0a0a0b', 0.88, texel=0.7); DK = mat('soot', make=lambda n: (lambda x, y, z: dict(col=n.mix('#050506', '#1a120f', n.map(z, 0.12, 0.35, 0.9, 0)), gloss=0.25))(*n.xyz()), texel=0.6)
    side, bot = 0.058, 0.086; hw = W / 2
    # the outside, a wide band, its stepped edge going in to the glass's own thin frame
    frame('outer', [(-hw, 0), (-hw, Ht), (hw, Ht), (hw, 0)], [(0, yb), (0, y0 + 0.0020), (0.0020, y0), (0.0360, y0), (0.0372, y0 + 0.0014), (0.0400, y0 + 0.0014), (0.0412, y0), (side - 0.0020, y0), (side, y0 + 0.0020), (side, y0 + 0.0150)], BK, closed=False, lo=[(0, yb), (0, y0), (side, y0), (side, y0 + 0.0150)])
    if shelf: box('shelf', (W + 0.008, D, shelf), BK, (0, 0, H - shelf / 2), r=0.0022, seg=3, lo=1)
    x1 = hw - side; zt = Ht - side; same(box('panel', (x1 * 2 + 0.002, 0.030, bot), BK, (0, y0 + 0.0060 + 0.015, bot / 2)))
    # the slats across the bottom panel, and its knob
    for i, z in enumerate((0.0700, 0.0560, 0.0170)): onto(box('groove%d' % i, (x1 * 2 - 0.040, 0.0050, 0.0062), mat('slit', '#020203', 0.15, texel=0.5), (0, y0 + 0.0060 + 0.0022, z))); onto(box('lip%d' % i, (x1 * 2 - 0.040, 0.0030, 0.0042), mat('lipm', '#3c3c42', 0.5, texel=0.75), (0, y0 + 0.0060, z + 0.0050)))
    place(lathe('knob', [(0.0078, 0), (0.0075, 0.0004), (0.0040, 0.0010), (0.0042, 0.0040), (0.0068, 0.0060), (0.0080, 0.0085), (0.0072, 0.0112), (0.0050, 0.0126), (0, 0.0130)], mat('knob', '#17171a', 0.7), 48, 14), (0, y0 + 0.0060, 0.0365), (90, 0, 0))
    # the glass's frame, glossy; then the recess behind it
    zb = bot - 0.001; gi = 0.0130; yg = y0 + 0.0120; frame('bezel', [(-x1, zb), (-x1, zt), (x1, zt), (x1, zb)], [(-0.001, yg), (gi - 0.0012, yg), (gi, yg + 0.0012), (gi, yg + 0.0020)], GL, lo=[(-0.001, yg), (gi, yg)])
    xi, z0, z1 = x1 - gi, zb + gi, zt - gi; yr = yb - 0.012; fl = z0 - 0.010
    same(mesh('recess', [(-xi, yg + 0.0002, fl), (xi, yg + 0.0002, fl), (xi, yr, fl), (-xi, yr, fl), (-xi, yg + 0.0002, z1), (xi, yg + 0.0002, z1), (xi, yr, z1), (-xi, yr, z1)], [(3, 2, 6, 7), (0, 3, 7, 4), (2, 1, 5, 6), (7, 6, 5, 4), (0, 1, 2, 3)], DK, 30))
    for s in (-1, 1):
        for i in range(5): onto(quad('vent%d%d' % (s, i), [(s * (xi - 0.0008), yg + 0.030 - s * 0.016, z1 - 0.040 - i * 0.0085 + q) if e else (s * (xi - 0.0008), yg + 0.030 + s * 0.016, z1 - 0.040 - i * 0.0085 + q) for q, e in ((0, 0), (0, 1), (0.003, 1), (0.003, 0))], mat('ventm', '#2a2a2d', 0.4, texel=0.4)))
    # the bed: embers and crystals glowing, and logs across them
    def ember(n):
        v = n.voronoi(0.0105, 'DISTANCE_TO_EDGE'); cr = n.xyz(n.voronoi(0.0105, 'F1', out='Color'))[0]; hot = n.noise(0.05, 3); c = n.ramp(n.add(n.mul(cr, 0.55), n.mul(hot, 0.60)), [(0.28, '#7a2408'), (0.40, '#d9500f'), (0.52, '#ff8420'), (0.64, '#ffb94e'), (0.80, '#fff0bf')]); c = n.mix(c, '#ff8a22', n.mul(n.map(v, 0.02, 0.10, 1, 0), 0.75)); return dict(col=c, gloss=0.4, bump=n.bump(n.map(v, 0.0, 0.32), 0.0045))
    EM = mat('embers', make=ember, texel=1.5); yf = yg + 0.0012; dep = yr - yf; hz = lambda x, y: z0 - 0.003 + 0.034 * sm(yf, yr + 0.010, y) + 0.0045 * np.sin(x * 23 + 1) * np.cos(x * 9)
    def bed(U, V, fine): x = (U - 0.5) * 2 * xi; y = yf + V * dep; return x, y, hz(x, y) + n3(x, y, 0 * x, 0.022, 3, 2) * 0.0055 + (n3(x, y, 0 * x, 0.008, 5, 2) * 0.0030 if fine else 0)
    sheet('bed', bed, (420, 50), (30, 4), EM, smooth=180)
    if pebbles:      # (smooth dark ones, heaped along it two and three deep, the glow coming up between them)
        def stone(n):
            x, y, z = n.xyz(); i = n.noise(0.045, 2, 0.4); c = n.ramp(n.add(n.mul(i, 0.8), n.mul(n.noise(0.0022, 4, 0.7), 0.2)), [(0.32, '#1c1e22'), (0.48, '#34373d'), (0.62, '#4d5159'), (0.76, '#6d727a')]); glow = n.map(n.math('SUBTRACT', z, n.mul(n.noise(0.02, 3), 0.012)), z0 - 0.002, z0 + 0.018, 1, 0)
            return dict(col=n.mix(c, '#ff7a1c', n.mul(glow, 0.72)), gloss=0.46, bump=n.bump(n.noise(0.0016, 4, 0.7), 0.00025))
        ST = mat('stone', make=stone, texel=1.3); g = random.Random(11); ym = (yf + yr) / 2; k = 0
        for row, (n, dy, up, big) in enumerate(((17, -0.022, 0.0125, 1.0), (16, 0.012, 0.0170, 1.05), (11, -0.004, 0.0300, 0.95), (3, 0.008, 0.0425, 0.85))):
            for i in range(n):
                w = xi * 2 - 0.054; w *= 0.52 if row == 3 else 1; x = -w / 2 + w * (i + 0.5) / n + g.uniform(-0.008, 0.008) ; a = math.radians(g.uniform(-55, 55)); tl = math.radians(g.uniform(-16, 16)); R_ = [g.uniform(0.0205, 0.0290) * big, g.uniform(0.0165, 0.0205) * big, g.uniform(0.0125, 0.0165) * big]; c = (x, min(yr - 0.022, max(yf + 0.020, ym + dy + g.uniform(-0.004, 0.004))), float(hz(np.array(x), np.array(ym + dy))) + up); q = k * 1.7; k += 1
                def pb(U, V, fine, a=a, tl=tl, R_=R_, c=c, q=q):
                    A = (1 - U) * TAU; B_ = (V - 0.5) * math.pi; sq = 1 + 0.09 * np.sin(A * 2 + q) + 0.05 * np.sin(A * 3 + q * 2) * np.cos(B_); X_ = R_[0] * np.cos(B_) * np.cos(A) * sq; Y_ = R_[1] * np.cos(B_) * np.sin(A) * sq; Z_ = R_[2] * np.sin(B_) + X_ * math.tan(tl)
                    return c[0] + X_ * math.cos(a) - Y_ * math.sin(a), np.minimum(yr - 0.001, c[1] + X_ * math.sin(a) + Y_ * math.cos(a)), c[2] + Z_
                sheet('pb%d' % k, pb, (28, 16), None, ST, wrap=True, lu=np.linspace(0, 1, 7), lv=[0, 0.22, 0.5, 0.76, 1], smooth=180)
        return
    def bark(n):
        u, v, _ = n.xyz(n.uv()); g = n.noise(0.0055, 5, 0.75, at=n.vec(n.mul(u, 0.030), n.mul(v, 0.055), 0), distort=0.6); f = n.noise(0.004, 4, 0.7); c = n.ramp(n.add(n.mul(g, 0.75), n.mul(f, 0.25)), [(0.30, '#1d1511'), (0.46, '#57443a'), (0.60, '#8a7363'), (0.78, '#b9a28c')]); x, y, z = n.xyz(); glow = n.map(n.math('SUBTRACT', z, n.mul(f, 0.02)), z0 - 0.006, z0 + 0.012, 1, 0); return dict(col=n.mix(c, '#f2701c', n.mul(glow, 0.8)), gloss=0.08, bump=n.bump(g, 0.0040))
    BA = mat('bark', make=bark, texel=1.3); CUT = mat('cut', make=lambda n: dict(col=n.ramp(n.noise(0.004, 4, 0.7), [(0.3, '#7a5238'), (0.5, '#b0835f'), (0.75, '#cfa680')]), gloss=0.08, bump=n.bump(n.noise(0.003, 4), 0.001)), texel=1.2); g = random.Random(int(W * 100)); ym = (yf + yr) / 2; k = dep / 0.09
    for i, (x, dy, L, turn, r, up) in enumerate([(-0.30, -0.012, 0.150, 4, 0.0160, 0), (-0.115, 0.016, 0.170, -9, 0.0175, 0), (0.060, -0.014, 0.160, 13, 0.0165, 0), (0.225, 0.012, 0.165, -6, 0.0180, 0), (0.310, -0.016, 0.110, 16, 0.0140, 0), (-0.215, 0.004, 0.130, 22, 0.0140, 1), (0.140, 0.002, 0.140, -24, 0.0145, 1), (-0.010, 0.010, 0.110, -20, 0.0120, 1)]):
        r *= min(1, 0.55 + 0.45 * k); a = math.radians(turn * (0.55 if up else 1)); tilt = math.radians(g.uniform(9, 15) * g.choice([-1, 1]) if up else g.uniform(-2, 2)); d = Vector((math.cos(a) * math.cos(tilt), math.sin(a) * 0.35 * k, math.sin(tilt))).normalized(); c = Vector((x, ym + dy * k, float(hz(np.array(x), np.array(ym + dy * k))) + r * (2.15 if up else 0.62))); seed = i * 3 + 1
        def lg(U, V, fine, d=d, c=c, L=L, r=r, seed=seed):
            aa = (1 - U) * TAU; v = np.clip((V - 0.06) / 0.88, 0, 1); cap = np.where(V < 0.06, V / 0.06, np.where(V > 0.94, (1 - V) / 0.06, 1)); s = d.cross(Vector((0, 0, 1))).normalized(); u2 = s.cross(d).normalized(); t = (v - 0.5) * L; R_ = r * (1 + 0.10 * np.sin(aa * 2 + seed) + 0.07 * np.sin(v * 7 + seed)) * cap; bend = 0.006 * np.sin(v * math.pi) * (1 if seed % 2 else -1)
            if fine: R_ = R_ + n3(np.cos(aa) * 0.02 + seed, np.sin(aa) * 0.02, t * 0.35, 0.009, seed, 3) * 0.0030 * cap
            P = [c[q] + d[q] * t + s[q] * (np.cos(aa) * R_ + bend) + u2[q] * np.sin(aa) * R_ for q in range(3)]; return P[0], np.minimum(P[1], yr - 0.001), P[2]
        o = sheet('log%d' % i, lg, (48, 90), None, [BA, CUT], wrap=True, lu=np.linspace(0, 1, 8), lv=[0, 0.06, 0.36, 0.66, 0.94, 1], smooth=60); paint(o, lambda C, K, d=np.array(d): np.abs(K @ d) > 0.8)
    print('FIRE', dict(glass_frame=round(yg - y0, 4), recess_front=round(yf - y0, 4), recess_back=round(yr - y0, 4), logs_middle=round(ym - y0, 4), bed=round(z0, 4), opening=(round(xi, 4), round(z0, 4), round(z1, 4))))
@thing('fire-sandybay', set='sandybay', tex=512, tris=2300, ref='fire', cage=0.006, view=(28, 10), **O)
def fire_sb(): fire(0.950, 0.532, 0.130, 0.012)
@thing('fire-tewkes', set='tewkes', tex=512, tris=2300, ref='fire', cage=0.006, view=(28, 10), **O)
def fire_tw(): fire(0.980, 0.560, 0.110, 0.0, pebbles=True)      # (Nan's old one has pebbles in it)


if __name__ == '__main__': make()
