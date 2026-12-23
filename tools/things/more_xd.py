# THE LITTLE DECORATIONS AND PROPS (js/xmas/details*.js) AND WHAT'S HUNG FOR CHRISTMAS (js/levels): candles, wrapping paper and ribbon, the dogs' leads,
# shoes by the door, tinsel, paper chains, garlands, pins and tape... See base.py for how each is made.
from base import *
O = dict(ref='-')
sin, cos, pi = math.sin, math.cos, math.pi


# ------------------------------------------------------------------ what a lot of them share
def cloth(name, a, b, size=0.0012, gloss=0.08, depth=0.0004, texel=1.0): return mat(name, make=lambda n: dict(col=n.mix(a, b, n.map(n.noise(size * 14, 3), 0.3, 0.7)), gloss=gloss, bump=n.bump(n.noise(size, 3, 0.7), depth)), texel=texel)
def fur(name='fur', texel=0.8): return mat(name, make=lambda n: dict(col=n.ramp(n.noise(0.005, 4, 0.7), [(0.3, '#d9d5d1'), (0.5, '#f3f1ee'), (0.7, '#ffffff')]), gloss=0.04, bump=n.bump(n.noise(0.004, 4, 0.75), 0.0035)), texel=texel)
def wood(name, dark, light, along='X', texel=1.0, gloss=0.4):
    k = {'X': (0.08, 1, 1), 'Y': (1, 0.08, 1), 'Z': (1, 1, 0.08)}[along]
    def f(n): g = n.noise(0.008, 5, 0.65, at=n.scale(n.obj(), k), distort=0.8); r = n.noise(0.0022, 3, 0.6, at=n.scale(n.obj(), k)); return dict(col=n.ramp(n.add(n.mul(g, 0.7), n.mul(r, 0.3)), [(0.32, dark), (0.68, light)]), gloss=gloss, bump=n.bump(r, 0.0003))
    return mat(name, make=f, texel=texel)
def brass(name='brass', texel=1.0): return mat(name, make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#b98a35'), (0.7, '#e3c06a')]), gloss=0.75), metal=True, texel=texel)
def red_berry(texel=0.8): return mat('berry', make=lambda n: dict(col=n.ramp(n.noise(0.006, 2), [(0.3, '#b10f17'), (0.7, '#e02a26')]), gloss=0.75), texel=texel)
def leafmat(name='holly', a='#1f4d25', b='#3b7a3c', rib='#a9c98d', texel=1.0): return mat(name, make=lambda n: (lambda u, v, q: dict(col=n.mix(n.ramp(n.noise(0.008, 3), [(0.3, a), (0.7, b)]), rib, n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.015, 0.05, 0.75, 0)), gloss=0.6))(*n.xyz(n.uv())), texel=texel)
HO = [(0, 0.02), (0.10, 0.10), (0.20, 0.33), (0.34, 0.17), (0.48, 0.38), (0.62, 0.17), (0.75, 0.29), (0.87, 0.09), (1.0, 0)]
def leaf(name, at, yaw, L, m, rise=0.25, droop=0.25, roll=0.0, cup=0.35, wide=1.0, out=HO):
    """a holly leaf from `at`, pointing `yaw` degrees round (0 = +x), climbing by rise and drooping again at its tip; light enough to use as it is"""
    a = math.radians(yaw); D, K = np.array((cos(a), sin(a), 0)), np.array((-sin(a), cos(a), 0)); R = math.radians(roll); up = np.array((0, 0, 1.0)); K2 = K * cos(R) + up * sin(R); U2 = up * cos(R) - K * sin(R); b0 = np.array(at, 'f8')
    pt = lambda x, y: b0 + D * x * L + K2 * y * L * wide + U2 * (rise * x - droop * x * x + abs(y) * cup) * L
    n = len(out); V = [pt(x, 0) for x, _ in out] + [pt(x, y) for x, y in out[1:-1]] + [pt(x, -y) for x, y in out[1:-1]]; F, U = [], []
    for k in range(n - 1):
        for sg, off in ((1, n - 1), (-1, n - 1 + n - 2)): e = [k, k + 1] + ([off + k + 1] if k + 1 < n - 1 else []) + ([off + k] if k > 0 else []); e = e if sg > 0 else e[::-1]; F.append(e); U += [(0.5 + (0 if q < n else (0.5 if q < n + n - 2 else -0.5)), (q if q < n else (q - n) % (n - 2) + 1) / (n - 1)) for q in e]
    return same(mesh(name, V, F, m, 60, U))
def sheet(name, fn, m, nu, nv, lo): return grid(name, fn, nu, nv, m, lo=lo, smooth=180)


# ------------------------------------------------------------------ M41: the red candle on its gold dish, a ring of holly round it
@thing('xd-candle', tex=192, tris=900, view=(14, 22), cage=0.003, ao=0.55, **O)
def candle():
    def waxm(n): x, y, z = n.xyz(); t = n.map(z, 0.10, 0.145); return dict(col=n.mix(n.ramp(n.noise(0.03, 3), [(0.3, '#9c0d18'), (0.7, '#bb1522')]), '#e2433a', n.mul(t, 0.55)), gloss=0.55, bump=n.bump(n.noise(0.012, 3), 0.0004))
    wax = mat('wax', make=waxm); g = mat('gold', make=lambda n: dict(col=n.ramp(n.noise(0.02, 3), [(0.3, '#b98b35'), (0.7, '#e6c46c')]), gloss=0.75), metal=True)
    lathe('dish', [(0, 0), (0.040, 0), (0.044, 0.002), (0.056, 0.007), (0.0615, 0.012), (0.060, 0.0135), (0.050, 0.0085), (0.040, 0.005), (0, 0.005)], g, 96, 24)
    # the pillar: burnt down a little in the middle, its rim uneven, three runs of wax down it
    H = 0.142; run = lambda a, z: sum(w * np.exp(-((((a - c + pi) % TAU) - pi) / 0.11) ** 2) * np.clip((z - z0) / 0.005, 0, 1) * (0.62 + 0.55 * np.exp(-((z - z0 - 0.007) / 0.007) ** 2)) for c, z0, w in ((-0.55, 0.078, 0.0042), (0.05, 0.112, 0.0034), (0.6, 0.050, 0.0046), (2.6, 0.085, 0.0042), (4.1, 0.06, 0.0044)))
    def pil(U, V):
        a = U * TAU - pi; v = np.interp(V, [0, 0.72, 0.80, 0.86, 1], [0, 1, 1, 1, 1]); r = np.interp(V, [0, 0.72, 0.78, 0.86, 1], [0.0352, 0.0350, 0.0325, 0.0275, 0]); z = np.interp(V, [0, 0.72, 0.78, 0.86, 1], [0.005, H - 0.001, H + 0.001, H - 0.005, H - 0.0065]) + np.sin(a * 2 + 1) * 0.0014 * np.clip((V - 0.55) * 5, 0, 1) * np.clip((1 - V) * 6, 0, 1); r = r + run(a, z) * (V < 0.74)
        return np.sin(a) * r, -np.cos(a) * r, z
    grid('pillar', pil, 144, 90, wax, lo=(20, 14), wrap=True)
    tube('wick', [(0, 0, H - 0.008), (0.0004, 0, H + 0.005), (0.0022, 0.0005, H + 0.0135)], [0.0012, 0.0011, 0.0009], mat('wick', '#1b1512', 0.05, texel=0.6), 8, 4, 4, 2)
    L = leafmat(texel=1.1); r = random.Random(4)
    for i in range(10): a = i * 36 + r.uniform(-6, 6); q = math.radians(a); leaf(f'l{i}', (cos(q) * 0.0365, sin(q) * 0.0365, 0.0085 + (i % 2) * 0.004), a + r.uniform(20, 48) * (1 if i % 2 else -1), 0.036 * r.uniform(0.9, 1.1), L, 0.55, 0.5, r.uniform(-14, 14))
    B = red_berry()
    for i, a in enumerate((12, 24, 18, 132, 144, 250, 262, 256)): q = math.radians(a); d = 0.0425 + (i % 3) * 0.0035; ball(f'b{i}', 0.0046, B, (cos(q) * d, sin(q) * d, 0.0155 + (i % 3 == 2) * 0.006), sub=3, lo=1)


# ------------------------------------------------------------------ M68: a Santa hat, flopped over (it sits on a lamp)
@thing('xd-santa-hat', tex=192, tris=620, view=(20, 12), cage=0.006, ao=0.6, origin=(0, 0, 0), **O)
def santa_hat():
    red = mat('felt', make=lambda n: dict(col=n.ramp(n.noise(0.03, 5, 0.75), [(0.2, '#ad1420'), (0.8, '#cc1f2b')]), gloss=0.06, bump=n.bump(n.noise(0.0014, 3, 0.7), 0.0004)))
    C = np.array(curve([(0, 0, 0.012, 0.074), (0.001, 0, 0.055, 0.066), (0.012, 0, 0.098, 0.052), (0.038, 0, 0.128, 0.038), (0.072, 0, 0.128, 0.027), (0.096, 0, 0.098, 0.018), (0.104, 0, 0.060, 0.010)], 24)); T = np.gradient(C[:, :3], axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N2 = np.c_[-T[:, 2], T[:, 1] * 0, T[:, 0]]; L = np.linspace(0, 1, len(C))
    def f(U, V):
        a = U * TAU; g = lambda A: np.interp(V, L, A); r = g(C[:, 3]); fold = np.sin(a * 3 + V * 9) * 0.10 + np.sin(a * 5 - V * 14 + 1) * 0.06 + np.exp(-((V - 0.42) / 0.05) ** 2) * -0.16 * np.cos(a) + np.exp(-((V - 0.62) / 0.05) ** 2) * -0.14 * np.cos(a); r = r * (1 + fold * np.clip(V * 5, 0, 1)); ca, sa = np.cos(a), np.sin(a)
        return g(C[:, 0]) - g(N2[:, 0]) * ca * r, sa * r, g(C[:, 2]) - g(N2[:, 2]) * ca * r
    sheet('hat', f, red, 120, 110, (14, 13)); F = fur()
    t = torus('trim', 0.0735, 0.0165, F, (0, 0, 0.013), seg=160, side=40, lo=(20, 7)); warp(t, lambda P: np.c_[P[:, :2], np.maximum(P[:, 2] + np.sin(np.arctan2(P[:, 1], P[:, 0]) * 4) * 0.0012, 0)]); puff(t, lambda p, n: noise(p, 0.009, 3, 4) * 0.0028)
    b = ball('bobble', 0.0215, F, (0.106, 0, 0.042), sub=6, lo=2); puff(b, lambda p, n: noise(p, 0.008, 5, 4) * 0.0035)


# ------------------------------------------------------------------ R24: a coir doormat (its words are put on it by the game)
@thing('xd-doormat', tex=256, tris=150, view=(20, 40), cage=0.004, ao=0.5, **O)
def doormat():
    W, D, H = 0.70, 0.42, 0.017
    def coir(n):
        x, y, z = n.xyz(); f = n.noise(0.0028, 4, 0.8, distort=1.5); g = n.noise(0.03, 3); edge = n.math('MINIMUM', n.math('SUBTRACT', W / 2, n.math('ABSOLUTE', x)), n.math('SUBTRACT', D / 2, n.math('ABSOLUTE', y))); band = n.mul(n.map(edge, 0.026, 0.028), n.map(edge, 0.042, 0.044, 1, 0)); c = n.ramp(n.add(n.mul(f, 0.85), n.mul(g, 0.15)), [(0.36, '#5f3f1c'), (0.5, '#a57840'), (0.62, '#dcb676')]); return dict(col=n.mix(c, '#3a2513', n.mul(band, n.map(f, 0.2, 0.5, 0.75, 1))), gloss=0.03, bump=n.bump(f, 0.0035))
    rub = mat('rubber', '#1f1d1b', 0.2, texel=0.4)
    box('back', (W, D, 0.004), rub, (0, 0, 0.002), r=0.001); m = box('pile', (W - 0.006, D - 0.006, H - 0.003), mat('coir', make=coir), (0, 0, 0.003 + (H - 0.003) / 2), r=0.004, seg=3, lo=1)
    warp(m, lambda P: P + np.c_[noise(P, 0.02, 1, 2) * 0.0010, noise(P, 0.02, 2, 2) * 0.0010, P[:, 2] * 0])


# ------------------------------------------------------------------ R9: what's left on the floor round the tree
def star_svg(x, y, r, k, c): return f'<path transform="translate({x} {y}) rotate({k})" fill="{c}" d="M' + 'L'.join(f'{sin(i * pi / 5) * (r if i % 2 == 0 else r * .42):.1f} {-cos(i * pi / 5) * (r if i % 2 == 0 else r * .42):.1f}' for i in range(10)) + 'Z"/>'
def flake_svg(x, y, r, k, c): return f'<g transform="translate({x} {y}) rotate({k})" stroke="{c}" stroke-width="{r * .13:.1f}" stroke-linecap="round" fill="none">' + ''.join(f'<g transform="rotate({a})"><path d="M0 0V{-r}M0 {-r * .55}L{r * .26:.1f} {-r * .82:.1f}M0 {-r * .55}L{-r * .26:.1f} {-r * .82:.1f}"/></g>' for a in range(0, 360, 60)) + '</g>'
def deer_svg(x, y, s, c, flip=1): return f'<g transform="translate({x} {y}) scale({s * flip} {s})" fill="{c}"><path d="M-34 4C-34 -8 -20 -10 -6 -9C8 -9 16 -12 22 -26L26 -38C30 -44 40 -42 48 -34L46 -28L36 -27C34 -14 32 0 26 6L28 40H22L18 12H-20L-22 40H-28L-30 14C-34 12 -34 8 -34 4Z"/><path d="M30 -40C26 -52 30 -60 24 -70M28 -52L18 -56M27 -60L36 -68M36 -40C38 -52 46 -54 46 -66M41 -51L50 -50" stroke="{c}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-34 0L-42 -6L-36 6Z"/></g>'
def torn(name, art, back, seed, curl=1):
    """a torn-off sheet of wrapping paper lying on the floor: creased where the box was, one end rolling over to show its white back"""
    W, D = 0.32, 0.24; pic = svg(name, 1024, 768, art)
    def paper(n): u, v, _ = n.xyz(n.uv()); c, a = n.img(pic, n.vec(u, v, 0)); over = n.map(u, 0.862, 0.866) if curl > 0 else n.map(u, 0.134, 0.138, 1, 0); fine = n.noise(0.014, 4, 0.6); return dict(col=n.mix(c, n.ramp(fine, [(0.3, '#e9e7e2'), (0.7, '#faf9f6')]), over), gloss=0.5, bump=n.bump(fine, 0.0012))
    def f(U, V):
        q = U if curl > 0 else 1 - U; s = (U - 0.5) * W; edge = np.minimum(np.minimum(U, 1 - U) * W, np.minimum(V, 1 - V) * D); P = np.c_[U.ravel() * W, V.ravel() * D, np.full(U.size, seed * 0.3)]; jag = noise(P, 0.012, seed, 3).reshape(U.shape) * 0.006 * np.exp(-edge / 0.010); y = (V - 0.5) * D + jag
        z = 0.0018 + np.abs(noise(P, 0.11, seed + 1, 2).reshape(U.shape)) * 0.016 + np.maximum(0, 0.010 - np.abs(U - 0.36) * W * 0.34) + np.maximum(0, 0.007 - np.abs(V - 0.42 - (U - 0.5) * 0.12) * D * 0.4); k = np.clip((q - 0.74) / 0.26, 0, 1); R = 0.020 + 0.004 * V; t = k * 4.6; s0 = (0.74 - 0.5) * W; sx = np.where(q > 0.74, s0 + np.sin(t) * R, (q - 0.5) * W); zz = np.where(q > 0.74, z * (1 - k) + (1 - np.cos(t)) * R, z); return (sx if curl > 0 else -sx) + jag * 0.7, y, zz + 0.0004
    sheet('paper', f, mat(name, make=paper), 110, 80, (17, 8))
P_ST = '<rect width="1024" height="768" fill="#1c5a2c"/>' + ''.join(star_svg(64 + i * 150 + (j % 2) * 75, 60 + j * 108, (46, 24, 34)[(i + j) % 3], (i * 17 + j * 31) % 40 - 20, ('#d9b23f', '#f0d47c', '#e6c359')[(i * 2 + j) % 3]) for j in range(8) for i in range(8))
P_SN = '<rect width="1024" height="768" fill="#1d3a8c"/>' + ''.join(flake_svg(60 + i * 160 + (j % 2) * 80, 56 + j * 112, (52, 26, 38)[(i + j) % 3], (i * 13 + j * 7) % 30, ('#ffffff', '#c3d4f2')[(i + j) % 2]) for j in range(8) for i in range(8))
P_SR = '<rect width="1024" height="768" fill="#d6b04a"/>' + ''.join(f'<rect x="0" y="{j * 96}" width="1024" height="34" fill="#c01226"/><rect x="0" y="{j * 96 + 40}" width="1024" height="6" fill="#8f0c1b"/><rect x="0" y="{j * 96 + 62}" width="1024" height="4" fill="#f6e6ad"/>' for j in range(9))
P_DE = '<rect width="1024" height="768" fill="#f4eede"/>' + ''.join(deer_svg(90 + i * 190 + (j % 2) * 95, 90 + j * 150, 1.15, '#bb1526', -1 if j % 2 else 1) + star_svg(185 + i * 190 + (j % 2) * 95, 80 + j * 150, 15, 10, '#c9a24a') for j in range(6) for i in range(7))
Q = dict(tex=192, tris=300, view=(20, 38), cage=0.004, ao=0.5, **O)
@thing('xd-paper-stars', **Q)
def paper_stars(): torn('wrap-stars', P_ST, None, 1)
@thing('xd-paper-snow', **Q)
def paper_snow(): torn('wrap-snow', P_SN, None, 2, -1)
@thing('xd-paper-stripe', **Q)
def paper_stripe(): torn('wrap-stripe', P_SR, None, 3)
@thing('xd-paper-deer', **Q)
def paper_deer(): torn('wrap-deer', P_DE, None, 4, -1)

def satin(name, a, b, texel=1.0): return mat(name, make=lambda n: dict(col=n.ramp(n.add(n.mul(n.noise(0.012, 2), 0.5), n.mul(n.wave(0.0012, 'X', at=n.scale(n.uv(), (0, 0.02, 0))), 0.5)), [(0.25, a), (0.75, b)]), gloss=0.85), texel=texel)
def rosette(m, at=(0, 0, 0), R=0.036, k=1.0):
    """a stick-on bow: three rounds of loops, each a strip going out and back"""
    n0 = 0
    for tier, (n, rr, z0, h, w) in enumerate(((8, 1.0, 0.002, 0.42, 0.30), (7, 0.78, 0.006, 0.62, 0.27), (5, 0.48, 0.012, 0.74, 0.24))):
        for i in range(n):
            a = (i + tier * 0.5) / n * TAU + tier * 0.2; D, K = np.array((cos(a), sin(a), 0)), np.array((-sin(a), cos(a), 0)); L = R * rr; pr = curve([(0.05, 0), (0.55, 0.02), (0.96, h * 0.35), (0.86, h * 0.9), (0.45, h * 0.8), (0.04, h * 0.25)], 6); lo = [pr[j] for j in range(0, len(pr), 5)]
            def strip(nm, P):
                V, F, U = [], [], []
                for j, (x, z) in enumerate(P): t = j / (len(P) - 1); hw = w * R * (0.30 + 0.70 * sin(t * pi) ** 0.6) / 2; c = np.array(at) + D * x * L + np.array((0, 0, z0 + z * L)); V += [c - K * hw, c + K * hw]; U.append(t)
                for j in range(len(P) - 1): F.append((j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2))
                return mesh(nm, V, F, m, 180, [q for j in range(len(P) - 1) for q in ((U[j], 0), (U[j], 1), (U[j + 1], 1), (U[j + 1], 0))])
            o = strip(f'lp{n0}', pr); LOW[o.name] = strip(f'lp{n0}_lo', lo); n0 += 1
    ball('eye', R * 0.13, m, (at[0], at[1], at[2] + R * 0.62), sub=3, lo=1)
def curled(m, x0, x1, turns, r0, y=0.0, w=0.0055, name='curl', lift=0.0):
    """curling ribbon: a flat strip wound in loose rings, lying along x"""
    P = []; n = int(turns * 14)
    for i in range(n + 1): t = i / n; r = r0 * (0.75 + 0.25 * sin(t * 9 + x0 * 80)); a = t * turns * TAU; P.append((x0 + (x1 - x0) * t + cos(a) * r * 0.5, y + sin(t * 5) * 0.010 + sin(a) * r, 0.0012 + r - cos(a) * r + lift * t))
    def strip(nm, P):
        V, F, U = [], [], []
        for j, p in enumerate(P): V += [(p[0] - w / 2, p[1], p[2]), (p[0] + w / 2, p[1], p[2])]
        for j in range(len(P) - 1): F.append((j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2)); U += [(j / len(P), 0), (j / len(P), 1), ((j + 1) / len(P), 1), ((j + 1) / len(P), 0)]
        return mesh(nm, V, F, m, 180, U)
    o = strip(name, P); LOW[o.name] = strip(name + '_lo', P[::2]); return o
GO, RE, SI, GR, BU = ('#b78a2c', '#f0d078'), ('#97101c', '#dc2b36'), ('#8f979f', '#eef1f4'), ('#176235', '#3da463'), ('#143f96', '#3a78dc')
Q = dict(tex=96, tris=420, view=(20, 30), cage=0.003, ao=0.6, **O)
def ribbon_lot(cr, cb, at): curled(satin('rib', *cr), -0.12, 0.12, 6, 0.0115); curled(satin('rib', *cr), -0.05, 0.10, 3.5, 0.010, 0.030, name='curl2'); cb and rosette(satin('bow', *cb), at)
@thing('xd-ribbon-1', **Q)
def ribbon1(): ribbon_lot(GO, RE, (0.02, -0.012, 0))
@thing('xd-ribbon-2', **Q)
def ribbon2(): ribbon_lot(RE, GO, (-0.03, -0.010, 0))
@thing('xd-ribbon-3', **Q)
def ribbon3(): ribbon_lot(SI, BU, (0.04, -0.008, 0))
@thing('xd-ribbon-4', tex=64, **{k: v for k, v in Q.items() if k != 'tex'})
def ribbon4(): ribbon_lot(GR, None, None)
@thing('xd-bow', tex=96, tris=330, view=(20, 30), cage=0.003, ao=0.6, **O)
def bow(): rosette(satin('bow', *RE), (0, 0, 0), 0.040)

@thing('xd-paper-ball', tex=128, tris=190, view=(20, 18), cage=0.012, ao=0.75, **O)
def paper_ball():
    """pale: the game colours each one"""
    def col(n): v = n.voronoi(0.020, 'F1', out='Distance'); s = n.map(v, 0.0045, 0.0055, 1, 0); return dict(col=n.mix('#c9c9c9', '#ffffff', s), gloss=0.45, bump=n.bump(n.noise(0.006, 4, 0.7), 0.0012))
    b = ball('b', 0.047, mat('paper', make=col), (0, 0, 0.047), sub=6, lo=2)
    puff(b, lambda p, k: (np.abs(noise(p, 0.034, 3, 2)) * -0.034 + np.abs(noise(p, 0.016, 7, 2)) * -0.012 + 0.006)); LOW[b.name] and _drop_low(b)
def _drop_low(o):
    """(let the light one be thinned out of the crumpled one, not the round ball it began as)"""
    q = LOW.pop(o.name, None)
    if q and not isinstance(q, str): bpy.data.objects.remove(q)
@thing('xd-sweet-wrapper', tex=96, tris=130, view=(20, 40), cage=0.004, ao=0.6, **O)
def sweet_wrapper():
    """a twist wrapper, empty: a flattened middle, a crinkled fan at each end. Pale: the game colours each one"""
    def foil(n): return dict(col=n.ramp(n.noise(0.006, 3, 0.6), [(0.3, '#b9b9b9'), (0.7, '#ffffff')]), gloss=0.9, bump=n.bump(n.noise(0.003, 3, 0.6), 0.0008))
    def f(U, V):
        a = U * TAU; r = np.interp(V, [0, 0.16, 0.27, 0.36, 0.64, 0.73, 0.84, 1], [0.0210, 0.0120, 0.0028, 0.0105, 0.0105, 0.0028, 0.0120, 0.0210]); fan = np.clip(np.abs(V - 0.5) * 2 - 0.46, 0, 1) * 1.8; z = np.sin(a) * r * (0.30 + 0.12 * np.cos(a * 2)) + np.sin(a * 6 + V * 3) * 0.0026 * fan + np.abs(np.sin(a * 5 + V * 22)) * 0.0010; return (V - 0.5) * 0.088 + np.cos(a * 6) * 0.0020 * fan, np.cos(a) * r, z + 0.0050
    sheet('w', f, mat('foil', make=foil), 96, 80, (7, 9))


# ------------------------------------------------------------------ M34: Max's lead (red) and Archie's (blue), hung up on their rail
@thing('xd-leads', tex=256, tris=1150, view=(20, 6), cage=0.003, ao=0.6, origin=(0, 0, -0.5645), **O)
def leads():
    """the middle of the rail's back is 0.5645 above 0, 0, 0; the name tags' words are the game's"""
    b = box('rail', (0.20, 0.016, 0.05), wood('oak', '#7a4c26', '#b07b45'), (0, -0.008, 0), r=0.004, seg=3); ir = mat('iron', make=lambda n: dict(col=n.ramp(n.noise(0.006, 3), [(0.3, '#232323'), (0.7, '#3b3a39')]), gloss=0.45, bump=n.bump(n.noise(0.004, 3), 0.0003)), texel=0.8); st = mat('steel', '#c5cacf', 0.8, True, texel=0.7); br = brass()
    for sx in (-0.082, 0.082): ball(f'sc{sx}', 0.0040, br, (sx, -0.0155, 0), scale=(1, 0.5, 1), sub=3, lo=1); onto(bpy.data.objects[f'sc{sx}'])
    for k, (x, a, b2) in enumerate(((-0.05, '#8e0f1b', '#cf2431'), (0.05, '#153f92', '#2f6fd6'))):
        slab(f'pl{k}', [(cos(t) * 0.011, sin(t) * 0.020) for t in np.linspace(0, TAU, 25)[:-1]], 0.004, ir, (x, -0.0175, 0.0), bevel=0.001, lo=0)
        tube(f'hk{k}', [(x, -0.018, 0.004), (x, -0.034, 0.000), (x, -0.050, -0.004), (x, -0.058, 0.006), (x, -0.056, 0.016)], [0.0042, 0.0040, 0.0038, 0.0036, 0.0034], ir, 10, 6, 5, 2); ball(f'kn{k}', 0.0052, ir, (x, -0.056, 0.018), sub=3, lo=1)
        web = mat(f'web{k}', make=lambda n, a=a, b2=b2: (lambda u, v, q: (lambda w, e: dict(col=n.mix(n.ramp(w, [(0.2, a), (0.8, b2)]), '#f0ead8', n.mul(e, 0.75)), gloss=0.12, bump=n.bump(w, 0.0004)))(n.math('FRACT', n.add(n.mul(u, 180), n.mul(n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)), 3))), n.mul(n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('ABSOLUTE', n.math('SUBTRACT', v, 0.5)), 0.34)), 0.03, 0.05, 1, 0), n.map(n.math('FRACT', n.mul(u, 90)), 0.3, 0.4, 0, 1))))(*n.xyz(n.uv())), texel=1.0)
        # the strap: the hand loop over the hook, both sides hanging, the clip at the bottom
        s = 1 if k else -1; P = [(x + 0.002, -0.0455, 0.004), (x - 0.020 * s, -0.045, -0.055), (x - 0.026 * s, -0.041, -0.18), (x - 0.018 * s, -0.036, -0.33), (x - 0.004 * s, -0.034, -0.455), (x, -0.036, -0.492)]; ribbon(f'st{k}', P, 0.0145, web, up=[(0, 1, 0.1), (0.25 * s, 1, 0), (0.5 * s, 1, 0), (0.9, 0.5, 0), (1, 0.15, 0), (1, 0, 0)], n=10, lon=3, thick=0.0022)
        P = [(x - 0.002, -0.0475, 0.004), (x + 0.022 * s, -0.047, -0.060), (x + 0.028 * s, -0.045, -0.19), (x + 0.020 * s, -0.042, -0.34), (x + 0.006 * s, -0.040, -0.455), (x, -0.0385, -0.492)]; ribbon(f'su{k}', P, 0.0145, web, up=[(0, 1, 0.1), (-0.25 * s, 1, 0), (-0.5 * s, 1, 0), (-0.9, 0.5, 0), (1, -0.15, 0), (1, 0, 0)], n=10, lon=3, thick=0.0022)
        box(f'sew{k}', (0.017, 0.007, 0.018), mat(f'lea{k}', '#4a2e1c', 0.35, texel=0.6), (x, -0.0375, -0.486), r=0.0015); torus(f'rg{k}', 0.0085, 0.0018, st, (x, -0.038, -0.502), (90, 0, 0), 40, 10, (12, 5)); tube(f'cl{k}', [(x, -0.038, -0.509), (x + 0.0065, -0.038, -0.518), (x + 0.006, -0.038, -0.531), (x, -0.038, -0.537), (x - 0.006, -0.038, -0.531), (x - 0.0065, -0.038, -0.518)], 0.0021, st, 10, 5, 6, 2, closed=True)
        slab(f'tg{k}', [(a_ * 0.0175 + c_ * 0.003 * cos(t), b_ * 0.0085 - 0.0005 + d_ * 0.003 * sin(t)) for a_, b_, c_, d_, t0 in ((1, 1, 1, 1, 0), (-1, 1, 1, 1, 90), (-1, -1, 1, 1, 180), (1, -1, 1, 1, 270)) for t in np.radians(np.linspace(t0, t0 + 90, 5))], 0.0022, br, (x, -0.0480, -0.555), bevel=0.0006, lo=0); torus(f'tr{k}', 0.0050, 0.0010, st, (x, -0.044, -0.5415), (0, 90, 0), 24, 8, (9, 4))


