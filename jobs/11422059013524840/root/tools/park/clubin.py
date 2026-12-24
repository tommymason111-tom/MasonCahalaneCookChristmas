# THE INSIDE OF THE CLUBHOUSE (assets/park/clubin.*, drawn in the game by js/levels/clubin.js), made from the family's two photos of it.
#   python clubin.py bake [quick]     (Blender's python) works out how the light falls: the daylight through the front's windows, a low sun in stripes across
#                                     the tables, every lamp, and all of it bounced about, at each corner of each shape and across a picture of the big flat pieces;
#                                     and what the room looks like all round from two places (what shiny things show)
#   ASTC=<a python with astc_encoder> python clubin.py pack    everything in two files: clubin.tex (the shapes, near and far) and clubin.pics.tex (phones and headsets) /
#                                     clubin.pics.web (computers), and their fingerprints into clubin.js
# PARK_WORK: a folder for what's half done. The parts are in clubin_parts.py, how they're made in clubin_kit.py, what's drawn on them in clubin_art.py.
import sys, os, math, json, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('PARK_WORK') or os.path.join(HERE, 'work'); OUT = os.path.normpath(os.path.join(HERE, '../../assets/park')); JS = os.path.normpath(os.path.join(HERE, '../../js/levels/clubin.js'))
import clubin_art as A, clubspec as CS
PICS = A.art()
import clubin_kit as K, clubin_parts as P
LM = 1024; HDR, ENV = 12.0, 10.0      # (the light picture's size; how bright its brightest is, and the all-round pictures': kept as square roots)
MIX = dict(day=1.14, up=1.0, lamps=.93, bar=1.0, sun=.95, bounce=.62)      # (how much of each kind of light: each is worked out on its own, so they can be balanced against the photos without doing it all again)
EYES = [(1.4, 1.3, .6), (6.0, 1.45, 5.0)]      # (the two places it's seen all round from: over the tables, over the bar: u, y, w)

def heap(far):
    h = P.build(far); g = {}; o = 0
    M = {k: np.concatenate([b[k] for b in h.B]) for k in ('P', 'N', 'UV', 'C', 'L', 'K', 'LM')}; I = []; G = []
    for b in h.B: I.append(b['I'] + o); G += [b['g']] * len(b['I']); o += len(b['P'])
    M['I'] = np.concatenate(I); M['G'] = np.array(G); return h, M
def shelve(rects):
    """where each flat piece's light goes in the picture, the tallest first, in rows"""
    R = [(max(3, math.ceil(w * d)) + 2, max(3, math.ceil(h * d)) + 2, i) for i, (w, h, d) in enumerate(rects)]; at = {}; x = y = row = 0
    for turned in [0]:
        for w, h, i in sorted(R, key=lambda r: (-r[1], -r[0])):
            if x + w > LM: x = 0; y += row; row = 0
            at[i] = (x + 1, y + 1, w - 2, h - 2); x += w; row = max(row, h); assert w <= LM and y + h <= LM, ('no room for the light', w, h, y)
    print('light picture used to', y + row, 'of', LM); return at
def settle(M, at):
    """each corner's place in the light picture: 0..1, or -1 if it carries its own light"""
    q = M['LM']; on = q[:, 0] >= 0; k = (q[on, 0] // 1000).astype(int); fx = (q[on, 0] % 1000 - 100) / 100; fy = q[on, 1]; r = np.array([at[i] for i in k], 'f8'); q = q.copy(); q[on, 0] = (r[:, 0] + .5 + fx * (r[:, 2] - 1)) / LM; q[on, 1] = (r[:, 1] + .5 + fy * (r[:, 3] - 1)) / LM; return q, on

def still(a):
    """a picture of light with the speckle taken off it (Blender's own denoiser)"""
    import bpy
    keep = bpy.context.window.scene if bpy.context.window else bpy.context.scene; s = bpy.data.scenes.new('still'); H, W = a.shape[:2]; im = bpy.data.images.new('n', W, H, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.dstack([a, np.ones((H, W))]).astype('f4').ravel()); im.update()
    g = bpy.data.node_groups.new('still', 'CompositorNodeTree'); g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); s.compositing_node_group = g; i = g.nodes.new('CompositorNodeImage'); i.image = im; d = g.nodes.new('CompositorNodeDenoise'); o = g.nodes.new('NodeGroupOutput'); g.links.new(i.outputs[0], d.inputs[0]); g.links.new(d.outputs[0], o.inputs[0])
    s.render.compositor_device = 'CPU'; s.render.engine = 'CYCLES'; s.cycles.samples = 1; s.cycles.device = 'CPU'; c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(c); s.camera = c; s.render.resolution_x, s.render.resolution_y = W, H; s.render.resolution_percentage = 100; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; s.render.filepath = os.path.join(WORK, 'still.exr')
    bpy.ops.render.render(write_still=True, scene=s.name); r = bpy.data.images.load(s.render.filepath); r.colorspace_settings.name = 'Non-Color'; q = np.empty(W * H * 4, 'f4'); r.pixels.foreach_get(q); bpy.data.scenes.remove(s); bpy.data.images.remove(r); bpy.data.images.remove(im); os.remove(os.path.join(WORK, 'still.exr')); return np.maximum(0, q.reshape(H, W, 4)[..., :3])

