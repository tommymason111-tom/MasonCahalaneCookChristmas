import json,sys,numpy as np;VIEW=len(sys.argv)>1
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from PIL import Image,ImageDraw
H=json.load(open('hands.json'));COLS=[(230,80,80),(240,170,60),(90,190,90),(80,140,240),(190,90,220),(150,150,150)]
out={};W=360;sheet=Image.new('RGB',(W*6,W*6),'white');n=0
for pid,p in H.items():
    kH=p['h']/1.68;out[pid]={}
    for nm,h in p['hands'].items():
        P=np.array(h['pos']).reshape(-1,3);T=np.array(h['tri']).reshape(-1,3);_,iu,inv=np.unique(np.round(P/2e-4).astype(int),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();X=P[iu];F=inv[T];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])]
        a,b=np.array(h['a']),np.array(h['b']);d=(b-a)/np.linalg.norm(b-a);s=(X-b)@d
        e=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);L=np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)
        # (edges also across each pair of triangles, so the way round isn't only along the edges)
        ed={}
        for t in F:
            for k in range(3): ed.setdefault(tuple(sorted((t[k],t[(k+1)%3]))),[]).append(t[(k+2)%3])
        x=np.array([v for v in ed.values() if len(v)==2 and v[0]!=v[1]]);x=np.unique(np.sort(x,1),axis=0);E=np.r_[e,x];LL=np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1)
        G=coo_matrix((np.r_[LL,LL],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(X),)*2).tocsr()
        src=np.where(s<s.min()+.02*kH)[0];D=dijkstra(G,indices=src,min_only=True);D[~np.isfinite(D)]=0
        G1=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(X),)*2).tocsr()
        par={};peak={};mem={};done=[]
        def find(q):
            while par[q]!=q: q=par[q]
            return q
        for j in np.argsort(-D):
            if D[j]<=0: continue
            R=sorted({find(k) for k in G1.indices[G1.indptr[j]:G1.indptr[j+1]] if k in par},key=lambda r:-peak[r])
            if not R: par[j]=j;peak[j]=D[j];mem[j]=[j];continue
            r=R[0];par[j]=r
            for c in R[1:]:
                if peak[c]-D[j]>=.016*kH and len(mem[c])>=6: done.append((c,D[j],list(mem[c])));
                if peak[c]-D[j]>=.016*kH and len(mem[c])>=6 and not any(q[0]==r for q in done): done.append((r,D[j],list(mem[r])))
                mem[r]+=mem[c];par[c]=r
            mem[r].append(j)
        done.sort(key=lambda q:-D[q[0]]-0*q[1])
        ax,wd=np.array(h['along']),np.array(h['width']);pm=np.array(h['palm']);c=X[s>-.08*kH].mean(0)
        # which is which: the thumb is the tip nearest the wrist; the rest in order round from it
        tips=[q[0] for q in done];th=min(tips,key=lambda t:D[t]);rest=sorted([t for t in tips if t!=th],key=lambda t:np.linalg.norm(X[t]-X[th]));order=rest+[th]
        DD,PR=dijkstra(G,indices=order,return_predecessors=True)
        def web(i,j):       # the way over the skin from one tip to the next: its lowest point is the web between them
            q=order[j];path=[q]
            while q!=order[i]: q=PR[i][q];path.append(q)
            return min(path,key=lambda q:D[q])
        w=[web(k,k+1) for k in range(3)];wt=web(4,0)
        # each point belongs to the tip it's nearest to over the skin; how long each finger is from its web: measured where the web's a real one, else the usual share of the hand's others
        own=np.argmin(DD,axis=0);STD=np.array([.075,.083,.075,.057])*kH;Ld=lambda k,q:DD[k,q]
        cand=[[] for _ in range(4)]
        for j in range(3): cand[j].append((j,Ld(j,w[j])));cand[j+1].append((j,Ld(j+1,w[j])))
        rat=np.array([[l/STD[k] for _,l in cand[k]][0] for k in range(4)]+[l/STD[k] for k in range(4) for _,l in cand[k][1:]]);good=np.sort(rat)[-3:].mean() if (rat>.72).sum()<3 else np.median(rat[rat>.72]);good=float(np.clip(good,.7,1.2))
        Ln=[]
        for k in range(4):
            g=[l for _,l in cand[k] if l>.78*good*STD[k]];Ln.append(np.mean(g) if g else good*STD[k])
        Ln.append(DD[4,wt]);fin=[]
        for k in range(5):
            sel=(own==k)&(DD[k]<Ln[k]*(1.15 if len(X)<=150 else 1));m=X[sel];L_=DD[k][sel]
            # the middle line: the middles of four slices down the finger, a line through them
            cs=[];tp=X[order[k]]
            for lo_,hi_ in (((.12,.45),(.35,.7),(.6,1.0)) if len(X)>150 else ((-.01,.5),(.4,1.15))):
                q=m[(L_>=lo_*Ln[k])&(L_<=hi_*Ln[k])]
                if len(q)>=4: cs.append((np.percentile(q,5,axis=0)+np.percentile(q,95,axis=0))/2)
            if len(cs)<2: cs=[tp,m.mean(0)]
            cs=np.array(cs);cen=cs.mean(0);u=np.linalg.svd(cs-cen)[2][0];u*=np.sign(u@(tp-cen));tt=((m-cen)@u).max();fin.append((cen+u*(tt-Ln[k]),cen+u*tt))
        sp=np.mean([np.linalg.norm(fin[k][0]-fin[k+1][0]) for k in range(3)]);R=.68*sp
        # each point's finger: the line it's nearest to, past its base
        best=np.full(len(X),9.);lab=-np.ones(len(X),int)
        for k,(bs,tp) in enumerate(fin):
            u=(tp-bs)/np.linalg.norm(tp-bs);ss_=(X-bs)@u;rr=np.linalg.norm((X-bs)-ss_[:,None]*u,axis=1);ok=(ss_>-.001*kH)&(rr<R*(1.2 if k==4 else 1.))&(rr<best);lab[ok]=k;best[ok]=rr[ok]
        out[pid][nm]={'r':round(float(R),4),'f':[[round(float(q),4) for q in np.r_[a_,b_]] for a_,b_ in fin]}
        sc=W/(.26*kH);pr=lambda Y:np.c_[W*.5+(Y-c)@wd*sc,W*.5-(Y-c)@ax*sc]
        im=Image.new('RGB',(W,W),(245,245,245));dr=ImageDraw.Draw(im);xy=pr(X);dep=(X-c)@pm
        for t in F[np.argsort(-dep[F].mean(1) if VIEW else dep[F].mean(1))]:
            ls=lab[t];k=max(ls,key=list(ls).count) if len(set(ls))<3 else -1;full=ls[0]==ls[1]==ls[2]
            col=COLS[k] if full and k>=0 else tuple((np.array(COLS[max(ls)])+np.array((215,205,195))*2)//3) if max(ls)>=0 else (215,205,195)
            if len({q for q in ls if q>=0})>1: col=(30,30,30)
            dr.polygon([tuple(xy[q]) for q in t],fill=col,outline=(120,110,100))
        for k,(bs,tp) in enumerate(fin): q=pr(np.array([bs,tp]));dr.line([tuple(q[0]),tuple(q[1])],fill='black',width=2)
        for q in w+[wt]: x,y=xy[q];dr.ellipse((x-3,y-3,x+3,y+3),fill='white',outline='black')
        dr.text((6,4),f'{pid} {nm[-1]} '+' '.join(f'{np.linalg.norm(tp-bs)/kH*100:.1f}' for bs,tp in fin)+f' r{R*100:.1f}',fill='black')
        sheet.paste(im,((n%6)*W,(n//6)*W));n+=1
sheet.crop((0,0,W*6,W*3)).save('fing.jpg',quality=88);json.dump(out,open('fingermarks.json','w'))
