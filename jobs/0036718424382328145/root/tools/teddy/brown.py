# TEDDY'S BROWNING: the rusty tear marks white poodles get under their eyes, and the warm brown on the bottoms of his feet, painted into his picture.
#   brown.py <folder with maps.npz> <his picture as it was, 4096 x 2048 (png)> <out.png>      (python with numpy and pillow. brownmap.py makes maps.npz: where on him every dot of the picture is)
# Everything's found from where the dots are ON HIM (metres, as he stands in the game), not from the picture. It only ever darkens and warms what's
# there, so his own curls and creases still show through it.
import sys, numpy as np
from PIL import Image, ImageFilter
D, SRC, OUT = sys.argv[1:4]; M = np.load(D + '/maps.npz'); pos, nor, hit, con = M['pos'], M['nor'], M['hit'], M['con']; pic = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32) / 255; ink = np.zeros(hit.shape, np.float32)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); rs = np.random.RandomState(24); G = rs.rand(64, 64, 64).astype(np.float32)
def noise(p, f):      # soft lumps, f of them to a metre each way (three numbers, or one)
    q = p * np.float32(f) + 17.3; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); r = 0
    for k in range(8): o = np.array([k & 1, k >> 1 & 1, k >> 2]); j = (i + o) & 63; w = np.where(o, t, 1 - t).prod(-1); r = r + w * G[j[..., 0], j[..., 1], j[..., 2]]
    return r
# the fur's own light and dark (a crease holds more of it)
lum = Image.fromarray((pic @ np.float32([.3, .59, .11]) * 255).astype(np.uint8)); on = Image.fromarray(((hit > 0) * 255).astype(np.uint8))
def soften(r): g = lambda a: np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(r)), np.float32); return g(np.where(hit > 0, np.asarray(lum), 0).astype(np.uint8)) / np.maximum(g(np.asarray(on)), 8)      # (only what's on him: not what's round the edges of each piece)
hp = (np.asarray(lum, np.float32) / 255 - soften(9)) * (hit > 0)

# ---- under his eyes: from the inner corner of each, down the crease beside his nose. Points on him, and how wide and how strong it is there
TEARS = [      # which side (his left is 1), the points, how wide, how strong: down the crease, the side of his nose, under the lid, on to his cheek
    (1, [[0.0178, 0.4144, 0.3292], [0.0195, 0.4095, 0.3284], [0.0232, 0.4035, 0.3281], [0.0267, 0.3978, 0.3279], [0.032, 0.3931, 0.3292], [0.0375, 0.3886, 0.3314], [0.0429, 0.3843, 0.3338]], (0.0026, 0.0044, 0.0056, 0.0058, 0.0056, 0.005, 0.004), (0.94, 0.88, 0.76, 0.58, 0.36, 0.17, 0)),
    (1, [[0.0196, 0.4119, 0.3394], [0.0223, 0.4074, 0.339], [0.0243, 0.4043, 0.3413], [0.0275, 0.401, 0.3468], [0.0321, 0.3975, 0.351]], (0.0026, 0.0040, 0.0046, 0.0042, 0.003), (0.26, 0.40, 0.36, 0.18, 0)),
    (1, [[0.0214, 0.4111, 0.3274], [0.0246, 0.4108, 0.3265], [0.0279, 0.4096, 0.3252], [0.0311, 0.4082, 0.3233]], (0.0024, 0.0026, 0.0028, 0.0026), (0.8, 0.62, 0.34, 0)),
    (1, [[0.0246, 0.4076, 0.3266], [0.0279, 0.4023, 0.3255], [0.0314, 0.3965, 0.3241], [0.0345, 0.3915, 0.3245]], (0.004, 0.0052, 0.005, 0.004), (0.5, 0.46, 0.26, 0)),
    (-1, [[-0.0146, 0.4142, 0.3304], [-0.0158, 0.4082, 0.3291], [-0.019, 0.4027, 0.3295], [-0.0231, 0.3977, 0.3302], [-0.0287, 0.3939, 0.3322], [-0.0333, 0.3891, 0.3332]], (0.0026, 0.0046, 0.0062, 0.0062, 0.0056, 0.005), (0.92, 0.84, 0.68, 0.44, 0.2, 0)),
    (-1, [[-0.0169, 0.4127, 0.3403], [-0.0181, 0.4081, 0.3391], [-0.0206, 0.4047, 0.3427], [-0.0234, 0.4021, 0.3475]], (0.0026, 0.0040, 0.0042, 0.003), (0.20, 0.34, 0.22, 0)),
    (-1, [[-0.0186, 0.412, 0.327], [-0.0214, 0.4115, 0.3266], [-0.0246, 0.4107, 0.3254], [-0.0275, 0.41, 0.3238]], (0.0024, 0.0028, 0.0026, 0.0024), (0.8, 0.58, 0.27, 0)),
    (-1, [[-0.0225, 0.4076, 0.3264], [-0.0251, 0.4023, 0.3255], [-0.0277, 0.397, 0.3245]], (0.004, 0.0048, 0.004), (0.46, 0.36, 0))]
