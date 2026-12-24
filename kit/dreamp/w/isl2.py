import sys; sys.path.insert(0, sys.argv[1]); import mh, bl, numpy as np, os, person; from geo import *
from PIL import Image
DW=os.environ['DW']; b=mh.Base(); rig=mh.Rig()
sp=dict(body=dict(gender=1,age=.72,muscle=.55,weight=.62,height=.52,race=dict(caucasian=1,african=0,asian=0)))
p=person.Person(b,rig,sp)
for q in ('male_elegantsuit01','female_elegantsuit01','shoes01','shoes03','shoes05'):
    su,P=p.cloth(f'clothes/{q}/{q}.mhclo'); T,U,ch,L=person.charted(P,su.F,su.FT,su.VT); C=pieces(T,len(P)); print(q,'pieces',len(np.unique(C)))
    for l in np.unique(L):
        m=P[T[L==l]].reshape(-1,3); print('  isle',l,'tris',(L==l).sum(),'piece',np.unique(C[T[L==l]]),m.min(0).round(2),m.max(0).round(2),'uv',U[L==l].min((0,1)).round(2),U[L==l].max((0,1)).round(2))
