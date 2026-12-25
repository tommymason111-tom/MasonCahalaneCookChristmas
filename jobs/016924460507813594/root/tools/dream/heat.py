# BIGGER TROUBLE, for the secret game mode (js/xmas/dream/heat*.js): the police's helicopter, their armoured van, and what a roadblock's made of. All made up: POLICE is the only name on
# any of it, and none of it's a real maker's.
#   THINGS_WORK=<a work folder of its own> python tools/dream/heat.py [-q] heli heli-rotor heli-fan heli-lamp van van-door van-door-2 van-wheel van-far heat-cone heat-barrier heat-sign heat-spikes
#   then pack:  ONLY=heat python tools/things/pack.py          -> assets/things/heat.*  (fetched only once there are two stars: things.js extra())
# Axes as in base.py: x right looking AT the front, z up, the front faces -y. (In the game: front to +z, y up.) The helicopter's origin is under its mast, on the ground between its skids.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'things'))
from base import *
import base
from scipy.interpolate import PchipInterpolator
NAVY, YEL, BLUE, WHITE, INK, RED = '#0f1b3d', '#f0d21a', '#1147a8', '#eceeee', '#0b2a78', '#c81e22'
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
pth = lambda P: 'M' + 'L'.join(f'{a:.2f} {b:.2f}' for a, b in P) + 'Z'


# ------------------------------------------------------------------ pictures laid on from the side (or from above), and letters laid on a skin
class Sheet:
    """an SVG in metres: what's drawn at (a, b) goes on the skin there. px: how many dots to the metre"""
    def __init__(s, a0, a1, b0, b1, px=150): s.box = (a0, a1, b0, b1); s.px = px; s.c = []; s.h = []
    def at(s, P): a0, _, _, b1 = s.box; return [((a - a0) * s.px, (b1 - b) * s.px) for a, b in P]
    def poly(s, P, col, h=None, op=1):
        s.c.append(f'<path d="{pth(s.at(P))}" fill="{col}" opacity="{op}"/>')
        if h is not None: s.h.append(f'<path d="{pth(s.at(P))}" fill="rgb({h},{h},{h})"/>')
        return s
    def line(s, P, w=.008, col='#0a0c12', h=40, close=False, dash=None, op=.75):
        d = pth(s.at(P)); d = d if close else d[:-1]; D = f' stroke-dasharray="{dash[0] * s.px:.2f} {dash[1] * s.px:.2f}" stroke-linecap="round"' if dash else ''
        if col: s.c.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w * s.px:.2f}" stroke-linejoin="round" opacity="{op}"{D}/>')
        if h is not None: s.h.append(f'<path d="{d}" fill="none" stroke="rgb({h},{h},{h})" stroke-width="{w * s.px:.2f}" stroke-linejoin="round"{D}/>')
        return s
    def rivets(s, P, every=.07, r=.007): return s.line(P, r * 2, '#000', 178, dash=(.0005, every), op=.16)
    def raw(s, t): s.c.append(t); return s
    def files(s, name, back):
        w, h = [round((s.box[i + 1] - s.box[i]) * s.px) for i in (0, 2)]; return svg(name + '_c', w, h, f'<rect width="{w}" height="{h}" fill="{back}"/>' + ''.join(s.c)), svg(name + '_h', w, h, f'<rect width="{w}" height="{h}" fill="rgb(128,128,128)"/>' + ''.join(s.h))
    def uv(s, n, a, b): a0, a1, b0, b1 = s.box; return n.vec(n.map(a, a0, a1, 0, 1, False), n.map(b, b0, b1, 0, 1, False), 0)
def letters(name, s, size, col, fn, wide=1.15, track=1.08, gloss=.5, texel=1.7, step=.05, off=.0016):
    """letters on a skin: fn(a, b) (arrays: along the word, up it, metres from its middle) -> the points there and which way's out"""
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = s; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = track; cu.font = bpy.data.fonts.load(FONT); t = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear()
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.triangulate(b, faces=b.faces)
    for _ in range(5):
        E = [e for e in b.edges if e.calc_length() > step]
        if E: bmesh.ops.subdivide_edges(b, edges=E, cuts=1); bmesh.ops.triangulate(b, faces=[q for q in b.faces if len(q.verts) > 3])
    b.to_mesh(me); b.free(); o = base._link(me, name, mat('ink ' + col, col, gloss, texel=texel), 180); P = pts(o); Q, K = fn(P[:, 0] * wide, P[:, 1]); setpts(o, Q + K * off); return onto(o)
def flat(at, along, up):
    """for letters(): a flat plate, its middle, which way they read and which way's up"""
    at, along, up = (np.array(q, 'f8') for q in (at, along, up)); along /= np.linalg.norm(along); up /= np.linalg.norm(up); k = np.cross(along, up); return lambda a, b: (at + a[:, None] * along + b[:, None] * up, np.broadcast_to(k, (len(a), 3)))
def light(o):
    """as same(), but with a light version of its own, so what's laid on it with onto() is baked on to it (a part that's baked from itself never sees it)"""
    base._drop(o); LOW[o.name] = base._dup(o, o.name + '_lo'); return o
def rnd_poly(P, r, n=5):
    """an outline with its corners rounded off"""
    out = []; m = len(P); r = [r] * m if isinstance(r, (int, float)) else r
    for i in range(m):
        a, b, c = (np.array(P[(i + k) % m], 'f8') for k in (-1, 0, 1)); u, v = a - b, c - b; q = min(r[i], np.linalg.norm(u) * .49, np.linalg.norm(v) * .49)
        if q < 1e-4: out.append(tuple(b)); continue
        p0, p1 = b + u / np.linalg.norm(u) * q, b + v / np.linalg.norm(v) * q
        for k in range(n + 1): t = k / n; out.append(tuple((1 - t) ** 2 * p0 + 2 * t * (1 - t) * b + t * t * p1))
    return out


# ================================================================== THE HELICOPTER
ST = np.array([  # along it (y), half its width, its top, its bottom, how square it is
    (-2.78, .04, 1.27, 1.19, 2.0), (-2.72, .20, 1.40, 1.05, 2.1), (-2.56, .42, 1.58, .90, 2.2), (-2.30, .64, 1.80, .76, 2.3), (-1.90, .83, 2.08, .64, 2.4), (-1.40, .95, 2.36, .56, 2.6), (-.80, 1.00, 2.50, .53, 2.8),
    (0, 1.02, 2.54, .52, 3.0), (.80, 1.00, 2.52, .54, 3.0), (1.30, .93, 2.48, .64, 2.8), (1.80, .76, 2.42, .88, 2.6), (2.30, .52, 2.35, 1.24, 2.4), (2.80, .33, 2.27, 1.55, 2.2), (3.40, .25, 2.21, 1.68, 2.1), (4.40, .20, 2.17, 1.76, 2.0), (5.40, .155, 2.15, 1.84, 2.0), (6.10, .12, 2.14, 1.90, 2.0)])
SEC = [PchipInterpolator(ST[:, 0], ST[:, i]) for i in range(1, 5)]
def hull(y): return [f(np.clip(y, ST[0, 0], ST[-1, 0])) for f in SEC]
def skin(u, y):
    """u: 0 the top, round by the -x side, 0.5 the bottom"""
    w, t, b, n = hull(y); a = u * TAU; s, c = np.sin(a), np.cos(a); m = (t + b) / 2; h = (t - b) / 2; return -np.sign(s) * np.abs(s) ** (2 / n) * w, y, m + np.sign(c) * np.abs(c) ** (2 / n) * h
def side_at(y, z, sx):
    w, t, b, n = hull(y); q = np.clip(np.abs((z - (t + b) / 2) / ((t - b) / 2)), 0, .999); return sx * w * (1 - q ** n) ** (1 / n)
def on_side(y0, z0, sx, up=0.0):
    def fn(a, b):
        y = y0 + sx * (a * math.cos(up) - b * math.sin(up) * sx * 0) * 1; z = z0 + b + a * 0; x = side_at(y, z, sx); e = .01; P = np.stack([x, y, z], 1); ty = np.stack([side_at(y + e, z, sx) - x, np.full(len(y), e), 0 * y], 1); tz = np.stack([side_at(y, z + e, sx) - x, 0 * y, np.full(len(y), e)], 1); k = np.cross(ty, tz) * sx; return P, k / np.linalg.norm(k, axis=1, keepdims=True)
    return fn
