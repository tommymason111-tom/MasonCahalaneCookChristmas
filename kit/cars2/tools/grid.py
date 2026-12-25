# a measuring grid over a car's photo, to judge heights and lengths by eye. grid.py car s|f x0 y0 x1 y1 scale : s = the side (x = half its width), f = the front (across, on a plane at the nose, bowed)
import sys; sys.argv, A = [''], sys.argv; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/cars2/tools'); sys.path.insert(0,S+'/t/title/tools/things')
from pj import pj; import numpy as np; from PIL import Image, ImageDraw; from carspec import CARS
c,how=A[1],A[2]; b=list(map(float,A[3:7])); k=float(A[7]); q=CARS[c]; w=q['W']/2-.01; im=Image.open(f'{S}/cars2/tmp/{c}_photo.png').convert('RGB'); sc=1024/im.width; s=-1 if c=='captur' else 1; im=im.resize((1024,int(im.height*sc))).crop([int(v) for v in b]); im=im.resize((int(im.width*k),int(im.height*k)),3); d=ImageDraw.Draw(im); P=lambda V:[tuple((p-np.array(b[:2]))*k) for p in pj(c,V)]
bow=lambda x:q['front']+.02+.42*(abs(x)/.9)**3.2
if how=='s':
    X=lambda z:s*(w if z<.95 else np.interp(z,[.95,1.05,1.5],[w-.01,w-.05,.62]))
    for i,y in enumerate(np.arange(-2,2.05,.1)): d.line(P([(X(z),y,z) for z in np.arange(.2,1.56,.05)]),fill=(255,60,60) if abs(y*2-round(y*2))<.01 else (255,190,60)); d.text(P([(X(1.02),y,1.02)])[0],f'{y:.1f}',fill=(200,0,200))
    for z in np.arange(.2,1.55,.1): d.line(P([(X(z),y,z) for y in np.arange(-2,2.05,.1)]),fill=(60,120,255)); [d.text(P([(X(z),y,z)])[0],f'{z:.1f}',fill=(0,90,0)) for y in (-1.8,-.55,.75)]
else:
    for x in np.arange(-.9,.91,.1): d.line(P([(x,bow(x),z) for z in np.arange(.2,1.01,.05)]),fill=(255,60,60) if abs(x)<.01 else (255,190,60)); d.text(P([(x,bow(x),.55)])[0],f'{x:.1f}',fill=(200,0,200))
    for z in np.arange(.2,1.01,.1): d.line(P([(x,bow(x),z) for x in np.arange(-.9,.91,.05)]),fill=(60,120,255)); [d.text(P([(x,bow(x),z)])[0],f'{z:.1f}',fill=(0,90,0)) for x in (-.65,0,.65)]
im.save(f'{S}/cars2/tmp/g_photo.png')
