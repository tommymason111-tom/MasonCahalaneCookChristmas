# dcmp.py a b [view]   what each view draws, by name, a against b   (each view's drawn twice over: only the second counts)
import sys, json, collections
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/furn/draws/'
A,B=[json.load(open(S+x+'.json')) for x in sys.argv[1:3]]; V=sys.argv[3] if len(sys.argv)>3 else None
import re
cl=lambda n: re.sub(r'\d{2,}','#',n)
def C(l):
    c=collections.Counter(); 
    for n,m,at,d,t in l[len(l)//2:]: c[cl(n)+' | '+re.sub(r'#\d+| map\d+','',m)]+=d
    return c
for k in A:
    if V and k!=V: continue
    a,b=C(A[k]),C(B[k]); print(k,sum(a.values()),sum(b.values()))
    if V:
        for n in sorted(set(a)|set(b),key=lambda n:-abs(a[n]-b[n])-0.001*b[n]):
            if a[n]!=b[n] or b[n]>2: print('  ',a[n],b[n],n[:150])
