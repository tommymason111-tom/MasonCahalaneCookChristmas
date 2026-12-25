# THE PARK'S LEAVES, drawn from nothing: a spray of each kind of tree's leaves (near), a bigger clump of them (from further off), and bark, all on one sheet
# for js/levels/park_treeshape.js to cut its cards from.   python trees_leaves.py OUT.png      (numpy, pillow)
#   2048 x 2048:  512 squares: poplar, willow, ash, birch / gold, sage, weeping willow (two strips of strands), bark (four strips: grey-brown, birch, willow, reddish)
#                 256 squares under them, two rows of eight: the clumps, in the same order as KINDS / 512 squares: reeds (two strips), and the shrubs: clipped, loose, red
# The colours are what the leaf itself is, in flat light: the sun's put on it in the game.
import sys, math
import numpy as np
from PIL import Image

KINDS = ['poplar', 'willow', 'weep', 'ash', 'birch', 'gold', 'sage']; SS = 2
# each leaf: how long for its spray (of 1), how wide, its shape, its colours (dark, mid, light, and an odd one now and then), how much the back shows
LEAF = dict(
    poplar=dict(l=0.105, w=0.44, shape='tri', c=[(44, 54, 26), (74, 86, 38), (114, 118, 54), (142, 130, 52)], back=0.10),
    willow=dict(l=0.120, w=0.235, shape='oval', c=[(64, 76, 34), (104, 114, 50), (146, 148, 74), (164, 146, 60)], back=0.22),
    weep=dict(l=0.085, w=0.105, shape='lance', c=[(66, 82, 32), (112, 128, 48), (156, 168, 72), (170, 164, 62)], back=0.12),
    ash=dict(l=0.135, w=0.250, shape='oval', c=[(46, 58, 27), (78, 92, 42), (116, 122, 58), (138, 126, 54)], back=0.08),
    birch=dict(l=0.085, w=0.37, shape='tri', c=[(74, 88, 34), (116, 130, 50), (158, 162, 74), (184, 160, 58)], back=0.10),
    gold=dict(l=0.105, w=0.37, shape='oval', c=[(122, 82, 22), (184, 132, 34), (218, 170, 58), (196, 98, 32)], back=0.06),
    sage=dict(l=0.115, w=0.150, shape='lance', c=[(66, 72, 56), (108, 114, 90), (152, 154, 128), (134, 126, 84)], back=0.35),
    box=dict(l=0.062, w=0.50, shape='oval', c=[(44, 62, 26), (74, 98, 40), (112, 134, 62), (146, 148, 74)], back=0.05),
    lush=dict(l=0.120, w=0.30, shape='oval', c=[(56, 78, 32), (94, 118, 48), (138, 154, 74), (196, 186, 104)], back=0.10),
    red=dict(l=0.115, w=0.31, shape='oval', c=[(104, 34, 22), (164, 62, 32), (212, 106, 48), (222, 156, 62)], back=0.05))
# how much lighter each kind's leaves are for the park's own low golden sun (red, green, blue, of the light itself): from the family's photos of the place
DYE = dict(poplar=(1.45, 1.55, 2.1), willow=(1.6, 1.6, 1.5), weep=(1.45, 1.65, 1.6), ash=(1.35, 1.6, 2.1), birch=(1.25, 1.35, 1.9), gold=(1.05, 1.4, 1.5), sage=(2.0, 1.9, 1.65), box=(1.2, 1.4, 1.8), lush=(1.2, 1.45, 1.8), red=(1.05, 1.5, 2.2), reed=(0.96, 1.06, 1.12))

