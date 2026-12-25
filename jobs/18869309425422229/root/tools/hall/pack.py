# The hallway's files for the game: python pack.py <lit: what bake.py made> <out: assets/hall> [quick]. Pictures for headset chips (ASTC, a quick small one and the full one) and as .webp for the rest; its shapes, lights and trees in room.bin
import sys, os, json, gzip, struct, io, math, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy, numpy as np; from PIL import Image; from clean import clean; import even as EV
LIT, OUT, QUICK, SHAPES = sys.argv[1], sys.argv[2], len(sys.argv) > 3, 'shapes' in sys.argv; os.makedirs(OUT, exist_ok=True); EXPOSE = 1.05; LOOK = 'AgX - Medium High Contrast'; rng = np.random.default_rng(1)
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055); lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; SC.view_settings.view_transform = 'AgX'; SC.view_settings.look = LOOK; SC.view_settings.exposure = EXPOSE; SC.render.image_settings.file_format = 'PNG'; SC.render.image_settings.color_depth = '16'; SC.render.image_settings.color_mode = 'RGB'
def view(a):
    """as a camera would show it (the same as the big picture): light in, 0..1 screen colours out"""
    h, w = a.shape[:2]; i = bpy.data.images.new('v', w, h, float_buffer=True); i.colorspace_settings.name = 'Linear Rec.709'; b = np.ones((h, w, 4), 'f4'); b[..., :3] = a[::-1]; i.pixels.foreach_set(b.ravel()); i.update(); p = f'/tmp/_view{os.getpid()}.png'; i.save_render(p, scene=SC); bpy.data.images.remove(i)
    j = bpy.data.images.load(p); j.colorspace_settings.name = 'Non-Color'; o = np.zeros(h * w * 4, 'f4'); j.pixels.foreach_get(o); bpy.data.images.remove(j); os.remove(p); return o.reshape(h, w, 4)[::-1, :, :3].copy()
