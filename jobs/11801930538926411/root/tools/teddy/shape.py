# TEDDY, STEP 1 OF 3: from Tommy's model (one closed shape in two halves, no bones) to one that can move.
#   shape.py <teddy.glb> <work folder>          (python with numpy, scipy, pillow and bpy, for its triangulator)
# Nothing of the outside is remodelled. What it does: welds the head to the body (they share the ring of points round the
# neck), then opens it where a dog opens: along the crease of the lips (with the inside of a mouth, a tongue and teeth put in),
# round each eye (the painted eye becomes an eyeball of its own, the rim round it the lids), down the creases round each ear and
# under the tail, so they hang by their roots instead of being stuck to the head and the rump (the two new faces have fur on).
# Shut and hanging as they came, all of it's the same shape as the model.
import sys, json, struct, math, numpy as np, shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.interpolate import RBFInterpolator
src, out = sys.argv[1], sys.argv[2]

def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
    T = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}
    def acc(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; return np.frombuffer(B, T[a['componentType']], a['count'] * N[a['type']], v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], -1)
    P = [dict(p=acc(q['attributes']['POSITION']).astype(float), n=acc(q['attributes']['NORMAL']).astype(float), uv=acc(q['attributes']['TEXCOORD_0']).astype(float), i=acc(q['indices']).reshape(-1, 3).astype(int)) for q in J['meshes'][0]['primitives']]
    im = [B[(v := J['bufferViews'][i['bufferView']]).get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for i in J['images']]
    return P, im

class Mesh:
    # V: the points (shared by everything that touches there); per corner of every triangle: where on the picture, which way it faces, a colour, how wet
    def __init__(s, P):
        p = np.concatenate([q['p'] for q in P]); _, first, inv = np.unique(np.round(p * 1e6).astype(int), axis=0, return_index=True, return_inverse=True); s.V = p[first]; inv = inv.ravel(); F, U, N, T = [], [], [], []; o = 0
        for k, q in enumerate(P): F.append(inv[q['i'] + o]); U.append((q['uv'] * [0.5, 1] + [0.5 * (1 - k), 0])[q['i']]); N.append(q['n'][q['i']]); T.append(np.full(len(q['i']), k)); o += len(q['p'])      # (the head's picture on the left, the body's on the right)
        s.F, s.U, s.N, s.T = np.concatenate(F), np.concatenate(U), np.concatenate(N), np.concatenate(T); m = len(s.F); s.C = np.ones((m, 3, 4)); s.C[:, :, 3] = 0; s.tag = {}
    def add(s, F, U, N, T, C): s.F = np.concatenate([s.F, F]); s.U = np.concatenate([s.U, U]); s.N = np.concatenate([s.N, N]); s.T = np.concatenate([s.T, np.full(len(F), T)]); s.C = np.concatenate([s.C, C])
    def verts(s, p): o = len(s.V); s.V = np.concatenate([s.V, p]); return np.arange(o, len(s.V))

    # split every triangle in `faces` that the line f = 0 crosses, so there are edges all along it
    def split(s, f, faces):
        f = f.copy(); keep = np.ones(len(s.F), bool); new = {}; nv = []; F, U, N, T, C = [], [], [], [], []; base = len(s.V)
        E = s.V[s.F[faces]]; el = np.median(np.linalg.norm(E - np.roll(E, 1, 1), axis=2)); g = np.abs(f) < 0
        # a point nearly on the line is on it (no slivers)
        for t in faces:
            for a in range(3):
                i, j = s.F[t][a], s.F[t][(a + 1) % 3]
                if f[i] * f[j] < 0:
                    u = f[i] / (f[i] - f[j])
                    if u < 0.12: g[i] = True
                    elif u > 0.88: g[j] = True
        f[g] = 0
        def mid(i, j, u):
            k = (i, j) if i < j else (j, i)
            if k not in new: new[k] = base + len(nv); nv.append(s.V[i] + (s.V[j] - s.V[i]) * u)
            return new[k]
        for t in faces:
            v = s.F[t]; q = f[v]
            if not (q.min() < 0 < q.max()): continue
            keep[t] = False; poly = []      # (go round the triangle, dropping in a point wherever it crosses)
            for a in range(3):
                b = (a + 1) % 3; poly.append((v[a], s.U[t, a], s.N[t, a], s.C[t, a], q[a]))
                if q[a] * q[b] < 0: u = q[a] / (q[a] - q[b]); n = s.N[t, a] * (1 - u) + s.N[t, b] * u; poly.append((mid(v[a], v[b], u), s.U[t, a] * (1 - u) + s.U[t, b] * u, n / np.linalg.norm(n), s.C[t, a] * (1 - u) + s.C[t, b] * u, 0.0))
            for sg in (1, -1):
                part = [w for w in poly if w[4] * sg >= 0]
                for a in range(1, len(part) - 1):
                    w = (part[0], part[a], part[a + 1]); F.append([x[0] for x in w]); U.append([x[1] for x in w]); N.append([x[2] for x in w]); C.append([x[3] for x in w]); T.append(s.T[t])
        s.V = np.concatenate([s.V, np.array(nv).reshape(-1, 3)]); s.F = np.concatenate([s.F[keep], np.array(F, int).reshape(-1, 3)]); s.U = np.concatenate([s.U[keep], np.array(U).reshape(-1, 3, 2)]); s.N = np.concatenate([s.N[keep], np.array(N).reshape(-1, 3, 3)]); s.C = np.concatenate([s.C[keep], np.array(C).reshape(-1, 3, 4)]); s.T = np.concatenate([s.T[keep], np.array(T, int)])
        return np.concatenate([f, np.zeros(len(nv))])

    def edges(s): return np.concatenate([s.F[:, [0, 1]], s.F[:, [1, 2]], s.F[:, [2, 0]]])
    # part the surface along a run of edges (its two ends stay joined, or none if it's a loop). Gives the points along each side: the left of the run keeps its own
    def part(s, path, loop=False):
        nb = {}; vf = {}
        for t, v in enumerate(s.F):
            for a in range(3): nb[(v[a], v[(a + 1) % 3])] = t; vf.setdefault(v[a], []).append(t)
        cut = set(); L = len(path); run = list(zip(path, path[1:] + ([path[0]] if loop else [])))
        if loop is False: run = run[:L - 1]
        for a, b in run: cut.add((a, b)); cut.add((b, a))
        right = list(path); ids = range(L) if loop else range(1, L - 1); F = s.F.copy()
        for k in ids:
            v = path[k]; a = path[k - 1]; near = set(vf[v]); st = nb.get((v, a)); seen = set()      # (the triangle on the right of a→v has the edge v→a)
            q = [st]
            while q:
                t = q.pop()
                if t in seen: continue
                seen.add(t); w = s.F[t]
                for e in range(3):
                    i, j = w[e], w[(e + 1) % 3]
                    if v in (i, j) and (i, j) not in cut: u = nb.get((j, i)); u is not None and u in near and q.append(u)
            assert len(seen) < len(near), ('nothing left on the other side at', s.V[v])
            n = s.verts(s.V[[v]])[0]; right[k] = n
            for t in seen: F[t][F[t] == v] = n
        s.F = F; return list(path), right

def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def run_of(E):      # loose edges → one line of points, end to end (or a loop)
    nb = {}
    for a, b in E: nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
    ends = [k for k, v in nb.items() if len(v) == 1]; assert all(len(v) <= 2 for v in nb.values()), 'the line forks'; a = ends[0] if ends else next(iter(nb)); r = [a]; prev = None
    while True:
        nx = [x for x in nb[r[-1]] if x != prev]
        if not nx or nx[0] == r[0]: break
        prev = r[-1]; r.append(nx[0])
    assert len(r) == len(nb), 'the line is in pieces'; return r, not ends
import bpy, mathutils
from mathutils.geometry import delaunay_2d_cdt
def fill(P2, step, inner=None):      # a closed outline on the flat → triangles with points inside it (outline first, in order)
    n = len(P2); lo, hi = P2.min(0), P2.max(0); X, Y = np.meshgrid(np.arange(lo[0], hi[0] + step, step), np.arange(lo[1], hi[1] + step, step * 0.866)); X = X + (np.arange(X.shape[0]) % 2)[:, None] * step / 2; g = np.stack([X.ravel(), Y.ravel()], 1)
    if inner is not None: g = inner
    g = g[shapely.contains_xy(shapely.Polygon(P2), g[:, 0], g[:, 1])]; a, b = P2, np.roll(P2, -1, 0); d = np.min([np.linalg.norm(g - (p + np.clip(((g - p) @ (q - p)) / ((q - p) @ (q - p) + 1e-12), 0, 1)[:, None] * (q - p)), axis=1) for p, q in zip(a, b)], 0); g = g[d > step * 0.55]
    r = delaunay_2d_cdt([mathutils.Vector(p) for p in np.concatenate([P2, g])], [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-7); v = np.array([list(p) for p in r[0]]); assert len(v) == n + len(g), ('the outline crosses itself', len(v), n + len(g)); F = np.array([list(f) for f in r[2]], int); return g, F
def nrm(P, F, n):      # smooth normals of a bit on its own
    N = np.zeros((n, 3)); c = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3): np.add.at(N, F[:, k], c)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def fair(P, F, free, it=60):      # smooth the inside points of a patch, its edge held
    n = len(P); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr(); d = np.asarray(A.sum(1)).ravel()[:, None]
    for _ in range(it): P = np.where(free[:, None], (A @ P) / d, P)
    return P

P, imgs = load(src); M = Mesh(P)
for k, b in enumerate(imgs): open(f'{out}/img{k}.jpg', 'wb').write(b)

# --- creases, for the ears and the tail: the shortest way along the edges between marked places, happiest in a groove
def concave(M):
    fn = np.cross(M.V[M.F[:, 1]] - M.V[M.F[:, 0]], M.V[M.F[:, 2]] - M.V[M.F[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12; ft = {}; R = {}
    for t, v in enumerate(M.F):
        for a in range(3): ft[(v[a], v[(a + 1) % 3])] = t
    for (i, j), t in ft.items():
        u = ft.get((j, i))
        if u is None or i > j: continue
        opp = [x for x in M.F[u] if x != i and x != j][0]; h = (M.V[opp] - M.V[i]) @ fn[t]; an = math.acos(np.clip(fn[t] @ fn[u], -1, 1)); R[(i, j)] = an if h > 0 else -an      # (+: a groove)
    return R
def crease(M, marks, box):
    R = concave(M); I, J, W = [], [], []
    for (i, j), a in R.items():
        if box(M.V[i]) and box(M.V[j]): l = np.linalg.norm(M.V[i] - M.V[j]); w = l * (0.12 + math.exp(-2.6 * max(-0.4, a))); I += [i, j]; J += [j, i]; W += [w, w]
    n = len(M.V); G = coo_matrix((W, (I, J)), shape=(n, n)).tocsr(); ok = np.unique(I); at = [ok[np.argmin(np.linalg.norm(M.V[ok] - np.array(m), axis=1))] for m in marks]; r = [at[0]]
    for a, b in zip(at, at[1:]):
        d, pr = dijkstra(G, indices=a, return_predecessors=True); assert np.isfinite(d[b]), ('no way to', M.V[b]); q = [b]
        while q[-1] != a: q.append(pr[q[-1]])
        r += q[::-1][1:]
    k = 0      # (no doubling back on itself)
    while k < len(r):
        l = len(r) - 1 - r[::-1].index(r[k])
        if l > k: r = r[:k] + r[l:]
        k += 1
    return r
# two faces for a cut that's been opened: the shape between the run and a straight hinge from end to end. uv: where on the picture the fur for it is
def flaps(M, L, R, flat, step, gap, uvfur, colL, colR, name, hinge=8, inn=None, plump=0):
    A = M.V[L[0]], M.V[L[-1]]; h = np.array([A[1] + (A[0] - A[1]) * u for u in np.linspace(0, 1, hinge + 2)[1:-1]]); 
    if inn is not None: h = inn(h)
    hid = M.verts(h); B = np.concatenate([M.V[L], h]); P2 = np.stack([flat[0](B), flat[1](B)], 1); k = 0
    while not shapely.Polygon(P2).is_valid or k < 2: P2 = P2 * 0.5 + (np.roll(P2, 1, 0) + np.roll(P2, -1, 0)) * 0.25; k += 1; assert k < 200      # (seen flat, a crease can wander over itself: ease it till it doesn't)
    g, F = fill(P2, step); n = len(B)
    rb = RBFInterpolator(P2 + np.random.RandomState(1).rand(*P2.shape) * 1e-7, B, kernel='linear', smoothing=1e-6); I3 = rb(g) if len(g) else np.zeros((0, 3)); Q = np.concatenate([B, I3]); free = np.arange(len(Q)) >= n; Q = fair(Q, F, free, 40)
    fn = np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]).sum(0); fn /= np.linalg.norm(fn); d = np.min(np.linalg.norm(Q[:, None] - B[None], axis=2), 1); e = sm(0, step * 1.5, d)[:, None] * free[:, None]
    # which way round: the left side's edge runs the way the path does, so its flap must run against it
    fw = {(L[a], L[a + 1]) for a in range(len(L) - 1)}
    for side, col, nm in ((L, colL, 'L'), (R, colR, 'R')):
        have = set(map(tuple, M.edges())); ids = np.concatenate([np.array(side), hid, np.zeros(len(g), int)]); a, b = side[len(side) // 2], side[len(side) // 2 + 1]; want = (b, a) if (a, b) in have else (a, b); G = F.copy(); T3 = ids[G]; es = {(T3[t][k], T3[t][(k + 1) % 3]) for t in range(len(G)) for k in range(3) if G[t][k] < len(side) and G[t][(k + 1) % 3] < len(side)}
        if want not in es: G = G[:, ::-1]
        s = np.cross(Q[G[:, 1]] - Q[G[:, 0]], Q[G[:, 2]] - Q[G[:, 0]]).sum(0); s /= np.linalg.norm(s); Z = Q - s * gap * e + (s * plump * (np.clip(d / d.max(), 0, 1) ** 0.6)[:, None] * free[:, None] if nm == 'L' else 0); ids[n:] = M.verts(Z[n:]); N = nrm(Z, G, len(Z)); uv = uvfur(P2, g); C = np.ones((len(Z), 4)); C[:] = col(Z, d); M.tag[name + nm] = ids.copy(); M.add(ids[G], uv[G], N[G], 1 if name != 'ear' else 1, C[G])
    M.tag[name + 'hinge'] = np.concatenate([[L[0]], hid[::-1], [L[-1]]])

# a clean patch of his own coat on the picture, for the new faces: a square (u, v, size) inside one piece of it
def furuv(cu, cv, size, real):
    def f(P2, g): Q = np.concatenate([P2, g]) if len(g) else P2; c = (Q.min(0) + Q.max(0)) / 2; s = min(1, real / (Q.max(0) - Q.min(0)).max()); return np.stack([cu + (Q[:, 0] - c[0]) / real * size * s * 0.5, cv + (Q[:, 1] - c[1]) / real * size * s], 1)
    return f


from PIL import Image
import io
# the biggest clean square of coat on the body's picture (well inside one piece of it, no dark bits)
def clean():
    from scipy.ndimage import distance_transform_edt as edt, uniform_filter
    from PIL import ImageDraw
    q = P[0]; I = Image.new('L', (1024, 1024)); D = ImageDraw.Draw(I)
    for f in q['i']: D.polygon([tuple(q['uv'][v] * 1024) for v in f], fill=255)
    c = np.asarray(Image.open(io.BytesIO(imgs[1])).convert('RGB').resize((1024, 1024))).astype(float); L = c.mean(2); m = (np.asarray(I) > 0) & (L > 165) & (abs(c[:, :, 0] - c[:, :, 2]) < 34); m[0] = m[-1] = 0; m[:, 0] = m[:, -1] = 0; d = edt(m); y, x = np.unravel_index(d.argmax(), d.shape); h = d[y, x] * 0.70
    A = np.linalg.norm(np.cross(q['p'][q['i'][:, 1]] - q['p'][q['i'][:, 0]], q['p'][q['i'][:, 2]] - q['p'][q['i'][:, 0]]), axis=1).sum(); a = q['uv'][q['i']]; B = abs(np.cross(np.c_[a[:, 1] - a[:, 0], np.zeros(len(a))], np.c_[a[:, 2] - a[:, 0], np.zeros(len(a))])[:, 2]).sum(); k = math.sqrt(B / A)      # (how much picture a metre of him gets)
    return x / 1024, y / 1024, 2 * h / 1024, 2 * h / 1024 / k, c[int(y - h):int(y + h), int(x - h):int(x + h)].mean((0, 1))
fu, fv, fs, freal, fcol = clean(); print('coat patch', round(fu, 3), round(fv, 3), 'size', round(fs, 3), '=', round(freal, 3), 'of him; colour', fcol.round()); fur = furuv(0.5 + fu * 0.5, fv, fs, max(freal, 0.15))

# --- the ears and the tail hang free
EARL = [(0.337, 0.658, -0.088), (0.325, 0.62, -0.089), (0.32, 0.60, -0.09), (0.312, 0.555, -0.081), (0.27, 0.53, -0.084), (0.235, 0.55, -0.087), (0.205, 0.60, -0.078), (0.205, 0.638, -0.09)]
EARR = [(0.333, 0.662, 0.085), (0.342, 0.62, 0.082), (0.335, 0.60, 0.086), (0.33, 0.55, 0.076), (0.27, 0.535, 0.083), (0.235, 0.55, 0.083), (0.213, 0.60, 0.077), (0.205, 0.645, 0.086)]
TAIL = [(-0.333, 0.452, -0.053), (-0.337, 0.42, -0.048), (-0.345, 0.35, -0.058), (-0.335, 0.325, -0.05), (-0.32, 0.29, -0.015), (-0.332, 0.35, 0.018), (-0.34, 0.42, 0.027), (-0.332, 0.449, 0.036)]
def deeper(ax, amt): return lambda h: h + np.sin(np.linspace(0, math.pi, len(h) + 2)[1:-1])[:, None] * np.array(ax) * amt
for nm, marks, box, flat, side, step, bend in (
    ('earL', EARL, lambda p: p[1] > 0.5 and 0.18 < p[0] < 0.37 and p[2] < -0.05, (lambda q: q[:, 0], lambda q: q[:, 1]), lambda q: -q[:, 2], 0.0085, deeper((0, 1, 0.1), 0.010)),
    ('earR', EARR, lambda p: p[1] > 0.5 and 0.18 < p[0] < 0.37 and p[2] > 0.05, (lambda q: q[:, 0], lambda q: q[:, 1]), lambda q: q[:, 2], 0.0085, deeper((0, 1, -0.1), 0.010)),
    ('tail', TAIL, lambda p: p[0] < -0.27 and 0.22 < p[1] < 0.5, (lambda q: q[:, 2], lambda q: q[:, 1]), lambda q: -q[:, 0], 0.0095, deeper((0, 1, 0), 0.006))):
    r = [int(x) for x in crease(M, marks, box)]; A, B = M.part(r)
    ctr = lambda ids: M.V[M.F[np.isin(M.F, ids[1:-1]).any(1)]].mean((0, 1)); free, body = (A, B) if side(ctr(A)[None])[0] > side(ctr(B)[None])[0] else (B, A)      # (which side's the flap)
    ear = nm != 'tail'; inner = (lambda Z, d: np.c_[np.ones((len(Z), 1)) * ([0.93, 0.80, 0.77] if ear else [0.95, 0.94, 0.93]), np.zeros(len(Z))]) ; skin = lambda Z, d: np.c_[np.ones((len(Z), 1)) * [0.96, 0.95, 0.94], np.zeros(len(Z))]
    flaps(M, free, body, flat, step, 0.0022, fur, inner, skin, nm, inn=bend, plump=0 if ear else 0.022);      # (the tail's rounded underneath: tucked in his rump till he lifts it)
    M.tag[nm + 'edge'] = np.array(free); M.tag[nm + 'edgeB'] = np.array(body); print(nm, 'crease', len(r), 'points')

# --- the eyes
EA = [(-.0278, .6225), (-.031, .6268), (-.035, .631), (-.040, .633), (-.045, .6335), (-.050, .632), (-.055, .628), (-.058, .624), (-.0605, .6195), (-.0597, .6145), (-.057, .610), (-.052, .607), (-.047, .6055), (-.040, .605), (-.034, .605), (-.030, .607), (-.0278, .610), (-.0272, .617)]
EB = [(.0555, .6225), (.052, .6275), (.048, .630), (.044, .632), (.040, .6325), (.036, .632), (.032, .629), (.028, .6255), (.0258, .622), (.0250, .617), (.0252, .612), (.027, .609), (.030, .6075), (.036, .606), (.042, .606), (.047, .608), (.051, .610), (.054, .6125), (.056, .6165)]
from scipy.interpolate import splprep, splev
EYE = {}
def adj(F):
    e = {}
    for t, v in enumerate(F):
        for a in range(3): e[(v[a], v[(a + 1) % 3])] = t
    return e
for nm, E in (('eyeL', EA), ('eyeR', EB)):
    E = np.array(E); tk, _ = splprep(np.r_[E, E[:1]].T, s=2e-6, per=True); pg = shapely.Polygon(np.array(splev(np.linspace(0, 1, 90)[:-1], tk)).T); near = pg.buffer(0.005); c0 = np.r_[0.398, E.mean(0)[::-1]]      # (z, y)
    cn = M.V[M.F].mean(1); ok = shapely.contains_xy(near, cn[:, 2], cn[:, 1]) & (cn[:, 0] > 0.375); st = np.where(ok)[0][np.argmin(np.linalg.norm(cn[ok] - c0, axis=1))]
    f = np.full(len(M.V), 9.0); idx = np.unique(M.F[ok]); pts = shapely.points(M.V[idx][:, 2], M.V[idx][:, 1]); f[idx] = shapely.distance(pg.exterior, pts) * np.where(shapely.contains(pg, pts), -1, 1)
    # only the eye's own surface: out from its middle, not over the tufts by the nose
    e = adj(M.F); seen = {st}; q = [st]
    while q:
        t = q.pop()
        for a in range(3):
            i, j = M.F[t][a], M.F[t][(a + 1) % 3]; u = e.get((j, i))
            if u is None or u in seen or not ok[u] or min(f[i], f[j]) > 0: continue
            seen.add(u); q.append(u)
    f = M.split(f, sorted(seen)); 
    # the ring where it's nought, round the part that's inside
    cn = M.V[M.F].mean(1); g = f[M.F]; inside = (g.max(1) <= 0) & (g.min(1) < 0); st = np.where(inside)[0][np.argmin(np.linalg.norm(cn[inside] - c0, axis=1))]; e = adj(M.F); seen = {st}; q = [st]
    while q:
        t = q.pop()
        for a in range(3): u = e.get((M.F[t][(a + 1) % 3], M.F[t][a])); u is not None and inside[u] and u not in seen and (seen.add(u) or q.append(u))
    ring = [(M.F[t][a], M.F[t][(a + 1) % 3]) for t in seen for a in range(3) if e.get((M.F[t][(a + 1) % 3], M.F[t][a])) not in seen]; nx = dict(ring); r = [ring[0][0]]
    while nx[r[-1]] != r[0]: r.append(nx[r[-1]])
    assert len(r) == len(ring), (nm, 'ring in pieces', len(r), len(ring)); L, R = M.part([int(x) for x in r], loop=True); ball = np.array(sorted(seen)); bv = np.unique(M.F[ball])
    if np.isin(L, bv).all(): eb, rim = L, R
    else: eb, rim = R, L
    q = M.V[bv]; s_ = None
    for _ in range(4): A = np.c_[2 * q, np.ones(len(q))]; s_ = np.linalg.lstsq(A, (q ** 2).sum(1), rcond=None)[0]; c = s_[:3]; r0 = math.sqrt(s_[3] + c @ c); d = abs(np.linalg.norm(q - c, axis=1) - r0); q = q[d < max(0.0006, np.percentile(d, 85))]
    w = M.V[bv]; w = w[np.argsort(w[:, 1])]; ax = M.V[eb].mean(0) - c; ax /= np.linalg.norm(ax); print(nm, 'ring', len(r), 'triangles', len(ball), 'centre', c.round(4), 'r', round(r0, 4), 'out by', (np.linalg.norm(M.V[bv] - c, axis=1) - r0).round(4).min(), (np.linalg.norm(M.V[bv] - c, axis=1) - r0).round(4).max(), 'facing', ax.round(2))
    # a skirt on the eyeball, on round under the lids, so there's always eye there when he looks about
    cuv = {}; cn_ = {}
    for t in ball:
        for a in range(3): cuv[M.F[t][a]] = M.U[t, a]
    rimuv = {}; rn = {}
    for t in np.where(np.isin(M.F, rim).any(1))[0]:
        for a in range(3): rimuv[M.F[t][a]] = M.U[t, a]; rn[M.F[t][a]] = M.N[t, a]
    def ringout(ids, k): o = M.V[ids] - c; l = np.linalg.norm(o, axis=1, keepdims=True); o /= l; s2 = o - (o @ ax)[:, None] * ax; s2 /= np.linalg.norm(s2, axis=1, keepdims=True); an = np.arccos(np.clip(o @ ax, -1, 1))[:, None] + k; return c + (ax * np.cos(an) + s2 * np.sin(an)) * np.minimum(l, r0) * 0.985
    have = set(map(tuple, M.F[ball][:, [0, 1]])) | set(map(tuple, M.F[ball][:, [1, 2]])) | set(map(tuple, M.F[ball][:, [2, 0]])); prev = np.array(eb); uv = np.array([cuv[i] for i in eb]); n = len(eb); fl = (eb[0], eb[1]) in have
    for k, a in enumerate((0.22, 0.5)):
        new = M.verts(ringout(np.array(eb), a)); fs_ = []
        for i in range(n): j = (i + 1) % n; q4 = (prev[i], prev[j], new[j], new[i]) if not fl else (prev[j], prev[i], new[i], new[j]); ii = (i, j, j, i) if not fl else (j, i, i, j); fs_ += [((q4[0], q4[1], q4[2]), (ii[0], ii[1], ii[2])), ((q4[0], q4[2], q4[3]), (ii[0], ii[2], ii[3]))]
        F = np.array([x[0] for x in fs_]); I = np.array([x[1] for x in fs_]); N = (M.V[F] - c); N /= np.linalg.norm(N, axis=2, keepdims=True); C = np.ones((len(F), 3, 4)); C[:, :, :3] = 0.7 if k == 0 else 0.4; M.add(F, uv[I], N, 1, C); prev = new; M.tag[nm + 'skirt%d' % k] = new
    # the lids' edge turned in, so a shut or half shut eye has a thickness to it
    F = M.F; have = set(map(tuple, M.edges())); o = M.V[rim] - c; l = np.linalg.norm(o, axis=1, keepdims=True); new = M.verts(c + o / l * (l - 0.004)); uv = np.array([rimuv[i] for i in rim]); fl = (rim[0], rim[1]) in have; fs_ = []
    for i in range(n): j = (i + 1) % n; q4 = (rim[j], rim[i], new[i], new[j]) if fl else (rim[i], rim[j], new[j], new[i]); ii = (j, i, i, j) if fl else (i, j, j, i); fs_ += [((q4[0], q4[1], q4[2]), (ii[0], ii[1], ii[2])), ((q4[0], q4[2], q4[3]), (ii[0], ii[2], ii[3]))]
    F = np.array([x[0] for x in fs_]); I = np.array([x[1] for x in fs_]); N = np.array([rn[i] for i in rim])[I]; C = np.ones((len(F), 3, 4)); C[:, :, :3] = 0.45; C[:, :, 3] = 0; M.add(F, uv[I], N, 1, C)
    M.tag[nm + 'ball'] = bv; M.tag[nm + 'ring'] = np.array(eb); M.tag[nm + 'rim'] = np.array(rim); M.tag[nm + 'flange'] = new; EYE[nm] = dict(c=c.tolist(), r=r0, ax=ax.tolist())
    o = M.V[bv] - c; l = np.linalg.norm(o, axis=1, keepdims=True); M.V[bv] = c + o / l * np.minimum(l, r0 + 0.0012)      # (nothing of the eyeball stands proud, or the lids couldn't pass over it)
    m = np.isin(M.F, bv); M.C[:, :, 3] = np.where(m, 1.0, M.C[:, :, 3])      # (wet)

# --- the mouth: the crease of his lips, seen from underneath (forward, sideways)
LIP = [(0.392, 0.0585), (0.402, 0.0535), (0.41, 0.048), (0.42, 0.0425), (0.43, 0.037), (0.44, 0.0325), (0.45, 0.0265), (0.459, 0.0175), (0.4645, 0.009), (0.4665, 0.0)]; LIP = np.array(LIP + [(x, -z) for x, z in LIP[-2::-1]]); CORNER = 0.401
tk, _ = splprep(LIP.T, s=4e-6); cur = np.array(splev(np.linspace(0, 1, 200), tk)).T; tail0, tail1 = cur[0] + (cur[0] - cur[3]) * 6, cur[-1] + (cur[-1] - cur[-4]) * 6; line = shapely.LineString(np.r_[[tail0], cur, [tail1]]); inn = shapely.Polygon(np.r_[[tail0], cur, [tail1], [[0.30, -0.08], [0.30, 0.08]]])
def cutmouth():
    cn = M.V[M.F].mean(1); fn = np.cross(M.V[M.F[:, 1]] - M.V[M.F[:, 0]], M.V[M.F[:, 2]] - M.V[M.F[:, 0]]); box = lambda p: (p[:, 0] > 0.385) & (p[:, 0] < 0.475) & (abs(p[:, 2]) < 0.066) & (p[:, 1] < 0.527 + 0.0 * p[:, 0])
    ok = box(cn) & (M.T != 9); f = np.full(len(M.V), 9.0); idx = np.unique(M.F[ok]); p = shapely.points(M.V[idx][:, 0], M.V[idx][:, 2]); f[idx] = shapely.distance(line, p) * np.where(shapely.contains(inn, p), -1, 1)
    # just the skin under his chin: out from the middle of it
    st = np.where(ok)[0][np.argmin(np.linalg.norm(cn[ok] - [0.43, 0.491, 0], axis=1))]; e = adj(M.F); seen = {st}; q = [st]
    while q:
        t = q.pop()
        for a in range(3): u = e.get((M.F[t][(a + 1) % 3], M.F[t][a])); u is not None and ok[u] and u not in seen and (seen.add(u) or q.append(u))
    f = M.split(f, sorted(seen)); g = f[M.F]; low = (g.max(1) <= 0) & (g.min(1) < 0); cn = M.V[M.F].mean(1); e = adj(M.F); st = np.where(low)[0][np.argmin(np.linalg.norm(cn[low] - [0.43, 0.491, 0], axis=1))]; seen = {st}; q = [st]
    while q:
        t = q.pop()
        for a in range(3): u = e.get((M.F[t][(a + 1) % 3], M.F[t][a])); u is not None and low[u] and u not in seen and (seen.add(u) or q.append(u))
    E = [(M.F[t][a], M.F[t][(a + 1) % 3]) for t in seen for a in range(3) if f[M.F[t][a]] == 0 and f[M.F[t][(a + 1) % 3]] == 0 and e.get((M.F[t][(a + 1) % 3], M.F[t][a])) not in seen]
    nx = {}; [nx.setdefault(a, b) for a, b in E]; fr = min(nx, key=lambda i: abs(M.V[i][2]) + (0 if M.V[i][0] > 0.45 else 1)); back = {b: a for a, b in nx.items()}; r = [fr]      # (from the front, both ways, to the corners)
    while r[-1] in nx and M.V[r[-1]][0] > CORNER: r.append(nx[r[-1]])
    while r[0] in back and M.V[r[0]][0] > CORNER: r.insert(0, back[r[0]])
    return [int(x) for x in r], seen
r, chin = cutmouth(); q = M.V[r]; print('lips', len(r), 'points; corners', q[0].round(3), q[-1].round(3), 'front', q[q[:, 0].argmax()].round(3))
cc = M.V[np.unique(M.F[list(chin)])].mean(0); A, B = M.part(r); ctr = lambda ids: M.V[M.F[np.isin(M.F, ids[1:-1]).any(1)]].mean((0, 1)); low, up = (A, B) if ctr(A)[1] < ctr(B)[1] else (B, A)
# the inside of it: from the lips in, a rim of black lip, then dark pink; up to the roof above, down to the floor beneath, meeting at the back
a, b = M.V[r[-1]], M.V[r[0]]; sb = np.sign(b[2]); bk = np.array([[0.386, 0.044], [0.370, 0.030], [0.359, 0.012], [0.357, 0.0], [0.359, -0.012], [0.370, -0.030], [0.386, -0.044]]); bk = bk if a[2] > 0 else bk[::-1]; tk2, _ = splprep(np.r_[[[a[0], a[2]]], bk, [[b[0], b[2]]]].T, s=0); bk = np.array(splev(np.linspace(0, 1, 16)[1:-1], tk2)).T; yb = 0.5175
hid = M.verts(np.c_[bk[:, 0], np.full(len(bk), yb), bk[:, 1]]); Bp = np.r_[M.V[r], M.V[hid]]; P2 = Bp[:, [0, 2]].copy(); k = 0
while not shapely.Polygon(P2).is_valid: P2 = P2 * 0.5 + (np.roll(P2, 1, 0) + np.roll(P2, -1, 0)) * 0.25; k += 1; assert k < 50
pg = shapely.Polygon(P2); ringp = []
for off, st in ((0.0016, 0.0032), (0.0036, 0.0036), (0.0062, 0.0045)): g = pg.buffer(-off).exterior; ringp += [np.array(g.interpolate(d).coords[0]) for d in np.arange(0, g.length, st)]
gx, gy = np.meshgrid(np.arange(0.355, 0.47, 0.0062), np.arange(-0.056, 0.057, 0.0062)); gg = np.stack([gx.ravel(), gy.ravel()], 1); gg = gg[shapely.contains_xy(pg.buffer(-0.0095), gg[:, 0], gg[:, 1])]; inner = np.r_[np.array(ringp), gg]
import types
g = inner; n = len(P2); res = delaunay_2d_cdt([mathutils.Vector(p) for p in np.r_[P2, g]], [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-8); v = np.array([list(p) for p in res[0]]); assert len(v) == n + len(g), (len(v), n + len(g)); Fm = np.array([list(f) for f in res[2]], int)
yy = RBFInterpolator(P2 + np.random.RandomState(2).rand(*P2.shape) * 1e-7, Bp[:, 1], kernel='linear', smoothing=1e-5)(g); d = shapely.distance(pg.exterior, shapely.points(g[:, 0], g[:, 1])); lipd = shapely.distance(shapely.LineString(P2[:len(r)]), shapely.points(np.r_[P2, g][:, 0], np.r_[P2, g][:, 1]))
WU, WV = 0.0, 0.0      # (filled in by pics.py: a spot of plain white on the picture; the mouth's colours are its own)
def skin(ids_edge, y, name, face):
    ids = np.r_[np.array(ids_edge), hid, M.verts(np.c_[g[:, 0], y, g[:, 1]])]; Z = M.V[ids]; G = Fm.copy(); nn = np.cross(Z[G[:, 1]] - Z[G[:, 0]], Z[G[:, 2]] - Z[G[:, 0]]).sum(0); G = G if nn[1] * face > 0 else G[:, ::-1]; N = nrm(Z, G, len(Z)); C = np.zeros((len(Z), 4)); u = sm(0.0030, 0.0068, lipd)[:, None]; back = sm(0.40, 0.362, Z[:, 0])[:, None]; C[:, :3] = (np.array([[0.055, 0.045, 0.05]]) * (1 - u) + np.array([[0.36, 0.095, 0.11]]) * u) * (1 - 0.72 * back); C[:, 3] = 0.55
    M.tag[name] = ids; M.add(ids[G], np.full((len(G), 3, 2), -1.0), N[G], 2, C[G])
dome = sm(0, 0.016, d); skin(up, yy + 0.021 * dome * sm(0.352, 0.375, g[:, 0]), 'palate', -1); skin(low, yy + 0.0008 * sm(0, 0.004, d) - 0.0035 * dome, 'floor', 1)      # (the lower gum stands just proud)
M.tag['lipU'] = np.array(up); M.tag['lipL'] = np.array(low); M.tag['back'] = hid

# --- teeth: small, white, just inside his lips. Uppers go with the head, lowers with the jaw
def tooth(p, h, w, lean, name, col=(0.93, 0.90, 0.82)):
    n = 6; an = np.arange(n) * 2 * math.pi / n; up_ = np.sign(h); P3 = [p + [math.cos(a) * w, -0.002 * up_, math.sin(a) * w] for a in an] + [p + lean * 0.5 + [math.cos(a) * w * 0.72, h * 0.55, math.sin(a) * w * 0.72] for a in an] + [p + lean + [0, h, 0]]; P3 = np.array(P3); F = []
    for i in range(n): j = (i + 1) % n; F += [(i, j, n + j), (i, n + j, n + i), (n + i, n + j, 2 * n)]
    F = np.array(F); N = nrm(P3, F, len(P3)); 
    if ((N[n:2 * n] * (P3[n:2 * n] - P3[n:2 * n].mean(0))).sum() < 0): F = F[:, ::-1]; N = -N
    ids = M.verts(P3); C = np.ones((len(P3), 4)) * [*col, 0.5]; C[:n, :3] *= [0.8, 0.62, 0.6]; M.tag.setdefault(name, np.zeros(0, int)); M.tag[name] = np.r_[M.tag[name], ids]; M.add(ids[F], np.full((len(F), 3, 2), -1.0), N[F], 3, C[F])
gumU = RBFInterpolator(np.r_[P2, g], np.r_[Bp[:, 1], M.V[M.tag['palate'][n:], 1]], kernel='linear'); gumL = RBFInterpolator(np.r_[P2, g], np.r_[Bp[:, 1], M.V[M.tag['floor'][n:], 1]], kernel='linear')
def along(off):      # a line round inside the lips
    e = np.array(shapely.LineString(P2[:len(r)]).offset_curve(off).coords); e2 = np.array(shapely.LineString(P2[:len(r)]).offset_curve(-off).coords); e = e if shapely.contains(pg, shapely.Point(e[len(e) // 2])) else e2; k = np.argmin(abs(e[:, 1]) + (e[:, 0] < 0.42)); L = shapely.LineString(e); return L, L.project(shapely.Point(e[k]))
for name, gum, off, sgn, S_ in (('teethU', gumU, 0.0105, -1, 1.0), ('teethL', gumL, 0.0050, 1, 0.9)):
    L, mid = along(off)
    for s_, h, w in ((0.0024, 0.0044, 0.0021), (0.0070, 0.0046, 0.0022), (0.0114, 0.0046, 0.0022), (0.0178, 0.0098, 0.0029), (0.0262, 0.0040, 0.0025), (0.0325, 0.0046, 0.0029), (0.0395, 0.0050, 0.0033)):
        for sd in (-1, 1): t = L.interpolate(mid + sd * s_); q = np.array([t.x, 0, t.y]); q[1] = gum([[t.x, t.y]])[0] - 0.0004 * sgn; tooth(q, sgn * h * S_, w, np.array([-0.0012 if h > 0.008 else 0, 0, 0]), name)

# --- his tongue: from the back of his mouth to just behind his teeth, a groove down the middle
nu, nv = 15, 9; T, Fz, Cz = [], [], []; x0, x1 = 0.368, 0.4555
for top in (1, 0):
    for i in range(nu):
        u = i / (nu - 1); w = 0.0165 * (0.80 + 0.32 * math.sin(math.pi * min(1, u * 1.25) * 0.62)) * math.sqrt(max(0.0, 1 - max(0, (u - 0.70) / 0.30) ** 2.4)); x = x0 + (x1 - x0) * u; yc = 0.5128 + 0.0022 * math.sin(math.pi * u) + 0.0010 * u; h = 0.0036 * (1 - 0.45 * u)
        for j in range(nv): s_ = (j / (nv - 1)) * 2 - 1; e = math.sqrt(max(0, 1 - s_ * s_)); T.append([x, yc + (h * e - 0.0016 * math.exp(-(s_ / 0.22) ** 2) * (1 - u * 0.6) if top else -h * e * 0.8), s_ * w]); q = 1 - 0.20 * math.exp(-(s_ / 0.16) ** 2) * top; Cz.append([0.80 * q, 0.40 * q, 0.43 * q, 0.75])
T = np.array(T); Cz = np.array(Cz)
for i in range(nu - 1):
    for j in range(nv - 1): a_, b_, c_, d_ = i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j; Fz += [(a_, b_, c_), (a_, c_, d_)]; o = nu * nv; Fz += [(o + a_, o + c_, o + b_), (o + a_, o + d_, o + c_)]
Fz = np.array(Fz); ids = M.verts(T)
for i in range(nu):      # (the top and the underneath share their edges)
    for j in (0, nv - 1): ids[nu * nv + i * nv + j] = ids[i * nv + j]
wt = {}; Gz = ids[Fz]; ok = (Gz[:, 0] != Gz[:, 1]) & (Gz[:, 1] != Gz[:, 2]) & (Gz[:, 0] != Gz[:, 2]); Fz = Fz[ok]; Gz = Gz[ok]; c0 = np.cross(M.V[Gz[:, 1]] - M.V[Gz[:, 0]], M.V[Gz[:, 2]] - M.V[Gz[:, 0]]); ar = np.linalg.norm(c0, axis=1) > 1e-10; Fz, Gz = Fz[ar], Gz[ar]
topf = Fz[:, 0] < nu * nv; c0 = np.cross(M.V[Gz[:, 1]] - M.V[Gz[:, 0]], M.V[Gz[:, 2]] - M.V[Gz[:, 0]]); fl = (c0[topf][:, 1].sum() < 0); Gz = Gz[:, ::-1] if fl else Gz; Fz = Fz[:, ::-1] if fl else Fz
NN = np.zeros((len(M.V), 3)); c0 = np.cross(M.V[Gz[:, 1]] - M.V[Gz[:, 0]], M.V[Gz[:, 2]] - M.V[Gz[:, 0]]); [np.add.at(NN, Gz[:, k], c0) for k in range(3)]; NN /= np.linalg.norm(NN, axis=1, keepdims=True) + 1e-12
M.tag['tongue'] = np.unique(Gz); M.add(Gz, np.full((len(Gz), 3, 2), -1.0), NN[Gz], 4, Cz[Fz])

# --- a wet nose
nose = (M.T == 1) & 0
if __name__ == '__main__':
    np.savez(out + '/shape.npz', V=M.V, F=M.F, U=M.U, N=M.N, T=M.T, C=M.C, **{'tag_' + k: v for k, v in M.tag.items()}); json.dump(EYE, open(out + '/eyes.json', 'w'))
    E = np.unique(np.sort(M.edges(), 1), axis=0, return_counts=True)[1]; print(len(M.V), 'points', len(M.F), 'triangles; loose edges', (E == 1).sum(), 'odd ones', (E > 2).sum())
