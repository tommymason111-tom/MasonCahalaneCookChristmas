import sys,io,contextlib,json
with contextlib.redirect_stdout(io.StringIO()):
    import cams as C
from cam import *
K=576/900
B={'L1':dict(rf=(186,492),rn=(143,515),fn=(105,648),ff=(180,603)),'L2':dict(rf=(282,454),rn=(270,466),ln=(105,466),fn=(245,553),ff=(280,522)),'L3':dict(rf=(330,436.5),rn=(320,443.5),ln=(210,443.5),fn=(310,506),ff=(327.5,492)),'L4':dict(rf=(364,426),rn=(357,430),ln=(272,430),fn=(353,476),ff=(362,469)),
 'R1':dict(lf=(710,480),ln=(730,501),fn=(765,612),ff=(712,577)),'R2':dict(lf=(640,454),ln=(652.5,469),rf=(805,456),rn=(816,467),fn=(700,550),ff=(640,523)),'R3':dict(lf=(595,435),ln=(600,443.5),rf=(700,436),rn=(707,445),ff=(596,485),fn=(609,495))}
N=list(B); G0=[(17.6,13.8),(17.5,11.75),(16.9,9.75),(16.6,7.75),(21.1,13.2),(21.1,11.5),(21.0,9.0)]
pts=[o for o in C.side(C.SP) if not (o[1]==0 and o[3]==100)]; print(len(pts))
def f(q,full=False):
    p=q[:7]; cy=q[7]; ht,hd,fs,fi,L=q[8:13]; r=[]
    for (x,y,z,u,v),P in zip([o[:5] for o in pts],proj(p,[o[:3] for o in pts],288,cy)): r+=[0 if u is None else P[0]-u,0 if v is None else P[1]-v]
    n0=len(r); W=[]
    for i,n in enumerate(N):
        bx,bz=q[13+2*i:15+2*i]; s=1 if n[0]=='L' else -1
        for k,(u,v) in B[n].items():
            if k[0] in 'rl' : X=(bx+(L/2 if k[0]=='r' else -L/2),ht,bz+(hd if k[1]=='n' else -hd))
            else: X=(bx+s*(L/2-fi),0,bz+(fs if k[1]=='n' else -fs))
            P=proj(p,[X],288,cy)[0]; r+=[(P[0]-u*K)*.7,(P[1]-v*K)*.9]
    if full: return np.array(r[:n0]),np.array(r[n0:])
    return np.array(r+[(ht-.745)*400,(hd-.33)*200,(fs-.42)*200,(fi-.16)*100,(L-1.55)*100,q[4]*100])
c=[o for o in json.load(open('cams.json')) if o['n']=='club_side'][0]
best=None
for y0 in (1.0,1.4):
    q0=np.array([19.6,y0,16,-.05,0,0,356,255 if y0<1.2 else 248,.745,.36,.64,.25,1.7]+[v for g in G0 for v in g],float)
    r=least_squares(f,q0,x_scale=[1,.2,1,.05,.02,.02,40,10,.02,.05,.05,.05,.1]+[.5]*14,loss='soft_l1',max_nfev=800); a,b=f(r.x,True); q=r.x
    print('cost',round(r.cost,1),'at',np.round(q[:3],2),np.round(np.degrees(q[3:6]),1),'f',round(q[6]),'cy',round(q[7],1),'v900',round(q[7]/K),'bench',np.round(q[8:13],3)); print(' spec pts',np.round(a.reshape(-1,2),1).tolist()); print(' bench rms',round(math.sqrt((b**2).mean()),2)); print(dict(zip(N,np.round(q[13:].reshape(-1,2),2).tolist())))
    if best is None or r.cost<best.cost: best=r
np.save('side_q.npy',best.x)

q=best.x; o=C.rec('club_side',q[:7],576,465,q[7],'club_side.png'); J=json.load(open('cams_r6.json')); J=[o if j['n']=='club_side' else j for j in J]; json.dump(J,open('cams.json','w'),indent=1)
