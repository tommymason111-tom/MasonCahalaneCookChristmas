from rd import *; from see import *
from PIL import ImageDraw
H,b,s=shape('w/teddy.was.bin'); pic=np.asarray(Image.open('w/now.png').convert('RGB'))/255.
im,w=see(s,pic,[0,.55,1],[0,.408,.33],size=.10,W=1400,H=800,where=True); d=ImageDraw.Draw(im)
for y in range(100,800,50):
    for x in range(200,1250,50): d.point((x,y),(255,0,0)); d.text((x+2,y),f'{x//50},{y//50}',(255,0,0))
im.save('g.png'); np.save('g.npy',w)
