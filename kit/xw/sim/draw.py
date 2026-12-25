import sys,json,numpy as np
sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/xw/mk')
from kit import shot
from PIL import Image
# draw.py out.jpg cols W H file ex,ey,ez ax,ay,az fov ...
out,cols,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); a=sys.argv[5:]; ims=[]; cache={}
def rd(f):
    b=open(f,'rb').read(); nv,ni=np.frombuffer(b,np.int32,2); o=8; r={}
    for k,n in (('P',3),('N',3),('C',3),('A',1),('M',1),('FL',3)): r[k]=np.frombuffer(b,np.float32,nv*n,o).reshape(-1,n) if n>1 else np.frombuffer(b,np.float32,nv,o); o+=nv*n*4
    r['F']=np.frombuffer(b,np.int32,ni,o).reshape(-1,3); return r
for i in range(0,len(a),4):
    if a[i] not in cache: cache[a[i]]=rd(a[i])
    ims.append(shot(cache[a[i]],[float(x) for x in a[i+1].split(',')],[float(x) for x in a[i+2].split(',')],float(a[i+3]),W,H,2))
rows=[np.concatenate(ims[i:i+cols]+[np.zeros_like(ims[0])]*(cols-len(ims[i:i+cols])),1) for i in range(0,len(ims),cols)]; Image.fromarray(np.concatenate(rows,0)).save(out,quality=90)
