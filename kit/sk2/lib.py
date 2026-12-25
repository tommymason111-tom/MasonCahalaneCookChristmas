import sys; sys.path.insert(0, __file__.rsplit('/',1)[0]+'/py')
import numpy as np, cv2
from scipy import ndimage as nd
PH=__file__.rsplit('/',2)[0]+'/t/sky2/assets/photos/'
B='0123456789abcdefghijklmnopqrstuvwxyz'
enc=lambda L:''.join(B[x//36]+B[x%36]+B[y//36]+B[y%36]+B[k] for x,y,k in L)
def poly(sh,P,v=1):
    m=np.zeros(sh,np.uint8); cv2.fillPoly(m,[np.array(P,np.int32)],v); return m>0
def nums(t): q=[float(v) for v in t.split()]; return list(zip(q[::2],q[1::2]))
def bend(P,G=8):
    P=[np.array(p,float) for p in P]; Z=len(P); loop=Z>3 and np.allclose(P[0],P[-1]); at=lambda i:P[(i+Z-1)%(Z-1)] if loop else P[min(max(i,0),Z-1)]; o=[P[0]]
    for i in range(Z-1):
        a,b,c,d=at(i-1),P[i],P[i+1],at(i+2)
        for g in range(1,G+1): t=g/G; t2=t*t; t3=t2*t; o.append((2*t3-3*t2+1)*b+(t3-2*t2+t)*(c-a)*.5+(3*t2-2*t3)*c+(t3-t2)*(d-b)*.5)
    return np.array(o)
def along(C,step,off=0):      # even steps along a curve
    d=np.hypot(*np.diff(C,axis=0).T); L=np.concatenate([[0],np.cumsum(d)]); s=np.arange(off,L[-1]+1e-6,step); return np.stack([np.interp(s,L,C[:,0]),np.interp(s,L,C[:,1])],1),s/max(L[-1],1e-6)
def stipple(tone,gap,rng,z,tries=400000):      # places no nearer each other than gap(there); z: finer than the photograph's dots by
    h,w=tone.shape; W=np.clip(tone,0,None).ravel(); p=W/W.sum(); idx=rng.choice(W.size,min(tries,int((W>0).sum()*6)),p=p); y,x=np.divmod(idx,w); x=x+rng.random(x.size)-.5; y=y+rng.random(y.size)-.5; cell=2.0; grid={}; out=[]
    for a,b in zip(x,y):
        iy,ix=min(h-1,max(0,int(b+.5))),min(w-1,max(0,int(a+.5))); r=gap[iy,ix]; k=int(r/cell)+1; ca,cb=int(a/cell),int(b/cell); ok=True
        for i in range(ca-k,ca+k+1):
            for j in range(cb-k,cb+k+1):
                for (u,v) in grid.get((i,j),()):
                    if (u-a)**2+(v-b)**2<r*r: ok=False; break
                if not ok: break
            if not ok: break
        if ok: grid.setdefault((ca,cb),[]).append((a,b)); out.append((a,b))
    return np.array(out)
