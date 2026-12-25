# the left glove's picture drawn on the hand model, both ways round, small as at arm's length and big (no browser)
import sys; sys.path.insert(0, sys.argv[1]); from kit import *; import tinsel; from PIL import Image
a = HandArt(820); tinsel.hand(a); Image.fromarray((np.clip(a.col, 0, 1) ** (1) * 255).astype(np.uint8)).save(WORK + 'v_h.png'); d = np.load(WORK + 'hand_left.npz'); v, uv, lv = d['v'], d['uv'], d['lv']; T = lv.reshape(-1, 3); U = np.stack([uv[:, 0], 1 - uv[:, 1]], 1).reshape(-1, 3, 2) * 820 - 0.5
gy, gx = np.gradient(ndi.gaussian_filter(a.hgt, 0.6)); shade = 1 + 900 * (gx * -0.6 + gy * -0.6); px = np.clip(a.col * np.clip(shade, 0.5, 1.5)[..., None], 0, 1)
def view(right, up, S=760, k=3600.0):
    f = np.cross(right, up); im = np.zeros((S, S, 3)) + 0.82; z = np.full((S, S), -9.0); c = v.mean(0); q = v - c; sx, sy, sz = S / 2 + q @ right * k, S / 2 - q @ up * k, q @ f
    for t, w in zip(T, U):
        x, y = sx[t], sy[t]; x0, x1, y0, y1 = int(max(0, x.min())), int(min(S - 1, x.max() + 1)), int(max(0, y.min())), int(min(S - 1, y.max() + 1)); D = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(D) < 1e-9 or x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); A = ((y[1] - y[2]) * (X - x[2]) + (x[2] - x[1]) * (Y - y[2])) / D; B = ((y[2] - y[0]) * (X - x[2]) + (x[0] - x[2]) * (Y - y[2])) / D; C = 1 - A - B; m = (A >= -0.001) & (B >= -0.001) & (C >= -0.001); A, B, C, X, Y = A[m], B[m], C[m], X[m], Y[m]; dz = A * sz[t[0]] + B * sz[t[1]] + C * sz[t[2]]; g = dz > z[Y, X]; X, Y, A, B, C = X[g], Y[g], A[g], B[g], C[g]; z[Y, X] = dz[g]; p = A[:, None] * w[0] + B[:, None] * w[1] + C[:, None] * w[2]; n = np.cross(v[t[1]] - v[t[0]], v[t[2]] - v[t[0]]); l = 0.45 + 0.55 * abs(unit(n) @ unit(f + up * 0.4)); im[Y, X] = np.stack([ndi.map_coordinates(px[..., j], [p[:, 1], p[:, 0]], order=1, mode='nearest') for j in range(3)], -1) * l
    return Image.fromarray((np.clip(im, 0, 1) ** 0.85 * 255).astype(np.uint8))
b = view(np.array([0, 1., 0]), np.array([0, 0, -1.])); p = view(np.array([0, -1., 0]), np.array([0, 0, -1.])); o = Image.new('RGB', (1520, 960), '#d2d2d2'); o.paste(b, (0, 0)); o.paste(p, (760, 0)); [o.paste(q.resize((190, 190), Image.LANCZOS), (100 + i * 760, 765)) for i, q in enumerate((b, p))]; o.save(WORK + 'v_a.png')
