# The sweets, chocolates and the cracker: mince pie, the purple one, the seven Celebrations, the Dairy Milk, the chocolate coin, snowman, santa, star and bell, and the cracker
from base import *
from scipy.ndimage import map_coordinates, gaussian_filter1d
from scipy.spatial import cKDTree
MM = 0.001


# ------------------------------------------------------------------ helpers of its own
def face(o, way):
    """turned the right way round: way(the middle of each face, n x 3) -> roughly which way it ought to look"""
    me = o.data; C = np.empty(len(me.polygons) * 3, 'f'); K = C.copy(); A = np.empty(len(me.polygons), 'f'); me.polygons.foreach_get('center', C); me.polygons.foreach_get('normal', K); me.polygons.foreach_get('area', A)
    if ((K.reshape(-1, 3) * np.broadcast_to(way(C.reshape(-1, 3)), (len(A), 3))).sum(1) * A).sum() < 0: me.flip_normals()
    return o
def weld(o):
    """points on top of each other made one (the middle of a disc, the top of a head): left apart, their normals go wrong and the bake's scrambled there"""
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-7); b.to_mesh(o.data); b.free(); return o
def two(name, fn, hi, lo, m, wrap=False, lofn=None, smooth=60, losmooth=180, way=None):
    """a grid() with a light one of its own (lofn: its own shape), smooth all over. way: see face()"""
    o = grid(name, fn, *hi, m, wrap=wrap, smooth=smooth); l = LOW[o.name] = grid(name + '_lo', lofn or fn, *lo, m, wrap=wrap, smooth=losmooth)
    weld(o); weld(l)
    if way: face(o, way); face(l, way)
    return o
def lite(o, l):
    """l is o's light version, in place of the one it came with"""
    q = LOW.pop(o.name, None); LOW.pop(l.name, None)
    if q and not isinstance(q, str): bpy.data.objects.remove(q)
    LOW[o.name] = l; return o
def remap(o, fn):
    """the picture's (u, v) worked out from where each corner is: fn(corners n x 3, the middle of the face each one's in n x 3) -> u, v"""
    me = o.data; vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); C = np.empty(len(me.polygons) * 3, 'f'); me.polygons.foreach_get('center', C); tot = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', tot)
    u, v = fn(pts(o)[vi], np.repeat(C.reshape(-1, 3), tot, 0)); l = me.uv_layers.get('src') or me.uv_layers.new(name='src'); l.data.foreach_set('uv', np.stack([u, v], 1).astype('f').ravel())
def look(path, u, v):
    """how bright a picture is at u, v (0..1, v up): for raising things up by a drawing"""
    from PIL import Image
    a = np.asarray(Image.open(path).convert('L'), 'f8') / 255; h, w = a.shape; return map_coordinates(a, [np.clip((1 - v) * h - 0.5, 0, h - 1), np.clip(u * w - 0.5, 0, w - 1)], order=1)
def foil(name, make, texel=1.0):
    """a material that's metal only in places: make(n) -> dict(col, gloss, bump, metal=a socket 0..1)"""
    g = {}
    def mk(n): d = make(n); g.update(d); g['n'] = n; return dict(col=d['col'], bump=d.get('bump'), gloss=n.add(d['gloss'], n.mul(n.math('GREATER_THAN', d['metal'], 0.5), 1.2222)))
    old = bpy.data.materials.get(name)
    if old: return old
    m = mat(name, make=mk, texel=texel); n = g['n']; b = next(k for k in m.node_tree.nodes if k.type == 'BSDF_PRINCIPLED'); n.l.new(n.math('SUBTRACT', 1.0, n.mul(g['gloss'], 0.9)) if isinstance(g['gloss'], bpy.types.NodeSocket) else n.math('SUBTRACT', 1.0, g['gloss'] * 0.9), b.inputs['Roughness']); n.l.new(g['metal'], b.inputs['Metallic']); return m
def ridges(n, size, at=None, detail=3, sharp=0.16):
    """creases: a thin raised line wherever the noise crosses its middle"""
    return n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.noise(size, detail, 0.6, at), 0.5)), 0, sharp, 1, 0)
def tri(x): x = np.mod(x, 1.0); return 1 - np.abs(x * 2 - 1)
def lerp(x, X, Y): return np.interp(x, X, Y)
def thread(z, h=12 * MM, y=0.0, w=None):
    """the loop of gold thread it hangs by: its foot at height z"""
    g = mat('thread', make=lambda n: dict(col=n.ramp(n.wave(0.0007, 'Z'), [(0.2, '#a87a22'), (0.8, '#f3d47c')]), gloss=0.5, bump=n.bump(n.wave(0.0007, 'Z'), 0.0002)), texel=0.8); w = w or h * 0.27
    P = [(math.sin(a) * w * (0.35 + 0.65 * (1 - math.cos(a)) / 2) * 1.05, y, z + h * (1 - math.cos(a)) / 2) for a in (i / 10 * TAU for i in range(10))]
    return tube('thread', P, 0.00042, g, 10, 3, 5, 1, closed=True)


# ------------------------------------------------------------------ the mince pie
@thing('mincepie', tex=256, tris=1200, ref='mincepie', cage=0.0024, view=(8, 34))
def mincepie():
    def pastry(n):
        x, y, z = n.xyz(); g = n.noise(0.0032, 5, 0.7); big = n.noise(0.013, 3); fine = n.noise(0.0009, 2); r = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y)))
        base = n.ramp(n.add(n.mul(g, 0.45), n.mul(big, 0.55)), [(0.3, '#d8903a'), (0.45, '#eeb359'), (0.62, '#f6cb7c'), (0.8, '#fae2ac')]); base = n.mix(base, '#c67d2c', n.mul(n.map(n.wave(1 / 48, 'X', 2.5, 2, n.vec(n.xyz(n.uv())[0], n.mul(z, 6), 0)), 0.0, 0.45, 1, 0), 0.55))
        top = n.ramp(n.add(n.mul(g, 0.6), n.mul(big, 0.4)), [(0.3, '#b7641c'), (0.5, '#da8a34'), (0.72, '#efb05c')]); rim = n.mul(n.map(z, 0.0190, 0.0218), n.map(r, 0.0285, 0.0318)); tip = n.mul(n.map(z, 0.0252, 0.0280), 0.75)
        c = n.mix(n.mix(base, top, rim), '#a3541a', n.mul(tip, n.map(big, 0.3, 0.6, 0.4, 1))); c = n.mix(c, '#b87a36', n.mul(n.map(z, 0.0035, 0.0), 0.6)); c = n.mix(c, '#fbf0d6', n.mul(n.map(fine, 0.6, 0.72), 0.35))
        return dict(col=c, gloss=0.12, bump=n.bump(n.add(g, n.mul(fine, 0.4)), 0.0011))
    P = mat('pastry', make=pastry)
    def lid(n):
        s = n.noise(0.0008, 2, 0.7); c = n.ramp(n.noise(0.014, 3), [(0.3, '#dfd3a6'), (0.7, '#efe8cb')]); sugar = n.map(n.add(n.mul(s, 0.65), n.mul(n.noise(0.018, 2), 0.55)), 0.5, 0.68); return dict(col=n.mix(c, '#fffefa', n.mul(sugar, 0.85)), gloss=0.1, bump=n.bump(n.add(n.mul(n.noise(0.004, 4), 0.7), n.mul(s, 0.6)), 0.0005))
    LID = mat('lid', make=lid); T = 26; rg = np.random.default_rng(4); J = rg.uniform(-1, 1, (T, 3))
    # up its side, over the thick crimped rim, and down inside to the lid
    pr = [(0.0, 0.0, 0, 0), (0.0208, 0.0, 0, 0.1), (0.0222, 0.0012, 0, 0.5), (0.0268, 0.0125, 0, 1), (0.0312, 0.0212, 0.15, 0.8), (0.0336, 0.0226, 0.7, 0.1), (0.0347, 0.0250, 1, 0), (0.0338, 0.0276, 1, 0), (0.0316, 0.0287, 0.9, 0), (0.0300, 0.0276, 0.5, 0), (0.0286, 0.0250, 0.1, 0), (0.0275, 0.0215, 0, 0)]
    kn = np.linspace(0, 1, len(pr)); R, Z, C, F = (np.array(q) for q in zip(*pr)); Z = Z * 0.93
    def case(U, V):
        a = U * TAU; k = U * T; i = np.floor(k + 0.5).astype(int) % T; b = np.abs(np.cos(k * math.pi)) ** 0.8; c = lerp(V, kn, C); f = lerp(V, kn, F); hi = U.shape[1] > 90
        cr = (b - 0.55) * c; z = lerp(V, kn, Z) + cr * (0.0034 + 0.0007 * J[i, 0] * b); r = lerp(V, kn, R) + cr * (0.0021 + 0.0006 * J[i, 1] * b)
        if hi:
            w = np.stack([np.sin(a), np.cos(a), a * 0], -1).reshape(-1, 3); rib = np.abs(np.sin(a * 24 + 1.5 * noise(w * 0.03, 0.012, 3, 1).reshape(a.shape))) ** 0.6; r = r + f * 0.0015 * (rib - 0.6) * (0.75 + 0.6 * noise(w * 0.03, 0.02, 9, 1).reshape(a.shape))
        return np.sin(a) * r, -np.cos(a) * r, z
    o = two('case', case, (624, 88), (52, 11), P, True); LOW.pop(o.name); L = bpy.data.objects['case_lo']; bpy.data.objects.remove(L)
    # (the light one: fewer rings round it)
    kl = [0, 2, 4, 6, 8, 11]      # (three across each crimp: both sides of its top, and the dip)
    def lite(U, V): i = np.round(U * 78).astype(int); return case((i // 3 + np.array([-0.21, 0.21, 0.5])[i % 3]) / T, np.interp(V, np.linspace(0, 1, len(kl)), kn[kl]))
    LOW[o.name] = grid('case_lo', lite, 78, len(kl) - 1, P, wrap=True, smooth=180)
    puff(o, lambda p, k: noise(p, 0.006, 2, 3) * 0.0006 + noise(p, 0.02, 5, 2) * 0.0007)
    lz = lambda x, y: 0.0268 - (x * x + y * y) * 5.2
    lathe('lid', [(0.0292, lz(0.0292, 0) - 0.0008)] + [(r, lz(r, 0)) for r in (0.028, 0.025, 0.02, 0.014, 0.007)] + [(0, lz(0, 0))], LID, 96, 20); LOW['lid'].data.materials.clear(); LOW['lid'].data.materials.append(LID); puff(bpy.data.objects['lid'], lambda p, k: noise(p, 0.012, 3) * 0.0005)
    # two fat pastry holly leaves and their stalks
    def leafy(n):
        s = n.noise(0.0009, 2); g = n.noise(0.004, 4, 0.7); u, v, _ = n.xyz(n.uv()); e = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.25, 0.47); c = n.ramp(n.add(n.mul(g, 0.6), n.mul(n.noise(0.009, 2), 0.4)), [(0.3, '#dfa04a'), (0.5, '#f0c878'), (0.72, '#fae5b0')]); return dict(col=n.mix(n.mix(c, '#cf8a3a', n.mul(e, 0.4)), '#fffdf4', n.mul(n.map(n.add(n.mul(s, 0.7), n.mul(n.noise(0.012, 2), 0.4)), 0.56, 0.7), 0.45)), gloss=0.12, bump=n.bump(n.add(g, n.mul(s, 0.4)), 0.0006))
    G = mat('leaf', make=leafy); KN = np.linspace(0, 1, 9); WD = [0.30, 0.80, 0.70, 1.05, 0.80, 1.08, 0.78, 0.86, 0.16]
    for i, (bx, by, tx, ty, w) in enumerate([(-0.0072, -0.0036, 0.0225, 0.0036, 0.0092), (-0.0088, -0.0010, -0.0112, 0.0232, 0.0098)]):
        d = np.array([tx - bx, ty - by]); ln = np.linalg.norm(d); d /= ln; q = np.array([-d[1], d[0]])
        def lf(U, V, i=i, bx=bx, by=by, d=d, q=q, ln=ln, w=w):
            t = U * 2 - 1; a = np.abs(t); ww = w * lerp(V, KN, WD); s = V * ln; x = bx + d[0] * s + q[0] * t * ww; y = by + d[1] * s + q[1] * t * ww; e = (1 - a ** 6) ** 0.5 * np.clip(np.minimum(V, 1 - V) * 22, 0, 1) ** 0.5; vein = np.exp(-(t / 0.07) ** 2) * 0.6 + np.exp(-((np.mod(V * 5 - a * 1.1, 1) - 0.5) / 0.13) ** 2) * 0.4 * (a > 0.07); hi = U.shape[1] > 20
            return x, y, lz(x, y) - 0.0006 + e * 0.0038 - (vein * e * 0.0013 if hi else 0) + np.sin(V * 3) * 0.0004 * (1 - a)
        o = two('leaf%d' % i, lf, (56, 72), (4, 8), G, losmooth=60, way=lambda c: np.array([0, 0, 1.0])); puff(o, lambda p, k: noise(p, 0.004, 7, 2) * 0.0003)
    for i, (a, b) in enumerate([((-0.0105, -0.0068), (-0.0040, -0.0052)), ((-0.0045, -0.0045), (-0.0020, -0.0098))]): tube('stalk%d' % i, [(*a, lz(*a) + 0.0008), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, lz(*a) + 0.0013), (*b, lz(*b) + 0.0008)], [0.0015, 0.0018, 0.0019], G, 14, 5, 6, 1)


