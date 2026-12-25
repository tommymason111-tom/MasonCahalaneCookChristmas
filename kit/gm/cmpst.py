import json,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/gm/'
D={}
for m in ['norig','rig']:
  for l in open(S+f'RS_{m}.log'):
    if l.startswith('STRETCH'): _,id,js=l.split(' ',2); D[(m,id)]=json.loads(js)
for id in sorted({k[1] for k in D}):
  for p in ['raise','down','stress']:
    a=D.get(('norig',id),{}).get(p,{}); b=D.get(('rig',id),{}).get(p,{})
    print(f'{id:8}{p:7}',' '.join(f"{k}:{a.get(k,'-')}>{b.get(k,'-')}" for k in ['shoulder','elbow','wrist','waist','neck','hip','knee','ankle']))
