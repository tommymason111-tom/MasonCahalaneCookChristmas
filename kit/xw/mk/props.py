from kit import *
from faun import srgb_
one=lambda G:G.mesh(1)
def snow(f,tris=600,vox=.018,paintk=1.):
    s=Sculpt(vox,tris); s.set(col=0xf4f8ff,mat=8,k=.05); f(s); s.paint.append(lambda M:M['A'].__imul__(.4).__iadd__(.6)); return s.mesh()
def lamp():
    g=Geo(); I=0x26302c; I2=0x35443c; g.lathe([(.0,.0),(.235,.0),(.235,.05),(.205,.065),(.20,.12),(.165,.15),(.150,.36),(.162,.375),(.162,.40),(.128,.43),(.088,.56),(.074,.62)],n=8,col=I,mat=5); g.lathe([(.074,.62),(.092,.635),(.092,.665),(.062,.69),(.058,.72)],n=16,col=I2,mat=5)
    a=np.linspace(0,2*math.pi,24,endpoint=False); g.ringed([np.stack([np.sin(a)*(r+.0055*np.cos(a*12)),np.full(24,y),np.cos(a)*(r+.0055*np.cos(a*12))],-1) for r,y in ((.052,.72),(.047,1.4),(.041,2.18))],srgb(I),mat=5)
    g.lathe([(.041,2.18),(.066,2.195),(.070,2.225),(.045,2.25),(.040,2.33),(.058,2.345),(.040,2.36),(.030,2.42),(.10,2.50),(.105,2.515),(.0,2.515)],n=16,col=I2,mat=5)
    for m in (1,-1): g.rod([(0,2.29,0),(m*.12,2.29,0),(m*.24,2.29,0)],[.013,.012,.010],n=7,col=I,mat=5); g.ball((m*.25,2.29,0),.021,n=8,m=6,col=I2,mat=5)
    for i in range(8):      # (leaves of iron round its foot)
        t=i/8*2*math.pi+.39; o=np.array([math.sin(t),0,math.cos(t)]); g.rod([o*.158+(0,.17,0),o*.176+(0,.25,0),o*.160+(0,.33,0)],[.004,.026,.003],n=5,sq=1.,col=I2,mat=5)
    # the lantern: four panes in a tapering frame, a roof with a finial, a flame
    c=lambda k,y,i:np.array([math.sin((i+.5)*math.pi/2)*k*1.414,y,math.cos((i+.5)*math.pi/2)*k*1.414])
    for i in range(4):
        g.rod([c(.088,2.515,i),c(.150,2.86,i)],.0095,n=5,col=I,mat=5); g.rod([c(.150,2.86,i),c(.150,2.86,i+1)],.0095,n=5,col=I,mat=5); g.rod([c(.088,2.52,i),c(.088,2.52,i+1)],.0085,n=5,col=I,mat=5); 
        P=np.array([c(.084,2.525,i),c(.084,2.525,i+1),c(.144,2.855,i+1),c(.144,2.855,i)]); n=unit(np.cross(P[1]-P[0],P[3]-P[0])); n=n if n@P[0]*1>0 else -n; m_=(P[0]+P[1]+P[2]+P[3])/4; pts=np.concatenate([P,m_[None]-(0,.03,0)]); F=np.array([(0,1,4),(1,2,4),(2,3,4),(3,0,4)]); F=F if vnorm(pts,F)[4]@n>0 else F[:,::-1]; g.add(pts,np.tile(n,(5,1)),np.array([srgb(0xffa038)*.75]*4+[srgb(0xffe0a0)*1.5]),F,mat=6)
    a=np.linspace(0,2*math.pi,4,endpoint=False)+math.pi/4; rg=lambda k,y:np.stack([np.sin(a)*k*1.414,np.full(4,y),np.cos(a)*k*1.414],-1); R=[rg(.170,2.860),rg(.172,2.885),rg(.105,2.985),rg(.060,3.02),rg(.052,3.07)]
    for i in range(4):      # (flat faces, so its edges are crisp)
        q=[np.array([r[i],r[(i+1)%4]]) for r in R]; P=np.concatenate(q); F=[]; 
        for j in range(4): F+=[(j*2,j*2+1,j*2+3),(j*2,j*2+3,j*2+2)]
        F=np.array(F); n=vnorm(P,F); o=P.mean(0)*[1,0,1]; F=F if (n@o).sum()>0 else F[:,::-1]; g.add(P,vnorm(P,F),srgb(I),F,mat=5)
    g.lathe([(.055,3.07),(.030,3.09),(.022,3.12),(.040,3.145),(.034,3.18),(.0,3.27)],n=10,col=I2,mat=5)
    def sn(s): s.ell((0,2.955,0),(.150,.062,.150)); s.ell((.05,2.93,.05),(.10,.05,.10)); s.ell((0,.16,.0),(.26,.10,.25)).ell((.10,.06,.08),(.24,.10,.22)); [s.cap((m*.10,2.315,0),(m*.21,2.313,0),.017,.015,k=.02) for m in (1,-1)]; s.ell((0,3.185,0),(.036,.018,.036),k=.01)
    return join([one(g),snow(sn,900,.014)])
