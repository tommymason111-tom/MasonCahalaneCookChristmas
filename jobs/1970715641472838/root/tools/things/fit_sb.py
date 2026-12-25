# NAN'S NEW HOUSE, ITS FITTINGS CLOSE UP (Sandy Bay): the double oven, the gas hob and its hood, the big black fridge, and the ones made again bigger. Each the same size,
# colour and place as it's always been in the game, shaped after the photo of her kitchen, made to be looked at with your nose against it.
import fit_tk, more_sb, more_sc, bathkit
from fit_tk import *
import base as B
WAS = {**fit_tk.WAS, **{k: v for k, v in THINGS.items() if v.get('set') == 'sandybay' or k == 'kettle-new'}}
for q in list(THINGS): THINGS.pop(q)      # (only this file's own)
SS = lambda nm='steelx', ax=0, g=0.66, t=0.9: STEEL(nm, '#c6cacd', ax, g, t)

# ------------------------------------------------------------------ THE DOUBLE OVEN, what's fixed: the steel round it, the strip of knobs along the top, both ovens' insides. x 0 the tower's middle, y 0 the cupboards' front (further in is +y), z 0 the floor
def _strip():      # printed on the steel: 590 x 96 mm at 4 dots a mm (the clock's black window is let into the middle)
    W, H = 2360, 384; o = ''; ink = '#33373b'
    def ticks(cx, L):
        r = ''
        for i, t in enumerate(L):
            a = math.radians(-140 + 280 * i / (len(L) - 1)); x, y = cx + math.sin(a) * 112, 204 - math.cos(a) * 112; r += f'<text x="{x:.0f}" y="{y + 10:.0f}" font-size="30" font-weight="bold" text-anchor="middle">{t}</text>' if t else f'<circle cx="{x:.0f}" cy="{y:.0f}" r="4.5"/>'
        return r
    def sym(cx, k):      # a small oven: which one the knob's for, and what it does
        b = f'<g transform="translate({cx} 40)" fill="none" stroke="{ink}" stroke-width="4"><rect x="-20" y="-22" width="40" height="44" rx="4"/>'
        b += {'top': '<path d="M-20 -2h40"/><rect x="-14" y="-17" width="28" height="10" fill="#33373b" stroke="none"/>', 'low': '<path d="M-20 -6h40"/><rect x="-14" y="0" width="28" height="16" fill="#33373b" stroke="none"/>', 'fan': '<path d="M0 0q8 -14 12 -2M0 0q10 12 -2 14M0 0q-14 6 -12 -6"/>', 'heat': '<path d="M-12 12q6 -8 0 -16M0 12q6 -8 0 -16M12 12q6 -8 0 -16"/>'}[k] + '</g>'; return b
    for x, L, k in ((-0.232, ['0', '', '', '', '', ''], 'top'), (-0.150, ['0', '100', '', '150', '', '200', '', 'max'], 'heat'), (0.150, ['0', '100', '', '150', '', '200', '', '250'], 'low'), (0.232, ['0', '', '', '', '', '', ''], 'fan')):
        cx = W / 2 + x * 4000; o += ticks(cx, L) + sym(cx + (104 if x < 0 else -104) * (1 if abs(x) < 0.2 else 0), k)
    return svg('sf_strip', W, H, f'<rect width="{W}" height="{H}" fill="#c6cacd"/><g fill="{ink}" font-family="Liberation Sans">{o}</g>')
def _clock():
    W, H = 440, 168; d = ''.join(f'<text x="{x}" y="112" font-size="96" text-anchor="middle">{c}</text>' for x, c in ((96, '1'), (160, '2'), (214, ':'), (270, '3'), (334, '0')))
    return svg('sf_clock', W, H, f'<rect width="{W}" height="{H}" fill="#050506"/><g fill="#ff9a2e" font-family="Liberation Mono" font-weight="bold">{d}</g><g fill="#8d9197" font-family="Liberation Sans" font-size="20" text-anchor="middle"><text x="72" y="152">−</text><text x="146" y="152">MODE</text><text x="294" y="152">AUTO</text><text x="368" y="152">+</text></g>')
