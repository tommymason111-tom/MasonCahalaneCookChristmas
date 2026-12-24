# The six guns of the dream (js/xmas/dream/guns_look.js), every one made up here: a pistol, a pump shotgun, an AK-47, an RPG, a minigun and a 1950s toy
# ray gun, and the bits of each that move. In MILLIMETRES here, each gun in its own space: x right, y FORWARD down the barrel, z up, and nought in
# the middle of the fist that holds its grip; every moving part is left in its place on the gun (origin 0), and the game knows where it pivots.
#   run.sh guns.py [-q] gn_pistol gn_pistol_slide ...        ONLY=guns python pack.py
from base import *
MM = 0.001
Z0 = (0, 0, 0)


# ---- shapes
def rake(deg):
    """a grip leaning back by deg: (f forward of the fist's middle, h up the grip) -> (y, z)"""
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); return lambda f, h, *r: (f * c + h * s, -f * s + h * c, *r)
def rnd(L, n=4):
    """an outline [(y, z) or (y, z, how round this corner is), ...] with its corners rounded"""
    out = []
    for i, p in enumerate(L):
        if len(p) < 3 or p[2] <= 0: out.append((p[0], p[1])); continue
        a, b, c = np.array(L[i - 1][:2], 'f8'), np.array(p[:2], 'f8'), np.array(L[(i + 1) % len(L)][:2], 'f8'); u, v = a - b, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v); u /= lu; v /= lv; ang = math.acos(np.clip(u @ v, -1, 1))
        t = min(p[2] / max(1e-6, math.tan(ang / 2)), lu * 0.499, lv * 0.499); p0, p1 = b + u * t, b + v * t
        for k in range(n + 1): s = k / n; out.append(tuple(p0 * (1 - s) ** 2 + 2 * b * s * (1 - s) + p1 * s * s))
    return out
def fair(L, bevel): return [(*p[:2], max(p[2], bevel * 1.2)) if len(p) > 2 and p[2] > 0 else p for p in L]      # (a corner's never tighter than the rounded edge that has to go round it)
def prof(name, L, w, m, x=0, bevel=1.0, holes=(), seg=3, lo=1, n=4):
    """a flat shape seen from the side, L = [(y, z[, round])...], w thick across the gun, its middle at x"""
    k = lambda q: [(a * MM, b * MM) for a, b in rnd(fair(q, bevel), n)]; return place(slab(name, k(L), w * MM, m, bevel=bevel * MM, seg=seg, lo=lo, holes=[k(h) for h in holes]), (x * MM, 0, 0), (0, 0, 90))
def bar(name, L, y0, y1, m, bevel=0.8, holes=(), seg=3, lo=1, n=4):
    """a shape seen from behind, L = [(x, z[, round])...], going from y0 to y1 along the gun"""
    k = lambda q: [(a * MM, b * MM) for a, b in rnd(fair(q, bevel), n)]; return slab(name, k(L), (y1 - y0) * MM, m, (0, (y0 + y1) / 2 * MM, 0), bevel=bevel * MM, seg=seg, lo=lo, holes=[k(h) for h in holes])
def turn(name, P, m, x=0, z=0, seg=56, lo=12, mats=None, smooth=35, squash=None):
    """turned on a lathe, along the gun: P = [(radius, y), ...]"""
    return place(lathe(name, [(r * MM, y * MM) for r, y in P], m, seg, lo, smooth, mats, squash=squash), (x * MM, 0, z * MM), (-90, 0, 0))
def rod(name, r, y0, y1, m, x=0, z=0, b=0.8, seg=48, lo=10): return turn(name, [(0, y0), (r - b, y0), (r, y0 + b), (r, y1 - b), (r - b, y1), (0, y1)], m, x, z, seg, lo)
def pipe(name, r, inner, y0, y1, m, dark, x=0, z=0, b=0.8, deep=30, seg=48, lo=10):
    """a barrel, y1 its open end"""
    return turn(name, [(0, y0), (r - b, y0), (r, y0 + b), (r, y1 - b), (r - b, y1), (inner + 0.5, y1), (inner, y1 - 0.6), (inner, y1 - deep), (0, y1 - deep)], [m, dark], x, z, seg, lo, mats=[0, 0, 0, 0, 0, 0, 1, 1])
def blk(name, s, at, m, r=0.8, rot=Z0, seg=3, lo=1, taper=None): return box(name, tuple(q * MM for q in s), m, tuple(q * MM for q in at), rot, r * MM, seg, lo, taper)
def across(name, r, x0, x1, y, z, m, b=0.4, seg=32, lo=8):
    """a pin or a knob through the gun, from x0 to x1"""
    return place(lathe(name, [(0, 0), (r - b, 0), (r, b), (r, abs(x1 - x0) - b), (r - b, abs(x1 - x0)), (0, abs(x1 - x0))] if False else [(0, 0), ((r - b) * MM, 0), (r * MM, b * MM), (r * MM, (abs(x1 - x0) - b) * MM), ((r - b) * MM, abs(x1 - x0) * MM), (0, abs(x1 - x0) * MM)], m, seg, lo), (min(x0, x1) * MM, y * MM, z * MM), (0, 90, 0))
def screw(name, x, y, z, m, r=3.2, side=1, turned=25):
    """a slotted screw head on its side (only baked on)"""
    a = across(name, r, x - 0.6 * side, x + 0.7 * side, y, z, m, 0.3); s = blk(name + 's', (0.9, r * 1.7, 0.9), (x + 0.55 * side, y, z), DARK(), 0, (turned, 0, 0)); return onto(a, s)
