# THE NEIGHBOURS' PARKED CARS WITH WINDOWS YOU CAN SEE THROUGH, FROM A FEW METRES OFF (js/levels/seein.js: what a parked one, parked.py, is drawn as while you're about).
#   run.sh seein.py [1 2 3 4]      -> assets/parked/see<n>.tex (one for each shape), and its fingerprints and sizes into js/levels/seein.js
# NOTHING'S MADE HERE: it's the car you can steal (stolen.py: assets/dream/car<n>.tex, make those first) with its doors, seats and wheels put where they go. Right by it the game puts that
# together itself, whole; this is a lighter one for further off, about a third of the triangles, wearing the same pictures in the same places, so neither change can be seen.
# First whatever nobody could see is left out (each triangle's looked for from hundreds of places round the car, from a crouching child's height up to a balcony's). Then it's thinned by
# Blender, and every corner's slope is looked up on the full one, so it's shaded as if nothing had gone. Its glass is the full one's.
import os, sys, json, gzip, struct, math, re, random
import numpy as np
import bpy      # (mathutils comes with it)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.normpath(os.path.join(HERE, '../../assets')); JS = os.path.normpath(os.path.join(HERE, '../../js/levels/seein.js'))
sys.path.insert(0, HERE)

def read(f):
    """one of stolen.py's files: its measurements, and its pieces as heaps of triangles (places, slopes, places on the picture or colours)"""
    d = gzip.open(f).read(); n = struct.unpack('<I', d[:4])[0]; H = json.loads(d[4:4 + n]); at = 4 + n; get = lambda o, t, c: np.frombuffer(d, t, c, at + o); out = {}
    for k, r in H['things'].items():
        i = get(r['i'], '<u2', r['t'] * 3).reshape(-1, 3); P = np.array(r['lo']) + get(r['p'], '<u2', r['n'] * 3).reshape(-1, 3) / 65535 * np.array(r['d']); N = get(r['k'], 'i1', r['n'] * 3).reshape(-1, 3) / 127; X = get(r['c'], 'u1', r['n'] * 4).reshape(-1, 4) / 255 if 'c' in r else get(r['u'], '<u2', r['n'] * 2).reshape(-1, 2) / 65535
        out[k] = dict(P=P[i], N=N[i], X=X[i], pic=r.get('pic'), box=(np.array(r['lo']), np.array(r['lo']) + np.array(r['d'])))
    return H['car'], out
def moved(q, R=np.eye(3), at=(0, 0, 0), flip=False):
    P, N, X = q['P'], q['N'], q['X']
    if flip: P, N, X = P[:, ::-1] * (-1, 1, 1), N[:, ::-1] * (-1, 1, 1), X[:, ::-1]      # (seen in a mirror: and its corners the other way round, or it'd be inside out)
    return dict(q, P=P @ np.transpose(R) + np.array(at), N=N @ np.transpose(R))
def whole(I, A):
    """all the pieces where drive.js and steal_car.js put them"""
    h = np.array(I['hinge']); lh = np.array(I['lid']); t = math.radians(I['tilt']); tip = np.array([[1, 0, 0], [0, math.cos(t), -math.sin(t)], [0, math.sin(t), math.cos(t)]]); L = [('out', 'body', A['body'])]; G = [A['glass']]
    for f in (False, True):
        for k, w in (('door', 'out'), ('card', 'in')): d = moved(A[k], at=h); L.append((w, k, moved(d, flip=True) if f else d))
        d = moved(A['win'], at=h); G.append(moved(d, flip=True) if f else d)
    L += [('in', 'in', A['in']), ('in', 'lid', moved(A['lid'], at=lh)), ('in', 'steer', moved(A['steer'], tip, I['steer']))]; W = A['wheel']; lo, hi = W['box']; m = (lo + hi) / 2; tr = I['track'] - m[0]
    for z in (I['front'], I['rear']):
        for s in (-1, 1): R = np.eye(3) if s < 0 else np.diag([-1.0, 1, -1]); L.append(('out', 'wheel', moved(moved(W, at=-m), R, (s * tr, I['r'], z))))
    return L, G

