# low.py <id> : the lower half taken apart cleanly: clothes one piece, each leg its own piece carried on up inside the clothes, cut along one smooth line
import sys; from lib import *
from scipy.spatial import cKDTree
CFG=dict(
 sophie=dict(hem=.40,top=.84,up=.86,yaw=8,skirt=1,keep=.42,fill=(.42,.78)),
 lisa=dict(hem=.10,top=.55,up=.50,yaw=8,skirt=1,band=.02,keep=.05,dark=1),
 charli=dict(hem=.34,top=.62,up=.53,yaw=8,skirt=1),
 joan=dict(hem=.325,top=.80,up=.62,yaw=8,skirt=1,tubes=1),
 karen=dict(hem=.60,top=.80,up=.80,yaw=6,skirt=1),
 paul=dict(hem=.455,top=.62,up=.60,yaw=8,inner=2.2),
 michael=dict(hem=.46,top=.64,up=.59,yaw=8))
def sub(m,edge,ymax,rounds=3,al=.65):
    # long edges low down split in two, the new points rounded out by the skin's own normals (a scan's legs are 4-5 cm triangles)
    for it in range(rounds):
        weld(m);nw=np.zeros((m.n,3));np.add.at(nw,m.w,m.N);cn=np.linalg.norm(nw,axis=1,keepdims=True);cnt=np.bincount(m.w,minlength=m.n)[:,None];soft=(cn/cnt)[:,0]>.85;nw/=np.maximum(cn,1e-9)
        T=m.T;E=np.sort(T[:,[[0,1],[1,2],[2,0]]].reshape(-1,2),1);key=E[:,0]*m.n+E[:,1];uk,inv=np.unique(key,return_inverse=True);ea,eb=uk//m.n,uk%m.n
        pa,pb=m.PW[ea],m.PW[eb];le=np.linalg.norm(pa-pb,axis=1);mid=(pa+pb)/2;split=(le>edge(mid))&(mid[:,1]<ymax)
        if not split.any(): break
        na,nb=nw[ea],nw[eb];qa=mid-((mid-pa)*na).sum(1,keepdims=True)*na;qb=mid-((mid-pb)*nb).sum(1,keepdims=True)*nb;off=al*((qa+qb)/2-mid);ok=soft[ea]&soft[eb]&((na*nb).sum(1)>.3);off[~ok]=0
        ol=np.linalg.norm(off,axis=1,keepdims=True);off*=np.minimum(1,.12*le[:,None]/np.maximum(ol,1e-9));mid=mid+off
        S=split[inv.ravel()].reshape(-1,3);tid=inv.ravel().reshape(-1,3);I=m.I;new={};nP=[];nN=[];nU=[];nh=[];nk=[];n0=len(m.P)
        def mp(i,j,e):
            k=(min(i,j),max(i,j))
            if k not in new:
                new[k]=n0+len(nP);nP.append(mid[e]);v=m.N[i]+m.N[j];nN.append(v/max(1e-9,np.linalg.norm(v)));nU.append((m.U[i]+m.U[j])/2);nh.append((m.hw[i]+m.hw[j])/2);nk.append(max(m.kn[i],m.kn[j]))
            return new[k]
        out=[I[~S.any(1)]];ex=[]
        for f in np.where(S.any(1))[0]:
            v=I[f];s=S[f];e=tid[f];q=[mp(v[k],v[(k+1)%3],e[k]) if s[k] else -1 for k in range(3)];c=s.sum()
            if c==3: ex+=[[v[0],q[0],q[2]],[q[0],v[1],q[1]],[q[2],q[1],v[2]],[q[0],q[1],q[2]]]
            elif c==1:
                k=int(np.argmax(s));a,b,d=v[k],v[(k+1)%3],v[(k+2)%3];ex+=[[a,q[k],d],[q[k],b,d]]
            else:
                k=int(np.argmin(s));a,b,d=v[k],v[(k+1)%3],v[(k+2)%3];qb,qd=q[(k+1)%3],q[(k+2)%3]      # edge a-b whole; b-d and d-a cut
                ex+=[[qd,qb,d]]
                if np.linalg.norm(m.P[a]-mid[e[(k+1)%3]])<np.linalg.norm(m.P[b]-mid[e[(k+2)%3]]): ex+=[[a,b,qb],[a,qb,qd]]
                else: ex+=[[a,b,qd],[b,qb,qd]]
        m.P=np.concatenate([m.P,nP]);m.N=np.concatenate([m.N,nN]);m.U=np.concatenate([m.U,nU]);m.hw=np.concatenate([m.hw,nh]);m.kn=np.concatenate([m.kn,nk]);m.I=np.concatenate([out[0],np.array(ex,int)])
    weld(m)