OVENS = ((0.660, 1.160), (1.190, 1.520)); OW, IW = 0.550, 0.420      # (each door's foot and top; how wide they are; how wide the way in is)
@thing('sf-oven', set='fitsb', tex=704, tris=2600, origin=(0, 0, 0), cage=0.006, ao=0.45, view=(22, 10))
def oven():
    ST = SS(ax=0); SV = SS('steelv', 2)
    def lit(n):      # (its enamel, flecked, with the lamp's light on it: they're both on, with the roast potatoes in)
        d = n.voronoi(0.0052); r, g, b = n.xyz(n.voronoi(0.0052, out='Color')); fl = n.mul(n.map(d, 0.16, 0.10), n.map(r, 0.62, 0.64)); x, y, z = n.xyz(); lo = n.map(z, 0.71, 1.09); hi = n.map(z, 1.22, 1.46); up = n.math('MAXIMUM', n.mul(lo, n.map(z, 1.18, 1.17)), hi); k = n.mul(n.mul(up, up), n.map(y, -0.04, 0.40))
        return dict(col=n.mix(n.mix(n.mix('#1a100b', '#c9722a', k), '#ffb45a', n.mul(n.mul(k, k), 0.55)), '#d8a878', n.mul(fl, 0.45)), gloss=0.55, bump=n.bump(n.noise(0.006, 3), 0.00012))
    E_ = mat('litenamel', make=lit, texel=0.7); BK = PLAST('obk', '#0c0c0e', 0.5, 0.6); CHR = SS('rack2', 1, 0.75, 0.5); KN = mat('oknob', metal=True, texel=1.4, make=lambda n: dict(col=n.mix('#cfcac0', '#a8a39a', n.mul(n.noise(0.004, 3), 0.4)), gloss=0.62))
    PR = mat('ostrip', metal=True, texel=1.4, make=lambda n: (lambda c: dict(col=c, gloss=n.math('SUBTRACT', 0.64, n.mul(n.map(n.noise(0.02, 3), 0.4, 0.7), 0.08)), bump=n.bump(n.noise(0.0009, 3, 0.7, at=n.vec(n.mul(n.xyz()[0], 0.02), n.xyz()[1], n.xyz()[2])), 0.00006)))(n.img(_strip())[0]))
    # the steel: the strip along the top, a band each side, one between the doors and one under them
    slab('strip', rrect(0.590, 0.096, 0.002, 1), 0.022, PR, (0, -0.002, 1.570), bevel=0.0012)
    for s in (-1, 1): slab(f'side{s}', rrect(0.0225, 0.898, 0.0015, 1), 0.020, SV, (s * 0.28375, -0.002, 1.071), bevel=0.001)
    slab('mid', rrect(0.544, 0.0265, 0.001, 1), 0.016, PLAST('omid', '#151618', 0.5), (0, 0.001, 1.175), bevel=0.0008); slab('foot', rrect(0.544, 0.036, 0.001, 1), 0.016, mat('omid'), (0, 0.001, 0.640), bevel=0.0008)
    for i in range(22): onto(box(f'ov{i}', (0.0175, 0.006, 0.0052), mat('odk', '#020203', 0.1), (-0.246 + i * 0.0234, -0.0062, 0.640), r=0.0025))
    # four knobs: a dished foot, a waist, a fat round end with a grip across it and a line on it; the clock; a red light at each end
    for i, (x, a) in enumerate(((-0.232, 0), (-0.150, 62), (0.150, 74), (0.232, 48))):
        o = lathe(f'k{i}', [(0.0190, 0), (0.0190, 0.0018), (0.0172, 0.0032), (0.0158, 0.0050), (0.0156, 0.0150), (0.0168, 0.0185), (0.0166, 0.0232), (0.0140, 0.0252), (0, 0.0250)], KN, 72, 18); place(o, (0, 0, 0), (90, 0, 0)); place(o, (x, -0.0132, 1.565)); g = math.radians(a - 140)
        onto(box(f'km{i}', (0.0016, 0.0008, 0.0098), mat('kline', '#1b1c1e', 0.4), (x + math.sin(g) * 0.0085, -0.0383, 1.565 + math.cos(g) * 0.0085), (0, math.degrees(g), 0)))
        for j in range(30): b = j / 30 * TAU; onto(cyl(f'kr{i}{j}', 0.0006, 0.0006, 0.0090, KN, (x + math.cos(b) * 0.0158, -0.0184, 1.565 + math.sin(b) * 0.0158), (90, 0, 0), seg=8))
    slab('clock', rrect(0.112, 0.044, 0.004, 3), 0.003, mat('oclock', make=lambda n: dict(col=n.img(_clock())[0], gloss=0.94), texel=1.6), (0, -0.0140, 1.566), bevel=0.0008); onto(frame('clockr', 0.112, 0.044, 0.004, 0.117, 0.049, 0.006, 0.0016, KN, (0, -0.0134, 1.566), bevel=0.0005))
    for s in (-1, 1): onto(place(lathe(f'led{s}', [(0.0042, 0), (0.0042, 0.0012), (0.0030, 0.0024), (0, 0.0028)], mat('oled', '#ff3a1c', 0.9), 28, 8), (s * 0.2745, -0.0130, 1.590), (90, 0, 0)))
    # each oven: flecked enamel, ribs along its sides, the wire ledges and the racks on them, its lamp; the flange its door shuts against, and slots for the door's arms
    D = 0.420; X = IW / 2 + 0.020
    for q, (za, zb) in enumerate(OVENS):
        z0, z1 = za + 0.050, zb - 0.050; zc, h = (z0 + z1) / 2, z1 - z0; DK = mat('odk')
        for nm, s, at in (('f', (X * 2, D, 0.008), (0, D / 2 + 0.010, z0 - 0.004)), ('t', (X * 2, D, 0.008), (0, D / 2 + 0.010, z1 + 0.004)), ('b', (X * 2, 0.008, h), (0, D + 0.010, zc)), ('l', (0.008, D, h), (-X - 0.004, D / 2 + 0.010, zc)), ('r', (0.008, D, h), (X + 0.004, D / 2 + 0.010, zc))): box(f'w{q}{nm}', s, E_, at, r=0)
        frame(f'fl{q}', X * 2 - 0.004, h - 0.004, 0.012, OW - 0.006, zb - za - 0.004, 0.003, 0.010, PLAST('oflange', '#141519', 0.6, 0.8), (0, 0.007, (za + zb) / 2), cz=zc - (za + zb) / 2, bevel=0.0012)
        ring(f'rope{q}', X * 2 + 0.008, h + 0.006, 0.016, 0.0012, 0.0036, mat('orope', make=lambda n: dict(col=n.mix('#47484b', '#1b1c1e', n.noise(0.003, 2)), gloss=0.1, bump=n.bump(n.noise(0.0014, 2), 0.0006))), cz=zc, lo=4, n=4)
        for s in (-1, 1):
            for y in (0.045, D - 0.02): cyl(f'up{q}{s}{y}', 0.0026, 0.0026, h - 0.03, CHR, (s * (X - 0.008), y, z0 + 0.012), seg=14, lo=3)
            for j in range(int(h / 0.055)): cyl(f'rl{q}{s}{j}', 0.0022, 0.0022, D - 0.065, CHR, (s * (X - 0.010), 0.045, z0 + 0.034 + j * 0.055), (-90, 0, 0), seg=14, lo=3); onto(box(f'rb{q}{s}{j}', (0.007, D - 0.08, 0.012), E_, (s * X, D / 2 + 0.02, z0 + 0.052 + j * 0.055), r=0.003))
            onto(box(f'as{q}{s}', (0.0060, 0.004, 0.046), DK, (s * 0.2620, 0.0018, za + 0.046), r=0.0025))
        for k_, z in enumerate((zc - (h * 0.2 + 0.006),) if q else (zc - (h * 0.2 + 0.006), z1 - 0.105)):      # (the racks: a wire frame, bars front to back. The tin of roasties sits on the lower one)
            for y in (0.040, D - 0.03): cyl(f'rk{q}{k_}{y}', 0.0030, 0.0030, X * 2 - 0.022, CHR, (-X + 0.011, y, z), (0, 90, 0), seg=16, lo=4)
            for j in range(13): cyl(f'rj{q}{k_}{j}', 0.0017, 0.0017, D - 0.07, CHR, (-X + 0.022 + j * (X * 2 - 0.044) / 12, 0.040, z + 0.001), (-90, 0, 0), seg=10, lo=3)
        o = lathe(f'lamp{q}', [(0.030, 0), (0.0305, 0.005), (0.028, 0.008), (0.024, 0.008), (0.022, 0.004), (0, 0.003)], mat('olamp', '#ffd9a0', 0.8), 40, 12, mats=None); place(o, (0, 0, 0), (90, 0, 0)); place(o, (0.10, D + 0.005, z1 - 0.045))
        if not q:
            slab('fan', rrect(0.240, 0.240, 0.04, 6), 0.006, E_, (0, D + 0.003, zc), bevel=0.002)
            for j in range(3):
                for i in range(8 + j * 6): a = i / (8 + j * 6) * TAU; R_ = 0.036 + j * 0.026; onto(box(f'fs{j}{i}', (0.0125, 0.004, 0.0052), DK, (math.cos(a) * R_, D - 0.0002, zc + math.sin(a) * R_), (0, 90 - math.degrees(a), 0), r=0.002))

