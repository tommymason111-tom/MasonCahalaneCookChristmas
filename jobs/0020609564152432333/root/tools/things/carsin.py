# THE INSIDES OF THE FAMILY'S THREE CARS, and their steering wheels: Nan's Captur, Karen's EcoSport, Jimmy's Juke. You sit in them and drive, so
# what counts is what's seen from carspec's `eye`: every piece here is either light enough to be used as it is (sheets, lofts, plates) or a cushion with
# a light twin; the grain, seams, stitches, slats' shadows, writing and screens are all in the picture.
#
#   run.sh carsin.py captur-in            the real thing            run.sh carsin.py -e captur-in      only looks at it from the driver's seat (nothing baked)
#
# Places are carspec's: the driver's on -x, the front is -y. A Fr() is a little desk stood anywhere, facing the driver: a goes the way you'd read, b up, c out at you.
from base import *
import base, inspect
from carspec import CARS

CAB = (0.0, 0.25, 0.95)      # (about the middle of the cabin: sheets are turned to face it)


# ================================================================ shapes
def sm(x, a, b): t = np.clip((np.asarray(x, 'f8') - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lerp(a, b, t): return np.asarray(a, 'f8') * (1 - t) + np.asarray(b, 'f8') * t
def turn(o, to=None, away=None):
    """every face of a sheet turned to look at `to` (or away from `away`), going by most of it"""
    me = o.data; s = 0
    for p in me.polygons: d = (Vector(to) - p.center) if to is not None else (p.center - Vector(away)); s += p.area * p.normal.dot(d.normalized())
    if s < 0: me.flip_normals(); me.update()
    return o
def sheet(name, G, m, mi=None, hole=None, to=CAB, uv=None, smooth=40, closed=False):
    """a sheet through a grid of points G [across][along]; mi(i, j): which of the materials m; hole(i, j): leave that square out. Its uv is in metres"""
    G = np.asarray(G, 'f8'); a, b = G.shape[:2]; F, MI, U = [], [], []
    du = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=2).mean(1))]; dv = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=1), axis=2).mean(0))]
    for i in range(a if closed else a - 1):
        for j in range(b - 1):
            if hole and hole(i, j): continue
            q = [(i, j), ((i + 1) % a, j), ((i + 1) % a, j + 1), (i, j + 1)]; F.append([x * b + y for x, y in q]); MI.append(mi(i, j) if mi else 0); U += [uv[x][y] if uv is not None else (du[x], dv[y]) for x, y in q]
    o = mesh(name, G.reshape(-1, 3), F, m, None, U); o.data.polygons.foreach_set('material_index', MI); shade(o, smooth); turn(o, to); return same(o)
def loft(name, rings, m, caps=(True, True), mi=None, smooth=40, away=None, uvw=None):
    """a skin over closed rings of points, one after another (all with as many points). caps: its two ends filled in. uvw(P) -> its picture's u, v"""
    R = [np.asarray(r, 'f8') for r in rings]; n = len(R[0]); P = np.concatenate(R); F, MI = [], []
    for k in range(len(R) - 1):
        for i in range(n): F.append((k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i)); MI.append(mi(k, i) if mi else 0)
    if caps[0]: F.append(tuple(range(n))[::-1]); MI.append(mi(-1, 0) if mi else 0)
    if caps[1]: F.append(tuple((len(R) - 1) * n + i for i in range(n))); MI.append(mi(len(R), 0) if mi else 0)
    if uvw: q = uvw(P); U = [tuple(q[i]) for f in F for i in f]
    else: U = [(P[i][0], P[i][2]) for f in F for i in f]
    o = mesh(name, P, F, m, None, U); o.data.polygons.foreach_set('material_index', MI); shade(o, smooth); turn(o, away=away if away is not None else P.mean(0)); return same(o)
def rr(w, h, r=0.0, n=2):
    """a rectangle with round corners, as (a, b) points, the way round that faces you"""
    if r <= 0: return np.array([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)])
    r = min(r, w / 2 - 1e-5, h / 2 - 1e-5); o = []
    for cx, cy, a0 in ((w / 2 - r, -h / 2 + r, -90), (w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180)): o += [(cx + math.cos(math.radians(a0 + 90 * i / n)) * r, cy + math.sin(math.radians(a0 + 90 * i / n)) * r) for i in range(n + 1)]
    return np.array(o)
def circ(r, n=20, k=1.0, a0=0.0): t = np.arange(n) / n * TAU + a0; return np.c_[np.cos(t) * r, np.sin(t) * r * k]
class Fr:
    """a place facing the driver: at, leaning back `tilt` degrees, turned `yaw` degrees towards the driver's side (-x). yaw 90: faces -x (the passenger's door), -90: +x (the driver's); tilt 90: faces up"""
    def __init__(s, at, tilt=0.0, yaw=0.0, roll=0.0):
        t, w = math.radians(tilt), math.radians(yaw); s.at = np.array(at, 'f8'); s.n = np.array([-math.sin(w) * math.cos(t), math.cos(w) * math.cos(t), math.sin(t)]); s.u = np.array([math.sin(w) * math.sin(t), -math.cos(w) * math.sin(t), math.cos(t)]); s.r = np.cross(s.u, s.n)
        if roll: k = math.radians(roll); s.r, s.u = s.r * math.cos(k) + s.u * math.sin(k), s.u * math.cos(k) - s.r * math.sin(k)
    def P(s, ab, c=0.0): ab = np.atleast_2d(np.asarray(ab, 'f8')); return s.at + ab[:, :1] * s.r + ab[:, 1:2] * s.u + np.broadcast_to(np.asarray(c, 'f8'), (len(ab),))[:, None] * s.n
    def to(s, a=0.0, b=0.0, c=0.0): q = object.__new__(Fr); q.at = s.P([(a, b)], c)[0]; q.n, q.u, q.r = s.n, s.u, s.r; return q
    def ab(s, P): d = np.asarray(P) - s.at; return np.c_[d @ s.r, d @ s.u]
def plate(name, f, out, m, c=0.0, pic=None, uvf=None, smooth=40):
    """a flat piece, its outline `out` (a, b). Its picture's stretched over it, or over pic=(w, h) about uvf's middle (so buttons show their own bit of a whole panel's picture)"""
    P = f.P(out, c); g = uvf or f; q = g.ab(P); w, h = pic or (np.ptp(np.asarray(out)[:, 0]), np.ptp(np.asarray(out)[:, 1])); mid = (0, 0) if pic else (np.asarray(out).max(0) + np.asarray(out).min(0)) / 2
    U = [((x - mid[0]) / w + 0.5, (y - mid[1]) / h + 0.5) for x, y in q]; o = mesh(name, P, [tuple(range(len(P)))], m, smooth, U); turn(o, tuple(f.P([(0, 0)], 1)[0])); return same(o)
def lump(name, f, steps, m, pic=None, uvf=None, back=False, smooth=40, mi=None):
    """something standing up off a face: steps = [(outline, how far out), ...] from its foot to its top"""
    g = uvf or f; w, h = pic or (np.ptp(np.asarray(steps[0][0])[:, 0]), np.ptp(np.asarray(steps[0][0])[:, 1])); return loft(name, [f.P(o, c) for o, c in steps], m, (back, True), mi, smooth, uvw=lambda P: g.ab(P) / (w, h) + 0.5, away=tuple(f.P([np.asarray(steps[0][0]).mean(0)], min(np.min(s[1]) for s in steps) - 0.05)[0]))
def key(name, f, w, h, d, m, r=0.0, bev=0.0015, n=1, **k): return lump(name, f, [(rr(w, h, r, n), 0), (rr(w, h, r, n), d - bev), (rr(w - bev * 2, h - bev * 2, max(0, r - bev), n) if r > 0 else rr(w - bev * 2, h - bev * 2), d)], m, **k)
def ring(name, f, o1, o2, d, m, back=0.0, smooth=40, bev=0.0):
    """a frame between two outlines (outside, inside), standing d out, its inside wall going back `back` behind the face"""
    o1, o2 = np.asarray(o1), np.asarray(o2); S = [f.P(o1, 0), f.P(o1, d - bev)] + ([f.P(lerp(o1, o2, 0.3), d)] if bev else []) + [f.P(o2, d)] + [f.P(o2, -back)]
    o = loft(name, S, m, (False, False), smooth=smooth); c = tuple(f.P([(0, 0)], 1)[0]); s = 0
    k = len(o1); p = o.data.polygons[k + 1 if not bev else 2 * k + 1]      # (its front looks at you)
    if p.normal.dot(Vector(f.n)) < 0: o.data.flip_normals()
    return o
def dot(name, f, r, m, c=0.0, n=20, **k): return plate(name, f, circ(r, n), m, c, **k)
def knob(name, f, r, d, m, n=20, r2=None, cap=None, bev=0.002, **k):
    r2 = r2 or r * 0.94; M = [m, cap] if cap else m; return lump(name, f, [(circ(r, n), 0), (circ(r2, n), d - bev), (circ(r2 - bev, n), d)], M, mi=(lambda i, j: 1 if i == 3 else 0) if cap else None, **k)