# ------------------------------------------------------------------ sweets in twisted wrappers
def sweet(body, fans, prof, z, x0, x1, fw, tilt=(45, 45), pleat=(9, 0.2), amp=(1.7, 1.5), teeth=12, fan_lo=(24, 3), waves=(2.4, 2.9), crease=0.35, egg=1.0, seed=3, long=0.32):
    """prof: [(x, r)] mm along the bar from the middle of it out to one neck and the other (every one a ring of the light one). The name faces up and to the front, 45 degrees.
    x0: where the fans start, x1: where they end; fw: [(0..1 along it, half as wide)] mm; tilt: which way each fan lies (degrees up from flat)"""
    X, R = (np.array(q, 'f8') for q in zip(*prof)); kn = np.linspace(0, 1, len(X)); s45 = math.sqrt(0.5); neck = max(abs(X[0]), abs(X[-1]))
    def bar(U, V):
        x = lerp(V, kn, X); r = lerp(V, kn, R); hi = U.shape[1] > 40
        if hi: r = gaussian_filter1d(r, 2.0, axis=0, mode='nearest')
        t = np.clip((np.abs(x) - neck * 0.62) / (neck * 0.38), 0, 1); a = (U - 0.5) * TAU + t * t * 0.7 * np.sign(x)
        if hi:
            P = np.stack([x * long, r * np.cos(a), r * np.sin(a)], -1).reshape(-1, 3); q = 1 - np.abs(noise(P, 4.2, seed, 2)).reshape(a.shape) * 2.6; r = r + np.clip(q, 0, 1) ** 2 * crease * (0.35 + t) - 0.15; r = r * (1 + pleat[1] * t * (np.abs(np.sin(a * pleat[0] / 2 + 2 * noise(P, 9, seed + 1, 1).reshape(a.shape))) - 0.6))
        c, s = np.cos(a), np.sin(a); y = (-s45 * c + s45 * s) * r; zz = (s45 * c + s45 * s) * r * egg; return x * MM, y * MM, (zz + z) * MM
    two('bar', bar, (150, 130), (14, len(X) - 1), body, True, way=lambda c: c * (0, 1, 1) - (0, 0, z * MM))
    for k, sd in enumerate((-1, 1)):
        ph = math.radians(tilt[k]); S0, W = zip(*fw)
        def fan(U, V, sd=sd, ph=ph, k=k):
            t = U * 2 - 1; w = lerp(V, S0, W) * (1 if k else 0.96); hi = U.shape[1] > 40
            if hi: w = gaussian_filter1d(w, 2, axis=0, mode='nearest')
            pl = np.sin(t * math.pi * waves[k] + k * 1.3 + 0.5) * lerp(V, [0, 0.35, 1], [1.5, amp[k], amp[k] * 0.8]) + (0.45 * np.sin(t * 17 + k) * lerp(V, [0, 0.5, 1], [1, 0.6, 0.15]) if hi else 0) + (V ** 2) * (1.6 if k else -1.2) * (1 - 0.5 * t)
            x = x0 + (x1 - x0) * V - 1.6 * t * t * V + (tri(U * teeth) - 0.5) * 1.1 * np.clip((V - 0.86) / 0.14, 0, 1) * (teeth > 0); y = math.cos(ph) * t * w - math.sin(ph) * pl; zz = math.sin(ph) * t * w + math.cos(ph) * pl; return sd * x * MM, y * MM, (zz + z) * MM
        two('fan%d' % k, fan, (168, 56), fan_lo, fans, smooth=180, way=lambda c: np.array([0, -math.sin(ph), math.cos(ph)]))
BARPROF = [(-19.5, 2.2), (-17.2, 4.6), (-14.6, 7.5), (-10.5, 8.5), (0, 8.6), (10.5, 8.5), (14.6, 7.5), (17.2, 4.6), (19.5, 2.2)]
FANW = [(0, 2.0), (0.25, 4.2), (0.6, 8.2), (1, 10.4)]
def star5(x, y, r, col, rot=0, k=0.42, n=5, extra=''): return '<polygon points="%s" fill="%s" %s/>' % (' '.join('%.1f,%.1f' % (x + math.sin(math.radians(rot) + i * math.pi / n) * r * (1 if i % 2 == 0 else k), y - math.cos(math.radians(rot) + i * math.pi / n) * r * (1 if i % 2 == 0 else k)) for i in range(2 * n)), col, extra)
def celeb(id, bg, name, ends='', under='', gold=False, prof=BARPROF, over='', tilt=(38, 52), defs=''):
    """its wrapper, unrolled: 60 mm long, 53.4 round, 20 to a mm. The middle of it (y 534) faces up and to the front; the name comes three times round it"""
    rep = lambda s: ''.join(f'<g transform="translate(600 {534 + d * 356})">{s}</g>' for d in (-2, -1, 0, 1, 2)); art = svg(id, 1200, 1068, f'<defs>{defs}</defs><rect width="1200" height="1068" fill="{bg}"/>{rep(under)}{ends}{rep(name)}{over}')
    def wrap(fan):
        def mk(n):
            x, y, z = n.xyz(); u, v, _ = n.xyz(n.uv()); px = n.map(x, -0.03, 0.03, 0, 1, False); py = n.map(u, 0, 1, 0.25, 0.75, False) if fan else u; c = n.img(art, n.vec(px, py, 0))[0]
            at = n.scale(n.obj(), (0.4, 1, 1)); h = n.add(n.mul(ridges(n, 0.0042, at), 0.8), n.mul(n.noise(0.0016, 2, 0.6, at), 0.35)); q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], c); m = n.map(n.math('SUBTRACT', q.outputs[1], q.outputs[2]), 0.1, 0.2) if gold else None
            c = n.mix(c, n.scale(c, 1.35), ridges(n, 0.0055, at, 2, 0.05)); d = dict(col=c, gloss=0.62, bump=n.bump(h, 0.00042 if fan else 0.0003)); return dict(d, metal=m) if gold else d
        return foil(id + str(fan), mk, 0.9 if fan else 1.5) if gold else mat(id + str(fan), make=mk, texel=0.9 if fan else 1.5)
    sweet(wrap(0), wrap(1), prof, 8.6, 18.6, 29.6, FANW, tilt, egg=0.97, seed=len(id) * 3 + ord(id[4]))
CEL = dict(tex=192, tris=560, ref='celebrations', view=(0, 42), cage=0.0011)

@thing('cel-galaxy', **CEL)
def galaxy():
    e = ''.join(f'<g transform="translate({600} 0) scale({s} 1) translate(-600 0)"><path d="M250 {y} C330 {y - 40} 390 {y + 20} 400 {y + 90} C404 {y + 140} 350 {y + 150} 300 {y + 200} L240 {y + 210}Z" fill="#f1cd08"/><path d="M250 {y + 190} C300 {y + 170} 350 {y + 150} 392 {y + 110} C380 {y + 180} 330 {y + 220} 250 {y + 250}Z" fill="#3c2420"/></g>' for s in (1, -1) for y in (-60, 296, 652, 1008)).replace('translate(600 0) scale(1 1) translate(-600 0)', '')
    f = '<path d="M0 560 C60 470 120 520 190 460 L250 540 C170 560 150 660 60 700 L0 690Z" fill="#f1cd08"/><path d="M20 720 C110 690 150 600 245 560 L240 590 C190 630 170 720 60 790 L10 800Z" fill="#3c2420"/><path d="M10 330 C80 380 150 400 240 480 L200 500 C140 440 70 420 0 400Z" fill="#3c2420"/><path d="M0 400 C70 420 120 440 180 500 L120 520 C70 480 40 470 0 470Z" fill="#f1cd08"/><path d="M1200 380 C1110 400 1060 470 960 500 L960 540 C1070 540 1120 470 1200 480Z" fill="#f1cd08"/><path d="M1200 560 C1130 560 1080 620 960 550 L950 580 C1040 680 1130 640 1200 690Z" fill="#3c2420"/><path d="M1200 690 C1130 640 1090 670 1010 630 C1060 730 1130 760 1200 780Z" fill="#f1cd08"/>'
    celeb('cel-galaxy', '#ece7dc', '<g transform="translate(6 20) skewX(-6) scale(1 1.1)"><text text-anchor="middle" font-family="Kaushan Script" font-size="205" fill="#3a221f" stroke="#3a221f" stroke-width="5">Galaxy</text></g><text x="34" y="98" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="62" letter-spacing="9" fill="#ecb90a">CARAMEL</text>', e + f)

@thing('cel-bounty', **CEL)
def bounty():
    L = ''.join(f'<text x="{x}" y="{y}" transform="rotate({r} {x} {y})" text-anchor="middle" font-family="Archivo Black" font-size="{s}" {q}>{c}</text>' for q in ('fill="#0d2350" stroke="#0d2350" stroke-width="26" stroke-linejoin="round" transform-origin="0 0"', 'fill="#fff"') for c, x, y, r, s in [('B', -246, 26, -3, 150), ('O', -143, 22, 4, 138), ('U', -34, 24, -3, 146), ('N', 76, 25, 3, 146), ('T', 180, 22, -2, 146), ('Y', 274, 32, 6, 146)])
    w = '<path d="M-400 128 C-280 60 -180 60 -70 118 C40 172 170 150 260 90 C310 62 360 70 420 96 L420 160 C340 120 300 130 250 168 C140 226 20 214 -90 176 C-190 134 -280 130 -400 190Z" fill="#fff"/><path d="M-400 190 C-280 130 -190 134 -90 176 C20 214 140 226 250 168 C300 130 340 120 420 160 L420 176 C340 140 310 150 260 190 C140 246 10 232 -96 196 C-190 156 -280 152 -400 208Z" fill="#12265c"/>'
    leaf = lambda x, y, a, s: f'<path transform="translate({x} {y}) rotate({a}) scale({s})" d="M0 0 C30 -60 90 -80 170 -60 C120 -40 90 -10 0 0Z M0 0 C70 -20 130 10 160 70 C100 40 60 30 0 0Z M0 0 C40 40 50 100 20 160 C0 110 -20 60 0 0Z M0 0 C-10 -60 10 -120 60 -150 C60 -90 40 -40 0 0Z" fill="#6cc010" stroke="#17703a" stroke-width="7"/>'
    celeb('cel-bounty', '#0a8edd', L, leaf(985, 520, -8, 1.25) + leaf(1000, 500, 40, 0.9) + leaf(215, 500, 170, 0.8) + leaf(290, 700, 100, 0.8) + leaf(905, 330, -100, 0.8) + '<path d="M0 300 L190 470 L230 520 L150 480 L0 380Z" fill="#fff"/><path d="M0 660 L200 570 L60 760Z" fill="#13265c"/><path d="M1040 780 L1200 700 L1200 740 L1080 801Z" fill="#fff"/><path d="M255 0 L300 0 C340 200 270 420 300 560 C330 720 290 900 300 1068 L255 1068Z" fill="#6cc010" opacity=".85"/>', w)