# its two doors: x 0 the middle, y 0 the plane it hangs in (8 mm in front of the cupboards), z 0 its foot. Black glass, a clear window in it, the flat steel bar; steel arms low on each side
def odoor(h, name):
    W = OW - 0.004; zc = h / 2; ww, wh = IW - 0.012, h - 0.150; wz = zc - 0.006; G = BLACKG('oglass'); IN = PLAST('oinside', '#17181a', 0.5); ST = SS(ax=0)
    frame('glass', ww, wh, 0.008, W, h - 0.003, 0.0025, 0.0065, G, (0, -0.0060, zc), cz=wz - zc, bevel=0.0009)
    if name: onto(text('name', 'NANSWORTH', 0.0125, 0.0004, mat('oname', '#d6d9dc', 0.7), (0, -0.0094, 0.030)))
    frame('body', ww - 0.010, wh - 0.010, 0.008, W - 0.010, h - 0.014, 0.004, 0.0060, IN, (0, -0.0002, zc), cz=wz - zc, bevel=0.0008); LN = PLAST('oliner', '#24262a', 0.62)
    slab('pane', rrect(ww + 0.001, wh + 0.001, 0.008, 3), 0.0004, mat('ovglass', glass=('#120c08', 0.44)), (0, -0.0066, wz)); same(bpy.data.objects['pane'])
    hz = h - 0.045; B_ = slab('bar', rrect(0.460, 0.026, 0.0060, 4), 0.0110, ST, (0, -0.0480, hz), bevel=0.0035, seg=4)
    for s in (-1, 1): box(f'post{s}', (0.020, 0.036, 0.018), ST, (s * 0.200, -0.0270, hz), r=0.003, lo=1)
    for s in (-1, 1): slab(f'arm{s}', [(0.004, 0.092), (0.008, 0.101), (0.018, 0.099), (0.036, 0.046), (0.054, -0.024), (0.054, -0.034), (0.044, -0.036), (0.038, -0.028), (0.022, 0.038), (0.004, 0.072)], 0.0030, ST, (s * 0.2620, 0, 0), (0, 0, 90), bevel=0.0006, lo=0); onto(cyl(f'pin{s}', 0.0045, 0.0045, 0.0046, ST, (s * 0.2620 - 0.0023, 0.0130, 0.088), (0, 90, 0), seg=24, bevel=0.0008))
@thing('sf-oven-low', set='fitsb', tex=352, tris=760, origin=(0, 0, 0), cage=0.004, ao=0.7, view=(24, 14))
def oven_low(): odoor(0.500, True)
@thing('sf-oven-top', set='fitsb', tex=288, tris=720, origin=(0, 0, 0), cage=0.004, ao=0.7, view=(24, 14))
def oven_top(): odoor(0.330, False)


# ------------------------------------------------------------------ THE GAS HOB (0.75 across, 0.545 deep, set on the worktop): x 0 and y 0 its middle (y 0 is 0.31 out from the wall, its front -y), z 0 the worktop
@thing('sf-hob', set='fitsb', tex=704, tris=3400, origin=(0, 0, 0), cage=0.004, ao=0.45, view=(20, 34))
def hob():
    ST = SS('hsteel', 0, 0.60, 0.9); IR = mat('iron', texel=0.8, make=lambda n: dict(col=n.mix('#101012', '#1e1e21', n.noise(0.004, 3)), gloss=0.24, bump=n.bump(n.noise(0.0009, 3, 0.7), 0.00016))); AL = STEEL('alu', '#b4b7ba', 0, 0.42, 1.2); BC = mat('bcap', texel=1.0, make=lambda n: dict(col=n.mix('#0b0b0d', '#17171a', n.noise(0.01, 3)), gloss=0.5)); KN = mat('hknob', make=lambda n: dict(col='#151517', gloss=0.5)); CR = mat('hchrome', '#d6d9db', 0.95, True)
    slab('pan', rrect(0.752, 0.546, 0.014, 5), 0.0075, ST, (0, 0, 0.0042), (90, 0, 0), bevel=0.0026, lo=1)
    P = ((-0.24, 0.128, 0.040), (-0.24, -0.112, 0.050), (0, 0.010, 0.066), (0.24, 0.128, 0.050), (0.24, -0.112, 0.040))
    for i, (x, y, r) in enumerate(P):      # each burner: a dished well in the steel, the aluminium ring with its slots, the black cap; its spark
        o = lathe(f'well{i}', [(r + 0.046, 0.0002), (r + 0.043, 0.0011), (r + 0.036, 0.0008), (r + 0.030, 0.0003)], ST, 72, 16); place(o, (x, y, 0.0080))
        o = lathe(f'base{i}', [(r + 0.016, 0), (r + 0.0155, 0.0036), (r + 0.006, 0.0052), (r + 0.004, 0.0066), (r + 0.002, 0.0145), (r - 0.004, 0.0158)], AL, 96, 18); place(o, (x, y, 0.0080))
        for j in range(int(r * 640)): a = j / int(r * 640) * TAU; onto(box(f'sl{i}{j}', (0.0060, 0.0013, 0.0058), mat('hslot', '#16130f', 0.1), (x + math.cos(a) * (r + 0.0035), y + math.sin(a) * (r + 0.0035), 0.0192), (0, 0, math.degrees(a))))
        o = lathe(f'cap{i}', [(r - 0.001, 0), (r, 0.0012), (r - 0.0005, 0.0042), (r - 0.0045, 0.0064), (r * 0.5, 0.0074), (0, 0.0076)], BC, 80, 18); place(o, (x, y, 0.0236))
        if i == 2: o = lathe('wok', [(0.028, 0), (0.029, 0.003), (0.024, 0.0045), (0, 0.0048)], AL, 60, 12); place(o, (x, y, 0.0306))
        a = math.radians(205 if x > 0 else -25); cyl(f'spk{i}', 0.0030, 0.0024, 0.0165, mat('ceram', '#e9e6de', 0.5), (x + math.cos(a) * (r + 0.0125), y + math.sin(a) * (r + 0.0125), 0.0080), seg=20, lo=5)
    # the pan supports: three black cast-iron grids, a bar round each and fingers in towards the flame, standing on little feet
    z = 0.0350
    def bar(nm, x0, y0, x1, y1, w=0.0095, h=0.0135, zt=z, lo=0): L = math.hypot(x1 - x0, y1 - y0); return box(nm, (L, w, h), IR, ((x0 + x1) / 2, (y0 + y1) / 2, zt), (0, 0, math.degrees(math.atan2(y1 - y0, x1 - x0))), r=0.0030, lo=lo)
    for g, (x0, x1) in enumerate(((-0.366, -0.124), (-0.118, 0.118), (0.124, 0.366))):
        ya, yb = -0.206, 0.232; xm = (x0 + x1) / 2
        for y in (ya, yb): bar(f'gx{g}{y}', x0, y, x1, y)
        for x in (x0 + 0.005, x1 - 0.005): bar(f'gy{g}{x:.3f}', x, ya, x, yb)
        for sx in (-1, 1):
            for y in (ya, yb): box(f'gf{g}{sx}{y}', (0.012, 0.012, 0.022), IR, (xm + sx * ((x1 - x0) / 2 - 0.006), y, 0.0190), r=0.002, lo=0)
        for i, (x, y, r) in enumerate(P):
            if not x0 < x < x1: continue
            if g != 1: bar(f'gm{g}', x0, 0.008, x1, 0.008) if y > 0 else None
            for j in range(4):
                a = j * math.pi / 2; q0 = r * 0.62; q1 = (xm - x0 - 0.004) if j % 2 == 0 else (abs((yb if j == 1 else 0.008) - y) if y > 0 and g != 1 else abs((0.008 if j == 1 else ya) - y) if g != 1 else abs((yb if j == 1 else ya) - y)); bar(f'gp{g}{i}{j}', x + math.cos(a) * q0, y + math.sin(a) * q0, x + math.cos(a) * q1, y + math.sin(a) * q1, 0.0080, 0.0125, z + 0.0010)
    # five knobs along the front, each on a chrome ring, a grip across it and a mark on the steel
    for i in range(5):
        x = -0.30 + i * 0.15; y = -0.2475; place(lathe(f'kr{i}', [(0.0200, 0), (0.0200, 0.0016), (0.0178, 0.0030)], CR, 56, 12), (x, y, 0.0078)); place(lathe(f'kb{i}', [(0.0172, 0), (0.0170, 0.0080), (0.0152, 0.0112), (0, 0.0116)], KN, 60, 14), (x, y, 0.0092)); box(f'kg{i}', (0.0085, 0.0330, 0.0130), KN, (x, y, 0.0250), r=0.0030, lo=1); onto(box(f'kl{i}', (0.0014, 0.0110, 0.0006), mat('hmark', '#eef0f1', 0.6), (x, y + 0.0095, 0.0316)))
        onto(cyl(f'kd{i}', 0.0017, 0.0017, 0.0003, mat('hprint', '#2a2c2e', 0.4), (x - 0.026, y + 0.012, 0.0079), seg=16)); onto(torus(f'kf{i}', 0.0046, 0.0004, mat('hprint'), (x + 0.027, y + 0.010, 0.0080), seg=24, side=6))


