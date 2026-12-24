# The modelling kit for the wood's people and creatures: soft shapes melted together (distance fields), turned into a mesh, thinned, painted, lit in its creases, and hung on bones.
import numpy as np, ctypes, os, math
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
import bpy
HERE=os.path.dirname(os.path.abspath(__file__)); D2R=math.pi/180
def srgb(h):
    if isinstance(h,int): c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255.
    else: c=np.array(h,float)
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def Rm(rx=0,ry=0,rz=0):
    a,b,c=rx*D2R,ry*D2R,rz*D2R; X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]); Y=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]); Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]); return Y@X@Z
def spline(p,n):
    p=np.array(p,float); q=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]); o=[]
    for t in np.linspace(0,len(p)-1-1e-9,n): i=int(t); u=t-i; a,b,c,d=q[i:i+4]; o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-3*c+d-a)*u**3))
    return np.array(o)
def unit(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def _h(a,b,c): s=np.sin(a*12.9898+b*78.233+c*37.719)*43758.5453; return s-np.floor(s)
def noise(P,f=1.,o=(0,0,0)):
    Q=P*f+np.array(o); I=np.floor(Q); F=Q-I; F=F*F*(3-2*F); r=0
    for i in range(8):
        d=np.array([i&1,(i>>1)&1,(i>>2)&1]); w=np.prod(np.where(d,F,1-F),axis=-1); r=r+w*_h(I[...,0]+d[0],I[...,1]+d[1],I[...,2]+d[2])
    return r
class Sculpt:
    """prims added one after another; x+ is their left, z+ the way they face"""
    def __init__(s,vox,tris,name=''): s.p=[]; s.vox=vox; s.tris=tris; s.name=name; s.paint=[]; s.disp=None; s.st=dict(col=0xffffff,bone=0,k=.02,mat=0,flow=(0,-1,0),cs=.004,bs=.02,hard=False)
    def set(s,**k): s.st={**s.st,**k}; return s
    def _add(s,f,lo,hi,kw,sub=False): st={**s.st,**kw}; s.p.append(dict(f=f,lo=np.array(lo,float),hi=np.array(hi,float),sub=sub,**{**st,'col':srgb(st['col']) if st['col'] is not None else None})); return s
    def ell(s,c,r,R=None,sub=False,**k):
        c=np.array(c,float); r=np.array([r]*3 if np.isscalar(r) else r,float); R=np.eye(3) if R is None else R; e=np.sqrt(((R*r)**2).sum(1))
        def f(P): q=(P-c)@R; k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return np.where(k0<1e-4,-r.min(),k0*(k0-1)/np.maximum(k1,1e-9))
        return s._add(f,c-e,c+e,k,sub)
    def cap(s,a,b,r0,r1=None,sub=False,sq=None,**k):
        a=np.array(a,float); b=np.array(b,float); r1=r0 if r1 is None else r1; ab=b-a; L=max(ab@ab,1e-12); m=max(r0,r1)
        def f(P): q=P-a; t=np.clip(q@ab/L,0,1); return np.linalg.norm(q-t[...,None]*ab,axis=-1)-(r0+(r1-r0)*t)
        return s._add(f,np.minimum(a,b)-m,np.maximum(a,b)+m,k,sub)
    def tube(s,pts,rs,sub=False,**k):
        pts=[np.array(p,float) for p in pts]; rs=[rs]*len(pts) if np.isscalar(rs) else rs; m=max(rs)
        def f(P):
            d=None
            for a,b,r0,r1 in zip(pts,pts[1:],rs,rs[1:]):
                ab=b-a; q=P-a; t=np.clip(q@ab/max(ab@ab,1e-12),0,1); e=np.linalg.norm(q-t[...,None]*ab,axis=-1)-(r0+(r1-r0)*t); d=e if d is None else np.minimum(d,e)
            return d
        A=np.array(pts); return s._add(f,A.min(0)-m,A.max(0)+m,k,sub)
    def box(s,c,h,r=.005,R=None,sub=False,**k):
        c=np.array(c,float); h=np.array(h,float)-r; R=np.eye(3) if R is None else R; e=np.abs(R)@(h+r)
        def f(P): q=np.abs((P-c)@R)-h; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
        return s._add(f,c-e,c+e,k,sub)
    def fn(s,f,lo,hi,sub=False,**k): return s._add(f,lo,hi,k,sub)
    def mesh(s):
        lo=np.min([p['lo'] for p in s.p if not p['sub']],0)-.03; hi=np.max([p['hi'] for p in s.p if not p['sub']],0)+.03; v=s.vox; n=np.ceil((hi-lo)/v).astype(int)+1; D=np.full(n,.5,np.float32); ax=[lo[i]+np.arange(n[i])*v for i in range(3)]
        for p in s.p:
            m=max(p['k']*1.2,.012)+v*3; i0=np.clip(np.floor((p['lo']-m-lo)/v).astype(int),0,n-1); i1=np.clip(np.ceil((p['hi']+m-lo)/v).astype(int)+1,1,n); sl=tuple(slice(a,b) for a,b in zip(i0,i1))
            P=np.stack(np.meshgrid(ax[0][sl[0]],ax[1][sl[1]],ax[2][sl[2]],indexing='ij'),-1); d=p['f'](P).astype(np.float32); c=D[sl]; k=max(p['k'],1e-5)
            if p['sub']: h=np.maximum(k-np.abs(c+d),0)/k; D[sl]=np.maximum(c,-d)+h*h*k*.25
            else: h=np.maximum(k-np.abs(c-d),0)/k; D[sl]=np.minimum(c,d)-h*h*k*.25
        if s.disp:
            I=np.argwhere(np.abs(D)<v*3+.02); P=lo+I*v; D[tuple(I.T)]+=s.disp(P).astype(np.float32)
        V,F,_,_=marching_cubes(D,0,spacing=(v,)*3); s.g=lambda Q:map_coordinates(D,((Q-lo)/v).T,order=1,mode='nearest'); V=V+lo; F=F if vol(V,F)>0 else F[:,::-1]
        # (only the biggest pieces: no crumbs)
        V,F=thin(V,F,s.tris)
        g=lambda Q:map_coordinates(D,((Q-lo)/v).T,order=1,mode='nearest'); e=v*1.0; N=np.stack([g(V+np.eye(3)[i]*e)-g(V-np.eye(3)[i]*e) for i in range(3)],-1); N=unit(N)
        a=np.zeros(len(V))
        for h,w in ((.008,.22),(.02,.24),(.045,.28),(.09,.26)): a+=w*np.clip((h-g(V+N*h))/h,0,1)
        ao=np.clip(1-a*1.15,.12,1)
        ds=[]; 
        for p in s.p: ds.append(p['f'](V))
        ds=np.array(ds).T; sub=np.array([p['sub'] for p in s.p]); hascol=np.array([p['col'] is not None for p in s.p]); cs=np.array([p['cs'] for p in s.p]); bs=np.array([p['bs'] for p in s.p])
        m=np.where(sub,np.abs(ds)-.0015,np.abs(ds)); m=np.where(hascol,m,9.); m=m-m.min(1,keepdims=True); w=np.exp(-m/cs); w/=w.sum(1,keepdims=True)
        cols=np.array([p['col'] if p['col'] is not None else (0,0,0) for p in s.p]); C=w@cols; mats=np.array([p['mat'] for p in s.p])[w.argmax(1)]; fl=w@np.array([unit(p['flow']) for p in s.p])
        m=np.where(sub,9.,ds); m=m-m.min(1,keepdims=True); w=np.exp(-m/bs); B=[p['bone'] for p in s.p]; nb=max(B)+1; W=np.zeros((len(V),nb))
        for i,b in enumerate(B): W[:,b]=np.maximum(W[:,b],w[:,i])
        W/=W.sum(1,keepdims=True); M=dict(P=V,N=N,C=C,A=ao,M=mats.astype(float),FL=fl,W=W,F=F)
        for f in s.paint: f(M)
        return M
def thin(V,F,tris):
    if len(F)<=tris: return V,F
    me=bpy.data.meshes.new('m'); me.from_pydata(V.tolist(),[],F.tolist()); ob=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(ob); md=ob.modifiers.new('d','DECIMATE'); md.ratio=tris/len(F); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=ob.evaluated_get(dg); m2=e.to_mesh(); m2.calc_loop_triangles()
    V2=np.empty(len(m2.vertices)*3); m2.vertices.foreach_get('co',V2); F2=np.empty(len(m2.loop_triangles)*3,int); m2.loop_triangles.foreach_get('vertices',F2); e.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); return V2.reshape(-1,3),F2.reshape(-1,3)
