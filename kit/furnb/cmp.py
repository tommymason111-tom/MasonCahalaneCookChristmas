import re,sys,json,os
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
def rd(f):
    d={}
    for l in open(S+'furnb/'+f+'.log'):
        m=re.search(r's (\w+) draws (\d+) triangles (\d+)',l)
        if m: d[m[1]]=(int(m[2]),int(m[3]))
    return d
A,B=sys.argv[1:3]; a,b=rd(A),rd(B)
print('; '.join(f"{n} {a[n][0]}>{b[n][0]} {(b[n][1]/a[n][1]-1)*100:+.0f}%" for n in b if n in a))
for n in sys.argv[3:]:
    x,y=[json.load(open(f'{S}tspic/{f}/{n}.draws.json')) for f in (A,B)]
    print(n,{k:(x.get(k,0),y.get(k,0)) for k in {*x,*y} if x.get(k,0)!=y.get(k,0)})
