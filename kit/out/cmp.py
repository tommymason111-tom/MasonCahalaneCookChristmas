import json,sys
S=sys.argv[1]
def rd(w):
    D={}
    for l in open(f'{S}/out/log/li{w}.log'):
        p=l.split(' ',3)
        if len(p)==4 and p[3].startswith('[['): D[p[2]]={a:b for a,b in json.loads(p[3])}
    return D
A,B=rd('_next'),rd('outside')
for v in A:
    a,b=A[v],B.get(v,{}); print('==',v,sum(x[0] for x in a.values()),sum(x[0] for x in b.values()),sum(x[1] for x in a.values()),sum(x[1] for x in b.values()))
    for k in sorted(set(a)|set(b)):
        p,q=a.get(k,[0,0]),b.get(k,[0,0])
        if p!=q: print('   ',k,p,'->',q)