@thing('cel-twix', **CEL)
def twix():
    p = 'M-262 -84 L-88 -84 L-94 -36 L-146 -36 L-160 92 L-216 92 L-204 -36 L-268 -36Z M-92 -74 L-38 -74 L-40 22 L-4 -58 L40 -58 L42 24 L78 -74 L126 -74 L64 90 L8 90 L4 28 L-26 90 L-84 90Z M118 -34 L172 -34 L160 92 L106 92Z M170 -74 L230 -74 L246 -34 L278 -74 L334 -74 L272 6 L312 92 L252 92 L232 46 L198 92 L140 92 L206 6Z'; d = '<ellipse cx="150" cy="-76" rx="30" ry="26" {}/>'
    nm = f'<g transform="translate(-28 0) scale(.93 .98)"><g transform="translate(-13 15)" fill="#472115" stroke="#472115" stroke-width="40" stroke-linejoin="round"><path d="{p}"/>{d.format("")}</g><g fill="#fff" stroke="#fff" stroke-width="28" stroke-linejoin="round"><path d="{p}"/>{d.format("")}</g><path d="{p}" fill="#d50f24"/>{d.format("fill=#f5b52a".replace("=#", "=" + chr(34) + "#") + chr(34) + " stroke=" + chr(34) + "#d50f24" + chr(34) + " stroke-width=" + chr(34) + "7" + chr(34))}<path d="M143 -88 V-64 M157 -88 V-64" stroke="#d50f24" stroke-width="7"/></g>'
    e = '<rect x="150" width="110" height="1068" fill="#c01020"/><rect x="940" width="110" height="1068" fill="#c01020"/><path d="M225 0 H292 L276 200 L300 420 L272 600 L302 800 L280 1068 H225Z" fill="#ece9e6"/><path d="M975 0 H912 L926 200 L902 420 L930 600 L900 800 L922 1068 H975Z" fill="#ece9e6"/><path d="M150 267 L235 534 L150 801Z M1050 267 L965 520 L1050 801Z" fill="#f2aa20"/>'
    celeb('cel-twix', '#f2aa20', nm, e, gold=True)

@thing('cel-maltesers', **CEL)
def maltesers():
    nm = '<g transform="rotate(-12) translate(4 40)"><path id="mp" d="M-262 20 Q0 -46 268 6" fill="none"/><text font-family="Fredoka" font-weight="700" font-size="170" fill="#fff" stroke="#fff" stroke-width="3"><textPath href="#mp" startOffset="50%" text-anchor="middle" textLength="520" lengthAdjust="spacingAndGlyphs">Maltesers</textPath></text></g>'
    e = '<path d="M150 0 H290 C330 150 250 300 288 534 C250 700 320 900 280 1068 H150Z" fill="#c9765c" opacity=".8"/><path d="M1050 0 H910 C870 150 950 300 912 534 C950 700 880 900 920 1068 H1050Z" fill="#c9765c" opacity=".8"/><path d="M0 250 H150 L215 480 L215 590 L170 801 H0Z" fill="#d8051b"/><path d="M1200 250 H1050 L985 480 L985 590 L1030 801 H1200Z" fill="#d8051b"/><path d="M0 267 L130 267 L70 420 L0 470Z M1200 267 L1100 267 L1130 400 L1200 640Z M0 700 L60 801 H0Z" fill="#dcdad8"/><path d="M40 267 L110 267 L50 360Z M1150 267 H1200 V420Z M1190 640 L1200 700 L1150 801 L1120 801Z" fill="#7d7672"/>'
    P = [(-19.5, 2.3), (-17.4, 4.2), (-14, 6.6), (-8.5, 8.7), (0, 9.4), (8.5, 8.7), (14, 6.6), (17.4, 4.2), (19.5, 2.3)]; ov = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="86" ry="46" fill="#dd8468"/><ellipse cx="{x - 18}" cy="{y - 10}" rx="42" ry="20" fill="#e9a087"/>' for x, y in ((640, 352), (520, 700), (650, 1060), (650, -8)))
    celeb('cel-maltesers', '#d8051b', nm, e, ov, prof=P)

@thing('cel-mars', **CEL)
def mars():
    t = lambda q: f'<text text-anchor="middle" y="46" font-family="Kaushan Script" font-size="212" textLength="490" lengthAdjust="spacingAndGlyphs" {q}>Mars</text>'
    nm = '<g transform="rotate(-4) translate(0 8)">' + t('fill="#c8102a" stroke="#f6b632" stroke-width="27" stroke-linejoin="round"') + t('fill="#df1a28" stroke="#df1a28" stroke-width="9"') + '</g>'
    e = ''.join(f'<path d="M{x} {y} q{d * 40} 30 {d * 26} 90 q{d * -30} 40 {d * -30} 70 l{d * -14} -4 q{d * -4} -60 {d * 10} -84Z" fill="#cf2a22"/><path d="M{x + d * 6} {y + 20} q{d * 26} 30 {d * 12} 80" stroke="#f0b13a" stroke-width="12" fill="none"/>' for x, d in ((285, 1), (915, -1)) for y in (20, 198, 376, 554, 732, 910))
    celeb('cel-mars', '#1d1817', nm, e)

@thing('cel-milkyway', **CEL)
def milkyway():
    t = lambda q: f'<text text-anchor="middle" font-family="Rubik" font-style="italic" font-weight="800" font-size="146" letter-spacing="-2" {q}><tspan x="-134" y="42">Milky</tspan><tspan x="174" y="28">Way</tspan></text>'
    nm = '<g transform="rotate(-3) translate(0 -6) scale(.93 1.2)">' + t('fill="#fff" stroke="#fff" stroke-width="30" stroke-linejoin="round"') + t('fill="#1c3f9e" stroke="#1c3f9e" stroke-width="2"') + '</g><path d="M-300 -92 C-200 -128 -80 -128 0 -104" stroke="#e02a2c" stroke-width="12" fill="none"/>' + star5(4, -98, 36, '#e02a2c', 14)
    un = '<path d="M-150 130 C-120 96 -60 110 -30 92 C20 70 60 100 110 74 C170 50 210 80 260 50 C310 30 360 60 420 40 L420 150 C340 150 300 168 240 152 C180 172 150 146 100 162 C60 176 20 150 -20 160 C-60 170 -110 160 -150 130Z" fill="#1f49b0"/><circle cx="-190" cy="118" r="17" fill="#1f49b0"/><circle cx="-226" cy="98" r="9" fill="#1f49b0"/>'
    e = '<path d="M0 0 H250 C300 180 258 300 286 534 C250 760 300 900 262 1068 H0Z M1200 0 H950 C900 180 942 300 914 534 C950 760 900 900 938 1068 H1200Z" fill="#1131a6"/>' + ''.join(star5(x, y, r, '#35bdf0', a) for x, y, r, a in ((1090, 385, 62, 10), (1125, 700, 62, 25), (985, 590, 44, 0), (170, 560, 60, 20), (55, 390, 40, 0), (205, 420, 34, 30)))
    celeb('cel-milkyway', '#f3f4f7', nm, e, un)

@thing('cel-snickers', **CEL)
def snickers():
    nm = '<g transform="skewX(-14)"><rect x="-292" y="-92" width="584" height="184" fill="#df1f28"/><rect x="-278" y="-79" width="556" height="158" fill="#fff"/><g transform="translate(0 55) scale(.80 1.06)"><text text-anchor="middle" font-family="Archivo Black" font-size="145" textLength="640" lengthAdjust="spacingAndGlyphs" fill="#1f3a93" stroke="#1f3a93" stroke-width="5">SNICKERS</text></g></g>'
    e = '<path d="M255 0 H296 L276 170 L300 356 L276 526 L300 712 L276 890 L296 1068 H255Z M945 0 H904 L924 170 L900 356 L924 526 L900 712 L924 890 L904 1068 H945Z" fill="#cf1d26"/><path d="M0 0 H258 V1068 H0Z M1200 0 H942 V1068 H1200Z" fill="#1c2b86"/><path d="M95 560 L235 440 L245 560 L180 640 L110 720Z M960 480 L1200 330 L1200 420 L980 560Z" fill="#f2f1f1"/><path d="M165 500 L225 452 L232 580 L178 640Z M960 560 L1060 500 L1040 560 L970 590Z" fill="#df1f28"/><path d="M1090 267 L1200 267 L1200 290 L1100 330Z" fill="#f2f1f1"/>'
    celeb('cel-snickers', '#3c2119', nm, e)


# ------------------------------------------------------------------ Quality Street: the purple one
@thing('qstreet', tex=192, tris=640, ref='qs-purple', cage=0.0012, view=(35, 34))
def qstreet():
    def body(n):
        at = n.scale(n.obj(), (0.28, 1, 1)); g = n.noise(0.0055, 3, 0.55, at); v = n.voronoi(0.0032, 'F1', n.scale(n.obj(), (0.6, 1, 1))); c = n.ramp(n.add(n.mul(g, 0.75), n.mul(v, 0.35)), [(0.3, '#4c0750'), (0.46, '#7f1080'), (0.64, '#ab24a6'), (0.8, '#d765cf')]); return dict(col=c, gloss=0.72, bump=n.bump(n.add(n.mul(ridges(n, 0.0052, at, 2, 0.2), 1.0), n.mul(v, 0.35)), 0.0008))
    def ends(n):
        at = n.scale(n.obj(), (0.4, 1, 1)); g = n.noise(0.005, 4, 0.6, at); return dict(col=n.ramp(g, [(0.3, '#4f0862'), (0.47, '#8609a0'), (0.6, '#a313c4'), (0.76, '#c74fd8')]), gloss=0.88, bump=n.bump(ridges(n, 0.004, at), 0.0006))
    P = [(-15.4, 2.4), (-13.4, 5.6), (-10.6, 9.0), (-5.6, 11.2), (0, 11.4), (5.4, 10.2), (10.2, 7.6), (13.2, 4.8), (15.4, 2.4)]
    sweet(mat('foil', metal=True, make=body), mat('ends', make=ends), P, 11.3, 14.6, 27.2, [(0, 2.1), (0.25, 4.6), (0.6, 8.6), (1, 10.2)], (30, 60), pleat=(8, 0.25), amp=(2.6, 3.0), teeth=0, fan_lo=(18, 4), waves=(1.7, 2.1), crease=1.0, seed=8, long=0.16)



