from folk import *
HD=(0,1.450,.016); K=1.06
B=[('hips',-1,(0,.80,0)),('chest',0,(0,.98,0)),('neck',1,(0,1.27,-.01)),('head',2,(0,1.375,0)),('jaw',3,(0,HD[1]-.045,.02)),('earL',3,(.072,HD[1]+.012,-.005)),('earR',3,(-.072,HD[1]+.012,-.005))]
for s_,x in (('L',1),('R',-1)): i=len(B); B+=[('ua'+s_,1,(x*.155,1.205,-.005)),('fa'+s_,i,(x*.225,.985,-.015)),('ha'+s_,i+1,(x*.262,.785,.045))]
for s_,x in (('L',1),('R',-1)): i=len(B); B+=[('th'+s_,0,(x*.075,.80,0)),('sh'+s_,i,(x*.095,.50,.075)),('ft'+s_,i+1,(x*.095,.255,-.105)),('ho'+s_,i+2,(x*.095,.075,-.01))]
for n,p,c in (('eyeL',3,1),('eyeR',3,-1),('lidL',3,1),('lidR',3,-1)): B.append((n,p,(c*.0325*K,HD[1],HD[2]+.0735*K)))
B+=[('tail',0,(0,.86,-.09))]; b={n:i for i,(n,_,_) in enumerate(B)}
SK,FUR,HAIR=0xe2a27c,0x6e4224,0x5a2e16
def build(q=1.):
    both=((1,'L'),(-1,'R')); s=Sculpt(.0068,int(6000*q),'body'); s.set(col=SK,mat=0,k=.05,bone=b['chest'],bs=.03,cs=.012)
    s.ell((0,1.13,-.005),(.130,.135,.090)).ell((0,1.175,-.01),(.150,.075,.080)).ell((0,.95,.0),(.105,.13,.080),bone=b['hips']); s.ell((0,.815,-.004),(.118,.095,.098),bone=b['hips'],col=FUR,mat=1); s.cap((0,1.24,-.012),(0,1.39,.002),.048,.042,bone=b['neck'],k=.04)
    for m,x in both:
        s.ell((m*.142,1.205,-.008),(.044,.044,.044),bone=b['ua'+x]); s.cap((m*.155,1.205,-.006),(m*.225,.985,-.015),.037,.031,bone=b['ua'+x],k=.03); s.cap((m*.225,.985,-.015),(m*.262,.785,.045),.031,.021,bone=b['fa'+x],k=.02); s.ell((m*.236,.93,.0),(.029,.055,.031),bone=b['fa'+x],k=.02)
        s.cap((m*.262,.795,.042),(m*.264,.775,.048),.023,.024,bone=b['ha'+x],bs=.01,k=.012); s.set(bone=b['ha'+x],bs=.008); hand(s,(m*.264,.782,.046),(m*.05,-1,.18),(-m*1,0,.15),b,m,k=.98,curl=.42); s.set(bone=b['chest'],bs=.03)
        g=dict(col=FUR,mat=1,k=.04,flow=(0,-1,0)); s.cap((m*.070,.80,-.0),(m*.092,.52,.070),.080,.052,bone=b['th'+x],**g); s.cap((m*.095,.51,.072),(m*.095,.27,-.098),.050,.030,bone=b['sh'+x],**{**g,'k':.03}); s.cap((m*.095,.26,-.103),(m*.095,.095,-.02),.030,.028,bone=b['ft'+x],**{**g,'k':.02}); s.ell((m*.095,.105,-.015),(.040,.040,.042),bone=b['ft'+x],**{**g,'k':.02})
        for d in (-1,1): s.cap((m*.095+d*.017,.058,-.004),(m*.095+d*.017,.016,.030),.022,.024,bone=b['ho'+x],col=0x17110d,mat=4,k=.006,cs=.003,bs=.006)
        s.box((m*.095,-.02,.03),(.08,.02,.12),r=.001,sub=True,k=.002,col=0x17110d)
    def pb(M):
        P,C=M['P'],M['C']; f=np.clip((1.-abs(P[:,0])/.06),0,1)*np.exp(-((P[:,1]-1.10)/.07)**2)*(P[:,2]>.05); C[:]=C*(1-.35*f[:,None])+srgb(HAIR)*.35*f[:,None]; C[:]*=(.93+.14*noise(P,30.))[:,None]; u=(M['M']==1); d=np.clip((.55-P[:,1])*1.6,0,1)*u; C[:]*=(1-.35*d)[:,None]
    s.paint.append(pb); body=s.mesh()
    h=Sculpt(.0030,int(8200*q),'head'); Q=face(h,HD,b,SK,0xb8604e,K,jaw=.94,nose=1.16,cheek=1.2,smile=.0062,lipk=.72,mouth=1.05)
    h.cap((0,1.30,-.008),(0,1.39,.002),.044,.042,bone=b['neck'],k=.03,bs=.02)
    for m,x in both:
        R=Rm(m*0,m*18,m*(-14)); h.ell(Q(m*.118,.004,-.012),np.array([.056,.0235,.0115])*K,R=R,bone=b['ear'+x],bs=.010,k=.012,col=0xd8966e); h.cap(Q(m*.066,.012,-.004),Q(m*.092,.010,-.006),.012,.013,bone=b['ear'+x],bs=.010,k=.014); h.ell(Q(m*.119,.004,.0005),np.array([.044,.0150,.0085])*K,R=R,sub=True,bone=b['ear'+x],k=.006,col=0xc87060,cs=.004)
    rng=np.random.default_rng(2)
    # (his hair: a mop of soft curls over a cap of it)
    h.set(col=HAIR,mat=1,k=.010,bone=b['head'],cs=.0028,flow=(.3,-1,.2)); h.fn(lambda P,c=np.array(Q(0,.048,-.020)),r=np.array([.084,.090,.101])*K:np.maximum((lambda k0,k1:k0*(k0-1)/np.maximum(k1,1e-9))(np.linalg.norm((P-c)/r,axis=-1),np.linalg.norm((P-c)/(r*r),axis=-1)),-(P-c)@unit((0,.72,-.69))-.002),Q(-.09,-.06,-.13),Q(.09,.15,.09))
    CU=[]
    for i in range(66):
        a=i*2.39996; t=math.sqrt((i+.5)/66); T=t*1.74; v=np.array([math.sin(a)*math.sin(T),math.cos(T),math.cos(a)*math.sin(T)]); v=Rm(-16)@v
        if v[2]>.45 and v[1]<.50-.12*abs(v[0]): continue
        CU.append((np.array(Q(0,.046,-.018))+v*np.array([.082,.088,.099])*K,v,rng.uniform(.85,1.2)))
    for m,x in both:
        for j in range(5): CU.append((np.array(Q(m*(.0735-.0045*j),.016-.017*j,.012+.0080*j)),np.array([m,-.1,.35+.1*j]),.62-.03*j))
    for c,v,k_ in CU: h.ell(c,np.array([.0165]*3)*k_,k=.008,bone=b['head'])
    def ph(M):
        P,N,C=M['P'],M['N'],M['C']; sk=(M['M']==0); L=(P-np.array(HD))/K; x=np.abs(L[:,0]); bl=np.exp(-(((x-.040)/.020)**2+((L[:,1]+.030)/.018)**2+((L[:,2]-.07)/.04)**2))+.9*np.exp(-((x/.013)**2+((L[:,1]+.032)/.012)**2+((L[:,2]-.108)/.012)**2)); C[:]=np.where(sk[:,None],C*(1-.42*bl[:,None])+srgb(0xd8604a)*.42*bl[:,None],C); st=np.exp(-((L[:,1]+.092)/.022)**2)*(L[:,2]>.0)*np.exp(-(x/.05)**2); C[:]=np.where(sk[:,None],C*(1-.22*st[:,None])+srgb(0x7a4a30)*.22*st[:,None],C); fr=noise(P,900.)*(noise(P,420.,(3,1,2))>.60); m=np.exp(-((L[:,1]+.022)/.02)**2)*(L[:,2]>.05)*(x<.055); C[:]=np.where(sk[:,None],C*(1-.38*(fr*m)[:,None]),C); C[:]*=(.95+.10*noise(P,60.))[:,None]
        c=M['M']==1; s_=noise(P,150.,(1,2,3)); C[:]=np.where(c[:,None],C*(.75+.6*s_[:,None]),C)
    h.paint.append(ph); head=h.mesh(); e=Geo(); eyes(e,Q,K,b,0x8a5a22,0xd89470,0x2a1408,HAIR,browk=2.3,lashl=.38,browh=1.22,lashes=0); mouthline(h,e,b,K,.0014)
    for i,(c,v,k_) in enumerate(CU):
        v=unit(v); x_=unit(np.cross(v,(0,1,.01))); y_=np.cross(v,x_); w=1 if i%2 else -1; t=np.linspace(0,1,10); A=t*8.2*w+i*1.7; rr=.0200*k_*(1-.80*t); P=c+v*(.0090+.0110*t)[:,None]*k_+(np.cos(A)*rr)[:,None]*x_+(np.sin(A)*rr)[:,None]*y_; f=rng.uniform(.8,1.2); e.rod(P,.0072*k_*(1-.45*t),n=4,col=[tuple(np.clip(np.array(srgb_(0x5a2e16))*(1-u)+np.array(srgb_(0x9a5a30))*u,0,1)*f) for u in t],bone=b['head'],mat=1,cap=False,ao=.55+.45*t); T_=np.gradient(P,axis=0); e.FL[-1]=np.repeat(unit(T_),4,0)
    # horns: ridged, curling back; the little beard; sideburns
    for m,x in both:
        P=spline([Q(m*.034,.112,.038),Q(m*.046,.158,.034),Q(m*.062,.188,.004),Q(m*.076,.192,-.032),Q(m*.084,.176,-.060)],26); r=np.interp(np.arange(26),[0,8,18,25],[.0165,.0135,.0085,.0022]); r=r*(1+.10*np.cos(np.arange(26)*2.1)*np.linspace(1,.3,26)); e.rod(P,r,n=10,col=[tuple((np.array([0x8a,0x70,0x50])*(1-t)+np.array([0x3a,0x2c,0x22])*t)/255*(.80+.2*math.cos(i*2.1))) for i,t in enumerate(np.linspace(0,1,26))],bone=b['head'],mat=4)
    for i in range(26):
        a=(i/25-.5)*2.2; r=.55+.45*(i%3)/2; e.tuft(Q(math.sin(a)*.022*r,-.094+.010*abs(a)-.008*(1-r),.066+.017*math.cos(a)*r),(math.sin(a)*.35,-.95,.45),.052*(1.15-.35*abs(a))*rng.uniform(.8,1.2),.0062,HAIR,0x9a5c30,bone=b['jaw'],bend=(0,-.4,.55),k=.45,sn=unit((math.sin(a),.1,math.cos(a))),n=4,ao0=.75)
    # shaggy legs, and a scut of a tail
    T=[]; V,N=body['P'],body['N']; ok=np.where((V[:,1]<.86)&(V[:,1]>.10)&(body['M']==1))[0]
    for i in rng.permutation(ok):
        gap=.030 if V[i][1]<.35 else .038
        if T and np.min(np.linalg.norm(np.array(T)-V[i],axis=1))<gap: continue
        T.append(V[i]); p,n=V[i],N[i]; lo=p[1]<.32; W=body['W'][i]; l=(.055 if p[1]>.30 and p[1]<.52 else .062 if lo else .070)*rng.uniform(.75,1.3); u=np.array([0,.35,.7,1])[:,None]; f=rng.uniform(.75,1.25); e.tuft(p-n*.008,unit(n*.30+np.array([0,-1,0])),l,.0165,1,1,bone=int(W.argmax()),bend=(rng.normal(0,.15),-1,-.1),k=.25,sn=n,n=4,flat=.55,rings=(0,.42,1)); u=np.array([0,.42,1])[:,None]; e.C[-1]=np.repeat((srgb(0x54301a)*(1-u)+srgb(0xa06a3c)*u)*f*(.8 if lo else 1),4,0)
    for i in range(18): a=i*2.4; e.tuft((math.sin(a)*.012,.86+math.cos(a)*.012,-.092),(math.sin(a)*.35,.55+math.cos(a)*.3,-1),.10,.014,0x54301a,0xb88050,bone=b['tail'],bend=(0,-.6,-.2),k=.4,sn=(math.sin(a),math.cos(a),0))
    # the waistcoat (moss-green tweed, brass buttons, a watch chain), open at the neck
    w=Sculpt(.0060,int(3000*q),'waistcoat'); w.set(col=0x3c5a30,mat=2,k=.05,bone=b['chest'],bs=.03,cs=.01); w.ell((0,1.125,-.003),(.144,.140,.103)).ell((0,1.185,-.008),(.148,.066,.090)).ell((0,.965,.003),(.122,.135,.097),bone=b['hips']); 
    w.box((0,1.33,.0),(.4,.08,.4),r=.01,sub=True,k=.012,col=0x2a4022); w.box((0,.80,.0),(.4,.085,.4),r=.01,R=Rm(6),sub=True,k=.010,col=0x2a4022)
    w.fn(lambda P:np.maximum(np.abs(P[...,0])-np.clip((P[...,1]-1.045)*.36,-.01,.2),.0-P[...,2]),(-.1,1.03,0),(.1,1.32,.2),sub=True,k=.008,col=0x2a4022)
    for m,x in both: w.cap((m*.150,1.16,-.006),(m*.30,1.14,-.006),.062,.10,sub=True,k=.012,col=0x2a4022)
    def pw(M):
        P,C=M['P'],M['C']; a=(np.abs(((P[:,0]*1.0+P[:,2]*.6)*28)%1-.5)<.055)|(np.abs((P[:,1]*28)%1-.5)<.055); C[:]=np.where(a[:,None],C*.72+srgb(0xc8903a)*.12,C); C[:]*=(.8+.4*noise(P,340.))[:,None]; f=(np.abs(P[:,0])<.0035)&(P[:,2]>.05); C[:]=np.where(f[:,None],C*.45,C)
    w.paint.append(pw); wc=w.mesh()
    for i in range(4): y=1.03-.045*i; e.ball((.013,y,.0985+.006*(i in(0,1,2))-.003*(i==3)),(.0085,.0085,.0045),n=9,m=5,col=0xd8a640,bone=b['chest'] if i<2 else b['hips'],mat=5)
    e.rod(spline([(.013,.985,.105),(.045,.955,.103),(.080,.972,.085)],9),.0022,n=4,col=0xe0b450,bone=b['hips'],mat=5)
    # the scarf: long, striped, knitted; round his neck and down his front, with a fringe
    a=np.linspace(-.5,2*math.pi*1.05,40); P=np.stack([np.sin(a)*.078,1.262+.012*np.linspace(0,1,40)-.012*np.cos(a),np.cos(a)*.070-.004],-1); col=[0xb81e24 if (i//3)%4 else 0xf0e2c4 for i in range(40)]; e.rod(P,.0250*(1+.05*np.cos(np.arange(40)*1.9)),n=9,sq=1.2,col=[srgb_(c) for c in col],bone=b['neck'],mat=2)
    for bk,x0,L in ((0,.030,.36),(1,-.055,.30)):
        n=26; t=np.linspace(0,1,n); fz=np.minimum(t*2.6,1.57); P=np.stack([x0+.022*np.sin(t*3)*(1-bk),1.262-L*t,(.074+.034*np.sin(fz)-.010*t) if not bk else (-.060-.046*np.sin(fz)+.012*t)],-1); R=[]
        for i in range(n): w_=.034*(1+.04*math.cos(i*1.9)); y=.0085; ang=np.linspace(0,2*math.pi,10,endpoint=False); R.append(P[i]+np.stack([np.cos(ang)*w_,np.zeros(10),np.sin(ang)*y],-1))
        e.ringed(R,np.array([srgb(0xb81e24 if (i//3)%4 else 0xf0e2c4) for i in range(n)]),bone=b['chest'],mat=2,cap0=True,cap1=True)
        for i in range(9): e.rod([P[-1]+np.array([-.030+.0075*i,.004,0]),P[-1]+np.array([-.031+.0078*i,-.018,.002]),P[-1]+np.array([-.032+.0081*i+.002*math.sin(i*3),-.036,.001])],[.0026,.0030,.0016],n=4,col=0xc83a34 if i%2 else 0xf0e2c4,bone=b['chest'],mat=2)
    return join([body,head,h.lips.mesh(),wc,e.mesh(len(B))])
def srgb_(h): return ((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)
if __name__=='__main__':
    M=build(); eyelids(M,B,.46); print(info(M)); sheet('faun',[shot(M,(1.3,1.35,2.9),(0,.80,0),32,460,640),shot(M,(.10,1.47,1.35),(0,1.44,.02),17,560,640),shot(M,(.95,1.50,1.05),(0,1.44,.02),16,560,640),shot(M,(-1.6,1.3,-2.6),(0,.80,0),32,420,640)])
