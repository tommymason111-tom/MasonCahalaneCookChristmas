import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import fits as T
from cam import *
K=.64; PI=[(808,328),(667,353),(595,360),(556,365),(535,368)]; q0=np.concatenate([T.best.x,[23.0,7.6,2.5,-.1,-5.2,-10.0]])
def g(q,full=False):
    a=T.f(q[:-6]); X=q[-6]; P=proj(q[:7],[(X,2.0,z) for z in q[-5:]],288,q[7]); d=np.array([((p[0]-u*K),(p[1]-v*K)) for p,(u,v) in zip(P,PI)]); w=proj(q[:7],[(X,0.7,q[-5])],288,q[7])[0]
    if full: return d
    return np.concatenate([a,(d*1.0).ravel(),[(X-23.35)*6,(q[-5]-7.6)*1.0,(q[-4]-2.5)*6,(q[-3]+.13)*6,(q[-2]+5.2)*6,(q[-1]+10.0)*4]])
r=least_squares(g,q0,loss='soft_l1',x_scale=np.maximum(np.abs(q0)*.1,.05),max_nfev=2000); q=r.x; a,b=T.f(q[:-6],True)
print(round(r.cost,1),'at',np.round(q[:3],2),np.round(np.degrees(q[3:6]),1),'f',round(q[6]),'cy',round(q[7],1),'bench',np.round(q[8:13],2),'wall',np.round(q[-6:],2)); print('spec',np.round(a.reshape(-1,2),1).tolist()); print('piers',np.round(g(q,True),1).tolist()); print('bench rms',round(math.sqrt((b**2).mean()),2),dict(zip(T.N,np.round(q[13:-6].reshape(-1,2),2).tolist())))