# ------------------------------------------------------------------ THE HOOD over it: x 0 its middle, y 0 the wall (its front -y), z 0 the floor. A steel body, five buttons, two grease filters, a glass wing either side; the chimney up to the slope of the ceiling
@thing('sf-hood', set='fitsb', tex=640, tris=1200, origin=(0, 0, 0), cage=0.005, ao=0.5, view=(24, 4))
def hood():
    ST = SS('hdsteel', 0, 0.60, 0.7); SV = SS('hdv', 2, 0.60, 0.6); DK = mat('hdk', '#0a0a0b', 0.2)
    # the body: a shallow box with its front bowed out
    n = 14; bow = lambda x: -0.330 - 0.050 * math.cos(x / 0.27 * math.pi / 2); fr = [(x, bow(x)) for x in np.linspace(-0.27, 0.27, n + 1)]; out = [(-0.27, -0.004)] + fr + [(0.27, -0.004)]
    slab('body', [(x, y) for x, y in out], 0.052, ST, (0, 0, 1.6560), (-90, 0, 0), bevel=0.0022, lo=1) if False else None
    V = [(x, y, z) for z in (1.628, 1.684) for x, y in out]; N = len(out); mesh('body', V, [tuple(range(N))[::-1], tuple(range(N, 2 * N))] + [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], ST, 30); same(bpy.data.objects['body'])
    for i in range(5): x = -0.052 + i * 0.026; o = cyl(f'bt{i}', 0.0078, 0.0074, 0.0040, SS('hbtn', 0, 0.8, 1.4), (x, bow(x) + 0.0012, 1.6560), (90, 0, 0), seg=36, lo=10, bevel=0.0012); onto(torus(f'bo{i}', 0.0088, 0.0007, DK, (x, bow(x) - 0.0004, 1.6560), (90, 0, 0), 36, 8))
    onto(cyl('bled', 0.0016, 0.0016, 0.0012, mat('hled', '#48b8ff', 0.8), (0.074, bow(0.074) - 0.0002, 1.6560), (90, 0, 0), seg=16))
    # under it: two mesh filters in steel frames with a catch each, two round lights
    FM = mat('fmesh', metal=True, texel=0.9, make=lambda n: (lambda x, y, z: dict(col=n.mix('#5b5e61', '#b9bdc0', n.mul(n.wave(0.0075, 'X'), n.wave(0.0075, 'Y'))), gloss=0.5, bump=n.bump(n.mul(n.wave(0.0075, 'X'), n.wave(0.0075, 'Y')), 0.0006)))(*n.xyz()))
    for s in (-1, 1): slab(f'filt{s}', rrect(0.206, 0.232, 0.006, 2), 0.003, FM, (s * 0.1075, -0.168, 1.6270), (90, 0, 0), bevel=0.0008); onto(frame(f'ff{s}', 0.190, 0.216, 0.005, 0.206, 0.232, 0.006, 0.0022, ST, (s * 0.1075, -0.168, 1.6250), bevel=0.0006, rot=(90, 0, 0))); onto(box(f'fc{s}', (0.050, 0.014, 0.003), DK, (s * 0.1075, -0.262, 1.6245), r=0.0012))
    for s in (-1, 1): place(lathe(f'lt{s}', [(0, 0.0012), (0.0235, 0.0014), (0.0245, 0.0034), (0.0300, 0.0040), (0.0310, 0)], None or mat('hlens', '#fff6e2', 0.7), 48, 14), (0, 0, 0), (180, 0, 0)); place(bpy.data.objects[f'lt{s}'], (s * 0.2350, -0.200, 1.6282)); onto(torus(f'lr{s}', 0.0272, 0.0022, SS('hbtn'), (s * 0.2350, -0.200, 1.6240), seg=48, side=10))
    # the chimney, in two lengths, a fold down each front corner, its top cut to the slope
    w, d = 0.135, 0.240; top = lambda x: 2.9785 + 0.3027 * x
    def box4(nm, w, d, z0, zt, m): V = [(-w, -0.001, z0), (-w, -d, z0), (w, -d, z0), (w, -0.001, z0)] + [(x, y, zt(x)) for x, y in ((-w, -0.001), (-w, -d), (w, -d), (w, -0.001))]; same(mesh(nm, V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6)], m, 20))
    box4('ch1', w, d, 1.684, lambda x: 2.330, SV); box4('ch2', w - 0.004, d - 0.004, 2.328, top, SV); box('chr', (w * 2 + 0.018, d + 0.008, 0.008), ST, (0, -(d + 0.008) / 2, 1.688), r=0.002, lo=0)
    for s in (-1, 1): onto(box(f'fold{s}', (0.0016, 0.0016, 1.26), SV, (s * (w - 0.008), -d - 0.0002, 2.32), r=0.0006)); [onto(cyl(f'cs{s}{z}', 0.0036, 0.0030, 0.0016, ST, (s * (w - 0.0002), -0.030, z), (0, 90 * s, 0), seg=20, bevel=0.0005)) for z in (1.720, 2.300)]
    # the glass: one sheet right across, bowed out along its front, dipping toward its ends, 6 mm thick
    GL, ED = mat('hglass', glass=('#cfe4e0', 0.24)), mat('hedge', glass=('#9fd0c4', 0.66)); m_, k = 16, 5; edge = lambda x: -0.355 - 0.145 * math.sqrt(max(0, 1 - (x / 0.56) ** 2)); zz = lambda x: 1.6980 - 0.052 * (x / 0.45) ** 2; X = np.linspace(-0.45, 0.45, m_ + 1)
    V = [(x, -0.004 + (edge(x) + 0.004) * v / k, zz(x)) for x in X for v in range(k + 1)]; same(mesh('gl', V, [(i * (k + 1) + j, (i + 1) * (k + 1) + j, (i + 1) * (k + 1) + j + 1, i * (k + 1) + j + 1) for i in range(m_) for j in range(k)], GL, 60))
    rim = [(-0.45, -0.004)] + [(x, edge(x)) for x in X] + [(0.45, -0.004)]; V = [(x, y, zz(x) + dz) for x, y in rim for dz in (0.0002, -0.0060)]; same(mesh('gle', V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(rim) - 1)], ED, 60))


