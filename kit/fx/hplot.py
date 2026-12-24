import json, sys, numpy as np
from PIL import Image, ImageDraw
P='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/'
ids=sys.argv[1].split(','); S=4; tiles=[]
for id in ids:
  d=json.load(open(P+f'hd_{id}.json'))
  for side in ['lArmL']:
    V=np.array(d[side]['V'],float); F=np.array(d[side]['F'],int).reshape(-1,3)
    t,u,p=V[:,0],V[:,1],V[:,2]; rgb=V[:,3:6]
    W,H=int((u.max()-u.min())*S)+20, int((t.max()-t.min())*S)+20
    ims=[]
    for mode in ['tex','depth']:
      im=Image.new('RGB',(W,H),'white'); dr=ImageDraw.Draw(im)
      order=np.argsort(p) if mode=='tex' else np.argsort(-p)
      for f in F[np.argsort(p[F].mean(1))]:
        xs=[(u[k]-u.min())*S+10 for k in f]; ys=[(t.max()-t[k])*S+10 for k in f]
        if mode=='tex': c=tuple(int(x) for x in rgb[f].mean(0))
        else: z=(p[f].mean()-p.min())/(p.max()-p.min()+1e-9); c=(int(255*z),int(120),int(255*(1-z)))
        dr.polygon(list(zip(xs,ys)),fill=c)
      dr.line([(0,(t.max()-0)*S+10),(W,(t.max()-0)*S+10)],fill=(0,0,0)); dr.line([(0,(t.max()-d[side]['j2'])*S+10),(W,(t.max()-d[side]['j2'])*S+10)],fill=(90,90,90))
      dr.text((3,3),id+' '+mode,fill=(255,0,0)); ims.append(im)
    tiles.append(ims)
Wt=sum(max(a.width for a in t)*1 for t in tiles); Ht=max(t[0].height+t[1].height for t in tiles)
out=Image.new('RGB',(sum(t[0].width for t in tiles),Ht),'white'); x=0
for t in tiles: out.paste(t[0],(x,0)); out.paste(t[1],(x,t[0].height)); x+=t[0].width
out.save(P+sys.argv[2])
