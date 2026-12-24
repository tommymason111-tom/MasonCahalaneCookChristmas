# THE NEIGHBOURS' PARKED CARS (nobody gets in them): pc-car-1 a small hatchback, pc-car-2 a family saloon, pc-car-3 a boxy SUV, pc-car-4 a little city car, each
# with a lighter one for further off (<id>-far, wearing the same picture), and pc-reindeer: felt antlers and a red nose that go where pc-car-1 stands.
#   run.sh parked.py [id ...]      makes them (out/<id>.npz, <id>_c.png, <id>_n.png)
# How: the same solid as the family's cars (cars.py's Body: curves, with hollows and creases pressed into it), but both sides of a car wear one half of a picture, so a
# small picture goes twice as far. That picture isn't unwrapped by Blender: it's three straight views of the car: the WALL in two rows (all round it, s by z: nose to the
# middle of the front door, then on to the tail) and the TOP (from above), and beside them a wheel, the plates, a mirror and a few plain colours. Every dot of it is looked
# up on the true surface (its slope, how shut-in it is), so a shape with any number of triangles can wear it.
# THE COLOUR: the paint is white and the game tints it. Lamps, plates, chrome and alloys are all 'metal' on the shine picture (its blue over 0.5), so a shader that leaves
# metal alone tints only the bodywork (and what's black already):  diffuseColor.rgb *= mix(vColor, vec3(1.0), step(0.5, texture2D(normalMap, vNormalMapUv).z));
import cars
from base import *
from cars import Body, Draw, crv, step, smax, smin, mask, ridge, rounded, resample, inside, edge_a, pol, arcp, side_glass, YG, ZG, AG
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter
from PIL import Image
U = cars.U; ZT, AT, YT = 1.75, 0.95, 2.35; PX = cars.PX
PAINT, PG = '#ebebea', .93                 # (the paint: 0.92 white; how shiny)
GLASS, GG = '#2b2f31', .86; BLACK = '#17181a'; TRIM = '#0c0d0e'

def fit(sa, sl, sr=.45):
    """cars.py's way round the car, made to this one's size"""
    c = cars; c.SA, c.SL, c.SR = sa, sl, sr; c.S1 = sa - sr; c.S2 = c.S1 + sr * math.pi / 2; c.S3 = c.S2 + 2 * (sl - sr); c.S4 = c.S3 + sr * math.pi / 2; c.SM = c.S4 + c.S1; c.SG = np.arange(0, c.SM + U, U)
def rays(s):
    """out from the middle of the car to s: where from (a, y), and which way"""
    c = cars; yc = c.SL - c.SR; s = np.asarray(s, float); t1 = (s - c.S1) / c.SR; t2 = (s - c.S3) / c.SR; k = [s < c.S1, s < c.S2, s < c.S3, s < c.S4]; o = 0 * s
    return np.select(k, [s, c.S1 + o, c.S1 + o, c.S1 + o], c.SM - s), np.select(k, [-yc + o, -yc + o, s - c.S2 - yc, yc + o], yc + o), np.select(k, [o, np.sin(t1), 1 + o, np.cos(t2)], o), np.select(k, [-1 + o, -np.cos(t1), o, np.sin(t2)], 1 + o)
def trace(B, O, D, t0, t1, n=70, shape=None):
    """from far out (t0) in along each ray to the skin: (points, did it get there). shape: the rays lie side by side like this: a few are looked at first, so the rest start close"""
    t = np.full(len(O), float(t0))
    if shape: H, W = shape; k = 10; g = np.arange(H * W).reshape(H, W)[::k, ::k]; P, _ = trace(B, O[g.ravel()], D[g.ravel()], t0, t1); q = maximum_filter(((P - O[g.ravel()]) * D[g.ravel()]).sum(1).reshape(g.shape), 3); t = np.minimum(np.kron(q, np.ones((k, k)))[:H, :W].ravel() + .035, t0)
    live = np.arange(len(O)); ok = np.zeros(len(O), bool)
    for i in range(n):
        P = O[live] + D[live] * t[live, None]; f = B.f(P[:, 0], P[:, 1], P[:, 2]); t[live] -= np.clip(f * .85, -.02, .09); done = np.abs(f) < 2e-4; ok[live[done]] = True; live = live[~done & (t[live] > t1)]
        if not len(live): break
    P = O + D * t[:, None]; f = np.abs(B.f(P[:, 0], P[:, 1], P[:, 2])); return P, ok | (f < .003)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


# ------------------------------------------------------------------ the picture: where each bit is on it (dots, on a page of 512)
LAY = dict(front=(0, 0, 408, 196), back=(0, 198, 512, 196), top=(0, 396, 470, 116), wheel=(410, 0, 102, 102), brake=(410, 104, 48, 48), tread=(460, 104, 24, 48), plate0=(410, 154, 101, 21), plate1=(410, 176, 101, 21), mirror=(472, 396, 39, 32), mglass=(472, 430, 39, 30))
FLAT = {k: (472 + 13 * (i % 3), 463 + 13 * (i // 3), 12, 12) for i, k in enumerate(('paint', 'black', 'gloss', 'chrome', 'dark', 'rubber', 'spoke', 'barrel', 'steel'))}
FCOL = dict(paint=(PAINT, PG, 0), black=(BLACK, .30, 0), gloss=('#0a0a0b', .84, 0), chrome=('#c9cdd0', .85, 1), dark=('#070708', .05, 0), rubber=('#0c0c0d', .25, 0), spoke=('#74787b', .5, 1), barrel=('#101112', .3, 0), steel=('#7c7f82', .5, 1))

class Car:
    def __init__(s, id, sp, C, tex=int(os.environ.get('PCTEX', 768))):
        s.id, s.sp, s.C, s.tex, s.k, s.o = id, sp, C, tex, tex / 512, None; fit(sp['W'] / 2 - .03, sp['L'] / 2 - .06); C['press'] = lambda B, SS, ZZ: C['dents'](B, s.spots(B), SS, ZZ); C['press_top'] = lambda B, A, Y: C['dents_top'](B, s.spots(B), A, Y); s.B = Body(sp, C); s.SM = cars.SM
        s.sc = s.SM * LAY['front'][2] / (LAY['front'][2] + LAY['back'][2]); s.z0, s.z1 = .13, sp['H'] - .035; s.yf, s.yb = sp['front'] - .02, sp['back'] + .02; s.am = sp['W'] / 2 + .01; s.ov = .05; s.ycut = s.sc - cars.S2 - cars.SL + cars.SR
        s.c = np.zeros((tex, tex, 3), 'f4'); s.g = np.zeros((tex, tex, 2), 'f4'); s.P, s.n, s.Tu, s.Tv, s.Ns = (np.zeros((tex, tex, 3)) for _ in range(5)); s.has = np.zeros((tex, tex), 'u1')      # (has: 1 a view of the car, 2 something flat)
    def spots(s, B):
        if s.o is None: s.o = s.C['spots'](B)
        return s.o
    def rect(s, k): x, y, w, h = LAY.get(k) or FLAT[k]; return x / 512, y / 512, w / 512, h / 512
    def spot(s, k): x, y, w, h = s.rect(k); return np.array([x + w / 2, y + h / 2])
    def on(s, k, u, v): x, y, w, h = s.rect(k); return np.stack([x + w * np.asarray(u, float), y + h * np.asarray(v, float)], -1)      # (0..1 across it and down it)
    def span(s, k): return (-.02, s.sc + s.ov) if k == 'front' else (s.sc - s.ov, s.SM + .02)
    def uv(s, k, P):
        """where a place on the car is on the picture (0..1, v down)"""
        a = np.abs(P[..., 0])
        if k == 'top': return s.on(k, (P[..., 1] - s.yf) / (s.yb - s.yf), 1 - (a + .02) / (s.am + .02))
        s0, s1 = s.span(k); return s.on(k, (cars.s_of(a, P[..., 1]) - s0) / (s1 - s0), 1 - (P[..., 2] - s.z0) / (s.z1 - s.z0))
    def dots(s, k): x, y, w, h = (int(round(q * s.k)) for q in (LAY.get(k) or FLAT[k])); return np.s_[y:y + h, x:x + w], w, h
    @staticmethod
    def shrink(a, u0, u1, v0, v1, w, h):
        """a[down, across] averaged over each of w x h dots between u0..u1 and v0..v1"""
        def one(a, lo, hi, n):
            c = np.concatenate([np.zeros((1,) + a.shape[1:]), np.cumsum(a, 0, dtype='f8')]); e = np.linspace(lo, hi, n + 1); e2 = np.clip(e, 0, len(a) - 1e-6); i = e2.astype(int); f = (e2 - i).reshape((-1,) + (1,) * (a.ndim - 1)); q = c[i] + (c[i + 1] - c[i]) * f; d = (e2[1:] - e2[:-1]).reshape((-1,) + (1,) * (a.ndim - 1)); o = (q[1:] - q[:-1]) / np.maximum(d, 1e-6)
            bad = d.ravel() < .05; o[bad] = a[np.clip(((e[1:] + e[:-1]) / 2)[bad].astype(int), 0, len(a) - 1)]; return o
        return one(one(a.transpose(1, 0, 2), u0, u1, w).transpose(1, 0, 2), v0, v1, h)
    @staticmethod
    def read(D, depth=.007):
        """a Draw -> (colours, linear; how high, in metres; shine; metal)"""
        c, x = D.done(); c = np.asarray(Image.open(c).convert('RGB'), 'f4') / 255; x = np.asarray(Image.open(x).convert('RGB'), 'f4') / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4), (x[..., 0] - .5) * depth, x[..., 1], (x[..., 2] > .5) * 1.0
    def put(s, k, A, u, v, px):
        """a drawing's part (u, v: from, to, in metres, v up from its bottom) on to the picture; gives the slopes of what's raised on it"""
        S_, w, h = s.dots(k); c, z, g, m = A; H, W = z.shape; a = np.dstack([c, g, m, np.gradient(z, axis=1) * px, -np.gradient(z, axis=0) * px]); q = s.shrink(a, u[0] * px, u[1] * px, H - v[1] * px, H - v[0] * px, w, h); s.c[S_] = q[..., :3]; s.g[S_] = q[..., 3:5]; return q[..., 5], q[..., 6]
    def view(s, k, slope):
        """the true surface under one view of the car: places and slopes, for every dot"""
        S_, w, h = s.dots(k); ss = int(os.environ.get('PCSS', 2)); W, H = w * ss, h * ss; i, j = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H)
        if k == 'top': y = s.yf + (s.yb - s.yf) * i; a = (1 - j) * (s.am + .02) - .02; O = np.stack([np.abs(a), y, 0 * y], -1).reshape(-1, 3); D = np.tile([0, 0, 1.], (len(O), 1)); P, ok = trace(s.B, O, D, 1.75, .2, shape=(H, W)); sg = np.where(a < 0, -1.0, 1.0).ravel(); mu, mv = (s.yb - s.yf) / w, -(s.am + .02) / h
        else:
            s0, s1 = s.span(k); q = s0 + (s1 - s0) * i; z = s.z0 + (s.z1 - s.z0) * (1 - j); sg = np.where((q < 0) | (q > s.SM), -1.0, 1.0).ravel(); q = np.where(q < 0, -q, np.where(q > s.SM, 2 * s.SM - q, q)); a, y, da, dy = rays(q.ravel()); P, ok = trace(s.B, np.stack([a, y, z.ravel()], 1), np.stack([da, dy, 0 * da], 1), 1.0, -1.2, shape=(H, W)); mu, mv = (s1 - s0) / w, -(s.z1 - s.z0) / h
        N = s.B.normal(P); P[:, 0] *= sg; N[:, 0] *= sg; m = lambda a: a.reshape(h, ss, w, ss, -1).mean((1, 3)); N = unit(m(N)); P = m(P); ok = m(ok * 1.0)[..., 0] > .9
        Pu, Pv = np.gradient(P, axis=1), np.gradient(P, axis=0); E, F, G = ((a * b).sum(-1)[..., None] for a, b in ((Pu, Pu), (Pu, Pv), (Pv, Pv))); d = np.maximum(E * G - F * F, 1e-14); gu, gv = (Pu * G - Pv * F) / d, (Pv * E - Pu * F) / d      # (which way, and how fast, u and v grow across it: in dots a metre)
        s.n[S_] = unit(N - gu * (slope[0] * mu)[..., None] - gv * (slope[1] * mv)[..., None]); s.Ns[S_] = N; s.P[S_] = P; s.has[S_] = ok; s.Tu[S_], s.Tv[S_] = gu, gv
    def cross(s):
        """where the two views meet (a lamp that runs up on to the bonnet, a shut line over the edge): what's drawn on one goes on the other too"""
        lin = lambda c: np.array(rgb(c)[:3]); w0 = lin(PAINT); A = np.dstack([s.c, s.g, s.n, s.P, s.Ns, (s.has == 1) * 1.0]); new = A.copy(); diff = lambda c: np.clip(np.abs(c - w0).max(-1) / .10, 0, 1)
        for k in ('front', 'back', 'top'):
            S_, w, h = s.dots(k); a = A[S_]; p = a[..., 8:11]; own = maximum_filter(diff(a[..., :3]), 9)      # (nothing's copied close beside what's drawn there already: it'd have two edges)
            for o in (('front', 'back') if k == 'top' else ('top',)):
                m = np.abs(p[..., 1] - s.ycut) > -1 if k != 'top' else (p[..., 1] < s.ycut) == (o == 'front'); q = s.uv(o, p) * s.tex - .5; x, y, W, H = s.rect(o); m &= (q[..., 0] > x * s.tex) & (q[..., 0] < (x + W) * s.tex - 1) & (q[..., 1] > y * s.tex) & (q[..., 1] < (y + H) * s.tex - 1); b = np.stack([map_coordinates(A[..., i], [q[..., 1], q[..., 0]], order=1, mode='nearest') for i in range(A.shape[2])], -1)
                up = b[..., 13]; look_ = step(up, .40, .60) if o == 'top' else step(np.hypot(b[..., 11], b[..., 12]), .34, .50); f = m * (b[..., 14] > .95) * (np.linalg.norm(b[..., 8:11] - p, axis=-1) < .02) * look_ * diff(b[..., :3]) * (1 - own); f = f[..., None]; new[S_][..., :8] = new[S_][..., :8] * (1 - f) + b[..., :8] * f
        s.c, s.g, s.n = new[..., :3].astype('f4'), new[..., 3:5].astype('f4'), unit(new[..., 5:8])
    def flat(s, k, slope=None):
        """a flat bit of the picture (a plate, a wheel's face), with what's raised on it"""
        S_, w, h = s.dots(k); n = np.zeros((h, w, 3)); n[..., 2] = 1
        if slope is not None: n[..., 0] = -slope[0]; n[..., 1] = slope[1]      # (u across, v DOWN)
        s.n[S_] = unit(n); s.has[S_] = 2


# ------------------------------------------------------------------ its shapes: lists of corners (place, slope, where on the picture), three to a triangle
class Tris:
    def __init__(s): s.P, s.N, s.U = [], [], []
    def add(s, P, N, U): s.P.append(np.asarray(P, float).reshape(-1, 3)); s.N.append(np.asarray(N, float).reshape(-1, 3)); s.U.append(np.asarray(U, float).reshape(-1, 2)); return s
    def mesh(s, V, F, uv, N=None, flat=False):
        """points and faces; uv: one for each point, or one place for all; N: one for each point, or worked out (flat: each face its own)"""
        V = np.asarray(V, float); T = np.array([t for f in F for t in [[f[0], f[i], f[i + 1]] for i in range(1, len(f) - 1)]]); fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ok = np.linalg.norm(fn, axis=1) > 1e-10; T, fn = T[ok], fn[ok]; uv = np.asarray(uv, float); uv = np.tile(uv, (len(V), 1)) if uv.ndim == 1 else uv
        if flat: n = np.repeat(unit(fn), 3, 0)
        else:
            if N is None:
                N = np.zeros(V.shape)
                for i in range(3): np.add.at(N, T[:, i], fn)
            n = unit(np.asarray(N, float)[T.ravel()])
        return s.add(V[T.ravel()], n, uv[T.ravel()])
    def all(s): return np.concatenate(s.P), np.concatenate(s.N), np.concatenate(s.U)
    def moved(s, M, t=(0, 0, 0)):
        """turned (or mirrored: then the triangles are wound the other way) and moved"""
        P, N, V = s.all(); M = np.array(M, float); P, N = P @ M.T + np.array(t), N @ M.T; o = Tris(); r = (lambda a: a.reshape(-1, 3, a.shape[1])[:, ::-1].reshape(-1, a.shape[1])) if np.linalg.det(M) < 0 else (lambda a: a); return o.add(r(P), r(N), r(V))
    def join(s, *L):
        for o in L: s.P += o.P; s.N += o.N; s.U += o.U
        return s
    def both(s): return Tris().join(s, s.moved(np.diag([-1, 1, 1])))
    @property
    def n(s): return sum(len(p) for p in s.P) // 3
def tube_(T, P, r, side, uv, flat=1.0, caps=False):
    """a bar through P (r: one, or one each)"""
    P = [np.asarray(p, float) for p in P]; r = [r] * len(P) if np.isscalar(r) else r; V, N = [], []; up = np.array([0, 0, 1.])
    for i, p in enumerate(P):
        d = unit(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]); up = up - d * (up @ d); up = unit(up) if np.linalg.norm(up) > .05 else unit(np.cross(d, [1., .1, 0])); q = np.cross(d, up)
        for k in range(side): a = (k + .5) / side * TAU; V.append(p + (q * math.cos(a) + up * math.sin(a) * flat) * r[i]); N.append(q * math.cos(a) + up * math.sin(a))
    F = [[i * side + k, (i + 1) * side + k, (i + 1) * side + (k + 1) % side, i * side + (k + 1) % side] for i in range(len(P) - 1) for k in range(side)]; V = np.array(V); f = F[0]
    if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]) @ N[0] < 0: F = [q[::-1] for q in F]
    if caps: a, b = [list(range(k * side, k * side + side)) for k in (0, len(P) - 1)]; c = lambda q, o: q if np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]]) @ o > 0 else q[::-1]; F += [c(a, P[0] - P[1]), c(b, P[-1] - P[-2])]
    return T.mesh(V, F, uv, N)

