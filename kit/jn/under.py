import json,sys,glob
from collections import defaultdict
root=sys.argv[2]; stop=sys.argv[3:] ; p=json.load(open(sys.argv[1])); N={n['id']:n for n in p['nodes']}; dt=defaultdict(float)
for i,d in zip(p['samples'],p['timeDeltas']): dt[i]+=d/1000
kids={n['id']:n.get('children',[]) for n in p['nodes']}; tot=defaultdict(float); own=defaultdict(float); T=[0]
def nm(n): c=n['callFrame']; return c['functionName']+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)
def sub(i,out,st):
    n=N[i]; k=nm(n); own[k]+=dt[i]; s=dt[i]
    for c in kids[i]: s+=sub(c,out,st|{k})
    if k not in st: tot[k]+=s
    return s
def walk(i):
    n=N[i]
    if n['callFrame']['functionName']==root: T[0]+=sub(i,None,frozenset()); return
    for c in kids[i]: walk(c)
walk(p['nodes'][0]['id']); print(root,'%.0f ms'%T[0]); 
print(' OWN',', '.join('%s %.1f'%(k,v) for k,v in sorted(own.items(),key=lambda q:-q[1])[:22])); print(' WITH',', '.join('%s %.1f'%(k,v) for k,v in sorted(tot.items(),key=lambda q:-q[1])[:30]))
