from kit import *
B=[('hips',-1,(0,.30,0)),('chest',0,(0,.50,0)),('head',1,(0,.70,.01)),('jaw',2,(0,.775,.06)),('earL',2,(.082,.925,-.005)),('earR',2,(-.082,.925,-.005)),('tail',0,(0,.10,-.19)),('tail2',6,(0,.055,-.40))]
for s_,x in (('L',1),('R',-1)): i=len(B); B+=[('ua'+s_,1,(x*.125,.60,.015)),('fa'+s_,i,(x*.185,.47,.055)),('ha'+s_,i+1,(x*.160,.405,.150))]
for s_,x in (('L',1),('R',-1)): B+=[('ft'+s_,0,(x*.105,.10,.02))]
for n,c in (('eyeL',1),('eyeR',-1),('lidL',1),('lidR',-1)): B.append((n,2,(c*.0515,.862,.118)))
b={n:i for i,(n,_,_) in enumerate(B)}; F1,F2,CR=0x7a4a26,0x55301a,0xb98a58
def build(mrs=False,q=1.):
    both=((1,'L'),(-1,'R')); s=Sculpt(.0068,int(5200*q),'body'); s.set(col=F1,mat=1,k=.06,bone=b['chest'],bs=.04,cs=.02,flow=(0,-1,-.15))
    s.ell((0,.335,-.005),(.205,.255,.190),bone=b['hips']).ell((0,.575,.0),(.150,.150,.135)).ell((0,.32,.105),(.135,.19,.090),bone=b['hips'],col=CR,cs=.03).cap((0,.62,.0),(0,.76,.01),.105,.095)
    for m,x in both:
        s.cap((m*.118,.605,.012),(m*.185,.475,.052),.060,.046,bone=b['ua'+x],k=.035,bs=.02); s.cap((m*.185,.475,.055),(m*.162,.412,.140),.043,.029,bone=b['fa'+x],k=.02,bs=.015); s.ell((m*.158,.402,.158),(.030,.021,.030),bone=b['ha'+x],k=.014,bs=.008,col=0x3c2416)
        for i in range(4): d=(-.021,-.007,.007,.021)[i]; s.cap((m*.158+d,.398,.178),(m*.158+d*1.15,.386,.206),.0088,.0055,bone=b['ha'+x],k=.005,bs=.006,col=0x3c2416,mat=0)
        s.ell((m*.105,.13,-.01),(.085,.10,.115),bone=b['hips'],k=.05); s.ell((m*.115,.030,.085),(.062,.030,.100),bone=b['ft'+x],k=.02,bs=.015,col=0x33211a,mat=0)
        for i in range(5): a=(-.62+.31*i)*1.; s.cap((m*.115+math.sin(a)*.05,.026,.11),(m*.115+math.sin(a)*.090,.014,.185+.022*math.cos(a*1.6)),.0165,.0105,bone=b['ft'+x],k=.014,bs=.012,col=0x33211a,mat=0)
    s.box((0,-.05,0),(.6,.05,.6),r=.001,sub=True,k=.004)
    def pb(M):
        P,C=M['P'],M['C']; f=(M['M']==1); C[:]*=(.82+.34*noise(P,14.))[:,None]; t=np.clip((P[:,1]-.55)*3,0,1)*np.clip(-P[:,2]*8+.4,0,1)*f; C[:]*=(1-.22*t)[:,None]
    s.paint.append(pb); body=s.mesh()
    # the tail: a great flat paddle, scaled like leather
    t=Sculpt(.0062,int(1500*q),'tail'); t.set(col=0x342823,mat=0,k=.03,bone=b['tail'],bs=.05,cs=.01,flow=(0,0,-1)); t.cap((0,.13,-.14),(0,.085,-.25),.062,.045,col=F2,mat=1); t.ell((0,.060,-.420),(.112,.023,.215),bone=b['tail2']); t.disp=lambda P:-.0022*np.where(P[...,2]<-.26,np.maximum(0,np.cos((P[...,0]+P[...,2]*.75)*190)*np.cos((P[...,0]-P[...,2]*.75)*190)),0)
    def pt(M):
        P,C=M['P'],M['C']; w=np.where(P[:,2]<-.24,np.cos((P[:,0]+P[:,2]*.75)*190)*np.cos((P[:,0]-P[:,2]*.75)*190),0); C[:]*=(1+.55*w)[:,None]
    t.paint.append(pt); tail=t.mesh()
    h=Sculpt(.0040,int(5600*q),'head'); h.set(col=F1,mat=1,k=.035,bone=b['head'],bs=.015,cs=.010,flow=(0,.25,-1))
    h.ell((0,.850,.010),(.108,.100,.118)).ell((0,.800,.055),(.100,.070,.090)).cap((0,.68,.0),(0,.80,.005),.092,.092,bone=b['chest'],bs=.04); h.ell((0,.822,.125),(.052,.038,.052),k=.03,flow=(0,.4,-1))
    for m,x in both:
        h.ell((m*.042,.796,.142),(.043,.036,.042),k=.018,col=0xa5764a,flow=(m*.8,-.3,-.7)); h.ell((m*.070,.785,.078),(.050,.050,.060),k=.03,flow=(m*.5,-.4,-1)); h.cap((m*.024,.905,.106),(m*.066,.903,.088),.011,.010,k=.020)
        h.ell((m*.0515,.862,.120),(.024,.021,.020),sub=True,k=.008,col=0x22120a,cs=.003,mat=0); h.ell((m*.083,.932,-.004),(.027,.030,.013),R=Rm(0,m*25,-m*22),bone=b['ear'+x],k=.012,bs=.007,col=F2); h.ell((m*.085,.933,.010),(.018,.021,.010),R=Rm(0,m*25,-m*22),sub=True,bone=b['ear'+x],k=.006,col=0x9a6a5a,cs=.004)
    h.ell((0,.748,.112),(.042,.024,.050),bone=b['jaw'],k=.018,col=0xa5764a,bs=.012); h.ell((0,.836,.170),(.028,.020,.017),k=.007,col=0x17100e,mat=3,cs=.003)
    for m,_ in both: h.ell((m*.015,.834,.182),(.0065,.0055,.008),sub=True,k=.003,col=0x050303,cs=.002)
    h.tube([(-.066,.792,.115),(-.045,.768,.152),(-.018,.768,.176),(0,.775,.181),(.018,.768,.176),(.045,.768,.152),(.066,.792,.115)],[.003,.004,.0045,.005,.0045,.004,.003],sub=True,k=.005,col=0x1a0a08,cs=.003,mat=0); h.tube([(0,.812,.188),(0,.775,.182)],.0024,sub=True,k=.004,col=0x2a1410,cs=.002,mat=0)
    def ph(M):
        P,C=M['P'],M['C']; f=(M['M']==1); C[:]=np.where(f[:,None],C*(.82+.34*noise(P,30.))[:,None],C); x=np.abs(P[:,0]); e_=np.exp(-(((x-.0515)/.030)**2+((P[:,1]-.862)/.026)**2))*(P[:,2]>.08)*f; C[:]=C*(1-.4*e_[:,None])+srgb(0xc89a66)*.4*e_[:,None]
    h.paint.append(ph); head=h.mesh(); e=Geo(); rng=np.random.default_rng(5+mrs)
    for m,x in both:
        z=unit((m*.14,.02,1)); c=(m*.0515,.862,.118); e.eye(c,.0185,z,0x4a2810,b['eye'+x],pupil=.62,size=1.22,white=0xc8a888,rim=0x0c0604); e.lid(c,.0196,z,0x8a5a32,b['lid'+x]); e.lid(c,.0195,unit(z+np.array([0,-.1,0])),0xa87a4c,b['head'],up=-1,cover=.8); e.P[-1]=e.P[-1]+np.array([0,-.0045,0])
        # (the two great front teeth)
        R=[np.array([m*.0098,y,zz])+np.array([(sx*.0088*k_,0,sz*.0045) for sx,sz in ((-1,-1),(1,-1),(1,1),(-1,1))]) for y,zz,k_ in ((.786,.1735,1),(.760,.1775,1),(.737,.1765,.9))]; e.ringed(R,np.array([srgb(0xe8c27a),srgb(0xf4dca6),srgb(0xfbeccc)]),bone=b['head'],mat=4,cap0=True,cap1=True)
        for i in range(6): j=i%3; e.rod([(m*(.050+.006*j),.800-.009*(i//3)-.003*j,.170-.006*j),(m*(.095+.012*j),.798-.018*(i//3)-.006*j,.172-.03*j),(m*(.140+.012*j),.782-.024*(i//3)-.014*j,.152-.05*j)],[.0009,.0007,.0002],n=3,col=0x2a1a12,bone=b['head'],cap=False)
    # tufts: cheeks, the top of his head, and a coat that isn't quite smooth
    T=[]
    for M_,gap,l0,lo,mask in ((head,.030,.042,.009,(head['P'][:,2]<.085)&(head['P'][:,1]>.70)&(head['P'][:,1]<.86)),(body,.062,.050,.0125,(body['P'][:,1]>.12)&(body['P'][:,1]<.74)&(body['P'][:,2]<(.0 if mrs else .10)))):
        V,N=M_['P'],M_['N']
        for i in rng.permutation(np.where(mask&(M_['M']==1))[0]):
            if T and np.min(np.linalg.norm(np.array(T)-V[i],axis=1))<gap: continue
            T.append(V[i]); p,n=V[i],N[i]; f=rng.uniform(.8,1.3); c=M_['C'][i]; e.tuft(p-n*.007,unit(n*.14+np.array([0,-.7,-.45])),l0*rng.uniform(.7,1.3),lo,1,1,bone=int(M_['W'][i].argmax()),bend=(0,-.8,-.3),k=.3,sn=n,n=3,flat=.5,rings=(0,.42,1),ao0=.8); u=np.array([.85,1.05,1.5])[:,None]; e.C[-1]=np.repeat(c*u*f,3,0)
    for i in range(0): a=i/12*6.28; e.tuft((math.sin(a)*.018,.945,.03+math.cos(a)*.018),(math.sin(a)*.3,1,-.35+.2*math.cos(a)),.050*rng.uniform(.7,1.3),.0080,F2,0xa8764a,bone=b['head'],bend=(0,.1,-1),k=.6,sn=(0,.3,-1),n=4)
    L=[body,tail,head]
    if mrs:      # a lace-edged cap, round spectacles, an apron with a pocket
        c=Sculpt(.0055,int(1500*q),'cap'); c.set(col=0xf6f0e6,mat=2,k=.02,bone=b['head'],bs=.02); 
        def mob(P): d=P-np.array([0,.905,-.028]); a=np.arctan2(d[...,0],d[...,2]); r=np.linalg.norm(d/np.array([.112,.090,.108]),axis=-1); return (r-1-.05*np.cos(a*13))*.085
        c.fn(mob,(-.13,.80,-.16),(.13,1.0,.10)); c.fn(lambda P:P[...,1]-(.889+(P[...,2]+.02)*.25),(-.2,.7,-.3),(.2,.925,.2),sub=True,k=.006,col=0xd8d0c4)
        c.fn(lambda P:(lambda r,a:np.sqrt((r-.114)**2+(P[...,1]-(.899+(P[...,2]+.02)*.25)-.006*np.cos(a*24))**2)-.0085)(np.hypot(P[...,0],(P[...,2]+.026)*1.04),np.arctan2(P[...,0],P[...,2]+.026)),(-.135,.85,-.16),(.135,.94,.11),k=.006); mm=c.mesh(); L.append(mm)
        a=np.linspace(0,2*math.pi,40); e.rod(np.stack([np.sin(a)*.112,.912+(np.cos(a)*.108-.006)*.25,np.cos(a)*.108-.026],-1),.0062,n=5,sq=.5,col=0x5a86b8,bone=b['head'],mat=2,cap=False)
        for m,_ in both: a=np.linspace(0,2*math.pi,18); e.rod(np.stack([m*.0505+np.cos(a)*.0255,.852+np.sin(a)*.0235,.150-np.abs(m*.0505+np.cos(a)*.0255)*.10],-1),.0018,n=4,col=0xd8a840,bone=b['head'],mat=5,cap=False); e.rod([(m*.075,.856,.142),(m*.098,.880,.05),(m*.100,.890,0)],.0016,n=4,col=0xd8a840,bone=b['head'],mat=5)
        e.rod([(-.026,.856,.147),(0,.862,.156),(.026,.856,.147)],.0018,n=4,col=0xd8a840,bone=b['head'],mat=5)
        ap=Sculpt(.0066,int(1900*q),'apron'); ap.set(col=0xfaf6ee,mat=2,k=.06,bone=b['hips'],bs=.04); g=.013; ap.ell((0,.335,-.005),(.205+g,.255+g,.190+g)).ell((0,.32,.105),(.135+g,.19+g,.090+g)); ap.ell((0,.575,.0),(.150+g,.150+g,.135+g),bone=b['chest'])
        wd=lambda y:np.where(y>.470,.082,np.minimum(.178,.082+np.maximum(0,.470-y)*2.2)); ap.fn(lambda P:-np.minimum(np.minimum(wd(P[...,1])-np.abs(P[...,0]),P[...,2]-.012),np.minimum(P[...,1]-.150-.10*np.maximum(0,np.abs(P[...,0])-.10),.600-P[...,1]))*-1.,(-9,-9,-9),(9,9,9),sub=True,k=.004,col=0xe8e2d6)
        def pa(M):
            P,C=M['P'],M['C']; x=np.abs(P[:,0]); ed=np.minimum(np.minimum(wd(P[:,1])-x,P[:,1]-.150-.10*np.maximum(0,x-.10)),.600-P[:,1]); t=np.abs(ed-.020)<.005; pk=(np.maximum(np.abs(x-.0)-.060,np.abs(P[:,1]-.330)-.042)); t|=np.abs(pk)<.0035; C[:]=np.where(t[:,None],srgb(0x5a86b8),C); C[:]*=(.90+.12*np.cos(P[:,0]*150)*(P[:,1]<.45))[:,None]
        ap.paint.append(pa); L.append(ap.mesh())
        for m,_ in both: e.rod(spline([(m*.080,.597,.115),(m*.115,.655,.055),(m*.085,.690,-.06),(0,.70,-.10)],10),.0075,n=5,sq=.4,col=0xfaf6ee,bone=b['chest'],mat=2); e.rod(spline([(m*.085,.475,.165),(m*.175,.47,.085),(m*.185,.45,-.05),(m*.06,.44,-.19),(0,.44,-.2)],14),.0085,n=5,sq=.4,col=0xfaf6ee,bone=b['chest'],mat=2)
    else:      # a flat tweed cap and a knitted scarf
        c=Sculpt(.0055,int(1300*q),'cap'); c.set(col=0x5c5a44,mat=2,k=.018,bone=b['head'],bs=.02); c.ell((0,.935,-.005),(.112,.034,.125),R=Rm(9)); c.ell((0,.920,.095),(.066,.0085,.052),R=Rm(20)); c.ell((0,.893,-.005),(.100,.045,.108),sub=True,k=.006)
        def pc(M): P,C=M['P'],M['C']; a=(np.abs((P[:,0]*42)%1-.5)<.07)|(np.abs((P[:,2]*42)%1-.5)<.07); C[:]=np.where(a[:,None],C*.6+srgb(0xa84a2a)*.25,C); C[:]*=(.8+.4*noise(P,300.))[:,None]
        c.paint.append(pc); L.append(c.mesh()); e.ball((0,.971,-.006),(.010,.006,.010),n=8,m=4,col=0x4a4836,bone=b['head'],mat=2)
        a=np.linspace(-.4,2*math.pi*1.04,36); e.rod(np.stack([np.sin(a)*.122,.690+.010*np.linspace(0,1,36)-.012*np.cos(a),np.cos(a)*.118+.012],-1),.028*(1+.05*np.cos(np.arange(36)*1.9)),n=8,sq=1.15,col=[srgb_((0x2c6a4a,0xe8d8a8,0x2c6a4a,0xb8462a)[(i//3)%4]) for i in range(36)],bone=b['chest'],mat=2)
        n=20; t=np.linspace(0,1,n); P=np.stack([.045+.02*np.sin(t*3),.685-.24*t,.135+.050*np.sin(np.minimum(t*2.2,1.57))+.012*t],-1); R=[]
        for i in range(n): ang=np.linspace(0,2*math.pi,8,endpoint=False); R.append(P[i]+np.stack([np.cos(ang)*.034*(1+.04*math.cos(i*1.9)),np.zeros(8),np.sin(ang)*.0085],-1))
        e.ringed(R,np.array([srgb((0x2c6a4a,0xe8d8a8,0x2c6a4a,0xb8462a)[(i//3)%4]) for i in range(n)]),bone=b['chest'],mat=2,cap0=True,cap1=True)
        for i in range(8): e.rod([P[-1]+np.array([-.029+.0082*i,.004,0]),P[-1]+np.array([-.031+.0088*i,-.030,.004])],[.0032,.0020],n=4,col=0xe8d8a8 if i%2 else 0x2c6a4a,bone=b['chest'],mat=2)
    return join(L+[e.mesh(len(B))])
def srgb_(h): return ((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)
if __name__=='__main__':
    from folk import eyelids
    ims=[]
    for mrs in (False,True): M=build(mrs); eyelids(M,B,.95); print(info(M)); ims+=[shot(M,(1.0,.95,1.9),(0,.48,0),32,440,600),shot(M,(.18,.90,1.05),(0,.84,.05),18,440,600)]
    sheet('beaver',ims+[shot(M,(-1.3,1.0,-1.8),(0,.46,-.05),32,400,600)])
