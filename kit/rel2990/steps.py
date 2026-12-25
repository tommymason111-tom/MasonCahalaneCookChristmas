import re,glob,statistics as st
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/rel2990/steps/'
import sys
pre=sys.argv[1] if len(sys.argv)>1 else 'y_'
for v in 'opqmn':
    I=[];M={}
    for f in sorted(glob.glob(S+pre+v+'[0-9].txt')):
        t=open(f).read(); m=re.search(r'IN after ([\d.]+) s',t)
        if not m: 
            if t: print(f[-8:],'no answer', re.findall(r'MEMORY|exit \d+',t))
            continue
        I.append(float(m[1])); s=re.search(r'steps (.*)',t)
        for a,b in re.findall(r'([\w-]+) (-?[\d.]+)',s[1] if s else ''): M.setdefault(a,[]).append(float(b))
    if I: print(v,'IN',' '.join('%g'%x for x in I),'middle %g'%st.median(I)); print('   ',' '.join(f'{a} {st.median(b):.1f}' for a,b in M.items() if -10<st.median(b)<60 and not a.startswith('in-')))
