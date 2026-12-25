# What everything in the hallway's made with (hall.py). Metres; x right, y away from you (the living-room door's at +y), z up: the game's (x, y, z) is (x, z, -y) here
import bpy, math, random, numpy as np
from mathutils import Vector, Matrix, Quaternion
TAU = math.tau
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name, P, F, mats=None, uv=None, mi=None, smooth=False, attr=None):
    """P: n x 3; F: list of tuples, or an array of quads/tris; uv: one per corner (loops, in face order); mi: a material for each face; attr: {name: per-face value}"""
    m = bpy.data.meshes.new(name); P = np.asarray(P, 'f4')
    if isinstance(F, np.ndarray):
        k = F.shape[1]; m.vertices.add(len(P)); m.vertices.foreach_set('co', P.ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index', F.ravel().astype('i4')); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype='i4')); m.update(calc_edges=True)
    else: m.from_pydata(P.tolist(), [], F); m.update()
    if uv is not None: l = m.uv_layers.new(name='uv'); l.data.foreach_set('uv', np.asarray(uv, 'f4').ravel())
    if mi is not None: m.polygons.foreach_set('material_index', np.asarray(mi, 'i4'))
    if attr:
        for n, v in attr.items(): a = m.attributes.new(n, 'FLOAT', 'FACE'); a.data.foreach_set('value', np.asarray(v, 'f4'))
    if smooth: m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o)
    for x in (mats if isinstance(mats, (list, tuple)) else [mats] if mats else []): m.materials.append(x)
    return o
def inst(o, M, name=None):
    q = bpy.data.objects.new(name or o.name, o.data); q.matrix_world = M; bpy.context.scene.collection.objects.link(q); return q
def bevel(o, w=0.002, seg=2, ang=35):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(ang); b.harden_normals = False; shade(o, 40); return o
def shade(o, ang=40):
    o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); o.data.set_sharp_from_angle(angle=math.radians(ang)); return o
