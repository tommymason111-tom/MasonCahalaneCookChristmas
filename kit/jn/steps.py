import re,sys
from collections import OrderedDict
runs=[];cur=None
for l in open(sys.argv[1],errors='replace'):
    if 'STEPS begun' in l: cur=[];runs.append((l.split('STEPS')[1][:70].strip(),cur))
    elif 'STEP ' in l and cur is not None:
        for p in l.split('STEP ',1)[1].strip().split(' | '):
            m=re.match(r'(\S+) ([\d.-]+)/([\d.-]+)(?:x(\d+))?$',p)
            if m: cur.append((m[1],float(m[2]),float(m[3]),int(m[4] or 1)))
for h,L in runs:
    print('\n==',h); O=OrderedDict()
    for k,o,e,n in L:
        a=k.split('>')[0]; q=O.setdefault(a,[0,0,0,{}]); q[0]+=o;q[1]+=e;q[2]+=n; b=k.split('>')[-1]; q[3][b]=q[3].get(b,0)+e
    print('own %.0f elapsed %.0f'%(sum(q[0] for q in O.values()),sum(q[1] for q in O.values())))
    for a,q in sorted(O.items(),key=lambda x:-x[1][1])[:int(sys.argv[2])]:
        print('%-26s own %5.0f elapsed %5.0f x%-3d %s'%(a,q[0],q[1],q[2],', '.join('%s %.0f'%(b,v) for b,v in sorted(q[3].items(),key=lambda x:-x[1])[:7])))
