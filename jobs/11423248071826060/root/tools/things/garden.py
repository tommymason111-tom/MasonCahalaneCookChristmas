# The outside things: the bikes, the wheelie bin, the covered barbecue, the swing seat (its frame, and the bench that sways), the washing lines, the koi pond's
# coping and planting, and the neighbour's garden statues
from base import *
from base import _link


# ------------------------------------------------------------------ helpers of its own
def ao(n, dist, samples=6):
    """how open it is there, 0 (down in a crease) .. 1"""
    k = n.new('ShaderNodeAmbientOcclusion', samples=samples); k.inputs['Distance'].default_value = dist; return k.outputs['AO']
def up(n): return n.xyz(n.new('ShaderNodeNewGeometry').outputs['Normal'])[2]
def loft(name, secs, m, corner=6, lo=0, los=None, smooth=35, caps=(1, 1)):
    """rounded oblongs one above another, skinned: secs = [(z, half across, half deep, corner radius[, middle x, middle y]) ...] from the bottom up. lo: steps round each corner on the light one; los: which of them it keeps"""
    def make(cn, S, nm):
        V, F, U = [], [], []; n = 4 * (cn + 1)
        for j, q in enumerate(S):
            z, hx, hy, r = q[:4]; cx, cy = q[4:6] if len(q) > 4 else (0, 0); r = min(r, hx, hy)
            for sx, sy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
                for k in range(cn + 1):
                    if cn == 0: V.append((cx + sx * hx, cy + sy * hy, z)); continue
                    a = math.radians(a0 + 90 * k / cn); V.append((cx + sx * (hx - r) + math.cos(a) * r, cy + sy * (hy - r) + math.sin(a) * r, z))
        for j in range(len(S) - 1):
            for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append((a, b, b + n, a + n)); U += [(i / n, j / (len(S) - 1)), ((i + 1) / n, j / (len(S) - 1)), ((i + 1) / n, (j + 1) / (len(S) - 1)), (i / n, (j + 1) / (len(S) - 1))]
        if caps[0]: F.append(tuple(range(n))[::-1]); U += [(0, 0)] * n
        if caps[1]: F.append(tuple(range((len(S) - 1) * n, len(S) * n))); U += [(0, 0)] * n
        return mesh(nm, V, F, m, smooth, U)
    o = make(corner, secs, name); LOW[o.name] = make(lo, [secs[i] for i in los] if los else secs, name + '_lo'); return o
def rod(name, a, b, r, m, r1=None, lo=6, side=16, flat=None): return tube(name, [a, b], [r, r if r1 is None else r1], m, side, lo, 1, 1, flat=flat)
def light(o, q):
    """q's o's light version"""
    LOW.pop(q.name, None); LOW[o.name] = q; return o
def flag(name, poly, z0, z1, m, bevel=0.006, seg=3):
    """a flat stone: poly = its corners (x, y), going anticlockwise from above"""
    def make(sg, nm):
        me = bpy.data.meshes.new(nm); b = bmesh.new(); A = [b.verts.new((x, y, z0)) for x, y in poly]; B = [b.verts.new((x, y, z1)) for x, y in poly]; n = len(poly); b.faces.new(A[::-1]); b.faces.new(B)
        for i in range(n): b.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
        if sg: bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=sg, profile=0.5, affect='EDGES', clamp_overlap=True)
        b.to_mesh(me); b.free(); return _link(me, nm, m, 40)
    return light(make(seg, name), make(0, name + '_lo'))
def everything(): lows = {q.name for q in LOW.values() if not isinstance(q, str)}; return [o for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in lows]
def paint(name, col, gloss=0.6, dirt='#3a3630', wear=0.35):
    """painted metal, been outside: a bit of dirt in its corners"""
    def make(n): z = n.noise(0.03, 4); a = n.map(ao(n, 0.02), 0.35, 0.95, 1, 0); return dict(col=n.mix(n.mix(col, dirt, n.mul(n.map(z, 0.5, 0.75), 0.18)), dirt, n.mul(a, wear)), gloss=n.map(z, 0.35, 0.75, gloss, gloss * 0.7), bump=n.bump(n.noise(0.004, 2), 0.0001))
    return mat(name, make=make)
def steel(name, col='#b9bdc2', gloss=0.6): return mat(name, make=lambda n: dict(col=n.mix(col, '#6d6a64', n.map(n.noise(0.02, 4), 0.5, 0.8, 0, 0.35)), gloss=n.map(n.noise(0.01, 3), 0.3, 0.7, gloss, gloss * 0.65), metal=True))
def skin(name, fn, lo, hi, m, res=90, k=None, tris=None, near=0.0):
    """sdf(), but only worked out close to the surface, a bit at a time (5 times quicker, and it doesn't want a gigabyte). near: a bit further out, for shapes with a sudden edge in them"""
    lo, hi = np.asarray(lo, 'f8'), np.asarray(hi, 'f8'); c = (hi - lo).max() / res * 3; nn = np.ceil((hi - lo) / c).astype(int) + 2
    def run(P):
        out = []
        for i in range(0, len(P), 120000): q = fn(P[i:i + 120000]); out.append(np.stack(q if isinstance(q, (list, tuple)) else [q]))
        return np.concatenate(out, 1)
    def quick(P):
        if len(P) < 200000: D = run(P)
        else:
            i = np.floor((P - lo) / c + 1e-6).astype(np.int64); f = (i[:, 0] * nn[1] + i[:, 1]) * nn[2] + i[:, 2]; G = np.stack(np.meshgrid(*[np.arange(q) for q in nn], indexing='ij'), -1).reshape(-1, 3); K = run(lo + (G + 0.5) * c); d = np.abs(K.min(0)) < c * 1.15 + near
            D = K[:, f]; w = np.nonzero(d[f])[0]; D[:, w] = run(P[w])
        return list(D) if len(D) > 1 else D[0]
    return sdf(name, quick, lo, hi, m, res, k, tris)
def bent(P, r, k=4, closed=False):
    """straight runs through the points P with each corner turned on a radius r (for tube(..., n=1, lon=1))"""
    P = [Vector(p) for p in P]; out = []; n = len(P)
    for i, p in enumerate(P):
        if not closed and i in (0, n - 1): out.append(tuple(p)); continue
        a, b = (P[i - 1] - p).normalized(), (P[(i + 1) % n] - p).normalized(); h = a.angle(b) / 2; d = r / math.tan(h); c = p + (a + b).normalized() * (r / math.sin(h)); s, e = p + a * d - c, p + b * d - c; w = s.angle(e)
        for j in range(k + 1): t = j / k; out.append(tuple(c + (s * math.sin((1 - t) * w) + e * math.sin(t * w)) / math.sin(w)))
    return out
L3 = lambda a, b, t: tuple(p + (q - p) * t for p, q in zip(a, b))


