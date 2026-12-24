import sys; from PIL import Image, ImageDraw; import numpy as np
im=Image.open(sys.argv[1]).convert('RGB'); pick=[int(i) for i in sys.argv[3].split(',')]; cols=int(sys.argv[4]); W=int(sys.argv[5]); H=int(W*0.52)
rh=im.height//12; o=Image.new('RGB',(cols*W,((len(pick)+cols-1)//cols)*H),(160,178,200))
for k,i in enumerate(pick):
    c=im.crop((3,i*rh+4,760,i*rh+470)); a=np.asarray(c).astype(int); m=np.abs(a-a[5,5]).sum(2)>40; ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); c=c.crop((max(0,x0-8),max(0,y0-8),x1+8,y1+8)); s=min(W/c.width,H/c.height); c=c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS); o.paste(c,((k%cols)*W+(W-c.width)//2,(k//cols)*H+(H-c.height)//2))
o.save(sys.argv[2],quality=90)