def eyes(I):
    """where it's looked at from: rings round it, from right up against the glass out to across the road, and a few from well above"""
    hw, hl = I['W'] / 2, I['L'] / 2; E = []
    for off, n, hs in ((.12, 44, (.55, .85, 1.1, 1.35, 1.6, 1.85)), (.45, 32, (.45, .8, 1.15, 1.5, 1.8, 2.1)), (1.3, 24, (.4, .9, 1.4, 1.75, 2.3)), (3.5, 20, (.5, 1.1, 1.7, 2.6, 4)), (10, 16, (.6, 1.3, 1.75, 3, 7))):
        for i in range(n):
            a = (i + .5) / n * 2 * math.pi; c, s = math.cos(a), math.sin(a); x, z = (hw + off) * np.sign(c) * abs(c) ** .5, (hl + off) * np.sign(s) * abs(s) ** .5      # (a squarish ring: no nearer at the corners)
            E += [(x, h, z) for h in hs]
    for x in (-1.2, 0, 1.2): E += [(x, 1.75, z) for z in (-1.9, -1.5, 1.0, 1.5, 1.9)]      # (leant over the bonnet, and the boot)
    return [Vector(e) for e in E]
def seen(I, L):
    """which triangles anybody can see"""
    P = np.concatenate([q['P'] for _, _, q in L]); n = len(P); tree = BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), np.arange(n * 3).reshape(-1, 3).tolist(), all_triangles=True); E = eyes(I); on = np.zeros(n, bool); rnd = random.Random(5); lucky = list(E); cast = tree.ray_cast; rays = 0
    for i in range(n):
        a, b, c = P[i]; ar = np.linalg.norm(np.cross(b - a, c - a)) / 2; W = [(1 / 3, 1 / 3), (.9, .05), (.05, .9), (.05, .05)] + ([(.48, .48), (.04, .48), (.48, .04)] if ar > 4e-5 else []) + [((lambda u, v: (u, v) if u + v < 1 else (1 - u, 1 - v))(rnd.random(), rnd.random())) for _ in range(min(24, int(ar / 2.5e-4)))]; got = False
        for u, v in W:
            p = Vector(a * (1 - u - v) + b * u + c * v)
            for k, e in enumerate(lucky):
                d = e - p; l = d.length; d /= l; rays += 1
                if cast(p + d * 4e-4, d, l)[0] is None: got = True; break
            if got: lucky.insert(0, lucky.pop(k)); break      # (whatever could see that one can most likely see the next)
        on[i] = got
    o = 0; out = []
    for w, k, q in L: m = on[o:o + len(q['P'])]; o += len(m); out.append((w, k, q, m))
    print('   rays', rays, 'triangles', n, 'seen', int(on.sum()), {k + str(i): (len(m), int(m.sum())) for i, (w, k, q, m) in enumerate(out)}, flush=True); return out

