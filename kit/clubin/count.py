import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, clubin as C, clubin_kit as K, clubin_parts as P
for far in (0, 1):
    def n(f, *a):
        h = K.Heap(); h.far = bool(far); f(h, *a); return sum(len(b['I']) for b in h.B)
    print('far' if far else 'near', {f.__name__: n(f) for f in (P.chair, P.stool, P.table, P.rubber, P.pendant, P.walllamp, P.fontA, P.fontB, P.backbar, P.overbar, P.counters, P.bar, P.walls_bits, P.furniture, P.highchair, P.room)}, 'bottle', n(P.bottle, 'dark'), 'glass', n(P.glass))
    h, M = C.heap(bool(far)); at = C.shelve(h.rects); g = {}
    for q in M['G']: g[q] = g.get(q, 0) + 1
    print(g, sum(g.values()))
