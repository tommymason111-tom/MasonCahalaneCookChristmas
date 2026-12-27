# Puts the pictures leaves.py makes on one page for the game: python page.py <leaves folder> <out: assets/things> <js: js/greenpage.js>
# Out: greens.webp (computers), greens.lo.tex and greens.hi.tex (phones and headsets: the small sizes first, then the full one), and greenpage.js: where each is on the page, how big it really is, and a
# shape that goes round it close (its card's cut to that, so there's as little of nothing round it as can be)
import sys, os, json, gzip, struct, math; import numpy as np; from PIL import Image; import bpy, astc_encoder as A
SRC, OUT, JS = sys.argv[1:4]; W, H, BLOCK = 2048, 1280, 6; TAU = 2 * math.pi
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055)
K = json.load(open(f'{SRC}/leaves.json'))
def exr(p): i = bpy.data.images.load(p); i.colorspace_settings.name = 'Linear Rec.709'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1]
# (dots to a metre each is laid down at: the little flowers finest, the walls of leaves behind the rest coarsest)
PX = dict(an0=1250, lv0=900, tw0=640, la0=1190, la1=1130, la2=1190, laW=800, pr0=1500, pr1=1500, pr2=1300, prW=1000, sh0=1300, sh1=1250, hy0=1100, va0=1500, ph0=1250, ph1=1150, iv0=1000, iv1=1100, ja0=1100, fe0=900, co0=860, co1=700, gr0=1200, gr1=1200, gr2=1250, cy0=1250, he0=1000, he1=1000, hyd=1300, ro0=1350, pa0=1500, pa1=1500, pa2=1500, pe0=1400, pr3=1500, le0=1150, le1=1150, le2=1150, le3=1150, ho0=1250, fi0=1350, ba0=640)
GO_ON = ('laW', 'prW'); UP = ('ba0',)      # (these go on for ever: a strip of the far side's put round them. The bark's only up and down it, and round)
STALK = ('la2', 'pr2', 'sh1', 'ph1', 'iv0', 'iv1', 'ja0', 'fe0', 'co0', 'co1', 'gr0', 'gr1', 'gr2', 'cy0', 'he0', 'he1', 'fi0', 'lv0', 'tw0')
def small(a, w, h): return np.dstack([np.asarray(Image.fromarray(np.ascontiguousarray(a[..., i]), 'F').resize((w, h), Image.LANCZOS)) for i in range(a.shape[2])])
P, at = {}, {}
for n, px in PX.items():
    x0, x1, y0, y1 = K[n]; a = small(exr(f'{SRC}/{n}.exr'), max(8, round((x1 - x0) * px)), max(8, round((y1 - y0) * px))); a = np.maximum(a, 0); a[..., 3] = np.minimum(a[..., 3], 1)
    if n in GO_ON + UP: a[..., 3] = 1
    top = np.percentile(a[..., :3][a[..., 3] > 0.8], 99.0); g = float(np.clip(0.80 / top, 0.5, 4.0)); a[..., :3] *= g; P[n] = a; at[n] = dict(m=[round(v, 4) for v in K[n]], g=round(g, 3))
