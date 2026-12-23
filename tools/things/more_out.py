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
    return mat(name, make=lambda n: (lambda z, q, h: dict(col=n.mix(n.mix(n.mix(a, b, n.map(z, 0.35, 0.65)), '#c9a68c', n.map(q, 0.5, 0.8, 0, 0.35)), '#4c5230', n.mul(n.map(h, 0.10, 0.0), n.map(q, 0.35, 0.6, 0, 0.6))), gloss=0.12, bump=n.bump(n.noise(0.006, 4), 0.0006)))(n.noise(0.03, 4), n.noise(0.05, 5), n.xyz()[2]))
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
    p = mat('grp', make=lambda n: dict(col=n.mix(n.mix('#e6e2d5', '#dbd6c8', n.map(n.noise(0.09, 4), 0.4, 0.7)), '#6a6456', n.add(n.mul(n.map(ao(n, 0.015), 0.3, 0.9, 1, 0), 0.6), n.mul(n.map(n.xyz()[2], 0.06, 0.0), 0.3))), gloss=0.4)); box('frame', (0.44, 0.030, 0.50), p, (0, -0.015, 0.25), r=0.008, lo=0); box('door', (0.385, 0.016, 0.445), p, (0, -0.036, 0.25), r=0.006, lo=0)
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
    w = mat('wh', make=lambda n: dict(col=n.mix(n.mix('#f1efe8', '#e7e4da', n.map(n.noise(0.05, 4), 0.4, 0.7)), '#7a7358', n.add(n.mul(n.map(ao(n, 0.02), 0.3, 0.9, 1, 0), 0.5), n.mul(n.map(n.xyz()[2], 0.05, 0.0), 0.45))), gloss=0.45)); loft('body', [(0, 0.120, 0.120, 0.006), (0.215, 0.136, 0.136, 0.006)], w, 4, 0, caps=(1, 0)); loft('rim', [(0.205, 0.146, 0.146, 0.006), (0.240, 0.147, 0.147, 0.006)], w, 4, 0, caps=(1, 0)); loft('in', [(0.24, 0.147, 0.147, 0.004), (0.241, 0.134, 0.134, 0.004), (0.20, 0.130, 0.130, 0.004)], w, 2, 0, caps=(0, 0))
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



def sub(o, q):
    """q, not what the shape made for itself, is o's light version"""
    old = LOW.get(o.name)
    if old is not None and not isinstance(old, str): LOW.pop(old.name, None); bpy.data.objects.remove(old)
    if not q.data.materials or q.data.materials[0] is None: q.data.materials.clear(); [q.data.materials.append(m) for m in o.data.materials[:1]]
    LOW.pop(q.name, None); LOW[o.name] = q; return o
def nobacks(y=-0.012):
    """the faces flat against the wall, that nobody ever sees, taken off, so they don't use up any of the picture"""
    for o in [o for o in bpy.context.scene.collection.objects if o.type == 'MESH']:
        if LOW.get(o.name) in (None, 'none') and o not in LOW.values(): continue
        b = bmesh.new(); b.from_mesh(o.data); b.normal_update(); F = [f for f in b.faces if f.normal.y > 0.95 and f.calc_center_median().y > y]
        if F and len(F) < len(b.faces): bmesh.ops.delete(b, geom=F, context='FACES'); b.to_mesh(o.data)
        b.free()


# ------------------------------------------------------------------ gates and doors
BOARD = lambda name, col, gap='#0c0c0d', gloss=0.25: mat(name, make=lambda n: (lambda g, f, z: dict(col=n.mix(n.mix(n.mix(col, gap, n.map(g, 0.35, 0.65, 0, 0.35)), '#77705f', n.mul(n.map(z, 0.55, 0.8), 0.18)), gap, n.mul(n.map(ao(n, 0.008), 0.3, 0.9, 1, 0), 0.7)), gloss=gloss, bump=n.bump(n.add(n.mul(g, 0.5), n.mul(f, 0.5)), 0.0005)))(*(lambda at: (n.noise(0.012, 5, 0.6, at=at, distort=0.8), n.noise(0.003, 3, at=at)))(n.vec(n.xyz()[0], n.xyz()[1], n.mul(n.xyz()[2], 0.05))), n.noise(0.1, 4)))
def boards(nm, x0, x1, z0, z1, n, t, m, y=0.0, v=0.004):
    """close boards, a shadow gap between each: baked on to one flat leaf"""
    w = (x1 - x0) / n; same(box(nm, (x1 - x0 - 0.004, t - 0.004, z1 - z0 - 0.004), m, ((x0 + x1) / 2, y, (z0 + z1) / 2))); LOW.pop(nm); q = same(box(nm + '_lo', (x1 - x0, t, z1 - z0), m, ((x0 + x1) / 2, y, (z0 + z1) / 2))); LOW.pop(nm + '_lo'); LOW[nm] = q
    for i in range(n): onto(box(f'{nm}{i}', (w - v, t + random.uniform(-0.0006, 0.0006), z1 - z0), m, (x0 + w * (i + 0.5), y, (z0 + z1) / 2), r=0.0025, seg=2))
def strap(nm, x, z, L, y, m, s=-1, d=1, h=0.045):
    """a long black strap hinge, tapering to a spear, bolted on. x: its hinge end; s: which face (-1 the front), d: which way it runs"""
    P = [(0, -h / 2), (L * 0.80, -h * 0.30), (L * 0.84, -h * 0.55), (L * 0.93, -h * 0.30), (L, 0), (L * 0.93, h * 0.30), (L * 0.84, h * 0.55), (L * 0.80, h * 0.30), (0, h / 2)]; o = slab(nm, [(q[0] * d, q[1]) for q in (P if d > 0 else P[::-1])], 0.006, m, (x, y + s * 0.003, z), lo=0); [onto(ball(f'{nm}b{i}', 0.0075, m, (x + d * L * f, y + s * 0.0065, z), (1, 0.45, 1), sub=2)) for i, f in enumerate((0.14, 0.42, 0.70))]; return o
@thing('out-gate', set='tewkes', tex=384, tris=420, origin=(0, 0, 0), view=(25, 8), cage=0.012)
def gate():
    """GRANDAD'S BIG WHITE DOOR, as he built it: white boards both sides, three ledges each side, black strap hinges, a black latch and handle. (nought: the hinge edge, at its foot, the middle of its thickness)"""
    w, h, t = 1.98, 2.10, 0.075; wh = mat('white', make=lambda n: (lambda f, z, a: dict(col=n.mix(n.mix(n.mix('#f0f1ef', '#e9ebe8', n.map(z, 0.4, 0.7)), '#8d8a7c', n.mul(a, 0.35)), '#7c7a68', n.mul(n.map(n.xyz()[2], 0.10, 0.0), n.map(z, 0.35, 0.65, 0.1, 0.5))), gloss=0.4, bump=n.bump(f, 0.00025)))(n.noise(0.006, 4, at=n.vec(n.xyz()[0], n.xyz()[1], n.mul(n.xyz()[2], 0.06))), n.noise(0.12, 4), n.map(ao(n, 0.012), 0.3, 0.9, 1, 0))); k = IRON()
    boards('leaf', 0, w, 0, h, 15, t, wh, v=0.010)
    for s in (-1, 1):
        for i, z in enumerate((0.35, h / 2, h - 0.35)): box(f'ledge{s}{i}', (w - 0.07, 0.022, 0.095), wh, (w / 2, s * (t / 2 + 0.010), z), r=0.007, lo=0); screws(f'sc{s}{i}', [(0.10 + j * 0.198, s * (t / 2 + 0.0215), z + (0.022 if j % 2 else -0.022)) for j in range(10)], 0.0045)
        for i, z in enumerate((0.47, h - 0.23)): strap(f'st{s}{i}', 0.0, z, 0.62, s * t / 2, k, s)
        box(f'plate{s}', (0.052, 0.008, 0.20), k, (w - 0.115, s * (t / 2 + 0.004), 1.05), r=0.003, lo=0); y = s * (t / 2 + 0.05); tube(f'pull{s}', [(w - 0.115, s * t / 2, 1.125), (w - 0.115, y, 1.115), (w - 0.115, y, 0.985), (w - 0.115, s * t / 2, 0.975)], 0.0095, k, 12, 6, 6, 2); torus(f'rose{s}', 0.0165, 0.005, k, (w - 0.115, s * (t / 2 + 0.008), 0.930), (90, 0, 0), lo=(8, 3)); onto(torus(f'key{s}', 0.004, 0.0015, k, (w - 0.115, s * (t / 2 + 0.009), 0.930), (90, 0, 0)))
        box(f'bolt{s}', (0.17, 0.010, 0.042), k, (w - 0.095, s * (t / 2 + 0.005), 1.33), r=0.003, lo=0); rod(f'shoot{s}', (w - 0.17, s * (t / 2 + 0.014), 1.33), (w + 0.004, s * (t / 2 + 0.014), 1.33), 0.007, steel('zinc'), lo=6); rod(f'knob{s}', (w - 0.13, s * (t / 2 + 0.014), 1.33), (w - 0.13, s * (t / 2 + 0.036), 1.322), 0.005, steel('zinc'), lo=5); [onto(box(f'keep{s}{x}', (0.012, 0.022, 0.04), k, (w - x, s * (t / 2 + 0.010), 1.33), r=0.003)) for x in (0.035, 0.155)]
    [place(cyl(f'pin{i}', 0.011, 0.011, 0.065, k, lo=6), (0.0, 0, z - 0.032)) for i, z in enumerate((0.47, h - 0.23))]
@thing('out-sheddoor', set='tewkes', tex=192, tris=300, origin=(0, 0, 0), view=(25, 8), cage=0.012)
def sheddoor():
    """the wood shed's door: black boards, two T hinges, a pull handle and a hasp outside; ledges and a brace inside. (nought: its hinge edge, at its foot)"""
    w, h, t = 0.968, 1.85, 0.030; bk = BOARD('blk', '#232326'); k = paint('ironB', '#0f0f10', 0.5, '#5a4636', 0.35); z_ = steel('zinc'); boards('leaf', 0, w, 0, h, 7, t, bk)
    for i, z in enumerate((0.30, 1.52)): strap(f't{i}', 0.012, z, 0.40, -t / 2, k, -1, 1, 0.05); box(f'tp{i}', (0.026, 0.007, 0.13), k, (0.0, -t / 2 - 0.0035, z), r=0.002, lo=0)
    tube('pull', [(w - 0.09, -t / 2, 1.09), (w - 0.09, -t / 2 - 0.036, 1.075), (w - 0.09, -t / 2 - 0.036, 0.945), (w - 0.09, -t / 2, 0.93)], 0.0075, z_, 12, 5, 6, 2); [onto(box(f'pl{z}', (0.028, 0.004, 0.036), z_, (w - 0.09, -t / 2 - 0.002, z), r=0.0015)) for z in (1.10, 0.92)]
    box('hasp', (0.125, 0.006, 0.034), z_, (w - 0.055, -t / 2 - 0.003, 1.24), r=0.002, lo=0); onto(box('slot', (0.028, 0.003, 0.010), mat('dk', '#1a1a1a', 0.2), (w - 0.022, -t / 2 - 0.006, 1.24))); torus('staple', 0.011, 0.0035, z_, (w - 0.022, -t / 2 - 0.010, 1.24), (0, 90, 0), lo=(8, 3))
    for i, z in enumerate((0.30, 0.95, 1.52)): box(f'l{i}', (w - 0.10, 0.022, 0.085), bk, (w / 2, t / 2 + 0.010, z), r=0.005, lo=0)
    for i, (a, b) in enumerate(((0.345, 0.905), (0.995, 1.475))): L = math.hypot(w - 0.22, b - a); box(f'br{i}', (L, 0.021, 0.075), bk, (w / 2, t / 2 + 0.0095, (a + b) / 2), (0, -math.degrees(math.atan2(b - a, w - 0.22)), 0), r=0.004, lo=0)
@thing('out-sidegate', set='tewkes', tex=192, tris=300, view=(25, 8), cage=0.012)
def sidegate():
    """the tall black side gate, close boarded: ledged and braced on this face, tee hinges at the left, a ring latch and a bolt at the right"""
    w, h, t = 1.617, 1.80, 0.034; bk = BOARD('blk', '#202022'); k = paint('ironB', '#0f0f10', 0.5, '#5a4636', 0.35); boards('leaf', -w / 2, w / 2, 0, h, 12, t, bk)
    for i, z in enumerate((0.20, 0.90, 1.60)): box(f'l{i}', (w - 0.08, 0.026, 0.10), bk, (0, -t / 2 - 0.012, z), r=0.006, lo=0); screws(f's{i}', [(-w / 2 + 0.067 + j * 0.1347, -t / 2 - 0.0255, z + (0.022 if j % 2 else -0.022)) for j in range(12)], 0.004)
    for i, (a, b) in enumerate(((0.25, 0.85), (0.95, 1.55))): L = math.hypot(w - 0.16, b - a) - 0.05; box(f'br{i}', (L, 0.025, 0.09), bk, (0, -t / 2 - 0.0115, (a + b) / 2), (0, -math.degrees(math.atan2(b - a, w - 0.16)), 0), r=0.005, lo=0)
    for i, z in enumerate((0.20, 1.60)): strap(f't{i}', -w / 2 - 0.01, z, 0.46, -t / 2 - 0.025, k, -1, 1, 0.055)
    box('lp', (0.05, 0.006, 0.12), k, (w / 2 - 0.075, -t / 2 - 0.003, 1.08), r=0.002, lo=0); torus('ring', 0.038, 0.006, k, (w / 2 - 0.075, -t / 2 - 0.016, 1.045), (90, 0, 0), lo=(12, 4)); rod('bar', (w / 2 - 0.19, -t / 2 - 0.012, 1.10), (w / 2 + 0.02, -t / 2 - 0.012, 1.10), 0.008, k, lo=5, flat=0.6); box('bp', (0.20, 0.006, 0.045), k, (w / 2 - 0.12, -t / 2 - 0.003, 1.36), r=0.002, lo=0); rod('bs', (w / 2 - 0.22, -t / 2 - 0.013, 1.36), (w / 2 + 0.004, -t / 2 - 0.013, 1.36), 0.0075, steel('zinc'), lo=6)
