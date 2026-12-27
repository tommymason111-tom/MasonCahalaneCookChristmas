# The bathrooms, the laundry, the sewing machine and the pans on the hob
from base import *
from base import _drop

# ------------------------------------------------------------------ what's shared
def R(hw, yf, yb, z, f=0.03, b=0.03, cx=0.0):
    """a ring for loft(): hw either side of cx, from yf (front) to yb (back), its front and back corners rounded (one radius, or across and deep) at the height z"""
    f = f if isinstance(f, tuple) else (f, f); b = b if isinstance(b, tuple) else (b, b); d = yb - yf
    return (hw, yf, yb, z, min(f[0], hw), min(f[1], d * 0.999), min(b[0], hw), min(b[1], d * 0.999), cx)
def _ring(r, k):
    hw, yf, yb, z, fx, fy, bx, by, cx = r; o = []
    for sx, a0, rx, ry, y in ((1, -90, fx, fy, yf + fy), (1, 0, bx, by, yb - by), (-1, 90, bx, by, yb - by), (-1, 180, fx, fy, yf + fy)):
        for i in range(k): a = math.radians(a0 + 90 * (i / (k - 1) if k > 1 else 0.5)); o.append((cx + sx * (hw - rx) + math.cos(a) * rx, y + math.sin(a) * ry, z))
    return o
def loft(name, rows, m, k=12, klo=4, n=1, caps=(True, True), closed=False, smooth=40, lo=None):
    """a skin over rings one above another (outside going up, inside coming down). n: smoothed, so many steps between each. closed: the last joins the first (a seat). lo: which of the rows the light one has (all of them)"""
    def make(kk, L, nm):
        V = [p for r in L for p in _ring(r, kk)]; c = kk * 4; F = []; q = len(L)
        for j in range(q if closed else q - 1):
            for i in range(c): a, b, d, e = j * c + i, j * c + (i + 1) % c, ((j + 1) % q) * c + (i + 1) % c, ((j + 1) % q) * c + i; F.append((a, b, d, e))
        if not closed:
            if caps[0]: F.append(tuple(range(c))[::-1])
            if caps[1]: F.append(tuple((q - 1) * c + i for i in range(c)))
        q = mesh(nm, V, F, m, smooth); b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); b.to_mesh(q.data); b.free(); return q      # (where two corners meet there's one point, not two: no crease down the front)
    o = make(k, curve(rows, n) if n > 1 else rows, name); LOW[o.name] = make(klo, [rows[i] for i in lo] if lo else rows, name + '_lo'); return o
def flip(o):
    """seen from the inside: turned inside out, its light version too"""
    for q in (o, LOW.get(o.name)):
        if q and not isinstance(q, str): b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(q.data); b.free()
    return o
def where(tag):
    """the corners of what's been built (before it's moved to stand in the middle): so the level can put it in exactly"""
    lows = {q.name for q in LOW.values() if not isinstance(q, str)}; P = np.concatenate([pts(o) for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name not in lows]); a, b = P.min(0), P.max(0)
    print(f'WHERE {tag}: x {a[0]:.4f}..{b[0]:.4f}  y {a[1]:.4f}..{b[1]:.4f}  z {a[2]:.4f}..{b[2]:.4f}   middle x {(a[0] + b[0]) / 2:.4f} y {(a[1] + b[1]) / 2:.4f}', flush=True)
def lines(n, x, at, w=0.0016):
    """1 on the thin lines at `at` (metres along x), 0 between them"""
    o = 0.0
    for q in at: o = n.math('MAXIMUM', o, n.map(n.math('ABSOLUTE', n.math('SUBTRACT', x, q)), w * 0.4, w, 1, 0))
    return o
CHR = lambda: mat('chrome', '#dfe3e7', 0.93, metal=True)
STEEL = lambda: mat('steel-dull', '#b4b9bd', 0.6, metal=True)
RUB = lambda c='#3a3c3e': mat('rubber', c, 0.22)
def POT(col='#f7f7f4', name='pot'): return mat(name, make=lambda n: dict(col=n.mix(col, n.ramp(n.noise(0.09, 2), [(0.3, '#eeeeea'), (0.7, '#ffffff')]), 0.12), gloss=0.93))
WATER = lambda: mat('water', '#cfe2e6', 0.98)
def rod(name, a, b, r, m, side=16, lo=8): return tube(name, [a, b], r, m, side=side, lo=lo, n=1, lon=1)
def lighter(o, prof, m, lo, mats=None):
    """a turned thing's light version made from fewer rings: prof (before it's moved)"""
    _drop(o); q = lathe(o.name + '_lt', prof, m, lo, None, mats=mats); LOW.pop(q.name, None); LOW[o.name] = q; return o
def disc(name, r, h, m, at, rot=(0, 0, 0), lo=12, bevel=0.0015, seg=40):
    o = cyl(name, r, r, h, m, (0, 0, 0), (0, 0, 0), seg=seg, lo=lo, bevel=bevel); lighter(o, [(0, 0), (r, 0), (r, h - bevel * 0.6), (r - bevel * 0.7, h), (0, h)] if h > bevel * 3 and r > 0.012 else [(0, 0), (r, 0), (r, h), (0, h)], m, lo); return place(o, at, rot)
FWD = (90, 0, 0)      # (a turned thing's top to the front)
def art(name, w, h, body, k=4):
    """a drawing w x h millimetres"""
    return svg('wet_' + name, int(w * k), int(h * k), f'<svg width="{int(w * k)}" height="{int(h * k)}" viewBox="0 0 {w} {h}">{body}</svg>')
def T(x, y, s, size, fill='#3a3d40', w=600, at='middle', font='Montserrat', extra=''): return f'<text x="{x}" y="{y}" font-family="{font}" font-weight="{w}" font-size="{size}" fill="{fill}" text-anchor="{at}" {extra}>{s}</text>'


# ------------------------------------------------------------------ THE WASHING MACHINE AND THE TUMBLE DRYER (Tewkes Road's utility): 59 x 85 x 63, the porthole's middle 42 up.
# The door's its own thing (washer-door, dryer-door): nought is the middle of its bottom edge on the machine's front, its own hinge at the side
FRONT, HOLE = -0.315, 0.42
def machine(face, panel, drumcol, hole=0.158, gasket='#8b8f92', kick=None):
    W = mat('white', '#f4f4f2', 0.62); side = mat('side', '#ececea', 0.5, texel=0.3); dark = mat('gap', '#2a2c2e', 0.1, texel=0.3)
    ring = lambda r, n: [(math.cos(i / n * TAU) * r, HOLE + math.sin(i / n * TAU) * r) for i in range(n)]
    # the front: a pressed sheet with the porthole in it, the panel over it
    fm = mat('front', make=lambda n: (lambda c: dict(col=c, gloss=0.62, bump=n.bump(c, 0.0012)))(n.img(face)[0]))
    slab('front', [(-0.295, 0.1225), (0.295, 0.1225), (0.295, 0.733), (-0.295, 0.733)], 0.02, fm, (0, FRONT + 0.01, 0), bevel=0.003, holes=[ring(hole, 40)])
    km = mat('kick', make=lambda n: (lambda c: dict(col=c, gloss=0.62, bump=n.bump(c, 0.0012)))(n.img(kick)[0]), texel=1.3); slab('kick', [(-0.295, 0.03), (0.295, 0.03), (0.295, 0.1195), (-0.295, 0.1195)], 0.02, km, (0, FRONT + 0.01, 0), bevel=0.003)      # (the plate along the foot, its own, with a gap over it)
    o = lathe('press', [(0.2360, -0.0003), (0.2330, 0.0001), (0.2290, 0.0007), (0.2250, 0.0014), (0.2210, 0.0018), (0.2160, 0.0018), (0.2120, 0.0013), (0.2090, 0.0007), (0.2060, 0.0002), (0.2030, -0.0003)], mat('white'), 144, 30); place(o, (0, FRONT, HOLE), FWD); onto(o)      # (pressed round the porthole: a low soft swell, wide enough for its picture to show it smooth)
    pm = mat('panel', make=lambda n: dict(col=n.img(panel)[0], gloss=0.6), texel=2.1)
    slab('panel', [(-0.295, 0.737), (0.295, 0.737), (0.295, 0.85), (-0.295, 0.85)], 0.026, pm, (0, FRONT + 0.013, 0), bevel=0.004)
    same(box('behind', (0.58, 0.004, 0.02), dark, (0, FRONT + 0.016, 0.735)))
    for s in (-1, 1): same(box('side%d' % s, (0.012, 0.605, 0.82), side, (s * 0.289, 0.0125, 0.44)))
    same(box('top', (0.59, 0.605, 0.012), side, (0, 0.0125, 0.844))); same(box('back', (0.57, 0.008, 0.8), side, (0, 0.311, 0.44)))
    for sx in (-1, 1):
        for y in (-0.27, 0.26): disc('foot%d%d' % (sx, y * 100), 0.022, 0.03, RUB(), (sx * 0.24, y, 0), lo=8)
    # the rubber round the hole, and the drum
    lathe('gasket', [(hole + 0.004, -0.004), (hole + 0.002, 0.003), (hole - 0.004, 0.006), (hole - 0.009, 0.003), (hole - 0.011, -0.006), (hole - 0.007, -0.014), (hole - 0.013, -0.024), (hole - 0.016, -0.034), (hole - 0.006, -0.044), (hole + 0.02, -0.05)][::-1], mat('gasket', make=lambda n: dict(col=n.mix(gasket, '#6c7073', n.map(n.noise(0.02, 3), 0.4, 0.7)), gloss=0.35)), 96, 28).name
    place(bpy.data.objects['gasket'], (0, FRONT, HOLE), FWD)
    def steel(n):
        x, y, z = n.xyz(); dz = n.math('SUBTRACT', z, HOLE); a = n.math('ARCTAN2', x, dz); u = n.math('SUBTRACT', n.math('FRACT', n.mul(a, 40 / TAU)), 0.5); v = n.math('SUBTRACT', n.math('FRACT', n.mul(y, 1 / 0.03)), 0.5)
        d = n.math('SQRT', n.add(n.mul(u, u), n.mul(v, v))); r = n.math('SQRT', n.add(n.mul(x, x), n.mul(dz, dz))); wall = n.map(r, 0.186, 0.196); hol = n.mul(n.map(d, 0.17, 0.24, 1, 0), wall)
        return dict(col=n.mix(n.ramp(n.noise(0.05, 3, at=n.scale(n.obj(), (1, 0.1, 1))), [(0.3, drumcol[0]), (0.7, drumcol[1])]), '#16181a', hol), gloss=n.math('SUBTRACT', 0.72, n.mul(hol, 0.6)), bump=n.bump(hol, -0.0015))
    dr = flip(lathe('drum', [(0, -0.33), (0.05, -0.328), (0.06, -0.322), (0.165, -0.322), (0.195, -0.31), (0.204, -0.29), (0.206, -0.08), (0.2, -0.062), (0.165, -0.052), (0.14, -0.05)], mat('drum', metal=True, make=steel), 96, 24)); place(dr, (0, FRONT, HOLE), FWD)
    for i in range(3):
        a = math.radians(90 + i * 120); c = (math.cos(a) * 0.188, FRONT + 0.185, HOLE + math.sin(a) * 0.188); box('lift%d' % i, (0.036, 0.2, 0.05), STEEL(), c, (0, 90 - math.degrees(a), 0), r=0.012, taper=(0.45, 0.92))
