import numpy as np
Z=np.load('shape.npz'); F=Z['F'];V=Z['V'];T=Z['T']
e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); t=np.tile(np.arange(len(F)),3); u,inv,c=np.unique(e,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel()
for nm,m in (('odd',c>2),('loose',c==1)):
    f=t[m[inv]]; print(nm,m.sum(),np.unique(T[f],return_counts=True)); p=V[u[m]].mean(1)
    for k in Z.files:
        if k.startswith('tag_'): n=np.isin(u[m],Z[k]).all(1).sum(); n and print('   ',k,n)
