import re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
for f in sys.argv[1:]:
    T=open(S+'/live109/'+f+'.txt').read().split('\n'); runs=[]
    for i,l in enumerate(T):
        m=re.match(r'\s*'+f+r' (\d+)s (\S+) first 10 s A PICTURE \((\d+), busy ([\d.]+)\): itself (.*)',l)
        u=re.match(r'\s*'+f+r' (\d+)s (\S+) first 10 s\s+(\d+) pictures \| usual ([\d.]+)',l)
        if u: us=u.group(4)
        if m:
            d={}; a={}
            for src,D in ((m.group(5),a),(T[i+1].split('WITH WHAT IT CALLS')[-1],d)):
                for p in src.split(' | '):
                    q=re.match(r'\s*([\d.]+) (.*)',p)
                    if q: k=re.sub(r'_?(old|new|off|mid|was)?/?js/','',q.group(2)).strip(); k=re.sub(r':\d+$','',k) if 'main' in k or 'shade' in k else k; D[k]=D.get(k,0)+float(q.group(1))
            runs.append((m.group(1)+m.group(2),us,m.group(4),a,d))
    print(f,[(r[0],r[1],r[2]) for r in runs])
    for w in (4,3):
        K={k for r in runs for k in r[w]}; R=[]
        for k in K: R.append((max(r[w].get(k,0) for r in runs),k,[f"{r[w].get(k,0):.2f}" for r in runs]))
        for r in sorted(R,reverse=True)[:42 if w==4 else 34]: print('  ',' '.join(r[2]),r[1])
        print()
