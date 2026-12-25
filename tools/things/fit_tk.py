# NAN'S OLD HOUSE, ITS FITTINGS CLOSE UP (Tewkes Road): the ovens, the built-in fridge, the drinks fridge, the machines in the utility, the tellies, the radiators,
# handles, plugs and lights. Each the same size, colour and shape as it's always been in the game, made to be looked at with your nose against it.
import wet, family, more_tl
from more_tk import *
import base as B
WAS = dict(THINGS)
for q in list(THINGS): THINGS.pop(q)      # (only this file's own, and the ones made again bigger at the end of it)

# ------------------------------------------------------------------ what they're made of
def smears(n, k=0.05, size=0.05): return n.mul(n.map(n.noise(size, 5, 0.65, distort=0.6), 0.42, 0.72), k)
def BLACKG(nm='black glass', col='#07070a'):      # the black glass on the front of an oven: finger marks you only see in the shine
    return mat(nm, make=lambda n: dict(col=col, gloss=n.math('SUBTRACT', 0.96, n.add(smears(n, 0.07, 0.045), smears(n, 0.06, 0.009)))))
def STEEL(nm='steel', col='#c3c7ca', axis=0, gloss=0.62, t=0.7):      # brushed: fine lines all one way
    def mk(n):
        x, y, z = n.xyz(); v = [n.mul(x, 1.0), n.mul(y, 1.0), n.mul(z, 1.0)]; v[axis] = n.mul(v[axis], 0.02); g = n.noise(0.0009, 3, 0.7, at=n.vec(*v)); h = n.noise(0.02, 3)
        return dict(col=n.mix(col, '#8c9094', n.mul(n.map(g, 0.3, 0.7), 0.35)), gloss=n.math('SUBTRACT', gloss, n.mul(n.map(h, 0.4, 0.7), 0.08)), bump=n.bump(g, 0.00006))
    return mat(nm, metal=True, texel=t, make=mk)
def PLAST(nm, col, gloss=0.45, t=1.0): return mat(nm, texel=t, make=lambda n: dict(col=n.mix(col, '#000000', smears(n, 0.05, 0.03)), gloss=n.math('SUBTRACT', gloss, smears(n, 0.12, 0.02)), bump=n.bump(n.noise(0.0011, 2), 0.00003)))
def ENAMEL(nm='enamel', t=0.7):      # an oven's inside: black enamel flecked white, browned a bit where it's been splashed
    def mk(n):
        d = n.voronoi(0.0052); r, g, b = n.xyz(n.voronoi(0.0052, out='Color')); s = n.mul(n.map(d, 0.16, 0.10), n.map(r, 0.62, 0.64)); br = n.mul(n.map(n.noise(0.035, 5, 0.7), 0.55, 0.75), 0.55)
        return dict(col=n.mix(n.mix('#111216', '#2f1c10', br), '#6f7378', n.mul(s, 0.8)), gloss=n.math('SUBTRACT', 0.72, n.mul(br, 0.5)), bump=n.bump(n.noise(0.006, 3), 0.00012))
    return mat(nm, texel=t, make=mk)
def rrect(w, h, r, n=6, cx=0, cz=0):      # a rounded oblong, as points (x, z)
    P = []
    for sx, sz, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); P.append((cx + sx * (w / 2 - r) + math.cos(a) * r, cz + sz * (h / 2 - r) + math.sin(a) * r))
    return P
def ring(name, w, h, r, y, thick, m, cx=0, cz=0, lo=4, n=5, flat=None):      # a seal: a tube round a rounded oblong
    P = [(x, y, z) for x, z in rrect(w, h, r, n, cx, cz)]; o = B._tube(name, P, [thick] * len(P), m, 14, True, flat); Q = [(x, y, z) for x, z in rrect(w, h, r, 1, cx, cz)]; q = B._tube(name + 'l', Q, [thick] * len(Q), m, lo, True, flat); LOW[o.name] = q; return o
def frame(name, w, h, r, W, H, R, depth, m, at, cx=0, cz=0, bevel=0.0015, rot=(0, 0, 0)):      # a flat plate W x H with a hole w x h in it
    return slab(name, rrect(W, H, R, 4), depth, m, at, rot, bevel=bevel, holes=[rrect(w, h, r, 4, cx, cz)[::-1]])