# ------------------------------------------------------------------ the bikes
def bicycle(col, trim, size=1.0, saddle='#17171a'):
    fr = mat('frame', make=lambda n: dict(col=n.mix(col, '#2a2320', n.add(n.mul(n.map(ao(n, 0.02), 0.3, 0.9, 1, 0), 0.4), n.map(n.noise(0.02, 4), 0.62, 0.8, 0, 0.25))), gloss=0.72, bump=n.bump(n.noise(0.003, 2), 0.00006)))
    tr = mat('trim', trim, 0.65); ch = steel('chrome', '#c9cdd2', 0.8); al = steel('alloy', '#aeb3b8', 0.5); bk = mat('black', '#1a1a1c', 0.3); RW, tr0 = 0.305, 0.0215
    def rubber(n):
        u, v, _ = n.xyz(n.uv()); e = n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)); tread = n.map(e, 0.325, 0.345); bars = n.mul(n.map(n.math('SINE', n.add(n.mul(u, TAU * 104), n.mul(e, 40))), -0.25, 0.1), n.map(n.math('SINE', n.mul(v, TAU * 9)), -0.75, -0.45)); line = n.mul(n.map(e, 0.185, 0.19), n.map(e, 0.2, 0.205, 1, 0))
        d = n.noise(0.02, 4); c = n.mix('#1b1b1c', '#5d574c', n.mul(tread, n.map(d, 0.35, 0.75, 0.1, 0.55))); c = n.mix(c, '#0d0d0e', n.mul(tread, n.math('SUBTRACT', 1.0, bars))); c = n.mix(c, '#b9b7ae', n.mul(line, 0.8)); return dict(col=c, gloss=0.14, bump=n.bump(n.mul(tread, bars), 0.0022))
    rb = mat('tyre', make=rubber); wire = mat('wire', '#b4b8bc', 0.55, True, texel=0.14)
    def wheel(nm, cx):
        c = (cx, 0, RW); torus(nm + 't', RW - tr0, tr0, rb, c, (90, 0, 0), 160, 20, (27, 5)); R0 = RW - 2 * tr0
        o = light(lathe(nm + 'r', [(R0 + 0.006, -0.0125), (R0 - 0.010, -0.0118), (R0 - 0.0155, -0.006), (R0 - 0.0155, 0.006), (R0 - 0.010, 0.0118), (R0 + 0.006, 0.0125)][::-1], al, 128, None), lathe(nm + 'r_lo', [(R0 + 0.006, 0.0122), (R0 - 0.0145, 0.0112), (R0 - 0.0145, -0.0112), (R0 + 0.006, -0.0122)], al, 25, None)); place(o, c, (90, 0, 0))
        V, F = [], []
        for i in range(28):
            s = 1 if i % 2 else -1; a = i / 28 * TAU; b = a + (0.62 if i % 4 < 2 else -0.62); p, q = Vector((math.cos(b) * 0.021, s * 0.027, math.sin(b) * 0.021)), Vector((math.cos(a) * (R0 - 0.014), s * 0.003, math.sin(a) * (R0 - 0.014))); d = (q - p).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); w = d.cross(u); at = len(V)
            for e in (p, q): V += [e + (u * math.cos(t) + w * math.sin(t)) * 0.0013 for t in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3)]
            F += [(at + j, at + (j + 1) % 3, at + 3 + (j + 1) % 3, at + 3 + j) for j in range(3)]
        same(place(mesh(nm + 's', V, F, wire, 180), c))
        o = light(lathe(nm + 'h', [(0, -0.052), (0.0065, -0.052), (0.0065, -0.034), (0.023, -0.031), (0.023, -0.027), (0.011, -0.022), (0.011, 0.022), (0.023, 0.027), (0.023, 0.031), (0.0065, 0.034), (0.0065, 0.052), (0, 0.052)], al, 40, None), lathe(nm + 'h_lo', [(0.0075, -0.051), (0.0228, -0.029), (0.011, -0.020), (0.011, 0.020), (0.0228, 0.029), (0.0075, 0.051)], al, 7, None)); place(o, c, (90, 0, 0))
        for a in (0.55, 0.55 + math.pi): same(box(nm + 'rf%.1f' % a, (0.055, 0.010, 0.020), mat('amber', make=lambda n: dict(col=n.mix('#e8901a', '#ffb84a', n.voronoi(0.004)), gloss=0.7)), (cx + math.cos(a) * 0.17, -0.006, RW + math.sin(a) * 0.17), (0, 90 - math.degrees(a), 0)))
        rod(nm + 'v', (cx + 0.03, 0, RW + R0 - 0.014), (cx + 0.026, 0, RW + R0 - 0.045), 0.0025, bk, lo=3)
    A, B = (-0.435, 0, RW), (0.435, 0, RW); wheel('back', A[0]); wheel('front', B[0])
    # the frame: seat tube, top tube, down tube, head tube, the stays, the fork
    BB, ST, HT0, HT1 = (-0.075, 0, 0.270), (-0.198, 0, 0.672), (0.280, 0, 0.632), (0.2408, 0, 0.746); D = (-0.3256, 0, 0.9455)
    rod('seat tube', BB, ST, 0.0152, fr, lo=8); rod('top tube', L3(BB, ST, 0.955), L3(HT0, HT1, 0.76), 0.0140, fr, lo=8); rod('down tube', BB, L3(HT0, HT1, 0.22), 0.0172, fr, lo=8); rod('head tube', HT0, HT1, 0.0190, fr, lo=10)
    for nm, p, q, r in (('l1', L3(BB, ST, 0.955), L3(HT0, HT1, 0.76), 0.0158), ('l2', BB, L3(HT0, HT1, 0.22), 0.019)):      # (the lugs its tubes are brazed into)
        for a, b in ((0.0, 0.085), (0.91, 1.0)): onto(tube(nm + str(a), [L3(p, q, a), L3(p, q, (a + b) / 2), L3(p, q, b)], [r, r, r * 0.985], fr, 20))
    onto(tube('band', [L3(BB, L3(HT0, HT1, 0.22), t) for t in (0.40, 0.68)], 0.01745, tr, 24)); onto(tube('band2', [L3(BB, L3(HT0, HT1, 0.22), t) for t in (0.70, 0.72)], 0.01745, tr, 24)); onto(tube('band3', [L3(BB, ST, t) for t in (0.62, 0.72)], 0.0154, tr, 24)); onto(ball('badge', 0.011, ch, (0.2795, 0, 0.690), (0.35, 1, 1.3)))
    cyl('bb', 0.021, 0.021, 0.074, fr, (BB[0], 0.037, BB[2]), (90, 0, 0), 32, 9)
    for s in (-1, 1):
        tube('cs%d' % s, [(BB[0] - 0.012, s * 0.026, BB[2]), (-0.25, s * 0.040, 0.287), (A[0] + 0.01, s * 0.056, RW)], [0.0105, 0.0095, 0.0070], fr, 12, 5, 6, 1); tube('ss%d' % s, [(-0.192, s * 0.013, 0.653), (-0.262, s * 0.034, 0.545), (A[0] + 0.006, s * 0.056, RW + 0.012)], [0.0085, 0.0080, 0.0065], fr, 12, 5, 6, 1); same(box('do%d' % s, (0.040, 0.005, 0.030), al, (A[0], s * 0.056, RW + 0.002), (0, 20, 0)))
        tube('fb%d' % s, [(0.2847, s * 0.034, 0.622), (0.330, s * 0.041, 0.490), (0.383, s * 0.046, 0.360), (B[0], s * 0.048, RW)], [0.0125, 0.0115, 0.0085, 0.0065], fr, 14, 6, 6, 1); cyl('nut%d' % s, 0.009, 0.008, 0.009, ch, (B[0], s * 0.052, RW), (-90 * s, 0, 0), 6, 5); cyl('nutb%d' % s, 0.009, 0.008, 0.009, ch, (A[0], s * 0.058, RW), (-90 * s, 0, 0), 6, 5)
    box('crown', (0.034, 0.086, 0.026), fr, (0.2845, 0, 0.624), (0, -19, 0), 0.008, lo=0); at = lambda t: tuple(p + q * t for p, q in zip((0.397, 0, 0.292), D))
    for t, r in ((0.357, 0.0225), (0.483, 0.0225)): tube('cup%.2f' % t, [at(t - 0.006), at(t + 0.006)], r, ch, 32, 8, 1, 1)
    # the bars: stem, a gentle rise, grips, levers, bell, gear shifter, cables
    tube('quill', [at(0.485), at(0.57)], 0.0112, ch, 20, 7, 1, 1); H = (0.282, 0, 0.843); tube('stem', [at(0.556), H], [0.0155, 0.0160], ch, 20, 7, 4, 1); cyl('clamp', 0.0195, 0.0195, 0.044, ch, (H[0], 0.022, H[2]), (90, 0, 0), 32, 8)
    half = [(H[0], 0.0, H[2]), (H[0], 0.045, H[2]), (0.278, 0.090, 0.868), (0.268, 0.130, 0.886), (0.238, 0.185, 0.892), (0.206, 0.235, 0.894)]; tube('bar', [(x, -y, z) for x, y, z in half[:0:-1]] + half, 0.0112, ch, 20, 5, 6, 1)
    grip = mat('grip', make=lambda n: (lambda u: dict(col='#161618', gloss=0.22, bump=n.bump(n.math('SINE', n.mul(u, TAU * 18)), 0.0016)))(n.xyz(n.uv())[0]))
    cable = mat('cable', '#141416', 0.45, texel=0.4)
    for s in (-1, 1):
        g0, g1 = (0.252, s * 0.160, 0.8905), (0.205, s * 0.2365, 0.8942); tube('grip%d' % s, [g0, L3(g0, g1, 0.5), g1], [0.0158, 0.0162, 0.0172], grip, 24, 8, 8, 1)
        same(box('lv%d' % s, (0.020, 0.026, 0.026), bk, (0.274, s * 0.127, 0.882), (0, 0, s * 25))); tube('lever%d' % s, [(0.286, s * 0.122, 0.878), (0.298, s * 0.150, 0.868), (0.276, s * 0.205, 0.862), (0.262, s * 0.226, 0.862)], [0.0058, 0.0065, 0.0055, 0.0068], ch, 12, 4, 6, 1, flat=0.7)
    for i, P in enumerate(([(0.288, -0.115, 0.876), (0.348, -0.055, 0.850), (0.322, -0.012, 0.740), (0.309, 0.0, 0.655)], [(0.288, 0.115, 0.876), (0.352, 0.05, 0.842), (0.292, 0.020, 0.735), (0.200, 0.016, 0.722), (-0.10, 0.0155, 0.676), (-0.222, 0.012, 0.636)], [(0.262, -0.140, 0.872), (0.318, -0.075, 0.810), (0.262, -0.024, 0.690), (0.18, -0.0195, 0.560), (-0.02, -0.0195, 0.342), (-0.080, -0.022, 0.268)])): tube('cable%d' % i, P, 0.0024, cable, 8, 3, 6, 1)
    place(lathe('bell', [(0, 0), (0.0235, 0), (0.0245, 0.0025), (0.0225, 0.010), (0.015, 0.0165), (0.006, 0.019), (0.004, 0.0215), (0, 0.022)], ch, 48, 6), (0.279, 0.072, 0.876), (-12, 8, 0)); onto(ball('bellnut', 0.0035, ch, (0.284, 0.077, 0.898))); rod('bellarm', (0.262, 0.084, 0.874), (0.247, 0.096, 0.882), 0.003, ch, lo=4)
    # the saddle on its post
    tube('post', [L3(BB, ST, 0.98), (-0.2335, 0, 0.787)], 0.0122, ch, 20, 7, 1, 1); tube('collar', [L3(BB, ST, 0.965), L3(BB, ST, 1.0)], 0.0185, al, 24, 8, 1, 1)
    sd = mat('saddle', make=lambda n: dict(col=n.mix(saddle, '#3a3836', n.map(n.noise(0.03, 4), 0.5, 0.75, 0, 0.5)), gloss=0.42, bump=n.bump(n.voronoi(0.0028), 0.0003)))
    def seat(P):
        A2 = np.c_[P[:, 0], np.abs(P[:, 1]), P[:, 2]]; back = S.egg(A2, (-0.325, 0.034, 0.814), (0.062, 0.046, 0.030)); mid = S.egg(P, (-0.300, 0, 0.812), (0.085, 0.058, 0.032)); nose = S.rod(P, (-0.27, 0, 0.814), (-0.128, 0, 0.812), 0.030, 0.0165); o = S.join(0.03, back, mid, nose); o = S.cut(0.012, o, S.egg(P, (-0.31, 0, 0.858), (0.13, 0.008, 0.026))); return S.cut(0.006, o, P[:, 2] - 0.797)
    skin('saddle', seat, (-0.40, -0.09, 0.77), (-0.10, 0.09, 0.86), sd, 120, tris=168); tube('rail', [(-0.33, 0.016, 0.797), (-0.27, 0.021, 0.784), (-0.19, 0.016, 0.788), (-0.145, 0.0, 0.803), (-0.19, -0.016, 0.788), (-0.27, -0.021, 0.784), (-0.33, -0.016, 0.797)], 0.0034, ch, 10, 3, 5, 1); same(box('sclamp', (0.034, 0.050, 0.018), al, (-0.2355, 0, 0.787), (0, -8, 0)))
    same(box('rear light', (0.014, 0.040, 0.026), mat('redlens', make=lambda n: dict(col=n.mix('#a80f14', '#e0282c', n.voronoi(0.005)), gloss=0.75)), (-0.2505, 0, 0.735), (0, -17, 0))); same(box('front light', (0.012, 0.034, 0.022), mat('whitelens', make=lambda n: dict(col=n.mix('#d6d8da', '#ffffff', n.voronoi(0.005)), gloss=0.8)), (0.309, 0, 0.812), (0, -10, 0)))
    # cranks, chain ring, pedals, chain, the cogs and the gears (all on its right, facing us)
    cy = -0.046; holes = [[(math.cos(a0 + i / 5 * TAU) * r, math.sin(a0 + i / 5 * TAU) * r) for a0, r in ((-0.40, 0.058), (-0.2, 0.0605), (0, 0.061), (0.2, 0.0605), (0.40, 0.058), (0.34, 0.036), (0, 0.033), (-0.34, 0.036))] for i in range(5)]; teeth = [(math.cos(i / 160 * TAU) * (0.0745 + 0.0022 * math.sin(i / 160 * TAU * 40)), math.sin(i / 160 * TAU) * (0.0745 + 0.0022 * math.sin(i / 160 * TAU * 40))) for i in range(160)]
    light(slab('ring', teeth, 0.004, al, (BB[0], cy, BB[2]), holes=holes), slab('ring_lo', [(math.cos(i / 16 * TAU) * 0.0755, math.sin(i / 16 * TAU) * 0.0755) for i in range(16)], 0.004, al, (BB[0], cy, BB[2]), holes=[[h[k] for k in (0, 4, 5, 7)] for h in holes]))
    for s, a in ((-1, -28), (1, 152)):
        a = math.radians(a); y = s * 0.062; e = (BB[0] + math.cos(a) * 0.152, y, BB[2] + math.sin(a) * 0.152); tube('crank%d' % s, [(BB[0], s * 0.054, BB[2]), L3((BB[0], y, BB[2]), e, 0.5), e], [0.0150, 0.0108, 0.0115], ch, 14, 6, 6, 1, flat=0.6); box('pedal%d' % s, (0.082, 0.078, 0.022), bk, (e[0], e[1] + s * 0.050, e[2]), (0, 12, 0), 0.004, lo=0); rod('spin%d' % s, e, (e[0], e[1] + s * 0.02, e[2]), 0.006, ch, lo=5); cyl('dust%d' % s, 0.010, 0.009, 0.006, ch, (BB[0], s * 0.060, BB[2]), (-90 * s, 0, 0), 24, 6)
        for q in (-1, 1): onto(box('pr%d%d' % (s, q), (0.003, 0.05, 0.010), mat('amber2', '#e8961e', 0.7), (e[0] + q * 0.0405 * math.cos(math.radians(12)), e[1] + s * 0.050, e[2] - q * 0.0405 * math.sin(math.radians(12))), (0, 12, 0)))
    link = mat('chain', make=lambda n: (lambda u: dict(col=n.mix('#4a4640', '#8d8a84', n.map(n.math('SINE', n.mul(u, TAU * 52)), -0.2, 0.3)), gloss=0.5, metal=True, bump=n.bump(n.math('SINE', n.mul(u, TAU * 104)), 0.0012)))(n.xyz(n.uv())[0]), texel=1.4)
    arc = lambda c, r, d0, d1, n: [(c[0] + math.cos(math.radians(d0 + (d1 - d0) * i / n)) * r, cy, c[2] + math.sin(math.radians(d0 + (d1 - d0) * i / n)) * r) for i in range(n + 1)]
    tube('chain', arc(BB, 0.0775, -75, 97, 7) + arc(A, 0.034, 97, 250, 5) + arc((-0.418, 0, 0.243), 0.013, 60, -40, 2) + arc((-0.398, 0, 0.196), 0.014, 170, 285, 2), 0.0048, link, 8, 3, 3, 1, closed=True, flat=0.75)
    o = light(lathe('cogs', [(0, -0.002), (0.0315, -0.002), (0.0315, 0.0005), (0.029, 0.001), (0.029, 0.003), (0.0265, 0.0035), (0.0265, 0.0065), (0.0235, 0.007), (0.0235, 0.010), (0.0205, 0.0105), (0.0205, 0.0135), (0.0175, 0.014), (0.0175, 0.017), (0, 0.017)], ch, 64, None), lathe('cogs_lo', [(0.012, -0.002), (0.0315, -0.002), (0.0315, 0.001), (0.0185, 0.017), (0, 0.017)], ch, 11, None)); place(o, (A[0], -0.035, RW), (90, 0, 0))
    box('mech', (0.030, 0.026, 0.040), bk, (A[0] + 0.008, -0.060, 0.262), (0, 25, 0), 0.006, lo=0); same(slab('cage', [(-0.427, 0.254), (-0.411, 0.254), (-0.386, 0.190), (-0.398, 0.182), (-0.411, 0.190)], 0.003, bk, (0, -0.0545, 0)))
    for i, (x, z) in enumerate(((-0.418, 0.243), (-0.398, 0.196))): cyl('jock%d' % i, 0.0125, 0.0125, 0.006, bk, (x, cy + 0.003, z), (90, 0, 0), 32, 6)
    same(box('fmech', (0.052, 0.004, 0.020), al, (BB[0] + 0.012, cy - 0.006, BB[2] + 0.083), (0, -10, 0)))
    # the brakes on their rims, and its stand
    for nm, c, d in (('fbk', (0.4085, 0.5585), 1), ('bbk', (-0.306, 0.5215), -1)):
        for s in (-1, 1): tube(nm + str(s), [(c[0], s * 0.030, c[1] - 0.030), (c[0] + d * 0.010, s * 0.033, c[1] + 0.012), (c[0] - 0.008 * d, s * 0.022, c[1] + 0.055)], [0.0065, 0.0070, 0.0045], bk, 10, 4, 5, 1); same(box(nm + 'p' + str(s), (0.046, 0.010, 0.010), bk, (c[0], s * 0.0185, c[1] - 0.005), (0, 52 * d, 0)))
        rod(nm + 'w', (c[0] - 0.008 * d, -0.022, c[1] + 0.055), (c[0] - 0.008 * d, 0.022, c[1] + 0.055), 0.002, al, lo=3)
    tube('stand', [(-0.115, 0.034, 0.262), (-0.200, 0.062, 0.215), (-0.345, 0.090, 0.150)], [0.0075, 0.0065, 0.0055], al, 10, 5, 5, 1)
    if size != 1.0:
        for o in everything(): place(o, scale=size)
@thing('bike', set='sandybay', tex=512, tris=3500, cage=0.004, view=(18, 10))
def bike(): bicycle('#c4122c', '#f2efe8')
@thing('bike-black', set='tewkes', tex=512, tris=3500, cage=0.004, view=(18, 10))
def bike_black(): bicycle('#242427', '#8d9196', 1.16)


# ------------------------------------------------------------------ the wheelie bin (No. 7's)
@thing('wheelie-bin', set='sandybay', tex=384, tris=1500, cage=0.008, view=(28, 14))
def wheelie_bin():
    HY = lambda z: 0.222 + (z - 0.075) / 0.825 * 0.036
    def plastic(n):
        x, y, z = n.xyz(); g = n.noise(0.0012, 2); big = n.noise(0.12, 4); scr = n.noise(0.012, 3, 0.6, at=n.scale(n.obj(), (1, 1, 0.12))); ax, ay = n.math('ABSOLUTE', x), n.math('ABSOLUTE', y); low = n.map(z, 0.05, 0.35, 1, 0)
        c = n.ramp(n.add(n.mul(big, 0.7), n.mul(g, 0.3)), [(0.3, '#26282a'), (0.55, '#303336'), (0.8, '#3c3f42')]); c = n.mix(c, '#6f6a5e', n.mul(low, n.map(n.noise(0.04, 5), 0.42, 0.75, 0.02, 0.6))); c = n.mix(c, '#5a5d60', n.map(scr, 0.62, 0.72, 0, 0.4)); c = n.mix(c, '#141516', n.mul(n.map(ao(n, 0.03), 0.3, 0.9, 1, 0), 0.6))
        # moulded: two upright ribs and a panel on each side, three lines across low down
        band = lambda v, at, w: n.map(n.math('ABSOLUTE', n.math('SUBTRACT', v, at)), w, w + 0.004, 1, 0); face = n.mul(n.map(z, 0.12, 0.13), n.map(z, 0.835, 0.845, 1, 0)); ribs = n.mul(n.math('MAXIMUM', n.mul(band(ax, 0.128, 0.007), n.map(ay, 0.19, 0.20)), n.mul(band(ay, 0.135, 0.007), n.map(ax, 0.16, 0.17))), face); rings = n.math('MAXIMUM', n.math('MAXIMUM', band(z, 0.19, 0.005), band(z, 0.225, 0.005)), band(z, 0.86, 0.006)); return dict(col=c, gloss=n.map(big, 0.3, 0.7, 0.42, 0.28), bump=n.bump(n.math('MAXIMUM', ribs, rings), 0.007, n.bump(n.add(g, n.mul(scr, 0.4)), 0.0003)))
    P = mat('plastic', make=plastic); rub = mat('rubber', make=lambda n: dict(col=n.mix('#161617', '#5a5348', n.map(n.noise(0.02, 4), 0.45, 0.8, 0, 0.6)), gloss=0.15, bump=n.bump(n.noise(0.004, 3), 0.0006))); ax = steel('axle', '#8a8d90', 0.5)
    loft('tub', [(0.050, 0.165, 0.200, 0.035), (0.062, 0.182, 0.217, 0.040), (0.085, 0.1865, 0.2225, 0.042), (0.900, 0.226, 0.258, 0.045), (0.925, 0.228, 0.260, 0.045)], P, 10, 2, los=[0, 2, 4])
    loft('rim', [(0.918, 0.228, 0.260, 0.045), (0.924, 0.243, 0.275, 0.050), (0.955, 0.2445, 0.2765, 0.050), (0.960, 0.238, 0.270, 0.048), (0.984, 0.238, 0.270, 0.048)], P, 10, 2, los=[0, 1, 2, 4])
    # the comb the lorry lifts it by
    box('comb', (0.350, 0.030, 0.040), P, (0, -0.286, 0.930), r=0.006)
    for i in range(12): onto(box('tooth%d' % i, (0.008, 0.004, 0.034), P, (-0.154 + i * 0.028, -0.302, 0.930), r=0.0015))
    # the lid: domed, a raised edge, ribs across it, lips to lift it by, its hinge at the back
    loft('lid', [(0.978, 0.240, 0.276, 0.050, 0, -0.004), (0.980, 0.250, 0.290, 0.055, 0, -0.006), (1.002, 0.2505, 0.2915, 0.055, 0, -0.006), (1.014, 0.246, 0.287, 0.054, 0, -0.006), (1.022, 0.232, 0.272, 0.050, 0, -0.006), (1.050, 0.205, 0.245, 0.045, 0, -0.004), (1.063, 0.165, 0.200, 0.040), (1.069, 0.110, 0.140, 0.035)], P, 10, 2, los=[0, 1, 3, 4, 6, 7])
    for i in (-1, 0, 1): onto(tube('lrib%d' % i, [(i * 0.075, -0.225, 1.040), (i * 0.075, -0.13, 1.068), (i * 0.075, 0, 1.0715), (i * 0.075, 0.13, 1.068), (i * 0.075, 0.225, 1.040)], 0.0052, P, 12))
    onto(text('ashes', 'NO HOT ASHES', 0.030, 0.0012, P, (0, -0.2875, 1.004), (76, 0, 0), bevel=0.0004))
    for s in (-1, 1): box('lip%d' % s, (0.070, 0.030, 0.016), P, (s * 0.150, -0.302, 0.990), r=0.005)
    for x in (-0.165, -0.055, 0.055, 0.165): cyl('knuckle%.2f' % x, 0.0145, 0.0145, 0.050, P, (x - 0.025, 0.292, 0.986), (0, 90, 0), 32, 8, 0.002)
    rod('pin', (-0.20, 0.292, 0.986), (0.20, 0.292, 0.986), 0.006, ax, lo=4); tube('handle', [(-0.205, 0.262, 0.945), (-0.205, 0.318, 0.958), (-0.185, 0.340, 0.965), (0.185, 0.340, 0.965), (0.205, 0.318, 0.958), (0.205, 0.262, 0.945)], [0.012, 0.0125, 0.0135, 0.0135, 0.0125, 0.012], P, 16, 6, 6, 1)
    for x in (-0.09, 0.09): same(box('strut%.2f' % x, (0.016, 0.075, 0.020), P, (x, 0.298, 0.955), (8, 0, 0)))
    # wheels, axle and the foot it stands on in front
    for s in (-1, 1):
        place(lathe('wheel%d' % s, [(0, -0.018), (0.016, -0.022), (0.018, -0.018), (0.026, -0.014), (0.062, -0.013), (0.068, -0.021), (0.082, -0.0235), (0.095, -0.021), (0.100, -0.012), (0.100, 0.012), (0.095, 0.021), (0.082, 0.0235), (0.066, 0.021), (0, 0.018)], rub, 72, 16), (s * 0.2225, 0.262, 0.100), (0, -90 * s, 0))
        for i in range(6): a = i / 6 * TAU; onto(box('wsp%d%d' % (s, i), (0.006, 0.010, 0.040), rub, (s * 0.2385, 0.262 + math.sin(a) * 0.044, 0.100 + math.cos(a) * 0.044), (-math.degrees(a), 0, 0), 0.002))
    rod('axle', (-0.236, 0.262, 0.100), (0.236, 0.262, 0.100), 0.0095, ax, lo=6); loft('foot', [(0.0, 0.150, 0.028, 0.012, 0, -0.165), (0.056, 0.160, 0.034, 0.014, 0, -0.165)], P, 6, 1); loft('heel', [(0.060, 0.165, 0.030, 0.01, 0, 0.215), (0.150, 0.172, 0.036, 0.01, 0, 0.222)], P, 4, 0)
    # its number
    plate = svg('bin7', 360, 240, '''<rect width="360" height="240" rx="18" fill="#f5f5f2"/><rect x="9" y="9" width="342" height="222" rx="12" fill="none" stroke="#2a2c2e" stroke-width="7"/><text x="180" y="196" text-anchor="middle" font-family="Inter" font-weight="800" font-size="212" fill="#1d1f21">7</text>''')
    pm = mat('plate', make=lambda n: dict(col=n.mix(n.img(plate)[0], '#8d8777', n.map(n.noise(0.02, 4), 0.5, 0.8, 0, 0.35)), gloss=0.5), texel=2.4); same(slab('plate', [(-0.066, -0.044), (0.066, -0.044), (0.066, 0.044), (-0.066, 0.044)], 0.003, pm, (0, -HY(0.80) - 0.0012, 0.80), (math.degrees(math.atan2(0.036, 0.825)), 0, 0)))


