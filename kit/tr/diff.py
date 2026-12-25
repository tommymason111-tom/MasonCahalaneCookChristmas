import json, sys
a=json.load(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tr/by_%s.json'%sys.argv[1])); b=json.load(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tr/by_%s.json'%sys.argv[2]))
for i in range(len(a)):
    A={k:(c,t) for k,c,t in a[i]}; B={k:(c,t) for k,c,t in b[i]}; print('spot',i,'draws',round(sum(c for c,t in A.values()),1),round(sum(c for c,t in B.values()),1),'tris',sum(t for c,t in A.values()),sum(t for c,t in B.values()))
    for k in sorted(set(A)|set(B)):
        x,y=A.get(k,(0,0)),B.get(k,(0,0))
        if abs(x[0]-y[0])>0.6: print('   ',k,x,y)
