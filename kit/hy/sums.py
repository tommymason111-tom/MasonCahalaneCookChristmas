import json,re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
def g(f): return json.loads(re.search(r"SUMS (\{.*?\})\s*$",open(S+f).read(),re.M).group(1))
a,b=g(sys.argv[1]),g(sys.argv[2]); R={}
for k in a:
    if isinstance(a[k],list):
        d=[abs(x-y)/max(1,x) for x,y in zip(a[k],b[k])]; r=R.setdefault(re.sub(r"\d$","",k),[0,[]]); r[0]=max(r[0],max(d)); r[1]+=d
for k,(m,d) in R.items(): print(k,'most %.2f%% mean %.3f%%'%(100*m,100*sum(d)/len(d)))
