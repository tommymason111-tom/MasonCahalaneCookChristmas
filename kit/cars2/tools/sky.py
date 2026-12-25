from scipy.ndimage import gaussian_filter as _gf, map_coordinates as _mc
_im = np.asarray(Image.open(S + '/t/title/assets/things/street_%s.webp' % os.environ.get('PLACE', 'sandybay')).convert('RGB'), 'f4') / 255; _im = _im ** 2 * 6; _L = [_im]
while _L[-1].shape[0] > 4: q = _L[-1]; _L.append((q[::2, ::2] + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2]) / 4)
def _at(k, u): q = _L[k]; n = q.shape[0]; return np.stack([_mc(q[..., c], [u[:, 1] * n - .5, u[:, 0] * n - .5], order=1, mode='nearest') for c in range(3)], 1)
def sky(r, g, p=None):
    r = nz(r); f = np.clip(6 * (1 - g), 0, len(_L) - 1.001) * np.ones(len(r)); y = r[:, 1]; q = r / np.abs(r).sum(1, keepdims=True); up = q[:, [0, 2]]; dn = (1 - np.abs(q[:, [2, 0]])) * np.where(q[:, [0, 2]] < 0, -1, 1); u = np.where((y >= 0)[:, None], up, dn) * .5 + .5; o = np.zeros((len(r), 3))
    for k in range(len(_L)): w = np.clip(1 - np.abs(f - k), 0, 1); i = w > 0; o[i] += _at(k, u[i]) * w[i, None]
    s = np.maximum(0, r @ nz(np.array([-.45, .72, .53])))[:, None]; return o + np.array([1, .72, .47]) * 2.4 / math.pi * (g * g * np.ones(len(r)))[:, None] * (60 * s ** 900 + 1.6 * s ** 40)
