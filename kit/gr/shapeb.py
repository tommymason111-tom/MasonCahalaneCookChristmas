import json, sys, numpy as np
for id in sys.argv[1:]:
    for q in json.load(open(f'shape_{id}.json')):
        p=np.array(q['p']).reshape(-1,3); I=np.array(q['i']).reshape(-1,3); T=p[I]; c=T.mean(1); r=np.hypot(c[:,0],c[:,2]); a=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2
        print(id,len(I),'box',p.min(0),p.max(0))
        # connected bits
        par=list(range(len(p)))
        def f(x):
            while par[x]!=x: par[x]=par[par[x]]; x=par[x]
            return x
        key={}
        for i,v in enumerate(map(tuple,p.round(4))): 
            if v in key: par[f(i)]=f(key[v])
            else: key[v]=i
        for t in I: par[f(t[0])]=f(t[1]); par[f(t[1])]=f(t[2])
        g={}
        for k,t in enumerate(I): g.setdefault(f(t[0]),[]).append(k)
        L=sorted(g.values(),key=lambda l:-len(l)); print(' bits',len(L))
        for l in L[:60]: b=T[l].reshape(-1,3); print('  ',len(l),'y',b[:,1].min().round(2),b[:,1].max().round(2),'x',b[:,0].min().round(2),b[:,0].max().round(2),'z',b[:,2].min().round(2),b[:,2].max().round(2))