@thing('out-mshed-doors', set='tewkes', tex=192, tris=240, view=(25, 8), cage=0.012)
def msheddoors():
    """the metal shed's pair of sliding doors: ribbed white steel in a frame, their track and rail, black finger pulls and a padlock"""
    w, h = 1.21, 1.76; wh = mat('steelw', make=lambda n: dict(col=n.mix(n.mix(n.mix('#e8eae5', '#e1e3dd', n.map(n.noise(0.1, 4), 0.4, 0.7)), '#8a5a3a', n.mul(n.map(n.noise(0.02, 5), 0.62, 0.75), n.map(n.xyz()[2], 0.35, 0.0, 0.05, 0.8))), '#5e5a4c', n.mul(n.map(ao(n, 0.015), 0.3, 0.9, 1, 0), 0.6)), gloss=0.45)); g = paint('grnP', '#2f6a4a', 0.5)
    box('head', (w + 0.10, 0.045, 0.055), wh, (0, 0.0, h - 0.02), r=0.005, lo=0); box('sill', (w + 0.10, 0.045, 0.030), wh, (0, 0.0, 0.015), r=0.004, lo=0)
    for s in (-1, 1):
        x = s * w / 4; y = 0.006 if s < 0 else -0.004; box(f'd{s}', (w / 2 + 0.012, 0.012, h - 0.07), wh, (x, y, h / 2 - 0.005), r=0.002, lo=0)
        for i in range(7): onto(box(f'rib{s}{i}', (0.036, 0.012, h - 0.22), wh, (x + (i - 3) * 0.074, y - 0.006, h / 2 - 0.005), r=0.005))
        for z in (0.055, h - 0.075): onto(box(f'rl{s}{z}', (w / 2 + 0.006, 0.014, 0.05), wh, (x, y - 0.003, z), r=0.003))
        onto(box(f'mid{s}', (w / 2 + 0.006, 0.014, 0.06), wh, (x, y - 0.004, 0.92), r=0.003)); box(f'pull{s}', (0.030, 0.014, 0.13), mat('blkp', '#1c1c1e', 0.4), (s * 0.052, y - 0.012, 0.99), r=0.004, lo=0); onto(box(f'dip{s}', (0.016, 0.004, 0.10), mat('blkd', '#060606', 0.2), (s * 0.052, y - 0.0195, 0.99), r=0.002))
    br = steel('brass', '#b8923e', 0.6); box('hasp', (0.075, 0.005, 0.026), steel('zinc'), (0, -0.022, 0.86), r=0.001, lo=0); box('lock', (0.030, 0.015, 0.027), br, (0.012, -0.030, 0.825), r=0.003, lo=0); tube('shk', [(0.003, -0.030, 0.836), (0.003, -0.030, 0.855), (0.012, -0.030, 0.864), (0.021, -0.030, 0.855), (0.021, -0.030, 0.836)], 0.0028, steel('zinc'), 10, 4, 4, 1)


# ------------------------------------------------------------------ Grandad's shed
OAK = lambda along='X': wood('bench' + along, '#a9834f', '#8a6638', along, 0.22, wear=0.5, dirt='#3a2614', knots=0.6, lift='#b9a27c')
@thing('out-bench', set='tewkes', tex=256, tris=900, view=(28, 28), cage=0.02)
def bench():
    """Grandad's workbench: a thick planked top with years of work on it, a blue vice, and under it his offcuts, a crate and a tin of odds and ends. (0.9 m to its top)"""
    W, D, H = 2.145, 0.66, 0.90; t = mat('top', make=lambda n: (lambda g, f, z, v: dict(col=n.mix(n.mix(n.mix(n.mix('#b08a56', '#8a6638', n.map(g, 0.36, 0.64)), '#4a3018', n.mul(n.map(f, 0.55, 0.72), 0.45)), '#2f2318', n.mul(n.map(z, 0.58, 0.72), 0.5)), '#d6d0bd', n.mul(n.map(v, 0.02, 0.035, 1, 0), 0.55)), gloss=0.25, bump=n.bump(n.add(n.mul(g, 0.4), n.mul(f, 0.6)), 0.0009)))(n.noise(0.016, 5, at=n.vec(n.mul(n.xyz()[0], 0.05), n.xyz()[1], n.xyz()[2]), distort=0.9), n.noise(0.004, 3, at=n.vec(n.mul(n.xyz()[0], 0.05), n.xyz()[1], n.xyz()[2])), n.noise(0.06, 4), n.voronoi(0.13))); o = OAK(); z_ = OAK('Z'); y_ = OAK('Y')
    b = same(box('top_lo', (W, D, 0.055), t, (0, 0, H - 0.0275))); LOW.pop('top_lo'); box('topc', (W - 0.008, D - 0.012, 0.045), t, (0, 0, H - 0.0275)); LOW['topc'] = b
    for i in range(4): onto(box(f'pl{i}', (W, D / 4 - 0.004, 0.055), t, (0, -D / 2 + D / 4 * (i + 0.5), H - 0.0275), r=0.004))
    for i in range(7): a = random.uniform(-0.5, 0.5); onto(box(f'cut{i}', (0.0018, random.uniform(0.05, 0.16), 0.004), mat('cutd', '#3a2716', 0.1), (random.uniform(-0.4, 0.95), -D / 2 + random.uniform(0.05, 0.18), H), (0, 0, math.degrees(a) * 0.3)))
    for sx in (-1, 1):
        for sy in (-1, 1): box(f'leg{sx}{sy}', (0.075, 0.075, H - 0.055), z_, (sx * (W / 2 - 0.06), sy * (D / 2 - 0.055), (H - 0.055) / 2), r=0.005, lo=0)
        box(f'cr{sx}', (0.04, D - 0.18, 0.09), y_, (sx * (W / 2 - 0.06), 0, H - 0.12), r=0.004, lo=0)
    box('apron', (W - 0.02, 0.028, 0.115), o, (0, -D / 2 + 0.028, H - 0.115), r=0.004, lo=0); box('shelf', (W - 0.06, D - 0.05, 0.024), o, (0, 0, 0.25), r=0.003, lo=0); box('rail', (W - 0.10, 0.03, 0.06), o, (0, -D / 2 + 0.03, 0.225), r=0.003, lo=0)
    # the vice (blue, bolted under the front edge at the left)
    bl = paint('blue', '#2a5d92', 0.55, '#241f1a', 0.5); st = steel('steelV', '#a9adb1', 0.55); vx, vy = -W / 2 + 0.17, -D / 2; box('jawb', (0.20, 0.035, 0.105), bl, (vx, vy - 0.010, H - 0.045), r=0.006, lo=0); box('jawf', (0.20, 0.030, 0.105), bl, (vx, vy - 0.085, H - 0.045), r=0.008, lo=0); loft('boss', [(vy, 0, 0, 0)] and [(0, 0.032, 0.032, 0.012), (0.05, 0.026, 0.026, 0.012)], bl, 4, 1); place(bpy.data.objects['boss'], (vx, vy - 0.10, H - 0.105), (90, 0, 0)); [box(f'jw{y}', (0.17, 0.012, 0.028), OAK(), (vx, y, H - 0.008), lo=0) for y in (vy - 0.033, vy - 0.064)]
    for s in (-1, 1): rod(f'gd{s}', (vx + s * 0.055, vy + 0.02, H - 0.10), (vx + s * 0.055, vy - 0.08, H - 0.10), 0.0085, st, lo=6)
    rod('screw', (vx, vy + 0.05, H - 0.105), (vx, vy - 0.185, H - 0.105), 0.0125, st, lo=7); ball('hub', 0.021, st, (vx, vy - 0.182, H - 0.105), lo=1); rod('tommy', (vx - 0.085, vy - 0.182, H - 0.150), (vx + 0.085, vy - 0.182, H - 0.060), 0.0065, st, lo=5); [ball(f'tk{s}', 0.0105, st, (vx + s * 0.085, vy - 0.182, H - 0.105 + s * 0.045), lo=1) for s in (-1, 1)]
    onto(place(text('rec', 'RECORD', 0.022, 0.001, bl), (vx, vy - 0.1005, H - 0.040)))
    # on the shelf: offcuts, a crate, a biscuit tin of screws, a folded dust sheet
    for i, (x, y, z, L, w, h, r) in enumerate(((0.62, 0.05, 0.285, 0.72, 0.09, 0.045, 3), (0.66, -0.06, 0.281, 0.60, 0.07, 0.038, -4), (0.58, 0.16, 0.287, 0.80, 0.10, 0.05, 1), (0.64, 0.02, 0.328, 0.52, 0.075, 0.036, 8), (0.60, 0.14, 0.333, 0.44, 0.06, 0.040, -6))): box(f'off{i}', (L, w, h), wood(f'deal{i % 3}', ('#c9a874', '#b88f58', '#d2b88c')[i % 3], ('#b08a52', '#9a7340', '#bda070')[i % 3], 'X', 0.15), (x, y, z), (0, 0, r), r=0.002, lo=0)
    cx, cy = -0.12, 0.02; d_ = wood('crate', '#b99463', '#9a7546', 'X', 0.15, knots=0.5)
    for i in range(3): z = 0.262 + 0.04 + i * 0.082; [box(f'cs{i}{s}', (0.46, 0.011, 0.070), d_, (cx, cy + s * 0.155, z), lo=0) for s in (-1, 1)]; [box(f'ce{i}{s}', (0.011, 0.30, 0.070), wood('crateY', '#b99463', '#9a7546', 'Y', 0.15), (cx + s * 0.225, cy, z), lo=0) for s in (-1, 1)]
    box('cb', (0.44, 0.30, 0.01), d_, (cx, cy, 0.268)); sh = mat('sheet', make=lambda n: dict(col=n.mix('#d9d2c0', '#b8b09a', n.noise(0.03, 4)), gloss=0.05, bump=n.bump(n.noise(0.03, 4), 0.012))); b = box('cloth', (0.41, 0.27, 0.16), sh, (cx, cy, 0.42), r=0.05, seg=5, lo=1); puff(b, lambda P, K: (noise(P, 0.07, 3) - 0.5) * 0.05)
    place(lathe('tin', [(0.095, 0), (0.095, 0.075), (0.099, 0.077), (0.099, 0.10), (0.095, 0.103), (0, 0.103)], mat('tinr', make=lambda n: dict(col=n.mix('#8c1f24', '#c9a24a', n.map(n.wave(0.05, 'Z'), 0.45, 0.55)), gloss=0.55)), 40, 12), (-0.62, 0.02, 0.262))
