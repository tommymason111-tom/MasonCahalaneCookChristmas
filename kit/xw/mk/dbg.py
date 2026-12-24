from kit import *
def T(prims,n):
    s=Sculpt(.006,99999999); s.set(k=.035,mat=0,col=0xc48a40)
    for f in prims: f(s)
    M=s.mesh(); print(n,info(M)); return M
A=[lambda s:s.ell((0,1.475,.95),(.130,.125,.15)),lambda s:s.tube([(0,1.535,1.04),(0,1.485,1.15),(0,1.452,1.255)],[.058,.047,.038]),lambda s:s.ell((.088,1.415,1.03),(.062,.075,.095)),lambda s:s.ell((-.088,1.415,1.03),(.062,.075,.095)),lambda s:s.ell((.064,1.478,1.128),(.036,.031,.034),sub=True,k=.012)]
sheet('dbg',[shot(T(A[:i],i),(.35,1.5,2.75),(0,1.42,1.0),19,360,360) for i in (1,2,3,4,5)])