def tobl(V, F, name='m'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def fine(B, h=.010):
    """the fine skin over the x >= 0 half"""
    from skimage.measure import marching_cubes
    k = round(h / U); ix = np.arange(0, int(0.99 / U), k); iy = np.arange(int(.02 / U), len(YG) - int(.02 / U), k); iz = np.arange(int(0.06 / U), int(1.75 / U), k); D = np.stack([B.slab(i, iy, iz) for i in ix]).astype('f4'); h = k * U; V, F, _, _ = marching_cubes(D, 0.0, spacing=(h, h, h)); V = V + (0, YG[iy[0]], ZG[iz[0]]); m = V[:, 0] < 1e-6; V = B.snap(V.astype('f8'), 2); V[m, 0] = 0; V[:, 0] = np.maximum(V[:, 0], 0)
    e = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); return V, (F if (e * B.normal(V[F].mean(1))).sum() > 0 else F[:, ::-1])
def soft_normal(B, P, e=.014): G = B.grad(P, e); G[np.abs(P[:, 0]) < 1e-5, 0] = 0; return unit(G)
def arch(sp, i, n): y, c, r = sp['axle'][i], sp['wheel_r'] + .01, sp['well']; a = np.linspace(math.pi, 0, n); return [(y - r, .04)] + [(y + math.cos(q) * r, c + math.sin(q) * r) for q in a] + [(y + r, .04)]
def light(car, V, F, tris, arcn):
    """the half shell thinned out to about `tris`, its wheel wells cut (arcn: corners round each; 0: not cut, the picture's black there): points, faces, which faces are inside a well, which way each looks"""
    B, sp = car.B, car.sp; fl = crv(car.C['floor']); o = tobl(V - np.c_[0 * V[:, :2], fl(V[:, 1])], F); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=1e-5, plane_co=(0, 0, .016), plane_no=(0, 0, 1), clear_inner=True); b.to_mesh(o.data); b.free(); V = pts(o); V[:, 2] += fl(V[:, 1]); F = o.data.polygons; setpts(o, V); g = o.vertex_groups.new(name='w'); q = np.round(np.clip(car.C['weight'](V), 0, 1) * 20).astype(int); [g.add(np.where(q == k)[0].tolist(), float(k / 20), 'REPLACE') for k in np.unique(q)]
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(F); d.use_collapse_triangulate = True; d.vertex_group = 'w'; d.vertex_group_factor = 1.0; bpy.context.view_layer.update(); cars.swap(o)
    P = pts(o); b = bmesh.new(); b.from_mesh(o.data); rim = [v.index for v in b.verts if v.is_boundary and v.co.x < .004]; b.free(); P[rim, 0] = 0; m = P[:, 0] < 1e-6; P = B.snap(P, 3, .01); P[m, 0] = 0; setpts(o, P)
    # .. closed down the middle (so there's an inside to cut), the wells cut, and opened again
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=1e-4, plane_co=(0, car.ycut, 0), plane_no=(0, 1, 0))
    E = [e for e in b.edges if e.is_boundary and max(v.co.x for v in e.verts) > 1e-5]; mid = {}
    for e in E if arcn else ():
        q = []
        for v in e.verts:
            if v.co.x < 1e-5: mid[v] = v
            if v not in mid: mid[v] = b.verts.new((0, v.co.y, v.co.z))
            q.append(mid[v])
        u, v = e.verts; f = [u, v] + [x for x in (q[1], q[0]) if x not in (u, v)]; b.faces.new(f)
    if arcn: bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=0); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(o.data); b.free()
    for i in (0, 1) if arcn else ():
        A = arch(sp, i, arcn); n = len(A); W = [(sp['inner'], *p) for p in A] + [(1.3, *p) for p in A]; c = tobl(W, [[k, (k + 1) % n, (k + 1) % n + n, k + n] for k in range(n)] + [list(range(n))[::-1], list(range(n, 2 * n))], 'cut'); b = bmesh.new(); b.from_mesh(c.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(c.data); b.free()
        d = o.modifiers.new('b', 'BOOLEAN'); d.operation = 'DIFFERENCE'; d.object = c; d.solver = 'EXACT'; bpy.context.view_layer.update(); cars.swap(o); bpy.data.objects.remove(c)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[f for f in b.faces if max(abs(v.co.x) for v in f.verts) < 1e-4], context='FACES'); bmesh.ops.triangulate(b, faces=b.faces); bmesh.ops.dissolve_degenerate(b, dist=.004, edges=b.edges); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(o.data); b.free(); P = pts(o); T = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o)
    inw = np.zeros(len(T), bool)
    for i in (0, 1) if arcn else (): y, z, r = sp['axle'][i], sp['wheel_r'] + .01, sp['well'] + .003; q = (np.abs(P[:, 1] - y) < r) & np.where(P[:, 2] > z, np.hypot(P[:, 1] - y, P[:, 2] - z) < r, True) & (P[:, 0] > sp['inner'] - .003); inw |= q[T].all(1)
    # .. (what the cuts left hanging in between is put back on the skin)
    f = B.f(P[:, 0], P[:, 1], P[:, 2]); k = (np.abs(f) < .03) & ~np.isin(np.arange(len(P)), T[inw]); m = P[:, 0] < 1e-5; Q = B.snap(P[k], 3, .012); y = np.abs(P[k][:, 1] - car.ycut) < 2e-4; Q[y, 1] = car.ycut; P[k] = Q; P[m, 0] = 0
    e = np.zeros(len(P), bool); e[T[~inw].ravel()] = True; e &= np.isin(np.arange(len(P)), T[inw]) & (np.abs(f) < .03); x = B.snap(P[e], 3, .012); P[e, 0] = x[:, 0]      # (round a well's edge: only in and out)
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ok = np.linalg.norm(fn, axis=1) > 1e-9; return P, T[ok], inw[ok], unit(fn[ok])
def dress(car, P, T, inw, fn):
    """each face of a half shell given its view of the picture"""
    N = soft_normal(car.B, P); C = P[T].mean(1); out = Tris(); in_ = inw | ((fn[:, 2] < -.72) & (C[:, 2] < .34)); top = ~in_ & car.C['istop'](C, fn); sill = (np.abs(C[:, 2] - car.B.belt(C[:, 1])) < .05) & (C[:, 0] > car.B.belt_w(C[:, 1]) - .06) & (C[:, 1] > car.sp['screen'][0][0] + .35) & (C[:, 1] < car.C['rear'][0]) if car.C['rear'][0] < 2.5 else (np.abs(C[:, 2] - car.B.belt(C[:, 1])) < .04) & (C[:, 0] > car.B.belt_w(C[:, 1]) - .05) & (np.abs(C[:, 1]) < .95); top &= ~sill
    for K in [C] + [P[T[:, i]] * .8 + C * .2 for i in range(3)]: q = np.clip((car.uv('top', K) * car.tex).astype(int), 0, car.tex - 1); top &= np.abs(car.P[q[:, 1], q[:, 0], 2] - K[:, 2]) < .035
    fr = ~in_ & ~top & (C[:, 1] < car.ycut); bk = ~in_ & ~top & ~fr; car.last = dict(top=int(top.sum()), front=int(fr.sum()), back=int(bk.sum()), well=int(inw.sum()), under=int((in_ & ~inw).sum()))
    for k, m in (('top', top), ('front', fr), ('back', bk)): t = T[m].ravel(); out.add(P[t], N[t], car.uv(k, P[t]))
    if in_.any(): out.add(P[T[in_].ravel()], np.repeat(fn[in_], 3, 0), np.tile(car.spot('dark'), (in_.sum() * 3, 1)))
    return out


# ------------------------------------------------------------------ the bits fixed to it
def wheel(car, near, spokes):
    """a road wheel about its own middle, its face to +x. spokes(near): [(outline (u, v), ..)] of the face's own shape, or None for a plain disc"""
    sp = car.sp; r, w, R = sp['wheel_r'], sp['wheel_w'] / 2, sp['rim']; n = 20 if near else 11; T = Tris(); A = np.arange(n) / n * TAU; cs = np.stack([np.cos(A), np.sin(A)], 1); fuv = lambda q: car.on('wheel', q[..., 0] / (2 * r) + .5, .5 - q[..., 1] / (2 * r))
    def ring(P0, P1, uv0, uv1, n0, n1):
        """a band between two rings (x, radius); n0, n1: which way each end looks (x, out)"""
        p = lambda q: np.c_[np.full(n, q[0]), cs * q[1]]; m = lambda q: np.c_[np.full(n, q[0]), cs * q[1]]; a, b = p(P0), p(P1); na, nb = m(n0), m(n1)
        for i in range(n):
            j = (i + 1) % n; k = i % 2; q = lambda e, i_, j_: (e(i_, k), e(j_, 1 - k)) if callable(e) else (e, e); u0, u1 = q(uv0, i, j), q(uv1, i, j); T.add([a[i], a[j], b[j], a[i], b[j], b[i]], [na[i], na[j], nb[j], na[i], nb[j], nb[i]], [u0[0], u0[1], u1[1], u0[0], u1[1], u1[0]])
    face = lambda rad: (lambda i, k: fuv(cs[i] * rad)); tr = lambda v: (lambda i, k: car.on('tread', .04 + .92 * k, v))
    if near: ring((-w * .92, r * .985), (w * .60, r), tr(.96), tr(.04), (0, 1), (.15, 1)); ring((w * .60, r), (w * .97, r * .935), face(r * .995), face(r * .935), (.15, 1), (1, .45)); ring((w * .97, r * .935), (w * .90, R), face(r * .935), face(R), (1, .3), (1, 0))
    else: ring((-w * .9, r * .98), (w * .80, r * .985), car.spot('rubber'), car.spot('rubber'), (0, 1), (.4, 1)); T.mesh([(w * .86, 0, 0)] + [(w * .80, *(c * r * .985)) for c in cs], [[0, i + 1, (i + 1) % n + 1] for i in range(n)], fuv(np.array([(0, 0)] + [tuple(c * r * .985) for c in cs])), [(1, 0, 0)] * (n + 1)); return T
    f = w * .90; ring((f, R), (f - .012, R * .95), face(R), face(R * .95), (1, 0), (.8, -.5)); bar = car.spot('barrel'); ring((f - .012, R * .95), (f - .085, R * .88), bar, bar, (.2, -1), (.2, -1)); b = np.array([(0, 0)] + [tuple(c * R * .88) for c in cs]); T.mesh(np.c_[np.full(n + 1, f - .085), b], [[0, i + 1, (i + 1) % n + 1] for i in range(n)], car.on('brake', b[:, 0] / (2 * R) + .5, .5 - b[:, 1] / (2 * R)), [(1, 0, 0)] * (n + 1))
    L, dish, thick = spokes; side = car.spot('spoke'); a = np.arange(8) / 8 * TAU; q = np.c_[np.cos(a), np.sin(a)] * R * .30; T.mesh(np.c_[np.full(8, f + dish(R * .22) + .002), q], [list(range(8))], fuv(q), [(1, 0, 0)] * 8)
    for P2 in L:      # (each outline: its first two points at the rim, going round; the middle's the last)
        P2 = np.array(P2, float); d = dish(np.hypot(P2[:, 0], P2[:, 1])); V = np.c_[f + d, P2]; m = len(V); e = np.cross(V[1] - V[0], V[2] - V[0])[0]; F = list(range(m)); V = V if e > 0 else V[::-1]; P2 = P2 if e > 0 else P2[::-1]; T.mesh(V, [F], fuv(P2), [(1, 0, 0)] * m); K = V - (thick, 0, 0)
        for i in range(m):
            j = (i + 1) % m
            if min(np.hypot(*P2[i]), np.hypot(*P2[j])) > R * .9 or max(np.hypot(*P2[i]), np.hypot(*P2[j])) < R * .30: continue
            T.mesh([V[i], K[i], K[j], V[j]], [[0, 1, 2, 3]], side, None, True)
    return T
def wheels(car, near, spokes, steer=0, spins=(7, 40)):
    W = wheel(car, near, spokes); o = Tris(); z = car.sp['wheel_r']
    for i, y in enumerate(car.sp['axle']):
        x = car.sp['track'] if near else max(float(car.B.bare.side(y + q, h)[0]) for q in (-.22, 0, .22) for h in (.3, .5)) - car.sp['wheel_w'] / 2 * .8 + .004      # (further off its well isn't cut: it stands just proud of the picture's black arch)
        for sx in (1, -1):
            a = math.radians(spins[i] + (23 if sx < 0 else 0)); t = math.radians(steer) if i == 0 and near else 0; M = np.array(Matrix.Rotation(t, 3, 'Z')) @ np.diag([sx, 1, 1]) @ np.array(Matrix.Rotation(a, 3, 'X')); o.join(W.moved(M, (sx * x, y, z)))
    return o
def plates(car, near):
    T = Tris()
    for k, (y, z, tilt) in enumerate(car.C['plates']):
        d = -1 if k == 0 else 1; t = math.radians(tilt); w, h = .26, .0555; n = np.array([0, d * math.cos(t), math.sin(t)]); up = np.array([0, -d * math.sin(t), math.cos(t)]); rt = np.array([-d, 0, 0.]) * -1 if k == 0 else np.array([-1., 0, 0]); rt = np.array([1., 0, 0]) if k == 0 else rt; c = np.array([0, y, z]) + n * .012; Q = [c - rt * w - up * h, c + rt * w - up * h, c + rt * w + up * h, c - rt * w + up * h]; T.mesh(Q, [[0, 1, 2, 3]], car.on(f'plate{k}', [0, 1, 1, 0], [1, 1, 0, 0]), None, True)
        if near: b = [q - n * .014 for q in Q]; T.mesh(Q + b, [[i, i + 4, (i + 1) % 4 + 4, (i + 1) % 4] for i in range(4)], car.spot('black'), None, True)
    return T
def mirror(car, near):
    """the one at +x: a rounded shell (seen from the front on the picture), its glass in the back, an arm to the door"""
    x, y, z, w, h, d = car.C['mirror']; T = Tris(); P = [(-1, -.55), (-.5, -.92), (.55, -1), (1, -.35), (.93, .55), (.45, 1), (-.72, .92), (-1, .45)] if near else [(-1, -.8), (.7, -1), (1, .3), (.4, 1), (-1, .8)]; P = np.array(P); n = len(P); at = lambda k, yy, dx=0: np.c_[x + dx + P[:, 0] * w * k, np.full(n, y + yy), z + P[:, 1] * h * k]; L = [at(1, 0), at(.92, -d * .55, -.004), at(.55, -d * .97, -.012)] if near else [at(1, 0), at(.6, -d * .9, -.01)]; V = np.concatenate(L); u = car.on('mirror', (V[:, 0] - x) / (2.1 * w) + .5, .5 - (V[:, 2] - z) / (2.1 * h)); m = len(L)
    F = [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(m - 1) for i in range(n)] + [list(range((m - 1) * n, m * n))]; T.mesh(V, F, u); G = at(.94 if near else 1, .003 if near else .001); T.mesh(G, [list(range(n))[::-1]], car.on('mglass', (G[:, 0] - x) / (2 * w) + .5, .5 - (G[:, 2] - z) / (2 * h)), None, True)
    fy, fz = car.C['mirror_foot']; p = car.B.bare.side(fy, fz)
    if near: tube_(T, [(p[0] - .02, fy, fz), (x - w * .55, y - d * .35, z - h * .62)], [.030, .026], 4, car.spot('black'), .7)
    return T
def bits(car, near):
    """handles, wipers, rails, an aerial, the exhaust"""
    B, C = car.B, car.C; T, one = Tris(), Tris()
    if not near:
        for r in C.get('rails', []): r = dict(r, n=3, side=3); T.join(rail(car, **r))
        return T, one
    for y0, y1, z, k in C['handles']:
        L = [np.array([B.bare.side(y, z)[0] + o, y, z]) for y, o in ((y0, -.004), (y0 + .035, .021), (y1 - .035, .021), (y1, -.004))]; tube_(T, L, [.010, .0115, .0115, .010], 4, car.spot(k), 1.25)
    for r in C.get('rails', []): T.join(rail(car, **r))
    for a, b, c in C['wipers']:
        A, Q, R = cars.onscreen(B, *a, .018), cars.onscreen(B, *b, .010), cars.onscreen(B, *c, .010); m = Q * .45 + R * .55 + (0, -.010, .010); tube_(one, [A, m], [.009, .005], 3, car.spot('black')); tube_(one, [Q, (Q + R) / 2 + (0, 0, .003), R], .0065, 3, car.spot('rubber'))
    if 'rear_wiper' in C: L = [B.bare.lift([[x, 1.6, z]], 1, .012)[0] for x, z in C['rear_wiper']]; tube_(one, L, [.013] + [.007] * (len(L) - 1), 3, car.spot('black'))
    if 'aerial' in C: y, h, back = C['aerial']; p = B.top(0, y); tube_(one, [p - (0, 0, .004), p + (0, .012, .022), p + (0, back, h)], [.012, .006, .0028], 3, car.spot('black'))
    if 'fin' in C: y = C['fin']; z = [B.top(0, y + q)[2] for q in (-.07, .05)]; one.mesh([(-.016, y + .045, z[1] - .003), (.016, y + .045, z[1] - .003), (0, y - .075, z[0] - .002), (0, y + .040, z[1] + .040), (-.012, y - .02, z[0] - .003), (.012, y - .02, z[0] - .003)], [[2, 3, 4], [2, 5, 3], [4, 3, 0], [5, 1, 3], [0, 3, 1]], car.spot(C.get('fin_col', 'gloss')))
    if 'exhaust' in C: x, y, z, r = C['exhaust']; tube_(one, [(x, y - .12, z), (x, y, z)], r, 6, car.spot('steel')); tube_(one, [(x, y, z), (x, y - .05, z)], [r * .85, r * .8], 6, car.spot('dark'))
    return T, one
def rail(car, y0, y1, up, inn, r=.012, n=4, side=4, col='black', foot=.14):
    B = car.B; T = Tris(); L = []
    for t in ([0, foot, .5, 1 - foot, 1] if n > 3 else [0, foot, 1 - foot, 1]): y = y0 + (y1 - y0) * t; a = float(B.rail_w(y)) - inn; L.append((a, y, B.top(a, y)[2] + (up if 0 < t < 1 else -.004)))
    return tube_(T, L, r, side, car.spot(col), 1.2)


