# THE TITLE'S PICTURE, for phones and computers: Nan's at dusk in the snow with the tree lit (hall.py's tree, wreath and garland, out of doors)
# python title.py tall|wide <out> <wide px> <high px> <samples> <seed> : what's there (rgb, and how much of each dot's covered, before the sky's put behind it: titlesky.py) and where its lights are
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import hall; from hall import *
SHAPE, OUT = sys.argv[1], sys.argv[2]; PW, PH, SPP, SEED = [int(x) for x in sys.argv[3:7]]; T0 = time.time(); say = lambda *a: print(f'[{time.time() - T0:6.1f}]', *a, flush=True); os.makedirs(OUT, exist_ok=True)
TALL = SHAPE == 'tall'; CAM = (5.4, -12.2, 1.62); YAW = 18.6 if TALL else 31.0; TX, TY, TS = 3.85, -4.35, 1.66; FL, EAVE = 0.65, 3.07; RNG = random.Random(21); nz = np.random.default_rng(4)
clear(); hall.PICS = ''; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; V = Vector
# ---------------- what it's made of ----------------
def geo(n, k): return n.new('ShaderNodeNewGeometry').outputs[k]
def up(n, a, b): return n.map(n.xyz(geo(n, 'Normal'))[2], a, b)
def tint(n): return n.xyz(n.new('ShaderNodeObjectInfo').outputs['Color'])[0]
@mat('needle')
def _(n):
    a = n.attr('new'); c = n.ramp(a, [(0, '#132e1a'), (0.45, '#1f4726'), (0.8, '#33602c'), (1, '#4f7836')]); c = n.mix(c, '#7f9d86', n.math('MULTIPLY', geo(n, 'Backfacing'), 0.3)); p = geo(n, 'Position'); s = n.math('MULTIPLY', n.map(n.noise(p, 11, 4, 0.6), 0.44, 0.58), up(n, -0.1, 0.55)); s = n.math('MULTIPLY', s, tint(n)); c = n.mix(c, '#eef3fb', s); b = n.bsdf(c, 0.45, spec=0.4); t = n.new('ShaderNodeBsdfTranslucent'); n.put(t.inputs[0], n.mix(c, '#6f9a35', 0.3)); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.14; n.t.links.new(b.outputs[0], x.inputs[1]); n.t.links.new(t.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])
@mat('snow')
def _(n):
    p = geo(n, 'Position'); f = n.noise(p, 55, 5, 0.65); g = n.noise(p, 9, 3); v = n.voro(p, 260, out='Color'); q = n.xyz(v); a = n.new('ShaderNodeVectorMath', operation='SUBTRACT'); n.put(a.inputs[0], v); a.inputs[1].default_value = (0.5, 0.5, 0.5); s = n.new('ShaderNodeVectorMath', operation='SCALE'); n.put(s.inputs[0], a.outputs[0]); s.inputs['Scale'].default_value = 1.5; b = n.new('ShaderNodeVectorMath', operation='ADD'); n.put(b.inputs[0], geo(n, 'Normal')); n.put(b.inputs[1], s.outputs[0]); z = n.new('ShaderNodeVectorMath', operation='NORMALIZE'); n.put(z.inputs[0], b.outputs[0])
    o = n.bsdf(n.mix('#e9eef6', '#f7f9fd', g), 0.75, normal=n.bump(n.math('ADD', n.math('MULTIPLY', g, 0.8), f), 0.006, 0.6), sss=0.25); o.inputs['Subsurface Radius'].default_value = (0.03, 0.035, 0.05); o.inputs['Coat Weight'].default_value = 0; n.put(o.inputs['Coat Weight'], n.map(q[1], 0.955, 0.965)); o.inputs['Coat Roughness'].default_value = 0.12; n.put(o.inputs['Coat Normal'], z.outputs[0])
@mat('siding')
def _(n): p = n.co(); n.bsdf(n.mix('#e8e8e3', '#dcdcd7', n.noise(n.vec(p, (0.7, 1, 9)), 3, 3)), 0.42, normal=n.bump(n.noise(n.vec(p, (3, 40, 90)), 5, 3), 0.0008, 0.3))
@mat('white')
def _(n): n.bsdf('#efefec', 0.32, coat=0.2, coatr=0.2)
@mat('anth')
def _(n): p = n.co(); n.bsdf(n.mix('#26282b', '#303337', n.noise(p, 5, 2)), 0.40)
@mat('brick')
def _(n):
    b = n.new('ShaderNodeTexBrick'); n.put(b.inputs['Vector'], n.vec(n.co(), (1, 1, 1), rot=(math.pi / 2, 0, 0))); b.inputs['Scale'].default_value = 1.0; b.inputs['Brick Width'].default_value = 0.215; b.inputs['Row Height'].default_value = 0.075; b.inputs['Mortar Size'].default_value = 0.006; b.inputs['Color1'].default_value = hexc('#5c5f61'); b.inputs['Color2'].default_value = hexc('#77797a'); b.inputs['Mortar'].default_value = hexc('#9a9a97'); n.bsdf(b.outputs[0], 0.85, normal=n.bump(b.outputs[1], -0.006, 0.8))
@mat('deck')
def _(n): p = n.co(); n.bsdf(n.mix('#4b4b4b', '#5f5f5f', n.noise(n.vec(p, (1, 30, 30)), 4, 3)), 0.7)
@mat('tile')
def _(n): n.bsdf('#36393d', 0.7)
@mat('pane')
def _(n):      # (a window: you see in, and the sky's in it a little)
    g = n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = 0.01; t = n.new('ShaderNodeBsdfTransparent'); f = n.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.45; x = n.new('ShaderNodeMixShader'); n.t.links.new(f.outputs[0], x.inputs[0]); n.t.links.new(t.outputs[0], x.inputs[1]); n.t.links.new(g.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])
@mat('room')
def _(n, c='#d9b98a'): p = n.co(); n.bsdf(n.mix(c, '#c79f6c', n.noise(p, 2.2, 2)), 0.9)
@mat('cloth')
def _(n, c='#a8202c'): p = n.co(); b = n.bsdf(c, 0.9, normal=n.bump(n.noise(p, 300, 2), 0.001)); t = n.new('ShaderNodeBsdfTranslucent'); n.put(t.inputs[0], c); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.4; n.t.links.new(b.outputs[0], x.inputs[1]); n.t.links.new(t.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])
@mat('ice')
def _(n): n.bsdf('#e6f1ff', 0.05, trans=0.95, ior=1.31)
@mat('door')
def _(n): p = n.co(); n.bsdf('#33373c', 0.35, coat=0.3, coatr=0.1, normal=n.bump(n.noise(n.vec(p, (60, 60, 4)), 4, 3), 0.0006, 0.4))
# ---------------- putting things in their places ----------------
def group(fn, M_):
    """does fn, then moves everything it made"""
    had = set(bpy.data.objects.keys()); r = fn(); bpy.context.view_layer.update(); new = [o for o in bpy.data.objects if o.name not in had and o.location.z > -40]
    for o in new: o.matrix_world = M_ @ o.matrix_world
    return new
