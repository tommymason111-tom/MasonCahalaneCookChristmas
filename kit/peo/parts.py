import sys, os; T=os.environ['T']; sys.path.insert(0, T)
import numpy as np, mh, make, peek
from geo import *; from cast import CAST
id, out = sys.argv[1:3]; views = eval(sys.argv[3]); base, rig = mh.Base(), mh.Rig(); P, parts = make.dressed(id, base, rig); r = np.random.default_rng(4); n = 0; V, F, c = [], [], []; seen = {}
for p in parts: V.append(p.P); F.append(p.F + n); n += len(p.P); col = seen.setdefault(p.name, r.random(3) * .8 + .05); c.append(np.repeat([col], len(p.F), 0))
print({k: tuple((v ** (1 / 2.2) * 255).astype(int).tolist()) for k, v in seen.items()})
V, F, c = np.concatenate(V), np.concatenate(F), np.concatenate(c); S = P.J['upperarm01.L'][0]
peek.sheet([peek.draw(V, F, C=c, at=np.array(a) * P.k + [0, S[1], 0], frm=f, h=h * P.k, size=(700, 700), cull=False, ss=1) for a, f, h in views], out, 3)
