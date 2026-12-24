import numpy as np, json
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/work'
Z=np.load(W+'/shape.npz'); R=np.load(W+'/rig.npz'); print({k:R[k].shape for k in R.files}); B=json.load(open(W+'/bones.json')); names=[b[0] for b in B['bones']]; j=names.index('jaw')
V=Z['V']; wi,ww=R[R.files[0]],R[R.files[1]]
t={k[4:]:Z[k] for k in Z.files if k.startswith('tag_')}
for k in ('lipU','lipL'): p=V[t[k]]; print(k,len(p),'x',p[:,0].min(),p[:,0].max(),'y',p[:,1].min(),p[:,1].max(),'jaw',R['w'][t[k],j].round(2)[::6])
F=Z['F']; w=R['w'][:,j]
