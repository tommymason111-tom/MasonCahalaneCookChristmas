import json,sys
a,b=[json.load(open(f'drawn_{x}.json')) for x in sys.argv[1:3]]
for v in b:
    if v not in a: continue
    A,B=a[v]['L'],b[v]['L']; print('==',v,a[v]['d'],a[v]['t'],'->',b[v]['d'],b[v]['t'])
    D=[(k,A.get(k,[0,0]),B.get(k,[0,0])) for k in set(A)|set(B)]; D=[d for d in D if d[1]!=d[2]]; D.sort(key=lambda d:-abs(d[2][1]-d[1][1])-50*abs(d[2][0]-d[1][0]))
    for k,x,y in D[:int(sys.argv[3]) if len(sys.argv)>3 else 14]: print('   ',k[:70],x,'->',y)
