# Where the light goes in a house: path-traced with Blender's Cycles from the house as it stands (dump.js), for js/lightvol.js.
#   python bake.py plan <place>                                  works out what's to be lit (work/<place>.plan.npz): the rooms' big flat surfaces, laid out on one picture, and the little boxes of air
#   python bake.py lit <place> <layer> <samples> <seed> <out>    one go at one lot of lights: sky (the daylight in at the windows), sun (only what it bounces), lamps, tables (table lamps), glow (fairy lights, tree, fire, telly)
#   python bake.py look <place> <layer,layer> <samples> <out.png> x y z  x y z  [fov]        a plain picture of it, to look at
import sys, os, json, math, time; import bpy, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from house import *
T0 = time.time(); say = lambda *a: print(f'[{time.time() - T0:6.1f}]', *a, flush=True); WHAT, PLACE = sys.argv[1], sys.argv[2]; H = PLACES[PLACE]; g2b = lambda v: np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)
WIDE, LIFT, FLOOR = 2048, 0.0015, H.get('floor', 0.0)
def pack(sizes):
    """a skyline: each (w, h) put as low as it'll go -> places, height"""
    sky = [[0, 0, WIDE]]; at = [None] * len(sizes); top = 0
    for i in sorted(range(len(sizes)), key=lambda i: (-sizes[i][1], -sizes[i][0])):
        w, h = sizes[i]; best = None
        for k in range(len(sky)):
            x = sky[k][0]
            if x + w > WIDE: break
            y = 0; j = k; left = w
            while left > 0 and j < len(sky): y = max(y, sky[j][1]); left -= sky[j][2]; j += 1
            if best is None or y < best[0]: best = (y, x)
        y, x = best; at[i] = (x, y); top = max(top, y + h); new = []
        for sx, sy, sw in sky:
            if sx + sw <= x or sx >= x + w: new.append([sx, sy, sw]); continue
            if sx < x: new.append([sx, sy, x - sx])
            if sx + sw > x + w: new.append([x + w, sy, sx + sw - x - w])
        new.append([x, y + h, w]); new.sort(); sky = []
        for s in new:
            if sky and sky[-1][1] == s[1]: sky[-1][2] += s[2]
            else: sky.append(s)
    return at, top
def tree(P):
    from mathutils.bvhtree import BVHTree; n = len(P); return BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), np.arange(n * 3).reshape(-1, 3).tolist(), all_triangles=True)
