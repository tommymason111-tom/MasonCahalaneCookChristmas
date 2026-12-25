import sys,time; from low import *
i=sys.argv[1];c=CFG[i];t0=time.time();m=load(i);n0=len(m.I)
if c.get('tubes'):      # (the hidden tubes an earlier step put in: made again, properly)
    u=m.U[m.I];flat=(np.ptp(u,axis=1).max(1)<1e-4)&(m.C[:,1]<1);m.I=m.I[~flat];weld(m);print('old tubes out',flat.sum())
sub(m,lambda p:np.where(np.abs(p[:,1]-c['hem']-.02)<.05,.015,np.where(p[:,1]<c['hem'],.03,.036)),c['top']+.02);print(i,'tris',n0,'->',len(m.I),round(time.time()-t0,1))
ax=axes(m,c['hem']);leg,side=label(m,c,ax);print('labelled',round(time.time()-t0,1))
LI,CI=isocut(m,leg);
for nm,I in (('leg',LI),('cloth',CI)):
    l,w=comps(m,I);cc=np.bincount(l);o=np.argsort(-cc)[:8];print(nm,len(I),[(int(cc[q]),m.P[I[l==q]].reshape(-1,3).min(0).round(2).tolist(),m.P[I[l==q]].reshape(-1,3).max(0).round(2).tolist()) for q in o if cc[q]>0])
    print('  loops',[(len(a),b,m.P[a][:,1].min().round(3),m.P[a][:,1].max().round(3)) for a,b in loops(I,w) if m.P[a][:,1].min()<.9])
import pickle;pickle.dump((m,LI,CI,ax),open(f'{i}.pkl','wb'))
lab=np.r_[np.where(m.P[LI].mean(1)[:,0]>0,2,3),np.where(m.P[CI].mean(1)[:,1]<c['top']+.05,1,0)];m.P0=m.P/m.k;m.P0[:,1]+=m.y0;m.I=np.concatenate([LI,CI])
from lab import dump;dump(m,lab,L+'d_'+i)