def on_belly(y0, turn=0):
    def fn(a, b):
        x, y = b * 0 + a, y0 + b; w, t, bo, n = hull(y); q = np.clip(np.abs(x / w), 0, .999); z = (t + bo) / 2 - (t - bo) / 2 * (1 - q ** n) ** (1 / n); return np.stack([x, y, z], 1), np.broadcast_to((0., 0, -1), (len(a), 3))
    return fn

SCREEN = rnd_poly([(-3.0, 1.345), (-2.10, 1.385), (-1.93, 1.50), (-1.50, 2.20), (-1.44, 2.38), (-1.62, 2.75), (-3.0, 2.75)], [0, .10, .10, .06, .06, 0, 0])
FRONT_W = rnd_poly([(-1.90, 1.40), (-1.41, 2.14), (-1.27, 2.215), (-.70, 2.225), (-.70, 1.385)], [.07, .08, .05, .07, .07])
BACK_W = rnd_poly([(-.52, 1.385), (-.52, 2.225), (.62, 2.215), (.70, 2.13), (.70, 1.385)], .08)
AFT_W = rnd_poly([(.96, 1.50), (.96, 2.12), (1.42, 2.06), (1.62, 1.90), (1.50, 1.54)], .07)
CHIN = rnd_poly([(-2.86, 1.215), (-2.34, 1.23), (-2.06, 1.02), (-2.12, .80), (-2.40, .70), (-2.86, .85)], [0, .08, .08, .08, .06, 0])
def heli_art():
    s = Sheet(-3.0, 7.2, .3, 3.5, 200); d = lambda P, **k: s.line(P, close=True, **k)
    # yellow from the nose right along the bottom half, sweeping up to the tail; a row of checks on the join
    s.poly([(-3.0, 1.11), (-2.0, 1.11), (1.2, 1.11), (2.3, 1.56), (3.2, 1.86), (7.2, 1.995), (7.2, 0), (-3.0, 0)], YEL); s.poly([(-3.0, .60), (1.1, .60), (2.0, .95), (2.9, 1.52), (2.9, 0), (-3, 0)], NAVY)
    low = lambda y: np.interp(y, [-3, 1.2, 2.3, 3.2, 7.2], [1.11, 1.11, 1.56, 1.86, 1.995])
    for i in range(-16, 24):
        y0, y1 = i * .19, i * .19 + .19
        if y1 > 3.0: break
        for j in (0, 1):
            if (i + j) % 2 == 0: s.poly([(y0, low(y0) + .095 * j - .012), (y1, low(y1) + .095 * j - .012), (y1, low(y1) + .095 * (j + 1) - .012), (y0, low(y0) + .095 * (j + 1) - .012)], '#f3f5f5' if j else BLUE)
            else: s.poly([(y0, low(y0) + .095 * j - .012), (y1, low(y1) + .095 * j - .012), (y1, low(y1) + .095 * (j + 1) - .012), (y0, low(y0) + .095 * (j + 1) - .012)], BLUE if j else '#f3f5f5')
    # its panels and doors
    for P in ([(-1.99, 1.33), (-1.94, .74), (-.62, .70), (-.60, 2.31), (-1.30, 2.30), (-1.44, 2.22)], [(-.60, .70), (.79, .72), (.80, 2.17), (.70, 2.30), (-.60, 2.31)]): d(rnd_poly(P, .07), w=.013, h=10)
    d(rnd_poly([(.92, .84), (1.42, .96), (1.46, 1.36), (.92, 1.36)], .05), w=.010, h=20); s.line([(1.82, .3), (1.82, 2.9)], .010, h=30); s.line([(2.75, .3), (2.75, 2.9)], .010, h=30); s.line([(3.9, .3), (3.9, 2.9)], .008, h=40); s.line([(5.0, .3), (5.0, 2.9)], .008, h=40)
    for y in (1.79, 1.85, 2.72, 2.78, 3.87, 3.93, 4.97, 5.03): s.rivets([(y, 1.0), (y, 2.6)], .055)
    for z in (.64, 2.36): s.rivets([(-1.5, z), (1.7, z)], .065)
    s.rivets([(1.9, 2.0), (5.9, 2.06)], .06); s.line([(-2.0, .66), (1.0, .66)], .008, h=40); s.line([(-2.86, 1.29), (-2.0, 1.30)], .008, h=30)
    # the glass: dark, with the light sky in the top of it, somebody's helmet and seat behind, black rubber round it
    s.raw('<defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b6470"/><stop offset=".38" stop-color="#1b2a33"/><stop offset="1" stop-color="#0a1015"/></linearGradient></defs>')
    for k, P in enumerate((SCREEN, FRONT_W, BACK_W, AFT_W, CHIN)):
        s.line(P, .050, '#0a0b0d', 60, True, op=1); s.poly(P, 'url(#gl)', 128)
        if k == 1: q = [f'<clipPath id="fw"><path d="{pth(s.at(P))}"/></clipPath><g clip-path="url(#fw)">']; X = lambda a, b: s.at([(a, b)])[0]; c = X(-1.17, 1.86); q.append(f'<circle cx="{c[0]}" cy="{c[1]}" r="{.135 * s.px}" fill="#c9ced2" opacity=".62"/><rect x="{c[0] - .15 * s.px}" y="{c[1] - .01 * s.px}" width="{.13 * s.px}" height="{.08 * s.px}" fill="#111" opacity=".8"/>'); a, b = X(-1.36, 1.71), X(-.98, 1.3); q.append(f'<path d="M{a[0]} {b[1]}Q{a[0]} {a[1]} {c[0]} {a[1]}T{b[0]} {b[1]}Z" fill="#1d3f86" opacity=".7"/><rect x="{X(-.97, 0)[0]}" y="{X(0, 2.0)[1]}" width="{.10 * s.px}" height="{.8 * s.px}" fill="#2c3036" opacity=".9"/></g>'); s.raw(''.join(q))
        if k in (1, 2): x0, x1 = min(p[0] for p in P), max(p[0] for p in P); s.raw(f'<clipPath id="g{k}"><path d="{pth(s.at(P))}"/></clipPath><path clip-path="url(#g{k})" d="{pth(s.at([(x0 + .25, 2.4), (x0 + .42, 2.4), (x0 + .12, 1.3), (x0 - .05, 1.3)]))}" fill="#dff1ff" opacity=".13"/>')
    # handles, a step's kick plate, fuel cap, a few words too small to read
    for y in (-.74, .62): s.poly(rnd_poly([(y - .09, 1.245), (y + .05, 1.245), (y + .05, 1.29), (y - .09, 1.29)], .02), '#0b0c0e', 70)
    d(rnd_poly([(1.08, 1.12), (1.24, 1.12), (1.24, 1.27), (1.08, 1.27)], .05), w=.008, h=30)
    return s
def heli_skin():
    s = heli_art(); c, h = s.files('heli', NAVY)
    def make(n):
        x, y, z = n.xyz(); uv = s.uv(n, y, z); col = n.img(c, uv)[0]; hh = n.img(h, uv)[0]; ax = n.math('ABSOLUTE', x)
        # the post up the middle of the windscreen; the nose between the two chin windows
        post = n.mul(n.mul(n.map(ax, .030, .036, 1, 0, False), n.map(y, -1.30, -1.32, 0, 1, False)), n.map(z, 1.30, 1.31, 0, 1, False)); chin = n.mul(n.mul(n.map(ax, .150, .158, 1, 0, False), n.map(y, -1.95, -1.97, 0, 1, False)), n.map(z, 1.27, 1.26, 0, 1, False)); col = n.mix(col, '#0a0b0d', post); col = n.mix(col, YEL, chin)
        lum = n.new('ShaderNodeRGBToBW'); n.put(lum.inputs[0], col); dirt = n.noise(.5, 5); col = n.mix(col, '#0b0d14', n.mul(n.map(z, .75, .50, 0, .45), dirt)); return dict(col=col, gloss=n.map(lum.outputs[0], .02, .03, .80, .80), bump=n.bump(hh, .010))
    return mat('heli', make=make, texel=1.0)
def tail_mat():
    def make(n):
        x, y, z = n.xyz(); w = n.map(n.math('ADD', z, n.mul(y, -.35)), .34, .345, 0, 1, False); return dict(col=n.mix(YEL, NAVY, w), gloss=.7)
    return mat('heli tail', make=make)

