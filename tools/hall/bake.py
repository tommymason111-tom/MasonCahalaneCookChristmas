# The light in the hallway (hall.py), worked out once here so a headset never has to: python bake.py <papers> <font> <out> <what> <pixels> <samples>
# what: floor | walls | things | small | env | firs | beyond. Each writes its picture (linear, .npy) and its shapes (.npz) to <out>; pack.py makes the game's files of them
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import hall; from hall import *
PAPERS, FONT_, OUT, WHAT, PX, SPP = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6]); EYE = Vector((0, -0.6, 1.6)); T0 = time.time(); say = lambda *a: print(f'[{time.time() - T0:6.1f}]', *a, flush=True)
_ball = hall.ball
def lowball(name, r, m, loc=(0, 0, 0), n=32, sc=(1, 1, 1)): return _ball(name, r, m, loc, 8 if name == 'berry0' else n, sc)
hall.ball = lowball; G = hall.build(PAPERS, FONT_); S = setup(PX, PX, SPP, 0.0, threads=int(os.environ.get('THR', '3'))); S.cycles.use_adaptive_sampling = S.cycles.use_denoising = False; S.cycles.seed = int(sys.argv[7]) if len(sys.argv) > 7 else 0; cam = camera(EYE, 0, 0, 80); say('built')
SMALL = ('bough', 'trunk', 'cap', 'thread', 'cone', 'berry', 'tree wire', 'swag wire', 'star foot', 'wick'); LONE = ('orange', 'candle', 'pane')
base = lambda o: o.name.split('.')[0]; small = lambda o: base(o) in SMALL or base(o).startswith('cone') or base(o).startswith('berry')
def solid(o):
    """as it really is once it's been bevelled and smoothed, in the size it is"""
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); m = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg); W = o.matrix_world.copy(); l, r, s = W.decompose(); m.transform(Matrix.Diagonal((*s, 1))); q = bpy.data.objects.new(o.name + ' b', m); q.matrix_world = Matrix.LocRotScale(l, r, None); bpy.context.scene.collection.objects.link(q)
    if 'uv' not in m.uv_layers: m.uv_layers.new(name='uv')
    c = sum((W @ Vector(b) for b in o.bound_box), Vector()) / 8; w = m.attributes.new('wt', 'FLOAT', 'FACE'); w.data.foreach_set('value', np.full(len(m.polygons), WT(base(o)) / max(0.7, (c - EYE).length), 'f4')); return q
WT = lambda n: 1.0
def pick(*objs): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]
def join(name, objs):
    Q = [solid(o) for o in objs]; [bpy.data.objects.remove(o) for o in objs]; h = mesh(name, [(0, 0, -90), (0.001, 0, -90), (0, 0.001, -90)], [(0, 1, 2)], None, uv=[(0, 0)] * 3); h.data.attributes.new('wt', 'FLOAT', 'FACE'); pick(h, *Q); bpy.ops.object.join(); return h
EYES = np.array([(x, y, z) for x in (-1.35, -0.6, 0, 0.6, 1.3) for y in (-1.45, -0.6, 0.7) for z in (0.45, 1.3, 2.15)])
def cull(objs, eyes=EYES):
    """away with whatever can't be seen from anywhere you could be stood (behind something, or its back to you), and everything that's left turned to face you"""
    from mathutils.bvhtree import BVHTree; import bmesh; near = sorted((Vector(e) for e in eyes), key=lambda e: (e - EYE).length); V = []; F = []; at = []; R = []
    for o in objs: m = o.data; at.append(len(F)); n = len(V); W = o.matrix_world; V += [W @ v.co for v in m.vertices]; F += [tuple(n + k for k in f.vertices) for f in m.polygons]
    tree = BVHTree.FromPolygons(V, F, epsilon=0.0); keep = np.zeros(len(F), 'i1')
    for i, f in enumerate(F):
        P = [V[k] for k in f]; c = sum(P, Vector()) / len(P)
        if c.z < -5: continue
        n = Vector()
        for k in range(len(P)): a, b = P[k] - c, P[(k + 1) % len(P)] - c; n += a.cross(b)
        if n.length < 1e-12: continue
        n.normalize(); big = max((q - c).length for q in P); S_ = [c] + ([c.lerp(q, 0.9) for q in P] if big > 0.004 else []) + ([c.lerp(q, 0.45) for q in P] + [(P[k] + P[k - 1]) / 2 * 0.97 + c * 0.03 for k in range(len(P))] if big > 0.05 else []); back = False
        for e in near:
            for q in S_:
                v = q - e; d = v.length; s = -v.dot(n) / d
                if abs(s) < 0.02 or (s < 0 and back): continue
                h = tree.ray_cast(e, v / d, d + 0.01)
                if h[2] == i or (h[3] is not None and h[3] > d - 0.0006):
                    if s > 0: keep[i] = 1; break
                    back = True
            if keep[i]: break
        if back and not keep[i]: keep[i] = -1
    for o, a in zip(objs, at):
        m = o.data; n = len(m.polygons); b = bmesh.new(); b.from_mesh(m); b.faces.ensure_lookup_table(); [f.normal_flip() for f in b.faces if keep[a + f.index] < 0]; bmesh.ops.delete(b, geom=[f for f in b.faces if not keep[a + f.index]], context='FACES'); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4]); b.to_mesh(m); b.free(); R.append((n, len(m.polygons), int((keep[a:a + n] < 0).sum())))
    return R
