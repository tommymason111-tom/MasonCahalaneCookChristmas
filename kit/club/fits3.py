import io,contextlib,json
with contextlib.redirect_stdout(io.StringIO()):
    import fits as T
from cam import *
K=.64; PI=[(808,328),(667,353),(595,360),(556,365),(535,368)]; ZP=[8.2,3.2,-.1,-5.0,-9.6]; WX=22.8
def g(q,full=False):
    a=T.f(q[:-1]); P=proj(q[:7],[(WX,2.05,z) for z in [q[-1]]+ZP[1:]],288,q[7]); d=np.array([((p[0]-u*K),(p[1]-v*K)) for p,(u,v) in zip(P,PI)])
    if full: return d
    return np.concatenate([a,(d*[1,1]).ravel(),[(q[-1]-8.2)*2]])
q0=np.concatenate([T.best.x,[8.2]]); r=least_squares(g,q0,loss='soft_l1',x_scale=np.maximum(np.abs(q0)*.1,.05),max_nfev=2000); q=r.x; a,b=T.f(q[:-1],True)
print(round(r.cost,1),'at',np.round(q[:3],2),np.round(np.degrees(q[3:6]),1),'f',round(q[6]),'cy',round(q[7],1),'bench',np.round(q[8:13],2),'pier1 z',round(q[-1],2)); print('spec',np.round(a.reshape(-1,2),1).tolist()); print('piers',np.round(g(q,True),1).tolist()); print('bench rms',round(math.sqrt((b**2).mean()),2),dict(zip(T.N,np.round(q[13:-1].reshape(-1,2),2).tolist())))
o=T.C.rec('club_side',q[:7],576,465,q[7],'club_side.png'); J=json.load(open('cams_r6.json')); J=[o if j['n']=='club_side' else j for j in J]; json.dump(J,open('cams.json','w'),indent=1)
