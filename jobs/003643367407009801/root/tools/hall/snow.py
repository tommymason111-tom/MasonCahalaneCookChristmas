# snow, for anything out of doors: what it's made of, soft lumps, and snow lying on a flat top
from hall import *
def geo(n, k): return n.new('ShaderNodeNewGeometry').outputs[k]
@mat('snow')
def _(n):
    p = geo(n, 'Position'); f = n.noise(p, 48, 6, 0.72); g = n.noise(p, 9, 3); v = n.voro(p, 260, out='Color'); q = n.xyz(v); a = n.new('ShaderNodeVectorMath', operation='SUBTRACT'); n.put(a.inputs[0], v); a.inputs[1].default_value = (0.5, 0.5, 0.5); s = n.new('ShaderNodeVectorMath', operation='SCALE'); n.put(s.inputs[0], a.outputs[0]); s.inputs['Scale'].default_value = 1.5; b = n.new('ShaderNodeVectorMath', operation='ADD'); n.put(b.inputs[0], geo(n, 'Normal')); n.put(b.inputs[1], s.outputs[0]); z = n.new('ShaderNodeVectorMath', operation='NORMALIZE'); n.put(z.inputs[0], b.outputs[0])
    o = n.bsdf(n.mix('#e9eef6', '#f7f9fd', g), 0.75, normal=n.bump(n.math('ADD', n.math('MULTIPLY', g, 0.8), f), 0.010, 0.75), sss=0.18); o.inputs['Subsurface Radius'].default_value = (0.03, 0.035, 0.05); o.inputs['Coat Weight'].default_value = 0; n.put(o.inputs['Coat Weight'], n.map(q[1], 0.955, 0.965)); o.inputs['Coat Roughness'].default_value = 0.12; n.put(o.inputs['Coat Normal'], z.outputs[0])
@mat('ice')
def _(n): n.bsdf('#e6f1ff', 0.05, trans=0.95, ior=1.31)
_n = {}
def fbm(x, y, f=1.0, seed=0, oc=4):
    """soft lumps, the same every time"""
    out = np.zeros(np.broadcast(x, y).shape); a = 1.0; tot = 0
    for o in range(oc):
        k = (seed, o)
        if k not in _n: r = np.random.default_rng(abs(seed * 31 + o) + (9999 if seed < 0 else 0)); _n[k] = r.random((64, 64))
        g = _n[k]; X, Y = np.asarray(x) * f + o * 7.3, np.asarray(y) * f + o * 3.1; i, j = np.floor(X).astype(int), np.floor(Y).astype(int); u, v = X - i, Y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); q = lambda a_, b_: g[a_ % 64, b_ % 64]; out = out + a * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v); tot += a; a *= 0.5; f *= 2.03
    return out / tot
def grid(name, X, Y, Z, m, smooth=True):
    h, w_ = X.shape; i = (np.arange(h - 1)[:, None] * w_ + np.arange(w_ - 1)[None]).ravel(); return mesh(name, np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i, i + 1, i + w_ + 1, i + w_], 1), m, smooth=smooth)
def cap(x0, x1, y0, y1, z, t, M_=None, seed=1, st=0.02, soft=0.05, over=0.0):
    """snow lying on something flat: rounded at its edges, a bit lumpy"""
    x0 -= over; x1 += over; y0 -= over; y1 += over; nx, ny = max(6, int((x1 - x0) / st)), max(6, int((y1 - y0) / st)); e = lambda n: (1 - np.cos(np.linspace(0, math.pi, n))) / 2 if n < 14 else np.linspace(0, 1, n); X, Y = np.meshgrid(x0 + (x1 - x0) * e(nx + 1), y0 + (y1 - y0) * e(ny + 1)); d = np.minimum(np.minimum(X - x0, x1 - X), np.minimum(Y - y0, y1 - Y)); k = np.clip(d / soft, 0, 1); r = np.sqrt(1 - (1 - k) ** 2); Z = z - 0.004 + t * r * (0.70 + 0.6 * fbm(X, Y, 3.5, seed)); wob = (fbm(X, Y, 4, seed + 5) - 0.5) * soft * 0.9 * (1 - k); o = grid('snow cap', X + wob, Y + wob, Z, M('snow')); o.matrix_world = M_ or Matrix(); return o
bx = lambda x0, x1, y0, y1, z0, z1, m, bev=0.004, nm='bit': box(nm, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, z0, m, 0, bev, 2)
def lip(x0, x1, zt, yb, yf, hi, drop, seed=1, n=420, f=9.0):
    """snow along the top of something thin, seen from in front: lumpy, thicker here and there, hanging over the front a little; yb / yf: its back and front, hi: how deep, drop: how far down the front it comes"""
    x = np.linspace(x0, x1, n); u = (x - x0) / (x1 - x0); e = np.sqrt(np.clip(np.minimum(u, 1 - u) * (x1 - x0) / (hi * 1.6), 0, 1)); a = fbm(x, 0 * x + 1, f, seed, 4); b = fbm(x, 0 * x + 2, f * 1.7, seed + 1, 3); h = hi * e * (0.30 + 1.45 * np.clip(a - 0.12, 0, 1)); d = drop * e * np.clip(b * 2.4 - 0.55, 0.12, 1.4); g = [(0.0, 1.0, 0.0), (0.0, 1.0, 0.45), (0.10, 0.94, 0.80), (0.28, 0.80, 0.97), (0.5, 0.5, 1.0), (0.72, 0.20, 0.93), (0.90, 0.03, 0.72), (1.0, -0.06, 0.42), (1.02, -0.12, 0.10), (0.98, -0.12, -0.30), (0.86, -0.08, -0.72), (0.62, 0.0, -0.98), (0.30, 0.1, -1.0)]
    X = []; Y = []; Z = []
    for k, (q, w_, v) in enumerate(g): y = yb + (yf - yb) * q; z = zt + (h * v if v >= 0 else d * v); w2 = 0.0016 * (fbm(x, 0 * x + k * 0.3, 60, seed + 7, 3) - 0.5); X.append(x); Y.append(y - w2 * 1.5); Z.append(z + w2)
    return grid('snow lip', np.array(X), np.array(Y), np.array(Z), M('snow'))
