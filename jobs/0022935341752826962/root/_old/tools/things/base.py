# THE THINGS YOU CAN PICK UP, MODELLED (tools/things/*.py): the tools every one of them is made with. Needs Python 3.13 and
# `pip install bpy numpy pillow scipy scikit-image` (Blender, as a library) and Playwright for the labels.
#
#   python food.py mincepie [sprout ...]     makes them: out/<id>.npz (the shape), out/<id>_c.png (colour), out/<id>_n.png (bumps + shine)
#                                            and view/<id>.png: [the photo | the detailed model | the game's model, front | from behind]
#   python pack.py                           packs every one of them into assets/things/ for the game
#
# Each thing is a function: it builds DETAILED parts out of the helpers here (as many triangles as it likes), and finish() works out a
# light model of it, unwraps that, and bakes the detail on to it: colour (with the soft shadows in its creases), bumps and shine.
# METRES, at its real size. Blender's axes: x right, z UP, and its FRONT FACES -y. It stands with its middle at x = y = 0 and its
# lowest point at z = 0 (finish() moves it there).
import bpy, bmesh, math, os, sys, json, hashlib, random, subprocess, time
import numpy as np
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work')      # (out/, view/, lab/ go in here; and fonts/fonts.css, ref/ the photos, if there are any)
REF = os.environ.get('THINGS_REF') or os.path.join(WORK, 'ref')
for d in ('out', 'view', 'lab'): os.makedirs(os.path.join(WORK, d), exist_ok=True)
TAU = math.pi * 2
THINGS = {}


def thing(id, **o):
    """@thing('mincepie', set='both', tex=256, tris=1200, ref='mincepie')
    set:  'both' | 'sandybay' | 'tewkes': which house's file it goes in.   tex: how big its picture is (128, 256, 384, 512).
    tris: how many triangles the light model's allowed.   ref: the photo it's from (ref/<ref>.png).
    ss: baked this many times bigger and brought down to size, so print and edges come out smooth (1).
    ao: how dark the creases go (0 to 1, 0.8).   cage: how far the bake looks (metres; worked out from its size).   view: the camera (degrees round, degrees up)."""
    def deco(fn): THINGS[id] = dict(fn=fn, id=id, **{**dict(set='both', tex=256, tris=1200, ref=id, ao=0.8, cage=None, view=(25, 18)), **o}); return fn
    return deco


# ------------------------------------------------------------------ colours and materials
def rgb(c):
    """'#rrggbb' or (r, g, b) 0..1 as you'd see it on a screen -> the linear colour Blender wants"""
    if isinstance(c, str): c = c.lstrip('#'); c = tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c[:3]) + (1.0,)