def washing(L, r=0.16):
    """a load of it, tumbled in the bottom of the drum: (colour, across, up from the porthole's middle, back, how big, how it's turned)"""
    for i, (c, x, z, y, s, rot) in enumerate(L):
        def cloth(n, c=c): f = n.noise(0.03, 2); return dict(col=n.mix(c, n.mix(c, '#101014', 0.45), n.map(n.noise(0.022, 3, distort=1.2), 0.42, 0.7)), gloss=0.05, bump=n.bump(n.noise(0.018, 3, distort=1.6), 0.006))
        o = ball('wash%d' % i, 0.07 * s, mat('cloth%d' % i, make=cloth), scale=(1.25, 1.0, 0.72), sub=5, lo=2); f = lambda P: P * (1 + 0.20 * noise(P, 0.055, i + 3, 3))[:, None]; warp(o, f); place(o, (x, FRONT + y, HOLE + z), rot)


@thing('washing-machine', origin=(0, 0, 0), set='tewkes', tex=512, tris=2700, ref='-', view=(-20, 12), cage=0.005, ao=0.7)
def washer():
    face = art('face2', 590, 611, '<rect width="590" height="611" fill="#f5f5f3"/>', 2); kick = art('kick', 590, 90, '<rect width="590" height="90" fill="#f3f3f1"/><rect x="428" y="17" width="122" height="54" rx="7" fill="#f3f3f0" stroke="#a9a9a5" stroke-width="3"/><rect x="471" y="24" width="36" height="9" rx="4.5" fill="#7c7d7b"/>', 5)
    ticks = ''.join(f'<path d="M{480 + math.sin(a) * 38:.1f} {56 - math.cos(a) * 38:.1f}L{480 + math.sin(a) * (44 if i % 2 else 46):.1f} {56 - math.cos(a) * (44 if i % 2 else 46):.1f}" stroke="#4a4d50" stroke-width="{1.6 if i % 2 else 2.4}"/>' for i, a in ((i, i / 16 * TAU) for i in range(16)))
    nums = ''.join(T(480 + sx * 58, y, s, 10.5, w=700) for s, sx, y in (('30', 1, 34), ('40', 1.12, 60), ('60', 1, 86), ('90', -1, 34), ('0', -1.08, 60), ('20', -1, 86)))
    knobs = ''.join(f'<circle cx="{x}" cy="78" r="6.5" fill="#dcdedd" stroke="#8d9194" stroke-width="1.4"/><circle cx="{x}" cy="78" r="2" fill="{c}"/>' for x, c in ((300, '#3a8a46'), (324, '#5a5e62'), (348, '#5a5e62'), (372, '#5a5e62')))
    panel = art('panel', 590, 113, f'<rect width="590" height="113" fill="#ececea"/><rect y="0" width="590" height="4" fill="#ffffff"/><rect x="16" y="14" width="172" height="86" rx="6" fill="#f4f4f2" stroke="#b7b9b8" stroke-width="2.4"/><rect x="52" y="74" width="100" height="16" rx="8" fill="#c3c6c6"/><rect x="52" y="74" width="100" height="6" rx="3" fill="#8f9394"/>'
        + T(102, 46, 'I &#160; II &#160; &#10047;', 17, '#6a6e72') + T(204, 46, 'WASHER &#160;40°', 21, '#26282a', 800, 'start') + f'<rect x="206" y="58" width="78" height="34" rx="4" fill="#15181a"/>' + T(245, 82, '0:42', 22, '#ff9a3a', 700, font='Oswald') + knobs + ticks + nums, 4)
    machine(face, panel, ('#a9afb3', '#d5dadd'), kick=kick); W = mat('white', '#f4f4f2', 0.62)
    lathe('dial', [(0.032, 0), (0.032, 0.004), (0.0285, 0.006), (0.027, 0.02), (0.025, 0.0235), (0, 0.0242)], mat('dial', '#e4e6e6', 0.7), 72, 18); place(bpy.data.objects['dial'], (0.185, FRONT, 0.794), FWD)
    onto(torus('dialring', 0.030, 0.0022, CHR(), (0.185, FRONT - 0.005, 0.794), FWD)); onto(box('dialmark', (0.004, 0.002, 0.018), mat('mark', '#c8352c', 0.5), (0.185 + 0.006, FRONT - 0.0242, 0.794 + 0.009), (0, 34, 0)))
    washing([('#c62828', -0.075, -0.115, 0.17, 1.1, (10, 20, 0)), ('#f4f0e6', 0.05, -0.13, 0.13, 1.0, (0, -15, 30)), ('#2a3a5a', 0.0, -0.09, 0.22, 1.15, (20, 0, 60)), ('#e8b8c8', 0.1, -0.075, 0.2, 0.95, (0, -40, 10)), ('#6a8ab8', -0.02, -0.045, 0.16, 0.85, (30, 10, 0)), ('#f4f0e6', -0.115, -0.05, 0.22, 0.8, (0, 50, 0))])
    where('washing-machine')


def porthole(bands, glass, side, bar):
    """the door: a moulded ring, a bright one inside it, a bowl of glass. side: which side its handle's on (the hinge is on the other)"""
    P = [(0.2, 0.001), (0.2, 0.014), (0.197, 0.026), (0.188, 0.036), (0.176, 0.041), (0.164, 0.0405), (0.158, 0.038), (0.1565, 0.034), (0.153, 0.0335), (0.147, 0.030), (0.142, 0.022), (0.141, 0.006), (0.146, 0.001), (0.2, 0.001)]
    a = mat('ring', bands[0], 0.68); b = mat('bezel', bands[1], 0.85, metal=True); c = mat('inring', '#5c6165', 0.4)
    place(lathe('door', P, [a, b, c], 120, 36, mats=[0] * 6 + [2] + [1] * 3 + [2] * 3), (0, 0, 0.205), FWD)
    cup = lathe('glass', [(0.143, 0.012), (0.139, 0.0), (0.132, -0.022), (0.115, -0.046), (0.085, -0.058), (0.04, -0.063), (0, -0.064)][::-1], mat('glass', glass=glass), 48, 24); place(cup, (0, 0, 0.205), FWD)
    pane = lathe('pane', [(0.142, 0.024), (0.1, 0.028), (0.05, 0.030), (0, 0.0305)], mat('pane', glass=('#e8f0f2', 0.07)), 48, 24); place(pane, (0, 0, 0.205), FWD)
    # the handle: a grip let into the ring, and the hinge
    box('grip', (0.03, 0.014, 0.1), mat('grip', bar, 0.7), (side * 0.178, -0.041, 0.205), r=0.006, seg=5, lo=1); onto(box('dip', (0.012, 0.004, 0.074), mat('dip', '#4a4e52', 0.3), (side * 0.173, -0.0475, 0.205), r=0.0018))
    box('hinge', (0.026, 0.012, 0.11), STEEL(), (-side * 0.196, -0.006, 0.205), r=0.003, lo=0)
    for z in (0.17, 0.24): onto(disc('screw%d' % (z * 100), 0.005, 0.0015, CHR(), (-side * 0.1995, -0.012, z), FWD))
@thing('washer-door', set='tewkes', tex=256, tris=1100, ref='-', view=(-20, 12), cage=0.003, ao=0.5, origin=(0, 0, 0))
def washerdoor(): porthole(('#f1f1ef', '#cfd4d8'), ('#6f838f', 0.26), 1, '#d3d7d9'); where('washer-door')
@thing('dryer-door', set='tewkes', tex=256, tris=1100, ref='-', view=(20, 12), cage=0.003, ao=0.5, origin=(0, 0, 0))
def dryerdoor(): porthole(('#e9e9e7', '#9aa0a6'), ('#3d474e', 0.42), -1, '#8f959a'); where('dryer-door')


@thing('tumble-dryer', origin=(0, 0, 0), set='tewkes', tex=512, tris=2700, ref='-', view=(20, 12), cage=0.005, ao=0.7)
def dryer():
    slats = ''.join(f'<rect x="72" y="{17 + i * 9.5:.1f}" width="446" height="5" rx="2.5" fill="#8c908f"/>' for i in range(6))
    face = art('dface2', 590, 611, '<rect width="590" height="611" fill="#f3f3f1"/>', 2); kick = art('dkick', 590, 90, f'<rect width="590" height="90" fill="#f3f3f1"/>{slats}', 5)
    cx = 110; ticks = ''.join(f'<path d="M{cx + math.sin(a) * 39:.1f} {57 - math.cos(a) * 39:.1f}L{cx + math.sin(a) * 47:.1f} {57 - math.cos(a) * 47:.1f}" stroke="#4a4d50" stroke-width="2"/>' for a in (i / 12 * TAU for i in range(12)))
    nums = ''.join(T(cx + math.sin(a) * 58, 61 - math.cos(a) * 55 * (0.86 if abs(math.cos(a)) > 0.9 else 1), s, 10, w=700) for s, a in (('20', 0.9), ('40', 1.62), ('60', 2.35), ('OFF', -0.98), ('100', -1.66), ('80', -2.3)))
    sun = f'<circle cx="222" cy="60" r="7" fill="none" stroke="#e08a1e" stroke-width="2.6"/>' + ''.join(f'<path d="M{222 + math.cos(a) * 10:.1f} {60 + math.sin(a) * 10:.1f}L{222 + math.cos(a) * 14:.1f} {60 + math.sin(a) * 14:.1f}" stroke="#e08a1e" stroke-width="2.4"/>' for a in (i / 8 * TAU for i in range(8)))
    lamps = ''.join(f'<circle cx="{x}" cy="60" r="4" fill="{c}"/>' for x, c in ((262, '#4ab05a'), (282, '#9a9d9f'), (302, '#9a9d9f')))
    panel = art('dpanel', 590, 113, f'<rect width="590" height="113" fill="#e6e7e6"/><rect y="0" width="590" height="4" fill="#fbfbfb"/><rect x="336" y="14" width="238" height="86" rx="6" fill="#f0f0ee" stroke="#b2b5b4" stroke-width="2.4"/><rect x="396" y="73" width="118" height="17" rx="8.5" fill="#bfc3c3"/><rect x="396" y="73" width="118" height="6" rx="3" fill="#8a8e8f"/>' + T(455, 52, 'DRYER', 27, '#26282a', 800) + sun + lamps + ticks + nums, 4)
    machine(face, panel, ('#8f969b', '#b9c0c5'), gasket='#55595c', kick=kick)
    lathe('dial', [(0.032, 0), (0.032, 0.004), (0.0285, 0.006), (0.027, 0.02), (0.025, 0.0235), (0, 0.0242)], mat('dial', '#c9ccce', 0.75), 72, 18); place(bpy.data.objects['dial'], (-0.185, FRONT, 0.793), FWD)
    onto(torus('dialring', 0.030, 0.0022, CHR(), (-0.185, FRONT - 0.005, 0.793), FWD)); onto(box('dialmark', (0.004, 0.002, 0.018), mat('mark', '#33373a', 0.5), (-0.185 - 0.004, FRONT - 0.0242, 0.793 + 0.01), (0, -22, 0)))
    washing([('#f4f0e6', -0.07, -0.12, 0.15, 1.15, (10, 20, 0)), ('#2a3a5a', 0.06, -0.125, 0.18, 1.1, (0, -15, 30)), ('#e8b8c8', 0.0, -0.08, 0.2, 1.0, (20, 0, 60)), ('#6a8ab8', -0.12, -0.06, 0.2, 0.8, (0, 40, 10)), ('#c62828', 0.115, -0.065, 0.16, 0.75, (30, 10, 0))])
    where('tumble-dryer')


