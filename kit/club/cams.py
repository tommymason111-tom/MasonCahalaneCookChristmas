# every photo's camera -> cams.json, in the game's own metres
import json
from cam import *
from fitj import side, front
import fitj
def M(p):
    c,s=math.cos(p[3]),math.sin(p[3]); Y=np.array([[c,0,s],[0,1,0],[-s,0,c]]); c,s=math.cos(p[4]),math.sin(p[4]); X=np.array([[1,0,0],[0,c,s],[0,-s,c]]); c,s=math.cos(p[5]),math.sin(p[5]); Z=np.array([[c,s,0],[-s,c,0],[0,0,1]]); return Z@X@Y
def rec(name,p,W,H,cy,file):
    m=M(p); R=np.array([[c0,0,s0],[0,1,0],[-s0,0,c0]]); w=world(p[0],p[2]); return dict(n=name,file=file,w=W,h=H,f=float(p[6]),cx=W/2,cy=float(cy),at=[float(w[0]),float(p[1]),float(w[1])],axes=[[float(v) for v in R@m[i]] for i in range(3)])
c0,s0=math.cos(RY),math.sin(RY); out=[]
G=dict(zip(fitj.N,fitj.G0)); 
# the front, with the shape fixed at what's in the spec
SP=[.7,2.07,4.58,2.25,2.29,3.93,5.91,7.89,2.12,2.55,4.9,11.4,11.5,.92,.92,2.55,1.89,.9,1.03,2.1,.1]
def fit(pts,q0,cx,xs,extra=lambda q:[]):
    def f(q):
        P=proj(q[:7],[p[:3] for p in pts],cx,q[7]); r=[]
        for p,o in zip(P,pts): r+=[0 if o[3] is None else p[0]-o[3],0 if o[4] is None else p[1]-o[4]]
        return np.array(r+list(extra(q)))
    r=least_squares(f,q0,x_scale=xs,max_nfev=600,loss='soft_l1'); print('  rms',round(math.sqrt((f(r.x)**2).mean()),2),np.round(r.x[:3],2),np.round(np.degrees(r.x[3:6]),2),'f',round(r.x[6]),'cy',round(r.x[7])); return r.x
q=fit(front(SP),[21.5,1.2,1.8,-math.pi/2,0,0,960,590],1000,[3,.3,1,.05,.05,.05,200,50],lambda q:[q[4]*300]); out.append(rec('club_front',q,2000,1333,q[7],'club_front.webp'))
q=fit(side(SP),[20.5,1.0,16.5,-.2,0,0,340,257],288,[3,.3,3,.05,.05,.05,80,30],lambda q:[q[4]*300]); out.append(rec('club_side',q,576,465,q[7],'club_side.png'))
z=1.8; c=lambda u,v:(u/3,80+v/3)
P1=[(14.15,4.6,z,*c(825,118)),(14.15,2.29,z-2.25,*c(907,190)),(14.15,2.29,z+2.25,*c(745,190)),(7.6,4.9,z-11.4,*c(1195,124)),(13.8,2.55,z-11.7,*c(1208,188)),(P0[0]-7.9,.05,2,None,80+327/3),(P0[0]-7.9,.05,-8,None,80+333/3)]
q=fit(P1,[64,1.55,2,-math.pi/2,0,0,600,152],273.5,[2,.3,1,.05,.02,.02,60,20],lambda q:[q[4]*300,(q[0]-62)*2,(q[1]-1.55)*6]); out.append(rec('pool1',q,547,365,q[7],'pool1.png'))
HX=7.2
def pool(y=-.05): return [(P0[0]+a*HX,y,P0[1]+b*12.32) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))]
P2=[(*p,u,v) for p,(u,v) in zip(pool(),((117,344),(132.5,324),(315,329),(314,351)))]+[(7.35,5.0,-10.0,89,372),(7.35,5.0,13.6,339,381)]
q=fit(P2,[-99,30.7,10.3,math.pi/2,-.11,0,1167,250.5],199.5,[10,10,10,.1,.1,.1,100,1e-6],lambda q:[(q[7]-250.5)*100,(250.5+q[6]*math.tan(q[4])-98)*.2]); out.append(rec('pool2',q,399,501,250.5,'pool2.png'))
P3=[(*p,u/3,v/3) for p,(u,v) in zip(pool(),((655,345),(970,330),(1305,525),(800,583)))]
q=fit(P3,[35,12,36,.33,-.38,0,390,163.5],288,[10,10,10,.1,.1,.1,100,1e-6],lambda q:[(q[7]-163.5)*100,(163.5+q[6]*math.tan(q[4])-22)*.1]); out.append(rec('pool3',q,576,327,163.5,'pool3.png'))
json.dump(out,open('cams.json','w'),indent=1)