class N:
    """a material's nodes, short: n = N(mat); n.noise(8), n.mix(a, b, fac), n.ramp(x, [(0, '#..'), (1, '#..')]), n.math('MULTIPLY', a, b) ... each gives a socket"""
    def __init__(s, m): s.m = m; s.t = m.node_tree; s.k = s.t.nodes; s.l = s.t.links; s._o = None
    def new(s, kind, **p):
        n = s.k.new(kind)
        for k, v in p.items(): setattr(n, k, v)
        return n
    def put(s, sock, v):
        if v is None: return
        if isinstance(v, bpy.types.NodeSocket): s.l.new(v, sock)
        elif isinstance(v, str): sock.default_value = rgb(v)
        elif isinstance(v, (tuple, list)) and hasattr(sock.default_value, '__len__'): sock.default_value = tuple(v) + (1.0,) * (len(sock.default_value) - len(v))
        else: sock.default_value = v
    def obj(s):
        """where on the thing (its own metres)"""
        if not s._o: s._o = s.new('ShaderNodeTexCoord')
        return s._o.outputs['Object']
    def uv(s): return s.new('ShaderNodeUVMap', uv_map='src').outputs[0]
    def xyz(s, v=None):
        n = s.new('ShaderNodeSeparateXYZ'); s.put(n.inputs[0], v or s.obj()); return n.outputs[0], n.outputs[1], n.outputs[2]
    def vec(s, x, y, z):
        n = s.new('ShaderNodeCombineXYZ'); [s.put(n.inputs[i], q) for i, q in enumerate((x, y, z))]; return n.outputs[0]
    def scale(s, v, k):
        n = s.new('ShaderNodeVectorMath', operation='MULTIPLY'); s.put(n.inputs[0], v); s.put(n.inputs[1], (k, k, k) if not isinstance(k, (tuple, list)) else tuple(k)); return n.outputs[0]
    def noise(s, size, detail=4, rough=0.55, at=None, distort=0.0):
        """soft random 0..1; size: how big its lumps are, in METRES"""
        n = s.new('ShaderNodeTexNoise'); s.put(n.inputs['Vector'], at or s.obj()); n.inputs['Scale'].default_value = 1 / size; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = distort
        return n.outputs[0]
    def voronoi(s, size, feature='F1', at=None, rand=1.0, out='Distance'):
        n = s.new('ShaderNodeTexVoronoi', feature=feature); s.put(n.inputs['Vector'], at or s.obj()); n.inputs['Scale'].default_value = 1 / size; n.inputs['Randomness'].default_value = rand
        return n.outputs[out]
    def wave(s, size, axis='X', distort=0.0, detail=2, at=None, rings=False, prof='SIN'):
        n = s.new('ShaderNodeTexWave', wave_type='RINGS' if rings else 'BANDS', wave_profile=prof); setattr(n, 'rings_direction' if rings else 'bands_direction', axis); s.put(n.inputs['Vector'], at or s.obj()); n.inputs['Scale'].default_value = 0.314159 / size; n.inputs['Distortion'].default_value = distort; n.inputs['Detail'].default_value = detail
        return n.outputs[1]
    def math(s, op, a, b=None, c=None):
        n = s.new('ShaderNodeMath', operation=op); [s.put(n.inputs[i], q) for i, q in enumerate((a, b, c)) if q is not None]; return n.outputs[0]
    def mul(s, a, b): return s.math('MULTIPLY', a, b)
    def add(s, a, b): return s.math('ADD', a, b)
    def map(s, x, a, b, c=0.0, d=1.0, smooth=True):
        """x from a..b to c..d (held at the ends)"""
        n = s.new('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR'); n.clamp = True; [s.put(n.inputs[i], q) for i, q in enumerate((x, a, b, c, d))]; return n.outputs[0]
    def ramp(s, x, stops):
        n = s.new('ShaderNodeValToRGB'); e = n.color_ramp.elements; s.put(n.inputs[0], x)
        while len(e) < len(stops): e.new(0.5)
        for q, (p, c) in zip(e, sorted(stops, key=lambda z: z[0])): q.position = p; q.color = rgb(c) if isinstance(c, (str, tuple)) else (c, c, c, 1)
        return n.outputs[0]
    def mix(s, a, b, f=0.5, blend='MIX'):
        n = s.new('ShaderNodeMix', data_type='RGBA', blend_type=blend); s.put(n.inputs['Factor'], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def img(s, path, uv=None, ext='EXTEND'):
        """a picture: gives (colour, how solid it is)"""
        n = s.new('ShaderNodeTexImage', extension=ext, interpolation='Cubic'); n.image = bpy.data.images.load(path, check_existing=True); s.put(n.inputs[0], uv or s.uv()); return n.outputs[0], n.outputs[1]
    def bump(s, h, depth, prev=None):
        """a height 0..1 -> bumps `depth` metres deep (for mat(bump=...)); prev: more bumps under them"""
        n = s.new('ShaderNodeBump'); n.inputs['Strength'].default_value = 1; n.inputs['Distance'].default_value = depth; s.put(n.inputs['Height'], h)
        if prev: s.l.new(prev, n.inputs['Normal'])
        return n.outputs[0]


def mat(name, col='#cccccc', gloss=0.2, metal=False, bump=None, texel=1.0, glass=None, make=None):
    """A material. col: a colour; or make=lambda n: dict(col=socket, gloss=socket, bump=n.bump(...)) to build it out of n's nodes (see N).
    gloss: 0 matt (cloth, bread) .. 0.35 skin, wood .. 0.6 plastic, wet .. 0.9 polished, glazed. metal=True: foil, chrome, gold (it reflects in its own colour).
    texel: this bit gets a sharper share of the picture (2 for a label with writing on it).
    glass=(colour, how solid 0..1): clear glass or plastic, drawn see-through in the game: no picture on it, so nothing else about it counts."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; n = N(m); n.k.clear(); o = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); n.l.new(b.outputs[0], o.inputs[0])
    d = dict(col=col, gloss=gloss, metal=metal, bump=bump)
    if make: d.update({k: v for k, v in make(n).items() if v is not None})
    ca = n.new('ShaderNodeEmission'); ca.name = 'ALBEDO'; n.put(ca.inputs[0], d['col'])
    cg = n.new('ShaderNodeEmission'); cg.name = 'GLOSS'; g = n.math('MULTIPLY', d['gloss'], 0.45) if not d['metal'] else n.math('ADD', n.math('MULTIPLY', d['gloss'], 0.45), 0.55); n.l.new(g, cg.inputs[0])
    w = n.new('ShaderNodeBsdfDiffuse'); w.name = 'AO'; w.inputs[0].default_value = (1, 1, 1, 1)
    n.put(b.inputs['Base Color'], d['col']); n.l.new(n.math('SUBTRACT', 1.0, n.math('MULTIPLY', d['gloss'], 0.9)), b.inputs['Roughness']); b.inputs['Metallic'].default_value = 1.0 if d['metal'] else 0.0
    if d['bump']: n.l.new(d['bump'], b.inputs['Normal']); n.l.new(d['bump'], w.inputs['Normal'])
    m['texel'] = float(texel)
    if glass: m['glass'] = list(rgb(glass[0])[:3]) + [float(glass[1])]; b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = 0.02; b.inputs['Base Color'].default_value = tuple(x ** 0.5 for x in rgb(glass[0])[:3]) + (1,); b.inputs['IOR'].default_value = 1.2
    return m


# ------------------------------------------------------------------ pictures (labels), drawn as SVG
def svg(name, w, h, body):
    """draw a label: `body` is SVG drawn on a w x h page (text with font-family, textPath for curves, gradients: anything a browser can). Gives the PNG's path. Kept, so it's only drawn when it changes.
    Fonts: Fredoka, Oswald, Playfair Display, Great Vibes, Pacifico, Anton, Lobster, Montserrat, Bebas Neue, Dancing Script, Cinzel, Archivo Black, Kaushan Script, Libre Baskerville, Rubik; Arial-like: Liberation Sans."""
    f = os.path.join(WORK, 'lab', f'{name}_{hashlib.sha1((body + str((w, h))).encode()).hexdigest()[:10]}.png')
    if not os.path.exists(f):
        css = os.path.join(WORK, 'fonts/fonts.css'); j = f + '.json'; json.dump([dict(out=f, w=w, h=h, svg=body, css=open(css).read() if os.path.exists(css) else '')], open(j, 'w'))
        env = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()); subprocess.run(['node', os.path.join(HERE, 'svg.cjs'), j], check=True, env=env); os.unlink(j)
    os.utime(f); return f      # (its date's when it was last used: which labels a job on another computer needs)


# ------------------------------------------------------------------ shapes. Every one gives an object; o.lo is its light version (None: made by thinning it out)
LOW = {}      # (object name -> its light version, or 'same')
def _link(me, name, m, smooth=40, lo=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    for x in (m if isinstance(m, (list, tuple)) else [m]):
        if x: me.materials.append(x)
    if smooth is not None: shade(o, smooth)
    if lo is not None: LOW[o.name] = lo
    return o
def shade(o, angle=40):
    """smooth, but edges sharper than angle stay crisp"""
    for p in o.data.polygons: p.use_smooth = True
    if angle < 180: o.data.set_sharp_from_angle(angle=math.radians(angle))
    return o
def mesh(name, verts, faces, m, smooth=40, uv=None, lo=None):
    """from its points and faces (uv: a list of (u, v), one for each corner of each face in order: for a label)"""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], [tuple(int(i) for i in f) for f in faces]); me.update()
    if uv is not None: l = me.uv_layers.new(name='src'); l.data.foreach_set('uv', np.asarray(uv, 'f').ravel())
    return _link(me, name, m, smooth, lo)
def _drop(o):
    """(its own light copy, if the shape came with one: it's not wanted, and left lying there it'd be taken for another real part)"""
    q = LOW.get(o.name)
    if q and not isinstance(q, str): bpy.data.objects.remove(q)
def same(o):
    """this part's already light enough: use it as it is (a box, a few big faces)"""
    _drop(o); LOW[o.name] = 'same'; return o
def onto(*L):
    """small raised detail (veins, stitching, a badge, seeds, raised letters): only on the detailed model, baked on to whatever's under it, no triangles of its own.
    (If it stands up more than about 2% of the thing's size, give @thing a bigger cage=, in metres.)"""
    for o in L: _drop(o); LOW[o.name] = 'none'
    return L[0] if len(L) == 1 else L
def place(o, at=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    """move it (rot in degrees), for good, and its light version with it"""
    s = (scale,) * 3 if isinstance(scale, (int, float)) else scale; M = Matrix.LocRotScale(Vector(at), Euler([math.radians(r) for r in rot]), Vector(s))
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str): q.data.transform(M); q.data.update()
    return o
def warp(o, fn):
    """bend it: fn(P: n x 3 numpy array) -> the new points (its light version too)"""
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str): P = pts(q); setpts(q, fn(P))
    return o
def pts(o): a = np.empty(len(o.data.vertices) * 3, 'f'); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3).astype('f8')
def setpts(o, P): o.data.vertices.foreach_set('co', np.asarray(P, 'f').ravel()); o.data.update()
def normals(o): a = np.empty(len(o.data.vertices) * 3, 'f'); o.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3).astype('f8')
def puff(o, fn):
    """push each point out along its normal by fn(P, normals) metres (the detailed one only: it's baked on to the light one)"""
    P, K = pts(o), normals(o); setpts(o, P + K * np.asarray(fn(P, K)).reshape(-1, 1)); return o

