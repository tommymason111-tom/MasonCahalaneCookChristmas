# Sophie: her bare legs and heels taken apart from her long black dress with its slits (told by colour: the dress is black)
import pickle; from low import *
m=load('sophie');n0=len(m.I);sub(m,lambda p:np.where(p[:,1]<.95,.034,.05),.98,rounds=3,al=.5);print('tris',n0,len(m.I))
C=m.C;sel=C[:,1]<.86;ids=np.where(sel)[0];col,sd=tricol(m,sel);c=C[ids];lum=col.max(1);warm=col[:,0]-col[:,2]
print('warm',np.percentile(warm,[5,25,50,75,95]).round(3),'lum',np.percentile(lum,[5,25,50,75,95]).round(3))
u=((warm-.055)*22).clip(-2.5,2.5);u[c[:,1]>.80]=-3;low_=(c[:,1]<.085);u[low_]=np.maximum(u[low_],1.5)
ar=np.sqrt(m.A[ids]/np.median(m.A[ids])).clip(.3,3);cs=np.maximum(u,0)*ar;ct=np.maximum(-u,0)*ar;ct[c[:,1]>.80]=1e3
pos=-np.ones(len(C),int);pos[ids]=np.arange(len(ids));a,b,e=adj(m,sel);le=np.linalg.norm(m.PW[e[:,0]]-m.PW[e[:,1]],axis=1);d=(m.FN[a]*m.FN[b]).sum(1);w=1.0*le/.02*np.exp(-2.5*np.maximum(0,1-d));N=len(ids);SS,TT=N,N+1;i,j=pos[a],pos[b]
v=np.round(np.concatenate([w,w,cs,ct])*1000).astype(np.int32);g=csr_matrix((v,(np.concatenate([i,j,np.full(N,SS),np.arange(N)]),np.concatenate([j,i,np.arange(N),np.full(N,TT)]))),shape=(N+2,N+2));f=maximum_flow(g,SS,TT);res=g-f.flow;res.data=np.where(res.data>0,1,0);res.eliminate_zeros();r=breadth_first_order(res,SS,return_predecessors=False);lg=np.zeros(N+2,bool);lg[r]=1;leg=np.zeros(len(C),bool);leg[ids]=lg[:N]
q=C[leg];print('leg tris',leg.sum(),'y max',q[:,1].max().round(3),'x',np.abs(q[:,0]).min().round(3),np.abs(q[:,0]).max().round(3))
LI,CI=isocut(m,leg,it=3)
for nm,I in (('leg',LI),('cloth',CI)):
    l,w=comps(m,I);cc=np.bincount(l);o=np.argsort(-cc)[:8];print(nm,len(I),[(int(cc[q]),m.P[I[l==q]].reshape(-1,3).min(0).round(2).tolist(),m.P[I[l==q]].reshape(-1,3).max(0).round(2).tolist()) for q in o if cc[q]>0])
    if nm=='leg': keep=cc[l]>=60;CI=np.concatenate([CI,LI[~keep]]);LI=LI[keep]
ax_={}
for s,nm in ((1,'L'),(-1,'R')):
    p=m.P[np.unique(LI)];p=p[p[:,0]*s>0];mid=[]
    for y in np.linspace(.13,.44,9):
        z=p[np.abs(p[:,1]-y)<.015]; mid.append([(z[:,0].min()+z[:,0].max())/2,y,(z[:,2].min()+z[:,2].max())/2]); print(nm,round(y,2),'x',z[:,0].min().round(3),z[:,0].max().round(3),'z',z[:,2].min().round(3),z[:,2].max().round(3))
    mid=np.array(mid);ax_[nm]=(np.polyfit(mid[:,1],mid[:,0],1),np.polyfit(mid[:,1],mid[:,2],1))
pickle.dump((m,LI,CI,ax_),open('sophie.pkl','wb'))
from lab import dump
import os;os.makedirs(L+'d_sophie',exist_ok=True);os.makedirs(L+'e_sophie',exist_ok=True);P=m.P.copy();m.P0=m.P/m.k;m.P0[:,1]+=m.y0
m.I=LI;dump(m,np.full(len(LI),2),L+'d_sophie');m.I=CI;dump(m,np.full(len(CI),1),L+'e_sophie')
