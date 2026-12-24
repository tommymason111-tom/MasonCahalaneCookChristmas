# quick.py out.jpg id ... : their shapes alone (no pictures painted), side by side: front, three quarters, side
import sys, os; T=os.environ['T']; sys.path.insert(0, T)
import numpy as np, mh, make, peek
from geo import *; from cast import CAST
C = dict(skin=(.45,.27,.19), hair=(.05,.04,.03), cloth=(.55,.57,.6), linen=(.55,.57,.6), vest=(.05,.05,.06), belt=(.02,.02,.02), boots=(.03,.03,.03), eye=(.6,.6,.6), felt=(.02,.02,.03))
out = sys.argv[1]; L = []; base, rig = mh.Base(), mh.Rig(); fr = [[0, .05, 1], [-.8, .08, 1], [1, .05, 0.0]]
for id in sys.argv[2:]:
    P, parts = make.dressed(id, base, rig); n = 0; V, F, c = [], [], []
    for p in parts: V.append(p.P); F.append(p.F + n); n += len(p.P); col = C.get(p.mat, (.08,.08,.09)); col = (.06,.065,.08) if p.name == 'trousers' else (.55,.62,.05) if p.name=='vest' and CAST[id]['vest']=='hivis' else col; c.append(np.repeat([col], len(p.F), 0))
    V, F, c = np.concatenate(V), np.concatenate(F), np.concatenate(c); y = P.ey; J = P.J
    w = lambda yy, rx=3.2: (lambda m: (np.ptp(V[m, 0]) / 10, np.ptp(V[m, 2]) / 10))((np.abs(V[:, 1] - yy) < .25) & (np.abs(V[:, 0]) < rx)); H, S = J['upperleg01.L'][0][1], J['upperarm01.L'][0][1]
    print(id, 'k', round(P.k, 3), 'chest %.2f %.2f' % w(S - 1.6 * P.k, 2.4), 'waist %.2f %.2f' % w((S - 1.6 + H) / 2), 'belt %.2f %.2f' % w(P.waist), 'hip %.2f %.2f' % w(H), 'sh', round(J['upperarm01.L'][0][0] * .2, 3), 'tri', len(F))
    for f in fr: L.append(peek.draw(V, F, C=c, at=[0, y - 7.3 * P.o['h'] / 1.75, 0], frm=f, h=20, size=(560 if f[0] < .9 else 300, 760), cull=False, ss=1))
from PIL import Image
W = [L[i:i + 3] for i in range(0, len(L), 3)]; o = Image.new('RGB', (2 * 1420, 760 * ((len(W) + 1) // 2)))
for i, w in enumerate(W):
    x = (i % 2) * 1420
    for im in w: o.paste(im, (x, i // 2 * 760)); x += im.width
o.save(out, quality=90)
