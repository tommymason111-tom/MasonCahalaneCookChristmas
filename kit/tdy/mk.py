import numpy as np
from rd import *; from PIL import Image, ImageDraw
z=np.load('b.npz'); 
def pt(w,L): return np.array([np.nanmedian(w[y-3:y+4,x-3:x+4].reshape(-1,3),axis=0) for x,y in L])
L=pt(z['a'],[(374,335),(398,398),(438,478),(474,556),(518,628),(556,700),(592,770)]); R=pt(z['c'],[(568,335),(545,408),(516,484),(480,556),(440,620),(400,690)])
print(L.round(4).tolist(),R.round(4).tolist()); print(np.linalg.norm(np.diff(L,axis=0),axis=1).round(4),np.linalg.norm(np.diff(R,axis=0),axis=1).round(4)); np.savez('w/tears.npz',L=L,R=R)
M=dict(np.load('maps.npz')); H,b,s=shape(A+'teddy.bin'); P=s['pos']; T=s['tri'][0]
I=Image.new('L',(4096,2048)); D=ImageDraw.Draw(I); uv=s['uv'][T]*[4096,2048]
for t in uv: D.polygon([tuple(x) for x in t],fill=255,outline=255)
M['free']=(np.asarray(I)==0)
# hollows between the toes: how far in from the fur round about each point is
f=np.nonzero(P[:,1]<.06)[0]; con=np.zeros(len(P),np.float32); p=P[f]; n=s['nor'][f]
for i in range(0,len(f),500):
    d=p[i:i+500,None]-p[None]; r=(d**2).sum(-1); w=np.exp(-r/.0055**2)*(r<.012**2); mid=(w[...,None]*p[None]).sum(1)/w.sum(1)[:,None]; con[f[i:i+500]]=((mid-p[i:i+500])*n[i:i+500]).sum(1)
print('hollow',np.percentile(con[f],[1,25,50,75,90,99]).round(5)); c=np.clip((con-.0003)/.0016,0,1)
hit=M['hit']; out=np.zeros(hit.shape,np.float32); X=4096
# (by the nearest point: spread over each triangle by its corners)
pos=M['pos']; low=(hit>0)&(pos[...,1]<.06); q=pos[low]; key=np.round(p/.004).astype(int); from collections import defaultdict; g=defaultdict(list); [g[tuple(k)].append(i) for i,k in enumerate(key)]
kk=np.round(q/.004).astype(int); u,inv=np.unique(kk,axis=0,return_inverse=True); inv=inv.ravel(); res=np.zeros(len(q),np.float32); od=np.argsort(inv,kind='stable'); st=np.searchsorted(inv[od],np.arange(len(u)+1)); cf=c[f]
for j,a in enumerate(u):
    near=[i for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for i in g.get((a[0]+dx,a[1]+dy,a[2]+dz),())]; sel=od[st[j]:st[j+1]]
    if near: d=((q[sel][:,None]-p[near][None])**2).sum(-1); w=np.exp(-d/.0030**2)+1e-9; res[sel]=(w@cf[near])/w.sum(1)
out[low]=res; M['con']=out; np.savez('w/maps.npz',**M)
W='../teddy/work/'; base=np.asarray(Image.open(A+'teddy.webp').convert('RGB')).copy(); src=Image.new('RGB',(4096,2048)); src.paste(Image.open(W+'img4.jpg').convert('RGB'),(0,0)); src.paste(Image.open(W+'img1.jpg').convert('RGB'),(2048,0)); src=np.asarray(src); us=~M['free']; print('the first picture against the one in the game:',np.abs(src.astype(int)-base)[us].mean()); base[us]=src[us]; Image.fromarray(base).save('w/was.png')