def lathe(name, prof, m, seg=96, lo=24, smooth=35, mats=None, uv=True, squash=None):
    """turned like a pot: prof = [(radius, z), ...] from the bottom up (start and end at radius 0 to close it). lo: how many round on the light one (None: 'same').
    mats: a material for each band, by number in m (a list). uv: a label can go round it: u 0..1 all the way round, the middle (0.5) at the FRONT, v 0..1 up its height. squash=(x, y): an oval."""
    def make(n, nm):
        V, F, U, MI = [], [], [], []; z0, z1 = min(p[1] for p in prof), max(p[1] for p in prof); R = len(prof)
        ring = []
        for r, z in prof:
            if r < 1e-6: ring.append([len(V)] * (n + 1)); V.append((0, 0, z))
            else: at = len(V); ring.append([at + i % n for i in range(n + 1)]); V += [(math.sin(i / n * TAU - math.pi) * r * (squash[0] if squash else 1), -math.cos(i / n * TAU - math.pi) * r * (squash[1] if squash else 1), z) for i in range(n)]
        vv = lambda z: (z - z0) / max(1e-9, z1 - z0)
        for k in range(R - 1):
            for i in range(n):
                a, b, c, d = ring[k][i], ring[k][i + 1], ring[k + 1][i + 1], ring[k + 1][i]; ua, ub = i / n, (i + 1) / n; q = [(a, ua, k), (b, ub, k), (c, ub, k + 1), (d, ua, k + 1)]; f = []
                for t in q:
                    if t[0] not in [x[0] for x in f]: f.append(t)
                if len(f) > 2: F.append([t[0] for t in f]); U += [(t[1], vv(prof[t[2]][1])) for t in f]; MI.append(mats[k] if mats else 0)
        o = mesh(nm, V, F, m, None, U); o.data.polygons.foreach_set('material_index', MI); shade(o, smooth); return o
    o = make(seg, name)
    if lo: LOW[o.name] = make(lo, name + '_lo')
    else: LOW[o.name] = 'same'
    return o
def curve(P, n=8):
    """a smooth line through the points P, n steps between each (any number of numbers each): for profiles and tubes"""
    P = [np.asarray(p, 'f8') for p in P]; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for k in range(n): t = k / n; out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(p) for p in out] + [tuple(P[-1])]
def box(name, size, m, at=(0, 0, 0), rot=(0, 0, 0), r=0.0, seg=4, lo=1, taper=None):
    """a box, its middle at `at`, its edges rounded to r (seg steps; lo steps on the light one). taper=(x, y): how big its top is beside its bottom"""
    def make(sg, nm):
        me = bpy.data.meshes.new(nm); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=size, verts=b.verts)
        if taper:
            for v in b.verts:
                if v.co.z > 0: v.co.x *= taper[0]; v.co.y *= taper[1]
        if r > 0 and sg > 0: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(r, min(size) * 0.499), segments=sg, profile=0.5, affect='EDGES', clamp_overlap=True)
        l = b.loops.layers.uv.new('src')
        for f in b.faces:
            n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
            for lp in f.loops: c = lp.vert.co; x, y, z = c.x / size[0] + 0.5, c.y / size[1] + 0.5, c.z / size[2] + 0.5; lp[l].uv = (x, z) if ax == 1 and n.y < 0 else (1 - x, z) if ax == 1 else (y, z) if ax == 0 and n.x > 0 else (1 - y, z) if ax == 0 else (x, y) if n.z > 0 else (x, 1 - y)
        b.to_mesh(me); b.free(); return _link(me, nm, m, 40)
    o = make(seg, name); LOW[o.name] = make(lo, name + '_lo') if r > 0 else 'same'; return place(o, at, rot)
def cyl(name, r0, r1, h, m, at=(0, 0, 0), rot=(0, 0, 0), seg=64, lo=16, bevel=0.0):
    """a cylinder or cone standing on z = 0 before it's moved (r0 at the bottom, r1 at the top), its rims rounded by bevel"""
    b = min(bevel, h * 0.49, max(r0, r1) * 0.49); P = [(0, 0)] + ([(r0 - b, 0), (r0 - b * 0.3, b * 0.3), (r0, b)] if b and r0 > b else [(r0, 0)]) + ([(r1, h - b), (r1 - b * 0.3, h - b * 0.3), (r1 - b, h)] if b and r1 > b else [(r1, h)]) + [(0, h)]
    return place(lathe(name, P, m, seg, lo), at, rot)
def ball(name, r, m, at=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), sub=4, lo=2):
    def make(k, nm): me = bpy.data.meshes.new(nm); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=k, radius=r); b.to_mesh(me); b.free(); return _link(me, nm, m, 180)
    o = make(sub, name); LOW[o.name] = make(lo, name + '_lo'); return place(o, at, rot, scale)
def torus(name, R, r, m, at=(0, 0, 0), rot=(0, 0, 0), seg=64, side=16, lo=(20, 6), arc=360):
    """a ring lying flat (its hole up z) before it's turned"""
    def make(a, b, nm):
        P = [(math.cos(i / a * math.radians(arc)) * R, math.sin(i / a * math.radians(arc)) * R, 0) for i in range(a + (arc < 360))]; return _tube(nm, P, [r] * len(P), m, b, arc >= 360)
    o = make(seg, side, name); LOW[o.name] = make(lo[0], lo[1], name + '_lo'); return place(o, at, rot)
def _tube(nm, P, R, m, side, closed=False, flat=None, caps=True):
    P = [Vector(p) for p in P]; n = len(P); V, F, U = [], [], []; up = None; L = 0
    for i, p in enumerate(P):
        d = ((P[(i + 1) % n] if closed or i < n - 1 else p) - (P[i - 1] if closed or i > 0 else p)).normalized()
        if up is None: up = d.orthogonal().normalized() if abs(d.z) > 0.95 else (Vector((0, 0, 1)) - d * d.z).normalized()
        up = (up - d * up.dot(d)); up = up.normalized() if up.length > 1e-6 else d.orthogonal().normalized(); s = d.cross(up)
        for k in range(side): a = k / side * TAU; V.append(p + (s * math.cos(a) + up * math.sin(a) * (flat or 1)) * R[i])
    for i in range(n if closed else n - 1):
        for k in range(side): a, b, c, d = i * side + k, i * side + (k + 1) % side, ((i + 1) % n) * side + (k + 1) % side, ((i + 1) % n) * side + k; F.append((d, c, b, a)); U += [((i + 1) / n, k / side), ((i + 1) / n, (k + 1) / side), (i / n, (k + 1) / side), (i / n, k / side)]
    if not closed and caps:
        for q in (list(range(side)), [(n - 1) * side + k for k in range(side)][::-1]): F.append(q); U += [(0, 0)] * side
    return mesh(nm, V, F, m, 60, U)
def tube(name, P, r, m, side=16, lo=6, n=6, lon=2, closed=False, flat=None, caps=True):
    """a pipe, a wire, a handle, a stalk through the points P (smoothed). r: one radius, or one for each point. flat: how thick it is beside its width (a strap: 0.2)"""
    rr = [r] * len(P) if isinstance(r, (int, float)) else list(r); Q = [tuple(p) + (q,) for p, q in zip(P, rr)]
    def make(k, s, nm): C = curve(Q + ([Q[0]] if closed else []), k); C = C[:-1] if closed else C; return _tube(nm, [c[:3] for c in C], [max(1e-5, c[3]) for c in C], m, s, closed, flat, caps)
    o = make(n, side, name); LOW[o.name] = make(lon, lo, name + '_lo'); return o
def slab(name, outline, depth, m, at=(0, 0, 0), rot=(0, 0, 0), bevel=0.0, seg=3, lo=1, holes=()):
    """a flat shape (outline: points (x, z), as you'd see it from the front), `depth` thick front to back, its middle at `at`; holes: more outlines cut out of it. UV: the picture's stretched over its front (0..1 across its width and height)"""
    X = [p[0] for p in outline]; Z = [p[1] for p in outline]; x0, x1, z0, z1 = min(X), max(X), min(Z), max(Z)
    def make(sg, nm):
        cu = bpy.data.curves.new(nm, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(0, depth / 2 - (bevel if sg else 0)); cu.bevel_depth = bevel if sg else 0; cu.bevel_resolution = max(0, sg - 1); cu.offset = -bevel if sg else 0
        for ln in (outline, *holes): s = cu.splines.new('POLY'); s.points.add(len(ln) - 1); s.use_cyclic_u = True; [setattr(p, 'co', (*q, 0, 1)) for p, q in zip(s.points, ln)]
        t = bpy.data.objects.new(nm, cu); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear()
        for l in list(me.uv_layers): me.uv_layers.remove(l)
        me.transform(Matrix.Rotation(math.pi / 2, 4, 'X')); l = me.uv_layers.new(name='src'); vi = [lp.vertex_index for lp in me.loops]; l.data.foreach_set('uv', np.array([((me.vertices[i].co.x - x0) / (x1 - x0), (me.vertices[i].co.z - z0) / (z1 - z0)) for i in vi], 'f').ravel())
        b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6); b.to_mesh(me); b.free(); me.name = nm; return _link(me, nm, m, 35)
    o = make(seg, name); LOW[o.name] = make(lo, name + '_lo') if bevel else 'same'; return place(o, at, rot)
