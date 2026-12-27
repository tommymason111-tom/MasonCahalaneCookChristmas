# palms.py: how the palms of Sophie, Lisa, Joan and Paul were evened out (the scans were lit from above, so the palms were dark and blotchy). Three parts: reading a model, evening out, and putting the new picture back into the model. Then run tools/maketex.mjs for them.
# ---- pl.py
import numpy as np, re, json, sys
from PIL import Image; Image.MAX_IMAGE_PIXELS=None
S='/path/to/work/'
COL=dict(tommy='tommy_seam',charli='charli_seam',karen='karen_seam',paul='paul_leg',lisa='lisa_new',michael='michael_leg',sophie='sophie_new',jimmy='jimmy_seam',joan='joan_leg')
H=dict(tommy=1.68,paul=1.70,karen=1.70,charli=1.68,lisa=1.70,michael=1.83,sophie=1.60,jimmy=1.88,joan=1.57)
src=open(S+'sw/all/js/xmas/fingermarks.js').read()
FM={}
for m in re.finditer(r'(\w+): \{\s*lArmL: \{ r: ([\d.]+), f: (\[\[.*?\]\]) \},\s*lArmR: \{ r: ([\d.]+), f: (\[\[.*?\]\]) \}',src,re.S): FM[m[1]]={'L':(float(m[2]),np.array(json.loads(m[3]))),'R':(float(m[4]),np.array(json.loads(m[5])))}
class O: pass
def load(n):
    o=O(); r=lambda f,t,k:np.fromfile(f'{S}palm/{n}/{f}.bin',t).reshape(-1,k); P=r('pos','f4',3).astype(float); o.N=r('nrm','f4',3).astype(float); o.U=r('uv','f4',2).astype(float); o.I=r('idx','u4',3).astype(int)
    k=H[n]/np.ptp(P[:,1]); P=P*k; P[:,1]-=P[:,1].min(); o.P=P; o.img=np.asarray(Image.open(f'{S}lisa/{COL[n]}_col.png').convert('RGB')).astype(np.float32); o.h,o.w=o.img.shape[:2]
    o.C=P[o.I].mean(1); o.FN=o.N[o.I].mean(1); o.FN/=np.maximum(np.linalg.norm(o.FN,axis=1,keepdims=True),1e-9)
    u=o.U[o.I].mean(1); o.tc=o.img[np.clip((u[:,1]%1.0000001*o.h).astype(int),0,o.h-1),np.clip((u[:,0]%1.0000001*o.w).astype(int),0,o.w-1)]
    o.side={}
    for s in 'LR':
        r_,f=FM[n][s]; b,t=f[:,:3],f[:,3:]; ax=(t[1:4]-b[1:4]).mean(0); 
        knu=b[:4].mean(0); side=b[0]-b[3]; side/=np.linalg.norm(side)
        # the hand's own way: from the wrist to the knuckles, taken as the arm's way (elbow side points)
        sg=1 if s=='L' else -1; q=(o.C[:,0]*sg>abs(knu[0])-.30)&(o.C[:,0]*sg<abs(knu[0])-.13)&(np.abs(o.C[:,1]-knu[1])<.2)&(np.abs(o.C[:,2]-knu[2])<.25); el=o.C[q].mean(0) if q.any() else knu-ax*3
        a=knu-el; a/=np.linalg.norm(a); f0=ax/np.linalg.norm(ax); d=a; up=np.cross(d,side)*(1 if s=='L' else -1); up/=np.linalg.norm(up)
        o.side[s]=dict(knu=knu,d=d,side=side,up=up,el=el,L=np.linalg.norm(t[1]-b[1]))
    return o
def zones(o,s):
    g=o.side[s]; sg=1 if s=='L' else -1; Q=o.C-g['knu']; t=Q@g['d']; near=(np.linalg.norm(Q-np.outer(t,g['d']),axis=1)<.12)&(o.C[:,0]*sg>.3)
    f=o.FN@g['up']; hand=near&(t>-.085)&(t<.14); arm=near&(t<-.11)&(t>-.22); return t,f,hand,arm

# ---- fixp.py
# fixp.py <id>... : palms evened out. The slow changes of colour over the palm (light and shade caught in the scan) are taken towards the back of the same hand's colour, a little pinker; the creases and lines (quick changes) stay.
from pl import *
from scipy.sparse import coo_matrix
from scipy import ndimage as nd
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
def ras(o,T,V):      # a value at each point spread over the picture
    W,H_=o.w,o.h; f=np.zeros((H_,W,V.shape[1]),np.float32); got=np.zeros((H_,W),bool)
    for t in T:
        p=np.c_[o.U[t,0]%1.0000001*W,o.U[t,1]%1.0000001*H_]; x0,y0=np.maximum(np.floor(p.min(0)-2).astype(int),0); x1,y1=np.minimum(np.ceil(p.max(0)+3).astype(int),[W,H_]); X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); a,b,q=p; den=(b[1]-q[1])*(a[0]-q[0])+(q[0]-b[0])*(a[1]-q[1])
        if abs(den)<1e-6: continue
        l0=((b[1]-q[1])*(X-q[0])+(q[0]-b[0])*(Y-q[1]))/den; l1=((q[1]-a[1])*(X-q[0])+(a[0]-q[0])*(Y-q[1]))/den; l2=1-l0-l1; ins=(l0>-1e-3)&(l1>-1e-3)&(l2>-1e-3); l=np.clip(np.stack([l0,l1,l2],2),0,1); l/=l.sum(2,keepdims=True); v=l@V[t]; sl=(slice(y0,y1),slice(x0,x1)); f[sl][ins]=v[ins]; got[sl][ins]=True
    return f,got
