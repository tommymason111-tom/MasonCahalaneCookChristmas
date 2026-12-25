# THE BIG SPRUCE IN THE FRONT BED AT TEWKES ROAD (js/streetfir.js puts it together): the pictures its boughs are made of. The same needles as the trees indoors (../hall/fir.py), but whole ends of boughs,
# as they're seen from a few metres off, not sprigs
#   python boughs.py shots <out> <dots to a metre> <samples> [only]     each from straight above, evenly lit
#   python boughs.py page <in> <out: assets/things>                     the page they're on (firs-street.webp, .lo.tex, .hi.tex); where each is is printed, for streetfir.js
import sys, os, json, gzip, struct, math
WHAT = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
if WHAT == 'shots':
    sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'hall')); from kit import *; import fir
    OUT, PX, SPP = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None; os.makedirs(OUT, exist_ok=True); clear()
    S = setup(64, 64, SPP, 0.0, threads=int(os.environ.get('THR', '4')), denoise=False); S.cycles.use_adaptive_sampling = False; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.9
    S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.file_format = 'OPEN_EXR'; S.cycles.transparent_max_bounces = 8
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 1.8; sun.angle = 0.6; so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); so.rotation_euler = (0.45, -0.45, 0); K = {}; HERE_ = []
    def turned(o, roll, at=(0, 0, 0), yaw=0.0, pitch=0.0, s=1.0): o.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(pitch, 4, 'X') @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(s, 4); HERE_.append(o); return o
    sp = lambda seed, L, side, fan, bushy, per=1900, W=0.0021, droop=0.06: fir.spray(f'x{seed}', length=L, rng=np.random.default_rng(seed), side=side, fan=fan, bushy=bushy, per=per, W=W, droop=droop)
    def shot(name):
        bpy.context.view_layer.update(); P = []
        for o in HERE_: V = np.zeros(len(o.data.vertices) * 3, 'f4'); o.data.vertices.foreach_get('co', V); m = np.array(o.matrix_world); P.append(V.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
        P = np.concatenate(P); x0, y0 = P[:, :2].min(0) - 0.004; x1, y1 = P[:, :2].max(0) + 0.004; c = bpy.data.cameras.new('c'); q = bpy.data.objects.new('c', c); S.collection.objects.link(q); S.camera = q; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = x1 - x0; c.clip_start = 0.01; c.clip_end = 9; q.location = ((x0 + x1) / 2, (y0 + y1) / 2, 3)
        S.render.resolution_x, S.render.resolution_y = round((x1 - x0) * PX), round((y1 - y0) * PX); S.render.filepath = f'{OUT}/{name}.exr'; bpy.ops.render.render(write_still=True); K[name] = [float(v) for v in (x0, x1, y0, y1)]; print('[', name, S.render.resolution_x, S.render.resolution_y, K[name], flush=True)
        for o in HERE_: bpy.data.objects.remove(o)
        HERE_.clear()
    # (a bough: its main shoot, long side ones each a spray of their own swept forward, shorter towards the tip, some hanging in behind)
    for n, (seed, L, wide, k) in dict(a=(11, 0.80, 0.46, 9), b=(37, 0.74, 0.40, 8), c=(63, 0.52, 0.34, 6)).items():
        if ONLY and n not in ONLY: continue
        rng = np.random.default_rng(seed); turned(sp(seed, L, 18, 0.20, 0.25), 0.0, (0, 0, 0.03))
        for i in range(k):
            for s in (-1, 1):
                u = (i + 0.25 + 0.3 * rng.random() + (0.25 if s > 0 else 0)) / k; ln = L * wide * (0.42 + 0.85 * u if u < 0.45 else 0.80 * (1.45 - u) / 1.0) * rng.uniform(0.86, 1.12); a = math.radians(rng.normal(50 - 12 * u, 5)); turned(sp(seed * 100 + i * 2 + (s > 0), max(0.08, ln), 11, 0.40, 0.35), s * rng.uniform(0.0, 0.5), (0, L * u * 0.94, rng.uniform(-0.015, 0.02)), -s * a, rng.uniform(-0.12, 0.05))
        for i in range(k): s = rng.choice((-1, 1)); u = rng.uniform(0.05, 0.75); turned(sp(seed * 100 + 50 + i, L * wide * rng.uniform(0.5, 0.8), 10, 0.42, 0.6, per=1500), rng.uniform(-0.6, 0.6), (rng.uniform(-0.05, 0.05), L * u, -0.07), -s * math.radians(rng.uniform(20, 75)), -0.2)
        shot(n)
    json.dump(K, open(f'{OUT}/boughs.{ONLY[0] if ONLY else "all"}.json', 'w')); print('[ done', flush=True); sys.exit(0)
