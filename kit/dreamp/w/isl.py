import sys; sys.path.insert(0, sys.argv[1]); import mh, numpy as np, os
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
def comps(F,n):
    a=np.concatenate([F[:,i] for i in range(3)]); b=np.concatenate([F[:,i+1] for i in range(3)]); _,l=cc(coo_matrix((np.ones(len(a)),(a,b)),(n,n)),False); return l[F[:,0]]
b=mh.Base(); print({k:len(v) for k,v in b.groups.items() if 'joint' not in k})
F,FT=b.faces('body'); L=comps(FT,len(b.VT)); V=b.V
for l in np.unique(L):
    f=F[L==l]; p=V[f.ravel()]; t=b.VT[FT[L==l].ravel()]; print('uv isle',l,len(f),p.min(0).round(2),p.max(0).round(2),'uv',t.min(0).round(2),t.max(0).round(2))
for q,d in (('eyes/high-poly/high-poly.mhclo',mh.MH),('eyes/low-poly/low-poly.mhclo',mh.MH),('clothes/male_casualsuit01/male_casualsuit01.mhclo',None),('clothes/shoes01/shoes01.mhclo',None),('clothes/shoes03/shoes03.mhclo',None),('eyebrows/eyebrow004/eyebrow004.mhclo',None),('eyelashes/eyelashes02/eyelashes02.mhclo',None),('hair/short02/short02.mhclo',None)):
    try: p=mh.Proxy(q,d)
    except Exception as e: print(q,e); continue
    P=p.fit(V); L=comps(p.F,len(P)); LU=comps(p.FT,len(p.VT)); print(q,'faces',len(p.F),'pieces',len(np.unique(L)),'uv isles',len(np.unique(LU)), getattr(p,'_del','')[:60])
    if len(np.unique(L))<12:
        for l in np.unique(L): f=p.F[L==l]; x=P[f.ravel()]; t=p.VT[p.FT[L==l].ravel()]; print('   ',l,len(f),x.min(0).round(2),x.max(0).round(2),'uv',t.min(0).round(2),t.max(0).round(2))
