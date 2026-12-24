import json,numpy as np,math
from cam import world
C={c['n']:c for c in json.load(open('cams.json'))}
def pr(n,x,z,y=0):
    c=C[n]; k=900/c['w']; w=world(x,z); a=np.array(c['at']); d=np.array(c['axes'])@(np.array([w[0],y,w[1]])-a)
    if -d[2]<.5: return None
    return (c['cx']+c['f']*d[0]/-d[2])*k, (c['cy']-c['f']*d[1]/-d[2])*k, c['f']*k/-d[2]
def show(nm,x,z,h,r):
    o=[]
    for n in C:
        p=pr(n,x,z,h)
        if p and -300<p[0]<1200: o.append(f"{n}: {p[0]-r*p[2]:.0f}..{p[0]+r*p[2]:.0f} top {p[1]:.0f}")
    print(nm,(x,z,h,r),' | '.join(o))
if __name__=='__main__':
    import sys
    for q in (('willow1',-1.8,18.5,10,4.2),('willow1b',-1.6,20.2,11.6,6),('willow2',-7.2,29.5,10,5.2),('willow3',-4.5,40.5,10.6,5.2),('willow4',-15,14.6,8.4,4),('bare1',1.5,-15.4,12.3,5.2),('bare2',-9,-21,13,5.5),('pale',-14.1,-11.8,7.9,2.1),('will N',35,-50,12,7),('bush',16,-55,4,3)): show(*q)
    print('horizons',{n:round((c['cy']-0)*900/c['w']) for n,c in C.items()})
    from gp import gp
    k3=900/576; print('fence', [gp('pool3',(950+u)/3,v/3) for u,v in ((490,340),(540,360),(595,378),(652,400),(718,426))], 'ranch',[gp('pool3',(950+u)/3,v/3) for u,v in ((470,277),(630,268))],'car',gp('pool3',(950+685)/3,350/3))
    k=399/900; print('duct',[gp('pool2',u*k,v*k,3.4) for u,v in ((165,943),(262,955))],'cowl',gp('pool2',350*k,1010*k,3.2),'box',gp('pool2',265*k,1075*k,3.0),'AC low',gp('pool2',517*k,980*k,2.5),'win',gp('pool2',555*k,1015*k,1.4), 'fence2',[gp('pool2',u*k,v*k) for u,v in ((770,690),(870,692))])