def coat(x,z,col,seed,L=1.05,w=.24,fur=True):
    r=np.random.default_rng(seed); s=Sculpt(.016,620); s.set(col=col,mat=1 if fur else 2,k=.06,cs=.02); y=1.70; tw=r.uniform(-8,8); R=Rm(0,90+tw,0); o=np.array([x,0,z]); q=lambda a,b_,c:o+np.array([a,b_,c])@R.T
    s.cap(q(-w*.72,y-.03,0),q(w*.72,y-.03,0),.052); s.fn(lambda P:(lambda Q,t:np.maximum(np.sqrt((Q[...,0]/(w*(.95+.28*t)))**2+(Q[...,2]/(.070+.030*t))**2)-1,-9)*.055+np.maximum(0,np.maximum(Q[...,1]-(y-.02),(y-L)-Q[...,1])))((P-o)@R,np.clip((y-((P-o)@R)[...,1])/L,0,1)),o+(-.4,y-L-.05,-.4),o+(.4,y+.05,.4)); s.disp=lambda P:.010*np.cos(((P-o)@R)[...,0]*42+seed)*np.clip((y-.2-P[...,1])*2,0,1)
    for m in (1,-1): s.cap(q(m*w*.92,y-.07,0),q(m*(w*1.12),y-.66,.02),.056,.048,k=.03)
    c2=np.clip(srgb(col)*1.8+.05,0,1); s.tube([q(-.05,y+.0,.07),q(-.035,y-.32,.085),q(0,y-L+.06,.10)],[.030,.030,.022],k=.02); s.paint.append(lambda M:M['C'].__imul__((.7+.55*noise(M['P'],26.,(seed,0,0)))[:,None])); return s.mesh()
