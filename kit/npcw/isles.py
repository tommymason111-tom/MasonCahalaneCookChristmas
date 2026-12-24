import sys, os; sys.path.insert(0, os.environ['T2'])
import numpy as np, mh, person
from geo import *; from person import *
from cast import CAST
base, rig = mh.Base(), mh.Rig(); P = Person(base, rig, CAST['potts']); print('k', P.k, 'waist joints', P.J['upperleg01.L'][0], 'neck', P.J['neck01'][0], 'foot', P.J['foot.L'][0], 'body tris', len(P.F))
for n in ['male_casualsuit01','male_casualsuit02','male_casualsuit03','male_casualsuit05','male_elegantsuit01','female_elegantsuit01','female_casualsuit01','shoes01','shoes04','fedora01']:
    import glob
    f = [q for q in glob.glob(mh.MHX + '/clothes/' + n + '/*.mhclo')][0]; su, Q = P.cloth('clothes/%s/%s' % (n, os.path.basename(f))); T, U, ch, L = charted(Q, su.F, su.FT, su.VT); print('\n', n, len(T), 'gone', len(su.hide), [os.path.basename(x) for x in glob.glob(su.dir + '/*.png')])
    for l in np.unique(L): m = L == l; z = Q[T[m]].reshape(-1, 3); print('  ', l, m.sum(), 'x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f' % (z[:,0].min(), z[:,0].max(), z[:,1].min(), z[:,1].max(), z[:,2].min(), z[:,2].max()), 'uv %.2f..%.2f %.2f..%.2f' % (U[m][...,0].min(), U[m][...,0].max(), U[m][...,1].min(), U[m][...,1].max()))
