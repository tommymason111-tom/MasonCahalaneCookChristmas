# trews.py <id> <top>: someone in trousers: each leg (trouser and shoe) is one closed piece already, only marked left or right
import sys;from low import *;import os
i=sys.argv[1];top=float(sys.argv[2]);m=load(i);n0=len(m.I);sub(m,lambda c:np.where(c[:,1]<.13,.05,.03),top+.12,rounds=2,al=.55);print('tris',n0,len(m.I));c=m.P[m.I].mean(1);s=np.where(m.P[:,0]>0,2,3);p=np.where(m.P[:,1]<top,s,0)
# (nothing may join the two legs down there)
q=p[m.I];bad=((q==2).any(1)&(q==3).any(1)).sum();print(i,'points',len(m.P),'joined',bad,'marked',(p>0).sum());o=L+f'q_{i}';os.makedirs(o,exist_ok=True)
P0=m.P.copy();P0[:,1]+=m.y0*m.k;P0/=m.k
for f,a,t in (('pos',P0,'f4'),('nrm',m.N/np.maximum(np.linalg.norm(m.N,axis=1,keepdims=True),1e-9),'f4'),('uv',m.U,'f4'),('idx',m.I,'u4'),('hw',m.hw,'f4'),('kn',m.kn,'f4'),('part',p,'f4')): a.astype(t).tofile(f'{o}/{f}.bin')