def recess(name, f, w, h, d, m, mb=None, k=0.9, floor=True):
    """a hole's inside: four walls and a back, d deep (cut the hole yourself)"""
    A, B = rr(w, h), rr(w * k, h * k); P = np.concatenate([f.P(A, 0), f.P(B, -d)]); F = [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + ([(4, 5, 6, 7)] if floor else []); U = [(f.ab([P[i]])[0]) for q in F for i in q]
    o = mesh(name, P, F, [m, mb or m], 30, U); o.data.polygons.foreach_set('material_index', [0] * 4 + ([1] if floor else [])); turn(o, tuple(f.P([(0, 0)], 0.0)[0])); return same(o)
def vent(name, f, w, h, slats, M, d=0.045, bw=0.006, out=0.006, r=0.006, upright=1, tab=True, lean=28, frame=None):
    """an air vent: a deep black hole with real slats across it, an upright vane or two behind, the little tab you steer it with, and a frame round it"""
    recess(name + 'h', f, w, h, d, M['hole'], k=0.82)
    for i in range(slats):
        b = (i + 0.5) / slats * h - h / 2; t = math.radians(lean); c0, c1 = -0.002, -0.019; dz = math.tan(t) * (c0 - c1) * 0.5; th = 0.0011
        P = np.concatenate([f.P([(-w / 2, b - dz - th), (w / 2, b - dz - th), (w / 2, b - dz + th), (-w / 2, b - dz + th)], c0), f.P([(-w / 2, b + dz), (w / 2, b + dz)], c1)]); o = mesh(name + 's%d' % i, P, [(0, 1, 2, 3), (3, 2, 5, 4), (1, 0, 4, 5)], M['slat'], 30); turn(o, away=tuple(P.mean(0))); same(o)
    for i in range(upright): a = ((i + 1) / (upright + 1) - 0.5) * w; q = [(a, -h / 2), (a, h / 2)]; P = np.concatenate([f.P(q, -0.022), f.P(q[::-1], -0.04)]); same(mesh(name + 'v%d' % i, P, [(0, 1, 2, 3)], M['slat'], 30))
    if tab: key(name + 't', f.to(0, 0, -0.004), 0.010, 0.013, 0.008, M['trim'], bev=0.002)
    if bw: ring(name + 'f', f, rr(w + 2 * bw, h + 2 * bw, r + bw, 2), rr(w, h, r, 2), out, frame or M['trim'], 0.004)
def rod(name, P, r, m, side=8, n=3, flat=None, smooth=60):
    """a bar through the points P, light enough as it is"""
    rs = [r] * len(P) if isinstance(r, (int, float)) else list(r); C = curve([tuple(p) + (q,) for p, q in zip(P, rs)], n) if n > 1 else [tuple(p) + (q,) for p, q in zip(P, rs)]; return same(base._tube(name, [c[:3] for c in C], [max(1e-5, c[3]) for c in C], m, side, False, flat, True))
def web(name, P, w, m, up, n=3):
    """a strap: one sheet, seen from both sides"""
    C = curve([tuple(p) + tuple(u) for p, u in zip(P, up if hasattr(up[0], '__len__') else [up] * len(P))], n); G = []
    for i, c in enumerate(C): u = Vector(c[3:]).normalized(); p = Vector(c[:3]); G.append([p - u * w / 2, p + u * w / 2])
    return sheet(name, np.array([[tuple(a), tuple(b)] for a, b in G]), m)
def pillow(name, half, m, e=5, n=(48, 24, 40), lo=(8, 3, 6), fn=None, bumps=None, drop=None, smooth=180, long=2, mi=None):
    """a cushion: a box with its edges rounded off (e: 3 like a ball .. 8 like a box), half = half its size. fn(P, q) bends it (q: -1..1 across it); bumps(P, q): creases, only on the
    detailed one; drop(c, N): faces nobody sees; its picture's u goes across it (q0), v along `long`"""
    def make(nn, nm, fine):
        T = [np.linspace(-1, 1, k + 1) if isinstance(k, int) else np.asarray(k, 'f8') for k in nn]; idx, V, F = {}, [], []
        def at(i, j, k):
            t = (i, j, k)
            if t not in idx: idx[t] = len(V); V.append((T[0][i], T[1][j], T[2][k]))
            return idx[t]
        a, b, c = [len(t) - 1 for t in T]
        for i in range(a):
            for j in range(b): F += [(at(i, j, c), at(i + 1, j, c), at(i + 1, j + 1, c), at(i, j + 1, c)), (at(i, j + 1, 0), at(i + 1, j + 1, 0), at(i + 1, j, 0), at(i, j, 0))]
        for i in range(a):
            for k in range(c): F += [(at(i, 0, k), at(i + 1, 0, k), at(i + 1, 0, k + 1), at(i, 0, k + 1)), (at(i, b, k + 1), at(i + 1, b, k + 1), at(i + 1, b, k), at(i, b, k))]
        for j in range(b):
            for k in range(c): F += [(at(0, j, k + 1), at(0, j + 1, k + 1), at(0, j + 1, k), at(0, j, k)), (at(a, j, k), at(a, j + 1, k), at(a, j + 1, k + 1), at(a, j, k + 1))]
        q = np.array(V, 'f8'); L = (np.abs(q) ** e).sum(1) ** (1 / e); P = q / L[:, None] * np.asarray(half)
        if fn: P = fn(P, q)
        o = mesh(nm, P, F, m, smooth, [(q[i][0] / 2 + 0.5, q[i][long] / 2 + 0.5) for f in F for i in f])
        if mi: o.data.polygons.foreach_set('material_index', [mi(q[list(f)].mean(0)) for f in F])
        if fine and bumps: K = normals(o); setpts(o, pts(o) + K * bumps(P, q)[:, None])
        if drop:
            b2 = bmesh.new(); b2.from_mesh(o.data); b2.normal_update(); bmesh.ops.delete(b2, geom=[f for f in b2.faces if drop(f.calc_center_median(), f.normal)], context='FACES'); b2.to_mesh(o.data); b2.free()
        return o
    o = make(n, name, True); LOW[o.name] = make(lo, name + '_lo', False); return o
def ridges(P, size, seed=0, sharp=2.0): return (1 - np.clip(np.abs(noise(P, size, seed, 2)) * 2.2, 0, 1)) ** sharp


# ================================================================ what it's all made of
def _absd(n, x, c): return n.math('ABSOLUTE', n.math('SUBTRACT', x, c))
def nline(n, d, w): return n.map(n.math('ABSOLUTE', d), w * 0.45, w, 1, 0)      # (1 on the line where d is nought, w each side of it)
def nbox(n, x, z, cx, cz, hx, hz, r=0.01):
    """how far (x, z) is from the edge of a round-cornered box: minus inside"""
    a, b = n.math('SUBTRACT', _absd(n, x, cx), hx - r), n.math('SUBTRACT', _absd(n, z, cz), hz - r); p, q = n.math('MAXIMUM', a, 0.0), n.math('MAXIMUM', b, 0.0); return n.math('SUBTRACT', n.add(n.math('SQRT', n.add(n.mul(p, p), n.mul(q, q))), n.math('MINIMUM', n.math('MAXIMUM', a, b), 0.0)), r)
def ndash(n, d, s, w=0.0013, pitch=0.0095, on=0.66):
    """stitches along the line where d is nought, s metres along it"""
    return n.mul(nline(n, d, w), n.math('LESS_THAN', n.math('FRACT', n.mul(s, 1 / pitch)), on))
def ngrain(n, size=0.0032, k=0.0005): return n.bump(n.add(n.mul(n.voronoi(size), 0.6), n.mul(n.noise(size * 1.6, 3), 0.5)), k)
def soft(name, col, gloss=0.2, texel=1.0, more=None, size=0.0034, bump=0.0006):
    """grained, a little soft: dashboards, doors. more(n, x, y, z, colour) -> dict to change it (seams, gaps)"""
    def make(n):
        x, y, z = n.xyz(); g = n.noise(0.006, 2); k = grainy(texel); c = n.mix(tint(col, 1 - 0.03 * k), tint(col, 1 + 0.045 * k, 0.003 * k), g); d = dict(col=c, gloss=gloss, bump=ngrain(n, size, bump * k + 1e-5))
        if more: d.update(more(n, x, y, z, c, d['bump']) or {})
        return d
    return tone(mat(name, texel=texel, make=make), col)
def grainy(texel): return min(1.0, max(0.0, (texel - 0.3) / 0.7))      # (how much grain: none where a dot of the picture's bigger than the grain is, it would only come out as smudges)
def blendhex(a, b, t): return '#' + ''.join('%02x' % round(int(a.lstrip('#')[i:i + 2], 16) * (1 - t) + int(b.lstrip('#')[i:i + 2], 16) * t) for i in (0, 2, 4))
def even(a, b, texel): k = 0.10 + 0.22 * min(2.0, texel); m = blendhex(a, b, 0.5); return blendhex(m, a, k), blendhex(m, b, k)      # (two colours of thread, nearer to each other)
def framed(hi, lo, more=None):
    """a door's cloth: its edges drawn inside it (v is how far down the door's card: 5 to 7), a dark seam round it"""
    def f(n, x, y, z, c, b):
        if more: c = more(n, x, y, z, c)
        v = n.xyz(n.uv())[1]; c = n.mix(hi, c, n.map(v, 5.10, 5.16)); c = n.mix(c, lo, n.map(v, 6.84, 6.90)); q = n.math('MAXIMUM', nline(n, n.math('SUBTRACT', v, 5.12), 0.075), nline(n, n.math('SUBTRACT', v, 6.87), 0.05)); return dict(col=n.mix(c, '#0e0e10', n.mul(q, 0.8)), bump=n.bump(n.math('SUBTRACT', 1.0, q), 0.002, b))
    return f
def tone(m, c): m['pv'] = c; return m      # (its colour in a quick look)
def tint(c, k=1.0, a=0.0): return '#' + ''.join('%02x' % max(0, min(255, round(int(c.lstrip('#')[i:i + 2], 16) * k + a * 255))) for i in (0, 2, 4))
def weave(name, c1, c2, size=0.0042, gloss=0.06, texel=1.0, bump=0.0008, more=None):
    pv = c2; c1, c2 = even(c1, c2, texel)
    def make(n):
        x, y, z = n.xyz(); w = n.voronoi(size, rand=0.55); f = n.noise(0.008, 3, 0.7); d = dict(col=n.mix(c1, c2, n.add(n.mul(n.map(w, 0.1, 0.62), 0.7), n.mul(n.map(f, 0.3, 0.7), 0.3))), gloss=gloss, bump=n.bump(n.math('SUBTRACT', 1.0, w), bump * grainy(texel) + 1e-5))
        if more: d.update(more(n, x, y, z, d['col'], d['bump']))
        return d
    return tone(mat(name, texel=texel, make=make), pv)
def carpet(name, c1, c2, texel=0.5): e1, e2 = blendhex(c1, c2, 0.35), blendhex(c1, c2, 0.75); return tone(mat(name, texel=texel, make=lambda n: dict(col=n.mix(e1, e2, n.map(n.add(n.mul(n.noise(0.006, 3, 0.8), 0.6), n.mul(n.noise(0.012, 3), 0.4)), 0.35, 0.65)), gloss=0.02, bump=n.bump(n.noise(0.006, 3, 0.8), 0.0008))), c2)
def pic(name, path, gloss=0.5, texel=3.0): return tone(mat(name, texel=texel, make=lambda n: dict(col=n.img(path)[0], gloss=gloss)), path)
def behind():
    """what the inside mirror shows: the back window's light, the back seats' headrests"""
    return svg('behind', 960, 250, '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9cad6"/><stop offset=".55" stop-color="#dbe2e4"/><stop offset=".62" stop-color="#a9b0ac"/><stop offset="1" stop-color="#8d9292"/></linearGradient><filter id="f"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="960" height="250" fill="#6f6d69"/><g filter="url(#f)"><path d="M170 34Q480 16 790 34L850 190H110Z" fill="url(#a)"/><path d="M-20 200Q480 170 980 200V270H-20Z" fill="#3b3d41"/><rect x="190" y="138" width="130" height="66" rx="22" fill="#33353a"/><rect x="425" y="146" width="110" height="56" rx="20" fill="#33353a"/><rect x="640" y="138" width="130" height="66" rx="22" fill="#33353a"/></g>')
def seatcloth(name, bolster, insert, stitch, edge=0.60, ribs=0, band=None, gloss=0.16, texel=0.95, ribw=0.05, flutes=0, split=(), two=None, bg=None):
    """a seat's cover: the middle in one cloth, the bolsters in another, a seam and a row of stitches between; ribs: grooves across the middle; band=(from, to, colour) across it; split: seams up it (a bench)"""
    pv = insert[0] if edge < 0.95 and insert[0] != bolster else bolster; insert = even(*insert, texel); K = grainy(texel); piping = blendhex(bolster, stitch, 0.62)
    def make(n):
        u, v, _ = n.xyz(n.uv()); x, y, z = n.xyz(); q = n.mul(n.math('SUBTRACT', u, 0.5), 2.0); a = n.math('ABSOLUTE', q)
        if split:
            # (a bench: each place has its own middle)
            a = None
            for c, h in split: d = n.math('DIVIDE', _absd(n, q, c), h); a = d if a is None else n.math('MINIMUM', a, d)
        ins = n.map(a, edge - 0.004, edge + 0.004, 1, 0, False); g = n.noise(0.006, 2); w = n.voronoi(0.0042, rand=0.6); fl = n.noise(0.008, 3, 0.7)
        ci = n.mix(insert[0], insert[1], n.add(n.mul(n.map(w, 0.1, 0.6), 0.5), n.mul(n.map(fl, 0.3, 0.7), 0.5))); cb = n.mix(tint(bolster, 1 - 0.03 * K), tint(bolster, 1 + 0.05 * K, 0.003 * K), g); h = n.mul(n.math('SUBTRACT', 1.0, w), 0.18 * K)
        if band: ci = n.mix(ci, band[2], n.mul(n.map(v, band[0] - 0.003, band[0] + 0.003), n.map(v, band[1] - 0.003, band[1] + 0.003, 1, 0)))
        grooves = None
        if ribs: r = n.math('FRACT', n.mul(v, ribs)); grooves = n.mul(nline(n, n.math('SUBTRACT', r, 0.5), ribw), ins); 
        if flutes: r = n.math('FRACT', n.mul(n.math('DIVIDE', a, edge), flutes)); gg = n.mul(nline(n, n.math('SUBTRACT', r, 0.5), ribw * 1.4), ins); grooves = gg if grooves is None else n.math('MAXIMUM', grooves, gg)
        c = n.mix(cb, ci, ins); seam = nline(n, n.math('SUBTRACT', a, edge), 0.018); c = n.mix(c, '#0c0c0d', n.mul(seam, 0.8)); h = n.math('SUBTRACT', h, n.mul(seam, 1.0))
        if grooves is not None: c = n.mix(c, '#0d0d0e', n.mul(grooves, 0.42)); h = n.math('SUBTRACT', h, n.mul(grooves, 0.9))
        st = nline(n, n.math('SUBTRACT', a, edge + 0.036), 0.016); c = n.mix(c, piping, st); h = n.add(h, n.mul(st, 0.35)); return dict(col=c, gloss=n.map(ins, 0, 1, gloss, 0.05), bump=n.bump(h, 0.0032))
    return tone(mat(name, texel=texel, make=make), pv)
def common(o={}):
    """what every one of them has, each in its own colours"""
    d = dict(hard='#46484d', trim='#3a3c40', slat='#2a2b2e', roof='#d9d4d0', pil='#cfcac5', floor=('#2a2b2e', '#45474c'), chrome='#dfe3e6', satin='#a9adb1', lever='#303135'); d.update(o)
    M = dict(hard=soft('hard', d['hard'], 0.24, 0.7, size=0.0026, bump=0.0004), trim=mat('trim', d['trim'], 0.3, texel=0.55), slat=mat('slat', d['slat'], 0.35, texel=0.6), hole=mat('hole', '#0c0c0e', 0.05, texel=0.35), black=mat('black', '#16171a', 0.9, texel=0.7), rubber=mat('rubber', '#28292c', 0.12, texel=0.5),
             roof=soft('roof', d['roof'], 0.04, 0.32), pil=soft('pil', d['pil'], 0.14, 0.42, size=0.003, bump=0.0003), pilb=soft('pilb', d['hard'], 0.16, 0.42), floor=carpet('floor', *d['floor'], texel=0.34),
             chrome=mat('chrome', d['chrome'], 0.92, True, texel=0.8), satin=mat('satin', d['satin'], 0.4, True, texel=0.8), under=mat('under', '#1c1d1f', 0.05, texel=0.22),
             web=tone(mat('web', texel=0.7, make=lambda n: dict(col=n.mix('#34363a', '#4c4e53', n.map(n.wave(0.0075, 'X', at=n.scale(n.uv(), (0, 1, 0))), 0.2, 0.8)), gloss=0.22)), '#414348'), red=mat('red', '#c8231e', 0.55, texel=0.8), white=mat('white', '#e9e9e4', 0.5), lens=mat('lens', '#f1efe6', 0.8, texel=0.6), mirror=pic('mirror', behind(), 0.7, 1.8))
    return M


# ================================================================ the parts every car has, to carspec's lines
class Cab:
    def __init__(s, id, cols={}):
        s.c = c = CARS[id]; s.id = id; s.M = common(cols); s.B, s.BW, s.RZ, s.RW = c['belt'], c['belt_w'], c['rail_z'], c['rail_w']; s.sx, s.sy, s.sz = c['steer']['at']; s.seat = c['seat_z']; s.tilt = c['steer']['tilt']; s.eye = np.array(c['eye'])
        s.A0, s.A1 = c['pillars']['A']; s.PB, s.PC, s.PE = c['pillars']['B'], c['pillars']['C'], c['pillars']['end']; (s.wy0, s.wz0), (s.wy1, s.wz1) = c['screen']; (s.gy1, s.gz1), (s.gy0, s.gz0) = c['backglass']; s.fl = 0.345 if id != 'ecosport' else 0.375
    def xin(s, y): return s.BW(y) - 0.105      # (the doors' inside face)
    def roofz(s, x, y): r = s.RW(y) - 0.012; return lerp(s.RZ(y) - 0.010, s.c['roof_z'](y) - 0.030, 1 - np.clip(np.abs(x) / r, 0, 1) ** 2.6)
    def front(s, x): return s.wy0 + 0.014 + 0.105 * (np.abs(x) / 0.78) ** 2.3      # (where the bottom of the windscreen is, across the car)
    def wheel(s, a, b, c):
        """a place about the steering wheel: a to the driver's right, b up it, c out towards them"""
        t = math.radians(s.tilt); return (s.sx - a, s.sy + c * math.cos(t) - b * math.sin(t), s.sz + c * math.sin(t) + b * math.cos(t))

    # ---- the roof, the pillars, the bits round the glass
    def shell(s):
        M, B, BW, RZ, RW = s.M, s.B, s.BW, s.RZ, s.RW; ym = s.PE + 0.0; y0 = s.wy1 + 0.012; ys = np.r_[0, 0.06, 0.2, np.linspace(0.34, 1, 6)]; xs = np.array([-1, -0.955, -0.82, -0.55, -0.25, 0.25, 0.55, 0.82, 0.955, 1.0]); G = []
        for t in xs:
            row = []
            for q in ys: a = y0 + 0.075 * abs(t) ** 2.2; b = s.gy1 - 0.012 - 0.03 * abs(t) ** 3; y = a + (b - a) * q; x = t * (RW(y) - 0.012); row.append((x, y, s.roofz(x, y) - (0.012 if q == 0 else 0) - (0.006 if q == 1 else 0)))
            G.append(row)
        sheet('roof', G, [M['roof'], M['rubber']], lambda i, j: 1 if i in (0, len(xs) - 2) else 0)
        for sg in (-1, 1):
            # the front pillar: a padded strip between the windscreen and the door's glass
            G = []
            for t in np.linspace(0, 1, 6):
                w = lerp((BW(s.A0) - 0.058, s.A0 - 0.058, B(s.A0) - 0.012), (RW(s.A1) - 0.048, s.A1 - 0.072, RZ(s.A1) + 0.006), t); g = lerp((BW(s.A0) - 0.010, s.A0 + 0.050, B(s.A0) - 0.004), (RW(s.A1) - 0.012, s.A1 + 0.055, RZ(s.A1) - 0.010), t); k = np.array([-0.030, 0.012, -0.012]); bow = np.array([0.012, 0, 0.004]) * math.sin(t * math.pi); G.append([tuple((np.array(p) + bow) * (sg, 1, 1)) for p in (w, lerp(w, g, 0.18) + k * 0.8, lerp(w, g, 0.5) + k * 1.15, lerp(w, g, 0.85) + k * 0.75, g)])
            sheet('apil%d' % sg, G, M['pil'])
            # the little black corner by the mirror, at the front of the door's glass
            y0, y1 = s.A0 + 0.030, s.A0 + 0.165; tt = 0.27; p = lerp((BW(s.A0) - 0.012, s.A0 + 0.045, B(s.A0)), (RW(s.A1) - 0.012, s.A1 + 0.055, RZ(s.A1) - 0.010), tt); T = [(BW(y0) - 0.012, y0, B(y0) - 0.012), (BW(y1) - 0.014, y1, B(y1) - 0.012), (p[0] - 0.004, p[1] + 0.012, p[2]), (p[0] - 0.002, p[1] - 0.02, p[2])]; turn(same(mesh('sail%d' % sg, [(x * sg, y, z) for x, y, z in T], [(0, 1, 2, 3)], M['trim'], 30)), CAB)
            # the middle one, from the roof to the sill, wider at the foot
            G = []
            for z, w in [(1.0, 0.050), (0.62, 0.054), (0.25, 0.058), (0, 0.066)]: a = lerp((BW(s.PB) - 0.012, s.PB, B(s.PB)), (RW(s.PB) - 0.012, s.PB - 0.004, RZ(s.PB) - 0.008), z); G.append([(sg * (a[0] - i), a[1] + k * w, a[2]) for k, i in ((-1, 0), (-0.8, 0.026), (-0.35, 0.036), (0.35, 0.036), (0.8, 0.026), (1, 0))])
            sheet('bpil%d' % sg, G, M['pil'])
            x = BW(s.PB); G = [[(sg * (x - i), s.PB + k * w, z) for k, i in ((-1, 0.03), (-0.8, 0.062), (0.8, 0.062), (1, 0.03))] for z, w in ((B(s.PB), 0.066), (0.80, 0.082), (0.55, 0.095), (s.fl + 0.03, 0.11))]; sheet('bpillow%d' % sg, G, M['pilb'])
            # behind the back door's glass, and round to the back window
            G = []
            for z in (1.0, 0.5, 0): a = lerp((BW(s.PC) - 0.012, s.PC, B(s.PC)), (RW(s.PC) - 0.012, s.PC - 0.01, RZ(s.PC) - 0.010), z); G.append([(sg * (a[0] - i), a[1] + k * 0.042, a[2]) for k, i in ((-1, 0), (-0.6, 0.026), (0.6, 0.026), (1, 0))])
            sheet('cpil%d' % sg, G, M['pil']); e = s.PE - 0.03
            G = [[tuple(np.array(p) * (sg, 1, 1)) for p in (a, lerp(a, b, 0.3) + (-0.02, -0.012, 0), lerp(a, b, 0.72) + (-0.012, -0.028, 0), b)] for a, b in (((RW(e) - 0.012, e, RZ(e) - 0.010), (RW(e) - 0.075, s.gy1 - 0.004, s.gz1 - 0.012)), ((lerp(RW(e), BW(e), 0.5) - 0.013, e + 0.01, lerp(RZ(e), B(e), 0.5)), (lerp(RW(e) - 0.075, BW(s.gy0 - 0.1) - 0.09, 0.5), lerp(s.gy1, s.gy0, 0.5) - 0.010, lerp(s.gz1, s.gz0, 0.5))), ((BW(e) - 0.012, e, B(e)), (BW(s.gy0 - 0.1) - 0.09, s.gy0 - 0.014, s.gz0)))]; sheet('dpil%d' % sg, G, M['pil'])
            # below it: the boot's sides, as far down as the cover
            zs = s.shelf - 0.02; Y = [s.PC - 0.02, (s.PC + e) / 2, e, s.gy0 - 0.03]; G = [[(sg * (BW(y) - 0.012 - (0.078 if y > e + 0.01 else 0)), y, B(y) if y <= e + 0.01 else s.gz0), (sg * (BW(y) - 0.075 - (0.05 if y > e + 0.01 else 0)), y, min(B(y), s.gz0 if y > e else 9) - 0.012), (sg * (BW(y) - 0.10 - (0.04 if y > e + 0.01 else 0)), y, zs - 0.02), (sg * (BW(y) - 0.10 - (0.04 if y > e + 0.01 else 0)), y, 0.62)] for y in Y]; sheet('qtr%d' % sg, G, M['pilb'])
            # a strip across the top of the doors' glass, and the handle to hang on to
            for k, y in enumerate((0.02, 0.80)):
                if sg < 0 and k == 0: continue
                x = RW(y) - 0.050; z = s.roofz(x, y) - 0.004; P = [(sg * x, y - 0.085, z), (sg * (x - 0.012), y - 0.074, z - 0.026), (sg * (x - 0.014), y, z - 0.034), (sg * (x - 0.012), y + 0.074, z - 0.026), (sg * x, y + 0.085, z)]; rod('grab%d%d' % (sg, k), P, [0.011, 0.0085, 0.0085, 0.0085, 0.011], M['pil'], 5, 2)
            Y = [s.A0 - 0.05, -0.4, 0.0, s.PB, 0.8, s.PC, e]; sheet('lin%d' % sg, [[(sg * (BW(y) - 0.0125), y, B(y) - 0.004), (sg * (BW(y) - 0.020), y, 0.70), (sg * (BW(y) - 0.040), y, s.fl)] for y in Y], M['under'])
        # the tailgate's edge under the glass, the back window's top
        w0, w1 = BW(s.gy0 - 0.1) - 0.09, RW(s.PE - 0.03) - 0.075; sheet('gate', [[(t * w0, s.gy0 - 0.012 - 0.01 * abs(t) ** 2, s.gz0), (t * (w0 + 0.01), s.gy0 - 0.045, s.gz0 - 0.004), (t * (w0 + 0.02), s.gy0 - 0.062, s.shelf - 0.02)] for t in (-1, -0.5, 0, 0.5, 1)], M['pilb'])
        # the boot's cover, its front edge folded, two cords
        w = min(s.xin(s.gy0 - 0.15), s.xin(s.back + 0.15)) + 0.005; Y = [s.back + 0.035, s.back + 0.05, (s.back + s.gy0) / 2, s.gy0 - 0.06]; sheet('cover', [[(t * w, y, s.shelf - (0.03 if j == 0 else 0) - 0.006 * (1 - t * t) * (j == 2)) for j, y in enumerate(Y)] for t in (-1, -0.33, 0.33, 1)], s.M['floor'])
    # ---- what hangs from the roof
    def above(s):
        M = s.M; y = s.wy1 + 0.13
        for sg in (-1, 1):
            f = Fr((sg * 0.335, y + 0.012, float(s.roofz(sg * 0.335, y + 0.012)) + 0.002)); f.n = np.array([0, 0.08, -0.997]); f.u = np.array([0, 0.997, 0.08]); f.r = np.array([-1.0, 0, 0])
            w, h = 0.40, 0.165; key('visor%d' % sg, f, w, h, 0.014, M['pil'], r=0.022, bev=0.004, n=2); 
        z = float(s.roofz(0, y + 0.02)); f = Fr((0, y + 0.02, z + 0.004), 0, 0); f.n = np.array([0, 0.10, -0.995]); f.u = np.array([0, 0.995, 0.10]); f.r = np.array([-1.0, 0, 0])
        lamp = svg(s.id + '_roof', 400, 330, '<rect width="400" height="330" fill="#a5a29b"/><g><rect x="26" y="34" width="150" height="112" rx="16" fill="#fbf7ea" stroke="#77756f" stroke-width="5"/><rect x="224" y="34" width="150" height="112" rx="16" fill="#fbf7ea" stroke="#77756f" stroke-width="5"/>' + ''.join(f'<path d="M{x} 40V140" stroke="#e2dcc9" stroke-width="3"/>' for x in range(44, 170, 14)) + ''.join(f'<path d="M{x} 40V140" stroke="#e2dcc9" stroke-width="3"/>' for x in range(242, 370, 14)) + '</g><rect x="26" y="176" width="86" height="60" rx="10" fill="#37383b"/><rect x="120" y="176" width="160" height="60" rx="10" fill="#37383b"/><rect x="288" y="176" width="86" height="60" rx="10" fill="#37383b"/><g fill="none" stroke="#e8e8e4" stroke-width="5"><circle cx="69" cy="202" r="11"/><path d="M69 219v6M50 202h-6M94 202h-6M56 189l-4-4M82 189l4-4"/><circle cx="331" cy="202" r="11"/><path d="M331 219v6M312 202h-6M356 202h-6"/></g><text x="200" y="220" font-family="Liberation Sans" font-weight="700" font-size="38" text-anchor="middle" fill="#ff5a4d">SOS</text><g fill="#55534e"><rect x="150" y="262" width="100" height="6"/><rect x="150" y="276" width="100" height="6"/><rect x="150" y="290" width="100" height="6"/></g>')
        key('lamp', f, 0.19, 0.155, 0.018, pic('lamp', lamp, 0.4, 2.0), r=0.02, bev=0.004, n=2)
        # the mirror, turned so the driver sees out of the back
        s.mirror = Fr((0, s.wy1 + 0.035, s.wz1 - 0.082), -9.5, 19); f = s.mirror; o = [(x, z + 0.004 * (1 - (x / 0.12) ** 2)) for x, z in rr(0.245, 0.070, 0.024, 3)]; k = np.array(o)
        lump('mirback', f, [(k * (0.5, 0.45), -0.034), (k * (0.86, 0.82), -0.028), (k, -0.012), (k, 0.0), (k * (0.975, 0.93), 0.002)], M['trim'], back=True, smooth=50); plate('mirface', f, k * (0.965, 0.90), M['mirror'], 0.0025); rod('mirstalk', [tuple(f.P([(0, 0)], -0.03)[0]), (0, s.wy1 - 0.012, s.wz1 - 0.045)], [0.010, 0.013], M['trim'], 8, 1); lump('mirfoot', Fr((0, s.wy1 - 0.055, s.wz1 - 0.052), -32), [(rr(0.075, 0.10, 0.02), -0.02), (rr(0.075, 0.10, 0.02), 0.012), (rr(0.055, 0.075, 0.015), 0.026)], M['trim'])
        key('mirtab', f.to(0, -0.038, -0.012), 0.022, 0.012, 0.008, M['trim'])
    # ---- the floor, the mats, the wall behind the pedals, the pedals
    def floor(s, xh=0.10):
        M = s.M; z = s.fl; X = [-0.765, -0.725, -0.70, -xh - 0.045, -xh - 0.005, xh + 0.005, xh + 0.045, 0.70, 0.725, 0.765]; Z = [z + 0.07, z + 0.06, z, z, z + 0.11, z + 0.11, z, z, z + 0.06, z + 0.07]; Y = [(0.86, 0), (0.45, 0), (0.0, 0), (-0.70, 0), (-0.80, 0.02), (-0.955, 0.17), (-0.975, 0.36)]
        sheet('floor', [[(x, y, max(zz, z + dz) if dz else zz) for y, dz in Y] for x, zz in zip(X, Z)], [M['floor'], M['pilb']], lambda i, j: 1 if i in (0, 8) else 0)
        turn(same(mesh('bulk', [(-0.76, -0.905, z + 0.28), (0.76, -0.905, z + 0.28), (0.76, -0.905, s.wz0 - 0.09), (-0.76, -0.905, s.wz0 - 0.09)], [(0, 1, 2, 3)], M['under'], 30)), CAB)      # (no daylight past the ends of the dashboard)
        def matt(n):
            u, v, _ = n.xyz(n.uv()); x, y, zz = n.xyz(); g = n.noise(0.007, 3, 0.8); rib = n.wave(0.012, 'X'); return dict(col=n.mix('#3e4045', '#4d4f55', n.add(n.mul(g, 0.7), n.mul(rib, 0.3))), gloss=0.03, bump=n.bump(n.add(g, n.mul(rib, 0.5)), 0.001))
        mt = tone(mat('mat', make=matt, texel=0.42), '#44464b')
        for sg in (-1, 1):
            xm = sg * (xh + 0.70 + 0.05) / 2; lump('mat%d' % sg, Fr((xm, -0.40, z + 0.002), 90), [(rr(0.47, 0.60, 0.05, 2), 0), (rr(0.47, 0.60, 0.05, 2), 0.008), (rr(0.455, 0.585, 0.045, 2), 0.010)], [M['rubber'], mt], mi=lambda i, j: 1 if i == 3 else 0); lump('matb%d' % sg, Fr((xm, 0.66, z + 0.002), 90), [(rr(0.46, 0.30, 0.05, 2), 0), (rr(0.46, 0.30, 0.05, 2), 0.008), (rr(0.445, 0.285, 0.045, 2), 0.010)], [M['rubber'], mt], mi=lambda i, j: 1 if i == 3 else 0)
        rub = tone(mat('pedal', texel=0.6, make=lambda n: (lambda q: dict(col=n.mix('#26272a', '#55575c', q), gloss=0.2, bump=n.bump(q, 0.002)))(n.map(n.wave(0.012, 'Z'), 0.35, 0.65))), '#3c3e42')
        for k, (dx, w, h, zz, y) in enumerate([(0.085, 0.056, 0.052, z + 0.155, -0.765), (-0.012, 0.066, 0.052, z + 0.155, -0.765), (-0.098, 0.046, 0.115, z + 0.115, -0.795)]):
            f = Fr((s.sx + dx, y, zz), 28); key('ped%d' % k, f, w, h, 0.014, rub, r=0.010, bev=0.003, n=2, back=True); rod('peda%d' % k, [tuple(f.P([(0, h * 0.3)], 0.0)[0]), (s.sx + dx, y - 0.055, zz + 0.11), (s.sx + dx, y - 0.075, zz + 0.23)], 0.009, M['trim'], 5, 1)
        key('rest', Fr((s.sx + 0.20, -0.80, z + 0.10), 40), 0.075, 0.18, 0.02, rub, r=0.012, bev=0.004)
    # ---- a door: its card, the arm rest, the handle, the switches, the speaker
    def door(s, sg, y0, y1, rear=False, mats=None, armz=0.86, sw=None, arm_y=None, pull='chrome', spk=True, accent=None):
        M = s.M; B, BW = s.B, s.BW; top, ins, low = mats; nm = 'door%d%d' % (sg, rear); ys = np.linspace(y0, y1, 8); G = []; x0 = lambda y: BW(y) - 0.105; z0 = s.fl + 0.035
        for y in ys: x = x0(y); b = B(y); G.append([(sg * q, y, z) for q, z in [(BW(y) - 0.009, b - 0.002), (BW(y) - 0.030, b + 0.006), (x + 0.022, b - 0.002), (x + 0.004, b - 0.022), (x - 0.002, b - 0.060), (x + 0.004, b - 0.115), (x + 0.012, armz + 0.02), (x + 0.012, armz - 0.10), (x + 0.004, z0 + 0.245), (x - 0.030, z0 + 0.235), (x - 0.038, z0 + 0.14), (x - 0.020, z0 + 0.03), (x + 0.050, z0)]])
        sheet(nm, G, [top, ins, low, M['hole']], lambda i, j: 0 if j < 5 else 1 if j < 7 else 3 if j == 8 and 0 < i < 6 else 2, uv=[[(y, j) for j in range(13)] for y in ys])
        # the arm rest: grows out of the door, higher towards the front
        a0, a1 = arm_y or (y0 + 0.30, y1 - 0.03); R = []
        for t in np.linspace(0, 1, 8): y = a0 + (a1 - a0) * t; x = x0(y); k = math.sin(min(1, t * 5) * math.pi / 2) * math.sin(min(1, (1 - t) * 6) * math.pi / 2) ** 0.7; w = 0.012 + 0.070 * k; z = armz + 0.030 * (1 - t); R.append([(sg * (x + 0.02), y, z), (sg * (x - w + 0.012), y, z), (sg * (x - w), y, z - 0.012), (sg * (x - w + 0.004), y, z - 0.034), (sg * (x - w * 0.55), y, z - 0.062), (sg * (x + 0.02), y, z - 0.075)])
        loft(nm + 'arm', R, [low, top], mi=lambda k, i: 1 if i in (0, 1) else 0)
        s.arm = (sg, x0, a0, a1, armz)
        # the switches: a black panel let into the front of it, each switch a little rocker
        n, q = sw or (1, 1); L = 0.036 * n + 0.02; f = Fr((sg * (x0((a0 + a1) / 2) - 0.036), a0 + 0.055 + L / 2, armz + 0.030 * (1 - (0.055 + L / 2) / (a1 - a0)) + 0.0005), 90 - math.degrees(0.030 / (a1 - a0))); plate(nm + 'sp', f, rr(0.054, L, 0.008), M['black'])
        for i in range(n):
            for j in range(q): g = f.to((j - (q - 1) / 2) * 0.025, (i - (n - 1) / 2) * -0.036, 0); w = 0.021 if q > 1 else 0.030; lump(nm + 'sw%d%d' % (i, j), g, [(rr(w, 0.028), 0), (rr(w, 0.028) + [(0, 0)] * 4, 0.004), (rr(w * 0.92, 0.024), [0.0075, 0.0075, 0.0045, 0.0045])], M['trim'])
        # the handle, in its cup
        yh = a0 + 0.05 if not rear else a0 + 0.02; f = Fr((sg * (x0(yh) - 0.0005), yh, B(yh) - 0.135), 0, 90 * sg); ring(nm + 'hb', f, rr(0.135, 0.052, 0.022, 2), rr(0.118, 0.036, 0.016, 2), 0.008, M['trim']); plate(nm + 'hc', f, rr(0.12, 0.038, 0.016, 2), M['hole'], 0.003)
        P = [f.P([(a * sg, b)], c)[0] for a, b, c in ((0.052, 0, 0.004), (0.035, 0, 0.016), (-0.01, 0, 0.019), (-0.046, 0, 0.015))]; rod(nm + 'hl', [tuple(p) for p in P], [0.0085, 0.0095, 0.0095, 0.008], M[pull], 6, 2, flat=0.9)
        if spk:
            ys_ = y0 + 0.14 if not rear else y0 + 0.13; f = Fr((sg * (x0(ys_) - 0.034), ys_, z0 + 0.13), 4, 90 * sg); r = 0.078 if not rear else 0.066
            gr = mat('grille', texel=0.8, make=lambda n: (lambda d: dict(col=n.mix('#4a4c51', '#0c0c0e', n.map(d, 0.28, 0.42, 1, 0)), gloss=0.2, bump=n.bump(n.map(d, 0.28, 0.42), 0.001)))(n.voronoi(0.0085, rand=0.0)))
            tone(gr, '#3a3c40'); lump(nm + 'spk', f, [(circ(r + 0.006, 18), -0.01), (circ(r + 0.006, 18), 0.006), (circ(r, 18), 0.008), (circ(r - 0.004, 18), 0.005)], [M['trim'], gr], mi=lambda i, j: 1 if i > 3 else 0)
        if accent: accent(s, sg, x0, a0, a1)
    # ---- the front seats: hips at (x, y), and everything about them
    def frontseat(s, x, cloth, head, sidem, back=None, nm=None, hw=0.250, headw=0.135, headh=0.090, mono=False, h=0.60):
        M = s.M; z = s.seat; nm = nm or ('L' if x > 0 else 'R'); out = 1 if x > 0 else -1; yh = s.eye[1] - 0.05      # (yh: where the hips are)
        s.hips = getattr(s, 'hips', {}); s.hips['front'] = (abs(x), yh, z)
        def cus(P, q):
            a = np.abs(q[:, 0]); X, Y, Z = P.T; up = q[:, 2] > 0; bol = sm(a, 0.56, 0.86); Z = Z + np.where(up, 0.036 * bol - 0.006 * (1 - a ** 2), 0); t = sm(-Y, 0.10, 0.27); Z = Z - t ** 2 * 0.030 * up + (-Y) * 0.075; X = X * (1 - 0.06 * sm(-Y, 0.1, 0.27)); return np.c_[X + x, Y + yh - 0.105, Z + z - 0.066]
        def cb(P, q): a = np.abs(q[:, 0]); return -0.006 * np.exp(-((a - 0.60) / 0.035) ** 2) + noise(P, 0.14, int(x > 0) + 3, 2) * 0.003 * (q[:, 2] > 0) - 0.006 * np.exp(-((P[:, 2] - z + 0.075) / 0.005) ** 2)
        pillow(nm + 'cus', (hw, 0.265, 0.066), cloth, 6, (54, 50, 18), (np.array([-1, -0.88, -0.66, -0.5, 0, 0.5, 0.66, 0.88, 1]), 6, 2), cus, cb, lambda c, n: n.z < -0.55 or c.y > yh + 0.10, long=1)
        lean = math.radians(21); y0 = yh + 0.105; z0 = z - 0.030
        def bk(P, q):
            a = np.abs(q[:, 0]); X, Y, Z = P.T; v = (q[:, 2] + 1) / 2; fr = q[:, 1] < 0; bol = sm(a, 0.56, 0.88) * (1 - 0.72 * sm(v, 0.62, 0.92)); X = X * (1 - 0.17 * sm(v, 0.60, 1.0) - 0.05 * sm(1 - v, 0.7, 1.0)); Y = Y - np.where(fr, 0.052 * bol - 0.010 * (1 - a ** 2) * np.sin(v * math.pi) + 0.012 * np.exp(-((v - 0.33) / 0.2) ** 2), 0) + np.where(fr, 0, 0.012 * (1 - a ** 2)); hh = Z + h / 2; Y = Y + 0.045 * sm(v, 0.72, 1.0) * -1 * fr * 0.3; ll = lean - 0.10 * sm(v, 0.55, 1.0); return np.c_[X + x, y0 + 0.052 + Y * math.cos(lean) + hh * np.sin(ll), z0 + hh * math.cos(lean) - Y * math.sin(lean)]
        def bb(P, q): a = np.abs(q[:, 0]); return -0.006 * np.exp(-((a - 0.60) / 0.035) ** 2) * (q[:, 1] < 0.5) + noise(P, 0.16, int(x > 0) + 13, 2) * 0.003 - 0.006 * np.exp(-((q[:, 1] - 0.3) / 0.05) ** 2) * (a > 0.9)
        rearm = [cloth, back or sidem]; pillow(nm + 'back', (hw - 0.004, 0.054, h / 2), rearm, 6, (54, 16, 60), (np.array([-1, -0.88, -0.66, -0.5, 0, 0.5, 0.66, 0.88, 1]), 2, np.array([-1, -0.62, -0.25, 0.12, 0.45, 0.72, 0.9, 1])), bk, bb, lambda c, n: n.z < -0.7, long=2, mi=lambda q: 1 if q[1] > 0.6 else 0)
        # its pocket, and the head rest on two steel posts
        top = np.array([x, y0 + 0.052 + h * math.sin(lean - 0.10), z0 + h * math.cos(lean)]); hz = top + (0, 0.006, (0.030 if not mono else -0.012) + headh); s.headtop = hz[2] + headh
        def hd(P, q): X, Y, Z = P.T; a = np.abs(q[:, 0]); X = X * (1 - 0.10 * (q[:, 2] + 1) / 2); Y = Y - 0.020 * sm(q[:, 2], -0.8, 0.8) + 0.010 * a ** 2; return np.c_[X + hz[0], Y + hz[1] - 0.012 + Z * 0.10, Z + hz[2]]
        pillow(nm + 'head', (headw, 0.046, headh), head, 4.4, (44, 20, 34), (6, 3, 4), hd, lambda P, q: -0.004 * np.exp(-((np.abs(q[:, 0]) - 0.82) / 0.05) ** 2))
        for k in (-1, 1) if not mono else (): rod(nm + 'post%d' % k, [(x + k * 0.058, top[1] - 0.006, top[2] - 0.03), (x + k * 0.058, hz[1] - 0.004, hz[2] - headh * 0.7)], 0.0062, M['chrome'], 6, 1)
        by = lambda v: (y0 + 0.052 + 0.060 + v * h * math.sin(lean - 0.05), z0 + v * h * math.cos(lean)); a, b = by(0.10), by(0.52); f = Fr((x, (a[0] + b[0]) / 2 + 0.012, (a[1] + b[1]) / 2), -math.degrees(lean) , 180)
        pk = f.P([(-0.17, -0.12), (0.17, -0.12), (0.165, 0.105), (0.0, 0.085), (-0.165, 0.105)], [0.0, 0.0, 0.0, 0.020, 0.0]); turn(same(mesh(nm + 'pock', pk, [(0, 1, 2, 3, 4)], sidem, 30)), (x, 3, 0.9))
        # the plastic along its foot, the lever to tip it back, its rails
        xo = x + out * (hw + 0.002); R = [[(xo - out * 0.012, y, z - 0.105 + d), (xo + out * 0.012, y, z - 0.105 + d), (xo + out * 0.010, y, z - 0.030 + d + e), (xo - out * 0.012, y, z - 0.022 + d + e)] for y, d, e in ((yh - 0.31, 0.03, 0.0), (yh - 0.15, 0.008, 0.0), (yh + 0.06, 0.0, 0.012), (yh + 0.19, 0.0, 0.05))]; loft(nm + 'val', R, M['trim']); rod(nm + 'tip', [(xo + out * 0.018, yh - 0.17, z - 0.062), (xo + out * 0.022, yh - 0.02, z - 0.070)], [0.010, 0.012], M['trim'], 6, 1, flat=0.7)
        for k in (-0.19, 0.19): same(box(nm + 'rail%.0f' % (k * 100), (0.035, 0.52, z - 0.13 - s.fl), M['under'], (x + k, yh - 0.05, (z - 0.13 + s.fl) / 2 + 0.005)))
    def belts(s):
        """the front two belts, hanging off the middle pillars as they do when nobody's in them, and their buckles between the seats"""
        M = s.M
        for sg in (-1, 1):
            x = s.RW(s.PB) - 0.012 - 0.040; zt = s.RZ(s.PB) - 0.13; X = lambda z: lerp(s.BW(s.PB) - 0.012, s.RW(s.PB) - 0.012, (z - s.B(s.PB)) / (s.RZ(s.PB) - s.B(s.PB))) - 0.042 if z > s.B(s.PB) else s.BW(s.PB) - 0.071
            f = Fr((sg * X(zt), s.PB, zt), 0, 90 * sg); lump('dring%d' % sg, f, [(rr(0.066, 0.052, 0.014), 0), (rr(0.066, 0.052, 0.014), 0.012), (rr(0.05, 0.036, 0.01), 0.016)], M['trim'])
            web('belta%d' % sg, [(sg * (X(zt) - 0.014), s.PB, zt - 0.005), (sg * (X(1.10) - 0.012), s.PB + 0.004, 1.10), (sg * (X(0.80) - 0.014), s.PB + 0.010, 0.80), (sg * (X(0.5) - 0.012), s.PB + 0.012, s.fl + 0.12)], 0.046, M['web'], (0, 1, 0.0), 3)
            z = 0.93; f = Fr((sg * (X(z) - 0.018), s.PB + 0.006, z), 0, 90 * sg); key('tongue%d' % sg, f, 0.056, 0.030, 0.010, M['trim'], bev=0.003, back=True); key('tongb%d' % sg, f.to(0, -0.030, 0.003), 0.026, 0.034, 0.003, M['satin'], back=True)
            xb = sg * (abs(s.sx) - 0.262); f = Fr((xb, s.eye[1] + 0.045, s.seat + 0.035), 62); lump('buck%d' % sg, f, [(rr(0.026, 0.050), -0.10), (rr(0.030, 0.056), 0), ], M['trim'], back=True); plate('buckr%d' % sg, f, rr(0.022, 0.030, 0.003), M['red'], 0.001); 
    # ---- the back seat
    def bench(s, cloth, head, sidem, lean=23, hw=0.655, heads=(-0.40, 0.0, 0.40), top=0.545, backm=None):
        M = s.M; yh, z = s.c['rear_seat'][0], s.c['rear_seat'][1]; s.hips['back'] = (0.39, yh - 0.03, z); hw = min(hw, float(s.BW(yh)) - 0.125); y1 = yh + 0.12
        def cus(P, q): X, Y, Z = P.T; a = np.abs(q[:, 0]); up = q[:, 2] > 0; d = np.minimum(np.abs(a - 0.61), 0.30) / 0.30; Z = Z + up * (0.010 * a ** 4 + (d ** 2) * 0.014) + (-Y) * 0.07 - sm(-Y, 0.12, 0.27) ** 2 * 0.03 * up; return np.c_[X, Y + yh - 0.115, Z + z - 0.075]
        xs = np.array([-1, -0.93, -0.61, -0.29, -0.2, 0.2, 0.29, 0.61, 0.93, 1]); cr = lambda P, q: -0.006 * np.exp(-((np.abs(q[:, 0]) - 0.245) / 0.010) ** 2) + noise(P, 0.15, 21, 2) * 0.003
        pillow('bcus', (hw, 0.27, 0.075), cloth, 8, (120, 46, 16), (xs, 5, 2), cus, cr, lambda c, n: n.z < -0.5 or c.y > yh + 0.10, long=1)
        ln = math.radians(lean); h = top + 0.06
        def bk(P, q): X, Y, Z = P.T; a = np.abs(q[:, 0]); fr = q[:, 1] < 0; v = (q[:, 2] + 1) / 2; d = np.minimum(np.abs(a - 0.61), 0.30) / 0.30; Y = Y - fr * (0.018 * d ** 2 * np.sin(v * math.pi) - 0.010 * np.sin(v * math.pi)); hh = Z + h / 2; X = X * (1 - 0.05 * sm(v, 0.6, 1)); return np.c_[X, y1 + 0.05 + Y * math.cos(ln) + hh * math.sin(ln) - 0.022, z - 0.085 + hh * math.cos(ln) - Y * math.sin(ln)]
        pillow('bback', (hw, 0.050, h / 2), [cloth, backm or M['floor']], 8, (120, 14, 50), (xs, 2, np.array([-1, -0.55, 0, 0.55, 0.88, 1])), bk, cr, lambda c, n: n.z < -0.6 or n.y > 0.85, long=2)
        t = np.array([0, y1 + 0.028 + h * math.sin(ln), z - 0.085 + h * math.cos(ln)])
        for i, x in enumerate(heads):
            k = 0.86 if x == 0 else 1.0; hh = 0.072 * k; c = t + (x, 0.004, hh + 0.012)
            def hd(P, q, c=c): X, Y, Z = P.T; return np.c_[X * (1 - 0.06 * q[:, 2]) + c[0], Y + c[1] + Z * 0.15, Z + c[2]]
            pillow('bhead%d' % i, (0.125 * k, 0.040, hh), head, 4.4, (36, 16, 26), (5, 2, 3), hd, None, lambda c, n: n.z < -0.75)
            for e in (-1, 1): rod('bpost%d%d' % (i, e), [tuple(t + (x + e * 0.05, -0.002, -0.03)), tuple(t + (x + e * 0.05, 0.002, 0.035))], 0.006, M['chrome'], 5, 1)
        # the front of its box, and the middle belt's buckles
        sheet('bbox', [[(sx * (hw + 0.09), yh - 0.36, z - 0.10), (sx * (hw + 0.09), yh - 0.33, s.fl - 0.002)] for sx in (-1, 0, 1)], M['floor']); same(sheet('bfill', [[(sx * (hw + 0.10), yh - 0.37, z - 0.10), (sx * (hw + 0.10), yh + 0.16, z - 0.07)] for sx in (-1, 1)], M['floor'], to=(0, yh, 3)))
        for x in (-0.20, 0.20, 0.27): f = Fr((x * hw / 0.66, yh + 0.10, z + 0.012), 65); lump('bbk%d' % (x * 100), f, [(rr(0.028, 0.045), -0.03), (rr(0.028, 0.045), 0.018)], M['trim']); plate('bbr%d' % (x * 100), f, rr(0.020, 0.024), M['red'], 0.0188)
        for sg in (-1, 1): web('bbelt%d' % sg, [(sg * (hw - 0.05), t[1] + 0.02, t[2] + 0.005), (sg * (hw - 0.055), t[1] - 0.055, t[2] - 0.03), (sg * (hw - 0.03), y1 + 0.06, z + 0.25), (sg * (hw + 0.012), y1 - 0.02, z + 0.02)], 0.046, M['web'], (1, 0.0, 0.0), 3)
        # (the sides behind the doors, down to the seat)
    # ---- behind the wheel
    def column(s, m, stalk, tipm=None, long=0.135, tips=None):
        W = s.wheel; R = []
        for c, w, h0, h1, k in ((-0.040, 0.054, 0.048, -0.056, 0.012), (-0.075, 0.066, 0.052, -0.066, 0.016), (-0.17, 0.068, 0.046, -0.076, 0.018), (-0.30, 0.066, 0.030, -0.080, 0.018)): R.append([W(a, b, c) for a, b in ((-w + k, h1), (w - k, h1), (w, h1 + k), (w, h0 - k), (w - k, h0), (-w + k, h0), (-w, h0 - k), (-w, h1 + k))])
        loft('shroud', R, m, smooth=50)
        for sg in (-1, 1):
            P = [W(sg * 0.055, 0.012, -0.072), W(sg * 0.095, 0.020, -0.066), W(sg * (long + 0.01), 0.030, -0.058), W(sg * (long + 0.055), 0.036, -0.054)]; rod('stalk%d' % sg, P, [0.0085, 0.0072, 0.0095, 0.0100], stalk, 7, 2); a, b = W(sg * (long + 0.050), 0.0355, -0.0545), W(sg * (long + 0.066), 0.0375, -0.053); rod('stalkt%d' % sg, [a, b], [0.0108, 0.0085], tipm or stalk, 8, 1)
            q = W(sg * (long + 0.020), 0.0315, -0.0565); q2 = W(sg * (long + 0.026), 0.032, -0.056); rod('stalkr%d' % sg, [q, q2], 0.0112, tipm or s.M['satin'], 8, 1)
        rod('igcol', [W(0.060, -0.045, -0.105), W(0.072, -0.045, -0.100)], 0.017, s.M['trim'], 12, 1)
    # ---- a round dial down its tube: its face, a bright ring and the tube
    def dial(s, name, f, r, path, m, tube=0.030, chrome=None, n=28, texel=5.0, gloss=0.35):
        plate(name, f, circ(r, n), pic(name, path, gloss, texel)); R = [f.P(circ(r, n), 0.0), f.P(circ(r * 1.03, n), 0.004), f.P(circ(r * 1.10, n), tube), f.P(circ(r * 1.16, n), tube + 0.002)]; o = loft(name + 't', R, [chrome or s.M['satin'], m], (False, False), mi=lambda k, i: 0 if k == 0 else 1); turn(o, tuple(f.P([(0, 0)], 0.10)[0]))
    # ---- wells for cups: a plate with round holes in it, and the cups
    def wells(s, name, w, l, at, holes, d, m, mb):
        cx, cy, cz = at; o = slab(name, [(cx + a, cy + b) for a, b in rr(w, l, 0.012, 2)], 0, m, holes=[[(cx + x + a, cy + y + b) for a, b in circ(r, 18)] for x, y, r in holes]); place(o, (0, 0, cz), (-90, 0, 0)); turn(o, (cx, cy, cz + 1)); same(o)
        for i, (x, y, r) in enumerate(holes): f = Fr((cx + x, cy + y, cz), 90); o = loft(name + 'c%d' % i, [f.P(circ(r + 0.004, 18), 0.0015), f.P(circ(r, 18), 0.002), f.P(circ(r - 0.001, 18), -0.004), f.P(circ(r * 0.86, 18), -d)], [s.M['satin'], mb], (False, False), mi=lambda k, i: 0 if k < 2 else 1); turn(o, tuple(f.at + (0, 0, 0.02))); dot(name + 'b%d' % i, f, r * 0.87, mb, -d + 0.001, 18)
    # ---- the gear lever: its boot, a collar, the knob with the gears on it
    def lever(s, at, h, knobm, bootm, topsvg, w=0.085, l=0.105, r=0.0235, style='ball', lean=8):
        x, y, z = at; k = math.tan(math.radians(lean)); S4 = [(w, l, 0.020, 0.0), (w * 0.86, l * 0.84, 0.024, 0.014), (w * 0.80, l * 0.78, 0.022, 0.020), (w * 0.58, l * 0.54, 0.018, 0.034), (0.034, 0.036, 0.0165, h * 0.52), (0.030, 0.031, 0.0145, h * 0.60)]
        loft('boot', [[(x + a, y + b + dz * k, z + dz) for a, b in rr(ww, ll, rad, 3)] for ww, ll, rad, dz in S4], bootm, (False, True), smooth=50); f = Fr((x, y + h * 0.60 * k, z + h * 0.60), 90 - lean)
        T = h * 0.40 + r * 0.9; pr = [(0.0150, 0), (0.0165, 0.006), (0.0150, 0.010)] + ([(0.0145, 0.014), (r * 0.86, T * 0.42), (r * 1.02, T * 0.66), (r * 0.98, T * 0.86), (r * 0.74, T)] if style == 'ball' else [(0.0150, 0.014), (r * 0.80, T * 0.35), (r * 0.98, T * 0.72), (r * 0.98, T * 0.90), (r * 0.80, T)])
        loft('knob', [f.P(circ(a, 16, 1.0 if style == 'ball' else 1.14), c) for a, c in pr], [knobm, s.M['chrome']], (False, True), mi=lambda k, i: 1 if k < 2 else 0, smooth=60); dot('knobtop', f, r * 0.74, pic('knobtop', topsvg, 0.75, 2.2), T + 0.0006, 16); s.knob = tuple(f.P([(0, 0)], T * 0.7)[0])
GEARS = lambda n, c='#e9ecee', bg='#101113': f'<rect width="256" height="256" fill="{bg}"/><g stroke="{c}" stroke-width="7" fill="none"><path d="M' + ('62 84V172M106 84V172M150 84V172M194 84V172M62 128H194' if n == 6 else '78 84V172M128 84V172M178 84V172M78 128H178') + f'"/></g><g font-family="Liberation Sans" font-weight="700" font-size="40" fill="{c}" text-anchor="middle">' + ''.join(f'<text x="{x}" y="{y}">{q}</text>' for q, x, y in ((('R', 62, 72), ('1', 106, 72), ('2', 106, 212), ('3', 150, 72), ('4', 150, 212), ('5', 194, 72), ('6', 194, 212)) if n == 6 else (('1', 78, 72), ('2', 78, 212), ('3', 128, 72), ('4', 128, 212), ('5', 178, 72), ('R', 178, 212)))) + '</g>'


# ================================================================ pictures more than one of them uses
F1 = 'font-family="Montserrat"'; FA = 'font-family="Liberation Sans"'
def dialface(top, step, label, a0, a1, minor=2, red=None, num='#f4f7fa', tick='#dfe9f2', glow='#1e7fd0', bg='#07090d', size=66, font='Montserrat', mid='#0c1016', rim='#2a6fae', every=1, scale=1):
    """a dial with no needle, 1000 across: a0, a1: the degrees round from straight up (clockwise) where 0 and the top are"""
    P = lambda a, r: (500 + math.sin(math.radians(a)) * r, 500 - math.cos(math.radians(a)) * r); o = f'<defs><radialGradient id="g"><stop offset="0" stop-color="{mid}"/><stop offset=".62" stop-color="{bg}"/><stop offset=".97" stop-color="{bg}"/><stop offset="1" stop-color="{glow}"/></radialGradient></defs><rect width="1000" height="1000" fill="{bg}"/><circle cx="500" cy="500" r="500" fill="url(#g)"/><circle cx="500" cy="500" r="478" fill="none" stroke="{rim}" stroke-width="7"/>'
    n = round(top / step)
    if red: b = P(a0 + (a1 - a0) * red / top, 452); e = P(a1, 452); o += f'<path d="M{b[0]:.1f} {b[1]:.1f}A452 452 0 0 1 {e[0]:.1f} {e[1]:.1f}" stroke="#e0322b" stroke-width="22" fill="none"/>'
    for i in range(n * minor + 1): a = a0 + (a1 - a0) * i / (n * minor); big = i % minor == 0; p, q = P(a, 464), P(a, 404 if big else 432); o += f'<path d="M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}" stroke="{tick}" stroke-width="{13 if big else 7}"/>'
    for i in range(0, n + 1, every): p = P(a0 + (a1 - a0) * i / n, 338); o += f'<text x="{p[0]:.1f}" y="{p[1] + size * 0.36:.1f}" text-anchor="middle" font-family="{font}" font-weight="600" font-size="{size}" fill="{num}">{round(i * step / scale)}</text>'
    return o + f'<text x="500" y="850" text-anchor="middle" font-family="{font}" font-weight="600" font-size="60" fill="{num}">{label}</text>'
ICON = dict(      # (little pictures for buttons, about 0, 0, 60 or so across)
    demist='<path d="M-26 14Q0 -26 26 14Z" fill="none" stroke-width="5"/><path d="M-12 24q6 -8 0 -16t0 -16M4 24q6 -8 0 -16t0 -16M20 24" fill="none" stroke-width="4"/>', rear='<rect x="-26" y="-18" width="52" height="34" rx="5" fill="none" stroke-width="5"/><path d="M-12 26q6 -8 0 -16t0 -16M4 26q6 -8 0 -16t0 -16" fill="none" stroke-width="4"/>',
    fan='<g fill="none" stroke-width="5"><circle r="5"/><path d="M0 -6Q-4 -26 12 -24Q22 -16 4 -4M6 2Q24 8 14 22Q2 26 0 6M-6 2Q-24 12 -26 -4Q-20 -16 -5 -3"/></g>', ac='<text y="13" font-size="34" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">A/C</text>', auto='<text y="12" font-size="27" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">AUTO</text>',
    hazard='<path d="M0 -24L26 20H-26Z" fill="none" stroke-width="6"/><path d="M0 -9L12 12H-12Z" fill="none" stroke-width="4"/>', seat='<path d="M-12 -24L-4 12H18M-6 24H20" fill="none" stroke-width="7"/><path d="M4 0q5 -6 0 -12M14 0q5 -6 0 -12" fill="none" stroke-width="4"/>', car='<path d="M-28 12V0L-18 -4L-10 -16H12L22 -4L28 0V12Z" fill="none" stroke-width="5"/><circle cx="-14" cy="14" r="6"/><circle cx="15" cy="14" r="6"/>', lock='<rect x="-17" y="-4" width="34" height="26" rx="4"/><path d="M-10 -4V-14a10 10 0 0 1 20 0V-4" fill="none" stroke-width="5"/>',
    recirc='<path d="M-28 12V0L-18 -4L-10 -16H12L22 -4L28 0V12Z" fill="none" stroke-width="4"/><path d="M-8 6A8 8 0 1 1 6 6L2 0M6 6L-1 8" fill="none" stroke-width="4"/>', park='<circle r="19" fill="none" stroke-width="5"/><text y="11" font-size="31" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">P</text><path d="M-25 -16A30 30 0 0 0 -25 16M25 -16A30 30 0 0 1 25 16" fill="none" stroke-width="5"/>', phone='<path d="M-20 -14Q-22 14 14 22L22 12L10 4L4 9Q-6 4 -8 -5L-2 -11L-10 -22Z"/>', note='<path d="M-10 18V-18L18 -24V12" fill="none" stroke-width="6"/><ellipse cx="-17" cy="18" rx="9" ry="7"/><ellipse cx="11" cy="12" rx="9" ry="7"/>', nav='<path d="M0 -26L20 22L0 12L-20 22Z"/>', apps=''.join(f'<rect x="{x}" y="{y}" width="17" height="17" rx="4"/>' for x in (-22, 5) for y in (-22, 5)), voice='<rect x="-8" y="-26" width="16" height="30" rx="8"/><path d="M-17 -6a17 17 0 0 0 34 0M0 12V24" fill="none" stroke-width="5"/>', start='<text y="-2" font-size="21" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">START</text><text y="20" font-size="21" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">STOP</text>', plus='<path d="M-14 0H14M0 -14V14" stroke-width="7"/>', minus='<path d="M-14 0H14" stroke-width="7"/>', cruise='<path d="M-22 14A24 24 0 1 1 22 14M0 6L14 -12" fill="none" stroke-width="5"/>', eco='<text y="10" font-size="28" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">ECO</text>', up='<path d="M-14 8L0 -8L14 8" fill="none" stroke-width="6"/>', down='<path d="M-14 -8L0 8L14 -8" fill="none" stroke-width="6"/>', left='<path d="M8 -14L-8 0L8 14" fill="none" stroke-width="6"/>', right='<path d="M-8 -14L8 0L-8 14" fill="none" stroke-width="6"/>', ok='<text y="10" font-size="28" font-weight="700" text-anchor="middle" stroke="none" font-family="Liberation Sans">OK</text>')
def ic(name, x, y, k=1.0, c='#eceff1'): return f'<g transform="translate({x} {y}) scale({k})" fill="{c}" stroke="{c}" stroke-linecap="round" stroke-linejoin="round">{ICON[name]}</g>'


# ================================================================ NAN'S CAPTUR
def cap_map():
    roads = 'M-20 640Q180 600 300 660T640 600T860 640|M210 180V1000|M210 420H520L620 300H860|M520 420V900|M620 300V120|M-20 820H420L520 780|M700 610V940|M700 780H860|M330 660V820|M80 640V400H210|M400 420V260H210'.split('|')
    return svg('cap_map', 820, 1040, f'''<rect width="820" height="1040" fill="#e9efe3"/><path d="M0 130H330V400H0ZM560 660H820V760H560ZM240 700H310V800H240Z" fill="#cfe3bf"/><path d="M-20 900Q160 850 330 900T640 930T840 880V1060H-20Z" fill="#a9d3ee"/><path d="M640 120Q700 260 840 240V100H640Z" fill="#cfe3bf"/>
{''.join(f'<path d="{r}" fill="none" stroke="#c4c9c0" stroke-width="{30 if i == 0 else 22}"/>' for i, r in enumerate(roads))}{''.join(f'<path d="{r}" fill="none" stroke="{"#ffe08a" if i == 0 else "#ffffff"}" stroke-width="{22 if i == 0 else 15}"/>' for i, r in enumerate(roads))}
<g fill="#c9ccc4">{''.join(f'<rect x="{x}" y="{y}" width="34" height="26" rx="3"/>' for x, y in ((250, 470), (300, 470), (350, 470), (440, 470), (440, 520), (250, 560), (300, 560), (560, 460), (560, 510), (560, 380), (680, 340), (740, 340), (130, 700), (60, 700), (130, 760), (570, 700), (740, 640), (640, 180), (100, 480), (100, 540)))}</g>
<path d="M330 812V662Q420 660 520 625V420L620 300" fill="none" stroke="#fff" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/><path d="M330 812V662Q420 660 520 625V420L620 300" fill="none" stroke="#1f6fe5" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>
<g transform="translate(330 790)"><circle r="46" fill="#1f6fe5" fill-opacity=".22"/><path d="M0 -34L25 27L0 14L-25 27Z" fill="#1f6fe5" stroke="#fff" stroke-width="6"/></g>
<g transform="translate(620 290)"><path d="M0 12C-52 -46 -50 -118 0 -118S52 -46 0 12Z" fill="#d6303a" stroke="#fff" stroke-width="6"/><path d="M-26 -62L0 -88L26 -62V-38H-26Z" fill="#fff"/></g>
<g {F1} font-weight="600" font-size="27" fill="#59655a"><text x="30" y="630" transform="rotate(-5 30 630)">Sea Front Road</text><text x="44" y="250" font-size="30">Playing Field</text><text x="560" y="1000" fill="#3a7aa8" font-size="30">The Sea</text></g>
<rect width="820" height="70" fill="#14161a"/><g {F1} font-weight="600" font-size="36" fill="#f3f5f7"><text x="34" y="48">10:24</text><text x="786" y="48" text-anchor="end">4°C</text></g>
<rect x="28" y="92" width="560" height="112" rx="26" fill="#fff"/><rect x="28" y="92" width="560" height="112" rx="26" fill="none" stroke="#c9ced2" stroke-width="3"/><path d="M64 156L92 128L120 156V180H64Z" fill="#d6303a"/><text x="142" y="142" {F1} font-weight="800" font-size="43" fill="#16181c" dy="6">HOME: NAN'S</text><text x="142" y="186" {F1} font-weight="600" font-size="27" fill="#4d565e">8 min · 2.4 miles</text>
<rect y="912" width="820" height="128" fill="#14161a"/>{ic('nav', 84, 976, 1.35, '#4aa3ff')}{ic('note', 246, 976, 1.35)}{ic('phone', 410, 976, 1.35)}{ic('car', 574, 976, 1.35)}{ic('apps', 736, 976, 1.35)}''')
def cap_dials():
    """the wide panel in front of the driver: room in its middle for the speed (the game writes it)"""
    return svg('cap_dials', 1240, 450, f'''<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0d14"/><stop offset="1" stop-color="#121a28"/></linearGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3c58" stop-opacity="0"/><stop offset="1" stop-color="#3c5b88"/></linearGradient><radialGradient id="h"><stop offset="0" stop-color="#2a63b8" stop-opacity=".55"/><stop offset="1" stop-color="#2a63b8" stop-opacity="0"/></radialGradient></defs><rect width="1240" height="450" fill="url(#b)"/><ellipse cx="620" cy="215" rx="330" ry="190" fill="url(#h)"/>
<path d="M455 60A190 190 0 0 0 455 372M785 60A190 190 0 0 1 785 372" fill="none" stroke="#2c4468" stroke-width="20"/><path d="M430 340A190 190 0 0 0 455 372M785 372A190 190 0 0 0 822 316" fill="none" stroke="#5ab0ff" stroke-width="20"/><text x="620" y="318" text-anchor="middle" {F1} font-weight="600" font-size="46" fill="#b9cbe2">mph</text><path d="M560 450L596 350H644L680 450Z" fill="url(#r)"/>
<g {F1} font-weight="600" fill="#f2f6fb"><text x="60" y="62" font-size="38">10:24</text><g fill="#9fb3cc" font-size="30"><text x="84" y="164">Fuel</text><text x="84" y="298">Trip</text></g><text x="84" y="212" font-size="46">310 miles</text><text x="84" y="346" font-size="46">12.4 miles</text></g>
<rect x="908" y="112" width="272" height="250" rx="26" fill="#1a2740"/><g transform="translate(972 182)" fill="none" stroke="#8fd0ff" stroke-width="5.5" stroke-linecap="round">{''.join(f'<path transform="rotate({a})" d="M0 0V-34M-9 -30L0 -21L9 -30M-7 -16L0 -9L7 -16"/>' for a in range(0, 360, 60))}</g><text x="1024" y="202" {F1} font-weight="700" font-size="58" fill="#fff">4°C</text><g {F1} font-weight="700" fill="#fff"><text x="936" y="268" font-size="33" fill="#9fb3cc">OUTSIDE</text><text x="936" y="320" font-size="46">Frosty</text></g>
<g {F1} font-weight="600" font-size="28" fill="#9fb3cc"><text x="60" y="420">1,225 miles</text></g><g fill="#43c26b" transform="translate(1000 408)"><path d="M-22 0L-4 -14V-5H4V-14L22 0L4 14V5H-4V14Z"/></g>{ic('lock', 1080, 408, 0.7, '#9fb3cc')}{ic('park', 1150, 408, 0.75, '#e5463c')}''')
def cap_keys():
    k = 1000 / 8; I = ['demist', 'rear', 'seat', 'hazard', 'lock', 'car', 'cruise', 'park']; return svg('cap_keys', 1000, 170, '<rect width="1000" height="170" fill="#1a1b1e"/>' + ''.join(f'<rect x="{i * k + 3:.0f}" y="3" width="{k - 6:.0f}" height="164" rx="8" fill="#2a2c30"/>' + ic(q, i * k + k / 2, 74, 1.15, '#ff5147' if q == 'hazard' else '#f0f2f4') + (f'<rect x="{i * k + k / 2 - 16:.0f}" y="132" width="32" height="8" rx="4" fill="{"#ffb347" if q == "rear" else "#4b4e54"}"/>' if q not in ('hazard',) else '') for i, q in enumerate(I)))
def cap_heat(): return svg('cap_heat', 1000, 250, f'''<rect width="1000" height="250" fill="#0e0f12"/><g {F1} font-weight="600" fill="#f4f6f8" text-anchor="middle"><text x="95" y="132" font-size="66">21°</text><text x="905" y="132" font-size="66">21°</text><text x="500" y="98" font-size="44" fill="#9fd0ff">AUTO</text></g><g fill="#4aa3ff">{''.join(f'<rect x="{432 + i * 24}" y="{150 - i * 6}" width="15" height="{22 + i * 6}" rx="3" fill="{"#4aa3ff" if i < 3 else "#39404a"}"/>' for i in range(6))}</g><path d="M60 170H130" stroke="#e5463c" stroke-width="7"/><path d="M870 170H940" stroke="#e5463c" stroke-width="7"/>''')


def dash(s, X, prof, m, mi, hole=None, name='dash'): return sheet(name, [[(x, *p) for p in prof(x)] for x in X], m, mi, hole, to=(0, 0.3, 1.3), smooth=42)


@thing('captur-in', tex=1024, tris=12000, ref='captur', origin=(0, 0, 0), ao=0.62, cage=0.012, view=(0, 90))
def captur_in():
    s = Cab('captur'); s.shelf = 1.03; s.back = 1.40; M = s.M; sx = s.sx
    # what it's covered in
    def top(n, x, y, z, c, b):
        d = n.math('SUBTRACT', y, -0.60); p = n.math('GREATER_THAN', x, 0.004); st = n.mul(ndash(n, d, x), p); gv = n.mul(nline(n, n.math('SUBTRACT', d, 0.006), 0.0026), p); return dict(col=n.mix(n.mix(c, '#0c0c0d', n.mul(gv, 0.7)), '#a9acb1', st), bump=n.bump(n.math('SUBTRACT', st, gv), 0.0016, b))
    def low(n, x, y, z, c, b):
        g = n.mul(nline(n, nbox(n, x, z, 0.415, 0.735, 0.262, 0.079, 0.022), 0.0034), n.math('LESS_THAN', y, -0.3)); g2 = nline(n, nbox(n, x, z, sx - 0.02, 0.735, 0.20, 0.080, 0.03), 0.003); q = n.math('MAXIMUM', g, n.mul(g2, 0.8)); return dict(col=n.mix(c, '#060607', n.mul(q, 0.92)), bump=n.bump(n.math('SUBTRACT', 1.0, q), 0.004, b))
    TOP = soft('dtop', '#484a4f', 0.17, 1.0); SEAM = soft('dseam', '#484a4f', 0.17, 2.3, top); LOW_ = soft('dlow', '#45474c', 0.2, 0.9, low); CLOTH = weave('dcloth', '#76797f', '#a9acb2', 0.0046, 0.08, 2.0, 0.0011); GAIT = soft('gait', '#34363a', 0.3, 1.2, size=0.004)
    pas = [(None, s.wz0 - 0.008), (-0.80, 1.022), (-0.64, 1.030), (-0.545, 1.026), (-0.500, 1.006), (-0.497, 0.984), (-0.494, 0.922), (-0.470, 0.902), (-0.450, 0.850), (-0.444, 0.775), (-0.447, 0.700), (-0.470, 0.648), (-0.560, 0.628), (-0.90, 0.67)]
    drv = [(None, s.wz0 - 0.008), (-0.80, 1.026), (-0.655, 1.050), (-0.545, 1.066), (-0.468, 1.048), (-0.556, 1.032), (-0.517, 0.916), (-0.462, 0.905), (-0.446, 0.850), (-0.440, 0.775), (-0.447, 0.700), (-0.470, 0.648), (-0.560, 0.628), (-0.90, 0.67)]
    def prof(x):
        w = float(1 - sm(abs(x - sx), 0.140, 0.190)); return [(s.front(x) if a[0] is None else a[0] * (1 - w) + b[0] * w + (0.02 * (abs(x) / 0.75) ** 4 if a[1] > 0.65 else 0), a[1] * (1 - w) + b[1] * w) for a, b in zip(pas, drv)]
    X = [-0.78, -0.735, -0.700, -0.612, -0.555, -0.540, -0.522, -0.505, -0.44, -0.365, -0.29, -0.225, -0.208, -0.190, -0.175, -0.160, -0.105, -0.092, 0.0, 0.092, 0.112, 0.222, 0.32, 0.42, 0.52, 0.612, 0.700, 0.735, 0.78]; ix = lambda x: X.index(x)
    V = [(-0.700, -0.612), (-0.160, -0.105), (0.112, 0.222), (0.612, 0.700)]; vh = [(ix(a), ix(b)) for a, b in V]
    dash(s, X, prof, [TOP, M['trim'], CLOTH, LOW_, M['under'], SEAM], lambda i, j: 5 if j == 2 and X[i] > -0.01 else 0 if j < 4 else (1 if j == 4 else (2 if X[i] > 0.05 else 1) if j == 5 else 1 if j == 6 else 4 if j > 11 else 3), lambda i, j: (j == 5 and any(a <= i < b for a, b in vh)) or (j == 9 and ix(-0.092) <= i < ix(0.092)))
    for k, (a, b) in enumerate(V): m = (a + b) / 2; vent('vent%d' % k, Fr((m, prof(m)[5][0] / 2 + prof(m)[6][0] / 2, 0.953), 3), b - a, 0.062, 4, M, frame=M['satin'], bw=0.005, r=0.006, upright=2 if b - a > 0.1 else 1)
    key('line', Fr((0.417, -0.482, 0.914), 40), 0.62, 0.0075, 0.004, M['satin'], bev=0.0015)
    # the wide panel under its hood
    s.panel = f = Fr((sx, -0.5215, 0.973), 21); lump('pan', f, [(rr(0.272, 0.108, 0.010), -0.02), (rr(0.272, 0.108, 0.010), -0.002), (rr(0.268, 0.104, 0.009), 0.0)], M['black']); plate('panface', f, rr(0.248, 0.090, 0.006), pic('dials', cap_dials(), 0.6, 5.6), 0.0006)
    # the tall tablet, turned a little to the driver
    s.screen = f = Fr((0.004, -0.446, 0.975), 14, 9); lump('tab', f, [(rr(0.150, 0.20, 0.02), -0.035), (rr(0.188, 0.240, 0.014, 3), -0.014), (rr(0.188, 0.240, 0.014, 3), -0.002), (rr(0.183, 0.235, 0.012, 3), 0.0)], M['black'], back=True); plate('tabface', f, rr(0.172, 0.218, 0.008), pic('map', cap_map(), 0.72, 5.4), 0.0006)
    # under it: a row of piano keys, then the heater
    f = Fr((0.0, -0.4445, 0.835), 12); KP = pic('keys', cap_keys(), 0.55, 3.4); lump('stack', f, [(rr(0.196, 0.070, 0.008), -0.03), (rr(0.196, 0.070, 0.008), 0.004), (rr(0.192, 0.066, 0.007), 0.006)], M['black'])
    g = f.to(0, 0.0175, 0.006)
    for i in range(8): a = (i - 3.5) * 0.0232; key('pk%d' % i, g.to(a, 0, 0), 0.0218, 0.026, 0.0085, KP, bev=0.003, pic=(0.1856, 0.030), uvf=g)
    g = f.to(0, -0.0165, 0.0066); plate('heat', g, rr(0.184, 0.030, 0.003), pic('heatp', cap_heat(), 0.7, 4.2))
    for a in (-0.052, -0.030, 0.030, 0.052): lump('tog%.0f' % (a * 1000), g.to(a, 0, 0), [(rr(0.013, 0.024), 0), (rr(0.010, 0.016), 0.010), (rr(0.009, 0.0045), 0.0135)], M['satin'])
    # the shelf under that, with a pad to charge a phone on
    f = Fr((0, -0.4455, 0.7375), 0); recess('cub', f, 0.184, 0.075, 0.13, M['trim'], M['hole'], 0.95); pad = svg('cap_pad', 400, 300, '<rect width="400" height="300" fill="#1c1d20"/><g stroke="#3b3d42" stroke-width="7" fill="none"><circle cx="200" cy="150" r="70"/><path d="M212 108L178 158H222L188 196" stroke="#8f959c"/></g>'); plate('pad', Fr((0, -0.505, 0.7035), 88), rr(0.15, 0.10, 0.012), pic('pad', pad, 0.15, 0.8))
    # the middle: gear lever, brake switch, two cups, the arm rest with its lid
    hw = 0.096; cs = [(-0.47, 0.697), (-0.335, 0.700), (-0.322, 0.708), (-0.10, 0.694), (-0.085, 0.680), (0.075, 0.672), (0.088, 0.672), (0.36, 0.672), (0.372, 0.655), (0.376, 0.35)]; ch = 0.048
    G = [[(q * k, y, z0) for q, k, z0 in ((-1, hw + 0.006, 0.36), (-1, hw + 0.002, 0.52), (-1, hw, z - 0.012), (-1, hw - 0.010, z), (-1, ch, z), (1, ch, z), (1, hw - 0.010, z), (1, hw, z - 0.012), (1, hw + 0.002, 0.52), (1, hw + 0.006, 0.36))] for y, z in cs]; sheet('cons', G, [LOW_, M['trim'], M['black']], lambda i, j: 2 if i in (2,) and j in (3, 4, 5) else 1 if j in (2, 3, 4, 5, 6) else 0, lambda i, j: i == 4 and j == 4, to=(0, 0, 9))
    sheet('consf', [[(k * 0.102, -0.47, 0.70), (k * 0.102, -0.47, 0.35)] for k in (-1, 1)], LOW_); s.wells('cup', 0.098, 0.162, (0, -0.005, 0.6765), [(0, -0.0395, 0.037), (0, 0.0395, 0.037)], 0.062, M['trim'], M['rubber'])
    s.lever((0.0, -0.225, 0.703), 0.125, M['black'], GAIT, svg('gears6', 256, 256, GEARS(6)), w=0.090, l=0.110); ring('bootf', Fr((0.0, -0.225, 0.7015), 86.4), rr(0.106, 0.126, 0.024, 3), rr(0.090, 0.110, 0.020, 3), 0.004, M['satin'])
    b = svg('cap_brake', 300, 300, '<rect width="300" height="300" fill="#1f2023"/>' + ic('park', 150, 135, 2.6, '#f2f4f5') + '<rect x="118" y="236" width="64" height="12" rx="6" fill="#e5463c"/>'); BK = pic('brake', b, 0.4, 1.6); f = Fr((-0.070, -0.135, 0.6975), 86.4); lump('epb', f, [(rr(0.028, 0.034), 0), (rr(0.026, 0.030), [0.004, 0.004, 0.010, 0.010])], BK)
    f = Fr((0.070, -0.135, 0.6975), 86.4); knob('go', f, 0.0165, 0.006, M['satin'], 16, cap=pic('go', svg('cap_go', 256, 256, '<rect width="256" height="256" fill="#141518"/>' + ic('start', 128, 120, 3.3, '#fff')), 0.6, 1.8))
    AR = soft('armr', '#484a4f', 0.2, 0.9, lambda n, x, y, z, c, b: dict(col=n.mix(c, '#9ea1a6', ndash(n, n.math('SUBTRACT', n.math('ABSOLUTE', x), 0.066), y)))); lump('armb', Fr((0, 0.228, 0.665), 90), [(rr(0.180, 0.262, 0.018, 3), 0), (rr(0.180, 0.262, 0.018, 3), 0.075), (rr(0.184, 0.268, 0.020, 3), 0.079), (rr(0.184, 0.268, 0.022, 3), 0.104), (rr(0.170, 0.252, 0.022, 3), 0.114), (rr(0.13, 0.21, 0.02, 3), 0.117)], [M['trim'], AR], mi=lambda i, j: 1 if i > 1 else 0, smooth=60)
    key('glovh', Fr((0.415, -0.4415, 0.795), 5), 0.10, 0.014, 0.008, M['trim'], bev=0.003)
    # doors, seats, the rest
    INS = soft('dins', '#64666c', 0.1, 0.75, lambda n, x, y, z, c, b: dict(col=n.mix(c, '#a9acb1', ndash(n, n.math('SUBTRACT', z, 0.948), y, 0.0016)))); DT = soft('dtopd', '#484a4f', 0.17, 0.75); DL = soft('dlowd', '#434549', 0.2, 0.6)
    for sg in (-1, 1): s.door(sg, -0.86, 0.305, False, (DT, CLOTH2(), DL), 0.86, (2, 2) if sg < 0 else (1, 1), (-0.44, 0.20)); s.door(sg, 0.415, s.PC - 0.02, True, (DT, CLOTH2(), DL), 0.875, (1, 1), (0.60, 1.12))
    C = seatcloth('cloth', '#404247', ('#85888e', '#b0b3b9'), '#dcdee2', 0.60, ribs=9, band=(0.815, 0.85, '#e6e8ea'), ribw=0.06); CB = seatcloth('bcloth', '#404247', ('#85888e', '#b0b3b9'), '#dcdee2', 0.90, split=((-0.61, 0.32), (0.0, 0.20), (0.61, 0.32)), ribs=0, texel=0.55); HD = seatcloth('hcloth', '#404247', ('#404247', '#505258'), '#dcdee2', 0.72, texel=0.6); SB = soft('seatb', '#3b3d41', 0.18, 0.45)
    for x in (sx, -sx): s.frontseat(x, C, HD, SB)
    s.bench(CB, HD, SB); s.belts(); s.shell(); s.above(); s.floor(); s.column(M['trim'], M['trim'], M['black'])
    places(s)
def CLOTH2(): return weave('dcloth2', '#6f7278', '#a0a3a9', 0.0052, 0.08, 0.8, 0.0009, framed('#484a4f', '#434549'))


# ================================================================ KAREN'S ECOSPORT
def blend(T, ws):
    """several cross-sections of a dashboard mixed: T = [the plain one, others...], ws = how much of each other one"""
    o = np.array(T[0], 'f8')
    for q, w in zip(T[1:], ws): o = o * (1 - w) + np.array(q, 'f8') * w
    return o
def roundvent(s, name, f, r, m, slats=4, d=0.020, n=18, lining=None, spokes=0):
    """a round air vent standing out of the dashboard in its own pod"""
    M = s.M; R = [f.P(circ(r + 0.010, n), -0.012), f.P(circ(r + 0.0085, n), d - 0.004), f.P(circ(r + 0.006, n), d), f.P(circ(r + 0.001, n), d - 0.0005), f.P(circ(r - 0.001, n), d - 0.007), f.P(circ(r - 0.006, n), 0.0)]
    o = loft(name, R, [M['trim'], m, lining or M['slat'], M['slat']], (False, False), mi=lambda k, i: 0 if k == 0 else 1 if k < 3 else k - 1, smooth=50); fr = o.data.polygons[2 * n + 1]
    if fr.normal.dot(Vector(f.n)) < 0: o.data.flip_normals()
    dot(name + 'b', f, r - 0.005, M['hole'], 0.0005, n)
    for i in range(slats):
        b = ((i + 0.5) / slats - 0.5) * 2 * (r - 0.005); w = math.sqrt(max(1e-6, (r - 0.004) ** 2 - b * b)); th = 0.0011; P = np.concatenate([f.P([(-w, b - th - 0.002), (w, b - th - 0.002), (w, b + th - 0.002), (-w, b + th - 0.002)], d - 0.007), f.P([(-w, b + 0.003), (w, b + 0.003)], d - 0.017)]); o = mesh(name + 's%d' % i, P, [(0, 1, 2, 3), (3, 2, 5, 4), (1, 0, 4, 5)], M['slat'], 30); turn(o, away=tuple(P.mean(0))); same(o)
    key(name + 't', f.to(0, 0, d - 0.008), 0.009, 0.013, 0.005, m, bev=0.0015)
def eco_speed(): return svg('eco_speed', 1000, 1000, dialface(140, 20, 'mph', -128, 128, 4, None, '#eef7ff', '#bfe3ff', '#1c86e0', '#05080c', 82, 'Montserrat', '#0c1a28', '#2f9bf0'))
def eco_revs(): return svg('eco_revs', 1000, 1000, dialface(7, 1, 'rpm x 1000', -128, 128, 4, 6, '#eef7ff', '#bfe3ff', '#1c86e0', '#05080c', 92, 'Montserrat', '#0c1a28', '#2f9bf0'))
def eco_info(): return svg('eco_info', 420, 480, f'''<rect width="420" height="480" fill="#04090f"/><g {FA} font-weight="700" fill="#7fd0ff" text-anchor="middle"><text x="210" y="86" font-size="54">Range</text><text x="210" y="164" font-size="70" fill="#e8f7ff">265 mi</text><path d="M40 200H380" stroke="#1f5f8c" stroke-width="5"/><text x="210" y="272" font-size="54">4°C</text><path d="M40 306H380" stroke="#1f5f8c" stroke-width="5"/><text x="210" y="370" font-size="42">38,204 mi</text></g><g transform="translate(84 424)" stroke="#7fd0ff" stroke-width="6" fill="none"><path d="M0 -20H30V22H0ZM30 -6H42V14"/></g>{''.join(f'<rect x="{150 + i * 32}" y="406" width="24" height="36" fill="{"#7fd0ff" if i < 5 else "#123449"}"/>' for i in range(7))}''')
def eco_radio(): return svg('eco_radio', 960, 520, f'''<rect width="960" height="520" fill="#030a12"/><g {FA} font-weight="700" fill="#8fd8ff"><text x="40" y="74" font-size="54">FM  98.4</text><text x="920" y="74" font-size="54" text-anchor="end">10:24</text><path d="M30 104H930" stroke="#1f6fa6" stroke-width="6"/><text x="480" y="238" font-size="112" text-anchor="middle" fill="#eefaff" textLength="860" lengthAdjust="spacingAndGlyphs">CHRISTMAS FM</text><text x="480" y="334" font-size="60" text-anchor="middle">Carols all day long</text><path d="M30 384H930" stroke="#1f6fa6" stroke-width="6"/><g font-size="52" text-anchor="middle"><text x="130" y="464">Preset</text><text x="370" y="464">List</text><text x="610" y="464">Tune</text><text x="840" y="464">Sound</text></g></g>''')
def eco_cluster():
    """the button cluster: like an old mobile phone, a V of keys round a big knob"""
    k = lambda x, y, w, h, s, fs=30: f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="9" fill="#3a3c41" stroke="#0a0a0c" stroke-width="4"/>' + (ic(s[1:], x, y, 0.62, '#bfe6ff') if s[0] == '*' else f'<text x="{x}" y="{y + fs * 0.36}" {FA} font-weight="700" font-size="{fs}" text-anchor="middle" fill="#bfe6ff">{s}</text>')
    o = '<rect width="800" height="640" fill="#26282b"/><rect x="180" y="20" width="440" height="22" rx="10" fill="#08080a"/>'
    for i, (x, q) in enumerate(((112, 'RADIO'), (112, 'CD/AUX'), (688, 'MENU'), (688, '*phone'))): y = 104 + (i % 2) * 86; o += k(x + (14 if x < 400 else -14) * (i % 2), y, 150, 70, q, 28)
    for i in range(10): r, c = divmod(i, 5); o += k(400 + (c - 2) * 96, 486 + r * 76, 88, 62, str((i + 1) % 10), 36)
    return svg('eco_cluster', 800, 640, o + k(150, 300, 130, 70, '*left') + k(650, 300, 130, 70, '*right') + k(262, 402, 120, 54, 'TA', 28) + k(538, 402, 120, 54, 'INFO', 26) + k(400, 410, 130, 54, 'SOUND', 26))
def eco_heat():
    c = 900 / 3; o = '<rect width="900" height="320" fill="#26282b"/>'
    for i in range(3):
        x = c * i + c / 2; o += f'<circle cx="{x}" cy="160" r="88" fill="#1a1b1e"/>'
        for a in range(-120, 121, 24): r = math.radians(a); col = ('#4aa8ff' if a < 0 else '#ff5a4a') if i == 0 else '#cfe9ff'; o += f'<circle cx="{x + math.sin(r) * 116:.0f}" cy="{160 - math.cos(r) * 116:.0f}" r="{6 + (a + 120) / 40 if i == 1 else 7:.1f}" fill="{col}"/>'
    return svg('eco_heat', 900, 320, o + ic('fan', 450, 36, 0.9, '#cfe9ff') + ic('demist', 750, 34, 0.8, '#cfe9ff') + ic('seat', 292, 278, 0.7, '#cfe9ff') + ic('ac', 600, 280, 0.8, '#cfe9ff'))
def eco_row(): I = ('lock', 'rear', 'hazard', 'demist', 'recirc'); return svg('eco_row', 1000, 170, '<rect width="1000" height="170" fill="#26282b"/>' + ''.join(f'<rect x="{i * 200 + 5}" y="4" width="190" height="162" rx="14" fill="#3a3c41"/>' + ic(q, i * 200 + 100, 78, 1.4, '#ff5a4a' if q == 'hazard' else '#bfe6ff') + ('' if q == 'hazard' else f'<rect x="{i * 200 + 80}" y="138" width="40" height="8" rx="4" fill="#4aa8ff"/>') for i, q in enumerate(I)))


@thing('ecosport-in', tex=1024, tris=12000, ref='ecosport', origin=(0, 0, 0), ao=0.62, cage=0.012, view=(0, 90))
def ecosport_in():
    s = Cab('ecosport', dict(hard='#434548', trim='#383a3d', satin='#c3c7cb', pil='#c9c6c1')); s.shelf = 1.08; s.back = 1.37; M = s.M; sx = s.sx; BLUE = mat('blue', '#4db4ff', 0.7, texel=0.8)
    def low(n, x, y, z, c, b):
        g = n.mul(nline(n, nbox(n, x, z, 0.415, 0.765, 0.262, 0.082, 0.03), 0.0034), n.math('LESS_THAN', y, -0.3)); g2 = nline(n, nbox(n, x, z, sx - 0.02, 0.765, 0.20, 0.080, 0.03), 0.003); q = n.math('MAXIMUM', g, n.mul(g2, 0.8)); return dict(col=n.mix(c, '#0a0a0b', n.mul(q, 0.92)), bump=n.bump(n.math('SUBTRACT', 1.0, q), 0.004, b))
    def top(n, x, y, z, c, b): g = n.mul(nline(n, nbox(n, x, y, 0.415, -0.70, 0.19, 0.075, 0.02), 0.003), n.math('GREATER_THAN', z, 1.0)); return dict(col=n.mix(c, '#0a0a0b', n.mul(g, 0.85)), bump=n.bump(n.math('SUBTRACT', 1.0, g), 0.003, b))
    TOP = soft('dtop', '#46484b', 0.18, 1.1, top, size=0.0042, bump=0.0008); LOW_ = soft('dlow', '#434548', 0.2, 0.9, low, size=0.0042, bump=0.0007); GAIT = soft('gait', '#34363a', 0.3, 1.2, size=0.004); BAND = mat('band', '#26282b', 0.75, texel=0.9)
    # the dashboard: plain in front of the passenger; a hood over the two dials; a little peak in the middle over the screen
    pas = [(0, 1.062), (-0.80, 1.074), (-0.64, 1.076), (-0.540, 1.068), (-0.494, 1.040), (-0.482, 1.030), (-0.470, 0.936), (-0.454, 0.910), (-0.442, 0.860), (-0.437, 0.800), (-0.440, 0.725), (-0.466, 0.672), (-0.560, 0.650), (-0.88, 0.70)]
    drv = [(0, 1.062), (-0.80, 1.078), (-0.660, 1.090), (-0.535, 1.096), (-0.448, 1.078), (-0.572, 1.058), (-0.516, 0.914), (-0.446, 0.905), (-0.436, 0.860), (-0.432, 0.800), (-0.440, 0.725), (-0.466, 0.672), (-0.560, 0.650), (-0.88, 0.70)]
    mid = [(0, 1.062), (-0.80, 1.082), (-0.690, 1.112), (-0.590, 1.122), (-0.500, 1.106), (-0.566, 1.090), (-0.530, 1.024), (-0.488, 1.012), (-0.446, 0.880), (-0.432, 0.800), (-0.440, 0.725), (-0.466, 0.672), (-0.560, 0.650), (-0.88, 0.70)]
    def prof(x): w = float(1 - sm(abs(x - sx), 0.142, 0.188)); k = float(1 - sm(abs(x), 0.066, 0.092)); q = blend([pas, drv, mid], (w, k)); q[0, 0] = s.front(x); return [(y + (0.02 * (abs(x) / 0.75) ** 4 if z > 0.68 else 0), z) for y, z in q]
    X = [-0.775, -0.735, -0.695, -0.628, -0.560, -0.543, -0.526, -0.508, -0.497, -0.43, -0.355, -0.28, -0.213, -0.202, -0.185, -0.169, -0.160, -0.106, -0.092, -0.079, -0.066, 0.0, 0.066, 0.079, 0.092, 0.106, 0.160, 0.24, 0.34, 0.44, 0.54, 0.628, 0.695, 0.735, 0.775]; ix = lambda x: X.index(x); V = [(-0.695, -0.628), (-0.160, -0.106), (0.106, 0.160), (0.628, 0.695)]; vh = [(ix(a), ix(b)) for a, b in V]
    dash(s, X, prof, [TOP, M['trim'], BAND, LOW_, M['under']], lambda i, j: 0 if j < 4 else (2 if 0.15 < X[i] < 0.62 and j == 5 else 0 if X[i] > 0.1 or X[i] < -0.56 else 1) if j in (4, 5) else 4 if j > 11 else 3, lambda i, j: (j == 5 and any(a <= i < b for a, b in vh)) or (j == 9 and ix(-0.092) <= i < ix(0.092)))
    for k, (a, b) in enumerate(V): m = (a + b) / 2; P = prof(m); vent('vent%d' % k, Fr((m, (P[5][0] + P[6][0]) / 2, 0.983), 7), b - a, 0.092, 6, M, frame=M['satin'], bw=0.006, r=0.010, upright=1, out=0.008)
    key('line', Fr((0.392, -0.4735, 0.932), 30), 0.42, 0.007, 0.005, M['satin'], bev=0.0015)
    # two deep round dials lit blue, a little screen between
    s.dialL = Fr((sx + 0.0805, -0.520, 0.977), 20); s.dialR = Fr((sx - 0.0805, -0.520, 0.977), 20)
    for n, f, p in (('dialL', s.dialL, eco_revs()), ('dialR', s.dialR, eco_speed())): s.dial(n, f, 0.0535, p, M['black'], 0.026, M['satin'], 26, 5.2)
    plate('dback', Fr((sx, -0.519, 0.977), 20), rr(0.31, 0.135, 0.02), M['trim'], -0.0015); f = Fr((sx, -0.509, 0.982), 20); lump('dinf', f, [(rr(0.050, 0.060, 0.006), -0.015), (rr(0.050, 0.060, 0.006), 0.0)], M['black']); plate('dinfo', f, rr(0.044, 0.052, 0.003), pic('info', eco_info(), 0.6, 6.0), 0.0006)
    # the screen up in its peak, and the cluster of buttons sloping down to you under it
    s.screen = f = Fr((0, -0.546, 1.056), 16); lump('scrb', f, [(rr(0.128, 0.068, 0.006), -0.01), (rr(0.128, 0.068, 0.006), 0.004)], M['black']); plate('scr', f, rr(0.102, 0.055, 0.003), pic('radio', eco_radio(), 0.6, 6.4), 0.0046)
    f = Fr((0, -0.4660, 0.944), 17.5); w0, w1, h = 0.176, 0.118, 0.128; tz = lambda e: np.array([(-w1 / 2 - e, -h / 2 - e), (w1 / 2 + e, -h / 2 - e), (w0 / 2 + e, h / 2 - 0.02), (w0 / 2 - 0.012 + e * 0.4, h / 2 + e), (-w0 / 2 + 0.012 - e * 0.4, h / 2 + e), (-w0 / 2 - e, h / 2 - 0.02)])
    CP = pic('cluster', eco_cluster(), 0.4, 3.8); lump('club', f, [(tz(0.010), -0.045), (tz(0.008), 0.010), (tz(0.005), 0.014), (tz(0.0), 0.014)], M['satin']); plate('clu', f, tz(-0.0005), CP, 0.0145, pic=(0.176, 0.1408)); g = f.to(0, 0, 0.0145); px = lambda x, y: ((x - 400) / 800 * 0.176, (320 - y) / 640 * 0.1408)
    for i, (x, y, w, hh) in enumerate([(112, 104, 150, 70), (126, 190, 150, 70), (688, 104, 150, 70), (674, 190, 150, 70), (150, 300, 130, 70), (650, 300, 130, 70)] + [(400 + (c - 2) * 96, 486, 88, 62) for c in range(5)]): a, b = px(x, y); lump('ck%d' % i, g.to(a, b), [(rr(w * 0.00022, hh * 0.00022), 0), (rr(w * 0.00022 - 0.003, hh * 0.00022 - 0.003), 0.003)], CP, pic=(0.176, 0.1408), uvf=g)
    a, b = px(400, 236); knob('vol', g.to(a, b), 0.0255, 0.016, M['trim'], 22, r2=0.0235); ring('volr', g.to(a, b), circ(0.031, 20), circ(0.0262, 20), 0.003, M['satin']); dot('volt', g.to(a, b), 0.018, mat('voltop', '#55585d', 0.5), 0.0165, 18)
    # a row of buttons, then the heater's three knobs
    f = Fr((0, -0.4335, 0.864), 8); RP = pic('row', eco_row(), 0.4, 3.4)
    for i in range(5): key('rk%d' % i, f.to((i - 2) * 0.0345, 0, 0), 0.0325, 0.024, 0.010, RP, bev=0.0025, pic=(0.1725, 0.0293), uvf=f)
    f = Fr((0, -0.4315, 0.8095), 3); lump('heb', f, [(rr(0.196, 0.072, 0.012), -0.01), (rr(0.196, 0.072, 0.012), 0.006), (rr(0.190, 0.066, 0.010), 0.008)], M['satin']); plate('he', f, rr(0.188, 0.064, 0.009), pic('heatp', eco_heat(), 0.35, 3.4), 0.0084)
    for i in (-1, 0, 1): g = f.to(i * 0.0627, 0, 0.0084); knob('hk%d' % i, g, 0.0185, 0.017, M['trim'], 14, r2=0.0165); ring('hkr%d' % i, g, circ(0.0205, 14), circ(0.0188, 14), 0.004, M['satin']); key('hkl%d' % i, g.to(0, 0.009, 0.0168), 0.0025, 0.012, 0.001, M['white'], bev=0.0004)
    # the cubby under it with the socket, then the gear lever, cups, the handbrake (a real one), a small arm rest
    f = Fr((0, -0.4385, 0.762), 0); recess('cub', f, 0.184, 0.073, 0.10, M['trim'], M['hole'], 0.95); g = Fr((-0.05, -0.525, 0.765), 0); knob('sock', g, 0.014, 0.012, M['satin'], 14, cap=M['trim'])
    hw = 0.096; cs = [(-0.465, 0.722), (-0.345, 0.722), (-0.33, 0.730), (-0.155, 0.715), (-0.135, 0.700), (0.045, 0.692), (0.055, 0.692), (0.37, 0.690), (0.376, 0.36)]; ch0, ch1 = 0.004, 0.088
    G = [[(q, y, z0) for q, z0 in ((-hw - 0.006, 0.39), (-hw - 0.002, 0.54), (-hw, z - 0.012), (-hw + 0.008, z), (ch0, z), (ch1, z), (hw, z - 0.012), (hw + 0.002, 0.54), (hw + 0.006, 0.39))] for y, z in cs]; sheet('cons', G, [LOW_, M['trim'], BAND], lambda i, j: 2 if i == 2 and j in (3, 4) else 1 if 1 < j < 6 else 0, lambda i, j: i == 4 and j == 4, to=(0, 0, 9))
    sheet('consf', [[(k * 0.102, -0.465, 0.725), (k * 0.102, -0.465, 0.38)] for k in (-1, 1)], LOW_); s.wells('cup', 0.086, 0.182, (0.046, -0.045, 0.6965), [(0, -0.044, 0.0365), (0, 0.044, 0.0365)], 0.055, M['trim'], M['rubber'])
    for i, y in enumerate((-0.089, -0.001)): f = Fr((0.046, y, 0.6990), 90); ring('cupl%d' % i, f, circ(0.0400, 14), circ(0.0372, 14), 0.0012, BLUE)
    s.lever((-0.004, -0.245, 0.7265), 0.120, M['trim'], GAIT, svg('gears5', 256, 256, GEARS(5, '#1c1d20', '#c9cdd1')), w=0.086, l=0.104, style='tall'); ring('bootf', Fr((-0.004, -0.245, 0.7245), 85), rr(0.104, 0.124, 0.022, 3), rr(0.088, 0.108, 0.018, 3), 0.005, M['satin'])
    x = -0.046; rod('hb', [(x, 0.20, 0.685), (x, 0.10, 0.722), (x, 0.0, 0.752), (x, -0.075, 0.770)], [0.013, 0.0125, 0.0150, 0.0135], GAIT, 10, 3); rod('hbt', [(x, -0.074, 0.7698), (x, -0.088, 0.7733)], [0.0115, 0.0100], M['satin'], 10, 1); loft('hbb', [[(x + a, y0 + b, z) for a, b in rr(w, l, 0.012, 2)] for w, l, z, y0 in ((0.050, 0.17, 0.692, 0.125), (0.040, 0.13, 0.706, 0.135), (0.027, 0.05, 0.722, 0.108))], GAIT, (False, True), smooth=55)
    AR = soft('armr', '#46484b', 0.2, 0.9); lump('armb', Fr((0.0, 0.293, 0.688), 90), [(rr(0.170, 0.150, 0.018, 3), 0), (rr(0.170, 0.150, 0.018, 3), 0.055), (rr(0.176, 0.158, 0.022, 3), 0.060), (rr(0.176, 0.158, 0.022, 3), 0.082), (rr(0.160, 0.142, 0.02, 3), 0.092), (rr(0.12, 0.10, 0.02, 3), 0.095)], [M['trim'], AR], mi=lambda i, j: 1 if i > 1 else 0, smooth=60)
    key('glovh', Fr((0.415, -0.4335, 0.828), 5), 0.10, 0.018, 0.009, M['trim'], bev=0.003)
    # doors, seats, the rest
    DT = soft('dtopd', '#46484b', 0.18, 0.7, size=0.0042, bump=0.0008); DL = soft('dlowd', '#424447', 0.2, 0.6, size=0.0042); INS = weave('dins', '#3f4145', '#5d6066', 0.0052, 0.08, 0.75, 0.0009, framed('#46484b', '#424447'))
    for sg in (-1, 1): s.door(sg, -0.82, 0.275, False, (DT, INS, DL), 0.905, (2, 2) if sg < 0 else (1, 1), (-0.42, 0.18), pull='satin'); s.door(sg, 0.385, s.PC - 0.02, True, (DT, INS, DL), 0.92, (1, 1), (0.57, 1.05), pull='satin')
    C = seatcloth('cloth', '#3d3f43', ('#4b4e54', '#686c73'), '#c8ccd1', 0.60, ribs=7, band=(0.80, 0.815, '#5fb7f2'), ribw=0.05, flutes=2); CB = seatcloth('bcloth', '#3d3f43', ('#4b4e54', '#686c73'), '#c8ccd1', 0.90, split=((-0.61, 0.32), (0.0, 0.20), (0.61, 0.32)), texel=0.55); HD = seatcloth('hcloth', '#3d3f43', ('#3d3f43', '#4c4e53'), '#c8ccd1', 0.72, texel=0.6); SB = soft('seatb', '#3b3d40', 0.18, 0.45)
    for x in (sx, -sx): s.frontseat(x, C, HD, SB, hw=0.243, headw=0.125, headh=0.088)
    s.bench(CB, HD, SB, lean=22); s.belts(); s.shell(); s.above(); s.floor(); s.column(M['trim'], M['trim'], M['black']); places(s)


# ================================================================ JIMMY'S JUKE
def juke_speed(): return svg('juke_speed', 1000, 1000, dialface(140, 20, 'mph', -132, 132, 4, None, '#ffffff', '#e8ecf2', '#2a3f9c', '#08090d', 84, 'Montserrat', '#12141c', '#5a62d8'))
def juke_revs(): return svg('juke_revs', 1000, 1000, dialface(7, 1, 'x1000 r/min', -132, 132, 5, 6, '#ffffff', '#e8ecf2', '#2a3f9c', '#08090d', 96, 'Montserrat', '#12141c', '#5a62d8'))
def juke_info(): return svg('juke_info', 660, 560, f'''<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a4a"/><stop offset="1" stop-color="#05070f"/></linearGradient></defs><rect width="660" height="560" fill="url(#b)"/><g {F1} font-weight="600" fill="#fff" text-anchor="middle"><text x="110" y="66" font-size="44">10:24</text><text x="560" y="66" font-size="44">4°C</text><text x="330" y="150" font-size="38" fill="#9fb0ff">Now playing</text><text x="330" y="222" font-size="50">Tall Man</text><text x="330" y="282" font-size="50">Boogie</text></g><g transform="translate(330 372)" fill="none" stroke="#fff" stroke-width="7"><path d="M-80 34L-70 -2L-46 -40H46L70 -2L80 34Z"/><path d="M-60 -4H60"/></g><path d="M90 440H570" stroke="#3a48a8" stroke-width="5"/><g {F1} font-weight="600" font-size="42" fill="#fff"><text x="70" y="514">8,412 mi</text><text x="590" y="514" text-anchor="end">290 mi</text></g>''')
def juke_mix():
    S_ = ['Tall Man Boogie', 'One More Level', 'Lunchtime Bell Blues', 'Press Start Again', 'Sprouts On Tour']; T_ = ['3:12', '4:05', '2:58', '3:47', '3:33']
    return svg('juke_mix', 1120, 700, f'''<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#15193a"/><stop offset="1" stop-color="#07080f"/></linearGradient><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f58ff"/><stop offset="1" stop-color="#8b2bd6"/></linearGradient></defs><rect width="1120" height="700" fill="url(#b)"/><rect width="1120" height="76" fill="#05060c"/><g {F1} font-weight="600" font-size="38" fill="#fff"><text x="34" y="52">10:24</text><text x="1086" y="52" text-anchor="end">4°C</text></g><text x="560" y="150" {F1} font-weight="800" font-size="58" fill="#fff" text-anchor="middle">JIMMY'S DRIVING MIX</text>
<rect x="40" y="190" width="330" height="330" rx="26" fill="url(#a)"/><g transform="translate(205 355)" fill="none" stroke="#fff" stroke-width="13"><rect x="-108" y="-58" width="216" height="126" rx="56"/><path d="M-62 -18V34M-88 8H-36"/><circle cx="46" cy="22" r="8" fill="#fff"/><circle cx="74" cy="-6" r="8" fill="#fff"/></g>
{''.join(f'<g transform="translate(400 {218 + i * 66})"><rect y="-34" width="686" height="60" rx="12" fill="{"#3f58ff" if i == 0 else "#ffffff"}" fill-opacity="{1 if i == 0 else 0.07}"/><text x="26" y="9" {F1} font-weight="700" font-size="35" fill="#fff">{q}</text><text x="664" y="9" {F1} font-weight="500" font-size="31" fill="#c9d0f5" text-anchor="end">{T_[i]}</text></g>' for i, q in enumerate(S_))}
<path d="M40 556H1080" stroke="#39407a" stroke-width="9"/><path d="M40 556H430" stroke="#6f86ff" stroke-width="9"/><circle cx="430" cy="556" r="14" fill="#fff"/><g fill="#fff" transform="translate(560 634)"><path d="M-14 -30H-34V30H-14ZM34 -30H14V30H34Z"/><path d="M-120 -26L-164 0L-120 26ZM-172 -26H-182V26H-172ZM120 -26L164 0L120 26ZM172 -26H182V26H172Z"/></g>{ic('left', 110, 634, 1.4)}{ic('note', 1010, 634, 1.2)}''')
def juke_heat(): return svg('juke_heat', 1000, 320, f'''<rect width="1000" height="320" fill="#1a1b1f"/><rect x="250" y="26" width="500" height="150" rx="16" fill="#04050a"/><g {F1} font-weight="600" fill="#fff" text-anchor="middle"><text x="350" y="124" font-size="66">21°</text><text x="650" y="124" font-size="66">21°</text></g>{ic('fan', 500, 100, 1.3, '#8fa2ff')}<g fill="#2c2e33">{''.join(f'<rect x="{250 + i * 102}" y="200" width="92" height="96" rx="12"/>' for i in range(5))}</g>{ic('auto', 296, 248, 1.0)}{ic('ac', 398, 248, 1.0)}{ic('demist', 500, 248, 1.0)}{ic('rear', 602, 248, 1.0)}{ic('recirc', 704, 248, 1.0)}{''.join(f'<circle cx="{x}" cy="160" r="98" fill="#0d0e11"/><path d="M{x - 86} 226A108 108 0 1 1 {x + 86} 226" fill="none" stroke="{c}" stroke-width="7"/>' for x, c in ((120, '#8fa2ff'), (880, '#ff6a5c')))}''')


@thing('juke-in', tex=1024, tris=12000, ref='juke', origin=(0, 0, 0), ao=0.62, cage=0.012, view=(0, 90))
def juke_in():
    s = Cab('juke', dict(hard='#424448', trim='#37393d', roof='#cfcac7', pil='#c4bfbb')); s.shelf = 1.09; s.back = 1.37; M = s.M; sx = s.sx; BL = '#3a52ee'; BLUE = mat('blue', '#2b40c8', 0.6, texel=0.9)
    def top(n, x, y, z, c, b):
        d = n.math('SUBTRACT', y, -0.585); st = ndash(n, d, x); gv = nline(n, n.math('SUBTRACT', d, 0.006), 0.0026); return dict(col=n.mix(n.mix(c, '#101012', n.mul(gv, 0.7)), BL, st), bump=n.bump(n.math('SUBTRACT', st, gv), 0.0016, b))
    def padd(n, x, y, z, c, b):
        """the padded panel in front of the passenger: a row of blue stitches along its top and bottom"""
        a = n.math('MAXIMUM', ndash(n, n.math('SUBTRACT', z, 0.985), x), ndash(n, n.math('SUBTRACT', z, 0.893), x)); g = n.math('MAXIMUM', nline(n, n.math('SUBTRACT', z, 0.991), 0.0026), nline(n, n.math('SUBTRACT', z, 0.887), 0.0026)); return dict(col=n.mix(n.mix(c, '#101012', n.mul(g, 0.8)), BL, a), bump=n.bump(n.math('SUBTRACT', a, g), 0.002, b))
    def low(n, x, y, z, c, b):
        g = n.mul(nline(n, nbox(n, x, z, 0.415, 0.752, 0.262, 0.080, 0.025), 0.0034), n.math('LESS_THAN', y, -0.3)); g2 = nline(n, nbox(n, x, z, sx - 0.02, 0.752, 0.20, 0.080, 0.03), 0.003); q = n.math('MAXIMUM', g, n.mul(g2, 0.8)); return dict(col=n.mix(c, '#0a0a0b', n.mul(q, 0.92)), bump=n.bump(n.math('SUBTRACT', 1.0, q), 0.004, b))
    TOP = soft('dtop', '#45474c', 0.18, 1.0); SEAM = soft('dseam', '#45474c', 0.18, 2.2, top); PAD = soft('dpad', '#4a4c52', 0.26, 2.0, padd, size=0.0044, bump=0.0009); LOW_ = soft('dlow', '#424448', 0.2, 0.9, low); GAIT = soft('gait', '#34363a', 0.3, 1.2, lambda n, x, y, z, c, b: dict(col=n.mix(c, BL, ndash(n, n.math('SUBTRACT', n.math('ABSOLUTE', x), n.map(z, 0.72, 0.80, 0.036, 0.012, False)), z, 0.0014, 0.007))), size=0.004)
    pas = [(0, 1.042), (-0.80, 1.050), (-0.64, 1.054), (-0.545, 1.046), (-0.506, 1.018), (-0.484, 0.994), (-0.446, 0.942), (-0.458, 0.884), (-0.452, 0.862), (-0.444, 0.800), (-0.447, 0.716), (-0.470, 0.664), (-0.560, 0.642), (-0.90, 0.69)]
    drv = [(0, 1.042), (-0.80, 1.056), (-0.660, 1.066), (-0.540, 1.071), (-0.458, 1.053), (-0.570, 1.037), (-0.524, 0.915), (-0.458, 0.894), (-0.446, 0.862), (-0.440, 0.800), (-0.447, 0.716), (-0.470, 0.664), (-0.560, 0.642), (-0.90, 0.69)]
    mid = [(0, 1.042), (-0.80, 1.050), (-0.64, 1.052), (-0.580, 1.040), (-0.540, 1.010), (-0.500, 0.978), (-0.472, 0.930), (-0.458, 0.884), (-0.450, 0.862), (-0.440, 0.800), (-0.447, 0.716), (-0.470, 0.664), (-0.560, 0.642), (-0.90, 0.69)]
    def prof(x): w = float(1 - sm(abs(x - sx), 0.150, 0.200)); k = float(1 - sm(abs(x), 0.108, 0.138)); e = float(sm(abs(x), 0.60, 0.64)); q = blend([pas, drv, mid, mid], (w, k, e)); q[0, 0] = s.front(x); return [(y + (0.02 * (abs(x) / 0.75) ** 4 if z > 0.66 else 0), z) for y, z in q]
    X = [-0.785, -0.735, -0.640, -0.605, -0.565, -0.548, -0.53, -0.512, -0.44, -0.365, -0.29, -0.218, -0.200, -0.182, -0.165, -0.138, -0.124, -0.108, -0.092, 0.0, 0.092, 0.108, 0.124, 0.138, 0.22, 0.31, 0.40, 0.50, 0.605, 0.640, 0.735, 0.785]; ix = lambda x: X.index(x)
    dash(s, X, prof, [TOP, M['trim'], PAD, LOW_, M['under'], SEAM], lambda i, j: 5 if j == 2 else 0 if j < 4 else (2 if 0.13 < X[i] < 0.61 and j in (5, 6) else 1) if j in (4, 5, 6) else 4 if j > 11 else 3, lambda i, j: j == 9 and ix(-0.092) <= i < ix(0.092))
    # round vents: two in the middle, one at each end, each with a thin blue ring
    for k, (x, r) in enumerate(((-0.0665, 0.0365), (0.0665, 0.0365), (-0.682, 0.0365), (0.682, 0.0365))): P = prof(x); roundvent(s, 'rv%d' % k, Fr((x, (P[5][0] + P[6][0]) / 2 + 0.004, 0.945), 14 if k < 2 else 10, 0 if k < 2 else (-8 if k == 2 else 8)), r, M['satin'], lining=BLUE)
    hz = svg('juke_hz', 200, 200, '<rect width="200" height="200" fill="#2c2e33"/>' + ic('hazard', 100, 104, 2.4, '#ff5147')); key('haz', Fr((0, -0.4745, 0.945), 24), 0.024, 0.024, 0.010, pic('haz', hz, 0.45, 1.8), r=0.004, bev=0.0025)
    # two round dials under the hood, a colour screen between them
    s.dialL = Fr((sx + 0.0885, -0.5275, 0.973), 20); s.dialR = Fr((sx - 0.0885, -0.5275, 0.973), 20)
    for n, f, p in (('dialL', s.dialL, juke_revs()), ('dialR', s.dialR, juke_speed())): s.dial(n, f, 0.0465, p, M['black'], 0.016, M['satin'], 26, 5.2)
    plate('dback', Fr((sx, -0.527, 0.973), 20), rr(0.32, 0.122, 0.02), M['trim'], -0.0015); s.panel = f = Fr((sx, -0.5215, 0.9745), 20); lump('dinf', f, [(rr(0.080, 0.080, 0.006), -0.012), (rr(0.080, 0.080, 0.006), 0.0)], M['black']); plate('dinfo', f, rr(0.074, 0.0628, 0.004), pic('info', juke_info(), 0.6, 5.8), 0.0006)
    # the tablet standing on top
    s.screen = f = Fr((0.0, -0.512, 1.055), 12, 5); lump('tab', f, [(rr(0.15, 0.09, 0.02), -0.04), (rr(0.216, 0.142, 0.014, 3), -0.014), (rr(0.216, 0.142, 0.014, 3), -0.002), (rr(0.211, 0.137, 0.012, 3), 0.0)], M['black'], back=True); plate('tabface', f.to(0, 0.005), rr(0.188, 0.1175, 0.004), pic('mix', juke_mix(), 0.72, 5.8), 0.0006); knob('tabk', f.to(0.098, -0.052, 0), 0.0065, 0.007, M['satin'], 12)
    # the heater: a knob each side, its little screen between
    f = Fr((0, -0.4405, 0.834), 5); lump('heb', f, [(rr(0.204, 0.066, 0.012), -0.012), (rr(0.204, 0.066, 0.012), 0.005), (rr(0.199, 0.061, 0.010), 0.007)], M['satin']); g = f.to(0, 0, 0.0074); HP = pic('heatp', juke_heat(), 0.45, 4.0); plate('he', g, rr(0.197, 0.059, 0.009), HP, 0, pic=(0.197, 0.063))
    for i in (-1, 1): h = g.to(i * 0.0749, 0, 0); knob('hk%d' % i, h, 0.0170, 0.016, M['trim'], 20, r2=0.0155); ring('hkr%d' % i, h, circ(0.0192, 20), circ(0.0172, 20), 0.004, M['satin']); key('hkl%d' % i, h.to(0, 0.009, 0.0158), 0.002, 0.010, 0.001, M['white'], bev=0.0004)
    for i in range(5): h = g.to((250 + i * 102 + 46 - 500) / 1000 * 0.197, (160 - 248) / 320 * 0.063); lump('hb%d' % i, h, [(rr(0.0178, 0.0180), 0), (rr(0.0155, 0.0155), 0.0035)], HP, pic=(0.197, 0.063), uvf=g)
    f = Fr((0, -0.4445, 0.7585), 0); recess('cub', f, 0.184, 0.082, 0.12, M['trim'], M['hole'], 0.95); plate('pad', Fr((0, -0.495, 0.7215), 88), rr(0.15, 0.10, 0.012), M['rubber']); [key('usb%d' % i, Fr((x, -0.555, 0.775), 0), 0.016, 0.009, 0.004, M['satin']) for i, x in enumerate((-0.03, 0.03))]
    # the middle
    hw = 0.097; cs = [(-0.47, 0.715), (-0.335, 0.718), (-0.322, 0.726), (-0.10, 0.712), (-0.085, 0.698), (0.075, 0.690), (0.088, 0.690), (0.37, 0.688), (0.376, 0.36)]; ch = 0.048
    G = [[(q * k, y, z0) for q, k, z0 in ((-1, hw + 0.006, 0.36), (-1, hw + 0.002, 0.53), (-1, hw, z - 0.016), (-1, hw - 0.012, z), (-1, ch, z), (1, ch, z), (1, hw - 0.012, z), (1, hw, z - 0.016), (1, hw + 0.002, 0.53), (1, hw + 0.006, 0.36))] for y, z in cs]; sheet('cons', G, [LOW_, M['trim'], M['black'], PAD], lambda i, j: 2 if i == 2 and j in (3, 4, 5) else 3 if j in (2, 6) and i < 6 else 1 if j in (3, 4, 5) else 0, lambda i, j: i == 4 and j == 4, to=(0, 0, 9))
    sheet('consf', [[(k * 0.102, -0.47, 0.72), (k * 0.102, -0.47, 0.35)] for k in (-1, 1)], LOW_); s.wells('cup', 0.098, 0.162, (0, -0.005, 0.6945), [(0, -0.0395, 0.037), (0, 0.0395, 0.037)], 0.062, M['trim'], M['rubber'])
    s.lever((0.0, -0.225, 0.721), 0.125, M['trim'], GAIT, svg('gears6j', 256, 256, GEARS(6)), w=0.090, l=0.110); ring('bootf', Fr((0.0, -0.225, 0.7195), 86.4), rr(0.106, 0.126, 0.050, 3), rr(0.090, 0.110, 0.044, 3), 0.005, M['satin'])
    b = svg('cap_brake', 300, 300, '<rect width="300" height="300" fill="#1f2023"/>' + ic('park', 150, 135, 2.6, '#f2f4f5') + '<rect x="118" y="236" width="64" height="12" rx="6" fill="#e5463c"/>'); f = Fr((-0.070, -0.135, 0.7155), 86.4); lump('epb', f, [(rr(0.028, 0.034), 0), (rr(0.026, 0.030), [0.004, 0.004, 0.010, 0.010])], pic('brake', b, 0.4, 1.6)); knob('go', Fr((0.070, -0.135, 0.7155), 86.4), 0.0165, 0.006, BLUE, 16, cap=pic('go', svg('cap_go', 256, 256, '<rect width="256" height="256" fill="#141518"/>' + ic('start', 128, 120, 3.3, '#fff')), 0.6, 1.8))
    AR = soft('armr', '#45474c', 0.2, 0.9, lambda n, x, y, z, c, b: dict(col=n.mix(c, BL, ndash(n, n.math('SUBTRACT', n.math('ABSOLUTE', x), 0.066), y)))); lump('armb', Fr((0, 0.228, 0.683), 90), [(rr(0.180, 0.262, 0.018, 3), 0), (rr(0.180, 0.262, 0.018, 3), 0.070), (rr(0.184, 0.268, 0.020, 3), 0.074), (rr(0.184, 0.268, 0.022, 3), 0.100), (rr(0.170, 0.252, 0.022, 3), 0.110), (rr(0.13, 0.21, 0.02, 3), 0.113)], [M['trim'], AR], mi=lambda i, j: 1 if i > 1 else 0, smooth=60)
    key('glovh', Fr((0.415, -0.4415, 0.812), 5), 0.10, 0.014, 0.008, M['trim'], bev=0.003)
    # doors (a blue line of stitches, a blue strip over the arm rest), seats piped in blue, the rest
    DT = soft('dtopd', '#45474c', 0.18, 0.75); DL = soft('dlowd', '#404246', 0.2, 0.6); INS = soft('dins', '#54565d', 0.24, 0.8, framed('#45474c', '#404246', lambda n, x, y, z, c: n.mix(c, BL, n.mul(nline(n, n.math('SUBTRACT', n.xyz(n.uv())[1], 5.34), 0.055), 0.8))), size=0.0044, bump=0.0009)
    for sg in (-1, 1): s.door(sg, -0.84, 0.305, False, (DT, INS, DL), 0.875, (2, 2) if sg < 0 else (1, 1), (-0.44, 0.20), pull='satin'); s.door(sg, 0.415, s.PC - 0.02, True, (DT, INS, DL), 0.89, (1, 1), (0.60, 1.02), pull='satin')
    C = seatcloth('cloth', '#3d3f43', ('#55585f', '#74787f'), BL, 0.60, ribs=8, band=(0.80, 0.818, BL), ribw=0.055); CB = seatcloth('bcloth', '#3d3f43', ('#55585f', '#74787f'), BL, 0.90, split=((-0.61, 0.32), (0.0, 0.20), (0.61, 0.32)), texel=0.55); HD = seatcloth('hcloth', '#3d3f43', ('#3d3f43', '#4c4e53'), BL, 0.72, texel=0.6); SB = soft('seatb', '#3b3d40', 0.18, 0.45)
    for x in (sx, -sx): s.frontseat(x, C, HD, SB, mono=True, h=0.62, headw=0.145, headh=0.100)
    s.bench(CB, HD, SB); s.belts(); s.shell(); s.above(); s.floor(); s.column(M['trim'], M['trim'], M['black']); places(s)


def places(s):
    """where the game wants things: printed, for the report"""
    r = lambda p: [round(float(q), 3) for q in p]; print('PLACES', s.id)
    for k in ('panel', 'screen', 'dialL', 'dialR', 'mirror', 'mid'):
        f = getattr(s, k, None)
        if f is not None: print('  ', k, 'middle', r(f.at), 'faces', r(f.n), 'up', r(f.u))
    print('   gear knob', r(s.knob), ' hips', {k: r(v) for k, v in s.hips.items()}, ' head rest top', round(s.headtop, 3))


# ================================================================ steering wheels: about their hub's middle, upright, facing the driver (+y)
def rimpath(t, R, flat, k=0.018):
    """round the rim (t: 0..1, from the driver's right, up over the top): flat = how far below the middle its flat bottom is (None: round)"""
    a = np.asarray(t) * TAU; x, z = np.cos(a) * R, np.sin(a) * R
    if flat: d = z + flat; z = -flat + 0.5 * (d + np.sqrt(d * d + k * k)); x = x * (1 + 0.02 * sm(-z, flat * 0.6, flat))
    return np.stack([-x, z], -1)
def rim(m, R=0.1645, flat=None, rx=0.0152, ry=0.0172, grips=(), lo=(44, 9)):
    def make(n, k, nm):
        t = np.arange(n) / n; C = rimpath(t, R, flat); T = np.roll(C, -1, 0) - np.roll(C, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; O = np.stack([T[:, 1], -T[:, 0]], -1); O *= np.sign((O * C).sum(1))[:, None]; g = np.ones(n)
        for c, w, h in grips: g += h * np.exp(-((((t - c + 0.5) % 1) - 0.5) / w) ** 2)
        V, F, U = [], [], []
        for i in range(n):
            for j in range(k): p = j / k * TAU; q = math.cos(p) * rx * g[i]; V.append((C[i, 0] + O[i, 0] * q, math.sin(p) * ry * g[i], C[i, 1] + O[i, 1] * q))
        for i in range(n):
            for j in range(k): i2, j2 = (i + 1) % n, (j + 1) % k; F.append((i * k + j, i * k + j2, i2 * k + j2, i2 * k + j)); U += [(i / n, j / k), (i / n, (j + 1) / k), ((i + 1) / n, (j + 1) / k), ((i + 1) / n, j / k)]
        return mesh(nm, V, F, m, 180, U)
    o = make(140, 24, 'rim'); LOW['rim'] = make(*lo, 'rim_lo'); return o
def leather(name, col, stitch, R=0.1645, perf=((0.0, 0.055), (0.5, 0.055)), thread=True):
    """the rim's cover: smooth leather, dotted with little holes where your hands go, a seam round its inside sewn over and over"""
    def make(n):
        u, v, _ = n.xyz(n.uv()); L = R * TAU; g = n.noise(0.005, 2); c = n.mix(tint(col, 0.96), tint(col, 1.08, 0.006), g); s = n.mul(u, L); w = n.mul(v, TAU * 0.0165); h = n.mul(n.add(n.mul(n.voronoi(0.0022), 0.6), g), 0.25); p = None
        for a, k in perf: d = n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.add(n.math('SUBTRACT', u, a), 0.5)), 0.5)); q = n.map(d, k - 0.001, k + 0.001, 1, 0, False); p = q if p is None else n.math('MAXIMUM', p, q); e = nline(n, n.math('SUBTRACT', d, k), 0.0017); c = n.mix(c, '#08080a', n.mul(e, 0.8)); h = n.math('SUBTRACT', h, e)
        hole = n.mul(n.map(n.voronoi(0.0042, at=n.vec(s, w, 0), rand=0.0), 0.16, 0.30, 1, 0), p); c = n.mix(c, '#070708', n.mul(hole, 0.85)); h = n.math('SUBTRACT', h, n.mul(hole, 0.7))
        d = n.mul(n.math('SUBTRACT', v, 0.415), TAU * 0.0165); seam = nline(n, d, 0.0011); c = n.mix(c, '#08080a', n.mul(seam, 0.8)); h = n.math('SUBTRACT', h, seam)
        z = n.math('FRACT', n.mul(n.add(s, n.mul(d, 0.7)), 1 / 0.0062)); st = n.mul(n.math('LESS_THAN', z, 0.42), n.map(n.math('ABSOLUTE', d), 0.0020, 0.0026, 1, 0)); c = n.mix(c, stitch, st) if thread else c; return dict(col=c, gloss=0.3, bump=n.bump(n.add(h, n.mul(st, 0.7)), 0.0011))
    return tone(mat(name, make=make, texel=1.5), col)
