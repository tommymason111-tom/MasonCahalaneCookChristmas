from fitf import *
def fit2(xr,f0=1200,D=9):
    def f(q):
        c=q[:7].copy(); cy=q[25]; L_=q[26]; hst=q[27]; zs1=q[28]; zs2=q[29]
        L=pts(q[:25],xr); g=FX+q[7]
        for z,u in ((zs1,(765,806)),(zs2,(1134,1172))):     # the two brick stubs: near end 215 mm thick
            a,b=(z+.1075,z-.1075)
            L+=[(g+L_,0,a,u[0],803),(g+L_,0,b,u[1],803),(g+L_,hst,a,u[0],643),(g+L_,hst,b,u[1],643)]
        L+=[(g,hst,zs1-.1075,843,631),(g,hst,zs2+.1075,1093,631)]
        P=proj(c,[l[:3] for l in L],W/2,cy); r=[]
        for l,p in zip(L,P): r+= [0 if l[3] is None else p[0]-l[3], p[1]-l[4]]
        return np.array(r+[c[4]*400])
    r=least_squares(f,[FX+1+D,1.1,0,-math.pi/2,0,0,f0, 1.1,2.07,4.6,2.3,2.4,3.8,5.7,7.5,3.9,5.9,2.1,2.6,4.6,9,9,.92,.9,2.55, 620,1.2,.88,1.35,-1.35],x_scale=[3,.3,1,.05,.05,.05,200]+[.5]*18+[50,.3,.3,.3,.3],max_nfev=600); return r
if __name__=='__main__':
    for xr in (8.5,7,10):
        r=fit2(xr); q=r.x; print('ridge x',xr,'rms',round(math.sqrt((r.fun**2).mean()),2),'cam',np.round(q[:3],2),np.round(np.degrees(q[3:6]),2),'f',round(q[6]),'hfov',round(math.degrees(2*math.atan(1000/q[6]))),'cy',round(q[25]),'stub L h z',np.round(q[26:],2))
        print('   ',{k:float(round(v,2)) for k,v in zip('pj hw peak tipz tiph a1 a2 a3 b1 b2 headmain eave ridgeh zN zS doorhalf plinth tiebeam'.split(),q[7:25])},'pitch',round(math.degrees(math.atan2(q[19]-q[18],FX+.33-xr)),1))
