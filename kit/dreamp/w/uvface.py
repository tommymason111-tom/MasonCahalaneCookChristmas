import sys,os; sys.path.insert(0, sys.argv[1]); import mh, numpy as np, person; from geo import *
from PIL import Image, ImageDraw
b=mh.Base(); F,FT=b.faces('body'); L=pieces(tris(FT)[0],len(b.VT))[FT[:,0]]
v=lambda l:set(F[L==l].ravel().tolist())
m=v(0)&v(1); e3=v(0)&v(3); e6=v(0)&v(6); print(len(m),len(e3),len(e6), b.V[list(m)].round(2)[:4])
uv={}
for f,t in zip(F[L==0],FT[L==0]):
    for a,c in zip(f,t): uv[a]=b.VT[c]
ims=[]
for n in ('young_lightskinned_female_diffuse','young_lightskinned_male_diffuse2','middleage_lightskinned_male_diffuse2','old_lightskinned_male_diffuse','young_darkskinned_male_diffuse','middleage_darkskinned_female_diffuse'):
    im=Image.open(f'{mh.MHX}/skins/textures/{n}.png').convert('RGB'); W=im.width; bx=(.80,.40,1.0,.60); im=im.crop([int(q*W) for q in (bx[0],bx[1],bx[2],bx[3])]).resize((820,820),Image.LANCZOS); d=ImageDraw.Draw(im)
    if not ims:
        for s,c in ((m,'lime'),(e3,'cyan'),(e6,'yellow')):
            for i in s: x,y=uv[i]; d.point([((x-bx[0])/.2*820+k,(1-y-bx[1])/.2*820+j) for k in range(3) for j in range(3)],fill=c)
    ims.append(im)
s=Image.new('RGB',(820*3,1640)); [s.paste(i,(k%3*820,k//3*820)) for k,i in enumerate(ims)]; s.save(os.environ['DW']+'/uvface.jpg',quality=85)
