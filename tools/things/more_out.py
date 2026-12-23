# TEWKES ROAD OUT OF DOORS, the rest of it: the decking's balustrade, Grandad's door and his shed (bench, tools, tins, ladder, radio), the log store, the pots,
# planters and hanging baskets, the coach lantern, the awning's fittings, the tap and hose, gates, downpipes, aerials, the street's poles, lamps and signs
# (its plants are plants_out.py)
from garden import *
from garden import ao, up, loft, rod, light, flag, paint, steel, bent


# ------------------------------------------------------------------ helpers of its own
def wood(name, a, b, along='Z', gloss=0.3, ring=0.016, wear=0.45, dirt='#24180f', knots=0.0, depth=0.0005, lift=None):
    """timber, its grain running along X, Y or Z: a and b its two tones, darker in the corners. knots: how many (0..1). lift: what its bare edges have weathered to"""
    def make(n):
        x, y, z = n.xyz(); k = dict(X=(0.05, 1, 1), Y=(1, 0.05, 1), Z=(1, 1, 0.05))[along]; at = n.vec(n.mul(x, k[0]), n.mul(y, k[1]), n.mul(z, k[2])); g = n.noise(ring, 5, 0.6, at=at, distort=0.9); f = n.noise(ring * 0.16, 3, 0.6, at=at); d = n.map(ao(n, 0.012), 0.35, 0.95, 1, 0); big = n.noise(0.12, 3)
        c = n.mix(n.mix(a, b, n.map(g, 0.36, 0.64)), dirt, n.add(n.mul(n.map(f, 0.56, 0.74), 0.30), n.mul(n.map(big, 0.55, 0.8), 0.15)))
        if lift: c = n.mix(c, lift, n.mul(n.map(big, 0.45, 0.7), n.map(f, 0.3, 0.6, 0.55, 0.1)))
        if knots: q = n.voronoi(ring * 9, at=n.vec(n.mul(x, k[0] * 3 if k[0] < 1 else 1), n.mul(y, k[1] * 3 if k[1] < 1 else 1), n.mul(z, k[2] * 3 if k[2] < 1 else 1))); c = n.mix(c, dirt, n.mul(n.map(q, 0.03, 0.09, 1, 0), 0.75 * knots))
        return dict(col=n.mix(c, dirt, n.mul(d, wear)), gloss=n.map(f, 0.4, 0.7, gloss, gloss * 0.55), bump=n.bump(n.add(n.mul(g, 0.4), n.mul(f, 0.6)), depth))
    return mat(name, make=make)
PINE = lambda along='Z': wood('pine' + along, '#a65c2c', '#8c4a22', along, 0.35, wear=0.5, dirt='#3c1e0e')
PINED = lambda along='Z': wood('pined' + along, '#7e4222', '#69351a', along, 0.35, wear=0.5, dirt='#2c140a')
IRON = lambda: paint('iron', '#1c1c1e', 0.45, '#4a4038', 0.3)
def galv(name='galv', col='#a4abaf'):
    """galvanised: its spangle, a bit of white bloom low down"""
    return mat(name, make=lambda n: (lambda v, z: dict(col=n.mix(n.mix(col, '#7f878b', n.mul(v, 0.55)), '#c9cdcc', n.map(z, 0.55, 0.8, 0, 0.35)), gloss=n.map(v, 0, 1, 0.5, 0.35), bump=n.bump(n.noise(0.02, 3), 0.0005)))(n.voronoi(0.014, out='Color'), n.noise(0.05, 4)))
def terra(name='terra', a='#a5552f', b='#8a4426'):
    """old terracotta: a white bloom, moss near the ground"""
    return mat(name, make=lambda n: (lambda z, q, h: dict(col=n.mix(n.mix(n.mix(a, b, n.map(z, 0.35, 0.65)), '#d8c2ad', n.map(q, 0.5, 0.75, 0, 0.5)), '#4c5230', n.mul(n.map(h, 0.10, 0.0), n.map(q, 0.35, 0.6, 0, 0.6))), gloss=0.12, bump=n.bump(n.noise(0.006, 4), 0.0006)))(n.noise(0.03, 4), n.noise(0.05, 5), n.xyz()[2]))
