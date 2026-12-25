# The bigger things about the houses, from the photos: the leather sofa, the wicker chair, the mower, the trees, the advent calendar, the light-up
# reindeer, Sophie's phone to look through, and two more cotton reels
from base import *
import base


# ================================================================ helpers of its own
def pillow(name, half, m, e=5, n=(60, 40, 40), lo=(8, 6, 4), fn=None, bumps=None, drop=None, smooth=180):
    """a plump cushion: a box whose edges are rounded off (e: 3 like a ball .. 8 like a box), half = half its size. fn(P, q) bends both the detailed and the light
    one (q: -1..1 across it); bumps(P, q): creases (metres, along its skin), only on the detailed one; drop(P, N): faces the light one does without"""
    def make(nn, nm, fine):
        T = [np.linspace(-1, 1, k + 1) if isinstance(k, int) else np.asarray(k, 'f8') for k in nn]; idx, V, F = {}, [], []
        def at(i, j, k):
            t = (i, j, k)
            if t not in idx: idx[t] = len(V); V.append((T[0][i], T[1][j], T[2][k]))
            return idx[t]
        a, b, c = [len(t) - 1 for t in T]
        for i in range(a):
            for j in range(b): F += [(at(i, j, c), at(i + 1, j, c), at(i + 1, j + 1, c), at(i, j + 1, c)), (at(i, j + 1, 0), at(i + 1, j + 1, 0), at(i + 1, j, 0), at(i, j, 0))]
        for i in range(a):
            for k in range(c): F += [(at(i, 0, k), at(i + 1, 0, k), at(i + 1, 0, k + 1), at(i, 0, k + 1)), (at(i, b, k + 1), at(i + 1, b, k + 1), at(i + 1, b, k), at(i, b, k))]
        for j in range(b):
            for k in range(c): F += [(at(0, j, k + 1), at(0, j + 1, k + 1), at(0, j + 1, k), at(0, j, k)), (at(a, j, k), at(a, j + 1, k), at(a, j + 1, k + 1), at(a, j, k + 1))]
        q = np.array(V, 'f8'); L = (np.abs(q) ** e).sum(1) ** (1 / e); P = q / L[:, None] * np.asarray(half)
        if fn: P = fn(P, q)
        o = mesh(nm, P, F, m, smooth)
        if fine and bumps: K = normals(o); setpts(o, pts(o) + K * bumps(P, q)[:, None])
        if not fine and drop:
            b2 = bmesh.new(); b2.from_mesh(o.data); b2.normal_update(); bmesh.ops.delete(b2, geom=[f for f in b2.faces if drop(f.calc_center_median(), f.normal)], context='FACES'); b2.to_mesh(o.data); b2.free()
        return o
    o = make(n, name, True); LOW[o.name] = make(lo, name + '_lo', False); return o
def ridges(P, size, seed=0, sharp=2.0):
    """creases 0..1: thin raised lines wandering about, `size` apart"""
    return (1 - np.clip(np.abs(noise(P, size, seed, 2)) * 2.2, 0, 1)) ** sharp
