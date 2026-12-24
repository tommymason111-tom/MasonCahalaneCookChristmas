from kit import *
B=[('hips',-1,(0,1.0,-.42)),('chest',0,(0,1.0,.15)),('neck',1,(0,1.10,.42)),('head',2,(0,1.42,.70)),('jaw',3,(0,1.385,.76)),('earL',3,(.075,1.475,.655)),('earR',3,(-.075,1.475,.655))]
for q,x in (('L',.13),('R',-.13)): i=len(B); B+=[('fu'+q,1,(x,.98,.33)),('fl'+q,i,(x*.92,.60,.34)),('fp'+q,i+1,(x*.92,.24,.34))]
for q,x in (('L',.13),('R',-.13)): i=len(B); B+=[('hu'+q,0,(x,.94,-.42)),('hl'+q,i,(x,.66,-.33)),('hp'+q,i+1,(x*.95,.42,-.56))]
i=len(B); B+=[('tail',0,(0,1.10,-.66)),('eyeL',3,(.058,1.452,.752)),('eyeR',3,(-.058,1.452,.752)),('lidL',3,(.058,1.452,.752)),('lidR',3,(-.058,1.452,.752))]
b={n:i for i,(n,_,_) in enumerate(B)}; W1,W2,GR=0xf0eeea,0xffffff,0x8d8a88
def build(q=1.):
    both=((1,'L'),(-1,'R')); s=Sculpt(.0098,int(5600*q),'body'); s.set(col=W1,mat=1,k=.06,bone=b['chest'],bs=.05,cs=.03,flow=(0,-.35,-1))
    s.ell((0,.99,.20),(.165,.215,.31)).ell((0,.975,-.08),(.160,.195,.33),bone=b['hips']).ell((0,1.01,-.42),(.150,.175,.235),bone=b['hips']); s.cap((0,1.06,.34),(0,1.36,.60),.125,.078,bone=b['neck'],flow=(0,-1,-.3)); s.cap((0,.94,.38),(0,1.16,.50),.10,.09,bone=b['neck'],flow=(0,-1,0),col=W2)
    for m,x in both:
        s.ell((m*.105,.96,.31),(.062,.18,.115),flow=(0,-1,-.2)); s.cap((m*.125,.88,.33),(m*.120,.60,.34),.062,.036,bone=b['fu'+x],k=.04,flow=(0,-1,0)); s.cap((m*.120,.60,.34),(m*.120,.24,.34),.037,.028,bone=b['fl'+x],k=.02,flow=(0,-1,0)); s.cap((m*.120,.24,.34),(m*.120,.11,.375),.029,.026,bone=b['fp'+x],k=.015,bs=.02,flow=(0,-1,0))
        s.ell((m*.105,.90,-.42),(.070,.19,.165),bone=b['hu'+x],flow=(0,-1,0)); s.cap((m*.122,.82,-.38),(m*.130,.66,-.33),.090,.055,bone=b['hu'+x],k=.04,flow=(0,-1,0)); s.cap((m*.130,.66,-.335),(m*.124,.42,-.555),.048,.032,bone=b['hl'+x],k=.02,flow=(0,-1,-.6)); s.cap((m*.124,.42,-.56),(m*.122,.11,-.50),.032,.026,bone=b['hp'+x],k=.015,bs=.02,flow=(0,-1,0))
        for z0,bn in ((.385,'fp'),(-.490,'hp')):
            for d in (-1,1): s.cap((m*.121+d*.015,.085,z0),(m*.121+d*.018,.026,z0+.030),.0230,.0260,bone=b[bn+x],k=.006,bs=.008,col=0x2a2624,mat=4,cs=.004)
    s.box((0,-.05,0),(.5,.052,1.),r=.001,sub=True,k=.003)
    def pb(M): P,N,C=M['P'],M['N'],M['C']; f=M['M']==1; t=np.clip(N[:,1]*1.2-.1,0,1)*(P[:,1]>.9)*(P[:,2]<.42); l=np.clip((.62-P[:,1])*2.6,0,1); u=np.clip(t*.30+l*.42,0,1)*f; C[:]=C*(1-u[:,None])+srgb(0x8c8682)*u[:,None]; C[:]*=(.88+.2*noise(P,10.))[:,None]
    s.paint.append(pb); body=s.mesh()
    h=Sculpt(.0048,int(4200*q),'head'); h.set(col=W1,mat=1,k=.03,bone=b['head'],bs=.018,cs=.010,flow=(0,.3,-1)); h.ell((0,1.445,.690),(.072,.078,.095)).cap((0,1.26,.52),(0,1.41,.66),.080,.070,bone=b['neck'],bs=.05); h.cap((0,1.455,.74),(0,1.372,.915),.056,.041); h.ell((0,1.360,.925),(.041,.035,.038),k=.02,col=0xd8d2cc); h.cap((0,1.385,.74),(0,1.338,.890),.040,.026,bone=b['jaw'],k=.025)
    for m,x in both:
        h.cap((m*.030,1.492,.735),(m*.060,1.482,.715),.015,.014,k=.02); h.ell((m*.058,1.452,.755),(.022,.021,.024),sub=True,k=.008,col=0x3a2c26,cs=.004,mat=0); h.ell((m*.024,1.375,.948),(.016,.013,.016),k=.012,col=0x9a8c88); h.ell((m*.0235,1.376,.963),(.0075,.0060,.009),sub=True,k=.004,col=0x140c0c,cs=.003,mat=0)
        R=Rm(10,m*-10,m*-52); h.ell((m*.118,1.497,.640),(.020,.058,.013),R=R,bone=b['ear'+x],k=.014,bs=.010,col=0xd8d4d0); h.ell((m*.119,1.497,.650),(.013,.046,.010),R=R,sub=True,bone=b['ear'+x],k=.006,col=0xd8a8a0,cs=.004)
    h.ell((0,1.385,.958),(.017,.011,.010),k=.010,col=0x2c2322,mat=3,cs=.005); h.tube([(-.030,1.352,.90),(0,1.348,.955),(.030,1.352,.90)],.0030,sub=True,k=.004,col=0x2a1a18,cs=.003,mat=0)
    h.paint.append(lambda M:M['C'].__imul__((.90+.16*noise(M['P'],26.))[:,None])); head=h.mesh(); e=Geo(); rng=np.random.default_rng(3)
    for m,x in both:
        z=unit((m*.75,.0,.8)); c=(m*.058,1.452,.752); e.eye(c,.0215,z,0x3a2212,b['eye'+x],pupil=.75,size=1.45,white=0x8a7060,rim=0x0c0806); e.lid(c,.0226,z,0xd8d0c8,b['lid'+x]); e.lid(c,.0225,unit(z+np.array([0,-.12,0])),0xc8c0b8,b['head'],up=-1,cover=.8); e.P[-1]=e.P[-1]+np.array([0,-.0055,0])
        # antlers: the main beam sweeping back and up, tines off it
        M_=spline([(m*.030,1.505,.690),(m*.075,1.590,.640),(m*.165,1.700,.560),(m*.215,1.850,.575),(m*.205,1.980,.660)],16); r=np.interp(np.arange(16),[0,3,15],[.0165,.0135,.0055])*(1+.06*np.cos(np.arange(16)*2.3)); A=lambda t:[tuple((np.array([.80,.72,.60])*(1-u)+np.array([.97,.95,.90])*u)) for u in t]; e.rod(M_,r,n=7,col=A(np.linspace(0,1,16)),bone=b['head'],mat=4)
        for i,d,l in ((1,(m*.05,.25,1),.15),(2,(m*.15,.55,1),.13),(6,(m*.5,.8,-.6),.12),(9,(m*.3,1,.9),.15),(12,(m*.9,.9,.2),.12),(13,(-m*.3,1,.2),.12)): d=unit(d); p=M_[i]; e.rod([p,p+d*l*.45,p+d*l*.8+np.array([0,l*.10,0]),p+d*l+np.array([0,l*.24,0])],[r[i]*.85,r[i]*.68,.0055,.0016],n=5,col=A((.3,.6,.9,1)),bone=b['head'],mat=4,cap=False)
    # the ruff hanging off his throat and chest, and the tail
    V,N=body['P'],body['N']; T=[]
    for i in rng.permutation(np.where((V[:,1]>.84)&(V[:,1]<1.40)&(V[:,2]>.30)&(N[:,2]>-.25)&(np.abs(V[:,0])<.14)&(body['M']==1))[0]):
        if T and np.min(np.linalg.norm(np.array(T)-V[i],axis=1))<.044: continue
        T.append(V[i]); p,n=V[i],N[i]; f=rng.uniform(.88,1.05); fr=max(0,n[2]); e.tuft(p-n*.012,unit(n*.30+np.array([0,-1,-.1])),(.085+.085*fr)*rng.uniform(.8,1.25),.0215,1,1,bone=int(body['W'][i].argmax()),bend=(0,-1,.0),k=.25,sn=n,n=4,flat=.55,rings=(0,.42,1),ao0=.75); u=np.array([0,.42,1])[:,None]; e.C[-1]=np.repeat((srgb(0xc4c0bc)*(1-u)+srgb(0xffffff)*u)*f,4,0)
    for i in range(16): a=i*2.4; e.tuft((math.sin(a)*.016,1.095+math.cos(a)*.016,-.635),(math.sin(a)*.4,-.35+math.cos(a)*.35,-1),.13,.018,0xb8b4b0,0xffffff,bone=b['tail'],bend=(0,-.8,0),k=.5,sn=(math.sin(a),math.cos(a),0),n=4)
    # harness: a red collar and girth with gold bells, a saddle-cloth, the bridle
    def band(c,R,rx,ry,w,t,col,bn,n=30,mat=2):
        a=np.linspace(0,2*math.pi,n,endpoint=False); R=np.asarray(R); q_=[]
        for z_,k_ in ((-w,0),(-w*.9,t),(w*.9,t),(w,0)): q_.append(np.array(c)+(np.stack([np.sin(a)*(rx+k_),np.cos(a)*(ry+k_),np.full(n,z_)],-1))@R.T)
        F_=np.array(q_); e.ringed(F_,srgb(col),bone=b[bn],mat=mat); s0=e.N[-1]; o=unit(((np.concatenate(q_)-np.array(c))@R*np.array([1,1,.0]))@R.T); e.N[-1]=unit(s0*.35+o); return lambda A,off=0:np.array(c)+np.array([math.sin(A)*(rx+t+off),math.cos(A)*(ry+t+off),0])@R.T
    f=band((0,1.075,.405),Rm(-38),.140,.178,.024,.012,0xa81624,'neck'); 
    for i in range(9): a=math.pi+(i-4)*.42; e.ball(f(a,.012),.0165,n=8,m=6,col=0xe0ac3c,bone=b['neck'],mat=5)
    g=band((0,.985,.02),Rm(0),.168,.206,.022,.010,0xa81624,'chest')
    c=Sculpt(.0098,int(900*q),'cloth'); c.set(col=0x24508c,mat=2,k=.05,bone=b['chest'],bs=.06); c.ell((0,.99,.20),(.177,.227,.322)).ell((0,.975,-.08),(.172,.207,.342),bone=b['hips']); c.fn(lambda P:-np.minimum(np.minimum(.135-np.abs(P[...,2]-.05),P[...,1]-(.955+.03*np.cos(P[...,2]*46))),9.)*-1.,(-9,-9,-9),(9,9,9),sub=True,k=.004,col=0xe0ac3c,cs=.006)
    def pc(M): P,C=M['P'],M['C']; d=np.minimum(.135-np.abs(P[:,2]-.05),P[:,1]-(.955+.03*np.cos(P[:,2]*46))); t=(d<.016); C[:]=np.where(t[:,None],srgb(0xe0ac3c),C); M['M'][t]=5
    c.paint.append(pc); cl=c.mesh()
    for y,z_,r_ in ((1.392,.850,.056),(1.455,.70,.083)): a=np.linspace(0,2*math.pi,16,endpoint=False); R=Rm(28 if r_<.06 else 5); e.rod(np.array([np.array([0,y,z_])+np.array([math.sin(t)*r_*.95,math.cos(t)*r_*(1.02 if r_<.06 else 1.12),0])@R.T for t in np.linspace(0,2*math.pi,20)]),.0055,n=5,col=0xa81624,bone=b['head'],mat=2,cap=False)
    for m,_ in both: e.rod([(m*.054,1.395,.853),(m*.074,1.430,.78),(m*.082,1.455,.70)],.0045,n=4,col=0xa81624,bone=b['head'],mat=2); e.ball((m*.082,1.455,.70),.011,n=8,m=5,col=0xe0ac3c,bone=b['head'],mat=5)
    return join([body,head,cl,e.mesh(len(B))])
if __name__=='__main__':
    from folk import eyelids
    M=build(); eyelids(M,B,.85); print(info(M)); sheet('deer',[shot(M,(2.6,1.6,2.9),(0,1.0,.05),32,620,600),shot(M,(.75,1.55,2.15),(0,1.50,.72),21,520,600),shot(M,(-3.2,1.4,-1.6),(0,1.0,0),32,560,600)])
