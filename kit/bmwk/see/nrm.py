import sys,os,gzip,json,struct; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/bmw/tools/things')
import seein as s, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
d=gzip.open(os.path.join(s.ASSETS,'things/sandybay.geo.tex')).read(); n=struct.unpack('<I',d[:4])[0]; H=json.loads(d[4:4+n]); at=4+n
print({k:(v['n'],v['t'],[x for x in v if x not in 'nt']) for k,v in H['things'].items() if 'pc-car' in k})
for c in (1,2,3,4):
    r=H['things'][f'pc-car-{c}']; g=lambda o,t,m:np.frombuffer(d,t,m,at+o); i=g(r['i'],'<u2' if r['n']<65536 else '<u4',r['t']*3).reshape(-1,3); P=np.array(r['lo'])+g(r['p'],'<u2',r['n']*3).reshape(-1,3)/65535*np.array(r['d']); N=g(r['k'],'i1',r['n']*3).reshape(-1,3)/127; P,N=P[i],N[i]
    I,A=s.read(os.path.join(s.ASSETS,f'dream/car{c}.tex')); lo=P.reshape(-1,3).min(0); hi=P.reshape(-1,3).max(0); q=A['body']; print(c,'painted box',lo.round(3),hi.round(3),'body',q['P'].reshape(-1,3).min(0).round(3),q['P'].reshape(-1,3).max(0).round(3))
    F=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); F/=np.maximum(np.linalg.norm(F,axis=1),1e-12)[:,None]; tree=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),np.arange(len(P)*3).reshape(-1,3).tolist(),all_triangles=True)
    p=q['P']; f=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]); f/=np.maximum(np.linalg.norm(f,axis=1),1e-12)[:,None]; a=np.zeros(p.shape[:2]); a2=a.copy(); dd=a+9
    for t in range(len(p)):
        for j in range(3):
            x=p[t,j]*.98+p[t].mean(0)*.02; b=None
            for co,_,ix,ds in tree.find_nearest_range(Vector(x),.03):
                if F[ix]@f[t]>.5 and (b is None or ds<b[0]): b=(ds,ix,co)
            if b:
                A_,B_,C_=P[b[1]]; co=np.array(b[2]); v0,v1,v2=B_-A_,C_-A_,co-A_; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; de=d00*d11-d01*d01
                v=(d11*d20-d01*d21)/de; w=(d00*d21-d01*d20)/de; k=N[b[1],0]*(1-v-w)+N[b[1],1]*v+N[b[1],2]*w; k/=np.linalg.norm(k); m=q['N'][t,j]/np.linalg.norm(q['N'][t,j]); a[t,j]=np.degrees(np.arccos(np.clip(m@k,-1,1))); a2[t,j]=np.degrees(np.arccos(np.clip(m@f[t],-1,1))); dd[t,j]=b[0]
    ok=dd<9; print('  corners matched',ok.sum(),'of',ok.size,'distance mm med/95%/max',(np.percentile(dd[ok],[50,95,100])*1000).round(1),'slope off by: 50/90/99/max',np.percentile(a[ok],[50,90,99,100]).round(1),'own slope against own flat',np.percentile(a2[ok],[50,90,99]).round(1))
    # roof's back edge
    z=p.mean(1); m=(z[:,1]>1.25)&(z[:,2]<-.6)&(f[:,1]>.8); print('  roof back',m.sum(),'off',np.percentile(a[m],[50,90,100]).round(1) if m.any() else '', 'tilt of mine',np.degrees(np.arccos(np.clip(q['N'][m][:,:,1],-1,1))).mean().round(1))