def ribbon(name, P, w, m, up=None, n=8, lon=3, thick=0.0006):
    """a strip of tape / ribbon / strap through the points P, w wide (across `up`, a direction or one for each point; None: across y)"""
    U3 = up if up and hasattr(up[0], '__len__') else [up or (0, 1, 0)] * len(P); Q = [tuple(p) + tuple(u) for p, u in zip(P, U3)]
    def make(k, nm):
        C = curve(Q, k); V, F, U = [], [], []; L = [0.0]
        for i in range(1, len(C)): L.append(L[-1] + math.dist(C[i][:3], C[i - 1][:3]))
        for i, c in enumerate(C):
            p = Vector(c[:3]); u = Vector(c[3:]).normalized(); d = Vector(C[min(i + 1, len(C) - 1)][:3]) - Vector(C[max(i - 1, 0)][:3]); t = d.cross(u).normalized() * thick / 2; V += [p - u * w / 2 - t, p + u * w / 2 - t, p + u * w / 2 + t, p - u * w / 2 + t]
        for i in range(len(C) - 1):
            a, b = i * 4, i * 4 + 4
            for j, k2 in ((0, 1), (1, 2), (2, 3), (3, 0)): F.append((a + j, a + k2, b + k2, b + j)); q = {0: 0, 1: 1, 2: 1, 3: 0}; U += [(L[i] / L[-1], q[j]), (L[i] / L[-1], q[k2]), (L[i + 1] / L[-1], q[k2]), (L[i + 1] / L[-1], q[j])]
        F += [(3, 2, 1, 0), tuple(len(V) - 4 + j for j in range(4))]; U += [(0, 0)] * 8; return mesh(nm, V, F, m, 40, U)
    o = make(n, name); LOW[o.name] = make(lon, name + '_lo'); return o
def grid(name, fn, nu, nv, m, lo=None, smooth=60, wrap=False):
    """a sheet: fn(u, v) (numpy arrays 0..1) -> x, y, z. wrap: u joins up with itself. lo=(nu, nv) of the light one (None: thinned out)"""
    def make(a, b, nm):
        U, V = np.meshgrid(np.linspace(0, 1, a + 1), np.linspace(0, 1, b + 1)); X, Y, Z = fn(U, V); P = np.stack([np.broadcast_to(np.asarray(q, 'f8'), U.shape) for q in (X, Y, Z)], -1).reshape(-1, 3); F, UV = [], []
        for j in range(b):
            for i in range(a): q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; F.append([y * (a + 1) + (x % a if wrap else x) for x, y in q]); UV += [(x / a, y / b) for x, y in q]
        return mesh(nm, P, F, m, smooth, UV)
    o = make(nu, nv, name)
    if lo: LOW[o.name] = make(*lo, name + '_lo')
    return o
def text(name, s, size, depth, m, at=(0, 0, 0), rot=(90, 0, 0), font=None, bevel=0.0):
    """raised letters, facing the front"""
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = s; cu.size = size; cu.extrude = depth; cu.bevel_depth = bevel; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    if font: cu.font = bpy.data.fonts.load(font)
    t = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear(); return place(_link(me, name, m, 40), at, rot)


# ---- soft, melted-together shapes (a gnome, a turkey, a coat): each piece is a distance, joined smoothly, then a skin's put over the lot
class S:
    """pieces for sdf(): each takes the points P (n x 3) and gives how far off each one is (inside: minus). Vectors in metres; k in join() is how far the pieces melt into each other"""
    ball = staticmethod(lambda P, c, r: np.linalg.norm(P - np.asarray(c), axis=1) - r)
    @staticmethod
    def egg(P, c, r, rot=(0, 0, 0)):
        q = P - np.asarray(c); q = q @ np.array(Euler([math.radians(a) for a in rot]).to_matrix()); r = np.asarray(r, 'f8'); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
    @staticmethod
    def rod(P, a, b, r0, r1=None):
        """a sausage from a to b, r0 thick at a and r1 at b"""
        a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); r1 = r0 if r1 is None else r1; d = b - a; h = np.clip(((P - a) @ d) / max(1e-12, d @ d), 0, 1); return np.linalg.norm(P - a - h[:, None] * d, axis=1) - (r0 + (r1 - r0) * h)
    @staticmethod
    def path(P, pts, r):
        """a rod through several points (r: one radius, or one each)"""
        rr = [r] * len(pts) if isinstance(r, (int, float)) else r; d = np.full(len(P), 1e9)
        for i in range(len(pts) - 1): d = np.minimum(d, S.rod(P, pts[i], pts[i + 1], rr[i], rr[i + 1]))
        return d
    @staticmethod
    def box(P, c, half, r=0.0, rot=(0, 0, 0)):
        q = np.abs((P - np.asarray(c)) @ np.array(Euler([math.radians(a) for a in rot]).to_matrix())) - (np.asarray(half) - r); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    @staticmethod
    def join(k, *D):
        o = D[0]
        for d in D[1:]: h = np.clip(0.5 + 0.5 * (d - o) / k, 0, 1); o = d * (1 - h) + o * h - k * h * (1 - h)
        return o
    @staticmethod
    def cut(k, a, b):
        """a with b taken out of it"""
        h = np.clip(0.5 - 0.5 * (a + b) / k, 0, 1); return a * (1 - h) - b * h + k * h * (1 - h)
def sdf(name, fn, lo, hi, m, res=90, k=None, tris=None, smooth=180):
    """a skin over fn(P) -> [distance of each piece] (one array, or a list: then piece i wears m[i], and they're joined over k metres).
    lo, hi: the corners of the box it's in; res: how many steps along its longest side (90 quick, 160 fine). tris: how many the light one gets of it"""
    from skimage.measure import marching_cubes
    lo, hi = np.asarray(lo, 'f8'), np.asarray(hi, 'f8'); h = (hi - lo).max() / res; nn = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(nn[i]) * h for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    many = lambda P: (lambda q: q if isinstance(q, (list, tuple)) else [q])(fn(P)); D = many(G); d = S.join(k or h * 2, *D) if len(D) > 1 else D[0]
    V, F, _, _ = marching_cubes(d.reshape(nn), 0.0, spacing=(h, h, h)); V = V + lo; o = mesh(name, V, F, m, smooth)
    if len(D) > 1 and isinstance(m, (list, tuple)) and len(m) > 1:
        C = V[F].mean(1); w = np.argmin(np.stack(many(C)), 0); mi = np.minimum(w, len(m) - 1).astype(np.int32); o.data.polygons.foreach_set('material_index', mi)
    if tris: o['tris'] = tris
    return o