class Sheet:
    def __init__(s, w, h): s.w, s.h = w * SS, h * SS; s.c = np.zeros((s.h, s.w, 3), 'f4'); s.a = np.zeros((s.h, s.w), 'f4')
    # everything within a box round something, in its own coordinates: t along it from its foot (0..1), q across it (both in its lengths)
    def patch(s, x, y, ang, l, pad):
        ux, uy = math.cos(ang), math.sin(ang); X = [x, x + ux * l]; Y = [y, y + uy * l]; x0, x1 = max(0, int(min(X) - pad)), min(s.w, int(max(X) + pad) + 1); y0, y1 = max(0, int(min(Y) - pad)), min(s.h, int(max(Y) + pad) + 1)
        if x1 - x0 < 1 or y1 - y0 < 1: return None
        gy, gx = np.mgrid[y0:y1, x0:x1].astype('f4'); gx += 0.5 - x; gy += 0.5 - y; return (slice(y0, y1), slice(x0, x1)), (gx * ux + gy * uy) / l, (-gx * uy + gy * ux) / l
    def lay(s, box, m, col): s.c[box] = s.c[box] * (1 - m[..., None]) + col * m[..., None]; s.a[box] = np.maximum(s.a[box], m)
    def twig(s, P, r0, r1, col):
        n = len(P) - 1
        for i in range(n):
            (x0, y0), (x1, y1) = P[i], P[i + 1]; l = math.hypot(x1 - x0, y1 - y0) + 1e-6; r = r0 + (r1 - r0) * i / n; b = s.patch(x0, y0, math.atan2(y1 - y0, x1 - x0), l, r + 2)
            if b is None: continue
            box, t, q = b; d = np.hypot(np.clip(-t, 0, None) + np.clip(t - 1, 0, None), q) * l; m = np.clip(r - d + 0.5, 0, 1); s.lay(box, m, np.array(col, 'f4') * (0.8 + 0.4 * np.clip(-q * l / r * 0.5 + 0.5, 0, 1))[..., None])
    def leaf(s, x, y, ang, l, K, rnd, tone, slim=1.0):
        w = K['w'] * slim; b = s.patch(x, y, ang, l, l * w + 5)
        if b is None: return
        box, t, q = b; T = np.clip(t, 1e-4, 1 - 1e-4); bend = rnd.uniform(-0.12, 0.12); q = q - bend * T * T
        hw = w * (1.62 * T ** 0.42 * (1 - T) ** 0.95 if K['shape'] == 'tri' else np.sin(np.pi * T ** 0.86) ** 0.85 if K['shape'] == 'oval' else np.sin(np.pi * T ** 0.8) ** 0.75)
        if K['shape'] == 'tri': hw = hw * (1 + 0.07 * np.sin(T * 60))
        # the shade it throws on what's under it
        sh = np.clip(1 - (np.abs(q + 0.045) - hw) * l / 5, 0, 1) * ((t > -0.02) & (t < 1.03)); s.c[box] *= 1 - 0.34 * sh[..., None]
        m = np.clip((hw - np.abs(q)) * l + 0.5, 0, 1) * ((t > 0) & (t < 1))
        dark, mid, light, odd = (np.array(c, 'f4') for c in K['c']); k = np.clip(tone + rnd.normal(0, 0.16), 0, 1); c = dark + (mid - dark) * min(1, k * 2) if k < 0.5 else mid + (light - mid) * (k - 0.5) * 2
        if rnd.random() < 0.09: c = c * 0.45 + odd * 0.55
        c = c * np.array([1 + rnd.normal(0, 0.05), 1, 1 + rnd.normal(0, 0.08)], 'f4')
        if rnd.random() < K['back']: c = c * 0.6 + np.array([168, 176, 150], 'f4') * 0.4 * (0.6 + 0.5 * tone)      # (the back of a leaf: paler)
        side = np.where(q > 0, 1.07, 0.91); rib = np.exp(-(q * l / 1.3) ** 2) * (1 - T); vein = 0.035 * np.sin((T * 9 - np.abs(q) / max(w, 0.02) * 1.6) * 2 * np.pi) * (l > 34); cup = 1 - 0.2 * (np.abs(q) / np.maximum(hw, 1e-3)).clip(0, 1) ** 2 + 0.10 * (T - 0.5)
        s.lay(box, m, c * (side * cup * (1 + vein) + 0.22 * rib)[..., None])
    def done(s, w, h):
        a = s.a.reshape(h, SS, w, SS).mean((1, 3)); c = (s.c * s.a[..., None]).reshape(h, SS, w, SS, 3).mean((1, 3)) / np.maximum(a, 1e-4)[..., None]; return c, a