# ------------------------------------------------------------------ the barbecue under its cover
@thing('bbq', set='tewkes', tex=512, tris=2300, cage=0.022, view=(24, 12))
def bbq():
    rng = np.random.default_rng(11); HX0, HY0, RR, ZT, ZH = 0.470, 0.322, 0.060, 1.02, 0.115
    seg = [HX0 - RR, RR * math.pi / 2, 2 * (HY0 - RR), RR * math.pi / 2, 2 * (HX0 - RR), RR * math.pi / 2, 2 * (HY0 - RR), RR * math.pi / 2, HX0 - RR]; tot = sum(seg); cut = np.cumsum([0] + seg) / tot
    def ring(u, hx, hy, r):
        """round a rounded oblong, u 0..1 from the middle of the back (the front's middle is 0.5): x, y and which way's out"""
        u = np.clip(u, 0, 1 - 1e-9); i = np.clip(np.searchsorted(cut, u, 'right') - 1, 0, 8); t = (u - cut[i]) / (cut[i + 1] - cut[i]); a, b = hx - r, hy - r; Z = np.zeros_like(t); q = lambda d0: np.radians(d0 + 90 * t)
        X = [-t * a, -a + r * np.cos(q(90)), -hx + Z, -a + r * np.cos(q(180)), -a + 2 * a * t, a + r * np.cos(q(270)), hx + Z, a + r * np.cos(q(0)), a * (1 - t)]; Y = [hy + Z, b + r * np.sin(q(90)), b - 2 * b * t, -b + r * np.sin(q(180)), -hy + Z, -b + r * np.sin(q(270)), -b + 2 * b * t, b + r * np.sin(q(0)), hy + Z]
        NX = [Z, np.cos(q(90)), Z - 1, np.cos(q(180)), Z, np.cos(q(270)), Z + 1, np.cos(q(0)), Z]; NY = [Z + 1, np.sin(q(90)), Z, np.sin(q(180)), Z - 1, np.sin(q(270)), Z, np.sin(q(0)), Z + 1]; return [np.choose(i, k) for k in (X, Y, NX, NY)]
    # its folds: long soft ones off the corners of what's under it, shorter ones between
    corners = [(cut[k] + cut[k + 1]) / 2 for k in (1, 3, 5, 7)]; FO = []
    for c in corners:
        for k in range(6): FO.append((c + rng.normal(0, 0.012), rng.uniform(-0.34, 0.34), rng.uniform(0.016, 0.034), rng.uniform(0.011, 0.021), rng.uniform(0.35, 1.05), rng.uniform(0.25, 0.55)))
    for k in range(17): FO.append((rng.random(), rng.uniform(-0.25, 0.25), rng.uniform(0.020, 0.05), rng.uniform(0.007, 0.014), rng.uniform(0.2, 0.95), rng.uniform(0.14, 0.38)))
    def cover(U, V):
        side = np.clip(V / 0.72, 0, 1); t = np.clip((V - 0.72) / 0.28, 0, 1); z = np.where(V < 0.72, ZH + (ZT - ZH) * side, ZT + 0.330 * np.sin(t * math.pi / 2)); c = np.clip(np.cos(t * math.pi / 2), 0, 1); fl = (1 - side) * 0.010
        hx, hy = HX0 + fl - 0.055 * t ** 1.5, (HY0 + fl) * c ** 0.92; X, Y, NX, NY = ring(U, hx, hy, np.minimum(RR, hy * 0.92)); s = U * tot; d = np.zeros_like(U)
        for u0, sl, w, a, zc, zl in FO:
            q = (((U - u0 + 0.5) % 1 - 0.5) * tot - sl * (z - ZT)) / w; d += a * (1 - 1.6 * q * q) * np.exp(-q * q) * np.exp(-((z - zc) / zl) ** 2)
        P3 = np.stack([X, Y, z], -1).reshape(-1, 3); d += noise(P3, 0.16, 3, 3).reshape(U.shape) * 0.009; front = (Y < 0) & (np.abs(NY) > 0.9); flat = np.where(front, np.clip((np.abs(X) - 0.24) / 0.09, 0, 1) + np.clip((np.abs(z - 0.80) - 0.07) / 0.09, 0, 1), 1); patch = np.where(front, np.clip((np.abs(X - 0.318) - 0.09) / 0.05, 0, 1) + np.clip((np.abs(z - 0.965) - 0.04) / 0.06, 0, 1), 1); d *= np.clip(flat, 0, 1) * np.clip(patch, 0, 1) * (1 - 0.65 * t)      # (flat where the sign hangs, and behind the maker's patch)
        # drawn in by its cord near the bottom, the hem frilled out under it
        g = np.exp(-((z - 0.165) / 0.045) ** 2); low = np.clip((0.33 - z) / 0.16, 0, 1); ph = s * TAU / 0.060 + 2.2 * np.sin(s * 5.1) + 1.4 * np.sin(s * 11.3); d += -0.020 * g + low * 0.0075 * np.sin(ph) * np.clip((z - 0.10) / 0.02 + 0.6, 0.6, 1); ez = low * 0.006 * np.sin(s * 7.3 + 1)
        return X + NX * d * np.maximum(c, 0.25), Y + NY * d * np.maximum(c, 0.25), z + d * np.sin(t * math.pi / 2) * 0.9 + ez * (z < 0.2)
    def cloth(n):
        x, y, z = n.xyz(); w = n.mul(n.wave(0.0022, 'X'), n.wave(0.0022, 'Z')); d = n.noise(0.09, 5, 0.6); f = n.noise(0.006, 4); top = n.map(up(n), 0.1, 0.8); low = n.map(z, 0.10, 0.34, 1, 0)
        gridl = lambda v, s: n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('ADD', n.math('DIVIDE', v, s), 10.5)), 0.5)), 0.0, 0.028, 1, 0); cr = n.math('MAXIMUM', n.mul(gridl(x, 0.176), n.map(n.math('ABSOLUTE', y), 0.2, 0.28)), n.mul(gridl(n.add(z, 0.1), 0.2), n.map(z, 1.0, 1.06, 1, 0))); cr = n.mul(cr, n.map(n.noise(0.16, 3), 0.46, 0.66))      # (the creases it was folded along in its packet, mostly dropped out)
        c = n.ramp(n.add(n.mul(d, 0.6), n.mul(f, 0.4)), [(0.3, '#19191b'), (0.55, '#232326'), (0.8, '#303034')]); c = n.mix(c, '#5b5a55', n.mul(top, n.map(d, 0.42, 0.72, 0.04, 0.42))); c = n.mix(c, '#6a6456', n.mul(low, n.map(f, 0.42, 0.7, 0.05, 0.5))); c = n.mix(c, '#3d3d42', n.mul(cr, 0.35)); c = n.mix(c, '#55613a', n.mul(low, n.map(n.noise(0.05, 4), 0.58, 0.72, 0, 0.35)))
        return dict(col=c, gloss=n.map(d, 0.35, 0.7, 0.38, 0.22), bump=n.bump(cr, 0.0016, n.bump(n.add(w, n.mul(f, 1.5)), 0.0005)))
    C = mat('cover', make=cloth); o = grid('cover', cover, 320, 150, C, wrap=True, smooth=180); o['tris'] = 1560
    at = lambda u, v: tuple(float(q[0, 0]) for q in cover(np.array([[u]]), np.array([[v]]))); seam = mat('seam', make=lambda n: dict(col='#2b2b2f', gloss=0.3, bump=n.bump(n.math('SINE', n.mul(n.xyz(n.uv())[0], 900)), 0.0004)))
    for i, c in enumerate(corners): onto(tube('seam%d' % i, [at(c, v) for v in np.linspace(0.02, 0.97, 60)], 0.0042, seam, 8, n=2))
    onto(tube('hem', [at(u, 0.012) for u in np.linspace(0, 1, 240)[:-1]], 0.0040, seam, 8, n=1, closed=True)); onto(tube('top seam', [at(u, 0.72) for u in np.linspace(0, 1, 160)[:-1]], 0.0030, seam, 8, n=1, closed=True))
    # eyelets, and the cord through them, tied at the front
    br = steel('brass', '#b9a468', 0.6); cord = mat('cord', make=lambda n: dict(col=n.mix('#3a3a3e', '#77777c', n.map(n.math('SINE', n.mul(n.xyz(n.uv())[0], 1400)), -0.2, 0.4)), gloss=0.2)); V0 = 0.035; E = []
    for i in range(30):
        u = (i + 0.5) / 30; p, q = Vector(at(u, V0)), Vector(at(u + 0.002, V0)); t = (q - p).normalized(); nn = t.cross(Vector((0, 0, 1))).normalized(); e = torus('eye%d' % i, 0.0095, 0.0028, br, seg=24, side=8); place(e, tuple(p + nn * 0.001), upto(nn)); h = cyl('eyeh%d' % i, 0.008, 0.008, 0.002, mat('hole', '#060606', 0.05), seg=20); place(h, tuple(p + nn * 0.0002), upto(nn)); onto(e, h); E.append(p + nn * (0.007 if i % 2 else 0.003))
    onto(tube('cord', [tuple(p) for p in E], 0.0036, cord, 8, n=6, closed=True)); y0 = at(0.56, V0)
    for k, P in enumerate(([y0, (y0[0] + 0.012, y0[1] - 0.012, y0[2] - 0.012), (y0[0] + 0.020, y0[1] - 0.014, y0[2] - 0.060), (y0[0] + 0.030, y0[1] - 0.016, 0.012)], [y0, (y0[0] - 0.006, y0[1] - 0.013, y0[2] - 0.014), (y0[0] - 0.004, y0[1] - 0.014, y0[2] - 0.055), (y0[0] - 0.012, y0[1] - 0.020, 0.030)])): tube('end%d' % k, P, 0.0036, cord, 8, 4, 6, 2)
    box('toggle', (0.020, 0.014, 0.028), mat('tog', '#111113', 0.5), (y0[0] + 0.004, y0[1] - 0.017, y0[2] - 0.020), r=0.005)
    # a strap to pull it off by, and the maker's silvery patch
    zs = 1.105; ys = -HY0 * math.cos(math.asin((zs - ZT) / 0.33)) ** 0.92; ribbon('strap', [(-0.165, ys - 0.004, zs), (-0.13, ys - 0.007, zs), (-0.06, ys - 0.026, zs - 0.004), (0.06, ys - 0.026, zs - 0.004), (0.13, ys - 0.007, zs), (0.165, ys - 0.004, zs)], 0.030, mat('web', make=lambda n: dict(col='#2e2e32', gloss=0.25, bump=n.bump(n.wave(0.003, 'X'), 0.0006))), up=(0, -0.2, 1), lon=1, thick=0.003)
    pt = mat('patch', make=lambda n: dict(col=n.mix('#c6c8cb', '#8f8f8e', n.map(n.noise(0.02, 4), 0.45, 0.8, 0, 0.5)), gloss=0.6, bump=n.bump(n.voronoi(0.004), 0.0003))); same(slab('patch', [(-0.080, -0.030), (0.080, -0.030), (0.080, 0.030), (-0.080, 0.030)], 0.004, pt, (0.318, -0.3335, 0.965)))
    # what shows under it: two wheels at one end, two legs at the other, the bottom shelf's edge
    leg = paint('leg', '#2c2d30', 0.45); rub = mat('rub', make=lambda n: dict(col=n.mix('#141415', '#5a5348', n.map(n.noise(0.02, 4), 0.45, 0.8, 0, 0.6)), gloss=0.18))
    for sy in (-1, 1):
        place(lathe('w%d' % sy, [(0, -0.012), (0.012, -0.016), (0.016, -0.010), (0.044, -0.009), (0.050, -0.017), (0.066, -0.0185), (0.075, -0.012), (0.075, 0.012), (0.066, 0.0185), (0.050, 0.017), (0, 0.012)], rub, 56, 16), (0.385, sy * 0.225, 0.075), (90, 0, 0))
        same(box('lg%d' % sy, (0.034, 0.034, 0.20), leg, (-0.395, sy * 0.225, 0.115))); box('ft%d' % sy, (0.048, 0.048, 0.024), rub, (-0.395, sy * 0.225, 0.012), r=0.006); same(box('lgr%d' % sy, (0.034, 0.024, 0.12), leg, (0.385, sy * 0.262, 0.135)))
    rod('axle', (0.385, -0.215, 0.075), (0.385, 0.215, 0.075), 0.007, steel('ax', '#8a8d90', 0.5), lo=5); same(box('shelf', (0.84, 0.50, 0.018), mat('shelf', '#1b1b1d', 0.3), (0, 0, 0.150)))


# ------------------------------------------------------------------ the garden swing: what stands still, and the bench that sways (its hinge line's at x = y = 0, 1.155 up)
CHAR, FABR, CUSH = '#303236', '#8a8c90', '#7c7e84'
def weave(name, col, dark, light_, size=0.0022, gloss=0.08, stain=0.25):
    def make(n):
        x, y, z = n.xyz(); p = n.vec(n.add(x, n.mul(y, 0.35)), n.add(y, n.mul(z, 0.9)), n.add(z, n.mul(x, 0.2))); w = n.voronoi(size, at=p); s = n.noise(size * 1.6, 2, at=n.scale(n.obj(), (1, 0.4, 0.4))); big = n.noise(0.10, 5); c = n.mix(n.ramp(n.add(n.mul(w, 0.5), n.mul(s, 0.6)), [(0.3, dark), (0.5, col), (0.75, light_)]), '#4f4d47', n.map(big, 0.55, 0.8, 0, stain)); c = n.mix(c, '#3a3a3c', n.mul(n.map(ao(n, 0.03), 0.3, 0.85, 1, 0), 0.45)); return dict(col=c, gloss=gloss, bump=n.bump(n.add(w, n.mul(s, 0.8)), 0.0006))
    return mat(name, make=make)