def bake(quick):
    import bpy, addon_utils
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles'); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', 3)); T0 = time.time()
    (h, M), (hf, F) = heap(False), heap(True); assert len(h.rects) == len(hf.rects), 'the far one has other flat pieces'; at = shelve(h.rects); uv, on = settle(M, at)
    alb = M['C'][:, :3] * np.array([[(v / 255) ** 2.2 for v in K.MEAN.get(n, (128,) * 3)] for n in A.LAYERS])[M['L']]; alb = np.clip(alb, 0, .92); mat = bpy.data.materials.new('paint'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); at_ = nt.nodes.new('ShaderNodeAttribute'); at_.attribute_name = 'alb'; df = nt.nodes.new('ShaderNodeBsdfDiffuse'); ot = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(at_.outputs['Color'], df.inputs['Color']); nt.links.new(df.outputs[0], ot.inputs['Surface'])
    def mesh(name, V, I, col=None, uvs=None):
        m = bpy.data.meshes.new(name); m.vertices.add(len(V)); m.vertices.foreach_set('co', V.astype('f4').ravel()); m.loops.add(I.size); m.loops.foreach_set('vertex_index', I.astype('i4').ravel()); m.polygons.add(len(I)); m.polygons.foreach_set('loop_start', np.arange(0, I.size, 3, dtype='i4')); m.update(calc_edges=True)
        if col is not None: a = m.color_attributes.new('alb', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[col, np.ones(len(col))].astype('f4').ravel())
        if uvs is not None: u = m.uv_layers.new(name='lm'); u.data.foreach_set('uv', uvs[I.ravel()].astype('f4').ravel())
        m.materials.append(mat); o = bpy.data.objects.new(name, m); s.collection.objects.link(o); return o
    use = lambda f: M['I'][f]; I = M['I']; glow = M['K'][I[:, 0]] >= K.GLOW; under = M['G'] == 'under'; shell = M['G'] == 'room'; lm = on[I[:, 0]]; Vb = lambda V: np.c_[V[:, 0], -V[:, 2], V[:, 1]]      # (Blender's up is z)
    objs = {}
    for nm, f in (('shell', shell & lm), ('shellv', shell & ~lm), ('flats', ~shell & lm & ~under), ('stuff', ~shell & ~lm & ~glow & ~under)): J = use(f); ids, inv = np.unique(J, return_inverse=True); objs[nm] = mesh(nm, Vb(M['P'][ids]), inv.reshape(-1, 3), alb[ids], uv[ids])
    # ---- the lights. The daylight: a pane as big as each window, just outside it
    pf = lambda u, y, w: (P.X0 - w, -(P.Z0 - u), y); W = 1.0
    kin = ['day']
    def light(kind, at, e, col, **kw):
        e = e * (MIX[kin[0]] if kin[0] != 'sun' else 1); d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col
        for k, v in kw.items(): setattr(d, k, v)
        o = bpy.data.objects.new('l', d); o['kin'] = kin[0]; o.location = at; s.collection.objects.link(o); return o
    from mathutils import Vector
    def aim(o, d): o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    day = (1.0, .975, .945); X = CS.ROOM['x1'] + .16
    for q in CS.WINDOWS: aim(light('AREA', (X, -q['z'], (q['sill'] + q['head']) / 2), 44 * q['w'] / 1.7 * (1 if q['z'] < 2 else .62), day, shape='RECTANGLE', size=q['w'] - .1, size_y=q['head'] - q['sill'] - .08), (-1, 0, -.12))
    aim(light('AREA', (CS.DOOR['x'], -CS.DOOR['z'], 1.1), 48, day, shape='RECTANGLE', size=1.8, size_y=2.0), (-1, 0, 0))
    kin[0] = 'up'      # (what the white walls and the floor by the windows throw up at the ceiling)
    for u, l in ((4.4, 8.4), (-6.4, 13)): o = light('AREA', pf(u, 1.2, .9), (12.5 if u > 0 else 12) * l, (1, .97, .93), shape='RECTANGLE', size=3.6, size_y=l); aim(o, (0, 0, 1))
    kin[0] = 'sun'
    # the sun: low, in through the front from the far end, in stripes. Where it falls is drawn on the tops of the tables as the photo has it (u, w), and what
    # shades the rest is a card well up its way; the floor's stripes are the same ones, further along
    az = np.array([-.936, -.352]); el = math.radians(23); sun = light('SUN', (0, 0, 5), 56, (1, .86, .62), angle=math.radians(.42)); way = np.array([math.cos(el) * az[0], -math.sin(el), -math.cos(el) * az[1]]); aim(sun, (-way[2], way[0], way[1]))
    from shapely.geometry import Polygon, box as sq
    from shapely.ops import unary_union, triangulate
    slats = lambda u0, u1, w0, w1, pitch, gap: [Polygon([(u0, w), (u1, w - .376 * (u1 - u0)), (u1, w - .376 * (u1 - u0) + gap), (u0, w + gap)]).intersection(sq(u0, w0, u1, w1)) for w in np.arange(w0 - .3, w1 + .4 * (u1 - u0) + .3, pitch)]
    lit = [Polygon([(.55, 1.13), (.72, 1.075), (1.0, .985), (1.5, .79), (1.5, .72), (1.06, .803), (1.5, .655), (1.5, .4), (1.12, .63), (1.04, .69), (.73, .82), (.55, .89)]), Polygon([(1.06, 1.075), (1.24, 1.055), (1.5, .925), (1.5, .87), (1.09, 1.005)])] + [sq(.4, .3, 1.5, .642)] + slats(1.62, 9.2, -1.7, 2.15, .165, .1) + slats(-13, -.4, .0, 2.1, .165, .1)
    shade = sq(-16, -3, 14, 12).difference(unary_union(lit)); gp, gi = [], []
    for T in triangulate(shade):
        T = T.intersection(shade)
        for q in getattr(T, 'geoms', [T]):
            if q.geom_type != 'Polygon' or q.area < 1e-7: continue
            for t in (triangulate(q) if len(q.exterior.coords) > 4 or len(q.interiors) else [q]):
                if t.representative_point().within(q) or len(q.exterior.coords) <= 4:
                    n = len(gp)
                    for a_, b_ in list(t.exterior.coords)[:3]: p = np.array([a_, .754 + P.FLOOR, b_]); p = p - way * 5.5; gp.append(pf(*p))
                    gi.append((n, n + 1, n + 2))
    gob = mesh('slats', np.array(gp), np.array(gi), np.zeros((len(gp), 3)), np.zeros((len(gp), 2)))
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow'): setattr(gob, k, k == 'visible_shadow')
    for l in [o for o in s.objects if o.type == 'LIGHT']:
        col = bpy.data.collections.new('blocks'); [col.objects.link(o) for o in (objs['flats'], objs['stuff'], *([gob] if l == sun else [objs['shell'], objs['shellv']]))]; l.light_linking.blocker_collection = col
    o = light('SPOT', pf(1.62, 1.35, -.05), 2400, (1, .9, .72), spot_size=math.radians(30), spot_blend=.35, shadow_soft_size=.04); aim(o, (-(1.02 + .05), 1.53 - 1.62, .5 - 1.35))      # (a patch of it past the table's edge, on the nearest cushion)
    kin[0] = 'lamps'; warm = (1, .76, .48); pt = lambda u, y, w, e, r=.035, c=warm: light('POINT', pf(u, y, w), e, c, shadow_soft_size=r)
    for u in (2.27, 3.70): pt(u, P.SOFFIT - .31, 3.88, 7)
    for u, w, y, du, dw in ((P.UN, 3.35, 2.12, -1, 0), (P.UN, .4, 2.12, -1, 0), (3.2, P.W3, 2.18, 0, -1), (.75, P.W3, 2.18, 0, -1), (P.U3, 6.28, 2.03, 1, 0), (P.U3, 7.76, 2.03, 1, 0), (-4.2, P.BEAM, 2.0, 0, -1), (-7.4, P.BEAM, 2.0, 0, -1), (-10.6, P.BEAM, 2.0, 0, -1), (P.Z0 - P.ZB, 2.6, 2.0, 1, 0), (P.Z0 - P.ZB, .2, 2.0, 1, 0)): pt(u + du * .175, y - .04, w + dw * .175, 5.5, .04)
    def spot(u, y, w, e, d=(0, -1, 0), ang=80, c=(1, .90, .75)): o = light('SPOT', pf(u, y, w), e, c, spot_size=math.radians(ang), spot_blend=.8, shadow_soft_size=.03); aim(o, (-d[2], d[0], d[1]))
    for u, w in ((3.0, 3.84), (5.58, 3.82), (7.62, 3.83)): spot(u, P.SOFFIT - .01, w, 14)
    for u, w in [(a, 2.44) for a in (1.55, 2.9, 4.24, 5.9, 7.16, 8.45)] + [(a, .2) for a in (1, 3, 5, 7)] + [(-4 - k * 1.8, q) for k in range(5) for q in (2.44, .2)]: spot(u, P.JOIST - .0, w, 11, (.2, -1, .1), 90)
    kin[0] = 'bar'; pt(P.U3 + .175, 1.99, 6.28, 9, .04); pt(P.U3 + .175, 1.99, 7.76, 9, .04)
    for u, w in ((5.2, 5.9), (6.45, 6.6), (2.2, 6.4)): spot(u, P.LOW - .1, w, 12, (0, -1, .15), 95)
    aim(light('AREA', pf(8.3, 1.95, 5.1), 26, (1, .95, .88), shape='RECTANGLE', size=1.6, size_y=.8), (0, -1, -.28))      # (from the corner by the big television, down the bar)
    aim(light('AREA', pf(.6, 2.2, 6.3), 70, (1, .95, .88), shape='RECTANGLE', size=3.6, size_y=2.4), (0, 0, -1)); aim(light('AREA', pf(.4, 1.2, 6.6), 75, (1, .95, .88), shape='RECTANGLE', size=3.2, size_y=2.4), (0, 0, 1)); aim(light('AREA', pf(1.7, 1.7, 6.9), 42, (1, .95, .88), shape='RECTANGLE', size=2.2, size_y=.9), (-1, 0, 0))
    for u, w in ((.3, 5.2), (.3, 6.6), (-.9, 5.6), (-.9, 7.1)): spot(u, P.LOW - .1, w, 24, (0, -1, 0), 130)
    for a, b, e in ((4.43, 5.197, 7), (5.29, 6.083, 7), (6.782, 7.342, 4)): o = light('AREA', pf((a + b) / 2, 2.03, 8.09), e, (.86, .97, 1), shape='RECTANGLE', size=b - a - .1, size_y=.1); aim(o, (-.0, 0, -1)); o.rotation_euler[2] = math.pi / 2
    for a, b in ((4.43, 5.197), (5.29, 6.083), (6.782, 7.342)):
        for y in (1.78, 1.42): o = light('AREA', pf((a + b) / 2, y, 8.12), 1.6, (.86, .97, 1), shape='RECTANGLE', size=b - a - .1, size_y=.06); aim(o, (0, 0, -1)); o.rotation_euler[2] = math.pi / 2
    for u in (4.55, 5.35, 6.2, 7.1): o = light('AREA', pf(u, 2.24, 8.12), 1.1, (.94, .98, 1), shape='RECTANGLE', size=.3, size_y=.1); o.data.energy *= .55; aim(o, (0, 0, 1)); o.rotation_euler[2] += math.pi / 2      # (the strip on top of the shelving, on to the ceiling)
    pt(3.985, 1.32, 7.5, .5, .1, (.3, .55, 1)); pt(-.14, 2.05, 8.15, 2.5, .05, (.9, .95, 1)); pt(-.14, 1.68, 8.15, 2, .05, (.9, .95, 1))
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.9, .95, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.0
    # ---- the light at each corner: a tiny flat dot there, nudged off its corner and out of whatever it's touching, each with one dot of a picture to itself
    def dots(m):
        V, N, I = m['P'], m['N'], m['I']; cen = V[I].mean(1); acc = np.zeros_like(V); cnt = np.zeros(len(V))
        for k in range(3): np.add.at(acc, I[:, k], cen); np.add.at(cnt, I[:, k], 1)
        t = acc / np.maximum(1, cnt)[:, None] - V; l = np.linalg.norm(t, axis=1); return V + t / np.maximum(1e-9, l)[:, None] * np.minimum(.014, l * .3)[:, None] + N * .0035, N
    (p1, n1), (p2, n2) = dots(M), dots(F); up = np.unique(M['I'][under]); p1[up, 1] = 2 * P.BT - p1[up, 1]; n1[up, 1] *= -1;D, DN = np.r_[p1, p2], np.r_[n1, n2]; n = len(D); WID = 512; HEI = math.ceil(n / WID); u = np.cross(DN, np.where(np.abs(DN[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]])); u /= np.linalg.norm(u, axis=1, keepdims=True); v = np.cross(DN, u); tri = np.stack([D + (u * math.cos(a) + v * math.sin(a)) * .0012 for a in (0, 2.0944, 4.18879)], 1).reshape(-1, 3); px = np.stack([np.arange(n) % WID + .5, np.arange(n) // WID + .5], 1); tu = np.stack([px + [[math.cos(a) * 1.2, math.sin(a) * 1.2]] for a in (0, 2.0944, 4.18879)], 1).reshape(-1, 2) / [WID, HEI]
    dot = mesh('dots', Vb(tri), np.arange(3 * n).reshape(-1, 3), np.ones((3 * n, 3)) * .5, tu)
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow'): setattr(dot, k, False)
    c.max_bounces = 6; c.diffuse_bounces = 5; c.sample_clamp_indirect = 3; c.caustics_reflective = c.caustics_refractive = False; s.render.bake.use_pass_color = False; s.render.bake.margin = 3
    def go(names, W_, H_, spp, margin, parts):
        im = bpy.data.images.new('b', W_, H_, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'; nd = nt.nodes.new('ShaderNodeTexImage'); nd.image = im; nt.nodes.active = nd; c.samples = spp; bpy.ops.object.select_all(action='DESELECT')
        for k in names: o = bpy.data.objects[k]; o.select_set(True); bpy.context.view_layer.objects.active = o
        t = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter=parts, margin=margin, use_clear=True); a = np.empty(W_ * H_ * 4, 'f4'); im.pixels.foreach_get(a); nt.nodes.remove(nd); return a.reshape(H_, W_, 4)[..., :3]
    os.makedirs(WORK, exist_ok=True); Q = int(os.environ.get('SPP', 24 if quick else 160)); NV = len(M['P']); out = {}; lamps = [o for o in s.objects if o.type == 'LIGHT']
    # (corners next to each other on the same smooth piece share their light a little: what a denoiser does for the pictures)
    pairs = np.concatenate([np.concatenate([m['I'][:, [i, j]] for i, j in ((0, 1), (1, 2), (2, 0))]) + k for m, k in ((M, 0), (F, NV))]); pairs = pairs[(np.linalg.norm(D[pairs[:, 0]] - D[pairs[:, 1]], axis=1) < .16) & ((DN[pairs[:, 0]] * DN[pairs[:, 1]]).sum(1) > .86)]
    def share(a, times=2):
        for _ in range(times):
            b, w = a.copy(), np.ones(len(a))
            for i, j in ((0, 1), (1, 0)): np.add.at(b, pairs[:, i], a[pairs[:, j]]); np.add.at(w, pairs[:, i], 1)
            a = b / w[:, None]
        return a
    only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None; F0 = os.path.join(WORK, 'clubin_light.npz')
    if only: old = np.load(F0); out = {k: old[k] for k in old.files if k[2:] in MIX}
    for kind in ('day', 'up', 'lamps', 'bar', 'sun', 'bounce'):
        if only and kind not in only: continue
        for l in lamps: l.hide_render = l['kin'] != ('sun' if kind == 'bounce' else kind)
        parts = {'DIRECT'} if kind == 'sun' else {'INDIRECT'} if kind == 'bounce' else {'DIRECT', 'INDIRECT'}; q = max(8, Q // 4) if kind == 'sun' else Q; v = go(['dots'], WID, HEI, q, 0, parts).reshape(-1, 3)[:n]; p = go(['shell', 'flats'], LM, LM, q, 4, parts); out['v_' + kind], out['p_' + kind] = (v, p) if kind == 'sun' else (share(v), still(p)); print(kind, 'middling', v.mean(0).round(3), 'after', round(time.time() - T0), 's', flush=True)
    for l in lamps: l.hide_render = False
    # ---- what it looks like all round: from over the tables, from over the bar
    em = bpy.data.materials.new('sky'); em.use_nodes = True; e_ = em.node_tree; e_.nodes.clear(); g = e_.nodes.new('ShaderNodeEmission'); o_ = e_.nodes.new('ShaderNodeOutputMaterial'); e_.links.new(g.outputs[0], o_.inputs[0]); g.inputs[0].default_value = (.86, .94, 1, 1); g.inputs[1].default_value = 5.5
    for q in [*CS.WINDOWS, dict(z=CS.DOOR['z'], w=1.8, sill=.1, head=2.1)]:
        x = X + .1; z0, z1 = q['z'] - q['w'] / 2 + .06, q['z'] + q['w'] / 2 - .06
        for a0, a1 in ((z0, (z0 + z1) / 2 - .05), ((z0 + z1) / 2 + .05, z1)): o = mesh('pane', np.array([(x, -a0, .75), (x, -a1, .75), (x, -a1, q['head'] - .08), (x, -a0, q['head'] - .08)]), np.array([(0, 1, 2), (0, 2, 3)])); o.data.materials.clear(); o.data.materials.append(em); o.visible_diffuse = False; o.visible_shadow = False
    J = use(glow & ~under); ids, inv = np.unique(J, return_inverse=True); o = mesh('glow', Vb(M['P'][ids]), inv.reshape(-1, 3), M['C'][ids][:, :3]); em2 = em.copy(); t2 = em2.node_tree; at2 = t2.nodes.new('ShaderNodeAttribute'); at2.attribute_name = 'alb'; g2 = [q for q in t2.nodes if q.type == 'EMISSION'][0]; t2.links.new(at2.outputs['Color'], g2.inputs[0]); g2.inputs[1].default_value = 3; o.data.materials.clear(); o.data.materials.append(em2); o.visible_diffuse = False; o.visible_shadow = False
    for l in s.objects:
        if l.type == 'LIGHT': l.visible_camera = False
    env = []; cam = bpy.data.cameras.new('c'); cam.type = 'PANO'
    try: cam.panorama_type = 'EQUIRECTANGULAR'
    except Exception: cam.cycles.panorama_type = 'EQUIRECTANGULAR'
    co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co; co.rotation_euler = (math.pi / 2, 0, 0); s.render.resolution_x, s.render.resolution_y = 512, 256; c.samples = 24 if quick else 160; c.use_denoising = True; s.view_settings.view_transform = 'Raw' if 'Raw' in [q.identifier for q in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'
    for i, e in enumerate(EYES):
        g.inputs[1].default_value = (5.5, 16)[i]; co.location = pf(*e); s.render.filepath = os.path.join(WORK, f'env{i}.exr'); t = time.time(); bpy.ops.render.render(write_still=True); im = bpy.data.images.load(s.render.filepath); a_ = np.empty(512 * 256 * 4, 'f4'); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_get(a_); env.append(a_.reshape(256, 512, 4)[..., :3]); print('all round', i, round(time.time() - t, 1), 's', flush=True)
    np.savez(F0, env=np.array(env), n=NV, **out); print('light done in', round(time.time() - T0), 's')

if __name__ == '__main__':
    if sys.argv[1] == 'bake': bake('quick' in sys.argv)
    else: import clubin_pack; clubin_pack.pack()