def cut(o, *L):
    """these taken out of it (out of its light version as well)"""
    for q in (o, LOW.get(o.name)):
        if not q or isinstance(q, str): continue
        for c in L:
            b = q.modifiers.new('b', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.modifiers.clear(); q.data = me
        shade(q, 35)
    for c in L:
        l = LOW.pop(c.name, None)
        if l and not isinstance(l, str): bpy.data.objects.remove(l)
        bpy.data.objects.remove(c)
    return o

def dent(o, *L):
    """pressed or milled a little way in: only in the detailed one, so it's all in the bumps and costs nothing"""
    low = LOW.pop(o.name, None); cut(o, *L)
    if low is not None: LOW[o.name] = low
    return o
def WORN(): return mat('worn', make=lambda n: dict(col=n.mix('#b9bec8', '#5b606a', n.map(n.noise(0.003, 4, 0.7), 0.45, 0.62, 0, 0.75)), gloss=0.5))      # (what's cut into it, the edges of it rubbed bright)
def stamp(name, s, size, x, y, z, side=1, m=None, lean=0, deep=0.12):
    """letters cut in its side (side 1: its right), to be read stood on that side of it; (y, z) their middle"""
    return onto(text(name, s, size * MM, deep * MM, m or WORN(), (x * MM, y * MM, z * MM), (90 , 0, 90 * side)))
def paintmark(name, s, size, x, y, z, side=1, col='#d8cfa0'): return stamp(name, s, size, x, y, z, side, mat('mark' + col[1:], make=lambda n: dict(col=n.mix(col, '#55584a', n.map(n.noise(0.004, 4, 0.7), 0.52, 0.66, 0, 0.8)), gloss=0.25)), deep=0.06)


# ---- what they're made of. (the edges that rub are worn bright: how far the corner's own normal is from a rounded one)
def edge(n, r=1.1):
    b = n.new('ShaderNodeBevel', samples=6); b.inputs['Radius'].default_value = r * MM; g = n.new('ShaderNodeNewGeometry'); d = n.new('ShaderNodeVectorMath', operation='DOT_PRODUCT'); n.l.new(b.outputs[0], d.inputs[0]); n.l.new(g.outputs['Normal'], d.inputs[1]); return n.map(d.outputs['Value'], 0.99, 0.80, 0, 1)
def steel(name, col, dark, worn='#a9adb3', gloss=0.55, wear=0.8, grit=0.0005, depth=0.00005, ribs=None, texel=1.0):
    """blued or bare steel, cloudy, fine scratches along it, its edges rubbed. ribs: (y from, y to, how far apart, how deep, lean) grip cuts across it"""
    def mk(n):
        big = n.noise(0.03, 5, 0.65); fine = n.noise(grit, 2, at=n.scale(n.obj(), (1, 0.12, 1))); e = n.mul(edge(n), n.mul(n.map(n.noise(0.004, 4, 0.7), 0.30, 0.62, 0.15, 1), wear)); h = n.mul(fine, 1); c = n.mix(n.mix(col, dark, n.map(big, 0.35, 0.7, 0, 0.55)), worn, e); b = n.bump(fine, depth)
        for y0, y1, d, dp, lean in ([] if not ribs else [ribs] if not isinstance(ribs[0], tuple) else ribs):
            x, y, z = n.xyz(); u = n.add(y, n.mul(z, lean)); on = n.mul(n.math('GREATER_THAN', u, y0 * MM), n.math('LESS_THAN', u, y1 * MM)); saw = n.math('PINGPONG', u, d * MM / 2); w = n.map(saw, d * MM * 0.13, d * MM * 0.30, 0, 1); g = n.add(n.mul(on, w), n.math('SUBTRACT', 1.0, on)); c = n.mix(n.mix(c, '#0c0d0f', 0.75), c, g); b = n.bump(g, dp * MM, b)
        return dict(col=c, gloss=n.map(n.noise(0.012, 4), 0.3, 0.7, gloss * 0.7, gloss), bump=b)
    return mat(name, metal=True, make=mk, texel=texel)
def BLUE(): return steel('blue', '#646a76', '#474c56', '#b9bdc4', 0.60)
def GREY(): return steel('grey', '#8d9197', '#6a6e75', '#d0d3d8', 0.62)
def BRIGHT(): return steel('bright', '#c9ccd1', '#a2a6ac', '#eef0f3', 0.78, 0.5)
def BLACK(): return steel('black', '#4a4d54', '#34363c', '#9b9fa6', 0.42, 0.7)
def BRASS(): return steel('brass', '#e0ae52', '#b98634', '#f7dc9a', 0.78, 0.6)
def DARK(): return mat('dark', '#0a0a0b', 0.08)
def poly(name='poly', col='#2b2d31', gloss=0.28, stipple=0.0007, depth=0.00009):
    return mat(name, make=lambda n: dict(col=n.mix(n.mix(col, '#1d1e21', n.map(n.noise(0.02, 4), 0.35, 0.7)), '#6b6d72', n.mul(edge(n, 0.9), 0.35)), gloss=gloss, bump=n.bump(n.voronoi(stipple), depth)))
def wood(name, a, b, c, axis='Y', gloss=0.5, size=0.006, depth=0.00016, check=None):
    """oiled wood, the grain along an axis, its edges a bit pale. check: how fine the diamond cuts of a grip are (mm)"""
    k = {'X': (0.05, 1, 1), 'Y': (1, 0.05, 1), 'Z': (1, 1, 0.05)}[axis]
    def mk(n):
        at = n.scale(n.obj(), k); g = n.noise(size, 4, 0.6, at=at, distort=0.6); f = n.noise(size * 0.2, 3, 0.6, at=at); pore = n.map(f, 0.30, 0.42, 1, 0); col = n.mix(n.mix(n.ramp(n.add(n.mul(g, 0.7), n.mul(f, 0.3)), [(0.32, a), (0.5, b), (0.68, c)]), a, n.mul(pore, 0.6)), c, n.mul(edge(n, 1.6), 0.5)); bp = n.bump(n.add(g, n.mul(f, 0.6)), depth)
        if check:
            x, y, z = n.xyz(); d = check * MM; p = n.math('PINGPONG', n.add(z, n.mul(y, 0.62)), d / 2); q = n.math('PINGPONG', n.math('SUBTRACT', z, n.mul(y, 0.62)), d / 2); h = n.map(n.math('MINIMUM', p, q), 0, d * 0.22, 0, 1); col = n.mix(n.mix(col, '#1c0d06', 0.72), col, h); bp = n.bump(h, d * 0.28, bp)
        return dict(col=col, gloss=gloss, bump=bp)
    return mat(name, make=mk)
WALNUT = lambda **k: wood('walnut' + str(k.get('check', '')) + k.get('axis', 'Y'), '#46210f', '#7d4322', '#a9693a', **k)
def LAMI(axis='Y'):
    """the AK's: birch glued up in layers and stained orange-red"""
    def mk(n):
        x, y, z = n.xyz(); at = n.scale(n.obj(), (1, 0.05, 1)); w = n.add(n.add(z, n.mul(y, 0.08)), n.mul(n.noise(0.05, 3), 0.006)); ply = n.map(n.math('PINGPONG', w, 0.0016), 0.0001, 0.0014, 0, 1); g = n.noise(0.004, 4, 0.6, at=at); f = n.noise(0.0012, 3, 0.6, at=at)
        col = n.mix(n.ramp(n.add(n.mul(ply, 0.30), n.mul(g, 0.70)), [(0.2, '#6e2a10'), (0.5, '#96451b'), (0.8, '#b5652d')]), '#451607', n.mul(n.map(f, 0.3, 0.42, 1, 0), 0.5)); return dict(col=n.mix(col, '#d69a5c', n.mul(edge(n, 1.8), 0.40)), gloss=0.62, bump=n.bump(n.add(g, f), 0.0001))
    return mat('lami', make=mk)
def paint(name, col, gloss=0.35, chips=0.6, under='#8c8f94', metal=False):
    """painted metal, chipped along its edges"""
    return mat(name, make=lambda n: dict(col=n.mix(n.mix(col, n.mix(col, '#101010', 0.28), n.map(n.noise(0.035, 5, 0.65), 0.4, 0.75)), under, n.mul(n.mul(edge(n, 1.0), n.map(n.noise(0.003, 4, 0.75), 0.42, 0.55, 0, 1)), chips)), gloss=gloss, bump=n.bump(n.noise(0.0009, 2), 0.00003)))
def enamel(name, col, gloss=0.92): return mat(name, make=lambda n: dict(col=n.mix(col, n.mix(col, '#ffffff', 0.35), n.mul(edge(n, 1.4), 0.5)), gloss=gloss))
def chrome(): return mat('chrome', '#dfe4ea', 0.94, metal=True)
def rubber(): return mat('rubber', '#17181a', 0.12, make=lambda n: dict(col='#1b1c1f', gloss=0.12, bump=n.bump(n.noise(0.0006, 2), 0.00006)))


def loft(name, rows, m, p=3.0, seg=48, lo=12, ends=1.5):
    """a skin over sections along the gun: rows = [(y, z of its bottom, z of its top, half its width), ...]. p: how square they are (2 an oval)"""
    return _skin(name, [(lambda c, s, y=y, z0=z0, z1=z1, h=h: (c * h, y, (z0 + z1) / 2 + s * (z1 - z0) / 2)) for y, z0, z1, h in rows], m, p, seg, lo, ends, [min(z1 - z0, h * 2) for _, z0, z1, h in rows])
def _skin(name, F, m, p, seg, lo, ends, wide):
    def make(n, k, nm):
        P, Q = [], []; sq = lambda v: math.copysign(abs(v) ** (2 / p), v); at = [i / k for i in range((len(F) - 1) * k + 1)]
        ring = lambda t, g: (lambda i, u: [tuple((np.array(F[i](g * sq(math.cos(j / n * TAU)), g * sq(math.sin(j / n * TAU)))) * (1 - u) + np.array(F[min(i + 1, len(F) - 1)](g * sq(math.cos(j / n * TAU)), g * sq(math.sin(j / n * TAU)))) * u) * MM) for j in range(n)])(min(int(t), len(F) - 1), t - min(int(t), len(F) - 1))
        R = [ring(0, 1 - 2 * ends / wide[0])] + [ring(0.02, 1)] + [ring(t, 1) for t in at[1:-1]] + [ring(len(F) - 1.02, 1)] + [ring(len(F) - 1, 1 - 2 * ends / wide[-1])]; V = [q for r in R for q in r]; f = [[a * n + j, a * n + (j + 1) % n, (a + 1) * n + (j + 1) % n, (a + 1) * n + j] for a in range(len(R) - 1) for j in range(n)] + [list(range(n))[::-1], [(len(R) - 1) * n + j for j in range(n)]]; return mesh(nm, V, f, m, 50)
    o = make(seg, 6, name); LOW[o.name] = make(lo, 1, name + '_lo'); return o
def grip(name, R, m, w=30, top=44, bot=-50, f0=-24, f1=21, p=3.0, belly=2.0, lo=12, foot=(0, 0), up=14):
    """a pistol grip leaning back, rounded to a hand (up: how much further its front goes up into the gun)"""
    H = [(bot, f0 - foot[1], f1 + foot[0], 0.95), (bot * 0.72, f0 - 1.6 - foot[1] * 0.5, f1 + 0.4 + foot[0] * 0.4, 1), (bot * 0.36, f0 - 1.6, f1 + belly * 0.8, 1.02), (0, f0, f1 + belly, 1.02), (top * 0.45, f0 + 1.6, f1 + 0.3, 1), (top, f0 + 3, f1 - 1.5, 0.98)]
    def row(h, a, b, k):
        def f(c, s): q = (a + b) / 2 + c * (b - a) / 2; hh = bot + (h - bot) * (top + up * (q - f0) / (f1 - f0) - bot) / (top - bot); y, z = R(q, hh); return (s * w / 2 * k, y, z)
        return f
    return _skin(name, [row(*q) for q in H], m, p, 48, lo, 1.6, [w] * len(H))
def trigger(R=None, y=50, z=42, m=None, name='trigger', w=7, drop=25):
    """the trigger itself: hangs from (y - 6, z), its front hollowed for a finger"""
    return prof(name, [(y - 9, z + 4), (y - 1, z + 4), (y - 2.5, z - drop * 0.35, 6), (y - 1.5, z - drop * 0.68, 6), (y + 2.5, z - drop, 1.5), (y - 1.5, z - drop - 1.5, 1.5), (y - 6.5, z - drop * 0.7, 6), (y - 8.5, z - drop * 0.3, 6)], w, m or BRIGHT(), bevel=1.4, seg=3, lo=1, n=2)
def guard(name, y0, y1, z0, z1, m, w=11, t=3.4, r=9, front=0):
    """the trigger guard: a loop from the frame's underside"""
    return prof(name, [(y0, z1), (y0, z0, r), (y1, z0, r), (y1 + front, z1), (y1 - t + front, z1), (y1 - t, z0 + t, r - 2), (y0 + t, z0 + t, r - 2), (y0 + t, z1)], w, m, bevel=1.1, n=4)


# ================================================================ THE PISTOL (its slide, hammer and trigger move)
PR = rake(17)
@thing('gn_pistol', set='guns', tex=768, tris=2600, ao=0.75, cage=0.0022, origin=Z0, view=(60, 10))
def pistol():
    f = BLACK(); g = poly(); b = GREY()
    prof('frame', [(-39, 53, 3), (-39, 59, 1), (134, 59, 1), (134, 47, 4), (80, 45, 2), (22, 42, 2), (-12, 42, 8), (-30, 49, 6)], 24, f, bevel=1.4)
    grip('grip', PR, f, w=27, p=4.2, lo=16); 
    for s in (-1, 1):
        prof('panel%d' % s, [PR(-17, 33, 5), PR(15, 30, 5), PR(17, -2, 9), PR(16, -42, 5), PR(-20, -42, 5), PR(-20, -14, 9)], 3.2, WALNUT(check=2.6), x=s * 13.6, bevel=1.3, seg=3, lo=1, n=3); screw('ps%d' % s, s * 15.2, *PR(-2, -6), BRASS(), 3.0, s, 20 + s * 30)
    prof('mag', [PR(21, -49, 2), PR(27, -56, 3), PR(-24, -57, 3), PR(-24, -49, 2)], 25, g, bevel=2.0)
    guard('guard', 21, 79, 13, 46, f, front=1)
    # the barrel, there to be seen when the slide's back; the hood of it in the slide's window
    pipe('barrel', 7.4, 4.6, 60, 160, BRIGHT(), DARK(), 0, 73, deep=40, seg=40, lo=12); blk('hood', (17, 40, 16), (1.0, 57, 75), BRIGHT(), 1.2); rod('spring', 4.2, 70, 128, b, 0, 62.5, lo=6)
    # the rail under the front of it, and all the little levers
    for i in range(3): onto(blk('slot%d' % i, (25.5, 3.4, 5), (0, 96 + i * 11, 46.5), DARK(), 0.4))
    prof('stop', [(12, 53, 2), (44, 55, 2), (45, 59, 1.5), (30, 60, 1), (12, 58, 2)], 3, b, x=-13, bevel=0.6); prof('safety', [(-34, 52, 2), (-14, 51, 2), (-13, 56, 2), (-34, 58, 2)], 3.4, b, x=-13.2, bevel=0.7); onto(across('pinA', 2.2, 11.6, 12.6, 40, 52, b), across('pinB', 2.6, 11.6, 12.7, -22, 53, b), across('pinC', 2.2, -12.7, -11.6, 60, 51, b))
    # its frame: a milled line along it, the number, the maker's name; a cross-cut magazine button; the front of the grip cut for fingers
    for s in (-1, 1): onto(blk('line%d' % s, (0.5, 92, 0.9), (s * 12.05, 84, 55.5), DARK(), 0))
    stamp('serial', 'No. 251224', 3.6, 12.02, 98, 51.6, 1); stamp('maker', 'NIGHTCAP ARMS', 3.4, -12.02, 98, 51.6, -1); onto(across('pinD', 1.8, 11.6, 12.7, 6, 50, b), across('pinE', 1.8, -12.7, -11.6, 6, 50, b))
    across('magbtn', 4.2, -16.0, -10, 26, 36, b, 0.8, lo=8)
@thing('gn_pistol_slide', set='guns', tex=512, tris=1150, ao=0.7, cage=0.0016, origin=Z0, view=(60, 14))
def pistol_slide():
    m = steel('slide', '#646a76', '#4b505b', '#c3c7ce', 0.66, ribs=((-38, 0, 3.6, 0.8, -0.12), (118, 142, 3.6, 0.8, -0.12)), wear=0.9)
    # (its top's rounded over, with a flat along the middle cut fine so it doesn't shine in your eye)
    o = bar('slide', [(-12.6, 59, 0.6), (12.6, 59, 0.6), (13, 73.5, 2), (11.6, 80.5, 5), (7.6, 86.2, 4), (3.4, 87.4, 1), (-3.4, 87.4, 1), (-7.6, 86.2, 4), (-11.6, 80.5, 5), (-13, 73.5, 2)], -44, 158, m, bevel=0.9, n=3)
    for i in range(3): onto(blk('fine%d' % i, (0.5, 150, 0.5), (-2 + i * 2, 62, 87.35), DARK(), 0))
    for s in (-1, 1): onto(blk('groove%d' % s, (0.7, 96, 1.1), (s * 13.0, 60, 65.2), DARK(), 0))
    stamp('model', 'MODEL 25', 6.0, -13.03, 70, 71.4, -1); stamp('bore', '9 mm', 4.2, -13.03, 34, 71.2, -1); stamp('no', '251224', 4.0, 13.03, 100, 70.6, 1)
    cut(o, blk('port', (22, 38, 22), (9.5, 57, 82.5), m, 0, lo=0), rod('mouth', 8.2, 112, 170, m, 0, 73, 0, 40, 14)); 
    onto(blk('extract', (1.6, 24, 4), (12.6, 24, 73), GREY(), 0.4))
    prof('fsight', [(140, 86), (141, 92.5, 1), (149, 92.5, 1), (155, 86)], 3.6, BLACK(), bevel=0.4); prof('rsight', [(-40, 86), (-39, 93.5, 1), (-30, 93, 1), (-24, 86)], 17, BLACK(), bevel=0.6); onto(blk('notch', (3.8, 14, 5), (0, -36, 93.4), DARK(), 0)); w = mat('dot', '#eef0ea', 0.3)
    for x in (-5.4, 5.4): onto(across('d%g' % x, 1.3, x - 0.01, x + 0.01, 0, 0, w)) if False else onto(place(cyl('d%g' % x, 1.4 * MM, 1.4 * MM, 0.4 * MM, w), (x * MM, -39.4 * MM, 90.4 * MM), (90, 0, 0)))
@thing('gn_pistol_hammer', set='guns', tex=64, tris=140, ao=0.5, cage=0.0012, origin=Z0)
def pistol_hammer(): prof('hammer', [(-45, 54, 2), (-36, 54, 2), (-36, 66, 3), (-41, 76, 4), (-51, 84, 1.5), (-55, 81, 1.5), (-47, 73, 4), (-46, 63, 4)], 7.4, steel('ham', '#8d9197', '#6a6e75', ribs=(-60, -46, 2.4, 0.6, 0.4)), bevel=0.8, n=2)
@thing('gn_pistol_trig', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def pistol_trig(): trigger(y=50, z=43, drop=24)


# ================================================================ THE SHOTGUN (the pump, the bolt in its window and the trigger move)
SR = rake(22)
@thing('gn_shotgun', set='guns', tex=1024, tris=3500, ao=0.8, cage=0.0025, origin=Z0, view=(60, 10))
def shotgun():
    m = BLUE(); k = BLACK(); w = WALNUT(check=3.0, gloss=0.55)
    o = prof('receiver', [(1, 44, 4), (1, 66, 6), (-9, 88, 4), (4, 97, 9), (206, 97, 2), (206, 40, 2), (150, 38, 6), (22, 38, 3)], 35, m, bevel=3.2, seg=4, lo=1)
    cut(o, blk('port', (16, 66, 23), (15.5, 132, 78), m, 0, lo=0), blk('load', (17, 74, 10), (0, 146, 38), m, 0, lo=0))
    onto(blk('lifter', (15, 70, 2), (0, 146, 43.5), GREY(), 0.6)); prof('tang', [(-8, 86, 2), (4, 92, 2), (6, 60), (-1, 60, 4)], 24, m, bevel=3)
    grip('grip', SR, w, w=31, top=52, bot=-54, f0=-25, f1=21, foot=(7, 8)); prof('cap', [SR(27, -53, 2), SR(28, -58, 3), SR(-32, -58, 3), SR(-32, -53, 2)], 27, k, bevel=2.4); onto(place(cyl('capscrew', 3 * MM, 3 * MM, 1 * MM, BRASS()), tuple(q * MM for q in (0, *SR(-2, -59))), (158, 0, 0)))
    guard('guard', 24, 93, 6, 41, k, w=13, r=11, front=3); across('safe', 4.4, -9, 9, 97, 33, GREY(), 0.8); onto(across('p1', 3, 17, 18.2, 40, 52, GREY()), across('p2', 3, 17, 18.2, 186, 52, GREY()), across('p3', 3, -18.2, -17, 40, 52, GREY()), across('p4', 3, -18.2, -17, 186, 52, GREY()))
    # its sides: a border line cut round them, corners turned in; the name, the bore; its action button
    for s in (-1, 1):
        x = s * 17.52
        for nm, w0, h0, y, z in (('t', 176, 0.8, 104, 92), ('b', 150, 0.8, 117, 47), ('f', 0.8, 45, 195, 69.5), ('k', 0.8, 32, 13, 74)): onto(blk('bord%s%d' % (nm, s), (0.4, w0, h0 * 1.15), (x, y, z), WORN(), 0))
        for y, z in ((195, 92), (195, 47), (15, 92)): onto(across('cnr%d%d%d' % (s, y, z), 3.4, s * 17.3, s * 17.74, y, z, WORN(), 0.05), across('cnt%d%d%d' % (s, y, z), 2.3, s * 17.3, s * 17.82, y, z, DARK(), 0.05))
    stamp('maker', 'NIGHTCAP', 8.4, 17.53, 54, 74, 1); stamp('maker2', 'ARMS', 6.4, 17.53, 54, 64, 1); stamp('gauge', '12 GAUGE', 6.0, -17.53, 40, 62, -1); stamp('gaugeR', '12 GAUGE   No. 251224', 4.6, 17.53, 126, 56, 1); onto(across('release', 3.6, 17.4, 19.2, 112, 39.8 + 4, GREY(), 0.7))
    # the barrel, the rib along the top of it, the bead; the tube the shells wait in
    pipe('barrel', 11.6, 9.2, 200, 566, m, DARK(), 0, 80, deep=60, lo=14); prof('rib', [(206, 91), (206, 98.5), (560, 98.5), (560, 91)], 6.5, m, bevel=0.3, holes=[[(a, 92), (a, 95.8), (a + 34, 95.8), (a + 34, 92)] for a in range(216, 540, 44)], n=1); LOW['rib'] = prof('rib_l', [(206, 90), (206, 98.5), (560, 98.5), (560, 90)], 6.5, m, bevel=0); LOW.pop('rib_l', None)
    ball('bead', 2.6 * MM, BRASS(), (0, 553 * MM, 100.6 * MM), sub=3, lo=1); rod('tube', 12.8, 200, 498, m, 0, 50, 0.6, lo=12)
    turn('nut', [(0, 496), (13, 496), (15, 498), (15, 519), (13, 523), (9, 524), (8.4, 527), (0, 528)], steel('nut', '#646a76', '#474c56', ribs=(500, 517, 3.0, 0.7, 0)), 0, 50, lo=12); prof('clamp', [(470, 36, 5), (470, 96, 6), (482, 96, 6), (482, 36, 5)], 12, m, bevel=2); torus('sling', 8 * MM, 1.6 * MM, k, (0, 476 * MM, 29 * MM), (0, 90, 0), 36, 10, (10, 5))
    # four spare shells down its side
    r = mat('shellred', make=lambda n: dict(col=n.mix('#c8201c', '#8f120f', n.map(n.noise(0.02), 0.4, 0.7)), gloss=0.55, bump=n.bump(n.wave(0.0016, 'Y'), 0.00012)))
    prof('carrier', [(70, 54, 3), (70, 74, 3), (160, 74, 3), (160, 54, 3)], 4, rubber(), x=-19, bevel=1)
    for i in range(4):
        y = 81 + i * 22.6; L = lathe('sh%d' % i, [(0, 0), (9.8 * MM, 0), (9.8 * MM, 2.4 * MM), (8.8 * MM, 3 * MM), (8.8 * MM, 15 * MM), (9.0 * MM, 15.2 * MM), (9.0 * MM, 56 * MM), (7.4 * MM, 59 * MM), (3 * MM, 57.5 * MM), (0, 57.5 * MM)], [BRASS(), r], 40, 9, mats=[0, 0, 0, 0, 1, 1, 1, 1, 1]); place(L, (-28.5 * MM, y * MM, 35 * MM)); q = tube('loop%d' % i, [(-19 * MM, (y - 11) * MM, 64 * MM), (-28 * MM, (y - 10.6) * MM, 64 * MM), (-39 * MM, y * MM, 64 * MM), (-28 * MM, (y + 10.6) * MM, 64 * MM), (-19 * MM, (y + 11) * MM, 64 * MM)], 1.6 * MM, rubber(), 8, 4, 5, 1, flat=6)
@thing('gn_shotgun_pump', set='guns', tex=384, tris=900, ao=0.8, cage=0.002, origin=Z0, view=(60, 10))
def shotgun_pump():
    P = [(0, 280), (15, 280), (19, 282)]
    for i in range(9): y = 288 + i * 13; P += [(21.4, y), (21.8, y + 3), (21.8, y + 7), (21.4, y + 9.5), (19.2, y + 11.2)]
    P += [(19.4, 407), (17, 411), (14, 412), (0, 412)]; o = turn('pump', P, WALNUT(gloss=0.5), 0, 49, 56, 12, squash=(1.04, 1.0)); l = LOW['pump']
    LO = turn('pump_l', [(0, 280), (15, 280), (21, 284), (21.6, 345), (21, 406), (16, 412), (0, 412)], WALNUT(gloss=0.5), 0, 49, 12, None, squash=(1.04, 1.0)); LOW.pop('pump_l', None); bpy.data.objects.remove(l); LOW['pump'] = LO
    for s in (-1, 1): blk('arm%d' % s, (2.6, 96, 9), (s * 13.6, 238, 50), BRIGHT(), 0.6)
@thing('gn_shotgun_bolt', set='guns', tex=128, tris=160, ao=0.5, cage=0.0015, origin=Z0)
def shotgun_bolt(): bar('bolt', [(-13, 66, 3), (13, 66, 3), (16.2, 78, 3), (12, 91, 4), (-13, 91, 4)], 97, 168, BRIGHT(), bevel=1); onto(blk('claw', (2, 26, 6), (15.4, 152, 78), GREY(), 0.5)); onto(across('hole', 2.6, 15, 17, 118, 78, DARK()))
@thing('gn_shotgun_trig', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def shotgun_trig(): trigger(y=52, z=37, drop=24, m=BRASS(), w=8)


# ================================================================ THE AK-47 (bolt and its handle, magazine, selector and trigger move)
AR = rake(20)
@thing('gn_ak', set='guns', tex=1024, tris=3900, ao=0.8, cage=0.0028, origin=Z0, view=(60, 8))
def ak():
    m = BLUE(); k = BLACK(); w = LAMI()
    o = prof('receiver', [(-38, 58, 2), (-38, 99, 2), (214, 99, 1), (214, 58, 1)], 31, m, bevel=1.5); cut(o, blk('slot', (12, 92, 13), (14, 140, 96), m, 0, lo=0), blk('well', (24, 66, 16), (0, 134, 58), m, 0, lo=0))
    # pressed out of sheet: the dimple over the magazine, the step along its top edge, the line of the steel block riveted in its front and its back
    dent(o, *[prof('dimple%d' % s, [(120, 66, 5), (120, 82, 5), (176, 82, 5), (176, 66, 5)], 3.0, m, x=s * 16.2, bevel=0.6) for s in (-1, 1)])
    for s in (-1, 1):
        x = s * 15.52; onto(blk('step%d' % s, (0.6, 250, 1.0), (x, 88, 92.6), DARK(), 0)); onto(blk('trf%d' % s, (0.4, 0.8, 34), (x, 182, 76), DARK(), 0)); onto(blk('trb%d' % s, (0.4, 0.8, 30), (x, -10, 76), DARK(), 0))
        for i, (y, z) in enumerate(((205, 88), (190, 88), (-30, 88), (134, 62), (112, 70))): onto(across('rw%d%d' % (i, s), 2.7, s * 15.2, s * 16.3, y, z, GREY(), 0.8))
    stamp('maker', 'NIGHTCAP ARMS', 5.0, -15.54, 62, 84, -1); stamp('serial', 'No. 251224', 4.6, -15.54, 62, 76, -1); stamp('one', '1', 5.4, 15.54, 128, 88.4, 1); stamp('all', 'ALL', 4.2, 15.54, 128, 99.5 - 17, 1) if False else None
    # the ribbed cover over the top, the block with the back sight on it
    o = bar('cover', [(-15, 97), (15, 97), (15, 104, 7), (9, 114, 6), (-9, 114, 6), (-15, 104, 7)], -34, 205, m, bevel=1.6, n=3); cut(o, blk('slot2', (12, 92, 13), (15.5, 140, 98), m, 0, lo=0))
    for i in range(8): c = 2 + i * 22; onto(bar('crib%d' % i, [(-16.2, 99), (16.2, 99), (16.2, 104.4, 7), (9.9, 115.6, 6), (-9.9, 115.6, 6), (-16.2, 104.4, 7)], c - 3.6, c + 3.6, m, bevel=1.5, seg=4, n=4))
    prof('block', [(204, 60, 2), (204, 112, 3), (212, 125, 3), (246, 125, 3), (256, 108, 4), (256, 74, 3)], 27, m, bevel=2); prof('leaf', [(204, 124), (205, 129.5, 1), (256, 127, 1), (256, 124)], 13, k, bevel=0.6); blk('slider', (19, 8, 7), (0, 236, 127), k, 1); blk('notch', (11, 3, 5), (0, 206.5, 131), k, 0.5)
    # the wood: grip, stock, and round the barrel
    grip('grip', AR, w, w=31, top=54, bot=-60, f0=-23, f1=20, foot=(3, 6), up=4); loft('stock', [(-293, 3, 84, 17), (-240, 17, 87, 17.4), (-160, 38, 91, 17), (-95, 56, 94.5, 16.4), (-62, 61, 95.5, 15.6), (-32, 63, 96, 15)], w, 3.2); prof('butt', [(-290, 85, 3), (-290, 3, 3), (-299, 5, 4), (-300, 83, 4)], 32, k, bevel=2.4)
    loft('lower', [(253, 75, 103, 19.5), (272, 70, 103, 21.4), (320, 68, 103, 22), (368, 70, 103, 21.4), (393, 76, 103, 19.5)], w, 3.4); onto(*[prof('rec%d' % s, [(272, 86, 3), (272, 91, 3), (372, 91, 3), (372, 86, 3)], 2, DARK(), x=s * 21.6, bevel=0.6) for s in (-1, 1)])
    turn('upper', [(0, 254), (15, 254), (18, 257), (18.6, 300), (18.2, 366), (15, 370), (0, 370)], w, 0, 114, lo=12)
    rod('gas', 9.4, 366, 432, m, 0, 114, 1, lo=9); prof('gasblock', [(424, 82, 3), (424, 122, 5), (446, 124, 6), (456, 100, 5), (456, 82, 3)], 20, m, bevel=2.4); prof('cap2', [(388, 74, 3), (388, 104, 4), (398, 104, 4), (398, 74, 3)], 42, m, bevel=4)
    pipe('barrel', 7.8, 4, 250, 532, m, DARK(), 0, 92, deep=30, lo=10); rod('crod', 2.4, 390, 518, GREY(), 0, 77, 0.4, 20, 5); prof('fsight', [(486, 80, 3), (486, 104, 3), (490, 132, 2), (512, 132, 2), (516, 104, 3), (516, 80, 3)], 17, m, bevel=2); onto(blk('eye', (9, 31, 13), (0, 501, 126), DARK(), 0.5)); blk('post', (2.4, 3, 20), (0, 501, 128), k, 0.4)
    o = pipe('brake', 11.4, 6.4, 520, 556, k, DARK(), 0, 92, deep=20, lo=12); cut(o, place(box('slant', (0.06, 0.06, 0.04), k), (0, 0.566, 0.112), (-32, 0, 0)))
    guard('guard', 22, 100, 8, 60, m, w=14, t=2.6, r=9, front=2); prof('catch', [(98, 58), (108, 58), (101, 34, 3), (96, 34, 3)], 11, k, bevel=1)
    for i, (y, z) in enumerate(((-20, 72), (196, 70), (60, 66), (84, 66), (10, 70))):
        for s in (-1, 1): onto(across('rv%d%d' % (i, s), 3.4, s * 15.2, s * 16.6, y, z, GREY(), 0.7))
    torus('ring', 8 * MM, 1.7 * MM, k, (-22 * MM, -30 * MM, 74 * MM), (0, 0, 0), 32, 10, (10, 5))
@thing('gn_ak_bolt', set='guns', tex=128, tris=260, ao=0.5, cage=0.0014, origin=Z0)
def ak_bolt(): m = BRIGHT(); blk('carrier', (11, 118, 14), (7.5, 148, 97.5), m, 1.6); place(lathe('knob', [(0, 0), (3.6 * MM, 0), (3.6 * MM, 14 * MM), (5.6 * MM, 18 * MM), (6.2 * MM, 24 * MM), (4 * MM, 27.5 * MM), (0, 28 * MM)], m, 32, 9), (11 * MM, 166 * MM, 97 * MM), (0, 82, 0))
@thing('gn_ak_mag', set='guns', tex=512, tris=620, ao=0.7, cage=0.002, origin=Z0, view=(60, 8))
def ak_mag():
    m = steel('mag', '#5d626c', '#40444d', '#b9bdc4', 0.5); C = lambda t: (134 + 74 * t ** 1.85, 74 - 192 * t); n = 9; F, B = [], []
    for i in range(n):
        t = i / (n - 1); y, z = C(t); a = math.atan2(74 * 1.85 * t ** 0.85, 192); hw = 31 - 1.5 * t; F.append((y + math.cos(a) * hw, z + math.sin(a) * hw)); B.append((y - math.cos(a) * hw, z - math.sin(a) * hw))
    prof('mag', F + B[::-1], 24, m, bevel=2.4, seg=3)
    for i in range(2, n - 1): a, b = F[i], B[i]; tube('front%d' % i, [(q * 9.5 * MM, (a[0] + 0.6) * MM, a[1] * MM) for q in (-1, 0, 1)], 0.8 * MM, m, 8, 4, 2, 1); onto(bpy.data.objects['front%d' % i])      # (the little steps up its front)
    for s in (-1, 1):
        for q in (-0.42, 0.42): tube('rib%d%g' % (s, q), [(s * 12.0 * MM, (F[i][0] * (0.5 + q / 2) + B[i][0] * (0.5 - q / 2)) * MM, (F[i][1] * (0.5 + q / 2) + B[i][1] * (0.5 - q / 2)) * MM) for i in range(2, n)], 2.6 * MM, m, 10, 4, 4, 1); onto(bpy.data.objects['rib%d%g' % (s, q)])
    a, b = F[-1], B[-1]; prof('foot', [(a[0] + 2, a[1] + 3, 2), (a[0] + 4, a[1] - 5, 2), (b[0] - 2, b[1] - 5, 2), (b[0] - 3, b[1] + 3, 2)], 27, m, bevel=1.4)
@thing('gn_ak_sel', set='guns', tex=128, tris=120, ao=0.4, cage=0.0012, origin=Z0)
def ak_sel(): prof('sel', [(8, 84, 5), (22, 90, 5), (118, 96, 2), (120, 90, 2), (40, 74, 8), (14, 72, 6)], 2.6, GREY(), x=17.2, bevel=0.7); blk('tab', (5, 9, 4), (20, 114, 92), GREY(), 0.8); onto(across('piv', 5, 17, 20, 18, 81, BRIGHT(), 0.8))
@thing('gn_ak_trig', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def ak_trig(): trigger(y=51, z=52, drop=33)


# ================================================================ THE RPG (the rocket comes out of it, the trigger and hammer move)
GR = rake(15)
@thing('gn_rpg', set='guns', tex=1024, tris=3900, ao=0.8, cage=0.0035, origin=Z0, view=(60, 8))
def rpg():
    m = paint('olive', '#5c6244', 0.35); k = BLACK(); w = WALNUT(gloss=0.5)
    # the tube, open at both ends; its bell at the back; the wood round the hot part of it
    turn('tube', [(0, -300), (20, -300), (23.5, -298), (23.5, 268), (26.5, 270), (26.5, 288), (25, 290), (21, 290), (20, 288), (20, 150), (0, 150)], [m, DARK()], 0, 112, 64, 14, mats=[0] * 7 + [1] * 3)
    turn('bell', [(0, -322), (20, -322), (22, -350), (30, -388), (42, -426), (47, -432), (49, -430), (47, -424), (36, -392), (27, -350), (25, -324), (28, -318), (28, -300), (23.5, -298)], [m, DARK()], 0, 112, 64, 16, mats=[1] * 5 + [0] * 8)
    turn('shield', [(23, -196), (31, -194), (34, -188), (34.4, -100), (33.6, -40), (34.4, 0), (34, 14), (31, 20), (23, 22)], w, 0, 112, 64, 14); 
    for y in (-184, -92, 6): onto(turn('band%d' % y, [(33, y - 6), (35.2, y - 6), (35.2, y + 6), (33, y + 6)], k, 0, 112, 64, None))
    # grip, housing, guard
    prof('house', [(-26, 60, 4), (-22, 88, 3), (92, 88, 3), (92, 62, 4), (70, 52, 4), (0, 48, 6)], 27, m, bevel=2); grip('grip', GR, w, w=31, top=50, bot=-52, f0=-24, f1=20, foot=(2, 4)); guard('guard', 22, 88, 9, 56, k, w=13, t=3, r=11, front=-2)
    for s in (-1, 1): onto(across('r%d' % s, 3.4, s * 13, s * 14.6, 78, 74, GREY()), across('q%d' % s, 3.4, s * 13, s * 14.6, -6, 76, GREY()))
    # the front handle, for the other hand
    lathe_ = lathe('fgrip', [(0, -14 * MM), (13 * MM, -14 * MM), (17 * MM, -10 * MM), (16 * MM, 4 * MM), (14.2 * MM, 26 * MM), (15 * MM, 48 * MM), (16.4 * MM, 66 * MM), (14 * MM, 72 * MM), (0, 72 * MM)], w, 48, 11); place(lathe_, (0, 175 * MM, 12 * MM)); prof('yoke', [(150, 80, 4), (150, 94), (200, 94), (200, 80, 4)], 26, k, bevel=2); onto(turn('band', [(24, 152), (26.4, 153), (26.4, 197), (24, 198)], k, 0, 112, 64, None))
    # painted on the tube, stencilled by hand; its welds; the screws through the bands; the pins and the safety in its housing
    paintmark('mark1', 'STAND CLEAR', 9, 23.62, 70, 116, 1, '#d9c65a'); paintmark('mark2', 'BEHIND IT', 9, 23.62, 70, 105, 1, '#d9c65a'); paintmark('mark3', 'No. 251224', 7, 23.60, 226, 112, 1); paintmark('mark4', 'ROCKETS GO IN HERE  >', 7, -23.60, 196, 112, -1)
    for y in (24, 148, 200, 262, -302): onto(turn('weld%d' % y, [(23, y - 1.6), (24.2, y - 0.8), (24.4, y), (24.2, y + 0.8), (23, y + 1.6)], m, 0, 112, 64, None))
    for y in (-184, -92, 6):
        for a in (0, 180): q = across('bs%d%d' % (y, a), 2.8, 34.8, 36.2, y, 0, GREY(), 0.5); place(q, (0, 0, 0), (0, a + 20, 0)); place(q, (0, 0, 0.112)); onto(q)
    for s in (-1, 1): onto(blk('hl%d' % s, (0.5, 100, 0.8), (s * 13.5, 36, 84), DARK(), 0)); onto(across('sf%d' % s, 4.4, s * 13, s * 15.6, 8, 66, BRIGHT(), 0.7), across('sg%d' % s, 2.2, s * 13, s * 14.4, 40, 80, GREY()))
    stamp('hs', 'SAFE', 4.0, 13.55, 26, 66, 1); stamp('hm', 'NIGHTCAP ARMS', 5.2, -13.55, 38, 74, -1)
    # sights: the irons on top, and the glass one on its left
    prof('fs', [(232, 134), (234, 176, 2), (242, 176, 2), (248, 134)], 7, k, bevel=1); onto(blk('fe', (3.4, 30, 10), (0, 238, 167), DARK(), 0)); prof('rs', [(66, 134), (68, 170, 2), (76, 170, 2), (82, 134)], 13, k, bevel=1); 
    blk('mount', (24, 60, 10), (-33, 78, 118), k, 1.5); prof('optic', [(30, 112, 4), (30, 156, 6), (104, 164, 6), (128, 158, 4), (128, 128, 4), (104, 112, 6)], 32, m, x=-52, bevel=3); rod('ocular', 13, 0, 34, k, -52, 140, 1.5, lo=10); turn('cup', [(12, -18), (17, -16), (15, 4), (12, 6)], rubber(), -52, 140, 40, 10); rod('objective', 14.5, 122, 146, k, -52, 144, 1.5, lo=10)
    g = mat('lens', '#23406b', 0.95); onto(rod('l1', 10.5, 146, 147.2, g, -52, 144, 0.3)); onto(across('dial', 9, -72, -67, 84, 146, k, 1.5))
@thing('gn_rpg_rocket', set='guns', tex=512, tris=900, ao=0.7, cage=0.002, origin=Z0, view=(60, 8))
def rocket():
    o = paint('warhead', '#68714a', 0.45, 0.35); y = mat('stripe', '#e2b32c', 0.4); r = mat('nosered', '#b3261d', 0.5); k = BLACK()
    turn('head', [(0, 268), (18.6, 268), (18.6, 300), (22, 304), (24, 318), (36, 372), (42.6, 396), (43.4, 410), (42.6, 420), (36, 470), (24, 548), (19, 572), (16, 574), (16, 586), (11, 604), (6.5, 612), (0, 613)], [o, y, r, k], 0, 112, 72, 18, mats=[3, 3, 3, 0, 0, 0, 1, 1, 0, 0, 0, 2, 2, 3, 3, 3])
    for y in (330, 440, 500): onto(turn('seam%d' % y, [(20, y - 0.6), ({330: 25.7, 440: 40.0, 500: 31.5}[y], y - 0.6), ({330: 25.7, 440: 40.0, 500: 31.5}[y], y + 0.6), (20, y + 0.6)], DARK(), 0, 112, 72, None))
    rod('stem', 13, 88, 270, k, 0, 112, 1, lo=8); turn('nozzle', [(0, 70), (11, 70), (17, 74), (17, 92), (13, 96)], GREY(), 0, 112, 40, 9)
@thing('gn_rpg_fins', set='guns', tex=128, tris=80, ao=0.4, cage=0.002, origin=Z0)
def fins():
    for i in range(4): q = blk('fin%d' % i, (1.6, 62, 46), (0, 100, 34), GREY(), 0.4, (-12, 0, 0)); place(q, (0, 0, 0), (0, i * 90 + 45, 0)); place(q, (0, 0, 0.112))
@thing('gn_rpg_trig', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def rpg_trig(): trigger(y=50, z=50, drop=30)
@thing('gn_rpg_hammer', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def rpg_hammer(): prof('ham', [(-30, 66, 2), (-20, 66, 2), (-22, 82, 3), (-34, 94, 2), (-40, 92, 2), (-32, 80, 3)], 9, GREY(), bevel=0.9, n=2)


# ================================================================ THE MINIGUN (the six barrels, the belt and the trigger move)
MR = rake(12)
@thing('gn_mini', set='guns', tex=1024, tris=4300, ao=0.8, cage=0.0035, origin=Z0, view=(60, 14))
def mini():
    m = paint('gunmetal', '#4b515a', 0.4, 0.7, '#c3c7cd'); k = BLACK(); b = GREY(); g = poly()
    grip('grip', MR, g, w=31, top=52, bot=-54, f0=-24, f1=20, foot=(2, 4), up=6); prof('arm', [(-24, 52, 5), (-26, 70, 8), (-8, 82, 8), (100, 82, 2), (100, 56, 2), (20, 50, 4)], 26, m, bevel=2.4); guard('guard', 22, 84, 8, 56, k, w=13, t=3, r=11, front=2); prof('strut', [(4, -57, 3), (4, -47, 3), (100, 4, 4), (100, -12, 4)], 14, m, bevel=1.6)
    # the drum the barrels turn in, its motor, the plate behind with its bolts
    turn('drum', [(0, 92), (50, 92), (54, 96), (54, 112), (49, 116), (49, 190), (55, 195), (55, 214), (49, 220), (49, 236), (44, 242), (40, 242), (40, 236), (0, 236)], [m, DARK()], 0, 40, 72, 20, mats=[0] * 11 + [1] * 2)
    for i in range(10): a = i / 10 * TAU; onto(rod('bolt%d' % i, 3.4, 90.4, 93, b, math.cos(a) * 43, 40 + math.sin(a) * 43, 0.6), turn('nut%d' % i, [(0, 214), (4.2, 214), (4.2, 217.4), (3.4, 218), (0, 218)], b, math.cos(a) * 51.6, 40 + math.sin(a) * 51.6, 6, None))
    # cooling fins all round it, the dark in between them; and the four long bolts that hold it together
    onto(turn('between', [(48, 119), (49.25, 119), (49.25, 187), (48, 187)], DARK(), 0, 40, 72, None), *[turn('fin%d' % i, [(48, 120 + i * 7.4), (51.4, 120.6 + i * 7.4), (51.8, 121.4 + i * 7.4), (51.8, 123.4 + i * 7.4), (51.4, 124.2 + i * 7.4), (48, 124.8 + i * 7.4)], m, 0, 40, 72, None) for i in range(9)])
    for i in range(4): a = (i + 0.5) / 4 * TAU; onto(rod('long%d' % i, 3.0, 112, 196, b, math.cos(a) * 50.6, 40 + math.sin(a) * 50.6, 0.6, 24))
    rod('motor', 23, 96, 196, k, 46, 0, 3, lo=12); rod('motorcap', 18, 86, 98, b, 46, 0, 2, lo=10); prof('motorleg', [(110, -6, 3), (110, 26, 3), (180, 26, 3), (180, -6, 3)], 18, m, x=38, bevel=1.5); tube('cable', [(46 * MM, 90 * MM, 0), (46 * MM, 66 * MM, 4 * MM), (30 * MM, 60 * MM, 30 * MM), (12 * MM, 74 * MM, 66 * MM)], 4 * MM, rubber(), 12, 6, 8, 3)
    paintmark('warn', 'MIND YOUR FINGERS', 6.6, 13.1, 46, 69, 1, '#e2b32c'); stamp('maker', 'NIGHTCAP ARMS', 6.4, -13.1, 46, 69, -1); stamp('serial', 'No. 251224', 4.6, -13.1, 46, 61, -1)
    for y in (112, 124, 136, 148, 160, 172, 184): onto(turn('mf%d' % y, [(22, y), (24.4, y + 0.5), (24.4, y + 2.6), (22, y + 3.1)], k, 46, 0, 48, None))
    # the handle on top
    for y in (112, 226): prof('post%d' % y, [(y - 9, 84, 2), (y - 5, 138, 5), (y + 5, 138, 5), (y + 9, 84, 2)], 13, m, bevel=2)
    rod('bar', 7, 104, 234, b, 0, 138, 1, lo=8); turn('sleeve', [(7, 122), (14, 123), (15.4, 127), (14.6, 145), (15.6, 169), (14.6, 193), (15.4, 211), (14, 215), (7, 216)], rubber(), 0, 138, 40, 11)
    # the box of belt hung on its left, and the way in at the top
    b2 = paint('box', '#56603c', 0.35, 0.8); blk('ammo', (62, 104, 92), (-72, 158, -78), b2, 3.5); blk('lid', (66, 108, 14), (-72, 158, -34), b2, 3); onto(blk('hole', (24, 80, 15), (-72, 158, -30), DARK(), 1)); blk('hang', (30, 70, 10), (-46, 158, -20), m, 1.5, (0, -22, 0)); prof('latch', [(206, -60, 2), (206, -30, 2), (216, -30, 2), (216, -60, 2)], 14, b, x=-72, bevel=1); blk('feed', (54, 96, 34), (-66, 158, 52), m, 4); onto(blk('feedhole', (26, 82, 12), (-72, 158, 38), DARK(), 1))
    s = svg('gn_ammo', 200, 120, '<rect width="200" height="120" fill="none"/><text x="100" y="48" font-family="Oswald" font-weight="600" font-size="38" fill="#e8dfa8" text-anchor="middle">LOTS OF</text><text x="100" y="98" font-family="Oswald" font-weight="600" font-size="46" fill="#e8dfa8" text-anchor="middle">AMMO</text>')
    lm = mat('ammolabel', texel=1.6, make=lambda n: (lambda c: dict(col=n.mix('#56603c', c[0], c[1]), gloss=0.35))(n.img(s))); q = slab('label', [(-0.034, -0.022), (0.034, -0.022), (0.034, 0.022), (-0.034, 0.022)], 0.0012, lm); place(q, (-0.1032, 0.158, -0.080), (0, 0, -90)); onto(q)
    for (x, z, y0, y1) in ((-60, -20, 128, 132), (-60, -20, 184, 188)): pass
@thing('gn_mini_barrels', set='guns', tex=768, tris=1700, ao=0.7, cage=0.002, origin=Z0, view=(60, 14))
def mini_barrels():
    m = BLUE(); k = BLACK(); b = GREY()
    for i in range(6): a = i / 6 * TAU; pipe('b%d' % i, 8.2, 5, 226, 742, m, DARK(), math.cos(a) * 29, 40 + math.sin(a) * 29, 0.8, 26, 28, 8)
    rod('shaft', 9, 226, 700, b, 0, 40, 1, lo=6)
    for y, w, r in ((262, 16, 42), (470, 12, 41), (704, 18, 42)): turn('ring%d' % y, [(0, y), (r - 1.5, y), (r, y + 1.5), (r, y + w - 1.5), (r - 1.5, y + w), (0, y + w)], k if y != 470 else b, 0, 40, 60, 14)
    for i in range(6): a = (i + 0.5) / 6 * TAU; onto(rod('n%d' % i, 3.4, 720, 724, BRASS(), math.cos(a) * 36, 40 + math.sin(a) * 36, 0.8))
@thing('gn_mini_belt', set='guns', tex=192, tris=700, ao=0.6, cage=0.0014, origin=Z0, view=(90, 6))
def mini_belt():
    for i in range(7): z = -40 + i * 15; turn('r%d' % i, [(0, 120), (6, 120), (6, 122), (5.2, 123), (5.8, 124.5), (5.6, 162), (3.7, 169), (3.7, 176), (3.6, 178), (0, 196)], [BRASS(), steel('copper', '#d08a5c', '#a8623a', gloss=0.7)], -72, z, 28, 7, mats=[0] * 7 + [1] * 2); blk('l%d' % i, (14.5, 13, 9), (-72, 141, z), BLACK(), 1.5); 
@thing('gn_mini_trig', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def mini_trig(): trigger(y=51, z=49, drop=30, m=mat('trigred', '#c1261e', 0.6), w=9)


# ================================================================ THE RAY GUN (its rings spin; the coils that light up are drawn by the game)
YR = rake(15)
@thing('gn_ray', set='guns', tex=768, tris=4200, ao=0.6, cage=0.0025, origin=Z0, view=(60, 12))
def ray():
    red = enamel('red', '#d3221c'); cr = enamel('cream', '#f5e8c6'); teal = enamel('teal', '#18a09a'); c = chrome(); br = BRASS()
    turn('hull', [(0, -62), (4, -61), (9, -56), (17, -44), (25.5, -24), (31, 2), (32.5, 24), (31.5, 48), (28, 74), (22, 96), (18, 106), (0, 106)], [red, cr], 0, 92, 72, 22, mats=[0] * 11, smooth=60)
    for y, r, m in ((-34, 22.4, c), (60, 31.2, c), (24, 33.4, cr)): turn('hoop%d' % y, [(r - 3, y - 4), (r + 0.4, y - 3.4), (r + 1.8, y), (r + 0.4, y + 3.4), (r - 3, y + 4)], m, 0, 92, 72, 20, smooth=80)
    turn('tail', [(0, -84), (3.4, -83), (5.6, -78), (3.6, -72), (3.2, -64), (6, -58), (0, -57)], c, 0, 92, 40, 10, smooth=80)
    # three fins, like a rocket's
    for i, a in enumerate((0, 122, -122)): q = prof('fin%d' % i, [(-20, 26, 4), (-74, 52, 3), (-82, 50, 3), (-66, 22, 8), (-50, 12, 4)], 3.4, teal, bevel=1.2, n=3); place(q, (0, 0, 0.092), (0, a, 0))
    # grip, guard
    grip('grip', YR, cr, w=30, top=62, bot=-50, f0=-24, f1=20, foot=(6, 6), up=4); prof('foot', [YR(27, -48, 3), YR(28, -57, 4), YR(-31, -57, 4), YR(-31, -48, 3)], 32, red, bevel=3)
    for s in (-1, 1): prof('inlay%d' % s, [YR(-12, 30, 5), YR(11, 30, 5), YR(12, -36, 6), YR(-14, -36, 6)], 2, red, x=s * 14.8, bevel=0.9, n=3); onto(place(ball('star%d' % s, 5 * MM, br, sub=3), (s * 16 * MM, *[q * MM for q in YR(-1, 0)]), (0, 0, 0), (0.35, 1, 1)))
    prof('guard', [(20, 62), (20, 15, 13), (86, 15, 13), (90, 66), (85.8, 66), (81.8, 19.2, 10), (24.2, 19.2, 10), (24.2, 62)], 9, c, bevel=1.9, n=5)
    # the neck: a glass-looking core with the coils round it (the game's), a cream collar each end, and the spike with its ball
    turn('neck', [(0, 100), (19, 100), (21, 104), (21, 110), (17, 114), (10, 116), (9.4, 124), (9.4, 176), (11, 180), (20, 184), (22, 188), (20, 193), (12, 196), (5.4, 198), (4.6, 206), (4.2, 262), (3.6, 276), (0, 277)], [cr, mat('core', '#123b3a', 0.9), c], 0, 92, 60, 14, mats=[0] * 5 + [1] * 3 + [0] * 4 + [2] * 5, smooth=60)
    # a dial on the left, a switch on the right, rivets, and a hoop to aim through
    across('bezel', 15, -36, -26, 26, 96, c, 2, 48, 14); f = svg('gn_dial', 200, 200, '<circle cx="100" cy="100" r="100" fill="#fff7dc"/><path d="M30 120 A76 76 0 0 1 170 120" fill="none" stroke="#1f8f5a" stroke-width="14"/><path d="M134 32 A76 76 0 0 1 170 120" fill="none" stroke="#d3221c" stroke-width="14"/><g stroke="#222" stroke-width="5"><path d="M26 100h18M100 24v18M174 100h-18M46 46l13 13M154 46l-13 13"/></g><path d="M100 108L146 50" stroke="#111" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="108" r="12" fill="#111"/><text x="100" y="160" font-family="Oswald" font-weight="600" font-size="30" fill="#222" text-anchor="middle">ZOOM</text>')
    q = slab('dial', [(math.cos(a / 40 * TAU) * 0.0122, math.sin(a / 40 * TAU) * 0.0122) for a in range(40)], 0.0008, mat('dial', texel=2.2, make=lambda n: dict(col=n.img(f)[0], gloss=0.7))); place(q, (-0.0362, 0.026, 0.096), (0, 0, -90)); LOW['dial'] = 'none'
    across('switch', 5, 30, 37, 20, 98, c, 1, 32, 8); ball('knob', 4.6 * MM, enamel('green', '#2fb457'), (39 * MM, 20 * MM, 98 * MM), sub=3, lo=1); torus('aim', 10 * MM, 1.7 * MM, c, (0, 6 * MM, 138 * MM), (90, 0, 0), 48, 12, (16, 5)); rod_ = blk('aimleg', (3, 5, 8), (0, 6, 126), c, 0.8)
    for i in range(8): a = i / 8 * TAU + 0.2; onto(place(ball('rv%d' % i, 2 * MM, c, sub=3), (math.cos(a) * 30.2 * MM, 42 * MM, (92 + math.sin(a) * 30.2) * MM)))
for _i, (_y, _r) in enumerate(((212, 27), (232, 21.5), (250, 16))):
    def _ring(y=_y, r=_r, i=_i):
        c = chrome(); m = enamel(('teal', 'cream', 'red')[i], ('#18a09a', '#f5e8c6', '#d3221c')[i]); turn('rim', [(r - 4.2, y - 2.2), (r - 1, y - 3), (r + 1, y), (r - 1, y + 3), (r - 4.2, y + 2.2), (r - 4.2, y - 2.2)], m, 0, 92, 60, 18, smooth=70); turn('hub', [(4, y - 4), (7.4, y - 3.4), (8, y), (7.4, y + 3.4), (4, y + 4), (4, y - 4)], c, 0, 92, 40, 9, smooth=70)
        for k in range(3): q = place(rod('sp%d' % k, 1.7, 0, r - 8, c, 0, 0, 0.3, 14, 5), (0, 0, 0), (90, 0, 0)); place(q, (0, 0, 0.0065)); place(q, (0, y * MM, 0.092), (0, k * 120 + i * 40, 0))
        place(ball('bead', 3.0 * MM, BRASS(), sub=3, lo=1), (0, y * MM, 0.092 + (r + 0.6) * MM))
    thing('gn_ray_ring%d' % (_i + 1), set='guns', tex=128, tris=420, ao=0.4, cage=0.0012, origin=Z0)(_ring)
@thing('gn_ray_trig', set='guns', tex=64, tris=140, ao=0.4, cage=0.0012, origin=Z0)
def ray_trig(): trigger(y=50, z=60, drop=40, m=enamel('trigteal', '#18a09a'), w=9)

if __name__ == '__main__': make()