def screws(name, at, r=0.004, d='y', m=None):
    for i, p in enumerate(at): onto(ball(f'{name}{i}', r, m or steel('screw', '#8f9296', 0.5), p, (1, 0.35, 1) if d == 'y' else (0.35, 1, 1) if d == 'x' else (1, 1, 0.35), sub=2))


# ------------------------------------------------------------------ the decking
@thing('out-newel', set='tewkes', tex=96, tris=90, view=(30, 12), cage=0.012)
def newel():
    """one of the balustrade's square posts: stopped chamfers, a moulded plate and a pyramid cap"""
    m, d = PINE(), PINED(); B = 0.0495; loft('post', [(0, B, B, 0.002), (0.10, B, B, 0.002), (0.13, B, B, 0.012), (0.86, B, B, 0.012), (0.89, B, B, 0.002), (1.075, B, B, 0.002)], m, 4, 0, [0, 5], caps=(0, 0))
    for z in (0.94, 0.965): onto(box(f'gr{z}', (0.1015, 0.1015, 0.004), PINED('Z'), (0, 0, z)))
    box('plate', (0.122, 0.122, 0.024), d, (0, 0, 1.087), r=0.005, lo=0); loft('cap', [(1.099, 0.054, 0.054, 0.003), (1.112, 0.054, 0.054, 0.003), (1.166, 0.006, 0.006, 0.002)], d, 3, 0, caps=(0, 1))
@thing('out-spindle', set='tewkes', tex=64, tris=90, view=(20, 10), cage=0.01)
def spindle():
    """a turned spindle: square at both ends, a vase, a bead and a long waist"""
    P = [(0.0165, 0), (0.0165, 0.10), (0.012, 0.112), (0.021, 0.130), (0.021, 0.137), (0.0125, 0.152), (0.0225, 0.225), (0.0195, 0.285), (0.0125, 0.375), (0.0125, 0.415), (0.0195, 0.505), (0.0225, 0.565), (0.0125, 0.638), (0.021, 0.653), (0.021, 0.660), (0.012, 0.678), (0.0165, 0.690), (0.0165, 0.792)]
    o = lathe('turned', curve(P, 2), PINE(), 40, 0, 40); L = [(0.0165, 0), (0.0165, 0.105), (0.0225, 0.225), (0.0125, 0.395), (0.0225, 0.565), (0.0165, 0.685), (0.0165, 0.792)]; light(o, lathe('turned_lo', L, PINE(), 6, 0, 60)); LOW.pop('turned_lo', None)
@thing('out-rails', set='tewkes', tex=96, tris=70, origin=(0, 0, 0), view=(25, 20), cage=0.012)
def rails():
    """a metre of the balustrade's rails (stretched to each length): the round handrail on its fillet, the rail under it, and the one the spindles stand in"""
    m, d = PINE('X'), PINED('X'); o = rod('hand', (-0.5, 0, 1.0), (0.5, 0, 1.0), 0.033, m, lo=8, side=24); box('under', (1.0, 0.064, 0.048), d, (0, 0, 0.941), r=0.008, lo=0); box('fillet', (1.0, 0.030, 0.012), d, (0, 0, 0.968)); box('foot', (1.0, 0.064, 0.048), d, (0, 0, 0.1), r=0.008, lo=0)
@thing('out-zinc', set='tewkes', tex=128, tris=260, view=(28, 18), cage=0.012)
def zinc():
    """the steps' planters: tapered galvanised zinc, a rolled rim, two pressed ribs, a drop handle each side"""
    g = galv(); H = 0.45; T, B = 0.156, 0.110; hw = lambda z: B + (T - B) * z / H
    loft('body', [(0, B, B, 0.004)] + [(z, hw(z) + e, hw(z) + e, 0.005) for z, e in ((0.05, 0), (0.06, 0.004), (0.075, 0.004), (0.085, 0), (0.355, 0), (0.365, 0.004), (0.38, 0.004), (0.39, 0))] + [(H, T, T, 0.005)], g, 4, 0, [0, 9], caps=(1, 0)); loft('inner', [(0.36, T - 0.012, T - 0.012, 0.004), (H, T - 0.004, T - 0.004, 0.004)], g, 2, 0, caps=(0, 0))
    r = T + 0.003; o = tube('rim', [(-r, -r, H), (r, -r, H), (r, r, H), (-r, r, H)], 0.0085, g, 12, 5, 1, 1, closed=True)
    for s in (-1, 1): x = hw(0.31) * s; onto(box(f'ear{s}', (0.004, 0.10, 0.03), g, (x + s * 0.001, 0, 0.325))); tube(f'ring{s}', [(x + s * 0.008, -0.045, 0.325), (x + s * 0.016, -0.045, 0.285), (x + s * 0.018, 0, 0.268), (x + s * 0.016, 0.045, 0.285), (x + s * 0.008, 0.045, 0.325)], 0.005, g, 10, 4, 4, 1)
