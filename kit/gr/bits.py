import json, sys, numpy as np
from collections import Counter
def bits(id):
    q=json.load(open(f'shape_{id}.json'))[0]; p=np.array(q['p']).reshape(-1,3); I=np.array(q['i']).reshape(-1,3); par=list(range(len(p)))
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
    return p,I,list(g.values())
for id in ['op-palm-1','op-palm-2']:
    p,I,L=bits(id); c=Counter()
    for l in L:
        v=p[I[l].ravel()]
        if len(l)<=6: b=v[np.argsort(v[:,1])[:2]].mean(0); e=v[np.argmax(np.linalg.norm(v-b,axis=1))]; c[tuple((b/0.12).round().astype(int))]+=1
        else: print(id,len(l),'lo',v[v[:,1]<v[:,1].min()+.02].mean(0).round(2),'hi',v[v[:,1]>v[:,1].max()-.02].mean(0).round(2))
    print([(tuple(np.round(np.array(k)*.12,2)),n) for k,n in c.most_common(12)])
p,I,L=bits('op-tree-2')
for l in L:
    v=p[I[l].ravel()]
    if len(l)>4 : print('tree',len(l),'lo',v[v[:,1]<v[:,1].min()+.05].mean(0).round(2),'hi',v[v[:,1]>v[:,1].max()-.05].mean(0).round(2))
c=np.array([p[I[l].ravel()].mean(0) for l in L if len(l)<=4]); print(len(c), c.min(0).round(2), c.max(0).round(2)); print(np.histogram(c[:,1],8))
for id in ['op-baytree','op-rose','op-planter','sb-plantpot','xd-garland']:
    try: p,I,L=bits(id)
    except Exception as e: print(id,e); continue
    print(id, Counter((len(l), round(float(p[I[l].ravel()][:,1].mean()),1)) for l in L).most_common(24))
