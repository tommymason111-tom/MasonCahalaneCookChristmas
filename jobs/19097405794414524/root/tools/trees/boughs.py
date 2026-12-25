# THE BIG SPRUCE IN THE FRONT BED AT TEWKES ROAD (js/streetfir.js puts it together): the pictures its boughs are made of. The same needles as the trees indoors (../hall/fir.py), but whole ends of boughs,
# as they're seen from a few metres off, not sprigs
#   python boughs.py shots <out> <dots to a metre> <samples> [only]     each from straight above, evenly lit
#   python boughs.py page <in> <out: assets/things>                     the page they're on (firs-street.webp, .lo.tex, .hi.tex); where each is is printed, for streetfir.js
import sys, os, json, gzip, struct, math
WHAT = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
if WHAT == 'shots':
    sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'hall')); from kit import *; import fir
    OUT, PX, SPP = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None; os.makedirs(OUT, exist_ok=True); clear()
    S = setup(64, 64, SPP, 0.0, threads=int(os.environ.get('THR', '4')), denoise=False); S.cycles.use_adaptive_sampling = False; S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.9
    S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.file_format = 'OPEN_EXR'; S.cycles.transparent_max_bounces = 8
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 1.8; sun.angle = 0.6; so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); so.rotation_euler = (0.45, -0.45, 0); K = {}; HERE_ = []
    def turned(o, roll, at=(0, 0, 0), yaw=0.0, pitch=0.0, s=1.0): o.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(pitch, 4, 'X') @ Matrix.Rotation(roll, 4, 'Y') @ Matrix.Scale(s, 4); HERE_.append(o); return o
    sp = lambda seed, L, side, fan, bushy, per=1900, W=0.0021, droop=0.06: fir.spray(f'x{seed}', length=L, rng=np.random.default_rng(seed), side=side, fan=fan, bushy=bushy, per=per, W=W, droop=droop)
    def shot(name):
        bpy.context.view_layer.update(); P = []
        for o in HERE_: V = np.zeros(len(o.data.vertices) * 3, 'f4'); o.data.vertices.foreach_get('co', V); m = np.array(o.matrix_world); P.append(V.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
        P = np.concatenate(P); x0, y0 = P[:, :2].min(0) - 0.004; x1, y1 = P[:, :2].max(0) + 0.004; c = bpy.data.cameras.new('c'); q = bpy.data.objects.new('c', c); S.collection.objects.link(q); S.camera = q; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = x1 - x0; c.clip_start = 0.01; c.clip_end = 9; q.location = ((x0 + x1) / 2, (y0 + y1) / 2, 3)
        S.render.resolution_x, S.render.resolution_y = round((x1 - x0) * PX), round((y1 - y0) * PX); S.render.filepath = f'{OUT}/{name}.exr'; bpy.ops.render.render(write_still=True); K[name] = [float(v) for v in (x0, x1, y0, y1)]; print('[', name, S.render.resolution_x, S.render.resolution_y, K[name], flush=True)
        for o in HERE_: bpy.data.objects.remove(o)
        HERE_.clear()
    # (a bough: its main shoot, long side ones each a spray of their own swept forward, shorter towards the tip, some hanging in behind)
    for n, (seed, L, wide, k) in dict(a=(11, 0.80, 0.46, 9), b=(37, 0.74, 0.40, 8), c=(63, 0.52, 0.34, 6)).items():
        if ONLY and n not in ONLY: continue
        rng = np.random.default_rng(seed); turned(sp(seed, L, 18, 0.20, 0.25), 0.0, (0, 0, 0.03))
        for i in range(k):
            for s in (-1, 1):
                u = (i + 0.25 + 0.3 * rng.random() + (0.25 if s > 0 else 0)) / k; ln = L * wide * (0.42 + 0.85 * u if u < 0.45 else 0.80 * (1.45 - u) / 1.0) * rng.uniform(0.86, 1.12); a = math.radians(rng.normal(50 - 12 * u, 5)); turned(sp(seed * 100 + i * 2 + (s > 0), max(0.08, ln), 11, 0.40, 0.35), s * rng.uniform(0.0, 0.5), (0, L * u * 0.94, rng.uniform(-0.015, 0.02)), -s * a, rng.uniform(-0.12, 0.05))
        for i in range(k): s = rng.choice((-1, 1)); u = rng.uniform(0.05, 0.75); turned(sp(seed * 100 + 50 + i, L * wide * rng.uniform(0.5, 0.8), 10, 0.42, 0.6, per=1500), rng.uniform(-0.6, 0.6), (rng.uniform(-0.05, 0.05), L * u, -0.07), -s * math.radians(rng.uniform(20, 75)), -0.2)
        shot(n)
    json.dump(K, open(f'{OUT}/boughs.{ONLY[0] if ONLY else "all"}.json', 'w')); print('[ done', flush=True); sys.exit(0)

import numpy as np
from PIL import Image
TAU = math.pi * 2
def pack(path, head, blobs):      # (what js/streetfir.js opens: how long its list is, the list, then everything in it)
    o = 0; at = {}; B = []
    for n, b in blobs.items(): at[n] = o; b += b'\0' * ((16 - len(b) % 16) % 16); B.append(b); o += len(b)
    h = json.dumps(dict(head, at=at)).encode(); h += b' ' * ((4 - len(h) % 4) % 4); open(path, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(B), 9, mtime=0)); print(os.path.basename(path), os.path.getsize(path))