T = lambda x, y, z, s=1.0, rz=0.0: Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(s, 4)
_n = {}
def fbm(x, y, f=1.0, seed=0, oc=4):
    """soft lumps, the same every time"""
    out = np.zeros(np.broadcast(x, y).shape); a = 1.0; tot = 0
    for o in range(oc):
        k = (seed, o)
        if k not in _n: r = np.random.default_rng(abs(seed * 31 + o) + (9999 if seed < 0 else 0)); _n[k] = r.random((64, 64))
        g = _n[k]; X, Y = np.asarray(x) * f + o * 7.3, np.asarray(y) * f + o * 3.1; i, j = np.floor(X).astype(int), np.floor(Y).astype(int); u, v = X - i, Y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); q = lambda a_, b_: g[a_ % 64, b_ % 64]; out = out + a * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v); tot += a; a *= 0.5; f *= 2.03
    return out / tot
def grid(name, X, Y, Z, m, smooth=True):
    h, w_ = X.shape; i = (np.arange(h - 1)[:, None] * w_ + np.arange(w_ - 1)[None]).ravel(); return mesh(name, np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i, i + 1, i + w_ + 1, i + w_], 1), m, smooth=smooth)
def cap(x0, x1, y0, y1, z, t, M_=None, seed=1, st=0.02, soft=0.05, over=0.0):
    """snow lying on something flat: rounded at its edges, a bit lumpy"""
    x0 -= over; x1 += over; y0 -= over; y1 += over; nx, ny = max(6, int((x1 - x0) / st)), max(6, int((y1 - y0) / st)); e = lambda n: (1 - np.cos(np.linspace(0, math.pi, n))) / 2 if n < 14 else np.linspace(0, 1, n); X, Y = np.meshgrid(x0 + (x1 - x0) * e(nx + 1), y0 + (y1 - y0) * e(ny + 1)); d = np.minimum(np.minimum(X - x0, x1 - X), np.minimum(Y - y0, y1 - Y)); k = np.clip(d / soft, 0, 1); r = np.sqrt(1 - (1 - k) ** 2); Z = z - 0.004 + t * r * (0.70 + 0.6 * fbm(X, Y, 3.5, seed)); wob = (fbm(X, Y, 4, seed + 5) - 0.5) * soft * 0.9 * (1 - k); o = grid('snow cap', X + wob, Y + wob, Z, M('snow')); o.matrix_world = M_ or Matrix(); return o
bx = lambda x0, x1, y0, y1, z0, z1, m, bev=0.004, nm='bit': box(nm, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, z0, m, 0, bev, 2)
# ---------------- the house ----------------
WIN = [(-3.35, -1.65, FL + 0.90, FL + 2.05, 3, 'white'), (1.65, 3.30, FL + 0.95, FL + 2.05, 3, 'white'), (5.0, 5.75, FL + 0.55, FL + 2.15, 1, 'anth'), (7.4, 8.15, FL + 0.55, FL + 2.15, 1, 'anth'), (-8.0, -5.9, FL + 0.90, FL + 2.05, 3, 'white')]; HX0, HX1, HD = -9.45, 9.05, 7.93; DOORW = 0.95
def boards(x0, x1, z0, z1):
    P = []; F = []; h = 0.148; k = math.floor(z0 / h)
    while k * h < z1 - 1e-4:
        a, b = max(z0, k * h), min(z1, (k + 1) * h); ya, yb = [-0.013 + 0.011 * ((q - k * h) / h) for q in (a, b)]; i = len(P); P += [(x0, ya, a), (x1, ya, a), (x1, yb, b), (x0, yb, b), (x0, 0.0, a), (x1, 0.0, a)]; F += [(i, i + 1, i + 2, i + 3), (i + 4, i + 5, i + 1, i)]; k += 1
    return mesh('boards', P, F, M('siding'))
def house():
    hol = sorted([(a, b, c, d) for a, b, c, d, *_ in WIN] + [(-DOORW / 2, DOORW / 2, FL, FL + 2.06)]); xs = HX0
    for a, b, c, d in hol: boards(xs, a, 0.71, EAVE); (boards(a, b, 0.71, c) if c > 0.75 else None); boards(a, b, d, EAVE); xs = b
    boards(xs, HX1, 0.71, EAVE); bx(HX0 - 0.02, HX1 + 0.02, -0.004, 0.3, 0, 0.70, M('brick'), 0); bx(HX0 - 0.03, HX1 + 0.03, -0.035, 0.0, 0.69, 0.73, M('white'))
    for x in (HX0, HX1): bx(x - 0.07, x + 0.07, -0.045, 0.1, 0.71, EAVE, M('white'))
    q = mesh('gable', [(HX1, 0, 0.7), (HX1, HD, 0.7), (HX1, HD, EAVE), (HX1, HD / 2, EAVE + HD / 2 * 0.404), (HX1, 0, EAVE)], [(0, 1, 2, 3, 4)], M('siding')); q = mesh('gable', [(HX0, 0, 0.7), (HX0, HD, 0.7), (HX0, HD, EAVE), (HX0, HD / 2, EAVE + HD / 2 * 0.404), (HX0, 0, EAVE)], [(4, 3, 2, 1, 0)], M('siding'))
    for i, (a, b, c, d, n, m) in enumerate(WIN): window(a, b, c, d, n, M(m), i)
    roof(); porch(); decking()
