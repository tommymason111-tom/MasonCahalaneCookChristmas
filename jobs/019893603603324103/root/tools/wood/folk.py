# a face, for the faun and the queen: everything's from the middle of the head, level with the eyes
from kit import *
def face(h,O,b,skin,lips,k=1.,**o):
    """h a Sculpt; O where the middle of the head is; b bones; o: jaw (width), nose, brow, cheek, lipk"""
    O=np.array(O,float); q=lambda x,y,z:O+np.array([x,y,z])*k; w=o.get('jaw',1.); nz=o.get('nose',1.); hd=b['head']; jw=b['jaw']
    h.set(col=skin,mat=0,k=.022*k,bone=hd,bs=.012,cs=.006,flow=(0,-1,0))
    h.ell(q(0,.045,-.014),np.array([.077,.086,.097])*k).ell(q(0,-.018,.026),np.array([.062*w,.082,.064])*k).ell(q(0,-.070,.030),np.array([.050*w,.036,.050])*k,bone=jw,bs=.02).ell(q(0,-.099,.066),np.array([.019*w,.015,.017])*k,bone=jw,k=.026*k)
    for m in (1,-1):
        ck=o.get('cheek',1.); h.ell(q(m*.037*w,-.034,.056),np.array([.026,.024*ck,.026])*k,k=.030*k); h.cap(q(m*.013,.021,.086),q(m*.047,.021,.069),.0085*k*o.get('brow',1),.0075*k,k=.022*k); h.cap(q(m*.050*w,-.045,.012),q(m*.030*w,-.088,.048),.012*k,.010*k,bone=jw,bs=.02,k=.03*k)
        h.ell(q(m*.0325,.0005,.093),np.array([.0215,.0135,.020])*k,sub=True,k=.014*k,col=None); h.ell(q(m*.0325,-.018,.077),np.array([.018,.007,.010])*k,k=.012*k)
    h.cap(q(0,.014,.084),q(0,-.026,.104*nz),.0062*k,.0085*k,k=.016*k); h.ell(q(0,-.032,.107*nz),np.array([.0110,.0100,.0110])*k*nz,k=.010*k)
    for m in (1,-1): h.ell(q(m*.0100*nz,-.0350,.0975*nz),np.array([.0068,.0062,.0090])*k*nz,k=.007*k); h.ell(q(m*.0058*nz,-.0420,.1010*nz),np.array([.0030,.0026,.0045])*k*nz,sub=True,k=.003*k,col=0x5a2018,cs=.002)
    L=o.get('lipk',1.); up=o.get('smile',.0025)
    MW=o.get('mouth',1.); sm=o.get('smile',.0025)
    h.ell(q(0,-.060,.074),np.array([.036*MW,.020,.017])*k,k=.022*k)
    U=[(.0315,-.0628+sm*1.5,.0745),(.0205,-.0612+sm*.6,.0868),(.0100,-.0588,.0925),(.0040,-.0572,.0945),(0,-.0586,.0946)]; D=[(.0285,-.0644+sm*1.5,.0762),(.0190,-.0676+sm*.6,.0868),(.0090,-.0696,.0920),(0,-.0702,.0934)]; Z=[(.0340,-.0634+sm*1.9,.0715),(.0215,-.0644+sm*.8,.0860),(.0100,-.0646,.0940),(0,-.0642,.0965)]
    mir=lambda L_:[q(-x*MW,y,z) for x,y,z in L_]+[q(x*MW,y,z) for x,y,z in L_[-2::-1]]
    h.tube(mir(U),[v*k for v in (.0014,.0030*L,.0038*L,.0040*L,.0036*L,.0040*L,.0038*L,.0030*L,.0014)],k=.004*k,cs=.0014)
    h.tube(mir(D),[v*k for v in (.0014,.0036*L,.0046*L,.0050*L,.0046*L,.0036*L,.0014)],k=.004*k,cs=.0014,bone=jw,bs=.003)
    h.tube(mir(Z),[v*k for v in (.0009,.0012,.0014,.0015,.0014,.0012,.0009)],sub=True,k=.002*k,col=0x3a0c0c,cs=.0012)
    h.lip=mir(Z); l=h.lips=Sculpt(.0016*k,900,'lips'); l.set(col=lips,mat=4,k=.0015*k,bone=hd,bs=.002); g=.00055*k; u=lambda P,d:[p+np.array([0,0,d]) for p in P]; l.tube(u(mir(U),g),[v*k+g*.3 for v in (.0010,.0028*L,.0037*L,.0040*L,.0035*L,.0040*L,.0037*L,.0028*L,.0010)]).tube(u(mir(D),g),[v*k+g*.3 for v in (.0010,.0034*L,.0045*L,.0050*L,.0045*L,.0034*L,.0010)],bone=jw); l.paint.append(lambda M:M['A'].__imul__(0).__iadd__(.85))
    return q