def snap(s,P,off=0.):
    """these points, moved on to the surface that was last made"""
    P=np.array(P,float); e=s.vox
    for _ in range(6): N=unit(np.stack([s.g(P+np.eye(3)[i]*e)-s.g(P-np.eye(3)[i]*e) for i in range(3)],-1)); P=P-N*(s.g(P)-off)[:,None]
    return P
class Geo:
    """bits made straight out of triangles: tufts, eyeballs, turned shapes, rods"""
    def __init__(s): s.P=[]; s.N=[]; s.C=[]; s.A=[]; s.M=[]; s.FL=[]; s.W=[]; s.F=[]; s.n=0
    def add(s,P,N,C,F,bone=0,mat=0,ao=1.,fl=(0,-1,0)):
        P=np.asarray(P,float); n=len(P); C=np.broadcast_to(np.asarray(C,float),(n,3)); s.P.append(P); s.N.append(unit(N)); s.C.append(C); s.A.append(np.broadcast_to(ao,(n,)).astype(float)); s.M.append(np.full(n,float(mat))); s.FL.append(np.broadcast_to(np.asarray(fl,float),(n,3))); s.F.append(np.asarray(F,int)+s.n); s.W.append(bone if isinstance(bone,np.ndarray) else np.full(n,bone)); s.n+=n; return s
    def ringed(s,rings,C,bone=0,mat=0,cap0=False,cap1=False,ao=1.,fl=(0,-1,0),flip=False,closed=True):
        """rings: list of (m,3) arrays"""
        R=np.array(rings); q,m=R.shape[:2]; P=R.reshape(-1,3); F=[]
        for i in range(q-1):
            for j in range(m if closed else m-1): a=i*m+j; b=i*m+(j+1)%m; c=a+m; d=b+m; F+=[(a,b,d),(a,d,c)]
        if cap0: F+=[(0,j+1,j) for j in range(1,m-1)]
        if cap1: o=(q-1)*m; F+=[(o,o+j,o+j+1) for j in range(1,m-1)]
        F=np.array(F); F=(F[:,::-1] if vol(P-P.mean(0),F)<0 else F) if closed else F[:,::-1] if flip else F; N=vnorm(P,F); C=np.asarray(C,float); C=np.repeat(C,m,0) if C.ndim==2 and len(C)==q else C; ao=np.repeat(ao,m) if np.ndim(ao)==1 and len(ao)==q else ao
        return s.add(P,N,C,F,bone,mat,ao,fl)
    def lathe(s,prof,c=(0,0,0),R=None,n=20,col=0xffffff,**k):
        """prof: [(r,y,colour?)...] from the bottom up"""
        R=np.eye(3) if R is None else R; a=np.linspace(0,2*math.pi,n,endpoint=False); C=np.array([srgb(p[2]) if len(p)>2 else srgb(col) for p in prof]); return s.ringed([np.stack([np.sin(a)*p[0],np.full(n,p[1]),np.cos(a)*p[0]],-1)@R.T+np.array(c,float) for p in prof],C,**{'flip':False,**k})
    def rod(s,pts,rs,n=8,col=0xffffff,cap=True,sq=1.,**k):
        pts=np.array(pts,float); rs=np.full(len(pts),rs) if np.isscalar(rs) else np.array(rs); T=unit(np.gradient(pts,axis=0)); u=np.cross(T[0],(0,1,0)) ; u=np.cross(T[0],(1,0,0)) if np.linalg.norm(u)<.05 else u; u=unit(u); a=np.linspace(0,2*math.pi,n,endpoint=False); R=[]
        for i in range(len(pts)): u=unit(u-T[i]*(u@T[i])); w=np.cross(T[i],u); R.append(pts[i]+rs[i]*(np.cos(a)[:,None]*u*sq+np.sin(a)[:,None]*w))
        C=np.array([srgb(c) for c in col]) if isinstance(col,(list,tuple)) and len(col)==len(pts) and not np.isscalar(col[0]) or isinstance(col,list) else srgb(col); return s.ringed(R,C,cap0=cap,cap1=cap,**k)
    def ball(s,c,r,n=14,m=9,R=None,col=0xffffff,**k):
        r=np.array([r]*3 if np.isscalar(r) else r,float); R=np.eye(3) if R is None else R; t=np.linspace(math.pi,0,m+1); a=np.linspace(0,2*math.pi,n,endpoint=False); q=[]
        for T in t: q.append((np.stack([np.sin(a)*math.sin(T),np.full(n,math.cos(T)),np.cos(a)*math.sin(T)],-1)*r)@R.T+np.array(c,float))
        P=np.array(q).reshape(-1,3); s.ringed(q,srgb(col),**k); s.N[-1]=unit(((P-np.array(c))@R/r**2)@R.T); return s
    def eye(s,c,r,gaze,iris,bone,pupil=.42,size=.95,n=20,white=0xf6f0ea,slit=1.,rim=0x1a1410):
        """an eyeball looking along gaze: pupil and iris as rings on it"""
        z=unit(gaze); x=unit(np.cross((0,1,0),z)); y=np.cross(z,x); a=np.linspace(0,2*math.pi,n,endpoint=False); ir=srgb(iris); K=[(0,(.004,.004,.005)),(pupil*.97,(.004,.004,.005)),(pupil*1.03,ir*.55),((pupil+size)*.5,ir*1.15),(size*.86,ir*.95),(size*.93,srgb(rim)*.7+ir*.15),(size*1.05,srgb(white)*.72),(size*1.35,srgb(white)),(1.9,srgb(white)*.9)]; q=[]; C=[]
        for t,cc in K: T=t*.62; q.append(np.array(c)+r*(np.sin(T)*(np.cos(a)[:,None]*x*(slit if t<pupil*1.05 else 1)+np.sin(a)[:,None]*y)+np.cos(T)*z)); C.append(cc)
        P=np.array(q).reshape(-1,3); s.ringed(q,np.array(C),bone=bone,mat=3); s.N[-1]=unit(P-np.array(c)); return s
    def lid(s,c,r,gaze,col,bone,up=1,n=12,cover=1.35):
        """an eyelid: a curved shell over the eye, tucked up under the brow till it comes down (its bone turns about the eye's middle)"""
        z=unit(gaze); x=unit(np.cross((0,1,0),z)); y=np.cross(z,x)*up; q=[]; C=[]
        for i,T in enumerate(np.linspace(0,cover,7)):
            A=np.linspace(-1.45,1.45,n); q.append(np.array(c)+r*(np.sin(A)[:,None]*x+np.cos(A)[:,None]*(math.cos(T)*z+math.sin(T)*y))); C.append(srgb(col)*(.45 if i==0 else .8 if i==1 else 1))
        P=np.array(q).reshape(-1,3); s.ringed(q,np.array(C),bone=bone,mat=0,closed=False,flip=up<0); s.N[-1]=unit(P-np.array(c)); return s
    def tuft(s,p,d,l,w,c0,c1,bone=0,n=4,bend=(0,-1,0),k=.5,sn=None,flat=.55,mat=1,rings=(0,.35,.7,1),ao0=.55,side=None):
        """a lock of fur: fat at the root, curling over to a point"""
        p=np.array(p,float); d=unit(d); b=np.array(bend,float)*l*k; W=d if side is None else side; pts=[p+d*l*t+b*t*t for t in rings]; T=[unit(d*l+2*b*t) for t in rings]; sn=unit(sn) if sn is not None else unit(np.cross(d,(.3,.2,.9))); R=[]; C=[]
        for t,q,tt in zip(rings,pts,T):
            y=unit(sn-tt*(sn@tt)); x=np.cross(y,tt); r=w*(.55+.9*t if t<.4 else .91*(1-(t-.4)/.6)**.8+.004); a=np.linspace(0,2*math.pi,n,endpoint=False)+.4; R.append(q+r*(np.cos(a)[:,None]*x+flat*np.sin(a)[:,None]*y)); C.append(srgb(c0)*(1-t)+srgb(c1)*t)
        P=np.array(R).reshape(-1,3); m=len(P); s.ringed(R,np.array(C),bone=bone,mat=mat,ao=np.array([ao0+(1-ao0)*min(1,t*1.6) for t in rings]),fl=unit(d+np.array(bend)*k)); s.N[-1]=unit(s.N[-1]*.5+sn*.62); return s
    def mesh(s,nb):
        W=[]
        for w in s.W:
            if w.ndim==1 and w.dtype.kind in 'iu': q=np.zeros((len(w),nb)); q[np.arange(len(w)),w]=1; W.append(q)
            elif w.ndim==2: q=np.zeros((len(w),nb)); q[:,:w.shape[1]]=w; W.append(q)
            else: raise ValueError(w.shape)
        return dict(P=np.concatenate(s.P),N=np.concatenate(s.N),C=np.concatenate(s.C),A=np.concatenate(s.A),M=np.concatenate(s.M),FL=np.concatenate(s.FL),W=np.concatenate(W),F=np.concatenate(s.F))