def fill(a, m):
    """what's round the edge of each piece carried on outwards, so it never bleeds in when it's seen small"""
    lv = [(a * m[..., None], m.astype('f4'))]
    while min(lv[-1][1].shape) > 1:
        c, k = lv[-1]; h, w = k.shape; c = c[:h // 2 * 2, :w // 2 * 2]; k = k[:h // 2 * 2, :w // 2 * 2]; lv.append((c.reshape(h // 2, 2, w // 2, 2, -1).sum((1, 3)), k.reshape(h // 2, 2, w // 2, 2).sum((1, 3))))
        c, k = lv[-1]; q = np.maximum(k, 1); lv[-1] = (c / q[..., None], k / q)
    up = lv[-1][0] / np.maximum(lv[-1][1], 1e-6)[..., None]
    for c, k in lv[-2::-1]: h, w = k.shape; u = np.repeat(np.repeat(up, 2, 0), 2, 1); u = np.pad(u, ((0, max(0, h - u.shape[0])), (0, max(0, w - u.shape[1])), (0, 0)), 'edge')[:h, :w]; up = u * (1 - k[..., None]) + c
    return up
def got(n): f = [f'{LIT}/{n}.npz'] + sorted(glob.glob(f'{LIT}/*_0/{n}.npz')) + sorted(glob.glob(f'{LIT}/*/{n}.npz')); return np.load(next(x for x in f if os.path.exists(x)))
def touch(name, s, k):
    """the wood of the coat rail and the table's two ends with its grain along it (_c2: the colours again after it was put right), and the bar between the front door's panes lit like the rest of that door (a lamp there had faced the door, not the room)"""
    z = [got(q) for q in (('things', 'door') if name == 'things' else (name,))]; P, N, on = map(sum_, zip(*[EV.places(q['p'], q['tri'], q['uv'], s.shape[1]) for q in z])); x, y, d = P[..., 0], P[..., 1], P[..., 2]; f = f'{LIT}/{name}_c2.pic.npz'; on = on > 0
    if os.path.exists(f) and k is not None: n = np.clip(np.load(f)['a'].astype('f4')[..., :3], 0, 1); w = on & (((np.abs(y - 1.5825) < 0.05) & (d > 1.655) & (np.abs(np.abs(x) - 1.145) < 0.53) & (np.abs(n - k).max(-1) > 0.004)) if name == 'walls' else ((np.abs(y - 0.745) < 0.052) & (x > 0.4) & (np.abs(np.abs(d + 1.30) - 0.49) < 0.0102) & (np.abs(N[..., 2]) > 0.9))); print('wood', int(w.sum())); q = n / np.maximum(k, 0.02); s = np.where(w[..., None], s * np.clip(q, 0.2, 5), s); k = np.where(w[..., None], n, k)
    if name == 'walls':
        flat = on & (np.abs(d - 1.67) < 0.006) & (np.abs(N[..., 2]) > 0.9); bar = on & (np.abs(x) < 0.325) & (y > 0.972) & (y < 1.908) & (d > 1.655) & (d < 1.6812); rail = flat & (np.abs(x) < 0.3) & (((y > 0.90) & (y < 0.965)) | ((y > 1.925) & (y < 1.99))); print('bar', int(bar.sum()), 'like', int(rail.sum()))
        if bar.any() and rail.any(): c = s.mean(0)[rail & (y < 1.4)].mean(0), s.mean(0)[rail & (y > 1.4)].mean(0); u = ((y - 0.94) / 1.02)[..., None]; v = c[0] * (1 - u) + c[1] * u; j = 1 + (rng.random(s.shape).astype('f4') - 0.5) * 0.02; s = np.where(bar[..., None], v * j, s)
    return s, k
sum_ = lambda a: sum(a[1:], a[0].astype('f4'))
def load(name):
    """all the computers' goes at it, together"""
    F = sorted(glob.glob(f'{LIT}/{name}.pic.npz') + glob.glob(f'{LIT}/{name}_*/{name}.pic.npz')); A = [np.load(f)['a'].astype('f4') for f in F]; m = next((a[..., 3] > 0.5 for a in A if a.shape[2] == 4), None); m = np.stack([a[..., :3].max(-1) for a in A]).max(0) > 0 if m is None else m; c = [f for f in glob.glob(f'{LIT}/{name}_c.pic.npz') + glob.glob(f'{LIT}/{name}_*/{name}_c.pic.npz')]; k = np.load(c[0])['a'].astype('f4')[..., :3] if c else None
    s = np.stack([a[..., :3] for a in A]); hi = s.max(-1).argmax(0)
    if len(A) > 3:      # (a stray spark that only one of them saw is left out)
        l = s.max(-1); top = np.take_along_axis(s, hi[None, ..., None], 0)[0]; rest = (s.sum(0) - top) / (len(A) - 1); odd = np.take_along_axis(l, hi[None], 0)[0] > 4 * rest.max(-1) + 0.05; np.put_along_axis(s, hi[None, ..., None], np.where(odd[..., None], rest, top)[None], 0); print(name, len(A), 'goes, sparks', round(float(odd[m].mean()), 4))
    if name != 'floor': s, k = touch(name, s, k)
    k = np.ones(s.shape[1:], 'f4') if k is None else np.clip(k, 0, 1)
    raw = clean(np.minimum(fill(s.mean(0), m), 40), fill(k, m))
    if len(A) < 3 or name == 'floor': return raw, m
    Z = [got(x) for x in (('things', 'door') if name == 'things' else (name,))]; P, N, on = map(sum_, zip(*[EV.places(z['p'], z['tri'], z['uv'], s.shape[1]) for z in Z])); on = on > 0; on &= m; a = EV.even(s, k, P, N, on, 0.05 if name == 'walls' else 0.02); a, m2 = EV.grow(a, on); k, _ = EV.grow(k, on); a = clean(np.minimum(fill(a, m2), 40), fill(k, m2))
    # (a big plain wall comes out best cleaned in one go; the narrow strips, too thin for that, evened first)
    from scipy import ndimage as ND; flat = on.copy(); [np.logical_and(flat, (EV.shift(N, *d) * N).sum(-1) > 0.999, out=flat) for d in ((0, 1), (0, -1), (1, 0), (-1, 0))]; big = ND.binary_dilation(ND.binary_erosion(flat, iterations=18), iterations=12); w = ND.gaussian_filter(big.astype('f4'), 4)[..., None]; print('  big and plain', round(float(big[m].mean()), 3)); return raw * w + a * (1 - w), m
# ---------------- pictures ----------------
import astc_encoder as A
def enc(px, b, q): h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, b, b, 1, q)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA')))
def half(f, cut=None):
    h, w = f.shape[:2]; h2, w2 = max(1, h // 2), max(1, w // 2)
    if h > 1: f = (f[0::2][:h2] + f[1::2][:h2]) / 2
    if w > 1: f = (f[:, 0::2][:, :w2] + f[:, 1::2][:, :w2]) / 2
    return f
def picture(name, rgb, b=6, lo=512 * 512, al=None, small=None):
    """rgb: 0..1 on the screen; al: see-through (needles kept as thick as they are when they're seen from further off)"""
    Q = 60 if QUICK else 95; f = lin(np.clip(rgb, 0, 1)).astype('f4'); F = {k: [[], 0, []] for k in ('lo', 'hi')}; want = None if al is None else (al > 0.5).mean(); a = al; n = 0
    while True:
        h, w = f.shape[:2]; g = gam(f) * 255 + (rng.random((h, w, 1)) - 0.5 if n == 0 and al is None else 0) + 0.5; A_ = np.full((h, w), 255, 'u1')
        if a is not None:
            s0, s1 = 0.2, 6.0
            for _ in range(14): s = (s0 + s1) / 2; s0, s1 = (s, s1) if (np.clip(a * s, 0, 1) > 0.5).mean() < want else (s0, s)
            A_ = (np.clip(a * (s if n else 1), 0, 1) * 255 + 0.5).astype('u1')
        px = np.ascontiguousarray(np.dstack([np.clip(g, 0, 255).astype('u1'), A_])); d = enc(px, b, Q); q = F['hi' if w * h > lo else 'lo']; q[2].append([w, h, q[1], len(d)]); d += b'\0' * ((16 - len(d) % 16) % 16); q[0].append(d); q[1] += len(d)
        if n == 0: Image.fromarray(px if al is not None else px[..., :3]).save(f'{OUT}/{name}.webp', quality=88 if al is not None else 95, method=4 if QUICK else 6, alpha_quality=95)
        if w == 1 and h == 1: break
        f = half(f); a = None if a is None else half(a); n += 1
    for k, (bl, _, lv) in F.items():
        if not bl: continue
        h = json.dumps(dict(block=b, levels=lv)).encode(); h += b' ' * ((4 - len(h) % 4) % 4); open(f'{OUT}/{name}.{k}.tex', 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(bl), 9, mtime=0))
    print(name, rgb.shape, {k: os.path.getsize(f'{OUT}/{name}.{k}.tex') for k in F if F[k][0]}, 'webp', os.path.getsize(f'{OUT}/{name}.webp'))
