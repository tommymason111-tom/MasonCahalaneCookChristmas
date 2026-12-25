import struct,json,io,sys,numpy as np
from PIL import Image
R=sys.argv[1]; d=open(R+'/assets/light/tewkes_out.lo.lit','rb').read(); n=struct.unpack('<I',d[:4])[0]; j=json.loads(d[4:4+n]); b=d[4+n:]
a=j['air']; print({k:j[k] for k in j if k not in('charts','air')}); print({k:v for k,v in a.items()}, 'charts', len(j['charts']))
lin=lambda v: np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
im=np.asarray(Image.open(io.BytesIO(b[a['at']:a['at']+a['len']])).convert('RGB')); nx,ny,nz=a['n']; V=np.zeros((6,nx,ny,nz,3))
for s in range(6*ny): r,c=divmod(s,a['cols']); V[s//ny,:,s%ny]=np.moveaxis(lin(im[r*nz:(r+1)*nz,c*nx:(c+1)*nx]/255.)*a['k'],0,1)
SC=1.1168 if len(sys.argv)<3 else float(sys.argv[2]); x0,x1,z0,z1=6.2*SC,8.35*SC,-15.7*SC,-12.74*SC; X0,X1,Z0,Z1,Y0,T=a['box']
cx=X0+(np.arange(nx)+.5)*(X1-X0)/nx; cz=Z0+(np.arange(nz)+.5)*(Z1-Z0)/nz; I=np.where((cx>x0)&(cx<x1))[0]; K=np.where((cz>z0)&(cz<z1))[0]; print('shed',[round(v,2) for v in(x0,x1,z0,z1)],'cells',cx[I].round(2),cz[K].round(2),'heights',[round(Y0+T*((q+.5)/ny)**2,2) for q in range(ny)])
for q in range(5): print('height',q,'mean of six ways'); print(V[:,I][:,:,q][:,:,K].mean((0,3)).round(2))
print('open lawn cell',V[:,(np.abs(cx-3.3)).argmin(),3,(np.abs(cz+14)).argmin()].round(2).tolist())
for c in j['charts']:
    ax=c[0]; m=[0,0,0]; m[ax]=c[2]; o=[q for q in range(3) if q!=ax]; m[o[0]]=(c[3]+c[5])/2; m[o[1]]=(c[4]+c[6])/2
    if x0-.3<m[0]<x1+.3 and z0-.3<m[2]<z1+.8 and m[1]<2.8: print(c)