@thing('heli', set='heat', tex=1024, tris=6200, ref='-', origin=(0, 0, 0), cage=.030, view=(-38, 6), ao=.7, unwrap=66)
def heli():
    sk, bk, mt, gl = heli_skin(), mat('black', '#101114', .35, texel=.5), mat('metal', '#7d8286', .6, True, texel=.6), mat('dark metal', '#3a3d40', .5, True, texel=.6)
    U = lambda u: u; Y = np.concatenate([np.linspace(0, .5, 14) ** 1.25 * 2.38, [1]])
    def fn(u, v): y = np.interp(v, np.linspace(0, 1, 60), np.concatenate([-2.78 + (np.linspace(0, 1, 36) ** 1.35) * 4.6, np.linspace(1.9, 6.10, 24)])); return skin(u, y)
    def make(a, b, nm):
        V = np.linspace(0, 1, b + 1); cut = .62; y = np.where(V < cut, -2.78 + (V / cut) ** 1.35 * 4.8, 2.02 + (np.maximum(V - cut, 0) / (1 - cut)) * 4.08); G = [[skin(np.float64(i / a), np.float64(q)) for i in range(a)] for q in y]; P = [p for r in G for p in r]; F = [(j * a + i, j * a + (i + 1) % a, (j + 1) * a + (i + 1) % a, (j + 1) * a + i) for j in range(b) for i in range(a)]; P += [(0, -2.785, 1.23), (0, 6.11, 2.02)]; n = len(P); F += [((i + 1) % a, i, n - 2) for i in range(a)] + [(b * a + i, b * a + (i + 1) % a, n - 1) for i in range(a)]; return mesh(nm, P, F, sk, 180)
    o = make(120, 170, 'hull'); LOW[o.name] = make(22, 34, 'hull_lo')
    # the engines' housing along the top: two scoops at the front, two pipes at the back
    cow = mat('cowl', make=lambda n: (lambda x, y, z: dict(col=n.mix(NAVY, '#0a0f22', n.map(n.wave(.055, 'Z'), .35, .5, 0, .0)), gloss=.7, bump=n.bump(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.math('MULTIPLY', y, 1.35)), .5)), .490, .497, 1, 0), .006)))(*n.xyz()), texel=.8)
    Cw = PchipInterpolator([-1.15, -1.0, -.7, -.2, .8, 1.6, 2.3, 2.62], [.10, .32, .52, .62, .62, .52, .34, .10]); Ct = PchipInterpolator([-1.15, -1.0, -.7, -.2, .8, 1.6, 2.3, 2.62], [2.46, 2.62, 2.80, 2.93, 2.92, 2.80, 2.56, 2.34])
    def cowl(a, b, nm):
        P = []; Y = np.linspace(-1.15, 2.62, b + 1)
        for q in Y:
            w, t = float(Cw(q)), float(Ct(q))
            for i in range(a + 1): u = (i / a - .5) * math.pi; P.append((math.copysign(abs(math.sin(u)) ** .72, u) * w, q, 2.28 + (t - 2.28) * abs(math.cos(u)) ** .62))
        F = [(j * (a + 1) + i, (j + 1) * (a + 1) + i, (j + 1) * (a + 1) + i + 1, j * (a + 1) + i + 1) for j in range(b) for i in range(a)]; return mesh(nm, P, F, cow, 60)
    o = cowl(40, 60, 'cowl'); LOW[o.name] = cowl(10, 13, 'cowl_lo')
    for sx in (-1, 1):
        q = lathe(f'scoop{sx}', [(0, .10), (.105, .10), (.120, 0), (.142, .0), (.150, .02), (.150, .30), (.05, .52)], mat('scoop', make=lambda n: dict(col=n.mix('#040506', NAVY, n.map(n.math('SUBTRACT', n.xyz()[1], 0), -.96, -.95, 0, 1, False)), gloss=.4), texel=.7), 40, 12, squash=(1, .8)); place(q, rot=(-90, 0, 0)); place(q, (sx * .30, -.98, 2.72))
        q = lathe(f'pipe{sx}', [(0, -.18), (.100, -.18), (.112, 0), (.128, 0), (.130, -.03), (.118, -.40)], gl, 40, 12); place(q, rot=(-68, 0, sx * 18)); place(q, (sx * .47, 1.86, 2.66)); box(f'grille{sx}', (.012, .50, .16), bk, (sx * .60, .62, 2.62), r=.004, lo=0)
        for k in range(6): onto(box(f'slat{sx}{k}', (.016, .47, .010), gl, (sx * .607, .62, 2.56 + k * .025), (0, sx * 25, 0)))
    cyl('mast', .15, .11, .20, bk, (0, 0, 2.86), seg=32, lo=10); cyl('mast 2', .055, .055, .22, mt, (0, 0, 3.0), seg=24, lo=8)
    # its tail: the fin with the fan in a ring, a little wing across with its own two ends
    T = tail_mat(); C = (6.42, 2.05); R = .47; ring = [(C[0] + math.sin(a) * R, C[1] + math.cos(a) * R) for a in np.linspace(0, TAU, 25)[:-1]]; ringl = ring[::2]
    fin = rnd_poly([(5.78, 1.86), (5.72, 2.18), (6.02, 2.55), (6.62, 3.42), (7.02, 3.42), (6.93, 2.62), (7.05, 2.05), (6.84, 1.62), (6.42, 1.40), (6.02, 1.56)], [.05, .1, .2, .05, .05, .2, .2, .2, .2, .2], 4); finl = rnd_poly([(5.78, 1.86), (5.72, 2.18), (6.02, 2.55), (6.62, 3.42), (7.02, 3.42), (6.93, 2.62), (7.05, 2.05), (6.84, 1.62), (6.42, 1.40), (6.02, 1.56)], [0, 0, .2, 0, 0, .2, .2, .2, .2, .2], 2)
    f = slab('fin', fin, .17, T, bevel=.04, holes=(ring,)); q = LOW.pop(f.name); bpy.data.objects.remove(q) if not isinstance(q, str) else None; g = slab('fin_l', finl, .16, T, holes=(ringl,)); LOW.pop(g.name, None); g.name = 'fin_lo'; LOW[f.name] = g; place(f, rot=(0, 0, 90)); warp(f, lambda P: np.stack([P[:, 0] * np.interp(P[:, 2], [1.4, 2.5, 3.42], [1.15, .9, .45]), P[:, 1], P[:, 2]], 1))
    q = torus('ring', R + .015, .045, mat('ring', YEL, .6), seg=48, side=12, lo=(20, 5)); place(q, rot=(0, 90, 0), scale=(1.0, 1, 1)); place(q, (0, *C)); warp(q, lambda P: np.stack([P[:, 0] * 2.1, P[:, 1], P[:, 2]], 1)); same(box('fan stay', (.05, .05, R * 2), bk, (.05, *C)))
    box('wing', (2.30, .46, .055), T, (0, 5.05, 2.04), (0, 0, 0), r=.024, seg=4, lo=1)
    for sx in (-1, 1): o = slab(f'end{sx}', rnd_poly([(4.72, 1.80), (4.86, 2.42), (5.22, 2.46), (5.34, 1.76)], .06, 3), .045, T, bevel=.012); place(o, rot=(0, 0, 90)); place(o, (sx * 1.16, 0, 0)); same(box(f'nav{sx}', (.03, .07, .035), mat('nav' + str(sx), '#18e05a' if sx > 0 else '#ff2a2a', .9, texel=1), (sx * 1.19, 4.92, 2.12)))
    tube('guard', [(0, 5.95, 1.62), (0, 6.35, 1.34), (0, 6.62, 1.22)], .022, bk, 10, 5, 4, 1)
    # skids: two long runners turned up at the front, two bowed legs, a step each side
    for sx in (-1, 1):
        tube(f'runner{sx}', [(sx * 1.08, -2.28, .34), (sx * 1.08, -2.10, .14), (sx * 1.08, -1.86, .05), (sx * 1.08, -.6, .045), (sx * 1.08, .7, .045), (sx * 1.08, 1.62, .05)], .045, bk, 16, 6, 6, 1); tube(f'step{sx}', [(sx * 1.05, -1.5, .30), (sx * 1.05, .2, .30)], .030, bk, 10, 5, 2, 1)
    for y in (-1.20, .92): tube(f'leg{y}', [(-1.08, y, .06), (-1.02, y, .26), (-.72, y, .52), (0, y, .60), (.72, y, .52), (1.02, y, .26), (1.08, y, .06)], .040, bk, 14, 6, 6, 2)
    # the camera's ball under its nose, the lamp's bracket, a blue light under the belly and one on top, aerials, the blade over the screen that cuts wires
    ball('eye', .165, mat('eye', '#17191c', .8, texel=.8), (.0, -2.02, .555), sub=4, lo=2); cyl('eye lens', .070, .070, .03, mat('lens', '#0c2140', .98, texel=.8), (0, -2.17, .54), (90, 0, 0), 32, 10, .006); box('eye neck', (.20, .20, .10), bk, (0, -1.98, .70), r=.03); onto(cyl('eye lens 2', .028, .028, .02, mat('lens2', '#5b1d18', .98), (.085, -2.145, .60), (75, 0, 30), 20, 8))
    box('lamp foot', (.16, .16, .10), bk, (.52, -1.28, .545), r=.02, lo=0)
    for nm, at, r in (('beacon low', (0, .30, .475), .075), ('beacon top', (0, 1.05, 2.93), .065)): cyl(nm, r, r * .75, .085, mat('beacon', '#1f57e8', .95, texel=.8), at, seg=28, lo=8, bevel=.02)
    for i, (x, y, z, h) in enumerate(((0, -.35, 2.92, .30), (.18, 3.1, 2.22, .34), (0, 4.3, 2.16, .26))): tube(f'aerial{i}', [(x, y, z), (x, y + .05, z + h * .6), (x, y + .10, z + h)], [.014, .010, .005], bk, 8, 4, 2, 1)
    o = slab('cutter', [(-2.02, 2.02), (-1.72, 2.36), (-1.66, 2.52), (-1.90, 2.30), (-2.10, 2.06)], .022, bk); place(o, rot=(0, 0, 90)); same(o); tube('wiper', [(.06, -2.62, 1.50), (.22, -2.38, 1.735), (.34, -2.12, 1.92)], .010, bk, 6, 3, 3, 1); onto(LOW and bpy.data.objects['wiper'])
    # what it says
    for sx in (-1, 1): letters(f'side{sx}', 'POLICE', .30, NAVY, on_side(-.05, .855, sx), 1.2, 1.12); letters(f'boom{sx}', 'POLICE', .20, '#f4f6f6', on_side(4.30, 2.02, sx), 1.25, 1.15)
    letters('belly', 'POLICE', .50, '#f4f6f6', lambda a, b: on_belly(-.35)(a * 1.0, -b), .72, 1.02); letters('belly 2', 'SB1', .46, YEL, lambda a, b: on_belly(.42)(a, -b), 1.0, 1.02)