# ------------------------------------------------------------------ frames, their openings exactly the size of the photos the game puts in them
def moulding(name, w, h, prof, m, at=(0, 0, 0)):
    """a frame round an opening w x h (across, up): prof = [(out from the opening, forward)], mitred at its corners. Its back's at y = 0"""
    V, F, U = [], [], []
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        for a, f in prof: V.append((sx * (w / 2 + a) + at[0], -f + at[1], sz * (h / 2 + a) + at[2]))
    n = len(prof); L = np.r_[0, np.cumsum([math.dist(prof[i], prof[i + 1]) for i in range(n - 1)])]; L = L / L[-1]
    for k in range(4):
        q = (k + 1) % 4
        for i in range(n - 1): F.append((k * n + i, k * n + i + 1, q * n + i + 1, q * n + i)); U += [(0, L[i]), (0, L[i + 1]), (1, L[i + 1]), (1, L[i])]
    o = mesh(name, V, F, m, 35, U); same(o); return o
TILT = (-math.degrees(0.15), 0, 0)
def tipped(z, *L):
    for o in L: place(o, (0, 0, -z)); place(o, (0, 0, z), TILT)
@thing('xd-frame-tasha', tex=128, tris=170, view=(24, 14), cage=0.002, ao=0.5, origin=(0, 0, 0), **O)
def frame_tasha():
    """silver, beaded, for a picture 0.13 x 0.1 with its middle 0.066 up, leaning back; a velvet back and its strut"""
    sv = mat('silver', make=lambda n: (lambda u, v, q: dict(col=n.ramp(n.noise(0.012, 3), [(0.3, '#a9aeb4'), (0.7, '#eef0f2')]), gloss=0.8))(*n.xyz(n.uv())), metal=True); vel = mat('velvet', make=lambda n: dict(col=n.ramp(n.noise(0.003, 3), [(0.3, '#15161c'), (0.7, '#25262f')]), gloss=0.04), texel=0.5)
    f = moulding('fr', 0.13, 0.10, [(0, 0.0065), (0.0005, 0.0085), (0.003, 0.0100), (0.006, 0.0095), (0.0085, 0.0110), (0.0115, 0.0090), (0.0125, 0.0045), (0.0125, -0.0055)], sv, (0, 0, 0.066)); b = box('bk', (0.152, 0.003, 0.122), vel, (0, 0.004, 0.066)); p = box('mount', (0.131, 0.002, 0.101), mat('mount', '#d9d6cf', texel=0.3), (0, -0.0046, 0.066)); L = [f, b, p]
    for sx in (-1, 1):
        for i in range(17): L.append(onto(ball(f'bd{sx}{i}', 0.0016, sv, (sx * 0.0735, -0.0106, 0.066 - 0.050 + i * 0.00625), sub=2)))
    for sz in (-1, 1):
        for i in range(23): L.append(onto(ball(f'be{sz}{i}', 0.0016, sv, (-0.0688 + i * 0.00625, -0.0106, 0.066 + sz * 0.0585), sub=2)))
    tipped(0.066, *L); box('strut', (0.030, 0.0025, 0.108), vel, (0, 0.036, 0.054), (27, 0, 0), taper=(0.5, 1))
@thing('xd-frame-grandad', set='sandybay', tex=192, tris=420, view=(20, 12), cage=0.002, ao=0.5, origin=(0, 0, 0), **O)
def frame_grandad():
    """an old gold frame for Grandad's photo (0.12 x 0.155, its middle 0.1 up, leaning back: nothing over any of it), a sprig of holly tucked in its top right corner"""
    def gilt(n): e = n.noise(0.010, 4, 0.7); return dict(col=n.ramp(e, [(0.28, '#7d4f1c'), (0.42, '#b98a35'), (0.72, '#edd081')]), gloss=0.65, bump=n.bump(e, 0.0003))
    g = mat('gilt', make=gilt, metal=True); w = wood('bkw', '#4b2f1a', '#6d4a2b', 'Z', 0.5, 0.2)
    f = moulding('fr', 0.12, 0.155, [(0, 0.0075), (0.0008, 0.0098), (0.0028, 0.0105), (0.0045, 0.0090), (0.0075, 0.0105), (0.0110, 0.0150), (0.0145, 0.0160), (0.0165, 0.0135), (0.0172, 0.0060), (0.0172, -0.0070)], g, (0, 0, 0.1)); b = box('bk', (0.150, 0.003, 0.185), w, (0, 0.0055, 0.1)); p = box('mount', (0.121, 0.002, 0.156), mat('mount', '#d9d2c2', texel=0.3), (0, -0.0060, 0.1)); L = [f, b, p]
    for sx in (-1, 1):
        for sz in (-1, 1): o = torus(f'co{sx}{sz}', 0.0065, 0.0014, g, (sx * 0.0725, -0.0150, 0.1 + sz * 0.0900), (90, 0, 0), 28, 8); L.append(onto(o)); L.append(onto(ball(f'cb{sx}{sz}', 0.0030, g, (sx * 0.0725, -0.0155, 0.1 + sz * 0.0900), sub=3)))
    tipped(0.1, *L); box('strut', (0.034, 0.003, 0.165), w, (0, 0.050, 0.080), (30, 0, 0), taper=(0.5, 1))
    H = leafmat(texel=1.2); B = red_berry(1.0)
    for i, (yaw, L_, rl) in enumerate(((22, 0.050, 0), (78, 0.052, 0), (140, 0.040, 0))): l = leaf(f'l{i}', (0, 0, 0), yaw, L_, H, 0.15, 0.35); place(l, (0.0745, -0.0125 + (i == 1) * 0.002, 0.1950), (90, 0, 0))
    for i, (x, z) in enumerate(((0.0735, 0.1975), (0.0805, 0.1925), (0.0805, 0.2010))): ball(f'by{i}', 0.0052, B, (x, -0.0150, z), sub=3, lo=1)


# ------------------------------------------------------------------ M33 (Tewkes Road): the peg rail Grandad's cap and scarf hang on
@thing('xd-pegs', set='tewkes', tex=128, tris=330, view=(24, 12), cage=0.003, ao=0.6, origin=(0, 0, 0), **O)
def pegs():
    W = wood('oak', '#5a3620', '#8f6036'); br = brass(); box('rail', (0.24, 0.018, 0.052), W, (0, -0.009, 0), r=0.005, seg=3)
    for x in (-0.105, 0.105): lathe(f's{x}', [(0, 0), (0.0045, 0), (0.0040, 0.0014), (0, 0.0020)], br, 16, 8); place(bpy.data.objects[f's{x}'], (x, -0.018, 0), (90, 0, 0)); onto(bpy.data.objects[f's{x}'])
    for x in (-0.07, 0.07): lathe(f'p{x}', curve([(0.0, 0.0), (0.0115, 0.0), (0.0115, 0.003), (0.0070, 0.006), (0.0052, 0.016), (0.0056, 0.030), (0.0090, 0.038), (0.0112, 0.045), (0.0090, 0.052), (0.0, 0.054)], 4), br, 32, 10); place(bpy.data.objects[f'p{x}'], (x, -0.018, 0), (84, 0, 0))