# ------------------------------------------------------------------ the Dairy Milk
@thing('choc', tex=384, tris=900, ref='dairymilk', cage=0.0024, view=(24, 48))
def choc():
    HX, HY = 85.0, 37.5
    C = mat('choc', make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.02, 3), 0.7), n.mul(n.noise(0.002, 3), 0.3)), [(0.3, '#6b3e2a'), (0.7, '#83523b')]), gloss=0.42, bump=n.bump(n.noise(0.0012, 3), 0.00012)), texel=1.5)
    # the bar where it's come out of its wrapper: four squares deep, each with Cadbury's curved facets
    NX, NY = 3, 4; x0, sq = -83.5, 18.2; y0 = -36.4; prof = [0, 0.10, 0.24, 0.76, 0.90]
    def top(x, y, hi):
        a, b = np.mod((x - x0) / sq, 1.0), np.mod((y - y0) / sq, 1.0); e = np.minimum(np.minimum(a, 1 - a), np.minimum(b, 1 - b)); h = np.clip((e - 0.045) / 0.15, 0, 1); h = h * h * (3 - 2 * h)
        if hi:      # (an arc bowing in from each side)
            for u, v in ((a, b), (b, a)):
                for w in (u, 1 - u): d = w - (0.10 + 0.17 * np.sin(np.clip(v, 0, 1) * math.pi)); h = h - 0.16 * np.exp(-(d / 0.026) ** 2) * (e > 0.05) + 0.24 * (1 / (1 + np.exp(-d / 0.02)) - 0.5)
        return 5.4 + 2.6 * np.clip(h, -0.1, 1.2)
    grids = lambda q, k, n: np.interp(q, np.linspace(0, 1, n * k + 1), np.array([(i + j) / 1.0 for i in range(n) for j in ([0, 0.2, 0.8][:k])] + [n])) / n
    def slabtop(hi):
        def f(U, V):      # (the first and last line each way are its skirt, straight down over the slab, so nothing of that shows in the grooves)
            nv, nu = U.shape[0] - 1, U.shape[1] - 1; i, j = np.round(U * nu), np.round(V * nv); u, v = np.clip((i - 1) / (nu - 2), 0, 1), np.clip((j - 1) / (nv - 2), 0, 1); u, v = (u, v) if hi else (grids(u, 3, NX), grids(v, 3, NY)); x = x0 + u * NX * sq; y = y0 + v * NY * sq; return x * MM, y * MM, np.where((i == 0) | (i == nu) | (j == 0) | (j == nv), 3.4, top(x, y, hi)) * MM
        return f
    two('squares', slabtop(True), (262, 342), (NX * 3 + 2, NY * 3 + 2), C, lofn=slabtop(False), losmooth=50, way=lambda c: np.array([0, 0, 1.0]))
    box('slab', ((NX * sq - 0.3) * MM, (NY * sq - 0.3) * MM, 3.6 * MM), C, ((x0 + NX * sq / 2) * MM, 0, 2.2 * MM), r=0.0006, seg=2)
    # the wrapper, unrolled: 170 mm long, 170 round: 10 to a mm. y: under it 0..37.5, its front edge ..47.5, the top ..122.5, its back edge ..132.5 (from the bottom of the page up)
    gold = 'fill="none" stroke="#f0cf8a" stroke-linecap="round" stroke-linejoin="round"'; wh = 'font-family="Rubik" font-weight="500" fill="#f4f1f6"'
    cad = f'<g transform="translate(545 672) rotate(-3)"><path d="M112 -128 C104 -166 60 -170 28 -132 C-10 -86 -14 -14 36 -2 C70 6 104 -14 124 -40" {gold} stroke-width="25"/><path d="M178 -70 C156 -92 122 -66 122 -34 C122 -6 150 -2 168 -30 L180 -70 C172 -38 170 -10 188 -4" {gold} stroke-width="16"/><path d="M248 -70 C226 -90 196 -62 198 -32 C200 -4 226 -4 242 -32 L262 -112 C262 -146 214 -150 206 -122 M250 -62 C244 -30 242 -8 258 -4" {gold} stroke-width="16"/><path d="M296 -128 L282 -36 C282 2 326 2 334 -36 C340 -72 304 -84 288 -52" {gold} stroke-width="16"/><path d="M356 -74 C346 -38 346 -6 366 -4 C386 -4 396 -36 402 -74 C396 -40 394 -10 408 -4" {gold} stroke-width="16"/><path d="M428 -74 L420 -4 M426 -46 C434 -70 448 -80 462 -72" {gold} stroke-width="16"/><path d="M480 -74 C474 -40 478 -14 496 -14 C514 -14 524 -44 530 -74 C522 -30 516 20 486 46 C470 58 450 50 452 36" {gold} stroke-width="16"/></g>'
    dm = f'<text x="452" y="872" {wh} font-size="212" textLength="980" lengthAdjust="spacingAndGlyphs" stroke="#f4f1f6" stroke-width="3">Dairy Milk</text><path d="M1440 838 q30 -26 26 14 q-6 34 -44 52 q22 -34 18 -66Z" fill="#f4f1f6"/>'
    glass = ''.join(f'<g transform="translate({x} {y}) rotate({a})"><path d="M-34 -58 L34 -58 L25 34 Q0 44 -25 34Z" fill="#efeaf5"/><path d="M-34 -58 L34 -58 L32 -30 L-32 -30Z" fill="#b9a9d2"/><path d="M-30 -30 L-22 32" stroke="#cfc4e2" stroke-width="7"/></g>' for x, y, a in ((1130, 590, 146), (1216, 588, 212))) + '<path d="M1140 620 C1158 640 1160 660 1158 700 L1180 700 C1182 660 1186 640 1204 622 C1186 634 1160 634 1140 620Z" fill="#f4f1f6"/>'
    jug = '<g transform="translate(1235 965) rotate(9)"><path d="M-128 -58 C-104 -66 -86 -54 -66 -62 C-30 -88 70 -92 122 -78 C146 -40 146 40 122 78 C70 92 -30 88 -66 62 C-86 54 -104 66 -128 58 C-146 20 -146 -20 -128 -58Z" fill="#8c4c2c"/><path d="M-60 -58 C-20 -84 70 -86 118 -74 C126 -56 130 -40 130 -30 C60 -46 -10 -44 -64 -26Z" fill="#b9714a"/><path d="M-64 30 C-10 52 60 56 128 40 C126 60 122 72 118 76 C70 88 -30 84 -62 60Z" fill="#5f2f19"/><ellipse cx="-130" cy="0" rx="19" ry="57" fill="#a05c38"/><ellipse cx="-132" cy="0" rx="11" ry="42" fill="#4b2413"/><path d="M96 -80 C108 -40 108 40 96 82" stroke="#5f2f19" stroke-width="8" fill="none"/><path d="M-84 -58 C-96 -104 -52 -112 -40 -80 M-80 60 C-96 104 -48 110 -34 82" stroke="#a05c38" stroke-width="17" fill="none" stroke-linecap="round"/><text x="28" y="14" text-anchor="middle" font-family="Kaushan Script" font-size="50" fill="#6b3820">Cadbury</text></g><path d="M1050 1000 q-34 34 -20 52 q20 16 38 -10 q8 -20 -18 -42Z" fill="#f4f1f6"/><path d="M1096 1106 l34 -16 24 18 -10 26 -40 2Z M1160 1084 l26 -10 18 20 -20 20 -24 -8Z M1066 1130 l20 -6 8 16 -20 6Z" fill="#9a5836"/>'
    badge = '<g transform="translate(1528 930)"><rect x="-44" y="-84" width="88" height="168" rx="20" fill="#e6def2"/><rect x="-32" y="-66" width="64" height="30" fill="#6b4c9c"/><rect x="-32" y="-22" width="64" height="12" fill="#6b4c9c"/><rect x="-32" y="0" width="64" height="26" fill="#a48fc6"/><rect x="-32" y="36" width="64" height="30" fill="#6b4c9c"/></g>'
    side = f'<text x="800" y="1303" {wh} font-size="70" textLength="330" lengthAdjust="spacingAndGlyphs">Dairy Milk</text><g transform="translate(690 1296) scale(.16)">{cad.replace("translate(545 672) rotate(-3)", "")}</g>'
    under = '<rect x="250" y="1420" width="560" height="200" rx="16" fill="#e8e1f2"/>' + ''.join(f'<rect x="280" y="{y}" width="{w}" height="12" fill="#5a3a90"/>' for y, w in ((1445, 480), (1475, 500), (1505, 440), (1535, 490), (1565, 380))) + '<rect x="1150" y="60" width="260" height="190" fill="#fff"/>' + ''.join(f'<rect x="{1170 + i * 13}" y="75" width="{4 + i * 7 % 6}" height="150" fill="#1b1330"/>' for i in range(17))
    art = svg('dairymilk', 1700, 1700, f'<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2=".5"><stop offset="0" stop-color="#3f1b7c"/><stop offset=".55" stop-color="#452083"/><stop offset="1" stop-color="#331465"/></linearGradient></defs><rect width="1700" height="1700" fill="url(#g)"/>{cad}{dm}{glass}{jug}{badge}{side}{under}')
    def wrap(n): c = n.img(art)[0]; at = n.scale(n.obj(), (0.6, 1, 1)); h = n.add(n.mul(n.noise(0.022, 2, 0.5, at), 1.2), n.mul(ridges(n, 0.02, at, 2, 0.05), 0.12)); return dict(col=c, gloss=0.66, bump=n.bump(h, 0.0012))
    W = mat('wrap', make=wrap, texel=1.9); WB = mat('wrapunder', make=wrap, texel=0.5)
    # round it: how far along the edge of the wrapper -> y, z (a soft-edged oblong), at each x; it thins to a crimped fin at the right
    TX = [-37.5, -30, -23, -17, -11, -4, 3, 10, 17, 23.5, 31, 37.5]; JG = [-26, -33, -29.5, -36, -33, -41, -44, -42.5, -50, -52, -58, -57]      # the torn edge: where it is, all the way across the top
    sx = [-60, 58, 72, 77.5, 79.5, 85]; hz = [5.0, 5.0, 4.7, 1.3, 0.45, 0.45]; mz = [5.0, 5.0, 4.8, 3.6, 3.5, 3.6]; wy = [37.5, 37.5, 37.3, 36.8, 37, 37]
    def shell(per, x, hi):
        """per: mm round it from under the middle, 0..170 (front edge at 42.5, back edge at 127.5)"""
        h = lerp(x, sx, hz); m = lerp(x, sx, mz); w = lerp(x, sx, wy)
        if hi and h.shape[0] > 40: h, m, w = (gaussian_filter1d(q, 2.5, axis=0, mode='nearest') for q in (h, m, w))
        t = np.where(per < 37.5, 1, np.where(per < 47.5, 1, 1)); y = np.where(per <= 37.5, -per, np.where(per < 47.5, -37.5, np.where(per <= 122.5, per - 85, np.where(per < 132.5, 37.5, 170 - per)))); z = np.where(per <= 37.5, -1.0, np.where(per < 47.5, (per - 42.5) / 5, np.where(per <= 122.5, 1.0, np.where(per < 132.5, (127.5 - per) / 5, -1.0))))
        k = np.clip((np.abs(y) - 33.5) / 4.0, 0, 1); z = z * (1 - 0.42 * k ** 2 * (np.abs(z) > 0.99)); z = z * (1 - 0.0); y = y * np.where(np.abs(z) < 0.65, 1 + 0.004 * (1 - np.abs(z)), 1); zz = m + z * h
        if hi:
            P = np.stack([x * 0.9, y, z * 3], -1).reshape(-1, 3); f = lerp(x, [55, 68, 77, 79.5], [0, 0.5, 1, 0]); zz = zz + f * np.sin(x * 1.9 + 2.5 * noise(P, 16, 5, 2).reshape(x.shape)) * 0.5 * np.sign(z) * (np.abs(z) > 0.5); zz = zz + (x > 79.3) * 0.22 * np.sin(x * TAU / 1.1); zz = zz - 0.35 * (np.abs(z) > 0.9) * np.clip(noise(P, 24, 2, 2).reshape(x.shape) + 0.2, 0, 1)
        return x * MM, y * w / 37.5 * MM, zz * MM
    PK = [32, 37.7, 42.5, 47.3] + [85 + q for q in TX[1:-1]] + [122.7, 127.5, 132.3, 138]      # (where the light one has its lines: the same as the torn edge's corners)
    def torn(per): return lerp(per, [32, 42.5, 47.5] + [85 + q for q in TX[1:-1]] + [122.5, 127.5, 138], [-22, -24, JG[0]] + JG[1:-1] + [JG[-1], -56, -54])
    XK = np.array([0, 0.45, 0.80, 0.87, 0.925, 0.955, 1.0])
    def upper(hi):
        def f(U, V):
            per = 32 + U * 106 if hi else lerp(U, np.linspace(0, 1, len(PK)), PK); a = torn(per); v = V if hi else lerp(V, np.linspace(0, 1, 6), [0, 0.5, 0.86, 0.925, 0.95, 1.0]); xs = a + (85 - a) * v; x, y, z = shell(per, xs, hi)
            if hi: z = z + 0.0004 * np.exp(-V / 0.012)      # (its torn edge lifts)
            return x, y, z
        return f
    def lower(hi):
        def f(U, V): per = np.mod(138 + U * 64, 170); per = np.where(U < 0.5, 138 + U * 64, U * 64 - 32); a = -54 + U * 32; v = V if hi else lerp(V, np.linspace(0, 1, 5), [0, 0.88, 0.925, 0.95, 1.0]); return shell(per, a + (85 - a) * v, hi)
        return f
    up = lambda c: np.stack([c[:, 0] * 0, c[:, 1] * 0, c[:, 2] * 0 + 1], 1); a = two('wrapper', upper(True), (330, 300), (len(PK) - 1, 5), W, lofn=upper(False), losmooth=50, way=up); b = two('under', lower(True), (80, 120), (2, 4), WB, lofn=lower(False), losmooth=50, way=lambda c: -up(c))
    # (its picture: worked out from where it is round the wrapper)
    for o, U0, U1 in ((a, 32, 106), (b, 138, 64)):
        me = o.data; q = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['src'].data.foreach_get('uv', q); q = q.reshape(-1, 2); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); X = pts(o)[vi, 0]; per = np.mod(U0 + q[:, 0] * U1, 170); me.uv_layers['src'].data.foreach_set('uv', np.stack([(X / MM + 85) / 170, per / 170], 1).astype('f').ravel())