MEAN = {}
ONLY = os.environ.get('ONLY', '')      # (one picture on its own, so the three can be made at once: ONLY=walls)
for name in () if SHAPES else (ONLY,) if ONLY else ('walls', 'floor', 'things'):
    a, m = load(name); a = a * {'walls': 1.10, 'floor': 1.12, 'things': 1.0}[name]
    if name == 'floor': H_ = a.shape[0]; a[int((1 - 0.898) * H_):int((1 - 0.148) * H_), int(0.35 * H_):int(0.65 * H_)] *= 1.34      # (the rug's pile, which catches the light at the angle you see it from: a flat picture leaves that out)
    s = view(a); MEAN[name] = s[m].mean(0).round(3).tolist(); picture(name, s, 6)
    if QUICK: Image.fromarray((s * 255).astype('u1')).resize((1024, 1024)).save(f'{LIT}/see_{name}.png')
if ONLY: sys.exit(0)
# ---------------- the sprays: each kind from above and from the side, all on one page ----------------
def exr(p): i = bpy.data.images.load(p); i.colorspace_settings.name = 'Linear Rec.709'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1]
KIND = json.load(open(f'{LIT}/firs.json')); P = {k: exr(f'{LIT}/fir_{k}.exr') for k in KIND}; pad = 8; rows = [[k for k in P if k[0] == 't'], [k for k in P if k[0] == 'g']]; W = max(sum(P[k].shape[1] + pad for k in r) for r in rows) + pad; H = sum(max(P[k].shape[0] for k in r) + pad for r in rows) + pad; W = (W + 7) // 8 * 8; H = (H + 7) // 8 * 8 ; page = np.zeros((H, W, 4), 'f4'); at = {}; y = pad
for r in rows:
    x = pad
    for k in r: h, w = P[k].shape[:2]; page[y:y + h, x:x + w] = P[k]; at[k] = (x / W, y / H, w / W, h / H); x += w + pad
    y += max(P[k].shape[0] for k in r) + pad