# ------------------------------------------------------------------ M18: THE REMOTE, taped to its string by Paul
@thing('xd-remote', tex=256, tris=560, view=(18, 42), cage=0.0025, ao=0.6, origin=(0, 0, 0), **O)
def remote():
    blk = mat('plastic', make=lambda n: dict(col=n.ramp(n.noise(0.03, 3), [(0.3, '#1a1a1c'), (0.7, '#242427')]), gloss=0.4, bump=n.bump(n.noise(0.0008, 2), 0.00006)))
    key = lambda c, nm: mat(nm, c, 0.25, texel=1.4)
    def body(U, V):
        a = U * TAU; k = np.interp(V, [0, 0.03, 0.10, 0.90, 0.97, 1], [0.0, 0.90, 1.0, 1.0, 0.90, 0.0]); y = 0.095 - np.interp(V, [0, 0.03, 0.10, 0.90, 0.97, 1], [0, 0, 0.012, 0.178, 0.19, 0.19]); hw = 0.0245 + 0.0015 * np.cos((V - 0.5) * 6); c, s = np.cos(a), np.sin(a); p = 0.42; return np.sign(c) * np.abs(c) ** p * hw * k, y, 0.0102 + np.sign(s) * np.abs(s) ** p * 0.0100 * k + 0.0010 * k * np.maximum(s, 0)
    b = grid('body', body, 90, 80, blk, lo=(12, 7), wrap=True)
    T = 0.0212; r = 0
    def keyat(nm, x, y, w, d, c, h=0.0014): o = box(nm, (w, d, h * 2), c, (x, y, T), r=0.0009, seg=2); return onto(o)
    kg, kr, kw = key('#5c5f66', 'kg'), key('#c5202c', 'kr'), key('#c9ccd2', 'kw')
    cyl('pow', 0.0045, 0.0045, 0.0016, kr, (-0.015, 0.081, T - 0.0002), bevel=0.0005); onto(bpy.data.objects['pow']); keyat('src', 0.013, 0.081, 0.013, 0.006, kg)
    for j in range(4):
        for i in range(3): r += 1; keyat(f'n{r}', (i - 1) * 0.0145, 0.066 - j * 0.0105, 0.0105, 0.0068, kg)
    torus('ring', 0.0128, 0.0026, kg, (0, 0.0105, T), seg=64, side=12); onto(bpy.data.objects['ring']); cyl('ok', 0.0062, 0.0062, 0.0016, kw, (0, 0.0105, T - 0.0002), bevel=0.0005); onto(bpy.data.objects['ok'])
    for i, c in enumerate(('#d0222c', '#2f9a48', '#e2b71f', '#2c63c4')): keyat(f'c{i}', (i - 1.5) * 0.0112, -0.0095, 0.0082, 0.0042, key(c, f'kc{i}'))
    for i in (-1, 1): keyat(f'v{i}', i * 0.0145, -0.0230, 0.0085, 0.0135, kg)
    keyat('mu', 0, -0.0230, 0.0095, 0.0062, kg)
    # gaffer tape round it, with what Paul wrote
    L = svg('remote-tape', 1000, 640, '<rect width="1000" height="640" fill="#b9b3a6"/><g font-family="Kaushan Script" font-size="138" fill="#1d1b1a" text-anchor="middle"><text x="500" y="290">THE REMOTE.</text><text x="500" y="510">STAYS HERE.</text></g>')
    def tape(n):
        x, y, z = n.xyz(); u = n.map(x, -0.0235, 0.0235, 0, 1, False); v = n.map(y, -0.0855, -0.0545, 0, 1, False); c, a = n.img(L, n.vec(u, v, 0)); top = n.map(z, 0.0195, 0.0200); w = n.add(n.wave(0.0011, 'X'), n.wave(0.0011, 'Y')); return dict(col=n.mix(n.mix('#b9b3a6', c, top), '#8f897d', n.mul(n.map(w, 0.6, 1.6, 0, 1), 0.25)), gloss=0.35, bump=n.bump(w, 0.00012))
    def tp(U, V): a = U * TAU; c, s = np.cos(a), np.sin(a); p = 0.42; hw = 0.0262; return np.sign(c) * np.abs(c) ** p * hw, -0.054 - V * 0.032, np.maximum(0.0104 + np.sign(s) * np.abs(s) ** p * 0.0108 + 0.0011 * np.maximum(s, 0), 0.0001)
    grid('tape', tp, 96, 24, mat('tape', make=tape, texel=2.0), lo=(14, 1), wrap=True)
    # garden string: twice round it over the tape and away
    st = mat('string', make=lambda n: (lambda u, v, q: dict(col=n.ramp(n.math('FRACT', n.add(n.mul(u, 60), v)), [(0.1, '#a58c5c'), (0.6, '#d6c294')]), gloss=0.05, bump=n.bump(n.math('FRACT', n.add(n.mul(u, 60), v)), 0.0003)))(*n.xyz(n.uv())), texel=0.7)
    for k, y in enumerate((-0.0475, -0.0445)): o = grid(f'wd{k}', lambda U, V, y=y: (lambda a, b: (np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.42 * (0.0252 + 0.0013 * (1 + np.cos(b))), y + 0.0014 * np.sin(b), np.maximum(0.0104 + np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.42 * (0.0103 + 0.0013 * (1 + np.cos(b))) + 0.0010 * np.maximum(np.sin(a), 0), 0.0002)))(U * TAU, V * TAU), 72, 10, st, lo=(12, 3), wrap=True)
    ball('kn', 0.0036, st, (0.004, -0.046, 0.0232), (1.2, 1, 0.7), sub=3, lo=1); tube('away', [(0.004, -0.047, 0.0235), (0.012, -0.060, 0.0240), (0.027, -0.076, 0.0130), (0.024, -0.105, 0.0017), (0.004, -0.135, 0.0016), (-0.012, -0.165, 0.0016), (0.004, -0.205, 0.0016)], 0.0014, st, 8, 4, 8, 2); tube('end', [(0.004, -0.045, 0.0235), (-0.006, -0.036, 0.0240), (-0.014, -0.034, 0.0232)], 0.0014, st, 8, 4, 6, 1)


# ------------------------------------------------------------------ M26: Michael's black shoes, polished; Sophie's pink boots
@thing('xd-shoes-michael', tex=256, tris=1500, cage=0.006, view=(-36, 28), **O)
def shoes_michael():
    from clothes import Shoe, pair, TR, VR, LV, MM, painted, hx, coat, line, stitch, sm
    S_ = Shoe(TR, VR, 14, inn=((0.92, 2.5), (0.82, 1.5), (0.78, -14))); lea = mat('leather', make=painted(lambda n: n.bump(n.noise(3 * MM, 4, 0.7), 0.25 * MM)))
    def det(x, y, z, u, v):
        X = np.abs(x); out = v < S_.rim; c = np.tile(hx('#17171a'), (len(x), 1)); g = np.where(out, 0.88, 0.1); h = 0 * x; sh = np.exp(-((y + 104) / 16) ** 2) * (z > 40) + np.exp(-((y - 112) / 14) ** 2) * (z > 40); c = c + (np.clip(sh, 0, 1) * 0.10 * out)[:, None]
        for P, ok, q in (([(0, -76), (18, -73), (34, -64), (50, -50)], z > 30, (X, y)), ([(0, -79), (18, -76), (34, -67), (50, -53)], z > 30, (X, y)), ([(31, 18), (27, 0), (25, -24), (21, -46), (0, -52)], z > 52, (X, y)), ([(46, 26), (60, 44), (72, 62), (80, 78)], True, (y, z))): d, l = line(*q, P); k = stitch(d, l, 0.7, 2.2, 1.4) * out * ok; h = h - 0.55 * np.exp(-(d / 0.9) ** 2) * out * ok; c = coat(c, '#4a4a50', k * 0.6)
        gap = (X < np.interp(y, [-48, -4], [5, 11])) & (y > -48) & (y < 0) & out & (z > 54); h = h - 1.8 * gap; cr = np.sin(y * 0.9 + X * 0.15) * np.exp(-((y + 46) / 12) ** 2) * (X < 40) * out; h = h + cr * 0.35; c = coat(c, '#7b5a3a', sm(S_.rim + 0.05, S_.rim + 0.15, v)); return h, c, g
    S_.upper(lea, det, lo=20, lv=LV); S_.sole(mat('rubber', make=lambda n: dict(col='#0d0d0e', gloss=0.35), texel=0.7), [(0, 0, 0), (0.07, 3.5, 0.6), (0.5, 4.6, 10), (0.88, 4.6, 24.5), (0.96, 3.2, 27), (1, -1.5, 28)], lo=20, lv=[0, 0.07, 0.88, 0.96, 1], cap='#1a1a1b')
    lac = mat('lace', make=lambda n: dict(col='#0a0a0b', gloss=0.12, bump=n.bump(n.wave(1.2 * MM, 'DIAGONAL'), 0.4 * MM))); S_.tongue(lea, [(-14, 88), (-4, 97), (6, 107), (13, 114), (18, 115), (17, 104), (10, 90)], 22, detail=lambda x, y, z, u, v: (0 * x, np.tile(hx('#141416'), (len(x), 1)), 0.6))
    for i in range(4): y = -42 + i * 11; S_.lace('k%d' % i, [(16, y), (0, y + 1), (-16, y)], 5.0, lac, 1.8, 1.4, 1.3)
    pair(0.105, 0.098, 6, L=0.262)
@thing('xd-boots-sophie', tex=256, tris=1500, cage=0.007, view=(-40, 18), **O)
def boots_sophie():
    from clothes import Shoe, pair, UG, MM, painted, hx, coat, line, stitch, sm
    T = [[(x * 0.80, y, z) for x, y, z in r] for r in UG]; S_ = Shoe(T, [0, 0.10, 0.22, 0.38, 0.50, 0.70], 14, 0.95, inn=((0.94, 2), (0.88, 0), (0.84, -30))); su = mat('suede', make=painted(lambda n: n.bump(n.noise(1.4 * MM, 5, 0.75), 0.7 * MM)))
    def det(x, y, z, u, v):
        out = v < S_.rim; Q_ = np.stack([x, y, z], 1); n1 = noise(Q_, 24, 2, 4); n2 = noise(Q_, 5, 5, 3); c = hx('#c23470') + (n1 * 0.10 + n2 * 0.05)[:, None] * np.array([1.0, 0.7, 0.8]); h = n1 * 1.3; g = np.full(len(x), 0.06)
        for P, q, ok in (([(0, 111), (22, 104), (46, 88), (60, 66), (66, 28)], (y, z), True), ([(-130, 32), (130, 32)], (y, z), True), ([(-60, 152), (130, 152)], (y, z), True)): d, l = line(*q, P); k = stitch(d, l, 0.8, 3.0, 1.8) * out; h = h - 0.7 * np.exp(-(d / 1.2) ** 2) * out; c = coat(c, '#f0a3c0', k * 0.85); c = coat(c, '#7e1a45', np.exp(-(d / 1.3) ** 2) * out * 0.5)
        zp, zl = line(y, z, [(52, 40), (56, 80), (56, 158)]); on = (x < 0) & out; t = sm(3.4, 2.6, zp) * on; c = coat(c, '#2a1520', t); w = (zl % 3.2) < 1.6; c = coat(c, '#d8b45e', sm(1.5, 1.0, zp) * on * w); g = np.where((zp < 1.4) & on, 0.8, g); h = h + 0.8 * sm(1.6, 1.0, zp) * on; c = coat(c, '#f3d6de', sm(S_.rim + 0.02, S_.rim + 0.06, v)); return h, c, g
    S_.upper(su, det, lo=20, lv=None); S_.sole(mat('rubber', make=lambda n: dict(col='#17130f', gloss=0.3), texel=0.6), [(0, -1, 0), (0.05, 2.0, 0.8), (0.5, 3.0, 12), (0.9, 3.2, 26), (1, -2, 28)], lo=20, lv=[0, 0.05, 0.9, 1], cap='#1d1813'); pair(0.165, 0.088, -5, L=0.232)


# ------------------------------------------------------------------ phones, face up in their cases (each one's screen is the game's own, just above the glass)
def rrect(w, h, r, n=5): return [(sx * (w / 2 - r) + cos(math.radians(a0 + 90 * i / n)) * r, sz * (h / 2 - r) + sin(math.radians(a0 + 90 * i / n)) * r) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for i in range(n + 1)]
def phone(col, glitter=False):
    cs = mat('case', make=lambda n: dict(col=n.mix(n.ramp(n.noise(0.01, 3), [(0.3, col[0]), (0.7, col[1])]), '#fff3fa', n.map(n.voronoi(0.0026), 0.16, 0.10, 0, 0.9) if glitter else 0.0), gloss=0.5, bump=n.bump(n.noise(0.0009, 2), 0.00008)), texel=1.0)
    o = [(x, z) for x, z in rrect(0.0775, 0.1575, 0.0105)]; i_ = rrect(0.0705, 0.1505, 0.0075); s = slab('case', o, 0.0088, cs, (0, 0, 0.0044), (-90, 0, 0), bevel=0.0018, seg=3, lo=1); g = slab('glass', i_, 0.0006, mat('glass', '#08090b', 0.95), (0, 0, 0.0089), (-90, 0, 0)); 
    for y, l in ((0.030, 0.020), (0.052, 0.012)): box(f'bt{y}', (0.0016, l, 0.0030), cs, (0.0390, y, 0.0048), r=0.0007); onto(bpy.data.objects[f'bt{y}'])
Q = dict(tex=64, tris=150, view=(24, 40), cage=0.0015, ao=0.4, **O)
@thing('xd-phone-black', **Q)
def phone_black(): phone(('#1b1f23', '#2b3036'))
@thing('xd-phone-pink', **Q)
def phone_pink(): phone(('#dd86ae', '#f0b2cd'), True)
@thing('xd-phone-navy', **Q)
def phone_navy(): phone(('#223344', '#33485d'))
@thing('xd-phone-green', **Q)
def phone_green(): phone(('#22903f', '#37b257'))


# ------------------------------------------------------------------ odds and ends on the side
@thing('xd-biro', set='sandybay', tex=64, tris=150, view=(30, 40), cage=0.001, ao=0.4, **O)
def biro():
    """lying along x: a clear blue barrel, its cap on the end"""
    b = mat('blue', '#1c3fc0', 0.75); c = mat('barrel', make=lambda n: (lambda x, y, z: dict(col=n.mix('#cfdcf2', '#1c3fc0', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.uv() and n.xyz(n.uv())[0], 0.5)), 0.05, 0.12, 0.75, 0.15)), gloss=0.85))(*n.xyz()))
    lathe('barrel', [(0, 0), (0.0039, 0), (0.0041, 0.001), (0.0041, 0.108), (0.0030, 0.112), (0, 0.112)], c, 6, None, smooth=20); lathe('tip', [(0.0032, 0), (0.0030, 0.004), (0.0011, 0.013), (0.0004, 0.0165), (0, 0.0167)], brass(), 24, 6); place(bpy.data.objects['tip'], (0, 0, 0.111)); lathe('cap', [(0, 0), (0.0036, 0), (0.0046, 0.001), (0.0049, 0.030), (0.0043, 0.0305), (0, 0.0305)], b, 32, 8); place(bpy.data.objects['cap'], (0, 0, -0.022)); box('clip', (0.0030, 0.0014, 0.040), b, (0, -0.0062, 0.010), r=0.0006, seg=2); box('clipt', (0.003, 0.0040, 0.0025), b, (0, -0.0050, -0.0085))
    for o in [o for o in bpy.context.scene.collection.objects if o.name in ('barrel', 'tip', 'cap', 'clip', 'clipt')]: place(o, rot=(0, 90, 0))
@thing('xd-baileys-glass', tex=128, tris=520, view=(20, 16), cage=0.002, ao=0.35, **O)
def baileys_glass():
    """a little round glass, a last drop of Baileys in it, lipstick on the rim"""
    gl = mat('gl', glass=('#e8f1f4', 0.16)); milk = mat('milk', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#b98f66'), (0.7, '#d3ab82')]), gloss=0.6)); film = mat('film', make=lambda n: (lambda x, y, z: dict(col='#d9bd9b', gloss=0.5))(*n.xyz())); lip = mat('lip', make=lambda n: dict(col=n.ramp(n.noise(0.0015, 3), [(0.3, '#a81030'), (0.7, '#d62c4c')]), gloss=0.35), texel=2)
    lathe('gls', [(0.0, 0.003), (0.030, 0.001), (0.0335, 0.0022), (0.033, 0.0042), (0.014, 0.0075), (0.0052, 0.014), (0.0042, 0.030), (0.0048, 0.050), (0.012, 0.058), (0.027, 0.066), (0.0365, 0.082), (0.0375, 0.098), (0.0345, 0.118), (0.0338, 0.120), (0.0328, 0.118), (0.0355, 0.098), (0.0345, 0.083), (0.025, 0.069), (0.010, 0.062), (0.0, 0.0605)], gl, 64, 20)
    lathe('drop', [(0, 0.0615), (0.010, 0.0630), (0.0245, 0.0700), (0.0305, 0.0762), (0.0285, 0.0768), (0, 0.0762)], milk, 48, 16)
    grid('lips', lambda U, V: (lambda a, z: (np.sin(a) * (0.0352 + 0.0004), -np.cos(a) * (0.0352 + 0.0004), z))(0.35 + (U - 0.5) * 0.62, 0.1125 + (V - 0.5) * 0.0090 * (np.sin(U * pi) ** 0.6 * (1 - 0.22 * np.exp(-((U - 0.5) / 0.09) ** 2))) + 0.0012), 24, 8, lip, lo=(6, 2))
@thing('xd-receipts', tex=256, tris=130, view=(10, 50), cage=0.0015, ao=0.4, origin=(0, 0, 0), **O)
def receipts():
    """Sophie's three brunch receipts, fanned out and curling"""
    T = [(['BOTTOMLESS', 'BRUNCH ×4', '', '£180.00', '', '"worth it x"'], 1), (['AVO & EGGS', '£14.50', '', 'MIMOSA ×6', '£54.00'], 2), (['SHOREDITCH ·', 'ESPRESSO', 'MARTINI ×3', '', '£39'], 3)]
    for i, (W, sd) in enumerate(T):
        r = random.Random(sd); bars = ''.join(f'<rect x="{60 + k * 9}" y="840" width="{r.choice((3, 5, 7))}" height="70" fill="#333"/>' for k in range(42)); L = svg(f'receipt{i}', 480, 960, '<rect width="480" height="960" fill="#fbfaf5"/><path d="M40 110H440M40 760H440" stroke="#666" stroke-width="4" stroke-dasharray="12 9"/>' + ''.join(f'<text x="240" y="{205 + k * 92}" text-anchor="middle" font-family="{"Dancing Script" if t.startswith(chr(34)) else "Liberation Sans"}" font-weight="700" font-size="{72 if t.startswith(chr(34)) else 60}" fill="{"#c2255c" if t.startswith(chr(34)) else "#2b2b2b"}">{t.replace("&", "&amp;")}</text>' for k, t in enumerate(W)) + bars)
        m = mat(f'rc{i}', make=lambda n, L=L: dict(col=n.img(L)[0], gloss=0.3, bump=n.bump(n.noise(0.02, 3), 0.0008)), texel=1); a = math.radians((i * 0.5 - 0.5) * 57.3); cx = -0.05 + i * 0.05
        def f(U, V, a=a, cx=cx, i=i): x = (U - 0.5) * 0.06; y = (V - 0.5) * 0.12; z = 0.0012 + i * 0.0016 + 0.0065 * np.abs(V - 0.45 - i * 0.05) ** 1.5 * 2.6 + 0.0010 * np.sin(V * 14 + i); return cx + x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z
        grid(f'r{i}', f, 24, 48, m, lo=(2, 7), smooth=180)
@thing('xd-tea-towel', tex=128, tris=210, view=(20, 40), cage=0.004, ao=0.6, **O)
def tea_towel():
    def lin(n): x, y, z = n.xyz(); w = n.add(n.wave(0.0012, 'X'), n.wave(0.0012, 'Y')); s = lambda c, h: n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('ABSOLUTE', x), c)), h, h + 0.0012, 1, 0); return dict(col=n.mix(n.mix('#efe9da', '#b9152a', n.add(s(0.060, 0.012), n.add(s(0.082, 0.002), s(0.038, 0.002)))), '#ffffff', n.mul(w, 0.08)), gloss=0.05, bump=n.bump(w, 0.0004))
    m = mat('linen', make=lin)
    for k, (w, d, z, r) in enumerate(((0.250, 0.180, 0.004, 0), (0.247, 0.176, 0.011, 1.2), (0.243, 0.171, 0.0175, -1.5))): o = box(f'f{k}', (w, d, 0.0068), m, (0, 0, z), (0, 0, r), r=0.0033, seg=4, lo=1); warp(o, lambda P, k=k: P + np.c_[noise(P, 0.05, k + 1, 2) * 0.004, noise(P, 0.05, k + 4, 2) * 0.004, np.where(P[:, 2] > 0.003, noise(P * (1, 1, 0), 0.07, k * 0 + 9, 2) * 0.0024, 0)])
