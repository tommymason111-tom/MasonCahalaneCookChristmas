from fit2 import *
pts=[(5.41,0,13.79,336,466),(5.41,0,5.06,210,462),(-13.45,None,5.06,190,482),(-13.45,None,-9.45,52,477),(5.41,None,5.06,210,423)]
for hor in (None,102):
  for x0 in (-60,-100):
    def f(q):
        p,h=q[:7],q[7]; X=np.array([[a,(h if b is None else b),c] for a,b,c,*_ in pts]); r1=(proj(p,pool(HX,HZ),W/2,H/2)-im2).ravel(); r2=(proj(p,X,W/2,H/2)-np.array([q_[3:] for q_ in pts])).ravel(); e=[] if hor is None else [(H/2+p[6]*math.tan(p[4])-hor)*.3]; return np.r_[r1*2,r2,e]
    r=least_squares(f,[x0,30,0,math.pi/2,-.25,0,600,3],x_scale=[10,10,10,.1,.1,.1,100,1]); p=r.x
    print(hor,'cost',round(r.cost,1),'at',np.round(p[:3],1),'ypr',np.round(np.degrees(p[3:6]),1),'f',round(p[6]),'horizon',round(H/2+p[6]*math.tan(p[4])),'h',round(p[7],2)); print('   res',np.round(r.fun,1))
    for h in (4.2,4.7): print('  h',h,'wall N',np.round(back(p,89,372,1,h),1),'S',np.round(back(p,339,381,1,h),1),'gable',np.round(back(p,217,366,1,h+.5),1))
