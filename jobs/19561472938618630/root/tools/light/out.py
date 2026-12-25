# THE LIGHT OUT OF DOORS (Tewkes Road: the street, the front, the garden; with place=sandybay_out on the end, Nan's plot at Sandy Bay, written down by dump_out.js): path-traced like the rooms (bake.py), from the sky in sky.py and the low sun, for js/lightout.js.
#   python out.py plan                                       what's to be lit: the ground (seen from above, as two pictures: finely round the house, coarsely further off), the walls, fences and tops, and the air
#   python out.py lit <sky|sun> <ground|far|flat|air> <samples> <seed> <out>      one go at one lot (sun: its own light and what it bounces are kept apart)
#   python out.py look <samples> <out.png> x y z  x y z [fov]                     a plain picture of it, to look at
import sys, os, json, math, time; import bpy, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from house import *
P0 = next((a[6:] for a in sys.argv if a.startswith('place=')), 'tewkes_out'); sys.argv = [a for a in sys.argv if not a.startswith('place=')]; PLACES['tewkes_out'] = dict(box=(-14.0, 14.0, -0.01, 6.0, -19.5, 25.5), dot=0.04, least=0.22, eave=6.0, mix={}); PLACES['sandybay_out'] = dict(box=(-10.5, 12.5, -0.01, 6.0, -13.4, 6.4), dot=0.04, least=0.22, eave=6.0, mix={}); H = PLACES[P0]
# (the ground: finely by the house, coarsely further off)
NEAR, FAR = {'tewkes_out': (dict(x0=-13.0, x1=13.0, z0=-18.4, z1=24.6, dot=0.025), dict(x0=-52.0, x1=52.0, z0=-34.0, z1=46.0, dot=0.125)), 'sandybay_out': (dict(x0=-14.5, x1=13.8, z0=-13.9, z1=7.5, dot=0.02), dict(x0=-24.0, x1=30.0, z0=-22.0, z1=14.0, dot=0.125))}[P0]
AIR = {'tewkes_out': dict(x0=-23.2, x1=23.2, z0=-24.0, z1=36.0, y0=-0.05, tall=5.6, n=[116, 7, 150]), 'sandybay_out': dict(x0=-21.0, x1=20.6, z0=-19.6, z1=14.0, y0=-0.05, tall=5.6, n=[104, 7, 84])}[P0]      # (the air: a box every 40 cm; closer together lower down, where everything is)
TURN = {'tewkes_out': 0.0, 'sandybay_out': math.atan2(0.56, -0.80) - math.atan2(-0.62, -0.68)}[P0]      # (the sky's turned till its sun's where that house's is: js/levels/outsun.js)
# (how high up it's still indoors: a flat ceiling, or up into the roof)
def roofed(x, z): return np.full(np.shape(x), 2.5) if P0 == 'tewkes_out' else np.where(np.asarray(x) > -9.41, np.where(np.asarray(z) > -5.07, 2.99 + 1.13 * np.clip(1 - np.abs(np.asarray(z) + 1.1) / 3.96, 0, 1), 1.9), 1.9)
SUNW, SUNA = 1.0, 2.2      # (how wide the sun is, in degrees: a bit of thin cloud over it makes it softer than it'd be in a clear sky)
LOW, TOP = math.radians(-6), math.pi / 2      # (the sky picture's rows: sky.py)
def baker():
    a = sys.argv; sys.argv = ['bake.py', '', P0]
    try: import bake
    finally: sys.argv = a
    return bake