# ------------------------------------------------------------------ THE OVEN'S DOOR (0.638 across, 0.53 high): black glass, the window clear in the middle of it, the steel bar. Hung on the door that swings: y 0 is the middle of it, z 0 its bottom
@thing('ft-oven-door', set='fittk', tex=384, tris=900, origin=(0, 0, 0), cage=0.005, ao=0.7, view=(24, 14))
def oven_door():
    W, H = 0.634, 0.526; G = BLACKG(); IN = PLAST('inside', '#17181a', 0.5); ST = STEEL(axis=0); zc = H / 2 + 0.002; wz = zc - 0.018; ww, wh = 0.452, 0.300
    frame('glass', ww, wh, 0.012, W, H, 0.004, 0.006, G, (0, -0.0135, zc), cz=wz - zc, bevel=0.0009)
    frame('body', ww - 0.012, wh - 0.012, 0.010, W - 0.010, H - 0.014, 0.004, 0.017, IN, (0, -0.0020, zc), cz=wz - zc, bevel=0.001)
    # its inside face: a pressed steel panel, black, with the inner glass let into it, a rope seal, screws
    LN = PLAST('liner', '#24262a', 0.62); frame('liner', ww - 0.02, wh - 0.02, 0.010, W - 0.05, H - 0.05, 0.02, 0.007, LN, (0, 0.0098, zc), cz=wz - zc, bevel=0.003)
    ring('seal', W - 0.085, H - 0.085, 0.022, 0.0128, 0.0042, mat('rope', make=lambda n: dict(col=n.mix('#3a3b3d', '#17181a', n.wave(0.004, 'X', 1.0)), gloss=0.12, bump=n.bump(n.noise(0.0016, 2), 0.0006))), cz=zc, lo=4)
    for x in (-1, 1):
        for z in (0.028, H - 0.024): onto(cyl(f'sc{x}{z:.2f}', 0.0045, 0.0036, 0.0016, ST, (x * 0.285, 0.0128, z), (-90, 0, 0), seg=24, bevel=0.0006))
    # it drops down: a steel arm low on each side, screwed to its inside, on into a slot in the oven's front (they're what holds it level)
    for s in (-1, 1):
        arm = [(0.010, 0.118), (0.014, 0.129), (0.024, 0.127), (0.044, 0.060), (0.066, -0.032), (0.066, -0.044), (0.056, -0.047), (0.050, -0.040), (0.030, 0.050), (0.010, 0.092)]; slab(f'arm{s}', arm, 0.0032, ST, (s * 0.3030, 0, 0), (0, 0, 90), bevel=0.0006, lo=0)
        slab(f'plate{s}', rrect(0.020, 0.098, 0.004, 4), 0.0022, ST, (s * 0.2985, 0.0142, 0.098), bevel=0.0007, lo=0); onto(cyl(f'pin{s}', 0.0052, 0.0052, 0.0052, ST, (s * 0.3030 - 0.0026, 0.0200, 0.112), (0, 90, 0), seg=28, bevel=0.0008))
        for z in (0.062, 0.134): onto(cyl(f'ps{s}{z}', 0.0036, 0.0028, 0.0014, ST, (s * 0.2955, 0.0152, z), (-90, 0, 0), seg=20, bevel=0.0005))
    # the heat's way out, along the top
    for i in range(24): onto(box(f'v{i}', (0.015, 0.004, 0.0045), mat('vent', '#010101', 0.05), (-0.276 + i * 0.024, -0.0010, H - 0.0012), r=0.002))
    # the window
    slab('pane', rrect(ww + 0.001, wh + 0.001, 0.012, 3), 0.0004, mat('ovenglass', glass=('#120c08', 0.52)), (0, -0.0162, wz)); same(bpy.data.objects['pane'])
    # the bar handle on its two feet
    hz, hy = H - 0.046, -0.058; cyl('bar', 0.0112, 0.0112, 0.500, ST, (-0.25, hy, hz), (0, 90, 0), seg=40, lo=12, bevel=0.0016)
    for x in (-1, 1): cyl(f'post{x}', 0.0085, 0.0070, 0.040, ST, (x * 0.222, -0.0165, hz), (90, 0, 0), seg=32, lo=10); onto(torus(f'col{x}', 0.0090, 0.0012, ST, (x * 0.222, -0.0172, hz), (90, 0, 0), 32, 10))


# ------------------------------------------------------------------ WHAT'S FIXED ON THE FRONT OF THE TOWER: the oven's controls between the two doors, and the microwave's beside its door. x 0: the middle of the tower; y 0: the cupboards' front; z 0: the foot of the controls
def _dial(k, cx, cy, r, marks):
    s = ''
    for i, t in enumerate(marks):
        a = math.radians(-135 + 270 * i / (len(marks) - 1)); x, y = cx + math.sin(a) * r, cy - math.cos(a) * r; s += f'<text x="{x:.1f}" y="{y + 9:.1f}" font-size="36" font-weight="bold" text-anchor="middle">{t}</text>' if t else f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5"/>'
    return s
def _controls():      # printed on the glass: 634 x 88 mm at 4 dots a mm
    W, H = 2536, 352; g = 'fill="#d9dce0" font-family="Liberation Sans"'; ic = ''
    def pic(cx, cy, k):      # what each setting does: a lamp, a fan, bars above and below, a grill
        return f'<g transform="translate({cx:.1f} {cy:.1f}) scale(1.32) translate({-cx:.1f} {-cy:.1f})">' + pic0(cx, cy, k) + '</g>'
    def pic0(cx, cy, k):
        o = f'<rect x="{cx - 17}" y="{cy - 15}" width="34" height="30" rx="3" fill="none" stroke="#d9dce0" stroke-width="3.2"/>'
        if k == 'lamp': o += f'<circle cx="{cx}" cy="{cy}" r="6"/>'
        if k in 'tb': o += f'<path d="M{cx - 11} {cy - 8}h22" stroke="#d9dce0" stroke-width="3.4"/>'
        if k in 'btm': o += f'<path d="M{cx - 11} {cy + 8}h22" stroke="#d9dce0" stroke-width="3.4"/>' if k != 't' else ''
        if k == 'fan': o += ''.join(f'<path d="M{cx} {cy}q{8 * math.cos(a):.1f} {8 * math.sin(a):.1f} {11 * math.cos(a + 0.7):.1f} {11 * math.sin(a + 0.7):.1f}" stroke="#d9dce0" stroke-width="3.6" fill="none"/>' for a in (0, 2.09, 4.19))
        if k == 'grill': o += f'<path d="M{cx - 11} {cy - 8}l4 6 4 -6 4 6 4 -6 4 6" stroke="#d9dce0" stroke-width="3" fill="none"/>'
        return o
    for i, k in enumerate(['', 'lamp', 'fan', 'b', 't', 'grill', 'm']):
        a = math.radians(-135 + 45 * i); x, y = 588 + math.sin(a) * 134, 176 - math.cos(a) * 122; ic += pic(x, y, k) if k else f'<circle cx="{x:.0f}" cy="{y:.0f}" r="9"/>'
    t = _dial(1, W - 588, 176, 126, ['0', '', '100', '', '150', '', '200', '', '250']); mid = ''.join(f'<text x="{x}" y="196" font-size="70" font-weight="bold" text-anchor="middle">{c}</text>' for x, c in ((1040, '−'), (1496, '+'))) + '<path d="M1004 268h34m-17 -17v34" stroke="#c4c8ce" stroke-width="7"/><circle cx="1476" cy="268" r="15" fill="none" stroke="#c4c8ce" stroke-width="7"/><path d="M1476 268v-11m0 11h8" stroke="#c4c8ce" stroke-width="7"/>'
    return svg('ft_controls', W, H, f'<rect width="{W}" height="{H}" fill="#07070a"/><g {g}>{ic}{t}{mid}</g><rect x="1100" y="96" width="336" height="160" rx="10" fill="#020203" stroke="#1b1c20" stroke-width="4"/>')
