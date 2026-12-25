from rd import *; from see import *; import time
H,b,s=shape(A+'teddy.bin'); pic=np.asarray(Image.open(A+'teddy.webp').convert('RGB'))/255.
t=time.time()
f=[0,.41,.33]
a=row([see(s,pic,[0,.42,1],f,size=.16),see(s,pic,[1,.42,.75],f,size=.16),see(s,pic,[-1,.42,.75],f,size=.16)]); a.save('a_face.png'); print(time.time()-t)
c=row([see(s,pic,[0,-1,0.001],[0,.0,0.02],up=(0,0,1),size=.48,W=1000,H=1000), see(s,pic,[0,-1,0.001],[0.06,.0,0.17],up=(0,0,1),size=.12,W=1000,H=1000)]); c.save('a_sole.png')
d=row([see(s,pic,[1,.25,0],[0,.26,.05],size=.68,W=1000,H=850),see(s,pic,[.3,.1,1],[0,.05,.17],size=.3,W=800,H=850)]); d.save('a_side.png'); print(time.time()-t)
