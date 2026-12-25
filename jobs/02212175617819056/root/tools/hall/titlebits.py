# THE TITLE'S BUTTONS AND TRIMMINGS, made the same way as its picture: enamel signs with snow on them, the cog, the ribbon, gold leaf for the letters, the lights along the top
# python titlebits.py <out folder> <samples> <name> ... ; 400 dots on the screen = a metre; every picture is drawn at 4 times its size on the screen
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import hall; from hall import *; import snow; from snow import *
OUT, SPP = sys.argv[1], int(sys.argv[2]); os.makedirs(OUT, exist_ok=True); PX = 1 / 400
def world():
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; c = t.nodes.new('ShaderNodeTexCoord'); s = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); t.links.new(c.outputs['Generated'], s.inputs[0]); m = t.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; m.inputs[1].default_value = 0.5; m.inputs[2].default_value = 0.5; t.links.new(s.outputs[2], m.inputs[0]); t.links.new(m.outputs[0], r.inputs[0]); e = r.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.10, 0.10, 0.14, 1); e[1].position = 1.0; e[1].color = (0.10, 0.17, 0.36, 1)
    for p, k in ((0.44, (0.09, 0.085, 0.11, 1)), (0.50, (0.55, 0.36, 0.22, 1)), (0.56, (0.42, 0.33, 0.36, 1)), (0.70, (0.17, 0.22, 0.42, 1))): q = e.new(p); q.color = k
    t.links.new(r.outputs[0], t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value = 0.55
def start(w, h, cx=0.0, cz=0.0, lit=1.0, spp=None, ev=0.75):
    """w x h: how big it's to be on the screen"""
    clear(); hall.PICS = ''; world(); s = setup(w * 4, h * 4, spp or SPP, ev, 'AgX - Medium High Contrast', threads=int(os.environ.get('THR', '4'))); s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.cycles.sample_clamp_indirect = 6; c = camera((cx, -3, cz), 0, 0, 60, ortho=1.0); c.data.sensor_fit = 'HORIZONTAL'; c.data.ortho_scale = w * PX
    # (a warm light up on the left, as if from the porch; a cool one from the moon behind on the right; a long soft one for the shine along the top)
    for loc, tgt, a, b, W, col in (((-0.9, -1.0, 0.8), (0, 0, 0), 0.5, 0.35, 13 * lit, (1, 0.80, 0.58)), ((1.2, -0.5, 1.0), (0, 0, 0), 0.4, 0.4, 7 * lit, (0.62, 0.76, 1)), ((0, -1.1, 1.5), (0, 0, 0), 1.8, 0.12, 9 * lit, (1, 0.94, 0.86))): o = area(loc, (0, 0, 0), a, b, W, col); o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
@mat('enamel')
def _(n, c='#b3101e', d='#6e0610'): p = n.co(); e = n.map(n.noise(p, 3.0, 3), 0.3, 0.7); n.bsdf(n.mix(d, c, n.map(e, 0, 1, 0.65, 1)), 0.30, coat=1.0, coatr=0.05, normal=n.bump(n.noise(p, 26, 2), 0.0012, 0.35))
@mat('old gold')
def _(n): p = n.co(); k = n.noise(p, 90, 4); n.bsdf(n.mix('#e0ac4c', '#b9822c', k), n.map(k, 0.3, 0.7, 0.20, 0.38), 1.0, normal=n.bump(n.noise(p, 160, 3), 0.0004, 0.4))
@mat('leaf')
def _(n): p = n.co(); a = n.noise(p, 13, 5, 0.5); b = n.noise(p, 90, 5, 0.6); n.bsdf(n.mix('#f6c768', '#e2a53c', n.map(a, 0.3, 0.7)), 0.20, 1.0, normal=n.bump(n.math('ADD', a, n.math('MULTIPLY', b, 0.12)), 0.010, 0.42))
@mat('ribbon satin')
def _(n): p = n.co(); n.bsdf('#8f0616', 0.36, sheen=0.3, spec=0.6, normal=n.bump(n.noise(n.vec(p, (30, 30, 900)), 3, 2), 0.0003, 0.35))
def rr(w, h, r, d, n=14):
    """round a rectangle with round corners, d in from its edge"""
    if r >= w / 2: return [((r - d) * math.cos(i / (4 * n + 4) * TAU), (r - d) * math.sin(i / (4 * n + 4) * TAU)) for i in range(4 * n + 4)]
    r = max(r - d, 0.0008); a, b = w / 2 - d - r, h / 2 - d - r; return [(sx * a + r * math.cos(t), sz * b + r * math.sin(t)) for sx, sz, t0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in [math.radians(t0 + 90 * i / n) for i in range(n + 1)]]
def loft(name, w, h, r, prof, m, cap_=False):
    L = [[(x, y, z) for x, z in rr(w, h, r, d)] for d, y in prof]; n = len(L[0]); P = [p for l in L for p in l]; F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(L) - 1) for i in range(n)]; F += [tuple((len(L) - 1) * n + i for i in range(n))] if cap_ else []; o = mesh(name, P, F, m, smooth=True); return o