def curve(rnd, x, y, ang, l, n, wander):
    P = [(x, y)]; turn = rnd.normal(0, wander)
    for i in range(n): ang += turn / n + rnd.normal(0, wander * 0.35); x += math.cos(ang) * l / n; y += math.sin(ang) * l / n; P.append((x, y))
    return P
# leaves up a twig, one side then the other, and one at the end
def leafy(S, rnd, P, L, K, tone, gap, spread=0.95):
    out = []; run = 0.0; side = rnd.choice((-1, 1))
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        d = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); t = (gap - run) if run else 0.0
        while t < d: f = t / d; out.append((x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, a + side * (spread + rnd.normal(0, 0.28)), L * rnd.uniform(0.72, 1.15))); side = -side; t += gap * rnd.uniform(0.75, 1.25)
        run = 1e-9 + max(0.0, gap - (t - d))
    (x0, y0), (x1, y1) = P[-2:]; out.append((x1, y1, math.atan2(y1 - y0, x1 - x0) + rnd.normal(0, 0.2), L)); return out

# one spray, growing up from the middle of the bottom
def spray(K, seed, px=512, wide=0.40, arms=11, lens=1.0, twig=(74, 60, 40)):
    rnd = np.random.default_rng(seed); S = Sheet(px, px); n = px * SS; main = curve(rnd, n * 0.5, n * 0.985, -math.pi / 2, n * 0.84, 12, 0.12); todo = []; L = K['l'] * n * lens * 0.86
    S.twig(main, n * 0.0055, n * 0.002, twig); T = [(main, 1.0)]
    for i in range(arms):
        f = 0.10 + 0.82 * (i + 0.5) / arms; j = min(11, int(f * 12)); x, y = main[j]; a = math.atan2(main[j + 1][1] - y, main[j + 1][0] - x); k = 1 if i % 2 else -1; ln = n * wide * (1.12 - 0.9 * abs(f - 0.36)) * rnd.uniform(0.85, 1.1) * (1 - 0.28 * f); P = curve(rnd, x, y, a + k * rnd.uniform(0.72, 1.12), ln, 6, 0.2); S.twig(P, n * 0.0032, n * 0.0014, twig); T.append((P, f))
    for layer in range(3):      # (the ones at the back first, and darker)
        for P, f in T:
            for x, y, a, l in leafy(S, rnd, P, L, K, 0.5, L * (0.52 if K['w'] > 0.2 else 0.36)):
                if rnd.random() < (0.85, 0.85, 0.7)[layer]: todo.append((layer, x + rnd.normal(0, L * 0.12), y + rnd.normal(0, L * 0.12), a, l))
    for layer in range(3):
        for q in [t for t in todo if t[0] == layer]: up = 1 - q[2] / n; out = min(1, math.hypot(q[1] / n - 0.5, up - 0.12) / 0.75); S.leaf(q[1], q[2], q[3], q[4] * (0.92 + 0.05 * layer), K, rnd, (0.10, 0.34, 0.58)[layer] + 0.26 * out, rnd.uniform(0.55, 1.0))
    return S.done(px, px)