def mouthline(h,e,b,k,w=.0011): L=spline(h.lip,17); P=snap(h,L,.0002); t=np.linspace(-1,1,17); e.rod(P,w*k*(1.05-.75*t**4),n=4,col=0x3c1010,bone=b['head'],cap=False)
def eyes(e,q,k,b,iris,skin,lash,brow,**o):
    for m,s in ((1,'L'),(-1,'R')):
        c=q(m*.0325,0,.0735); z=unit((m*.10,-.01,1)); e.eye(c,.0170*k,z,iris,b['eye'+s],pupil=.40,size=1.0,white=0xf2eeea); e.lid(c,.0180*k,z,skin,b['lid'+s],cover=1.5,n=13); e.lid(c,.0179*k,unit(z+np.array([0,-.10,0])),o.get('under',skin),b['head'],up=-1,cover=.85,n=13); e.P[-1]=e.P[-1]+np.array([0,-.0052*k,0])
        # (lashes along the edge of the lid; the eyebrow, a row of little hairs)
        x=unit(np.cross((0,1,0),z))
        for i in range(o.get('lashes',7) if o.get('lashes',7) else 0):
            A=-1.0+2.1*i/(o.get('lashes',7)-1); A*=m; p=c+.0182*k*(math.sin(A)*x+math.cos(A)*z); d=unit(math.sin(A)*x*1.1+math.cos(A)*z+np.array([0,.35,0])); e.rod([p,p+d*.0045*k*o.get('lashl',1)+np.array([0,.0004,0]),p+d*.008*k*o.get('lashl',1)+np.array([0,.0035*k,0])],[.0009*k,.0007*k,.0001],n=3,col=lash,bone=b['lid'+s],cap=False)
        bh=o.get('browh',1.)
        for i in range(13):
            t=i/12; p=q(m*(.0125+.040*t),.0235*bh+.0070*math.sin(t*2.4)-.004*t*t+o.get('browtilt',0)*t,.0935-.026*t*t); e.tuft(p,(m*1.,.42-.75*t,.10),.0135*k,.0022*k*o.get('browk',1),brow,brow,bone=b['head'],bend=(0,-.4,-.5),k=.3,sn=(0,.2,1),n=3,ao0=.9)
def hand(s,W,dirv,palm,b,m,k=1.,curl=.35,**kw):
    """a hand at the wrist W: dirv the way it points, palm the way the palm faces"""
    d=unit(dirv); p=unit(np.array(palm,float)-d*(np.array(palm,float)@d)); a=np.cross(d,p)*m; W=np.array(W,float); o=dict(k=.008*k,**kw); C=W+d*.045*k
    s.box(C,(np.array([.036,.042,.013])*k),r=.012*k,R=np.stack([a,d,p],1),**o)      # (a is towards the thumb)
    for i,(x,l) in enumerate(((.027,.066),(.009,.074),(-.009,.069),(-.026,.054))):
        P=W+d*.082*k+a*x*k; c=curl*(1+.12*i); D=unit(d*math.cos(c)+p*math.sin(c)); D2=unit(d*math.cos(c*2.2)+p*math.sin(c*2.2)); s.tube([P,P+D*l*.48*k,P+D*l*.48*k+D2*l*.52*k],[.0088*k,.0080*k,.0062*k],**{**o,'k':.005*k})
    P=W+d*.030*k+a*.030*k; D=unit(a*.75+d*.70+p*.35); D2=unit(a*.25+d*.9+p*.45); s.tube([P,P+D*.034*k,P+D*.034*k+D2*.030*k],[.0110*k,.0092*k,.0068*k],**o)
def eyelids(M,B,open_=.8):
    for i,(n,_,c) in enumerate(B):
        if n.startswith('lid'): w=M['W'][:,i]>.5; R=Rm(-62*open_,0,0); M['P'][w]=(M['P'][w]-c)@R.T+np.array(c); M['N'][w]=M['N'][w]@R.T