SRC, OUT = sys.argv[2], sys.argv[3]; W, H = 1024, 512; gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055); rng = np.random.default_rng(7); U = rng.uniform
# ================================================================ the page: each on its side, stalk to the left
import bpy, astc_encoder as A
def exr(p): i = bpy.data.images.load(p); i.colorspace_settings.name = 'Linear Rec.709'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1]
small = lambda a, w, h: np.dstack([np.asarray(Image.fromarray(np.ascontiguousarray(a[..., i]), 'F').resize((w, h), Image.LANCZOS)) for i in range(a.shape[2])])
P, K = {}, {}
for n in 'abc': P[n] = np.maximum(np.rot90(exr(f'{SRC}{n}/{n}.exr'), -1), 0); K[n] = json.load(open(f'{SRC}{n}/boughs.{n}.json'))[n]      # (turned a quarter: the tip's to the right, and what was to its left is on top)
GAIN = 5.0; page = np.zeros((H, W, 4), 'f4'); at = {}; s = min((H - 24) / (P['a'].shape[0] + P['c'].shape[0]), (W - 26) / (P['a'].shape[1] + P['b'].shape[1]))
def lay(n, x, y): w, h = round(P[n].shape[1] * s), round(P[n].shape[0] * s); a = small(P[n], w, h); a = np.maximum(a, 0); a[..., 3] = np.minimum(a[..., 3], 1); a[..., :3] *= GAIN; page[y:y + h, x:x + w] = a; at[n] = [x / W, y / H, w / W, h / H]; return w, h
wa, ha = lay('a', 6, 6); lay('b', 6 + wa + 10, 6); wc, hc = lay('c', 6, 6 + ha + 8); print('dots to a metre', round(s * P['a'].shape[1] / (K['a'][3] - K['a'][2])), 'a', wa, ha)
# (the thick of it, for its dark middle: bits of the first one laid over one another till there's no way through)
x0, y0 = 6 + wc + 10, 6 + ha + 8; cw, ch = W - x0 - 8, H - y0 - 6; core = np.zeros((ch, cw, 4), 'f4'); src = page[6:6 + ha, 6:6 + wa]
for i in range(420): w, h = 90, 70; sx, sy = int(U(wa * 0.15, wa * 0.75 - w)), int(U(ha * 0.25, ha * 0.75 - h)); b = src[sy:sy + h, sx:sx + w][::rng.choice((-1, 1)), ::rng.choice((-1, 1))]; dx, dy = int(U(-40, cw - 20)), int(U(-30, ch - 20)); X0, Y0, X1, Y1 = max(0, dx), max(0, dy), min(cw, dx + w), min(ch, dy + h); q = b[Y0 - dy:Y1 - dy, X0 - dx:X1 - dx] * (0.45 + 0.55 * i / 420); k = b[Y0 - dy:Y1 - dy, X0 - dx:X1 - dx, 3:]; core[Y0:Y1, X0:X1] = core[Y0:Y1, X0:X1] * (1 - k) + q
core[..., 3] = 1; page[y0:y0 + ch, x0:x0 + cw] = core; at['core'] = [(x0 + 4) / W, (y0 + 4) / H, (cw - 8) / W, (ch - 8) / H]
al = np.clip(page[..., 3], 0, 1); m = al > 0.35; col = page[..., :3] / np.maximum(al, 1e-3)[..., None]; lv = [(col * m[..., None], m.astype('f4'))]
while min(lv[-1][1].shape) > 1: c, k = lv[-1]; h, w = k.shape; c, k = c.reshape(h // 2, 2, w // 2, 2, 3).sum((1, 3)), k.reshape(h // 2, 2, w // 2, 2).sum((1, 3)); q = np.maximum(k, 1); lv.append((c / q[..., None], k / q))
up = lv[-1][0] / np.maximum(lv[-1][1], 1e-6)[..., None]
for c, k in lv[-2::-1]: up = np.repeat(np.repeat(up, 2, 0), 2, 1); w_ = k[..., None]; up = up * (1 - w_) + c
col = np.where(m[..., None], col, up); print('how light', np.percentile(col[m], [10, 50, 90, 99]).round(3), 'mean', col[m].mean(0).round(3))
def edge(n):      # (how far it reaches either side of its stalk, all the way along)
    a = P[n][..., 3] > 0.3; x0, x1, y0, y1 = K[n]; hh, ww = a.shape; E = []
    for j in range(24): r = a[:, int(j / 24 * ww):max(int((j + 1) / 24 * ww), 1)].any(1); i = np.nonzero(r)[0]; E.append([0, 0] if not len(i) else [float(x0 + (x1 - x0) * i[0] / hh), float(x0 + (x1 - x0) * (i[-1] + 1) / hh)])
    return np.array(E)
EDGE = {n: edge(n) for n in 'abc'}
f = np.clip(col, 0, 1).astype('f4'); want = (al > 0.5).mean(); a = al; n = 0; LV = {'lo': [], 'hi': []}; BL = {'lo': {}, 'hi': {}}; b = 5
def enc(px): h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, b, b, 1, 95)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA')))
half = lambda f: (lambda g: (g[:, 0::2] + g[:, 1::2]) / 2 if g.shape[1] > 1 else g)((f[0::2] + f[1::2]) / 2 if f.shape[0] > 1 else f)
while True:
    h, w = f.shape[:2]; s0, s1 = 0.2, 6.0
    for _ in range(14): q = (s0 + s1) / 2; s0, s1 = (q, s1) if (np.clip(a * q, 0, 1) > 0.5).mean() < want else (s0, q)      # (the needles kept as thick as they are, seen from further off)
    px = np.ascontiguousarray(np.dstack([(np.clip(gam(f), 0, 1) * 255 + 0.5).astype('u1'), (np.clip(a * (q if n else 1), 0, 1) * 255 + 0.5).astype('u1')])); d = enc(px); k = 'hi' if w == W else 'lo'; LV[k].append([w, h, f'l{n}', len(d)]); BL[k][f'l{n}'] = d
    if n == 0: Image.fromarray(px).save(f'{OUT}/fir-street.webp', quality=84, method=6, alpha_quality=88); print('webp', os.path.getsize(f'{OUT}/fir-street.webp')); Image.fromarray(px[..., :3]).save(f'{SRC}page.png')
    if w == 1 and h == 1: break
    f, a, n = half(f), half(a), n + 1
