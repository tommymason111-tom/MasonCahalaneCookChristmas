import sys, numpy as np; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/t/cards/tools/light'); sys.argv=[sys.argv[0]]+sys.argv[1:]
from house import *; from PIL import Image
for f in sys.argv[1:]:
    a=kept(f); print(f,a.shape,a.max(),np.percentile(a.reshape(-1,3),[10,50,90],axis=0).round(3).tolist()); Image.fromarray((np.clip(a/np.percentile(a,98)*0.8,0,1)**.45*255).astype('u1')).save(f.replace('.npz','.png'))