# ------------------------------------------------------------------ THE BIG BLACK FRIDGE FREEZER (0.9 across, 0.72 deep, 1.79 high): x 0 its middle (the freezer's on the right as you face it, as it's always been in the game), y 0 the front of its case (further in is +y), z 0 the floor. The shelves at 0.45, 0.85 and 1.25 (the freezer's 5 cm higher)
def MBLACK(nm='mblack'): return mat(nm, texel=0.7, make=lambda n: dict(col=n.mix('#1a1b1d', '#212325', n.noise(0.003, 2)), gloss=n.math('SUBTRACT', 0.50, smears(n, 0.12, 0.05)), bump=n.bump(n.noise(0.0014, 2), 0.00009)))
@thing('sf-fridge-in', set='fitsb', tex=640, tris=2400, origin=(0, 0, 0), cage=0.008, ao=0.34, view=(16, 8))
def big_fridge():
    BK = MBLACK(); P = PLAST('bfwhite', '#eef3f5', 0.55); TR = PLAST('bftrim', '#dce5e9', 0.7, 1.2); SV = SS('bfsil', 0, 0.74, 1.0); DK = mat('bfdk', '#5d686e', 0.2); GY = PLAST('bfgrey', '#a9b2b7', 0.4); H, D = 1.790, 0.690
    for s in (-1, 1): box(f'case{s}', (0.038, D, H - 0.012), BK, (s * 0.431, D / 2, H / 2 + 0.006), r=0.004, lo=1)
    box('ctop', (0.9, D, 0.040), BK, (0, D / 2, H - 0.020), r=0.004, lo=1); box('cbot', (0.862, D - 0.05, 0.044), BK, (0, D / 2 + 0.025, 0.034), r=0); box('cback', (0.862, 0.02, H - 0.05), BK, (0, D - 0.010, H / 2), r=0)
    # its foot: a grille across, a foot at each corner; the hinges on its top under their covers
    slab('kick', rrect(0.862, 0.052, 0.003, 2), 0.010, BK, (0, 0.030, 0.034), bevel=0.0015)
    for i in range(34): onto(box(f'kv{i}', (0.0175, 0.006, 0.0050), mat('odk', '#020203', 0.1), (-0.396 + i * 0.024, 0.0252, 0.038), r=0.002))
    for s in (-1, 1): cyl(f'ft{s}', 0.018, 0.021, 0.012, mat('bfoot', '#0e0e10', 0.3), (s * 0.40, 0.060, 0), seg=32, lo=10, bevel=0.002); box(f'hc{s}', (0.085, 0.060, 0.016), BK, (s * 0.395, 0.030, H + 0.0080), r=0.005, lo=1)
    # two white linings, rounded at the back, ledges down their sides; the freezer's on the right, the fridge's on the left
    Z0, Z1, Y0, Y1, R = 0.0620, H - 0.0400, 0.012, 0.650, 0.026
    for q, (xa, xb, dz) in enumerate(((0.1055, 0.4115, 0.050), (-0.4115, 0.0745, 0.0))):
        prof = [(xa, Y0)] + [(xa + R - R * math.cos(a), Y1 - R + R * math.sin(a)) for a in np.linspace(0, math.pi / 2, 7)] + [(xb - R + R * math.sin(a), Y1 - R + R * math.cos(a)) for a in np.linspace(0, math.pi / 2, 7)] + [(xb, Y0)]; lo = [prof[0]] + [prof[i] for i in (1, 4, 7, 8, 11, 14)] + [prof[-1]]
        def wrap_(nm, L): V = [(x, y, z) for z in (Z0, Z1) for x, y in L]; n = len(L); return mesh(nm, V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], P, 50)
        a_, b_ = wrap_(f'lin{q}', prof), wrap_(f'linl{q}', lo); LOW[a_.name] = b_; xm, w = (xa + xb) / 2, xb - xa
        box(f'lf{q}', (w, Y1 - Y0, 0.004), P, (xm, (Y0 + Y1) / 2, Z0 - 0.002), r=0); box(f'lt{q}', (w, Y1 - Y0, 0.004), P, (xm, (Y0 + Y1) / 2, Z1 + 0.002), r=0)
        slab(f'duct{q}', rrect(w * 0.42, 1.36, 0.024, 5), 0.012, P, (xm, Y1 - 0.006, 0.98), bevel=0.005)
        for z in (0.62, 1.02, 1.42):
            for j in range(3): onto(box(f'dv{q}{z}{j}', (w * 0.22, 0.006, 0.0060), DK, (xm, Y1 - 0.0125, z + j * 0.0120), r=0.0028))
        for z in (0.45, 0.85, 1.25):      # (the shelves stop short of the racks in the doors)
            zz = z + dz; box(f'sh{q}{z}', (w - 0.010, 0.500, 0.0050), mat('fglass', glass=('#cfe6e2', 0.24)), (xm, 0.385, zz + 0.0010), r=0); box(f'sb{q}{z}', (w - 0.006, 0.015, 0.0170), TR, (xm, 0.1360, zz - 0.0035), r=0.0035, lo=1); onto(box(f'ss{q}{z}', (w - 0.05, 0.002, 0.0032), SV, (xm, 0.1282, zz - 0.003), r=0.0008)); box(f'sk{q}{z}', (w - 0.03, 0.010, 0.0130), TR, (xm, 0.632, zz), r=0)
            for x in (xa, xb): box(f'le{q}{z}{x:.2f}', (0.012, 0.50, 0.011), P, (x, 0.385, zz - 0.0110), r=0.004, lo=0); [onto(box(f'lx{q}{z}{x:.2f}{e}', (0.009, 0.50, 0.009), P, (x, 0.385, zz + e), r=0.0035)) for e in (0.10, 0.19, 0.28)]
        frame(f'lip{q}', w - 0.004, Z1 - Z0 - 0.004, 0.012, w + 0.030, Z1 - Z0 + 0.022, 0.004, 0.012, P, (xm, 0.010, (Z0 + Z1) / 2), bevel=0.003)
        box(f'lb{q}', (w * 0.4, 0.110, 0.022), mat('bflens', '#fbfdff', 0.8), (xm, 0.300, Z1 - 0.011), r=0.008, lo=1); [onto(box(f'lr{q}{i}', (w * 0.36, 0.003, 0.0025), GY, (xm, 0.258 + i * 0.012, Z1 - 0.0222), r=0.001)) for i in range(8)]

