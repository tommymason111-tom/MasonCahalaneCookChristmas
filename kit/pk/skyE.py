import numpy as np, math, sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
for f,P in (('sky2',1.7),('sky3',1.3)):
    a=np.load(S+f+'/sky.npz')['sky'].astype('f8'); h,w=a.shape[:2]; t=1-(np.arange(h)+.5)/h; L=math.radians(-6); e=L+(math.pi/2-L)*t**P; de=(math.pi/2-L)*P*t**(P-1)/h; k=np.where(e>0,np.sin(e)*np.cos(e)*de,0)*2*math.pi/w; q=np.where(e>0,np.cos(e)*de,0)/w; print(f,'on the ground',(a*k[:,None,None]).sum((0,1)).round(3),'whole sky',(a*q[:,None,None]).sum((0,1)).round(3))