# ------------------------------------------------------------------ the chocolate coin
@thing('coin', tex=192, tris=420, ref='coin', cage=0.0011, view=(24, 14))
def coin():
    fl = ''.join(f'<g transform="translate(400 400) rotate({a})"><path d="M0 0 V-128 M0 -52 L-30 -82 M0 -52 L30 -82 M0 -88 L-24 -112 M0 -88 L24 -112" stroke="#fff" stroke-width="15" stroke-linecap="round" fill="none"/></g>' for a in range(0, 360, 60)); lt = 'font-family="Libre Baskerville" font-weight="700" font-size="82" fill="#fff" stroke="#fff" stroke-width="3" text-anchor="middle"'
    holly = lambda x, s: f'<g transform="translate({x} 400) scale({s} 1)"><path d="M0 0 C10 -22 24 -10 34 -34 C46 -22 58 -40 72 -46 C70 -28 88 -20 92 -4 C76 -4 72 12 54 10 C44 20 26 8 0 0Z" fill="#fff" transform="rotate(-50) translate(8 6) scale(1 .8)"/><path d="M0 0 C10 -22 24 -10 34 -34 C46 -22 58 -40 72 -46 C70 -28 88 -20 92 -4 C76 -4 72 12 54 10 C44 20 26 8 0 0Z" fill="#fff" transform="rotate(66) translate(8 6) scale(1 .8)"/><circle cx="-8" cy="-12" r="11" fill="#fff"/><circle cx="-8" cy="14" r="11" fill="#fff"/></g>'
    h = svg('coin', 800, 800, f'<defs><path id="t" d="M155 400 A245 245 0 0 1 645 400"/><path id="b" d="M96 400 A304 304 0 0 0 704 400"/><filter id="f"><feGaussianBlur stdDeviation="3.4"/></filter></defs><rect width="800" height="800" fill="#000"/><g filter="url(#f)"><circle cx="400" cy="400" r="352" fill="none" stroke="#fff" stroke-width="22"/>{fl}{holly(556, 1)}{holly(244, -1)}<text {lt} letter-spacing="10"><textPath href="#t" startOffset="50%">MERRY</textPath></text><text {lt} letter-spacing="5"><textPath href="#b" startOffset="50%">CHRISTMAS</textPath></text></g>'); R = 19.0; g = {}
    def gold(n):
        c = n.img(h)[0]; q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], c); r = q.outputs[0]; return dict(col=n.mix(n.ramp(n.noise(0.008, 3), [(0.3, '#c08a1c'), (0.7, '#dba934')]), '#f6cf62', n.mul(r, 0.6)), gloss=0.55, bump=n.bump(n.add(n.mul(ridges(n, 0.006, None, 3, 0.05), 0.5), n.noise(0.003, 3)), 0.00022))
    G = mat('gold', metal=True, make=gold, texel=1.3); KV = np.linspace(0, 1, 9); KR = [0, 0.80, 0.955, 1.0, 1.03, 1.0, 0.94, 0.80, 0]; KY = [-1.75, -1.75, -1.8, -1.45, 0.4, 1.5, 1.8, 1.75, 1.75]
    def disc(U, V):
        a = U * TAU; hi = U.shape[1] > 60; r = lerp(V, KV, KR); y = lerp(V, KV, KY); s, c = np.sin(a), np.cos(a); w = np.stack([s, c, s * 0], -1).reshape(-1, 3); e = np.clip((r - 0.93) / 0.07, 0, 1); wob = noise(w, 0.9, 6, 2).reshape(a.shape); r = r * (1 + e * 0.022 * wob)
        if hi:
            tiny = np.sin(a * 58 + 5 * noise(w, 0.35, 3, 2).reshape(a.shape)); r = r * (1 + 0.006 * e * tiny); d = look(h, 0.5 + s * r * 0.47 * np.where(V < 0.5, 1, -1), 0.5 + c * r * 0.47) * (np.abs(y) > 1.5); y = y + np.where(V < 0.5, -1, 1) * d * 0.55 + e * tiny * 0.12
        return s * r * R * MM, y * MM, (c * r * R + R) * MM
    o = two('coin', disc, (420, 420), (28, 8), G, True, way=lambda c: c * (1, 6, 1) - (0, 0, R * MM)); remap(o, lambda p, m: (0.5 + p[:, 0] / (R * MM) * 0.47 * np.where(m[:, 1] < 0, 1, -1), 0.5 + (p[:, 2] / (R * MM) - 1) * 0.47))
    thread(2 * R * MM - 0.0006, 0.0125, 0.0)


# ------------------------------------------------------------------ hollow chocolate figures in printed foil: the snowman, and santa
def figure(id, W, front, back, relief, x0, y0, w, h, deep, sq=2.3, gloss=0.62, metal=False, up=0.0009, lo=(22, 14), waist=None):
    """W: [(y, left, right)] down its photo (the picture's own pixels, or near enough); front / back / relief: drawn over the same pixels (x0, y0, w, h); 70 mm tall. deep: how deep it is beside its width"""
    K = 3; page = lambda b, s='': f'<g transform="scale({K}) translate({-x0} {-y0})" {s}>{b}</g>'; art = svg(id, w * K * 2, h * K, f'<defs><clipPath id="cl"><rect width="{w * K}" height="{h * K}"/></clipPath></defs><g clip-path="url(#cl)">{page(front)}</g><g transform="translate({w * K} 0)"><g clip-path="url(#cl)">{page(back)}</g></g>')
    rel = svg(id + '-up', w * K, h * K, f'<defs><filter id="bl"><feGaussianBlur stdDeviation="2.2"/></filter></defs><rect width="{w * K}" height="{h * K}" fill="#808080"/>' + page(relief, 'filter="url(#bl)"')); Y, L, R = (np.array(q, 'f8') for q in zip(*W)); top, bot = Y[0], Y[-1]; sc = 0.070 / (bot - top); cx = (L + R).max() / 2 if waist is None else waist
    def mk(n):
        c = n.img(art)[0]; at = n.scale(n.obj(), (1, 1, 0.45)); b = n.bump(n.add(n.mul(ridges(n, 0.0065, at, 3, 0.07), 0.9), n.mul(n.noise(0.0022, 3, 0.6, at), 0.45)), 0.00024); d = dict(col=n.mix(c, n.scale(c, 1.3), ridges(n, 0.0065, at, 3, 0.05)), gloss=gloss, bump=b)
        if metal: q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], c); d['metal'] = n.mul(n.map(n.math('SUBTRACT', q.outputs[0], q.outputs[2]), 0.12, 0.2), n.map(q.outputs[1], 0.42, 0.34))
        return d
    F = foil(id, mk) if metal else mat(id, make=mk)
    kv = np.linspace(0, 1, len(Y)); yk = Y[::-1]
    def body(U, V):
        a = U * TAU; hi = U.shape[1] > 60; q = lerp(V, kv, np.arange(len(Y))); y = np.interp(q, np.arange(len(Y)), yk); l, r = (np.interp(q, np.arange(len(Y)), k[::-1]) for k in (L, R)); c, s = np.cos(a), np.sin(a); e = 2 / sq; hw = (r - l) / 2; m = (l + r) / 2
        x = m + hw * np.sign(s) * np.abs(s) ** e; yy = -hw * deep * np.sign(c) * np.abs(c) ** e; return (x - cx) * sc, yy * sc, (bot - y) * sc
    def fine(U, V):      # (smoothed between its rows)
        x, y, z = body(U, V); return [gaussian_filter1d(q, 1.6, axis=0, mode='nearest') for q in (x, y, z)]
    out = lambda c: c * (1, 1, 0) + np.stack([c[:, 0] * 0, c[:, 0] * 0, (c[:, 2] - 0.035) * 0.3], 1); o = two('figure', fine, (260, 300), (lo[0], len(Y) - 1), F, True, lofn=body, way=out)
    uvp = lambda p: ((p[:, 0] / sc + cx - x0) / w, 1 - ((bot - p[:, 2] / sc) - y0) / h)
    P, N_ = pts(o), normals(o); u, v = uvp(P); setpts(o, P + N_ * ((look(rel, u, v) - 0.5) * 2 * np.clip(-N_[:, 1] * 1.6, 0, 1) * up)[:, None]); puff(o, lambda p, k: noise(p * (1, 1, 0.5), 0.006, 4, 2) * 0.00025)
    def fb(p, m): u, v = uvp(p); b = m[:, 1] > 0; return np.where(b, 0.5 + np.clip(u, 0.002, 0.998) / 2, np.clip(u, 0.002, 0.998) / 2), v
    remap(o, fb); thread(0.0692, 0.012)
FIG = dict(tex=256, tris=1000, cage=0.0014, view=(0, 8))

@thing('chocsnowman', ref='snowman', **FIG)
def snowman():
    W = [(48, 262, 290), (50, 240, 312), (56, 226, 325), (72, 215, 334), (100, 210, 339), (136, 200, 346), (152, 194, 354), (168, 192, 356), (196, 194, 355), (232, 200, 351), (252, 197, 353), (272, 187, 360), (304, 171, 377), (352, 158, 391), (400, 157, 392), (440, 165, 384), (472, 173, 376), (492, 184, 366), (504, 204, 346), (510, 236, 316), (510.5, 274, 278)]
    band = lambda flat: '<path d="M150 116 Q276 88 400 116 L400 137 Q276 113 150 137Z" fill="#df1719"/>' if not flat else '<path d="M150 116 H400 V137 H150Z" fill="#df1719"/>'
    blue = '#9fd3ea'; scarf = '<path d="M180 228 C220 262 300 268 360 222 L366 252 C320 290 230 296 178 262Z" fill="#cf1a1e" stroke="#141012" stroke-width="3.4"/>' + ''.join(f'<path d="{d}" fill="none" stroke="#f4b51f" stroke-width="6"/>' for d in ('M221 246 L217 276', 'M251 255 L247 287', 'M338 238 L344 266'))
    tail = '<path d="M289 252 C296 244 318 244 324 250 C334 290 344 330 352 364 C340 378 318 382 304 380 C304 356 296 330 286 306 C290 290 292 272 289 252Z" fill="#cf1a1e" stroke="#141012" stroke-width="3.4"/><path d="M296 250 C294 280 290 296 282 318 C292 330 300 330 304 322 C300 300 300 280 300 262Z" fill="#ad1216" stroke="#141012" stroke-width="2.6"/>' + ''.join(f'<path d="{d}" fill="none" stroke="#f4b51f" stroke-width="7"/>' for d in ('M297 277 Q314 278 328 270', 'M301 311 Q320 312 336 304', 'M306 350 Q328 350 348 340')) + '<path d="M288 250 C300 240 322 242 326 252 C326 266 318 276 304 276 C294 272 288 262 288 250Z" fill="#d41c20" stroke="#141012" stroke-width="3"/>'
    arm = '<path d="M176 276 C158 306 154 342 160 372 L184 374 C186 350 194 330 204 310" fill="#fbfdff" stroke="#141012" stroke-width="3"/><path d="M156 352 Q170 344 184 354 L186 378 Q170 368 156 374Z" fill="#fbfdff" stroke="#141012" stroke-width="3"/><path d="M158 374 Q172 368 184 378 C190 392 188 402 180 402 C180 418 176 432 164 434 L150 430 L150 376Z" fill="#d41c20" stroke="#141012" stroke-width="3"/>'
    face = '<ellipse cx="274" cy="192" rx="70" ry="50" fill="#fdfeff"/><g transform="translate(150 40) scale(.2941)"><ellipse cx="332" cy="489" rx="26" ry="32" fill="#0d0d10"/><ellipse cx="494" cy="489" rx="27" ry="32" fill="#0d0d10"/><circle cx="338" cy="478" r="8" fill="#fff"/><circle cx="501" cy="478" r="8" fill="#fff"/><circle cx="260" cy="552" r="34" fill="#f2a9d2" filter="url(#cb)"/><circle cx="560" cy="560" r="34" fill="#f2a9d2" filter="url(#cb)"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="14.5" fill="#0d0d10"/>' for x, y in ((298, 604), (336, 636), (383, 655), (434, 657), (482, 640), (519, 607))) + '<path d="M266 590 Q284 584 290 566 M522 572 Q532 592 552 598" stroke="#0d0d10" stroke-width="7" fill="none"/><path d="M292 582 C330 552 380 526 412 526 C442 530 446 580 418 592 C380 598 330 596 292 582Z" fill="#ec6518" stroke="#8c2f0a" stroke-width="7"/><path d="M322 574 C350 556 390 540 412 542" stroke="#fb9a4a" stroke-width="13" fill="none" stroke-linecap="round"/></g>'
    btn = ''.join(f'<circle cx="{x}" cy="{y}" r="13" fill="#0e0e11"/><circle cx="{x - 4}" cy="{y - 5}" r="3.4" fill="#5a5c66"/>' for x, y in ((267, 316), (268, 357), (268, 406)))
    dfs = '<defs><filter id="sb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><filter id="cb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11"/></filter></defs>'
    hat = lambda flat: ('<path d="M140 30 H410 V174 Q276 146 140 174Z" fill="#17171b"/>' if not flat else '<path d="M140 30 H410 V174 H140Z" fill="#17171b"/>') + band(flat)
    front = dfs + f'<rect x="100" y="0" width="360" height="560" fill="{blue}"/><ellipse cx="275" cy="378" rx="101" ry="112" fill="#fdfeff" filter="url(#sb)"/><ellipse cx="277" cy="400" rx="86" ry="92" fill="#fff" filter="url(#sb)"/>' + face + hat(0) + arm + f'<g transform="translate(549 0) scale(-1 1)">{arm}</g><path d="M210 432 C224 470 250 488 282 490 M344 430 C338 452 330 466 318 476" stroke="{blue}" stroke-width="5" fill="none"/>' + btn + scarf + tail
    back = dfs + f'<rect x="100" y="0" width="360" height="560" fill="{blue}"/><ellipse cx="275" cy="378" rx="101" ry="112" fill="#fdfeff" filter="url(#sb)"/><ellipse cx="274" cy="196" rx="62" ry="34" fill="#fdfeff" filter="url(#sb)"/>' + hat(1) + '<path d="M150 228 H400 V260 H150Z" fill="#cf1a1e" stroke="#141012" stroke-width="3.4"/>' + ''.join(f'<path d="M{x} 230 V258" stroke="#f4b51f" stroke-width="7"/>' for x in (212, 244, 276, 308, 340)) + ''.join(f'<path d="{d}" fill="#d41c20" stroke="#141012" stroke-width="3"/>' for d in ('M150 376 Q166 370 176 382 C182 400 178 430 164 434 L150 432Z', 'M400 376 Q384 370 374 382 C368 400 372 430 386 434 L400 432Z'))
    up = lambda s: s
    relief = '<g fill="#c8c8c8" stroke="none"><path d="M140 146 Q276 124 410 146 V174 Q276 146 140 174Z"/><path d="M180 228 C220 262 300 268 360 222 L366 252 C320 290 230 296 178 262Z"/><path d="M289 246 L326 246 C334 290 344 330 352 364 C340 378 318 382 304 380 C304 356 296 330 286 306Z"/><path d="M150 276 L204 310 L186 378 C190 392 188 402 180 402 L164 434 L150 430Z M399 276 L345 310 L363 378 C359 392 361 402 369 402 L385 434 L399 430Z"/><circle cx="267" cy="316" r="13"/><circle cx="268" cy="357" r="13"/><circle cx="268" cy="406" r="13"/><path d="M236 211 C250 200 262 194 272 195 C282 196 282 210 274 214Z" fill="#fff"/></g>'
    figure('chocsnowman', W, front, back, relief, 140, 36, 270, 486, 0.80, waist=275)