def _pad():      # the microwave's buttons: 154 x 396 mm at 4 dots a mm
    W, H = 616, 1584; b = ''; key = lambda x, y, w, h, t, z, c='#eceef0': f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="14" fill="#17181c" stroke="#5a5e66" stroke-width="5"/>' + (f'<text x="{x}" y="{y + z * 0.36:.0f}" font-size="{z}" font-weight="bold" text-anchor="middle" fill="{c}">{t}</text>' if t else '')
    for i, t in enumerate('123456789'): b += key(140 + (i % 3) * 168, 590 + (i // 3) * 118, 146, 98, t, 62)
    b += key(140, 944, 146, 98, '−', 66) + key(308, 944, 146, 98, '0', 62) + key(476, 944, 146, 98, '+', 66)
    ic = '<g stroke="#eceef0" stroke-width="9" fill="none" stroke-linecap="round"><path d="M96 1096q24 -28 48 0t48 0"/><path d="M96 1128q24 -28 48 0t48 0"/><path d="M308 1082v60m-26 -45l52 30m0 -30l-52 30"/><circle cx="476" cy="1112" r="29"/><path d="M476 1112v-19m0 19h13" stroke-width="7"/></g>'
    return svg('ft_pad', W, H, f'<rect width="{W}" height="{H}" fill="#0a0a0d"/><g font-family="Liberation Sans">{b}{ic}</g><rect x="106" y="176" width="404" height="190" rx="12" fill="#020203" stroke="#26282d" stroke-width="6"/><g fill="none" stroke="#4a4e55" stroke-width="5"><path d="M66 480h484M66 1204h484"/></g><g font-family="Liberation Sans">' + key(182, 1336, 230, 128, 'STOP', 62, '#ff7a70') + key(434, 1336, 230, 128, 'START', 62, '#7fe08e') + '</g>')
@thing('ft-oven-face', set='fittk', tex=512, tris=900, origin=(0, 0, 0), cage=0.004, ao=0.6, view=(24, 14))
def oven_face():
    PR = mat('controls', make=lambda n: dict(col=n.img(_controls())[0], gloss=n.math('SUBTRACT', 0.95, smears(n, 0.15, 0.03))), texel=1.5); PD = mat('pad', make=lambda n: dict(col=n.img(_pad())[0], gloss=n.math('SUBTRACT', 0.93, smears(n, 0.15, 0.02))), texel=1.25)
    BK = PLAST('case', '#0c0c0f', 0.5, 0.5); ST = STEEL('ring', '#b8bcc0', 2, 0.75, 1.0); KN = PLAST('knob', '#141418', 0.55, 1.3); WH = mat('mark', '#e8eaec', 0.5)
    slab('strip', rrect(0.634, 0.088, 0.002, 1), 0.020, PR, (0, -0.0240, 0.046), bevel=0.0008); box('stripb', (0.630, 0.016, 0.082), BK, (0, -0.006, 0.046), r=0)
    slab('panel', rrect(0.154, 0.396, 0.002, 1), 0.020, PD, (-0.241, -0.0240, 0.300), bevel=0.0008); box('panelb', (0.150, 0.016, 0.392), BK, (-0.241, -0.006, 0.300), r=0); box('gap', (0.010, 0.020, 0.394), BK, (-0.1615, 0.004, 0.300), r=0)      # (and what's down the gap beside the microwave's door: dark)
    # two dials: a dished skirt with a steel ring round its foot, ribbed sides, a white line
    for x in (-1, 1):
        cx = x * 0.170; lathe(f'ringk{x}', [(0.0215, 0), (0.0215, 0.0016), (0.0195, 0.0026)], ST, 64, 16); lathe(f'knob{x}', [(0.0192, 0.0010), (0.0190, 0.0040), (0.0172, 0.0062), (0.0166, 0.0180), (0.0158, 0.0205), (0.0138, 0.0218), (0, 0.0212)], KN, 72, 18)
        for q in (f'ringk{x}', f'knob{x}'): place(bpy.data.objects[q], (0, 0, 0), (90, 0, 0)); place(bpy.data.objects[q], (cx, -0.0340, 0.046))
        for i in range(36): a = i / 36 * TAU; onto(cyl(f'rib{x}{i}', 0.00055, 0.00055, 0.0105, KN, (cx + math.cos(a) * 0.0170, -0.0410, 0.046 + math.sin(a) * 0.0170), (90, 0, 0), seg=8))
        a = math.radians(-135 if x < 0 else -10); onto(box(f'mk{x}', (0.0016, 0.0006, 0.0085), WH, (cx + math.sin(a) * 0.0092, -0.0558, 0.046 + math.cos(a) * 0.0092), (0, math.degrees(a), 0)))


# ------------------------------------------------------------------ THE MICROWAVE'S DOOR (0.473 across, 0.40 high): x 0 its middle, y 0 the middle of its thickness, z 0 its bottom
@thing('ft-micro-door', set='fittk', tex=256, tris=420, origin=(0, 0, 0), cage=0.006, ao=0.7, view=(24, 14))
def micro_door():
    W, H = 0.469, 0.396; G = BLACKG(); zc = H / 2 + 0.002; wx, wz = 0.030, zc; ww, wh = 0.350, 0.262; GR = PLAST('minner', '#b9bdc0', 0.5, 0.8)
    def mesh_(n): x, y, z = n.xyz(); q = n.mul(n.wave(0.0052, 'X'), n.wave(0.0052, 'Z')); return dict(col=n.mix('#101114', '#1d1f23', q), gloss=n.math('SUBTRACT', 0.93, smears(n, 0.05, 0.05)))
    slab('front', rrect(W, H, 0.004, 2), 0.013, G, (0, -0.0100, zc), bevel=0.0010); onto(slab('win', rrect(ww, wh, 0.010, 5), 0.0006, mat('mesh', make=mesh_), (wx, -0.0166, wz)))
    onto(frame('winl', ww, wh, 0.010, ww + 0.003, wh + 0.003, 0.0115, 0.0008, mat('mprint', '#2b2d31', 0.7), (wx, -0.0166, wz), bevel=0))
    # inside it: a pale steel frame stood up round the mesh, two latches
    slab('back', rrect(W - 0.014, H - 0.014, 0.006, 2), 0.010, GR, (0, 0.0015, zc), bevel=0.0012); frame('choke', ww - 0.03, wh - 0.02, 0.012, ww + 0.03, wh + 0.05, 0.016, 0.009, GR, (wx, 0.0105, wz), bevel=0.0025)
    onto(slab('inmesh', rrect(ww - 0.03, wh - 0.02, 0.010, 4), 0.0008, mat('inmesh', make=lambda n: dict(col=n.mix('#5a5e63', '#1a1b1d', n.map(n.mul(n.wave(0.0052, 'X'), n.wave(0.0052, 'Z')), 0.3, 0.6)), gloss=0.5)), (wx, 0.0065, wz)))
    for z in (0.075, H - 0.07): box(f'latch{z:.2f}', (0.012, 0.022, 0.026), PLAST('latch', '#dfe2e4', 0.5), (-W / 2 + 0.026, 0.0160, z), r=0.003)
    # the upright handle: a flat black bar standing off on two feet
    KN = PLAST('hand', '#1b1b1f', 0.6); box('bar', (0.019, 0.010, 0.300), KN, (-0.2035, -0.0375, zc), r=0.0042, lo=1)
    for z in (-1, 1): box(f'foot{z}', (0.013, 0.020, 0.018), KN, (-0.2035, -0.0255, zc + z * 0.125), r=0.003, lo=0)


# ------------------------------------------------------------------ INSIDE THE TWO OVENS: x 0 the middle of the tower, y 0 the cupboards' front (further in is +y), z 0 the floor of the room
@thing('ft-oven-in', set='fittk', tex=320, tris=1500, origin=(0, 0, 0), cage=0.006, ao=0.8, view=(18, 8))
def oven_in():
    E = ENAMEL(); DP = 0.605; CHR = STEEL('rack', '#b9bdc1', 1, 0.7, 0.5); X, Z0, Z1 = 0.300, 0.842, 1.350; zc = (Z0 + Z1) / 2; FL = PLAST('flange', '#121317', 0.62, 0.8)
    # the oven: its five walls (each with its ribs pressed in it), the front it shuts against, the fan's cover, the lamp's ring, the wire sides the racks slide in on
    wall = lambda nm, s, at, m=E: box(nm, s, m, at, r=0)
    wall('of', (X * 2 + 0.02, DP, 0.01), (0, 0.022 + DP / 2, Z0 - 0.005)); wall('ot', (X * 2 + 0.02, DP, 0.01), (0, 0.022 + DP / 2, Z1 + 0.005)); wall('ob', (X * 2 + 0.02, 0.01, Z1 - Z0), (0, 0.022 + DP, zc))
    for s in (-1, 1):
        wall(f'os{s}', (0.01, DP, Z1 - Z0), (s * (X + 0.005), 0.022 + DP / 2, zc))
        for i in range(5): onto(box(f'rib{s}{i}', (0.010, DP - 0.07, 0.016), E, (s * X, 0.022 + DP / 2, Z0 + 0.065 + i * 0.090), r=0.004))
        for y in (0.055, 0.55): cyl(f'up{s}{y}', 0.0028, 0.0028, 0.40, CHR, (s * (X - 0.010), y, Z0 + 0.035), seg=16, lo=4)
        for z in (0.945, 1.050, 1.155, 1.235): cyl(f'rl{s}{z}', 0.0024, 0.0024, 0.50, CHR, (s * (X - 0.012), 0.053, z - 0.010), (-90, 0, 0), seg=16, lo=4)
    frame('ofl', X * 2 - 0.012, Z1 - Z0 - 0.012, 0.018, 0.636, 0.530, 0.004, 0.010, FL, (0, 0.012, zc - 0.001), bevel=0.0015); ring('orope', X * 2 + 0.006, Z1 - Z0 + 0.002, 0.022, 0.006, 0.0038, mat('orope', make=lambda n: dict(col=n.mix('#47484b', '#1b1c1e', n.noise(0.003, 2)), gloss=0.1, bump=n.bump(n.noise(0.0014, 2), 0.0006))), cz=zc, lo=4, n=4)
    for s in (-1, 1): onto(box(f'aslot{s}', (0.0070, 0.004, 0.060), mat('odk', '#020203', 0.1), (s * 0.3030, 0.0062, 0.884), r=0.003))      # (where the door's arms go in)
    by = 0.022 + DP - 0.005; slab('fan', rrect(0.30, 0.30, 0.05, 6), 0.008, E, (0, by - 0.004, zc - 0.02), bevel=0.003); DK = mat('odk', '#020203', 0.1)
    for j in range(3):
        R = 0.045 + j * 0.032; N = 8 + j * 6
        for i in range(N): a = i / N * TAU; onto(box(f'sl{j}{i}', (0.015, 0.004, 0.0062), DK, (math.cos(a) * R, by - 0.0082, zc - 0.02 + math.sin(a) * R), (0, -math.degrees(a) + 90, 0), r=0.0025))
    for x in (-1, 1):
        for z in (-1, 1): onto(cyl(f'fs{x}{z}', 0.0045, 0.0035, 0.0018, CHR, (x * 0.128, by - 0.008, zc - 0.02 + z * 0.128), (90, 0, 0), seg=20, bevel=0.0005))
    lathe('lampr', [(0.040, 0), (0.0405, 0.006), (0.037, 0.0095), (0.0325, 0.0095), (0.0315, 0.004)], CHR, 48, 14); place(bpy.data.objects['lampr'], rot=(90, 0, 0)); place(bpy.data.objects['lampr'], (0, by, 1.300))
    # the microwave: a painted steel box, its vents, the mica over the waves' way in, the frame round the front
    P = PLAST('mpaint', '#d3d6d8', 0.55, 0.7); x0, x1, m0, m1, D2 = -0.150, 0.306, 1.462, 1.858, 0.560; mx, mz, mw, mh = (x0 + x1) / 2, (m0 + m1) / 2, x1 - x0, m1 - m0
    wall('mf', (mw, D2, 0.01), (mx, 0.022 + D2 / 2, m0 - 0.005), P); wall('mt', (mw, D2, 0.01), (mx, 0.022 + D2 / 2, m1 + 0.005), P); wall('mb', (mw, 0.01, mh), (mx, 0.022 + D2, mz), P)
    for s, x in ((-1, x0 - 0.005), (1, x1 + 0.005)): wall(f'ms{s}', (0.01, D2, mh), (x, 0.022 + D2 / 2, mz), P)
    frame('mfl', mw - 0.03, mh - 0.04, 0.016, mw + 0.026, mh + 0.018, 0.004, 0.012, PLAST('mflange', '#2a2b2e', 0.55, 0.7), (mx, 0.016, mz), bevel=0.002); onto(torus('dish', 0.155, 0.004, P, (mx, 0.30, m0 - 0.002), seg=64))
    onto(slab('mica', rrect(0.13, 0.08, 0.008, 4), 0.003, mat('mica', make=lambda n: dict(col=n.mix('#b9a98a', '#8f7f62', n.noise(0.01, 4)), gloss=0.35)), (x0 + 0.001, 0.30, mz + 0.05), (0, 0, 90)))
    for i in range(9):
        for j in range(5): onto(cyl(f'h{i}{j}', 0.0032, 0.0032, 0.002, DK, (mx - 0.05 + i * 0.0125, 0.022 + D2 - 0.0062, m1 - 0.05 - j * 0.0125), (90, 0, 0), seg=12))


# ------------------------------------------------------------------ INSIDE THE BUILT-IN FRIDGE: x 0 its middle, y 0 the cupboards' front (further in is +y), z 0 the floor. Its shelves at 0.45, 0.85, 1.25 and 1.65
FR_SH = (0.45, 0.85, 1.25, 1.65)
@thing('ft-fridge-in', set='fittk', tex=448, tris=1500, origin=(0, 0, 0), cage=0.009, ao=0.32, view=(16, 6))
def fridge_in():
    P = PLAST('fwhite', '#f1f5f6', 0.55); TR = PLAST('ftrim', '#dfe7ea', 0.7, 1.2); SV = STEEL('fsil', '#c9ced2', 0, 0.72, 1.0); X, Y0, Y1, Z0, Z1 = 0.302, 0.024, 0.612, 0.083, 2.177; GY = PLAST('fgrey', '#a9b2b7', 0.4)
    # the moulded liner, all one piece with its corners rounded: drawn as a line round the back and up it
    R = 0.028; prof = [(-X, Y0)] + [(-X + R - R * math.cos(a), Y1 - R + R * math.sin(a)) for a in np.linspace(0, math.pi / 2, 7)] + [(X - R + R * math.sin(a), Y1 - R + R * math.cos(a)) for a in np.linspace(0, math.pi / 2, 7)] + [(X, Y0)]
    def sheet_(nm, L): V = [(x, y, z) for z in (Z0, Z1) for x, y in L]; n = len(L); return mesh(nm, V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)][::1], P, 50)
    lo = [prof[0]] + [prof[i] for i in (1, 3, 5, 7, 8, 10, 12, 14)] + [prof[-1]]; o = sheet_('liner', prof); q = sheet_('linerl', lo)
    for w in (o, q): w.data.flip_normals()
    LOW[o.name] = q
    box('floor', (X * 2, Y1 - Y0, 0.006), P, (0, (Y0 + Y1) / 2, Z0 - 0.003), r=0); box('roof', (X * 2, Y1 - Y0, 0.006), P, (0, (Y0 + Y1) / 2, Z1 + 0.003), r=0)
    # the cold air's channel up the back, its slots; the ledges the shelves sit on (and the ones between, for moving them)
    slab('duct', rrect(0.170, 1.62, 0.030, 6, 0, 0), 0.014, P, (0, Y1 - 0.007, 1.24), bevel=0.006); DK = mat('fdk', '#5d686e', 0.2)
    for z in (0.62, 1.02, 1.42, 1.86):
        for j in range(4): onto(box(f'sl{z}{j}', (0.088, 0.006, 0.0065), DK, (0, Y1 - 0.0145, z + j * 0.0125), r=0.003))
    for s in (-1, 1):
        for z in FR_SH: box(f'ld{s}{z}', (0.012, 0.50, 0.012), P, (s * (X - 0.005), 0.315, z - 0.011), r=0.004, lo=0)
        for z in (0.55, 0.65, 0.75, 0.95, 1.05, 1.15, 1.35, 1.45, 1.55, 1.75, 1.85): onto(box(f'le{s}{z}', (0.010, 0.50, 0.010), P, (s * X, 0.315, z - 0.011), r=0.004))
    # four glass shelves: a white bead along the front of each, a clip along the back
    for i, z in enumerate(FR_SH):
        g = box(f'gl{i}', (X * 2 - 0.012, 0.535, 0.0045), mat('fglass', glass=('#cfe6e2', 0.22)), (0, 0.322, z + 0.0016), r=0); box(f'bead{i}', (X * 2 - 0.008, 0.016, 0.017), TR, (0, 0.051, z - 0.0035), r=0.0035, lo=1); onto(box(f'bs{i}', (X * 2 - 0.05, 0.002, 0.0035), SV, (0, 0.0428, z - 0.003), r=0.0008)); box(f'clip{i}', (X * 2 - 0.03, 0.010, 0.014), TR, (0, 0.587, z), r=0)
    # the salad drawer: clear, you see the veg in it; a white rail across the top with a hollow for your fingers, its lid
    g = box('sfront', (X * 2 - 0.024, 0.0035, 0.205), mat('fclear', glass=('#dfeef2', 0.25)), (0, 0.064, 0.200), r=0); slab('srail', [(-0.285, 0), (0.285, 0), (0.285, 0.044), (0.075, 0.044), (0.062, 0.028), (-0.062, 0.028), (-0.075, 0.044), (-0.285, 0.044)], 0.017, TR, (0, 0.062, 0.300), bevel=0.003)
    box('sfoot', (X * 2 - 0.022, 0.012, 0.012), TR, (0, 0.063, 0.096), r=0.003, lo=0); g = box('slid', (X * 2 - 0.012, 0.50, 0.004), mat('fglass'), (0, 0.32, 0.353), r=0); box('slb', (X * 2 - 0.010, 0.014, 0.012), TR, (0, 0.066, 0.353), r=0.003, lo=0)
    # the lip the door's seal shuts on; the light in its housing on the ceiling, the dial by it
    frame('lip', X * 2 - 0.004, Z1 - Z0 - 0.004, 0.012, X * 2 + 0.020, Z1 - Z0 + 0.018, 0.004, 0.012, P, (0, 0.018, (Z0 + Z1) / 2), bevel=0.003)
    box('lbox', (0.20, 0.13, 0.026), TR, (0, 0.300, Z1 - 0.013), r=0.010, lo=1); [onto(box(f'lr{i}', (0.17, 0.004, 0.003), GY, (0, 0.250 + i * 0.0125, Z1 - 0.0265), r=0.001)) for i in range(9) if i not in (3, 4, 5)]
    lathe('dial', [(0.017, 0), (0.017, 0.008), (0.0145, 0.011), (0, 0.0112)], GY, 40, 12); place(bpy.data.objects['dial'], rot=(180, 0, 0)); place(bpy.data.objects['dial'], (0.17, 0.200, Z1))