@thing('heli-rotor', set='heat', tex=256, tris=1100, ref='-', origin=(0, 0, 0), cage=.02, view=(-30, 40), ao=.6)
def heli_rotor():
    # (nought is the middle of its hub)
    bk, mt = mat('black', '#101114', .35, texel=.6), mat('metal', '#7d8286', .6, True, texel=1)
    bl = mat('blade', make=lambda n: (lambda x, y, z: (lambda r: dict(col=n.mix(n.mix('#26282b', YEL, n.map(r, 4.50, 4.51, 0, 1, False)), '#26282b', n.map(r, 4.78, 4.79, 0, 1, False)), gloss=.35))(n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y)))))(*n.xyz()), texel=.45)
    cyl('hub', .15, .13, .13, mt, (0, 0, -.05), seg=32, lo=10, bevel=.02); ball('cap', .10, bk, (0, 0, .09), (1, 1, .55), sub=3, lo=1)
    for k in range(4):
        L = []
        o = box(f'arm{k}', (.09, .62, .055), bk, (0, .38, .02), r=.012, lo=0); L.append(o); o = box(f'grip{k}', (.15, .16, .075), mt, (0, .62, .02), r=.015, lo=0); L.append(o)
        P = lambda a, b: None
        def blade(n_, m_, nm):
            V, F = [], []
            for j in range(n_ + 1):
                r = .60 + j / n_ * 4.40; c = .135 * (1 if r < 4.75 else 1 - (r - 4.75) * 1.2) * (1 if r > .95 else .6 + (r - .6) * 1.15); dz = .02 - .010 * (r - .6) + .0  # (they droop a little)
                tw = math.radians(9 - 1.6 * r); prof = [(-1, 0), (-.55, .085), (.1, .075), (1, 0), (.1, -.05), (-.55, -.05)]
                for a, b in prof: V.append((a * c * math.cos(tw) - b * .30 * math.sin(tw), r, dz + a * c * math.sin(tw) * -1 + b * .30))
            for j in range(n_):
                for i in range(6): F.append((j * 6 + i, j * 6 + (i + 1) % 6, (j + 1) * 6 + (i + 1) % 6, (j + 1) * 6 + i))
            F += [tuple(range(6))[::-1], tuple(n_ * 6 + i for i in range(6))]; return mesh(nm, V, F, bl, 50)
        o = blade(20, 6, f'blade{k}'); LOW[o.name] = blade(4, 6, f'blade{k}_lo'); L.append(o); [place(o, rot=(0, 0, 90 * k + 45)) for o in L]
    same(torus('plate', .20, .018, mt, (0, 0, -.12), seg=14, side=4, lo=(14, 4)))
@thing('heli-fan', set='heat', tex=128, tris=420, ref='-', origin=(0, 0, 0), cage=.01, view=(-70, 10), ao=.6)
def heli_fan():
    # (turns about x)
    bk, w = mat('black', '#15171a', .4), mat('fan', '#c9ced2', .5); cyl('hub', .095, .095, .13, bk, (-.065, 0, 0), (0, 90, 0), 28, 10, .02)
    for k in range(9): o = box(f'b{k}', (.012, .085, .36), w, r=.004, lo=0); place(o, rot=(0, 0, 32)); place(o, (0, 0, .265)); place(o, rot=(40 * k, 0, 0))
@thing('heli-lamp', set='heat', tex=128, tris=420, ref='-', origin=(0, 0, 0), cage=.01, view=(-30, 10), ao=.6)
def heli_lamp():
    # the searchlight: it shines along -y (forward), and hangs and turns about its own middle
    bk = mat('black', '#17191c', .45); lit = mat('lamp lit', make=lambda n: (lambda x, y, z: (lambda r: dict(col=n.mix('#fffdf2', '#b9c9d4', n.map(r, .06, .135, 0, 1)), gloss=.95))(n.math('SQRT', n.add(n.mul(x, x), n.mul(z, z)))))(*n.xyz()), texel=1.5)
    o = lathe('can', [(0, -.20), (.085, -.20), (.12, -.14), (.150, -.02), (.160, .10), (.166, .13), (.150, .135), (.145, .11)], bk, 40, 14); place(o, rot=(90, 0, 0)); o = cyl('glass', .147, .147, .01, lit, seg=40, lo=14); place(o, rot=(90, 0, 0)); place(o, (0, -.105, 0))
    for sx in (-1, 1): box(f'fork{sx}', (.018, .06, .26), bk, (sx * .180, 0, .10), r=.004, lo=0)
    box('fork top', (.38, .06, .02), bk, (0, 0, .235), r=.004, lo=0)
    for k in range(5): onto(torus(f'fin{k}', .135 - .008 * k, .006, bk, (0, .02 + k * .028, 0), (90, 0, 0), 36, 6))


# ================================================================== THE ARMOURED VAN: big, black and boxy
VB = dict(L=5.98, W=2.20, axle=(-1.86, 1.72), r=.47, well=.60, back=2.92, hole=(.80, .72, 2.16), hinge=.82)
VSIDE = [(.80, 1.08), (1.36, 1.08), (1.52, 1.06), (2.26, .945)]
vx = lambda z: np.interp(z, *np.array(VSIDE).T)
BAR = dict(y=-.92, z=2.475, w=1.42, d=.30, h=.10)      # (the light bar: heat_van.js draws its lights over the same place)
def facet(name, S, m, caps=(1, 1), lo=True):
    """a flat-sided hull: S = [(y, [(x, z) up one side ...]) ...] from front to back; both its sides alike"""
    k = len(S[0][1]); P = [(sx * x, y, z) for y, L in S for sx, l in ((1, L), (-1, L[::-1])) for x, z in l]; n = 2 * k; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(S) - 1) for i in range(n)]
    if caps[0]: F.append(list(range(n))[::-1])
    if caps[1]: F.append([(len(S) - 1) * n + i for i in range(n)])
    return light(mesh(name, P, [f[::-1] for f in F], m, 20))
def bore(o, cutters):
    """holes right through a hull, for its wheels"""
    for c in cutters: d = o.modifiers.new('b', 'BOOLEAN'); d.operation = 'DIFFERENCE'; d.solver = 'EXACT'; d.object = c
    bpy.context.view_layer.update(); base._apply(o); shade(o, 25); return o