@thing('chocsanta', ref='santa', **FIG)
def santa():
    W = [(45, 220, 232), (46, 210, 252), (54, 199, 260), (68, 187, 270), (84, 174, 280), (104, 163, 285), (130, 153, 291), (152, 149, 297), (180, 141, 309), (210, 132, 317), (240, 126, 321), (280, 122, 323), (320, 125, 319), (352, 134, 309), (384, 140, 306), (432, 134, 311), (480, 129, 315), (540, 128, 316), (600, 128, 316), (614, 131, 312), (621, 142, 300), (622, 215, 230)]
    red, gd, bl, ol, lt = '#bd0d1a', '#e9bd62', '#2360c4', '#a38a1c', 'stroke="#2a1c18" stroke-width="5"'
    s6 = lambda x, y, r=30: f'<path d="{"".join(("M" if i == 0 else "L") + "%.1f %.1f" % (x + math.sin(i * math.pi / 6) * r * (1 if i % 2 == 0 else 0.55), y - math.cos(i * math.pi / 6) * r * (1 if i % 2 == 0 else 0.55)) for i in range(12))}Z" fill="{bl}"/>'
    A = f'''<path d="M210 226 Q250 196 300 186 Q330 172 400 172 Q470 178 500 182 Q560 190 603 222 L640 420 Q600 460 583 560 L592 730 Q560 800 440 860 L392 990 Q360 980 330 936 Q270 920 268 860 Q226 820 224 740 Q206 700 226 640 Q240 570 214 520 Q202 470 206 430 L140 418 Q136 350 160 300 Q180 250 210 226Z" fill="#f4f4f6" {lt}/>
<path d="M210 230 Q250 290 246 350 Q240 400 206 430" fill="none" {lt}/><path d="M246 306 Q262 310 284 296 M556 300 Q590 322 628 328" fill="none" {lt}/>
<path d="M284 290 Q300 320 280 372 Q276 410 300 440 L540 446 Q566 420 556 372 Q548 330 552 292 Q500 250 440 268 L410 268 Q340 250 284 290Z" fill="#f1c793" {lt}/><circle cx="326" cy="390" r="30" fill="#f09a80" opacity=".75"/><circle cx="520" cy="394" r="30" fill="#f09a80" opacity=".75"/>
<path d="M280 262 Q330 236 410 266 Q420 296 384 306 Q330 296 284 290Z M440 266 Q490 238 552 262 L554 298 Q500 312 456 304 Q440 292 440 266Z" fill="#f4f4f6" {lt}/>
<path d="M316 334 Q352 312 394 348 Q356 362 316 334Z M456 350 Q490 318 534 344 Q498 368 456 350Z" fill="#fff" {lt}/><circle cx="356" cy="338" r="15" fill="#38302e"/><circle cx="494" cy="346" r="15" fill="#38302e"/><path d="M312 330 Q352 304 398 342 M452 344 Q492 310 540 340" fill="none" stroke="#1d1412" stroke-width="7"/><path d="M386 384 Q396 366 420 372 Q440 380 436 398 M380 392 Q386 404 398 402 M440 398 Q460 402 468 390" fill="none" {lt}/>
<path d="M284 408 Q290 440 318 428 Q360 404 416 432 Q470 402 520 440 Q552 450 552 420 Q572 450 540 474 Q470 480 424 440 Q360 486 300 466 Q270 446 284 408Z" fill="#f4f4f6" {lt}/><path d="M392 470 Q400 444 420 450 Q442 444 448 468 Q430 484 420 482 Q408 482 392 470Z" fill="#c01020" {lt}/><path d="M388 484 Q420 506 452 482" stroke="#e8b98a" stroke-width="9" fill="none"/>
<g fill="none" stroke="#77747a" stroke-width="6" stroke-linecap="round"><path d="M300 520 Q280 570 310 620 Q330 670 290 720"/><path d="M350 516 Q316 580 344 640 Q356 700 322 780"/><path d="M382 540 Q356 620 384 690 Q396 760 356 850"/><path d="M420 540 Q440 610 410 690 Q400 770 420 840"/><path d="M455 516 Q470 590 494 640 Q500 700 474 760"/><path d="M506 520 Q520 590 548 640 Q556 690 520 730"/><path d="M540 500 Q540 560 570 600"/><path d="M240 600 Q232 700 262 730 Q290 720 268 690 Q250 690 256 712"/><path d="M590 690 Q560 660 544 690 Q540 716 562 712"/><path d="M262 850 Q306 850 294 820 Q276 806 266 830"/><path d="M340 800 Q350 860 380 900"/><path d="M250 440 Q260 470 240 500 M226 450 Q236 480 226 510 M560 330 Q590 390 560 460 M600 340 Q620 400 590 450"/></g>'''
    B = f'''<path d="M650 420 Q600 460 583 560 Q604 640 596 760 L610 900 L640 760 Q700 660 708 570 Q690 480 650 420Z" fill="{ol}" {lt}/><path d="M652 580 Q612 660 616 740" fill="none" {lt}/>
<path d="M470 0 H506 L512 60 V520 L496 760 Q500 830 720 790 V1100 H70 V790 Q160 830 250 830 Q330 822 372 750 Q400 640 390 520 L396 160 L392 -60 H470Z" fill="{gd}" transform="translate(0 1050)" {lt}/>'''
    C = f'''<g transform="translate(0 1050)"><path d="M392 212 H512 V104 H392Z" fill="none" stroke="{gd}" stroke-width="26"/><path d="M380 100 H518 V216 H380Z M416 134 V184 H484 V134Z" fill="none" {lt}/><path d="M418 136 H482 V182 H418Z" fill="{red}"/><path d="M398 164 Q420 150 446 164 Q420 178 398 164Z" fill="{gd}" {lt}/>{''.join(s6(x, y) for x, y in ((455, 38), (455, 278), (453, 383), (455, 475), (456, 575), (455, 678), (432, 778), (378, 857), (290, 908), (190, 902), (108, 878), (495, 908), (597, 898), (682, 873)))}<path d="M490 838 Q470 900 420 950 Q400 990 330 1010" fill="none" {lt}/>
<path d="M532 290 Q560 270 600 276 Q640 262 680 254 V328 Q620 350 540 360Z" fill="#f4f4f6" {lt}/><path d="M545 362 V470 Q610 490 690 470 V336" fill="none" {lt}/><path d="M568 546 Q600 530 644 536 V630 Q610 650 568 638Z M534 690 Q590 690 650 658 Q640 700 668 734 Q610 760 570 764 L574 798 Q540 760 534 690Z" fill="#f4f4f6" {lt}/>
<g><path d="M100 414 L272 302" stroke="#f4f4f6" stroke-width="28"/><path d="M100 414 L272 302" stroke="#c9141f" stroke-width="28" stroke-dasharray="26 26" stroke-dashoffset="-26"/><path d="M272 302 Q330 262 350 306 Q356 340 336 366" stroke="#f4f4f6" stroke-width="28" fill="none"/><path d="M272 302 Q330 262 350 306 Q356 340 336 366" stroke="#c9141f" stroke-width="28" fill="none" stroke-dasharray="26 26" stroke-dashoffset="-14"/></g>
<path d="M310 20 Q330 100 290 230 Q230 200 180 240 Q190 300 230 310 Q190 370 206 420 Q250 430 270 400 Q300 420 304 380 Q320 320 280 290 Q310 260 306 230 Q330 120 350 40Z" fill="{bl}" {lt}/><path d="M236 310 Q240 280 230 240 M262 300 Q270 350 262 396" fill="none" stroke="#173f8c" stroke-width="6"/>
<path d="M242 440 L356 386 L424 524 L302 584Z" fill="{gd}" {lt}/><path d="M282 420 L352 560" stroke="{bl}" stroke-width="24"/><path d="M130 510 L176 470 L268 494 L250 604 L206 656 L114 612Z" fill="{gd}" {lt}/><path d="M176 540 L152 634 M176 548 L262 540" stroke="{bl}" stroke-width="22"/><path d="M176 540 Q120 520 132 556 Q150 566 176 540 Q180 480 212 506 Q214 530 176 540 Q200 580 160 580Z M206 480 L230 410" fill="{bl}" stroke="{bl}" stroke-width="12"/></g>
<path d="M500 1080 Q520 1130 580 1140 Q660 1120 700 1010 Q716 940 680 912 Q640 896 604 926Z" fill="#f4f4f6" {lt}/><g fill="none" stroke="#1c4aa0" stroke-width="30"><circle cx="492" cy="828" r="42"/><path d="M536 850 Q540 770 594 742 Q620 760 600 800 Q570 850 536 850 L686 842"/></g><g fill="none" stroke="#3d78dd" stroke-width="12" stroke-dasharray="10 12"><circle cx="492" cy="828" r="42"/><path d="M536 850 Q540 770 594 742 Q620 760 600 800 Q570 850 536 850 L686 842"/></g><path d="M400 960 Q408 890 470 878 Q520 876 556 908 Q560 880 582 872 Q616 920 604 980 Q580 1050 500 1066 Q410 1050 400 960Z" fill="#f4f4f6" {lt}/>
<path d="M290 960 Q220 930 170 970 Q120 1020 124 1110 Q140 1210 210 1236 Q260 1240 290 1200Z" fill="#f4f4f6" {lt}/><path d="M250 1060 Q270 1010 330 1014 Q400 1010 420 1090 Q424 1170 370 1206 Q300 1216 280 1180 Q240 1130 250 1060Z" fill="#f4f4f6" {lt}/><path d="M352 1076 Q310 1090 300 1160 L282 1290 L318 1290 L330 1170 Q340 1110 366 1086Z" fill="{bl}" {lt}/><path d="M56 890 Q200 950 390 990 M190 700 V900 M100 1230 Q240 1262 386 1262 M516 1262 Q620 1262 700 1240 M514 1150 Q600 1160 690 1130" fill="none" stroke="#5d0a10" stroke-width="5"/>'''
    front = f'<rect x="80" y="0" width="300" height="680" fill="{red}"/><g transform="translate(110 30) scale(.2857)">{B}{A}{C}</g>'
    back = f'<rect x="80" y="0" width="300" height="680" fill="{red}"/><path d="M80 96 Q222 84 380 96 V134 Q222 120 80 134Z" fill="#f4f4f6" stroke="#2a1c18" stroke-width="1.6"/><path d="M160 170 Q222 150 286 170 Q306 250 280 330 Q222 350 166 330 Q140 250 160 170Z" fill="{ol}" stroke="#2a1c18" stroke-width="1.6"/><path d="M190 172 Q200 240 186 330 M252 172 Q246 250 262 330" stroke="#2a1c18" stroke-width="1.4" fill="none"/><path d="M80 380 H380 V398 H80Z" fill="#2a1c18"/><path d="M80 558 H380 V640 H80Z" fill="{gd}" stroke="#2a1c18" stroke-width="1.6"/>' + ''.join(s6(x, 590, 9) for x in range(130, 330, 27))
    relief = '<g transform="translate(110 30) scale(.2857)" fill="#c4c4c4"><path d="M210 226 Q400 150 603 222 L640 420 L592 730 L392 990 L268 860 L206 430 L140 418 Q136 330 210 226Z"/><path d="M284 290 H552 V430 H284Z" fill="#707070"/><path d="M284 408 Q420 420 552 410 L540 474 L300 466Z" fill="#d8d8d8"/><ellipse cx="414" cy="384" rx="26" ry="22" fill="#e0e0e0"/><path d="M400 960 Q470 850 604 920 Q600 1050 500 1066 Q410 1050 400 960Z M124 1110 Q140 960 290 960 L420 1090 Q400 1200 210 1236Z M500 1080 L604 926 L700 920 Q700 1140 580 1140Z" fill="#e6e6e6"/><path d="M396 1200 H512 V1800 L720 1840 V2100 H70 V1840 L300 1870 L390 1600Z" fill="#a8a8a8"/><path d="M242 1490 L356 1436 L424 1574 L302 1634Z M130 1560 L268 1544 L206 1706 L114 1662Z M180 1290 L300 1280 V1450 L206 1470Z M380 1150 H518 V1266 H380Z" fill="#dcdcdc"/><path d="M650 420 L583 560 L610 900 L708 570Z" fill="#b8b8b8"/></g>'
    figure('chocsanta', W, front, back, relief, 110, 36, 226, 596, 0.82, metal=True, waist=222)


