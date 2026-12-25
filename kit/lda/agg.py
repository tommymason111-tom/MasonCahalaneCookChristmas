import re,sys
from collections import defaultdict
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/'
ver=sys.argv[1]; ph=sys.argv[2]; A=defaultdict(list); nf=0
for lab in sys.argv[3:]:
    p=lab if '/' in lab else S+lab+'.txt'; cur=''
    for l in open(p,errors='replace'):
        m=re.search(r'(OLD|NEW) (\S+): button',l)
        if m: cur=m[1]; nf+=cur==ver; continue
        m=re.search(r'([\d.]+) ms \(rubbish ([\d.]+)\) (\w+) at (\d+) in (\S+): sent ([\d.]+)\+([\d.]+) MB, (\d+) shaders, asked (\S+) ms \| (.*)',l)
        if m and cur==ver and m[3]==ph:
            b=float(m[1])-float(m[2]); fs=[(float(f.split(' ',1)[0]),f.split(' ',1)[1].strip()) for f in m[10].split(' | ') if ' ' in f.strip() and f.strip()[0].isdigit()]
            big=[f for v,f in fs if v>=0.6*b and '@' in f and not f.startswith('@')]
            A[big[-1] if big else '(mixed: '+', '.join(f for v,f in fs[4:7])+')'].append(b)
print(ver,ph,nf,'runs')
for k,v in sorted(A.items(),key=lambda x:-sum(x[1]))[:34]: print(f'{sum(v)/nf:7.0f} ms a run, {len(v)} times, worst {max(v):.0f}  {k}')
