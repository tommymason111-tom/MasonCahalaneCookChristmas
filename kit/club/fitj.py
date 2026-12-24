from cam import *
FX=13.45; Z=1.8
N='pj hw peak tipz tiph a1 a2 a3 hm he hr zN zS dw ps tb L hst zs hd xg'.split()
G0=[.8,2.07,4.5,2.2,2.3,3.87,5.82,7.77,2.12,2.52,4.5,10.5,10.5,.92,.92,2.55,1.8,.88,1.06,2.12,.25]
def front(g):
    pj,hw,pk,tz,th,a1,a2,a3,hm,he,hr,zn,zs,dw,ps,tb,L,hst,s,hd,xg=g; X=FX+pj; o=[]; A=lambda x,y,z,u,v: o.append((x,y,Z+z,u,v))
    A(X,0,-dw,1088,745); A(X,0,dw,851,747); A(X,hd,-dw,1088,474); A(X,hd,dw,851,474); A(X,0,-hw,1231,743); A(X,0,hw,696,749); A(X,tb,-hw,1231,418); A(X,tb,hw,697,418); A(X,ps,-hw,1231,628); A(X,ps,hw,697,628)
    A(X+xg,pk,0,968,150); A(X+xg,th,-tz,1259,450); A(X+xg,th,tz,670,447)
    for z,u in ((-a1,1426),(-a2,1655),(-a3,1876)): A(FX,0,z,u,734); A(FX,hm,z,u,481)
    for z,u in ((a1,487),(a2,232)): A(FX,0,z,u,740); A(FX,hm,z,u,480)
    A(FX+.33,he,-6,None,430); A(FX+.33,he,6,None,421); A(FX+.33,he,-9,None,431); A(7.6,hr,-zn,1718,345); A(7.6,hr,zs,139,332)
    for sg,us in ((1,(765,806)),(-1,(1172,1134))): A(X+L,0,sg*s+.1075,us[0] if sg>0 else us[1],803); A(X+L,0,sg*s-.1075,us[1] if sg>0 else us[0],803); A(X+L,hst,sg*s+.1075,us[0] if sg>0 else us[1],643); A(X+L,hst,sg*s-.1075,us[1] if sg>0 else us[0],643)
    return o
def side(g):
    pj,hw,pk,tz,th,a1,a2,a3,hm,he,hr,zn,zs,dw,ps,tb,L,hst,s,hd,xg=g; X=FX+pj; o=[]; A=lambda x,y,z,u,v: o.append((x,y,Z+z,None if u is None else u/3,None if v is None else v/3))
    A(X+xg,pk,0,640,517); A(FX,hm,hw,508,690); A(FX,hm,a1,425,672); A(FX,hm,a2,300,648); A(FX,hm,a3,97,618); A(FX,0,a2,300,862); A(X,ps,hw,572,793); A(X,tb,hw,570,655); A(FX+.33,he,a2,None,592); A(FX+.33,he,a1,None,622)
    A(X+L,hst,s+.1,740,787); A(X+L,0,s+.1,740,868); A(X+L,hst,-s+.1,775,785)
    return o
def f(q):
    g=q[:21]; r=[]
    for (c,cy,pts,w,s) in ((q[21:28],q[28],front(g),1000,1),(q[29:36],q[36],side(g),288,1.6)):
        P=proj(c,[p[:3] for p in pts],w,cy)
        for p,o in zip(P,pts): r+=[0 if o[3] is None else (p[0]-o[3])*s,0 if o[4] is None else (p[1]-o[4])*s]
    return np.array(r+[q[25]*300,q[33]*300,(q[12]-q[11])*3,(q[19]-2.1)*80])
if __name__=='__main__':
    b=None
    for d in (.5,.9):
        g=list(G0); g[0]=d; q0=g+[22.5,1.24,1.8,-math.pi/2,0,0,1063,587]+[18.5,1.0,15.5,-.05,0,0,290,257]
        r=least_squares(f,q0,x_scale=[.3]*21+[3,.3,1,.05,.05,.05,200,50]+[3,.3,3,.05,.05,.05,80,30],max_nfev=800); b=r if b is None or r.cost<b.cost else b
    q=b.x; print('rms',round(math.sqrt((b.fun**2).mean()),2)); print({k:float(round(v,2)) for k,v in zip(N,q[:21])}); 
    for n,c in (('front',q[21:29]),('side',q[29:37])): print(n,np.round(c[:3],2),np.round(np.degrees(c[3:6]),2),'f',round(c[6]),'cy',round(c[7]))
    nf=len(front(q[:21])); print('side res',np.round(b.fun[nf*2:-4].reshape(-1,2)/1.6,1).tolist()); print('front res',np.round(b.fun[:nf*2].reshape(-1,2),0).tolist())
