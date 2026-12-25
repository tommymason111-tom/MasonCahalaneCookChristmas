# table.py BEFORE AFTER : the cost table, live against now: draws and shapes (every shape in view), draws as the headset has them, and the work for each dot (the best of the goes)
import re,sys,glob
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
def rd(ds,w):
    o={}
    for d in ds.split(','):
        for f in sorted(glob.glob(S+d+'.[123].log')):
            for m in re.finditer(r' %s (\w+) draws (\d+) triangles (\d+)'%w,open(f).read()): o.setdefault(m[1],[]).append((int(m[2]),int(m[3])))
    return {k:(round(sum(x[0] for x in v)/len(v)),sum(x[1] for x in v)/len(v),len(v)) for k,v in o.items()}
def dots(p):
    o={}
    for f in glob.glob(S+p):
        for m in re.finditer(r' (\w+) perdot ([\d.]+)',open(f).read()): o.setdefault(m[1],[]).append(float(m[2]))
    return {k:sorted(v)[len(v)//2] for k,v in o.items()}
a,b=rd(sys.argv[1],'v'),rd(sys.argv[2],'v'); A,B=dots('[egi]_b*.log'),dots('[egi]_a*.log')
print('(the average of',sys.argv[1],'and of',sys.argv[2]+')'); print('view       draws          triangles (thousands)     each dot (yardstick)')
for k in a:
    if k in b: print('%-10s %3d -> %3d %+3d  %7.1f -> %7.1f %+6.1f   %s'%(k,a[k][0],b[k][0],b[k][0]-a[k][0],a[k][1]/1e3,b[k][1]/1e3,(b[k][1]-a[k][1])/1e3,'%.2f -> %.2f %+.0f%%'%(A[k],B[k],100*(B[k]/A[k]-1)) if k in A and k in B else ''))