# ------------------------------------------------------------------ how shut-in each dot is, and what's soft about its shine
def shade_in(car, near):
    """(1: out in the open): looked up for every second dot against the car, its wheels and the ground under it"""
    P, N, _ = near.all(); bv = BVHTree.FromPolygons([tuple(p) for p in P], [(i, i + 1, i + 2) for i in range(0, len(P), 3)]); ao = np.ones(car.has.shape); g = np.random.default_rng(5); D = unit(g.normal(size=(20000, 3))); W = car.sp['W'] / 2; L = car.sp['L'] / 2; h2 = car.tex // 2; I = [(j, i) for j in range(h2) for i in range(h2) if car.has[j * 2, i * 2] == 1]; k = 40; q = np.zeros((h2, h2)); ok = q > 1; r = 0
    for j, i in I:
        p, n = car.P[j * 2, i * 2], car.Ns[j * 2, i * 2]; d = unit(D[r:r + k] + n * 1.02); r = (r + k + 7) % (len(D) - k); o = p + n * .012; s = 0
        for a in d.tolist():
            h = bv.ray_cast(o, a, 1.2)
            if h[0] is not None: s += .12 if h[3] > .02 else .5; continue
            if a[2] < -1e-3: t = -o[2] / a[2]; x, y = o[0] + a[0] * t, o[1] + a[1] * t; e = max(abs(x) - W, abs(y) - L); s += .30 + .62 * min(1, max(0, (e + .15) / .5))
            else: s += 1
        q[j, i] = s / k; ok[j, i] = True
    from scipy.ndimage import distance_transform_edt
    q = gaussian_filter(q[tuple(distance_transform_edt(~ok, return_distances=False, return_indices=True))], .8); return np.where(car.has == 1, np.asarray(Image.fromarray(q.astype('f4')).resize((car.tex, car.tex), Image.BILINEAR)), 1)
def solve(car, near):
    """the bumps picture: how each dot's true slope lies beside the one the light shape has there (its corners' slopes, smoothed between them), in the very axes the game works out"""
    tex = car.tex; P, N, V = near.all(); P, N, V = P.reshape(-1, 3, 3), N.reshape(-1, 3, 3), V.reshape(-1, 3, 2) * tex; Nl, Tu, Tv = car.Ns.copy(), car.Tu.copy(), car.Tv.copy(); w = np.full((tex, tex), -9.0); L = [k for k in ('front', 'back', 'top')]; c = V.mean(1) / tex; keep = np.zeros(len(P), bool)
    for k in L: x, y, a, b = car.rect(k); keep |= (c[:, 0] > x) & (c[:, 0] < x + a) & (c[:, 1] > y) & (c[:, 1] < y + b)
    for p, n, u in zip(P[keep], N[keep], V[keep]):
        e1, e2 = p[1] - p[0], p[2] - p[0]; d1, d2 = u[1] - u[0], u[2] - u[0]; det = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(det) < 1e-6: continue
        fn = np.cross(e1, e2); fn2 = fn @ fn
        if fn2 < 1e-14: continue
        a1, a2 = np.cross(e2, fn) / fn2, np.cross(fn, e1) / fn2; gu, gv = a1 * d1[0] + a2 * d2[0], a1 * d1[1] + a2 * d2[1]; lo, hi = np.floor(u.min(0) - 1.5).astype(int), np.ceil(u.max(0) + 1.5).astype(int); lo = np.maximum(lo, 0); hi = np.minimum(hi, tex); i, j = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5)
        if not i.size: continue
        q1, q2 = i - u[0, 0], j - u[0, 1]; b1 = (q1 * d2[1] - q2 * d2[0]) / det; b2 = (d1[0] * q2 - d1[1] * q1) / det; b0 = 1 - b1 - b2; h = [abs(det) / max(1e-6, np.linalg.norm(u[(m + 2) % 3] - u[(m + 1) % 3])) for m in range(3)]; dist = np.minimum(np.minimum(b0 * h[0], b1 * h[1]), b2 * h[2]); s_ = np.s_[lo[1]:hi[1], lo[0]:hi[0]]; m = (np.minimum(dist, 0) > w[s_]) & (dist > -1.6)      # (how far inside it each dot is; a little way out past its edges too)
        if m.any(): B = np.clip(np.stack([b0, b1, b2], -1)[m], 0, 1); B /= B.sum(-1, keepdims=True); Nl[s_][m] = unit(B @ n); Tu[s_][m] = gu; Tv[s_][m] = gv; w[s_][m] = np.minimum(dist, 0)[m]
    Tu = Tu - Nl * (Tu * Nl).sum(-1, keepdims=True); Tv = Tv - Nl * (Tv * Nl).sum(-1, keepdims=True); k = 1 / np.sqrt(np.maximum(np.maximum((Tu ** 2).sum(-1), (Tv ** 2).sum(-1)), 1e-12))[..., None]; Tu, Tv = Tu * k, Tv * k; a, b, c = (Tu * Tu).sum(-1), (Tu * Tv).sum(-1), (Tv * Tv).sum(-1); m, n, z = (car.n * Tu).sum(-1), (car.n * Tv).sum(-1), (car.n * Nl).sum(-1); d = np.maximum(a * c - b * b, .02); x, y = (m * c - n * b) / d, (n * a - m * b) / d; q = np.stack([x, y, np.maximum(z, .15)], -1); q = unit(q); car.lost = z; out = np.where((car.has == 1)[..., None], q, car.n); out[car.has == 0] = (0, 0, 1); return out


# ------------------------------------------------------------------ putting one together
def finish_car(car, spokes, art, steer=0):
    t0 = time.time(); B, C, sp = car.B, car.C, car.sp; w, t, wh = art(car, B, car.spots(B)); done = lambda *a: print('  ', *a, round(time.time() - t0, 1), 's', flush=True)
    A = car.read(w); m = int(cars.SM * PX) - 3
    for a in A: a[:, :3] = a[:, 3:4]; a[:, m:] = a[:, m - 1:m]      # (down the middle, where one half of the picture meets itself)
    [car.view(k, car.put(k, A, car.span(k), (car.z0, car.z1), PX)) for k in ('front', 'back')]; A = car.read(t)
    for a in A: a[:, :3] = a[:, 3:4]
    car.view('top', top_put(car, A)); car.cross(); done('looked at')
    r = sp['wheel_r']; A = car.read(wh, .024); car.flat('wheel', car.put('wheel', A, (0, 2 * r), (0, 2 * r), wh.px)); small(car); done('drawn')
    V, F = fine(B); sh = {}
    for nm, tr, an in (('near', C['tris'][0], 13), ('far', C['tris'][1], 0)):
        P, T, inw, fn = light(car, V, F, tr, an); half = dress(car, P, T, inw, fn); n = nm == 'near'; side, one = bits(car, n); side.join(mirror(car, n)); W = wheels(car, n, spokes, steer); o = Tris().join(half.both(), side.both(), one, plates(car, n), W); sh[nm] = o; done(nm, 'half shell', half.n, car.last, 'bits', side.n * 2 + one.n, 'wheels', W.n, 'ALL', o.n)
        if n: car.half = half
    ao = shade_in(car, sh['near']); done('shaded')
    # .. the paint: a little darker where it looks down at the road, with the sky's edge just showing in it
    nz = car.n[..., 2]; white = ((car.g[..., 0] > .40 / .45) & (car.g[..., 1] < .5) & (car.has == 1)) * 1.0; soft = .74 + .26 * step(nz, -.42, .30) - .05 * np.exp(-((nz - .03) / .06) ** 2); col = car.c * (1 - (1 - ao[..., None]) * .85) * (1 + (soft[..., None] - 1) * white[..., None]); car.ao = ao
    n = solve(car, car.half); done('slopes'); save(car, sh, col, n)
def top_put(car, A):
    """the top's drawn the other way about (across the car, by its length): turned to lie along the picture"""
    c, z, g, m = A; f = lambda a: a.swapaxes(0, 1)[::-1, ::-1]      # (down the page: out from the middle to the side ... see uv(); across it: nose to tail)
    c, z, g, m = (f(a) for a in A); return car.put('top', (c, z, g, m), (car.yf + YT, car.yb + YT), (-.02, car.am), PX)
def small(car):
    """the plates, the tread, a brake, a mirror and the plain colours"""
    lin = lambda c: np.array(rgb(c)[:3])
    for k, q in FLAT.items(): S_, w, h = car.dots(k); c, g, m = FCOL[k]; car.c[S_] = lin(c); car.g[S_] = (g, m); car.flat(k)
    def pic(k, f, gloss, metal=0, slope=None): S_, w, h = car.dots(k); a = np.asarray(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), 'f4') / 255; car.c[S_] = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); car.g[S_] = (gloss, metal); car.flat(k)
    for i in (0, 1): pic(f'plate{i}', plate_pic(car.C['plate'], i), .12, 1)
    pic('tread', svg('pc_tread', 96, 192, '<rect width="96" height="192" fill="#0a0a0a"/>' + ''.join(f'<path d="{q}" fill="#1c1c1d"/>' for x in (0, 48) for q in (f'M{x + 4} 6H{x + 40}L{x + 46} 46H{x + 10}Z', f'M{x + 6} 60H{x + 44}V90H{x + 2}Z', f'M{x + 2} 102H{x + 40}L{x + 44} 132H{x + 6}Z', f'M{x + 10} 146H{x + 46}L{x + 40} 186H{x + 4}Z'))), .2)
    pic('brake', svg('pc_brake', 200, 200, '<rect width="200" height="200" fill="#0b0b0c"/><circle cx="100" cy="100" r="66" fill="#6d6f71"/><circle cx="100" cy="100" r="58" fill="none" stroke="#7b7d7f" stroke-width="3"/><circle cx="100" cy="100" r="36" fill="#2a2b2c"/><path d="M100 30A70 70 0 0 1 166 76L138 88A40 40 0 0 0 100 62Z" fill="#26282a"/>'), .4)
    col = car.C.get('mirror_col', PAINT); S_, w, h = car.dots('mirror'); pic('mirror', svg('pc_mirror' + col.strip('#'), 156, 128, f'<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".45"/></linearGradient></defs><rect width="156" height="128" fill="{col}"/><rect y="88" width="156" height="40" fill="{BLACK}"/><rect x="118" y="52" width="38" height="13" rx="4" fill="#b9a68c"/><rect width="156" height="128" fill="url(#a)"/>'), PG if col == PAINT else .84); g = car.g[S_]; g[int(h * .69):, :, 0] = .3
    pic('mglass', svg('pc_mglass', 156, 120, '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aeb6bb"/><stop offset=".5" stop-color="#8b9398"/><stop offset=".58" stop-color="#4c5154"/><stop offset="1" stop-color="#383b3d"/></linearGradient></defs><rect width="156" height="120" fill="#0b0b0c"/><rect x="9" y="8" width="138" height="104" rx="22" fill="url(#a)"/>'), .8)
def plate_pic(name, back):
    """a plain number plate: white in front, yellow behind"""
    x, g = 260 - (sum(24 if c == '1' else 50 for c in name.replace(' ', '')) + 11 * (len(name) - 2) + 33 - 11) / 2 + 2, ''
    for c in name:
        if c == ' ': x += 26; continue
        w = 24 if c == '1' else 50; g += f'<text x="{x}" y="95" font-family="Liberation Sans" font-weight="700" font-size="109" textLength="{w}" lengthAdjust="spacingAndGlyphs" fill="#0b0b0b">{c}</text>'; x += w + 11
    return svg(f'pcplate_{name.replace(" ", "")}_{back}', 1040, 222, f'<g transform="scale(2)"><rect width="520" height="111" fill="{"#eec21b" if back else "#efefea"}"/>{g}<rect x="2" y="2" width="516" height="107" rx="6" fill="none" stroke="#1a1a1a" stroke-width="3"/></g>')