def plan():
    from mathutils import Vector; from scipy import ndimage
    m, P, C, what, mesh = load(PLACE); ok = solid(m, P, C, what, mesh) & ~aside(m, mesh); say('triangles', len(P), 'solid', ok.sum()); L = charts(m, P, PLACE, ok); say('flat things', len(L)); x0, x1, y0, y1, z0, z1 = H['box']
    s = P[ok]; c = s.mean(1); near = (c[:, 0] > x0 - 3) & (c[:, 0] < x1 + 3) & (c[:, 2] > z0 - 3) & (c[:, 2] < z1 + 3); T = tree(s[near]); say('tree', near.sum()); d = H['dot']; keep = []; rg = np.random.default_rng(5); R = rg.normal(size=(24, 3)); R /= np.linalg.norm(R, axis=1)[:, None]; shut = 0
    WAYS = {}
    for ax in range(3):
        for sg in (1, -1): e = np.zeros(3); e[ax] = sg; WAYS[(ax, sg)] = [Vector((v if v[ax] * sg > 0 else -v) + e * 0.05) .normalized() for v in R]
    for q in L:
        d = H['dot'] * (1.0 if q['ax'] == 1 and q['sg'] > 0 else 2.0 if q['ax'] == 1 else 1.25)      # (floors and tops, where things stand, the finest; ceilings the least)
        w = max(2, int(round((q['u1'] - q['u0']) / d))) ; h = max(2, int(round((q['v1'] - q['v0']) / d))); ax, sg = q['ax'], q['sg']; a, b = [i for i in range(3) if i != ax]
        U, V = np.meshgrid(q['u0'] + (np.arange(w) + 0.5) / w * (q['u1'] - q['u0']), q['v0'] + (np.arange(h) + 0.5) / h * (q['v1'] - q['v0'])); p = np.zeros((h, w, 3)); p[..., a] = U; p[..., b] = V; p[..., ax] = q['at'] + sg * LIFT; n = np.zeros(3); n[ax] = sg; o = p + n * 0.05
        # (in a room, or it's not lit from in here)
        top = eave(PLACE, o[..., 0], o[..., 2]); r = inside(m, o[..., 0], o[..., 2]) & (p[..., 1] < top) & (p[..., 1] > FLOOR - 0.03); see = np.zeros((h, w), bool); nv = Vector(n)
        # (covered: something's right on top of it; or it's the inside of something)
        for j, i in zip(*np.nonzero(r)):
            hit = T.ray_cast(Vector(p[j, i]), nv, 30.0); see[j, i] = hit[0] is None or (hit[3] > 0.012 and hit[1].dot(nv) < 0.0)
            # (nor is it shut up inside something, where nothing's further off than half a metre whichever way it looks)
            if see[j, i] and hit[0] is not None and hit[3] < 0.5:
                see[j, i] = any(T.ray_cast(Vector(p[j, i]), v, 0.5)[0] is None for v in WAYS[(ax, sg)]); shut += not see[j, i]
        # (and really there: the plan's a rectangle round it)
        cov = np.zeros((h, w), bool); t2 = P[q['tris']][:, :, [a, b]]
        for t in t2:
            f = (t - [q['u0'], q['v0']]) / [q['u1'] - q['u0'], q['v1'] - q['v0']] * [w, h]; i0, j0 = np.maximum(0, np.floor(f.min(0)).astype(int)); i1, j1 = np.ceil(f.max(0)).astype(int); X, Y = np.meshgrid(np.arange(i0, min(w, i1)) + 0.5, np.arange(j0, min(h, j1)) + 0.5); e = [f[(k + 1) % 3] - f[k] for k in range(3)]; k3 = [e[k][0] * (Y - f[k][1]) - e[k][1] * (X - f[k][0]) for k in range(3)]; si = 1 if e[0][0] * (f[2] - f[0])[1] - e[0][1] * (f[2] - f[0])[0] > 0 else -1; cov[j0:j1, i0:i1] |= np.all([si * v > -0.5 * np.hypot(*e[k]) for k, v in enumerate(k3)], 0)
        good = see & cov
        if good.sum() * d * d < H['least'] * 0.6: continue
        # (cut down to what's seen)
        J, I = np.nonzero(good); j0, j1, i0, i1 = J.min(), J.max() + 1, I.min(), I.max() + 1; du, dv = (q['u1'] - q['u0']) / w, (q['v1'] - q['v0']) / h
        out = (~r & cov & (p[..., 1] < top)).sum() / max(1, cov.sum()); far = max(abs(w / max(1, i1 - i0)), abs(h / max(1, j1 - j0)))
        # (one that carries on out of doors is lit from the boxes: this picture's only of indoors)
        if out > 0.02 and (q['area'] < 1.5 or out > 0.3): continue
        if out > 0.02: say('partly out of doors', ax, sg, round(q['at'], 2), [round(q[v], 2) for v in ('u0', 'v0', 'u1', 'v1')], round(out, 2))
        keep.append(dict(ax=ax, sg=sg, at=q['at'], full=[q['u0'], q['v0'], q['u1'], q['v1']], u0=q['u0'] + i0 * du, u1=q['u0'] + i1 * du, v0=q['v0'] + j0 * dv, v1=q['v0'] + j1 * dv, w=int(i1 - i0), h=int(j1 - j0), good=good[j0:j1, i0:i1], area=float(good.sum() * du * dv)))
    say('shut in', shut); say('kept', len(keep), 'square metres', round(sum(k['area'] for k in keep), 1)); at, top = pack([(k['w'] + 2, k['h'] + 2) for k in keep]); top = (top + 3) // 4 * 4; say('picture', WIDE, 'x', top, 'full', round(sum(k['w'] * k['h'] for k in keep) / WIDE / top, 2))
    mask = np.zeros((top, WIDE), bool)
    for k, (x, y) in zip(keep, at): k['x'], k['y'] = x + 1, y + 1; mask[y + 1:y + 1 + k['h'], x + 1:x + 1 + k['w']] = k['good']
    # the little boxes of air: which are in a room and not inside something
    ce = H['cell']; nx, ny, nz = [int(round((b - a) / ce)) for a, b in ((x0, x1), (y0, y1), (z0, z1))]; X, Y, Z = np.meshgrid(x0 + (np.arange(nx) + 0.5) * (x1 - x0) / nx, y0 + (np.arange(ny) + 0.5) * (y1 - y0) / ny, z0 + (np.arange(nz) + 0.5) * (z1 - z0) / nz, indexing='ij'); air = inside(m, X, Z, -0.005) & (Y > FLOOR + 0.005) & (Y < (eave(PLACE, X, Z) if 'vault' in H else H['eave']) - 0.02); D = [Vector(v) for v in ((1, 0.013, 0.021), (-1, 0.017, -0.011), (0.012, 1, 0.019), (0.015, -1, 0.01), (0.02, -0.013, 1), (-0.016, 0.011, -1))]; dist = np.zeros((6, nx, ny, nz), 'f4')
    for i, j, k in zip(*np.nonzero(air)):
        p = Vector((X[i, j, k], Y[i, j, k], Z[i, j, k])); back = 0
        for f, v in enumerate(D):
            hit = T.ray_cast(p, v, 30.0); dist[f, i, j, k] = hit[3] if hit[0] is not None else 30
            if hit[0] is not None and hit[1].dot(v) > 0: back += 1
        if back >= 3: air[i, j, k] = False
    say('air', nx, ny, nz, 'of which in a room', air.sum())
    os.makedirs(WORK, exist_ok=True); np.savez_compressed(f'{WORK}/{PLACE}.plan.npz', mask=mask, air=air, dist=dist.astype('f2'), size=[nx, ny, nz]); json.dump([{a: b for a, b in k.items() if a != 'good'} for k in keep], open(f'{WORK}/{PLACE}.plan.json', 'w')); say('written')