# its two doors: x 0 the middle of the door, y 0 the front of the case (its outside is -y: 0.032 in front), z 0 the floor. Long steel-grey bars by the join; ice and water in the freezer's. The racks and what's in them are stood in as they were
def bdoor(s, disp):      # s: which side its handle is
    BK = MBLACK(); P = PLAST('bdwhite', '#eef3f5', 0.55); GK = mat('gasket', make=lambda n: dict(col=n.mix('#6b7175', '#474c50', n.noise(0.02, 3)), gloss=0.3)); HN = STEEL('bdbar', '#b6babd', 2, 0.52, 0.8); W, Z0, Z1 = 0.4460, 0.0200, 1.7700; zc, h = (Z0 + Z1) / 2, Z1 - Z0
    if disp:      # (the hole for the ice and water)
        dz = 1.165; frame('leaf', 0.190, 0.300, 0.010, W, h, 0.010, 0.046, BK, (0, -0.0090, zc), cz=dz - zc, bevel=0.0060)
        GB = BLACKG('dgloss', '#0a0b0d'); box('nb', (0.196, 0.004, 0.306), GB, (0, 0.0120, dz), r=0)
        for t in (-1, 1): box(f'ns{t}', (0.004, 0.044, 0.300), GB, (t * 0.0970, -0.0090, dz), r=0)
        box('nt', (0.194, 0.044, 0.004), GB, (0, -0.0090, dz + 0.1520), r=0); box('nf', (0.194, 0.044, 0.006), GB, (0, -0.0090, dz - 0.1500), r=0)
        pad = svg('sf_ice', 720, 260, '<rect width="720" height="260" fill="#08090b"/><rect x="250" y="34" width="220" height="86" rx="8" fill="#04222e"/><g fill="#6fd8ff" font-family="Liberation Sans" font-weight="bold" text-anchor="middle"><text x="318" y="96" font-size="54">-18</text><text x="418" y="96" font-size="54">4</text></g><g fill="none" stroke="#dfe6ea" stroke-width="7" stroke-linecap="round"><path d="M120 150q-34 46 0 64q34 -18 0 -64z"/><rect x="318" y="156" width="44" height="44" rx="6"/><rect x="368" y="176" width="34" height="34" rx="6"/><path d="M570 156l60 48m0 -48l-60 48m30 -56v64"/></g><g fill="#9aa3a9" font-family="Liberation Sans" font-size="26" text-anchor="middle"><text x="120" y="246">WATER</text><text x="360" y="246">ICE</text><text x="600" y="246">CRUSHED</text></g>')
        slab('pad', rrect(0.186, 0.068, 0.006, 3), 0.010, mat('icepad', make=lambda n: dict(col=n.img(pad)[0], gloss=0.93), texel=1.6), (0, -0.0270, dz + 0.1130), bevel=0.0012); onto(frame('dfr', 0.190, 0.300, 0.010, 0.200, 0.310, 0.014, 0.0030, STEEL('dfm', '#8b9094', 0, 0.7, 1.0), (0, -0.0322, dz), bevel=0.0010))
        for x in (-0.040, 0.040): box(f'pdl{x}', (0.044, 0.008, 0.070), PLAST('pdl', '#2b2e31', 0.6), (x, -0.0010, dz - 0.0150), (12, 0, 0), r=0.004, lo=1); cyl(f'spt{x}', 0.0085, 0.0070, 0.022, mat('pdl'), (x, -0.0120, dz + 0.0560), seg=28, lo=8, bevel=0.0015)
        slab('drip', rrect(0.176, 0.036, 0.004, 2), 0.005, mat('pdl'), (0, -0.0110, dz - 0.1445), (90, 0, 0), bevel=0.001); [onto(box(f'dr{i}', (0.0050, 0.026, 0.002), mat('odk', '#020203', 0.1), (-0.072 + i * 0.016, -0.0110, dz - 0.1416), r=0.001)) for i in range(10)]
    else: slab('leaf', rrect(W, h, 0.010, 3), 0.046, BK, (0, -0.0090, zc), bevel=0.0060)
    if not disp: box('flap', (0.0190, 0.0030, h - 0.030), BK, (W / 2 + 0.0015, 0.0162, zc), r=0)      # (a black flap behind the join, so nothing white shows down the crack)
    # the bar: a flat one, its edges round, on two feet
    hx = s * (W / 2 - 0.047); slab('hbar', rrect(0.027, 0.700, 0.010, 4), 0.014, HN, (hx, -0.0760, 1.050), bevel=0.0048, seg=4)
    for z in (0.735, 1.365): box(f'hf{z}', (0.017, 0.042, 0.034), HN, (hx, -0.0500, z), r=0.004, lo=1); onto(torus(f'hr{z}', 0.0125, 0.0010, DKS, (hx, -0.0322, z), (90, 0, 0), 32, 8))
    # the inside: white, its edge stood up round it, the grey seal all the way round
    slab('inn', rrect(W - 0.030, h - 0.030, 0.012, 3), 0.012, P, (0, 0.0190, zc), bevel=0.0040); frame('innf', W - 0.108, h - 0.150, 0.020, W - 0.074, h - 0.110, 0.026, 0.012, P, (0, 0.0275, zc), bevel=0.0045)
    ring('gk', W - 0.034, h - 0.034, 0.014, 0.0230, 0.0085, GK, cz=zc, lo=4, n=4); onto(ring('gk2', W - 0.034, h - 0.034, 0.014, 0.0312, 0.0013, mat('gline', '#33383b', 0.2), cz=zc, n=4))