white = (W - 1.5) / W, (H - 1.5) / H; page[-4:, -4:] = 1; al = np.clip(page[..., 3], 0, 1); col = fill(page[..., :3] / np.maximum(al, 1e-3)[..., None], al > 0.35); col[-4:, -4:] = 1; FIRK = 1.35; picture('firs', gam(np.clip(col * FIRK, 0, 1)), 5, 640 * 512, al) if not SHAPES else None
# ---------------- shapes ----------------
B = {}; BLOB = []; OFF = 0
def put(name, a):
    global OFF
    a = np.ascontiguousarray(a); d = a.tobytes(); BLOB.append(d + b'\0' * (-len(d) % 4)); B[name] = [OFF, a.size, {'float32': 'f', 'uint16': 'H', 'uint8': 'B', 'uint32': 'I', 'int8': 'b'}[a.dtype.name]]; OFF += len(BLOB[-1])
BOX = np.array([-1.9, -0.05, -2.8]), 4.7      # (every place in it, in sixty-five thousand steps along 4.7 m: a fourteenth of a millimetre)
def near(name, a, w):
    a = np.ascontiguousarray(a).astype('i8').reshape(-1, w); m = 65536 if a.max() > 255 or name.endswith(('.p', '.uv', '.i')) else 256; d = np.diff(a, axis=0, prepend=np.zeros((1, w), 'i8')); h = m // 2; d = (d + h) % m - h; z = np.where(d < 0, -2 * d - 1, 2 * d).astype('i8').T.reshape(-1)
    if m == 65536: put(name, np.concatenate([(z & 255), (z >> 8)]).astype('u1')); B[name][2] = 'dH'
    else: put(name, z.astype('u1')); B[name][2] = 'dB'
    B[name][1] = a.size; B[name].append(w)
def shape(name, p, tri, uv=None, col=None):
    p = np.round((p - BOX[0]) / BOX[1] * 65535).astype('i8'); K = [p]; K += [np.round(np.clip(uv, 0, 1) * 65535).astype('i8')] if uv is not None else []; K += [np.round(np.clip(col, 0, 1) * 255).astype('i8')] if col is not None else []; a = np.concatenate(K, 1); u, inv = np.unique(a, axis=0, return_inverse=True); t = inv.reshape(-1)[tri]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    order = np.full(len(u), -1); f = t.reshape(-1); _, first = np.unique(f, return_index=True); used = f[np.sort(first)]; order[used] = np.arange(len(used)); u = u[used]; t = order[t]; near(name + '.p', u[:, :3], 3); j = 3
    if uv is not None: near(name + '.uv', u[:, 3:5], 2); j = 5
    if col is not None: near(name + '.c', u[:, j:j + 3], 3)
    assert len(u) < 65536; near(name + '.i', t.reshape(-1), 1); print(name, 'corners', len(u), 'triangles', len(t))
flip = lambda uv: np.stack([uv[:, 0], 1 - uv[:, 1]], 1)      # (pictures are kept top row first)
def edge(p, tri, uv):
    """the door's own edge was shut in the dark when the light was worked out: it's seen as it opens, so it has the paint of the face next to it"""
    a = p[tri]; q = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); q /= np.maximum(np.linalg.norm(q, axis=1), 1e-12)[:, None]; e = (a[..., 0].min(1) > 0.415) & (a[..., 2].max(1) < -2.62) & (np.abs(q[:, 0]) > 0.7); f = (q[:, 2] > 0.95) & (np.linalg.norm(a[:, 0] - a[:, 1], axis=1) + np.linalg.norm(a[:, 0] - a[:, 2], axis=1) > 0.3) & (a[..., 0].max(1) > 0.38); print('door edge', e.sum(), 'its face', f.sum())
    if not e.any() or not f.any(): return p, tri, uv
    F = a[f].reshape(-1, 3); U = uv[tri][f].reshape(-1, 2); M = np.linalg.lstsq(np.c_[F[:, :2], np.ones(len(F))], U, rcond=None)[0]; P2 = a[e].reshape(-1, 3); N = np.c_[np.clip(P2[:, 0], -1, 0.418), np.clip(P2[:, 1], 0.05, 1.98), np.ones(len(P2))] @ M; n = len(p); I = np.arange(n, n + len(P2)).reshape(-1, 3); I[q[e][:, 0] < 0] = I[q[e][:, 0] < 0][:, [0, 2, 1]]; return np.r_[p, P2], np.r_[tri[~e], I], np.r_[uv, N]