@thing('out-plantstand', set='tewkes', tex=192, tris=760, view=(25, 20), cage=0.01)
def plantstand():
    """a wrought iron stand, three tiers, scrolled feet: Nan's best pot on top, old terracotta ones below it waiting for the spring"""
    k = IRON(); T = [(0.198, 0.25), (0.158, 0.55), (0.112, 0.85)]
    for i, (r, z) in enumerate(T):
        torus(f'hoop{i}', r, 0.007, k, (0, 0, z), lo=(12, 4)); w = 4 if i < 2 else 2
        for j in range(-w, w + 1): y = j * r * 2 / (2 * w + 1.4); L = math.sqrt(max(1e-4, r * r - y * y)); q = rod(f'w{i}{j}', (-L, y, z), (L, y, z), 0.0032, k, lo=3, side=8); 
        rod(f'x{i}', (0, -r, z - 0.004), (0, r, z - 0.004), 0.0035, k, lo=3, side=8)
    for i in range(3):
        a = i * TAU / 3 + 0.5; d = lambda r, z: (math.cos(a) * r, math.sin(a) * r, z); tube(f'leg{i}', [d(0.212, 0.03), d(0.222, 0.012), d(0.236, 0.02), d(0.232, 0.045), d(0.205, 0.08), d(0.200, 0.25), d(0.176, 0.42), d(0.158, 0.55), d(0.13, 0.72), d(0.113, 0.86), d(0.118, 0.90), d(0.130, 0.905)], 0.0075, k, 10, 4, 5, 1)
    def pot(nm, r, h, m, at, rot=(0, 0, 0)): R = r * 0.72; return place(lathe(nm, [(0, 0), (R, 0), (r * 0.94, h * 0.72), (r * 1.06, h * 0.72), (r * 1.08, h * 0.99), (r * 1.0, h), (r * 0.92, h * 0.99), (r * 0.85, h * 0.6), (R * 0.85, h * 0.12), (0, h * 0.12)], m, 40, 9, 40), at, rot)
    pot('best', 0.105, 0.12, mat('glaze', make=lambda n: dict(col=n.mix('#2f4a46', '#55736a', n.map(n.xyz()[2], 0.92, 0.99)), gloss=0.75)), (0, 0, 0.858)); t = terra(); pot('t1', 0.075, 0.11, t, (0.05, -0.05, 0.258)); pot('t2', 0.075, 0.11, t, (0.052, -0.052, 0.30), (3, 4, 0)); pot('t3', 0.06, 0.09, t, (-0.10, 0.04, 0.258)); pot('t4', 0.055, 0.085, t, (-0.045, -0.03, 0.60), (90, 0, 70)); pot('t5', 0.055, 0.085, t, (0.07, 0.03, 0.557))
@thing('out-treering', set='tewkes', tex=192, tris=330, origin=(0, 0, 0), view=(20, 35), cage=0.03)
def treering():
    """the cherry trees' ring of rough stone setts"""
    s = mat('sett', make=lambda n: (lambda z, g, q: dict(col=n.mix(n.mix(n.mix('#c6b598', '#a08d70', n.map(z, 0.35, 0.65)), '#8f8878', n.map(q, 0.5, 0.75, 0, 0.6)), '#4a5030', n.mul(n.map(n.xyz()[2], 0.05, 0.0), n.map(g, 0.4, 0.6, 0.1, 0.75))), gloss=0.1, bump=n.bump(n.add(n.mul(z, 0.5), n.mul(n.noise(0.006, 4), 0.5)), 0.004)))(n.noise(0.03, 5), n.noise(0.05, 4), n.noise(0.09, 3))); N = 26
    for i in range(N):
        a = i / N * TAU; x, y = math.cos(a) * 0.66, math.sin(a) * 0.737
        if y > 0.72: continue
        w, d, h = 0.152 + random.uniform(-0.012, 0.006), 0.125 + random.uniform(-0.01, 0.015), 0.108 + random.uniform(-0.02, 0.02); t = math.degrees(math.atan2(math.cos(a) * 0.737, -math.sin(a) * 0.66)); o = box(f's{i}', (w, d, h), s, (0, 0, 0), r=0.018, seg=6, lo=0); puff(o, lambda P, K, i=i: (noise(P + i, 0.05, i) - 0.5) * 0.012); place(o, (x, y, h / 2 - 0.012), (random.uniform(-4, 4), random.uniform(-4, 4), t + random.uniform(-4, 4)))


