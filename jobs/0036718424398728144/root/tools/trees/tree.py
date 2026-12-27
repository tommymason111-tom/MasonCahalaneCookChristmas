# THE HOUSES' CHRISTMAS TREES, for the game (js/firs.js draws them). The sprigs are made by sprigs.py; this puts them on a page, then on a tree, and works out the light on every one of them.
#   python tree.py page <shine folder> <out: assets/things> <sprigs folder...>      the page of pictures both trees share (firs.webp, firs.lo.tex, firs.hi.tex) and page.json, where everything is on it
#   python tree.py tewkes|sandybay|club <out: assets/things>                         one tree (fir-<house>.tex; the clubhouse's is for ../decor/club.py, which puts it in with everything else in there: keep it out of assets)
# <shine folder>: shine_<house>.npy, the room as something shiny on the tree sees it, taken in the game itself (six squares, plain light)
# The game's way round: x, y up, z, in metres from the foot of the tree
import sys, os, json, gzip, struct, math; import numpy as np; from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); TAU = 2 * math.pi; WHAT, OUT = sys.argv[1], sys.argv[3 if sys.argv[1] == 'page' else 2]
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055); lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); hexc = lambda h: lin(np.array([h >> 16, h >> 8 & 255, h & 255]) / 255.0)
W, H = 1024, 768; NEEDLES = ('b0', 'b1', 'b2', 's0', 's1', 's2')

