import sys; sys.path.insert(0,'.'); from rd import load; import numpy as np, io
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
from PIL import Image
P,im=load(sys.argv[1])
for k,b in enumerate(im): I=Image.open(io.BytesIO(b)); print(k,I.size,I.mode); I.save('tex%d.png'%k)
for q in P:
    key=np.round(q['p']*1e6).astype(int); U,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); I=inv[q['i']]; n=len(U)
    E=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); c,l=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(n,n)),directed=False)
    es=np.sort(E,1); u,cnt=np.unique(es,axis=0,return_counts=True); print('verts',len(q['p']),'welded',n,'comps',c,np.sort(np.bincount(l[I[:,0]]))[::-1][:8],'boundary edges',(cnt==1).sum(),'nonmanifold',(cnt>2).sum(),'degenerate',((I[:,0]==I[:,1])|(I[:,1]==I[:,2])|(I[:,0]==I[:,2])).sum())
    be=u[cnt==1]; pts=U/1e6
    bc,bl=connected_components(coo_matrix((np.ones(len(be)),(be[:,0],be[:,1])),shape=(n,n)),directed=False); s=np.bincount(bl[be[:,0]]) if len(be) else []
    for j in np.argsort(s)[::-1][:6]:
        if s[j]: g=pts[np.unique(be[bl[be[:,0]]==j])]; print('  loop',s[j],g.min(0).round(3),g.max(0).round(3))
    print('  uv',q['uv'].min(0),q['uv'].max(0))
