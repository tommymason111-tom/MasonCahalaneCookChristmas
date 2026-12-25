# where a highlight (slope's height = v) really runs along the tail, and where the net puts it
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/t/title/tools/things')
import importlib, numpy as np; m=importlib.import_module('auto_'+sys.argv[1]); s0,s1,z0,z1=map(float,sys.argv[2:6]); v=float(sys.argv[6])
r=m.car(); K,W=r[0],r[1]; sh=K.sheet(W,'paint',d=(.10,.115,.078),edge=.08) if sys.argv[1]=='bmw' else K.sheet(W,'paint',d=.1,edge=.08)
Q=np.concatenate([I['Q'] for I in sh]); N=np.concatenate([I['N'] for I in sh]); n=0; F=[]
for I in sh: F.append(I['F']+n); n+=len(I['Q'])
F=np.concatenate(F); A,B,C=Q[F[:,0]],Q[F[:,1]],Q[F[:,2]]; det=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0])
def T(x,y):
    o=np.full(len(x),np.nan)
    for i,(a,b) in enumerate(zip(x,y)):
        u=((a-A[:,0])*(C[:,1]-A[:,1])-(b-A[:,1])*(C[:,0]-A[:,0]))/det; v=((B[:,0]-A[:,0])*(b-A[:,1])-(B[:,1]-A[:,1])*(a-A[:,0]))/det; k=np.flatnonzero((u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6))
        if len(k): k=k[0]; n=N[F[k,0]]*(1-u[k]-v[k])+N[F[k,1]]*u[k]+N[F[k,2]]*v[k]; o[i]=n[2]/np.linalg.norm(n)
    return o
zz=np.arange(z0,z1,.002)
for s in np.arange(s0,s1,.04):
    q=np.c_[0*zz+s,zz]; a=K.wall(q)[1][:,2]; b=T(q[:,0],q[:,1]); f=lambda a:(zz[np.nanargmin(np.abs(a-v))] if np.isfinite(a).any() else 0); print('%.2f true %.3f net %.3f  seam %.3f'%(s,f(a),f(b),K.seam(np.array([s]))[0][0]))