for n in ('walls', 'floor', 'things', 'door'): z = got(n); p_, t_, u_ = z['p'], z['tri'], z['uv']; p_, t_, u_ = edge(p_, t_, u_) if n == 'door' else (p_, t_, u_); shape(n, p_, t_, flip(u_))
L = json.load(open(next(x for x in [f'{LIT}/lists.json'] + sorted(glob.glob(f'{LIT}/*/lists.json')) if os.path.exists(x))))
# ---------------- the light on the firs: every bulb near it, and how deep in it is ----------------
bulbs = np.array([b[0] for b in L['bulbs']]); bw = np.array([{'tree': 0.062, 'garland': 0.05, 'swag': 0.055, 'star': 0.05}[b[1]] for b in L['bulbs']]); lamps = np.array([[1.565, 1.66, 1.163, 9.5], [1.535, 1.435, 0.902, 0.55]]); warm = np.array([1.0, 0.62, 0.32]); T = np.array([-1.165, 1.36])
GLOW, DIM = float(os.environ.get('GLOW', '0.27')), float(os.environ.get('DIM', '0.5'))      # (measured against the big picture)
def lit(p, n, who):
    """p, n: k x 3 (Blender's way round)"""
    d = p[:, None] - bulbs[None]; r2 = (d ** 2).sum(-1); near = (bw * 0.0796 / (r2 + 0.0006) * np.exp(-np.sqrt(r2) * (9.0 if who == 'tree' else 7.0))); face = 0.55 + 0.45 * np.abs((d * n[:, None]).sum(-1)) / np.sqrt(r2 + 1e-6); b = (near * face).sum(1)[:, None] * warm * GLOW * (1.0 if who == 'tree' else 0.45)
    dl = p[:, None] - lamps[None, :, :3]; l = (lamps[:, 3] * 0.0796 / ((dl ** 2).sum(-1) + 0.01)).sum(1)[:, None] * np.array([1, 0.74, 0.46]) * 0.55; up = 0.72 + 0.28 * n[:, 2:3]; room = np.array([0.155, 0.125, 0.092]) * up
    if who == 'tree': h = np.clip((p[:, 2] - 0.38) / 1.65, 0, 1); R = 0.575 * (1 - h) ** 0.88 + 0.085; q = np.clip(np.hypot(p[:, 0] - T[0], p[:, 1] - T[1]) / R, 0, 1.1); o = (0.10 + 0.90 * q ** 2.2)[:, None]; w = np.clip((p[:, 0] + 1.75) / 0.35, 0.35, 1)[:, None]; o = o * w
    else: o = np.clip(((2.69 if who != 'table' else 9) - p[:, 1:2]) / 0.075, 0.28, 1.0)
    return b * (0.45 + 0.55 * o) + (l + room) * o * DIM
def cards(who):
    P_, U_, C_, I_ = [], [], [], []; n = 0; eye = np.array([0, -0.6, 1.5])
    for k, M, w in sorted(L['fir'], key=lambda f: np.linalg.norm(np.array(f[1])[:3, 3] - eye)):      # (nearest first: what's behind them's never drawn for nothing)
        if w not in who: continue
        M = np.array(M); s = np.linalg.norm(M[:3, 0])
        for v in ('top', 'side'):
            a0, a1, y0, y1 = KIND[f'{k}_{v}']; ux, uy, uw, uh = at[f'{k}_{v}']; nx = 3 if v == 'top' else 2; ny = 5; g = np.array([(i / (nx - 1), j / (ny - 1)) for j in range(ny) for i in range(nx)]); a = a0 + (a1 - a0) * g[:, 0]; y = y0 + (y1 - y0) * g[:, 1]; ln = 0.30 if k in ('t0', 't1') else 0.26 if k == 't2' else 0.2; t = y / ln; z = -0.05 * ln * t * t + 0.02 * ln * t
            q = np.stack([a, y, z - 0.10 * np.abs(a)], 1) if v == 'top' else np.stack([a * 0, y, -a], 1) if False else np.stack([a * 0, y, a[::1]], 1); uv = np.stack([ux + uw * g[:, 0], uy + uh * (1 - g[:, 1])], 1)
            if v == 'side': uv[:, 0] = ux + uw * (1 - g[:, 0])      # (seen from its right, its top's to the left)
            p = q @ M[:3, :3].T + M[:3, 3]; nn = M[:3, 2] / s if v == 'top' else M[:3, 0] / s; c = lit(p, np.tile(nn, (len(p), 1)), 'tree' if w == 'tree' else w); P_.append(p[:, [0, 2, 1]] * [1, 1, -1]); U_.append(uv); C_.append(c)
            for j in range(ny - 1):
                for i in range(nx - 1): e = n + j * nx + i; I_ += [(e, e + 1, e + nx + 1), (e, e + nx + 1, e + nx)]
            n += len(p)
    return np.concatenate(P_), np.concatenate(U_), np.concatenate(C_), np.array(I_)
