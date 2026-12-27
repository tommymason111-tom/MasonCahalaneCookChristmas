# The pictures the houses' Christmas trees are made up of (tree.py puts them together): python sprigs.py <out> <dots to a metre> <samples> [only: b0,s1...]
# Whole bushy ends of branches (every needle a needle: ../hall/fir.py), single shoots, what you see looking into the middle of a thick tree, and a length of tinsel. Each from straight above, evenly
# lit; the light there is in the house is put on them corner by corner (tree.py)
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'hall')); from kit import *; import fir
OUT, PX, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None; os.makedirs(OUT, exist_ok=True); clear()
S = setup(64, 64, SPP, 0.0, threads=int(os.environ.get('THR', '4')), denoise=False); S.cycles.use_adaptive_sampling = False; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.9
S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.file_format = 'OPEN_EXR'; S.cycles.transparent_max_bounces = 8
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 1.8; sun.angle = 0.6; so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); so.rotation_euler = (0.45, -0.45, 0)
K = {}; HERE = []
def add(o): HERE.append(o); return o
def sp(seed, length, side, fan, bushy, W=0.0018, per=2300, droop=0.05): return add(fir.spray(f'x{seed}', length=length, rng=np.random.default_rng(seed), side=side, fan=fan, bushy=bushy, per=per, W=W, droop=droop))
def turned(o, roll, at=(0, 0, 0), yaw=0.0, s=1.0): o.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(s, 4); return o
def shot(name, w=None, h=None):
    """HERE, from above. w, h: only the middle of it, that big (a piece of something that goes on)"""
    if w is None:
        bpy.context.view_layer.update(); P = []
        for o in HERE: V = np.zeros(len(o.data.vertices) * 3, 'f4'); o.data.vertices.foreach_get('co', V); m = np.array(o.matrix_world); P.append(V.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
        P = np.concatenate(P); x0, y0 = P[:, :2].min(0) - 0.002; x1, y1 = P[:, :2].max(0) + 0.002
    else: x0, x1, y0, y1 = -w / 2, w / 2, 0, h
    c = bpy.data.cameras.new('c'); q = bpy.data.objects.new('c', c); S.collection.objects.link(q); S.camera = q; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = x1 - x0; c.clip_start = 0.01; c.clip_end = 9; q.location = ((x0 + x1) / 2, (y0 + y1) / 2, 2)
    S.render.resolution_x, S.render.resolution_y = max(8, round((x1 - x0) * PX)), max(8, round((y1 - y0) * PX)); S.render.filepath = f'{OUT}/{name}.exr'; bpy.ops.render.render(write_still=True); K[name] = [float(v) for v in (x0, x1, y0, y1)]; print('[', name, S.render.resolution_x, S.render.resolution_y, flush=True)
    for o in HERE: bpy.data.objects.remove(o)
    HERE.clear()
def wanted(n): return not ONLY or n in ONLY
rng = np.random.default_rng(5); U = rng.uniform
# (the thick ones: the end of a bough, a shoot along the top and one to each side of it, the lower ones showing dark between)
for n, (seed, L, fan) in dict(b0=(31, 0.34, 0.42), b1=(41, 0.33, 0.46), b2=(51, 0.25, 0.60)).items():
    if not wanted(n): continue
    turned(sp(seed, L, 15, fan, 0.12), 0.05, (0, 0, 0.02)); turned(sp(seed + 1, L * 0.94, 14, fan, 0.2), 0.75, (0.012, -0.004, 0.0), -0.12); turned(sp(seed + 2, L * 0.94, 14, fan, 0.2), -0.75, (-0.012, -0.004, 0.0), 0.12)
    turned(sp(seed + 3, L * 0.80, 12, fan * 1.1, 0.4), 0.1, (0, 0.0, -0.035), 0.06); shot(n)
for n, (seed, L, fan, bu) in dict(s0=(61, 0.30, 0.42, 0.10), s1=(71, 0.27, 0.48, 0.25), s2=(81, 0.20, 0.52, 0.7)).items():
    if wanted(n): sp(seed, L, 13, fan, bu); shot(n)
if wanted('core'):      # (looking in: shoots hanging every way, one over another, going away into the dark)
    kinds = [fir.spray(f'c{i}', length=0.26, rng=np.random.default_rng(90 + i), side=12, fan=0.46, bushy=0.35, per=1500, W=0.0021) for i in range(4)]; w, h = 0.40, 0.32; k = 0
    for o in kinds: o.location = (0, 0, -50)
    for lay in range(5):
        for i in range(22):
            x, y = U(-w / 2, w / 2), U(-0.05, h + 0.12); a = math.pi + rng.normal(0, 0.55)
            for dx in (-w, 0, w):
                if abs(x + dx) < w / 2 + 0.16: q = inst(kinds[k % 4], Matrix.Translation((x + dx, y, -lay * 0.045)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(0.6 * math.sin(k * 2.4), 4, 'Y') @ Matrix.Rotation(-0.25, 4, 'X')); HERE.append(q)
            k += 1
    shot('core', w, h)
if wanted('tinsel'):      # (thin strips of foil off a thread, every way round, a few of them catching the light. White: it's coloured in the game)
    n = 2600; w = 0.20; t = U(-w / 2 - 0.04, w / 2 + 0.04, n); a = U(0, TAU, n); L = 0.024 * U(0.7, 1.15, n); lean = rng.normal(0, 0.35, n); d = np.stack([np.sin(lean), np.cos(lean) * np.cos(a), np.cos(lean) * np.sin(a)], 1); s = np.cross(d, rng.normal(size=(n, 3))); s /= np.linalg.norm(s, axis=1)[:, None]; b = np.stack([t, np.full(n, 0.03), np.zeros(n)], 1); W = 0.0011; bend = rng.normal(0, 0.18, (n, 3))
    P = np.stack([b - s * W / 2, b + s * W / 2, b + (d * 0.55 + bend * 0.2) * L[:, None] + s * W / 2, b + (d * 0.55 + bend * 0.2) * L[:, None] - s * W / 2, b + (d + bend) * L[:, None] + s * W / 2, b + (d + bend) * L[:, None] - s * W / 2], 1).reshape(-1, 3); o = np.arange(n)[:, None] * 6; m = bpy.data.materials.new('foil'); N(m).bsdf('#e8e8e8', 0.25, 1.0); add(mesh('tinsel', P, np.concatenate([o + [0, 1, 2, 3], o + [3, 2, 4, 5]]), m)); shot('tinsel', w, 0.06)
json.dump(K, open(f'{OUT}/sprigs.json', 'w')); print('[ done', K, flush=True)
