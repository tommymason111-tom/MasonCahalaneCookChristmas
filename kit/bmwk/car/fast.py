# fast.py car [views] : a quick look at the bare solid (no Blender render): splats the fine skin, shaded the way the game shades its things
import sys, os, json, time
sys.path.insert(0, '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/bmw/tools/things')
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); CAMS = json.load(open(H + '/cams.json')); REFD = os.environ['THINGS_REF']
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def room(r, g):
    """the game's room (js/things.js), r in Blender's axes"""
    r = np.stack([r[..., 0], r[..., 2], -r[..., 1]], -1); b = (0.85 * (1 - g) + 0.035 * g)[..., None]; soft = 1 / (1 + b * 7); y = r[..., 1:2]
    c = np.array([.33, .27, .22]) + (np.array([1, .97, .92]) - np.array([.33, .27, .22])) * sst(-0.12 - b, 0.3 + b, y); c = c * (1 - 0.3 * np.exp(-y * y / (0.03 + b * b)))
    def bx(d, h, bb):
        d = nz(np.array(d, float)); t = nz(np.array([d[2], 0, -d[0]])); u = np.cross(d, t); k = (r @ d)[..., None]; p = np.abs(np.stack([r @ t, r @ u], -1)) / np.maximum(k, .05); h = np.array(h); e = sst(0, 1, 1 - np.clip((p - np.maximum(h - bb, 0)) / np.maximum(h + bb - np.maximum(h - bb, 0), 1e-6), 0, 1)); return np.where(k > 0, e[..., :1] * e[..., 1:], 0)
    c = c + np.array([.93, 1, 1.1]) * 7 * soft * (bx((.62, .32, .72), (.26, .36), b * .6 + .02) + .8 * bx((-.78, .3, -.5), (.22, .34), b * .6 + .02)); return c
def gshade(P, N, eye, col, gl, metal=None):
    """what the game would show there: soft sky light and a low sun, and the room in it"""
    v = nz(eye - P); N = np.where((N * v).sum(-1, keepdims=True) < 0, -N, N); sun = nz(np.array([-.45, -.6, .75])); L = 0.55 + 0.25 * N[..., 2:3] + 0.75 * np.maximum(N @ sun, 0)[..., None]; L = L * .85; r = 2 * (N * v).sum(-1, keepdims=True) * N - v; F = np.clip(1 - (N * v).sum(-1), 0, 1) ** 5; m = np.zeros(len(P)) if metal is None else metal
    E = room(r, gl) * L; o = col * L; d = o * (1 - 0.3 * F * gl)[:, None] + E * ((.045 + .6 * F * gl) * gl * gl)[:, None]; c = col * E * 1.12 + E * .35 * F[:, None]; return d * (1 - m[:, None]) + c * m[:, None]
def look(at, to, f, W, Ht, cx=None, cy=None, up=(0, 0, 1)):
    fw = nz(np.array(to, float) - at); r = nz(np.cross(fw, up)); u = np.cross(r, fw); return dict(p=np.array(at, float), R=np.stack([r, u, -fw], 1), f=f * W, c=(cx or W / 2, cy or Ht / 2), s=(W, Ht))
def photo(n, k=1.0):
    from scipy.spatial.transform import Rotation as Ro
    d = CAMS[n]; p = np.array(d['p']); W, Ht = d['size']; return dict(p=p[:3], R=Ro.from_rotvec(p[3:6]).as_matrix(), f=p[6] * k, c=(p[7] * k, p[8] * k), s=(int(W * k), int(Ht * k)))
def draw(cam, P, N, col, gl, metal, h, bg=(.80, .82, .85)):
    k = ((cam['p'] - P) * N).sum(1) > 0; return splat(cam, P[k], gshade(P[k], N[k], cam['p'], col[k], gl[k], None if metal is None else metal[k]), h, bg)
def splat(cam, P, C, h, bg=(.80, .82, .85)):
    W, Ht = cam['s']; q = (P - cam['p']) @ cam['R']; z = -q[:, 2]; x = cam['c'][0] + cam['f'] * q[:, 0] / z; y = cam['c'][1] - cam['f'] * q[:, 1] / z; r = max(1, int(np.ceil(h * cam['f'] / np.percentile(z, 5) * 0.9))); I = []; Zs = []; K = []
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            i = np.floor(x + dx * .8).astype(int); j = np.floor(y + dy * .8).astype(int); ok = (i >= 0) & (i < W) & (j >= 0) & (j < Ht); I.append((j * W + i)[ok]); Zs.append(z[ok] + 0.0008 * (dx * dx + dy * dy)); K.append(np.where(ok)[0])
    I = np.concatenate(I); Zs = np.concatenate(Zs); K = np.concatenate(K); zb = np.full(Ht * W, 1e9); np.minimum.at(zb, I, Zs); w = zb[I] == Zs; im = np.ones((Ht * W, 3)) * bg; im[I[w]] = C[K[w]]; m = zb < 1e8; return im.reshape(Ht, W, 3), m.reshape(Ht, W)