# ------------------------------------------------------------------ TOILETS
def bowl(rim, z, m, water, k=14, klo=5, hole=(0.118, -0.262, 0.045), f=(0.07, 0.09), b=(0.05, 0.05)):
    """the pan: rim = its outside, ring by ring from the floor up to the top (z), then in and down to the water"""
    hw, yf, yb = hole; g = lambda s, dz, t=0.0: R(hw + s, yf - s, yb + s, z + dz, (max(f[0] + s, 0.03) - t, max(f[1] + s, 0.03) - t), (max(b[0] + s, 0.02) - t * 0.5, max(b[1] + s, 0.02) - t * 0.5))
    loft('pan', rim + [g(0.012, 0), g(0.004, -0.003), g(0.0, -0.012), g(-0.003, -0.045), g(-0.018, -0.105), g(-0.042, -0.16), g(-0.062, -0.2), g(-0.074, -0.212)], m, k, klo)
    loft('water', [g(-0.046, -0.182), g(-0.034, -0.181)], WATER(), k, klo)
def cistern(m, hw, yf, yb, z0, z1, top, r=0.03):
    loft('cistern', [R(hw - 0.016, yf + 0.006, yb, z0, r), R(hw - 0.012, yf + 0.003, yb, z0 + 0.012, r), R(hw - 0.004, yf, yb, z1 - 0.06, r), R(hw - 0.003, yf, yb, z1, r)], m, 10, 3)
    loft('cislid', [R(hw - 0.004, yf - 0.002, yb, z1 - 0.004, r), R(hw + 0.006, yf - 0.012, yb, z1, r), R(hw + 0.009, yf - 0.015, yb, z1 + 0.006, r), R(hw + 0.009, yf - 0.015, yb, z1 + 0.018, r), R(hw + 0.005, yf - 0.011, yb - 0.002, top - 0.002, r), R(hw - 0.004, yf - 0.002, yb - 0.008, top, r)], m, 10, 3)
def flush(at):
    x, y, z = at; disc('flush', 0.0245, 0.0075, CHR(), at, lo=18, bevel=0.002, seg=64); onto(box('split', (0.0012, 0.04, 0.0006), mat('split', '#4a4e52', 0.3), (x + 0.004, y, z + 0.0076)))


@thing('sb-loo', origin=(0, 0, 0), set='sandybay', tex=256, tris=1900, ref='-', view=(-28, 26), cage=0.005, ao=0.5)
def sbloo():
    P = POT()      # (the wall's at y = 0.34, its front 68 cm out from it)
    bowl([R(0.150, -0.300, 0.325, 0, 0.055, 0.02), R(0.153, -0.304, 0.327, 0.004, 0.055, 0.02), R(0.156, -0.309, 0.33, 0.10, 0.058, 0.02), R(0.168, -0.322, 0.333, 0.29, 0.062, 0.02), R(0.177, -0.329, 0.335, 0.36, 0.064, 0.02), R(0.180, -0.331, 0.335, 0.382, 0.064, 0.02), R(0.177, -0.328, 0.333, 0.396, 0.062, 0.02), R(0.170, -0.321, 0.328, 0.401, 0.06, 0.018)], 0.401, P, 0.22)
    seat = mat('seat', '#fcfcfb', 0.8); E = lambda s, z: R(0.18 - s, -0.330 + s, 0.108 - s, z, 0.066 - s, 0.045 - s); I = lambda s, z: R(0.114 + s, -0.258 - s, 0.040 + s, z, 0.062 + s, 0.048 + s)
    loft('seat', [E(0.003, 0.406), E(0, 0.409), E(0, 0.417), E(0.003, 0.4235), E(0.012, 0.4275), I(0.012, 0.4275), I(0.003, 0.4235), I(0, 0.417), I(0.003, 0.406)], seat, 12, 4, closed=True)
    for i, (x, y) in enumerate(((-0.146, -0.24), (0.146, -0.24), (-0.146, 0.0), (0.146, 0.0))): same(box('stop%d' % i, (0.012, 0.03, 0.006), mat('stops', '#dedfdd', 0.4), (x, y, 0.4035)))
    # the lid, up against the cistern: its underside to you, a rim round it, two buffers on it
    L = lambda s, z: R(0.179 - s, -0.415 + s, 0.0 - s, z, 0.064 - s, 0.03 - s); lid = loft('lid', [L(0.016, 0.004), L(0.012, 0.0), L(0.003, 0.0), L(0, 0.004), L(0, 0.014), L(0.004, 0.019), L(0.02, 0.0205)], seat, 12, 4); place(lid, (0, 0.128, 0.424), (-94.5, 0, 0))
    for sx in (-1, 1): onto(place(disc('buffer%d' % sx, 0.009, 0.003, mat('stops', '#dedfdd', 0.4), (0, 0, 0)), (sx * 0.12, 0.158, 0.76), FWD))
    for sx in (-1, 1): rod('hinge%d' % sx, (sx * 0.13 - 0.024, 0.122, 0.421), (sx * 0.13 + 0.024, 0.122, 0.421), 0.0105, CHR(), 20, 8); same(box('hfoot%d' % sx, (0.03, 0.03, 0.016), CHR(), (sx * 0.13, 0.125, 0.408)))
    cistern(P, 0.19, 0.166, 0.34, 0.40, 0.788, 0.82); flush((0, 0.245, 0.8195))
    for sx in (-1, 1): onto(place(disc('cap%d' % sx, 0.011, 0.005, mat('caps', '#e9e9e6', 0.7), (0, 0, 0)), (sx * 0.1565, 0.18, 0.05), (0, sx * 90, 0)))
    where('sb-loo')


@thing('tk-loo', origin=(0, 0, 0), set='tewkes', tex=256, tris=1600, ref='-', view=(-28, 24), cage=0.006, ao=0.5)
def tkloo():
    P = POT(); o = lambda hw, yf, yb, z, k=0.62, b=0.05: R(hw, yf, yb, z, (hw, (yb - yf) * k), (min(b, hw), b))      # (the wall's at y = 0.325; an old-fashioned pan on a foot)
    loft('pan', [o(0.112, -0.185, 0.215, 0, 0.5), o(0.112, -0.185, 0.215, 0.012, 0.5), o(0.104, -0.172, 0.21, 0.03, 0.5), o(0.094, -0.150, 0.205, 0.10, 0.5), o(0.098, -0.160, 0.215, 0.17, 0.52), o(0.122, -0.215, 0.24, 0.25), o(0.158, -0.285, 0.27, 0.33), o(0.176, -0.312, 0.29, 0.375), o(0.180, -0.318, 0.30, 0.392), o(0.177, -0.315, 0.30, 0.402), o(0.168, -0.306, 0.295, 0.406)], P, 14, 6, lo=[0, 1, 3, 4, 5, 6, 7, 8, 9, 10])
    # the waste going back to the wall, the shelf the cistern stands on, the bolts that hold it down
    tube('waste', [(0, 0.12, 0.19), (0, 0.22, 0.2), (0, 0.325, 0.2)], 0.052, P, side=24, lo=9, n=4, lon=1); box('shelf', (0.3, 0.12, 0.05), P, (0, 0.262, 0.385), r=0.02, lo=1)
    for sx in (-1, 1): onto(place(disc('cap%d' % sx, 0.011, 0.008, mat('caps', '#e6e6e2', 0.7), (0, 0, 0)), (sx * 0.1, 0.12, 0.03), (0, sx * 75, 0)))
    seat = mat('seat', '#fbfbfa', 0.82); g = lambda s, z, n=0.0: R(0.187 - s, -0.325 + s + n, 0.118 - s, z, (0.187 - s, min(0.27, (0.443 - 2 * s) * 0.68)), (min(0.075, 0.187 - s), 0.06))
    loft('seat', [g(0.010, 0.4085), g(0.003, 0.410), g(0, 0.415), g(0, 0.422), g(0.004, 0.4275), g(0.012, 0.4285)], seat, 14, 6)
    loft('lid', [g(0.012, 0.4305), g(0.004, 0.4315), g(0.001, 0.436), g(0.001, 0.444), g(0.005, 0.4505), g(0.014, 0.4545), g(0.05, 0.4585), g(0.11, 0.4605)], seat, 14, 6)
    for sx in (-1, 1): rod('hinge%d' % sx, (sx * 0.075 - 0.02, 0.128, 0.431), (sx * 0.075 + 0.02, 0.128, 0.431), 0.011, CHR(), 20, 8); same(box('hfoot%d' % sx, (0.024, 0.03, 0.022), CHR(), (sx * 0.075, 0.13, 0.415)))
    cistern(P, 0.205, 0.148, 0.325, 0.405, 0.776, 0.804, r=0.035); flush((0, 0.238, 0.8035)); where('tk-loo')