def wardrobe():
    W,H,D=1.56,2.18,.62; g=Geo(); WD=0x5a3218; WD2=0x74431f; DK=0x34190c
    def bx(c,h,col=WD,R=None,b=0,mat=4):
        c=np.array(c,float); h=np.array(h,float); R=np.eye(3) if R is None else R
        for ax in range(3):
            for s in (1,-1):
                u,v=[(1,2),(2,0),(0,1)][ax]; P=[]
                for a,d in ((-1,-1),(1,-1),(1,1),(-1,1)): p=np.zeros(3); p[ax]=s*h[ax]; p[u]=a*(h[u]-b); p[v]=d*(h[v]-b); P.append(p)
                n=np.zeros(3); n[ax]=s; P=np.array(P)@R.T+c; F=np.array([(0,1,2),(0,2,3)]) if s>0 else np.array([(0,2,1),(0,3,2)]); t=noise(P,3.)*.3+.85; g.add(P,np.tile(n@R.T,(4,1)),srgb(col)[None]*t[:,None],F,mat=mat)
        return g
    t=.022; bx((-W/2+t,H/2+.05,0),(t,H/2-.05,D/2)); bx((W/2-t,H/2+.05,0),(t,H/2-.05,D/2)); bx((0,.13,0),(W/2,.045,D/2)); bx((0,H-.02,0),(W/2,.03,D/2)); bx((0,1.93,-.02),(W/2-t*2,.012,D/2-.05),WD2); [bx((x_,1.975,-.05),(.13,.035,.16),c_,Rm(0,r_,0)) for x_,c_,r_ in ((-.42,0x9a7a50,6),(.05,0x6a7a90,-8),(.45,0x8a3a34,4))]; [bx((x_,.21,.05),(.055,.035,.13),0x2a1c14,Rm(0,r_,0)) for x_,r_ in ((-.45,5),(-.31,-4),(.20,12),(.35,8))]
    g.add([(-W/2+.05,.17,-D/2+.02),(W/2-.05,.17,-D/2+.02),(W/2-.05,H-.05,-D/2+.02),(-W/2+.05,H-.05,-D/2+.02),(0,1.05,-D/2+.02)],np.tile([0,0,1.],(5,1)),np.array([srgb(0x8a3a10)*.5]*4+[srgb(0xffc060)*1.6]),[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],mat=6)
    bx((0,1.14,-D/2+.004),(W/2-t*2,.97,.007),DK)      # (its back, from round the back)
    g.rod([(-W/2+.04,1.76,0),(W/2-.04,1.76,0)],.014,n=8,col=0xc89a48,mat=5)
    # mouldings: a deep cornice, a carved crest with a tree on it, feet
    for y,o_,h in ((H+.015,.030,.020),(H+.050,.055,.020),(H+.080,.075,.012)): bx((0,y,.0),(W/2+o_,h,D/2+o_),WD2 if h<.02 else WD)
    P=[]; n=25; xs=np.linspace(-1,1,n); top=lambda x:H+.09+.30*np.exp(-(x*2.4)**2)+.05*np.cos(x*9)*(abs(x)>.35)+.05*(1-abs(x)); 
    fr=np.array([(x*W/2,H+.09,D/2-.02) for x in xs]+[(x*W/2,top(x),D/2-.02) for x in xs]); F=[]; 
    for j in range(n-1): F+=[(j,j+1,j+n+1),(j,j+n+1,j+n)]
    g.add(fr,np.tile([0,0,1.],(2*n,1)),np.concatenate([np.tile(srgb(WD),(n,1)),np.tile(srgb(WD2),(n,1))]),F,mat=4); bk=fr-(0,0,.04); g.add(bk,np.tile([0,0,-1.],(2*n,1)),srgb(WD)*.6,np.array(F)[:,::-1],mat=4); g.rod([(x*W/2,top(x),D/2-.04) for x in xs],.020,n=6,col=WD2,mat=4)
    g.rod([(0,H+.11,D/2-.015),(0,H+.20,D/2-.012),(0,H+.30,D/2-.012)],[.016,.012,.007],n=6,col=0xb8863a,mat=5)
    for i in range(18): a=i*2.4; r=.020*math.sqrt(i+.5); p=(math.sin(a)*r*1.1,H+.275+math.cos(a)*r,D/2-.010); g.ball(p,(.017,.017,.010),n=6,m=4,col=0xc89a48 if i%4 else 0xb03020,mat=5)
    for m in (1,-1):
        for z in (1,-1): g.lathe([(.0,.0),(.040,.0),(.055,.03),(.050,.06),(.030,.075),(.045,.09)],(m*(W/2-.07),0,z*(D/2-.07)),n=10,col=WD2,mat=4)
        # a door, thrown wide open: a frame, two panels raised in it, a knob and hinges
        R=Rm(0,-m*118,0); hx=np.array([m*(W/2-.01),0,D/2]); dw=W/2-.03; q=lambda x,y,z:hx+np.array([-m*x,y,z])@R.T
        def pn(x,y,hw,hh,z,hz,col): bx(q(x,y,z),(hw,hh,hz),col,R)
        for x_ in (.055,dw-.055): pn(x_,1.06,.055,.89,.018,.018,WD2)
        for y_,h_ in ((.225,.055),(.98,.05),(1.895,.055)): pn(dw/2,y_,dw/2-.11,h_,.018,.018,WD2)
        for y_,h_ in ((.605,.325),(1.435,.405)): pn(dw/2,y_,dw/2-.11,h_,.014,.008,WD); pn(dw/2,y_,dw/2-.165,h_-.055,.018,.014,WD2)
        g.ball(q(dw-.055,1.02,.055),.022,n=10,m=7,col=0xd8a848,mat=5); g.ball(q(dw-.055,1.02,-.018),.020,n=10,m=7,col=0xd8a848,mat=5)
    C=[coat(-.56,.02,0x4a2a16,1,1.12),coat(-.38,.0,0x8a8480,2,1.02),coat(-.21,.03,0x7a1c1c,3,1.15,fur=False),coat(.21,.0,0x6a4426,4,1.18),coat(.38,.03,0x1e3a30,5,1.05,fur=False),coat(.55,.0,0xd8ccb8,6,1.0)]
    def sn(s):
        s.ell((-.30,H+.115,0),(.56,.055,.33)).ell((.36,H+.115,.02),(.50,.060,.33)); s.ell((0,.0,.30),(1.3,.10,.42)).ell((-.75,.02,.1),(.45,.16,.55)).ell((.80,.02,.05),(.45,.18,.55)); s.ell((0,.02,-.35),(1.0,.22,.30)); s.box((0,.24,.185),(.762,.175,.515),r=.02,sub=True,k=.02,col=0xf4f8ff)
    return join([one(g),snow(sn,1300,.026)]+C)