# ------------------------------------------------------------------ on the walls
@thing('out-lantern', set='tewkes', tex=128, tris=420, origin=(0, 0, 0), view=(35, 8), cage=0.008)
def lantern():
    """a black coach lantern on its wall plate: a tapered glazed cage, a tiered cap with a finial, a scrolled arm. (nought: the wall, at the middle of its glass)"""
    k = IRON(); br = steel('brass', '#b08a45', 0.6); Y = -0.085; T, B = 0.066, 0.046; z0, z1 = -0.085, 0.085
    o = slab('plate', [(math.cos(t) * 0.036 * (1 if abs(math.sin(t)) < 0.8 else 0.8), 0.105 + math.sin(t) * 0.085) for t in [j / 24 * TAU for j in range(24)]], 0.012, k, (0, 0, 0), bevel=0.003); LOW.pop(o.name); o['tris'] = 40; place(o, (0, -0.006, 0)); screws('ps', [(0, -0.0125, 0.165), (0, -0.0125, 0.045)], 0.005)
    tube('arm', [(0, -0.01, 0.10), (0, -0.045, 0.128), (0, -0.075, 0.160), (0, -0.085, 0.150)], 0.0065, k, 10, 5, 6, 2)
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): rod(f'c{sx}{sy}', (sx * B, Y + sy * B, z0), (sx * T, Y + sy * T, z1), 0.0055, k, lo=4)
    for i, (z, r) in enumerate(((z0, B), (z1, T))): box(f'fr{i}', (r * 2 + 0.018, r * 2 + 0.018, 0.012), k, (0, Y, z + (0.004 if i else -0.004)), r=0.003, lo=0)
    m_ = 0.056; [rod(f'bar{s}', (s * 0.0, Y - T + 0.002 + 0, z0), (0, Y - T - 0.0005, z1), 0.0028, k, lo=3) for s in (0,)]
    loft('cap', [(z1 + 0.010, T + 0.013, T + 0.013, 0.003, 0, Y), (z1 + 0.020, T + 0.012, T + 0.012, 0.003, 0, Y), (z1 + 0.052, 0.030, 0.030, 0.003, 0, Y), (z1 + 0.056, 0.036, 0.036, 0.003, 0, Y), (z1 + 0.082, 0.010, 0.010, 0.002, 0, Y)], k, 2, 0, caps=(1, 1)); place(lathe('fin', [(0.007, 0), (0.0045, 0.008), (0.010, 0.017), (0.006, 0.026), (0, 0.032)], k, 24, 6), (0, Y, z1 + 0.080)); loft('tail', [(z0 - 0.034, 0.006, 0.006, 0.002, 0, Y), (z0 - 0.012, 0.030, 0.030, 0.003, 0, Y)], k, 2, 0); ball('drop', 0.008, k, (0, Y, z0 - 0.04), lo=1)
    lathe_ = place(lathe('holder', [(0.018, 0), (0.018, 0.02), (0.012, 0.03), (0.012, 0.05), (0, 0.05)], br, 24, 7), (0, Y, z0)); place(lathe('bulb', [(0.010, 0), (0.012, 0.012), (0.021, 0.036), (0.019, 0.052), (0, 0.064)], mat('bulb', '#fff1cf', 0.5), 24, 8), (0, Y, z0 + 0.045))
    gl = mat('glass', glass=('#fff0d0', 0.20)); q = lambda s, t: [(-s * B, z0), (s * B, z0), (s * T, z1), (-s * T, z1)]
    for j, (dx, dy) in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
        px, py = -dy, dx; V = [(px * u * r + dx * r, Y + py * u * r + dy * r, z) for u, r, z in ((-1, B, z0), (1, B, z0), (1, T, z1), (-1, T, z1))]; same(mesh(f'g{j}', V, [(0, 1, 2, 3)], gl))
