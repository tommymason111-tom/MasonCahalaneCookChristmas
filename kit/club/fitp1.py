# pool1 (from across the pool) and club_side (along the terrace), against what's been measured
from fitf import *
E=lambda *a: np.array(a,float)
def go(name,sz,pts,g,fixy=None,free=None,cyfree=True):
    def f(q):
        X=np.array([p[:3] for p in pts],float); P=proj(q[:7],X,sz[0]/2,q[7] if cyfree else sz[1]/2); r=[]
        for p,(x,z,y,u,v,*w) in zip(P,pts): w=w[0] if w else 1; r+= [0 if u is None else (p[0]-u)*w, 0 if v is None else (p[1]-v)*w]
        return np.array(r+[q[4]*300 if cyfree else 0,(q[1]-1.55)*4])
    # (pts are x,y,z here)
    def f(q):
        P=proj(q[:7],[p[:3] for p in pts],sz[0]/2,q[7] if cyfree else sz[1]/2); r=[]
        for p,o in zip(P,pts): r+=[0 if o[3] is None else p[0]-o[3],0 if o[4] is None else p[1]-o[4]]
        return np.array(r+[q[4]*300 if cyfree else 0,(q[1]-1.55)*4])
    best=None
    for f0 in (.8,1,1.6):
        q0=list(g); q0[6]*=f0; r=least_squares(f,q0,x_scale=[5,.3,3,.1,.05,.05,300,50],max_nfev=500); best=r if best is None or r.cost<best.cost else best
    q=best.x; print(name,'rms',round(math.sqrt((best.fun**2).mean()),2),'cam',np.round(q[:3],2),'ypr',np.round(np.degrees(q[3:6]),2),'f',round(q[6]),'cy',round(q[7])); print(np.round(best.fun[:-2].reshape(-1,2),1).tolist()); return q
z=1.8
# pool1: 547 x 365, my enlarged piece is x3 from y 80
c=lambda u,v:(u/3,80+v/3)
P1=[(14.28,4.51,z,*c(825,118)),(14.28,2.28,z-2.2,*c(907,190)),(14.28,2.28,z+2.2,*c(745,190)),(7.6,4.65,z-11.4,*c(1195,124)),(13.8,2.52,z-11.7,*c(1208,188)),(13.98,0.92,z-2.07,None,None)]
q=go('pool1',(547,365),P1,[70,1.55,3,-math.pi/2,0,0,1500,182])
S_=lambda u,v:(u/3,v/3)
# club_side: 576 x 465, x3
P2=[(14.28,4.51,z,*S_(640,517)),(14.28,2.28,z+2.2,*S_(575,650)),(13.98,2.1,z+2.0,*S_(571,690)),(13.98,.92,z+2.07,*S_(580,795)),(13.45,2.12,z+3.87,*S_(505,690)),(13.45,2.12,z+5.82,*S_(425,672)),(13.45,2.12,z+7.77,*S_(305,648)),(13.45,2.12,z+9.72,*S_(105,620)),(13.45,0,z+7.77,*S_(300,862)),(13.98,0,z+2.07,*S_(575,838))]
q=go('side',(576,465),P2,[18,1.55,17,0.05,0,0,500,232])