def curve(pts,n): return spline(pts,n)
def sledge():
    g=Geo(); LQ,IC,SV,GD=0xf2f4f8,0x86b4dc,0xc4d0dc,0xd8b060; import mapbox_earcut as ec
    top=curve([(-1.02,.36),(-1.14,.78),(-1.06,1.22),(-.88,1.27),(-.62,1.02),(-.25,.80),(.20,.72),(.58,.80),(.86,1.06),(1.04,1.40),(1.20,1.50),(1.26,1.36),(1.14,1.26)],52); bot=curve([(1.14,1.26),(1.13,1.0),(1.0,.66),(.72,.42),(.40,.34),(-.30,.33),(-1.02,.36)],26)[1:-1]; O=np.concatenate([top,bot]); T=ec.triangulate_float64(O,np.array([len(O)],np.uint32)).reshape(-1,3)
    for m in (1,-1):
        for s_,xx in ((1,.545),(-1,.500)):
            P=np.stack([np.full(len(O),m*xx),O[:,1],O[:,0]],-1); n=np.array([m*s_,0,0.]); F=T if vnorm(P,T)[:,0].mean()*m*s_>0 else T[:,::-1]; y=np.clip((O[:,1]-.35)/.9,0,1)[:,None]; g.add(P,np.tile(n,(len(O),1)),srgb(LQ)*(y*.55+.45)+srgb(IC)*(1-y)*.55,F,mat=4)
        g.rod(np.stack([np.full(52,m*.522),top[:,1],top[:,0]],-1),.026,n=7,col=SV,mat=5); g.rod(np.stack([np.full(24,m*.522),bot[:,1],bot[:,0]],-1),.024,n=6,col=SV,mat=5)
        # scrollwork: a run of curls, and snowflakes
        for z,y,r,w in ((-.72,.78,.17,1),(-.32,.58,.12,-1),(.08,.55,.11,1),(.48,.60,.13,-1),(.84,.84,.13,1)):
            t=np.linspace(0,1,22); A=t*10.5*w+1.2; rr=r*(1-.86*t); g.rod(np.stack([np.full(22,m*.549),y+np.cos(A)*rr,z+np.sin(A)*rr],-1),.0095*(1.15-.6*t),n=5,col=GD,mat=5,cap=False)
        for z,y in ((-.88,1.02),(-.08,.44),(.98,1.12)):
            for i in range(3): a=i*math.pi/3; d=np.array([0,math.cos(a),math.sin(a)])*.055; g.rod([np.array([m*.550,y,z])-d,np.array([m*.550,y,z])+d],.0055,n=4,col=0xffffff,mat=4)
        rn=curve([(-1.28,.10),(-1.0,.045),(-.2,.035),(.6,.035),(1.05,.09),(1.38,.30),(1.44,.56),(1.30,.70),(1.18,.62)],40); g.rod(np.stack([np.full(40,m*.43),rn[:,1],rn[:,0]],-1),.030,n=7,sq=.75,col=SV,mat=5)
        for z in (-.80,-.05,.62): g.rod([(m*.43,.05,z),(m*.46,.20,z+.03),(m*.50,.36,z-.02)],.020,n=6,col=LQ,mat=4)
        g.lathe([(.0,.0),(.035,.0),(.030,.03),(.055,.05),(.0551,.06)],(m*.522,1.45,1.16),n=8,col=GD,mat=5); g.lathe([(.046,.06),(.052,.13),(.044,.19)],(m*.522,1.45,1.16),n=8,col=(1.,.78,.36),mat=6); g.lathe([(.058,.19),(.050,.21),(.012,.27),(.0,.31)],(m*.522,1.45,1.16),n=8,col=GD,mat=5)
        g.rod([(m*.42,.42,1.05),(m*.42,.62,1.8),(m*.62,.86,2.5),(m*.60,.98,3.0)],.014,n=5,col=0x7a1c20,mat=2)
    I=np.concatenate([curve([(1.12,1.24),(1.10,1.0),(.98,.68),(.70,.44),(.40,.365)],12),curve([(.40,.365),(-.98,.385),(-1.10,.80),(-1.03,1.20),(-.90,1.25)],14)[1:]]); nx=2
    for s_ in (1,-1):
        P=np.array([(x,y+(.0 if s_>0 else -.03),z) for z,y in I for x in (-.51,.51)]); F=[]
        for i in range(len(I)-1): a=i*2; F+=[(a,a+1,a+3),(a,a+3,a+2)]
        F=np.array(F); n=vnorm(P,F); ctr=np.array([0,1.0,0]); F=F if ((n*(ctr-P)).sum(1).mean()>0)==(s_>0) else F[:,::-1]; g.add(P,vnorm(P,F),srgb(0x2c5c9c) if s_>0 else srgb(LQ),F,mat=2 if s_>0 else 4)
    g.rod([(0,.38,1.0),(0,.58,1.7),(0,.78,3.2)],.024,n=7,col=LQ,mat=4); g.rod([(-.62,.62,1.72),(0,.60,1.74),(.62,.62,1.72)],.022,n=7,col=SV,mat=5)
    s=Sculpt(.020,900); s.set(col=0x2a5aa8,mat=2,k=.03); s.box((0,.56,-.80),(.44,.10,.20),r=.05).box((0,.92,-1.0),(.44,.26,.06),r=.05,R=Rm(-8)); s.disp=lambda P:.010*np.maximum(np.cos(P[...,0]*22),np.cos((P[...,1]+P[...,2])*22))
    f=Sculpt(.018,900); f.set(col=0xf4f4f8,mat=1,k=.05,flow=(0,-1,.2)); f.tube([(.30,1.20,-1.02),(.32,.98,-.88),(.30,.72,-.74),(.28,.66,-.58),(.26,.46,-.50)],[.05,.07,.08,.08,.06]).tube([(.14,1.22,-1.02),(.12,.98,-.88),(.12,.72,-.74),(.12,.66,-.56),(.14,.48,-.48)],[.05,.07,.08,.08,.06]); f.disp=lambda P:.016*noise(P,24.)
    def sn(s): s.cap((-.51,1.28,-.92),(.51,1.28,-.92),.030); [s.ell((m*.43,.05,-.9),(.05,.03,.30)) for m in (1,-1)]
    return join([one(g),s.mesh(),f.mesh(),snow(sn,260,.022)])
