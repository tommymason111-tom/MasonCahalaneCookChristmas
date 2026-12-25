import json,sys
def load(f):
    o=None; rest=[]
    for l in open(f):
        i=l.find('JSON {')
        if i>=0: o=json.loads(l[i+5:].strip())
        else: rest.append(l.rstrip()[:420])
    return o,rest
p=sys.argv[1]; L,rl=load(f'f8L_{p}.txt'); M,rm=load(f'f8M_{p}.txt')
print('\n'.join(rl)); print('--mine'); print('\n'.join(rm))
tl=tm=xl=xm=0
for k in L:
    a,b=L[k],M.get(k,{}); s=lambda d,sh,i: sum(v[i] for n,v in d.items() if n.startswith('SHADOW')==sh)
    print(f"{k:18} draws {s(a,0,0)} -> {s(b,0,0)}  tris {s(a,0,1)} -> {s(b,0,1)}  shadow draws {s(a,1,0)} -> {s(b,1,0)}")
    tl+=s(a,0,0); tm+=s(b,0,0); xl+=s(a,0,1); xm+=s(b,0,1)
n=len(L); print('MEAN draws %.1f -> %.1f tris %d -> %d'%(tl/n,tm/n,xl/n,xm/n))
from collections import Counter
D=Counter(); T=Counter()
for k in L:
    for n2 in set(L[k])|set(M.get(k,{})):
        a=L[k].get(n2,[0,0]); b=M[k].get(n2,[0,0]); D[n2]+=b[0]-a[0]; T[n2]+=b[1]-a[1]
for n2,v in sorted(D.items(),key=lambda q:-abs(q[1]))[:16]:
    if v: print(f'  {v/n:+.2f} draws {T[n2]/n:+.0f} tris  {n2}')
for n2,v in sorted(T.items(),key=lambda q:-abs(q[1]))[:8]: print(f'  tris {v/n:+.0f}  {n2}')