def fix(n,out):
    o=load(n); img=o.img.copy(); _,w=np.unique(np.round(o.P*4000).astype(int),axis=0,return_inverse=True); w=w.ravel(); nw=w.max()+1; T=w[o.I]
    e=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); G=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(nw,nw)).tocsr(); dg=np.maximum(np.asarray(G.sum(1)).ravel(),1)
    # each point's colour: over the triangles round it, several samples each
    B=np.array([[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[1/3,1/3,1/3]]); uv=np.einsum('bk,tkc->tbc',B,o.U[o.I]); c=img[np.clip((uv[...,1]%1.0000001*o.h).astype(int),0,o.h-1),np.clip((uv[...,0]%1.0000001*o.w).astype(int),0,o.w-1)].mean(1)
    lc=np.log(np.maximum(c,4)); acc=np.zeros((nw,3)); cnt=np.zeros(nw)
    for k in range(3): np.add.at(cnt,T[:,k],1); np.add.at(acc,T[:,k],lc)
    vc=acc/np.maximum(cnt,1)[:,None]; PW=np.zeros((nw,3)); PW[w]=o.P; NW=np.zeros((nw,3)); np.add.at(NW,w,o.N); NW/=np.maximum(np.linalg.norm(NW,axis=1,keepdims=True),1e-9)
    out_w=np.zeros((nw,8)); use=np.zeros(nw,bool); back={}      # (for each point: how much of a palm it is, the hand's own lift, the colour it's going to, and that it's skin)
    for s in 'LR':
        t,f,hand,arm=zones(o,s); q=hand&(f<-.35)&(o.tc[:,0]-o.tc[:,2]>25); back[s]=np.median(o.tc[q],0)
    for s in 'LR':
        g=o.side[s]; sg=1 if s=='L' else -1; Q=PW-g['knu']; t=Q@g['d']; near=(np.linalg.norm(Q-np.outer(t,g['d']),axis=1)<.13)&(PW[:,0]*sg>.3); ex=np.exp(vc); rb,rg=(-4,-2) if n=='lisa' else (18,6); skin=near&(t<.16)&(ex[:,0]-ex[:,2]>rb)&(ex[:,0]>ex[:,1]+rg); idx=skin&(t>-.2)
        b=back[s]; lift=np.zeros(3); tb=b
        if n=='lisa': tb=np.sqrt(back['L']*back['R']); lift=np.log(tb/b)*.9      # (one hand caught the light and the other didn't: they meet in the middle)
        wn=ss(-.1,.45,NW@g['up'])
        for _ in range(2): wn=np.where(near,(G@wn+2*wn)/(dg+2),wn)
        wt=ss(-.13,-.055,t); wl=ss(-.14,-.10,t)
        if n=='lisa': wt=ss(-.115,-.075,t); wl=ss(-.13,-.105,t)      # (their hands come out of a cuff: right up to it)
        v=np.c_[wn*wt,lift[None]*wl[:,None],np.repeat(np.log(tb*np.array([.96,.90,.89]))[None],nw,0),np.ones(nw)]; out_w=np.where(idx[:,None],v,out_w); use|=idx
    tri=use[T].all(1); F,got=ras(o,o.I[tri],out_w[w]); _,allm=ras(o,o.I[~tri],np.zeros((len(o.P),1)))
    ix=nd.distance_transform_edt(~got,return_distances=False,return_indices=True); zone=nd.binary_dilation(got,iterations=8)&(~allm|got); F=F[ix[0],ix[1]]
    ys,xs=np.where(zone); y0,y1,x0,x1=max(0,ys.min()-40),ys.max()+40,max(0,xs.min()-40),xs.max()+40; sl=(slice(y0,y1),slice(x0,x1)); L=np.log(np.maximum(img[sl],4)); g_=got[sl].astype(np.float32); SG=float(__import__('os').environ.get('SG',5)); den=np.maximum(nd.gaussian_filter(g_,SG),1e-3)
    low=np.stack([nd.gaussian_filter(L[...,k]*g_,SG)/den for k in range(3)],2); jx=nd.distance_transform_edt(~got[sl],return_distances=False,return_indices=True); low=low[jx[0],jx[1]]; W_=F[sl][...,:1]; LF=F[sl][...,1:4]; TT=F[sl][...,4:7]
    d=TT-low; Lm=d.mean(2,keepdims=True); d=np.where(Lm>0,d,d*.5)*.86      # (each spot brought to it; a little of its own shade kept)
    E=np.exp(W_*d+(1-W_)*LF); res=img.copy(); z=zone[sl][...,None]; q=np.where(z,img[sl]*E,img[sl]); q=np.where(z&(q>238),238+17*np.tanh((q-238)/17),q); res[sl]=q
    Image.fromarray(res.round().clip(0,255).astype(np.uint8)).save(out); print(n,'triangles',tri.sum(),'dots',zone.sum(),'back',{k:v.round().tolist() for k,v in back.items()}); return o,res
def view(o,img,s,sidev=1,px=330):
    g=o.side[s]; up=g['up']*sidev; Q=o.P-g['knu']; x=Q@g['side']*sidev; y=Q@g['d']; z=Q@up; sc=px/.30; X=px/2+x*sc; Y=px*.45-y*sc+20; sg=1 if s=='L' else -1; sel=(np.abs(Q@g['d'])[o.I].max(1)<.24)&((o.P[:,0]*sg)[o.I].min(1)>.25); im=np.full((px+60,px,3),40,np.float32); zb=np.full((px+60,px),-9.)
    for t in o.I[sel]:
        p=np.c_[X[t],Y[t]]; x0,y0=np.maximum(np.floor(p.min(0)).astype(int),0); x1=min(px,int(np.ceil(p[:,0].max()))+1); y1=min(px+60,int(np.ceil(p[:,1].max()))+1)
        if x1<=x0 or y1<=y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); a,b,q=p; den=(b[1]-q[1])*(a[0]-q[0])+(q[0]-b[0])*(a[1]-q[1])
        if abs(den)<1e-9: continue
        l0=((b[1]-q[1])*(gx-q[0])+(q[0]-b[0])*(gy-q[1]))/den; l1=((q[1]-a[1])*(gx-q[0])+(a[0]-q[0])*(gy-q[1]))/den; l2=1-l0-l1; ins=(l0>=-.01)&(l1>=-.01)&(l2>=-.01)
        if not ins.any(): continue
        l=np.stack([l0,l1,l2],2); zz=l@z[t]; uv=l@o.U[t]; ok=ins&(zz>zb[y0:y1,x0:x1]); c=img[np.clip((uv[...,1]%1.0000001*o.h).astype(int),0,o.h-1),np.clip((uv[...,0]%1.0000001*o.w).astype(int),0,o.w-1)]; im[y0:y1,x0:x1][ok]=c[ok]; zb[y0:y1,x0:x1][ok]=zz[ok]
    return im