# ------------------------------------------------------------------ BASINS
@thing('sb-basin', origin=(0, 0, 0), set='sandybay', tex=256, tris=1900, ref='-', view=(-24, 24), cage=0.004, ao=0.5)
def sbbasin():
    P = POT(); top = mat('top', '#fbfbfa', 0.85); C = CHR()      # (the vanity's top, 45.5 out from the wall at y = 0.2275, 61 wide; the bowl stood on it, a tall tap behind)
    box('top', (0.61, 0.455, 0.025), top, (0, 0, 0.0125), r=0.004, seg=4, lo=1)
    o = lambda a, b, z: R(a, -0.0175 - b, -0.0175 + b, 0.0245 + z, (a, b), (a, b))
    loft('bowl', [o(0.105, 0.075, 0), o(0.112, 0.081, 0.002), o(0.165, 0.115, 0.02), o(0.210, 0.143, 0.05), o(0.237, 0.161, 0.09), o(0.2475, 0.1685, 0.124), o(0.2485, 0.1695, 0.129), o(0.2465, 0.1675, 0.1325), o(0.2425, 0.1635, 0.1325), o(0.2400, 0.161, 0.129), o(0.2375, 0.1585, 0.121), o(0.226, 0.150, 0.088), o(0.198, 0.131, 0.052), o(0.150, 0.099, 0.026), o(0.09, 0.06, 0.0145), o(0.03, 0.024, 0.012)], P, 20, 7, lo=[0, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14, 15])
    at = (0, -0.0175, 0.036); disc('waste', 0.021, 0.003, C, at, lo=14, bevel=0.0012); onto(torus('wastering', 0.0135, 0.0012, mat('dark', '#3a3e42', 0.3), (0, -0.0175, 0.0392)))
    # the tall mixer: a square-shouldered spout, a lever on the top
    y = 0.1675; lathe('tapfoot', [(0.027, 0), (0.027, 0.004), (0.0225, 0.007), (0.0215, 0.02), (0.0215, 0.262), (0.0225, 0.266), (0.0225, 0.296), (0.020, 0.3), (0, 0.3005)], C, 48, 14); place(bpy.data.objects['tapfoot'], (0, y, 0.0245))
    box('spout', (0.034, 0.13, 0.019), C, (0, y - 0.069, 0.298), (7, 0, 0), r=0.004, seg=4, lo=1); disc('aer', 0.0095, 0.006, STEEL(), (0, y - 0.121, 0.2785), lo=8)
    tube('lever', [(0, y, 0.326), (0, y - 0.03, 0.336), (0, y - 0.09, 0.345)], [0.006, 0.0055, 0.005], C, side=12, lo=6, n=4, lon=1, flat=0.7); disc('knob', 0.0195, 0.012, C, (0, y, 0.3245), lo=14, bevel=0.003)
    # the soap: brown glass, a paper label, a chrome pump
    x, y = -0.22, 0.1675; lathe('soap', [(0, 0), (0.0225, 0), (0.0245, 0.002), (0.0245, 0.078), (0.0235, 0.088), (0.016, 0.098), (0.0115, 0.102), (0.0115, 0.112), (0, 0.112)], mat('amber', '#6b3510', 0.92), 48, 14); place(bpy.data.objects['soap'], (x, y, 0.0245))
    lb = svg('wet_soap', 300, 220, '<rect width="300" height="220" fill="#f4efe2"/><rect x="10" y="10" width="280" height="200" fill="none" stroke="#6a5a3a" stroke-width="4"/>' + T(150, 92, 'HAND', 58, '#3a2f1c', 700, font='Playfair Display') + T(150, 156, 'WASH', 58, '#3a2f1c', 700, font='Playfair Display'))
    onto(place(grid('label', lambda U, V: (np.sin((U - 0.5) * 2.2) * 0.0247, -np.cos((U - 0.5) * 2.2) * 0.0247, V * 0.042), 24, 2, mat('label', make=lambda n: dict(col=n.img(lb)[0], gloss=0.2), texel=2)), (x, y, 0.045)))
    lathe('pump', [(0.0125, 0), (0.0125, 0.012), (0.006, 0.015), (0.0045, 0.017), (0.0045, 0.032), (0.0085, 0.033), (0.0085, 0.041), (0, 0.042)], C, 32, 10); place(bpy.data.objects['pump'], (x, y, 0.1345)); tube('nib', [(x, y, 0.171), (x + 0.012, y - 0.022, 0.171), (x + 0.018, y - 0.034, 0.166)], 0.0032, C, side=10, lo=5, n=3, lon=1); where('sb-basin')


