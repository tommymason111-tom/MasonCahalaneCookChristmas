import numpy as np
from PIL import Image
# a little picture-maker: orthographic, looking along -dir with up; shape s (rd.shape), picture pic (float 0..1 array), returns an image
def see(s, pic, eye, at, up=(0,1,0), size=0.2, W=700, H=700, tris=0, light=(.4,.8,.5), pos=None, nor=None, where=False):
    P=s['pos'] if pos is None else pos; N=s['nor'] if nor is None else nor; T=s['tri'][tris]; at=np.array(at,float); d=np.array(eye,float)-at; d/=np.linalg.norm(d); r=np.cross(up,d); r/=np.linalg.norm(r); u=np.cross(d,r)
    q=P-at; k=W/size; x=q@r*k+W/2; y=H/2-q@u*k; z=q@d; zb=np.full((H,W),-1e9); im=np.full((H,W,3),(.35,.45,.55)); wh=np.full((H,W,3),np.nan); ph,pw=pic.shape[:2]; L=np.array(light,float); L/=np.linalg.norm(L); n=N/np.linalg.norm(N,axis=1,keepdims=True)
    fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])@d; X,Y,Z=x[T],y[T],z[T]
    for i in np.nonzero(fn>0)[0]:
        a,b,c=X[i]; e,f,g=Y[i]; x0,x1=int(max(0,np.floor(min(a,b,c)))),int(min(W-1,np.ceil(max(a,b,c)))); y0,y1=int(max(0,np.floor(min(e,f,g)))),int(min(H-1,np.ceil(max(e,f,g))))
        if x1<x0 or y1<y0: continue
        D=(f-g)*(a-c)+(c-b)*(e-g)
        if abs(D)<1e-12: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); l0=((f-g)*(gx-c)+(c-b)*(gy-g))/D; l1=((g-e)*(gx-c)+(a-c)*(gy-g))/D; l2=1-l0-l1; m=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)
        if not m.any(): continue
        zz=l0*Z[i][0]+l1*Z[i][1]+l2*Z[i][2]; m&=zz>zb[y0:y1+1,x0:x1+1]
        if not m.any(): continue
        t=T[i]; w=np.stack([l0[m],l1[m],l2[m]],1); uv=w@s['uv'][t]; col=w@s['col'][t][:,:3]; nn=w@n[t]; sh=.62+.38*np.clip(nn@L,0,1); px=pic[np.clip((uv[:,1]*ph).astype(int),0,ph-1),np.clip((uv[:,0]*pw).astype(int),0,pw-1)]
        sub=(gy[m],gx[m]); zb[sub]=zz[m]; wh[sub]=w@P[t]; im[sub]=np.clip(px*col**(1/2.2)*sh[:,None],0,1)
    return (Image.fromarray((im*255).astype(np.uint8)), wh) if where else Image.fromarray((im*255).astype(np.uint8))
def row(L): W=sum(i.width for i in L); o=Image.new('RGB',(W,max(i.height for i in L))); x=0; [o.paste(i,(sum(j.width for j in L[:k]),0)) for k,i in enumerate(L)]; return o