# ------------------------------------------------------------------ chocolate star, chocolate bell
@thing('chocstar', tex=256, tris=900, ref='star', cage=0.0016, view=(0, 6))
def star():
    C = mat('choc', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#673522'), (0.7, '#783f28')]), gloss=0.62, bump=n.bump(n.noise(0.004, 3), 0.00008)))
    Q = np.array([(455, 18), (602, 280), (893, 350), (698, 556), (735, 862), (455, 730), (175, 862), (210, 556), (17, 350), (314, 284)], 'f8'); u = 50.0 / 876; cx, cz = 455, 480; Q = np.c_[(Q[:, 0] - cx) * u, (cz - Q[:, 1]) * u]; n = 1440; t = np.arange(n) / n * 10; i = t.astype(int); f = t - i; P = Q[i] * (1 - f)[:, None] + Q[(i + 1) % 10] * f[:, None]
    sm = lambda k: gaussian_filter1d(P, k, axis=0, mode='wrap'); O = sm(11)      # (its tips and corners rounded)
    IN = sm(22) * 0.985; KV = np.linspace(0, 1, 9); KS = [0, 0.5, 0.80, 0.93, 1.0, 1.0, 0.92, 0.5, 0]; KY = [-9.2, -7.3, -6.0, -4.8, -2.2, 1.6, 4.2, 5.4, 6.0]
    def shape(U, V):
        k = np.mod(U * n, n); a = np.floor(k).astype(int) % n; b = (a + 1) % n; g = (k - np.floor(k))[..., None]; o = O[a] * (1 - g) + O[b] * g; m = IN[a] * (1 - g) + IN[b] * g; hi = U.shape[1] > 60; s = lerp(V, KV, KS); y = lerp(V, KV, KY)
        if hi: s, y = gaussian_filter1d(s, 3.2, axis=0, mode='nearest'), gaussian_filter1d(y, 3.2, axis=0, mode='nearest'); s = np.where(V == 0, 0, np.where(V == 1, 0, s))
        q = np.where((s > 0.9)[..., None], o, m); return q[..., 0] * s * MM, y * MM, q[..., 1] * s * MM
    o = two('star', shape, (400, 120), (40, 8), C, True, way=lambda c: c * (1, 5, 1), smooth=180)
    # white chocolate drizzled over it, from the photo
    T = cKDTree(pts(o)[pts(o)[:, 1] < 0.0005][:, [0, 2]]); F = pts(o)[pts(o)[:, 1] < 0.0005]
    def y_at(x, z): d, j = T.query([x, z], k=6); w = 1 / (d + 1e-5); return float((F[j, 1] * w).sum() / w.sum())
    W = mat('white', '#f3ead3', 0.45); L = [[(508, 90), (440, 160), (320, 250)], [(522, 112), (480, 220), (415, 340), (320, 460), (205, 556), (240, 480), (290, 390), (300, 330), (290, 280)], [(180, 302), (190, 370), (166, 450), (158, 506)], [(92, 318), (106, 370), (98, 410), (102, 452)], [(612, 280), (560, 350), (470, 450), (340, 580), (198, 660)], [(440, 480), (380, 590), (270, 740), (172, 832)], [(686, 300), (610, 390), (520, 470), (478, 514)], [(815, 322), (740, 370), (660, 480), (590, 610), (530, 706), (484, 752)], [(535, 704), (620, 650), (702, 596), (650, 700), (592, 806)]]
    for i, l in enumerate(L):
        R = [tuple(q) for q in curve(l, 6)]; p = [((x - cx) * u * MM, 0, (cz - z) * u * MM) for x, z in R]; ys = gaussian_filter1d([y_at(x, z) for x, _, z in p], 1.5, mode='nearest'); p = [(q[0], y - 0.00022, q[2]) for q, y in zip(p, ys)]; ln = len(p); onto(tube('drip%d' % i, p, [0.00062 * (1.25 if k in (0, ln - 1) else 1) for k in range(ln)], W, 12, 4, 3, 1))
    x, z = (476 - cx) * u * MM, (cz - 518) * u * MM; onto(ball('drop', 0.0013, W, (x, y_at(x, z) + 0.0002, z), (0.9, 0.8, 1.15), sub=3))
    thread(float(pts(o)[:, 2].max()) - 0.0008, 0.011)

@thing('chocbell', tex=256, tris=1500, ref='bell', cage=0.0018, view=(0, 8))
def bell():
    K = 0.060 / 935; X = lambda x: (x - 406) * K; Z = lambda y: (965 - y) * K; dark = lambda n: n.ramp(n.noise(0.02, 3), [(0.3, '#33201b'), (0.7, '#43302a')]); SQ = 0.86
    C = mat('dark', make=lambda n: dict(col=dark(n), gloss=0.66, bump=n.bump(n.noise(0.004, 3), 0.0001)))
    pr = [(0, 965), (340, 965), (362, 955), (377, 925), (378, 890), (368, 856), (342, 840), (334, 815), (330, 790), (304, 772), (296, 745), (270, 700), (252, 672), (248, 652), (240, 640), (234, 600), (228, 540), (222, 490), (218, 468), (210, 458), (209, 432), (204, 402), (196, 370), (182, 348), (158, 334), (0, 328)]; hi = curve([(r, z) for r, z in pr], 5); prof = [(max(0, r) * K, Z(z)) for r, z in hi]
    key = svg('bellkey', 1600, 200, '<rect width="1600" height="200" fill="#000"/>' + ''.join(f'<path d="M{x} 170 V30 H{x + 120} V120 H{x + 62} V82" fill="none" stroke="#fff" stroke-width="24"/>' for x in range(40, 1600, 200))); o = lathe('bell', prof, C, 288, 26, squash=(1, SQ), smooth=60)
    lite(o, lathe('bell_l', [(r * K, Z(z)) for r, z in (pr[0], pr[1], pr[3], pr[4], pr[6], pr[8], pr[9], pr[11], pr[13], pr[16], pr[19], pr[21], pr[23], pr[25])], C, 26, None, squash=(1, SQ), smooth=180))
    def up(p, k): a = np.arctan2(p[:, 0], -p[:, 1] / SQ) / TAU + 0.5; return look(key, a, np.clip((p[:, 2] - Z(622)) / (Z(478) - Z(622)), 0, 1)) * 0.0007 * ((p[:, 2] > Z(622)) & (p[:, 2] < Z(478)))
    puff(o, up)
    # the headstock: carved like wood, three beams fanning up out of its neck
    rg = np.random.default_rng(5); g = ''
    for y in range(-6, 215, 13):
        for x in range(0, 460, 92): a = rg.uniform(-9, 9, 5); g += f'<path d="M{x - 6} {y + a[0]:.0f} q24 {a[1]:.0f} 46 {a[2] / 2:.0f} t52 {a[3] / 2:.0f}" stroke="#fff" stroke-width="{5.5 + a[4] / 5:.1f}" fill="none" stroke-linecap="round"/>'
    beam = lambda pts_, n0: f'<path d="{pts_}" fill="#777" stroke="#000" stroke-width="7"/>'
    vein = ''.join(f'<path d="M{208 + i * 9 + a:.0f} 320 C{200 + i * 9:.0f} 220 {213 + i * 9:.0f} 120 {190 + i * 11:.0f} 0" stroke="#fff" stroke-width="4" fill="none"/>' for i, a in zip(range(5), rg.uniform(-3, 3, 5))) + ''.join(f'<path d="M{215 + s * (10 + o * 0.55):.0f} 215 Q{215 + s * (48 + o) + 3 * (-1) ** o:.0f} 110 {215 + s * (97 + o * 1.35):.0f} -10" stroke="#fff" stroke-width="4" fill="none"/>' for s in (-1, 1) for o in (-17, -8, 1, 10, 19))
    h = svg('bellwood', 860, 640, f'<defs><filter id="f"><feGaussianBlur stdDeviation="1.6"/></filter></defs><rect width="860" height="640" fill="#000"/><g transform="scale(2)" filter="url(#f)">{g}{beam("M186 330 L186 -10 L244 -10 L244 330Z", 0)}{beam("M196 236 L86 -10 L150 -10 L214 190Z", 0)}{beam("M234 236 L344 -10 L280 -10 L216 190Z", 0)}{vein}</g>')
    def wood(n): q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], n.img(h)[0]); return dict(col=n.mix(dark(n), '#54403a', n.mul(q.outputs[0], 0.5)), gloss=0.62)
    WD = mat('wood', make=wood); ol = [(-150, 335), (-138, 300), (-140, 272), (-158, 250), (-178, 240), (-206, 236), (-214, 226), (-216, 70), (-206, 62), (-150, 62), (-100, 44), (-50, 33), (0, 30), (50, 33), (100, 44), (150, 62), (206, 62), (216, 70), (214, 226), (206, 236), (178, 240), (158, 250), (140, 272), (138, 300), (150, 335)]; ox = [(X(406 + x), Z(y)) for x, y in ol]
    # (its front and back faces, as fine sheets so the carving's real; the edge round it from a slab)
    s = slab('head', ox[::-1], 0.0150, WD, bevel=0.0011, seg=3, lo=1); lite(s, slab('head_l', [ox[i] for i in (0, 2, 4, 6, 7, 9, 12, 15, 17, 18, 20, 22, 24)][::-1], 0.0150, WD))
    bpy.context.view_layer.update(); b = bmesh.new(); b.from_mesh(s.data); bmesh.ops.triangulate(b, faces=b.faces)
    for _ in range(9):
        E = [e for e in b.edges if e.calc_length() > 0.00042 and all(abs(f.normal.y) > 0.9 for f in e.link_faces)]
        if not E: break
        bmesh.ops.subdivide_edges(b, edges=E, cuts=1); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 3])
    b.to_mesh(s.data); b.free(); X0, X1, Z0, Z1 = min(p[0] for p in ox), max(p[0] for p in ox), min(p[1] for p in ox), max(p[1] for p in ox); shade(s, 40)
    P = pts(s); Kn = normals(s); e = np.abs(Kn[:, 1]) > 0.8; P[:, 1] += np.sign(Kn[:, 1]) * e * (look(h, (P[:, 0] - X0) / (X1 - X0), (P[:, 2] - Z0) / (Z1 - Z0)) - 0.45) * 0.0011; setpts(s, P); remap(s, lambda p, m: ((p[:, 0] - X0) / (X1 - X0), (p[:, 2] - Z0) / (Z1 - Z0)))
    for sg in (-1, 1): cyl('peg%d' % sg, 50 * K, 48 * K, 60 * K, C, (X(406 + sg * 206), 0, Z(145)), (0, 90 * sg, 0), 40, 12)
    # the red icing ribbon: round the neck, two loops, a knot, two tails down the front
    RD = mat('red', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#e23036'), (0.7, '#f0444a')]), gloss=0.3, bump=n.bump(n.noise(0.0012, 3), 0.00014)))
    lathe('band', [(158 * K, Z(338)), (168 * K, Z(332)), (168 * K, Z(288)), (160 * K, Z(282))], RD, 72, 18, squash=(1, 0.80)); yk = -168 * K * 0.80
    R_ = np.array([p[0] for p in prof][::-1]); Zs = np.array([p[1] for p in prof][::-1]); o_ = np.argsort(Zs); Zs, R_ = Zs[o_], R_[o_]; from scipy.ndimage import maximum_filter1d
    Zq = np.linspace(0, Z(330), 400); Rq = gaussian_filter1d(maximum_filter1d(np.interp(Zq, Zs, R_), 25), 6)
    for i, pt in enumerate(([(372, 345), (352, 400), (322, 500), (300, 600), (276, 700), (240, 826)], [(462, 345), (484, 400), (500, 500), (512, 600), (524, 700), (560, 806)])):
        c = np.array(curve(pt, 8))
        def tail(U, V, c=c): q = V * (len(c) - 1); x = np.interp(q, np.arange(len(c)), c[:, 0]); y = np.interp(q, np.arange(len(c)), c[:, 1]); t = U * 2 - 1; w = lerp(V, [0, 0.2, 1], [20, 26, 29]); sg = -1 if c[-1, 0] < 406 else 1; xx = X(x + t * w); zz = Z(y + (t * 14 * -sg + 6) * np.clip((V - 0.9) * 10, 0, 1) - t * sg * -4); r = np.interp(zz, Zq, Rq); d = np.sqrt(np.clip(r * r - xx * xx, 1e-9, 1)) * SQ; lift = lerp(np.abs(t), [0, 0.86, 0.93, 1], [0.0011, 0.0011, 0.0010, -0.0004]) * np.clip((1 - V) * 60, 0.0, 1); return xx, -(d + lift), zz
        two('tail%d' % i, tail, (40, 160), (4, 5), RD, lofn=lambda U, V, f=tail: f(np.array([0, 0.03, 0.5, 0.97, 1.0])[np.round(U * 4).astype(int)], V), way=lambda c: np.array([0, -1.0, 0.2]))
    for sg in (-1, 1):
        # (a puffed loop: fat, open a little below, pinched at the knot)
        def lp(U, V, sg=sg): a = U * TAU; x = 22 + V * 96; hh = lerp(V, [0, 0.15, 0.55, 0.88, 1], [16, 24, 48, 58, 40]); dd = lerp(V, [0, 0.15, 0.55, 0.88, 1], [13, 18, 27, 24, 9]); cz = lerp(V, [0, 0.5, 1], [288, 283, 286]) + (6 if sg < 0 else -2); fold = 1 - 0.30 * np.exp(-((np.mod(a / TAU - 0.02, 1) - 0.5) / 0.05) ** 2) * lerp(V, [0, 0.2, 0.7, 1], [1, 1, 0.4, 0]); return X(406 + sg * x), yk - 0.0012 - np.cos(a + math.pi) * dd * K * -1 * fold, Z(cz - np.sin(a + math.pi) * hh * (1 if sg > 0 else 1.05) - V * 6)
        ctr = np.array([X(406 + sg * 75), yk - 0.0012, Z(285)]); two('loop%d' % sg, lp, (72, 40), (10, 4), RD, True, way=lambda c, m=ctr: (c - m) * (0.2, 2, 1)); ball('loopend%d' % sg, 1, RD, (X(406 + sg * 118), yk - 0.0012, Z(285 - (-6 if sg < 0 else 2) - 6)), (6 * K, 9 * K, 40 * K), sub=3, lo=1)
        dk = mat('dark2', '#8e1218', 0.2); onto(ball('open%d' % sg, 1, dk, (X(406 + sg * 92), yk - 0.0024, Z(318)), (24 * K, 9 * K, 7 * K), (0, sg * -14, 0), 3))
    box('knot', (62 * K, 30 * K, 60 * K), RD, (X(414), yk - 0.0022, Z(286)), r=0.0011, seg=4, lo=1)
    # two holly leaves and their berries
    def lf(n): u, v, _ = n.xyz(n.uv()); a = n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)); m = n.map(a, 0.0, 0.05, 1, 0); q = n.math('FRACT', n.mul(n.math('SUBTRACT', v, n.mul(a, 0.55)), 4.5)); s = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', q, 0.5)), 0, 0.1, 1, 0); w = n.math('MAXIMUM', m, n.mul(s, 0.8)); return dict(col=n.mix(n.ramp(n.noise(0.004, 2), [(0.3, '#3fb535'), (0.7, '#58cf48')]), '#2a8a26', n.mul(w, 0.75)), gloss=0.35, bump=n.bump(n.math('SUBTRACT', 1, w), 0.0004))
    G = mat('holly', make=lf); KN = np.linspace(0, 1, 9); WDT = [0.10, 0.92, 0.62, 1.08, 0.72, 1.0, 0.55, 0.62, 0.04]
    for sg, b0, t0 in ((-1, (424, 332), (330, 404)), (1, (438, 334), (520, 412))):
        b_, t_ = np.array([X(b0[0]), Z(b0[1])]), np.array([X(t0[0]), Z(t0[1])]); d = t_ - b_; ln = np.linalg.norm(d); d /= ln; q = np.array([-d[1], d[0]])
        def leaf(U, V, b_=b_, d=d, q=q, ln=ln): t = U * 2 - 1; w = 42 * K * lerp(V, KN, WDT); x = b_[0] + d[0] * V * ln + q[0] * t * w; z = b_[1] + d[1] * V * ln + q[1] * t * w; return x, yk - 0.0042 + V * 0.0006 + np.abs(t) ** 2 * 0.0011 * np.sin(V * 9 + 1) * 0.6 + np.abs(t) * 0.0007, z
        two('leaf%d' % sg, leaf, (40, 64), (4, 8), G, way=lambda c: np.array([0, -1.0, 0]))
    BR = mat('berry', '#d8242c', 0.45)
    for x, y in ((418, 318), (442, 316), (430, 336)): r = 15 * K; lathe('berry%d' % x, [(math.sin(a) * r, -math.cos(a) * r) for a in np.linspace(0, math.pi, 13)], BR, 24, None); LOW['berry%d' % x] = lathe('berrylo%d' % x, [(math.sin(a) * r, -math.cos(a) * r) for a in np.linspace(0, math.pi, 5)], BR, 8, None, smooth=180); LOW.pop('berrylo%d' % x); place(bpy.data.objects['berry%d' % x], (X(x), yk - 0.0052, Z(y)))
    thread(Z(30) - 0.0006, 0.011)