def unwrap(objs, margin=3.0):
    for o in objs:
        m = o.data; l = m.uv_layers.new(name='lm'); m.uv_layers.active = l; m.uv_layers['uv'].active_render = True; pick(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.0, area_weight=0.0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
        U = np.zeros(len(m.loops) * 2, 'f4'); m.uv_layers['lm'].data.foreach_get('uv', U); U = U.reshape(-1, 2); ls = np.zeros(len(m.polygons), 'i4'); lt = ls.copy(); m.polygons.foreach_get('loop_start', ls); m.polygons.foreach_get('loop_total', lt); ar = np.zeros(len(m.polygons), 'f4'); m.polygons.foreach_get('area', ar); wt = np.zeros(len(m.polygons), 'f4'); m.attributes['wt'].data.foreach_get('value', wt); ua = np.zeros(len(ls))
        for k in (3, 4):
            f = np.where(lt == k)[0]; p = U[ls[f][:, None] + np.arange(k)]; x, y = p[..., 0], p[..., 1]; ua[f] = np.abs((x * np.roll(y, -1, 1) - np.roll(x, -1, 1) * y).sum(1)) / 2
        g = math.sqrt(ar.sum() / max(1e-12, ua.sum())); f = np.repeat(np.arange(len(ls)), lt); U *= (g * wt[f])[:, None]; m.uv_layers['lm'].data.foreach_set('uv', U.ravel())
    pick(*objs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=margin / PX, shape_method=os.environ.get('PACK', 'CONCAVE')); bpy.ops.object.mode_set(mode='OBJECT')
def bake(objs, name, src=None, dist=0.05):
    """what you'd see of each bit of it from where you stand, into one picture; and its plain colours (_c), which the cleaning up goes by so no grain of the wood's lost"""
    mats = {s.material for o in list(objs) + list(src or []) for s in o.material_slots if s.material}; nodes = []
    for m in mats: n = m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active = n; n.select = True; nodes.append(n)
    b = S.render.bake; b.view_from = 'ACTIVE_CAMERA'; b.margin = 6; b.margin_type = 'EXTEND'; b.use_clear = False
    for suf, kind, spp in (('', dict(type='COMBINED'), SPP), ('_c', dict(type='DIFFUSE', pass_filter={'COLOR'}), 4))[1 if os.environ.get('COLOURS') else 0:1 if S.cycles.seed else 2]:
        im = bpy.data.images.new(name + suf, PX, PX, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Linear Rec.709'; im.generated_color = (0, 0, 0, 0); S.cycles.samples = spp
        for n in nodes: n.image = im
        pick(objs[0], *(src or objs)); bpy.context.view_layer.objects.active = objs[0]; more = dict(use_selected_to_active=True, cage_extrusion=dist, max_ray_distance=dist * 2) if src else {}
        bpy.ops.object.bake(use_clear=False, margin=6, **kind, **more); a = np.zeros(PX * PX * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(PX, PX, 4)[::-1]; np.savez_compressed(f'{OUT}/{name}{suf}.pic.npz', a=a.astype('f2')[..., :3] if suf or S.cycles.seed else a.astype('f2')); say('lit' if not suf else 'coloured', name, PX, spp, 'covered', round(float((a[..., 3] > 0).mean()), 2))
def out(o, name, uv='lm', col=None):
    """its shape as the game wants it: corners with the same place, uv and colour are one"""
    m = o.data; m.calc_loop_triangles(); W = np.array(o.matrix_world); V = np.zeros(len(m.vertices) * 3, 'f4'); m.vertices.foreach_get('co', V); V = V.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]; T = np.zeros(len(m.loop_triangles) * 3, 'i4'); m.loop_triangles.foreach_get('loops', T); vi = np.zeros(len(m.loops), 'i4'); m.loops.foreach_get('vertex_index', vi); R = {'p': V[vi][:, [0, 2, 1]] * [1, 1, -1], 'tri': T.reshape(-1, 3)}
    if uv: U = np.zeros(len(m.loops) * 2, 'f4'); m.uv_layers[uv].data.foreach_get('uv', U); R['uv'] = U.reshape(-1, 2)
    if col: c = np.zeros(len(m.vertices) * 4, 'f4'); m.color_attributes[col].data.foreach_get('color', c); R['col'] = c.reshape(-1, 4)[vi][:, :3]
    np.savez_compressed(f'{OUT}/{name}.npz', **R); say(name, 'triangles', len(T) // 3); return R
def lampless(): pass
if WHAT == 'floor':
    src = [join('hi', G['hi floor'])]; w, L, y0, h = 1.05, 3.30, -1.05, 0.0112; x, y = [X0, -w / 2, w / 2, X1], [Y0, y0, y0 + L, Y1]; P = []; F = []
    quad = lambda *p: (F.append(tuple(range(len(P), len(P) + 4))), P.extend(p))
    for i in range(3):
        for j in range(3): z = h if i == j == 1 else 0.0; quad((x[i], y[j], z), (x[i + 1], y[j], z), (x[i + 1], y[j + 1], z), (x[i], y[j + 1], z))
    lo = mesh('floor', P, F, M('floor gap')); u = lo.data.uv_layers.new(name='lm'); u.data.foreach_set('uv', np.array([((a - X0) / (X1 - X0), (b - Y0) / (Y1 - Y0)) for a, b, c in P], 'f4').ravel()); lo.hide_render = False; lo.location.z = 0
    [setattr(lo, k, False) for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_shadow', 'visible_transmission')]; bake([lo], 'floor', src, 0.02)
    for a, b in (((-w / 2, y0), (w / 2, y0)), ((w / 2, y0), (w / 2, y0 + L)), ((w / 2, y0 + L), (-w / 2, y0 + L)), ((-w / 2, y0 + L), (-w / 2, y0))): quad((*a, 0), (*b, 0), (*b, h), (*a, h))
    U = [((a - X0) / (X1 - X0) + (0.0008 if c == 0 and False else 0), (b - Y0) / (Y1 - Y0)) for a, b, c in P]; np.savez_compressed(f'{OUT}/floor.npz', p=np.array(P)[:, [0, 2, 1]] * [1, 1, -1], uv=np.array(U), tri=np.array([t for f in F for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]))
elif WHAT in ('walls', 'things'):
    V = [o for k in ('bits', 'door bits', 'wires') for o in G[k] if small(o)]; rest = [o for k in ('bits', 'door bits') for o in G[k] if not small(o)]
    if WHAT == 'walls':
        WT = lambda n: {'ceiling': 0.55, 'wall behind': 0.7, 'coving': 1.1, 'skirting l': 1.6, 'skirting r': 1.6, 'architrave': 2.4, 'jamb': 1.5, 'switch': 3, 'rocker': 3, 'pane': 1.7, 'stocking': 2.6, 'cuff': 2.6, 'letter': 2.2, 'loop': 1.5, 'mat': 1.3, 'mat words': 1.3}.get(n, 1.6 if n.startswith('stock') or n in ('front', 'panel', 'rail', 'peg', 'bead', 'plate', 'lever', 'letter flap') else 1.0)
    else: WT = lambda n: {'door face': 0.95, 'panel': 1.0, 'door edge': 0.5, 'table top': 1.1, 'low shelf': 0.8, 'leg': 0.7, 'shade': 1.0, 'moss': 0.9}.get(n, 1.35)
    groups = {'walls': [('walls', G['shell'] + G['back'] + G['back metal'])], 'things': [('things', G['props'] + G['shade'] + [o for o in rest if o in G['bits']]), ('door', G['door'] + G['door metal'] + [o for o in rest if o in G['door bits']])]}[WHAT]; O = []; N = []
    for nm, l in groups:
        lone = [o for o in l if base(o) in LONE]; o = join(nm, [o for o in l if base(o) not in LONE]); O.append(o); N.append(nm)
        for q in lone: s = solid(q); bpy.data.objects.remove(q); O.append(s); N.append(nm + '+')
    say('joined'); say('seen', cull(O)); unwrap(O); say('unwrapped', sum(len(o.data.polygons) for o in O)); bake(O, WHAT); parts = {}
    for o, n in zip(O, N): R = out(o, '_t'); parts.setdefault(n.rstrip('+'), []).append(R)
    for n, l in parts.items(): at = np.cumsum([0] + [len(r['p']) for r in l]); np.savez_compressed(f'{OUT}/{n}.npz', p=np.concatenate([r['p'] for r in l]), uv=np.concatenate([r['uv'] for r in l]), tri=np.concatenate([r['tri'] + a for r, a in zip(l, at)]))
elif WHAT == 'small':
    for nm, l in (('small', [o for k in ('bits', 'wires') for o in G[k] if small(o)]), ('doorsmall', [o for o in G['door bits'] if small(o)])):
        o = join(nm, l); say(nm, cull([o])); c = o.data.color_attributes.new('lit', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = c; pick(o); S.render.bake.target = 'VERTEX_COLORS'; S.render.bake.view_from = 'ACTIVE_CAMERA'; bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS'); out(o, nm, None, 'lit')
elif WHAT == 'env':
    cam.location = (TREE[0] + 0.62, TREE[1] - 0.62, 1.25); c = cam.data; c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; cam.rotation_euler = (math.pi / 2, 0, 0); S.render.resolution_y = PX // 2; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '16'; S.render.filepath = f'{OUT}/env.exr'; bpy.ops.render.render(write_still=True); i = bpy.data.images.load(f'{OUT}/env.exr'); a = np.zeros(PX * PX // 2 * 4, 'f4'); i.pixels.foreach_get(a); np.save(f'{OUT}/env.npy', a.reshape(PX // 2, PX, 4)[::-1, :, :3].astype('f2')); say('env')
elif WHAT == 'firs':
    # each kind of spray from above and from the side, evenly lit: what the game's cards have on them. (their light in the hallway is on the cards: pack.py)
    import json; K = {}; keep = {k: o for k, o in hall.SPR.items()}; [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o not in keep.values()]; w = S.world; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.file_format = 'OPEN_EXR'; S.cycles.use_denoising = False; sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 1.6; sun.angle = 0.6; so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); so.rotation_euler = (0.5, -0.5, 0)
    for k, o in keep.items():
        o.location = (0, 0, 0); V = np.zeros(len(o.data.vertices) * 3, 'f4'); o.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); lo, hi = V.min(0) - 0.002, V.max(0) + 0.002; [setattr(q, 'hide_render', q is not o) for q in keep.values()]
        for v in ('top', 'side'):
            a = (lo[0], hi[0]) if v == 'top' else (lo[2], hi[2]); W_, H_ = a[1] - a[0], hi[1] - lo[1]; c = bpy.data.cameras.new('c'); q = bpy.data.objects.new('c', c); S.collection.objects.link(q); S.camera = q; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = W_; c.clip_start = 0.01; c.clip_end = 5; cy = (lo[1] + hi[1]) / 2; S.render.resolution_x, S.render.resolution_y = max(8, round(W_ * PX)), max(8, round(H_ * PX))      # (PX: how many to a metre)
            if v == 'top': q.location = ((a[0] + a[1]) / 2, cy, 1); q.rotation_euler = (0, 0, 0)
            else: q.matrix_world = Matrix.Translation((1, cy, (a[0] + a[1]) / 2)) @ Matrix(((0, 0, 1), (0, 1, 0), (-1, 0, 0))).to_4x4()      # (looking along -x: its right is down (-z), its up is +y)
            S.render.filepath = f'{OUT}/fir_{k}_{v}.exr'; bpy.ops.render.render(write_still=True); K[f'{k}_{v}'] = [float(a[0]), float(a[1]), float(lo[1]), float(hi[1])]
    json.dump(K, open(f'{OUT}/firs.json', 'w')); say('firs', K)
if WHAT == 'small' or WHAT == 'lists':
    import json; json.dump({'fir': [(k, [list(r) for r in m], w) for k, m, w in hall.FIR], 'balls': [(list(p), r, list(k)) for p, r, k in hall.HANG], 'bulbs': [(list(p), w, list(o.matrix_world.to_quaternion())) for (p, w), o in zip(hall.LIGHTS, G['bulbs'])], 'lamp': [1.565, 1.66, 1.158]}, open(f'{OUT}/lists.json', 'w')); say('lists')
