# where the bar photo was taken from, and the room's sizes, from points picked off it. X' north along the bar, Z' west into it, y up; the camera at (0, h, 0)
import numpy as np
from scipy.optimize import least_squares
# unknown room numbers
names=['f','yaw','pitch','roll','h','beamy','Zp','a0','a1','b0','b1','c0','pd','E','tvw','tvz','tvy','Zc','topy']
x0=[1692,48.,0.,0.,1.09,2.2,3.7,.71,1.14,3.66,4.09,7.59,.52,8.02,1.66,5.4,1.75,3.35,1.08]
P=[ # (point as function of p dict, px, py, weight)
 (lambda p:(p['a0'],p['beamy'],p['Zp']),75,77,1),(lambda p:(p['a1'],p['beamy'],p['Zp']),304,123,1),
 (lambda p:(p['b0'],p['beamy'],p['Zp']),1138,294,1),(lambda p:(p['b1'],p['beamy'],p['Zp']),1228,313,1),(lambda p:(p['b0'],p['beamy'],p['Zp']+p['pd']),1026,320,1),
 (lambda p:(p['c0'],p['beamy'],p['Zp']),1721,417,1),(lambda p:(p['c0'],p['beamy'],p['Zp']+p['pd']),1623,428,1),
 (lambda p:(p['E'],p['tvy']+p['tvw']*.2825,p['tvz']-p['tvw']/2),1525,417,1),(lambda p:(p['E'],p['tvy']-p['tvw']*.2825,p['tvz']-p['tvw']/2),1525,584,1),
 (lambda p:(p['E'],p['tvy']+p['tvw']*.2825,p['tvz']+p['tvw']/2),1275,437,1),(lambda p:(p['E'],p['tvy']-p['tvw']*.2825,p['tvz']+p['tvw']/2),1275,597,1),
]
def proj(p,q):
    y=np.radians(p['yaw']); d=np.array([np.cos(y),0,np.sin(y)]); r=np.array([np.sin(y),0,-np.cos(y)])   # facing: cos along X' (north), sin along Z' (west); right of it
    v=np.array(q,float)-np.array([0,p['h'],0]); a=v@r; b=v[1]; c=v@d; t=np.radians(p['pitch']); b,c=b*np.cos(t)-c*np.sin(t), c*np.cos(t)+b*np.sin(t); ro=np.radians(p['roll']); a,b=a*np.cos(ro)-b*np.sin(ro),b*np.cos(ro)+a*np.sin(ro)
    return 1000+p['f']*a/c, 666.5-p['f']*b/c
def res(x):
    p=dict(zip(names,x)); R=[]
    for fn,u,v,w in P: a,b=proj(p,fn(p)); R+= [w*(a-u),w*(b-v)]
    R+= [(p['tvw']-1.66)*300,(p['b1']-p['b0']-(p['a1']-p['a0']))*300,(p['h']-1.09)*1000,(p['roll'])*8,(p['beamy']-2.2)*300,(p['Zc']-3.35),(p['topy']-1.08)]
    return R
s=least_squares(res,x0,x_scale=[100,5,1,1,.1,.1]+[.3]*13); p=dict(zip(names,s.x)); print({k:round(float(v),3) for k,v in p.items()}); 
for fn,u,v,w in P: print([round(float(k)) for k in proj(p,fn(p))],(u,v))