# ---- laid out on the page, the biggest first, each in whichever free corner it leaves least over
pad = lambda n: 14 if n in GO_ON + UP else 0; page = np.zeros((H, W, 4), 'f4'); GAP = 8; free = [(0, 0, W, H)]
for n in sorted(P, key=lambda n: -max(P[n].shape[:2]) - 0.001 * min(P[n].shape[:2])):
    p = pad(n); h, w = P[n].shape[0] + 2 * p + GAP, P[n].shape[1] + 2 * p + GAP; fit = [(min(s[2] - w, s[3] - h), s[1], s[0]) for s in free if s[2] >= w and s[3] >= h]; assert fit, f'no room for {n}'
    _, y, x = min(fit); new = []
    for s in free:
        if x >= s[0] + s[2] or x + w <= s[0] or y >= s[1] + s[3] or y + h <= s[1]: new.append(s); continue
        if x > s[0]: new.append((s[0], s[1], x - s[0], s[3]))
        if x + w < s[0] + s[2]: new.append((x + w, s[1], s[0] + s[2] - x - w, s[3]))
        if y > s[1]: new.append((s[0], s[1], s[2], y - s[1]))
        if y + h < s[1] + s[3]: new.append((s[0], y + h, s[2], s[1] + s[3] - y - h))
    free = [a for i, a in enumerate(new) if not any(j != i and b[0] <= a[0] and b[1] <= a[1] and b[0] + b[2] >= a[0] + a[2] and b[1] + b[3] >= a[1] + a[3] and (a != b or j < i) for j, b in enumerate(new))]
    a = np.pad(P[n], ((p, p), (p, p), (0, 0)), 'wrap') if p else P[n]; page[y + GAP // 2:y + GAP // 2 + a.shape[0], x + GAP // 2:x + GAP // 2 + a.shape[1]] = a; X, Y = x + GAP // 2 + p, y + GAP // 2 + p; at[n]['r'] = [round(X / W, 6), round(Y / H, 6), round(P[n].shape[1] / W, 6), round(P[n].shape[0] / H, 6)]
print('full', round(float(sum(P[n].shape[0] * P[n].shape[1] for n in P)) / W / H, 3))
# ---- the shape round each: for one with a stalk, how far it reaches either side at four heights; for the rest, six sides drawn in till they touch it
for n in P:
    if n in GO_ON + UP: continue
    a = P[n][..., 3] > 0.35; x0, x1, y0, y1 = K[n]; h, w = a.shape; jj, ii = np.nonzero(a); px = x0 + (ii + 0.5) / w * (x1 - x0); py = y1 - (jj + 0.5) / h * (y1 - y0); e = 0.0012
    if n in STALK:
        N = 4; L = []; lo, hi = py.min(), py.max(); hs = np.linspace(lo, hi, N)
        for i, yy in enumerate(hs):      # (each line between two of them must lie outside everything it passes)
            d = (hi - lo) / (N - 1); m = np.abs(py - yy) <= d * 0.62; L.append([round(float(yy), 4), round(float(px[m].min() - e), 4) if m.any() else 0.0, round(float(px[m].max() + e), 4) if m.any() else 0.0])
        at[n]['e'] = L
    else:
        best = None; q = np.stack([px, py], 1)
        for o in np.linspace(0, TAU / 6, 24, endpoint=False):
            for sq in (0, 0.18, -0.18):
                an = o + np.arange(6) * TAU / 6 + sq * np.array([1, -1, 1, -1, 1, -1]); an.sort(); D = np.stack([np.cos(an), np.sin(an)], 1); r = (q @ D.T).max(0) + e; V = []
                for i in range(6): j = (i + 1) % 6; V.append(np.linalg.solve(np.stack([D[i], D[j]]), [r[i], r[j]]))
                V = np.array(V); ar = 0.5 * abs(np.sum(V[:, 0] * np.roll(V[:, 1], -1) - np.roll(V[:, 0], -1) * V[:, 1]))
                if best is None or ar < best[0]: best = (ar, V)
        at[n]['h'] = [[round(float(v), 4) for v in p] for p in best[1]]; at[n]['c'] = [round(float(v), 4) for v in q.mean(0)]; at[n]['full'] = round(float(len(q) * (x1 - x0) * (y1 - y0) / a.size / best[0]), 2)
# ---- colours carried on outwards past the leaves' edges, so nothing pale or black shows round them from further off
al = np.clip(page[..., 3], 0, 1); m = al > 0.35; col = page[..., :3] / np.maximum(al, 1e-3)[..., None]; lv = [(col * m[..., None], m.astype('f4'))]
while min(lv[-1][1].shape) > 1: c, k = lv[-1]; h, w = k.shape[0] // 2 * 2, k.shape[1] // 2 * 2; c, k = c[:h, :w].reshape(h // 2, 2, w // 2, 2, 3).sum((1, 3)), k[:h, :w].reshape(h // 2, 2, w // 2, 2).sum((1, 3)); q = np.maximum(k, 1); lv.append((c / q[..., None], k / q))
up = lv[-1][0] / np.maximum(lv[-1][1], 1e-6)[..., None]
for c, k in lv[-2::-1]: h, w = k.shape; u = np.repeat(np.repeat(up, 2, 0), 2, 1); u = np.pad(u, ((0, max(0, h - u.shape[0])), (0, max(0, w - u.shape[1])), (0, 0)), 'edge')[:h, :w]; up = u * (1 - k[..., None]) + c
col = np.where(m[..., None], col, up); f = np.clip(col, 0, 1).astype('f4'); a = al; n = 0; F = {k: [[], 0, []] for k in ('lo', 'hi')}
mean = {k: [round(float(v), 4) for v in (P[k][..., :3].sum((0, 1)) / P[k][..., 3].sum() / at[k]['g'])] for k in P}
for k in P: at[k]['mean'] = mean[k]
def enc(px): h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB, BLOCK, BLOCK, 1, 95)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA')))
half = lambda f: (lambda g: (g[:, 0::2][:, :max(1, g.shape[1] // 2)] + g[:, 1::2][:, :max(1, g.shape[1] // 2)]) / 2 if g.shape[1] > 1 else g)((f[0::2][:max(1, f.shape[0] // 2)] + f[1::2][:max(1, f.shape[0] // 2)]) / 2 if f.shape[0] > 1 else f)
want = (al > 0.5).mean()
while True:
    h, w = f.shape[:2]; s0, s1 = 0.2, 6.0
    for _ in range(14): s = (s0 + s1) / 2; s0, s1 = (s, s1) if (np.clip(a * s, 0, 1) > 0.5).mean() < want else (s0, s)      # (the leaves kept as thick as they are, seen from further off)
    px = np.ascontiguousarray(np.dstack([(np.clip(gam(f), 0, 1) * 255 + 0.5).astype('u1'), (np.clip(a * (s if n else 1), 0, 1) * 255 + 0.5).astype('u1')])); d = enc(px); q = F['hi' if n == 0 else 'lo']; q[2].append([w, h, q[1], len(d)]); d += b'\0' * ((16 - len(d) % 16) % 16); q[0].append(d); q[1] += len(d)
    if n == 0: Image.fromarray(px).save(f'{OUT}/greens.webp', quality=82, method=6, alpha_quality=80); 'SEE' in os.environ and Image.fromarray((px[..., :3] * (px[..., 3:] / 255.0) + 90 * (1 - px[..., 3:] / 255.0)).astype('u1')).save(os.environ['SEE'], quality=88)
    if w == 1 and h == 1: break
    f, a, n = half(f), half(a), n + 1
for k, (bl, _, lv) in F.items(): h = json.dumps(dict(block=BLOCK, levels=lv)).encode(); h += b' ' * ((4 - len(h) % 4) % 4); open(f'{OUT}/greens.{k}.tex', 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + b''.join(bl), 9, mtime=0))
open(JS, 'w').write('// (written by tools/greens/page.py: where each leaf, blade and flower is on the page of them. r: its place on it, m: how big it really is, g: how much lighter it was made to fit, h or e: the shape round it, mean: its colour from a long way off)\nexport default ' + json.dumps(at).replace(' ', '') + ';\n')
print({n: os.path.getsize(f'{OUT}/{n}') for n in ('greens.webp', 'greens.lo.tex', 'greens.hi.tex')}, {k: at[k].get('full') for k in at if 'h' in at[k]})
