import sys,re
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
def rd(d,w):
    o={}
    for i in (1,2,3):
        try: t=open(S+f'{d}.{i}.log').read()
        except: continue
        for m in re.finditer(r' %s (\w+) draws (\d+) triangles (\d+)'%w,t): o[m[1]]=(int(m[2]),int(m[3]))
    return o
for w,n in (('v','every shape in view'),('h','as the headset draws it (what is behind walls left out)')):
    a,b=rd(sys.argv[1],w),rd(sys.argv[2],w); print(n)
    for k in a:
        if k in b: print(' %-10s draws %4d -> %4d (%+d)   triangles %8d -> %8d (%+d)'%(k,a[k][0],b[k][0],b[k][0]-a[k][0],a[k][1],b[k][1],b[k][1]-a[k][1]))
