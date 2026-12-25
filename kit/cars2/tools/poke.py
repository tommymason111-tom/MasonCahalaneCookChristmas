# poke.py : corners of a car's inside that stick out through its skin
import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/title/tools/things'); from autokit import *
w=os.environ['THINGS_WORK']+'/out/'
for c in sys.argv[1:]:
    A=np.load(w+c+'.npz'); B=np.load(w+c+'-in.npz'); V=A['v'][:,:3]; T=V[A['i'].reshape(-1,3)]
    if 'gv' in A: T=np.concatenate([T,A['gv'][:,:3][A['gi'].reshape(-1,3)]])
    R=Rays(T); P=B['v'][:,:3].astype(float); N=np.zeros(len(P))
    # out if a ray going outwards (sideways, up, back, front) meets nothing in most directions
    D=nz(np.array([[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1],[1,1,0],[-1,1,0],[1,0,-1],[-1,0,-1],[0,1,-1],[0,1,1],[1,0,1],[-1,0,1]],float)); free=np.zeros((len(D),len(P)),bool)
    for k,d in enumerate(D): t,i,_=R.shoot(P,np.tile(d,(len(P),1)),9.); free[k]=i<0
    out=free.sum(0)>=5; Q=P[out]; print(c,out.sum(),'of',len(P))
    if len(Q):
        q=np.round(Q/.12).astype(int); u,n=np.unique(q,axis=0,return_counts=True)
        for a,b in sorted(zip(n,u.tolist()),reverse=True)[:10]: print('  ',a,(np.array(b)*.12).round(2))
