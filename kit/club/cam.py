# where a photo was taken from. frame: the clubhouse's (x towards the pool, z south, y up)
import numpy as np, math
from scipy.optimize import least_squares
RY=-.187; CO=(-269.46,72.61); PO=(-221.69,80.93); HX,HZ=7.85,12.32
c,s=math.cos(RY),math.sin(RY)
def loc(x,z): dx,dz=x-CO[0],z-CO[1]; return (dx*c-dz*s, dx*s+dz*c)
def world(x,z): return (CO[0]+x*c+z*s, CO[1]-x*s+z*c)
P0=loc(*PO)
def proj(p,X,cx,cy):      # p: x,y,z, yaw (0 looks to -z), pitch, roll, f
    X=np.asarray(X,float)-p[:3]; cy_,sy=math.cos(p[3]),math.sin(p[3]); x=X[:,0]*cy_+X[:,2]*sy; z=-X[:,0]*sy+X[:,2]*cy_; y=X[:,1]
    cp,sp=math.cos(p[4]),math.sin(p[4]); y,z=y*cp+z*sp, -y*sp+z*cp; cr,sr=math.cos(p[5]),math.sin(p[5]); x,y=x*cr+y*sr,-x*sr+y*cr
    d=-z; return np.stack([cx+p[6]*x/d, cy-p[6]*y/d],-1)
if __name__=='__main__':
    print('pool centre in the club frame',np.round(P0,2))
    def pool(hx,hz): return np.array([[P0[0]-hx,-.05,P0[1]-hz],[P0[0]+hx,-.05,P0[1]-hz],[P0[0]+hx,-.05,P0[1]+hz],[P0[0]-hx,-.05,P0[1]+hz]])  # NW NE SE SW
    im2=np.array([(335,528),(400,460),(955,478),(950,548)])/3+[0,170]; im3=np.array([(655,345),(970,330),(1305,525),(800,583)])/3
    for nm,im,sz,g in (('pool2',im2,(399,501),[-15,30,0,-math.pi/2,-.3,0,600]),('pool3',im3,(576,327),[42,14,45,-.1,-.3,0,500])):
        for rat in (1.0,1.1,.9):
            hx,hz=HX*rat,HZ
            f=lambda p:(proj(p,pool(hx,hz),sz[0]/2,sz[1]/2)-im).ravel()
            r=least_squares(f,g,x_scale=[10,10,10,.1,.1,.1,100]); p=r.x; print(nm,rat,'err',round(math.sqrt((r.fun**2).mean()),2),'at',np.round(p[:3],1),'yaw pitch roll',np.round(np.degrees(p[3:6]),1),'f',round(p[6]),'hfov',round(math.degrees(2*math.atan(sz[0]/2/p[6]))),'horizon y',round(sz[1]/2+p[6]*math.tan(p[4])))
