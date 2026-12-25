import json,sys,re
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tspic/'
A,B,n=sys.argv[1:4]; x,y=[json.load(open(S+f'{f}/{n}.draws.json')) for f in (A,B)]
def key(k): p=k.split('|'); return p
print(n,'draws',sum(x.values()),sum(y.values()))
def near(k,D):      # the same one, its triangles or place a bit different
    p=k.split('|')
    return None
gone=[k for k in x if k not in y]; new=[k for k in y if k not in x]
# pair those that differ only in triangles
for k in sorted(gone): print('-',x[k],k)
for k in sorted(new): print('+',y[k],k)
