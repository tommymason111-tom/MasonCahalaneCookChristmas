# times.py : 2.98.2's and 2.99.0's release checks side by side: how long to get in, and the pictures' gaps
import re,os
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; A,B=S+'/rel2982/',S+'/rel2990/'
def rd(p): return open(p,errors='replace').read() if os.path.exists(p) else ''
pats=[('in s',r'picked to in ([\d.]+) s'),('in ms',r', in (\d+) ms'),('IN',r'\bIN after ([\d.]+) s'),('in',r'"in":([\d.]+)'),('gap 1in20',r'1in20 (\d+) worst'),('worst',r'gap middle [\d.]+ 1in20 \d+ worst (\d+)'),('avg',r'average picture ([\d.]+)')]
for f in sorted(x for x in os.listdir(A) if x.endswith('.txt')):
    a,b=rd(A+f),rd(B+f); 
    if not b: print(f[:-4],'-'); continue
    o=[]
    for n,p in pats:
        x,y=[[float(v) for v in re.findall(p,t)] for t in (a,b)]
        if x and y: o.append(f'{n}: {" ".join("%g"%v for v in x[:9])}  ->  {" ".join("%g"%v for v in y[:9])}')
    if o: print(f[:-4],' | '.join(o))
