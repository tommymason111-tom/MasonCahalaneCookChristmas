# WHAT'S AT THE BOTTOM OF THE POOL (js/xmas/extras/plug.js), made up here: a great big bath plug, the hole it's in, the buoy that asks you not to pull it, and who
# lives underneath: a coral-coloured octopus in a Christmas hat. Metres; x right, z up, FRONT -y.
#   pl-plug   nought in the middle of its underneath      pl-hole   the chrome rim and the dark, nought on the pool's floor      pl-bead  one bead of the chain
#   pl-buoy   nought at the waterline                     pl-octo   its head, nought at the hole     pl-eye, pl-lid   about the eye's own middle (EYE: the game has the same)
#   pl-arm    one arm, straight up, 1.45 long: the game bends it, suckers to the front
#   THINGS_OWN=plug run.sh plug.py pl-plug ...        ONLY=plug ASTC_BLOCKS=6,6 python pack.py
from base import *
from scooter import shell

O = (0, 0, 0); EYE, ER = (0.127, -0.196, 0.486), 0.080
def skin(pale=None):
    """coral, blotched darker on top, freckled, cream underneath (pale(n, x, y, z, ny) -> how cream)"""
    def make(n):
        x, y, z = n.xyz(); ny = n.xyz(n.new('ShaderNodeNewGeometry').outputs['Normal'])[1]; c = n.mix('#f4693e', '#dd4227', n.map(n.noise(0.09, 3), 0.42, 0.62)); f = n.map(n.voronoi(0.030), 0.30, 0.17); c = n.mix(c, '#a62a1f', n.mul(f, n.map(n.noise(0.05, 2), 0.45, 0.6))); c = n.mix(c, '#ff9d6a', n.mul(n.map(n.voronoi(0.013), 0.20, 0.08), 0.5))
        return dict(col=n.mix(c, '#ffdcb8', pale(n, x, y, z, ny)), gloss=n.map(n.noise(0.02, 2), 0.3, 0.7, 0.62, 0.78), bump=n.bump(n.noise(0.006, 3), 0.0006))
    return make

@thing('pl-arm', set='plug', tex=512, tris=760, origin=O, view=(-20, 12), ao=0.6, cage=0.020)
def arm():
    L = 1.45; R = lambda z: 0.060 * (1 - z / L) ** 0.72 + 0.0075; m = mat('arm', make=skin(lambda n, x, y, z, ny: n.map(ny, -0.30, -0.72)), texel=1.0); Z = [L * (i / 28) for i in range(29)]
    a = tube('arm', [(0, 0, z) for z in Z], [R(z) for z in Z], m, 40, 9, 5, 1); warp(a, lambda P: P * np.array([1, 0.86, 1])) if False else None
    s = mat('sucker', '#ffc9b0', 0.6); d = mat('sucker middle', '#c86a5c', 0.5); k = 0; z = 0.10
    while z < L - 0.05:
        r = R(z)
        for q in (-1, 1): t = 0.36; x, y = math.sin(t * q * 1.15) * r, -math.cos(t * 1.15) * r; place(o := torus(f's{k}{q}', r * 0.23, r * 0.095, s, seg=24, side=10), (x, y * 1.01, z + (0.010 if q > 0 else 0)), (90, 0, q * 24)); onto(o); onto(place(cyl(f'd{k}{q}', r * 0.17, r * 0.17, r * 0.08, d, seg=18), (x, y * 0.985, z + (0.010 if q > 0 else 0)), (90, 0, q * 24)))
        z += r * 0.86 + 0.006; k += 1