@thing('xd-squeaky-pud', tex=128, tris=520, view=(16, 16), cage=0.002, ao=0.55, **O)
def squeaky_pud():
    """a rubber Christmas pudding that squeaks: a moulded face, holly, and a few of Teddy's tooth marks"""
    def br(n): v = n.voronoi(0.011); return dict(col=n.mix(n.ramp(n.noise(0.012, 3), [(0.3, '#54280f'), (0.7, '#713a18')]), '#2c1207', n.map(v, 0.10, 0.17, 1, 0)), gloss=0.6)
    R = 0.035; b = ball('pud', R, mat('pud', make=br), (0, 0, 0.0315), (1, 1, 0.92), sub=5, lo=3); warp(b, lambda P: np.c_[P[:, :2], np.maximum(P[:, 2], 0)])
    wh = mat('icing', make=lambda n: dict(col=n.ramp(n.noise(0.01, 3), [(0.3, '#ece7de'), (0.7, '#fffdf8')]), gloss=0.7))
    def ice(U, V): a = U * TAU; e = 1.02 + 0.17 * np.sin(a * 5 + 0.6) + 0.07 * np.sin(a * 8); t = V * e; r = R * 1.045 - 0.0011 * (V > 0.93); return np.sin(t) * np.sin(a) * r, -np.sin(t) * np.cos(a) * r, 0.0315 + np.cos(t) * r * 0.92
    grid('ice', lambda U, V: ice(-U, V), 96, 24, wh, lo=(20, 4), wrap=True, smooth=180); ey = mat('eye', '#141010', 0.85, texel=1.4)
    for s in (-1, 1): ball(f'e{s}', 0.0031, ey, (s * 0.0095, -0.0325, 0.0290), (1, 0.6, 1.25), sub=3); onto(bpy.data.objects[f'e{s}']); ball(f'ck{s}', 0.0040, mat('cheek', '#c96a5a', 0.4), (s * 0.0165, -0.0296, 0.0225), (1, 0.4, 0.8), (0, 0, s * 28), sub=3); onto(bpy.data.objects[f'ck{s}'])
    tube('smile', [(-0.0075, -0.0330, 0.0215), (-0.0035, -0.0338, 0.0178), (0, -0.0340, 0.0168), (0.0035, -0.0338, 0.0178), (0.0075, -0.0330, 0.0215)], 0.0009, ey, 8); onto(bpy.data.objects['smile'])
    H = leafmat(texel=1.0); leaf('l0', (0.001, 0, 0.0640), 5, 0.021, H, 0.35, 0.6); leaf('l1', (-0.001, 0, 0.0640), 178, 0.021, H, 0.35, 0.6); [ball(f'b{i}', 0.0042, red_berry(), (x, y, 0.0672), sub=3, lo=1) for i, (x, y) in enumerate(((0.0033, -0.0028), (-0.0036, -0.0022), (0.0002, 0.0034)))]
@thing('xd-kids-card', tex=256, tris=60, view=(-14, 10), cage=0.0015, ao=0.35, origin=(0, 0, 0), **O)
def kids_card():
    """a home-made card from class 4, stood open: crayon, glitter glue, a wonky tree (its fold up the left of the front)"""
    r = random.Random(3); scr = ''.join(f'<path d="M{400 - w} {y} L{400 + w} {y - 14} " stroke="#2a8a3a" stroke-width="20" stroke-linecap="round" opacity=".85"/>' for y, w in ((520 + k * 26, 22 + k * 15 + r.randint(-8, 8)) for k in range(13)))
    L = svg('kidscard', 800, 1000, f'<rect width="800" height="1000" fill="#fbf7ec"/><rect x="22" y="22" width="756" height="956" fill="none" stroke="#e8c12c" stroke-width="13" stroke-dasharray="4 26" stroke-linecap="round"/><g font-family="Rubik" font-weight="700" text-anchor="middle"><text x="400" y="150" font-size="100" fill="#e0342a" transform="rotate(-3 400 150)">TO MR C</text><text x="400" y="290" font-size="92" fill="#2146c4" transform="rotate(1.5 400 290)">BEST TEACHER</text><text x="400" y="415" font-size="104" fill="#2146c4" transform="rotate(-2 400 415)">EVER!!!</text></g>{scr}<rect x="372" y="850" width="56" height="46" fill="#7a4a24"/>' + star_svg(400, 492, 40, 8, '#f3c515') + ''.join(f'<circle cx="{x}" cy="{y}" r="15" fill="{c}"/>' for x, y, c in ((385, 600, '#e0342a'), (440, 670, '#f3c515'), (340, 700, '#2146c4'), (400, 760, '#e0342a'), (300, 800, '#f3c515'), (480, 800, '#c13f94'))) + '<text x="400" y="955" text-anchor="middle" font-family="Dancing Script" font-weight="700" font-size="62" fill="#c13f94">from class 4 (we love Fortnite)</text>')
    A = np.linspace(0, 1, 2); f = mat('front', make=lambda n: dict(col=n.img(L)[0], gloss=0.12), texel=1.7); i_ = mat('in', '#f6f2e6', 0.1, texel=0.25)
    w, h = 0.082, 0.102
    for nm, a, m in (('front', 0.42, f), ('back', -0.42, i_)):
        P = lambda U, V, a=a: (U * w * cos(a) - w * 0.45, -U * w * sin(a) + 0.0, V * h + 0.0002); grid(nm, P, 6, 6, m, lo=(1, 1)) if nm == 'front' else grid(nm, P, 6, 6, m, lo=(1, 1))


# ------------------------------------------------------------------ Christmas cards over a string, six to a length (the level hangs lengths end to end): each folded over it, held with a little peg. No words on them
def card_art(k):
    """the twelve fronts, 420 x 560"""
    sn = lambda n, sd, c='#ffffff', y1=560, r0=2.5, r1=6: (lambda r: ''.join(f'<circle cx="{r.uniform(18, 402):.0f}" cy="{r.uniform(18, y1):.0f}" r="{r.uniform(r0, r1):.1f}" fill="{c}" opacity="{r.uniform(0.6, 1):.2f}"/>' for _ in range(n)))(random.Random(sd))
    holly = lambda x, y, q=1.0, a=0: f'<g transform="translate({x} {y}) rotate({a}) scale({q})">' + ''.join(f'<g transform="rotate({t})"><path d="M0 0 Q14 -26 34 -20 Q38 -36 58 -26 Q66 -40 84 -22 Q100 -18 118 0 Q100 18 84 22 Q66 40 58 26 Q38 36 34 20 Q14 26 0 0Z" fill="{c}"/><path d="M4 0H108" stroke="#9cc98a" stroke-width="3"/></g>' for t, c in ((-22, '#1f6b33'), (202, '#2a7d3d'))) + ''.join(f'<circle cx="{u}" cy="{v}" r="15" fill="#cf1a22"/><circle cx="{u - 5}" cy="{v - 5}" r="4" fill="#ffb0a8"/>' for u, v in ((-13, 4), (14, 6), (0, -15))) + '</g>'
    fir = lambda x, y, q, c='#1f5c37', snow=True: f'<g transform="translate({x} {y}) scale({q})"><rect x="-9" y="-14" width="18" height="30" fill="#6a4526"/>' + ''.join(f'<path d="M0 {t} L{w} {t + 82} Q0 {t + 64} {-w} {t + 82}Z" fill="{c}"/>' + (f'<path d="M0 {t} L{w * 0.45:.0f} {t + 37} Q{w * 0.2:.0f} {t + 28} 0 {t + 40} Q{-w * 0.2:.0f} {t + 28} {-w * 0.45:.0f} {t + 37}Z" fill="#f4f8fb"/>' if snow else '') for t, w in ((-96, 92), (-150, 74), (-200, 54))) + '</g>'
    edge = lambda c='#d9b24a', w=7, i=16: f'<rect x="{i}" y="{i}" width="{420 - 2 * i}" height="{560 - 2 * i}" fill="none" stroke="{c}" stroke-width="{w}"/>'
    bg = lambda c: f'<rect width="420" height="560" fill="{c}"/>'
    sky = lambda a, b: f'<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs><rect width="420" height="560" fill="url(#s)"/>'
    robin = lambda x, y, q: f'<g transform="translate({x} {y}) scale({q})"><path d="M-104 34 L-178 66 L-168 40 L-184 28 L-92 4Z" fill="#6b4628"/><ellipse cx="-8" cy="14" rx="106" ry="88" fill="#8a5d36"/><path d="M-96 0 Q-40 -26 -6 20 Q-30 78 -112 48Z" fill="#5f3d22"/><ellipse cx="34" cy="62" rx="58" ry="40" fill="#f3e6d2"/><ellipse cx="50" cy="8" rx="52" ry="62" fill="#e2521f"/><circle cx="52" cy="-62" r="50" fill="#8a5d36"/><path d="M52 -74 Q104 -72 98 -30 Q80 6 40 -14 Q30 -54 52 -74Z" fill="#e2521f"/><path d="M98 -66 L128 -56 L97 -46Z" fill="#2c2620"/><circle cx="68" cy="-72" r="8.5" fill="#17120e"/><circle cx="71" cy="-75" r="2.8" fill="#fff"/><path d="M10 98V136M38 98V136M-4 138H24M26 138H54" stroke="#4a3220" stroke-width="7" stroke-linecap="round"/></g>'
    star = lambda x, y, r, c: star_svg(x, y, r, 0, c)
    A = [
        bg('#f6efe0') + robin(208, 270, 1.05) + '<path d="M20 432 Q150 404 400 424" stroke="#6b4628" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M24 420 Q150 392 396 412" stroke="#ffffff" stroke-width="15" fill="none" stroke-linecap="round"/>' + holly(316, 470, 0.8, 8) + sn(26, 1, '#c9d6e2') + edge('#b3202a'),
        sky('#122a55', '#3f6aa3') + '<ellipse cx="210" cy="560" rx="330" ry="100" fill="#f2f6fa"/>' + fir(210, 470, 1.62, '#1d6a3a', False) + ''.join(f'<circle cx="{x}" cy="{y}" r="11" fill="{c}"/>' for x, y, c in ((172, 262, '#e23a32'), (238, 236, '#f3c544'), (206, 312, '#4aa3e8'), (268, 330, '#e23a32'), (140, 344, '#f3c544'), (190, 392, '#e23a32'), (252, 404, '#f3c544'), (302, 424, '#4aa3e8'), (112, 430, '#e23a32'))) + star(210, 140, 40, '#ffd84e') + sn(40, 2, y1=420) + edge(),
        sky('#8fc4e8', '#d9edf8') + '<ellipse cx="200" cy="556" rx="330" ry="90" fill="#ffffff"/><g stroke="#c6d6e4" stroke-width="4" fill="#ffffff"><circle cx="210" cy="410" r="104"/><circle cx="210" cy="272" r="76"/><circle cx="210" cy="170" r="54"/></g><path d="M158 116H262V128H158Z M176 48H244V118H176Z" fill="#23262c"/><path d="M176 98H244V114H176Z" fill="#c8202a"/><path d="M158 208 Q210 238 262 208 L268 232 Q210 262 152 232Z M236 236 L262 312 L234 318 L220 244Z" fill="#c8202a"/><circle cx="192" cy="160" r="7"/><circle cx="228" cy="160" r="7"/><path d="M210 172 L262 184 L210 188Z" fill="#ef7d1f"/><circle cx="210" cy="268" r="7"/><circle cx="210" cy="302" r="7"/><path d="M134 262 L62 208 M80 222 L58 226 M286 262 L358 214" stroke="#6b4628" stroke-width="9" stroke-linecap="round" fill="none"/>' + sn(34, 3),
        sky('#0b1740', '#33508f') + sn(46, 4, '#fff7d6', 330, 1.6, 4) + '<path d="M210 60 L222 168 L330 180 L222 192 L210 372 L198 192 L90 180 L198 168Z" fill="#ffe27a"/><path d="M0 420 Q110 366 230 410 T420 396 V560 H0Z" fill="#16224a"/><path d="M42 470 V414 Q62 386 82 414 V470Z M96 470V430H150V470Z M164 470V400H214V470Z M228 470 V426 Q256 390 284 426 V470Z M300 470V436H372V470Z" fill="#0c1430"/><path d="M58 430h10v14h-10zM116 444h12v14h-12zM182 418h12v16h-12zM250 440h12v14h-12zM330 448h12v12h-12z" fill="#ffd261"/><path d="M0 470H420V560H0Z" fill="#0c1430"/>' + edge('#e3c063', 5),
        bg('#b3141f') + '<path d="M90 300 Q80 480 210 512 Q340 480 330 300 Q300 250 210 250 Q120 250 90 300Z" fill="#ffffff"/><ellipse cx="210" cy="262" rx="98" ry="78" fill="#f3c4a4"/><path d="M96 200 Q120 60 250 56 Q352 66 356 190 L320 196 Q316 140 296 128 L322 212Z" fill="#8e0c17"/><rect x="88" y="186" width="244" height="46" rx="23" fill="#ffffff"/><circle cx="352" cy="204" r="26" fill="#ffffff"/><circle cx="172" cy="266" r="8"/><circle cx="248" cy="266" r="8"/><circle cx="150" cy="296" r="17" fill="#ee8f7a"/><circle cx="270" cy="296" r="17" fill="#ee8f7a"/><path d="M210 316 Q170 300 132 330 Q168 352 210 330 Q252 352 288 330 Q250 300 210 316Z" fill="#ffffff" stroke="#dfd8d0" stroke-width="4"/><circle cx="210" cy="294" r="17" fill="#e08a6c"/><path d="M192 346 Q210 360 228 346" stroke="#a5402f" stroke-width="6" fill="none"/>' + edge('#f1d68a'),
        bg('#fbf7ec') + ''.join(holly(210 + 118 * cos(a), 262 + 118 * sin(a), 0.62, math.degrees(a) + 90) for a in np.linspace(0, TAU, 9)[:-1]) + '<path d="M210 396 Q120 344 112 408 Q120 452 210 402 Q300 452 308 408 Q300 344 210 396Z M204 398 L160 506 L190 494 L206 516 L214 404 L226 514 L244 490 L274 502 L218 398Z" fill="#c4161f"/><circle cx="210" cy="400" r="17" fill="#9c0f18"/>' + edge('#b98f35', 5),
        bg('#1c5a36') + ''.join(f'<path d="M{x} 0V{y}" stroke="#e6c566" stroke-width="4"/><rect x="{x - 14}" y="{y - 4}" width="28" height="22" fill="#d9b24a"/><circle cx="{x}" cy="{y + 14 + r}" r="{r}" fill="{c}"/><path d="M{x - r * 0.98:.0f} {y + 10 + r}Q{x} {y + 34 + r} {x + r * 0.98:.0f} {y + 10 + r}" stroke="#f6e3a0" stroke-width="9" fill="none"/><ellipse cx="{x - r * 0.4:.0f}" cy="{y + 14 + r * 0.55:.0f}" rx="{r * 0.2:.0f}" ry="{r * 0.28:.0f}" fill="#ffffff" opacity=".7"/>' for x, y, r, c in ((120, 120, 70, '#c4161f'), (292, 232, 82, '#d9a92c'), (138, 336, 58, '#eef1f4'))) + sn(20, 7, '#e6c566', 560, 2, 3.5) + edge(),
        bg('#f3e8d2') + '<ellipse cx="210" cy="438" rx="164" ry="26" fill="#d8dde2"/><path d="M84 336 A126 116 0 0 1 336 336 Q330 432 210 434 Q90 432 84 336Z" fill="#4c2514"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="#26100a"/>' for x, y in ((122, 358), (166, 398), (214, 380), (262, 404), (300, 362), (236, 340), (150, 326))) + '<path d="M88 316 A124 116 0 0 1 332 316 Q326 350 304 328 Q288 300 268 336 Q250 372 228 334 Q208 306 190 342 Q170 372 150 330 Q132 304 114 332 Q94 348 88 316Z" fill="#fffaf0"/>' + holly(210, 210, 0.78, 0) + '<path d="M210 176 Q176 128 212 74 Q248 128 210 176Z" fill="#4f8fe0" opacity=".45"/>' + edge('#b3202a'),
        bg('#7a1622') + '<path d="M150 176 Q92 150 84 78 M118 142 Q88 142 66 116 M106 118 L118 72 M270 176 Q328 150 336 78 M302 142 Q332 142 354 116 M314 118 L302 72" stroke="#e8d3a6" stroke-width="13" fill="none" stroke-linecap="round"/><ellipse cx="110" cy="212" rx="46" ry="22" fill="#8d5a30" transform="rotate(-18 110 212)"/><ellipse cx="310" cy="212" rx="46" ry="22" fill="#8d5a30" transform="rotate(18 310 212)"/><path d="M130 208 Q140 150 210 150 Q280 150 290 208 Q292 300 258 358 Q210 402 162 358 Q128 300 130 208Z" fill="#a46c3b"/><ellipse cx="210" cy="342" rx="58" ry="46" fill="#c89663"/><circle cx="210" cy="322" r="29" fill="#e3241f"/><circle cx="200" cy="312" r="8" fill="#ffc7bb"/><circle cx="170" cy="240" r="11" fill="#1d120a"/><circle cx="250" cy="240" r="11" fill="#1d120a"/><circle cx="173" cy="236" r="4" fill="#fff"/><circle cx="253" cy="236" r="4" fill="#fff"/><path d="M160 396 Q210 430 260 396 L300 520 H120Z" fill="#1c5a36"/><circle cx="210" cy="444" r="17" fill="#e6c566"/>' + sn(22, 9) + edge('#e8d3a6', 5),
        sky('#24385f', '#8a9fc4') + '<circle cx="330" cy="92" r="34" fill="#fff3c8"/><path d="M0 396 Q130 340 420 392 V560 H0Z" fill="#f4f7fb"/>' + fir(70, 420, 0.92) + fir(364, 430, 0.8) + '<path d="M110 300H312V430H110Z" fill="#c9966a"/><path d="M84 306 L142 206 H282 L338 306Z" fill="#ffffff"/><path d="M250 162H282V214H250Z" fill="#8f4b32"/><path d="M246 152H286V166H246Z" fill="#ffffff"/><path d="M132 330H176V374H132Z M246 330H290V374H246Z" fill="#ffd261" stroke="#fff" stroke-width="7"/><path d="M154 330V374M132 352H176M268 330V374M246 352H290" stroke="#fff" stroke-width="4"/><path d="M192 342 Q211 322 230 342 V430H192Z" fill="#9c1420"/><circle cx="211" cy="364" r="12" fill="none" stroke="#2a7d3d" stroke-width="7"/><path d="M190 432 Q160 500 120 560 H300 Q240 500 232 432Z" fill="#dbe4ee"/>' + sn(44, 10, y1=400),
        bg('#dfeaf2') + '<rect x="146" y="120" width="128" height="330" fill="#c4161f"/><path d="M134 120 Q210 66 286 120Z" fill="#a50f18"/><rect x="132" y="116" width="156" height="20" fill="#a50f18"/><path d="M130 114 Q210 44 290 114 Q250 96 210 100 Q170 96 130 114Z" fill="#ffffff"/><rect x="164" y="166" width="92" height="15" rx="7" fill="#2a0709"/><rect x="176" y="204" width="68" height="86" fill="#f6efe0"/><rect x="136" y="430" width="148" height="36" fill="#23262c"/><path d="M0 470 Q200 430 420 474 V560H0Z" fill="#ffffff"/>' + robin(296, 420, 0.42) + holly(88, 486, 0.6, -10) + sn(40, 11, '#ffffff', 450) + edge('#c4161f', 6),
        bg('#24507a') + '<path d="M128 90H276V262 Q276 296 300 316 Q356 362 316 414 Q270 462 214 418 L146 354 Q128 336 128 306Z" fill="#c4161f"/><rect x="112" y="72" width="180" height="62" rx="28" fill="#ffffff"/><path d="M300 316 Q356 362 316 414 Q292 440 262 438 Q246 372 300 316Z M128 300 Q176 306 178 380 L146 354 Q128 336 128 306Z" fill="#f1ede4"/><path d="M200 72 Q196 34 214 26 Q232 34 226 72" stroke="#ffffff" stroke-width="9" fill="none"/><circle cx="160" cy="60" r="24" fill="#d9a92c"/><path d="M236 70 V24 Q258 10 262 34" stroke="#ffffff" stroke-width="13" fill="none"/><path d="M236 64V50M236 38V26" stroke="#e23a32" stroke-width="13"/>' + star(204, 208, 34, '#f6e3a0') + sn(34, 12) + edge('#f6e3a0', 5)]
    return svg(f'xcard{k}', 420, 560, A[k])
