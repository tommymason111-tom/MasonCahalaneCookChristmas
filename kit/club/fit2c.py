from fit2 import *
for hx,hz in ((7.85,12.32),(6.3,12.32),(5.2,12.32),(7.85,10),(6.5,10)):
    best=None
    for x0 in (-60,-110):
        def f(p): return np.r_[(proj(p,pool(hx,hz),W/2,H/2)-im2).ravel(),(H/2+p[6]*math.tan(p[4])-103)*.3]
        r=least_squares(f,[x0,30,0,math.pi/2,-.25,0,800],x_scale=[10,10,10,.1,.1,.1,100]); best=r if best is None or r.cost<best.cost else best
    p=best.x; print(hx,hz,'cost',round(best.cost,2),'at',np.round(p[:3],1),'f',round(p[6]),'pitch',round(math.degrees(p[4]),1))
    for h in (3.6,4.0,4.4): print('  h',h,'wall N',np.round(back(p,89,372,1,h),1),'S',np.round(back(p,339,381,1,h),1))
    print('  back wall foot',np.round(back(p,336,466,1,0),1),'grey',[list(np.round(back(p,u,v,1,2.9)[[0,2]],1)) for u,v in ((52,477),(190,482),(210,423))],'W fence of mat',[list(np.round(back(p,u,v,1,0)[[0,2]],1)) for u,v in ((62,362),(120,372),(340,392))])
# pool3 too: with the pool narrower
im3=np.array([(655,345),(970,330),(1305,525),(800,583)])/3
for hx in (7.85,6.3,5.2):
    f=lambda p:(proj(p,pool(hx,12.32),288,163.5)-im3).ravel(); r=least_squares(f,[42,14,45,-.1,-.3,0,500],x_scale=[10,10,10,.1,.1,.1,100]); p=r.x; print('pool3',hx,round(r.cost,2),np.round(p[:3],1),np.round(np.degrees(p[3:6]),1),'f',round(p[6]),'horizon',round(163.5+p[6]*math.tan(p[4])))
