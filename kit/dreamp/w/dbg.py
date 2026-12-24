import sys,os; sys.path.insert(0, sys.argv[1]); import make, mh, numpy as np
from person import *
b,r=mh.Base(),mh.Rig(); p=Person(b,r,make.CAST['potts']); p.clothes(); p.eyes(); R=p.skull(); a,e,_=p.sk; np.set_printoptions(precision=2,linewidth=200)
for d in (60,75,90,105,120,150): j=np.abs(np.degrees(a)-d).argmin(); print(d, R[:,j][::2])
print(np.degrees(e)[::2]); print('ear', p.earV.sum(), p.Vt[p.earV].min(0), p.Vt[p.earV].max(0), p.c)