def spoke(name, P, m, mi=None):
    """an arm of the wheel: P = [((a, b) middle, how tall across it, (its front's c, its back's c)), ...] from the hub to the rim"""
    R = []; f = Fr((0, 0, 0)); Q = np.array([p[0] for p in P], 'f8'); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]
    for (c, h, (c1, c0)), d in zip(P, D):
        w = np.array([-d[1], d[0]]); e = min(0.006, h * 0.2); R.append(np.concatenate([f.P([np.array(c) + w * k], z) for k, z in ((-h / 2, c1 - 0.004), (-h / 2 + e, c1), (h / 2 - e, c1), (h / 2, c1 - 0.004), (h / 2 - e, c0), (-h / 2 + e, c0))]))
    return loft(name, R, m, (True, True), mi, 50)
def hub(m, half, shape, bumps=None, c=0.004, e=4.6, lo=(10, 3, 9)): return pillow('hub', half, m, e, (56, 20, 50), lo, lambda P, q: np.c_[shape(P, q)[:, 0], P[:, 1] + c, shape(P, q)[:, 1]], bumps, lambda c_, n: n.y < -0.5)
def bar(name, f, a, b, w, d, m, c=0.0):
    """a flat raised stroke from a to b (for a badge)"""
    a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); t = (b - a) / np.linalg.norm(b - a); n = np.array([-t[1], t[0]]) * w / 2; a, b = a - t * w * 0.28, b + t * w * 0.28; return lump(name, f, [(np.array([a - n, b - n, b + n, a + n]), c), (np.array([a - n * 0.8, b - n * 0.8, b + n * 0.8, a + n * 0.8]), c + d)], m)
