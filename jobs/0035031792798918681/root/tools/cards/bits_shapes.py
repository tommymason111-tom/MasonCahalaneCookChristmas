# holly leaves and berries (bits.py, make.py)
from hall import *
@mat('holly')
def _(n):
    u = n.xyz(n.uv()); m = n.math('ABSOLUTE', n.math('SUBTRACT', u[1], 0.5)); v = n.math('ABSOLUTE', n.math('SINE', n.math('MULTIPLY', n.math('SUBTRACT', u[0], n.math('MULTIPLY', m, 0.5)), 26.0))); vein = n.math('MAXIMUM', n.map(m, 0.0, 0.05, 1, 0), n.math('MULTIPLY', n.map(v, 0.0, 0.16, 1, 0), 0.45)); p = n.co(); c = n.mix('#12401f', '#22602c', n.noise(p, 60, 3)); c = n.mix(c, '#7fa35a', n.math('MULTIPLY', vein, 0.55)); c = n.mix(c, '#c9cf95', n.map(m, 0.455, 0.5, 0, 0.6)); n.bsdf(c, 0.20, normal=n.bump(n.math('SUBTRACT', n.math('MULTIPLY', n.noise(p, 90, 2), 0.35), vein), 0.0012, 0.6), coat=0.7, coatr=0.10, spec=0.6)
@mat('holly berry')
def _(n): p = n.co(); n.bsdf(n.mix('#4d0206', '#74060b', n.noise(p, 30, 2)), 0.16, coat=0.8, coatr=0.05, spec=0.6)
def leaf(L, M_, name='holly leaf', seed=1):
    """along +y from nought, top up; spines each side, the middle lower than the edges, the tip turned down"""
    rng = random.Random(seed); nx, ny = 14, 64; P = []; F = []; U = []; sp = 5
    def half(t):
        b = 0.235 * math.sin(math.pi * min(1, t * 0.93 + 0.05)) ** 0.62; w = abs(((t * sp + 0.18) % 1) - 0.5) * 2; return b * (0.66 + 0.46 * w ** 1.7) * min(1, (1 - t) / 0.10) ** 0.8
    for j in range(ny + 1):
        t = j / ny; h = max(0.0006, half(t)) * L
        for i in range(nx + 1): u = i / nx * 2 - 1; k = abs(((t * sp + 0.18) % 1) - 0.5) * 2; P.append((u * h, t * L + 0.05 * L * abs(u) ** 2 * k, L * (0.055 * abs(u) ** 1.4 * (1 + 1.5 * (k - 0.5)) - 0.16 * t * t + 0.07 * t)))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1)); U += [(j / ny, i / nx), (j / ny, (i + 1) / nx), ((j + 1) / ny, (i + 1) / nx), ((j + 1) / ny, i / nx)]
    o = mesh(name, P, F, M('holly'), uv=U, smooth=True); o.matrix_world = M_; return o
def berry(x, y, z, r, seed=0):
    o = ball('hb', 1.0, M('holly berry'), n=32); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(seed, 4, 'Z') @ Matrix.Rotation(0.5 + seed * 0.3, 4, 'X') @ Matrix.Scale(r, 4); e = ball('eye', 1.0, M('floor gap'), n=10); e.matrix_world = o.matrix_world @ Matrix.Translation((0, 0, 0.97)) @ Matrix.Scale(0.13, 4); return [o, e]