@thing('out-pegtools', set='tewkes', tex=256, tris=900, origin=(0, 0, 0), view=(12, 6), cage=0.008)
def pegtools():
    """his tools on the pegboard, each on its hook, and the shelf over them on its brackets. (nought: the board's face, over the middle of the bench, level with the bench top)"""
    st = steel('blade', '#b4b9bd', 0.7); dk = steel('dark', '#4a4c50', 0.5); hk = steel('hook', '#8d9196', 0.6); ash = wood('ash', '#c29a62', '#a57c46', 'Z', 0.35); red = mat('red', '#b3221f', 0.55); Y = -0.016
    def hook(nm, x, z): onto(tube(nm, [(x, 0, z), (x, -0.026, z), (x, -0.030, z + 0.012)], 0.0024, hk, 8, 4, 4, 1))
    # the saw: a panel saw, its teeth down, a beech handle with a hole for the fingers
    x0, x1, z0, z1 = -0.985, -0.565, 0.565, 0.70; n = 44; teeth = [(x0 + (x1 - x0) * i / n + (0 if i % 2 else 0), z0 + (0.006 if i % 2 else 0)) for i in range(n + 1)]; o = slab('blade', teeth + [(x1, z1 - 0.005), (x0, z0 + 0.052)], 0.002, st, (0, Y, 0)); LOW.pop(o.name); LOW['blade'] = same(slab('blade_lo', [(x0, z0), (x1, z0), (x1, z1 - 0.005), (x0, z0 + 0.052)], 0.002, st, (0, Y, 0))); LOW.pop('blade_lo')
    H = [(-0.570, 0.555), (-0.525, 0.545), (-0.480, 0.565), (-0.465, 0.60), (-0.480, 0.64), (-0.465, 0.69), (-0.485, 0.715), (-0.540, 0.712), (-0.580, 0.705), (-0.595, 0.63)]; hh = curve(H + [H[0]], 4)[:-1]; hole = [(-0.525 + math.cos(a) * 0.017, 0.632 + math.sin(a) * 0.036) for a in [j / 14 * TAU for j in range(14)]]
    o = slab('sh', [q[:2] for q in hh], 0.022, wood('beech', '#b07a44', '#925f30', 'X', 0.4), (0, Y - 0.002, 0), bevel=0.005, holes=[hole[::-1]]); sub(o, slab('shL', H, 0.022, None, (0, Y - 0.002, 0), holes=[[hole[j] for j in (0, 3, 6, 8, 11)][::-1]])); screws('ss', [(-0.565, Y - 0.0135, 0.60), (-0.565, Y - 0.0135, 0.68)], 0.006, m=steel('brass', '#b08a45')); hook('hs', -0.585, 0.72)
    # the claw hammer
    hx = -0.3575; tube('hh', [(hx, Y, 0.500), (hx, Y, 0.56), (hx, Y, 0.70), (hx, Y, 0.815)], [0.0145, 0.0155, 0.0105, 0.011], ash, 16, 6, 4, 1, flat=0.75); rod('hd', (hx - 0.012, Y, 0.80), (hx + 0.052, Y, 0.80), 0.0125, dk, lo=7); rod('hf', (hx + 0.048, Y, 0.80), (hx + 0.066, Y, 0.80), 0.0165, st, lo=8); [tube(f'cl{s}', [(hx - 0.005, Y + s * 0.004, 0.802), (hx - 0.04, Y + s * 0.007, 0.808), (hx - 0.068, Y + s * 0.010, 0.784)], [0.011, 0.008, 0.003], dk, 10, 4, 5, 2) for s in (-1, 1)]; [hook(f'hk{s}', hx + s * 0.022, 0.782) for s in (-1, 1)]
    # four spanners, big to small
    for i in range(4):
        x, L, w = -0.1375 + i * 0.066, 0.200 - i * 0.022, 0.0115 - i * 0.0012; z = 0.62 - L / 2; o = rod(f'sp{i}', (x, Y, z + 0.012), (x, Y, z + L - 0.012), w * 0.60, st, lo=4, flat=0.45)
        torus(f'ring{i}', w * 0.92, w * 0.42, st, (x, Y, z), (90, 0, 0), lo=(8, 3)); a = [math.radians(q) for q in range(125, 416, 29)]; tube(f'jaw{i}', [(x + math.cos(q) * w * 1.05, Y, z + L + math.sin(q) * w * 1.05) for q in a], w * 0.42, st, 8, 3, 2, 1); hook(f'hp{i}', x, z + L - 0.006)
    # screwdrivers
    for i, c in enumerate(('#b3221f', '#e0b81c', '#2a62a8', '#2c7a38')): x = 0.1925 + i * 0.055; o = place(lathe(f'dr{i}', [(0, 0), (0.009, 0.002), (0.0125, 0.012), (0.0135, 0.055), (0.0115, 0.075), (0.0075, 0.088), (0.0095, 0.094), (0.0055, 0.10), (0, 0.10)], mat(f'dr{i}', c, 0.65), 24, 7), (x, Y, 0.752), (180, 0, 0)); [onto(rod(f'fl{i}{j}', (x + math.cos(j * TAU / 6) * 0.0125, Y + math.sin(j * TAU / 6) * 0.0125, 0.70), (x + math.cos(j * TAU / 6) * 0.0125, Y + math.sin(j * TAU / 6) * 0.0125, 0.735), 0.002, mat('blk', '#1a1a1a', 0.4))) for j in range(6)]; rod(f'sf{i}', (x, Y, 0.655), (x, Y, 0.555 + i * 0.008), 0.0032, st, lo=5); hook(f'hd{i}', x, 0.665)
    # the pliers: only their outline, on the board (PLIERS: WHO HAS THEM?), and their hook
    hook('hl', 0.5775, 0.703)
    # the shelf for his jars
    w = OAK(); box('shelf', (1.92, 0.198, 0.022), w, (0, -0.099 + 0.008, 0.97), r=0.003, lo=0)
    for x in (-0.80, 0, 0.80): box(f'bv{x}', (0.022, 0.006, 0.16), dk, (x, -0.003, 0.875)); box(f'bh{x}', (0.022, 0.15, 0.005), dk, (x, -0.075, 0.9565)); tube(f'bc{x}', [(x, -0.004, 0.82), (x, -0.06, 0.868), (x, -0.125, 0.955)], 0.006, dk, 8, 4, 5, 2, flat=0.6)
@thing('out-ladder', set='tewkes', tex=192, tris=520, view=(-60, 12), cage=0.015)
def ladder():
    """the aluminium stepladder, folded, leaning on the shed wall: ribbed treads, a blue top cap, blue feet, the stay strap. (it faces the front; it leans back)"""
    al = steel('alu', '#c3c8cc', 0.55); bl = mat('bl', '#2a62a8', 0.45); L = 1.62; W = 0.44
    for s in (-1, 1): box(f'st{s}', (0.022, 0.062, L), al, (s * W / 2, 0, L / 2 + 0.01), r=0.003, lo=0); box(f'bk{s}', (0.018, 0.028, L - 0.10), al, (s * (W / 2 - 0.045), 0.062, L / 2 - 0.03), r=0.003, lo=0); box(f'ft{s}', (0.032, 0.076, 0.045), bl, (s * W / 2, 0, 0.022), r=0.006, lo=0); box(f'fb{s}', (0.026, 0.038, 0.035), bl, (s * (W / 2 - 0.045), 0.062, 0.018), r=0.005, lo=0)
    for i in range(1, 5):
        z = i * 0.32; box(f'tr{i}', (W - 0.02, 0.085, 0.026), al, (0, -0.010, z), (12, 0, 0), r=0.003, lo=0)
        for j in range(5): onto(place(box(f'rb{i}{j}', (W - 0.05, 0.004, 0.003), steel('rb', '#8c9094', 0.5), (0, 0, 0), r=0.001), (0, -0.044 + j * 0.017, z + 0.0065 + j * 0.0036 + 0.004), (12, 0, 0)))
        onto(box(f'lp{i}', (W - 0.03, 0.004, 0.006), bl, (0, -0.0525, z - 0.004)))
    for z in (0.45, 1.15): rod(f'x{z}', (-W / 2 + 0.045, 0.062, z), (W / 2 - 0.045, 0.062, z), 0.009, al, lo=5)
    box('cap', (W + 0.05, 0.135, 0.045), bl, (0, 0.028, L + 0.015), r=0.012, lo=0); onto(box('capl', (W - 0.05, 0.004, 0.026), mat('wl', '#e8e8e4', 0.4), (0, -0.040, L + 0.015), r=0.001)); tube('strap', [(-W / 2 + 0.01, -0.01, 0.80), (-W / 2 - 0.012, 0.03, 0.66), (-W / 2 + 0.03, 0.055, 0.78)], 0.006, mat('wb', '#d6a21c', 0.2), 8, 4, 5, 2, flat=0.25); a = math.radians(8.5)
    for o in everything(): warp(o, lambda P: np.stack([P[:, 0], P[:, 1] * math.cos(a) + P[:, 2] * math.sin(a), P[:, 2] * math.cos(a) - P[:, 1] * math.sin(a)], 1))
@thing('out-paints', set='tewkes', tex=256, tris=1000, view=(18, 24), cage=0.012)
def paints():
    """the tins by the shed door: creosote, two of white gloss (one dribbled, its brush across it), fence paint and undercoat"""
    m = steel('tin', '#b7bbbf', 0.6); fam = 'font-family="Archivo Black"'
    def tin(i, x, y, label, a, drip=None, r=0.088, h=0.19, open=False):
        lab = mat(f'l{i}', make=lambda n: dict(col=n.mix(n.img(svg(f'out-tin{i}', 1100, 380, label))[0], '#4a3a28', n.mul(n.map(n.noise(0.02, 4), 0.6, 0.8), 0.5)), gloss=0.45), texel=1.5); P = [(0, 0.004), (r - 0.006, 0.004), (r, 0.0), (r, 0.006), (r - 0.0015, 0.010)]; o = lathe(f't{i}', P, m, 48, 0); LOW[f't{i}'] = 'none'
        a_ = lathe(f'w{i}', [(r - 0.0015, 0.010), (r - 0.0015, h - 0.010)], lab, 48, 16, uv=True); b = lathe(f'r{i}', [(r - 0.0015, h - 0.010), (r, h - 0.006), (r, h), (r - 0.007, h), (r - 0.008, h - 0.006)] + ([(r - 0.018, h - 0.006), (r - 0.018, h - 0.030), (0, h - 0.030)] if open else [(r - 0.012, h - 0.005), (r - 0.018, h - 0.001), (0, h - 0.001)]), m, 48, 0); LOW[f'r{i}'] = lathe(f'r{i}_lo', [(r - 0.0015, h - 0.010), (r, h), (r - 0.012, h - 0.003), (0, h - (0.028 if open else 0.002))], m, 16, 0); LOW.pop(f'r{i}_lo', None)
        hd = tube(f'h{i}', [(r + 0.001, 0, h - 0.035), (r + 0.006, 0.03, h - 0.075), (r * 0.72, r * 0.80, h - 0.118), (0, r * 1.10, h - 0.13), (-r * 0.72, r * 0.80, h - 0.118), (-r - 0.006, 0.03, h - 0.075), (-r - 0.001, 0, h - 0.035)], 0.0022, m, 8, 3, 5, 1); ears = [onto(ball(f'e{i}{s}', 0.009, m, (s * r, 0, h - 0.035), (0.5, 1, 1), sub=2)) for s in (-1, 1)]
        L = [o, a_, b, hd, *ears]
        if drip:
            pm = mat(f'p{i}', drip, 0.6); 
            for j in range(5): b_ = random.uniform(-0.9, 0.9); l = random.uniform(0.012, 0.045); L.append(onto(tube(f'dr{i}{j}', [(math.sin(b_) * (r + 0.0005), -math.cos(b_) * (r + 0.0005), h - 0.002), (math.sin(b_) * (r + 0.0015), -math.cos(b_) * (r + 0.0015), h - l * 0.6), (math.sin(b_) * (r + 0.001), -math.cos(b_) * (r + 0.001), h - l)], [0.005, 0.003, 0.0042], pm, 8, 4, 5, 2)))
            if open: L.append(cyl(f'pt{i}', r - 0.018, r - 0.018, 0.001, pm, (0, 0, h - 0.031), lo=0)); LOW[f'pt{i}'] = 'none'; L.append(onto(torus(f'rr{i}', r - 0.006, 0.0028, pm, (0, 0, h))))
        for q in L: place(q, (x, y, 0), (0, 0, a))
    T = lambda bg, fg, a, b, c, d='': f'<rect width="1100" height="380" fill="{bg}"/><rect x="365" y="26" width="370" height="328" rx="18" fill="{c}"/>{d}<text x="550" y="190" text-anchor="middle" {fam} font-size="{a[1]}" fill="{fg}">{a[0]}</text><text x="550" y="262" text-anchor="middle" font-family="Oswald" font-size="38" fill="{fg}">{b}</text><text x="550" y="322" text-anchor="middle" font-family="Oswald" font-size="30" fill="{fg}">2.5 LITRES</text>'
    tin(0, 0.385, -0.03, T('#5a3a1a', '#ffd84a', ('CREOSOTE', 58), 'FOR SHEDS AND FENCES', '#3f270f'), 0, '#2c1a0c'); tin(1, 0.145, 0.03, T('#f2f0ea', '#1c4f8f', ('GLOSS', 88), 'BRILLIANT WHITE', '#ffffff', '<rect x="365" y="26" width="370" height="52" fill="#1c4f8f"/>'), -14, '#f6f5f0', open=True); tin(2, 0.33, 0.185, T('#2e5a3a', '#f4f0dc', ('FENCE', 88), 'COUNTRY GREEN', '#1f4429'), 25); tin(3, -0.385, -0.02, T('#6b3f1e', '#f4e6c8', ('STAIN', 88), 'DARK OAK', '#4c2a12'), 12, '#3c1f0c'); tin(4, -0.14, 0.05, T('#e9e7e0', '#555', ('UNDERCOAT', 53), 'WHITE', '#ffffff'), -30, '#eceae2')
    # the brush across the open tin
    bz = 0.196; wd = mat('bh', '#b3202a', 0.6); tube('bh', [(0.03, 0.055, bz + 0.004), (0.09, 0.038, bz + 0.004), (0.15, 0.022, bz + 0.004)], [0.0055, 0.0095, 0.012], wd, 12, 5, 5, 1, flat=0.6); box('fer', (0.030, 0.046, 0.014), m, (0.168, 0.017, bz + 0.005), (0, 0, -15), r=0.003, lo=0); br = box('bris', (0.050, 0.044, 0.012), mat('bris', make=lambda n: dict(col=n.mix('#f3f1ea', '#4a3626', n.map(n.noise(0.002, 2, at=n.vec(n.mul(n.xyz()[0], 0.1), n.xyz()[1], n.xyz()[2])), 0.45, 0.6, 0, 0.5)), gloss=0.3)), (0.205, 0.007, bz + 0.005), (0, 0, -15), r=0.004, lo=0)