@thing('swing-frame', set='tewkes', tex=512, tris=2600, cage=0.008, view=(35, 14), origin=(0, 0, 0))
def swing_frame():
    ch = paint('char', CHAR, 0.5); bk = mat('cap', '#17171a', 0.4); st = steel('bolt', '#9a9ea3', 0.6); HL, T = 1.078, 1.58
    for i, x in enumerate((-HL, HL)):
        s = -1 if i == 0 else 1
        for sy in (-1, 1): tube('leg%d%d' % (i, sy), [(x, sy * 0.012, T - 0.004), (x, sy * 0.150, 1.335), (x, sy * 0.242, 1.15), (x, sy * 0.364, 0.88), (x, sy * 0.462, 0.60), (x, sy * 0.575, 0.30), (x, sy * 0.660, 0.045)], 0.0235, ch, 20, 8, 6, 1); cyl('shoe%d%d' % (i, sy), 0.032, 0.027, 0.05, bk, (x, sy * 0.665, 0.030), (sy * 21, 0, 0), 32, 8, 0.004)
        box('rail%d' % i, (0.050, 1.46, 0.036), ch, (x, 0, 0.021), r=0.008); rod('tie%d' % i, (x, -0.420, 0.75), (x, 0.420, 0.75), 0.0135, ch, lo=6)
        for sy in (-1, 1): box('end%d%d' % (i, sy), (0.066, 0.050, 0.042), bk, (x, sy * 0.722, 0.021), r=0.007)
        g = slab('gusset%d' % i, [(-0.030, 0.030), (0.030, 0.030), (0.090, -0.135), (0.062, -0.150), (0, -0.050), (-0.062, -0.150), (-0.090, -0.135)], 0.005, ch, bevel=0.001); place(g, rot=(0, 0, 90)); place(g, (x + s * 0.027, 0, T))
        for y, z in ((0, T + 0.010), (-0.066, T - 0.125), (0.066, T - 0.125)): onto(cyl('b%d%.2f%.2f' % (i, y, z), 0.0085, 0.0075, 0.006, st, (x + s * 0.0295, y, z), (0, 90 * s, 0), 6, 6))
        for sy in (-1, 1): onto(cyl('tb%d%d' % (i, sy), 0.007, 0.006, 0.006, st, (x + s * 0.0235, sy * 0.415, 0.75), (0, 90 * s, 0), 6, 6))
        rod('post%d' % i, (x, 0, T), (x, 0, T + 0.150), 0.0155, ch, lo=7); cyl('knob%d' % i, 0.019, 0.016, 0.018, bk, (x + s * 0.012, 0, T + 0.085), (0, 90 * s, 0), 7, 7, 0.002)
        # the eye the bench hangs from
        hx = -0.99 if i == 0 else 0.99; tube('clampr%d' % i, [(hx - 0.022, 0, T), (hx + 0.022, 0, T)], 0.0325, bk, 24, 8, 1, 1); torus('eye%d' % i, 0.0125, 0.0045, st, (hx, 0, T - 0.043), (90, 0, 0), 32, 10, (10, 4))
    rod('bar', (-HL - 0.035, 0, T), (HL + 0.035, 0, T), 0.0275, ch, lo=10)
    for s in (-1, 1): cyl('barcap%d' % s, 0.0285, 0.026, 0.012, bk, (s * (HL + 0.030), 0, T), (0, 90 * s, 0), 32, 10, 0.003)
    # the canopy: canvas over a tube frame, a little dip between its ribs, a valance hanging round it. It tips forward
    W, Dp, tilt = 1.212, 0.704, math.tan(0.07); Z = lambda y: 1.742 + y * tilt; fab = weave('canvas', FABR, '#74767a', '#a2a4a8', 0.0018, 0.10, 0.4)
    loop = [(-W + 0.03, -Dp + 0.02), (W - 0.03, -Dp + 0.02), (W - 0.03, Dp - 0.02), (-W + 0.03, Dp - 0.02)]
    for i in range(4): a, b = loop[i], loop[(i + 1) % 4]; rod('cf%d' % i, (a[0], a[1], Z(a[1]) - 0.018), (b[0], b[1], Z(b[1]) - 0.018), 0.0115, ch, lo=5)
    for i, x in enumerate((-HL, 0, HL)): rod('cr%d' % i, (x, -Dp + 0.02, Z(-Dp) - 0.018), (x, Dp - 0.02, Z(Dp) - 0.018), 0.0115, ch, lo=5)
    def top(U, V):
        x, y = (U - 0.5) * 2 * W, (V - 0.5) * 2 * Dp; q = np.abs((x + HL) % HL / HL - 0.5) * 2; e = (1 - (2 * V - 1) ** 6); inside = np.abs(x) < HL; P = np.stack([x, y, x * 0], -1).reshape(-1, 3); return x, y, Z(y) - inside * (1 - q ** 2) * e * 0.020 + noise(P, 0.35, 5, 3).reshape(U.shape) * 0.006 * e
    grid('canopy', top, 150, 90, fab, lo=(12, 5), smooth=180); per = 4 * (W + Dp)
    def val(U, V):      # (its steps shared out 14, 8, 14, 8 round the four sides, so there's one at each corner)
        s = np.interp(U, np.array([0, 14, 22, 36, 44]) / 44, [0, 2 * W, 2 * W + 2 * Dp, 4 * W + 2 * Dp, per]); s = np.clip(s, 0, per * (1 - 1e-9)); a, b, c = 2 * W, 2 * W + 2 * Dp, 4 * W + 2 * Dp; w = [s < a, s < b, s < c]; o = s * 0; X = np.select(w, [s - W, W + o, W - (s - b)], -W + o); Y = np.select(w, [-Dp + o, s - a - Dp, Dp + o], Dp - (s - c)); nx = np.select(w, [o, o + 1, o], o - 1); ny = np.select(w, [o - 1, o, o + 1], o)
        h = 1 - V; rip = (0.0055 * np.sin(s * TAU / 0.17) + 0.004 * np.sin(s * TAU / 0.29 + 1)) * h; return X + nx * (0.004 + rip), Y + ny * (0.004 + rip), Z(Y) + 0.003 - h * 0.092
    grid('valance', val, 484, 16, fab, lo=(44, 1), wrap=True, smooth=60)
    pipe = weave('piping', '#6e7074', '#5a5c60', '#84868a', 0.0018, 0.12, 0.2)
    onto(tube('welt', [(x * (W + 0.002), y * (Dp + 0.002), Z(y * Dp) + 0.002) for x, y in [(-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0)]], 0.0045, pipe, 10, n=1, closed=True)); onto(tube('hem', [tuple(float(q[0, 0]) for q in val(np.array([[u]]), np.array([[0.09]]))) for u in np.linspace(0, 1, 300)[:-1]], 0.0022, pipe, 6, n=1, closed=True))
    for x in (-HL, 0, HL): onto(tube('sm%.1f' % x, [(x, y, Z(y) + 0.001) for y in np.linspace(-Dp, Dp, 9)], 0.003, pipe, 8))


def cushion(name, w, d, h, m, buttons=(), r=0.030, cuts=40, lo=4, crown=0.010, sink=0.020):
    """a box cushion lying on z = 0, w x d x h: soft edges, a bit of a crown, pulled in at its buttons"""
    hv = np.array([w, d, h]) / 2
    def make(c, nm):
        me = bpy.data.meshes.new(nm); b = bmesh.new(); bmesh.ops.create_cube(b, size=2); bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=c, use_grid_fill=True); b.to_mesh(me); b.free(); o = _link(me, nm, m, 180); P = pts(o) * hv; q = np.clip(P, -(hv - r), hv - r); k = P - q; n = np.linalg.norm(k, axis=1, keepdims=True); P = np.where(n > 1e-9, q + k / np.maximum(n, 1e-9) * r, P)
        t = np.clip(P[:, 2] / hv[2], 0, 1) ** 2; e = (1 - (P[:, 0] / hv[0]) ** 6) * (1 - (P[:, 1] / hv[1]) ** 6); dz = crown * e; bul = 0.006 * (1 - (P[:, 2] / hv[2]) ** 2)
        if c > 12:
            for bx, by in buttons: dx, dy = P[:, 0] - bx, P[:, 1] - by; D = np.hypot(dx, dy); a = np.arctan2(dy, dx); dz = dz - sink * np.exp(-(D / 0.030) ** 2) - 0.0045 * np.exp(-(D / 0.10) ** 2) * (0.5 + 0.5 * np.cos(4 * a)) * (D > 0.004)
            dz = dz + noise(P, 0.09, len(name), 3) * 0.0030
        s = np.sign(P[:, :2]) * (np.abs(P[:, :2]) > (hv[:2] - 0.012)) * bul[:, None]; setpts(o, np.c_[P[:, :2] + s, P[:, 2] + t * dz + hv[2]]); return o
    return light(make(cuts, name), make(lo - 1, name + '_lo'))
