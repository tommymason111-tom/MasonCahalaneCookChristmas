import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, clubin as C, clubin_kit as K, clubin_parts as P, clubin_left as L
for far in (0, 1):
    def n(f, *a):
        h = K.Heap(); h.far = bool(far); f(h, *a); return sum(len(b['I']) for b in h.B)
    print('far' if far else 'near', {f.__name__: n(f) for f in (L.tallfridge, L.optics, L.ingredients, L.drinks, L.pooltable, L.poollamp, L.cuerack, L.lounge, L.lowtable, L.lowstool, L.darts, L.tree, L.front)}, 'can', n(L.can, 1), 'seat', n(L.longseat, 2.9, 3), 'garland', n(L.garland, 0, 5, 3, 2, 4))
    h, M = C.heap(bool(far)); at = C.shelve(h.rects); g = {}; v = {}
    for q in M['G']: g[str(q)] = g.get(str(q), 0) + 1
    print(g, sum(g.values()), 'corners', len(M['P']), 'rects', len(h.rects), 'nan', np.isnan(M['P']).sum(), np.isnan(M['N']).sum())