@thing('out-radio', set='tewkes', tex=128, tris=330, view=(25, 14), cage=0.008)
def radio():
    """his old wooden transistor radio: a cloth grille, the tuning dial, two brass knobs, a strap handle, its aerial up"""
    w = wood('teak', '#7a4a28', '#5c3318', 'X', 0.55); br = steel('brass', '#b8923e', 0.65); s0 = 0.006; [box(f'ft{s}', (0.030, 0.070, 0.008), mat('rub', '#1a1a1a', 0.2), (s * 0.085, 0, 0.004), lo=0) for s in (-1, 1)]
    box('case', (0.230, 0.085, 0.130), w, (0, 0, s0 + 0.065), r=0.012, lo=1); box('face', (0.212, 0.004, 0.112), mat('cream', '#d8cba6', 0.35), (0, -0.0425, s0 + 0.065), r=0.0015, lo=0)
    gr = mat('grille', make=lambda n: (lambda a, b: dict(col=n.mix('#b59a62', '#4f3b22', n.map(n.mul(a, b), 0.2, 0.5, 1, 0)), gloss=0.1, bump=n.bump(n.mul(a, b), 0.001)))(n.wave(0.003, 'X'), n.wave(0.003, 'Z'))); onto(slab('gr', [(-0.098, 0.018), (0.028, 0.018), (0.028, 0.112), (-0.098, 0.112)], 0.003, gr, (0, -0.045, s0), bevel=0.0012))
    dial = svg('out-dial', 600, 420, '<rect width="600" height="420" rx="30" fill="#f2e6b8"/>' + ''.join(f'<rect x="{40 + i * 40}" y="120" width="5" height="{60 if i % 2 else 34}" fill="#5a3a1a"/>' for i in range(14)) + '<text x="300" y="80" text-anchor="middle" font-family="Oswald" font-size="58" fill="#7a1a1a">MW  LW</text><rect x="356" y="110" width="9" height="180" fill="#c62828"/><text x="300" y="350" text-anchor="middle" font-family="Playfair Display" font-size="76" fill="#3a2410">Rover</text>'); onto(slab('dial', [(0.040, 0.062), (0.098, 0.062), (0.098, 0.108), (0.040, 0.108)], 0.004, mat('dial', make=lambda n: dict(col=n.img(dial)[0], gloss=0.7), texel=2), (0, -0.0455, s0), bevel=0.001))
    for x in (0.052, 0.086): place(lathe(f'kn{x}', [(0.0125, 0), (0.0125, 0.010), (0.010, 0.013), (0, 0.013)], br, 32, 8), (x, -0.044, s0 + 0.036), (90, 0, 0))
    tube('strap', [(-0.085, 0, s0 + 0.128), (-0.078, 0, s0 + 0.152), (0, 0, s0 + 0.160), (0.078, 0, s0 + 0.152), (0.085, 0, s0 + 0.128)], 0.0075, mat('lea', '#2a1c12', 0.35), 12, 4, 6, 2, flat=0.35); rod('aer', (0.098, 0.030, s0 + 0.125), (0.040, 0.034, s0 + 0.44), 0.0024, steel('chr', '#cfd3d6', 0.8), 0.0012, lo=3); ball('atip', 0.0045, steel('chr', '#cfd3d6', 0.8), (0.040, 0.034, s0 + 0.442), lo=1)
@thing('out-cookbox', set='tewkes', tex=256, tris=560, origin=(0, 0, 0), view=(20, 35), cage=0.012)
def cookbox():
    """Grandad's toolbox, its lid off (out-cookbox-lid goes on it): pressed red steel, R. COOK painted on by hand; in the tray his spanners, screwdrivers, a tape and a pencil"""
    r = paint('redbox', '#b01e24', 0.6, '#3a1210', 0.4); W, D, H = 0.495, 0.242, 0.200; t = 0.006; rf = paint('redfront', '#b01e24', 0.6, '#3a1210', 0.4); rf['texel'] = 1.9
    for s in (-1, 1): box(f'f{s}', (W, t, H), rf if s < 0 else r, (0, s * (D / 2 - t / 2), H / 2), r=0.002, lo=0); box(f'e{s}', (t, D - 2 * t, H), r, (s * (W / 2 - t / 2), 0, H / 2), r=0.001, lo=0); onto(box(f'be{s}', (W - 0.02, 0.004, 0.010), r, (0, s * (D / 2), 0.028), r=0.002)); onto(box(f'bt{s}', (W - 0.02, 0.004, 0.008), r, (0, s * (D / 2), H - 0.022), r=0.002))
    box('base', (W - 0.01, D - 0.01, 0.006), r, (0, 0, 0.004)); box('tray', (W - 0.014, D - 0.014, 0.004), paint('redd', '#7e1519', 0.45), (0, 0, 0.138)); o = onto(text('rc', 'R. COOK', 0.058, 0.0006, mat('pw', '#f4ecd8', 0.5), (0, -D / 2 - 0.0004, 0.098), font=None)); 
    st = steel('spn', '#b4b9bd', 0.65); z = 0.145
    for i in range(5): y = -0.078 + i * 0.032; L = 0.21 - i * 0.022; x = -0.09; rod(f'sp{i}', (x - L / 2 + 0.01, y, z), (x + L / 2 - 0.01, y, z), 0.0055, st, lo=4, flat=0.5); torus(f'sr{i}', 0.0095 - i * 0.0008, 0.0035, st, (x - L / 2, y, z), lo=(7, 3)); tube(f'sj{i}', [(x + L / 2 + math.cos(q) * 0.010, y + math.sin(q) * 0.010, z) for q in [math.radians(a) for a in range(40, 330, 40)]], 0.0036, st, 8, 3, 2, 1)
    for i, c in enumerate(('#b3221f', '#e0b81c', '#2a62a8')): place(lathe(f'dr{i}', [(0, 0), (0.011, 0.004), (0.012, 0.05), (0.007, 0.078), (0.009, 0.084), (0, 0.084)], mat(f'dc{i}', c, 0.65), 20, 6), (0.075 + i * 0.034, 0.075, z + 0.004), (90, 0, 0)); rod(f'ds{i}', (0.075 + i * 0.034, -0.005, z + 0.002), (0.075 + i * 0.034, -0.085, z), 0.003, st, lo=4)
    ye = mat('tapeY', '#e8b818', 0.5); box('tape', (0.070, 0.034, 0.066), ye, (0.205, -0.055, z + 0.034), r=0.012, lo=1); onto(place(cyl('tl', 0.022, 0.022, 0.002, mat('tbk', '#1d1d1f', 0.4)), (0.205, -0.0725, z + 0.036), (90, 0, 0))); rod('pen', (0.04, 0.100, z + 0.002), (0.21, 0.104, z + 0.002), 0.004, mat('pen', '#2f6b34', 0.4), lo=5)
@thing('out-cookbox-lid', set='tewkes', tex=96, tris=170, origin=(0, 0, 0), view=(20, 25), cage=0.01)
def cooklid():
    """its lid: nought is the middle of its back edge, where it's hinged"""
    r = paint('redbox', '#a21b21', 0.6, '#3a1210', 0.4); W, D = 0.505, 0.253; box('lid', (W, D, 0.032), r, (0, -D / 2, 0.016), r=0.007, lo=0); onto(box('pr', (W - 0.09, D - 0.08, 0.005), r, (0, -D / 2, 0.032), r=0.002)); z_ = steel('zinc')
    [box(f'hb{s}', (0.022, 0.030, 0.012), z_, (s * 0.085, -D / 2, 0.036), r=0.002, lo=0) for s in (-1, 1)]; tube('hd', [(-0.085, -D / 2, 0.036), (-0.080, -D / 2, 0.062), (0, -D / 2, 0.066), (0.080, -D / 2, 0.062), (0.085, -D / 2, 0.036)], 0.0075, mat('hdl', '#1c1c1e', 0.4), 12, 5, 6, 2); [box(f'la{s}', (0.034, 0.006, 0.046), z_, (s * 0.165, -D - 0.002, 0.004), r=0.002, lo=0) for s in (-1, 1)]



# ------------------------------------------------------------------ the log store
def ring(n0, face, dark, bark):
    """the sawn end of a log: its rings, its cracks, the bark round it"""
    R_ = random.Random(n0); b = f'<rect width="300" height="300" fill="{bark}"/><circle cx="150" cy="150" r="137" fill="{dark}"/><circle cx="150" cy="150" r="130" fill="{face}"/>'; cx, cy = 150 + R_.uniform(-16, 16), 150 + R_.uniform(-16, 16)
    for r in range(8, 128, 9): f = r / 128; b += f'<ellipse cx="{cx * (1 - f) + 150 * f:.1f}" cy="{cy * (1 - f) + 150 * f:.1f}" rx="{r + R_.uniform(-2, 2):.1f}" ry="{r + R_.uniform(-2, 2):.1f}" fill="none" stroke="{dark}" stroke-width="{R_.uniform(2, 4.5):.1f}" opacity="0.75"/>'
    for _ in range(R_.randint(3, 5)): a = R_.uniform(0, 6.28); r = R_.uniform(50, 118); b += f'<path d="M{cx:.0f} {cy:.0f} L{cx + math.cos(a) * r:.0f} {cy + math.sin(a) * r:.0f}" stroke="#4a3018" stroke-width="{R_.uniform(3, 6):.1f}"/>'
    return svg(f'out-log{n0}', 300, 300, b)
@thing('out-logstore', set='tewkes', tex=256, tris=1250, origin=(0, 0, 0), view=(22, 12), cage=0.02)
def logstore():
    """the log store against his shed: a tarred frame with a felted lean-to roof, slatted sides, stacked full of the logs he cut (rings, cracks, split ones among them), a plank across the front for its sign"""
    bk = wood('tar', '#33302d', '#1d1b1a', 'X', 0.2, wear=0.6, dirt='#0c0b0a'); bz = wood('tarZ', '#33302d', '#1d1b1a', 'Z', 0.2, wear=0.6, dirt='#0c0b0a'); by = wood('tarY', '#33302d', '#1d1b1a', 'Y', 0.2, wear=0.6, dirt='#0c0b0a'); W, D = 1.045, 0.528
    for sx in (-1, 1):
        box(f'pf{sx}', (0.055, 0.055, 1.27), bz, (sx * (W / 2 - 0.0275), -D / 2 + 0.0275, 0.635), r=0.004, lo=0); box(f'pb{sx}', (0.045, 0.045, 1.34), bz, (sx * (W / 2 - 0.0275), D / 2 - 0.025, 0.67), r=0.004, lo=0)
        for i in range(4): box(f'sl{sx}{i}', (0.018, D - 0.05, 0.10), by, (sx * (W / 2 - 0.012), 0, 0.22 + i * 0.30), r=0.003, lo=0)
    for i in range(3): box(f'fl{i}', (W - 0.04, 0.09, 0.028), bk, (0, -D / 2 + 0.09 + i * 0.17, 0.085), r=0.003, lo=0)
    for sx in (-1, 0, 1): box(f'br{sx}', (0.06, D - 0.04, 0.07), by, (sx * 0.42, 0, 0.035), r=0.003, lo=0)
    fe = mat('felt', make=lambda n: dict(col=n.mix(n.mix('#4b504c', '#2e312f', n.map(n.noise(0.004, 3), 0.35, 0.65)), '#5a6b48', n.map(n.noise(0.09, 4), 0.62, 0.8, 0, 0.6)), gloss=0.08, bump=n.bump(n.noise(0.002, 2), 0.0008))); box('roof', (W + 0.10, D + 0.07, 0.030), fe, (0, -0.02, 1.345), (10.5, 0, 0), r=0.004, lo=0); box('fascia', (W + 0.10, 0.016, 0.075), bk, (0, -D / 2 - 0.054, 1.268), r=0.003, lo=0)
    pl = wood('plank', '#a07a48', '#7d5c34', 'X', 0.25, wear=0.5, dirt='#4a3018', knots=0.8); box('plank', (0.60, 0.016, 0.135), pl, (0, -0.272, 1.42), r=0.003, lo=0); [box(f'bt{s}', (0.030, 0.014, 0.20), pl, (s * 0.20, -0.257, 1.37), lo=0) for s in (-1, 1)]; screws('sp', [(s * 0.278, -0.2805, 1.42) for s in (-1, 1)], 0.0045)
    # the stack
    FA = [mat(f'end{i}', make=lambda n, i=i: dict(col=n.img(ring(i, *(('#d9b47c', '#a97c48', '#4a3a2c'), ('#cfa468', '#96683a', '#5a4a3c'), ('#e2c593', '#b58d58', '#3f332a'), ('#c79a66', '#8a5c34', '#6b6458'))[i]))[0], gloss=0.12), texel=1.3) for i in range(4)]
    box('back', (W - 0.09, 0.02, 1.12), mat('gap', '#120d09', 0.05), (0, -0.07, 0.68)); r0 = 0.062; row = 0; z = 0.105 + r0
    while z < 1.20:
        n = 7 if row % 2 == 0 else 6; w = (W - 0.10) / 7
        for i in range(n):
            x = -(W - 0.10) / 2 + w * (i + (0.5 if row % 2 == 0 else 1.0)); r = r0 * random.uniform(0.92, 1.13); kind = random.random(); y = -D / 2 + 0.03 + random.uniform(-0.012, 0.022); rot = random.uniform(0, TAU); ph = random.uniform(0, 6.28)
            if kind < 0.24: pts_ = [(math.cos(rot + a) * r * 1.10, math.sin(rot + a) * r * 1.10) for a in np.linspace(0, math.pi, 10)]; lo_ = [pts_[j] for j in (0, 2, 5, 7, 9)]      # (split down the middle)
            elif kind < 0.40: pts_ = [(-math.cos(rot + 0.8) * r * 0.8, -math.sin(rot + 0.8) * r * 0.8)] + [(math.cos(rot + a) * r * 1.02, math.sin(rot + a) * r * 1.02) for a in np.linspace(0, math.pi * 0.52, 7)]; lo_ = [pts_[j] for j in (0, 1, 4, 7)]
            else: pts_ = [(math.cos(a) * r * (1 + 0.05 * math.sin(3 * a + ph)), math.sin(a) * r * (1 + 0.05 * math.sin(2 * a + ph))) for a in [j / 20 * TAU for j in range(20)]]; lo_ = pts_[::3][:7]
            m = random.choice(FA); o = slab(f'lg{row}{i}', pts_, 0.10, m, (x, y + 0.05, z + random.uniform(-0.004, 0.004)), bevel=0.0025); sub(o, slab(f'll{row}{i}', lo_, 0.10, None, (x, y + 0.05, z)))
        z += r0 * 1.76; row += 1


