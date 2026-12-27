# where a made house's time went: own time by function and file, and by who first called it (house file: line)
import json,sys
from collections import defaultdict
p=json.load(open(sys.argv[1])); N={n['id']:n for n in p['nodes']}; dt=defaultdict(float)
for i,d in zip(p['samples'],p['timeDeltas']): dt[i]+=d/1000
def nm(n): c=n['callFrame']; return c['functionName']+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
own=defaultdict(float); tot=defaultdict(float); all_=0
sys.setrecursionlimit(5000)
def sub(i,st):
    n=N[i]; k=nm(n); own[k]+=dt[i]; s=dt[i]
    for c in n.get('children',[]): s+=sub(c,st|{k})
    if k not in st: tot[k]+=s
    return s
all_=sub(p['nodes'][0]['id'],frozenset()); print('all %.0f'%all_)
print('OWN\n '+'\n '.join('%6.1f %s'%(v,k) for k,v in sorted(own.items(),key=lambda q:-q[1])[:45]))
print('WITH\n '+'\n '.join('%6.1f %s'%(v,k) for k,v in sorted(tot.items(),key=lambda q:-q[1])[:90]))