def srgb(a): a = np.clip(a, 0, 1); return Image.fromarray((np.where(a < .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055) * 255 + .5).astype('u1'))
VW = dict(face=((-1.9,-5.2,1.15),(-.3,-2.3,.65)), rear=((-2.0,5.4,1.35),(-.2,2.3,.8)), side=((-16, 0, .8), (0, 0, .75)), front=((0, -16, .9), (0, 0, .75)), back=((0, 16, .9), (0, 0, .75)), q1=((-6.6, -9.6, 1.7), (0, -.05, .70)), q2=((-6.6, 9.2, 2.3), (0, .1, .73)), q3=((5.0, -10, 1.2), (0, -.1, .73)), top=((-0.5, 0, 16), (0, 0, .8)), flank=((-5, -.6, 1.3), (0, 0, .7)))
FL = dict(face=1.8, rear=1.8, side=2.95, top=2.95, front=5.6, back=5.6, q1=2.15, q2=2.15, q3=2.15, flank=1.0)
def views(P, N, col, gl, h, names, out, W=640, Ht=360, cols=2, metal=None):
    I = []
    for n in names:
        at, to = VW[n]; c = look(np.array(at, float), to, FL[n], W, Ht); im, _ = draw(c, P, N, col, gl, metal, h); I.append(srgb(im))
    R = -(-len(I) // cols); S = Image.new('RGB', (W * cols, Ht * R)); [S.paste(i, ((k % cols) * W, (k // cols) * Ht)) for k, i in enumerate(I)]; S.save(out)
def over(n, P, N, col, gl, h, out, k=None, metal=None):
    W, Ht = CAMS[n]['size']; k = k or 1024 / W; c = photo(n, k); im, m = draw(c, P, N, col, gl, metal, h, (1, 1, 1)); im = srgb(im); ph = Image.open(f'{REFD}/{n}.png').convert('RGB').resize(im.size, 3)
    from scipy.ndimage import binary_erosion
    e = m & ~binary_erosion(m, iterations=1); a = np.array(Image.blend(ph, im, .35)); a[e] = (255, 0, 0); S = Image.new('RGB', (im.width, im.height * 2)); S.paste(im, (0, 0)); S.paste(Image.fromarray(a), (0, im.height)); S.save(out)
def wheels(sp, h=0.012):
    """plain black wheels, to see the stance"""
    P, N = [], []; r, w = sp['wheel_r'], sp['wheel_w']
    for sx in (-1, 1):
        for y in sp['axle']:
            a = np.arange(0, 2 * np.pi, h / r); X = np.arange(-w / 2, w / 2, h); A, X = np.meshgrid(a, X); P.append(np.stack([sx * sp['track'] + X, y + np.cos(A) * r, r + np.sin(A) * r], -1).reshape(-1, 3)); N.append(np.stack([X * 0, np.cos(A), np.sin(A)], -1).reshape(-1, 3))
            g = np.arange(-r, r, h); Y, Z = np.meshgrid(g, g); k = Y ** 2 + Z ** 2 < r * r
            for s2 in (-1, 1): P.append(np.stack([np.full(k.sum(), sx * sp['track'] + s2 * w / 2), y + Y[k], r + Z[k]], -1)); N.append(np.tile([s2, 0, 0.], (k.sum(), 1)))
    return np.concatenate(P), np.concatenate(N)
if __name__ == '__main__':
    t = time.time(); import gt; from gt import SHAPES, Body
    n = sys.argv[1]; sp, C = SHAPES[n](); B = Body(sp, C); h = 0.01; V, F = B.skin(h); print('skin', len(V), len(F), round(time.time() - t, 1), flush=True); N = B.normal(V); print('normals', round(time.time() - t, 1), flush=True); P = np.concatenate([V, V * (-1, 1, 1)]); N = np.concatenate([N, N * (-1, 1, 1)]); w, wn = wheels(sp); K = np.concatenate([np.tile([.30, .32, .36], (len(P), 1)), np.tile([.012, .012, .012], (len(w), 1))]); g = np.concatenate([np.full(len(P), .9), np.full(len(w), .2)]); P = np.concatenate([P, w]); N = np.concatenate([N, wn])
    views(P, N, K, g, h, (sys.argv[2].split(',') if len(sys.argv) > 2 else ['side', 'q1', 'front', 'back', 'q2', 'q3']), H + f'/{n}_f.png'); over(n, P, N, K, g, h, H + f'/{n}_o.png'); print('done', round(time.time() - t, 1), 'x', V[:, 0].max().round(3), 'y', V[:, 1].min().round(3), V[:, 1].max().round(3), 'z', V[:, 2].min().round(3), V[:, 2].max().round(3))
