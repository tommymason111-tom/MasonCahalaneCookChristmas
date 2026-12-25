# spot.py in out box...  (x0,y0,x1,y1 in the big picture): takes out a speck (a far gull, a pole's step at the edge) by filling from what's round it, with the picture's own grain
import sys, numpy as np; from PIL import Image
i,o,*B=sys.argv[1:]; a=np.asarray(Image.open(i).convert('RGB')).astype('f4').copy(); r=np.random.default_rng(1); H,W=a.shape[:2]
for b in B:
    x0,y0,x1,y1=map(int,b.split(',')); X0,Y0,X1,Y1=max(0,x0-1),y0-1,x1+1,y1+1; c=a[Y0:Y1,X0:X1].copy(); m=np.zeros(c.shape[:2],bool); m[1:-1,(x0-X0):-1]=True
    c[m]=c[~m].mean(0)
    for _ in range(6000):
        p=np.pad(c,((1,1),(1,1),(0,0)),'edge'); n=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4; c[m]=n[m]
    g=r.normal(0,0.8,c.shape[:2])[...,None]; c=np.where(m[...,None],c+g,c); a[Y0:Y1,X0:X1]=c
Image.fromarray(np.clip(a+0.5,0,255).astype('u1')).save(o)