def window(a, b, c, d, n, m, i):
    f = 0.055; y0, y1 = -0.045, 0.045
    for u in ((a - 0.01, a + f, c, d), (b - f, b + 0.01, c, d)): bx(u[0], u[1], y0, y1, u[2], u[3], m)
    bx(a, b, y0, y1, d - f, d + 0.01, m); bx(a, b, y0, y1, c - 0.01, c + f, m)
    for k in range(1, n): x = a + (b - a) * k / n; bx(x - 0.028, x + 0.028, y0, y1, c, d, m)
    if n > 1: bx(a, b, y0 + 0.008, y1 - 0.008, d - 0.36, d - 0.315, m)
    bx(a - 0.06, b + 0.06, -0.115, 0.0, c - 0.055, c - 0.012, m); cap(a - 0.05, b + 0.05, -0.115, -0.045, c - 0.012, 0.075, seed=i + 3, st=0.014, soft=0.035); mesh('pane', [(a, 0.0, c), (b, 0.0, c), (b, 0.0, d), (a, 0.0, d)], [(0, 1, 2, 3)], M('pane'))
    # the room behind it: walls, a lamp, the curtains drawn back, and what's stood on the sill
    e = 0.35; x0, x1, z0, z1, D = a - e, b + e, FL, FL + 2.3, 2.3; col = ['#dcbf92', '#d8c19a', '#cdb08a', '#cdb08a', '#d9bd8c'][i]; P = [(x0, 0.1, z0), (x1, 0.1, z0), (x1, D, z0), (x0, D, z0), (x0, 0.1, z1), (x1, 0.1, z1), (x1, D, z1), (x0, D, z1)]; mesh('room', P, [(0, 3, 2, 1), (4, 5, 6, 7), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)], M('room', col)); W_ = b - a
    l = area(((a + b) / 2, 1.2, z1 - 0.06), (0, 0, 0), W_ * 0.6, 0.6, 34 * W_, (1, 0.66, 0.33)); l.visible_camera = False
    for s in (-1, 1):
        k = 0.17 * W_ + 0.05; xe = a - 0.05 if s < 0 else b + 0.05; u = np.linspace(0, 1, 70); X = xe - s * u * k; Yp = 0.13 + 0.024 * np.sin(u * 11 * math.pi) + 0.008 * np.sin(u * 27); Z = np.linspace(c - 0.25, d + 0.12, 14); dr = 1 - 0.30 * np.clip(1 - np.abs(np.linspace(0, 1, 14) - 0.30) / 0.42, 0, 1) ** 1.5; XX = xe - s * (u[None] * k * dr[:, None]); grid('curtain', XX, np.tile(Yp, (14, 1)), np.tile(Z[:, None], (1, 70)), M('cloth', ['#8f1a26', '#b9a27c', '#7c8a86', '#7c8a86', '#a88a4c'][i]))
    if i in (0, 1, 4): px = a + W_ * (0.32 if i != 1 else 0.7); bx(px - 0.28, px + 0.28, D - 0.03, D, FL + 1.35, FL + 1.75, M('oak')); bx(px - 0.24, px + 0.24, D - 0.036, D - 0.03, FL + 1.39, FL + 1.71, M('cloth', '#5d7a70'))
    lx = a + W_ * (0.72 if i != 1 else 0.25); s = lathe('shade', [(0.15, 0), (0.095, 0.21)], M('glow', '#ffc173', 5.5), 40, (lx, 1.1, FL + 1.12), False); lathe('stand', [(0.012, 0), (0.012, 0.2), (0.05, 0.1)], M('anth'), 12, (lx, 1.1, FL + 0.95)); point((lx, 1.1, FL + 1.22), 9, (1, 0.62, 0.3), 0.05).visible_camera = False
    if i in (0, 4): bridge((a + b) / 2 + (0.02 if i else 0.0), 0.075, c + 0.055)
    if i == 1: jars(a, b, c + 0.055)
def bridge(x, y, z):
    """a candle bridge on the sill, seven lights in an arch"""
    o = tube('arch', [(x + 0.26 * math.cos(t), y, z + 0.02 + 0.20 * math.sin(t)) for t in [i / 24 * math.pi for i in range(25)]], 0.009, M('oak'), 8); bx(x - 0.30, x + 0.30, y - 0.03, y + 0.03, z, z + 0.022, M('oak'))
    for i in range(7): k = (i - 3) / 3; px = x + k * 0.235; h = 0.02 + 0.20 * math.sqrt(max(0, 1 - (k * 0.9) ** 2)); lathe('candle', [(0.0075, 0), (0.0075, 0.055), (0.003, 0.058)], M('white'), 12, (px, y, z + h)); f = lathe('flame', [(0.0, 0), (0.0062, 0.010), (0.0042, 0.024), (0.0, 0.036)], M('glow', '#ffd190', 26), 10, (px, y, z + h + 0.058)); f.visible_shadow = False; EXTRA.append((px, y, z + h + 0.075, 'sill'))
    point((x, y + 0.03, z + 0.30), 1.6, (1, 0.7, 0.4), 0.05)
def jars(a, b, z):
    """a little row of things on the kitchen sill, and a string of lights round the glass"""
    for i, (x, r, h, c) in enumerate(((0.16, 0.035, 0.10, '#b9382f'), (0.27, 0.028, 0.13, '#d9d2c2'), (0.86, 0.04, 0.09, '#5c7a5a'))): lathe('pot', [(r * 0.8, 0), (r, h * 0.5), (r * 0.7, h)], M('satin ball', c), 24, (a + (b - a) * x, 0.085, z))
    pts = [V((a + 0.08 + (b - a - 0.16) * i / 17, 0.055, FL + 1.99 - 0.05 * abs(math.sin(i * 1.3)))) for i in range(18)]
    for p in pts: outbulb(p, 0.0, r=0.8)
EXTRA = []; EAVEB = []
def outbulb(p, watts=0.35, col=(1, 0.66, 0.34), glow='#ffc27a', r=1.0, k='eave', s=22.0):
    b = bpy.data.objects.get('obulb ' + glow)
    if not b: b = ball('obulb ' + glow, 0.0095, M('glow', glow, s), (0, 0, -50), 10); b.visible_diffuse = b.visible_shadow = False
    o = inst(b, Matrix.Translation(p) @ Matrix.Diagonal((r, r, r * 1.35, 1)), 'obulb'); o.visible_diffuse = o.visible_shadow = False; EXTRA.append((*p, k))
    if watts: l = point(p + V((0, -0.02, 0)), watts, col, 0.012); l.visible_glossy = False