# ---------------------------------------------------------------- the house in Blender
def build(layers):
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('THR', '4')); c.use_denoising = c.use_adaptive_sampling = False; c.max_bounces = 8; c.diffuse_bounces = 7; c.transparent_max_bounces = 48; c.caustics_reflective = c.caustics_refractive = False; c.use_light_tree = True; c.sample_clamp_indirect = 6
    m, P, C, what, mesh = load(PLACE); ok = solid(m, P, C, what, mesh); milk = milky(P, what, PLACE); weak = thin(P, m, mesh, PLACE)[ok]; P, C = apart(np.concatenate([P[ok], P[milk]])), np.concatenate([C[ok], C[milk]]); nm = int(milk.sum())
    # (nothing's blacker or whiter than things really are)
    C = np.clip(C, 0.02, 0.86); g = C @ np.array([0.3, 0.55, 0.15]); C = g[:, None] + (C - g[:, None]) * H.get('bleed', 1.0); n = len(P); me = bpy.data.meshes.new('house'); me.vertices.add(n * 3); me.vertices.foreach_set('co', g2b(P).astype('f4').ravel()); me.loops.add(n * 3); me.loops.foreach_set('vertex_index', np.arange(n * 3, dtype='i4')); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 3, 3, dtype='i4')); a = me.attributes.new('tint', 'FLOAT_COLOR', 'FACE'); a.data.foreach_set('color', np.concatenate([C, np.ones((n, 1), 'f4')], 1).astype('f4').ravel()); me.update()
    mt = bpy.data.materials.new('house'); mt.use_nodes = True; N = mt.node_tree; N.nodes.clear(); o = N.nodes.new('ShaderNodeOutputMaterial'); d = N.nodes.new('ShaderNodeBsdfDiffuse'); t = N.nodes.new('ShaderNodeAttribute'); t.attribute_name = 'tint'; N.links.new(t.outputs['Color'], d.inputs['Color']); N.links.new(d.outputs[0], o.inputs['Surface']); me.materials.append(mt)
    mk = bpy.data.materials.new('milk'); mk.use_nodes = True; N = mk.node_tree; N.nodes.clear(); o = N.nodes.new('ShaderNodeOutputMaterial'); d = N.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (0.7, 0.72, 0.72, 1); q = N.nodes.new('ShaderNodeBsdfTranslucent'); q.inputs[0].default_value = (0.8, 0.84, 0.86, 1); x = N.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.5; N.links.new(d.outputs[0], x.inputs[1]); N.links.new(q.outputs[0], x.inputs[2]); N.links.new(x.outputs[0], o.inputs['Surface']); me.materials.append(mk)
    mw = mt.copy(); mw.name = 'thin'; N = mw.node_tree; o = next(q for q in N.nodes if q.type == 'OUTPUT_MATERIAL'); d = next(q for q in N.nodes if q.type == 'BSDF_DIFFUSE'); q = N.nodes.new('ShaderNodeBsdfTransparent'); x = N.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.6; N.links.new(d.outputs[0], x.inputs[1]); N.links.new(q.outputs[0], x.inputs[2]); N.links.new(x.outputs[0], o.inputs['Surface']); me.materials.append(mw)
    mi = np.zeros(n, 'i4'); mi[:len(weak)][weak] = 2
    if nm: mi[-nm:] = 1
    me.polygons.foreach_set('material_index', mi); say('thin', int(weak.sum()), 'milky', nm)
    ob = bpy.data.objects.new('house', me); S.collection.objects.link(ob); say('house', n)
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value = 0.0
    def point(p, col, power, r, spot=None):
        l = bpy.data.lights.new('p', 'SPOT' if spot else 'POINT'); l.energy = power; l.color = [max(1e-4, v) for v in col]; l.shadow_soft_size = r; l.cycles.max_bounces = 1024; q = bpy.data.objects.new('p', l); q.location = g2b(np.array(p, 'f4')).tolist(); S.collection.objects.link(q)      # (a spot: straight down)
        if spot: l.spot_size = math.radians(spot[0]); l.spot_blend = spot[1]
        return q
    if 'sky' in layers:
        bg.inputs[0].default_value = (0.80, 0.90, 1.0, 1); bg.inputs[1].default_value = 1.0; W.cycles.sampling_method = 'MANUAL'; W.cycles.sample_map_resolution = 64
        from mathutils import Matrix, Vector
        def way(c, x, y):      # (a rectangle the daylight comes in at, so it's looked for there, not all round: its middle, its two edges, and it faces into the house)
            c, x, y = [Vector((v[0], -v[2], v[1])) for v in (c, x, y)]; l = bpy.data.lights.new('way in', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = x.length, y.length; l.cycles.is_portal = True; q = bpy.data.objects.new('way in', l); x.normalize(); y.normalize(); z = x.cross(y); q.matrix_world = Matrix.Translation(c) @ Matrix((x, y, z)).transposed().to_4x4(); S.collection.objects.link(q)
        mid = np.array([(H['box'][0] + H['box'][1]) / 2, 1.2, (H['box'][4] + H['box'][5]) / 2])
        for w in m['windows']:
            n3 = np.array([w['n']['x'], 0, w['n']['z']], float); c = np.array([w['c'][k] for k in 'xyz']) - n3 * 0.16; y = np.array([0, w['h'] + 0.1, 0]); x = np.cross(y / np.linalg.norm(y), -n3) * (w['w'] + 0.1); way(c, x, y)      # (light goes the other way to z: x cross y looks back out of doors)
        if H.get('panes'):      # (a skylight's a picture of the sky in the game: here it's as bright as the sky is)
            Q = np.array(H['panes'], float); pm = bpy.data.meshes.new('panes'); pm.from_pydata([tuple(v) for v in g2b(Q.reshape(-1, 3))], [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(Q))]); gm = bpy.data.materials.new('pane'); gm.use_nodes = True; N = gm.node_tree; N.nodes.clear(); e = N.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (0.80, 0.90, 1.0, 1); e.inputs[1].default_value = 1.0; u = N.nodes.new('ShaderNodeOutputMaterial'); N.links.new(e.outputs[0], u.inputs['Surface']); pm.materials.append(gm); S.collection.objects.link(bpy.data.objects.new('panes', pm))
        for c, x, y in H.get('ways', []):
            c, x, y = [np.array(v, float) for v in (c, x, y)]; mm = c + x / 2 + y / 2; way(mm, *((x, y) if np.dot(np.cross(x, y), mm - mid) > 0 else (y, x)))
    if 'sun' in layers:
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = 1.0; l.angle = math.radians(1.0); l.color = m['sun']['c']; q = bpy.data.objects.new('sun', l); from mathutils import Vector; v = m['sun']['dir']; q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = Vector((v[0], -v[2], v[1])).to_track_quat('Z', 'Y'); S.collection.objects.link(q)
    if 'lamps' in layers:
        for L in LIGHTS(m):
            if L['lot'] == 'lamps': point(L['p'], L['c'], L['w'], L['r'], L.get('spot'))
    for lot in ('tables', 'glow'):
        if lot in layers:
            for L in LIGHTS(m):
                if L['lot'] == lot: point(L['p'], L['c'], L['w'], L['r'])
    say('lit by', layers, len(bpy.data.lights)); return bpy, S, ob, m