def save(car, sh, col, n):
    out = os.path.join(WORK, 'out', car.id); ok = car.has > 0; c = np.clip(col, 0, 1); c = np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); gl = np.where(car.g[..., 1] > .5, .55 + .45 * car.g[..., 0], .45 * car.g[..., 0]); nn = np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, gl], -1); from base import _fill
    c, nn = _fill(c, ok), _fill(nn, ok); pic = [Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')) for a in (c, nn)]
    for nm, T in sh.items():
        i = car.id + ('' if nm == 'near' else '-far'); [p.save(os.path.join(WORK, 'out', i + e)) for p, e in zip(pic, ('_c.png', '_n.png'))]; pack_shape(i, T, car.tex, car.id if nm != 'near' else None)
def pack_shape(id, T, tex, pic=None):
    """out/<id>.npz, as base.py writes them: y up, the front to +z. pic: it wears that one's picture (its own copy of it is there too, for a packer that doesn't know)"""
    P, N, V = T.all(); W = np.concatenate([P[:, [0, 2, 1]] * (1, 1, -1), N[:, [0, 2, 1]] * (1, 1, -1), V], 1).astype('f8'); Q = np.round(W * ([20000] * 3 + [60] * 3 + [8000] * 2)).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); o = np.argsort(first); rk = np.empty_like(o); rk[o] = np.arange(len(o)); d = P.max(0) - P.min(0); m = dict(id=id, set='sandybay', tex=tex, size=[round(float(x), 5) for x in (d[0], d[2], d[1])], tris=len(P) // 3, glass=0)
    if pic: m['pic'] = pic
    np.savez_compressed(os.path.join(WORK, 'out', id + '.npz'), meta=json.dumps(m), v=W[first[o]].astype('f4'), i=rk[inv.ravel()].astype('u4')); print(f"{id:16s} {m['tris']} tris, {len(o)} points, {tex}px{' (wears ' + pic + ')' if pic else ''}, {d[0]:.3f} wide x {d[1]:.3f} long x {d[2]:.3f} high; from {P.min(0).round(3)} to {P.max(0).round(3)}", flush=True)


# ------------------------------------------------------------------ what's drawn on them
def glass(d, id, P, see=(), top=None, hi=.10, rim=.016, edge='#050506'):
    """a window: black rubber round it, dark glass, what little you can see through it (see: [(outline, colour)]), and the sky lying on the top of it"""
    z = [p[1] for p in P]; z0, z1 = min(z), max(z); cl = d.path(P, True); d.poly(P, GLASS, GG, 1, rim=(rim, edge, .28)); d.defs += f'<clipPath id="{id}"><path d="{cl}"/></clipPath><linearGradient id="{id}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{z0}" y2="{z1}"><stop offset="0" stop-color="#cfdde8" stop-opacity="0"/><stop offset=".45" stop-color="#cfdde8" stop-opacity="{hi * .25}"/><stop offset="1" stop-color="#cfdde8" stop-opacity="{hi}"/></linearGradient>'
    d.raw(f'<g clip-path="url(#{id})">' + ''.join(f'<path d="{d.path(q, True, len(q) > 4)}" fill="{c}"/>' for q, c in see) + f'<path d="{cl}" fill="url(#{id}g)"/></g>')
def seat(x, z, k=1, c='#1f2223'): return [(rounded([(x - .13 * k, z - .5), (x + .13 * k, z - .5), (x + .11 * k, z - .02), (x - .11 * k, z - .02)], .05, 4), c), (rounded([(x - .075 * k, z + .005), (x + .075 * k, z + .005), (x + .07 * k, z + .15), (x - .07 * k, z + .15)], .035, 4), c), ([(x - .045 * k, z - .04), (x - .03 * k, z - .04), (x - .03 * k, z + .03), (x - .045 * k, z + .03)], c)]
class Twin:
    """draws on the wall AND from above at once: for a lamp that wraps up over the edge of the bonnet or the wing"""
    def __init__(s, B, d, t): s.B, s.d, s.t = B, d, t
    def up(s, P): P = np.array(P, float); a, y, da, dy = rays(P[:, 0]); Q, ok = trace(s.B.bare, np.stack([a, y, P[:, 1]], 1), np.stack([da, dy, 0 * da], 1), 1.0, -1.2); return [(a, y + YT) for a, y, _ in Q]
    def dense(s, P, close): P = [tuple(p[:2]) for p in P]; P = P + [P[0]] if close else P; return [tuple(np.array(a) + (np.array(b) - np.array(a)) * k / n) for a, b in zip(P, P[1:]) for n in [max(1, int(math.dist(a, b) / .012))] for k in range(n)] + ([] if close else [P[-1]])
    def poly(s, P, *a, **k): s.d.poly(P, *a, **k); s.t.poly(s.up(s.dense(P, True)), *a, **k)
    def line(s, P, *a, **k): s.d.line(P, *a, **k); s.t.line(s.up(s.dense(P, False)), *a, **dict(k, smooth=False))
def spotlamp(d, x, z, r, kind='bowl'):
    """a round lamp behind clear plastic: a dark hood, a bright bowl, the bulb's own lens"""
    L = dict(bowl=((2.0, '#3a3d40', 1, .30), (1.8, '#b9bdc0', 1, .62), (1.35, '#74797d', 1, .36), (.95, '#d9dcde', 1, .55), (.5, '#8d9296', 1, .30)), eye=((2.0, '#8f9498', 1, .7), (1.75, '#1c1e20', 1, .35), (1.25, '#5a6066', 1, .62), (.8, '#b4bcc2', 1, .70), (.35, '#eef2f4', 1, .74)))[kind]
    for w, c, m, h in L: d.poly([(x + math.cos(q) * r * w / 2, z + math.sin(q) * r * w / 2) for q in np.arange(20) / 20 * TAU], c, .82, m, h)
def flank(y, Z, up, lo, sill, depth, on, sharp=.55):
    """a crease along a car's side, and the hollow under it"""
    t = np.where(Z > lo, np.clip((up - Z) / (up - lo), 0, 1) ** sharp, np.clip((Z - sill) / np.maximum(lo - sill, .02), 0, 1) ** 1.2); return depth * on * t - .003 * on * np.exp(-np.maximum(Z - up, 0) / .05) * (Z > up)
def screen_line(B, zs, inn, sheet='S', n=9):
    """the edge of the windscreen (or a sloping back window) from above: (a, y) up its side at the heights zs, `inn` in from the pillar"""
    sh = getattr(B, sheet); return [(a, float(sh(np.array([a]), np.array([z]))[0])) for z in zs for a in [edge_a(B, sh, z) - inn]]
def top_glass(B, t, id, z0, z1, inn, r=.05, sheet='S', see=(), hi=.07, cols=9):
    """the windscreen, from above"""
    sh = getattr(B, sheet); side = screen_line(B, np.linspace(z0, z1, 6), inn, sheet); a0, a1 = side[0][0], side[-1][0]; yy = lambda a, z: float(sh(np.array([a]), np.array([z]))[0]); lo = [(a, yy(a, z0)) for a in np.linspace(-.05, a0, cols)][:-1]; up = [(a, yy(a, z1)) for a in np.linspace(a1, -.05, cols)][1:]; P = [(a, y + YT) for a, y in rounded(lo + side + up, [0] * (len(lo)) + [r] + [0] * (len(side) - 2) + [r] + [0] * len(up), 4)]
    t.poly(P, GLASS, GG, 1, rim=(.018, '#050506', .28)); cl = t.path(P, True); ys = sorted((yy(0, z0) + YT, yy(0, z1) + YT)); a, b = (ys if sheet == 'S' else ys[::-1]); t.defs += f'<clipPath id="{id}"><path d="{cl}"/></clipPath><linearGradient id="{id}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{a}" y2="{b}"><stop offset="0" stop-color="#cfdde8" stop-opacity="{hi * .9}"/><stop offset=".4" stop-color="#cfdde8" stop-opacity="{hi * .35}"/><stop offset="1" stop-color="#cfdde8" stop-opacity="{hi}"/></linearGradient>'
    t.raw(f'<g clip-path="url(#{id})">' + ''.join(f'<path d="{t.path([(p[0], p[1] + YT) for p in q], True, len(q) > 4)}" fill="{c}"/>' for q, c in see) + f'<path d="{cl}" fill="url(#{id}g)"/></g>'); return P
def wheel_draw(id, r, R, base='#0d0d0e'):
    """a wheel's face to draw on: the tyre's wall with its rings and raised letters (only bars, this small)"""
    d = Draw('pcwheel_' + id, 2 * r, 2 * r, base, .22, px=1000 / (2 * r)); c = lambda k: [(r + math.cos(i / 48 * TAU) * k, r + math.sin(i / 48 * TAU) * k) for i in range(48)]; d.c[0] = d.c[0].replace(base, '#0c0c0d'); d.poly(c(r * .985), '#141415', .22, h=.55); d.line(c(r * .975), .004, '#1f1f20', .25, 0, .7, close=True); d.line(c(R + (r - R) * .30), .003, '#202021', .25, 0, .7, close=True); d.line(c(R + (r - R) * .12), .004, '#0a0a0a', .2, 0, .3, close=True)
    for a0 in (62, 242):
        for i, w in enumerate((3, 1.4, 3, 2.2, 0, 3, 1.4, 2.2, 3, 3)):
            if w: d.line([tuple(np.array(p) + r) for p in pol([(R + (r - R) * .62, a0 + i * 5.4 + q) for q in (0, w)])], .011, '#2a2a2b', .3, 0, .75, smooth=False, cap='butt')
    return d, c
def holes(car, d, lip=PAINT):
    """the wheel arches: their rolled edge, and black inside (from further off that's all there is of them)"""
    for y, c, r in ((cars.straight(y), car.sp['wheel_r'] + .01, car.sp['well']) for y in car.sp['axle']): a = lambda k: [(y - math.cos(q) * (r + k), c + math.sin(q) * (r + k)) for q in np.linspace(-.12, math.pi + .12, 28)]; d.poly(a(.003) + [(y + r + .003, -.05), (y - r - .003, -.05)], '#060607', .05, h=.5, smooth=False); d.line(a(.009), .016, lip, PG if lip == PAINT else .3, 0, .85, smooth=False); d.line(a(.018), .003, '#a9a9a8' if lip == PAINT else '#0a0a0b', PG if lip == PAINT else .3, 0, .4, .7, smooth=False)

# ---- pc-car-1: a small hatchback, five doors
def hatch_spots(B):
    f, S_, R = B.fr, B.sd, B.bk; st = lambda P: [S_(*p) for p in P]; return dict(
        lamp=[f(.405, .690), f(.425, .752), f(.56, .800), S_(-1.70, .858), S_(-1.47, .893), S_(-1.44, .880), S_(-1.55, .815), S_(-1.70, .745), f(.60, .672), f(.48, .668)],
        slot=[f(0, .742), f(.36, .742), f(.392, .715), f(.372, .690), f(0, .682)], mouth=[f(0, .520), f(.42, .520), f(.475, .485), f(.40, .335), f(0, .325)], fog=[f(.56, .505), f(.70, .520), f(.715, .440), f(.62, .372), f(.535, .400)],
        chin=[f(0, .300), f(.42, .306), f(.60, .335), f(.74, .345), S_(-1.55, .30), S_(-1.55, 0), f(0, 0)],
        door_f=st([(-.70, .99), (-.735, .90), (-.745, .74), (-.725, .56), (-.69, .40), (-.675, .22)]), door_m=st([(.315, 1.0), (.300, .90), (.290, .74), (.297, .55), (.318, .38), (.325, .22)]), door_r=st([(1.075, 1.04), (1.085, .94), (1.055, .82), (1.005, .70), (.965, .58), (.93, .46), (.92, .36)]),
        tail=[S_(1.60, .985), S_(1.74, 1.005), R(.60, .995), R(.475, .965), R(.46, .90), R(.50, .845), R(.62, .815), S_(1.80, .800), S_(1.72, .86)], number=[R(0, .800), R(.285, .800), R(.305, .665), R(0, .660)], valance=[R(0, .400), R(.46, .400), R(.60, .37), S_(1.72, .33), S_(1.72, 0), R(0, 0)],
        win_f=[(.255, None), (.295, 1.352), (.08, 1.348), (-.10, 1.318), (-.26, 1.248), (-.43, 1.158), (-.62, 1.052), (-.70, None)], win_r=[(.350, None), (.390, 1.352), (.62, 1.347), (.84, 1.322), (.965, 1.29), (1.035, 1.21), (1.035, 1.12), (1.00, None)], win_q=[(1.095, None), (1.10, 1.20), (1.06, 1.275), (1.20, 1.238), (1.33, 1.175), (1.36, None)])
def hatch_dents(B, o, SS, ZZ):
    m = lambda k, soft=.008: mask(o[k], cars.SG, ZG, soft); y = SS - cars.S2 - cars.SL + cars.SR; D = .008 * m('lamp') + .016 * m('slot') + .030 * m('mouth', .012) + .016 * m('fog', .010) + .014 * m('number', .012) - .004 * m('tail') - .005 * m('chin', .01) - .006 * m('valance', .01)
    up = crv([(-1.6, .80), (-.9, .800), (-.2, .822), (.6, .868), (1.2, .915), (1.7, .95)])(y); lo = crv([(-1.6, .60), (-.9, .56), (0, .56), (.9, .62), (1.6, .74)])(y); D += gaussian_filter(flank(y, ZZ, up, lo, .36, .020, step(y, -1.00, -.60) * step(y, 1.75, 1.0)), (3, 1.4))
    D += .006 * step(ZZ, .355, .335) * step(y, -.80, -.72) * step(y, .96, .90) - .008 * np.exp(-((ZZ - .275) / .03) ** 2) * step(y, -.85, -.70) * step(y, .98, .88)      # (the skirt along the bottom of the doors)
    for q in ('win_f', 'win_r', 'win_q'): D += .005 * mask([(p[0] + cars.S2 + cars.SL - cars.SR, p[1]) for p in side_glass(B, o[q])], cars.SG, ZG, .003)
    for yy, z in ((.115, .872), (.845, .905)): D += .012 * np.exp(-(((y - yy) / .050) ** 2 + ((ZZ - z) / .034) ** 2) ** 1.5)
    return D - .005 * ridge([(cars.SM - .62, .855), (cars.SM, .862)], cars.SG, ZG, .020)
def hatch_dents_top(B, o, A, Y): e = np.interp(Y, [-1.95, -1.6, -.95], [.34, .42, .56]); f = step(Y, -.90, -1.05) * step(Y, -1.90, -1.75); return f * (.009 * step(A - e, -.005, .06) - .009 * step(A - .64, 0, .10))
def hatch_art(car, B, o):
    d = Draw('pc1w', car.SM + .02, ZT, PAINT, PG, defs='<pattern id="hc" width=".030" height=".018" patternUnits="userSpaceOnUse"><rect width=".030" height=".018" fill="#040404"/><path d="M0 .009L.0075 .001L.0225 .001L.030 .009L.0225 .017L.0075 .017Z" fill="none" stroke="#242628" stroke-width=".0034"/></pattern>'); t = Draw('pc1t', AT, 2 * YT, PAINT, PG); f, S_, R = B.fr, B.sd, B.bk; SM = cars.SM; st = cars.straight
    G = lambda k: [(p[0] + cars.S2 + cars.SL - cars.SR, p[1]) for p in rounded(side_glass(B, o[k]), .022, 4)]; far = '#1d2427'
    # shut lines
    for k in ('door_f', 'door_m', 'door_r'): d.gap(o[k])
    gapboth(d, t, lines3(B, [(.655, -.93), (.690, -1.05), (.700, -1.25), (.690, -1.42), (.665, -1.56), (.63, -1.68)])); d.gap([f(0, .782), f(.25, .782), f(.415, .776)]); d.gap([S_(-1.50, .80), S_(-1.505, .72), S_(-1.51, .60)]); d.gap([f(0, .612), f(.35, .612), f(.58, .628), f(.69, .655)], .005)
    # the windows
    glass(d, 'wf', G('win_f'), [([(st(-.9), .9), (st(.5), .9), (st(.5), 1.4), (st(-.9), 1.4)], '#12171a'), (rounded([(st(-.52), 1.04), (st(.02), 1.04), (st(.06), 1.30), (st(-.10), 1.30)], .03, 3), far)] + seat(st(.15), 1.12)); glass(d, 'wr', G('win_r'), [([(st(.3), .9), (st(1.2), .9), (st(1.2), 1.4), (st(.3), 1.4)], '#101517'), (rounded([(st(.46), 1.08), (st(.90), 1.09), (st(.90), 1.30), (st(.50), 1.32)], .03, 3), far)] + seat(st(.86), 1.12)); glass(d, 'wq', G('win_q'), hi=.14)
    d.line([(q, z - .020) for q, z in [(st(y), float(B.belt(y)) + .024) for y in (-.72, -.3, .2, .7, 1.05, 1.34)]], .012, '#0a0a0b', .35, 0, .62, smooth=False); d.poly([(st(.258), 1.00), (st(.35), 1.0), (st(.392), 1.36), (st(.297), 1.36)], '#0b0b0c', .5); d.poly([(st(1.004), 1.04), (st(1.09), 1.05), (st(1.095), 1.20), (st(1.055), 1.275), (st(1.0), 1.285), (st(1.035), 1.21)], '#0b0b0c', .5)
    # the back window, its spoiler's edge, the tailgate
    K = [R(0, 1.055), R(.50, 1.062), R(.575, 1.10), R(.50, 1.30), R(0, 1.312)]; glass(d, 'wb', rounded(K, [0, .03, .05, .05, 0], 4), [([R(0, 1.0), R(.6, 1.0), R(.6, 1.18), R(0, 1.18)], '#070808')] + [(rounded([R(x + .08, 1.09), R(x - .08, 1.09), R(x - .07, 1.21), R(x + .07, 1.21)], .03, 3), '#202425') for x in (.30,)], hi=.22); d.line([R(0, 1.335), R(.13, 1.335)], .013, '#5d1012', .82, 0, .6, smooth=False)
    d.gap([R(.555, 1.335), R(.615, 1.18), R(.640, 1.06), R(.605, 1.00), R(.590, .95), R(.585, .82), R(.53, .70), R(.44, .625), R(0, .618)]); d.gap([S_(1.80, .795), S_(1.70, .70), S_(1.66, .62)])
    # the face: lamps, the slim grille over the plate, the wide mouth under it, fog lamps
    P = o['lamp']; d.poly(P, '#1b1d1f', .82, rim=(.005, '#050506', .2)); c0 = np.array(P).mean(0); d.poly([tuple(c0 + (np.array(p) - c0) * (.93, .86)) for p in P], '#4c5053', .82, 1, .42); L = lambda x, z: f(x, z); q1, q2 = f(.515, .728), f(.665, .760); spotlamp(d, *q1, .040); spotlamp(d, *q2, .046, 'eye'); d.poly([S_(-1.66, .848), S_(-1.52, .872), S_(-1.57, .822), S_(-1.66, .782)], '#b08a5e', .8, h=.6); D.line([f(.425, .700), f(.50, .682), f(.60, .686), S_(-1.70, .757), S_(-1.56, .824)], .010, '#e8edf0', .8, 0, .72, smooth=False)
    d.poly(o['slot'], 'url(#hc)', .4, h=.3); [d.line([f(0, z), f(.375, z)], .006, '#2d2f31', .6, 0, .8, smooth=False) for z in (.700, .712, .724)]; d.line([f(0, .679), f(.374, .686), f(.396, .714), f(.362, .745), f(0, .746)], .008, '#c9cdd0', .85, 1, .85, smooth=False)
    d.poly(o['mouth'], 'url(#hc)', .4, h=.2, rim=(.010, '#101112', .6)); d.line([f(0, .425), f(.45, .425)], .022, '#1a1b1d', .4, 0, .8, smooth=False); d.poly(o['fog'], '#0b0b0c', .4, h=.3, rim=(.006, '#1c1d1f', .7)); spotlamp(d, *f(.635, .448), .034)
    d.poly(o['chin'], BLACK, .30); d.line([f(0, .245), f(.62, .262)], .004, '#070707', .2, 0, .2, smooth=False)
    for x in (.235, .60): d.line([f(x, .640), (f(x, .640)[0] + 1e-5, .640)], .018, '#c9c9c8', .8, 0, .42)
    # the sides: black along the bottom, the repeater, the petrol flap, the arches' edges
    d.poly([(st(-.86), .235), (st(1.0), .235), (st(1.0), 0), (st(-.86), 0)], BLACK, .30); d.poly([(-.1, .20), (SM + .1, .20), (SM + .1, 0), (-.1, 0)], BLACK, .30)
    holes(car, d)
    F = rounded([S_(1.42, 1.005), S_(1.60, .985), S_(1.60, .85), S_(1.43, .855)], .03, 4); d.gap(F, .0045, smooth=False, close=True)
    # the tail: lamps, the hollow for the plate, the bumper
    P = o['tail']; d.poly(P, '#3a0507', .82, rim=(.006, '#060506', .2)); c0 = np.array(P).mean(0); k = lambda a, b: [tuple(c0 + (np.array(p) - c0) * (a, b)) for p in P]; d.poly(k(.90, .84), '#8e1015', .82, h=.6); d.line([S_(1.66, .972), S_(1.76, .982), R(.60, .972), R(.50, .945)], .020, '#c0242a', .82, 0, .72, smooth=False); d.poly([S_(1.80, .905), R(.66, .905), R(.50, .905), R(.51, .872), R(.64, .850), S_(1.80, .845)], '#d9cfc8', .82, h=.45, rim=(.003, '#4a0709', .4)); d.poly([S_(1.80, .905), R(.70, .905), R(.70, .858), S_(1.80, .845)], '#b07a35', .82, h=.45)
    d.poly(o['number'], '#d2d2d1', PG, h=.5, rim=(.004, '#8f8f8e', .4)); d.line([R(0, .815), R(.20, .815)], .016, '#17181a', .35, 0, .9, smooth=False); d.poly(o['valance'], BLACK, .30); d.poly(rounded([R(.70, .455), R(.55, .462), R(.55, .432), R(.70, .425)], .008), '#7e1013', .82, h=.7, rim=(.003, '#230304', .4)); d.gap([S_(1.80, .56), R(.72, .565), R(.5, .57), R(0, .57)], .0045)
    # .. and from above: the black tray under the windscreen, the screen, the roof's seams
    y = lambda P: [(p[0], p[1] + YT) for p in P]; e0 = [(a, float(B.S(np.array([a]), np.array([.985]))[0])) for a in np.linspace(-.05, .74, 9)]; t.poly(y([(a, yy - .055) for a, yy in e0] + [(a, yy + .09) for a, yy in e0[::-1]]), '#111213', .30, rim=(.004, '#050505', .2)); top_glass(B, t, 'ws', 1.040, 1.362, .052, see=[([(-.1, -1.2), (.8, -1.2), (.8, -.83 + .06), (.5, -.82), (-.1, -.86)], '#1a1d1f'), ([(-.1, -.80), (.75, -.72), (.6, -.1), (-.1, -.2)], '#101416')] + [(rounded([(x - .085, -.66), (x + .085, -.66), (x + .075, -.50), (x - .075, -.50)], .035, 4), '#050607') for x in (.34,)] + [(rounded([(-.09, -.375), (.115, -.375), (.115, -.345), (-.09, -.345)], .012, 3), '#030303')])
    t.gap(y([(.525, -.12), (.548, .2), (.545, .8), (.515, 1.25), (.49, 1.44)]), .009); t.gap(y([(0, 1.475), (.3, 1.465), (.48, 1.45)]), .006)
    # the alloys: five double spokes
    r, R_ = car.sp['wheel_r'], car.sp['rim']; w, c = wheel_draw('1', r, R_); spokes_face(w, c, r, R_, car.C['spokes'][0], '#bfc3c6')
    return d, t, w
def spokes_face(w, c, r, R_, L, col, gloss=.80, metal=1, dark='#0a0a0b', nuts=5, cap='#aeb2b5'):
    """a wheel's face: its rim, dark behind, then the spokes each with a rounded edge, the nuts and a plain cap"""
    w.poly(c(R_), '#a9adb0', .80, metal, .62); w.poly(c(R_ * .955), dark, .1, 0, .1)
    for P in L: Q = [(p[0] + r, p[1] + r) for p in P]; w.poly(Q, '#7d8184', gloss, metal, .58); c0 = np.array(Q).mean(0); w.poly([tuple(c0 + (np.array(p) - c0) * .985 - (np.array(p) - c0) / max(1e-6, np.linalg.norm(np.array(p) - c0)) * .0035) for p in Q], col, gloss, metal, .72)
    w.poly(c(R_ * .30), col, gloss, metal, .70); w.line(c(R_ * .975), .005, '#dfe2e4', .85, metal, .75, close=True)
    for i in range(nuts): p = pol([(R_ * .215, 90 + 360 / nuts * i)])[0]; q = (p[0] + r, p[1] + r); w.line([q, (q[0] + 1e-5, q[1])], .022, '#2b2d2f', .4, 0, .35); w.line([q, (q[0] + 1e-5, q[1])], .013, '#8d9194', .6, 1, .6)
    w.poly(c(.027), cap, gloss, metal, .85, rim=(.002, '#3a3d3f', .4))
def star(R, n, a0, half=(10, 8), split=None, inner=.20):
    """spokes: outlines, each four corners (rim, hub). split: a pair of slimmer ones, this many degrees apart"""
    L = []
    for i in range(n):
        for s in ((-split / 2, split / 2) if split else (0,)): a = a0 + 360 / n * i; b = a + s * .55; L.append(pol([(R * .965, a + s - half[0]), (R * .965, a + s + half[0]), (R * inner, b + half[1]), (R * inner, b - half[1])]))
    return L
def press(pockets, up, lo, sill, ends, handles, wins=('win_f', 'win_r', 'win_q'), crease=.020, skirt=None, more=None):
    """what's pressed into a car's walls: pockets [(outline, depth, soft)], the crease along its side (its line up; the bottom of the hollow, lo), a scoop behind each handle, the windows set in a little"""
    up, lo = crv(up), crv(lo)
    def f(B, o, SS, ZZ):
        y = SS - cars.S2 - cars.SL + cars.SR; D = sum(d * mask(o[k], cars.SG, ZG, soft) for k, d, soft in pockets) + gaussian_filter(flank(y, ZZ, up(y), lo(y), sill, crease, step(y, ends[0], ends[1]) * step(y, ends[3], ends[2])), (3, 1.4))
        if skirt: a, b, z = skirt; D += .006 * step(ZZ, z + .010, z - .010) * step(y, a - .03, a + .03) * step(y, b + .03, b - .03) - .008 * np.exp(-((ZZ - z + .07) / .03) ** 2) * step(y, a - .05, a + .05) * step(y, b + .05, b - .05)
        for q in wins: D += .005 * mask([(p[0] + cars.S2 + cars.SL - cars.SR, p[1]) for p in side_glass(B, o[q])], cars.SG, ZG, .003)
        for y0, y1, z, *_ in handles: D += .012 * np.exp(-(((y - (y0 + y1) / 2) / .050) ** 2 + ((ZZ - z) / .034) ** 2) ** 1.5)
        return D if more is None else D + more(B, SS, ZZ, y)
    return f
def bonnet_press(line, ends, k=.009, outer=.64):
    """a soft raised middle to the bonnet: its edge as [(y, a)]"""
    L = crv(line); return lambda B, o, A, Y: step(Y, ends[3], ends[2]) * step(Y, ends[0], ends[1]) * (k * step(A - L(Y), -.005, .06) - k * step(A - outer, 0, .10))
def windows(car, d, o, pillars, seats=(), floor_=None, chrome=False, keys=('win_f', 'win_r', 'win_q')):
    """the side windows, black between them, and the strip along their bottoms"""
    B = car.B; st = cars.straight; bz = lambda y: float(B.belt(y)); far = '#363c3f'; ends = []
    for k in keys:
        P = [(p[0] + cars.S2 + cars.SL - cars.SR, p[1]) for p in rounded(side_glass(B, o[k]), .022, 4)]; y0, y1 = (f(p[0] for p in P) - cars.S2 - cars.SL + cars.SR for f in (min, max)); zt = max(p[1] for p in P); zb = bz((y0 + y1) / 2); ends += [y0, y1]; see = [([(st(y0 - .1), .8), (st(y1 + .1), .8), (st(y1 + .1), 1.7), (st(y0 - .1), 1.7)], '#2b3032')]
        if y1 - y0 > .45: see += [(rounded([(st(y0 + .22 * (y1 - y0)), zb + .09), (st(y1 - .22 * (y1 - y0)), zb + .09), (st(y1 - .16 * (y1 - y0)), zt - .05), (st(y1 - .52 * (y1 - y0)), zt - .05)], .03, 3), far)]
        see += [q for y in seats if y0 - .1 < y < y1 + .1 for q in seat(st(y), zb + .12)]; glass(d, 'w' + k, P, see, hi=.10)
    a, b = min(ends), max(ends); L = [(st(y), bz(y) + .004) for y in np.linspace(a - .02, b + .02, 9)]; d.line(L, .028, '#0a0a0b', .35, 0, .62, smooth=False)
    if chrome: d.line([(x, z + .001) for x, z in L], .018, '#c9cdd0', .85, 1, .8, smooth=False)
    for P in pillars: d.poly([(st(y), z) for y, z in P], '#0b0b0c', .5)
def scuttle(car, t, a1=.70):
    """the black tray under the windscreen"""
    B = car.B; z = car.sp['screen'][0][1]; L = [(a, float(B.S(np.array([a]), np.array([z]))[0])) for a in np.linspace(-.05, a1, 11)]; w = lambda a: .058 * step(a, a1 + .02, a1 - .22); t.poly([(a, y - w(a) + YT) for a, y in L] + [(a, y + .09 + YT) for a, y in L[::-1]], '#111213', .30, rim=(.003, '#050505', .2))
def dash_(y0, yh, xh, ym):
    """what's to be seen through a windscreen: the top of the dash, the headrests, the mirror"""
    return [([(-.1, y0 - .3), (.85, y0 - .3), (.85, y0 + .32), (.5, y0 + .20), (-.1, y0 + .16)], '#33373a'), ([(-.1, y0 + .22), (.8, y0 + .30), (.65, y0 + .95), (-.1, y0 + .85)], '#282d2f'), (rounded([(xh - .085, yh - .08), (xh + .085, yh - .08), (xh + .075, yh + .08), (xh - .075, yh + .08)], .035, 4), '#202425'), (rounded([(-.09, ym - .015), (.115, ym - .015), (.115, ym + .015), (-.09, ym + .015)], .012, 3), '#1c1e1f')]
def lampbase(d, P, dark='#4c5053', k=(.93, .86)): c0 = np.array(P).mean(0); d.poly(P, '#1b1d1f', .82, rim=(.005, '#050506', .2)); d.poly([tuple(c0 + (np.array(p) - c0) * k) for p in P], dark, .82, 1, .42)
def redlamp(d, P, stripe, white, k=(.90, .84)):
    """a tail lamp (not very shiny: a hard shine on it flickers from dark to bright as the light copy takes over): dark red round a brighter middle, a lit line, and a pale strip (reversing and the indicator)"""
    c0 = np.array(P).mean(0); d.poly(P, '#560a0d', .40, 1, rim=(.006, '#060506', .2)); d.poly([tuple(c0 + (np.array(p) - c0) * k) for p in P], '#b0171e', .42, 1, h=.6); d.line(stripe, .020, '#d8343a', .45, 1, .72, smooth=False)
    for Q, c in white: d.poly(Q, c, .42, 1, h=.45, rim=(.003, '#4a0709', .4))
MESH = '<pattern id="hc" width=".030" height=".018" patternUnits="userSpaceOnUse"><rect width=".030" height=".018" fill="#040404"/><path d="M0 .009L.0075 .001L.0225 .001L.030 .009L.0225 .017L.0075 .017Z" fill="none" stroke="#242628" stroke-width=".0034"/></pattern><pattern id="hb" width=".040" height=".022" patternUnits="userSpaceOnUse"><rect width=".040" height=".022" fill="#050505"/><rect y=".013" width=".040" height=".006" fill="#26282a"/></pattern>'
class Wall(Draw):
    """(what touches the middle of the car goes on past it: no edges there)"""
    def poly(s, P, *a, **k): return super().poly([(-.06 if q[0] < 1e-4 else cars.SM + .06 if q[0] > cars.SM - 1e-4 else q[0], q[1]) for q in P], *a, **k)
def sheets(car): d, t = Wall(car.id.replace('-', '') + 'w', car.SM + .02, ZT, PAINT, PG, defs=MESH), Draw(car.id.replace('-', '') + 't', AT, 2 * YT, PAINT, PG); return d, t, Twin(car.B, d, t)

# ---- pc-car-1: a small hatchback, five doors
def hatch_spots(B):
    f, S_, R = B.fr, B.sd, B.bk; st = lambda P: [S_(*p) for p in P]; return dict(
        lamp=[f(.405, .690), f(.420, .742), f(.54, .772), f(.64, .800), S_(-1.68, .838), S_(-1.47, .885), S_(-1.44, .872), S_(-1.55, .812), S_(-1.70, .745), f(.60, .672), f(.48, .668)],
        slot=[f(0, .742), f(.36, .742), f(.392, .715), f(.372, .690), f(0, .682)], mouth=[f(0, .520), f(.42, .520), f(.475, .485), f(.415, .335), f(0, .325)], fog=[f(.56, .505), f(.70, .520), f(.715, .440), f(.62, .372), f(.535, .400)],
        chin=[f(0, .330), f(.415, .335), f(.60, .335), f(.74, .345), S_(-1.55, .30), S_(-1.55, 0), f(0, 0)],
        door_f=st([(-.70, .99), (-.735, .90), (-.745, .74), (-.725, .56), (-.69, .40), (-.675, .22)]), door_m=st([(.315, 1.0), (.300, .90), (.290, .74), (.297, .55), (.318, .38), (.325, .22)]), door_r=st([(1.075, 1.04), (1.085, .94), (1.055, .82), (1.005, .70), (.965, .58), (.93, .46), (.92, .36)]),
        tail=[S_(1.60, .985), S_(1.74, 1.005), R(.60, .995), R(.475, .965), R(.46, .90), R(.50, .845), R(.62, .815), S_(1.80, .800), S_(1.72, .86)], number=[R(0, .800), R(.285, .800), R(.305, .665), R(0, .660)], valance=[R(0, .400), R(.46, .400), R(.60, .37), S_(1.72, .33), S_(1.72, 0), R(0, 0)],
        win_f=[(.255, None), (.295, 1.352), (.08, 1.348), (-.10, 1.318), (-.26, 1.248), (-.43, 1.158), (-.62, 1.052), (-.70, None)], win_r=[(.350, None), (.390, 1.352), (.62, 1.347), (.84, 1.322), (.965, 1.29), (1.035, 1.21), (1.035, 1.12), (1.00, None)], win_q=[(1.095, None), (1.10, 1.20), (1.06, 1.275), (1.20, 1.238), (1.33, 1.175), (1.36, None)])
def hatch_art(car, B, o):
    d, t, D = sheets(car); f, S_, R = B.fr, B.sd, B.bk; SM = cars.SM; st = cars.straight; y = lambda P: [(p[0], p[1] + YT) for p in P]
    for k in ('door_f', 'door_m', 'door_r'): d.gap(o[k])
    t.gap(y([(.655, -.93), (.690, -1.05), (.700, -1.25), (.690, -1.42), (.665, -1.56), (.635, -1.68), (.595, -1.775), (.52, -1.850), (.40, -1.895), (.2, -1.920), (-.05, -1.926)])); d.gap([S_(-1.50, .80), S_(-1.505, .72), S_(-1.51, .60)]); d.gap([f(0, .612), f(.35, .612), f(.58, .628), f(.69, .655)], .005)
    windows(car, d, o, [[(.258, 1.00), (.35, 1.0), (.392, 1.36), (.297, 1.36)], [(1.004, 1.04), (1.09, 1.05), (1.095, 1.20), (1.055, 1.275), (1.0, 1.285), (1.035, 1.21)]], (.15, .86))
    # the back window, its spoiler's edge, the tailgate
    K = [R(0, 1.055), R(.50, 1.062), R(.575, 1.10), R(.505, 1.285), R(0, 1.292)]; d.line([R(0, 1.300), R(.50, 1.294)], .022, '#0a0a0b', .4, 0, .4, smooth=False); glass(d, 'wb', rounded(K, [0, .03, .05, .05, 0], 4), [([R(0, 1.0), R(.6, 1.0), R(.6, 1.16), R(0, 1.16)], '#222627')] + [(rounded([R(x + .08, 1.09), R(x - .08, 1.09), R(x - .07, 1.21), R(x + .07, 1.21)], .03, 3), '#262a2c') for x in (.30,)], hi=.12); d.line([R(0, 1.338), R(.13, 1.338)], .013, '#5d1012', .82, 1, .6, smooth=False)
    d.gap([R(.515, 1.29), R(.545, 1.25), R(.565, 1.20), R(.585, 1.15), R(.600, 1.10), R(.617, 1.05), R(.632, 1.0)]); d.gap([R(.545, .80), R(.52, .71), R(.485, .650), R(.43, .625), R(.3, .620), R(0, .618)]); d.gap([S_(1.80, .795), S_(1.70, .70), S_(1.66, .62)])
    # the face: lamps, the slim grille over the plate, the wide mouth under it, fog lamps
    lampbase(D, o['lamp']); q1, q2 = f(.505, .718), f(.655, .748); spotlamp(D, *q1, .038); spotlamp(D, *q2, .044, 'eye'); D.poly([S_(-1.66, .828), S_(-1.52, .862), S_(-1.57, .816), S_(-1.66, .778)], '#b08a5e', .8, 1, h=.6); D.line([f(.425, .700), f(.50, .682), f(.60, .686), S_(-1.70, .757), S_(-1.56, .820)], .010, '#e8edf0', .8, 1, .72, smooth=False)
    d.poly(o['slot'], 'url(#hc)', .4, h=.3); [d.line([f(0, z), f(.375, z)], .006, '#2d2f31', .6, 0, .8, smooth=False) for z in (.700, .712, .724)]; d.line([f(0, .679), f(.374, .686), f(.396, .714), f(.362, .745), f(0, .746)], .008, '#c9cdd0', .85, 1, .85, smooth=False)
    d.poly(o['chin'], BLACK, .30); d.poly(o['mouth'], 'url(#hc)', .4, h=.2, rim=(.010, '#101112', .6)); d.line([f(0, .425), f(.45, .425)], .022, '#1a1b1d', .4, 0, .8, smooth=False); d.poly(o['fog'], '#0b0b0c', .4, h=.3, rim=(.006, '#1c1d1f', .7)); spotlamp(d, *f(.635, .448), .034); d.line([f(0, .245), f(.62, .262)], .004, '#070707', .2, 0, .2, smooth=False)
    for x in (.235, .60): d.line([f(x, .640), (f(x, .640)[0] + 1e-5, .640)], .018, '#c9c9c8', .8, 0, .42)
    # the sides: black along the bottom, the arches, the petrol flap
    d.poly([(st(-.86), .235), (st(1.0), .235), (st(1.0), 0), (st(-.86), 0)], BLACK, .30); d.poly([(-.1, .20), (SM + .1, .20), (SM + .1, 0), (-.1, 0)], BLACK, .30); d.gap(rounded([S_(1.42, 1.005), S_(1.60, .985), S_(1.60, .85), S_(1.43, .855)], .03, 4), .0045, smooth=False, close=True)
    # the tail: lamps, the hollow for the plate, the bumper
    redlamp(d, o['tail'], [S_(1.66, .972), S_(1.76, .982), R(.60, .972), R(.50, .945)], [([S_(1.80, .905), R(.66, .905), R(.50, .905), R(.51, .872), R(.64, .850), S_(1.80, .845)], '#d9cfc8'), ([S_(1.80, .905), R(.70, .905), R(.70, .858), S_(1.80, .845)], '#b07a35')])
    d.poly(o['number'], '#d2d2d1', PG, h=.5, rim=(.004, '#8f8f8e', .4)); d.line([R(0, .815), R(.20, .815)], .016, '#17181a', .35, 0, .9, smooth=False); d.poly(o['valance'], BLACK, .30); d.poly(rounded([R(.70, .455), R(.55, .462), R(.55, .432), R(.70, .425)], .008), '#7e1013', .7, 1, h=.7, rim=(.003, '#230304', .4)); d.gap([S_(1.80, .56), R(.72, .565), R(.5, .57), R(0, .57)], .0045); holes(car, d)
    # .. and from above: the black tray under the windscreen, the screen, the roof's seams
    scuttle(car, t); top_glass(B, t, 'ws', 1.040, 1.362, .052, see=dash_(-.98, -.58, .34, -.36)); t.gap(y([(.525, -.12), (.548, .2), (.545, .8), (.515, 1.25), (.49, 1.44)]), .009); t.gap(y([(0, 1.475), (.3, 1.465), (.48, 1.45)]), .006)
    r, R_ = car.sp['wheel_r'], car.sp['rim']; w, c = wheel_draw('1', r, R_); spokes_face(w, c, r, R_, car.C['spokes'][0], '#bfc3c6'); return d, t, w
def hatch():
    sp = dict(L=3.98, W=1.725, H=1.455, front=-1.99, back=1.99, axle=(-1.215, 1.300), track=.752, wheel_r=.305, wheel_w=.190, rim=.205, well=.343, inner=.56, clear=.16, screen=((-.97, .985), (-.22, 1.395)), backglass=((1.52, 1.345), (1.86, 1.03))); C = {}; z = [.15, .26, .36, .48, .62, .78, .90, 1.0, 1.10, 1.25]; dz = [.105, .045, .016, .004, .003, 0, .003, .012, .045, .13]; py = [-2.0, -1.7, -1.45, -1.215, -.95, -.5, 0, .5, .95, 1.30, 1.55, 1.78, 2.0]; pw = [.745, .785, .812, .832, .846, .856, .860, .858, .850, .836, .815, .775, .71]; C['W'] = dict(z=z, y=py, x=[[p - q for q in dz] for p in pw]); ax = sp['axle']
    C['side'] = lambda Y, Z, s: sum(.013 * np.exp(-((np.hypot(Y - y, Z - .315) - .375) / .055) ** 2) for y in ax) * step(Z, .95, .75)
    C['nose'] = [(.10, -1.87), (.20, -1.935), (.30, -1.967), (.42, -1.982), (.52, -1.987), (.62, -1.978), (.70, -1.958), (.78, -1.922), (.84, -1.870), (.90, -1.77), (1.0, -1.55), (1.3, -1.1)]; C['nose_bow'] = [(0, 0), (.15, .005), (.3, .022), (.5, .078), (.65, .155), (.75, .24), (.85, .39), (.95, .62)]; C['kf'] = .24; C['kb'] = .16
    C['tail'] = [(.10, 1.80), (.22, 1.90), (.32, 1.957), (.42, 1.982), (.54, 1.988), (.62, 1.980), (.68, 1.958), (.78, 1.930), (.90, 1.908), (1.0, 1.882), (1.08, 1.855), (1.3, 1.78)]; C['tail_bow'] = [(0, 0), (.15, .003), (.3, .013), (.5, .044), (.65, .092), (.75, .150), (.85, .26), (.95, .44)]
    bz = crv([(-2.1, .62), (-1.97, .765), (-1.90, .812), (-1.78, .857), (-1.5, .915), (-1.25, .953), (-.97, .990), (-.8, 1.0), (2.2, 1.0)]); drop = crv([(0, 0), (.2, .002), (.4, .007), (.55, .020), (.65, .040), (.75, .073), (.85, .118), (1.0, .22)]); C['belt'] = [(-1.2, .955), (-1.0, .962), (0, .978), (.8, 1.012), (1.3, 1.055), (2.1, 1.12)]; C['belt_w'] = [(-1.2, .73), (-1.0, .755), (-.5, .798), (0, .812), (.5, .814), (.9, .806), (1.3, .784), (1.7, .71), (2.1, .62)]
    bl = crv(C['belt']); C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - .45 * step(Y, -1.8, -1.0))) * (1 - t) + (bl(Y) + .003) * t) * (1 - r) + (1.03 - .02 * A) * r)(step(Y, -.96, -.78), step(Y, 1.30, 1.45)); C['kh'] = lambda y: .10 - .075 * step(y, -.95, -.68) + .02 * step(y, 1.3, 1.5)
    C['rail'] = [(-.55, 1.290), (-.2, 1.362), (.05, 1.392), (.3, 1.404), (.6, 1.402), (1.0, 1.378), (1.5, 1.305), (2.1, 1.20)]; C['rail_w'] = [(-.55, .55), (-.2, .582), (.1, .606), (.4, .620), (.8, .614), (1.2, .592), (1.55, .552), (2.1, .49)]; C['roof'] = [(-.55, 1.33), (-.22, 1.395), (-.05, 1.427), (.2, 1.450), (.5, 1.455), (.9, 1.441), (1.25, 1.408), (1.52, 1.366), (2.1, 1.27)]
    C['screen_bow'] = .17; C['screen_belly'] = -.012; C['back_bow'] = .16; C['spoiler'] = lambda A, Z: .05 * step(Z, 1.300, 1.345); C['floor'] = [(-2.2, .215), (-1.7, .175), (-.9, .175), (.9, .185), (1.6, .215), (2.2, .29)]; C['rear'] = (1.15, 1.42)
    H_ = [(.03, .20, .872, 'paint'), (.76, .93, .905, 'paint')]; C.update(spots=hatch_spots, dents_top=bonnet_press([(-1.95, .34), (-1.6, .42), (-.95, .56)], (-1.90, -1.75, -1.05, -.90)),
        dents=press([('lamp', .008, .008), ('slot', .016, .008), ('mouth', .024, .012), ('fog', .016, .010), ('number', .014, .012), ('tail', -.004, .008), ('valance', -.006, .01)], [(-1.6, .80), (-.9, .800), (-.2, .822), (.6, .868), (1.2, .915), (1.7, .95)], [(-1.6, .60), (-.9, .56), (0, .56), (.9, .62), (1.6, .74)], .36, (-1.00, -.60, 1.0, 1.75), H_, crease=.023, skirt=(-.76, .93, .345), more=lambda B, SS, ZZ, y: -.005 * ridge([(cars.SM - .62, .855), (cars.SM, .862)], cars.SG, ZG, .020)), istop=lambda P, N: (N[:, 2] > .66) & ((P[:, 1] < 1.44) | (P[:, 2] > 1.338)), weight=lambda P: np.where(P[:, 2] < .22, 1, 1 - .55 * np.maximum(step(P[:, 1], -1.1, -1.5), .6 * step(P[:, 1], 1.5, 1.75))), tris=(830, 205), plate='SB38 PRK', plates=((-1.990, .570, -4), (1.944, .735, 6)), mirror=(.945, -.560, 1.030, .098, .068, .125), mirror_foot=(-.585, .965), handles=H_, wipers=[((.60, 1.005), (.62, 1.045), (.06, 1.030)), ((-.04, 1.000), (-.02, 1.030), (-.50, 1.045))], rear_wiper=[(0, 1.040), (-.13, 1.075), (-.30, 1.095)], aerial=(1.30, .20, .13), exhaust=(.46, 1.875, .205, .022), spokes=(star(sp['rim'], 5, 90, (7.5, 9), 24), lambda r: -.004 - .020 * step(np.asarray(r, float), .15, .04), .030))
    return Car('pc-car-1', sp, C), C['spokes'], hatch_art, 0