DKS = 'dks'
@thing('sf-freezer-door', set='fitsb', tex=512, tris=1000, origin=(0, 0, 0), cage=0.006, ao=0.6, view=(-24, 10))
def freezer_door():
    global DKS; DKS = mat('dks', '#0b0b0c', 0.2); bdoor(-1, True)
@thing('sf-fridge-door', set='fitsb', tex=448, tris=620, origin=(0, 0, 0), cage=0.006, ao=0.6, view=(24, 10))
def fridge_door2():
    global DKS; DKS = mat('dks', '#0b0b0c', 0.2); bdoor(1, False)


# ------------------------------------------------------------------ THE ONES MADE AGAIN: as they were, with a bigger picture each (and more round their curves), so they stand being looked at from close to
def again(id, tex, tris=None, **o): THINGS[id] = {**WAS[id], 'set': 'fitsb', 'tex': tex, **({'tris': tris} if tris else {}), **o}
for id, tex, tris in (('sb-sink', 512, 760), ('sb-tap', 160, 900), ('sb-microwave', 448, 240), ('sb-podcoffee', 384, 1100), ('sc-socket', 192, 56), ('sc-socket-steel', 192, 56), ('sc-switch', 128, 48), ('sc-steel1', 128, 48), ('sc-steel2', 160, 48), ('sc-lever', 192, 420),
    ('sb-switch-brass', 160, 44), ('fire-sandybay', 704, 2900)): again(id, tex, tris)


for t in THINGS.values(): t.setdefault('ss', 2)

# the radiators: the same ones, their white clean, and the shade that sits down between the flutes painted in (indoors, with light from all round, they went flat without it)
def rad(W, Z0, P, H=0.50):
    def make(n):
        x, y, z = n.xyz(); M = lambda op, *a: n.math(op, *a); t = M('MULTIPLY', M('ABSOLUTE', M('SUBTRACT', M('FRACT', M('MULTIPLY', M('ADD', M('DIVIDE', x, W), 0.5), float(P))), 0.5)), 2.0)
        low = n.map(t, 0.40, 0.95); inn = M('MULTIPLY', n.map(z, Z0 + 0.026, Z0 + 0.052), n.map(z, Z0 + H - 0.026, Z0 + H - 0.052)); edge = n.map(M('ABSOLUTE', x), W / 2 - 0.018, W / 2 - 0.024); front = n.map(y, -0.0925, -0.0940)
        return dict(col=n.mix('#f6f6f3', '#d2d3cf', M('MULTIPLY', M('MULTIPLY', low, inn), M('MULTIPLY', edge, front))), gloss=0.6)
    was = more_sc.white; more_sc.white = lambda name='white', col='#f2f2ef', gloss=0.5, texel=1.0: mat('enamel', make=make, texel=texel) if name == 'enamel' else mat(name, col, gloss, texel=texel)
    try: more_sc.rad(W, Z0, P, H)
    finally: more_sc.white = was
@thing('sc-radiator', set='fitsb', tex=448, tris=760, **{**more_sc.O, 'cage': 0.013, 'view': (30, 24), 'ao': 0.9})
def sc_radiator(): rad(1.0, 0.17, 20)
@thing('sc-radiator-s', set='fitsb', tex=352, tris=700, **{**more_sc.O, 'cage': 0.013, 'view': (30, 24), 'ao': 0.9})
def sc_radiator_s(): rad(0.6, 0.13, 12)

@thing('sc-tv', set='fitsb', tex=320, tris=620, **{**more_sc.O, 'cage': 0.004, 'view': (34, -12)})
def sc_tv():      # (its two leads bend instead of going round in corners)
    was = more_sc.tube; more_sc.tube = lambda name, P, r, m, *a, **k: was(name, P, r, m, 12, 5, 16, 4) if name in ('c1', 'c2') else was(name, P, r, m, *a, **k)
    try: WAS['sc-tv']['fn']()
    finally: more_sc.tube = was


