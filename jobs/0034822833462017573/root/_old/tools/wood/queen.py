from folk import *
from faun import srgb_
HD=(0,1.690,.010); K=.98
B=[('hips',-1,(0,1.02,0)),('chest',0,(0,1.20,0)),('neck',1,(0,1.50,-.012)),('head',2,(0,1.605,-.004)),('jaw',3,(0,HD[1]-.045,.02))]
for s_,x in (('L',1),('R',-1)): i=len(B); B+=[('ua'+s_,1,(x*.150,1.435,-.01)),('fa'+s_,i,(x*.225,1.185,-.02)),('ha'+s_,i+1,(x*.265,.955,.05))]
for n,p,c in (('eyeL',3,1),('eyeR',3,-1),('lidL',3,1),('lidR',3,-1)): B.append((n,p,(c*.0325*K,HD[1],HD[2]+.0735*K)))
B+=[('skirt',0,(0,.92,0)),('cape',1,(0,1.42,-.09))]; b={n:i for i,(n,_,_) in enumerate(B)}
SK,HR=0xf4e4e2,0xf2ead8
def build(q=1.):
    both=((1,'L'),(-1,'R')); s=Sculpt(.0085,int(7800*q),'gown'); s.set(col=0xdfeaf6,mat=2,k=.05,bone=b['chest'],bs=.03,cs=.012)
    s.ell((0,1.335,.004),(.118,.115,.088)).ell((0,1.405,-.008),(.135,.055,.070)).ell((0,1.18,.0),(.088,.12,.070)); s.ell((0,1.03,-.002),(.122,.085,.098),bone=b['hips']); s.ell((0,1.335,.05),(.098,.040,.058),k=.03)
    def skirt(P):
        y=np.clip((1.03-P[...,1])/1.03,0,1); a=np.arctan2(P[...,0],P[...,2]); z0=-.10*y*y; r=np.hypot(P[...,0],P[...,2]-z0); R=.112+.33*y**1.15+(.004+.034*y)*np.cos(a*11+.6*np.sin(a*3))*np.minimum(1,y*2.2); return np.maximum((r-R)*.72,np.maximum(P[...,1]-1.06,-P[...,1]+.004))
    s.fn(skirt,(-.52,0,-.62),(.52,1.06,.50),bone=b['skirt'],k=.05,bs=.05)
    for m,x in both:
        s.cap((m*.145,1.432,-.010),(m*.225,1.185,-.02),.046,.038,bone=b['ua'+x],k=.03); s.cap((m*.225,1.185,-.02),(m*.263,.985,.043),.037,.060,bone=b['fa'+x],k=.02); s.ell((m*.240,1.005,.010),(.038,.075,.055),bone=b['fa'+x],k=.03); s.cap((m*.262,1.01,.036),(m*.270,.955,.053),.046,.056,sub=True,k=.008,bone=b['fa'+x],col=0x9ab4d4)
    def pg(M):
        P,C=M['P'],M['C']; y=np.clip(1-P[:,1]/1.05,0,1); sk=P[:,1]<1.05; g=np.where(sk,y,0)[:,None]; C[:]=C*(1-g*.75)+srgb(0x5f8fc8)*g*.75; a=np.arctan2(P[:,0],P[:,2]+.1*y*y); C[:]*=(.86+.14*np.cos(a*11+.6*np.sin(a*3))*np.where(sk,np.minimum(1,y*3),0))[:,None]
        # (frost ferns creeping up from the hem and down the bodice)
        f=np.abs(np.sin(a*22+P[:,1]*16)*np.sin(a*9-P[:,1]*30)); f=np.where(sk,np.clip((f-.72)*6,0,1)*np.clip(y*1.6-.35,0,1),0); C[:]=C*(1-.75*f[:,None])+np.array([.95,.98,1.])*.75*f[:,None]; M['M'][(f>.4)]=4; w=np.exp(-((P[:,1]-1.075-.05*np.maximum(0,P[:,2]*6-.2))/.016)**2)*(np.abs(P[:,0])<.14); C[:]=C*(1-.8*w[:,None])+srgb(0x9fb6cc)*.8*w[:,None]; M['M'][w>.5]=5; C[:]*=(.94+.12*noise(P,40.))[:,None]
    s.paint.append(pg); gown=s.mesh()
    # a long cape of white fur down her back, ice-blue inside
    c=Sculpt(.0110,int(3000*q),'cape'); c.set(col=0xf4f6fa,mat=1,k=.03,bone=b['cape'],bs=.06,cs=.01,flow=(0,-1,-.1))
    def cape(P):
        y=np.clip((1.46-P[...,1])/1.42,0,1); a=np.arctan2(P[...,0],-(P[...,2]+.01)); r=np.hypot(P[...,0],(P[...,2]+.01-.0*y)); R=.128+.42*y**1.25+(.004+.022*y)*np.cos(a*7+1.)+.035*np.exp(-((y-.05)/.08)**2); d=np.abs(r-R)-.011; return np.maximum(np.maximum(d*.75,(np.abs(a)-(1.75-.30*y))*np.maximum(r,.05)),np.maximum(P[...,1]-1.455,.030-P[...,1]))
    c.fn(cape,(-.62,.02,-.66),(.62,1.46,.25))
    def pc(M):
        P,N,C=M['P'],M['N'],M['C']; o=unit(np.stack([P[:,0],0*P[:,0],P[:,2]],-1)); i=(N*o).sum(1)<-.2; C[i]=srgb(0x6f9ccc); M['M'][i]=2; y=np.clip((1.46-P[:,1])/1.42,0,1); C[:]*=(1-.12*y)[:,None]; C[:]*=(.9+.16*noise(P,16.))[:,None]
    c.paint.append(pc); cp=c.mesh()
    h=Sculpt(.0030,int(7600*q),'head'); Q=face(h,HD,b,SK,0xa01428,K,jaw=.88,nose=.92,cheek=.85,smile=.0022,brow=.8,lipk=1.05,mouth=.90)
    h.cap((0,1.44,-.012),(0,1.62,-.004),.038,.036,bone=b['neck'],k=.03,bs=.02); h.ell((0,1.425,-.006),(.095,.035,.060),bone=b['chest'],k=.04,bs=.02); h.box((0,1.36,0),(.3,.045,.3),r=.01,sub=True,k=.01)
    for m,x in both: h.ell(Q(m*.0755*.98,-.006,.004),np.array([.0075,.024,.016])*K,k=.008); h.cap(Q(m*.024,-.022,.074),Q(m*.052,-.012,.045),.008,.010,k=.02)
    # her hair, white-gold, swept up and back into a great coiled knot
    h.set(col=HR,mat=1,k=.012,bone=b['head'],cs=.0024,flow=(0,.4,-1)); h.fn(lambda P,c_=np.array(Q(0,.046,-.018)),r=np.array([.082,.092,.102])*K:np.maximum((lambda k0,k1:k0*(k0-1)/np.maximum(k1,1e-9))(np.linalg.norm((P-c_)/r,axis=-1),np.linalg.norm((P-c_)/(r*r),axis=-1)),-(P-c_)@unit((0,.60,-.80))-.022)+.0022*np.cos(np.arctan2(P[...,0],P[...,1]-c_[1]+.02)*26),Q(-.09,-.06,-.13),Q(.09,.15,.09))
    for i in range(3): h.tube(spline([np.array(Q(0,.110-.004*i,-.070-.014*i))+np.array([math.sin(t)*(.052-.013*i),.018*math.cos(t)*.6+.012*i,math.cos(t)*(.046-.011*i)]) for t in np.linspace(0,6.283,9)],18),.0185-.002*i,k=.006)
    def ph(M):
        P,C=M['P'],M['C']; sk=M['M']==0; L=(P-np.array(HD))/K; x=np.abs(L[:,0]); mk=lambda cx,cy,cz,rx,ry,rz:np.exp(-(((x-cx)/rx)**2+((L[:,1]-cy)/ry)**2+((L[:,2]-cz)/rz)**2)); 
        def tint(w,c): C[:]=np.where(sk[:,None],C*(1-w[:,None])+srgb(c)*w[:,None],C)
        tint(.40*mk(.046,-.026,.055,.018,.012,.04),0xe08a98); tint(.62*mk(.0345,.0135,.085,.022,.0085,.03),0x8fb2e0); tint(.35*mk(.045,-.045,.03,.012,.022,.03),0xc4a8b4); hr=~sk; a=np.arctan2(P[:,0],P[:,1]-HD[1]); C[:]=np.where(hr[:,None],C*(.72+.40*np.abs(np.sin(a*13+P[:,2]*30))[:,None]),C); C[:]*=(.97+.06*noise(P,70.))[:,None]
    h.paint.append(ph); head=h.mesh(); e=Geo(); eyes(e,Q,K,b,0x6fb0e4,0x9cb8e0,0x20242e,0xb8a68a,browk=1.15,lashl=1.25,lashes=11,under=0xecd8da,browh=1.28,browtilt=.006); mouthline(h,e,b,K,.0010)
    # hands
    d=Sculpt(.0040,int(1900*q),'hands'); d.set(col=SK,mat=0,k=.01,cs=.004,bs=.008)
    for m,x in both: d.set(bone=b['ha'+x]); d.cap((m*.255,1.02,.030),(m*.267,.950,.052),.021,.019,bone=b['fa'+x],bs=.012); hand(d,(m*.268,.952,.053),(m*.10,-1,.25),(-m*1,0,.15),b,m,k=.90,curl=.30)
    def pn(M):
        P,C=M['P'],M['C']; C[:]*=(.97+.06*noise(P,60.))[:,None]
    d.paint.append(pn); hands=d.mesh()
    # the crown: spires of ice, tallest in the middle; ice drops at her ears and throat
    def ice(p,v,l,w,bn): v=unit(v); u=unit(np.cross(v,(.1,.2,1))); z=np.cross(v,u); p=np.array(p,float); R=[p+w*k_*(np.cos(A)[:,None]*u+.6*np.sin(A)[:,None]*z)+v*l*t for A in [np.linspace(0,2*math.pi,6,endpoint=False)] for t,k_ in ((-.10,.15),(.0,.75),(.42,1.),(.86,.45),(1.,.02))]; e.ringed(R,np.array([srgb(0x6fa8dc),srgb(0x9cc8ec),srgb(0xc8e4f8),srgb(0xeef8ff),srgb(0xffffff)]),bone=bn,mat=4)
    for i in range(17):
        t=(i-8)/8; a=t*1.72; c_=np.array(Q(0,.078,-.012)); p=c_+np.array([math.sin(a)*.079,.006-.012*(1-math.cos(a)),math.cos(a)*.094])*K; up=np.array([math.sin(a)*.22,1,math.cos(a)*.20-.05]); l=(.150*math.exp(-(t*1.9)**2)+.048)*(1 if i%2==0 else .62); ice(p,up,l,.0100 if i%2==0 else .0070,b['head'])
    a=np.linspace(-1.80,1.80,30); e.rod([np.array(Q(0,.078,-.012))+np.array([math.sin(t)*.080,.002-.012*(1-math.cos(t)),math.cos(t)*.095])*K for t in a],.0045,n=6,col=0xc8d8e8,bone=b['head'],mat=5)
    for m,x in both: ice(Q(m*.079,-.034,.006),(0,-1,0),.032,.0055,b['head'])
    for i in range(11): a=(i-5)/5*.95; ice((math.sin(a)*.062,1.468-.040*math.cos(a)**2,.030+.045*math.cos(a)-.010),(0,-1,.25),.026+.018*math.cos(a)**4,.0050,b['chest'])
    # a great white fur collar standing up round her neck, and fur at the cuffs
    rng=np.random.default_rng(8)
    for ring in range(4):
        for i in range(34):
            a=(i+.5*(ring&1))/34*(2*math.pi-1.5)+math.pi*.0+.75; sx,cz=math.sin(a),math.cos(a); r=.098+.017*ring; p=(sx*r*1.15,1.452-.014*ring+.030*(1-cz)*.5,cz*r*.86-.014); up=1.05-.52*ring; e.tuft(p,(sx*.8,up,cz*.8),.090*rng.uniform(.8,1.25),.0185,0xd4dcea,0xffffff,bone=b['chest'],bend=(sx*.5,-.6,cz*.5),k=.35,sn=(sx,.35,cz),n=4,ao0=.72)
    for m,x in both:
        for ring in range(2):
            for i in range(14): a=(i+.5*ring)/14*2*math.pi; ax=unit((m*.04,-.2,.05)); u=unit(np.cross(ax,(0,0,1))); v=np.cross(ax,u); o=math.cos(a)*u+math.sin(a)*v; e.tuft(np.array([m*.262,.985,.043])+o*.056-ax*.008*ring,o*.8+ax*(.7-.9*ring),.044*rng.uniform(.8,1.2),.0125,0xd4dcea,0xffffff,bone=b['fa'+x],bend=(0,-.6,0),k=.3,sn=o,n=4,ao0=.75)
    return join([gown,cp,head,h.lips.mesh(),hands,e.mesh(len(B))])
if __name__=='__main__':
    M=build(); eyelids(M,B,.38); print(info(M)); sheet('queen',[shot(M,(1.6,1.6,3.6),(0,.93,0),32,480,640),shot(M,(.10,1.72,1.45),(0,1.70,.02),18,560,640),shot(M,(1.0,1.75,1.05),(0,1.70,.02),17,560,640),shot(M,(-1.8,1.5,-3.2),(0,.93,0),32,420,640)])
