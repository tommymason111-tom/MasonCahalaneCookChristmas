import numpy as np
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/work'
Z=np.load(W+'/shape.npz'); V=Z['V']
for q in ('earL','earR','tail'):
    h=Z['tag_'+q+'hinge']; print(q,'hinge',len(h),V[h[0]].round(3),V[h[len(h)//2]].round(3),V[h[-1]].round(3)); e=Z['tag_'+q+'edge']; print(V[e[0]].round(3),V[e[-1]].round(3), V[e][:,1].min().round(3))