def brolly():
    g=Geo(); g.rod([(0,-.16,0),(0,.3,0),(0,.80,0),(0,.90,0)],[.0075,.0070,.0065,.003],n=7,col=0x4a2e1a,mat=4); g.rod(curve([(0,-.15,0),(0,-.21,.004),(0,-.245,.030),(0,-.235,.062),(0,-.205,.070)],10),.0115,n=8,col=0xb07a3c,mat=4)
    N=48; a=np.linspace(0,2*math.pi,N,endpoint=False); k=np.abs(np.sin(a*4)); prof=[(.0,.80),(.10,.785),(.22,.743),(.34,.675),(.44,.590),(.484,.538),(.50,.515)]
    for s_ in (1,-1):
        R=[]; C=[]
        for r,y in prof: q=1-.055*k*(r/.5)**1.2; R.append(np.stack([np.sin(a)*r*q,y-(0 if s_>0 else .006)+.020*k*(r/.5)**3-.028*k*(r/.5)*(1-r/.52),np.cos(a)*r*q],-1)); w=np.where(k<.10,.55,1.)[:,None]; c=srgb(0x1d5a70)*w; sn_=np.clip(1.15-r/.24+1.1*(noise(R[-1],9.)-.5),0,1)[:,None] if s_>0 else 0; C.append(c*(1-sn_)+srgb(0xf4f8ff)*sn_ if s_>0 else c*.55)
        C[-1]=np.tile(srgb(0xf0e4c8),(N,1)) if s_>0 else C[-1]; C[-2]=C[-1] if s_>0 else C[-2]; P=np.array(R).reshape(-1,3); F=[]
        for i in range(len(R)-1):
            for j in range(N): A=i*N+j; B_=i*N+(j+1)%N; F+=[(A,A+N,B_+N),(A,B_+N,B_)]
        F=np.array(F); n=vnorm(P,F); F=F if (n[:,1].mean()>0)==(s_>0) else F[:,::-1]; g.add(P,vnorm(P,F),np.concatenate(C),F,mat=2)
    for i in range(8): t=i*math.pi/4; o=np.array([math.sin(t),0,math.cos(t)]); g.rod([o*.02+(0,.55,0),o*.25+(0,.715,0)],.0022,n=3,col=0xb8b8b8,mat=5,cap=False); g.ball(o*.505+(0,.512,0),.0085,n=6,m=4,col=0xd8b060,mat=5)
    return one(g)
def parcels():
    g=Geo(); L=[]
    def box(c,h,col,st,ry,pat=False):
        s=Sculpt(.0085,330); R=Rm(0,ry,0); s.set(col=col,mat=2,k=.01).box(c,h,r=.007,R=R); 
        def p(M): q=(M['P']-np.array(c))@R; M['C'][:]*=(.86+.25*noise(M['P'],60.))[:,None]; 
        s.paint.append(p); L.append(s.mesh()); q=lambda x,y,z:np.array(c)+np.array([x,y,z])@R.T; e=.0035; hx,hy,hz=np.array(h)+e
        for ax in (0,1):
            P=[(0,hy,hz),(0,hy,-hz),(0,-hy,-hz),(0,-hy,hz),(0,hy,hz)] if ax else [(hx,hy,0),(-hx,hy,0),(-hx,-hy,0),(hx,-hy,0),(hx,hy,0)]; g.rod([q(*p_) for p_ in P],.0034,n=4,col=st,mat=2,cap=False)
        for m in (1,-1): t=np.linspace(0,math.pi*2,9); g.rod([q(m*(.018-.018*math.cos(u)),hy+.010+.008*math.sin(u),.010*math.sin(u)) for u in t],.0030,n=4,col=st,mat=2,cap=False); g.rod([q(0,hy+.005,0),q(m*.02,hy+.004,.022),q(m*.026,hy+.001,.044)],.0028,n=4,col=st,mat=2)
    box((0,.055,0),(.125,.055,.085),0xb48a58,0xf4ecd8,6); box((.012,.150,-.004),(.092,.040,.068),0xa81e28,0xf4e2b0,-9); box((-.010,.225,.004),(.060,.035,.050),0xc09a68,0xb02028,18); return join(L+[one(g)])