# ---- pc-car-2: a family saloon
def saloon_spots(B):
    f, S_, R = B.fr, B.sd, B.bk; st = lambda P: [S_(*p) for p in P]; return dict(
        lamp=[f(.435, .652), f(.440, .700), f(.56, .728), f(.68, .752), S_(-1.95, .778), S_(-1.76, .806), S_(-1.735, .795), S_(-1.86, .745), S_(-1.99, .700), f(.68, .662), f(.56, .640)],
        grille=[f(0, .712), f(.345, .712), f(.392, .680), f(.350, .560), f(0, .548)], mouth=[f(0, .385), f(.46, .385), f(.525, .355), f(.47, .268), f(0, .258)], fog=[f(.60, .450), f(.735, .470), f(.755, .400), f(.62, .355)], number=[f(0, .530), f(.285, .530), f(.285, .400), f(0, .400)],
        chin=[f(0, .245), f(.47, .250), f(.66, .262), f(.76, .27), S_(-1.80, .25), S_(-1.80, 0), f(0, 0)],
        door_f=st([(-.86, .96), (-.895, .88), (-.905, .74), (-.885, .56), (-.85, .40), (-.835, .22)]), door_m=st([(.175, 1.0), (.160, .90), (.150, .74), (.157, .55), (.178, .38), (.185, .22)]), door_r=st([(1.055, 1.0), (1.075, .92), (1.045, .80), (.985, .68), (.935, .57), (.900, .46), (.890, .36)]),
        tail=[S_(1.83, .930), S_(2.02, .942), R(.66, .942), R(.36, .930), R(.345, .900), R(.37, .862), R(.64, .825), S_(2.03, .815), S_(1.90, .870)], plate=[R(0, .845), R(.285, .845), R(.300, .705), R(0, .700)], valance=[R(0, .345), R(.46, .345), R(.62, .33), S_(1.66, .28), S_(1.66, 0), R(0, 0)],
        win_f=[(.115, None), (.155, 1.327), (-.06, 1.322), (-.24, 1.288), (-.41, 1.210), (-.60, 1.105), (-.775, 1.015), (-.80, None)], win_r=[(.210, None), (.250, 1.327), (.50, 1.318), (.72, 1.288), (.88, 1.243), (1.02, 1.170), (1.085, 1.100), (1.06, None)])
