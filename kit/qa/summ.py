# summ.py TAG[,TAG2] : per person x scenario: worst p98 stretch, max, edges>2.5x, see-through px (body views / close-ups), NaN
import sys, json, re, collections
Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/'
rec = []
for t in sys.argv[1].split(','):
  for l in open(Q + t + '.log'):
    if l.startswith('M '): rec.append(json.loads(l[2:]))
G = collections.OrderedDict()
for r in rec:
  s = re.sub(r'\d+$', '', r['scen']); G.setdefault((r['id'], s), []).append(r)
ids = []
for (i, s) in G: ids.append(i) if i not in ids else None
reg = len(sys.argv) > 2 and sys.argv[2] == 'reg'
for i in ids:
  print(f'== {i}')
  for (j, s), L in G.items():
    if j != i: continue
    p98 = max(r['p98'] for r in L); mx = max(r['max'] for r in L); bad = max(r['bad'] for r in L); nan = sum(r['nan'] for r in L)
    st = max(sum(h['px'] for v, h in r['holes'].items() if not v.startswith('cu_')) for r in L)
    cu = max([sum(h['px'] for v, h in r['holes'].items() if v.startswith('cu_')) for r in L] + [0])
    rg = {}
    for r in L:
      for k, v in r['reg'].items(): rg[k] = max(rg.get(k, 0), v)
    top = ' '.join(f'{k}:{v}' for k, v in sorted(rg.items(), key=lambda kv: -kv[1])[:5])
    print(f'  {s:16s} p98 {p98:5.2f} max {mx:6.2f} >2.5x {bad:5d} see {st:5d} cu {cu:5d} nan {nan}  | {top}')