def pad(name, at, w, h, path, m, keys, tilt=0, c=0.0, r=0.010, roll=0.0, d=0.0035, texel=2.4):
    """a cluster of buttons on an arm of the wheel: one picture, some of it standing up. keys = [(a, b, w, h), ...]"""
    f = Fr((-at[0], c, at[1]), tilt, 0, roll); P_ = pic(name, path, 0.45, texel); lump(name + 'b', f, [(rr(w, h, r, 2), -0.012), (rr(w, h, r, 2), -0.0008), (rr(w - 0.002, h - 0.002, r, 2), 0)], m); plate(name, f, rr(w - 0.002, h - 0.002, r, 2), P_, 0.0003, pic=(w, h))
    for i, (a, b, kw, kh) in enumerate(keys): lump(name + 'k%d' % i, f.to(a, b), [(rr(kw, kh), 0), (rr(kw - 0.003, kh - 0.003), d)], P_, pic=(w, h), uvf=f)
def wheelback(m, r=0.052, c=-0.03): f = Fr((0, 0, 0)); o = loft('boss', [f.P(circ(r, 14), -0.004), f.P(circ(r, 14), c), f.P(circ(r * 0.72, 14), c - 0.018)], m, (False, True), smooth=50); return o


@thing('captur-steer', tex=384, tris=1800, ref='captur', origin=(0, 0, 0), ao=0.7, cage=0.006, view=(180, 4))
def captur_steer():
    M = common(); f = Fr((0, 0, 0)); L = leather('leather', '#3c3e43', '#a4a8ad'); rim(L, 0.1645, 0.138, 0.0150, 0.0172, ((0.115, 0.035, 0.10), (0.385, 0.035, 0.10)))
    BL = mat('gloss', '#17181b', 0.85, texel=1.0); H = soft('hubm', '#434549', 0.2, 1.1, size=0.0028)
    for s in (-1, 1): spoke('sp%d' % s, [((s * 0.052, 0.004), 0.060, (0.006, -0.016)), ((s * 0.090, 0.003), 0.052, (0.003, -0.014)), ((s * 0.128, 0.001), 0.044, (0.000, -0.010)), ((s * 0.156, 0.000), 0.040, (0.002, -0.006))], BL)
    for s in (-1, 1): spoke('sb%d' % s, [((s * 0.020, -0.045), 0.020, (0.002, -0.014)), ((s * 0.024, -0.085), 0.017, (0.000, -0.012)), ((s * 0.032, -0.132), 0.020, (0.001, -0.007))], [M['satin'], BL], lambda k, i: 0 if i == 1 else 1)
    def shape(P, q): z = P[:, 2]; x = P[:, 0] * (1 - 0.24 * sm(-z, 0.0, 0.062)) * (1 + 0.04 * sm(z, 0, 0.05)); return np.c_[x, z - 0.004]
    hub(H, (0.066, 0.022, 0.060), shape, lambda P, q: -0.0016 * np.exp(-((np.abs(q[:, 0]) - 0.80) / 0.03) ** 2) * (q[:, 1] > 0), 0.002)
    g = f.to(0, 0.006, 0.0252); K = 0.0215
    for n, (k, w) in enumerate(((1.0, 0.0042), (0.56, 0.0040))):
        V = np.array([(0, 1), (0.76, 0), (0, -1), (-0.76, 0)]) * K * k
        for i in range(4):
            a, b = V[i], V[(i + 1) % 4]
            if n == 0 and i == 1: b = lerp(a, b, 0.80)
            if n == 1 and i == 3: b = lerp(a, b, 0.72)
            bar('dia%d%d' % (n, i), g, a, b, w, 0.0024, M['chrome'], -0.0025)
    p1 = svg('cap_w1', 520, 400, '<rect width="520" height="400" fill="#17181b"/><g fill="#2b2d31"><rect x="16" y="20" width="150" height="360" rx="26"/><rect x="186" y="20" width="318" height="170" rx="26"/><rect x="186" y="210" width="318" height="170" rx="26"/></g>' + ic('plus', 91, 100, 1.9) + ic('minus', 91, 300, 1.9) + ic('cruise', 345, 105, 2.2) + ic('car', 345, 295, 2.0)); p2 = svg('cap_w2', 520, 400, '<rect width="520" height="400" fill="#17181b"/><g fill="#2b2d31"><rect x="354" y="20" width="150" height="360" rx="26"/><rect x="16" y="20" width="318" height="170" rx="26"/><rect x="16" y="210" width="318" height="170" rx="26"/></g>' + ic('up', 429, 100, 1.9) + ic('down', 429, 300, 1.9) + ic('voice', 175, 105, 2.0) + ic('ok', 175, 295, 2.4))
    ky = lambda s: [(s * 0.0211 * -1, 0, 0.0185, 0.040), (s * 0.0104, 0.0118, 0.0385, 0.0185), (s * 0.0104, -0.0118, 0.0385, 0.0185)]
    pad('padl', (-0.101, 0.003), 0.064, 0.0455, p1, BL, ky(1), 0, 0.0055); pad('padr', (0.101, 0.003), 0.064, 0.0455, p2, BL, ky(-1), 0, 0.0055); wheelback(M['trim'])