@thing('swing-bench', set='tewkes', tex=512, tris=3000, cage=0.012, view=(30, 16), origin=(0, 0, -1.155))
def swing_bench():
    ch = paint('char', CHAR, 0.5); st = steel('rod', '#8e9297', 0.55); bk = mat('cap', '#17171a', 0.4); SY, X, tl = -1.10, 1.023, 0.18; cu = weave('cushion', CUSH, '#686a70', '#92949a', 0.0021, 0.07, 0.22); pipe = weave('piping', '#66686e', '#54565c', '#7a7c82', 0.0018, 0.1, 0.1); btn = mat('button', '#5a5c62', 0.2)
    back = lambda h, off=0.0: (0.268 + h * math.sin(tl) + off * math.cos(tl), SY + h * math.cos(tl) - off * math.sin(tl))      # (a place on the back rest, h up it: y, z)
    # the frame: a tube round the seat, one round the back, wire across both
    tube('seat', bent([(-X, -0.322, SY - 0.039), (-X, 0.30, SY - 0.039), (X, 0.30, SY - 0.039), (X, -0.322, SY - 0.039)], 0.055, 4, True), 0.016, ch, 16, 6, 1, 1, closed=True)
    b0, b1 = back(-0.03, 0.055), back(0.605, 0.055); tube('back', bent([(-X, *b0), (-X, *b1), (X, *b1), (X, *b0)], 0.075, 5), 0.016, ch, 16, 6, 1, 1)
    for i, h in enumerate((0.13, 0.29, 0.45)): p = back(h, 0.055); rod('bw%d' % i, (-X, *p), (X, *p), 0.0055, ch, lo=4)
    for i in range(4): y = -0.20 + i * 0.135; rod('sw%d' % i, (-X, y, SY - 0.036), (X, y, SY - 0.036), 0.0055, ch, lo=4)
    for i, x in enumerate((-0.35, 0.35)): p, q = back(-0.03, 0.057), back(0.605, 0.057); rod('up%d' % i, (x, *p), (x, *q), 0.009, ch, lo=5); rod('dn%d' % i, (x, -0.32, SY - 0.040), (x, 0.30, SY - 0.040), 0.009, ch, lo=5)
    # its arms, and the rods it hangs by
    spr = mat('spring', make=lambda n: dict(col=n.mix('#3d3f42', '#a4a8ac', n.map(n.wave(0.006, 'Z'), 0.2, 0.7)), gloss=0.55, metal=True, bump=n.bump(n.wave(0.006, 'Z'), 0.0022)))
    for s in (-1, 1):
        xa = s * 1.045; tube('arm%d' % s, [(xa, -0.300, SY - 0.03), (xa, -0.298, SY + 0.12), (xa, -0.290, SY + 0.215), (xa, -0.245, SY + 0.238), (xa, 0.0, SY + 0.240), (xa, 0.24, SY + 0.240), (xa, back(0.24, 0.05)[0] + 0.01, SY + 0.236)], 0.0140, ch, 16, 6, 6, 1); box('pad%d' % s, (0.056, 0.420, 0.024), bk, (xa, -0.030, SY + 0.257), r=0.010); x = s * 0.99
        for j, y in enumerate((-0.235, 0.215)): tube('hang%d%d' % (s, j), [(x, 0.0, -0.062), (x + s * 0.028, y * 0.55, -0.062 + (SY + 0.24) * 0.55), (x + s * 0.045, y, SY + 0.232)], 0.0062, st, 12, 5, 3, 1); onto(cyl('hb%d%d' % (s, j), 0.010, 0.010, 0.006, st, (x + s * 0.062, y, SY + 0.240), (0, 90 * s, 0), 6, 6)); rod('hd%d%d' % (s, j), (x + s * 0.052, y, SY + 0.23), (x + s * 0.052, y, SY - 0.035), 0.0062, st, lo=5)
        tube('spring%d' % s, [(x, 0, -0.052), (x, 0, -0.130)], 0.0150, spr, 20, 8, 1, 1)
    # three cushions along it and three behind, piped, buttoned
    r = lambda w, d, z: bent([(sx * (w / 2 - 0.0075), sy * (d / 2 - 0.0075), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0.022, 6, True); bt = [(0, 0), (0.0125, 0), (0.0125, 0.003), (0.009, 0.0065), (0, 0.0075)]
    for i in range(3):
        x = (i - 1) * 0.662; B = [(sx * 0.165, sy * 0.115) for sx in (-1, 1) for sy in (-1, 1)]; place(cushion('sc%d' % i, 0.652, 0.560, 0.107, cu, B, crown=0.005, sink=0.018), (x, -0.024, SY - 0.010))
        for z in (0.0985, 0.012): onto(place(tube('pp%d%.2f' % (i, z), r(0.652, 0.560, z), 0.0040, pipe, 8, n=1, closed=True), (x, -0.024, SY - 0.010)))
        for bx, by in B: onto(place(lathe('bt%d%.2f%.2f' % (i, bx, by), bt, btn, 24), (x + bx, -0.024 + by, SY - 0.010 + 0.107 - 0.0155)))
        L = [cushion('bc%d' % i, 0.652, 0.565, 0.135, cu, B, crown=0.010, sink=0.022)]
        for z in (0.125, 0.012): L.append(onto(tube('bp%d%.2f' % (i, z), r(0.652, 0.565, z), 0.0040, pipe, 8, n=1, closed=True)))
        for bx, by in B: L.append(onto(place(lathe('bb%d%.2f%.2f' % (i, bx, by), bt, btn, 24), (bx, by, 0.135 - 0.0165))))
        p = back(0.385, 0.040)      # (the middle of its back face)
        for q in L: place(q, rot=(90 - math.degrees(tl), 0, 0)); place(q, (x, p[0], p[1]))


# ------------------------------------------------------------------ the washing lines
def rotary(col, line, H, R, z0, z1, zs, rings, cap):
    pole = paint('pole', col, 0.45, wear=0.5); pl = mat('plastic', cap, 0.35); ln = mat('line', make=lambda n: dict(col=n.mix(line, '#8a8468', n.map(n.noise(0.05, 4), 0.5, 0.8, 0, 0.4)), gloss=0.35), texel=0.35); st = steel('st', '#a9adb1', 0.5); con = mat('concrete', make=lambda n: dict(col=n.ramp(n.noise(0.02, 5), [(0.3, '#7d7a73'), (0.7, '#a5a199')]), gloss=0.05, bump=n.bump(n.noise(0.006, 4), 0.002)))
    loft('block', [(0, 0.066, 0.066, 0.008), (0.066, 0.062, 0.062, 0.008), (0.074, 0.054, 0.054, 0.008)], con, 4, 0); tube('socket', [(0, 0, 0.06), (0, 0, 0.175)], 0.0335, pl, 24, 10, 1, 1); tube('pole', [(0, 0, 0.07), (0, 0, 1.17)], 0.0285, pole, 28, 10, 1, 1); tube('pole2', [(0, 0, 1.15), (0, 0, H - 0.012)], 0.0225, pole, 28, 10, 1, 1); tube('collar', [(0, 0, 1.13), (0, 0, 1.185)], 0.0335, pl, 28, 10, 1, 1); lathe('top', [(0.0235, H - 0.030), (0.0265, H - 0.028), (0.0265, H - 0.008), (0.019, H), (0, H + 0.002)], pl, 32, 10)
    # the winder that lifts it
    box('gear', (0.062, 0.060, 0.080), pl, (0, -0.030, 1.085), r=0.010); tube('crank', [(0, -0.058, 1.085), (0, -0.082, 1.085), (0.012, -0.086, 1.060), (0.030, -0.086, 1.005), (0.036, -0.092, 0.992), (0.036, -0.128, 0.990)], 0.0055, st, 12, 5, 5, 1); rod('knob', (0.036, -0.100, 0.990), (0.036, -0.146, 0.990), 0.0105, pl, lo=7)
    lathe('hub', [(0.0235, z0 - 0.030), (0.040, z0 - 0.026), (0.043, z0 - 0.010), (0.043, z0 + 0.016), (0.034, z0 + 0.026), (0.0235, z0 + 0.028)], pl, 40, 10); lathe('slider', [(0.0235, zs - 0.045), (0.034, zs - 0.042), (0.041, zs - 0.012), (0.041, zs + 0.016), (0.030, zs + 0.028), (0.0235, zs + 0.030)], pl, 40, 10)
    za = lambda r: z0 + (z1 - z0) * (r - 0.03) / (R - 0.03)
    for i in range(4):
        a = i * math.pi / 2; c, s = math.cos(a), math.sin(a); P = lambda r, z: (c * r, s * r, z); q = R * 0.5; rod('arm%d' % i, P(0.030, za(0.03)), P(R, z1), 0.0118, pole, 0.0105, lo=6); rod('strut%d' % i, P(0.032, zs), P(q, za(q) - 0.018), 0.0088, pole, lo=5); same(box('jl%d' % i, (0.034, 0.028, 0.036), pl, P(q, za(q) - 0.006), (0, 0, math.degrees(a)))); rod('cap%d' % i, P(R - 0.018, z1 - 0.001), P(R + 0.006, z1 + 0.004), 0.0138, pl, lo=7)
        for j, r in enumerate(rings): same(box('clip%d%d' % (i, j), (0.012, 0.020, 0.020), pl, P(r, za(r) + 0.010), (0, 0, math.degrees(a))))
        b = a + math.pi / 2
        for j, r in enumerate(rings): p0, p1 = Vector(P(r, za(r) + 0.016)), Vector((math.cos(b) * r, math.sin(b) * r, za(r) + 0.016)); tube('ln%d%d' % (i, j), [tuple(p0), tuple((p0 + p1) / 2 - Vector((0, 0, 0.010 + r * 0.016))), tuple(p1)], 0.0024, ln, 8, 3, 6, 1, caps=False)
@thing('washing-line', set='tewkes', tex=256, tris=1500, cage=0.006, view=(25, 12))
def washing_line(): rotary('#1f5e2c', '#e6cf22', 1.90, 1.32, 1.700, 1.950, 1.400, (0.36, 0.54, 0.72, 0.90, 1.08, 1.26), '#1b1d1c')
@thing('washing-line-silver', set='sandybay', tex=256, tris=1500, cage=0.006, view=(25, 12))
def washing_line2(): rotary('#c2c6ca', '#d9e4ea', 1.80, 1.30, 1.640, 1.755, 1.330, (0.40, 0.58, 0.76, 0.94, 1.12, 1.26), '#3a4a58')


# ------------------------------------------------------------------ a heron (the koi pond's, painted; the neighbour's, stone)
NECK = curve([(0, -0.105, 0.668, 0.044), (0, -0.160, 0.720, 0.030), (0, -0.172, 0.772, 0.0235), (0, -0.140, 0.822, 0.0205), (0, -0.108, 0.868, 0.0190), (0, -0.122, 0.926, 0.0195), (0, -0.165, 0.962, 0.0225)], 4)
def heron(P):
    """standing about a metre high, facing the front: [body, neck and head, beak, crest] (its legs are tubes: heronlegs)"""
    A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod; body = J(0.03, E(P, (0, 0.025, 0.622), (0.074, 0.165, 0.082), (-18, 0, 0)), E(P, (0, -0.090, 0.660), (0.054, 0.068, 0.070)), R(P, (0, 0.14, 0.578), (0, 0.240, 0.535), 0.034, 0.014)); thigh = R(A, (0.028, 0.02, 0.575), (0.029, 0.036, 0.480), 0.026, 0.010)
    wing = [E(A, (0.062, 0.040, 0.636), (0.024, 0.140, 0.060), (-20, 0, -6))] + [R(A, (0.070 - 0.004 * i, 0.02 + 0.025 * i, 0.660 - 0.024 * i), (0.040 - 0.006 * i, 0.205 + 0.018 * i - 0.0048 * i * i, 0.586 - 0.016 * i), 0.016, 0.007) for i in range(5)]
    body = J(0.004, J(0.014, body, thigh), *wing); neck = J(0.008, S.path(P, [c[:3] for c in NECK], [c[3] for c in NECK]), E(P, (0, -0.196, 0.972), (0.0245, 0.050, 0.0245), (6, 0, 0)))
    neck = J(0.003, neck, S.ball(A, (0.0215, -0.212, 0.978), 0.0062)); return [body, neck, R(P, (0, -0.232, 0.970), (0, -0.392, 0.944), 0.0135, 0.0028), J(0.004, S.path(P, [(0, -0.222, 0.992), (0, -0.165, 0.996), (0, -0.085, 0.986), (0, -0.030, 0.952)], [0.0085, 0.0100, 0.0065, 0.0022]))]
def heronlegs(m, side=5):
    L = []
    for s in (-1, 1):
        L.append(tube('hleg%d' % s, [(s * 0.029, 0.034, 0.500), (s * 0.030, 0.046, 0.310), (s * 0.030, 0.040, 0.290), (s * 0.030, 0.016, 0.022)], [0.0095, 0.0085, 0.0105, 0.0080], m, 12, side, 6, 1))
        for i, a in enumerate((-28, 0, 28, 180)): t = math.radians(a); l = 0.060 if i < 3 else 0.035; L.append(rod('toe%d%d' % (s, i), (s * 0.030, 0.016, 0.014), (s * 0.030 + math.sin(t) * l, 0.016 - math.cos(t) * l, 0.006), 0.0068, m, 0.0040, lo=4))
    return L


# ------------------------------------------------------------------ the koi pond's coping (sandstone, mitred at the corners), rocks, lilies, irises, a fern and the heron.
# As it stands in the game (a tenth bigger than the plan); its middle's the pond's, z = 0 the ground; the water's at 0.37, the brick wall comes up to 0.45
@thing('koi-edge', set='tewkes', tex=640, tris=4200, cage=0.010, view=(20, 38), origin=(0, 0, 0))
def koi_edge():
    hx, hy, chf = 1.551, 0.7645, 0.495; C = [Vector(p) for p in ((-hx, -hy), (hx - chf, -hy), (hx, -hy + chf), (hx, hy), (-hx, hy))]; n = len(C)
    def off(d):
        out = []
        for i in range(n):
            a, b, c = C[i - 1], C[i], C[(i + 1) % n]; d0, d1 = (b - a).normalized(), (c - b).normalized(); p0, p1 = a + Vector((d0.y, -d0.x)) * d, b + Vector((d1.y, -d1.x)) * d; out.append(p0 + d0 * (((p1 - p0).x * d1.y - (p1 - p0).y * d1.x) / (d0.x * d1.y - d0.y * d1.x)))
        return out
    def sand(n):
        b = n.noise(0.22, 5, 0.6); f = n.noise(0.010, 5, 0.7); s = n.noise(0.0024, 3); lay = n.wave(0.05, 'X', 9, 4, at=n.scale(n.obj(), (0.4, 1, 1))); r = n.xyz(n.voronoi(0.42, out='Color'))[0]
        c = n.ramp(n.add(n.add(n.mul(b, 0.45), n.mul(f, 0.35)), n.mul(r, 0.22)), [(0.28, '#a39a87'), (0.5, '#c2b9a6'), (0.75, '#d6cfbf')]); c = n.mix(c, '#b08f66', n.mul(n.map(lay, 0.6, 0.95), 0.28)); a = n.map(ao(n, 0.035, 4), 0.4, 0.95, 1, 0); c = n.mix(c, '#5f5a4c', n.mul(a, 0.5))
        ms = n.math('MAXIMUM', n.mul(n.map(n.noise(0.07, 5, 0.65), 0.55, 0.68), n.map(n.noise(0.45, 2), 0.40, 0.62)), n.mul(a, n.map(n.noise(0.05, 4), 0.38, 0.6))); c = n.mix(c, n.ramp(n.noise(0.008, 3), [(0.3, '#4d5d2a'), (0.7, '#7d8a45')]), n.mul(ms, 0.72)); li = n.mul(n.map(n.voronoi(0.045), 0.06, 0.16, 1, 0), n.map(n.noise(0.12, 2), 0.5, 0.62)); c = n.mix(c, '#dcdac6', n.mul(li, 0.5))
        return dict(col=c, gloss=0.08, bump=n.bump(n.add(n.add(n.mul(f, 0.7), n.mul(s, 0.3)), n.mul(ms, 0.6)), 0.0028))
    SA = mat('sand', make=sand); MO = mat('mortar', make=lambda n: dict(col=n.ramp(n.noise(0.008, 4), [(0.3, '#6f6a5c'), (0.7, '#968f7e')]), gloss=0.04, bump=n.bump(n.noise(0.004, 4), 0.002))); O, I = off(0.156), off(-0.156); Om, Im = off(0.146), off(-0.146); rng = random.Random(5)
    V = [(p.x, p.y, 0.452) for p in Om] + [(p.x, p.y, 0.452) for p in Im] + [(p.x, p.y, 0.4945) for p in Om] + [(p.x, p.y, 0.4945) for p in Im]; F = []
    for i in range(n): j = (i + 1) % n; F += [(i + 10, j + 10, j + 15, i + 15), (i, j, j + 10, i + 10), (j + 5, i + 5, i + 15, j + 15)]
    same(mesh('mortar', V, F, MO, 30)); k = 0
    for i in range(n):
        j = (i + 1) % n; L = (C[j] - C[i]).length; m = max(1, round(L / 0.52)); T = [q / m + (rng.uniform(-0.05, 0.05) / m if 0 < q < m else 0) for q in range(m + 1)]; dr = (C[j] - C[i]).normalized(); g = 0.0045
        for q in range(m): a, b = T[q], T[q + 1]; P = [O[i].lerp(O[j], a) + dr * g, O[i].lerp(O[j], b) - dr * g, I[i].lerp(I[j], b) - dr * g, I[i].lerp(I[j], a) + dr * g]; flag('cope%d' % k, [(p.x, p.y) for p in P], 0.450, 0.5000 + rng.uniform(-0.0012, 0.0004), SA, 0.0075, 4); k += 1
    # rocks: a few big smooth ones in the back corner, standing out of the water, cobbles on the coping
    def rocky(n):
        f = n.noise(0.012, 5, 0.7); b = n.noise(0.08, 4); c = n.ramp(n.add(n.mul(b, 0.6), n.mul(f, 0.4)), [(0.3, '#5e615f'), (0.5, '#83867f'), (0.72, '#a9a89c')]); z = n.xyz()[2]; ms = n.mul(n.map(up(n), 0.35, 0.8), n.map(n.noise(0.05, 4), 0.46, 0.6)); wet = n.map(z, 0.385, 0.41, 1, 0); c = n.mix(c, '#566a2e', n.mul(ms, 0.75)); c = n.mix(c, '#2e332c', n.mul(wet, 0.65)); return dict(col=c, gloss=n.map(wet, 0, 1, 0.12, 0.6), bump=n.bump(n.add(f, n.mul(ms, 0.5)), 0.004))
    RK = mat('rock', make=rocky); ix, iy = hx - 0.145, hy - 0.145
    for i, (x, y, z, r, sc, lo) in enumerate(((ix - 0.105, iy - 0.085, 0.372, 0.115, (1.15, 0.95, 0.85), 2), (ix - 0.285, iy - 0.060, 0.352, 0.090, (1.2, 0.8, 0.8), 2), (ix - 0.065, iy - 0.245, 0.350, 0.080, (0.85, 1.2, 0.8), 2), (ix - 0.215, iy - 0.190, 0.340, 0.055, (1.1, 1, 0.8), 1), (-ix + 0.075, iy - 0.070, 0.345, 0.075, (1.1, 0.9, 0.9), 1), (hx - 0.02, hy - 0.05, 0.534, 0.062, (1.3, 0.9, 0.7), 1), (hx - 0.13, hy + 0.01, 0.524, 0.042, (1.1, 1.0, 0.8), 1))): o = ball('rock%d' % i, r, RK, (x, y, z), sc, (0, 0, i * 47), 5, lo); puff(o, lambda p, nn, i=i, r=r: noise(p, r * 1.1, i, 3) * r * 0.16)
    # lily pads in five little groups, three in flower
    def pad(n):
        u, v, _ = n.xyz(n.uv()); ve = n.mul(n.map(n.math('ABSOLUTE', n.math('SINE', n.mul(u, math.pi * 13))), 0.0, 0.16, 1, 0), n.map(v, 0.03, 0.25)); b = n.noise(0.03, 4); c = n.ramp(n.add(n.mul(v, 0.5), n.mul(b, 0.5)), [(0.2, '#7fa03c'), (0.5, '#477f2c'), (0.8, '#2f6426')]); c = n.mix(c, '#a5bd62', n.mul(ve, 0.55)); c = n.mix(c, '#7a4630', n.map(v, 0.93, 1.0, 0, 0.75)); c = n.mix(c, '#8f7a32', n.map(n.noise(0.05, 3), 0.62, 0.75, 0, 0.6)); return dict(col=c, gloss=0.62, bump=n.bump(n.math('SUBTRACT', 1.0, ve), 0.0012))
    PD = mat('pad', make=pad, texel=1.3); PT = mat('petal', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.mix('#e88ab4', '#fbe4ec', n.map(v, 0.05, 0.75)), '#d9739f', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.0, 0.06, 0.35, 0)), gloss=0.25))(*n.xyz(n.uv())), texel=1.3); SM = mat('stamen', make=lambda n: dict(col=n.mix('#e8a81c', '#ffdf5a', n.voronoi(0.004)), gloss=0.2, bump=n.bump(n.voronoi(0.004), 0.002))); c = 0
    for g in range(5):
        gx, gy = (0.18 + 0.35 + g * 0.5 - 1.59) * 1.1, -((-15.75 + 0.25 + (g % 3) * 0.35) + 15.055) * 1.1
        for i in range((4, 3, 4, 3, 3)[g]):
            r = (0.115, 0.095, 0.078, 0.062)[i] * (1 + 0.1 * math.sin(g * 3 + i)); a = i * 2.3 + g * 1.7; d = 0 if i == 0 else 0.115 + r * 0.72; x, y = min(max(gx + math.cos(a) * d, -ix + r), ix - r), min(max(gy + math.sin(a) * d, -iy + r), iy - r); yaw = a * 2.1; z = 0.3775 + 0.0016 * i
            def disc(U, V, r=r, x=x, y=y, yaw=yaw, z=z, i=i): t = yaw + 0.16 + U * (TAU - 0.32); q = r * V * (1 + 0.025 * np.sin(U * 31)); return x + np.cos(t) * q, y + np.sin(t) * q, z + np.clip(V - 0.8, 0, 1) ** 1.5 * (0.055 + 0.03 * np.sin(U * 17 + i)) - 0.002 * np.exp(-(V / 0.15) ** 2)
            grid('pad%d' % c, disc, 60, 12, PD, lo=(11, 1), smooth=180); c += 1
        if g % 2 == 0:
            fx, fy, fz = gx + 0.045, gy - 0.035, 0.392
            for ly, (nn, L, tip, w) in enumerate(((9, 0.066, 22, 0.021), (7, 0.055, 48, 0.019), (5, 0.040, 70, 0.015))):
                for i in range(nn):
                    def petal(U, V, a=i / nn * TAU + ly * 0.35, e=math.radians(tip), L=L, w=w): s = (U - 0.5) * 2 * w * np.sin(np.clip(V * 0.93 + 0.05, 0, 1) * math.pi) ** 0.7; q = V * L; o = q * math.cos(e) - V * V * L * 0.10; h = q * math.sin(e) + V * V * L * 0.22 + (s / w) ** 2 * 0.006; return fx + math.cos(a) * o - math.sin(a) * s, fy + math.sin(a) * o + math.cos(a) * s, fz + h
                    grid('pt%d%d%d' % (g, ly, i), petal, 8, 10, PT, lo=(2, 2) if ly < 2 else (1, 2), smooth=180)
            ball('sm%d' % g, 0.010, SM, (fx, fy, fz + 0.012), (1, 1, 0.9), sub=3, lo=1)
    # irises standing in the back corners, and a fern spilling over the coping at the back
    BL = mat('blade', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(n.add(n.mul(v, 0.75), n.mul(n.noise(0.03, 3), 0.3)), [(0.1, '#4d7a2c'), (0.5, '#5f8f35'), (0.85, '#8f9a4a'), (1, '#a98d55')]), '#3f6a24', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0, 0.12, 0.5, 0)), gloss=0.3, bump=n.bump(n.wave(0.12, 'X', at=n.uv()), 0.0006)))(*n.xyz(n.uv()))); r2 = random.Random(9)
    for k, (cx, cy, m, H) in enumerate(((-ix + 0.150, iy - 0.170, 15, 0.52), (ix - 0.205, iy - 0.075, 11, 0.40))):
        for i in range(m):
            a = r2.uniform(0, TAU); d = r2.uniform(0, 0.045); L = H * r2.uniform(0.6, 1.0); ln = r2.uniform(0.04, 0.30) * L; w = r2.uniform(0.008, 0.012); tw = a + math.pi / 2 + r2.uniform(-0.6, 0.6); bend = r2.random() ** 3 * 0.30
            def blade(U, V, bx=cx + math.cos(a) * d, by=cy + math.sin(a) * d, a=a, L=L, ln=ln, w=w, tw=tw, bend=bend): s = (U - 0.5) * 2 * w * np.clip((1 - V) * 3.2, 0, 1) ** 0.7; o = ln * V ** 2 + bend * L * V ** 5; return bx + np.cos(a) * o + np.cos(tw) * s, by + np.sin(a) * o + np.sin(tw) * s, 0.335 + L * (V - bend * V ** 5 * 0.9)
            grid('bl%d%d' % (k, i), blade, 4, 20, BL, lo=(1, 4), smooth=180)
    FN = mat('fern', make=lambda n: (lambda u, v, w: dict(col=n.mix(n.ramp(n.noise(0.02, 3), [(0.3, '#3f6d24'), (0.7, '#6c9a3b')]), '#8fb054', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0, 0.05, 0.6, 0)), gloss=0.2))(*n.xyz(n.uv())))
    for i in range(9):
        a = math.radians(-160 + i * 34 + (i % 2) * 9); L = 0.23 + 0.03 * math.sin(i * 2.1); bx, by = 0.42, hy + 0.045; ca, sa = math.cos(a), math.sin(a) * 0.62; V3, F3, U3 = [], [], []; m = 13; pt = lambda t: Vector((bx + ca * L * t, by + sa * L * t, 0.503 + 0.17 * math.sin(min(1, t * 1.15) * math.pi * 0.72) * (0.8 + 0.2 * math.sin(i)))); sd = Vector((-math.sin(a), math.cos(a), 0))
        for j in range(m):      # (a frond: leaflets either side of its stalk)
            t = (j + 0.6) / m; p, q = pt(t), pt(t + 0.055); l = 0.050 * math.sin(math.pi * (0.12 + 0.88 * (1 - t)) ** 0.8)
            for s in (-1, 1): e = p + sd * s * l + (q - p) * 1.3 - Vector((0, 0, l * 0.22)); at = len(V3); V3 += [p, q, e]; F3.append((at, at + 1, at + 2)); U3 += [(0.5, 0), (0.6, 0.1), (0.9, 1)]
        same(mesh('fern%d' % i, V3, F3, FN, 180, U3))
    # the heron, on the coping in the corner, watching the fish
    blue = mat('hblue', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.02, 4), [(0.3, '#6d7884'), (0.7, '#98a3ad')]), '#3c4650', n.mul(n.map(ao(n, 0.02), 0.3, 0.9, 1, 0), 0.7)), gloss=0.3, bump=n.bump(n.noise(0.004, 3), 0.0005))); white = mat('hwhite', make=lambda n: dict(col=n.mix('#d5d8d8', '#7d858c', n.map(n.noise(0.012, 4, at=n.scale(n.obj(), (1, 1, 0.3))), 0.5, 0.7, 0, 0.5)), gloss=0.3)); yel = mat('hyel', '#d6ab3c', 0.4); blk = mat('hblk', '#23272b', 0.35)
    for o in [skin('heron', heron, (-0.10, -0.41, 0.46), (0.10, 0.27, 1.02), [blue, white, yel, blk], 200, k=0.004, tris=620)] + heronlegs(mat('hleg', '#6a6650', 0.3)): place(o, (-hx + 0.26, hy + 0.01, 0.4985), (0, 0, 74), 0.79)