@thing('out-tap', set='tewkes', tex=192, tris=950, origin=(0, 0, 0), view=(35, 12), cage=0.012)
def tap():
    """the outside tap: a brass bib tap on its copper pipe, the green hose on it hung in loops on a hook by it. (nought: the wall behind the tap)"""
    br = steel('brass', '#b8903f', 0.65); cu = mat('copper', make=lambda n: dict(col=n.mix('#a86240', '#5f7a66', n.map(n.noise(0.03, 4), 0.55, 0.75, 0, 0.7)), gloss=0.5, metal=True)); g = mat('hose', make=lambda n: dict(col=n.mix('#2c7a3c', '#1f5a2c', n.map(n.noise(0.02, 3), 0.35, 0.65)), gloss=0.45)); y = mat('hoseY', '#d8c43a', 0.4); k = IRON()
    place(lathe('plate', [(0.026, 0), (0.026, 0.004), (0.022, 0.008), (0.012, 0.010)], br, 40, 10), (0, 0, 0), (90, 0, 0)); rod('in', (0, -0.005, 0), (0, -0.075, 0), 0.0095, br, lo=7); place(lathe('nut', [(0.015, 0), (0.0165, 0.003), (0.0165, 0.012), (0.015, 0.015)], br, 6, 6, 20), (0, -0.018, 0), (90, 0, 0)); tube('spout', [(0, -0.06, 0), (0, -0.095, 0.002), (0, -0.118, -0.012), (0, -0.122, -0.040)], [0.012, 0.012, 0.0105, 0.0105], br, 20, 7, 6, 2)
    place(lathe('bonnet', [(0.0135, 0), (0.0135, 0.014), (0.0095, 0.020), (0.0055, 0.024), (0.0055, 0.046), (0, 0.046)], br, 32, 7), (0, -0.068, 0.006)); 
    red = paint('red', '#b3202a', 0.6, '#5a1015'); o = tube('cap', [(-0.026, -0.068, 0.052), (0, -0.068, 0.057), (0.026, -0.068, 0.052)], [0.0085, 0.0075, 0.0085], red, 16, 6, 6, 1); place(lathe('con', [(0.012, 0), (0.0145, 0.004), (0.0145, 0.022), (0.012, 0.028)], mat('conY', '#e0a818', 0.5), 24, 8), (0, -0.122, -0.068)); 
    rod('pipe', (0, -0.012, -0.012), (0, -0.012, -0.585), 0.0078, cu, lo=5); [box(f'clip{z}', (0.028, 0.020, 0.012), mat('clip', '#e8e6df', 0.4), (0, -0.011, z), r=0.003, lo=0) for z in (-0.17, -0.44)]
    # the hose: from the tap, down and up on to its hook, six loops of it, the end hanging with its nozzle
    hx, hz = 0.36, 0.03; tube('lead', [(0, -0.122, -0.066), (0.01, -0.12, -0.15), (0.08, -0.10, -0.27), (0.19, -0.075, -0.20), (0.27, -0.06, -0.03), (0.33, -0.05, 0.03)], 0.0078, g, 12, 5, 8, 3)
    for i in range(6): w, d = 0.115 + i * 0.006 + random.uniform(-0.006, 0.006), 0.30 + (i * 7 % 5) * 0.014; yy = -0.022 - i * 0.012; tube(f'loop{i}', [(hx + math.sin(a) * w * (1 if abs(math.sin(a)) < 2 else 1), yy + random.uniform(-0.002, 0.002), hz + 0.02 - d / 2 + math.cos(a) * d / 2) for a in [j / 10 * TAU for j in range(10)]], 0.0078, g, 10, 5, 5, 1, closed=True)
    tube('end', [(hx - 0.06, -0.09, hz + 0.005), (hx - 0.10, -0.095, -0.10), (hx - 0.085, -0.095, -0.34), (hx - 0.08, -0.095, -0.42)], 0.0078, g, 12, 5, 6, 2); place(lathe('noz', [(0.007, 0), (0.009, 0.02), (0.013, 0.05), (0.013, 0.075), (0.010, 0.085)], mat('conY', '#e0a818', 0.5), 24, 7), (hx - 0.08, -0.095, -0.50))
    slab('hookp', [(-0.02, -0.05), (0.02, -0.05), (0.02, 0.05), (-0.02, 0.05)], 0.004, k, (hx, -0.002, hz + 0.01), lo=0); tube('hook', [(hx - 0.045, -0.004, hz + 0.0), (hx - 0.045, -0.09, hz + 0.004), (hx - 0.03, -0.105, hz + 0.03)], 0.0055, k, 10, 4, 5, 1); tube('hook2', [(hx + 0.045, -0.004, hz + 0.0), (hx + 0.045, -0.09, hz + 0.004), (hx + 0.03, -0.105, hz + 0.03)], 0.0055, k, 10, 4, 5, 1); rod('hookb', (hx - 0.045, -0.006, hz), (hx + 0.045, -0.006, hz), 0.0055, k, lo=4)