def cards(first):
    """six on 0.99 m of red string, which lies along x at 0, 0, 0 (they hang below it)"""
    r = random.Random(40 + first); P = 0.165; L = P * 6; ins = mat('in', '#f3eee0', 0.08, texel=0.12); pg = mat('peg', make=lambda n: dict(col=n.ramp(n.noise(0.004, 3), [(0.3, '#c99a5e'), (0.7, '#e6c48c')]), gloss=0.15), texel=0.35)
    grid('cord', lambda U, V: ((U - 0.5) * L, np.cos(V * TAU) * 0.0021, np.sin(V * TAU) * 0.0021), 40, 12, mat('cord', '#b8141f', 0.2, texel=0.3), lo=(2, 3), smooth=180)
    for i in range(6):
        w, h = r.choice(((0.110, 0.150), (0.118, 0.158), (0.105, 0.140))); x = (i - 2.5) * P + r.uniform(-0.008, 0.008); lean = r.uniform(-0.045, 0.045); a = r.uniform(0.045, 0.085); f = mat(f'f{i}', make=lambda n, i=i: dict(col=n.img(card_art(first + i))[0], gloss=0.35), texel=1.5)
        def leafs(U, V, s=-1, w=w, h=h, x=x, lean=lean, a=a): d = (1 - V) * h; X = (U - 0.5) * w; Y = s * (0.0024 + d * a + 0.004 * (1 - V) ** 2 * (2 * U - 1) ** 2); Z = 0.0024 - d; return x + X * cos(lean) - Z * sin(lean) * -1, Y, Z * cos(lean) + X * sin(lean)
        grid(f'a{i}', leafs, 8, 10, f, lo=(2, 2)); grid(f'b{i}', lambda U, V, g=leafs: g(1 - U, V, 1), 8, 10, ins, lo=(1, 1))
        box(f'p{i}', (0.0075, 0.0095, 0.030), pg, (x + r.uniform(-0.02, 0.02), 0, -0.006), (0, r.uniform(-9, 9), 0), 0.0008, 1, 0)
Y_ = dict(set='sandybay', tex=256, tris=260, view=(8, 4), cage=0.0016, ao=0.3, origin=(0, 0, -0.17), **O)
@thing('xd-cards-a', **Y_)
def cards_a(): cards(0)
@thing('xd-cards-b', **Y_)
def cards_b(): cards(6)


# ------------------------------------------------------------------ tinsel, paper chains and garland: short lengths the game hangs end to end along a line. Each lies along x, its middle at 0, 0, 0
def strands(name, n, L, r0, r1, w, m, seed, core=0.0, z=0.0):
    """foil strands standing out all round a wire along x: one sliver of a triangle each, narrow at the wire (used just as they are)"""
    r = random.Random(seed); V, F, U = [], [], []
    for i in range(n):
        x = -L / 2 + L * (i + 0.5) / n; a = i * 2.39996 + r.uniform(-0.3, 0.3); R = r.uniform(r0, r1); lean = r.uniform(-0.5, 0.5) * R; d = np.array((0, cos(a), sin(a))); t = r.uniform(0, pi); s_ = np.array((cos(t), -sin(a) * sin(t), cos(a) * sin(t))); c = np.array((x, 0, z)); e = c + d * R + np.array((lean, 0, 0)); k = len(V)
        V += [tuple(c + d * core), tuple(e - s_ * w / 2), tuple(e + s_ * w / 2 + d * R * 0.12)]; F.append((k, k + 1, k + 2)); U += [(0.5, 0), (0, 1), (1, 1)]
    return same(mesh(name, V, F, m, 10, U))
def tinsel(a, b, c):
    f = mat('foil', make=lambda n: dict(col=n.ramp(n.noise(0.006, 2, 0.5), [(0.32, a), (0.5, b), (0.68, c)]), gloss=0.95)); L = 0.25
    strands('s', 190, L, 0.024, 0.034, 0.0085, f, 3, 0.002); strands('t', 84, L, 0.012, 0.022, 0.0125, f, 8, 0.001)
    grid('core', lambda U, V: ((U - 0.5) * L, np.cos(V * TAU) * 0.0042, np.sin(V * TAU) * 0.0042), 40, 24, f, lo=(1, 3), smooth=180)
T_ = dict(tex=96, tris=290, view=(16, 14), cage=0.002, ao=0.55, origin=(0, 0, 0), **O)
@thing('xd-tinsel-red', **T_)
def tinsel_red(): tinsel('#7d0a14', '#c81a26', '#ff6a62')
@thing('xd-tinsel-gold', **T_)
def tinsel_gold(): tinsel('#8d6412', '#dba92f', '#fff0a0')

def chain(cols):
    """paper loops, each through the last, turned a quarter each time: glued into a ring with the end lapped over, and a staple"""
    P = 0.055; n = len(cols); st = mat('staple', '#c9cdd2', 0.8, True, texel=1.5); a_, b_, w = 0.0345, 0.0245, 0.022
    for i, c in enumerate(cols):
        m = mat(f'p{i}', make=lambda k, c=c: dict(col=k.mix(k.mix(c, '#ffffff', k.map(k.noise(0.0012, 3), 0.45, 0.8, 0, 0.16)), '#000000', k.map(k.noise(0.03, 3), 0.35, 0.65, 0.0, 0.10)), gloss=0.12, bump=k.bump(k.noise(0.0012, 3), 0.0002)))
        x0 = (i - (n - 1) / 2) * P; q = i % 2
        def f(U, V, x0=x0, q=q, i=i):
            t = 0.55 + i * 1.3 + V * (TAU + 0.42); r = 1 + 0.026 * V + 0.02 * np.sin(t * 2 + i); x = np.cos(t) * a_ * r; h = np.sin(t) * b_ * r; s_ = (U - 0.5) * w + np.sin(t + i) * 0.0012; return (x0 + x, h, s_) if q else (x0 + x, s_, h)
        grid(f'l{i}', f, 6, 60, m, lo=(1, 11), smooth=180); t = 0.55 + i * 1.3 + 0.20; r = 1.032; x, h = cos(t) * a_ * r, sin(t) * b_ * r; tx, th = -sin(t) * a_, cos(t) * b_; l = math.hypot(tx, th); tx, th = tx / l * 0.0045, th / l * 0.0045
        A, B = ((x0 + x - tx, h - th, 0.002), (x0 + x + tx, h + th, 0.002)) if q else ((x0 + x - tx, 0.002, h - th), (x0 + x + tx, 0.002, h + th)); onto(tube(f's{i}', [A, tuple((np.array(A) + B) / 2), B], 0.0006, st, 8, 4, 3, 1))
RD, GN, YL, BL, PU, OR = '#d02b2b', '#2f8135', '#f7bb2c', '#1a66bf', '#8b27a6', '#fb7240'
C_ = dict(view=(20, 16), cage=0.0012, ao=0.5, origin=(0, 0, 0), **O)
@thing('xd-chain-6', set='tewkes', tex=192, tris=140, **C_)
def chain6(): chain([RD, GN, YL, BL, PU, OR])
@thing('xd-chain-4', set='tewkes', tex=128, tris=95, **C_)
def chain4(): chain([RD, YL, GN, '#f2eee4'])

H6 = [(0, 0.03), (0.16, 0.20), (0.27, 0.38), (0.45, 0.17), (0.60, 0.34), (0.80, 0.12), (1.0, 0)]
def needles(name, n, at, r0, r1, m, seed, L=None):
    r = random.Random(seed); V, F, U = [], [], []
    for i in range(n):
        o_, d = at(i, r); d = np.array(d, 'f8'); d /= np.linalg.norm(d); R = r.uniform(r0, r1); s_ = np.cross(d, (r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))); s_ /= np.linalg.norm(s_) + 1e-9; k = len(V); o_ = np.array(o_, 'f8')
        V += [tuple(o_ - s_ * 0.0030), tuple(o_ + s_ * 0.0030), tuple(o_ + d * R * 0.55 + s_ * 0.0075), tuple(o_ + d * R), tuple(o_ + d * R * 0.55 - s_ * 0.0075)]; F.append((k, k + 1, k + 2, k + 3, k + 4)); U += [(0.4, 0), (0.6, 0), (1, 0.55), (0.5, 1), (0, 0.55)]
    return same(mesh(name, V, F, m, 10, U))