@thing('ecosport-steer', tex=384, tris=1800, ref='ecosport', origin=(0, 0, 0), ao=0.7, cage=0.006, view=(180, 4))
def ecosport_steer():
    M = common(dict(satin='#c3c7cb')); f = Fr((0, 0, 0)); L = leather('leather', '#3a3c40', '#7f848a'); rim(L, 0.1695, None, 0.0150, 0.0172, ((0.105, 0.030, 0.12), (0.395, 0.030, 0.12)), lo=(42, 9)); D = soft('spk', '#36383c', 0.25, 1.0, size=0.0028); H = soft('hubm', '#414347', 0.2, 1.1, size=0.0028)
    # two arms reaching out and a little down, each with a silver blade under the buttons; one wide one below
    for s in (-1, 1):
        spoke('sp%d' % s, [((s * 0.050, -0.008), 0.066, (0.006, -0.018)), ((s * 0.092, -0.006), 0.056, (0.003, -0.015)), ((s * 0.130, -0.002), 0.046, (0.000, -0.011)), ((s * 0.161, 0.004), 0.044, (0.002, -0.006))], D)
        spoke('bl%d' % s, [((s * 0.056, -0.050), 0.016, (0.007, -0.006)), ((s * 0.088, -0.042), 0.013, (0.006, -0.006)), ((s * 0.124, -0.031), 0.011, (0.005, -0.006)), ((s * 0.156, -0.022), 0.012, (0.005, -0.004))], M['satin'])
        spoke('sb%d' % s, [((s * 0.024, -0.050), 0.013, (0.004, -0.010)), ((s * 0.027, -0.095), 0.010, (0.002, -0.010)), ((s * 0.034, -0.158), 0.012, (0.003, -0.006))], M['satin'])
    spoke('sm', [((0, -0.050), 0.054, (0.000, -0.014)), ((0, -0.100), 0.052, (-0.002, -0.013)), ((0, -0.160), 0.066, (0.000, -0.008))], D)
    def shape(P, q): z = P[:, 2]; x = P[:, 0] * (1 - 0.30 * sm(-z, 0.0, 0.066)) * (1 - 0.10 * sm(z, 0.02, 0.06)); return np.c_[x, z - 0.006]
    hub(H, (0.069, 0.023, 0.064), shape, lambda P, q: -0.0016 * np.exp(-((np.abs(q[:, 0]) - 0.80) / 0.03) ** 2) * (q[:, 1] > 0), 0.003, 3.8)
    b = svg('ford', 700, 280, '<defs><radialGradient id="g" cy=".35"><stop offset="0" stop-color="#2f6fd0"/><stop offset="1" stop-color="#0d2f78"/></radialGradient></defs><rect width="700" height="280" fill="#d9dde1"/><ellipse cx="350" cy="140" rx="332" ry="122" fill="url(#g)"/><ellipse cx="350" cy="140" rx="312" ry="106" fill="none" stroke="#e8edf2" stroke-width="7"/><text x="350" y="194" font-family="Lobster" font-size="168" text-anchor="middle" fill="#fff" textLength="400" lengthAdjust="spacingAndGlyphs">Ford</text>'); g = f.to(0, 0.004, 0.0245)
    lump('oval', g, [(circ(0.0255, 24, 0.40), -0.002), (circ(0.0255, 24, 0.40), 0.002), (circ(0.0240, 24, 0.40), 0.003)], M['chrome']); plate('ovalf', g, circ(0.0240, 24, 0.40), pic('badge', b, 0.75, 2.6), 0.0032)
    B = lambda a, c, w, h: f'<rect x="{a - w / 2}" y="{c - h / 2}" width="{w}" height="{h}" rx="20" fill="#3d3f44" stroke="#101113" stroke-width="5"/>'; p1 = svg('eco_w1', 520, 400, '<rect width="520" height="400" fill="#1d1e21"/>' + B(260, 90, 300, 130) + B(260, 310, 300, 130) + B(56, 200, 90, 330) + B(464, 200, 90, 330) + ic('plus', 260, 88, 1.8, '#d9efff') + ic('minus', 260, 308, 1.8, '#d9efff') + ic('left', 56, 200, 1.7, '#d9efff') + ic('right', 464, 200, 1.7, '#d9efff')); p2 = svg('eco_w2', 520, 400, '<rect width="520" height="400" fill="#1d1e21"/>' + B(260, 90, 300, 130) + B(260, 310, 300, 130) + B(56, 200, 90, 330) + B(464, 200, 90, 330) + ic('cruise', 260, 92, 1.9, '#d9efff') + ic('phone', 260, 310, 1.8, '#d9efff') + ic('plus', 56, 200, 1.6, '#d9efff') + ic('voice', 464, 200, 1.7, '#d9efff'))
    ky = [(0, 0.0125, 0.0355, 0.0165), (0, -0.0125, 0.0355, 0.0165), (0.0239, 0, 0.0112, 0.040), (-0.0239, 0, 0.0112, 0.040)]; pad('padl', (-0.102, 0.004), 0.062, 0.046, p1, D, ky, 0, 0.0055, roll=-4); pad('padr', (0.102, 0.004), 0.062, 0.046, p2, D, ky, 0, 0.0055, roll=4); wheelback(M['trim'])


