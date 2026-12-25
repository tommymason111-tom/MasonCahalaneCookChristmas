# where spots on a car fall in its photo (to judge heights and lengths by eye)
import sys, json, numpy as np; from scipy.spatial.transform import Rotation as Ro
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; C=json.load(open(S+'/bl/car/cams.json')); W=dict(captur=1024,juke=1024,ecosport=1024)
def pj(c,P):
    q=np.array(C[c]['p']); k=W[c]/C[c]['size'][0]; R=Ro.from_rotvec(q[3:6]).as_matrix(); v=(np.array(P,float)-q[:3])@R; return np.c_[q[7]+q[6]*v[:,0]/-v[:,2], q[8]-q[6]*v[:,1]/-v[:,2]]*k
for c in C: json.dump(dict(p=C[c]['p'],size=C[c]['size']),open(f'{S}/cars2/tmp/cam_{c}.json','w'))
if __name__=='__main__':
    c=sys.argv[1]; s=-1 if c=='captur' else 1; import importlib; sys.path.insert(0,S+'/t/title/tools/things'); from carspec import CARS; q=CARS[c]; f=q['front']; w=q['W']/2; a,b=q['axle']; r=q['wheel_r']
    for n,P in (('nose middle',[(0,f,z) for z in (.2,.3,.4,.5,.6,.7,.8,.9,1.0)]),('nose x=.4',[(s*.4,f+.04,z) for z in (.2,.4,.6,.8,.9)]),('corner x=.7',[(s*.7,f+.17,z) for z in (.2,.4,.6,.8,.9)]),('side front',[(s*w,a-.5,z) for z in (.3,.5,.7,.9)]),('front wheel',[(s*w,a,z) for z in (0,r,2*r,.8,.9,1.0)]),('door front y-.75',[(s*w,-.75,z) for z in (.2,.4,.6,.8,1.0)]),('y0',[(s*w,0,z) for z in (.2,.4,.6,.8,1.0)]),('y.6',[(s*w,.6,z) for z in (.2,.4,.6,.8,1.0)]),('back wheel',[(s*w,b,z) for z in (0,r,2*r,.8,1.0)]),('tail',[(s*(w-.1),q['back']-.15,z) for z in (.4,.6,.8,1.0,1.2)]),('rail',[(s*.62,y,z) for y,z in q['rail_z'](0) ] if False else [(s*q['rail_w'](y) if callable(q['rail_w']) else s*.62,y,1.48) for y in (-.2,.3,.8,1.3,1.7)]),('roof middle',[(0,y,q['H']-.03) for y in (0,.5,1,1.5)]),('screen',[(0,*q['screen'][0]),(0,*q['screen'][1])])): print(f'{n:16s}',' '.join('%d,%d'%tuple(x) for x in pj(c,P)))
