import sys,json; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'; sys.path.insert(0,S+'sbt'); import count,re
def get(d):
    A=json.load(open(S+'pk/%s/programs.json'%d)); R={}
    for k,p in A.items():
        try: n,tex,br=count.count(p['fs'],tag='pk')
        except SystemExit as e: print('no',list(p['by'])[:2],str(e)[:200]); continue
        for m,c in p['by'].items():
            q=R.get(m)
            if not q or n>q[0]: R[m]=(n,sum(tex.values()),br,c)
    return R
a,b=get(sys.argv[1]),get(sys.argv[2])
for m in sorted(set(a)|set(b),key=lambda m:-(b.get(m,(0,))[0])):
    x,y=a.get(m),b.get(m)
    if x and y and x[:2]==y[:2]: continue
    print(m[:44].ljust(46),x,y, (y[0]-x[0]) if x and y else '')
