# marks.py <id>: the bare legs' skin cleaned up in the picture: each spot of skin compared with the skin round it ON THE LEG (across the picture's own patches),
# dark scan marks, cracks and the lines where patches meet painted out; and the surface detail there softened the same way. Nothing else touched
import sys;from lib import *;from PIL import ImageDraw;from scipy import ndimage as nd;from scipy.spatial import cKDTree
i=sys.argv[1];lo,hi,R=dict(charli=(.10,.45,.06),paul=(.13,.58,.024),joan=(.09,.42,.024),michael=(.12,.58,.024))[i]
col=Image.open(L+COL[i]).convert('RGB');nf=L+COL[i].replace('_col','_nrm');nrm=Image.open(nf).convert('RGB');W,H=col.size;C=np.asarray(col).astype(np.float32)/255;Nm=np.asarray(nrm.resize((W,H)) if nrm.size!=(W,H) else nrm).astype(np.float32)/255
m=load(i,L+f'q_{i}/');La=np.fromfile(L+f'q_{i}/part.bin','f4');c=m.P[m.I].mean(1);sel=np.where((La[m.I].min(1)>=2)&(c[:,1]>lo)&(c[:,1]<hi))[0];tc,_=tricol(m,sel) if 0 else (samp(m,np.einsum('bk,tkc->tbc',B,m.U[m.I[sel]])).mean(1),0)
sk=(tc[:,0]-tc[:,2]>.10)&(tc[:,0]>.28)&(tc.mean(1)<.9)&(tc[:,0]>tc[:,1]*1.12)
# (a shoe or a strap by its colour: anything that isn't skin, and what touches it, is left alone; but a small dark patch with skin all round is a mark)
pt=c[sel];kd=cKDTree(pt);nn=kd.query(pt,12)[1];frac=sk[nn].mean(1);good=(frac>.72)|(pt[:,1]>dict(charli=.20,paul=.20,joan=.17,michael=.22)[i]);sel=sel[good];skk=sk[good]
own=Image.new('L',(W,H));d=ImageDraw.Draw(own);
for tri in m.U[np.delete(m.I,sel,0)]: d.polygon([(float(u*W),float(v*H)) for u,v in tri],fill=255)
own=np.asarray(own)>0;PO=np.zeros((H,W,3),np.float32);SKT=np.zeros((H,W),bool);K=np.zeros((H,W),bool)
for f,isk in zip(sel,skk):
    a=m.U[m.I[f]]*[W,H];p=m.P[m.I[f]];x0,y0=np.floor(a.min(0)-1).astype(int);x1,y1=np.ceil(a.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W-1),min(y1,H-1)
    if x1<x0 or y1<y0: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);M_=np.array([a[1]-a[0],a[2]-a[0]]).T;dt=np.linalg.det(M_)
    if abs(dt)<1e-9: 
        cx,cy=int(a[:,0].mean().clip(0,W-1)),int(a[:,1].mean().clip(0,H-1));K[cy,cx]=1;PO[cy,cx]=p.mean(0);continue
    q=np.stack([X-a[0,0],Y-a[0,1]],-1)@np.linalg.inv(M_).T;u,v=q[...,0],q[...,1];pad=.8/np.sqrt(abs(dt));ins=(u>-pad)&(v>-pad)&(u+v<1+pad);yy,xx=np.where(ins);uu,vv=u[ins],v[ins];K[yy+y0,xx+x0]=1;SKT[yy+y0,xx+x0]|=isk;PO[yy+y0,xx+x0]=p[0]+uu[:,None]*(p[1]-p[0])+vv[:,None]*(p[2]-p[0])
# (and a little way out from each patch's edge, where nothing else is: what the picture shows at a seam from further off)
dist,ix=nd.distance_transform_edt(~K,return_indices=True);G=(dist>0)&(dist<6)&~own;ty,tx=np.where(K);P3=PO[ty,tx];cl=C[ty,tx]
rs=np.random.RandomState(1);sm=rs.permutation(np.where(SKT[ty,tx])[0])[:dict(charli=8000).get(i,30000)];kd=cKDTree(P3[sm]);S_=cl[sm];out=np.zeros_like(cl)
for a in range(0,len(P3),40000):
    dq,q=kd.query(P3[a:a+40000],128,distance_upper_bound=R);bad=~np.isfinite(dq);q[bad]=0;v=S_[q];lum=v.mean(2);lum[bad]=np.nan;od=np.argsort(np.where(bad,9,lum),1);n=(~bad).sum(1);k=np.clip((n*.6).astype(int),0,127)      # (a little lighter than the middle one: marks are dark)
    j0=np.clip((n*.42).astype(int),0,127);acc=np.zeros((len(q),3));cnt=np.zeros(len(q))
    for s in range(128): w=(s>=j0)&(s<=np.maximum(j0,(n*.78).astype(int)));z=od[:,s];acc+=v[np.arange(len(q)),z]*w[:,None];cnt+=w
    out[a:a+40000]=acc/cnt[:,None]
new=out+np.clip(cl-out,-.022,.04);O=C.copy();O[ty,tx]=new;gy,gx=np.where(G);O[gy,gx]=O[ix[0][gy,gx],ix[1][gy,gx]];print(i,(W,H),'skin texels',K.sum(),'changed',(np.abs(new-cl).max(1)>.03).sum())
n=Nm[ty,tx];fl=np.array([.5,.5,1.]);_,jx=nd.distance_transform_edt(~K,return_indices=True);F_=Nm[jx[0],jx[1]];bl=np.stack([nd.gaussian_filter(F_[...,k],5) for k in range(3)],2)[ty,tx];nn=fl+np.clip(bl-fl,-.10,.10)+np.clip(n-bl,-.03,.03);No=Nm.copy();No[ty,tx]=nn;No[gy,gx]=No[ix[0][gy,gx],ix[1][gy,gx]]
Image.fromarray((O*255+.5).clip(0,255).astype(np.uint8)).save(L+f'{i}_leg_col.png');z=Image.fromarray((No*255+.5).clip(0,255).astype(np.uint8));z=z.resize(nrm.size,Image.LANCZOS) if nrm.size!=(W,H) else z;z.save(L+f'{i}_leg_nrm.png')
Image.fromarray((O*255+.5).clip(0,255).astype(np.uint8)).save(L+f'{i}_col90.webp',quality=90,method=6);z.save(L+f'{i}_nrm90.webp',quality=90,method=6)
