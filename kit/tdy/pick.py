from rd import *; from see import *
H,b,s=shape(A+'teddy.bin'); P=s['pos']; lo,hi=np.array([-.1,.3,.2]),np.array([.1,.5,.45]); t=dict(s); 
import sys
# position picture: put position in place of colour
def posim(eye,at,size):
    q=dict(s); n=len(P); q['col']=np.ones((n,4)); import see as Z
    r=[]
    for k in range(3):      # a picture whose colour is the coordinate, by the points' colours
        q['col']=np.repeat(np.clip((P[:,k:k+1]-lo[k])/(hi[k]-lo[k]),0,1)**2.2,4,1); r.append(np.asarray(Z.see(q,np.ones((2,2,3)),eye,at,size=size,light=(0,0,0.0001)),float)[...,0])
    return r