@thing('pl-octo', set='plug', tex=512, tris=3400, origin=O, view=(-24, 12), ao=0.8, cage=0.016)
def octo():
    J = S.join; sk = mat('octo', make=skin(lambda n, x, y, z, ny: n.mul(n.mul(n.map(ny, -0.45, -0.95), n.map(z, 0.25, 0.10)), 0.55)), texel=1.0)
    def head(P):
        P = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); h = J(0.12, S.egg(P, (0, 0.040, 0.600), (0.270, 0.262, 0.310)), S.egg(P, (0, -0.010, 0.270), (0.262, 0.236, 0.230)), S.rod(P, (0, 0, -0.05), (0, 0, 0.12), 0.262, 0.235)); return J(0.055, h, S.ball(P, (0.124, -0.150, 0.470), 0.100), S.ball(P, (0.170, -0.120, 0.300), 0.080))
    X = np.linspace(-0.098, 0.098, 13); lip = lambda P: S.path(P, [(x, -0.245 + 0.9 * x * x, 0.262 + 4.6 * x * x) for x in X], 0.0125)
    shell('head', head, (-0.32, -0.32, 0.0), (0.32, 0.34, 0.93), sk, 150, 1900, lambda P: S.cut(0.008, head(P), lip(P)))
    Y = []
    for x in X:      # (the smile's laid on what's there: how far forward the face is at each spot along it)
        z = 0.262 + 4.6 * x * x; T = np.linspace(-0.36, -0.10, 400); d = head(np.stack([np.full(400, x), T, np.full(400, z)], 1)); Y.append((x, float(T[np.argmax(d < 0)]) + 0.0035, z))
    onto(tube('smile', Y, [0.004] + [0.0085] * 11 + [0.004], mat('smile', '#7a1c1c', 0.6), 12, 6, 4))
    for s in (-1, 1): onto(place(ball(f'blush{s}', 0.030, mat('blush', '#ff8f7d', 0.5), sub=4), (s * 0.205, -0.172, 0.318), (0, 0, s * 44), (1, 0.09, 0.72)))
    # its Christmas hat: a woolly brim, the red flopped over to one side, a bobble on the end
    wool = mat('wool', make=lambda n: dict(col=n.mix('#ffffff', '#d9dde4', n.noise(0.012, 3)), gloss=0.06, bump=n.bump(n.noise(0.007, 4), 0.004)), texel=0.8); felt = mat('felt', make=lambda n: dict(col=n.mix('#d3141c', '#a50d15', n.noise(0.03, 4)), gloss=0.12, bump=n.bump(n.noise(0.0025, 3), 0.0006)), texel=0.9)
    c, tilt = np.array((0.015, 0.050, 0.790)), Euler((math.radians(-9), math.radians(9), 0)); A = np.array(tilt.to_matrix())
    def brim(P): q = (P - c) @ A; w = np.stack([np.hypot(q[:, 0], q[:, 1]) - 0.198, q[:, 2]], 1); return np.hypot(w[:, 0] * 1.05, w[:, 1] * 0.92) - 0.046
    fluff = lambda k: (lambda P: k(P) + 0.0075 * noise(P, 0.022, 3, 2))
    shell('brim', brim, (-0.30, -0.26, 0.66), (0.33, 0.36, 0.92), wool, 130, 460, fluff(brim)); W = [(0.015, 0.05, 0.80), (0.03, 0.055, 0.90), (0.075, 0.06, 0.985), (0.150, 0.062, 1.030), (0.225, 0.060, 1.020), (0.285, 0.055, 0.965), (0.310, 0.05, 0.900)]; RR = [0.185, 0.158, 0.120, 0.086, 0.062, 0.043, 0.030]
    cone = lambda P: J(0.03, *[S.rod(P, W[i], W[i + 1], RR[i], RR[i + 1]) for i in range(6)]); shell('cone', lambda P: np.maximum(cone(P), 0.795 - P[:, 2]), (-0.22, -0.18, 0.78), (0.37, 0.27, 1.14), felt, 120, 620, lambda P: np.maximum(cone(P) + 0.004 * np.sin(P[:, 0] * 60 + P[:, 2] * 34), 0.795 - P[:, 2]))
    pom = lambda P: S.ball(P, (0.318, 0.050, 0.865), 0.056); shell('pom', pom, (0.24, -0.03, 0.78), (0.40, 0.13, 0.95), wool, 60, 200, fluff(pom))