if __name__=='__main__':
    rows=[]
    for n in sys.argv[1:]:
        o,r=fix(n,f'{S}palm/{n}_palm_col.png'); a=[view(o,o.img,'L'),view(o,r,'L'),view(o,o.img,'R'),view(o,r,'R'),view(o,o.img,'L',-1),view(o,r,'L',-1)]; rows.append(np.concatenate(a,1))
    Image.fromarray(np.concatenate(rows,0).clip(0,255).astype(np.uint8)).save(S+f'palm/look_{sys.argv[1]}.jpg',quality=88)

# ---- putp.py
# putp.py <repo> <id>... : the new colour picture into the model (its shape, and its surface picture, left exactly as they are)
import sys,struct,json,io; from PIL import Image; Image.MAX_IMAGE_PIXELS=None
S='/path/to/work/'; R=sys.argv[1]
for n in sys.argv[2:]:
    p=f'{R}/assets/family/{n}.glb'; b=open(p,'rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); bl=struct.unpack('<I',b[20+L:24+L])[0]; B=b[28+L:28+L+bl]; f=io.BytesIO(); Image.open(f'{S}palm/{n}_palm_col.png').convert('RGB').save(f,'WEBP',quality=90,method=6); new=f.getvalue()
    V=j['bufferViews']; assert j['images'][1]['bufferView']==1; parts=[]; at=0
    def put(x):
        global at
        o=at; parts.append(x); at+=len(x); k=(4-at%4)%4; parts.append(b'\0'*k); at+=k; return o
    for i,v in enumerate(V):
        x=v.get('extensions',{}).get('EXT_meshopt_compression'); w=x or v
        if w['buffer']!=0: continue
        d=B[w.get('byteOffset',0):w.get('byteOffset',0)+w['byteLength']]
        if i==1: d=new
        w['byteOffset']=put(d); w['byteLength']=len(d)
    j['buffers'][0]['byteLength']=at; js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4); bb=b''.join(parts); out=b'glTF'+struct.pack('<II',2,28+len(js)+len(bb))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(bb))+b'BIN\0'+bb; open(p,'wb').write(out); print(n,len(b),'->',len(out))