def pine(): return mat('pine', make=lambda n: (lambda u, v, q: (lambda w: dict(col=n.mix(n.mix('#143a1d', '#3f7d3c', w), '#7aa55c', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.02, 0.06, 0.55, 0)), gloss=0.2))(n.map(n.math('SINE', n.mul(n.math('SUBTRACT', v, n.mul(n.math('ABSOLUTE', n.math('SUBTRACT', u, 0.5)), 0.7)), 85)), -0.4, 0.7)))(*n.xyz(n.uv())))
@thing('xd-garland', set='sandybay', tex=192, tris=560, view=(12, 12), cage=0.003, ao=0.5, origin=(0, 0, 0), **O)
def garland():
    """0.3 m of evergreen garland: pine sprigs, holly leaves, berries in threes"""
    L = 0.30; P = pine(); H = leafmat(texel=1.2); B = red_berry(1.0); r = random.Random(12)
    grid('stem', lambda U, V: ((U - 0.5) * L, np.cos(V * TAU) * 0.016, np.sin(V * TAU) * 0.016), 60, 24, mat('dark', make=lambda n: dict(col=n.ramp(n.noise(0.006, 4, 0.7), [(0.3, '#0e2a14'), (0.7, '#2c5c2c')]), gloss=0.1), texel=0.6), lo=(1, 5), smooth=180)
    needles('n', 74, lambda i, r: ((-L / 2 + L * (i + 0.5) / 74, 0, 0), (r.uniform(-1.0, 1.0), cos(i * 2.4), sin(i * 2.4))), 0.052, 0.082, P, 5)
    for i in range(9):
        a = i * 2.2 + 0.5; x = -L / 2 + L * (i + 0.5) / 9; l = leaf(f'l{i}', (0, 0, 0), r.uniform(-60, 60) + (180 if i % 2 else 0), 0.058, H, 0.25, 0.4, r.uniform(-20, 20), out=H6); place(l, (0, 0, 0.030)); place(l, (0, 0, 0), (math.degrees(-1.15 if i % 3 == 0 else (1.05 if i % 3 == 1 else 0.05)) , 0, 0)); place(l, (x, 0, 0))
    for i in range(9): a = (math.radians(65), math.radians(20), math.radians(95))[i // 3] + (i % 3) * 0.24; x = (-0.095, 0.01, 0.105)[i // 3] + (i % 3 - 1) * 0.0085; ball(f'b{i}', 0.0068, B, (x, -cos(a) * 0.045, sin(a) * 0.045), sub=3, lo=1)
@thing('xd-holly', tex=128, tris=170, view=(20, 40), cage=0.002, ao=0.5, origin=(0, 0, 0), **O)
def holly():
    """a sprig lying flat: four leaves and three berries, 0.15 across"""
    H = leafmat(texel=1.2); B = red_berry(0.9)
    for i, (a, L) in enumerate(((8, 0.078), (172, 0.080), (62, 0.060), (122, 0.056))): leaf(f'l{i}', (cos(math.radians(a)) * 0.006, sin(math.radians(a)) * 0.006, 0.004), a, L, H, 0.22, 0.22, (-8, 8, 6, -6)[i])
    for i, a in enumerate((200, 320, 80)): ball(f'b{i}', 0.0078, B, (cos(math.radians(a)) * 0.0088, sin(math.radians(a)) * 0.0088, 0.0125), sub=4, lo=1)


# ------------------------------------------------------------------ baubles: a pale one for the game to colour (hung from 0, 0, 0), and the three on Nan's bedroom wall
def bauble(nm, r, at, col, cap, tint=None):
    x, y, z = at
    def gl(n): X, Y, Z = n.xyz(); b = n.map(n.math('ABSOLUTE', n.math('SUBTRACT', Z, z)), r * 0.20, r * 0.24, 1, 0); g = n.map(n.voronoi(r * 0.05), 0.2, 0.5, 1, 0); return dict(col=n.mix(col, n.mix(tint or '#ffffff', '#8f8f8f', g), b), gloss=0.9)
    b = ball(nm, r, mat(f'm{nm}', make=gl), at, sub=5, lo=3); lathe(nm + 'c', [(r * 0.26, 0), (r * 0.27, r * 0.05), (r * 0.25, r * 0.22), (0, r * 0.24)], cap, 32, 8); place(bpy.data.objects[nm + 'c'], (x, y, z + r * 0.955)); torus(nm + 'r', r * 0.12, r * 0.022, cap, (x, y, z + r * 1.27), (90, 0, 0), 24, 8, (8, 3)); return b
@thing('xd-bauble', tex=96, tris=230, view=(20, 12), cage=0.002, ao=0.3, origin=(0, 0, 0), **O)
def bauble1():
    cap = mat('cap', '#f4f0e6', 0.8, True, texel=0.7); bauble('b', 0.03, (0, 0, -0.06), '#d9d9d9', cap); tube('th', [(0, 0, -0.020), (0.0004, 0, -0.010), (0, 0, 0)], 0.0008, mat('thr', '#e8e4d8', 0.2, texel=0.5), 6, 3, 3, 1)
@thing('xd-baubles-wall', set='sandybay', tex=192, tris=760, view=(14, 8), cage=0.003, ao=0.35, origin=(0, 0, 0), **O)
def baubles_wall():
    """red, gold, red, each on a satin ribbon with a bow at the top (0.35 between them; their middles at 0)"""
    cap = brass(texel=0.6)
    for i, (c, t) in enumerate((('#b3121f', '#f0c558'), ('#d9a52e', '#fff3c4'), ('#b3121f', '#f0c558'))):
        x = (i - 1) * 0.35; bauble(f'b{i}', 0.05, (x, -0.050, 0), c, cap, t); s_ = mat(f'sat{i}', '#b9182a' if i % 2 else '#d8a93a', 0.5)
        ribbon(f'r{i}', [(x, -0.050, 0.064), (x, -0.030, 0.105), (x, -0.006, 0.150)], 0.010, s_, (1, 0, 0), 4, 2, 0.0008)
        for sd in (-1, 1): ribbon(f'lp{i}{sd}', [(x, -0.007, 0.150), (x + sd * 0.016, -0.012, 0.162), (x + sd * 0.034, -0.012, 0.160), (x + sd * 0.036, -0.008, 0.148), (x + sd * 0.018, -0.006, 0.146), (x, -0.007, 0.150)], 0.013, s_, [(0, -1, 0.1)] * 6, 5, 2, 0.0008); ribbon(f'tl{i}{sd}', [(x, -0.007, 0.150), (x + sd * 0.012, -0.008, 0.128), (x + sd * 0.020, -0.006, 0.100)], 0.012, s_, (0, -1, 0), 4, 2, 0.0008)
        ball(f'kn{i}', 0.0068, s_, (x, -0.009, 0.150), (1.1, 0.7, 1), sub=3, lo=1)


# ------------------------------------------------------------------ what holds a notice up: drawing pins, a strip of tape (front of the paper at y = 0, z = 0 the pin's middle)
S_ = dict(tex=64, tris=60, view=(30, 20), cage=0.0008, ao=0.3, origin=(0, 0, 0), **O)
def pin(c): lathe('p', [(0, 0), (0.0046, 0), (0.0052, 0.0008), (0.0050, 0.0018), (0.0026, 0.0028), (0.0024, 0.0066), (0.0040, 0.0084), (0.0041, 0.0092), (0.0030, 0.0100), (0, 0.0102)], mat('pl', c, 0.75), 40, 9); place(bpy.data.objects['p'], rot=(90, 0, 0))
@thing('xd-pin-red', **S_)
def pin_red(): pin('#d3202b')
@thing('xd-pin-blue', **S_)
def pin_blue(): pin('#2a62c9')
@thing('xd-pin-gold', **S_)
def pin_gold():
    lathe('p', [(0, 0), (0.0054, 0.0003), (0.0050, 0.0014), (0.0030, 0.0026), (0, 0.0030)], brass(), 40, 9); place(bpy.data.objects['p'], rot=(90, 0, 0))
@thing('xd-tape', **S_)
def tape_strip():
    """0.046 x 0.015 of cream masking tape, its ends torn"""
    m = mat('tp', make=lambda n: dict(col=n.ramp(n.noise(0.004, 4, 0.7), [(0.3, '#d8c795'), (0.7, '#f0e4bd')]), gloss=0.15, bump=n.bump(n.wave(0.0012, 'X'), 0.0002))); r = random.Random(5); J = [r.uniform(-1, 1) for _ in range(20)]
    grid('t', lambda U, V: ((U - 0.5) * 0.046 + np.interp(V * 9, range(10), J[:10]) * 0.0016 * (U > 0.99) + np.interp(V * 9, range(10), J[10:]) * 0.0016 * (U < 0.01), -0.0008 - 0.0004 * np.sin(U * pi), (V - 0.5) * 0.015), 24, 9, m, lo=(2, 5), smooth=180)


# ------------------------------------------------------------------ sign boards: the game puts the words on the front (y = -front) and stretches the middle to fit (js/levels/hang.js). Their backs at y = 0
def screw(nm, at, m, slot=20): lathe(nm, [(0, 0), (0.0052, 0), (0.0046, 0.0013), (0.0024, 0.0019), (0, 0.0019)], m, 24, 8); o = bpy.data.objects[nm]; place(o, at, (90, 0, 0)); onto(o); b = box(nm + 's', (0.0078, 0.0010, 0.0011), mat('slot', '#3a2c14', 0.1, texel=1), (at[0], at[1] - 0.0018, at[2]), (0, slot, 0)); onto(b)
B_ = dict(tris=60, view=(20, 10), cage=0.0025, ao=0.5, origin=(0, 0, 0), **O)
def board(w, h, prof, back, face, m_edge, m_face, sc=None, inset=0.007):
    moulding('edge', w, h, prof, m_edge); same(mesh('face', [(-w / 2, -face, -h / 2), (w / 2, -face, -h / 2), (w / 2, -face, h / 2), (-w / 2, -face, h / 2)], [(0, 1, 2, 3)], m_face, 40, [(0, 0), (1, 0), (1, 1), (0, 1)]))
    if sc: [screw(f's{sx}{sz}', (sx * (w / 2 + inset), -prof[len(prof) // 2][1] - 0.0002, sz * (h / 2 + inset)), sc, 20 + sx * 30 + sz * 50) for sx in (-1, 1) for sz in (-1, 1)]
@thing('xd-sign-oak', tex=128, **B_)
def sign_oak(): W = wood('oak', '#6b4120', '#a9743f', 'X', 1.0, 0.35); board(0.30, 0.13, [(0, 0.012), (0.0015, 0.0145), (0.0130, 0.0145), (0.0165, 0.0110), (0.0165, 0)], 0, 0.012, W, W, brass('sc', 1.5))
@thing('xd-sign-white', tex=128, **B_)
def sign_white():
    def f(n): g = n.noise(0.006, 5, 0.7, at=n.scale(n.obj(), (0.1, 1, 1))); w = n.noise(0.02, 4); return dict(col=n.mix(n.ramp(g, [(0.3, '#d9d5c9'), (0.7, '#f5f2ea')]), '#8a6a45', n.map(n.add(n.mul(g, 0.5), n.mul(w, 0.5)), 0.64, 0.70, 0, 0.8)), gloss=0.25, bump=n.bump(g, 0.0004))
    W = mat('white', make=f); board(0.30, 0.13, [(0, 0.010), (0.0015, 0.0125), (0.0125, 0.0130), (0.0160, 0.0090), (0.0160, 0)], 0, 0.010, W, W, mat('steel', '#b9bec4', 0.7, True, texel=1.5))
@thing('xd-sign-hung', tex=128, **{**B_, 'tris': 190})
def sign_hung():
    """a painted board on garden string over a brass nail"""
    W = wood('pine', '#a5773f', '#d9b176', 'X', 1.0, 0.2); board(0.30, 0.13, [(0, 0.0095), (0.0015, 0.0115), (0.0125, 0.0115), (0.0150, 0.0085), (0.0150, 0)], 0, 0.0095, W, W)
    st = mat('string', make=lambda n: (lambda u, v, q: dict(col=n.ramp(n.math('FRACT', n.add(n.mul(u, 30), v)), [(0.1, '#a58c5c'), (0.6, '#dccb9e')]), gloss=0.05))(*n.xyz(n.uv())), texel=0.8)
    for sx in (-1, 1): X = sx * 0.1565; tube(f'st{sx}', [(X, -0.0120, 0.0650), (X, -0.0135, 0.0745), (sx * 0.0035, -0.0085, 0.1370), (0, -0.0080, 0.1385)], 0.0013, st, 8, 4, 5, 1); ball(f'k{sx}', 0.0034, st, (X, -0.0135, 0.0655), (1, 0.8, 1.2), sub=3, lo=1)
    lathe('nail', [(0, 0), (0.0018, 0), (0.0018, 0.013), (0.0052, 0.0135), (0.0050, 0.0150), (0, 0.0158)], brass('nb'), 24, 8); place(bpy.data.objects['nail'], (0, 0, 0.1365), (90, 0, 0))


# ------------------------------------------------------------------ R2: the socket by the tree with the lights' plug in it, and the lights' controller
@thing('xd-socket', tex=128, tris=330, view=(28, 14), cage=0.002, ao=0.6, origin=(0, 0, 0), **O)
def socket():
    """a double socket (its back at y = 0), a black three-pin plug in the left one, its flex starting down"""
    wh = mat('white', make=lambda n: dict(col=n.ramp(n.noise(0.03, 2), [(0.3, '#eceae3'), (0.7, '#f7f6f1')]), gloss=0.5)); bk = mat('black', make=lambda n: dict(col='#1a1a1c', gloss=0.35, bump=n.bump(n.noise(0.0008, 2), 0.00005))); dk = mat('hole', '#0c0c0c', 0.1, texel=0.8); rd = mat('red', '#d2262b', 0.4, texel=1.2)
    slab('plate', rrect(0.146, 0.086, 0.004, 3), 0.0095, wh, (0, -0.00475, 0), bevel=0.0022, seg=3, lo=1)
    for s in (-1, 1):
        X = s * 0.036
        for x, z, w, h in ((0, 0.0105, 0.0036, 0.0085), (-0.0112, -0.0115, 0.0068, 0.0042), (0.0112, -0.0115, 0.0068, 0.0042)): onto(box(f'h{s}{x}', (w, 0.0010, h), dk, (X + x, -0.0096, z)))
        o = box(f'sw{s}', (0.0105, 0.0065, 0.0165), wh, (s * 0.0095 + 0, -0.0105, 0.0275), (8 if s < 0 else -8, 0, 0), r=0.0012, seg=2); LOW.pop(o.name, None); onto(o); onto(box(f'rl{s}', (0.0070, 0.0010, 0.0030), rd, (s * 0.0095, -0.0141, 0.0325), (8 if s < 0 else -8, 0, 0)))
        for q in (1,): lathe(f'sc{s}', [(0, 0), (0.0034, 0), (0.0030, 0.0009), (0, 0.0012)], mat('st', '#c5cacf', 0.8, True, texel=1.2), 20, 8); place(bpy.data.objects[f'sc{s}'], (s * 0.0605, -0.0096, 0.0), (90, 0, 0)); onto(bpy.data.objects[f'sc{s}'])
    o = [(-0.0235, 0.012), (-0.0190, 0.0200), (0.0190, 0.0200), (0.0235, 0.012), (0.0215, -0.0180), (0.0110, -0.0265), (-0.0110, -0.0265), (-0.0215, -0.0180)]; slab('plug', o, 0.022, bk, (-0.036, -0.0205, -0.002), bevel=0.004, seg=4, lo=1); box('grip', (0.0165, 0.0010, 0.0100), dk, (-0.036, -0.0317, 0.0065)); onto(bpy.data.objects['grip'])
    tube('gr', [(-0.036, -0.0205, -0.026), (-0.036, -0.0205, -0.040)], [0.0050, 0.0036], bk, 16, 8, 4, 1); tube('fl', [(-0.036, -0.0205, -0.038), (-0.036, -0.0208, -0.060)], 0.0030, mat('flex', '#1a2a1a', 0.3), 12, 6, 4, 1)
@thing('xd-lights-box', tex=128, tris=170, view=(24, 34), cage=0.0015, ao=0.45, **O)
def lights_box():
    """the tree lights' controller: 0.11 long; the light and what the button does are the game's (its button's middle 0.03 along)"""
    gn = mat('green', make=lambda n: dict(col=n.ramp(n.noise(0.02, 2), [(0.3, '#2a372b'), (0.7, '#354636')]), gloss=0.4, bump=n.bump(n.noise(0.0009, 2), 0.00008))); L = svg('lightsbox', 700, 330, '<rect width="700" height="330" rx="30" fill="#dfe6d2"/><rect x="12" y="12" width="676" height="306" rx="22" fill="none" stroke="#2c5a34" stroke-width="7"/><text x="350" y="128" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="84" fill="#1d3a22">8 FUNCTIONS</text><text x="350" y="256" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="84" fill="#b3202a">·  MODE</text>')
    slab('b', rrect(0.110, 0.065, 0.008, 4), 0.032, gn, (0, 0, 0.016), (-90, 0, 0), bevel=0.0030, seg=4, lo=1); lab = mat('lab', make=lambda n: dict(col=n.img(L)[0], gloss=0.4), texel=2.0); onto(mesh('lb', [(-0.0500, -0.0145, 0.0324), (0.0090, -0.0145, 0.0324), (0.0090, 0.0145, 0.0324), (-0.0500, 0.0145, 0.0324)], [(0, 1, 2, 3)], lab, 40, [(0, 0), (1, 0), (1, 1), (0, 1)]))
    lathe('bt', [(0, 0.0315), (0.0135, 0.0315), (0.0135, 0.0330), (0.0120, 0.0385), (0.0108, 0.0395), (0, 0.0388)], mat('btn', '#cfcfc6', 0.45), 40, 12); place(bpy.data.objects['bt'], (0.030, 0, 0))
    fl = mat('flex', '#1a2a1a', 0.3); tube('f0', [(0.054, 0, 0.012), (0.064, 0, 0.008), (0.078, 0.002, 0.0045)], [0.0050, 0.0036, 0.0030], fl, 12, 6, 4, 2); tube('f1', [(-0.054, 0, 0.012), (-0.064, 0, 0.008), (-0.078, -0.002, 0.0045)], [0.0050, 0.0036, 0.0030], fl, 12, 6, 4, 2)


# ------------------------------------------------------------------ R3: Karen's dustpan and brush (each one's grip near 0, 0, 0 as she holds them, its working end to -y)
@thing('xd-dustpan', tex=128, tris=330, view=(30, 34), cage=0.003, ao=0.6, origin=(0, 0, 0), **O)
def dustpan():
    rd = mat('red', make=lambda n: dict(col=n.ramp(n.noise(0.03, 3), [(0.3, '#c02a20'), (0.7, '#da3b2c')]), gloss=0.5)); W = lambda y: np.interp(y, [-0.145, 0.02], [0.112, 0.092])
    def pan(U, V):      # across, then from the lip back and up the rear wall
        y = np.interp(V, [0, 0.62, 0.74, 1], [-0.145, 0.008, 0.022, 0.026]); z = np.interp(V, [0, 0.05, 0.62, 0.74, 1], [0.000, 0.002, 0.005, 0.012, 0.050]); q = U * 2 - 1; side = np.clip((np.abs(q) - 0.80) / 0.20, 0, 1); up = np.interp(V, [0, 0.62, 1], [0.006, 0.045, 0.050]); x = np.sign(q) * np.where(np.abs(q) < 0.80, np.abs(q) / 0.80 * 0.965, 0.965 + side * 0.035) * W(y); return x, y, np.maximum(z, z + (up - z) * side ** 0.8 * (np.abs(q) >= 0.80))
    grid('pan', lambda U, V: tuple(a + b for a, b in zip(pan(U, V), (0, 0, 0))), 90, 60, rd, lo=(6, 7)); U0 = np.linspace(0, 1, 40); e = [np.concatenate(q) for q in zip(*[(np.atleast_1d(a) for a in pan(np.full(1, u), np.full(1, 1.0))) for u in U0])]; tube('rim', [tuple(q) for q in np.stack(e, 1)[::3]], 0.0026, rd, 10, 4, 3, 1)
    tube('hdl', [(0, 0.020, 0.030), (0, 0.045, 0.034), (0, 0.085, 0.032), (0, 0.150, 0.030)], [0.0100, 0.0095, 0.0125, 0.0115], rd, 24, 8, 8, 2, flat=0.62); torus('eye', 0.0085, 0.0028, rd, (0, 0.158, 0.030), seg=30, side=10, lo=(9, 4))
    for i in range(5): onto(box(f'rb{i}', (0.0022, 0.100, 0.0010), rd, ((i - 2) * 0.030, -0.075, 0.0040), (1.0, 0, 0)))
@thing('xd-brush', tex=128, tris=420, view=(30, 24), cage=0.004, ao=0.6, origin=(0, 0, 0), **O)
def brush():
    """a hand brush: a beech handle, a head of soft black bristles, a few lighter"""
    W = wood('beech', '#a5713a', '#d3a066', 'X', 1.0, 0.45); br = mat('bristle', make=lambda n: (lambda f: dict(col=n.ramp(f, [(0.35, '#17130f'), (0.62, '#3f342a'), (0.75, '#7d6a50')]), gloss=0.12, bump=n.bump(f, 0.0016)))(n.noise(0.0022, 3, 0.6, at=n.scale(n.obj(), (1, 1, 0.08)))))
    b = box('head', (0.180, 0.040, 0.020), W, (0, 0, 0.0), r=0.007, seg=4, lo=1); h = box('br', (0.172, 0.034, 0.048), br, (0, 0, -0.032), r=0.003, seg=4, lo=1, taper=(1.0, 1.0)); warp(h, lambda P: P + np.c_[P[:, 0] * 0.10 * np.clip((-0.012 - P[:, 2]) / 0.044, 0, 1), P[:, 1] * 0.35 * np.clip((-0.012 - P[:, 2]) / 0.044, 0, 1) + noise(P * (1, 1, 0.1), 0.006, 3, 2) * 0.003 * np.clip((-0.02 - P[:, 2]) / 0.03, 0, 1), noise(P, 0.008, 9, 2) * 0.004 * (P[:, 2] < -0.05)])
    tube('hd', [(0, 0.012, 0.003), (0, 0.035, 0.008), (0, 0.085, 0.012), (0, 0.140, 0.012)], [0.0095, 0.0085, 0.0125, 0.0095], W, 24, 8, 8, 2)


# ------------------------------------------------------------------ Paul's garden string: round the tap with his tag on it, and round two cupboard handles
def jute(n): u, v, q = n.xyz(n.uv()); t = n.math('FRACT', n.add(n.mul(u, 40), v)); return dict(col=n.ramp(t, [(0.05, '#957b4b'), (0.55, '#d9c796'), (0.95, '#b39a66')]), gloss=0.05, bump=n.bump(t, 0.0004))
@thing('xd-tap-string', tex=128, tris=420, view=(20, 12), cage=0.002, ao=0.5, origin=(0, 0, 0), **O)
def tap_string():
    """wound round the tap's neck (0.019 round the z axis, its top turn at 0), knotted in front, a brown luggage tag on it"""
    st = mat('string', make=jute); P = [(cos(a) * 0.0200, sin(a) * 0.0200, -0.0020 - a / TAU * 0.0040 + 0.0008 * sin(a * 1.5)) for a in np.linspace(-pi / 2, -pi / 2 + TAU * 5, 61)]; tube('wd', P, 0.0021, st, 8, 3, 2, 1)
    L = svg('taptag', 800, 480, '<rect width="800" height="480" fill="#c8a067"/><g font-family="Kalam" font-weight="700" fill="#2a1a0a" text-anchor="middle"><text x="430" y="150" font-size="118">FIXED.</text><text x="430" y="275" font-size="104">DON\'T TOUCH.</text><text x="430" y="400" font-size="104">— PAUL</text></g><circle cx="62" cy="240" r="40" fill="#8a4a24"/><circle cx="62" cy="240" r="17" fill="#2a1a10"/>')
    ball('kn', 0.0040, st, (0, -0.0225, -0.0130), (1.2, 0.9, 1), sub=3, lo=1); tube('hg', [(0, -0.0230, -0.014), (0.004, -0.0260, -0.030), (0.0030, -0.0265, -0.047)], 0.0014, st, 8, 4, 5, 2); [tube(f'e{s}', [(0, -0.0225, -0.013), (s * 0.010, -0.026, -0.016), (s * 0.016, -0.0255, -0.026)], 0.0014, st, 8, 4, 4, 2) for s in (-1, 1)]
    m = mat('tag', make=lambda n: dict(col=n.img(L)[0], gloss=0.1, bump=n.bump(n.noise(0.002, 3), 0.0001)), texel=2.2); o = [(-0.0300, 0.0085), (-0.0225, 0.0160), (0.0300, 0.0160), (0.0300, -0.0160), (-0.0225, -0.0160), (-0.0300, -0.0085)]
    V = [(x, 0, z) for x, z in o]; F = [(5, 4, 3, 2, 1, 0)]; t = same(mesh('tg', V, F, m, 40, [((x + 0.030) / 0.060, (z + 0.016) / 0.032) for x, z in o[::-1]])); place(t, rot=(0, 82, 0)); place(t, (0.0010, -0.0268, -0.0745), (0, 0, 6))
@thing('xd-door-string', tex=96, tris=330, view=(14, 14), cage=0.002, ao=0.5, origin=(0, 0, 0), **O)
def door_string():
    """five turns of it round two handles 0.05 apart, tied in a bow with long ends"""
    st = mat('string', make=jute); r = random.Random(3); P = [(cos(a) * (0.031 + 0.0022 * sin(a * 0.7)), sin(a) * 0.0125 - 0.002, 0.0050 * sin(a * 0.41) + (a / TAU - 2.5) * 0.0036) for a in np.linspace(0, TAU * 5, 66)]; tube('wd', P, 0.0021, st, 8, 3, 2, 1); y = -0.0170
    ball('kn', 0.0050, st, (0, y, 0), (1.2, 0.9, 1), sub=3, lo=1)
    for s in (-1, 1): tube(f'lp{s}', [(0, y, 0), (s * 0.014, y - 0.004, 0.010), (s * 0.028, y - 0.004, 0.006), (s * 0.024, y - 0.002, -0.006), (s * 0.010, y - 0.001, -0.003), (0, y, 0)], 0.0017, st, 8, 3, 5, 2); tube(f'e{s}', [(0, y, 0), (s * 0.012, y - 0.003, -0.016), (s * 0.030, y, -0.028), (s * 0.046, y + 0.002, -0.031)], 0.0017, st, 8, 3, 4, 2)


# ------------------------------------------------------------------ on a table: a paper hat, the pudding's plate, a die
def paperhat(c):
    m = mat('tissue', make=lambda n: dict(col=n.mix(c, '#ffffff', n.map(n.noise(0.006, 4, 0.7), 0.45, 0.75, 0, 0.25)), gloss=0.15, bump=n.bump(n.noise(0.004, 4, 0.7), 0.0012)))
    def f(U, V): a = U * TAU; e = np.abs(((U * 9) % 1) - 0.5) * 2; h = 0.030 + 0.030 * e; k = V * h; sq = 0.105 + 0.004 * np.sin(a * 4); lay = 0.62 * k; return np.cos(a) * (sq - 0.004 * V) + np.sin(a * 6) * 0.002 * V, np.sin(a) * (0.055 + 0.003 * np.sin(a * 5)) - lay, 0.0010 + 0.026 * V * (0.5 + 0.5 * np.sin(a)) * e ** 0 * (0.7 + 0.3 * np.sin(a * 7)) + 0.0015 * np.abs(np.sin(a * 9))
    grid('hat', f, 180, 24, m, lo=(18, 1), wrap=True)
HT = dict(tex=64, tris=60, view=(20, 40), cage=0.002, ao=0.45, **O)
@thing('xd-hat-yellow', **HT)
def hat_yellow(): paperhat('#f2cf1f')
@thing('xd-hat-green', **HT)
def hat_green(): paperhat('#2ba94b')
@thing('xd-hat-red', **HT)
def hat_red(): paperhat('#df3029')
@thing('xd-xmas-plate', tex=192, tris=170, view=(14, 40), cage=0.002, ao=0.4, **O)
def xmas_plate():
    """0.2 across, white china with holly round its rim and a gold line (the pudding stands 0.012 up in the middle)"""
    L = svg('hollyplate', 1024, 1024, '<rect width="1024" height="1024" fill="#f8f6f0"/><circle cx="512" cy="512" r="497" fill="none" stroke="#d3a63a" stroke-width="13"/><circle cx="512" cy="512" r="338" fill="none" stroke="#d3a63a" stroke-width="5"/>' + ''.join(f'<g transform="rotate({a} 512 512) translate(512 98)"><g fill="#2f7a3c"><path d="M-6 6C-22-22-38-4-46-26C-62-8-74-22-92 2C-76 12-66 30-48 18C-38 38-22 20-6 6Z"/><path d="M6 6C22-22 38-4 46-26C62-8 74-22 92 2C76 12 66 30 48 18C38 38 22 20 6 6Z"/></g><g fill="#cf1f2b"><circle cx="-9" cy="0" r="11"/><circle cx="11" cy="-2" r="11"/><circle cx="1" cy="17" r="11"/></g></g>' for a in range(0, 360, 45)))
    m = mat('china', make=lambda n: (lambda x, y, z: dict(col=n.img(L, n.vec(n.map(x, -0.1, 0.1, 0, 1, False), n.map(y, -0.1, 0.1, 0, 1, False), 0))[0], gloss=0.85))(*n.xyz()))
    lathe('pl', [(0, 0.004), (0.045, 0.004), (0.050, 0.0), (0.056, 0.0005), (0.072, 0.006), (0.098, 0.0140), (0.1000, 0.0150), (0.0985, 0.0160), (0.074, 0.0125), (0.064, 0.0118), (0, 0.0115)], m, 96, 26)
@thing('xd-die', tex=64, tris=60, view=(28, 30), cage=0.001, ao=0.3, origin=(0, 0, 0), **O)
def die():
    """0.022: 1 on top, 6 below, 5 in front, 2 behind, 3 to the right, 4 to the left"""
    iv = mat('ivory', '#f7f4ea', 0.6); bk = mat('pip', '#17171a', 0.4, texel=1.0); h = 0.011; box('d', (0.022, 0.022, 0.022), iv, r=0.0026, seg=4, lo=1); o = 0.0054
    G = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)]}
    for v, fr in ((1, lambda a, b: (a, b, h)), (6, lambda a, b: (a, b, -h)), (5, lambda a, b: (a, -h, b)), (2, lambda a, b: (a, h, b)), (3, lambda a, b: (h, a, b)), (4, lambda a, b: (-h, a, b))):
        for i, (a, b) in enumerate(G[v]): p = fr(a * o, b * o); q = ball(f'p{v}{i}', 0.0023, bk, p, tuple(0.16 if abs(abs(c) - h) < 1e-6 else 1 for c in p), sub=3); onto(q)

# ------------------------------------------------------------------ BREAK GLASS boxes: red steel, sweets heaped in the bottom, a little hammer on a chain (the words are the game's own)
def breakbox(w, h, d, ox, z0, z1, n, seed, pane=False):
    red = mat('redsteel', make=lambda n: dict(col=n.ramp(n.noise(0.04, 3), [(0.3, '#a80f1c'), (0.7, '#c91c2a')]), gloss=0.72, bump=n.bump(n.noise(0.002, 2), 0.00006))); wh = mat('inside', make=lambda n: dict(col=n.ramp(n.noise(0.05, 3), [(0.3, '#d8d4ca'), (0.7, '#efece4')]), gloss=0.2), texel=0.5); zc = (z0 + z1) / 2
    slab('case', rrect(w, h, 0.008, 3), d, red, (0, -d / 2, h / 2), bevel=0.0028, seg=3, lo=1, holes=[[(x, z - h / 2) for x, z in ((-ox, z0), (ox, z0), (ox, z1), (-ox, z1))]]); same(mesh('back', [(-ox - 0.002, -0.004, z0 - 0.002), (ox + 0.002, -0.004, z0 - 0.002), (ox + 0.002, -0.004, z1 + 0.002), (-ox - 0.002, -0.004, z1 + 0.002)], [(0, 1, 2, 3)], wh, 40, [(0, 0), (1, 0), (1, 1), (0, 1)]))
    for sx in (-1, 1):
        for sz in (-1, 1): sc = lathe(f'sc{sx}{sz}', [(0, 0), (0.0055, 0), (0.0046, 0.0016), (0, 0.0021)], mat('steel', '#c4c9ce', 0.8, True, texel=1.3), 20, 6); place(sc, (sx * (w / 2 - 0.0105), -d, h / 2 + sz * (h / 2 - 0.0105)), (90, 0, 0)); onto(sc)
    # the sweets: twists of foil and film
    cols = ['#8a1aa0', '#f3c21c', '#2a9a4a', '#d3202b', '#2272d6', '#ff7a14', '#e0408a']; r = random.Random(seed); per = int((2 * ox - 0.03) / 0.036); k = 0
    while k < n:
        row = k // per; j = k % per; x = -ox + 0.022 + (j + 0.5 * (row % 2)) * (2 * ox - 0.044) / max(1, per - 1); k += 1
        if x > ox - 0.018: continue
        c = cols[(k * 3 + row) % 7]; m = mat(f'f{c}', make=lambda nn, c=c: dict(col=nn.mix(c, '#ffffff', nn.map(nn.voronoi(0.006), 0.05, 0.35, 0.42, 0.0)), gloss=0.9, bump=nn.bump(nn.noise(0.004, 4, 0.7), 0.0008)))
        at = (x, -d * 0.52 + r.uniform(-0.2, 0.2) * d * 0.45, z0 + 0.0125 + row * 0.0185 + r.uniform(-0.002, 0.002)); yaw, tl = r.uniform(0, 180), r.uniform(-24, 24)
        b = ball(f'q{k}', 0.0135, m, scale=(1.05, 0.82, 0.86), sub=4, lo=1); tw = []
        for sx in (-1, 1):
            f = lambda U, V, sx=sx: (sx * (0.0112 + V * 0.0145), (U - 0.5) * (0.004 + 0.019 * V) , np.sin(U * 9 * pi) * 0.0014 * V + 0.0008); tw.append(grid(f't{k}{sx}', f, 24, 4, m, lo=(2, 1), smooth=180))
        for o in [b] + tw: place(o, at, (r.uniform(-60, 60), tl, yaw))
    if pane: same(mesh('pane', [(-ox, -d + 0.006, z0), (ox, -d + 0.006, z0), (ox, -d + 0.006, z1), (-ox, -d + 0.006, z1)], [(0, 1, 2, 3)], mat('pane', '#d8ecf4', 0.9, glass=('#d8ecf4', 0.16)), 40))
    # the hammer, clipped to its side
    X = w / 2 + 0.013; st = mat('chain', '#b9bec4', 0.75, True); y = -d * 0.55; tube('hh', [(X, y, h * 0.24), (X, y, h * 0.62)], 0.0052, red, 16, 6, 3, 1); box('hd', (0.018, 0.052, 0.018), st, (X, y, h * 0.635), r=0.003, seg=3, lo=1); onto(*[box(f'cl{q}', (0.016, 0.004, 0.006), st, (X, y - 0.005, h * q)) for q in (0.32, 0.52)]); box('clip', (0.010, 0.012, 0.016), st, (w / 2 + 0.004, y, h * 0.42), r=0.002, seg=2, lo=1)
@thing('xd-break-sb', set='sandybay', tex=192, tris=950, view=(18, 14), cage=0.0025, ao=0.6, origin=(0, 0, 0), **O)
def break_sb(): breakbox(0.50, 0.40, 0.10, 0.212, 0.030, 0.272, 30, 4)
@thing('xd-break-tw', set='tewkes', tex=192, tris=760, view=(18, 14), cage=0.0025, ao=0.6, origin=(0, 0, 0), **O)
def break_tw(): breakbox(0.33, 0.36, 0.066, 0.128, 0.040, 0.320, 20, 9, True)


# ------------------------------------------------------------------ the birds (the middle of the body at 0, their feet just under it), each with its wings folded; and one spread wing (the game puts one on each side when they fly)
from dinner import painted, coat, mx, tint, n01, ss, spots
def feathers(P, a, b, size, seed=0): return n01(np.c_[P[:, 0], P[:, 1] * 0.35, P[:, 2]], size, seed, 4)
def birdbody(k, head, tail, paint, beak, beakcol, eye='#14100e', legs='#6a4a38', foot=-0.0325, tris=330, slim=1.0, ring=None):
    """k: how big beside a robin; head: (its size, how far forward, how high); tail: (length, width); paint(P, wing 0..1, tail 0..1, crown...) -> colours"""
    hr, hy, hz = head; tl, tw = tail
    fold = lambda q: S.egg(q, (0.0215 * slim, 0.013, 0.0045), (0.0085, 0.034, 0.0165), (-10, 0, 7))
    tailp = lambda P: S.box(P, (0, 0.036 + tl / 2, 0.0035), (tw / 2, tl / 2 + 0.012, 0.0024), 0.0022, (4, 0, 0))
    def f(P):
        P = P / k; q = P.copy(); q[:, 0] = np.abs(q[:, 0]); d = S.join(0.011, S.egg(P, (0, 0.006, 0.0005), (0.0262 * slim, 0.036, 0.0255), (-14, 0, 0)), S.egg(P, (0, -0.013, 0.0070), (0.0255 * slim, 0.0235, 0.0255)), S.egg(P, (0, hy, hz), (hr * 0.94, hr * 1.06, hr)))
        d = S.join(0.007, d, S.rod(P, (0, -0.012, 0.012), (0, hy * 0.92, hz * 0.9), 0.019 * slim, hr * 0.80)); d = S.join(0.006, d, tailp(P)); return S.join(0.0025, d, fold(q)) * k
    o = sdf('bird', f, (-0.036 * k, (hy - hr - 0.012) * k, -0.030 * k), (0.036 * k, (0.036 + tl + 0.016) * k, (hz + hr + 0.008) * k), painted('plumage', grain=(0.0016 * k, 0.0003 * k)), res=150, tris=tris); P = pts(o) / k; q = P.copy(); q[:, 0] = np.abs(q[:, 0]); w = ss(fold(q), 0.0028, 0.0004); t = ss(P[:, 1], 0.040, 0.048)
    c = paint(P, w, t); ln = np.sin((P[:, 2] * 1.0 + P[:, 1] * 0.32) * 1500) * w + np.sin(P[:, 0] * 1700) * t; c = c * (1 - 0.13 * ss(ln, 0.55, 1.0)[..., None]); c = c * (0.93 + 0.14 * feathers(P, 0, 0, 0.004, 7))[..., None]; coat(o, np.clip(c, 0, 1), 0.12); puff(o, lambda p, n: (noise(np.c_[P[:, 0], P[:, 1] * 0.4, P[:, 2]], 0.0035, 5, 3) * 0.00035 - 0.0005 * ss(ln, 0.6, 1.0)) * k)
    bl, br, by = beak; tube('beak', [(0, (hy - hr * 0.90) * k, by * k), (0, (hy - hr - bl * 0.55) * k, (by - 0.0002) * k), (0, (hy - hr - bl) * k, (by - (0.0018 if ring else 0.0008)) * k)], [br * k, br * 0.66 * k, br * 0.12 * k], mat('beak', beakcol, 0.5), 12, 4, 3, 1)
    if ring: onto(ball('spot', 0.0012 * k, mat('spot', '#d23a1c', 0.4), (0, (hy - hr - bl * 0.78) * k, (by - 0.0016) * k), (1.3, 1, 1), sub=3))
    for s in (-1, 1):
        ey = ball(f'ey{s}', hr * 0.155 * k, mat('eye', eye, 0.95, texel=2), (s * hr * 0.80 * k, (hy - hr * 0.42) * k, (hz + hr * 0.20) * k), sub=4); onto(ey)
        if eye != '#14100e': onto(ball(f'pu{s}', hr * 0.085 * k, mat('pupil', '#0c0a09', 0.95, texel=2), (s * hr * 0.885 * k, (hy - hr * 0.45) * k, (hz + hr * 0.20) * k), sub=3))
        if legs:
            L = mat('leg', legs, 0.3, texel=0.6); X = s * 0.0095 * k; tube(f'lg{s}', [(X, 0.004 * k, -0.018 * k), (X, 0.002 * k, foot * k + 0.0008)], 0.0011 * k, L, 8, 3, 2, 1)
            for j, a in enumerate((-28, 0, 28, 180)): q_ = math.radians(a); tube(f'to{s}{j}', [(X, 0.002 * k, foot * k + 0.0009), (X + sin(q_) * 0.010 * k, (0.002 - cos(q_) * 0.010) * k, foot * k + 0.0006)], [0.0010 * k, 0.0006 * k], L, 6, 3, 2, 1)
def spread(L, C0, tip, sweep, paint):
    """a spread wing, flat, out along +x from its shoulder at 0: L long, C0 from front to back, narrowing to `tip` of that, its end swept back"""
    def f(U, V): lead = -0.42 * C0 - np.sin(U * pi) * 0.10 * C0 + sweep * U ** 2.2; ch = C0 * (1 - (1 - tip) * U ** 1.6) * (1 - 0.35 * ss(U, 0.93, 1.0)); return U * L * (1 - 0.05 * np.abs(V - 0.35) * ss(U, 0.8, 1)), lead + ch * V + 0.03 * C0 * np.abs(np.sin(U * 11 * pi)) * (V > 0.98), 0 * U + 0.006 * C0 * np.sin(V * pi)
    m = painted('wing'); o = grid('w', f, 150, 60, m, lo=(9, 2), smooth=180); U, V = np.meshgrid(np.linspace(0, 1, 151), np.linspace(0, 1, 61)); U, V = U.ravel(), V.ravel(); c = paint(U, V); q = np.sin((U * 11 - V * 0.6 * ss(V, 0.4, 1)) * pi * 2); c = c * (1 - 0.22 * ss(np.abs(((U * 13 + V * 0.9) % 1) - 0.5), 0.44, 0.5) * ss(V, 0.42, 0.55))[..., None]; c = c * (1 - 0.18 * ss(np.abs(V - 0.44 - 0.02 * np.sin(U * 40)), 0.025, 0.0))[..., None]; coat(o, np.clip(c, 0, 1), 0.12)
W_ = dict(tex=64, tris=40, view=(20, 50), cage=0.002, ao=0.2, origin=(0, 0, 0), **O)
def Bd(tex, k): return dict(tex=tex, tris=440, view=(-38, 14), cage=0.0016 * k, ao=0.45, origin=(0, 0, 0), **O)
def p_robin(P, w, t):
    x, y, z = P.T; back = tint(n01(P, 0.012, 1, 3), [(0.2, '#5f4c35'), (0.8, '#7f6a4a')]); c = mx(back, '#ece3d2', ss(z, 0.001, -0.009) * ss(y, 0.034, 0.020)); g = -y - 0.55 * np.abs(x) + noise(P, 0.006, 3, 2) * 0.0016; face = ss(g, -0.0005, 0.0022) * ss(z, -0.010, -0.005) * ss(z + (y + 0.030) * 0.55, 0.0405, 0.0375)
    c = mx(c, '#98a09c', ss(g, -0.0055, -0.0015) * ss(z, -0.008, -0.002) * (1 - w) * 0.7); c = mx(c, tint(n01(P, 0.008, 4, 3), [(0.2, '#c94c12'), (0.8, '#ec7a2a')]), face); c = mx(c, tint(n01(P, 0.01, 5, 2), [(0.2, '#574430'), (0.8, '#77613f')]), w); return mx(c, '#54412c', t * 0.8)
def p_sparrow(P, w, t):
    x, y, z = P.T; st = ss(np.sin(x * 900 + noise(P, 0.01, 2, 2) * 1.6), 0.15, 0.8); back = mx(tint(n01(P, 0.012, 1, 3), [(0.2, '#8a5c34'), (0.8, '#a9764a')]), '#3a2817', st * 0.75); c = mx(back, '#cfc6b6', ss(z, 0.008, -0.003) * (1 - w)); hd = ss(z - 0.6 * y, 0.028, 0.034); c = mx(c, '#ddd6c8', hd * ss(z, 0.040, 0.034)); c = mx(c, '#7d3f1c', hd * ss(np.abs(x) + (z - 0.034) * 0.5, 0.0095, 0.0125) * ss(z, 0.029, 0.033)); c = mx(c, '#8b8a86', ss(np.abs(x), 0.0115, 0.0085) * ss(z, 0.037, 0.040))
    c = mx(c, '#241c17', ss(np.abs(x), 0.0105, 0.007) * ss(-y, 0.020, 0.026) * ss(z, 0.0285, 0.0255) * ss(z, 0.006, 0.012)); wing = mx('#8f5a30', '#2e2117', ss(np.sin((z + y * 0.32) * 750), 0.2, 0.7) * 0.8); c = mx(c, wing, w); c = mx(c, '#f0ebe0', w * ss(np.abs(y + 0.004 - z * 0.3), 0.0022, 0.0010)); return mx(c, '#3f2f22', t * 0.85)
def p_pigeon(P, w, t):
    x, y, z = P.T; c = tint(n01(P, 0.014, 1, 3), [(0.2, '#7c838f'), (0.8, '#9aa1ac')]); nk = ss(z - 0.35 * y, 0.022, 0.030); c = mx(c, '#646b78', nk); ir = noise(P, 0.012, 6, 2); c = mx(c, mx('#3f7a62', '#7a4a86', ss(ir + (z - 0.022) * -40, -0.3, 0.35)), nk * ss(z, 0.034, 0.028) * 0.85); c = mx(c, tint(n01(P, 0.01, 2, 2), [(0.2, '#a3aab4'), (0.8, '#bcc2ca')]), w)
    for b in (0.022, 0.034): c = mx(c, '#23262c', w * ss(np.abs(y - b + z * 0.45), 0.0024, 0.0014))
    c = mx(c, '#f1efe9', ss(np.abs(y + 0.0435), 0.0022, 0.001) * ss(np.abs(x), 0.004, 0.002) * ss(z, 0.034, 0.036)); c = mx(c, '#6e7580', t); return mx(c, '#23262c', ss(y, 0.072, 0.076))
def p_gull(P, w, t): x, y, z = P.T; c = tint(n01(P, 0.02, 1, 3), [(0.2, '#e4e6e8'), (0.8, '#ffffff')]); c = mx(c, '#a9b1bb', np.maximum(w, ss(z - 0.1 * y, 0.020, 0.024) * ss(y, -0.014, -0.006) * (1 - t))); return mx(c, '#ffffff', t)
@thing('xd-robin', **Bd(128, 1))
def robin(): birdbody(1.0, (0.0185, -0.0245, 0.0285), (0.044, 0.016), p_robin, (0.0095, 0.0029, 0.0285), '#33281f')
@thing('xd-robin-wing', **W_)
def robin_wing(): spread(0.086, 0.052, 0.45, 0.018, lambda U, V: mx(tint(V * 0.6 + n01(np.c_[U * 0.086, V * 0.05, U * 0], 0.01, 1, 2) * 0.4, [(0.1, '#7f6a4a'), (0.9, '#5a4732')]), '#c9b28c', ss(np.abs(V - 0.42), 0.03, 0.01) * 0.5))
@thing('xd-sparrow', set='both', **Bd(128, 1))
def sparrow(): birdbody(1.0, (0.0180, -0.0255, 0.0265), (0.046, 0.017), p_sparrow, (0.0095, 0.0040, 0.0265), '#3a332c', legs='#a07a62')
@thing('xd-sparrow-wing', **W_)
def sparrow_wing(): spread(0.086, 0.052, 0.45, 0.016, lambda U, V: mx(mx('#9a6536', '#3a2a1c', ss(V, 0.35, 0.75) * 0.85), '#efe9dc', ss(np.abs(V - 0.36), 0.045, 0.02) * ss(U, 0.75, 0.6)))
@thing('xd-pigeon', **Bd(128, 2.1))
def pigeon(): birdbody(2.1, (0.0138, -0.0345, 0.0325), (0.046, 0.022), p_pigeon, (0.0085, 0.0024, 0.0315), '#3b3a3e', '#e2661c', '#c9564c', -0.030, slim=1.0)
@thing('xd-pigeon-wing', **W_)
def pigeon_wing(): spread(0.30, 0.13, 0.35, 0.05, lambda U, V: mx(mx('#a9b0ba', '#23262c', np.maximum(ss(np.abs(V - 0.55), 0.05, 0.025), ss(np.abs(V - 0.78), 0.05, 0.025)) * ss(U, 0.5, 0.42)), '#5b616b', ss(U, 0.55, 0.9) * 0.7))
@thing('xd-gull', **Bd(96, 4))
def gull(): birdbody(4.1, (0.0135, -0.0400, 0.0140), (0.036, 0.030), p_gull, (0.0125, 0.0030, 0.0130), '#eabf2e', '#e8d9a0', None, slim=0.8, tris=260, ring=True)
@thing('xd-gull-wing', **W_)
def gull_wing(): spread(0.64, 0.17, 0.22, 0.13, lambda U, V: mx(mx(mx('#aeb6c0', '#f4f5f6', np.maximum(ss(V, 0.80, 0.86), ss(V, 0.10, 0.04))), '#1b1c1f', ss(U + V * 0.04, 0.82, 0.86)), '#ffffff', ss(np.hypot((U - 0.955) * 3, V - 0.4), 0.13, 0.09)))


# ------------------------------------------------------------------ the neighbour's ginger cat, in the pieces the game moves: her body, head, a leg, a bit of tail; and the squirrel off the fence
def furry(P, size, seed, k=0.4): return n01(np.c_[P[:, 0], P[:, 1] * k, P[:, 2]], size, seed, 4)
def ginger(P, bands, white): c = tint(furry(P, 0.012, 1), [(0.15, '#c07427'), (0.55, '#dc9241'), (0.9, '#efb468')]); c = mx(c, '#a05417', bands * 0.75); return mx(c, tint(furry(P, 0.008, 3), [(0.2, '#e8ddcc'), (0.8, '#fffaf1')]), white)
def pelt(o, amp=0.0011, size=0.006): puff(o, lambda p, n: noise(np.c_[p[:, 0], p[:, 1] * 0.45, p[:, 2]], size, 11, 4) * amp)
K_ = dict(view=(-55, 14), cage=0.004, ao=0.5, origin=(0, 0, 0), **O)
@thing('xd-cat-body', tex=128, tris=330, **K_)
def cat_body():
    def f(P): q = P.copy(); q[:, 0] = np.abs(q[:, 0]); return S.join(0.030, S.rod(P, (0, 0.118, 0.198), (0, -0.105, 0.198), 0.066, 0.063), S.egg(P, (0, 0.02, 0.180), (0.064, 0.12, 0.058)), S.rod(P, (0, -0.120, 0.212), (0, -0.186, 0.276), 0.050, 0.040), S.egg(q, (0.036, 0.118, 0.182), (0.036, 0.062, 0.066)), S.egg(q, (0.038, -0.112, 0.180), (0.028, 0.045, 0.060)))
    o = sdf('cat', f, (-0.095, -0.24, 0.08), (0.095, 0.20, 0.33), painted('fur', grain=(0.0025, 0.0006)), res=140, tris=330); P = pts(o); x, y, z = P.T; b = ss(np.sin(y * 118 + noise(P, 0.05, 2, 2) * 1.3 + np.abs(x) * 16), 0.35, 0.85) * ss(z, 0.150, 0.175); b = np.maximum(b, ss(np.abs(x), 0.011, 0.006) * ss(z, 0.24, 0.25) * ss(y, -0.14, -0.10)); coat(o, ginger(P, b, np.maximum(ss(z + noise(P, 0.02, 4, 2) * 0.006, 0.148, 0.136), ss(-y - (z - 0.20) * 0.35, 0.158, 0.172) * ss(z, 0.268, 0.250))), 0.08); pelt(o)
@thing('xd-cat-head', tex=128, tris=380, view=(-24, 6), cage=0.003, ao=0.45, origin=(0, 0, 0), **O)
def cat_head():
    ear = lambda q: S.rod(np.c_[q[:, 0], q[:, 1] * 1.9, q[:, 2]], (0.033, -0.004, 0.036), (0.043, -0.006, 0.081), 0.0225, 0.0030); cup = lambda q: S.rod(np.c_[q[:, 0], q[:, 1] * 1.5, q[:, 2]], (0.034, -0.030, 0.040), (0.042, -0.024, 0.074), 0.0150, 0.0030)
    def f(P): q = P.copy(); q[:, 0] = np.abs(q[:, 0]); return S.join(0.010, S.join(0.016, S.egg(P, (0, 0.002, 0.002), (0.060, 0.056, 0.052)), S.egg(q, (0.031, -0.016, -0.014), (0.026, 0.030, 0.024)), S.egg(P, (0, -0.043, -0.016), (0.023, 0.022, 0.018)), S.egg(P, (0, -0.040, -0.030), (0.014, 0.014, 0.011))), S.cut(0.003, ear(q), cup(q)))
    o = sdf('head', f, (-0.075, -0.075, -0.060), (0.075, 0.066, 0.092), painted('fur', grain=(0.002, 0.0005)), res=140, tris=330); P = pts(o); x, y, z = P.T; q = P.copy(); q[:, 0] = np.abs(q[:, 0]); a = np.abs(x)
    b = ss(np.sin(a * 330 + 0.4), 0.3, 0.8) * ss(z, 0.026, 0.036) * ss(a, 0.026, 0.018) * ss(y, 0.03, 0.0); b = np.maximum(b, ss(np.sin((z + a * 0.35) * 300), 0.3, 0.8) * ss(a, 0.040, 0.048) * ss(z, 0.02, 0.0)); c = ginger(P, b, ss(np.hypot(x * 0.85, z + 0.026) - 0.004 * noise(P, 0.012, 2, 2), 0.030, 0.024) * ss(-y, 0.02, 0.03)); c = mx(c, '#d99a86', ss(cup(q), 0.0032, 0.0008) * ss(z, 0.040, 0.048) * 0.85); c = mx(c, '#fbf0dc', ss(np.abs(np.hypot(a - 0.0235, z - 0.0085) - 0.0125), 0.0032, 0.001) * ss(-y, 0.03, 0.04) * 0.6); coat(o, c, 0.08); pelt(o, 0.0008, 0.005)
    def iris(n): X, Y, Z = n.xyz(); d = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('ABSOLUTE', X), 0.0238)); e = n.math('ABSOLUTE', n.math('SUBTRACT', Z, 0.0085)); return dict(col=n.mix(n.ramp(n.mul(e, 90), [(0.1, '#9fc04a'), (0.8, '#5c8a30')]), '#0a0c08', n.map(n.add(n.mul(d, 1.0), n.mul(e, 0.12)), 0.0022, 0.0030, 1, 0)), gloss=0.95)
    I = mat('iris', make=iris, texel=2)
    for s in (-1, 1): ball(f'e{s}', 0.0112, I, (s * 0.0232, -0.0445, 0.0085), (1, 0.75, 0.88), sub=4, lo=1)
    onto(ball('nose', 0.0046, mat('nose', '#d9837a', 0.5, texel=2), (0, -0.0645, -0.0085), (1.3, 0.7, 0.85), sub=3)); ln = mat('mouth', '#6a3a2a', 0.2, texel=2); [onto(tube(f'm{s}', [(0, -0.0650, -0.0125), (0, -0.0645, -0.0185), (s * 0.0065, -0.0615, -0.0232), (s * 0.0125, -0.0570, -0.0215)], 0.0009, ln, 6)) for s in (-1, 1)]
    V, F, U = [], [], []
    for s in (-1, 1):
        for j in range(4): k = len(V); z = -0.012 - j * 0.0035; V += [(s * 0.016, -0.056, z), (s * 0.016, -0.056, z + 0.0012), (s * (0.075 - j * 0.004), -0.050 + j * 0.004, z + 0.010 - j * 0.008)]; F.append((k, k + 1, k + 2)); U += [(0, 0), (1, 0), (0.5, 1)]
    same(mesh('whisk', V, F, mat('whisk', '#f6f1e6', 0.3, texel=0.4), 40, U))
