import sys, json; view,pts=sys.argv[1],sys.argv[2]; sys.path.insert(0,'tools/light'); sys.argv=['x','none','tewkes']
import bpy; from house import *; from bake import tree; from mathutils import Vector
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
m,P,C,w,me=load('tewkes'); ok=solid(m,P,C,w,me); I=np.nonzero(ok)[0]; T=tree(P[ok]); a,b=json.load(open(S+'/li/views_tewkes.json'))[view][:2]; fov=float(__import__('os').environ.get('FOV',80)); a=np.array(a,float); b=np.array(b,float); f=(b-a)/np.linalg.norm(b-a); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); W,H=1100,760; F=H/2/np.tan(np.radians(fov/2)); K=json.load(open('tools/light/work/tewkes.plan.json'))
for q in pts.split(';'):
    px,py=[float(v) for v in q.split(',')]
    d=f*F+r*(px-W/2)-u*(py-H/2); d/=np.linalg.norm(d); h=T.ray_cast(Vector(a),Vector(d),40)
    if h[0] is None: print(px,py,None); continue
    i=I[h[2]]; n=np.cross(P[i][1]-P[i][0],P[i][2]-P[i][0]); n/=np.linalg.norm(n); ax=int(np.abs(n).argmax()); o=[z for z in range(3) if z!=ax]; at=h[0]
    ch=[j for j,k in enumerate(K) if k['ax']==ax and k['sg']*n[ax]>0 and abs(k['at']-at[ax])<.003 and k['u0']-.01<=at[o[0]]<=k['u1']+.01 and k['v0']-.01<=at[o[1]]<=k['v1']+.01]
    print(px,py,[round(v,3) for v in at],'n',n.round(2),m['meshes'][me[i]]['name'],C[i].round(2),'size',(P[i].max(0)-P[i].min(0)).round(3),'chart',ch)
