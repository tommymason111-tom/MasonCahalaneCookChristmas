import numpy as np
C=dict(f=1840.289,yaw=45.131,pitch=-.33,roll=.151,h=1.09)
def axes():
    y=np.radians(C['yaw']); d=np.array([np.cos(y),0,np.sin(y)]); r=np.array([np.sin(y),0,-np.cos(y)]); return d,r
def ray(px,py):      # undo proj: a,b,c in the camera -> world direction
    a=(px-1000)/C['f']; b=(666.5-py)/C['f']; c=1.0; ro=np.radians(C['roll']); a,b=a*np.cos(ro)+b*np.sin(ro), b*np.cos(ro)-a*np.sin(ro); t=np.radians(C['pitch']); b,c=b*np.cos(t)+c*np.sin(t), c*np.cos(t)-b*np.sin(t); d,r=axes(); return a*r+np.array([0,b,0])+c*d
def on(px,py,u=None,y=None,w=None):
    v=ray(px,py); o=np.array([0,C['h'],0]); k=(u-o[0])/v[0] if u is not None else (y-o[1])/v[1] if y is not None else (w-o[2])/v[2]; return np.round(o+v*k,3)
z1=lambda x,y:(x/1.5,60+y/1.5); z2=lambda x,y:(950+x/1.5714,100+y/1.5714); z3=lambda x,y:(x/1.3,600+y/1.3); z4=lambda x,y:(900+x/1.5,600+y/1.5)