def roof():
    sl = 0.404; L = math.hypot(1, sl); ye, ze = -0.36, EAVE - 0.03; yr, zr = HD / 2, EAVE + HD / 2 * sl; xa, xb = HX0 - 0.35, HX1 + 0.35
    mesh('roof', [(xa, ye, ze), (xb, ye, ze), (xb, yr, zr), (xa, yr, zr), (xb, HD + 0.36, ze), (xa, HD + 0.36, ze)], [(0, 1, 2, 3), (3, 2, 4, 5)], M('tile')); mesh('soffit', [(xa, ye, ze - 0.10), (xb, ye, ze - 0.10), (xb, 0.0, ze - 0.10), (xa, 0.0, ze - 0.10)], [(3, 2, 1, 0)], M('white')); bx(xa, xb, ye - 0.02, ye, ze - 0.14, ze + 0.015, M('white'), 0.003)
    g = tube('gutter', [(xa, ye - 0.065, ze - 0.02), (xb, ye - 0.065, ze - 0.02)], 0.055, M('anth'), 20)
    # the snow on it: a hand deep, hanging over the gutter a bit in places
    nx, ny = 620, 90; x = np.linspace(xa - 0.02, xb + 0.02, nx); hang = 0.05 + 0.10 * fbm(x, 0 * x, 0.9, 8) + 0.04 * fbm(x, 0 * x, 5, 9); th = lambda X, v: (0.135 + 0.10 * (fbm(X, v, 0.5, 11) - 0.3) + 0.028 * fbm(X, v, 3.2, 12)); lip = [(0.04, -0.012), (-0.35, -0.03), (-0.85, 0.12), (-1.0, 0.42), (-0.86, 0.74), (-0.5, 0.93), (0.0, 1.0)]; Xs = []; Ys = []; Zs = []
    for u, h in lip: Xs.append(x); Ys.append(ye - 0.03 + u * hang); Zs.append(ze + 0.02 + h * th(x, 0 * x))
    for v in np.linspace(0, 1, ny)[1:]: y = ye - 0.03 + (yr - ye + 0.03) * v; t = th(x, 0 * x + v * 4.3); r = np.clip((x - xa) / 0.12, 0, 1) * np.clip((xb - x) / 0.12, 0, 1); Xs.append(x); Ys.append(0 * x + y); Zs.append(ze + 0.02 + (y - ye) * sl + t * np.sqrt(1 - (1 - r) ** 2) - (0.03 * max(0, (v - 0.97) / 0.03)))
    grid('roof snow', np.array(Xs), np.array(Ys), np.array(Zs), M('snow'))
    # icicles, and the icicle lights in between them
    for i in range(120): xx = RNG.uniform(xa + 0.1, xb - 0.1); h = RNG.uniform(0.03, 0.16) * (1.5 if RNG.random() < 0.12 else 1); lathe('icicle', [(0.0, 0), (0.0035, h * 0.4), (0.0075, h * 0.85), (0.010, h)], M('ice'), 8, (xx, ye - 0.09 - RNG.random() * 0.03, ze - 0.02 - h), False)
    x = xa + 0.12; i = 0; W_ = []
    while x < xb - 0.1:
        n = [2, 4, 3, 5, 2, 3][i % 6]; W_.append(V((x, ye - 0.028, ze - 0.10)))
        for k in range(n): p = V((x + RNG.gauss(0, 0.004), ye - 0.032, ze - 0.135 - k * 0.062)); warm = (i + k) % 3 != 0; outbulb(p, 0.42 if k == 1 else 0, (1, 0.72, 0.44) if warm else (0.86, 0.9, 1), '#ffd08c' if warm else '#eaf2ff')
        tube('drop', [(x, ye - 0.028, ze - 0.10), (x, ye - 0.030, ze - 0.135 - (n - 1) * 0.062)], 0.0016, M('plate'), 4); x += 0.17; i += 1
    tube('run', W_, 0.002, M('plate'), 4)
def porch():
    e, sl, y0, y1 = 0.97, 0.80, -1.30, 0.0; ze = EAVE - 0.14; za = ze + e * sl; th = 0.05
    for s in (-1, 1): a = math.atan(sl) * s; Lw = math.hypot(e, e * sl); R = Matrix.Translation((s * e, 0, ze)) @ Matrix.Rotation(a, 4, 'Y'); o = bx(0, Lw, y0, y1, 0, th, M('tile')) if s < 0 else bx(-Lw, 0, y0, y1, 0, th, M('tile')); bpy.context.view_layer.update(); o.matrix_world = R @ o.matrix_world; q = cap(0 if s < 0 else -Lw, Lw if s < 0 else 0, y0 - 0.03, y1, th, 0.16, R, 30 + s, 0.022, 0.09, 0.02)
    for s in (-1, 1): bb = mesh('barge', [(s * (e + 0.02), y0 - 0.03, ze - 0.10), (s * (e + 0.02), y0 - 0.03, ze + 0.05), (0, y0 - 0.03, za + 0.07), (0, y0 - 0.03, za - 0.10)], [(0, 1, 2, 3) if s < 0 else (3, 2, 1, 0)], M('white')); so = bb.modifiers.new('s', 'SOLIDIFY'); so.thickness = 0.028
    mesh('porch face', [(-e + 0.08, y0 + 0.02, ze - 0.02), (e - 0.08, y0 + 0.02, ze - 0.02), (0, y0 + 0.02, za - 0.07)], [(0, 1, 2)], M('siding')); bx(-e + 0.06, e - 0.06, y0 - 0.02, y0 + 0.10, ze - 0.13, ze - 0.01, M('white')); mesh('porch ceiling', [(-e, y0, ze - 0.02), (e, y0, ze - 0.02), (e, 0, ze - 0.02), (-e, 0, ze - 0.02)], [(3, 2, 1, 0)], M('white'))
    for s in (-1, 1): bx(s * 0.82 - 0.045, s * 0.82 + 0.045, y0 + 0.02, y0 + 0.11, FL, ze - 0.12, M('anth'), 0.006)
    for s in (-1, 1):      # (lights up the two slopes of it)
        n = 11
        for i in range(n): t = (i + 0.4) / n; outbulb(V((s * (e + 0.0) * (1 - t), y0 - 0.075, ze + 0.0 + t * e * sl)), 0.30 if i % 2 else 0)
    star((0, y0 - 0.07, ze + 0.36), 0.15); point((0, y0 - 0.18, ze + 0.36), 1.0, (1, 0.7, 0.38), 0.05)
    # the door: panels, two slim panes, a letterbox and a long steel handle
    w_, h0, h1 = DOORW, FL + 0.02, FL + 2.03; bx(-w_ / 2 + 0.05, w_ / 2 - 0.05, 0.03, 0.08, h0, h1, M('door'), 0.004)
    for a, b, c, d in ((-w_ / 2, -w_ / 2 + 0.05, FL, h1 + 0.03), (w_ / 2 - 0.05, w_ / 2, FL, h1 + 0.03), (-w_ / 2, w_ / 2, h1, h1 + 0.05)): bx(a, b, -0.03, 0.08, c, d, M('anth'))
    for za_, zb_ in ((0.18, 0.80),): [bx(s * 0.19 - 0.135, s * 0.19 + 0.135, 0.018, 0.032, FL + za_, FL + zb_, M('door'), 0.008) for s in (-1, 1)]
    for s in (-1, 1): q = bx(s * 0.215 - 0.05, s * 0.215 + 0.05, 0.022, 0.031, FL + 1.05, FL + 1.86, M('glow', '#ffb866', 1.5), 0.002)
    bx(-0.12, 0.12, 0.018, 0.032, FL + 0.92, FL + 0.965, M('plate')); tube('pull', [(0.36, 0.03, FL + 0.80), (0.36, -0.02, FL + 0.82), (0.36, -0.02, FL + 1.30), (0.36, 0.03, FL + 1.32)], 0.010, M('plate'), 12); bx(-0.42, 0.42, -0.75, -0.22, FL, FL + 0.014, M('coir'))
    for s in (-1, 1): lantern(s * 0.70, FL + 1.78)