# the inside of its door: x 0 its middle, y 0 the middle of the leaf's thickness (the inside is +y), z 0 its foot. The jars stand on its shelves at 0.53, 0.98 and 1.43
@thing('ft-fridge-door', set='fittk', tex=384, tris=1100, origin=(0, 0, 0), cage=0.009, ao=0.4, view=(155, 12))
def fridge_door():
    P = PLAST('dwhite', '#f1f5f6', 0.55); TR = PLAST('dtrim', '#e4ebee', 0.72, 1.2); GK = mat('gasket', make=lambda n: dict(col=n.mix('#b4babd', '#8b9296', n.noise(0.02, 3)), gloss=0.3)); CH = STEEL('dbar', '#cfd4d8', 0, 0.85, 1.0)
    W, Z0, Z1 = 0.616, 0.028, 2.132; zc, h = (Z0 + Z1) / 2, Z1 - Z0; slab('panel', rrect(W, h, 0.014, 5), 0.020, P, (0, 0.0225, zc), bevel=0.006)
    ring('gk', W + 0.004, h + 0.004, 0.012, 0.024, 0.0105, GK, cz=zc, lo=4, n=4); [onto(ring(f'gk{i}', W + 0.004 + i * 0.008, h + 0.004 + i * 0.008, 0.012, 0.0335 - abs(i) * 0.0025, 0.0013, mat('gline', '#5f666a', 0.2), cz=zc, n=4)) for i in (-1, 1)]
    # the moulding stands up either side, rounded, and holds the shelves; dimples between for moving them
    for s in (-1, 1):
        box(f'dam{s}', (0.030, 0.080, h - 0.16), P, (s * 0.268, 0.066, zc), r=0.012, lo=2)
        for i in range(12): onto(box(f'dm{s}{i}', (0.012, 0.030, 0.012), P, (s * 0.252, 0.080, 0.30 + i * 0.145), r=0.0045))
    # its bins: clear plastic, round at the corners and along the bottom, a thick rolled lip along the top; one long foot moulded along each, for the jars to stand on
    CW, CL, CB = mat('binwall', glass=('#dcebf0', 0.20)), mat('binlip', glass=('#eef6f8', 0.62)), mat('binfloor', glass=('#dfecf0', 0.42)); X, Yb, Yf, r = 0.2525, 0.034, 0.134, 0.022
    path = [((-X, Yb), (-1, 0))] + [((-X + r - r * math.cos(a), Yf - r + r * math.sin(a)), (-math.cos(a), math.sin(a))) for a in np.linspace(0, math.pi / 2, 5)]; path += [((-x, y), (-nx, ny)) for (x, y), (nx, ny) in path[::-1]]
    def swept(nm, prof, m): V = [(x + nx * o, y + ny * o, z + h) for (x, y), (nx, ny) in path for o, h in prof]; k = len(prof); q = mesh(nm, V, [(a * k + b, (a + 1) * k + b, (a + 1) * k + b + 1, a * k + b + 1) for a in range(len(path) - 1) for b in range(k - 1)], m, 60); same(q)
    for i, z in enumerate((0.530, 0.980, 1.430)):
        swept(f'bw{i}', [(-0.012, -0.0035), (-0.0035, -0.0010), (0, 0.0075), (0.0008, 0.078)], CW); swept(f'bl{i}', [(0.0008, 0.0775), (0.0046, 0.0800), (0.0052, 0.0850), (0.0020, 0.0885), (-0.0022, 0.0880)], CL)
        L = [(x - nx * 0.012, y - ny * 0.012, z - 0.0035) for (x, y), (nx, ny) in path]; same(mesh(f'bf{i}', L, [tuple(range(len(L)))], CB, 10)); box(f'rib{i}', (0.44, 0.005, 0.0035), TR, (0, 0.080, z - 0.0030), r=0.0012, lo=0)
        for s in (-1, 1): box(f'lug{i}{s}', (0.010, 0.052, 0.022), P, (s * 0.2560, 0.066, z - 0.013), r=0.004, lo=1)      # (the lugs on the moulding they sit on)
    box('top', (0.506, 0.070, 0.006), TR, (0, 0.066, 1.900), r=0.002, lo=0); g = slab('flap', rrect(0.500, 0.105, 0.012, 3), 0.004, TR, (0, 0.108, 1.950), bevel=0.0015); onto(slab('flapi', rrect(0.470, 0.080, 0.010, 4), 0.001, PLAST('flp', '#d5e2e8', 0.85), (0, 0.1105, 1.950)))


