# finds the camera of each photo (a bundle adjustment with priors on where the points are), saves cams.json
import numpy as np, json, os
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
H=os.path.dirname(os.path.abspath(__file__))
s=0.01
PH={'bmw':dict(size=(1440,1080),pts=[
 ((800,761),(-.920,-1.658,.348),(.015,.012,.006)),((171.5,723),(-.92,1.412,.348),(.015,.012,.006)),
 ((800,888),(-.86,-1.658,0),(.05,.03,.004)),((200,823),(-.86,1.412,0),(.05,.03,.004)),((1205,849),(.86,-1.658,0),(.07,.05,.004)),
 ((1174.6,690.8),(-.26,-2.52,.60),(.002,.04,.06)),((1307.5,682),(.26,-2.52,.60),(.002,.04,.06)),((1174.6,733.3),(-.26,-2.52,.49),(.002,.04,.06)),((1308,723.3),(.26,-2.52,.49),(.002,.04,.06)),
 ((1209,583),(0,-2.44,.86),(.003,.06,.06)),((1233,640),(0,-2.54,.72),(.003,.03,.06)),
 ((543,380),(-.58,-.33,1.44),(.05,.08,.03)),((852,378),(.58,-.33,1.44),(.05,.08,.03)),((390,508),(-.87,.12,1.0),(.02,.08,.03)),((618,524),(-.83,-1.0,.98),(.03,.08,.03)),
 ((60,640),(-.80,2.44,.60),(.05,.06,.1))]),
}
def proj(p,X):
    # p: pos3, rotvec3, f (in widths), cx, cy ; camera looks down -z, up y (blender)
    R=Ro.from_rotvec(p[3:6]).as_matrix(); q=(X-p[:3])@R; return np.c_[p[7]+p[6]*q[:,0]/-q[:,2], p[8]-p[6]*q[:,1]/-q[:,2]]
def solve(n):
    d=PH[n]; W,Ht=d['size']; uv=np.array([a[0] for a in d['pts']],float); X0=np.array([a[1] for a in d['pts']],float); sg=np.array([a[2] for a in d['pts']],float); best=None
    side=-1
    for az in (25,40,55):
        for f in (1.5,2.5,4):
            D=4.5*f; a=np.radians(az); pos=np.array([side*np.sin(a)*D,-np.cos(a)*D,1.5]); fw=np.array([0,0,.6])-pos; fw/=np.linalg.norm(fw); r=np.cross(fw,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,fw); R=np.c_[r,u,-fw]
            p0=np.r_[pos,Ro.from_matrix(R).as_rotvec(),f*W,W/2,Ht/2]
            def res(v):
                p=v[:9]; X=X0+v[9:].reshape(-1,3)*sg; e=(proj(p,X)-uv)/(W/1024*1.5); return np.r_[e.ravel(),v[9:],(p[7]-W/2)/(W*.08),(p[8]-Ht/2)/(W*.08)]
            r=least_squares(res,np.r_[p0,np.zeros(len(X0)*3)],x_scale=np.r_[np.ones(3),np.ones(3)*.1,W,W*.05,W*.05,np.ones(len(X0)*3)],max_nfev=400)
            if best is None or r.cost<best.cost: best=r
    p=best.x[:9]; X=X0+best.x[9:].reshape(-1,3)*sg; print(n,'cost',round(best.cost,2),'pos',p[:3].round(2),'f/W',round(p[6]/W,2),'c',p[7:].round(1),'err px',np.abs(proj(p,X)-uv).max().round(2))
    for a,b in zip(d['pts'],X): print('   ',a[0],np.round(a[1],3),'->',b.round(3))
    return dict(p=p.tolist(),size=d['size'])
if __name__=='__main__': json.dump({n:solve(n) for n in PH},open(H+'/cams.json','w'))