# ---- random bumps, the same every time
def noise(P, size, seed=0, octaves=3):
    """soft random -1..1 at each point (n x 3); size: how big its lumps are, in metres"""
    out = np.zeros(len(P)); amp, tot = 1.0, 0.0
    for o in range(octaves):
        q = P / size * 2 ** o + seed * 17.13 + o * 5.7; i = np.floor(q).astype(np.int64); f = q - i; u = f * f * f * (f * (f * 6 - 15) + 10); n = 0
        for c in range(8):
            d = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); g = i + d; H = (g[:, 0] * 374761393 + g[:, 1] * 668265263 + g[:, 2] * 2147483647 + seed * 974711) & 0xffffffff; H = ((H ^ (H >> 13)) * 1274126177) & 0xffffffff; H = (H ^ (H >> 16))
            a = (H & 0xffff) / 65535 * TAU; b = ((H >> 16) & 0xffff) / 65535 * 2 - 1; s = np.sqrt(1 - b * b); e = f - d; n = n + (np.where(d[0], u[:, 0], 1 - u[:, 0]) * np.where(d[1], u[:, 1], 1 - u[:, 1]) * np.where(d[2], u[:, 2], 1 - u[:, 2])) * (s * np.cos(a) * e[:, 0] + s * np.sin(a) * e[:, 1] + b * e[:, 2])
        out += n * amp * 1.6; tot += amp; amp *= 0.5
    return out / tot
def scatter(o, n, seed=1, where=None):
    """n random (point, normal) on it, evenly spread (where(P, N) -> True to keep), for herbs, currants, pins"""
    me = o.data; me.calc_loop_triangles(); T = np.array([t.vertices[:] for t in me.loop_triangles]); P = pts(o); A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; K = np.cross(B - A, C - A); a = np.linalg.norm(K, axis=1); g = np.random.default_rng(seed); out = []
    for _ in range(40):
        i = g.choice(len(T), n * 4, p=a / a.sum()); u, v = g.random(n * 4), g.random(n * 4); f = u + v > 1; u, v = np.where(f, 1 - u, u), np.where(f, 1 - v, v); Q = A[i] + (B[i] - A[i]) * u[:, None] + (C[i] - A[i]) * v[:, None]; M = K[i] / np.maximum(a[i], 1e-12)[:, None]
        for q, k in zip(Q, M):
            if where is None or where(q, k): out.append((Vector(q), Vector(k)))
            if len(out) >= n: return out
    return out
def upto(k, spin=0.0):
    """the turn (degrees) that stands a thing's z up along the direction k: place(o, at, upto(normal))"""
    q = Vector(k).to_track_quat('Z', 'Y') @ Euler((0, 0, spin)).to_quaternion(); return tuple(math.degrees(a) for a in q.to_euler())


# ------------------------------------------------------------------ putting it together, baking it, and a picture of it beside the photo
def _outward(o):
    """a closed shape that's inside out: turned the right way round"""
    b = bmesh.new(); b.from_mesh(o.data)
    if b.faces and not any(e.is_boundary for e in b.edges) and b.calc_volume(signed=True) < 0: bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(o.data)
    b.free()
def _tris(me): me.calc_loop_triangles(); return len(me.loop_triangles)
def _dup(o, nm): q = o.copy(); q.data = o.data.copy(); q.name = nm; bpy.context.scene.collection.objects.link(q); return q
def _apply(o):
    if not o.modifiers: return
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
def _join(L, nm):
    if not L: return None
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    L[0].name = nm; return L[0]
def _surface(name, on):
    """every material shows its ALBEDO / GLOSS / AO instead of itself (None: itself again)"""
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('glass') is not None: continue
        k = m.node_tree.nodes; o = next(n for n in k if n.type == 'OUTPUT_MATERIAL'); s = k.get(on) if on else next((n for n in k if n.type == 'BSDF_PRINCIPLED'), None)
        if s: m.node_tree.links.new(s.outputs[0], o.inputs[0])
def _scene():
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', '2')); s.view_settings.view_transform = 'Standard'; s.cycles.max_bounces = 3; s.cycles.use_denoising = False
    if not s.world: s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True; b = s.world.node_tree.nodes.get('Background') or s.world.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (1, 1, 1, 1); b.inputs[1].default_value = 1; return s