# ------------------------------------------------------------------ THE DRINKS FRIDGE in the shed: a small black one on its step, wire shelves at 0.13, 0.30 and 0.50. x 0 its middle, y 0 its front (the box; its door hangs in front), z 0 its foot
@thing('sb-shedfridge', set='fitsb', tex=352, tris=1300, origin=(0, 0, 0), cage=0.006, ao=0.5, view=(20, 14))
def shedfridge():
    W, D, H = 0.520, 0.550, 0.840; BK = mat('blackcase', texel=0.75, make=lambda n: dict(col=n.mix('#151617', '#202124', n.noise(0.003, 2)), gloss=n.math('SUBTRACT', 0.50, smears(n, 0.15, 0.05)), bump=n.bump(n.noise(0.0016, 2), 0.00008))); LN = PLAST('sliner', '#e8eef2', 0.6); DK = mat('ddk', '#050506', 0.1); SV = STEEL('dsil', '#c4c9cd', 0, 0.75, 1.1); GY = PLAST('dgrey', '#9aa4aa', 0.4); WR = mat('wire', '#9ea5aa', 0.62)
    t = 0.030; yb = D / 2
    for s in (-1, 1): box(f'side{s}', (t, D, H), BK, (s * (W / 2 - t / 2), yb, H / 2), r=0.004, lo=1)
    box('topb', (W - 0.004, D, 0.036), BK, (0, yb, H - 0.018), r=0.004, lo=1); box('back', (W - 0.01, 0.024, H - 0.01), BK, (0, D - 0.012, H / 2), r=0); box('base', (W - 0.004, D, 0.066), BK, (0, yb, 0.034), r=0.004, lo=1)
    for i in range(20): onto(box(f'kr{i}', (0.0100, 0.005, 0.030), DK, (-0.190 + i * 0.020, 0.0008, 0.034), r=0.002))
    X, Y0, Y1, Z0, Z1, R = W / 2 - t - 0.0015, 0.012, D - 0.028, 0.0700, H - 0.0390, 0.020
    prof = [(-X, Y0)] + [(-X + R - R * math.cos(a), Y1 - R + R * math.sin(a)) for a in np.linspace(0, math.pi / 2, 6)] + [(X - R + R * math.sin(a), Y1 - R + R * math.cos(a)) for a in np.linspace(0, math.pi / 2, 6)] + [(X, Y0)]; lo = [prof[0]] + [prof[i] for i in (1, 3, 6, 7, 9, 12)] + [prof[-1]]
    def wrap_(nm, L): V = [(x, y, z) for z in (Z0, Z1) for x, y in L]; n = len(L); return mesh(nm, V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], LN, 50)
    o = wrap_('dl', prof); LOW[o.name] = wrap_('dll', lo); box('dfl', (X * 2, Y1 - Y0, 0.004), LN, (0, (Y0 + Y1) / 2, Z0), r=0); box('dcl', (X * 2, Y1 - Y0, 0.004), LN, (0, (Y0 + Y1) / 2, Z1), r=0)
    frame('dlip', X * 2 - 0.004, Z1 - Z0 - 0.004, 0.010, X * 2 + 0.014, Z1 - Z0 + 0.014, 0.004, 0.010, LN, (0, 0.008, (Z0 + Z1) / 2), bevel=0.0022)
    box('step', (X * 2 - 0.004, 0.150, 0.052), PLAST('dstep', '#2a2c2e', 0.35), (0, Y1 - 0.078, Z0 + 0.026), r=0.006, lo=1)      # (over the compressor, at the back)
    onto(slab('dplate', rrect(0.34, 0.24, 0.02, 5), 0.006, LN, (0, Y1 - 0.002, 0.640), bevel=0.0025)); [onto(box(f'drib{i}', (0.300, 0.004, 0.004), LN, (0, Y1 - 0.006, 0.560 + i * 0.032), r=0.0018)) for i in range(6)]
    for z in (0.13, 0.30, 0.50):      # wire shelves on a moulded ledge each side
        for s in (-1, 1): box(f'dld{s}{z}', (0.012, 0.455, 0.010), LN, (s * (X - 0.004), 0.275, z - 0.0090), r=0.0035, lo=0)
        for y, r in ((0.052, 0.0032), (0.270, 0.0024), (0.496, 0.0032)): o = cyl(f'wx{z}{y}', r, r, X * 2 - 0.012, WR, (-(X - 0.006), y, z - 0.0030), (0, 90, 0), seg=16, lo=4, bevel=0)
        for i in range(9): cyl(f'wy{z}{i}', 0.0019, 0.0019, 0.446, WR, (-0.196 + i * 0.049, 0.496, z), (90, 0, 0), seg=12, lo=3, bevel=0)
    for z in (0.215, 0.400, 0.590): [onto(box(f'dle{s}{z}', (0.009, 0.45, 0.008), LN, (s * X, 0.275, z - 0.009), r=0.0035)) for s in (-1, 1)]
    box('dlamp', (0.200, 0.060, 0.012), mat('dlens', '#fbfdff', 0.8), (0, 0.390, Z1 - 0.007), r=0.005, lo=1); lathe('ddial', [(0.016, 0), (0.016, 0.006), (0.0135, 0.009), (0, 0.0092)], GY, 40, 12); place(bpy.data.objects['ddial'], rot=(180, 0, 0)); place(bpy.data.objects['ddial'], (0.150, 0.160, Z1))
    for z in (0.012, H - 0.0045): box(f'dhin{z}', (0.050, 0.046, 0.0065), mat('dhinge', '#4a4d50', 0.5), (0.225, -0.012, z), r=0.0015, lo=0)
# its door, hung on its right as you look at it: x 0 its middle, y 0 the middle of the leaf, z 0 its foot
@thing('sb-shedfridge-door', set='fitsb', tex=256, tris=620, origin=(0, 0, 0), cage=0.006, ao=0.6, view=(-24, 12))
def shedfridge_door():
    W, H, T = 0.520, 0.800, 0.030; zc = H / 2; ww, wh = 0.430, 0.700; BK = PLAST('dframe', '#1a1b1d', 0.55, 1.0); SV = STEEL('dbar', '#c4c9cd', 2, 0.72, 1.0); GK = PLAST('dgasket', '#6a7074', 0.25)
    frame('fr', ww, wh, 0.012, W, H, 0.006, T, BK, (0, 0, zc), bevel=0.003); ring('bead', ww + 0.001, wh + 0.001, 0.0125, -0.0080, 0.0030, mat('dseal', '#08080a', 0.3), cz=zc, lo=4, n=4); ring('bead2', ww + 0.001, wh + 0.001, 0.0125, 0.0095, 0.0030, mat('dseal'), cz=zc, lo=4, n=4)
    slab('dpane', rrect(ww + 0.004, wh + 0.004, 0.012, 3), 0.0004, mat('dglass', glass=('#dcebee', 0.10)), (0, -0.0055, zc)); same(bpy.data.objects['dpane'])
    ring('dgk', W - 0.036, H - 0.036, 0.014, T / 2 + 0.0035, 0.0070, GK, cz=zc, lo=4, n=4)
    hx = -(W / 2 - 0.040); box('hbar', (0.020, 0.012, 0.500), SV, (hx, -0.0440, zc), r=0.0050, lo=1)
    for s in (-1, 1): box(f'hf{s}', (0.014, 0.026, 0.018), SV, (hx, -0.0275, zc + s * 0.215), r=0.003, lo=0)

if __name__ == '__main__': make()
