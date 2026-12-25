import json,re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
A,B=[json.load(open(S+d+'/draws.json')) for d in sys.argv[1:3]]; N=int(sys.argv[3]) if len(sys.argv)>3 else 20
for v in A:
    n=lambda k: re.sub(r'(ffffff|[0-9a-f]{6}),\d ',r'C ',re.sub(r'^# \d+','#',k))
    def M(q):
        o={}
        for k,x in q.items():
            if k.startswith('SHADOW'): continue
            e=o.setdefault(n(k),[0,0]); e[0]+=x[0]; e[1]+=x[1]
        return o
    a,b=M(A[v]),M(B[v]); L=[(b.get(k,[0,0])[1]-a.get(k,[0,0])[1],b.get(k,[0,0])[0]-a.get(k,[0,0])[0],k) for k in set(a)|set(b)]; L=[x for x in L if x[1]]
    print('==',v,sum(x[0] for x in a.values()),sum(x[1] for x in a.values()),'->',sum(x[0] for x in b.values()),sum(x[1] for x in b.values()))
    for x in sorted(L,key=lambda t:-abs(t[1])*1e6-abs(t[0]))[:N]: print('  %+6d %+3d %s'%(x[0],x[1],x[2][:110]))