@thing('xd-cat-leg', tex=64, tris=110, **K_)
def cat_leg():
    f = lambda P: S.join(0.008, S.path(P, [(0, 0, 0.012), (0, 0.006, -0.075), (0, 0.002, -0.150)], [0.027, 0.0165, 0.0135]), S.egg(P, (0, -0.007, -0.1600), (0.0170, 0.0235, 0.0115))); o = sdf('leg', f, (-0.036, -0.040, -0.176), (0.036, 0.040, 0.046), painted('fur'), res=90, tris=110); P = pts(o); z = P[:, 2]; coat(o, ginger(P, ss(np.sin(z * 210 + 1), 0.4, 0.85) * ss(z, -0.13, -0.11), ss(z + noise(P, 0.01, 2, 2) * 0.004, -0.118, -0.128)), 0.08); pelt(o)
@thing('xd-cat-tail', tex=64, tris=60, **K_)
def cat_tail():
    o = sdf('tail', lambda P: S.rod(P, (0, 0, 0.002), (0, 0, 0.056), 0.0155, 0.0148), (-0.022, -0.022, -0.018), (0.022, 0.022, 0.076), painted('fur'), res=70, tris=60); P = pts(o); coat(o, ginger(P, ss(np.abs(P[:, 2] - 0.036), 0.013, 0.008), 0 * P[:, 0]), 0.08); pelt(o)
