# seams.py <id>: bare arms: the pale lines where the pieces of the skin picture join, painted out from the skin inside each piece
import sys; from lib import *
from PIL import ImageDraw
from scipy import ndimage as nd
i=sys.argv[1];COL.update(charli='charli_leg_col.png',jimmy='jimmy_atlas_col.png');X0=float(sys.argv[3]) if len(sys.argv)>3 else .40;TH=float(sys.argv[4]) if len(sys.argv)>4 else .10;m=load(i);W,H=Image.open(L+COL[i]).size;im=np.asarray(Image.open(L+COL[i]).convert('RGB')).astype(np.float32);print(W,H)
C=m.C;col,_=tricol(m);sk=(np.abs(C[:,0])>X0)&(C[:,1]>1.15)&((col[:,0]-col[:,2])>TH)
print('skin tris',sk.sum(),'x',np.abs(C[sk,0]).min().round(2),np.abs(C[sk,0]).max().round(2))
def ras(sel):
    g=Image.new('L',(W,H));d=ImageDraw.Draw(g)
    for t in m.U[m.I[sel]]:
        q=[(float(u%1.0000001*W),float(v%1.0000001*H)) for u,v in t];d.polygon(q,fill=255,outline=255)
    return np.asarray(g)>0
arm=ras(sk);allm=ras(np.ones(len(m.I),bool));R=int(sys.argv[2]) if len(sys.argv)>2 else 9
dist=nd.distance_transform_edt(allm);edge=arm&(dist<R);core=arm&(dist>=R);print('arm px',arm.sum(),'edge',edge.sum(),'core',core.sum())
lum=im.mean(2);print('lum edge',lum[arm&(dist<3)].mean().round(1),lum[arm&(dist>=3)&(dist<6)].mean().round(1),lum[arm&(dist>=6)&(dist<9)].mean().round(1),lum[arm&(dist>=9)&(dist<14)].mean().round(1),lum[arm&(dist>=14)].mean().round(1))
ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True)
near=nd.binary_dilation(arm,iterations=10)&(~allm|arm)&~core      # (and out past the edge, so nothing pale bleeds in from beyond it)
sm=np.stack([nd.gaussian_filter(np.where(core,im[...,c],0),3)/np.maximum(nd.gaussian_filter(core.astype(np.float32),3),1e-3) for c in range(3)],2)
fill=sm[ix[0],ix[1]];out=im.copy();k=np.clip((R+3-dist)/4,0,1)[...,None];out[near]=fill[near]
# soften the fill along the edge
b=np.stack([nd.gaussian_filter(out[...,c],2.5) for c in range(3)],2);out[near]=b[near]
band=core&(dist<R+4);t=((dist-R)/4)[...,None];out=np.where(band[...,None],out*np.clip(t,0,1)+b*(1-np.clip(t,0,1)),out)
Image.fromarray(out.round().clip(0,255).astype(np.uint8)).save(L+f'{i}_seam_col.png')
# THE TONES MADE TO MEET: at every join each piece takes half the difference, eased out over the piece
def blend(out,rounds=2):
    for rr in range(rounds):
        T=m.I[sk];uv=np.unique(T);lut=-np.ones(len(m.P),int);_,iu,inv=np.unique(np.c_[m.w[uv],np.round(m.U[uv]*8192).astype(int)],axis=0,return_index=True,return_inverse=True);inv=inv.ravel();lut[uv]=inv;n=len(iu);T2=lut[T];w=m.w[uv][iu];U=m.U[uv][iu]
        # (each point's own colour in each piece: the mean of a small spot round it, inside the piece)
        lab,_=nd.label(arm);o32=nd.gaussian_filter1d(nd.gaussian_filter1d(out,2,axis=0),2,axis=1)
        x=np.clip((U[:,0]%1.0000001*W).astype(int),0,W-1);y=np.clip((U[:,1]%1.0000001*H).astype(int),0,H-1);c=o32[y,x]
        nw=w.max()+1;cnt=np.bincount(w,minlength=nw);mean=np.stack([np.bincount(w,c[:,k],nw)/np.maximum(cnt,1) for k in range(3)],1);seam=cnt[w]>1;D=np.where(seam[:,None],(mean[w]-c),0.)
        print('seam points',seam.sum(),'biggest step',np.abs(D).max().round(1),'mean',np.abs(D[seam]).mean().round(2))
        e=np.unique(np.sort(np.concatenate([T2[:,[0,1]],T2[:,[1,2]],T2[:,[2,0]]]),1),axis=0);G=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();dg=np.maximum(np.asarray(G.sum(1)).ravel(),1)
        D0=D.copy()
        for _ in range(12): D=.97*(G@D)/dg[:,None];D[seam]=D0[seam]
        fld=np.zeros((H,W,3),np.float32);got=np.zeros((H,W),bool)
        for t in T2:
            p=np.c_[U[t,0]%1.0000001*W,U[t,1]%1.0000001*H];x0,y0=np.floor(p.min(0)-3).astype(int);x1,y1=np.ceil(p.max(0)+4).astype(int);x0,y0=max(0,x0),max(0,y0);x1,y1=min(W,x1),min(H,y1);X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);a,b,q=p;den=(b[1]-q[1])*(a[0]-q[0])+(q[0]-b[0])*(a[1]-q[1])
            if abs(den)<1e-6: continue
            l0=((b[1]-q[1])*(X-q[0])+(q[0]-b[0])*(Y-q[1]))/den;l1=((q[1]-a[1])*(X-q[0])+(a[0]-q[0])*(Y-q[1]))/den;l2=1-l0-l1;ins=(l0>-1e-3)&(l1>-1e-3)&(l2>-1e-3);l=np.clip(np.stack([l0,l1,l2],2),0,1);l/=l.sum(2,keepdims=True)
            v=l@D[t];sl=(slice(y0,y1),slice(x0,x1));f=fld[sl];g=got[sl];f[ins]=v[ins];g[ins]=True
        jx=nd.distance_transform_edt(~got,return_distances=False,return_indices=True);zone=nd.binary_dilation(got,iterations=8)&(~allm|arm);out=np.where(zone[...,None],out+fld[jx[0],jx[1]],out)
    return out
out=blend(out,3);Image.fromarray(out.round().clip(0,255).astype(np.uint8)).save(L+f'{i}_seam_col.png')

Image.fromarray(out.round().clip(0,255).astype(np.uint8)).save(L+f'{i}_seam_col.webp',quality=90,method=6)