# (their light as it'll look on the screen: the picture on a card is a needle in plain light; both are multiplied in the game)
TOP = 4.0      # (in the light's own numbers: the camera's curve comes after, dot by dot, in the game: vrhall_life.js)
for nm, who, sm in (('tree', ('tree',), None), ('leaf', ('garland', 'table'), 'small'), ('doorleaf', ('wreath',), 'doorsmall')):
    p, u, c, i = cards(who); c = c / FIRK / TOP; z = got(sm) if sm else dict(p=np.zeros((0, 3)), tri=np.zeros((0, 3), 'i8'), col=np.zeros((0, 3))); k = np.minimum(z['col'], TOP) / TOP; m = len(p); print(nm, 'light', c.mean(0).round(3), np.percentile(c, 99).round(2)); shape(nm, np.concatenate([p, z['p']]), np.concatenate([i, z['tri'] + m]), np.concatenate([u, np.tile(white, (len(z['p']), 1))]), gam(np.clip(np.concatenate([c, k]), 0, 1)))
put('bulbs', np.array([[b[0][0], b[0][2], -b[0][1], b[2][1], b[2][3], -b[2][2], b[2][0], ['tree', 'garland', 'swag', 'star'].index(b[1])] for b in L['bulbs']], 'f4'))
TINT = {'#a50f20': (0.52, 0.012, 0.014), '#cf9f45': (0.80, 0.42, 0.075), '#d9ad55': (0.88, 0.50, 0.11), '#d9b25a': (0.86, 0.47, 0.10), '#8c0c1c': (0.40, 0.010, 0.012), '#e6e0d6': (0.88, 0.82, 0.74), '#a5121f': (0.46, 0.012, 0.014), '#e4dccb': (0.84, 0.76, 0.64)}
put('balls', np.array([[p[0], p[2], -p[1], r, *TINT[k[1]], ['glass ball', 'satin ball', 'glitter'].index(k[0])] for p, r, k in L['balls']], 'f4'))
# ---------------- what's in the baubles: the room as they see it, six ways ----------------
f = [f'{LIT}/env.npy'] + sorted(glob.glob(f'{LIT}/env*/env.npy')); e = np.load(next(x for x in f if os.path.exists(x))).astype('f4'); e = clean(np.minimum(e, 60)); h, w = e.shape[:2]; N = 128; s = (np.arange(N * 2) + 0.5) / N - 1; u, v = np.meshgrid(s, s); o = np.ones_like(u); faces = [(o, -v, -u), (-o, -v, u), (u, o, v), (u, -o, -v), (u, -v, o), (-u, -v, -o)]; strip = []
for x, y, z in faces:      # (the picture's middle looks along +y in Blender: the game's -z)
    r = np.sqrt(x * x + y * y + z * z); X, Y, Z = x / r, -z / r, y / r; lo = np.arctan2(X, Y); la = np.arcsin(Z); px = ((lo / math.tau + 0.5) * w - 0.5) % w; py = np.clip((0.5 - la / math.pi) * h - 0.5, 0, h - 1.001); x0 = px.astype(int); y0 = py.astype(int); fx, fy = (px - x0)[..., None], (py - y0)[..., None]; g = lambda a, b: e[b, a % w]; c = (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy; strip.append(c.reshape(N, 2, N, 2, 3).mean((1, 3)))
s = view(np.concatenate(strip, 0)); Image.fromarray((s * 255 + 0.5).astype('u1')).save(f'{OUT}/shine.webp', quality=90, method=6)
head = json.dumps(dict(box=[*BOX[0].tolist(), BOX[1]], parts=B, top=TOP, block=0, hinge=[-0.43, 0, -2.66], flame=[1.536, 0.915, -1.435], lamp=[1.565, 1.158, -1.66])).encode(); head += b' ' * (-len(head) % 4); open(f'{OUT}/room.bin', 'wb').write(gzip.compress(struct.pack('<I', len(head)) + head + b''.join(BLOB), 9, mtime=0)); print('room.bin', os.path.getsize(f'{OUT}/room.bin'), 'mean', MEAN)
