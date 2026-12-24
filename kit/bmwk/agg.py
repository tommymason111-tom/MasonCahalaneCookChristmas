# agg.py a_i a_q ...: the slow steps of runs 1..3 of each, by what they were doing
import re, sys, os
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bmwk/'
for p in sys.argv[1:]:
    G={}; heads=[]; n=0
    for k in (1,2,3,4,5,6):
        f=f'{S}r_{p}{k}.log'
        if not os.path.exists(f): continue
        t=open(f).read(); m=re.search(r'computer ([\d.]+) ms.*?steps over 50: (\d+), over 100: (\d+), longest (\d+), longest gap (\d+)',t)
        if not m: heads.append(f'run {k}: not there'); continue
        n+=1; heads.append(f'run {k}: computer {m[1]}, over 50: {m[2]}, over 100: {m[3]}, longest {m[4]}, gap {m[5]}')
        cur=None; steps=[]
        for l in t.split('\n'):
            l=re.sub(r'^\S+ \d+s ','',l,count=1); a=re.match(r'\+([\d.]+)s (\d+)ms sent ([\d.]+)MB shaders (\d+)',l)
            if a: cur=dict(at=float(a[1]),ms=int(a[2]),mb=float(a[3]),sh=int(a[4]),p=[]); steps.append(cur); continue
            b=re.match(r'\s+(\d+) (.*)',l)
            if b and cur is not None: cur['p'].append((int(b[1]),b[2]))
        for s in steps:
            named=[q for q in s['p'] if not re.match(r'\(|on\w+ __iwer|\S+ __iwer',q[1])]; wait=sum(q[0] for q in s['p'] if re.search(r'^\(program|getParameter :0$|^\(garbage',q[1]))
            if named and named[0][0]>=max(10,0.28*s['ms']): c=named[0][1]; c=' > '.join(re.sub(r'three\.module\.js','three',x) for x in c.split(' > ')[-4:])
            elif wait>0.4*s['ms']: c='(waiting on the test computer\'s pretend chip, or tidying memory)'
            else: c='(a bit of everything)'
            G.setdefault(c,[]).append((k,s['at'],s['ms'],s['mb'],s['sh']))
    print(f'\n######## {p}  ('+'; '.join(heads)+')')
    for c,L in sorted(G.items(),key=lambda q:-max(x[2] for x in q[1])*len(set(x[0] for x in q[1]))):
        print(f"{len(set(x[0] for x in L))}/{n} runs, {len(L)}x, longest {max(x[2] for x in L)} | {c} | "+' '.join(f'{x[0]}:+{x[1]}s={x[2]}ms{"/%gMB"%x[3] if x[3]>1 else ""}' for x in L[:7]))
