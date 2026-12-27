import re,sys
f,leg=sys.argv[1:3]; X,Y=(sys.argv[3:5]+['new','old'])[:2]; D=[]
L=open(f).read().split('\n')
for i,l in enumerate(L):
    m=re.search(r's (new|old|mid) '+re.escape(leg)+r' A PICTURE \((\d+), busy ([\d.]+)\): itself (.*)',l)
    if not m: continue
    def p(s):
        o={}
        for x in s.split(' | '):
            a,b=x.strip().split(' ',1); b=re.sub(r':\d+$','',b.replace('_old/js/','').replace('_mid/js/','')); o[b]=o.get(b,0)+float(a)
        return o
    D.append((m[1],int(m[2]),float(m[3]),p(m[4]),p(L[i+1].split('CALLS',1)[1])))
D=[(('new' if d[0]==X else 'old'),)+d[1:] for d in D if d[0] in (X,Y)]
for v,n,b,_,_ in D: print(v,n,b,end=' | ')
print()
for k in (3,4):
    A={}
    for d in D:
        for n,x in d[k].items(): A.setdefault(n,{'new':[],'old':[]})[d[0]].append(x)
    nn=sum(d[0]=='new' for d in D); no=len(D)-nn
    R=sorted(((sum(v['new'])/nn-sum(v['old'])/no,n,v) for n,v in A.items()),reverse=True)
    print('ITSELF' if k==3 else 'WITH CALLS'); 
    for r in R[:22]: print('  %+.2f %s %s'%(r[0],r[1],r[2]),flush=True)
    print('  ...'); 
    for r in R[-10:]: print('  %+.2f %s %s'%(r[0],r[1],r[2]),flush=True)
