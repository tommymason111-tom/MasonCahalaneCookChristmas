import re,glob,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
def get(o):
    d={}
    for f in glob.glob(S+o+'.*.log'):
        for m in re.finditer(r' v (\w+) draws (\d+) triangles (\d+)',open(f).read()): d[m[1]]=(int(m[2]),int(m[3]))
    return d
b,a=get(sys.argv[1]),get(sys.argv[2])
for k in b: print(k.ljust(10),b[k],a.get(k),(a[k][0]-b[k][0],a[k][1]-b[k][1]) if k in a else '')