@thing('juke-steer', tex=384, tris=1800, ref='juke', origin=(0, 0, 0), ao=0.7, cage=0.006, view=(180, 4))
def juke_steer():
    M = common(); f = Fr((0, 0, 0)); L = leather('leather', '#3a3c41', '#3a52ee'); rim(L, 0.1645, 0.128, 0.0152, 0.0175, ((0.110, 0.030, 0.13), (0.390, 0.030, 0.13)), lo=(42, 9)); D = soft('spk', '#36383c', 0.25, 1.0, size=0.0028); H = soft('hubm', '#414347', 0.2, 1.1, size=0.0028)
    for s in (-1, 1):
        spoke('sp%d' % s, [((s * 0.050, 0.000), 0.058, (0.006, -0.018)), ((s * 0.090, 0.002), 0.052, (0.003, -0.015)), ((s * 0.128, 0.002), 0.046, (0.000, -0.011)), ((s * 0.156, 0.002), 0.044, (0.002, -0.006))], D)
        spoke('bl%d' % s, [((s * 0.050, -0.040), 0.014, (0.005, -0.008)), ((s * 0.088, -0.034), 0.012, (0.005, -0.008)), ((s * 0.122, -0.030), 0.010, (0.004, -0.007)), ((s * 0.150, -0.028), 0.010, (0.004, -0.005))], M['satin'])
        spoke('sb%d' % s, [((s * 0.030, -0.046), 0.013, (0.004, -0.012)), ((s * 0.028, -0.084), 0.011, (0.002, -0.011)), ((s * 0.036, -0.124), 0.013, (0.003, -0.006))], M['satin'])
    spoke('sm', [((0, -0.046), 0.054, (0.000, -0.014)), ((0, -0.085), 0.050, (-0.002, -0.013)), ((0, -0.126), 0.068, (0.000, -0.008))], M['black'])
    def shape(P, q): z = P[:, 2]; x = P[:, 0] * (1 - 0.22 * sm(-z, 0.0, 0.058)) * (1 - 0.05 * sm(z, 0.02, 0.055)); return np.c_[x, z - 0.002]
    hub(H, (0.064, 0.023, 0.057), shape, lambda P, q: -0.0016 * np.exp(-((np.abs(q[:, 0]) - 0.80) / 0.03) ** 2) * (q[:, 1] > 0), 0.003, 3.6)
    g = f.to(0, 0.004, 0.0255); ring('nr', g, circ(0.0215, 22), circ(0.0172, 22), 0.0024, M['chrome'], 0.002); b = svg('nissan', 700, 130, '<rect width="700" height="130" fill="#d5d9dd"/><text x="350" y="99" font-family="Montserrat" font-weight="800" font-size="92" text-anchor="middle" fill="#17181b" textLength="560" lengthAdjust="spacingAndGlyphs">NISSAN</text>'); lump('nb', g, [(rr(0.054, 0.0100), -0.001), (rr(0.054, 0.0100), 0.0030), (rr(0.0525, 0.0090), 0.0036)], pic('badge', b, 0.7, 2.6))
    B = lambda a, c, w, h: f'<rect x="{a - w / 2}" y="{c - h / 2}" width="{w}" height="{h}" rx="24" fill="#3a3c42" stroke="#101113" stroke-width="5"/>'; p1 = svg('juke_w1', 520, 400, '<rect width="520" height="400" fill="#1b1c20"/>' + B(130, 100, 230, 170) + B(130, 300, 230, 170) + B(385, 100, 230, 170) + B(385, 300, 230, 170) + ic('plus', 130, 100, 1.8) + ic('minus', 130, 300, 1.8) + ic('note', 385, 100, 1.8) + ic('phone', 385, 300, 1.8)); p2 = svg('juke_w2', 520, 400, '<rect width="520" height="400" fill="#1b1c20"/>' + B(130, 100, 230, 170) + B(130, 300, 230, 170) + B(385, 100, 230, 170) + B(385, 300, 230, 170) + ic('cruise', 130, 104, 1.9) + ic('car', 130, 300, 1.8) + ic('up', 385, 100, 1.8) + ic('down', 385, 300, 1.8))
    ky = [(a * 0.0153, b * 0.0116, 0.0272, 0.0196) for a in (-1, 1) for b in (-1, 1)]; pad('padl', (-0.100, 0.004), 0.062, 0.046, p1, D, ky, 0, 0.0055); pad('padr', (0.100, 0.004), 0.062, 0.046, p2, D, ky, 0, 0.0055); wheelback(M['trim'])


