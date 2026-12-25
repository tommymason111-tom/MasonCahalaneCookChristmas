import numpy as np
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
z=np.load(S+'/clubin/final_light.npz'); print({k:z[k].shape for k in z.files})
from PIL import Image
e=z['env']; 
for i in range(3): a=e[i]; print(i,a.mean((0,1)),a.max()); Image.fromarray((np.clip((a[::-1]/(1+a[::-1])),0,1)**(1/2.2)*255).astype('u1')).save(S+f'/decor/env{i}.png')
