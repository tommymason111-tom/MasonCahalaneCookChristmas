# look.py out.jpg WORK car view[,view...] [w h] [cols] : a finished car as the game would show it (near enough), wheels on, in a moment
import sys, os, json, math; S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; os.environ['THINGS_WORK'] = sys.argv[2]
sys.path.insert(0, S + '/t/title/tools/things'); import numpy as np; from PIL import Image; from autokit import Rays, nz, lin, map_coordinates; from carspec import CARS
V = dict(door=((-2.6, 1.55, -1.4), (0, .75, .15), 46), doorr=((2.7, 1.55, -.3), (0, .7, -.5), 46), boot=((1.0, 1.65, -4.1), (0, .85, -1.7), 36), boottop=((1.3, 1.9, -3.7), (0, 1.55, -2.0), 34), bontop=((-1.3, 1.75, 3.2), (0, 1.35, 1.2), 34), engine=((-.9, 1.75, 4.0), (0, .8, 1.6), 38), f34=((-2.9, 1.45, 5.0), (0, .62, .35), 38), f34r=((2.9, 1.45, 5.0), (0, .62, .35), 38), side=((7.4, 1.05, 0), (0, .72, 0), 40), r34=((3.1, 1.6, -5.0), (0, .66, -.35), 38), front=((0, 1.05, 6.6), (0, .72, 0), 26), rear=((0, 1.2, -6.6), (0, .75, 0), 26), top=((2.6, 4.6, 3.6), (0, .7, 0), 40), lamp=((-1.25, .95, 3.35), (-.62, .66, 1.95), 34), grille=((.35, .95, 3.9), (0, .6, 2.1), 34), wheel=((-2.4, .55, 1.95), (-.8, .34, 1.4), 34), tail=((1.35, 1.15, -3.3), (.6, .85, -2.0), 34), mirror=((-1.7, 1.35, 1.95), (-.85, 1.05, .75), 34), handle=((-2.2, 1.2, .35), (-.8, .95, -.35), 34), low=((3.6, .5, 5.2), (0, .6, .3), 34), roof=((2.2, 2.6, -1.6), (0, 1.35, .1), 40), cover=((0, 1.0, -3.6), (0, .8, -2), 40), let=((-.7, 1.2, -3.0), (-.45, 1.0, -2.2), 26), corner=((1.9, 1.5, -2.9), (.72, 1.0, -1.85), 26), nose=((-.35, 1.2, 3.3), (-.2, .72, 2.2), 30), wheelz=((-1.9, .5, 1.75), (-.85, .34, 1.4), 30), tyre=((-1.5, .7, 2.6), (-.85, .34, 1.4), 30), spike=((-1.7, .35, 3.0), (-.9, .3, 1.9), 26), rc=((1.5, 1.7, -2.6), (.75, 1.08, -1.95), 24), screen=((-1.2, 2.0, 2.6), (0, 1.15, .8), 34))
def load(w, id):
    D = dict(np.load(f'{w}/out/{id}.npz')); mv = json.loads(str(D['meta'])).get('moves', {}) if 'meta' in D else {}
    for q in filter(None, os.environ.get('OPEN', '').split(',')):
        k, f = q.split(':'); m = mv.get(k)
        if not m: continue
        from scipy.spatial.transform import Rotation as Ro
        R = Ro.from_rotvec(np.array(m['ax']) / np.linalg.norm(m['ax']) * math.radians(m['to'] * float(f))).as_matrix(); at = np.array(m['at'])
        for a, b in (('v', 'r'), ('gv', 'g')):
            if b in m: i, n = m[b]; V = D[a]; V[i:i + n, :3] = (V[i:i + n, :3] - at) @ R.T + at; V[i:i + n, 3:6] = V[i:i + n, 3:6] @ R.T
    return D, np.asarray(Image.open(f'{w}/out/{id}_c.png').convert('RGB'), 'f4') / 255, np.asarray(Image.open(f'{w}/out/{id}_n.png').convert('RGB'), 'f4') / 255