# ------------------------------------------------------------------ the street
@thing('out-pole', set='tewkes', tex=256, tris=520, origin=(0, 0, 0), view=(28, 6), cage=0.02)
def pole():
    """a telegraph pole: a tarred, split, weathered trunk, its cross-arm on two iron stays with four white pots, the step irons up both sides, the black joint box and the cable down, its number plate"""
    P = [(0.142, 0), (0.138, 1.2), (0.130, 3.0), (0.121, 5.0), (0.112, 7.0), (0.108, 7.86), (0.090, 7.93), (0, 7.95)]; w = mat('trunk', make=lambda n: (lambda g, c, z, h: dict(col=n.mix(n.mix(n.mix(n.mix('#6b5741', '#4c3b2b', n.map(g, 0.35, 0.65)), '#8d8272', n.mul(n.map(z, 0.5, 0.75), 0.6)), '#2a211a', n.mul(n.map(h, 1.7, 0.3), 0.7)), '#16100b', n.map(c, 0.60, 0.68)), gloss=0.12, bump=n.bump(n.add(n.mul(g, 0.6), n.mul(n.map(c, 0.6, 0.68), -1.0)), 0.004)))(n.noise(0.03, 5, at=n.vec(n.xyz()[0], n.xyz()[1], n.mul(n.xyz()[2], 0.03))), n.noise(0.035, 4, at=n.vec(n.xyz()[0], n.xyz()[1], n.mul(n.xyz()[2], 0.018))), n.noise(0.5, 4), n.xyz()[2])); lathe('trunk', P, w, 40, 10)
    g = galv(); a_ = wood('arm', '#5f4e3a', '#43352a', 'X', 0.15, wear=0.5); box('arm', (1.21, 0.095, 0.105), a_, (0, -0.145, 7.40), r=0.010, lo=0); [tube(f'stay{s}', [(s * 0.40, -0.20, 7.37), (0, -0.135, 6.96)], 0.011, g, 8, 4, 1, 1, flat=0.4) for s in (-1, 1)]; onto(ball('bolt', 0.022, g, (0, -0.197, 7.40), (1, 0.4, 1)))
    pot = mat('pot', '#efece2', 0.75)
    for i, x in enumerate((-0.495, -0.165, 0.165, 0.495)): place(lathe(f'pt{i}', [(0.014, -0.05), (0.014, 0.0), (0.040, 0.002), (0.043, 0.018), (0.028, 0.030), (0.024, 0.044), (0.034, 0.056), (0.032, 0.078), (0.016, 0.092), (0, 0.094)], pot, 32, 8), (x, -0.145, 7.4525))
    for i in range(11): z = 2.55 + i * 0.40; s = 1 if i % 2 else -1; r = 0.133 - z * 0.003; tube(f'st{i}', [(s * (r - 0.01), 0.0, z), (s * (r + 0.125), 0.0, z), (s * (r + 0.130), 0.0, z + 0.035)], 0.0095, g, 8, 4, 3, 2)
    bk = mat('blk', '#1b1c1e', 0.35); box('jb', (0.17, 0.085, 0.27), bk, (0, -0.155, 6.62), r=0.020, lo=0); [onto(rod(f'gl{i}', (-0.055 + i * 0.037, -0.155, 6.44), (-0.055 + i * 0.037, -0.155, 6.50), 0.010, bk)) for i in range(4)]; tube('cab', [(0.0, -0.150, 6.50), (0.03, -0.140, 6.0), (0.03, -0.135, 4.5), (0.03, -0.142, 2.4)], 0.0125, bk, 8, 4, 6, 3); box('cap', (0.062, 0.030, 2.4), g, (0.03, -0.143, 1.2), r=0.010, lo=0)
    box('num', (0.105, 0.012, 0.145), mat('num', make=lambda n: dict(col=n.img(svg('out-polenum', 200, 280, '<rect width="200" height="280" rx="14" fill="#f1eee2"/><text x="100" y="118" text-anchor="middle" font-family="Archivo Black" font-size="92" fill="#1c1c1c">DP</text><text x="100" y="226" text-anchor="middle" font-family="Archivo Black" font-size="104" fill="#1c1c1c">10</text>'))[0], gloss=0.4), texel=3) if False else mat('numw', '#f1eee2', 0.4), (0, -0.140, 1.78), r=0.003, lo=0); [onto(text(f'n{i}', t, 0.055, 0.0008, bk, (0, -0.1465, z))) for i, (t, z) in enumerate((('DP', 1.812), ('10', 1.748)))]
@thing('out-lamppost', set='tewkes', tex=192, tris=420, origin=(0, 0, 0), view=(32, 6), cage=0.015)
def lamppost():
    """a street lamp: a galvanised column with its door and its number, a swan neck, a sodium lantern with a ribbed bowl (its light's the game's own)"""
    g = mat('col', make=lambda n: dict(col=n.mix(n.mix('#8f9599', '#7a8084', n.map(n.voronoi(0.02), 0.2, 0.8)), '#5c5a50', n.map(n.xyz()[2], 0.5, 0.0, 0, 0.6)), gloss=0.4)); lathe('base', [(0.096, 0), (0.096, 0.98), (0.090, 1.02), (0.062, 1.07)], g, 40, 10); lathe('shaft', [(0.062, 1.07), (0.056, 3.0), (0.050, 5.05)], g, 32, 8)
    box('door', (0.095, 0.014, 0.42), g, (0, -0.090, 0.52), r=0.006, lo=0); onto(place(cyl('lock', 0.012, 0.012, 0.004, mat('dk', '#23262a', 0.3)), (0, -0.098, 0.68), (90, 0, 0))); [onto(box(f'gr{i}', (0.105, 0.004, 0.003), mat('dk', '#23262a', 0.3), (0, -0.0965, 0.306 + i * 0.428))) for i in range(2)]
    tube('neck', [(0, 0, 5.03), (0, -0.02, 5.25), (0, -0.14, 5.40), (0, -0.40, 5.415), (0, -0.60, 5.375)], [0.050, 0.044, 0.036, 0.032, 0.032], g, 16, 8, 6, 2)
    lg = mat('lant', '#6d7276', 0.4); o = loft('hood', [(0, 0.030, 0.045, 0.02), (0.06, 0.075, 0.075, 0.05), (0.20, 0.118, 0.098, 0.06), (0.44, 0.118, 0.095, 0.06), (0.55, 0.070, 0.060, 0.04)], lg, 6, 1); warp(o, lambda P: np.stack([P[:, 0], -0.52 - P[:, 2], np.maximum(P[:, 1], -0.02) + 5.345], 1))
    bw = mat('bowl', make=lambda n: dict(col=n.mix('#fff0c4', '#f2cf86', n.map(n.wave(0.016, 'Y'), 0.3, 0.7)), gloss=0.7, bump=n.bump(n.wave(0.016, 'Y'), 0.002))); o = loft('bowl', [(0, 0.055, 0.02, 0.02), (0.04, 0.092, 0.055, 0.045), (0.30, 0.092, 0.055, 0.045), (0.36, 0.055, 0.02, 0.02)], bw, 6, 1); warp(o, lambda P: np.stack([P[:, 0], -0.64 - P[:, 2], np.minimum(P[:, 1], 0.02) + 5.315], 1))
    box('num', (0.060, 0.004, 0.10), mat('yel', '#f2c81c', 0.5), (0, -0.0605, 1.62), r=0.001, lo=0); onto(text('n', '10', 0.045, 0.0008, mat('blk', '#111111', 0.3), (0, -0.063, 1.62)))
@thing('out-streetsign', set='tewkes', tex=128, tris=150, origin=(0, 0, 0), view=(24, 10), cage=0.012)
def streetsign():
    """what the street's name is on: a black board, its corners rounded, bolted to two black posts with weathered tops (its words are the game's)"""
    bk = mat('blk', make=lambda n: dict(col=n.mix(n.mix('#232427', '#3b3c3f', n.map(n.noise(0.05, 4), 0.5, 0.8)), '#5d584c', n.map(n.xyz()[2], 0.16, 0.0, 0, 0.7)), gloss=0.35)); g = galv(); c = 0.035; W, H = 1.385, 0.335; O = [(sx * (W / 2 - c) + math.cos(a) * c, sz * (H / 2 - c) + math.sin(a) * c) for sx, sz, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)) for a in [math.radians(a0 + q) for q in (0, 30, 60, 90)]]
    slab('board', O, 0.034, bk, (0, -0.004, 1.0), bevel=0.004, lo=0); sub(bpy.data.objects['board'], slab('boardL', [O[j] for j in (0, 3, 4, 7, 8, 11, 12, 15)], 0.034, None, (0, -0.004, 1.0)))
    for s in (-1, 1): box(f'p{s}', (0.07, 0.06, 1.17), bk, (s * 0.605, 0.043, 0.585), r=0.006, lo=0); mesh(f'pc{s}', [(s * 0.605 + x * 0.035, 0.043 + y * 0.03, 1.17) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(s * 0.605, 0.043, 1.205)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], bk); LOW[f'pc{s}'] = 'same'; [onto(ball(f'b{s}{z}', 0.009, g, (s * 0.605, -0.021, z), (1, 0.5, 1), sub=2)) for z in (0.862, 1.138)]
    for z in (0.93, 1.07): box(f'r{z}', (1.30, 0.012, 0.03), g, (0, 0.019, z), lo=0)
@thing('out-gully', set='tewkes', tex=96, tris=30, origin=(0, 0, 0), view=(20, 55), cage=0.03)
def gully():
    """a drain in the gutter: a cast iron frame, its slotted grating, black down the slots, leaves caught on it"""
    fe = mat('fe', make=lambda n: dict(col=n.mix(n.mix('#4a4846', '#6d5a48', n.map(n.noise(0.03, 5), 0.45, 0.75)), '#8d8a84', n.mul(n.map(n.noise(0.008, 3), 0.6, 0.75), 0.5)), gloss=0.35, bump=n.bump(n.noise(0.006, 3), 0.001))); W, D, H = 0.55, 0.33, 0.012; o = box('lo_', (W, D, H), fe, (0, 0, H / 2)); LOW.pop('lo_', None); v = box('void', (W - 0.03, D - 0.03, 0.002), mat('void', '#070707', 0.05), (0, 0, 0.001)); LOW['void'] = o
    for s in (-1, 1): onto(box(f'fx{s}', (0.03, D, H), fe, (s * (W / 2 - 0.015), 0, H / 2), r=0.002)); onto(box(f'fy{s}', (W - 0.059, 0.03, H), fe, (0, s * (D / 2 - 0.015), H / 2), r=0.002))
    onto(box('mid', (W - 0.06, 0.022, H - 0.0025), fe, (0, 0, (H - 0.0025) / 2), r=0.002)); [onto(box(f'b{i}', (0.020, D - 0.05, H - 0.001), fe, (-W / 2 + 0.056 + i * 0.0365, 0, (H - 0.001) / 2), r=0.002)) for i in range(13)]
    for i in range(7): onto(slab(f'lf{i}', [(0, -0.030), (0.013, -0.006), (0.010, 0.014), (0, 0.034), (-0.012, 0.012), (-0.012, -0.010)], 0.001, mat(f'lf{i % 3}', ('#8a5a24', '#a8742c', '#6a4420')[i % 3], 0.15), (random.uniform(-0.22, 0.22), random.uniform(-0.13, 0.13), H + 0.0012), (90, 0, random.uniform(0, 360))))
@thing('out-aerial', set='tewkes', tex=96, tris=330, origin=(0, 0, 0), view=(30, 8), cage=0.006)
def aerial():
    """a television aerial: the mast on its bracket, the boom, a long row of rods getting shorter, the loop and the grid behind it, its cable tied down the mast"""
    a = mat('alu', make=lambda n: dict(col=n.mix('#b3b7ba', '#a2a5a6', n.map(n.noise(0.04, 4), 0.4, 0.7)), gloss=0.5)); bk = mat('blk', '#1d1e20', 0.3); rod('mast', (0, 0, 0), (0, 0, 1.62), 0.017, a, lo=6); box('foot', (0.10, 0.10, 0.012), galv(), (0, 0, 0.2), lo=0); [tube(f'leg{s}', [(s * 0.012, 0, 0.42), (s * 0.13, 0, 0.18)], 0.008, galv(), 8, 3, 1, 1) for s in (-1, 1)]
    box('boom', (0.95, 0.018, 0.018), a, (0.29, 0, 1.50), lo=0); box('clamp', (0.055, 0.060, 0.060), galv(), (0, 0, 1.50), r=0.006, lo=0)
    for i in range(9): L = 0.40 - i * 0.022; rod(f'el{i}', (0.10 + i * 0.080, -L / 2, 1.512), (0.10 + i * 0.080, L / 2, 1.512), 0.0055, a, lo=3)
    tube('loop', [(0.028, -0.17, 1.50), (0.028, -0.17, 1.535), (0.028, 0.17, 1.535), (0.028, 0.17, 1.50)], 0.005, a, 8, 3, 1, 1, closed=True); box('jb', (0.05, 0.045, 0.045), bk, (0.028, 0, 1.485), r=0.006, lo=0)
    for s in (-1, 1): [rod(f'g{s}{i}', (-0.17, -0.22, 1.50 + s * (0.05 + i * 0.055)), (-0.17, 0.22, 1.50 + s * (0.05 + i * 0.055)), 0.0045, a, lo=3) for i in range(3)]
    for y in (-0.12, 0.12): rod(f'gv{y}', (-0.17, y, 1.33), (-0.17, y, 1.67), 0.005, a, lo=3)
    tube('cab', [(0.028, 0, 1.465), (0.022, -0.012, 1.40), (0.019, -0.012, 0.9), (0.020, -0.012, 0.30), (0.05, -0.05, 0.02)], 0.0045, bk, 6, 3, 5, 1)
