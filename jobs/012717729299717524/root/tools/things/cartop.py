# how high each car's top is, seen from above: every 5 cm along it, every 10 cm out from its middle (both sides the same). One byte a spot, in centimetres
#   THINGS_WORK=<where run.sh worked> python cartop.py [bmw ...]     (the lines to put in js/levels/carshape.js go in work/cartop.txt)
import os, sys, numpy as np, base64
WORK=os.environ.get('THINGS_WORK') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'work')
DZ,DX=0.05,0.1; OUT=[]
for n,(L,W,H) in dict(captur=(4.239,1.797,1.576),ecosport=(4.017,1.765,1.66),juke=(4.210,1.800,1.595),bmw=(5.091,1.902,1.538)).items():
    if sys.argv[1:] and n not in sys.argv[1:]: continue
    z=np.load(f'{WORK}/out/{n}.npz',allow_pickle=True); T=[]
    for v,i in (('v','i'),('gv','gi')):
        p=z[v][:,:3].astype(float); T.append(p[z[i].astype(int).reshape(-1,3)])
    T=np.concatenate(T); T=T[T[:,:,1].max(1)<H+0.03]
    nz=int(np.ceil(L/DZ)); nx=9; zs=(np.arange(nz)+0.5)*DZ-nz*DZ/2; xs=(np.arange(nx)+0.5)*DX; G=np.zeros((nz,nx))
    for t in T:
        a,b,c=t; d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
        if abs(d)<1e-10: continue
        for sx in (1,-1):
            for ix in np.where((xs*sx>=t[:,0].min())&(xs*sx<=t[:,0].max()))[0]:
                for iz in np.where((zs>=t[:,2].min())&(zs<=t[:,2].max()))[0]:
                    px,pz=xs[ix]*sx-c[0],zs[iz]-c[2]; u=((b[2]-c[2])*px+(c[0]-b[0])*pz)/d; w=((c[2]-a[2])*px+(a[0]-c[0])*pz)/d
                    if u<-1e-6 or w<-1e-6 or u+w>1+1e-6: continue
                    G[iz,ix]=max(G[iz,ix],u*a[1]+w*b[1]+(1-u-w)*c[1])
    q=np.clip(np.round(G*100),0,255).astype(np.uint8); print(n,nz,nx); print(q[::4,0].tolist()); print(q[::4,5].tolist()); print(q[::4,-1].tolist())
    OUT.append(f"  {n}: '{base64.b64encode(q.tobytes()).decode()}',")
open(WORK+'/cartop.txt','w').write('\n'.join(OUT))
