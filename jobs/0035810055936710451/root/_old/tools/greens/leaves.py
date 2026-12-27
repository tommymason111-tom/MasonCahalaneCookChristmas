# The leaves, blades and flowers everything green at both houses is made up of (page.py puts them on one page, js/greens.js makes the plants): python leaves.py <out> <dots to a metre> <samples> [only: la0,pr0...]
# Every leaf's a leaf: its own outline, a rib, veins with a puff between them, a fold and a curl. They're put on shoots, looked at from straight above and lit evenly; which way the sun is in the
# garden, and how deep in the plant they are, is put on in the game. All made up here: no photographs
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'hall')); from kit import *; import fir
OUT, PX, SPP = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]); ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None; os.makedirs(OUT, exist_ok=True); clear()
S = setup(64, 64, SPP, 0.0, threads=int(os.environ.get('THR', '4')), denoise=False); S.cycles.use_adaptive_sampling = False; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.8
S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.file_format = 'OPEN_EXR'; S.cycles.transparent_max_bounces = 8
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 2.0; sun.angle = 0.5; so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); so.rotation_euler = (-0.42, 0.30, 0)
C = lambda h: np.array(hexc(h)[:3]); V = lambda *a: np.array(a, 'f8'); K = {}; MESH = []; EXTRA = []
@mat('leaf')
def _(n):
    c = n.attr('col', 'Color'); g = n.new('ShaderNodeNewGeometry'); f = n.attr('col', 'Alpha'); c = n.mix(c, n.mix(c, '#9fb48a', 0.35), g.outputs['Backfacing'])
    b = n.bsdf(c, f, spec=0.5); t = n.new('ShaderNodeBsdfTranslucent'); n.put(t.inputs[0], n.mix(c, '#a5c83a', 0.25)); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.16; n.t.links.new(b.outputs[0], x.inputs[1]); n.t.links.new(t.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])
@mat('petal')
def _(n):
    c = n.attr('col', 'Color'); b = n.bsdf(c, n.attr('col', 'Alpha'), spec=0.25); t = n.new('ShaderNodeBsdfTranslucent'); n.put(t.inputs[0], c); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.35; n.t.links.new(b.outputs[0], x.inputs[1]); n.t.links.new(t.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])

# ---------------------------------------------------------------- a leaf: its foot at 0, along +y, facing +z
def outline(v, a, b, tip): w = np.sin(np.pi * np.clip(v, 0, 1) ** a) ** b; return w * (1 - tip * np.clip((v - 0.6) / 0.4, 0, 1) ** 2)
def leaf(L, W, rng, a=0.85, b=0.8, tip=0.0, fold=0.22, curl=0.5, wave=0.06, serr=0.0, teeth=14, veins=8, relief=0.03, slant=0.45, nv=36, nu=8, cols=('#1c3d16', '#3c6a24', '#8fae55'), age=0.5, margin=None, rough=0.34, stalk=0.06, patch=0.0):
    v = np.linspace(0, 1, nv + 1); u = np.linspace(-1, 1, 2 * nu + 1); vv, uu = np.meshgrid(v, u, indexing='ij'); au = np.abs(uu); s = np.clip((vv - stalk) / (1 - stalk), 0, 1); w = np.maximum(outline(s, a, b, tip), 0.035) * W / 2; ph = rng.uniform(0, 6, 4)
    if serr: w = w * (1 + serr * (((vv * teeth) % 1.0) - 0.6) * (s > 0.03) * au ** 3)
    x = uu * w; q = s - au * slant * (0.35 + 0.65 * (w / (W / 2))) * W / L; f = (q * veins) % 1.0; ve = np.exp(-((f - 0.5) / 0.10) ** 2) * np.clip(1.25 - au, 0, 1); rib = np.exp(-(uu * w / (0.016 * W * (1.3 - s))) ** 2)
    z = fold * np.abs(x) + wave * W * np.sin(vv * 9 + ph[0] + np.sign(uu) * 1.4) * au ** 2 + relief * W * (np.cos((f - 0.5) * TAU) * -0.5) * np.clip(1 - au, 0, 1) * (au > 0.02) - 0.02 * W * rib
    an = curl * vv ** 1.4; dy = np.cos(an) * L / nv; dz = -np.sin(an) * L / nv; y = np.concatenate([[0], np.cumsum(dy[1:, 0])]); zz = np.concatenate([[0], np.cumsum(dz[1:, 0])]); c, sn = np.cos(an), np.sin(an); P = np.stack([x + 0.02 * L * np.sin(vv * 2.5 + ph[1]) * s, y[:, None] + z * sn, zz[:, None] + z * c], -1)
    dk, lt, rb = (C(k) for k in cols); g = np.clip(age + 0.10 * np.sin(vv * 5 + ph[2]) + 0.12 * (0.5 - np.abs(f - 0.5)) - 0.18 * (1 - s), 0, 1)[..., None]; col = dk * (1 - g) + lt * g
    if margin: m = C(margin); e = np.clip((au - 0.62 + 0.16 * np.sin(vv * 23 + ph[3] + np.sign(uu)) + 0.10 * np.sin(vv * 57 + ph[0])) / 0.05, 0, 1)[..., None] * (s[..., None] > 0.02); col = col * (1 - e) + m * e
    col = col * (1 - 0.30 * ve[..., None]) + rb * (0.16 * ve + 0.50 * rib)[..., None] * (0.7 if margin is None else 0.3)
    if patch: k = np.clip(np.sin(vv * 7 + ph[1] + uu * 2) * np.sin(uu * 4 + ph[2]) - 0.35, 0, 1)[..., None] * patch; col = col * (1 - k) + C('#6d5a2c') * k
    n = 2 * nu + 1; i = np.arange(nv)[:, None] * n + np.arange(2 * nu)[None]; F = np.stack([i, i + 1, i + n + 1, i + n], -1).reshape(-1, 4); return P.reshape(-1, 3), F, np.concatenate([np.clip(col, 0, 1), np.full((*col.shape[:2], 1), rough)], -1).reshape(-1, 4)