@thing('out-meter', set='tewkes', tex=96, tris=60, origin=(0, 0, 0), view=(30, 10), cage=0.01)
def meter():
    """the electric meter's box in the wall: a moulded door on a frame, two hinges, a triangle lock. (nought: the wall, the middle of its foot)"""
    p = mat('grp', make=lambda n: dict(col=n.mix(n.mix('#e6e2d5', '#cfc9b8', n.map(n.noise(0.09, 4), 0.4, 0.7)), '#6a6456', n.add(n.mul(n.map(ao(n, 0.015), 0.3, 0.9, 1, 0), 0.6), n.mul(n.map(n.xyz()[2], 0.06, 0.0), 0.3))), gloss=0.4)); box('frame', (0.44, 0.030, 0.50), p, (0, -0.015, 0.25), r=0.008, lo=0); box('door', (0.385, 0.016, 0.445), p, (0, -0.036, 0.25), r=0.006, lo=0)
    onto(slab('panel', [(-0.16, 0.06), (0.16, 0.06), (0.16, 0.44), (-0.16, 0.44)], 0.003, p, (0, -0.0445, 0), bevel=0.0012)); d = mat('dk', '#2a2a2c', 0.4); onto(place(cyl('lock', 0.011, 0.011, 0.003, d), (0.155, -0.043, 0.21), (90, 0, 0))); [onto(box(f'h{z}', (0.012, 0.004, 0.05), p, (-0.186, -0.044, z), r=0.0015)) for z in (0.10, 0.40)]


# ------------------------------------------------------------------ pots, and what's about the garden
@thing('out-bluepot', set='tewkes', tex=128, tris=330, view=(20, 20), cage=0.012)
def bluepot():
    """a cobalt glazed pot, the glaze run thin over its rim and rings"""
    m = mat('cobalt', make=lambda n: (lambda z, q: dict(col=n.mix(n.mix('#16328f', '#2a55c8', n.map(q, 0.35, 0.7)), '#7a6a58', n.mul(n.map(n.new('ShaderNodeNewGeometry').outputs['Pointiness'], 0.53, 0.60), 0.5)), gloss=0.85, bump=n.bump(q, 0.0008)))(n.xyz()[2], n.noise(0.03, 4)))
    lathe('pot', curve([(0.150, 0), (0.158, 0.02), (0.196, 0.16), (0.226, 0.30), (0.232, 0.36)], 3) + [(0.226, 0.372), (0.245, 0.382), (0.252, 0.398), (0.248, 0.418), (0.234, 0.423), (0.222, 0.416), (0.216, 0.40), (0.212, 0.37)], m, 72, 0, 45)
    LOW['pot'] = lathe('pot_lo', [(0.150, 0), (0.196, 0.16), (0.232, 0.365), (0.250, 0.385), (0.248, 0.420), (0.222, 0.416), (0.212, 0.37)], m, 16, 0, 45); LOW.pop('pot_lo', None); [onto(torus(f'r{z}', r, 0.004, m, (0, 0, z))) for z, r in ((0.27, 0.219), (0.285, 0.223))]
