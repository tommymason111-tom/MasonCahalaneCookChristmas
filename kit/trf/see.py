import gzip,json,struct,sys
import numpy as np
from PIL import Image,ImageDraw
G='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/traffic/assets/parked/drivers'
b=gzip.open(G+'.tex').read(); n=struct.unpack('<I',b[:4])[0]; L=json.loads(b[4:4+n]); at=4+n; tex=np.asarray(Image.open(G+'.webp').convert('RGB')).astype(float)
W=340; out=Image.new('RGB',(W*8,W*2),'#9ab'); 
for q,d in enumerate(L):
    g=lambda k,t,w: np.frombuffer(b,t,d['n']*w,at+d[k]).reshape(-1,w).astype(float)
    P=g('p','<i2',4)[:,:3]/32767; N=g('k','i1',4)[:,:3]/127; U=g('u','<u2',2)/65535; F=g('f','<i2',4)[:,:3]/32767*2; B=g('b','u1',4); I=np.frombuffer(b,'<u2',d['t']*3,at+d['i']).reshape(-1,3)
    for v,(yaw,fist) in enumerate([(0.0,0),(-0.9,1)]):
        for r in range(2):
            Q=P+F*fist; a=yaw+(1.57 if r else 0); c,s=np.cos(a),np.sin(a); X=Q[:,0]*c+Q[:,2]*s; Z=-Q[:,0]*s+Q[:,2]*c; Y=Q[:,1]; nz=-N[:,0]*s+N[:,2]*c
            im=Image.new('RGB',(W,W),'#9ab'); D=ImageDraw.Draw(im); o=np.argsort(Z[I].mean(1)); sc=W/1.15
            for t in I[o]:
                u=U[t].mean(0); col=tex[min(1023,int(u[1]*1024)),min(1023,int(u[0]*1024))]; reg=int(round(B[t[0]][1]/32)); dye={1:(.35,.45,.9),2:(1.5,)*3,3:(.3,.3,.35),4:(1.4,1.3,1.2)}.get(reg,(1,1,1)); l=.45+.55*max(0,nz[t].mean()); D.polygon([(W/2+X[i]*sc,W*.25-Y[i]*sc) for i in t],fill=tuple(int(min(255,c_*k*l)) for c_,k in zip(col,dye)))
            D.line([(W/2,W*.25-6),(W/2,W*.25+6)],fill='red'); out.paste(im,(W*(q*2+v),W*r))
out.save('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/trf/drivers.png')