@thing('pl-eye', set='plug', tex=256, tris=420, origin=O, view=(-10, 5), ao=0.0)
def eye():
    def make(n):
        x, y, z = n.xyz(); r = n.math('SQRT', n.add(n.mul(x, x), n.mul(z, z))); front = n.map(y, 0.0, -0.01); lash = n.map(r, 0.0555, 0.0535); iris = n.map(r, 0.0525, 0.0505); pup = n.map(r, 0.0390, 0.0370); dx, dz = n.math('SUBTRACT', x, -0.017), n.math('SUBTRACT', z, 0.019); gl = n.math('SQRT', n.add(n.mul(dx, dx), n.mul(dz, dz))); dx2, dz2 = n.math('SUBTRACT', x, 0.016), n.math('SUBTRACT', z, -0.016); g2 = n.math('SQRT', n.add(n.mul(dx2, dx2), n.mul(dz2, dz2)))
        c = n.mix('#fbf7ee', '#6b3a12', n.mul(lash, front)); c = n.mix(c, n.mix('#ffb02a', '#d8741a', n.map(z, -0.03, 0.04)), n.mul(iris, front)); c = n.mix(c, '#0b0806', n.mul(pup, front)); c = n.mix(c, '#ffffff', n.mul(n.map(gl, 0.0125, 0.0110), front)); return dict(col=n.mix(c, '#ffffff', n.mul(n.map(g2, 0.0060, 0.0048), front)), gloss=0.95)
    same(lathe('eye', [(ER * math.cos(a), ER * math.sin(a)) if abs(a) < 1.57 else (0, ER * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 13)], mat('eye', make=make, texel=1.0), 20, None, 180))
@thing('pl-lid', set='plug', tex=128, tris=300, origin=O, view=(-20, 30), ao=0.0)
def lid():
    r = ER + 0.0065; pr = [(r + 0.0005, 0.0), (r, 0.004)] + [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(0.12, math.pi / 2, 8)[:-1]] + [(0, r)]; same(lathe('lid', [(ER + 0.001, 0.001)] + pr, mat('lid', make=skin(lambda n, x, y, z, ny: 0.0), texel=1.0), 20, None, 180))

@thing('pl-plug', set='plug', tex=256, tris=1100, origin=O, view=(-20, 24), ao=0.8, cage=0.008)
def plug():
    c = mat('chrome', '#dfe3e8', 0.92, metal=True); r = mat('rubber', make=lambda n: dict(col=n.mix('#18181b', '#26262b', n.noise(0.03, 3)), gloss=0.3, bump=n.bump(n.noise(0.003, 2), 0.0002)))
    lathe('bung', [(0, 0), (0.232, 0), (0.240, 0.006), (0.262, 0.062), (0.276, 0.064), (0.281, 0.072), (0.277, 0.081), (0.235, 0.086), (0, 0.088)], r, 96, 32); lathe('cap', [(0.170, 0.084), (0.172, 0.094), (0.160, 0.100), (0.110, 0.107), (0.050, 0.111), (0.046, 0.120), (0, 0.124)], c, 80, 28)
    for s in (-1, 1): cyl(f'lug{s}', 0.014, 0.014, 0.022, c, (s * 0.030, 0, 0.135), (0, 90, 0), 24, 10, 0.002)
    tube('pin', [(-0.045, 0, 0.135), (0.045, 0, 0.135)], 0.006, c, 14, 6, 2, 1); torus('ring', 0.098, 0.0125, c, (0, 0, 0.236), (90, 0, 0), 72, 16, (28, 7))
@thing('pl-hole', set='plug', tex=256, tris=420, origin=O, view=(-20, 35), ao=0.4, cage=0.006)
def hole():
    c = mat('chrome', '#dfe3e8', 0.92, metal=True); lathe('rim', [(0.341, 0.0), (0.334, 0.009), (0.318, 0.0135), (0.283, 0.013), (0.272, 0.009), (0.268, 0.002)], c, 96, 36); d = mat('dark', make=lambda n: (lambda x, y, z: dict(col=n.mix('#010203', '#0c1f26', n.map(n.math('SQRT', n.add(n.mul(x, x), n.mul(y, y))), 0.15, 0.27)), gloss=0.05))(*n.xyz())); same(lathe('shaft', [(0.271, 0.0035), (0, 0.0035)], d, 36, None))
    for i in range(4): a = i * TAU / 4 + 0.6; onto(ball(f'screw{i}', 0.011, c, (0.301 * math.cos(a), 0.301 * math.sin(a), 0.0125), (1, 1, 0.35), sub=3))
@thing('pl-bead', set='plug', tex=64, tris=80, origin=O, view=(0, 10), ao=0.0)
def bead(): ball('bead', 0.0115, mat('chrome', '#dfe3e8', 0.92, metal=True), sub=4, lo=2)