def subsurf(o, n=2):
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = n; shade(o, 180); return o
def box(name, w, d, h, x, y, z, m, rz=0, bev=0.002, seg=2):
    """its middle on the floor plan, z: its underneath"""
    P = [(sx * w / 2, sy * d / 2, k * h) for k in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; F = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = mesh(name, P, F, m); o.location = (x, y, z); o.rotation_euler = (0, 0, rz); boxuv(o)
    return bevel(o, bev, seg) if bev else o
def boxuv(o, s=1.0):
    """in metres, straight on to each face"""
    me = o.data; l = me.uv_layers.get('uv') or me.uv_layers.new(name='uv')
    for p in me.polygons:
        n = p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; l.data[li].uv = ((v.y, v.z) if a == 0 else (v.x, v.z) if a == 1 else (v.x, v.y)) if s == 1 else [c * s for c in ((v.y, v.z) if a == 0 else (v.x, v.z) if a == 1 else (v.x, v.y))]
    return o
def lathe(name, prof, m, n=48, loc=(0, 0, 0), cap=True, uvs=1.0):
    """prof: [(r, z)...] from the bottom up"""
    P = []; F = []; U = []; k = len(prof); L = [0]
    for i in range(1, k): L.append(L[-1] + math.dist(prof[i], prof[i - 1]))
    for r, z in prof:
        for j in range(n): a = j / n * TAU; P.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(k - 1):
        for j in range(n): q = (j + 1) % n; F.append((i * n + j, i * n + q, i * n + n + q, i * n + n + j)); U += [(j / n * uvs, L[i]), ((j + 1) / n * uvs, L[i]), ((j + 1) / n * uvs, L[i + 1]), (j / n * uvs, L[i + 1])]
    if cap:
        if prof[0][0] > 1e-5: F.append(tuple(range(n))[::-1]); U += [(0, 0)] * n
        if prof[-1][0] > 1e-5: F.append(tuple((k - 1) * n + j for j in range(n))); U += [(0, 0)] * n
    o = mesh(name, P, F, m, uv=U); o.location = loc; return shade(o, 38)
def ball(name, r, m, loc=(0, 0, 0), n=32, sc=(1, 1, 1)):
    k = n // 2; o = lathe(name, [(max(1e-6, r * math.sin(i / k * math.pi)), -r * math.cos(i / k * math.pi)) for i in range(k + 1)], m, n, loc, False); o.scale = sc; shade(o, 180); return o
def frames(pts, up=(0, 0, 1)):
    """a direction and two sides for each of the points along a line, turning as little as they can"""
    P = [Vector(p) for p in pts]; T = [((P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()) for i in range(len(P))]; u = Vector(up); s = T[0].cross(u); s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); out = []
    for i, t in enumerate(T):
        if i: s = (s - t * s.dot(t)).normalized()
        out.append((P[i], t, s, s.cross(t)))
    return out
def tube(name, pts, r, m, n=8, cap=True, up=(0, 0, 1)):
    R = r if callable(r) else (lambda t: r); P = []; F = []; U = []; k = len(pts); L = 0; Ls = []; prev = None
    for i, (p, t, s, b) in enumerate(frames(pts, up)):
        L += (p - prev).length if prev else 0; prev = p; Ls.append(L); q = R(i / (k - 1))
        for j in range(n): a = j / n * TAU; P.append(p + (s * math.cos(a) + b * math.sin(a)) * q)
    for i in range(k - 1):
        for j in range(n): q = (j + 1) % n; F.append((i * n + j, i * n + q, i * n + n + q, i * n + n + j)); U += [(j / n, Ls[i]), ((j + 1) / n, Ls[i]), ((j + 1) / n, Ls[i + 1]), (j / n, Ls[i + 1])]
    if cap: F += [tuple(range(n))[::-1], tuple((k - 1) * n + j for j in range(n))]; U += [(0, 0)] * (2 * n)
    return shade(mesh(name, P, F, m, uv=U), 60)
def sweep(name, prof, path, m, closed=False, inward=None, uvs=1.0, sharp=30):
    """a moulding: prof [(out, up)...] taken along a flat path [(x, y)...] with mitred corners; `out` is to the right of the way it goes. The path's plane is the floor (place it after)"""
    n = len(path); k = len(prof); P = []; Q = [Vector(p) for p in path]; F = []; U = []; S = [0]
    for i in range(1, n + 1): S.append(S[-1] + (Q[i % n] - Q[i - 1]).length)
    for i in range(n):
        a = (Q[i] - Q[i - 1]).normalized() if (closed or i > 0) else None; b = (Q[(i + 1) % n] - Q[i]).normalized() if (closed or i < n - 1) else None; a = a or b; b = b or a
        na, nb = Vector((a.y, -a.x)), Vector((b.y, -b.x)); mi = (na + nb); mi = mi / max(1e-6, mi.dot(na))
        for o_, u in prof: v = Q[i] + mi * o_; P.append((v.x, v.y, u))
    pl = [0]
    for i in range(1, k): pl.append(pl[-1] + math.dist(prof[i], prof[i - 1]))
    for i in range(n if closed else n - 1):
        q = (i + 1) % n
        for j in range(k - 1): F.append((i * k + j, i * k + j + 1, q * k + j + 1, q * k + j)); U += [(S[i], pl[j]), (S[i], pl[j + 1]), (S[i + 1], pl[j + 1]), (S[i + 1], pl[j])]
    o = mesh(name, P, F, m, uv=U); return shade(o, sharp)
def band(name, pts, wid, m, side=None, th=0.0012, notch=0, up=(0, 0, 1), uvs=1.0):
    """a ribbon along a line; side: which way across it goes (a fixed way, or f(i))"""
    P = []; F = []; U = []; k = len(pts); W = wid if callable(wid) else (lambda t: wid); L = 0; prev = None; Ls = []; C = 5
    for i, (p, t, s, b) in enumerate(frames(pts, up)):
        if side is not None: s = Vector(side(i) if callable(side) else side); s = (s - t * s.dot(t)).normalized()
        L += (p - prev).length if prev else 0; prev = p; Ls.append(L); w = W(i / (k - 1)) / 2; nt = notch if i == k - 1 else 0; cu = s.cross(t)
        for c in range(C): q = c / (C - 1) * 2 - 1; P.append(p + s * w * q + cu * (0.05 * w * (1 - q * q)) - t * nt * (1 - abs(q)))
    for i in range(k - 1):
        for c in range(C - 1): F.append((i * C + c, i * C + c + 1, i * C + C + c + 1, i * C + C + c)); U += [(c / (C - 1), Ls[i] * uvs), ((c + 1) / (C - 1), Ls[i] * uvs), ((c + 1) / (C - 1), Ls[i + 1] * uvs), (c / (C - 1), Ls[i + 1] * uvs)]
    o = mesh(name, P, F, m, uv=U, smooth=True)
    if th: s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = th; s.offset = 0
    return o
# ---------------- materials ----------------
class N:
    """a few nodes, said shortly"""
    def __init__(self, m): self.m = m; m.use_nodes = True; self.t = m.node_tree; self.t.nodes.clear(); self.out = self.t.nodes.new('ShaderNodeOutputMaterial')
    def new(self, k, **kw):
        n = self.t.nodes.new(k)
        for a, v in kw.items(): setattr(n, a, v)
        return n
    def put(self, sock, v):
        if v is None: return
        if hasattr(v, 'node'): self.t.links.new(v, sock)
        elif isinstance(v, str): sock.default_value = hexc(v)
        elif isinstance(v, (tuple, list)) and len(v) == 3 and len(getattr(sock, 'default_value', (0, 0, 0))) == 4: sock.default_value = (*v, 1)
        else: sock.default_value = v
    def co(self, k='Object'): return self.new('ShaderNodeTexCoord').outputs[k]
    def uv(self): return self.new('ShaderNodeUVMap', uv_map='uv').outputs[0]
    def attr(self, n, k='Fac'): return self.new('ShaderNodeAttribute', attribute_name=n).outputs[k]
    def rnd(self): return self.new('ShaderNodeObjectInfo').outputs['Random']
    def vec(self, v, scale=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0)): n = self.new('ShaderNodeMapping'); self.put(n.inputs[0], v); self.put(n.inputs['Scale'], scale); self.put(n.inputs['Location'], loc); self.put(n.inputs['Rotation'], rot); return n.outputs[0]
    def noise(self, v, scale, detail=3, rough=0.5, dist=0): n = self.new('ShaderNodeTexNoise'); self.put(n.inputs['Vector'], v); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = dist; return n.outputs[0]
    def voro(self, v, scale, feat='F1', out='Distance'): n = self.new('ShaderNodeTexVoronoi', feature=feat); self.put(n.inputs['Vector'], v); n.inputs['Scale'].default_value = scale; return n.outputs[out]
    def math(self, op, a, b=None, c=None):
        n = self.new('ShaderNodeMath', operation=op); self.put(n.inputs[0], a)
        if b is not None: self.put(n.inputs[1], b)
        if c is not None: self.put(n.inputs[2], c)
        return n.outputs[0]
    def map(self, v, a, b, c=0.0, d=1.0, clamp=True): n = self.new('ShaderNodeMapRange', clamp=clamp); self.put(n.inputs[0], v); [self.put(n.inputs[i + 1], q) for i, q in enumerate((a, b, c, d))]; return n.outputs[0]
    def ramp(self, v, stops):
        n = self.new('ShaderNodeValToRGB'); self.put(n.inputs[0], v); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(0.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = hexc(c) if isinstance(c, str) else (*c, 1) if len(c) == 3 else c
        return n.outputs[0]
    def mix(self, a, b, f, how='MIX'): n = self.new('ShaderNodeMix', data_type='RGBA', blend_type=how); self.put(n.inputs[0], f); self.put(n.inputs[6], a); self.put(n.inputs[7], b); return n.outputs[2]
    def sep(self, v): return self.new('ShaderNodeSeparateXYZ'), v
    def xyz(self, v): n = self.new('ShaderNodeSeparateXYZ'); self.put(n.inputs[0], v); return n.outputs
    def bump(self, h, dist, strength=1.0, normal=None): n = self.new('ShaderNodeBump'); self.put(n.inputs['Height'], h); n.inputs['Distance'].default_value = dist; n.inputs['Strength'].default_value = strength; self.put(n.inputs['Normal'], normal); return n.outputs[0]
    def img(self, path, v=None, interp='Cubic', ext='REPEAT', noncol=False):
        n = self.new('ShaderNodeTexImage', interpolation=interp, extension=ext); n.image = bpy.data.images.load(path, check_existing=True); self.put(n.inputs[0], v)
        if noncol: n.image.colorspace_settings.name = 'Non-Color'
        return n.outputs
    def bsdf(self, col, rough=0.5, metal=0.0, normal=None, sheen=0, coat=0, emit=None, estr=0, trans=0, ior=1.45, alpha=None, sss=0, sssr=(1, 0.2, 0.1), sheenr=0.5, coatr=0.1, spec=0.5, aniso=0):
        n = self.new('ShaderNodeBsdfPrincipled'); I = n.inputs; self.put(I['Base Color'], col); self.put(I['Roughness'], rough); self.put(I['Metallic'], metal); self.put(I['Normal'], normal); self.put(I['Sheen Weight'], sheen); self.put(I['Sheen Roughness'], sheenr); self.put(I['Coat Weight'], coat); self.put(I['Coat Roughness'], coatr); self.put(I['Transmission Weight'], trans); self.put(I['IOR'], ior); self.put(I['Specular IOR Level'], spec); self.put(I['Anisotropic'], aniso)
        if emit is not None: self.put(I['Emission Color'], emit); self.put(I['Emission Strength'], estr)
        if alpha is not None: self.put(I['Alpha'], alpha)
        if sss: self.put(I['Subsurface Weight'], sss); I['Subsurface Radius'].default_value = sssr; I['Subsurface Scale'].default_value = 0.01
        self.t.links.new(n.outputs[0], self.out.inputs[0]); return n
    def emit(self, col, s): n = self.new('ShaderNodeEmission'); self.put(n.inputs[0], col); self.put(n.inputs[1], s); self.t.links.new(n.outputs[0], self.out.inputs[0]); return n
def hexc(h): h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return (*[q / 12.92 if q <= 0.04045 else ((q + 0.055) / 1.055) ** 2.4 for q in c], 1)
MATS = {}
def mat(name):
    """@mat('oak') def f(n): ...   then M('oak')"""
    def deco(f): MATS[name] = f; return f
    return deco
def M(name, *a):
    key = name + ''.join(' ' + str(x) for x in a); m = bpy.data.materials.get(key)
    if not m: m = bpy.data.materials.new(key); MATS[name](N(m), *a)
    return m
def setup(w, h, spp, exposure=0.0, look=None, denoise=True, threads=4):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = denoise; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 8; c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transmission_bounces = 6; c.transparent_max_bounces = 16; c.sample_clamp_indirect = 6; c.sample_clamp_direct = 0; c.caustics_reflective = False; c.caustics_refractive = False; c.use_light_tree = True
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.render.threads_mode = 'FIXED'; s.render.threads = threads; s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = exposure
    if look: s.view_settings.look = look
    s.render.use_persistent_data = False; return s
def camera(loc, yaw=0, pitch=0, fov=60, lens_v=True, ortho=None):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (math.radians(90 + pitch), 0, math.radians(yaw)); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); c.clip_start = 0.01
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    bpy.context.scene.camera = o; return o
def shoot(path): s = bpy.context.scene; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
def point(loc, watts, col=(1, 0.62, 0.3), r=0.01):
    l = bpy.data.lights.new('l', 'POINT'); l.energy = watts; l.color = col; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = loc; bpy.context.scene.collection.objects.link(o); return o
def area(loc, rot, w, h, watts, col=(1, 0.9, 0.78)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = w; l.size_y = h; l.energy = watts; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = [math.radians(q) for q in rot]; bpy.context.scene.collection.objects.link(o); return o