@thing('tk-basin', origin=(0, 0, 0.41), set='tewkes', tex=256, tris=1900, ref='-', view=(-22, 20), cage=0.005, ao=0.5)
def tkbasin():
    P = POT(); C = CHR(); D = lambda hw, yf, z, b=0.02, k=0.80: R(hw, yf, 0.145, z, (hw, (0.145 - yf) * k), (min(b, hw), b)); I = lambda hw, yf, yb, z: R(hw, yf, yb, z, (hw, (yb - yf) * 0.66), (hw * 0.5, (yb - yf) * 0.3))      # (the wall at y = 0.145; its top 86 off the floor)
    loft('basin', [D(0.110, 0.005, 0.690), D(0.135, -0.030, 0.6985), D(0.180, -0.082, 0.722), D(0.214, -0.114, 0.757), D(0.234, -0.130, 0.80), D(0.243, -0.1365, 0.828), D(0.2465, -0.139, 0.838), D(0.2475, -0.140, 0.848), D(0.2455, -0.138, 0.857), D(0.240, -0.1325, 0.860), I(0.206, -0.108, 0.052, 0.860), I(0.2, -0.102, 0.046, 0.8575), I(0.195, -0.097, 0.041, 0.848), I(0.184, -0.088, 0.034, 0.812), I(0.158, -0.070, 0.024, 0.772), I(0.110, -0.043, 0.01, 0.7485), I(0.05, -0.02, -0.004, 0.7405)], P, 16, 7, lo=[0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16])
    Q = lambda hw, d, z: R(hw, 0.145 - d, 0.145, z, (hw, d * 0.97), (0.004, 0.004)); loft('half', [Q(0.060, 0.062, 0.41), Q(0.068, 0.070, 0.418), Q(0.074, 0.076, 0.47), Q(0.082, 0.086, 0.56), Q(0.094, 0.102, 0.65), Q(0.104, 0.116, 0.705)], P, 12, 5)
    disc('waste', 0.021, 0.003, C, (0, -0.013, 0.7415), lo=14, bevel=0.0012); onto(torus('wr', 0.013, 0.0013, mat('dark', '#3a3e42', 0.3), (0, -0.013, 0.7447)))
    onto(place(disc('over', 0.012, 0.003, C, (0, 0, 0)), (0, 0.0345, 0.822), (72, 0, 0))); onto(place(disc('over2', 0.0075, 0.0035, mat('dark', '#3a3e42', 0.3), (0, 0, 0)), (0, 0.034, 0.822), (72, 0, 0)))
    # the mixer, its lever over the top
    y = 0.092; lathe('tap', [(0.026, 0), (0.026, 0.004), (0.0225, 0.008), (0.0205, 0.03), (0.0195, 0.082), (0.0205, 0.088), (0.0205, 0.104), (0.017, 0.112), (0.008, 0.116), (0, 0.1165)], C, 48, 14); place(bpy.data.objects['tap'], (0, y, 0.8595))
    tube('spout', [(0, y - 0.006, 0.925), (0, y - 0.045, 0.941), (0, y - 0.085, 0.944), (0, y - 0.108, 0.935), (0, y - 0.113, 0.921)], [0.0145, 0.0125, 0.0115, 0.011, 0.0112], C, side=20, lo=8, n=6, lon=1); tube('lever', [(0, y + 0.004, 0.973), (0.012, y - 0.02, 0.984), (0.03, y - 0.058, 0.995)], [0.0085, 0.0065, 0.0075], C, side=12, lo=6, n=5, lon=1, flat=0.55)
    # Nan's soap in its dish, the blue hand wash
    x, y = 0.15, 0.093; lathe('dish', [(0, 0), (0.032, 0), (0.036, 0.002), (0.046, 0.010), (0.049, 0.0135), (0.0475, 0.0145), (0.044, 0.0115), (0.034, 0.005), (0, 0.004)], mat('dish', '#f2efe6', 0.85), 48, 14, squash=(1, 0.76)); place(bpy.data.objects['dish'], (x, y, 0.8595))
    soap = box('soap', (0.062, 0.042, 0.021), mat('soap', make=lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#eab4c8'), (0.7, '#f4cddb')]), gloss=0.55)), (x, y, 0.8745), (0, 0, 8), r=0.0095, seg=5, lo=1); onto(text('guest', 'NAN', 0.013, 0.0006, mat('soapw', '#dd9db5', 0.5), (x, y - 0.0005, 0.8848), (0, 0, 8)))
    x = -0.15; lathe('wash', [(0, 0), (0.0235, 0), (0.025, 0.002), (0.025, 0.066), (0.022, 0.078), (0.011, 0.084), (0.011, 0.09), (0, 0.09)], mat('wash', '#2f74c0', 0.88), 40, 12); place(bpy.data.objects['wash'], (x, y, 0.8595))
    onto(place(grid('lab', lambda U, V: (np.sin((U - 0.5) * 2.0) * 0.0252, -np.cos((U - 0.5) * 2.0) * 0.0252, V * 0.036), 24, 2, mat('lab', make=lambda n: dict(col=n.mix('#f6fafc', '#7ab6e2', n.map(n.xyz()[2], 0.888, 0.898)), gloss=0.4), texel=1.5)), (x, y, 0.877)))
    lathe('pump', [(0.012, 0), (0.012, 0.01), (0.005, 0.012), (0.0045, 0.026), (0.0085, 0.027), (0.0085, 0.034), (0, 0.035)], mat('pumpw', '#f4f4f2', 0.6), 24, 9); place(bpy.data.objects['pump'], (x, y, 0.948)); tube('nib', [(x, y, 0.978), (x + 0.02, y - 0.02, 0.978), (x + 0.026, y - 0.026, 0.973)], 0.003, mat('pumpw'), side=8, lo=5, n=2, lon=1); where('tk-basin')


@thing('basin-top', origin=(0, 0, 0), set='both', tex=256, tris=1000, ref='-', view=(-24, 28), cage=0.004, ao=0.5)
def basintop():
    P = POT(); C = CHR(); O = lambda s, z, r=0.022: R(0.31 - s, -0.235 + s, 0.235, z, r, 0.004); I = lambda s, z, r=0.05: R(0.2 - s, -0.185 + s, 0.095 - s * 0.6, z, r, r * 0.8)      # (one moulded piece on a cupboard: 62 x 47, 7.5 thick, the wall at y = 0.235)
    loft('top', [O(0.012, 0), O(0.003, 0.003), O(0, 0.010), O(0, 0.066), O(0.0025, 0.0725), O(0.009, 0.075), I(-0.008, 0.075, 0.056), I(-0.002, 0.073), I(0.004, 0.066), I(0.016, 0.03), I(0.034, -0.012), I(0.07, -0.03), I(0.13, -0.034, 0.03)], P, 10, 4, caps=(False, True))      # (open underneath: the bowl hangs down through it)
    disc('waste', 0.021, 0.003, C, (0, -0.04, -0.0335), lo=12, bevel=0.0012); onto(torus('wr', 0.013, 0.0013, mat('dark', '#3a3e42', 0.3), (0, -0.04, -0.0303)))
    y = 0.165; box('body', (0.044, 0.044, 0.125), C, (0, y, 0.137), r=0.004, seg=4, lo=1); box('spout', (0.040, 0.13, 0.022), C, (0, y - 0.075, 0.158), r=0.004, seg=4, lo=1); disc('aer', 0.0105, 0.004, STEEL(), (0, y - 0.125, 0.1435), lo=8); box('lever', (0.036, 0.075, 0.009), C, (0, y - 0.012, 0.212), (-8, 0, 0), r=0.003, seg=4, lo=1); disc('foot', 0.030, 0.004, C, (0, y, 0.0745), lo=14); where('basin-top')


# ------------------------------------------------------------------ SANDY BAY'S BATH, its glass screen and the shower over it
@thing('sb-bath', origin=(0, 0, 0), set='sandybay', tex=512, tris=1500, ref='-', view=(-34, 38), cage=0.006, ao=0.45)
def sbbath():
    P = POT('#f9f9f7'); C = CHR(); L = 2.525; cx = -0.3025      # (wall at y = 0.375, the taps at the left end; the flat end by the window on the right)
    I = lambda hw, hd, z, r, dx=0.0: R(hw, -hd, hd, z, r, r, cx + dx)
    loft('tub', [R(L / 2, -0.375, 0.375, 0.556, 0.004, 0.002), R(L / 2, -0.375, 0.375, 0.592, 0.004, 0.002), R(L / 2, -0.3725, 0.375, 0.598, 0.004, 0.002), R(L / 2, -0.367, 0.375, 0.6, 0.004, 0.002), I(0.872, 0.302, 0.6, 0.155), I(0.866, 0.296, 0.5985, 0.152), I(0.861, 0.291, 0.592, 0.15), I(0.855, 0.286, 0.57, 0.147), I(0.832, 0.268, 0.42, 0.14, -0.012), I(0.792, 0.246, 0.27, 0.135, -0.035), I(0.755, 0.226, 0.195, 0.13, -0.05), I(0.705, 0.198, 0.162, 0.12, -0.065), I(0.62, 0.15, 0.153, 0.09, -0.08)], P, 12, 5, caps=(False, True))      # (open underneath: the tub hangs down through it)
    # the panel down the front: a moulded border, a kicking strip
    def pan(n): x, y, z = n.xyz(); g = n.math('MAXIMUM', lines(n, z, (0.1,), 0.003), n.mul(n.math('MAXIMUM', lines(n, z, (0.15, 0.51), 0.004), lines(n, x, (-1.2, -0.42, -0.38, 0.40, 0.44, 1.2), 0.004)), n.mul(n.map(z, 0.147, 0.149), n.map(z, 0.511, 0.513, 1, 0)))); return dict(col=n.mix('#f6f6f4', '#cfcfcc', g), gloss=0.75, bump=n.bump(g, -0.003))
    same(box('panel', (L, 0.018, 0.557), mat('panel', make=pan, texel=0.8), (0, -0.356, 0.2785))); same(box('kick', (L, 0.012, 0.094), mat('kick', '#f1f1ee', 0.6, texel=0.5), (0, -0.369, 0.047)))
    onto(box('seal', (L, 0.006, 0.006), mat('seal', '#ffffff', 0.4), (0, 0.374, 0.601), r=0.002))
    # the waste and its pop-up, the overflow with its dial, two grab handles let into the sides
    disc('waste', 0.033, 0.004, C, (cx - 0.66, 0, 0.153), lo=16, bevel=0.0015); onto(torus('wr', 0.0215, 0.0016, mat('dark', '#3a3e42', 0.3), (cx - 0.66, 0, 0.1573)))
    place(lathe('over', [(0.034, 0), (0.034, 0.006), (0.031, 0.010), (0.012, 0.0125), (0, 0.013)], C, 40, 14), (cx - 0.8555, 0, 0.485), (0, 86, 0))
    for s in (-1, 1):
        tube('grip%d' % s, [(cx + 0.29 + dx, s * y, 0.475) for dx, y in ((-0.115, 0.272), (-0.112, 0.250), (-0.095, 0.240), (0, 0.236), (0.095, 0.240), (0.112, 0.250), (0.115, 0.272))], 0.0095, C, side=16, lo=6, n=5, lon=1)
        for dx in (-0.115, 0.115): place(disc('rose%d%d' % (s, dx * 1000), 0.019, 0.007, C, (0, 0, 0), lo=10), (cx + 0.29 + dx, s * 0.277, 0.475), (s * 90, 0, 0))
    # the deck mixer in the corner by the wall: two square levers and a flat spout
    x, y = -1.2125, 0.215; box('mix', (0.036, 0.21, 0.034), C, (x, y, 0.636), r=0.006, seg=4, lo=1); box('mspout', (0.15, 0.04, 0.016), C, (x + 0.085, y, 0.656), (0, 3, 0), r=0.004, seg=4, lo=1)
    for i, dy in enumerate((-0.08, 0, 0.08)): disc('leg%d' % i, 0.0235, 0.024, C, (x, y + dy, 0.5985), lo=12, bevel=0.003)
    for i, dy in enumerate((-0.08, 0.08)): disc('head%d' % i, 0.016, 0.022, C, (x, y + dy, 0.652), lo=12, bevel=0.003); box('lev%d' % i, (0.062, 0.012, 0.009), C, (x + 0.018, y + dy, 0.678), (0, -6, 0), r=0.003, seg=3, lo=0)
    where('sb-bath')


def pane(name, P, tint, x=0.0):
    """a flat sheet of glass, its outline P = (across, up) seen from the front"""
    return mesh(name, [(a, x, b) for a, b in P], [tuple(range(len(P)))], mat('g_' + name.rstrip('0123456789'), glass=tint), None, lo='same')
@thing('sb-screen', origin=(0.49, 0, 0.605), set='sandybay', tex=128, tris=420, ref='-', view=(-26, 8), cage=0.003)
def sbscreen():
    C = CHR(); y0, y1, a, f, b, r = 0.605, 2.0, 0.03, 0.2, 0.95, 0.32; arc = [(b - r + math.cos(t) * r, y1 - r + math.sin(t) * r) for t in (i / 9 * math.pi / 2 for i in range(10))]; edge = [(b, y0 + 0.012)] + arc
    pane('sheet1', [(a, y0 + 0.012), (f - 0.006, y0 + 0.012), (f - 0.006, y1), (a, y1)], ('#dcebe9', 0.10)); pane('sheet2', [(f + 0.006, y0 + 0.012), *edge, (f + 0.006, y1)], ('#dcebe9', 0.10))
    # the glass's green edge, a clear seal under it, the profile on the wall, the hinge between the two
    E = edge + [(f + 0.006, y1)]; mesh('rim', [(p[0], s * 0.004, p[1]) for p in E for s in (-1, 1)], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(len(E) - 1)], mat('g_rim', glass=('#8fc0b4', 0.62)), 60, lo='same'); same(box('seal', (b - f - 0.012, 0.014, 0.012), mat('g_seal', glass=('#e6eef0', 0.4)), ((b + f) / 2 + 0.006, 0, y0 + 0.006)))
    box('wall', (0.024, 0.03, y1 - y0 + 0.004), C, (0.022, 0, (y0 + y1) / 2 + 0.002), r=0.004, seg=3, lo=1); rod('knuckle', (f, 0, y0 + 0.002), (f, 0, y1 + 0.002), 0.0085, C, 24, 10); same(box('channel', (b - f - 0.02, 0.012, 0.008), C, ((b + f) / 2 + 0.006, 0, y0 + 0.004)))
    for z in (0.75, 1.3, 1.85): onto(disc('peg%d' % (z * 100), 0.005, 0.002, STEEL(), (0.022, -0.015, z), FWD))
    disc('pull', 0.017, 0.022, C, (b - 0.07, 0, 1.25), (90, 0, 0), lo=12, bevel=0.003); disc('pull2', 0.017, 0.022, C, (b - 0.07, 0, 1.25), (-90, 0, 0), lo=12, bevel=0.003); where('sb-screen')


@thing('sb-shower', origin=(0.1, -0.2, 0.92), set='sandybay', tex=256, tris=2300, ref='-', view=(-38, 6), cage=0.0035, ao=0.6)
def sbshower():
    C = CHR(); D = mat('rose', make=lambda n: dict(col=n.mix('#c3c8cc', '#565b60', n.map(n.voronoi(0.0125, rand=0.0), 0.18, 0.3, 1, 0)), gloss=0.5)); w = 0.0; Y = lambda v: w - v      # (the wall at y = 0, the riser at x = 0, heights off the floor)
    rod('rail', (0, Y(0.045), 1.09), (0, Y(0.045), 2.02), 0.0115, C, 24, 10)
    # the arm bends out of the top of the riser to the big square head
    tube('arm', [(0, Y(0.045), 1.98), (0, Y(0.045), 2.028), (0, Y(0.075), 2.052), (0, Y(0.16), 2.052), (0, Y(0.33), 2.052)], 0.0115, C, side=20, lo=8, n=5, lon=2); disc('drop', 0.0165, 0.036, C, (0, Y(0.33), 2.012), lo=10, bevel=0.003); box('head', (0.25, 0.25, 0.011), C, (0, Y(0.33), 2.0065), r=0.003, seg=3, lo=1); same(box('spray', (0.226, 0.226, 0.003), D, (0, Y(0.33), 2.0)))
    for i, z in enumerate((1.2, 1.93)): rod('stay%d' % i, (0, Y(0.045), z), (0, 0, z), 0.0085, C, 16, 8); place(disc('plate%d' % i, 0.022, 0.006, C, (0, 0, 0), lo=12), (0, 0, z), FWD)
    # the thermostatic bar: a knob each end, the marks round them, the pipes to the wall
    v = 0.055; rod('bar', (-0.155, Y(v), 1.08), (0.155, Y(v), 1.08), 0.0235, C, 40, 14)
    for s in (-1, 1): place(lathe('knob%d' % s, [(0.0275, 0), (0.0285, 0.003), (0.0285, 0.043), (0.026, 0.048), (0, 0.0485)], mat('knobs', '#e3e7ea', 0.9, metal=True), 48, 14), (s * 0.158, Y(v), 1.08), (0, s * 90, 0)); onto(place(torus('mk%d' % s, 0.0275, 0.0016, mat('redblue%d' % s, '#c4302b' if s > 0 else '#2a62b0', 0.6)), (s * 0.166, Y(v), 1.08), (0, 90, 0))); rod('in%d' % s, (s * 0.075, 0, 1.08), (s * 0.075, Y(v), 1.08), 0.014, C, 20, 8); place(disc('rose%d' % s, 0.031, 0.008, C, (0, 0, 0), lo=14), (s * 0.075, 0, 1.08), FWD); onto(place(disc('tip%d' % s, 0.006, 0.003, C, (0, 0, 0)), (s * 0.18, Y(v) - 0.0275, 1.08), FWD))
    # the hand shower in its holder, the hose
    box('slider', (0.034, 0.05, 0.042), C, (0, Y(0.052), 1.46), r=0.007, seg=4, lo=1); a, b = Vector((0.026, Y(0.068), 1.395)), Vector((0.026, Y(0.118), 1.60)); tube('hand', [a, a.lerp(b, 0.3), a.lerp(b, 0.7), b], [0.0105, 0.0125, 0.0125, 0.0115], C, side=20, lo=8, n=4, lon=1)
    q = (b - a).normalized(); face = Vector((0, -q.z, q.y)); c = b + q * 0.028; place(lathe('rose', [(0, -0.012), (0.02, -0.012), (0.038, -0.004), (0.0415, 0.003), (0.0415, 0.008), (0.039, 0.0095), (0, 0.0095)], C, 48, 16), c, upto(face)); onto(place(disc('holes', 0.034, 0.002, D, (0, 0, 0)), c + face * 0.0085, upto(face))); rod('cradle', (0, Y(0.07), 1.46), (0.026, Y(0.084), 1.46), 0.0145, C, 16, 8)
    H = lambda n: dict(col=n.mix('#eef1f3', '#7d8388', n.wave(0.0055, 'Z', at=n.obj())), gloss=0.85); tube('hose', [(0.05, Y(v), 1.055), (0.055, Y(v), 0.99), (0.085, Y(0.06), 0.935), (0.12, Y(0.065), 0.955), (0.125, Y(0.07), 1.08), (0.075, Y(0.07), 1.27), (0.03, Y(0.066), 1.36), a], 0.0068, mat('hose', metal=True, make=H), side=12, lo=6, n=8, lon=3)
    # the little glass shelf beside it, its chrome rail
    z = 1.33; x0, x1 = 0.05, 0.45; g = box('shelf', (x1 - x0, 0.118, 0.006), mat('g_shelf', glass=('#cfe6e0', 0.26)), ((x0 + x1) / 2, Y(0.066), z), r=0.0015, seg=2, lo=0); same(g)
    for i, x in enumerate((x0 + 0.012, x1 - 0.012)): rod('br%d' % i, (x, 0, z - 0.008), (x, Y(0.128), z - 0.008), 0.006, C, 14, 6); rod('up%d' % i, (x, Y(0.126), z - 0.008), (x, Y(0.126), z + 0.03), 0.005, C, 14, 6); place(disc('bp%d' % i, 0.015, 0.005, C, (0, 0, 0), lo=10), (x, 0, z - 0.008), FWD)
    rod('rl', (x0 + 0.004, Y(0.126), z + 0.03), (x1 - 0.004, Y(0.126), z + 0.03), 0.005, C, 14, 6); where('sb-shower')


# ------------------------------------------------------------------ TEWKES ROAD'S BATH, boxed in with oak shaker panels, and its striped glass screen
@thing('tk-bath', origin=(0, 0, 0), set='tewkes', tex=512, tris=2300, ref='-', view=(-34, 36), cage=0.006, ao=0.5)
def tkbath():
    P = POT('#f9f9f7'); C = CHR(); L = 2.095; h = L / 2      # (the wall at y = 0.38, the taps at the left; the tall cupboard stands on the right end, at the back)
    def tiles(n):
        x, y, z = n.xyz(); g = n.math('MAXIMUM', lines(n, x, [-0.9 + i * 0.3 for i in range(7)], 0.0035), n.math('MAXIMUM', lines(n, y, (-0.05, 0.25), 0.0035), 0)); q = n.noise(0.13, 6, 0.5, at=n.scale(n.obj(), (0.9, 1.3, 1)), distort=1.6)
        c = n.ramp(q, [(0.25, '#cdbda1'), (0.45, '#d9ccb4'), (0.6, '#e2d8c4'), (0.8, '#d5c7ad')]); pit = n.map(n.noise(0.007, 3, at=n.scale(n.obj(), (0.7, 1, 1))), 0.64, 0.72); return dict(col=n.mix(n.mix(c, '#b7a383', n.mul(pit, 0.6)), '#b5a88f', g), gloss=n.math('SUBTRACT', 0.55, n.mul(g, 0.45)), bump=n.bump(n.math('MAXIMUM', g, n.mul(pit, 0.4)), -0.0018))
    TL = mat('tile', make=tiles, texel=0.9); E = lambda z, s=0.0: R(h, -0.39 + s, 0.38, z, 0.003, 0.001); In = lambda z: R(0.745, -0.31, 0.33, z, 0.12, 0.12, -0.2175)
    loft('deck', [E(0.5), E(0.556), E(0.56, 0.003), In(0.56), In(0.5)], TL, 10, 3, closed=True)
    I = lambda s, d, z, r, dx=0.0: R(0.69 - s, -0.27 + d, 0.215 - d, z, r, r, -0.2475 + dx); O = lambda s, z: R(0.77 - s, -0.33 + s, 0.355 - s, z, 0.11 - s, 0.05, -0.2175)
    loft('tub', [O(0.004, 0.558), O(0, 0.560), O(0, 0.5655), O(0.003, 0.5695), O(0.008, 0.571), I(-0.012, -0.012, 0.571, 0.14), I(-0.005, -0.005, 0.5695, 0.136), I(0, 0, 0.563, 0.134), I(0.006, 0.006, 0.54, 0.13), I(0.034, 0.022, 0.38, 0.125, -0.012), I(0.082, 0.042, 0.25, 0.12, -0.035), I(0.125, 0.062, 0.178, 0.11, -0.05), I(0.185, 0.09, 0.15, 0.1, -0.065), I(0.26, 0.13, 0.143, 0.08, -0.08)], P, 12, 5, caps=(False, True))
    # the front: three framed oak doors on an oak carcass, round chrome knobs
    def oak(up):
        def m(n):
            s = (1, 1, 0.07) if up else (0.07, 1, 1); q = n.noise(0.014, 5, 0.6, at=n.scale(n.obj(), s), distort=0.35); f = n.noise(0.0024, 3, at=n.scale(n.obj(), (1, 1, 0.03) if up else (0.03, 1, 1)))
            return dict(col=n.mix(n.ramp(q, [(0.28, '#a9824f'), (0.46, '#c49f6b'), (0.62, '#d0ae7b'), (0.8, '#b8925d')]), '#8e693c', n.mul(n.map(f, 0.56, 0.7), 0.55)), gloss=0.38, bump=n.bump(f, 0.0005))
        return m
    OU, OA = mat('oak-up', make=oak(True)), mat('oak-across', make=oak(False)); same(box('carcass', (L, 0.02, 0.5), mat('oak-in', '#8a6a42', 0.2, texel=0.3), (0, -0.357, 0.25)))
    w3 = (L - 0.08) / 3
    for i in range(3):
        a, b = -h + 0.04 + i * w3 + 0.004, -h + 0.04 + (i + 1) * w3 - 0.012; c = (a + b) / 2; W = b - a; y = -0.379
        for q, x in enumerate((a + 0.0325, b - 0.0325)): box('stile%d%d' % (i, q), (0.065, 0.022, 0.42), OU, (x, y, 0.25), r=0.0025, seg=3, lo=1)
        for q, z in enumerate((0.0725, 0.4275)): box('rail%d%d' % (i, q), (W - 0.13, 0.021, 0.065), OA, (c, y + 0.0005, z), r=0.0022, seg=3, lo=0)
        same(box('field%d' % i, (W - 0.128, 0.006, 0.292), OU, (c, -0.371, 0.25)))
        k = lathe('knob%d' % i, [(0.0085, 0), (0.0075, 0.004), (0.006, 0.012), (0.010, 0.017), (0.0165, 0.021), (0.018, 0.027), (0.0155, 0.032), (0.008, 0.0345), (0, 0.035)], C, 40, 14); place(k, (c, -0.374, 0.27), FWD)
    same(box('plinth', (L, 0.012, 0.036), mat('oak-in'), (0, -0.372, 0.018)))
    # a pair of pillar taps on the wall side, the waste with its plug and chain, the overflow
    for i, x in enumerate((-0.93, -0.83)):
        lathe('pillar%d' % i, [(0.0235, 0), (0.0235, 0.005), (0.018, 0.009), (0.0165, 0.045), (0.019, 0.05), (0.019, 0.058), (0.0125, 0.064), (0.009, 0.074), (0.009, 0.084), (0, 0.084)], C, 40, 12); place(bpy.data.objects['pillar%d' % i], (x, 0.275, 0.5705))
        tube('nose%d' % i, [(x, 0.275, 0.606), (x, 0.235, 0.612), (x, 0.2, 0.608), (x, 0.183, 0.594)], [0.0125, 0.012, 0.011, 0.0112], C, side=18, lo=7, n=5, lon=1)
        for q in range(2): rod('cross%d%d' % (i, q), (x - (0.03 if q else 0), 0.275 - (0 if q else 0.03), 0.662), (x + (0.03 if q else 0), 0.275 + (0 if q else 0.03), 0.662), 0.0065, C, 14, 6)
        disc('cap%d' % i, 0.0125, 0.012, C, (x, 0.275, 0.659), lo=10, bevel=0.003); onto(disc('dot%d' % i, 0.006, 0.0012, mat('dot%d' % i, '#c4302b' if i else '#2a62b0', 0.6), (x, 0.275, 0.671)))
    disc('waste', 0.033, 0.004, C, (-0.80, -0.03, 0.1425), lo=16, bevel=0.0015); onto(torus('wr', 0.022, 0.0016, mat('dark', '#3a3e42', 0.3), (-0.80, -0.03, 0.1468))); place(lathe('over', [(0.032, 0), (0.032, 0.005), (0.028, 0.009), (0, 0.011)], C, 40, 14), (-0.9205, -0.03, 0.47), (0, 84, 0)); where('tk-bath')


@thing('tk-screen', origin=(0.42, 0, 0.578), set='tewkes', tex=128, tris=300, ref='-', view=(-26, 8), cage=0.003)
def tkscreen():
    C = CHR(); y0, y1, a, b, r = 0.578, 2.025, 0.03, 0.82, 0.2      # (across from the taps' end wall, up from the floor)
    right = lambda z: b if z < y1 - r else b - r + math.sqrt(max(0, r * r - (z - (y1 - r)) ** 2)); p, w, n = 14 / 128 * (y1 - y0), 6 / 128 * (y1 - y0), 0; z = y0 + 0.012; clear = False
    while z < y1 - 1e-4:
        t = min(y1, z + (w if clear else p - w)); hs = [z + (t - z) * i / (4 if t > y1 - r else 1) for i in range((4 if t > y1 - r else 1) + 1)]; pane(('clear%d' if clear else 'frost%d') % n, [(a, z)] + [(right(q), q) for q in hs] + [(a, t)], ('#dfeaec', 0.10) if clear else ('#e9eef0', 0.58)); n += 1; z = t; clear = not clear
    E = [(b, y0 + 0.012)] + [(b - r + math.cos(q) * r, y1 - r + math.sin(q) * r) for q in (i / 8 * math.pi / 2 for i in range(9))] + [(a, y1)]; mesh('rim', [(q[0], s * 0.003, q[1]) for q in E for s in (-1, 1)], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(len(E) - 1)], mat('g_rim', glass=('#8fc0b4', 0.6)), 60, lo='same')
    box('wall', (0.026, 0.03, y1 - y0 + 0.004), C, (0.013, 0, (y0 + y1) / 2 + 0.002), r=0.004, seg=3, lo=1); rod('pin', (0.031, 0, y0 + 0.004), (0.031, 0, y1), 0.007, C, 20, 8); same(box('seal', (b - a - 0.006, 0.012, 0.014), mat('g_seal', glass=('#e6eef0', 0.42)), ((a + b) / 2, 0, y0 + 0.007)))
    for q in (0.7, 1.3, 1.9): onto(disc('peg%d' % (q * 100), 0.005, 0.002, STEEL(), (0.013, -0.015, q), FWD))
    where('tk-screen')


