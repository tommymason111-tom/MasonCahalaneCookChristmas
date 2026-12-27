import json,sys
from collections import Counter,defaultdict
a,b=[json.load(open(f)) for f in sys.argv[1:3]]
def uniq(L):
    n=Counter(); o={}
    for q in L: k=q['k']+'|'+q['mn']; n[k]+=1; o[k+'#%d'%n[k]]=q
    return o
A,B=uniq(a),uniq(b); K=[k for k in A if k in B]; print(len(A),len(B),'both',len(K),'only old',[k for k in A if k not in B][:5],'only new',[k for k in B if k not in A][:5])
def touch(p,q,e=0.005): return p and q and all(p[i]<=q[i+3]+e and q[i]<=p[i+3]+e for i in range(3))
def run(name,sel,num):
    L=[k for k in K if sel(A[k])]; sw=[]; tot=0
    for i,x in enumerate(L):
        for y in L[i+1:]:
            if A[x]['ro']!=A[y]['ro']: continue
            p=A[x][num]-A[y][num]; q=B[x][num]-B[y][num]
            if p*q<0:
                tot+=1
                if touch(A[x]['b'],A[y]['b']): sw.append((x,y))
    c=Counter(tuple(sorted((x.split('|')[0]+' ['+A[x]['mn']+']',y.split('|')[0]+' ['+A[y]['mn']+']'))) for x,y in sw)
    print(name,len(L),'things; pairs the other way about',tot,'of them near enough to touch',len(sw))
    for k,v in c.most_common(60): print('   ',v,' <> '.join(k))
run('SOLID',lambda q:not q['t'],'m'); run('SEE-THROUGH',lambda q:q['t'],'id')