# a bigger clump of it, seen from further off: rounded, ragged round the edge
def clump(K, seed, px=256, small=0.40, dense=0):
    rnd = np.random.default_rng(seed); S = Sheet(px, px); n = px * SS; L = K['l'] * n * small * (1.0 if K['w'] > 0.2 else 1.5); todo = []; dense = dense or (2300 if K['w'] > 0.2 else 3600)
    lob = [(0.5 + math.cos(i * 0.785 + 0.3) * rnd.uniform(0.22, 0.30), 0.5 + math.sin(i * 0.785 + 0.3) * rnd.uniform(0.22, 0.30), rnd.uniform(0.16, 0.22)) for i in range(8)] + [(0.5, 0.5, 0.34)] * 3
    for i in range(dense):
        cx, cy, r = lob[rnd.integers(len(lob))]; a, q = rnd.uniform(0, 6.283), math.sqrt(rnd.random()); x, y = cx + math.cos(a) * r * q, cy + math.sin(a) * r * q; z = math.sqrt(max(0, 1 - q * q)) * r + rnd.uniform(-0.05, 0.05); lit = 0.42 - 0.9 * (y - cy) + 1.1 * (z - 0.12); todo.append((z, x, y, math.atan2(y - cy - 0.06, x - cx) + rnd.normal(0, 0.7), lit))
    for z, x, y, a, lit in sorted(todo):
        S.leaf(x * n, y * n, a, L * rnd.uniform(0.7, 1.2), K, rnd, min(1, max(0, lit)), rnd.uniform(0.6, 1.0))
    return S.done(px, px)
# the weeping willow's: strands hanging from the top
def strands(K, seed, w=256, h=512, many=11, small=1.0):      # (small: a wider piece of the curtain on the one card, for seeing from further off)
    rnd = np.random.default_rng(seed); S = Sheet(w, h); W, H = w * SS, h * SS; L = K['l'] * H * small
    for i in range(many):
        x = W * (0.12 + 0.76 * (i + rnd.uniform(0.2, 0.8)) / many); ln = H * rnd.uniform(0.66, 0.985); P = curve(rnd, x, H * 0.004, math.pi / 2, ln, 14, 0.05); back = i % 3 == 0; S.twig(P, W * 0.006 * small, W * 0.003 * small, (138, 116, 40)); tone = 0.12 if back else 0.55
        for x, y, a, l in leafy(S, rnd, P, L, K, tone, L * 0.24, 0.42): S.leaf(x, y, a, (l if small == 1 else l * 1.25) * (1.05 - 0.35 * (y / H) ** 3), K, rnd, tone + 0.3 * (y / H), rnd.uniform(0.7, 1.2))
    return S.done(w, h)
