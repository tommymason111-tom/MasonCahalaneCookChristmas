p='titlepic.py'; t=open(p).read()
def r(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:60]); t=t.replace(a,b)
r("K = [(0.0, (0.34, 0.200, 0.215)), (0.10, (0.255, 0.180, 0.260)), (0.24, (0.135, 0.150, 0.300)), (0.50, (0.050, 0.092, 0.235)), (1.0, (0.0135, 0.034, 0.112))]", "K = [(0.0, (0.290, 0.150, 0.150)), (0.10, (0.205, 0.128, 0.185)), (0.24, (0.088, 0.096, 0.205)), (0.46, (0.030, 0.056, 0.152)), (1.0, (0.0062, 0.0165, 0.060))]")
r("ph = np.clip((lx * 0.93 + ly * 0.25 + 0.42) * 3.0, 0.02, 1)", "ph = np.clip((lx * 0.93 + ly * 0.25 + 0.80 * limb) * 2.2, 0.0, 1)")
r("c = c * (1 - m[..., None]) + (moon[..., None] * np.array([1.0, 0.97, 0.90]) + 0.10) * m[..., None]", "c = c * (1 - (m * ph)[..., None]) + moon[..., None] * np.array([1.0, 0.97, 0.90]) * m[..., None]")
r("g = 0.36 * np.exp(-d / (mr * 1.5)) + 0.085 * np.exp(-d / (mr * 6)) + 0.03 * np.exp(-d / (mr * 16))", "g = 0.30 * np.exp(-d / (mr * 1.4)) + 0.060 * np.exp(-d / (mr * 5)) + 0.018 * np.exp(-d / (mr * 16))")
r("ev=2.35", "ev=2.2"); r("'SKY', '0.62'", "'SKY', '0.8'")
open(p,'w').write(t)
p='title.py'; t=open(p).read()
r("m.energy = 0.50", "m.energy = 0.44"); r(".inputs[1].default_value = 0.50", ".inputs[1].default_value = 0.42")
r("@mat('siding')", "@mat('twig')\ndef _(n): n.bsdf(n.mix('#2b1e15', '#41301f', n.noise(n.co(), 90, 3)), 0.9)\n@mat('siding')")
open(p,'w').write(t)
p='snow.py'; t=open(p).read()
r("n.noise(p, 55, 5, 0.65)", "n.noise(p, 48, 6, 0.72)"); r("0.006, 0.6), sss=0.25)", "0.010, 0.75), sss=0.18)")
t+='''def lip(x0, x1, zt, yb, yf, hi, drop, seed=1, n=420, f=9.0):
    """snow along the top of something thin, seen from in front: lumpy, thicker here and there, hanging over the front a little; yb / yf: its back and front, hi: how deep, drop: how far down the front it comes"""
    x = np.linspace(x0, x1, n); u = (x - x0) / (x1 - x0); e = np.sqrt(np.clip(np.minimum(u, 1 - u) * (x1 - x0) / (hi * 1.6), 0, 1)); a = fbm(x, 0 * x + 1, f, seed, 4); b = fbm(x, 0 * x + 2, f * 1.7, seed + 1, 3); h = hi * e * (0.30 + 1.45 * np.clip(a - 0.12, 0, 1)); d = drop * e * np.clip(b * 2.4 - 0.55, 0.12, 1.4); g = [(0.0, 1.0, 0.0), (0.0, 1.0, 0.45), (0.10, 0.94, 0.80), (0.28, 0.80, 0.97), (0.5, 0.5, 1.0), (0.72, 0.20, 0.93), (0.90, 0.03, 0.72), (1.0, -0.06, 0.42), (1.02, -0.12, 0.10), (0.98, -0.12, -0.30), (0.86, -0.08, -0.72), (0.62, 0.0, -0.98), (0.30, 0.1, -1.0)]
    X = []; Y = []; Z = []
    for k, (q, w_, v) in enumerate(g): y = yb + (yf - yb) * q; z = zt + (h * v if v >= 0 else d * v); w2 = 0.0016 * (fbm(x, 0 * x + k * 0.3, 60, seed + 7, 3) - 0.5); X.append(x); Y.append(y - w2 * 1.5); Z.append(z + w2)
    return grid('snow lip', np.array(X), np.array(Y), np.array(Z), M('snow'))
'''
open(p,'w').write(t)
p='titlebits.py'; t=open(p).read()
r('    r = max(r - d, 0.0008); a, b', '    if r >= w / 2: return [((r - d) * math.cos(i / (4 * n + 4) * TAU), (r - d) * math.sin(i / (4 * n + 4) * TAU)) for i in range(4 * n + 4)]\n    r = max(r - d, 0.0008); a, b')
i=t.index("        for i, (a, b, t) in enumerate(snow_"); j=t.index("@mat('anth2')\ndef _(n): n.bsdf('#1a1206'")
t=t[:i]+"        lip(-w / 2 + 0.012, w / 2 - 0.010, h / 2 - 0.0015, 0.012, -0.0165, 0.030, 0.0125, seed=5)\n"+t[j:]
r("'red': ('#b80f1f', '#7a0712'), 'green': ('#0f6b3c', '#073c20'), 'blue': ('#123468', '#081a3a')", "'red': ('#9c0512', '#5f020a'), 'green': ('#075229', '#033016'), 'blue': ('#0a2450', '#04122e')")
r("setup(w * 4, h * 4, spp or SPP, 1.05,", "setup(w * 4, h * 4, spp or SPP, ev,"); r("lit=1.0, spp=None):", "lit=1.0, spp=None, ev=0.75):")
r(".inputs[1].default_value = 0.9", ".inputs[1].default_value = 0.55")
r("n.bsdf('#b00d20', 0.36", "n.bsdf('#8f0616', 0.36")
r("n.bump(n.math('ADD', a, n.math('MULTIPLY', b, 0.35)), 0.010, 0.75)", "n.bump(n.math('ADD', a, n.math('MULTIPLY', b, 0.12)), 0.010, 0.42)"); r("a = n.noise(p, 22, 6, 0.6)", "a = n.noise(p, 13, 5, 0.5)")
r("r.uniform(0.40, 0.56)", "r.uniform(0.26, 0.37)"); r("range(46): x = (i + 0.5) / 46", "range(58): x = (i + 0.5) / 58")
r("zt = 0.036; Z = lambda x: zt - 0.016", "zt = 0.040; Z = lambda x: zt - 0.018"); r("z = Z(x) - 0.010; lit", "z = Z(x) - 0.013; lit")
r("[(0.0, 0), (0.0045, 0.0022), (0.0084, 0.009), (0.0098, 0.0165), (0.0082, 0.025), (0.0050, 0.031)]", "[(0.0108 * math.sin(math.pi * q ** 0.80) ** 0.75 * (1 - 0.18 * q) + (0.0045 if q == 1 else 0), 0.034 * q) for q in [i / 18 for i in range(19)]]")
r("7.0 if lit else 0.0", "2.6 if lit else 0.0"); r("(x, -0.022, z - 0.036)", "(x, -0.026, z - 0.037)"); r("(x, -0.022, z - 0.006)", "(x, -0.026, z - 0.006)")
open(p,'w').write(t)
