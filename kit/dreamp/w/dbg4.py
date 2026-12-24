import sys; sys.path.insert(0, sys.argv[1]); import make, mh, numpy as np
from person import *
np.set_printoptions(precision=2,suppress=True,linewidth=220)
b,r=mh.Base(),mh.Rig(); p=Person(b,r,make.CAST['potts'])
for n in ('head','neck01','spine01','spine02','spine03','spine04','spine05','root','pelvis.L','upperleg01.L','upperleg02.L','lowerleg01.L','lowerleg02.L','foot.L','toe1-1.L','upperarm01.L','lowerarm01.L'): print(n,*p.J[n], r.d['bones'][n]['parent'])