def lantern(x, z):
    bx(x - 0.05, x + 0.05, -0.03, -0.01, z - 0.09, z + 0.14, M('anth')); bx(x - 0.068, x + 0.068, -0.175, -0.035, z + 0.115, z + 0.135, M('anth')); bx(x - 0.06, x + 0.06, -0.165, -0.045, z - 0.10, z - 0.085, M('anth')); cap(x - 0.07, x + 0.07, -0.18, -0.03, z + 0.135, 0.05, seed=int(x * 9) + 40, st=0.008, soft=0.03)
    for a in (-1, 1):
        for b in (-0.16, -0.05): bx(x + a * 0.053 - 0.005, x + a * 0.053 + 0.005, b - 0.005, b + 0.005, z - 0.09, z + 0.12, M('anth'), 0.001)
    b = ball('lantern bulb', 0.024, M('glow', '#ffca82', 40), (x, -0.105, z + 0.01), 16, (1, 1, 1.4)); b.visible_shadow = b.visible_diffuse = False; point((x, -0.105, z + 0.01), 13, (1, 0.66, 0.34), 0.03); EXTRA.append((x, -0.17, z + 0.01, 'lantern'))
def decking():
    y0, y1, xa, xb, sw = -1.62, 0.0, -4.3, 4.4, 0.80
    for i in range(12): bx(xa, xb, y0 + i * 0.135, y0 + i * 0.135 + 0.129, FL - 0.028, FL, M('deck'), 0.003)
    bx(xa, xb, y0 + 0.02, y0 + 0.045, 0.02, FL - 0.03, M('anth'))
    for a, b in ((xa, -sw), (sw, xb)): cap(a, b, y0, y1 - 0.02, FL, 0.12, seed=int(a * 3) + 60, st=0.03, soft=0.10, over=0.02)
    cap(-sw - 0.1, -0.46, y0, -0.1, FL, 0.07, seed=66, st=0.02, soft=0.08); cap(0.46, sw + 0.1, y0, -0.1, FL, 0.07, seed=67, st=0.02, soft=0.08); cap(-0.5, 0.5, y0, -0.85, FL, 0.022, seed=68, st=0.02, soft=0.10)
    for i in range(3): z = FL - (i + 1) * 0.1625; y = y0 - (i + 1) * 0.29; bx(-sw, sw, y, y + 0.31, z - 0.05, z, M('deck'), 0.006); bx(-sw + 0.02, sw - 0.02, y + 0.03, y + 0.05, 0, z - 0.05, M('anth'), 0); [cap(a, b, y, y + 0.29, z, 0.10, seed=70 + i, st=0.016, soft=0.06, over=0.012) for a, b in ((-sw, -0.33), (0.33, sw))]; cap(-0.36, 0.36, y, y + 0.29, z, 0.035, seed=80 + i, st=0.016, soft=0.07)
    zr = FL + 0.98
    for a, b in ((xa, -sw), (sw, xb)):
        n = max(2, round((b - a) / 1.15)); P = [a + (b - a) * i / n for i in range(n + 1)]
        for p in P: bx(p - 0.022, p + 0.022, y0 + 0.02, y0 + 0.064, FL, zr, M('anth'), 0.004)
        bx(a - 0.03, b + 0.03, y0 + 0.012, y0 + 0.072, zr, zr + 0.032, M('anth'), 0.006); cap(a - 0.03, b + 0.03, y0 + 0.008, y0 + 0.076, zr + 0.032, 0.075, seed=int(b * 5) + 90, st=0.011, soft=0.034, over=0.006)
        for i in range(n): u, v = P[i] + 0.05, P[i + 1] - 0.05; mesh('glass', [(u, y0 + 0.042, FL + 0.08), (v, y0 + 0.042, FL + 0.08), (v, y0 + 0.042, zr - 0.05), (u, y0 + 0.042, zr - 0.05)], [(0, 1, 2, 3)], M('pane'))
        # a fir garland along the rail in loops, and its lights
        for i in range(n):
            pts = [V((P[i] + (P[i + 1] - P[i]) * t, y0 - 0.035, zr - 0.02 - 0.17 * math.sin(t * math.pi))) for t in [q / 15 for q in range(16)]]
            for q, p in enumerate(pts[:-1]):
                d0 = (pts[q + 1] - p).normalized()
                for r in range(3): aa = RNG.random() * TAU; o = V((0, math.cos(aa), math.sin(aa))); put(RNG.choice(['g0', 'g1']), p + o * 0.01, d0 * (1 if r % 2 else -1) * 0.7 + o * 0.7 + V((0, -0.3, -0.1)), V((0, -1, 0.4)), RNG.uniform(0.5, 0.72), aa, 'rail')
                if q % 2 == 0: outbulb(p + V((RNG.gauss(0, 0.01), -0.075, RNG.gauss(0, 0.02))), 0.22 if q % 4 == 0 else 0, k='rail')
            if i: bow((P[i], y0 - 0.10, zr - 0.01), 0.95, M('velvet'), loops=1, seed=i)
        bow((b if b < 0 else a, y0 - 0.10, zr - 0.01), 1.25, M('velvet'), loops=2, seed=9)
