import sys,re
from collections import Counter
L=[[l for l in open(f).read().split('\n') if not l.startswith('L tommySpots')] for f in sys.argv[1:]]
a,b=L[0],L[1]; c=L[2] if len(L)>2 else None
strip=lambda l: re.sub(r' m:\w+','',l) if 'm:' in l else l
def d(x,y): X,Y=Counter(x),Counter(y); return list((X-Y).elements()),list((Y-X).elements())
g,n=d(a,b); chance=set()
if c: q=d(a,c); chance=set(map(strip,q[0]+q[1]))
g=[l for l in g if strip(l) not in chance]; n=[l for l in n if strip(l) not in chance]
print(len(a),len(b),'lines; gone',len(g),'come',len(n),'; in the same order:',a==b)
if len(g)!=len(n): print('   ',*[l[:200] for l in (g+n)[:4]],sep='\n    ')
for x,y in list(zip(g,n))[:6]:
    i=next((i for i in range(min(len(x),len(y))) if x[i]!=y[i]),0); print('  old',x[:60],'...',x[max(0,i-60):i+80]); print('  new',y[:60],'...',y[max(0,i-60):i+80])
