from cam import *
W,H=2000,1333; FX=13.45
# q: cam7 | pj hw dh(gable barge peak h) rake tip z, h | posts zr1 zr2 zr3 zl1 zl2 | head hm (main) | eave he | hr zrN zrS | wall-plinth
def pts(q,xr):
    pj,hw,pk,tz,th,a1,a2,a3,b1,b2,hm,he,hr,zn,zs,dw,ps,tb=q[7:]
    g=FX+pj; L=[]
    A=lambda x,y,z,u=None,v=None,w=1: L.append((x,y,z,u,v,w))
    A(g,0,-dw,1088,745); A(g,0,dw,851,747); A(g,2.12,-dw,1088,474); A(g,2.12,dw,851,474)
    A(g,0.0,-hw,1231,743); A(g,0.0,hw,696,749); A(g,tb,-hw,1231,418); A(g,tb,hw,697,418); A(g,ps,-hw,1231,628); A(g,ps,hw,697,628)
    A(g+.3,pk,0,968,150); A(g+.3,th,-tz,1259,450); A(g+.3,th,tz,670,447)
    for z,u in ((-a1,1426),(-a2,1655),(-a3,1876)): A(FX,0,z,u,734); A(FX,hm,z,u,481)
    for z,u in ((b1,487),(b2,232)): A(FX,0,z,u,740); A(FX,hm,z,u,480)
    A(FX+.33,he,-6,None,430); A(FX+.33,he,6,None,421); A(FX+.33,he,-9,None,431)
    A(xr,hr,-zn,1718,345); A(xr,hr,zs,139,332); A(xr,hr,0,None,340)
    return L
def fit(xr,hor=None,f0=1300):
    def f(q):
        L=pts(q,xr); P=proj(q[:7],[l[:3] for l in L],W/2,H/2); r=[]
        for l,p in zip(L,P): r+= [0 if l[3] is None else p[0]-l[3], p[1]-l[4]]
        return np.array(r+[(q[1]-1.55)*20,(q[7]-1.1)*0])
    r=least_squares(f,[24,1.55,0,-math.pi/2,0,0,f0, 1.1,2.07,4.6,2.3,2.4,3.8,5.7,7.5,3.9,5.9,2.1,2.6,4.6,9,9,.92,.9,2.55],x_scale=[3,.3,1,.05,.05,.05,200]+[.5]*18,max_nfev=400); return r
if __name__=='__main__':
    for xr in (8.5,7,10):
        r=fit(xr); q=r.x; print('ridge x',xr,'rms',round(math.sqrt((r.fun**2).mean()),2),'cam',np.round(q[:3],2),np.round(np.degrees(q[3:6]),2),'f',round(q[6]),'hfov',round(math.degrees(2*math.atan(1000/q[6]))))
        print('   ',{k:round(v,2) for k,v in zip('pj hw peak tipz tiph a1 a2 a3 b1 b2 headmain eave ridgeh zN zS doorhalf plinth tiebeam'.split(),q[7:])},'pitch',round(math.degrees(math.atan2(q[19]-q[18],FX+.33-xr)),1))