# ================================================================ the page
if WHAT == 'page':
    import bpy, astc_encoder as A
    SH, SRC = sys.argv[2], sys.argv[4:]; P, K = {}, {}
    def exr(p): i = bpy.data.images.load(p); i.colorspace_settings.name = 'Linear Rec.709'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1]
    for d in SRC:
        for n, k in json.load(open(f'{d}/sprigs.json')).items(): P[n], K[n] = exr(f'{d}/{n}.exr'), k
    def small(a, w, h): return np.dstack([np.asarray(Image.fromarray(np.ascontiguousarray(a[..., i]), 'F').resize((w, h), Image.LANCZOS)) for i in range(a.shape[2])])
    page = np.zeros((H, W, 4), 'f4'); at = {}; GAIN = 5.2      # (the sprigs are dark things: made as light as the page can hold, and taken down again in the game)
    def lay(n, x, y, w, h, a=None):
        a = small(P[n], w, h) if a is None else a; a = np.maximum(a, 0); a[..., 3] = np.minimum(a[..., 3], 1); page[y:y + h, x:x + w] = a; at[n] = dict(r=[x / W, y / H, w / W, h / H], m=K.get(n))
    V3 = lambda *a: np.array(a, 'f4'); sz = lambda n, s=0.56: (round(P[n].shape[1] * s), round(P[n].shape[0] * s)); x = 8
    for n in ('b0', 'b1', 'b2', 's2'): w, h = sz(n); P[n][..., :3] *= GAIN; lay(n, x, 8, w, h); x += w + 8
    y2 = 8 + max(sz(n)[1] for n in ('b0', 'b1')) + 10; x = 8
    for n in ('s0', 's1'): w, h = sz(n); P[n][..., :3] *= GAIN; lay(n, x, y2, w, h); x += w + 8
    P['core'][..., :3] *= GAIN; w, h = 320, 256; c = small(P['core'], w, h); c[..., 3] = 1; lay('core', x + 4, y2, w, h, c); page[y2:y2 + h, x:x + 4] = c[:, -4:]; page[y2:y2 + h, x + 4 + w:x + 8 + w] = c[:, :4]; w, h = sz('tinsel'); P['tinsel'][..., :3] *= 0.85; lay('tinsel', x + 4, y2 + 264, w, h); x += 336
    # ---- the room in the baubles: the six squares laid out flat, all the way round and top to bottom (its brightest bits squeezed in: l / (1 + l))
    for i, n in enumerate(('tewkes', 'sandybay')):
        f = f'{SH}/shine_{n}.npy'
        if not os.path.exists(f): print('no', f); continue
        F = np.load(f).astype('f4'); N = F.shape[1]; w, h = 192, 96; u = np.repeat((np.arange(-8, w * 1 + 8) + 0.5) / w, 1); acc = 0
        for ox in (-0.33, 0, 0.33):
            for oy in (-0.33, 0, 0.33):
                a = ((np.arange(-8, w + 8) + 0.5 + ox) / w - 0.5) * TAU; b = (np.arange(h) + 0.5 + oy) / h * math.pi; aa, bb = np.meshgrid(a, b); d = np.stack([np.cos(aa) * np.sin(bb), np.cos(bb), np.sin(aa) * np.sin(bb)], -1); m = np.abs(d); ax = m.argmax(-1); s = np.take_along_axis(d, ax[..., None], -1)[..., 0]; q = d / np.abs(s)[..., None]; X, Y, Z = q[..., 0], q[..., 1], q[..., 2]; face = ax * 2 + (s < 0)
                U = np.choose(face, [-Z, Z, X, X, X, -X]); V = np.choose(face, [-Y, -Y, Z, -Z, -Y, -Y])      # (the six ways a cube of pictures is looked up)
                # (three.js takes them turned left to right, and each comes out of the chip bottom row first)
                px = np.clip(((U + 1) / 2 * N), 0, N - 1).astype(int); py = np.clip(((V + 1) / 2 * N), 0, N - 1).astype(int); acc = acc + np.minimum(F[face, py, px], 30)
        l = acc / 9; print(n, 'shine', l.mean((0, 1)).round(3), l.max()); g = np.dstack([l / (1 + l), np.ones(l.shape[:2])]).astype('f4'); lay('shine_' + n, x, y2 + i * 104, w + 16, h, g); r = at['shine_' + n]['r']; at['shine_' + n]['r'] = [r[0] + 8 / W, r[1], w / W, h / H]; at['shine_' + n]['mean'] = [round(float(v), 4) for v in l.mean((0, 1))]
    # ---- a poinsettia's red leaves (two of them) and the little knobs in its middle, painted here: veins, a paler rib, a bit of puff between the veins
    for n, x, y, w, h, sd in (('leaf0', 796, 614, 96, 140, 0), ('leaf1', 908, 614, 96, 140, 1)):
        M = 4; r2 = np.random.default_rng(5 + sd); vv, uu = np.meshgrid(1 - (np.arange(h * M) + 0.5) / (h * M), ((np.arange(w * M) + 0.5) / (w * M)) * 2 - 1, indexing='ij'); m = 0.42; edge = np.where(vv < m, np.sin(np.clip(vv / m, 0, 1) * math.pi / 2) ** 0.95 * 0.96, np.maximum(1 - np.clip((vv - m) / (1 - m), 0, 1) ** 1.55, 0) * 0.96) * (1 + 0.05 * np.sin(vv * (17 + 4 * sd) + np.sign(uu) * 1.3 + sd)); mid = 0.05 * np.sin(vv * 3 + sd * 2); u = (uu - mid); au = np.abs(u)
        k = np.clip((edge * 0.95 - au) * w * M / 2 / M + 0.5, 0, 1); q = vv - au * (0.34 + 0.10 * vv) + 0.012 * np.sign(u); f = (q * 8.5 + 0.25 * sd) % 1.0; vein = np.exp(-((f - 0.5) / 0.055) ** 2) * np.clip(1.15 - au / np.maximum(edge, 0.05), 0, 1); f2 = ((vv + au * 0.55) * 23) % 1.0; fine = np.exp(-((f2 - 0.5) / 0.12) ** 2) * 0.35; rib = np.exp(-(u / (0.030 * (1.25 - vv))) ** 2); puff = np.sin(np.clip(f, 0, 1) * math.pi * 2 + math.pi / 2) * -0.5 + 0.5
        l = 0.60 + 0.26 * puff + 0.10 * r2.random(4096)[(np.floor(vv * 40).astype(int) * 41 + np.floor((uu + 1) * 20).astype(int)) % 4096] * 0.5 + 0.18 * (au / np.maximum(edge, 0.05)) ** 2 - 0.10 * np.exp(-(u / 0.13) ** 2) - 0.22 * np.clip(0.3 - vv, 0, 1) / 0.3; c = np.stack([1.04 * l, 0.022 * l, 0.040 * l], -1); c += (vein * 0.75 + fine * 0.4)[..., None] * V3(0.16, 0.030, 0.035) + rib[..., None] * V3(0.20, 0.06, 0.05)
        a = np.dstack([c * k[..., None], k]).reshape(h, M, w, M, 4).mean((1, 3)).astype('f4'); lay(n, x, y, w, h, a)
    M = 4; w = 72; yy, xx = np.meshgrid(((np.arange(w * M) + 0.5) / (w * M)) * -2 + 1, ((np.arange(w * M) + 0.5) / (w * M)) * 2 - 1, indexing='ij'); a = np.zeros((w * M, w * M, 4), 'f4')
    for i in (*range(1, 8), 0):
        an, rr = i * TAU / 7, 0.62 if i else 0.0; cx, cy, R = math.cos(an) * rr, math.sin(an) * rr, 0.30; X_, Y_ = (xx - cx) / R, (yy - cy) / R; d2 = X_ ** 2 + Y_ ** 2; nz = np.sqrt(np.maximum(1 - d2, 0)); sh = 0.35 + 0.65 * np.clip(nz * 0.75 + Y_ * 0.4, 0, 1); tip = np.exp(-((X_ - math.cos(an) * 0.35 * (i > 0)) ** 2 + (Y_ - math.sin(an) * 0.35 * (i > 0)) ** 2) / 0.09); c = V3(0.42, 0.40, 0.05) * (1 - tip)[..., None] + V3(0.75, 0.30, 0.03) * tip[..., None]; k = np.clip((1 - np.sqrt(d2)) * R * w / 2 + 0.5, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + c * sh[..., None] * k; a[..., 3:] = np.maximum(a[..., 3:], k)
    lay('knobs', 692, 676, w, w, a.reshape(w, M, w, M, 4).mean((1, 3)))
    # ---- colours carried on outwards past the needles' edges, so nothing pale or black shows round them from further off
    al = np.clip(page[..., 3], 0, 1); m = al > 0.35; col = page[..., :3] / np.maximum(al, 1e-3)[..., None]; col[-6:, -6:] = 1; al[-6:, -6:] = 1; m[-6:, -6:] = True
    lv = [(col * m[..., None], m.astype('f4'))]
    while min(lv[-1][1].shape) > 1: c, k = lv[-1]; h, w = k.shape[0] // 2 * 2, k.shape[1] // 2 * 2; c, k = c[:h, :w].reshape(h // 2, 2, w // 2, 2, 3).sum((1, 3)), k[:h, :w].reshape(h // 2, 2, w // 2, 2).sum((1, 3)); q = np.maximum(k, 1); lv.append((c / q[..., None], k / q))
    up = lv[-1][0] / np.maximum(lv[-1][1], 1e-6)[..., None]
    for c, k in lv[-2::-1]: h, w = k.shape; u = np.repeat(np.repeat(up, 2, 0), 2, 1); u = np.pad(u, ((0, max(0, h - u.shape[0])), (0, max(0, w - u.shape[1])), (0, 0)), 'edge')[:h, :w]; up = u * (1 - k[..., None]) + c
    col = np.where(m[..., None], col, up); print('brightest', np.percentile(col[m], [50, 90, 99, 99.9]).round(3))
    # ---- how far each sprig reaches either side of its stalk, all the way up it: its card's cut to that
    for n in NEEDLES:
        a = P[n][..., 3] > 0.3; x0, x1, y0, y1 = K[n]; hh, ww = a.shape; e = []
        for j in range(48): r = a[int((1 - (j + 1) / 48) * hh):max(int((1 - j / 48) * hh), 1)].any(0); i = np.nonzero(r)[0]; e.append([0, 0] if not len(i) else [round(float(x0 + (x1 - x0) * i[0] / ww), 4), round(float(x0 + (x1 - x0) * (i[-1] + 1) / ww), 4)])
        at[n]['edge'] = e
    json.dump(at, open(f'{HERE}/page.json', 'w'))
    # ---- the files
    f = np.clip(col, 0, 1).astype('f4'); want = (al > 0.5).mean(); a = al; n = 0; F = {k: [[], 0, []] for k in ('lo', 'hi')}; b = 5
    def enc(px): h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, b, b, 1, 95)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA')))
    half = lambda f: (lambda g: (g[:, 0::2][:, :max(1, g.shape[1] // 2)] + g[:, 1::2][:, :max(1, g.shape[1] // 2)]) / 2 if g.shape[1] > 1 else g)((f[0::2][:max(1, f.shape[0] // 2)] + f[1::2][:max(1, f.shape[0] // 2)]) / 2 if f.shape[0] > 1 else f)
    while True:
        h, w = f.shape[:2]; s0, s1 = 0.2, 6.0
        for _ in range(14): s = (s0 + s1) / 2; s0, s1 = (s, s1) if (np.clip(a * s, 0, 1) > 0.5).mean() < want else (s0, s)      # (the needles kept as thick as they are, seen from further off)
        px = np.ascontiguousarray(np.dstack([(np.clip(gam(f), 0, 1) * 255 + 0.5).astype('u1'), (np.clip(a * (s if n else 1), 0, 1) * 255 + 0.5).astype('u1')])); d = enc(px); q = F['hi' if w * h > 512 * 384 else 'lo']; q[2].append([w, h, q[1], len(d)]); d += b'\0' * ((16 - len(d) % 16) % 16); q[0].append(d); q[1] += len(d)
        if n == 0: Image.fromarray(px).save(f'{OUT}/firs.webp', quality=86, method=6, alpha_quality=90)
        if w == 1 and h == 1: break
        f, a, n = half(f), half(a), n + 1
    for k, (bl, _, lv) in F.items(): h = json.dumps(dict(block=b, levels=lv)).encode(); h += b' ' * ((4 - len(h) % 4) % 4); open(f'{OUT}/firs.{k}.tex', 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(bl), 9, mtime=0))
    print({n: os.path.getsize(f'{OUT}/{n}') for n in ('firs.webp', 'firs.lo.tex', 'firs.hi.tex')}); sys.exit(0)

# ================================================================ a tree
from houses import HOUSES; HS = HOUSES[WHAT]; AT = json.load(open(f'{HERE}/page.json')); rng = np.random.default_rng(HS['seed']); U = rng.uniform; E = HS['reach']
LEAF, TINSEL, GLASS, SATIN, GLITTER, BANDS, METAL, CLOTH, PLAIN = range(9)
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); V = lambda *a: np.array(a, 'f8'); UP = V(0, 1, 0)
# everything on it: a piece is what's drawn or left out together. p: corners; uv; ax: the way its stalk goes; sd: from the stalk out to the corner; n: which way it faces; col: its own colour; kind; sway; drop: left out from a distance
PCS = []
def piece(p, tri, kind, n, uv=None, ax=None, sd=None, col=(1, 1, 1), sway=1.0, drop=0, lit=1.0, always=False):
    m = len(p); f = lambda v, w: np.broadcast_to(np.asarray(v, 'f8'), (m, w)).copy() if v is not None else np.zeros((m, w)); PCS.append(dict(p=np.asarray(p, 'f8'), t=np.asarray(tri, int).reshape(-1, 3), k=kind, n=norm(f(n, 3)), uv=f(uv, 2), ax=f(ax, 3), sd=f(sd, 4 if kind in (GLASS, SATIN, GLITTER, BANDS) else 3), col=f(col, 3), sway=sway, drop=drop, lit=lit, always=always))
def trim(n, rows):
    """how wide its card has to be at each of these heights up it (0..1), to have all of it on"""
    e = np.array(AT[n]['edge']); v = (np.arange(48) + 0.5) / 48; out = []
    for s, g in ((-1, e[:, 0]), (1, e[:, 1])):
        w = np.interp(rows, v, np.maximum(g * s, 0))
        for _ in range(60):
            d = np.maximum(g * s, 0) - np.interp(v, rows, w); i = d.argmax()
            if d[i] < 0.0005: break
            k = np.searchsorted(rows, v[i]) - 1; f = (v[i] - rows[k]) / (rows[k + 1] - rows[k]); w[k] += d[i] * (1 - f) * 1.02; w[k + 1] += d[i] * f * 1.02
        out.append(w + 0.001)
    return out
ROWS = {n: np.array([0, 0.2, 0.6, 1.0]) if n[0] == 'b' else np.array([0, 0.36, 1.0]) for n in NEEDLES}; TRIM = {n: trim(n, ROWS[n]) for n in NEEDLES}
CARDS = []
def sprig(n, base, way, face, s, droop=0.16, fold=0.22, tint=(1, 1, 1), drop=0):
    """a sprig (one of the pictures) from base going way, its top side towards face"""
    A_ = norm(way); S_ = norm(np.cross(A_, face)); N_ = np.cross(S_, A_); x0, x1, y0, y1 = AT[n]['m']; r = AT[n]['r']; rows = ROWS[n]; l, w = TRIM[n]; L = (y1 - y0) * s; P_, UV, SD, NN, C = [], [], [], [], []
    for j, v in enumerate(rows):
        y = y0 + (y1 - y0) * v; mid = base + A_ * y * s - N_ * droop * L * v * v
        for x in (-l[j], 0.0, w[j]): sd = S_ * x * s - N_ * fold * abs(x) * s; P_.append(mid + sd); SD.append(sd); UV.append([r[0] + r[2] * np.clip((x - x0) / (x1 - x0), 0, 1), r[1] + r[3] * (1 - v)]); NN.append(norm(N_ + S_ * np.sign(x) * 0.35 + A_ * 0.2 * v)); C.append(np.array(tint) * (0.86 + 0.24 * v))
    T_ = []
    for j in range(len(rows) - 1):
        for i in (0, 1): e = j * 3 + i; T_ += [(e, e + 1, e + 4), (e, e + 4, e + 3)]
    CARDS.append(dict(n=n, p=np.array(P_), t=np.array(T_), uv=np.array(UV), sd=np.array(SD), nn=np.array(NN), c=np.array(C), ax=A_, drop=drop, L=L))
out_ = lambda a: V(math.cos(a), 0, math.sin(a)); LO, HI = HS['needles']; TIP = HS['top']; WALLS = HS['walls']
def room(a): return min([(d - 0.012) / max(1e-6, math.cos(a) * x + math.sin(a) * z) for x, z, d in WALLS if math.cos(a) * x + math.sin(a) * z > 0.02], default=9)      # (how far out there is to go that way, before the wall)
BACK = norm(sum((V(x, 0, z) for x, z, d in WALLS), V(0, 0, 0))) if len(WALLS) > 1 else V(0, 0, 0)
hid = lambda a: out_(a) @ BACK > 0.70 and rng.random() < 0.55      # (right in the corner: nobody ever sees that side)
# ---------------- the boughs: the thick ones lie over each other like tiles, tips hanging, more level the higher up; the single shoots stick out between them
def spread(n, f0=0.0):
    y = np.linspace(LO, HI, 400); d = np.array([E(v) + 0.07 for v in y]); c = np.cumsum(d); return np.interp((np.arange(n) + 0.5 + f0) / n * c[-1], c, y)
tier = lambda y: 0.035 * (1 - (y - LO) / (HI - LO) * 0.6) * (0.5 - ((y - LO) / 0.21) % 1.0)      # (whorls, one above another, each furthest out at its bottom)
def tone(): v = U(0.84, 1.14); g = U(-0.05, 0.07); return (v * (1 + g), v, v * (1 - g * 1.6))
i = 0
for y in spread(HS['boughs']):
    f = (y - LO) / (HI - LO); a = i * 2.39996 + U(-0.25, 0.25); i += 1
    if hid(a): continue
    s = (1.0 - 0.52 * f ** 1.2) * U(0.86, 1.1) * HS['size']; out = i % 5 < 2; el = math.radians((-26 if out else -54) + (40 if out else 46) * f ** 1.6 + rng.normal(0, 8)); o = out_(a); yaw = rng.normal(0, 0.30); way = out_(a + yaw) * math.cos(el) + UP * math.sin(el)
    n = ('b0', 'b1', 'b2')[i % 3] if f < 0.62 else 'b2'; L = (AT[n]['m'][3]) * s; tip = o * min(E(y) + rng.normal(0.034 if out else 0.004, 0.014) * (1 - 0.4 * f) + tier(y), room(a)) + UP * y; face = norm(np.cross(np.cross(way, UP), way)); side = np.cross(way, face); roll = rng.normal(0, 0.30); face = face * math.cos(roll) + side * math.sin(roll); sprig(n, tip - norm(way) * L * 0.98, way, face, s, tint=tone(), drop=(i // 3) % 2)
i = 0
for y in spread(HS['shoots'], 0.2):
    f = (y - LO) / (HI - LO); a = i * 2.39996 * 1.618 + 0.7 + U(-0.3, 0.3); i += 1
    if hid(a): continue
    s = (0.98 - 0.45 * f) * U(0.8, 1.12) * HS['size']; el = math.radians(-14 + 52 * f ** 1.5 + rng.normal(0, 13)); o = out_(a); way = out_(a + rng.normal(0, 0.34)) * math.cos(el) + UP * math.sin(el); n = ('s0', 's1', 's2')[i % 3] if f < 0.6 else ('s2', 's1')[i % 2]; L = AT[n]['m'][3] * s; tip = o * min(E(y) + U(0.0, 0.085) * (1 - 0.45 * f) + tier(y), room(a)) + UP * y; face = norm(np.cross(np.cross(way, UP), way)); side = np.cross(way, face); roll = U(-0.9, 0.9); face = face * math.cos(roll) + side * math.sin(roll); sprig(n, tip - norm(way) * L * 0.98, way, face, s, droop=0.12, tint=tone(), drop=0 if i % 4 == 0 else 1)
for k in range(9):      # (the very top: one straight up, the rest round it)
    a = k * 2.39996; el = math.radians((84, 66, 48)[k // 3]); way = out_(a) * math.cos(el) + UP * math.sin(el); h = TIP - (0.02, 0.10, 0.17)[k // 3]; s = (0.72, 0.68, 0.66)[k // 3]; n = ('s2', 's1', 's2')[k % 3]; L = AT[n]['m'][3] * s; tip = out_(a) * (0.015, 0.075, 0.115)[k // 3] + UP * h; sprig(n, tip - way * L, way, out_(a) * math.sin(el) * -1 + UP * math.cos(el), s, droop=0.05, tint=tone(), drop=int(k in (4, 7)))
# ---------------- the needles are kept out of the way of what hangs there: whatever would hide it is pushed back in behind it
HANG = HS['hang'](rng, E, dict(GLASS=GLASS, SATIN=SATIN, GLITTER=GLITTER, BANDS=BANDS, METAL=METAL, CLOTH=CLOTH, PLAIN=PLAIN, TINSEL=TINSEL)); BULBS = HS['bulbs'](); OTHERS = HS['others']()
obs = [(np.array(p), r * 1.05, -0.25 * r) for p, r in OTHERS] + [(np.array(h['p']), h['r'] * 1.05, -0.1 * h['r']) for h in HANG] + [(np.array(b[:3]), 0.012, 0.012) for b in BULBS] + [(np.array(q), h['size'] * 0.62, -0.012) for h in HANG if h.get('press') for q in h['way'][::2]]; Oc = np.array([o[0] for o in obs]); Or = np.array([o[1] for o in obs]); Od = np.array([o[2] for o in obs]); On = Oc * [1, 0, 1]; On = norm(On); gone = 0; keep = []
for c in CARDS:
    a, b_, d = c['p'][c['t']].transpose(1, 0, 2); g = np.array([(i, j) for i in np.linspace(0, 1, 5) for j in np.linspace(0, 1, 5) if i + j <= 1]); q = (a[:, None] + (b_ - a)[:, None] * g[None, :, :1] + (d - a)[:, None] * g[None, :, 1:]).reshape(-1, 3); r = q[:, None] - Oc[None]; dep = (r * On[None]).sum(-1); lat = np.linalg.norm(r - dep[..., None] * On[None], axis=-1); need = np.where((lat < Or) & (dep > Od), dep - Od, 0).max(); o = norm(c['p'].mean(0) * [1, 0, 1])
    if need > 0.11 or np.hypot(*(c['p'].mean(0) - o * need)[[0, 2]]) < 0.02: gone += 1; continue
    c['p'] = c['p'] - o * need
    for x, z, d in WALLS: q = c['p'] @ V(x, 0, z); k = np.maximum(q - (d - 0.006), 0); c['p'] = c['p'] - k[:, None] * V(x, 0, z)
    keep.append(c)
CARDS = keep; print(WHAT, 'sprigs', len(CARDS), 'left out', gone)
for c in CARDS: piece(c['p'], c['t'], LEAF, c['nn'], c['uv'], c['ax'], c['sd'], c['c'], drop=c['drop'])
# ---------------- behind them, what you'd see looking in: more of it, going away into the dark
r = AT['core']['r']; nr, na = 7, 10; ys = np.linspace(LO + 0.03, TIP - 0.12, nr); R = [E(y) * 0.60 for y in ys]
for j in range(nr - 1):
    for k in range(na): a0, a1 = k / na * TAU, (k + 1) / na * TAU; q = [out_(a0) * R[j] + UP * ys[j], out_(a1) * R[j] + UP * ys[j], out_(a1) * R[j + 1] + UP * ys[j + 1], out_(a0) * R[j + 1] + UP * ys[j + 1]]; u0 = r[0] + r[2] * (k % 2) / 2; v0 = r[1] + r[3] * (j % 2) / 2; m = out_((a0 + a1) / 2); piece(q, [(0, 1, 2), (0, 2, 3)], LEAF, [norm(out_(a0) + UP * 0.2), norm(out_(a1) + UP * 0.2)] * 2, [[u0, v0 + r[3] / 2], [u0 + r[2] / 2, v0 + r[3] / 2], [u0 + r[2] / 2, v0], [u0, v0]], lit=0.55, sway=0.3)
q = [UP * (LO + 0.12)] + [out_(k / na * TAU) * R[0] + UP * ys[0] for k in range(na)]; piece(q, [(0, 1 + k, 1 + (k + 1) % na) for k in range(na)], LEAF, -UP, [[r[0] + r[2] * (0.5 + 0.45 * v[0] / R[0]), r[1] + r[3] * (0.5 + 0.45 * v[2] / R[0])] for v in q], lit=0.4, sway=0.3)
# ---------------- what hangs on it, its pot, its star
from bits import build; build(HANG, HS, piece, AT, rng, E)

# ================================================================ the light
# How thick the needles are, in 2.5 cm boxes; how much of what's round it gets to each corner past them, and of each bulb's light
G = 0.025; X0 = -0.75; NX = 60; NY = 104; dens = np.zeros((NX, NY, NX)); alpha = {n: 0.55 if n[0] == 'b' else 0.38 for n in NEEDLES}
for c in CARDS:
    a, b_, d = c['p'][c['t']].transpose(1, 0, 2); ar = np.linalg.norm(np.cross(b_ - a, d - a), axis=1) / 2; m = 12; u, v = rng.random((2, len(a), m)); s = u + v > 1; u, v = np.where(s, 1 - u, u), np.where(s, 1 - v, v); q = a[:, None] + (b_ - a)[:, None] * u[..., None] + (d - a)[:, None] * v[..., None]; i = np.floor((q - [X0, 0, X0]) / G).astype(int); ok = ((i >= 0) & (i < [NX, NY, NX])).all(-1); w = np.repeat(ar[:, None] / m * alpha[c['n']], m, 1); np.add.at(dens, tuple(i[ok].T), w[ok])
sig = dens / G ** 3 / 2 * 0.55
def core(p): h = p[..., 1]; return (np.hypot(p[..., 0], p[..., 2]) < np.interp(h, ys, R, left=0, right=0) * 0.92)
sig = np.where(core(np.stack(np.meshgrid(*[(np.arange(n) + 0.5) * G + o for n, o in ((NX, X0), (NY, 0), (NX, X0))], indexing='ij'), -1)), 60, sig)
from scipy.ndimage import map_coordinates
look = lambda p: map_coordinates(sig, ((p - [X0, 0, X0]) / G - 0.5).reshape(-1, 3).T, order=1, mode='constant').reshape(p.shape[:-1])
P_ = np.concatenate([c['p'] for c in PCS]); N_ = np.concatenate([c['n'] for c in PCS]); K_ = np.concatenate([np.full(len(c['p']), c['k']) for c in PCS])
g = (1 + 5 ** 0.5) / 2; D = norm(np.array([(s1 * a, s2 * b, 0) for a, b in ((1, g),) for s1 in (1, -1) for s2 in (1, -1)] + [(0, s1 * a, s2 * b) for a, b in ((1, g),) for s1 in (1, -1) for s2 in (1, -1)] + [(s2 * b, 0, s1 * a) for a, b in ((1, g),) for s1 in (1, -1) for s2 in (1, -1)] + [(s1, s2, s3) for s1 in (1, -1) for s2 in (1, -1) for s3 in (1, -1)], 'f8')); steps = np.array([0.015, 0.04, 0.07, 0.105, 0.15, 0.205, 0.27, 0.35]); dl = np.diff(np.r_[0, steps])
ao = np.zeros(len(P_)); bent = np.zeros_like(P_); tot = np.zeros(len(P_))
for d in D: t = np.exp(-(look(P_[:, None] + d * steps[None, :, None]) * dl).sum(1)); w = 0.35 + 0.65 * np.maximum((N_ * d).sum(1), 0); w = np.where(K_ == LEAF, w, np.maximum((N_ * d).sum(1), 0.02)); ao += w * t; tot += w; bent += d * (t * w)[:, None]
ao /= tot; bent = norm(bent + 1e-6); print('how open', np.percentile(ao, [5, 25, 50, 75, 95]).round(3))
glow = np.zeros_like(P_)
for b in BULBS:
    q = np.array(b[:3]); d = q - P_; r2 = (d ** 2).sum(1); near = np.nonzero(r2 < 0.34 ** 2)[0]; dd = d[near]; rr = np.sqrt(r2[near]); t = np.exp(-(look(P_[near][:, None] + dd[:, None] * (np.arange(6) + 0.5)[None, :, None] / 6) * (rr / 6)[:, None]).sum(1) * 0.8); face = np.abs((N_[near] * dd).sum(1)) / np.maximum(rr, 1e-4); face = np.where(K_[near] == LEAF, 0.45 + 0.55 * face, np.maximum((N_[near] * dd).sum(1) / np.maximum(rr, 1e-4), 0)); glow[near] += (HS['bright'] * t * face / (rr ** 2 + 0.0008) * np.exp(-rr * 5))[:, None] * hexc(b[3])
print('glow', np.percentile(glow.max(1), [50, 75, 90, 99]).round(3), glow.max().round(2))

# ---------------- the walls and the floor by it: how much of the room it hides from them, and its bulbs' light on them, at the corners of a grid (js/firs.js: under())
def ground():
    P, C, I = [], [], []; k = np.arange(48) + 0.5; r_, a_ = np.sqrt(k / 48), k * 2.39996; cosd = np.stack([r_ * np.cos(a_), r_ * np.sin(a_), np.sqrt(1 - k / 48)], 1); far = (np.arange(26) + 0.5) * 0.045; bl = np.array([b[:3] for b in BULBS]); bc = np.array([hexc(b[3]) for b in BULBS])
    for (n, d, t, u, us, vs) in [(V(x, 0, z), d - 0.004, V(-z, 0, x), UP, np.linspace(-0.8, 0.8, 15) if a0 is None else np.linspace(a0, a1, max(2, round((a1 - a0) / 0.114) + 1)), np.linspace(b0, b1, max(2, round((b1 - b0) / 0.117) + 1))) for x, z, d, a0, a1, b0, b1 in HS.get('shades', [(*w, None, None, 0.0, 2.45) for w in WALLS])] + [(V(0, -1, 0), -HS['floor'], V(1, 0, 0), V(0, 0, 1), np.linspace(-0.8, 0.8, 15), np.linspace(-0.8, 0.8, 15))]:
        for x, z, e in WALLS:      # (as far as the corner, and no further)
            m = V(x, 0, z)
            if abs(m @ t) > 0.5: us = np.clip(us, *((-9, e - 0.003) if m @ t > 0 else (-(e - 0.003), 9)))
            if abs(m @ u) > 0.5: vs = np.clip(vs, *((-9, e - 0.003) if m @ u > 0 else (-(e - 0.003), 9)))
        us, vs = np.unique(us), np.unique(vs); uu, vv = np.meshgrid(us, vs); q = n * d + t * uu[..., None] + u * vv[..., None]; q = q.reshape(-1, 3); w = -n; h = cosd[:, :1] * t + cosd[:, 1:2] * u + cosd[:, 2:] * w; hid_ = np.zeros(len(q))
        for a in h: hid_ += 1 - np.exp(-look(q[:, None] + w * 0.01 + a * far[None, :, None]).sum(1) * 0.045)
        hid_ /= len(h); L = np.zeros((len(q), 3))
        for b, c in zip(bl, bc): e = b - q; r = np.linalg.norm(e, axis=1); f = np.maximum(e @ w, 0) / r; T_ = np.exp(-look(q[:, None] + e[:, None] * ((np.arange(16) + 0.5) / 16)[None, :, None]).sum(1) * r / 16); L += (f * T_ / (r * r + 0.004) * HS["bright"] * 0.45)[:, None] * c
        edge = np.clip((0.8 - np.abs(uu.ravel())) / 0.35, 0, 1); edge = edge * (np.clip((0.8 - np.abs(vv.ravel())) / 0.35, 0, 1) if n[1] else np.clip((2.45 - vv.ravel()) / 0.4, 0, 1)); edge = edge * edge * (3 - 2 * edge); o = sum(map(len, P)); P.append(q); L = L * 0.35 + L.mean(1, keepdims=True) * V(1.14, 0.96, 0.70) * 0.65; C.append(np.c_[L * 0.45 * edge[:, None], hid_ * 0.78 * edge]); a = len(us)
        for j in range(len(vs) - 1):
            for i in range(a - 1): e = o + j * a + i; I.extend([e, e + 1, e + a + 1, e, e + a + 1, e + a])
    P, C = np.concatenate(P), np.concatenate(C); top = float(C[:, :3].max()); print('round it: dark', np.percentile(C[:, 3], [50, 90, 100]).round(3), 'lit', np.percentile(C[:, :3].max(1), [50, 90, 100]).round(3), 'corners', len(P)); return P.astype('f4'), np.c_[u8(np.sqrt(C[:, :3] / top)), u8(C[:, 3])], np.array(I, 'u2'), top

# ================================================================ the file
q8 = lambda v: np.clip(np.round(v * 127), -127, 127).astype('i1'); u8 = lambda v: np.clip(np.round(v * 255), 0, 255).astype('u1'); TOPG = 1.5; BOX = [-0.8, -0.02, -0.8, 1.6, 2.7, 1.6]; n0 = 0; idx, tab = [], []; F = {k: [] for k in ('p', 'u', 'x', 's', 'c', 'g', 'n')}; at_ = 0
for c in PCS:
    m = len(c['p']); s_ = slice(at_, at_ + m); at_ += m; leaf = c['k'] == LEAF; open_ = np.clip(ao[s_] * c['lit'], 0, 1); nn = norm(c['n'] * 0.6 + bent[s_] * 0.4) if leaf else c['n']
    F['p'].append(np.round((c['p'] - BOX[:3]) / BOX[3:] * 65535).astype('u2')); F['u'].append(np.round(np.clip(c['uv'], 0, 1) * 65535).astype('u2')); q = np.hypot(c['p'][:, 0], c['p'][:, 2]); sw = c['sway'] * np.clip(q / 0.35, 0.15, 1); F['x'].append(np.c_[q8(c['ax']), q8(sw)]); F['s'].append(q8(np.c_[c['sd'] / 0.2, np.zeros(m)]) if c['sd'].shape[1] == 3 else q8(c['sd'])); F['c'].append(u8(np.c_[np.sqrt(np.clip(c['col'] * (0.8 if leaf else 1), 0, 1)), np.sqrt(open_)])); F['g'].append(u8(np.c_[np.sqrt(np.clip(glow[s_] / TOPG, 0, 1)), np.full(m, c['drop'])])); F['n'].append(np.c_[q8(nn), np.full(m, c['k'], 'i1')])
    cen = c['p'].mean(0); tab.append([len(idx), len(c['t']) * 3, *[round(float(v), 3) for v in cen], int(c['drop']) + (2 if c['always'] else 0)]); idx += (c['t'] + n0).reshape(-1).tolist(); n0 += m
assert n0 < 65536; F = {k: np.concatenate(v) for k, v in F.items()}; F['i'] = np.array(idx, 'u2'); blob, L_, o = [], {}, 0
for k, a in F.items(): d = np.ascontiguousarray(a).tobytes(); d += b'\0' * (-len(d) % 4); L_[k] = o; blob.append(d); o += len(d)
gp, gc, gi, gt = ground(); G_ = dict(n=len(gp), ni=len(gi), top=gt)
for k, a in (('p', gp), ('c', gc), ('i', gi)): d = np.ascontiguousarray(a).tobytes(); d += b'\0' * (-len(d) % 4); G_[k] = o; blob.append(d); o += len(d)
j = dict(spare=[[round(float(v), 3) for v in h['p']] for h in HANG if h['what'] == 'spare'], shade=G_, n=n0, box=BOX, at=L_, ni=len(idx), glow=TOPG, pieces=tab, shine=AT['shine_' + WHAT]['r'] if 'shine_' + WHAT in AT else None, core=AT['core']['r'], walls=HS['walls'], reach=[[round(float(y), 3), round(float(E(y)), 3)] for y in np.linspace(LO, HI, 9)], top=TIP, size=[1.0, TIP, 1.0]); h = json.dumps(j, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); f = f'{OUT}/fir-{WHAT}.tex'; open(f, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(blob), 9, mtime=0)); print('corners', n0, 'triangles', len(idx) // 3, 'pieces', len(tab), {('leaf', 'tinsel', 'glass', 'satin', 'glitter', 'bands', 'metal', 'cloth', 'plain')[k]: sum(len(c['t']) for c in PCS if c['k'] == k) for k in range(9)}, 'file', os.path.getsize(f))