# ================================================================ the tree: 4.42 m to the bottom of its top shoot, 1.36 m out at the bottom, as the one before it (../things/plants_out.py spruce)
T = 4.42; R = lambda y: 1.36 * max(0.0, 1 - y / T) ** 0.92 + 0.06; V = lambda *v: np.array(v, 'f8'); norm = lambda v: v / max(1e-9, np.linalg.norm(v)); smooth = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, x)))
VP, VU, VN, VC, VI, PI_ = [], [], [], [], [], []
def shade(p): r = math.hypot(p[0], p[2]); return (0.13 + 0.87 * smooth((r / R(max(0, p[1])) - 0.34) / 0.62)) * (0.55 + 0.45 * smooth(p[1] / 0.7))
def piece(P_, uv, nrm, col, tri, drop):
    b = len(VP); f0 = len(VI); P_ = np.array(P_); VP.extend(P_); VU.extend(uv); VN.extend(nrm); VC.extend(col); VI.extend([(b + i, b + j, b + k) for i, j, k in tri]); c = P_.mean(0); PI_.append([f0 * 3, len(tri) * 3, round(float(c[0]), 3), round(float(c[2]), 3), drop])
def bough(kind, base, a, L, rise, fall, tip, roll, tone, drop=0, dim=1.0, wide=1.0):
    """from base, going out at a: rise: how steeply it sets off (up); fall: how far it's bent down by the middle; tip: how far it's turned back up at the end (all in radians)"""
    x0, x1, y0, y1 = K[kind]; k = L / (y1 - y0); d = V(math.cos(a), 0, math.sin(a)); s = V(-math.sin(a), 0, math.cos(a)); UV = at[kind]; E = EDGE[kind]; us = [0.0, 0.36, 0.72, 1.0]; pts = [V(*base)]; ang = []; N = 18
    for i in range(N): u = (i + 0.5) / N; ang.append(rise - fall * smooth(u / 0.6) + tip * smooth((u - 0.5) / 0.5)); pts.append(pts[-1] + (d * math.cos(ang[-1]) + V(0, math.sin(ang[-1]), 0)) * L / N)
    PP, uu, nn, cc = [], [], [], []
    for u in us:
        i = min(N, round(u * N)); p = pts[i]; g = ang[min(N - 1, i)]; up = V(0, math.cos(g), 0) - d * math.sin(g); lo, hi = E[max(0, int(u * 24) - 5):int(u * 24) + 5][:, 0].min(), E[max(0, int(u * 24) - 5):int(u * 24) + 5][:, 1].max()
        for x in (lo, 0.0, hi):
            q = p + (s * math.cos(roll) + up * math.sin(roll)) * (x * k * wide) - up * (abs(x) * k * 0.42); q[1] = max(q[1], 0.05 + 0.03 * (len(PP) % 3)); PP.append(q); uu.append((UV[0] + UV[2] * u, UV[1] + UV[3] * (x - x0) / (x1 - x0))); o = V(q[0], 0, q[2]); nn.append(norm(norm(o) * 0.8 + V(0, 0.55, 0) + up * 0.45 + s * np.sign(x) * 0.25)); cc.append(np.array(tone) * shade(q) * dim)
    tri = [];
    for j in range(3):
        for e in (0, 1): A_ = j * 3 + e; tri += [(A_, A_ + 3, A_ + 1), (A_ + 1, A_ + 3, A_ + 4)]
    piece(PP, uu, nn, cc, tri, drop)