# ---------------- the garden ----------------
PATH = [(5.0, -12.6), (4.55, -10.9), (3.85, -8.9), (2.45, -6.7), (0.95, -4.7), (0.10, -3.4), (0.0, -2.5)]
def along(n):
    P = [V((*p, 0)) for p in PATH]; out = []
    for i in range(n):
        u = i / (n - 1) * (len(P) - 1); k = min(int(u), len(P) - 2); f = u - k; a, b, c, d = [P[min(len(P) - 1, max(0, k + j))] for j in (-1, 0, 1, 2)]; out.append(0.5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return out
STEPS = []
def steps():
    L = along(400); s = 0; nxt = 0.1; side = 1; r = random.Random(4)
    for who, off, gap in ((0, -0.10, 0.62), (1, 0.42, 0.52)):      # (two people have been up to the door)
        s = 0; nxt = 0.15 + who * 0.2
        for i in range(1, len(L)):
            s += (L[i] - L[i - 1]).length
            if s > nxt: t = (L[i] - L[i - 1]).normalized(); n = V((-t.y, t.x, 0)); p = L[i] + n * (off * (1 if L[i].y < -4 else 0.4) + side * 0.10 + r.gauss(0, 0.012)); STEPS.append((p.x, p.y, math.atan2(t.y, t.x) + side * -0.10 + r.gauss(0, 0.05), 1.0 if who == 0 else 0.82)); side = -side; nxt += gap + r.gauss(0, 0.03)
def height(X, Y, fine=True):
    Z = 0.10 * (fbm(X, Y, 0.22, 1, 3) - 0.5) + 0.05 * (fbm(X, Y, 0.9, 2, 3) - 0.5) + (0.016 * (fbm(X, Y, 5, 3, 4) - 0.5) if fine else 0); L = np.array([(p.x, p.y) for p in along(60)]); d = np.full(X.shape, 9.0)
    for a in L: d = np.minimum(d, np.hypot(X - a[0], Y - a[1]))
    Z -= 0.045 * np.clip(1 - (d - 0.32) / 0.28, 0, 1) ** 1.2 * (0.8 + 0.5 * fbm(X, Y, 5, 6, 2)); near = np.hypot(X - TX, Y - TY); Z += 0.10 * np.clip(1 - near / 1.1, 0, 1) ** 1.5; Z += 0.12 * np.clip(1 - np.abs(Y + 1.75) / 0.5, 0, 1) * (np.abs(X) > 1.0); Z += 0.9 * np.clip((Y - 9) / 14, 0, 1)
    if fine:
        for x, y, a, k in STEPS:
            m = (np.abs(X - x) < 0.26) & (np.abs(Y - y) < 0.26)
            if not m.any(): continue
            u, v = X[m] - x, Y[m] - y; f, s = (u * math.cos(a) + v * math.sin(a)) / k, (-u * math.sin(a) + v * math.cos(a)) / k; e = lambda cx, lx, ly: np.sqrt(((f - cx) / lx) ** 2 + (s / ly) ** 2); q = np.minimum(e(0.045, 0.105, 0.050), e(-0.095, 0.050, 0.038)); dep = np.clip((1.16 - q) / 0.28, 0, 1); rim = np.exp(-((q - 1.30) / 0.17) ** 2); Z[m] += -0.055 * dep * dep * (3 - 2 * dep) + 0.012 * rim + 0.005 * dep * np.sin(f * 130)
    return Z
def ground():
    steps(); xa, xb = (-3.6, 7.0) if TALL else (-6.5, 7.0); st = 0.017 if TALL else 0.019; X, Y = np.meshgrid(np.arange(xa, xb, st), np.arange(-12.2, -2.0, st)); grid('snow near', X, Y, height(X, Y), M('snow')); X, Y = np.meshgrid(np.linspace(-34, 34, 400), np.concatenate([np.linspace(-13, -1.7, 160), np.linspace(-1.6, 46, 160)])); Z = height(X, Y, False) - 0.03 * ((X > xa + 0.1) & (X < xb - 0.1) & (Y < -2.1) & (Y > -12.1)); grid('snow far', X, Y, Z, M('snow'))
PADS = []
def pads():
    r = np.random.default_rng(8)
    for k in range(7):
        n = 30; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); a = np.arctan2(v, u); R = np.maximum(abs(u), abs(v)); wob = 0.55 + 0.90 * fbm(np.cos(a) * 1.9 + 5 + k * 3, np.sin(a) * 1.9 + 5, 1.6, 20 + k, 4); X = R * np.cos(a) * wob * (0.055 + 0.030 * (k % 3) / 2); Y = R * np.sin(a) * wob * (0.095 + 0.045 * (k % 2)); Z = 0.026 * np.sqrt(np.clip(1 - R ** 2.2, 0, 1)) * (0.25 + 1.5 * fbm(X + k, Y, 34, 30 + k, 4)) - 0.006 - 0.9 * X * X * 2.2; o = grid(f'pad{k}', X, Y, Z, M('snow')); o.location = (0, 0, -50); PADS.append(o)
def laden(fr, k, n0):
    """snow on top of these boughs: on k of them"""
    for key, Mx, who in fr:
        u = Mx.to_3x3() @ V((0, 0, 1)); s = Mx.to_scale()[0]
        if RNG.random() > k or key.startswith('g'): continue
        d = (Mx.to_3x3() @ V((0, 1, 0))).normalized(); z = V((0, 0, 1)); x = d.cross(z).normalized(); z2 = x.cross(d).normalized(); L = {'t0': 0.30, 't1': 0.30, 't2': 0.26}.get(key, 0.2) * s
        if abs(d.z) > 0.75: continue
        for q in range(3 if n0 > 1 else 1): R = Matrix((x, d, z2)).transposed().to_4x4(); p = Mx.translation + d * L * (RNG.uniform(0.42, 0.62) if q == 0 else RNG.uniform(0.78, 0.95) if q == 1 else RNG.uniform(0.12, 0.35)) + V((0, 0, 0.010 * s)); inst(RNG.choice(PADS), Matrix.Translation(p) @ R @ Matrix.Rotation(RNG.gauss(0, 0.3), 4, 'Z') @ Matrix.Diagonal((s * RNG.uniform(0.7, 1.2), s * RNG.uniform(0.7, 1.15) * (1 if q == 0 else 0.62), s * RNG.uniform(0.8, 1.5), 1)), 'pad')
def thetree():
    hall.X0, hall.Y1 = -99.0, 99.0; hall.TREE = (0.0, 0.0); n = len(FIR)
    def go(): hall.tree(); bpy.context.view_layer.update(); laden(FIR[n:], 0.30, 1)
    new = group(go, T(TX, TY, -0.42, TS, 0.6))
    for o in new:
        if o.name.split('.')[0] in ('pot', 'pot line', 'moss'): bpy.data.objects.remove(o)
        elif o.type == 'LIGHT': o.data.energy *= 5.2; o.data.shadow_soft_size *= TS
        else: o.color = (0.35, 0, 0, 1)
