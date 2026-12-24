from fit2 import *
im3=np.array([(655,345),(970,330),(1305,525),(800,583)])/3
def pl(hx,hz,dx,dz): o=np.array([[dx,0,dz]]*4); o0=np.array([P0[0],0,P0[1]]); return np.array([[-hx,-.05,-hz],[hx,-.05,-hz],[hx,-.05,hz],[-hx,-.05,hz]])+o+o0
def solve(fixhx=None, zw=(1,1), freez=False):
    def unpack(q): return q[:7],q[7:14],(q[14] if fixhx is None else fixhx),q[15],q[16],q[17],q[18],q[19],q[20],q[21]
    def f(q):
        a,b,hx,dx,dz,hb,hw,xr,xs,xw=unpack(q); P=pl(hx,12.32,dx,dz); r=[2*(proj(a,P,W/2,H/2)-im2).ravel(),(H/2+a[6]*math.tan(a[4])-100)*.3,2*(proj(b,P,288,163.5)-im3).ravel(),(163.5+b[6]*math.tan(b[4])-26)*.3]
        # the back: the blue wall's foot (south corner, north end), grey roof corners, the brown/grey junction; the tall wall's two top ends
        X=np.array([[xs,0,13.79],[xs,0,5.06],[xw,hb,5.06],[xw,hb,-9.45],[xs,hb,5.06],[xr,hw,13.6],[xr,hw,-10.6]]); I=np.array([(336,466),(210,462),(190,482),(52,477),(210,423),(339,381),(89,372)]); r.append((proj(a,X,W/2,H/2)-I).ravel())
        r.append([(xr-8.6)*.5,(hw-4.5)*3,(hb-2.9)*3,(xs-5.41)*.7,(xw+13.45)*.7,dx*.7,dz*.7]); return np.concatenate([np.atleast_1d(x) for x in r])
    best=None
    for x0 in (-60,-100):
        r=least_squares(f,[x0,30,0,math.pi/2,-.2,0,900, 34,12,35,.33,-.38,0,380, 6.5,0,0,2.9,4.5,8.6,5.4,-13.4],x_scale=[10,10,10,.1,.1,.1,100]*2+[1,1,1,.3,.3,1,1,1]); best=r if best is None or r.cost<best.cost else best
    a,b,*o=unpack(best.x); print('hx',fixhx,'cost',round(best.cost,1),'cam2',np.round(a[:3],1),np.round(np.degrees(a[3:6]),1),'f',round(a[6]),'| cam3',np.round(b[:3],1),np.round(np.degrees(b[3:6]),1),'f',round(b[6]),'\n   hx dx dz hb hw xr xs xw',np.round(o,2),'\n   res',np.round(best.fun,1)); return best
if __name__=='__main__':
    solve(); solve(7.85); solve(6.25)
