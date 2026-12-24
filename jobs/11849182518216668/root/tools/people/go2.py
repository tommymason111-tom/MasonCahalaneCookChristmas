# go2.py <id>: from the cut pieces: feet flat and pointing forward, each leg carried on up inside the clothes, everything written back out
import sys,pickle; from low import *
from scipy.spatial import ConvexHull
i=sys.argv[1];c=CFG[i];m,LI,CI,ax=pickle.load(open(f'{i}.pkl','rb'));hem=c['hem'];BIND=dict(sophie=(.06,.48,.115,.285),lisa=(.0663,.5101,.146,.2805),charli=(.058,.49,.132,.28),joan=(.065,.49,.115,.285),karen=(.058,.48,.095,.285),paul=(.06,.47,.063,.285),michael=(.068,.45,.11,.27))[i]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rot(ax_,a):
    ax_=ax_/np.linalg.norm(ax_);K=np.array([[0,-ax_[2],ax_[1]],[ax_[2],0,-ax_[0]],[-ax_[1],ax_[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);l=np.linalg.norm(v);return np.eye(3) if l<1e-7 else rot(v,np.arctan2(l,a@b))
def sole(P):
    # the flat the foot stands on (the biggest face of its outline from below) and which way it points
    q=P[P[:,1]<P[:,1].min()+.14];h=ConvexHull(q);n=h.equations[:,:3];a=h.area if 0 else np.array([np.linalg.norm(np.cross(q[s[1]]-q[s[0]],q[s[2]]-q[s[0]]))/2 for s in h.simplices]);lo=n[:,1]<-.75;best=None
    for k in np.where(lo)[0]:
        g=lo&((n@n[k])>np.cos(np.radians(4)));A=a[g].sum()
        if best is None or A>best[0]: best=(A,(n[g]*a[g][:,None]).sum(0))
    nn=best[1]/np.linalg.norm(best[1]);R=between(nn,np.array([0,-1.,0]));r=q@R.T;f=r[r[:,1]<r[:,1].min()+.012][:,[0,2]];hh=f[ConvexHull(f).vertices];b=None
    for an in np.radians(np.arange(-70,71,1)):
        d=np.array([np.sin(an),np.cos(an)]);e=np.array([d[1],-d[0]]);A=np.ptp(hh@d)*np.ptp(hh@e)
        if np.ptp(hh@d)>np.ptp(hh@e) and (b is None or A<b[0]): b=(A,an)
    return nn,R,b[1]
legs={};m.P0c=m.P.copy()
BARE=np.zeros(len(m.P))
if c.get('fill'):
    def ray0(o,d,tri,far):
        e1=tri[:,1]-tri[:,0];e2=tri[:,2]-tri[:,0];pv=np.cross(d,e2);det=(e1*pv).sum(1);ok=np.abs(det)>1e-12;det=np.where(ok,det,1);tv=o-tri[:,0];u=(tv*pv).sum(1)/det;qv=np.cross(tv,e1);v=(d*qv).sum(1)/det;w=(e2*qv).sum(1)/det;return (ok&(u>-1e-5)&(v>-1e-5)&(u+v<1+1e-5)&(w>1e-4)&(w<far)).any()
    tc=m.P[CI];tc=tc[tc[:,:,1].min(1)<1.];lo,hi=tc[:,:,1].min(1),tc[:,:,1].max(1);vv=np.unique(LI);w0=np.round(m.P[vv]*4000).astype(int);_,ui,wi=np.unique(w0,axis=0,return_index=True,return_inverse=True);wi=wi.ravel();b0_=np.zeros(len(ui))
    for q,a_ in enumerate(ui):
        p=m.P[vv[a_]];nm='L' if p[0]>0 else 'R';n_=p-np.array([np.polyval(ax[nm][0],p[1]),p[1],np.polyval(ax[nm][1],p[1])]);n_=n_/max(1e-6,np.linalg.norm(n_));cov=0
        for da in (-.35,0,.35):
            d=np.array([n_[0]*np.cos(da)+n_[2]*np.sin(da),0.,-n_[0]*np.sin(da)+n_[2]*np.cos(da)]);t_=tc[(lo<p[1])&(hi>p[1])];cov+=ray0(p+d*.001,d,t_,.14) if len(t_) else 0
        b0_[q]=1-cov/3
    lut=np.zeros(len(m.P),int);lut[vv]=wi;T=lut[LI];n=len(ui);e=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);W_=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();dg=np.maximum(np.asarray(W_.sum(1)).ravel(),1)
    for _ in range(3): b0_=.5*b0_+.5*(W_@b0_)/dg
    yk=m.P[vv[ui]][:,1];b0_*=1-ss(.44,.58,yk)      # (a thigh always goes behind the cloth: it's what comes up through the front of the dress mid-step)
    # (and only the way its slit opens: the front and outside of her left leg, the outside and back of her right; from behind, the back of the dress covers the ankle)
    pu=m.P[vv[ui]];sL=pu[:,0]>0;qx=np.where(sL,pu[:,0]-np.polyval(ax['L'][0],pu[:,1]),pu[:,0]-np.polyval(ax['R'][0],pu[:,1]));qz=np.where(sL,pu[:,2]-np.polyval(ax['L'][1],pu[:,1]),pu[:,2]-np.polyval(ax['R'][1],pu[:,1]));ph=np.degrees(np.arctan2(qx,qz));dd=np.abs((ph-np.where(sL,40,-100)+180)%360-180);b0_*=1-ss(np.where(sL,75,45),np.where(sL,110,80),dd)
    BARE[vv]=b0_[wi];print('bare',np.histogram(b0_,5)[0])
# (legs that stood back behind the body in the scan (Charli's and Nan's feet were 14 and 17 cm behind): brought forward under it, turned at the hip)
qz=(m.PW[:,1]>.7*1.7)&(m.PW[:,1]<.79*1.7)&(np.abs(m.PW[:,0])<.08*1.7);chz=(m.PW[qz,2].min()+m.PW[qz,2].max())/2;hipY=BIND[1]*1.7;fwd=0.
az=np.mean([np.polyval(ax[n][1],.10) for n in 'LR'])-chz
if i=='sophie':      # (her two legs stood differently in the scan: each turned at its own hip so they match)
    for s_,nm in ((1,'L'),(-1,'R')):
        vv=np.unique(LI);vv=vv[m.P[vv][:,0]*s_>0];H0=np.array([s_*BIND[0]*1.7,hipY,chz]);a0=np.array([np.polyval(ax[nm][0],.10),.10,np.polyval(ax[nm][1],.10)])-H0;a1=np.array([s_*.25,.10,chz-.06])-H0;R=between(a0,a1);m.P[vv]=(m.P[vv]-H0)@R.T+H0;m.N[vv]=m.N[vv]@R.T;print(nm,'turned at the hip',round(np.degrees(np.arccos((np.trace(R)-1)/2)),1))
        p=m.P[vv];mid=[]
        for a_ in np.linspace(.13,.44,9): z=p[np.abs(p[:,1]-a_)<.015];mid.append([(z[:,0].min()+z[:,0].max())/2,a_,(z[:,2].min()+z[:,2].max())/2])
        mid=np.array(mid);ax[nm]=(np.polyfit(mid[:,1],mid[:,0],1),np.polyfit(mid[:,1],mid[:,2],1));print('  knee',(np.polyval(ax[nm][0],.485)/1.7).round(3),(np.polyval(ax[nm][1],.485)/1.7).round(3),'ankle',(np.polyval(ax[nm][0],.13)/1.7).round(3),(np.polyval(ax[nm][1],.13)/1.7).round(3),'chz',(chz/1.7).round(3))
elif az<-.075:
    vv=np.unique(LI);fwd=np.arcsin((-.06-az)/(hipY-.10));q=m.P[vv]-np.array([0,hipY,chz]);R=rot(np.array([1.,0,0]),-fwd);m.P[vv]=q@R.T+np.array([0,hipY,chz]);m.N[vv]=m.N[vv]@R.T;p=m.P[vv];ax={}
    for s_,nm in ((1,'L'),(-1,'R')):
        mid=[]
        for a_ in np.linspace(.15,hem-.03,8):
            z=p[(p[:,0]*s_>0)&(np.abs(p[:,1]-a_)<.02)];
            if len(z)>4: mid.append([(z[:,0].min()+z[:,0].max())/2,a_,(z[:,2].min()+z[:,2].max())/2])
        mid=np.array(mid);ax[nm]=(np.polyfit(mid[:,1],mid[:,0],1),np.polyfit(mid[:,1],mid[:,2],1))
    print(' legs were',round(az,3),'behind: turned forward',round(np.degrees(fwd),1),'now',round(np.mean([np.polyval(ax[n][1],.10) for n in 'LR'])-chz,3))
for s,nm in ((1,'L'),(-1,'R')):
    I=LI[np.sign(m.P[LI].mean(1)[:,0])==s];l,w=comps(m,I);cc=np.bincount(l);I=I[cc[l]>=12] ;vid=np.unique(I);P=m.P[vid].copy();N=m.N[vid].copy();fx,fz=ax[nm];A=np.array([np.polyval(fx,.10),.10,np.polyval(fz,.10)]);d=np.array([fx[0],1.,fz[0]]);d/=np.linalg.norm(d);tgt=np.radians(s*c['yaw']);phi=0.
    n0,_,y0=sole(P)
    for it in range(4):
        Ry=rot(d,phi);P1=(P-A)@Ry.T+A;N1=N@Ry.T;nn,R,yw=sole(P1);wgt=1-ss(.085,.17,P1[:,1])
        # (the foot set flat about the ankle, easing out up the shin)
        ang=np.arccos(np.clip(-nn[1],-1,1));axr=np.cross(nn,[0,-1,0]);
        P2=P1.copy();N2=N1.copy()
        if ang>np.radians(.7):
            for q in range(len(P1)):
                if wgt[q]>0: Rq=rot(axr,ang*wgt[q]);P2[q]=(P1[q]-A)@Rq.T+A;N2[q]=N1[q]@Rq.T
        P2[:,1]-=P2[:,1].min()*wgt;_,_,yw=sole(P2);phi+=tgt-yw
        if abs(tgt-yw)<np.radians(1): break
    print(i,nm,'sole tilt was',round(np.degrees(ang),1),'pointed',round(np.degrees(y0),1),'now',round(np.degrees(yw),1),'turned',round(np.degrees(phi),1),'down',round(P[:,1].min(),3))
    m.P[vid]=P2;m.N[vid]=N2;legs[nm]=I
# (the legs' cut edges a millimetre in from the clothes', so the two are never taken for one surface)
key=lambda v:set(map(tuple,np.round(m.P0c[v]*20000).astype(int)))
bc=key(np.unique(CI))
for nm,I in legs.items():
    v=np.unique(I);q=v[[tuple(x) in bc for x in np.round(m.P0c[v]*20000).astype(int)]];cx=np.stack([np.polyval(ax[nm][0],m.P[q][:,1]),m.P[q][:,1],np.polyval(ax[nm][1],m.P[q][:,1])],1);d=cx-m.P[q];d/=np.linalg.norm(d,axis=1,keepdims=True);m.P[q]+=.0012*d
# (one leg's scan spoilt (a crumpled second layer in the calf): the other leg, mirrored, in its place)
MIR=dict(charli='L').get(i)
if MIR:
    o_='R' if MIR=='L' else 'L';I=legs[MIR];v,iv=np.unique(I,return_inverse=True);n0=len(m.P);m.P=np.concatenate([m.P,m.P[v]*[-1,1,1]]);m.N=np.concatenate([m.N,m.N[v]*[-1,1,1]]);m.U=np.concatenate([m.U,m.U[v]]);m.hw=np.r_[m.hw,m.hw[v]];m.kn=np.r_[m.kn,m.kn[v]];m.P0c=np.concatenate([m.P0c,m.P0c[v]*[-1,1,1]+5]);legs[o_]=iv.reshape(-1,3)[:,::-1]+n0;ax[o_]=(-ax[MIR][0],ax[MIR][1])
# (bare calves and shins: the scan's little dents and creases eased out, and lit as one smooth skin)
SK=dict(charli=(.13,.40),joan=(.12,.33),paul=(.15,.50),michael=(.15,.50)).get(i)
if SK:
    for nm,I in legs.items():
        v=np.unique(I);ky_=np.round(m.P[v]*8000).astype(int);_,w=np.unique(ky_,axis=0,return_inverse=True);w=w.ravel();n=w.max()+1;lut=np.zeros(len(m.P),int);lut[v]=w;X=np.zeros((n,3));X[w]=m.P[v];T=lut[I];e=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);e=e[e[:,0]!=e[:,1]];W_=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();dg=np.maximum(np.asarray(W_.sum(1)).ravel(),1)
        k=(ss(SK[0],SK[0]+.03,X[:,1])*(1-ss(SK[1]-.02,SK[1],X[:,1])))[:,None]
        for _ in range(6):
            for g in (.5,-.52): X=X+k*g*((W_@X)/dg[:,None]-X)
        m.P[v]=X[w];fn=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);N1=np.zeros((n,3));np.add.at(N1,T.ravel(),np.repeat(fn,3,0));N1/=np.maximum(np.linalg.norm(N1,axis=1,keepdims=True),1e-12)
        for _ in range(3): N1=.5*N1+.5*(W_@N1)/dg[:,None];N1/=np.maximum(np.linalg.norm(N1,axis=1,keepdims=True),1e-12)
        if (N1[w]*m.N[v]).sum(1).mean()<0: N1=-N1
        q=m.N[v]*(1-k[w])+N1[w]*k[w];m.N[v]=q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-9)
