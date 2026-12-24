import sys; src=open('model.py').read().split("if __name__")[0]; exec(src)
for id,n,xs in [('tk-bath','tewkes',[-.9306,-.8306]),('sb-bath','sandybay',[-1.05,-.95,-.9])]:
    F=pack(n); P,I,U=shape(F,F[0]['things'][id]['s']); T=P[I]
    print(id,P.min(0),P.max(0))
    def h(x,z):
        a,b,c=T[:,0],T[:,1],T[:,2]; d=(b[:,2]-c[:,2])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,2]-c[:,2]); ok=np.abs(d)>1e-10; d=np.where(ok,d,1)
        u=((b[:,2]-c[:,2])*(x-c[:,0])+(c[:,0]-b[:,0])*(z-c[:,2]))/d; v=((c[:,2]-a[:,2])*(x-c[:,0])+(a[:,0]-c[:,0])*(z-c[:,2]))/d; w=1-u-v; m=ok&(u>=0)&(v>=0)&(w>=0)
        y=u*a[:,1]+v*b[:,1]+w*c[:,1]; return sorted(y[m].round(3),reverse=True)[:3]
    for x in xs: print(x,[(round(z,2),h(x,z)) for z in np.arange(-.3,.3,.04)])
    print('bottom along x',[(round(x,2),h(x,.0)[:1]) for x in np.arange(-1.2,1.2,.1)])
