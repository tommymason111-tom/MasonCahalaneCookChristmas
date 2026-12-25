import json, numpy as np
from PIL import Image
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
d=json.load(open(Q+'off.json')); NW,NH=d['NW'],d['NH']; yLo,yHi=d['yLo'],d['yHi']
isD=np.array(d['isD']).reshape(NH,NW); comp=np.array(d['comp']).reshape(NH,NW)
img=np.zeros((NH,NW,3),np.uint8); img[isD==1]=[60,60,60]; img[comp==d['best']]=[200,120,80]
for x in range(NW):
  y=d['hemY'][x]; iy=int((yHi-y)/(yHi-yLo)*NH)
  if 0<=iy<NH: img[iy,x]=[0,255,0]
ga=np.array(d['ga']); gy=np.array(d['gy'])
for a,y in zip(ga,gy):
  x=int((a%(2*np.pi))/(2*np.pi)*NW); iy=int((yHi-y)/(yHi-yLo)*NH)
  if 0<=iy<NH: img[max(0,iy-1):iy+2,max(0,x-1):x+2]=[255,255,0]
Image.fromarray(img).resize((NW*2,NH*2),Image.NEAREST).save(Q+'off_mask.png')
st=np.fromfile(Q+'off_stex.rgba',np.uint8).reshape(512,512,4)[:,:,:3]; Image.fromarray(np.clip(st.astype(int)*3,0,255).astype(np.uint8)).save(Q+'off_stex.png')
nt=np.fromfile(Q+'off_ntex.rgba',np.uint8).reshape(512,512,4)[:,:,:3]; Image.fromarray(nt).save(Q+'off_ntex.png')
lt=np.fromfile(Q+'off_ltex.rgba',np.uint8).reshape(-1,512,4)[:,:,:3]; Image.fromarray(lt).save(Q+'off_ltex.png')
LW,LH=d['LW'],d['LH']; Lr=np.array(d['Lr'],dtype=float).reshape(LH,LW); im2=np.nan_to_num(Lr/0.1*255).clip(0,255).astype(np.uint8); im2=np.stack([im2,im2,im2],-1); ks=np.array(d['keptSkin']).reshape(LH,LW); im2[ks==1,2]=255
Image.fromarray(im2).resize((LW*4,LH*2),Image.NEAREST).save(Q+'off_lr.png')
print(d['slit']['yA'], d['slit']['th0'])