def axes(m,hem):
    ax={}
    for s,nm in ((1,'L'),(-1,'R')):
        q=(m.PW[:,0]*s>0)&(m.PW[:,1]>.14)&(m.PW[:,1]<hem-.03);p=m.PW[q];ys=np.linspace(.15,hem-.03,8);mid=[]
        for a,b in zip(ys[:-1],ys[1:]):
            z=p[(p[:,1]>=a-.02)&(p[:,1]<b+.02)]
            if len(z)>4: mid.append([(z[:,0].min()+z[:,0].max())/2,(a+b)/2,(z[:,2].min()+z[:,2].max())/2])
        mid=np.array(mid);ax[nm]=(np.polyfit(mid[:,1],mid[:,0],1),np.polyfit(mid[:,1],mid[:,2],1))
    return ax
def hits(m,ids,ax,side,cand):
    # from the leg's line straight out to each triangle's middle: how many skins are crossed on the way
    C=m.C;out=np.zeros(len(ids),int);a=m.PW[m.T[cand]];ylo,yhi=a[:,:,1].min(1),a[:,:,1].max(1);cs=np.where(C[cand][:,0]>0,1,-1)
    for n,i in enumerate(ids):
        nm='L' if side[i]>0 else 'R';y=C[i,1]+1e-5;o=np.array([np.polyval(ax[nm][0],y),y,np.polyval(ax[nm][1],y)]);d=C[i]-o;d[1]=0;R=np.linalg.norm(d)
        if R<1e-4: continue
        d/=R;q=np.where((ylo<y)&(yhi>y)&(cand!=i))[0];t=a[q];e1=t[:,1]-t[:,0];e2=t[:,2]-t[:,0];pv=np.cross(d,e2);det=(e1*pv).sum(1);ok=np.abs(det)>1e-12;det=np.where(ok,det,1);tv=o-t[:,0];u=(tv*pv).sum(1)/det;qv=np.cross(tv,e1);v=(d*qv).sum(1)/det;w=(e2*qv).sum(1)/det;h=ok&(u>-1e-6)&(v>-1e-6)&(u+v<1+1e-6)&(w>1e-4)&(w<R-.002);
        z=np.sort(w[h]);out[n]=0 if len(z)==0 else 1+(np.diff(z)>.002).sum()
    return out
def label(m,c,ax):
    hem,top=c['hem'],c['top'];C=m.C;sel=C[:,1]<top+.05;ids=np.where(sel)[0];col=np.zeros((len(m.T),3));sd=np.zeros(len(m.T));col[ids],sd[ids]=tricol(m,sel)
    fe=np.concatenate([col,sd[:,None]*1.5,(col[:,:1]-col[:,2:])],1);lum=col.mean(1,keepdims=True);fe=np.concatenate([fe,col/np.maximum(lum,.04)*.35],1);side=np.where(C[:,0]>0,1,-1);dx=np.zeros((len(C),2))
    for s,nm in ((1,'L'),(-1,'R')):
        q=side==s;dx[q]=np.stack([C[q,0]-np.polyval(ax[nm][0],C[q,1]),C[q,2]-np.polyval(ax[nm][1],C[q,1])],1)
    r=np.linalg.norm(dx,axis=1);fout=(m.FN[:,[0,2]]*dx).sum(1)/np.maximum(r,1e-6);legS=(C[:,1]>.14)&(C[:,1]<hem-.03);cl=(C[:,1]>hem+.03)&(C[:,1]<top+.05);clF=fe[cl&(r>np.percentile(r[cl],60))]
    kl,kc=cKDTree(fe[legS]),cKDTree(clF);u=np.zeros(len(C));u[ids]=np.log((kc.query(fe[ids],5)[0].mean(1)+.01)/(kl.query(fe[ids],5)[0].mean(1)+.01))
    zi=np.where(sel&(C[:,1]>hem-.05)&(r<.17))[0];cand=np.where((C[:,1]>hem-.12)&(C[:,1]<top+.12))[0];h=np.full(len(C),9);h[zi]=hits(m,zi,ax,side,cand)
    N=len(ids);pos=-np.ones(len(C),int);pos[ids]=np.arange(N);y=C[ids,1];U=u[ids].clip(-2.5,2.5);above=y>hem-.015
    U=U+np.where(above&(fout[ids]<-.15),-1.8,0)+np.where(above&(fout[ids]>.15)&(h[ids]==0),c.get('inner',.9),0)+np.where(above&(fout[ids]>.15)&(h[ids]>=1),-1.2,0)
    ar=np.sqrt(m.A[ids]/np.median(m.A[ids])).clip(.3,3);cs=np.maximum(U,0)*ar;ct=np.maximum(-U,0)*ar;cs[y<hem-.03]=1e3;ct[y<hem-.03]=0;ct[y>top]=1e3;cs[y>top]=0
    a,b,e=adj(m,sel);le=np.linalg.norm(m.PW[e[:,0]]-m.PW[e[:,1]],axis=1);d=(m.FN[a]*m.FN[b]).sum(1);conc=((C[b]-C[a])*m.FN[a]).sum(1)>1e-5;w=1.2*le/.015*np.where(conc,np.exp(-3*np.maximum(0,1-d)),1.0)
    i,j,SS,TT,K=pos[a],pos[b],N,N+1,1000;v=np.round(np.concatenate([w,w,cs,ct])*K).astype(np.int32);g=csr_matrix((v,(np.concatenate([i,j,np.full(N,SS),np.arange(N)]),np.concatenate([j,i,np.arange(N),np.full(N,TT)]))),shape=(N+2,N+2));f=maximum_flow(g,SS,TT);res=g-f.flow;res.data=np.where(res.data>0,res.data,0);res.eliminate_zeros();o=breadth_first_order(res,SS,return_predecessors=False);lg=np.zeros(N,bool);lg[o[o<N]]=1
    leg=np.zeros(len(C),bool);leg[ids]=lg;return leg,side
