import json, sys, numpy as np
from PIL import Image
P='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/'
ims=[]
for id in sys.argv[1].split(','):
  g=json.load(open(P+f'grid_{id}.json')); W,H=g['GW'],g['GH']; lab=np.array(g['lab']).reshape(H,W); M=np.array(g['M']).reshape(H,W)
  rng=np.random.RandomState(3); cols={}
  im=np.full((H,W,3),255,np.uint8); im[M>0]=(180,180,180)
  for v in np.unique(lab):
    if v<0: continue
    cols[v]=rng.randint(40,255,3); im[lab==v]=cols[v]
  ims.append(Image.fromarray(im[::-1]).resize((W*2,H*2)))
out=Image.new('RGB',(sum(i.width for i in ims)+10*len(ims),max(i.height for i in ims)),'white'); x=0
for i in ims: out.paste(i,(x,0)); x+=i.width+10
out.save(P+sys.argv[2])