@thing('out-terrapot', set='tewkes', tex=128, tris=240, view=(20, 20), cage=0.012)
def terrapot():
    t = terra(); lathe('pot', [(0.200, 0), (0.206, 0.006), (0.250, 0.29), (0.268, 0.30), (0.276, 0.312), (0.278, 0.385), (0.268, 0.40), (0.250, 0.398), (0.243, 0.37)], t, 72, 0, 40); LOW['pot'] = lathe('pot_lo', [(0.200, 0), (0.250, 0.295), (0.277, 0.308), (0.277, 0.39), (0.250, 0.40), (0.243, 0.37)], t, 16, 0, 40); LOW.pop('pot_lo', None)
    for i in range(24): a = i / 24 * TAU; onto(ball(f'b{i}', 0.010, t, (math.cos(a) * 0.278, math.sin(a) * 0.278, 0.348), (1, 1, 1), sub=2))
@thing('out-whitepot', set='tewkes', tex=96, tris=90, view=(28, 20), cage=0.01)
def whitepot():
    """a little square white planter with a panel pressed in each side"""
    w = mat('wh', make=lambda n: dict(col=n.mix(n.mix('#f1efe8', '#dcd8cc', n.map(n.noise(0.05, 4), 0.4, 0.7)), '#7a7358', n.add(n.mul(n.map(ao(n, 0.02), 0.3, 0.9, 1, 0), 0.5), n.mul(n.map(n.xyz()[2], 0.05, 0.0), 0.45))), gloss=0.45)); loft('body', [(0, 0.120, 0.120, 0.006), (0.215, 0.136, 0.136, 0.006)], w, 4, 0, caps=(1, 0)); loft('rim', [(0.205, 0.146, 0.146, 0.006), (0.240, 0.147, 0.147, 0.006)], w, 4, 0, caps=(1, 0)); loft('in', [(0.24, 0.147, 0.147, 0.004), (0.241, 0.134, 0.134, 0.004), (0.20, 0.130, 0.130, 0.004)], w, 2, 0, caps=(0, 0))
    for i in range(4): onto(place(slab(f'p{i}', [(-0.095, 0.035), (0.095, 0.035), (0.10, 0.185), (-0.10, 0.185)], 0.006, w, (0, -0.128, 0), (-4, 0, 0), bevel=0.0025), (0, 0, 0), (0, 0, 90 * i)))
@thing('out-basket', set='tewkes', tex=192, tris=620, origin=(0, 0, 0), view=(35, 8), cage=0.012)
def basket():
    """a hanging basket: its scrolled iron bracket on the wall, three chains, a wire bowl lined with coconut. (nought: the wall, level with the basket's rim)"""
    k = IRON(); Y = -0.30; co = mat('coir', make=lambda n: (lambda f, z: dict(col=n.mix(n.mix('#6b4a28', '#a37b48', n.map(f, 0.35, 0.65)), '#33210f', n.map(z, 0.55, 0.75, 0, 0.7)), gloss=0.06, bump=n.bump(f, 0.006)))(n.noise(0.006, 5, 0.7, distort=2.5), n.noise(0.02, 4)))
    P = [(0, -0.178), (0.07, -0.170), (0.13, -0.142), (0.175, -0.095), (0.198, -0.03), (0.202, 0.0), (0.186, 0.002), (0.180, -0.03)]; place(lathe('liner', P, co, 64, 14, 50), (0, Y, 0))
    torus('hoop', 0.205, 0.0045, k, (0, Y, 0), lo=(16, 4)); [onto(torus(f'h{i}', r + 0.002, 0.0028, k, (0, Y, z))) for i, (r, z) in enumerate(((0.200, -0.03), (0.178, -0.095), (0.132, -0.142)))]
    for i in range(12): a = i / 12 * TAU; onto(tube(f'v{i}', [(math.cos(a) * (r + 0.003), Y + math.sin(a) * (r + 0.003), z) for r, z in P[:6]], 0.0026, k, 8, 4, 5, 2))
    top = 0.335
    for i in range(3):
        a = i / 3 * TAU + 0.5; p0 = Vector((math.cos(a) * 0.203, Y + math.sin(a) * 0.203, 0.004)); p1 = Vector((0, Y, top)); d = p1 - p0; n = 26; o = rod(f'ch{i}', tuple(p0), tuple(p1), 0.0032, k, lo=3, side=8); LOW[o.name]; 
        for j in range(n): q = p0 + d * (j + 0.5) / n; onto(place(torus(f'l{i}{j}', 0.0045, 0.0014, k, seg=12, side=6), tuple(q), (90, 0, math.degrees(a) + (90 if j % 2 else 0)), (1, 1, 1)))
    torus('ring', 0.012, 0.0028, k, (0, Y, top + 0.012), (90, 0, 90), lo=(8, 3)); slab('plate', [(-0.014, 0.14), (0.014, 0.14), (0.014, 0.44), (0, 0.455), (-0.014, 0.44)], 0.006, k, (0, -0.003, 0), lo=0); screws('ps', [(0, -0.0065, z) for z in (0.17, 0.41)], 0.005)
    tube('bar', [(0, -0.004, 0.40), (0, -0.20, 0.40), (0, -0.305, 0.40), (0, -0.345, 0.385), (0, -0.340, 0.355), (0, -0.312, 0.352), (0, -0.300, 0.362)], 0.0065, k, 10, 4, 6, 2); tube('scroll', [(0, -0.006, 0.175), (0, -0.04, 0.20), (0, -0.09, 0.285), (0, -0.16, 0.355), (0, -0.235, 0.375), (0, -0.262, 0.345), (0, -0.236, 0.322), (0, -0.214, 0.338)], 0.0055, k, 10, 4, 5, 2); tube('curl', [(0, -0.006, 0.385), (0, -0.035, 0.36), (0, -0.05, 0.325), (0, -0.036, 0.30), (0, -0.018, 0.312)], 0.005, k, 8, 3, 5, 2)
