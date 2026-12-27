# python tools/suits/trunk.py: the four suits as they hang on the rail of Jimmy's trunk (js/xmas/hero/wardrobe.js), made from the packed ones in assets/suits/: no boots or gloves, the arms hung down, thinned, and one picture between them
#   assets/suits/trunk.geo (packed as pack.py's are)      assets/suits/trunk.webp      LOOK=<a png>: what they look like, roughly
import os, sys, json, gzip, struct, numpy as np, bpy
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'suits'); IDS = ['mighty', 'tinsel', 'snow', 'sunny']; SIZE, TRIS, ACROSS = 1536, 4200, 700
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); OFF = ('boot', 'shoe', 'end', 'tail', 'goggle', 'strap', 'bridge', 'f', 'glove', 'hand')
def load(id):
    b = gzip.decompress(open(f'{OUT}/{id}.geo', 'rb').read()); n = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + n]); o, N, at = 4 + n, J['n'], J['at']; A = lambda k, t, c, L=N: np.frombuffer(b, t, L * c, o + at[k]).reshape(L, c)
    P = A('pos', '<u2', 3) / 65535 * (np.array(J['hi']) - J['lo']) + J['lo']; uv = A('uv', '<u2', 2) / 65535; T = A('ix', '<u2' if N < 65536 else '<u4', 3, J['tris'])[:J['cut'] // 3].astype(int); own = np.full(N, -1); names = list(J['parts'])
    for i, k in enumerate(names):
        if not k.startswith(OFF): own[J['parts'][k][0]:J['parts'][k][0] + J['parts'][k][1]] = i
    return P.copy(), uv, T[own[T[:, 0]] >= 0], own
def hang(P):      # his arms (straight out in the scan) hung down, a little forward; pressed flat, as on a hanger; its own size and a bit less
    P = P.copy(); s = np.sign(P[:, 0]); x = np.abs(P[:, 0]); t = np.clip((x - 0.125) / 0.115, 0, 1); END = 1.56
    # (along the arm the way it goes turns bit by bit from the shoulder: a sleeve that folds over, not a hinge)
    g = np.linspace(0, 0.9, 1801); tt = np.clip((g - 0.125) / 0.115, 0, 1); q = END * tt * tt * (3 - 2 * tt); cx = np.concatenate([[0], np.cumsum(np.cos(q[:-1]) * np.diff(g))]); cy = np.concatenate([[0], np.cumsum(-np.sin(q[:-1]) * np.diff(g))]); on = sm(1.10, 1.24, P[:, 1]); up = P[:, 1] - 1.375; ax = np.interp(x, g, cx); ay = np.interp(x, g, cy); aa = END * t * t * (3 - 2 * t); wx = ax + np.sin(aa) * up; wy = 1.375 + ay + np.cos(aa) * up; arm = np.where(x > 0.125, on, 0); P[:, 0] = s * (x * (1 - arm) + wx * arm); P[:, 1] = P[:, 1] * (1 - arm) + wy * arm
    P[:, 0] -= s * 0.23 * np.maximum(0, 0.84 - P[:, 1]) * (1 - arm)      # (and his legs straight down)
    P[:, 0] *= 0.80; P[:, 2] = (P[:, 2] - 0.01) * 0.52; P[:, 1] -= 1.455; return P * 0.80
R = []; H = [json.loads('{}')]; look = []
for id in IDS:
    P, uv, T, own = load(id); Q = hang(P); used = np.unique(T); m = np.full(len(P), -1); m[used] = np.arange(len(used)); Q, uv, T, own = Q[used], uv[used], m[T], own[used]
    # (thinned: the places on the edge of a piece of picture stay, so nothing smears)
    me = bpy.data.meshes.new(id); me.from_pydata(Q.tolist(), [], T.tolist()); L = me.uv_layers.new(name='u'); L.data.foreach_set('uv', uv[T.ravel()].astype(np.float32).ravel()); ob = bpy.data.objects.new(id, me); bpy.context.scene.collection.objects.link(ob); d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, TRIS / len(T)); d.use_collapse_triangulate = True; e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    lv = np.array([l.vertex_index for l in e.loops]); lu = np.array([q.uv[:] for q in e.uv_layers[0].data]); co = np.array([v.co[:] for v in e.vertices]); no = np.array([v.normal[:] for v in e.vertices]); tl = np.array([t.loops[:] for t in e.loop_triangles]); key = np.c_[lv, np.round(lu * 8192).astype(int)]; _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True); back = back.ravel(); T2 = back[tl]; P2, N2, U2 = co[lv[first]], no[lv[first]], lu[first]
    # (which bits of its picture are wanted: each piece that hangs together, by its own corner)
    par = np.arange(len(P2))
    def root(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for a, b, c in T2:
        for p, q in ((a, b), (b, c)): p, q = root(p), root(q); par[p] = q
    lab = np.array([root(i) for i in range(len(P2))]); boxes = []
    for r in np.unique(lab): w = lab == r; boxes.append([*U2[w].min(0), *U2[w].max(0), {r}])
    go = True
    while go:      # (the same bit of picture on both sides of him: once)
        go = False
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                if min(a[2], b[2]) - max(a[0], b[0]) > 1e-4 and min(a[3], b[3]) - max(a[1], b[1]) > 1e-4: boxes[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]), a[4] | b[4]]; del boxes[j]; go = True; break
            if go: break
    R.append([id, P2, N2, U2, T2, lab, boxes]); print(id, len(T), '->', len(T2), 'triangles', len(P2), 'points', len(boxes), 'bits', Q.min(0).round(2), Q.max(0).round(2))