def van_art():
    s = Sheet(-3.1, 3.1, .3, 2.6, 200); d = lambda P, **k: s.line(P, close=True, **k)
    # the checks along its side, two rows, with a white line above and below; then its plates, bolted on
    for i in range(-13, 13):
        for j in (0, 1): a = i * .24; s.poly([(a, .98 + .15 * j), (a + .24, .98 + .15 * j), (a + .24, 1.13 + .15 * j), (a, 1.13 + .15 * j)], [YEL, BLUE][(i + j) % 2])
    for z in (.972, 1.288): s.line([(-3.1, z), (3.1, z)], .016, '#eef0f0', None, op=1)
    door = rnd_poly([(-1.55, .78), (-1.55, 1.55), (-1.20, 2.20), (-.30, 2.20), (-.30, .78)], .04); d(door, w=.016, h=0); s.rivets(rnd_poly([(-1.49, .84), (-1.49, 1.53), (-1.17, 2.14), (-.36, 2.14), (-.36, .84)], .04) + [(-1.49, .84)], .085, .011)
    for a, b in ((-.24, .92), (.98, 1.90), (1.96, 2.86)):
        d(rnd_poly([(a, 1.36), (a, 2.20), (b, 2.20), (b, 1.36)], .02), w=.010, h=30); s.rivets([(a + .05, 1.41), (a + .05, 2.15), (b - .05, 2.15), (b - .05, 1.41), (a + .05, 1.41)], .095, .011)
    s.line([(-3.1, 1.335), (3.1, 1.335)], .010, h=30); s.rivets([(-2.8, .88), (2.8, .88)], .12, .012); d(rnd_poly([(-2.62, 1.36), (-2.62, 1.44), (-1.80, 1.50), (-1.80, 1.36)], .01), w=.008, h=40)
    s.raw('<defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b6470"/><stop offset=".4" stop-color="#182a2c"/><stop offset="1" stop-color="#0a1213"/></linearGradient></defs>')
    for P in (rnd_poly([(-1.37, 1.62), (-1.08, 2.09), (-.45, 2.09), (-.45, 1.62)], .05), *[rnd_poly([(a, 1.95), (a, 2.10), (a + .50, 2.10), (a + .50, 1.95)], .04) for a in (.09, 1.19, 2.16)]):
        s.line(P, .085, '#26292e', 200, True, op=1); s.rivets(P + P[:1], .10, .010); s.line(P, .020, '#050607', 20, True, op=1); s.poly(P, 'url(#gl)', 90); x0 = min(p[0] for p in P); s.raw(f'<path d="{pth(s.at([(x0 + .22, 2.08), (x0 + .30, 2.08), (x0 + .16, 1.96), (x0 + .08, 1.96)]))}" fill="#dff1ff" opacity=".16"/>')
    # little round covers over its gun ports, a grille for the engine, the filler
    for a in (.34, 1.44, 2.41): p = s.at([(a, 1.44)])[0]; s.raw(f'<circle cx="{p[0]}" cy="{p[1]}" r="{.052 * s.px}" fill="#24272c"/><circle cx="{p[0]}" cy="{p[1]}" r="{.012 * s.px}" fill="#000"/>'); s.h.append(f'<circle cx="{p[0]}" cy="{p[1]}" r="{.052 * s.px}" fill="rgb(205,205,205)"/><circle cx="{p[0]}" cy="{p[1]}" r="{.014 * s.px}" fill="rgb(60,60,60)"/>')
    for k in range(7): a = -2.52 + k * .085; s.line([(a, 1.395), (a + .03, 1.45)], .03, '#050607', 0, op=1)
    return s
def van_skin():
    s = van_art(); c, h = s.files('van', '#14171d')
    def make(n):
        x, y, z = n.xyz(); uv = s.uv(n, y, z); g = n.new('ShaderNodeNewGeometry'); nx, ny, nz = n.xyz(g.outputs['Normal']); on = n.map(n.math('ABSOLUTE', nx), .55, .56, 0, 1, False); col = n.mix('#14171d', n.img(c, uv)[0], on); dirt = n.noise(.35, 5); col = n.mix(col, '#4a4337', n.mul(n.map(z, 1.0, .55, 0, .42), dirt)); lum = n.new('ShaderNodeRGBToBW'); n.put(lum.inputs[0], n.img(c, uv)[0])
        return dict(col=col, gloss=.62, bump=n.bump(n.mix((.5, .5, .5, 1), n.img(h, uv)[0], on), .012, n.bump(n.noise(.02, 3), .0006)))
    return mat('van', make=make)
def chevrons(sx):
    b = ''.join(f'<path d="M0 {k * 160 - 80}L400 {k * 160 - 80 - 300}L400 {k * 160 - 300}L0 {k * 160}Z" fill="#c81e22"/>' for k in range(0, 9)); g = b if sx < 0 else f'<g transform="translate(400 0) scale(-1 1)">{b}</g>'; return svg(f'van_chev{sx}', 400, 720, f'<rect width="400" height="720" fill="#e9d81c"/>{g}')
