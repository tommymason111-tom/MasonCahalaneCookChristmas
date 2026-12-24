import sys; sys.path.insert(0, sys.argv[1]); import make, mh, numpy as np
from person import *
np.set_printoptions(precision=2,suppress=True,linewidth=220)
b,r=mh.Base(),mh.Rig(); p=Person(b,r,make.CAST['potts']); p.clothes(); p.eyes(); p.skull(); k=p.k
print('k',k,'ey',p.ey,'waist',p.waist); 
for n in ('neck01','neck02','neck03','head','spine01','upperarm01.L','clavicle.L'): print(n,*p.J[n])
f=p.front; m=np.abs(f.P[:,0])<.08; print('front near mid', f.P[m][np.argsort(-f.P[m][:,1])][:6]); c=p.collar.P; print('collar', c.min(0), c.max(0)); print('front', f.P.min(0), f.P.max(0))
for y in np.arange(13.6,15.6,.2):
    q=around(p.skin,y,(0,p.J['neck02'][0][2]),12); print(round(y,2), np.linalg.norm(q[:,[0,2]]-[0,p.J['neck02'][0][2]],axis=1))