def sign(w, h, c, d, r=0.040, snow_=True, screws=True):
    loft('rim', w, h, r, [(0, 0.004), (0, -0.004), (0.0008, -0.0075), (0.0028, -0.0100), (0.0052, -0.0100), (0.0072, -0.0078), (0.0078, -0.0045)], M('old gold')); loft('line', w, h, r, [(0.0135, -0.0058), (0.0139, -0.0068), (0.0149, -0.0068), (0.0153, -0.0058)], M('old gold'))
    loft('face', w, h, r, [(0.0070, -0.0035), (0.0085, -0.0050), (0.012, -0.0058), (0.020, -0.0070), (0.030, -0.0078), (0.040, -0.0082), (min(h / 2 - 0.004, 0.055), -0.0084)], M('enamel', c, d), True)
    if screws:
        for s in (-1, 1): x = s * (w / 2 - 0.030); o = ball('screw', 0.0062, M('old gold'), (x, -0.0072, 0), 28, (1, 0.45, 1)); b = bx(x - 0.0055, x + 0.0055, -0.0106, -0.0094, -0.0008, 0.0008, M('anth2'), 0); b.rotation_euler = (0, 0.5 + s, 0)
    if snow_:
        lip(-w / 2 + 0.012, w / 2 - 0.010, h / 2 - 0.0015, 0.012, -0.0165, 0.030, 0.0125, seed=5)
@mat('anth2')
def _(n): n.bsdf('#1a1206', 0.6)
def cog():
    loft('rim', 0.112, 0.112, 0.056, [(0, 0.004), (0, -0.004), (0.0010, -0.0080), (0.0034, -0.0105), (0.0064, -0.0105), (0.0086, -0.0080), (0.0092, -0.0045)], M('old gold')); loft('face', 0.112, 0.112, 0.056, [(0.008, -0.004), (0.011, -0.0052), (0.018, -0.0066), (0.030, -0.0076), (0.045, -0.0080)], M('enamel', '#0f2a55', '#07142e'), True)
    n = 8; P = []; k = 14
    for i in range(n * k): t = i / k; u = t - math.floor(t); a = t / n * TAU; q = min(1, max(0, (0.5 - abs(u - 0.5) - 0.17) / 0.09)); P.append((0.0208 + 0.0072 * q, a))
    def ring(k0, y, s): return [((r - s) * k0 * math.cos(a), y, (r - s) * k0 * math.sin(a)) for r, a in P]
    hole = lambda r, y: [(r * math.cos(a), y, r * math.sin(a)) for _, a in P]; L = [ring(1, -0.0066, 0), ring(1, -0.0115, 0), ring(1, -0.0130, 0.0012), hole(0.0118, -0.0136), hole(0.0098, -0.0130), hole(0.0092, -0.0112), hole(0.0092, -0.0066)]; m = len(P); mesh('cog', [p for l in L for p in l], [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(len(L) - 1) for i in range(m)], M('old gold'), smooth=True).modifiers.new('e', 'EDGE_SPLIT')
