import sys; sys.path.insert(0,sys.argv[1]+'/tools/light'); sys.argv=['x','none','tewkes']
import bpy; from house import *; from bake import tree; from mathutils import Vector
m,P,C,w,me=load('tewkes'); ok=solid(m,P,C,w,me); I=np.nonzero(ok)[0]; T=tree(P[ok])
a=np.array([-4.8,1.6,-6.5]); b=np.array([-1.6,.95,-1.6]); f=(b-a)/np.linalg.norm(b-a); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); F=400/np.tan(np.radians(40))
for px,py in ((30,60),(30,100),(100,110),(200,130),(40,150),(100,60),(400,30)):
    d=f*F+r*(px-400)-u*(py-280); d/=np.linalg.norm(d); h=T.ray_cast(Vector(a),Vector(d),40)
    print(px,py,[round(v,2) for v in h[0]] if h[0] else None, m['meshes'][me[I[h[2]]]]['name'] if h[0] else '', C[I[h[2]]].round(2) if h[0] else '', I[h[2]] if h[0] else '')
s=(w&4)>0; from collections import Counter
print(Counter((m['meshes'][k]['name'],m['meshes'][k]['mat'][:30]) for k in me[s]).most_common(30))
d=s&(P[:,:,1].min(1)>2.0)&(P[:,:,2].max(1)<-9.4)&(P[:,:,0].max(1)<-4)
for i in np.nonzero(d)[0][:12]: print(i,w[i],m['meshes'][me[i]],C[i].round(2),P[i].min(0).round(2),P[i].max(0).round(2))
