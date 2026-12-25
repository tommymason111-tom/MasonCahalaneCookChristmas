p='title.py'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(t.count(a),a[:60]); t=t.replace(a,b)
r("PATH = [(4.5, -12.8), (3.5, -10.8), (2.0, -8.4), (0.75, -6.0), (0.08, -3.9), (0.0, -2.5)]", "PATH = [(5.0, -12.6), (4.55, -10.9), (3.85, -8.9), (2.45, -6.7), (0.95, -4.7), (0.10, -3.4), (0.0, -2.5)]")
r("Matrix.Translation((1.18, -2.12, 0.02)) @ Matrix.Rotation(0.12, 4, 'Z')", "Matrix.Translation((-1.42, -2.16, 0.03)) @ Matrix.Rotation(-0.10, 4, 'Z')")
r("(-3.9, -3.25, -2.55, -1.95, -1.3, 1.35, 2.0, 2.65, 3.3, 3.95)", "(-3.9, -3.25, -2.6, -2.05, 1.25, 1.85, 2.5, 3.2, 3.95)")
# pads: more of them, smaller and less like pebbles
i=t.index("PADS = []"); j=t.index("def laden(")
t=t[:i]+'''PADS = []
def pads():
    r = np.random.default_rng(8)
    for k in range(7):
        n = 30; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); a = np.arctan2(v, u); R = np.maximum(abs(u), abs(v)); wob = 0.55 + 0.90 * fbm(np.cos(a) * 1.9 + 5 + k * 3, np.sin(a) * 1.9 + 5, 1.6, 20 + k, 4); X = R * np.cos(a) * wob * (0.055 + 0.030 * (k % 3) / 2); Y = R * np.sin(a) * wob * (0.095 + 0.045 * (k % 2)); Z = 0.026 * np.sqrt(np.clip(1 - R ** 2.2, 0, 1)) * (0.25 + 1.5 * fbm(X + k, Y, 34, 30 + k, 4)) - 0.006 - 0.9 * X * X * 2.2; o = grid(f'pad{k}', X, Y, Z, M('snow')); o.location = (0, 0, -50); PADS.append(o)
'''+t[j:]
r("for q in range(2 if n0 > 1 else 1): R = ", "for q in range(3 if n0 > 1 else 1): R = ")
r("RNG.uniform(0.42, 0.62) if q == 0 else RNG.uniform(0.75, 0.9)", "RNG.uniform(0.42, 0.62) if q == 0 else RNG.uniform(0.78, 0.95) if q == 1 else RNG.uniform(0.12, 0.35)")
r("s * RNG.uniform(0.7, 1.15) * (1 if q == 0 else 0.6)", "s * RNG.uniform(0.7, 1.15) * (1 if q == 0 else 0.62)")
# the firs: lower ones behind (a gap for the moon), real-size ones close by for the wide picture
i=t.index("    L = [(-6.6, 10.5, 2.9)"); j=t.index("    for i, (x, y, s) in enumerate(L): e = ")
t=t[:i]+'''    L = [(-6.6, 10.5, 2.3), (-3.4, 13.5, 2.7), (0.6, 12.0, 2.2), (3.6, 14.0, 2.7), (6.4, 11.0, 2.2), (9.8, 13.0, 2.8), (13.0, 10.0, 2.6), (17, 13, 3.0), (-1.6, 10.2, 2.9), (2.2, 9.6, 2.35), (-1.0, 18, 3.9), (5.0, 17.5, 3.5), (8.4, 9.5, 2.9), (12, 18, 3.9), (-5.2, 9.4, 1.9), (-9.5, 11.0, 2.0), (-7.0, 17, 2.9), (-12.6, 14, 2.6)] + ([(-9.6, 17, 2.9), (-4.4, 19, 3.1)] if TALL else [(-20, 17, 3.6), (-27, 14, 3.6), (-24, 9, 3.4), (-16, 8, 2.9), (-0.35, -8.7, 1.42), (-2.1, -6.3, 1.50), (-4.6, -7.4, 2.0), (-4.9, -4.4, 1.9), (-8.2, -4.2, 2.4), (-12.5, -4.6, 3.0), (-2.75, -2.55, 0.90), (-13.0, 1.5, 3.2), (-17, -1, 3.4)])
'''+t[j:]
r("d.shift_y = 0.04 if TALL else 0.06", "d.shift_y = 0.04 if TALL else 0.095")
r("d.lens / 1000 / 0.030", "d.lens / 1000 / (0.045 if TALL else 0.065)")
r("m.energy = 0.62", "m.energy = 0.50")
r("+ (0.010 * (fbm(X, Y, 7, 3, 3) - 0.5) if fine else 0)", "+ (0.016 * (fbm(X, Y, 5, 3, 4) - 0.5) if fine else 0)")
open(p,'w').write(t)
p='titlepic.py'; t=open(p).read()
r("(0.062, 0.262, 0.0150) if sh == 'tall' else (0.905, 0.105, 0.021)", "(0.060, 0.225, 0.0150) if sh == 'tall' else (0.80, 0.115, 0.021)")
r("sky(h, w, sh) * (1 - A) * float(os.environ.get('SKY', '1'))", "sky(h, w, sh) * (1 - A) * float(os.environ.get('SKY', '0.62'))")
open(p,'w').write(t)
