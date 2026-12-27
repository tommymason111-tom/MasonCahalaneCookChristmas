import re,sys
for f in sys.argv[1:]:
    s=open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/live109/%s.txt'%f).read(); G=[]; pre={}
    P=re.findall(r'(\w+):\w+ pressed at (\d+) after (.*)',s)
    for i,m in enumerate(re.finditer(r'(\w+):\w+ at PLAY: (.*)',s)):
        d=dict((a,int(b)) for a,b in re.findall(r'([\w-]+) \+(\d+)',m.group(2)))
        if i<len(P): d['PRESSED']=int(P[i][1]); d['begun@']=int((re.search(r'begun (\d+)',P[i][2]) or [0,0])[1]); d['level@']=int((re.search(r'level (\d+)',P[i][2]) or [0,0])[1])
        G.append((m.group(1),d))
    if not G: print(f,'nothing yet'); continue
    print(f,' '.join('%6s'%g[0] for g in G))
    for k in ['begun@','level@','PRESSED','files','level','atlas','spawns','photos','light','compiled','linked','warm-tex','warm-refl','warm-geo','shapes-gone','family-ahead','waiting','family','family-sent','details','all-in','ready']:
        if any(k in g[1] for g in G): print('  %-13s'%k,' '.join('%6s'%g[1].get(k,'') for g in G))
    for v in sorted({g[0] for g in G}):
        L=[g[1]['ready'] for i,g in enumerate(G) if g[0]==v and i>1 and 'ready' in g[1]]; L and print('  ',v,'after the first two: usual',sum(L)//len(L),sorted(L))