def present():
    """a little present, done up in green with a gold bow, seen from a bit above"""
    s = 0.066; h = 0.050; e = 0.0008; bx(-s / 2, s / 2, -s / 2, s / 2, 0, h, M('satin ball', '#0a5a30'), 0.0022); g = M('old gold')
    for a in (0, 1): b = 0.0085; bx(*((-b, b, -s / 2 - e, s / 2 + e) if a else (-s / 2 - e, s / 2 + e, -b, b)), -e, h + e, g, 0.0022)
    for i in range(6):
        a = i / 6 * TAU + 0.3; k = 0.031 if i % 2 == 0 else 0.025; P = [(k * u * math.cos(a), k * u * math.sin(a), h + 0.002 + z) for u, z in ((0.0, 0.002), (0.35, 0.016), (0.75, 0.024), (1.0, 0.016), (0.85, 0.005), (0.45, 0.002), (0.0, 0.001))]; b = band('bow', P, 0.0135, g, (-math.sin(a), math.cos(a), 0)); b.modifiers.new('s', 'SOLIDIFY').thickness = 0.0006
    ball('knot', 0.0065, g, (0, 0, h + 0.006), 24)
    bpy.context.view_layer.update(); R = Matrix.Rotation(math.radians(24), 4, 'X') @ Matrix.Rotation(math.radians(32), 4, 'Z')
    for o in bpy.data.objects:
        if o.type == 'MESH': o.matrix_world = R @ o.matrix_world
def ribbon():
    H2 = 0.046; nx = 160; nz_ = 24
    def strip(name, X, Yf, z0, h, m, notch=None):
        u, v = np.meshgrid(np.linspace(0, 1, X.size), np.linspace(-1, 1, nz_)); x = np.tile(X, (nz_, 1)); x = x if notch is None else x + notch(u, v); return grid(name, x, Yf(np.tile(X, (nz_, 1)), v), z0 + v * h, m)
    m = M('ribbon satin'); g = M('old gold'); W2 = 0.176
    front = lambda x, v: -0.022 + 0.020 * np.abs(x / W2) ** 5 - 0.0050 * (1 - v ** 2) + 0.0012 * np.sin(x * 34 + v * 1.1)
    strip('band', np.linspace(-W2, W2, nx), front, 0, H2, m)
    for s in (-1, 1):
        for q in (-1, 1): strip('edge', np.linspace(-W2, W2, nx), lambda x, v, q=q: front(x, q * 0.86 + v * 0.045) - 0.0010, q * H2 * 0.86, H2 * 0.045, g)
        a, b = s * 0.236, s * 0.140; X = np.linspace(a, b, 90); t = lambda x: (x - b) / (a - b); wave = lambda x, v: 0.016 + 0.0075 * np.sin(t(x) * 7.5 + v * 0.5) * t(x) + 0.001 * v; nt = lambda u, v: s * -0.026 * (1 - np.abs(v)) * np.clip(1 - u * 1.6, 0, 1); strip('tail', X, wave, -0.017, H2, m, nt)
        for q in (-1, 1): strip('tail edge', X, lambda x, v, q=q: wave(x, q * 0.86 + v * 0.045) - 0.0010, -0.017 + q * H2 * 0.86, H2 * 0.045, g, lambda u, v, q=q: nt(u, q * 0.86 + v * 0.045))
        P = [(s * W2, -0.002, -H2), (s * W2, -0.002, -H2 + 0.026), (s * 0.140, 0.014, -0.017 - H2 + 0.010), (s * 0.140, 0.014, -0.017 - H2)]; mesh('fold', P, [(0, 1, 2, 3)], m)
