import bpy
import numpy as np, sys
from mathutils.bvhtree import BVHTree
from mathutils import Vector
d=np.load('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/suitsw/jimmy.npz'); P=d['pos'].astype(float); F=d['ix']; U=d['under'][:,0]>0
F=F[~U[F].any(1)]
cen=P[F].mean(1)
def tree(m): return BVHTree.FromPolygons(P.tolist(),F[m].tolist())
tor=tree((np.abs(cen[:,0])<0.21)&(cen[:,1]>0.5)&(cen[:,1]<1.66)&~((cen[:,1]<0.84)&False))
def out(t,o,dr):   # last hit going outwards
    o=Vector(o);dr=Vector(dr).normalized(); h=t.ray_cast(o+dr*1.5,-dr); return None if h[0] is None else (h[0]-o).length
print('torso y: front,back,side radius(+x), 45f, 45b; z centre')
for y in np.arange(0.80,1.66,0.05):
    r=[out(tor,(0,y,-0.01),(np.sin(a),0,np.cos(a))) for a in np.radians([0,45,90,135,180,225,270,315])]
    print(round(y,2),[None if v is None else round(v,3) for v in r])
arm=tree(cen[:,0]>0.15)
print('arm L'); a0=np.array([0.179,1.48,-0.032]);a1=np.array([0.509,1.483,-0.041]);a2=np.array([0.761,1.486,0.08])
for t in np.arange(0,1.01,0.1):
  for A,B,n in((a0,a1,'u'),(a1,a2,'l')):
    o=A+(B-A)*t; dr=(B-A)/np.linalg.norm(B-A); u=np.array([0,1,0]); w=np.cross(dr,u); r=[out(arm,o,u*np.cos(q)+w*np.sin(q)) for q in np.radians(np.arange(0,360,45))]; print(n,round(t,1),o.round(3),[None if v is None else round(v,3) for v in r])
leg=tree((cen[:,0]>0.0)&(cen[:,1]<0.9)); h=np.array([0.109,0.855,0]);k=np.array([0.207,0.536,-0.015]);an=np.array([0.345,0.084,-0.102])
for t in np.arange(0,1.01,0.1):
  for A,B,n in((h,k,'t'),(k,an,'s')):
    o=A+(B-A)*t; dr=(B-A)/np.linalg.norm(B-A); u=np.array([0,0,1.]); u-=dr*(u@dr); u/=np.linalg.norm(u); w=np.cross(dr,u); r=[out(leg,o,u*np.cos(q)+w*np.sin(q)) for q in np.radians(np.arange(0,360,45))]; print(n,round(t,1),o.round(3),[None if v is None else round(v,3) for v in r])