# ------------------------------------------------------------------ NAN'S SEWING MACHINE: cream enamel, a red stripe along its arm (the wheel at her right hand), a bit of blue cloth under the foot
@thing('sewing-machine', origin=(0, 0, 0), set='tewkes', tex=512, tris=3300, ref='-', view=(-24, 16), cage=0.004, ao=0.65)
def sewing():
    C = CHR(); enam = lambda n: n.mix('#f1eee2', '#faf8f0', n.noise(0.05, 2)); W = mat('enamel', make=lambda n: dict(col=enam(n), gloss=0.78)); dark = mat('black', '#232427', 0.5)
    X0, X1, Z0, Z1 = -0.21, 0.212, 0.058, 0.352; sx, sz = 1000, 1000 * (Z1 - Z0) / (X1 - X0); px = lambda x: (x - X0) / (X1 - X0) * 1000; pz = lambda z: (Z1 - z) / (Z1 - Z0) * sz
    st = ''; g = random.Random(4)      # (the stitches it does, drawn along the arm: straight, zigzag, wavy ...)
    for i in range(6):
        x, y = px(0.098) , pz(0.236) + i * 26; n = 9; st += f'<path d="M' + 'L'.join(f'{x + k * 9 + 26:.0f} {y + ((k % 2) * 12 - 6 if i in (1, 4) else math.sin(k * 1.5) * 6 if i == 2 else (k % 3 == 0) * 10 - 4 if i == 3 else 0):.0f}' for k in range(n)) + f'" fill="none" stroke="#5a5c60" stroke-width="3" {"stroke-dasharray=" + chr(34) + "7 5" + chr(34) if i in (0, 5) else ""}/>' + T(x + 8, y + 6, 'ABCDEF'[i], 17, '#8a1a1a', 700)
    front = svg('wet_sew', 1000, int(sz), f'<rect width="1000" height="{sz}" fill="#f6f3e9"/><rect x="0" y="{pz(0.341)}" width="1000" height="{pz(0.329) - pz(0.341)}" fill="#c22a26"/><rect x="0" y="{pz(0.326)}" width="1000" height="{pz(0.3245) - pz(0.326)}" fill="#c9a24a"/>' + T(px(-0.012), pz(0.281), 'Singer-ish', 74, '#8a1a1a', 700, font='Lobster') + T(px(-0.012), pz(0.262), 'NAN&#39;S &#160;·&#160; ZIG-ZAG', 19, '#6a6c70', 600, extra='letter-spacing="3"') + st)
    fm = mat('body', make=lambda n: (lambda f: dict(col=n.mix(enam(n), n.img(front)[0], f), gloss=0.78))(n.map(n.xyz()[1], -0.044, -0.046)), texel=1.5)
    # the bed: a flat box with a steel plate let into it; the pillar, the arm and the head all one piece
    box('bed', (0.42, 0.2, 0.059), W, (0, 0, 0.0295), r=0.007, seg=5, lo=1); onto(box('skirt', (0.424, 0.204, 0.003), mat('skirt', '#b9b6aa', 0.4), (0, 0, 0.009), r=0.001))
    P = [(0.212, 0.06), (0.212, 0.30), (0.207, 0.33), (0.19, 0.346), (0.165, 0.352), (-0.165, 0.352), (-0.19, 0.348), (-0.205, 0.335), (-0.21, 0.31), (-0.21, 0.20), (-0.205, 0.188), (-0.194, 0.183), (-0.118, 0.183), (-0.107, 0.187), (-0.102, 0.198), (-0.101, 0.225), (-0.096, 0.238), (-0.082, 0.245), (0.055, 0.245), (0.078, 0.239), (0.092, 0.224), (0.098, 0.2), (0.1, 0.12), (0.104, 0.06)]
    slab('arm', P, 0.112, fm, (0, 0.012, 0), bevel=0.018, seg=6, lo=2)
    same(box('plate', (0.125, 0.14, 0.0012), mat('plate', '#c9ced2', 0.75, metal=True), (-0.148, 0.0, 0.0595)))
    # the head: the chrome plate on its end, the needle bar, the foot, the needle, the lever behind, the lamp
    slab('endplate', [(-0.044, 0.196), (0.044, 0.196), (0.044, 0.325), (0.034, 0.336), (-0.034, 0.336), (-0.044, 0.325)], 0.004, mat('plate'), (-0.2115, 0.012, 0), (0, 0, -90), bevel=0.0012)
    nx, ny = -0.15, 0.0; rod('bar', (nx, ny, 0.108), (nx, ny, 0.19), 0.0042, C, 16, 7); disc('clamp', 0.0075, 0.014, C, (nx, ny, 0.104), lo=9); place(disc('cscrew', 0.0055, 0.012, C, (0, 0, 0), lo=8), (nx + 0.006, ny, 0.111), (0, 90, 0)); rod('needle', (nx, ny, 0.0615), (nx, ny, 0.106), 0.0011, C, 8, 4)
    rod('fbar', (nx - 0.004, ny + 0.017, 0.074), (nx - 0.004, ny + 0.017, 0.19), 0.0042, C, 16, 7); box('fshank', (0.012, 0.017, 0.026), C, (nx - 0.003, ny + 0.011, 0.082), r=0.002, lo=0)
    for s in (-1, 1): box('toe%d' % s, (0.0062, 0.032, 0.0034), C, (nx + s * 0.0058, ny - 0.004, 0.0662), (-5, 0, 0), r=0.0012, lo=0)
    same(box('heel', (0.018, 0.016, 0.004), C, (nx, ny + 0.013, 0.0668))); tube('lifter', [(nx, 0.055, 0.2), (nx - 0.003, 0.078, 0.19), (nx - 0.005, 0.088, 0.172)], [0.004, 0.004, 0.0062], C, side=12, lo=6, n=4, lon=1, flat=0.6)
    disc('lamp', 0.013, 0.01, mat('lamp', '#fff3d0', 0.6), (nx + 0.03, 0.01, 0.176), lo=10)
    # the front of the head: the take-up lever in its slot, the tension dial, the thread guides
    onto(box('slot', (0.007, 0.003, 0.07), dark, (-0.176, -0.0445, 0.285), r=0.001)); box('takeup', (0.0052, 0.024, 0.006), C, (-0.176, -0.052, 0.302), r=0.0018, lo=0); place(torus('eye', 0.0045, 0.0014, C, (0, 0, 0), lo=(8, 4)), (-0.176, -0.065, 0.302), (0, 90, 0))
    place(lathe('tension', [(0.0175, 0), (0.0175, 0.004), (0.012, 0.006), (0.012, 0.009), (0.0165, 0.0105), (0.0165, 0.013), (0.013, 0.0145), (0.013, 0.026), (0.0115, 0.028), (0, 0.0285)], C, 48, 12), (-0.142, -0.044, 0.228), FWD); onto(place(torus('tmarks', 0.0132, 0.0009, dark), (-0.142, -0.066, 0.228), FWD))
    # the dials: which stitch (on the arm), how long (on the pillar), the lever for going backwards
    for nm, x, z, r in (('stitch', 0.075, 0.292, 0.023), ('long', 0.158, 0.292, 0.021)):
        o = lathe(nm, [(r * 1.18, 0), (r * 1.18, 0.0025), (r, 0.004), (r * 0.94, 0.016), (r * 0.86, 0.019), (0, 0.0195)], mat('dials', '#e9e6da', 0.75), 72, 14); place(o, (x, -0.044, z), FWD); onto(place(torus(nm + 'r', r * 1.09, 0.0016, C), (x, -0.047, z), FWD)); onto(box(nm + 'm', (0.0032, 0.0015, r * 0.7), mat('redmark', '#c22a26', 0.6), (x, -0.0638, z + r * 0.45)))
        for i in range(24): a = i / 24 * TAU; onto(box('%sk%d' % (nm, i), (0.0018, 0.011, 0.0018), mat('groove', '#bdb9ab', 0.5), (x + math.sin(a) * r * 0.975, -0.054, z + math.cos(a) * r * 0.975)))
    box('rslot', (0.016, 0.003, 0.044), dark, (0.158, -0.0445, 0.215 - 0.09), r=0.001, lo=0); box('rlever', (0.011, 0.022, 0.012), mat('dials'), (0.158, -0.054, 0.133), (-14, 0, 0), r=0.003, lo=1)
    # the hand wheel, the bobbin winder, the reel on its pin, its thread down to the needle
    wh = lathe('wheel', [(0, 0), (0.02, 0), (0.022, 0.006), (0.046, 0.0065), (0.052, 0.009), (0.0545, 0.013), (0.0545, 0.023), (0.052, 0.027), (0.045, 0.029), (0.036, 0.026), (0.026, 0.0265), (0.025, 0.034), (0.022, 0.037), (0, 0.0375)], [W, C], 96, 24, mats=[0] * 3 + [1] * 5 + [0] * 5); place(wh, (0.2115, 0.012, 0.29), (0, 90, 0))
    disc('winder', 0.0135, 0.004, C, (0.175, 0.02, 0.351), lo=10); rod('wpin', (0.175, 0.02, 0.353), (0.175, 0.02, 0.374), 0.0025, C, 10, 5)
    lathe('reel', [(0.0155, 0), (0.0155, 0.0035), (0.0125, 0.005), (0.0135, 0.012), (0.0138, 0.026), (0.0125, 0.034), (0.0155, 0.0355), (0.0155, 0.039), (0.0035, 0.039), (0.0033, 0.052), (0, 0.0525)], [mat('reelend', '#e9d9b2', 0.4), mat('thread', make=lambda n: dict(col=n.mix('#c62828', '#8e1616', n.wave(0.0016, 'Z')), gloss=0.25, bump=n.bump(n.wave(0.0016, 'Z'), 0.0004))), C], 48, 14, mats=[0, 0, 1, 1, 1, 0, 0, 0, 2, 2]); place(bpy.data.objects['reel'], (0.105, 0.03, 0.3515))
    for i, x in enumerate((0.0, -0.13)): place(torus('guide%d' % i, 0.005, 0.0011, C, (0, 0, 0), lo=(8, 4)), (x, 0.0, 0.3555), (0, 90, 0))
    tm = mat('thread'); tube('cotton', [(0.092, 0.024, 0.373), (0.0, 0.0, 0.3555), (-0.13, 0.0, 0.3555), (-0.147, -0.048, 0.34), (-0.147, -0.060, 0.236), (-0.170, -0.064, 0.262), (-0.176, -0.065, 0.301), (-0.166, -0.05, 0.2), (nx, ny - 0.003, 0.112), (nx, ny - 0.001, 0.064)], 0.0009, tm, side=6, lo=3, n=1, lon=1)
    # the cloth: under the foot, down off the front and the end of the bed, a line of stitches coming away from the needle
    def cloth(U, V):
        x = -0.312 + U * 0.385; y = -0.235 + V * 0.29 + (U - 0.5) * 0.03; dx = np.maximum(0, -0.207 - x); dy = np.maximum(0, -0.097 - y); d = np.hypot(dx, dy); s = np.clip(d / 0.062, 0, 1); s = s * s * (3 - 2 * s); fold = np.sin(x * 62 + y * 20) * 0.006 + np.sin(y * 48 - x * 25) * 0.005
        return x + dy * 0.0, y, 0.0625 - s * 0.058 + np.clip(d / 0.05, 0, 1) * (np.abs(fold) + 0.0015) + 0.0007 * np.sin(x * 90) * np.sin(y * 70) + np.maximum(0, x - 0.0) ** 2 * 1.2
    def denim(n):
        x, y, z = n.xyz(); t = n.math('SINE', n.mul(n.add(n.mul(x, 1), n.mul(y, 0.8)), 2600)); seam = n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', x, nx)), 0.0007, 0.0014, 1, 0), n.mul(n.map(n.math('SINE', n.mul(y, 1500)), -0.3, 0.1), n.map(y, 0.0, 0.004))); hem = lines(n, x, (-0.285, 0.045), 0.0016)
        return dict(col=n.mix(n.mix(n.mix('#24427f', '#3a5fa4', n.map(t, -0.6, 0.8)), '#1a2f5e', n.map(n.noise(0.05, 3), 0.45, 0.8)), n.mix('#f0ead8', '#c62828', 0.0), n.math('MAXIMUM', seam, n.mul(hem, n.map(n.math('SINE', n.mul(y, 1100)), -0.2, 0.2)))), gloss=0.06, bump=n.bump(t, 0.0003))
    grid('cloth', cloth, 90, 70, mat('denim', make=denim), lo=(17, 13), smooth=180); where('sewing-machine')


