import sys,json,re
for f in sys.argv[1:]:
  for l in open(f):
    if l.startswith('M '):
      o=json.loads(l[2:]); print(f"{o['id']:7s} {o['scen']:6s}{o['k']} p98 {o['p98']:.2f} p995 {o['p995']:.2f} max {o['max']:6.2f} b25 {o['b25']:4d} mag {o['magSum']:5d}  " + ' '.join(f"{v}:{m['px']}" for v,m in o['mag'].items()) + ('  ' + ' '.join(f"{k}:{e['p98']}/{e['max']}/{e['b25']}" for k,e in o.get('ex',{}).items()) if o.get('ex') else '') + (f"  poke {o['poke']['bad']}/{o['poke']['n']}" if o.get('poke') else ''))
    elif re.match('PAGEERR|SCRIPTERR|SEAT|WARNING (?!THREE)',l): print(l.strip()[:200])
