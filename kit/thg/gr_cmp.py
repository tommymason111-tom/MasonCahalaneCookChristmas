import re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/rel2990/steps/'
def rd(f):
    T=open(S+f+'.txt').read().split('\n'); D={}; cur=None
    for l in T:
        m=re.search(r's ([A-Z]+): draws in all (\d+)',l)
        if m: cur=m.group(1); D[cur]={'all':int(m.group(2))}; continue
        if cur and 'average a picture' in l:
            for p in l.split('things]: ')[1].split(' | '):
                q=re.match(r'([\d.]+) \((\d+)\) \[([\d.]+)\] (.*)',p.strip())
                if q: D[cur][q.group(4)]=float(q.group(1))
            cur=None
    return D
a,b=rd(sys.argv[1]),rd(sys.argv[2])
for k in a:
    A,B=a[k],b.get(k,{}); K=sorted(set(A)|set(B),key=lambda n:-abs(A.get(n,0)-B.get(n,0)))[:18]; print(k,A['all'],B.get('all'),' | '.join(f"{n} {A.get(n,'-')}>{B.get(n,'-')}" for n in K if n!='all'))