def saloon_art(car, B, o):
    d, t, D = sheets(car); f, S_, R = B.fr, B.sd, B.bk; SM = cars.SM; st = cars.straight; y = lambda P: [(p[0], p[1] + YT) for p in P]
    for k in ('door_f', 'door_m', 'door_r'): d.gap(o[k])
    t.gap(y([(.690, -1.06), (.725, -1.20), (.735, -1.45), (.720, -1.65), (.690, -1.82), (.655, -1.95), (.60, -2.045), (.48, -2.115), (.25, -2.163), (-.05, -2.178)])); d.gap([S_(-1.74, .765), S_(-1.735, .68), S_(-1.735, .57)]); d.gap([f(0, .610 - .08), f(.32, .530), f(.55, .545), f(.70, .585), S_(-1.98, .62), S_(-1.78, .655)], .005)
    windows(car, d, o, [[(.118, 1.00), (.212, 1.0), (.252, 1.335), (.157, 1.335)]], (-.02, .72), chrome=True, keys=('win_f', 'win_r')); W = [(p[0] + cars.S2 + cars.SL - cars.SR, p[1]) for k in ('win_f', 'win_r') for p in side_glass(B, o[k])]
    U_ = [(st(q), z) for q, z in [(1.10, 1.045), (1.108, 1.095), (1.035, 1.182), (.89, 1.257), (.72, 1.303), (.50, 1.333), (.2, 1.342), (-.06, 1.337), (-.25, 1.302), (-.42, 1.224), (-.61, 1.119), (-.80, 1.020)]]; d.line(U_, .008, '#c9cdd0', .85, 1, .8)
    # the face: slim lamps, a grille of bright bars, the plate on the bumper, a wide mouth low down
    lampbase(D, o['lamp']); spotlamp(D, *f(.520, .686), .030, 'eye'); spotlamp(D, *f(.625, .702), .033, 'eye'); D.poly([S_(-1.95, .765), S_(-1.78, .797), S_(-1.86, .757), S_(-1.96, .725)], '#b08a5e', .8, 1, h=.6); D.line([f(.445, .660), f(.56, .652), f(.68, .674), S_(-1.985, .710), S_(-1.85, .757)], .009, '#eef2f4', .8, 1, .72, smooth=False)
    d.poly(o['grille'], 'url(#hb)', .4, h=.25, rim=(.014, '#c9cdd0', .9)); [d.line([f(0, z), f(x, z)], .009, '#b9bdc0', .82, 1, .85, smooth=False) for z, x in ((.584, .345), (.608, .355), (.632, .362), (.656, .370), (.680, .375))]; G = o['grille']; d.line([(-.05, G[0][1])] + G[:4] + [(p[0], p[1]) for p in G[4:]], .012, '#d2d6d8', .88, 1, .9, smooth=False)
    d.poly(o['chin'], BLACK, .30); d.poly(o['mouth'], 'url(#hc)', .4, h=.2, rim=(.010, '#101112', .6)); d.line([f(0, .322), f(.49, .322)], .018, '#1a1b1d', .4, 0, .8, smooth=False); d.poly(o['fog'], '#0b0b0c', .4, h=.3, rim=(.006, '#1c1d1f', .7)); spotlamp(d, *f(.680, .425), .028); d.line([f(.61, .368), f(.745, .408)], .009, '#c9cdd0', .85, 1, .85, smooth=False)
    for x in (.33, .66): d.line([f(x, .500), (f(x, .500)[0] + 1e-5, .500)], .018, '#c9c9c8', .8, 0, .42)
    d.poly([(st(-1.0), .225), (st(1.0), .225), (st(1.0), 0), (st(-1.0), 0)], BLACK, .30); d.poly([(-.1, .19), (SM + .1, .19), (SM + .1, 0), (-.1, 0)], BLACK, .30); d.gap(rounded([S_(1.40, .945), S_(1.56, .935), S_(1.56, .815), S_(1.41, .815)], .03, 4), .0045, smooth=False, close=True)
    # the tail: wide lamps, a bright strip over the plate, the boot lid's edge
    redlamp(d, o['tail'], [S_(1.92, .917), S_(2.03, .924), R(.62, .924), R(.385, .911)], [([R(.68, .885), R(.395, .888), R(.405, .866), R(.64, .845), R(.70, .842)], '#d9cfc8')]); d.line([R(.560, .940), R(.545, .835)], .006, '#0a0405', .2, 0, .1, smooth=False)
    P = o['plate']; d.poly(P, '#d2d2d1', PG, h=.5, rim=(.004, '#8f8f8e', .4)); d.line([R(0, .862), R(.335, .862)], .017, '#c9cdd0', .85, 1, .9, smooth=False); d.poly(o['valance'], BLACK, .30); d.poly(rounded([R(.76, .425), R(.58, .432), R(.58, .405), R(.76, .398)], .008), '#7e1013', .7, 1, h=.7, rim=(.003, '#230304', .4))
    d.gap([R(.545, .83), R(.52, .74), R(.49, .665), R(.44, .640), R(.3, .634), R(0, .632)]); d.gap([S_(2.03, .815), S_(1.93, .72), S_(1.86, .655)]); d.gap([S_(1.80, .575), R(.76, .565), R(.5, .572), R(0, .572)], .0045); t.gap(y([(0, 1.735), (.40, 1.732), (.565, 1.742), (.622, 1.80), (.628, 1.95), (.612, 2.08), (.575, 2.175)])); holes(car, d)
    scuttle(car, t, .73); top_glass(B, t, 'ws', 1.015, 1.332, .052, see=dash_(-1.13, -.70, .36, -.48)); top_glass(B, t, 'bw', 1.075, 1.325, .060, sheet='K', see=[([(-.1, 1.52), (.8, 1.52), (.8, 1.75), (-.1, 1.75)], '#222627')] + [(rounded([(x - .09, 1.30), (x + .09, 1.30), (x + .08, 1.44), (x - .08, 1.44)], .035, 4), '#202425') for x in (.36,)])
    t.gap(y([(.540, -.26), (.560, .1), (.555, .6), (.530, 1.0)]), .009); r, R_ = car.sp['wheel_r'], car.sp['rim']; w, c = wheel_draw('2', r, R_); spokes_face(w, c, r, R_, car.C['spokes'][0], '#c4c8cb'); return d, t, w
def saloon():
    sp = dict(L=4.50, W=1.80, H=1.44, front=-2.25, back=2.25, axle=(-1.42, 1.28), track=.779, wheel_r=.318, wheel_w=.205, rim=.222, well=.355, inner=.58, clear=.15, screen=((-1.12, .965), (-.34, 1.372)), backglass=((1.00, 1.362), (1.68, 1.030))); C = {}; z = [.15, .26, .36, .48, .62, .78, .90, 1.0, 1.10, 1.25]; dz = [.105, .045, .016, .004, .003, 0, .004, .018, .055, .14]; py = [-2.26, -1.95, -1.70, -1.42, -1.1, -.6, 0, .6, 1.05, 1.28, 1.60, 1.95, 2.26]; pw = [.77, .820, .848, .866, .880, .892, .896, .894, .886, .878, .862, .828, .775]; C['W'] = dict(z=z, y=py, x=[[p - q for q in dz] for p in pw]); ax = sp['axle']
    C['side'] = lambda Y, Z, s: sum(.013 * np.exp(-((np.hypot(Y - y, Z - .33) - .39) / .055) ** 2) for y in ax) * step(Z, .95, .75)
    C['nose'] = [(.10, -2.13), (.20, -2.195), (.30, -2.228), (.42, -2.243), (.52, -2.248), (.62, -2.240), (.70, -2.218), (.76, -2.180), (.81, -2.12), (.87, -2.00), (.97, -1.75), (1.3, -1.3)]; C['nose_bow'] = [(0, 0), (.15, .005), (.3, .020), (.5, .068), (.65, .138), (.75, .215), (.85, .36), (.95, .58)]; C['kf'] = .24; C['kb'] = .16
    C['tail'] = [(.10, 2.05), (.22, 2.155), (.32, 2.215), (.42, 2.240), (.54, 2.248), (.62, 2.238), (.69, 2.216), (.78, 2.207), (.88, 2.204), (.97, 2.202), (1.05, 2.194), (1.3, 2.15)]; C['tail_bow'] = [(0, 0), (.15, .003), (.3, .013), (.5, .046), (.65, .098), (.75, .165), (.85, .28), (.95, .46)]
    bz = crv([(-2.36, .60), (-2.23, .738), (-2.15, .782), (-2.03, .822), (-1.75, .880), (-1.45, .922), (-1.12, .968), (-.9, .985), (2.3, .985)]); drop = crv([(0, 0), (.2, .002), (.4, .006), (.55, .017), (.65, .035), (.75, .066), (.85, .11), (1.0, .21)]); deck = crv([(.9, 1.02), (1.5, 1.030), (1.75, 1.031), (1.95, 1.022), (2.10, 1.010), (2.2, 1.004), (2.4, .985)])
    C['belt'] = [(-1.4, .935), (-1.1, .945), (0, .966), (.8, .992), (1.2, 1.010), (1.6, 1.018), (2.3, 1.015)]; C['belt_w'] = [(-1.4, .76), (-1.1, .785), (-.5, .832), (0, .846), (.5, .848), (.9, .838), (1.3, .795), (1.66, .725), (2.3, .62)]; bl = crv(C['belt'])
    C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - .45 * step(Y, -2.05, -1.2))) * (1 - t) + (bl(Y) + .003) * t) * (1 - r) + (deck(Y) - .6 * drop(A)) * r)(step(Y, -1.11, -.93), step(Y, .95, 1.25)); C['kh'] = lambda y: .10 - .075 * step(y, -1.10, -.83) + .045 * step(y, 1.15, 1.6)
    C['rail'] = [(-.7, 1.235), (-.34, 1.338), (-.1, 1.368), (.2, 1.380), (.5, 1.372), (.8, 1.343), (1.05, 1.295), (1.4, 1.19), (1.8, 1.06), (2.3, 1.03)]; C['rail_w'] = [(-.7, .53), (-.34, .577), (0, .610), (.4, .625), (.8, .612), (1.1, .583), (1.5, .53), (2.3, .47)]; C['roof'] = [(-.7, 1.29), (-.34, 1.372), (-.1, 1.408), (.2, 1.434), (.45, 1.440), (.7, 1.430), (1.0, 1.390), (1.3, 1.325), (2.3, 1.10)]
    C['screen_bow'] = .17; C['screen_belly'] = -.012; C['back_bow'] = .15; C['floor'] = [(-2.4, .20), (-1.9, .165), (-1.0, .165), (1.0, .175), (1.7, .20), (2.4, .28)]; C['rear'] = (3.0, 3.1); H_ = [(-.12, .06, .850, 'paint'), (.72, .90, .872, 'paint')]
    C.update(spots=saloon_spots, dents_top=bonnet_press([(-2.2, .32), (-1.8, .42), (-1.1, .58)], (-2.15, -1.98, -1.20, -1.04), outer=.68), dents=press([('lamp', .008, .008), ('grille', .016, .008), ('mouth', .022, .010), ('fog', .014, .010), ('plate', .014, .012), ('tail', -.004, .008), ('valance', -.006, .01)], [(-2.0, .755), (-1.4, .775), (-.8, .790), (0, .806), (.8, .828), (1.5, .858), (2.1, .885)], [(-2.0, .60), (-1.2, .55), (0, .55), (1.0, .60), (2.0, .70)], .34, (-1.25, -.80, 1.3, 2.0), H_, wins=('win_f', 'win_r'), crease=.022, skirt=(-.90, .92, .315)),
        istop=lambda P, N: N[:, 2] > .66, weight=lambda P: np.where(P[:, 2] < .22, 1, 1 - .55 * np.maximum(step(P[:, 1], -1.3, -1.75), .85 * step(P[:, 1], 1.7, 2.0))), tris=(840, 200), plate='WN44 DVL', plates=((-2.252, .465, 0), (2.205, .775, 3)), mirror=(.985, -.715, 1.010, .100, .066, .125), mirror_foot=(-.745, .955), handles=H_, wipers=[((.60, .985), (.63, 1.025), (.06, 1.008)), ((-.04, .980), (-.02, 1.010), (-.52, 1.025))], fin=1.00, fin_col='paint', exhaust=(.50, 2.125, .205, .024), spokes=(star(sp['rim'], 10, 90, (5.2, 6.5), inner=.22), lambda r: -.004 - .016 * step(np.asarray(r, float), .16, .05), .028))
    return Car('pc-car-2', sp, C), C['spokes'], saloon_art, 9
