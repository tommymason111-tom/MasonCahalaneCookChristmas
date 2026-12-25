# where on our plain body a spot in the reference picture (the Wikimedia one) falls, for heights and lengths
import sys, os, json; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; os.environ['THINGS_WORK']=S+'/cars2/work'
sys.path.insert(0,S+'/t/title/tools/things'); import numpy as np; from autokit import Rays, nz; from scipy.spatial.transform import Rotation as Ro
C=json.load(open(S+'/cars2/tmp/cam_bmwr.json')); q=np.array(C['p']); R=Ro.from_rotvec(q[3:6]).as_matrix(); D=np.load(S+'/cars2/work/out/'+os.environ.get('BODY','bmw')+'.npz'); v=D['v'][:,:3][:, [0,2,1]]*(1,-1,1); T=v[D['i'].reshape(-1,3)]; Ry=Rays(T)
def pick(P):
    P=np.array(P,float); d=np.stack([(P[:,0]-q[7])/q[6],-(P[:,1]-q[8])/q[6],-np.ones(len(P))],1)@R.T; d=nz(d); O=np.tile(q[:3],(len(P),1)); t,i,_=Ry.shoot(O,d); return O+d*t[:,None], i>=0
crop=dict(r=((40,260),1450/820),s=((860,60),1450/860))
if __name__=='__main__':
    for a in sys.argv[1:]:
        n,k,*xy=a.split(':'); o,sc=crop[k]; p=np.array([[float(c) for c in w.split(',')] for w in xy]); X,ok=pick(p/sc+np.array(o)); print(n,' '.join('(%.3f,%.3f,%.3f)%s'%(*x,'' if g else '?') for x,g in zip(X,ok)))