def LIGHTS(m):
    """every light there is indoors: where, what colour, how bright (watts), how big, and which lot it's in"""
    x0, x1, y0, y1, z0, z1 = H['box']; o = []; own = {str(k): v for k, v in H.get('lights', {}).items()}
    for i, l in enumerate(m['lights']):
        p = l['p']
        if not (x0 < p[0] < x1 and z0 < p[2] < z1): continue
        t = own.get(str(i), {})
        if 'line' in t:
            a, b, n = t['line']
            for k in range(n): o.append(dict(p=[a[j] + (b[j] - a[j]) * k / (n - 1) for j in range(3)], c=t.get('c', l['c']), w=l['i'] * 9.0 / n, r=t['r'], lot='lamps'))
            continue
        if t.get('w') == 0: continue
        o.append(dict(p=t.get('p', [p[0], p[1] + t.get('up', 0), p[2]]), c=t.get('c', l['c']), w=t.get('w', l['i'] * 9.0), r=t.get('r', 0.05), lot=t.get('lot', 'glow' if l['flicker'] else 'lamps')))
    at = np.array([l['p'] for l in m['lights']])     # (the lamps on tables and by beds: the game's never had light from them, only the glow of the bulb)
    for i, l in enumerate(m['lamps']):
        p = l['p']
        t = H.get('lamps', {}).get(i, {}); dn = H.get('down')
        if dn and abs(l['s'] - dn['s']) < 1e-4:
            if inside(m, p[0], p[2]): o.append(dict(p=[p[0], p[1] - 0.03, p[2]], c=dn['c'], w=t.get('w', dn['w']), r=dn['r'], lot='lamps', spot=(dn['angle'], dn['blend'])))
            continue
        if x0 < p[0] < x1 and z0 < p[2] < z1 and p[1] < 2.15 + FLOOR and l['s'] >= 0.02 and np.linalg.norm(at - p, axis=1).min() > 0.6: o.append(dict(p=p, c=l['c'], w=t.get('w', 7.0 if l['s'] > 0.025 else 2.5), r=l['s'], lot='tables'))
    o += [dict(q) for q in H.get('more', [])]
    # (fairy lights: small soft spots on the wall behind, between the bulb's colour and white, gone in a hand's length or so)
    W = np.array([1, 0.84, 0.6]); T = m.get('tree'); q = H.get('fairy', dict(w=0.35, tint=0.5, tree=1.2))
    for x, y, z, s, r, g, b, fairy in (m['bulbs'] if 'halos' not in H else [(*h[:3], 0.013, *h[4:7], 1) for h in m['halos'] if H['halos'][0] < h[3] < H['halos'][1]]):
        if not (x0 < x < x1 and z0 < z < z1 and y < 2.7 + FLOOR and inside(m, x, z, 0.1)): continue
        if max(r, g, b) < 0.3: continue      # (little round things that don't shine: the hours on a clock)
        v = np.array([r, g, b]); v = W * v.max() * (1 - q['tint']) + v * q['tint']
        if T and np.hypot(x - T['x'], z - T['z']) < 0.75: continue
        o.append(dict(p=[x, y, z], c=v.tolist(), w=q['w'] * (0.32 * (s / 0.013) ** 2 if s < 0.03 else 0.6), r=max(0.008, s), lot='glow'))
    if T:      # (the tree: hardly anything, nearly white, on the side of it that's towards the room. The colours on the wall by it are its own: js/firs.js)
        R = next(r for r in rooms(m) if r[1] <= T['x'] <= r[3] and r[2] <= T['z'] <= r[4]); a0 = math.atan2((R[2] + R[4]) / 2 - T['z'], (R[1] + R[3]) / 2 - T['x'])
        for k in range(8): y = 0.5 + k * 0.17; a = a0 + ((k * 0.62) % 1 - 0.5) * 2.4; d = 0.5 * (1.15 - y / 2.3); o.append(dict(p=[T['x'] + math.cos(a) * d, y + FLOOR, T['z'] + math.sin(a) * d], c=[1, 0.88, 0.7], w=q['tree'] / 8, r=0.06, lot='glow'))
    b = H.get('balance', 1.0)
    for q in o:
        if q['lot'] != 'glow' or q['w'] > 2: v = np.maximum(np.array(q['c'], float), 0.02); v = (v / v.max()) ** b * v.max(); q['c'] = [float(z) for z in v]
    return o