def lights(on):
    """120 dots of a string that goes on for ever: a thin garland on a wire with four coloured bulbs; on: which are lit"""
    hall.sprays() if hasattr(hall, 'sprays') else None; P0 = 120 * PX; zt = 0.040; Z = lambda x: zt - 0.018 * abs(math.sin(math.pi * (x / P0 * 2))) ** 0.9; C = [('#d01226', '#ff2a34'), ('#1550c0', '#3a86ff'), ('#c97a08', '#ff9a1e'), ('#0f8a3c', '#25e06a')]; r = random.Random(3); sp = []
    for i in range(58): x = (i + 0.5) / 58 * P0; a = r.random() * TAU; sp.append((r.choice(['g0', 'g1']), x, a, r.choice((-1, 1)), r.uniform(0.26, 0.37), r.random() * TAU))
    tube('wire', [(i / 90 * P0 * 3 - P0, 0, Z(i / 90 * P0 * 3 - P0)) for i in range(91)], 0.0016, M('wire'), 8)
    for k in (-1, 0, 1):
        for key, x, a, d, s, ro in sp: o = Vector((0, math.cos(a), math.sin(a))); put(key, Vector((x + k * P0, 0, Z(x))) + o * 0.002, (Vector((d * 0.85, 0, 0)) + o * 0.55).normalized(), Vector((0, -1, 0.4)), s, ro, 'top')
        for i in range(4):
            x = (15 + i * 30) * PX + k * P0; z = Z(x) - 0.013; lit = i % 2 in on; lathe('cap', [(0.0052, 0), (0.0056, 0.004), (0.0056, 0.012), (0.003, 0.014)], M('anth2'), 20, (x, -0.026, z - 0.006)); g = lathe('bulb', [(0.0108 * math.sin(math.pi * q ** 0.80) ** 0.75 * (1 - 0.18 * q) + (0.0045 if q == 1 else 0), 0.034 * q) for q in [i / 18 for i in range(19)]], M('bulb glass', C[i][0], C[i][1], 1.25 if lit else 0.0), 36, (x, -0.026, z - 0.037))
            if lit: g.visible_shadow = False; point((x, -0.026, z - 0.020), 0.16, tuple(hexc(C[i][1])[:3]), 0.008)
@mat('bulb glass')
def _(n, c, e, s): p = n.co(); f = n.new('ShaderNodeLayerWeight'); f.inputs[0].default_value = 0.35; k = n.math('SUBTRACT', 1.0, f.outputs[1]); n.bsdf(c, 0.12, coat=1.0, coatr=0.03, emit=n.mix(e, '#fff2dc', n.map(k, 0.72, 1.0, 0, 0.35)), estr=n.map(k, 0.0, 1.0, s * 0.25, s))
if len(sys.argv) > 4:
    import subprocess
    for n in sys.argv[3:]: subprocess.run([sys.executable, os.path.abspath(__file__), OUT, str(SPP), n])      # (each from a clean start)
    sys.exit()
for name in sys.argv[3:]:
    if name in ('red', 'green', 'blue'): start(420, 100, 0, 5 * PX); sign(400 * PX, 76 * PX, *{'red': ('#9c0512', '#5f020a'), 'green': ('#075229', '#033016'), 'blue': ('#0a2450', '#04122e')}[name])
    if name == 'gift': start(48, 48, 0, 0.034, 1.3, SPP * 2); present()
    if name == 'cog': start(56, 56, spp=SPP * 2); cog()
    if name == 'ribbon': start(200, 60, 0, -4 * PX, 1.35); ribbon()
    if name == 'leaf': start(400, 100, lit=2.2, ev=1.55); mesh('leaf', [(-2, 0, -2), (2, 0, -2), (2, 0, 2), (-2, 0, 2)], [(0, 1, 2, 3)], M('leaf'))
    if name.startswith('lights'): start(120, 64, 60 * PX, 0.025, 0.55); lights({'lights': (), 'lights_a': (0,), 'lights_b': (1,)}[name])
    shoot(f'{OUT}/{name}.png'); print('[made]', name, flush=True)
