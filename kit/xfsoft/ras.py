import json,numpy as np
from PIL import Image
D=json.load(open('g.json'))
def ras(g,eye,at,fov=30,W=620,H=460,flat=0):
    P=np.array(g['p']).reshape(-1,3);N=np.array(g['n']).reshape(-1,3);C=np.array(g['c']);C=C.reshape(len(P),-1)[:,:3]
    eye=np.array(eye,float);at=np.array(at,float);f=at-eye;f/=np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f)
    q=P-eye;x=q@r;y=q@u;z=q@f;s=H/2/np.tan(np.radians(fov/2));sx=W/2+x/z*s;sy=H/2-y/z*s
    I=np.zeros((H,W,3))+np.array([.16,.24,.08]);Z=np.full((H,W),1e9)
    L=np.array([.5,.8,.35]);L/=np.linalg.norm(L)
    for t in range(0,len(P),3):
        X=sx[t:t+3];Y=sy[t:t+3];x0=max(int(X.min()),0);x1=min(int(X.max())+1,W-1);y0=max(int(Y.min()),0);y1=min(int(Y.max())+1,H-1)
        if x1<x0 or y1<y0: continue
        d=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
        if d>=-1e-9 and d<=1e-9: continue
        if d>0: pass
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
        a=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/d;b=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/d;c=1-a-b
        m=(a>=-1e-6)&(b>=-1e-6)&(c>=-1e-6)
        fn=np.cross(P[t+1]-P[t],P[t+2]-P[t])
        if fn@(eye-P[t])<0: continue
        if not m.any(): continue
        zz=a*z[t]+b*z[t+1]+c*z[t+2];m&=zz<Z[y0:y1+1,x0:x1+1]
        if not m.any(): continue
        n=a[...,None]*N[t]+b[...,None]*N[t+1]+c[...,None]*N[t+2];n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
        l=.38+.25*(n[...,1]*.5+.5)+.75*np.clip(n@L,0,1);col=(a[...,None]*C[t]+b[...,None]*C[t+1]+c[...,None]*C[t+2])*l[...,None]
        Z[y0:y1+1,x0:x1+1][m]=zz[m];I[y0:y1+1,x0:x1+1][m]=col[m]
    return Image.fromarray((np.clip(I,0,1)**(1/2.2)*255).astype('uint8'))
A=[ras(D['bone'],[.5,.75,1.1],[0,.05,0],38),ras(D['chest'],[.35,.5,.6],[0,.11,0],36),ras(D['holeGeo'],[.45,.7,.75],[0,.02,0],42),ras(D['bucket'],[.5,.85,.95],[0,.3,0],36)]
o=Image.new('RGB',(1240,920));[o.paste(a,((i%2)*620,(i//2)*460)) for i,a in enumerate(A)];o.save('out.jpg',quality=90)
