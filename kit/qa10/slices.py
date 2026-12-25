import json, numpy as np
from PIL import Image, ImageDraw
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
o=json.load(open(Q+'off.json')); d=json.load(open(Q+'sophie_dump.json'))
P=np.array(d['pos']).reshape(-1,3)
sp=np.array(o['sp']).reshape(-1,3); lp=np.array(o['lp']).reshape(-1,3); NC1=o['NC']+1; NR=o['NR']; NA1=o['NA']+1; NL=o['NL']
S=260; sc=S/0.5
rows=[1,3,5,7,9,11,13]
W=Image.new('RGB',(S*len(rows),S+20),(255,255,255)); dr=ImageDraw.Draw(W)
for i,j in enumerate(rows):
  ring=sp[j*NC1:(j+1)*NC1]; y=ring[:,1].mean()
  ox=i*S+S/2; oz=S/2
  m=np.abs(P[:,1]-y)<0.004
  for p in P[m]: dr.point((ox+p[0]*sc, oz-p[2]*sc),(180,180,180))
  dr.line([(ox+p[0]*sc, oz-p[2]*sc) for p in ring],fill=(0,160,0),width=2)
  for s in range(2):
    L=lp[s*NL*NA1:(s+1)*NL*NA1].reshape(NL,NA1,3); jj=np.argmin(np.abs(L[:,0,1]-y)); r=L[jj]
    dr.line([(ox+p[0]*sc, oz-p[2]*sc) for p in r],fill=(0,0,255) if s==0 else (255,0,0),width=1)
  dr.text((i*S+4,S+4),f'row {j} y={y:.2f}',fill=(0,0,0))
  dr.line([(ox-5,oz),(ox+5,oz)],fill=(0,0,0)); 
W.save(Q+'slices.png'); print('ok')