def _ndoor(i, col, dark, style):
    @thing(f'out-ndoor-{i}', set='tewkes', tex=192, tris=210, origin=(0, 0, 0), view=(24, 8), cage=0.02)
    def f():
        """a neighbour's front door: its frame, panels and glass, letterbox, handle and knocker, a canopy on two brackets, a step. (nought: the wall's face at its foot)"""
        d = paint('door', col, 0.55, dark, 0.12); d['texel'] = 1.9; w = mat('fr', '#eeece5', 0.45); br = steel('brass', '#b8923e', 0.6); gl = mat('gl', make=lambda n: dict(col=n.mix('#e2c88e', '#a98c58', n.map(n.xyz()[2], 0.9, 1.9, 0.8, 0.0)), gloss=0.9)); Z0 = 0.12
        box('leaf', (0.90, 0.030, 1.90), d, (0, -0.018, Z0 + 0.95), r=0.002, lo=0); [box(f'j{s}', (0.072, 0.050, 1.892), w, (s * 0.486, -0.025, Z0 + 0.946), r=0.004, lo=0) for s in (-1, 1)]; box('hd', (1.045, 0.052, 0.075), w, (0, -0.026, 2.05), r=0.004, lo=0); box('sl', (1.045, 0.075, 0.035), mat('sill', '#8a8d8f', 0.4), (0, -0.038, Z0 + 0.018), r=0.004, lo=0)
        def panel(nm, x, z, pw, ph, m=None): onto(box(nm + 'o', (pw, 0.012, ph), d, (x, -0.033, z), r=0.005)); onto(box(nm + 'v', (pw - 0.030, 0.010, ph - 0.030), mat('gr', dark, 0.2), (x, -0.0358, z), r=0.002)); onto(box(nm + 'i', (pw - 0.062, 0.013, ph - 0.062), m or d, (x, -0.0365, z), r=0.004))
        if style == 0: [panel(f'p{x}{z}', x * 0.20, z, 0.32, h) for x in (-1, 1) for z, h in ((0.55, 0.62), (1.29, 0.52))]; [onto(slab(f'fan{j}', [(math.cos(a) * r, math.sin(a) * r) for a, r in ((t0, 0.09), (t0, 0.30), (t0 + 0.32, 0.31), (t0 + 0.64, 0.30), (t0 + 0.64, 0.09))], 0.012, gl, (0, -0.036, 1.62))) for j, t0 in enumerate([0.07 + q * 0.77 for q in range(4)])]
        elif style == 1: [panel(f'g{x}', x * 0.20, 1.33, 0.28, 0.98, gl) for x in (-1, 1)]; [panel(f'p{x}', x * 0.20, 0.48, 0.32, 0.46) for x in (-1, 1)]
        elif style == 2: [onto(box(f'b{j}', (0.110, 0.012, 1.84), d, (-0.387 + j * 0.129, -0.032, Z0 + 0.95), r=0.004)) for j in range(7)]; panel('g', 0, 1.62, 0.26, 0.42, gl)
        else: panel('g', 0, 1.30, 0.40, 1.02, gl); [onto(box(f'gb{j}', (0.40, 0.016, 0.018), d, (0, -0.038, 1.02 + j * 0.28), r=0.002)) for j in range(3)]; panel('p', 0, 0.44, 0.70, 0.40)
        box('lb', (0.25, 0.010, 0.062), br, (0, -0.040, 0.82), r=0.003, lo=0); onto(box('lf', (0.20, 0.004, 0.034), steel('br2', '#94742e', 0.6), (0, -0.046, 0.82), r=0.001)); s = -1 if i % 2 else 1; box('hp', (0.034, 0.008, 0.20), br, (s * 0.385, -0.037, 1.05), r=0.003, lo=0); tube('hl', [(s * 0.385, -0.04, 1.09), (s * 0.385, -0.075, 1.09), (s * 0.29, -0.078, 1.088)], 0.0085, br, 8, 4, 3, 2); onto(torus('kn', 0.032, 0.006, br, (0, -0.044, 1.42 if style in (0, 2) else 0.93), (90, 0, 0)))
        # the canopy, its brackets, the step
        c = wood('can', '#6d4a33', '#523523', 'X', 0.25) if i % 2 else w; ft = mat('lead', make=lambda n: dict(col=n.mix('#6d7175', '#4b4e52', n.noise(0.06, 4)), gloss=0.3)); box('top', (1.47, 0.90, 0.030), ft, (0, -0.44, 2.275), (3.0, 0, 0), r=0.003, lo=0); box('ff', (1.45, 0.026, 0.115), c, (0, -0.874, 2.215), r=0.004, lo=0); [box(f'fs{q}', (0.026, 0.87, 0.115), c, (q * 0.712, -0.435, 2.22), r=0.004, lo=0) for q in (-1, 1)]; box('sf', (1.41, 0.86, 0.012), w, (0, -0.435, 2.175), lo=0)
        for q in (-1, 1): box(f'bv{q}', (0.05, 0.045, 0.44), c, (q * 0.62, -0.024, 1.95), r=0.004, lo=0); tube(f'bd{q}', [(q * 0.62, -0.03, 1.79), (q * 0.62, -0.22, 1.91), (q * 0.62, -0.42, 2.165)], 0.024, c, 8, 4, 5, 2)
        box('step', (1.21, 0.58, 0.12), mat('conc', make=lambda n: dict(col=n.mix('#bcb5a8', '#94907f', n.map(n.noise(0.06, 4), 0.4, 0.75)), gloss=0.08, bump=n.bump(n.noise(0.004, 3), 0.0008))), (0, -0.29, 0.06), r=0.012, lo=0); nobacks()
for _i, (_c, _d, _s) in enumerate((('#f0efe9', '#8a887e', 1), ('#3d4147', '#17191b', 3), ('#701b26', '#2a0a0e', 0), ('#1f4d34', '#0a2014', 2))): _ndoor(_i, _c, _d, _s)
@thing('out-chimpot', set='tewkes', tex=96, tris=190, origin=(0, 0, 0), view=(26, 14), cage=0.012)
def chimpot():
    """the top of a chimney: the stepped brick course, the cement round it, a clay pot with its rolled rim and a cowl. (nought: the middle of the stack's top)"""
    b = mat('brk', make=lambda n: dict(col=n.mix('#8f4632', '#6c3224', n.noise(0.05, 4)), gloss=0.1, bump=n.bump(n.noise(0.004, 3), 0.001))); c = mat('cem', make=lambda n: dict(col=n.mix('#a39d90', '#918c7f', n.map(n.noise(0.03, 4), 0.4, 0.7)), gloss=0.08, bump=n.bump(n.noise(0.01, 3), 0.002))); t = terra(); box('co', (0.70, 1.09, 0.075), b, (0, 0, 0.0375), r=0.004, lo=0); [onto(box(f'jt{s}{i}', (0.004 if s < 2 else 0.708, 1.098 if s < 2 else 0.004, 0.008), c, (0, 0, 0.0375))) for s in () for i in ()]
    loft('fl', [(0.075, 0.325, 0.52, 0.03), (0.105, 0.30, 0.49, 0.05), (0.165, 0.16, 0.26, 0.09)], c, 5, 1); lathe('pot', [(0.120, 0.14), (0.124, 0.18), (0.112, 0.20), (0.100, 0.42), (0.104, 0.44), (0.122, 0.455), (0.124, 0.485), (0.108, 0.497), (0.088, 0.495), (0.086, 0.42), (0, 0.42)], t, 48, 12)
    g = galv(); [rod(f'cl{i}', (math.cos(a) * 0.090, math.sin(a) * 0.090, 0.47), (math.cos(a) * 0.090, math.sin(a) * 0.090, 0.60), 0.006, g, lo=3) for i, a in enumerate((0.8, 2.9, 5.0))]; lathe('cw', [(0.130, 0.592), (0.128, 0.600), (0.050, 0.650), (0, 0.660)], g, 40, 10)


# ------------------------------------------------------------------ the outside of the house
WHT = lambda gloss=0.5: mat('upvc', make=lambda n: dict(col=n.mix(n.mix('#f3f3f0', '#ecece8', n.map(n.noise(0.12, 4), 0.4, 0.7)), '#8b887b', n.mul(n.map(ao(n, 0.02), 0.3, 0.9, 1, 0), 0.5)), gloss=gloss))
@thing('out-downpipe', set='tewkes', tex=128, tris=230, origin=(0, 0, 0), view=(28, 8), cage=0.01)
def downpipe():
    """a white downpipe: the swan neck in from the gutter, its sockets and clips on the wall, the shoe over a little iron grid in a kerb. (nought: the pipe's own middle, on the ground; the wall's 5 cm behind it)"""
    w = WHT(); r = 0.034; tube('pipe', [(0, 0, 0.17), (0, 0, 2.10)], r, w, 20, 8, 1, 1); tube('neck', [(0, 0, 2.08), (0, 0, 2.14), (0, -0.045, 2.20), (0, -0.225, 2.315), (0, -0.265, 2.35), (0, -0.265, 2.42)], r, w, 18, 8, 5, 1); tube('shoe', [(0, 0, 0.20), (0, 0, 0.135), (0, -0.035, 0.085), (0, -0.085, 0.060)], r + 0.003, w, 18, 8, 5, 1); place(cyl('hole', r - 0.004, r - 0.004, 0.002, mat('dk', '#101010', 0.1)), (0, -0.0875, 0.059), (58, 0, 0)); LOW['hole'] = 'none'
    for i, z in enumerate((0.20, 1.12, 2.06)): lathe(f'so{i}', [(r, z - 0.030), (r + 0.007, z - 0.028), (r + 0.007, z + 0.026), (r, z + 0.030)], w, 32, 8); box(f'cl{i}', (0.120, 0.012, 0.030), w, (0, 0.042, z), r=0.003, lo=0); box(f'ca{i}', (0.030, 0.050, 0.028), w, (0, 0.025, z), lo=0); screws(f'sc{i}', [(s * 0.047, 0.0355, z) for s in (-1, 1)], 0.004)
    c = mat('kerb', make=lambda n: dict(col=n.mix('#a5a196', '#7c7a6c', n.map(n.noise(0.03, 4), 0.4, 0.7)), gloss=0.1, bump=n.bump(n.noise(0.004, 3), 0.0008))); [box(f'k{i}', q, c, a, r=0.008, lo=0) for i, (q, a) in enumerate((((0.26, 0.035, 0.055), (0, -0.215, 0.0275)), ((0.035, 0.235, 0.055), (-0.1125, -0.08, 0.0275)), ((0.035, 0.235, 0.055), (0.1125, -0.08, 0.0275))))]; gx = box('gl', (0.19, 0.20, 0.018), mat('gi', '#3a3836', 0.3), (0, -0.095, 0.009)); LOW.pop('gl', None); v = box('gv', (0.19, 0.20, 0.004), mat('vd', '#050505', 0.05), (0, -0.095, 0.004)); LOW['gv'] = gx
    fe = mat('gi', '#4a4744', 0.35); [onto(box(f'gb{i}', (0.011, 0.19, 0.012), fe, (-0.078 + i * 0.026, -0.095, 0.012))) for i in range(7)]; [onto(box(f'gc{i}', (0.18, 0.011, 0.012), fe, (0, -0.175 + i * 0.08, 0.012))) for i in range(3)]
@thing('out-gutter', set='tewkes', tex=96, tris=60, origin=(0, 0, 0), view=(25, 14), cage=0.012)
def gutter():
    """two metres of black half-round gutter: its rolled lip, the joint in the middle, two brackets. (nought: the middle of its length, at the lip; the fascia's 5.5 cm behind)"""
    bk = mat('blk', make=lambda n: dict(col=n.mix('#232426', '#3a3b3d', n.map(n.noise(0.05, 4), 0.5, 0.8)), gloss=0.5)); R_ = 0.056; L = 2.0
    def half(r, k, z0=0.0): return [(math.cos(a) * r, z0 + math.sin(a) * r * 0.92) for a in [math.pi + math.pi * j / k for j in range(k + 1)]]
    def run(nm, x0, x1, r, k, m, lo_k=5, wet=True):
        def mk(kk, n_): P = half(r, kk); V = [(x, y, z) for x in (x0, x1) for y, z in P]; q = kk + 1; F = [(j, j + 1, j + 1 + q, j + q) for j in range(kk)] + [tuple(range(q))[::-1], tuple(range(q, 2 * q))]; return mesh(n_, V, F, m, lo=False) if False else mesh(n_, V, F, m)
        o = mk(k, nm); q = mk(lo_k, nm + 'L'); LOW.pop(nm + 'L', None); LOW[nm] = q; return o
    run('gut', -L / 2, L / 2, R_, 16, bk); box('lipf', (L, 0.008, 0.010), bk, (0, -R_, 0.0), r=0.003, lo=0); box('in', (L - 0.01, 2 * R_ - 0.012, 0.004), mat('wet', '#141312', 0.6), (0, 0, -0.012), lo=0)
    run('un', -0.055, 0.055, R_ + 0.006, 16, bk); [run(f'bk{s}', s * 0.5 - 0.016, s * 0.5 + 0.016, R_ + 0.007, 16, bk) for s in (-1, 1)]; [onto(box(f'bb{s}', (0.032, 0.006, 0.06), bk, (s * 0.5, R_ - 0.002, 0.0))) for s in (-1, 1)]