def bigfirs():
    """two sorts of big fir, deep in snow, stood about behind and beside the house"""
    cols = []
    for v in (0, 1):
        r = random.Random(40 + v); c = bpy.data.collections.new(f'bigfir{v}'); had = set(bpy.data.objects.keys()); n0 = len(FIR); H_ = 3.0; rows = 21; upv = V((0, 0, 1))
        tube('stem', [(0, 0, 0), (0, 0, H_)], lambda t: 0.055 * (1 - t) + 0.006, M('twig'), 10)
        for i in range(rows):
            t = i / (rows - 1); z = 0.22 + (H_ - 0.32) * t ** 0.95; R = 0.80 * (1 - t) ** 0.92 + 0.07; m = max(4, round(11 * (1 - t) + 4)); off = i * 1.3 + r.random()
            for j in range(m):
                a = off + j / m * TAU + r.gauss(0, 0.12); L = R * r.uniform(0.85, 1.12); el = -0.12 + 0.75 * t ** 2 + r.gauss(0, 0.05); d = V((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); b0 = V((0, 0, z)); s = min(1.25, L / 0.34 + 0.2); at = lambda u: b0 + d * L * u + V((0, 0, -0.32 * (1 - t) * L * u * u)); di = lambda u: (at(u + 0.05) - at(u - 0.05)).normalized(); u0 = max(0.0, 1 - 0.30 * s / L); put(r.choice(['t0', 't1']), at(u0), di(0.5 + u0 / 2), upv, s, r.gauss(0, 0.2), 'big'); q = u0
                for k in range(1, 4):
                    u = u0 - k * 0.17 / L
                    if u < 0.12: break
                    for sd in (-1, 1): put(r.choice(['t2', 't1']), at(u), (di(u) + upv.cross(d).normalized() * sd * 0.9).normalized(), upv, 0.95 * (0.7 + 0.3 * (1 - t)), r.gauss(0, 0.25), 'big')
        put('t0', (0, 0, H_ - 0.2), (0, 0, 1), (1, 0, 0), 0.9, 0, 'big'); bpy.context.view_layer.update(); laden(FIR[n0:], 0.80, 2)
        for o in [o for o in bpy.data.objects if o.name not in had]:
            if o.location.z < -40: continue
            o.color = (1.0, 0, 0, 1); c.objects.link(o); bpy.context.scene.collection.objects.unlink(o)
        cols.append(c)
    L = [(-6.6, 10.5, 2.3), (-3.4, 13.5, 2.7), (0.6, 12.0, 2.2), (3.6, 14.0, 2.7), (6.4, 11.0, 2.2), (9.8, 13.0, 2.8), (13.0, 10.0, 2.6), (17, 13, 3.0), (-1.6, 10.2, 2.9), (2.2, 9.6, 2.35), (-1.0, 18, 3.9), (5.0, 17.5, 3.5), (8.4, 9.5, 2.9), (12, 18, 3.9), (-5.2, 9.4, 1.9), (-9.5, 11.0, 2.0), (-7.0, 17, 2.9), (-12.6, 14, 2.6)] + ([(-9.6, 17, 2.9), (-4.4, 19, 3.1)] if TALL else [(-20, 17, 3.6), (-27, 14, 3.6), (-24, 9, 3.4), (-16, 8, 2.9), (-0.35, -8.7, 1.42), (-2.1, -6.3, 1.50), (-4.6, -7.4, 2.0), (-4.9, -4.4, 1.9), (-8.2, -4.2, 2.4), (-12.5, -4.6, 3.0), (-2.75, -2.55, 0.90), (-13.0, 1.5, 3.2), (-17, -1, 3.4)])
    for i, (x, y, s) in enumerate(L): e = bpy.data.objects.new('fir there', None); e.instance_type = 'COLLECTION'; e.instance_collection = cols[i % 2]; e.matrix_world = T(x, y, float(height(np.array([[x]]), np.array([[y]]), False)[0, 0]) - 0.05, s, i * 2.1); bpy.context.scene.collection.objects.link(e)
def bush(x, y, z, r, n, k=0.6, up=0.5, sq=1.0):
    """a round of green, with snow on the top of it"""
    n0 = len(FIR)
    for i in range(n):
        q = (i + 0.5) / n; h = 1 - (1 + up) * q; a = i * 2.39996 + RNG.gauss(0, 0.1); s = math.sqrt(max(0, 1 - h * h)); d = V((math.cos(a) * s, math.sin(a) * s, h * sq)); u = d.cross(V((0, 0, 1))).normalized(); put(RNG.choice(['g0', 'g1', 't2']), V((x, y, z)) + d * r * 0.55, (d + u * RNG.gauss(0, 0.35)).normalized(), (d.cross(u) if abs(d.z) < 0.9 else V((1, 0, 0))), r / 0.30 * RNG.uniform(0.8, 1.05), RNG.random() * TAU, 'bush')
    return FIR[n0:]
def shrubs():
    """low bushes along the front of the decking, half buried"""
    for i, x in enumerate((-3.9, -3.25, -2.6, -2.05, 1.25, 1.85, 2.5, 3.2, 3.95)):
        r = RNG.uniform(0.30, 0.42); y = -2.02 - RNG.random() * 0.10; bush(x, y, 0.16, r, 70, up=0.15, sq=0.8); o = ball('shrub', r * 0.93, M('snow'), (x, y + 0.02, 0.16 + r * 0.17), 56, (1.06, 0.92, 0.74)); d = o.modifiers.new('d', 'DISPLACE'); t = bpy.data.textures.new('sh', 'CLOUDS'); t.noise_scale = 0.11; d.texture = t; d.strength = 0.20; d.texture_coords = 'GLOBAL'
def props():
    for s in (-1, 1):      # (a little round tree in a pot either side of the door, with lights in it)
        x, y = s * 0.70, -0.72; lathe('pot', [(0.10, 0), (0.145, 0.24), (0.155, 0.25), (0.155, 0.28), (0.13, 0.28), (0.125, 0.25)], M('anth'), 40, (x, y, FL)); tube('stem', [(x, y, FL + 0.22), (x + 0.01, y, FL + 0.62)], 0.014, M('twig'), 8); bush(x, y, FL + 0.80, 0.215, 170, up=0.95); cap(x - 0.13, x + 0.13, y - 0.13, y + 0.13, FL + 0.95, 0.085, seed=50 + s, st=0.012, soft=0.09)
        for i in range(26): q = (i + 0.5) / 26; h = 1 - 1.8 * q; a = i * 2.4; r = 0.225 * math.sqrt(max(0, 1 - h * h)); p = V((x + math.cos(a) * r, y + math.sin(a) * r, FL + 0.80 + 0.215 * h)); outbulb(p, 0.16 if i % 4 == 0 else 0, k='bay', r=0.75)
        bow((x, y - 0.165, FL + 0.17), 1.0, M('velvet'), loops=1, seed=70 + s)
    for x, i in ((-0.62, 0), (0.62, 0), (-0.64, 2), (0.64, 2)): y = -1.62 - (i + 1) * 0.29 + 0.12; candle(x, y, FL - (i + 1) * 0.1625, 1.0 if i else 0.8)
    # a wooden sledge stood up against the decking, with snow on its runners
    def go():
        for s in (-1, 1): tube('runner', [(s * 0.17, 0.0, 0.0), (s * 0.17, 0.0, 0.70), (s * 0.17, 0.015, 0.86), (s * 0.17, 0.07, 0.95), (s * 0.17, 0.15, 0.97), (s * 0.17, 0.21, 0.92)], 0.013, M('satin ball', '#9c1620'), 10); [bx(s * 0.17 - 0.012, s * 0.17 + 0.012, 0.0, 0.11, z, z + 0.03, M('oak')) for z in (0.12, 0.42, 0.70)]
        for i in range(5): bx(-0.17 + i * 0.07, -0.17 + i * 0.07 + 0.06, 0.11, 0.127, 0.02, 0.84, M('oak'), 0.004)
        tube('rope', [(-0.17, 0.1, 0.94), (-0.10, 0.05, 0.62), (0.02, 0.03, 0.50), (0.12, 0.05, 0.66), (0.17, 0.1, 0.94)], 0.006, M('coir'), 8)
    group(go, Matrix.Translation((-1.42, -2.16, 0.03)) @ Matrix.Rotation(-0.10, 4, 'Z') @ Matrix.Rotation(-0.30, 4, 'X') @ Matrix.Rotation(math.pi, 4, 'Z'))
def candle(x, y, z, s=1.0):
    """a tin lantern with a candle in it, stood in the snow"""
    a, h = 0.075 * s, 0.21 * s; bx(x - a, x + a, y - a, y + a, z, z + 0.02, M('anth')); bx(x - a, x + a, y - a, y + a, z + h, z + h + 0.012, M('anth')); lathe('lid', [(a * 0.95, 0), (a * 0.35, 0.06 * s), (a * 0.3, 0.075 * s), (0.0, 0.08 * s)], M('anth'), 4, (x, y, z + h + 0.012)); r = tube('ring', [(x + 0.03 * s * math.cos(t), y, z + h + 0.11 * s + 0.03 * s * math.sin(t)) for t in [i / 12 * TAU for i in range(13)]], 0.003, M('anth'), 6); cap(x - a, x + a, y - a, y + a, z + h + 0.012, 0.045, seed=int(x * 50) + 7, st=0.01, soft=0.03)
    for i in (-1, 1):
        for j in (-1, 1): bx(x + i * a * 0.93 - 0.005, x + i * a * 0.93 + 0.005, y + j * a * 0.93 - 0.005, y + j * a * 0.93 + 0.005, z, z + h, M('anth'), 0.001)
    lathe('wax', [(0.03 * s, 0), (0.03 * s, 0.085 * s), (0.0, 0.082 * s)], M('white'), 20, (x, y, z + 0.02)); f = lathe('flame', [(0.0, 0), (0.008, 0.012), (0.0055, 0.03), (0.0, 0.046)], M('glow', '#ffcf8a', 34), 12, (x, y, z + 0.024 + 0.085 * s)); f.visible_shadow = f.visible_diffuse = False; point((x, y, z + 0.05 + 0.085 * s), 3.2, (1, 0.62, 0.28), 0.012); EXTRA.append((x, y - 0.02, z + 0.05 + 0.085 * s, 'candle'))
def doorway():
    hall.Y1 = 0.0; hall.DW, hall.DH = 0.98, 2.06
    def go(): garland(); wreath(0.0, -0.005, 1.48, 0.165)
    for o in group(go, T(0, 0.0, FL - 0.02, 0.86 / 0.86)):
        if o.type == 'LIGHT': o.data.energy *= 3.2
        else: o.color = (0.12, 0, 0, 1)
def lights():
    # (the last of the day: a deep blue all over, a paler band low down behind the house, and a cold moon)
    w.use_nodes = True; t = w.node_tree; N_ = N.__new__(N); g = t.nodes.new('ShaderNodeTexGradient'); c = t.nodes.new('ShaderNodeTexCoord'); r = t.nodes.new('ShaderNodeValToRGB'); s = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(c.outputs['Generated'], s.inputs[0]); t.links.new(s.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0.0; e[0].color = (0.17, 0.15, 0.25, 1); e[1].position = 0.75; e[1].color = (0.022, 0.050, 0.150, 1); q = e.new(0.14); q.color = (0.15, 0.17, 0.33, 1); q = e.new(0.38); q.color = (0.050, 0.090, 0.235, 1); t.links.new(r.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = 0.50
    m = bpy.data.lights.new('moon', 'SUN'); m.energy = 0.50; m.angle = 0.02; m.color = (0.60, 0.74, 1.0); o = bpy.data.objects.new('moon', m); o.rotation_euler = V((0.55 if TALL else 0.35, -0.80, -0.62)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
say('go'); house(); say('house'); doorway(); say('door'); pads(); thetree(); say('tree'); bigfirs(); say('firs'); shrubs(); props(); ground(); lights(); say('all there', len(bpy.data.objects))
s = setup(PW, PH, SPP, 0.0, None, denoise=False, threads=int(os.environ.get('THR', '4'))); s.cycles.seed = SEED; s.cycles.use_adaptive_sampling = False; s.cycles.max_bounces = 6; s.cycles.diffuse_bounces = 3; s.cycles.transparent_max_bounces = 12; s.cycles.sample_clamp_indirect = 4; s.render.film_transparent = True; s.cycles.film_transparent_glass = False
c = camera(CAM, YAW, 0, 60); d = c.data; d.sensor_fit = 'VERTICAL'; d.angle = 2 * math.atan(0.676 if TALL else 0.3375); d.shift_y = 0.04 if TALL else 0.095; d.dof.use_dof = True; d.dof.focus_distance = 9.6; d.dof.aperture_fstop = d.lens / 1000 / (0.045 if TALL else 0.065); d.clip_end = 200      # (nothing leans: the picture's slid up, not the camera tipped)
# the lights you can see from there, for the title to twinkle (x, y: how far across and down the picture)
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); seen = []
for o in bpy.data.objects:
    if o.name.startswith('bulb') and o.location.z > -40: EXTRA.append((*o.matrix_world.translation, 'tree' if (o.matrix_world.translation - V((TX, TY, 1.6))).length < 2.4 else 'door'))
for x, y, z, k in EXTRA:
    p = V((x, y, z)); q = wv(s, c, p); v = p - V(CAM)
    if 0 < q.x < 1 and 0 < q.y < 1:
        hit, at, *_ = s.ray_cast(dg, V(CAM), v.normalized(), distance=v.length - 0.03)
        if not hit: seen.append([round(q.x, 5), round(1 - q.y, 5), k, round(v.length, 2)])
json.dump(seen, open(f'{OUT}/lights.json', 'w')); say('lights seen', len(seen), 'of', len(EXTRA))
for k in ('use_pass_normal',): setattr(s.view_layers[0], k, SEED == 0)
s.view_layers[0].cycles.denoising_store_passes = SEED == 0
i = s.render.image_settings; i.file_format = 'OPEN_EXR_MULTILAYER' if SEED == 0 else 'OPEN_EXR'; i.color_mode = 'RGBA'; i.color_depth = '16'; i.exr_codec = 'ZIP'; s.render.filepath = f'{OUT}/{SHAPE}_{SEED}.exr'; bpy.ops.render.render(write_still=True); say('drawn', PW, PH, SPP, SEED)