def finish(T, quick=False):
    t0 = time.time(); s = _scene(); bpy.context.view_layer.update(); lows = {q.name for q in LOW.values() if not isinstance(q, str)}; parts = [o for o in s.collection.objects if o.type == 'MESH' and o.name not in lows]
    for o in parts: _apply(o)
    for o in s.collection.objects:
        if o.type == 'MESH': _outward(o)
    # stood on the floor, its middle at x = y = 0
    P = np.concatenate([pts(o) for o in parts]); lo, hi = P.min(0), P.max(0); c = T.get('origin'); shift = -np.array(c) if c is not None else -np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]); M = Matrix.Translation(shift)
    for o in s.collection.objects:
        if o.type == 'MESH': o.data.transform(M)
    size = hi - lo; big = float(size.max()); isglass = lambda o: any(m and m.get('glass') is not None for m in o.data.materials); solid = [o for o in parts if not isglass(o)]; glass = [o for o in parts if isglass(o)]
    if quick:
        view(T, None, None, None, solid, glass, None, big, size, None, None); print(f"{T['id']:16s} QUICK: {sum(_tris(o.data) for o in parts)} detailed tris, {size[0] * 100:.1f} x {size[1] * 100:.1f} x {size[2] * 100:.1f} cm high; {time.time() - t0:.0f} s", flush=True); return
    # the light one: parts that are light already as they are; ones with a light version of their own; the rest thinned out, sharing what's left of the triangles
    selfs, his, los = [], [], []; used = 0
    for o in solid:
        l = LOW.get(o.name)
        if l == 'same': selfs.append(_dup(o, 'S_' + o.name)); used += _tris(o.data)
        elif l == 'none': his.append(o)
        elif l: his.append(o); los.append(l); used += _tris(l.data)
    rest = [o for o in solid if LOW.get(o.name) is None]; free = max(120, T['tris'] - used); area = {o.name: max(1e-9, sum(p.area for p in o.data.polygons)) for o in rest if 'tris' not in o}; tot = sum(area.values()) or 1
    for o in rest:
        q = _dup(o, 'L_' + o.name); want = o['tris'] if 'tris' in o else max(24, free * area[o.name] / tot); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=big * 1e-5); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(q.data); b.free(); have = _tris(q.data)
        if have > want: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = want / have; d.use_collapse_triangulate = True; bpy.context.view_layer.update(); _apply(q); shade(q, o.get('smooth', 60))
        his.append(o); los.append(q)
    for q in los + selfs:
        q.hide_render = False
        a = q.data.attributes.new('grp', 'INT', 'FACE'); a.data.foreach_set('value', [1 if q in los else 0] * len(q.data.polygons))
    L = _join(los + selfs, 'LOW'); b = bmesh.new(); b.from_mesh(L.data); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(L.data); b.free()
    # unwrapped: evenly, but with more of the picture for the bits that need it (texel)
    me = L.data; uv = me.uv_layers.new(name='bake'); me.uv_layers.active = uv; uv.active_render = False; bpy.ops.object.select_all(action='DESELECT'); L.select_set(True); bpy.context.view_layer.objects.active = L
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(T.get('unwrap', 62)), island_margin=0.0, area_weight=0.6, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    tx = [float(m.get('texel', 1)) if m else 1.0 for m in me.materials]
    if len(set(tx)) > 1: bpy.ops.object.mode_set(mode='OBJECT'); _boost(me, tx); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    # (fitted by their boxes: following every outline took nine tenths of the time and filled hardly any more of the picture)
    # (packed wearing nothing: Blender squashes the lot to suit the shape of whatever label the first face wears)
    bpy.ops.object.mode_set(mode='OBJECT'); own = list(me.materials); plain = bpy.data.materials.new('_plain')
    for i in range(len(own)): me.materials[i] = plain
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=2.5 / T['tex'], margin_method='FRACTION', shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    for i, q in enumerate(own): me.materials[i] = q
    # baked
    ss = T.get('ss', 1); sz = T['tex'] * ss; img = {}; cage = T['cage'] or big * 0.02; halves = []
    for g in (0, 1):
        if not any(d.value == g for d in L.data.attributes['grp'].data): continue
        q = _dup(L, f'B{g}'); b = bmesh.new(); b.from_mesh(q.data); at = b.faces.layers.int['grp']; bmesh.ops.delete(b, geom=[f for f in b.faces if f[at] != g], context='FACES'); b.to_mesh(q.data); b.free(); halves.append((g, q))
    L.hide_render = True
    for o in glass: o.hide_render = True
    for o in solid: o.hide_render = LOW.get(o.name) == 'same'      # (those are baked from themselves)
    HI = _join([_dup(o, 'H_' + o.name) for o in his], 'HIGH') if his else None
    for o in his: o.hide_render = True
    for kind, smp in (('ALBEDO', 4), ('GLOSS', 2), ('AO', int(os.environ.get('AO', '48' if ss == 1 else '32'))), ('NORMAL', 4)):
        im = bpy.data.images.new(kind, sz, sz, alpha=True, float_buffer=True, is_data=True); im.generated_color = (0, 0, 0, 0); im.colorspace_settings.name = 'Non-Color'; img[kind] = im; _surface(kind, None if kind == 'NORMAL' else kind); s.cycles.samples = smp
        for g, q in halves:
            q.hide_render = False
            q.data.uv_layers.active = q.data.uv_layers['bake']
            if g == 1: q.data.materials.clear(); bm = bpy.data.materials.get('_t') or bpy.data.materials.new('_t'); bm.use_nodes = True; q.data.materials.append(bm)
            for m in q.data.materials:
                k = m.node_tree.nodes; n = k.get('_bake') or k.new('ShaderNodeTexImage'); n.name = '_bake'; n.image = im; k.active = n
                for z in k: z.select = z == n
            bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); bpy.context.view_layer.objects.active = q
            if g == 1: HI.select_set(True); HI.hide_render = False
            elif HI: HI.hide_render = False
            for _, z in halves:
                if z is not q: z.hide_render = g == 0      # (the plain parts still cast their shadow on the baked ones)
            kw = dict(margin=6 * ss, margin_type='EXTEND', use_clear=False, uv_layer='bake', use_selected_to_active=g == 1, cage_extrusion=cage if g == 1 else 0, max_ray_distance=0 if g == 0 else cage * 2.5)
            try:
                if kind in ('ALBEDO', 'GLOSS'): bpy.ops.object.bake(type='EMIT', **kw)
                elif kind == 'AO': bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, **kw)
                else: bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', **kw)
            except RuntimeError as e: print('BAKE', T['id'], kind, e)
    px = {k: np.array(i.pixels[:], 'f4').reshape(sz, sz, 4)[::-1] for k, i in img.items()}; ok = (px['ALBEDO'][..., 3] > 0.5) & (px['AO'][..., 0] > 0.02)      # (nothing there, or it's looking at the inside of something: painted over from next to it)
    col = px['ALBEDO'][..., :3]; ao = np.clip(px['AO'][..., :1], 0, 1); ao = 1 - (1 - np.clip(ao * 1.04, 0, 1)) * T['ao']; col = col * ao; enc = np.where(col <= 0.0031308, col * 12.92, 1.055 * np.clip(col, 0, None) ** (1 / 2.4) - 0.055)
    nm = px['NORMAL'][..., :3].copy(); bad = px['NORMAL'][..., 3] < 0.5; nm[bad | ~ok] = (0.5, 0.5, 1); gl = np.clip(px['GLOSS'][..., 0], 0, 1); nn = np.stack([nm[..., 0], 1 - nm[..., 1], gl], -1)      # (green the other way: the game's pictures go down the page)
    from PIL import Image
    # (nothing drawn: filled with what's next to it, so nothing dark creeps in at the seams)
    enc, nn = _fill(enc, ok), _fill(nn, ok)
    if ss > 1:      # (brought down to size: the colours as light, the bumps as directions; a dot that's part metal goes whichever way most of it is)
        def down(a): return a.reshape(T['tex'], ss, T['tex'], ss, -1).mean((1, 3))
        lin = np.where(enc <= 0.04045, enc / 12.92, ((np.clip(enc, 0, 1) + 0.055) / 1.055) ** 2.4); v = nn[..., :2] * 2 - 1; v = down(np.concatenate([v, np.sqrt(np.clip(1 - (v ** 2).sum(-1, keepdims=True), 0, 1))], -1)); v /= np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6)
        g = nn[..., 2:]; met = (g > 0.5).astype('f4'); most = down(met) >= 0.5; w = np.where(np.repeat(np.repeat(most, ss, 0), ss, 1), met, 1 - met); g = down(g * w) / np.maximum(down(w), 1e-6); lin = down(lin); sz = T['tex']
        enc = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.clip(lin, 0, None) ** (1 / 2.4) - 0.055); nn = np.concatenate([v[..., :2] * 0.5 + 0.5, g], -1)
        px = {k: down(a) for k, a in px.items()}
    out = os.path.join(WORK, 'out', T['id']); Image.fromarray((np.clip(enc, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_c.png'); Image.fromarray((np.clip(nn, 0, 1) * 255 + 0.5).astype('u1')).save(out + '_n.png')
    # the shapes, for the game: y up, front to +z, the picture's v down the page
    def shape(o, color=False):
        me = o.data; me.calc_loop_triangles(); I = np.array([t.loops[:] for t in me.loop_triangles]).ravel(); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); V = pts(o)[vi][I]; k = np.empty(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', k); K = k.reshape(-1, 3)[I]; A = [V[:, [0, 2, 1]] * (1, 1, -1), K[:, [0, 2, 1]] * (1, 1, -1)]
        if color: mi = np.repeat(np.array([t.material_index for t in me.loop_triangles]), 3); A.append(np.array([list(m['glass']) if m and m.get('glass') is not None else [1, 1, 1, 0.2] for m in me.materials])[mi])
        else: u = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['bake'].data.foreach_get('uv', u); u = u.reshape(-1, 2)[I]; A.append(np.stack([u[:, 0], 1 - u[:, 1]], 1))
        W = np.concatenate(A, 1); Q = np.round(W * ([20000] * 3 + [60] * 3 + [4000] * (W.shape[1] - 6))).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); ordr = np.argsort(first); rk = np.empty_like(ordr); rk[ordr] = np.arange(len(ordr)); return W[first[ordr]].astype('f4'), rk[inv.ravel()].astype('u4')
    D = {}; D['v'], D['i'] = shape(L)
    if glass:
        G = _join([_dup(o, 'G_' + o.name) if not LOW.get(o.name) or isinstance(LOW[o.name], str) else _dup(LOW[o.name], 'G_' + o.name) for o in glass], 'GLASS'); D['gv'], D['gi'] = shape(G, True); G.hide_render = True
    meta = dict(id=T['id'], set=T['set'], tex=sz, size=[round(float(x), 5) for x in (size[0], size[2], size[1])], tris=len(D['i']) // 3, glass=len(D.get('gi', [])) // 3); np.savez_compressed(out + '.npz', meta=json.dumps(meta), **D)
    _surface(None, None); t1 = time.time(); view(T, L, HI, [z for _, z in halves], solid, glass, px, big, size, enc, nn)
    print(f"{T['id']:16s} {meta['tris']} tris + {meta['glass']} glass, {len(D['v'])} points, {sz}px, {size[0] * 100:.1f} x {size[1] * 100:.1f} x {size[2] * 100:.1f} cm high; {t1 - t0:.0f} s + {time.time() - t1:.0f} s for its picture", flush=True)
def _boost(me, tx):
    """each island of the picture grown by how sharp its material wants to be"""
    n = len(me.loops); uv = np.empty(n * 2, 'f'); me.uv_layers['bake'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); vi = np.empty(n, 'i4'); me.loops.foreach_get('vertex_index', vi); par = {}
    def find(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = [(int(v), round(float(u[0]) * 1e5), round(float(u[1]) * 1e5)) for v, u in zip(vi, uv)]
    for p in me.polygons:
        ls = list(p.loop_indices); a = find(key[ls[0]])
        for l in ls[1:]: par[find(key[l])] = a
    G = {}
    for p in me.polygons: G.setdefault(find(key[p.loop_start]), []).append(p)
    for ps in G.values():
        k = max(tx[p.material_index] if p.material_index < len(tx) else 1 for p in ps); L = [l for p in ps for l in p.loop_indices]; c = uv[L].mean(0); uv[L] = c + (uv[L] - c) * k
    me.uv_layers['bake'].data.foreach_set('uv', uv.ravel())
def _fill(a, alpha):
    from scipy.ndimage import distance_transform_edt
    m = alpha < 0.5
    if not m.any() or m.all(): return a
    i = distance_transform_edt(m, return_distances=False, return_indices=True); return a[tuple(i)]
def view(T, L, HI, halves, solid, glass, px, big, size, enc, nn):
    """view/<id>.png: the photo, the detailed model, and the game's model from the front and behind (Blender's idea of it: near enough what the game shows)"""
    from PIL import Image
    if L and not os.environ.get('HI') and not os.environ.get('STUDIO'): return _snap(T, enc, nn)
    s = bpy.context.scene; W = 360; s.render.resolution_x = s.render.resolution_y = W; s.cycles.samples = int(os.environ.get('VIEW', '5')); s.render.film_transparent = False; s.render.image_settings.file_format = 'PNG'; s.cycles.max_bounces = 4 if not glass else 7; s.cycles.transparent_max_bounces = 8
    try: s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.55; s.world.node_tree.nodes['Background'].inputs[0].default_value = (0.93, 0.95, 1, 1)
    for nm, e, sc, at in (('k', 34, 1.0, (-1.3, -1.6, 2.0)), ('f', 9, 1.6, (1.9, -0.9, 0.9)), ('b', 18, 0.8, (0.6, 1.9, 1.6))): l = bpy.data.lights.new(nm, 'AREA'); l.energy = e * big * big; l.size = sc * big; o = bpy.data.objects.new(nm, l); s.collection.objects.link(o); o.location = Vector(at) * big + Vector((0, 0, size[2] / 2)); o.rotation_euler = (Vector((0, 0, size[2] / 2)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    fl = bpy.data.meshes.new('floor'); fl.from_pydata([(-9, -9, -0.0004), (9, -9, -0.0004), (9, 9, -0.0004), (-9, 9, -0.0004)], [], [(0, 1, 2, 3)]); fo = bpy.data.objects.new('floor', fl); s.collection.objects.link(fo); fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.8, 0.8, 0.8, 1); fl.materials.append(fm)
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co; mid = Vector((0, 0, size[2] / 2)); rad = float(np.linalg.norm(size)) / 2
    F = None; shots = []; az, el = T['view']; todo = (('hi', az), ('hi', az + 180))
    if L: F, todo = _final(L, enc, nn), (('hi', az), ('lo', az), ('lo', az + 180)) if os.environ.get('HI') else (('lo', az), ('lo', az + 180))      # (HI=1: the detailed one beside it as well: slow)
    _shots(T, s, W, F, todo, el, solid, glass, fo, co, mid, rad)
def _snap(T, enc, nn, W=420):
    """the same picture in a moment, drawn straight from the file the game gets: front and back (STUDIO=1 for the slow one with soft shadows)"""
    from PIL import Image
    D = np.load(os.path.join(WORK, 'out', T['id'] + '.npz')); az, el = T['view']; pic = Image.new('RGB', (W * 3, W), 'white'); rf = os.path.join(REF, T['ref'] + '.png'); H, Q = enc.shape[:2]; sun = np.array([-0.45, 0.75, 0.55]); sun = sun / np.linalg.norm(sun)
    if os.path.exists(rf): q = Image.open(rf).convert('RGB'); q.thumbnail((W, W)); pic.paste(q, ((W - q.width) // 2, (W - q.height) // 2))
    P = np.concatenate([D[k][:, :3] for k in ('v', 'gv') if k in D]); mid = (P.min(0) + P.max(0)) / 2; rad = float(np.linalg.norm(P.max(0) - P.min(0))) / 2 or 1; N2 = W * 2
    for n, a in enumerate((az, az + 180)):
        a, e = math.radians(a), math.radians(el); f = np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)]); rt = np.cross([0, 1, 0], f); rt = rt / np.linalg.norm(rt); up = np.cross(f, rt); im = np.full((N2, N2, 3), 0.80, 'f4'); im *= np.linspace(1.12, 0.9, N2)[:, None, None]; z = np.full((N2, N2), -1e9, 'f4')
        for k, gl in (('v', False), ('gv', True)):
            if k not in D: continue
            V = D[k]; I = D['i' if k == 'v' else 'gi'].reshape(-1, 3); q = (V[:, :3] - mid) / rad; X = np.stack([(q @ rt * 0.47 + 0.5) * N2, (0.5 - q @ up * 0.47) * N2, q @ f], 1); nv = V[:, 3:6]
            for t in (I if not gl else I[np.argsort((q @ f)[I].mean(1))]):
                A = X[t]; ar = (A[1, 0] - A[0, 0]) * (A[2, 1] - A[0, 1]) - (A[2, 0] - A[0, 0]) * (A[1, 1] - A[0, 1])
                if ar >= -1e-9 and not gl or abs(ar) < 1e-9: continue
                x0, y0 = np.maximum(np.floor(A[:, :2].min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(A[:, :2].max(0)).astype(int) + 1, N2)
                if x1 <= x0 or y1 <= y0: continue
                gx, gy = np.arange(x0, x1) + 0.5, (np.arange(y0, y1) + 0.5)[:, None]; b1 = ((gx - A[0, 0]) * (A[2, 1] - A[0, 1]) - (A[2, 0] - A[0, 0]) * (gy - A[0, 1])) / ar; b2 = ((A[1, 0] - A[0, 0]) * (gy - A[0, 1]) - (gx - A[0, 0]) * (A[1, 1] - A[0, 1])) / ar; b0 = 1 - b1 - b2; d = b0 * A[0, 2] + b1 * A[1, 2] + b2 * A[2, 2]; m = (b0 >= -1e-4) & (b1 >= -1e-4) & (b2 >= -1e-4) & (d > z[y0:y1, x0:x1])
                if not m.any(): continue
                B = np.stack([b0[m], b1[m], b2[m]], 1); nr = B @ nv[t]; nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-6); h = sun + f; h = h / np.linalg.norm(h)
                if gl: c = V[t[0], 6:10]; w = min(0.9, float(c[3])); sp = np.clip(np.abs(nr @ h), 0, 1) ** 60; im[y0:y1, x0:x1][m] = im[y0:y1, x0:x1][m] * (1 - w) + (c[:3] ** (1 / 2.2)) * w + sp[:, None] * 0.7; continue
                uv = np.clip(B @ V[t][:, 6:8], 0, 0.9999); r, c = (uv[:, 1] * H).astype(int), (uv[:, 0] * Q).astype(int); g = nn[r, c, 2]; met = g > 0.5; ro = np.clip(1 - (g - met * 0.55) * 2, 0.05, 1); bp = nn[r, c, :2] * 2 - 1; nr = nr + (rt * bp[:, :1] - up * bp[:, 1:2]) * 0.8; nr /= np.linalg.norm(nr, axis=1, keepdims=True); li = 0.50 + 0.16 * nr[:, 1] + 0.62 * np.clip(nr @ sun, 0, 1); sp = np.clip(nr @ h, 0, 1) ** (4 + 160 * (1 - ro) ** 2) * (1 - ro) * (0.9 + met)
                z[y0:y1, x0:x1][m] = d[m]; im[y0:y1, x0:x1][m] = np.clip(enc[r, c] * np.clip(li, 0, 1.25)[:, None] ** (1 / 1.6), 0, 1) + sp[:, None] * 0.6
        pic.paste(Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1')).resize((W, W), Image.BOX), (W * (n + 1), 0))
    pic.save(os.path.join(WORK, 'view', T['id'] + '.png'))
def _final(L, enc, nn):
    m = bpy.data.materials.new('_final'); m.use_nodes = True; n = N(m); b = n.k['Principled BSDF']; ims = {}
    for k, a, cs in (('c', enc, 'sRGB'), ('g', nn[..., 2:3].repeat(3, 2), 'Non-Color'), ('n', np.stack([nn[..., 0], 1 - nn[..., 1], np.sqrt(np.clip(1 - (nn[..., 0] * 2 - 1) ** 2 - (nn[..., 1] * 2 - 1) ** 2, 0, 1)) * 0.5 + 0.5], -1), 'Non-Color')):
        i = bpy.data.images.new('v' + k, a.shape[1], a.shape[0], alpha=False, is_data=cs != 'sRGB'); i.colorspace_settings.name = cs; i.pixels.foreach_set(np.concatenate([a[::-1], np.ones(a.shape[:2] + (1,))], -1).astype('f4').ravel()); q = n.new('ShaderNodeTexImage'); q.image = i; uvn = n.new('ShaderNodeUVMap', uv_map='bake'); n.l.new(uvn.outputs[0], q.inputs[0]); ims[k] = q.outputs[0]
    n.l.new(ims['c'], b.inputs['Base Color']); g = ims['g']; met = n.math('GREATER_THAN', g, 0.5); n.l.new(met, b.inputs['Metallic']); n.l.new(n.math('SUBTRACT', 1.0, n.math('MULTIPLY', n.math('SUBTRACT', g, n.math('MULTIPLY', met, 0.55)), 2.0)), b.inputs['Roughness']); nmn = n.new('ShaderNodeNormalMap', uv_map='bake'); n.l.new(ims['n'], nmn.inputs['Color']); n.l.new(nmn.outputs[0], b.inputs['Normal'])
    F = _dup(L, 'FINAL'); F.data.materials.clear(); F.data.materials.append(m); return F
def _shots(T, s, W, F, todo, el, solid, glass, fo, co, mid, rad):
    from PIL import Image
    shots = []
    for o in glass: o.hide_render = False
    for which, a in todo:
        for o in s.collection.objects:
            if o.type == 'MESH' and o not in glass and o is not fo: o.hide_render = not (o is F if which == 'lo' else (o in solid))
        a2, e2 = math.radians(a - 90), math.radians(el); d = Vector((math.cos(a2) * math.cos(e2), math.sin(a2) * math.cos(e2), math.sin(e2))); co.location = mid + d * rad / math.sin(math.radians(11.2)); co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); f = os.path.join(WORK, 'view', f"_{T['id']}_{len(shots)}.png"); s.render.filepath = f; bpy.ops.render.render(write_still=True); shots.append(f)
    pic = Image.new('RGB', (W * (len(todo) + 1), W), 'white'); rf = os.path.join(REF, T['ref'] + '.png')
    if os.path.exists(rf): r = Image.open(rf).convert('RGB'); r.thumbnail((W, W)); pic.paste(r, ((W - r.width) // 2, (W - r.height) // 2))
    for i, f in enumerate(shots): pic.paste(Image.open(f).convert('RGB'), (W * (i + 1), 0)); os.unlink(f)
    pic.save(os.path.join(WORK, 'view', T['id'] + '.png'))
def _turn(quick=False):
    """only so many at once, however many of these are running (THINGS_SLOTS, 3; quick looks have one of their own, so they never hold up the real ones): waits its turn"""
    import fcntl, signal
    os.nice(max(0, (12 if quick else 9) - os.nice(0))); n = 1 if quick else int(os.environ.get('THINGS_SLOTS', '3'))
    own = os.environ.get('THINGS_OWN')      # (a queue of its own: the cars)
    while True:
        for i in ([own] if own and not quick else range(n)):
            f = open(os.path.join(WORK, f'slotq{i}' if quick else f'slot{i}'), 'w')
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); signal.alarm(2700); return f      # (its time starts now, not while it was waiting)
            except OSError: f.close()
        time.sleep(0.5)
_KEEP = []
def _mine(quick=False):
    """at most two runs (and one quick look) for each copy of the project: every one that waits holds a few hundred MB, and too many of them once brought the whole machine down"""
    import fcntl
    tree = os.path.basename(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0] or '.')), '..', '..')))
    for i in range(1 if quick else 2):
        f = open(os.path.join(WORK, f"run_{tree}{'q' if quick else ''}{i}"), 'w')
        try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); _KEEP.append(f); return
        except OSError: f.close()
    print('NOT STARTED: you already have', '1 quick look' if quick else '2 runs', 'going or waiting. Wait for one to finish, then run this again.'); sys.exit(3)
