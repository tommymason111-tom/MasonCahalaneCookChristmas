import io,contextlib,json
J=json.load(open('cams.json'))
with contextlib.redirect_stdout(io.StringIO()):
    import cams as C
from cam import *
pts=C.P1; F=[64.4,1.62,-7.58]
def f(q,full=False):
    P=proj([*F,q[0],q[1],q[2],558.4756],[p[:3] for p in pts],273.5,152.0758); r=[]
    for p,o in zip(P,pts): r+=[0 if o[3] is None else p[0]-o[3],0 if o[4] is None else p[1]-o[4]]
    return np.array(r+([] if full else [q[1]*300,q[2]*100]))
r=least_squares(f,[math.radians(-100.7),0,0]); print(np.degrees(r.x),np.round(f(r.x,True).reshape(-1,2),1).tolist())
o=C.rec('pool1',[*F,*r.x,558.4756],547,365,152.0758,'pool1.png'); print(o['at'])
J=[o if j['n']=='pool1' else j for j in J]; json.dump(J,open('cams.json','w'),indent=1); json.dump(J,open('cams_good.json','w'),indent=1)
