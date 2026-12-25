# count.py file id : how many triangles each line of a thing's making costs (after cutting to the sheet)
import sys, os, inspect; sys.path.insert(0, os.getcwd()); import numpy as np, importlib, soft
M = importlib.import_module(sys.argv[1]); fn, st = soft.THINGS[sys.argv[2]]; t = soft.Thing(sys.argv[2]); C = {}
class L(list):
    def append(s, x):
        f = sys._getframe(1)
        while f and f.f_code.co_filename.endswith('soft.py'): f = f.f_back
        top = f
        while top.f_back and top.f_back.f_code.co_filename == f.f_code.co_filename: top = top.f_back
        q = x[1]; U = q[:, 6:8]; bits = 1 if (np.floor(U.min(0) + 1e-7) == np.ceil(U.max(0) - 1e-7) - 1).all() or (np.ceil(U.max(0) - 1e-7) - np.floor(U.min(0) + 1e-7) <= 1).all() else sum(len(p) - 2 for _, p in soft._cells(q)) / 2; k = (top.f_lineno, f.f_lineno, x[0]); C[k] = C.get(k, 0) + bits * 2; list.append(s, x)
t.T = L(); fn(t)
src = open(M.__file__).read().split('\n')
for (a, b, k), n in sorted(C.items(), key=lambda q: -q[1])[:14]: print(int(n), a, b, k, src[b - 1].strip()[:90])
