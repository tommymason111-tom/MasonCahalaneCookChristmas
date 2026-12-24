from fit2 import *
im3=np.array([(655,345),(970,330),(1305,525),(800,583)])/3
def pl(hx,hz,dx,dz): return np.array([[-hx,-.05,-hz],[hx,-.05,-hz],[hx,-.05,hz],[-hx,-.05,hz]])+np.array([P0[0]+dx,0,P0[1]+dz])
def solve(hx=None,dx=0,hz=12.32,w=0):
    def f(q):
        a,b=q[:7],q[7:14]; h=q[14] if hx is None else hx; ddx=q[15] if dx is None else dx; P=pl(h,hz,ddx,q[16])
        X=np.array([[7.35,4.7,-10.0],[7.35,4.7,13.6],[7.6,4.55,1.8]]); I=np.array([(89,372),(339,381),(217,367)])
        return np.r_[(proj(a,P,W/2,H/2)-im2).ravel()*1.5,(H/2+a[6]*math.tan(a[4])-98)*.2,(proj(a,X,W/2,H/2)-I).ravel()*[1,1,1,1,1,.3],(proj(b,P,288,163.5)-im3).ravel()*1.5,(163.5+b[6]*math.tan(b[4])-25)*.2,(q[16])*.5,(q[15])*.15]
    best=None
    for x0 in (-60,-100):
        r=least_squares(f,[x0,30,8,math.pi/2,-.12,0,900, 34,12,35,.33,-.38,0,380, 6.5,0,0],x_scale=[10,10,10,.1,.1,.1,100]*2+[1,1,1]); best=r if best is None or r.cost<best.cost else best
    q=best.x; a=q[:7]; print('hx',round(q[14] if hx is None else hx,2),'dx',round(q[15] if dx is None else dx,2),'dz',round(q[16],2),'cost',round(best.cost,1),'cam2',np.round(a[:3],1),'f',round(a[6]),'hor',round(H/2+a[6]*math.tan(a[4])),'cam3',np.round(q[7:10],1),'f',round(q[13]),'hor',round(163.5+q[13]*math.tan(q[11])))
    print('  back wall foot',np.round(back(a,336,466,1,0),1),'grey @3',[list(map(float,np.round(back(a,u,v,1,3.0)[[0,2]],1))) for u,v in ((52,477),(190,482),(210,423),(15,412),(40,387),(80,388))],'brown step',[list(map(float,np.round(back(a,u,v,1,3.0)[[0,2]],1))) for u,v in ((82,400),(338,412),(72,413),(338,425))]); print('  res',np.round(best.fun,1)); return best
if __name__=='__main__':
    solve(None,None); solve(None,0); solve(6.5,0); solve(7.85,0); solve(7.85,None)
