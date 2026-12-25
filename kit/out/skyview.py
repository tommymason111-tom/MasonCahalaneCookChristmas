# skyview.py sky.png out.jpg : what you'd see looking three ways
import sys, math, numpy as np; from PIL import Image; from scipy import ndimage
a=np.asarray(Image.open(sys.argv[1])).astype('f4'); H,W=a.shape[:2]; LOW=math.radians(-6); TOP=math.pi/2; V=[(0,12),(-137.6,14),(90,12),(-137.6,45)]
out=[]
for yaw,pitch in V:
    w,h=900,600; f=w/2/math.tan(math.radians(48)); X,Y=np.meshgrid((np.arange(w)-w/2)/f,(h/2-np.arange(h))/f); y,p=math.radians(yaw),math.radians(pitch); d=np.stack([X,Y,np.ones_like(X)],-1); dy=d[...,1]*math.cos(p)+math.sin(p); dz=math.cos(p)-d[...,1]*math.sin(p); dx=-X; wx=dx*math.cos(y)+dz*math.sin(y); wz=-dx*math.sin(y)+dz*math.cos(y); l=np.sqrt(wx**2+dy**2+wz**2); e=np.arcsin(dy/l); az=np.arctan2(wx,wz)%(2*math.pi)
    t=np.clip((e-LOW)/(TOP-LOW),0,1)**(1/1.7); r=(1-t)*H-0.5; c=az/(2*math.pi)*W-0.5; out.append(np.stack([ndimage.map_coordinates(a[...,k],[r,c],order=1,mode='grid-wrap') for k in range(3)],-1))
Image.fromarray(np.vstack([np.hstack(out[:2]),np.hstack(out[2:])]).clip(0,255).astype('u1')).save(sys.argv[2],quality=92)