# ------------------------------------------------------------------ the neighbour's statues
def stoney(panel=None):
    """weathered cast stone: moss down in the creases and on what faces the sky, lichen, rain marks. panel=(half across, half deep, from, to): a sunk panel on each side of its plinth"""
    def make(n):
        x, y, z = n.xyz(); b = n.noise(0.10, 5, 0.65); f = n.noise(0.009, 5, 0.7); s = n.noise(0.0024, 3); a = ao(n, 0.045, 10); cr = n.map(a, 0.30, 0.82, 1, 0); sky = n.map(up(n), 0.35, 0.9); run = n.noise(0.022, 4, 0.6, at=n.scale(n.obj(), (1, 1, 0.09)))
        c = n.ramp(n.add(n.mul(b, 0.55), n.mul(f, 0.45)), [(0.3, '#7d7e79'), (0.5, '#9a9a95'), (0.72, '#b5b5ad')]); c = n.mix(c, '#5f605a', n.map(run, 0.55, 0.75, 0, 0.45)); c = n.mix(c, '#c3c3ba', n.mul(n.map(a, 0.93, 1.0), 0.22)); c = n.mix(c, '#474740', n.mul(cr, 0.62))
        ms = n.math('MAXIMUM', n.mul(n.map(a, 0.45, 0.88, 1, 0), n.map(n.noise(0.035, 4), 0.36, 0.56)), n.math('MAXIMUM', n.mul(sky, n.map(n.noise(0.06, 5, 0.65), 0.52, 0.64)), n.mul(n.map(z, 0.0, 0.16, 1, 0), n.map(n.noise(0.03, 4), 0.42, 0.6)))); c = n.mix(c, n.ramp(n.noise(0.007, 3), [(0.3, '#47552a'), (0.7, '#76834a')]), n.mul(ms, 0.74)); li = n.mul(n.map(n.voronoi(0.036), 0.05, 0.14, 1, 0), n.map(n.noise(0.10, 2), 0.52, 0.62)); c = n.mix(c, '#d0cfb6', n.mul(li, 0.45)); bp = n.bump(n.add(n.add(n.mul(f, 0.6), n.mul(s, 0.3)), n.mul(ms, 0.45)), 0.0028)
        if panel: w, d, z0, z1 = panel; e = 0.007; inn = lambda v, l: n.map(n.math('ABSOLUTE', v), l - e, l, 1, 0); bp = n.bump(n.math('SUBTRACT', 1.0, n.mul(n.math('MAXIMUM', inn(x, w), inn(y, d)), n.mul(n.map(z, z0, z0 + e), n.map(z, z1 - e, z1, 1, 0)))), 0.010, bp)
        return dict(col=c, gloss=0.07, bump=bp)
    return mat('stone' if not panel else 'plinth', make=make)
def plinth(w, h, d):
    """what it stands on: the same size as ever, with a foot, a sunk panel and a moulded top. Gives how high its top is"""
    p = stoney((w / 2 - 0.040, d / 2 - 0.040, 0.105, h - 0.055)) if h > 0.3 else stoney(); A, B = w / 2, d / 2; loft('plinth', [(z, A + e, B + e, 0.005) for z, e in ((0, 0.026), (0.045, 0.026), (0.050, 0.020), (0.062, 0.006), (0.070, 0.0), (h - 0.034, 0.0), (h - 0.026, 0.007), (h - 0.010, 0.016), (h - 0.004, 0.028), (h, 0.030), (h + 0.035, 0.030), (h + 0.040, 0.025))], p, 3, 0, los=[0, 1, 4, 5, 9, 11]); return h + 0.04
def raised(fn, z): return lambda P: fn(P - (0, 0, z))
def flatrod(P, a, b, r0, r1, k=2.2):
    """a feather: a rod k times wider than it's thick (thin front to back)"""
    return S.rod(P * (1, k, 1), (a[0], a[1] * k, a[2]), (b[0], b[1] * k, b[2]), r0, r1) * 0.55


@thing('statue-meerkat', set='sandybay', tex=256, tris=1350, cage=0.006, view=(22, 12))
def st_meerkat():
    m = stoney()
    def one(turn):
        def fn(P):
            A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod; t = math.radians(turn); q = np.c_[P[:, 0] * math.cos(t) - P[:, 1] * math.sin(t), P[:, 0] * math.sin(t) + P[:, 1] * math.cos(t), P[:, 2]]; Q = np.c_[np.abs(q[:, 0]), q[:, 1:]]
            body = J(0.012, S.path(P, [(0, 0.014, 0.055), (0, 0.008, 0.130), (0, 0.002, 0.205), (0, 0, 0.245)], [0.044, 0.042, 0.031, 0.023]), E(P, (0, -0.016, 0.105), (0.035, 0.032, 0.058))); legs = J(0.008, E(A, (0.032, -0.002, 0.044), (0.022, 0.038, 0.036)), E(A, (0.026, -0.040, 0.010), (0.013, 0.030, 0.0105))); arms = J(0.005, S.path(A, [(0.031, -0.010, 0.200), (0.040, -0.026, 0.158), (0.022, -0.049, 0.126)], [0.0145, 0.0115, 0.0085]), R(A, (0.020, -0.050, 0.128), (0.017, -0.056, 0.106), 0.0085, 0.0055))
            head = J(0.007, E(q, (0, -0.006, 0.262), (0.031, 0.034, 0.029)), R(q, (0, -0.028, 0.257), (0, -0.060, 0.250), 0.0165, 0.0075)); head = S.cut(0.003, head, E(Q, (0.0175, -0.0345, 0.2685), (0.0095, 0.0070, 0.0075))); head = J(0.002, head, S.ball(Q, (0.0165, -0.0310, 0.2680), 0.0058), S.ball(q, (0, -0.0655, 0.2515), 0.0062)); ears = S.cut(0.002, E(Q, (0.031, 0.004, 0.267), (0.007, 0.011, 0.012)), E(Q, (0.035, -0.002, 0.267), (0.005, 0.006, 0.007))); tail = S.path(P, [(0, 0.046, 0.030), (0.010, 0.088, 0.016), (0.042, 0.102, 0.012), (0.070, 0.078, 0.011)], [0.015, 0.012, 0.009, 0.005])
            return J(0.004, body, legs, arms, head, ears, tail) + noise(P * (1, 1, 0.35), 0.012, 4, 2) * 0.0011
        return fn
    for i, (x, y, k, t) in enumerate(((-0.140, 0.010, 0.98, 24), (0.0, -0.006, 1.20, -4), (0.140, 0.012, 1.02, -28))): place(skin('mk%d' % i, one(t), (-0.064, -0.082, -0.008), (0.088, 0.122, 0.302), m, 110, tris=385), (x, y, 0.026), (0, 0, 0), k)
    warp(loft('base', [(0, 0.222, 0.118, 0.06), (0.016, 0.224, 0.120, 0.06), (0.029, 0.212, 0.108, 0.055)], m, 8, 2), lambda P: P + np.c_[noise(P, 0.09, 1, 2), noise(P, 0.09, 2, 2), P[:, 2] * 0] * 0.010)


@thing('statue-cherub', set='sandybay', tex=256, tris=1480, cage=0.007, view=(20, 10))
def st_cherub():
    m = stoney(); Z = plinth(0.26, 0.70, 0.26); g = random.Random(3); curls = []
    while len(curls) < 46:
        v = Vector((g.gauss(0, 1), g.gauss(0, 1), g.gauss(0, 1))).normalized()
        if (v.y < -0.15 and v.z < 0.55) or v.z < -0.45: continue
        curls.append(((v.x * 0.053, 0.0 + v.y * 0.053, 0.293 + v.z * 0.056), g.uniform(0.0095, 0.0135)))
    def fn(P):
        A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod
        legs = J(0.008, S.path(A, [(0.025, 0.004, 0.128), (0.034, -0.008, 0.078), (0.031, 0.004, 0.046), (0.030, 0.002, 0.018)], [0.033, 0.0245, 0.0215, 0.0145]), E(A, (0.033, -0.014, 0.0105), (0.0155, 0.027, 0.0115))); body = J(0.016, E(P, (0, -0.006, 0.158), (0.052, 0.047, 0.050)), E(P, (0, 0.002, 0.208), (0.047, 0.037, 0.038)), E(A, (0.022, 0.024, 0.128), (0.029, 0.026, 0.029))); body = S.cut(0.003, body, S.ball(P, (0, -0.0535, 0.152), 0.0045))
        neck = R(P, (0, 0.002, 0.225), (0, 0, 0.255), 0.021); face = J(0.010, E(P, (0, 0, 0.292), (0.050, 0.050, 0.054)), E(A, (0.024, -0.030, 0.276), (0.022, 0.020, 0.019)), E(P, (0, -0.036, 0.255), (0.015, 0.013, 0.011))); face = S.cut(0.004, face, E(A, (0.0190, -0.0510, 0.2985), (0.0115, 0.0075, 0.0075))); face = J(0.0025, face, E(A, (0.0185, -0.0435, 0.2975), (0.0085, 0.0065, 0.0065)), J(0.004, S.ball(P, (0, -0.0565, 0.2850), 0.0072), R(P, (0, -0.050, 0.302), (0, -0.054, 0.288), 0.0045, 0.0055)), S.path(P, [(-0.0110, -0.0500, 0.2690), (0, -0.0530, 0.2665), (0.0110, -0.0500, 0.2690)], 0.0036), E(A, (0.049, 0.002, 0.288), (0.007, 0.010, 0.014)))
        hair = J(0.003, *[S.ball(P, c, r) for c, r in curls]); arms = J(0.006, S.path(A, [(0.044, 0.004, 0.222), (0.082, 0.0, 0.252), (0.090, -0.004, 0.298), (0.064, -0.008, 0.374)], [0.021, 0.0185, 0.0160, 0.0115]), E(A, (0.058, -0.010, 0.391), (0.012, 0.016, 0.018)))
        sash = J(0.003, *[S.path(P, [(0.050, -0.026, 0.166 + d), (0.018, -0.052, 0.142 + d), (-0.024, -0.050, 0.124 + d), (-0.054, -0.012, 0.118 + d), (-0.044, 0.034, 0.128 + d), (0.010, 0.050, 0.146 + d), (0.054, 0.016, 0.164 + d), (0.050, -0.026, 0.166 + d)], 0.0085) for d in (-0.008, 0.006)], R(P, (0.052, -0.026, 0.160), (0.060, -0.030, 0.082), 0.013, 0.017), R(P, (0.044, -0.034, 0.158), (0.044, -0.042, 0.092), 0.010, 0.012)); W = []
        for i in range(8): t = i / 7; W.append(flatrod(A, (0.030 + 0.050 * t, 0.048 + 0.010 * t, 0.218 + 0.055 * t), (0.050 + 0.090 * t, 0.070, 0.108 + 0.150 * t ** 0.8), 0.0165, 0.0095))
        for i in range(5): t = i / 4; W.append(flatrod(A, (0.026 + 0.050 * t, 0.042 + 0.010 * t, 0.226 + 0.052 * t), (0.048 + 0.062 * t, 0.057, 0.166 + 0.105 * t), 0.0155, 0.0095))
        W.append(S.path(A, [(0.018, 0.036, 0.215), (0.050, 0.050, 0.262), (0.092, 0.058, 0.282), (0.120, 0.062, 0.262)], [0.016, 0.0155, 0.0135, 0.008])); return J(0.0035, J(0.008, legs, body, neck), face, hair, arms, sash, J(0.0018, *W))
    skin('cherub', raised(fn, Z), (-0.158, -0.074, Z - 0.012), (0.158, 0.092, Z + 0.420), m, 200, tris=1120); B = lambda L: [(r, Z + z) for r, z in L]
    o = light(lathe('bowl', B([(0, 0.350), (0.026, 0.350), (0.030, 0.358), (0.022, 0.368), (0.038, 0.386), (0.060, 0.412), (0.066, 0.434), (0.074, 0.440), (0.073, 0.448), (0.062, 0.446), (0.050, 0.424), (0, 0.414)]), m, 72, None), lathe('bowl_lo', B([(0.028, 0.350), (0.023, 0.368), (0.060, 0.412), (0.074, 0.440), (0.073, 0.448), (0.050, 0.424), (0, 0.414)]), m, 14, None)); puff(o, lambda P, N: 0.0022 * np.cos(np.arctan2(P[:, 0], P[:, 1]) * 16) * ((P[:, 2] > Z + 0.375) & (P[:, 2] < Z + 0.432) & (N[:, 2] < 0.3)))