# ------------------------------------------------------------------ THE PANS ON THE HOB: brushed steel
def BRUSH(name='brushed', a='#bec3c7', b='#d6dadd', up=False):
    """brushed steel: fine scratches round and round it (up: a lid's, seen from over the top)"""
    def m(n):
        x, y, z = n.xyz(); r = n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))); d = n.math('MAXIMUM', r, 0.001); q = n.noise(0.0016, 4, 0.65, at=n.vec(n.mul(n.math('DIVIDE', x, d), 0.0035), n.mul(n.math('DIVIDE', y, d), 0.0035), r if up else z)); w = n.noise(0.05, 2)
        return dict(col=n.mix(n.ramp(q, [(0.3, a), (0.7, b)]), '#c9ced2', n.mul(w, 0.4)), gloss=n.math('ADD', 0.55, n.mul(q, 0.16)), bump=n.bump(q, 0.00025))
    return mat(name, metal=True, make=m)
def loop(nm, s, r, z, C, w=0.036, out=0.036):
    """a side handle of bent rod on a riveted plate, s: which side"""
    tube(nm, [(s * (r - 0.002), -w, z), (s * (r + out * 0.55), -w * 0.98, z + 0.003), (s * (r + out), -w * 0.62, z + 0.005), (s * (r + out + 0.003), 0, z + 0.006), (s * (r + out), w * 0.62, z + 0.005), (s * (r + out * 0.55), w * 0.98, z + 0.003), (s * (r - 0.002), w, z)], 0.0044, C, side=14, lo=5, n=5, lon=1)
    for q in (-1, 1): o = ball(nm + 'pl%d' % q, 0.012, C, scale=(0.32, 1, 1.05), lo=1); place(o, (s * (r + 0.0002) * math.cos(0.33 * w / 0.036), q * w, z)); onto(o); v = ball(nm + 'rv%d' % q, 0.0034, C, scale=(0.7, 1, 1)); onto(place(v, (s * (r + 0.004) * 0.945, q * (w + 0.0), z + 0.006)))