# ------------------------------------------------------------------ THE DRINKS FRIDGE in the garden room: x 0 its middle, y 0 its front (the box; its door hangs in front), z 0 the floor. Shelves at 0.09, 0.37 and 0.61
@thing('ft-drinks', set='fittk', tex=448, tris=1300, origin=(0, 0, 0), cage=0.006, ao=0.5, view=(20, 14))
def drinks():
    W, D, H = 0.660, 0.660, 0.860; BK = mat('blackcase', texel=0.75, make=lambda n: dict(col=n.mix('#17171a', '#222226', n.noise(0.003, 2)), gloss=n.math('SUBTRACT', 0.52, smears(n, 0.15, 0.05)), bump=n.bump(n.noise(0.0016, 2), 0.00008))); LN = PLAST('dliner', '#eef3f5', 0.6); DK = mat('ddk', '#050506', 0.1); SV = STEEL('dsil', '#c4c9cd', 0, 0.75, 1.1); GY = PLAST('dgrey', '#9aa4aa', 0.4)
    yb = D / 2; t = 0.033
    for s in (-1, 1): box(f'side{s}', (t, D, H), BK, (s * (W / 2 - t / 2), yb, H / 2), r=0.004, lo=1)
    box('topb', (W - 0.004, D, 0.040), BK, (0, yb, H - 0.020), r=0.004, lo=1); box('back', (W - 0.01, 0.028, H - 0.01), BK, (0, D - 0.014, H / 2), r=0); box('base', (W - 0.004, D, 0.078), BK, (0, yb, 0.040), r=0.004, lo=1)
    for i in range(3): onto(box(f'kick{i}', (0.50, 0.006, 0.0075), DK, (0, 0.0005, 0.026 + i * 0.0145), r=0.003))
    for i in range(24): onto(box(f'kr{i}', (0.0035, 0.005, 0.042), BK, (-0.24 + i * 0.48 / 23, 0.0008, 0.0405), r=0.001))
    # the white lining, its corners rounded, ledges down the sides, the fan's grille and the cold plate at the back
    X, Y0, Y1, Z0, Z1, R = W / 2 - t - 0.0020, 0.012, D - 0.032, 0.0830, H - 0.0430, 0.022
    prof = [(-X, Y0)] + [(-X + R - R * math.cos(a), Y1 - R + R * math.sin(a)) for a in np.linspace(0, math.pi / 2, 6)] + [(X - R + R * math.sin(a), Y1 - R + R * math.cos(a)) for a in np.linspace(0, math.pi / 2, 6)] + [(X, Y0)]; lo = [prof[0]] + [prof[i] for i in (1, 3, 6, 7, 9, 12)] + [prof[-1]]
    def wrap_(nm, L): V = [(x, y, z) for z in (Z0, Z1) for x, y in L]; n = len(L); o = mesh(nm, V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], LN, 50); return o
    o = wrap_('dl', prof); LOW[o.name] = wrap_('dll', lo); box('dfl', (X * 2, Y1 - Y0, 0.004), LN, (0, (Y0 + Y1) / 2, Z0), r=0); box('dcl', (X * 2, Y1 - Y0, 0.004), LN, (0, (Y0 + Y1) / 2, Z1), r=0)
    frame('dlip', X * 2 - 0.004, Z1 - Z0 - 0.004, 0.010, X * 2 + 0.016, Z1 - Z0 + 0.016, 0.004, 0.012, LN, (0, 0.009, (Z0 + Z1) / 2), bevel=0.0025)
    onto(slab('dplate', rrect(0.44, 0.30, 0.02, 5), 0.006, LN, (0, Y1 - 0.002, 0.485), bevel=0.0025)); slab('dfan', rrect(0.150, 0.150, 0.022, 4), 0.010, GY, (0, Y1 - 0.007, 0.715), bevel=0.003)
    for j in range(3):
        for i in range(8 + 6 * j): a = i / (8 + 6 * j) * TAU; rr = 0.020 + j * 0.018; onto(box(f'dg{j}{i}', (0.0105, 0.004, 0.0044), DK, (math.cos(a) * rr, Y1 - 0.0125, 0.715 + math.sin(a) * rr), (0, 90 - math.degrees(a), 0), r=0.0018))
    for z in (0.37, 0.61):
        for s in (-1, 1): box(f'dld{s}{z}', (0.012, 0.52, 0.010), LN, (s * (X - 0.004), 0.32, z - 0.010), r=0.0035, lo=0)
    for z in (0.20, 0.285, 0.45, 0.53, 0.69):
        for s in (-1, 1): onto(box(f'dle{s}{z}', (0.009, 0.52, 0.009), LN, (s * X, 0.32, z - 0.010), r=0.0035))
    for i, z in enumerate((0.09, 0.37, 0.61)):      # glass shelves in a chrome edge, a bar along the back that stops the cans
        box(f'dsh{i}', (X * 2 - 0.010, 0.545, 0.005), mat('fglass', glass=('#cfe6e2', 0.22)), (0, 0.325, z), r=0); box(f'dsf{i}', (X * 2 - 0.006, 0.010, 0.018), SV, (0, 0.050, z), r=0.0028, lo=1); box(f'dsb{i}', (X * 2 - 0.020, 0.006, 0.020), SV, (0, 0.600, z + 0.008), r=0.002, lo=0)
    # the light along the top, the dial, the hinges and the lock
    box('dlamp', (0.42, 0.034, 0.016), mat('dlens', '#fbfdff', 0.8), (0, 0.085, Z1 - 0.008), r=0.006, lo=1); lathe('ddial', [(0.018, 0), (0.018, 0.007), (0.0150, 0.010), (0, 0.0102)], GY, 40, 12); place(bpy.data.objects['ddial'], rot=(180, 0, 0)); place(bpy.data.objects['ddial'], (0.20, 0.17, Z1))
    for z in (0.034, H - 0.0045): box(f'dhin{z}', (0.050, 0.046, 0.0065), SV, (-0.300, -0.016, z), r=0.0015, lo=0)
    onto(cyl('dlock', 0.0085, 0.0085, 0.004, SV, (0.290, -0.0015, H - 0.020), (90, 0, 0), seg=28, bevel=0.0012)); onto(box('dkey', (0.0018, 0.003, 0.008), DK, (0.290, -0.0046, H - 0.020)))