def tone(): v = U(0.82, 1.16); g = U(-0.05, 0.06); return (v * (1 + g * 0.6), v, v * (1 - g * 1.4))
y = 0.24; row = 0
while y < T - 0.10:
    f = y / T; r = R(y); L = min(0.98, 0.80 * r + 0.13); n = max(4, round(TAU * r * 0.74 / (L * 0.36))); rise = -0.10 + 0.85 * f ** 1.3 + 0.35 * (1 - smooth(y / 1.1))
    for i in range(n):
        a = (i + (row % 2) * 0.5 + U(-0.2, 0.2)) / n * TAU + row * 0.4; l = L * U(0.86, 1.12) * (1.12 if U(0, 1) < 0.12 else 1); out = (r + 0.05) * U(0.93, 1.07) - l * 0.88; h = y + U(-0.06, 0.06) * min(1, L * 1.4) + 0.10 * L; kind = 'c' if l < 0.42 else rng.choice(('a', 'a', 'b')) if l > 0.6 else rng.choice(('b', 'c'))
        bough(kind, (math.cos(a) * out, h, math.sin(a) * out), a + U(-0.14, 0.14), l, rise + U(-0.1, 0.1), 0.62 + U(-0.12, 0.18) - 0.2 * f, 0.55 + U(-0.15, 0.2), U(-0.28, 0.28), tone())
        if (i + row) % 2 == 0 and l > 0.3: b2 = a + math.pi / n; bough('b' if l > 0.5 else 'c', (math.cos(b2) * out, h - 0.12 * L, math.sin(b2) * out), b2 + U(-0.3, 0.3), l * U(0.72, 0.86), rise - 0.35, 0.60, 0.25, U(-0.4, 0.4), tone(), 1, 0.62)
    y += 0.26 * L + 0.045; row += 1