# ---------------------------------------------------------------- thinned
def thin(Q, want):
    """a heap of triangles, thinned to about so many: corners in the same place made one, so nothing comes apart; each corner keeps its own spot on the picture"""
    P, N, X = (np.concatenate([q[k] for q in Q]) for k in 'PNX'); K, inv = np.unique(np.round(P.reshape(-1, 3) * 5000).astype(int), axis=0, return_inverse=True); T = inv.reshape(-1, 3); ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0]); s = np.sort(T, 1); _, first = np.unique(s, axis=0, return_index=True); one = np.zeros(len(T), bool); one[first] = True; ok &= one      # (Blender won't have the same three corners twice: a thin panel's other side)
    M = bpy.data.meshes.new('t'); M.from_pydata((K / 5000).tolist(), [], T[ok].tolist()); M.uv_layers.new(name='u').data.foreach_set('uv', X[ok].reshape(-1)); o = bpy.data.objects.new('t', M); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, want / ok.sum()); d.use_collapse_triangulate = True
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles(); n = len(m.loop_triangles); V = np.empty(len(m.vertices) * 3); m.vertices.foreach_get('co', V); I = np.empty(n * 3, int); m.loop_triangles.foreach_get('vertices', I); L = np.empty(n * 3, int); m.loop_triangles.foreach_get('loops', L); U = np.empty(len(m.loops) * 2); m.uv_layers[0].data.foreach_get('uv', U)
    p = V.reshape(-1, 3)[I].reshape(-1, 3, 3); u = U.reshape(-1, 2)[L].reshape(-1, 3, 2); f = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); ln = np.linalg.norm(f, axis=1); g = ln > 1e-10; p, u, f = p[g], u[g], f[g] / ln[g, None]; bpy.data.objects.remove(o)
    # .. each corner's slope: the full one's, at the nearest spot of it that faces the same way
    tree = BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), np.arange(len(P) * 3).reshape(-1, 3).tolist(), all_triangles=True); F = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); F /= np.maximum(np.linalg.norm(F, axis=1), 1e-12)[:, None]; k = np.repeat(f[:, None], 3, 1).copy()
    for i in range(len(p)):
        c = p[i].mean(0)
        for j in range(3):
            q = p[i, j] * .96 + c * .04; best, bd = None, 9
            for r in (.006, .02, .05):
                for co, _, ix, d in tree.find_nearest_range(Vector(q), r):
                    a = float(F[ix] @ f[i]); e = d + (1 - a) * .02
                    if a > .35 and e < bd: bd, best = e, (np.array(co), ix)
                if best: break
            if best:
                co, ix = best; A, B, C = P[ix]; v0, v1, v2 = B - A, C - A, co - A; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; dd = d00 * d11 - d01 * d01
                if abs(dd) > 1e-16: v = np.clip((d11 * d20 - d01 * d21) / dd, 0, 1); w = np.clip((d00 * d21 - d01 * d20) / dd, 0, 1); s = N[ix, 0] * (1 - v - w) + N[ix, 1] * v + N[ix, 2] * w; l = np.linalg.norm(s); k[i, j] = s / l if l > .1 else f[i]
    # (corners that came out in the same place, near enough the same way round, share one slope: fewer to send, and no faint creases)
    key = np.unique(np.round(p.reshape(-1, 3) * 5000).astype(int), axis=0, return_inverse=True)[1].ravel(); q = k.reshape(-1, 3); od = np.argsort(key, kind='stable'); ends = np.flatnonzero(np.diff(key[od])) + 1
    for g in np.split(od, ends):
        left = list(g)
        while left: near = [i for i in left if q[i] @ q[left[0]] > .93]; s = q[near].sum(0); q[near] = s / np.linalg.norm(s); left = [i for i in left if i not in near]
    return dict(P=p, N=q.reshape(-1, 3, 3), X=np.clip(u, 0, 1), pic=Q[0]['pic'])