# reeds: thin straw stems, long narrow blades arching off them, green at the foot, and at the top of each a feathery plume that nods over
def reeds(seed, w=256, h=512, many=5):
    rnd = np.random.default_rng(seed); S = Sheet(w, h); W, H = w * SS, h * SS; mixc = lambda a, b, t: tuple(np.array(a, 'f4') * (1 - t) + np.array(b, 'f4') * t); GR, OL, GO, PA = (84, 98, 40), (150, 134, 58), (206, 164, 88), (232, 202, 138)
    def stroke(P, r0, r1, col, k):      # (col: from its foot to its end)
        n = len(P) - 1
        for i in range(n): t = (i + 0.5) / n; c = mixc(*col, t); S.twig(P[i:i + 2], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tuple(v * k for v in c))
    def blade(x, y, side, l, up, k, foot):
        a = -math.pi / 2 + side * rnd.uniform(0.28, 0.75); P = [(x, y)]; n = 11; g = rnd.uniform(1.0, 2.1) / n
        for i in range(n):
            a += side * g * (0.35 + 1.3 * i / n); x += math.cos(a) * l / n; y += math.sin(a) * l / n
            if not 5 < x < W - 5: break
            P.append((x, y))
        if len(P) < 4: return
        gold = min(1, max(0, 1.5 * up + rnd.uniform(-0.25, 0.3))); stroke(P, W * 0.0125, W * 0.002, (mixc(GR, GO, gold * 0.8), mixc(OL, PA, gold)), k)
    jobs = []
    for i in range(many):
        x = W * (0.16 + 0.68 * (i + rnd.uniform(0.25, 0.75)) / many); top = rnd.uniform(0.0, 0.2) if i % 5 != 2 else rnd.uniform(0.18, 0.36); lean = rnd.uniform(-0.07, 0.07) * W; n = 12; P = [(x + lean * (j / n) ** 2, H * (0.998 - (0.998 - 0.17 - top) * j / n)) for j in range(n + 1)]; jobs.append((rnd.uniform(0.62, 1.0), P, 1 if rnd.random() < 0.5 + 0.35 * (0.5 - x / W) * 2 else -1, top))
    for i in range(9): x = W * rnd.uniform(0.14, 0.86); blade(x, H * 0.998, 1 if x < W / 2 else -1, H * rnd.uniform(0.4, 0.75), 0.05, rnd.uniform(0.5, 0.75), True)
    for k, P, side, top in sorted(jobs, key=lambda q: q[0]):
        for j in range(7): f = 0.10 + 0.72 * (j + rnd.uniform(0, 0.8)) / 7; q = P[min(12, int(f * 12))]; blade(*q, 1 if (j + (side > 0)) % 2 else -1, H * rnd.uniform(0.17, 0.34), f, k * rnd.uniform(0.85, 1.08), False)
        stroke(P, W * 0.0066, W * 0.0036, (mixc(GR, OL, 0.6), GO), k)
        # the plume: a stalk that bends over, and hundreds of hairs off it that hang to the one side
        x, y = P[-1]; a = math.atan2(P[-1][1] - P[-2][1], P[-1][0] - P[-2][0]); L = H * rnd.uniform(0.14, 0.20); n = 16; Q = [(x, y)]; bend = side * rnd.uniform(0.9, 1.9) / n; A = [a]
        for i in range(n): a += bend * (0.1 + 1.8 * i / n); x += math.cos(a) * L / n; y += math.sin(a) * L / n; Q.append((x, y)); A.append(a)
        hairs = [(rnd.random(), rnd.choice((-1, 1), p=(0.3, 0.7)), rnd.random()) for _ in range(330)]
        for f, sd, z in sorted(hairs, key=lambda q: q[2])[:330 if len(jobs) < 5 or top > 0.03 else 90]:
            j = min(n - 1, int(f * n)); hx, hy = Q[j]; b = A[j] + side * sd * rnd.uniform(0.06, 0.55) * (1 - 0.4 * f); l = L * (0.07 + 0.18 * math.sin(math.pi * min(1, 0.14 + f * 0.86)) ** 0.8) * rnd.uniform(0.7, 1.15); m = 4; R = [(hx, hy)]
            for i in range(m): b += (math.pi / 2 - b) * (0.05 + 0.17 * i / m) if abs(math.pi / 2 - b) < 3.2 else 0; hx += math.cos(b) * l / m; hy += math.sin(b) * l / m; R.append((hx, hy))
            c = mixc((158, 104, 62), (246, 206, 134), 0.1 + 0.9 * z); stroke(R, W * 0.0046, W * 0.0016, (tuple(v * 0.86 for v in c), c), k * (0.8 + 0.3 * z))
        stroke(Q, W * 0.004, W * 0.002, (GO, GO), k * 0.9)
    return S.done(w, h)