def smooth01(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def stuck(o, to):
    """like onto(), for a thing baked in pieces (apart=True): says which piece this detail is on"""
    onto(o); o['on'] = to; return o
def _apart(T):
    """base.finish, but each piece's light version is baked from its own detailed one only (cushions pressed into each other: a ray never lands on the next one),
    while all the others still cast their soft shadows on it"""
    t0 = time.time(); s = base._scene(); s.render.use_persistent_data = True; bpy.context.view_layer.update(); lows = {q.name for q in LOW.values() if not isinstance(q, str)}; parts = [o for o in s.collection.objects if o.type == 'MESH' and o.name not in lows]
    for o in list(s.collection.objects):
        if o.type == 'MESH': base._apply(o); base._outward(o)
    P = np.concatenate([pts(o) for o in parts]); lo, hi = P.min(0), P.max(0); c = T.get('origin'); M = Matrix.Translation(-np.array(c) if c is not None else -np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]))
    for o in s.collection.objects:
        if o.type == 'MESH': o.data.transform(M)
    size = hi - lo; big = float(size.max()); glass = [o for o in parts if any(m and m.get('glass') is not None for m in o.data.materials)]; solid = [o for o in parts if o not in glass]; used = sum(base._tris(o.data if LOW.get(o.name) == 'same' else LOW[o.name].data) for o in solid if LOW.get(o.name) not in (None, 'none')); rest = [o for o in solid if LOW.get(o.name) is None]; tot = sum(sum(p.area for p in o.data.polygons) for o in rest if 'tris' not in o) or 1; lights = []; own = []
    for o in solid:
        l = LOW.get(o.name)
        if l == 'none': continue
        if l == 'same': q = base._dup(o, 'S_' + o.name)
        elif l: q = l
        else:
            q = base._dup(o, 'L_' + o.name); want = o['tris'] if 'tris' in o else max(24, max(120, T['tris'] - used) * sum(p.area for p in o.data.polygons) / tot); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=big * 1e-5); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(q.data); b.free(); have = base._tris(q.data)
            if have > want: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = want / have; d.use_collapse_triangulate = True; bpy.context.view_layer.update(); base._apply(q); shade(q, o.get('smooth', 60))
        a = q.data.attributes.new('grp', 'INT', 'FACE'); a.data.foreach_set('value', [len(own)] * len(q.data.polygons)); lights.append(q); own.append((o, l == 'same')); q.hide_render = False
    L = base._join(lights, 'LOW'); b = bmesh.new(); b.from_mesh(L.data); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(L.data); b.free(); me = L.data; uv = me.uv_layers.new(name='bake'); me.uv_layers.active = uv; uv.active_render = False; bpy.ops.object.select_all(action='DESELECT'); L.select_set(True); bpy.context.view_layer.objects.active = L
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(T.get('unwrap', 62)), island_margin=0.0, area_weight=0.6, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT'); tx = [float(m.get('texel', 1)) if m else 1.0 for m in me.materials]
    if len(set(tx)) > 1: base._boost(me, tx)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=2.5 / T['tex'], margin_method='FRACTION', shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    sz = T['tex']; img = {}; halves = []; L.hide_render = True
    for o in glass: o.hide_render = True
    for g, (o, me1) in enumerate(own):
        q = base._dup(L, f'B{g}'); b = bmesh.new(); b.from_mesh(q.data); at = b.faces.layers.int['grp']; bmesh.ops.delete(b, geom=[f for f in b.faces if f[at] != g], context='FACES'); b.to_mesh(q.data); b.free(); q.data.uv_layers.active = q.data.uv_layers['bake']; q.hide_render = True; more = [d for d in solid if d.get('on') == o.name]
        if not me1: q.data.materials.clear(); bm = bpy.data.materials.get('_t') or bpy.data.materials.new('_t'); bm.use_nodes = True; q.data.materials.append(bm)
        halves.append((q, o, more, me1))
    for kind, smp in (('ALBEDO', 4), ('GLOSS', 1), ('AO', int(os.environ.get('AO', '48'))), ('NORMAL', 4)):
        im = bpy.data.images.new(kind, sz, sz, alpha=True, float_buffer=True, is_data=True); im.generated_color = (0, 0, 0, 0); im.colorspace_settings.name = 'Non-Color'; img[kind] = im; base._surface(kind, None if kind == 'NORMAL' else kind); s.cycles.samples = smp
        for d in solid: d.hide_render = kind != 'AO'      # (only the shadows need the rest of it there)
        for q, o, more, me1 in halves:
            for d in (o, *more): d.hide_render = False
            for m in q.data.materials:
                k = m.node_tree.nodes; n = k.get('_bake') or k.new('ShaderNodeTexImage'); n.name = '_bake'; n.image = im; k.active = n
                for z in k: z.select = z == n
            bpy.ops.object.select_all(action='DESELECT'); q.hide_render = False; q.select_set(True); bpy.context.view_layer.objects.active = q; cage = o.get('cage') or T['cage'] or big * 0.02
            if me1: o.hide_render = True
            else:
                for d in (o, *more): d.select_set(True)
            kw = dict(margin=0, use_clear=False, uv_layer='bake', use_selected_to_active=not me1, cage_extrusion=0 if me1 else cage, max_ray_distance=0 if me1 else cage * 2.5)
            try:
                if kind in ('ALBEDO', 'GLOSS'): bpy.ops.object.bake(type='EMIT', **kw)
                elif kind == 'AO': bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, **kw)
                else: bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', **kw)
            except RuntimeError as e: print('BAKE', T['id'], kind, o.name, e)
            q.hide_render = True
            for d in (o, *more): d.hide_render = kind != 'AO'
        for d in solid: d.hide_render = False
    px = {k: np.array(i.pixels[:], 'f4').reshape(sz, sz, 4)[::-1] for k, i in img.items()}; ok = px['ALBEDO'][..., 3] > 0.5; col = px['ALBEDO'][..., :3]
    # (the shadows: where one piece is pressed right into the next there's no telling how dark: taken from beside it, and all of it softened a touch, so a seam's a soft line and not a row of crumbs)
    from scipy.ndimage import gaussian_filter
    sure = ok & (px['AO'][..., 0] > 0.20); a0 = base._fill(np.clip(px['AO'][..., :1], 0, 1), sure)[..., 0] * ok; w = gaussian_filter(ok * 1.0, 1.1); ao = (gaussian_filter(a0, 1.1) / np.maximum(w, 1e-4))[..., None]; ao = 1 - (1 - np.clip(ao * 1.04, 0, 1)) * T['ao']; tint = np.array(T.get('creases', (1, 1, 1))); col = col * ao ** (1 / tint); enc = np.where(col <= 0.0031308, col * 12.92, 1.055 * np.clip(col, 0, None) ** (1 / 2.4) - 0.055)
    nm = px['NORMAL'][..., :3].copy(); bad = px['NORMAL'][..., 3] < 0.5; nm[bad | ~ok] = (0.5, 0.5, 1); nn = np.stack([nm[..., 0], 1 - nm[..., 1], np.clip(px['GLOSS'][..., 0], 0, 1)], -1)
    from PIL import Image
    enc, nn = base._fill(enc, ok), base._fill(nn, ok); out = os.path.join(WORK, 'out', T['id']); Image.fromarray((np.clip(enc, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_c.png'); Image.fromarray((np.clip(nn, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_n.png')
    me = L.data; me.calc_loop_triangles(); I = np.array([t.loops[:] for t in me.loop_triangles]).ravel(); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); k = np.empty(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', k); u = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['bake'].data.foreach_get('uv', u); u = u.reshape(-1, 2)[I]
    D = {}; D['v'], D['i'] = _weld(np.concatenate([pts(L)[vi][I][:, [0, 2, 1]] * (1, 1, -1), k.reshape(-1, 3)[I][:, [0, 2, 1]] * (1, 1, -1), np.stack([u[:, 0], 1 - u[:, 1]], 1)], 1), 4000)
    meta = dict(id=T['id'], set=T['set'], tex=sz, size=[round(float(x), 5) for x in (size[0], size[2], size[1])], tris=len(D['i']) // 3, glass=0); np.savez_compressed(out + '.npz', meta=json.dumps(meta), **D); base._surface(None, None); t1 = time.time(); base.view(T, L, None, [q for q, *_ in halves], solid, glass, px, big, size, enc, nn)
    print(f"{T['id']:16s} {meta['tris']} tris, {len(D['v'])} points, {sz}px, {size[0] * 100:.1f} x {size[1] * 100:.1f} x {size[2] * 100:.1f} cm high; {t1 - t0:.0f} s + {time.time() - t1:.0f} s for its picture", flush=True)
def _weld(W, uvk):
    Q = np.round(W * ([20000] * 3 + [60] * 3 + [uvk] * 2)).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); ordr = np.argsort(first); rk = np.empty_like(ordr); rk[ordr] = np.arange(len(ordr)); return W[first[ordr]].astype('f4'), rk[inv.ravel()].astype('u4')
def _finish(T, quick=False, _was=base.finish): return _apart(T) if T.get('apart') and not quick else _was(T, quick)
base.finish = _finish


# ================================================================ the cream leather three-seater
# (the game's own is 2.40 long along one wall and 2.30 along the other: this is 2.35, less than 3% off both)
@thing('sofa', set='sandybay', tex=768, tris=4600, ref='sofa', cage=0.02, view=(-28, 16), ao=0.62, apart=True, creases=(1.25, 1.0, 0.8))
def sofa():
    L, D, AW = 2.35, 0.95, 0.24; sw = (L - 2 * AW) / 3; X = L / 2
    def hide(n, k=1.0):
        big = n.noise(0.5, 2); fine = n.noise(0.03, 3, 0.5); c = n.ramp(n.add(n.mul(big, 0.8), n.mul(fine, 0.2)), [(0.3, '#ddd2b4'), (0.5, '#e3d9bd'), (0.72, '#e9e0c8')])
        return dict(col=c, gloss=0.6, bump=n.bump(n.noise(0.02, 3, 0.5), 0.0012))
    H = mat('leather', make=hide); PIPE = mat('piping', '#c9bb98', 0.4); GAP = mat('gap', '#8f8468', 0.1)
    # the body: a panel under the seats, bowed out a little, a swagged seam along it and a seam between each seat
    xs = [-X + AW + sw * i for i in range(4)]
    def front(x, z, fine):
        y = -0.425 - 0.012 * np.cos(np.clip(x / (X - AW), -1, 1) * math.pi / 2)
        if fine is not None:
            u = ((x + X - AW) / sw) % 1.0; seam = 0.205 - 0.032 * np.sin(u * math.pi) ** 1.3; d = np.abs(z - seam); y = y - 0.007 * np.exp(-(d / 0.045) ** 2) + 0.011 * np.exp(-(d / 0.006) ** 2)
            for s in xs[1:3]: y = y + 0.012 * np.exp(-((x - s) / 0.007) ** 2) - 0.004 * np.exp(-((x - s) / 0.04) ** 2)
        return y
    def fr(U, V, fine=1): x = (U - 0.5) * (2 * (X - 0.15)); z = 0.075 + V * 0.345; return x, front(x, z, fine), z
    grid('panel', fr, 300, 50, H); LOW['panel'] = grid('panel_lo', lambda U, V: fr(U, V, None), 6, 2, H)
    # the three seats: plump, creased towards the back and the front seam, sat a little out over the panel
    for i in range(3):
        cx = xs[i] + sw / 2
        def seat(P, q, cx=cx):
            x, y, z = P.T; crown = (1 - np.abs(q[:, 0]) ** 2.4) * (1 - np.clip(np.abs(q[:, 1]), 0, 1) ** 3); z = z + np.where(q[:, 2] > 0, 0.022 * crown, 0); roll = smooth01(-y, 0.14, 0.36); z = z - roll ** 2 * 0.022; return np.c_[x + cx, y - 0.10, z + 0.453]
        def cr(P, q, i=i):
            sx = np.minimum(1 - np.abs(q[:, 0]), 1.0) * sw / 2; edge = np.exp(-sx / 0.05); back = np.exp(-(P[:, 1] - 0.10) ** 2 / 0.012); fro = np.exp(-np.maximum(P[:, 1] + 0.45, 0) / 0.04)
            a = ridges(P * (0.35, 1.6, 1), 0.05, i * 3) * edge * 0.010 + ridges(P * (1.5, 0.3, 0.35), 0.06, i * 3 + 1) * (fro * 0.006 + back * 0.009) + noise(P, 0.12, i + 40, 2) * 0.004
            seam = np.exp(-((P[:, 2] - 0.42) / 0.006) ** 2) * (P[:, 1] < -0.2); return a - seam * 0.006
        pillow('seat%d' % i, (sw / 2 + 0.012, 0.365, 0.084), H, 7, (64, 60, 16), (8, 8, 3), seat, cr, lambda c, n: n.z < -0.6 or c.y > 0.22)
    # the backs: a lumbar roll below, a fat pillow over it, a gathered seam between; the two end ones spread out over the arms
    zb, zt = 0.44, 1.055; ZS = 0.715
    for i in range(3):
        cx = xs[i] + sw / 2; end = i - 1
        def back(P, q, cx=cx, end=end):
            x, y, z = P.T; t = (z / 0.2925 + 1) / 2; z = zb + t * (zt - zb); up = smooth01(z, ZS - 0.045, ZS + 0.045)
            if end: s = np.sign(end); out = np.clip(x * s / (sw / 2), 0, 1) ** 1.5; x = x + s * out * (0.02 + 0.165 * up * (1 - 0.22 * smooth01(z, 0.95, zt))); z = z - out ** 3 * up * 0.022
            f = np.clip(-q[:, 1], 0, 1); gap = np.exp(-((z - ZS) / 0.030) ** 2); y = y + f * (gap * 0.034 - 0.022 * np.exp(-((z - 0.86) / 0.11) ** 2) * (1 - np.abs(q[:, 0]) ** 3) - 0.012 * np.exp(-((z - 0.60) / 0.08) ** 2)); y = y + 0.285 + (z - zb) * 0.17 - 0.012 * (1 - np.abs(q[:, 0]) ** 4) * f
            return np.c_[x + cx, y, z]
        def cr(P, q, i=i):
            f = (q[:, 1] < 0.3) * 1.0; d = P[:, 2] - ZS; gath = np.exp(-np.maximum(d, 0) / 0.075) * (d > 0) + np.exp(np.minimum(d, 0) / 0.05) * (d <= 0); sx = (1 - np.abs(q[:, 0])) * sw / 2; edge = np.exp(-sx / 0.045)
            a = ridges(P * (1.7, 1, 0.42) + (0, 0, i), 0.055, i * 5) * gath * 0.012 + ridges(P * (0.4, 1, 1.5), 0.05, i * 5 + 1) * edge * 0.010 + noise(P, 0.13, i + 60, 2) * 0.005
            top = np.exp(-((P[:, 2] - 1.0) / 0.02) ** 2) * ridges(P * (1.6, 1, 0.5), 0.05, i + 9) * 0.004; return (a + top) * f - np.exp(-(d / 0.006) ** 2) * 0.006 * f
        z3 = np.array([-1, -0.72, -0.45, -0.24, -0.13, 0.02, 0.35, 0.68, 0.88, 1.0]); pillow('back%d' % i, (sw / 2 + 0.016, 0.112, 0.2925), H, 6.5, (66, 14, 72), (9, 3, z3), back, cr, lambda c, n: (n.z < -0.6 and c.z < 0.60) or (n.y > 0.8 and c.z < 0.60) or (n.y < 0 and c.z < 0.47))
    # the arms: a box with a rounded top whose front narrows towards the floor, piped round its front edge
    def outline(s, k=0.0, m=8):
        P = curve([(X - 0.014 - k, 0.07), (X - 0.004 - k, 0.30), (X - 0.004 - k, 0.52), (X - 0.030 - k, 0.590 - k * 0.6), (X - 0.12, 0.612 - k), (X - 0.205 + k * 0.6, 0.585 - k * 0.7), (X - 0.234 + k, 0.50), (X - 0.222 + k, 0.40), (X - 0.196 + k, 0.29), (X - 0.186 + k, 0.18), (X - 0.186 + k, 0.07)], m); return [(s * x, z) for x, z in P]
    for s in (-1, 1):
        def arm(n, nm, fine, s=s):
            O = np.array(outline(s, 0, n)); k = len(O); ys = [-0.462, -0.474, -0.4775] if not fine else [-0.462, -0.469, -0.474, -0.477, -0.4775]; ins = [0, 0.008, 0.022] if not fine else [0, 0.003, 0.008, 0.014, 0.022]; V, F = [], []
            c = np.array([s * (X - 0.115), 0.34]); ring = []
            for y, i in [(0.44, 0), (0.0, 0)] + list(zip(ys, ins)):
                Q = O.copy(); d = c - Q; ln = np.linalg.norm(d, axis=1, keepdims=True); Q = Q + d / ln * i; Q[:, 1] = np.maximum(Q[:, 1], 0.07); ring.append([len(V) + j for j in range(k)]); V += [(p[0], y, p[1]) for p in Q]
            for a, b in zip(ring[:-1], ring[1:]):
                for j in range(k - 1): F.append((a[j], a[j + 1], b[j + 1], b[j]) if s > 0 else (a[j + 1], a[j], b[j], b[j + 1]))
            # (its front: across from side to side, bowed out)
            h = k // 2
            R = ring[-1]
            for j in range(h): a, b, c2, d = R[j], R[j + 1], R[k - 2 - j], R[k - 1 - j]; f = [a, b, c2, d] if b != c2 else [a, b, d]; F.append(tuple(f if s > 0 else f[::-1]))
            return mesh(nm, V, F, H, 50)
        o = arm(16, 'arm%d' % s, True); LOW[o.name] = arm(2, 'arm%d_lo' % s, False)
        tube('pipe%d' % s, [(x, -0.4765, z) for x, z in outline(s, 0.014, 3) if z > 0.08], 0.0075, PIPE, 10, 4, 3, 1)
        # the padded arm: fat, flopping over the front, gathered where it turns down
        def pad(P, q, s=s):
            x, y, z = P.T; y0 = -0.014; t = smooth01(-y, 0.20, 0.44); z = z * (1 + 0.24 * np.exp(-((y + 0.33) / 0.13) ** 2)) - t ** 1.7 * 0.062; z = z + 0.014 * np.cos(np.clip(y / 0.42, -1, 1) * 1.5); fat = 1 + 0.12 * np.exp(-((y + 0.31) / 0.13) ** 2); return np.c_[x * fat + s * (X - 0.130), y + y0, z + 0.645]
        def cr(P, q, s=s):
            a = np.exp(-((P[:, 1] + 0.40) / 0.075) ** 2); b = np.exp(-(1 - np.abs(q[:, 0])) * 0.14 / 0.05); c = np.exp(-((P[:, 1] - 0.12) / 0.12) ** 2)
            return ridges(P * (1.8, 0.7, 0.5), 0.06, 70 + s) * a * 0.014 + ridges(P * (0.5, 1.7, 0.5), 0.06, 80 + s) * (b * 0.010 + c * 0.004) + noise(P, 0.11, 90 + s, 2) * 0.005
        pillow('pad%d' % s, (0.133, 0.450, 0.090), H, 3.1, (34, 84, 24), (6, 11, 5), pad, cr, lambda c, n: n.z < -0.75 and -0.36 < c.y < 0.30)
    # the back of it: a flat panel, a seam down it at each seat
    def bk(U, V, fine=1): z = 0.07 + V * 0.88; x = (U - 0.5) * (L - 0.012 - 0.11 * smooth01(z, 0.60, 0.70) - 0.30 * smooth01(z, 0.86, 1.0)); y = 0.440 + 0.034 * np.clip(1 - np.abs(U - 0.5) * 2, 0, 0.12) / 0.12; y = y - 0.02 * smooth01(z, 0.80, 0.93); y = y - (sum(0.006 * np.exp(-((x - s) / 0.006) ** 2) for s in xs[1:3]) + 0.006 * np.exp(-((z - 0.62) / 0.006) ** 2) if fine else 0); return -x, y, z
    grid('rear', bk, 160, 40, H); LOW['rear'] = grid('rear_lo', lambda U, V: bk(U, V, None), 8, 2, H)
    same(box('under', (L - 0.05, 0.82, 0.004), mat('cloth', '#2b2824', 0.05), (0, 0.015, 0.088)))
    for x in (-1, 1):
        for y in (-0.40, 0.38): cyl('foot%d%s' % (x, y), 0.028, 0.034, 0.075, mat('foot', '#171411', 0.45), (x * (X - 0.10), y, 0), lo=8, bevel=0.003)


# ================================================================ things that paint their own picture
# A tree, a wire deer and a wicker chair are thousands of small bits all alike: baked the usual way each would get a pixel or two. Instead they share a page of
# patches (a sprig of needles, a hand's width of weave) painted here once, sharp, and every bit wears one of them. Page() is the picture, Bits() the shape.
class Page:
    """a picture painted patch by patch: colours as you'd see them, heights (metres) turned into bumps, shine (gloss, metal: as in mat())"""
    def __init__(s, sz, col='#808080'): s.sz = sz; s.c = np.zeros((sz, sz, 3)) + s.hex(col); s.n = np.zeros((sz, sz, 3)) + (0.5, 0.5, 0.1); s.at = {}
    @staticmethod
    def hex(c): return np.array([int(c.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    def put(s, name, x, y, col, h=None, ppm=1000.0, gloss=0.1, metal=False, wrapx=False):
        """col: an (h, w, 3) picture 0..1; h: how high each dot stands, metres; ppm: how many dots to a metre"""
        H, W = col.shape[:2]; s.c[y:y + H, x:x + W] = np.clip(col, 0, 1); g = np.broadcast_to(np.asarray(gloss, 'f8'), (H, W)) * 0.45 + (0.55 if metal else 0)
        if h is None: gx = gy = np.zeros((H, W))
        else: gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * ppm / 2 if wrapx else np.gradient(h, axis=1) * ppm; gy = np.gradient(h, axis=0) * ppm
        l = np.sqrt(gx * gx + gy * gy + 1); s.n[y:y + H, x:x + W] = np.stack([0.5 - gx / l / 2, 0.5 - gy / l / 2, g], -1); s.at[name] = (x, y, W, H); return s
    def flat(s, name, x, y, w, h, col, gloss=0.1, metal=False, speck=0.0, size=6, seed=0):
        c = np.zeros((h, w, 3)) + s.hex(col)
        if speck: c = c * (1 + speck * soft(h, w, size, seed)[..., None])
        return s.put(name, x, y, c, None, 1, gloss, metal)
    def uv(s, name, u, v, m=1.0):
        """a place on a patch (u across, v DOWN it, 0..1), kept m dots inside its edge -> where that is on the page"""
        x, y, w, h = s.at[name]; return np.stack([(x + m + np.clip(np.asarray(u, 'f8'), 0, 1) * (w - 2 * m)) / s.sz, (y + m + np.clip(np.asarray(v, 'f8'), 0, 1) * (h - 2 * m)) / s.sz], -1)
def soft(h, w, size, seed=0, wrap=False):
    """soft random -1..1, its lumps `size` dots big (a number, or (up, across))"""
    from scipy.ndimage import gaussian_filter
    sg = size if isinstance(size, (tuple, list)) else (size, size); a = gaussian_filter(np.random.default_rng(seed).standard_normal((h, w)), sg, mode=('nearest', 'wrap') if wrap else 'nearest'); return a / max(1e-9, np.abs(a).max())
class Bits:
    """points, which way they face and where they are on the page, and the triangles between them"""
    def __init__(s): s.V, s.K, s.U, s.I, s.n = [], [], [], [], 0
    def count(s): return sum(len(q) for q in s.I)
    def add(s, V, U, F, K=None):
        """V: points; U: page places; F: faces (3 or 4 corners each, anticlockwise from outside); K: normals (None: smooth, worked out)"""
        V = np.asarray(V, 'f8').reshape(-1, 3); T = np.array([t for f in F for t in ([f] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])], 'i8').reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
        if K is None:
            N = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); K = np.zeros_like(V)
            for k in range(3): np.add.at(K, T[:, k], N)
        K = np.asarray(K, 'f8').reshape(-1, 3); K = K / np.maximum(np.linalg.norm(K, axis=1, keepdims=True), 1e-12); s.V.append(V); s.K.append(K); s.U.append(np.asarray(U, 'f8').reshape(-1, 2)); s.I.append(T + s.n); s.n += len(V); return s
    def flatadd(s, V, U, F):
        """the same with crisp edges: every face has its own corners"""
        V = np.asarray(V, 'f8'); U = np.asarray(U, 'f8').reshape(-1, 2)
        for f in F: q = list(f); s.add(V[q], U[q], [tuple(range(len(q)))])
        return s
    def sheet(s, P, U, closed=False, flip=False, K=None, keep=None):
        """rows of points (r x c x 3), joined up; closed: each row's last point is its first again (smooth over the join). Faces outwards when the rows go up and the points go
        anticlockwise seen from above; flip: the other way. keep(r, c): leave out the ones it says no to"""
        P = np.asarray(P, 'f8'); r, c = P.shape[:2]; F = [(i * c + j, i * c + j + 1, (i + 1) * c + j + 1, (i + 1) * c + j) for i in range(r - 1) for j in range(c - 1) if keep is None or keep(i, j)]
        if flip: F = [f[::-1] for f in F]
        if K is None and closed:
            N = np.zeros_like(P); a = P[1:, :-1] - P[:-1, :-1]; b = P[:-1, 1:] - P[:-1, :-1]; a2 = P[1:, 1:] - P[:-1, 1:]; b2 = P[1:, 1:] - P[1:, :-1]; q = (np.cross(b, a) + np.cross(b2, a2)) * (-1 if flip else 1)
            for di, dj in ((0, 0), (1, 0), (0, 1), (1, 1)): N[di:r - 1 + di, dj:c - 1 + dj] += q
            e = N[:, 0] + N[:, -1]; N[:, 0] = N[:, -1] = e; K = N
        return s.add(P.reshape(-1, 3), np.asarray(U).reshape(-1, 2), F, None if K is None else np.asarray(K).reshape(-1, 3))
    def tube(s, P, r, n, page, patch, reps=1, up=None, sq=1.0, arc=(0, 1), cap=False):
        """a pipe through the points P; the patch goes once round it and `reps` times along it. r: one radius or one each. sq: how thick it is beside its width"""
        P = np.asarray(P, 'f8'); m = len(P); R = np.broadcast_to(np.asarray(r, 'f8'), (m,)); D = np.gradient(P, axis=0); D /= np.maximum(np.linalg.norm(D, axis=1, keepdims=True), 1e-9); u = np.asarray(up if up is not None else ((0, 0, 1) if abs(D[0][2]) < 0.9 else (1, 0, 0)), 'f8'); rows = []; ua = arc[0] + (arc[1] - arc[0]) * np.arange(n + 1) / n
        for i in range(m): u = u - D[i] * (u @ D[i]); u = u / max(1e-9, np.linalg.norm(u)); w = np.cross(u, D[i]); a = ua * TAU; rows.append(P[i] + (np.cos(a)[:, None] * w + np.sin(a)[:, None] * u * sq) * R[i])
        rows = np.array(rows); k = max(1, round((m - 1) / reps)); full = arc == (0, 1)
        N = np.zeros_like(rows); a = rows[1:, :-1] - rows[:-1, :-1]; b = rows[:-1, 1:] - rows[:-1, :-1]; q = np.cross(b, a)
        for di, dj in ((0, 0), (1, 0), (0, 1), (1, 1)): N[di:m - 1 + di, dj:n + dj] += q
        if full: e = N[:, 0] + N[:, -1]; N[:, 0] = N[:, -1] = e
        for i in range(0, m - 1, k): j = min(m - 1, i + k); s.sheet(rows[i:j + 1], page.uv(patch, np.tile(np.arange(n + 1) / n, (j - i + 1, 1)), np.tile((np.arange(j - i + 1) / k)[:, None], (1, n + 1))), False, False, N[i:j + 1])
        if cap:
            for q, d in ((rows[0], 1), (rows[-1], -1)): s.add(q[:-1], page.uv(patch, [0.5] * n, [0.5] * n), [(0, *t)[::d] for t in zip(range(1, n - 1), range(2, n))])
        return s
    def ball(s, c, r, page, patch, n=8, m=5, out=None, keep=-0.35, tall=1.0, rot=0.0):
        """a ball; out: which way is outwards (the side towards the middle of the tree is left off)"""
        a = np.arange(n + 1) / n * TAU + rot; b = np.arange(m + 1) / m * math.pi; X = np.sin(b)[:, None] * np.sin(a); Y = -np.sin(b)[:, None] * np.cos(a); Z = np.cos(b)[:, None] * np.ones(n + 1); Q = np.stack([X, Y, Z], -1); V = (Q * (r, r, r * tall) + np.asarray(c)).reshape(-1, 3); F = []; q3 = Q.reshape(-1, 3)
        for i in range(m):
            for j in range(n):
                q = (i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1); f = q if 0 < i < m - 1 else ((q[0], q[1], q[2]) if i == 0 else (q[0], q[1], q[3]))
                if out is None or q3[list(f)].mean(0) @ np.asarray(out) > keep: F.append(f)
        return s.add(V, page.uv(patch, np.tile(np.arange(n + 1) / n, (m + 1, 1)), np.tile((np.arange(m + 1) / m)[:, None], (1, n + 1))), F, Q / (1, 1, tall))
OWNED = {}
def _own(T, quick=False, _was=base.finish):
    """(the ones that paint their own page: saved just as base.finish saves the baked ones)"""
    if T['id'] not in OWNED: return _was(T, quick)
    B, G = OWNED.pop(T['id']); t0 = time.time(); V, K, U, I = np.concatenate(B.V), np.concatenate(B.K), np.concatenate(B.U), np.concatenate(B.I); used = np.unique(I); re = np.full(len(V), -1); re[used] = np.arange(len(used)); V, K, U, I = V[used], K[used], U[used], re[I]
    lo, hi = V.min(0), V.max(0); mid = T.get('origin'); V = V - (np.array(mid) if mid is not None else np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]])); size = hi - lo; big = float(size.max()); sz = G.sz; out = os.path.join(WORK, 'out', T['id'])
    from PIL import Image
    Image.fromarray((np.clip(G.c, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_c.png'); Image.fromarray((np.clip(G.n, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_n.png')
    A = np.concatenate([V[:, [0, 2, 1]] * (1, 1, -1), K[:, [0, 2, 1]] * (1, 1, -1), U], 1)[I.ravel()]; v, i = _weld(A, 8000)
    meta = dict(id=T['id'], set=T['set'], tex=sz, size=[round(float(x), 5) for x in (size[0], size[2], size[1])], tris=len(i) // 3, glass=0); np.savez_compressed(out + '.npz', meta=json.dumps(meta), v=v, i=i)
    me = bpy.data.meshes.new('own'); me.from_pydata(V.tolist(), [], I.tolist()); u = me.uv_layers.new(name='bake'); u.data.foreach_set('uv', np.stack([U[I.ravel(), 0], 1 - U[I.ravel(), 1]], 1).astype('f').ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    s = base._scene(); L = bpy.data.objects.new('own', me); s.collection.objects.link(L); me.normals_split_custom_set(K[I.ravel()].tolist()); F = base._final(L, G.c, G.n); base.view(T, L, None, [], [F], [], None, big, size, G.c, G.n)
    print(f"{T['id']:16s} {meta['tris']} tris (its own page), {len(v)} points, {sz}px, {size[0] * 100:.1f} x {size[1] * 100:.1f} x {size[2] * 100:.1f} cm high; {time.time() - t0:.0f} s", flush=True)
base.finish = _own


# ================================================================ the Christmas trees
def needles(w, h, dark, mid, light, stem, seed, lean=0.62, dens=1.0):
    """a sprig of fir: a stalk up the middle and needles off it both ways, pointing up it, lighter towards their ends; (its picture, how high each dot is)"""
    from PIL import Image, ImageDraw
    k = 4; g = np.random.default_rng(seed); hx = Page.hex; C = Image.new('RGB', (w * k, h * k), tuple(int(x * 255) for x in hx(dark))); H = Image.new('L', (w * k, h * k), 0); dc, dh = ImageDraw.Draw(C), ImageDraw.Draw(H); n = int(h * 0.27 * dens)
    for layer in (0, 1, 2):
        for i in range(n):
            y = (1 - (i + g.random()) / n) * h * 1.08 + h * 0.02
            for sd in (-1, 1):
                l = w * (0.62 + g.random() * 0.28) * (0.8 if layer == 2 else 1.0); a = lean + g.normal(0, 0.13) - layer * 0.12; x0 = w / 2 + sd * g.random() * 1.2; x1, y1 = w / 2 + sd * l * math.cos(a), y - l * math.sin(a); t = g.random(); bc = hx(mid) * (1 - t) + hx(light) * t; bc = bc * (0.50 + 0.30 * layer) + hx(dark) * (0.50 - 0.25 * layer); wd = k * (1.5 + 0.5 * g.random())
                for q in range(3): f0, f1 = q / 3, (q + 1) / 3; b = 0.82 + 0.16 * q; dc.line([((x0 + (x1 - x0) * f0) * k, (y + (y1 - y) * f0) * k), ((x0 + (x1 - x0) * f1) * k, (y + (y1 - y) * f1) * k)], fill=tuple(int(min(1, c * b) * 255) for c in bc), width=max(1, round(wd * (1.05 - 0.2 * q))))
                dh.line([(x0 * k, y * k), (x1 * k, y1 * k)], fill=90 + 70 * layer + int(g.random() * 20), width=max(1, round(wd)))
    dc.line([(w / 2 * k, h * k), (w / 2 * k, h * 0.12 * k)], fill=tuple(int(x * 255) for x in hx(stem)), width=int(k * 1.3))
    return np.asarray(C.resize((w, h), Image.LANCZOS), 'f8') / 255, np.asarray(H.resize((w, h), Image.LANCZOS), 'f8') / 255
def spray(w, h, cols, seed, n=70):
    """a hanging fringe of sprigs, one over another, joining up left to right: dark at the top where the branches above shade it, pale at its tips"""
    from PIL import Image, ImageDraw
    k = 3; g = np.random.default_rng(seed); hx = Page.hex; C = Image.new('RGB', (w * k, h * k), tuple(int(x * 255) for x in hx('#06100a'))); H = Image.new('L', (w * k, h * k), 0); dc, dh = ImageDraw.Draw(C), ImageDraw.Draw(H)
    for i in range(n):
        f = i / n; y0 = h * (0.72 - 0.95 * f + g.random() * 0.08); x0 = g.random() * w; a = g.normal(0, 0.42); l = h * (0.34 + 0.12 * g.random()); d = np.array([math.sin(a), math.cos(a)]); sd = np.array([d[1], -d[0]]); c0 = hx(cols[g.integers(len(cols))]); m = int(l / 1.15)
        for wx in (-w, 0, w):
            if not -20 < x0 + wx < w + 20: continue
            for j in range(m):
                t = j / m; p = np.array([x0 + wx, y0]) + d * l * t
                for q in (-1, 1): e = p + d * 6.5 * (1 - 0.3 * t) + sd * q * (7.5 * (1 - 0.55 * t)) + g.normal(0, 0.7, 2); b = (0.55 + 0.75 * t) * (0.8 + 0.4 * g.random()); dc.line([tuple(p * k), tuple(e * k)], fill=tuple(int(min(1, c * b) * 255) for c in c0), width=k + 1); dh.line([tuple(p * k), tuple(e * k)], fill=int(60 + 150 * f + 40 * t), width=k + 1)
            p = np.array([x0 + wx, y0]); dc.line([tuple(p * k), tuple((p + d * l * 0.8) * k)], fill=(58, 44, 28), width=2)
    c = np.asarray(C.resize((w, h), Image.LANCZOS), 'f8') / 255; return c * (0.42 + 0.72 * np.linspace(0, 1, h) ** 0.8)[:, None, None], np.asarray(H.resize((w, h), Image.LANCZOS), 'f8') / 255
def treepage():
    G = Page(512, '#1c3320'); hx = G.hex
    P = [('#07120b', '#1a3d27', '#275236', '#2a2015'), ('#0a1a11', '#214a30', '#33654a', '#33261a'), ('#0b1e14', '#28573b', '#437a5a', '#3a2c1c'), ('#0c2015', '#2d6044', '#52896a', '#3a2c1c'), ('#0d2114', '#34693f', '#5f9460', '#403120'), ('#0e2415', '#3f7746', '#7ba872', '#4a3a24'), ('#0a1d17', '#255848', '#43806a', '#33261a'), ('#0e2414', '#468048', '#8db978', '#4a3a24')]
    for i, p in enumerate(P): c, h = needles(64, 192, *p, seed=i + 5); G.put('n%d' % i, i * 64, 0, c, h * 0.0016, 1100, 0.22)
    c, h = spray(256, 128, ('#1f4a30', '#2a5c3c', '#356a48', '#2c5f35', '#1b4434'), 21); G.put('core', 0, 192, c, h * 0.002, 900, 0.15, False, True)
    yy, xx = np.mgrid[0:64, 0:64] / 63.0
    def bauble(name, x, y, col, gloss=0.85, metal=False, deco=None, dcol='#f6ead0', h=None):
        c = np.zeros((64, 64, 3)) + hx(col); c *= (0.86 + 0.28 * np.clip(1 - yy * 1.1, 0, 1))[..., None]; g = np.full((64, 64), gloss)
        if deco is not None: d = np.clip(deco, 0, 1); c = c * (1 - d[..., None]) + hx(dcol) * d[..., None]; g = g * (1 - d) + 0.25 * d
        c[yy < 0.13] = hx('#d9b45a'); G.put(name, x, y, c, h, 1000, g, metal)
    band = lambda a, b: ((yy > a) & (yy < b)) * 1.0; zig = (np.abs(yy - 0.5 - 0.06 * np.abs(((xx * 8) % 1) * 2 - 1)) < 0.022) * 1.0; dots = ((((xx * 8) % 1 - 0.5) ** 2 + ((yy * 12) % 1 - 0.5) ** 2) < 0.045) * band(0.3, 0.75); sw = (np.abs(np.sin(xx * TAU * 2 + np.sin(yy * 14) * 1.6)) < 0.16) * band(0.22, 0.86); rib = np.abs(np.sin(xx * TAU * 4))
    bauble('b0', 256, 192, '#b3121f', 0.95); bauble('b1', 320, 192, '#7d0c1a', 0.95); bauble('b2', 384, 192, '#d9a441', 0.72, True); bauble('b3', 448, 192, '#eadcc0', 0.6)
    bauble('b4', 256, 256, '#c01a28', 0.85, False, np.maximum(zig, np.maximum(band(0.36, 0.385), band(0.62, 0.645)))); bauble('b5', 320, 256, '#e6d3ae', 0.55, False, sw, '#b88a3c'); bauble('b6', 384, 256, '#c78f36', 0.6, True, dots, '#fff0c8'); bauble('b7', 448, 256, '#a81626', 0.8, False, (rib > 0.93) * 1.0, '#e2bd6a', (1 - rib) * -0.0012)
    # the star's and the bows' gold, the wooden stars, the bulbs, the pot, its foil, the trunk
    G.flat('gold', 0, 320, 64, 64, '#d8a637', 0.62, True, 0.10, 8, 3); G.flat('golddk', 64, 320, 64, 64, '#b98524', 0.5, True, 0.10, 8, 4); r = soft(64, 64, (0.8, 9), 5); G.put('ribbon', 128, 320, (np.zeros((64, 64, 3)) + hx('#d9ae4c')) * (1 + 0.10 * r + 0.10 * np.cos(xx * TAU))[..., None], r * 0.0004, 1000, 0.5)
    r = soft(64, 64, (1.2, 10), 6); G.put('wood', 192, 320, (np.zeros((64, 64, 3)) + hx('#e2cda0')) * (1 + 0.09 * r)[..., None], r * 0.0003, 1000, 0.12); G.flat('bulb', 256, 320, 32, 32, '#ffe9b0', 0.4); G.flat('cream', 288, 320, 32, 32, '#f3ead6', 0.3, False, 0.05)
    r = soft(64, 64, (6, 1.2), 7); G.put('bark', 320, 320, (np.zeros((64, 64, 3)) + hx('#5a3a22')) * (1 + 0.35 * r)[..., None], r * 0.0015, 1000, 0.08)
    yy, xx = np.mgrid[0:128, 0:256]; r = soft(128, 256, 14, 8, True); shade = 0.80 + 0.22 * (1 - yy / 127); G.put('pot', 0, 384, (np.zeros((128, 256, 3)) + hx('#ab1b20')) * (shade * (1 + 0.05 * r))[..., None], r * 0.0008, 1000, 0.62, False, True)
    cr = soft(64, 256, (9, 3), 9, True) + 0.5 * soft(64, 256, (3, 2), 10, True); G.put('foil', 256, 384, (np.zeros((64, 256, 3)) + hx('#d7a83c')) * (1 + 0.22 * cr)[..., None], cr * 0.004, 1000, 0.7, True, True); r = soft(64, 256, 2.5, 11); G.put('earth', 256, 448, (np.zeros((64, 256, 3)) + hx('#2b2017')) * (1 + 0.6 * r)[..., None], r * 0.003, 1000, 0.05)
    return G
def bow(B, G, p, o, r):
    """a gold ribbon bow facing o: two loops, two tails, a knot"""
    o = np.asarray(o, 'f8'); sv = np.array([-o[1], o[0], 0]); up = np.array([0, 0, 1.0]); w = r * 0.30
    for s in (-1, 1):
        L = [(0.05, 0, 0.12), (0.62, 0.42, 0.42), (1.05, 0.52, 0.18), (0.98, 0.16, 0.10), (0.45, 0.02, 0.22), (0.05, 0, 0.05)]; W = [0.4, 1, 1.25, 1.2, 0.9, 0.4]; B.sheet([[p + sv * s * x * r + up * (z * r + k * w * q) + o * z2 * r for k in (-1, 1)] for (x, z, z2), q in zip(L, W)], [G.uv('ribbon', [0, 1], [i / 5, i / 5]) for i in range(6)], False, s > 0)
        T = [(0.04, -0.02, 0.10), (0.34, -0.55, 0.22), (0.62, -1.18, 0.10)]; B.sheet([[p + sv * s * (x * r + k * w * q * 0.8) + up * (z * r + k * w * 0.35) + o * z2 * r for k in (-1, 1)] for (x, z, z2), q in zip(T, [0.4, 0.9, 1.25])], [G.uv('ribbon', [0, 1], [i / 2, i / 2]) for i in range(3)], False, s < 0)
    k = r * 0.16; V = [p + o * r * 0.26, p + sv * k + o * r * 0.12, p + up * k * 1.3 + o * r * 0.12, p - sv * k + o * r * 0.12, p - up * k * 1.3 + o * r * 0.12]; B.add(V, G.uv('ribbon', [0.5, 1, 0.5, 0, 0.5], [0.5, 0.5, 0, 0.5, 1]), [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)])
def star5(B, G, c, o, R, deep, inner, patches, back=False):
    """a star facing o, its middle `deep` out; back: the other side too"""
    o = np.asarray(o, 'f8'); sv = np.array([-o[1], o[0], 0]); up = np.array([0, 0, 1.0]); c = np.asarray(c, 'f8'); Q = [(math.sin(k * math.pi / 5) * (R if k % 2 == 0 else R * inner), math.cos(k * math.pi / 5) * (R if k % 2 == 0 else R * inner)) for k in range(10)]
    for d in ((1, -1) if back else (1,)):
        V = [c + o * d * deep] + [c + sv * x + up * y for x, y in Q]
        for k in range(10): m = patches[k % 2]; t = (0, (k + 1) % 10 + 1, k + 1); B.flatadd(V, [G.uv(m, 0.5, 0.5)] + [G.uv(m, 0.5 + x / R / 2.1, 0.5 - y / R / 2.1) for x, y in Q], [t if d > 0 else t[::-1]])
def firtree(H, zlow, env, tiers, pot, star, seed, avoid=(), nb=30):
    """H: the height of its tip (the star stands on it); zlow: where the lowest branches leave the trunk; env(z): how far out the needles come at a height;
    pot: (how tall, how wide at the top, at the bottom); star: (its middle's height, its size); avoid: places (x, y, z) nothing's hung near"""
    G = treepage(); B = Bits(); g = np.random.default_rng(seed); ph, r1, r0 = pot; up = np.array([0, 0, 1.0]); out = lambda a: np.array([math.cos(a), math.sin(a), 0])
    # the pot, the gold foil round it, the earth, the trunk, a dark cone of needles inside so you never see through
    def ring(rs, zs, patch, n, v):
        for h in (0, 1): a = (h + np.arange(n // 2 + 1) / (n // 2)) * math.pi; e = np.stack([np.sin(a), -np.cos(a), a * 0], 1); B.sheet([e * r + up * z for r, z in zip(rs, zs)], G.uv(patch, np.tile(np.arange(n // 2 + 1) / (n // 2), (len(rs), 1)), np.tile(np.array(v)[:, None], (1, n // 2 + 1))), False, False, [e + up * (0.25 if patch == 'core' else 1 if patch == 'earth' else -0.1) for _ in rs])
    ring([r0 * 0.96, r0, r1], [0.0, 0.012, ph - 0.05], 'pot', 18, [1, 0.95, 0]); ring([r1 + 0.004, r1 + 0.012, r1 + 0.010, r1 - 0.006], [ph - 0.062, ph - 0.045, ph - 0.006, ph], 'foil', 18, [1, 0.7, 0.2, 0]); ring([r1 - 0.006, 0.03], [ph - 0.012, ph - 0.012], 'earth', 10, [0, 1])
    B.tube([(0, 0, ph - 0.02), (0, 0, zlow + 0.25)], [0.036, 0.03], 7, G, 'bark')
    zs = np.linspace(zlow - 0.02, H - 0.10, 7); ring([max(0.012, env(z) * 0.36 - 0.01) for z in zs], zs, 'core', 8, [0.3, 0, 0.3, 0, 0.3, 0, 0.3]); ring([0.03, env(zlow) * 0.55], [zlow + 0.06, zlow - 0.02], 'core', 8, [0, 0.3])
    # the branches: tier on tier, each a drooping stalk with sprigs off both its sides, darker inside, this year's growth pale at the tips
    def sprig(b, d, u, l, w, patch):
        d = d / np.linalg.norm(d); sd = np.cross(d, u); sd /= np.linalg.norm(sd); nn = np.cross(sd, d); m = b + d * l * 0.42; dn = nn * w * -0.38; V = [b, m + sd * w + dn, b + d * l - nn * l * 0.05, m - sd * w + dn]; rad = np.array([b[0], b[1], 0.0]); rad /= max(1e-6, np.linalg.norm(rad)); K = np.array([nn * 0.55 + rad * 0.55 + up * 0.25 + q * sd * 0.55 for q in (0, 1, 0, -1)]); K[2] += d * 0.4
        B.add(V, G.uv(patch, [0.5, 1, 0.5, 0], [1, 0.6, 0, 0.6]), [(0, 1, 2), (0, 2, 3)], K)
    for t in range(tiers):
        f = t / (tiers - 1); za = zlow + 0.03 + (H - 0.12 - zlow) * f ** 0.93; R0 = env(za); el = math.radians(-27 + 52 * f ** 1.4 + (10 if t == 0 else 4 if t == 1 else 0)); n = max(6, round(nb * (R0 / env(zlow)) ** 0.62 * 0.42)); off = t * 0.8 + g.random() * 0.3; R0 = R0 + 0.022 * f
        # (the tier's own fringe of needles, its edge in points: it's what you see between the branches)
        ns = 2 * n; a = off + np.arange(ns + 1) / ns * TAU; e = np.stack([np.cos(a), np.sin(a), a * 0], 1); zg = np.tile([1, 0], n + 1)[:ns + 1]; ro = R0 * (0.70 + 0.20 * zg); te = math.tan(min(el, 0.05)); P3 = [e * (ro * q)[:, None] + up * (za - 0.012 + ro * q * te - h * (0.5 + 0.5 * zg) - 0.008)[:, None] for q, h in ((1.0, 0.075), (0.64, -0.004), (0.30, -0.085))]; uu = (np.arange(ns + 1) / ns * max(1, round(n / 6)) + t * 0.37); uu = uu - np.floor(uu[0])
        for q in range(ns): c0 = uu[q] % 1; B.sheet([[P[q], P[q + 1]] for P in P3], [G.uv('core', [c0, min(1, c0 + uu[1] - uu[0])], [v, v]) for v in (1, 0.5, 0.05)], False, False, [[e[q] + up * 0.5, e[q + 1] + up * 0.5]] * 3)
        for i in range(n):
            a = off + (i + g.normal(0, 0.10)) / n * TAU; R = R0 * (0.94 + g.random() * 0.15); o = out(a); sv = np.array([-o[1], o[0], 0]); e = el + min(0.18, max(-0.10, g.normal(0, 0.09))); sweep = g.normal(0, 0.10); droop = 0.10 * (1 - f)
            ax = lambda u: o * (R * u) + sv * (sweep * R * u * u) + up * (za + R * u * math.tan(e) - droop * R * u * u + 0.05 * R * max(0, u - 0.7)); sp = 0.0262 - 0.0055 * f; m = max(2, int((R * 0.56) / sp)); lt = 0.074 + 0.068 * (R0 / env(zlow))
            for j in range(m):
                u = 0.46 + 0.52 * (j + 0.5) / m; p = ax(u); d = ax(u + 0.05) - ax(u - 0.05); d /= np.linalg.norm(d); tip = u > 0.72
                for sd in (-1, 1):
                    if g.random() < 0.05: continue
                    an = math.radians(56 - 20 * u) * sd + g.normal(0, 0.10); q = d * math.cos(an) + sv * math.sin(an) + up * g.normal(-0.04, 0.17); l = lt * (1.08 - 0.42 * u) * (0.85 + g.random() * 0.3); k = g.choice([0, 1, 1, 6]) if u < 0.55 else g.choice([1, 2, 2, 3, 6]) if not tip else g.choice([3, 4, 4, 5, 2]); sprig(p, q, up + o * 0.35, l, l * 0.095 + 0.0035, 'n%d' % k)
                if j % 2 == i % 2 and u > 0.4: q = d * 0.75 + up * 0.62 + sv * g.normal(0, 0.25); l = lt * 0.72 * (0.8 + g.random() * 0.3); sprig(p, q, up * 0.3 - o, l, l * 0.11 + 0.0035, 'n%d' % g.choice([2, 3, 4] if tip else [1, 2, 6]))
            p = ax(0.93); d = ax(1.0) - ax(0.86); d /= np.linalg.norm(d); l = lt * 0.80; sprig(p, d + up * 0.05, up, l, l * 0.12 + 0.004, 'n%d' % g.choice([4, 5, 5, 7]))
    for i in range(7): o = out(i / 7 * TAU); sprig(np.array([0, 0, H - 0.16 + (i % 3) * 0.03]) + o * 0.006, o * 0.42 + up, -o, 0.115, 0.016, 'n%d' % (4 + i % 2))
    needled = B.count()
    # what's hung on it: glass balls in red, gold and cream, little wooden stars, gold bows, red and gold drops, warm bulbs
    hung = []; zz = lambda u: zlow - 0.01 + (H - 0.20 - zlow) * (1 - (1 - u * 0.985) ** 0.54)
    for kind, num in [('bow', 6), ('ball', 34), ('wood', 7), ('drop', 7)]:
        got = 0
        for _ in range(4000):
            if got >= num: break
            z = zz(g.random()); a = g.random() * TAU; k = 1 - 0.35 * (z - zlow) / (H - zlow); r = {'ball': 0.030 + 0.012 * g.random(), 'bow': 0.05, 'wood': 0.034, 'drop': 0.026}[kind] * k; o = out(a); p = o * (env(z) * 0.98 - 0.004) + up * z
            if any(np.linalg.norm(p - q) < r + w + 0.045 for q, w in hung) or any(np.linalg.norm(p - up * r - np.array(q)) < r + 0.055 for q in avoid): continue
            hung.append((p, r)); got += 1; sv = np.array([-o[1], o[0], 0])
            if kind == 'ball': B.ball(p - up * r, r, G, 'b%d' % [0, 2, 3, 1, 4, 2, 5, 0, 6, 3][got % 10], 9, 6, o - up * 0.05, -0.72, 1.0, g.random() * 6)
            elif kind == 'drop': b = np.arange(7) / 6 * TAU; e = np.cos(b)[:, None] * sv - np.sin(b)[:, None] * o; B.sheet([p + up * h + e * q for h, q in ((-0.095 * k, 0.001), (-0.030, r * 0.9), (-0.012, r * 0.75), (0.004, 0.003))], G.uv('b7' if got % 2 else 'b2', np.tile(b / TAU, (4, 1)), np.tile(np.array([0.95, 0.5, 0.3, 0.1])[:, None], (1, 7))), True, True)
            elif kind == 'wood': star5(B, G, p + o * 0.010 - up * r * 0.9, o, r, 0.006, 0.45, ('wood', 'wood'))
            else: bow(B, G, p + o * 0.012, o, r * 0.95)
    for i in range(70): z = zz((i + 0.5) / 70); o = out(i * 2.39996 * 1.7); p = o * env(z) * (0.90 + 0.12 * g.random()) + up * (z + 0.015); s = 0.0075; sv = np.array([-o[1], o[0], 0]); B.add([p + o * s * 1.4, p + sv * s, p + up * s, p - sv * s, p - up * s], G.uv('bulb', [0.5] * 5, [0.5] * 5), [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)], [o, o + sv, o + up, o - sv, o - up])
    # the star, five deep points, front and back, on its stalk, and the big gold bow under it
    star5(B, G, (0, 0, star[0]), (0, -1, 0), star[1], star[1] * 0.24, 0.42, ('gold', 'golddk'), True); B.tube([(0, 0, H - 0.10), (0, 0, star[0] - star[1] * 0.3)], 0.005, 5, G, 'golddk')
    for a in (-math.pi / 2, math.pi / 2): bow(B, G, np.array([0, 0, star[0] - star[1] - 0.035]) + out(a) * 0.022, out(a), 0.075)
    print('   needles', needled, 'in all', B.count(), 'hung', len(hung), flush=True); return B, G

@thing('tree-sandybay', set='sandybay', tex=512, tris=9000, ref='tree', view=(0, 6), origin=(0, 0, 0))
def tree_sandybay():
    # (levels/sandybay_props.js xmasTree h 2.45, R 0.46: its skin is R x (1 - 0.88 f), f = 0..1 from 0.42 to 2.25 m up)
    OWNED['tree-sandybay'] = firtree(2.36, 0.46, lambda z: 0.46 * (1 - 0.88 * min(1.05, max(-0.05, (z - 0.42) / 1.83))) + 0.01, 18, (0.32, 0.24, 0.195), (2.50, 0.13), 21, (), 22)
@thing('tree-tewkes', set='tewkes', tex=512, tris=9000, ref='tree', view=(0, 6), origin=(0, 0, 0))
def tree_tewkes():
    # (levels/tewkes_props.js christmasTree h 1.85, r 0.4 on a 0.28 pot; Nan's chocolates hang at (0.4 (1 - 0.9 f) + 0.05) x 1.02 out: tewkes_rooms.js 163. Nothing of ours is hung near one)
    choc = []
    for i in range(34): f = 0.08 + ((i * 7) % 34) / 34 * 0.8; y = 0.46 + 1.22 * f; R = (0.4 * (1 - f * 0.9) + 0.05) * 1.02; a = i * 2.39996; choc.append((math.cos(a) * R, -math.sin(a) * R, y))
    OWNED['tree-tewkes'] = firtree(2.09, 0.44, lambda z: (0.4 * (1 - 0.88 * min(1.06, max(-0.05, (z - 0.46) / 1.42))) + 0.05) * 0.95 - 0.008, 16, (0.28, 0.24, 0.19), (2.22, 0.12), 11, choc, 27)


# ================================================================ the advent calendar
AW_, AH_ = 0.249, 0.32; DOORW, DOORH = 0.044, 0.036
ADVENT = [(c, r, [[8, 22, 11, 5], [17, 24, 1, 10], [14, 6, 20, 19], [15, 18, 12, 2], [4, 13, 23, 9], [16, 21, 3, 7]][r][c]) for r in range(6) for c in range(4)]; OPEN = {(0, 0), (3, 0), (0, 1), (3, 2), (0, 3), (3, 3), (0, 4), (3, 4), (0, 5), (1, 5), (2, 5)}
def doorat(c, r): return -AW_ / 2 + AW_ * (0.150 + 0.2333 * c), AH_ * (0.905 - 0.158 * r)      # (its middle)
def adventart():
    W, H = 996, 1280; tree = lambda x, y, w, h, n: f'<path d="M{x} {y} L{x + w} {y + h} H{x - w}Z" fill="#0f7a3a"/>' + ''.join(f'<path d="M{x - w * (i + .25) / n} {y + h * (i + .25) / n + 6} Q{x} {y + h * (i + .75) / n + 10} {x + w * (i + .1) / n} {y + h * (i + .1) / n} L{x + w * (i + .5) / n} {y + h * (i + .5) / n} Q{x} {y + h * (i + 1.15) / n + 8} {x - w * (i + .65) / n} {y + h * (i + .65) / n + 6}Z" fill="#fbf6ea"/>' for i in range(n))
    gift = lambda x, y, w, h, a, c1, c2: f'<g transform="rotate({a} {x} {y})"><rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="2" fill="{c1}"/><rect x="{x - w * .13}" y="{y - h / 2}" width="{w * .26}" height="{h}" fill="{c2}"/><rect x="{x - w / 2}" y="{y - h * .1}" width="{w}" height="{h * .2}" fill="{c2}"/><path d="M{x} {y - h / 2} q-{w * .5} -{w * .55} -{w * .52} -{w * .1} q{w * .1} {w * .3} {w * .52} {w * .1} q{w * .5} -{w * .55} {w * .52} -{w * .1} q-{w * .1} {w * .3} -{w * .52} {w * .1}" fill="{c2}"/></g>'
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff"/>' for x, y, r in ((101, 15, 7.5), (361, 15, 9), (410, 24, 7.5), (82, 68, 9), (141, 54, 7.5), (357, 70, 7), (414, 72, 9), (74, 116, 7), (128, 115, 9), (292, 130, 8), (86, 372, 7), (402, 480, 7), (208, 100, 5), (250, 118, 4)))
    S2 = 'filter="url(#s)"'; st = 'fill="none" stroke-width="1" stroke-dasharray="4 3" stroke-linecap="round"'
    art = f'''<defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000" flood-opacity=".38"/></filter><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a94"/><stop offset="1" stop-color="#3a1d7c"/></linearGradient></defs>
<g transform="scale(2.56 2.58) translate(-55 -2)"><rect x="55" y="2" width="389" height="496" fill="url(#p)"/><path d="M55 170 Q120 95 250 92 Q380 95 444 160 V300 H55Z" fill="#2c1462" {S2}/><path d="M55 205 Q130 125 250 122 Q370 125 444 200 V320 H55Z" fill="#54329f" {S2}/><path d="M55 235 Q140 155 250 150 Q360 155 444 225 V330 H55Z" fill="#34196f" {S2}/><path d="M70 235 L96 128 L122 235Z" fill="#28115a" {S2}/><path d="M112 235 L134 158 L156 235Z" fill="#28115a" {S2}/>{dots}
<path d="M270 262 Q330 178 444 150 V498 H55 V232 Q130 218 190 262Z" fill="#efe5d0" {S2}/><path d="M55 330 Q120 270 200 300 L444 262 V498 H55Z" fill="#f6eedd" {S2}/><path d="M330 214 Q384 180 440 168" stroke="#cdbf9f" {st}/><path d="M60 246 Q120 232 176 262" stroke="#cdbf9f" {st}/>
<g {S2}>{tree(426, 214, 46, 232, 6)}</g><g {S2}>{tree(64, 296, 46, 166, 5)}</g>
<path d="M78 276 Q150 292 250 292 Q350 292 416 270 Q412 380 392 420 Q440 398 424 392 Q438 432 372 444 Q250 494 128 446 Q62 440 74 392 Q62 404 104 420 Q84 372 78 276Z" fill="#fff" {S2}/><path d="M96 300 Q106 400 140 432" stroke="#d9d6cf" {st}/><path d="M402 296 Q396 390 366 430" stroke="#d9d6cf" {st}/>
<g {S2}>{gift(104, 286, 40, 40, -8, '#f0c659', '#0f7a3a')}{gift(150, 318, 40, 54, -20, '#0f7a3a', '#f0c659')}{gift(356, 312, 40, 66, 28, '#f0c659', '#0f7a3a')}</g>
<g {S2}><path d="M150 262 Q136 212 112 204 L104 214 Q128 236 136 272Z" fill="#f2c869"/><path d="M96 210 L120 172 Q126 176 122 184 L102 216Z" fill="#ee7a1c"/><path d="M96 208 l-12 4 l8 4 l-6 8 l12 -4Z" fill="#1a8a3c"/><path d="M160 178 Q150 150 158 136 M155 154 Q142 152 138 140 M156 146 Q166 140 168 130 M178 174 Q182 150 196 140 M184 156 Q174 146 176 134 M188 150 Q200 152 206 144" stroke="#7a3a1c" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="172" cy="262" rx="36" ry="52" fill="#f2c869"/><path d="M138 196 q-14 -8 -18 4 q8 10 22 6Z M200 186 q12 -10 18 0 q-6 12 -20 10Z" fill="#e2ae4c"/><ellipse cx="170" cy="198" rx="33" ry="27" fill="#f2c869"/><ellipse cx="174" cy="212" rx="22" ry="16" fill="#f9dfa0"/><circle cx="160" cy="190" r="4.4" fill="#1c120c"/><circle cx="182" cy="188" r="4.4" fill="#1c120c"/><circle cx="161.5" cy="188.6" r="1.4" fill="#fff"/><circle cx="183.5" cy="186.6" r="1.4" fill="#fff"/><circle cx="174" cy="202" r="10" fill="#d4121f"/><ellipse cx="171" cy="198" rx="3" ry="2" fill="#f27a80"/><path d="M164 217 q10 7 19 0" stroke="#7a3a1c" stroke-width="2" fill="none" stroke-linecap="round"/></g>
<g {S2}><path d="M302 262 Q346 268 372 236 L352 206 Q330 232 296 224Z" fill="#cf1020"/><circle cx="362" cy="226" r="15" fill="#fff"/><path d="M358 214 Q362 190 380 196 Q402 196 396 214 Q388 232 370 232Z M364 206 q-10 -8 -4 -14 q8 -2 12 8Z" fill="#cf1020"/></g><path d="M172 370 Q158 262 210 234 H290 Q340 270 326 370Z" fill="#cf1020" {S2}/><path d="M186 352 Q176 290 208 254 M312 352 Q322 300 300 262" stroke="#ee6a70" {st}/>
<path d="M290 262 l12 -4 l4 26 l12 -26 l12 8 l-18 32 h-10Z" fill="#f6eedd" {S2}/>
<path d="M200 196 Q172 226 190 260 Q196 292 230 292 Q250 304 272 290 Q304 286 306 254 Q320 222 292 196Z" fill="#fff" {S2}/><path d="M206 240 q10 12 20 2 q10 14 22 2 q10 14 22 2 q10 8 18 -4 M212 262 q10 12 20 2 q10 12 22 2 q8 10 18 0 M226 280 q12 8 22 0" stroke="#d3d6dc" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="248" cy="188" rx="38" ry="28" fill="#f7c9ae"/><ellipse cx="224" cy="198" rx="10" ry="7" fill="#ee9288"/><ellipse cx="272" cy="198" rx="10" ry="7" fill="#ee9288"/><circle cx="235" cy="184" r="4.4" fill="#1c120c"/><circle cx="262" cy="184" r="4.4" fill="#1c120c"/><circle cx="236.6" cy="182.4" r="1.5" fill="#fff"/><circle cx="263.6" cy="182.4" r="1.5" fill="#fff"/><path d="M227 175 q8 -7 15 -1 M255 174 q8 -6 15 1" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M240 216 q8 8 17 0 q-8 -4 -17 0Z" fill="#b3202a"/>
<path d="M248 205 Q226 194 206 208 Q190 216 190 200 Q182 218 204 222 Q232 224 248 212 Q264 224 292 222 Q314 218 306 200 Q306 216 290 208 Q270 194 248 205Z" fill="#fff" {S2}/><ellipse cx="248" cy="197" rx="10" ry="8.5" fill="#e8707a"/><ellipse cx="245" cy="194" rx="3" ry="2" fill="#f8b4b8"/>
<g transform="translate(0 -9)"><path d="M206 170 Q212 128 262 134 Q296 138 296 160 L290 172Z" fill="#cf1020" {S2}/><path d="M204 168 Q248 150 292 168 Q300 180 290 182 Q248 166 208 182 Q196 178 204 168Z" fill="#fff" {S2}/><circle cx="203" cy="150" r="10" fill="#fff" {S2}/><path d="M212 146 Q204 144 203 150" stroke="#cf1020" stroke-width="7" fill="none"/></g>
<path d="M196 296 q30 -26 58 2 l-6 22 q-26 14 -48 -4Z" fill="#cf1020" {S2}/><circle cx="222" cy="288" r="11" fill="#fff"/><circle cx="208" cy="292" r="9" fill="#fff"/><circle cx="236" cy="294" r="9" fill="#fff"/>
<rect x="186" y="306" width="128" height="38" rx="4" fill="#45258c" {S2}/><rect x="190" y="310" width="120" height="30" rx="3" stroke="#cda24a" {st}/><text x="250" y="334" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="27" fill="#f3cf77">Cadbury</text>
<g {S2}><path d="M158 380 q-6 -34 22 -36 q26 0 28 20 v16Z M340 380 q6 -34 -22 -36 q-26 0 -28 20 v16Z" fill="#17131a"/></g><path d="M170 344 q22 -8 40 6 M328 344 q-22 -8 -40 6" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M118 378 H372 V418 H118Z" fill="#cf1020" {S2}/><path d="M124 384 H366 M124 412 H366" stroke="#f07a80" {st}/><path d="M192 378 Q188 300 250 296 Q312 300 306 378" stroke="#e8b84c" stroke-width="6" fill="none"/>
<path d="M134 362 q14 0 14 14 V424 q-6 16 -18 10 q10 -10 4 -72Z M356 362 q-14 0 -14 14 V424 q6 16 18 10 q-10 -10 -4 -72Z" fill="#efc058" {S2}/></g>
<g transform="translate(498 0)"><text x="4" y="112" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="92" fill="#f0c566">Cadbury</text><text x="6" y="208" text-anchor="middle" font-family="Lobster" font-size="138" fill="#22104c">White</text><text x="0" y="202" text-anchor="middle" font-family="Lobster" font-size="138" fill="#fdf6e6">White</text></g>
<g transform="translate(832 352) rotate(-17)" {S2}><path d="M-176 -76 H130 L186 0 L150 92 H-176Z" fill="#fff"/><path d="M-168 -68 H126 L170 -2 H-168Z" fill="#4a2a94"/><text x="-30" y="-34" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="46" fill="#f3cf77">Merry</text><text x="-14" y="-4" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="46" fill="#f3cf77">Christmas</text><text x="-14" y="30" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="21" fill="#4a2a94">THIS BELONGS TO:</text><rect x="-140" y="66" width="230" height="3" fill="#b9a7dd"/><circle cx="140" cy="0" r="11" fill="#e8b84c"/></g>
<g font-family="Montserrat" font-weight="700"><rect x="24" y="1224" width="118" height="34" rx="17" fill="#5a9e2e"/><circle cx="126" cy="1241" r="22" fill="#5a9e2e" stroke="#fff" stroke-width="4"/><path d="M118 1250 q0 -20 18 -20 q0 20 -18 20Z" fill="#fff"/><rect x="38" y="1232" width="62" height="5" fill="#fff"/><rect x="38" y="1244" width="50" height="5" fill="#fff"/><rect x="166" y="1222" width="124" height="36" rx="18" fill="#fff" stroke="#45258c" stroke-width="3"/><text x="228" y="1246" text-anchor="middle" font-size="17" fill="#45258c">Be Treatwise</text></g>'''
    k = W / AW_
    for c, r, n in ADVENT:
        x, z = doorat(c, r); X, Y = (x + AW_ / 2) * k, (AH_ - z) * k; w, h = DOORW * k, DOORH * k; light = r < 2 or (r == 2 and c in (0, 3)); col = '#d9ccf4' if r < 2 else '#8c7a5a' if c in (0, 3) else '#ffffff'
        art += f'<rect x="{X - w / 2:.0f}" y="{Y - h / 2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="5" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3" transform="translate(1.5 2)"/><rect x="{X - w / 2:.0f}" y="{Y - h / 2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="5" fill="none" stroke="{col}" stroke-opacity=".75" stroke-width="2.2" stroke-dasharray="9 6"/><text x="{X + w / 2 - 20:.0f}" y="{Y + h / 2 - 14 if n == 6 else Y - h / 2 + 32:.0f}" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="27" fill="#fff" stroke="#2c1462" stroke-width="5" paint-order="stroke">{n}</text>'
    return svg('advent', W, H, art)
@thing('advent', set='both', tex=512, tris=900, ref='advent', view=(-24, 6), cage=0.002, ao=0.7)
def advent():
    art = adventart(); front = mat('front', make=lambda n: (lambda c: dict(col=c, gloss=0.42, bump=n.bump(n.noise(0.0012, 2), 0.00012)))(n.img(art)[0]), texel=1.35); card = mat('card', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#ddd5c4'), (0.7, '#ece6d8')]), gloss=0.08), texel=0.8); purple = mat('purple', '#3a1d7c', 0.35, texel=0.35)
    # the tray behind: white moulded plastic, each hollow empty but for the shape the chocolate left
    shape = {0: '<path d="M0 -34 L10 -11 L34 -9 L15 7 L21 31 L0 18 L-21 31 L-15 7 L-34 -9 L-10 -11Z"/>', 1: '<path d="M0 -36 Q24 -30 22 6 L32 22 H-32 L-22 6 Q-24 -30 0 -36Z M-8 24 a8 8 0 0 0 16 0Z"/>', 2: '<path d="M0 -38 L26 -4 H14 L32 24 H6 V36 H-6 V24 H-32 L-14 -4 H-26Z"/>', 3: '<path d="M-22 -34 H8 V4 Q30 6 30 22 Q28 34 10 34 H-22Z"/>'}
    W, H = 996, 1280; k = W / AW_; b = '<defs><filter id="i" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f8674"/><stop offset=".45" stop-color="#cfc6b4"/><stop offset="1" stop-color="#fffaf0"/></linearGradient></defs><rect width="996" height="1280" fill="#efe9dc"/>'
    for c, r, n in ADVENT: x, z = doorat(c, r); X, Y = (x + AW_ / 2) * k, (AH_ - z) * k; b += f'<rect x="{X - 88:.0f}" y="{Y - 72:.0f}" width="176" height="144" fill="#b9b09d"/><rect x="{X - 74:.0f}" y="{Y - 56:.0f}" width="150" height="128" rx="14" fill="#f4efe4" filter="url(#i)"/><g transform="translate({X + 2:.0f} {Y + 4:.0f}) scale(1.35)" fill="url(#g)" stroke="#fffdf6" stroke-width="2.5">{shape[n % 4]}</g>'
    tray = mat('tray', make=(lambda p: lambda n: dict(col=n.img(p)[0], gloss=0.5))(svg('adventtray', W, H, b)), texel=0.8)
    D = 0.012; F = -D / 2; w2 = DOORW / 2; h2 = DOORH / 2; holes = [[(doorat(c, r)[0] + sx * w2, doorat(c, r)[1] + sz * h2) for sx, sz in ((-1, -1), (-1, 1), (1, 1), (1, -1))] for c, r, _ in ADVENT if (c, r) in OPEN]
    slab('front', [(-AW_ / 2, 0), (AW_ / 2, 0), (AW_ / 2, AH_), (-AW_ / 2, AH_)], 0.0012, front, (0, F + 0.0006, 0), holes=holes)
    x, z = AW_ / 2, AH_; e = 0.0002; same(mesh('box', [(-x + e, F, e), (x - e, F, e), (x - e, F, z - e), (-x + e, F, z - e), (-x + e, -F, e), (x - e, -F, e), (x - e, -F, z - e), (-x + e, -F, z - e)], [(5, 4, 7, 6), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], purple, 30))
    # (only as much of the tray as shows)
    V, Fc, U = [], [], []
    for c, r, n in ADVENT:
        if (c, r) not in OPEN: continue
        X, Z = doorat(c, r); i = len(V); w3, h3 = w2 + 0.0025, h2 + 0.0025; V += [(X - w3, 0.0015, Z - h3), (X + w3, 0.0015, Z - h3), (X + w3, 0.0015, Z + h3), (X - w3, 0.0015, Z + h3)]; Fc.append((i, i + 1, i + 2, i + 3)); U += [((X + sx * w3) / AW_ + 0.5, (Z + sz * h3) / AH_) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        # its door, swung open on its left side: the picture carries on over its outside, plain card inside
        a = math.radians(100 + (n * 37) % 45); d = np.array([math.cos(a), -math.sin(a)]); t = np.array([-d[1], d[0]]) * 0.00045; hx, hy = X - w2, F - 0.0003; P = lambda s, q: [hx + d[0] * s * DOORW + t[0] * q, hy + d[1] * s * DOORW + t[1] * q]
        bend = 0.0035 * ((n * 13) % 5 - 2) / 2; vs = []; fs = []; uv = []; m = []
        for q in (-1, 1):
            for s in (0, 0.5, 1):
                for zz in (-h2, h2): p = P(s, q); bb = bend * math.sin(s * math.pi / 2) ** 2; vs.append((p[0] + t[0] / 0.00045 * bb, p[1] + t[1] / 0.00045 * bb, Z + zz * 0.985))
        A = lambda q, s, zz: q * 6 + s * 2 + zz; us = lambda s: (X - w2 + DOORW * s / 2) / AW_ + 0.5; vz = lambda zz: (Z + (zz * 2 - 1) * h2) / AH_
        for s in (0, 1):
            fs.append((A(0, s, 0), A(0, s + 1, 0), A(0, s + 1, 1), A(0, s, 1))); uv += [(us(s), vz(0)), (us(s + 1), vz(0)), (us(s + 1), vz(1)), (us(s), vz(1))]; m.append(0); fs.append((A(1, s + 1, 0), A(1, s, 0), A(1, s, 1), A(1, s + 1, 1))); uv += [(0, 0)] * 4; m.append(1)
            for zz in (0, 1): f = (A(0, s, zz), A(0, s + 1, zz), A(1, s + 1, zz), A(1, s, zz)); fs.append(f if zz else f[::-1]); uv += [(0, 0)] * 4; m.append(1)
        fs.append((A(0, 2, 0), A(1, 2, 0), A(1, 2, 1), A(0, 2, 1))); uv += [(0, 0)] * 4; m.append(1); o = mesh('door%d' % n, vs, fs, [front, card], 30, uv); o.data.polygons.foreach_set('material_index', m); same(o)
    same(mesh('trays', V, Fc, tray, None, U))


# ================================================================ Sophie's phone: held sideways, and you look right through it
@thing('phone-cam', set='both', tex=256, tris=1100, ref='phone-silver', view=(24, 14), cage=0.0012, ao=0.6)
def phonecam():
    W, H, D = 0.19, 0.108, 0.010; OW, OH = 0.1655, 0.094; Z = H / 2
    def rr(w, h, r, n=6): return [(sx * (w / 2 - r) + r * math.cos(a), Z + sz * (h / 2 - r) + r * math.sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [math.radians(a0 + 90 * i / n) for i in range(n + 1)]]
    steel = mat('steel', make=lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#c9ccd0'), (0.7, '#dfe1e4')]), gloss=0.62), metal=True); backm = mat('back', make=lambda n: dict(col=n.ramp(n.noise(0.05, 2), [(0.3, '#cfd2d6'), (0.7, '#dcdfe2')]), gloss=0.34)); black = mat('bezel', '#08080a', 0.9); dull = mat('inside', '#101013', 0.25); line = mat('line', '#a4a8ad', 0.3)
    slab('body', rr(W, H, 0.0175), D, steel, bevel=0.0021, seg=4, lo=2, holes=[rr(OW + 0.0004, OH + 0.0004, 0.0092)])
    slab('glass', rr(W - 0.0040, H - 0.0040, 0.0158), 0.0009, black, (0, -D / 2 - 0.00005, 0), bevel=0.0003, lo=0, holes=[rr(OW, OH, 0.0090)]); slab('rear', rr(W - 0.0040, H - 0.0040, 0.0158), 0.0008, backm, (0, D / 2 + 0.00005, 0), bevel=0.0003, lo=0, holes=[rr(OW, OH, 0.0090)])
    R = rr(OW, OH, 0.0090); n = len(R); same(mesh('liner', [(x, y, z) for y in (-D / 2 - 0.0002, D / 2 + 0.0002) for x, z in R], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], dull, 60))
    # the cameras, in the corner behind (three, a light and a sensor), on their raised step
    cx = W / 2 - 0.0064; st = [(cx + q * 0.0048 + (0.0) , 0) for q in (-1, 1)]; slab('step', [(cx + 0.00555 * sx * k, z) for sx, z, k in ((1, H - 0.0140, 1), (1, H - 0.0625, 1), (-1, H - 0.0625, 1), (-1, H - 0.0062, 1), (0.15, H - 0.0062, 1), (0.75, H - 0.0090, 1))][::-1], 0.0012, backm, (0, D / 2 + 0.0009, 0), bevel=0.0004, lo=0)
    for i in range(3):
        z = H - 0.0142 - i * 0.0118; r = 0.0050 if i else 0.0047; p = [(0, 0.0030), (r * 0.50, 0.0030), (r * 0.66, 0.0027), (r * 0.80, 0.0031), (r * 0.98, 0.0029), (r, 0.0022), (r, 0)][::-1]; lathe('lens%d' % i, p, [steel, black, mat('eye', '#141c38', 0.95), dull], 48, 16, mats=[0, 0, 0, 3, 1, 2]); place(bpy.data.objects['lens%d' % i], (cx, D / 2 + 0.0014, z), (-90, 0, 0))
    for z, r, c in ((H - 0.0482, 0.0021, mat('flash', '#fff3cf', 0.5)), (H - 0.0560, 0.0019, black)): cyl('dot%.4f' % z, r, r, 0.0006, c, (cx, D / 2 + 0.0013, z), (-90, 0, 0), 24, 10)
    # the buttons along the top edge and the bottom one, the thin lines round its rim, the slot at its end
    for x, w, z in ((0.040, 0.0125, H), (0.017, 0.0165, H), (0.066, 0.0075, H), (0.022, 0.0225, 0.0)): box('btn%s%s' % (x, z), (w, 0.0032, 0.0016), steel, (x, 0, z + (0.0002 if z else -0.0002)), r=0.0007, seg=3, lo=1)
    for sx in (-1, 1):
        for z in (0, H): onto(box('l%s%s' % (sx, z), (0.0012, D * 0.98, 0.0010), line, (sx * 0.064, 0, z)))
        for z in (0.026, H - 0.026): onto(box('m%s%s' % (sx, z), (0.0010, D * 0.98, 0.0012), line, (sx * W / 2, 0, z)))
    onto(box('port', (0.0014, 0.0032, 0.0098), black, (-W / 2, 0, Z), r=0.0006)); [onto(cyl('h%d' % i, 0.0008, 0.0008, 0.001, black, (-W / 2 - 0.0002, 0, Z + s * (0.0105 + (i % 5) * 0.0026)), (0, 90, 0), 12)) for i in range(10) for s in [1 if i < 5 else -1]]


# ================================================================ the light-up reindeer: a frame of white wire wound round and round, tiny warm lights all over it, antlers of white twigs
@thing('reindeer', set='sandybay', tex=128, tris=5000, ref='reindeer', view=(-68, 8))
def reindeer():
    # (made side on, its head to the right, and turned to the front at the end; 1.28 m to the tips of its antlers. The game puts it out at 0.7 to 0.85 of that)
    G = Page(128, '#fbfaf4'); G.flat('wire', 0, 0, 64, 64, '#fbfaf5', 0.55, False, 0.03, 4, 1); G.flat('twig', 64, 0, 64, 64, '#f6f4ec', 0.35, False, 0.05, 4, 2); G.flat('lamp', 0, 64, 64, 64, '#fffaea', 0.6); G.flat('nose', 64, 64, 32, 32, '#d8141c', 0.9); B = Bits(); g = np.random.default_rng(3); V3 = lambda *a: np.array(a, 'f8')
    def wire(a, b, r, out, thin=False):
        """one piece of wire: two strips folded like a roof, its ridge outwards, so there's always a side of it to see (thin: only one, for the winding)"""
        a, b, out = np.asarray(a, 'f8'), np.asarray(b, 'f8'), np.asarray(out, 'f8'); d = b - a; l = np.linalg.norm(d)
        if l < 1e-5: return
        d /= l; out = out - d * (out @ d); n = np.linalg.norm(out); out = out / n if n > 1e-6 else np.cross(d, (0.3, 0.5, 0.8)); s = np.cross(d, out)
        if thin: B.add([a + s * r, a - s * r, b - s * r, b + s * r], G.uv(kind[0], [0.2, 0.8, 0.8, 0.2], [0.2, 0.2, 0.8, 0.8]), [(0, 1, 2, 3)], [out + s * 0.5, out - s * 0.5] * 1 + [out - s * 0.5, out + s * 0.5]); return
        V = [a + s * r - out * r * 0.35, a + out * r * 0.75, a - s * r - out * r * 0.35, b + s * r - out * r * 0.35, b + out * r * 0.75, b - s * r - out * r * 0.35]; K = [s + out * 0.3, out, -s + out * 0.3] * 2; B.add(V, G.uv(kind[0], [0.2, 0.5, 0.8] * 2, [0.2] * 3 + [0.8] * 3), [(0, 3, 4, 1), (1, 4, 5, 2)], K)
    kind = ['wire']; lamps = []
    def limb(C, n, longs, rings, r=0.0026, lamp=0.5, twist=0.0, ends=True):
        """a hollow of wire: C = its rings: (middle x, y, z, half across (y), half the other way, the way it runs); n round; longs: which of them have a wire along them"""
        R = []
        for x, y, z, w, h, a in C: t = np.arange(n) / n * TAU; u = V3(-math.sin(a), 0, math.cos(a)); R.append(V3(x, y, z) + np.cos(t)[:, None] * u * h + np.sin(t)[:, None] * V3(0, 1, 0) * w)
        mid = [q.mean(0) for q in R]
        for i, q in enumerate(R):
            if i in rings:
                for k in range(n): wire(q[k], q[(k + 1) % n], r * 0.8, (q[k] + q[(k + 1) % n]) / 2 - mid[i])
        for k in longs:
            for i in range(len(R) - 1): wire(R[i][k], R[i + 1][k], r, (R[i][k] + R[i + 1][k]) / 2 - (mid[i] + mid[i + 1]) / 2)
        # the winding between: slanting wires, this way and that
        for i in range(len(R) - 1):
            for k in range(n):
                if g.random() < twist: j = (k + (1 if (i + k) % 2 else -1)) % n; wire(R[i][k], R[i + 1][j], r * 0.62, (R[i][k] + R[i + 1][j]) / 2 - (mid[i] + mid[i + 1]) / 2, True)
                if g.random() < twist * 0.8: f0, f1 = g.random(2) * 0.8 + 0.1; j = (k + 1) % n; a, b = R[i][k] * (1 - f0) + R[i + 1][k] * f0, R[i][j] * (1 - f1) + R[i + 1][j] * f1; wire(a, b, r * 0.62, (a + b) / 2 - (mid[i] + mid[i + 1]) / 2, True)
                if g.random() < lamp: f = g.random(); p = R[i][k] * (1 - f) + R[i + 1][k] * f; o = p - (mid[i] * (1 - f) + mid[i + 1] * f); lamps.append((p, o / max(1e-6, np.linalg.norm(o))))
        return R
    q = math.radians
    # the body, chest to rump; the neck; the head; the tail
    body = [(0.272, 0, 0.660, 0.034, 0.048, q(24)), (0.240, 0, 0.632, 0.072, 0.108, q(16)), (0.200, 0, 0.612, 0.096, 0.138, q(8)), (0.145, 0, 0.590, 0.112, 0.142, q(3)), (0.075, 0, 0.580, 0.118, 0.128, 0), (0.0, 0, 0.578, 0.118, 0.117, 0), (-0.075, 0, 0.580, 0.114, 0.112, 0), (-0.150, 0, 0.584, 0.112, 0.116, q(-2)), (-0.220, 0, 0.585, 0.106, 0.118, q(-6)), (-0.280, 0, 0.580, 0.082, 0.100, q(-12)), (-0.318, 0, 0.576, 0.042, 0.058, q(-16))]
    limb(body, 12, range(0, 12, 2), range(11), 0.0027, 0.38, 0.54)
    limb([(0.196, 0, 0.690, 0.078, 0.104, q(48)), (0.226, 0, 0.762, 0.062, 0.082, q(66)), (0.250, 0, 0.835, 0.050, 0.066, q(76)), (0.266, 0, 0.905, 0.044, 0.056, q(78)), (0.282, 0, 0.965, 0.042, 0.052, q(70))], 10, range(0, 10, 2), range(1, 5), 0.0025, 0.40, 0.6)
    limb([(0.262, 0, 1.000, 0.034, 0.036, q(-24)), (0.296, 0, 0.992, 0.047, 0.052, q(-24)), (0.340, 0, 0.972, 0.043, 0.046, q(-26)), (0.385, 0, 0.948, 0.030, 0.034, q(-28)), (0.420, 0, 0.928, 0.024, 0.027, q(-28)), (0.440, 0, 0.917, 0.012, 0.014, q(-28))], 10, range(0, 10, 2), range(6), 0.0023, 0.26, 0.46)
    limb([(-0.312, 0, 0.625, 0.022, 0.024, q(-28)), (-0.352, 0, 0.600, 0.028, 0.026, q(-38)), (-0.385, 0, 0.566, 0.022, 0.020, q(-50)), (-0.402, 0, 0.540, 0.008, 0.008, q(-55))], 6, range(0, 6, 2), range(4), 0.0024, 0.4, 0.5)
    for s in (-1, 1):      # its ears
        P = [V3(0.252, s * 0.040, 1.018), V3(0.226, s * 0.066, 1.040), V3(0.196, s * 0.088, 1.046), V3(0.222, s * 0.076, 1.016)]
        for a, b in zip(P, P[1:] + P[:1]): wire(a, b, 0.0026, (0, s, 0.4))
        wire(P[0], P[2], 0.0018, (0, s, 0.4)); wire(P[1], P[3], 0.0018, (0, s, 0.4)); lamps.append((P[1], V3(0, s, 0.3)))
    # the legs: a front one lifted, bent under, the others striding. (x, z, half thick) down each
    def leg(y, P, ny=8):
        C = []
        for i, (x, z, h) in enumerate(P): a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; C.append((x, y * (1 + 0.0 * i), z, h * 0.86, h, math.atan2(b[1] - a[1], b[0] - a[0])))
        limb(C, ny, range(0, ny, 2), range(1, len(C)), 0.0024, 0.17, 0.34)
    leg(-0.062, [(0.168, 0.520, 0.066), (0.178, 0.450, 0.050), (0.192, 0.380, 0.034), (0.200, 0.300, 0.026), (0.212, 0.200, 0.022), (0.226, 0.100, 0.020), (0.236, 0.040, 0.021), (0.244, 0.004, 0.028)])
    leg(0.062, [(0.182, 0.520, 0.060), (0.240, 0.462, 0.040), (0.296, 0.422, 0.029), (0.326, 0.392, 0.026), (0.300, 0.350, 0.023), (0.240, 0.305, 0.020), (0.196, 0.272, 0.022), (0.176, 0.258, 0.026)])
    leg(-0.066, [(-0.222, 0.530, 0.082), (-0.196, 0.450, 0.064), (-0.184, 0.378, 0.044), (-0.176, 0.320, 0.028), (-0.140, 0.245, 0.024), (-0.094, 0.160, 0.021), (-0.050, 0.075, 0.020), (-0.022, 0.030, 0.022), (-0.004, 0.004, 0.027)])
    leg(0.066, [(-0.236, 0.530, 0.080), (-0.250, 0.450, 0.060), (-0.278, 0.385, 0.042), (-0.318, 0.335, 0.031), (-0.338, 0.290, 0.026), (-0.340, 0.200, 0.022), (-0.346, 0.110, 0.020), (-0.352, 0.045, 0.021), (-0.358, 0.004, 0.027)])
    # the antlers: a bent stem each side, twigs off it all the way, a light at every joint
    kind[0] = 'twig'
    for s in (-1, 1):
        stem = [V3(0.262, s * 0.026, 1.030), V3(0.248, s * 0.055, 1.085), V3(0.215, s * 0.088, 1.115), V3(0.165, s * 0.112, 1.112), V3(0.110, s * 0.130, 1.092), V3(0.062, s * 0.140, 1.066), V3(0.020, s * 0.146, 1.030)]
        for a, b in zip(stem, stem[1:]): wire(a, b, 0.0052, (0, s, 0.2))
        T = [(1, 0.085, 0.130, 3), (1, 0.030, 0.165, 3), (2, 0.060, 0.170, 3), (2, -0.010, 0.170, 3), (3, 0.020, 0.170, 3), (3, -0.045, 0.150, 3), (4, -0.030, 0.150, 3), (4, -0.075, 0.120, 3), (5, -0.095, 0.075, 3), (5, -0.120, 0.030, 2), (6, -0.085, -0.040, 2), (6, -0.045, -0.090, 2)]
        for i, dx, dz, m in T:
            p = stem[i]; e = p + V3(dx, s * (0.012 + 0.03 * g.random()), dz * 0.96); pr = p
            for k in range(1, m + 1):
                f = k / m; c = p + (e - p) * f + (V3(g.normal(0, 0.007), g.normal(0, 0.009), g.normal(0, 0.006)) if k < m else 0); c[2] = min(c[2], 1.274); wire(pr, c, 0.0036 - 0.0011 * f, (0.2, s, 0.3))
                if k != 1: lamps.append((c, V3(0, s, 0.3)))
                if k == m - 1: c2 = c + (e - p) / m * 0.75 + V3(0.022 if dx > -0.02 else -0.004, s * 0.012, -0.012 if dz < 0.1 else 0.0); c2[2] = min(c2[2], 1.268); wire(c, c2, 0.0024, (0.2, s, 0.3)); lamps.append((c2, V3(0, s, 0.3)))
                pr = c
    # the lights: little pointed beads stood out from the wire
    for p, o in lamps:
        o = o / max(1e-9, np.linalg.norm(o)); a = np.cross(o, (0.31, 0.2, 0.93)); a /= np.linalg.norm(a); b = np.cross(o, a); r = 0.0066; B.add([p + o * r * 1.5, p + a * r, p + b * r, p - a * r, p - b * r], G.uv('lamp', [0.5] * 5, [0.5] * 5), [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)], [o, a + o * 0.4, b + o * 0.4, o * 0.4 - a, o * 0.4 - b])
    B.ball((0.447, 0, 0.915), 0.014, G, 'nose', 8, 5)
    for Q in B.V + B.K: Q[:] = np.stack([Q[:, 1], -Q[:, 0], Q[:, 2]], 1)      # (turned to look out at you: the game turns it side on again)
    print('   ', B.count(), 'tris,', len(lamps), 'lights', flush=True); OWNED['reindeer'] = (B, G)


# ================================================================ the wicker chair, its teal seat cushion on it
def weave(w, h, stakes, strands, seed, wmm=6.0):
    """rattan woven over and under its stakes: (picture, heights in metres), w x h dots; it joins up left to right"""
    g = np.random.default_rng(seed); y, x = np.mgrid[0:h, 0:w] + 0.5; X = x / w * stakes; Y = y / h * strands; j = np.floor(Y).astype(int); fy = Y - j; tone = g.random(strands + 1); wob = soft(h, w, (1.2, 14), seed + 1, True); fy = np.clip(fy + wob * 0.10, 0, 1)
    z = np.cos(math.pi * (X - 0.5) + math.pi * j); prof = np.sqrt(np.clip(1 - (2 * fy - 1) ** 2, 0, 1)); hs = z * 1.0 + prof * 1.5; hs = np.where(prof < 0.35, -1.2, hs); fx = X - np.floor(X); sx = np.clip(1 - ((fx - 0.5) / 0.17) ** 2, 0, 1); ht = np.where(sx > 0, 0.15 + 0.9 * np.sqrt(sx), -1.4); on = hs >= ht; hh = np.maximum(hs, ht)
    pale, mid, dark = (Page.hex(c) for c in ('#ecca8c', '#d9ae67', '#b98946')); t = tone[np.clip(j, 0, strands)][..., None]; c = np.where(t < 0.5, dark * (1 - t * 2) + mid * t * 2, mid * (2 - t * 2) + pale * (t * 2 - 1)) * 0.5 + mid * 0.5; fib = soft(h, w, (0.6, 10), seed + 2, True)[..., None]; c = c * (1 + 0.16 * fib); c = np.where(on[..., None], c, mid * 0.92 * (1 + 0.14 * soft(h, w, (10, 0.8), seed + 3)[..., None]))
    lit = np.clip((hh + 1.3) / 3.4, 0, 1); c = c * (0.30 + 0.78 * lit ** 0.8)[..., None]; gap = np.clip((-0.6 - hh) / 0.5, 0, 1)[..., None]; return c * (1 - gap) + Page.hex('#2c1a0b') * gap, hh * 0.0011
@thing('wicker-chair', set='tewkes', tex=512, tris=4600, ref='wicker-chair', view=(-32, 16))
def wickerchair():
    G = Page(512, '#c99a55'); hx = G.hex; B = Bits(); PX = 128 / 0.085
    fade = lambda c, lo: c * (lo + (1 - lo) * smooth01(np.linspace(1, 0, c.shape[0]), 0.10, 0.62))[:, None, None]
    for i, nm in enumerate(('wa', 'wb')): c, h = weave(128, 448, 4, 74, 31 + i * 7); G.put(nm, i * 128, 0, fade(c, 0.62), h, 1250, 0.28, False, True)
    c, h = weave(256, 96, 8, 16, 51); G.put('band', 256, 0, c, h, 1250, 0.28, False, True)
    # the plait: canes laid over in chevrons; the cane of the legs, with its joints; the binding; the cushion's cloth and its piping
    y, x = np.mgrid[0:96, 0:96] / 96.0; ph = y * 2 + np.abs((x * 2) % 1 - 0.5) * 1.9; f = ph % 1; lobe = np.sqrt(np.clip(np.sin(math.pi * f), 0, 1)); sub = np.abs(np.sin(math.pi * f * 3)); c = (hx('#d9ae67') * (0.36 + 0.42 * lobe + 0.30 * sub * lobe)[..., None]) * (1 + 0.12 * soft(96, 96, 1.2, 61)[..., None]); G.put('plait', 256, 96, c, lobe * 0.0030 + sub * lobe * 0.0010, 2600, 0.32)
    y, x = np.mgrid[0:256, 0:64] / (255.0, 63.0) if False else (np.mgrid[0:256, 0:64][0] / 255.0, np.mgrid[0:256, 0:64][1] / 63.0); n = np.exp(-((((y * 3 + 0.15) % 1) - 0.5) / 0.018) ** 2); c = (np.zeros((256, 64, 3)) + hx('#dcb26c')) * (0.92 + 0.16 * soft(256, 64, (22, 1.0), 62) + 0.10 * soft(256, 64, 9, 63) - 0.38 * n)[..., None]; G.put('cane', 352, 96, c, n * 0.0014 + soft(256, 64, (20, 1), 64) * 0.0002, 900, 0.5)
    y = np.mgrid[0:64, 0:64][0] / 63.0; q = np.abs(np.sin(y * math.pi * 7)); G.put('bind', 416, 96, (np.zeros((64, 64, 3)) + hx('#cf9f58')) * (0.42 + 0.68 * q ** 0.6)[..., None], q ** 0.6 * 0.0016, 1800, 0.35)
    y, x = np.mgrid[0:160, 0:160]; th = np.sin(x * math.pi / 2.0 + (y // 2) * math.pi / 2); lum = 1 + 0.10 * soft(160, 160, 9, 65) + 0.07 * soft(160, 160, (0.6, 3), 66) + 0.05 * th; ed = np.minimum(np.minimum(x, 159 - x), np.minimum(y, 159 - y)) / 159.0; G.put('teal', 256, 352, (np.zeros((160, 160, 3)) + hx('#1f7384')) * (lum * (0.80 + 0.22 * smooth01(ed, 0.0, 0.10)))[..., None], th * 0.0002 + soft(160, 160, 11, 67) * 0.003, 300, 0.07); G.flat('tealpipe', 416, 160, 32, 32, '#18606f', 0.1, False, 0.1, 2, 68); G.flat('under', 416, 192, 32, 32, '#6d4c26', 0.1)
    # the tub: one woven wall from the front of one arm, round the back, to the front of the other; it leans out as it goes up. (s: along it, t: up it)
    z0, seat = 0.340, 0.440; up = np.array([0, 0, 1.0])
    def plan(s, a, yf, yb):      # (a U: straight sides, a round back; s 0..1)
        s = np.asarray(s, 'f8'); st = 0.25; ym = 0.055; th = (np.clip((s - st) / (1 - 2 * st), 0, 1)) * math.pi; k = 0.90; cx, sy = np.cos(th), np.sin(th); x = -a * np.sign(cx) * np.abs(cx) ** k; y = ym + (yb - ym) * np.abs(sy) ** k; lo, hi = s < st, s > 1 - st; y = np.where(lo, yf + (ym - yf) * s / st, np.where(hi, yf + (ym - yf) * (1 - s) / st, y)); x = np.where(lo, -a, np.where(hi, a, x)); return x, y
    top = lambda s: 0.655 + 0.283 * smooth01(np.sin(np.clip(np.asarray(s, 'f8'), 0, 1) * math.pi), 0.10, 1.0)
    def wall(s, t):
        s, t = np.broadcast_arrays(np.asarray(s, 'f8'), np.asarray(t, 'f8')); x0, y0 = plan(s, 0.272, -0.262, 0.236); x1, y1 = plan(s, 0.322, -0.272, 0.318); f = t ** 1.15; bulge = np.sin(t * math.pi) * 0.010; r = np.hypot(x1, y1); return np.stack([x0 + (x1 - x0) * f + x1 / r * bulge, y0 + (y1 - y0) * f + y1 / r * bulge * (np.abs(s - 0.5) < 0.42), z0 + (top(s) - z0) * t], -1)
    def nrm(s, t): e = 0.004; a = wall(np.clip(s + e, 0, 1), t) - wall(np.clip(s - e, 0, 1), t); b = wall(s, np.clip(t + e, 0, 1)) - wall(s, np.clip(t - e, 0, 1)); return np.cross(a, b)
    from mathutils.geometry import delaunay_2d_cdt
    NT = 20; ts = [0, 0.24, 0.5, 0.76, 1.0]; P = []; E = []; at = {}
    for i in range(NT + 1):
        for j, t in enumerate(ts): at[i, j] = len(P); P.append(Vector((i / NT * 4, t)))
    E += [(at[i, j], at[i, j + 1]) for i in range(NT + 1) for j in range(4)] + [(at[i, j], at[i + 1, j]) for i in range(NT) for j in range(5)]; holes = []
    for sc in (0.315, 0.685):      # (an arch each side of the back, open right through)
        w, b0, b1 = 0.050, 0.235, 0.66; o = [(sc - w * 0.92, b0)] + [(sc - w * math.cos(a) , b0 + (b1 - b0) * (0.52 + 0.48 * math.sin(a))) for a in np.linspace(0, math.pi, 9)] + [(sc + w * 0.92, b0)]; holes.append(o); k = len(P); P += [Vector((s * 4, t)) for s, t in o]; E += [(k + i, k + (i + 1) % len(o)) for i in range(len(o))]
    V2, _, F2, *_ = delaunay_2d_cdt(P, E, [], 0, 1e-5); V2 = np.array([(v.x / 4, v.y) for v in V2])
    def inside(p, o):
        c = False
        for (x0, y0), (x1, y1) in zip(o, o[1:] + o[:1]):
            if (y0 > p[1]) != (y1 > p[1]) and p[0] < (x1 - x0) * (p[1] - y0) / (y1 - y0) + x0: c = not c
        return c
    W3, K3 = wall(V2[:, 0], V2[:, 1]), nrm(V2[:, 0], V2[:, 1])
    for f in F2:
        c = V2[list(f)].mean(0)
        if any(inside(c, o) for o in holes): continue
        k = min(NT - 1, int(c[0] * NT)); f = list(f); u = V2[f, 0] * NT - k; q = np.cross(W3[f[1]] - W3[f[0]], W3[f[2]] - W3[f[0]]) @ K3[f[0]]; f2 = (0, 1, 2) if q > 0 else (0, 2, 1); B.add(W3[f], G.uv(('wa', 'wb')[k % 2], u, 1 - V2[f, 1], 0.5), [f2], K3[f])
    for o in holes: o2 = o + o[:1]; q = wall([p[0] for p in o2], [p[1] for p in o2]); B.tube(np.array(q), 0.0065, 4, G, 'bind', 6, (0, 0, 1) if False else (0.3, 0.2, 1))      # (bound round its edge)
    # the front under the seat, the seat, a cane along the bottom edge
    ap = lambda u, v: np.stack([-0.272 + 0.544 * u, -0.262 - 0.022 * np.sin(u * math.pi), z0 + (seat - z0) * v + 0 * u], -1)
    for i in range(6): u = np.linspace(i / 6, (i + 1) / 6, 2); B.sheet([ap(u, 0.0), ap(u, 1.0)], [G.uv('band', [(i % 2) * 0.5, (i % 2) * 0.5 + 0.5], [1, 1], 0.5), G.uv('band', [(i % 2) * 0.5, (i % 2) * 0.5 + 0.5], [0, 0], 0.5)], False, False, [[(x * 0.5 - 0.25, -1, 0) for x in u]] * 2)
    s = np.linspace(0, 1, 15); r = wall(s, (seat - z0) / (top(s) - z0)); fr = ap(np.linspace(1, 0, 5), 1.0); ring = np.concatenate([r, fr[1:-1]]); mid = np.array([0, 0, seat - 0.004]); B.add(np.concatenate([[mid], ring]), G.uv('band', np.concatenate([[0.5], 0.5 + ring[:, 0] * 1.4]), np.concatenate([[0.5], 0.5 - ring[:, 1] * 1.5])), [(0, i + 1, (i + 1) % len(ring) + 1) for i in range(len(ring))][::1], [up] * (len(ring) + 1))
    low = np.concatenate([wall(s, 0.0), ap(np.linspace(1, 0, 6), 0.0)[1:]]); B.tube(low, 0.0085, 5, G, 'cane', 2)
    # the plait: up one front edge, all round the top, down the other
    e = 0.022; path = [wall(0, t) for t in np.linspace(0.10, 0.93, 60)] + [wall(s, 1.0) for s in np.linspace(0.012, 0.988, 240)] + [wall(1, t) for t in np.linspace(0.93, 0.10, 60)]; path = np.array(path); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]); n = 2 * round(L[-1] / 0.040); d = np.linspace(0, L[-1], n * 1 + 1); path = np.stack([np.interp(d, L, path[:, k]) for k in range(3)], 1)
    for _ in range(2): path[1:-1] = path[1:-1] * 0.5 + (path[:-2] + path[2:]) * 0.25      # (its corners rounded)
    B.tube(path, np.where(np.arange(len(path)) % 2, 0.0182, 0.0152), 7, G, 'plait', n / 2, (0.2, -0.3, 1), 1.0, (0, 1), True)
    # the legs: front ones straight, back ones kicked out; rails between; bound where they join
    A = {(-1, -1): ((-0.262, -0.246, 0.432), (-0.268, -0.256, 0)), (1, -1): ((0.262, -0.246, 0.432), (0.268, -0.256, 0)), (-1, 1): ((-0.196, 0.180, 0.40), (-0.250, 0.292, 0)), (1, 1): ((0.196, 0.180, 0.40), (0.250, 0.292, 0))}; on = lambda k, z: np.array(A[k][1], 'f8') + (np.array(A[k][0], 'f8') - np.array(A[k][1])) * z / A[k][0][2]
    for k, (a, b) in A.items(): a, b = np.array(a), np.array(b); B.tube([b + (a - b) * t for t in (0, 0.02, 0.5, 1.0)], [0.0150, 0.0172, 0.0165, 0.0160], 9, G, 'cane', 1, (0, 1, 0), 1.0, (0, 1), True); [B.tube([on(k, z - 0.016), on(k, z + 0.016)], 0.0195, 8, G, 'bind', 1, (0, 1, 0)) for z in (0.318, 0.215)]
    for a, b, z in (((-1, -1), (-1, 1), 0.205), ((1, -1), (1, 1), 0.205), ((-1, 1), (1, 1), 0.225), ((-1, -1), (1, -1), 0.225)): B.tube([on(a, z), on(b, z)], 0.0095, 6, G, 'cane', 1)
    for x in (-1, 1): B.tube([on((x, 1), 0.23), np.array([x * 0.235, 0.10, 0.345])], 0.008, 5, G, 'cane', 1); B.tube([on((x, -1), 0.225), np.array([x * 0.16, -0.262, z0 + 0.004])], 0.0075, 5, G, 'cane', 1)
    # the cushion: a fat square with a round back, piped top and bottom
    n = (9, 9, 3); T = [np.linspace(-1, 1, k + 1) for k in n]; half = np.array([0.246, 0.232, 0.041])
    def cush(q): q = np.asarray(q, 'f8'); l = (np.abs(q) ** np.array([7, 7, 3.2])).sum(-1) ** (1 / 6.0); p = q / np.maximum(l, 1e-9)[..., None] * half; f = np.clip(p[..., 1] / half[1], 0, 1); p[..., 0] *= 1 - 0.20 * f ** 2.2; p[..., 2] += np.where(q[..., 2] > 0, 0.012 * (1 - (p[..., 0] / 0.25) ** 2) * (1 - (p[..., 1] / 0.24) ** 2), 0); return p + (0, -0.018, seat + 0.036)
    def face(ax, sg):
        o = [k for k in range(3) if k != ax]; a, b = np.meshgrid(T[o[0]], T[o[1]]); q = np.zeros(a.shape + (3,)); q[..., o[0]] = a; q[..., o[1]] = b; q[..., ax] = sg; p = cush(q); e = 1e-3; da = q.copy(); da[..., o[0]] += e; db = q.copy(); db[..., o[1]] += e; nn = np.cross(cush(da) - p, cush(db) - p); nn *= np.sign((nn * (p - (0, -0.018, seat + 0.036))).sum(-1, keepdims=True)); nn = nn / np.maximum(np.linalg.norm(nn, axis=-1, keepdims=True), 1e-9) + (p - (0, -0.018, seat + 0.036)) * (1.2, 1.2, 0)
        u = G.uv('teal', p[..., 0] / 0.52 + 0.5, 0.5 - (p[..., 1] + 0.018) / 0.49) if ax == 2 else G.uv('teal', (p[..., o[0]] + (0.018 if ax == 0 else 0)) / 0.52 + 0.5, 0.93 - (b + 1) * 0.11); flip = (sg > 0) == (ax == 1); B.sheet(p, u, False, flip, nn)
    face(2, 1); face(1, -1); face(1, 1); face(0, -1); face(0, 1)
    a = np.linspace(0, TAU, 33); sq = lambda c: np.sign(c) * np.abs(c) ** 0.32
    for z in (0.72, -0.72): B.tube(cush(np.stack([sq(np.cos(a)), sq(np.sin(a)), 0 * a + z], -1)) + (0, 0, 0.002), 0.0042, 4, G, 'tealpipe')
    print('   ', B.count(), 'tris', flush=True); OWNED['wicker-chair'] = (B, G)


# ================================================================ the red petrol mower, folded up small to go under the shed's shelf
@thing('mower', set='sandybay', tex=512, tris=3600, ref='mower', view=(-32, 24), cage=0.0035, ao=0.68)
def mower():
    red = mat('red', make=lambda n: dict(col=n.ramp(n.noise(0.09, 2), [(0.3, '#c80a10'), (0.7, '#d81319')]), gloss=0.85)); dirt = mat('dirt', '#4a1512', 0.12); gblack = mat('shine', make=lambda n: dict(col=n.ramp(n.noise(0.03, 3), [(0.3, '#141416'), (0.7, '#1e1e21')]), gloss=0.75)); black = mat('black', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#1a1a1c'), (0.7, '#262628')]), gloss=0.35)); hole = mat('hole', '#050506', 0.05)
    alu = mat('alu', make=lambda n: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#77797c'), (0.7, '#a2a4a6')]), gloss=0.5, bump=n.bump(n.noise(0.002, 2), 0.0002)), metal=True); silver = mat('silver', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#b9bbbd'), (0.7, '#dcdddf')]), gloss=0.7), metal=True); hubm = mat('hub', make=lambda n: dict(col=n.ramp(n.noise(0.015, 3), [(0.3, '#b3b4b0'), (0.7, '#cbccc8')]), gloss=0.4), texel=1.3); rub = mat('rubber', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#1d1d1d'), (0.6, '#2b2a29'), (0.8, '#3d3b37')]), gloss=0.12)); cloth = mat('bag', make=lambda n: dict(col=n.ramp(n.noise(0.03, 3), [(0.3, '#191a1c'), (0.7, '#25272a')]), gloss=0.1, bump=n.bump(n.noise(0.0012, 2), 0.00025)), texel=0.8)
    paint = mat('tube', '#131315', 0.7)
    # the deck: a round red dish, a step up in the middle for the engine, a flat nose between the front wheels, square at the back
    def drum(P, c, r, h, e): q = np.stack([np.hypot(P[:, 0] - c[0], (P[:, 1] - c[1])) - (r - e), np.abs(P[:, 2] - c[2]) - (h - e)], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - e
    def deck(P):
        d = S.join(0.016, drum(P, (0, -0.012, 0.070), 0.134, 0.036, 0.022), S.box(P, (0, -0.135, 0.066), (0.126, 0.040, 0.026), 0.014), S.box(P, (0, 0.095, 0.070), (0.122, 0.055, 0.033), 0.014)); d = S.join(0.010, d, drum(P, (0, -0.012, 0.100), 0.092, 0.018, 0.012)); r = np.hypot(P[:, 0], P[:, 1] + 0.012); d = d + 0.0035 * np.exp(-((r - 0.106) / 0.007) ** 2) * (P[:, 2] > 0.085)
        # (pinched in behind the front wheels, a rolled edge along the bottom, cut off flat underneath)
        return np.maximum(d - 0.0028 * np.exp(-((P[:, 2] - 0.043) / 0.005) ** 2), 0.040 - P[:, 2])
    sdf('deck', deck, (-0.150, -0.190, 0.036), (0.150, 0.165, 0.128), red, 170, tris=900)
    # the wheels: tyres with their blocks, grey hubs with five spokes
    k = 0
    for sx in (-1, 1):
        for y, r, w in ((-0.142, 0.0510, 0.0145), (0.118, 0.0570, 0.0150)):
            c = (sx * 0.1590, y, r); k += 1; NB = 26
            def tyre(U, V, sx=sx, y=y, r=r, w=w, fine=True):
                a = U * TAU; s = (V - 0.5) * 2; pr = np.interp(np.abs(s), [0, 0.42, 0.62, 0.80, 1.0], [r, r - 0.0004, r - 0.0035, r - 0.0090, r - 0.0145]); px = np.interp(np.abs(s), [0, 0.42, 0.62, 0.80, 1.0], [0, w * 0.78, w, w * 0.94, w * 0.70]) * np.sign(s)
                if fine: q = (U * NB + 0.22 * np.abs(s) * 2 + 0.5 * (s > 0)) % 1; cut = smooth01(np.abs(q - 0.5), 0.32, 0.40) * (np.abs(s) < 0.66); mid = np.exp(-(s / 0.045) ** 2); pr = pr - 0.0032 * np.maximum(cut, mid * 0.8) * (np.abs(s) < 0.7)
                else: pr = pr / math.cos(math.pi / 18) ** 0.6 - 0.0006 * (np.abs(s) < 0.7)
                return sx * 0.1590 + px, y + np.sin(a) * pr, r + np.cos(a) * pr
            grid('tyre%d' % k, tyre, 312, 48, rub, wrap=True); LOW['tyre%d' % k] = grid('tyre%d_lo' % k, lambda U, V, t=tyre: t(U, V, fine=False), 17, 5, rub, wrap=True)
            R = r - 0.0125; circ = [(R * math.cos(i / 40 * TAU), R * math.sin(i / 40 * TAU)) for i in range(40)]; gaps = []
            for j in range(5):
                a0 = j / 5 * TAU + 0.3; pt = lambda rr, da: (rr * math.cos(a0 + da), rr * math.sin(a0 + da)); gaps.append([pt(R * 0.40, 0.18), pt(R * 0.40, 0.95), pt(R * 0.62, 1.06), pt(R * 0.80, 1.05), pt(R * 0.84, 0.9), pt(R * 0.85, 0.6), pt(R * 0.84, 0.3), pt(R * 0.80, 0.16), pt(R * 0.62, 0.14)])
            face = sx * (w * 0.62); at = (sx * 0.1590 + face, y, r); h = slab('hub%d' % k, circ, 0.0050, hubm, (0, 0, 0), bevel=0.0010, holes=gaps, lo=0); place(h, at, (0, 0, 90 * sx)); base._drop(h); LOW[h.name] = place(cyl('hub%d_lo' % k, R + 0.001, R + 0.001, 0.0012, hubm, (0, 0, 0), lo=8, seg=16), at, (0, 90 * sx, 0)); q = LOW[h.name]; base._drop(q); LOW.pop(q.name, None)
            onto(place(cyl('well%d' % k, R, R, 0.001, mat('well', '#3b3c3a', 0.1), seg=32), (sx * 0.1590 + face - sx * 0.0030, y, r), (0, 90 * sx, 0)), place(lathe('cap%d' % k, [(0, 0), (0.0095, 0), (0.0095, 0.0025), (0.0080, 0.0042), (0, 0.0046)], hubm, 32), (sx * 0.1590 + face + sx * 0.0012, y, r), (0, 90 * sx, 0)), place(cyl('nut%d' % k, 0.0042, 0.0042, 0.0020, black, seg=6), (sx * 0.1590 + face + sx * 0.0052, y, r), (0, 90 * sx, 0)))
            # its bracket on the deck, and the little lever that sets how high it cuts
            box('arm%d' % k, (0.012, 0.030, 0.036), black, (sx * 0.1360, y + (0.004 if y < 0 else -0.004), r + 0.010), (0, 0, 0), r=0.003, lo=0); box('lev%d' % k, (0.0045, 0.009, 0.034), gblack, (sx * 0.1395, y + (0.022 if y < 0 else -0.026), r + 0.036), (14 if y < 0 else -14, 0, 0), r=0.0016, lo=0)
    # the engine: a finned block, a shiny black cowl, the round grille you pull the cord through
    EY = -0.018; o = box('block', (0.0915, 0.0915, 0.050), mat('soot', '#2e2e30', 0.2, metal=False), (-0.004, EY - 0.012, 0.139)); base._drop(o); q = box('block_lo', (0.0985, 0.0985, 0.050), alu, (-0.004, EY - 0.012, 0.139)); base._drop(q); LOW.pop(q.name, None); LOW[o.name] = q
    for i in range(12): onto(box('fin%d' % i, (0.0024, 0.0985, 0.048), alu, (-0.004 - 0.0480 + i * 0.00873, EY - 0.012, 0.139), r=0.0006))
    for i in range(12): onto(box('fin_%d' % i, (0.0985, 0.0024, 0.048), alu, (-0.004, EY - 0.012 - 0.0480 + i * 0.00873, 0.139), r=0.0006))
    cyl('base', 0.060, 0.056, 0.014, black, (0, EY, 0.110), lo=18, bevel=0.002)
    def cowl(P):
        d = S.join(0.012, S.box(P, (-0.004, EY - 0.010, 0.177), (0.064, 0.066, 0.018), 0.014), drum(P, (-0.004, EY - 0.002, 0.190), 0.060, 0.022, 0.012)); d = S.join(0.008, d, S.box(P, (0.044, EY + 0.052, 0.182), (0.034, 0.026, 0.020), 0.006)); return S.join(0.004, d, S.box(P, (-0.004, EY - 0.010, 0.1615), (0.0675, 0.0695, 0.0035), 0.003))
    sdf('cowl', cowl, (-0.080, -0.110, 0.150), (0.088, 0.070, 0.222), gblack, 130, tris=500)
    G = (-0.004, EY - 0.002, 0.2118); g = lathe('grille', [(0, 0.0052), (0.012, 0.0052), (0.030, 0.0046), (0.0400, 0.0030), (0.0425, 0), (0.0425, -0.004)][::-1], black, 64, 20); place(g, G)
    for i in range(28): a = i / 28 * TAU; onto(place(box('slot%d' % i, (0.0215, 0.0020, 0.0020), hole, (0.0255, 0, 0.0049), (0, 4, 14)), G, (0, 0, math.degrees(a))))
    onto(place(lathe('gcap', [(0, 0.0072), (0.0085, 0.0070), (0.0105, 0.0050), (0.0105, 0.003)][::-1], gblack, 32), G))
    for x, y, z, r in ((0.052, EY + 0.055, 0.200, 0.0125), (-0.050, EY + 0.056, 0.176, 0.0095)):
        lathe('fcap%.2f' % x, [(0, 0), (r * 0.8, 0), (r * 0.8, 0.005), (r, 0.0055), (r, 0.013), (r * 0.9, 0.0145), (0, 0.0150)], black, 48, 10); place(bpy.data.objects['fcap%.2f' % x], (x, y, z)); [onto(box('kn%.2f%d' % (x, i), (0.0016, 0.0016, 0.007), black, (x + r * math.cos(i / 16 * TAU), y + r * math.sin(i / 16 * TAU), z + 0.0092))) for i in range(16)]
    # the silver exhaust, the carburettor, the plug and its lead
    m = box('muff', (0.046, 0.026, 0.030), silver, (0.030, EY - 0.074, 0.145), (0, 0, 0), r=0.0115, seg=5, lo=2); [onto(cyl('mh%d%d' % (i, j), 0.0017, 0.0017, 0.001, hole, (0.018 + i * 0.0060, EY - 0.0872, 0.1385 + j * 0.0065 + (i % 2) * 0.003), (90, 0, 0), 10)) for i in range(5) for j in range(3)]
    tube('pipe', [(0.050, EY - 0.066, 0.140), (0.062, EY - 0.055, 0.136), (0.066, EY - 0.035, 0.132)], 0.0055, silver, 14, 6, 6, 2); box('carb', (0.022, 0.034, 0.024), alu, (0.060, EY - 0.006, 0.142), r=0.004, lo=0); cyl('bowl', 0.0095, 0.0085, 0.012, silver, (0.061, EY - 0.006, 0.120), lo=10, bevel=0.002)
    tube('lead', [(-0.024, EY - 0.062, 0.138), (-0.026, EY - 0.076, 0.139), (-0.040, EY - 0.080, 0.146), (-0.056, EY - 0.074, 0.158)], 0.0024, black, 10, 4, 6, 2); cyl('boot', 0.0052, 0.0044, 0.017, black, (-0.024, EY - 0.058, 0.138), (90, 0, 0), lo=8, bevel=0.001)
    for x, y in ((-0.058, EY - 0.0795), (0.050, EY - 0.0795)): onto(cyl('bolt%.2f' % x, 0.0034, 0.0034, 0.002, mat('brass', '#b99a4e', 0.6, metal=True), (x, y, 0.170), (90, 0, 0), 6))
    # the handle, folded: its bottom half forward over the engine, its top half back over that
    ty = lambda s: [(s * 0.1180, 0.150, 0.088), (s * 0.1180, 0.146, 0.112), (s * 0.1180, 0.060, 0.180), (s * 0.1180, -0.090, 0.2560)]; H1 = ty(-1) + [(-0.1150, -0.124, 0.2690), (-0.0980, -0.138, 0.2735), (0, -0.139, 0.2735), (0.0980, -0.138, 0.2735), (0.1150, -0.124, 0.2690)] + ty(1)[::-1]; tube('low', H1, 0.0062, paint, 14, 5, 6, 1)
    H2 = [(-0.1290, -0.122, 0.2660), (-0.1290, -0.060, 0.2830), (-0.1290, 0.120, 0.3040), (-0.1230, 0.156, 0.3080), (-0.1030, 0.172, 0.3095), (0, 0.173, 0.3100), (0.1030, 0.172, 0.3095), (0.1230, 0.156, 0.3080), (0.1290, 0.120, 0.3040), (0.1290, -0.060, 0.2830), (0.1290, -0.122, 0.2660)]; tube('high', H2, 0.0062, paint, 14, 5, 6, 1)
    tube('bail', [(-0.1230, 0.050, 0.2985), (-0.1190, 0.110, 0.3180), (-0.1080, 0.148, 0.3230), (0, 0.150, 0.3235), (0.1080, 0.148, 0.3230), (0.1190, 0.110, 0.3180), (0.1230, 0.050, 0.2985)], 0.0024, paint, 10, 4, 6, 1)
    for s in (-1, 1): cyl('wing%d' % s, 0.0085, 0.0075, 0.012, black, (s * 0.1330, -0.116, 0.2675), (0, 90 * s, 0), lo=8, bevel=0.002); box('hinge%d' % s, (0.009, 0.030, 0.034), black, (s * 0.1180, 0.146, 0.098), r=0.003, lo=0)
    tube('cable', [(0.1240, 0.040, 0.2960), (0.1130, 0.000, 0.2700), (0.1060, 0.030, 0.2350), (0.1000, 0.060, 0.1900), (0.0780, 0.052, 0.1720)], 0.0019, black, 8, 3, 8, 2)
    # the grass bag, let down flat behind; the flap over the chute
    def bag(P):
        q = P.copy(); q[:, 1] = q[:, 1] - 0.012 * np.sin((q[:, 2] - 0.05) * 26) * 0.5 - (q[:, 2] - 0.05) * 0.03; sag = 0.010 * (1 - (q[:, 0] / 0.11) ** 2); q[:, 2] = q[:, 2] + np.where(q[:, 2] > 0.15, sag, 0); return S.box(q, (0, 0.182, 0.142), (0.108, 0.018, 0.092), 0.012) + 0.0016 * noise(P * (1, 1, 2.2), 0.035, 5, 2)
    sdf('bag', bag, (-0.122, 0.145, 0.040), (0.122, 0.222, 0.250), cloth, 130, tris=260); [onto(tube('seam%d' % s, [(s * 0.1080, 0.1660 + 0.0065 * math.sin((z - 0.05) * 26) + (z - 0.05) * 0.03, z) for z in np.linspace(0.062, 0.212, 9)], 0.0012, black, 8, 4, 3, 1)) for s in (-1, 1)]
    box('flap', (0.176, 0.007, 0.056), black, (0, 0.146, 0.128), (-24, 0, 0), r=0.003, lo=0); tube('grip', [(-0.024, 0.165, 0.226), (-0.024, 0.158, 0.250), (-0.018, 0.156, 0.256), (0.018, 0.156, 0.256), (0.024, 0.158, 0.250), (0.024, 0.165, 0.226)], 0.0024, paint, 8, 4, 5, 1)


# ================================================================ two more cotton reels: the teal one's shape (tools.py), other colours
def _dyed(f, dye):
    """a shape's own function with some of its colours swapped"""
    import types
    def go(c):
        if isinstance(c, str): return dye.get(c, c)
        if isinstance(c, tuple): return tuple(go(q) for q in c)
        return c.replace(co_consts=tuple(go(q) for q in c.co_consts)) if hasattr(c, 'co_consts') else c
    return types.FunctionType(go(f.__code__), f.__globals__, f.__name__, f.__defaults__, f.__closure__)
def _reels():
    keep = dict(base.THINGS); import tools; reel = tools.reel; base.THINGS.clear(); base.THINGS.update(keep)      # (only its shape's wanted here)
    TEAL = ('#077b8c', '#0fa0b3', '#2fbccb', '#067283')
    for nm, C in (('green', ('#06682f', '#0b8a41', '#2fae62', '#055a28')), ('purple', ('#341560', '#4c2482', '#6d44a6', '#2b104f'))): thing('cotton-reel-' + nm, tex=256, tris=700, ref='cotton-reel', cage=0.0008, view=(20, 24))(_dyed(reel, dict(zip(TEAL, C))))
_reels()


if __name__ == '__main__': make()