for no, (side, at_, wide, how) in enumerate(TEARS):
    Q = np.float32(at_); m = (hit > 0) & (pos[..., 1] > .3) & (pos[..., 0] * side > -.004); p = pos[m]; best = np.full(len(p), 1e9, np.float32); al = np.zeros(len(p), np.float32); wd = al.copy(); st = al.copy(); at = 0.
    for i in range(len(Q) - 1):
        a, b = Q[i], Q[i + 1]; ab = b - a; L = np.linalg.norm(ab); t = np.clip((p - a) @ ab / L ** 2, 0, 1); d = np.linalg.norm(p - a - t[:, None] * ab, axis=1); n = d < best; best[n] = d[n]; al[n] = at + t[n] * L; wd[n] = wide[i] + (wide[i + 1] - wide[i]) * t[n]; st[n] = how[i] + (how[i + 1] - how[i]) * t[n]; at += L
    # it follows the fur: thin wisps running along it, a ragged edge, and a bit more of it in the creases
    q = np.stack([al * .16, best * np.where(nor[m][:, 0] * side > .2, 1, -1), best * 0 + no * .37], 1); wisp = noise(q, 1100) * .5 + noise(q, 2600) * .5; lump = noise(p, 260); r = best / (wd * (1 + (lump - .5) * .8 + (wisp - .5) * .22)); g = st * np.exp(-r ** 1.6 * .9)
    v = np.clip(g * (1 + (wisp - .5) * .55) - hp[m] * 2.2 * st * np.exp(-r), 0, 1) * ss(.008, .05, g); ink[m] = 1 - (1 - ink[m]) * (1 - v)
ink = np.minimum(ink, .96)
# ---- the bottoms of his feet: the soles and the edge just above them, most between his toes, gone a couple of centimetres up
m = (hit > 0) & (pos[..., 1] < .06); p = pos[m]; n = nor[m]; y = p[:, 1]; h = y + (noise(p, 150) - .5) * .009 + (noise(p * [1, .3, 1], 520) - .5) * .006; up = 1 - ss(.001, .0215, h); under = ss(.15, .85, -n[:, 1]) * (1 - ss(.016, .034, h)); c = np.clip(con[m] * (1 - ss(.014, .027, h)), 0, 1)
f = np.clip(up ** 1.2 * .58 + under * .62 + c * up ** .5 * .42, 0, 1) * (.86 + .3 * (noise(p, 330) - .5) + .2 * (noise(p, 900) - .5)) - hp[m] * 1.6 * ss(.05, .4, up); ink[m] = np.maximum(ink[m], np.clip(f, 0, .97)); foot = np.zeros_like(ink); foot[m] = 1
TEAR, SOLE = np.float32([.625, .435, .32]), np.float32([.665, .495, .36])      # (what it turns white fur to, at its strongest)
k = np.where(foot[..., None] > 0, SOLE, TEAR) ** ink[..., None]; out = pic * k
# his pads: they were a greeny black. Still dark, but the warm brown-black of real ones
l = pic @ np.float32([.3, .59, .11]); dk = foot * (1 - ss(.24, .50, l)) * (1 - ss(.020, .034, pos[..., 1])); soft = soften(7); a, b = np.percentile(soft[dk > .8], [4, 97]); t = np.zeros_like(l); t[m] = np.clip(np.clip((soft[m] - a) / (b - a), 0, 1) ** 1.15 * .9 + c * .3 + (noise(p, 420) - .5) * .16, 0, 1)
pad = np.float32([.205, .150, .118]) * (1 - t[..., None]) + np.float32([.50, .352, .245]) * t[..., None] + (l - soft)[..., None] * .7; out = out * (1 - dk[..., None]) + np.clip(pad, 0, 1) * dk[..., None]; print('sole, dark to light', a, b)
ink = np.maximum(ink, dk); out = np.where(ink[..., None] > .004, out, pic); o = (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)
# (just past the edges of each piece of the picture: the same again, so the small copies of it don't bring the white back in)
done = hit > 0; near = (np.asarray(Image.fromarray((done * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0)
src = np.asarray(Image.open(SRC).convert('RGB')); ratio = np.where(done[..., None], (o + 1.) / (src + 1.), 1).astype(np.float32); have = done.copy()
free = M['free'] > 0
for _ in range(14):
    s = np.zeros_like(ratio); c2 = np.zeros(have.shape, np.float32)
    for ax, by in ((0, 1), (0, -1), (1, 1), (1, -1)): hv = np.roll(have, by, ax); s += np.roll(ratio, by, ax) * hv[..., None]; c2 += hv
    g = (c2 > 0) & ~have & free; ratio[g] = s[g] / c2[g][:, None]; have |= g
ex = have & ~done; o = o.copy(); o[ex] = np.clip((src[ex] + 1.) * ratio[ex] - 1, 0, 255).astype(np.uint8)
Image.fromarray(o).save(OUT); print('dots changed', int((o != src).any(-1).sum()), 'of', o.shape[0] * o.shape[1])
