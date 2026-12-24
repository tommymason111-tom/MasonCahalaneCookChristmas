import sys, os; T=os.environ['T']; sys.path.insert(0, T)
import numpy as np, mh, make, peek
from geo import *; from cast import CAST
C = dict(skin=(.45,.27,.19), hair=(.05,.04,.03), cloth=(.55,.57,.6), linen=(.55,.57,.6), vest=(.05,.05,.06), eye=(.7,.7,.7), felt=(.02,.02,.03)); L = []; base, rig = mh.Base(), mh.Rig()
for id in sys.argv[2:]:
    P, parts = make.dressed(id, base, rig); n = 0; V, F, c = [], [], []
    for p in parts: V.append(p.P); F.append(p.F + n); n += len(p.P); c.append(np.repeat([C.get(p.mat, (.08,.08,.09))], len(p.F), 0))
    V, F, c = np.concatenate(V), np.concatenate(F), np.concatenate(c)
    for f in ([0, 0, 1], [.7, .05, 1]): L.append(peek.draw(V, F, C=c, at=[0, P.ey - .25 * P.k, .3], frm=f, h=3.4 * P.k, size=(420, 420), cull=False, ss=1))
peek.sheet(L, sys.argv[1], 4)