def sky(r, g):
    b = (.7 + (.05 - .7) * g)[:, None]; y = r[:, 1:2]; st = lambda a, c, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (c - a), 0, 1)); hi = np.array([1.9, 1.95, 2.0]) + (np.array([.95, 1.12, 1.42]) - np.array([1.9, 1.95, 2.0])) * st(.05, .75, y); c = np.array([.15, .15, .155]) + (hi - np.array([.15, .15, .155])) * st(-.05 - b, .12 + b, y); s = np.maximum(0, r @ nz(np.array([.45, .72, .53])))[:, None]; return c + np.array([1.5, 1.42, 1.25]) * s ** 14
SKYF = os.environ.get('SKY', S + '/cars2/tools/sky.py') or None
if SKYF: exec(open(SKYF).read())
aces = lambda c: (lambda v: np.clip(np.stack([v @ np.array(m) for m in ((1.60475, -.53108, -.07367), (-.10208, 1.10813, -.00605), (-.00327, -.07276, 1.07602))], -1), 0, 1))((lambda v: (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081))(np.stack([(c / .6) @ np.array(m) for m in ((.59719, .35458, .04823), (.07600, .90834, .01566), (.02840, .13383, .83777))], -1)))
def render(w, car, view, W, H, wheels=True, parts=(), mid=False):
    obs = [load(w, car)]; mats = [(np.eye(3), np.zeros(3))]; c = CARS.get(car.split('-')[0]); T, NN, UV, O, G = [], [], [], [], []
    def put(D, k, R=np.eye(3), t=np.zeros(3)): v, i = D[0]['v'], D[0]['i'].reshape(-1, 3); T.append((v[:, :3] @ R.T + t)[i]); NN.append((v[:, 3:6] @ R.T)[i]); UV.append(v[:, 6:8][i]); O.append(np.full(len(i), k))
    put(obs[0], 0)
    if 'gv' in obs[0][0]: g, j = obs[0][0]['gv'], obs[0][0]['gi'].reshape(-1, 3); G.append((g[:, :3][j], g[:, 3:6][j], g[:, 6:10][j]))
    n = 1
    if wheels and c and os.path.exists(f'{w}/out/{car}-wheel.npz') and '-' not in car:
        q = load(w, car + '-wheel'); obs.append(q); v = q[0]['v'][:, :3]; mid_ = (v.min(0) + v.max(0)) / 2
        for y in c['axle']:
            for sg in (-1, 1): R = np.eye(3) if sg < 0 else np.diag([-1., 1, -1]); put(q, n, R, np.array([sg * c['track'], c['wheel_r'], -y]) - R @ mid_)
        n += 1
    for p in parts:
        q = load(p[0], p[1]); obs.append(q); put(q, n); n += 1
    T, NN, UV, O = (np.concatenate(a) for a in (T, NN, UV, O)); fl = np.array([[[-30, 0, -30], [30, 0, 30], [30, 0, -30]], [[-30, 0, -30], [-30, 0, 30], [30, 0, 30]]], float); Ry = Rays(np.concatenate([T, fl])); L = c['L'] / 2 if c else 1
    CAM = None
    if isinstance(view, str) and view.startswith('@'): CAM = json.load(open(view[1:] if '/' in view else f'{S}/cars2/tmp/cam_{view[1:]}.json')); view = 'f34'
    p, a, f = [np.array(q, float) if not np.isscalar(q) else q for q in V[view]] if isinstance(view, str) else [np.array(q, float) if not np.isscalar(q) else q for q in view]
    if isinstance(view, str) and view not in ('side', 'top', 'mirror', 'handle', 'roof', 'low', 'wheel', 'wheelz', 'tyre', 'screen'): p[2] += np.sign(p[2]) * (L - 2.2); a[2] += np.sign(a[2]) * (L - 2.2) if abs(a[2]) > .9 else 0
    if view in ('wheel', 'wheelz', 'tyre') and c: p[2] += -c['axle'][0] - 1.4; a[2] = -c['axle'][0]
    fw = nz(a - p); rt = nz(np.cross(fw, [0, 1, 0])); up = np.cross(rt, fw); ss = 2; w2, h2 = W * ss, H * ss; k = math.tan(math.radians(f / 2)); X, Y = np.meshgrid((np.arange(w2) + .5) / w2 * 2 - 1, 1 - (np.arange(h2) + .5) / h2 * 2); D = nz(fw + rt * (X * k * W / H)[..., None] + up * (Y * k)[..., None]).reshape(-1, 3)
    if CAM:
        from scipy.spatial.transform import Rotation as Ro
        q = np.array(CAM['p']); sc = CAM['size'][0] / w2; R_ = Ro.from_rotvec(q[3:6]).as_matrix(); Y_, X_ = np.mgrid[0:h2, 0:w2]; d = np.stack([((X_ + .5) * sc - q[7]) / q[6], -((Y_ + .5) * sc - q[8]) / q[6], -np.ones(X_.shape)], -1) @ R_.T; D = nz(d[..., [0, 2, 1]] * (1, 1, -1)).reshape(-1, 3); p = q[[0, 2, 1]] * (1, 1, -1); k = CAM['size'][1] / 2 / q[6]
    P0 = np.tile(p, (len(D), 1)); t, i, uv = Ry.shoot(P0, D); im = np.zeros((len(D), 3)); im[:] = np.array([.62, .74, .9]) * (.9 + .5 * np.clip(1 - D[:, 1:2] * 2.2, 0, 1)); sun = nz(np.array([-.45, .72, .53])); nF = len(T)
    if view == 'side_dark': pass
    def lit(P, N, n_): sh, j, _ = Ry.shoot(P + n_ * .004, np.tile(sun, (len(P), 1))); return ((np.array([1, .94, .86]) * .42 + np.array([.68, .77, .87]) * 1.45 * (.5 + .5 * N[:, 1:2]) + .32 * 1.45 * (.5 - .5 * N[:, 1:2])) + np.array([1, .72, .47]) ** .5 * 2.4 * (np.clip((N * sun).sum(1), 0, 1) * (j < 0))[:, None]) / math.pi
    m = np.flatnonzero(i >= nF); P = P0[m] + D[m] * t[m][:, None]; s = np.zeros((len(m), 3)); s[:, 1] = 1; e = lit(P, s, s); d = np.maximum(np.abs(P[:, 0]) - .85, np.abs(P[:, 2]) - L + .1); o = np.clip((d + .12) / .5, 0, 1); im[m] = np.array([.13, .13, .135]) * e * (.25 + .75 * o * o * (3 - 2 * o))[:, None]; fade = np.clip((t[m] - 12) / 18, 0, 1)[:, None]; im[m] = im[m] * (1 - fade) + np.array([.62, .74, .9]) * 1.3 * fade
    m = np.flatnonzero((i >= 0) & (i < nF)); ix = i[m]; b = np.c_[1 - uv[m].sum(1), uv[m]]; P = P0[m] + D[m] * t[m][:, None]; N = nz((NN[ix] * b[..., None]).sum(1)); u = (UV[ix] * b[..., None]).sum(1); g_ = nz(np.cross(T[ix, 1] - T[ix, 0], T[ix, 2] - T[ix, 0])); back = (g_ * D[m]).sum(1) > 0; col = np.zeros((len(m), 3)); nn = np.zeros((len(m), 3)); px = t[m] * k * 2 / h2
    for q in range(n):
        z = np.flatnonzero(O[ix] == q)
        if len(z):
            for A, B in ((obs[q][1], col), (obs[q][2], nn)): B[z] = np.stack([map_coordinates(A[..., c_], [u[z, 1] * A.shape[0] - .5, u[z, 0] * A.shape[1] - .5], order=1, mode='nearest') for c_ in range(3)], 1)
    e1, e2 = T[ix, 1] - T[ix, 0], T[ix, 2] - T[ix, 0]; a1, a2 = UV[ix, 1] - UV[ix, 0], UV[ix, 2] - UV[ix, 0]; r = a1[:, 0] * a2[:, 1] - a2[:, 0] * a1[:, 1]; r = np.where(np.abs(r) < 1e-14, 1e-14, r)[:, None]; Tn = (e1 * a2[:, 1:] - e2 * a1[:, 1:]) / r; Bt = (e2 * a1[:, :1] - e1 * a2[:, :1]) / r; Tn = nz(Tn - N * (Tn * N).sum(1, keepdims=True)); Bt = nz(Bt - N * (Bt * N).sum(1, keepdims=True)); x, y = nn[:, :1] * 2 - 1, nn[:, 1:2] * 2 - 1; Nm = nz(Tn * x + Bt * y + N * np.sqrt(np.clip(1 - x * x - y * y, 0, 1))); fl_ = np.where(back, -1, 1)[:, None]; N, Nm = N * fl_, Nm * fl_
    M = (nn[:, 2] >= .5) * 1.; ro = np.clip((nn[:, 2] - .55 * M) / .45, 0, 1); alb = lin(col); alb[back] = .012; E = lit(P, Nm, g_ * fl_); Lt = (E @ np.array([.3, .5, .2]))[:, None]; mix = np.where(M > .5, 1, .08 + .92 * np.clip((np.hypot(x, y)[:, 0] - .12) / .28, 0, 1))[:, None]; fl = np.clip((nn[:, 2] - .453) / .015, 0, 1)[:, None] * (1 - M[:, None]); Sn = nz(N * (1 - mix) + Nm * mix); Vw = -D[m]; R = nz(D[m] - 2 * (D[m] * Sn).sum(1, keepdims=True) * Sn); F = ((1 - np.clip((Sn * Vw).sum(1), 0, 1)) ** 5)[:, None]; env = sky(R, ro) * Lt; G_ = ro[:, None]; o_ = alb * E; o_ = o_ * (1 + fl * (.55 * (Nm * Vw).sum(1, keepdims=True) - .35)) + fl * .30 * alb * sky(R, 0 * ro + .35) * Lt; o_ = np.where(M[:, None] > .5, alb * env * 1.12 + env * .35 * F, o_ * (1 - .3 * F * G_) + env * (.07 + .6 * F * G_) * G_ * G_); im[m] = o_
    if G and not os.environ.get('NOGLASS'):
        Tg, Ng, Cg = G[0]; Rg = Rays(Tg); lay = []; t0 = np.zeros(len(D)); act = np.arange(len(D))
        for _ in range(4):
            tg, ig, ug = Rg.shoot(P0[act] + D[act] * t0[act][:, None], D[act]); ok = (ig >= 0) & (tg + t0[act] < t[act] - 1e-5); act = act[ok]
            if not len(act): break
            tg, ig, ug = tg[ok], ig[ok], ug[ok]; b = np.c_[1 - ug.sum(1), ug]; N = nz((Ng[ig] * b[..., None]).sum(1)); N = N * np.where((N * D[act]).sum(1) > 0, -1, 1)[:, None]; C = (Cg[ig] * b[..., None]).sum(1); t0[act] += tg + 1e-4; P = P0[act] + D[act] * t0[act][:, None]; E = lit(P, N, N); Lt = (E @ np.array([.3, .5, .2]))[:, None]; R = D[act] - 2 * (D[act] * N).sum(1, keepdims=True) * N; F = ((1 - np.clip(-(N * D[act]).sum(1), 0, 1)) ** 5)[:, None]; A = C[:, 3:]; o_ = C[:, :3] * E * A + sky(R, np.full(len(R), .96)) * Lt * (.05 + .75 * F); lay.append((act.copy(), o_, np.clip(A + .45 * F, 0, 1)))
        for act, o_, A in lay[::-1]: im[act] = im[act] * (1 - A) + o_
    im = aces(im.reshape(h2, w2, 3) * 1.05); im = np.where(im <= .0031308, im * 12.92, 1.055 * np.maximum(im, 0) ** (1 / 2.4) - .055); return Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('u1')).resize((W, H), Image.BOX)
if __name__ == '__main__':
    out, w, car, vs = sys.argv[1:5]; W, H = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (640, 427); vs = vs.split(','); n = int(sys.argv[7]) if len(sys.argv) > 7 else min(3, len(vs)); im = Image.new('RGB', (W * n, H * -(-len(vs) // n)))
    for i, v in enumerate(vs): im.paste(render(w, car, v, W, H, parts=[(w, car + '-in')] if os.environ.get('IN') else ()), (i % n * W, i // n * H))
    im.save(out, quality=92)
