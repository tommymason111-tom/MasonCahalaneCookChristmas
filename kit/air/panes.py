import json,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/air/'
d=json.load(open(S+f'probe_{sys.argv[1]}.json')); print('sun',[round(v,3) for v in d['sun']],'progs',d['progs'],'tv',d['tv'],'tree',d['tree']); Z=d['zones']
def zone(p):
    x=p['c'][0]+p['n'][0]*.4; z=p['c'][2]+p['n'][2]*.4
    return [k for k,v in Z.items() if v and v[0]<=x<=v[1] and v[2]<=z<=v[3]]
for p in d['panes']:
    if p['k']>0.08: print(p['c'],'n',p['n'],'w%.2f h%.2f k%.2f'%(p['w'],p['h'],p['k']),'frost' if p['frosted'] else '','lit',p.get('lit'),'land',p.get('land'),'why',dict(list(p.get('why',{}).items())[:3]),zone(p))
print(len(d['panes']))