airy = lambda j: AIR['y0'] + AIR['tall'] * ((j + 0.5) / AIR['n'][1]) ** 2
def plan():
    from mathutils import Vector; bake = baker(); pack, tree = bake.pack, bake.tree
    m, P, C, what, mesh = load(P0); ok = solid(m, P, C, what, mesh); mid = P.mean(1); N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; o = mid + N * 0.08
    out = ok & ~(inside(m, o[:, 0], o[:, 2], -0.01) & (o[:, 1] < roofed(o[:, 0], o[:, 2]))); flat = out & ~((N[:, 1] > 0.99) & (P[:, :, 1].max(1) < 0.06)); print('triangles', len(P), 'out of doors', out.sum())
    L = charts(m, P, P0, flat); print('flat things', len(L)); c = P[ok]; T = tree(c); keep = []; rg = np.random.default_rng(5); d0 = H['dot']
    for q in L:
        ax, sg = q['ax'], q['sg']; a, b = [i for i in range(3) if i != ax]
        if ax == 1 and sg < 0 and q['at'] < 0.5: continue
        lim = [(H['box'][k * 2] - 6, H['box'][k * 2 + 1] + 6) for k in range(3)]
        if q['u0'] < lim[a][0] or q['u1'] > lim[a][1] or q['v0'] < lim[b][0] or q['v1'] > lim[b][1]: continue      # (kerbs that go on down the road)
        w = max(2, int(round((q['u1'] - q['u0']) / d0))); h = max(2, int(round((q['v1'] - q['v0']) / d0))); n = np.zeros(3); n[ax] = sg; nv = Vector(n); tot = 0; good = np.zeros((h, w), bool)
        # (which dots of it are really there, and open to the air: something right on top of it, or nothing but insides over it, and it's never seen)
        t2 = P[q['tris']][:, :, [a, b]]
        for t in t2:
            f = (t - [q['u0'], q['v0']]) / [q['u1'] - q['u0'], q['v1'] - q['v0']] * [w, h]; i0, j0 = np.maximum(0, np.floor(f.min(0)).astype(int)); i1, j1 = np.ceil(f.max(0)).astype(int); X, Y = np.meshgrid(np.arange(i0, min(w, i1)) + 0.5, np.arange(j0, min(h, j1)) + 0.5)
            if not X.size: continue
            e = [f[(k + 1) % 3] - f[k] for k in range(3)]; s = [e[k][0] * (Y - f[k][1]) - e[k][1] * (X - f[k][0]) for k in range(3)]; r = [0.71 * np.hypot(*q_) for q_ in e]; g = np.all([s[k] >= -r[k] for k in range(3)], 0) | np.all([s[k] <= r[k] for k in range(3)], 0); good[j0:min(h, j1), i0:min(w, i1)] |= g
        J, I = np.nonzero(good); st = max(1, len(J) // 1500); seen = 0; tried = 0
        for j, i in zip(J[::st], I[::st]):
            p = np.zeros(3); p[a] = q['u0'] + (i + 0.5) / w * (q['u1'] - q['u0']); p[b] = q['v0'] + (j + 0.5) / h * (q['v1'] - q['v0']); p[ax] = q['at'] + sg * 0.002; hit = T.ray_cast(Vector(p), nv, 40.0); tried += 1; seen += hit[0] is None or (hit[3] > 0.015 and hit[1].dot(nv) < 0)
        if not tried or seen / tried < 0.06: continue
        keep.append(dict(ax=ax, sg=sg, at=q['at'], full=[q['u0'], q['v0'], q['u1'], q['v1']], u0=q['u0'], v0=q['v0'], u1=q['u1'], v1=q['v1'], w=w, h=h, area=float(q['area']), good=good))
    print('kept', len(keep), 'square metres', round(sum(k['area'] for k in keep), 1)); at, top = pack([(k['w'] + 2, k['h'] + 2) for k in keep]); top = (top + 3) // 4 * 4; mask = np.zeros((top, 2048), bool)
    for k, (x, y) in zip(keep, at): k['x'], k['y'] = x + 1, y + 1; mask[y + 1:y + 1 + k['h'], x + 1:x + 1 + k['w']] = k['good']
    print('picture 2048 x', top, 'full', round(mask.mean(), 2))
    # the air: not inside anything
    nx, ny, nz = AIR['n']; X, Z = np.meshgrid(AIR['x0'] + (np.arange(nx) + 0.5) * (AIR['x1'] - AIR['x0']) / nx, AIR['z0'] + (np.arange(nz) + 0.5) * (AIR['z1'] - AIR['z0']) / nz, indexing='ij'); air = np.zeros((nx, ny, nz), bool); D = [Vector(v).normalized() for v in ((1, 0.13, 0.21), (-1, 0.17, -0.11), (0.12, 1, 0.19), (0.2, 0.13, 1), (-0.16, 0.11, -1))]
    for j in range(ny):
        y = airy(j); ind = inside(m, X, Z, 0.02) & (y < roofed(X, Z) + 0.1)
        for i in range(nx):
            for k in range(nz):
                if ind[i, k]: continue
                p = Vector((X[i, k], y, Z[i, k])); back = 0
                for v in D: hit = T.ray_cast(p, v, 60.0); back += hit[0] is not None and hit[1].dot(v) > 0
                air[i, j, k] = back < 3
    print('air', AIR['n'], 'of which open', air.sum()); np.savez_compressed(f'{WORK}/{P0}.plan.npz', mask=mask, air=air); json.dump([{a: b for a, b in k.items() if a != 'good'} for k in keep], open(f'{WORK}/{P0}.plan.json', 'w'))
def world(bpy, S, sun, sky):
    for l in list(bpy.data.lights): bpy.data.lights.remove(l)
    W = S.world; bg = next(n for n in W.node_tree.nodes if n.type == 'BACKGROUND'); N = W.node_tree
    if sky:      # (the sky as it's drawn: laid out again the way Blender wants one, without the sun's own disc, which is the lamp below)
        a = np.load(f'{WORK}/sky.npz')['sky'].astype('f4'); h0, w0 = a.shape[:2]; h, w = 512, 1024; e = (0.5 - (np.arange(h) + 0.5) / h) * math.pi; X = (np.arange(w) + 0.5) / w * 2 * math.pi - math.pi      # (Blender: the middle's +x, and round to the right's the game's +z)
        d = np.stack([np.cos(X)[None] * np.cos(e)[:, None], np.broadcast_to(np.sin(e)[:, None], (h, w)), np.sin(X)[None] * np.cos(e)[:, None]], -1); az = (np.arctan2(d[..., 0], d[..., 2]) - TURN) % (2 * math.pi); t = np.clip((np.arcsin(d[..., 1]) - LOW) / (TOP - LOW), 0, 1) ** (1 / 1.7); from scipy import ndimage
        s = ndimage.gaussian_filter(a, (1, 1, 0), mode=('nearest', 'wrap', 'nearest')); o = np.stack([ndimage.map_coordinates(s[..., c], [(1 - t) * h0 - 0.5, az / (2 * math.pi) * w0 - 0.5], order=1, mode='grid-wrap') for c in range(3)], -1); o = np.minimum(o, 5.0); im = bpy.data.images.new('sky', w, h, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color' if 'Non-Color' in [c.identifier for c in im.colorspace_settings.bl_rna.properties['name'].enum_items] else im.colorspace_settings.name; im.pixels.foreach_set(np.concatenate([o, np.ones((h, w, 1), 'f4')], -1)[::-1].astype('f4').ravel()); im.update()
        t = N.nodes.new('ShaderNodeTexEnvironment'); t.image = im; N.links.new(t.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0; W.cycles.sampling_method = 'MANUAL'; W.cycles.sample_map_resolution = 512; up = np.maximum(d[..., 1:2], 0); sa = np.cos(e)[:, None, None] * (math.pi / h) * (2 * math.pi / w); print('light from the sky on open ground', (o * up * sa).sum((0, 1)).round(3))
    else: bg.inputs[1].default_value = 0
    if sun:
        from mathutils import Vector; l = bpy.data.lights.new('sun', 'SUN'); l.energy = 1.0; l.angle = math.radians(SUNA); l.color = (1, 1, 1); q = bpy.data.objects.new('sun', l); v = json.load(open(f'{WORK}/{P0}.json'))['sun']['dir']; q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = Vector((v[0], -v[2], v[1])).to_track_quat('Z', 'Y'); S.collection.objects.link(q)
def build(sun, sky):
    bake = baker(); bpy, S, ob, m = bake.build([]); a = ob.data.attributes['tint']; c = np.zeros(len(a.data) * 4, 'f4'); a.data.foreach_get('color', c); c = c.reshape(-1, 4); y = c[:, :3] @ np.array([0.25, 0.6, 0.15], 'f4'); c[:, :3] = c[:, :3] * 0.72 + y[:, None] * 0.28; a.data.foreach_set('color', c.ravel()); S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 4; S.cycles.sample_clamp_indirect = 8; world(bpy, S, sun, sky); return bpy, S, ob, m, bake
def lit(layer, part, spp, seed, out):
    bpy, S, ob, m, bake = build(layer == 'sun', layer == 'sky'); S.cycles.samples = spp; S.cycles.seed = seed; os.makedirs(out, exist_ok=True); goes = [('sky', {'DIRECT', 'INDIRECT'})] if layer == 'sky' else [('sun', {'DIRECT'}), ('back', {'INDIRECT'})]; sheet = bake.sheet
    for name, kind in goes:
        if part == 'air':
            if name == 'sun': continue
            pl = np.load(f'{WORK}/{P0}.plan.npz'); I = np.stack(np.nonzero(pl['air']), 1); nx, ny, nz = AIR['n']; c = np.stack([AIR['x0'] + (I[:, 0] + 0.5) * (AIR['x1'] - AIR['x0']) / nx, airy(I[:, 1]), AIR['z0'] + (I[:, 2] + 0.5) * (AIR['z1'] - AIR['z0']) / nz], 1); n = len(I); e = 0.02; W2 = 1024; H2 = -(-n * 6 // W2); P4 = np.zeros((n * 6, 4, 3))
            for f, (ax, sg) in enumerate(bake.AX): P4[f::6] = c[:, None] + sheet(ax, sg, 0, -e, -e, e, e)[0][None]
            i = np.arange(n * 6); u, v = i % W2, i // W2; UV = np.stack([np.stack([u, v], 1), np.stack([u + 1, v], 1), np.stack([u + 1, v + 1], 1), np.stack([u, v + 1], 1)], 1) / np.array([W2, H2]); a = bake.bake_picture(bpy, S, P4, UV, W2, H2, kind).reshape(-1, 3)[:n * 6].reshape(n, 6, 3)
        elif part == 'flat':
            pl = np.load(f'{WORK}/{P0}.plan.npz'); L = json.load(open(f'{WORK}/{P0}.plan.json')); h, w = pl['mask'].shape; Q = []; U = []
            for k in L: p, uv = sheet(k['ax'], k['sg'], k['at'] + k['sg'] * 0.0015, k['u0'], k['v0'], k['u1'], k['v1']); Q.append(p); U.append((uv * [k['w'], k['h']] + [k['x'], k['y']]) / [w, h])
            a = bake.bake_picture(bpy, S, np.array(Q), np.array(U), w, h, kind)
        else:
            G = NEAR if part == 'ground' else FAR; w, h = int(round((G['x1'] - G['x0']) / G['dot'])), int(round((G['z1'] - G['z0']) / G['dot'])); p, uv = sheet(1, 1, 0.0135, G['x0'], G['z0'], G['x1'], G['z1']); a = bake.bake_picture(bpy, S, np.array([p]), np.array([uv]), w, h, kind)
        keep(f'{out}/{name}_{part}_{seed}.npz', a); print(name, part, a.shape, 'middling', np.median(a.reshape(-1, 3), 0).round(3), flush=True)
def look(spp, out, *v):
    bpy, S, ob, m, bake = build(True, True); from mathutils import Vector; v = [float(x) for x in v]; l = next(iter(bpy.data.lights)); l.energy = float(os.environ.get('SUN', '2.4')); l.color = (1, 0.80, 0.56); next(n for n in S.world.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = float(os.environ.get('SKY', '0.45')); cam = bpy.data.cameras.new('c'); cam.lens_unit = 'FOV'; cam.angle = math.radians(v[6] if len(v) > 6 else 90); q = bpy.data.objects.new('c', cam); S.collection.objects.link(q); a = Vector((v[0], -v[2], v[1])); b = Vector((v[3], -v[5], v[4])); q.location = a; q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = (b - a).to_track_quat('-Z', 'Y'); S.camera = q; S.render.resolution_x, S.render.resolution_y = 1100, 740; S.cycles.samples = spp; S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = float(os.environ.get('EXP', '0.3')); S.render.filepath = out; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == 'plan': plan()
    elif A[0] == 'lit': lit(A[1], A[2], int(A[3]), int(A[4]), A[5])
    elif A[0] == 'look': look(int(A[1]), A[2], *A[3:])
