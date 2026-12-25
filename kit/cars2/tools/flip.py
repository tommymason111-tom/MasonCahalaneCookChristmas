# flip.py car : which pieces of a car are inside out (they'd show black)
import sys, importlib; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/title/tools/things'); from autokit import *
m=importlib.import_module('auto_'+sys.argv[1]); K,W,TOP,o=m.car(); K.sheet(W,'paint',d=(.115,.135,.115),edge=.10); K.sheet(TOP,'paint','top',d=.15,edge=.10)
def go(K, name):
    P=[]; I=[]
    for n,i in enumerate(K.isl):
        for M,t in (i['copies'] or [(np.eye(3),np.zeros(3))]):
            for f in ((1,-1) if i['two'] else (1,)): V=i['V']@np.asarray(M).T+t; T=V[i['F']]*(f,1,1); T=T if (np.linalg.det(M)>0)==(f>0) else T[:,::-1]; P.append(T); I+= [n]*len(T)
    P=np.concatenate(P); I=np.array(I); a=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); A=np.linalg.norm(a,axis=1); N=a/np.maximum(A,1e-12)[:,None]; c=P.mean(1); R=Rays(P); rng=np.random.default_rng(1); pos=np.zeros(len(P)); neg=np.zeros(len(P))
    for k in range(10):
        d=rng.normal(size=N.shape); d/=np.linalg.norm(d,axis=1)[:,None]; d=d*np.sign((d*N).sum(1))[:,None]; d=nz(d+N*.4)
        for s,q in ((1,pos),(-1,neg)): t,i,_=R.shoot(c+N*s*.0015, d*s, 9.); q+=(i<0)
    for n in range(len(K.isl)):
        j=I==n; w=A[j]; p,q=(pos[j]*w).sum()/w.sum()/10,(neg[j]*w).sum()/w.sum()/10
        if q>.10 and q>p: print(name,n,K.isl[n]['m'],len(K.isl[n]['F']),'seen from outside',p.round(2),'from behind',q.round(2),'at',K.isl[n]['V'].mean(0).round(2))
go(K,sys.argv[1]); go(m.wheel(),'wheel')