def robin():
    s=Sculpt(.0036,1500); s.set(col=0x7a6040,mat=1,k=.018,cs=.006,flow=(0,-.3,-1)); s.ell((0,.078,.0),(.040,.043,.055),R=Rm(-28)).ell((0,.128,.030),(.030,.029,.032)); s.ell((0,.084,.030),(.033,.038,.030),col=0xd8501c).ell((0,.122,.046),(.022,.022,.017),col=0xd8501c); s.ell((0,.050,.012),(.031,.026,.034),col=0xf0ece4)
    for m in (1,-1): s.ell((m*.036,.076,-.012),(.012,.026,.048),R=Rm(-24,m*6,0),col=0x5c4630,k=.006)
    s.cap((0,.066,-.044),(0,.050,-.108),.016,.011,col=0x5c4630); m0=s.mesh(); g=Geo(); g.rod([(0,.126,.058),(0,.123,.070),(0,.121,.080)],[.0055,.0035,.0004],n=5,col=0x2a2420,mat=4)
    for m in (1,-1): g.ball((m*.0245,.135,.046),.0056,n=8,m=6,col=0x060404,mat=3); g.rod([(m*.014,.045,.006),(m*.015,.020,.012),(m*.015,.002,.010)],.0021,n=4,col=0x5a3a28); [g.rod([(m*.015,.003,.010),(m*.015+d*.007,.002,.026)],.0016,n=3,col=0x5a3a28) for d in (-1,0,1)]
    return join([m0,one(g)])
def lodge():
    g=Geo(); r=np.random.default_rng(6); Rr,Hh=1.45,1.22
    for i in range(170):
        a=r.uniform(0,6.283); t=r.uniform(0,.88)**1.1; el=t*1.35; o=np.array([math.sin(a)*math.cos(el),math.sin(el),math.cos(a)*math.cos(el)])*np.array([Rr,Hh,Rr]); 
        if o[2]>.75 and abs(o[0])<.50 and o[1]<.90: continue
        n=unit(o/np.array([Rr,Hh,Rr])**2); u=unit(np.cross(n,(0,1,.01))); v=np.cross(u,n); th=r.uniform(-1.1,1.1); d=u*math.sin(th)+v*math.cos(th); l=r.uniform(.45,1.05); w=r.uniform(.022,.052); c=np.array(srgb_([0x6a4a30,0x7e5c3c,0x54402e,0x8a6a4a][i%4])); p=o*r.uniform(.94,1.04); g.rod([p-d*l*.5-n*.02,p+n*.02,p+d*l*.5-n*.03],[w,w*.92,w*.78],n=5,col=[tuple(c),tuple(c*1.1),tuple(c*.95)],mat=0)
        for q_ in (p+d*l*.5-n*.03,): g.ball(q_,(w*.70,w*.70,w*.70),n=5,m=3,col=0xd8b078,mat=0)
    s=Sculpt(.045,900); s.set(col=0x3a2a1e,mat=0,k=.05).ell((0,0,0),(Rr*.93,Hh*.93,Rr*.93)); s.box((0,-1.,0),(3,1.,3),sub=True); base=s.mesh()
    # the way in: a round door with a brass knob, and a window each side with the fire lit behind it
    a=np.linspace(0,2*math.pi,26); g.rod([(math.sin(t)*.36,.40+math.cos(t)*.40,1.30) for t in a],.055,n=7,col=0x7a5432,mat=0,cap=False); P=np.array([(0,.40,1.315)]+[(math.sin(t)*.34,.40+math.cos(t)*.38,1.30) for t in a[:-1]]); F=np.array([(0,i+1,(i+1)%25+1) for i in range(25)]); F=F if vnorm(P,F)[0][2]>0 else F[:,::-1]; g.add(P,np.tile([0,0,1.],(26,1)),srgb(0x2e6a44),F,mat=4)
    for x in (-.17,0,.17): g.rod([(x,.06+abs(x)*.5,1.318),(x,.76-abs(x)*.5,1.318)],.007,n=4,col=0x1c442c,mat=0)
    g.ball((.22,.40,1.335),.026,n=8,m=6,col=0xe0b050,mat=5)
    for m in (1,-1): c=np.array([m*.74,.62,1.06]); q_=Rm(0,m*33,0); R=[c+np.array([math.sin(t)*.155,math.cos(t)*.155,0])@q_.T for t in a[:-1]]; P=np.array([c+np.array([0,0,.01])@q_.T]+R); F=np.array([(0,i+1,(i+1)%25+1) for i in range(25)]); n=np.array([0,0,1.])@q_.T; F=F if vnorm(P,F)[0]@n>0 else F[:,::-1]; g.add(P,np.tile(n,(26,1)),np.array([srgb(0xffd890)*1.5]+[srgb(0xff9a34)*.9]*25),F,mat=6); g.rod(R+[R[0]],.030,n=6,col=0x7a5432,mat=0,cap=False); [g.rod([c+np.array([dx*.15,dy*.15,.012])@q_.T,c-np.array([dx*.15,dy*.15,-.012])@q_.T],.011,n=4,col=0x5a3c22,mat=0) for dx,dy in ((1,0),(0,1))]
    g.rod([(.45,1.0,-.35),(.47,1.45,-.36)],.10,n=10,col=0x4a4a50,mat=5); g.lathe([(.13,1.45),(.14,1.50),(.10,1.50)],(.47,0,-.36),n=10,col=0x5a5a62,mat=5)
    def sn(s): s.ell((-.05,.92,-.12),(1.05,.42,1.02),k=.1).ell((-.55,.62,-.3),(.75,.42,.8),k=.1).ell((.60,.60,-.2),(.70,.40,.9),k=.1); s.ell((0,.0,-.2),(1.95,.20,1.85),k=.12); s.box((0,.3,1.75),(.42,.6,.5),r=.1,sub=True,k=.12,col=0xf4f8ff); s.disp=lambda P:.05*(noise(P,3.4)-.5)
    return join([one(g),base,snow(sn,1500,.045)])