def bake_picture(bpy, S, P4, UV, w, h, kind):
    """light on little sheets (n x 4 corners, in the game's directions, facing the way they face; UV: where each is on a w x h picture)"""
    n = len(P4); me = bpy.data.meshes.new('sheets'); me.vertices.add(n * 4); me.vertices.foreach_set('co', g2b(P4).astype('f4').ravel()); me.loops.add(n * 4); me.loops.foreach_set('vertex_index', np.arange(n * 4, dtype='i4')); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 4, 4, dtype='i4')); l = me.uv_layers.new(name='uv'); l.data.foreach_set('uv', UV.astype('f4').ravel()); me.update(); mt = bpy.data.materials.new('sheet'); mt.use_nodes = True; T = mt.node_tree; T.nodes.clear(); o = T.nodes.new('ShaderNodeOutputMaterial'); d = T.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (1, 1, 1, 1); T.links.new(d.outputs[0], o.inputs[0]); im = bpy.data.images.new('to', w, h, alpha=False, float_buffer=True); t = T.nodes.new('ShaderNodeTexImage'); t.image = im; T.nodes.active = t; me.materials.append(mt); ob = bpy.data.objects.new('sheets', me); bpy.context.scene.collection.objects.link(ob)
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_shadow', 'visible_transmission', 'visible_volume_scatter'): setattr(ob, k, False)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.bake(type='DIFFUSE', pass_filter=kind, margin=0, use_clear=True); a = np.zeros(w * h * 4, 'f4'); im.pixels.foreach_get(a); bpy.data.objects.remove(ob); bpy.data.images.remove(im); return a.reshape(h, w, 4)[..., :3] * math.pi      # (row 0 at the bottom, v up. Times pi: how much light lands, as three.js counts it)
AX = [(0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1)]
def sheet(ax, sg, at, u0, v0, u1, v1):
    """a rectangle facing the way it should: corners in the order (u, v) (0,0) (1,0) (1,1) (0,1), turned round if that'd face it the other way"""
    a, b = [i for i in range(3) if i != ax]; p = np.zeros((4, 3)); p[:, a] = [u0, u1, u1, u0]; p[:, b] = [v0, v0, v1, v1]; p[:, ax] = at; uv = np.array([(0, 0), (1, 0), (1, 1), (0, 1)], float); n = np.cross(p[1] - p[0], p[2] - p[0])
    return (p, uv) if n[ax] * sg > 0 else (p[::-1], uv[::-1])
