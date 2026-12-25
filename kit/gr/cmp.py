import json, collections, sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/gr/'
A=json.load(open(S+sys.argv[1]))['out']; B=json.load(open(S+sys.argv[2]))['out']
print(len(A),len(B))
def near(m): return m[7] and not m[0].startswith('park')
def key(m): return (m[0],m[1],m[2], tuple(round(v) for v in m[8:14]))
ca=collections.Counter(); cb=collections.Counter()
for m in A:
    if near(m): ca[key(m)]+=m[4]*m[5]
for m in B:
    if near(m): cb[key(m)]+=m[4]*m[5]
print(sum(ca.values()),sum(cb.values()))
d=[(cb[k]-ca[k],ca[k],cb[k],k) for k in set(ca)|set(cb) if cb[k]!=ca[k]]
for v in sorted(d,key=lambda t:-abs(t[0]))[:26]: print(v)
