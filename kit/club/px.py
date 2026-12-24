import json,numpy as np
from cam import loc,world,RY
C={c['n']:c for c in json.load(open('cams.json'))}
def ray(n,u,v):      # u,v in 900-wide
    c=C[n]; k=c['w']/900; A=np.array(c['axes']); d=A.T@np.array([(u*k-c['cx'])/c['f'],-(v*k-c['cy'])/c['f'],-1.0]); o=np.array(c['at']); a=loc(o[0],o[2]); b=loc(o[0]+d[0],o[2]+d[2]); return np.array([a[0],o[1],a[1]]),np.array([b[0]-a[0],d[1],b[1]-a[1]])
def onx(n,u,v,x): o,d=ray(n,u,v); t=(x-o[0])/d[0]; p=o+d*t; return round(float(p[2]),2),round(float(p[1]),2)
def onz(n,u,v,z): o,d=ray(n,u,v); t=(z-o[2])/d[2]; p=o+d*t; return round(float(p[0]),2),round(float(p[1]),2)