def bark(seed, col, kind, w=128, h=512):
    rnd = np.random.default_rng(seed); f = lambda sx, sy: np.asarray(Image.fromarray(np.pad(g := rnd.random((sy, sx)).astype('f4'), ((0, 1), (0, 1)), mode='wrap')).resize((w + w // sx, h + h // sy), Image.BICUBIC))[:h, :w]; n = f(8, 14) * 0.5 + f(16, 40) * 0.3 + f(32, 128) * 0.2
    if kind == 'birch':
        v = 0.94 - 0.10 * f(4, 40); lines = (f(6, 64) > 0.80) * (f(3, 128) > 0.35); c = np.array(col, 'f4') * v[..., None]; c = np.where((lines > 0)[..., None], np.array([62, 54, 48], 'f4'), c); scar = f(4, 12); c = c * np.where(scar > 0.86, 0.35, 1)[..., None]
    else:
        x = np.arange(w) / w; warp = f(6, 10) * 0.5; ridge = np.abs(((x[None] * 9 + warp * 2.2) % 1) - 0.5) * 2; crack = np.clip((ridge - 0.18) / 0.35, 0, 1); c = np.array(col, 'f4') * ((0.42 + 0.62 * crack) * (0.72 + 0.5 * n))[..., None]; c = c * np.where((f(9, 60) > 0.78)[..., None], 0.72, 1)
    return c, np.ones((h, w), 'f4')
# (what's see-through takes the colour of the leaves nearest to it, so no dark line round them)
def bleed(c, a):
    c, w = c * a[..., None], a.copy(); out = np.where(a[..., None] > 0.5, c / np.maximum(a, 1e-4)[..., None], 0); have = a > 0.5; r = 1; mean = c.reshape(-1, 3).sum(0) / max(1e-6, w.sum())
    cc, ww = c, w
    while r < 64 and not have.all():
        k = 2; pad = lambda q: q
        for ax in (0, 1): cc = cc + np.roll(cc, r, ax) + np.roll(cc, -r, ax); ww = ww + np.roll(ww, r, ax) + np.roll(ww, -r, ax)
        new = (~have) & (ww > 1e-3); out[new] = (cc / np.maximum(ww, 1e-6)[..., None])[new]; have |= new; s = max(1e-6, float(ww.max())); cc, ww = cc / s, ww / s; r *= 2
    out[~have] = mean; return out

if __name__ == '__main__':
    A = np.zeros((2048, 2048, 4), 'f4')
    def put(x, y, ca):
        c, a = ca; h, w = a.shape; A[y:y + h, x:x + w, :3] = bleed(c, a); A[y:y + h, x:x + w, 3] = a * 255
    at = dict(poplar=(0, 0), willow=(512, 0), ash=(1024, 0), birch=(1536, 0), gold=(0, 512), sage=(512, 512))
    for i, (k, (x, y)) in enumerate(at.items()): put(x, y, spray(LEAF[k], 20 + i, wide=dict(poplar=0.46, birch=0.46).get(k, 0.50), arms=dict(birch=14, sage=18, poplar=16).get(k, 15), twig=(96, 70, 52) if k == 'birch' else (74, 60, 40)))
    put(1024, 512, strands(LEAF['weep'], 31)); put(1280, 512, strands(LEAF['weep'], 32, many=9)); put(1792, 1024, strands(LEAF['weep'], 33, many=20, small=0.5))
    for i, (c, k) in enumerate([((112, 98, 82), 'x'), ((226, 222, 212), 'birch'), ((104, 92, 70), 'x'), ((124, 92, 68), 'x')]): put(1536 + 128 * i, 512, bark(50 + i, c, k))
    for i, k in enumerate(KINDS):
        for j in (0, 1): put(256 * i, 1024 + 256 * j, clump(LEAF[k], 70 + i * 2 + j))
    put(0, 1536, reeds(91)); put(256, 1536, reeds(97, many=4)); put(512, 1536, clump(LEAF['box'], 100, 512, 0.74, 2600)); put(1024, 1536, spray(LEAF['lush'], 101, wide=0.52, arms=15)); put(1536, 1536, spray(LEAF['red'], 102, wide=0.5, arms=16))
    lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4); gam = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - 0.055)
    def dye(k, x, y, w, h): A[y:y + h, x:x + w, :3] = gam(np.clip(lin(np.clip(A[y:y + h, x:x + w, :3], 0, 255) / 255) * np.array(DYE[k], 'f4'), 0, 1)) * 255
    [dye(k, x, y, 512, 512) for k, (x, y) in at.items()]; [dye(k, 256 * i, 1024, 256, 512) for i, k in enumerate(KINDS)]; dye('weep', 1024, 512, 512, 512); dye('weep', 1792, 1024, 256, 512); dye('reed', 0, 1536, 512, 512); [dye(k, 512 + 512 * i, 1536, 512, 512) for i, k in enumerate(('box', 'lush', 'red'))]
    Image.fromarray(np.clip(A + 0.5, 0, 255).astype('u1')).save(sys.argv[1]); print('leaves', sys.argv[1], 'covered', [round(float((A[y:y + 512, x:x + 512, 3] > 127).mean()), 2) for x, y in list(at.values()) + [(1024, 512)]], [round(float((A[1024:1280, 256 * i:256 * i + 256, 3] > 127).mean()), 2) for i in range(7)])
