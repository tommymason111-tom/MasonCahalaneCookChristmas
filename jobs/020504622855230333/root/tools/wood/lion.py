from kit import *
B=[('hips',-1,(0,1.0,-.5)),('chest',0,(0,1.02,.2)),('neck',1,(0,1.16,.58)),('head',2,(0,1.40,.88)),('jaw',3,(0,1.352,1.0)),('earL',3,(.115,1.565,.93)),('earR',3,(-.115,1.565,.93))]
for q,x in (('L',.18),('R',-.18)): i=len(B); B+=[('fu'+q,1,(x,1.0,.47)),('fl'+q,i,(x,.64,.43)),('fp'+q,i+1,(x,.19,.47))]
for q,x in (('L',.18),('R',-.18)): i=len(B); B+=[('hu'+q,0,(x,.92,-.5)),('hl'+q,i,(x,.58,-.42)),('hp'+q,i+1,(x,.33,-.74))]
i=len(B); B+=[('t1',0,(0,1.08,-.76)),('t2',i,(0,.92,-1.02)),('t3',i+1,(0,.62,-1.13)),('t4',i+2,(0,.42,-1.22)),('eyeL',3,(.064,1.478,1.128)),('eyeR',3,(-.064,1.478,1.128)),('lidL',3,(.064,1.478,1.128)),('lidR',3,(-.064,1.478,1.128))]
b={n:i for i,(n,_,_) in enumerate(B)}
G,CR,DK=0xc48a40,0xecd2a2,0x7a4a20; both=((1,'L'),(-1,'R'))
def build(q=1.):
    s=Sculpt(.011,int(7000*q),'body'); s.set(col=G,mat=1,k=.07,bone=b['chest'],bs=.05,cs=.03,flow=(0,-.25,-1))
    s.ell((0,1.0,.35),(.205,.27,.40)).ell((0,1.0,-.05),(.18,.20,.42),bone=b['hips']).ell((0,1.03,-.50),(.185,.205,.27),bone=b['hips']).cap((0,1.16,.42),(0,1.15,-.45),.075).cap((0,1.05,.5),(0,1.24,.70),.20,.15,bone=b['neck'])
    s.ell((0,.80,.05),(.10,.06,.45),col=CR)
    for m,q_ in both:
        s.ell((m*.135,1.02,.47),(.085,.22,.15),bone=b['chest'],flow=(0,-1,-.4)); s.cap((m*.165,.93,.47),(m*.18,.64,.42),.098,.074,bone=b['fu'+q_],flow=(0,-1,0)); s.cap((m*.18,.64,.42),(m*.18,.22,.47),.070,.047,bone=b['fl'+q_],flow=(0,-1,0),k=.04); s.ell((m*.18,.52,.415),(.052,.12,.055),bone=b['fl'+q_],flow=(0,-1,0),k=.04)
        s.cap((m*.18,.20,.47),(m*.18,.08,.52),.046,.052,bone=b['fp'+q_],k=.03,bs=.02); s.ell((m*.18,.055,.545),(.076,.055,.10),bone=b['fp'+q_],k=.03,flow=(0,-.2,1))
        s.ell((m*.135,.88,-.52),(.092,.23,.20),bone=b['hu'+q_],flow=(0,-1,0)); s.cap((m*.155,.80,-.47),(m*.18,.58,-.42),.118,.074,bone=b['hu'+q_],flow=(0,-1,0)); s.cap((m*.18,.58,-.43),(m*.18,.34,-.73),.066,.040,bone=b['hl'+q_],flow=(0,-1,-.6),k=.04); s.cap((m*.18,.34,-.74),(m*.18,.09,-.67),.042,.044,bone=b['hp'+q_],flow=(0,-1,0),k=.03,bs=.02); s.ell((m*.18,.05,-.60),(.07,.05,.098),bone=b['hp'+q_],k=.03,flow=(0,-.2,1))
        for z0,bn in ((.60,'fp'),(-.545,'hp')):
            for i,dx in enumerate((-.049,-.017,.017,.049)): s.ell((m*.18+dx,.036,z0+(.028 if abs(dx)<.03 else .008)),(.019,.032,.036),bone=b[bn+q_],k=.010,col=0xd09c56,cs=.012)
    T=spline([(0,1.08,-.70),(0,1.03,-.90),(0,.84,-1.07),(0,.60,-1.15),(0,.45,-1.22),(0,.41,-1.33)],13); R=np.interp(np.arange(13),[0,3,8,12],[.060,.040,.028,.022]); zc=[B[b['t%d'%j]][2] for j in (1,2,3,4)]
    for i in range(12): bn=min(4,1+sum(1 for j in (1,2,3) if (T[i][2]+T[i+1][2])/2<zc[j][2]-.0)); s.cap(T[i],T[i+1],R[i],R[i+1],bone=b['t%d'%bn],k=.03 if i==0 else .003,flow=unit(T[i+1]-T[i]))
    def pb(M):
        P,N,C=M['P'],M['N'],M['C']; u=np.clip((-N[:,1]-.1)*1.4,0,1)*np.clip((P[:,1]-.45)*5,0,1); C[:]=C*(1-u[:,None]*.75)+srgb(CR)*u[:,None]*.75; t=np.clip((P[:,1]-1.08)*7,0,1)*np.clip(N[:,1],0,1); C[:]*=(1-.22*t)[:,None]; l=np.clip((.30-P[:,1])*3,0,1); C[:]=C*(1-.35*l[:,None])+srgb(0xd8aa66)*.35*l[:,None]; C[:]*=(.90+.2*noise(P,9.))[:,None]; t=np.clip((P[:,2]-.60)*9,0,1)*np.clip((P[:,1]-.92)*7,0,1); C[:]=C*(1-t[:,None])+srgb(0x5a2c12)*t[:,None]
    s.paint.append(pb); body=s.mesh()
    h=Sculpt(.0042,int(8200*q),'head'); h.set(col=G,mat=1,k=.035,bone=b['head'],bs=.018,cs=.010,flow=(0,.3,-1))
    h.ell((0,1.475,.95),(.130,.125,.15)).cap((0,1.33,.80),(0,1.44,.92),.15,.14,bone=b['neck'],bs=.05)
    h.tube([(0,1.535,1.04),(0,1.485,1.15),(0,1.452,1.255)],[.058,.047,.038],k=.03,flow=(0,.5,-1)); h.ell((0,1.545,1.02),(.075,.045,.07),k=.03)
    for m,q_ in both:
        h.cap((m*.034,1.528,1.105),(m*.098,1.528,1.06),.024,.022,k=.028); h.ell((m*.088,1.415,1.03),(.062,.075,.095),k=.04,flow=(m*.6,-.4,-1)); h.ell((m*.040,1.402,1.222),(.049,.044,.066),k=.022,col=CR,flow=(m*.8,-.35,-.6),cs=.014)
        h.ell((m*.064,1.478,1.128),(.036,.031,.034),sub=True,k=.012,col=0x2a160a,cs=.004,mat=0); h.ell((m*.066,1.442,1.125),(.034,.016,.022),k=.016,col=0xe8c48a,cs=.010)
        h.ell((m*.118,1.592,.935),(.050,.056,.026),R=Rm(-8,m*22,-m*20),bone=b['ear'+q_],k=.018,bs=.008,col=0xb87c38); h.ell((m*.122,1.594,.962),(.034,.039,.020),R=Rm(-8,m*22,-m*20),sub=True,bone=b['ear'+q_],k=.010,col=0x9a6a44,cs=.006)
    h.cap((0,1.348,1.00),(0,1.338,1.185),.060,.040,bone=b['jaw'],k=.030,col=CR,cs=.02,flow=(0,-.3,-1)); h.ell((0,1.336,1.205),(.038,.030,.036),bone=b['jaw'],k=.02,col=0xf4e6c8,flow=(0,-1,-.2))
    h.ell((0,1.443,1.283),(.034,.020,.020),k=.008,col=0x5a2a20,mat=3,cs=.003); h.ell((0,1.428,1.290),(.012,.014,.012),k=.008,col=0x5a2a20,mat=3,cs=.003)
    for m,_ in both: h.ell((m*.019,1.437,1.300),(.0075,.006,.012),R=Rm(0,0,m*25),sub=True,k=.004,col=0x140606,cs=.002,mat=0); h.tube([(0,1.385,1.302),(m*.018,1.368,1.292),(m*.048,1.364,1.255),(m*.070,1.372,1.19),(m*.076,1.386,1.12)],[.0055,.006,.0065,.007,.005],sub=True,k=.005,col=0x120504,cs=.004,mat=0)
    h.tube([(0,1.42,1.300),(0,1.385,1.302)],.003,sub=True,k=.005,col=0x3a1a12,cs=.002,mat=0)
    def ph(M):
        P,N,C=M['P'],M['N'],M['C']; x=np.abs(P[:,0]); e=np.exp(-(((x-.064)/.040)**2+((P[:,1]-1.476)/.028)**2+((P[:,2]-1.13)/.05)**2)); C[:]=C*(1-.0*e[:,None]); t=np.exp(-(((x-.045)/.014)**2+((P[:,1]-1.440)/.035)**2+((P[:,2]-1.17)/.05)**2)); C[:]*=(1-.35*t)[:,None]; w=np.exp(-(((x-.03)/.03)**2+((P[:,1]-1.553)/.016)**2+((P[:,2]-1.09)/.05)**2)); C[:]=C*(1-.35*w[:,None])+srgb(0xf2dcae)*.35*w[:,None]
        for i in range(4):
            for j in range(3): d=np.linalg.norm(np.stack([x-(.030+.013*i),P[:,1]-(1.415-.012*j-.002*i)],-1),axis=1); C[:]*=(1-.55*np.exp(-(d/.0028)**2)*(P[:,2]>1.2))[:,None]
        C[:]*=(.90+.2*noise(P,22.))[:,None]
    h.paint.append(ph); head=h.mesh()
    # the mane: a mass of locks laid back from his face, down his neck and over his chest
    s=Sculpt(.012,int(2600*q)); s.set(col=0x8a4a1c,mat=1,k=.06,bone=b['neck'],bs=.09,cs=.03,flow=(0,-1,-.4)); s.ell((0,1.42,.80),(.225,.255,.16),bone=b['head']).ell((0,1.20,.66),(.235,.30,.22)).ell((0,.98,.68),(.17,.24,.14),bone=b['chest']).cap((0,1.42,.70),(0,1.25,.40),.17,.12,bone=b['chest']); mm=s.mesh(); mm['C']*=.6
    g=Geo(); rng=np.random.default_rng(4)
    # (round his face first: a proper frame of them, brightest nearest)
    for ring,(rx,ry,z,l,w,c0,c1,cnt,out) in enumerate([(.114,.128,1.00,.17,.021,0xa8662a,0xe8b45e,40,.55),(.140,.155,.965,.23,.026,0x9a5822,0xdc9c44,42,.6),(.160,.180,.92,.28,.030,0x824618,0xcc8636,42,.62),(.178,.200,.87,.33,.034,0x6e3814,0xb26c2c,40,.66),(.188,.214,.81,.36,.037,0x5c2c10,0x985424,36,.62),(.186,.214,.74,.38,.040,0x52260e,0x84461e,30,.5)]):
        for i in range(cnt):
            a=(i+.5*(ring&1))/cnt*2*math.pi+rng.normal(0,.05); sx,cy=math.sin(a),math.cos(a); p=(sx*rx,1.462+cy*ry-.012*ring,z+rng.normal(0,.008)); d=np.array([sx*out,cy*out*.75-.08,-.9+.05*ring]); L=l*(1+.45*max(0,-cy))*rng.uniform(.78,1.2); sn=unit((sx,cy,.35)); v=rng.uniform(.82,1.16)
            g.tuft(p,d,L,w*rng.uniform(.8,1.2),1,1,bone=b['head'] if cy>-.35 else b['neck'],bend=(sx*.10+rng.normal(0,.12),-1,-.05-.1*max(cy,0)),k=.50+.40*abs(sx),sn=sn,n=4,flat=.6); u=np.array([0,.35,.7,1])[:,None]; g.C[-1]=np.repeat((srgb(c0)*(1-u)+srgb(c1)*u)*v,4,0)
    V,N=mm['P'],mm['N']; ok=np.where((V[:,2]>.22)&(V[:,1]<1.62)&((V[:,2]<.82)|(V[:,1]<1.36)))[0]; pick=[]; T3=[]
    for i in rng.permutation(ok):
        if not T3 or np.min(np.linalg.norm(np.array(T3)-V[i],axis=1))>.047: pick.append(i); T3.append(V[i])
    for i in pick:
        p,n=V[i],N[i]; t=np.clip((1.45-p[1])/.6,0,1); bk=np.clip((.62-p[2])*4,0,1); d=unit(n*.42+np.array([0,-.75+.45*bk*max(n[1],0),-.35*(p[2]<.75)-.75*bk])); c=srgb(0x763a16)*(1-t)+srgb(0x4c230d)*t; hi=srgb(0xb87432)*(1-t)+srgb(0x9a5a28)*t; f=rng.uniform(.75,1.2); W=mm['W'][i]
        g.tuft(p-n*.02,d,.25*rng.uniform(.75,1.3),.034*rng.uniform(.8,1.15),1,1,bone=int(W.argmax()),bend=(rng.normal(0,.12),-1,-.1),k=.32,sn=n,n=4,flat=.6); u=np.array([0,.35,.7,1])[:,None]; g.C[-1]=np.repeat((c*(1-u)+hi*u)*f,4,0)
    # the tail's brush, elbows' feathering, chin's little beard, ear fluff
    for i in range(26): a=i*2.4; r=.018; d=unit((math.sin(a)*.6,math.cos(a)*.6,-.8)); g.tuft((math.sin(a)*r,.41+math.cos(a)*r,-1.27-.05*(i%3)),d,.17,.022,0x4a240e,0x7c4420,bone=b['t4'],bend=(0,-.6,-.6),k=.5,sn=unit((math.sin(a),math.cos(a),0)))
    for m,q_ in both:
        for i in range(7): g.tuft((m*.18,.70-.035*i,.36),(m*.1,-.5,-.8),.09,.018,0x8a4a1c,0xb87230,bone=b['fl'+q_] if i>1 else b['fu'+q_],k=.4,sn=(m,0,-.5))
        for i in range(8): a=-.9+i*.26; c=np.array([m*.120,1.578,.968]); g.tuft(c+np.array([m*math.sin(a)*.020,.018*math.cos(a)-.012,0]),(math.sin(a)*m*.5-m*.5,math.cos(a)*.5+.35,.6),.058,.007,0xb08a54,0xf0dcb0,bone=b['ear'+q_],k=.12,sn=(0,0,1))
    for i in range(22): a=(i/21-.5)*2.6; r=i%3; g.tuft((math.sin(a)*(.036-.007*r),1.318,1.182+math.cos(a)*(.020-.012*r)),(math.sin(a)*.5,-.8,.22*math.cos(a)-.25),(.050+.022*math.cos(a))*rng.uniform(.8,1.2),.0085,0xeedcb4,0xf4e6c6,bone=b['jaw'],k=.4,sn=unit((math.sin(a),0,math.cos(a))),bend=(0,-.8,-.8),ao0=.9)
    e=Geo()
    for m,q_ in both:
        z=unit((m*.20,-.02,1)); c=(m*.064,1.478,1.128); e.eye(c,.0275,z,0xd8902a,b['eye'+q_],pupil=.36,size=1.32,white=0xc8a878,rim=0x140a04); e.lid(c,.0290,z,0xb47c3c,b['lid'+q_]); e.lid(c,.0288,unit(z+np.array([0,-.1,0])),0xd2a058,b['head'],up=-1,cover=.8); e.P[-1]+=np.array([0,-.0055,0])
        for i in range(9): j=i%5; e.rod([(m*(.052+.007*j),1.408-.010*(i//5)-.002*j,1.252-.006*j),(m*(.12+.018*j),1.402-.022*(i//5)-.01*j,1.262-.035*j),(m*(.18+.022*j),1.372-.03*(i//5)-.022*j,1.235-.055*j)],[.0011,.0009,.0003],n=3,col=0xfff6e6,bone=b['head'],cap=False)
    return join([body,mm,head,g.mesh(len(B)),e.mesh(len(B))])
def eyelids(M,open_=.72):      # (for a picture: lids turned up out of the way)
    for i,(n,_,c) in enumerate(B):
        if n.startswith('lid'): w=M['W'][:,i]>.5; R=Rm(-62*open_,0,0); M['P'][w]=(M['P'][w]-c)@R.T+np.array(c); M['N'][w]=M['N'][w]@R.T
if __name__=='__main__':
    import time; t=time.time(); M=build(); eyelids(M); print(info(M),round(time.time()-t,1))
    sheet('lion',[shot(M,(2.4,1.7,3.6),(0,.85,.1),32,620,560),shot(M,(.35,1.5,2.75),(0,1.42,1.0),19,560,560),shot(M,(1.0,1.55,2.2),(0,1.45,1.08),16,480,560)]); sheet('lion2',[shot(M,(4.4,1.2,.0),(0,.8,.0),30,620,500),shot(M,(-2.2,1.8,-3.2),(0,.8,-.1),32,560,500)])
