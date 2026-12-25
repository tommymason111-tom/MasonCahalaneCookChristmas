import bpy, numpy as np, json, struct, io
from PIL import Image
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/suitsw/'
d=np.load(W+'jimmy.npz'); P=d['pos'].astype(float); F=d['ix']; U=d['under'][:,0]>0; N=d['nrm']
f=P[(P[:,1]<0.12)&(P[:,0]>0)&~U]; print('foot L',f.min(0),f.max(0))
for y in (0.01,0.04,0.08,0.12,0.2,0.3,0.4):
    q=P[(abs(P[:,1]-y)<0.012)&(P[:,0]>0)&~U]; print('y',y,q.min(0).round(3),q.max(0).round(3))
for z in np.arange(-.19,.15,.03):
    q=f[abs(f[:,2]-z)<0.012]
    if len(q): print('z',round(z,2),q.min(0).round(3),q.max(0).round(3),len(q))
u=P[U]; print('under',u.min(0),u.max(0))
for y in np.arange(.5,1.0,.05):
    q=P[(abs(P[:,1]-y)<0.02)&(P[:,0]>0)&U]
    if len(q): print('under y',round(y,2),q.min(0).round(3),q.max(0).round(3),len(q))
h=F[(P[F][:,:,0]>0.74).all(1)]; print('hand tris',len(h)); q=P[np.unique(h)]; print(q.min(0),q.max(0))
b=open(W+'../t/suits/assets/family/jimmy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bv=j['bufferViews'][1]; o=20+n+8+bv.get('byteOffset',0); im=Image.open(io.BytesIO(b[o:o+bv['byteLength']])).convert('RGB'); print(im.size)
a=np.asarray(im); uv=d['uv']; c=a[np.clip((uv[:,1]%1*a.shape[0]).astype(int),0,a.shape[0]-1),np.clip((uv[:,0]%1*a.shape[1]).astype(int),0,a.shape[1]-1)]
np.save(W+'vcol.npy',c)
for y in np.arange(1.5,1.70,.02):
    m=(abs(P[:,1]-y)<0.01)&(abs(P[:,0])<0.12)&~U; q=P[m]; w=c[m].astype(int); sk=(w[:,0]-w[:,2]>45); print(round(y,2),'n',m.sum(),'skin',sk.sum(),'skin r',(np.hypot(q[sk][:,0],q[sk][:,2]).max().round(3) if sk.any() else None),'shirt zmax',(q[~sk][:,2].max().round(3) if (~sk).any() else None),'skin z',((q[sk][:,2].min().round(3),q[sk][:,2].max().round(3)) if sk.any() else None))