# ================================================================ looking at it from the driver's seat
VIEWS = [('ahead', 0, -8), ('60 left', 60, -14), ('60 right', -60, -14), ('lap', 0, -62), ('shoulder', 145, -12), ('dash', 22, -22), ('door', -66, -30, None, 60), ('dials', 5, -18, None, 50), ('middle', 38, -38, None, 60), ('back', 178, -20, (0.0, -0.1, 1.3)), ('from outside', 100, -20, (-1.05, 0.0, 1.35)), ('back seat', 180, -8, (-0.39, 0.95, 1.22)), ('feet', 0, -48, (-0.365, -0.15, 0.95))]
def eyes(T, views=VIEWS, W=620, H=520, fov=90, spp=10, lit=1.0):
    """view/<id>_eye.png: the detailed model, as whoever's driving sees it"""
    from PIL import Image
    s = base._scene(); c = CARS[T['id'].split('-')[0]]; lows = {q.name for q in LOW.values() if not isinstance(q, str)}
    for o in s.collection.objects:
        if o.type == 'MESH': base._outward(o); o.hide_render = o.name in lows
    s.render.resolution_x, s.render.resolution_y = W, H; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 3; s.render.image_settings.file_format = 'PNG'; s.world.node_tree.nodes['Background'].inputs[1].default_value = 1.1 * lit
    l = bpy.data.lights.new('l', 'POINT'); l.energy = 9 * lit; l.shadow_soft_size = 0.25; o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.location = (0, 0.35, 1.36); cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'HORIZONTAL'; cam.angle = math.radians(fov); cam.clip_start = 0.02; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co; co.location = c['eye']; P = []
    for i, v in enumerate(views): a, e = math.radians(v[1]), math.radians(v[2]); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); co.location = v[3] if len(v) > 3 and v[3] else c['eye']; cam.angle = math.radians(v[4] if len(v) > 4 else fov); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); f = os.path.join(WORK, 'view', f"_{T['id']}_e{i}.png"); s.render.filepath = f; bpy.ops.render.render(write_still=True); P.append(f)
    k = 2 if len(P) == 4 else min(3, len(P)); pc = Image.new('RGB', (W * k, H * ((len(P) + k - 1) // k)))
    for i, f in enumerate(P): pc.paste(Image.open(f).convert('RGB'), (i % k * W, i // k * H)); os.unlink(f)
    pc.save(os.path.join(WORK, 'view', T['id'] + '_eye.png'))
def flat(i):
    """work/carview/tmp/<id>.json: the light shapes in their plain colours, for a very quick look (carview/view.py --flat)"""
    lows = {q.name for q in LOW.values() if not isinstance(q, str)}; G = {}
    for o in list(bpy.context.scene.collection.objects):
        l = LOW.get(o.name)
        if o.type != 'MESH' or o.name in lows or l == 'none': continue
        q = o if l == 'same' or l is None else l; base._outward(q); me = q.data; me.calc_loop_triangles(); I = np.array([t.loops[:] for t in me.loop_triangles]).ravel(); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); V = pts(q)[vi][I]; k = np.empty(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', k); K = k.reshape(-1, 3)[I]; u = np.zeros(len(me.loops) * 2, 'f')
        if 'src' in me.uv_layers: me.uv_layers['src'].data.foreach_get('uv', u)
        u = u.reshape(-1, 2)[I]; mi = np.repeat([t.material_index for t in me.loop_triangles], 3)
        for j in set(mi.tolist()):
            m = me.materials[min(j, len(me.materials) - 1)]; w = mi == j; g = G.setdefault(m.name, dict(m=m, v=[], n=[], u=[])); g['v'].append(V[w][:, [0, 2, 1]] * (1, 1, -1)); g['n'].append(K[w][:, [0, 2, 1]] * (1, 1, -1)); g['u'].append(u[w])
    out = []
    for g in G.values():
        m = g['m']; pv = m.get('pv'); e = m.node_tree.nodes['ALBEDO'].inputs[0].default_value; col = pv if pv and pv[0] == '#' else '#' + ''.join('%02x' % round(255 * max(0, min(1, (x * 12.92 if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055)))) for x in e[:3]); d = {k: np.round(np.concatenate(g[k]).ravel(), 5).tolist() for k in 'vnu'}; d.update(dict(img=pv) if pv and pv[0] == '/' else dict(col=col)); out.append(d)
    os.makedirs(os.path.join(WORK, 'carview/tmp'), exist_ok=True); json.dump(out, open(os.path.join(WORK, 'carview/tmp', i + '.json'), 'w'))
def share(tex=1024, fill=0.6):
    """how much of the picture each material gets, and how sharp that makes it"""
    A = {}; lows = {q.name for q in LOW.values() if not isinstance(q, str)}
    for o in bpy.context.scene.collection.objects:
        l = LOW.get(o.name)
        if o.type != 'MESH' or o.name in lows or l == 'none': continue
        q = o if l == 'same' or l is None else l
        for p in q.data.polygons: m = q.data.materials[p.material_index]; A[m.name] = A.get(m.name, 0) + p.area
    T = sum(a * bpy.data.materials[k]['texel'] ** 2 for k, a in A.items()); u = math.sqrt(tex * tex * fill / T); print('  dots a metre:', u, ' '.join(f"{k}:{u * bpy.data.materials[k]['texel']:.0f}({100 * a * bpy.data.materials[k]['texel'] ** 2 / T:.0f}%)" for k, a in sorted(A.items(), key=lambda t: -t[1] * bpy.data.materials[t[0]]['texel'] ** 2)), flush=True)
def _even(a, ok, n=2):
    """the shade is worked out from a few dozen rays a dot, so it's speckled: each dot evened out with those round it that are about as dark"""
    R = lambda q, dy, dx: np.roll(q, (dy, dx), (0, 1)); a = np.clip(a, 0, 1); g = np.median([np.where(R(ok, y, x), R(a, y, x), a) for y in (-1, 0, 1) for x in (-1, 0, 1)], 0)
    for _ in range(n):
        S = W = 0
        for dy in range(-2, 3):
            for dx in range(-2, 3): w = R(ok, dy, dx) * np.exp(-((R(g, dy, dx) - g) / 0.12) ** 2 - (dx * dx + dy * dy) / 5.0); S = S + R(a, dy, dx) * w; W = W + w
        a = g = np.where(W > 1e-6, S / np.maximum(W, 1e-6), a)
    return a
HALF = lambda kind, sz: sz // 2 if kind == 'AO' and sz >= 1024 else sz      # (the shade's soft: half as sharp's plenty, and four times as quick)
def _left(id, L, img, kinds):
    """the parts of the bake still to do: each is kept as soon as it's done, so one stopped at its fifteen minutes carries on from there the next time it has its turn"""
    from PIL import Image
    me = L.data; uv = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['bake'].data.foreach_get('uv', uv); shape = np.round(uv * 1e4).astype('i4').tobytes() + np.round(pts(L) * 1e4).astype('i4').tobytes(); H = lambda q: hashlib.sha1(q).hexdigest()[:10]; key = dict(AO=H(shape + b'ao')); rest = H(shape + open(os.path.abspath(__file__), 'rb').read()); d = os.path.join(base.WORK, 'lab'); os.makedirs(d, exist_ok=True); sz = THINGS[id]['tex']; t0 = time.time(); print(f'  {id} laid out', time.strftime('%H:%M:%S'), flush=True)
    todo = [(kind, smp, n) for kind, smp in kinds for n in range(2 if kind == 'AO' else 1)]; got = {}      # (the shade in two goes, put together at the end)
    for kind, smp, n in todo:
        f = os.path.join(d, f'carsin_{id}_{key.get(kind, rest)}_{kind}{n}.npy'); q = HALF(kind, sz)
        if not os.path.exists(f): bpy.context.scene.cycles.seed = n + 1; yield kind, smp; a = np.empty(q * q * 4, 'f4'); img[kind].pixels.foreach_get(a); np.save(f + '.part.npy', a.astype('f2')); os.replace(f + '.part.npy', f); print('  did', kind, n, round(time.time() - t0), 's', flush=True)
        got.setdefault(kind, []).append(np.load(f).astype('f4').reshape(q, q, 4))
    for kind, A in got.items():
        a = sum(A) / len(A)
        if kind == 'AO': e = np.clip(_even(a[..., 0], a[..., 3] > 0.5), 0.10, 1).astype('f4'); e = np.array(Image.fromarray(e).resize((sz, sz), Image.BILINEAR)) if len(e) != sz else e; a = np.stack([e, e, e, np.ones_like(e)], -1)
        im = img[kind] = bpy.data.images.new(kind, sz, sz, alpha=True, float_buffer=True, is_data=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(a.astype('f4').ravel())
def finish_even():
    """base.py's finish, with those in it (and what's in deep shade left dark: it was painted over with whatever's next to it in the picture, which left pale slivers)"""
    src = inspect.getsource(base.finish); g = dict(vars(base), _left=_left, HALF=HALF)
    for a, b in (("for kind, smp in (('ALBEDO', 4), ('GLOSS', 2), ('AO', int(os.environ.get('AO', '48'))), ('NORMAL', 4)):", "for kind, smp in _left(T['id'], L, img, (('AO', int(os.environ.get('AO', '18'))), ('ALBEDO', 4), ('GLOSS', 2), ('NORMAL', 4))):"),
                 ("bpy.data.images.new(kind, sz, sz, alpha=True", "bpy.data.images.new(kind, HALF(kind, sz), HALF(kind, sz), alpha=True"), ("ok = (px['ALBEDO'][..., 3] > 0.5) & (px['AO'][..., 0] > 0.02)", "ok = px['ALBEDO'][..., 3] > 0.5")):
        if src.count(a) != 1: print('base.py has changed: its own finish used'); return
        src = src.replace(a, b)
    exec(src, g); base.finish = g['finish']
def unwrap(i):
    """only as far as the picture's laid out: how much of it's used, how many pieces"""
    src = inspect.getsource(base.finish); src = src[:src.index('    # baked')].replace('def finish(', 'def _part('); src = src.replace("def _part(T, quick=False):", "def _part(T, quick=False, method=None):").replace("'CONCAVE' if len(me.polygons) < 6000 else 'AABB'", "method or 'AABB'") + '    return L\n'; g = dict(vars(base)); exec(src, g); t = time.time(); L = g['_part'](THINGS[i], False, os.environ.get('PACK')); me = L.data; uv = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['bake'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); a = 0; me.calc_loop_triangles(); par = {}
    def f(q):
        while par.setdefault(q, q) != q: q = par[q]
        return q
    for tr in me.loop_triangles:
        p = uv[list(tr.loops)]; a += abs((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])) / 2; k = [(v, round(float(x) * 1e5), round(float(y) * 1e5)) for v, (x, y) in zip(tr.vertices, p)]
        for q in k[1:]: par[f(q)] = f(k[0])
    print('  unwrapped:', len(me.loop_triangles), 'tris', len({f(q) for q in list(par)}), 'pieces,', round(100 * a, 1), '% of the picture used', round(time.time() - t), 's', flush=True)
def look():
    a = [i for i in sys.argv[1:] if i[0] != '-' and i in THINGS]; only = [int(i) for i in sys.argv[1:] if i.isdigit()]; build = '-b' in sys.argv; slot = None if build else base._turn()      # (-b: only sees that it can be built, and counts it; 0 2 5: only those views)
    for i in a:
        bpy.ops.wm.read_factory_settings(use_empty=True); LOW.clear(); random.seed(i); np.random.seed(5); t0 = time.time(); T = THINGS[i]; T['fn']()
        n = {o.name: base._tris(LOW[o.name].data if o.name in LOW and not isinstance(LOW[o.name], str) else o.data) for o in bpy.context.scene.collection.objects if o.type == 'MESH' and LOW.get(o.name) != 'none' and o.name not in {q.name for q in LOW.values() if not isinstance(q, str)}}
        g = {}; [g.__setitem__(''.join(ch for ch in k if ch.isalpha())[:5], g.get(''.join(ch for ch in k if ch.isalpha())[:5], 0) + v) for k, v in n.items()]; print(i, sum(n.values()), 'light tris:', ' '.join(f'{k}={v}' for k, v in sorted(g.items(), key=lambda t: -t[1])), flush=True)
        if build: share()
        if '-u' in sys.argv: unwrap(i); continue
        flat(i) if build else eyes(T, [VIEWS[k] for k in only] or VIEWS) if i.endswith('-in') else eyes(T, [('face', 0, 0, (0, 0.46, 0.0), 46), ('angle', 40, -20, (0.26, 0.33, 0.15), 46), ('as driven', 0, -33, (0, 0.40, 0.26), 50)], 520, 520); print(f'{time.time() - t0:.0f} s', flush=True)


finish_even()
if __name__ == '__main__': look() if '-e' in sys.argv or '-b' in sys.argv else make()