def fir(seed,H=7.,whorls=13,n0=9,n1=4,near=True):
    r=np.random.default_rng(seed); g=Geo(); g.rod([(0,-.2,0),(0,H*.3,0),(0,H*.97,0)],[.15,.10,.012],n=7 if near else 4,col=[(.16,.10,.07)]*3 if False else 0x4a3424,mat=0)
    S_=4 if near else 2; B_=[]
    for w in range(whorls):
        t=w/(whorls-1); y=H*(.13+.85*t**.92); n=int(round(n0+(n1-n0)*t)); L=(H*.30*(1-t)**.85+.22)
        for i in range(n):
            a=(i+.5*(w&1)+r.normal(0,.13))/n*6.283+w*.4; l=L*r.uniform(.82,1.12); o=np.array([math.sin(a),0,math.cos(a)]); sd=np.array([o[2],0,-o[0]]); up=.30+.55*t; droop=.62-.25*t; W=l*.40+.10; Ps=[];Ns=[];Cs=[];Fs=[]; yy=y+r.normal(0,.05)
            sn=r.uniform(.55,1.)
            for j in range(S_+1):
                u=j/S_; p=o*(l*u*(1-.10*u))+np.array([0,yy+l*(up*u-droop*u*u*1.35)-.0,0]); wd=W*min(1,(.35+u*2.2))*(1-.72*max(0,u-.35)/.65)
                for k in (-1,0,1): Ps.append(p+sd*k*wd-np.array([0,abs(k)*wd*.42,0])); Ns.append(unit(np.array([0,1.05,0])+o*.45+sd*k*.45)); Cs.append((sn,.25+.75*u,r.uniform(.8,1.1) if False else .9)); Fs.append((u,k,l))
            F=[]
            for j in range(S_):
                for k in (0,1): A=j*3+k; F+=[(A,A+4,A+1),(A,A+3,A+4)]
            Ps=np.array(Ps); g.add(Ps,np.array(Ns),np.array(Cs),F,mat=7,ao=np.clip(.35+.65*np.linalg.norm(Ps[:,[0,2]],axis=1)/max(L,.3),0,1)); g.FL[-1]=np.array(Fs)
            if near and i%2==w%2 and l>.5: B_.append((o*(l*.62)+np.array([0,yy+l*(up*.62-droop*.62*.62*1.35)+.015,0]),o,sd,l*.17))
    for p,o,sd,s in B_:      # (snow lying in lumps along the boughs)
        c=np.array([0,1,0]); P=[p+c*s*.42]; m=6
        for i in range(m): a=i/m*6.283; P.append(p+o*math.cos(a)*s*1.45+sd*math.sin(a)*s*.85-c*s*(.22+.18*abs(math.sin(a)))-np.array([0,math.cos(a)*s*.25,0]))
        F=np.array([(0,i+1,(i+1)%m+1) for i in range(m)]); P=np.array(P); F=F if vnorm(P,F)[0][1]>0 else F[:,::-1]; g.add(P,vnorm(P,F)*.6+np.array([0,.5,0]),srgb(0xf4f8ff),F,mat=8,ao=np.array([1.]+[.75]*m))
    return one(g)
