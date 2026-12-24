import json,numpy as np,math
from cam import loc
C={c['n']:c for c in json.load(open('cams.json'))}
def gp(n,u,v,y=0.0,k=1.0):
    c=C[n]; u,v=u/k,v/k; d=np.array([(u-c['cx'])/c['f'],-(v-c['cy'])/c['f'],-1.0]); A=np.array(c['axes']); w=d@A; t=(y-c['at'][1])/w[1]; p=np.array(c['at'])+w*t; q=loc(p[0],p[2]); return (round(float(q[0]),1),round(float(q[1]),1))
