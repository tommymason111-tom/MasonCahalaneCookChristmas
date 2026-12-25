import numpy as np, json
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
W,H=1440,1080
def solve(pts,az0,side,W,H):
    uv=np.array([p[0] for p in pts],float);X0=np.array([p[1] for p in pts],float);sg=np.array([p[2] for p in pts],float);best=None
    def proj(p,X): R=Ro.from_rotvec(p[3:6]).as_matrix();q=(X-p[:3])@R;return np.c_[p[7]+p[6]*q[:,0]/-q[:,2],p[8]-p[6]*q[:,1]/-q[:,2]]
    for az in az0:
        for f in (.9,1.3,1.8,2.6):
            D=4.5*f;a=np.radians(az);pos=np.array([side*np.sin(a)*D,-np.cos(a)*D,1.3]);fw=np.array([0,0,.6])-pos;fw/=np.linalg.norm(fw);r=np.cross(fw,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,fw);p0=np.r_[pos,Ro.from_matrix(np.c_[r,u,-fw]).as_rotvec(),f*W,W/2,H/2]
            def res(v): p=v[:9];X=X0+v[9:].reshape(-1,3)*sg;return np.r_[((proj(p,X)-uv)/(W/1024*1.5)).ravel(),v[9:],(p[7]-W/2)/(W*.05),(p[8]-H/2)/(W*.05)]
            r=least_squares(res,np.r_[p0,np.zeros(len(X0)*3)],x_scale=np.r_[np.ones(3),np.ones(3)*.1,W,W*.05,W*.05,np.ones(len(X0)*3)],max_nfev=300)
            if best is None or r.cost<best.cost:best=r
    p=best.x[:9];X=X0+best.x[9:].reshape(-1,3)*sg;print('cost',best.cost,p[:3].round(2),'f/W',p[6]/W,p[7:].round(0),(proj(p,X)-uv).round(1).tolist());return p
if __name__=='__main__':
    o=(.01,.005,.005);c=(.05,.02,.004)
    P=[((800,623),(-.86,-1.658,.702),(.04,.01,.004)),((170,618),(-.86,1.412,.702),(.04,.01,.004)),((800,762),(-.93,-1.658,.35),o),((172,722),(-.93,1.412,.35),o),((800,886),(-.83,-1.658,0),c),((180,822),(-.85,1.412,0),c),((1172,686),(-.26,-2.56,.555),(.002,.03,.05)),((1308,680),(.26,-2.56,.555),(.002,.03,.05)),((1175,735),(-.26,-2.56,.445),(.002,.03,.05)),((1307,722),(.26,-2.56,.445),(.002,.03,.05)),((1210,583),(0,-2.43,.80),(.002,.05,.05)),((1240,848),(.83,-1.75,0),(.05,.1,.004))]
    p=solve(P,(35,50,65),-1,W,H); json.dump(dict(p=p.tolist(),size=[W,H]),open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/cars2/tmp/cam_bmw.json','w'))