# all the bits on one sheet, tallest first, as big as they'll go
def lay(k):
    L = sorted([(int(np.ceil((b[2] - b[0]) * 2048 * k)) + 8, int(np.ceil((b[3] - b[1]) * 2048 * k)) + 8, i, j) for i, r in enumerate(R) for j, b in enumerate(r[6])], key=lambda q: -q[1]); x = y = row = 0; at = {}
    for w, h, i, j in L:
        if x + w > SIZE: x, y, row = 0, y + row, 0
        if x + w > SIZE or y + h > SIZE: return None
        at[i, j] = (x + 4, y + 4); x += w; row = max(row, h)
    return at
k = 1.0
while lay(k) is None: k *= 0.985
at = lay(k); sheet = Image.new('RGB', (SIZE, SIZE), '#40464e'); print('pictures at', round(k, 3)); Ps, Ns, Us, Ts, js, base = [], [], [], [], {}, 0
for i, (id, P, N, U, T, lab, boxes) in enumerate(R):
    im = Image.open(f'{OUT}/{id}_c.webp').convert('RGB'); W = im.size[0]; V = U.copy()
    for j, b in enumerate(boxes):
        x, y = at[i, j]; w, h = (b[2] - b[0]) * 2048 * k, (b[3] - b[1]) * 2048 * k; m = 4 / (2048 * k); q = (b[0] - m, b[1] - m, b[0] - m + (np.ceil(w) + 8) / (2048 * k), b[1] - m + (np.ceil(h) + 8) / (2048 * k)); sheet.paste(im.resize((int(np.ceil(w)) + 8, int(np.ceil(h)) + 8), Image.LANCZOS, box=(max(0, q[0] * W), max(0, q[1] * W), min(W, q[2] * W), min(W, q[3] * W))), (x - 4, y - 4)); f = np.isin(lab, list(b[4])); V[f] = (np.array([x, y]) + (U[f] - b[:2]) * 2048 * k) / SIZE
    Ps.append(P); Ns.append(N); Us.append(V); Ts.append(T); js[id] = [base, len(P), len(T)]; base += len(P)
P, N, U = np.concatenate(Ps), np.concatenate(Ns), np.concatenate(Us); lo, hi = P.min(0), P.max(0); B, o, r = [], 0, {}
def put(k, a):
    global o
    d = a.tobytes(); d += b'\0' * ((16 - len(d) % 16) % 16); r[k] = o; B.append(d); o += len(d)
put('pos', np.round((P - lo) / (hi - lo) * 65535).astype('<u2')); put('nrm', np.c_[np.round(N * 127), np.zeros(len(N))].astype(np.int8)); put('uv', np.round(np.clip(U, 0, 1) * 65535).astype('<u2')); put('ix', np.concatenate(Ts).astype('<u2'))
m = json.dumps({'n': len(P), 'tris': int(sum(len(t) for t in Ts)), 'lo': lo.round(6).tolist(), 'hi': hi.round(6).tolist(), 'suits': js, 'at': r}, separators=(',', ':')).encode(); m += b' ' * ((16 - (4 + len(m)) % 16) % 16); z = gzip.compress(struct.pack('<I', len(m)) + m + b''.join(B), 9, mtime=0); open(OUT + '/trunk.geo', 'wb').write(z); sheet.save(OUT + '/trunk.webp', quality=86, method=6); print(len(z), 'shape', os.path.getsize(OUT + '/trunk.webp'), 'picture')
if os.environ.get('LOOK'):      # (a plain painter's drawing of them, nearest last)
    px = np.asarray(sheet).astype(float); im = np.zeros((900, 4 * 480, 3)) + 210; zb = np.full(im.shape[:2], -9.0); yaw = float(os.environ.get('YAW', 0))
    for i, (Pi, Ni, Ui, Ti) in enumerate(zip(Ps, Ns, Us, Ts)):
        c, s = np.cos(yaw), np.sin(yaw); X = Pi @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]); M = Ni @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]]); sx, sy = 240 + i * 480 + X[:, 0] * 900, 40 - X[:, 1] * 900
        for t in Ti:
            x, y = sx[t], sy[t]; x0, x1, y0, y1 = int(max(0, x.min())), int(min(im.shape[1] - 1, x.max())) + 1, int(max(0, y.min())), int(min(899, y.max())) + 1; gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); de = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
            if abs(de) < 1e-9: continue
            a = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / de; b = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / de; g = 1 - a - b; w = (a >= -0.01) & (b >= -0.01) & (g >= -0.01) & (gx < im.shape[1]) & (gy < 900)
            if not w.any(): continue
            a, b, g, yy, xx = a[w], b[w], g[w], gy[w], gx[w]; dz = a * X[t[0], 2] + b * X[t[1], 2] + g * X[t[2], 2]; f = dz > zb[yy, xx]; yy, xx, a, b, g = yy[f], xx[f], a[f], b[f], g[f]; zb[yy, xx] = dz[f]; u = a[:, None] * Ui[t[0]] + b[:, None] * Ui[t[1]] + g[:, None] * Ui[t[2]]; n = a * M[t[0], 2] + b * M[t[1], 2] + g * M[t[2], 2]; q = px[np.clip((u[:, 1] * SIZE).astype(int), 0, SIZE - 1), np.clip((u[:, 0] * SIZE).astype(int), 0, SIZE - 1)]; im[yy, xx] = q * (0.35 + 0.65 * np.abs(n))[:, None]
    Image.fromarray(im.astype(np.uint8)).save(os.environ['LOOK'])
