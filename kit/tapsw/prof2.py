import sys; src=open('model.py').read().split("if __name__")[0]; exec(src)
F=pack('tewkes'); P,I,U=shape(F,F[0]['things']['tk-bath']['s']); T=P[I]; T=T[(T[:,:,1]<.5722).all(1)]
def h(x,z):
    a,b,c=T[:,0],T[:,1],T[:,2]; d=(b[:,2]-c[:,2])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,2]-c[:,2]); ok=np.abs(d)>1e-10; d=np.where(ok,d,1)
    u=((b[:,2]-c[:,2])*(x-c[:,0])+(c[:,0]-b[:,0])*(z-c[:,2]))/d; v=((c[:,2]-a[:,2])*(x-c[:,0])+(a[:,0]-c[:,0])*(z-c[:,2]))/d; w=1-u-v; m=ok&(u>=0)&(v>=0)&(w>=0)
    y=u*a[:,1]+v*b[:,1]+w*c[:,1]; return y[m].max() if m.any() else 0
xs=np.arange(-1,-.6,.01); zs=np.arange(-.24,.1,.01); H=np.array([[h(x,z) for z in zs] for x in xs])
print('z ',' '.join('%5.2f'%z for z in zs[::2]))
for i in range(0,len(xs),2): print('%5.2f'%xs[i],' '.join('%5.3f'%q for q in H[i][::2]))
def g(x,z): return H[min(len(xs)-1,max(0,int(round((x+1)/.01))))][min(len(zs)-1,max(0,int(round((z+.24)/.01))))]
for x0 in (-.9306,-.8306):
    best=[]
    for yaw in range(0,75,5):
        for pit in range(0,60,5):
            for v in (1.0,1.2,1.4,1.6,1.8,2,2.2):
                a,b=np.radians(yaw),np.radians(pit); d=np.array([np.sin(a)*np.cos(b),-np.sin(b),np.cos(a)*np.cos(b)]); ok=True; p=None
                for t in np.arange(0,.4,.004):
                    p=np.array([x0,.5875,-.184])+d*v*t+np.array([0,-4.9*t*t,0]); q=g(p[0],p[2])
                    if p[1]<q+.007: ok=p[1]<.25; break
                if ok: best.append((v+.0*yaw-pit*.012,v,yaw,pit,p.round(3).tolist()))
    best.sort(key=lambda b:b[0]); print(x0,best[:6])