@thing('out-porch', set='tewkes', tex=256, tris=900, origin=(0, 0, 0), view=(26, 4), cage=0.012)
def porch():
    """the porch: two chamfered white posts on their plinths, the beams, the boarded ceiling, and in the gable the sunburst: a half moon with nine rays, under scalloped white bargeboards. (nought: the middle of the doorway's wall, on the ground)"""
    w = mat('wht', make=lambda n: (lambda f, a: dict(col=n.mix(n.mix('#f4f4f1', '#eeeeea', n.map(n.noise(0.10, 4), 0.4, 0.7)), '#87857a', n.mul(a, 0.55)), gloss=0.45, bump=n.bump(f, 0.0002)))(n.noise(0.006, 4), n.map(ao(n, 0.02), 0.3, 0.9, 1, 0))); PY, PT, HW = 2.30, 2.95, 1.067; SL = (PT - PY) / HW; ang = math.degrees(math.atan(SL)); zf = -1.408
    for s in (-1, 1):
        x = s * 0.88; y = -1.21; loft(f'po{s}', [(0.30, 0.055, 0.055, 0.002), (0.36, 0.055, 0.055, 0.014), (1.95, 0.055, 0.055, 0.014), (2.01, 0.055, 0.055, 0.002), (2.24, 0.055, 0.055, 0.002)], w, 2, 0, los=None); o = bpy.data.objects[f'po{s}']; place(o, (x, y, 0)); box(f'pl{s}', (0.165, 0.165, 0.13), w, (x, y, 0.215), r=0.006, lo=0); box(f'pm{s}', (0.140, 0.140, 0.03), w, (x, y, 0.292), r=0.010, lo=0); box(f'cp{s}', (0.150, 0.150, 0.035), w, (x, y, 2.205), r=0.010, lo=0)
        box(f'sb{s}', (0.088, 1.25, 0.14), w, (x, -0.625, PY), r=0.004, lo=0)
    box('fb', (1.87, 0.088, 0.14), w, (0, -1.21, PY), r=0.004, lo=0); box('ce', (1.76, 1.20, 0.018), w, (0, -0.61, PY - 0.079), r=0.002, lo=0); [onto(box(f'cb{i}', (0.105, 1.20, 0.004), w, (-0.825 + i * 0.110, -0.61, PY - 0.0885), r=0.0015)) for i in range(16)]
    # the bargeboards, scalloped along their lower edge
    L = HW / math.cos(math.radians(ang)) + 0.03; n = 9
    for s in (-1, 1):
        def edge(m_): return [(-L / 2 + L * i / (n * m_), -0.075 - (0.028 * abs(math.sin(math.pi * i / m_)) if m_ > 1 else 0)) for i in range(n * m_ + 1)]
        hi, lo_ = edge(6), edge(2); o = slab(f'bg{s}', hi + [(L / 2, 0.085), (-L / 2, 0.085)], 0.030, w, bevel=0.0); q = slab(f'bg{s}L', lo_ + [(L / 2, 0.085), (-L / 2, 0.085)], 0.030, w); sub(o, q); place(o, (s * HW / 2, zf, (PY + PT) / 2 - 0.015), (0, s * ang, 0))
    box('ap', (0.20, 0.036, 0.20), w, (0, zf, PT - 0.03), (0, 45, 0), r=0.004, lo=0); place(lathe('fin', [(0.030, 0), (0.030, 0.02), (0.014, 0.035), (0.030, 0.075), (0.026, 0.11), (0.006, 0.165), (0, 0.17)], w, 32, 8), (0, zf, PT + 0.07))
    # the sunburst
    by, y = PY + 0.10, -1.353; box('tie', (1.98, 0.050, 0.070), w, (0, y, by), r=0.005, lo=0); a = [math.pi * i / 10 for i in range(1, 10)]
    for i, t in enumerate(a): Lr = (PT - by) / (math.sin(t) + abs(math.cos(t)) * SL) * 0.93; c = 0.13; m_ = (Lr + c) / 2; box(f'ry{i}', (Lr - c + 0.02, 0.026, 0.034 if i != 4 else 0.045), w, (math.cos(t) * m_, y, by + math.sin(t) * m_), (0, -math.degrees(t), 0), r=0.004, lo=0)
    H = [(math.cos(math.pi * j / 20) * 0.165, math.sin(math.pi * j / 20) * 0.165) for j in range(21)]; o = slab('moon', H, 0.048, w, (0, y, by + 0.02), bevel=0.005, lo=0); sub(o, slab('moonL', H[::4], 0.048, None, (0, y, by + 0.02)))
    H2 = [(math.cos(math.pi * j / 16) * 0.110, 0.012 + math.sin(math.pi * j / 16) * 0.105) for j in range(17)]; onto(slab('moon2', H2, 0.010, w, (0, y - 0.027, by + 0.02), bevel=0.004))
@thing('out-porchlamp', set='tewkes', tex=96, tris=200, origin=(0, 0, 0), view=(25, -12), cage=0.008)
def porchlamp():
    """the porch light: a brass rose on the ceiling, a brass ring, an opal glass bowl. (nought: on the ceiling, over the middle)"""
    b = steel('brass', '#b8923e', 0.65); o = mat('opal', '#fbf1d8', 0.75); lathe('rose', [(0, 0), (0.088, 0), (0.090, -0.010), (0.080, -0.018), (0.084, -0.026), (0.078, -0.034), (0, -0.034)][::-1], b, 48, 14); lathe('bowl', [(0, -0.112), (0.030, -0.108), (0.058, -0.090), (0.074, -0.062), (0.076, -0.032)], o, 48, 14); ball('fin', 0.010, b, (0, 0, -0.118), lo=1); [onto(ball(f'nt{i}', 0.006, b, (math.cos(i * 2.094) * 0.084, math.sin(i * 2.094) * 0.084, -0.026))) for i in range(3)]
@thing('out-doorfurn', set='tewkes', tex=96, tris=260, origin=(0, 0, 0), view=(25, 8), cage=0.006)
def doorfurn():
    """what's on the front door, both sides of it: the letterbox and the lever handle on its long plate, chrome. (nought: the middle of the door's thickness on the ground, under the letterbox)"""
    c = steel('chr', '#d3d6d8', 0.85); dk = mat('dk', '#26282a', 0.3)
    for s in (-1, 1):
        y = s * 0.024; box(f'lb{s}', (0.330, 0.010, 0.074), c, (0, y, 0.80), r=0.004, lo=0); box(f'lf{s}', (0.262, 0.008, 0.044), c, (0, y + s * 0.007, 0.801), r=0.003, lo=0); onto(box(f'ls{s}', (0.268, 0.002, 0.050), dk, (0, y + s * 0.0052, 0.801), r=0.001)); [onto(ball(f'lc{s}{q}', 0.005, c, (q * 0.150, y + s * 0.005, 0.80), (1, 0.5, 1))) for q in (-1, 1)]
        x = 0.396; box(f'hp{s}', (0.034, 0.010, 0.245), c, (x, y, 1.04), r=0.004, lo=0); rod(f'hs{s}', (x, y, 1.105), (x, y + s * 0.048, 1.105), 0.0095, c, lo=6); tube(f'hl{s}', [(x, y + s * 0.046, 1.105), (x - 0.03, y + s * 0.050, 1.106), (x - 0.115, y + s * 0.046, 1.102)], [0.0095, 0.0095, 0.0075], c, 12, 6, 4, 2); place(lathe(f'ky{s}', [(0.011, 0), (0.011, 0.006), (0, 0.006)], c, 24, 8), (x, y + s * 0.005, 0.985), (90 if s < 0 else -90, 0, 0)); onto(box(f'kh{s}', (0.0022, 0.002, 0.010), dk, (x, y + s * 0.0115, 0.985)))
@thing('out-awning', set='tewkes', tex=192, tris=760, origin=(0, 0, 0), view=(35, 8), cage=0.015)
def awning():
    """the awning's works: the rounded white cassette on its brackets, two folding arms with their elbows and springs, the front bar, the scalloped grey valance with its white edge, the winding handle. (the cloth's the game's. nought: the wall, on the ground, the middle of its width)"""
    w = WHT(0.6); al = steel('alu', '#d2d5d7', 0.55); W = 3.07; Yo = 2.552; o = loft('cas', [(0, 0.095, 0.085, 0.05), (W + 0.10, 0.095, 0.085, 0.05)], w, 5, 1); warp(o, lambda P: np.stack([P[:, 2] - (W + 0.10) / 2, P[:, 1] - 0.10, 2.415 - P[:, 0]], 1)); [box(f'ec{s}', (0.022, 0.21, 0.205), mat('grey', '#8d9194', 0.4), (s * (W / 2 + 0.055), -0.10, 2.415), r=0.03, lo=1) for s in (-1, 1)]; onto(box('slot', (W, 0.006, 0.018), mat('dk', '#26282a', 0.2), (0, -0.186, 2.385)))
    [box(f'wb{s}', (0.09, 0.05, 0.17), al, (s * 1.0, -0.02, 2.36), r=0.004, lo=0) for s in (-1, 1)]
    o = loft('bar', [(0, 0.038, 0.036, 0.015), (W + 0.06, 0.038, 0.036, 0.015)], w, 3, 1); warp(o, lambda P: np.stack([P[:, 2] - (W + 0.06) / 2, P[:, 1] - Yo, 2.20 - P[:, 0]], 1)); [box(f'be{s}', (0.014, 0.085, 0.085), mat('grey', '#8d9194', 0.4), (s * (W / 2 + 0.035), -Yo, 2.20), r=0.01, lo=0) for s in (-1, 1)]
    cl = mat('cloth', make=lambda n: dict(col=n.mix(n.mix('#b4b6b5', '#a1a4a4', n.map(n.noise(0.004, 2), 0.3, 0.7)), '#ecebe6', n.map(n.xyz()[2], 2.040, 2.034)), gloss=0.1)); n = 12
    def val(k, nm):
        V, F = [], []; m_ = n * k
        for i in range(m_ + 1): x = -W / 2 + W * i / m_; y = -Yo - 0.036 - 0.006 * math.sin(i / k * math.pi * 0.9); V += [(x, y, 2.180), (x, y - 0.004, 2.055), (x, y - 0.006, 2.052 - 0.045 * math.sqrt(max(0, math.sin(math.pi * (i % k) / k))) if i % k else 2.052)]
        for i in range(m_): F += [(i * 3 + 1, i * 3 + 4, i * 3 + 3, i * 3), (i * 3 + 2, i * 3 + 5, i * 3 + 4, i * 3 + 1)]
        return mesh(nm, V, F, cl)
    o = val(12, 'val'); q = val(4, 'valL'); LOW.pop('valL', None); LOW['val'] = q
    for s in (-1, 1):
        A, B, C_ = Vector((s * (W / 2 - 0.22), -0.055, 2.06)), Vector((s * (W / 2 - 0.77), -1.672, 2.035)), Vector((s * (W / 2 - 0.22), -Yo + 0.02, 2.165))
        for i, (a, b) in enumerate(((A, B), (B, C_))): tube(f'ar{s}{i}', [a, b], 0.026, al, 16, 6, 1, 1, flat=0.62); onto(tube(f'sp{s}{i}', [a + Vector((0, 0, 0.018)), b + Vector((0, 0, 0.018))], 0.005, mat('cbl', '#6d7073', 0.5), 8, 4, 1, 1))
        [place(cyl(f'j{s}{i}', 0.036, 0.036, 0.070, mat('grey', '#8d9194', 0.4), lo=8), (q_.x, q_.y, q_.z - 0.035)) for i, q_ in enumerate((A, B, C_))]; box(f'sh{s}', (0.08, 0.05, 0.30), al, (A.x, -0.03, 2.20), r=0.006, lo=0)
    tube('wind', [(-W / 2 - 0.03, -0.13, 2.33), (-W / 2 - 0.035, -0.14, 2.24), (-W / 2 - 0.035, -0.12, 1.30)], 0.007, al, 8, 4, 3, 1); tube('wh', [(-W / 2 - 0.035, -0.12, 1.31), (-W / 2 - 0.035, -0.20, 1.27), (-W / 2 - 0.035, -0.20, 1.15)], 0.009, mat('grip', '#2a2c2e', 0.3), 8, 4, 3, 1)
@thing('out-trellis', set='tewkes', tex=192, tris=360, view=(20, 8), cage=0.008)
def trellis():
    """a wooden trellis panel, weathered: sawn laths nailed both ways across, a stouter frame with a capping rail"""
    a = lambda nm, al: wood(nm, '#b9ab8c', '#93866a', al, 0.12, wear=0.6, dirt='#5a5140', knots=0.4, lift='#d2c7ab'); X, Z = a('x', 'X'), a('z', 'Z'); W, H = 2.178, 1.60
    for s in (-1, 1): box(f'fz{s}', (0.045, 0.036, H), Z, (s * (W / 2 - 0.022), 0.0, H / 2), r=0.003, lo=0)
    box('top', (W + 0.02, 0.052, 0.026), X, (0, 0, H + 0.010), r=0.004, lo=0); box('bot', (W - 0.09, 0.032, 0.040), X, (0, 0, 0.022), r=0.003, lo=0); nx, nz = 13, 10
    for i in range(1, nx): box(f'v{i}', (0.024, 0.010, H - 0.04), Z, (-W / 2 + W * i / nx + random.uniform(-0.003, 0.003), 0.0055, H / 2), r=0.0015, lo=0)
    for j in range(1, nz): box(f'h{j}', (W - 0.08, 0.010, 0.024), X, (0, -0.0055, H * j / nz + random.uniform(-0.003, 0.003)), r=0.0015, lo=0); screws(f's{j}', [(-W / 2 + W * i / nx, -0.0105, H * j / nz) for i in range(1, nx)], 0.0025, m=mat('nail', '#5d5a55', 0.4))
