import json, numpy as np
from PIL import Image
d=json.load(open('sophie_dump.json'))
P=np.array(d['pos']).reshape(-1,3); UV=np.array(d['uv']).reshape(-1,2); I=np.array(d['idx']).reshape(-1,3)
SI=np.array(d['si']).reshape(-1,4); SW=np.array(d['sw']).reshape(-1,4); names=d['names']
tex=np.array(Image.open('sophie_tex.png').convert('RGB')); TH,TW=tex.shape[:2]
u=UV[:,0]%1; v=UV[:,1]%1
px=np.minimum(TW-1,(u*TW).astype(int)); py=np.minimum(TH-1,((v if not d['flipY'] else 1-v)*TH).astype(int))
col=tex[py,px]; lum=(0.3*col[:,0]+0.59*col[:,1]+0.11*col[:,2])/255
pv=d['pivot']; dx=P[:,0]-pv[0]; dz=P[:,2]-pv[2]; th=np.arctan2(dx,dz)%(2*np.pi); rad=np.hypot(dx,dz)
W,H=720,520; ymax=0.9
img=np.zeros((H,W,3),np.uint8)+np.array([255,0,255],np.uint8); zb=np.full((H,W),-1.0)
# rasterize triangles in (th,y) with outermost
for t in I:
  if P[t,1].min()>ymax: continue
  a=th[t]; 
  if a.max()-a.min()>np.pi: a=np.where(a<np.pi,a+2*np.pi,a)
  xs=a/(2*np.pi)*W; ys=(1-P[t,1]/ymax)*H
  x0,x1=int(np.floor(xs.min())),int(np.ceil(xs.max())); y0,y1=int(np.floor(ys.min())),int(np.ceil(ys.max()))
  if x1-x0>60 or y1-y0>60: continue
  (ax,ay),(bx,by),(cx,cy)=zip(xs,ys); den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if abs(den)<1e-9: continue
  for yy in range(max(0,y0),min(H,y1+1)):
    for xx in range(x0,x1+1):
      l1=((by-cy)*(xx-cx)+(cx-bx)*(yy-cy))/den; l2=((cy-ay)*(xx-cx)+(ax-cx)*(yy-cy))/den; l3=1-l1-l2
      if min(l1,l2,l3)<-0.02: continue
      r=l1*rad[t[0]]+l2*rad[t[1]]+l3*rad[t[2]]; X=xx%W
      if r>zb[yy,X]: zb[yy,X]=r; img[yy,X]=(l1*col[t[0]]+l2*col[t[1]]+l3*col[t[2]]).clip(0,255)
for y in d['hem']['ys']+[0.8,0.44,0.038]:
  img[int((1-y/ymax)*H)-1, ::4]=[0,255,0]
for k in range(8): img[:, int(k*W/8)]=[0,200,255]
Image.fromarray(img).resize((W*2,H*2),Image.NEAREST).save('sophie_unwrap.png')
np.save('zb.npy',zb)
print('done')