def rot(ax, a): return np.array(Matrix.Rotation(a, 3, ax))
def put(l, M3, at, mt='leaf'): P, F, c = l; MESH.append((P @ np.asarray(M3).T + at, F, c, mt))
def stem(pts, r0, r1=None, col='#4a5a2c', rough=0.6, n=6, mt='leaf'):
    pts = np.array(pts, 'f8'); r1 = r0 * 0.5 if r1 is None else r1; X = []; k = len(pts); T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    for i, (p, t) in enumerate(zip(pts, T)): s = np.cross(t, (0.13, 0.05, 1.0)); s /= np.linalg.norm(s) + 1e-9; b = np.cross(t, s); r = r0 + (r1 - r0) * i / (k - 1); X += [p + (s * math.cos(j / n * TAU) + b * math.sin(j / n * TAU)) * r for j in range(n)]
    F = np.array([(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(k - 1) for j in range(n)]); MESH.append((np.array(X), F, np.tile([*C(col), rough], (len(X), 1)), mt))
def ball(at, r, col, rough=0.3, sq=(1, 1, 1), n=14, mt='leaf'):
    a, b = np.meshgrid(np.linspace(0, math.pi, n), np.linspace(0, TAU, n * 2 + 1), indexing='ij'); P = np.stack([np.sin(a) * np.cos(b) * sq[0], np.sin(a) * np.sin(b) * sq[1], np.cos(a) * sq[2]], -1) * r + at; m = 2 * n + 1; i = np.arange(n - 1)[:, None] * m + np.arange(2 * n)[None]; MESH.append((P.reshape(-1, 3), np.stack([i, i + 1, i + m + 1, i + m], -1).reshape(-1, 4), np.tile([*C(col), rough], (m * n, 1)), mt))
def wrap(w, h):
    """what's there again to every side of it: a piece that goes on for ever"""
    for P, F, c, mt in list(MESH):
        lo, hi = P.min(0), P.max(0)
        for dx in (-w, 0, w):
            for dy in (-h, 0, h):
                if (dx or dy) and hi[0] + dx > -w / 2 - 0.02 and lo[0] + dx < w / 2 + 0.02 and hi[1] + dy > -h / 2 - 0.02 and lo[1] + dy < h / 2 + 0.02: MESH.append((P + (dx, dy, 0), F, c, mt))
def shot(name, w=None, h=None, px=PX):
    P = np.concatenate([m[0] for m in MESH]) if MESH else None; at = np.cumsum([0] + [len(m[0]) for m in MESH]); obs = []
    for mt in sorted({m[3] for m in MESH}):
        L = [(m, a) for m, a in zip(MESH, at) if m[3] == mt]; a2 = np.cumsum([0] + [len(m[0]) for m, _ in L]); o = mesh(name + mt, np.concatenate([m[0] for m, _ in L]), np.concatenate([m[1] + b for (m, _), b in zip(L, a2)]), M(mt), smooth=True); a = o.data.attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([m[2] for m, _ in L]).astype('f4').ravel()); obs.append(o)
    if EXTRA:
        bpy.context.view_layer.update(); E = []
        for o in EXTRA: q = np.zeros(len(o.data.vertices) * 3, 'f4'); o.data.vertices.foreach_get('co', q); m = np.array(o.matrix_world); E.append(q.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
        P = np.concatenate(([P] if P is not None else []) + E)
    if w is None: x0, y0 = P[:, :2].min(0) - 0.0025; x1, y1 = P[:, :2].max(0) + 0.0025
    else: x0, x1, y0, y1 = -w / 2, w / 2, -h / 2, h / 2
    c = bpy.data.cameras.new('c'); q = bpy.data.objects.new('c', c); S.collection.objects.link(q); S.camera = q; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = x1 - x0; c.clip_start = 0.01; c.clip_end = 9; q.location = ((x0 + x1) / 2, (y0 + y1) / 2, 2)
    S.render.resolution_x, S.render.resolution_y = max(8, round((x1 - x0) * px)), max(8, round((y1 - y0) * px)); S.render.filepath = f'{OUT}/{name}.exr'; bpy.ops.render.render(write_still=True); K[name] = [float(v) for v in (x0, x1, y0, y1)]; print('[', name, S.render.resolution_x, S.render.resolution_y, flush=True)
    for o in obs + EXTRA: bpy.data.objects.remove(o)
    MESH.clear(); EXTRA.clear()
def wanted(n): return not ONLY or n in ONLY
def R(n): return np.random.default_rng(sum(ord(c) * 31 ** i for i, c in enumerate(n)) % 2 ** 31)

# ---------------------------------------------------------------- the kinds of leaf
LA = dict(a=0.92, b=0.62, tip=0.45, fold=0.20, curl=0.55, wave=0.05, veins=9, relief=0.035, nv=84, nu=11, cols=('#17380f', '#3d7020', '#9dba62'), rough=0.24, serr=0.04, teeth=22)      # (cherry laurel: long, glossy)
PR = dict(a=0.85, b=0.75, fold=0.25, curl=0.35, wave=0.02, veins=5, relief=0.02, nv=14, nu=4, cols=('#24491a', '#5b8a34', '#a9c46c'), rough=0.34, stalk=0.04)      # (privet and box: small, plain)
SH = dict(a=0.80, b=0.80, tip=0.35, fold=0.30, curl=0.6, wave=0.07, veins=8, relief=0.05, nv=60, nu=9, cols=('#1d3d1a', '#47713a', '#90ad68'), rough=0.36, serr=0.10, teeth=16)      # (the round bushes: pointed, a little toothed)
HY = dict(a=0.80, b=0.70, tip=0.30, fold=0.16, curl=0.5, wave=0.06, veins=8, relief=0.06, slant=0.7, nv=72, nu=11, cols=('#2c541d', '#5f9038', '#b0c97a'), rough=0.42, serr=0.12, teeth=20)      # (hydrangea: broad, toothed)
VA = dict(a=0.88, b=0.72, fold=0.24, curl=0.4, wave=0.05, veins=6, relief=0.03, nv=22, nu=7, cols=('#3a5a35', '#67845a', '#a5b58c'), margin='#d9dcb0', rough=0.36)      # (spotted and edged with cream)
PH = dict(a=0.85, b=0.75, tip=0.35, fold=0.26, curl=0.55, wave=0.05, veins=8, relief=0.03, nv=60, nu=8, cols=('#5c1410', '#a8281a', '#d8674a'), rough=0.26, serr=0.07, teeth=18)      # (red-tipped)
IV = dict(nv=26, nu=9, cols=('#1b3d1c', '#3f6a33', '#a8bd84'), rough=0.36)
def ivy(L, rng, age):
    """an ivy leaf: five points, pale veins to each"""
    nr, na = 9, 60; r, a = np.meshgrid(np.linspace(0, 1, nr), np.linspace(-math.pi, math.pi, na + 1), indexing='ij'); lobes = [(0, 1.0, 0.62), (1.02, 0.80, 0.58), (-1.02, 0.80, 0.58), (2.05, 0.60, 0.60), (-2.05, 0.60, 0.60)]; e = np.full_like(a, 0.42)
    for c, k, w in lobes: e = np.maximum(e, k * np.exp(-np.abs((a - c) / w) ** 1.5))
    e = np.where(np.abs(a) > 2.75, 0.12 + 0.18 * np.clip((math.pi - np.abs(a)) / 0.39, 0, 1), e); x, y = np.sin(a) * r * e, np.cos(a) * r * e; ph = rng.uniform(0, 6, 3); z = 0.10 * np.sin(a * 5 + 1.57) * r ** 2 - 0.22 * y * y + 0.05 * np.sin(x * 5 + ph[0]); ve = sum(np.exp(-((np.angle(np.exp(1j * (a - c)))) * r / 0.040) ** 2) * (r < 0.93) for c, _, _ in lobes)
    dk, lt, rb = (C(k) for k in IV['cols']); g = np.clip(age + 0.25 * (r - 0.6), 0, 1)[..., None]; col = dk * (1 - g) + lt * g; col = col + (rb - col) * np.clip(ve, 0, 1)[..., None] * 0.55; m = na + 1; i = np.arange(nr - 1)[:, None] * m + np.arange(na)[None]
    return np.stack([x, y + 0.12, z], -1).reshape(-1, 3) * L, np.stack([i, i + 1, i + m + 1, i + m], -1).reshape(-1, 4)[:, ::-1], np.concatenate([col, np.full((*col.shape[:2], 1), 0.36)], -1).reshape(-1, 4)

# ---------------------------------------------------------------- how they grow
def shoot(rng, L, n, make, base=(0, 0, 0), M3=np.eye(3), pairs=False, spread=(1.15, 0.55), lift=0.35, twig=0.0022, bend=0.12, droop=0.0, tilt=0.35, first=0.12, size=None, col='#55682f', top=True):
    """a shoot along +y with its leaves either side, the youngest at its tip. make(rng, how far along it) gives a leaf"""
    t = np.linspace(0, 1, 9); b = rng.normal(0, bend); pts = np.stack([b * L * t ** 2, L * t, -droop * L * t ** 2], -1); wp = pts @ M3.T + base; stem(wp, twig, twig * 0.45, col)
    for i in range(n):
        k = first + (1 - first) * (i + rng.uniform(-0.15, 0.15)) / max(1, n - 1 + (0.35 if top else 0)); k = min(max(k, 0.02), 1); p = np.stack([np.interp(k, t, pts[:, j]) for j in range(3)]); an = spread[0] + (spread[1] - spread[0]) * k
        for sd in ((1, -1) if pairs else ((1 if i % 2 else -1),)):
            r = rot('Z', -sd * an * rng.uniform(0.85, 1.15) - math.atan(2 * b * k)) @ rot('X', lift * rng.uniform(0.2, 1.3)) @ rot('Y', sd * tilt * rng.uniform(-0.6, 1.0)); put(make(rng, k), M3 @ r, base + M3 @ p)
    if top: put(make(rng, 1.0), M3 @ rot('Z', rng.normal(0, 0.15)) @ rot('X', lift * 0.8), base + M3 @ pts[-1])
def rose_of(rng, n, make, turns=2.4, lift=(0.05, 1.05), r0=0.008, at=(0, 0, 0), M3=np.eye(3), under=0):
    """a shoot seen from its tip: the leaves all round it, the big old ones spread flat underneath, the young ones standing up in the middle. under: more of them lower down, showing between"""
    for i in range(under): a = i * 2.4 + 1.1; put(make(rng, 0.0), M3 @ rot('Z', a) @ rot('X', rng.normal(-0.1, 0.1)) @ rot('Y', rng.normal(0, 0.25)), np.array(at) + M3 @ (rot('Z', a) @ V(0, rng.uniform(-0.03, 0.01), -0.035)))
    for i in range(n): k = i / max(1, n - 1); a = i * turns + rng.normal(0, 0.16); up = lift[0] + (lift[1] - lift[0]) * k ** 1.6 + rng.normal(0, 0.08); r = rot('Z', a) @ rot('X', up) @ rot('Y', rng.normal(0, 0.22)); put(make(rng, k), M3 @ r, np.array(at) + M3 @ (rot('Z', a) @ V(0, r0 * (1 - 0.6 * k), 0.035 * k)))
mk = lambda kw, L, W, young=0.5: (lambda rng, k: leaf((L * (1 - young * max(0, k - 0.35) / 0.65)) * rng.uniform(0.86, 1.1), W * (1 - young * 0.9 * max(0, k - 0.35) / 0.65) * rng.uniform(0.9, 1.08), rng, age=float(np.clip(0.18 + 0.62 * k ** 2 + rng.normal(0, 0.10), 0, 1)), **kw))
def wall(rng, w, h, n, make, layers=3, deep=0.035, lean=0.5, jit=0.6, up=0.55):
    """looking straight at a clipped hedge: leaves over leaves, the dark between them, going on for ever"""
    for l in range(layers):
        for i in range(n):
            x, y = rng.uniform(-w / 2, w / 2), rng.uniform(-h / 2, h / 2); a = rng.normal(0, 1.25); put(make(rng, rng.uniform(0, 1) * (1 - 0.25 * l)), rot('Z', a) @ rot('X', rng.normal(0.18, lean)) @ rot('Y', rng.normal(0, jit)), V(x, y, -l * deep + rng.uniform(-0.012, 0.012)))
    MESH.append((V((-w, -h, -layers * deep - 0.03), (w, -h, -layers * deep - 0.03), (w, h, -layers * deep - 0.03), (-w, h, -layers * deep - 0.03)), np.array([[0, 1, 2, 3]]), np.tile([*C('#10180b'), 0.9], (4, 1)), 'leaf'))

# ================================================================ the pictures
if wanted('la0'): r = R('la0'); rose_of(r, 12, mk(LA, 0.125, 0.050), under=7); shot('la0')
if wanted('la1'): r = R('la1b'); rose_of(r, 9, mk(LA, 0.115, 0.047), lift=(0.0, 0.8), under=5); rose_of(r, 8, mk(LA, 0.10, 0.042), at=(0.062, 0.065, 0.02), lift=(0.0, 0.9), under=3); shot('la1')
if wanted('la2'): r = R('la2'); shoot(r, 0.17, 12, mk(LA, 0.110, 0.045, 0.35), spread=(1.05, 0.5), twig=0.003); shot('la2')
if wanted('laW'): r = R('laW'); wall(r, 0.60, 0.60, 125, mk(LA, 0.12, 0.046, 0.3), layers=4); wrap(0.6, 0.6); shot('laW', 0.6, 0.6)
def small(name, kw, L, W, n, sh, R0=0.058, seed='', young=0.35, pairs=5):
    """a tuft of the little shoots a clipped bush is covered in, seen from outside"""
    r = R(name + seed)
    for i in range(n): k = i / n; d = R0 * math.sqrt(1 - k) * r.uniform(0.85, 1.12); a = i * 2.39996; shoot(r, sh * r.uniform(0.75, 1.15), pairs, mk(kw, L, W, young), base=V(math.sin(-a) * d, math.cos(a) * d, 0.030 * k), M3=rot('Z', a + r.normal(0, 0.5)) @ rot('X', 0.15 + 0.95 * k + r.normal(0, 0.15)), pairs=True, twig=0.0010, spread=(1.1, 0.6), tilt=0.5, first=0.05)
    shot(name)
if wanted('pr0'): small('pr0', PR, 0.031, 0.0150, 26, 0.048)
if wanted('pr1'): small('pr1', PR, 0.028, 0.0145, 22, 0.052, 0.052, 'b')
if wanted('pr2'):
    r = R('pr2'); shoot(r, 0.19, 9, mk(PR, 0.034, 0.0155, 0.3), pairs=True, twig=0.0014, first=0.25)
    for s, y in ((1, 0.05), (-1, 0.075), (1, 0.105)): shoot(r, 0.075, 5, mk(PR, 0.030, 0.014, 0.3), base=V(0, y, 0), M3=rot('Z', -s * 0.85), pairs=True, twig=0.0010, first=0.2)
    shot('pr2')
if wanted('prW'):
    r = R('prW'); wall(r, 0.40, 0.40, 430, mk(PR, 0.031, 0.0148, 0.2), layers=5, deep=0.012, lean=0.45, jit=0.55); wrap(0.4, 0.4); shot('prW', 0.4, 0.4)
if wanted('sh0'): r = R('sh0'); rose_of(r, 13, mk(SH, 0.088, 0.042), lift=(0.0, 1.0), under=6); shot('sh0')
if wanted('sh1'): r = R('sh1'); shoot(r, 0.17, 7, mk(SH, 0.080, 0.036, 0.3), pairs=True, spread=(1.15, 0.6), twig=0.0022); shot('sh1')
if wanted('hy0'): r = R('hy0'); rose_of(r, 9, mk(HY, 0.135, 0.078), turns=1.57 + 0.12, lift=(0.0, 0.9), under=4); shot('hy0')
if wanted('va0'): small('va0', VA, 0.040, 0.021, 15, 0.050, 0.055, '', 0.3, 4)
if wanted('ph0'): r = R('ph0'); rose_of(r, 14, mk(PH, 0.090, 0.036), lift=(0.0, 1.1), under=6); shot('ph0')
if wanted('ph1'): r = R('ph1'); shoot(r, 0.17, 12, mk(PH, 0.082, 0.032, 0.3), spread=(1.1, 0.5), twig=0.002, col='#5a2018'); shot('ph1')
for q, (n, L) in dict(iv0=(12, 0.34), iv1=(9, 0.25)).items():
    if not wanted(q): continue
    r = R(q); t = np.linspace(0, 1, 14); x = 0.016 * np.sin(t * 7 + r.uniform(0, 6)); stem(np.stack([x, -L * t, 0 * t], -1), 0.0014, 0.0008, '#5b4a35')      # (hanging down: its top's at 0)
    for i in range(n): k = (i + 0.3) / n; s = 1 if i % 2 else -1; put(ivy(0.052 * (1 - 0.45 * k) * r.uniform(0.85, 1.1), r, 0.25 + 0.5 * k), rot('Z', math.pi + s * r.uniform(0.35, 1.1)) @ rot('X', r.uniform(-0.3, 0.35)), V(np.interp(k, t, x) + s * 0.006, -L * k, 0.004))
    shot(q)
if wanted('ja0'):
    r = R('ja0')
    for b, a, L in (((0, 0, 0), 0.1, 0.25), ((0, 0.05, 0), -0.75, 0.15), ((0.01, 0.09, 0), 0.8, 0.14)): shoot(r, L, 7, mk(dict(PR, cols=('#234a22', '#4f7f3a', '#9dbb70')), 0.034, 0.0165, 0.3), base=V(*b), M3=rot('Z', a), pairs=True, twig=0.0012, first=0.15, bend=0.25)
    for x, y in ((0.03, 0.20), (-0.07, 0.15), (0.075, 0.17), (0.012, 0.245)):
        for i in range(5): put(leaf(0.013, 0.009, r, a=0.75, b=0.6, fold=0.05, curl=0.4, wave=0, veins=2, relief=0, nv=8, nu=3, cols=('#e8e6dc', '#fbfaf4', '#e8e4c8'), rough=0.6, stalk=0.0), rot('Z', i * TAU / 5 + x * 9) @ rot('X', 0.15), V(x, y, 0.03), 'petal')
        ball(V(x, y, 0.031), 0.0016, '#d8c25a', mt='petal')
    shot('ja0')
if wanted('fe0'):      # (a fern's frond: a rib with a row of narrow leaflets either side, shorter to the tip)
    r = R('fe0'); L = 0.42; n = 30; t = np.linspace(0, 1, 16); stem(np.stack([0.02 * t ** 2, L * t, -0.03 * t ** 2], -1), 0.0018, 0.0005, '#5d7a35')
    for i in range(n):
        k = 0.10 + 0.90 * i / n; l = 0.072 * math.sin(math.pi * min(1, 0.16 + 0.84 * k) ** 0.9) ** 0.75 + 0.006
        for s in (1, -1): put(leaf(l * r.uniform(0.93, 1.05), 0.0125, r, a=0.62, b=0.6, fold=0.12, curl=0.45, wave=0.12, veins=9, relief=0.02, nv=20, nu=3, serr=0.22, teeth=11, cols=('#1f5a24', '#4a9438', '#8fc060'), age=0.35 + 0.35 * k + r.normal(0, 0.06), rough=0.42, stalk=0.0), rot('Z', -s * (1.32 - 0.45 * k)) @ rot('Y', s * 0.25), V(0.02 * k * k, L * k, -0.03 * k * k))
    shot('fe0')
for q, cols, age, W in (('co0', ('#2a5226', '#5a8a42', '#7ba258'), 0.5, 0.042), ('co1', ('#7a5a34', '#b8925a', '#cfae78'), 0.5, 0.036)):      # (a cabbage palm's blade, green, and an old one gone brown)
    if not wanted(q): continue
    r = R(q); P, F, c = leaf(0.72, W, r, a=0.52, b=0.45, tip=0.0, fold=0.28, curl=0.0, wave=0.0, veins=0, relief=0.0, nv=90, nu=12, cols=cols, age=age, rough=0.4, stalk=0.0); u = np.tile(np.linspace(-1, 1, 25), 91); v = np.repeat(np.linspace(0, 1, 91), 25); st = 0.86 + 0.14 * np.sin(u * 34 + 0.6 * np.sin(v * 9)) + 0.05 * np.sin(u * 11 + v * 3); c[:, :3] *= (st * (0.72 + 0.35 * np.clip(v * 3, 0, 1)))[:, None]
    if q == 'co0': tipk = np.clip((v - 0.93) / 0.07, 0, 1)[:, None] * 0.7; c[:, :3] = c[:, :3] * (1 - tipk) + C('#a8854c') * tipk
    MESH.append((P, F, c, 'leaf')); shot(q)
def blade(r, L, W, cols, age, base, a, lean, curl, dry=0.0):
    P, F, c = leaf(L, W, r, a=0.42, b=0.42, fold=0.35, curl=curl, wave=0, veins=0, relief=0, nv=14, nu=2, cols=cols, age=age, rough=0.45, stalk=0.0); v = np.repeat(np.linspace(0, 1, 15), 5)[:, None]; c[:, :3] = c[:, :3] * (0.55 + 0.55 * v) ; d = np.clip((v - 1 + dry) / 0.12, 0, 1) if dry else 0; c[:, :3] = c[:, :3] * (1 - d) + C('#b09a5a') * d; put((P, F, c), rot('Z', a) @ rot('X', lean) @ rot('Y', r.normal(0, 0.9)), base)
for q, n, w, h in (('gr0', 70, 0.26, 0.15), ('gr1', 52, 0.22, 0.19), ('gr2', 95, 0.26, 0.07)):      # (rough grass at the foot of a wall or a post; the last one short, as the mower leaves it)
    if not wanted(q): continue
    r = R(q)
    for i in range(n): x = r.normal(0, w * 0.24) if q != 'gr2' else r.uniform(-w / 2, w / 2); x = float(np.clip(x, -w / 2, w / 2)); l = h * r.uniform(0.45, 1.05) * (1 - 0.45 * abs(x) / (w / 2)); blade(r, l, r.uniform(0.0032, 0.0056), ('#38591c', '#7f9f3c', '#a9bf62'), float(np.clip(r.normal(0.5, 0.25), 0, 1)), V(x, 0, r.uniform(-0.02, 0.02)), -x / (w / 2) * 0.55 + r.normal(0, 0.22), r.normal(0, 0.12), r.uniform(0.0, 1.3), dry=0.45 if r.random() < 0.16 else 0.12 if r.random() < 0.3 else 0)
    shot(q)
# ---- winter flowers, each from above or from the side, whichever way it's seen
def flower(name, petals, eye=None):
    r = R(name)
    for (a, L, W, z, cols, kw) in petals: put(leaf(L, W, r, **{**dict(a=0.62, b=0.55, fold=-0.05, curl=0.35, wave=0.10, veins=9, relief=0.02, nv=26, nu=9, cols=cols, age=0.6, rough=0.62, stalk=0.0, slant=0.2), **kw}), rot('Z', a) @ rot('X', 0.10), V(0, 0, z), 'petal')
    if eye: eye(r)
def pansy(name, up, low, blot, eyec='#f2c21a'):
    if not wanted(name): return
    P0 = len(MESH); flower(name, [(0.42, 0.031, 0.036, 0.0, up, {}), (-0.42, 0.031, 0.036, 0.001, up, {}), (1.45, 0.028, 0.032, 0.003, low, {}), (-1.45, 0.028, 0.032, 0.0035, low, {}), (math.pi, 0.032, 0.046, 0.005, low, dict(a=0.60, b=0.50))])
    for i, (P, F, c, mt) in enumerate(MESH[P0:]):
        if i < 2: continue
        d = np.hypot(P[:, 0], P[:, 1]); a = np.arctan2(P[:, 0], P[:, 1]); k = np.clip((0.0175 + 0.0035 * np.sin(a * 17) - d) / 0.0025, 0, 1)[:, None]; c[:, :3] = c[:, :3] * (1 - k) + C(blot) * k; k = np.clip((0.0050 - d) / 0.0012, 0, 1)[:, None]; c[:, :3] = c[:, :3] * (1 - k) + C(eyec) * k
    ball(V(0, 0, 0.0062), 0.0022, eyec, mt='petal'); shot(name, px=PX * 1.2)
pansy('pa0', ('#e8b810', '#fbd93a', '#e0a010'), ('#e8b810', '#ffe04a', '#e0a010'), '#3a0f28'); pansy('pa1', ('#3b2b8f', '#6a58c8', '#2a1a70'), ('#d8d4ee', '#f6f4ff', '#a090d0'), '#2a1766'); pansy('pa2', ('#5a0f1c', '#8f1f30', '#4a0a16'), ('#c8a010', '#f0cc30', '#b08010'), '#3a0a12')
if wanted('pr3'):      # (a primrose: five notched pale yellow petals)
    flower('pr3', [(i * TAU / 5, 0.020, 0.021, 0.001 * i, ('#e8dc7a', '#fbf4b4', '#e8c84a'), dict(a=0.55, b=0.5)) for i in range(5)]); ball(V(0, 0, 0.004), 0.0045, '#e8b820', sq=(1, 1, 0.5), mt='petal'); shot('pr3', px=PX * 1.2)
if wanted('pe0'): flower('pe0', [(i * TAU / 5, 0.021, 0.024, 0.0008 * i, ('#e6b8cc', '#fdf0f4', '#d890b0'), dict(a=0.56, b=0.5)) for i in range(5)]); ball(V(0, 0, 0.003), 0.0028, '#e8d060', sq=(1, 1, 0.5), mt='petal'); shot('pe0', px=PX * 1.2)
if wanted('cy0'):      # (cyclamen: swept-back petals on red stalks over marbled leaves; from the side)
    r = R('cy0')
    for i in range(9): put(leaf(0.050, 0.052, r, a=0.75, b=0.55, fold=0.05, curl=0.7, wave=0.03, veins=5, relief=0.02, nv=20, nu=8, cols=('#1f4a2a', '#4c7a50', '#b8ccb0'), age=r.uniform(0.2, 0.8), rough=0.4, serr=0.05), rot('Z', r.uniform(-1.7, 1.7)) @ rot('X', r.uniform(-0.5, 0.2)), V(r.normal(0, 0.022), r.uniform(-0.01, 0.03), r.uniform(-0.03, 0.0)))
    for i in range(7):
        x, y = (i - 3) * 0.017 + r.normal(0, 0.005), 0.075 + 0.03 * math.cos((i - 3) * 0.45) + r.normal(0, 0.008); z = 0.01 + 0.004 * i; stem([V(x * 0.4, 0.0, 0), V(x * 0.8, y * 0.6, z), V(x, y - 0.004, z), V(x + 0.004, y, z + 0.004)], 0.0012, 0.0010, '#7a3a3a')
        for j in range(5): put(leaf(0.030, 0.015, r, a=0.70, b=0.6, fold=0.10, curl=0.4, wave=0.10, veins=0, relief=0, nv=16, nu=4, cols=('#a8124a', '#e84a8a', '#c02060'), age=r.uniform(0.35, 0.9), rough=0.55, stalk=0), rot('Z', (j - 2) * 0.42 + r.normal(0, 0.1)) @ rot('X', r.uniform(-0.3, 0.3)) @ rot('Y', (j - 2) * 0.3), V(x, y, z + 0.004 - abs(j - 2) * 0.002), 'petal')
    shot('cy0')
for q, cols in (('he0', ('#d8d4c8', '#fbfaf2', '#e8e4d0')), ('he1', ('#8a2a78', '#d070b8', '#a04090'))):      # (heather: spikes crowded with bells over needles of leaves; from the side)
    if not wanted(q): continue
    r = R('he')
    for i in range(17):
        a = (i - 8) * 0.115 + r.normal(0, 0.05); L = 0.13 * r.uniform(0.8, 1.1) * (1 - 0.03 * abs(i - 8)); b = V((i - 8) * 0.0035, 0, r.uniform(-0.02, 0.02)); M3 = rot('Z', -a); t = np.linspace(0, 1, 6); stem((np.stack([0 * t, L * t, 0 * t], -1)) @ M3.T + b, 0.0010, 0.0006, '#5a4a30')
        for j in range(26): k = j / 26; put(leaf(0.010, 0.0022, r, a=0.6, b=0.5, fold=0.1, curl=0.3, wave=0, veins=0, relief=0, nv=4, nu=1, cols=('#2c4a24', '#5f7f3c', '#8a9a5a'), age=r.uniform(0.2, 0.9), rough=0.5, stalk=0), M3 @ rot('Z', r.uniform(-1.2, 1.2)) @ rot('X', r.uniform(-0.5, 0.5)), b + M3 @ V(0, L * k * 0.62, 0))
        for j in range(24): k = 0.40 + 0.60 * j / 24; s = r.uniform(-1, 1); g = r.uniform(0.2, 1); c = C(cols[0]) * (1 - g) + C(cols[1]) * g; ball(b + M3 @ V(s * 0.0050 * (1.15 - 0.5 * k), L * k, math.sqrt(max(0, 1 - s * s)) * 0.005), 0.0027 * r.uniform(0.8, 1.15), '#ffffff', 0.6, (1, 1.45, 1), 6, 'petal'); MESH[-1][2][:, :3] = c
    shot(q)
if wanted('hyd'):      # (a hydrangea's head: a dome of little four-petalled flowers)
    r = R('hyd'); n = 150
    for i in range(n):
        z = 1 - 0.92 * (i + 0.5) / n; a = i * 2.39996; q = math.sqrt(1 - z * z); d = V(q * math.cos(a), q * math.sin(a), z); up = np.cross(d, V(0.3, 0.2, 1)); up /= np.linalg.norm(up); M3 = np.stack([np.cross(up, d), up, d], 1); g = r.uniform(0.1, 1.0); w0 = r.uniform(0, 1)
        for j in range(4): put(leaf(0.0125, 0.0125, r, a=0.62, b=0.5, fold=0.08, curl=0.3, wave=0.05, veins=5, relief=0.03, nv=8, nu=3, cols=(('#a83e86', '#e08ac4', '#c05aa0') if w0 < 0.7 else ('#8a5ab0', '#d6a2dc', '#a070b8')), age=g, rough=0.62, stalk=0), M3 @ rot('Z', j * TAU / 4 + a) @ rot('X', 0.12), d * 0.070 * r.uniform(0.95, 1.03), 'petal')
        ball(d * 0.073, 0.0014, '#e8d8c0', n=5, mt='petal')
    ball(V(0, 0, -0.01), 0.062, '#3a2433', 0.9); shot('hyd')
if wanted('ro0'):      # (a white rose, open)
    r = R('ro0')
    for ring, (n, l, w, up) in enumerate(((6, 0.040, 0.044, 0.15), (5, 0.034, 0.038, 0.55), (5, 0.026, 0.030, 0.95), (4, 0.018, 0.022, 1.25))):
        for i in range(n): put(leaf(l, w, r, a=0.60, b=0.48, fold=-0.06, curl=-0.7 - 0.25 * ring, wave=0.05, veins=0, relief=0, nv=14, nu=6, cols=('#e2dccb', '#fdfbf4', '#efe9d8'), age=r.uniform(0.4, 1.0), rough=0.6, stalk=0), rot('Z', i * TAU / n + ring * 0.6 + r.normal(0, 0.08)) @ rot('X', up), V(0, 0, 0.003 * ring), 'petal')
    ball(V(0, 0, 0.010), 0.0055, '#efe2b8', mt='petal'); shot('ro0')
# ---- for the vases indoors
if wanted('an0'):      # (a white anemone: two rings of petals, a black middle with its ring of stamens)
    flower('an0', [(i * TAU / 6 + 0.5 * (i // 6), 0.034 - 0.003 * (i // 6), 0.030, 0.0012 * i, ('#d9d6cc', '#fcfbf6', '#e6e2d6'), dict(a=0.60, b=0.5, curl=-0.35)) for i in range(12)]); r = R('an')
    for i in range(46): q = i * 2.39996; d = 0.0085 + 0.0045 * r.uniform(0, 1); ball(V(math.cos(q) * d, math.sin(q) * d, 0.017 + 0.003 * r.uniform(0, 1)), 0.00085, '#14121c', n=5, mt='petal')
    ball(V(0, 0, 0.012), 0.0068, '#0d0c14', 0.7, mt='petal'); shot('an0', px=PX * 1.2)
if wanted('lv0'):      # (lavender: a grey-green stalk, whorls of little violet flowers up the top half of it; from the side)
    r = R('lv0'); t = np.linspace(0, 1, 12); X = lambda k: V(0.006 * math.sin(k * 2.2), 0.24 * k, 0); stem(np.stack([X(k) for k in t]), 0.0012, 0.0008, '#6f8a5c')
    for j in range(13):
        k = 0.60 + 0.40 * j / 12; w = 0.0075 * (1 - 0.55 * ((j - 4) / 9) ** 2 if j > 4 else 1.0)
        for i in range(9): q = i / 9 * TAU + j; g = r.uniform(0, 1); c = C('#4a3590') * (1 - g) + C('#9a80d8') * g; ball(X(k) + V(math.cos(q) * w, r.uniform(-0.003, 0.003), math.sin(q) * w), 0.0036 * r.uniform(0.8, 1.15), '#%02x%02x%02x' % tuple(int(255 * min(1, max(0, v)) ** (1 / 2.2)) for v in c), 0.6, sq=(0.9, 1.4, 0.9), n=6)
    for s, y in ((1, 0.05), (-1, 0.08)): put(leaf(0.055, 0.006, r, a=0.6, b=0.5, fold=0.2, curl=0.3, wave=0, veins=0, relief=0, nv=10, nu=2, cols=('#4d6a48', '#7d9a70', '#a0b890'), rough=0.6, stalk=0), rot('Z', -s * 0.35), X(y / 0.24))
    shot('lv0')
if wanted('tw0'):      # (a bare black twig, yellow blossom all the way up it; from the side)
    r = R('tw0'); L = 0.62; X = lambda k: V(0.018 * math.sin(k * 3.0) + 0.012 * math.sin(k * 8), L * k, 0); t = np.linspace(0, 1, 26); stem(np.stack([X(k) for k in t]), 0.0026, 0.0011, '#2a211c', 0.7)
    TW = [(X, 0.12, 1.0)]
    for s, k0, l in ((1, 0.34, 0.20), (-1, 0.50, 0.17), (1, 0.66, 0.12)):
        f = lambda k, s=s, k0=k0, l=l: X(k0) + V(s * l * 0.34 * k * (1.1 - 0.35 * k), l * k, 0.004); stem(np.stack([f(k) for k in np.linspace(0, 1, 8)]), 0.0016, 0.0008, '#2a211c', 0.7); TW.append((f, 0.25, 0.5))
    for f, a, n in TW:
        for i in range(int(17 * n)):
            k = a + (1 - a) * (i + r.uniform(0.1, 0.9)) / int(17 * n); s = 1 if i % 2 else -1; at = f(min(k, 1.0)) + V(s * 0.006, 0, 0.004)
            for j in range(4): put(leaf(0.0135, 0.0078, r, a=0.7, b=0.55, fold=0.1, curl=0.5, wave=0.05, veins=0, relief=0, nv=8, nu=3, cols=('#d89c10', '#ffd83a', '#f0b820'), age=r.uniform(0.3, 1.0), rough=0.6, stalk=0), rot('Z', j * TAU / 4 + i) @ rot('X', r.uniform(0.2, 0.9)), at, 'petal')
    shot('tw0')
# ---- come down off the trees and blown into the corners
for q, kw, L, W in (('le0', dict(a=0.8, b=0.7, tip=0.2, serr=0.16, teeth=13, cols=('#7a4a1c', '#b87a30', '#5a3414')), 0.078, 0.048), ('le1', dict(a=0.78, b=0.65, serr=0.05, cols=('#5a3a1c', '#8a5c30', '#3c2410')), 0.070, 0.044), ('le2', dict(a=0.8, b=0.7, tip=0.3, serr=0.10, teeth=16, cols=('#a8862a', '#d8b848', '#8a6a20')), 0.066, 0.038), ('le3', dict(a=0.75, b=0.6, serr=0.0, cols=('#6a2a18', '#9a4426', '#441a0e')), 0.060, 0.046)):
    if wanted(q): r = R(q); put(leaf(L, W, r, fold=0.12, curl=0.7, wave=0.16, veins=7, relief=0.05, nv=36, nu=9, rough=0.6, age=0.55, patch=0.6, stalk=0.14, **{**kw}), np.eye(3), V(0, 0, 0)); shot(q)
if wanted('ho0'):      # (holly, with its berries)
    r = R('ho0')
    for i, (a, L) in enumerate(((2.3, 0.075), (-2.2, 0.078), (1.2, 0.082), (-1.15, 0.080), (0.35, 0.078), (-0.3, 0.074))): put(leaf(L, 0.044, r, a=0.85, b=0.7, fold=0.22, curl=0.45, wave=0.16, veins=6, relief=0.04, serr=0.55, teeth=5.5, cols=('#143a18', '#2f6628', '#8cab66'), age=r.uniform(0.2, 0.7), rough=0.2), rot('Z', a) @ rot('X', 0.15) @ rot('Y', r.normal(0, 0.2)), V(0, 0, 0.002 * i))
    for x, y in ((0.0, 0.004), (0.010, -0.006), (-0.011, -0.005), (0.004, 0.015), (-0.008, 0.011)): ball(V(x, y, 0.014), 0.0058, '#a80c08', 0.2)
    shot('ho0')
if wanted('fi0'): EXTRA.append(fir.spray('g', length=0.20, rng=np.random.default_rng(7), side=11, fan=0.5, bushy=0.35, per=2100, W=0.0019)); shot('fi0')
if wanted('ba0'):      # (a cabbage palm's trunk, or a clipped tree's stem: grey-brown, ringed, cracked. It goes on round and up for ever)
    n, m = 160, 400; u, v = np.meshgrid(np.arange(n + 1) / n, np.arange(m + 1) / m, indexing='xy'); r = R('ba0'); h = sum(np.sin(TAU * (u * int(a) + v * int(b)) + p) / (1 + 0.35 * (a + b)) for a, b, p in zip(r.integers(1, 26, 60), r.integers(0, 40, 60), r.uniform(0, 6, 60))) * 0.10; ring = 0.5 + 0.5 * np.sin(TAU * v * 11 + 0.9 * np.sin(TAU * u * 2) + 0.5 * np.sin(TAU * u * 5 + 1)); cr = np.clip(np.sin(TAU * u * 11 + 3.0 * h * 3 + 0.7 * np.sin(TAU * v * 3) + 0.5 * np.sin(TAU * v * 8 + 2)) * (0.5 + 0.5 * np.sin(TAU * (v * 5 + u * 3) + 5 * h)) - 0.55, 0, 1) * 3; z = 0.004 * h + 0.0030 * ring ** 3 - 0.004 * cr; g = np.clip(0.52 + 0.55 * h + 0.18 * ring - 0.5 * cr, 0, 1)[..., None]
    i = np.arange(m)[:, None] * (n + 1) + np.arange(n)[None]; c = C('#4e4438') * (1 - g) + C('#a39a88') * g; MESH.append((np.stack([(u - 0.5) * 0.12, (v - 0.5) * 0.36, z], -1).reshape(-1, 3), np.stack([i, i + 1, i + n + 2, i + n + 1], -1).reshape(-1, 4), np.concatenate([c, np.full((*c.shape[:2], 1), 0.85)], -1).reshape(-1, 4), 'leaf')); shot('ba0', 0.12, 0.36)
F = f'{OUT}/leaves.json'; old = json.load(open(F)) if os.path.exists(F) else {}; old.update(K); json.dump(old, open(F, 'w')); print('[ done', len(K), flush=True)
