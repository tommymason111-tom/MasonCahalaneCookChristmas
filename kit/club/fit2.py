from cam import *
def pool(hx,hz): return np.array([[P0[0]-hx,-.05,P0[1]-hz],[P0[0]+hx,-.05,P0[1]-hz],[P0[0]+hx,-.05,P0[1]+hz],[P0[0]-hx,-.05,P0[1]+hz]])
im2=np.array([(117,344),(132.5,324),(315,329),(314,351)]); W,H=399,501
def run(hor,fix=None):
    best=None
    for y0 in (20,30,45):
        for x0 in (-60,-90,-30):
            def f(p):
                r=(proj(p,pool(HX,HZ),W/2,H/2)-im2).ravel(); h=H/2+p[6]*math.tan(p[4]); return np.r_[r,(h-hor)*.3,max(0,5-p[1])*10]
            r=least_squares(f,[x0,y0,0,math.pi/2,-.2,0,600],x_scale=[10,10,10,.1,.1,.1,100])
            if best is None or r.cost<best.cost: best=r
    return best
def back(p,u,v,axis,val):     # the point on plane axis=val seen at picture (u,v)
    d=np.array([(u-W/2)/p[6],-(v-H/2)/p[6],-1.0]); cr,sr=math.cos(p[5]),math.sin(p[5]); x,y=d[0]*cr-d[1]*sr,d[0]*sr+d[1]*cr; z=d[2]
    cp,sp=math.cos(p[4]),math.sin(p[4]); y,z=y*cp-z*sp,y*sp+z*cp; cy,sy=math.cos(p[3]),math.sin(p[3]); x,z=x*cy-z*sy,x*sy+z*cy
    dd=np.array([x,y,z]); t=(val-p[axis])/dd[axis]; return p[:3]+dd*t
if __name__=='__main__':
  for hor in (98,102,106):
    r=run(hor); p=r.x; print('horizon',hor,'cost',round(r.cost,2),'at',np.round(p[:3],1),'ypr',np.round(np.degrees(p[3:6]),1),'f',round(p[6]),'vfov',round(math.degrees(2*math.atan(H/2/p[6]))))
    q=p.copy()
    for h in (3.9,4.6): print('  h',h,'wall top N',np.round(back(p,89,372,1,h),1),'S',np.round(back(p,339,381,1,h),1),'gable top',np.round(back(p,217,366,1,h+.6),1))
    print('  poplars at ground',[list(np.round(back(p,u,v,1,0)[[0,2]],1)) for u,v in ((108,312),(143,312),(168,314),(183,316),(200,317),(222,315),(242,316),(262,317))],'\n  house back low wall',np.round(back(p,210,462,1,0),1),np.round(back(p,336,466,1,0),1),'grey roof',[list(np.round(back(p,u,v,1,3)[[0,2]],1)) for u,v in ((52,477),(190,482),(210,423),(15,412),(40,387))])