def fir0(seed=4,H=7.2,whorls=12,n0=8,n1=4):
    # (one to stand beside: every bough has twigs of its own, both sides, and the snow lies along them)
    r=np.random.default_rng(seed); g=Geo(); g.rod([(0,-.2,0),(.02,H*.3,0),(0,H*.97,0)],[.16,.11,.012],n=9,col=0x4a3424,mat=0); U=np.array([0,1.,0])
    def strip(p0,d,l,w,segs,sn,A,drp,up,lk):      # a flat spray: needles both sides of a stalk (the needles themselves are drawn: wood_look.js)
        sd=unit(np.cross(U,d)); Ps=[];Ns=[];Cs=[];Fs=[]
        for j in range(segs+1):
            u=j/segs; p=p0+d*l*u+U*(l*(up*u-drp*u*u)); wd=w*min(1.,.5+u*2.2)*(1-.82*max(0.,u-.5)/.5)
            for k in (-1,0,1): Ps.append(p+sd*k*wd-U*abs(k)*wd*.38); Ns.append(unit(U*1.0+d*.35+sd*k*.55)); Cs.append((sn,.4+.6*u,.9)); Fs.append((u,k,lk))
        F=[]
        for j in range(segs):
            for k in (0,1): a=j*3+k; F+=[(a,a+4,a+1),(a,a+3,a+4)]
        g.add(np.array(Ps),np.array(Ns),np.array(Cs),F,mat=7,ao=np.clip(np.array(A(Ps)),0,1)); g.FL[-1]=np.array(Fs)
    def lump(p,d,s,q):      # snow lying along a twig: a soft long heap
        sd=unit(np.cross(U,d)); P=[p+U*s*.42]; m=6
        for rr,h in ((.58,.27),(1.,-.16)):
            for i in range(m): a=(i+.5*(rr>.9))/m*6.283; P.append(p+d*math.cos(a)*s*q*rr+sd*math.sin(a)*s*.72*rr+U*s*(h-.10*rr*math.cos(a))*r.uniform(.85,1.12))
        F=[(0,i+1,(i+1)%m+1) for i in range(m)]
        for i in range(m): a,b,c,e=i+1,(i+1)%m+1,i+1+m,(i+1)%m+1+m; F+=[(a,c,b),(b,c,e)]
        P=np.array(P); F=np.array(F); n=vnorm(P,F); F=F if n[0][1]>0 else F[:,::-1]; g.add(P,vnorm(P,F),srgb(0xf4f8ff),F,mat=8,ao=np.array([1.]+[.95]*m+[.66]*m))
    for w in range(whorls):
        t=w/(whorls-1); y=H*(.115+.865*t**.92); n=int(round(n0+(n1-n0)*t)); L=(H*.29*(1-t)**.85+.20)
        for i in range(n):
            a=(i+.5*(w&1)+r.normal(0,.13))/n*6.283+w*.4; l=L*r.uniform(.82,1.12); o=np.array([math.sin(a),0,math.cos(a)]); sd=np.array([o[2],0,-o[0]]); up=.30+.55*t; drp=(.62-.25*t)*1.2; p0=np.array([0,y+r.normal(0,.05),0]); sn=r.uniform(.45,1.); A=lambda P:.30+.72*np.linalg.norm(np.array(P)[:,[0,2]],axis=1)/max(L,.3)
            strip(p0,o,l,.10+.045*l,4,sn,A,drp,up,min(4,l*3)); N=4 if l>1.1 else 3 if l>.55 else 2
            for j in range(N):
                u=.22+.62*j/max(1,N-1) if N>2 else .35+.35*j
                for m in (-1,1):
                    v=min(.95,u+m*.045+r.normal(0,.02)); q=p0+o*l*v+U*l*(up*v-drp*v*v); th=math.radians(r.uniform(44,60)); d=unit(o*math.cos(th)+sd*m*math.sin(th)+U*(up*.45-drp*v*.9)); tl=l*(.52*(1-v)+.17)*r.uniform(.85,1.15); strip(q,d,tl,.075+.085*tl,2,min(1,sn*r.uniform(.8,1.15)),A,.24,.02,min(4,tl*4))
                    if tl>.24 and r.random()<.30*sn+.08: lump(q+d*tl*.52+U*(tl*(.01-.065)+.012),d,.045+.10*tl,r.uniform(1.6,2.3))
            if l>.4 and r.random()<.8: v=.62; lump(p0+o*l*v+U*(l*(up*v-drp*v*v)+.015),unit(o+U*(up-2*drp*v)),.05+.055*l,r.uniform(1.6,2.2))
    return one(g)
ALL=dict(lamp=lamp,wardrobe=wardrobe,sledge=sledge,brolly=brolly,parcels=parcels,robin=robin,lodge=lodge,fir0=fir0,fir1=lambda:fir(1),fir2=lambda:fir(2,8.4,15,9,4),far1=lambda:fir(3,7.5,8,6,3,False))
if __name__=='__main__':
    import sys; I=[]
    for n,(e,a,f) in dict(lamp=((2.2,2.6,4.2),(0,1.55,0),40),wardrobe=((1.2,1.6,4.6),(0,1.15,0),36),sledge=((3.2,1.8,3.0),(0,.75,.6),36),brolly=((.9,.9,1.5),(0,.35,0),36),parcels=((.4,.5,.7),(0,.12,0),30),robin=((.25,.2,.35),(0,.09,0),25),lodge=((1.2,1.4,5.),(0,.55,0),32),fir0=((2,2.0,7.),(0,2.6,0),50),fir1=((2,2.4,10.),(0,3.4,0),44)).items():
        if len(sys.argv)>1 and n not in sys.argv[1:]: continue
        M=ALL[n](); print(n,info(M)); I.append(shot(M,e,a,f,430,480))
    k=4; I=[np.concatenate(I[i:i+k]+[np.zeros_like(I[0])]*(k-len(I[i:i+k])),1) for i in range(0,len(I),k)]; from PIL import Image; Image.fromarray(np.concatenate(I,0)).save(HERE+'/props.jpg',quality=92)