if c.get('fill'):
    for nm in legs: legs[nm]=legs[nm][m.P[legs[nm]][:,:,1].min(1)<.76]      # (nothing of a leg higher than the slits go)
# the clothes: scraps out
l,w=comps(m,CI);cc=np.bincount(l);lowc=np.zeros(len(cc),bool)
for q in range(len(cc)):
    if 0<cc[q]<30 and m.P[CI[l==q]].reshape(-1,3)[:,1].max()<c['top']+.05: lowc[q]=1
print(' cloth scraps out',cc[lowc].tolist());CI=CI[~lowc[l]]
# each leg carried on up inside
def ray(o,d,tri,far=.4):
    e1=tri[:,1]-tri[:,0];e2=tri[:,2]-tri[:,0];pv=np.cross(d,e2);det=(e1*pv).sum(1);ok=np.abs(det)>1e-12;det=np.where(ok,det,1);tv=o-tri[:,0];u=(tv*pv).sum(1)/det;qv=np.cross(tv,e1);v=(d*qv).sum(1)/det;w=(e2*qv).sum(1)/det;h=ok&(u>-1e-5)&(v>-1e-5)&(u+v<1+1e-5)&(w>1e-4)&(w<far);return w[h]
def cutat(I,F):
    # cut a set of triangles along F=0: the ones below, the ones above
    lo,hi=[],[];nP,nN,nU,nh,nk,nF=[],[],[],[],[],[];new={};n0=len(m.P);F=F.copy();F[np.abs(F)<1e-5]=1e-5
    def x(i,j):
        k=(min(i,j),max(i,j))
        if k not in new:
            i,j=k;t=F[i]/(F[i]-F[j]);new[k]=n0+len(nP);nP.append(m.P[i]*(1-t)+m.P[j]*t);v=m.N[i]*(1-t)+m.N[j]*t;nN.append(v/max(1e-9,np.linalg.norm(v)));nU.append(m.U[i]*(1-t)+m.U[j]*t);nh.append(0.);nk.append(0.);nF.append(0.)
        return new[k]
    for v in I:
        q=F[v]>0
        if q.all(): hi.append(list(v));continue
        if not q.any(): lo.append(list(v));continue
        k=0 if q[0]!=q[1] and q[0]!=q[2] else 1 if q[1]!=q[0] and q[1]!=q[2] else 2;a,b,d=v[k],v[(k+1)%3],v[(k+2)%3];(hi if q[k] else lo).append([a,x(a,b),x(a,d)]);(lo if q[k] else hi).extend([[x(a,b),b,d],[x(a,b),d,x(a,d)]])
    if nP: m.P=np.concatenate([m.P,nP]);m.N=np.concatenate([m.N,nN]);m.U=np.concatenate([m.U,nU]);m.hw=np.r_[m.hw,nh];m.kn=np.r_[m.kn,nk]
    return np.array(lo,int).reshape(-1,3),np.array(hi,int).reshape(-1,3),np.r_[F,nF]
