import gzip,json,struct,sys,numpy as np
from collections import Counter,defaultdict
for id in ('mighty','snow','sunny','tinsel'):
    b=gzip.open(f'assets/suits/{id}.geo').read(); n=struct.unpack('<I',b[:4])[0]; J=json.loads(b[4:4+n]); o=4+n; at=J['at']; N=J['n']
    q=np.frombuffer(b,'<u2',N*3,o+at['pos']).reshape(-1,3)/65535.; P=np.array(J['lo'])+q*(np.array(J['hi'])-np.array(J['lo']))
    ix=np.frombuffer(b,'<u2' if N<65536 else '<u4',J['tris']*3,o+at['ix']).astype(int); L=ix[J['cut']:]; T=L.reshape(-1,3)
    X=np.c_[P[:,0],P[:,2],-P[:,1]]; U=np.unique(L); A=X[U]
    print(id,'tris',len(T),'verts',len(U),'lo',A.min(0).round(3),'hi',A.max(0).round(3),J.get('bare'),J.get('reel'))
    km={}; wid={i:km.setdefault(tuple(np.round(X[i]*1e4).astype(int)),i) for i in U}
    E=Counter()
    for a,b2,c in T:
        a,b2,c=wid[a],wid[b2],wid[c]
        for e in ((a,b2),(b2,c),(c,a)): E[tuple(sorted(e))]+=1
    adj=defaultdict(list)
    for (a,c),k in E.items():
        if k==1: adj[a].append(c); adj[c].append(a)
    seen=set()
    for s in list(adj):
        if s in seen: continue
        st=[s]; comp=[]
        while st:
            x=st.pop()
            if x in seen: continue
            seen.add(x); comp.append(x); st+=adj[x]
        c=X[comp]; print('  loop',len(comp),'mean',c.mean(0).round(3),'span',(c.max(0)-c.min(0)).round(3),'deg',dict(Counter(len(adj[x]) for x in comp)))