def greyfur(P, white, red): c = tint(furry(P, 0.007, 1), [(0.15, '#6c655c'), (0.5, '#8f877c'), (0.9, '#b3aa9c')]); c = mx(c, '#a77a4c', red * 0.6); return mx(c, '#f0ece2', white)
@thing('xd-squirrel', tex=128, tris=380, view=(-60, 12), cage=0.002, ao=0.5, origin=(0, 0, 0), **O)
def squirrel():
    def f(P): q = P.copy(); q[:, 0] = np.abs(q[:, 0]); return S.join(0.004, S.join(0.014, S.egg(P, (0, 0.030, 0.050), (0.036, 0.050, 0.040), (-8, 0, 0)), S.egg(P, (0, -0.022, 0.056), (0.028, 0.040, 0.030)), S.egg(P, (0, -0.074, 0.083), (0.0215, 0.029, 0.0215), (18, 0, 0)), S.rod(P, (0, -0.040, 0.064), (0, -0.068, 0.080), 0.024, 0.018), S.egg(q, (0.026, 0.034, 0.030), (0.017, 0.032, 0.027))), S.path(q, [(0.018, -0.032, 0.040), (0.019, -0.038, 0.018), (0.019, -0.052, 0.0055)], [0.010, 0.0065, 0.0055]), S.rod(q, (0.029, 0.045, 0.0065), (0.029, 0.000, 0.0055), 0.0080, 0.0058), S.egg(q, (0.0135, -0.064, 0.107), (0.0062, 0.0038, 0.0125)))
    o = sdf('sq', f, (-0.05, -0.112, 0.0), (0.05, 0.088, 0.126), painted('fur', grain=(0.0016, 0.0004)), res=150, tris=360); P = pts(o); x, y, z = P.T; coat(o, greyfur(P, np.maximum(ss(z + noise(P, 0.01, 2, 2) * 0.003, 0.040, 0.030) * ss(np.abs(x), 0.026, 0.016), ss(np.hypot(y + 0.085, (z - 0.068) * 1.3), 0.018, 0.010)), ss(z, 0.018, 0.010) + ss(np.hypot(y + 0.092, z - 0.086), 0.017, 0.010)), 0.1); pelt(o, 0.0008, 0.004)
    for s in (-1, 1): ball(f'e{s}', 0.0052, mat('eye', '#120e0b', 0.95), (s * 0.0165, -0.0835, 0.0895), sub=4, lo=1); onto(ball(f'g{s}', 0.0068, mat('ring', '#efe6d4', 0.1), (s * 0.0150, -0.0825, 0.0892), (0.8, 1, 1), sub=3))
    onto(ball('n', 0.0030, mat('nose', '#2b201b', 0.5), (0, -0.1025, 0.0800), sub=3))
@thing('xd-squirrel-tail', tex=96, tris=190, view=(-60, 12), cage=0.004, ao=0.45, origin=(0, 0, 0), **O)
def squirrel_tail():
    C_t = [(0, -0.012, -0.075), (0, 0.018, -0.068), (0, 0.036, -0.038), (0, 0.030, 0.012), (0, 0.022, 0.050), (0, 0.034, 0.083), (0, 0.060, 0.092), (0, 0.078, 0.078)]; R = [0.010, 0.016, 0.023, 0.030, 0.030, 0.024, 0.014, 0.005]
    o = sdf('t', lambda P: S.path(np.c_[P[:, 0] * 1.22, P[:, 1:]], C_t, R) + noise(P, 0.010, 3, 3) * 0.0016, (-0.046, -0.045, -0.102), (0.046, 0.100, 0.125), painted('fur'), res=130, tris=190); P = pts(o); d = S.path(P, C_t, 0.0); r_ = np.interp(P[:, 2], [c[2] for c in C_t[:7]], R[:7]); c = greyfur(P, ss(d / r_, 0.90, 1.02) * 0.45, ss(d / r_, 0.9, 0.5)); coat(o, mx(c, '#3f3a34', ss(np.sin(d / r_ * 9 + noise(P, 0.02, 5, 2)), 0.3, 0.9) * 0.25), 0.05); pelt(o, 0.0028, 0.008)


# ------------------------------------------------------------------ M82: next door's inflatable snowman; M87: the spider in the shed
@thing('xd-snowman-air', tex=256, tris=1150, view=(-22, 8), cage=0.012, ao=0.55, origin=(0, 0, 0), **O)
def snowman_air():
    """1.65 m of nylon with a fan in it: gores and seams, a printed face, a scarf and a top hat"""
    def ny(a, b, nm, k=1.0): return mat(nm, make=lambda n: dict(col=n.ramp(n.noise(0.12, 4), [(0.3, a), (0.7, b)]), gloss=0.45, bump=n.bump(n.noise(0.035, 4, 0.6), 0.004)), texel=k)
    white = ny('#e3e8ee', '#ffffff', 'nylon'); blk = ny('#15161a', '#2a2c31', 'black'); red = ny('#a80f1c', '#cf2130', 'red'); seam = mat('seam', '#b9c2cc', 0.2, texel=0.6)
    def puffed(nm, prof, m, G=10, lo=(20, 8), ph=0.0):
        Z = [p[1] for p in prof]; R = [p[0] for p in prof]; L = np.linspace(0, 1, len(prof)); C = np.array(curve([(r, z, 0, 0) for r, z in prof], 10)); LL = np.linspace(0, 1, len(C))
        def f(U, V): a = U * TAU; r = np.interp(V, LL, C[:, 0]); r = np.maximum(r, 0) * (1 - 0.030 * (1 - np.abs(np.sin((a + ph) * G / 2)) ** 0.55)); return np.sin(a) * r, -np.cos(a) * r, np.interp(V, LL, C[:, 1])
        o = grid(nm, f, 200, 90, m, lo=lo, smooth=180, wrap=True)
        for i in range(G): a = (i * TAU / G) - ph; onto(tube(f'{nm}s{i}', [(sin(a) * max(0.004, r) * 0.985, -cos(a) * max(0.004, r) * 0.985, z) for r, z in prof], 0.0035, seam if m is white else m, 6))
        return o
    puffed('body', [(0.0, 0.000), (0.27, 0.004), (0.385, 0.12), (0.425, 0.36), (0.385, 0.62), (0.265, 0.80), (0.205, 0.855)], white, ph=0.31); puffed('head', [(0.205, 0.820), (0.265, 0.880), (0.302, 1.040), (0.265, 1.220), (0.150, 1.325), (0.0, 1.345)], white, 8, (18, 7), 0.39)
    lathe('brim', [(0, 1.300), (0.300, 1.306), (0.318, 1.322), (0.300, 1.340), (0.19, 1.348), (0, 1.348)], blk, 96, 18); puffed('hat', [(0.205, 1.335), (0.212, 1.38), (0.206, 1.50), (0.212, 1.61), (0.17, 1.650), (0, 1.656)], blk, 8, (14, 5), 0.2); torus('band', 0.212, 0.016, red, (0, 0, 1.385), seg=96, side=14, lo=(14, 3))
    t = torus('scarf', 0.232, 0.058, red, (0, 0, 0.845), seg=140, side=24, lo=(18, 6)); puff(t, lambda p, n: np.abs(np.sin(np.arctan2(p[:, 1], p[:, 0]) * 9)) ** 0.5 * 0.006); gold = ny('#d9a92e', '#f2cf5c', 'gold')
    slab('tail', [(-0.075, 0), (0.075, 0), (0.090, -0.29), (-0.060, -0.29)], 0.045, red, (0.13, -0.395, 0.80), (-14, 0, -12), bevel=0.018, seg=4, lo=1)
    for j, z in enumerate((0.60, 0.655)): b = box(f'st{j}', (0.158, 0.052, 0.020), gold, (0.141 + j * -0.004, -0.4385 + j * 0.013, z), (-14, 0, -12), r=0.004); onto(b)
    for i, (z, y) in enumerate(((0.66, -0.352), (0.50, -0.409), (0.33, -0.420))): b = ball(f'bt{i}', 0.036, blk, (-0.035, y, z), (1, 0.35, 1), sub=4); onto(b)
    for s in (-1, 1): onto(ball(f'ey{s}', 0.036, blk, (s * 0.098, -0.262, 1.135), (0.8, 0.45, 1.1), (0, 0, s * 20), sub=4)); onto(ball(f'gl{s}', 0.0095, white, (s * 0.098 - 0.010, -0.280, 1.152), sub=3))
    onto(*[ball(f'mo{i}', 0.019, blk, (sin(a) * 0.150, -0.984 * math.sqrt((0.297 - 0.010 * cos(a * 1.6)) ** 2 - (sin(a) * 0.150) ** 2), 0.985 - 0.045 * cos(a * 1.6)), (1, 0.7, 1), sub=3) for i, a in enumerate((-0.95, -0.55, -0.18, 0.18, 0.55, 0.95))]); [onto(ball(f'ck{s}', 0.040, mat('cheek', '#ec8f8f', 0.3), (s * 0.185, -0.234, 1.040), (1, 0.35, 1), (0, 0, s * 38), sub=3)) for s in (-1, 1)]
    tube('nose', [(0, -0.285, 1.070), (0.004, -0.350, 1.068), (0.010, -0.440, 1.058)], [0.046, 0.034, 0.006], ny('#e0600f', '#ff8a2e', 'carrot'), 24, 8, 4, 2)
    for s in (-1, 1): tube(f'arm{s}', [(s * 0.34, -0.03, 0.665), (s * 0.45, -0.08, 0.715), (s * 0.52, -0.12, 0.800)], [0.062, 0.058, 0.050], white, 24, 8, 4, 2); b = ball(f'mit{s}', 0.072, red, (s * 0.545, -0.140, 0.865), (0.85, 0.7, 1.1), (0, s * 16, 0), sub=5, lo=2); ball(f'th{s}', 0.030, red, (s * 0.488, -0.158, 0.868), (0.9, 0.8, 1.3), (0, s * -30, 0), sub=4, lo=1)
    H = leafmat(texel=0.6); leaf('l0', (0.055, -0.222, 1.395), 10, 0.105, H, 0.5, 0.2, 78); leaf('l1', (0.045, -0.222, 1.395), 172, 0.105, H, 0.5, 0.2, -78); [ball(f'by{i}', 0.019, red_berry(0.6), (0.050 + x, -0.232, 1.392 + z), sub=3, lo=1) for i, (x, z) in enumerate(((-0.016, 0), (0.016, 0), (0, 0.024)))]
@thing('xd-spider', tex=64, tris=230, view=(-30, 40), cage=0.0006, ao=0.4, origin=(0, 0, 0), **O)
def spider():
    b = mat('sp', make=lambda n: dict(col=n.ramp(n.noise(0.0022, 4, 0.7), [(0.35, '#2a1d14'), (0.55, '#5a4330'), (0.7, '#8a6e4e')]), gloss=0.25, bump=n.bump(n.noise(0.0008, 3), 0.0002)))
    ball('ab', 0.0078, b, (0, 0.0055, 0.0005), (0.88, 1.15, 0.92), sub=5, lo=2); ball('hd', 0.0046, b, (0, -0.0065, 0), (0.95, 1.1, 0.8), sub=4, lo=1)
    for s in (-1, 1):
        for i, a in enumerate((-62, -24, 18, 58)): q = math.radians(a); d = (cos(q) * s, sin(q)); k = 1.0 - 0.12 * (i in (1, 2)); tube(f'l{s}{i}', [(d[0] * 0.003, -0.005 + d[1] * 0.003, 0), (d[0] * 0.012 * k, -0.005 + d[1] * 0.012 * k, 0.0085), (d[0] * 0.022 * k, -0.005 + d[1] * 0.022 * k, -0.006)], [0.0009, 0.0008, 0.0004], b, 6, 3, 3, 1)


if __name__ == '__main__':
    if '-q' in sys.argv: [T.pop('origin', None) for T in THINGS.values()]      # (a quick look: stood on the floor whole, however it hangs in the game)
    make()