# its door: x 0 its middle, y 0 the middle of the leaf, z 0 its foot (0.638 x 0.80, 0.033 thick)
@thing('ft-drinks-door', set='fittk', tex=320, tris=760, origin=(0, 0, 0), cage=0.006, ao=0.6, view=(24, 12))
def drinks_door():
    W, H, T = 0.638, 0.800, 0.033; zc = H / 2; ww, wh = 0.538, 0.690; BK = PLAST('dframe', '#1a1a1d', 0.55, 1.0); SV = STEEL('dbar', '#c4c9cd', 2, 0.75, 1.0); GK = PLAST('dgasket', '#6a7074', 0.25)
    frame('fr', ww, wh, 0.012, W, H, 0.006, T, BK, (0, 0, zc), bevel=0.003); ring('bead', ww + 0.001, wh + 0.001, 0.0125, -0.0085, 0.0032, mat('dseal', '#08080a', 0.3), cz=zc, lo=4, n=4); ring('bead2', ww + 0.001, wh + 0.001, 0.0125, 0.0100, 0.0032, mat('dseal'), cz=zc, lo=4, n=4)
    slab('dpane', rrect(ww + 0.004, wh + 0.004, 0.012, 3), 0.0004, mat('dglass', glass=('#dcebee', 0.10)), (0, -0.0060, zc)); same(bpy.data.objects['dpane'])
    ring('dgk', W - 0.040, H - 0.040, 0.014, T / 2 + 0.004, 0.0080, GK, cz=zc, lo=4, n=4); onto(ring('dgk2', W - 0.040, H - 0.040, 0.014, T / 2 + 0.0118, 0.0014, mat('gline', '#33383b', 0.2), cz=zc, n=4))
    hx = W / 2 - 0.044; box('hbar', (0.020, 0.012, 0.310), SV, (hx, -0.0460, zc), r=0.0050, lo=1)
    for s in (-1, 1): box(f'hf{s}', (0.014, 0.026, 0.018), SV, (hx, -0.0290, zc + s * 0.128), r=0.003, lo=0); onto(cyl(f'hs{s}', 0.0036, 0.0028, 0.0014, SV, (hx, T / 2, zc + s * 0.128), (-90, 0, 0), seg=20, bevel=0.0005))


