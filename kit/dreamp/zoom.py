# zoom.py id out.jpg "x,y,z;fx,fy,fz;h" ... : close looks at the made mesh, in its colours and by which part it is
import sys; sys.path.insert(0, sys.argv[1]); import os, pickle, numpy as np; from PIL import Image; import peek; from atlas import lin
id, out, V = sys.argv[2], sys.argv[3], sys.argv[4:]; d = os.environ['DW']; m = np.load(f'{d}/{id}.mesh.npz'); k = pickle.load(open(f'{d}/{id}.marks.pkl', 'rb')); c = lin(np.asarray(Image.open(f'{d}/{id}.col.png')).astype('f4') / 255); n = np.asarray(Image.open(f'{d}/{id}.nrm.png')).astype('f4') / 255 * 2 - 1
rng = np.random.RandomState(4); pc = rng.uniform(.1, .95, (len(m['names']), 3)); part = m['part']; L = []; print(dict(enumerate(m['names'])), 'waist', k['waist'], 'ey', k['ey'], 'k', k['k'], part.shape, len(m['F']))
C = pc[part[m['F'][:, 0]] if len(part) == len(m['P']) else part]
for v in V:
    a, f, h = v.split(';'); a = np.array([float(x) for x in a.split(',')]); f = [float(x) for x in f.split(',')]; h = float(h); a[1] += k['waist']
    L.append(peek.draw(m['P'], m['F'], m['U'], c, n, N=m['N'], at=a, frm=f, h=h, size=(800, 800), ss=1, cull=False)); L.append(peek.draw(m['P'], m['F'], C=C, N=m['N'], at=a, frm=f, h=h, size=(800, 800), ss=1, cull=False))
peek.sheet(L, out, 2)