@thing('out-caddy', set='tewkes', tex=128, tris=330, view=(30, 18), cage=0.012)
def caddy():
    """the green compost caddy: ribbed, a locking lid on a hinge, a drop handle"""
    g = mat('grn', make=lambda n: dict(col=n.mix(n.mix('#2c5f30', '#244f28', n.map(n.noise(0.05, 3), 0.4, 0.6)), '#8a8468', n.add(n.mul(n.map(n.xyz()[2], 0.05, 0.0), 0.35), n.mul(n.map(n.noise(0.03, 5), 0.6, 0.8), 0.25))), gloss=0.4, bump=n.bump(n.noise(0.002, 2), 0.0001))); d = mat('grnd', '#1c4021', 0.4)
    loft('body', [(0, 0.098, 0.092, 0.03), (0.012, 0.104, 0.098, 0.034), (0.25, 0.130, 0.120, 0.04), (0.262, 0.138, 0.128, 0.042), (0.272, 0.138, 0.128, 0.042)], g, 8, 2, [0, 2, 4], caps=(1, 1)); [onto(box(f'rib{i}{s}', (0.004, 0.006, 0.20), g, (-0.066 + i * 0.033, s * (0.108 if True else 0), 0.135), (s * -5, 0, 0), r=0.0015)) for i in range(5) for s in (-1, 1)]
    loft('lid', [(0.272, 0.140, 0.130, 0.042), (0.290, 0.140, 0.130, 0.042), (0.302, 0.128, 0.118, 0.04), (0.306, 0.09, 0.08, 0.03)], d, 8, 2, caps=(0, 1)); box('lip', (0.07, 0.022, 0.022), d, (0, -0.136, 0.28), r=0.006, lo=0); box('hinge', (0.12, 0.018, 0.022), d, (0, 0.132, 0.272), r=0.006, lo=0)
    tube('bail', [(-0.140, 0, 0.255), (-0.150, -0.045, 0.262), (-0.135, -0.128, 0.225), (-0.07, -0.150, 0.198), (0.07, -0.150, 0.198), (0.135, -0.128, 0.225), (0.150, -0.045, 0.262), (0.140, 0, 0.255)], [0.006, 0.006, 0.006, 0.009, 0.009, 0.006, 0.006, 0.006], d, 10, 5, 5, 1); [place(cyl(f'pv{s}', 0.012, 0.012, 0.012, d, lo=8), (s * 0.132, 0, 0.255), (0, 90 * s, 0)) for s in (-1, 1)]
    onto(place(slab('leafy', [(0, -0.030), (0.024, -0.006), (0.018, 0.022), (0, 0.034), (-0.018, 0.022), (-0.024, -0.006)], 0.003, mat('cream', '#e6e2c8', 0.35), (0, 0, 0), bevel=0.001), (0, -0.117, 0.16), (-5, 0, 0)))


if __name__ == '__main__': make()