# ------------------------------------------------------------------ THE ONES MADE AGAIN: as they were, with a bigger picture each (and more round their curves), so they stand being looked at from close to
def again(id, tex, tris=None, **o): THINGS[id] = {**WAS[id], 'set': 'fittk', 'tex': tex, **({'tris': tris} if tris else {}), **o}
for id, tex, tris in (('tk-sink', 448, 2600), ('washing-machine', 640, 3000), ('tumble-dryer', 640, 3000), ('washer-door', 320, 1300), ('dryer-door', 320, 1300), ('tk-breadbin', 640, 1300), ('fire-tewkes', 640, 3300),
    ('tl-lever', 192, 420), ('tl-switch', 128, 40), ('tl-socket', 192, 40), ('tl-thermostat', 128, 60), ('tl-settop', 192, 60), ('tl-pendant', 192, 620), ('tl-ceil-light', 96, 200), ('tk-strip', 192, 180), ('tk-spot', 96, 160)): again(id, tex, tris)
def valve(s):
    """a radiator's pipe and valve: x 0 the end of the radiator, y 0 the wall, z 0 the floor (its panel 0.15 up). s -1: the left one, with its cap; 1: the right one, the dial"""
    from more_tl import plain, chrome, pot, label, rod
    z0 = 0.15; wh, wd, cr = plain('enamel', '#f4f4f2', 0.55, wear=0.02), plain('enamel2', '#dcdcd8', 0.5, wear=0.02), chrome(texel=1.0); x = s * 0.036
    rod('pipe', 0.0075, 0.0075, z0 - 0.02, wh, (x, -0.062, 0), seg=28, lo=8, bevel=0); pot('collar', [(0.0078, 0.0085), (0.012, 0.0080), (0.017, 0.0050), (0.019, 0.0015), (0.019, 0)], wh, (x, -0.062, 0), lo=12, plo=[0, 2, 3, 4])
    rod('nut', 0.0140, 0.0140, 0.014, cr, (x, -0.062, z0 - 0.030), seg=6, lo=6, bevel=0.0012); rod('body', 0.0118, 0.0118, 0.040, cr, (x, -0.062, z0 - 0.018), seg=32, lo=10, bevel=0.002); rod('tail', 0.0095, 0.0095, 0.036, cr, (x, -0.062, z0 + 0.010), (0, -90 * s, 0), seg=28, lo=8, bevel=0.001); rod('tnut', 0.0140, 0.0140, 0.012, cr, (x - s * 0.013, -0.062, z0 + 0.010), (0, -90 * s, 0), seg=6, lo=6, bevel=0.001)
    if s < 0: rod('lock', 0.0135, 0.0115, 0.034, wh, (x, -0.062, z0 + 0.022), seg=36, lo=12, bevel=0.003); [onto(place(box('rb%d' % i, (0.002, 0.003, 0.026), wd, r=0.0005), (x + math.sin(i * TAU / 12) * 0.0125, -0.062 - math.cos(i * TAU / 12) * 0.0125, z0 + 0.038), (0, 0, i * 30))) for i in range(12)]; return
    num = label('trv', 400, 80, '<rect width="400" height="80" fill="#f2f2ee"/>' + ''.join('<text x="%d" y="62" font-family="Liberation Sans" font-weight="bold" font-size="58" text-anchor="middle" fill="#333">%s</text>' % (150 + i * 33, c) for i, c in enumerate('*1234')), 0.45, 1.6); red = plain('red', '#d02a20', 0.4)
    pot('trv', [(0, 0), (0.015, 0), (0.017, 0.004), (0.017, 0.018), (0.0215, 0.022), (0.0225, 0.028), (0.0225, 0.060), (0.0205, 0.068), (0.014, 0.0715), (0, 0.072)], wh, (x, -0.062, z0 + 0.022), lo=16, plo=[1, 3, 4, 5, 6, 7, 8, 9]); onto(lathe('trvn', [(0.0172, 0.005), (0.0174, 0.006), (0.0174, 0.0165), (0.0172, 0.0175)], num, 60, None)); place(bpy.data.objects['trvn'], (x, -0.062, z0 + 0.022)); onto(box('trm', (0.003, 0.002, 0.007), red, (x, -0.0800, z0 + 0.047)))
    [onto(place(box('tr%d' % i, (0.0028, 0.0026, 0.032), wd, r=0.0008), (x + math.sin(i * TAU / 18 + 0.17) * 0.0225, -0.062 - math.cos(i * TAU / 18 + 0.17) * 0.0225, z0 + 0.066), (0, 0, math.degrees(i * TAU / 18 + 0.17)))) for i in range(18)]
@thing('ft-valve-l', set='fittk', tex=128, tris=300, origin=(0, 0, 0), cage=0.004, ao=0.6, view=(-24, 14))
def valve_l(): valve(-1)
@thing('ft-valve-r', set='fittk', tex=160, tris=420, origin=(0, 0, 0), cage=0.004, ao=0.6, view=(24, 14))
def valve_r(): valve(1)


for t in THINGS.values(): t.setdefault('ss', 2)
THINGS['ft-oven-face']['ss'] = 3


if __name__ == '__main__': make()