@thing('statue-lion', set='sandybay', tex=256, tris=1500, cage=0.009, view=(32, 12))
def st_lion():
    m = stoney(); Z = plinth(0.42, 0.50, 0.80); g = random.Random(6); LK = []; mc, mr = (0, -0.166, 0.383), (0.148, 0.122, 0.172)
    on = lambda a, f, up: tuple(c + r * q for c, r, q in zip(mc, [k + up for k in mr], (math.cos(a) * math.sin(f), -math.cos(f), math.sin(a) * math.sin(f))))
    for ring, (f0, f1, nn, w) in enumerate(((44, 80, 15, 0.0205), (62, 104, 17, 0.0235), (88, 130, 16, 0.0245), (114, 152, 12, 0.0235))):      # (its mane: rows of locks lying back over one another)
        for i in range(nn):
            a = -math.pi / 2 + (i + 0.5 * (ring % 2)) / nn * TAU; j = g.uniform(-0.10, 0.10) + 0.10 * math.cos(a); F = [math.radians(f0 + (f1 - f0) * t) for t in (0, 0.35, 0.7, 1)]; LK.append(([on(a, F[0], 0.0), on(a + j * 0.5, F[1], 0.010), on(a + j, F[2], 0.012), on(a + j * 2.4, F[3], 0.006)], [w * 0.75, w, w * 0.85, w * 0.30]))
    def fn(P):
        A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod
        body = J(0.045, E(P, (0, 0.080, 0.178), (0.140, 0.290, 0.150)), E(P, (0, -0.160, 0.235), (0.140, 0.140, 0.180)), E(P, (0, 0.26, 0.175), (0.150, 0.130, 0.140))); hind = J(0.018, E(A, (0.130, 0.240, 0.115), (0.062, 0.145, 0.115), (10, 0, 0)), R(A, (0.168, 0.290, 0.040), (0.166, 0.085, 0.034), 0.040, 0.034), E(A, (0.165, 0.065, 0.032), (0.038, 0.045, 0.032))); fore = J(0.012, R(A, (0.095, -0.080, 0.090), (0.092, -0.200, 0.055), 0.066, 0.052), R(A, (0.092, -0.200, 0.052), (0.090, -0.350, 0.044), 0.050, 0.042), E(A, (0.090, -0.368, 0.040), (0.050, 0.050, 0.040)))
        for x in (0.072, 0.090, 0.108): fore = S.cut(0.004, fore, R(A, (x, -0.430, 0.034), (x, -0.395, 0.070), 0.0045))
        ribs = 0.003 * np.sin(P[:, 1] * TAU / 0.055) * np.exp(-((P[:, 1] - 0.04) / 0.09) ** 2) * (P[:, 2] > 0.1); tail = J(0.01, S.path(P, [(0.02, 0.372, 0.120), (0.12, 0.385, 0.045), (0.196, 0.330, 0.024), (0.218, 0.200, 0.020), (0.214, 0.090, 0.022)], [0.022, 0.018, 0.0155, 0.0145, 0.0130]), E(P, (0.212, 0.035, 0.026), (0.020, 0.050, 0.024)))
        head = J(0.018, E(P, (0, -0.270, 0.400), (0.090, 0.095, 0.098)), E(P, (0, -0.300, 0.440), (0.066, 0.062, 0.046)), R(P, (0, -0.330, 0.435), (0, -0.392, 0.392), 0.030, 0.024)); muz = J(0.010, E(A, (0.024, -0.388, 0.366), (0.030, 0.034, 0.026)), E(P, (0, -0.372, 0.336), (0.028, 0.032, 0.020))); nose = J(0.004, E(P, (0, -0.416, 0.390), (0.020, 0.012, 0.012)), R(P, (0, -0.420, 0.385), (0, -0.420, 0.362), 0.004)); brow = R(A, (0.018, -0.366, 0.444), (0.060, -0.336, 0.446), 0.013, 0.010); head = J(0.008, head, muz, brow); head = S.cut(0.004, head, E(A, (0.038, -0.362, 0.424), (0.018, 0.012, 0.010))); head = J(0.002, head, S.ball(A, (0.037, -0.349, 0.4235), 0.0125), nose); head = S.cut(0.003, head, S.path(A, [(0, -0.424, 0.357), (0.026, -0.414, 0.350), (0.048, -0.386, 0.356)], 0.0036))
        ears = S.cut(0.004, E(A, (0.084, -0.268, 0.494), (0.030, 0.018, 0.031), (0, 24, 0)), E(A, (0.086, -0.286, 0.494), (0.017, 0.012, 0.018), (0, 24, 0))); mane = J(0.0045, E(P, mc, mr), *[S.path(P, *k) for k in LK]); return J(0.0045, J(0.014, body, hind, fore) + ribs, tail, J(0.004, head, ears, mane))
    skin('lion', raised(fn, Z), (-0.25, -0.445, Z - 0.022), (0.25, 0.420, Z + 0.600), m, 180, tris=1440)


@thing('statue-heron', set='sandybay', tex=256, tris=1250, cage=0.006, view=(38, 8))
def st_heron():
    m = stoney()
    for q in [skin('heron', lambda P: S.join(0.004, *heron(P)), (-0.10, -0.41, 0.46), (0.10, 0.27, 1.02), m, 220, tris=760)] + heronlegs(m): place(q, (0, 0, 0.030))
    b = ball('rock', 0.150, m, (0, 0.012, 0.0), (1, 1.05, 0.28), sub=5, lo=2); puff(b, lambda p, n: noise(p, 0.10, 2, 3) * 0.012); warp(b, lambda P: np.c_[P[:, :2], np.clip(P[:, 2], 0, 0.036)])


@thing('statue-eagle', set='sandybay', tex=256, tris=1500, cage=0.008, view=(18, 6))
def st_eagle():
    m = stoney(); Z = plinth(0.36, 0.90, 0.36)
    def fn(P):
        A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod; body = J(0.02, S.path(P, [(0, 0.040, 0.085), (0, 0.010, 0.165), (0, -0.008, 0.245), (0, -0.018, 0.290)], [0.050, 0.074, 0.056, 0.036]), E(P, (0, -0.030, 0.185), (0.056, 0.050, 0.068))); body = body + np.sin(P[:, 2] * TAU / 0.026 + 1.5 * np.sin(A[:, 0] * TAU / 0.030)) * 0.0024 * (P[:, 2] > 0.09) * (P[:, 2] < 0.28)
        leg = J(0.008, E(A, (0.040, -0.004, 0.088), (0.031, 0.034, 0.050)), R(A, (0.040, -0.010, 0.060), (0.040, -0.014, 0.034), 0.015, 0.013), *[S.path(A, [(0.040, -0.014, 0.032), (0.040 + math.sin(t) * 0.034, -0.014 - math.cos(t) * 0.040, 0.030), (0.040 + math.sin(t) * 0.046, -0.014 - math.cos(t) * 0.056, 0.014)], [0.0115, 0.0100, 0.0040]) for t in (-0.55, 0.0, 0.55, math.pi)])
        P0, A0, hk, ht = P, A, 1.22, math.radians(48); q = (P - (0, -0.022, 0.300)) / hk; P = np.c_[q[:, 0] * math.cos(ht) + q[:, 1] * math.sin(ht), -q[:, 0] * math.sin(ht) + q[:, 1] * math.cos(ht) - 0.026, q[:, 2] + 0.300]; A = np.c_[np.abs(P[:, 0]), P[:, 1:]]      # (its head's turned to one side)
        head = J(0.008, E(P, (0, -0.026, 0.322), (0.036, 0.047, 0.036)), R(A, (0.010, -0.062, 0.340), (0.032, -0.034, 0.342), 0.0085, 0.006)); head = S.cut(0.003, head, E(A, (0.030, -0.052, 0.330), (0.008, 0.010, 0.006))); beak = J(0.004, S.path(P, [(0, -0.062, 0.322), (0, -0.092, 0.320), (0, -0.110, 0.306), (0, -0.111, 0.286)], [0.0185, 0.0150, 0.0095, 0.0028]), R(P, (0, -0.062, 0.308), (0, -0.092, 0.304), 0.012, 0.005)); head = J(0.003, head, beak, S.ball(A, (0.0275, -0.0500, 0.3300), 0.0065), *[R(A, (0.008 + 0.012 * i, 0.002 + 0.006 * i, 0.335 - 0.022 * i), (0.008 + 0.014 * i, 0.034, 0.278 - 0.016 * i), 0.009, 0.004) for i in range(3)]) * hk; P, A = P0, A0
        tail = J(0.002, *[R(P, (x * 0.4, 0.052, 0.095), (x, 0.145, 0.030 - abs(x) * 0.05), 0.017, 0.013) for x in (-0.056, -0.028, 0, 0.028, 0.056)]); W = [S.path(A, [(0.040, 0.004, 0.258), (0.120, 0.002, 0.306), (0.215, 0.0, 0.352), (0.305, 0.004, 0.374)], [0.034, 0.029, 0.024, 0.0175])]
        for i in range(8): t = i / 7; a = math.radians(12 - 74 * t); L = 0.232 - 0.055 * t; s = (0.298 - 0.034 * t, 0.010 + 0.004 * t, 0.372 - 0.018 * t); W.append(flatrod(A, s, (s[0] + math.cos(a) * L, 0.030, s[2] + math.sin(a) * L), 0.0205, 0.0125))      # (the long ones at the tip, the ones under the arm, and a row of short ones over them)
        for i in range(8): t = i / 7; s = (0.262 - 0.205 * t, 0.012, 0.352 - 0.090 * t); W.append(flatrod(A, s, (s[0] + 0.060 - 0.040 * t, 0.028, s[2] - 0.178 + 0.035 * t), 0.0215, 0.0135))
        for i in range(10): t = i / 9; s = (0.315 - 0.260 * t, -0.006, 0.372 - 0.105 * t); W.append(flatrod(A, s, (s[0] + 0.056 - 0.045 * t, 0.004, s[2] - 0.084 + 0.010 * t), 0.0185, 0.0110))
        return J(0.004, J(0.010, body, leg), head, tail, J(0.0022, *W))
    skin('eagle', raised(fn, Z), (-0.56, -0.130, Z - 0.012), (0.56, 0.175, Z + 0.455), m, 270, tris=1370); puff(ball('perch', 0.105, m, (0, 0.0, Z), (1.05, 0.95, 0.32), sub=5, lo=2), lambda p, n: noise(p, 0.07, 2, 3) * 0.010)


@thing('statue-buddha', set='sandybay', tex=256, tris=1500, cage=0.009, view=(20, 10))
def st_buddha():
    m = stoney(); Z = plinth(0.60, 0.25, 0.50); CU = []
    for i in range(9):      # (rows of little curls over his head)
        e = math.radians(4 + i * 10.5); k = max(1, int(round(math.cos(e) * 26)))
        for j in range(k):
            a = (j + 0.5 * (i % 2)) / k * TAU; v = (math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))
            if v[1] < -0.30 and v[2] < 0.52 - 0.25 * abs(v[0]): continue
            CU.append((v[0] * 0.094, 0.012 + v[1] * 0.100, 0.612 + v[2] * 0.108))
    BUN = [(math.cos(a) * 0.040 * math.cos(e), 0.028 + math.sin(a) * 0.040 * math.cos(e), 0.730 + math.sin(e) * 0.040) for e, k in ((0.35, 10), (0.95, 6), (1.5, 1)) for a in [j / k * TAU for j in range(k)]]
    def fn(P):
        A = np.c_[np.abs(P[:, 0]), P[:, 1:]]; J, E, R = S.join, S.egg, S.rod
        legs = J(0.016, S.path(P, [(-0.110, 0.040, 0.085), (-0.262, -0.060, 0.070), (-0.225, -0.135, 0.062), (0.060, -0.182, 0.062)], [0.092, 0.070, 0.062, 0.050]), S.path(P, [(0.110, 0.040, 0.085), (0.262, -0.060, 0.070), (0.225, -0.130, 0.072), (-0.040, -0.168, 0.092)], [0.092, 0.070, 0.062, 0.046]), E(P, (0, 0.030, 0.070), (0.230, 0.170, 0.080))); hem = E(P, (0, -0.120, 0.016), (0.265, 0.105, 0.026)); torso = J(0.03, E(P, (0, 0.040, 0.215), (0.138, 0.112, 0.150)), E(P, (0, 0.034, 0.355), (0.150, 0.098, 0.110)), E(A, (0.135, 0.042, 0.412), (0.060, 0.062, 0.054)), E(A, (0.062, 0.036, 0.452), (0.080, 0.052, 0.040), (0, 24, 0)), R(P, (0, 0.03, 0.43), (0, 0.022, 0.52), 0.062, 0.053))
        arms = J(0.012, S.path(A, [(0.168, 0.044, 0.402), (0.212, 0.020, 0.275), (0.196, -0.040, 0.190), (0.088, -0.130, 0.150)], [0.056, 0.052, 0.047, 0.034])); hands = J(0.005, E(P, (0.006, -0.158, 0.138), (0.078, 0.042, 0.021), (0, 6, 0)), E(P, (-0.006, -0.166, 0.162), (0.074, 0.040, 0.019), (0, -6, 0)), S.path(A, [(0.050, -0.158, 0.168), (0.026, -0.172, 0.182), (0.0, -0.174, 0.186)], [0.013, 0.011, 0.009]))
        # his robe: folds falling from his left shoulder, across him and over his arms and knees
        d = np.linalg.norm((P - (0.150, -0.02, 0.44)) * (1.0, 0.7, 1.0), axis=1); rb = np.clip((P[:, 0] + 0.105 + (P[:, 2] - 0.43) * 0.55) / 0.02, 0, 1) * (P[:, 2] < 0.47); fold = -0.0052 * np.abs(np.sin(d * math.pi / 0.043)) * rb; edge = S.path(P, [(0.105, -0.050, 0.462), (0.040, -0.082, 0.400), (-0.045, -0.084, 0.310), (-0.110, -0.062, 0.215)], 0.0095); lf = -0.0050 * np.abs(np.sin((A[:, 0] * 0.8 + P[:, 1] * 0.8) * math.pi / 0.046)) * (P[:, 2] < 0.17); body = J(0.004, J(0.012, torso + fold, arms + fold * 0.8, legs + lf, hem), edge, hands)
        face = J(0.014, E(P, (0, 0.010, 0.610), (0.088, 0.094, 0.104)), E(P, (0, -0.030, 0.560), (0.055, 0.054, 0.046)), E(A, (0.040, -0.046, 0.585), (0.034, 0.030, 0.030))); lid = E(A, (0.034, -0.0735, 0.6200), (0.0205, 0.0130, 0.0100), (0, 8, 0)); face = J(0.004, face, S.path(A, [(0.012, -0.086, 0.6330), (0.034, -0.084, 0.6430), (0.060, -0.066, 0.6360)], 0.0050), J(0.006, R(P, (0, -0.085, 0.632), (0, -0.098, 0.595), 0.0075, 0.0105), S.ball(A, (0.010, -0.092, 0.5935), 0.0075))); face = J(0.0018, face, lid); face = S.cut(0.0022, face, S.path(A, [(0.016, -0.0890, 0.6155), (0.034, -0.0895, 0.6125), (0.053, -0.0790, 0.6160)], 0.0026)); mouth = J(0.002, S.path(A, [(0, -0.0905, 0.5710), (0.012, -0.0890, 0.5735), (0.026, -0.0800, 0.5745)], [0.0065, 0.0055, 0.0030]), S.path(A, [(0, -0.0890, 0.5620), (0.016, -0.0850, 0.5650)], [0.0070, 0.0045]))
        ears = S.cut(0.003, J(0.004, E(A, (0.090, 0.010, 0.615), (0.012, 0.018, 0.032)), R(A, (0.091, 0.006, 0.590), (0.089, 0.002, 0.540), 0.011, 0.012)), R(A, (0.103, 0.004, 0.625), (0.101, -0.002, 0.550), 0.0055)); hair = J(0.0025, E(P, (0, 0.014, 0.622), (0.093, 0.099, 0.100)) + np.where((P[:, 1] < -0.02) & (P[:, 2] < 0.668), 0.03, 0), S.ball(P, (0, 0.028, 0.728), 0.043), *[S.ball(P, c, 0.0125) for c in CU], *[S.ball(P, c, 0.0110) for c in BUN]); return J(0.004, body, J(0.0025, face, mouth, ears, hair, S.ball(P, (0, -0.0835, 0.6540), 0.0055)))
    skin('buddha', raised(fn, Z), (-0.350, -0.250, Z - 0.030), (0.350, 0.225, Z + 0.800), m, 190, tris=1440, near=0.032)


