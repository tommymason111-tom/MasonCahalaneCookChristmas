import re,os,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/furnb/'
def rd(f): return {m[1]:(int(m[2]),int(m[3])) for m in re.finditer(r's (\w+) draws (\d+) triangles (\d+)',open(S+f+'.log').read())} if os.path.exists(S+f+'.log') else {}
G=[('all',''),('kitchen','k'),('utility','u'),('garden','g'),('lounge','l'),('dining','d'),('bed','b')]
D=[(f,rd(f)) for f in sys.argv[1:]]
for f,d in D:
    print(f,'; '.join(f"{n} {sum(d[k][0] for k in L)/len(L):.1f} {sum(d[k][1] for k in L)/len(L)/1000:.0f}k" for n,c in G for L in [[k for k in d if k.startswith(c)]] if L))
for k in ('k_wide','k_wide2','l_wide','l_tv','d_wide','u_wide','b_door','g_wide'): print(k,' > '.join('%d/%dk'%(d[k][0],d[k][1]/1000) for f,d in D if k in d),end='; ')
print()