# (its top: three little ones round the shoot, and the shoot itself, crossed)
for i in range(4): a = i / 4 * TAU + 0.5; bough('c', (0, T - 0.16 + 0.035 * i, 0), a, 0.24, 0.80, 0.1, 0.25, U(-0.2, 0.2), (1.05, 1.08, 0.98), 0, 1.15)
for i in range(2): bough('c', (0, T - 0.12, 0), i * 1.6, 0.32, 1.53, 0.0, 0.0, 0.0, (1.05, 1.1, 0.95), 0, 1.3, 0.34)
# (the dark in the middle, and its trunk)
C = at['core']; n = 10; ys = [0.16, 0.9, 1.8, 2.8, 3.7, 4.3]
for i in range(n):
    a0, a1 = i / n * TAU, (i + 1) / n * TAU; PP, uu, nn, cc = [], [], [], []
    for j, h in enumerate(ys):
        for a, e in ((a0, 0), (a1, 1)): r = R(h) * 0.56; d = V(math.cos(a), 0, math.sin(a)); PP.append(d * r + V(0, h, 0)); uu.append((C[0] + C[2] * (((i + e) % 4) / 4 if (i + e) % 4 or not e else 1.0), C[1] + C[3] * (h / 4.3 * 1.9 % 0.95 if 0 else (j % 2)))); nn.append(norm(d + V(0, 0.2, 0))); cc.append(np.array((0.95, 1, 0.9)) * 0.24)
    piece(PP, uu, nn, cc, [t for j in range(len(ys) - 1) for t in ((j * 2, j * 2 + 2, j * 2 + 1), (j * 2 + 1, j * 2 + 2, j * 2 + 3))], 0)
for i in range(6):
    PP, uu, nn, cc = [], [], [], []
    for h, r in ((-0.05, 0.12), (0.42, 0.095)):
        for a, e in ((i / 6 * TAU, 0), ((i + 1) / 6 * TAU, 1)): d = V(math.cos(a), 0, math.sin(a)); PP.append(d * r + V(0, h, 0)); uu.append((C[0] + C[2] * 0.2 * (i + e) / 6, C[1] + C[3] * h)); nn.append(d); cc.append(np.array((1.5, 0.8, 0.75)) * 0.34)
    piece(PP, uu, nn, cc, [(0, 2, 1), (1, 2, 3)], 0)
p = np.array(VP); lo, hi = p.min(0), p.max(0); q8 = lambda a, s=127: np.clip(np.round(np.array(a) * s), -s, s).astype('i1'); nq = np.zeros((len(p), 4), 'i1'); nq[:, :3] = q8(VN); c4 = np.full((len(p), 4), 255, 'u1'); c4[:, :3] = np.clip(np.sqrt(np.array(VC) / 1.7) * 255, 0, 255)
head = dict(n=len(p), t=len(VI), lo=[round(float(v), 4) for v in lo], d=[round(float(v), 4) for v in hi - lo], pieces=PI_, block=b, levels=LV['lo'], gain=GAIN, mean=[round(float(v), 4) for v in col[m].mean(0) / GAIN]); print('corners', len(p), 'triangles', len(VI), 'boughs', len(PI_) - n - 6, 'box', lo.round(2), hi.round(2))
pack(f'{OUT}/fir-street.tex', head, dict(BL['lo'], p=np.round((p - lo) / (hi - lo) * 65535).astype('<u2').tobytes(), u=np.round(np.clip(np.array(VU), 0, 1) * 65535).astype('<u2').tobytes(), v=nq.tobytes(), c=c4.tobytes(), i=np.array(VI, '<u2').tobytes()))
pack(f'{OUT}/fir-street.hi.tex', dict(block=b, levels=LV['hi']), BL['hi'])
