from rd import *; from see import *
H,b,s=shape(A+'teddy.bin'); pic=np.asarray(Image.open(A+'teddy.webp').convert('RGB'))/255.
from PIL import ImageDraw
a,wa=see(s,pic,[.55,.62,1],[.022,.405,.325],size=.07,W=900,H=900,where=True); c,wc=see(s,pic,[-.55,.62,1],[-.022,.405,.325],size=.07,W=900,H=900,where=True)
for im,w in ((a,wa),(c,wc)):
    d=ImageDraw.Draw(im)
    for y in range(75,900,75):
        for x in range(75,900,75): d.point((x,y),(255,0,0)); d.text((x+2,y),f'{x//75},{y//75}',(255,0,0))
row([a,c]).save('b.png'); np.savez('b.npz',a=wa,c=wc)
