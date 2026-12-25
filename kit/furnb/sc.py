import sys; from PIL import Image; import numpy as np
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/furnb/'
o=Image.new('RGB',(1640,1640))
for r,(n,m0,m1) in enumerate((('carpet',1.0,.5),('plaster',.6,.6))):
    for c,(d,m) in enumerate((('surf0',m0),('surf',m1))):
        im=Image.open(f'{S}{d}/{n}_look.jpg'); w=int(im.width*0.10/m); o.paste(im.crop((100,100,100+w,100+w)).resize((810,810),Image.BILINEAR),(c*820,r*820))
o.save(S+'z.jpg')
