import json,sys
B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/rel2990/steps/'
def g(n):
    for l in open(B+n+'.txt'):
        if 'SUMS ' in l: return json.loads(l[l.index('SUMS ')+5:])
a,b=g(sys.argv[1]),g(sys.argv[2])
for k in a:
    if k not in b: print(k,'missing'); continue
    d=[(b[k][i]-a[k][i])/1200 for i in range(len(a[k]))]; w=max(d,key=abs); print(k,'most',round(w,2),'at',d.index(w)%24,d.index(w)//24,'mean',round(sum(abs(x) for x in d)/len(d),3),'over 0.5:',sum(abs(x)>0.5 for x in d))