def _koi(i, base, patch, black, seed):
    @thing(f'out-koi-{i}', set='tewkes', tex=96, tris=190, origin=(0, 0, 0), view=(35, 40), cage=0.012)
    def f():
        """a koi, swimming along +x: plump, scaled, its patches over its back, its fins spread, a forked tail on the turn"""
        sk = mat('koi', make=lambda n: (lambda p, b, sc, z: dict(col=n.mix(n.mix(n.mix(n.mix(base, '#f6efe2' if i != 1 else '#ffe08a', n.map(z, 0.0, -0.03, 0, 0.9)), patch, n.mul(n.map(p, 0.50, 0.54), n.map(z, -0.012, 0.004))), '#17161a', n.mul(n.map(b, 0.60, 0.63), black)), '#5a3414', n.mul(n.map(sc, 0.25, 0.60, 0, 0.30), n.map(z, -0.01, 0.01, 0.3, 1))), gloss=0.6, bump=n.bump(sc, 0.0006)))(n.noise(0.075, 2, at=n.vec(n.add(n.xyz()[0], seed), n.xyz()[1], n.xyz()[2])), n.noise(0.055, 2, at=n.vec(n.add(n.xyz()[0], seed + 3), n.xyz()[1], n.xyz()[2])), n.voronoi(0.0065), n.xyz()[2]))
        o = lathe('body', [(0, 0), (0.016, 0.004), (0.028, 0.022), (0.037, 0.055), (0.041, 0.095), (0.038, 0.145), (0.027, 0.200), (0.014, 0.245), (0.010, 0.262), (0, 0.264)], sk, 40, 8); bend = lambda x: 0.030 * np.sin(np.clip(-x, -0.2, 0.3) * 9.0) * np.clip(-x + 0.05, 0, 1) * 2.2; warp(o, lambda P: np.stack([0.14 - P[:, 2], P[:, 1] * 0.80 + bend(0.14 - P[:, 2]), P[:, 0] * 0.95], 1))
        fn = mat('fin', make=lambda n: dict(col=n.mix(n.mix(patch if i == 1 else '#f7e6d2', '#fff6ea' if i != 1 else '#ffd45a', n.map(n.wave(0.006, 'X'), 0.3, 0.7)), '#17161a', black * 0.25), gloss=0.5)); q = float(bend(np.array([-0.115]))[0])
        for s in (-1, 1):
            r_ = lambda P: [(x, y + q, z) for x, y, z in P]; same(mesh(f'tl{s}', r_([(-0.112, 0, 0.0), (-0.150, s * 0.018, s * 0.034), (-0.205, s * 0.040 + 0.012, s * 0.052), (-0.188, 0.020, s * 0.020), (-0.165, 0.010, 0.0)]), [(0, 1, 3, 4), (1, 2, 3)], fn)); same(mesh(f'pf{s}', [(0.062, s * 0.028, -0.014), (0.045, s * 0.070, -0.022), (0.015, s * 0.082, -0.024), (0.012, s * 0.055, -0.020), (0.036, s * 0.030, -0.016)], [(0, 1, 3, 4), (1, 2, 3)], fn)); same(mesh(f'vf{s}', [(-0.020, s * 0.024, -0.020), (-0.045, s * 0.050, -0.028), (-0.066, s * 0.046, -0.028), (-0.048, s * 0.020, -0.020)], [(0, 1, 2, 3)], fn)); onto(ball(f'ey{s}', 0.0055, mat('eye', '#0c0c0e', 0.9), (0.118, s * 0.0195, 0.008), sub=2)); onto(tube(f'gi{s}', [(0.088, s * 0.030, 0.016), (0.079, s * 0.034, 0.0), (0.086, s * 0.028, -0.018)], 0.0012, mat('gill', '#8a4a30', 0.4)))
        same(mesh('df', [(0.045, 0, 0.036), (0.020, 0.004, 0.066), (-0.030, 0.006, 0.056), (-0.060, 0.008, 0.030), (0.0, 0, 0.034)], [(0, 1, 2, 4), (4, 2, 3)], fn))
for _a in ((0, '#f6f1e8', '#e8481c', 0.0, 1.7), (1, '#f5a818', '#ffc53a', 0.0, 4.1), (2, '#f4efe6', '#d8331a', 1.0, 7.9)): _koi(*_a)


# ------------------------------------------------------------------ posts, edging, boards for signs, the shed's window
def _cpost(id, a, b, tex):
    @thing(id, set='tewkes', tex=tex, tris=44, origin=(0, 0, 0), view=(24, 12), cage=0.012)
    def f():
        """a concrete fence post, its top weathered, the slots down its sides"""
        c = mat('conc', make=lambda n: (lambda z, f_, p: dict(col=n.mix(n.mix(n.mix(a, b, n.map(z, 0.35, 0.7)), '#5b6148', n.mul(n.map(n.xyz()[2], 0.5, 0.0), n.map(z, 0.35, 0.7, 0.1, 0.6))), '#3c3a34', n.mul(n.map(p, 0.10, 0.04), 0.8)), gloss=0.08, bump=n.bump(n.add(n.mul(f_, 0.5), n.map(p, 0.12, 0.03, 0, -0.8)), 0.0015)))(n.noise(0.09, 5), n.noise(0.005, 3), n.voronoi(0.035))); w = 0.055; box('p', (0.11, 0.11, 1.84), c, (0, 0, 0.92), r=0.008, lo=0); o = loft('t', [(1.835, w, w, 0.004), (1.880, 0.022, 0.022, 0.004)], c, 2, 0)
        for z in (0.35, 1.0, 1.65): onto(box(f'cl{z}', (0.114, 0.114, 0.030), galv(), (0, 0, z), r=0.002)); onto(ball(f'bo{z}', 0.010, galv(), (0, -0.057, z), (1, 0.6, 1), sub=2))
_cpost('out-cpost', '#aaa59a', '#8f8a7d', 96); _cpost('out-cpost-black', '#2b2b2d', '#1b1b1d', 64)
@thing('out-edging', set='tewkes', tex=96, tris=14, origin=(0, 0, 0), view=(24, 24), cage=0.012)
def edging():
    """a metre of concrete lawn edging, its top rounded, its edges worn"""
    c = mat('conc', make=lambda n: dict(col=n.mix(n.mix('#b0aa9c', '#8e8877', n.map(n.noise(0.07, 5), 0.35, 0.7)), '#5e6a44', n.mul(n.map(ao(n, 0.02), 0.4, 0.9, 1, 0), 0.5)), gloss=0.08, bump=n.bump(n.noise(0.006, 3), 0.0015))); o = same(box('lo_', (1.0, 0.055, 0.055), c, (0, 0, 0.0275))); sub(box('ed', (0.994, 0.053, 0.053), c, (0, 0, 0.0270), r=0.014, seg=4), o)
@thing('out-coping', set='tewkes', tex=96, tris=14, origin=(0, 0, 0), view=(24, 30), cage=0.012)
def coping():
    """a metre of the stone coping on a low garden wall: its edges rounded, a joint at each end, lichen on it"""
    c = mat('stone', make=lambda n: dict(col=n.mix(n.mix(n.mix('#bdb5a6', '#9d9585', n.map(n.noise(0.07, 5), 0.35, 0.7)), '#cfcf9a', n.map(n.noise(0.025, 4), 0.68, 0.74, 0, 0.5)), '#4f4b41', n.mul(n.map(ao(n, 0.012), 0.35, 0.9, 1, 0), 0.7)), gloss=0.08, bump=n.bump(n.noise(0.006, 4), 0.002))); o = same(box('lo_', (1.0, 0.180, 0.036), c, (0, 0, 0.018))); LOW.pop('lo_', None)
    b = box('m', (0.985, 0.160, 0.030), mat('mor', '#8d877a', 0.05), (0, 0, 0.016)); LOW.pop('m', None); LOW['m'] = 'none'; [box(f'c{i}', (0.492, 0.178, 0.035), c, (-0.2495 + i * 0.499, 0, 0.0175), r=0.007, seg=3) for i in range(2)]; [LOW.pop(LOW[f'c{i}'].name, None) or bpy.data.objects.remove(LOW[f'c{i}']) for i in range(2)]; LOW['c0'] = o; LOW['c1'] = 'none'
def _wsign(id, w, h, z, col, edge, stakes, tilt=0.0, tex=96, holly=False):
    @thing(id, set='tewkes', tex=tex, tris=260 if holly else 90, origin=(0, 0, 0), view=(22, 10), cage=0.01)
    def f():
        """the board for one of the garden's little signs, on its stake (its words are the game's own). (nought: the middle of its words' face, on the ground)"""
        bd = paint('bd', col, 0.35, '#3a2a18', 0.4); eg_ = paint('eg', edge, 0.35, '#3a2a18', 0.4); st = wood('st', '#8a6a42', '#6a4c2c', 'Z', 0.2, wear=0.4); t = math.radians(tilt); o = box('bd', (w + 0.045, 0.018, h + 0.045), eg_, (0, 0.013, 0), r=0.005, lo=0); q = onto(box('in', (w + 0.012, 0.002, h + 0.012), bd, (0, 0.0035, 0), r=0.0008)); sc = screws('sc', [(sx * (w / 2 + 0.011), 0.0036, sz * (h / 2 + 0.011)) for sx in (-1, 1) for sz in (-1, 1)], 0.0035)
        for a_ in [bpy.data.objects[n_] for n_ in list(bpy.data.objects.keys()) if n_ in ('bd', 'in') or n_.startswith('sc') and not n_.endswith('_lo')]: place(a_, (0, 0, z), (-tilt, 0, 0))
        for i, x in enumerate(stakes): box(f'k{i}', (0.040, 0.030, z + h * 0.30), st, (x, 0.040 + (0.02 if tilt else 0), (z + h * 0.30) / 2), r=0.004, lo=0)
        if holly:
            g = mat('hol', make=lambda n: dict(col=n.mix('#1f5a2a', '#123a1a', n.noise(0.02, 3)), gloss=0.7)); r_ = mat('ber', '#c4141c', 0.85)
            for i, (a, s) in enumerate(((150, 1.0), (60, 0.9), (-20, 0.8), (205, 0.8))): P = [(0, 0)] + [p_ for j in range(1, 5) for p_ in ((j * 0.022 - 0.008, 0.012 + 0.004 * (j % 2)), (j * 0.022 + 0.002, 0.024 - abs(j - 2.5) * 0.004))] + [(0.108, 0)]; P = [(x * s, y_ * s) for x, y_ in P] + [(x * s, -y_ * s) for x, y_ in P[-2:0:-1]]; o = slab(f'hl{i}', P, 0.0016, g, (-w / 2 + 0.01, -0.008 - i * 0.003, z + h / 2 - 0.005), (random.uniform(-14, 14), -a, 0)); sub(o, slab(f'hl{i}L', P[::3], 0.0016, None, (-w / 2 + 0.01, -0.008 - i * 0.003, z + h / 2 - 0.005), (0, -a, 0)))
            [ball(f'be{i}', 0.0115, r_, (-w / 2 + 0.01 + dx, -0.024, z + h / 2 - 0.005 + dz), lo=1) for i, (dx, dz) in enumerate(((0, 0.012), (0.014, -0.006), (-0.012, -0.008)))]
_wsign('out-sign-santa', 0.55, 0.32, 0.70, '#b8242a', '#d9ae3c', (0.0,), 0, 128, True); _wsign('out-sign-car', 0.55, 0.132, 0.75, '#efe9da', '#7d5a34', (0.0,)); _wsign('out-sign-koi', 0.44, 0.11, 0.58, '#efe9da', '#6a4a2a', (-0.17, 0.17), 22.9)
@thing('out-shedwin', set='tewkes', tex=96, tris=110, view=(24, 8), cage=0.01)
def shedwin():
    """the shed window's frame: four panes' worth of black bars, a sloping sill, putty, a cobweb in the corner. (the glass is the game's)"""
    bk = wood('blk', '#2b2a2c', '#18181a', 'X', 0.25, wear=0.6); bz = wood('blkz', '#2b2a2c', '#18181a', 'Z', 0.25, wear=0.6); W, H = 0.90, 0.71
    for s in (-1, 1): box(f'v{s}', (0.056, 0.042, H), bz, (s * (W / 2 - 0.028), 0, H / 2), r=0.004, lo=0); box(f'h{s}', (W - 0.10, 0.040, 0.052), bk, (0, 0, H / 2 + s * (H / 2 - 0.026)), r=0.004, lo=0)
    box('mv', (0.026, 0.030, H - 0.09), bz, (0, 0.002, H / 2), r=0.004, lo=0); box('mh', (W - 0.10, 0.030, 0.026), bk, (0, 0.002, H / 2), r=0.004, lo=0); box('sill', (W + 0.07, 0.085, 0.032), bk, (0, -0.018, -0.012), (6, 0, 0), r=0.006, lo=0); box('drip', (W + 0.04, 0.050, 0.020), bk, (0, -0.010, H + 0.008), (8, 0, 0), r=0.004, lo=0)


if __name__ == '__main__': make()
