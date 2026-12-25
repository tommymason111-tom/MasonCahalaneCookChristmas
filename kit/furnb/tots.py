import json,os,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tspic/'
def tot(d): return {f[:-11]:sum(json.load(open(S+d+'/'+f)).values()) for f in os.listdir(S+d) if f.endswith('.draws.json')}
a,b=tot(sys.argv[1]),tot(sys.argv[2]); c=sorted(k for k in a if k in b)
print('; '.join(f'{k} {a[k]//2}>{b[k]//2}' for k in c)); print('mean per eye %.1f > %.1f over %d'%(sum(a[k] for k in c)/len(c)/2,sum(b[k] for k in c)/len(c)/2,len(c)))
