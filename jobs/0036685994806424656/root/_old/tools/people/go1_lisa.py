# Lisa: her shoes and socks taken apart from her long dress (a scan whose dress comes nearly to the floor)
import pickle; from low import *
m=load('lisa');edge=lambda c:np.where((c[:,1]<.15)&(c[:,1]>.055)&(np.abs(c[:,0])>.26)&(np.abs(c[:,0])<.52)&(c[:,2]>-.16)&(c[:,2]<.23),.015,9.)
sub(m,edge,.18,rounds=3,al=.4);C=m.C;sel=(C[:,1]<.18)&(np.abs(C[:,0])>.24);ids=np.where(sel)[0];col,sd=tricol(m,sel);lum=col.mean(1);c=C[ids];ax=np.abs(c[:,0])
# a leg's point: the shoe's white, or the sock's plain dark; the dress is a busy pattern, higher up or out past the shoe
foot=(ax>.295)&(ax<.475)&(c[:,2]>-.125)&(c[:,2]<.19)
kd=cKDTree(c);nn=kd.query(c,14)[1];busy=lum[nn].std(1)+sd;blue=(col[:,2]-col[:,0]);print('busy',np.percentile(busy,[10,50,90]).round(3))
u=np.zeros(len(ids));u+=np.where(foot,.3,-3);u+=np.where(c[:,1]<.055,3,0);u-=8*(c[:,1]-.085).clip(0,1)*3;u-=((busy-.13)*9).clip(-1.2,2.2);u+=(blue*14).clip(-.8,1.6);white=(lum>.5)&(sd<.13)&foot&(c[:,1]<.125);u+=np.where(white,1.2,0);u=u.clip(-3,3)
hard=(c[:,1]>.135)|~((ax>.28)&(ax<.49));cs=np.maximum(u,0);ct=np.maximum(-u,0);ct[hard]=1e3;cs[hard]=0;low_=(c[:,1]<.04)&foot;cs[low_]=1e3;ct[low_]=0
pos=-np.ones(len(C),int);pos[ids]=np.arange(len(ids));a,b,e=adj(m,sel);le=np.linalg.norm(m.PW[e[:,0]]-m.PW[e[:,1]],axis=1);d=(m.FN[a]*m.FN[b]).sum(1);w=1.6*le/.013*np.exp(-2.2*np.maximum(0,1-d));N=len(ids);SS,TT=N,N+1;i,j=pos[a],pos[b]
v=np.round(np.concatenate([w,w,cs,ct])*1000).astype(np.int32);g=csr_matrix((v,(np.concatenate([i,j,np.full(N,SS),np.arange(N)]),np.concatenate([j,i,np.arange(N),np.full(N,TT)]))),shape=(N+2,N+2));f=maximum_flow(g,SS,TT);res=g-f.flow;res.data=np.where(res.data>0,1,0);res.eliminate_zeros();r=breadth_first_order(res,SS,return_predecessors=False);lg=np.zeros(N+2,bool);lg[r]=1;leg=np.zeros(len(C),bool);leg[ids]=lg[:N]
q=C[leg];print('leg tris',leg.sum(),'y max',q[:,1].max().round(3),'x',np.abs(q[:,0]).min().round(3),np.abs(q[:,0]).max().round(3))
LI,CI=isocut(m,leg,it=3);l,wk=comps(m,LI);cc=np.bincount(l);print('leg pieces',np.sort(cc)[::-1][:8]);keep=cc[l]>=60;CI=np.concatenate([CI,LI[~keep]]);LI=LI[keep]
ax_={}
for s,nm in ((1,'L'),(-1,'R')):
    p=m.P[np.unique(LI)];p=p[(p[:,0]*s>0)&(p[:,1]>.085)];print(nm,'sock top',p.min(0).round(3),p.max(0).round(3));p=p[p[:,2]<-.02];mx=(p[:,0].min()+p[:,0].max())/2;zz=p[p[:,1]>.095];mz=-.055
    ax_[nm]=(np.array([(s*.20-mx)/.38,mx-.10*(s*.20-mx)/.38]),np.array([(-.02-mz)/.38,mz-.10*(-.02-mz)/.38]));print('ankle',mx.round(3),round(mz,3))
pickle.dump((m,LI,CI,ax_),open('lisa.pkl','wb'))
import os;o=L+'d_lisa';os.makedirs(o,exist_ok=True)
