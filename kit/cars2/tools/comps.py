import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/title/tools/things'); from autokit import *
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
w=os.environ['THINGS_WORK']+'/out/'
for c in sys.argv[1:]:
    B=np.load(w+c+'-in.npz'); P=B['v'][:,:3]; F=B['i'].reshape(-1,3).astype(int); k=np.unique(np.round(P*4000).astype(int),axis=0,return_inverse=True)[1].ravel(); T=k[F]; n=k.max()+1; l=connected_components(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(n,n)),directed=False)[1][T[:,0]]
    print(c,l.max()+1,'pieces'); 
    for q in range(l.max()+1):
        p=P[F[l==q]].reshape(-1,3); a,b=p.min(0),p.max(0)
        if a[0]>.40 : print(q,(l==q).sum(),'x',a[0].round(2),b[0].round(2),'y',a[1].round(2),b[1].round(2),'z',a[2].round(2),b[2].round(2))
