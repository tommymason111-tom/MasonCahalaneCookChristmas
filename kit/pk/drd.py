import sys,json; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
a,b=[json.load(open(S+'pk/%s/draws.json'%d)) for d in sys.argv[1:3]]
for v in a:
    print('==',v,[sum(q[i] for q in a[v].values()) for i in (0,1)],[sum(q[i] for q in b[v].values()) for i in (0,1)]); L=[]
    for k in set(a[v])|set(b[v]): x,y=a[v].get(k,[0,0]),b[v].get(k,[0,0]); L.append((y[1]-x[1],y[0]-x[0],k,x,y))
    for d in sorted(L,key=lambda d:-abs(d[0])-300*abs(d[1]))[:26]:
        if d[0] or d[1]: print('  tri %+7d draws %+3d  %s %s %s'%d)