@thing('statue-planter', set='sandybay', tex=256, tris=1300, cage=0.010, view=(20, 12))
def st_planter():
    m = stoney(); Z = plinth(0.32, 0.60, 0.32); prof = [(r, z + Z) for r, z in ((0, 0), (0.085, 0), (0.088, 0.010), (0.066, 0.022), (0.052, 0.036), (0.056, 0.046), (0.066, 0.050), (0.110, 0.064), (0.152, 0.092), (0.176, 0.130), (0.184, 0.168), (0.186, 0.190), (0.200, 0.200), (0.222, 0.212), (0.230, 0.222), (0.229, 0.236), (0.216, 0.240), (0.204, 0.230), (0, 0.222))]
    o = light(lathe('urn', prof, m, 160, None, smooth=60), lathe('urn_lo', [prof[i] for i in (1, 4, 6, 8, 10, 11, 14, 15, 17, 18)], m, 18, None, smooth=60))
    def flutes(P, N): a = np.arctan2(P[:, 0], P[:, 1]); h = P[:, 2] - Z; r = np.hypot(P[:, 0], P[:, 1]); return np.where((h > 0.052) & (h < 0.182) & (r > 0.05), 0.0050 * np.abs(np.cos(a * 10)) ** 0.6 - 0.002, 0) + np.where((h > 0.205) & (h < 0.236) & (N[:, 2] < 0.6) & (r > 0.205), 0.0040 * np.abs(np.cos(a * 18)) ** 0.7, 0)
    puff(o, flutes)
    def leafy(n): r = n.xyz(n.voronoi(0.016, out='Color'))[0]; d = n.voronoi(0.016); a = n.map(ao(n, 0.03, 8), 0.2, 0.85); c = n.ramp(n.add(n.mul(r, 0.7), n.mul(n.noise(0.05, 3), 0.3)), [(0.2, '#234a1c'), (0.5, '#35662a'), (0.85, '#5b8a3a')]); return dict(col=n.mix('#0f1f0c', c, n.mul(n.map(d, 0.25, 0.75, 1, 0.25), n.map(a, 0, 1, 0.3, 1))), gloss=0.35, bump=n.bump(n.math('SUBTRACT', 1.0, d), 0.010))
    b = ball('bush', 0.196, mat('box', make=leafy), (0, 0, Z + 0.362), (1.0, 1.0, 0.98), sub=6, lo=3); puff(b, lambda p, n: noise(p, 0.075, 4, 3) * 0.018 + noise(p, 0.020, 7, 2) * 0.010); g = np.random.default_rng(5); puff(LOW[b.name], lambda p, n: noise(p, 0.075, 4, 3) * 0.018 + g.uniform(-0.004, 0.006, len(p))); V, F, U = [], [], []
    for p, k in scatter(b, 110, 8):      # (sprigs standing out from it, so it isn't a ball)
        t = Matrix.Rotation(g.uniform(0, TAU), 3, k) @ k.orthogonal().normalized(); s = k.cross(t); w, l = g.uniform(0.007, 0.011), g.uniform(0.020, 0.032); d = (k * 0.75 + t * 0.66).normalized(); at = len(V); p = p - k * 0.006; V += [p, p + d * l * 0.5 + s * w, p + d * l, p + d * l * 0.5 - s * w]; F.append((at, at + 1, at + 2, at + 3)); U += [(0.5, 0), (1, 0.5), (0.5, 1), (0, 0.5)]
    same(mesh('sprigs', V, F, mat('sprig', make=lambda n: dict(col=n.ramp(n.noise(0.03, 3), [(0.3, '#2f5f25'), (0.7, '#649640')]), gloss=0.35), texel=0.8), 180, U)); lathe('soil', [(0.206, Z + 0.226), (0, Z + 0.226)], mat('soil', '#2c2118', 0.05), 18, None)


@thing('statue-fountain', set='sandybay', tex=256, tris=1500, cage=0.010, view=(20, 20))
def st_fountain():
    m = stoney(); ang = lambda P: np.arctan2(P[:, 0], P[:, 1])
    def turned(nm, prof, seg, lo, keep, fl=None):
        o = light(lathe(nm, prof, m, seg, None, smooth=50), lathe(nm + '_lo', [prof[i] for i in keep], m, lo, None, smooth=50)); return puff(o, fl) if fl else o
    turned('pool', [(0, 0), (0.640, 0), (0.650, 0.012), (0.650, 0.045), (0.632, 0.056), (0.606, 0.070), (0.600, 0.085), (0.602, 0.220), (0.612, 0.236), (0.640, 0.250), (0.650, 0.262), (0.650, 0.292), (0.642, 0.302), (0.570, 0.302), (0.560, 0.294), (0.556, 0.200)], 200, 26, (1, 3, 6, 7, 10, 12, 13, 15), lambda P, N: np.where((P[:, 2] > 0.09) & (P[:, 2] < 0.215) & (np.hypot(P[:, 0], P[:, 1]) > 0.58), 0.006 * np.abs(np.sin(ang(P) * 14)) ** 0.5 - 0.003, 0))
    turned('stem', [(0.150, 0.150), (0.150, 0.300), (0.140, 0.316), (0.100, 0.330), (0.082, 0.352), (0.092, 0.374), (0.080, 0.392), (0.062, 0.430), (0.066, 0.520), (0.092, 0.620), (0.098, 0.670), (0.078, 0.730), (0.052, 0.790), (0.056, 0.812), (0.076, 0.826), (0.072, 0.846), (0.090, 0.862)], 96, 12, (0, 1, 3, 5, 7, 8, 10, 12, 14, 16), lambda P, N: np.where((P[:, 2] > 0.44) & (P[:, 2] < 0.77), 0.0045 * np.abs(np.cos(ang(P) * 6)) ** 0.5 - 0.002, 0))
    turned('bowl', [(0.060, 0.850), (0.150, 0.868), (0.230, 0.896), (0.292, 0.932), (0.312, 0.952), (0.326, 0.958), (0.328, 0.972), (0.318, 0.980), (0.290, 0.978), (0.276, 0.962), (0.262, 0.930)], 160, 20, (0, 2, 4, 5, 7, 8, 10), lambda P, N: np.where((N[:, 2] < -0.2) & (P[:, 2] < 0.945), 0.0055 * np.abs(np.cos(ang(P) * 12)) ** 0.5, 0))
    turned('stem2', [(0.070, 0.940), (0.066, 0.975), (0.046, 0.992), (0.036, 1.020), (0.052, 1.070), (0.056, 1.110), (0.038, 1.170), (0.032, 1.205), (0.046, 1.220), (0.060, 1.234)], 72, 10, (0, 1, 3, 5, 7, 9)); turned('bowl2', [(0.040, 1.228), (0.090, 1.240), (0.140, 1.268), (0.158, 1.284), (0.166, 1.290), (0.164, 1.302), (0.146, 1.302), (0.134, 1.290)], 120, 16, (0, 2, 4, 5, 6, 7), lambda P, N: np.where(N[:, 2] < -0.2, 0.003 * np.abs(np.cos(ang(P) * 8)) ** 0.5, 0))
    turned('pine', [(0.034, 1.285), (0.030, 1.306), (0.050, 1.325), (0.062, 1.352), (0.058, 1.384), (0.040, 1.412), (0.018, 1.430), (0, 1.436)], 96, 12, (0, 1, 3, 4, 5, 7), lambda P, N: np.where(P[:, 2] > 1.31, 0.005 * np.abs(np.sin(ang(P) * 5 + (P[:, 2] - 1.3) * 60)) * np.abs(np.sin(ang(P) * 5 - (P[:, 2] - 1.3) * 60)), 0))
    wt = mat('water', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.12, 4), [(0.3, '#5f8b93'), (0.7, '#8ab8cc')]), '#c3dde4', n.map(n.noise(0.03, 3), 0.6, 0.75, 0, 0.5)), gloss=0.92, bump=n.bump(n.noise(0.05, 3), 0.004)))
    for nm, r, z, k in (('w1', 0.560, 0.270, 24), ('w2', 0.284, 0.968, 18), ('w3', 0.140, 1.294, 14)): lathe(nm, [(r, z), (0, z)], wt, k, None)


# ------------------------------------------------------------------ Sandy Bay's shed doors (sandybay_garden.js shedDoor swings it): boarded, ledged and braced, tee hinges, a bolt and a padlock.
# The hinge line's at x = 0, the leaf goes off to the left of it (from outside), its middle's at y = 0, its bottom's z = 0. (Nothing in front of the boards where the sign hangs: 1.25 to 1.45 up)
@thing('shed-door', set='sandybay', tex=512, tris=900, cage=0.010, view=(24, 8), origin=(0, 0, 0))
def shed_door():
    W, H, w = 0.80, 1.78, 0.80 / 6
    def boards(n):
        x, y, z = n.xyz(); g = n.wave(0.030, 'X', 7, 4, at=n.vec(n.add(x, n.mul(n.noise(0.3, 2), 0.05)), y, n.mul(z, 0.12))); f = n.noise(0.004, 3, at=n.scale(n.obj(), (1, 1, 0.06))); b = n.noise(0.14, 4); r = n.xyz(n.voronoi(w, out='Color', at=n.vec(n.add(x, 5.0), 0.0, 0.0)))[0]
        c = n.ramp(n.add(n.mul(b, 0.6), n.mul(f, 0.4)), [(0.3, '#4c5156'), (0.55, '#575c62'), (0.8, '#666b71')]); c = n.mix(c, '#4a4f54', n.mul(g, 0.22)); lo = n.map(z, 0.0, 0.30, 1, 0); c = n.mix(c, '#5e5a4e', n.mul(lo, n.map(n.noise(0.03, 5), 0.42, 0.72, 0.05, 0.6))); c = n.mix(c, '#23262a', n.mul(n.map(ao(n, 0.02), 0.35, 0.95, 1, 0), 0.6)); c = n.mix(c, '#8f8468', n.map(n.noise(0.010, 4, 0.7), 0.72, 0.78, 0, 0.5))
        return dict(col=c, gloss=n.map(b, 0.3, 0.7, 0.30, 0.18), bump=n.bump(n.add(n.mul(g, 0.5), f), 0.0009))
    P = mat('boards', make=boards); bk = mat('black iron', make=lambda n: dict(col=n.mix('#1a1b1d', '#5a4030', n.map(n.noise(0.008, 4), 0.62, 0.78, 0, 0.55)), gloss=0.35, bump=n.bump(n.noise(0.003, 3), 0.0003))); zn = steel('zinc', '#a2a6aa', 0.5); br = steel('brass', '#b99b4e', 0.6); dk = mat('dark', '#0c0c0d', 0.1)
    for i in range(6): b = box('board%d' % i, (w - 0.0016, 0.026, H), P, (-W + (i + 0.5) * w, -0.0095, H / 2), r=0.0045, seg=3, lo=0); onto(b) if i else None
    q = box('leaf_lo', (W, 0.026, H), P, (-W / 2, -0.0095, H / 2)); bpy.data.objects.remove(LOW['board0']); light(bpy.data.objects['board0'], q)
    for i, z in enumerate((0.25, 0.89, 1.53)): box('ledge%d' % i, (0.74, 0.019, 0.105), P, (-W / 2, 0.0130, z), r=0.003, seg=2, lo=0)
    for i, z in enumerate((0.57, 1.21)): h = 0.64 - 0.105; L = math.hypot(0.60, h); box('brace%d' % i, (L, 0.0185, 0.085), P, (-W / 2, 0.0127, z), (0, -math.degrees(math.atan2(h, 0.60)) * -1, 0), 0.003, 2, 0)
    screw = lambda nm, x, y, z, m, s=-1: (onto(cyl(nm, 0.0048, 0.0038, 0.0016, m, (x, y, z), (90 if s < 0 else -90, 0, 0), 20, bevel=0.0006)), onto(box(nm + 's', (0.0075, 0.0012, 0.0013), dk, (x, y + s * 0.0014, z), (0, (x * 9000) % 90, 0))))
    for j, z in enumerate((0.25, 1.60)):      # (the tee hinges)
        o = slab('strap%d' % j, [(-0.002, -0.021), (-0.002, 0.021), (-0.06, 0.018), (-0.30, 0.0095), (-0.330, 0.016), (-0.350, 0.012), (-0.360, 0.0), (-0.350, -0.012), (-0.330, -0.016), (-0.30, -0.0095), (-0.06, -0.018)], 0.0030, bk, (0, -0.0240, z), bevel=0.0008, seg=2, lo=0); rod('pin%d' % j, (0.002, -0.0235, z - 0.034), (0.002, -0.0235, z + 0.034), 0.0070, bk, lo=6)
        for i, x in enumerate((-0.035, -0.11, -0.20, -0.335)): screw('hs%d%d' % (j, i), x, -0.0255, z, bk)
        for i in (-1, 1): onto(tube('kn%d%d' % (j, i), [(0.002, -0.0235, z + i * 0.0115 - 0.0008), (0.002, -0.0235, z + i * 0.0115 + 0.0008)], 0.0073, dk, 16, n=1))
    # the bolt, shot back, and its padlock hanging open on the staple
    x0, z0 = -0.70, 1.0; box('plate', (0.140, 0.003, 0.046), zn, (x0, -0.0240, z0), r=0.0012, seg=2, lo=0); rod('bolt', (x0 - 0.052, -0.0335, z0), (x0 + 0.074, -0.0335, z0), 0.0062, zn, lo=7); tube('knob', [(x0 + 0.020, -0.0335, z0), (x0 + 0.020, -0.050, z0 - 0.003), (x0 + 0.020, -0.0535, z0 - 0.012)], [0.0045, 0.0045, 0.0062], zn, 12, 5, 4, 1)
    for i, x in enumerate((x0 - 0.045, x0 + 0.050)): same(ribbon('keep%d' % i, [(x, -0.0255, z0 - 0.017), (x, -0.0265, z0 - 0.010), (x, -0.0380, z0 - 0.0075), (x, -0.0415, z0), (x, -0.0380, z0 + 0.0075), (x, -0.0265, z0 + 0.010), (x, -0.0255, z0 + 0.017)], 0.016, zn, up=(1, 0, 0), n=1, thick=0.0014))
    for i, (dx, dz) in enumerate(((-0.062, 0.016), (-0.062, -0.016), (0.0, 0.016), (0.0, -0.016), (0.063, 0.016), (0.063, -0.016))): screw('bs%d' % i, x0 + dx, -0.0255, z0 + dz, zn)
    xs, zs = x0 - 0.045, 0.956; tube('staple', [(xs, -0.0230, zs + 0.012), (xs, -0.036, zs + 0.012), (xs, -0.0385, zs + 0.004), (xs, -0.036, zs - 0.004), (xs, -0.0230, zs - 0.004)], 0.0022, zn, 10, 4, 5, 1); box('staple plate', (0.030, 0.0025, 0.030), zn, (xs, -0.0236, zs + 0.004), r=0.001, seg=2, lo=0)
    tube('shackle', [(xs - 0.011, -0.037, zs - 0.036), (xs - 0.011, -0.037, zs - 0.012), (xs - 0.007, -0.0355, zs - 0.001), (xs, -0.034, zs + 0.002), (xs + 0.007, -0.0355, zs - 0.001), (xs + 0.011, -0.037, zs - 0.012), (xs + 0.011, -0.037, zs - 0.020)], 0.0030, zn, 12, 5, 5, 1); box('padlock', (0.038, 0.014, 0.032), br, (xs - 0.001, -0.0385, zs - 0.050), (0, 4, 0), 0.0035, lo=1); onto(cyl('keyhole', 0.0045, 0.0045, 0.0012, dk, (xs - 0.001, -0.0455, zs - 0.052), (90, 0, 0), 20))
    # inside: a pull handle
    tube('pull', bent([(x0, 0.020, 0.93), (x0, 0.050, 0.93), (x0, 0.050, 1.07), (x0, 0.020, 1.07)], 0.014, 3), 0.0055, bk, 12, 6, 1, 1)
    for i, z in enumerate((0.93, 1.07)): cyl('rose%d' % i, 0.016, 0.014, 0.004, bk, (x0, 0.0035, z), (-90, 0, 0), 32, 8)


if __name__ == '__main__': make()
