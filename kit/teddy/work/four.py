import numpy as np, json
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/work'
Z=np.load(W+'/shape.npz'); R=np.load(W+'/rig.npz'); B=json.load(open(W+'/bones.json')); names=[b[0] for b in B['bones']]; V=Z['V']; w=R['w']; o=np.argsort(-w,1); lost=1-np.take_along_axis(w,o[:,:4],1).sum(1)
for q in (.05,.1,.2,.3,.4): print(q,(lost>q).sum())
for i in np.argsort(-lost)[:400:50]: print(V[i].round(3),lost[i].round(2),[(names[k],round(float(w[i,k]),2)) for k in o[i,:8]])