def van_body(far=False):
    sk, bk, gm, mt = van_skin(), mat('black', '#0f1012', .30, texel=.5), mat('gunmetal', '#2b2e33', .45, texel=.6), mat('metal', '#8a8e92', .6, True, texel=.6); ax, r, wl = VB['axle'], VB['r'], VB['well']; B = VB['back']
    A = facet('lower', [(-2.86, [(.90, .66), (.97, .82), (.97, 1.22), (.88, 1.32)]), (-2.66, [(.94, .58), (1.04, .80), (1.04, 1.31), (.94, 1.42)]), (-1.70, [(.96, .58), (1.08, .80), (1.08, 1.36), (.99, 1.53)]), (B, [(.96, .58), (1.08, .80), (1.08, 1.36), (.99, 1.53)])], sk, (1, 0))
    if not far:
        cut = lambda sg, nm: [cyl(f'{nm}{y}{sx}', wl, wl, .50, bk, (sx * .92 - .25, y, r + .03), (0, 90, 0), sg, sg) for y in ax for sx in (-1, 1)]; al = facet('lower_lo', [(-2.86, [(.90, .66), (.97, .82), (.97, 1.22), (.88, 1.32)]), (-2.66, [(.94, .58), (1.04, .80), (1.04, 1.31), (.94, 1.42)]), (-1.70, [(.96, .58), (1.08, .80), (1.08, 1.36), (.99, 1.53)]), (B, [(.96, .58), (1.08, .80), (1.08, 1.36), (.99, 1.53)])], sk, (1, 0))
        for o, sg in ((A, 48), (al, 14)):
            C = cut(sg, 'cut' + o.name); bore(o, C)
            for q in C: base._drop(q); LOW.pop(q.name, None); bpy.data.objects.remove(q)
        base._drop(al); LOW.pop(al.name, None); base._drop(A); al.name = 'lower_lo2'; LOW[A.name] = al
    (facet('upper', [(-1.72, [(1.075, 1.36), (1.055, 1.50), (.99, 1.545), (.92, 1.55)]), (-1.20, [(1.08, 1.36), (1.06, 1.52), (.945, 2.26), (.86, 2.36)]), (B, [(1.08, 1.36), (1.06, 1.52), (.945, 2.26), (.86, 2.36)])], sk, (0, 0)))
    # the windscreen: two thick flat panes in a bolted frame, looking out over the bonnet
    n_ = np.array([0, -.81, .52]); n_ /= np.linalg.norm(n_); up = np.array([0, .52, .81]); up /= np.linalg.norm(up); mid = np.array([0, -1.46, 1.955]); tilt = math.degrees(math.atan2(.52, .81)); gl = mat('screen glass', make=lambda n: (lambda x, y, z: dict(col=n.mix('#0b1516', '#48626c', n.map(z, 1.7, 2.2, 0, 1)), gloss=.97))(*n.xyz()), texel=.8)
    fr = slab('screen frame', rnd_poly([(-.93, -.40), (.93, -.40), (.80, .42), (-.80, .42)], .05, 3), .05, gm, bevel=.012); place(fr, rot=(-tilt, 0, 0)); place(fr, mid + n_ * .01)
    for sx in (-1, 1): g = slab(f'screen{sx}', [(sx * a, b) for a, b in rnd_poly([(.045, -.30), (.80, -.30), (.70, .32), (.045, .32)], .04, 3)][::sx], .03, gl); place(g, rot=(-tilt, 0, 0)); place(g, mid + n_ * .032); light(g)
    for sx in (-1, 1): q = tube(f'wiper{sx}', [mid + n_ * .055 + up * -.36 + np.array([sx * .20, 0, 0]), mid + n_ * .055 + up * .10 + np.array([sx * .52, 0, 0])], .010, bk, 6, 3, 2, 1); onto(q)
    # the back: round the doorway
    X, z0, z1 = VB['hole']; rim = [(-1.08, 1.36), (-1.08, .80), (-.96, .58), (.96, .58), (1.08, .80), (1.08, 1.36), (1.06, 1.52), (.945, 2.26), (.86, 2.36), (-.86, 2.36), (-.945, 2.26), (-1.06, 1.52)]; o = slab('back', rim, .03, sk, (0, B - .012, 0), holes=() if far else ([(-X, z0), (X, z0), (X, z1), (-X, z1)],)); same(o)
    lampm = mat('tail lamp', '#c01a18', .9, texel=1.2)
    for sx in (-1, 1): box(f'tail{sx}', (.13, .05, .46), lampm, (sx * .955, B + .02, 1.62), (0, -sx * 9, 0), r=.015, lo=0); onto(box(f'tail w{sx}', (.125, .052, .09), mat('white lamp', '#e9e6df', .9), (sx * .965, B + .021, 1.56), (0, -sx * 9, 0), r=.01), box(f'tail a{sx}', (.125, .052, .09), mat('amber', '#d98a1f', .9), (sx * .985, B + .021, 1.45), (0, -sx * 9, 0), r=.01))
    box('step back', (2.02, .34, .10), bk, (0, B + .13, .50), r=.02, lo=0); box('step tread', (1.5, .26, .02), mt, (0, B + .14, .56), r=.004, lo=0); f = svg('van_plate', 520, 111, '<rect width="520" height="111" fill="#f0c818"/><text x="260" y="88" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="88" fill="#111">XM24 VAN</text>'); pm = mat('van plate', make=lambda n: dict(col=n.img(f)[0], gloss=.5), texel=2); o = slab('plate', [(-.26, -.0555), (.26, -.0555), (.26, .0555), (-.26, .0555)], .014, pm); place(o, rot=(0, 0, 180)); same(place(o, (.55, B + .305, .50)))
    if not far:
        inn = mat('van inside', make=lambda n: dict(col=n.mix('#3a3e44', '#23262b', n.map(n.wave(.13, 'Z'), .4, .6, 0, 1)), gloss=.3), texel=.45); y0 = .95; V = [(-X, y0, z0), (X, y0, z0), (X, y0, z1), (-X, y0, z1), (-X, B, z0), (X, B, z0), (X, B, z1), (-X, B, z1)]; same(mesh('inside', V, [(3, 2, 1, 0)[::-1], (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)], inn, 20))
        for sx in (-1, 1): box(f'bench{sx}', (.36, 1.75, .10), mat('bench', '#2456a8', .25, texel=.5), (sx * .60, 1.90, 1.14), r=.03, lo=0); box(f'bench leg{sx}', (.30, 1.7, .36), bk, (sx * .62, 1.90, .91), r=0)
        same(box('strip light', (.12, 1.3, .02), mat('strip', '#fffbe8', .5, texel=.6), (0, 1.95, z1 - .015)))
    # its face: a grille of thick bars behind a bull bar, round lamps, a bumper like a girder
    g = svg('van_grille', 400, 150, '<rect width="400" height="150" fill="#050607"/>' + ''.join(f'<rect x="8" y="{8 + 28 * k}" width="384" height="15" rx="4" fill="#33373d"/>' for k in range(5))); o = slab('grille', rnd_poly([(-.50, .84), (.50, .84), (.50, 1.21), (-.50, 1.21)], .03, 2), .04, mat('van grille', make=lambda n: dict(col=n.img(g)[0], gloss=.4), texel=1), (0, -2.875, 0)); same(o)
    lit = mat('headlamp', make=lambda n: (lambda x, y, z: dict(col=n.mix('#fbfdff', '#8f9ca6', n.map(n.wave(.022, 'X'), .3, .8, 0, .5)), gloss=.95))(*n.xyz()), texel=1.3)
    for sx in (-1, 1): cyl(f'lamp rim{sx}', .125, .115, .05, gm, (sx * .72, -2.85, 1.05), (90, 0, 0), 32, 10, .008); cyl(f'lamp{sx}', .095, .095, .02, lit, (sx * .72, -2.89, 1.05), (90, 0, 0), 32, 10, .006); same(box(f'blue{sx}', (.15, .035, .045), mat('blue lamp', '#1f57e8', .9, texel=1), (sx * .30, -2.905, .795)))
    box('bumper', (2.12, .24, .24), gm, (0, -2.94, .60), r=.03, seg=3, lo=1); onto(box('winch', (.42, .05, .11), bk, (0, -3.05, .60), r=.01)); [onto(cyl(f'eye{sx}', .035, .035, .06, mt, (sx * .62, -3.03, .60), (90, 0, 0), 20, 8)) for sx in (-1, 1)]
    if not far:
        for sx in (-1, 1): tube(f'bull{sx}', [(sx * .44, -3.03, .66), (sx * .44, -3.04, 1.00), (sx * .42, -2.96, 1.33), (sx * .40, -2.76, 1.43)], .035, bk, 12, 5, 4, 1)
        for z, y in ((1.18, -3.02), (.92, -3.05)): same(tube(f'bull bar{z}', [(-.98 if z < 1 else -.44, y + (.08 if z < 1 else 0), z), (-.44, y, z), (.44, y, z), (.98 if z < 1 else .44, y + (.08 if z < 1 else 0), z)], .030, bk, 6, 5, 1, 1))
    # black round its wheels, steps along its sides, mirrors, grab rails, hinges
    arc = lambda R, n: [(math.cos(a) * R, math.sin(a) * R) for a in np.linspace(math.pi * -.06, math.pi * 1.06, n)]
    for y in ax:
        for sx in (-1, 1):
            if far: w = cyl(f'w{y}{sx}', r, r, .10, mat('far wheel', '#101113', .2, texel=.5), (sx * 1.03 - .05, y, r), (0, 90, 0), 32, 12); c = cyl(f'h{y}{sx}', .28, .28, .02, mat('far hub', '#50545a', .5, texel=.5), (sx * 1.085 - .01, y, r), (0, 90, 0), 24, 8); a_ = cyl(f'wl{y}{sx}', wl, wl, .02, bk, (sx * 1.072 - .01, y, r + .03), (0, 90, 0), 32, 12); continue
            f_ = slab(f'flare{y}{sx}', arc(wl + .085, 30) + arc(wl - .005, 30)[::-1], .14, bk, bevel=.02); q = LOW.pop(f_.name); bpy.data.objects.remove(q); q = slab(f'flare_l{y}{sx}', arc(wl + .085, 9) + arc(wl - .005, 9)[::-1], .14, bk); LOW.pop(q.name); LOW[f_.name] = q; place(f_, rot=(0, 0, 90)); place(f_, (sx * 1.09, y, r + .03))
    for sx in (-1, 1):
        box(f'step{sx}', (.26, 1.75, .06), bk, (sx * 1.13, -.07, .50), r=.015, lo=0)
        if far: continue
        box(f'mirror{sx}', (.20, .08, .30), bk, (sx * 1.30, -1.50, 1.86), r=.03, lo=1); tube(f'mirror arm{sx}', [(sx * 1.06, -1.44, 1.72), (sx * 1.28, -1.48, 1.74)], .018, bk, 8, 4, 2, 1); same(slab(f'mirror glass{sx}', [(-.085, -.13), (.085, -.13), (.085, .13), (-.085, .13)], .004, mat('mirror', '#b9c6d0', .98, True, texel=.6), (sx * 1.30, -1.458, 1.86), (0, 0, 180)))
        box(f'handle{sx}', (.03, .16, .045), mt, (sx * 1.085, -.46, 1.42), r=.01, lo=0); tube(f'rail{sx}', [(sx * 1.06, 2.70, 1.40), (sx * 1.12, 2.72, 1.46), (sx * 1.06, 2.72, 1.98), (sx * .99, 2.70, 2.02)], .016, mt, 8, 4, 3, 1); [onto(box(f'hinge{sx}{z}', (.03, .06, .13), gm, (sx * float(vx(z)) * 1.005, -1.52 + (0 if z < 1.5 else .22), z), r=.008)) for z in (.95, 1.44, 1.98)]
    # up top: the light bar with POLICE on it, a pair of spotlamps, the hatch, a box of works at the back, two aerials
    y, z, w, d_, h = (BAR[k] for k in ('y', 'z', 'w', 'd', 'h')); box('bar foot', (w * .9, d_ * .6, .08), bk, (0, y, z - h / 2 - .02), r=.012, lo=0)
    L = mat('bar lens', make=lambda n: (lambda x, v, q: dict(col=n.mix(n.mix('#0a2fa8', '#2f6cf0', n.wave(.036, 'X')), '#a9ccff', n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', q, z)), .006, .013, 1, 0), .55)), gloss=.95))(*n.xyz()), texel=1.2)
    for sx in (-1, 1): box(f'bar lens{sx}', (w * .345, d_ * .94, h), L, (sx * w * .325, y, z), r=.022, seg=4, lo=0)
    f = svg('van_bar', 700, 140, '<rect width="700" height="140" fill="#0c0d0e"/><text x="350" y="108" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="112" letter-spacing="10" fill="#eef1f2">POLICE</text>'); bm = mat('van bar word', make=lambda n: dict(col=n.img(f)[0], gloss=.7), texel=2); box('bar middle', (w * .31, d_ * .90, h), bk, (0, y, z), r=.012, lo=0); [onto(place(place(slab(f'bar word{k}', [(-.20, -.045), (.20, -.045), (.20, .045), (-.20, .045)], .003, bm), rot=(0, 0, 180 * k)), (0, y + (1 if k else -1) * (d_ * .45 + .001), z))) for k in (0, 1)]
    cyl('hatch', .45, .43, .09, gm, (0, .55, 2.35), seg=48, lo=10, bevel=.015); cyl('hatch lid', .38, .34, .06, bk, (0, .55, 2.43), seg=48, lo=10, bevel=.02)
    box('works', (1.05, .80, .17), gm, (0, 2.05, 2.44), r=.03, lo=1)
    if not far:
        v = svg('van_vent', 400, 300, '<rect width="400" height="300" fill="#25282d"/>' + ''.join(f'<rect x="30" y="{25 + 32 * k}" width="340" height="16" rx="6" fill="#060708"/>' for k in range(8))); onto(place(slab('vent', [(-.42, -.30), (.42, -.30), (.42, .30), (-.42, .30)], .004, mat('van vent', make=lambda n: dict(col=n.img(v)[0], gloss=.3), texel=.8)), (0, 2.05, 2.527), (-90, 0, 0)))
        box('hatch grip', (.20, .03, .035), mt, (0, .55, 2.50), r=.01, lo=0); [tube(f'aerial{x}', [(x, y_, 2.35), (x, y_ + .03, 2.75), (x, y_ + .10, 3.15 if x < 0 else 2.95)], [.018, .010, .005], bk, 8, 4, 2, 1) for x, y_ in ((-.74, 1.35), (.72, 1.55))]
        for sx in (-1, 1): q = cyl(f'spot{sx}', .085, .105, .13, bk, seg=28, lo=8, bevel=.01); place(q, rot=(90, 0, 0)); place(q, (sx * .82, -1.02, 2.46)); q = cyl(f'spot lit{sx}', .088, .088, .012, lit, seg=28, lo=8); place(q, rot=(90, 0, 0)); place(q, (sx * .82, -1.145, 2.46)); same(box(f'spot foot{sx}', (.05, .06, .10), bk, (sx * .82, -1.06, 2.37))); tube(f'rack{sx}', [(sx * .80, -.55, 2.36), (sx * .80, -.52, 2.47), (sx * .80, 1.4, 2.47), (sx * .80, 1.45, 2.36)], .018, bk, 8, 4, 3, 1)
    # what it says
    for sx in (-1, 1): z_ = 1.665; lean = np.array([(vx(1.8) - vx(1.55)) * sx, 0, .25]); letters(f'side{sx}', 'POLICE', .36, '#f4f6f6', flat((sx * float(vx(z_)), 1.32, z_), (0, sx, 0), lean), 1.45, 1.12, step=.2)
    letters('bonnet', 'POLICE', .26, '#f4f6f6', flat((0, -2.17, 1.478), (1, 0, 0), (0, .96, .11)), 1.3, 1.1, step=.2); letters('roof', 'SB5', .62, '#f4f6f6', flat((0, 1.28, 2.361), (1, 0, 0), (0, 1, 0)), 1.2, 1.1, step=.4)
@thing('van', set='heat', tex=1024, tris=5600, ref='-', origin=(0, 0, 0), cage=.022, view=(-37, 12), ao=.75, unwrap=66)
def van(): van_body()
@thing('van-far', set='heat', tex=384, tris=900, ref='-', origin=(0, 0, 0), cage=.030, view=(-37, 12), ao=.75, unwrap=66)
def van_far():
    van_body(True); m = {sx: mat(f'chev{sx}', make=lambda n, sx=sx: dict(col=n.img(chevrons(sx))[0], gloss=.5)) for sx in (-1, 1)}
    for sx in (-1, 1): o = slab(f'far door{sx}', [(-.40, -.72), (.40, -.72), (.40, .72), (-.40, .72)], .03, m[sx]); place(o, rot=(0, 0, 180)); same(place(o, (sx * .40, VB['back'] + .02, 1.44)))
def van_leaf(sx):
    """one of its back doors, nought at its hinge (on the ground under it), closed: it reaches in towards the middle. sx: -1 the driver's side"""
    X, z0, z1 = VB['hole']; bk, gm, mt = mat('black', '#0f1012', .30, texel=.5), mat('gunmetal', '#2b2e33', .45, texel=.6), mat('metal', '#8a8e92', .6, True, texel=.6); w = VB['hinge'] - .012; mx = -sx * w / 2; h = z1 - z0 + .04; zc = (z0 + z1) / 2; f = chevrons(sx)
    face = mat(f'chev{sx}', make=lambda n: dict(col=n.img(f)[0], gloss=.5, bump=n.bump(n.noise(.02, 3), .0005)), texel=1.1); box('leaf', (w, .055, h), mat('leaf black', '#1a1d22', .4, texel=.7), (mx, .012, zc), r=.010, lo=0); o = slab('face', rnd_poly([(-w / 2 + .04, -h / 2 + .04), (w / 2 - .04, -h / 2 + .04), (w / 2 - .04, h / 2 - .04), (-w / 2 + .04, h / 2 - .04)], .03, 2), .012, face); place(o, rot=(0, 0, 180)); light(place(o, (mx, .044, zc)))
    q = slab('port frame', rnd_poly([(-.23, -.12), (.23, -.12), (.23, .12), (-.23, .12)], .04, 3), .03, gm, bevel=.008); place(q, rot=(0, 0, 180)); place(q, (mx, .055, 1.90)); q = slab('port', rnd_poly([(-.17, -.065), (.17, -.065), (.17, .065), (-.17, .065)], .03, 2), .012, mat('port glass', '#16262a', .97, texel=1)); place(q, rot=(0, 0, 180)); same(place(q, (mx, .072, 1.90)))
    if sx > 0: P = [(mx + .32, .075, 1.24), (mx + .32, .125, 1.28), (mx + .32, .125, 1.52), (mx + .32, .075, 1.56)]
    else: P = [(mx + .32, .075, 1.24), (mx + .32, .125, 1.28), (mx + .32, .125, 1.52), (mx + .32, .075, 1.56)]
    P = [((mx - sx * .32), b, c) for a, b, c in P]; tube('grab', P, .014, mt, 10, 5, 3, 1)
    for z in (.95, 1.44, 1.94): cyl(f'knuckle{z}', .030, .030, .16, gm, (0, .045, z - .08), seg=20, lo=6)
    band = slab('band', [(-.36, -.10), (.36, -.10), (.36, .10), (-.36, .10)], .004, mat('band', '#14171d', .5, texel=1.3)); place(band, rot=(0, 0, 180)); onto(place(band, (mx, .053, 1.02))); letters('word', 'POLI' if 0 else ('POL' if sx > 0 else 'ICE'), .17, '#f4f6f6', flat((mx, .055, 1.02), (-1, 0, 0), (0, 0, 1)), 1.5, 1.15, step=.3)
@thing('van-door', set='heat', tex=256, tris=260, ref='-', origin=(0, 0, 0), cage=.02, view=(150, 8), ao=.7)
def van_door(): van_leaf(-1)
@thing('van-door-2', set='heat', tex=256, tris=260, ref='-', origin=(0, 0, 0), cage=.02, view=(150, 8), ao=.7)
def van_door2(): van_leaf(1)
@thing('van-wheel', set='heat', tex=384, tris=780, ref='-', origin=(0, 0, 0), cage=.012, view=(-68, 6), ao=.8)
def van_wheel():
    # (its outside faces -x, nought at its middle)
    R = VB['r']; ty = mat('tyre', make=lambda n: (lambda x, y, z: (lambda r, a: dict(col=n.mix('#17181a', '#1f2123', n.noise(.03, 3)), gloss=.12, bump=n.bump(n.mul(n.map(r, R - .035, R - .012, 0, 1), n.map(n.math('SINE', n.add(n.mul(a, 34), n.mul(n.math('ABSOLUTE', x), 40))), -.25, .25, 0, 1)), .012)))(n.math('SQRT', n.add(n.mul(y, y), n.mul(z, z))), n.math('ARCTAN2', y, z)))(*n.xyz()), texel=.8); rim = mat('steel', '#565b61', .5, texel=1.1); bk = mat('black', '#0b0c0d', .2)
    P = [(0, .10), (.060, .10), (.072, .085), (.075, .055), (.13, .050), (.215, .035), (.255, -.02), (.275, -.02), (.288, .125), (.300, .135), (.312, .128), (.36, .150), (.415, .152), (.452, .128), (.468, .085), (.470, 0), (.468, -.085), (.452, -.128), (.36, -.150), (.30, -.13), (0, -.10)]; m = [0] * 9 + [1] * 9 + [2] * 2; Pl = [(0, .10), (.072, .09), (.075, .05), (.215, .035), (.26, -.02), (.288, .13), (.312, .13), (.40, .152), (.455, .125), (.470, .06), (.470, -.06), (.455, -.125), (.36, -.150), (0, -.12)]; ml = [0] * 6 + [1] * 6 + [2]
    o = lathe('wheel', P, [rim, ty, bk], 72, None, 35, m); q = lathe('wheel_l', Pl, [rim, ty, bk], 18, None, 50, ml); LOW.pop(q.name, None); LOW[o.name] = q; place(o, rot=(0, -90, 0))
    for k in range(8): a = k / 8 * TAU; onto(cyl(f'nut{k}', .016, .014, .03, mat('nut', '#a9adb1', .7, True), (-.048, math.sin(a) * .105, math.cos(a) * .105), (0, -90, 0), 6, 6)); a += TAU / 16; onto(cyl(f'hole{k}', .026, .026, .006, bk, (-.0395, math.sin(a) * .185, math.cos(a) * .185), (0, -90, 0), 20, 8))


# ================================================================== WHAT A ROADBLOCK'S MADE OF
@thing('heat-cone', set='heat', tex=192, tris=190, ref='-', origin=(0, 0, 0), cage=.008, view=(-30, 14), ao=.6)
def cone():
    z_ = lambda n: n.xyz()[2]; skin_ = mat('cone', make=lambda n: (lambda z: (lambda b: dict(col=n.mix('#e8420f', '#f2f4f4', b), gloss=n.map(b, 0, 1, .45, .7)))(n.math('MAXIMUM', n.mul(n.map(z, .30, .302, 0, 1, False), n.map(z, .45, .448, 0, 1, False)), n.mul(n.map(z, .54, .542, 0, 1, False), n.map(z, .62, .618, 0, 1, False)))))(z_(n)), texel=1.2)
    box('foot', (.42, .42, .045), mat('foot', '#141516', .3), (0, 0, .0225), r=.012, lo=0); lathe('cone', [(.165, .045), (.160, .06), (.040, .735), (.030, .75), (0, .75)], skin_, 48, 12)
@thing('heat-barrier', set='heat', tex=384, tris=420, ref='-', origin=(0, 0, 0), cage=.012, view=(-28, 12), ao=.6)
def barrier():
    # a board on two feet, red and white, POLICE in the middle of it both sides, two lamps on top
    f = svg('barrier', 1000, 170, '<rect width="1000" height="170" fill="#f0f1f1"/>' + ''.join(f'<path d="M{k * 130 - 60} 170L{k * 130 + 30} 0L{k * 130 + 95} 0L{k * 130 + 5} 170Z" fill="#cf1f22"/>' for k in range(-1, 9)) + '<rect x="255" y="0" width="490" height="170" fill="#123a8c"/><text x="500" y="130" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="126" letter-spacing="6" fill="#fff">POLICE</text>'); g = svg('barrier2', 1000, 90, '<rect width="1000" height="90" fill="#f0f1f1"/>' + ''.join(f'<path d="M{k * 130 - 60} 90L{k * 130 - 12} 0L{k * 130 + 53} 0L{k * 130 + 5} 90Z" fill="#cf1f22"/>' for k in range(-1, 10)))
    gy = mat('leg', '#6d7276', .5, True, texel=.6); A, B = mat('board', make=lambda n: dict(col=n.img(f)[0], gloss=.6), texel=1.6), mat('board 2', make=lambda n: dict(col=n.img(g)[0], gloss=.6), texel=1.1)
    for k in (0, 1):
        for nm, z, h, m in (('board', .88, .34, A), ('low', .46, .18, B)): o = slab(f'{nm}{k}', [(-1.0, -h / 2), (1.0, -h / 2), (1.0, h / 2), (-1.0, h / 2)], .012, m); place(o, rot=(0, 0, 180 * k)); same(place(o, (0, -.012 + .024 * k, z)))
    for sx in (-1, 1):
        same(box(f'post{sx}', (.045, .045, 1.06), gy, (sx * .80, .035 * 0, .55))); box(f'foot{sx}', (.07, .62, .05), mat('foot', '#1a1b1d', .3), (sx * .80, 0, .03), r=.012, lo=0); cyl(f'lamp{sx}', .045, .055, .09, mat('amber lamp', '#ff9a1c', .95, texel=1), (sx * .80, 0, 1.08), seg=24, lo=8, bevel=.015)
@thing('heat-sign', set='heat', tex=256, tris=130, ref='-', origin=(0, 0, 0), cage=.010, view=(-24, 10), ao=.6)
def sign():
    f = svg('stopsign', 600, 600, '<rect width="600" height="600" rx="34" fill="#f2f3f3"/><rect x="16" y="16" width="568" height="568" rx="24" fill="#1147a8"/><rect x="30" y="30" width="540" height="540" rx="16" fill="none" stroke="#fff" stroke-width="10"/><text x="300" y="190" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="128" fill="#fff">POLICE</text><rect x="60" y="232" width="480" height="8" fill="#fff"/><text x="300" y="380" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="150" fill="#ffe13a">ROAD</text><text x="300" y="520" text-anchor="middle" font-family="Liberation Sans" font-weight="700" font-size="124" fill="#ffe13a">CLOSED</text>')
    m, gy = mat('sign', make=lambda n: dict(col=n.img(f)[0], gloss=.6), texel=1.5), mat('leg', '#6d7276', .5, True, texel=.5); o = slab('face', [(-.40, -.40), (.40, -.40), (.40, .40), (-.40, .40)], .012, m); place(o, rot=(-10, 0, 0)); same(place(o, (0, -.12, .72))); o = slab('rear', [(-.40, -.40), (.40, -.40), (.40, .40), (-.40, .40)], .010, mat('sign back', '#3a3d41', .4)); place(o, rot=(-10, 0, 0)); same(place(o, (0, -.107, .72)))
    for sx in (-1, 1): same(tube(f'front{sx}', [(sx * .36, -.215, 0), (sx * .36, -.03, 1.12)], .016, gy, 5, 5, 1, 1)); same(tube(f'rear{sx}', [(sx * .36, .28, 0), (sx * .36, -.03, 1.10)], .016, gy, 5, 5, 1, 1))
@thing('heat-spikes', set='heat', tex=256, tris=560, ref='-', origin=(0, 0, 0), cage=.008, view=(-34, 30), ao=.6)
def spikes():
    # one length of the spike strip, 1.8 m along x: black arms crossing like a garden trellis, a hollow steel spike at every joint
    bk, st, yl = mat('arm', '#15161a', .35), mat('spike', '#c9ced2', .85, True, texel=1.3), mat('end', YEL, .5); L, W, n = 1.8, .36, 6; q = L / n
    for k in range(n):
        for sg in (-1, 1): a = math.degrees(math.atan2(W * sg, q)); same(box(f'arm{k}{sg}', (math.hypot(q, W), .030, .016), bk, (-L / 2 + q * (k + .5), 0, .012 + .008 * (sg > 0)), (0, 0, a)))
    for k in range(n + 1):
        for y in (-W / 2, W / 2): x = -L / 2 + q * k; same(cyl(f'joint{k}{y}', .026, .026, .026, bk, (x, y, 0), seg=5, lo=5)); same(cyl(f'sp{k}{y}', .013, .002, .085, st, (x, y, .024), (0, 0, 20), 4, 4))
    for k in range(n): x = -L / 2 + q * (k + .5); same(cyl(f'mid{k}', .013, .002, .085, st, (x, 0, .024), (0, 0, 20), 4, 4))
    for y in (-W / 2, W / 2): onto(box(f'tab{y}', (.05, .05, .02), yl, (-L / 2, y, .02), r=.004))


if __name__ == '__main__': make()