def isocut(m,leg,it=4,zone=None):
    # the line between leg and clothes smoothed over the skin and cut straight through the triangles
    F=np.zeros(m.n);c=np.zeros(m.n);np.add.at(F,m.T.ravel(),np.repeat(np.where(leg,1.,-1.),3)*np.repeat(np.maximum(m.A,1e-9),3));np.add.at(c,m.T.ravel(),np.repeat(np.maximum(m.A,1e-9),3));F/=c
    e=np.unique(np.sort(m.T[:,[0,1,1,2,2,0]].reshape(-1,2),1),axis=0);e=e[e[:,0]!=e[:,1]];W=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(m.n,m.n)).tocsr();dg=np.asarray(W.sum(1)).ravel()
    for _ in range(it): F=.4*F+.6*(W@F)/np.maximum(dg,1)
    F[np.abs(F)<.02]=.02;s=F>0;I=m.I;sv=s[m.w[I]];mix=sv.any(1)&~sv.all(1);keepL=I[sv.all(1)];keepC=I[~sv.any(1)];nP,nN,nU,nh,nk=[],[],[],[],[];new={};n0=len(m.P)
    def cross_(i,j,own):
        k=(min(i,j),max(i,j),own)
        if k not in new:
            i,j=k[0],k[1];fi,fj=F[m.w[i]],F[m.w[j]];t=min(.95,max(.05,fi/(fi-fj)));new[k]=n0+len(nP);nP.append(m.P[i]*(1-t)+m.P[j]*t);v=m.N[i]*(1-t)+m.N[j]*t;nN.append(v/max(1e-9,np.linalg.norm(v)));nU.append(m.U[i]*(1-t)+m.U[j]*t);nh.append(0.);nk.append(0.)
        return new[k]
    out={1:[],0:[]}
    for f in np.where(mix)[0]:
        v=I[f];q=sv[f];k=0 if q[0]!=q[1] and q[0]!=q[2] else 1 if q[1]!=q[0] and q[1]!=q[2] else 2;a,b,d=v[k],v[(k+1)%3],v[(k+2)%3];la=int(q[k]);lb=1-la
        out[la].append([a,cross_(a,b,la),cross_(a,d,la)]);out[lb]+= [[cross_(a,b,lb),b,d],[cross_(a,b,lb),d,cross_(a,d,lb)]]
    m.P=np.concatenate([m.P,nP]);m.N=np.concatenate([m.N,nN]);m.U=np.concatenate([m.U,nU]);m.hw=np.concatenate([m.hw,nh]);m.kn=np.concatenate([m.kn,nk])
    A=np.concatenate([keepL,np.array(out[1],int).reshape(-1,3)]);Bc=np.concatenate([keepC,np.array(out[0],int).reshape(-1,3)]);return A,Bc
def comps(m,I):
    key=np.round(m.P*4000).astype(int);_,w=np.unique(key,axis=0,return_inverse=True);w=w.ravel();T=w[I];n=w.max()+1;g=coo_matrix((np.ones(3*len(T)),(T.ravel(),T[:,[1,2,0]].ravel())),shape=(n,n));_,l=connected_components(g,False);return l[T[:,0]],w
def loops(I,w):
    # open edges, joined into loops (by point): list of [ (vertex index, ...) in order ]
    T=w[I];e=np.concatenate([np.stack([I[:,k],I[:,(k+1)%3]],1) for k in range(3)]);we=w[e];key=np.sort(we,1);kk=key[:,0]*(w.max()+1)+key[:,1];u,ix,c=np.unique(kk,return_index=True,return_counts=True);b=e[ix[c==1]];wb=w[b];nx={}
    for (i,j),(a,d) in zip(b,wb):
        if a!=d: nx.setdefault(a,[]).append((d,i,j))
    L_=[];used=set()
    for st in list(nx):
        if st in used: continue
        lo=[];cur=st
        while cur not in used and cur in nx:
            used.add(cur);d,i,j=nx[cur][0];lo.append(i);cur=d
        if len(lo)>2: L_.append((lo,cur==st))
    return L_
