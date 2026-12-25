# cmpo.sh A B : overdraw logs side by side (view: draws tris over)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; python3 - $S/gr/$1.log $S/gr/$2.log <<'P'
import sys,re
def rd(f):
    d={}
    for l in open(f):
        m=re.search(r's (\w+) .*?draws (\d+).*?tris (\d+).*?over ([\d.]+)',l) or re.search(r's (\w+) (\d+) (\d+) ([\d.]+)',l)
        if m: d[m[1]]=(int(m[2]),int(m[3]),float(m[4]))
    return d
a,b=rd(sys.argv[1]),rd(sys.argv[2])
for k in b:
    if k in a: x,y=a[k],b[k]; print(f'{k:12s} draws {x[0]:4d} -> {y[0]:4d} ({y[0]-x[0]:+d})  tris {x[1]:8d} -> {y[1]:8d} ({y[1]-x[1]:+d})  over {x[2]:.3f} -> {y[2]:.3f} ({y[2]-x[2]:+.3f})')
P
