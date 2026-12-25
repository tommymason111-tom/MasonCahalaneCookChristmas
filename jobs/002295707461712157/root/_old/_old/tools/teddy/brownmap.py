# (before brown.py) WHERE ON HIM EVERY DOT OF TEDDY'S PICTURE IS, round his eyes and on his feet: read straight out of assets/teddy/teddy.bin.
#   brownmap.py <assets/teddy/teddy.bin> <folder for maps.npz>      (python with numpy and pillow)
import sys, gzip, struct, json, numpy as np
from PIL import Image, ImageDraw
from collections import defaultdict
X, Y = 4096, 2048; z = gzip.decompress(open(sys.argv[1], 'rb').read()); k = struct.unpack('<I', z[:4])[0]; H = json.loads(z[4:4 + k]); b = z[4 + k:]; N = H['n'][-1]; g = lambda q, t, c: np.frombuffer(b, t, N * c, H[q]).reshape(-1, c)
P = g('pos', '<i2', 4)[:, :3] / 32767; NO = g('nor', np.int8, 4)[:, :3] / 127; UV = g('uv', '<u2', 2) / 65535; WI = g('wi', np.uint8, 4); WW = g('ww', np.uint8, 4) / 255; T = np.frombuffer(b, '<u2', H['tris'][0] * 3, H['i0']).reshape(-1, 3); names = [q[0] for q in H['bones']]
def W(*pre): return (WW * np.isin(WI, [i for i, n in enumerate(names) if n.startswith(pre)])).sum(1)
white=np.ptp(UV[T],axis=1).max(1)<1e-4      # (his mouth, teeth, collar: they bring their own colour)
head=W('head','eye','lid','brow','jaw','nose'); paw=W('wrist','ftoe','hock','htoe')
c=P[T].mean(1); use=~white&(((head[T].min(1)>.5)&(c[:,2]>.27)&(c[:,1]>.35)&(c[:,1]<.45))|((c[:,1]<.05)&(paw[T].min(1)>.3)))
print(use.sum(),'triangles'); pos=np.zeros((Y,X,3),np.float32); nor=np.zeros((Y,X,3),np.float32); hit=np.zeros((Y,X),np.uint8); tr=np.full((Y,X),-1,np.int32); clash=0
uv=UV*[X,Y]-.5
for i in np.nonzero(use)[0]:
    t=T[i]; (a,e),(b_,f),(c_,g)=uv[t]; x0,x1=int(np.floor(min(a,b_,c_)-1.5)),int(np.ceil(max(a,b_,c_)+1.5)); y0,y1=int(np.floor(min(e,f,g)-1.5)),int(np.ceil(max(e,f,g)+1.5)); x0=max(x0,0);y0=max(y0,0);x1=min(x1,X-1);y1=min(y1,Y-1)
    D=(f-g)*(a-c_)+(c_-b_)*(e-g)
    if abs(D)<1e-9: continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); l0=((f-g)*(gx-c_)+(c_-b_)*(gy-g))/D; l1=((g-e)*(gx-c_)+(a-c_)*(gy-g))/D; l2=1-l0-l1; ins=np.minimum(np.minimum(l0,l1),l2); L=np.stack([l0,l1,l2],-1)
    # inside, or the edge dots just outside it that the smoothing reaches
    ar=abs(D); e0=np.hypot(b_-c_,f-g); e1=np.hypot(a-c_,e-g); e2=np.hypot(a-b_,e-f); far=np.maximum(np.maximum(-l0*ar/max(e0,1e-6),-l1*ar/max(e1,1e-6)),-l2*ar/max(e2,1e-6)); h=hit[y0:y1+1,x0:x1+1]; m=(ins>=0)|((far<1.6)&(h==0)); m2=m&~((h==2)&(ins<0))
    if (m2&(h==2)&(ins>1e-3)).any():
        q=m2&(h==2)&(ins>.02); 
        if q.any(): d=np.linalg.norm(L[q]@P[t]-pos[y0:y1+1,x0:x1+1][q],axis=1); clash+=(d>.004).sum()
    k=np.clip(L[m2],0,1); k/=k.sum(1,keepdims=True); pos[y0:y1+1,x0:x1+1][m2]=k@P[t]; nor[y0:y1+1,x0:x1+1][m2]=k@NO[t]; h[m2]=np.where(ins[m2]>=0,2,1); tr[y0:y1+1,x0:x1+1][m2]=i
I=Image.new('L',(4096,2048)); D=ImageDraw.Draw(I); uv=UV[T]*[4096,2048]
for t in uv: D.polygon([tuple(x) for x in t],fill=255,outline=255)
free = (np.asarray(I)==0)
# hollows between the toes: how far in from the fur round about each point is
f=np.nonzero(P[:,1]<.06)[0]; con=np.zeros(len(P),np.float32); p=P[f]; n=NO[f]
for i in range(0,len(f),500):
    d=p[i:i+500,None]-p[None]; r=(d**2).sum(-1); w=np.exp(-r/.0055**2)*(r<.012**2); mid=(w[...,None]*p[None]).sum(1)/w.sum(1)[:,None]; con[f[i:i+500]]=((mid-p[i:i+500])*n[i:i+500]).sum(1)
print('hollow',np.percentile(con[f],[1,25,50,75,90,99]).round(5)); c=np.clip((con-.0003)/.0016,0,1)
out=np.zeros(hit.shape,np.float32)
# (by the nearest point: spread over each triangle by its corners)
low=(hit>0)&(pos[...,1]<.06); q=pos[low]; key=np.round(p/.004).astype(int); from collections import defaultdict; g=defaultdict(list); [g[tuple(k)].append(i) for i,k in enumerate(key)]
kk=np.round(q/.004).astype(int); u,inv=np.unique(kk,axis=0,return_inverse=True); inv=inv.ravel(); res=np.zeros(len(q),np.float32); od=np.argsort(inv,kind='stable'); st=np.searchsorted(inv[od],np.arange(len(u)+1)); cf=c[f]
for j,a in enumerate(u):
    near=[i for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for i in g.get((a[0]+dx,a[1]+dy,a[2]+dz),())]; sel=od[st[j]:st[j+1]]
    if near: d=((q[sel][:,None]-p[near][None])**2).sum(-1); w=np.exp(-d/.0030**2)+1e-9; res[sel]=(w@cf[near])/w.sum(1)
out[low]=res; np.savez(sys.argv[2]+'/maps.npz',pos=pos,nor=nor,hit=hit,con=out,free=free); print('dots',int((hit>0).sum()))