# ---- pc-car-3: a boxy SUV
def suv_spots(B):
    f, S_, R = B.fr, B.sd, B.bk; st = lambda P: [S_(*p) for p in P]; return dict(
        lamp=[f(.485, .795), f(.490, .880), f(.60, .892), f(.72, .900), S_(-1.86, .908), S_(-1.76, .905), S_(-1.75, .870), S_(-1.84, .800), f(.72, .785), f(.60, .785)],
        grille=[f(0, .866), f(.450, .862), f(.458, .800), f(.405, .712), f(0, .700)], mouth=[f(0, .505), f(.45, .505), f(.505, .475), f(.465, .375), f(0, .370)], fog=[f(.585, .600), f(.745, .610), f(.765, .455), f(.61, .440)], skid=[f(0, .335), f(.37, .335), f(.43, .245), f(0, .245)],
        chin=[f(0, .545), f(.48, .545), f(.545, .415), f(.66, .405), f(.78, .415), S_(-1.70, .42), S_(-1.70, 0), f(0, 0)],
        door_f=st([(-.80, 1.07), (-.835, .97), (-.845, .80), (-.825, .60), (-.79, .45), (-.775, .25)]), door_m=st([(.295, 1.1), (.280, .98), (.270, .80), (.277, .60), (.298, .43), (.305, .25)]), door_r=st([(1.045, 1.12), (1.055, 1.0), (1.035, .88), (.985, .76), (.935, .64), (.900, .52), (.890, .40)]),
        tail=[S_(1.93, 1.095), R(.72, 1.095), R(.615, 1.080), R(.590, 1.03), R(.590, .850), R(.640, .795), S_(1.98, .790), S_(1.90, .840), S_(1.94, .96)], plate=[R(0, .965), R(.290, .965), R(.305, .815), R(0, .810)], valance=[R(0, .520), R(.52, .520), R(.60, .470), R(.72, .455), S_(1.72, .445), S_(1.72, 0), R(0, 0)], skid_b=[R(0, .365), R(.36, .365), R(.41, .275), R(0, .275)],
        win_f=[(.235, None), (.262, 1.497), (.0, 1.492), (-.19, 1.462), (-.36, 1.388), (-.54, 1.272), (-.72, 1.145), (-.77, None)], win_r=[(.325, None), (.352, 1.497), (.62, 1.497), (.90, 1.488), (.985, 1.455), (1.005, 1.30), (.990, None)], win_q=[(1.075, None), (1.095, 1.30), (1.075, 1.482), (1.35, 1.470), (1.58, 1.445), (1.655, 1.400), (1.665, 1.27), (1.60, 1.175), (1.52, None)])
def suv_art(car, B, o):
    d, t, D = sheets(car); f, S_, R = B.fr, B.sd, B.bk; SM = cars.SM; st = cars.straight; y = lambda P: [(p[0], p[1] + YT) for p in P]
    for k in ('door_f', 'door_m', 'door_r'): d.gap(o[k])
    t.gap(y([(.745, -1.00), (.775, -1.12), (.785, -1.35), (.775, -1.60), (.755, -1.78), (.725, -1.90), (.655, -1.980), (.50, -2.030), (.25, -2.056), (-.05, -2.064)])); d.gap([S_(-1.75, .87), S_(-1.735, .72), S_(-1.72, .56), S_(-1.70, .44)]); d.gap([f(0, .655), f(.42, .660), f(.60, .700), f(.75, .735), S_(-1.86, .765)], .005)
    windows(car, d, o, [[(.232, 1.08), (.328, 1.08), (.354, 1.506), (.260, 1.506)], [(.988, 1.10), (1.078, 1.10), (1.098, 1.30), (1.078, 1.49), (.982, 1.492), (1.008, 1.30)]], (.10, .82))
    # the face: square lamps joined by a dark grille with two bright bars, black all along the bottom, a silver plate under its chin
    d.poly(o['chin'], BLACK, .30); lampbase(D, o['lamp']); spotlamp(D, *f(.565, .842), .038, 'eye'); spotlamp(D, *f(.665, .846), .038, 'eye'); D.poly([S_(-1.90, .885), S_(-1.79, .893), S_(-1.79, .872), S_(-1.88, .820)], '#b08a5e', .8, 1, h=.6); D.line([f(.503, .872), f(.500, .805), f(.60, .797), f(.72, .797), S_(-1.86, .812)], .011, '#eef2f4', .8, 1, .72, smooth=False)
    d.poly(o['grille'], 'url(#hc)', .4, h=.25, rim=(.012, '#0c0d0e', .7)); [(d.line([f(0, z), f(x, z)], .026, '#a4a8ab', .80, 1, .85, smooth=False), d.line([f(0, z + .008), f(x, z + .008)], .007, '#dfe3e5', .85, 1, .9, smooth=False)) for z, x in ((.828, .445), (.768, .432))]
    d.poly(o['mouth'], 'url(#hc)', .4, h=.2, rim=(.010, '#0c0d0e', .6)); d.line([f(0, .440), f(.48, .440)], .020, '#1d1e20', .4, 0, .8, smooth=False); d.poly(o['fog'], '#0c0d0e', .4, h=.3, rim=(.012, '#26282a', .8)); spotlamp(d, *f(.675, .528), .042); d.line([f(.61, .580), f(.735, .588)], .008, '#e8edf0', .8, 1, .8, smooth=False); d.poly(o['skid'], '#9b9fa2', .55, 1, h=.7, rim=(.004, '#3a3c3e', .4)); [d.line([f(x, .318), f(x + .012, .262)], .012, '#2b2d2f', .3, 0, .3, smooth=False) for x in (.09, .19, .29)]
    for x in (.33, .70): d.line([f(x, .625), (f(x, .625)[0] + 1e-5, .625)], .018, '#c9c9c8', .8, 0, .42)
    # black round its bottom edge and its arches
    for q, c, r in ((st(v), car.sp['wheel_r'] + .01, car.sp['well'] + .052) for v in car.sp['axle']): d.poly([(q - r - .004, 0)] + [(q - math.cos(u) * r, c + math.sin(u) * r) for u in np.linspace(0, math.pi, 28)] + [(q + r + .004, 0)], BLACK, .30, h=.75, rim=(.003, '#0a0a0b', .4))
    d.poly([(st(-.90), .400), (st(.92), .400), (st(.92), 0), (st(-.90), 0)], BLACK, .30); d.line([(st(-.78), .395), (st(.80), .395)], .006, '#0a0a0b', .3, 0, .3, smooth=False); d.line([(st(-.70), .470), (st(.80), .480)], .030, BLACK, .30, 0, .85); d.poly([(-.1, .22), (SM + .1, .22), (SM + .1, 0), (-.1, 0)], BLACK, .30); d.gap(rounded([S_(1.43, 1.030), S_(1.60, 1.020), S_(1.60, .890), S_(1.44, .890)], .03, 4), .0045, smooth=False, close=True)
    # the tail: tall lamps, the back window, the plate high up, a black bumper
    K = [R(0, 1.170), R(.52, 1.175), R(.605, 1.215), R(.560, 1.435), R(0, 1.445)]; d.line([R(0, 1.455), R(.56, 1.446)], .022, '#0a0a0b', .4, 0, .4, smooth=False); glass(d, 'wb', rounded(K, [0, .03, .05, .05, 0], 4), [([R(0, 1.1), R(.7, 1.1), R(.7, 1.27), R(0, 1.27)], '#222627')] + [(rounded([R(x + .09, 1.20), R(x - .09, 1.20), R(x - .08, 1.34), R(x + .08, 1.34)], .03, 3), '#202425') for x in (.32,)], hi=.10); d.line([R(0, 1.500), R(.15, 1.500)], .013, '#5d1012', .82, 1, .6, smooth=False)
    redlamp(d, o['tail'], [S_(1.96, 1.065), R(.70, 1.065), R(.625, 1.045), R(.625, .87)], [([S_(1.99, .965), R(.70, .965), R(.625, .962), R(.625, .905), S_(1.97, .905)], '#d9cfc8'), ([S_(1.99, .890), R(.72, .890), R(.63, .885), R(.650, .840), S_(1.96, .838)], '#b07a35')], k=(.86, .92)); d.gap([R(.600, 1.49), R(.640, 1.36), R(.655, 1.22), R(.655, 1.10)]); d.gap([R(.600, .795), R(.575, .70), R(.54, .610), R(.47, .580), R(.3, .572), R(0, .570)])
    d.poly(o['plate'], '#d2d2d1', PG, h=.5, rim=(.004, '#8f8f8e', .4)); d.line([R(0, .985), R(.33, .985)], .030, '#141516', .5, 0, .9, smooth=False); d.poly(o['valance'], BLACK, .30, h=.6); d.poly(o['skid_b'], '#9b9fa2', .55, 1, h=.7, rim=(.004, '#3a3c3e', .4)); d.poly(rounded([R(.80, .500), R(.64, .492), R(.64, .462), R(.80, .470)], .008), '#7e1013', .7, 1, h=.7, rim=(.003, '#230304', .4)); holes(car, d, '#1d1e20')
    scuttle(car, t, .78); top_glass(B, t, 'ws', 1.145, 1.512, .055, see=dash_(-1.06, -.62, .38, -.48)); t.gap(y([(.600, -.28), (.625, .1), (.63, .8), (.610, 1.5), (.585, 1.82)]), .012); t.gap(y([(-.05, 1.865), (.3, 1.855), (.57, 1.835)]), .006); t.gap(rounded(y([(-.6, .02), (.42, .02), (.42, .62), (-.6, .62)]), .06, 4), .008, smooth=False, close=True); t.poly(rounded(y([(-.6, .03), (.41, .03), (.41, .61), (-.6, .61)]), .055, 4), '#25292b', .86, 1)
    r, R_ = car.sp['wheel_r'], car.sp['rim']; w, c = wheel_draw('3', r, R_); spokes_face(w, c, r, R_, car.C['spokes'][0], '#a5a9ac'); return d, t, w
def suv():
    sp = dict(L=4.34, W=1.86, H=1.625, front=-2.17, back=2.17, axle=(-1.30, 1.31), track=.800, wheel_r=.350, wheel_w=.220, rim=.232, well=.393, inner=.58, clear=.21, screen=((-1.05, 1.090), (-.36, 1.553)), backglass=((1.915, 1.520), (2.060, 1.150))); C = {}; z = [.20, .31, .42, .55, .70, .86, .98, 1.09, 1.19, 1.35]; dz = [.085, .032, .010, .002, .003, 0, .003, .012, .040, .11]; py = [-2.18, -1.95, -1.70, -1.30, -1.0, -.5, 0, .5, 1.0, 1.31, 1.60, 1.90, 2.18]; pw = [.835, .870, .894, .908, .912, .918, .920, .918, .914, .908, .895, .866, .815]; C['W'] = dict(z=z, y=py, x=[[p - q for q in dz] for p in pw]); ax = sp['axle']
    C['side'] = lambda Y, Z, s: sum(.020 * step(np.hypot(Y - y, Z - .36), .475, .435) for y in ax) * step(Z, .95, .80) + .012 * step(Z, .425, .395) * step(np.abs(Y), 1.7, 1.6)
    C['nose'] = [(.14, -2.02), (.24, -2.10), (.34, -2.142), (.46, -2.160), (.60, -2.168), (.72, -2.165), (.82, -2.150), (.89, -2.120), (.95, -2.065), (1.01, -1.96), (1.12, -1.70), (1.4, -1.3)]; C['nose_bow'] = [(0, 0), (.15, .004), (.3, .015), (.5, .046), (.65, .092), (.75, .145), (.85, .235), (.95, .39)]; C['kf'] = .20; C['kb'] = .13
    C['tail'] = [(.14, 1.98), (.25, 2.07), (.35, 2.125), (.46, 2.155), (.58, 2.166), (.66, 2.155), (.76, 2.135), (.92, 2.128), (1.04, 2.105), (1.14, 2.068), (1.5, 1.95)]; C['tail_bow'] = [(0, 0), (.15, .003), (.3, .010), (.5, .032), (.65, .066), (.75, .108), (.85, .185), (.95, .32)]
    bz = crv([(-2.3, .72), (-2.16, .875), (-2.08, .925), (-1.95, .965), (-1.7, 1.005), (-1.4, 1.045), (-1.05, 1.088), (-.85, 1.10), (2.3, 1.10)]); drop = crv([(0, 0), (.3, .002), (.5, .006), (.65, .016), (.75, .034), (.82, .062), (.90, .105), (1.0, .17)]); C['belt'] = [(-1.3, 1.045), (-1.0, 1.058), (0, 1.078), (.8, 1.098), (1.4, 1.115), (2.3, 1.14)]; C['belt_w'] = [(-1.3, .80), (-1.0, .828), (-.5, .866), (0, .880), (.5, .882), (1.0, .874), (1.5, .856), (2.0, .80), (2.3, .75)]; bl = crv(C['belt'])
    C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A)) * (1 - t) + (bl(Y) + .003) * t) * (1 - r) + (1.14 - .02 * A) * r)(step(Y, -1.04, -.86), step(Y, 1.30, 1.45)); C['kh'] = lambda y: .085 - .060 * step(y, -1.03, -.78) + .02 * step(y, 1.3, 1.5)
    C['rail'] = [(-.7, 1.425), (-.36, 1.512), (-.1, 1.543), (.3, 1.557), (.8, 1.558), (1.3, 1.545), (1.7, 1.520), (2.3, 1.47)]; C['rail_w'] = [(-.7, .60), (-.36, .650), (0, .688), (.5, .705), (1.0, .700), (1.5, .680), (1.9, .648), (2.3, .61)]; C['roof'] = [(-.7, 1.475), (-.36, 1.553), (-.15, 1.583), (.2, 1.603), (.7, 1.608), (1.2, 1.598), (1.6, 1.575), (1.9, 1.545), (2.3, 1.50)]
    C['screen_bow'] = .13; C['screen_belly'] = -.012; C['back_bow'] = .13; C['spoiler'] = lambda A, Z: .06 * step(Z, 1.455, 1.500); C['floor'] = [(-2.3, .27), (-1.8, .225), (-.9, .215), (.9, .215), (1.7, .24), (2.3, .31)]; C['rear'] = (1.10, 1.40); H_ = [(.0, .19, .965, 'black'), (.72, .91, .985, 'black')]
    C.update(spots=suv_spots, dents_top=bonnet_press([(-2.1, .40), (-1.6, .50), (-1.05, .62)], (-2.06, -1.92, -1.15, -.98), k=.013, outer=.72), dents=press([('lamp', .008, .008), ('grille', .018, .008), ('mouth', .024, .010), ('fog', .016, .010), ('plate', .014, .012), ('tail', -.005, .008), ('skid', -.010, .010), ('skid_b', -.010, .010)], [(-1.9, .895), (-.9, .900), (0, .912), (.9, .930), (1.8, .955)], [(-1.9, .72), (-.9, .68), (0, .67), (.9, .69), (1.9, .78)], .46, (-1.95, -1.70, 1.75, 2.0), H_, crease=.018),
        istop=lambda P, N: (N[:, 2] > .66) & ((P[:, 1] < 1.80) | (P[:, 2] > 1.49)), weight=lambda P: np.where(P[:, 2] < .27, 1, 1 - .55 * np.maximum(step(P[:, 1], -1.2, -1.65), .7 * step(P[:, 1], 1.65, 1.9))), tris=(815, 195), plate='JG83 TRE', plates=((-2.176, .600, 0), (2.128, .890, 3)), mirror=(1.010, -.615, 1.150, .108, .082, .130), mirror_foot=(-.650, 1.060), mirror_col='#141516', handles=H_, wipers=[((.62, 1.115), (.65, 1.155), (.07, 1.140)), ((-.04, 1.110), (-.02, 1.140), (-.54, 1.160))], rear_wiper=[(0, 1.155), (-.15, 1.195), (-.33, 1.215)], fin=1.55, exhaust=(.55, 2.030, .270, .026), rails=[dict(y0=-.16, y1=1.62, up=.040, inn=.055, col='black')], spokes=(star(sp['rim'], 5, 90, (17, 13), inner=.22), lambda r: -.004 - .018 * step(np.asarray(r, float), .16, .05), .034))
    return Car('pc-car-3', sp, C), C['spokes'], suv_art, 0

# ---- pc-car-4: a little round city car
def city_spots(B):
    f, S_, R = B.fr, B.sd, B.bk; st = lambda P: [S_(*p) for p in P]; c0 = np.array(f(.560, .748)); egg = [tuple(c0 + (math.cos(q) * .112 + math.sin(q) * .030, math.sin(q) * .080 + math.cos(q) * .014)) for q in np.arange(24) / 24 * TAU]; return dict(
        lamp=egg, eye=[tuple(c0)], slot=[f(0, .722), f(.27, .722), f(.315, .702), f(.27, .678), f(0, .674)], mouth=[f(0, .490), f(.345, .490), f(.405, .455), f(.35, .325), f(0, .315)], fog=[tuple(np.array(f(.585, .430)) + (math.cos(q) * .062, math.sin(q) * .055)) for q in np.arange(18) / 18 * TAU],
        chin=[f(0, .300), f(.36, .305), f(.52, .300), f(.66, .295), S_(-1.52, .285), S_(-1.52, 0), f(0, 0)],
        door_f=st([(-.76, .985), (-.790, .90), (-.797, .74), (-.777, .56), (-.745, .40), (-.730, .20)]), door_m=st([(.200, 1.0), (.186, .90), (.177, .74), (.184, .55), (.204, .38), (.210, .20)]), door_r=st([(.955, 1.03), (.965, .93), (.940, .81), (.893, .69), (.853, .57), (.828, .46), (.820, .36)]),
        tail=[S_(1.455, 1.075), R(.600, 1.075), R(.515, 1.045), R(.490, .98), R(.500, .820), R(.565, .765), S_(1.565, .760), S_(1.50, .82), S_(1.47, .95)], plate=[R(0, .905), R(.285, .905), R(.300, .765), R(0, .760)], valance=[R(0, .350), R(.44, .350), R(.56, .33), S_(1.53, .30), S_(1.53, 0), R(0, 0)],
        win_f=[(.140, None), (.172, 1.387), (-.04, 1.380), (-.21, 1.345), (-.37, 1.268), (-.54, 1.155), (-.70, 1.045), (-.74, None)], win_r=[(.232, None), (.264, 1.387), (.50, 1.385), (.70, 1.365), (.830, 1.325), (.885, 1.235), (.890, 1.13), (.870, None)], win_q=[(.965, None), (.975, 1.13), (.965, 1.255), (1.08, 1.220), (1.165, 1.155), (1.18, None)])
