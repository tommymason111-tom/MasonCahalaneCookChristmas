# fine.py car [views] [WxH] : the solid with its pictures on, worked out dot by dot (no Blender render)
from fast import *; import gt, cars; from gt import SHAPES, Body, s_of, SM, ZT, AT, YT
from scipy.ndimage import map_coordinates
def tex(png): a = np.asarray(Image.open(png).convert('RGB'), 'f4') / 255; return a
def smp(a, u, v): h, w = a.shape[:2]; return np.stack([map_coordinates(a[..., i], [(1 - v) * h - .5, u * w - .5], order=1, mode='nearest') for i in range(3)], -1)
lin = lambda c: np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def pixels(cam, B, P0, h, tx, bg):
    W, Ht = cam['s']; im, m = splat(cam, P0, P0, h, (0, 0, 0)); j, i = np.where(m); Q = im[j, i]; d = nz(np.stack([(i + .5 - cam['c'][0]) / cam['f'], -(j + .5 - cam['c'][1]) / cam['f'], -np.ones(len(i))], -1) @ cam['R'].T); t = ((Q - cam['p']) * d).sum(1) - .03; f = lambda t: B.f(cam['p'][0] + d[:, 0] * t, cam['p'][1] + d[:, 1] * t, cam['p'][2] + d[:, 2] * t)
    for _ in range(16): t = t + np.clip(f(t) * .7, -.02, .02)
    P = cam['p'] + d * t[:, None]; ok = np.abs(f(t)) < .003; j, i, P = j[ok], i[ok], P[ok]; N = B.normal(P); a = np.abs(P[:, 0]); T = B.terms(a, P[:, 1], P[:, 2]); lo, up = np.stack(T[:4]), np.stack(T[4:]); top = np.where((up.max(0) < lo.max(0)) & (P[:, 2] > .9), np.isin(up.argmax(0), (1, 2)), (lo.argmax(0) == 3) & (P[:, 1] < -.7)) & ~cars.onlamp(CAR, s_of(a, P[:, 1]), P[:, 1], P[:, 2]); u = np.where(top, a / AT, s_of(a, P[:, 1]) / SM); v = np.where(top, (P[:, 1] + YT) / (2 * YT), P[:, 2] / ZT)
    C = np.where(top[:, None], smp(tx[2], u, v), smp(tx[0], u, v)); X = np.where(top[:, None], smp(tx[3], u, v), smp(tx[1], u, v)); g = X[:, 1]; o = np.ones((Ht, W, 3)) * bg; o[j, i] = gshade(P, N, cam['p'], lin(C), g, X[:, 2]); return o
CAR = None
def go(n, names, out, W=900, Ht=500, cols=2, ph=True):
    global CAR; CAR = n; t = time.time(); sp, C = SHAPES[n](); B = Body(sp, C); V, F = B.skin(.02); P0 = np.concatenate([V, V * (-1, 1, 1)]); w, t2 = C['art'](B); tx = [tex(q) for q in (*w.done(), *t2.done())]; print('ready', round(time.time() - t, 1), flush=True); I = []
    ws, wn = wheels(sp)
    for k in names:
        if k == 'photo': c = photo(n, 1024 / CAMS[n]['size'][0])
        else: at, to = VW[k]; c = look(np.array(at, float), to, FL[k], W, Ht)
        im = pixels(c, B, P0, .02, tx, (.8, .82, .85)); I.append(srgb(im))
    if names == ['photo']: ph = Image.open(f'{REFD}/{n}.png').convert('RGB').resize(I[0].size, 3); S = Image.new('RGB', (I[0].width, I[0].height * 2)); S.paste(I[0], (0, 0)); S.paste(Image.blend(ph, I[0], .5), (0, I[0].height)); S.save(out)
    else:
        R = -(-len(I) // cols); S = Image.new('RGB', (W * cols, Ht * R)); [S.paste(i, ((k % cols) * W, (k // cols) * Ht)) for k, i in enumerate(I)]; S.save(out)
    print('done', round(time.time() - t, 1))
if __name__ == '__main__':
    a = sys.argv; go(a[1], a[2].split(','), H + f'/{a[1]}_{a[3] if len(a) > 3 else "p"}.png', *([int(q) for q in a[4].split('x')] if len(a) > 4 else []))
