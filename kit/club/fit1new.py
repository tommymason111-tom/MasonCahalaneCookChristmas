import json
from cam import *
exec(open('cams.py').read().split("out=[]")[0].split("import fitj")[1].replace("from fitj import side, front","")) if 0 else None
def M(p):
    c,s=math.cos(p[3]),math.sin(p[3]); Y=np.array([[c,0,s],[0,1,0],[-s,0,c]]); c,s=math.cos(p[4]),math.sin(p[4]); X=np.array([[1,0,0],[0,c,s],[0,-s,c]]); c,s=math.cos(p[5]),math.sin(p[5]); Z=np.array([[c,s,0],[-s,c,0],[0,0,1]]); return Z@X@Y
z=1.8; c=lambda u,v:(u/3,90+v/3); N=None
PT=[(14.15,4.6,z,*c(826,90)),(14.15,2.29,z-2.25,*c(907,160)),(14.15,2.29,z+2.25,*c(745,160)),(7.6,4.9,z-11.4,*c(1200,94)),(13.8,2.55,z-11.7,*c(1205,158))]
PT+=[(23.35,1.98,zz,u/3,90+170/3) for zz,u in ((2.5,728),(-.1,829),(-5,1040),(-9.6,1255))]+[(23.35,2.05,18.6,155/3,90+168/3)]+[(23.35,0,zz,u/3,90+252/3) for zz,u in ((2.5,728),(-.1,829))]
def fit(xc,fr=True):
    def f(q):
        P=proj(q[:7],[p[:3] for p in PT],273.5,q[7]); r=list((P-np.array([p[3:] for p in PT])).ravel())
        for x,(u0,v0),(u1,v1) in ((PO_[0]-7.7,c(100,290),c(1200,300)),(PO_[0]+7.2,c(100,462),c(1000,487))):      # an edge: a line in the picture
            A=proj(q[:7],[(x,.045,-10),(x,.045,10)],273.5,q[7]); 
            for u,v in ((u0,v0),(u1,v1)): t=(u-A[0][0])/(A[1][0]-A[0][0]); r.append((A[0][1]+(A[1][1]-A[0][1])*t-v)*1.5)
        r.append(0 if xc is None else (q[0]-xc)*50); r.append(q[4]*200); return np.array(r)
    r=least_squares(f,[xc or 62,1.6,-7,-math.pi/2+.1,0,0,600,152],x_scale=[2,.3,1,.05,.02,.02,60,20],max_nfev=800,loss='soft_l1'); print(xc,'rms',round(math.sqrt((f(r.x)**2).mean()),2),np.round(r.x[:3],2),np.round(np.degrees(r.x[3:6]),2),'f',round(r.x[6]),'cy',round(r.x[7]),np.round(f(r.x),1)[-6:-2]); return r.x
PO_=P0
for x in (None,60,62,64,66,68,72): q=fit(x)
import sys
def rec(name,p,W,H,cy,file):
    c0,s0=math.cos(RY),math.sin(RY); m=M(p); R=np.array([[c0,0,s0],[0,1,0],[-s0,0,c0]]); w=world(p[0],p[2]); return dict(n=name,file=file,w=W,h=H,f=float(p[6]),cx=W/2,cy=float(cy),at=[float(w[0]),float(p[1]),float(w[1])],axes=[[float(v) for v in R@m[i]] for i in range(3)])
q=fit(None); J=json.load(open('cams.json')); J=[rec('pool1',q,547,365,q[7],'pool1.png') if j['n']=='pool1' else j for j in J]; json.dump(J,open('cams.json','w'),indent=1)