def pan(nm, r, h, m, C, inside=0.03, lo=26, base=True):
    lathe(nm, [(0, 0), (r * 0.93, 0), (r * 0.955, 0.0018), (r * 0.955, 0.0095), (r * 0.945, 0.0115), (r * 0.97, 0.0135), (r * 0.99, 0.018), (r, 0.027), (r, h - 0.007), (r + 0.0022, h - 0.0025), (r + 0.0028, h - 0.0008), (r + 0.001, h), (r - 0.0008, h - 0.0012), (r - 0.0018, h - 0.006), (r - 0.0018, inside), (0, inside)], m, 128, lo)


@thing('saucepan', origin=(0, 0, 0), set='sandybay', tex=256, tris=1100, ref='-', view=(-24, 28), cage=0.0035, ao=0.6)
def saucepan():
    M, C = BRUSH(), CHR(); pan('pan', 0.11, 0.15, M, C, 0.1); [loop('h%d' % s, s, 0.11, 0.128, C) for s in (-1, 1)]
    def gravy(n): b = n.voronoi(0.013); q = n.map(b, 0.16, 0.3, 1, 0); return dict(col=n.mix(n.ramp(n.noise(0.035, 4, distort=1.2), [(0.3, '#4a2810'), (0.55, '#66391a'), (0.75, '#7c4a24')]), '#8a5a30', n.mul(q, n.map(n.noise(0.03, 2), 0.5, 0.6))), gloss=0.9, bump=n.bump(n.add(n.mul(q, 0.6), n.noise(0.02, 3)), 0.003))
    lathe('gravy', [(0.1075, 0.1235), (0.104, 0.1222), (0.07, 0.1232), (0.03, 0.124), (0, 0.1242)], mat('gravy', make=gravy), 72, 24); onto(torus('tide', 0.1078, 0.0014, mat('tide', '#5a3216', 0.7), (0, 0, 0.1245)))
    # the wooden spoon left in it
    wood = mat('spoon', make=lambda n: dict(col=n.ramp(n.noise(0.01, 4, at=n.scale(n.obj(), (0.12, 1, 1))), [(0.3, '#b98a52'), (0.7, '#d9b27a')]), gloss=0.25)); tube('spoon', [(-0.045, 0.02, 0.116), (0.02, 0.03, 0.134), (0.1, 0.0425, 0.1575), (0.17, 0.0535, 0.177)], [0.0085, 0.0062, 0.0062, 0.0078], wood, side=14, lo=6, n=5, lon=1); where('saucepan')


@thing('saucepan-small', origin=(0, 0, 0), set='sandybay', tex=256, tris=1700, ref='-', view=(-20, 26), cage=0.0028, ao=0.6)
def saucepansmall():
    M, C = BRUSH(), CHR(); pan('pan', 0.1, 0.12, M, C, 0.06); black = mat('grip', '#1d1e20', 0.45)
    # the long handle (out to the front, on the right), riveted on
    a = math.radians(-42); at = lambda d, z, w=0.0: (math.cos(a) * d - math.sin(a) * w, math.sin(a) * d + math.cos(a) * w, z)
    tube('neck', [at(0.098, 0.094), at(0.116, 0.098), at(0.135, 0.104)], [0.0125, 0.0095, 0.0095], C, side=18, lo=7, n=4, lon=1, flat=0.62); tube('grip', [at(0.131, 0.103), at(0.15, 0.108), at(0.2, 0.119), at(0.245, 0.126), at(0.258, 0.1275)], [0.0105, 0.0122, 0.0118, 0.0128, 0.009], black, side=20, lo=8, n=5, lon=1, flat=0.72)
    pl = ball('plate', 0.02, C, scale=(0.16, 1.25, 0.85)); onto(place(pl, at(0.1, 0.092), (0, 0, math.degrees(a)))); [onto(place(ball('rv%d' % q, 0.0042, C, scale=(0.7, 1, 1)), at(0.1022, 0.092, q * 0.016), (0, 0, math.degrees(a)))) for q in (-1, 1)]
    h = math.degrees(a); onto(place(torus('hang', 0.0055, 0.0018, C), at(0.249, 0.1355), (-8, 0, h)))
    # sprouts in it, just off the boil
    lathe('water', [(0.0975, 0.092), (0, 0.092)], mat('brine', '#8fa860', 0.95), 48, 20)
    def leaf(n): v = n.voronoi(0.011, 'DISTANCE_TO_EDGE'); return dict(col=n.mix(n.ramp(n.noise(0.016, 3), [(0.3, '#4f8a2c'), (0.65, '#7fb04a')]), '#c2d68e', n.map(v, 0.0, 0.05, 0.8, 0)), gloss=0.6, bump=n.bump(n.map(v, 0, 0.07, 1, 0), 0.0012))
    SP = mat('sprout', make=leaf)
    for i, (d, q, z) in enumerate([(0, 0, 0.1)] + [(0.05, k * 60 + 10, 0.096 + (k % 2) * 0.004) for k in range(6)] + [(0.079, k * 60 + 40, 0.089) for k in range(6)]): t = math.radians(q); ball('sp%d' % i, 0.0215 if d < 0.07 else 0.017, SP, (math.cos(t) * d, math.sin(t) * d, z), (1, 1, 0.92), (i * 37, i * 53, 0), sub=4, lo=1 if d >= 0.07 else 2)
    # the lid: glass in a steel rim, a hole for the steam, a knob
    lathe('rim', [(0.0975, 0.114), (0.1005, 0.1205), (0.1045, 0.1212), (0.1052, 0.1228), (0.1035, 0.1255), (0.098, 0.1272), (0.0945, 0.1262), (0.0945, 0.1245)], C, 96, 26); lathe('lid', [(0.096, 0.1262), (0.088, 0.1325), (0.07, 0.1412), (0.045, 0.1478), (0.02, 0.1505), (0, 0.151)], mat('g_lid', glass=('#dbe8e8', 0.13)), 48, 24)
    lathe('knob', [(0.017, 0.1495), (0.017, 0.1525), (0.009, 0.155), (0.0075, 0.162), (0.011, 0.167), (0.0195, 0.172), (0.0215, 0.177), (0.0195, 0.1825), (0.010, 0.185), (0, 0.1855)], [C, black], 48, 14, mats=[0] * 4 + [1] * 5); place(torus('vent', 0.0042, 0.0013, C, (0, 0, 0), lo=(8, 4)), (0.045, 0.02, 0.1475), (-9, 16, 0)); where('saucepan-small')


@thing('steamer', origin=(0, 0, 0), set='sandybay', tex=384, tris=1900, ref='-', view=(-24, 16), cage=0.0035, ao=0.6)
def steamer():
    M, C = BRUSH(), CHR(); r = 0.12
    def tier(z, h, foot): return [(r * 0.955, z), (r * 0.955, z + 0.0095), (r * 0.945, z + 0.0115), (r * 0.985, z + 0.017), (r, z + 0.026)] if foot else [(r - 0.004, z - 0.0005), (r - 0.0035, z + 0.004), (r - 0.0005, z + 0.007), (r, z + 0.011)]
    prof = [(0, 0), (r * 0.94, 0)]
    for i in range(3): z = i * 0.1; prof += tier(z, 0.1, i == 0) + [(r, z + 0.09), (r + 0.0028, z + 0.0945), (r + 0.0034, z + 0.0965), (r + 0.002, z + 0.0985), (r - 0.003, z + 0.0992)]
    prof += [(0, 0.2995)]; t = lathe('tiers', prof, M, 128, 28); lp = [(0, 0), (r * 0.945, 0), (r * 0.945, 0.0115), (r, 0.026)]
    for i in range(3): z = i * 0.1; lp += ([(r - 0.0035, z + 0.002), (r, z + 0.011)] if i else []) + [(r, z + 0.09), (r + 0.0034, z + 0.0965), (r - 0.003, z + 0.0992)]
    lighter(t, lp + [(0, 0.2995)], M, 28)
    for i in range(3): [loop('h%d%d' % (i, s), s, r, i * 0.1 + 0.066, C, w=0.034, out=0.03) for s in (-1, 1)]
    # the domed lid, a black knob, a little vent
    lathe('lid', [(r + 0.0035, 0.2985), (r + 0.0045, 0.3005), (r + 0.003, 0.303), (r - 0.006, 0.3045), (r - 0.010, 0.307), (0.105, 0.3155), (0.088, 0.3275), (0.064, 0.3385), (0.036, 0.3455), (0.012, 0.348), (0, 0.3482)], BRUSH('brushed-lid', up=True), 128, 28)
    lathe('knob', [(0.018, 0.347), (0.018, 0.350), (0.009, 0.3525), (0.008, 0.359), (0.012, 0.3625), (0.0205, 0.3675), (0.0225, 0.3725), (0.0205, 0.378), (0.011, 0.3805), (0, 0.381)], [C, mat('grip', '#1d1e20', 0.45)], 48, 14, mats=[0] * 4 + [1] * 5)
    onto(place(disc('vent', 0.004, 0.0012, mat('dark', '#26282a', 0.2), (0, 0, 0)), (0.06, -0.03, 0.3375), (15, 22, 0))); onto(place(torus('ventr', 0.0048, 0.0011, C), (0.06, -0.03, 0.338), (15, 22, 0))); where('steamer')


if __name__ == '__main__': make()