# ------------------------------------------------------------------ the cracker
@thing('cracker', tex=384, tris=1100, ref='cracker', cage=0.0022, view=(0, 40))
def cracker():
    cr, rg = '#ecd9a0', np.random.default_rng(12); st = ''; circ = 1194
    for i in range(10):
        for j in range(-1, 4):
            x = 110 + i * 220 + rg.uniform(-14, 14); y = j * 398 + (199 if i % 2 else 0) + rg.uniform(-10, 10) * 0; a = [8, -10, 20, -4, 14][i % 5]; r = 116; dx, dy = [(26, 46), (30, -40), (-24, 48)][i % 3]
            st += star5(x + dx, y + dy, r * 1.02, cr, a + 30, 0.44) + star5(x, y, r * 1.2, '#a3161a', a, 0.44) + star5(x, y, r * 1.06, cr, a, 0.44) + star5(x, y, r * 0.80, '#a3161a', a, 0.44) + ''.join(f'<circle cx="{x + math.sin(k) * q:.0f}" cy="{y + math.cos(k) * q:.0f}" r="7.5" fill="{cr}"/>' for q, m in ((0, 1), (24, 6)) for k in (t / m * TAU for t in range(m)))
    art = svg('cracker', 2200, circ, f'<rect width="2200" height="{circ}" fill="#a3161a"/>{st}')
    def card(n):
        c = n.img(art, n.uv(), 'REPEAT')[0]; q = n.new('ShaderNodeSeparateColor'); n.put(q.inputs[0], c); g = n.voronoi(0.0016, 'F1'); s = n.noise(0.0009, 2); return dict(col=n.mix(c, n.scale(c, 1.45), n.mul(n.map(g, 0.2, 0.6), 0.6)), gloss=0.5, metal=n.map(q.outputs[1], 0.3, 0.2), bump=n.bump(n.add(g, n.mul(s, 0.4)), 0.00018))
    C = foil('card', card, 1.3); R = 19.0; X = [0, 40, 44.5, 47.0, 49.3, 51.7, 54.0, 56.5, 61, 110]; RR = [R, R, 17.8, 13.2, 8.8, 8.8, 13.2, 17.8, R, R]; X = [-x for x in X[:0:-1]] + X[1:]; RR = RR[:0:-1] + RR[1:]; kn = np.linspace(0, 1, len(X))
    def tubey(U, V):
        a = U * TAU; x = lerp(V, kn, X); r = lerp(V, kn, RR); hi = U.shape[1] > 60
        if hi:
            r = gaussian_filter1d(r, 1.5, axis=0, mode='nearest'); p = np.clip((17.9 - r) / 8, 0, 1); w = np.stack([np.sin(a), np.cos(a), x * 0.03], -1).reshape(-1, 3); k = np.abs(np.sin(a * 8 + 2.2 * noise(w, 0.8, 4, 2).reshape(a.shape) + np.sign(x) * p)); r = r * (1 + p * 0.34 * (k - 0.62)) + 0.25 * noise(np.stack([x * 0.5, 19 * np.sin(a), 19 * np.cos(a)], -1).reshape(-1, 3), 16, 3, 2).reshape(a.shape) * (np.abs(x) < 109)
        return x * MM, -np.cos(a) * r * MM, (R + np.sin(a) * r) * MM
    o = two('card', tubey, (220, 520), (20, len(X) - 1), C, True, way=lambda c: c * (0, 1, 1) - (0, 0, R * MM))
    me = o.data; q = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['src'].data.foreach_get('uv', q); q = q.reshape(-1, 2); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); me.uv_layers['src'].data.foreach_set('uv', np.stack([(pts(o)[vi, 0] / MM + 110) / 220, q[:, 0] + 0.12], 1).astype('f').ravel())
    # the open ends: white card inside, the crepe drawn in at the bottom of it
    IN = mat('inside', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#d9cdb6'), (0.7, '#ece3d0')]), gloss=0.1), texel=0.5)
    for sg in (-1, 1): place(lathe('in%d' % sg, [(0, 0), (17.9 * MM, 0), (17.9 * MM, 27.8 * MM), (18.9 * MM, 28.0 * MM)], IN, 80, 20, smooth=40), (sg * 82 * MM, 0, R * MM), (0, 90 * sg, 0)); [q.data.flip_normals() for q in (bpy.data.objects['in%d' % sg], LOW['in%d' % sg]) if False]
    GT = mat('goldthread', make=lambda n: dict(col=n.ramp(n.wave(0.0012, 'Y'), [(0.2, '#a87a22'), (0.8, '#f5d782')]), gloss=0.55), metal=True, texel=0.8)
    for sg in (-1, 1):
        for k in (-1, 0, 1): t = torus('tie%d%d' % (sg, k), 9.6 * MM, 0.75 * MM, GT, (sg * (50.5 + k * 1.3) * MM, 0, R * MM), (0, 90 + k * 5, 0), 60, 10, lo=(12, 4)); (onto(t) if k else None)


if __name__ == '__main__': make()