def make(ids=None):
    """call at the end of each file. On the command line: the ones to make (none: all of them); -q first: only a quick look at the detailed models, front and back, nothing baked.
    More than one: view/_<first>.png has them all, one above another"""
    a = ids or sys.argv[1:]; quick = '-q' in a; ids = [i for i in a if i != '-q'] or list(THINGS); done = []; _mine(quick); slot = None
    for i in ids:
        if slot: slot.close(); time.sleep(1.2)      # (a turn for each one, so a long list never keeps the others waiting)
        slot = _turn(quick)
        if i not in THINGS: print('no such thing:', i, '; there are:', ' '.join(THINGS)); continue
        import signal; signal.alarm(2700)      # (forty-five minutes each, not for the whole list)
        bpy.ops.wm.read_factory_settings(use_empty=True); LOW.clear(); random.seed(i); np.random.seed(int(hashlib.sha1(i.encode()).hexdigest()[:6], 16))
        try: THINGS[i]['fn'](); finish(THINGS[i], quick); done.append(i)
        except Exception as e: import traceback; print('FAILED', i); traceback.print_exc()
    if len(done) > 1:
        from PIL import Image
        P = [Image.open(os.path.join(WORK, 'view', i + '.png')) for i in done]; o = Image.new('RGB', (max(p.width for p in P), sum(p.height for p in P)), 'white'); y = 0
        for p in P: o.paste(p, (0, y)); y += p.height
        k = min(1, 1500 / o.height); o.resize((int(o.width * k), int(o.height * k))).save(os.path.join(WORK, 'view', '_' + done[0] + '.png'))
