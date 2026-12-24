# trace.py car : outlines picked off the photo (pixels) -> where they are on the solid: (x, y, z) and (s, z)
import sys; from fast import *; import gt; from gt import *
def tracer(n, B):
    c = photo(n)
    def hit(px, py):
        d = nz(np.array([(px - c['c'][0]) / c['f'], -(py - c['c'][1]) / c['f'], -1.0])) @ c['R'].T; t = np.linspace(4, 16, 2400); P = c['p'] + d * t[:, None]; v = B.f(P[:, 0], P[:, 1], P[:, 2]); i = np.where((v[:-1] > 0) & (v[1:] <= 0))[0]
        if not len(i): i = [np.argmin(v)]
        return c['p'] + d * t[i[0]]
    return hit
if __name__ == '__main__':
    n = sys.argv[1]; sp, C = SHAPES[n](); B = Body(sp, C); hit = tracer(n, B); T = json.load(open(H + f'/{n}_px.json'))
    for k, (ox, oy, sc, pts) in T.items():
        P = np.array([hit(ox + x / sc, oy + y / sc) for x, y in pts]); s = s_of(np.abs(P[:, 0]), P[:, 1]); print(k); print('   xyz', ' '.join('(%.3f,%.3f,%.3f)' % tuple(p) for p in P)); print('   s,z', ' '.join('(%.3f,%.3f)' % (a, b) for a, b in zip(s, P[:, 2])))