def lit(layer, spp, seed, out):
    bpy, S, ob, m = build([layer]); S.cycles.samples = spp; S.cycles.seed = seed; kind = {'INDIRECT'} if layer == 'sun' else {'DIRECT', 'INDIRECT'}; pl = np.load(f'{WORK}/{PLACE}.plan.npz'); L = json.load(open(f'{WORK}/{PLACE}.plan.json')); h, w = pl['mask'].shape; Q = []; U = []
    for k in L:
        p, uv = sheet(k['ax'], k['sg'], k['at'] + k['sg'] * LIFT, k['u0'], k['v0'], k['u1'], k['v1']); Q.append(p); U.append((uv * [k['w'], k['h']] + [k['x'], k['y']]) / [w, h])
    os.makedirs(out, exist_ok=True); a = bake_picture(bpy, S, np.array(Q), np.array(U), w, h, kind); keep(f'{out}/{layer}_{seed}_flat.npz', a); say('flat things lit', a.shape)
    air = pl['air']; nx, ny, nz = pl['size']; x0, x1, y0, y1, z0, z1 = H['box']; I = np.stack(np.nonzero(air), 1); c = np.array([x0, y0, z0]) + (I + 0.5) * np.array([(x1 - x0) / nx, (y1 - y0) / ny, (z1 - z0) / nz]); n = len(I); e = 0.004; W2 = 1024; H2 = -(-n * 6 // W2); P4 = np.zeros((n * 6, 4, 3)); 
    for f, (ax, sg) in enumerate(AX):
        a_, b_ = [i for i in range(3) if i != ax]; p, _ = sheet(ax, sg, 0, -e, -e, e, e); P4[f::6] = c[:, None] + p[None]
    i = np.arange(n * 6); u, v = i % W2, i // W2; UV = np.stack([np.stack([u, v], 1), np.stack([u + 1, v], 1), np.stack([u + 1, v + 1], 1), np.stack([u, v + 1], 1)], 1) / np.array([W2, H2]); a = bake_picture(bpy, S, P4, UV, W2, H2, kind); keep(f'{out}/{layer}_{seed}_air.npz', a.reshape(-1, 3)[:n * 6].reshape(n, 6, 3)); say('air lit', n)
def look(layers, spp, out, *v):
    bpy, S, ob, m = build(layers); from mathutils import Vector; v = [float(x) for x in v]; cam = bpy.data.cameras.new('c'); cam.lens_unit = 'FOV'; cam.angle = math.radians(v[6] if len(v) > 6 else 80); q = bpy.data.objects.new('c', cam); S.collection.objects.link(q); a = Vector((v[0], -v[2], v[1])); b = Vector((v[3], -v[5], v[4])); q.location = a; q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = (b - a).to_track_quat('-Z', 'Y'); S.camera = q; S.render.resolution_x, S.render.resolution_y = 800, 560; S.cycles.samples = spp; S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX' if False else 'Standard'; S.view_settings.exposure = float(os.environ.get('SLOW', '0')); S.render.filepath = out; bpy.ops.render.render(write_still=True); say('drawn', out)
if __name__ == '__main__':
    if WHAT == 'plan': plan()
    elif WHAT == 'lit': lit(sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6])
    elif WHAT == 'look': look(sys.argv[3].split(','), int(sys.argv[4]), sys.argv[5], *sys.argv[6:])
