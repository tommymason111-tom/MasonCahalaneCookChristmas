import gzip, json, struct, sys, numpy as np
from PIL import Image, ImageDraw
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/taps/assets/things/'
def pack(n):
    b=gzip.decompress(open(W+n+'.geo.tex','rb').read()); k=struct.unpack('<I',b[:4])[0]; return json.loads(b[4:4+k]), b, 4+k
def shape(F,r):
    J,b,at=F; n=r['n']; P=np.frombuffer(b,np.uint16,n*3,at+r['p']).reshape(-1,3)/65535*np.array(r['d'])+np.array(r['lo'])
    I=np.frombuffer(b,np.uint16 if n<65536 else np.uint32,r['t']*3,at+r['i']).reshape(-1,3)
    U=np.frombuffer(b,np.uint16,n*2,at+r['u']).reshape(-1,2)/65535 if 'u' in r else None
    return P,I,U
def comps(P,I):
    key={}; idx=np.zeros(len(P),int)
    for i,p in enumerate(np.round(P*20000).astype(int)): idx[i]=key.setdefault(tuple(p),len(key))
    par=list(range(len(key)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for t in I:
        a,b,c=(f(idx[j]) for j in t); par[b]=a; par[f(c)]=a
    out={}
    for n,t in enumerate(I): out.setdefault(f(idx[t[0]]),[]).append(n)
    return sorted(out.values(),key=lambda l:-len(l))
_pic={}
def pic(n):
    if n not in _pic: _pic[n]=np.asarray(Image.open(W+n+'_c.webp').convert('RGB')).astype(float)
    return _pic[n]
def render(P,I,U,tex,yaw,pitch,box=None,S=420,label=''):
    a,b=np.radians(yaw),np.radians(pitch); R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); R=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]])@R
    if box is not None:
        lo,hi=np.array(box[0]),np.array(box[1]); keep=((P[I]>=lo)&(P[I]<=hi)).all((1,2)); I=I[keep]
    Q=P@R.T; V=Q[np.unique(I)]; lo,hi=V.min(0),V.max(0); s=(S-20)/max(hi[0]-lo[0],hi[1]-lo[1]); X=(Q[:,0]-(lo[0]+hi[0])/2)*s+S/2; Y=-(Q[:,1]-(lo[1]+hi[1])/2)*s+S/2; Z=Q[:,2]
    zb=np.full((S,S),-1e9); im=np.full((S,S,3),60.); n3=np.cross(Q[I[:,1]]-Q[I[:,0]],Q[I[:,2]]-Q[I[:,0]]); n3/=np.linalg.norm(n3,axis=1,keepdims=True)+1e-12; L=np.array([.4,.6,.7]); L/=np.linalg.norm(L); sh=.35+.65*np.abs(n3@L)
    for k,t in enumerate(I):
        x,y,z=X[t],Y[t],Z[t]; x0,x1,y0,y1=int(max(0,x.min())),int(min(S-1,x.max()+1)),int(max(0,y.min())),int(min(S-1,y.max()+1))
        if x1<x0 or y1<y0: continue
        d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(d)<1e-9: continue
        yy,xx=np.mgrid[y0:y1+1,x0:x1+1]; w0=((y[1]-y[2])*(xx-x[2])+(x[2]-x[1])*(yy-y[2]))/d; w1=((y[2]-y[0])*(xx-x[2])+(x[0]-x[2])*(yy-y[2]))/d; w2=1-w0-w1
        m=(w0>=-.01)&(w1>=-.01)&(w2>=-.01); zz=w0*z[0]+w1*z[1]+w2*z[2]; m&=zz>zb[y0:y1+1,x0:x1+1]
        if not m.any(): continue
        c=np.array([200,200,200.])
        if U is not None:
            u=U[t].mean(0); T=pic(tex); c=T[int(u[1]*(T.shape[0]-1)),int(u[0]*(T.shape[1]-1))]
        zb[y0:y1+1,x0:x1+1][m]=zz[m]; im[y0:y1+1,x0:x1+1][m]=c*sh[k]+15
    g=Image.fromarray(im.clip(0,255).astype(np.uint8)); ImageDraw.Draw(g).text((5,5),label+' px/m %.0f'%s,fill=(255,255,0)); return g
if __name__=='__main__':
    F={n:pack(n) for n in ['both','sandybay','tewkes']}; ims=[]
    for id in sys.argv[2:]:
        for n in F:
            t=F[n][0]['things'].get(id)
            if not t: continue
            P,I,U=shape(F[n],t['s']); C=comps(P,I); print('==',id,n,'size',[round(x,4) for x in t['size']],'verts',len(P),'tris',len(I),'comps',len(C),'glass','g' in t, 'lo',P.min(0).round(3),'hi',P.max(0).round(3))
            for c in C[:40]:
                v=P[np.unique(I[c])]; print('   ',len(c),'lo',v.min(0).round(4),'hi',v.max(0).round(4))
            for y,p in ((0,0),(90,0),(35,30),(0,89)): ims.append(render(P,I,U,n,y,p,label=f'{id} {y},{p}'))
    if ims:
        w=4; h=(len(ims)+3)//4; o=Image.new('RGB',(420*w,420*h)); [o.paste(i,(420*(k%w),420*(k//w))) for k,i in enumerate(ims)]; o.save(sys.argv[1])