def vol(P,F): return np.einsum('ij,ij->i',P[F[:,0]],np.cross(P[F[:,1]],P[F[:,2]])).sum()
def vnorm(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); N=np.zeros_like(P)
    for i in range(3): np.add.at(N,F[:,i],n)
    return unit(N)
def join(L):
    nb=max(m['W'].shape[1] for m in L); o=0; F=[]
    for m in L:
        if m['W'].shape[1]<nb: m['W']=np.pad(m['W'],((0,0),(0,nb-m['W'].shape[1])))
        F.append(m['F']+o); o+=len(m['P'])
    return {**{k:np.concatenate([m[k] for m in L]) for k in ('P','N','C','A','M','FL','W')},'F':np.concatenate(F)}
def near(M,P):
    """the skinning of the body where these points are (for what's stuck on to it)"""
    from scipy.spatial import cKDTree
    d,i=cKDTree(M['P']).query(P); return i
_L=ctypes.CDLL(HERE+'/ras.so'); _f=np.ctypeslib.ndpointer(np.float32,flags='C'); _i=np.ctypeslib.ndpointer(np.int32,flags='C'); _L.raster.argtypes=[ctypes.c_int,_f,_f,_f,_f,_f,_f,ctypes.c_int,_i,_f,_f,ctypes.c_float,ctypes.c_int,ctypes.c_int,_f]
def shot(M,eye,at,fov=30,W=520,H=620,ss=2):
    a=lambda x:np.ascontiguousarray(x,np.float32); o=np.zeros((H*ss,W*ss,3),np.float32); _L.raster(len(M['P']),a(M['P']),a(M['N']),a(M['C']),a(M['A']),a(M['M']),a(M['FL']),len(M['F']),np.ascontiguousarray(M['F'],np.int32),a(eye),a(at),fov,W*ss,H*ss,o); o=o.reshape(H,ss,W,ss,3).mean((1,3)); o=np.clip(o,0,1); return (np.where(o<=.0031308,o*12.92,1.055*o**(1/2.4)-.055)*255).astype(np.uint8)
def sheet(name,ims):
    from PIL import Image
    h=max(i.shape[0] for i in ims); Image.fromarray(np.concatenate([np.pad(i,((0,h-i.shape[0]),(0,0),(0,0))) for i in ims],1)).save(f'{HERE}/{name}.jpg',quality=92)
def info(M): return f"{len(M['P'])} verts {len(M['F'])} tris  {M['P'].min(0).round(2)} {M['P'].max(0).round(2)}"