@thing('pl-buoy', set='plug', tex=512, tris=1500, origin=O, view=(-24, 14), ao=0.7, cage=0.010)
def buoy():
    q = mat('buoy', make=lambda n: (lambda x, y, z: dict(col=n.mix('#f4f2ec', '#d5161c', n.map(n.math('ABSOLUTE', n.math('SINE', n.mul(n.math('ARCTAN2', y, x), 2.0))), 0.690, 0.715)), gloss=0.55, bump=n.bump(n.noise(0.01, 2), 0.0002)))(*n.xyz()))
    torus('ring', 0.235, 0.064, q, (0, 0, 0.012), (0, 0, 0), 96, 28, (30, 9)); rope = mat('rope', make=lambda n: dict(col='#e8dfc8', gloss=0.1, bump=n.bump(n.wave(0.006, 'DIAGONAL'), 0.002)))
    P = []
    for i in range(16): a = i * TAU / 16; r = 0.306 if i % 4 == 0 else 0.322; P.append((r * math.cos(a), r * math.sin(a), 0.012 + (0.0 if i % 4 == 0 else -0.012)))
    tube('rope', P, 0.0065, rope, 12, 5, 6, 1, closed=True)
    for i in range(4): a = i * TAU / 4; place(o := torus(f'strap{i}', 0.0665, 0.010, mat('strap', '#dfe0e2', 0.4), seg=40, side=10), (0.235 * math.cos(a), 0.235 * math.sin(a), 0.012), (90, 0, math.degrees(a)), (1, 1, 1)); onto(o)
    w = mat('post', '#e9e5da', 0.4); box('bar', (0.40, 0.040, 0.016), w, (0, 0, 0.070), r=0.004); box('post', (0.036, 0.022, 0.21), w, (0, 0, 0.170), r=0.004); board = mat('board', '#d5161c', 0.45); box('board', (0.500, 0.016, 0.290), board, (0, 0, 0.415), r=0.006)
    f = svg('plug_sign', 1000, 580, '<rect width="1000" height="580" rx="26" fill="#fffdf6"/><rect x="16" y="16" width="968" height="548" rx="20" fill="none" stroke="#d5161c" stroke-width="12"/><g text-anchor="middle" font-family="Archivo Black" fill="#1b1b1f"><text x="500" y="128" font-size="74">PLEASE</text><text x="500" y="262" font-size="138" fill="#d5161c">DO NOT</text><text x="500" y="372" font-size="86">PULL THE PLUG</text></g><text x="500" y="492" text-anchor="middle" font-family="Pacifico" font-size="72" fill="#1c5fa8">thank you</text>')
    lab = mat('label', make=lambda n: dict(col=n.img(f)[0], gloss=0.5), texel=2.4)
    for s in (-1, 1): y = 0.0086; same(mesh(f'words{s}', [(-s * -0.238, s * -y * -1, 0.283), (s * -0.238, s * y, 0.283), (s * -0.238, s * y, 0.547), (s * 0.238, s * y, 0.547)], [(0, 1, 2, 3)], lab, None, [(0, 0), (1, 0), (1, 1), (0, 1)]))

@thing('pl-look', set='skip', tex=256, origin=O)
def look():
    """all of it put together, only to have a look at"""
    def add(fn, *Ms):
        seen = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in seen and o.type == 'MESH']
        for o in new:
            for M in Ms[1:]: q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); q.data.transform(M)
            o.data.transform(Ms[0])
    T = Matrix.Translation; R = lambda a, x: Matrix.Rotation(math.radians(a), 4, x); add(octo, Matrix.Identity(4)); add(eye, *[T((s * EYE[0], EYE[1], EYE[2])) @ R(s * 9, 'Z') for s in (-1, 1)]); add(lid, *[T((s * EYE[0], EYE[1], EYE[2])) @ R(s * 9, 'Z') @ R(-34, 'X') for s in (-1, 1)])
    add(hole, Matrix.Identity(4)); add(plug, T((0.62, -0.1, 0.0))); add(arm, T((0.2, 0.1, 0)) @ R(16, 'Y'), T((-0.2, 0.05, 0)) @ R(-20, 'Y')); add(buoy, T((-0.75, -0.1, 0.1)))

if __name__ == '__main__': make()