def city_art(car, B, o):
    d, t, D = sheets(car); f, S_, R = B.fr, B.sd, B.bk; SM = cars.SM; st = cars.straight; y = lambda P: [(p[0], p[1] + YT) for p in P]
    for k in ('door_f', 'door_m', 'door_r'): d.gap(o[k])
    t.gap(y([(.610, -.97), (.640, -1.08), (.645, -1.22), (.628, -1.36), (.590, -1.49), (.52, -1.590), (.40, -1.655), (.2, -1.695), (-.05, -1.705)])); d.gap([S_(-1.545, .69), S_(-1.525, .58), S_(-1.52, .50)]); d.gap([f(0, .632), f(.33, .632), f(.52, .640)], .005)
    windows(car, d, o, [[(.142, 1.00), (.234, 1.0), (.266, 1.395), (.174, 1.395)], [(.872, 1.03), (.965, 1.03), (.977, 1.13), (.967, 1.258), (.885, 1.262), (.893, 1.13)]], (.03, .68))
    # the face: big round eyes, a slim smile over the plate, a small mouth
    P = o['lamp']; c0 = np.array(P).mean(0); k = lambda a: [tuple(c0 + (np.array(p) - c0) * a) for p in P]; D.poly(P, '#1b1d1f', .82, rim=(.006, '#050506', .2)); D.poly(k(.94), '#c3c8cb', .85, 1, .75); D.poly(k(.82), '#53585b', .82, 1, .42); spotlamp(D, c0[0] - .012, c0[1] + .004, .052, 'bowl'); D.poly([tuple(c0 + (.066 + math.cos(q) * .020, .012 + math.sin(q) * .028)) for q in np.arange(12) / 12 * TAU], '#b08a5e', .8, 1, h=.6)
    d.poly(o['chin'], BLACK, .30); d.poly(o['slot'], '#070708', .5, h=.3, rim=(.008, '#c9cdd0', .85)); d.line([f(0, .698), f(.285, .700)], .009, '#c9cdd0', .85, 1, .9, smooth=False); G = o['slot']; d.line([(-.05, .722)] + G[1:4] + [(-.05, .674)], .008, '#d2d6d8', .88, 1, .9, smooth=False)
    d.poly(o['mouth'], 'url(#hc)', .4, h=.2, rim=(.012, '#101112', .6)); d.line([f(0, .405), f(.375, .405)], .020, '#1a1b1d', .4, 0, .8, smooth=False); d.poly(o['fog'], '#0b0b0c', .4, h=.3, rim=(.006, '#1c1d1f', .7)); spotlamp(d, *f(.585, .430), .036)
    d.poly([(st(-.84), .215), (st(.86), .215), (st(.86), 0), (st(-.84), 0)], BLACK, .30); d.poly([(-.1, .185), (SM + .1, .185), (SM + .1, 0), (-.1, 0)], BLACK, .30); d.line([(st(-.70), .520), (st(-.2), .530), (st(.4), .545), (st(.80), .565)], .040, BLACK, .30, 0, .9); d.gap(rounded([S_(1.27, .960), S_(1.42, .945), S_(1.42, .825), S_(1.28, .825)], .03, 4), .0045, smooth=False, close=True)
    # the tail: tall lamps at the corners, the back window, the plate on the hatch
    K = [R(0, 1.085), R(.38, 1.090), R(.440, 1.120), R(.405, 1.325), R(0, 1.335)]; d.line([R(0, 1.344), R(.40, 1.334)], .020, '#0a0a0b', .4, 0, .4, smooth=False); glass(d, 'wb', rounded(K, [0, .03, .05, .05, 0], 4), [([R(0, 1.0), R(.6, 1.0), R(.6, 1.17), R(0, 1.17)], '#222627')] + [(rounded([R(x + .08, 1.12), R(x - .08, 1.12), R(x - .07, 1.24), R(x + .07, 1.24)], .03, 3), '#202425') for x in (.26,)], hi=.10); d.line([R(0, 1.382), R(.11, 1.382)], .012, '#5d1012', .82, 1, .6, smooth=False)
    redlamp(d, o['tail'], [S_(1.49, 1.045), R(.60, 1.045), R(.530, 1.015), R(.522, .84)], [([S_(1.56, .945), R(.60, .945), R(.528, .942), R(.528, .890), S_(1.56, .888)], '#d9cfc8'), ([S_(1.56, .875), R(.60, .875), R(.530, .870), R(.555, .815), S_(1.57, .812)], '#b07a35')], k=(.86, .92)); d.gap([R(.445, 1.37), R(.478, 1.24), R(.490, 1.12), R(.480, 1.04), R(.470, .90), R(.468, .76), R(.455, .665), R(.40, .615), R(.25, .606), R(0, .604)])
    d.poly(o['plate'], '#d2d2d1', PG, h=.5, rim=(.004, '#8f8f8e', .4)); d.line([R(0, .922), R(.17, .922)], .018, '#141516', .5, 0, .9, smooth=False); d.poly(o['valance'], BLACK, .30); d.poly(rounded([R(.62, .425), R(.49, .430), R(.49, .402), R(.62, .397)], .008), '#7e1013', .7, 1, h=.7, rim=(.003, '#230304', .4)); d.gap([S_(1.565, .76), S_(1.52, .66), S_(1.515, .56)]); d.gap([S_(1.58, .560), R(.60, .555), R(.42, .558), R(0, .558)], .0045); holes(car, d)
    scuttle(car, t, .63); top_glass(B, t, 'ws', 1.045, 1.392, .050, see=dash_(-1.04, -.62, .32, -.46)); t.gap(y([(.505, -.22), (.525, .1), (.522, .7), (.495, 1.15), (.465, 1.40)]), .009); t.gap(y([(-.05, 1.430), (.25, 1.420), (.45, 1.405)]), .006)
    r, R_ = car.sp['wheel_r'], car.sp['rim']; w, c = wheel_draw('4', r, R_); spokes_face(w, c, r, R_, car.C['spokes'][0], '#aeb2b5', .55, nuts=0, cap='#bfc3c6'); return d, t, w
def city():
    sp = dict(L=3.54, W=1.63, H=1.495, front=-1.77, back=1.77, axle=(-1.165, 1.195), track=.708, wheel_r=.283, wheel_w=.170, rim=.188, well=.318, inner=.53, clear=.16, screen=((-1.02, .985), (-.32, 1.428)), backglass=((1.49, 1.385), (1.655, 1.045))); C = {}; z = [.15, .26, .36, .48, .62, .78, .92, 1.02, 1.12, 1.30]; dz = [.10, .040, .014, .003, .002, 0, .004, .014, .046, .13]; py = [-1.78, -1.55, -1.35, -1.165, -.9, -.5, 0, .5, .9, 1.195, 1.40, 1.60, 1.78]; pw = [.710, .752, .778, .792, .802, .809, .812, .810, .803, .792, .772, .733, .67]; C['W'] = dict(z=z, y=py, x=[[p - q for q in dz] for p in pw]); ax = sp['axle']
    C['side'] = lambda Y, Z, s: sum(.015 * np.exp(-((np.hypot(Y - y, Z - .293) - .350) / .055) ** 2) for y in ax) * step(Z, .90, .72)
    C['nose'] = [(.10, -1.65), (.20, -1.715), (.30, -1.748), (.42, -1.763), (.54, -1.767), (.64, -1.757), (.72, -1.732), (.79, -1.692), (.85, -1.632), (.92, -1.52), (1.02, -1.30), (1.3, -.95)]; C['nose_bow'] = [(0, 0), (.15, .006), (.3, .025), (.45, .064), (.55, .105), (.65, .168), (.75, .275), (.85, .46)]; C['kf'] = .23; C['kb'] = .15
    C['tail'] = [(.10, 1.60), (.22, 1.692), (.32, 1.738), (.42, 1.758), (.54, 1.765), (.62, 1.755), (.70, 1.735), (.84, 1.722), (.95, 1.698), (1.05, 1.660), (1.3, 1.58)]; C['tail_bow'] = [(0, 0), (.15, .003), (.3, .014), (.45, .037), (.55, .062), (.65, .105), (.75, .185), (.85, .34)]
    bz = crv([(-1.9, .60), (-1.76, .772), (-1.69, .830), (-1.57, .882), (-1.35, .935), (-1.15, .965), (-1.02, .988), (-.85, 1.0), (2.0, 1.0)]); drop = crv([(0, 0), (.2, .003), (.4, .012), (.5, .024), (.6, .046), (.7, .084), (.8, .14), (1.0, .28)]); C['belt'] = [(-1.2, .955), (-.95, .962), (0, .985), (.6, 1.008), (1.2, 1.050), (1.9, 1.10)]; C['belt_w'] = [(-1.2, .69), (-.95, .715), (-.5, .755), (0, .770), (.5, .772), (.9, .764), (1.25, .740), (1.5, .69), (1.9, .60)]; bl = crv(C['belt'])
    C['bonnet'] = lambda A, Y: (lambda t, r: ((bz(Y) - drop(A) * (1 - .45 * step(Y, -1.55, -1.05))) * (1 - t) + (bl(Y) + .003) * t) * (1 - r) + (1.045 - .02 * A) * r)(step(Y, -1.01, -.83), step(Y, 1.05, 1.20)); C['kh'] = lambda y: .10 - .075 * step(y, -1.0, -.74) + .02 * step(y, 1.05, 1.25)
    C['rail'] = [(-.65, 1.315), (-.32, 1.395), (-.1, 1.427), (.2, 1.443), (.6, 1.443), (1.0, 1.424), (1.4, 1.370), (1.9, 1.27)]; C['rail_w'] = [(-.65, .52), (-.32, .556), (0, .586), (.4, .600), (.8, .594), (1.2, .570), (1.5, .535), (1.9, .47)]; C['roof'] = [(-.65, 1.35), (-.32, 1.428), (-.12, 1.462), (.15, 1.487), (.5, 1.495), (.9, 1.483), (1.2, 1.456), (1.5, 1.405), (1.9, 1.31)]
    C['screen_bow'] = .17; C['screen_belly'] = -.012; C['back_bow'] = .15; C['spoiler'] = lambda A, Z: .045 * step(Z, 1.342, 1.385); C['floor'] = [(-2.0, .21), (-1.6, .175), (-.85, .170), (.85, .175), (1.5, .205), (2.0, .28)]; C['rear'] = (.96, 1.18); H_ = [(-.09, .08, .872, 'black'), (.64, .81, .895, 'black')]
    C.update(spots=city_spots, dents_top=bonnet_press([(-1.75, .28), (-1.4, .36), (-1.0, .46)], (-1.68, -1.52, -1.08, -.94), k=.008, outer=.56), dents=press([('slot', .014, .008), ('mouth', .022, .010), ('fog', .012, .010), ('plate', .013, .012), ('tail', -.005, .008), ('lamp', -.004, .008)], [(-1.5, .80), (-.8, .800), (0, .815), (.7, .845), (1.5, .90)], [(-1.5, .62), (-.8, .57), (0, .57), (.7, .60), (1.5, .70)], .34, (-1.0, -.60, .95, 1.5), H_, crease=.020, skirt=(-.80, .84, .330)),
        istop=lambda P, N: (N[:, 2] > .66) & ((P[:, 1] < 1.42) | (P[:, 2] > 1.378)), weight=lambda P: np.where(P[:, 2] < .22, 1, 1 - .55 * np.maximum(step(P[:, 1], -1.05, -1.4), .7 * step(P[:, 1], 1.3, 1.55))), tris=(830, 205), plate='LC91 MXY', plates=((-1.772, .570, 0), (1.729, .835, 5)), mirror=(.895, -.590, 1.040, .094, .072, .115), mirror_foot=(-.620, .960), mirror_col='#141516', handles=H_, wipers=[((.52, 1.010), (.55, 1.050), (.05, 1.035)), ((-.04, 1.005), (-.02, 1.035), (-.44, 1.050))], rear_wiper=[(0, 1.070), (-.12, 1.105), (-.26, 1.125)], aerial=(-.18, .20, .15), exhaust=(.40, 1.660, .205, .020), spokes=(star(sp['rim'], 7, 90, (14, 13), inner=.22), lambda r: -.002 - .010 * step(np.asarray(r, float), .13, .04) + .010 * step(np.asarray(r, float), .12, .05), .014))
    return Car('pc-car-4', sp, C), C['spokes'], city_art, 0
# ---- pc-reindeer: felt antlers clipped on the front windows of pc-car-1, and a red nose on its grille
def reindeer():
    B = hatch()[0].B.bare; n = 128; g = np.random.default_rng(3); T = Tris(); fuzz = gaussian_filter(g.normal(size=(n, n)), .7) * 1.4 + gaussian_filter(g.normal(size=(n, n)), 4) * 6; lin = lambda c: np.array(rgb(c)[:3]); y, x = np.mgrid[0:n, 0:n] / n
    # .. the picture: brown felt (across: round an antler; down: from its tip to its foot), red felt, black plastic
    c = np.where((x < .5)[..., None], lin('#7d4d2a') * (1.12 - .42 * step(y, .35, 1.0))[..., None], np.where((y < .75)[..., None], lin('#b3161c') * (1.10 - .45 * step(y, .25, .72))[..., None], lin('#121314'))); c = c * (1 + fuzz * .10 * ((x < .5) | (y < .75)))[..., None]; st_ = (x < .5) & (np.abs(x - .125) < .010) & ((y * 26) % 1 < .6); c[st_] = lin('#c79a6a'); gu, gv = np.gradient(fuzz, axis=1), np.gradient(fuzz, axis=0); k = .16 * ((x < .5) | (y < .75)); nn = unit(np.dstack([-gu * k, -gv * k, 1 + 0 * k])); gl = np.where((x >= .5) & (y >= .75), .5, .10) * .45
    c = np.clip(c, 0, 1); c = np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); out = os.path.join(WORK, 'out', 'pc-reindeer'); [Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1')).save(out + e) for a, e in ((c, '_c.png'), (np.dstack([nn[..., 0] * .5 + .5, nn[..., 1] * .5 + .5, gl]), '_n.png'))]
    def horn(P, R, side, v0, v1):
        """a stuffed felt branch: P its middle, R how thick; flatter front to back, its tip rounded off"""
        P = np.array(P, float); m = len(P); a = np.arange(side + 1) / side * TAU + .4; V, N, U_ = [], [], []
        for i in range(m): d = unit(P[min(i + 1, m - 1)] - P[max(i - 1, 0)]); e = unit(np.cross([0, 1., 0], d)); o = np.outer(np.cos(a), e) + np.outer(np.sin(a), [0, .62, 0]); V.append(P[i] + o * R[i]); N.append(unit(np.outer(np.cos(a), e) * .62 + np.outer(np.sin(a), [0, 1., 0]) + (d * .9 if i == m - 1 else 0))); U_.append(np.c_[.02 + .46 * np.arange(side + 1) / side, np.full(side + 1, v0 + (v1 - v0) * i / (m - 1))])
        d = unit(P[-1] - P[-2]); V.append((P[-1] + d * R[-1] * .75)[None]); N.append(d[None]); U_.append(np.array([[.25, max(v1 - .03, .01)]])); w = side + 1; F = [q for i in range(m - 1) for k in range(side) for q in ([i * w + k, i * w + k + 1, (i + 1) * w + k + 1], [i * w + k, (i + 1) * w + k + 1, (i + 1) * w + k])] + [[(m - 1) * w + k, (m - 1) * w + k + 1, m * w] for k in range(side)]; V, N, U_ = (np.concatenate(q) for q in (V, N, U_)); f = F[0]
        if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]]) @ N[f[0]] < 0: F = [q[::-1] for q in F]
        T.mesh(V, F, U_, N)
    p = B.side(.03, 1.352); o = p + (.004, 0, .004); at = lambda *q: o + np.array(q); horn([at(0, 0, -.01), at(.025, .0, .10), at(.085, .012, .215), at(.125, .03, .33), at(.105, .05, .435)], [.024, .031, .029, .025, .019], 5, .98, .02); horn([at(.045, .004, .135), at(.135, -.02, .185), at(.165, -.03, .255)], [.024, .022, .017], 4, .70, .10); horn([at(.090, .015, .235), at(.020, .01, .320), at(.005, .0, .385)], [.022, .020, .015], 4, .60, .08); horn([at(.122, .028, .315), at(.195, .02, .365), at(.215, .015, .425)], [.021, .019, .015], 4, .50, .06)
    q = np.array([[-.012, -.034, -.055], [.012, -.034, -.055], [.014, -.034, .016], [-.014, -.034, .016]]); V = np.concatenate([q, q * (1, -1, 1)]) + p + (.006, 0, 0); F = [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7]]; T.mesh(V, F, (.75, .88), None, True); A = T.both()
    # .. the nose: a felt ball, tied on in front of the grille
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1.0); D = np.array([v.co[:] for v in b.verts]); F = [[v.index for v in f.verts] for f in b.faces]; b.free(); r = .088; y0 = float(B.F(np.array([0.]), np.array([.715]))[0]); A.mesh(D * (r, r * .82, r) + (0, y0 - .028, .722), F, np.c_[.75 + D[:, 0] * .22, .375 - D[:, 2] * .34], D * (1, 1 / .82, 1)); pack_shape('pc-reindeer', A, n)
CARS_ = {'pc-car-1': hatch, 'pc-car-2': saloon, 'pc-car-3': suv, 'pc-car-4': city}


if __name__ == '__main__':
    import fcntl
    os.nice(5); q = open(os.path.join(WORK, 'slotpc'), 'w'); fcntl.flock(q, fcntl.LOCK_EX)      # (a queue of its own: one car at a time)
    if len(sys.argv) < 2 or 'pc-reindeer' in sys.argv: reindeer()
    for i in [a for a in sys.argv[1:] if a in CARS_] or (list(CARS_) if len(sys.argv) < 2 else []): bpy.ops.wm.read_factory_settings(use_empty=True); car, *k = CARS_[i](); finish_car(car, *k[:2], steer=k[2])