BAND=c.get('band',.085)
hx,hy,kx,ky=[v*1.7 for v in BIND];K=22;newP,newN,newU,newI,newL=[],[],[],[],[];base=0
ct=m.P[CI];cb=ct[(ct[:,:,1].max(1)>hem-.03)&(ct[:,:,1].min(1)<c['up']+.05)]
for s,nm in ((1,'L'),(-1,'R')):
    I=legs[nm];T=m.P[I];fx,fz=ax[nm];zk=np.polyval(fz,max(hem,.40));cz=0.
    pts=[(.15,np.polyval(fx,.15),np.polyval(fz,.15)),(hem-.03,np.polyval(fx,hem-.03),np.polyval(fz,hem-.03))]
    zh=(cb.reshape(-1,3)[:,2].min()+cb.reshape(-1,3)[:,2].max())/2
    if hem<.2: pts=[(0,np.polyval(fx,.09),np.polyval(fz,.09)),(hem,np.polyval(fx,hem),np.polyval(fz,hem))]
    if hem<ky-.03: pts.append((ky,s*kx*.97+0*fx[0],np.polyval(fz,ky)*.6+.4*zh))
    pts.append((hy,s*hx,zh*.6));pts=np.array(pts);cen=lambda y:np.array([np.interp(y,pts[:,0],pts[:,1]),y,np.interp(y,pts[:,0],pts[:,2])])
    ths=np.arange(K)*2*np.pi/K;tl=T[(T[:,:,1].max(1)>hem-.12)]
    e,w=comps(m,I);ed=np.concatenate([np.stack([I[:,k],I[:,(k+1)%3]],1) for k in range(3)]);we=np.sort(w[ed],1);kk=we[:,0]*(w.max()+1)+we[:,1];u,ix,cn=np.unique(kk,return_index=True,return_counts=True);bv=np.unique(ed[ix[cn==1]]);bv=bv[m.P[bv][:,1]>hem-.03]
    # how high the leg's own skin goes, each way round
    yb=np.zeros(K)
    for k,t in enumerate(ths):
        dv=m.P[bv]-np.array([cen(y) for y in m.P[bv][:,1]]);a=np.arctan2(dv[:,0],dv[:,2]);da=np.abs((a-t+np.pi)%(2*np.pi)-np.pi);q=da<.35;yb[k]=m.P[bv][q][:,1].min() if q.any() else np.median(m.P[bv][:,1])
    yb=np.minimum(yb,np.minimum(np.roll(yb,1),np.roll(yb,-1)))
    # (THE LEG CUT ALONG ONE GENTLE CURVE just under the hem, and its own skin carried on up from there, mirrored: the same skin on both sides of the line, so there's no line to see)
    Fm=np.stack([np.ones(K),np.sin(ths),np.cos(ths),np.sin(2*ths),np.cos(2*ths)],1);co=np.linalg.lstsq(Fm,yb,rcond=None)[0];co[0]+=(yb-Fm@co).min()-c.get('mar',.012);yc=lambda t:np.stack([np.ones_like(t),np.sin(t),np.cos(t),np.sin(2*t),np.cos(2*t)],-1)@co
    def polar(p): o=np.array([cen(y) for y in p[:,1]]);d=p-o;return np.arctan2(d[:,0],d[:,2]),np.hypot(d[:,0],d[:,2])
    F=np.full(len(m.P),-9.);v=np.unique(I);t_,_=polar(m.P[v]);F[v]=m.P[v][:,1]-yc(t_);
    if c.get('keep'):
        yc=lambda t:np.full_like(np.atleast_1d(t),c['keep']);F=np.where(F<-8,-9.,-1.)
    else: I,_,F=cutat(I,F)
    v=np.unique(I);t_,r_=polar(m.P[v]);F=np.full(len(m.P),-9.);F[v]=m.P[v][:,1]-yc(t_);rim=v[np.abs(F[v])<2e-4]
    _,Bd,F2=cutat(I,F+BAND);legs[nm]=I;y0=yc(ths)+(BAND-.03 if not c.get('keep') else 0);tl=m.P[I];tl=tl[tl[:,:,1].max(1)>hem-.12];y00=yc(ths)
    ups=c['up']
    if c.get('keep'): tr=np.linspace(-3,3,24);rr=np.full(24,.034)
    else: tr,rr=polar(m.P[rim]);od=np.argsort(tr);tr,rr=tr[od],rr[od]
    rcut=lambda t:np.interp((t+np.pi)%(2*np.pi)-np.pi,np.r_[tr[-1]-2*np.pi,tr,tr[0]+2*np.pi],np.r_[rr[-1],rr,rr[0]]);rk=rcut(ths);rm=np.median(rk)
    # how far out it may go: never as far as the clothes; easing from the rim's own shape to a plain round thigh
    H_=np.arange(0,ups-y00.min()+.02,.012);Q=np.zeros((len(H_),K))
    for j,h_ in enumerate(H_):
        for k,t in enumerate(ths):
            y=y00[k]+h_;q=ray(cen(y),np.array([np.sin(t),0,np.cos(t)]),cb,.3);g=rm*(1+(.55*ss(ky,hy,y) if hem<ky+.05 else .25*ss(hem,hy,y)));b=ss(0,.12,h_);Q[j,k]=min(rk[k]*(1-b)+g*b,max(.02,(q.min() if len(q) else 9)-.009) if h_>.004 else 9)
    for _ in range(3): Q[1:]=np.minimum(Q[1:],.5*Q[1:]+.25*(np.roll(Q[1:],1,1)+np.roll(Q[1:],-1,1)));Q[1:-1]=np.minimum(Q[1:-1],.5*Q[1:-1]+.25*(Q[:-2]+Q[2:]))
    Q=np.maximum(Q,.012)
    def R_(t,h):
        a=np.atleast_1d((t%(2*np.pi))/(2*np.pi)*K);k0=np.floor(a).astype(int)%K;f=a-np.floor(a);b=np.clip(np.atleast_1d(h)/.012,0,len(H_)-1.001);j=b.astype(int);g=b-j;return (Q[j,k0]*(1-f)+Q[j,(k0+1)%K]*f)*(1-g)+(Q[j+1,k0]*(1-f)+Q[j+1,(k0+1)%K]*f)*g
    # the mirrored band
    if c.get('keep'): Bd=I[:1];BAND=.03
    v,iv=np.unique(Bd,return_inverse=True);T_=iv.reshape(-1,3)[:,::-1];tb,_=polar(m.P[v]);h=np.maximum(0,yc(tb)-m.P[v][:,1]);h[h<3e-4]=0;rb=R_(tb,h)+(rcut(tb)-R_(tb,np.zeros_like(h)))*(1-ss(0,.03,h));yy=yc(tb)+h;XB=np.array([cen(y) for y in yy])+np.stack([np.sin(tb)*rb,0*rb,np.cos(tb)*rb],1);z0=h==0;XB[z0]=m.P[v][z0]
    fn=np.cross(XB[T_[:,1]]-XB[T_[:,0]],XB[T_[:,2]]-XB[T_[:,0]]);ky_=np.round(XB*20000).astype(int);_,wk=np.unique(ky_,axis=0,return_inverse=True);wk=wk.ravel();NB=np.zeros((wk.max()+1,3));np.add.at(NB,wk[T_].ravel(),np.repeat(fn,3,0));NB=NB[wk];NB/=np.maximum(np.linalg.norm(NB,axis=1,keepdims=True),1e-9)
    if (NB*m.N[v]).sum(1).mean()<0: NB=-NB;T_=T_[:,::-1]
    b=ss(0,.025,h)[:,None];NB=NB*b+m.N[v]*(1-b)*np.where(True,1,1);NB/=np.maximum(np.linalg.norm(NB,axis=1,keepdims=True),1e-9);bo=len(newP);band0=T_[:0]+bo;newP+=list(XB);newN+=list(NB);newU+=list(m.U[v]);band=T_+bo
    rows=int(np.ceil((ups-y0.min())/.034));G=np.zeros((rows+1,K,3))
    for j in range(rows+1):
        for k in range(K): y=y0[k]+(ups-y0[k])*j/rows;G[j,k]=[ths[k],y,R_(ths[k],y-y00[k])[0]-.002]
    b0=base+len(newP);X=np.array([[cen(G[j,k,1])+np.array([np.sin(G[j,k,0]),0,np.cos(G[j,k,0])])*G[j,k,2] for k in range(K)] for j in range(rows+1)]);
    CX=np.array([[cen(X[j,k,1]) for k in range(K)] for j in range(rows+1)])
    if c.get('fill'):      # (a leg the slit shows is whole but for where the dress lay on it: a plain leg just inside it, all the way up, shows there instead of nothing)
        f0,f1=c['fill'];rows=int(np.ceil((f1-f0)/.03));ys=np.linspace(f0,f1,rows+1);tl=m.P[I];X=np.zeros((rows+1,K,3));CX=X.copy();Rr=np.full((rows+1,K),np.nan);Rc=np.full((rows+1,K),.2);oc=[]
        for y in ys: z=tl.reshape(-1,3);z=z[np.abs(z[:,1]-min(y,.76))<.02];oc.append([(z[:,0].min()+z[:,0].max())/2,(z[:,2].min()+z[:,2].max())/2])
        oc=np.array(oc);co_=np.polyfit(ys,oc,3);oc=np.stack([np.polyval(co_[:,q],ys) for q in (0,1)],1)
        for j,y in enumerate(ys):
            o=np.array([oc[j,0],y,oc[j,1]]);a1=tl[(tl[:,:,1].min(1)<y)&(tl[:,:,1].max(1)>y)];a2=m.P[CI];a2=a2[(a2[:,:,1].min(1)<y)&(a2[:,:,1].max(1)>y)]
            for k,t in enumerate(ths):
                d=np.array([np.sin(t),0,np.cos(t)]);q=ray(o,d,a1,.13) if len(a1) else [];q2=ray(o,d,a2,.2)
                if len(q): Rr[j,k]=q.max()
                if len(q2): Rc[j,k]=q2.min()
            g=np.isfinite(Rr[j]);Rr[j]=np.interp(ths,np.r_[ths[g]-2*np.pi,ths[g],ths[g]+2*np.pi],np.tile(Rr[j][g],3)) if g.sum()>3 else Rr[j-1]
        own=Rr.copy()
        for _ in range(3): Rr=np.minimum(Rr,(Rr+np.roll(Rr,1,1)+np.roll(Rr,-1,1))/3);Rr[1:-1]=np.minimum(Rr[1:-1],(Rr[1:-1]+Rr[:-2]+Rr[2:])/3)
        Rr=np.maximum(np.minimum(Rr-.003,Rc-.008),.02);print('  fill r',Rr.mean(1).round(3))
        for j,y in enumerate(ys):
            for k,t in enumerate(ths): CX[j,k]=[oc[j,0],y,oc[j,1]];X[j,k]=CX[j,k]+np.array([np.sin(t),0,np.cos(t)])*Rr[j,k]
    gu=np.roll(X,-1,1)-np.roll(X,1,1);gv=np.gradient(X,axis=0);nn=np.cross(gv,gu);nn/=np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-9);dr=X-CX;sg=np.sign((nn*dr).sum(2));sg[sg==0]=1;nn*=sg[...,None]
    # its colour: one plain spot of the leg's own skin just under the hem
    T=m.P[I];b3=T.mean(1);q=np.where((b3[:,1]>hem-.10)&(b3[:,1]<hem-.01))[0];
    if c.get('fill'):      # (the skin beside where it's missing)
        ed=np.concatenate([np.stack([I[:,k],I[:,(k+1)%3]],1) for k in range(3)]);_,w=comps(m,I);we=np.sort(w[ed],1);kk=we[:,0]*(w.max()+1)+we[:,1];u,ix,cn=np.unique(kk,return_index=True,return_counts=True);bv=np.unique(ed[ix[cn==1]]);bv=bv[(m.P[bv][:,1]>.42)&(m.P[bv][:,1]<.70)];q=np.where(cKDTree(m.P[bv]).query(b3)[0]<.05)[0]
    cc_,sd_=tricol(m,None) if 0 else (samp(m,np.einsum('bk,tkc->tbc',B,m.U[I[q]])).mean(1),samp(m,np.einsum('bk,tkc->tbc',B,m.U[I[q]])).std(1).mean(1));md=np.median(cc_,0);best=np.argmin(np.abs(cc_-md).sum(1)+3*sd_ if not c.get('dark') else np.where(cc_.mean(1)<.12,9,cc_.mean(1))+2*sd_);uv=m.U[I[q[best]]].mean(0)
    for j in range(rows+1):
        for k in range(K): newP.append(X[j,k]);newN.append(nn[j,k]);newU.append(uv)
    t=[]
    for j in range(rows):
        for k in range(K):
            a_,b_=b0+j*K+k,b0+j*K+(k+1)%K;c_,d_=a_+K,b_+K;t+=[[a_,b_,d_],[a_,d_,c_]]
    t.append;f=np.cross(newP[t[0][1]-base]-newP[t[0][0]-base],newP[t[0][2]-base]-newP[t[0][0]-base]);
    if f@newN[t[0][0]-base]<0: t=[[x[0],x[2],x[1]] for x in t]
    newL.append((nm,np.array(t),band if not c.get('keep') else band[:0]));print(' ',nm,'cut at',yc(ths).round(3)[[0,5,11,16]],'band',len(band),'inside leg',len(t),'tris from',y0.min().round(3),'to',ups,'r',G[:,:,2].mean(1).round(3)[[0,rows//2,-1]])
base=len(m.P);BARE=np.r_[BARE,np.zeros(base-len(BARE)),np.zeros(len(newP))];newL=[(a,t+base,b+base) for a,t,b in newL];m.P=np.concatenate([m.P,newP]);m.N=np.concatenate([m.N,newN]);m.U=np.concatenate([m.U,newU]);m.hw=np.r_[m.hw,np.zeros(len(newP))];m.kn=np.r_[m.kn,np.zeros(len(newP))]
pc=m.P[CI].mean(1)[:,1]
Is=[(1,CI)]+[(2 if nm=='L' else 3,np.concatenate([legs[nm],bd,t])) for nm,t,bd in newL]
# the clothes' own points: only those low down are marked (the rest of the body isn't)
P,N,U,H,Kn,La,I=[],[],[],[],[],[],[];off=0;Br=[]
for lb,J in Is:
    v,inv=np.unique(J,return_inverse=True);p=m.P[v];P.append(p);N.append(m.N[v]);U.append(m.U[v]);H.append(m.hw[v]);Kn.append(m.kn[v]);Br.append(BARE[v]);La.append(np.where(p[:,1]<c['top']+.08,1,0) if lb==1 else np.full(len(v),lb));I.append(inv.reshape(-1,3)+off);off+=len(v)
P,N,U,H,Kn,La,I=[np.concatenate(x) for x in (P,N,U,H,Kn,La,I)]
P0=P.copy();P0[:,1]+=m.y0*m.k;P0/=m.k;import os;out=L+f'q_{i}';os.makedirs(out,exist_ok=True)
for f,a,t in (('pos',P0,'f4'),('nrm',N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9),'f4'),('uv',U,'f4'),('idx',I,'u4'),('hw',H,'f4'),('kn',Kn,'f4'),('part',La,'f4'),('bare',np.concatenate(Br),'f4')): a.astype(t).tofile(f'{out}/{f}.bin')
print(i,'points',len(P),'tris',len(I),'min y',P[:,1].min().round(4),'labels',np.bincount(La.astype(int)))