# ---------------------------------------------------------------- written down (as pack.py writes a set, so js/things.js can read it)
def save(n, I, S):
    blobs, o, things = [], 0, {}
    def put(a):
        nonlocal o
        b = a.tobytes(); b += b'\0' * ((4 - len(b) % 4) % 4); blobs.append(b); o += len(b); return o - len(b)
    for k, q in S.items():
        col = q['pic'] is None; W = np.concatenate([q['P'], q['N'], q['X']], 2).reshape(-1, 10 if col else 8); R = np.round(W * ([20000] * 3 + [60] * 3 + ([200] * 4 if col else [8000] * 2))).astype('i8'); _, first, inv = np.unique(R, axis=0, return_index=True, return_inverse=True); od = np.argsort(first); rk = np.empty_like(od); rk[od] = np.arange(len(od)); v = W[first[od]]; i = rk[inv.ravel()].reshape(-1, 3); i = i[(i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 2] != i[:, 0])].ravel(); p = v[:, :3]; lo, hi = p.min(0), p.max(0); d = np.maximum(hi - lo, 1e-6)
        r = things[k] = dict(n=len(v), t=len(i) // 3, lo=[round(float(x), 6) for x in lo], d=[round(float(x), 6) for x in d], p=put(np.round((p - lo) / d * 65535).astype('<u2')), k=put(np.round(v[:, 3:6] * 127).astype('i1')), i=put(i.astype('<u2'))); r['c' if col else 'u'] = put(np.round(v[:, 6:10] * 255).astype('u1')) if col else put(np.round(v[:, 6:8] * 65535).astype('<u2'))
        if not col: r['pic'] = q['pic']
    from pack import write
    os.makedirs(os.path.join(ASSETS, 'parked'), exist_ok=True); f = os.path.join(ASSETS, f'parked/see{n}.tex'); size = write(f, dict(car=dict(uv=I['uv']), things=things), blobs); print('  ', f, round(size / 1024), 'KB', {k: (r['t'], r['n']) for k, r in things.items()}, flush=True)
def stamp():
    """into the game's code: the files' own fingerprints, and how much room each shape wants (corners, triangles), light and whole"""
    import hashlib, glob; h = lambda g: hashlib.sha1(b''.join(open(f, 'rb').read() for f in sorted(glob.glob(os.path.join(ASSETS, g))))).hexdigest()[:10]; room = {}
    for n in (1, 2, 3, 4):
        def sizes(f): d = gzip.open(os.path.join(ASSETS, f)).read(); k = struct.unpack('<I', d[:4])[0]; return json.loads(d[4:4 + k])['things']
        a, b = sizes(f'parked/see{n}.tex'), sizes(f'dream/car{n}.tex'); s = lambda T, *K: [sum(T[k]['n'] * m for k, m in K), sum(T[k]['t'] * m for k, m in K)]
        room[n] = dict(out=[s(a, ('out', 1)), s(b, ('body', 1), ('door', 2), ('wheel', 4))], inn=[s(a, ('in', 1), ('steer', 1)), s(b, ('in', 1), ('card', 2), ('lid', 1), ('steer', 1))], glass=[s(a, ('glass', 1))])
    t = open(JS).read(); t = re.sub(r"const FILES = '[^']*', WHOLE = '[^']*'", f"const FILES = '{h('parked/see*.tex')}', WHOLE = '{h('dream/car*.tex')}'", t); t = re.sub(r'const ROOM = .*?;(?=\s*//|\n)', 'const ROOM = ' + re.sub(r'"(\w+)"', r'\1', json.dumps(room)) + ';', t); open(JS, 'w').write(t)


if __name__ == '__main__':
    for n in [int(a) for a in sys.argv[1:]] or [1, 2, 3, 4]:
        I, A = read(os.path.join(ASSETS, f'dream/car{n}.tex')); L, G = whole(I, A); print(n, I['base'], flush=True); keep = os.environ.get('SEEN') and os.path.join(os.environ['SEEN'], f'seen{n}.npy')      # (SEEN: somewhere to remember what can be seen, for trying other sizes)
        if keep and os.path.exists(keep): m = np.load(keep); O = []; o = 0; [O.append((w, k, q, m[(o := o + len(q['P'])) - len(q['P']):o])) for w, k, q in L]
        else: O = seen(I, L); keep and np.save(keep, np.concatenate([m for *_, m in O]))
        cut = lambda *K: [dict(q, P=q['P'][m], N=q['N'][m], X=q['X'][m]) for w, k, q, m in O if k in K]
        S = dict(out=thin(cut('body', 'door'), 3300)); W = thin(cut('wheel')[:1], 150); wh = []
        for f, (w, k, q, m) in zip(range(4), [x for x in O if x[1] == 'wheel']): R = np.eye(3) if f % 2 == 0 else np.diag([-1.0, 1, -1]); c0 = np.concatenate([x[2]['P'] for x in O if x[1] == 'wheel'][:1]).reshape(-1, 3); a = (c0.min(0) + c0.max(0)) / 2; b = q['P'].reshape(-1, 3); b = (b.min(0) + b.max(0)) / 2; wh.append(moved(moved(W, at=-a), R, b))
        S['out'] = {**S['out'], **{k: np.concatenate([S['out'][k]] + [w[k] for w in wh]) for k in 'PNX'}}; S['in'] = thin(cut('in', 'card', 'lid'), 3600); S['steer'] = thin(cut('steer'), 420); S['glass'] = dict(pic=None, **{k: np.concatenate([g[k] for g in G]) for k in 'PNX'}); save(n, I, S)
    if all(os.path.exists(os.path.join(ASSETS, f'parked/see{n}.tex')) for n in (1, 2, 3, 4)): stamp()
